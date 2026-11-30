/* Business World - what the world posts and reports (business first).
   70 percent of the flow is business: events at listed companies with a cause, a breaking story, the company's answer, the owner's reaction,
   an analyst view, sometimes a false rumor and its denial, then a wrap-up. 30 percent is other news (city, farms, energy, startups, courts...).
   Police, lawyers, the judge, politicians, the president, reporters and company pages post about their own work.
   Everything is queued in BW.power state (pend: kind 'move' | 'fpost') so it survives saving and loading. Text lives in data/feedtext.js. */
(function (BW) {
  'use strict';
  const T = BW.FEEDTEXT, F = BW.fmt, G = BW.feedgen = {};
  const W = () => BW.live.W(), P = () => BW.power;
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);
  const tone = c => { const a = c && c.align; return a === 'greedy' ? 'greedy' : a === 'villain' ? 'villain' : a === 'good' || a === 'gold' ? 'good' : 'mixed'; };
  const OWN_DOWN = { good: ['I take this personally. Our customers trusted us, and we will earn it back, one fix at a time.', 'We are going to be open about what went wrong and what we are doing about it.'], mixed: ['Every company hits a wall at some point. We will answer with action, not excuses.', 'It is a setback, not an ending. We have solved harder problems.'], greedy: ['Weak hands sell. I am buying more {co} this week, and I suggest the critics watch the numbers, not the headlines.', 'The panic is temporary. My own money stays in {co}.'], villain: ['The press loves a fall. They did not call when we rose. Remember who built this and who is writing about it.', 'Everyone is an expert on a bad day. We will answer on the field, not on a screen.'] };
  const OWN_UP = { good: ['Thank you to everyone who built this. The credit belongs to our people, not to me.', 'A good day. We will use it to hire carefully and to say thank you where it counts.'], mixed: ['Good news, and I will take it, but the numbers must hold for years, not days.', 'We are pleased. Now the work gets harder: keeping the standard.'], greedy: ['I told you so. Every doubter in this market has just handed us their money.', 'This is only the start. Wait until you see what comes next at {co}.'], villain: ['Winning is a habit. Some of you are still learning it.', 'The market finally agrees with me. Take notes.'] };
  const ctx = c => { const o = W().co[c.tk]; return { co: c.name, city: c.city, sector: c.sector.toLowerCase(), owner: c.owner ? BW.CHARS[c.owner].name : 'the founder', px: F.usd2(o.p), pct: F.spct(o.p / o.open - 1) }; };
  const state = () => { const w = W(); return w.fg || (w.fg = { nextEvt: 0, nextAmb: 0, nextOth: 0, nextShare: 0, rot: {} }); };
  const reportersOf = ch => Object.keys(BW.POWER.people).filter(i => BW.POWER.people[i].kind === 'rep' && BW.POWER.people[i].ch === ch);
  const chPick = () => { const st = P().state(), ids = Object.keys(BW.POWER.channels).sort((a, b) => st.ch[b].rel - st.ch[a].rel); return Math.random() < .6 ? ids[0] : pick(ids); };
  const later = (h, extra) => P().state().pend.push(Object.assign({ h: W().h + h }, extra));

  /* ---------- delivery (called by power.js runPend for kind 'fpost') ---------- */
  /* never post the same title or text twice within the latest 60 posts */
  G.dup = post => { const f = W().feed.slice(0, 60); return f.some(x => (post.title && x.title === post.title) || x.text === post.text); };
  G.emit = p => {
    if (p.post && G.dup(p.post)) p = Object.assign({}, p, { post: null });
    if (p.news) BW.live.newsRaw(p.news.title, p.news.k, p.news.tk, p.news.img, { title: p.news.title, body: p.news.body, breaking: !!p.news.breaking, src: p.news.src || '' });
    if (p.post) BW.live.postRaw(0, Object.assign({}, p.post));
  };

  /* ---------- a business event with its chain of reactions ---------- */
  function event() {
    const w = W(), rows = BW.LISTED.filter(x => w.co[x.tk]); if (!rows.length) return;
    const up = Math.random() < .46, E = pick(T[up ? 'up' : 'down']), c = pick(rows), o = ctx(c), mag = rnd(.045, .11), dir = up ? 1 : -1, st = P().state();
    const pct = (mag * 100).toFixed(1) + '%', title = fill(E.title, o), body = E.body.map(t => fill(t, o)), ch = chPick(), rep = pick(reportersOf(ch)), chn = BW.POWER.channels[ch];
    const owner = c.owner && BW.CHARS[c.owner], tn = tone(owner);
    const bk = mag > .075 || Math.random() < .3;
    [[.3, ri(0, 2)], [.25, ri(8, 16)], [.25, ri(20, 34)], [.2, ri(40, 60)]].forEach(m => st.pend.push({ h: w.h + m[1], kind: 'move', tk: c.tk, f: 1 + dir * mag * m[0] }));
    /* 1 breaking story: the channel gets it first */
    later(0, { kind: 'fpost', news: { title: title, body: body.join(' ') + ' Shares moved about ' + pct + ' ' + (up ? 'higher' : 'lower') + '.', k: up ? 'g' : 'r', tk: c.tk, breaking: bk, src: chn.name, img: BW.news2.match(title + ' ' + E.why, [E.cat]) },
      post: { who: 'pw:' + rep, title: title, text: body[0] + ' Shares are ' + (up ? 'up' : 'down') + ' about ' + pct + '. More to follow.', kind: 'news', tag: bk ? 'BREAKING' : 'News', tagc: bk ? 'r' : 'y', big: 1, ch: ch, img: BW.news2.match(title + ' ' + E.why, [E.cat]) } });
    /* 2 the company answers */
    later(ri(6, 18), { kind: 'fpost', post: { who: 'co:' + c.tk, title: up ? c.name + ': our thanks, and what comes next' : c.name + ': our statement on today\'s news', text: fill(E.co, o), kind: 'biz', tag: 'Company statement', tagc: 'y', big: 1 } });
    /* 3 the owner reacts, in their own voice */
    if (owner) later(ri(12, 30), { kind: 'fpost', post: { who: c.owner, title: up ? 'On today\'s news about ' + c.name : 'My reply on ' + c.name, text: fill(E.co, o) + ' ' + fill(pick((up ? OWN_UP : OWN_DOWN)[tn]), o) + ' (' + o.pct + ' on the day, now ' + o.px + '.)', kind: 'biz', tag: up ? 'Owner' : 'Owner reacts', tagc: up ? 'g' : 'y', big: 1 } });
    /* 4 an analyst or reporter explains */
    const rep2 = pick(reportersOf(pick(Object.keys(BW.POWER.channels))));
    later(ri(18, 42), { kind: 'fpost', post: { who: 'pw:' + rep2, title: 'Analysis: what the ' + c.name + ' news means', text: E.analyst + ' The cause: ' + E.why + '. Sector: ' + o.sector + ', ' + c.city + '. Check the numbers before you act on any headline.', kind: 'news', tag: 'Analysis', tagc: 'b', ch: BW.POWER.people[rep2].ch } });
    /* 5 sometimes a false rumor rides on the news, and is denied */
    if (Math.random() < .36) {
      const R = pick(T.fake), rc = st.rumorCh || pick(Object.keys(BW.POWER.channels)), rr = pick(reportersOf(rc)), rt = fill(R.t, o), rimg = BW.news2.match(rt, ['desk']);
      const rup = Math.random() < .5, rm = rnd(.03, .07);
      later(ri(12, 36), { kind: 'move', tk: c.tk, f: 1 + (rup ? 1 : -1) * rm }); later(ri(80, 160), { kind: 'move', tk: c.tk, f: 1 / (1 + (rup ? 1 : -1) * rm * .85) });
      later(ri(12, 36), { kind: 'fpost', news: { title: rt, body: fill(R.b, o), k: 'y', tk: c.tk, breaking: false, src: BW.POWER.channels[rc].name, img: rimg }, post: { who: 'pw:' + rr, title: rt, text: fill(R.b, o), kind: 'news', tag: 'Unconfirmed', tagc: 'y', ch: rc, img: rimg } });
      later(ri(40, 85), { kind: 'fpost', news: { title: c.name + ' denies the report', body: fill(R.deny, o), k: 'y', tk: c.tk, src: 'Company' }, post: { who: 'co:' + c.tk, title: 'About the report you may have seen', text: fill(R.deny, o), kind: 'biz', tag: 'Denial', tagc: 'r', big: 1 } });
      if (Math.random() < .6) later(ri(100, 200), { kind: 'story', ch: rc, rep: rr, text: 'Correction: our earlier report on ' + c.name + ' could not be confirmed. We regret the error.', tk: c.tk, k: 'y', truth: 'corr', cat: 'desk' });
    }
    /* 6 wrap-up the next day */
    later(ri(120, 180), { kind: 'fpost', post: { who: 'pw:' + rep, title: up ? 'One day later: ' + c.name : 'One day later: ' + c.name, text: fill(pick(up ? T.upNote : T.recover), o), kind: 'news', tag: 'Follow-up', tagc: 'b', ch: ch } });
  }

  /* ---------- ordinary posts from each role ---------- */
  const cycle = (key, arr) => { const st = state(), n = (st.rot[key] = (st.rot[key] == null ? ri(0, arr.length - 1) : (st.rot[key] + 1) % arr.length)); return arr[n]; };
  function ambient() {
    const w = W(), roll = Math.random(), laws = P().state().laws, D = BW.POWER;
    if (BW.social && Math.random() < .12) return BW.social.npcShare();
    let who, item, tag, tagc, kind = 'biz';
    if (roll < .13) { who = pick(Object.keys(T.police)); item = cycle(who, T.police[who]); tag = 'Public notice'; tagc = 'r'; }
    else if (roll < .29) { who = pick(Object.keys(T.lawyer)); item = cycle(who, T.lawyer[who]); tag = 'Legal tip'; tagc = 'b'; }
    else if (roll < .34) { who = 'judge'; item = cycle(who, T.judge); tag = 'From the bench'; tagc = ''; }
    else if (roll < .50) {
      who = pick(Object.keys(T.polit)); item = cycle(who, T.polit[who]); const pc = who === 'politician_01' ? 'tax' : who === 'politician_02' ? 'grant' : who === 'politician_03' ? 'tariff' : pick(Object.keys(D.policies));
      item = { t: item.t, b: item.b + ' The law today: ' + D.policies[pc].name.toLowerCase() + ' is "' + D.policies[pc].opts[laws[pc]].t + '".' }; tag = who === 'president' ? 'President' : 'Politics'; tagc = 'y';
    }
    else if (roll < .72) {
      const rows = BW.LISTED.filter(x => w.co[x.tk]).concat(BW.live.all().filter(x => !x.owner && w.co[x.tk])); const c = pick(rows), o = ctx(c);
      item = pick(T.company); who = 'co:' + c.tk; item = { t: fill(item.t, o), b: fill(item.b, o) }; tag = 'Company page'; tagc = 'g';
    }
    else if (roll < .86) {
      const rows = BW.LISTED.filter(x => w.co[x.tk]), c = pick(rows), o = ctx(c), id = pick(Object.keys(D.people).filter(i => D.people[i].kind === 'rep')); who = 'pw:' + id; item = pick(T.reporter);
      const facts = ['orders are steady and costs are the issue', 'the price move is bigger than the news', 'two suppliers say deliveries are on time', 'the company has not changed its guidance'];
      item = { t: fill(item.t, o), b: fill(item.b, Object.assign({ fact: pick(facts) }, o)) }; tag = 'Reporter'; tagc = 'b'; kind = 'news';
    }
    else {
      const rows = BW.LISTED.filter(x => x.owner && w.co[x.tk]), c = pick(rows), o = ctx(c); who = c.owner;
      item = { t: 'A letter on ' + c.name, b: c.name + ': ' + c.story + ' Our goal: ' + c.goal.charAt(0).toLowerCase() + c.goal.slice(1) + ' Today shares are at ' + o.px + ' (' + o.pct + ' on the day). I will keep reporting what we do, not what we hope.' }; tag = 'Owner'; tagc = 'g';
    }
    if (/^(police|lawyer|judge|politician|president)/.test(who)) who = 'pw:' + who;
    const np = { who: who, title: item.t, text: item.b, kind: kind, tag: tag, tagc: tagc, big: 1 };
    if (G.dup(np)) return;
    BW.live.postRaw(0, np);
  }

  /* ---------- other news (30 percent): city, farms, energy, startups, courts, charity... ---------- */
  const OTHER = ['city', 'farm', 'energy', 'startup', 'retail', 'charity', 'crime', 'politics', 'court', 'inspect'];
  function other() {
    const cat = pick(OTHER), N = BW.news2, tt = N.make(cat); if (!tt) return;
    const body = pick(T.context[cat] || T.context.default), img = N.match(tt + ' ' + body, [cat]);
    BW.live.newsRaw(tt, 'y', null, img, { title: tt, body: body, src: 'BW Business Daily' });
    BW.live.postRaw(0, { who: 'news', title: tt, text: body, kind: 'news', img: img, big: 1 });
  }

  /* ---------- the clock ---------- */
  G.tick = () => {
    const w = W(); if (!w || !BW.LISTED || !P() || !P().state) return; const s = state();
    /* one news slot about every 5 real minutes (3 to 10): 70 percent a business event, 30 percent other news. 1 real minute = 6 game hours. */
    if (!s.nextEvt) { s.nextEvt = w.h + 12; s.nextAmb = w.h + 6; }
    let n = 0;
    while (w.h >= s.nextEvt && n++ < 2) { if (Math.random() < .7) event(); else other(); s.nextEvt += ri(36, 90); }
    n = 0; while (w.h >= s.nextAmb && n++ < 3) { ambient(); s.nextAmb += ri(12, 36); }
    if (w.h > s.nextEvt + 400) s.nextEvt = w.h + 12;
  };
  G.who = w => { const tk = String(w).slice(3), c = BW.live.get(tk); if (!c) return null; return { name: c.name, role: 'Company page / ' + c.sector, go: { type: 'co', id: tk }, ava: s => BW.h('span', { class: 'ava coava', style: { width: s + 'px', height: s + 'px' } }, BW.h('span', { class: 'coava-t', text: c.name.replace(/[^A-Z]/g, '').slice(0, 2) || c.tk.slice(0, 2) })) }; };
  let started = false;
  G.start = () => { if (started || !BW.live || !BW.live.on) return; started = true; BW.live.on(() => { try { G.tick(); } catch (e) { console.error('feedgen', e); } }); };
  G.start();
})(window.BW);
