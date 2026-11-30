/* Business World - the power layer (engine).
   News channels (one of three may be planted with rumors at any time, it changes without warning), 7 reporters whose honesty drifts,
   police and court cases, lawyers who must be found on Boogle, a neutral judge, politicians who take money, and a president who signs laws.
   Everything hidden is rolled per save and drifts over time: nobody is always good or always bad. State: BW.save.d.power.
   UI for Boogle pages and message cards is in js/power_ui.js. Messages go through dm.send -> BW.power.reply. */
(function (BW) {
  'use strict';
  const D = BW.POWER, F = BW.fmt, P = BW.power = {};
  const S = () => BW.save.d, W = () => BW.live.W();
  const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const IDS = Object.keys(D.people), CH = Object.keys(D.channels);
  const of = k => IDS.filter(i => D.people[i].kind === k);
  const nw = () => Math.max(100, BW.bank.netWorth());
  const day = h => BW.live.day(h);

  /* ---------- state ---------- */
  function init() {
    const s = S().power = { v: 1, ch: {}, pp: {}, rumorCh: null, rumorUntil: 0, nextWire: 0, nextPost: 0, nextCase: 0, nextLaw: 0, lastDay: -1, pend: [], cases: [], log: [], found: {}, verd: [], don: [], laws: { tax: 1, tariff: 1, grant: 0 }, lawLog: [], cid: 1, counsel: 0, seenSelfd: 0, warn: 0, tip: {}, exposed: [] };
    CH.forEach(c => { s.ch[c] = { rel: rnd(.4, .88) }; });
    IDS.forEach(id => {
      const k = D.people[id].kind;
      s.pp[id] = k === 'rep' ? { rel: rnd(.25, .92), mood: pick(BW.MOODS) } : k === 'pol' ? { greed: rnd(.1, .85), strict: rnd(.25, .9), mood: pick(BW.MOODS) }
        : k === 'law' ? { skill: rnd(.35, .92), ethics: rnd(.25, .92), fee: ri(300, 1800), mood: rnd(.1, 1), cool: 0 } : k === 'polit' ? { price: rnd(.4, 1.3), lean: [ri(0, 2), ri(0, 2), ri(0, 2)], mood: pick(BW.MOODS) } : { mood: pick(BW.MOODS) };
    });
    return s;
  }
  const st = () => S().power || init();
  P.state = st;
  P.has = id => !!D.people[id];
  P.kind = id => D.people[id] && D.people[id].kind;
  P.name = id => D.people[id].name;
  P.title = id => D.people[id].title;
  P.mood = () => 'ambitious'; /* faces stay calm and the same everywhere */
  P.avatar = (id, size, mood) => BW.h('span', { class: 'ava star', title: D.people[id].name, style: { width: size + 'px', height: size + 'px' } }, BW.h('img', { src: BW.charImg(id, mood || P.mood(id)), alt: D.people[id].name, draggable: 'false' }));
  P.chAvatar = (cid, size) => BW.h('span', { class: 'ava chlogo', title: D.channels[cid].name, style: { width: size + 'px', height: size + 'px', borderRadius: '12px', background: '#fff' } }, BW.h('img', { src: D.channels[cid].logo, alt: D.channels[cid].name, draggable: 'false', style: { objectFit: 'contain', padding: '4px' } }));
  /* contacts shown in Messages: public people always, lawyers only once found on Boogle, police only after they wrote */
  P.contacts = () => { const s = st(); return IDS.filter(id => { const k = D.people[id].kind; return k === 'rep' || k === 'judge' || k === 'polit' || k === 'pres' || (k === 'law' && s.found[id]); }); };
  P.find = id => { const s = st(); if (!s.found[id]) { s.found[id] = 1; BW.save.commit(); } };
  P.taxMult = () => { const s = S().power; return s ? D.policies.tax.opts[s.laws.tax].v : 1; };
  P.laws = () => st().laws;

  /* ---------- money ---------- */
  const spend = a => { const w = BW.bank.w(); if (w.hand < a) { BW.ui.toast('You need ' + F.usd(a) + ' in hand cash.', 'bad'); return false; } w.hand -= a; BW.sfx('coin'); BW.ui.refreshTop(); return true; };
  const force = a => { const w = BW.bank.w(), T = BW.econ.tax(), p = Math.min(a, Math.max(0, w.hand)); w.hand -= p; T.debt = (T.debt || 0) + (a - p); BW.ui.refreshTop(); };
  const round50 = v => Math.max(50, Math.round(v / 50) * 50);

  /* ---------- news pictures ---------- */
  const poolOf = cat => { const p = (BW.NEWSPICS2 && BW.NEWSPICS2[cat]) || []; return p.length ? p.map(x => x.f) : []; };
  P.img = cat => { const a = poolOf(cat); return a.length ? pick(a) : (BW.news2 ? BW.news2.pic(cat, '') : ''); };

  /* ---------- the wire: real events and rumors ---------- */
  const fill = (t, o) => t.replace(/\{co\}/g, o.co).replace(/\{pct\}/g, o.pct || '').replace(/\{why\}/g, o.why || '');
  const reporters = ch => of('rep').filter(i => D.people[i].ch === ch);
  function publish(ch, rep, text, tk, kind, truth, cat) {
    const s = st(), img = P.img(cat), e = { h: W().h, ch: ch, rep: rep, text: text, tk: tk || null, k: kind, img: img, truth: truth };
    s.log.unshift(e); s.log.length = Math.min(s.log.length, 90);
    if (truth === 'rumor' || truth === 'corr' || Math.random() < .45) BW.live.postRaw(0, { who: 'pw:' + (rep && Math.random() < .75 ? rep : ch), text: text, kind: 'news', img: img, ch: ch });
      }
  function rows() { const w = W(); return BW.LISTED.filter(x => w.co[x.tk]); }
  function newWire() {
    const s = st(), w = W(), list = rows(); if (!list.length) return;
    const co = pick(list), up = Math.random() < .5, now = w.h;
    const rumor = s.rumorCh && Math.random() < .5 * [1.5, 1, .6][P.law('oversight')];
    if (!rumor) {
      const mag = rnd(.025, .08), pct = (mag * 100).toFixed(1) + '%', why = pick(D.heads[up ? 'why_up' : 'why_down']);
      [[.3, ri(0, 3)], [.25, ri(10, 20)], [.25, ri(24, 40)], [.2, ri(44, 70)]].forEach(m => s.pend.push({ h: now + m[1], kind: 'move', tk: co.tk, f: 1 + (up ? 1 : -1) * mag * m[0] }));
      CH.forEach(c => {
        if (Math.random() > (c === 'gnn' ? .72 : .55)) return;
        const rel = s.ch[c].rel, ex = 1 + (1 - rel) * rnd(0, .8), p2 = (mag * ex * 100).toFixed(1) + '%', rep = pick(reporters(c));
        s.pend.push({ h: now + ri(0, 14) + (rel < .5 ? 6 : 0), kind: 'story', ch: c, rep: rep, text: fill(pick(D.heads[up ? 'real_up' : 'real_down']), { co: co.name, pct: p2, why: why }), tk: co.tk, k: up ? 'g' : 'r', truth: 'real', cat: up ? 'surge' : 'crash' });
      });
    } else {
      const c = s.rumorCh, mag = rnd(.05, .12), rep = pick(reporters(c)), key = up ? 'rumor_up' : 'rumor_down';
      s.pend.push({ h: now + ri(6, 18), kind: 'move', tk: co.tk, f: 1 + (up ? 1 : -1) * mag * .6 },
        { h: now + ri(80, 170), kind: 'move', tk: co.tk, f: 1 / (1 + (up ? 1 : -1) * mag * .6 * rnd(.7, 1)) },
        { h: now + ri(0, 8), kind: 'story', ch: c, rep: rep, text: fill(pick(D.heads[key]), { co: co.name }), tk: co.tk, k: up ? 'g' : 'r', truth: 'rumor', cat: up ? 'surge' : 'crash' });
      if (Math.random() < .25) { const o = pick(CH.filter(x => x !== c)); s.pend.push({ h: now + ri(12, 40), kind: 'story', ch: o, rep: pick(reporters(o)), text: 'Reports say ' + fill(pick(D.heads[key]), { co: co.name }).replace(/^Sources say /, '').replace(/^Insiders: /, '').replace(/^Unconfirmed: /, ''), tk: co.tk, k: up ? 'g' : 'r', truth: 'rumor', cat: 'desk' }); }
      if (Math.random() < .6) { const o = pick(CH.filter(x => x !== c)); s.pend.push({ h: now + ri(30, 80), kind: 'story', ch: o, rep: pick(reporters(o)), text: fill(pick(D.heads.deny), { co: co.name }), tk: co.tk, k: 'y', truth: 'deny', cat: 'desk' }); }
      if (Math.random() < .55) s.pend.push({ h: now + ri(100, 200), kind: 'story', ch: c, rep: rep, text: fill(pick(D.heads.corr), { co: co.name }), tk: co.tk, k: 'y', truth: 'corr', cat: 'desk' });
    }
  }
  function runPend() {
    const s = st(), w = W(), due = s.pend.filter(p => p.h <= w.h); if (!due.length) return;
    s.pend = s.pend.filter(p => p.h > w.h); due.sort((a, b) => a.h - b.h);
    due.forEach(p => {
      if (p.kind === 'move') { const o = w.co[p.tk]; if (o) o.p *= p.f; }
      else if (p.kind === 'story') publish(p.ch, p.rep, p.text, p.tk, p.k, p.truth, p.cat || 'desk');
      else if (p.kind === 'law') enact(p);
      else if (p.kind === 'fpost') BW.feedgen && BW.feedgen.emit(p);
      else if (p.kind === 'case') openCase(p.type, p.opts);
      else if (p.kind === 'expose' || p.kind === 'expose2') expose(p);
      else if (p.kind === 'hear') hearing(p);
    });
  }
  function dailyDrift() {
    const s = st(), d = Math.floor(W().h / 24); if (s.lastDay === d) return; s.lastDay = d;
    CH.forEach(c => { s.ch[c].rel = cl(s.ch[c].rel + rnd(-.12, .12), .12, .95); });
    IDS.forEach(id => { const p = s.pp[id], k = D.people[id].kind;
      if (p.rel != null) p.rel = cl(p.rel + rnd(-.14, .14), .1, .95);
      if (p.greed != null) { p.greed = cl(p.greed + rnd(-.1, .1), .05, .9); p.strict = cl(p.strict + rnd(-.1, .1), .1, .95); }
      if (k === 'law') { p.mood = cl(p.mood + rnd(-.3, .3), 0, 1); if (p.cool > 0) p.cool--; p.skill = cl(p.skill + rnd(-.04, .04), .3, .95); p.ethics = cl(p.ethics + rnd(-.06, .06), .2, .95); }
      if (k === 'polit') p.price = cl(p.price + rnd(-.1, .1), .3, 1.4);
      if (Math.random() < .35) p.mood = pick(BW.MOODS); });
    /* the planted channel changes without warning; sometimes nobody is planted */
    if (W().h >= s.rumorUntil) { s.rumorCh = Math.random() < .22 ? null : pick(CH); s.rumorUntil = W().h + ri(24, 96); }
  }

  /* ---------- reporters and politicians post on FaceBiz ---------- */
  const OPIN = { up: ['Watch {co}: volume is unusual today.', 'My notebook says {co} is the story of the day.', 'Hearing chatter about {co}. Take it with salt.', '{co} is getting more attention than its news deserves. I will explain what I mean tonight.', 'Three sources, one theme: {co} orders look firmer than the price says.', 'If you follow one stock today, make it {co}. Here is why I am watching.'], dn: ['Careful with {co}. The desk is talking.', '{co} looks heavy today. I would wait.', 'Why is {co} drifting lower when nothing has been announced? I am asking around.', 'A quiet fall in {co}. Quiet falls are the ones worth understanding.', 'Two analysts I trust are cautious on {co}. I will tell you what they said.'] };
  function reporterPost() {
    if (BW.feedgen && Math.random() < .0) return;
    const s = st(), id = pick(of('rep')), p = s.pp[id], ch = D.people[id].ch, list = rows(), w = W();
    const mv = x => w.co[x.tk].p / w.co[x.tk].open - 1, top = list.slice().sort((a, b) => Math.abs(mv(b)) - Math.abs(mv(a)))[0];
    const honest = Math.random() < p.rel * .6 + s.ch[ch].rel * .4, co = honest ? top : pick(list), up = honest ? mv(top) >= 0 : Math.random() < .5;
    const text = fill(pick(OPIN[up ? 'up' : 'dn']), { co: co.name });
    const np = { who: 'pw:' + id, title: co.name + (up ? ': what I am watching' : ': a note of caution'), text: text, kind: 'news', img: Math.random() < .5 ? P.img(up ? 'surge' : 'crash') : undefined, ch: ch };
    if (BW.feedgen && BW.feedgen.dup(np)) return;
    BW.live.postRaw(0, np);
  }
  function politPost() {
    if (Math.random() < .3) { const rv = RIVALS[0], x = pick(rv), y = rv[0] === x ? rv[1] : rv[0]; return BW.live.postRaw(0, { who: 'pw:' + x, text: pick(FEUD).replace(/\{n\}/g, sur(y)), kind: 'news' }); }
    const id = pick(of('polit').concat(['president'])), s = st(), L = s.laws, pc = pick(Object.keys(D.policies));
    const say = { oversight: ['Markets work best when the referee stays out of the way.', 'Every rule we add is a cost for someone. Show me what it protects.', 'A market without a referee is a casino. I want clear rules.'], antitrust: ['Big is not bad. Big and unaccountable is.', 'Competition keeps prices honest. I will protect it.', 'Our champions compete with the world. Let them grow.'], tax: ['Families and founders need tax certainty. I am working on it.', 'Every dollar of tax must be justified. Ask me why.'], tariff: ['Trade is a tool, not a religion. My committee is reviewing tariffs.', 'Our factories deserve a fair fight on imports.'], grant: ['Small businesses are this country. Grants are an investment.', 'Show me a bakery that closed for lack of a grant, and I will show you a vote.'] };
    BW.live.postRaw(0, { who: 'pw:' + id, text: pick(say[pc]), kind: 'biz' });
  }

  /* ---------- laws: the president decides, politicians push ---------- */
  /* rival politicians: Reed (finance) and Quill (trade) disagree in public and rarely vote together; Hart (governor) swings between them */
  const RIVALS = [['politician_01', 'politician_03']];
  const FEUD = ['I will not take lessons on the budget from Senator {n}.', 'Everyone knows who pays Senator {n}. Follow the donations, not the speeches.', 'Senator {n} talks about families. Ask the families what his plan cost them.', 'Senator {n} votes for whoever called him last. We will see on Thursday.', 'My colleague {n} calls it reform. I call it a gift to his friends.'];
  P.law = k => { const v = st().laws[k]; return v != null ? v : 1; };
  const sur = id => D.people[id].name.split(' ').pop();
  const SIDE = ['', 'Backed by ', 'Pushed by '];
  function newLaw() {
    const s = st(), keys = Object.keys(D.policies), now = W().h, pols = of('polit');
    /* a pact: two politicians who are not rivals push the rules that help big business (looser oversight, weaker competition law) */
    const open = ['oversight', 'antitrust'].filter(k => P.law(k) !== 0), pact = open.length > 0 && Math.random() < .4, pc = pact ? pick(open) : pick(keys), ki = keys.indexOf(pc), pl = s.pres || (s.pres = { lean: [], strict: rnd(.2, .8) });
    const picks = pols.map(id => {
      const pr = s.pp[id]; let pref = pr.lean[ki] != null ? pr.lean[ki] : (pr.lean[ki] = ri(0, 2)), wt = 1;
      const d = s.don.find(x => x.pol === id && x.topic === pc && x.until > now);
      if (d) { const honor = Math.random() < cl(.5 + d.k * .2 - (pr.price - .8) * .3, .2, .92); if (honor) { pref = d.dir; wt = 1 + Math.min(3, d.k * 1.5); d.used = 1; } else d.betrayed = 1; }
      return { id: id, pref: pref, wt: wt, don: !!(d && !d.betrayed) };
    });
    let pair = null;
    if (pact) { const ok = [['politician_01', 'politician_02'], ['politician_02', 'politician_03']][ri(0, 1)]; pair = ok; picks.forEach(x => { if (ok.includes(x.id) && !x.don) { x.pref = 0; x.wt += .5; } }); }
    /* rivals vote against each other unless money moved one of them */
    const ra = picks.find(x => x.id === RIVALS[0][0]), rb = picks.find(x => x.id === RIVALS[0][1]);
    if (ra && rb && ra.pref === rb.pref && !ra.don && !rb.don && Math.random() < .6) rb.pref = (rb.pref + ri(1, 2)) % 3;
    const votes = [0, 0, 0]; picks.forEach(x => { votes[x.pref] += x.wt; });
    let best = 0; votes.forEach((v, i) => { if (v > votes[best]) best = i; });
    const agree = picks.filter(x => x.pref === best).map(x => x.id), cur = P.law(pc);
    /* the president signs or vetoes; with no clear majority he decides on his own */
    const pp = pl.lean[ki] != null ? pl.lean[ki] : (pl.lean[ki] = ri(0, 2));
    let veto = false, why = '';
    if (agree.length < 2) { why = 'deadlock'; best = Math.random() < .7 ? pp : cur; }
    else if (best !== pp && best !== cur && Math.random() < (.35 + pl.strict * .25) * (agree.length === 3 ? .4 : 1)) { veto = true; best = cur; }
    s.pend.push({ h: now, kind: 'law', pc: pc, v: best, agree: agree.length >= 2 ? agree : [], veto: veto, why: why, pact: !!pact && agree.length >= 2 });
    s.nextLaw = now + ri(24 * 25, 24 * 55);
  }
  function enact(p) {
    const s = st(), pol = D.policies[p.pc], opt = pol.opts[p.v], old = P.law(p.pc); s.laws[p.pc] = p.v;
    const who = p.agree && p.agree.length ? (p.agree.length === 3 ? 'all three politicians' : p.agree.map(sur).map(n => 'Senator ' + n).join(' and ').replace('Senator Hart', 'Governor Hart')) : '';
    let text;
    if (p.veto) text = 'President Ashford vetoes a bill backed by ' + who + ' on ' + pol.name.toLowerCase() + '. The law stays as it was.';
    else if (p.why === 'deadlock') text = 'The politicians could not agree on ' + pol.name.toLowerCase() + '. President Ashford decides alone: ' + opt.say + '.' + (p.v === old ? ' Nothing changes.' : '');
    else text = (p.pact ? who + ' made a pact. ' : who ? 'Backed by ' + who + '. ' : '') + 'President Ashford signs a new law: ' + opt.say + '.' + (p.v === old ? ' Nothing changes.' : '');
    s.lawLog.unshift({ h: W().h, pc: p.pc, v: p.v, text: text }); s.lawLog.length = Math.min(s.lawLog.length, 20);
    const bad = p.pc === 'oversight' || p.pc === 'antitrust' ? p.v < old : p.pc === 'tax' ? p.v > old : false;
    BW.live.newsRaw(text, p.v === old ? 'y' : (p.pc === 'tax' ? (p.v < old ? 'g' : 'r') : bad ? 'r' : 'y'), null, P.img('politics'));
    BW.live.postRaw(0, { who: 'pw:president', text: text, kind: 'news', img: P.img('politics') });
    if (p.pact && p.v !== old) BW.live.postRaw(0, { who: 'pw:' + RIVALS[0][1], text: pick(['The pact is a gift to the biggest companies. I did not sign it and I will say so.', 'Ask who gains when the rules get looser. It is not the small shops.']), kind: 'news' });
    if (p.pc === 'tariff' && p.v !== old) {
      const dir = D.policies.tariff.opts[p.v].v - D.policies.tariff.opts[old].v, w = W();
      BW.live.all().forEach(c => { const o = w.co[c.tk]; if (!o) return; if (/ship|logist|retail|trade|import/i.test(c.sector)) o.p *= 1 - .04 * dir; else if (/farm|steel|factory|manufact|industrial/i.test(c.sector)) o.p *= 1 + .04 * dir; });
    }
    s.don.forEach(d => { if (d.topic === p.pc && d.until > W().h && !d.done) { d.done = 1; if (d.betrayed) { BW.ui.toast(P.name(d.pol) + ' took your money and did not deliver.', 'bad'); } else if (d.used && d.dir === p.v) BW.ui.toast('The new law matches what you paid for.', 'good'); } });
    BW.save.commit();
  }
  function grantDaily() {
    const s = st(), g = s.laws.grant; if (!g || (W().h - (s.lastGrant || 0)) < 24 * 30) return;
    if (BW.game.gateCount() < 1 || nw() > 5e6) return; s.lastGrant = W().h;
    const a = round50(900 * g * (1 + BW.game.gateCount() * .35)); BW.bank.w().hand += a; BW.ui.refreshTop();
    BW.live.newsRaw('Small business grant paid out. Owners below five million in net worth receive ' + F.usd(a) + ' this month.', 'g', null, P.img('retail')); BW.ui.toast('Small business grant: ' + F.usd(a), 'good');
  }

  /* ---------- cases: police, lawyers, court ---------- */
  const CASES = {
    license: { t: 'Missing business permit', who: 'police_03', pct: .004, min: 150, g: .55, say: 'A routine check found that one of your operations has no valid permit on file.' },
    safety: { t: 'Workplace safety complaint', who: 'police_03', pct: .006, min: 200, g: .5, say: 'A complaint says your workplace broke a safety rule. We have to look into it.' },
    consumer: { t: 'Customer complaint about refunds', who: 'police_02', pct: .005, min: 150, g: .4, say: 'A customer says you refused a refund you owed. The file is open.' },
    wage: { t: 'Overtime pay complaint', who: 'police_02', pct: .008, min: 250, g: .5, say: 'A worker says overtime was not paid. We need your records.' },
    advert: { t: 'False advertising report', who: 'police_02', pct: .01, min: 300, g: .35, say: 'Your product page promises more than it delivers, according to a report we received.' },
    tax: { t: 'Review of your tax filing', who: 'police_01', pct: .015, min: 500, g: .3, say: 'Your last tax filing has numbers that do not match what we see elsewhere.', tax: 1 },
    selfd: { t: 'Self-dealing from a foundation', who: 'police_01', pct: .03, min: 1500, g: 1, say: 'Money from a tax-exempt foundation was used for your own benefit. That is not allowed.', tax: 1, illegal: 1 },
    bribe: { t: 'Bribery', who: 'police_01', pct: .04, min: 2500, g: 1, say: 'We have evidence that money was offered to an official in exchange for a favor.', illegal: 1 },
    taxdue: { t: 'Unpaid tax', who: 'police_01', pct: .02, min: 800, g: 1, say: 'Your tax account shows a balance you have not paid for weeks. The law adds penalties and the case goes to the court if you wait.', tax: 1 },
    manip: { t: 'Market manipulation', who: 'police_01', pct: .06, min: 6000, g: 1, say: 'A news story that moved a stock was paid for by you. Moving a price with a planted story is market manipulation.', illegal: 1 },
    antitrust: { t: 'Monopoly investigation', who: 'police_01', pct: .05, min: 20000, g: 1, say: 'You hold too large a share of a market and your prices hurt buyers. The competition office ordered an investigation.' },
    gouging: { t: 'Price gouging complaint', who: 'police_02', pct: .02, min: 3000, g: .7, say: 'Customers say your prices jumped far above fair levels in a market where they have no other choice.' }
  };
  const OPEN = { police_01: ['Mr. Brandt, business crimes. Please read this carefully.', 'This is Chief Inspector Brandt.'], police_02: ['Detective Torres here. I will be direct with you.', 'Torres, financial investigations. We have a matter to settle.'], police_03: ['Officer Doyle from licensing. Nothing personal, it is the rule.', 'Hello. Officer Doyle, licensing and inspection.'] };
  function openCase(type, o) {
    const s = st(), T = CASES[type], w = W(); o = o || {};
    const fine = round50(Math.min(T.min * 40, Math.max(T.min, nw() * T.pct * rnd(.6, 1.4))) * (o.mul || 1) * (BW.realism ? BW.realism.fineMul(type) : 1));
    const c = { id: s.cid++, type: type, title: T.t, who: T.who, fine: fine, guilty: o.guilty != null ? o.guilty : Math.random() < T.g, evid: rnd(.3, .9), due: w.h + 24 * ri(5, 9), state: 'open', lawyer: null, illegal: !!T.illegal, opened: w.h, fee: 0, remedy: o.remedy || null };
    s.cases.push(c);
    const text = pick(OPEN[T.who]) + ' Case #' + c.id + ': ' + T.t + '. ' + T.say + ' The fine is ' + F.usd(fine) + '. You have until day ' + day(c.due) + ' to respond, or the court decides without you.';
    BW.dm.deliver(T.who, { text: text, card: { kind: 'case', cid: c.id } });
    BW.save.commit(); return c;
  }
  P.openCase = openCase;
  const caseOf = id => st().cases.find(c => c.id === id);
  P.caseOf = caseOf;
  const say = (id, text, extra) => BW.dm.deliver(id, Object.assign({ text: text }, extra || {}));
  const sys = (id, text) => BW.dm.deliver(id, { sys: 1, text: text });
  function close(c, how) { c.state = 'closed'; c.how = how; BW.save.commit(); BW.dm.refresh && BW.dm.refresh(); }
  P.act = function (cid, act) {
    const c = caseOf(cid); if (!c || c.state !== 'open') return; const s = st(), pr = s.pp[c.who];
    if (act === 'pay') { if (!spend(c.fine)) return; say(c.who, pick(['Payment received. The case is closed.', 'Thank you. Case #' + c.id + ' is closed. Keep your records in order next time.'])); close(c, 'paid'); return; }
    if (act === 'bribe') {
      const amt = round50(c.fine * .5), p = cl(pr.greed * (1 - pr.strict * .55) + (c.guilty ? .08 : 0) - (c.type === 'bribe' ? .4 : 0), .04, .85);
      if (Math.random() < p) { if (!spend(amt)) return; c.how = 'bribed'; say(c.who, pick(['I never saw this. Leave the envelope on the desk and go.', 'The file is gone. We never spoke.']), { }); sys(c.who, 'You paid ' + F.usd(amt) + ' under the table. Case closed. This is a crime, and people talk.'); close(c, 'bribed');
        if (Math.random() < .4) s.pend.push({ h: W().h + ri(48, 480), kind: 'expose', cid: c.id }); }
      else { c.fine = round50(c.fine * 1.5); c.evid = Math.min(.95, c.evid + .25); c.state = 'open'; say(c.who, pick(['Did you just offer me money? I am writing that down. The fine is now ' + F.usd(c.fine) + ' and this goes to court.', 'That is bribery. Do not try it again. The case goes to court and the fine rises to ' + F.usd(c.fine) + '.']));
        s.pend.push({ h: W().h + 1, kind: 'hear', cid: c.id }); c.state = 'court'; BW.save.commit(); BW.dm.refresh && BW.dm.refresh(); }
      return;
    }
    if (act === 'settle') {
      const l = c.lawyer && s.pp[c.lawyer]; if (!l) return;
      if (Math.random() < .4 + l.skill * .4) { const a = round50(c.fine * rnd(.5, .75)); if (!spend(a)) return; say(c.lawyer, 'I settled it for ' + F.usd(a) + ' instead of ' + F.usd(c.fine) + '. It is over.'); close(c, 'settled'); }
      else { say(c.lawyer, 'They would not move on the number. Pay in full, or we go before the judge. Your call.'); }
      return;
    }
    if (act === 'court') { c.state = 'court'; s.pend.push({ h: W().h + ri(24, 72), kind: 'hear', cid: c.id }); say(c.who, 'Understood. The case goes to court. You will hear from the judge.'); BW.save.commit(); BW.dm.refresh && BW.dm.refresh(); return; }
    if (act === 'ignore') { BW.ui.toast('Case #' + c.id + ': if you ignore it, the court decides without you.', 'bad'); }
  };
  function hearing(p) {
    const s = st(), c = caseOf(p.cid); if (!c || c.state === 'closed') return; const l = c.lawyer && s.pp[c.lawyer];
    let win = (c.guilty ? .1 : .62) - (c.evid - .5) * .4 + (l ? l.skill * .35 : -.06);
    if (c.how === 'bribed') win = .03; win = cl(win, .03, .92);
    const ok = Math.random() < win;
    const facts = ok ? (c.guilty ? 'The evidence was thin and the defense raised reasonable doubt. Dismissed.' : 'The facts do not support the charge. The case is dismissed.') : (c.guilty ? 'The facts show the violation took place. The fine stands.' : 'The defendant did not give the court enough to rule otherwise. The fine stands.');
    const pay = ok ? 0 : round50(c.fine * 1.25);
    if (pay) force(pay);
    s.verd.unshift({ h: W().h, cid: c.id, title: c.title, ok: ok, text: facts, pay: pay, lawyer: !!c.lawyer }); s.verd.length = Math.min(s.verd.length, 15);
    say('judge', 'Case #' + c.id + ' (' + c.title + '). ' + facts + (pay ? ' You owe ' + F.usd(pay) + ' including court costs.' : ' No fine.'));
    BW.ui.toast(ok ? 'Court: case dismissed.' : 'Court: you lost. ' + F.usd(pay), ok ? 'good' : 'bad');
    close(c, ok ? 'won' : 'lost');
    if (ok && BW.meta) BW.meta.note('casewon');
    if (!ok && c.remedy && BW.empire) BW.empire.remedy(c);
  }
  function expose(p) {
    const c = caseOf(p.cid); if (!c) return; const rep = 'reporter_06', text = 'Apex News investigation: an owner paid a police officer to close a file. Documents are in our hands.';
    publish('apex', rep, text, null, 'r', 'real', 'crime');
    openCase('bribe', {});
  }
  function caseTick() {
    const s = st(), w = W();
    s.cases.forEach(c => { if (c.state === 'open' && w.h >= c.due) { const pay = round50(c.fine * 1.2); force(pay); say(c.who, 'You did not answer in time. The court ruled without you. Fine with penalties: ' + F.usd(pay) + '.'); sys(c.who, 'Case #' + c.id + ' closed by default.'); c.state = 'closed'; c.how = 'default'; if (c.remedy && BW.empire) BW.empire.remedy(c); } });
    if (BW.game.gateCount() >= 2 && w.h >= s.nextCase) {
      if (s.nextCase) { const k = pick(['license', 'safety', 'consumer', 'wage', 'advert', 'tax']), ls = S().store && S().store.listing, hype = ls && /guarantee|miracle|100%|best in the world/i.test((ls.title || '') + ' ' + (ls.desc || '')); openCase(k, k === 'advert' && hype ? { guilty: true } : {}); }
      s.nextCase = w.h + Math.round(ri(24 * 35, 24 * 75) * (BW.rep ? BW.rep.caseMul() : 1) * (BW.realism ? BW.realism.cases() : 1));
    }
    const T = BW.econ.tax(), pl = T && T.plan;
    /* unpaid tax: after about three weeks of debt the police open a case, repeated every 45 days while it stays unpaid */
    if (T && T.debt > 300) { s.taxFlag = s.taxFlag || w.h; if (w.h - s.taxFlag > 24 * 20 && w.h >= (s.nextTax || 0)) { openCase('taxdue', { guilty: true, mul: 1 + Math.min(2, T.debt / Math.max(1000, nw() * .01)) }); s.nextTax = w.h + 24 * 45; } } else s.taxFlag = 0;
    if (pl && pl.selfd > s.seenSelfd) { s.seenSelfd = pl.selfd; if (Math.random() < .55) s.pend.push({ h: w.h + ri(48, 200), kind: 'case', type: 'selfd', opts: { guilty: true } }); }
  }

  /* ---------- messages to these people ---------- */
  const typeWords = { license: /permit|licen/i, safety: /safety|workplace/i, consumer: /refund|customer/i, wage: /overtime|wage|pay/i, advert: /advert|listing|false/i, tax: /tax|filing/i, selfd: /foundation|self/i, bribe: /bribe/i, taxdue: /unpaid|tax due|back tax/i, manip: /manipulat|story|rumor/i, antitrust: /monopol|market share|competition/i, gouging: /gouging|price/i };
  const lawyerQuote = (l, c) => round50((l.fee + c.fine * .12) * (BW.rep ? BW.rep.feeMul() : 1));
  P.reply = function (id, intent, text) {
    const s = st(), k = D.people[id].kind, p = s.pp[id], low = text.toLowerCase();
    const later = (fn, ms) => setTimeout(fn, ms || ri(900, 3200));
    if (k === 'law') return later(() => lawyerReply(id, text, low, intent));
    if (k === 'judge') return later(() => {
      if (/bribe|money|pay you|envelope|favou?r|\$\s?\d/i.test(text)) { s.warn++; if (s.warn >= 2) { const f = round50(Math.max(500, nw() * .002)); force(f); return say(id, 'Contempt of court. Contacting a judge this way is forbidden. Fine: ' + F.usd(f) + '. The court does not take money, and does not take orders from anyone.'); }
        return say(id, 'This is a warning. The court cannot be paid or persuaded. Decisions follow facts and the law, nothing else.'); }
      say(id, pick(['I cannot discuss any matter outside the courtroom. If you have a case, the facts will be heard.', 'The court is neutral. It does not take sides, and it does not take favors.', 'Bring facts and a competent lawyer. That is all the court needs.']));
    });
    if (k === 'rep') return later(() => /plant|pump|boost|promote|push|favou?rable story|good story/i.test(low) ? plantAsk(id, text, p) : repTip(id, p));
    if (k === 'polit') return later(() => politReply(id, text, p));
    if (k === 'pres') return later(() => presReply(id, text, low));
    if (k === 'pol') return later(() => policeChat(id, text, low));
  };
  function policeChat(id, text, low) {
    const open = st().cases.filter(c => c.state === 'open' && c.who === id);
    if (/bribe|envelope|cash|\bpay you\b/i.test(low) && open.length) { const c = open[0]; BW.dm.deliver(id, { sys: 1, text: 'Use the buttons on the case message to respond.' }); return; }
    say(id, open.length ? 'Case #' + open[0].id + ' is still open. You can pay, go to court, or hire a lawyer. Find one on Boogle.' : pick(['There is nothing open with my name on it right now. Keep your records clean.', 'No open case for you at the moment. Do not take that as friendship.']));
  }
  function repTip(id, p) {
    const s = st(), w = W(); if ((s.tip[id] || 0) > w.h - 10) return say(id, pick(['Nothing new since we spoke. Ask me later.', 'I am on deadline. Give me a few hours.']));
    s.tip[id] = w.h; const list = rows(), ch = D.people[id].ch;
    const move = s.pend.filter(x => x.kind === 'move' && x.h > w.h)[0];
    let co, up, note;
    if (move && Math.random() < p.rel) { const c = BW.live.get(move.tk); co = c; up = move.f > 1; note = 'I have it from two people close to the company.'; }
    else if (s.rumorCh === ch && Math.random() < .6) { co = pick(list); up = Math.random() < .5; note = 'My editor wants this on air tonight.'; }
    else { co = pick(list); up = Math.random() < .5; note = 'It is only a feeling, to be honest.'; }
    say(id, (up ? 'I hear ' + co.name + ' may move up soon. ' : 'I hear ' + co.name + ' may fall soon. ') + note + ' Do not quote me. And remember: trading on non-public company information is insider trading, a crime. Treat a tip as a rumor, never as a plan.');
  }
  function lawyerReply(id, text, low, intent) {
    const s = st(), l = s.pp[id], open = s.cases.filter(c => c.state === 'open' && !c.lawyer);
    if (/hide|evade|evasion|launder|offshore secret|off the books|cash only|fake invoice/i.test(low)) return say(id, Math.random() < l.ethics ? 'I will stop you right there. I do not help anyone hide money or break the law. Legal planning, yes. Tricks, no.' : 'I cannot put that in writing. Come to my office and ask me again with the door closed.');
    if (/fee|cost|price|how much|retainer/i.test(low) && !open.length) return say(id, 'My retainer starts around ' + F.usd(l.fee) + ', and goes up with the size of the case. Tell me about yours.');
    if (l.mood < .22 || l.cool > 0) { return say(id, pick(['I am fully booked this week. Try me again in a few days.', 'My calendar is full. Write again next week.', 'Not taking new clients right now.'])); }
    if (open.length) {
      let c = open.find(x => typeWords[x.type].test(low)) || open[0];
      if (c.illegal && Math.random() < l.ethics * .95) return say(id, 'I read the file. This is built on something illegal, and I will not defend it. I wish you luck with someone else.');
      const fee = lawyerQuote(l, c);
      return say(id, 'I looked at Case #' + c.id + ' (' + c.title + '). ' + pick(['I have handled similar ones.', 'I need your side of the story, but I can take it.', 'It is not simple, but it is not hopeless.']) + ' My fee is ' + F.usd(fee) + ' up front.', { card: { kind: 'retain', cid: c.id, fee: fee, state: 'open' } });
    }
    if (/tax|plan|foundation|charity|deduct/i.test(low)) { const fee = round50(l.fee * .6 * (BW.rep ? BW.rep.feeMul() : 1)); return say(id, 'I can review your tax plan: charity, foundation and credit line, and tell you where it is safe and where it is not. ' + F.usd(fee) + ' for the review.', { card: { kind: 'review', fee: fee, state: 'open' } }); }
    say(id, pick(['What is the problem? If you have a case number, give it to me and say what you are accused of.', 'Tell me what happened and what you need. Legal tax planning, a police case, a contract.']));
  }
  /* cards in messages call these */
  P.retain = function (id, m) {
    const c = caseOf(m.card.cid), s = st(), l = s.pp[id]; if (!c || c.state !== 'open') return; if (!spend(m.card.fee)) return;
    m.card.state = 'accepted'; c.lawyer = id; l.cool = ri(2, 5); l.mood -= .3; c.fee = m.card.fee; if (BW.meta) BW.meta.note('lawyer');
    const strong = c.guilty ? l.skill < .6 : l.skill > .45, hint = (Math.random() < .35 + l.skill * .5) === (c.guilty) ? 'The other side has some evidence, so be careful.' : 'I think the evidence is weak.';
    say(id, 'I am on it. ' + hint + ' You can settle, pay, or go to court. Use the buttons on the case message and I will stand with you.'); BW.save.commit(); BW.dm.refresh && BW.dm.refresh();
  };
  P.review = function (id, m) {
    const s = st(), l = s.pp[id]; if (!spend(m.card.fee)) return; m.card.state = 'accepted'; l.mood -= .15; if (BW.meta) BW.meta.note('lawyer');
    const pl = (BW.econ.tax() || {}).plan || {}, bad = [];
    if (pl.selfd) bad.push('Paying yourself from the foundation is self-dealing. Stop it, and expect a case.');
    if (pl.sbl && BW.bank.holdTotal && pl.sbl > BW.bank.holdTotal() * .4) bad.push('Your credit line is high against your holdings. A market drop could force a sale.');
    if (pl.fnd && pl.fgiven < pl.fnd * .05) bad.push('Your foundation gives less than 5 percent a year. The excess tax applies.');
    s.counsel = W().h + 24 * 90;
    say(id, bad.length ? 'Review done. ' + bad.join(' ') : 'Review done. What you have is legal and reasonable. Keep paper for every move. I will note that you took advice, which helps if anyone asks.');
    BW.save.commit(); BW.dm.refresh && BW.dm.refresh();
  };
  function politReply(id, text, p) {
    const s = st(), keys = Object.keys(D.policies), n = nw(), minAmt = Math.max(25000, Math.round(n * .01 / 5000) * 5000);
    const pc = keys.find(k => D.pwords[k].test(text)), amt = (() => { const m = text.match(/\$\s?([\d,]+(?:\.\d+)?)\s*(k|m)?/i); return m ? parseFloat(m[1].replace(/,/g, '')) * (m[2] ? (m[2].toLowerCase() === 'k' ? 1e3 : 1e6) : 1) : 0; })();
    if (n < 1e6) return say(id, 'My office is booked for months. Write to my staff, or come back when your business has grown.');
    if (pc && amt >= minAmt) {
      const dir = D.dirs.low.test(text) ? 0 : D.dirs.high.test(text) ? 2 : 1, pol = D.policies[pc], k = Math.min(4, amt / minAmt);
      return say(id, pick(['I hear you. A supporter who thinks like us is welcome. ', 'Generous. People like you keep this country going. ']) + 'Support for "' + pol.opts[dir].t + '" on ' + pol.name.toLowerCase() + ' for the next 30 days: ' + F.usd(Math.round(amt)) + '. I cannot promise how the vote goes. ' + (p.price > 1 ? 'There are other supporters too.' : ''), { card: { kind: 'fund', pol: id, topic: pc, dir: dir, amt: Math.round(amt), k: k, state: 'open' } });
    }
    if (pc && amt && amt < minAmt) return say(id, 'That is too small to move my attention. People who matter to this issue give at least ' + F.usd(minAmt) + '.');
    if (pc) return say(id, 'On ' + D.policies[pc].name.toLowerCase() + ': the law is ' + D.policies[pc].opts[s.laws[pc]].say + '. Mr. Faller\'s group follows this closely. If you want to be heard, tell me what you support and how much.');
    say(id, pick(['I speak with many owners. Tell me which law you care about: taxes, tariffs or grants.', 'Be specific. Which law, which direction, and what you can offer?']));
  }
  P.fund = function (id, m) {
    const s = st(), c = m.card; if (!spend(c.amt)) return; c.state = 'accepted';
    const d = { pol: c.pol, topic: c.topic, dir: c.dir, k: c.k, until: W().h + 24 * 30, amt: c.amt }; s.don.push(d);
    say(c.pol, 'Noted. We will see what the vote brings.'); sys(c.pol, 'You paid ' + F.usd(c.amt) + ' to a public official. If this is exposed, it is a crime.');
    if (Math.random() < .14 + (c.k > 2 ? .1 : 0)) s.pend.push({ h: W().h + ri(72, 700), kind: 'expose2', pol: c.pol });
    BW.save.commit(); BW.dm.refresh && BW.dm.refresh();
  };
  /* second exposure kind */
  const baseExpose = expose;
  expose = function (p) { if (p.kind === 'expose2') { publish('apex', 'reporter_06', 'Apex News: ' + P.name(p.pol) + ' took a large payment from a business owner before a key vote, our sources say.', null, 'r', 'real', 'politics'); openCase('bribe', { mul: 1.4 }); } else baseExpose(p); };

  /* ---------- paid stories (market manipulation) and the President's office ---------- */
  function plantAsk(id, text, p) {
    const s = st(), n = nw(), low = text.toLowerCase();
    if (n < 2e5) return say(id, 'Stories that move stocks are for people who move markets. Come back when your business is bigger.');
    const co = rows().find(x => low.includes(x.tk.toLowerCase()) || low.includes(x.name.toLowerCase().split(' ')[0]));
    if (!co) return say(id, 'Which company? Give me a name or a ticker.');
    if (Math.random() > p.rel * .8 + .1) return say(id, 'I do not sell stories. And I am noting that you asked.');
    const fee = round50(Math.max(2500, n * .004));
    say(id, 'I can make ' + co.name + ' the story of the day. ' + F.usd(fee) + ' for the "source" and my silence. This is market manipulation. If it comes out, you are the one charged, not me.', { card: { kind: 'favor', act: 'plant', tk: co.tk, name: co.name, fee: fee, state: 'open' } });
  }
  function presReply(id, text, low) {
    const s = st(), n = nw(), open = s.cases.filter(c => c.state === 'open' || c.state === 'court');
    if (n < 5e7) return say(id, 'The President receives thousands of messages. Your senator and governor carry the concerns of business owners to this office. Try them, and come back when your business is worth at least ' + F.usd(5e7) + '.');
    if (/pardon|waive|forgive|drop|cancel|case|fine/i.test(low) && open.length) {
      const c = open.slice().sort((a, b) => b.fine - a.fine)[0], fee = round50(c.fine * 1.6 + 50000);
      return say(id, 'The President does not touch the courts. But my chief of staff can arrange a waiver for a "contribution to the party": ' + F.usd(fee) + ' for Case #' + c.id + ' (' + c.title + ', fine ' + F.usd(c.fine) + '). No promise. If it comes out, it is a bribe.', { card: { kind: 'favor', act: 'pardon', cid: c.id, fee: fee, state: 'open' } });
    }
    if (/law|rule|veto|sign|oversight|monopol|competition|tax|tariff|grant/i.test(low)) return say(id, 'The Senate and the Governor write the laws. I sign or I veto. Today: ' + Object.keys(D.policies).map(k => D.policies[k].name.toLowerCase() + ' = ' + D.policies[k].opts[P.law(k)].t.toLowerCase()).join('; ') + '. Persuade the politicians, then see what reaches my desk. If two of them agree, I usually sign. If all three agree, I rarely stand in the way.');
    say(id, pick(['You may ask me about the laws, or about a case that is hurting your business. I do not promise anything.', 'Tell me what is on your mind: a law, or a case. Keep it short.']));
  }
  P.favor = function (id, m) {
    const s = st(), c = m.card, w = W(); if (!spend(c.fee)) return; c.state = 'accepted';
    if (c.act === 'plant') {
      const o = w.co[c.tk]; if (o) {
        const mag = rnd(.04, .09), ch = D.people[id].ch;
        s.pend.push({ h: w.h + ri(1, 8), kind: 'move', tk: c.tk, f: 1 + mag * .6 }, { h: w.h + ri(10, 30), kind: 'move', tk: c.tk, f: 1 + mag * .4 }, { h: w.h + ri(90, 180), kind: 'move', tk: c.tk, f: 1 / (1 + mag * .7) },
          { h: w.h + ri(1, 6), kind: 'story', ch: ch, rep: id, text: fill(pick(D.heads.rumor_up), { co: c.name }), tk: c.tk, k: 'g', truth: 'rumor', cat: 'surge' });
      }
      say(id, 'Done. Watch the screens tonight.'); sys(id, 'You paid ' + F.usd(c.fee) + ' for a planted story. If it is traced to you, it is market manipulation.');
      if (Math.random() < [.12, .3, .55][P.law('oversight')]) s.pend.push({ h: w.h + ri(72, 400), kind: 'case', type: 'manip', opts: { guilty: true } });
    } else if (c.act === 'pardon') {
      const k = caseOf(c.cid), pl = s.pres || (s.pres = { lean: [], strict: rnd(.2, .8) });
      if (!k || k.state === 'closed') { BW.save.commit(); return; }
      if (Math.random() < cl(.62 - pl.strict * .4, .12, .6)) { say('president', 'Your contribution was noted. Case #' + k.id + ' has been waived.'); close(k, 'pardoned'); if (Math.random() < .4) s.pend.push({ h: w.h + ri(72, 600), kind: 'expose2', pol: 'president' }); }
      else { k.fine = round50(k.fine * 1.25); k.state = 'court'; s.pend.push({ h: w.h + ri(24, 72), kind: 'hear', cid: k.id }); say('president', 'I am not able to help with Case #' + k.id + '. The contribution is kept as a donation. The case goes to court and the fine rises to ' + F.usd(k.fine) + '.'); }
    }
    BW.save.commit(); BW.dm.refresh && BW.dm.refresh();
  };

  /* ---------- the clock ---------- */
  P.tick = function () {
    const w = W(); if (!w || !BW.LISTED) return; const s = st();
    dailyDrift(); runPend(); caseTick(); grantDaily();
    if (!s.nextWire) { s.nextWire = w.h + 2; s.nextPost = w.h + 3; s.nextLaw = w.h + 24 * 20; }
    if (w.h >= s.nextWire) { newWire(); s.nextWire = w.h + ri(30, 70); }
    if (w.h >= s.nextPost) { if (Math.random() < .7) reporterPost(); else politPost(); s.nextPost = w.h + ri(48, 110); }
    if (w.h >= s.nextLaw) newLaw();
    BW.save.commit();
  };
  let started = false;
  P.start = () => { if (started || !BW.live || !BW.live.on) return; started = true; BW.live.on(() => { try { P.tick(); } catch (e) { console.error('power', e); } }); };
  P.start();
  P.who = w => { const id = String(w).slice(3); if (D.channels[id]) { const c = D.channels[id]; return { name: c.name, role: 'News channel', go: { type: 'pw', id: id }, ava: s => P.chAvatar(id, s) }; } if (!D.people[id]) return null; const q = D.people[id]; return { name: q.name, role: q.title, go: { type: 'pw', id: id }, ava: s => P.avatar(id, s) }; };
  P.channels = () => D.channels;
})(window.BW);
