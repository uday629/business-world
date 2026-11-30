/* Business World - Marketing Agency simulation (levels 5-7). One turn = one month.
   You sell hours of skilled work on monthly retainers. Real agency economics: utilization,
   pricing by value, niche, payment terms, scope creep, client concentration, founder dependence. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, clamp = BW.clamp, ui = BW.ui, uday = BW.uday;
  const cfg = s => BW.LEVELS[s.lvl - 1].sim;
  const IND = [
    { id: 'food', name: 'Restaurants', bud: .7, late: .35, hrs: 1, churn: .06 },
    { id: 'shop', name: 'Online shops', bud: 1, late: .12, hrs: 1, churn: .045 },
    { id: 'home', name: 'Real estate agents', bud: 1.1, late: .15, hrs: .9, churn: .05 },
    { id: 'clinic', name: 'Health clinics', bud: 1.35, late: .06, hrs: 1.1, churn: .03 },
    { id: 'saas', name: 'Software startups', bud: 1.6, late: .1, hrs: 1.35, churn: .055 }
  ];
  const ind = id => IND.find(x => x.id === id);
  const HRS = 160, JR = { h: 130, e: .75, q: 62, w: 4600 }, SR = { h: 130, e: 1.05, q: 86, w: 9200 };
  const TERMS = { upfront: [0, .72], net30: [1, 1], net60: [2, 1.12] };

  const wage = (s, x) => x.w * cfg(s).wage;
  const need = s => s.clients.reduce((a, c) => a + c.hrs, 0);
  const founderDel = s => Math.max(0, HRS - s.hrs.sales - s.hrs.content);
  const cap = s => founderDel(s) + s.team.jr * JR.h * JR.e * (s.ramp.jr ? .5 : 1) + s.team.sr * SR.h * SR.e * (s.ramp.sr ? .5 : 1);
  const util = s => { const c = cap(s); return c > 0 ? need(s) / c : 9; };
  const mrr = s => s.clients.reduce((a, c) => a + c.fee, 0);
  const recv = s => s.recv.reduce((a, x) => a + (x.bad ? 0 : x.amt), 0);
  function quality(s) {
    const fd = founderDel(s), j = s.team.jr * JR.h, r = s.team.sr * SR.h, t = fd + j + r || 1;
    const q = (fd * 80 + j * JR.q + r * SR.q) / t, u = util(s);
    return u > 1 ? q / Math.pow(u, 1.5) : q;
  }
  function valuation(s) {
    const a = s.hist.slice(-3); if (a.length < 2) return 0;
    /* buyers subtract a market salary to replace the founder */
    const p = a.reduce((x, y) => x + y.profit, 0) / a.length - (founderDel(s) + s.hrs.sales > 40 ? 5000 * cfg(s).wage : 0); if (p <= 0) return 0;
    const top = s.clients.length ? Math.max.apply(null, s.clients.map(c => c.fee)) / Math.max(1, mrr(s)) : 1;
    const fd = founderDel(s), staffH = s.team.jr * JR.h + s.team.sr * SR.h, dep = fd / Math.max(1, fd + staffH);
    const m = clamp(3.5 + (s.rep - 50) / 40 - Math.max(0, top - .25) * 6 - (dep > .5 ? 1.2 : 0), 1, 6);
    s.mult = m;
    return p * 12 * m;
  }
  /* your share: after an investor's money-back-first preference and their ownership */
  const total = s => Math.max(0, s.cash + recv(s) * .9 + valuation(s) - (s.pref || 0)) * (s.own || 1);
  const ratio = s => total(s) / s.start;

  function mkProspect(s, r, src) {
    const I = s.niche && r.chance(.55) ? ind(s.niche) : r.pick(IND), c = cfg(s), size = +r.range(.6, 2.2).toFixed(2);
    const p = BW.CROWD[r.int(0, BW.CROWD.length - 1)];
    return { id: ++s.uid, who: p.name, ind: I.id, size: size, budget: Math.round(c.fee * size * I.bud * r.range(.8, 1.3) * (src === 'ref' ? 1.15 : 1)),
      hrs: Math.round(42 * size * I.hrs * Math.pow(c.fee / 2500, .85)), late: r.chance(I.late), creep: +r.range(0, 1).toFixed(2), src: src, hint: r.next(), pitched: false };
  }
  const quote = (s, p) => Math.round(cfg(s).fee * p.size * ind(p.ind).bud * s.price / 10) * 10;
  function winProb(s, p) {
    const match = s.niche ? (s.niche === p.ind ? 1.35 : .6) : 1, budget = p.budget * (s.niche === p.ind ? 1.2 : 1);
    const f = clamp(1.6 - 1.2 * quote(s, p) / budget, .04, 1.3);
    return clamp(.4 * f * match * (.6 + s.rep / 125) * TERMS[s.terms][1] * (s.tight ? .9 : 1) * (p.src === 'ref' ? 1.4 : 1), 0, .95);
  }

  function init(L, seed, save) {
    const c = L.sim, r = new BW.RNG(seed);
    const s = { t: 'agency', lvl: L.id, month: 0, months: c.months, cash: c.cash, start: c.cash, clients: [], pros: [], recv: [], uid: 0,
      team: { jr: 0, sr: 0 }, ramp: { jr: 0, sr: 0 }, hrs: { sales: 60, content: 20 }, price: 1, terms: 'net30', tight: false, niche: null,
      ads: 0, aud: c.aud || 0, warm: c.warm || 40, rep: 50, neg: 0, hist: [], notes: [], used: [], pend: null, good: 0, bad: 0, tipAt: 0, lost: 0, rs: 0 };
    for (let i = 0; i < 3; i++) s.pros.push(mkProspect(s, r, 'warm'));
    if (c.start) for (let i = 0; i < c.start; i++) { const p = mkProspect(s, r, 'warm'); s.clients.push(toClient(s, p)); }
    s.rs = r.s;
    if (BW.mapfx) BW.mapfx.start(s, save);
    return s;
  }
  function toClient(s, p) { return { id: p.id, who: p.who, ind: p.ind, size: p.size, fee: quote(s, p), hrs: p.hrs, sat: 70, late: p.late, creep: p.creep, months: 0, terms: s.terms, tight: s.tight }; }

  function step(s) {
    const r = new BW.RNG(s.rs), c = cfg(s), notes = s.notes = [];
    s.month++;
    // pitches made last month are decided
    for (const p of s.pros) if (p.pitched) {
      if (r.chance(winProb(s, p))) { s.clients.push(toClient(s, p)); notes.push(['Won ' + p.who + ' (' + ind(p.ind).name + ') at ' + F.usd(quote(s, p)) + ' a month.', 'g']); }
      else notes.push([p.who + ' chose another agency.', '']);
    }
    // delivery
    const q = quality(s), u = util(s);
    s.clients.forEach(cl => {
      cl.months++;
      cl.hrs = Math.round(cl.hrs * (1 + cl.creep * (cl.tight ? .012 : .045)));
      cl.sat = clamp(cl.sat + (q - 68) / 6 - (u > 1.1 ? 8 : 0) + r.gauss() * 3, 0, 100);
    });
    // billing: invoices fall due according to terms; late payers pay later and sometimes never
    s.clients.forEach(cl => s.recv.push({ amt: cl.fee, due: s.month + TERMS[cl.terms][0] + (cl.late ? r.int(1, 3) : 0), who: cl.who, late: cl.late }));
    let cashIn = 0;
    s.recv = s.recv.filter(x => {
      if (x.bad) return false;
      if (x.late && r.chance(.03)) { x.bad = 1; s.lost += x.amt; notes.push([x.who + ' will never pay a ' + F.usd(x.amt) + ' invoice.', 'r']); return false; }
      if (x.due <= s.month) { cashIn += x.amt; return false; }
      return true;
    });
    const billed = mrr(s);
    // churn and referrals
    s.clients = s.clients.filter(cl => {
      const I = ind(cl.ind), pc = I.churn + (cl.sat < 50 ? (50 - cl.sat) / 80 : 0) + (cl.ind === 'saas' ? .01 : 0);
      if (r.chance(pc)) { notes.push([cl.who + ' left' + (cl.sat < 50 ? ': unhappy with the work.' : ': budget cut.'), 'r']); s.rep = clamp(s.rep - (cl.sat < 50 ? 4 : 1), 0, 100); return false; }
      if (cl.sat > 80 && r.chance(.12)) { s.pros.push(mkProspect(s, r, 'ref')); notes.push([cl.who + ' referred a friend to you.', 'g']); }
      return true;
    });
    // costs
    const sal = s.team.jr * wage(s, JR) + s.team.sr * wage(s, SR), over = (600 + 350 * (s.team.jr + s.team.sr)) * cfg(s).wage;
    let costs = sal + over + s.ads;
    if (s.loanPay && (s.loanN = (s.loanN || 0) + 1) <= 12) costs += s.loanPay;
    s.cash += cashIn - costs;
    s.ramp = { jr: 0, sr: 0 };
    const avgSat = s.clients.length ? s.clients.reduce((a, x) => a + x.sat, 0) / s.clients.length : 60;
    s.rep = clamp(s.rep + (avgSat - 65) / 12 + s.hrs.content / 40, 0, 100);
    // new leads: warm, cold outreach, content, ads
    s.pros = s.pros.filter(p => p.src === 'ref' && !p.pitched && !p.seen);
    s.pros.forEach(p => { p.seen = 1; });
    const warm = Math.min(s.warm, s.hrs.sales / 8); s.warm = Math.max(0, s.warm - warm);
    s.aud = s.aud * .97 + s.hrs.content * 6;
    const cpl = 160 * c.fee / 2500, adLeads = s.ads > 0 ? Math.pow(s.ads / cpl, .85) : 0;
    const leads = (warm * .45 + s.hrs.sales * .05 + s.aud * .0035 + adLeads) * (BW.mapfx ? BW.mapfx.conv(s) : 1);
    let n = Math.min(6, Math.floor(leads * .5 + r.next()));
    while (n-- > 0) s.pros.push(mkProspect(s, r, warm > 1 && r.chance(.5) ? 'warm' : 'cold'));
    const profit = billed - costs;
    s.hist.push({ cash: s.cash, profit: profit, rev: billed, val: 0 });
    s.hist[s.hist.length - 1].val = total(s);
    if (s.cash < 0) { s.neg++; notes.push(['You cannot pay all your bills this month.', 'r']); if (s.volc === 1) { s.volc = 2; s.own = (s.own || 1) * .49; s.cash += cfg(s).cash * .3; notes.push(['Volcania converts her loan: she now owns 51% of your agency.', 'r']); } } else s.neg = 0;
    BW.events.roll(s, r, EVENTS, c.evp);
    s.rs = r.s;
  }

  function outcome(s) {
    const g = cfg(s).goal;
    if (s.neg >= 2) return { win: false, cause: 'cash', summary: 'Two months without the cash to pay salaries and bills. Your staff walked out and the agency closed.' };
    if (s.month < s.months) return null;
    const v = total(s);
    if (v >= g.val) return { win: true, score: v >= g.val * 1.3 ? 1 : .6, summary: 'Cash ' + F.usd(s.cash) + ' plus an agency valued at ' + F.usd(valuation(s)) + ' (' + (s.mult || 0).toFixed(1) + 'x yearly profit). Total ' + F.usd(v) + '.' };
    return { win: false, cause: valuation(s) <= 0 ? 'profit' : 'val', summary: 'Time is up. Your agency and cash are worth ' + F.usd(v) + '. The goal was ' + F.usd(g.val) + '.' };
  }

  /* ---------- events: people, traps, betrayal ---------- */
  const big = s => s.clients.length > 0;
  const EVENTS = [
    { id: 'cz', sk: 'fin', who: ['Bald Man', 'Founder, CheapZilla', 'laughing'], cond: s => s.month > 2, title: 'CheapZilla wants your whole agency',
      roll: (s, r) => ({ fee: Math.round(mrr(s) * r.range(.9, 1.4) + cfg(s).fee * 3) }),
      text: (s, p) => '<p>"We will pay you <b>' + F.usd(p.fee) + ' a month</b> to run ads for our marketplace sellers. One condition: you work only for us, 30% below your usual rate, and we pay in 90 days."</p><p>It would nearly double your revenue overnight.</p>',
      opts: [
        { l: 'Accept everything: drop other clients, go exclusive', good: 0, f: (s, p) => { s.clients = [{ id: ++s.uid, who: 'CheapZilla', ind: 'shop', size: 4, fee: p.fee, hrs: Math.round(cap(s) * 1.05), sat: 70, late: true, creep: .9, months: 0, terms: 'net60', tight: false }]; s.rep -= 5; return 'Revenue jumps. Now one client is 100% of your business, pays in 90 days and adds work every month. When they leave, everything leaves. Buyers of agencies pay very little for a business with one customer.'; } },
        { l: 'Take them as one client, at your normal rate, net 30, at most a third of your work', good: 1, f: (s, p, r) => { if (r.chance(.4)) { s.clients.push({ id: ++s.uid, who: 'CheapZilla', ind: 'shop', size: 2, fee: Math.round(p.fee * .45), hrs: Math.round(cap(s) * .3), sat: 70, late: false, creep: .7, months: 0, terms: 'net30', tight: true }); return 'They grumble, then agree to a smaller, fair deal. Big client, but not your whole company.'; } return 'They refuse. "Take it or leave it." You leave it, and you still own your business.'; } },
        { l: 'Decline politely', good: .5, f: () => 'Safe. Some revenue you will never see, and no giant that can squeeze you.' }] },
    { id: 'jada', sk: 'psych', who: ['Jada Brooks', 'Influencer, 2.1 million followers', 'happy'], title: 'Jada wants a partnership',
      text: () => '<p>"My followers trust me. I will tell them you are the best agency in America. You pay me 30% of every client I send, forever. Oh, and I need $8,000 upfront for the launch video."</p>',
      opts: [
        { l: 'Pay the $8,000 and sign', good: 0, f: (s, p, r) => { s.cash -= 8000 * cfg(s).wage; if (r.chance(.6)) return 'The video gets views and no business owners. Her followers are teenagers who love her makeup tips. Audience fit matters more than audience size.'; for (let i = 0; i < 2; i++) s.pros.push(mkProspect(s, r, 'cold')); return 'Two small leads arrive. Not nearly worth the price.'; } },
        { l: 'Offer commission only, no upfront fee, and ask who her followers are', good: 1, f: () => 'She declines when you ask for audience data. People who refuse to show their numbers usually have a reason.' },
        { l: 'Say no', good: .5, f: () => 'Fine. You keep your money and your focus.' }] },
    { id: 'poach', sk: 'human', who: ['Ethan Ross', 'Your best employee', 'angry'], cond: s => s.team.sr + s.team.jr > 0 && big(s), title: 'Your star employee is leaving',
      roll: (s, r) => ({ i: r.int(0, s.clients.length - 1) }),
      text: (s, p) => '<p>Ethan is leaving to start his own agency. You hear he has been talking to <b>' + s.clients[p.i].who + '</b>, your client, and offering them a lower price.</p>',
      opts: [
        { l: 'Threaten to sue him', good: 0, f: (s, p) => { const c = s.clients[p.i]; if (c) { s.clients.splice(p.i, 1); } s.cash -= 4000 * cfg(s).wage; return 'Without a signed non-solicitation agreement you have no case. The legal letter costs money, the client leaves anyway, and the story spreads.'; } },
        { l: 'Call the client yourself today, show results, and offer a longer contract with a small loyalty discount', good: 1, f: (s, p) => { const c = s.clients[p.i]; if (c) { c.sat = Math.min(100, c.sat + 15); c.fee = Math.round(c.fee * .95); } if (s.team.sr) s.team.sr--; else s.team.jr--; return 'The client stays. Relationships belong to whoever shows up. From now on every hire signs a non-solicitation clause.'; } },
        { l: 'Do nothing, it will blow over', good: 0, f: (s, p) => { if (s.clients[p.i]) s.clients.splice(p.i, 1); if (s.team.sr) s.team.sr--; else s.team.jr--; return 'It does not blow over. The client follows Ethan.'; } }] },
    { id: 'spec', sk: 'sales', who: ['Victor Adeyemi', 'Venture investor, for a portfolio company', 'ok'], title: 'Free work to win a big client',
      text: () => '<p>A big software company invites you and four other agencies to "pitch". They want a full strategy and sample ads, done for free, by next week. The winner gets a large contract.</p>',
      opts: [
        { l: 'Spend 80 hours making the full campaign for free', good: 0, f: (s, p, r) => { s.rep -= 2; s.cash -= 80 * 40 * cfg(s).wage; if (r.chance(.18)) { s.pros.push(Object.assign(mkProspect(s, r, 'ref'), { ind: 'saas', size: 2.5 })); return 'You win a chance to pitch again with a real price. 1 in 5 odds for 80 free hours.'; } return 'You do not win. Weeks later you see ideas very like yours in their new ads.'; } },
        { l: 'Offer a paid strategy workshop instead, and share past results', good: 1, f: (s, p, r) => { if (r.chance(.4)) { s.cash += 4000 * cfg(s).wage; return 'They pay for the workshop. Clients who pay for advice respect it. The best agencies do not work for free.'; } return 'They prefer free work elsewhere. You lost nothing.'; } },
        { l: 'Decline', good: .5, f: () => 'You stay focused on paying clients.' }] },
    { id: 'tony', sk: 'fin', who: ['Tony Russo', 'Restaurant owner and client', 'tension'], cond: s => s.recv.some(x => x.late), title: 'A client asks for more, while owing you',
      text: () => '<p>"Business is slow, I will pay you next month, promise. Meanwhile, can you also run my holiday campaign? Big opportunity for both of us."</p>',
      opts: [
        { l: 'Help him: he is a nice guy', good: 0, f: (s, p, r) => { s.lost += 3000 * cfg(s).wage; s.cash -= 1500 * cfg(s).wage; return 'He closes two months later. Your unpaid invoices go into a long line of creditors. Kindness is not a credit policy.'; } },
        { l: 'Pause new work until he pays, and offer a payment plan for what he owes', good: 1, f: (s, p, r) => { s.cash += 1500 * cfg(s).wage; return 'He pays half now and half over three months. Clear rules protect both sides.'; } },
        { l: 'Fire him and write off the debt', good: .5, f: (s) => { s.recv = s.recv.filter(x => !x.late || x.who !== 'Tony Russo'); return 'Clean but costly. Collecting what is owed is part of the job.'; } }] },
    { id: 'volc', sk: 'psych', who: ['Volcania', 'Volcania Capital', 'happy'], cond: s => s.cash < cfg(s).cash * .6, title: 'Money when you need it most',
      text: () => '<p>"Cash is tight? I can wire you the money today. Simple paperwork. The only thing: if a payment is ever late, my firm converts the loan into 51% of your agency. A formality."</p>',
      opts: [
        { l: 'Sign quickly, cash is cash', good: 0, f: (s) => { s.cash += cfg(s).cash * .5; s.volc = 1; return 'The money arrives. You have handed control of your company to someone whose business is taking control of companies. One bad month and it is hers.'; } },
        { l: 'Refuse. Cut costs, collect unpaid invoices and ask clients to prepay with a small discount', good: 1, f: (s) => { const due = s.recv.filter(x => !x.late).reduce((a, x) => a + x.amt, 0); s.cash += due * .5; s.recv.forEach(x => { if (!x.late) x.amt *= .5; }); return 'Slower, harder, and you keep your company. Cash collection is the cheapest money there is.'; } },
        { l: 'Get a small bank loan instead', good: .5, f: (s) => { s.cash += cfg(s).cash * .25; s.loanPay = cfg(s).cash * .25 * 1.12 / 12; return 'A boring bank loan at a fair rate. Expensive, but the bank cannot take your company for one late day.'; } }] },
    { id: 'glint', sk: 'adapt', who: ['Ban Illum', 'Illumsoft and Glint Ads', 'ambitious'], cond: big, title: 'Glint Ads changes the rules',
      text: () => '<p>Glint Ads changed how ads are ranked overnight. Your clients\' results fell about 30%. Clients are calling.</p>',
      opts: [
        { l: 'Blame the platform and wait for it to recover', good: 0, f: (s) => { s.clients.forEach(c => { c.sat -= 18; }); return 'Clients do not pay you to explain problems. They pay you to solve them. Satisfaction falls across the board.'; } },
        { l: 'Tell clients the truth today, shift part of the budget to email and content, report weekly', good: 1, f: (s) => { s.clients.forEach(c => { c.sat -= 4; }); s.rep += 4; return 'Honest, fast and calm. Most clients stay. Never let a client depend on one channel you do not control.'; } },
        { l: 'Promise clients you will fix it for free next month', good: .5, f: (s) => { s.clients.forEach(c => { c.sat -= 8; c.hrs = Math.round(c.hrs * 1.15); }); return 'They stay, and your team does 15% more work for the same money.'; } }] },
    { id: 'vc', sk: 'fin', who: ['Victor Adeyemi', 'Adeyemi Ventures', 'ambitious'], cond: s => s.month > 4, title: 'An investor wants in',
      text: s => '<p>"I will invest <b>' + F.usd(cfg(s).cash) + '</b> for 30% of your agency. Standard terms: I get my money back first in any sale, a board seat, and a vote on hiring the chief executive."</p>',
      opts: [
        { l: 'Sign', good: 0, f: (s) => { s.cash += cfg(s).cash; s.own = (s.own || 1) * .7; s.pref = cfg(s).cash; return 'Cash in the bank, and a partner who can replace you and gets paid first. Agencies rarely need venture money: they need clients. This money will cost you far more than it gave.'; } },
        { l: 'Decline: an agency should grow from its own profits', good: 1, f: () => 'Right for a service business. Investor money fits companies that need big spending before they earn. You do not.' },
        { l: 'Counter: smaller amount, no preference, no control rights', good: .5, f: (s, p, r) => { if (r.chance(.3)) { s.cash += cfg(s).cash * .4; s.own = (s.own || 1) * .88; return 'He accepts a small, clean deal.'; } return 'He walks away. Fine.'; } }] },
    { id: 'fakeclient', sk: 'psych', who: ['Gregory Lane', 'Says he runs a hotel chain', 'happy'], title: 'A dream client with one small request',
      text: s => '<p>"I want a ' + F.usd(cfg(s).fee * 8) + ' a month contract, starting next week. Our procurement partner needs a ' + F.usd(cfg(s).fee) + ' vendor registration fee first. Standard for big companies."</p>',
      opts: [
        { l: 'Pay the registration fee', good: 0, f: (s) => { s.cash -= cfg(s).fee; return 'The "procurement partner" disappears with the fee. A real client never asks you to pay them to be paid.'; } },
        { l: 'Look the company up on Boogle and call their head office', good: 1, f: () => 'Their head office has never heard of him. You saved the money with five minutes of checking.' },
        { l: 'Ignore it', good: .5, f: () => 'Safe enough.' }] },
    { id: 'burn', sk: 'fail', cond: s => founderDel(s) + s.hrs.sales + s.hrs.content >= HRS && util(s) > 1.05, title: 'You are burning out',
      text: () => '<p>You have worked every evening and weekend for months. You forgot a client meeting and snapped at your team.</p>',
      opts: [
        { l: 'Push harder, rest is for later', good: 0, f: (s) => { s.clients.forEach(c => { c.sat -= 10; }); s.rep -= 5; return 'Quality drops and two clients notice. Exhausted founders make expensive mistakes.'; } },
        { l: 'Hire help and write down how the work is done, so others can do it', good: 1, f: (s) => { s.team.jr++; s.ramp.jr = 1; return 'Michael Gerber\'s E-Myth in action: work ON the business, not only IN it. A business that runs without you is also worth more to a buyer.'; } },
        { l: 'Drop your lowest-paying client', good: .5, f: (s) => { if (s.clients.length) { s.clients.sort((a, b) => a.fee - b.fee); s.clients.shift(); } return 'Load goes down. A fair short-term fix.'; } }] },
    { id: 'aitool', sk: 'adapt', title: 'A new AI tool changes the job',
      text: () => '<p>A new AI tool writes ad drafts in seconds. It could cut delivery time about 25%. Clients have heard about it too, and some ask why they still pay the same.</p>',
      opts: [
        { l: 'Ignore it, real craft cannot be automated', good: 0, f: (s) => { s.rep -= 6; return 'Competitors adopt it, deliver faster and cheaper. Refusing new tools is how strong firms become slow ones.'; } },
        { l: 'Adopt it, keep prices, and use the saved time to deliver better results', good: 1, f: (s) => { s.clients.forEach(c => { c.hrs = Math.round(c.hrs * .78); }); return 'Same price, faster delivery, better results. Clients pay for outcomes, not hours.'; } },
        { l: 'Adopt it and cut prices 25%', good: .5, f: (s) => { s.clients.forEach(c => { c.hrs = Math.round(c.hrs * .78); c.fee = Math.round(c.fee * .78); }); return 'Clients are pleased. Your margin is the same, your revenue is smaller.'; } }] }
  ];

  function advise(s) {
    if (s.month < s.tipAt) return;
    const u = util(s), top = s.clients.length ? Math.max.apply(null, s.clients.map(c => c.fee)) / Math.max(1, mrr(s)) : 0; let t = null, who = 'thinking';
    if (u > 1.1) t = 'Your team needs ' + F.num(need(s)) + ' hours and has ' + F.num(cap(s)) + '. What happens to quality, and to client happiness, when everyone is overloaded?';
    else if (s.clients.length && u < .55 && s.team.jr + s.team.sr > 0) t = 'You pay for ' + F.num(cap(s)) + ' hours and sell ' + F.num(need(s)) + '. Idle salaries are the most expensive thing in an agency.';
    else if (top > .4 && s.clients.length > 1) t = 'One client is ' + F.pct(top, 0) + ' of your revenue. What happens the day they leave? What would a buyer pay for that risk?';
    else if (recv(s) > mrr(s) * 2) t = 'Clients owe you ' + F.usd(recv(s)) + '. Profit on paper does not pay salaries. Have you looked at your payment terms?';
    else if (!s.niche && s.month > 3) t = 'You sell to everyone. A specialist charges more and wins more often. Who do you want to be the obvious choice for?';
    else if (founderDel(s) > 100 && s.month > 6) t = 'You still do most of the work yourself. A buyer values a business that runs without its founder much higher.';
    if (t) { s.tipAt = s.month + 4; uday.tip(t, who); }
  }

  /* ---------- UI ---------- */
  function mount(root, s, api, L) {
    const c = L.sim, g = c.goal, wrap = h('div', { class: 'sim' });
    let busy = false, stop = false;
    BW.put(root, wrap);
    const set = fn => { fn(); api.save(); render(); };
    function slider(label, min, max, stepv, val, fmt, on) {
      const b = h('b', { text: fmt(val) });
      return h('div', { class: 'slider-row' }, h('span', { text: label }), h('input', { type: 'range', min: min, max: max, step: stepv, value: val, oninput: e => { b.textContent = fmt(+e.target.value); }, onchange: e => set(() => on(+e.target.value)) }), b);
    }
    const counter = (label, k, x) => h('div', { class: 'row between' }, h('span', null, h('b', { text: label }), h('div', { class: 'muted small', text: F.usd(wage(s, x)) + ' a month, ' + x.h + ' hours, quality ' + x.q })),
      h('div', { class: 'row' }, ui.btn('-', () => set(() => { if (s.team[k] > 0) { s.team[k]--; s.cash -= wage(s, x); } }), 'sm'), h('b', { text: s.team[k] }), ui.btn('+', () => set(() => { s.team[k]++; s.ramp[k] = 1; }), 'sm')));
    function prospectCard(p) {
      const I = ind(p.ind), qv = quote(s, p), pr = winProb(s, p);
      const flags = [];
      if (p.late && p.hint < .6) flags.push('Reviews say they pay late');
      if (p.creep > .7 && p.hint > .4) flags.push('Known for asking extra work');
      if (p.src === 'ref') flags.push('Referred by a happy client');
      return h('div', { class: 'prop' }, h('div', { class: 'prop-h' }, h('div', { class: 'row' }, BW.avatar(p.who, 38), h('div', null, h('b', { text: p.who }), h('div', { class: 'muted small', text: I.name + ' / about ' + p.hrs + ' hours a month' }))), h('b', { class: 'goldt', text: F.usd(qv) + '/mo' })),
        h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: 'Budget hint ' + F.usd(Math.round(p.budget * (.9 + p.hint * .2) / 100) * 100) }), flags.map(f => h('span', { class: 'pill ' + (f.indexOf('Referred') === 0 ? 'g' : 'r'), text: f })), h('span', { class: 'pill b', text: 'Win chance ~' + F.pct(Math.round(pr * 20) / 20, 0) })),
        h('div', { class: 'row end' }, p.pitched ? h('span', { class: 'pill y', text: 'Pitched: answer next month' }) : ui.btn('Pitch at ' + F.usd(qv), () => set(() => { p.pitched = true; }), 'sm primary'),
          p.pitched ? ui.btn('Cancel', () => set(() => { p.pitched = false; }), 'sm ghost') : null));
    }
    function clientRow(cl) {
      return h('div', { class: 'prop' }, h('div', { class: 'prop-h' }, h('div', { class: 'row' }, BW.avatar(cl.who, 34), h('div', null, h('b', { text: cl.who }), h('div', { class: 'muted small', text: ind(cl.ind).name + ' / ' + cl.hrs + ' h a month / ' + cl.months + ' months / ' + cl.terms + (cl.late ? ' / slow payer' : '') }))), h('b', { text: F.usd(cl.fee) })),
        h('div', { class: 'row' }, h('span', { class: 'small', style: { width: '90px' }, text: 'Happiness' }), ui.bar(cl.sat / 100, cl.sat < 50 ? 'r' : cl.sat > 75 ? 'g' : ''), ui.btn('Drop', () => set(() => { s.clients = s.clients.filter(x => x !== cl); s.rep = clamp(s.rep - 1, 0, 100); }), 'sm ghost')));
    }
    function render() {
      const v = total(s), u = util(s), pitched = s.pros.filter(p => p.pitched).length, maxP = Math.max(1, Math.floor(s.hrs.sales / 10));
      const b1 = ui.btn('Next month', () => run(1), 'primary lg', 'arrow'), b3 = ui.btn('Run 3 months', () => run(3), 'lg');
      b1.disabled = b3.disabled = busy;
      wrap.textContent = '';
      BW.put(wrap,
        h('div', { class: 'card goal' },
          h('div', null, h('div', { class: 'lbl', text: 'Month' }), h('div', { class: 'big', text: s.month + ' / ' + s.months })),
          h('div', { class: 'col', style: { gap: '6px' } }, h('div', { class: 'lbl', text: 'Cash + agency value / goal ' + F.usd(g.val) }), ui.bar(v / g.val, v >= g.val ? 'g' : ''), h('div', { class: 'small muted', text: F.usd(v) + ' (business valued at ' + (s.mult || 0).toFixed(1) + 'x yearly profit' + (s.own && s.own < 1 ? ', you own ' + F.pct(s.own, 0) : '') + ')' })),
          h('div', { style: { textAlign: 'right' } }, h('div', { class: 'lbl', text: 'Cash' }), h('div', { class: 'big ' + (s.cash < 0 ? 'down' : 'goldt'), text: F.usd(s.cash) }))),
        h('div', { class: 'kpis' }, ui.kpi('Clients', String(s.clients.length)), ui.kpi('Monthly revenue', F.usd(mrr(s))), ui.kpi('Last month profit', s.hist.length ? F.usd(s.hist[s.hist.length - 1].profit) : '-', s.hist.length && s.hist[s.hist.length - 1].profit < 0 ? 'down' : 'up'),
          ui.kpi('Team load', F.pct(Math.min(u, 9), 0), u > 1.05 ? 'down' : u < .6 ? 'goldt' : 'up', 'hours sold / hours you have'), ui.kpi('Reputation', F.num(s.rep) + ' / 100'), ui.kpi('Unpaid invoices', F.usd(recv(s)), recv(s) > mrr(s) * 2 ? 'down' : '')),
        h('div', { class: 'sim-grid' },
          h('div', { class: 'col' },
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('stopwatch', 24), 'Your 160 hours a month')),
              slider('Sales outreach', 0, 120, 5, s.hrs.sales, x => x + ' h', x => { s.hrs.sales = Math.min(x, HRS - s.hrs.content); }),
              slider('Content', 0, 80, 5, s.hrs.content, x => x + ' h', x => { s.hrs.content = Math.min(x, HRS - s.hrs.sales); }),
              h('div', { class: 'muted small', text: 'Left for client work yourself: ' + founderDel(s) + ' h. Outreach finds clients now. Content brings them later. You can pitch ' + maxP + ' prospects a month.' })),
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('calculator', 24), 'Offer and terms')),
              slider('Your price', 60, 180, 5, Math.round(s.price * 100), x => x + '% of market', x => { s.price = x / 100; }),
              h('div', { class: 'lbl', text: 'Payment terms' }), ui.seg([{ v: 'upfront', l: 'Paid upfront' }, { v: 'net30', l: '30 days' }, { v: 'net60', l: '60 days' }], s.terms, v => set(() => { s.terms = v; })),
              h('div', { class: 'lbl', text: 'Scope' }), ui.seg([{ v: false, l: 'Flexible (easier to sell)' }, { v: true, l: 'Written scope, extras billed' }], s.tight, v => set(() => { s.tight = v; })),
              h('div', { class: 'lbl', text: 'Niche' }), ui.seg([{ v: null, l: 'Everyone' }].concat(IND.map(x => ({ v: x.id, l: x.name }))), s.niche, v => set(() => { if (s.niche !== v) { s.niche = v; s.rep = clamp(s.rep - 6, 0, 100); } })),
              h('div', { class: 'muted small', text: 'New terms apply to new clients. Changing niche costs some reputation.' })),
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('handshake_2', 24), 'Team')),
              counter('Junior marketers', 'jr', JR), counter('Senior specialists', 'sr', SR),
              c.ads ? slider('Ads for your agency', 0, Math.round(c.fee * 2 / 100) * 100, 100, s.ads, F.usd, x => { s.ads = x; }) : null,
              h('div', { class: 'muted small', text: 'New hires work at half speed in their first month. Letting someone go costs one month of salary.' }))),
          h('div', { class: 'col' },
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('megaphone', 24), 'Prospects'), h('span', { class: 'muted small', text: pitched + ' / ' + maxP + ' pitches' })),
              s.pros.length ? s.pros.map(p => { const el = prospectCard(p); if (!p.pitched && pitched >= maxP) el.querySelectorAll('.btn.primary').forEach(b => { b.disabled = true; }); return el; }) : h('p', { class: 'muted', text: 'No prospects. Spend hours on outreach and content to find some.' })),
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('briefcase', 24), 'Clients')), s.clients.length ? s.clients.map(clientRow) : h('p', { class: 'muted', text: 'No clients yet.' })),
            s.notes.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'This month' })), h('div', { class: 'news' }, s.notes.map(x => h('div', { class: 'news-i ' + x[1], text: x[0] })))) : null,
            h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Cash + value' })), ui.chart([{ data: [s.start].concat(s.hist.map(x => x.val)), color: '#2f7fe0', fill: 'rgba(47,127,224,.18)' }], { goal: g.val })))),
        h('div', { class: 'runbar' }, b3, b1));
    }
    async function run(n) {
      if (busy) return; busy = true; uday.untip();
      for (let i = 0; i < n; i++) {
        step(s); api.save(); render();
        if (s.pend) { await BW.events.show(s, EVENTS, api); render(); }
        const out = outcome(s);
        if (out) { busy = false; return api.finish(out); }
        if (s.cash < 0 || stop) break;
        if (n > 1) await new Promise(r => setTimeout(r, 260));
      }
      busy = false; render(); advise(s); api.save();
    }
    render();
    if (s.pend) { busy = true; BW.events.show(s, EVENTS, api).then(() => { busy = false; const out = outcome(s); if (out) api.finish(out); else render(); }); }
    return () => { stop = true; uday.untip(); };
  }

  BW.sims.agency = { init: init, step: step, outcome: outcome, mount: mount, ratio: ratio, total: total, valuation: valuation, winProb: winProb, quote: quote, cap: cap, need: need };
})(window.BW);
