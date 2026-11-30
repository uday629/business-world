/* Business World - credit score and loan underwriting.
   Score 300 to 850 from five things lenders really use: payment history (35%), how much of your room you use (30%), length of history (15%),
   the mix of what you own (10%) and recent loan applications (10%). The score changes your loan rate and your borrowing limit, and a very low
   score or too much debt gets you declined with the reasons. Banks are fictional. State: BW.save.d.credit. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, S = () => BW.save.d, C = BW.credit = {};
  const W = () => BW.live.W();
  const st = () => S().credit || (S().credit = { good: 0, late: 0, inq: [], last: 0, lastLoan: 0, hist: [], lastDay: -1 });
  const TIERS = [[800, 'Excellent', -.01, 1.25, 'g'], [740, 'Very good', 0, 1.1, 'g'], [670, 'Good', .015, 1, 'y'], [580, 'Fair', .04, .7, 'y'], [0, 'Poor', .08, .4, 'r']];
  const tier = sc => TIERS.find(t => sc >= t[0]);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));

  C.factors = function () {
    const s = st(), w = BW.bank.w(), T = S().tax || {}, d = W() ? W().h / 24 : 0, bk = S().bk;
    const cases = (BW.power && BW.power.state ? BW.power.state().cases : []).filter(c => c.how === 'lost' || c.how === 'default').length;
    const bankrupt = bk && W() && W().h < (bk.until || 0) + 24 * 360 ? .4 : 0;
    const pay = cl(.8 + s.good * .03 - s.late * .15 - cases * .08 - (T.debt > 0 ? .1 : 0) - bankrupt, 0, 1);
    const room = Math.max(1000, C.raw ? C.raw() : 1000), util = cl(w.loan / room, 0, 1);
    const hist = cl(d / 360, 0, 1), assets = BW.bank.deposits() > 0 ? .4 : 0, mix = assets + (BW.bank.holdTotal() > 0 ? .3 : 0) + (BW.assets && BW.assets.value() > 0 ? .3 : 0);
    const recent = s.inq.filter(x => x > (W() ? W().h : 0) - 24 * 90).length, inq = cl(1 - recent * .25, 0, 1);
    return [{ k: 'Payment history', w: .35, v: pay, why: s.late ? s.late + ' period(s) without paying down debt. Pay on time to rebuild.' : 'No missed payments. This is the biggest part of the score.' },
      { k: 'Debt in use', w: .3, v: 1 - util, why: w.loan > 0 ? 'You use ' + Math.round(util * 100) + '% of the room lenders give you. Under 30% is healthy.' : 'You owe nothing. Lenders like low use.' },
      { k: 'Length of history', w: .15, v: hist, why: 'Your record is ' + Math.floor(d) + ' game days old. A long history is trusted more.' },
      { k: 'Mix of what you own', w: .1, v: mix, why: 'Deposits, kept businesses and assets show you manage more than cash.' },
      { k: 'Recent applications', w: .1, v: inq, why: recent ? recent + ' loan application(s) in 90 days. Each one lowers the score a little.' : 'No recent applications.' }];
  };
  C.score = () => Math.round(300 + 550 * C.factors().reduce((a, f) => a + f.w * f.v, 0));
  C.tier = () => tier(C.score());
  C.rate = B => +(B.loan + tier(C.score())[2] * (BW.realism ? BW.realism.credit() : 1) + (BW.rep ? BW.rep.rateAdj() : 0)).toFixed(4);

  /* application: approve, offer a rate, or decline with reasons */
  C.quote = function (B, amt) {
    const w = BW.bank.w(), sc = C.score(), t = tier(sc), lim = BW.bank.limit(), assets = BW.bank.deposits() + w.hand + BW.bank.holdTotal() + (BW.assets ? BW.assets.value() : 0), why = [];
    if (BW.rep && BW.rep.value() < 15) why.push('Your reputation is poor. Lenders ask around before they lend.');
    if (sc < 500) why.push('Your credit score is ' + sc + '. This bank does not lend below 500.');
    if (w.loan + amt > lim) why.push('Your borrowing limit is ' + F.usd(lim) + ' (score, what you own and what you have proved).');
    if (assets > 0 && (w.loan + amt) / (assets + amt) > .85) why.push('Debt would be more than 85% of your assets. Lenders want collateral behind the loan.');
    if (B.risky === undefined && S().bk && W() && W().h < S().bk.until) why.push('A recent bankruptcy is on your record.');
    return { ok: !why.length, why: why, score: sc, tier: t, rate: C.rate(B), limit: lim };
  };
  C.inquiry = () => { const s = st(); s.inq.push(W() ? W().h : 0); if (s.inq.length > 20) s.inq.shift(); BW.save.commit(); };
  C.decline = function (B, amt, q) {
    ui.modal({ title: 'Loan declined', body: h('div', { class: 'col' }, h('p', { text: B.name + ' cannot lend you ' + F.usd(amt) + ' right now.' }), h('ul', null, q.why.map(x => h('li', { text: x }))), h('p', { class: 'muted small', text: 'What helps: pay down debt on time, keep your applications few, hold some assets, and let your history grow. See Accounts > Credit.' })), buttons: [{ label: 'See my credit', fn: () => { ui.go('accounts', { tab: 'credit' }); } }, { label: 'Close', cls: 'ghost' }] });
    BW.sfx('error');
  };
  C.offer = function (B, amt, q, accept) {
    const yr = amt * q.rate, spread = q.rate - B.loan;
    ui.modal({ title: 'Loan offer from ' + B.name, body: h('div', { class: 'col' },
      h('div', { class: 'ac-row' }, h('span', { text: 'Amount' }), h('b', { text: F.usd(amt) })), h('div', { class: 'ac-row' }, h('span', { text: 'Your credit score' }), h('b', { text: q.score + ' (' + q.tier[1] + ')' })), h('div', { class: 'ac-row' }, h('span', { text: 'Interest rate' }), h('b', { text: F.pct(q.rate, 1) + (spread ? ' (' + (spread > 0 ? '+' : '') + (spread * 100).toFixed(1) + ' points for your score)' : '') })),
      h('div', { class: 'ac-row' }, h('span', { text: 'Interest in the first year' }), h('b', { text: F.usd(yr) })),
      h('p', { class: 'muted small', text: 'Interest adds to the loan every day. You owe it back whether the business works or not. Applying counts as one inquiry on your record.' })),
      buttons: [{ label: 'Accept the loan', cls: 'primary', fn: () => { accept(); } }, { label: 'No thanks', cls: 'ghost' }] });
  };

  /* monthly check: did you pay your debt down, or let it grow? */
  C.monthly = function () {
    const s = st(), w = BW.bank.w(), T = S().tax || {}, day = Math.floor((W() ? W().h : 0) / 24);
    if (s.lastDay < 0) { s.lastDay = day; s.lastLoan = w.loan; return; }
    if (day - s.lastDay < 30) return; s.lastDay = day;
    if (s.lastLoan > 0) { if (w.loan < s.lastLoan * .985) s.good++; else if (w.loan > 0) { s.late++; BW.ui.toast('Credit: you did not pay your loan down this month.', 'bad'); } }
    if (T.debt > 0 && s.lastTax > 0) s.late++;
    s.lastLoan = w.loan; s.lastTax = T.debt || 0; s.hist.push({ d: day, sc: C.score() }); if (s.hist.length > 60) s.hist.shift();
    BW.save.commit();
  };
  const hook = () => { const b = BW.bank; if (!b || b.__credit) return; b.__credit = 1; const ol = b.limit, od = b.daily; C.raw = () => ol.call(b);
    b.limit = function () { const base = ol.apply(this, arguments); return Math.max(1000, Math.round(base * (S().credit ? tier(C.score())[3] : 1) * (BW.realism ? BW.realism.limMul() : 1) / 100) * 100); };
    b.daily = function () { const r = od.apply(this, arguments); try { C.monthly(); } catch (e) { } return r; }; };
  hook();

  /* ---------- screens ---------- */
  C.card = function () {
    const sc = C.score(), t = tier(sc), pct = (sc - 300) / 550 * 100;
    return h('div', { class: 'card row wrap cr-mini' }, h('div', { class: 'cr-gauge' }, h('div', { class: 'cr-score', text: sc }), h('div', { class: 'pill ' + t[4], text: t[1] })), h('div', { class: 'grow' }, h('b', { text: 'Your credit score' }), h('div', { class: 'ac-bar' }, h('i', { style: { width: pct + '%', background: t[4] === 'g' ? '#14a067' : t[4] === 'y' ? '#d9822b' : '#dc4545' } })),
      h('div', { class: 'muted small', text: 'Loan rates here are the bank base rate ' + (t[2] >= 0 ? 'plus ' : 'minus ') + Math.abs(t[2] * 100).toFixed(1) + ' points for your score. Limit multiplier x' + t[3] + '.' })), ui.btn('Details', () => ui.go('accounts', { tab: 'credit' }), 'sm'));
  };
  C.page = function () {
    const sc = C.score(), t = tier(sc), fs = C.factors(), hist = st().hist;
    const tbl = h('table', { class: 'tbl' }, h('tr', null, ['Score', 'Band', 'Rate change', 'Limit'].map(x => h('th', { text: x }))), TIERS.slice().reverse().map(x => h('tr', { class: x === t ? 'on' : '' }, h('td', { text: x[0] ? x[0] + '+' : 'under 580' }), h('td', { text: x[1] }), h('td', { text: (x[2] >= 0 ? '+' : '') + (x[2] * 100).toFixed(1) + ' pts' }), h('td', { text: 'x' + x[3] }))));
    return h('div', { class: 'col' }, C.card(),
      h('div', { class: 'ac-cols' }, h('div', { class: 'ac-sec b' }, h('div', { class: 'ac-h', text: 'What makes the score' }), fs.map(f => h('div', { class: 'ac-chart', style: { gridTemplateColumns: '150px 1fr 60px' } }, h('span', { text: f.k + ' (' + Math.round(f.w * 100) + '%)' }), h('div', { class: 'ac-bar' }, h('i', { style: { width: Math.round(f.v * 100) + '%', background: f.v > .7 ? '#14a067' : f.v > .4 ? '#d9822b' : '#dc4545' } })), h('b', { text: Math.round(f.v * 100) + '%' })))),
        h('div', { class: 'ac-sec g' }, h('div', { class: 'ac-h', text: 'What to do next' }), fs.slice().sort((a, b) => a.v * a.w - b.v * b.w).slice(0, 3).map(f => h('p', { class: 'small', text: f.k + ': ' + f.why })))),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'How lenders price you' })), tbl, h('p', { class: 'muted small', text: 'Rates and limits come from the score. The score is rebuilt every month from what you did: pay down loans, avoid a pile of applications, and keep a record.' })),
      hist.length > 1 ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Score history' })), h('div', { class: 'row wrap' }, hist.slice(-12).map(x => h('span', { class: 'pill', text: 'day ' + x.d + ': ' + x.sc })))) : null);
  };
})(window.BW);
