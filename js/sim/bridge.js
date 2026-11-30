/* Business World - bridge between the simulation engine (js/sim/*) and the game (bank.js, world.js, game.js).
   - Player money: ledger account 'P' mirrors the wallet's hand cash every sim hour (both ways).
   - Net worth: player stakes in sim companies count in bank.netWorth() (so the $1T goal sees them).
   - World: real city size and income (BW.CITYDATA, world.js) drive the markets; business owners of the
     map become NPC businessmen (honest / cheat / betray types become honesty and greed).
   - Levels: a business kept after a level becomes a real sim company in the city where the level was played,
     run on autopilot; its holding value follows the company valuation. Selling it hands it to a local NPC.
   Browser only parts are guarded, so node tests can load this file. */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const B = sim.bridge = {};
  const TB = () => BW.TUNE.bridge;
  const TRACK = { store: 'online', agency: 'agency', factory: 'factory', estate: 'estate', stocks: 'finance' };
  const WSEC = { retail: 'retail', online: 'retail', agency: 'service', finance: 'service', factory: 'industry', estate: 'housing' };
  let st = null;
  B.TRACK = TRACK;

  core.register('init', 'bridge', function () {
    st = core.mod('bridge');
    st.link = st.link || {};       /* holding id -> company id */
    st.lv = st.lv || {};           /* level id -> city where it was started */
    if (typeof window !== 'undefined' && sim.ledger && !sim.ledger.acct('P')) sim.ledger.open('P', { kind: 'player', name: 'You' });
  }, 17);

  const L = () => sim.ledger, O = () => sim.ops, N = () => sim.npc;
  const save = () => BW.save && BW.save.d;
  const wallet = () => { const d = save(); return d && d.wallet ? d.wallet : null; };
  const W = () => (BW.world && BW.world.ready && BW.world.ready() ? BW.world : null);

  /* ---------- cash mirror ---------- */
  /* before sim work: changes the game made to hand cash flow into the ledger */
  B.pull = function () {
    const w = wallet(), a = L() && L().acct('P'); if (!w || !a) return;
    const hand = core.num(w.hand), d = hand - a.c;
    if (Math.abs(d) < 1e-6) return;
    if (d > 0) L().post({ from: 'world', to: 'P', amt: d, kind: 'other', memo: 'wallet' });
    else L().post({ from: 'P', to: 'world', amt: -d, kind: 'other', memo: 'wallet', force: true });
  };
  /* after sim work: what the sim paid or charged the player goes back to the wallet */
  B.push = function () {
    const w = wallet(), a = L() && L().acct('P'); if (!w || !a) return;
    if (isFinite(a.c)) w.hand = a.c;
  };
  /* run a player action inside a cash mirror (used by the sim panel) */
  B.act = function (fn) { B.pull(); let r; try { r = fn(); } finally { B.push(); } return r; };
  core.register('hour', 'bridge-pull', () => B.pull(), 0);
  core.register('hour', 'bridge-push', () => B.push(), 99);

  /* ---------- real city data -> markets ---------- */
  function cityStats(city, sector) {
    const cd = BW.CITYDATA && BW.CITYDATA[city], wc = W() && W().city(city);
    if (!cd && !wc) return null;
    const b = TB();
    const pop = core.clamp(Math.sqrt(core.num(cd && cd.pop, 1) / b.popRef), b.popBounds[0], b.popBounds[1]);
    const inc = core.clamp(wc ? core.num(wc.mk, 1) : 1, 0.8, 1.3);
    const k = core.clamp(wc && wc.dem ? core.num(wc.dem[WSEC[sector]], 1) : 1, 0.6, 1.4);
    return { pop: pop, inc: inc, k: k };
  }
  if (sim.market) sim.market.cityHook = cityStats;
  if (sim.market && BW.CITIES) sim.market.cities = () => Object.keys(BW.CITIES);

  /* ---------- NPC businessmen from the map's owners ---------- */
  const TRAIT = { honest: { hon: 0.85, greed: 0.35 }, cheat: { hon: 0.35, greed: 0.7 }, betray: { hon: 0.15, greed: 0.8 } };
  const NOT_OWNER = /police|officer|judge|clerk|teller|mayor|assistant|farmer|lawyer|reporter|inspector/i;
  function seed() {
    if (st.seeded === 2 || !N() || !W()) return;
    const cities = W().cities(); if (!cities.length) return;
    const b = TB(), r = core.rng;
    cities.forEach(c => {
      const owners = W().people(c.key).filter(p => p.place && !p.inst && !NOT_OWNER.test(p.role || '')).slice(0, b.npcPerCity);
      owners.forEach(p => {
        const t = TRAIT[p.type] || TRAIT.honest;
        const cash = Math.round(b.npcCash[core.clamp(c.tier | 0, 0, b.npcCash.length - 1)] * r.range(0.6, 1.6));
        N().add(p.id, { name: p.name, city: c.key, cash: cash, traits: { greed: t.greed, hon: t.hon, risk: core.r2(r.range(0.2, 0.9)), amb: core.r2(r.range(0.2, 0.95)) } });
      });
    });
    st.seeded = 2;
    /* warm the world up quietly so it already has businesses, rivals and history */
    const S = core.state(); S.quiet = 1;
    try { core.offline(b.warmDays * 24); } finally { S.quiet = 0; }
    core.emit('WORLD_SEEDED', {}, null, { npcs: N().list().length, companies: O().list({ open: 1 }).length });
  }
  B.seed = seed;

  /* ---------- net worth: player stakes outside bank holdings ---------- */
  B.stakeValue = function () {
    if (!L() || !L().acct('P')) return 0;
    const linked = {}; for (const h in st.link) linked[st.link[h]] = 1;
    let v = 0;
    const hs = L().holdings('P');
    for (const co in hs) if (!linked[co] && hs[co] > 0) v += hs[co] * L().valuation(co);
    return v;
  };

  /* ---------- level businesses ---------- */
  function keepToSim(x, L0) {
    const sector = TRACK[L0.track]; if (!sector || !O()) return null;
    const city = st.lv[L0.id] || (BW.travel ? BW.travel.here() : null) || 'maple';
    /* too small to run as a real company: it stays an ordinary holding (bank.js) */
    if (core.num(x.v) < N().startCost(sector) * TB().keepMinStart) return null;
    const cap = Math.round(core.num(x.v) * TB().keepWorkingCapital);
    let co = null;
    B.act(() => {
      L().post({ from: 'world', to: 'P', amt: cap, kind: 'capital', memo: 'level business' });
      co = O().create({ owner: 'P', name: x.name, sector: sector, city: city, cash: cap, staff: Math.max(2, Math.round(cap / (BW.TUNE.sectors[sector].wagePerStaffDay * 60))) });
    });
    if (!co) return null;
    co.auto = 1; co.lv = L0.id;
    st.link[x.id] = co.id; x.sim = co.id;
    return co;
  }
  B.keepToSim = keepToSim;
  /* linked holdings follow the company: value = valuation x player share */
  B.syncHoldings = function () {
    if (!BW.bank || !L()) return;
    BW.bank.holdings().forEach(x => {
      const co = st.link[x.id]; if (!co) return;
      const c = O().get(co);
      x.v = c && c.open ? Math.round((L().owners(co).P || 0) * L().valuation(co)) : 0;
    });
  };
  /* selling a level business: a local NPC takes it over (the game already paid the player) */
  function handOver(holdId) {
    const co = st.link[holdId]; delete st.link[holdId];
    const c = co && O().get(co); if (!c || !c.open) return;
    const buyer = N() && N().list().filter(p => p.c === c.c && !L().acct(p.id).bk).sort((a, b) => L().acct(b.id).c - L().acct(a.id).c)[0];
    if (!buyer) { O().close(co, 'SOLD'); return; }
    L().setShare(co, 'P', 0); L().setShare(co, buyer.id, 1);
    const k = 'stake:' + co, pa = L().acct('P'); if (pa && pa.as[k] != null) L().consume('P', k, pa.as[k]);
    c.o = buyer.id; c.auto = 0;
    core.emit('ACQUISITION', { company: co, buyer: buyer.id, seller: 'P' }, 'HOLDING_SOLD', { price: 0 });
  }

  /* ---------- hooks into the game (browser) ---------- */
  function hookGame() {
    const bank = BW.bank;
    if (!bank || bank.__sim) return;
    bank.__sim = 1;
    const nw = bank.netWorth;
    bank.netWorth = function () { let v = nw.apply(this, arguments); try { if (core.ensure()) v += B.stakeValue(); } catch (e) { /* sim not ready */ } return v; };
    const settle = bank.settle;
    bank.settle = function (run, L0, keep) {
      const n0 = bank.holdings().length;
      const r = settle.apply(this, arguments);
      try { if (keep && core.ensure() && bank.holdings().length > n0) keepToSim(bank.holdings()[bank.holdings().length - 1], L0); } catch (e) { console.error('[bridge] keep', e); }
      return r;
    };
    const daily = bank.daily;
    bank.daily = function () { const r = daily.apply(this, arguments); try { if (core.ensure()) B.syncHoldings(); } catch (e) { console.error('[bridge] sync', e); } return r; };
    const sell = bank.sellHolding;
    bank.sellHolding = function (id) { const r = sell.apply(this, arguments); try { if (core.ensure() && st.link[id]) handOver(id); } catch (e) { console.error('[bridge] sell', e); } return r; };
    const bk = bank.bankrupt;
    if (bk) bank.bankrupt = function () {
      const r = bk.apply(this, arguments);
      try { if (core.ensure()) { O().list({ owner: 'P', open: 1 }).forEach(c => O().close(c.id, 'BUSINESS_BANKRUPTCY')); st.link = {}; B.pull(); } } catch (e) { console.error('[bridge] bankrupt', e); }
      return r;
    };
    /* seeding runs its own warm-up ticks, so it starts after the clock hour, not inside it */
    if (BW.bus) BW.bus.on('hour', () => { try { if (core.ensure()) seed(); } catch (e) { console.error('[bridge] seed', e); } });
    if (BW.bus) BW.bus.on('levelstart', id => { if (core.ensure() && BW.travel) { st.lv[id] = BW.travel.here(); core.emit('LEVEL_STARTED', { level: id, city: st.lv[id] }); } });
  }
  B.hookGame = hookGame;
  if (typeof window !== 'undefined') hookGame();
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
