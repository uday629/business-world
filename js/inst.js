/* Business World - institutions on the map: banks, courts, the government hall, tax office, news media buildings, exchanges, law offices and the three
   police headquarters. They are World places (data/worlddef.js INST, generated in js/world.js) with a named person inside, each with its own building
   design (js/mapcity.js). Click one: the person talks and the matching screen opens (banks, laws, stories, market, cases).
   They are not for sale and never appear as opportunities or side missions. */
(function (BW) {
  'use strict';
  const F = BW.fmt, ui = BW.ui, inst = BW.inst = {};
  const A = () => BW.deal.api, go = (name, arg) => { A().close(); ui.go(name, arg); };
  const P = () => (BW.power && BW.power.state ? BW.power.state() : null);

  const LINES = {
    bank: 'Welcome. Savings, loans and safe boxes. How can I help with your money?',
    court: 'This is the court. We decide on facts and law, not on who is rich. What brings you here?',
    gov: 'Government hall. Laws on tax, tariffs and small business grants are made and changed here.',
    tax: 'Tax office. Every dollar earned is declared here, and every missing dollar is noticed.',
    media: 'You are in the newsroom. We publish fast. Sometimes too fast. Do not repeat a rumor until you have checked it.',
    exchange: 'The exchange floor. Prices move on news and on fear. Watch more than you trade.',
    law: 'Good day. If you have a contract, a case or a tax problem, you are in the right office.'
  };
  inst.greet = function (S, say) {
    const p = S.place, k = p.kind, o = S.person;
    say(S, 'p', LINES[k] || 'Welcome.');
    if (k === 'bank') { const b = (BW.BANKS || []).find(x => x.name === p.name); if (b) say(S, 'p', 'Savings pay ' + F.pct(b.rate, 1) + ' a year. Loans cost about ' + F.pct(b.loan, 1) + '.' + (b.min ? ' Minimum balance ' + F.usd(b.min) + '.' : '') + (b.req ? ' Business customers only, with a company and a tax file.' : '')); }
    if (k === 'media' && S.inst) { const ch = BW.POWER && BW.POWER.channels[S.inst.replace('media:', '')]; if (ch) say(S, 'p', ch.name + '. ' + ch.slogan); }
  };
  inst.opts = function (S, tail) {
    const p = S.place, k = p.kind, O = [], say = (w, t) => A().say(S, w, t), st = P();
    if (k === 'bank') {
      const b = (BW.BANKS || []).find(x => x.name === p.name);
      O.push({ t: 'Open the banks screen (deposit, borrow)', f: () => go('bank') });
      if (b) O.push({ t: 'Ask about this bank', f: () => { say('me', 'Tell me about this bank.'); say('p', b.note); if (b.risky) say('u', 'A bank that pays far more than everyone else must earn it somewhere. Ask where, before you leave money there.'); else if (b.gov) say('u', 'A government bank is the safest place for savings, but it lends only on its own terms.'); } });
    } else if (k === 'court') {
      const open = st ? st.cases.filter(c => c.state !== 'closed') : [];
      O.push({ t: 'Ask about my cases (' + open.length + ' open)', f: () => { say('me', 'Do I have a case here?'); say('p', open.length ? 'You have ' + open.length + ' open case' + (open.length > 1 ? 's' : '') + ': ' + open.slice(0, 3).map(c => c.title + ' (' + F.usd(c.fine) + ')').join(', ') + '. Answer them before the date, or the court decides without you.' : 'Nothing is open against you. Keep your records in order.'); } });
      O.push({ t: 'Open my Messages', f: () => go('feed') });
      O.push({ t: 'Ask about the law', f: () => { say('me', 'How do you decide a case?'); say('p', 'On facts and evidence only. A good lawyer helps you present them. A bribe never helps, it only makes the fine larger.'); } });
    } else if (k === 'gov') {
      O.push({ t: 'See the laws in force and the politicians', f: () => go('bugle', { type: 'gov' }) });
      O.push({ t: 'Hire a politician (lobby for a favor)', f: () => { S.mode = 'lobby'; S.lob = null; say('m', 'Politicians back one businessman at a time. A favor costs money, may fail, and is a crime if it comes out.'); } });
      O.push({ t: 'Ask what is being decided', f: () => { say('me', 'What is the government doing?'); const l = st && st.laws ? Object.keys(st.laws).map(x => BW.POWER.policies[x].name + ': ' + BW.POWER.policies[x].opts[st.laws[x]].t).join('; ') : ''; say('p', l ? 'Laws in force: ' + l + '. Politicians can be persuaded, but the President signs.' : 'Nothing special today.'); } });
    } else if (k === 'tax') {
      const t = BW.save.d.tax;
      O.push({ t: 'Open my company and tax card', f: () => go('company') });
      O.push({ t: 'Ask what I owe', f: () => { say('me', 'Do I owe anything?'); say('p', t && t.debt > 0 ? 'You owe ' + F.usd(t.debt) + '. Interest grows on it.' : 'Nothing is overdue. File on time and keep receipts.'); } });
    } else if (k === 'media') {
      const id = String(S.inst).replace('media:', '');
      O.push({ t: 'Read the latest stories from this channel', f: () => go('bugle', { type: 'pw', id: id }) });
      O.push({ t: 'Open all news channels', f: () => go('bugle', { type: 'channels' }) });
      O.push({ t: 'Ask how they check a story', f: () => { say('me', 'How do you check what you publish?'); say('p', 'We try to call two sources. When the deadline is close, we sometimes do not. Compare channels and compare the price.'); } });
    } else if (k === 'exchange') {
      O.push({ t: 'Open the market', f: () => go(String(S.inst) === 'exchange:commodity' ? 'bugle' : 'market', String(S.inst) === 'exchange:commodity' ? { type: 'market' } : undefined) });
    } else if (k === 'law') {
      const ref = S.person && S.person.ref;
      O.push({ t: 'See this attorney (message and hire)', f: () => go('bugle', { type: 'pw', id: ref || 'lawyer_01' }) });
      O.push({ t: 'See all attorneys', f: () => go('bugle', { type: 'law' }) });
    }
    return O.concat(tail);
  };
})(window.BW);
