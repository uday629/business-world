/* Business World - the level dashboard on top of the map.
   A running level is no longer a separate page: its screens (lesson, sim, exam, results: js/game.js) are drawn inside a glass overlay over the map,
   so the map stays visible behind the cards. Left column: level information, mission goals, live chatter (Uday, Mia, the rival, people of the city).
   The arrow minimizes the dashboard so you can use the map, the tab at the bottom brings it back. Shortcuts open Boogle, WikiBiz, FaceBiz and other pages,
   and a "Back to level" button returns. ui.go('play') is wrapped: while a level runs it opens this overlay instead of the old page. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, lv = BW.lvmap = { min: false, ret: false };
  const S = () => BW.save.d;
  const origGo = ui.go;
  let body = null, clean = null, box = null, timer = 0, lines = [], lastPh = '';

  /* ---------- chatter: people comment on the level, like a second person talking to you ---------- */
  const POOL = {
    store: [['mia', 'Customers read your product page before they buy. Clear words beat big promises.'], ['uday', 'Profit is what is left after every cost. Watch refunds and shipping, they eat margin quietly.'], ['cust', 'The delivery took too long, I almost cancelled.'], ['cust', 'Nice price and the photos match the product. I will order again.'], ['rival', 'I just cut my prices. Let us see who still has a business in a month.'], ['mia', 'Check the city report on Boogle: what do people here lack? That is your product.']],
    agency: [['uday', 'A client pays for results, not for hours. Measure before you promise.'], ['mia', 'Your team can only run as many jobs as it has people. Do not overbook.'], ['cust', 'We need more customers, but our last agency only sent reports.'], ['rival', 'I heard a client left you for a cheaper agency. Cheap is not always good.'], ['uday', 'Ask every new client for a deposit. Slow payers cost more than they earn.']],
    factory: [['uday', 'A factory earns when it runs full. Idle machines still cost rent and wages.'], ['mia', 'Raw material prices change with the news. A strike somewhere can raise your cost next week.'], ['cust', 'Can you deliver 500 units by Friday? Our shelves are empty.'], ['rival', 'Quality complaints are going around about a factory in your city. Make sure it is not yours.'], ['uday', 'Know your break-even: how many units must you sell before the first dollar of profit?']],
    estate: [['uday', 'Property is local. The same house is worth different money in two cities.'], ['mia', 'Rent minus costs, divided by price: that is your yield. Compare it before you buy.'], ['cust', 'I love the flat but the rent is too high for my salary.'], ['rival', 'Another buyer is looking at the same building. Do not rush, check the papers.'], ['uday', 'Debt makes a good deal bigger and a bad deal fatal. Keep a cash reserve.']],
    stocks: [['uday', 'Prices follow news in the short run and results in the long run.'], ['mia', 'A fair-value gap is an opinion. Check two sources before you act.'], ['cust', 'I want to invest but I am scared of losing everything.'], ['rival', 'Everyone is buying this stock. That is exactly when I get careful.'], ['uday', 'Diversify. One company can fall to zero, an index rarely does.']]
  };
  function say() {
    if (!box || !box.isConnected) return;
    const L = BW.game.level(S().run.level), pool = POOL[L.track] || POOL.store, p = pool[Math.floor(Math.random() * pool.length)];
    let who = p[0], name, ava;
    if (who === 'uday') { name = 'Uday'; ava = BW.avatar(BW.CHARS.uday.name, 30, 'ambitious'); }
    else if (who === 'mia') { name = 'Mia'; ava = BW.avatar('Mia Tanaka', 30, 'ambitious'); }
    else if (who === 'rival') { const c = BW.CHARS.imani; name = c ? c.name : 'Imani Carter'; ava = BW.avatar(name, 30, 'tension'); }
    else { const W = BW.world, hk = BW.travel && BW.travel.here(), ppl = W.ready() ? W.people(hk || 'maple') : [], q = ppl.length ? ppl[Math.floor(Math.random() * ppl.length)] : null; if (q) { name = q.name; ava = W.avatar(q.id, 30); } else { name = 'A customer'; ava = BW.avatar('Customer', 30); } }
    lines.push({ name: name, ava: ava, text: p[1] }); if (lines.length > 7) lines.shift();
    drawChat();
  }
  let chatEl = null;
  function drawChat() { if (!chatEl) return; chatEl.textContent = ''; BW.put(chatEl, lines.map(l => h('div', { class: 'lv-msg' }, l.ava.cloneNode(true), h('div', null, h('b', { text: l.name }), h('div', { text: l.text }))))); chatEl.scrollTop = chatEl.scrollHeight; }

  /* ---------- left column: level information and data ---------- */
  function info(L, run) {
    const T = BW.game.TRACK[L.track], d = S();
    return h('div', { class: 'lv-side' },
      h('div', { class: 'lv-k', text: 'Level ' + L.id + ' . ' + T.name }), h('h2', { text: L.title }), h('div', { class: 'muted small', text: L.sub }),
      h('div', { class: 'lv-goal', text: L.goalText || '' }),
      L.learn ? h('ul', { class: 'lv-learn' }, L.learn.map(x => h('li', { text: x }))) : null,
      BW.missions && BW.world.ready() ? h('div', null, h('div', { class: 'lbl', text: 'Mission goals (map)' }), BW.missions.rowsEl(BW.missions.progress(L.id))) : null,
      run.sim && run.sim.mapnote && run.sim.mapnote.length ? h('div', null, h('div', { class: 'lbl', text: 'From your map business' }), h('ul', { class: 'lv-learn' }, run.sim.mapnote.map(x => h('li', { text: x })))) : null,
      h('div', { class: 'lv-stats' }, h('div', null, h('small', { text: 'CASH' }), h('b', { text: F.usd(BW.bank.w().hand) })), h('div', null, h('small', { text: 'STAGE' }), h('b', { text: run.phase })), h('div', null, h('small', { text: 'STARS' }), h('b', { text: BW.game.stars() + ' / 48' }))),
      h('div', { class: 'lbl', text: 'Talk' }), (chatEl = h('div', { class: 'lv-chat' })));
  }
  function bar(L) {
    const go = (name, t) => h('button', { class: 'lv-link', type: 'button', onclick: () => lv.visit(name) }, t);
    return h('div', { class: 'lv-bar' },
      h('button', { class: 'lv-arrow', type: 'button', title: 'Hide or show the dashboard', onclick: () => lv.toggle() }, h('span', { text: '' })),
      h('b', { class: 'lv-title', text: 'Level ' + L.id + ': ' + L.title }),
      h('div', { class: 'lv-links' }, go('bugle', 'Boogle'), go('wiki', 'WikiBiz'), go('feed', 'FaceBiz'), go('accounts', 'Accounts'), go('bank', 'Banks')));
  }

  /* ---------- open / refresh / toggle ---------- */
  lv.open = function () {
    const d = S(); if (!d.run) return origGo.call(ui, 'play');
    lv.ret = true;
    let stage = document.querySelector('.m3-stage');
    if (!stage || ui.current() !== 'map') { origGo.call(ui, 'map'); stage = document.querySelector('.m3-stage'); }
    if (!stage) return;
    const L = BW.game.level(d.run.level);
    const keep = box && box.isConnected && box.parentNode === stage;
    if (clean) { try { clean(); } catch (e) { /* view gone */ } clean = null; }
    if (!keep) {
      stage.querySelectorAll('.lv,.lv-tab').forEach(e => e.remove());
      box = h('div', { class: 'lv' + (lv.min ? ' min' : '') }); stage.appendChild(box);
    }
    box.textContent = '';
    body = h('div', { class: 'lv-main' });
    BW.put(box, bar(L), info(L, d.run), body);
    stage.classList.add('lv-on');
    clean = BW.views.play.render(body) || null;
    ui.hubEl.setAttribute('data-v', 'map');
    ui.topTitle.textContent = 'Level ' + L.id + ': ' + L.title;
    if (BW.rich && body) { /* the text enhancer runs on #view redraws */ }
    if (d.run.phase !== lastPh) { lastPh = d.run.phase; say(); }
    clearInterval(timer); timer = setInterval(() => { if (!box || !box.isConnected || lv.min) return; say(); }, 28000);
    drawChat();
    lv.tab(stage);
  };
  /* the small tab that brings the dashboard back after you left it for the map */
  lv.tab = function (stage) {
    stage = stage || document.querySelector('.m3-stage'); if (!stage) return;
    stage.querySelectorAll('.lv-tab').forEach(e => e.remove());
    if (!S().run || (box && box.isConnected && !lv.min)) return;
    const L = BW.game.level(S().run.level);
    stage.appendChild(h('button', { class: 'lv-tab', type: 'button', onclick: () => { lv.min = false; lv.open(); } }, 'Level ' + L.id + ' dashboard'));
  };
  lv.toggle = function () {
    lv.min = !lv.min; if (box) box.classList.toggle('min', lv.min);
    const stage = document.querySelector('.m3-stage'); if (stage) stage.classList.toggle('lv-on', !lv.min);
    lv.tab();
  };
  lv.visit = function (name) { lv.ret = true; origGo.call(ui, name); backBtn(name); };
  function backBtn(name) {
    if (!S().run || !lv.ret || name === 'map' || name === 'play') return;
    ui.viewEl.appendChild(h('button', { class: 'lv-back', type: 'button', onclick: () => { lv.min = false; lv.open(); } }, 'Back to level ' + S().run.level));
  }

  ui.go = function (name, arg) {
    if (name === 'play') return lv.open();
    if (name === 'map') { box = null; clearInterval(timer); lv.ret = !!S().run && lv.ret; }
    const r = origGo.call(ui, name, arg);
    if (name === 'map') { setTimeout(() => { const st = document.querySelector('.m3-stage'); if (st) st.classList.remove('lv-on'); lv.tab(st); }, 0); }
    else backBtn(name);
    return r;
  };
})(window.BW);
