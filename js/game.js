/* Business World - level flow: briefing -> one-time lesson -> business -> exam -> unlock.
   Also the shared event runner and the case-study views. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, uday = BW.uday, C = BW.CONFIG;
  const S = () => BW.save.d;
  const game = BW.game = {}, sims = BW.sims = {};

  game.TRACK = {
    store: { name: 'Online Store', icon: 'cart', pill: 'y' },
    agency: { name: 'Marketing Agency', icon: 'feed', pill: 'b' },
    factory: { name: 'Factory', icon: 'gear', pill: 'r' },
    estate: { name: 'Real Estate', icon: 'home', pill: 'g' },
    stocks: { name: 'Stock Market', icon: 'chart', pill: 'b' }
  };
  game.level = id => BW.LEVELS[id - 1];
  /* Waits are measured in GAME hours on the world clock (see CONFIG.cooldownDays). */
  game.cooldownLeft = () => { const W = BW.live && BW.live.W(); return W ? Math.max(0, (S().progress.cdH || 0) - W.h) : 0; };
  /* Reading something new in WikiBiz shortens the wait. */
  game.study = function (key) {
    const d = S(); d.read = d.read || {};
    if (d.read[key]) return 0;
    d.read[key] = 1;
    const left = game.cooldownLeft(); if (left <= 0) { BW.save.commit(); return 0; }
    const cut = Math.min(left, C.studyHours); d.progress.cdH -= cut; BW.save.commit();
    ui.toast('Studying paid off: the next level opens ' + cut + ' game hours sooner.', 'good');
    return cut;
  };
  game.status = function (id) {
    const p = S().progress;
    if (p.passed[id]) return 'done';
    if (id > p.unlocked) return 'locked';
    return game.cooldownLeft() > 0 ? 'cooldown' : 'open';
  };
  game.stars = function () { let n = 0; const p = S().progress.passed; for (const k in p) n += p[k].stars; return n; };
  game.passedCount = () => Object.keys(S().progress.passed).length;
  /* test mode (js/testcode.js): features open as if every level were passed, but no level is marked done. Use game.gate / game.gateCount for feature gates. */
  game.test = () => !!(S() && S().testMode);
  game.gate = id => !!S().progress.passed[id] || game.test();
  game.gateCount = () => game.test() ? BW.LEVELS.length : game.passedCount();
  game.clock = function (gh) {
    const d = Math.floor(gh / 24), hh = Math.ceil(gh % 24), m = Math.ceil(gh / C.onlineRate);
    return (d ? d + ' game day' + (d > 1 ? 's ' : ' ') : '') + hh + 'h (about ' + (m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m + ' min') + ' of play, or one day per return to the game)';
  };

  game.begin = async function (id) {
    const st = game.status(id), d = S();
    if (st === 'locked') return ui.toast('Pass Level ' + (id - 1) + ' first.', 'bad');
    if (st === 'cooldown') return ui.toast('This level opens in ' + game.clock(game.cooldownLeft()) + '.', 'bad');
    if (d.run && d.run.level !== id && d.run.phase === 'pass' && (!d.run.val || d.run.kept)) { d.run = null; BW.save.commit(); } /* a finished level is not an unfinished attempt */
    if (d.run && d.run.level !== id) {
      const back = d.run.val || (d.run.paid ? d.run.commit * .5 : 0);
      if (!(await ui.confirm('You have an unfinished attempt at Level ' + d.run.level + '. Starting another level abandons it.' + (back ? ' You get back ' + BW.fmt.usd(back) + ' from a quick sale of that business.' : ''), 'Abandon it', true))) return;
      if (back) BW.bank.w().hand += back;
      d.run = null;
    }
    if (!d.run) d.run = { level: id, phase: 'intro', li: 0, seed: BW.newSeed(), examFails: 0 };
    BW.save.commit();
    if (BW.bus) BW.bus.emit('levelstart', id);
    if (BW.story) await BW.story.onBegin(id);
    ui.go('play');
  };
  function setPhase(run, phase) { run.phase = phase; BW.save.commit(); ui.go('play'); }

  /* ---------- case studies ---------- */
  game.storyNode = function (id, mode) {
    const st = BW.STORIES[id];
    if (!st) return h('div');
    S().seen[id] = 1;
    return h('div', { class: 'story' },
      h('span', { class: 'pill y', text: (mode === 'fail' ? 'This has happened before: ' : 'Real case: ') + st.tag }),
      h('h3', { text: st.t, style: { marginTop: '8px' } }),
      h('div', { class: 'prose' },
        h('p', null, h('b', { text: 'What went wrong. ' }), st.what),
        h('p', null, h('b', { text: 'How it was overcome. ' }), st.fix),
        h('p', null, h('b', { text: 'The lesson. ' }), st.lesson)));
  };
  game.showStory = id => ui.modal({ title: 'WikiBiz case study', wide: true, body: game.storyNode(id), buttons: [{ label: 'Close', cls: 'primary' }] });

  /* ---------- random events (shared by all three simulations) ----------
     Template: { id, story?, cond?(s), roll?(s,r)->params, title, text(s,p), opts:[{ l, good:0|.5|1, f(s,p,r)->outcome text }] } */
  const events = BW.events = {};
  events.roll = function (s, r, list, prob) {
    if (s.pend || !r.chance(prob)) return;
    const pool = list.filter(e => s.used.indexOf(e.id) < 0 && (!e.cond || e.cond(s)));
    if (!pool.length) { s.used.length = 0; return; }
    const e = r.pick(pool);
    s.used.push(e.id);
    s.pend = { id: e.id, p: e.roll ? e.roll(s, r) : {} };
  };
  /* Shows the pending event. The choice is applied and saved before the outcome is shown,
     so closing the game cannot be used to dodge or re-roll a decision. */
  events.show = function (s, list, api) {
    return new Promise(res => {
      const T = list.find(e => e.id === s.pend.id);
      if (!T) { s.pend = null; return res(); }
      const p = s.pend.p, body = h('div', { class: 'col' });
      const m = ui.modal({ title: T.title, closable: false, wide: true, body: body });
      BW.sfx('bad');
      BW.put(body, T.who ? BW.person(T.who[0], T.who[1], 60, T.who[2] || 'ok') : null, h('div', { class: 'row', style: { alignItems: 'flex-start' } }, T.who ? null : uday.face('thinking', 76), h('div', { class: 'prose grow', html: T.text(s, p) })),
        h('div', { class: 'lbl', text: 'What do you do?' }),
        T.opts.map((o, i) => h('button', { class: 'opt', type: 'button', onclick: () => choose(i), text: typeof o.l === 'function' ? o.l(s, p) : o.l })));
      function choose(i) {
        const o = T.opts[i], r = new BW.RNG(s.rs);
        const out = o.f(s, p, r);
        s.rs = r.s; s.pend = null;
        const good = typeof o.good === 'function' ? o.good(s, p) : o.good;
        if (good >= 1) s.good = (s.good || 0) + 1; else if (good <= 0) s.bad = (s.bad || 0) + 1;
        const st = S().stats; st.events++; if (good >= 1) st.good++;
        st.skills = st.skills || {}; const sk = st.skills[T.sk || 'adapt'] = st.skills[T.sk || 'adapt'] || [0, 0]; sk[1]++; if (good >= 1) sk[0]++;
        api.save();
        BW.sfx(good >= 1 ? 'good' : good <= 0 ? 'bad' : 'tick');
        const story = T.story && BW.STORIES[T.story];
        body.textContent = '';
        BW.put(body, 
          h('div', { class: 'row', style: { alignItems: 'flex-start' } }, uday.face(good >= 1 ? 'happy' : good <= 0 ? 'concerned' : 'advice', 76),
            h('div', { class: 'prose grow' }, h('p', null, h('b', { text: good >= 1 ? 'Good call. ' : good <= 0 ? 'That hurt. ' : 'Not bad. ' }), out),
              story && good >= 1 ? h('p', { class: 'muted', text: story.hook + ' You handled it the same way.' }) : null)),
          story && good < 1 ? game.storyNode(T.story, 'fail') : null,
          h('div', { class: 'row end' },
            story && good >= 1 ? ui.btn('Read the story', () => game.showStory(T.story), 'ghost') : null,
            ui.btn('Continue', () => { m.close(); res(); }, 'primary', 'arrow')));
      }
    });
  };

  /* ---------- phases ---------- */
  const PH = BW.PH = {};

  PH.intro = function (root, run, L) {
    const T = game.TRACK[L.track], read = S().progress.lessons[L.id];
    BW.put(root, h('div', { class: 'brief' },
      h('div', { class: 'card hero' },
        h('span', { class: 'pill ' + T.pill }, ui.icon(T.icon, 14), T.name + ' / ' + BW.CITIES[L.city].name),
        h('h1', { text: 'Level ' + L.id + ': ' + L.title }), h('p', { class: 'muted', text: L.sub })),
      BW.KB && BW.KB.levelCard ? BW.KB.levelCard(L.id) : null,
      h('div', { class: 'card col' },
        h('div', { class: 'goalbox' }, h('div', { class: 'lbl', text: 'Business goal' }), h('div', { text: L.goalText, style: { fontSize: '15px', marginTop: '4px' } })),
        h('div', null, h('div', { class: 'lbl', text: 'You will learn' }), h('ul', { class: 'prose', style: { margin: '6px 0 0', paddingLeft: '20px' } }, L.learn.map(x => h('li', { text: x })))),
        h('div', { class: 'muted', text: 'To unlock the next level you must reach the business goal AND pass an exam of 100 marks (pass mark ' + Math.round(C.examPass * 100) + ').' }),
        read ? h('div', { class: 'pill', text: 'Lesson already used. It cannot be opened again.' })
          : h('div', { class: 'key' }, ui.icon('clock', 16), h('span', { text: 'The lesson is shown once only. You cannot open it again, so read every card carefully.' })),
        L.stake ? stakeBox(run, L) : injectBox(run, L),
        h('div', { class: 'row end' }, ui.btn(read ? 'Start the business' : 'Start the lesson', () => {
          if (L.stake && read && !stakeOk(run, L)) return;
          uday.say(L.uday, 'advice').then(() => setPhase(run, read ? 'sim' : 'lesson'));
        }, 'primary lg', 'arrow')))));
  };

  /* Levels 5+: you fund the business with your own money. The simulation shows the business at base
     size; your result = what you put in x (end value / start value), plus carried interest on
     investors' money in the fund levels. Money above the useful maximum stays in your pocket. */
  game.ratio = function (L, sim) {
    const r = Math.max(0, sims[L.track].ratio(sim)), lp = L.stake.lp || 0;
    return { r: r, eff: r + (lp ? .2 * lp * Math.max(0, r - 1) : 0) };
  };
  function stakeOk(run, L) {
    const hand = BW.bank.w().hand;
    if (hand < L.stake.min) { ui.toast('You need ' + BW.fmt.usd(L.stake.min) + ' in hand cash to start. Sell a holding, withdraw from a bank, borrow, or replay an earlier level.', 'bad'); return false; }
    run.commit = BW.clamp(run.commit || L.stake.min, L.stake.min, Math.min(hand, L.stake.max)); BW.save.commit();
    return true;
  }
  function stakeBox(run, L) {
    const hand = BW.bank.w().hand, st = L.stake, max = Math.min(hand, st.max), F = BW.fmt;
    if (run.paid) return h('div', { class: 'goalbox' }, h('div', { class: 'lbl', text: 'Your money in this business' }), h('b', { text: F.usd(run.commit || 0) }));
    if (hand < st.min) return h('div', { class: 'key' }, ui.pic('padlock', 26), h('span', { text: 'This business needs at least ' + F.usd(st.min) + ' of your own money in hand cash. You have ' + F.usd(hand) + '. Sell a holding on the Dashboard, withdraw from a bank, borrow, or replay an earlier level to earn more.' }));
    run.commit = BW.clamp(run.commit || st.min, st.min, max);
    const b = h('b', { text: F.usd(run.commit) }), k = h('span', { class: 'muted small' });
    const upd = () => { b.textContent = F.usd(run.commit); k.textContent = 'Scale x' + F.num(run.commit / L.sim.cash) + ': the business screen shows the base size (' + F.usd(L.sim.cash) + '); every result is multiplied for your real money.'; };
    upd();
    const steps = 200, pos = v => Math.round(Math.log(v / st.min) / Math.log(Math.max(1.0001, max / st.min)) * steps), val = i => Math.round(st.min * Math.pow(max / st.min, i / steps));
    return h('div', { class: 'goalbox col', style: { gap: '6px' } }, h('div', { class: 'row' }, ui.pic('money_bag', 30), h('div', { class: 'lbl', text: 'How much of your own money do you put in?' })),
      max > st.min ? h('div', { class: 'slider-row' }, h('span', { text: 'Your stake' }), h('input', { type: 'range', min: 0, max: steps, step: 1, value: pos(run.commit), oninput: e => { run.commit = val(+e.target.value); upd(); }, onchange: () => BW.save.commit() }), b) : h('div', null, 'Your stake: ', b),
      k,
      h('div', { class: 'muted small', text: 'Minimum ' + F.usd(st.min) + '. Useful maximum ' + F.usd(st.max) + ' (a business this size cannot use more). ' + (st.lp ? 'Outside investors add ' + st.lp + 'x your money; you keep 20% of the profit made on theirs (carried interest). ' : '') + 'Win and your stake multiplies. Fail and you sell what is left at a discount. Borrowed money must still be repaid.' }));
  }

  function injectBox(run, L) {
    const cap = BW.bank.injectCap(L);
    if (cap < 50 || run.sim) return null;
    run.inject = Math.min(run.inject || 0, cap);
    const b = h('b', { text: BW.fmt.usd(run.inject) });
    return h('div', { class: 'goalbox' }, h('div', { class: 'lbl', text: 'Invest your own money (optional)' }),
      h('div', { class: 'slider-row' }, h('span', { text: 'Extra capital' }), h('input', { type: 'range', min: 0, max: cap, step: 50, value: run.inject, oninput: e => { run.inject = +e.target.value; b.textContent = BW.fmt.usd(run.inject); }, onchange: () => BW.save.commit() }), b),
      h('div', { class: 'muted small', text: 'Up to ' + BW.fmt.usd(cap) + ' of your hand cash can go in as extra starting money. Reach the business goal and you get it back. Fail and it is lost with the business.' }));
  }

  function checkBlock(c, done) {
    const why = h('div', { class: 'why hide' });
    const btns = c.o.map((t, i) => h('button', { class: 'opt', type: 'button', text: t, onclick: () => {
      btns.forEach((b, j) => { b.disabled = true; if (j === c.a) b.classList.add('ok'); });
      if (i !== c.a) btns[i].classList.add('bad');
      BW.sfx(i === c.a ? 'good' : 'bad');
      why.textContent = (i === c.a ? 'Correct. ' : 'Not quite. ') + c.why;
      why.classList.remove('hide');
      done();
    } }));
    return h('div', { class: 'check' }, h('h4', { text: 'Quick check: ' + c.q }), btns, why);
  }

  PH.lesson = function (root, run, L) {
    const cards = L.lesson, wrap = h('div', { class: 'lesson' });
    BW.put(root, wrap);
    function draw() {
      const c = cards[run.li], last = run.li === cards.length - 1;
      const next = ui.btn(last ? 'Finish lesson' : 'Next', go, 'primary', 'arrow');
      next.disabled = !!c.check;
      wrap.textContent = '';
      BW.put(wrap, 
        h('div', { class: 'row between' }, h('span', { class: 'pill b', text: 'Lesson card ' + (run.li + 1) + ' of ' + cards.length }), h('span', { class: 'muted small', text: 'Shown once only. There is no going back.' })),
        ui.bar((run.li + 1) / cards.length, 'b'),
        h('div', { class: 'card lesson-card' }, h('h2', { text: c.t }), h('div', { class: 'prose', html: c.b }),
          c.k ? h('div', { class: 'key' }, ui.icon('star', 15), h('span', { text: c.k })) : null,
          c.check ? checkBlock(c.check, () => { next.disabled = false; }) : null),
        h('div', { class: 'row end' }, next));
      ui.viewEl.scrollTop = 0;
    }
    function go() {
      if (run.li < cards.length - 1) { run.li++; BW.save.commit(); draw(); return; }
      S().progress.lessons[L.id] = 1;
      run.phase = 'sim'; BW.save.commit();
      uday.say('That lesson is gone now. What you remember is what you own. Time to use it.', 'happy').then(() => ui.go('play'));
    }
    draw();
  };

  PH.sim = function (root, run, L) {
    const mod = sims[L.track];
    if (!run.sim) {
      if (L.stake && !run.paid) { if (!stakeOk(run, L)) { run.phase = 'intro'; BW.save.commit(); return ui.go('play'); } BW.bank.w().hand -= run.commit; run.paid = 1; }
      run.sim = mod.init(L, run.seed, S());
      const inj = L.stake ? 0 : Math.min(run.inject || 0, BW.bank.injectCap(L)); run.inject = inj;
      if (inj > 0) { BW.bank.w().hand -= inj; run.sim.cash += inj; if (run.sim.start != null) run.sim.start += inj; if (run.sim.dep != null) { run.sim.dep += inj; run.sim.hist[0] += inj; } }
      BW.save.commit();
    }
    const api = {
      save: () => BW.save.commit(),
      finish(res) {
        run.res = res; run.exam = null;
        if (L.stake) {
          const q = game.ratio(L, run.sim);
          run.r = q;
          if (res.win) run.val = Math.round(run.commit * q.eff);
          else { const back = Math.round(run.commit * q.r * .9); BW.bank.w().hand += back; run.lost = run.commit - back; run.commit = 0; run.paid = 0; }
        }
        if (res.win) { BW.sfx('win'); run.phase = 'simwin'; BW.bank.w().hand += run.inject || 0; }
        else { run.phase = 'simfail'; S().stats.fails++; const a = S().progress.attempts; a[L.id] = (a[L.id] || 0) + 1; }
        run.inject = 0;
        BW.save.commit(); ui.go('play');
        if (!res.win && BW.bank.checkBk) BW.bank.checkBk('Your business failed and your debts are now larger than everything you own.');
      }
    };
    if (L.stake) BW.put(root, h('div', { class: 'key', style: { marginBottom: '10px' } }, ui.pic('money_bag', 24), h('span', { text: 'Your real money in: ' + BW.fmt.usd(run.commit) + '. This screen shows the base size; scale x' + BW.fmt.num(run.commit / L.sim.cash) + '. ' + (L.stake.lp ? 'Investors put in ' + L.stake.lp + 'x more; you earn 20% of the profit on their money.' : '') })));
    return mod.mount(root, run.sim, api, L);
  };

  PH.simwin = function (root, run, L) {
    BW.put(root, h('div', { class: 'result' },
      h('div', { class: 'card hero' }, uday.face('celebrate', 120), h('h1', { text: 'Business goal reached' }), h('p', { class: 'muted', text: run.res.summary || '' }),
        run.val ? h('div', { class: 'big goldt', text: 'Your stake of ' + BW.fmt.usd(run.commit) + ' is now worth ' + BW.fmt.usd(run.val) }) : null),
      h('div', { class: 'card col' },
        h('p', { class: 'prose', text: 'Making money once can be luck. The exam checks whether you understand why it worked. It has ' + C.examSize + ' questions worth 100 marks in total (easy, medium and hard). You need ' + Math.round(C.examPass * 100) + ' marks to pass and move to the next level. Some questions need a calculator. You can retake it as often as you like, with new questions every time.' }),
        h('div', { class: 'row end' }, ui.btn('Start the exam', () => setPhase(run, 'exam'), 'primary lg', 'arrow')))));
  };

  PH.simfail = function (root, run, L) {
    const cause = run.res.cause, sid = L.fail[cause] || L.fail._;
    BW.put(root, h('div', { class: 'result' },
      h('div', { class: 'card hero' }, uday.face('concerned', 120), h('h1', { text: 'The business failed' }), h('p', { class: 'muted', text: run.res.summary || '' }),
        run.lost ? h('div', { class: 'big down', text: 'You lost ' + BW.fmt.usd(run.lost) + ' of your own money.' }) : null),
      h('div', { class: 'card col' },
        h('p', { class: 'prose', text: 'You are not the first person this has happened to. Read what happened to someone who faced the same problem. The answer to your next attempt is in here.' }),
        game.storyNode(sid, 'fail')),
      h('div', { class: 'card col' },
        h('p', { class: 'muted', text: 'Your next attempt will not be identical. The market, the events and the problems will be different, so you need the principle, not the pattern.' }),
        h('div', { class: 'row end' }, ui.btn('Back to map', () => ui.go('map'), 'ghost'),
          ui.btn('Try again', () => { run.sim = null; run.res = null; run.lost = 0; run.seed = BW.newSeed(); setPhase(run, L.stake ? 'intro' : 'sim'); }, 'primary lg', 'arrow')))));
  };

  /* ---------- exam ---------- */
  /* Exam: 20 questions, 5 marks each (100 marks), pass mark 60. Questions come from this level, earlier levels and a general pool,
     mixed easy 40% / medium 40% / hard 20%, and unseen questions are preferred so each attempt differs. */
  function examPool(L) {
    const G = BW.EXAMGEN || { general: [], byLevel: {} }, out = [];
    BW.LEVELS.forEach(M => { if (M.id > L.id) return; const own = (M.exam || []).concat(G.byLevel[M.id] || []);
      own.forEach((it, i) => out.push({ it: it, k: M.id + ':' + i, d: it.d || 'm', w: M.id === L.id ? 3 : 1 })); });
    G.general.forEach((it, i) => out.push({ it: it, k: 'g:' + i, d: it.d || 'm', w: 1 }));
    return out;
  }
  function buildExam(L, seed) {
    const r = new BW.RNG(seed), N = C.examSize, P = S().progress, seen = (P.examSeen = P.examSeen || {}), mine = (seen[L.id] = seen[L.id] || {});
    let pool = examPool(L);
    if (pool.filter(x => !mine[x.k]).length < N * 1.5) { Object.keys(mine).forEach(k => delete mine[k]); }
    const quota = { e: Math.round(N * .4), m: Math.round(N * .4) }; quota.h = N - quota.e - quota.m;
    const chosen = [];
    ['e', 'm', 'h'].forEach(d => {
      for (let n = 0; n < quota[d]; n++) {
        let c = pool.filter(x => x.d === d && !chosen.includes(x) && !mine[x.k]);
        if (!c.length) c = pool.filter(x => !chosen.includes(x) && !mine[x.k]);
        if (!c.length) c = pool.filter(x => !chosen.includes(x));
        let tot = c.reduce((a2, x) => a2 + x.w, 0), t = r.next() * tot, pick = c[c.length - 1];
        for (const x of c) { t -= x.w; if (t <= 0) { pick = x; break; } }
        chosen.push(pick);
      }
    });
    chosen.forEach(x => { mine[x.k] = 1; });
    return { i: 0, ans: [], pass: C.examPass, qs: chosen.map(x => {
      const q = typeof x.it === 'function' ? x.it(r) : x.it;
      if (q.o) { const order = r.shuffle(q.o.map((t, i) => i)); return { q: q.q, o: order.map(i => q.o[i]), a: order.indexOf(q.a), why: q.why, d: x.d }; }
      return { q: q.q, num: q.num, tol: q.tol, unit: q.unit || '', why: q.why, d: x.d };
    }) };
  }
  game.buildExam = buildExam;
  const parseNum = t => parseFloat(String(t).replace(/[$,%\s]/g, ''));
  function isRight(q, a) { return q.o ? a === q.a : (a != null && isFinite(a) && Math.abs(a - q.num) <= q.tol + 1e-9); }
  function fmtAns(q, v) { return q.unit === '$' ? BW.fmt.usd2(v).replace(/\.00$/, '') : (Math.round(v * 100) / 100) + (q.unit || ''); }

  PH.exam = function (root, run, L) {
    if (!run.exam) { run.exam = buildExam(L, BW.newSeed()); BW.save.commit(); }
    const ex = run.exam, wrap = h('div', { class: 'exam' });
    BW.put(root, wrap);
    function draw() {
      const q = ex.qs[ex.i]; let pick = null;
      const next = ui.btn(ex.i === ex.qs.length - 1 ? 'Hand in exam' : 'Next question', submit, 'primary', 'arrow');
      next.disabled = true;
      let field;
      if (q.o) field = q.o.map((t, i) => h('button', { class: 'opt', type: 'button', text: t, onclick: e => {
        pick = i; next.disabled = false; BW.sfx('tick');
        for (const b of e.currentTarget.parentNode.querySelectorAll('.opt')) b.classList.remove('sel');
        e.currentTarget.classList.add('sel');
      } }));
      else {
        const inp = h('input', { class: 'input', type: 'text', inputmode: 'decimal', placeholder: 'Type your answer' + (q.unit ? ' (' + q.unit + ')' : ''), style: { fontSize: '18px', maxWidth: '300px' },
          oninput: e => { const v = parseNum(e.target.value); pick = isFinite(v) ? v : null; next.disabled = pick == null; },
          onkeydown: e => { if (e.key === 'Enter' && pick != null) { e.stopPropagation(); submit(); } } });
        field = h('div', null, inp);
        setTimeout(() => inp.focus(), 60);
      }
      wrap.textContent = '';
      BW.put(wrap, 
        h('div', { class: 'row between' }, h('span', { class: 'pill y', text: 'Exam: Level ' + L.id }), h('span', { class: 'muted', text: 'Question ' + (ex.i + 1) + ' of ' + ex.qs.length })),
        ui.bar(ex.i / ex.qs.length),
        h('div', { class: 'card lesson-card' }, h('div', { class: 'q-text', text: q.q }), h('div', { style: { marginTop: '14px' } }, field)),
        h('div', { class: 'row between' }, h('span', { class: 'muted small', text: 'Answers are final. You see the results at the end.' }), next));
      function submit() {
        ex.ans[ex.i] = pick; ex.i++;
        if (ex.i < ex.qs.length) { BW.save.commit(); draw(); return; }
        const right = ex.qs.filter((qq, k) => isRight(qq, ex.ans[k])).length;
        ex.score = right / ex.qs.length; ex.right = right;
        if (ex.score < C.examPass) run.examFails++;
        setPhase(run, 'examdone');
      }
    }
    draw();
  };

  PH.examdone = function (root, run, L) {
    const ex = run.exam, pass = ex.score >= C.examPass, marks = Math.round(ex.score * 100), need = Math.round(C.examPass * 100);
    BW.sfx(pass ? 'win' : 'bad');
    if (!ex.sent) { ex.sent = 1; if (BW.bus) BW.bus.emit('exam', { level: L.id, score: ex.score, pass: pass, need: C.examPass, fails: run.examFails || 0 }); }
    BW.put(root, h('div', { class: 'result' },
      h('div', { class: 'card hero' }, uday.face(pass ? 'celebrate' : 'concerned', 110),
        h('h1', { text: pass ? 'Exam passed' : 'Exam not passed yet' }),
        h('div', { class: 'big goldt', text: marks + ' / 100 marks' }),
        h('p', { class: 'muted', text: ex.right + ' of ' + ex.qs.length + ' correct. Pass mark: ' + need + '.' }),
        pass ? null : h('p', { class: 'prose', text: 'No problem. Failing is how people learn. Study with me, then try again. You can sit the exam as many times as you like, and every attempt has new questions.' })),
      h('div', { class: 'card col' }, h('div', { class: 'lbl', text: 'Review: study these, they are the lesson' }),
        ex.qs.map((q, k) => {
          const ok = isRight(q, ex.ans[k]);
          return h('div', { class: 'review ' + (ok ? 'ok' : 'bad') },
            h('div', { class: 'row', style: { alignItems: 'flex-start' } }, h('span', { class: 'pill ' + (ok ? 'g' : 'r'), text: ok ? 'Correct' : 'Wrong' }), h('span', { class: 'pill', text: q.d === 'e' ? 'Easy' : q.d === 'h' ? 'Hard' : 'Medium' }), h('b', { class: 'grow', text: q.q })),
            h('div', { class: 'muted', style: { marginTop: '6px' }, text: 'Your answer: ' + (ex.ans[k] == null ? 'none' : q.o ? q.o[ex.ans[k]] : fmtAns(q, ex.ans[k])) + (ok ? '' : '   |   Correct: ' + (q.o ? q.o[q.a] : fmtAns(q, q.num))) }),
            h('div', { class: 'why', text: q.why }));
        })),
      pass ? null : (BW.KB && BW.KB.levelCard ? BW.KB.levelCard(L.id) : null),
      h('div', { class: 'card col' },
        h('div', { class: 'row end wrap' },
          pass ? (BW.missions && !BW.missions.gate(L.id).ok ? BW.missions.gateCard(L.id) : ui.btn('Complete the level', () => complete(run, L), 'primary lg', 'arrow'))
            : [ui.btn('Study with Uday', () => { run.rv = 0; run.exam = null; setPhase(run, 'review'); }, 'lg', 'book'),
              ui.btn('Retake with new questions', () => { run.exam = null; setPhase(run, 'exam'); }, 'primary lg', 'arrow')]))));
  };

  /* Revision: Uday teaches the lesson cards again after a failed exam. Allowed any number of times. */
  PH.review = function (root, run, L) {
    const cards = L.lesson, wrap = h('div', { class: 'lesson' });
    BW.put(root, wrap);
    function draw() {
      const i = run.rv || 0, c = cards[i], last = i === cards.length - 1;
      wrap.textContent = '';
      BW.put(wrap,
        h('div', { class: 'row between' }, h('span', { class: 'pill y', text: 'Revision with Uday' }), h('span', { class: 'muted small', text: 'Card ' + (i + 1) + ' of ' + cards.length })),
        ui.bar((i + 1) / cards.length, 'b'),
        h('div', { class: 'card lesson-card' }, h('h2', { text: c.t }), h('div', { class: 'prose', html: c.b }), c.k ? h('div', { class: 'key' }, ui.icon('star', 15), h('span', { text: c.k })) : null),
        h('div', { class: 'row between' }, i > 0 ? ui.btn('Back', () => { run.rv = i - 1; draw(); }, 'ghost') : h('span'),
          ui.btn(last ? 'Back to the exam' : 'Next', () => { if (last) { run.rv = 0; setPhase(run, 'exam'); } else { run.rv = i + 1; draw(); } }, 'primary', 'arrow')));
      ui.viewEl.scrollTop = 0;
    }
    draw();
  };

  function complete(run, L) {
    const p = S().progress, first = !p.passed[L.id];
    const stars = 1 + (run.exam.score >= 1 ? 1 : 0) + ((run.res && run.res.score >= .75) ? 1 : 0);
    if (first || stars > p.passed[L.id].stars) p.passed[L.id] = { stars: stars, t: Date.now() };
    if (first && L.id === p.unlocked) {
      p.unlocked = L.id + 1;
      if (L.id < BW.LEVELS.length) p.cdH = BW.live.W().h + (C.cooldownDays[L.track] || 10) * 24;
    }
    run.stars = stars; run.first = first;
    run.bankLines = BW.bank.onLevel(run, L, first);
    setPhase(run, 'pass');
  }

  PH.pass = function (root, run, L) {
    const lastLevel = L.id === BW.LEVELS.length, st = BW.STORIES[L.win];
    BW.put(root, h('div', { class: 'result' },
      h('div', { class: 'card hero' }, uday.face('celebrate', 130),
        h('div', { class: 'stars', style: { marginTop: '8px' } }, [1, 2, 3].map(i => h('span', { class: i <= run.stars ? 'on' : '' }, ui.icon('star', 40)))),
        h('h1', { text: 'Level ' + L.id + ' complete' }),
        h('p', { class: 'muted', text: 'Stars: 1 for passing, 1 for a perfect exam, 1 for an excellent business result.' })),
      run.bankLines && run.bankLines.length ? h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Your money this year' }), ui.btn('Banks', () => ui.go('bank'), 'sm', 'bank')),
        h('div', { class: 'report' }, run.bankLines.map(l => [h('span', { text: l[0] }), h('span', { class: l[1] < 0 ? 'down' : 'up', text: l[1] ? BW.fmt.usd(l[1]) : '-' })]))) : null,
      st ? h('div', { class: 'card col' }, h('p', { class: 'prose' }, h('b', { text: 'You are in good company. ' }), st.hook), h('div', { class: 'row end' }, ui.btn('Read the real story', () => game.showStory(L.win), 'ghost', 'book'))) : null,
      BW.KB && BW.KB.levelCard ? BW.KB.levelCard(L.id) : null,
      h('div', { class: 'card col' },
        run.val && !run.kept ? keepSell(run, L) : null,
        lastLevel ? h('p', { class: 'prose', text: 'You have finished every level. Now grow your net worth to ' + BW.fmt.usd(C.finalNetWorth) + ' and ask Rocket Faller for a deal.' })
          : run.first ? h('div', { class: 'key' }, ui.icon('clock', 16), h('span', { text: 'Level ' + (L.id + 1) + ' opens in ' + game.clock(game.cooldownLeft()) + '. Real learning needs time to settle. Until then, explore WikiBiz and FaceBiz, or replay a finished level for more stars.' }))
            : h('p', { class: 'muted', text: 'Replay finished. Your best star rating is kept.' }),
        h('div', { class: 'row end' }, ui.btn(lastLevel ? 'See your progress' : 'Back to the map', () => { if (run.val && !run.kept) return ui.toast('Decide first: keep the business or sell it.', 'bad'); S().run = null; BW.save.commit(); ui.go(lastLevel ? 'progress' : 'map'); }, 'primary lg', 'arrow')))));
    if (!run.cheered) {
      run.cheered = 1; BW.save.commit();
      uday.say(lastLevel ? 'From $0 in Boise to this. You did not just finish a game. You learned how business works. I am proud of you.' : 'Both tests passed: you earned it and you understood it. That is how real businesspeople are made.', 'celebrate').then(() => BW.story && BW.story.onPass(L.id));
    }
  };

  /* After passing a funded level: keep the business as a holding, or sell it for cash. */
  function keepSell(run, L) {
    const v = run.val, F = BW.fmt, H = BW.bank.HOLD[L.track];
    const done = keep => { BW.bank.settle(run, L, keep); run.kept = 1; BW.save.commit(); ui.go('play'); };
    return h('div', { class: 'goalbox col' }, h('div', { class: 'row' }, ui.pic('handshake', 34), h('b', { text: 'Your business is worth ' + F.usd(v) + '. What now?' })),
      h('div', { class: 'grid2' },
        h('div', { class: 'wsec g col' }, h('b', { text: 'Keep it' }), h('div', { class: 'small', text: 'It becomes a holding on your Dashboard. Expected growth about ' + F.pct(H.g, 0) + ' a year and cash payouts about ' + F.pct(H.y, 1) + ' a year, with real ups and downs. You can sell later.' }), ui.btn('Keep it', () => done(true), 'sm')),
        h('div', { class: 'wsec y col' }, h('b', { text: 'Sell it' }), h('div', { class: 'small', text: 'Cash now: ' + F.usd(v * .97) + ' after fees. Cash funds your next, bigger business. Cash at home loses value to inflation.' }), ui.btn('Sell for cash', () => done(false), 'primary sm'))));
  }

  BW.views.play = {
    title: 'My Business',
    render(root) {
      const run = S().run;
      if (!run) {
        BW.put(root, h('div', { class: 'empty' }, uday.face('thinking', 110), h('h2', { text: 'No business running' }), h('p', { text: 'Choose a level on the World Map to begin.' }), ui.btn('Open the World Map', () => ui.go('map'), 'primary', 'map')));
        return;
      }
      const L = game.level(run.level);
      ui.topTitle.textContent = 'Level ' + L.id + ': ' + L.title;
      ui.hubEl.setAttribute('data-v', 'play-' + L.track);
      return PH[run.phase](root, run, L);
    }
  };
})(window.BW);
