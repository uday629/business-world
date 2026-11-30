/* Business World - business operations. Companies (id = ledger account id) sell into the city markets,
   pay wages, rent and marketing, restock, and close or go bankrupt. Money only moves through ledger.js,
   demand and shares come from market.js. Hour tick sells, day tick pays and restocks. */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const O = sim.ops = {};
  const TO = () => BW.TUNE.ops, TS = () => BW.TUNE.sectors, TB = () => BW.TUNE.bounds;
  const W = 'world';
  let st = null;

  core.register('init', 'ops', function () { st = core.mod('ops'); st.co = st.co || {}; }, 12);

  const stocked = co => !!TO().stocked[co.s];
  const L = () => sim.ledger;
  const prod = co => co.s === 'factory' || co.s === 'estate';

  /* ---------- lookup ---------- */
  O.get = id => (st && st.co[id]) || null;
  O.list = function (f) {
    f = f || {};
    return Object.keys(st.co).map(id => st.co[id]).filter(c =>
      (f.owner == null || c.o === f.owner) && (f.sector == null || c.s === f.sector) &&
      (f.city == null || c.c === f.city) && (f.open == null || c.open === (f.open ? 1 : 0)));
  };
  O.inMarket = (city, sector) => O.list({ city: city, sector: sector, open: 1 });

  /* ---------- create ---------- */
  O.create = function (o) {
    o = o || {};
    const sc = TS()[o.sector];
    if (!sc || !o.city || !(o.cash > 0)) return null;
    const oa = L().acct(o.owner);
    if (!oa || oa.c < o.cash) return null;
    const id = core.uid('co');
    const co = {
      id: id, n: o.name || id, o: o.owner, s: o.sector, c: o.city,
      p: Math.max(TB().minPrice, core.num(o.price) || sc.refPrice),
      q: core.clamp(core.num(o.quality) || TO().startQuality, TB().quality[0], TB().quality[1]),
      staff: Math.max(0, Math.floor(o.staff != null ? core.num(o.staff) : TO().startStaff)),
      stock: 0, mkt: 0, rep: 1, open: 1, t0: core.state().h, sold: 0, d: 0, y: 0, pd: 0
    };
    const rivals = O.inMarket(o.city, o.sector).filter(c => c.o !== o.owner).map(c => c.id);
    L().open(id, { kind: 'company', name: co.n });
    if (!L().post({ from: o.owner, to: id, amt: o.cash, kind: 'capital' })) return null;
    L().setShare(id, o.owner, 1);
    st.co[id] = co;
    core.emit('BUSINESS_CREATED', { company: id, owner: o.owner, city: o.city }, null, { sector: o.sector });
    if (rivals.length) core.emit('COMPETITOR_ENTERED_MARKET', { company: id, owner: o.owner, city: o.city }, null, { sector: o.sector, rivals: rivals });
    return co;
  };

  /* ---------- settings ---------- */
  O.setPrice = function (id, p) { const c = O.get(id); if (!c) return false; c.p = Math.max(TB().minPrice, core.num(p, c.p)); return true; };
  O.setMarketing = function (id, perDay) { const c = O.get(id); if (!c) return false; c.mkt = Math.max(0, core.num(perDay)); return true; };
  /* auto = hired by an NPC owner or the autopilot: does not count as a player hire for level goals */
  O.hire = function (id, n, auto) { const c = O.get(id); if (!c || !c.open) return false; const k = Math.max(0, Math.floor(core.num(n))); c.staff += k; if (!auto) c.hired = (c.hired || 0) + k; return true; };
  O.fire = function (id, n) { const c = O.get(id); if (!c) return false; c.staff = Math.max(0, c.staff - Math.max(0, Math.floor(core.num(n)))); return true; };
  O.upgrade = function (id) {
    const c = O.get(id); if (!c || !c.open) return false;
    if (!L().post({ from: id, to: W, amt: TO().qualityStepCost, kind: 'cost', memo: 'quality upgrade' })) return false;
    c.q = core.clamp(c.q + TO().qualityStep, TB().quality[0], TB().quality[1]);
    return true;
  };

  /* ---------- stock and capacity ---------- */
  /* buy stock (factory and estate: produce it, limited per day by staff). Returns units added. */
  O.restock = function (id, units) {
    const c = O.get(id); if (!c || !c.open || !stocked(c)) return 0;
    if (!prod(c) && sim.supply) { const u = sim.supply.order(id, units); c.bought = (c.bought || 0) + u * TS()[c.s].unitCost; return u; }
    const sc = TS()[c.s], a = L().acct(id);
    units = Math.max(0, core.num(units));
    if (prod(c)) units = Math.min(units, Math.max(0, c.staff * sc.capacityPerStaff - c.pd));
    units = Math.min(units, Math.max(0, a.c) / sc.unitCost);
    if (!(units > 1e-9)) return 0;
    if (!L().buyAsset(id, 'inv', units * sc.unitCost)) return 0;
    c.stock += units; c.bought = (c.bought || 0) + units * sc.unitCost;
    if (prod(c)) c.pd += units;
    return units;
  };
  /* units the company can deliver in dtH hours */
  O.capacity = function (co, dtH) {
    const sc = TS()[co.s], lim = co.staff * sc.capacityPerStaff * dtH / 24;
    if (!stocked(co)) return lim;
    return prod(co) ? co.stock : Math.min(co.stock, lim);
  };

  O.close = function (id, cause) {
    const c = O.get(id); if (!c || !c.open) return false;
    const a = L().acct(id);
    if (a && a.as.inv != null) L().sellAsset(id, 'inv', a.as.inv * TO().closeStockRecover);
    c.open = 0; c.stock = 0; c.staff = 0; c.cd = core.day();
    core.emit('BUSINESS_CLOSED', { company: id, owner: c.o }, cause || null, {});
    return true;
  };

  O.sheet = function (id) {
    const c = O.get(id), s = L().sheet(id);
    if (!c || !s) return s;
    const inf = sim.market.info(c.c, c.s);
    const sh = inf && inf.shares.find(x => x.id === id);
    s.soldToday = c.d; s.soldYesterday = c.y; s.share = sh ? sh.share : 0;
    return s;
  };

  /* ---------- hour: sell ---------- */
  core.register('hour', 'ops', function (dtH) {
    const groups = {}, order = [];
    for (const id in st.co) {
      const c = st.co[id]; if (!c.open) continue;
      const k = sim.market.key(c.c, c.s);
      if (!groups[k]) { groups[k] = []; order.push(k); }
      groups[k].push(c);
    }
    order.forEach(k => {
      const g = groups[k];
      const offers = g.map(c => ({ id: c.id, price: c.p, quality: c.q, avail: O.capacity(c, dtH), mkt: c.mkt, rep: c.rep }));
      const out = sim.market.clear(g[0].c, g[0].s, offers, dtH);
      if (!out) return;
      out.res.forEach((r, i) => {
        const c = g[i];
        const u = Math.min(r.units, stocked(c) ? c.stock : r.units);
        if (!(u > 1e-9)) return;
        const rev = u * c.p;
        L().post({ from: W, to: c.id, amt: rev, kind: 'sale' });
        const f = TO().saleCostFrac[c.s] || 0;
        if (f > 0) L().post({ from: c.id, to: W, amt: rev * f, kind: 'cost', memo: 'sale cost', force: true });
        else if (!stocked(c)) L().post({ from: c.id, to: W, amt: u * TS()[c.s].unitCost, kind: 'cost', memo: 'direct cost', force: true });   /* services: cost per job */
        if (stocked(c)) {
          const book = L().acct(c.id).as.inv || 0;
          if (book > 0 && c.stock > 0) L().consume(c.id, 'inv', book * Math.min(1, u / c.stock), 'cost');
          c.stock = Math.max(0, c.stock - u);
        }
        c.sold += u; c.d += u;
      });
    });
  }, 30);

  /* ---------- day: costs, decay, restock ---------- */
  /* closed NPC companies are forgotten after a while so the save stays small (player companies stay) */
  function prune() {
    const d = core.day(), keep = TO().pruneClosedDays;
    Object.keys(st.co).forEach(id => { const c = st.co[id]; if (c.open || c.o === 'P' || !c.cd || d - c.cd < keep) return; L().remove(id); delete st.co[id]; });
  }
  core.register('week', 'ops-prune', prune, 60);
  core.register('day', 'ops', function () {
    Object.keys(st.co).forEach(id => {
      const c = st.co[id]; if (!c.open) return;
      const a = L().acct(id);
      if (!a || a.bk) { O.close(id, 'BUSINESS_BANKRUPTCY'); return; }
      const sc = TS()[c.s];
      const wage = c.staff * sc.wagePerStaffDay;
      if (wage > 0 && !L().post({ from: id, to: W, amt: wage, kind: 'wage' })) {
        c.staff -= 1;
        core.emit('STAFF_QUIT', { company: id }, null, { staff: c.staff });
      }
      const rent = TO().rentPerDay[c.s] || 0;
      if (rent > 0) L().post({ from: id, to: W, amt: rent, kind: 'rent', force: !L().can(id, rent) });
      if (c.mkt > 0 && !L().post({ from: id, to: W, amt: c.mkt, kind: 'marketing' })) c.mkt = 0;
      if (c.q > 1) c.q = Math.max(1, c.q - TO().qualityDecayPerDay);
      if (stocked(c)) {
        const est = Math.max(c.y, c.staff * sc.capacityPerStaff * 0.3);
        const need = est * TO().restockDays - c.stock - (sim.supply && !prod(c) ? sim.supply.pending(id) : 0);
        if (need > 0) O.restock(id, Math.min(need, Math.max(0, a.c) * 0.6 / sc.unitCost));
      }
      c.y = c.d; c.d = 0; c.pd = 0;
      if (a.bk) O.close(id, 'BUSINESS_BANKRUPTCY');
    });
  }, 30);
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
