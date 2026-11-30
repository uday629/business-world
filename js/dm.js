/* Business World - FaceBiz Messages: write to anyone, replies depend on net worth, the message itself and hidden honesty.
   Rules: anyone can be written to. People worth at least 1/3 of you and up to 3x you answer normally. People worth less than 1/3 of you never answer.
   Richer people answer only when the message shows them a real benefit (the bar rises with the gap).
   People worth less than 1/3 of you do not answer. Partnership needs CONFIG.partnershipLevel levels passed.
   Offers that reach you can be real or scams. Their signs are always true; some details are only noise. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, C = BW.CONFIG, S = () => BW.save.d, W = () => BW.live.W();
  const dm = BW.dm = {};
  const st = () => S().dm || (S().dm = { th: {}, last: {}, q: [], deals: [], role: {}, next: 0, unread: 0 });
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const nwNow = () => Math.max(100, BW.bank.netWorth());
  const big = v => v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + ' trillion' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + ' billion' : v >= 1e6 ? '$' + (v / 1e6).toFixed(1) + ' million' : F.usd(Math.round(v));

  /* ---------- people ---------- */
  const isPw = id => !!(BW.power && BW.power.has(id));
  const isStranger = id => id[0] === 'x';
  const isSide = id => /^s\d+$/.test(id);
  const sideOf = id => BW.people && BW.people.get(id);
  const cname = id => isPw(id) ? BW.power.name(id) : isSide(id) ? (sideOf(id) ? sideOf(id).name : 'Former member') : isStranger(id) ? BW.CROWD[+id.slice(1)].name : (BW.CHARS[id].name || BW.CROWD[BW.CHARS[id].crowd - 1].name);
  const ctitle = id => isPw(id) ? BW.power.title(id) : isSide(id) ? (sideOf(id) ? sideOf(id).role : 'Left FaceBiz') : isStranger(id) ? BW.CROWD[+id.slice(1)].role : BW.CHARS[id].title;
  /* ordinary people get a stable, role-based net worth so the same rules apply to everyone */
  const hashN = str => { let x = 2166136261; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
  function crowdWorth(i) {
    const c = BW.CROWD[i], u = hashN(c.name + c.role), role = c.role.toLowerCase();
    const band = /venture investor|old money|retired investor|factory owner|economist|stock broker/.test(role) ? [3e6, 6e7] : /owner|agent|landlady|contractor|lawyer|consultant|accountant|advisor|manager|lender|motel|host|supplier|importer|planner|engineer|developer|inspector|broker|journalist|analyst/.test(role) ? [8e4, 2.5e6] : [4e3, 9e4];
    return Math.round(band[0] * Math.pow(band[1] / band[0], u));
  }
  dm.crowdWorth = crowdWorth;
  const worth = id => isPw(id) ? 0 : isSide(id) ? (sideOf(id) ? sideOf(id).worth : 0) : isStranger(id) ? crowdWorth(+id.slice(1)) : (BW.live.worth(id) || BW.CHARS[id].worth || 0);
  const isGuide = id => !isPw(id) && !isStranger(id) && !isSide(id) && BW.CHARS[id].align === 'guide';
  const face = (id, s) => isPw(id) ? BW.power.avatar(id, s) : isSide(id) ? BW.people.avatar(sideOf(id), s) : BW.avatar(cname(id), s);
  const profileOf = id => isPw(id) ? { type: 'pw', id: id } : isSide(id) ? { type: 'side', id: id } : isStranger(id) ? { type: 'person', id: +id.slice(1) } : { type: 'char', id: id };
  dm.sideIds = () => (BW.people ? BW.people.list().map(p => p.id) : []);
  const honestOf = id => { const r = BW.story && BW.story.roles(); if (r && r[id] !== undefined) return !!r[id]; const s = st(); if (s.role[id] === undefined) s.role[id] = Math.random() < .7 ? 1 : 0; return !!s.role[id]; };
  dm.contacts = () => (BW.power ? BW.power.contacts() : []).concat(Object.keys(BW.CHARS).filter(k => BW.CHARS[k].name || BW.CHARS[k].crowd).concat(BW.CROWD.map((c, i) => c.char ? null : 'x' + i).filter(Boolean)));
  dm.tier = id => {
    if (isPw(id)) return [BW.power.kind(id) === 'law' ? 'Attorney: fees apply' : BW.power.kind(id) === 'judge' ? 'Neutral: facts only' : BW.power.kind(id) === 'polit' || BW.power.kind(id) === 'pres' ? 'Public official' : BW.power.kind(id) === 'pol' ? 'Police' : 'News reporter', ''];
    if (isGuide(id)) return ['Online now', 'g'];
    const r = worth(id) / nwNow();
    if (r < 1 / 3) return ['Seldom replies to strangers', ''];
    if (r > 3) return ['Out of your league: needs a strong offer', 'r'];
    return ['Peer: will answer', 'g'];
  };

  /* ---------- scoring a message ---------- */
  const BEN = /\b(profit|earn|earns|return|revenue|margin|save|saving|savings|growth|grow|roi|gain|benefit|commission|share|split|upside|income|win|cheaper|faster)\b/gi;
  const SCAM = /\b(guarantee|guaranteed|risk[- ]?free|double your|gift card|wire me|send me|secret|act now|no questions)\b/i;
  const POL = /\b(please|thank|thanks|appreciate|respect|regards)\b/i;
  function score(text, intent, id) {
    const c = BW.CHARS[id], words = text.trim().split(/\s+/).filter(Boolean).length; let s = 0;
    if (words >= 10) s += 1; if (words >= 25) s += 1; if (words >= 50) s += .5;
    if (/[$%]|\d/.test(text)) s += 1;
    const ben = (text.match(BEN) || []).length; s += Math.min(3, ben * .75);
    if (/\byou(r)?\b/i.test(text) && ben > 0) s += 1;
    const al = c && c.align, fit = al === 'greedy' ? /deal|offer|partner/ : al === 'mixed' ? /coop|deal|offer/ : /advice|coop/;
    if (fit.test(intent)) s += 1;
    if (POL.test(text)) s += .5;
    if (SCAM.test(text)) s -= 3;
    if (c && c.title && c.title.toLowerCase().split(/\W+/).some(w => w.length > 4 && text.toLowerCase().indexOf(w) >= 0)) s += 1;
    const last = st().last[id]; if (last != null && W().h - last < 6) s -= 3;
    return s;
  }
  const bar = (r) => r > 3 ? Math.min(7.5, 3 + Math.log10(r) * .8) : 2;

  /* ---------- advice (real, short, practical) ---------- */
  const ADV = [
    [/cash|runway|burn/, ['Cash is oxygen. Know how many weeks you can pay every bill with no new sales, and never let that number fall under eight.', 'Profit on paper is not cash. A customer who pays in 60 days is a loan from you.']],
    [/price|pricing|margin/, ['Price from value and cost, not from fear. If your margin is under 30 percent, one bad month ends you.', 'Test a price 10 percent higher before you cut. Most owners cut too early.']],
    [/hire|team|staff|employee/, ['Hire slowly and fire fast. Write the job as a result, not a list of tasks, and pay a little above average for the people who matter.', 'Before you hire, document the job yourself. If you cannot explain it, nobody can do it.']],
    [/loan|debt|bank|borrow/, ['Borrow for things that pay for themselves, never for losses. Read the prepayment and fee clauses first.', 'Keep your bank relationship warm before you need it. A lender helps most the borrower who never missed a payment.']],
    [/invest|stock|share|market/, ['Never invest money you need within three years. Buy businesses you understand, at prices below what they earn.', 'If the price needs a crowd to rise, it is a trap. Diversify, and test small first.']],
    [/contract|legal|clause|agreement/, ['Read every clause, and have a lawyer read the ones about control, exclusivity and penalties. Rush is a warning sign.', 'Put every promise in writing. Good partners are happy to.']],
    [/ads|marketing|customer|sales/, ['Track cost per customer and what a customer is worth over time. Spend more where the second number is bigger.', 'Real reviews and repeat buyers are the cheapest growth you will ever buy.']],
    [/supplier|inventory|stock room|product/, ['Test a new supplier with a small paid order and a written spec. Keep a second supplier warm.', 'Inventory is cash sitting on a shelf. Order what sells, not what looks cheap.']]
  ];
  const ADV_GENERIC = ['Do one thing well, measure it weekly, and fix the weakest number first.', 'Most failures come from running out of cash, not from a bad idea. Protect your runway.', 'Talk to ten customers before you spend a dollar. They will tell you what to build.'];
  function advice(id, text) {
    const hit = ADV.find(a => a[0].test(text.toLowerCase())), line = pick(hit ? hit[1] : ADV_GENERIC), al = BW.CHARS[id].align;
    return al === 'guide' ? 'Here is how I think about it. ' + line : al === 'greedy' ? 'Free advice has a price, but I will give you this one. ' + line : 'My experience: ' + line;
  }

  /* ---------- thread helpers ---------- */
  const thread = id => st().th[id] || (st().th[id] = []);
  function add(id, m) { m.t = W().h; thread(id).push(m); BW.save.commit(); }
  function incoming(id, m) {
    add(id, m); st().unread++; BW.save.commit();
    if (!(ui.current() === 'feed' && dm.open)) ui.toast('New message from ' + cname(id), 'good');
    if (dm.refresh) dm.refresh();
  }
  dm.deliver = (id, m) => incoming(id, m);
  /* WikiBiz articles linked from messages after a scam or a failed deal: scam -> Madoff guide, lev -> LTCM guide */
  dm.KB = { scam: { type: 'guide', id: 'madoffx', t: 'Madoff: when the returns are too smooth' }, lev: { type: 'guide', id: 'ltcmx', t: 'LTCM: genius plus leverage' } };
  let kbAt = -999;
  dm.teach = (text, which) => { const hr = BW.live && BW.live.W && BW.live.W() ? BW.live.W().h : 0; if (hr - kbAt < 24) return; kbAt = hr; incoming('mia', { sys: 1, kb: dm.KB[which || 'scam'], text: 'Mia: ' + text }); };
  dm.add = (id, m) => add(id, m); dm.worth = worth; dm.nwNow = nwNow;
  const queue = (id, m, delay) => { st().q.push({ due: W().h + delay, id: id, m: m }); BW.save.commit(); };

  /* ---------- offers: a real one and a scam show different signs; noise is neutral ---------- */
  const NOISE = ['He signs his messages with a smiley.', 'The message arrived early in the morning.', 'The profile picture looks professional.', 'The message is polite.'];
  function terms(id, amt, partner) {
    const g = honestOf(id), ret = g ? +rnd(.06, .2).toFixed(2) : +rnd(.35, .8).toFixed(2), days = partner ? Math.round(rnd(40, 60)) : Math.round(rnd(10, 30));
    return { amt: amt, ret: partner && g ? +rnd(.2, .35).toFixed(2) : ret, days: days, honest: g, partner: !!partner };
  }
  const GREEN = ['I will send a one-page written agreement first.', 'You are welcome to call two people I have worked with before.', 'Take a few days. Have your lawyer read it.', 'I will tell you what I earn from this, so you can judge it.'];
  const RED = ['This only works if you transfer today.', 'There is no need for paperwork between friends.', 'Do not mention this to anyone yet, the window is small.', 'Do not worry about the details. Trust me.'];
  function offerText(id, d) {
    const g = d.honest, signs = (g ? GREEN : RED).slice().sort(() => Math.random() - .5).slice(0, 2).concat(pick(NOISE)).sort(() => Math.random() - .5);
    return 'Hello, ' + cname(id) + ' here. ' + (d.partner ? 'I would like a longer partnership: ' : 'I have a short opportunity, ' + pick(BW.MORE.flavors) + ': ') + 'you put in ' + F.usd(d.amt) + ', and I return ' + F.usd(Math.round(d.amt * (1 + d.ret))) + ' (' + Math.round(d.ret * 100) + '% on top) in ' + d.days + ' days. ' + signs.join(' ');
  }
  const SCAMS = (BW.MORE ? BW.MORE.scams : []).concat([
    a => 'URGENT. Wire me ' + F.usd(a) + ' today and I will send back ' + F.usd(a * 2) + ' tomorrow. Guaranteed, risk free. Do not tell anyone.',
    a => 'Congratulations! You were selected for an exclusive investment. Buy gift cards worth ' + F.usd(a) + ' and send me the codes. Act now, the offer ends tonight.',
    a => 'I am a lawyer handling a large inheritance. To release it I need a processing fee of ' + F.usd(a) + ' from you first. You will receive ten times this. No questions please.'
  ]);

  /* Uday answers with clues and questions, never with the solution. The player has to connect the dots. */
  const HINTS = [
    [/cash|runway|burn|bills|broke|money (is )?(run|gone)|bankrupt/, ['Imagine no customer pays you for a month. Which bill arrives first, and how many weeks could you carry it? Look at which number on your screen answers that.', 'Profit and cash are cousins, not twins. Where in your last run did money leave before the sale arrived?', 'What did the lesson say about why healthy businesses still close? Read your own balance with that sentence in mind.']],
    [/price|pricing|margin|profit|discount|cheap|expensive/, ['If you moved your price one step each way, who would you lose and who would you keep? Which of those two groups pays your rent?', 'Take one unit. List every cost it touches, then ask what is left. Is that the number you were thinking about?', 'Two owners sell the same thing. One raises the price, one cuts it. What would you want to know about their customers before you copy either?']],
    [/customer|sales|ads|advert|market|lead|client|promot|brand|follow/, ['What does one customer cost you to win, and what do they bring back over time? Which of the two is bigger, and what does that say about where to spend the next hour?', 'Who already knows you and has not heard from you this week? Free attention is the first place to look.', 'Think of the last purchase you made. What nearly stopped you? Your customers have the same doubt.']],
    [/hire|team|staff|employee|worker|boss|fire/, ['Before adding a person, ask what result they must produce and by when. If you cannot say it in one sentence, what does that tell you about the job?', 'A new hire costs money before they earn it. How many weeks of that cost can your cash carry?', 'Which tasks do only you do? Write the first three steps of one of them as if a stranger had to do it tomorrow.']],
    [/loan|debt|bank|borrow|interest|credit|mortgage|rate/, ['A loan is a promise about the future. What has to be true in month six for the payment to feel small? Is that something you control?', 'Compare two worlds: one where sales rise, one where they fall. In which world does the payment hurt, and are you ready for it?', 'Fixed or changing, short or long: which part of the loan would you read twice before signing?']],
    [/supplier|inventory|stock|product|factory|machine|quality|production|ship|warehouse/, ['Shelves full of goods are cash you cannot spend. What sells this week, and what only feels safe to hold?', 'If your best supplier vanished tomorrow, which part of your week would break first? Who could cover it?', 'Cheapest on paper, or cheapest after returns and delays? Which line of your costs hides the answer?']],
    [/contract|legal|clause|agreement|term sheet|investor|dilut|equity|share/, ['Who controls what after you sign? Read for the words about control, exclusivity and penalties, then ask what happens on the worst day.', 'What does the other person gain if you succeed, and what do they gain if you fail? The two answers often explain the whole offer.', 'If a friend sent you this, which sentence would you ask them to explain out loud?']],
    [/invest|market|bubble|crash|portfolio|trade|gold|bond/, ['Which part of your plan only works if the price keeps rising? Draw what happens if it falls by a third.', 'What do the best businesses you studied have that a hot chart does not? Look at the numbers behind the story.', 'How much of this money could you leave alone for three years without feeling sick?']],
    [/property|rent|tenant|vacan|landlord|real estate|house|apartment/, ['After the mortgage, tax, repairs and empty months, what is left each month? Which of those costs did the seller not mention?', 'One reserve fund or none: what does the lesson on surprises say about the month the roof leaks?', 'Is the rent rising because the place is improving, or only because the market is hot? How would you tell?']],
    [/negotiat|deal|offer|partner|rocket|buyer|sell my|sale/, ['What does the other side fear losing? Offer something that removes that fear before you ask for anything.', 'Who else could say yes to you? What happens to your power in the room if the answer is nobody?', 'Which number would you walk away at? Write it down before the conversation, not during.']],
    [/scam|trust|fake|too good|guarantee|suspicious|fraud/, ['Real offers survive questions. Which parts of this one get nervous when you ask for time and paperwork?', 'Who gains if you hurry? Notice what the message asks you to skip.', 'What can you check about the sender without asking the sender?']],
    [/lose|lost|fail|failed|quit|give up|sad|tired|stress/, ['Every failed run left a number behind. Which one surprised you most, and what would you have to believe for it to make sense?', 'The people in the stories you read were not different from you on the day it went wrong. What did they do next that you could do this week?', 'Pick the smallest piece of the problem you can fix today. What is it?']],
    [/exam|test|lesson|question|pass|marks|study/, ['Open the part of the lesson you skimmed. Which sentence would you underline if you had to teach it to a friend?', 'Wrong answers are maps. For the last question you missed, what did you assume that the lesson did not say?', 'Say each key idea out loud in your own words. Where does your voice stop?']],
    [/level|goal|win|beat|stuck|how do i|what should i|help|advice|idea|plan|strategy/, ['Say what you tried, what you expected and what happened. The gap between those two is where the answer sits.', 'Which setting did you leave on its default because it felt safe? What would change if you moved it once?', 'What is the one number the goal depends on most? Does your weekly routine touch it?']],
    [/tax|valuation|worth|value my|exit/, ['A buyer pays for what will happen, not for what happened. What in your business would still run if you were away for a month?', 'What would make two businesses with the same profit worth very different prices?']]
  ];
  const HELLO = ['Hello. A number, a decision or a person: which one is on your mind?', 'Good to hear from you. What are you looking at right now?'];
  function udayHint(text) {
    const t = text.toLowerCase().trim();
    if (t.length < 8 && /^(hi|hey|hello|yo|hii|hola|sup)\b/.test(t)) return pick(HELLO);
    const hit = HINTS.find(x => x[0].test(t));
    if (hit) return pick(hit[1]);
    const lv = BW.LEVELS[Math.min(BW.LEVELS.length, BW.game.passedCount() + 1) - 1], idea = lv && lv.learn ? pick(lv.learn) : 'the idea you studied last';
    return pick(['Tell me what you tried and what happened. Meanwhile ask yourself: have you used "' + idea + '" yet, or only read about it?', 'I need more to go on. Which number surprised you, and what did you do right after seeing it?']);
  }

  /* ---------- sending ---------- */
  dm.INTENTS = [['deal', 'Business deal'], ['advice', 'Ask for advice'], ['coop', 'Cooperate'], ['offer', 'Make an offer'], ['partner', 'Partnership']];
  const CHAT = ['Hello. What can I do for you?', 'Hi. Tell me what you have in mind.', 'Thanks for writing. What is this about?'];
  dm.send = function (id, intent, text) {
    text = (text || '').trim();
    if (!text) return ui.toast('Type something first.', 'bad');
    if (intent === 'partner' && BW.game.gateCount() < C.partnershipLevel) return ui.toast('Partnerships open after Level ' + C.partnershipLevel + '.', 'bad');
    if (isPw(id)) { add(id, { me: 1, text: text, intent: intent }); st().last[id] = W().h; return BW.power.reply(id, intent, text); }
    const sc = score(text, intent, id), s = st();
    /* replies arrive in a few real seconds (the world clock runs in real hours, so game-hour delays felt like no reply) */
    if (isSide(id)) BW.people.touch(id);
    const queue = (rid, m, d) => { if (BW.people && !m.sys && !m.card && (isSide(rid) || isStranger(rid))) m.text = BW.people.voice(rid, m.text); else if (BW.people && m.card && (isSide(rid) || isStranger(rid))) m.text = BW.people.voice(rid, m.text); setTimeout(() => { if (isSide(rid) && !sideOf(rid)) return; incoming(rid, m); }, 1200 + Math.random() * 2300 + Math.min(3500, (d || 0) * 250)); };
    add(id, { me: 1, text: text, intent: intent });
    s.last[id] = W().h;
    const delay = Math.round(rnd(1, 6));
    if (id === 'uday') return queue(id, { text: udayHint(text) }, delay);
    if (isGuide(id)) return queue(id, { text: /deal|offer|partner/.test(intent) ? 'I am an analyst, not an investor. Ask me how to read the numbers, or find a peer who can put money in.' : advice(id, text) }, delay);
    const r = worth(id) / nwNow();
    /* people worth less than a third of you do not answer at all */
    if (r < 1 / 3) { queue(id, { sys: 1, text: 'Seen. No reply.' }, delay + 5); return; }
    const need = bar(r), words = text.split(/\s+/).filter(Boolean).length;
    if (sc < need) {
      if (r > 3 && sc < need - 2) { queue(id, { sys: 1, text: 'Seen. No reply.' }, delay + 6); return; }
      if (words < 4) return queue(id, { text: pick(CHAT) }, delay);
      return queue(id, { text: r > 3 ? pick(['Interesting, but show me what I gain. Numbers, not adjectives.', 'I get many messages like this. Make me a clear case for my profit.']) : pick(['Not sure there is something in it for both of us. What is the benefit for me, and how much?', 'Tell me more. What do you want, how much, and what do I get?']) }, delay);
    }
    if (intent === 'advice') return queue(id, { text: advice(id, text) }, delay);
    const m = text.match(/\$\s?([\d,]+(?:\.\d+)?)\s*(k|m)?/i), raw = m ? parseFloat(m[1].replace(/,/g, '')) * (m[2] ? (m[2].toLowerCase() === 'k' ? 1e3 : 1e6) : 1) : 0;
    if (!raw) return queue(id, { text: 'Interesting. How much would you put in, and for how long? Give me a number.' }, delay);
    const amt = Math.max(50, Math.round(Math.min(raw, nwNow() * .5)));
    const d = terms(id, amt, intent === 'partner');
    queue(id, { text: offerText(id, d), card: Object.assign({ kind: 'deal', state: 'open' }, d) }, delay + 2);
  };

  /* ---------- deals ---------- */
  function accept(id, m) {
    const c = m.card, w = BW.bank.w();
    if (w.hand < c.amt) return ui.toast('You need ' + F.usd(c.amt) + ' in hand cash.', 'bad');
    w.hand -= c.amt; c.state = 'accepted'; BW.sfx('coin');
    if (c.kind === 'scam') { add(id, { sys: 1, kb: dm.KB.scam, text: 'You sent ' + F.usd(c.amt) + '. The sender stopped replying. The money is gone.' }); BW.save.commit(); ui.refreshTop(); return dm.refresh && dm.refresh(); }
    st().deals.push({ id: id, amt: c.amt, ret: c.ret, honest: c.honest, due: W().h + c.days * 24, partner: c.partner });
    add(id, { sys: 1, text: 'Deal started. ' + F.usd(c.amt) + ' is with ' + cname(id) + ' until day ' + BW.live.day(W().h + c.days * 24) + '.' });
    ui.refreshTop(); dm.refresh && dm.refresh();
  }
  function verify(id, m) {
    const c = m.card, fee = Math.max(50, Math.round(c.amt * .03)), w = BW.bank.w();
    if (c.verified) return;
    if (w.hand < fee) return ui.toast('A background check costs ' + F.usd(fee) + '.', 'bad');
    w.hand -= fee; c.verified = 1;
    add(id, { sys: 1, text: 'Background check (' + F.usd(fee) + '): ' + (c.honest ? 'a registered business, two clients confirm they were paid on time, no complaints.' : 'no business registration found and several complaints about unpaid returns.') });
    BW.save.commit(); ui.refreshTop(); dm.refresh && dm.refresh();
  }
  function decline(id, m) { m.card.state = 'declined'; BW.save.commit(); dm.refresh && dm.refresh(); }
  function settle(d) {
    const w = BW.bank.w();
    if (d.honest) { BW.rep && BW.rep.add('deal', 2, d.id, 'A deal with ' + cname(d.id) + ' closed well'); const back = Math.round(d.amt * (1 + d.ret)); w.hand += back; BW.sfx('good'); incoming(d.id, { text: 'Paid in full: ' + F.usd(back) + '. A pleasure doing business.', sys: 0 }); ui.toast('Deal with ' + cname(d.id) + ' paid ' + F.usd(back), 'good'); }
    else { BW.sfx('bad'); incoming(d.id, { sys: 1, text: 'The deal ended. ' + cname(d.id) + ' did not pay and stopped replying. You lost ' + F.usd(d.amt) + '.' }); ui.toast('Deal with ' + cname(d.id) + ' failed.', 'bad'); }
    ui.refreshTop();
  }

  /* ---------- messages that find you ---------- */
  const PROMOS = [
    (n, r) => 'Hi, this is ' + n + ', ' + r.toLowerCase() + '. I am starting a small weekly newsletter on local business tips. Want a free first issue?',
    (n, r) => 'Hello! ' + n + ' here. I offer a 15 percent discount for new customers this month. Tell me what you need and I will send a price.',
    (n, r) => 'Quick question from ' + n + ': are you looking for a reliable ' + r.toLowerCase() + ' for your business? I can start next week.',
    (n, r) => 'Good morning. I help owners cut costs by about 10 percent with a one-hour review. First call is free. Interested? - ' + n,
    (n, r) => 'Hi, ' + n + ' again. I am hosting a small meetup for local owners on Friday. Free entry, coffee included. Join us?',
    (n, r) => 'Hello from ' + n + '. Would your business like to try my service for one month, no contract? I would love your feedback.',
    (n, r) => 'Hi! Our team has a new bundle: three services for the price of two until the end of the week. Let me know if you want details. - ' + n,
    (n, r) => 'This is ' + n + '. I saw your business and think we could refer customers to each other. Open to a short chat?'
  ];
  function inbound() {
    const nw = nwNow(), s = st(), roll = Math.random();
    const peers = dm.contacts().filter(k => { if (isGuide(k)) return false; const r = worth(k) / nw; return r >= 1 / 3 && r <= 3; });
    const amt = Math.max(100, Math.round(Math.min(nw * rnd(.04, .15), 2e6) / 50) * 50);
    if (roll < .45 && peers.length) { const id = pick(peers), d = terms(id, amt, BW.game.gateCount() >= C.partnershipLevel && Math.random() < .3); return incoming(id, { text: offerText(id, d), card: Object.assign({ kind: 'deal', state: 'open' }, d) }); }
    if (roll < .75) { const sid = 'x' + Math.floor(Math.random() * BW.CROWD.length); return incoming(sid, { text: pick(SCAMS)(amt) + ' ' + pick(NOISE.concat(BW.MORE.scamNoise)), card: { kind: 'scam', amt: amt, honest: false, state: 'open' } }); }
    if (roll < .9) { const sids = dm.sideIds(), sid = sids.length && Math.random() < .5 ? pick(sids) : 'x' + Math.floor(Math.random() * BW.CROWD.length); return incoming(sid, { text: pick(PROMOS)(cname(sid), ctitle(sid)), promo: 1 }); }
    incoming('mia', { text: advice('mia', pick(['cash', 'price', 'hire', 'loan', 'contract', 'ads', 'supplier'])) });
  }
  dm.tick = function () {
    const s = st(), hr = W().h;
    s.q = s.q.filter(q => { if (q.due > hr) return true; incoming(q.id, q.m); return false; });
    s.deals = s.deals.filter(d => { if (d.due > hr) return true; settle(d); return false; });
    if (BW.game.gateCount() >= 1 && hr >= s.next) { if (s.next) inbound(); s.next = hr + Math.round(rnd(16, 46)); }
    BW.save.commit();
  };
  const startLive = BW.live.start;
  BW.live.start = function () { const r = startLive.apply(this, arguments); if (!dm.hooked) { dm.hooked = 1; BW.live.on(() => dm.tick()); } return r; };

  /* ---------- screen ---------- */
  function render(box) {
    let cur = (box.dmTo && (dm.contacts().indexOf(box.dmTo) >= 0 || dm.sideIds().indexOf(box.dmTo) >= 0 || st().th[box.dmTo])) ? box.dmTo : null, draft = '', intent = 'deal', q = '';
    const list = h('div', { class: 'dm-list' }), pane = h('div', { class: 'dm-pane' });
    dm.open = true; st().unread = 0; BW.save.commit();
    function row(id) {
      const th = thread(id), last = th[th.length - 1], t = dm.tier(id);
      return h('button', { class: 'dm-row' + (cur === id ? ' on' : ''), type: 'button', onclick: () => { cur = id; draw(); } }, face(id, 38),
        h('div', { class: 'grow', style: { minWidth: 0 } }, h('b', { text: cname(id) }), h('div', { class: 'muted small dm-snip', text: last ? (last.me ? 'You: ' : '') + last.text : t[0] })));
    }
    function bubble(id, m) {
      if (m.sys && m.kb) return h('div', { class: 'dm-sys' }, m.text, h('div', { style: { marginTop: '6px' } }, ui.btn('Read in WikiBiz: ' + m.kb.t, () => ui.go('wiki', { type: m.kb.type, id: m.kb.id }), 'sm', 'book')));
      if (m.sys) return h('div', { class: 'dm-sys', text: m.text });
      const c = m.card, wrap = h('div', { class: 'dm-b' + (m.me ? ' me' : '') }, h('div', { text: m.text }));
      if (c && BW.powerUI && BW.powerUI.cardKinds.indexOf(c.kind) >= 0) { BW.powerUI.card(wrap, id, m); return wrap; }
      if (c) {
        const done = c.state !== 'open';
        wrap.appendChild(h('div', { class: 'row wrap', style: { marginTop: '8px' } },
          done ? h('span', { class: 'pill ' + (c.state === 'accepted' ? 'g' : ''), text: c.state === 'accepted' ? 'Accepted' : 'Declined' }) : [
            ui.btn('Accept', () => accept(id, m), 'sm primary'),
            c.verified ? h('span', { class: 'pill y', text: 'Checked' }) : ui.btn('Check them first (' + F.usd(Math.max(50, Math.round(c.amt * .03))) + ')', () => verify(id, m), 'sm'),
            ui.btn('Decline', () => decline(id, m), 'sm ghost')]));
      }
      return wrap;
    }
    function draw() {
      if (cur && isSide(cur) && !sideOf(cur)) cur = null;
      list.textContent = ''; pane.textContent = '';
      const base = dm.contacts().filter(k => !isStranger(k)), threads = Object.keys(st().th).filter(k => !isSide(k) || sideOf(k));
      const all = Array.from(new Set(q ? base.concat(threads, dm.contacts(), dm.sideIds()) : base.concat(threads)));
      const ids = all.filter(k => !q || cname(k).toLowerCase().indexOf(q) >= 0 || ctitle(k).toLowerCase().indexOf(q) >= 0).sort((a, b) => ((thread(b).slice(-1)[0] || {}).t || -1) - ((thread(a).slice(-1)[0] || {}).t || -1));
      BW.put(list, h('input', { class: 'input', type: 'text', placeholder: 'Search people', value: q, oninput: e => { q = e.target.value.toLowerCase(); draw(); } }), ids.map(row));
      if (!cur) { BW.put(pane, h('div', { class: 'empty' }, ui.pic('megaphone', 56), h('h3', { text: 'Pick someone and write to them' }), h('p', { class: 'muted', text: 'Write to anyone. People with a net worth close to yours answer. Much richer people answer only if the message shows them a real gain. Much smaller ones may not answer at all.' }))); return; }
      const id = cur, t = dm.tier(id), w = worth(id), th = thread(id);
      const body = h('div', { class: 'dm-body' }, th.length ? th.map(m => bubble(id, m)) : h('p', { class: 'muted', text: 'No messages yet.' }));
      const area = h('textarea', { class: 'input dm-t', maxlength: 600, placeholder: 'Say what you want and what they gain. Use numbers.', oninput: e => { draft = e.target.value; } }); area.value = draft;
      const chips = h('div', { class: 'row wrap' }, dm.INTENTS.map(i => { const lock = i[0] === 'partner' && BW.game.gateCount() < C.partnershipLevel; return h('button', { class: 'seg-b' + (intent === i[0] ? ' on' : ''), type: 'button', title: lock ? 'Opens after Level ' + C.partnershipLevel : '', style: lock ? { opacity: .5 } : null, text: i[1] + (lock ? ' (Lv ' + C.partnershipLevel + ')' : ''), onclick: () => { intent = i[0]; draw(); } }); }));
      BW.put(pane, h('div', { class: 'dm-head' }, face(id, 48), h('div', { class: 'grow' }, h('a', { class: 'bg-link', style: { fontWeight: 800, fontSize: '16px' }, title: 'See public profile', text: cname(id), onclick: () => ui.go('bugle', profileOf(id)) }), h('div', { class: 'muted small', text: ctitle(id) + (w && !isGuide(id) ? ' / net worth about ' + big(w) : '') + (isSide(id) && sideOf(id) ? ' / leaves FaceBiz in ' + BW.people.left(sideOf(id)) : '') })), ui.btn('Profile', () => ui.go('bugle', profileOf(id)), 'sm ghost'), h('span', { class: 'pill ' + t[1], text: t[0] })),
        body, chips, area, h('div', { class: 'row end' }, ui.btn('Send', () => { dm.send(id, intent, area.value); draft = ''; draw(); }, 'primary')));
      body.scrollTop = body.scrollHeight;
    }
    dm.refresh = () => { if (dm.open && box.isConnected) { const keep = draft; draw(); draft = keep; } };
    draw();
    BW.put(box, h('div', { class: 'dm' }, list, pane));
    return () => { dm.open = false; dm.refresh = null; };
  }

  /* FaceBiz gets two tabs: the live feed and Messages */
  const base = BW.views.feed.render;
  BW.views.feed.render = function (root, arg) {
    let mode = (arg && arg.tab) || 'feed', cleanup = null;
    const box = h('div'); if (arg && arg.to) box.dmTo = arg.to;
    const tabs = h('div', { class: 'row', style: { marginBottom: '12px' } });
    function show(m) {
      mode = m; if (cleanup) { cleanup(); cleanup = null; }
      box.textContent = ''; tabs.textContent = '';
      BW.put(tabs, [['feed', 'Feed'], ['msg', 'Messages' + (st().unread ? ' (' + st().unread + ')' : '')], ['people', 'People']].map(x => h('button', { class: 'seg-b' + (mode === x[0] ? ' on' : ''), type: 'button', text: x[1], onclick: () => show(x[0]) })));
      cleanup = m === 'feed' ? base(box) : m === 'people' ? BW.social.people(box) : render(box);
    }
    BW.put(root, tabs, box); show(mode);
    return () => { if (cleanup) cleanup(); };
  };
})(window.BW);
