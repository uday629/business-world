/* Business World - the live world. 1 real minute = CONFIG.onlineRate game hours, measured on the PC clock
   (BW.now never runs backwards). While the game is closed nothing runs; on return the world
   catches up hour by hour (then day by day for very long breaks), so markets, banks,
   characters and FaceBiz keep moving with real time. Your own business stays turn-based. */
(function (BW) {
  'use strict';
  const live = BW.live = {}, F = BW.fmt;
  const S = () => BW.save.d;
  const MIN = 60000, START = Date.UTC(2030, 0, 1, 8);
  const MAX_HOURLY = 24 * 120, FEED_MAX = 260, NEWS_MAX = 220;
  let W = null, R = null, timer = 0, listeners = [];

  /* ---------- time ---------- */
  live.date = hh => new Date(START + (hh == null ? W.h : hh) * 3600000);
  live.day = hh => Math.floor((hh == null ? W.h : hh) / 24) + 1;
  live.when = hh => { const d = live.date(hh); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) + ' ' + String(d.getUTCHours()).padStart(2, '0') + ':00'; };
  live.ago = hh => { const x = W.h - hh; return x < 1 ? 'just now' : x < 24 ? x + 'h ago' : Math.floor(x / 24) + 'd ago'; };
  const isOpen = hh => { const d = live.date(hh), wd = d.getUTCDay(), hr = d.getUTCHours(); return wd > 0 && wd < 6 && hr >= 9 && hr < 16; };
  live.open = () => isOpen(W.h);

  /* ---------- setup ---------- */
  function init() {
    const seed = BW.newSeed();
    W = S().world = { v: 1, seed: seed, rs: seed, h: 0, last: BW.now(), mood: 0, moodEnd: 24 * 30, co: {}, feed: [], news: [], arcs: {}, cw: {}, vent: [], scam: null, unread: 0, nid: 1 };
    R = new BW.RNG(seed);
    all().forEach(c => { W.co[c.tk] = { p: c.p, p0: c.p, open: c.p, d: [c.p], hr: [c.p], m: 1 }; });
    for (let i = 0; i < 6; i++) startVenture(-R.int(1, 40) * 24);
    for (let i = 0; i < 16; i++) post(-R.int(1, 60), i % 4 === 0 ? udayPost() : i % 4 === 1 ? ownerPost(true) : i % 4 === 2 ? crowdPost() : miaPost());
    W.feed.sort((a, b) => b.t - a.t); W.unread = 0;
  }
  /* every tradable thing: character companies + the 10 Stock Market companies */
  function all() {
    if (live._all) return live._all;
    const out = BW.LISTED.slice();
    BW.COMPANIES.forEach(c => { const g = BW.CO_GOALS[c.tk] || []; out.push({ tk: c.tk, name: c.name, owner: null, sector: c.sector, city: BW.CITIES[c.city].name.split(',')[0], cap: 0, p: c.p0, vol: Math.min(.04, c.vol * .7), drift: c.g * .8, site: c.name.toLowerCase().replace(/[^a-z]/g, '') + '.com', story: g[0] || c.desc, goal: g[1] || '', desc: c.desc, moat: c.moat }); });
    return (live._all = out);
  }
  live.all = all;
  live.get = tk => all().find(c => c.tk === tk);
  live.price = tk => W.co[tk] ? W.co[tk].p : 0;
  live.chg = tk => { const o = W.co[tk]; return o ? o.p / o.open - 1 : 0; };
  live.index = () => { let s = 0, n = 0; for (const tk in W.co) { if (tk === 'ZNTX') continue; s += W.co[tk].p / W.co[tk].p0; n++; } return 1000 * s / n; };

  /* character net worth moves with their companies and their story */
  live.worth = id => {
    const c = BW.CHARS[id]; if (!c || !c.worth) return null;
    let m = W ? (W.cw[id] || 1) : 1;
    if (W && c.companies) { const own = all().filter(x => x.owner === id && W.co[x.tk]); if (own.length) m *= own.reduce((a, x) => a + W.co[x.tk].p / W.co[x.tk].p0, 0) / own.length; }
    return c.worth * m;
  };

  /* ---------- feed + news ---------- */
  function post(t, p) { if (!p) return; if (BW.news2 && !p.img) { const tx = (p.title ? p.title + ' ' : '') + p.text; if (p.kind === 'news') p.img = BW.news2.pic(tx, ''); else if (p.kind !== 'lesson' && p.kind !== 'share' && p.who !== 'uday' && p.who !== 'mia' && (p.big || Math.random() < .3)) p.img = BW.news2.pic(tx, ''); } p.t = W.h + (t || 0); p.id = W.nid++; W.feed.unshift(p); if (W.feed.length > FEED_MAX) W.feed.length = FEED_MAX; W.unread++; if (BW.bus) BW.bus.emit('post', p); }
  function news(text, k, tk, img, extra) { const it = { t: W.h, text: text, k: k || '', tk: tk || null, img: img || (BW.news2 ? BW.news2.pic((extra && extra.title ? extra.title + ' ' : '') + text, k) : '') }; if (extra) Object.assign(it, extra); W.news.unshift(it); if (W.news.length > NEWS_MAX) W.news.length = NEWS_MAX; if (BW.bus) BW.bus.emit('news', it); }
  const charPost = (id, text, kind) => ({ who: id, text: text, kind: kind || 'biz' });
  const pickOwner = () => R.pick(BW.LISTED.filter(x => x.owner));

  function ownerPost(quiet) {
    const c = pickOwner(), o = W.co[c.tk], ch = quiet ? 0 : o.p / o.open - 1, n = c.name;
    const up = ['{n} up ' + F.spct(ch) + ' today. The market is finally paying attention.', 'Another strong day for {n}. Our customers are speaking with their wallets.', 'Shares of {n} at {p}. Analysts are catching up to what we already knew.'];
    const down = ['{n} down ' + F.spct(ch) + '. Short-term noise. We think in decades.', 'A dip in {n} is a gift for long-term believers. I am not selling a single share.', 'Some say {n} is in trouble. Our numbers say otherwise. Wait for the next report.'];
    const flat = ['Next quarter {n} launches its biggest update in five years. Stay tuned.', 'Hiring 300 people at {n} this year. Growth needs talent.', '{n} is worth more than most people realise. The next ten years will show it.', 'New marketing campaign for {n} goes live tomorrow in 40 cities.', 'Our customer satisfaction at {n} just hit an all-time high. Price rise coming.', 'Visited the {n} team in ' + c.city + ' today. Hungrier than ever.'];
    const set = ch > .015 ? up : ch < -.015 ? down : flat;
    return charPost(c.owner, R.pick(set).replace(/\{n\}/g, n).replace('{p}', F.usd2(o.p)), 'biz');
  }
  function crowdPost() {
    const p = R.pick(BW.CROWD.filter(x => !x.char)), lines = [
      'Paid $40 in shipping for a $25 item. Never ordering from that store again.', 'Got a 5-star review today. One happy customer is better than any ad.',
      'Looking for a job in sales. Commission only offers are everywhere. Careful, friends.', 'Our rent went up 18%. Small shops on this street are all worried.',
      'Saw an advert promising $10,000 a month from home. Pretty sure it is a scam.', 'Prices at the grocery store up again. Inflation is real.',
      'Customer asked for a refund after using the product for 11 months. Policy says 30 days. What would you do?', 'Interviewed 12 people today. Two showed up on time. Hire for attitude.',
      'Lost my biggest client today. Never depend on one customer.', 'Raised my prices for the first time in 3 years. Nobody complained. Why did I wait?'];
    return { who: 'crowd:' + BW.CROWD.indexOf(p), text: R.pick(lines.concat((BW.MORE && BW.MORE.crowd) || [])), kind: 'life' };
  }
  function udayPost() {
    if (BW.KB && BW.KB.feed && R.chance(.6)) { const k = R.pick(BW.KB.feed.uday); return { who: 'uday', text: k.t, kind: 'lesson', kb: k.kb }; }
    const b = R.pick(BW.BOOKS), idea = R.pick(b.ideas), m = ['Read the book, not just this post.', 'Simple to say. Hard to do every day.', 'You will see this in your next business. Watch for it.', 'Most people learn this by losing money. You can learn it here first.'];
    return { who: 'uday', text: idea + ' (from "' + b.t + '" by ' + b.by + ', ' + b.year + '). ' + R.pick(m), kind: 'lesson', book: b.id };
  }
  function miaPost() {
    const tips = ['Revenue minus refunds minus cost of goods minus ads minus wages. Whatever is left is the only number that pays you.', 'If a customer costs $40 in ads and buys once for $30 profit, every sale makes you poorer.',
      'Cash in the bank today matters more than profit on paper next month.', 'A 10% price rise often adds more profit than a 10% sales rise. Check your own numbers.',
      'Debt is a fixed cost that does not care how good your month was.', 'Divide what a customer is worth over their whole life by what it costs to win them. Under 3 is dangerous.',
      'Stock sitting in a warehouse is cash you cannot spend.', 'If one supplier makes 80% of your products, you do not run your business. They do.'];
    return { who: 'mia', text: R.pick(tips.concat((BW.MORE && BW.MORE.mia) || []).concat((BW.KB && BW.KB.feed && BW.KB.feed.mia) || [])), kind: 'tip' };
  }

  /* ---------- character arcs ---------- */
  function arcs(day) {
    for (const id in BW.ARCS) {
      const beats = BW.ARCS[id]; let i = W.arcs[id] || 0;
      while (i < beats.length && beats[i][0] <= day) {
        const b = beats[i], good = R.chance(b[1]);
        W.cw[id] = (W.cw[id] || 1) * (good ? b[4] : b[5]);
        post(0, charPost(id, good ? b[2] : b[3], good ? 'up' : 'down'));
        const own = all().filter(x => x.owner === id);
        own.forEach(x => { const o = W.co[x.tk], m = good ? Math.min(1.12, b[4]) : Math.max(.88, b[5]); o.p *= 1 + (m - 1) * .5; });
        if (BW.CHARS[id].worth > 1e8) news((BW.CHARS[id].name) + ': ' + (good ? b[2] : b[3]), good ? 'g' : 'r', own[0] ? own[0].tk : null);
        if (id === 'halvania' && i === beats.length - 1 && !good && BW.bank && BW.bank.fail) BW.bank.fail('Regulators took over Halvania Trust.');
        i++;
      }
      W.arcs[id] = i;
    }
  }

  /* ---------- scams, manipulation, shocks ---------- */
  function scams() {
    const sc = W.scam;
    if (sc) {
      if (W.h < sc.end) return;
      const T = BW.SCAMS.find(x => x.id === sc.id), y = Math.round((1 - T.fxB) * 100);
      apply(sc.tk, T.fxB); news(fill(T.b, sc, 0, y), T.fxB < 1 ? 'r' : 'g', sc.tk === '*' ? null : sc.tk);
      post(0, T.id === 'shortattack' ? charPost('nathan', fill(T.b, sc, 0, y), 'news') : { who: 'news', text: fill(T.b, sc, 0, y), kind: 'news' });
      post(1, { who: 'uday', text: T.kind + '. ' + T.lesson, kind: 'lesson' });
      if (T.id === 'bankrun' && R.chance(.25) && BW.bank && BW.bank.fail) BW.bank.fail('A bank run broke Halvania Trust.');
      if (T.id === 'pump') { W.cw.paul = (W.cw.paul || 1) * 1.3; W.cw.jada = (W.cw.jada || 1) * 1.1; }
      W.scam = null; return;
    }
    if (!R.chance(1 / (24 * 12))) return;
    const T = R.pick(BW.SCAMS), pickable = all().filter(c => c.tk !== 'ZNTX' && c.tk !== 'BRKL');
    const s = { id: T.id, tk: T.pick ? R.pick(pickable).tk : (T.tk || null), end: W.h + R.int(24, 24 * 6) };
    const x = Math.round((T.fxA - 1) * 100), y = Math.round((1 - T.fxA) * 100);
    apply(s.tk, T.fxA);
    news(fill(T.a, s, x, y), T.fxA >= 1 ? 'y' : 'r', s.tk === '*' ? null : s.tk);
    if (T.who) post(0, charPost(T.who, T.id === 'pump' ? 'Not financial advice, but Zentrix Mining is about to change everything. My clients are loading up.' : T.id === 'shortattack' ? fill('Everyone should read the new Magma Media report on {co}. Just asking questions.', s) : T.id === 'bankrun' ? 'Halvania Trust is completely solid. Ignore the rumours. Your money is safe with us.' : fill(T.a, s, x, y), 'biz'));
    if (T.id === 'pump') post(1, charPost('jada', 'Everyone asking what I invest in. Zentrix Mining. Thank me later!', 'biz'));
    if (!T.who) post(0, { who: 'news', text: fill(T.a, s, x, y), kind: 'news' });
    W.scam = s;
  }
  function fill(t, s, x, y) { const c = s.tk && s.tk !== '*' ? live.get(s.tk) : null; return t.replace(/\{co\}/g, c ? c.name : 'the company').replace('{x}', Math.abs(x || 0)).replace('{y}', Math.abs(y || 0)); }
  function apply(tk, f) { if (!tk) return; for (const k in W.co) if (tk === '*' ? k !== 'ZNTX' : k === tk) W.co[k].p *= tk === '*' ? 1 + (f - 1) * R.range(.6, 1.4) : f; }

  /* ---------- ordinary people's startups: ~80% fail, ~19% survive, ~1% boom ---------- */
  function startVenture(t) {
    const v = R.pick(BW.VENTURES), free = BW.CROWD.map((p, i) => p.char ? -1 : i).filter(i => i >= 0), who = R.pick(free), roll = R.next();
    const fate = roll < .01 ? 'boom' : roll < .2 ? 'survive' : 'fail';
    W.vent.push({ who: who, type: v[0], t0: W.h + (t || 0), end: W.h + (t || 0) + R.int(24 * 10, 24 * 120), fate: fate });
    post(t || 0, { who: 'crowd:' + who, text: v[1], kind: 'launch' });
  }
  function ventures() {
    if (R.chance(1 / 30)) startVenture(0);
    W.vent = W.vent.filter(v => {
      if (W.h < v.end) return true;
      post(0, { who: 'crowd:' + v.who, text: v.fate === 'fail' ? 'Closing my ' + v.type + '. ' + R.pick(BW.FAIL_WHY) : v.fate === 'boom' ? R.pick(BW.BOOM) : R.pick(BW.SURVIVE), kind: v.fate === 'fail' ? 'down' : 'up' });
      W.stats = W.stats || { open: 0, fail: 0, survive: 0, boom: 0 }; W.stats[v.fate]++;
      return false;
    });
  }

  /* ---------- one game hour ----------
     Daily noise variance ~ 0.69 x vol^2, so yearly volatility ~ vol x sqrt(252) like real markets. */
  function stepHour(quiet, day) {
    W.h += day ? 24 : 1;
    const open = isOpen(W.h), hr = live.date().getUTCHours();
    if (W.h >= W.moodEnd) { const r = R.next(); W.mood = r < .55 ? .000017 : r < .85 ? -.000023 : r < .96 ? .00007 : -.0003; W.moodEnd = W.h + R.int(24 * 15, 24 * 60); if (W.mood < -.0003) news('Fear grips the market. Sellers everywhere.', 'r'); if (W.mood > .00005) news('Euphoria on Wall Street. Everyone is buying.', 'y'); }
    /* prices do not move here any more: they move in market steps (marketTick), one every 2 to 5 real minutes */
    all().forEach(c => { const o = W.co[c.tk]; o.hr.push(+o.p.toFixed(4)); if (o.hr.length > 48) o.hr.shift(); });
    if (hr === 0 || day) {
      all().forEach(c => { const o = W.co[c.tk]; o.d.push(+o.p.toFixed(4)); if (o.d.length > 400) o.d.shift(); o.open = o.p; });
      if (BW.bank && BW.bank.daily) BW.bank.daily(1);
      arcs(live.day());
    }
    if (hr === 8 && !quiet) post(0, udayPost());
    scams(); ventures();
    if (!quiet && R.chance(.1)) { const r = R.next(); post(0, r < .45 ? ownerPost() : r < .75 ? crowdPost() : r < .87 ? miaPost() : udayPost()); }
    /* the event bus (js/bus.js): everything that follows the game clock listens here */
    if (BW.bus) { BW.bus.emit('hour', W.h); if (hr === 0 || day) BW.bus.emit('day', live.day()); }
  }

  /* ---------- market steps ----------
     One step every 2 to 5 real minutes (about half a game day). Each step is a normal size move: a small drift, a little momentum from the
     last step (so a trend can be read), and a random part scaled to the stock's daily volatility. Steps while the market is closed are small.
     Coming back after closing the game gives one capped step, never a pile of hidden days. News events move prices in small chunks (power.js). */
  const STEP_MIN = 2, STEP_MAX = 5;
  const nextStep = t => t + (STEP_MIN + Math.random() * (STEP_MAX - STEP_MIN)) * MIN;
  function marketTick(away) {
    const open = isOpen(W.h), k = away ? 12 : 12 + Math.random() * 12, zm = R.gauss(), zs = {};
    all().forEach(c => {
      const o = W.co[c.tk], mxr = BW.marketx, sd = c.vol * Math.sqrt(k / 24) * (open ? .72 : .4) * (away ? .7 : 1) * (mxr ? mxr.vola(c.tk) : 1) * (BW.realism ? BW.realism.market() : 1);
      const sk = String(c.sector).split(/[ ,]/)[0]; if (zs[sk] === undefined) zs[sk] = R.gauss();
      /* one market factor, one sector factor, and the company's own noise; fair value (marketx) pulls the price slowly */
      const base = k * (c.drift / 8760 + (c.tk === 'GLDR' ? -W.mood : W.mood)) + (mxr ? mxr.pull(c.tk, o.p) : 0), z = Math.max(-2.4, Math.min(2.4, .5 * zm + .35 * zs[sk] + .79 * R.gauss()));
      const ret = Math.max(-3 * sd - .004, Math.min(3 * sd + .004, base + .3 * (o.r || 0) + z * sd));
      const rr = o.p / o.p0; let r2 = ret; if ((rr < .5 && r2 < 0) || (rr > 2.5 && r2 > 0)) r2 *= .3; /* far from where it started: moves in the same direction slow down */
      o.r = r2; o.p = Math.max(.01, o.p * Math.exp(r2));
    });
  }
  live.marketMaybe = function () {
    if (!W) return false; const t = BW.now();
    if (!W.mtNext) { W.mtNext = nextStep(t); return false; }
    if (t < W.mtNext) return false;
    marketTick(t - W.mtNext > 10 * MIN); W.mtNext = nextStep(t); return true;
  };

  /* Online (ticks every few seconds): 1 real minute = onlineRate game hours.
     A gap longer than 2 minutes means the game was closed: a fixed offlineHours pass per return. */
  function catchUp() {
    const now = BW.now(), C = BW.CONFIG, dt = now - W.last;
    if (dt <= 0) return 0;
    let g = dt <= 2 * MIN ? dt / MIN * C.onlineRate : C.offlineHours;
    W.last = now;
    g += W.fr || 0;
    let hours = Math.floor(g); W.fr = g - hours;
    if (hours <= 0) return 0;
    const total = hours;
    if (hours > MAX_HOURLY) { const days = Math.floor((hours - MAX_HOURLY) / 24); for (let i = 0; i < days; i++) stepHour(true, true); hours -= days * 24; }
    for (let i = 0; i < hours; i++) stepHour(hours - i > 30);
    W.rs = R.s;
    return total;
  }

  /* ---------- live quotes between game hours ----------
     Every 2 seconds each price wobbles a little around its hourly price, like real tick-by-tick
     trading. Display only: the hourly model above decides where prices really go. Not saved. */
  const Q = {}, qListeners = [];
  let qTimer = 0;
  function quoteTick() {
    if (!W) return;
    const open = isOpen(W.h);
    all().forEach(c => {
      const q = Q[c.tk] = Q[c.tk] || { e: 0, prev: 0, ticks: [] }, sd = c.vol / (open ? 55 : 160);
      q.prev = live.q(c.tk);
      q.e = 0; /* no tick-by-tick wobble: the price changes only at a market step */
      q.ticks.push(+live.q(c.tk).toFixed(4)); if (q.ticks.length > 90) q.ticks.shift();
    });
    qListeners.forEach(f => f());
  }
  const R2 = () => { const u = Math.max(1e-9, Math.random()), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v); };
  live.q = tk => W && W.co[tk] ? W.co[tk].p * (1 + (Q[tk] ? Q[tk].e : 0)) : 0;
  live.qdir = tk => { const q = Q[tk]; return q ? Math.sign(live.q(tk) - q.prev) : 0; };
  live.ticks = tk => (Q[tk] ? Q[tk].ticks : []);
  live.onq = f => { qListeners.push(f); return () => { const i = qListeners.indexOf(f); if (i >= 0) qListeners.splice(i, 1); }; };

  live.start = function () {
    const d = S();
    if (!d.world || d.world.v !== 1) init(); else { W = d.world; R = new BW.RNG(W.rs); }
    const away = catchUp(); live.marketMaybe(); BW.save.commit();
    clearInterval(timer);
    timer = setInterval(() => { const mk = live.marketMaybe(); if (catchUp() || mk) { BW.save.commit(); for (const k in Q) Q[k].e *= .3; listeners.forEach(f => f()); } live.paint(); }, 4000);
    clearInterval(qTimer); qTimer = setInterval(quoteTick, 2000);
    live.paint();
    return away;
  };
  live.stop = () => { clearInterval(timer); clearInterval(qTimer); };
  live.on = f => { listeners.push(f); return () => { listeners = listeners.filter(x => x !== f); }; };
  live.W = () => W;
  live.postRaw = post; live.newsRaw = news;
  live.seen = () => { if (W) { W.unread = 0; BW.save.commit(); live.paint(); } };
  /* top bar clock + FaceBiz dot */
  live.paint = function () {
    if (!W) return;
    const el = document.querySelector('#wclock span');
    if (el) el.textContent = live.when() + (live.open() ? '  Market open' : '  Market closed');
    const fb = BW.ui.navEl && BW.ui.navEl.querySelector('[data-v=feed]');
    if (fb) fb.classList.toggle('dot', W.unread > 0);
  };

  /* ten years of monthly history before day 1, rebuilt the same way every time from the world seed */
  live.history = tk => {
    const c = live.get(tk), r = new BW.RNG((W.seed ^ (tk.charCodeAt(0) * 7919 + tk.charCodeAt(1) * 104729 + tk.length)) >>> 0), out = [W.co[tk].p0];
    for (let i = 0; i < 120; i++) out.unshift(out[0] / Math.exp(c.drift / 12 + r.gauss() * c.vol * 4.6));
    return out;
  };
})(window.BW);
