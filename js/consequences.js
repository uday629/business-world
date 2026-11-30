/* Business World - consequences that grow with you.
   - Audit risk at every tax filing depends on red flags (self-dealing, a thin record, very large giving, a poor reputation), and falls when a lawyer reviewed your plan.
   - Each game year of being big costs compliance money (legal, audit, filing): none under $10M, a small share above. Real owners budget for it.
   - At very large size the press and Congress ask questions: a hearing you can answer openly or stall.
   - Big companies of the world face antitrust interest too (news).
   State: BW.save.d.conseq. Cases are opened through BW.power.openCase, so police, lawyers and the judge handle them. */
(function (BW) {
  'use strict';
  const ui = BW.ui, F = BW.fmt, S = () => BW.save.d, X = BW.conseq = {};
  const W = () => BW.live.W(), E = BW.econ;
  const st = () => S().conseq || (S().conseq = { year: -1, hear: -1, audit: 0 });
  const nw = () => BW.bank.netWorth();
  const force = a => { const w = BW.bank.w(), T = E.tax(), p = Math.min(a, Math.max(0, w.hand)); w.hand -= p; T.debt = (T.debt || 0) + (a - p); BW.ui.refreshTop(); };

  /* ---------- audit risk at a filing ---------- */
  X.risk = function () {
    const T = E.tax(), pl = T.plan || {}, P = BW.power && BW.power.state ? BW.power.state() : null, w = W(), flags = [];
    let r = .03;
    if (pl.selfd > 0) { r += .35; flags.push('Self-dealing from a foundation'); }
    if (BW.rep && BW.rep.value() < 30) { r += .08; flags.push('A poor reputation'); }
    if ((pl.given || 0) > Math.max(1, (T.paid || 0)) * 5) { r += .06; flags.push('Giving that is large next to the tax you paid'); }
    if ((pl.sbl || 0) > 0 && nw() > 0 && pl.sbl / (nw() + pl.sbl) > .5) { r += .02; flags.push('A very large credit line against holdings'); }
    if (nw() > 1e8) { r += .03; flags.push('Size: the biggest filings are always read'); }
    if (P && P.counsel > w.h) { r *= .5; flags.push('Reduced: a lawyer reviewed your plan'); }
    return { r: Math.min(.7, r), flags: flags, guilty: (pl.selfd || 0) > 0 };
  };
  const oa = E.afterFile;
  E.afterFile = function (T) {
    if (oa) oa.apply(this, arguments);
    try { const k = X.risk(); if (BW.power && BW.game.gateCount() >= 1 && Math.random() < k.r) { st().audit++; BW.power.openCase('tax', { guilty: k.guilty || Math.random() < .25 }); BW.ui.toast('Your filing was selected for review.', 'bad'); } } catch (e) { console.error('conseq', e); }
  };

  /* ---------- the cost of being big, and the questions that come with it ---------- */
  function yearly() {
    const s = st(), w = W(), day = Math.floor(w.h / 24), yr = Math.floor(day / 360); if (s.year < 0) { s.year = yr; return; } if (yr <= s.year) return; s.year = yr;
    const n = nw(); if (n < 1e7) return;
    const rate = n < 1e8 ? .0004 : n < 1e9 ? .0008 : .0012, cost = Math.round(n * rate / 50) * 50; force(cost);
    const t = 'The cost of being big: ' + F.usd(cost) + ' in compliance this year';
    BW.live.newsRaw(t, 'y', null, BW.news2.match('accountant tax auditor receipts', ['tax']), { title: t, body: 'Legal, audit and filing costs grow with a business. Owners above ten million in net worth budget for them every year, and those who skip the budget meet the cost later as fines.', src: 'BW Business Daily' });
    BW.live.postRaw(0, { who: 'pw:lawyer_02', title: 'The yearly cost of size', text: 'Every large owner I advise sets aside money for compliance each January: audit, legal review, filings. It is not glamorous and it is cheaper than the alternative.', kind: 'biz', tag: 'Legal tip', tagc: 'b', big: 1 });
    BW.ui.toast('Compliance costs this year: ' + F.usd(cost), 'bad');
    if (n >= 1e10 && s.hear < yr - 1) hearing(n);
  }
  function hearing(n) {
    const s = st(); s.hear = Math.floor(Math.floor(W().h / 24) / 360);
    const t = 'Congress calls for a hearing into the biggest fortunes'; BW.live.newsRaw(t, 'r', null, BW.news2.match('minister podium officials', ['politics']), { title: t, body: 'A committee asked the richest owners to explain taxes, market power and political giving. Those who answer plainly rarely make the next headline. Those who stall do.', breaking: true, src: 'GNN Global News' });
    ui.modal({ title: 'A committee wants to hear from you', body: BW.h('div', { class: 'col' }, BW.h('p', { text: 'At your size, a Senate committee asks you to testify about your taxes and your influence. Cooperating costs legal fees. Stalling can work, but a committee that feels ignored rarely forgets.' })),
      buttons: [{ label: 'Cooperate fully', cls: 'primary', fn: () => { const c = Math.round(nw() * .0005); force(c); if (BW.rep) BW.rep.add('hearing', 5, 'politician_01', 'You answered a Senate committee openly'); BW.ui.toast('Legal fees: ' + F.usd(c), ''); } },
        { label: 'Stall and send a lawyer', fn: () => { if (Math.random() < .5) { const f = Math.round(nw() * .002); force(f); if (BW.rep) BW.rep.add('hearing', -10, 'politician_01', 'A committee held you in contempt'); BW.ui.toast('Contempt: ' + F.usd(f), 'bad'); } else BW.ui.toast('The committee moved on, this time.', ''); } }] });
  }
  let started = false; X.start = () => { if (started || !BW.live || !BW.live.on) return; started = true; let last = -1; BW.live.on(() => { const w = W(); if (!w) return; const d = Math.floor(w.h / 24); if (d === last) return; last = d; try { yearly(); antitrust(); } catch (e) { console.error('conseq', e); } }); }; X.start();

  /* big companies of the world attract regulators as well */
  function antitrust() {
    const s = st(), w = W(), day = Math.floor(w.h / 24); if (day % 45 !== 7 || s.at === day || Math.random() > .5) return; s.at = day;
    const big = BW.LISTED.filter(c => c.cap > 1e11 && w.co[c.tk]), c = big[Math.floor(Math.random() * big.length)]; if (!c) return;
    const t = 'Regulators study ' + c.name + ' under competition law';
    BW.live.newsRaw(t, 'r', c.tk, BW.news2.match('regulators officials press conference', ['politics']), { title: t, body: 'When one company controls most of a market, competition officials ask whether prices are fair and rivals can survive. A review can take years, can block mergers and can end in forced sales. Investors usually trade the headline first and the outcome later.', src: 'GNN Global News' });
    BW.power.state().pend.push({ h: w.h + 6, kind: 'move', tk: c.tk, f: .985 }, { h: w.h + 40, kind: 'move', tk: c.tk, f: .99 });
  }
  X.card = function () {
    const k = X.risk(), BWh = BW.h;
    return BWh('div', { class: 'card col' }, BWh('div', { class: 'card-h' }, BWh('h3', { text: 'Audit risk at your next filing' }), BWh('span', { class: 'pill ' + (k.r < .08 ? 'g' : k.r < .25 ? 'y' : 'r'), text: Math.round(k.r * 100) + '%' })),
      k.flags.length ? k.flags.map(f => BWh('div', { class: 'small', text: f })) : BWh('div', { class: 'small muted', text: 'No red flags. A basic random chance still applies.' }), BWh('div', { class: 'muted small', text: 'Reviews are not accusations. A clean record and a lawyer review lower the risk.' }));
  };
})(window.BW);
