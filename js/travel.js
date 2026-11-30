/* Business World - travel between cities. Not free, three ways (fares from world.travel, GAME values):
   Bus: cheap, you just arrive.  Car: road options on the way (gambler, lottery, quick quiz, help someone with a business problem).
   Plane: expensive, a businessman offers a deal (honest ones pay, shady ones want a fee first).
   Money here is moderate, far below level money. Talking to people on the map needs you to be in that city (deal.js asks `tv.at`).
   Gambling and the lottery cost an entry fee and lose money over time (win chance x prize is below the fee). Uday warns, the choice is yours.
   Saved: world.store().here (current city key). Dialog styles reuse .dl* from deal.js. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, D = BW.WORLDDEF, tv = BW.travel = {};
  const WD = () => BW.world, wallet = () => BW.bank.w(), cash = () => wallet().hand;
  const pick = a => a[Math.floor(Math.random() * a.length)], rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = x[i]; x[i] = x[j]; x[j] = t; } return x; };

  /* ---------- where you are ---------- */
  tv.here = function () { const s = WD().store(); if (!s) return 'maple'; if (!s.here) s.here = 'maple'; return s.here; };
  tv.at = key => tv.here() === key;
  tv.setHere = function (key) { const s = WD().store(); if (!s || !WD().city(key)) return; const was = s.here; s.here = key; BW.save.commit(); if (BW.meta && was !== key) BW.meta.note('trip', key); if (BW.bus) BW.bus.emit('travel', key); };
  const pay = a => { const w = wallet(); if (w.hand < a) return false; w.hand -= a; BW.sfx('coin'); ui.refreshTop(); BW.save.commit(); return true; };
  const earn = a => { wallet().hand += a; ui.refreshTop(); BW.save.commit(); if (BW.meta) BW.meta.note('earn', a); };

  /* ---------- content ---------- */
  const QA = [
    ['Revenue minus all costs is called...', 'Profit', ['Margin', 'Cash flow']],
    ['You buy for $30 and sell for $50. What is the gross profit per unit?', '$20', ['$30', '$80']],
    ['What should you check before paying a stranger for a place?', 'The ownership papers', ['The colour of his car', 'How many followers he has']],
    ['What keeps a small shop alive day to day?', 'Cash flow', ['Brand value', 'Stock price']],
    ['A stranger wants full payment upfront and no contract. You...', 'Ask for a contract and references', ['Pay fast to get a discount', 'Pay half in cash secretly']],
    ['You pay $100 and sell for $150. The markup is...', '50 percent', ['33 percent', '150 percent']],
    ['The break-even point is where...', 'Profit is exactly zero', ['Sales are at their highest', 'Prices are cut']],
    ['Which is riskier?', 'All savings in one shop', ['Spreading across several', 'Keeping some cash aside']],
    ['Why do scammers rush you?', 'So you cannot check', ['They are busy', 'They are being polite']],
    ['The 3 Ps of marketing are product, price and...', 'Place', ['People', 'Pizza']],
    ['A deal that sounds too good to be true is usually...', 'A scam', ['A bargain', 'Government help']],
    ['Why keep a cash reserve?', 'To survive slow months', ['To look rich', 'To avoid all tax']],
    ['Diversifying means...', 'Not relying on one customer or product', ['Copying a rival', 'Closing shops']],
    ['Inflation means...', 'Prices rise over time', ['Prices fall over time', 'Wages stop']],
    ['What does a fair shop do with a return?', 'Follows its posted return policy', ['Argues with the customer', 'Hides the item']]
  ];
  const HELP = [
    ['A baker says: "My bread sells out by noon and late customers leave angry."', 'Bake more each morning and raise the price a little', ['Cut the price to sell even faster', 'Close the shop earlier']],
    ['A shop owner says: "Weekdays are dead quiet, weekends are fine."', 'Run a weekday offer for the offices nearby', ['Raise weekend prices a lot', 'Open fewer days']],
    ['A trader says: "My supplier just raised prices 20 percent."', 'Ask other suppliers for quotes before deciding', ['Pay it and say nothing', 'Stop selling that product at once']],
    ['A tenant says: "My landlord wants a huge rent rise."', 'Compare rents nearby and negotiate with facts', ['Refuse to talk to him', 'Pay the new rent without asking']],
    ['A cafe owner says: "Some months I cannot pay my staff on time."', 'Track cash flow every week and build a reserve', ['Pay staff less', 'Take a bigger loan every month']],
    ['A seller says: "A customer keeps promising to pay me later."', 'Set clear payment terms and ask for a deposit', ['Keep delivering and hope', 'Shout at the customer']],
    ['An online seller says: "Lots of visitors, almost no sales."', 'Improve the photos and the product description', ['Buy more visitors', 'Raise the price']],
    ['A man says: "A client wants me to pay a fee to receive a big contract."', 'Refuse. Real clients do not charge you to hire you', ['Pay quickly before he changes his mind', 'Pay half now, half later']]
  ];
  tv.HELP = HELP; tv.QA = QA;
  const OFFERS = [
    { t: 'consult', open: 'A retail chain manager in the lounge offers {pay} to review their pricing for an hour.', fee: 'He asks for a {fee} refundable registration fee first.', done: 'You spend an hour on his price list. He pays you {pay} and thanks you.' },
    { t: 'courier', open: 'A trader offers {pay} to carry a small sample box to a buyer in the destination city.', fee: 'He wants a {fee} deposit for the box, to be returned on delivery.', done: 'You deliver the samples. The buyer signs and the trader pays you {pay}.' },
    { t: 'partner', open: 'An importer offers {pay} for a short introduction to local shop owners.', fee: 'He says a {fee} "introduction licence" must be paid first.', done: 'You introduce him to three shop owners. He pays you {pay}.' }
  ];
  const TITLES = { bus: 'by bus', car: 'by car', plane: 'by plane' };

  /* ---------- small dialog (same look as the deal window) ---------- */
  let cur = null;
  const say = (S, w, t, n) => { S.log.push({ w: w, t: t, n: n || (w === 'u' ? 'Uday' : w === 'm' ? 'Mia' : w === 'me' ? (BW.save.d.name || 'You') : S.npc ? S.npc.name : 'Traveller') }); };
  function render(S) {
    const box = S.stage.querySelector('.dl') || S.stage.appendChild(h('div', { class: 'dl' }));
    box.textContent = '';
    const sp = S.npc;
    const head = h('div', { class: 'dl-h' }, sp ? h('span', { class: 'ava', style: { width: '44px', height: '44px' } }, h('img', { src: BW.faceImg(sp.face), alt: sp.name, draggable: 'false' })) : BW.avatar('Mia Tanaka', 44, 'ambitious'),
      h('div', { class: 'grow' }, h('b', { text: sp ? sp.name : 'Travel' }), h('div', { class: 'muted small', text: sp ? sp.role : WD().city(S.from).short + ' to ' + WD().city(S.dest).short })),
      h('button', { class: 'x', type: 'button', onclick: () => close() }, 'x'));
    const log = h('div', { class: 'dl-log' }, S.log.map(m => h('div', { class: 'dl-m ' + (m.w === 'me' ? 'me' : m.w === 'u' ? 'u' : m.w === 'm' ? 'm' : 'p') },
      m.w === 'u' ? BW.avatar(BW.CHARS.uday.name, 26, 'ambitious') : m.w === 'm' ? BW.avatar('Mia Tanaka', 26, 'ambitious') : null, h('div', null, h('small', { text: m.n }), h('div', { text: m.t })))));
    const wrap = h('div', { class: 'dl-o' });
    S.opts().forEach(o => { wrap.appendChild(h('button', { class: 'dl-b' + (o.k ? ' k-' + o.k : '') + (o.off ? ' off' : ''), type: 'button', title: o.off || '', onclick: () => { if (o.off) { say(S, 'm', o.off + '.'); render(S); return; } BW.sfx('click'); o.f(); if (cur === S) render(S); } }, o.t)); });
    BW.put(box, head, log, h('div', { class: 'dl-cash small muted', text: 'Cash in hand: ' + F.usd(cash()) }), wrap);
    log.scrollTop = log.scrollHeight;
  }
  function close() { if (cur) { const b = cur.stage.querySelector('.dl'); if (b) b.remove(); } cur = null; }
  tv.close = close;

  function npc(role) { const r = Math.random; return { name: pick(D.FIRST) + ' ' + pick(D.LAST), face: Math.floor(r() * BW.FACE_N), role: role }; }
  function arrive(S, text) {
    const key = S.dest, c = WD().city(key);
    /* the trip takes game time: the world clock catches up on the next tick (live.js catchUp reads W.fr) */
    if (S.hrs) { const W = BW.live.W(); W.fr = (W.fr || 0) + S.hrs; S.hrs = 0; }
    tv.setHere(key); ui.toast('You arrive in ' + c.short + '.', 'good'); BW.sfx('good');
    S.npc = null; say(S, 'm', text || 'You have arrived in ' + c.short + '.');
    S.opts = () => [{ t: 'Look around ' + c.short, f: () => { close(); ui.go('map', { city: key }); } }, { t: 'Close', k: 'x', f: () => close() }];
  }

  /* ---------- car: road events ---------- */
  function roadEvent(S) {
    const r = Math.random(), roll = r < .3 ? 'gamble' : r < .5 ? 'lottery' : r < .72 ? 'qa' : r < .94 ? 'help' : 'none';
    if (roll === 'none') { say(S, 'm', 'A quiet road. Nothing happens on the way.'); return arrive(S, 'You arrive in ' + WD().city(S.dest).short + ' after a smooth drive.'); }
    ({ gamble: gamble, lottery: lottery, qa: qa, help: help })[roll](S);
  }
  function gamble(S, again) {
    const fee = rint(40, 90), prize = fee * 10; S.npc = S.npc && again ? S.npc : npc('Gambler at a rest stop');
    if (!again) { say(S, 'p', 'Hey, friend! Rest stop game: pay ' + F.usd(fee) + ' for one spin. Win and I pay you ' + F.usd(prize) + '. Everybody wins eventually!'); }
    else say(S, 'p', 'So close! One more spin? Luck turns, I promise.');
    S.opts = () => [
      { t: 'Spin for ' + F.usd(fee), f: () => { if (!pay(fee)) { say(S, 'm', 'You only have ' + F.usd(cash()) + '.'); return; } say(S, 'me', 'One spin.'); if (Math.random() < .09) { earn(prize); BW.sfx('win'); say(S, 'p', 'Winner! ' + F.usd(prize) + ' for you.'); say(S, 'u', 'Lucky. Do not mistake luck for skill. The odds were about 9 in 100.'); S.npc = null; finish(S); } else { say(S, 'p', pick(['Ooh, so close!', 'Next one is yours.', 'Unlucky!'])); S.spins = (S.spins || 0) + 1; if (S.spins >= 3) { say(S, 'u', 'You have lost ' + F.usd(fee * S.spins) + ' to a game that returns about 90 cents per dollar at best. Walk away.'); } gamble(S, true); } } },
      { t: 'Ask Uday', k: 'u', f: () => say(S, 'u', 'Think before you pay. A prize 10 times the fee sounds big, but the chance to win is about 9 in 100, so you get back about 90 cents per dollar you spend. Over time the game keeps your money. Gamblers who "feel close" are the ones who lose most.') },
      { t: 'Walk away', k: 'x', f: () => { say(S, 'me', 'No thanks.'); S.npc = null; say(S, 'u', 'Good. Keeping your money is also a win.'); finish(S); } }];
  }
  function lottery(S) {
    const fee = 10, prize = 600; S.npc = npc('Ticket seller');
    say(S, 'p', 'Lottery tickets! ' + F.usd(fee) + ' a ticket. One in a hundred wins ' + F.usd(prize) + '!');
    S.opts = () => [
      { t: 'Buy a ticket (' + F.usd(fee) + ')', f: () => { if (!pay(fee)) { say(S, 'm', 'You only have ' + F.usd(cash()) + '.'); return; } say(S, 'me', 'One ticket.'); if (Math.random() < .01) { earn(prize); BW.sfx('win'); say(S, 'p', 'You won ' + F.usd(prize) + '!'); } else say(S, 'p', 'Not a winner. Try another?'); } },
      { t: 'Ask Uday', k: 'u', f: () => say(S, 'u', 'One in a hundred for 60 times the price: you get back about 60 cents per dollar. Small fee, bad deal. Fine for fun, never for income.') },
      { t: 'Drive on', k: 'x', f: () => { S.npc = null; finish(S); } }];
  }
  function qa(S) {
    const q = pick(QA), o = shuffle([q[1]].concat(q[2])); S.npc = npc('Roadside host');
    say(S, 'p', 'Quick roadside quiz, free to enter, small prize. ' + q[0]);
    S.opts = () => o.map(t => ({ t: t, f: () => { say(S, 'me', t); if (t === q[1]) { if (BW.meta) BW.meta.note('quiz'); earn(40); BW.sfx('good'); say(S, 'p', 'Correct! Here is $40.'); } else say(S, 'p', 'Not quite. The answer is: ' + q[1] + '.'); S.npc = null; finish(S); } }));
  }
  function help(S) {
    const q = pick(HELP), o = shuffle([q[1]].concat(q[2])); S.npc = npc('Business owner by the road');
    say(S, 'p', 'Excuse me, you look like you know business. ' + q[0] + ' What should I do?');
    S.opts = () => o.map(t => ({ t: t, f: () => { say(S, 'me', t); if (t === q[1]) { if (BW.meta) BW.meta.note('quiz'); const pay2 = rint(90, 150); earn(pay2); BW.sfx('good'); say(S, 'p', 'That makes sense. Thank you! Here is ' + F.usd(pay2) + ' for your time.'); } else say(S, 'p', 'Hm. Thanks, but I am not sure that will work.'); S.npc = null; finish(S); } }));
  }
  function finish(S) { arrive(S, 'The road ends. You arrive in ' + WD().city(S.dest).short + '.'); }

  /* ---------- plane: a businessman's offer ---------- */
  function offer(S) {
    if (Math.random() < .2) return arrive(S, 'A smooth flight. You land in ' + WD().city(S.dest).short + '.');
    const o = pick(OFFERS), cheat = Math.random() < .45, pay1 = rint(400, 1400), fee = rint(120, 300);
    S.npc = npc('Businessman in the lounge');
    const sub = t => t.replace('{pay}', F.usd(pay1)).replace('{fee}', F.usd(fee));
    say(S, 'p', sub(o.open) + (cheat ? ' ' + sub(o.fee) + ' Decide before we board, please.' : ' No fee, we settle after the work.'));
    S.opts = () => [
      { t: 'Accept', f: () => { say(S, 'me', 'Deal.'); if (cheat) { if (!pay(fee)) { say(S, 'm', 'You do not have the ' + F.usd(fee) + ' he asked for.'); return; } say(S, 'p', 'Thank you. I will send the details by message.'); say(S, 'u', 'He never will. Real clients do not make you pay to work for them.'); } else { earn(pay1); BW.sfx('good'); say(S, 'p', sub(o.done)); } S.npc = null; arrive(S, 'You land in ' + WD().city(S.dest).short + '.'); } },
      { t: 'Decline politely', f: () => { say(S, 'me', 'No, thank you.'); say(S, 'u', cheat ? 'Good instinct. An upfront fee for a job offer is a classic trap.' : 'A fair offer, maybe. Declining costs you only the chance.'); S.npc = null; arrive(S, 'You land in ' + WD().city(S.dest).short + '.'); } },
      { t: 'Ask Uday', k: 'u', f: () => say(S, 'u', cheat ? 'He wants money before any work happens, and he is pressing you to hurry. Both are signs. Ask yourself who pays whom.' : 'He asked for nothing upfront and gave you time to think. That is how honest offers usually look. It still pays to ask for a card and check the company.') },
      { t: 'Ask Mia to check him', k: 'm', f: () => say(S, 'm', cheat && Math.random() < .8 ? 'I cannot find a company by that name in ' + WD().city(S.dest).short + '. I would not pay him anything.' : 'The company he names exists and has an office here. That is a good sign, not a promise.') }];
  }

  /* ---------- open the travel dialog ---------- */
  tv.open = function (dest, stage) {
    const W = WD(); if (!W.ready() || !W.city(dest)) return;
    const from = tv.here();
    close(); const old = stage.querySelector('.mc-card, .dl'); if (old) old.remove();
    if (from === dest) { ui.toast('You are already in ' + W.city(dest).short + '.'); return; }
    const S = cur = { stage: stage, dest: dest, from: from, log: [], npc: null };
    const T = W.travel(from, dest);
    say(S, 'm', 'From ' + W.city(from).short + ' to ' + W.city(dest).short + ' is about ' + F.num(T.miles) + ' miles. How do you want to go?');
    S.opts = () => ['bus', 'car', 'plane'].map(m => ({
      t: T[m].label + ': ' + F.usd(T[m].cost) + ', about ' + T[m].hours + ' h' + (m === 'car' ? ' (the road may bring surprises)' : m === 'plane' ? ' (you may meet a businessman)' : ''),
      off: cash() < T[m].cost ? 'The ' + m + ' costs ' + F.usd(T[m].cost) + ' and you have ' + F.usd(cash()) : '',
      f: () => { if (!pay(T[m].cost)) return; S.hrs = T[m].hours; say(S, 'me', 'I will go ' + TITLES[m] + '.'); if (m === 'bus') arrive(S, 'The bus is slow but cheap. You arrive in ' + W.city(dest).short + '.'); else if (m === 'car') { say(S, 'm', 'You hit the road...'); roadEvent(S); } else { say(S, 'm', 'You board the flight...'); offer(S); } }
    })).concat([{ t: 'Not now', k: 'x', f: () => close() }]);
    render(S);
  };
})(window.BW);
