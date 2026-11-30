/* Business World - Stock Market simulation (levels 8-10). One turn = one month.
   Each company has an intrinsic value (iv) that follows its business story, and a mood
   multiple (m). Price = iv x m. The index follows the overall market. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, clamp = BW.clamp, ui = BW.ui, uday = BW.uday;
  const IDX = 'US500', FEE = 4.95, SPREAD = .004;
  const HYPE_UP = { hype: 1, overexp: .5, misfit: .35, cac: .35 };
  const cfg = s => BW.LEVELS[s.lvl - 1].sim;
  const co = (s, tk) => s.cos.find(o => o.tk === tk);
  const last = a => a[a.length - 1];
  const price = (s, tk) => tk === IDX ? last(s.idx) : last(co(s, tk).h);
  function posValue(s) { let v = 0; for (const tk in s.pos) if (s.pos[tk] > 0) v += s.pos[tk] * price(s, tk); return v; }
  const netWorth = s => s.cash + posValue(s) - s.loan;

  function trigger(arc, c, r, sc) {
    const M = c.months, f = (a, b) => r.int(Math.round(M * a), Math.round(M * b));
    if (c.scen === 'bubble') return { hype: sc.t, realty: sc.t + 2, debt: sc.t + r.int(3, 7), overexp: sc.t + r.int(0, 4), cac: r.int(10, 26), turn: r.int(8, 24), misfit: r.int(20, 60) }[arc] || 0;
    return { hype: c.scen === 'correction' ? sc.t - 1 : f(.35, .75), overexp: f(.25, .8), debt: f(.4, .9), cac: f(.2, .7), turn: f(.2, .55), misfit: f(.3, .8) }[arc] || 0;
  }

  function init(L, seed, save) {
    const c = L.sim, r = new BW.RNG(seed);
    const s = { t: 'stocks', lvl: L.id, month: 0, months: c.months, cash: c.cash, start: c.cash, dep: c.cash, pos: {}, cb: {}, pl: {}, loan: 0, x: 0, ex: 0, idx: [100], cos: [], news: [], hist: [c.cash],
      trades: 0, cashSum: 0, peak: 100, used: [], pend: null, good: 0, bad: 0, tipAt: 0, sel: IDX, rs: 0,
      scen: { t: c.scen === 'correction' ? r.int(14, 30) : c.scen === 'panic' ? r.int(18, 38) : r.int(30, 40) } };
    for (const C of BW.COMPANIES) s.cos.push({ tk: C.tk, iv: C.p0 / C.m0, m: C.m0, tg: C.m0, g: C.g, gs: C.gs, de: C.de, dead: false, cut: false, h: [C.p0], t: trigger(C.arc, c, r, s.scen), t2: 0 });
    s.rs = r.s;
    if (BW.mapfx) BW.mapfx.start(s, save);
    return s;
  }

  function arcStep(o, C, s, r, news, m, c) {
    if (c.scen === 'bubble' && m < o.t) {
      if (HYPE_UP[C.arc]) o.tg = C.m0 * (1 + HYPE_UP[C.arc] * m / s.scen.t);
      if (C.arc === 'realty') o.g = .13;
    }
    if (o.t && C.sig) for (let i = 0; i < 3; i++) if (m === o.t - 9 + i * 3 && C.sig[i]) news.push([C.sig[i], C.arc === 'turn' ? 'g' : 'y', C.tk]);
    if (C.hype && m < o.t && r.chance(.16)) news.push([r.pick(C.hype), '', C.tk]);
    if (!o.t && C.sig && r.chance(.07)) news.push([r.pick(C.sig), 'g', C.tk]);
    if (m === o.t2 && r.chance(.5)) { o.g = .12; o.tg = 1; o.gs = 14; news.push([C.name + ': new chief executive closes loss-making regions. First profit in years.', 'g', C.tk]); }
    if (m !== o.t) return;
    switch (C.arc) {
      case 'hype': o.m *= .6; o.tg = .8; o.g = .05; o.gs = 15; news.push([C.name + ' misses its targets again. The shares collapse as believers rush for the exit.', 'r', C.tk]); break;
      case 'overexp': o.iv *= .58; o.m *= .75; o.tg = .8; o.g = .02; o.gs = 8; o.t2 = m + r.int(10, 16); news.push([C.name + ' runs short of cash and sells new shares at a deep discount. Expansion halted.', 'r', C.tk]); break;
      case 'debt':
        if (r.chance(.55)) { o.dead = true; o.iv = 0; news.push([C.name + ' cannot refinance its debt and files for bankruptcy. Shareholders are wiped out.', 'r', C.tk]); }
        else { o.iv *= .42; o.tg = .8; o.de = 2; news.push([C.name + ' is rescued by lenders. Existing shareholders keep less than half.', 'r', C.tk]); }
        break;
      case 'cac': o.iv *= .6; o.m *= .8; o.tg = .8; o.g = .02; o.gs = 3; news.push([C.name + ' admits growth was driven by unprofitable advertising. Profit forecast cut in half.', 'r', C.tk]); break;
      case 'realty': o.iv *= .5; o.tg = .7; o.g = .02; o.cut = true; news.push([C.name + ' cannot renew its short-term loans. Dividend cancelled, towers for sale.', 'r', C.tk]); break;
      case 'turn':
        if (r.chance(.82)) { o.tg = 1.12; o.g = .11; o.gs = 14; news.push([C.name + ' returns to growth. Hospitals sign multi-year contracts.', 'g', C.tk]); }
        else { o.iv *= .7; o.tg = .55; news.push([C.name + ': the new product is delayed by a year.', 'r', C.tk]); }
        break;
      case 'misfit':
        if (r.chance(.25)) { o.iv *= 1.7; o.g = .1; o.tg = 1.2; o.gs = 20; news.push([C.name + ' relaunches as a paid tool for businesses, and it works.', 'g', C.tk]); }
        else { o.iv *= .7; o.tg = .8; o.g = -.12; news.push([C.name + '\'s relaunch flops. Users keep leaving.', 'r', C.tk]); }
        break;
    }
  }

  function sellAll(s, slip) {
    for (const tk in s.pos) if (s.pos[tk] > 0) { const p = price(s, tk), n = s.pos[tk], got = n * p * (1 - (slip || SPREAD)) - FEE; s.cash += got; s.pl[tk] = (s.pl[tk] || 0) + got - (s.cb[tk] || 0); s.pos[tk] = 0; s.cb[tk] = 0; s.trades++; }
  }
  function buy(s, tk, n) {
    n = Math.floor(n); if (n < 1) return false;
    const o = tk === IDX ? null : co(s, tk); if (o && o.dead) return false;
    const cost = n * price(s, tk) * (1 + SPREAD) + FEE;
    if (cost > s.cash + .001) return false;
    s.cash -= cost; s.pos[tk] = (s.pos[tk] || 0) + n; s.cb[tk] = (s.cb[tk] || 0) + cost; s.trades++;
    return true;
  }
  function sell(s, tk, n) {
    n = Math.min(Math.floor(n), s.pos[tk] || 0); if (n < 1) return false;
    const got = n * price(s, tk) * (1 - SPREAD) - FEE, part = s.cb[tk] * n / s.pos[tk];
    s.cash += got; s.pl[tk] = (s.pl[tk] || 0) + got - part; s.cb[tk] -= part; s.pos[tk] -= n; s.trades++;
    return true;
  }
  const buyCash = (s, tk, amount) => buy(s, tk, (Math.min(amount, s.cash) - FEE) / (price(s, tk) * (1 + SPREAD)));

  function step(s) {
    const r = new BW.RNG(s.rs), c = cfg(s), m = ++s.month, sc = s.scen, news = [];
    let mu = .085 / 12, shock = 0;
    if (c.scen === 'correction') { const d = m - sc.t; if (d >= 0 && d < 3) shock = [-.07, -.08, -.05][d]; else if (d >= 3 && d < 12) shock = .02; }
    else if (c.scen === 'panic') { const d = m - sc.t; if (d >= 0 && d < 4) shock = -.065; else if (d >= 4 && d < 20) shock = .014; }
    else { const d = m - sc.t; if (d < 0) mu = .15 / 12; else if (d < 10) { mu = 0; shock = -.058; } else mu = .12 / 12; }
    const ret = mu + shock + r.gauss() * .026 + .08 * (s.ex - s.x);
    s.ex += mu + shock; s.x += ret;
    s.idx.push(100 * Math.exp(s.x));
    if (last(s.idx) > s.peak) s.peak = last(s.idx);
    const dev = s.x - .085 / 12 * m;
    if (shock < -.05 && m === sc.t) news.push(['Markets tumble. "Worst week in years," says the Wall Street Daily.', 'r', IDX]);
    if (c.scen === 'bubble' && m === sc.t - 6) news.push(['Shares hit another record. "Profits are an old-fashioned idea," says a star fund manager.', 'y', IDX]);
    if (c.scen === 'bubble' && m === sc.t + 9) news.push(['The index has nearly halved. Fund managers say "nobody could have seen this coming".', 'r', IDX]);

    for (const o of s.cos) {
      const C = BW.CO[o.tk];
      if (o.dead) { o.h.push(0); continue; }
      arcStep(o, C, s, r, news, m, c);
      if (o.dead) { o.h.push(0); if (s.pos[o.tk] > 0) { s.pl[o.tk] = (s.pl[o.tk] || 0) - (s.cb[o.tk] || 0); s.pos[o.tk] = 0; s.cb[o.tk] = 0; } continue; }
      o.iv *= Math.exp(o.g / 12 + r.gauss() * C.vol * .4);
      const lt = Math.log(o.tg) + C.beta * dev;
      o.m = Math.exp(Math.log(o.m) + .22 * (lt - Math.log(o.m)) + r.gauss() * C.vol);
      o.h.push(o.iv * o.m);
    }
    if (m % 3 === 0) {
      let div = 0;
      for (const o of s.cos) { const C = BW.CO[o.tk]; if (C.div && !o.cut && !o.dead && s.pos[o.tk] > 0) div += s.pos[o.tk] * o.iv * C.div / 4; }
      if (s.pos[IDX] > 0) div += s.pos[IDX] * last(s.idx) * .018 / 4;
      if (div > 0) { s.cash += div; news.push(['Dividends received: ' + F.usd(div) + '.', 'g', '']); }
      const o = r.pick(s.cos.filter(x => !x.dead)), C = BW.CO[o.tk];
      news.push([C.name + ' quarterly report: ' + (C.loss ? 'another loss' : 'earnings per share $' + (o.iv / C.pe).toFixed(2)) + ', growth ' + o.gs + '%.', '', C.tk]);
    }
    if (c.add) { s.cash += c.add; s.dep += c.add; }
    if (s.cash > 0) s.cash *= 1 + .015 / 12;
    if (s.loan > 0) {
      s.cash -= s.loan * .09 / 12;
      const pv = posValue(s), eq = pv + s.cash - s.loan;
      if (pv + s.cash <= 0 || eq / Math.max(1, pv + Math.max(0, s.cash)) < .3) {
        sellAll(s, .03); s.cash -= s.loan; s.loan = 0; s.called = true;
        news.push(['MARGIN CALL. Your broker sold everything you owned at today\'s prices to repay your loan.', 'r', '']);
      }
    }
    const nw = netWorth(s);
    s.hist.push(nw);
    s.cashSum += nw > 0 ? clamp(s.cash / nw, 0, 1) : 1;
    for (let i = news.length - 1; i >= 0; i--) s.news.unshift({ m: m, t: news[i][0], k: news[i][1], tk: news[i][2] });
    if (s.news.length > 40) s.news.length = 40;
    s.fresh = news.length;
    if (m < s.months) BW.events.roll(s, r, EVENTS, c.evp);
    s.rs = r.s;
  }

  function plOf(s, test) { let t = 0; for (const C of BW.COMPANIES) if (test(C)) t += (s.pl[C.tk] || 0) + ((s.pos[C.tk] || 0) * (co(s, C.tk).dead ? 0 : price(s, C.tk)) - (s.cb[C.tk] || 0)); return t; }
  function outcome(s) {
    const c = cfg(s), g = c.goal, nw = netWorth(s);
    const wiped = nw < s.dep * .12;
    if (s.month < s.months && !wiped) return null;
    const mine = nw / s.dep - 1, mkt = last(s.idx) / 100 - 1;
    const win = !wiped && (g.type === 'nw' ? nw >= g.v : mine >= mkt + g.v);
    if (win) return { win: true, score: (g.type === 'nw' ? nw >= g.v * 1.1 : mine >= mkt + g.v + .15) ? 1 : .6, summary: 'You finished with ' + F.usd(nw) + ', a return of ' + F.spct(mine) + '. The index returned ' + F.spct(mkt) + '.' };
    const hype = -plOf(s, C => C.loss), trap = -plOf(s, C => C.arc === 'debt' || C.arc === 'cac' || C.arc === 'realty');
    const cause = s.called ? 'margin' : s.panic ? 'panic' : hype > s.start * .08 ? 'hype' : trap > s.start * .08 ? 'trap' : s.trades > s.months * 1.2 ? 'overtrade' : s.cashSum / s.month > .5 ? 'cash' : '_';
    return { win: false, cause: cause, summary: (wiped ? 'Your account was wiped out. ' : 'Time is up. ') + 'You finished with ' + F.usd(nw) + ' (' + F.spct(mine) + '). The index returned ' + F.spct(mkt) + '.' + (g.type === 'nw' ? ' Goal: ' + F.usd(g.v) + '.' : ' Goal: beat the index by ' + Math.round(g.v * 100) + ' points.') };
  }

  /* ---------- events ---------- */
  const alive = (s, list) => list.filter(tk => !co(s, tk).dead);
  const EVENTS = [
    { id: 'ponzi', story: 'madoff', sk: 'psych', who: ['Preston Aldridge', 'Family friend and fund manager', 'happy'], cond: s => s.cash > 2000, title: 'An exclusive fund',
      text: () => '<p>"I do not take new clients, but for your family I will make an exception. My fund has paid <b>1.5% every single month for nine years</b>. Never a down month. The strategy is proprietary, so I cannot explain it. The auditor is a small firm you will not have heard of."</p>',
      opts: [
        { l: 'Invest 30% of your cash. Nine years of steady gains speaks for itself', good: 0, f: s => { const a = s.cash * .3; s.cash -= a; return 'Two years later the fund collapses. It had been paying old investors with new investors\' money. Your ' + F.usd(a) + ' is gone. Returns with no bad months and no explanation are the warning, not the attraction.'; } },
        { l: 'Ask how the returns are made and who holds the assets. No clear answer, no money', good: 1, f: () => 'He is offended and you keep your money. Real investing has bad months. Smooth returns, secrecy, an unknown auditor and "exclusive access" are the marks of a Ponzi scheme.' },
        { l: 'Put in a careful 5%', good: 0, f: s => { const a = s.cash * .05; s.cash -= a; return 'It all disappears: ' + F.usd(a) + '. A small amount in a fraud is still a total loss.'; } }] },
    { id: 'pump', sk: 'psych', cond: s => s.cash > 1000, title: 'MOONSHOT ALERT',
      text: () => '<p>You are added to a group chat with 4,000 members. "ZNTX is up 300% THIS WEEK. Insiders say 10x by Friday. Buy before 3pm or regret it forever!!!" Screenshots of huge gains scroll past every few seconds.</p>',
      opts: [
        { l: 'Buy with 10% of your cash before 3pm', good: 0, f: s => { const a = s.cash * .1; s.cash -= a * .8; return 'At 3:05 the organizers sell everything they bought last week to the people they just recruited. The price falls 80% in an hour. You lost ' + F.usd(a * .8) + '. You were not the customer. You were the exit.'; } },
        { l: 'Leave the group', good: 1, f: () => 'A stranger who tells thousands of people about a sure thing is not sharing a secret. He needs buyers so that he can sell.' },
        { l: 'Buy a little and sell fast, before the others do', good: 0, f: s => { const a = s.cash * .1; s.cash -= a * .5; return 'Everyone in the chat had the same plan. You lost ' + F.usd(a * .5) + ' trying to outrun the people who built the trap.'; } }] },
    { id: 'letter', story: 'enron', sk: 'human', cond: s => ['AURA', 'PEAK', 'CRWN'].some(tk => { const o = co(s, tk); return !o.dead && s.month < o.t; }), title: 'A letter from the chief executive',
      roll: (s, r) => ({ tk: r.pick(['AURA', 'PEAK', 'CRWN'].filter(tk => { const o = co(s, tk); return !o.dead && s.month < o.t; })) }),
      text: (s, p) => '<p>The chief executive of <b>' + BW.CO[p.tk].name + '</b> writes to shareholders: "Our best year ever. The critics simply do not understand our model." The same week, the finance chief resigns "for personal reasons" and the company changes the way it counts revenue.</p>',
      opts: [
        { l: 'Buy with 15% of your cash. The boss knows the company best', good: 0, f: (s, p) => { buyCash(s, p.tk, s.cash * .15); return 'You trusted the person with the most reason to sound confident. Watch what insiders do, not what they say: the finance chief just walked out.'; } },
        { l: 'Ignore the letter and read the cash flow and debt numbers yourself', good: 1, f: (s, p) => { s.sel = p.tk; return 'The company is now selected for you to study. A confident letter, a departing finance chief and a change in accounting, all in one week. Words are cheap, and cash flow is hard to fake.'; } },
        { l: 'Do nothing', good: .5, f: () => 'Not buying was right. Understanding why would have been better: the numbers were there for you to read.' }] },
    { id: 'lend', sk: 'human', who: ['Marcus Bell', 'Old friend'], cond: s => s.month > 4 && s.cash > 3000, title: 'A friend with savings',
      text: () => '<p>"You are good at this. Take my $20,000 and invest it alongside yours. We split the profit, no paperwork needed between friends. I need it back for a house deposit in a year, but that will be fine, right?"</p>',
      opts: [
        { l: 'Agree. You will make money for both of you', good: 0, f: s => { s.cash -= 3000; return 'The market dips just when Marcus needs his deposit. He remembers that "you said it would be fine". You cover $3,000 of his loss from your own pocket, and the friendship is never quite the same.'; } },
        { l: 'Decline, and show him how to open his own index fund', good: 1, f: () => 'Money needed within a year does not belong in shares at all, and you told him so. You kept a friend, and he learned something that will serve him for life.' },
        { l: 'Agree, but only with a written agreement about the risk', good: .5, f: () => 'Better than a handshake. But his one-year deadline still makes shares the wrong place for that money, whatever the paper says.' }] },
    { id: 'tip', sk: 'psych', who: ['Ravi', 'Your cousin', 'happy'], story: 'newton', cond: s => alive(s, ['HLIO', 'NOVA', 'LOOP', 'PEAK']).length > 0 && s.cash > 500, title: 'A hot tip',
      roll: (s, r) => ({ tk: r.pick(alive(s, ['HLIO', 'NOVA', 'LOOP', 'PEAK'])) }),
      text: (s, p) => '<p>Your cousin calls, breathless. "<b>' + BW.CO[p.tk].name + '</b> is going to triple by summer. Everyone at my gym is in. Get in before it is too late!"</p>',
      opts: [
        { l: 'Put half your cash into it today', good: 0, f: (s, p) => { buyCash(s, p.tk, s.cash * .5); return 'You own a large position in a company you have not looked at, because other people were excited.'; } },
        { l: 'Open the company page and check the numbers before deciding anything', good: 1, f: (s, p) => { s.sel = p.tk; return 'A tip is a reason to investigate, never a reason to buy. The company is now selected: look at its profit, cash flow and debt.'; } },
        { l: 'Buy a small amount, 5% of your cash, just in case', good: .5, f: (s, p) => { buyCash(s, p.tk, s.cash * .05); return 'A small bet cannot ruin you. It is still a bet made without knowing what the business is worth.'; } }] },
    { id: 'panic', sk: 'psych', story: 'buffett08', cond: s => last(s.idx) < s.peak * .87 && posValue(s) > 0 && !s.panicSeen, title: 'Panic on Wall Street',
      text: s => { s.panicSeen = 1; return '<p>The index is down <b>' + Math.round((1 - last(s.idx) / s.peak) * 100) + '%</b> from its high. Every headline predicts worse. Your portfolio is worth ' + F.usd(netWorth(s)) + ' and your stomach hurts.</p>'; },
      opts: [
        { l: 'Sell everything and wait until it feels safe', good: 0, f: s => { sellAll(s); s.panic = 1; return 'You have turned a fall on paper into a real loss. It will not feel safe again until prices are much higher.'; } },
        { l: 'Do nothing. Your plan did not change, only the prices did', good: 1, f: () => 'The hardest move in investing is no move. Falls like this are normal and you were warned they would come.' },
        { l: 'Put half your spare cash into the index fund', good: 1, f: s => { buyCash(s, IDX, s.cash * .5); return 'You bought the same businesses for much less than last month. That is what a falling market is for.'; } }] },
    { id: 'margin', sk: 'fin', who: ['Todd Garner', 'Your broker', 'sly'], story: 'ltcm', cond: s => cfg(s).margin && s.loan === 0 && s.month < s.scen.t && s.month > 5, title: 'Your broker has an offer',
      text: s => '<p>"Congratulations on your gains," says your broker. "Clients like you are doubling their buying power. I can lend you <b>' + F.usd(netWorth(s)) + '</b> today at 9%. The market is up 15% a year. It pays for itself."</p>',
      opts: [
        { l: 'Borrow the full amount and buy the index', good: 0, f: s => { const a = Math.max(0, netWorth(s)); s.loan += a; s.cash += a; buyCash(s, IDX, a); return 'Every move is now doubled, in both directions. If your share of the account falls below 30%, the broker sells for you.'; } },
        { l: 'Decline', good: 1, f: () => 'A lender is most generous exactly when borrowing is most dangerous. You keep the ability to wait.' },
        { l: 'Borrow a little: 20% of your net worth', good: .5, f: s => { const a = Math.max(0, netWorth(s) * .2); s.loan += a; s.cash += a; buyCash(s, IDX, a); return 'A small loan cannot trigger a margin call easily. Ask yourself what it adds, apart from interest.'; } }] },
    { id: 'guru', sk: 'psych', who: ['Dr. Lance Moreau', 'Television forecaster'], story: 'bet', cond: s => s.month > 6 && posValue(s) > 0, title: 'The famous forecaster',
      text: () => '<p>A television expert who "called the last crash" announces that shares will fall 40% <b>within weeks</b>. Your phone fills with worried messages.</p>',
      opts: [
        { l: 'Sell everything and wait for the crash', good: 0, f: s => { sellAll(s); s.panic = 1; return 'He has predicted nine of the last two crashes. You are now out of the market, waiting for a signal that never comes clearly.'; } },
        { l: 'Ignore him. Nobody can time the market reliably', good: 1, f: () => 'Forecasts sell advertising. Your results come from what you own and what you paid.' },
        { l: 'Sell 15% of everything to feel safer', good: .5, f: s => { for (const tk in s.pos) if (s.pos[tk] > 0) sell(s, tk, s.pos[tk] * .15); return 'A small move, made for comfort rather than reason. It also cost you trading fees.'; } }] },
    { id: 'ipo', sk: 'psych', story: 'dotcom', cond: s => s.cash > 1000, title: 'The hottest new listing',
      text: () => '<p><b>Zipp</b>, a grocery delivery app that has never made a profit, lists on the exchange tomorrow at 60 times its yearly sales. "It is the next NovaCart," says everyone.</p>',
      opts: [
        { l: 'Put 20% of your cash in on day one', good: 0, f: s => { const a = s.cash * .2; s.cash -= a * .45; return 'It jumps on day one, then falls for six months. You lose ' + F.usd(a * .45) + ' before selling.'; } },
        { l: 'Pass. You cannot value it', good: 1, f: () => 'There is no penalty for the opportunities you skip. Zipp fell 45% within six months.' },
        { l: 'A tiny 3% position, for fun', good: .5, f: s => { const a = s.cash * .03; s.cash -= a * .45; return 'You lose ' + F.usd(a * .45) + '. Cheap tuition, as long as you do not raise the stakes next time.'; } }] },
    { id: 'bonus', sk: 'fin', cond: s => cfg(s).add > 0, title: 'A bonus at work',
      text: () => '<p>Your employer pays a surprise <b>$2,000</b> bonus.</p>',
      opts: [
        { l: 'Invest it in the index fund, like every other month', good: 1, f: s => { s.cash += 2000; s.dep += 2000; buyCash(s, IDX, 2000); return 'Same plan, bigger amount. Boring is working.'; } },
        { l: 'Hold it as cash until things "look clearer"', good: .5, f: s => { s.cash += 2000; s.dep += 2000; return 'Things never look clear. Waiting for certainty usually means buying later at higher prices.'; } },
        { l: 'Put all of it into this year\'s best-performing share', good: 0, f: s => { s.cash += 2000; s.dep += 2000; const a = alive(s, BW.COMPANIES.map(C => C.tk)).sort((x, y) => { const X = co(s, x).h, Y = co(s, y).h; return last(Y) / Y[Math.max(0, Y.length - 13)] - last(X) / X[Math.max(0, X.length - 13)]; })[0]; buyCash(s, a, 2000); return 'You bought ' + a + ' because it had already gone up. Last year\'s winner is often this year\'s most overpriced share.'; } }] },
    { id: 'miss', sk: 'fail', story: 'dexter', cond: s => ['QBIT', 'STON', 'MEDI'].some(tk => s.pos[tk] > 0 && !co(s, tk).dead), title: 'A disappointing quarter',
      roll: (s, r) => { const tk = r.pick(['QBIT', 'STON', 'MEDI'].filter(t => s.pos[t] > 0 && !co(s, t).dead)), o = co(s, tk); o.m *= .88; o.h[o.h.length - 1] = o.iv * o.m; return { tk: tk }; },
      text: (s, p) => { return '<p><b>' + BW.CO[p.tk].name + '</b>, which you own, reports earnings 2% below forecasts. The shares fall 12% in a day. Nothing else about the business has changed.</p>'; },
      opts: [
        { l: 'Sell it all. Something must be wrong', good: 0, f: (s, p) => { sell(s, p.tk, s.pos[p.tk]); return 'You sold a sound business because of one slightly weak quarter. Its customers, its advantage and its debt are all unchanged.'; } },
        { l: 'Hold. One quarter does not change what the business is worth', good: 1, f: () => 'Exactly. Ask whether the moat is damaged. If not, the price moved and the value did not.' },
        { l: 'Buy more with 20% of your cash', good: 1, f: (s, p) => { buyCash(s, p.tk, s.cash * .2); return 'The same business, 12% cheaper than yesterday. This is Mr. Market serving you.'; } }] }
  ];

  function advise(s) {
    if (s.month < s.tipAt) return;
    const nw = netWorth(s), pv = posValue(s); let t = null, big = null;
    for (const tk in s.pos) if (tk !== IDX && s.pos[tk] * price(s, tk) > nw * .4) big = tk;
    if (pv < nw * .1 && s.month >= 4) t = 'Almost all your money is sitting in cash. What is it waiting for?';
    else if (big) t = big + ' is more than 40% of everything you own. What happens to you if that one company fails?';
    else if (s.trades > s.month * 1.5 && s.month > 8) t = 'You have made ' + s.trades + ' trades in ' + s.month + ' months. How much have fees and spreads cost you so far?';
    else if (s.loan > nw * .5) t = 'You owe your broker ' + F.usd(s.loan) + '. How far must prices fall before they sell your shares for you?';
    else if (cfg(s).scen !== 'correction' && last(s.idx) < s.peak * .7 && s.cash > nw * .3) t = 'Good businesses are far cheaper than a year ago and you have cash. What are you waiting to see?';
    if (t) { s.tipAt = s.month + 6; uday.tip(t, 'thinking'); }
  }

  /* ---------- UI ---------- */
  function facts(s, tk) {
    const o = co(s, tk), C = BW.CO[tk], p = last(o.h), eps = C.loss ? -o.iv * .03 : o.iv / C.pe;
    return { p: p, eps: eps, pe: eps > 0 && p > 0 ? p / eps : 0, fcf: C.loss ? eps * 1.4 : eps * C.fcf, de: o.de, cov: C.arc === 'debt' && !o.dead ? Math.max(.6, C.cov - s.month * .012) : C.cov, yld: C.div && !o.cut && p > 0 ? C.div * o.iv / p : 0, roe: C.roe, gs: o.gs };
  }
  function mount(root, s, api, L) {
    const c = L.sim, g = c.goal, wrap = h('div', { class: 'sim' });
    let busy = false, stop = false;
    BW.put(root, wrap);
    const chg = (a, n) => a.length > n && a[a.length - 1 - n] > 0 ? last(a) / a[a.length - 1 - n] - 1 : null;
    const pc = v => v == null ? h('span', { class: 'muted', text: '-' }) : h('span', { class: v >= 0 ? 'up' : 'down', text: F.spct(v) });

    function detail() {
      const tk = s.sel, isIdx = tk === IDX, o = isIdx ? null : co(s, tk), C = isIdx ? null : BW.CO[tk], p = price(s, tk), own = s.pos[tk] || 0;
      const qty = h('input', { class: 'input', type: 'text', inputmode: 'numeric', placeholder: 'Shares', style: { width: '110px' } });
      const maxBuy = Math.max(0, Math.floor((s.cash - FEE) / (p * (1 + SPREAD))));
      const act = (fn, n) => { if (fn(s, tk, n)) { BW.sfx('coin'); api.save(); render(); } else ui.toast('That order cannot be filled.', 'bad'); };
      const dead = o && o.dead;
      let info;
      if (isIdx) info = h('div', { class: 'col' }, h('p', { class: 'muted', text: 'The US500 Index Fund owns a slice of every company on the US stock market for a tiny fee. It cannot beat the market and it cannot badly trail it. It pays a small dividend.' }));
      else {
        const f = facts(s, tk);
        info = h('div', { class: 'col' }, h('p', { class: 'muted small', text: C.desc + ' ' + C.moat }),
          h('div', { class: 'kpis' },
            ui.kpi('Earnings / share', f.eps > 0 ? F.usd2(f.eps) : F.usd2(f.eps), f.eps < 0 ? 'down' : ''), ui.kpi('P/E ratio', f.pe ? f.pe.toFixed(1) : 'No profit'),
            ui.kpi(C.loss ? 'Sales growth' : 'Profit growth', f.gs + '%', f.gs < 0 ? 'down' : ''), ui.kpi('Free cash / share', F.usd2(f.fcf), f.fcf < 0 ? 'down' : ''),
            ui.kpi('Return on equity', F.pct(f.roe, 0), f.roe < 0 ? 'down' : ''), ui.kpi('Debt to equity', f.de.toFixed(1), f.de > 2.5 ? 'down' : ''),
            ui.kpi('Interest cover', f.cov > 0 ? f.cov.toFixed(1) + 'x' : 'None', f.cov < 2.5 ? 'down' : ''), ui.kpi('Dividend yield', f.yld ? F.pct(f.yld) : 'None')));
      }
      const hist = isIdx ? s.idx : o.h;
      return h('div', { class: 'card col' },
        h('div', { class: 'card-h' }, h('div', null, h('span', { class: 'tkr', text: tk }), ' ', h('b', { text: isIdx ? 'US500 Index Fund' : C.name }), isIdx ? null : h('span', { class: 'muted small', text: '  ' + C.sector })),
          h('b', { class: 'big', text: dead ? 'Bankrupt' : F.usd2(p) })),
        ui.chart([{ data: hist.slice(-61), color: '#5aa9ff', fill: 'rgba(90,169,255,.2)' }], { fmt: v => '$' + v.toFixed(v < 20 ? 1 : 0) }),
        info,
        dead ? null : h('div', { class: 'row wrap' }, qty,
          ui.btn('Buy', () => act(buy, parseInt(qty.value, 10)), 'primary sm'), ui.btn('Sell', () => act(sell, parseInt(qty.value, 10)), 'sm'),
          ui.btn('Buy max (' + maxBuy + ')', () => act(buy, maxBuy), 'sm'), ui.btn('Half cash', () => act(buy, Math.floor(maxBuy / 2)), 'sm'),
          own ? ui.btn('Sell all (' + own + ')', () => act(sell, own), 'sm') : null),
        h('div', { class: 'muted small', text: 'You own ' + own + ' shares worth ' + F.usd(own * p) + (own ? ', bought for ' + F.usd(s.cb[tk]) : '') + '. Each trade costs $4.95 plus a 0.4% spread.' }));
    }

    function render() {
      const nw = netWorth(s), mine = nw / s.dep - 1, mkt = last(s.idx) / 100 - 1, pv = posValue(s);
      const rows = [IDX].concat(s.cos.map(o => o.tk));
      const b1 = ui.btn('Next month', () => run(1), 'primary lg', 'arrow'), b6 = ui.btn('Run 6 months', () => run(6), 'lg');
      b1.disabled = b6.disabled = busy;
      const prog = g.type === 'nw' ? nw / g.v : clamp((mine - mkt) / g.v, 0, 1);
      wrap.textContent = '';
      BW.put(wrap, 
        h('div', { class: 'card goal' },
          h('div', null, h('div', { class: 'lbl', text: 'Month' }), h('div', { class: 'big', text: s.month + ' / ' + s.months })),
          h('div', null, h('div', { class: 'row between' }, h('span', { class: 'lbl', text: g.type === 'nw' ? 'Portfolio value' : 'You against the index' }),
            h('b', { text: g.type === 'nw' ? F.usd(nw) + ' of ' + F.usd(g.v) : F.spct(mine) + ' vs ' + F.spct(mkt) + ' (need +' + Math.round(g.v * 100) + ' points)' })), ui.bar(prog, 'b')),
          h('div', { style: { textAlign: 'right' } }, h('div', { class: 'lbl', text: 'Cash' }), h('div', { class: 'big goldt', text: F.usd(s.cash) }))),
        h('div', { class: 'kpis' }, ui.kpi('Net worth', F.usd(nw)), ui.kpi('Invested', F.usd(pv)), ui.kpi('Your return', F.spct(mine), mine < 0 ? 'down' : 'up'), ui.kpi('Index return', F.spct(mkt), mkt < 0 ? 'down' : 'up'),
          ui.kpi('Trades', String(s.trades)), c.margin ? ui.kpi('Broker loan (9%)', F.usd(s.loan), s.loan > 0 ? 'down' : '') : null, c.add ? ui.kpi('Monthly saving', F.usd(c.add)) : null),
        h('div', { class: 'sim-grid' },
          h('div', { class: 'col' },
            h('div', { class: 'card' }, h('table', { class: 'tbl' },
              h('thead', null, h('tr', null, ['', 'Price', '1 mo', '12 mo', 'P/E', 'You own'].map(t => h('th', { text: t })))),
              h('tbody', null, rows.map(tk => {
                const isIdx = tk === IDX, o = isIdx ? null : co(s, tk), a = isIdx ? s.idx : o.h, f = isIdx ? null : facts(s, tk), own = (s.pos[tk] || 0) * price(s, tk);
                return h('tr', { class: 'click' + (s.sel === tk ? ' sel' : ''), onclick: () => { s.sel = tk; BW.sfx('tick'); render(); } },
                  h('td', null, h('span', { class: 'tkr', text: tk }), h('div', { class: 'muted small', text: isIdx ? 'Index fund' : BW.CO[tk].name })),
                  h('td', { text: o && o.dead ? 'Bankrupt' : F.usd2(last(a)) }), h('td', null, o && o.dead ? '-' : pc(chg(a, 1))), h('td', null, o && o.dead ? '-' : pc(chg(a, 12))),
                  h('td', { text: isIdx ? '-' : f.pe ? f.pe.toFixed(0) : 'loss' }), h('td', { text: own ? F.usd(own) : '-' }));
              })))),
            c.margin ? h('div', { class: 'card row between wrap' }, h('span', { class: 'small', text: 'Broker loan: ' + F.usd(s.loan) + '. Your shares are sold automatically if your own share of the account falls below 30%.' }),
              h('div', { class: 'row' }, ui.btn('Borrow 25%', () => { const a = Math.max(0, nw * .25); if (s.loan + a > nw) return ui.toast('The broker will not lend more than you own.', 'bad'); s.loan += a; s.cash += a; api.save(); render(); }, 'sm'),
                s.loan > 0 ? ui.btn('Repay', () => { const a = Math.min(s.loan, Math.max(0, s.cash)); s.loan -= a; s.cash -= a; api.save(); render(); }, 'sm') : null)) : null),
          h('div', { class: 'col' }, detail(),
            h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'News' })),
              s.news.length ? h('div', { class: 'news' }, s.news.slice(0, 14).map(n => h('div', { class: 'news-i ' + n.k, style: { cursor: n.tk ? 'pointer' : 'default' }, onclick: () => { if (n.tk) { s.sel = n.tk; render(); } } },
                h('span', { class: 'muted small', text: 'Month ' + n.m + (n.tk && n.tk !== IDX ? ' / ' + n.tk : '') + '  ' }), n.t))) : h('p', { class: 'muted', text: 'No news yet. News about a company can be clicked to open it.' })),
            h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'You (gold) and the index (blue)' })),
              ui.chart([{ data: s.idx.map(v => v / 100 - 1), color: '#5aa9ff' }, { data: s.hist.map((v, i) => v / (s.start + (c.add || 0) * i) - 1), color: '#f6b93b' }], { fmt: v => Math.round(v * 100) + '%' })))),
        h('div', { class: 'runbar' }, b6, b1));
    }

    async function run(n) {
      if (busy) return; busy = true; uday.untip();
      for (let i = 0; i < n; i++) {
        step(s); api.save(); render();
        if (s.pend) { await BW.events.show(s, EVENTS, api); render(); }
        const out = outcome(s);
        if (out) { busy = false; return api.finish(out); }
        if (stop || s.called && !s.callShown) { if (s.called && !s.callShown) { s.callShown = 1; await uday.say('A margin call. Your broker sold everything at the worst moment, and you had no say. Borrowed money took away your ability to wait.', 'shocked'); } break; }
        if (n > 1) await new Promise(r => setTimeout(r, 260));
      }
      busy = false; render(); advise(s); api.save();
    }

    render();
    if (s.pend) { busy = true; BW.events.show(s, EVENTS, api).then(() => { busy = false; const out = outcome(s); if (out) api.finish(out); else render(); }); }
    return () => { stop = true; uday.untip(); };
  }

  BW.sims.stocks = { ratio: s => netWorth(s) / s.dep, init: init, step: step, outcome: outcome, mount: mount, buy: buy, sell: sell, buyCash: buyCash, netWorth: netWorth, price: price, facts: facts };
})(window.BW);
