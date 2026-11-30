/* Business World - realism settings and extras.
   1. Post-mortem: after a level (win, failure or pass) a card shows what the numbers say: weekly profit, cash low point, steadiness, growth, margin.
   2. Realism mode in Settings (Easy / Standard / Realistic): changes market swings, how often cases open and how harshly lenders price you.
   3. Legal structure in My Company (Sole owner / LLC / Corporation): fees, and limited liability for business-type fines. Teaching, with real trade-offs.
   State: BW.save.d.diff, BW.save.d.entity. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, S = () => BW.save.d, X = BW.realism = {};
  const W = () => BW.live.W();

  /* ---------- 2. realism mode ---------- */
  const MODES = { easy: { n: 'Easy', market: .8, cases: 1.3, credit: .6, txt: 'Calmer prices, fewer cases, kinder lenders. For learning the basics.' }, standard: { n: 'Standard', market: 1, cases: 1, credit: 1, txt: 'The game as designed.' }, realistic: { n: 'Realistic', market: 1.25, cases: .75, credit: 1.4, txt: 'Bigger swings, more cases, harsher lending. Closer to what owners face.' } };
  X.mode = () => MODES[S().diff] || MODES.standard;
  X.market = () => X.mode().market; X.cases = () => X.mode().cases; X.credit = () => X.mode().credit;

  /* ---------- 3. legal structure ---------- */
  const ENT = { sole: { n: 'Sole owner', setup: 0, fee: 0, fine: 1, lim: 1, txt: 'You and the business are the same person. Simple and free, but a business fine or debt can reach everything you own.' },
    llc: { n: 'LLC (limited liability company)', setup: 500, fee: 150, fine: .6, lim: 1.04, txt: 'The company is a separate legal person. Business fines and debts mostly stop at the company. Costs a setup fee and a yearly fee. Does not protect you from your own crimes.' },
    corp: { n: 'Corporation', setup: 2000, fee: 600, fine: .5, lim: 1.08, txt: 'The strongest separation and the most credibility with banks and investors. More paperwork, higher fees, and company profit paid out to you is taxed again in the real world.' } };
  X.entity = () => (S().entity && ENT[S().entity.type]) ? S().entity.type : 'sole';
  X.fineMul = type => /^(license|safety|consumer|wage|advert)$/.test(type) ? ENT[X.entity()].fine : 1;
  X.limMul = () => ENT[X.entity()].lim;
  const force = a => { const w = BW.bank.w(), T = BW.econ.tax(), p = Math.min(a, Math.max(0, w.hand)); w.hand -= p; T.debt = (T.debt || 0) + (a - p); BW.ui.refreshTop(); };
  X.setEntity = function (k) {
    const e = ENT[k], w = BW.bank.w(); if (k === X.entity()) return;
    if (w.hand < e.setup) return ui.toast('Setup costs ' + F.usd(e.setup) + ' in hand cash.', 'bad');
    w.hand -= e.setup; S().entity = { type: k, since: W() ? W().h : 0, paid: Math.floor(W().h / 24 / 360) }; BW.save.commit(); BW.sfx('coin'); ui.toast('You are now a ' + e.n + (e.setup ? '. Setup paid: ' + F.usd(e.setup) : ''), 'good'); ui.refreshTop();
  };
  X.entityCard = function () {
    const cur = X.entity(), box = h('div', { class: 'card col' });
    BW.put(box, h('div', { class: 'card-h' }, h('h3', { text: 'Legal structure' }), h('span', { class: 'pill y', text: ENT[cur].n })),
      h('p', { class: 'muted small', text: 'How your business is set up decides who pays when something goes wrong, and what it costs to stay legal.' }),
      h('div', { class: 'ac-cols' }, Object.keys(ENT).map(k => { const e = ENT[k]; return h('div', { class: 'ac-sec ' + (k === cur ? 'g' : ''), style: { cursor: 'pointer' } }, h('b', { text: e.n }), h('div', { class: 'small', text: e.txt }), h('div', { class: 'small muted', text: 'Setup ' + F.usd(e.setup) + ', yearly fee ' + F.usd(e.fee) + '. Business fines x' + e.fine + '.' }), k === cur ? h('span', { class: 'pill g', text: 'Current' }) : ui.btn('Switch', () => { X.setEntity(k); ui.go('company'); }, 'sm')); })));
    return box;
  };
  /* yearly fee */
  let started = false; X.start = () => { if (started || !BW.live || !BW.live.on) return; started = true; BW.live.on(() => { const w = W(); if (!w || !S().entity) return; const yr = Math.floor(w.h / 24 / 360), e = ENT[X.entity()]; if (e.fee && yr > (S().entity.paid || 0)) { S().entity.paid = yr; force(e.fee); BW.ui.toast('Yearly company fee: ' + F.usd(e.fee), ''); BW.save.commit(); } }); }; X.start();

  /* ---------- 1. post-mortem ---------- */
  X.postmortem = function (run, L) {
    const s = run && run.sim; if (!s || !s.hist || s.hist.length < 2) return null;
    const hist = s.hist, pr = hist.map(x => x.profit || 0), n = pr.length, avg = pr.reduce((a, v) => a + v, 0) / n, sd = Math.sqrt(pr.reduce((a, v) => a + (v - avg) * (v - avg), 0) / n);
    const best = Math.max.apply(null, pr), worst = Math.min.apply(null, pr), first = pr.slice(0, 4).reduce((a, v) => a + v, 0) / Math.min(4, n), last = pr.slice(-4).reduce((a, v) => a + v, 0) / Math.min(4, n);
    const cashes = hist.map(x => x.cash).filter(v => typeof v === 'number'), low = cashes.length ? Math.min.apply(null, cashes) : null, start = cashes.length ? cashes[0] : null;
    const rev = s.cum && s.cum.rev, margin = rev > 0 ? s.cum.profit / rev : null, lump = avg !== 0 ? sd / Math.abs(avg) : 0, tips = [];
    if (margin != null) tips.push(margin < .08 ? 'Margin ' + (margin * 100).toFixed(1) + '%: thin. A small cost rise or a refund wave can erase it.' : 'Margin ' + (margin * 100).toFixed(1) + '%: healthy. You kept a good share of every sale.');
    if (low != null && start != null) tips.push(low < start * .25 ? 'Cash fell to ' + F.usd(low) + ', far below where you began. That was the danger moment: profit on paper, little in the bank.' : 'Cash never fell dangerously low (lowest ' + F.usd(low) + ').');
    tips.push(lump > 1.2 ? 'Profit was lumpy week to week. A few big weeks carried the result, which means luck mattered.' : 'Profit was steady week to week. That is a sign of a system, not a lucky streak.');
    tips.push(last > first * 1.25 ? 'Growth: your last four weeks earned more than your first four. You improved while playing.' : last < first * .8 ? 'Slowing: your last four weeks earned less than your first four. Find out what changed.' : 'Flat: profit did not change much over time.');
    if (s.good != null && s.bad != null && (s.good + s.bad)) tips.push('Decisions: ' + s.good + ' good call(s), ' + s.bad + ' poor call(s) on the problems that came up.');
    const mx = Math.max(Math.abs(best), Math.abs(worst), 1);
    return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Post-mortem: what the numbers say' }), h('span', { class: 'pill', text: n + ' weeks' })),
      h('div', { class: 'pm-bars' }, pr.map((v, i) => h('i', { title: 'Week ' + (i + 1) + ': ' + F.usd(v), style: { height: Math.max(3, Math.abs(v) / mx * 56) + 'px', background: v >= 0 ? '#14a067' : '#dc4545' } }))),
      h('div', { class: 'row wrap' }, h('span', { class: 'pill g', text: 'Best week ' + F.usd(best) }), h('span', { class: 'pill r', text: 'Worst week ' + F.usd(worst) }), h('span', { class: 'pill', text: 'Average ' + F.usd(avg) })),
      tips.map(t => h('p', { class: 'prose', style: { margin: '2px 0' }, text: t })), h('p', { class: 'muted small', text: 'Making money once can be luck. Reading why it happened is what makes the next one repeatable.' }));
  };
  const hookPH = () => { const PH = BW.PH; if (!PH || PH.__pm) return; PH.__pm = 1; ['simwin', 'simfail', 'pass'].forEach(k => { const o = PH[k]; if (!o) return; PH[k] = function (root, run, L) { const r = o.apply(this, arguments); try { const c = X.postmortem(run, L), box = root.querySelector('.result'); if (c && box) box.appendChild(c); } catch (e) { } return r; }; }); };
  hookPH();

  /* Settings: realism mode card */
  const hookSettings = () => { const v = BW.views.settings; if (!v || v.__rm) return; v.__rm = 1; const o = v.render; v.render = function (root) { const r = o.apply(this, arguments); const card = h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Realism' })), h('div', { class: 'muted small', text: 'How close the world is to real life. You can change it any time.' }), ui.seg(Object.keys(MODES).map(k => ({ v: k, l: MODES[k].n })), S().diff || 'standard', k => { S().diff = k; BW.save.commit(); ui.toast('Realism: ' + MODES[k].n, ''); ui.go('settings'); }), h('p', { class: 'small', text: X.mode().txt })); root.appendChild(card); return r; }; };
  hookSettings();
  const hookCompany = () => { const v = BW.views.company; if (!v || v.__rm) return; v.__rm = 1; const o = v.render; v.render = function (root) { const r = o.apply(this, arguments); root.appendChild(X.entityCard()); return r; }; };
  hookCompany();
})(window.BW);
