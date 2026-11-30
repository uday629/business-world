/* Business World - NPC businessmen. Utility AI, no scripts: every decision day each NPC scores its options
   (open, enter a city, acquire, withdraw) from market data, its own traits and its relationships, and takes the best
   one if it is worth it. It also manages its companies (price, staff, marketing) and pays itself dividends.
   Relations are directional (how a sees b): tr trust, lo loyalty, fe fear, re respect, ri rivalry, co cooperation,
   su suspicion, ho hostility, all 0..1. Traits: greed, risk, amb (ambition), hon (honesty).
   Pacts (no-compete partnerships) can be betrayed when trust falls and greed is high. */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const N = sim.npc = {};
  const TN = () => BW.TUNE.npc, TS = () => BW.TUNE.sectors, TO = () => BW.TUNE.ops;
  const RF = ['tr', 'lo', 'fe', 're', 'ri', 'co', 'su', 'ho'];
  const R0 = { tr: 0.5, lo: 0.3, fe: 0.1, re: 0.3, ri: 0, co: 0.3, su: 0.1, ho: 0 };
  let st = null;
  const r4 = x => Math.round(x * 1e4) / 1e4;

  core.register('init', 'npc', function () {
    st = core.mod('npc');
    st.p = st.p || {}; st.r = st.r || {}; st.k = st.k || []; st.off = st.off || []; st.pw = st.pw || {};
  }, 14);

  const L = () => sim.ledger, O = () => sim.ops, M = () => sim.market;

  /* ---------- people ---------- */
  /* o: { name, city, cash, traits:{greed,risk,amb,hon} } */
  N.add = function (id, o) {
    if (st.p[id]) return st.p[id];
    o = o || {};
    const t = o.traits || {}, r = () => core.r2(core.rng.range(0.15, 0.95));
    const p = st.p[id] = { id: id, n: o.name || id, c: o.city || null, tr: { greed: t.greed != null ? t.greed : r(), risk: t.risk != null ? t.risk : r(), amb: t.amb != null ? t.amb : r(), hon: t.hon != null ? t.hon : r() }, nd: core.day() + core.rng.int(0, 3), mem: [] };
    L().open(id, { kind: 'person', name: p.n, cash: o.cash || 0 });
    return p;
  };
  N.get = id => st.p[id] || null;
  N.list = () => Object.keys(st.p).map(id => st.p[id]);

  /* ---------- relations ---------- */
  N.rel = function (a, b) { const k = a + '>' + b; return st.r[k] || (st.r[k] = Object.assign({}, R0)); };
  N.adjust = function (a, b, f, d, cause) {
    if (a === b || RF.indexOf(f) < 0) return 0;
    const r = N.rel(a, b);
    r[f] = r4(core.clamp(r[f] + core.num(d), 0, 1));
    if (Math.abs(d) >= 0.1) N.remember(a, b, f + (d > 0 ? '+' : '-'), cause);
    return r[f];
  };
  N.remember = function (a, who, what, cause) {
    const p = st.p[a]; if (!p) return;
    p.mem.push({ t: core.state().h, w: who, x: what, c: cause || null });
    if (p.mem.length > 12) p.mem.shift();
  };

  /* ---------- pacts ---------- */
  N.pact = function (a, b, city, sector) {
    if (st.k.some(k => k.a === a && k.b === b && k.c === city && k.s === sector)) return null;
    const k = { id: core.uid('pk'), a: a, b: b, c: city, s: sector, t: core.state().h };
    st.k.push(k);
    N.adjust(a, b, 'co', 0.2, 'pact'); N.adjust(b, a, 'co', 0.2, 'pact');
    core.emit('DEAL_SIGNED', { a: a, b: b, city: city }, null, { sector: sector, pact: k.id });
    return k;
  };
  N.pacts = id => st.k.filter(k => k.a === id || k.b === id);

  /* ---------- helpers ---------- */
  function startCost(sector) {
    const sc = TS()[sector], o = TO(), staff = o.startStaff;
    return (staff * sc.wagePerStaffDay + (o.rentPerDay[sector] || 0)) * 20 + (o.stocked[sector] ? sc.unitCost * sc.capacityPerStaff * staff * o.restockDays : 0);
  }
  N.startCost = startCost;
  const mine = id => O().list({ owner: id, open: 1 });
  function ownersIn(city, sector, not) { const s = {}; O().inMarket(city, sector).forEach(c => { if (c.o !== not) s[c.o] = 1; }); return Object.keys(s); }
  function maxRel(a, owners, f) { let x = 0; owners.forEach(o => { x = Math.max(x, N.rel(a, o)[f]); }); return x; }

  /* expected 30-day return of opening in a market, before relations */
  function roi(city, sector) {
    const m = M().get(city, sector); if (!m) return -1;
    const sc = TS()[sector], n = O().inMarket(city, sector).length;
    const D = M().demand(m, sc.refPrice, 1) / (n + 1 + BW.TUNE.market.bgWeight);
    const cap = sc.capacityPerStaff * TO().startStaff;
    const daily = Math.min(D, cap) * (sc.refPrice - sc.unitCost) * (1 - (TO().saleCostFrac[sector] || 0)) - TO().startStaff * sc.wagePerStaffDay - (TO().rentPerDay[sector] || 0);
    return daily * 30 / startCost(sector);
  }
  N.roi = roi;

  /* ---------- options ---------- */
  function optOpen(p, cash) {
    const cities = M().cities(), sectors = M().sectors(), w = TN().weights, out = [];
    const picks = [];
    for (let i = 0; i < 6; i++) picks.push([i < 2 && p.c ? p.c : (cities.length ? core.rng.pick(cities) : p.c), core.rng.pick(sectors)]);
    picks.forEach(pk => {
      const city = pk[0], sector = pk[1];
      if (!city) return;
      if (O().inMarket(city, sector).length >= TN().maxPerCitySector) return;
      if (O().list({ owner: p.id, city: city, sector: sector, open: 1 }).length) return;
      const cost = startCost(sector);
      if (cash < cost * 1.2) return;
      if (st.k.some(k => k.a === p.id && k.c === city && k.s === sector)) return;   /* honours its pacts */
      const own = ownersIn(city, sector, p.id);
      const u = w.open * p.tr.amb * roi(city, sector) + 0.3 * maxRel(p.id, own, 'ri') - 0.3 * w.fear * maxRel(p.id, own, 'fe') + (p.tr.risk - 0.5) * 0.2 + (city !== p.c ? -0.05 * w.enter : 0) - 0.15;
      out.push({ u: u, k: 'open', city: city, sector: sector, cash: Math.min(cash * 0.6, cost * 2) });
    });
    return out;
  }
  function optAcquire(p, cash) {
    const out = [], w = TN().weights;
    const pool = O().list({ open: 1 }).filter(c => c.o !== p.id);
    for (let i = 0; i < 4 && pool.length; i++) {
      const c = core.rng.pick(pool), price = L().valuation(c.id) * 1.1;
      if (!(price > 0) || cash < price * 2) continue;
      const s = L().sheet(c.id);
      const u = w.acquire * (p.tr.amb + p.tr.greed * w.greed) / 2 * (s.annualProfit > 0 ? 0.6 : 0.3) + 0.2 * N.rel(p.id, c.o).ri - 0.45;
      out.push({ u: u, k: 'acquire', co: c.id, price: price });
    }
    return out;
  }
  function optWithdraw(p) {
    const out = [], w = TN().weights;
    mine(p.id).forEach(c => {
      const s = L().sheet(c.id), a = L().acct(c.id);
      if (core.state().h - c.t0 < 45 * 24 || s.profit30 >= 0 || s.equity > a.ct * 0.3) return;
      out.push({ u: w.withdraw * (0.5 + (1 - p.tr.risk) * 0.5), k: 'withdraw', co: c.id });
    });
    return out;
  }
  function optBetray(p) {
    const out = [];
    st.k.forEach(k => {
      if (k.a !== p.id) return;
      const r = N.rel(p.id, k.b);
      if (r.tr < TN().betrayalTrustBelow && p.tr.greed > TN().betrayalGreedAbove && p.tr.hon < 0.6) out.push({ u: 0.5 + p.tr.greed - r.tr, k: 'betray', pact: k });
    });
    return out;
  }

  /* ---------- actions ---------- */
  function act(p, o) {
    if (o.k === 'open') {
      const sc = TS()[o.sector];
      const co = O().create({ owner: p.id, name: p.n + ' ' + sc.label, sector: o.sector, city: o.city, cash: o.cash });
      if (co) O().restock(co.id, sc.capacityPerStaff * co.staff * TO().restockDays);
      return !!co;
    }
    if (o.k === 'acquire') return N.buy(p.id, o.co, o.price);
    if (o.k === 'withdraw') return N.withdraw(p.id, o.co, 'LOSSES');
    if (o.k === 'betray') return betray(p, o.pact);
    return false;
  }
  /* buyer offers price for a company. NPC sellers decide now; the player gets an offer to answer (N.respond). */
  N.buy = function (buyer, coId, price) {
    const c = O().get(coId); if (!c || !c.open || c.o === buyer) return false;
    if (c.o === 'P') {
      if (st.off.some(x => x.co === coId && x.from === buyer && core.state().h - x.t < 30 * 24)) return false;
      const x = { id: core.uid('of'), co: coId, from: buyer, price: core.r2(price), t: core.state().h };
      st.off.push(x); if (st.off.length > 20) st.off.shift();
      core.emit('ACQUISITION_OFFER', { company: coId, from: buyer, to: 'P' }, null, { price: x.price, offer: x.id });
      return true;
    }
    const s = st.p[c.o], sh = L().sheet(coId);
    const willing = !s || sh.profit30 < 0 || price > L().valuation(coId) * (1 + s.tr.greed * 0.5);
    if (!willing || (s && N.rel(c.o, buyer).ho > 0.6)) { N.adjust(buyer, c.o, 'ri', 0.05, 'refused'); return false; }
    return transfer(coId, c.o, buyer, price);
  };
  function transfer(coId, seller, buyer, price) {
    const c = O().get(coId), frac = L().owners(coId)[seller] || 1;
    if (!L().can(buyer, price)) return false;
    const key = 'stake:' + coId;
    if (L().acct(seller) && L().acct(seller).as[key] == null) L().setShare(coId, seller, frac);
    if (!L().sellAsset(seller, key, price, buyer)) return false;
    L().setShare(coId, seller, 0); L().setShare(coId, buyer, frac);
    c.o = buyer;
    N.adjust(seller, buyer, 're', 0.1, 'sold'); N.adjust(buyer, seller, 're', 0.05, 'bought');
    ownersIn(c.c, c.s, buyer).forEach(o => N.adjust(o, buyer, 'fe', 0.05, 'acquisition'));
    core.emit('ACQUISITION', { company: coId, buyer: buyer, seller: seller }, null, { price: core.r2(price) });
    return true;
  }
  N.offers = () => st.off.slice();
  N.respond = function (offerId, yes) {
    const i = st.off.findIndex(x => x.id === offerId); if (i < 0) return false;
    const x = st.off.splice(i, 1)[0];
    if (!yes) { N.adjust(x.from, 'P', 'ri', 0.1, 'refused'); return false; }
    return transfer(x.co, 'P', x.from, x.price);
  };
  /* close a company and take what is left */
  N.withdraw = function (owner, coId, cause) {
    const c = O().get(coId); if (!c || c.o !== owner) return false;
    O().close(coId, cause || 'WITHDRAW');
    const a = L().acct(coId);
    if (a && a.c > 0) L().post({ from: coId, to: owner, amt: a.c, kind: 'dividend', memo: 'closing' });
    return true;
  };
  function betray(p, k) {
    st.k.splice(st.k.indexOf(k), 1);
    const sc = TS()[k.s], cash = L().acct(p.id).c, cost = startCost(k.s);
    if (cash >= cost) { const co = O().create({ owner: p.id, name: p.n + ' ' + sc.label, sector: k.s, city: k.c, cash: Math.min(cash * 0.6, cost * 2) }); if (co) O().setPrice(co.id, sc.refPrice * 0.85); }
    N.adjust(k.b, p.id, 'tr', -1, 'betrayal'); N.adjust(k.b, p.id, 'ho', 0.5, 'betrayal'); N.adjust(k.b, p.id, 'su', 0.4, 'betrayal');
    N.adjust(p.id, k.b, 'co', -0.3, 'betrayal');
    core.emit(k.b === 'P' ? 'PARTNER_BETRAYED_PLAYER' : 'PARTNER_BETRAYED', { npc: p.id, partner: k.b, city: k.c }, 'greed', { sector: k.s, pact: k.id, trust: N.rel(p.id, k.b).tr });
    return true;
  }

  /* routine management of its own companies */
  function manage(p) { mine(p.id).forEach(c => manageCo(p, c)); }
  /* one company: price to demand, hire when short and profitable, marketing from profit. Also the autopilot of player companies */
  function manageCo(p, c) {
    {
      const sc = TS()[c.s], inf = M().info(c.c, c.s), s = L().sheet(c.id), stocked = TO().stocked[c.s];
      const piling = stocked && c.y > 0 && c.stock > c.y * 8, short = inf.unmet > 0.05 * inf.demand || (stocked && c.y > 0 && c.stock < c.y);
      let np = c.p;
      if (piling || (s.profit30 < 0 && !short)) np = c.p * 0.95; else if (short) np = c.p * 1.05;
      np = core.clamp(np, sc.refPrice * 0.6, sc.refPrice * 1.6);
      if (np !== c.p) {
        O().setPrice(c.id, np);
        const rivals = ownersIn(c.c, c.s, p.id);
        if (np < sc.refPrice * 0.85 && rivals.length && maxRel(p.id, rivals, 'ri') > 0.4) {
          const key = c.c + '|' + c.s;
          if (!st.pw[key] || core.day() - st.pw[key] >= 7) { st.pw[key] = core.day(); core.emit('PRICE_WAR', { company: c.id, owner: p.id, city: c.c }, 'rivalry', { sector: c.s, price: core.r2(np) }); }
        }
      }
      if (short && s.profit30 > 0 && L().acct(c.id).c > sc.wagePerStaffDay * 60) O().hire(c.id, 1 + Math.round(p.tr.amb * 2), true);
      c.mkt = s.profit30 > 0 ? core.r2(Math.min(s.revenue30 / 30 * 0.02 * (0.5 + p.tr.greed), 2000)) : 0;
    }
  }
  const AUTO = { id: 'P', tr: { greed: 0.5, risk: 0.4, amb: 0.5, hon: 0.9 } };
  N.autopilot = (coId, on) => { const c = O().get(coId); if (!c) return false; c.auto = on ? 1 : 0; return true; };

  N.decide = function (id) {
    const p = st.p[id]; if (!p) return null;
    const a = L().acct(id); if (!a || a.bk) return null;
    manage(p);
    const cash = a.c, d = core.day();
    /* big moves (open, enter, acquire) need a pause between them and stay within what its ambition can run */
    const busy = (p.ns || 0) > d || mine(id).length >= 1 + Math.round(p.tr.amb * TN().maxCompanies);
    const opts = optBetray(p).concat(optWithdraw(p), busy ? [] : optOpen(p, cash), busy ? [] : optAcquire(p, cash));
    let best = null; opts.forEach(o => { if (!best || o.u > best.u) best = o; });
    if (best && best.u > 0 && act(p, best)) { p.last = best.k; if (best.k === 'open' || best.k === 'acquire') p.ns = d + core.rng.int(TN().bigMoveGapDays[0], TN().bigMoveGapDays[1]); return best; }
    p.last = null;
    return null;
  };

  /* ---------- reactions to the world ---------- */
  core.on('COMPETITOR_ENTERED_MARKET', ev => {
    const nw = ev.ent.owner;
    ownersIn(ev.ent.city, ev.ctx.sector, nw).forEach(o => { N.adjust(o, nw, 'ri', 0.15, ev.id); N.adjust(o, nw, 'ho', 0.05, ev.id); N.adjust(nw, o, 'ri', 0.1, ev.id); });
    st.k.forEach(k => { if (k.c === ev.ent.city && k.s === ev.ctx.sector && k.b === nw) N.adjust(k.a, nw, 'tr', -0.2, 'competes with partner'); });
  });
  core.on('PRICE_WAR', ev => { ownersIn(ev.ent.city, ev.ctx.sector, ev.ent.owner).forEach(o => N.adjust(o, ev.ent.owner, 'ho', 0.1, ev.id)); });

  /* ---------- clock ---------- */
  core.register('day', 'npc', function () {
    const d = core.day(), dec = TN().relationDecayPerDay;
    for (const k in st.r) { const r = st.r[k]; let same = true; RF.forEach(f => { r[f] = r4(r[f] + (R0[f] - r[f]) * dec); if (Math.abs(r[f] - R0[f]) > 0.01) same = false; }); if (same) delete st.r[k]; }   /* default relations are not stored */
    /* greedy partners slowly stop trusting */
    st.k.forEach(k => { const p = st.p[k.a]; if (p) N.adjust(k.a, k.b, 'tr', -0.004 * p.tr.greed * (1.2 - p.tr.hon), null); });
    Object.keys(st.p).forEach(id => { const p = st.p[id]; if (p.nd > d) return; p.nd = d + TN().decideEveryDays; N.decide(id); });
    O().list({ owner: 'P', open: 1 }).forEach(c => { if (c.auto) manageCo(AUTO, c); });
  }, 40);
  /* monthly dividends: owners take half of the cash above 30 days of running costs */
  core.register('month', 'npc', function () {
    Object.keys(st.p).forEach(id => {
      mine(id).forEach(c => {
        const sc = TS()[c.s], a = L().acct(c.id), keep = (c.staff * sc.wagePerStaffDay + (TO().rentPerDay[c.s] || 0) + c.mkt) * 30 + (TO().stocked[c.s] ? sc.unitCost * Math.max(c.y, 1) * TO().restockDays : 0);
        if (a.c > keep && L().sheet(c.id).profit30 > 0) L().post({ from: c.id, to: id, amt: (a.c - keep) * 0.5, kind: 'dividend' });
      });
    });
  }, 40);
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
