/* Business World - the harder side of real business, felt on the map.
   Seasons (demand by month and sector), rivals that open shops and cut prices and poach staff (Imani Carter in Boise, anonymous rivals elsewhere),
   payroll tax, supplier credit (30 days, +6 percent) and customer invoices that arrive 30 days late, perishable goods that spoil, crises (complaint, strike,
   lawsuit, bank, supplier) with a decision and a post-mortem from Mia, and a profit and loss ledger per place.
   Everything is GAME numbers. State: world.store().rv. The sales messages in js/biz.js say WHY customers came or stayed away. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, D = BW.WORLDDEF, r2 = BW.realism2 = {};
  const WD = () => BW.world, LW = () => BW.live.W(), now = () => LW().h, DL = () => BW.deal, A = () => DL().api;
  const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1));
  const st = () => { const s = WD().store(); if (!s) return null; return s.rv || (s.rv = { c: {}, last: 0, cr: null, pl: {}, nextCr: 0 }); };

  /* ---------- seasons ---------- */
  const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const SEAS = { retail: [-.1, -.12, -.02, 0, .03, .05, .02, .05, .05, .06, .15, .3], service: [-.05, -.04, .02, .05, .06, .02, -.06, -.05, .08, .1, .08, -.04], industry: [.03, .04, .06, .06, .05, .02, -.04, -.03, .05, .06, .03, -.06], housing: [-.08, -.04, .06, .1, .12, .14, .12, .08, .02, -.04, -.08, -.1], farm: [-.1, -.08, -.02, .08, .1, .06, .1, .12, .2, .15, -.05, -.12] };
  const NOTE = ['quiet after the holidays', 'cold and slow', 'spring is waking up', 'spring buying', 'warm days bring crowds', 'summer holidays', 'peak summer', 'back-to-school', 'harvest and school budgets', 'busy autumn', 'holiday shopping starts', 'the holiday rush'];
  r2.month = () => BW.live.date().getUTCMonth();
  r2.season = sec => 1 + (SEAS[sec] || SEAS.retail)[r2.month()];
  r2.seasonText = () => MN[r2.month()] + ': ' + NOTE[r2.month()];

  /* ---------- rivals ---------- */
  r2.comp = key => { const s = st(); return (s && s.c[key]) || { n: 0, pf: 1, until: 0 }; };
  r2.factor = key => { const x = r2.comp(key); return 1 / (1 + .12 * x.n); };
  r2.priceFactor = key => { const x = r2.comp(key); return x.until > now() ? x.pf : 1; };
  r2.why = function (key, sector) {
    const x = r2.comp(key), out = [], sf = r2.season(sector || 'retail');
    out.push('Season (' + r2.seasonText() + '): ' + (sf >= 1.03 ? 'more' : sf <= .97 ? 'fewer' : 'normal') + ' customers.');
    if (x.n) out.push(x.n + ' rival shop' + (x.n > 1 ? 's' : '') + ' in town take about ' + Math.round((1 - r2.factor(key)) * 100) + ' percent of the customers.');
    if (x.until > now()) out.push('Rivals sell about ' + Math.round((1 - x.pf) * 100) + ' percent cheaper right now.');
    return out.join(' ');
  };
  const rivalName = key => (key === 'maple' && BW.CHARS.imani ? BW.CHARS.imani.name : pick(['Brightmart', 'ValueNest', 'QuickShop', 'CityBasket', 'Urban Goods']));
  function rivalMove() {
    const W = WD(), s = st(), mine = new Set(); W.owned().forEach(p => mine.add(p.city)); (W.store().ls || []).forEach(l => { const p = W.place(l.place); if (p) mine.add(p.city); });
    const keys = mine.size ? Array.from(mine) : [BW.travel ? BW.travel.here() : 'maple']; const key = pick(keys), x = s.c[key] || (s.c[key] = { n: 0, pf: 1, until: 0 }), c = W.city(key), rv = rivalName(key), roll = Math.random();
    let title, body, k = 'r';
    if (roll < .35 && x.n < 4) { x.n++; title = rv + ' opens a new shop in ' + c.short; body = 'It targets the same customers as the shops around it. Expect fewer sales for everyone while the market splits.'; }
    else if (roll < .6) { x.pf = +rnd(.82, .93).toFixed(2); x.until = now() + 24 * 6; title = rv + ' cuts prices in ' + c.short; body = 'Prices drop about ' + Math.round((1 - x.pf) * 100) + ' percent for a week. Customers shop around. A price war only helps if your costs are lower.'; }
    else if (roll < .8) {
      const mineP = W.owned().filter(p => p.city === key && (p.staff || []).length);
      if (!mineP.length) return;
      const p = pick(mineP); W.setPlace(p.id, { staff: p.staff.slice(1) }); title = rv + ' hires away a worker from ' + p.name; body = 'A better offer was enough. Good wages and a good boss keep people.'; ui.toast('A rival hired away one of your workers at ' + p.name + '.', 'bad');
    } else if (x.n > 0) { x.n--; title = 'A rival shop closes in ' + c.short; body = 'Its owner ran out of cash. The customers are looking for somewhere new.'; k = 'g'; }
    else return;
    W.event({ type: 'rival', city: key, title: title, body: body, k: k, hours: 48, label: 'Rival: ' + c.short, icon: 'mark', kind: 'biz' });
  }

  /* ---------- crises ---------- */
  const CR = [
    { id: 'complaint', t: 'Customers complain about a faulty product', need: 'run', opts: [['Recall it and refund everyone', .9, 4, 0, 'A voluntary recall costs money now and keeps trust.'], ['Say there is no problem', 0, -6, .55, 'Denying a real problem usually ends in a lawsuit and a news story.'], ['Quietly fix it and refund only those who complain', .35, -1, .3, 'A quiet fix is cheap, but if it comes out it looks like a cover-up.']] },
    { id: 'strike', t: 'Your workers threaten to strike', need: 'staff', opts: [['Negotiate a fair raise', .5, 3, 0, 'A raise costs less than losing the team. Talking early works best.'], ['Refuse and carry on', 0, -4, .5, 'Refusing can make half the team walk and stop work for days.'], ['Bring in a mediator', .35, 1, .15, 'A neutral mediator settles most disputes for a modest fee.']] },
    { id: 'lawsuit', t: 'A customer sues you after an accident in your place', need: 'run', opts: [['Settle quickly through a lawyer', .6, 0, 0, 'A fair settlement is usually cheaper than a long case.'], ['Fight it in court', .3, 1, .5, 'Fighting costs fees and can win or lose big. Good evidence decides it.'], ['Ignore the letters', 0, -5, .9, 'Ignored lawsuits end with a default judgment against you.']] },
    { id: 'bank', t: 'Your bank tightens credit and asks to see your accounts', need: 'run', opts: [['Show clean accounts and repay a part of the loan', .4, 3, 0, 'Banks relax when they see you are in control.'], ['Look for another lender', .15, 0, .35, 'A new lender takes time and may charge more.'], ['Argue with the manager', 0, -3, .6, 'Fighting your bank rarely helps. They hold the money.']] },
    { id: 'supplier', t: 'Your main supplier goes bankrupt', need: 'run', opts: [['Switch to a backup supplier at once', .5, 1, 0, 'A backup supplier costs more but keeps you open.'], ['Wait and see', 0, -2, .55, 'Waiting leaves shelves empty and customers leave.'], ['Pass the higher cost on to customers', .2, -1, .3, 'Raising prices fast can lose customers. Do it gradually.']] }
  ];
  function crisis() {
    const s = st(), W = WD(), run = W.owned().filter(p => p.run);
    if (!run.length || s.cr || now() < s.nextCr) return; s.nextCr = now() + 24 * rint(12, 24);
    if (Math.random() > .55) return;
    const pool = CR.filter(c => c.need !== 'staff' || run.some(p => (p.staff || []).length)), c = pick(pool), p = pick(c.need === 'staff' ? run.filter(q => (q.staff || []).length) : run);
    s.cr = { id: c.id, place: p.id, t: now() };
    ui.toast('Crisis at ' + p.name + ': ' + c.t + '. Open the map to decide.', 'bad');
    const stage = document.querySelector('.m3-stage'); if (stage && ui.current() === 'map') openCrisis();
  }
  function openCrisis() {
    const s = st(), stage = document.querySelector('.m3-stage'); if (!s || !s.cr || !stage || stage.querySelector('.dl:not(.cr-box)') || stage.querySelector('.lv:not(.min)')) return;
    const c = CR.find(x => x.id === s.cr.id), p = WD().place(s.cr.place), box = stage.querySelector('.cr-box') || stage.appendChild(h('div', { class: 'dl cr-box' }));
    box.textContent = '';
    const m = DL().monthly(p), base = Math.max(200, Math.round(m.revenue));
    BW.put(box, h('div', { class: 'dl-h' }, BW.avatar('Mia Tanaka', 44, 'tension'), h('div', { class: 'grow' }, h('b', { text: 'Crisis: ' + c.t }), h('div', { class: 'muted small', text: p.name })), h('button', { class: 'x', type: 'button', onclick: () => box.remove() }, 'x')),
      h('div', { class: 'dl-log' }, h('div', { class: 'dl-m m' }, BW.avatar('Mia Tanaka', 26, 'ambitious'), h('div', null, h('small', { text: 'Mia' }), h('div', { text: 'Something went wrong at ' + p.name + ' and you must decide now. Each choice costs something. Monthly revenue here is about ' + F.usd(base) + '.' })))),
      h('div', { class: 'dl-o' }, c.opts.map((o, i) => h('button', { class: 'dl-b', type: 'button', onclick: () => decide(i, base, box) }, o[0] + (o[1] ? ' (about ' + F.usd(Math.round(base * o[1])) + ')' : '')))));
  }
  function decide(i, base, box) {
    const s = st(), c = CR.find(x => x.id === s.cr.id), p = WD().place(s.cr.place), o = c.opts[i], w = BW.bank.w();
    let cost = Math.round(base * o[1]), extra = 0, text = o[4];
    if (Math.random() < o[3]) { extra = Math.round(base * (c.id === 'lawsuit' ? 2.5 : 1.8)); text += ' It went wrong: an extra ' + F.usd(extra) + '.'; }
    const total = cost + extra; if (total > 0) { if (w.hand >= total) w.hand -= total; else { w.loan += total - w.hand; w.hand = 0; } ui.refreshTop(); }
    if (BW.rep && BW.rep.add && o[2]) BW.rep.add('crisis', o[2], null, c.t);
    if (c.id === 'strike' && i === 1 && Math.random() < .5) WD().setPlace(p.id, { staff: (p.staff || []).slice(Math.ceil(p.staff.length / 2)) });
    s.cr = null; box.remove(); ui.toast('Mia: ' + text + (total ? ' Total cost ' + F.usd(total) + '.' : ' It cost nothing.'), o[2] >= 0 && !extra ? 'good' : 'bad');
    if (BW.meta) BW.meta.add('crisis', 1); BW.save.commit();
  }
  { const og = ui.go; ui.go = function (name) { const r = og.apply(this, arguments); if (name === 'map') setTimeout(openCrisis, 700); return r; }; }
  if (BW.bus) BW.bus.on('travel', () => { const s = st(); if (s && s.cr && ui.current() === 'map') setTimeout(openCrisis, 400); });

  /* ---------- credit and invoices ---------- */
  r2.payable = () => { const s = WD().store(); return s ? s.pend.filter(e => e.k === 'ap').reduce((a, e) => a + e.amt, 0) : 0; };
  r2.receivable = () => { const s = WD().store(); return s ? s.pend.filter(e => e.k === 'recv').reduce((a, e) => a + e.amt, 0) : 0; };
  r2.creditLimit = () => Math.max(500, Math.round(Math.max(0, BW.bank.netWorth()) * .1));
  r2.buyOnCredit = function (S, g, n) {
    const px = A().buyPx(g, S.place) * n * 1.06, ap = r2.payable();
    if (ap + px > r2.creditLimit()) return A().say(S, 'm', 'Your supplier credit limit is ' + F.usd(r2.creditLimit()) + ' and you already owe ' + F.usd(ap) + '.');
    const inv = WD().store().inv, it = inv[g] || (inv[g] = { q: 0, cost: 0 }); it.cost = (it.cost * it.q + px) / (it.q + n); it.q += n; it.city = S.place.city;
    A().later('ap', { amt: Math.round(px), what: g }, [24 * 30, 24 * 30]);
    if (BW.meta) BW.meta.add('wholesale', px / 1.06);
    A().say(S, 'me', 'I will take ' + n + ' ' + g + ' on credit.'); A().say(S, 'm', 'You pay ' + F.usd(px) + ' in 30 days, 6 percent more than cash. Credit helps cash flow and costs money. Sell it before the bill is due.');
  };
  DL().pend.ap = e => { const w = BW.bank.w(); if (w.hand >= e.amt) w.hand -= e.amt; else { w.loan += e.amt - w.hand; w.hand = 0; } ui.refreshTop(); ui.toast('Supplier bill paid: ' + F.usd(e.amt) + ' for ' + e.what + '.', ''); };
  DL().pend.recv = e => { A().earn(e.amt); BW.sfx('coin'); ui.toast('A customer invoice was paid: ' + F.usd(e.amt) + '.', 'good'); };

  /* ---------- ledger per place ---------- */
  r2.ledger = function (pid, rev, cost) {
    const s = st(); if (!s) return; const d = BW.live.day(), L = s.pl[pid] || (s.pl[pid] = []);
    let row = L[L.length - 1]; if (!row || row.d !== d) { row = { d: d, r: 0, c: 0 }; L.push(row); if (L.length > 30) L.shift(); }
    row.r += rev; row.c += cost;
  };
  r2.pnl = pid => { const L = (st() && st().pl[pid]) || []; let r = 0, c = 0; L.forEach(x => { r += x.r; c += x.c; }); return { rev: r, cost: c, profit: r - c, days: L.length }; };

  /* ---------- daily ---------- */
  const PER = ['Bread', 'Pastries', 'Cakes', 'Cookies', 'Coffee', 'Eggs', 'Snacks', 'Rice'];
  function daily() {
    if (!WD().ready()) return; const s = st(); if (!s) return;
    const inv = WD().store().inv; let lost = 0;
    Object.keys(inv).forEach(g => { if (PER.indexOf(g) >= 0 && inv[g].q > 0) { const l = Math.ceil(inv[g].q * .12); inv[g].q -= l; lost += l; if (inv[g].q <= 0) delete inv[g]; } });
    if (lost) ui.toast('Spoilage: ' + lost + ' units of fresh goods went off. Sell perishables fast.', 'bad');
    if (BW.live.day() - s.last >= 3 && BW.game.gate(1) && Math.random() < .45) { s.last = BW.live.day(); rivalMove(); }
    crisis(); BW.save.commit();
  }
  if (BW.bus) BW.bus.on('day', daily);
  r2.openCrisis = openCrisis; r2.hasCrisis = () => !!(st() && st().cr);
})(window.BW);
