/* Business World - Real Estate simulation (levels 5-7). One turn = one month.
   Pure model (init/step/outcome) plus UI (mount). */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, clamp = BW.clamp, ui = BW.ui, uday = BW.uday;

  /* y = monthly rent as a share of price, ap = yearly appreciation, turn = monthly move-out chance, def = monthly non-payment chance */
  const HOODS = [
    { id: 'lake', name: 'Lakeshore', tier: 'A', note: 'Expensive, safe, low rent for the price.', y: .0062, ap: .045, turn: .020, def: .004, lo: 150000, hi: 230000, st: ['Lakeview Dr', 'Harbor Ln', 'Willow Ct'] },
    { id: 'mid', name: 'Midtown', tier: 'B', note: 'Solid middle-class area.', y: .0085, ap: .035, turn: .028, def: .008, lo: 100000, hi: 160000, st: ['Elm St', 'Park Ave', 'Station Rd'] },
    { id: 'east', name: 'Eastside', tier: 'C', note: 'Cheap, high rent for the price, more problems.', y: .0115, ap: .02, turn: .04, def: .02, lo: 60000, hi: 105000, st: ['Mill St', 'Foundry Rd', 'Canal St'] },
    { id: 'col', name: 'College Row', tier: 'B', note: 'Student rentals: good rent, constant turnover.', y: .0102, ap: .03, turn: .06, def: .012, lo: 80000, hi: 130000, st: ['Campus Way', 'Scholar St', 'Library Ln'] }
  ];
  const TYPES = [['Condo', .85], ['House', 1], ['Duplex', 1.3]];
  const SCALE = { 11: 1, 12: 1, 13: 1.5 };
  const cfg = s => BW.LEVELS[s.lvl - 1].sim;
  const hood = id => HOODS.find(x => x.id === id);
  const vf = c => .70 + .004 * c, rf = c => .76 + .0032 * c;
  const value = p => p.base * vf(p.cond), mRent = p => p.rentB * rf(p.cond);
  const pay = (P, rate) => { const i = rate / 12; return P * i / (1 - Math.pow(1 + i, -360)); };
  const taxOf = (s, v) => v * .012 / 12 * s.taxm, insOf = v => v * .0045 / 12;
  const rehabCost = p => Math.max(0, 90 - p.cond) * p.base * .003;
  function netWorth(s) { let v = s.cash; for (const p of s.props) v += value(p) - (p.loan ? p.loan.bal : 0); return v; }
  function cashflow(s) { const a = s.hist.slice(-12); if (!a.length) return 0; let t = 0; for (const x of a) t += x.net; return t / a.length; }
  function debtPay(s) { let t = 0; for (const p of s.props) if (p.loan) t += p.loan.pmt; return t; }

  function mkListing(s, r, distressed) {
    const H = r.pick(HOODS), T = r.pick(TYPES), k = s.mk;
    const fair = Math.round(r.range(H.lo, H.hi) * T[1] * SCALE[s.lvl] / 1000) * 1000;
    const cond = Math.round(r.chance(.32) ? r.range(34, 55) : r.range(58, 92));
    const l = { id: ++s.uid, name: r.int(2, 98) + ' ' + r.pick(H.st), hood: H.id, type: T[0], cond: cond, base: fair * k.px, rentB: fair * H.y * k.rx * r.range(.84, 1.2), dist: !!distressed };
    l.ask = Math.round(value(l) * r.range(.96, 1.07) * (cond < 56 ? .93 : 1) * (distressed ? .82 : 1) / 500) * 500;
    l.sellerRent = Math.round(mRent(l) * r.range(1, 1.13) / 5) * 5;
    return l;
  }
  function refreshListings(s, r) {
    s.listings = [];
    for (let i = 0; i < 5; i++) s.listings.push(mkListing(s, r, s.mk.phase === 'bust' && i < 2));
  }

  function init(L, seed, save) {
    const c = L.sim, r = new BW.RNG(seed);
    const s = { t: 'estate', lvl: L.id, month: 0, months: c.months, cash: c.cash, start: c.cash, props: [], listings: [], uid: 0, taxm: 1,
      mk: { rate: c.scen === 'cycle' ? .052 : .065, px: 1, rx: 1, pg: 0, pm: 1, rg: .03, dm: 1, fm: 1, credit: 1, phase: 'steady', t1: c.scen === 'cycle' ? r.int(24, 34) : r.int(12, 22), ph: [1] },
      hist: [], notes: [], used: [], pend: null, neg: 0, good: 0, bad: 0, tipAt: 0, rs: 0 };
    if (c.scen === 'cycle') s.mk.phase = 'boom';
    refreshListings(s, r);
    s.rs = r.s;
    if (BW.mapfx) BW.mapfx.start(s, save);
    return s;
  }

  /* Level 13 tuning (see CODEMAP): how hard the bust bites. bustPg = yearly price change in a bust, bustRate = monthly rate rise, rateCap = highest rate, armMargin = what an adjustable loan adds to the market rate when it resets, negLimit = months without cash before the bank steps in. */
  const TUNE = BW.estTune = { bustPg: -.2, bustRate: .004, rateCap: .095, armMargin: .03, negLimit: 3 };
  function marketStep(s, r) {
    const k = s.mk, sc = cfg(s).scen, m = s.month;
    if (sc === 'steady') k.rate = clamp(k.rate + r.gauss() * .0006, .058, .072);
    else if (sc === 'bump') { k.rate = m >= k.t1 && m < k.t1 + 6 ? k.rate + .002 : clamp(k.rate + r.gauss() * .0005, .055, .085); k.fm = m >= k.t1 && m < k.t1 + 8 ? .8 : 1; }
    else if (m < k.t1) { k.phase = 'boom'; k.pg = .07; k.pm = 1; k.rg = .03; k.credit = 1; k.dm = 1; k.fm = 1.1; k.rate = Math.max(.042, k.rate - .0002); }
    else if (m < k.t1 + 16) { k.phase = 'bust'; k.pg = TUNE.bustPg; k.pm = 0; k.rg = -.05; k.credit = 0; k.dm = 2.2; k.fm = .6; k.rate = Math.min(TUNE.rateCap, k.rate + TUNE.bustRate); }
    else { k.phase = 'recovery'; k.pg = .03; k.pm = 1; k.rg = .03; k.credit = 1; k.dm = 1.2; k.fm = .9; k.rate = Math.max(.06, k.rate - .001); }
    k.px *= 1 + (.032 * k.pm + k.pg) / 12;
    k.rx *= 1 + k.rg / 12;
    k.ph.push(k.px);
  }

  function step(s) {
    const r = new BW.RNG(s.rs), k = s.mk, notes = [];
    s.month++;
    marketStep(s, r);
    let inc = 0, exp = 0, debt = 0;
    const over = s.props.filter(p => !p.mgr).length > 2;
    for (const p of s.props) {
      const H = hood(p.hood);
      p.base *= 1 + (H.ap * k.pm + k.pg) / 12 + r.gauss() * .003;
      p.rentB *= 1 + k.rg / 12;
      p.cond = Math.max(20, p.cond - .12);
      const mr = mRent(p);
      if (p.reno > 0) { p.reno--; if (!p.reno) { p.cond = 90; notes.push([p.name + ': renovation finished. Ready to rent.', 'g']); } }
      else if (p.occ) {
        p.ten++;
        if (p.late > 0 || r.chance(H.def * (p.screen ? .3 : 1) * k.dm * (1.4 - p.tq))) {
          p.late++;
          if (p.late >= 3) { const cst = r.int(1500, 3500); exp += cst; p.occ = false; p.late = 0; p.vac = 0; p.cond -= 6; notes.push([p.name + ': tenant evicted after 3 unpaid months. Legal and repair costs ' + F.usd(cst) + '.', 'r']); }
          else notes.push([p.name + ': rent not paid this month.', 'r']);
        } else inc += p.rent;
        if (p.occ && p.ten % 12 === 0) p.rent = Math.round(mRent(p) * p.af / 5) * 5;
        if (p.occ && !p.late && r.chance(H.turn * Math.pow(Math.max(.8, p.rent / mr), 4) * (p.mgr ? .85 : 1) * (over ? 1.3 : 1) * (1.3 - p.cond / 200))) {
          const t = Math.round(p.rent * .5 + 400); exp += t; p.occ = false; p.vac = 0;
          notes.push([p.name + ': tenant moved out. Cleaning and re-letting cost ' + F.usd(t) + '.', 'y']);
        }
      } else {
        p.vac++;
        const ask = Math.round(mr * p.af / 5) * 5;
        const pf = .72 * Math.pow(mr / ask, 5) * (.5 + p.cond / 180) * k.fm * (over ? .7 : 1) * (p.screen ? .85 : 1) * (BW.mapfx ? BW.mapfx.conv(s) : 1);
        if (r.chance(clamp(pf, 0, .95))) {
          p.occ = true; p.late = 0; p.ten = 0; p.rent = ask; p.tq = p.screen ? r.range(.6, 1) : r.range(.1, 1);
          if (p.mgr) exp += ask * .5;
          notes.push([p.name + ': new tenant signed at ' + F.usd(ask) + ' a month.', 'g']);
        }
      }
      const v = value(p);
      exp += taxOf(s, v) + insOf(v) + (p.mgr && p.occ ? p.rent * .09 : 0);
      if (r.chance(.17 * (1.5 - p.cond / 100))) { const m = v * r.range(.001, .006); exp += m; if (m > v * .004) notes.push([p.name + ': repair bill ' + F.usd(m) + '.', 'y']); }
      if (p.loan) {
        const ln = p.loan;
        if (ln.arm && s.month >= ln.reset) {
          const old = ln.pmt; ln.rate = k.rate + TUNE.armMargin; ln.reset = s.month + 12;
          const i = ln.rate / 12, n = Math.max(12, 360 - ln.n); ln.pmt = ln.bal * i / (1 - Math.pow(1 + i, -n));
          notes.push([p.name + ': adjustable loan reset to ' + F.pct(ln.rate) + '. Payment ' + F.usd(old) + ' -> ' + F.usd(ln.pmt) + '.', ln.pmt > old ? 'r' : 'g']);
        }
        ln.bal = Math.max(0, ln.bal - (ln.pmt - ln.bal * ln.rate / 12)); ln.n++;
        debt += ln.pmt;
      }
    }
    const net = inc - exp - debt;
    s.cash += net;
    s.neg = s.cash < 0 ? s.neg + 1 : 0;
    if (s.cash < 0) notes.push(['You could not pay all your bills this month. Three months like this and the bank takes your properties.', 'r']);
    if (k.phase !== s.lastPhase && cfg(s).scen === 'cycle') {
      if (k.phase === 'bust') notes.push(['Banks stop lending. Buyers vanish. Prices in Phoenix begin to fall.', 'r']);
      if (k.phase === 'recovery') notes.push(['Lending restarts and prices stop falling.', 'g']);
      s.lastPhase = k.phase;
    }
    s.hist.push({ net: net, inc: inc, exp: exp, debt: debt, nw: netWorth(s) });
    if (s.month % 3 === 0) { refreshListings(s, r); notes.push(['New properties are on the market.', '']); }
    s.notes = notes;
    if (s.month < s.months) BW.events.roll(s, r, EVENTS, cfg(s).evp);
    s.rs = r.s;
  }

  function outcome(s) {
    const g = cfg(s).goal;
    if (s.neg >= TUNE.negLimit) return { win: false, cause: 'cash', summary: 'Three months in a row without the cash to pay your bills. The bank has taken your properties.' };
    if (s.month < s.months) return null;
    const nw = netWorth(s), cf = cashflow(s), n = s.props.length;
    if (nw >= g.nw && cf >= g.cf && n >= g.units) return { win: true, score: nw >= g.nw * 1.1 ? 1 : .6, summary: 'Net worth ' + F.usd(nw) + ', cash flow ' + F.usd(cf) + ' a month, ' + n + ' propert' + (n === 1 ? 'y' : 'ies') + '.' };
    return { win: false, cause: n < g.units ? 'units' : cf < g.cf ? 'cf' : 'nw',
      summary: 'Time is up. Net worth ' + F.usd(nw) + ' (goal ' + F.usd(g.nw) + ')' + (g.cf > 0 ? ', cash flow ' + F.usd(cf) + ' a month (goal ' + F.usd(g.cf) + ')' : '') + (g.units > 1 ? ', ' + n + ' properties (goal ' + g.units + ')' : '') + '.' };
  }

  /* ---------- deals ---------- */
  function loanOptions(s) {
    const k = s.mk, c = cfg(s), o = [{ k: 'cash', l: 'All cash', down: 1 }];
    if (k.credit) {
      o.push({ k: 'f30', l: 'Fixed rate, 30% down', down: .3 }, { k: 'f25', l: 'Fixed rate, 25% down', down: .25 }, { k: 'f20', l: 'Fixed rate, 20% down', down: .2 });
      if (c.arm) o.push({ k: 'a20', l: 'Adjustable rate, 20% down', down: .2, arm: 1 });
      if (k.phase === 'boom') o.push({ k: 'a10', l: 'Boom special: adjustable, 10% down, no questions', down: .1, arm: 1, easy: 1 });
    } else o.push({ k: 'f35', l: 'Fixed rate, 35% down (banks are nervous)', down: .35 });
    return o;
  }
  const loanRate = (s, o) => o.arm ? s.mk.rate - .009 : s.mk.rate + .006;
  function quote(s, l, price, o, rehab) {
    const down = price * o.down, close = price * .03, reh = rehab ? rehabCost(l) : 0, loan = price - down;
    const rate = loanRate(s, o), pmt = loan > 0 ? pay(loan, rate) : 0, v = value(l);
    const tax = taxOf(s, v), ins = insOf(v);
    const q = { down: down, close: close, rehab: reh, loan: loan, rate: rate, pmt: pmt, tax: tax, ins: ins, cashIn: down + close + reh, ok: true, why: '' };
    if (q.cashIn > s.cash) { q.ok = false; q.why = 'You need ' + F.usd(q.cashIn) + ' in cash and have ' + F.usd(s.cash) + '.'; }
    else if (loan > 0 && !o.easy) {
      if ((l.sellerRent * .75 - tax - ins) / pmt < 1.05) { q.ok = false; q.why = 'The bank says no: the rent does not cover the payment with enough room (their DSCR test). Try a bigger down payment.'; }
      else if (s.cash - q.cashIn < pmt * 3) { q.ok = false; q.why = 'The bank says no: after closing you would have less than 3 payments in reserve.'; }
    }
    return q;
  }
  function buy(s, l, price, o, rehab) {
    const q = quote(s, l, price, o, rehab);
    s.cash -= q.cashIn;
    const p = { id: l.id, name: l.name, hood: l.hood, type: l.type, base: l.base, cond: l.cond, rentB: l.rentB, rent: 0, af: 1, occ: false, vac: 0, late: 0, ten: 0, tq: .7, mgr: false, screen: true,
      reno: rehab ? 2 : 0, paid: price, cashIn: q.cashIn, loan: q.loan > 0 ? { bal: q.loan, rate: q.rate, pmt: q.pmt, arm: !!o.arm, reset: s.month + 24, n: 0 } : null };
    s.props.push(p);
    s.listings = s.listings.filter(x => x.id !== l.id);
    return p;
  }
  function sell(s, p) {
    const net = value(p) * .93 * (s.mk.phase === 'bust' ? .9 : 1) - (p.loan ? p.loan.bal : 0);
    s.cash += net; s.props = s.props.filter(x => x !== p);
    return net;
  }
  function refiQuote(s, p) {
    const v = value(p), loan = v * .75, rate = s.mk.rate + .006, pmt = pay(loan, rate), old = p.loan ? p.loan.bal : 0, fee = loan * .02;
    const q = { loan: loan, rate: rate, pmt: pmt, out: loan - old - fee, fee: fee, ok: true, why: '' };
    if (!s.mk.credit) { q.ok = false; q.why = 'Banks are not refinancing anything right now.'; }
    else if (!p.occ) { q.ok = false; q.why = 'The bank wants a paying tenant in place first.'; }
    else if (q.out <= 0) { q.ok = false; q.why = 'You already owe about as much as the bank would lend.'; }
    else if ((p.rent * .75 - taxOf(s, v) - insOf(v)) / pmt < 1.05) { q.ok = false; q.why = 'The rent does not cover the new payment with enough room.'; }
    return q;
  }

  /* ---------- events ---------- */
  const anyProp = s => s.props.length > 0, pickProp = (s, r) => ({ i: r.int(0, s.props.length - 1) });
  const occProp = s => s.props.some(p => p.occ && !p.late);
  const EVENTS = [
    { id: 'contractor', sk: 'human', who: ['Rick Malloy', 'Contractor', 'sly'], cond: s => s.props.length > 0 && s.cash > 6500, title: 'A contractor with a great price',
      roll: (s, r) => ({ i: r.int(0, s.props.length - 1) }),
      text: (s, p) => '<p>"New kitchen and floors at <b>' + s.props[p.i].name + '</b> for $6,000, about 30% under anyone else. I just need all of it in cash upfront for materials. I can start Monday if you decide now."</p>',
      opts: [
        { l: 'Pay the $6,000 in cash and book Monday', good: 0, f: (s, p, r) => { s.cash -= 6000; if (r.chance(.55)) return 'Monday comes and Rick does not. His phone is disconnected. Paying everything upfront removes every reason for a stranger to come back.'; s.props[p.i].cond = Math.min(92, s.props[p.i].cond + 4); return 'He does half the job badly and disappears. You have no contract and nothing to hold over him.'; } },
        { l: 'Offer $7,800 with a written contract: 10% deposit, the rest as each stage is finished', good: 1, f: (s, p) => { s.cash -= 7800; const q = s.props[p.i]; q.cond = Math.min(92, q.cond + 12); return 'Rick declines. A licensed contractor accepts the same terms and does solid work. You paid more and got something worth far more: the power to withhold payment.'; } },
        { l: 'Say no thanks', good: .5, f: () => 'Safe. The property still needs the work, and now you know which terms to insist on.' }] },
    { id: 'charmer', sk: 'psych', who: ['Derek Lane', 'Rental applicant', 'happy'], cond: s => s.props.some(p => !p.occ && !p.reno), title: 'The perfect tenant',
      roll: (s, r) => ({ i: r.pick(s.props.map((p, i) => !p.occ && !p.reno ? i : -1).filter(i => i >= 0)) }),
      text: (s, p) => { const q = s.props[p.i], rent = Math.round(mRent(q) * q.af / 5) * 5; return '<p>Derek is charming, well dressed and wants <b>' + q.name + '</b> today. "I will pay six months upfront in cash, ' + F.usd(rent * 6) + ', if we skip the paperwork and background check. I had identity theft once and the reports are a mess. I need to move in tomorrow."</p>'; },
      opts: [
        { l: 'Take the cash. Six months paid in advance cannot go wrong', good: 0, f: (s, p, r) => { const q = s.props[p.i], rent = Math.round(mRent(q) * q.af / 5) * 5, dmg = r.int(9, 15) * 1000; s.cash += rent * 6 - dmg; q.cond = Math.max(25, q.cond - 22); q.occ = false; q.vac = 0; return 'Derek ran an illegal business from the house. After the police visit, cleanup, repairs and legal costs came to ' + F.usd(dmg) + ', far more than he paid. A reason to skip the check is the reason to do the check.'; } },
        { l: 'Tell him the check applies to everyone, with no exceptions', good: 1, f: () => 'Derek remembers another appointment and is never seen again. Charm, cash and hurry, all aimed at one thing: getting you to skip your own rule.' },
        { l: 'Skip the check but take a double deposit', good: 0, f: (s, p) => { const q = s.props[p.i]; s.cash += mRent(q) * 2 - 11000; q.cond = Math.max(25, q.cond - 22); return 'A double deposit covered a fraction of the damage. Money upfront does not tell you who a person is.'; } }] },
    { id: 'asis', sk: 'sales', who: ['Gloria Pratt', 'Seller', 'sly'], cond: s => s.cash > 12000, title: 'An off-market bargain',
      text: () => '<p>"My late aunt\'s house. I will let it go 20% under market value, but only to someone who signs today with a $5,000 deposit and no inspection. Two other buyers are coming at four o\'clock."</p>',
      opts: [
        { l: 'Sign and pay the $5,000 deposit before the others arrive', good: 0, f: s => { s.cash -= 5000; return 'Your own surveyor later finds a cracked foundation: $40,000 to repair. You walk away and the deposit is gone. The discount, the deadline and the "other buyers" existed to stop you from looking.'; } },
        { l: 'Agree on the price, but only after a $450 inspection', good: 1, f: s => { s.cash -= 450; return 'The inspector finds a cracked foundation in ten minutes. $450 saved you from a $40,000 problem. When a seller forbids looking, look harder.'; } },
        { l: 'Walk away', good: .5, f: () => 'No loss. Remember the pattern though: a real bargain survives an inspection.' }] },
    { id: 'seminar', sk: 'psych', who: ['Chase Sterling', 'Real estate "mentor"', 'happy'], cond: s => s.cash > 6000, title: 'The weekend seminar',
      text: () => '<p>A free evening talk ends with an offer. "My No Money Down Secrets weekend is normally $9,997. Tonight only: <b>$4,997</b>. Look at these checks from my students! Only three seats left at this price." People around you are hurrying to the back of the room.</p>',
      opts: [
        { l: 'Buy a seat before they are gone', good: 0, f: s => { s.cash -= 4997; return 'The weekend is three days of stories and an offer for the $25,000 "inner circle". A crowd rushing, a deadline and a crossed-out price are sales techniques, not evidence.'; } },
        { l: 'Go home and look up how he actually makes his money', good: 1, f: () => 'Public records show almost no property in his name. His income is seminars. You already know more from doing real deals than the weekend would teach.' },
        { l: 'Ask to pay the $4,997 price next week, after thinking it over', good: 1, f: () => '"The price is only for tonight." Then the answer is no. An offer that cannot survive one night of thought was never about your benefit.' }] },
    { id: 'roof', sk: 'fin', story: 'ggp', cond: anyProp, title: 'The roof is leaking',
      roll: (s, r) => { const o = pickProp(s, r); o.c = Math.round(value(s.props[o.i]) * r.range(.028, .045) / 100) * 100; return o; },
      text: (s, p) => '<p>Water is coming through the ceiling at <b>' + s.props[p.i].name + '</b>. A proper roof repair costs <b>' + F.usd(p.c) + '</b>. You have ' + F.usd(s.cash) + ' in cash.</p>',
      opts: [
        { l: (s, p) => 'Pay for the proper repair (' + F.usd(p.c) + ')', good: (s) => s.cash >= 0 ? 1 : .5, f: (s, p) => { s.cash -= p.c; s.props[p.i].cond = Math.min(92, s.props[p.i].cond + 6); return s.cash >= 0 ? 'Fixed properly from your reserves. This is exactly what reserves are for.' : 'Fixed, but it emptied your account. A reserve would have made this a non-event.'; } },
        { l: (s, p) => 'Patch it cheaply (' + F.usd(p.c * .2) + ')', good: 0, f: (s, p, r) => { s.cash -= p.c * .2; s.props[p.i].cond -= 8; if (r.chance(.5)) { s.cash -= p.c * 1.3; return 'The patch fails in the next storm. Water damage brings the total to far more than the proper repair.'; } return 'The patch holds for now. The roof is still worn out and the property is worth less.'; } },
        { l: (s, p) => 'Put it on a credit card at 22% (' + F.usd(p.c * 1.15) + ' in the end)', good: .5, f: (s, p) => { s.cash -= p.c * 1.15; s.props[p.i].cond = Math.min(92, s.props[p.i].cond + 6); return 'Repaired, at 15% extra. Not having a reserve is expensive.'; } }] },
    { id: 'late', sk: 'human', who: ['Rosa Alvarez', 'Your tenant'], cond: occProp, title: 'A tenant in trouble',
      roll: (s, r) => { const idx = s.props.map((p, i) => p.occ && !p.late ? i : -1).filter(i => i >= 0); return { i: r.pick(idx) }; },
      text: (s, p) => '<p>Your tenant at <b>' + s.props[p.i].name + '</b> has lost a job. They ask to pay half rent for two months while they find work, then catch up.</p>',
      opts: [
        { l: 'Agree to a written payment plan', good: 1, f: (s, p, r) => { const q = s.props[p.i]; s.cash -= q.rent; if (r.chance(.75)) { q.tq = Math.min(1, q.tq + .2); s.cash += q.rent * .6; return 'They find work in six weeks and repay most of it. You kept a grateful, reliable tenant.'; } q.late = 1; return 'They could not catch up after all. You tried the cheaper option first, which was right, and now must act.'; } },
        { l: 'Refuse and start eviction', good: 0, f: (s, p) => { const q = s.props[p.i]; s.cash -= 2500; q.occ = false; q.vac = 0; q.late = 0; q.cond -= 4; return 'Legal fees of $2,500, an empty unit and weeks of lost rent. Far more than the two half-months they asked for.'; } },
        { l: 'Do not reply', good: 0, f: (s, p) => { s.props[p.i].late = 1; return 'Silence is not a plan. The rent simply stops arriving.'; } }] },
    { id: 'tax', sk: 'adapt', cond: anyProp, title: 'Property tax reassessment',
      text: () => '<p>The city has reassessed property values. Your property taxes rise by <b>18%</b> from now on.</p>',
      opts: [
        { l: 'Appeal with evidence of comparable properties ($300)', good: 1, f: (s, p, r) => { s.cash -= 300; if (r.chance(.55)) { s.taxm *= 1.07; return 'The appeal partly succeeds: the rise is cut to 7%.'; } s.taxm *= 1.18; return 'The appeal fails this time. It was still the right move at that cost.'; } },
        { l: 'Accept it', good: .5, f: s => { s.taxm *= 1.18; return 'The higher bill is now permanent. Taxes and insurance rise over time, which is why you never plan on today\'s costs lasting.'; } },
        { l: 'Pass it straight to tenants with an immediate 8% rent rise', good: 0, f: (s, p, r) => { s.taxm *= 1.18; for (const q of s.props) if (q.occ) { if (r.chance(.5)) { q.occ = false; q.vac = 0; } else q.rent = Math.round(q.rent * 1.08); } return 'Some tenants pay. Others move out, and an empty month costs more than the tax rise did.'; } }] },
    { id: 'appliance', sk: 'human', who: ['Sam Okafor', 'Your tenant'], cond: occProp, title: 'Tenant request',
      roll: (s, r) => { const idx = s.props.map((p, i) => p.occ && !p.late ? i : -1).filter(i => i >= 0); return { i: r.pick(idx) }; },
      text: (s, p) => '<p>The tenant at <b>' + s.props[p.i].name + '</b> says the heating barely works and asks you to replace it: <b>$1,400</b>.</p>',
      opts: [
        { l: 'Replace it this week ($1,400)', good: 1, f: (s, p) => { const q = s.props[p.i]; s.cash -= 1400; q.cond = Math.min(92, q.cond + 3); q.tq = Math.min(1, q.tq + .15); q.ten = 1; return 'A warm tenant renews. Keeping a good tenant is the cheapest thing a landlord can do.'; } },
        { l: 'Tell them it works well enough', good: 0, f: (s, p, r) => { const q = s.props[p.i]; if (r.chance(.55)) { q.occ = false; q.vac = 0; s.cash -= 1400 + q.rent * .5; return 'They move out. You replace the heating anyway to re-let it, and pay turnover costs on top.'; } q.tq = Math.max(.1, q.tq - .3); return 'They stay, resentfully. Expect them to leave at the first opportunity.'; } }] },
    { id: 'inspect', sk: 'fail', cond: anyProp, title: 'City inspection',
      roll: (s, r) => { const o = pickProp(s, r); o.c = r.int(18, 38) * 100; return o; },
      text: (s, p) => '<p>A city inspector finds unsafe wiring at <b>' + s.props[p.i].name + '</b>. Fixing it costs <b>' + F.usd(p.c) + '</b>.</p>',
      opts: [
        { l: 'Fix it now', good: 1, f: (s, p) => { s.cash -= p.c; return 'Done, and documented. Safety problems only get more expensive.'; } },
        { l: 'Delay and hope they do not come back', good: 0, f: (s, p) => { s.cash -= 800 + p.c * 1.2; return 'They came back. An $800 fine, then the repair at a rush price.'; } }] },
    { id: 'offer', sk: 'psych', who: ['Greg Thornton', 'Out-of-town investor', 'sly'], cond: anyProp, title: 'An investor wants your property',
      roll: pickProp,
      text: (s, p) => '<p>An out-of-town investor offers <b>' + F.usd(value(s.props[p.i]) * 1.1) + '</b> in cash for <b>' + s.props[p.i].name + '</b>, 10% above what it is worth today. "Prices are flying," he says.</p>',
      opts: [
        { l: 'Sell to him', good: s => s.mk.phase === 'boom' ? 1 : .5, f: (s, p) => { const q = s.props[p.i], net = value(q) * 1.1 * .97 - (q.loan ? q.loan.bal : 0); s.cash += net; s.props.splice(p.i, 1); return 'Sold. You walk away with ' + F.usd(net) + ' after costs. When someone offers more than something is worth, it is worth listening.'; } },
        { l: 'Keep it', good: s => s.mk.phase === 'boom' ? .5 : 1, f: () => 'You keep your income. Whether that was right depends on what the property earns, not on his excitement.' }] },
    { id: 'easy', sk: 'psych', who: ['Blake Summers', 'Loan officer', 'sly'], story: 'crisis08', cond: s => s.mk.phase === 'boom' && s.month > 6, title: 'The banker\'s offer',
      text: s => '<p>A loan officer calls. "With your record I can lend you 100% on two new Phoenix condos. No money down, low starter rate. Prices rose 11% last year. You literally cannot lose."</p>',
      opts: [
        { l: 'Take both condos', good: 0, f: (s, p, r) => { for (let i = 0; i < 2; i++) { const l = mkListing(s, r), pr = Math.round(value(l) * 1.05), rate = s.mk.rate - .009; s.props.push({ id: l.id, name: l.name, hood: l.hood, type: 'Condo', base: l.base, cond: l.cond, rentB: l.rentB, rent: 0, af: 1, occ: false, vac: 0, late: 0, ten: 0, tq: .6, mgr: false, screen: true, reno: 0, paid: pr, cashIn: 0, loan: { bal: pr, rate: rate, pmt: pay(pr, rate), arm: true, reset: s.month + 24, n: 0 } }); } return 'You now own two more properties with none of your own money in them. Every payment depends on prices and rates staying exactly as they are.'; } },
        { l: 'Decline', good: 1, f: () => 'When a bank will lend to anyone for anything, the risk has not disappeared. It has been handed to the borrower.' }] }
  ];

  function advise(s) {
    if (s.month < s.tipAt) return;
    const dp = debtPay(s); let t = null;
    const vac = s.props.find(p => !p.occ && !p.reno && p.vac >= 3);
    if (!s.props.length && s.month >= 4) t = 'Cash in the bank earns you nothing. But a bad deal costs more than no deal. What would make one of these listings work?';
    else if (vac) t = vac.name + ' has been empty ' + vac.vac + ' months. What does an empty month cost you, compared with asking a little less?';
    else if (dp > 0 && s.cash < dp * 3) t = 'Your cash covers fewer than 3 months of loan payments. What happens if two tenants leave at once?';
    else if (s.props.filter(p => !p.mgr).length > 2) t = 'You are managing ' + s.props.filter(p => !p.mgr).length + ' properties yourself. Vacancies last longer when the landlord is stretched thin.';
    else if (s.mk.phase === 'boom' && s.props.some(p => p.loan && p.loan.arm) && s.month > 10) t = 'You hold adjustable loans. What would your payments be if rates rose three points?';
    else if (s.mk.phase === 'bust' && s.cash > 40000) t = 'Sellers are desperate and you have cash. This is what the cash was for.';
    if (t) { s.tipAt = s.month + 5; uday.tip(t, 'thinking'); }
  }

  /* ---------- UI ---------- */
  function mount(root, s, api, L) {
    const c = L.sim, g = c.goal, wrap = h('div', { class: 'sim' });
    let busy = false, stop = false;
    BW.put(root, wrap);
    const condLabel = x => x >= 80 ? 'Excellent' : x >= 65 ? 'Good' : x >= 50 ? 'Tired' : 'Needs work';
    const pill = (t, k) => h('span', { class: 'pill ' + (k || ''), text: t });

    function dealModal(l) {
      const opts = loanOptions(s); let offer = l.firm ? 1 : 1, fin = opts[Math.min(2, opts.length - 1)], rehab = false, vacP = 0, mntP = 0;
      const body = h('div', { class: 'col' });
      const m = ui.modal({ title: l.name + ' / ' + hood(l.hood).name, wide: true, body: body });
      function draw() {
        const price = Math.round(l.ask * offer), q = quote(s, l, price, fin, rehab);
        const rent = l.sellerRent, noi = rent * (1 - vacP / 100) - q.tax - q.ins - rent * mntP / 100, cf = noi - q.pmt;
        body.textContent = '';
        BW.put(body, 
          h('div', { class: 'row wrap' }, pill(l.type), pill('Area grade ' + hood(l.hood).tier, 'b'), pill('Condition: ' + condLabel(l.cond) + ' (' + Math.round(l.cond) + '/100)', l.cond < 56 ? 'r' : 'g'), l.dist ? pill('Distressed sale', 'y') : null),
          h('div', { class: 'muted small', text: hood(l.hood).note + ' The seller says it rents for ' + F.usd(rent) + ' a month.' }),
          h('div', { class: 'grid2' },
            h('div', { class: 'col' },
              h('div', null, h('div', { class: 'lbl', text: 'Your offer' }), ui.seg([{ v: 1, l: 'Asking ' + F.usd(l.ask) }, { v: .95, l: '5% under', dis: l.firm }, { v: .9, l: '10% under', dis: l.firm }], offer, v => { offer = v; draw(); })),
              h('div', null, h('div', { class: 'lbl', text: 'Financing' }), h('div', { class: 'col', style: { gap: '6px' } }, opts.map(o => h('button', { class: 'seg-b' + (o === fin ? ' on' : ''), type: 'button', onclick: () => { fin = o; draw(); } }, o.l + (o.down < 1 ? ' at ' + F.pct(loanRate(s, o)) : ''))))),
              l.cond < 80 ? h('div', { class: 'row between' }, h('span', { text: 'Renovate straight away (' + F.usd(rehabCost(l)) + ', 2 months)' }), ui.seg([{ v: false, l: 'No' }, { v: true, l: 'Yes' }], rehab, v => { rehab = v; draw(); })) : null),
            h('div', { class: 'col' },
              h('div', { class: 'lbl', text: 'Your assumptions (the seller assumed 0 and 0)' }),
              h('div', { class: 'slider-row' }, h('span', { text: 'Vacancy' }), h('input', { type: 'range', min: 0, max: 20, step: 1, value: vacP, onchange: e => { vacP = +e.target.value; draw(); } }), h('b', { text: vacP + '%' })),
              h('div', { class: 'slider-row' }, h('span', { text: 'Repairs + CapEx' }), h('input', { type: 'range', min: 0, max: 25, step: 1, value: mntP, onchange: e => { mntP = +e.target.value; draw(); } }), h('b', { text: mntP + '%' })),
              h('div', { class: 'report' },
                h('span', { text: 'Rent' }), h('span', { text: F.usd(rent) }), h('span', { text: 'Tax + insurance' }), h('span', { text: F.usd(-(q.tax + q.ins)) }),
                h('span', { text: 'Vacancy + repairs' }), h('span', { text: F.usd(-(rent * (vacP + mntP) / 100)) }), h('span', { class: 't', text: 'NOI per month' }), h('span', { class: 't', text: F.usd(noi) }),
                h('span', { text: 'Loan payment' }), h('span', { text: F.usd(-q.pmt) }), h('span', { class: 't', text: 'Cash flow per month' }), h('span', { class: 't ' + (cf < 0 ? 'down' : 'up'), text: F.usd(cf) })))),
          h('div', { class: 'kpis' },
            ui.kpi('Cash needed', F.usd(q.cashIn), q.cashIn > s.cash ? 'down' : '', 'you have ' + F.usd(s.cash)), ui.kpi('Rent / price', F.pct(rent / price, 2), rent / price >= .01 ? 'up' : ''),
            ui.kpi('Cap rate', F.pct(noi * 12 / price)), ui.kpi('Cash-on-cash', F.pct(cf * 12 / q.cashIn), cf < 0 ? 'down' : ''), ui.kpi('DSCR', q.pmt ? (noi / q.pmt).toFixed(2) : 'No loan', q.pmt && noi / q.pmt < 1.1 ? 'down' : '')),
          q.ok ? null : h('div', { class: 'pill r', text: q.why }),
          h('div', { class: 'row end' }, ui.btn('Walk away', () => m.close(), 'ghost'), (() => { const b = ui.btn('Make this offer', () => submit(price, q), 'primary'); b.disabled = !q.ok; return b; })()));
      }
      function submit(price) {
        const r = new BW.RNG(s.rs), ph = s.mk.phase;
        const pAcc = offer === 1 ? 1 : offer === .95 ? (ph === 'boom' ? .25 : ph === 'bust' ? .85 : .5) : (ph === 'boom' ? .05 : ph === 'bust' ? .6 : .18);
        const yes = r.chance(l.dist ? Math.min(1, pAcc + .2) : pAcc);
        s.rs = r.s;
        if (yes) { buy(s, l, price, fin, rehab); BW.sfx('coin'); ui.toast('Bought ' + l.name + ' for ' + F.usd(price), 'good'); m.close(); }
        else if (offer === .95) { l.firm = true; offer = 1; ui.toast('The seller refuses. Full price or nothing.', 'bad'); draw(); }
        else { s.listings = s.listings.filter(x => x.id !== l.id); ui.toast('The seller is insulted and sells to someone else.', 'bad'); m.close(); }
        api.save(); render();
      }
      draw();
    }

    function propCard(p) {
      const v = value(p), mr = mRent(p), eq = v - (p.loan ? p.loan.bal : 0);
      const st = p.reno ? pill('Renovating, ' + p.reno + ' mo', 'b') : p.occ ? (p.late ? pill('Rent unpaid', 'r') : pill('Rented ' + F.usd(p.rent), 'g')) : pill('Empty ' + p.vac + ' mo', 'r');
      const act = [];
      if (!p.occ && !p.reno) {
        act.push(h('div', { class: 'row between wrap' }, h('span', { class: 'small', text: 'Asking rent (area rate about ' + F.usd(mr) + ')' }),
          ui.seg([-8, -4, 0, 4, 8].map(x => ({ v: 1 + x / 100, l: (x > 0 ? '+' : '') + x + '%' })), p.af, x => { p.af = x; api.save(); render(); })));
        if (p.cond < 85) act.push(ui.btn('Renovate ' + F.usd(rehabCost(p)), () => { const cst = rehabCost(p); if (cst > s.cash) return ui.toast('Not enough cash.', 'bad'); s.cash -= cst; p.reno = 2; api.save(); render(); }, 'sm'));
      }
      return h('div', { class: 'prop' },
        h('div', { class: 'prop-h' }, h('div', null, h('b', { text: p.name }), h('div', { class: 'muted small', text: p.type + ' / ' + hood(p.hood).name + ' / ' + condLabel(p.cond) })), st),
        h('div', { class: 'mini' }, h('div', null, h('span', { text: 'Value' }), F.usd(v)), h('div', null, h('span', { text: 'Loan' }), p.loan ? F.usd(p.loan.bal) : 'None'), h('div', null, h('span', { text: 'Equity' }), F.usd(eq)),
          h('div', null, h('span', { text: 'Payment' }), p.loan ? F.usd(p.loan.pmt) + (p.loan.arm ? ' adj.' : '') : '-')),
        act,
        h('div', { class: 'row wrap' },
          ui.btn(p.mgr ? 'Manager: on (9%)' : 'Manager: off', () => { p.mgr = !p.mgr; api.save(); render(); }, 'sm'),
          ui.btn(p.screen ? 'Screening: careful' : 'Screening: none', () => { p.screen = !p.screen; api.save(); render(); }, 'sm'),
          ui.btn('Refinance', () => refiModal(p), 'sm'),
          ui.btn('Sell', async () => { const net = value(p) * .93 * (s.mk.phase === 'bust' ? .9 : 1) - (p.loan ? p.loan.bal : 0); if (await ui.confirm('Sell ' + p.name + '? After selling costs and repaying the loan you receive about ' + F.usd(net) + '.', 'Sell', true)) { sell(s, p); api.save(); render(); } }, 'sm')));
    }
    function refiModal(p) {
      const q = refiQuote(s, p);
      ui.modal({ title: 'Refinance ' + p.name, body: h('div', { class: 'col' },
        h('p', { class: 'prose', text: 'The bank values the property at ' + F.usd(value(p)) + ' and will lend 75% of that on a new fixed loan at ' + F.pct(q.rate) + '.' }),
        h('div', { class: 'kpis' }, ui.kpi('New loan', F.usd(q.loan)), ui.kpi('New payment', F.usd(q.pmt)), ui.kpi('Fees', F.usd(q.fee)), ui.kpi('Cash to you', F.usd(Math.max(0, q.out)), 'up')),
        q.ok ? null : h('div', { class: 'pill r', text: q.why })),
        buttons: [{ label: 'Cancel', cls: 'ghost' }].concat(q.ok ? [{ label: 'Refinance', cls: 'primary', fn: () => { s.cash += q.out; p.loan = { bal: q.loan, rate: q.rate, pmt: q.pmt, arm: false, reset: 0, n: 0 }; api.save(); render(); ui.toast('Refinanced. ' + F.usd(q.out) + ' back in your account.', 'good'); } }] : []) });
    }

    function render() {
      const nw = netWorth(s), cf = cashflow(s), k = s.mk, n = s.props.length;
      const yr = k.ph.length > 12 ? k.ph[k.ph.length - 1] / k.ph[k.ph.length - 13] - 1 : k.ph[k.ph.length - 1] / k.ph[0] - 1;
      const tick = (ok, t) => h('span', { class: 'pill ' + (ok ? 'g' : ''), text: t });
      const b1 = ui.btn('Next month', () => run(1), 'primary lg', 'arrow'), b6 = ui.btn('Run 6 months', () => run(6), 'lg');
      b1.disabled = b6.disabled = busy;
      wrap.textContent = '';
      BW.put(wrap, 
        h('div', { class: 'card goal' },
          h('div', null, h('div', { class: 'lbl', text: 'Month' }), h('div', { class: 'big', text: s.month + ' / ' + s.months })),
          h('div', { class: 'col', style: { gap: '6px' } }, h('div', { class: 'row wrap' }, tick(nw >= g.nw, 'Net worth ' + F.usd(nw) + ' / ' + F.usd(g.nw)), g.cf > 0 ? tick(cf >= g.cf, 'Cash flow ' + F.usd(cf) + ' / ' + F.usd(g.cf)) : null, g.units > 0 ? tick(n >= g.units, 'Properties ' + n + ' / ' + g.units) : null), ui.bar(nw / g.nw, 'g')),
          h('div', { style: { textAlign: 'right' } }, h('div', { class: 'lbl', text: 'Cash' }), h('div', { class: 'big ' + (s.cash < 0 ? 'down' : 'goldt'), text: F.usd(s.cash) }))),
        h('div', { class: 'kpis' }, ui.kpi('Mortgage rate', F.pct(k.rate + .006), '', 'fixed, today'), ui.kpi('Prices, last 12 mo', F.spct(yr), yr < 0 ? 'down' : 'up'), ui.kpi('Loan payments', F.usd(debtPay(s)), '', 'per month'),
          ui.kpi('Last month', s.hist.length ? F.usd(s.hist[s.hist.length - 1].net) : '-', s.hist.length && s.hist[s.hist.length - 1].net < 0 ? 'down' : ''), ui.kpi('Lending', k.credit ? 'Open' : 'Frozen', k.credit ? '' : 'down')),
        h('div', { class: 'sim-grid' },
          h('div', { class: 'col' },
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Your properties' })), n ? s.props.map(propCard) : h('p', { class: 'muted', text: 'You own nothing yet. Study the listings and analyze a deal.' })),
            s.notes.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'This month' })), h('div', { class: 'news' }, s.notes.map(x => h('div', { class: 'news-i ' + x[1], text: x[0] })))) : null),
          h('div', { class: 'col' },
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'For sale' }), h('span', { class: 'muted small', text: 'New listings every 3 months' })),
              s.listings.map(l => h('div', { class: 'prop' },
                h('div', { class: 'prop-h' }, h('div', null, h('b', { text: l.name }), h('div', { class: 'muted small', text: l.type + ' / ' + hood(l.hood).name + ' (grade ' + hood(l.hood).tier + ') / ' + condLabel(l.cond) })), h('b', { class: 'goldt', text: F.usd(l.ask) })),
                h('div', { class: 'row between' }, h('span', { class: 'small', text: 'Seller says rent: ' + F.usd(l.sellerRent) + (l.dist ? ' / distressed sale' : '') }), ui.btn('Analyze', () => dealModal(l), 'sm'))))),
            h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Net worth' })), ui.chart([{ data: [s.start].concat(s.hist.map(x => x.nw)), color: '#2fd08a', fill: 'rgba(47,208,138,.22)' }], { goal: g.nw })))),
        h('div', { class: 'runbar' }, b6, b1));
    }

    async function run(n) {
      if (busy) return; busy = true; uday.untip();
      for (let i = 0; i < n; i++) {
        step(s); api.save(); render();
        if (s.pend) { await BW.events.show(s, EVENTS, api); render(); }
        const out = outcome(s);
        if (out) { busy = false; return api.finish(out); }
        if (s.cash < 0 || stop) break;
        if (n > 1) await new Promise(r => setTimeout(r, 260));
      }
      busy = false; render(); advise(s); api.save();
    }

    render();
    if (s.pend) { busy = true; BW.events.show(s, EVENTS, api).then(() => { busy = false; const out = outcome(s); if (out) api.finish(out); else render(); }); }
    return () => { stop = true; uday.untip(); };
  }

  BW.sims.estate = { ratio: s => netWorth(s) / s.start, init: init, step: step, outcome: outcome, mount: mount, buy: buy, quote: quote, loanOptions: loanOptions, netWorth: netWorth, cashflow: cashflow, value: value, mRent: mRent, refiQuote: refiQuote, rehabCost: rehabCost };
})(window.BW);
