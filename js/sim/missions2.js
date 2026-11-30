/* Business World - missions from the simulation.
   1. Level milestones: every level goal (js/missions.js OBJ) can also be reached through the simulated world, so a
      level can be finished by any strategy: own shop or online store, buying a company, opening in another city.
      sim progress = player totals now - totals at level start (snapshot). missions.js takes the larger of map and sim.
   2. Dynamic missions: built every few days from the state of the world (best opportunity, rival entry, losses,
      supply outage, weak company for sale, net worth step). Each has a goal check, a deadline and a cash reward. */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const M2 = sim.missions2 = {};
  const TM = () => BW.TUNE.missions;
  let st = null;

  core.register('init', 'missions2', function () { st = core.mod('missions2'); st.snap = st.snap || {}; st.act = st.act || []; st.done = st.done || 0; st.nx = st.nx || 0; }, 18);

  const L = () => sim.ledger, O = () => sim.ops, N = () => sim.npc, MK = () => sim.market;
  const mine = (f) => O().list(Object.assign({ owner: 'P' }, f || {}));
  const rev = c => { const a = L().acct(c.id); return a ? a.R : 0; };
  const label = s => BW.TUNE.sectors[s].label;
  const an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
  const cityName = c => (BW.CITIES && BW.CITIES[c] && BW.CITIES[c].name ? BW.CITIES[c].name.split(',')[0] : c);

  /* ---------- player totals (cumulative, so progress = now - snapshot) ---------- */
  M2.totals = function (home) {
    const t = { rev: {}, units: {}, hired: 0, profit: 0, away: 0, bought: 0, open: {}, share: 0 };
    mine().forEach(c => {
      t.rev[c.s] = (t.rev[c.s] || 0) + rev(c);
      t.units[c.s] = (t.units[c.s] || 0) + c.sold;
      t.hired += c.hired || 0; t.bought += c.bought || 0;
      const a = L().acct(c.id); if (a) t.profit += a.R - a.E;
      if (home && c.c !== home) t.away += rev(c);
      if (c.open) { t.open[c.s] = 1; const inf = MK().info(c.c, c.s), sh = inf.shares.find(x => x.id === c.id); if (sh) t.share = Math.max(t.share, sh.share); }
    });
    return t;
  };
  const g = (o, k) => core.num(o && o[k]);
  /* level goal key -> sim progress since the level started */
  const METRIC = {
    wholesale: (n, s) => n.bought - s.bought,
    profit: (n, s) => n.profit - s.profit,
    shipped: (n, s) => n.away - s.away,
    shoprev: (n, s) => g(n.rev, 'retail') + g(n.rev, 'online') - g(s.rev, 'retail') - g(s.rev, 'online'),
    buildagency: n => (n.open.agency ? 1 : 0),
    contract: (n, s) => Math.floor(g(n.units, 'agency') - g(s.units, 'agency')),
    hire: (n, s) => n.hired - s.hired,
    buildfactory: n => (n.open.factory ? 1 : 0),
    order: (n, s) => Math.floor((g(n.units, 'factory') - g(s.units, 'factory')) / TM().unitsPerOrder),
    flip: (n, s) => Math.floor(g(n.units, 'estate') - g(s.units, 'estate')),
    develop: (n, s) => Math.floor(g(n.units, 'estate') - g(s.units, 'estate')),
    rentin: (n, s) => g(n.rev, 'estate') - g(s.rev, 'estate'),
    share25: n => (n.share >= 0.25 ? 1 : 0),
    broker: (n, s) => Math.floor(g(n.units, 'finance') - g(s.units, 'finance')),
    trade: (n, s) => Math.floor(g(n.units, 'finance') - g(s.units, 'finance')),
    advice: (n, s) => Math.floor(g(n.units, 'finance') - g(s.units, 'finance')),
    fund: (n, s) => Math.floor((g(n.units, 'finance') - g(s.units, 'finance')) / 5)
  };
  M2.METRIC_KEYS = Object.keys(METRIC);
  M2.snapLevel = function (id, home) { st.snap[id] = { home: home || null, t: M2.totals(home) }; };
  M2.levelProgress = function (id, k) {
    const f = METRIC[k], s = st.snap[id]; if (!f || !s) return 0;
    return Math.max(0, f(M2.totals(s.home), s.t));
  };

  /* ---------- dynamic missions ---------- */
  function add(m) {
    if (st.act.some(x => x.key === m.key)) return null;
    m.id = core.uid('ms'); m.t = core.state().h; m.until = core.day() + (m.days || TM().days);
    st.act.push(m);
    core.emit('MISSION_OFFERED', { mission: m.id, company: m.co || null, city: m.city || null }, m.cause || null, { title: m.title, reward: m.reward });
    return m;
  }
  const reward = base => Math.round(core.clamp(base, TM().reward[0], TM().reward[1]));
  function build() {
    const out = [];
    /* best opportunity where the player has nothing yet */
    let best = null;
    MK().list().forEach(i => { if (i.sellers === undefined) return; if (mine({ city: i.city, sector: i.sector, open: 1 }).length) return; if (!best || i.opportunity > best.opportunity) best = i; });
    if (best && best.opportunity > TM().minOpportunity) out.push({ key: 'open|' + best.city + '|' + best.sector, k: 'open', city: best.city, sector: best.sector, title: 'Open ' + an(label(best.sector).toLowerCase()) + ' business in ' + cityName(best.city), text: 'Buyers there are not getting what they want. Any way counts: start one or buy one.', reward: reward(N().startCost(best.sector) * 0.3) });
    /* own companies in trouble */
    mine({ open: 1 }).forEach(c => {
      const s = L().sheet(c.id);
      if (s.profit30 < 0 && core.state().h - c.t0 > 30 * 24) out.push({ key: 'rescue|' + c.id, k: 'rescue', co: c.id, title: 'Turn ' + c.n + ' profitable', text: 'It lost money last month. Price, staff, marketing, quality: fix it within the deadline.', reward: reward(-s.profit30 * 0.5) });
      const inf = MK().info(c.c, c.s), sh = inf.shares.find(x => x.id === c.id);
      if (inf.shares.length > 1 && sh && sh.share < TM().lowShare) out.push({ key: 'share|' + c.id, k: 'share', co: c.id, goal: TM().lowShare * 2, title: 'Win back customers for ' + c.n, text: 'Rivals took most of the market. Reach ' + Math.round(TM().lowShare * 200) + '% share.', reward: reward(s.revenue30 * 0.2) });
    });
    /* a weak NPC company that could be bought */
    const weak = O().list({ open: 1 }).filter(c => c.o !== 'P' && L().sheet(c.id).profit30 < 0).sort((a, b) => L().valuation(a.id) - L().valuation(b.id))[0];
    if (weak) out.push({ key: 'buy|' + weak.id, k: 'buy', co: weak.id, title: 'Take over ' + weak.n, text: 'It is losing money and its owner may sell. Make an offer, then make it work.', reward: reward(L().valuation(weak.id) * 0.1) });
    /* next net worth step */
    const nw = BW.bank ? BW.bank.netWorth() : L().netWorth('P'), step = Math.pow(10, Math.ceil(Math.log10(Math.max(1000, nw * 1.0001))));
    out.push({ key: 'nw|' + step, k: 'networth', goal: step, title: 'Reach a net worth of $' + step.toLocaleString('en-US'), text: 'Any strategy counts. The end goal is one trillion.', reward: reward(step * 0.01), days: TM().days * 3 });
    return out;
  }
  function check(m) {
    if (m.k === 'open') return mine({ city: m.city, sector: m.sector, open: 1 }).length > 0;
    if (m.k === 'rescue') { const c = O().get(m.co); return !!c && c.open && L().sheet(c.id).profit30 > 0 && c.o === 'P'; }
    if (m.k === 'share') { const c = O().get(m.co); if (!c || !c.open) return false; const sh = MK().info(c.c, c.s).shares.find(x => x.id === c.id); return !!sh && sh.share >= m.goal; }
    if (m.k === 'buy') { const c = O().get(m.co); return !!c && c.o === 'P'; }
    if (m.k === 'networth') return (BW.bank ? BW.bank.netWorth() : L().netWorth('P')) >= m.goal;
    if (m.k === 'supply') { const c = O().get(m.co); return !!c && c.sold - m.s0 >= m.goal; }
    return false;
  }
  M2.active = () => st.act.slice();
  M2.check = check;

  /* reactions: outages and betrayals create missions right away */
  core.on('SUPPLIER_FAILED', ev => {
    mine({ city: ev.ent.city, open: 1 }).filter(c => BW.TUNE.ops.stocked[c.s]).forEach(c => add({ key: 'supply|' + c.id + '|' + ev.id, k: 'supply', co: c.id, s0: c.sold, goal: Math.max(10, Math.round(c.y * ev.ctx.days * 0.6)), days: ev.ctx.days + 2, cause: ev.type, title: 'Keep ' + c.n + ' selling through the outage', text: 'Your main supplier is down. Order from another city or a factory.', reward: reward(L().sheet(c.id).revenue30 * 0.15) }));
  });
  core.on('PARTNER_BETRAYED_PLAYER', ev => {
    const c = mine({ city: ev.ent.city, sector: ev.ctx.sector, open: 1 })[0];
    if (c) add({ key: 'share|' + c.id, k: 'share', co: c.id, goal: 0.5, cause: ev.type, title: 'Beat ' + (N().get(ev.ent.npc) || {}).n + ' in ' + cityName(c.c), text: 'Your partner opened a rival business. Win half of the market.', reward: reward(L().sheet(c.id).revenue30 * 0.3) });
  });

  core.register('day', 'missions2', function () {
    if (!L().acct('P')) return;
    const d = core.day();
    st.act.slice().forEach(m => {
      if (check(m)) {
        st.act.splice(st.act.indexOf(m), 1); st.done++;
        L().post({ from: 'world', to: 'P', amt: m.reward, kind: 'other', memo: 'mission ' + m.k });
        core.emit('MISSION_DONE', { mission: m.id, company: m.co || null }, null, { title: m.title, reward: m.reward });
      } else if (m.until < d) {
        st.act.splice(st.act.indexOf(m), 1);
        core.emit('MISSION_FAILED', { mission: m.id, company: m.co || null }, null, { title: m.title });
      }
    });
    if (d >= st.nx && st.act.length < TM().maxActive) {
      st.nx = d + TM().everyDays;
      build().slice(0, TM().maxActive - st.act.length).forEach(add);
    }
  }, 45);

  /* ---------- browser: level goals accept sim progress ---------- */
  function hookGame() {
    const ms = BW.missions; if (!ms || ms.__sim) return;
    ms.__sim = 1;
    const prog = ms.progress;
    ms.progress = function (id) {
      const rows = prog.apply(this, arguments);
      try {
        if (!core.ensure() || !st.snap[id]) return rows;
        rows.forEach(r => { const v = M2.levelProgress(id, r.k); if (v > r.cur) { r.cur = Math.min(r.n, v); r.done = v >= r.n; r.sim = 1; } });
      } catch (e) { console.error('[missions2] progress', e); }
      return rows;
    };
    if (BW.bus) BW.bus.on('levelstart', id => { try { if (core.ensure() && L().acct('P')) M2.snapLevel(id, BW.travel ? BW.travel.here() : null); } catch (e) { console.error('[missions2] snap', e); } });
  }
  M2.hookGame = hookGame;
  /* missions.js loads after the sim files: hook once everything is loaded */
  if (typeof window !== 'undefined') { hookGame(); setTimeout(hookGame, 0); if (BW.bus) BW.bus.on('hour', hookGame); }
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
