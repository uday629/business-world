/* Business World - Accounts: balance sheet, income statement, cash flow, ratios.
   Built from the real game state (wallet, holdings, loans, taxes, the business you run) plus a daily snapshot.
   Rules of the page: Assets - Liabilities = Equity (your net worth). Net income explains the change in equity. Cash flow explains the change in cash.
   The point it teaches: profit is not cash. A business that kept its profit in stock, kept businesses or unpaid invoices can still run out of money.
   State: BW.save.d.acct = { tot: running totals, snaps: one per game day }. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, S = () => BW.save.d, A = BW.acct = {};
  const W = () => BW.live.W();
  const st = () => S().acct || (S().acct = { tot: { op: 0, int: 0, div: 0, li: 0, infl: 0 }, snaps: [] });
  A.add = (k, v) => { const t = st().tot; t[k] = (t[k] || 0) + (v || 0); };

  /* ---------- the numbers right now ---------- */
  A.now = function () {
    const w = BW.bank.w(), T = S().tax || {}, run = S().run, sim = run && run.sim, cur = sim && sim.cum ? sim.cum.profit : 0;
    const dep = BW.bank.deposits(), hold = BW.bank.holdTotal(), inplay = BW.bank.inPlay(), other = BW.assets ? BW.assets.value() : 0;
    const assets = w.hand + dep + (w.frozen || 0) + hold + inplay + other, liab = w.loan + (T.debt || 0) + ((T.plan && T.plan.sbl) || 0);
    return { hand: w.hand, dep: dep, frozen: w.frozen || 0, hold: hold, inplay: inplay, other: other, assets: assets, loan: w.loan, taxdebt: T.debt || 0, sbl: (T.plan && T.plan.sbl) || 0, liab: liab, equity: BW.bank.netWorth(), cash: w.hand + dep, taxpaid: T.paid || 0, opCur: cur, sim: sim };
  };
  A.snap = function () {
    const s = st(), w = W(); if (!w) return; const day = Math.floor(w.h / 24), last = s.snaps[s.snaps.length - 1];
    if (last && last.d === day) return;
    const n = A.now(); s.snaps.push({ d: day, h: w.h, cash: n.cash, hold: n.hold, inplay: n.inplay, other: n.other, loan: n.loan, taxdebt: n.taxdebt, sbl: n.sbl, nw: n.equity, tax: n.taxpaid, opCur: n.opCur, t: Object.assign({}, s.tot) });
    if (s.snaps.length > 500) s.snaps.shift();
  };
  /* values between a starting snapshot and now */
  A.period = function (days) {
    const s = st(), n = A.now(), w = W(); A.snap();
    const from = days ? w.h - days * 24 : -1; let a = s.snaps.find(x => x.h >= from) || s.snaps[0];
    if (!a) a = { cash: n.cash, hold: n.hold, inplay: n.inplay, other: n.other, loan: n.loan, taxdebt: n.taxdebt, sbl: n.sbl, nw: n.equity, tax: n.taxpaid, opCur: n.opCur, t: Object.assign({}, s.tot), h: w.h };
    const d = k => (s.tot[k] || 0) - ((a.t && a.t[k]) || 0);
    const op = d('op') + (n.opCur - a.opCur), int = d('int'), div = d('div'), li = -d('li'), infl = -d('infl');
    const tax = -((n.taxpaid - a.tax) + (n.taxdebt - a.taxdebt));
    const ni = op + int + div + li + infl + tax, equity = n.equity - a.nw, other = equity - ni;
    const dCash = n.cash - a.cash, dNon = (n.hold + n.inplay + n.other) - (a.hold + a.inplay + a.other), dDebt = (n.loan + n.sbl) - (a.loan + a.sbl);
    const cfo = ni - dNon - (n.taxdebt - a.taxdebt) * 0 - other, cff = dDebt - (-li), cfx = dCash - cfo - cff;
    return { from: a, n: n, days: Math.max(1, Math.round((w.h - a.h) / 24)), op: op, int: int, div: div, li: li, infl: infl, tax: tax, ni: ni, other: other, equity: equity, open: a.nw, close: n.equity, dCash: dCash, dNon: dNon, cfo: cfo, cff: cff, cfx: cfx, cash0: a.cash, cash1: n.cash };
  };

  /* hooks: running totals the wallet does not keep */
  const hook = () => {
    const b = BW.bank; if (!b || b.__acct) return; b.__acct = 1;
    const od = b.daily; b.daily = function (n) { const w = b.w(), a0 = w.acc ? Object.assign({}, w.acc) : null; const r = od.apply(this, arguments); A.snap(); return r; };
    const oo = b.onLevel; b.onLevel = function (run, L) { const out = oo.apply(this, arguments); if (run && run.sim && run.sim.cum && !L.stake) A.add('op', run.sim.cum.profit); return out; };
  };
  hook();

  /* ---------- the page ---------- */
  const row = (a, v, cls, hint) => h('div', { class: 'ac-row ' + (cls || '') }, h('span', { class: 'ac-l', text: a }, hint ? h('small', { text: hint }) : null), h('span', { class: 'ac-v ' + (v < 0 ? 'neg' : ''), text: typeof v === 'number' ? (v < 0 ? '(' + F.usd(Math.abs(v)) + ')' : F.usd(v)) : v }));
  const sec = (t, kids, cls) => h('div', { class: 'ac-sec ' + (cls || '') }, h('div', { class: 'ac-h', text: t }), kids);
  const bar = (v, max, c) => h('div', { class: 'ac-bar' }, h('i', { style: { width: Math.max(2, Math.min(100, Math.abs(v) / (max || 1) * 100)) + '%', background: c } }));

  function balance(n) {
    const lines = [row('Cash in hand', n.hand), ...(Object.keys(BW.bank.w().dep || {}).filter(k => BW.bank.w().dep[k] > 0).map(k => row('Deposit: ' + ((BW.bank.BANKS || []).find(b => b.id === k) || { name: k }).name, BW.bank.w().dep[k], 'ind'))), n.frozen ? row('Frozen deposits (bank failure)', n.frozen) : null,
      row('Kept businesses (market value)', n.hold, '', 'Value on paper. Not cash until you sell.'), n.inplay ? row('Business you run now', n.inplay) : null, n.other ? row('Other assets', n.other) : null];
    const liab = [n.loan ? row('Bank loan', n.loan) : null, n.taxdebt ? row('Tax owed', n.taxdebt) : null, n.sbl ? row('Credit line against holdings', n.sbl) : null, !n.liab ? h('div', { class: 'muted small', text: 'No debts.' }) : null];
    const max = Math.max(n.assets, n.liab, 1);
    return h('div', { class: 'ac-cols' },
      sec('Assets', [lines, row('Total assets', n.assets, 'tot'), bar(n.assets, max, '#14a067')], 'g'),
      sec('Liabilities and equity', [liab, row('Total liabilities', n.liab, 'tot'), bar(n.liab, max, '#dc4545'), row('Equity (your net worth)', n.equity, 'tot big', 'Assets minus liabilities'), bar(Math.max(0, n.equity), max, '#2f7fe0')], 'b'));
  }
  function income(p) {
    return h('div', { class: 'ac-cols' },
      sec('What happened to your equity (' + p.days + ' days)', [row('Equity at the start', p.open, 'tot'), row('Business profit', p.op, '', 'Profit from the levels you ran'), row('Bank interest earned', p.int), row('Cash paid out by kept businesses', p.div), row('Loan interest paid', p.li), row('Inflation (cash losing value)', p.infl), row('Taxes (paid and owed)', p.tax),
        row('Net income', p.ni, 'tot'), row('Value changes of kept businesses and other', p.other, '', 'What your holdings gained or lost on paper'), row('Equity now', p.close, 'tot big')], 'g'),
      sec('Where the profit came from', [[['Business profit', p.op, '#d9822b'], ['Interest and payouts', p.int + p.div, '#14a067'], ['Interest paid', p.li, '#dc4545'], ['Inflation', p.infl, '#dc4545'], ['Taxes', p.tax, '#7c5cf0'], ['Value changes', p.other, '#2f7fe0']].map(x => h('div', { class: 'ac-chart' }, h('span', { text: x[0] }), bar(x[1], Math.max(Math.abs(p.op), Math.abs(p.other), Math.abs(p.tax), Math.abs(p.int + p.div), 1), x[2]), h('b', { class: x[1] < 0 ? 'neg' : '', text: F.usd(x[1]) }))), h('p', { class: 'muted small', text: 'Net income is what the business earned after costs, interest, inflation and tax. Value changes are paper gains: they can disappear.' })], 'b'));
  }
  function cash(p) {
    const gap = p.ni - p.cfo;
    return h('div', { class: 'ac-cols' },
      sec('Cash flow (' + p.days + ' days)', [row('Cash at the start', p.cash0, 'tot'), row('Net income', p.ni), row('less: profit not yet in cash', -(p.dNon + p.other), '', 'Kept businesses, business you run, other assets'), row('Cash from operations', p.cfo, 'tot'), row('Borrowing and repayment', p.cff, '', 'New loans minus repayments'), row('Timing and other', p.cfx, '', 'Transfers, sales of businesses, rounding'), row('Cash at the end', p.cash1, 'tot big')], 'g'),
      sec('Profit is not cash', [h('div', { class: 'ac-chart' }, h('span', { text: 'Net income' }), bar(p.ni, Math.max(Math.abs(p.ni), Math.abs(p.cfo), 1), '#d9822b'), h('b', { text: F.usd(p.ni) })), h('div', { class: 'ac-chart' }, h('span', { text: 'Cash from operations' }), bar(p.cfo, Math.max(Math.abs(p.ni), Math.abs(p.cfo), 1), '#14a067'), h('b', { text: F.usd(p.cfo) })),
        h('p', { class: 'prose', text: p.ni > 0 && p.cfo < 0 ? 'You made a profit but the cash went the other way. That is how real firms with a growing order book still miss payroll: the profit sits in stock, unpaid invoices or assets you cannot spend.' : p.ni > 0 ? 'Your profit turned into cash. That is the healthy case. Compare the two bars every month.' : 'A loss this period. Check which line ate the equity: interest, inflation or tax are slow costs that hide behind a good sales week.' })], 'b'));
  }
  function ratios(n, p) {
    const sim = n.sim, last = sim && sim.last, burn = last ? (last.cogs || 0) + (last.fees || 0) + (last.wages || 0) + (last.fixed || 0) + (last.ad || 0) : 0, rev = sim && sim.cum && sim.cum.rev, margin = rev > 0 ? sim.cum.profit / rev : null;
    const items = [['Debt ratio', n.assets > 0 ? n.liab / n.assets : 0, v => (v * 100).toFixed(0) + '% of assets are financed by debt', v => v < .4 ? 'g' : v < .7 ? 'y' : 'r'], ['Cash share of assets', n.assets > 0 ? n.cash / n.assets : 0, v => (v * 100).toFixed(0) + '% of what you own can be spent today', v => v > .15 ? 'g' : v > .05 ? 'y' : 'r'],
      ['Cash conversion', p.ni > 0 ? p.cfo / p.ni : null, v => v == null ? 'No profit to convert' : (v * 100).toFixed(0) + ' cents of cash per dollar of profit', v => v == null ? '' : v > .7 ? 'g' : v > .2 ? 'y' : 'r'],
      ['Profit margin (running business)', margin, v => v == null ? 'No sales yet' : (v * 100).toFixed(1) + '% of sales is profit', v => v == null ? '' : v > .15 ? 'g' : v > .05 ? 'y' : 'r'], ['Cash runway (running business)', burn > 0 && sim ? (sim.cash || 0) / burn : null, v => v == null ? 'Not available for this business' : v.toFixed(1) + ' weeks of costs covered by its cash', v => v == null ? '' : v > 8 ? 'g' : v > 3 ? 'y' : 'r']];
    return h('div', { class: 'ac-ratios' }, items.map(x => { const val = x[1], t = x[2](val), c = x[3](val); return h('div', { class: 'card ac-ratio ' + c }, h('div', { class: 'lbl', text: x[0] }), h('div', { class: 'ac-rv', text: val == null ? '-' : x[0].indexOf('runway') >= 0 ? val.toFixed(1) + ' wk' : (val * 100).toFixed(0) + '%' }), h('div', { class: 'small', text: t })); }));
  }
  function worthLine() {
    const sn = st().snaps.map(x => x.nw); if (sn.length < 2) return h('p', { class: 'muted small', text: 'The net worth chart appears after your first game day.' });
    const w = 640, ht = 90, mn = Math.min.apply(null, sn), mx = Math.max.apply(null, sn) || 1, span = (mx - mn) || 1, pts = sn.map((v, i) => (i * w / (sn.length - 1)).toFixed(1) + ',' + (ht - 4 - (v - mn) / span * (ht - 8)).toFixed(1)).join(' ');
    return h('div', { class: 'ac-wl', html: '<svg viewBox="0 0 ' + w + ' ' + ht + '" preserveAspectRatio="none" width="100%" height="' + ht + '"><polyline points="' + pts + '" fill="none" stroke="#2f7fe0" stroke-width="2.5"/></svg>' });
  }

  BW.views.accounts = {
    title: 'Accounts',
    render(root, arg) {
      let tab = (arg && arg.tab) || 'bal', per = 180;
      const body = h('div', { class: 'col' });
      const draw = () => {
        body.textContent = ''; const n = A.now(), p = A.period(per === 0 ? 0 : per);
        BW.put(body, h('div', { class: 'row between wrap' }, ui.seg([{ v: 'bal', l: 'Balance sheet' }, { v: 'inc', l: 'Income statement' }, { v: 'cash', l: 'Cash flow' }, { v: 'rat', l: 'Ratios' }, { v: 'credit', l: 'Credit' }, { v: 'rep', l: 'Standing' }], tab, v => { tab = v; draw(); }), tab === 'bal' || tab === 'rat' || tab === 'credit' || tab === 'rep' ? null : ui.seg([{ v: 90, l: '90 days' }, { v: 360, l: '1 year' }, { v: 0, l: 'All' }], per, v => { per = v; draw(); })),
          tab === 'bal' ? balance(n) : tab === 'inc' ? income(p) : tab === 'cash' ? cash(p) : tab === 'credit' ? BW.credit.page() : tab === 'rep' ? h('div', { class: 'col' }, BW.rep.page(), BW.conseq.card()) : ratios(n, p),
          h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Net worth over time' })), worthLine()));
      };
      BW.put(root, h('div', { class: 'ac' }, h('div', { class: 'card row' }, uday.face('thinking', 64), h('div', { class: 'grow' }, h('b', { text: 'Read this like an owner' }), h('div', { class: 'muted small', text: 'Assets minus liabilities is your equity. Profit explains equity. Cash explains survival. Real businesses fail on cash, not on profit.' }))), body));
      draw();
    }
  };
  const uday = BW.uday;
})(window.BW);
