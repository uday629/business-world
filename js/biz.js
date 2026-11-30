/* Business World - the business forms behind the 16 levels, played on the map through the talk window (js/deal.js).
   Online store: sell goods to customers in a shop of yours (3P: product, price, place; shipping cost between cities).
   Agency: client contracts for an agency you run (marketing, advertising, media), other agencies too, delivered with your staff.
   Factory: supply orders for a factory you run (raw material cost up front, strikes raise it, staff decides success).
   Real estate: brokerage (3 percent commission), rental management (10 percent of rent), flip and development counters live in deal.js.
   Stocks: broker desk (buy and sell shares at live prices), client funds (5 game days, index based), investment advice (fair value).
   Clients, buyers and owners can be scammers: they show tells, never a label. Results feed counters (BW.meta.add) that the level mission goals read
   (js/missions.js OBJ). All numbers are GAME values. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, D = BW.WORLDDEF, biz = BW.biz = {}, DL = BW.deal;
  const WD = () => BW.world, A = () => DL.api, store = () => WD().store(), day = () => BW.live.day(), hour = () => BW.live.W().h;
  const cl = BW.clamp, say = (S, w, t) => A().say(S, w, t);
  const add = (k, n) => { if (BW.meta) BW.meta.add(k, n == null ? 1 : n); };
  const usd = F.usd, usd2 = F.usd2;
  const nw = () => Math.max(0, BW.bank.netWorth());
  const staffN = p => (p.staff || []).length;
  const need = p => Math.max(1, Math.ceil(p.floors * WD().kind(p.kind).cap / 5));
  const share = p => Math.min(1, staffN(p) / need(p));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const others = (S, n) => { const W = WD(), P = W.kind('police').role; return W.people(S.place.city).filter(x => x.role !== P); };

  /* a seller or client who does not pay: cheat never pays, betray pays half, honest pays in full */
  function settle(S, who, amt, what, place) {
    const A_ = A(), W = WD();
    if (!who || who.type === 'honest') { if (amt >= 300) { A_.later('recv', { amt: amt }, [24 * 18, 24 * 30]); ui.toast('Invoice sent: ' + usd(amt) + ' arrives in about 30 days (net 30).', ''); return 'late'; } A_.earn(amt); BW.sfx('coin'); return 'full'; }
    if (who.type === 'betray') { const half = Math.round(amt / 20) * 10; A_.earn(half); A_.addLoss(amt - half, who, place, 'unpaid work'); A_.later('found', { person: who.id, place: place.id, amt: amt - half, what: what }, [48, 96]); return 'half'; }
    A_.addLoss(amt, who, place, 'unpaid work'); W.remember(who.id, 'scam', amt, -4); A_.later('found', { person: who.id, place: place.id, amt: amt, what: what }, [48, 96]); return 'none';
  }
  const tellOf = who => (who.type === 'cheat' ? ' ' + A().pick(['Payment comes after the results, I am sure you understand.', 'I only pay in cash, after delivery. No contracts, they slow things down.', 'My accountant will settle everything next month.']) : who.type === 'betray' ? ' ' + A().pick(['I have other agencies pitching me, so I need a quick yes.', 'If you do well I might pay a bonus. If not, we will talk.']) : '');

  /* ---------- 3P: sell goods to customers ---------- */
  const SHOPTYPE = g => { const s = D.SHOPS.find(x => x[2].indexOf(g) >= 0); return s ? s[0] : null; };
  function demandBase(S, g) {
    const W = WD(), p = S.place, c = W.city(p.city), t = SHOPTYPE(g), miss = BW.cityx ? BW.cityx.missing(c) : [];
    const lack = t && miss.indexOf(t) >= 0 ? 1.4 : 1, sign = p.sign && p.sign.toLowerCase().indexOf(String(g).toLowerCase().split(' ')[0]) >= 0 ? 1.15 : 1;
    const ls = store().listed || {}, boost = ls[g] && ls[g] > hour() ? 1.25 : 1;
    const tr = BW.cityx && t ? 1 + BW.cityx.trend(t) : 1;
    const R2 = BW.realism2, env = (R2 ? R2.factor(c.key) * R2.season('retail') : 1) * (.85 + (BW.rep ? BW.rep.value() : 55) / 333);
    return { base: 8 * c.dem.retail * (.7 + .6 * c.mood / 100) * lack * sign * boost * tr * env, lack: lack > 1, sign: sign > 1, boost: boost > 1, c: c };
  }
  function demandText(S) {
    const inv = store().inv, gs = Object.keys(inv), W = WD(), p = S.place;
    if (!gs.length) return 'You carry no goods. Buy some at a wholesale market first. Product: what people in this city want. Price: above your cost but not above the market. Place: where it sells.';
    return gs.map(g => { const d = demandBase(S, g), it = inv[g], ship = it.city && it.city !== p.city ? W.miles(it.city, p.city) * .002 : 0; return g + ': about ' + Math.round(d.base) + ' customers a day at market price' + (d.lack ? ' (the city lacks this kind of shop: demand is higher)' : '') + (d.sign ? ', your sign helps' : ', a sign with the product name would help') + (d.boost ? ', your FaceBiz listing brings extra buyers' : '') + '. You paid ' + usd2(it.cost) + ' each' + (ship ? ', shipping adds ' + usd2(Math.max(.3, ship)) + ' each' : '') + '.'; }).join(' ');
  }
  function sellDay(S, g, f) {
    const W = WD(), p = S.place, st = store(), inv = st.inv, it = inv[g]; if (!it) return;
    st.sold = st.sold || {}; const key = p.id + ':' + g;
    if (st.sold[key] === day()) { say(S, 'm', 'You already sold ' + g + ' here today. Customers come back tomorrow.'); return; }
    const d = demandBase(S, g), units = Math.min(it.q, Math.round(d.base * Math.exp(-2.4 * (f / (BW.realism2 ? BW.realism2.priceFactor(p.city) : 1) - 1))));
    say(S, 'me', 'Selling ' + g + ' at ' + (f < 1 ? 'a low' : f > 1 ? 'a premium' : 'the market') + ' price.');
    if (units <= 0) { st.sold[key] = day(); say(S, 'm', 'Nobody bought at that price today. A premium needs a reason: a sign, a lack in the city, quality.'); return; }
    const m = A().retail(g, p), rev = units * m * f, ship = it.city && it.city !== p.city ? units * Math.max(.3, W.miles(it.city, p.city) * .002) : 0, cost = units * it.cost, profit = rev - ship - cost;
    A().earn(rev - ship); if (BW.realism2) BW.realism2.ledger(p.id, rev - ship, cost); it.q -= units; if (it.q <= 0) delete inv[g]; st.sold[key] = day(); BW.save.commit();
    add('shoprev', rev); if (it.city && it.city !== p.city) add('shipped', rev); if (profit > 0) add('profit', profit);
    BW.sfx('coin');
    say(S, 'm', 'Sold ' + units + ' x ' + g + ' at ' + usd2(m * f) + '. Sales ' + usd2(rev) + ', goods cost ' + usd2(cost) + (ship ? ', shipping ' + usd2(ship) : '') + '. ' + (profit >= 0 ? 'Profit ' + usd2(profit) + '.' : 'Loss ' + usd2(-profit) + '. Your price was too low or your costs too high.') + ' ' + (BW.realism2 ? BW.realism2.why(p.city, 'retail') : ''));
  }
  DL.modes.sales = (S, back) => {
    const inv = store().inv, p = S.place, O = [];
    Object.keys(inv).forEach(g => { const m = A().retail(g, p); [[.9, 'cheap'], [1, 'market price'], [1.3, 'premium']].forEach(x => O.push({ t: g + ' (' + inv[g].q + ' left): ' + x[1] + ', ' + usd2(m * x[0]) + ' each', f: () => sellDay(S, g, x[0]) })); });
    if (!O.length) say(S, 'm', 'You carry no goods. Buy at a wholesale market first.');
    O.push({ t: 'Ask Mia about demand', k: 'm', f: () => say(S, 'm', demandText(S)) });
    return O.concat([back]);
  };
  DL.extras.push((S, O) => {
    const p = S.place; if ((S.own || S.lease) && p.kind === 'shop') O.push({ t: 'Sell my goods to customers', f: () => { S.mode = 'sales'; say(S, 'm', 'Pick a good and a price. Customers react to the price, to what the city lacks and to your sign.'); } });
  });

  /* FaceBiz listing: a post in the feed, +25 percent customers for that good for 3 game days */
  DL.modes.listing = (S, back) => {
    const inv = store().inv, p = S.place, O = [];
    Object.keys(inv).forEach(g => { const m = A().retail(g, p); O.push({ t: 'List ' + g + ' at ' + usd2(m) + ' on FaceBiz', f: () => { const st = store(); (st.listed = st.listed || {})[g] = hour() + 72; BW.save.commit(); BW.live.postRaw(0, { who: 'me', title: 'For sale: ' + g + ' at ' + usd2(m), text: g + ' in stock at ' + p.name + ', ' + WD().city(p.city).short + '. Visit the shop or message us.', kind: 'biz', city: p.city, place: p.id }); BW.sfx('good'); say(S, 'me', 'I posted ' + g + ' on FaceBiz.'); say(S, 'm', 'Your listing is live for 3 days. More people see it, so more customers come for ' + g + '.'); } }); });
    if (!O.length) say(S, 'm', 'You carry no goods to list. Buy some at a wholesale market first.');
    return O.concat([back]);
  };
  DL.extras.push((S, O) => { const p = S.place; if ((S.own || S.lease) && p.kind === 'shop') O.push({ t: 'Post a product listing on FaceBiz', f: () => { S.mode = 'listing'; } }); });

  /* ---------- agency: client contracts ---------- */
  const APPR = { Marketing: ['Research the customers first, then target the message', ['Spend everything on one big launch', 'Copy the competitor\'s campaign']], Advertising: ['Test small ads, measure, then scale what works', ['Buy the biggest billboard in town', 'Run ads without tracking results']], Media: ['Tell a true story with facts and real customers', ['Exaggerate to get more clicks', 'Pay for fake reviews']] };
  const TASKS = { Marketing: ['raise sales by 15 percent', 'win back lapsed customers', 'launch a new product'], Advertising: ['run a two-week ad campaign', 'set up local ads', 'build a social media presence'], Media: ['get a story into the local press', 'prepare a press release', 'handle a product recall message'] };
  function clientPool(S) {
    const W = WD(), p = S.place, local = others(S).filter(x => x.id !== p.owner), far = [];
    W.cities().forEach(c => { if (c.key !== p.city) W.places(c.key, 'agency').forEach(a => { const o = W.person(a.owner); if (o) far.push(o); }); });
    return { local: local, far: far };
  }
  function genOffers(S) {
    const W = WD(), p = S.place, pool = clientPool(S), kind = APPR[p.sub] ? p.sub : 'Marketing', R = W.rent(p), out = [];
    for (let i = 0; i < 3; i++) {
      const sub = i === 2 && pool.far.length, c = sub ? A().pick(pool.far) : A().pick(pool.local.length ? pool.local : [W.person(p.owner)]); if (!c) continue;
      out.push({ cid: c.id, kind: kind, task: A().pick(TASKS[kind]), pay: Math.max(60, Math.round(R * rnd(.5, 1.1) / 10) * 10), days: A().rint(3, 6), sub: !!sub });
    }
    W.setPlace(p.id, { offers: out, offDay: day() }); S.place = W.place(p.id);
  }
  DL.modes.clients = (S, back) => {
    const W = WD(), p = S.place, O = [];
    if (p.offDay !== day() || !p.offers) genOffers(S);
    const act = (S.place.active || []).length, cap = Math.max(1, staffN(S.place));
    (S.place.offers || []).forEach((o, i) => { const c = W.person(o.cid); if (!c) return; O.push({ t: c.name + ' (' + c.role + ', ' + W.city(c.city).short + (o.sub ? ', another agency' : '') + '): ' + o.task + ' for ' + usd(o.pay) + ' in ' + o.days + ' days', off: act >= cap ? 'You can run ' + cap + ' contract' + (cap > 1 ? 's' : '') + ' at a time with your staff. Hire more people' : '', f: () => offerFor(S, i) }); });
    if (!O.length) say(S, 'm', 'No client calls today. Come back tomorrow.');
    O.push({ t: 'Ask Uday', k: 'u', f: () => say(S, 'u', 'A client who pays only after results, only in cash, or only with no contract is asking you to carry all the risk. Ask for a deposit. Choose the method that measures results.') });
    return O.concat([back]);
  };
  function offerFor(S, i) {
    const W = WD(), o = S.place.offers[i], c = W.person(o.cid); S.buyer = { p: c };
    say(S, 'p2', 'Hello, I am ' + c.name.split(' ')[0] + '. I need help to ' + o.task + '. We can pay ' + usd(o.pay) + ' when it is done.' + tellOf(c));
    const ap = APPR[o.kind]; S.pick = { i: i, o: o, right: ap[0], opts: A().shuffle([ap[0]].concat(ap[1])) };
    say(S, 'm', 'How will you do it? Your method decides how likely the client gets results.'); S.mode = 'approach';
  }
  DL.modes.approach = (S, back) => S.pick.opts.map(t => ({ t: t, f: () => startContract(S, t) })).concat([{ t: 'Not this client', f: () => { S.mode = 'clients'; S.buyer = null; } }]);
  function startContract(S, t) {
    const W = WD(), p = S.place, pk = S.pick, o = pk.o, q = t === pk.right ? 1 : 0;
    say(S, 'me', t + '.'); say(S, 'm', q ? 'A sound method. Your team starts today.' : 'That is a risky method. It may still work, but do not count on it.');
    const act = (p.active || []).concat([{ cid: o.cid, pay: o.pay, due: hour() + o.days * 24 }]);
    W.setPlace(p.id, { active: act, offers: (p.offers || []).filter((_, k) => k !== pk.i) }); S.place = W.place(p.id);
    A().later('contract', { place: p.id, person: o.cid, pay: o.pay, q: q, kind: o.kind, task: o.task }, [o.days * 24, o.days * 24]);
    S.mode = 'clients'; S.pick = null;
  }
  DL.pend.contract = e => {
    const W = WD(), p = W.place(e.place), c = W.person(e.person); if (!p || p.owner !== W.PLAYER) return;
    const drop = () => W.setPlace(p.id, { active: (p.active || []).filter(x => !(x.cid === e.person && x.pay === e.pay)) });
    const prob = cl(.3 + .35 * e.q + .3 * share(p) + (p.run ? 0 : -.2), .1, .95);
    if (Math.random() < prob) {
      drop(); add('contract', 1); BW.sfx('good');
      const how = settle(null, c, e.pay, 'delivered a ' + e.kind.toLowerCase() + ' job for ' + (c ? c.name : 'a client'), p);
      ui.toast('Contract delivered for ' + (c ? c.name : 'a client') + ': ' + (how === 'late' ? 'invoice sent, paid in about 30 days.' : how === 'full' ? usd(e.pay) + ' paid.' : how === 'half' ? 'only half was paid.' : 'the client did not pay.'), how === 'full' || how === 'late' ? 'good' : 'bad');
    } else { drop(); if (BW.rep && BW.rep.add) BW.rep.add('deal', -1, null, 'a failed client job'); ui.toast('The client job "' + e.task + '" did not give results. No pay.', 'bad'); }
  };

  /* ---------- factory: supply orders ---------- */
  function strike(city) { return WD().events(12).some(e => e.city === city && /strike/i.test(e.title) && hour() - e.t < 24 * 7); }
  function genOrders(S) {
    const W = WD(), p = S.place, c = W.city(p.city), R = W.rent(p), pool = others(S).filter(x => x.id !== p.owner), out = [];
    for (let i = 0; i < 3; i++) { const b = A().pick(pool.length ? pool : [W.person(p.owner)]), qty = A().rint(40, 200), rev = Math.max(200, Math.round(R * rnd(.8, 1.3) * c.dem.industry / 100) * 100); out.push({ cid: b.id, qty: qty, rev: rev, days: A().rint(4, 8) }); }
    W.setPlace(p.id, { orders: out, offDay: day() }); S.place = W.place(p.id);
  }
  DL.modes.orders = (S, back) => {
    const W = WD(), O = []; if (S.place.offDay !== day() || !S.place.orders) genOrders(S);
    const p = S.place, act = (p.active || []).length, cap = Math.max(1, p.floors), st = strike(p.city);
    if (st) say(S, 'm', 'A delivery strike in ' + W.city(p.city).short + ' pushes raw material prices up 20 percent.');
    (p.orders || []).forEach((o, i) => { const b = W.person(o.cid), mat = Math.round(o.rev * .55 * (st ? 1.2 : 1) / 10) * 10; O.push({ t: b.name + ' (' + b.role + '): ' + o.qty + ' ' + (p.sub || 'units') + ' for ' + usd(o.rev) + ' in ' + o.days + ' days. Materials ' + usd(mat) + ' up front', off: share(p) < .34 ? 'You need at least a third of the workers this factory needs' : act >= cap ? 'This factory can run ' + cap + ' order' + (cap > 1 ? 's' : '') + ' at a time' : '', f: () => takeOrder(S, i, mat, st) }); });
    if (!O.length) say(S, 'm', 'No buyers called today. Come back tomorrow.');
    O.push({ t: 'Ask Mia', k: 'm', f: () => say(S, 'm', 'Success depends on workers: you have ' + staffN(p) + ' of ' + need(p) + '. More staff means fewer late or failed orders. Raw materials are paid before you start, so a failed order loses them.') });
    return O.concat([back]);
  };
  function takeOrder(S, i, mat, st) {
    const W = WD(), p = S.place, o = p.orders[i], b = W.person(o.cid);
    if (!A().pay(mat)) { say(S, 'm', 'Raw materials cost ' + usd(mat) + '. You have ' + usd(A().cash()) + '.'); return; }
    S.buyer = { p: b }; say(S, 'p2', 'Good. Deliver ' + o.qty + ' units in ' + o.days + ' days and we pay ' + usd(o.rev) + '.' + tellOf(b));
    W.setPlace(p.id, { active: (p.active || []).concat([{ cid: o.cid, pay: o.rev, due: hour() + o.days * 24 }]), orders: p.orders.filter((_, k) => k !== i) }); S.place = W.place(p.id);
    A().later('order', { place: p.id, person: o.cid, pay: o.rev, strike: st ? 1 : 0, sub: p.sub || 'goods' }, [o.days * 24, o.days * 24]);
    say(S, 'm', 'You paid ' + usd(mat) + ' for materials. Production starts.');
  }
  DL.pend.order = e => {
    const W = WD(), p = W.place(e.place), b = W.person(e.person); if (!p || p.owner !== W.PLAYER) return;
    const drop = () => W.setPlace(p.id, { active: (p.active || []).filter(x => !(x.cid === e.person && x.pay === e.pay)) });
    if (Math.random() < cl(.45 + .5 * share(p) - (e.strike ? .15 : 0) + (p.run ? 0 : -.2), .1, .95)) {
      drop(); add('order', 1); BW.sfx('good'); const how = settle(null, b, e.pay, 'supplied ' + e.sub + ' to ' + (b ? b.name : 'a buyer'), p);
      ui.toast('Order delivered to ' + (b ? b.name : 'a buyer') + ': ' + (how === 'late' ? 'invoice sent, paid in about 30 days.' : how === 'full' ? usd(e.pay) + ' paid.' : how === 'half' ? 'only half was paid.' : 'the buyer did not pay.'), how === 'full' || how === 'late' ? 'good' : 'bad');
    } else { drop(); ui.toast('The factory missed the order for ' + (b ? b.name : 'a buyer') + '. The raw materials are lost.', 'bad'); }
  };

  /* agency and factory options in the owner's menu */
  DL.extras.push((S, O) => {
    const p = S.place; if (!S.own || !p.run) return;
    if (p.kind === 'agency') O.push({ t: 'Find clients (' + (p.active || []).length + ' running)', f: () => { S.mode = 'clients'; say(S, 'm', 'Clients call every day. Check who they are before you commit your team.'); } });
    if (p.kind === 'factory') O.push({ t: 'Supply orders (' + (p.active || []).length + ' running)', f: () => { S.mode = 'orders'; say(S, 'm', 'Buyers ask for goods. Raw materials are paid up front, workers decide if you deliver.'); } });
  });

  /* ---------- real estate: brokerage and rental management ---------- */
  function broker(S) {
    const W = WD(), p = S.place, o = S.person, last = W.memory(o.id, 'broker')[0];
    /* GAME balance: you may only broker kinds of places you have unlocked (a company sale is worth millions in commission) */
    if (!W.unlocked(p.kind)) { say(S, 'p', 'This is a big deal. I only work with brokers who have already built a ' + W.kind(p.kind).label.toLowerCase() + ' business of their own. Come back later.'); return; }
    if (last && hour() - last[0] < 24 * 7) { say(S, 'p', 'You already showed this place today. Come back tomorrow.'); return; }
    const c = W.value(p) * .03; W.remember(o.id, 'broker', 1, 0);
    say(S, 'me', 'I have a buyer for ' + p.name + '. If it sells, I take 3 percent.');
    const ok = o.type === 'honest' ? .8 : o.type === 'betray' ? .6 : .25;
    if (Math.random() < ok) { const com = Math.round(c / 10) * 10; A().earn(com); add('broker', 1); BW.sfx('good'); W.remember(o.id, 'broker', com, 3); say(S, 'p', 'Done. The buyer signed. Your commission is ' + usd(com) + '.'); }
    else { say(S, 'p', o.type === 'cheat' ? 'Ah. The sale is off, the papers are "being fixed". Maybe next week.' : 'The buyer walked away at the last minute. No sale, no commission.'); say(S, 'u', o.type === 'cheat' ? 'A broker earns only if the sale is real. Check the seller owns what he sells before you bring a buyer.' : 'That happens. Brokers are paid only when a deal closes.'); }
  }
  function manageOffer(S) {
    const W = WD(), p = S.place, o = S.person, st = store();
    say(S, 'me', 'Let me manage ' + p.name + ' for you. I find the tenant and take 10 percent of the rent.');
    if (Math.random() < (o.type === 'honest' ? .85 : o.type === 'betray' ? .6 : .9)) { W.setPlace(p.id, { mgr: true }); S.place = W.place(p.id); (st.mgrs = st.mgrs || []).push(p.id); BW.save.commit(); say(S, 'p', 'Agreed. Find me a good tenant.' + (o.type === 'cheat' ? ' And we settle the commission at the end of the year, all right?' : '')); }
    else say(S, 'p', 'No, I will manage it myself.');
  }
  function findManaged(S) {
    const W = WD(), p = S.place, pool = others(S).filter(x => x.id !== p.owner), t = A().pick(pool.length ? pool : [W.person(p.owner)]), rent = W.rent(p);
    W.setPlace(p.id, { tenant: { pid: t.id, rent: rent, since: hour(), owed: 0 } }); S.place = W.place(p.id); add('manage', 1); BW.sfx('good');
    say(S, 'm', t.name + ' moves in at ' + usd(rent) + ' a month. You earn 10 percent, about ' + usd(Math.round(rent * .1)) + ' a month.');
  }
  DL.extras.push((S, O) => {
    const p = S.place, o = S.person; if (S.own || S.lease || !o || p.kind === 'police' || p.kind === 'land') return;
    if (p.offer === 'sale') O.push({ t: 'Broker a sale (3 percent commission)', f: () => broker(S) });
    if (p.offer === 'rent' && !p.mgr) O.push({ t: 'Offer to manage it for 10 percent of the rent', f: () => manageOffer(S) });
    if (p.mgr && !p.tenant) O.push({ t: 'Find a tenant for ' + o.name.split(' ')[0] + '\'s place', f: () => findManaged(S) });
  });
  /* commission from the places you manage */
  BW.bus.on('day', () => {
    const W = WD(), st = store(); if (!st || !st.mgrs || !st.mgrs.length) return; let got = 0;
    st.mgrs.forEach(id => { const p = W.place(id); if (!p || !p.mgr || !p.tenant) return; const o = W.person(p.owner), t = W.person(p.tenant.pid), d = p.tenant.rent * .1 / 30; if (o && o.type === 'cheat' && Math.random() < .5) return; if (t && t.type === 'cheat' && Math.random() < .4) return; got += d; });
    if (got > 0) { A().earn(got); add('rentin', got); }
  });

  /* ---------- stocks: broker desk, funds, advice ---------- */
  const finance = p => p.kind === 'company' && /financ|bank|asset|venture/i.test(p.sub || '');
  const idx = () => BW.live.index();
  const holdValue = () => { const sh = store() && store().sh; if (!sh) return 0; let v = 0; for (const tk in sh) v += sh[tk].q * BW.live.price(tk); return v; };
  if (BW.bank && BW.bank.netWorth) { const prev = BW.bank.netWorth; BW.bank.netWorth = function () { return prev.apply(BW.bank, arguments) + (WD().ready() ? holdValue() : 0); }; }
  const tickers = () => BW.live.all().filter(c => BW.live.price(c.tk) > 0).slice(0, 10);
  DL.modes.trade = (S, back) => {
    const sh = (store().sh = store().sh || {}), O = [];
    tickers().forEach(c => { const px = BW.live.price(c.tk), buy = px * 1.004, lot = px > 200 ? 2 : 10;
      O.push({ t: 'Buy ' + lot + ' ' + c.tk + ' at ' + usd2(buy) + ' (' + c.name + ')', f: () => { const cost = buy * lot + 5; if (!A().pay(cost)) { say(S, 'm', 'That costs ' + usd2(cost) + ' with the fee. You have ' + usd(A().cash()) + '.'); return; } const e = sh[c.tk] || (sh[c.tk] = { q: 0, cost: 0 }); e.cost = (e.cost * e.q + buy * lot) / (e.q + lot); e.q += lot; BW.save.commit(); say(S, 'me', 'Bought ' + lot + ' ' + c.tk + '.'); say(S, 'm', 'Paid ' + usd2(cost) + ' including a $5 fee. The price you see is the middle price; buyers pay a little more, sellers get a little less.'); } });
      if (sh[c.tk] && sh[c.tk].q > 0) { const e = sh[c.tk], sell = px * .996, pl = (sell - e.cost) * e.q - 5; O.push({ t: 'Sell all ' + e.q + ' ' + c.tk + ' at ' + usd2(sell) + ' (' + (pl >= 0 ? 'profit ' : 'loss ') + usd2(Math.abs(pl)) + ')', f: () => { A().earn(sell * e.q - 5); delete sh[c.tk]; BW.save.commit(); add('trade', 1); say(S, 'me', 'Sold ' + e.q + ' ' + c.tk + '.'); say(S, 'm', pl >= 0 ? 'You made ' + usd2(pl) + ' after fees. Prices move in steps, news and results move them most.' : 'You lost ' + usd2(-pl) + ' after fees. Selling is a decision, not a failure: cut losses early or hold with a reason.'); } }); }
    });
    return O.concat([back]);
  };
  /* client funds */
  function fundOffer(S) {
    const W = WD(), pool = others(S), c = A().pick(pool.length ? pool : [W.person(S.place.owner)]), aum = Math.max(5000, Math.round(nw() * .01 / 500) * 500);
    S.buyer = { p: c }; S.fund = { c: c, aum: aum };
    say(S, 'p2', 'I want you to invest ' + usd(aum) + ' for me for 5 days.' + (c.type === 'cheat' ? ' Cash only. No questions, no paperwork, and I want a guaranteed return.' : c.type === 'betray' ? ' Other firms offered me better terms, so I need an answer now.' : ' Please explain how you invest and what the risk is.'));
    say(S, 'm', 'Index follows the market. Balanced moves 60 percent as much. Aggressive moves 180 percent. A guarantee is a promise you pay for if you are wrong.'); S.mode = 'fund';
  }
  DL.modes.fund = (S, back) => {
    const f = S.fund, O = []; if (!f) return [back];
    const act = (store().funds || []).filter(x => !x.done).length;
    [['Index (market return)', 1], ['Balanced (60 percent of the market)', .6], ['Aggressive (180 percent of the market)', 1.8]].forEach(x => { [false, true].forEach(g => O.push({ t: x[0] + (g ? ', with a guaranteed return' : ''), off: act >= 3 ? 'You can manage 3 funds at a time' : '', f: () => startFund(S, x[1], g) })); });
    O.push({ t: 'Decline this client', f: () => { S.fund = null; S.buyer = null; S.mode = 'root'; say(S, 'me', 'I am sorry, I cannot take this client.'); } });
    return O.concat([{ t: 'Ask Uday', k: 'u', f: () => say(S, 'u', f.c.type === 'cheat' ? 'Cash, no paperwork and a guarantee: that is how dirty money and false promises look. Real investing has no guarantees. Refuse.' : 'Never guarantee a return. If you are wrong, you pay. Explain the risk and let the client choose.') }]);
  };
  function startFund(S, beta, g) {
    const f = S.fund, st = store(); (st.funds = st.funds || []).push({ cid: f.c.id, aum: f.aum, beta: beta, g: g, i0: idx(), due: hour() + 5 * 24, done: 0, place: S.place.id });
    BW.save.commit(); say(S, 'me', 'I will invest it ' + (beta === 1 ? 'in the index' : beta < 1 ? 'in a balanced mix' : 'aggressively') + (g ? ' and guarantee the return.' : '.')); say(S, 'p2', 'Good. See you in 5 days.'); S.fund = null; S.mode = 'root';
  }
  function resolveFunds() {
    const st = store(); if (!st || !st.funds) return; const W = WD();
    st.funds.forEach(f => {
      if (f.done || f.due > hour()) return; f.done = 1; const c = W.person(f.cid), p = W.place(f.place);
      const ret = f.beta * (idx() / f.i0 - 1) + f.beta * rnd(-.012, .012), gain = f.aum * ret;
      let fee = Math.round(f.aum * .004 + (gain > 0 ? gain * .1 : 0));
      if (f.g && gain < 0) { fee -= Math.round(-gain); }
      if (fee >= 0) A().earn(fee); else { const w = BW.bank.w(); w.hand += fee; ui.refreshTop(); }
      if (ret >= 0) { add('fund', 1); BW.sfx('good'); ui.toast('Fund for ' + (c ? c.name : 'a client') + ' ended ' + F.spct(ret) + '. Your fee: ' + usd(fee) + '.', 'good'); }
      else { if (BW.rep && BW.rep.add) BW.rep.add('deal', -2, c && c.id, 'a fund that lost money'); ui.toast('Fund for ' + (c ? c.name : 'a client') + ' ended ' + F.spct(ret) + '.' + (f.g ? ' You paid ' + usd(-gain) + ' for the guarantee.' : ' No performance fee.'), 'bad'); }
      if (c && c.type === 'cheat' && Math.random() < .6 && BW.power && BW.power.openCase) { BW.power.openCase('tax', { mul: .5 }); ui.toast('Police are asking where the client\'s cash came from. Read your Messages.', 'bad'); }
    });
    st.funds = st.funds.filter(f => !f.done || hour() - f.due < 24 * 3); BW.save.commit();
  }
  BW.bus.on('day', resolveFunds);
  /* advice */
  function adviceStart(S) {
    const list = A().shuffle(tickers()).slice(0, 3), mx = BW.live.W().mx, fvOf = tk => (mx && mx.fv && mx.fv[tk]) || BW.live.price(tk);
    const best = list.slice().sort((a, b) => fvOf(b.tk) / BW.live.price(b.tk) - fvOf(a.tk) / BW.live.price(a.tk))[0];
    S.adv = { list: list, best: best.tk, fv: fvOf, c: A().pick(others(S)) }; S.buyer = { p: S.adv.c };
    say(S, 'p2', 'I have money to invest in one of these companies: ' + list.map(c => c.name + ' (' + c.tk + ')').join(', ') + '. Which one would you recommend?');
    say(S, 'm', 'Compare each price with what analysts think it is worth (the Boogle company page shows it). The one furthest below its fair value has the most room to rise. Fair-value estimates can be off by a few percent: ' + list.map(c => c.tk + ' is ' + Math.round((S.adv.fv(c.tk) / BW.live.price(c.tk) - 1 + rnd(-.04, .04)) * 100) + ' percent from its estimate').join(', ') + '.');
    S.mode = 'advice';
  }
  DL.modes.advice = (S, back) => {
    const a = S.adv; if (!a) return [back];
    return a.list.map(c => ({ t: 'Recommend ' + c.name + ' (' + c.tk + ') at ' + usd2(BW.live.price(c.tk)), f: () => {
      say(S, 'me', 'I recommend ' + c.tk + '.'); if (c.tk === a.best) { A().earn(120); add('advice', 1); BW.sfx('good'); say(S, 'p2', 'Thank you. That makes sense. Here is ' + usd(120) + ' for your advice.'); } else { say(S, 'p2', 'Hm. ' + a.best + ' looks cheaper compared with its fair value. I will think about it.'); if (BW.rep && BW.rep.add) BW.rep.add('deal', -1, null, 'weak advice'); }
      S.adv = null; S.mode = 'root';
    } })).concat([back]);
  };
  DL.extras.push((S, O) => {
    const p = S.place; if (!finance(p) || S.home) return;
    O.push({ t: 'Broker desk: buy and sell shares', f: () => { S.mode = 'trade'; say(S, 'm', 'Prices are live. You pay a small spread and a $5 fee on every trade. Holdings count in your net worth.'); } });
    O.push({ t: 'Manage a client\'s money (fund)', f: () => fundOffer(S) });
    O.push({ t: 'Give a client investment advice', f: () => adviceStart(S) });
  });
})(window.BW);
