/* Business World - World Business panel: player UI for the simulation engine (js/sim/*).
   BW.simpanel.open(tab) / close(). Tabs: over, co, mkt, riv, his. Does no work while closed (only 5 bus listeners
   that toast at most once per type per game day). Every action that moves player money runs inside
   BW.sim.bridge.act() followed by BW.save.commit(). */
(function (BW) {
  'use strict';
  const h = BW.h, put = BW.put, F = BW.fmt;
  const P = BW.simpanel = {};
  let api = null, tab = 'over', mcity = null, pactKey = '';
  const TABS = [{ v: 'over', l: 'Overview' }, { v: 'co', l: 'My companies' }, { v: 'mkt', l: 'Markets' }, { v: 'riv', l: 'Rivals' }, { v: 'his', l: 'History' }];

  const S = () => BW.sim, ui = () => BW.ui;
  const sector = s => (BW.TUNE.sectors[s] ? BW.TUNE.sectors[s].label : s);
  const cityName = k => (BW.CITIES && BW.CITIES[k] ? BW.CITIES[k].name.split(',')[0] : k);
  const toast = (t, k) => { if (ui() && ui().toast) ui().toast(t, k); };
  const hand = () => { const d = BW.save && BW.save.d; return d && d.wallet ? d.wallet.hand : 0; };
  const ready = () => { const s = S(); return !!(s && s.core && s.core.ensure() && s.ledger && s.ledger.acct('P')); };
  /* player money action: cash mirror, then save */
  function act(fn) { const r = S().bridge.act(fn); BW.save.commit(); return r; }
  function who(id) {
    if (id === 'P') return 'You';
    const p = S().npc.get(id); return p ? p.n : id;
  }
  const num = (n, d) => (Math.abs(n) >= 100 ? F.num(n) : (+n).toFixed(d == null ? 1 : d));
  const lbl = t => h('span', { class: 'muted small', text: t });
  const stat = (k, v) => h('div', { class: 'small' }, lbl(k + ' '), h('b', { text: v }));
  const sec = (t, kids) => h('div', { class: 'card' }, h('h3', { text: t }), kids);
  const empty = t => h('p', { class: 'muted small', text: t });
  const bar = (f, cls) => ui().bar(f, cls);
  const mini = (name, v) => h('div', { class: 'row small', style: { gap: '6px' } }, h('span', { class: 'muted', style: { width: '56px' }, text: name }), h('div', { style: { width: '70px' } }, bar(v)), h('span', { text: Math.round(v * 100) }));

  /* ---------- open / close / render ---------- */
  P.open = function (t) {
    if (t && TABS.some(x => x.v === t)) tab = t;
    if (api && !api.done) { render(); return; }
    api = ui().modal({ title: 'World Business', icon: 'money_bag', wide: true, body: h('div'), buttons: [{ label: 'Close', cls: 'primary' }], onClose: () => { api = null; } });
    render();
  };
  P.close = function () { if (api) { const a = api; api = null; a.close(); } };
  P.isOpen = () => !!(api && !api.done);

  function render() {
    if (!api || api.done) return;
    const body = api.body, top = body.scrollTop;
    body.textContent = '';
    const bar0 = ui().seg(TABS, tab, v => { tab = v; render(); body.scrollTop = 0; });
    if (!ready()) { put(body, bar0, empty('The business world is starting...')); return; }
    let view;
    try { view = ({ over: vOver, co: vCo, mkt: vMkt, riv: vRiv, his: vHis })[tab](); }
    catch (e) { if (window.console) console.error('[simpanel]', e); view = empty('This tab could not be drawn.'); }
    put(body, bar0, view);
    body.scrollTop = top;
  }
  const again = () => render();
  const reply = (ok, yes, no) => { toast(ok ? yes : no, ok ? 'good' : 'bad'); again(); };

  /* ---------- Overview ---------- */
  function vOver() {
    const s = S(), core = s.core, g = BW.bank ? BW.bank.netWorth() : s.ledger.netWorth('P'), goal = BW.TUNE.wealth.goal;
    const out = h('div', { class: 'grid2' });
    put(out, sec('Net worth', [
      h('div', { class: 'row between' }, h('b', { text: F.usd(g) }), lbl('goal ' + (goal >= 1e12 ? '$' + (goal / 1e12) + ' trillion' : F.usd(goal)))),
      bar(Math.min(1, Math.max(0, g / goal))),
      stat('Hand cash', F.usd(hand())), stat('Day', String(core.day()))]));
    /* missions */
    const ms = s.missions2 ? s.missions2.active() : [], day = core.day();
    put(out, sec('Missions', ms.length ? ms.map(m => h('div', { class: 'small' }, h('b', { text: m.title }), h('div', { class: 'muted', text: m.text }),
      h('div', null, lbl('Reward '), h('b', { text: F.usd(m.reward) }), lbl('   Days left '), h('b', { text: String(Math.max(0, m.until - day)) })))) : empty('No active missions.')));
    /* pending events */
    const pend = s.events.pending();
    put(out, sec('Decisions', pend.length ? pend.map(p => {
      const def = s.events.def(p.def); if (!def) return null;
      const co = s.ops.get(p.ent);
      const title = String(def.title || def.id).replace(/\{(\w+)\}/g, (m, k) => (k === 'company' && co ? co.n : k === 'city' ? cityName(co ? co.c : String(p.ent).split('|')[0]) : k === 'sector' ? sector(co ? co.s : String(p.ent).split('|')[1]) : m));
      return h('div', { class: 'small' }, h('b', { text: title }), h('div', { class: 'muted', text: 'Days left ' + Math.max(0, p.until - day) }),
        h('div', { class: 'row wrap' }, (def.choices || []).map(c => ui().btn(c.label, () => reply(act(() => s.events.choose(p.id, c.id)), 'Decision made.', 'That choice is no longer available.'), 'sm'))));
    }) : empty('Nothing waits for your decision.')));
    /* acquisition offers to the player */
    const offs = s.npc.offers().filter(x => { const c = s.ops.get(x.co); return c && c.o === 'P'; });
    put(out, sec('Offers for your companies', offs.length ? offs.map(x => {
      const c = s.ops.get(x.co);
      return h('div', { class: 'small' }, h('b', { text: who(x.from) + ' offers ' + F.usd(x.price) + ' for ' + c.n }), h('div', { class: 'muted', text: 'Worth about ' + F.usd(s.ledger.valuation(c.id)) }),
        h('div', { class: 'row' }, ui().btn('Accept', () => reply(act(() => s.npc.respond(x.id, true)), 'Sold.', 'The deal fell through.'), 'sm primary'),
          ui().btn('Decline', () => { act(() => s.npc.respond(x.id, false)); again(); }, 'sm ghost')));
    }) : empty('No offers right now.')));
    /* news */
    const news = s.media ? s.media.feed({ player: true }, 8) : [];
    put(out, sec('Your news', news.length ? news.map(n => h('div', { class: 'small' }, h('b', { text: n.title }), h('div', { class: 'muted', text: 'Day ' + core.day(n.t) + '. ' + n.text }))) : empty('Nothing yet.')));
    return out;
  }

  /* ---------- My companies ---------- */
  function vCo() {
    const s = S(), TO = BW.TUNE.ops, wrap = h('div');
    const all = s.ops.list({ owner: 'P' }), open = all.filter(c => c.open), closed = all.filter(c => !c.open);
    if (!open.length) put(wrap, empty('You have no open companies. Open one in the Markets tab.'));
    open.forEach(c => put(wrap, coCard(c, s, TO)));
    if (closed.length) put(wrap, h('h3', { text: 'Closed' }), closed.map(c => h('div', { class: 'card muted small', style: { opacity: '.55' }, text: c.n + ' - ' + sector(c.s) + ' in ' + cityName(c.c) })));
    return wrap;
  }
  function coCard(c, s, TO) {
    const sh = s.ops.sheet(c.id) || {}, sc = BW.TUNE.sectors[c.s], stocked = !!TO.stocked[c.s];
    const set = (fn, yes) => () => reply(act(() => fn() !== false), yes || 'Done.', 'That did not work.');
    const days = TO.restockDays;
    const units = c.y > 0 ? c.y * days : c.staff * sc.capacityPerStaff * days;
    const stats = h('div', { class: 'row wrap', style: { gap: '14px' } },
      stat('City', cityName(c.c)), stat('Sector', sector(c.s)), stat('Price', F.usd2(c.p)), stat('Quality', c.q.toFixed(2)), stat('Staff', String(c.staff)),
      stocked ? stat('Stock', num(c.stock, 0)) : null, stat('Marketing/day', F.usd(c.mkt)), stat('Revenue 30d', F.usd(sh.revenue30 || 0)),
      stat('Profit 30d', F.usd(sh.profit30 || 0)), stat('Cash', F.usd(sh.cash || 0)), stat('Market share', F.pct(sh.share || 0, 0)), stat('Autopilot', c.auto ? 'on' : 'off'));
    const b = (t, fn, cls) => ui().btn(t, fn, 'sm ' + (cls || 'ghost'));
    return h('div', { class: 'card' }, h('h3', { text: c.n }), stats,
      h('div', { class: 'row wrap' }, lbl('Price'), b('-5%', set(() => s.ops.setPrice(c.id, c.p * 0.95))), b('+5%', set(() => s.ops.setPrice(c.id, c.p * 1.05))),
        lbl('Staff'), b('Hire 1', set(() => s.ops.hire(c.id, 1))), b('Fire 1', set(() => s.ops.fire(c.id, 1)))),
      h('div', { class: 'row wrap' }, lbl('Marketing per day'), [0, 100, 500, 2000].map(v => b(F.usd(v), set(() => s.ops.setMarketing(c.id, v)), c.mkt === v ? 'primary' : 'ghost'))),
      h('div', { class: 'row wrap' },
        b('Upgrade quality (' + F.usd(TO.qualityStepCost) + ')', set(() => s.ops.upgrade(c.id), 'Quality raised.')),
        stocked ? b('Restock ' + num(units, 0) + ' units', set(() => s.ops.restock(c.id, units) > 0, 'Stock ordered.')) : null,
        b('Autopilot ' + (c.auto ? 'off' : 'on'), set(() => s.npc.autopilot(c.id, !c.auto))),
        ui().btn('Close', async () => { if (await ui().confirm('Close ' + c.n + '? Its cash comes back to you, stock is sold at a loss.', 'Close it', true)) reply(act(() => s.npc.withdraw('P', c.id)), 'Company closed.', 'Could not close it.'); }, 'sm danger')));
  }

  /* ---------- Markets ---------- */
  function vMkt() {
    const s = S(), wrap = h('div'), keys = Object.keys(BW.CITIES || {});
    if (!mcity || keys.indexOf(mcity) < 0) mcity = BW.travel && BW.travel.here ? BW.travel.here() : keys[0];
    if (keys.indexOf(mcity) < 0) mcity = keys[0];
    const sel = h('select', { class: 'btn ghost', onchange: e => { mcity = e.target.value; render(); } }, keys.map(k => h('option', { value: k, selected: k === mcity, text: BW.CITIES[k].name })));
    put(wrap, h('div', { class: 'row' }, h('b', { text: 'City' }), sel, lbl('Hand cash ' + F.usd(hand()))));
    s.market.sectors().forEach(sk => {
      const inf = s.market.info(mcity, sk); if (!inf) return;
      const cost = Math.round(s.npc.startCost(sk) * 1.5), can = hand() >= cost;
      const cos = s.ops.inMarket(mcity, sk), share = {};
      inf.shares.forEach(x => { share[x.id] = x.share; });
      const rows = cos.map(c => h('tr', null, h('td', { text: c.n }), h('td', { text: who(c.o) }), h('td', { text: F.pct(share[c.id] || 0, 0) }), h('td', { text: F.usd2(c.p) }),
        h('td', null, c.o === 'P' ? lbl('yours') : (() => {
          const price = Math.round(s.ledger.valuation(c.id) * 1.3);
          return ui().btn('Make offer ' + F.usd(price), () => { const ok = act(() => s.npc.buy('P', c.id, price)); reply(ok, 'You bought ' + c.n + '.', 'The owner refused, or you cannot pay ' + F.usd(price) + '.'); }, 'sm ghost');
        })())));
      put(wrap, h('div', { class: 'card' }, h('div', { class: 'row between wrap' }, h('h3', { text: sector(sk) }),
        ui().btn('Open here (' + F.usd(cost) + ')', () => openHere(sk, cost), 'sm primary' + (can ? '' : ' ghost'))),
        h('div', { class: 'row wrap', style: { gap: '14px' } }, stat('Demand/day', num(inf.demand, 0)), stat('Avg price', F.usd2(inf.price)), stat('Sellers', String(inf.sellers)), stat('Unmet', num(inf.unmet, 0)), stat('Opportunity', inf.opportunity.toFixed(2))),
        cos.length ? h('table', { class: 'tbl' }, h('tr', null, ['Company', 'Owner', 'Share', 'Price', ''].map(x => h('th', { text: x }))), rows) : empty('No sellers here yet.')));
    });
    return wrap;
  }
  function openHere(sk, cost) {
    const s = S();
    if (hand() < cost) { toast('You need ' + F.usd(cost) + ' in hand cash.', 'bad'); return; }
    const nm = prompt('Name your new business', 'Your ' + sector(sk));
    if (nm == null) return;
    const co = act(() => { const c = s.ops.create({ owner: 'P', name: String(nm).trim() || 'Your ' + sector(sk), sector: sk, city: mcity, cash: cost }); if (c) c.auto = 1; return c; });
    reply(!!co, 'Business opened in ' + cityName(mcity) + '.', 'Could not open it.');
  }

  /* ---------- Rivals ---------- */
  function vRiv() {
    const s = S(), wrap = h('div'), mine = s.ops.list({ owner: 'P', open: 1 });
    const mk = [], seen = {};
    mine.forEach(c => { const k = c.c + '|' + c.s; if (!seen[k]) { seen[k] = 1; mk.push({ k: k, c: c.c, s: c.s }); } });
    if (!seen[pactKey]) pactKey = mk.length ? mk[0].k : '';
    put(wrap, h('div', { class: 'row wrap' }, h('b', { text: 'Pact market' }), mk.length ?
      h('select', { class: 'btn ghost', onchange: e => { pactKey = e.target.value; } }, mk.map(m => h('option', { value: m.k, selected: m.k === pactKey, text: sector(m.s) + ' in ' + cityName(m.c) }))) : lbl('Open a company first.')));
    const list = s.npc.list().map(p => ({ p: p, nw: s.ledger.netWorth(p.id) })).sort((a, b) => b.nw - a.nw).slice(0, 30);
    const rows = list.map(x => {
      const p = x.p, r = s.npc.rel(p.id, 'P'), n = s.ops.list({ owner: p.id, open: 1 }).length;
      const pk = s.npc.pacts(p.id).filter(k => k.a === 'P' || k.b === 'P');
      return h('tr', null, h('td', { text: p.n }), h('td', { text: cityName(p.c) }), h('td', { text: F.k(x.nw) }), h('td', { text: String(n) }),
        h('td', null, mini('Trust', r.tr), mini('Rivalry', r.ri), mini('Hostile', r.ho)),
        h('td', { class: 'small', text: pk.length ? pk.map(k => sector(k.s) + ' ' + cityName(k.c)).join(', ') : '-' }),
        h('td', null, ui().btn('Propose pact', () => propose(p), 'sm ghost' )));
    });
    put(wrap, h('table', { class: 'tbl' }, h('tr', null, ['Rival', 'Home', 'Net worth', 'Companies', 'How they see you', 'Pacts', ''].map(x => h('th', { text: x }))), rows));
    return wrap;
  }
  function propose(p) {
    const s = S(), m = pactKey.split('|');
    if (m.length < 2) { toast('Open a company first.', 'bad'); return; }
    const r = s.npc.rel(p.id, 'P');
    if (r.tr > 0.45 && p.tr.hon > 0.4) {
      const k = act(() => s.npc.pact(p.id, 'P', m[0], m[1]));
      reply(!!k, p.n + ' agreed to a pact.', 'You already have a pact in that market.');
    } else {
      act(() => s.npc.adjust(p.id, 'P', 'su', 0.05, 'pact refused'));
      toast(p.n + ' refused the pact.', 'bad'); again();
    }
  }

  /* ---------- History ---------- */
  function names(e) {
    const s = S(), out = [];
    for (const k in e.ent) {
      const v = e.ent[k]; if (typeof v !== 'string' || out.length >= 3) continue;
      let t = null;
      if (v === 'P') t = 'You'; else if (s.ops.get(v)) t = s.ops.get(v).n; else if (s.npc.get(v)) t = s.npc.get(v).n; else if (BW.CITIES && BW.CITIES[v]) t = cityName(v);
      if (t && out.indexOf(t) < 0) out.push(t);
    }
    return out.join(', ');
  }
  function vHis() {
    const s = S(), ev = s.core.history({ limit: 40 });
    if (!ev.length) return empty('Nothing has happened yet.');
    return h('div', null, ev.map(e => h('div', { class: 'small row', style: { gap: '8px' } }, h('span', { class: 'muted', style: { width: '56px' }, text: 'Day ' + s.core.day(e.t) }),
      h('b', { text: e.type.toLowerCase().replace(/_/g, ' ') }), h('span', { class: 'muted', text: names(e) }))));
  }

  /* ---------- toasts for sim events (one per type per game day) ---------- */
  const lastDay = {};
  let pend = 0;
  function later() { if (pend) return; pend = setTimeout(() => { pend = 0; render(); }, 60); }
  const WORDS = {
    EVENT_CHOICE: ['A decision is waiting for you. Tap to open.', 'over'], ACQUISITION_OFFER: ['Someone made an offer for one of your companies.', 'over'],
    MISSION_OFFERED: ['A new mission is available.', 'over'], MISSION_DONE: ['Mission complete. Reward paid.', 'over'],
    PARTNER_BETRAYED_PLAYER: ['A partner broke your pact and entered your market.', 'riv']
  };
  function hook(type) {
    if (!BW.bus) return;
    BW.bus.on('sim:' + type, ev => {
      const s = S(); if (!s || !s.core.state() || s.core.state().quiet) return;
      if (type === 'ACQUISITION_OFFER' && ev.ent.to !== 'P') return;
      if (P.isOpen()) { later(); return; }
      const d = s.core.day(); if (lastDay[type] === d) return; lastDay[type] = d;
      toast(WORDS[type][0]);
      const el = ui().toastsEl && ui().toastsEl.lastChild;
      if (el) { el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer'; el.addEventListener('click', () => { el.remove(); P.open(WORDS[type][1]); }); }
    });
  }
  Object.keys(WORDS).forEach(hook);
  if (BW.bus) BW.bus.on('day', () => { if (P.isOpen()) render(); });
})(window.BW = window.BW || {});
