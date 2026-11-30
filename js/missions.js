/* Business World - missions on the map (levels 1-2 first). The levels keep their sim engines and exams (js/sim_*.js, game.js);
   this file only decides WHERE they start and what the player does around them:
   - Home: you begin in a rented house in the first level city (rent is GAME, arrears never evict, Mia warns).
   - The home city has 3 shops: exactly one owner is a scammer who keeps your wages. After you are cheated the scammer role moves to
     another shop, and the old scammer may turn honest (`rotate`).
   - Level mission places: each level starts from a place in its city (`anchor`); you must be in that city (travel costs money).
   - Side missions (jobs, advice, survey) are offered inside shop dialogs (deal.js `jobs`).
   Saved in world.store(): home {place, rent, owed}, seen.init. */
(function (BW) {
  'use strict';
  const F = BW.fmt, ui = BW.ui, ms = BW.missions = {};
  const WD = () => BW.world, LW = () => BW.live.W();
  const HOME_RENT = 120; /* GAME: monthly rent of the starting house */
  const hash = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };

  /* ---------- start of a new career ---------- */
  ms.ready = function () {
    const W = WD(); if (!W.ready() || !W.city('maple')) return false;
    const st = W.store(); if (st.seen.init) return true;
    const r = new BW.RNG((LW().seed ^ 0x9e3779b9) >>> 0), all = W.places('maple', 'shop'), houses = W.places('maple', 'house');
    /* exactly three shops with three different owners: a 4th shop becomes a house, a shared owner is replaced */
    const shops = all.slice(0, 3), police = W.kind('police').role, used = {};
    all.slice(3).forEach((p, i) => { const n = 10 + i * 7; W.setPlace(p.id, { kind: 'house', floors: 1, sub: null, stock: null, name: n + ' Oak Avenue', sign: 'FOR RENT', offer: 'rent' }); });
    const pool = W.people('maple').filter(x => x.role !== police && !all.some(p => p.owner === x.id));
    shops.forEach(p => { if (used[p.owner]) { const q = pool.shift(); if (q) W.setPlace(p.id, { owner: q.id }); } used[p.owner] = 1; });
    /* exactly one scammer, random per save */
    const bad = r.int(0, shops.length - 1);
    shops.forEach((p, i) => { const o = W.person(W.place(p.id).owner); if (o) W.setPerson(o.id, { type: i === bad ? 'cheat' : 'honest' }); });
    shops.forEach(p => { const o = W.person(W.place(p.id).owner); if (o && o.type === 'cheat') st.jobs = { scam: o.id }; });
    /* the home: a house, its landlord is honest */
    const shopOwners = {}; shops.forEach(p => { shopOwners[W.place(p.id).owner] = 1; });
    let home = houses.find(p => p.owner !== W.PLAYER && !shopOwners[p.owner]);
    if (!home && houses[0]) { home = houses[0]; const q = W.people('maple').find(x => x.role !== police && !shopOwners[x.id]); if (q) W.setPlace(home.id, { owner: q.id }); home = W.place(home.id); }
    if (home) { const o = W.person(home.owner); if (o) W.setPerson(o.id, { type: 'honest' }); W.setPlace(home.id, { offer: 'none', sign: 'Home sweet home' }); st.home = { place: home.id, rent: HOME_RENT, owed: 0, warned: 0 }; }
    st.seen.init = 1; BW.save.commit();
    if (BW.travel) BW.travel.setHere('maple');
    return true;
  };
  ms.home = () => { const st = WD().store(); return st && st.home ? st.home : null; };
  ms.isHome = id => { const hm = ms.home(); return !!hm && hm.place === id; };

  /* the scammer role moves: the cheated shop turns honest and another shop in the same city takes the role */
  ms.rotate = function (city, ownerId) {
    const W = WD(), st = W.store(), shops = W.places(city, 'shop').filter(p => p.owner !== W.PLAYER);
    if (shops.length < 2 || !ownerId) return;
    const cur = shops.find(p => p.owner === ownerId); if (!cur) return;
    const others = shops.filter(p => p.owner !== ownerId); if (!others.length) return;
    const nxt = others[Math.floor(Math.random() * others.length)];
    W.setPerson(ownerId, { type: 'honest' }); W.setPerson(nxt.owner, { type: 'cheat' });
    if (st.jobs && city === 'maple') st.jobs.scam = nxt.owner;
    BW.save.commit();
  };

  /* ---------- level missions ---------- */
  const KINDS = { store: ['market', 'shop'], agency: ['agency', 'company'], factory: ['factory', 'company'], estate: ['house', 'land'], stocks: ['company'] };
  /* the place where a level starts */
  ms.anchor = function (L) { return ms.anchorIn(L, L.city); };
  /* the same level can be played in ANY city: its start place is the first fitting place there */
  ms.anchorIn = function (L, city) {
    const W = WD(); if (!W.ready() || !W.city(city)) return null;
    const hm = ms.home(), hp = hm && W.place(hm.place);
    if (L.track === 'store' && hp && hp.city === city) return hp;
    const list = W.places(city), ks = KINDS[L.track] || ['shop'];
    for (let i = 0; i < ks.length; i++) { const p = list.find(x => x.kind === ks[i] && x.owner !== W.PLAYER); if (p) return p; }
    return list.find(x => x.kind === 'shop') || null;
  };
  /* levels that start from this place and can be started now */
  ms.levelsAt = function (place) {
    const g = BW.game, out = [];
    BW.LEVELS.forEach(L => { const a = ms.anchorIn(L, place.city); if (!a || a.id !== place.id) return; const s = g.status(L.id); if (s === 'open' || s === 'done' || s === 'cooldown') out.push({ L: L, s: s }); });
    return out;
  };

  /* ---------- mission goals: what you must do on the map before a level can be completed (exam still applies) ----------
     k = counter kept by js/meta.js (BW.meta.add / note), n = amount needed since you started the level. All numbers are GAME values. */
  const OBJ = {
    1: [['jobpay', 150, 'Earn $150 working for shops in town. Honest shops pay; one does not. Check who pays before you work.']],
    2: [['wholesale', 300, 'Buy $300 of goods from a wholesale market (Product, Place).'], ['profit', 100, 'Sell goods in a shop of your own or a rented one and make $100 profit (Price, Place).']],
    3: [['shipped', 400, 'Sell $400 of goods in a different city from where you bought them. Shipping costs money.']],
    4: [['shoprev', 2000, 'Reach $2,000 in sales through your shop.']],
    5: [['buildagency', 1, 'Open your own agency (build on land you own, or buy one).'], ['contract', 2, 'Deliver 2 client contracts.']],
    6: [['contract', 3, 'Deliver 3 client contracts.'], ['hire', 1, 'Hire 1 employee.'], ['lawyer', 1, 'Hire a lawyer (find one on Boogle) for a tax review or a case. Every business needs one before it gets sued.']],
    7: [['contract', 4, 'Deliver 4 client contracts (other agencies and media clients count too).'], ['hire', 2, 'Hire 2 employees.']],
    8: [['buildfactory', 1, 'Open a factory.'], ['order', 2, 'Deliver 2 supply orders.']],
    9: [['order', 3, 'Deliver 3 supply orders.'], ['hire', 2, 'Hire 2 workers.']],
    10: [['order', 4, 'Deliver 4 supply orders.'], ['hire', 3, 'Hire 3 workers.'], ['lobby', 1, 'Hire a politician at the Government Hall for a legal favor (a lobbyist). Laws shape every market.']],
    11: [['flip', 1, 'Buy a property and sell it for more than you paid.'], ['broker', 1, 'Earn one brokerage commission by connecting a buyer and a seller.']],
    12: [['manage', 2, 'Manage 2 rentals for other owners (find them tenants).'], ['rentin', 1000, 'Collect $1,000 in rent.']],
    13: [['develop', 1, 'Buy land, build on it and sell the building for more than land plus construction.'], ['share25', 1, 'Own a quarter of one kind of business in a city (Goals, Your empire shows your share). Watch the competition law.']],
    14: [['trade', 2, 'Buy and sell shares twice at a broker desk (finance companies in big cities).']],
    15: [['advice', 3, 'Give 3 correct investment recommendations to clients.']],
    16: [['fund', 3, 'Manage 3 client funds that end with a profit.']]
  };
  ms.objectives = id => (OBJ[id] || []).map(o => ({ k: o[0], n: o[1], t: o[2] }));
  const lvState = id => { const st = WD().store(); st.lv = st.lv || {}; return st.lv[id] || (st.lv[id] = { snap: BW.meta ? BW.meta.all() : {} }); };
  ms.progress = function (id) {
    if (!WD().ready() || !BW.meta) return [];
    const s = lvState(id).snap;
    return ms.objectives(id).map(o => { const cur = Math.max(0, BW.meta.ct(o.k) - (s[o.k] || 0)); return Object.assign({ cur: Math.min(o.n, cur), done: cur >= o.n }, o); });
  };
  ms.gate = function (id) {
    if (!WD().ready() || !BW.meta) return { ok: true, rows: [] };
    const rows = ms.progress(id); return { ok: rows.every(r => r.done), rows: rows };
  };
  const num = (r, v) => (/^(jobpay|wholesale|profit|shipped|shoprev|rentin)$/.test(r.k) ? F.usd(v) : String(v));
  ms.rowsEl = function (rows) {
    const h = BW.h;
    return h('div', { class: 'col' }, rows.map(r => h('div', { class: 'gp-row' + (r.done ? ' done' : '') }, h('div', { class: 'gp-t' }, h('span', { class: 'gp-ck', text: r.done ? 'x' : '' }), h('span', { text: r.t + '  (' + num(r, r.cur) + ' of ' + num(r, r.n) + ')' })), ui.bar(r.n ? r.cur / r.n : 0, r.done ? 'g' : 'y'))));
  };
  ms.gateCard = function (id) {
    const h = BW.h, g = ms.gate(id);
    return h('div', { class: 'card col', style: { width: '100%' } }, h('div', { class: 'lbl', text: 'Mission goals first' }), h('p', { class: 'muted small', text: 'You passed the exam. To complete the level, finish the work on the map.' }), ms.rowsEl(g.rows), h('div', { class: 'row end' }, ui.btn('Go to the map', () => ui.go('map'), 'primary', 'arrow')));
  };
  /* DEV ONLY (used by js/_bot.js): fill the counters of a level so the bot can pass the gate */
  ms.devFill = function (id) { if (BW.meta) BW.meta.add('devfill', 0); const s = lvState(id).snap, m = WD().store().meta; ms.objectives(id).forEach(o => { m.ct[o.k] = (s[o.k] || 0) + o.n; }); BW.save.commit(); };
  if (BW.bus) BW.bus.on('levelstart', id => { if (WD().ready()) lvState(id); });

  /* ---------- home rent: accrues daily, arrears never evict ---------- */
  function daily() {
    const hm = ms.home(); if (!hm) return;
    const w = BW.bank.w(), d = hm.rent / 30;
    if (hm.owed > 0 && w.hand >= hm.owed + d) { w.hand -= hm.owed; hm.owed = 0; hm.warned = 0; }
    if (w.hand >= d) w.hand -= d; else hm.owed += d;
    if (hm.owed > hm.rent && !hm.warned) { hm.warned = 1; ui.toast('Your landlord says you are behind on the rent: ' + F.usd(hm.owed) + '. Do some work around town.', 'bad'); }
    ui.refreshTop(); BW.save.commit();
  }
  ms.payOwed = function () { const hm = ms.home(), w = BW.bank.w(); if (!hm || hm.owed <= 0) return 0; const a = Math.min(hm.owed, w.hand); w.hand -= a; hm.owed -= a; if (hm.owed <= 0) { hm.owed = 0; hm.warned = 0; } ui.refreshTop(); BW.save.commit(); return a; };
  if (BW.bus) { BW.bus.on('hour', () => { ms.ready(); }); BW.bus.on('day', daily); }
})(window.BW);
