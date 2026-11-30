/* Business World - reputation and trust.
   One public standing (0 to 100, start 55) built from what you actually did: paying debts, giving, cheating, bribing, losing cases, being exposed.
   Standing changes what the world does to you: lawyer fees, how often police look at you, loan rates, whether banks lend at all, and whether
   a reporter writes a hard story or a kind one. Trust with each person is private and moves with how you treat them.
   Everything is derived from game events (cases, loans, tax planning), so it cannot be bought back in one click. State: BW.save.d.rep. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, S = () => BW.save.d, R = BW.rep = {};
  const W = () => BW.live.W();
  const st = () => S().rep || (S().rep = { v: 55, log: [], trust: {}, seen: { good: 0, late: 0 }, cases: {}, bk: 0, don: 0, press: 0 });
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  R.value = () => st().v;
  R.tier = () => { const v = st().v; return v < 25 ? ['Shady', 'r'] : v < 45 ? ['Doubtful', 'r'] : v < 65 ? ['Fair', 'y'] : v < 82 ? ['Trusted', 'g'] : ['Respected', 'g']; };
  R.add = function (kind, delta, who, why) {
    const s = st(); s.v = cl(s.v + delta, 0, 100);
    if (who) { const t = s.trust[who] = cl((s.trust[who] || 0) + delta * 2, -100, 100); }
    s.log.unshift({ h: W() ? W().h : 0, kind: kind, d: delta, why: why || '', who: who || '' }); if (s.log.length > 40) s.log.length = 40; BW.save.commit();
    if (Math.abs(delta) >= 6) BW.ui.toast('Reputation ' + (delta > 0 ? '+' : '') + delta + ': ' + (why || kind), delta > 0 ? 'good' : 'bad');
  };
  R.trust = id => (st().trust[id] || 0);
  /* effects the rest of the game reads */
  R.feeMul = () => { const v = st().v; return v >= 82 ? .85 : v >= 65 ? .92 : v < 25 ? 1.4 : v < 35 ? 1.25 : 1; };
  R.caseMul = () => { const v = st().v; return v < 35 ? .65 : v >= 75 ? 1.3 : 1; };
  R.rateAdj = () => { const v = st().v; return v < 25 ? .01 : v >= 82 ? -.005 : 0; };
  /* GAME numbers: credit limit, applicants' wage asks, and the chance that offered deals go well */
  R.loanMul = () => { const v = st().v; return v < 25 ? .6 : v < 45 ? .85 : v >= 82 ? 1.25 : v >= 65 ? 1.1 : 1; };
  R.wageMul = () => { const v = st().v; return v < 25 ? 1.25 : v < 35 ? 1.15 : v >= 82 ? .9 : v >= 65 ? .95 : 1; };
  R.dealAdj = () => { const v = st().v; return v < 25 ? -.08 : v < 45 ? -.04 : v >= 82 ? .06 : v >= 65 ? .03 : 0; };
  R.effects = () => { const v = st().v; return [['Credit limit', 'x' + R.loanMul().toFixed(2)], ['Wages applicants ask', 'x' + R.wageMul().toFixed(2)], ['Offered deals go well', (R.dealAdj() >= 0 ? '+' : '') + Math.round(R.dealAdj() * 100) + ' pts'], ['Lawyer fees', 'x' + R.feeMul().toFixed(2)], ['Police attention', v < 35 ? 'More often' : v >= 75 ? 'Rare' : 'Normal'], ['Loan rate', (R.rateAdj() >= 0 ? '+' : '') + (R.rateAdj() * 100).toFixed(1) + ' pts'], ['Banks', v < 15 ? 'Will refuse you' : 'Will lend'], ['Press', v < 30 ? 'Hard questions' : v >= 82 ? 'Good coverage' : 'Neutral']]; };

  /* ---------- reading what happened ---------- */
  function scan() {
    const s = st(), w = W(); if (!w) return;
    const P = BW.power && BW.power.state ? BW.power.state() : null, cr = S().credit;
    if (cr) { if (cr.good > s.seen.good) { R.add('loan', (cr.good - s.seen.good), null, 'You paid your loan down on time'); s.seen.good = cr.good; } if (cr.late > s.seen.late) { R.add('loan', -3 * (cr.late - s.seen.late), null, 'You let a debt grow'); s.seen.late = cr.late; } }
    if (P) {
      P.cases.forEach(c => { if (c.state !== 'closed' || s.cases[c.id]) return; s.cases[c.id] = 1;
        const how = c.how, who = c.who;
        if (how === 'won') R.add('court', 3, c.lawyer || who, 'Court dismissed Case #' + c.id);
        else if (how === 'lost') R.add('court', c.guilty ? -8 : -3, who, 'You lost Case #' + c.id + ' in court');
        else if (how === 'default') R.add('court', -6, who, 'You ignored Case #' + c.id);
        else if (how === 'bribed') R.add('bribe', -15, who, 'You paid an officer under the table');
        else if (how === 'paid') R.add('court', c.guilty ? -2 : 0, who, 'You paid the fine on Case #' + c.id);
        if (c.type === 'bribe' && !s.cases['b' + c.id]) { s.cases['b' + c.id] = 1; R.add('exposed', -20, who, 'A bribery case was opened against you'); } });
      const don = (P.don || []).length; if (don > s.don) { R.add('donation', -6 * (don - s.don), null, 'You gave money to a public official'); s.don = don; }
    }
    if (S().bk && !s.bk) { s.bk = 1; R.add('bankrupt', -20, null, 'You went bankrupt'); }
    if (S().tax && S().tax.plan && S().tax.plan.selfd > (s.selfd || 0)) { R.add('tax', -15 * (S().tax.plan.selfd - (s.selfd || 0)), 'police_01', 'Self-dealing from a foundation'); s.selfd = S().tax.plan.selfd; }
    if (S().tax && S().tax.plan && S().tax.plan.given > (s.given || 0) + 1000) { R.add('charity', 2, null, 'You gave to charity'); s.given = S().tax.plan.given; }
    /* slow drift toward the middle: old news fades, a clean record is rebuilt slowly */
    if (Math.floor(w.h / 24) % 30 === 0 && s.lastDecay !== Math.floor(w.h / 24)) { s.lastDecay = Math.floor(w.h / 24); s.v += (55 - s.v) * .03; }
    /* the press notices big people with a very bad or very good record */
    const nw = BW.bank.netWorth(), day = Math.floor(w.h / 24);
    if (nw > 1e6 && day - s.press > 20 && P) {
      if (s.v < 30 && Math.random() < .5) { s.press = day; const n = S().name || 'An owner', t = 'Apex investigation: questions about ' + n + '\'s business dealings'; BW.live.newsRaw(t, 'r', null, BW.news2.match('investigator detective papers', ['crime']), { title: t, body: 'Our reporters have spoken to people who dealt with ' + n + '. They describe broken promises, a case settled out of public view and a pattern that regulators say is worth a closer look. ' + n + ' has not responded.', src: 'Apex News' }); BW.live.postRaw(0, { who: 'pw:reporter_06', title: t, text: 'Fiona Walsh: we have been going through the record for weeks. Readers deserve to know who they do business with.', kind: 'news', tag: 'Investigation', tagc: 'r', big: 1 }); R.add('press', -4, 'reporter_06', 'A reporter published a hard story about you'); }
      else if (s.v >= 82 && Math.random() < .4) { s.press = day; const n = S().name || 'An owner', t = 'Owners name ' + n + ' as one of the most trusted in business'; BW.live.newsRaw(t, 'g', null, BW.news2.match('handshake owners deal', ['deal']), { title: t, body: 'Suppliers, customers and a lawyer asked about ' + n + ' say the same thing: the paperwork is clean and the answers are honest. In a market full of rumors, that is worth more than a headline.', src: 'GNN Global News' }); BW.live.postRaw(0, { who: 'pw:reporter_02', title: t, text: 'Margaret Ellison: when three people with nothing to gain say the same good thing, it becomes a story.', kind: 'news', tag: 'Profile', tagc: 'g', big: 1 }); R.add('press', 3, 'reporter_02', 'A reporter wrote well about you'); }
    }
    BW.save.commit();
  }
  let started = false; R.start = () => { if (started || !BW.live || !BW.live.on) return; started = true; let last = -1; BW.live.on(() => { const w = W(); if (!w) return; const d = Math.floor(w.h / 24); if (d === last) return; last = d; try { scan(); } catch (e) { console.error('rep', e); } }); }; R.start();

  /* ---------- screen ---------- */
  const nameOf = id => { if (BW.CHARS[id]) return BW.CHARS[id].name || id; if (BW.POWER.people[id]) return BW.POWER.people[id].name; if (/^x\d+$/.test(id)) return BW.CROWD[+id.slice(1)].name; const s = BW.people && BW.people.get && BW.people.get(id); return s ? s.name : id; };
  R.page = function () {
    const s = st(), t = R.tier(), tr = Object.keys(s.trust).map(k => [k, s.trust[k]]).filter(x => Math.abs(x[1]) >= 4).sort((a, b) => b[1] - a[1]);
    return h('div', { class: 'col' },
      h('div', { class: 'card row wrap cr-mini' }, h('div', { class: 'cr-gauge' }, h('div', { class: 'cr-score', text: Math.round(s.v) }), h('div', { class: 'pill ' + t[1], text: t[0] })), h('div', { class: 'grow' }, h('b', { text: 'Your standing' }), h('div', { class: 'ac-bar' }, h('i', { style: { width: s.v + '%', background: s.v >= 65 ? '#14a067' : s.v >= 45 ? '#d9822b' : '#dc4545' } })),
        h('div', { class: 'muted small', text: 'It is built from what you did and it fades slowly. It decides how lawyers, police, banks and reporters treat you.' }))),
      h('div', { class: 'ac-cols' }, h('div', { class: 'ac-sec g' }, h('div', { class: 'ac-h', text: 'What it does right now' }), R.effects().map(e => h('div', { class: 'ac-row' }, h('span', { text: e[0] }), h('b', { text: e[1] })))),
        h('div', { class: 'ac-sec b' }, h('div', { class: 'ac-h', text: 'Who trusts you' }), tr.length ? tr.slice(0, 5).map(x => h('div', { class: 'ac-row' }, h('span', { text: nameOf(x[0]) }), h('b', { class: x[1] < 0 ? 'neg' : '', text: (x[1] > 0 ? '+' : '') + x[1] }))).concat(tr.length > 5 ? [h('div', { class: 'ac-h', style: { marginTop: '8px' }, text: 'Who does not' })].concat(tr.slice(-3).reverse().filter(x => x[1] < 0).map(x => h('div', { class: 'ac-row' }, h('span', { text: nameOf(x[0]) }), h('b', { class: 'neg', text: String(x[1]) })))) : []) : h('p', { class: 'muted small', text: 'Nobody has formed a view yet. Trust grows when you keep your word and falls when you do not.' }))),
      h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'What moved your standing' })), s.log.length ? s.log.slice(0, 14).map(l => h('div', { class: 'ac-row' }, h('span', { text: 'Day ' + BW.live.day(l.h) + ': ' + l.why }), h('b', { class: l.d < 0 ? 'neg' : '', text: (l.d > 0 ? '+' : '') + Math.round(l.d) }))) : h('p', { class: 'muted small', text: 'Nothing yet. Pay your debts, tell the truth, keep paper: it adds up.' })));
  };
})(window.BW);
