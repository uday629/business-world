/* Business World - your personal money: hand cash, bank deposits, loans, and the Dashboard.
   Interest, inflation and loan costs run daily on the live world clock. Banks are fictional. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, uday = BW.uday, C = BW.CONFIG;
  const S = () => BW.save.d;
  const INSURED = 250000, INFLATION = .03;

  const BANKS = BW.BANKS = [
    { id: 'liberty', name: 'First Liberty Bank', who: 'Grant Whitfield', role: 'Loan officer', rate: .02, loan: .11, c: '#5aa9ff', note: 'Old, cautious and boring. Low savings interest and strict lending.' },
    { id: 'summit', name: 'Summit Credit Union', who: 'Beatrice Owusu', role: 'Community lender', rate: .035, loan: .09, min: 5000, c: '#2fd08a', note: 'Owned by its members. Better rates, but savings only earn interest above a $5,000 balance.' },
    { id: 'fed', name: 'US Federal Savings Bank', who: 'Ruth Collins', role: 'Government savings officer', rate: .028, loan: .085, gov: 1, safe: 1, c: '#64748b', note: 'Government-owned. Lower interest, but savings are fully guaranteed by the government with no limit. Strict, slow lending.' },
    { id: 'ndb', name: 'National Development Bank', who: 'Elena Petrova', role: 'Business lending director', rate: .015, loan: .045, gov: 1, req: 1, c: '#0ea5e9', note: 'Government bank for businesses: the cheapest loans in the country, only for a registered company with an open tax file.' },
    { id: 'pacific', name: 'Pacific Commerce Bank', who: 'Lucy Hart', role: 'Business banker', rate: .042, loan: .1, min: 25000, c: '#8b5cf6', note: 'Private business bank. Good rates on balances above $25,000.' },
    { id: 'redwood', name: 'Halvania Trust', who: 'Halvania', role: 'Founder and chief executive', rate: .06, loan: .14, risky: 1, c: '#fb7185', note: 'Grew fast by paying the highest savings rate in the country. Ask yourself how it pays for that.' }
  ];
  const bank = BW.bank = {};
  bank.w = function () {
    const d = S();
    if (!d.wallet) d.wallet = { hand: 0, dep: {}, frozen: 0, loan: 0, loanBank: null, log: [] };
    return d.wallet;
  };
  bank.deposits = function () { const w = bank.w(); let t = 0; for (const k in w.dep) t += w.dep[k]; return t; };
  /* Businesses you kept after passing a level. g = expected yearly growth, y = yearly cash payout. */
  bank.HOLD = { agency: { g: .06, y: .05, sd: .014 }, factory: { g: .09, y: .03, sd: .016 }, estate: { g: .04, y: .045, sd: .01 }, stocks: { g: .08, y: .015, sd: .018 }, store: { g: .05, y: .04, sd: .015 } };
  bank.holdings = function () { const w = bank.w(); w.hold = w.hold || []; return w.hold; };
  bank.holdTotal = () => bank.holdings().reduce((a, x) => a + x.v, 0);
  /* money tied up in the business you are running now */
  bank.inPlay = function () { const r = S().run; return r ? (r.val || (r.paid ? r.commit : 0) || 0) : 0; };
  bank.netWorth = function () { const w = bank.w(), T = S().tax; return w.hand + bank.deposits() + w.frozen + bank.holdTotal() + bank.inPlay() + (BW.assets ? BW.assets.value() : 0) - w.loan - (T ? T.debt : 0) - (T && T.plan ? T.plan.sbl || 0 : 0); };
  bank.limit = function () {
    const bk = S().bk, W = BW.live && BW.live.W(), pen = bk && W && W.h < bk.until ? .25 : 1;
    return Math.max(2000, Math.round(((Math.max(0, bank.netWorth() + bank.w().loan) * .5 + BW.game.gateCount() * 1500) * pen * (BW.rep ? BW.rep.loanMul() : 1)) / 100) * 100);
  };
  /* keep or sell after a funded level */
  bank.settle = function (run, L, keep) {
    const w = bank.w(), first = run.first, rebuild = S().bk && S().bk.rebuild;
    let v = run.val;
    if (L.stake && !first && !rebuild && v > run.commit) v = run.commit + (v - run.commit) * .5;
    v = Math.round(v);
    const basis = run.commit || 0, Wh = BW.live.W() ? BW.live.W().h : 0;
    if (keep) { bank.holdings().push({ id: 'h' + Date.now(), name: L.title + ' (' + BW.game.TRACK[L.track].name + ')', track: L.track, v: v, v0: v, cost: basis, t: Wh, mode: 'bal', lvl: L.id }); log('Kept your ' + L.title + ' business, worth ' + F.usd(v) + '. No tax until you sell.', 'g'); }
    else { w.hand += v * .97; BW.econ.taxAdd('inc', v * .97 - basis); log('Sold your ' + L.title + ' business for ' + F.usd(v * .97), 'g'); }
    if (L.stake && !first && !rebuild && run.val > run.commit) ui.toast('Replay result: half of the gain is yours (no first-time investors this time).');
    run.val = 0; run.commit = 0; run.paid = 0;
    if (rebuild && L.stake && bank.netWorth() >= (S().bk.target || 0)) S().bk.rebuild = false;
  };
  bank.sellHolding = function (id) {
    const w = bank.w(), i = bank.holdings().findIndex(x => x.id === id); if (i < 0) return;
    const x = w.hold[i]; w.hand += x.v * .97; w.hold.splice(i, 1);
    const gain = x.v * .97 - (x.cost || 0), held = ((BW.live.W() ? BW.live.W().h : 0) - (x.t || 0)) / 24;
    BW.econ.taxAdd(gain >= 0 ? 'cg' : 'loss', Math.abs(gain), held); log('Sold ' + x.name + ' for ' + F.usd(x.v * .97), 'g'); BW.save.commit();
  };
  /* Bankruptcy: everything you own goes to creditors. Levels, lessons and experience stay. */
  bank.checkBk = function (why) {
    if (S().run && S().run.paid) return false;
    const w = bank.w();
    if (bank.netWorth() >= -Math.max(500, w.loan * .03)) return false;
    bank.bankrupt(why || 'Your debts are larger than everything you own.');
    return true;
  };
  bank.bankrupt = function (why) {
    const d = S(), w = bank.w(), W = BW.live && BW.live.W();
    const lostAll = bank.netWorth() + w.loan;
    w.hand = 0; w.dep = {}; w.frozen = 0; w.loan = 0; w.loanBank = null; w.hold = [];
    if (BW.assets) BW.assets.wipe();
    if (d.run && d.run.paid) d.run = null;
    const nxt = BW.LEVELS[Math.min(d.progress.unlocked, BW.LEVELS.length) - 1];
    d.bk = { n: ((d.bk && d.bk.n) || 0) + 1, until: (W ? W.h : 0) + 24 * 60, rebuild: true, target: nxt && nxt.stake ? nxt.stake.min : 0 };
    d.stats.bankrupt = (d.stats.bankrupt || 0) + 1;
    log('BANKRUPT. ' + why + ' Creditors took everything (' + F.usd(Math.max(0, lostAll)) + ').', 'r');
    BW.save.commit();
    const st = BW.STORIES.macklowe;
    ui.modal({ title: 'Bankrupt', icon: 'justice_scales', wide: true, closable: false,
      body: h('div', { class: 'col' }, h('div', { class: 'row', style: { alignItems: 'flex-start' } }, uday.face('concerned', 90),
        h('div', { class: 'prose grow' }, h('p', null, h('b', { text: why + ' ' }), 'Your creditors take everything: cash, savings and every business you kept.'),
          h('p', { text: 'What they cannot take: every level you unlocked, every lesson you learned and every scar. For 60 game days banks will lend you only a quarter of the usual amount. Replays of earlier levels pay in full until you are back on your feet.' }))),
        st ? BW.game.storyNode('macklowe', 'fail') : null),
      buttons: [{ label: 'Start again', cls: 'primary' }] });
    if (BW.ui.current() === 'home' || BW.ui.current() === 'bank') BW.ui.go(BW.ui.current());
  };
  function log(t, k) { const w = bank.w(); w.log.unshift({ t: t, k: k || '' }); if (w.log.length > 30) w.log.length = 30; }

  /* How much of your own cash may go into a level as extra starting capital. */
  bank.injectCap = L => Math.min(Math.floor(bank.w().hand), Math.max(300, Math.round((L.sim.cash || 0) * .2)));

  /* Called once when a level is passed. Returns lines for the result screen. */
  bank.onLevel = function (run, L, first) {
    const w = bank.w(), sim = run.sim, lines = [];
    let gain = 0;
    if (L.stake) { lines.push(['Your business is now worth', run.val || 0]); return lines; }
    if (sim) gain = sim.cum.profit;
    const rebuild = S().bk && S().bk.rebuild;
    let pay = Math.max(0, Math.round(gain * .3 * (first || rebuild ? 1 : .1)));
    if (L.id === 4 && sim && (first || rebuild)) { const sale = Math.round(BW.sims.store.goalValue(sim) * .3); if (sale > pay) { pay = sale; lines.push(['Alax Hills offers 30% of its valuation (buyers pay less for a business that depends on its founder). Sell below to accept, or keep running it.', 0]); } }
    w.hand += run.inject || 0;
    run.val = pay; run.commit = 0;
    lines.push(['Your store is worth (keep it running or sell it below)' + (run.inject ? '; your ' + F.usd(run.inject) + ' extra capital came back' : ''), pay]);
    for (const l of lines) log('Level ' + L.id + ': ' + l[0] + ' +' + F.usd(l[1]), 'g');
    return lines;
  };

  /* Called by the live world once per game day (every 24 / CONFIG.onlineRate real minutes). */
  bank.daily = function (n) {
    const w = bank.w(), a = w.acc || (w.acc = { i: 0, inf: 0, li: 0, days: 0 });
    for (let k = 0; k < n; k++) {
      for (const B of BANKS) { const v = w.dep[B.id] || 0; if (v > 0 && !(B.min && v < B.min)) { const i = v * B.rate / 365; w.dep[B.id] = v + i; a.i += i; BW.econ.taxAdd('inc', i); } }
      BW.econ.daily();
      if (w.hand > 100) { const x = w.hand * INFLATION / 365; w.hand -= x; a.inf += x; }
      if (w.loan > 0) { const B = BANKS.find(b => b.id === w.loanBank) || BANKS[0], x = w.loan * (w.loanRate || B.loan) / 365; w.loan += x; a.li += x; }
      const W = BW.live.W(), mood = W ? W.mood * 24 : 0, R = Math.random;
      bank.holdings().forEach(x => { const H = bank.HOLD[x.track] || bank.HOLD.store, M = BW.econ.MODES[x.mode || 'bal'], z = (R() + R() + R() + R() - 2) * 1.73, yl = M.y < 0 ? 0 : H.y + M.y, g = H.g + M.g + (M.y < 0 ? H.y * .8 : 0); x.v = Math.max(0, x.v * Math.exp(g / 365 + mood * .6 + z * H.sd)); const dv = x.v * yl / 365; w.hand += dv; a.dv = (a.dv || 0) + dv; BW.econ.taxAdd('inc', dv); });
      if (w.frozen > 0 && --w.frozenDays <= 0) { w.hand += w.frozen; log('Deposit insurance paid back your frozen ' + F.usd(w.frozen), 'g'); BW.ui.toast('Deposit insurance paid back ' + F.usd(w.frozen), 'good'); w.frozen = 0; }
      if (++a.days >= 7) {
        if (a.i >= 1) BW.acct && BW.acct.add('int', a.i), log('Week: bank interest +' + F.usd(a.i), 'g');
        if (a.inf >= 1) BW.acct && BW.acct.add('infl', a.inf), log('Week: inflation ate ' + F.usd(a.inf) + ' of your hand cash', 'r');
        if (a.li >= 1) BW.acct && BW.acct.add('li', a.li), log('Week: loan interest -' + F.usd(a.li), 'r');
        if (a.dv >= 1) BW.acct && BW.acct.add('div', a.dv), log('Week: cash paid out by your businesses +' + F.usd(a.dv), 'g');
        if (!S().run || !S().run.paid) bank.checkBk('Loan interest has grown larger than everything you own.');
        w.acc = { i: 0, inf: 0, li: 0, days: 0 }; return bank.daily(n - k - 1);
      }
    }
  };
  /* The risky bank fails: insured part frozen for 20 game days, the rest is gone. */
  bank.fail = function (why) {
    const w = bank.w(), red = w.dep.redwood || 0;
    if (red <= 0) return;
    const safe = Math.min(red, INSURED), lost = red - safe;
    w.frozen += safe; w.frozenDays = 20; w.dep.redwood = 0;
    log(why + ' Your ' + F.usd(safe) + ' is frozen for 20 days' + (lost > 0 ? ', ' + F.usd(lost) + ' above the insured limit is gone' : ''), 'r');
    BW.ui.toast('Halvania Trust failed. ' + (lost > 0 ? F.usd(lost) + ' lost.' : 'Your insured savings are frozen.'), 'bad');
  };

  /* ---------- Bank screen ---------- */
  BW.views.bank = {
    title: 'Banks',
    render(root) {
      const w = bank.w();
      const amt = () => { const v = parseFloat(String(inp.value).replace(/[$,\s]/g, '')); return isFinite(v) && v > 0 ? Math.floor(v) : 0; };
      const inp = h('input', { class: 'input', type: 'text', inputmode: 'numeric', placeholder: 'Amount in $', style: { maxWidth: '200px', fontSize: '16px' } });
      const done = (t, k) => { log(t, k); BW.save.commit(); BW.sfx('coin'); ui.go('bank'); };
      const lim = bank.limit();
      BW.put(root, h('div', { class: 'col', style: { maxWidth: '980px', margin: '0 auto' } },
        h('div', { class: 'kpis' }, ui.kpi('Net worth', F.usd(bank.netWorth()), bank.netWorth() < 0 ? 'down' : 'goldt'), ui.kpi('Hand cash', F.usd(w.hand)), ui.kpi('In banks', F.usd(bank.deposits())), bank.holdTotal() ? ui.kpi('Businesses kept', F.usd(bank.holdTotal())) : null,
          w.frozen ? ui.kpi('Frozen', F.usd(w.frozen), 'down', 'insured, back in ' + (w.frozenDays || 0) + ' game days') : null, ui.kpi('Loans', F.usd(w.loan), w.loan ? 'down' : ''), ui.kpi('Borrowing limit', F.usd(lim))),
        BW.credit.card(),
        h('div', { class: 'card row wrap' }, h('b', { text: 'Amount:' }), inp, h('span', { class: 'muted small', text: 'Type an amount, then choose an action at a bank below. The world clock never stops: 1 real minute = ' + C.onlineRate + ' game hours, and a day passes each time you return. Banks pay interest every game day, cash at home loses ' + F.pct(INFLATION, 0) + ' a year to inflation, and loans grow daily, even while the game is closed.' })),
        h('div', { class: 'grid3' }, BANKS.map(B => {
          const bal = w.dep[B.id] || 0;
          return h('div', { class: 'card col', style: { borderTop: '3px solid ' + B.c } },
            BW.person(B.who, B.role + ', ' + B.name, 56, B.risky ? 'sly' : 'ok'),
            h('p', { class: 'muted small', text: B.note }),
            h('div', { class: 'kpis' }, ui.kpi('Savings rate', F.pct(B.rate), 'up'), ui.kpi('Your loan rate', F.pct(BW.credit.rate(B), 1), 'down')),
            h('div', { class: 'row between' }, h('span', { text: 'Your balance' }), h('b', { class: 'big', text: F.usd(bal) })),
            h('div', { class: 'row wrap' },
              ui.btn('Deposit', () => { const a = amt(); if (!a || a > w.hand) return ui.toast('You do not have that much hand cash.', 'bad'); w.hand -= a; w.dep[B.id] = bal + a; done('Deposited ' + F.usd(a) + ' at ' + B.name); }, 'primary sm'),
              ui.btn('Withdraw', () => { const a = amt(); if (!a || a > bal) return ui.toast('Your balance there is ' + F.usd(bal) + '.', 'bad'); w.dep[B.id] = bal - a; w.hand += a; done('Withdrew ' + F.usd(a) + ' from ' + B.name); }, 'sm'),
              ui.btn('Borrow', () => {
                const a = amt(); if (!a) return ui.toast('Type an amount first.', 'bad');
                if (w.loan > 0 && w.loanBank !== B.id) return ui.toast('Repay your loan at the other bank first.', 'bad');
                if (B.req && !(BW.econ.company() && BW.econ.tax().reg)) return ui.toast('Only for a registered company (My Company) with an open tax file (Taxes below).', 'bad');
                const q = BW.credit.quote(B, a); if (!q.ok) return BW.credit.decline(B, a, q);
                BW.credit.offer(B, a, q, () => { const tot = w.loan + a; w.loanRate = (w.loan * (w.loanRate || B.loan) + a * q.rate) / tot; w.loan = tot; w.loanBank = B.id; w.hand += a; BW.credit.inquiry(); done('Borrowed ' + F.usd(a) + ' from ' + B.name + ' at ' + F.pct(q.rate, 1), 'r'); });
              }, 'sm'),
              w.loan > 0 && w.loanBank === B.id ? ui.btn('Repay', () => { const a = Math.min(amt() || w.loan, w.loan, Math.floor(w.hand)); if (a <= 0) return ui.toast('No hand cash to repay with.', 'bad'); w.loan -= a; w.hand -= a; if (w.loan < 1) { w.loan = 0; w.loanBank = null; w.loanRate = 0; } done('Repaid ' + F.usd(a) + ' to ' + B.name); }, 'sm') : null));
        })),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Why use a bank at all?' })),
          h('p', { class: 'prose', style: { fontSize: '14px' }, text: 'Cash at home is safe from bank failures and loses value every year to inflation. A bank pays interest, and a higher rate always comes with a reason. Deposits are insured up to ' + F.usd(INSURED) + ' per bank. A loan gives you more starting capital for your next business, and you owe it back with interest whether the business works or not.' })),
        BW.econUI.taxCard(),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Statement' })),
          w.log.length ? h('div', { class: 'news' }, w.log.map(x => h('div', { class: 'news-i ' + x.k, text: x.t }))) : h('p', { class: 'muted', text: 'No transactions yet. Pass your first level to earn an owner payout.' }))));
    }
  };

  /* ---------- Dashboard (home) ---------- */
  BW.views.home = {
    title: 'Dashboard',
    render(root) {
      const d = S(), w = bank.w(), g = BW.game, run = d.run, nw = bank.netWorth();
      const next = Math.min(d.progress.unlocked, BW.LEVELS.length), L = g.level(run ? run.level : next), T = g.TRACK[L.track];
      const big = (label, val, cls, sub, color) => h('div', { class: 'card', style: { borderLeft: '4px solid ' + color } }, h('div', { class: 'lbl', text: label }), h('div', { class: 'big ' + (cls || ''), style: { fontSize: '28px' }, text: val }), h('div', { class: 'muted small', text: sub }));
      const sk = d.stats.skills || {}, rows = Object.keys(BW.SKILLS).filter(k => sk[k]).map(k => h('div', { class: 'skill' }, h('span', { text: BW.SKILLS[k] }), ui.bar(sk[k][0] / Math.max(1, sk[k][1]), 'b'), h('b', { text: sk[k][0] + ' / ' + sk[k][1] })));
      const st = g.status(L.id);
      BW.put(root, h('div', { class: 'col', style: { maxWidth: '1060px', margin: '0 auto' } },
        h('div', { class: 'card row' }, uday.face(nw > 0 ? 'happy' : 'advice', 86),
          h('div', { class: 'grow' }, h('h2', { text: 'Welcome back, ' + d.name }), h('p', { class: 'muted', text: nw <= 0 ? 'You own nothing yet. Every fortune in this country started at zero. Yours starts in Boise.' : w.hand > bank.deposits() * 2 && w.hand > 2000 ? 'Most of your money is sitting at home losing value to inflation. Have you looked at the banks?' : w.loan > nw ? 'Your debt is larger than everything you own. Be careful what you risk next.' : 'Money you keep is a tool. Decide what each dollar is for.' }))),
        nw >= C.finalNetWorth ? h('div', { class: 'card row', style: { borderLeft: '4px solid #f0a92e' } }, BW.avatar('Rocket Faller', 70, 'surprised'), h('div', { class: 'grow' }, h('h3', { text: 'Rocket Faller has noticed you.' }), h('p', { class: 'muted', text: 'Your net worth passed ' + F.usd(C.finalNetWorth) + '. He will take one meeting. Convince him.' })), ui.btn('Request the meeting', () => ui.go('faller'), 'primary', 'arrow')) : null,
        h('div', { class: 'grid2', style: { gridTemplateColumns: 'repeat(4,1fr)' } },
          big('Net worth', F.usd(nw), nw < 0 ? 'down' : 'goldt', 'everything you own minus debt', '#f6b93b'),
          big('Hand cash', F.usd(w.hand), '', 'loses ' + F.pct(INFLATION, 0) + ' a year to inflation', '#fb923c'),
          big('Bank balance', F.usd(bank.deposits() + w.frozen), '', w.frozen ? F.usd(w.frozen) + ' frozen' : 'across ' + Object.keys(w.dep).filter(k => w.dep[k] > 0).length + ' bank(s)', '#2fd08a'),
          big('Loans', F.usd(w.loan), w.loan ? 'down' : '', w.loan ? 'grows with interest every year' : 'no debt', '#ff6b6b')),
        h('div', { class: 'grid2' },
          h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: run ? 'Your business right now' : 'Next step' }), h('span', { class: 'pill ' + T.pill }, ui.icon(T.icon, 14), T.name)),
            h('div', null, h('div', { class: 'lbl', text: 'Level ' + L.id + ' / ' + BW.CITIES[L.city].name }), h('h2', { text: L.title }), h('div', { class: 'muted', text: L.goalText })),
            h('div', { class: 'row end' }, ui.btn('Banks', () => ui.go('bank'), 'ghost', 'bank'),
              run ? ui.btn('Continue', () => ui.go('play'), 'primary', 'arrow') : st === 'cooldown' ? h('span', { class: 'pill b', text: 'Opens in ' + g.clock(g.cooldownLeft()) }) : ui.btn('Open the map', () => ui.go('map'), 'primary', 'map'))),
          h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Career' })),
            h('div', { class: 'kpis' }, ui.kpi('Levels passed', g.passedCount() + ' / ' + BW.LEVELS.length), ui.kpi('Stars', g.stars() + ' / ' + BW.LEVELS.length * 3), ui.kpi('Good calls', d.stats.good + ' / ' + d.stats.events), ui.kpi('Failures', String(d.stats.fails))),
            h('div', { class: 'muted small', text: 'Failures are counted, not hidden. Each one came with a real story you can use.' }))),
        bank.holdings().length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Your empire: businesses you kept' }), h('b', { class: 'goldt', text: F.usd(bank.holdTotal()) })),
          h('table', { class: 'tbl' }, h('tr', null, ['Business', 'Kept at', 'Worth now', 'Change', 'How it is run', ''].map(x => h('th', { text: x }))),
            bank.holdings().map(x => h('tr', null, h('td', { text: x.name }), h('td', { text: F.usd(x.v0) }), h('td', { text: F.usd(x.v) }), h('td', { class: x.v >= x.v0 ? 'up' : 'down', text: F.spct(x.v / x.v0 - 1) }),
              h('td', null, ui.seg(Object.keys(BW.econ.MODES).map(k => ({ v: k, l: BW.econ.MODES[k].l, tip: BW.econ.MODES[k].note })), x.mode || 'bal', v => { x.mode = v; BW.save.commit(); ui.go('home'); })),
              h('td', null, ui.btn('Invest', () => { const v = parseFloat(String(prompt('Invest how much hand cash into ' + x.name + '?', '') || '').replace(/[$,\s]/g, '')); if (v > 0) { const e = BW.econ.invest(x.id, v); if (e) ui.toast(e, 'bad'); ui.go('home'); } }, 'sm ghost'), ui.btn('Sell', async () => { if (await ui.confirm('Sell ' + x.name + ' for ' + F.usd(x.v * .97) + ' after fees?', 'Sell')) { bank.sellHolding(x.id); ui.go('home'); } }, 'sm')))))) : null,
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Your skills, measured by your decisions' })),
          rows.length ? rows : h('p', { class: 'muted', text: 'No decisions yet. Skills grow when you handle people, traps and surprises well inside your businesses.' })),
        w.log.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Latest money movements' })), h('div', { class: 'news' }, w.log.slice(0, 5).map(x => h('div', { class: 'news-i ' + x.k, text: x.t })))) : null));
    }
  };
})(window.BW);
