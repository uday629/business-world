/* Business World - financial ledger. Every unit of money in the simulation moves through here.
   Owners: 'P' (player), person ids, company ids. 'world' is the outside counterparty (it has no account).
   Each account keeps cash, assets (as), loans (ln) and books revenue (R), expenses (E), paid-in capital (ct),
   revaluation (rv) and payouts (dv), so this always holds:
     cash + assets - loans  ==  ct + (R - E) + rv - dv      (assets = liabilities + equity)
   Also: sum of all cash == money the world has put in (S.m.ledger.wf). Both are checked by ledger.check(). */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const L = sim.ledger = {};
  const T = () => BW.TUNE.ledger;
  const W = 'world';
  let st = null;

  /* side effects per kind: [payer, receiver]. E expense, R revenue, D payout, S buys a stake, C paid-in capital */
  const KIND = {
    sale: ['E', 'R'], service: ['E', 'R'], wage: ['E', 'R'], cost: ['E', 'R'], rent: ['E', 'R'],
    tax: ['E', 'R'], interest: ['E', 'R'], fee: ['E', 'R'], marketing: ['E', 'R'], fine: ['E', 'R'],
    gift: ['E', 'R'], bribe: ['E', 'R'], other: ['E', 'R'],
    dividend: ['D', 'R'], capital: ['S', 'C']
  };
  L.KINDS = Object.keys(KIND);

  core.register('init', 'ledger', function (S) {
    st = core.mod('ledger');
    st.a = st.a || {};
    st.tx = st.tx || [];
    if (typeof st.wf !== 'number') st.wf = 0;
  }, 10);

  /* ---------- accounts ---------- */
  L.open = function (id, o) {
    if (!id || id === W) return null;
    if (st.a[id]) return st.a[id];
    o = o || {};
    const a = st.a[id] = { id: id, k: o.kind || 'company', n: o.name || id, c: 0, as: {}, ln: [], R: 0, E: 0, pr: 0, ct: 0, rv: 0, dv: 0, d: [], neg: 0, bk: 0, sh: {}, t0: core.state().h };
    if (o.cash > 0) move(W, id, o.cash, 'C', null);
    return a;
  };
  L.acct = id => (st && st.a[id]) || null;
  L.ids = kind => Object.keys(st.a).filter(id => !kind || st.a[id].k === kind);

  /* today's bucket: [day, revenue, expense, cashIn, cashOut] */
  function bucket(a) {
    /* one bucket per bucketDays (smaller save); the window keeps cashFlowWindowDays of them */
    const bd = T().bucketDays, day = Math.floor((core.day() - 1) / bd) * bd + 1;
    let b = a.d[a.d.length - 1];
    if (!b || b[0] !== day) { b = [day, 0, 0, 0, 0]; a.d.push(b); if (a.d.length > T().cashFlowWindowDays / bd) a.d.shift(); }
    return b;
  }
  /* report buckets are rounded to cents so the save stays small; balances are exact */
  const rc = core.r2;
  function cash(a, amt) { a.c += amt; const b = bucket(a); if (amt >= 0) b[3] = rc(b[3] + amt); else b[4] = rc(b[4] - amt); }
  function rev(a, amt) { a.R += amt; a.pr += amt; const b = bucket(a); b[1] = rc(b[1] + amt); }
  function exp(a, amt) { a.E += amt; a.pr -= amt; const b = bucket(a); b[2] = rc(b[2] + amt); }

  function side(a, eff, amt, other) {
    if (!a) return;
    if (eff === 'E') { cash(a, -amt); exp(a, amt); }
    else if (eff === 'R') { cash(a, amt); rev(a, amt); }
    else if (eff === 'D') { cash(a, -amt); a.dv += amt; }
    else if (eff === 'C') { cash(a, amt); a.ct += amt; }
    else if (eff === 'S') { cash(a, -amt); const k = 'stake:' + other; a.as[k] = (a.as[k] || 0) + amt; }
  }
  function move(from, to, amt, effTo, effFrom) {
    const fa = from === W ? null : st.a[from], ta = to === W ? null : st.a[to];
    if (fa && effFrom) side(fa, effFrom, amt, to);
    if (ta && effTo) side(ta, effTo, amt, from);
    if (from === W) st.wf += amt;
    if (to === W) st.wf -= amt;
  }
  function log(tx) { st.tx.push(tx); if (st.tx.length > T().txMax) st.tx.shift(); }

  /* ---------- posting ---------- */
  /* t: { from, to, amt, kind, memo, force }. Returns the tx, or null when it can not be paid. */
  L.post = function (t) {
    if (!t || !(t.amt > 0) || !isFinite(t.amt) || t.from === t.to) return null;
    const k = KIND[t.kind] ? t.kind : 'other', eff = KIND[k];
    const fa = t.from === W ? null : st.a[t.from], ta = t.to === W ? null : st.a[t.to];
    if ((t.from !== W && !fa) || (t.to !== W && !ta)) return null;
    if (fa && fa.bk && !t.force) return null;
    if (fa && !t.force && fa.c < t.amt) return null;
    move(t.from, t.to, t.amt, eff[1], eff[0]);
    const tx = { t: core.state().h, f: t.from, to: t.to, a: core.r2(t.amt), k: k, m: t.memo || '' };
    log(tx);
    return tx;
  };
  L.can = (id, amt) => { const a = st.a[id]; return !!a && a.c >= amt; };

  /* ---------- ownership ---------- */
  L.setShare = function (co, owner, frac) {
    const c = st.a[co]; if (!c) return;
    frac = core.clamp(core.num(frac), 0, 1);
    if (frac <= 0) delete c.sh[owner]; else c.sh[owner] = frac;
    const o = st.a[owner];
    if (o) { const k = 'stake:' + co; if (frac > 0 && o.as[k] == null) o.as[k] = 0; }
  };
  L.owners = co => { const c = st.a[co]; return c ? Object.assign({}, c.sh) : {}; };
  L.holdings = id => { const a = st.a[id], out = {}; if (!a) return out; for (const k in a.as) if (k.indexOf('stake:') === 0) { const co = k.slice(6); out[co] = (st.a[co] && st.a[co].sh[id]) || 0; } return out; };

  /* ---------- assets ---------- */
  /* buy an asset (property, machine, inventory lot) for price, from seller (world by default) */
  L.buyAsset = function (id, key, price, seller, force) {
    const a = st.a[id]; if (!a || !(price >= 0)) return false;
    seller = seller || W;
    if (!force && a.c < price) return false;
    if (seller !== W) { const s = st.a[seller]; if (!s || s.as[key] == null) return false; L.sellAsset(seller, key, price, id); return true; }
    cash(a, -price); a.as[key] = (a.as[key] || 0) + price; st.wf -= price;
    log({ t: core.state().h, f: id, to: W, a: core.r2(price), k: 'asset_buy', m: key });
    return true;
  };
  /* sell for price to buyer (world by default). Book gain or loss = price - book value. */
  L.sellAsset = function (id, key, price, buyer) {
    const a = st.a[id]; if (!a || a.as[key] == null || !(price >= 0)) return false;
    buyer = buyer || W;
    const b = buyer === W ? null : st.a[buyer];
    if (buyer !== W && (!b || b.c < price)) return false;
    const book = a.as[key];
    delete a.as[key];
    cash(a, price);
    const g = price - book;
    if (g > 0) rev(a, g); else if (g < 0) exp(a, -g);
    if (b) { cash(b, -price); b.as[key] = (b.as[key] || 0) + price; } else st.wf += price;
    log({ t: core.state().h, f: buyer, to: id, a: core.r2(price), k: 'asset_sell', m: key });
    return true;
  };
  /* buyer pays seller for goods that go on the buyer's books as asset key (seller books a sale) */
  L.purchase = function (buyer, seller, key, amt) {
    const b = st.a[buyer]; if (!b || !(amt > 0) || b.c < amt) return false;
    const s = seller === W ? null : st.a[seller]; if (seller !== W && !s) return false;
    cash(b, -amt); b.as[key] = (b.as[key] || 0) + amt;
    if (s) { cash(s, amt); rev(s, amt); } else st.wf -= amt;
    log({ t: core.state().h, f: buyer, to: seller, a: core.r2(amt), k: 'purchase', m: key });
    return true;
  };
  /* move book value between two asset keys of one account (goods in transit -> stock) */
  L.moveAsset = function (id, from, to, amt) {
    const a = st.a[id]; if (!a || a.as[from] == null) return 0;
    amt = Math.min(core.num(amt), a.as[from]); if (amt <= 0) return 0;
    a.as[from] -= amt; a.as[to] = (a.as[to] || 0) + amt;
    if (a.as[from] <= 1e-9) delete a.as[from];
    return amt;
  };
  /* use up part of an asset (inventory sold, machine wear): its book value becomes an expense */
  L.consume = function (id, key, amt, kind) {
    const a = st.a[id]; if (!a || a.as[key] == null) return 0;
    amt = Math.min(core.num(amt), a.as[key]);
    if (amt <= 0) return 0;
    a.as[key] -= amt; exp(a, amt);
    if (a.as[key] <= 1e-9 && key.indexOf('stake:') !== 0) delete a.as[key];
    return amt;
  };
  L.revalue = function (id, key, v) {
    const a = st.a[id]; if (!a || a.as[key] == null) return false;
    v = Math.max(0, core.num(v));
    a.rv += v - a.as[key]; a.as[key] = v;
    return true;
  };

  /* ---------- loans (lender: world, the banks of the game) ---------- */
  L.loan = function (id, amt, days, rate) {
    const a = st.a[id]; if (!a || a.bk || !(amt > 0)) return null;
    const sh = L.sheet(id);
    if ((sh.liabilities + amt) / Math.max(1, sh.assets + amt) > T().maxDebtToAssets) return null;
    days = core.clamp(Math.round(core.num(days, 365)), T().loanMinDays, T().loanMaxDays);
    const ln = { id: core.uid('ln'), p: amt, r: rate > 0 ? rate : T().loanRateYear, due: core.day() + days, miss: 0, def: 0 };
    a.ln.push(ln);
    cash(a, amt); st.wf += amt;
    log({ t: core.state().h, f: W, to: id, a: core.r2(amt), k: 'loan', m: ln.id });
    core.emit('LOAN_TAKEN', { owner: id, loan: ln.id }, null, { amt: amt, days: days, rate: ln.r });
    return ln;
  };
  L.repay = function (id, loanId, amt) {
    const a = st.a[id]; if (!a) return 0;
    const ln = a.ln.find(x => x.id === loanId); if (!ln) return 0;
    amt = Math.min(core.num(amt, ln.p), ln.p, Math.max(0, a.c));
    if (amt <= 0) return 0;
    ln.p -= amt; cash(a, -amt); st.wf -= amt;
    log({ t: core.state().h, f: id, to: W, a: core.r2(amt), k: 'repay', m: ln.id });
    if (ln.p <= 1e-6) { a.ln.splice(a.ln.indexOf(ln), 1); ln.miss = 0; }
    return amt;
  };
  function loansDay(a, days) {
    const today = core.day();
    for (let i = a.ln.length - 1; i >= 0; i--) {
      const ln = a.ln[i];
      const due = ln.p * ln.r * days / 365;
      if (due > 0) {
        if (a.c >= due) { cash(a, -due); exp(a, due); st.wf -= due; }
        else { ln.p += due; exp(a, due); ln.miss += days; }   /* unpaid interest is added to the loan */
      }
      if (today >= ln.due && ln.p > 0) {
        const paid = L.repay(a.id, ln.id, ln.p);
        if (!paid || a.ln.indexOf(ln) >= 0) ln.miss += days;
      } else if (a.c >= due) ln.miss = Math.max(0, ln.miss - days);
      if (!ln.def && ln.miss >= T().defaultGraceDays) {
        ln.def = 1;
        core.emit('LOAN_DEFAULTED', { owner: a.id, loan: ln.id }, null, { owed: core.r2(ln.p) });
      }
    }
  }

  /* ---------- reports ---------- */
  function stakeBook(a) { let s = 0; for (const k in a.as) if (k.indexOf('stake:') === 0) s += a.as[k]; return s; }
  function window30(a) { let r = 0, e = 0, ci = 0, co = 0; a.d.forEach(b => { r += b[1]; e += b[2]; ci += b[3]; co += b[4]; }); return { r: r, e: e, ci: ci, co: co, n: a.d.length ? Math.max(1, core.day() - a.d[0][0] + 1) : 1 }; }
  L.sheet = function (id) {
    const a = st.a[id]; if (!a) return null;
    let assets = a.c > 0 ? a.c : 0, liab = a.c < 0 ? -a.c : 0;
    for (const k in a.as) assets += a.as[k];
    a.ln.forEach(l => { liab += l.p; });
    const w = window30(a), span = T().cashFlowWindowDays;
    return {
      cash: a.c, assets: assets, liabilities: liab, equity: assets - liab,
      revenue: a.R, expenses: a.E, profit: a.R - a.E,
      revenue30: w.r, expenses30: w.e, profit30: w.r - w.e, cashFlow30: w.ci - w.co,
      annualProfit: (w.r - w.e) * 365 / Math.min(span, w.n), annualRevenue: w.r * 365 / Math.min(span, w.n),
      taxable: a.pr, loans: a.ln.length, bankrupt: a.bk
    };
  };
  L.valuation = function (id, depth) {
    const a = st.a[id]; if (!a) return 0;
    const s = L.sheet(id);
    const own = s.equity - stakeBook(a) + stakesValue(a, (depth || 0) + 1);
    /* buyers trust a profit record only as it gets longer: full earnings multiple after valuationRampDays */
    const age = a.t0 == null ? 1e9 : (core.state().h - a.t0) / 24, conf = core.clamp(age / T().valuationRampDays, 0, 1);
    return Math.max(0, Math.max(own, 0) + Math.max(0, s.annualProfit) * T().valuationPE * conf);
  };
  function stakesValue(a, depth) {
    if (depth > 4) return stakeBook(a);
    let v = 0;
    for (const k in a.as) if (k.indexOf('stake:') === 0) { const co = k.slice(6), c = st.a[co]; v += c && c.sh[a.id] ? c.sh[a.id] * L.valuation(co, depth) : a.as[k]; }
    return v;
  }
  /* the wealth metric of the game: cash + assets - debts, with company stakes at market valuation */
  L.netWorth = function (id) {
    const a = st.a[id]; if (!a) return 0;
    const s = L.sheet(id);
    return s.equity - stakeBook(a) + stakesValue(a, 1);
  };
  L.goal = id => { const nw = L.netWorth(id || 'P'); return { netWorth: nw, goal: BW.TUNE.wealth.goal, pct: core.clamp(nw / BW.TUNE.wealth.goal, 0, 1) }; };
  L.tx = (id, n) => st.tx.filter(t => !id || t.f === id || t.to === id).slice(-(n || 20)).reverse();

  /* ---------- bankruptcy ---------- */
  /* assets are sold at a haircut, loans are paid pro rata, the rest is written off. The owner may start again. */
  L.bankrupt = function (id, cause) {
    const a = st.a[id]; if (!a || a.bk) return false;
    const cut = 1 - T().liquidationHaircut;
    Object.keys(a.as).forEach(k => { if (k.indexOf('stake:') === 0) return; L.sellAsset(id, k, a.as[k] * cut); });
    let owed = 0; a.ln.forEach(l => { owed += l.p; });
    const pay = Math.max(0, Math.min(a.c, owed));
    a.ln.slice().forEach(l => {
      const part = owed > 0 ? pay * l.p / owed : 0;
      if (part > 0) { cash(a, -part); st.wf -= part; l.p -= part; }
      if (l.p > 0) rev(a, l.p);    /* written off debt is a book gain, the lender loses it */
    });
    a.ln = [];
    a.bk = 1; a.neg = 0;
    core.emit('BUSINESS_BANKRUPTCY', { owner: id }, cause || null, { owed: core.r2(owed), recovered: core.r2(pay) });
    return true;
  };
  /* forget a dead account (closed company): its cash leaves to the world, owners write off their stake */
  L.remove = function (id) {
    const a = st.a[id]; if (!a) return false;
    for (const o in a.sh) { const oa = st.a[o], k = 'stake:' + id; if (oa && oa.as[k] != null) { if (oa.as[k] > 0) exp(oa, oa.as[k]); delete oa.as[k]; } }
    st.wf -= a.c;
    delete st.a[id];
    return true;
  };
  L.restart = function (id) { const a = st.a[id]; if (!a) return false; a.bk = 0; a.neg = 0; return true; };

  /* ---------- clock ---------- */
  core.register('day', 'ledger', function (days) {
    for (const id in st.a) {
      const a = st.a[id];
      if (a.bk || a.k === 'player') continue;   /* the player has the game's own loans, tax and bankruptcy (bank.js, econ.js) */
      if (a.ln.length) loansDay(a, days);
      const eq = L.sheet(id).equity;
      a.neg = eq < 0 ? a.neg + days : 0;
      const def = a.ln.some(l => l.def);
      if (a.neg >= T().bankruptNegEquityDays || (def && eq < 0)) L.bankrupt(id, def ? 'LOAN_DEFAULTED' : 'NEGATIVE_EQUITY');
    }
  }, 20);
  core.register('month', 'tax', function () {
    for (const id in st.a) {
      const a = st.a[id];
      if (a.k === 'player') { a.pr = 0; continue; }
      if (a.bk || a.pr <= 0) { a.pr = Math.min(a.pr, 0); continue; }
      const tax = a.pr * T().taxRate;
      if (a.c >= tax) L.post({ from: id, to: W, amt: tax, kind: 'tax', memo: 'income tax' });
      else {   /* tax it can not pay becomes a debt to the government */
        exp(a, tax);
        a.ln.push({ id: core.uid('tx'), p: tax, r: T().loanRateYear * 1.5, due: core.day() + 90, miss: 0, def: 0 });
      }
      a.pr = 0;
    }
  }, 25);   /* tax period = one sim month (TUNE.tick.monthDays) */

  /* ---------- self check (tests and debug) ---------- */
  L.check = function () {
    const bad = [];
    let sum = 0;
    for (const id in st.a) {
      const a = st.a[id], s = L.sheet(id);
      sum += a.c;
      const books = a.ct + a.R - a.E + a.rv - a.dv;
      if (Math.abs(s.equity - books) > 1e-6 * Math.max(1, Math.abs(books))) bad.push(id + ' equity ' + s.equity + ' != ' + books);
      if (!isFinite(a.c)) bad.push(id + ' cash not finite');
    }
    if (Math.abs(sum - st.wf) > 1e-6 * Math.max(1, Math.abs(sum))) bad.push('cash ' + sum + ' != world flow ' + st.wf);
    return { ok: !bad.length, bad: bad };
  };
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
