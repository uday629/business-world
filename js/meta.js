/* Business World - hooks, mystery and the endless game.
   Daily goals with a streak, achievements and titles, near-miss feedback and an auto hint after failed exams, rankings among the rich,
   "The Whisper File" (one mystery, clues collected through play, answers revealed in three stages), and after Level 16 an endless mode:
   weekly contracts and 90-day seasons. Nothing here changes level balance (sims, exams, audit and bot untouched).
   Counters are fed with BW.meta.note(kind, amount): earn, job, papers, spotted, report, trip, quiz, buy, build, hire, tenant, recover, scammed.
   Saved in world.store().meta. All numbers are GAME values; the mystery is fiction. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, meta = BW.meta = {};
  const WD = () => BW.world, LW = () => BW.live.W();
  const pick = (r, a) => a[Math.floor(r.next() * a.length)];
  const passed = () => BW.game.gateCount();
  const lvl = id => BW.game.gate(id);

  const st = function () {
    const s = WD().store(); if (!s) return null;
    return s.meta || (s.meta = { v: 1, ct: {}, goals: null, gday: -1, streak: 0, best: 0, ok: 0, ach: {}, vis: {}, season: 0, contracts: null, cweek: -1, pts: 0, hint: {} });
  };

  /* ---------- counters ---------- */
  meta.note = function (kind, n) {
    if (!WD().ready()) return; const m = st(); if (!m) return;
    if (kind === 'trip') m.vis[n] = 1;
    m.ct[kind] = (m.ct[kind] || 0) + (kind === 'earn' ? Math.min(1000, n || 0) : 1);
    check();
  };
  const ct = k => { const m = st(); return m ? (m.ct[k] || 0) : 0; };
  meta.ct = ct; meta.all = () => Object.assign({}, (st() || { ct: {} }).ct);
  /* add an amount to a counter (money or counts) without the 1000 cap of note('earn') */
  meta.add = function (kind, n) { if (!WD().ready()) return; const m = st(); if (!m) return; m.ct[kind] = (m.ct[kind] || 0) + (n || 0); check(); };

  /* ---------- daily goals ---------- */
  const GOALS = [
    { k: 'earn', t: n => 'Earn ' + F.usd(n) + ' from work or deals', n: [150, 250, 400], r: n => n * .25 },
    { k: 'job', t: () => 'Do a job for a shop', n: [1], r: () => 40 },
    { k: 'papers', t: () => 'Check ownership papers before a deal', n: [1], r: () => 40 },
    { k: 'report', t: () => 'Read a Boogle city report', n: [1], r: () => 30 },
    { k: 'trip', t: () => 'Travel to another city', n: [1], r: () => 50, need: () => ct('earn') > 400 },
    { k: 'quiz', t: () => 'Answer a business question correctly', n: [1], r: () => 40 },
    { k: 'spotted', t: () => 'Catch a seller with bad papers', n: [1], r: () => 80 },
    { k: 'hire', t: () => 'Hire someone', n: [1], r: () => 80, need: () => lvl(5) },
    { k: 'build', t: () => 'Build or add a floor', n: [1], r: () => 100, need: () => lvl(5) }
  ];
  const day = () => BW.live.day();
  function roll() {
    const m = st(), d = day(); if (m.gday === d) return;
    if (m.goals) { if (m.goals.some(g => g.done)) { m.streak += 1; m.best = Math.max(m.best, m.streak); if ([3, 7, 14, 30].indexOf(m.streak) >= 0) { const b = 100 * m.streak; BW.bank.w().hand += b; ui.refreshTop(); ui.toast('Streak of ' + m.streak + ' days! Bonus ' + F.usd(b) + '.', 'good'); } } else m.streak = 0; }
    const r = new BW.RNG((LW().seed ^ (d * 2654435761)) >>> 0), pool = GOALS.filter(g => !g.need || g.need()), out = [];
    while (out.length < 3 && pool.length) { const g = pool.splice(Math.floor(r.next() * pool.length), 1)[0], n = pick(r, g.n); out.push({ k: g.k, n: n, snap: ct(g.k), done: 0, reward: Math.round(g.r(n) * (1 + passed() * .12) / 5) * 5, i: GOALS.indexOf(g) }); }
    m.goals = out; m.gday = d; BW.save.commit();
  }

  /* ---------- achievements and titles (best one last) ---------- */
  const ACH = [
    ['hustler', 'Hustler', 'Earn $1,000 in total', () => ct('earn') >= 1000],
    ['scout', 'Scout', 'Read 3 city reports', () => ct('report') >= 3],
    ['spotter', 'Scam Spotter', 'Catch 3 sellers with bad papers', () => ct('spotted') >= 3],
    ['globe', 'Globetrotter', 'Visit 5 different cities', () => Object.keys(st().vis).length >= 5],
    ['landlord', 'Landlord', 'Rent a place out', () => ct('tenant') >= 1],
    ['builder', 'Builder', 'Build something', () => ct('build') >= 1],
    ['boss', 'Boss', 'Hire your first employee', () => ct('hire') >= 1],
    ['detective', 'Detective', 'Get money back through the police', () => ct('recover') >= 1],
    ['quiz', 'Quiz Master', 'Answer 5 business questions correctly', () => ct('quiz') >= 5],
    ['survivor', 'Survivor', 'Get scammed, then earn it back', () => ct('scammed') >= 1 && ct('earn') >= 3000],
    ['mil', 'Millionaire', 'Reach $1 million net worth', () => BW.bank.netWorth() >= 1e6],
    ['bil', 'Billionaire', 'Reach $1 billion net worth', () => BW.bank.netWorth() >= 1e9],
    ['sand', 'Endless', 'Pass all 16 levels', () => lvl(16)]
  ];
  function check() {
    const m = st(); if (!m) return;
    if (m.goals) m.goals.forEach(g => { if (!g.done && ct(g.k) - g.snap >= g.n) { g.done = 1; m.ok += 1; BW.bank.w().hand += g.reward; ui.refreshTop(); BW.sfx('good'); ui.toast('Goal done: ' + GOALS[g.i].t(g.n) + '. +' + F.usd(g.reward), 'good'); } });
    /* Whisper File: tell the player the moment a clue is found, and what it means for the next one */
    if (typeof CLUES !== 'undefined') { m.cl = m.cl || {}; CLUES.forEach(c => { if (!m.cl[c[0]] && c[2]()) { m.cl[c[0]] = day(); ui.toast('Whisper File: new clue found.', 'good'); if (BW.dm && BW.dm.deliver) BW.dm.deliver('mia', { sys: 1, text: 'Mia: Whisper File clue. ' + c[1] + ' ' + (HOW[c[0]] ? HOW[c[0]][1] : '') }); } }); }
    ACH.forEach(a => { if (!m.ach[a[0]] && a[3]()) { m.ach[a[0]] = day(); m.pts += 10; ui.toast('New title: ' + a[1], 'good'); } });
    BW.save.commit();
  }
  meta.title = () => { const m = st(); let t = 'Newcomer'; if (m) ACH.forEach(a => { if (m.ach[a[0]]) t = a[1]; }); return t; };

  /* ---------- rankings among the rich ---------- */
  meta.ranking = function () {
    const out = [], me = BW.save.d.name || 'You';
    Object.keys(BW.CHARS).forEach(id => { const c = BW.CHARS[id], w = BW.live.worth(id); if (w && w > 0 && c.align !== 'guide') out.push({ n: c.name, w: w }); });
    out.push({ n: me, w: BW.bank.netWorth(), me: 1 });
    out.sort((a, b) => b.w - a.w);
    return out.map((x, i) => Object.assign(x, { r: i + 1 }));
  };

  /* ---------- the Whisper File: one mystery, three stages ---------- */
  const CLUES = [
    ['c1', 'Fake sellers vanish, then reappear under new names.', () => ct('scammed') >= 1],
    ['c2', 'The same photos appear on three different "owners" listings.', () => ct('papers') >= 2],
    ['c3', 'Rumors start in cities where a famous trader has followers.', () => ct('report') >= 3],
    ['c4', 'A police clerk admits that unpaid-wage reports all trace to one lawyer.', () => ct('recover') >= 1 || ct('spotted') >= 2],
    ['c5', 'Donation receipts to politicians share one bank account.', () => !!st().vis.dc || ct('trip') >= 4],
    ['c6', 'Rocket Faller donates openly. The hidden donations are somewhere else.', () => lvl(10) && ct('report') >= 5]
  ];
  /* how to find each clue (shown while unknown) and what it points to once found: tied to things you do on the map */
  const HOW = {
    c1: ['Lose money to a fake seller or an unpaid job, then see how the same names return.', 'Next: buy or sell a place and ask for its papers twice, then compare the photos.'],
    c2: ['Ask for the papers on two different places you want to buy.', 'Next: file reports at a police station and watch which city the rumors start in.'],
    c3: ['Report cases at a police station (3 reports in total).', 'Next: get an unpaid wage back through the police, or spot two fraud attempts before you pay.'],
    c4: ['Get unpaid money back through the police, or spot two frauds before you pay.', 'Next: travel to Washington DC, or to four different cities.'],
    c5: ['Travel to Washington DC, or visit four different cities.', 'Next: pass Level 10 and report five cases.'],
    c6: ['Pass Level 10 and report five cases at a police station.', 'Each clue brings you closer to the answer that unlocks at Level 5, 10 and 16.']
  };
  const STAGES = [
    [5, 2, 'Who plants the rumors?', 'The rumors that move prices start with Selene Voss and her followers. She buys quietly, lets a "tip" run, and sells into the excitement. Newsrooms repeat it because it is fast, not because it is true.'],
    [10, 4, 'Who pays the politicians?', 'Gordon Vale and Vince Harlan fund the same politicians through shell donors, so that laws on loans, tariffs and tax land in their favour. Faller\'s money is public and he does not hide it.'],
    [16, 6, 'What is the truth about Faller?', 'Rocket Faller donates openly and keeps his word. The hidden money was never his. The rumors, the cheap listings and the fake sellers were all paid from the same few accounts, and Faller was the one man they could not buy.']
  ];
  meta.mystery = function () {
    const found = CLUES.filter(c => c[2]()).map(c => c[1]);
    return { clues: CLUES.map(c => ({ t: c[1], got: !!c[2]() })), found: found.length, stages: STAGES.map(s => ({ q: s[2], lvl: s[0], need: s[1], open: lvl(s[0]) && found.length >= s[1], a: s[3] })) };
  };

  /* ---------- endless mode (after Level 16): weekly contracts and 90-day seasons ---------- */
  const CT = [
    { k: 'earn', t: n => 'Earn ' + F.usd(n) + ' from your businesses and deals this week', n: nw => Math.max(2000, Math.round(nw * .004 / 100) * 100) },
    { k: 'hire', t: () => 'Hire 2 people this week', n: () => 2 },
    { k: 'build', t: () => 'Build or expand 1 place this week', n: () => 1 },
    { k: 'trip', t: () => 'Visit 2 cities this week and read their reports', n: () => 2 },
    { k: 'spotted', t: () => 'Catch 2 shady sellers this week', n: () => 2 }
  ];
  function weekly() {
    const m = st(), wk = Math.floor(day() / 7); if (!lvl(16) || m.cweek === wk) return;
    const nw = Math.max(0, BW.bank.netWorth()), r = new BW.RNG((LW().seed ^ (wk * 40503)) >>> 0), pool = CT.slice(), out = [];
    while (out.length < 3 && pool.length) { const c = pool.splice(Math.floor(r.next() * pool.length), 1)[0], n = c.n(nw); out.push({ k: c.k, n: n, snap: ct(c.k), done: 0, reward: Math.max(1000, Math.round(nw * .002 / 100) * 100), i: CT.indexOf(c) }); }
    m.contracts = out; m.cweek = wk;
    ui.toast('New weekly contracts are open. See them in Goals on the map.', 'good');
    /* a season is 90 game days: a snapshot of the ranking decides the title */
    const ss = Math.floor(day() / 90);
    if (ss > m.season) { m.season = ss; const rk = meta.ranking().find(x => x.me); m.pts += rk && rk.r === 1 ? 50 : 10; ui.toast('Season ' + ss + ' ended. You finished rank ' + (rk ? rk.r : '?') + ' among the richest.', rk && rk.r <= 3 ? 'good' : ''); }
    BW.save.commit();
  }
  function checkContracts() {
    const m = st(); if (!m || !m.contracts) return;
    m.contracts.forEach(c => { if (!c.done && ct(c.k) - c.snap >= c.n) { c.done = 1; BW.bank.w().hand += c.reward; ui.refreshTop(); BW.sfx('win'); ui.toast('Contract done: +' + F.usd(c.reward), 'good'); } });
  }

  /* ---------- exam: near miss, hint after two failures, partial reward ---------- */
  if (BW.bus) BW.bus.on('exam', e => {
    if (e.pass) return; const marks = Math.round(e.score * 100), need = Math.round(e.need * 100);
    const part = Math.round(marks / 100 * 40); BW.bank.w().hand += part; ui.refreshTop();
    if (need - marks <= 10) ui.toast('So close: ' + (need - marks) + ' marks from passing. Review the wrong answers and go again. (+' + F.usd(part) + ' for effort)', 'good');
    else ui.toast('Not yet. +' + F.usd(part) + ' for effort. Study the review, new questions come next time.', '');
    if ((e.fails || 0) >= 2 && BW.uday && BW.uday.tip) BW.uday.tip('Two tries in a row. Open WikiBiz and read the lesson card for this level first. Reading something new also shortens the wait for the next level.', 'advice');
  });

  /* everything you own and run: the endless game is about growing this list */
  meta.empire = function () {
    const W = WD(), own = W.owned(), D2 = BW.deal;
    if (!own.length) return h('p', { class: 'small muted', text: 'You own nothing yet. Buy or build anything, in any city, and run it yourself, hire staff or rent it out.' });
    let inc = 0, val = 0;
    const rows = own.map(p => {
      const m = D2 && D2.monthly ? D2.monthly(p) : { revenue: 0, wages: 0, n: 0 }, rent = W.rent(p), mi = p.tenant ? p.tenant.rent : p.run ? m.revenue - m.wages : 0;
      inc += mi; val += W.value(p);
      return h('div', { class: 'gp-rk' }, h('span', { class: 'grow', text: p.name + ' (' + W.city(p.city).short + ')' }), h('span', { class: 'small muted', text: (p.tenant ? 'rented out' : p.run ? 'run by you, ' + m.n + ' staff' : 'idle') + ((BW.realism2 && BW.realism2.pnl(p.id).days) ? ' | 30d net ' + F.k(BW.realism2.pnl(p.id).profit) : '') }), h('b', { text: F.k(mi) + '/mo' }));
    });
    const R2 = BW.realism2, pl = id => { const x = R2 ? R2.pnl(id) : null; return x && x.days ? ' | 30d net ' + F.k(x.profit) : ''; };
    return [h('div', { class: 'small', text: own.length + ' places, worth ' + F.k(val) + ', about ' + F.k(inc) + ' a month.' }), R2 ? h('div', { class: 'small muted', text: 'Season: ' + R2.seasonText() + '. Customers owe you ' + F.usd(R2.receivable()) + '. You owe suppliers ' + F.usd(R2.payable()) + ' (limit ' + F.usd(R2.creditLimit()) + ').' }) : null, BW.empire ? BW.empire.panel() : null, rows.slice(0, 12)];
  };

  /* ---------- the Goals panel on the map ---------- */
  const row = (text, done, cur, max) => h('div', { class: 'gp-row' + (done ? ' done' : '') }, h('div', { class: 'gp-t' }, h('span', { class: 'gp-ck', text: done ? 'x' : '' }), h('span', { text: text })), max > 1 ? ui.bar(Math.min(1, cur / max), done ? 'g' : 'y') : null);
  meta.open = function (stage) {
    const old = stage.querySelector('.gp'); if (old) { old.remove(); return; }
    if (!WD().ready()) return; roll(); weekly(); check(); checkContracts();
    const m = st(), my = meta.mystery(), rk = meta.ranking(), box = h('div', { class: 'gp' });
    const sec = (t, kids) => h('div', { class: 'gp-s' }, h('div', { class: 'gp-h', text: t }), kids);
    BW.put(box,
      h('div', { class: 'gp-top' }, h('div', null, h('b', { text: 'Goals and standing' }), h('div', { class: 'small muted', text: 'Title: ' + meta.title() + '  |  Streak: ' + m.streak + ' day' + (m.streak === 1 ? '' : 's') + '  |  Points: ' + m.pts })), h('button', { class: 'x', type: 'button', onclick: () => box.remove() }, 'x')),
      sec('Today', m.goals.map(g => row(GOALS[g.i].t(g.n) + '  (+' + F.usd(g.reward) + ')', g.done, ct(g.k) - g.snap, g.n))),
      lvl(16) && m.contracts ? sec('Weekly contracts (endless mode, season ' + (m.season + 1) + ')', m.contracts.map(c => row(CT[c.i].t(c.n) + '  (+' + F.usd(c.reward) + ')', c.done, ct(c.k) - c.snap, c.n))) : null,
      sec('The richest', rk.slice(0, 8).map(x => h('div', { class: 'gp-rk' + (x.me ? ' me' : '') }, h('span', { text: '#' + x.r }), h('span', { class: 'grow', text: x.n }), h('b', { text: F.k(x.w) })))),
      BW.endless ? sec('The final goal', BW.endless.panel()) : null,
      sec('Your empire', meta.empire()),
      sec('Titles', h('div', { class: 'gp-ach' }, ACH.map(a => h('span', { class: 'pill ' + (m.ach[a[0]] ? 'g' : ''), title: a[2], text: m.ach[a[0]] ? a[1] : '? ' + a[2] })))),
      sec('The Whisper File (' + my.found + ' of ' + my.clues.length + ' clues)', [
        my.clues.map((c, i) => h('div', { class: 'gp-cl ' + (c.got ? 'got' : '') , text: c.got ? c.t : 'Unknown clue. Hint: ' + (HOW['c' + (i + 1)] ? HOW['c' + (i + 1)][0] : 'keep dealing, travelling and reading.') })),
        my.stages.map(s => h('div', { class: 'gp-st ' + (s.open ? 'open' : '') }, h('b', { text: s.q }), h('div', { class: 'small', text: s.open ? s.a : 'Locked: pass Level ' + s.lvl + ' and find ' + s.need + ' clues.' })))]));
    stage.appendChild(box);
  };

  if (BW.bus) { BW.bus.on('day', () => { if (!WD().ready()) return; roll(); weekly(); check(); checkContracts(); }); }
  BW.bus && BW.bus.on('place', () => { if (WD().ready()) checkContracts(); });
})(window.BW);
