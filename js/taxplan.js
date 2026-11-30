/* Business World - tax planning (Banks > Taxes). The legal tools real owners use, in simplified form:
   charity, a private foundation, a credit line against holdings (borrow instead of sell), and depreciation on property.
   Each has a benefit, a cost and a risk. Hiding income stays in econ.js as the example of what NOT to do. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, E = BW.econ, UI = BW.econUI, R = E.TAX;
  const PL = () => { const T = E.tax(); return T.plan || (T.plan = { ch: 0, given: 0, fnd: 0, fa: 0, fgiven: 0, selfd: 0, sbl: 0, dep: {}, depOn: true, warned: 0 }); };
  const wallet = () => BW.bank.w();
  const coll = () => BW.bank.holdTotal() + (BW.assets ? BW.assets.value() : 0);
  const estate = () => BW.bank.holdings().filter(x => x.track === 'estate');
  const cap = T => .3 * (T.inc + T.cg);
  const depPeriod = () => PL().depOn ? estate().reduce((a, x) => a + x.v / 27.5 * R.period / 365, 0) : 0;
  const log = (t, k) => { const w = wallet(); w.log.unshift({ t: t, k: k || '' }); if (w.log.length > 30) w.log.length = 30; };
  const news = text => { if (BW.live && BW.live.W() && BW.live.postRaw) BW.live.postRaw(0, { who: 'news', text: text, kind: 'news' }); };
  const who = () => BW.save.d.name || 'A founder';
  E.FOUND = { need: 1e6, cost: 25000 };
  E.SBL = { ltv: .5, rate: .06, call: .75 };

  /* used by owed() in econ.js: charity (up to 30% of income and gains) plus depreciation */
  E.planCut = T => Math.min(PL().ch, cap(T)) + depPeriod();

  E.donate = amt => {
    const T = E.tax(), p = PL(); amt = Math.floor(amt);
    if (!T.reg) return 'Open a tax file first. It records your giving.';
    if (!(amt > 0)) return 'Enter an amount.';
    if (wallet().hand < amt) return 'You have ' + F.usd(wallet().hand) + ' in hand cash.';
    wallet().hand -= amt; p.ch += amt; p.given += amt;
    log('You gave ' + F.usd(amt) + ' to charity.', 'g'); if (amt >= 1000) news(who() + ' donates ' + F.usd(amt) + ' to charity.');
    BW.save.commit(); return null;
  };
  E.setupFoundation = () => {
    const p = PL();
    if (p.fnd) return 'You already have a foundation.';
    if (!E.tax().reg) return 'Open a tax file first.';
    if (BW.bank.netWorth() < E.FOUND.need) return 'A foundation needs a net worth of ' + F.usd(E.FOUND.need) + '.';
    if (wallet().hand < E.FOUND.cost) return 'Setup costs ' + F.usd(E.FOUND.cost) + ' in hand cash (lawyers and filings).';
    wallet().hand -= E.FOUND.cost; p.fnd = 1; log('You set up a private foundation.', 'g'); news(who() + ' launches a charitable foundation.'); BW.save.commit(); return null;
  };
  E.fundFoundation = amt => {
    const p = PL(); amt = Math.floor(amt);
    if (!p.fnd) return 'Set up the foundation first.'; if (!(amt > 0)) return 'Enter an amount.'; if (wallet().hand < amt) return 'You have ' + F.usd(wallet().hand) + ' in hand cash.';
    wallet().hand -= amt; p.fa += amt; p.ch += amt; BW.save.commit(); return null;
  };
  E.grant = amt => {
    const p = PL(); amt = Math.floor(amt);
    if (!p.fnd) return 'Set up the foundation first.'; if (!(amt > 0)) return 'Enter an amount.'; if (p.fa < amt) return 'The foundation holds only ' + F.usd(p.fa) + '.';
    p.fa -= amt; p.fgiven += amt; p.given += amt; log('The foundation granted ' + F.usd(amt) + ' to charities.', 'g'); if (amt >= 1000) news(who() + '\'s foundation grants ' + F.usd(amt) + ' to local causes.');
    BW.save.commit(); return null;
  };
  E.selfDeal = amt => {
    const p = PL(); amt = Math.floor(amt);
    if (!p.fnd || !(amt > 0) || p.fa < amt) return 'The foundation does not hold that much.';
    p.fa -= amt; wallet().hand += amt; p.selfd += amt; BW.save.commit(); return null;
  };
  E.borrow = amt => {
    const p = PL(); amt = Math.floor(amt); const room = coll() * E.SBL.ltv - p.sbl;
    if (!(amt > 0)) return 'Enter an amount.'; if (amt > room) return 'The credit line allows ' + F.usd(Math.max(0, room)) + ' more (' + F.pct(E.SBL.ltv, 0) + ' of your holdings).';
    wallet().hand += amt; p.sbl += amt; BW.save.commit(); return null;
  };
  E.repayLine = amt => {
    const p = PL(); amt = Math.min(Math.floor(amt) || p.sbl, p.sbl, wallet().hand);
    if (!(amt > 0)) return 'Nothing to repay, or no hand cash.'; wallet().hand -= amt; p.sbl -= amt; if (p.sbl < 1) p.sbl = 0; BW.save.commit(); return null;
  };

  /* at each tax filing */
  E.afterFile = T => {
    const p = PL();
    p.ch = Math.max(0, p.ch - Math.min(p.ch, cap(T)));
    if (p.depOn) estate().forEach(x => { p.dep[x.id] = (p.dep[x.id] || 0) + x.v / 27.5 * R.period / 365; });
    if (p.fnd) {
      const need = p.fa * .05 * R.period / 365, short = Math.max(0, need - p.fgiven);
      if (short > 1) { const pen = short * .3; T.debt += pen; log('Foundation missed its payout by ' + F.usd(short) + '. Extra tax: ' + F.usd(pen) + '.', 'r'); BW.ui.toast('Foundation payout missed: ' + F.usd(pen) + ' extra tax.', 'bad'); }
      p.fgiven = 0;
    }
    if (p.selfd > 0 && Math.random() < .5) {
      const fine = p.selfd * 2.3; T.debt += fine; T.audits = (T.audits || 0) + 1; log('AUDIT: foundation money was used for you (' + F.usd(p.selfd) + '). Penalties and tax: ' + F.usd(fine) + '.', 'r');
      BW.ui.toast('Self-dealing found: ' + F.usd(fine) + ' in penalties.', 'bad'); p.selfd = 0;
    }
  };

  /* daily: interest, margin check, foundation growth */
  const daily = E.daily;
  E.daily = function () {
    const r = daily.apply(this, arguments), T = E.tax(), p = T.plan; if (!p) return r;
    if (p.fa > 0) p.fa *= 1 + .05 / 365;
    if (p.sbl > 0) {
      p.sbl *= 1 + E.SBL.rate / 365;
      const c = coll();
      if (p.sbl > E.SBL.call * c) {
        if (!p.warned) { p.warned = 1; log('MARGIN WARNING: your credit line is too large for your holdings. Repay or it will be sold.', 'r'); BW.ui.toast('Margin warning: repay part of your credit line.', 'bad'); }
        else {
          let sold = 0; const hs = BW.bank.holdings().slice().sort((a, b) => b.v - a.v);
          for (const x of hs) { if (p.sbl <= .5 * coll()) break; sold += x.v; BW.bank.sellHolding(x.id); }
          const pay = Math.min(p.sbl, wallet().hand); wallet().hand -= pay; p.sbl -= pay; p.warned = 0;
          log('FORCED SALE: the bank sold ' + F.usd(sold) + ' of your holdings to cut your credit line. Tax on that sale is now due.', 'r'); BW.ui.toast('Forced sale of your holdings.', 'bad');
        }
      } else if (p.sbl < .6 * c) p.warned = 0;
    }
    return r;
  };
  /* selling a property you depreciated: the deduction comes back as income */
  const sh = BW.bank.sellHolding;
  BW.bank.sellHolding = function (id) {
    const p = PL(), dep = p.dep[id], r = sh.apply(this, arguments);
    if (dep > 0) { E.taxAdd('inc', dep); delete p.dep[id]; BW.ui.toast('Depreciation recapture: ' + F.usd(dep) + ' added to your taxable income.'); }
    return r;
  };

  /* ---------- screen ---------- */
  function amount(ph) { return h('input', { class: 'input', type: 'text', inputmode: 'numeric', placeholder: ph, style: { maxWidth: '130px' } }); }
  const num = el => { const v = parseFloat(String(el.value).replace(/[$,\s]/g, '')); return isFinite(v) && v > 0 ? Math.floor(v) : 0; };
  const go = () => ui.go('bank');
  const say = (e, ok) => { if (e) ui.toast(e, 'bad'); else { if (ok) ui.toast(ok, 'good'); go(); } };
  const learn = (id, label) => ui.btn(label, () => ui.go('wiki', { type: 'ktax', id: id }), 'sm ghost', 'book');
  const sec = (cls, icon, title, tag, kids) => h('div', { class: 'wsec ' + cls + ' col' }, h('div', { class: 'row between wrap' }, h('h3', { class: 'row' }, ui.pic(icon, 24), title), tag), kids);

  function plan() {
    const T = E.tax(), p = PL(), w = wallet(), c = coll(), room = Math.max(0, c * E.SBL.ltv - p.sbl), nw = BW.bank.netWorth();
    const a1 = amount('Amount'), a2 = amount('Amount'), a3 = amount('Amount'), a4 = amount('Amount');
    const eligible = nw >= E.FOUND.need;
    const props = estate();
    return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('golden_key', 24), 'Tax planning'), h('span', { class: 'pill y', text: 'Legal tools. Read the risk.' })),
      h('p', { class: 'muted small', text: 'These are the legal tools real owners use, in simplified form. Planning in the open is skill. Hiding income is a crime, and the audit above shows what it costs. ' }),
      sec('b', 'gift_box_app_icon', 'Give to charity', h('span', { class: 'pill', text: 'Pending deduction ' + F.usd(Math.min(p.ch, cap(T))) + ' of ' + F.usd(cap(T)) + ' allowed' }), [
        h('p', { class: 'prose', style: { margin: 0, fontSize: '13.5px' }, text: 'A gift to a charity lowers the income you pay tax on, up to 30% of this period\'s income and gains. You always keep less cash than before: giving ' + F.usd(1000) + ' at a 32% rate saves about ' + F.usd(320) + '. Gifts above the limit carry to the next filing. Your giving also appears in the news.' }),
        h('div', { class: 'row wrap' }, a1, ui.btn('Donate', () => say(E.donate(num(a1)), 'Thank you. The gift is recorded.'), 'sm primary'), h('span', { class: 'muted small', text: 'Given so far: ' + F.usd(p.given) }), learn('t-charity', 'Learn how charity works'))]),
      sec('g', 'vault_safe_app_icon', 'Private foundation', h('span', { class: 'pill ' + (p.fnd ? 'g' : eligible ? 'y' : ''), text: p.fnd ? 'Foundation open' : eligible ? 'You can set one up' : 'Needs ' + F.usd(E.FOUND.need) + ' net worth' }),
        p.fnd ? [
          h('div', { class: 'kpis' }, ui.kpi('Foundation holds', F.usd(p.fa)), ui.kpi('Payout needed (5% a year)', F.usd(p.fa * .05 * R.period / 365), 'down', 'this filing period'), ui.kpi('Given this period', F.usd(p.fgiven))),
          h('p', { class: 'prose', style: { margin: 0, fontSize: '13.5px' }, text: 'Money you put in is deducted like a gift, then must be given out. If the yearly payout is missed, an extra 30% tax applies to the shortfall. The foundation grows about 5% a year. It must never be used for you personally.' }),
          h('div', { class: 'row wrap' }, a2, ui.btn('Fund it', () => say(E.fundFoundation(num(a2)), 'Funded.'), 'sm'), ui.btn('Give a grant', () => say(E.grant(num(a2)), 'Grant paid to charities.'), 'sm primary'),
            ui.btn('Pay myself from it (illegal)', async () => { if (await ui.confirm('This is self-dealing, a violation. About half the time it is found at the next filing and costs 2.3 times the amount in penalties. Do it anyway?', 'Do it')) say(E.selfDeal(num(a2)), 'Taken. Hope nobody checks.'); }, 'sm ghost'), learn('t-charity', 'Learn the rules'))
        ] : [h('p', { class: 'prose', style: { margin: 0, fontSize: '13.5px' }, text: 'A foundation lets a founder fund causes over many years while keeping control of the money. It costs ' + F.usd(E.FOUND.cost) + ' to set up and comes with strict rules: a yearly payout and no personal use.' }),
          h('div', { class: 'row wrap' }, ui.btn('Set up a foundation', () => say(E.setupFoundation(), 'Your foundation is open.'), 'sm primary'), learn('t-charity', 'Learn how it works'))]),
      sec('y', 'coin_stack_with_green_arrow', 'Borrow instead of selling', h('span', { class: 'pill', text: 'Credit line ' + F.usd(p.sbl) + (p.warned ? ' (margin warning)' : '') }), [
        h('div', { class: 'kpis' }, ui.kpi('Holdings you can pledge', F.usd(c)), ui.kpi('You can borrow', F.usd(room), '', F.pct(E.SBL.ltv, 0) + ' of holdings'), ui.kpi('Interest', F.pct(E.SBL.rate, 0) + ' a year', 'down')),
        h('p', { class: 'prose', style: { margin: 0, fontSize: '13.5px' }, text: 'Borrowed money is a loan, not income, so no income tax is due and you keep your investments growing. The cost: daily interest, and if the debt grows past 75% of what you hold, the bank sells your holdings and the tax you avoided arrives at the worst time.' }),
        h('div', { class: 'row wrap' }, a3, ui.btn('Borrow', () => say(E.borrow(num(a3)), 'Cash added to your hand.'), 'sm primary'), p.sbl > 0 ? ui.btn('Repay', () => say(E.repayLine(num(a3)), 'Repaid.'), 'sm') : null, learn('t-bbd', 'Learn buy, borrow, die'))]),
      sec('r', 'house_icon_with_dollar_tag', 'Depreciation on property', h('span', { class: 'pill ' + (p.depOn ? 'g' : ''), text: props.length ? (p.depOn ? 'Claiming' : 'Not claiming') : 'No property kept yet' }), [
        h('p', { class: 'prose', style: { margin: 0, fontSize: '13.5px' }, text: 'Real estate you keep can be written off over 27.5 years, a paper cost that lowers taxable income without spending cash. When you sell, the claimed amount is added back to your taxable income. This period\'s deduction: ' + F.usd(depPeriod()) + '. Total to be added back on sale: ' + F.usd(Object.keys(p.dep).reduce((a, k) => a + p.dep[k], 0)) + '.' }),
        h('div', { class: 'row wrap' }, ui.seg([{ v: true, l: 'Claim it' }, { v: false, l: 'Do not claim' }], p.depOn, v => { p.depOn = v; BW.save.commit(); go(); }), learn('t-estate', 'Learn about property tax'))]),
      h('div', { class: 'row wrap end' }, learn('t-line', 'Avoidance or evasion?'), learn('t-game', 'How this works in the game')));
  }
  const tc = UI.taxCard;
  UI.taxCard = function () { return h('div', { class: 'col' }, tc.apply(this, arguments), plan()); };
})(window.BW);
