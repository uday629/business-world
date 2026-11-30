/* Business World - market simulation. One market per (city, sector).
   Demand per day = base x population x income x price factor x quality x trend x shocks  (all bounded, BW.TUNE).
   Buyers split by attractiveness: quality^qe x price factor x marketing x reputation. Unnamed background sellers
   always take a share (TUNE.market.bgWeight). Buyers who can not get stock switch once to sellers with spare
   stock; the rest stay unserved ('unmet', the opportunity signal for players and NPCs).
   ops.js calls clear() every hour with its offers and books the sales. */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const M = sim.market = {};
  const TM = () => BW.TUNE.market, TS = () => BW.TUNE.sectors, TB = () => BW.TUNE.bounds;
  let st = null;

  core.register('init', 'market', function () { st = core.mod('market'); st.k = st.k || {}; }, 11);

  function h01(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0) / 4294967296; }
  const lerp = (r, t) => r[0] + (r[1] - r[0]) * t;
  M.key = (city, sector) => city + '|' + sector;
  M.cityHook = null;   /* set by bridge.js: (city, sector) -> { pop, inc, k } from the real world data */
  M.sectors = () => Object.keys(TS());
  M.cities = () => (BW.CITIES ? Object.keys(BW.CITIES) : []);

  /* city size and income are game values seeded from the city id, the same for a city in every sector */
  M.get = function (city, sector) {
    if (!TS()[sector] || !city) return null;
    const k = M.key(city, sector);
    let m = st.k[k];
    if (!m) m = st.k[k] = { c: city, s: sector, pop: core.r2(lerp(TM().cityPop, h01('pop:' + city))), inc: core.r2(lerp(TM().cityInc, h01('inc:' + city))), tr: 1, sh: [], t: [0, 0, 0, 0, 0], h: [], last: [], k: 1 };
    if (!m.hk && M.cityHook) { const cs = M.cityHook(city, sector); if (cs) { m.pop = core.r2(cs.pop); m.inc = core.r2(cs.inc); m.k = core.r2(cs.k); m.hk = 1; } }
    return m;
  };
  function shockMult(m) { let x = 1; const d = core.day(); m.sh.forEach(s => { if (s.u >= d) x *= s.x; }); return x; }

  /* attractiveness of one offer: o = { price, quality, mkt ($ per day), rep (around 1) } */
  M.attr = function (sector, o) {
    const sc = TS()[sector], b = TB(), tm = TM();
    const q = core.clamp(core.num(o.quality, 1), b.quality[0], b.quality[1]);
    /* buyers switch brands on price much more than the whole market shrinks (share elasticity > market elasticity) */
    const pf = core.clamp(Math.pow(Math.max(b.minPrice, core.num(o.price, sc.refPrice)) / sc.refPrice, -Math.max(sc.elasticity, tm.shareElasticity)), b.priceFactor[0], b.priceFactor[1]);
    const mk = 1 + Math.min(tm.mktMax, Math.max(0, core.num(o.mkt)) * tm.mktPerDollar);
    const rp = Math.pow(core.clamp(core.num(o.rep, 1), 0.2, 2), tm.repExp);
    return Math.pow(q, tm.qualityExp) * pf * mk * rp;
  };
  /* units per day the whole market wants at average price p and average quality q */
  M.demand = function (m, p, q) {
    const sc = TS()[m.s], b = TB();
    const pf = core.clamp(Math.pow(Math.max(b.minPrice, p) / sc.refPrice, -sc.elasticity), b.priceFactor[0], b.priceFactor[1]);
    const qf = core.clamp(q, b.quality[0], b.quality[1]);
    const inc = core.clamp(m.inc, b.income[0], b.income[1]);
    const tr = core.clamp(m.tr * shockMult(m), b.trend[0], b.trend[1]);
    const d = sc.baseDemand * m.pop * inc * pf * qf * tr * core.num(m.k, 1);
    return core.clamp(d, 0, sc.baseDemand * m.pop * inc * b.demandMaxMult);
  };

  /* offers: [{ id, price, quality, avail (units this step), mkt, rep }], dtH hours. Returns units per offer. */
  M.clear = function (city, sector, offers, dtH) {
    const m = M.get(city, sector); if (!m) return null;
    const sc = TS()[sector], bg = TM().bgWeight;
    dtH = core.num(dtH, 1);
    let tot = bg, sp = bg * sc.refPrice, sq = bg;
    const a = offers.map(o => { const x = M.attr(sector, o); tot += x; sp += x * o.price; sq += x * core.num(o.quality, 1); return x; });
    const avgP = sp / tot, avgQ = sq / tot;
    const D = M.demand(m, avgP, avgQ) * dtH / 24;
    const res = offers.map((o, i) => { const want = D * a[i] / tot; return { id: o.id, want: want, units: Math.min(want, Math.max(0, core.num(o.avail))) }; });
    /* buyers turned away switch once to sellers that still have stock */
    let left = 0; res.forEach(r => { left += r.want - r.units; });
    if (left > 1e-9) {
      let spare = 0; res.forEach((r, i) => { if (offers[i].avail > r.units) spare += a[i]; });
      if (spare > 0) res.forEach((r, i) => {
        const room = Math.max(0, offers[i].avail - r.units); if (room <= 0) return;
        const add = Math.min(room, left * a[i] / spare); r.units += add;
      });
      let got = 0; res.forEach(r => { got += r.units; });
      left = Math.max(0, D * (1 - bg / tot) - got);
    }
    let sold = 0; res.forEach(r => { sold += r.units; });
    const bgU = D * bg / tot;
    /* today's totals: [demand, sold by named sellers, unmet, price x demand, background units] */
    m.t[0] += D; m.t[1] += sold; m.t[2] += left; m.t[3] += avgP * D; m.t[4] += bgU;
    m.last = res.map((r, i) => ({ id: r.id, share: D > 0 ? r.units / D : a[i] / tot }));
    return { demand: D, price: avgP, quality: avgQ, unmet: left, bg: bgU, res: res };
  };

  /* a temporary change in demand: mult 1.3 = +30% for days */
  M.shock = function (city, sector, mult, days, cause) {
    const m = M.get(city, sector); if (!m) return null;
    const s = { x: core.clamp(core.num(mult, 1), 0.1, 3), u: core.day() + Math.max(1, Math.round(core.num(days, 7))) };
    m.sh.push(s);
    core.emit('DEMAND_SHOCK', { city: city, sector: sector }, cause || null, { mult: s.x, until: s.u });
    return s;
  };

  M.info = function (city, sector) {
    const m = M.get(city, sector); if (!m) return null;
    const y = m.h[m.h.length - 1] || [0, 0, 0, 0, TS()[sector].refPrice, 0];
    const D = y[1];
    return {
      city: city, sector: sector, pop: m.pop, inc: m.inc, trend: m.tr, shock: shockMult(m),
      demand: D, sold: y[2], unmet: y[3], price: y[4], sellers: y[5],
      opportunity: core.clamp((D > 0 ? y[3] / D : 0) + (m.tr - 1) + (shockMult(m) - 1) - y[5] * 0.05, -1, 2),
      shares: m.last.slice(), hist: m.h
    };
  };
  M.list = () => Object.keys(st.k).map(k => M.info(st.k[k].c, st.k[k].s));

  /* daily: close the day's totals, trend random walk, expire shocks */
  core.register('day', 'market', function () {
    const tm = TM(), b = TB(), d = core.day();
    for (const k in st.k) {
      const m = st.k[k], t = m.t;
      m.h.push([d - 1, core.r2(t[0]), core.r2(t[1]), core.r2(t[2]), core.r2(t[0] > 0 ? t[3] / t[0] : TS()[m.s].refPrice), m.last.length]);
      if (m.h.length > tm.histDays) m.h.shift();
      m.t = [0, 0, 0, 0, 0];
      m.tr = core.clamp(m.tr + tm.trendRevert * (1 - m.tr) + tm.trendVol * core.rng.gauss(), b.trend[0], b.trend[1]);
      m.sh = m.sh.filter(s => s.u >= d);
    }
  }, 5);
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
