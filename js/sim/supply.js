/* Business World - supply chain. Retail and online companies buy goods from suppliers: one base supplier
   per city (can fail at random) and every open factory company. Cost and lead time grow with map distance.
   Goods are paid at once (ledger asset 'transit') and arrive after the lead time (asset 'inv', stock). */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const P = sim.supply = {};
  const TU = () => BW.TUNE.supply, TS = () => BW.TUNE.sectors;
  let st = null;

  core.register('init', 'supply', function () { st = core.mod('supply'); st.sup = st.sup || {}; st.q = st.q || []; }, 13);

  const cities = () => (BW.CITIES ? BW.CITIES : null);
  const isBuyer = c => !!c && (c.s === 'retail' || c.s === 'online');
  function base(city) {
    const id = 'sup:' + city;
    return st.sup[id] || (st.sup[id] = { id: id, c: city, co: null, down: 0 });
  }
  /* factory supplier record of an open factory with stock (created or refreshed lazily) */
  function factorySup(f) {
    const id = 'sup:' + f.id;
    const s = st.sup[id] || (st.sup[id] = { id: id, c: f.c, co: f.id, down: 0 });
    s.c = f.c;
    return s;
  }
  function isUp(s) {
    if (s.down) return false;
    if (!s.co) return true;
    const f = sim.ops.get(s.co);
    return !!f && !!f.open && f.stock > 1e-9;
  }

  P.dist = function (a, b) {
    const C = cities();
    if (C && C[a] && C[b]) { const dx = C[a].x - C[b].x, dy = C[a].y - C[b].y; return Math.sqrt(dx * dx + dy * dy); }
    return a === b ? 0 : 300;
  };

  /* up to maxOptions suppliers that are up, cheapest first: [{ sup, unitCost, lead }] */
  P.options = function (coId) {
    const c = sim.ops.get(coId); if (!c || !c.open) return [];
    const T = TU(), sc = TS()[c.s], C = cities(), out = [];
    const cand = [];
    (C ? Object.keys(C) : [c.c]).forEach(k => cand.push(base(k)));
    sim.ops.list({ sector: 'factory', open: 1 }).forEach(f => { if (f.stock > 1e-9) cand.push(factorySup(f)); });
    cand.forEach(s => {
      if (!isUp(s) || s.co === coId) return;
      const d = P.dist(c.c, s.c);
      let uc = sc.unitCost * (s.c === c.c ? 1 : T.otherCityCostMult) * (1 + T.perDistanceCost * d);
      if (s.co) uc *= T.factoryDiscount;
      const lead = Math.max(1, T.leadDays + Math.round(T.perDistanceDays * d));
      out.push({ sup: s, unitCost: uc, lead: lead, eff: uc * (1 + 0.02 * lead) });
    });
    out.sort((a, b) => a.eff - b.eff || (a.sup.id < b.sup.id ? -1 : 1));
    return out.slice(0, T.maxOptions).map(o => ({ sup: o.sup, unitCost: o.unitCost, lead: o.lead }));
  };

  /* buy units for a retail/online company from the best options. Returns units ordered. */
  P.order = function (coId, units) {
    const c = sim.ops.get(coId), L = sim.ledger;
    if (!isBuyer(c) || !c.open) return 0;
    units = Math.max(0, core.num(units));
    let got = 0;
    const opts = P.options(coId);
    for (let i = 0; i < opts.length && units - got > 1e-9; i++) {
      const o = opts[i], a = L.acct(coId); if (!a) break;
      const f = o.sup.co ? sim.ops.get(o.sup.co) : null;
      let u = units - got;
      if (o.sup.co) { if (!f || !f.open) continue; u = Math.min(u, f.stock); }
      u = Math.min(u, Math.max(0, a.c) / o.unitCost);
      if (!(u > 1e-9)) break;   /* no cash left for any option */
      const cost = u * o.unitCost;
      if (!L.purchase(coId, o.sup.co || 'world', 'transit', cost)) continue;
      if (f) {
        const fa = L.acct(f.id), book = fa && fa.as.inv ? fa.as.inv : 0;
        if (book > 0 && f.stock > 0) L.consume(f.id, 'inv', book * Math.min(1, u / f.stock), 'cost');
        f.stock = Math.max(0, f.stock - u); f.sold += u; f.d += u;
      }
      st.q.push({ id: core.uid('o'), co: coId, sup: o.sup.id, u: u, v: cost, eta: core.day() + o.lead });
      got += u;
    }
    return got;
  };

  P.pending = function (coId) { let n = 0; st.q.forEach(o => { if (o.co === coId) n += o.u; }); return n; };

  P.fail = function (supId, days, cause) {
    const s = st.sup[supId]; if (!s) return false;
    days = Math.max(1, Math.round(core.num(days, 1)));
    s.down = core.day() + days;
    core.emit('SUPPLIER_FAILED', { supplier: supId, city: s.c }, cause || null, { days: days });
    st.q.forEach(o => { if (o.sup === supId) o.eta += days; });
    return true;
  };

  P.info = function (city) {
    return { base: base(city), factories: Object.keys(st.sup).map(k => st.sup[k]).filter(s => s.co && s.c === city) };
  };
  P.list = () => Object.keys(st.sup).map(k => st.sup[k]);

  /* ---------- day: deliveries, outages ---------- */
  core.register('day', 'supply', function () {
    const L = sim.ledger, day = core.day(), T = TU();
    const keep = [];
    st.q.forEach(o => {
      if (o.eta > day) { keep.push(o); return; }
      const c = sim.ops.get(o.co);
      L.moveAsset(o.co, 'transit', 'inv', o.v);
      if (c && c.open) c.stock += o.u;
    });
    st.q = keep;
    Object.keys(st.sup).sort().forEach(id => {
      const s = st.sup[id];
      if (!s.co && !s.down && core.rng.chance(T.failProbPerDay)) P.fail(id, core.rng.int(T.downDays[0], T.downDays[1]), 'random');
      if (s.down && s.down < day) { s.down = 0; core.emit('SUPPLY_RESTORED', { supplier: id, city: s.c }); }
    });
  }, 28);
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
