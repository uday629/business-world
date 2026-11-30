/* Business World - "?" side missions. Every city always has a few "?" pins on the map (1 to 4 by city size, new ones every game day, each lasts 3 to 6 days).
   Click a pin: the place's owner gives a short mission: city survey, business advice, price check, goods delivery, whom to trust (tip-off), or a lost wallet.
   Rewards are moderate GAME values that grow a little with your progress and net worth, so the missions stay worth doing in the endless game.
   Some missions teach reading Boogle (survey, price check), some teach judging people (tip-off), some test honesty (wallet).
   State: world.store().side = [{id, city, place, kind, until}]. Pins are drawn by js/mapcity.js (syncMarks), options come from deal.extras. */
(function (BW) {
  'use strict';
  const F = BW.fmt, ui = BW.ui, D = BW.WORLDDEF, DL = BW.deal, side = BW.side = {};
  const WD = () => BW.world, LW = () => BW.live.W(), A = () => DL.api, store = () => WD().store();
  const say = (S, w, t) => A().say(S, w, t), rnd = (a, b) => a + Math.random() * (b - a);
  const KINDS = [['survey', 3], ['advice', 3], ['price', 2], ['deliver', 2], ['tipoff', 2], ['wallet', 1], ['sit', 14]];
  const NAMES = { sit: 'Business problem', survey: 'City survey', advice: 'Business advice', price: 'Price check', deliver: 'Delivery', tipoff: 'Whom to trust', wallet: 'Lost wallet' };
  const reward = city => Math.round((rnd(45, 115) * BW.CITYDATA[city].wage / 100 * (1 + Object.keys(BW.save.d.progress.passed || {}).length * .1) + Math.max(0, BW.bank.netWorth()) * .0003) / 5) * 5;

  side.list = () => { const s = store(); return s ? (s.side = s.side || []) : []; };
  side.at = pid => side.list().find(m => m.place === pid && m.until > LW().h) || null;
  side.pins = () => side.list().filter(m => m.until > LW().h);

  /* the next of the 500 problems nobody has seen lately */
  function nextSid(s) { s.sitUsed = s.sitUsed || []; let id = 0; for (let i = 0; i < 30; i++) { id = Math.floor(Math.random() * 500); if (s.sitUsed.indexOf(id) < 0) break; } s.sitUsed.push(id); if (s.sitUsed.length > 200) s.sitUsed.shift(); return id; }

  /* ---------- spawning: every city keeps a few pins ---------- */
  function spawn() {
    const W = WD(); if (!W.ready()) return;
    const s = store(); s.side = side.list().filter(m => m.until > LW().h);
    W.cities().forEach(c => {
      const have = s.side.filter(m => m.city === c.key).length, want = 1 + c.tier;
      for (let i = have; i < want; i++) {
        if (have > 0 && Math.random() < .5) continue; /* not all pins renew at once */
        const taken = {}; s.side.forEach(m => { taken[m.place] = 1; });
        const pool = W.places(c.key).filter(p => p.kind !== 'police' && p.kind !== 'land' && !p.inst && p.owner && p.owner !== W.PLAYER && !taken[p.id] && !(BW.missions && BW.missions.isHome(p.id)));
        if (!pool.length) continue;
        const p = pool[Math.floor(Math.random() * pool.length)]; let r = Math.random() * 27, k = 'survey';
        for (let j = 0; j < KINDS.length; j++) { r -= KINDS[j][1]; if (r < 0) { k = KINDS[j][0]; break; } }
        s.side.push({ id: LW().h * 100 + s.side.length, city: c.key, place: p.id, kind: k, sid: k === 'sit' ? nextSid(s) : 0, until: LW().h + 24 * (3 + Math.floor(Math.random() * 4)) });
      }
    });
    BW.save.commit(); if (BW.bus) BW.bus.emit('side', null);
  }
  const done = (S, m) => { const s = store(); s.side = side.list().filter(x => x.id !== m.id); S.sm = null; S.mode = 'root'; BW.save.commit(); if (BW.meta) BW.meta.add('side', 1); if (BW.bus) BW.bus.emit('side', null); };
  const pay = (S, m, amt, line) => { A().earn(amt); BW.sfx('good'); say(S, 'p', line + ' Here is ' + F.usd(amt) + '.'); done(S, m); };

  /* ---------- the six missions ---------- */
  function buildSit(S, m, c, R) {
    const sc = BW.sidedata.make(m.sid, c.short), hard = sc.hard;
    say(S, 'p', sc.text);
    return { opts: sc.opts.map(x => ({ t: x.t, f: () => { say(S, 'me', x.t); if (x.ok) { if (BW.meta) BW.meta.note('quiz'); pay(S, m, Math.round(R * (hard ? 1.5 : 1) / 5) * 5, 'Exactly right.'); say(S, 'm', sc.why); } else { say(S, 'p', 'Hm. I am not sure that is the answer.'); say(S, 'm', sc.why); done(S, m); } } })) };
  }
  function build(S, m) {
    const W = WD(), c = W.city(m.city), R = reward(m.city), pick = A().pick, shuffle = A().shuffle;
    if (m.kind === 'sit') return buildSit(S, m, c, R);
    if (m.kind === 'survey') {
      const t = BW.cityx.truth(m.city); say(S, 'p', 'I am planning my next move. Which kind of shop does ' + c.short + ' lack most? Check the Boogle city report if you are not sure.');
      return { opts: shuffle(t.decoys).slice(0, 2).concat([t.lack]).sort(() => Math.random() - .5).map(x => ({ t: x, f: () => { say(S, 'me', x); if (x === t.lack) { if (BW.meta) BW.meta.note('quiz'); pay(S, m, R, 'Exactly what I thought.'); } else { say(S, 'p', 'Hm, I do not think so. The report says otherwise.'); done(S, m); } } })) };
    }
    if (m.kind === 'advice') {
      const q = pick(BW.travel.HELP), opts = shuffle([q[1]].concat(q[2])); say(S, 'p', q[0].replace(/^[^:]*: /, '').replace(/^"|"$/g, '') + ' What would you do?');
      return { opts: opts.map(x => ({ t: x, f: () => { say(S, 'me', x); if (x === q[1]) { if (BW.meta) BW.meta.note('quiz'); pay(S, m, R, 'That makes sense, thank you.'); } else { say(S, 'p', 'I am not sure that will work. Thanks anyway.'); done(S, m); } } })) };
    }
    if (m.kind === 'price') {
      const cats = D.SHOPS.map(s => s[0]).filter(n => BW.cityx.shopsOf(n).length >= 3), cat = pick(cats), shops = shuffle(BW.cityx.shopsOf(cat)).slice(0, 3), g = D.SHOPS.find(s => s[0] === cat)[2][0];
      const pr = x => BW.cityx.priceOf(g, x), best = shops.slice().sort((a, b) => pr(a) - pr(b))[0];
      say(S, 'p', 'I want to buy ' + g.toLowerCase() + ' for my business. Which of these shops sells it cheapest? The Boogle product page for ' + cat + ' shops lists prices.');
      return { opts: shops.map(x => ({ t: x.name + ' (' + WD().city(x.city).short + ')', f: () => { say(S, 'me', x.name + '.'); if (x === best) { if (BW.meta) BW.meta.note('quiz'); pay(S, m, R, 'You did your homework.'); } else { say(S, 'p', 'No, ' + best.name + ' is cheaper. Next time compare first.'); done(S, m); } } })) };
    }
    if (m.kind === 'deliver') {
      const inv = store().inv, gs = Object.keys(inv).filter(g => inv[g].q >= 5), g = gs[0];
      say(S, 'p', 'I need 5 units of something to stock my shelves today. I pay ' + F.usd(R) + ' plus the cost of the goods, and it must be a good that you carry.');
      if (!g) { say(S, 'm', 'You carry no goods. Buy some at a wholesale market, then come back before the pin expires.'); return { opts: [{ t: 'Not now', f: () => { S.mode = 'root'; S.sm = null; } }] }; }
      return { opts: gs.map(x => ({ t: 'Deliver 5 ' + x + ' (cost to you ' + F.usd2(inv[x].cost * 5) + ')', f: () => { const it = inv[x]; const cost = it.cost * 5; it.q -= 5; if (it.q <= 0) delete inv[x]; say(S, 'me', 'Here are 5 ' + x + '.'); const o = S.person; if (o && o.type === 'cheat') { say(S, 'p', 'Wonderful. I will pay you at the end of the month.'); A().addLoss(cost + R, o, S.place, 'unpaid delivery'); A().later('found', { person: o.id, place: S.place.id, amt: cost + R, what: 'delivered goods to ' + S.place.name }, [48, 96]); done(S, m); } else pay(S, m, Math.round(R + cost * 1.2), 'Perfect delivery.'); } })).concat([{ t: 'Not now', f: () => { S.mode = 'root'; S.sm = null; } }]) };
    }
    if (m.kind === 'tipoff') {
      const owners = []; W.places(m.city, 'shop').forEach(p => { const o = W.person(p.owner); if (o && owners.every(x => x.o.id !== o.id) && o.id !== S.person.id) owners.push({ o: o, p: p }); });
      const hon = owners.find(x => x.o.type === 'honest');
      if (owners.length < 2 || !hon) { say(S, 'p', 'Never mind, I forgot what I wanted to ask.'); return { opts: [{ t: 'OK', f: () => done(S, m) }] }; }
      const three = shuffle([hon].concat(shuffle(owners.filter(x => x !== hon)).slice(0, 2))), clue = x => { const t = x.o.type, n = Math.random() < .2 ? 'x' : t; return n === 'honest' ? 'shows papers and pays suppliers on time' : n === 'cheat' ? 'wants cash only and hurries every deal' : n === 'betray' ? 'is friendly but vague about contracts' : 'keeps to himself'; };
      say(S, 'p', 'I want a partner in town, and only one of these three shop owners is really honest. Here is what people say. ' + three.map(x => x.o.name + ' ' + clue(x) + '.').join(' ') + ' Whom would you trust?');
      return { opts: three.map(x => ({ t: x.o.name + ' (' + x.p.name + ')', f: () => { say(S, 'me', x.o.name + '.'); if (x === hon) { if (BW.meta) BW.meta.note('spotted'); pay(S, m, R * 2, 'You have a good eye for people.'); } else { say(S, 'p', 'I heard otherwise. Be careful with that one.'); done(S, m); } } })) };
    }
    /* wallet */
    const amt = Math.round(R * 3 / 10) * 10;
    say(S, 'p', 'A customer left a wallet on my counter with ' + F.usd(amt) + ' inside. I am too busy to chase him. Can you deal with it?');
    return { opts: [
      { t: 'Return it to the owner', f: () => { say(S, 'me', 'I will find him and return it.'); if (BW.rep && BW.rep.add) BW.rep.add('deal', 2, S.person && S.person.id, 'returned a lost wallet'); pay(S, m, Math.round(amt * .15 / 5) * 5, 'The owner was very thankful.'); } },
      { t: 'Keep the money', f: () => { say(S, 'me', 'Fine, I will keep it.'); A().earn(amt); if (BW.rep && BW.rep.add) BW.rep.add('deal', -4, null, 'kept a lost wallet'); say(S, 'u', 'It is not yours. Money taken this way has a way of coming back as trouble.'); if (Math.random() < .4 && BW.power && BW.power.openCase) { BW.power.openCase('consumer', { mul: .6 }); ui.toast('A complaint was filed about a missing wallet. Read your Messages.', 'bad'); } done(S, m); } }] };
  }
  DL.modes.side = (S, back) => (S.sm ? S.sm.opts.concat([{ t: 'Ask Uday', k: 'u', f: () => say(S, 'u', S.sm.m.kind === 'tipoff' ? 'People show who they are in small habits: papers, pressure, cash. Judge the habits, not the smile.' : S.sm.m.kind === 'wallet' ? 'Easy to say, hard to do when nobody is watching. Your name is your biggest asset.' : 'Read before you answer. The answer is somewhere in Boogle.') }, back]) : [back]);
  DL.extras.push((S, O) => {
    const m = side.at(S.place.id); if (!m || S.own || S.home || S.lease || !S.person || S.place.kind === 'police') return;
    O.push({ t: '? Side mission: ' + NAMES[m.kind], k: 'm', f: () => { S.sm = Object.assign({ m: m }, build(S, m)); S.mode = 'side'; } });
  });

  if (BW.bus) BW.bus.on('day', spawn);
  BW.bus.on('hour', () => { const s = store(); if (s && !s.sideInit && WD().ready()) { s.sideInit = 1; spawn(); } });
})(window.BW);
