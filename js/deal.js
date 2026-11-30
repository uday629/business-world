/* Business World - talk and deal on the map. Click a place: its character talks, the game assists (Uday = what he notices,
   Mia = the numbers). Buy, haggle, rent in, check papers, trade goods, sign editing, build on land, add floors, sell, rent out,
   police desk. About half of all characters cheat or betray (hidden type from js/world.js): they show tells, never a label.
   All numbers are GAME values. Money = hand cash (BW.bank.w().hand). Saved extras live in world.store(): inv, ls (leases), loss, pend. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, D = BW.WORLDDEF, deal = BW.deal = {};
  const WD = () => BW.world, wallet = () => BW.bank.w(), cash = () => wallet().hand;
  const hashN = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
  const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = x[i]; x[i] = x[j]; x[j] = t; } return x; };
  const pick = a => a[Math.floor(Math.random() * a.length)], rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const hp = (k, a) => a[Math.floor(hashN(k) * a.length) % a.length];
  const hour = () => BW.live.W().h;
  const me = () => BW.save.d.name || 'You';

  function pay(a) {
    const w = wallet(); if (w.hand < a) return false;
    w.hand -= a; BW.sfx('coin'); ui.refreshTop(); BW.save.commit(); return true;
  }
  function earn(a) { wallet().hand += a; ui.refreshTop(); BW.save.commit(); if (BW.meta) BW.meta.note('earn', a); }
  const store = () => WD().store();

  /* ---------- tells: what a character shows without saying who they are ---------- */
  function tells(p) {
    const r = k => hashN(p.id + k);
    if (p.type === 'cheat') return { pressure: r('p') < .8, cash: r('c') < .55, eager: r('e') < .9, over: r('o') < .6 };
    if (p.type === 'betray') return { pressure: r('p') < .3, vague: r('v') < .6, rival: r('r') < .5 };
    return { pressure: r('p') < .1, vague: r('v') < .08, rival: r('r') < .1 };
  }
  const PRESS = ['I have three other buyers coming this afternoon. You need to decide today.', 'This price is only good until tonight, then it goes up.', 'I will not hold it for you. First one with money gets it.'];
  const CASH = ['Cash only. No banks, no lawyers. It keeps things simple.', 'I only take cash in hand. Cheques cause trouble.'];
  const VAGUE = ['The papers? Do not worry, we will sort that out afterwards.', 'The ownership papers are with my cousin. Details can wait.'];
  const RIVAL = ['A friend of mine is also very interested, you know.', 'Someone called me about it this morning.'];

  const quote = (p, o) => Math.round(WD().price(p) * (o && o.type === 'cheat' && tells(o).over ? 1.3 : 1) / 100) * 100;
  const fee = p => Math.max(50, Math.round(WD().value(p) * .0002) * 10);

  /* ---------- goods ---------- */
  const ALLG = [].concat.apply([], D.SHOPS.map(s => s[2]));
  const gBase = g => 3 + Math.floor(hashN(g) * 47);
  function goodsOf(p) { return p.stock ? p.stock.map(s => s.g) : ALLG.filter((g, i) => hashN(p.id + g) < .22 || i === 0).slice(0, 8); }
  function retail(g, p) { const c = WD().city(p.city); return Math.max(1, Math.round(gBase(g) * c.mk * (.92 + hashN(p.id + g) * .2) * 100) / 100); }
  const buyPx = (g, p) => Math.round(retail(g, p) * (p.kind === 'market' ? .62 : 1) * 100) / 100;
  const sellPx = (g, p) => Math.round(retail(g, p) * (p.kind === 'market' ? .6 : .55) * 100) / 100;
  deal.goodsPrice = { buy: buyPx, sell: sellPx };
  const unit = n => F.usd2(n);

  /* ---------- losses, pending events ---------- */
  function addLoss(amt, o, p, why) { if (BW.meta) BW.meta.note('scammed'); store().loss.push({ id: hour() * 1000 + store().loss.length, amt: Math.round(amt), person: o && o.id, place: p && p.id, h: hour(), st: 'open', why: why || 'scam' }); BW.save.commit(); if (BW.dm && BW.dm.teach && amt >= 20) BW.dm.teach('You lost ' + F.usd(Math.round(amt)) + ' (' + (why || 'scam') + '). Frauds look smooth and friendly from outside. Read how a real one worked, then check people before you pay.', 'scam'); }
  function later(kind, o, hrs) { store().pend.push(Object.assign({ k: kind, h: hour() + rint(hrs[0], hrs[1]) }, o)); BW.save.commit(); }

  /* ---------- the talk window ---------- */
  const IC = { u: () => BW.avatar(BW.CHARS.uday.name, 26, 'ambitious'), m: () => BW.avatar('Mia Tanaka', 26, 'ambitious') };
  let cur = null;

  function mk(place, stage) {
    const W = WD(), own = place.owner === W.PLAYER, lease = store().ls.find(x => x.place === place.id) || null;
    let person = null;
    if (place.kind === 'police' && !place.inst) person = W.people(place.city).find(x => x.role === W.kind('police').role) || null;
    else if (!own && !(BW.missions && BW.missions.isHome(place.id))) person = W.person(place.owner);
    const S = { place: place, stage: stage, person: person, own: own, lease: lease, mode: 'root', log: [], tells: person && place.kind !== 'police' ? tells(person) : {}, price: 0, papers: null, build: null, buyer: null, done: false, inst: place.inst || null, draft: '', home: !!(BW.missions && BW.missions.isHome(place.id)) };
    S.price = person && place.kind !== 'police' ? quote(place, person) : 0;
    return S;
  }
  const say = (S, w, t) => { S.log.push({ w: w, t: t, n: who(S, w) }); };
  const listed = S => S.place.offer;

  function greet(S) {
    const p = S.place, o = S.person, t = S.tells, W = WD();
    if (S.inst && p.kind !== 'police') { BW.inst.greet(S, say); return; }
    if (p.kind === 'police') { say(S, 'p', 'Officer ' + o.name.split(' ')[1] + ', ' + W.city(p.city).short + ' police. What can I do for you?'); return; }
    if (S.home) { const hm = BW.missions.home(); say(S, 'm', 'This is your rented home. Rent is ' + F.usd(hm.rent) + ' a month' + (hm.owed > 0 ? ' and you owe ' + F.usd(Math.round(hm.owed)) + '.' : ', all paid up.') + ' Work for the shops around town to earn, and read Boogle before you trust anyone.'); return; }
    if (S.own) { say(S, 'm', p.name + ' is yours. ' + (p.tenant ? 'It is rented out to ' + (W.person(p.tenant.pid) || { name: 'a tenant' }).name + '.' : p.kind === 'land' ? 'The lot is empty. You can build on it.' : 'Worth about ' + F.usd(W.value(p)) + ' today.')); return; }
    say(S, 'p', pick(['Good day.', 'Welcome.', 'Hello there.', 'Come in, come in.']) + ' I am ' + o.name.split(' ')[0] + '. ' + (S.lease ? 'You rent this place from me.' : ''));
    if (p.kind === 'shop' || p.kind === 'market') say(S, 'p', 'Have a look at what we sell, or talk business with me.');
    const o2 = listed(S);
    if (o2 === 'sale') say(S, 'p', 'This ' + W.kind(p.kind).label.toLowerCase() + ' is for sale. I am asking ' + F.usd(S.price) + '.');
    else if (o2 === 'rent') say(S, 'p', 'It is for rent at ' + F.usd(W.rent(p)) + ' a month.');
    else say(S, 'p', 'It is not for sale.');
    if (o2 !== 'none') {
      const k = o.id;
      if (t.pressure) say(S, 'p', hp(k + 'a', PRESS));
      if (t.cash) say(S, 'p', hp(k + 'b', CASH));
      if (t.vague) say(S, 'p', hp(k + 'c', VAGUE));
      if (t.rival) say(S, 'p', hp(k + 'd', RIVAL));
    }
  }

  /* what Uday notices: clues from what was said, never the answer */
  function udayWords(S) {
    const o = S.person, t = S.tells, out = [];
    if (S.place.kind === 'police') return 'Police will help only with proof. Keep every receipt and message when you deal with strangers.';
    if (S.own) return 'Your own place: watch the rent you collect and the tenant you pick. A good tenant is worth more than a high rent.';
    if (S.papers) return S.papers === 'bad' ? 'The papers do not add up. Walk away. Whatever you were promised, the seller cannot deliver it.' : 'The papers look clean. That is one good sign, not a guarantee. Check the price against Mia\'s number.';
    if (t.pressure) out.push('pushes you to decide today');
    if (t.cash) out.push('insists on cash only');
    if (t.vague) out.push('waves away the ownership papers');
    if (t.over) out.push('asks well above fair value');
    if (S.eager) out.push('agreed to a big discount far too quickly');
    if (t.rival) out.push('mentions other interested buyers');
    if (!out.length) return 'Nothing odd so far. That proves little. Check the papers before you hand over money.';
    return 'I notice he ' + out.slice(0, 2).join(' and ') + '. ' + (out.length > 2 ? 'And that is not all. ' : '') + 'Honest sellers do this sometimes, but rarely all at once. Slow down and check the papers.';
  }
  function miaWords(S) {
    const p = S.place, W = WD(), v = W.value(p), r = W.rent(p) * 12;
    if (p.kind === 'police') return 'Danger in ' + W.city(p.city).short + ' is ' + W.city(p.city).danger + ' out of 100. Higher means more scams and thefts.';
    const ask = S.own ? v : S.price, pc = Math.round((ask / Math.max(1, v) - 1) * 100);
    return 'Fair value is about ' + F.usd(v) + '. ' + (S.own ? '' : 'The asking price is ' + (pc === 0 ? 'on the number' : Math.abs(pc) + ' percent ' + (pc > 0 ? 'above' : 'below')) + ' it. ') + (p.kind === 'land' ? 'Empty land earns almost nothing until you build.' : 'It could rent for about ' + F.usd(r) + ' a year, a ' + (r / Math.max(1, ask) * 100).toFixed(1) + ' percent yield on this price.') + ' You have ' + F.usd(cash()) + ' in hand.';
  }

  /* ---------- actions ---------- */
  function transfer(S) {
    const W = WD(), p = S.place;
    W.setPlace(p.id, { owner: W.PLAYER, offer: 'none', paid: S.price });
    W.remember(S.person.id, 'sold', S.price, 6);
    S.own = true; S.place = W.place(p.id);
  }
  function buy(S) {
    const o = S.person, W = WD(), price = S.price;
    if (!pay(price)) { say(S, 'm', 'You only have ' + F.usd(cash()) + ' in hand. You need ' + F.usd(price) + '.'); return; }
    say(S, 'me', 'Deal. Here is ' + F.usd(price) + '.');
    if (o.type === 'cheat' && Math.random() < .65) {
      addLoss(price, o, S.place, 'sale'); W.remember(o.id, 'scam', price, -10);
      later('found', { person: o.id, place: S.place.id, amt: price, what: 'bought ' + S.place.name }, [8, 30]);
      say(S, 'p', 'Pleasure. The transfer papers will reach you by courier in a day or two.'); S.done = true; return;
    }
    transfer(S); if (BW.meta) BW.meta.note('buy'); say(S, 'p', 'It is yours. Congratulations.');
    if (o.type === 'betray' && Math.random() < .55) later('dbl', { person: o.id, place: S.place.id, amt: price }, [48, 240]);
    BW.sfx('good'); S.mode = 'root'; S.log.push({ w: 'm', n: 'Mia', t: 'You now own ' + S.place.name + '. Click it any time to edit the sign, rent it out or sell it.' }); S.person = null; S.tells = {};
  }
  function rentIn(S) {
    const o = S.person, W = WD(), rent = W.rent(S.place);
    if (!pay(rent)) { say(S, 'm', 'The deposit is one month: ' + F.usd(rent) + '. You have ' + F.usd(cash()) + '.'); return; }
    say(S, 'me', 'I will take it. Here is the first month.');
    if (o.type === 'cheat' && Math.random() < .55) {
      addLoss(rent, o, S.place, 'deposit'); W.remember(o.id, 'scam', rent, -8);
      later('found', { person: o.id, place: S.place.id, amt: rent, what: 'paid a deposit on ' + S.place.name }, [8, 30]);
      say(S, 'p', 'Wonderful. I will drop off the keys tomorrow.'); S.done = true; return;
    }
    store().ls.push({ place: S.place.id, rent: rent, since: hour(), person: o.id }); S.lease = store().ls[store().ls.length - 1];
    W.remember(o.id, 'lease', rent, 4); BW.save.commit(); BW.sfx('good');
    say(S, 'p', 'The keys are yours. Rent is due every month.'); S.mode = 'root';
  }
  function haggle(S, f) {
    const o = S.person, base = quote(S.place, o), want = Math.round(base * f / 100) * 100;
    say(S, 'me', 'I can pay ' + F.usd(want) + '.');
    if (o.type === 'cheat') { S.price = want; S.eager = f < .95; say(S, 'p', 'Done! Fine, fine. ' + F.usd(want) + ' it is. Shall we sign now?'); return; }
    const ok = f >= .93 ? Math.random() < .75 : f >= .88 ? Math.random() < .4 : Math.random() < .08;
    if (ok) { S.price = want; say(S, 'p', 'Hm. All right, ' + F.usd(want) + '. You drive a hard bargain.'); }
    else { const c = Math.round(base * Math.max(.92, Math.min(.98, f + .06)) / 100) * 100; S.price = Math.min(S.price, c); say(S, 'p', 'No, that is too low. I could do ' + F.usd(S.price) + ' and not a dollar less.'); }
  }
  function premium(S) {
    const o = S.person, W = WD(), want = Math.round(W.value(S.place) * 1.4 / 100) * 100, p = o.type === 'cheat' ? 1 : o.type === 'betray' ? .35 : .2;
    say(S, 'me', 'It is not for sale, but I will pay ' + F.usd(want) + '.');
    if (Math.random() < p) { S.price = want; W.setPlace(S.place.id, { offer: 'sale' }); S.place = W.place(S.place.id); say(S, 'p', o.type === 'cheat' ? 'For that money? Yes, yes, of course! Everything is for sale.' : 'That is a very generous offer. I will sell.'); }
    else say(S, 'p', 'No. Some things are not for sale at any price.');
  }
  function papers(S) {
    const o = S.person, f = fee(S.place);
    if (!pay(f)) { say(S, 'm', 'The registry charges ' + F.usd(f) + '. You have ' + F.usd(cash()) + '.'); return; }
    say(S, 'me', 'I paid ' + F.usd(f) + ' to check the ownership records.');
    const bad = o.type === 'cheat' ? Math.random() < .85 : o.type === 'betray' ? Math.random() < .55 : Math.random() < .03;
    S.papers = bad ? 'bad' : 'ok'; if (BW.meta) BW.meta.note('papers'); if (bad) BW.meta && BW.meta.note('spotted');
    say(S, 'm', bad ? 'The records do not match what ' + o.name.split(' ')[0] + ' told you: ' + (o.type === 'cheat' ? 'the seller is not listed as the owner.' : 'there is another sale pending on this place.') : 'The records match. ' + o.name.split(' ')[0] + ' is the registered owner and nothing else is pending.');
    WD().remember(o.id, 'papers', bad ? 'bad' : 'ok', 0);
  }
  function endLease(S) {
    const i = store().ls.findIndex(x => x.place === S.place.id); if (i >= 0) store().ls.splice(i, 1); S.lease = null; BW.save.commit();
    say(S, 'me', 'I am ending the lease.'); say(S, 'p', 'Understood. Hand over the keys by the end of the week.');
  }
  function sellGood(S, g, n) {
    const inv = store().inv[g]; if (!inv || inv.q < n) return;
    const px = sellPx(g, S.place) * n; inv.q -= n; if (inv.q <= 0) delete store().inv[g]; earn(px); BW.sfx('coin');
    say(S, 'me', 'Selling ' + n + ' x ' + g + ' for ' + F.usd2(px) + '.');
  }
  function buyGood(S, g, n) {
    const px = buyPx(g, S.place) * n;
    if (!pay(px)) { say(S, 'm', n + ' x ' + g + ' costs ' + F.usd2(px) + '. You have ' + F.usd(cash()) + '.'); return; }
    const inv = store().inv[g] || (store().inv[g] = { q: 0, cost: 0 }); inv.cost = (inv.cost * inv.q + px) / (inv.q + n); inv.q += n; inv.city = S.place.city; if (S.place.kind === 'market' && BW.meta) BW.meta.add('wholesale', px); BW.save.commit();
    say(S, 'me', 'Buying ' + n + ' x ' + g + ' for ' + F.usd2(px) + '.');
  }
  function saveSign(S) {
    const t = String(S.draft || '').trim().slice(0, 40); if (!t) return;
    WD().setPlace(S.place.id, { sign: t }); S.place = WD().place(S.place.id);
    say(S, 'me', 'New sign: ' + t); say(S, 'm', 'Done. Everyone walking past will see it on the map.'); S.mode = 'root';
  }
  function buildCost(S) { const b = S.build; return WD().cost(b.kind, b.floors, S.place.city); }
  function doBuild(S) {
    const W = WD(), b = S.build, cost = buildCost(S), k = W.kind(b.kind);
    if (!pay(cost)) { say(S, 'm', 'Building costs ' + F.usd(cost) + '. You have ' + F.usd(cash()) + '.'); return; }
    W.setPlace(S.place.id, { kind: b.kind, floors: b.floors, name: me().split(' ').pop() + ' ' + k.label, sign: 'Opening soon', sub: k.label, paid: (S.place.paid || 0) + cost }); if (BW.meta) BW.meta.note('build' + b.kind);
    S.place = W.place(S.place.id); if (BW.meta) BW.meta.note('build'); BW.sfx('good'); say(S, 'm', 'Built: ' + b.floors + ' ' + (b.floors > 1 ? 'floors' : 'floor') + ', holds ' + W.capacity(b.kind, b.floors) + ' people. Use Edit sign to name it.'); S.mode = 'root'; S.build = null;
  }
  function addFloor(S) {
    const W = WD(), p = S.place, c = W.cost(p.kind, p.floors + 1, p.city) - W.cost(p.kind, p.floors, p.city);
    if (!pay(c)) { say(S, 'm', 'One more floor costs ' + F.usd(c) + '. You have ' + F.usd(cash()) + '.'); return; }
    W.setPlace(p.id, { floors: p.floors + 1, paid: (p.paid || 0) + c }); S.place = W.place(p.id); if (BW.meta) BW.meta.note('build'); BW.sfx('good'); say(S, 'm', 'Floor added. It now has ' + S.place.floors + ' and holds ' + W.capacity(p.kind, S.place.floors) + ' people.');
  }
  function findBuyer(S) {
    const W = WD(), pool = W.people(S.place.city).filter(x => x.role !== W.kind('police').role), b = pool[Math.floor(Math.random() * pool.length)];
    const offer = Math.round(W.value(S.place) * (.85 + Math.random() * .22) / 100) * 100;
    S.buyer = { p: b, offer: offer, scam: b.type === 'cheat' && Math.random() < .6 };
    say(S, 'm', b.name + ' wants to buy ' + S.place.name + ' for ' + F.usd(offer) + '.');
    say(S, 'p2', S.buyer.scam ? 'I will pay ' + F.usd(offer) + ' as soon as you cover a small transfer tax of ' + F.usd(Math.round(offer * .02)) + ' first.' : 'My bank will pay you on signing. Fair price?');
    S.mode = 'buyer';
  }
  function acceptBuyer(S) {
    const W = WD(), b = S.buyer;
    if (b.scam) { const f = Math.round(b.offer * .02); if (!pay(f)) { say(S, 'm', 'You do not have ' + F.usd(f) + ' for that "tax".'); return; } addLoss(f, b.p, S.place, 'advance fee'); W.remember(b.p.id, 'scam', f, -10); say(S, 'p2', 'Thank you. The money will be sent tomorrow.'); say(S, 'm', 'Hm. Real buyers do not ask the seller to pay first.'); later('found', { person: b.p.id, place: S.place.id, amt: f, what: 'paid a "transfer tax" for ' + S.place.name }, [6, 20]); S.buyer = null; S.mode = 'root'; return; }
    const lease = S.place.tenant ? S.place.tenant : null; void lease;
    const paid = S.place.paid || 0; if (paid > 0 && b.offer > paid && BW.meta) BW.meta.add(S.place.base === 'land' && S.place.kind !== 'land' ? 'develop' : 'flip', 1);
    W.setPlace(S.place.id, { owner: b.p.id, offer: 'none', tenant: null, run: false, staff: [], apps: [], hiring: 0, paid: 0 }); W.remember(b.p.id, 'bought', b.offer, 4); earn(b.offer); BW.sfx('good');
    say(S, 'm', 'Sold for ' + F.usd(b.offer) + '. The money is in your hand.'); S.done = true; S.buyer = null;
  }
  function findTenant(S) {
    const W = WD(), pool = W.people(S.place.city).filter(x => x.role !== W.kind('police').role), t = pool[Math.floor(Math.random() * pool.length)];
    S.buyer = { p: t, rent: Math.round(W.rent(S.place) * (.92 + Math.random() * .12) / 10) * 10 };
    say(S, 'm', t.name + ' would rent ' + S.place.name + ' for ' + F.usd(S.buyer.rent) + ' a month.');
    say(S, 'p2', t.type === 'cheat' ? 'I can start tomorrow. I have been through a rough patch with money, but I will make it up.' : 'I can start next week. I have steady work and references.');
    S.mode = 'tenant';
  }
  function acceptTenant(S) {
    const W = WD(), t = S.buyer; W.setPlace(S.place.id, { run: false, tenant: { pid: t.p.id, rent: t.rent, since: hour(), owed: 0 } }); S.place = W.place(S.place.id);
    if (BW.meta) BW.meta.note('tenant'); say(S, 'm', 'Rented out at ' + F.usd(t.rent) + ' a month.'); S.buyer = null; S.mode = 'root';
  }
  function evict(S) { const t = S.place.tenant; WD().setPlace(S.place.id, { tenant: null }); S.place = WD().place(S.place.id); say(S, 'm', 'The tenant is gone.' + (t && t.owed ? ' They still owe you ' + F.usd(t.owed) + '.' : '')); }

  /* ---------- work for others: honest shops pay, the scammer keeps your wages ---------- */
  const JOBS = [['stock', 'Stock the shelves', 55], ['serve', 'Serve customers for a day', 70], ['signs', 'Write the price signs', 45], ['advice', 'Give the owner business advice', 90], ['survey', 'Do a customer survey', 80]];
  const jobPay = (base, p) => Math.round(base * BW.CITYDATA[p.city].wage / 100 / 5) * 5;
  const TELL = ['Pay comes at the end of the month, you know how it is.', 'Cash is tight today. I will pay you double next week.', 'My accountant pays everyone on the 30th. Trust me.'];
  function startJob(S, j) {
    const o = S.person, W = WD(), last = W.memory(o.id, 'job')[0];
    if (last && hour() - last[0] < 24) { say(S, 'p', 'I have no more work for you today. Come back tomorrow.'); S.mode = 'root'; return; }
    const pay1 = jobPay(j[2], S.place);
    say(S, 'me', 'I will do this: ' + j[1].toLowerCase() + '.');
    if (j[0] === 'advice') { const q = BW.travel.HELP[Math.floor(Math.random() * BW.travel.HELP.length)]; S.quiz = { kind: 'advice', pay: pay1, right: q[1], opts: shuffle([q[1]].concat(q[2])) }; say(S, 'p', q[0].replace(/^[^:]*: /, '').replace(/^"|"$/g, '') + ' What would you do?'); S.mode = 'quiz'; return; }
    if (j[0] === 'survey') { const c = WD().city(S.place.city), t = BW.cityx.truth(c.key), q = shuffle(t.decoys).slice(0, 2).concat([t.lack]); S.quiz = { kind: 'survey', pay: pay1, right: t.lack, opts: shuffle(q) }; say(S, 'p', 'Ask around ' + c.short + ': which kind of shop does the town lack most? Check Boogle if you want to be sure.'); S.mode = 'quiz'; return; }
    finishJob(S, pay1);
  }
  function answerQuiz(S, t) {
    const q = S.quiz; say(S, 'me', t); S.quiz = null; S.mode = 'root';
    if (t === q.right) { if (BW.meta) BW.meta.note('quiz'); finishJob(S, q.pay); } else { WD().remember(S.person.id, 'job', 0, 0); say(S, 'p', q.kind === 'survey' ? 'Hm, that does not match what my customers tell me. No pay for a wrong answer.' : 'I do not think that will work. Thanks anyway.'); }
  }
  function finishJob(S, pay1) {
    const o = S.person, W = WD(), loc = { person: o.id, place: S.place.id, amt: pay1, what: 'worked a shift at ' + S.place.name };
    W.remember(o.id, 'job', pay1, 0); if (BW.meta) BW.meta.note('job'); say(S, 'm', 'You work through the day.');
    if (o.type === 'honest') { if (Math.random() < .8) { earn(pay1); if (BW.meta) BW.meta.add('jobpay', pay1); BW.sfx('coin'); say(S, 'p', 'Good work. Here is ' + F.usd(pay1) + ' in cash.'); } else { later('wage', loc, [20, 26]); say(S, 'p', 'The cash comes in tomorrow morning. I will pay you ' + F.usd(pay1) + ' then.'); } W.remember(o.id, 'paid', pay1, 3); }
    else if (o.type === 'betray') { const half = Math.round(pay1 / 10) * 5; earn(half); if (BW.meta) BW.meta.add('jobpay', half); BW.sfx('coin'); say(S, 'p', 'Here is half, ' + F.usd(half) + '. The rest on Friday.'); addLoss(pay1 - half, o, S.place, 'unpaid wage'); later('found', Object.assign({}, loc, { amt: pay1 - half }), [48, 96]); }
    else { say(S, 'p', pick(TELL)); addLoss(pay1, o, S.place, 'unpaid wage'); W.remember(o.id, 'scam', pay1, -4); later('found', loc, [48, 96]); }
  }

  /* ---------- run your own business: staff, circulars, applicants ----------
     Revenue per month = rent value x (0.4 + 1.6 x staffed share). Wages = 0.5 x rent value in total when fully staffed. Renting out earns the rent only.
     Honest staff do the job; a cheat skims 15 percent of revenue until found; a betrayer leaves for a rival after a while. */
  const BIZ = ['shop', 'market', 'agency', 'company', 'factory', 'farm'];
  const needStaff = p => Math.max(1, Math.ceil(p.floors * WD().kind(p.kind).cap / 5));
  const wageOf = p => Math.max(10, Math.round(WD().rent(p) * .5 / needStaff(p) / 10) * 10);
  const staffOf = p => (p.staff || []);
  const share = p => Math.min(1, staffOf(p).length / needStaff(p));
  deal.monthly = function (p) { const R = WD().rent(p), n = staffOf(p).length, wage = staffOf(p).reduce((a, x) => a + x.wage, 0); return { revenue: Math.round(R * (.4 + 1.6 * share(p))), wages: wage, need: needStaff(p), n: n }; };
  function circular(S) {
    const p = S.place, W = WD(), c = 60;
    if (p.apps && p.apps.length) { say(S, 'm', 'There are already applicants waiting. See them first.'); return; }
    if ((p.hiring || 0) > hour()) { say(S, 'm', 'Your circular is still out. Applicants usually come within a day.'); return; }
    if (!pay(c)) { say(S, 'm', 'A circular costs ' + F.usd(c) + '. You have ' + F.usd(cash()) + '.'); return; }
    W.setPlace(p.id, { hiring: hour() + 30 }); S.place = W.place(p.id);
    BW.live.postRaw(0, { who: 'me', title: 'Now hiring at ' + p.name, text: p.name + ' in ' + W.city(p.city).short + ' is looking for staff. Message us or visit with your references.', kind: 'biz', city: p.city, place: p.id });
    later('apply', { place: p.id }, [8, 24]);
    say(S, 'm', 'Circular posted on FaceBiz. People usually answer within a day.');
  }
  function makeApps(e) {
    const W = WD(), p = W.place(e.place); if (!p || p.owner !== W.PLAYER) return;
    const taken = {}; staffOf(p).forEach(x => { taken[x.pid] = 1; });
    const pool = W.people(p.city).filter(x => x.role !== W.kind('police').role && !taken[x.id] && W.ownerOf && true);
    const apps = []; while (apps.length < 3 && pool.length) { const q = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], base = wageOf(p); apps.push({ pid: q.id, wage: Math.round(base * (.9 + Math.random() * .25) * (BW.rep ? BW.rep.wageMul() : 1) / 10) * 10 }); }
    W.setPlace(p.id, { apps: apps, hiring: 0 });
    ui.toast(apps.length + ' people applied for work at ' + p.name + '. Open it to read their applications.', 'good');
  }
  const REF = { honest: ['Two references, both reachable.', 'A former boss will vouch for me.', 'My last employer wrote a letter.'], cheat: ['References? They moved abroad, you cannot call them.', 'I do not like to bother old bosses. Trust me, I am good.'], betray: ['A few references, one is a rival of yours, actually.', 'References are fine. I get many offers, so I need an answer soon.'] };
  function applicant(S, a) {
    const W = WD(), q = W.person(a.pid); if (!q) return;
    const r = (k, arr) => arr[Math.floor(hashN(q.id + k) * arr.length) % arr.length];
    say(S, 'me', 'Tell me about yourself, ' + q.name.split(' ')[0] + '.');
    S.npc = q; say(S, 'p3', r('x', ['I have ' + (2 + Math.floor(hashN(q.id + 'y') * 9)) + ' years of experience.', 'I learn fast and I work hard.']) + ' ' + r(q.type, REF[q.type]) + ' I want ' + F.usd(a.wage) + ' a month.' + (q.type === 'cheat' && hashN(q.id + 'adv') < .6 ? ' Could you pay the first month in advance? I am short this week.' : ''));
    S.mode = 'applicant'; S.cand = a;
  }
  function hire(S, a) {
    const W = WD(), p = S.place, q = W.person(a.pid), list = staffOf(p).concat([{ pid: a.pid, wage: a.wage, since: hour() }]);
    if (q.type === 'cheat' && hashN(q.id + 'adv') < .6) { if (!pay(a.wage)) { say(S, 'm', 'They want the first month in advance, ' + F.usd(a.wage) + '. You have ' + F.usd(cash()) + '.'); return; } say(S, 'm', 'You paid the first month in advance. Hm.'); }
    W.setPlace(p.id, { staff: list, apps: (p.apps || []).filter(x => x.pid !== a.pid) }); S.place = W.place(p.id);
    W.remember(q.id, 'hired', a.wage, 3); if (BW.meta) BW.meta.note('hire');  say(S, 'me', 'You are hired.'); say(S, 'p3', 'Thank you. I start tomorrow.'); S.mode = 'staff'; S.cand = null; S.npc = null;
  }
  function fire(S, x) { const p = S.place, q = WD().person(x.pid); WD().setPlace(p.id, { staff: staffOf(p).filter(y => y.pid !== x.pid) }); S.place = WD().place(p.id); say(S, 'me', 'I have to let ' + (q ? q.name : 'them') + ' go.'); }
  function staffDaily(p) {
    const W = WD(), st = staffOf(p); if (!p.run || p.tenant) return;
    const rev = W.rent(p) * (.4 + 1.6 * share(p)) * (1 + .45 * (p.branches || 0)) * (BW.empire ? BW.empire.mult(p) : 1) / 30, wages = st.reduce((a, x) => a + x.wage, 0) * (1 + .3 * (p.branches || 0)) * 1.08 / 30, w = wallet();
    let skim = 0; st.forEach(x => { const q = W.person(x.pid); if (q && q.type === 'cheat') skim += .15 / Math.max(1, st.length); });
    const get = rev * (1 - Math.min(.6, skim));
    if (w.hand + get < wages) { if (st.length) { W.setPlace(p.id, { staff: [] }); ui.toast('You could not pay the staff at ' + p.name + '. They all left.', 'bad'); } return; }
    w.hand += get - wages; if (BW.realism2) BW.realism2.ledger(p.id, get, wages);
    /* a cheat is found after a while, a betrayer leaves for a rival */
    st.slice().forEach(x => {
      const q = W.person(x.pid); if (!q || hour() - (x.since || 0) < 24 * 20) return;
      if (q.type === 'cheat' && Math.random() < .04) { const lost = Math.round(rev * 30 * .15 * 2); addLoss(lost, q, p, 'stolen by staff'); W.setPlace(p.id, { staff: staffOf(p).filter(y => y.pid !== x.pid) }); W.remember(q.id, 'scam', lost, -10); W.event({ type: 'fraud', place: p.id, person: q.id, title: q.name + ' caught taking money from ' + p.name, body: 'Takings at ' + p.name + ' did not add up. The employee is gone and the owner is counting the loss.', k: 'r', hours: 96, label: 'Theft at ' + p.name }); }
      else if (q.type === 'betray' && Math.random() < .03) { W.setPlace(p.id, { staff: staffOf(p).filter(y => y.pid !== x.pid) }); W.remember(q.id, 'quit', 0, -4); ui.toast(q.name + ' left ' + p.name + ' for a rival and took some customers.', 'bad'); }
    });
  }

  /* ---------- police desk ---------- */
  function openLosses() { return store().loss.filter(x => x.st === 'open'); }
  function report(S, l) {
    const W = WD(), rep = BW.rep ? BW.rep.value() : 55, o = l.person && W.person(l.person), age = hour() - l.h;
    const proof = o && W.memory(o.id, 'papers').length ? .2 : 0, chance = Math.max(.12, Math.min(.8, .28 + rep / 250 + proof - Math.min(.25, age / 2400)));
    say(S, 'me', 'I want to report ' + (o ? o.name : 'a seller') + ' for taking ' + F.usd(l.amt) + '.');
    if (Math.random() < chance) {
      const back = Math.round(l.amt * (.4 + Math.random() * .6)); l.st = 'won'; earn(back); if (BW.meta) BW.meta.note('recover');  BW.sfx('good');
      say(S, 'p', 'We found him. ' + F.usd(back) + ' has been recovered for you.'); if (o) W.remember(o.id, 'caught', back, -5);
      W.event({ type: 'arrest', person: o && o.id, city: S.place.city, title: (o ? o.name : 'A seller') + ' arrested for fraud in ' + W.city(S.place.city).short, body: 'Police returned money to a victim.', k: 'g', mark: false });
    } else { l.st = 'lost'; say(S, 'p', pick(['We have no way to trace the money. I am sorry.', 'There is not enough proof. Without papers and messages, it is your word against theirs.'])); }
    BW.save.commit();
  }

  /* ---------- options per mode ---------- */
  function opts(S) {
    const W = WD(), p = S.place, o = S.person, K = W.kind(p.kind), O = [], back = { t: 'Back', f: () => { S.mode = 'root'; } };
    if (S.done) return [{ t: 'Leave', f: () => close() }];
    if (deal.modes[S.mode]) return deal.modes[S.mode](S, back);
    if (S.mode === 'sign') return [{ t: 'Save sign', f: () => saveSign(S) }, back];
    if (S.mode === 'goods') {
      goodsOf(p).forEach(g => { O.push({ t: g + ': ' + unit(buyPx(g, p)) + ' each, buy 1', f: () => buyGood(S, g, 1) }); O.push({ t: 'Buy 10 ' + g + ' (' + F.usd2(buyPx(g, p) * 10) + ')', f: () => buyGood(S, g, 10) }); });
      if (p.kind === 'market' && BW.realism2) goodsOf(p).slice(0, 3).forEach(g => O.push({ t: 'Buy 10 ' + g + ' on 30-day credit (+6 percent)', f: () => BW.realism2.buyOnCredit(S, g, 10) }));
      return O.concat([back]);
    }
    if (S.mode === 'sellgoods') {
      const inv = store().inv, names = Object.keys(inv);
      if (!names.length) say(S, 'm', 'You are not carrying any goods.');
      names.forEach(g => { O.push({ t: 'Sell all ' + inv[g].q + ' ' + g + ' at ' + unit(sellPx(g, p)) + ' (you paid ' + unit(inv[g].cost) + ')', f: () => sellGood(S, g, inv[g].q) }); });
      return O.concat([back]);
    }
    if (S.mode === 'build') {
      const b = S.build, max = b ? W.maxFloors(b.kind, p.city) : 0;
      D.BUILDABLE.forEach(k => { const ok = W.unlocked(k); O.push({ t: (b && b.kind === k ? '> ' : '') + W.kind(k).label + ' (from ' + F.usd(W.cost(k, 1, p.city)) + ')', off: ok ? '' : 'Pass level ' + W.kind(k).unlock + ' to unlock', f: () => { S.build = { kind: k, floors: 1 }; say(S, 'm', W.kind(k).label + ': ' + W.capacity(k, 1) + ' people per floor, rent about ' + F.usd(W.rentFor(k, 1, p.city)) + ' a month per floor. Up to ' + W.maxFloors(k, p.city) + ' floors here.'); } }); });
      if (b) {
        O.push({ t: 'Fewer floors', off: b.floors > 1 ? '' : 'Minimum 1', f: () => { b.floors--; } });
        O.push({ t: 'More floors (now ' + b.floors + ' of ' + max + ')', off: b.floors < max ? '' : 'Tallest allowed here', f: () => { b.floors++; } });
        O.push({ t: 'Build ' + b.floors + ' ' + (b.floors > 1 ? 'floors' : 'floor') + ' for ' + F.usd(buildCost(S)), f: () => doBuild(S) });
      }
      return O.concat([back]);
    }
    if (S.mode === 'jobs') { JOBS.forEach(j => O.push({ t: j[1] + ' (about ' + F.usd(jobPay(j[2], p)) + ')', f: () => startJob(S, j) })); return O.concat([back]); }
    if (S.mode === 'quiz') return S.quiz.opts.map(t => ({ t: t, f: () => answerQuiz(S, t) }));
    if (S.mode === 'staff') {
      const m = deal.monthly(p);
      staffOf(p).forEach(x => { const q = W.person(x.pid); O.push({ t: 'Let go ' + (q ? q.name : 'staff') + ' (' + F.usd(x.wage) + ' a month)', f: () => fire(S, x) }); });
      if (p.apps && p.apps.length) p.apps.forEach(a => { const q = W.person(a.pid); O.push({ t: 'Interview ' + (q ? q.name : 'applicant') + ' (asks ' + F.usd(a.wage) + ')', f: () => applicant(S, a) }); });
      else O.push({ t: 'Post a job circular (' + F.usd(60) + ')', off: staffOf(p).length >= m.need ? 'You are fully staffed' : '', f: () => circular(S) });
      return O.concat([back, { t: 'Ask Uday', k: 'u', f: () => say(S, 'u', 'Hiring is a deal like any other. Ask for references and call them. Someone who wants money in advance, or cannot give a reference, is telling you something.') }]);
    }
    if (S.mode === 'applicant') { const a = S.cand; return [{ t: 'Hire for ' + F.usd(a.wage) + ' a month', f: () => hire(S, a) }, { t: 'Ask Uday', k: 'u', f: () => { const q = WD().person(a.pid), t = q.type; say(S, 'u', t === 'cheat' ? 'Notice: no reachable references' + (hashN(q.id + 'adv') < .6 ? ' and a request for pay in advance' : '') + '. I would not hire this person.' : t === 'betray' ? 'Good on paper, but they mention other offers and want a quick answer. Loyal people do not usually say that. Hire with care.' : 'Clear references and no pressure. That is how good applicants usually look.'); } }, { t: 'Not this one', f: () => { S.mode = 'staff'; S.cand = null; S.npc = null; } }]; }
    if (S.mode === 'buyer') return [{ t: 'Accept ' + F.usd(S.buyer.offer), f: () => acceptBuyer(S) }, { t: 'Decline', f: () => { say(S, 'me', 'No thank you.'); S.buyer = null; S.mode = 'root'; } }];
    if (S.mode === 'tenant') return [{ t: 'Accept ' + S.buyer.p.name.split(' ')[0] + ' at ' + F.usd(S.buyer.rent) + ' a month', f: () => acceptTenant(S) }, { t: 'Look for someone else', f: () => { S.buyer = null; findTenant(S); } }, back];
    if (S.mode === 'report') {
      openLosses().forEach(l => { const q = l.person && W.person(l.person); O.push({ t: 'Report ' + (q ? q.name : 'a seller') + ': lost ' + F.usd(l.amt) + ' (' + l.why + ')', f: () => report(S, l) }); });
      if (!O.length) say(S, 'p', 'You have no losses on file.');
      return O.concat([back]);
    }
    /* root */
    if (S.inst && p.kind !== 'police') return BW.inst.opts(S, common(S));
    const lv = BW.missions && BW.missions.levelsAt(p);
    if (lv && lv.length) lv.forEach(x => { O.push({ t: (x.s === 'done' ? 'Replay: Level ' : x.s === 'cooldown' ? 'Opens soon: Level ' : BW.save.d.run && BW.save.d.run.level === x.L.id ? 'Continue: Level ' : 'Yes, start Level ') + x.L.id + ', ' + x.L.title, off: x.s === 'cooldown' ? 'This level opens in ' + BW.game.clock(BW.game.cooldownLeft()) : '', k: 'm', f: () => { close(); BW.game.begin(x.L.id); } }); });
    if (S.home) {
      const hm = BW.missions.home();
      if (hm.owed > 0) O.push({ t: 'Pay the rent I owe (' + F.usd(Math.round(hm.owed)) + ')', off: cash() > 0 ? '' : 'You have no cash yet', f: () => { const a = BW.missions.payOwed(); say(S, 'me', 'I paid ' + F.usd(Math.round(a)) + ' of the rent.'); } });
      return O.concat(common(S));
    }
    if (p.kind === 'police') {
      O.push({ t: 'Report a scam (' + openLosses().length + ' losses)', off: openLosses().length ? '' : 'You have no losses to report', f: () => { S.mode = 'report'; } });
      O.push({ t: 'I got a letter about a case', f: () => { close(); ui.go('feed'); } });
      O.push({ t: 'How safe is this city?', f: () => { const c = W.city(p.city); say(S, 'me', 'How safe is ' + c.short + '?'); say(S, 'p', c.danger >= 55 ? 'Not very. Fraud is common here. Check who you deal with.' : c.danger >= 35 ? 'Average. Most trouble comes from people who promise too much.' : 'Quiet. But scammers travel, so stay careful.'); } });
      return O.concat(common(S));
    }
    if (S.own) {
      O.push({ t: 'Edit signboard', f: () => { S.mode = 'sign'; S.draft = p.sign; } });
      if (BIZ.indexOf(p.kind) >= 0 && !p.tenant) {
        const m = deal.monthly(p);
        O.push({ t: p.run ? 'Stop running it myself' : 'Run it myself (about ' + F.usd(m.revenue) + ' a month alone, up to ' + F.usd(Math.round(WD().rent(p) * 2)) + ' with full staff)', f: () => { W.setPlace(p.id, { run: !p.run }); S.place = W.place(p.id); say(S, 'm', S.place.run ? 'You run ' + p.name + ' yourself now. Staff raises sales a lot, wages cost about half the rent value in total.' : 'You stopped running it.'); } });
        if (p.run) O.push({ t: 'Staff (' + m.n + ' of ' + m.need + ' needed)', f: () => { S.mode = 'staff'; say(S, 'm', 'You have ' + m.n + ' of ' + m.need + ' staff. Revenue now about ' + F.usd(m.revenue) + ' a month, wages ' + F.usd(m.wages) + '.'); } });
      }
      if (p.kind === 'land' || (p.kind === 'farm' && false)) O.push({ t: 'Build here', f: () => { S.mode = 'build'; S.build = null; } });
      if (p.kind !== 'land' && p.floors < W.maxFloors(p.kind, p.city)) { const c = W.cost(p.kind, p.floors + 1, p.city) - W.cost(p.kind, p.floors, p.city); O.push({ t: 'Add a floor (' + F.usd(c) + ')', f: () => addFloor(S) }); }
      if (p.tenant) O.push({ t: 'Evict tenant', f: () => evict(S) });
      else if (p.kind !== 'land') O.push({ t: 'Rent it out', f: () => findTenant(S) });
      deal.extras.forEach(f => f(S, O));
      O.push({ t: 'Sell it', off: p.tenant ? 'Evict the tenant first' : '', f: () => findBuyer(S) });
      return O.concat(common(S));
    }
    if (S.lease) {
      O.push({ t: 'Edit signboard', f: () => { S.mode = 'sign'; S.draft = p.sign; } });
      O.push({ t: 'End the lease', f: () => endLease(S) });
    }
    if ((p.kind === 'shop' || p.kind === 'market' || p.kind === 'agency') && o && !S.lease) O.push({ t: 'Ask about work', f: () => { S.mode = 'jobs'; say(S, 'me', 'Do you have any work for me?'); say(S, 'p', pick(['Maybe. What can you do?', 'I could use a hand. Take a look.'])); } });
    if (p.kind === 'shop' || p.kind === 'market') {
      const wholesale = p.kind === 'market' && !BW.save.d.progress.passed[1];
      O.push({ t: p.kind === 'market' ? 'Wholesale prices' : 'See what you sell', off: wholesale ? 'Wholesale opens after you pass level 1' : '', f: () => { S.mode = 'goods'; } });
      O.push({ t: 'Sell my goods here', f: () => { S.mode = 'sellgoods'; } });
    }
    if (o && !S.lease) {
      const o2 = listed(S), ok = W.unlocked(p.kind), lock = ok ? '' : 'Pass level ' + K.unlock + ' to unlock ' + K.label.toLowerCase() + 's';
      if (o2 === 'sale') {
        O.push({ t: 'Buy for ' + F.usd(S.price), off: lock, f: () => buy(S) });
        O.push({ t: 'Offer 90 percent', f: () => haggle(S, .9) }); O.push({ t: 'Offer 75 percent', f: () => haggle(S, .75) });
      }
      if (o2 === 'none') O.push({ t: 'Offer 40 percent over value', f: () => premium(S) });
      if (o2 === 'rent' || o2 === 'sale') O.push({ t: 'Rent it for ' + F.usd(W.rent(p)) + ' a month', off: p.kind === 'house' || ok ? '' : lock, f: () => rentIn(S) });
      O.push({ t: 'Check ownership papers (' + F.usd(fee(p)) + ')', off: S.papers ? 'Already checked' : '', f: () => papers(S) });
    }
    deal.extras.forEach(f => f(S, O));
    return O.concat(common(S));
  }
  function common(S) {
    return [{ t: 'Ask Uday', k: 'u', f: () => { say(S, 'u', udayWords(S)); } }, { t: 'Ask Mia', k: 'm', f: () => { say(S, 'm', miaWords(S)); } }, { t: 'Leave', k: 'x', f: () => close() }];
  }

  /* ---------- drawing ---------- */
  function who(S, w) {
    if (w === 'p') return S.person ? S.person.name : 'Seller';
    if (w === 'p2') return S.buyer ? S.buyer.p.name : 'Visitor';
    if (w === 'p3') return S.npc ? S.npc.name : 'Applicant';
    return w === 'u' ? 'Uday' : w === 'm' ? 'Mia' : me();
  }
  function render(S) {
    const W = WD(), p = S.place, box = S.stage.querySelector('.dl') || S.stage.appendChild(h('div', { class: 'dl' }));
    box.textContent = '';
    const sp = S.mode === 'applicant' && S.npc ? S.npc : S.person;
    const head = h('div', { class: 'dl-h' },
      sp ? W.avatar(sp.id, 44) : BW.avatar('Mia Tanaka', 44, 'ambitious'),
      h('div', { class: 'grow' }, h('b', { text: sp ? sp.name : 'Mia Tanaka' }), h('div', { class: 'muted small', text: (sp ? sp.role : 'Your assistant') + ' - ' + p.name })),
      h('button', { class: 'x', type: 'button', onclick: () => close() }, 'x'));
    const log = h('div', { class: 'dl-log' }, S.log.map(m => {
      const side = m.w === 'me' ? 'me' : m.w === 'u' ? 'u' : m.w === 'm' ? 'm' : 'p';
      return h('div', { class: 'dl-m ' + side }, m.w === 'u' ? IC.u() : m.w === 'm' ? IC.m() : null, h('div', null, h('small', { text: m.n || who(S, m.w) }), h('div', { text: m.t })));
    }));
    const body = [head, log];
    if (S.mode === 'sign') {
      const inp = h('input', { class: 'dl-in', type: 'text', maxlength: '40', value: S.draft, placeholder: 'Type your sign (40 letters)', oninput: e => { S.draft = e.target.value; } });
      body.push(h('div', { class: 'dl-sign' }, h('div', { class: 'sgn', text: S.draft || p.sign }), inp));
      inp.addEventListener('input', e => { box.querySelector('.sgn').textContent = e.target.value || p.sign; });
    }
    const os = opts(S), wrap = h('div', { class: 'dl-o' });
    os.forEach(o => {
      const b = h('button', { class: 'dl-b' + (o.k ? ' k-' + o.k : '') + (o.off ? ' off' : ''), type: 'button', title: o.off || '', onclick: () => { if (o.off) { say(S, 'm', o.off + '.'); render(S); return; } BW.sfx('click'); o.f(); if (cur === S) render(S); } }, o.t);
      wrap.appendChild(b);
    });
    body.push(h('div', { class: 'dl-cash small muted', text: 'Cash in hand: ' + F.usd(cash()) }), wrap);
    BW.put(box, body);
    log.scrollTop = log.scrollHeight;
    const inp = box.querySelector('.dl-in'); if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
  function close() { if (cur) { const b = cur.stage.querySelector('.dl'); if (b) b.remove(); BW.mapcity.apply(null); } cur = null; }
  deal.close = close;
  deal.open = function (place, stage) {
    close(); const old = stage.querySelector('.mc-card'); if (old) old.remove();
    if (BW.travel && !BW.travel.at(place.city)) { BW.mapcity.card(place, stage, BW.travel.here()); return; }
    const S = cur = mk(place, stage); greet(S);
    /* a level starts from this place: Uday asks first */
    const lvs = BW.missions && BW.missions.levelsAt(place);
    if (lvs && lvs.length) { const x = lvs[0], run = BW.save.d.run; say(S, 'u', run && run.level === x.L.id ? 'Level ' + x.L.id + ' (' + x.L.title + ') is running. Want to continue it here?' : x.s === 'done' ? 'You passed Level ' + x.L.id + ' (' + x.L.title + '). Want to replay it here for more stars?' : x.s === 'cooldown' ? 'Level ' + x.L.id + ' (' + x.L.title + ') opens soon. Study while you wait.' : 'Level ' + x.L.id + ': ' + x.L.title + '. This is a good place to start it. Want to start this level here?'); }
    render(S);
  };
  deal.current = () => cur;
  /* other files (js/biz.js) add modes, root options and delayed events through these */
  deal.modes = {}; deal.extras = []; deal.pend = {};
  deal.api = { say: say, pay: pay, earn: earn, later: later, addLoss: addLoss, hour: hour, cash: cash, shuffle: shuffle, pick: pick, rint: rint, hashN: hashN, close: close, render: () => { if (cur) render(cur); }, retail: retail, buyPx: buyPx, sellPx: sellPx, goodsOf: goodsOf, fee: fee };
  /* take over the click on a map place */
  if (BW.mapcity) BW.mapcity.onPlace = (place, stage) => { BW.mapcity.apply(place.id); deal.open(place, stage); };

  /* ---------- time: rent, tenants, scams discovered, double sales ---------- */
  function hourly() {
    const st = WD().store(); if (!st || !st.pend.length) return;
    const now = hour(), W = WD(), keep = [];
    st.pend.forEach(e => {
      if (e.h > now) { keep.push(e); return; }
      const o = W.person(e.person), p = W.place(e.place);
      if (e.k === 'apply') { makeApps(e); return; }
      if (deal.pend[e.k]) { deal.pend[e.k](e); return; }
      if (e.k === 'wage') { earn(e.amt); if (BW.meta) BW.meta.add('jobpay', e.amt); BW.sfx('coin'); ui.toast((o ? o.name : 'The shop') + ' paid you ' + F.usd(e.amt) + ' for your work.', 'good'); return; }
      if (e.k === 'found' && /^(worked|delivered|supplied)/.test(e.what || '')) {
        ui.toast((o ? o.name : 'The shop owner') + ' never paid you ' + F.usd(e.amt) + '. Police may help, and other workers should be warned.', 'bad');
        W.event({ type: 'fraud', place: e.place, person: e.person, title: (o ? o.name : 'A shop owner') + ' accused of not paying for work in ' + W.city(o ? o.city : p.city).short, body: 'A worker says they ' + e.what + ' and were never paid.', k: 'r', hours: 96, label: 'Unpaid wages', icon: 'mark' });
        if (BW.missions && o) BW.missions.rotate(o.city, o.id);
        return;
      }
      if (e.k === 'found') {
        ui.toast('A deal went bad: ' + (o ? o.name : 'a seller') + ' took ' + F.usd(e.amt) + ' and vanished. The police may help.', 'bad');
        W.event({ type: 'fraud', place: e.place, person: e.person, title: (o ? o.name : 'A man') + ' accused of taking money and vanishing in ' + W.city(o ? o.city : p.city).short, body: 'A buyer says they ' + e.what + ' and never got what was promised.', k: 'r', hours: 96, label: 'Scam reported', icon: 'mark' });
        if (BW.rep && BW.rep.add) BW.rep.add('deal', -1, null, 'a scam');
      } else if (e.k === 'dbl' && p && p.owner === W.PLAYER) {
        const back = Math.round(e.amt * .3); W.setPlace(p.id, { owner: e.person, offer: 'none', tenant: null, run: false, staff: [], apps: [], hiring: 0 }); earn(back);
        addLoss(e.amt - back, o, p, 'sold twice');
        ui.toast('Another buyer showed papers for ' + p.name + '. You lose it and get back only ' + F.usd(back) + '.', 'bad');
        W.event({ type: 'fraud', place: p.id, person: e.person, title: (o ? o.name : 'A seller') + ' sold ' + p.name + ' to two buyers', body: 'Courts sided with the first registered paper. The second buyer got ' + F.usd(back) + ' back.', k: 'r', hours: 120, label: 'Sold twice' });
      }
    });
    st.pend = keep; BW.save.commit();
  }
  function daily() {
    const W = WD(), st = W.store(); if (!st) return;
    /* rent you pay */
    for (let i = st.ls.length - 1; i >= 0; i--) {
      const l = st.ls[i], d = l.rent / 30, w = wallet();
      if (w.hand >= d) { w.hand -= d; } else { st.ls.splice(i, 1); ui.toast('You could not pay the rent. The lease on ' + (W.place(l.place) || { name: 'a place' }).name + ' ended.', 'bad'); }
    }
    /* rent you collect */
    W.owned().forEach(p => {
      const t = p.tenant; if (!t) return; const tp = W.person(t.pid), d = t.rent / 30;
      const skip = tp && tp.type === 'cheat' ? Math.random() < .5 : tp && tp.type === 'betray' ? Math.random() < .05 : false;
      if (skip) { t.owed = (t.owed || 0) + d; if (!t.warned && t.owed > t.rent * .5) { t.warned = 1; ui.toast((tp ? tp.name : 'Your tenant') + ' is falling behind on rent at ' + p.name + '.', 'bad'); } }
      else { wallet().hand += d; if (BW.meta) BW.meta.add('rentin', d); }
    });
    W.owned().forEach(staffDaily);
    ui.refreshTop();
  }
  /* houses, shops and everything else you own count in net worth */
  let nwKey = -1, nwVal = 0;
  const ownedValue = () => { const W = WD(); if (!W.ready()) return 0; if (nwKey !== W.ver) { nwKey = W.ver; nwVal = W.owned().reduce((a, p) => a + W.value(p), 0); } return nwVal; };
  deal.ownedValue = ownedValue;
  if (BW.bank && BW.bank.netWorth && !BW.bank._nw0) { BW.bank._nw0 = BW.bank.netWorth; BW.bank.netWorth = function () { return BW.bank._nw0.apply(BW.bank, arguments) + ownedValue(); }; }
  if (BW.bus) { BW.bus.on('hour', hourly); BW.bus.on('day', daily); }
})(window.BW);
