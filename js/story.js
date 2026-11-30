/* Business World - the story layer: 4 acts, 4 villains, Rocket Faller as the rival, one real-world business problem per level.
   Hooks: game.begin -> story.onBegin(levelId) shows an act opening; PH.pass -> story.onPass(levelId) shows the problem card, then the act finale. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, uday = BW.uday, C = BW.CONFIG, S = () => BW.save.d, sc = BW.scenes, F = BW.fmt;
  const st = () => S().story || (S().story = { seen: {}, done: {}, integ: 0 });

  /* ---------- cast: four villains. Rocket Faller is greedy and a hard bargainer, but he keeps his word. ---------- */
  const V = (id, o) => (BW.CHARS[id] = Object.assign({ debt: 0, align: 'villain', worth: 0 }, o));
  V('dex_marlow', { worth: 300000, name: 'Dex Marlow', crowd: 40, title: 'Fake supplier and review seller', city: 'calder', traits: ['Too-good-to-be-true deals', 'Copies your store', 'Fake reviews'], quote: 'Customers are lazy. They only read the stars.',
    public: 'Dex Marlow calls himself a wholesale supplier. His website is clean, his reviews are perfect and his prices are half of everyone else\'s.', hidden: 'The warehouse does not exist. The reviews are paid for. He disappears with the deposit and opens again under a new name.' });
  V('vince_harlan', { worth: 40000000, name: 'Vince Harlan', crowd: 46, title: 'Angel investor with a long contract', city: 'windy', traits: ['Smiles first', 'Standard terms', 'Wants control'], quote: 'It is all standard paperwork. Just sign here.',
    public: 'Vince Harlan funds young companies and shakes every hand twice. He always has the paperwork ready.', hidden: 'His contracts hide takeover rights that switch on when a founder borrows too much or misses a target.' });
  V('gordon_vale', { worth: 300000000, name: 'Gordon Vale', crowd: 39, title: 'Developer with friends at the bank', city: 'ridge', traits: ['Inflated appraisals', 'Hides defects', 'Rescue loans at a price'], quote: 'Ask me anything. I always have an answer.',
    public: 'Gordon Vale owns buildings in four states and knows every banker by first name.', hidden: 'He sells buildings with hidden damage, arranges friendly appraisals, and offers rescue loans with terms that let him take your property.' });
  V('selene_voss', { worth: 200000000, name: 'Selene Voss', crowd: 50, title: 'Star trader and market mover', city: 'arden', traits: ['Pump and dump', 'Insider whispers', 'Sells to her own followers'], quote: 'I do not give tips. I give opportunities.',
    public: 'Selene Voss has a million followers and a chart for every mood. She calls her posts opportunities.', hidden: 'She buys a small stock cheaply, tells her followers it will triple, and sells to them as the price rises.' });
  const R = BW.CHARS.rocket_faller;
  R.traits = ['Ambitious', 'Hard bargainer', 'Keeps his word', 'Never forgets a favour'];
  R.quote = 'I am greedy, not dishonest. Cheats ruin the market I sell in.';
  if (R.behave) { R.behave.aggression = .6; R.behave.honesty = .6; }

  /* ---------- the four acts ---------- */
  const A = (who, text, mood) => [who, text, mood];
  /* Uday's past, told one piece at a time at the end of each act */
  const SECRET = {
    1: [A('uday', 'You once asked how I know all this. I built a company called Brightline. It was good. I lost it. I will tell you the rest when you are ready.', 'sad')],
    2: [A('uday', 'My partner at Brightline was Owen Pryce, my closest friend. He signed a loan in my name without telling me. I never read the clause. That is why I keep telling you to read every one.', 'sad')],
    3: [A('uday', 'When Brightline collapsed, a man bought my debt. Rocket Faller. He could have taken everything. Instead he gave me ten years to repay at a fair rate and said: I do not destroy people who pay.', 'thinking')],
    4: [A('uday', 'I finished repaying him last spring. He never mentioned it. So I ask you one favour. When you sit across from him, do not try to destroy him. Make him want you as a partner.', 'advice')]
  };

  const ACTS = [
    { id: 1, from: 1, to: 4, bg: 'act_01', name: 'Survive', sub: 'Levels 1 to 4. Sell, spend carefully, spot the trap.', villain: 'dex_marlow',
      intro: [
        A('narr', 'Boise, Idaho. A laptop, $0, and one rule: nothing is given to you.'),
        A('uday', 'Before we start, remember this. Business problems do not choose their victims. A student, a nurse, a driver, a retiree: every founder meets the same ones. Cash runs short. Someone lies. A plan breaks.', 'advice'),
        A('uday', 'You will meet them here, safely, so you can recognise them in real life. Act 1 is survival: learn to sell, spend carefully, and spot a trap before it costs you.', 'advice'),
        A('dex_marlow', 'Hi there. Dex Marlow. I supply half the stores on the internet. Cheap, fast, no questions asked.', 'happy'),
        A('uday', 'Be careful with anyone who promises easy money. Dex works the edges of every online store.', 'concerned'),
        A('rocket_faller', 'Welcome. Everyone starts small. Not everyone stays honest. Do both well and I might notice you.', 'ambitious')],
      endGood: i => [
        A('narr', 'Your store is steady. Dex messages again.'),
        A('dex_marlow', 'Told you my prices were real. I am only a cheap supplier with thin margins. Want to compare notes?', 'happy'),
        A('uday', 'Not every cheap offer is a scam, and not every friendly face is safe. People are not labels. Judge actions and evidence.', 'thinking'),
        A('rocket_faller', 'I read about your store. Small, steady, keeps its promises. That is rarer than profit. One day I will want to buy something like it. Not today.', 'ambitious'),
        A('uday', 'Act 2 is about people: hiring, contracts and investors. Watch what they do, not what they say.', 'thinking')],
      end: i => [
        A('narr', 'Your store now runs on systems, not luck. Then a message arrives.'),
        A('dex_marlow', 'Nice store. I copied it last night. Mine is cheaper and my reviews are better. Customers are lazy. They will never know.', 'happy'),
        i >= 0 ? A('uday', 'You kept your reviews real and your promises kept. That is why customers trust you, and why his copy will not last.', 'happy')
          : A('uday', 'Some of your choices cut corners. Dex plays the same game with fewer limits. Notice how familiar his tricks feel.', 'concerned'),
        A('narr', 'The platform reviews the copied shop and removes it. The reviews you earned stay. His disappear overnight.'),
        A('rocket_faller', 'I read about your store. Small, steady, keeps its promises. That is rarer than profit. One day I will want to buy something like it. Not today.', 'ambitious'),
        A('uday', 'Act 2 is about people: hiring, contracts and investors. The next villain smiles first and holds the pen.', 'thinking')] },
    { id: 2, from: 5, to: 10, bg: 'act_02', name: 'Build', sub: 'Levels 5 to 10. People, contracts, factories, and your first listing.', villain: 'vince_harlan',
      intro: [
        A('narr', 'Windy City. Your first employees, your first clients, and mistakes that are no longer only yours.'),
        A('uday', 'Most companies fail from people problems more than product problems: clients who pay late, contracts nobody read, partners who want control. All normal. None of it personal.', 'advice'),
        A('mia', 'I will watch the cash flow. And do not sign anything before I read it.', 'ambitious'),
        A('vince_harlan', 'Vince Harlan. I back founders like you. No pressure. The paperwork is standard.', 'happy'),
        A('uday', 'Standard is the word people use right before they hide something.', 'concerned')],
      endGood: i => [
        A('narr', 'Your company is listed. The market opens. Vince calls.'),
        A('vince_harlan', 'Congratulations. Every clause in my paperwork was exactly what I told you. Good founders read it. You did.', 'happy'),
        A('uday', 'Not every smiling investor hides a trap. Some are simply serious about business. You learn the difference only by reading and checking.', 'thinking'),
        A('rocket_faller', 'I came to bid on your company and found Mr Harlan had been fair. I respect that, and I resent it a little. Greed is better when the other side is a crook.', 'ambitious'),
        A('uday', 'Act 3 is property. Land does not move. The people who sell it do.', 'thinking')],
      end: i => [
        A('narr', 'Your company is listed. The market opens. Vince calls.'),
        A('vince_harlan', 'Congratulations. Section 14 says I take over your board if your debt passes the limit. You borrowed to grow. So, congratulations again.', 'happy'),
        A('rocket_faller', 'I have read Section 14, Mr Harlan. I am greedy. I am not a liar in contracts. I will refinance this company at a fair rate, and I will want my interest paid on time.', 'ambitious'),
        i >= 0 ? A('uday', 'You read every clause and told the truth about your numbers. That is why a rival was willing to trust you with a fair loan.', 'happy')
          : A('uday', 'The shortcuts in your numbers gave Vince his opening. Honest books would have given him nothing to use.', 'concerned'),
        A('narr', 'Vince loses the takeover. The market notices who read the contract and who did not.'),
        A('uday', 'Act 3 is property. Land does not move. The people who sell it do.', 'thinking')] },
    { id: 3, from: 11, to: 13, bg: 'act_03', name: 'Rise', sub: 'Levels 11 to 13. Property, tenants, loans and the cycle.', villain: 'gordon_vale',
      intro: [
        A('narr', 'Ridge, Ashton, Gold City. Land, tenants and mortgages.'),
        A('uday', 'Property is slow money. It punishes haste, hidden defects and borrowed courage. And because everyone needs somewhere to live, its problems touch everyone: buyers, renters, families.', 'advice'),
        A('gordon_vale', 'Gordon Vale, developer. I have buildings in four states and friends at every bank. Ask me anything.', 'happy'),
        A('uday', 'He will answer. Check whether the answer is true.', 'concerned'),
        A('rocket_faller', 'Property is my oldest love. Be careful with cheap ones. Cheap is usually somebody else\'s problem.', 'ambitious')],
      endGood: i => [
        A('narr', 'Interest rates jumped. Property values dipped. Your loan came due.'),
        A('gordon_vale', 'I told you to ask me anything. Every answer was true. The rate shock hit me too. Shall we get through it together?', 'happy'),
        A('uday', 'This run, Gordon was honest. Next run he might not be. That is why you always verify.', 'thinking'),
        A('rocket_faller', 'Gordon plays fair? Then he is a rival worth respecting. I would still read his paperwork twice.', 'ambitious'),
        A('uday', 'Act 4 is the market. Prices move faster than truth, and one name sits behind half of the rumours.', 'thinking')],
      end: i => [
        A('narr', 'Interest rates jumped. Property values dipped. Your loan came due. Gordon had a rescue ready.'),
        A('gordon_vale', 'My loan is the only game in town. Everyone knows the building will end up with someone. Might as well be me.', 'happy'),
        A('uday', i >= 0 ? 'You did not need his rescue. You kept your payments clean and your documents honest, so your own bank gave you time.' : 'You were closer to his rescue than you wanted to be. A clean record with your bank is the best protection against men like him.', i >= 0 ? 'happy' : 'concerned'),
        A('rocket_faller', 'I own more buildings than anyone alive and I have never lied about the condition of one. Gordon sold lies. I sell scale.', 'ambitious'),
        A('narr', 'Gordon\'s appraisals are reviewed. His bank licence is suspended pending an investigation.'),
        A('uday', 'Act 4 is the market. Prices move faster than truth, and one name sits behind half of the rumours.', 'thinking')] },
    { id: 4, from: 14, to: 16, bg: 'act_04', name: 'Empire', sub: 'Levels 14 to 16. Investing, panic, and the crash.', villain: 'selene_voss',
      intro: [
        A('narr', 'Arden. Screens, tickers, and ten thousand people sure they know what happens next.'),
        A('uday', 'Markets move on what people believe about the future. Beliefs can be bought, spread and sold. That is where ordinary savers get hurt: retirees, workers, students.', 'advice'),
        A('selene_voss', 'Selene Voss. I do not give tips. I give opportunities. You are welcome.', 'excited'),
        A('uday', 'Opportunity is the word she uses.', 'concerned'),
        A('rocket_faller', 'My money has lasted forty years because I never followed a crowd. Remember that when it feels like everyone is running.', 'ambitious')],
      endGood: i => [
        A('narr', 'The market peaks. Then it breaks.'),
        A('selene_voss', 'I told my followers the risks and I held my own stock to the end. I lost money too. The crash is not about me.', 'sad'),
        A('uday', 'This time Selene was just a loud analyst, not a crook. In another run she might not be. Real traders are rarely sure of anything.', 'thinking'),
        A('rocket_faller', 'Now you know what you are made of. When you reach $300 billion, come to me. We will play six rounds, and I will play fair. That is my word, and it is the only thing I have never sold.', 'ambitious'),
        A('uday', 'You are not the beginner I met in Boise. Go and finish it.', 'celebrate')],
      end: i => [
        A('narr', 'The market peaks. Then it breaks.'),
        A('selene_voss', 'I sold at the top. You are welcome. Your followers were the exit.', 'laughing'),
        i >= 0 ? A('uday', 'You stayed out of her traps and kept your records clean. The crash hurt, but it did not break you.', 'happy')
          : A('uday', 'You were close to her traps more than once. Remember how easy it felt. That is how she works.', 'concerned'),
        A('narr', 'Regulators trace Selene\'s accounts. The market falls, but honest positions survive.'),
        A('rocket_faller', 'Now you know what you are made of. When you reach $300 billion, come to me. We will play six rounds, and I will play fair. That is my word, and it is the only thing I have never sold.', 'ambitious'),
        A('uday', 'You are not the beginner I met in Boise. Go and finish it.', 'celebrate')] }
  ];

  /* ---------- one real business problem per level. ch: [choice, cash change as a share of your worth, honesty, result, lesson, optional [chance, share if it goes wrong, result if it goes wrong]] ---------- */
  const CR = {
    2: { who: 'dex_marlow', title: 'Five-star reviews for sale', text: 'Ads cost more every week. Dex offers 300 verified five-star reviews for a small fee. His message: everybody does it, customers only read the stars.', ch: [
      ['Buy the reviews.', .12, -1, 'Sales jump for a few days.', 'Fake proof borrows from your future.', [.6, -.3, 'The platform detects the fake reviews. Your store is suspended for a week and real customers lose trust.']],
      ['Ask real customers for reviews with a thank-you card.', .03, 1, 'Slower, but every review is real. Your rating climbs and refunds fall.', 'Trust compounds. Real proof lasts.'],
      ['Ignore him and raise your ad quality instead.', .01, 0, 'Your cost per sale drops a little as your ads improve.', 'Fix the cause, not the number.']] },
    3: { who: 'mia', title: 'A huge order with a catch', text: 'A wholesale buyer wants 5,000 units. He pays in 45 days. You must buy the stock now, and you do not have the cash.', ch: [
      ['Take a short loan and accept the order.', .1, 0, 'The buyer pays and you clear the loan with profit left over.', 'Profit is not cash. Know when the money arrives.', [.3, -.18, 'The buyer pays 20 days late. Loan interest eats most of your profit.']],
      ['Ask for a 30 percent deposit first.', .06, 0, 'He agrees. You fund the rest and the order works.', 'Terms are negotiable. Ask before you borrow.'],
      ['Decline politely.', 0, 0, 'You stay safe. The buyer finds someone else.', 'Growth you cannot fund can bankrupt you.']] },
    4: { who: 'uday', title: 'The traffic cliff', text: 'One morning your main ad platform changes its rules. Your traffic falls 40 percent. Almost all of your customers came from that one channel.', ch: [
      ['Build an email list and test a second channel.', .04, 0, 'It takes weeks, but half of your lost sales return by other doors.', 'Never depend on one door. Own your customer list.'],
      ['Cut costs and wait for it to pass.', -.08, 0, 'It does not pass. You lose a month of sales.', 'Hope is not a plan.'],
      ['Pour more money into the same ads.', -.2, 0, 'You pay more per click for fewer customers.', 'Doubling down on a broken channel makes losses bigger.']] },
    5: { who: 'mia', title: 'The client who does not pay', text: 'Your biggest client owes you 60 days of fees and asks for more work first. Your staff expect their salaries on Friday.', ch: [
      ['Send a firm, friendly reminder and pause work until it is paid.', .08, 0, 'The client pays within a week and respects you more.', 'Late payers test who will let them. Set terms and keep them.'],
      ['Keep working to protect the relationship.', -.18, 0, 'The debt grows. You pay salaries from your own pocket.', 'Working for free funds their business with your cash.'],
      ['Threaten them with lawyers immediately.', .02, 0, 'They pay half and leave. You keep the money, lose the client.', 'Start firm and polite. Threats close doors you may still need.']] },
    8: { who: 'uday', title: 'A defect in the first batch', text: 'A batch from your first factory has a defect: it may fail in hot weather. Shipments are packed and retailers are waiting.', ch: [
      ['Recall the batch and tell customers.', -.18, 1, 'The recall hurts. But retailers praise your honesty and orders come back.', 'Reputation is the factory\'s real asset.'],
      ['Ship quietly and hope.', .06, -1, 'Some customers are happy.', 'Quality problems always arrive. Early is cheaper.', [.55, -.45, 'Failures reach the news. Retailers drop your product.']],
      ['Replace on complaint only.', -.06, 0, 'Fewer returns than you feared, but trust takes a small hit.', 'Fix fast, and tell people.']] },
    9: { who: 'mia', title: 'Raw materials up 30 percent', text: 'Your main supplier raises raw material prices 30 percent. Your contracts are fixed for six months. Your margin is about to disappear.', ch: [
      ['Raise prices 10 percent and explain why.', .04, 0, 'Most customers understand. A few leave.', 'Customers accept honest price changes more than hidden ones.'],
      ['Absorb the cost and hope prices fall.', -.12, 0, 'They do not fall. You lose margin for months.', 'Absorbing cost is only a bridge, not a plan.'],
      ['Redesign the product with a cheaper material.', .02, 0, 'Quality holds and margin recovers.', 'Alternative suppliers and designs are your hedge.', [.3, -.05, 'The redesign takes longer than planned and costs extra.']]] },
    10: { who: 'vince_harlan', title: 'Make the numbers look good', text: 'Before your listing, an adviser suggests booking next year\'s sales into this year. Vince says it is a common technique. Nobody will check.', ch: [
      ['Do it. Everyone does.', .15, -1, 'The listing looks great for a few weeks.', 'Numbers that are not real will be found.', [.6, -.4, 'Auditors catch it. Listing delayed, fines, and trust crushed.']],
      ['Report honestly.', .02, 1, 'Your valuation is lower, but it holds and investors trust you.', 'Honest accounting is a long-term asset.'],
      ['Delay the listing by a quarter.', 0, 0, 'You wait, fix the books and list later.', 'Waiting costs less than lying.']] },
    12: { who: 'mia', title: 'The tenant who fell behind', text: 'A tenant is three months behind after losing her job. You can evict her, or offer a plan. A vacant flat costs you too.', ch: [
      ['Evict immediately.', -.05, 0, 'You find a new tenant after two empty months and some repair costs.', 'Turnover is expensive.'],
      ['Offer a written payment plan.', .04, 1, 'She finds work and repays. Your building has a loyal tenant.', 'Fair terms, in writing, protect both people.', [.2, -.05, 'She still has to leave, but on friendly terms.']],
      ['Do nothing and hope.', -.1, 0, 'Rent never arrives and the situation worsens.', 'Silence helps nobody.']] },
    15: { who: 'uday', title: 'Down 30 percent', text: 'A stock you own drops 30 percent in a week. Everyone online is panicking.', ch: [
      ['Panic sell.', -.15, 0, 'You lock in the loss. The price recovers later.', 'A price drop is not a reason. A broken business is.'],
      ['Re-check the business. If nothing changed, hold.', .08, 0, 'The business is fine. You hold and the price recovers.', 'Value is what a business earns, not what a crowd feels.', [.3, -.1, 'The business really had changed. You exit late with a small loss.']],
      ['Borrow to buy more.', .1, 0, 'The price recovers.', 'Leverage turns a drop into disaster.', [.6, -.5, 'A margin call forces a sale at the bottom.']]] },
    16: { who: 'selene_voss', title: 'The inside tip', text: 'A friend inside a company tells you tomorrow\'s earnings will be huge. Selene says buy now. The market looks like a bubble.', ch: [
      ['Trade on it.', .25, -1, 'The trade pays.', 'Trading on inside information is a crime.', [.7, -.5, 'Regulators trace the trades. Fines, losses and a trading ban.']],
      ['Refuse and report it.', 0, 1, 'You protect other investors and your own name.', 'Your reputation is worth more than one trade.'],
      ['Ignore it and stay in cash.', .02, 0, 'You miss the pop, but keep your cash for after the crash.', 'Cash is a position too.']] }
  };

  /* ---------- cutscene: black fade in, title card, dialogue, black fade out ---------- */
  async function cut(o) {
    let n = -1, ended; const done = new Promise(r => ended = r);
    const box = h('div', { class: 'cut-box hide' }), skip = ui.btn('Skip', () => end(), 'ghost sm');
    const card = h('div', { class: 'cut-card' }, h('div', { class: 'cut-k', text: o.kicker }), h('div', { class: 'cut-t', text: o.title }), o.sub ? h('div', { class: 'cut-s', text: o.sub }) : null,
      ui.btn('Continue', () => { card.classList.add('gone'); setTimeout(() => { card.remove(); box.classList.remove('hide'); next(); }, 300); }, 'primary lg'));
    const el = h('div', { class: 'cut' }, h('div', { class: 'cut-bg', style: { backgroundImage: 'url(assets/img/' + o.bg + '.webp)' } }, ''), h('div', { class: 'cut-shade' }), card, box, h('div', { class: 'cut-skip' }, skip));
    let busy = false, over = false;
    async function end() { if (over) return; over = true; document.removeEventListener('keydown', key); await sc.fade(() => el.remove()); ended(); }
    function next() {
      if (busy) return; busy = true; n++;
      if (n >= o.lines.length) return end();
      const l = o.lines[n], f = face(l[0], l[2], 112);
      box.classList.add('swap');
      setTimeout(() => {
        box.textContent = '';
        BW.put(box, f ? h('div', { class: 'cut-face' }, f) : null, h('div', { class: 'cut-say' + (l[0] === 'narr' ? ' narr' : '') }, l[0] === 'narr' ? null : h('div', { class: 'cut-who', text: cn(l[0]) }), h('div', { class: 'cut-line', text: l[1] }), h('div', { class: 'cut-act' }, ui.btn(n === o.lines.length - 1 ? 'Finish' : 'Next', next, 'primary sm'))));
        box.classList.remove('swap'); busy = false;
      }, 180);
    }
    function key(e) { if ((e.key === 'Enter' || e.key === ' ') && !card.isConnected && !over) { e.preventDefault(); next(); } }
    await sc.fade(() => { document.getElementById('app').appendChild(el); document.addEventListener('keydown', key); });
    await done;
  }

  /* ---------- hidden roles: every run, each person is honest or not, and nobody tells you which ---------- */
  const HONEST = { dex_marlow: .2, vince_harlan: .3, gordon_vale: .3, selene_voss: .25, rocket_faller: .85, kwame: .75, mia: .75, grant: .75 };
  const roles = () => { const s = st(); s.roles = s.roles || {}; for (const k in HONEST) if (s.roles[k] === undefined) s.roles[k] = Math.random() < HONEST[k] ? 1 : 0; return s.roles; };
  const honest = w => w === 'uday' || !!roles()[w];
  /* Signs are always truthful. Two real signs of this run's world, plus one detail that means nothing. Knowledge decides which is which. */
  const NOISE = ['He dresses well and speaks with confidence.', 'He replied within an hour.', 'The office is in a modern building.', 'Your friends find him charming.', 'He mentioned he plays golf on weekends.', 'His name came up in a local newsletter.'];
  const worldPick = (isGood, good, bad, n) => { const r = () => Math.random() - .5, own = (isGood ? good : bad).slice().sort(r).slice(0, n || 2); own.push(NOISE[Math.floor(Math.random() * NOISE.length)]); return own.sort(r); };

  /* offers from people you do not know yet: the same offer can be honest or a trap. tg / tb = signs you may notice. t = trust, v = verify, r = refuse: [change, result] in the honest world then the dishonest one */
  const TR = {
    final: { who: 'rocket_faller', title: 'The contract', base: 1e9, text: 'The deal is agreed in the room. Rocket Faller\'s lawyers send the 80-page contract. He says: sign today and we announce on Monday.',
      tg: ['The contract comes with a plain summary page and your lawyers are welcome to review it.', 'Rocket himself points out the clause that favours him most.', 'The terms match what was said in the room.'],
      tb: ['There is no summary page, just 80 pages.', 'A new clause lets Faller Group buy back your share at book value after five years.', 'He says there is no time for your lawyers.'],
      t: ['Sign it today.', [.12, 'Everything matches the room. The partnership launches on Monday.'], [-.3, 'A buy-back clause lets Faller Group take your share back at book value, far under its worth.']],
      v: ['Have your lawyers read it first.', [.1, 'The lawyers find nothing wrong. You sign with confidence.'], [.06, 'The lawyers remove the buy-back clause. Rocket grumbles and signs: "Fair. I hate fair."']],
      r: ['Negotiate a few points in person before signing.', [.08, 'He respects you for pushing and agrees to two small changes.'], [.05, 'He respects you for pushing and agrees to two small changes.']],
      lesson: 'Even the deal of a lifetime needs the contract read. A greedy man plays fair only if the words say so.' },
    1: { who: 'dex_marlow', title: 'A supplier too good to be true', text: 'Dex Marlow says he runs a wholesale warehouse and can sell you your best product at half price. He needs payment up front.',
      tg: ['The company has a real address and a phone number that someone answers.', 'He offers to ship a sample before you pay.', 'Other sellers say they have bought from him for years.'],
      tb: ['The website was registered a few weeks ago.', 'He wants payment today by an untraceable transfer.', 'Every review reads the same and was posted on the same day.'],
      t: ['Pay up front. Half price is half price.', [.2, 'The goods arrive as promised and your margin doubles.'], [-.3, 'The warehouse disappears after your payment. Your money is gone and your customers wait.']],
      v: ['Check him out and order a small sample first.', [.08, 'The sample arrives and the company is real. You start small and grow safely.'], [-.02, 'The sample never arrives and the company has no address. You lose almost nothing and warn other sellers.']],
      r: ['Ignore the offer.', [0, 'You keep your current supplier and stay safe.'], [0, 'You avoid a scam without ever knowing it.']],
      lesson: 'The same offer can be honest or a scam. The signs tell you which, not the price. A small test is cheap insurance.' },
    6: { who: 'vince_harlan', title: 'The term sheet', text: 'Vince Harlan offers money for 40 percent of your agency. He says the terms are standard.',
      tg: ['He sends the full contract two days early and invites your lawyer to review it.', 'He points out the one clause that favours him, without being asked.', 'Founders he funded speak well of him.'],
      tb: ['He wants the signature today and says there is no time for a lawyer.', 'Section 14 is long and he says not to worry about it.', 'He will not name other founders he has funded.'],
      t: ['Sign it. Money now is money now.', [.2, 'The terms really are standard. The money arrives and the agency grows.'], [-.35, 'A hidden clause lets Vince take control after a missed target. You lose a big share of what you built.']],
      v: ['Hire a lawyer and negotiate the clauses.', [.12, 'The lawyer finds nothing wrong. You sign with confidence.'], [.04, 'The lawyer finds the trap clause and Vince is forced to remove it.']],
      r: ['Refuse the offer.', [0, 'You keep full control and slower growth.'], [0, 'You dodge a takeover without knowing how close it was.']],
      lesson: 'Equity is control. Read every clause, and treat a rush as a warning.' },
    7: { who: 'rocket_faller', title: 'The lowball and the late call', text: 'A buyer offers three times your yearly profit with 30 days of exclusivity. Then Rocket Faller\'s team calls: they heard the offer and would pay more. Not from kindness, from appetite.',
      tg: ['Rocket\'s offer arrives in writing before they ask for anything.', 'The offer has no exclusivity clause.', 'His team says plainly what they want: your client list.'],
      tb: ['The offer comes by phone only, with a deadline tonight.', 'A long due-diligence clause lets the price be lowered later.', 'His team asks for your client list before naming a price.'],
      t: ['Accept Rocket\'s offer.', [.22, 'Rocket pays what he promised. He is greedy, but his word is good.'], [.05, 'After due diligence, Rocket trims the price by a third using the clause. Greedy, legal, and not what you expected.']],
      v: ['Ask for it in writing and invite the other buyer to bid.', [.2, 'Both bid. Rocket matches his written price.'], [.14, 'The second bid forces Rocket to keep his number.']],
      r: ['Refuse both and keep growing.', [.03, 'You keep the agency and its steady profit.'], [.03, 'You keep the agency and its steady profit.']],
      lesson: 'Competition for your business is your best leverage. Greedy people can still be fair if the terms are written down.' },
    11: { who: 'gordon_vale', title: 'The inspection report', text: 'You are about to buy your first rental from Gordon Vale. He says the building is perfect.',
      tg: ['He hands you the inspection report himself.', 'He lets your inspector go anywhere in the building.', 'His asking price is close to similar buildings.'],
      tb: ['He says an inspector is not needed, he checked everything himself.', 'The building was painted last week.', 'The price is well below similar buildings.'],
      t: ['Buy it at the full price.', [.1, 'The building is sound and rent starts at once.'], [-.15, 'The roof and wiring fail within months. Repairs cost far more than you thought.']],
      v: ['Hire your own inspector and renegotiate if needed.', [.06, 'The report is clean. You buy with confidence.'], [.05, 'The inspector finds roof and wiring damage. You renegotiate the price down by the cost of repairs.']],
      r: ['Walk away.', [0, 'You pass on a sound building and lose time.'], [0, 'You dodge a bad building and lose only time.']],
      lesson: 'An inspection report is a negotiating tool. A seller who resists it is telling you something.' },
    13: { who: 'gordon_vale', title: 'The rate shock', text: 'Interest rates jump. Your property values dip 15 percent and your loan is due. Gordon offers a rescue loan.',
      tg: ['The loan has a plain fixed rate and no option to buy.', 'He puts the terms in writing and lets your lawyer review them.', 'He suggests you ask your bank first.'],
      tb: ['The loan includes an option to buy your building at a discount.', 'The rate is 22 percent and rises if you are late once.', 'He wants it signed before your bank answers.'],
      t: ['Take Gordon\'s rescue loan.', [.05, 'The loan works. It costs, but you survive.'], [-.4, 'The terms let Gordon buy your building far under its value.']],
      v: ['Ask your bank for an extension first.', [.03, 'Your bank gives you time at a lower cost.'], [.03, 'Your bank gives you time, because you kept every payment on time.']],
      r: ['Sell one property to repay the loan.', [-.08, 'Painful, but you keep control of the rest.'], [-.08, 'Painful, but you keep control of the rest.']],
      lesson: 'Rescue offers cost the most when you are weakest. Relationships with lenders are built before the crisis.' },
    14: { who: 'selene_voss', title: 'The hot tip', text: 'A group chat promises 300 percent in a week on a tiny stock. Selene Voss posts screenshots of her profits.',
      tg: ['The posts show real filings and numbers, and name the risks.', 'Selene says she holds the stock and tells you when she sells.', 'She says plainly it could go to zero.'],
      tb: ['The posts push urgency: last chance, today only.', 'Screenshots of profits, but no company numbers.', 'The stock is tiny and its volume surged for no reason.'],
      t: ['Put in 30 percent of your cash.', [.12, 'This time the pick was honest analysis. You gain, but notice you were lucky, not skilled.'], [-.5, 'The group sells at the top. The price collapses and you hold the stock.']],
      v: ['Test with 2 percent of your cash and do your own research.', [.04, 'Your research agrees. You hold a small steady gain.'], [-.01, 'Your research finds nothing behind the hype. You lose a tiny amount.']],
      r: ['Skip it and buy a diversified fund.', [.03, 'Quiet, slow, steady.'], [.03, 'Quiet, slow, steady.']],
      lesson: 'If the price needs a crowd, be careful. Small tests keep you alive.' }
  };

  /* people close to you: a warning sign first, a decision one level later */
  const AL = [
    { who: 'kwame', f: 2, e: 3, title: 'Kwame and your supplier list',
      tg: ['He sends invoices before you ask.', 'He corrected a mistake that was in his favour.', 'He introduces you to his other clients openly.'],
      tb: ['He asks which supplier you use and what margin you make.', 'His story about a late shipment changed twice.', 'He avoids putting terms in writing.'],
      text: 'A big buyer asks Kwame for exclusive supply. Kwame knows your supplier list and your prices, and he asks to join your next call with your wholesaler.',
      t: ['Share everything. He is a friend.', [.1, 'Kwame brings a big customer to you and everyone wins.'], [-.25, 'Kwame sold your supplier list and prices to a rival. Your margins drop.']],
      v: ['Share only what the deal needs, in writing.', [-.03, 'Kwame is a little hurt but understands. Nothing bad happens.'], [0, 'The leak never happens because there was nothing to leak.']],
      r: ['Tell him you suspect him.', [-.06, 'He is offended. You lose a friend and a lead.'], [-.04, 'He denies it, and keeps watching.']] },
    { who: 'mia', f: 8, e: 9, title: 'Mia has the keys',
      tg: ['She flags her own mistake before you notice.', 'She asks for the books to be shared with the accountant.', 'She turns down a supplier gift and tells you.'],
      tb: ['She asks for admin access to everything.', 'She dislikes written records.', 'She takes calls from an unknown number and steps outside.'],
      text: 'Mia has access to your accounts and client list. A competitor has been sending her messages. She offers to work late this weekend, alone.',
      t: ['Trust her fully. She has earned it.', [.1, 'She catches a billing error and saves a big client.'], [-.3, 'She leaves with your client list and joins the competitor.']],
      v: ['Split access between two people and ask for a handover note.', [-.03, 'She understands. The process is safer and nothing happens.'], [0, 'She leaves quietly. She finds nothing worth taking.']],
      r: ['Ask her directly if she is leaving.', [-.06, 'She is hurt. She stays, but trust is damaged.'], [-.05, 'She denies it and leaves a month later anyway.']] },
    { who: 'grant', f: 11, e: 12, title: 'Grant and the refinancing',
      tg: ['He explains every fee before you ask.', 'He gives a rejection reason in writing.', 'He warned you about a rate rise early.'],
      tb: ['He pushes a product with higher fees than the others.', 'He wants it signed by Friday.', 'He is vague about prepayment penalties.'],
      text: 'Your bank officer Grant offers a refinancing product with great benefits. He asks you to sign by Friday.',
      t: ['Sign. Grant has always been fair.', [.08, 'The product saves you interest.'], [-.2, 'Hidden fees and a prepayment penalty cost you.']],
      v: ['Read the fees line by line and compare with another bank.', [-.02, 'Both are similar. You lose a day and sign with confidence.'], [.03, 'You find the hidden fees and switch to a better offer.']],
      r: ['Say no and keep your current loan.', [-.04, 'You miss a good saving.'], [0, 'You avoid a costly product without knowing it.']] }
  ];

  /* ---------- who is speaking ---------- */
  const cn = w => w === 'uday' ? C.mentor : w === 'narr' ? '' : (BW.CHARS[w].name || BW.CROWD[BW.CHARS[w].crowd - 1].name);
  const face = (w, mood, size) => w === 'uday' ? uday.face(mood || 'advice', size) : w === 'narr' ? null : BW.avatar(cn(w), size, mood);

  /* ---------- the problem card (shared by every kind of decision) ---------- */
  function ask(c) {
    return new Promise(res => {
      const body = h('div', { class: 'col' });
      const m = ui.modal({ title: c.title, wide: true, closable: false, body: body });
      const opts = c.ch.slice().sort(() => Math.random() - .5);
      BW.put(body, h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '16px' } }, h('div', { style: { flex: 'none' } }, face(c.who, 'tension', 84)),
        h('div', { class: 'col grow' }, h('div', { class: 'lbl', text: cn(c.who) + ' / a problem every founder meets' }), h('p', { class: 'prose', text: c.text }),
          c.tells ? h('div', { class: 'wsec y col' }, h('b', { text: 'What you notice' }), h('ul', { class: 'prose', style: { margin: '4px 0 0', paddingLeft: '20px' } }, c.tells.map(t => h('li', { text: t })))) : null,
          h('div', { class: 'lbl', text: 'What do you do?' }), opts.map(k => ui.btn(k[0], () => pick(k), 'lg', null)))));
      function pick(k) {
        const w = BW.bank.w(), base = c.base || Math.max(500, BW.bank.netWorth());
        let p = k[1], out = k[3];
        if (k[5] && Math.random() < k[5][0]) { p = k[5][1]; out = k[5][2]; }
        let amt = Math.round(p * base / 10) * 10; if (amt < 0) amt = -Math.min(Math.floor(w.hand), -amt);
        w.hand += amt; st().integ += k[2]; BW.save.commit(); ui.refreshTop();
        body.textContent = '';
        BW.put(body, h('div', { class: 'col' }, h('div', { class: 'wsec ' + (amt < 0 ? 'r' : 'g') + ' col' }, h('b', { text: 'You chose: ' + k[0] }), h('p', { class: 'prose', text: out }),
          c.reveal ? h('p', { class: 'prose', style: { fontStyle: 'italic' }, text: c.reveal }) : null,
          h('div', { class: 'row wrap' }, h('span', { class: 'pill ' + (amt < 0 ? 'r' : amt > 0 ? 'g' : ''), text: amt ? (amt > 0 ? '+' : '-') + F.usd(Math.abs(amt)) : 'No money change' }), k[2] ? h('span', { class: 'pill ' + (k[2] > 0 ? 'g' : 'r'), text: 'Honesty ' + (k[2] > 0 ? '+1' : '-1') }) : null)),
          c.rubric ? h('div', { class: 'wsec b col' }, h('b', { text: 'How to read the signs' }), h('div', { class: 'small' }, h('b', { text: 'Honest offers look like: ' }), c.rubric.g.join(' ')), h('div', { class: 'small' }, h('b', { text: 'Traps look like: ' }), c.rubric.b.join(' '))) : null,
          h('div', { class: 'key' }, ui.pic('golden_key', 22), h('span', { text: 'Lesson: ' + k[4] })),
          h('div', { class: 'row end' }, ui.btn('Continue', () => { m.close(); res(); }, 'primary'))));
      }
    });
  }
  /* turn a role-based card into one concrete card for this run's hidden world */
  function build(d, extra) {
    const g = honest(d.who), i = g ? 0 : 1, pk = x => [x[0], x[1 + i][0], 0, x[1 + i][1], d.lesson || 'People are not labels. Judge by what they do, and protect yourself without accusing.'];
    return Object.assign({ who: d.who, title: d.title, text: d.text, base: d.base, tells: worldPick(g, d.tg, d.tb, 2), rubric: { g: d.tg, b: d.tb }, ch: [pk(d.t), pk(d.v), pk(d.r)],
      reveal: 'Looking back: ' + cn(d.who) + ' was ' + (g ? 'honest' : 'not honest') + ' this time. In another run it could be the other way around.' }, extra || {});
  }
  function warn(a) {
    const g = honest(a.who);
    return new Promise(res => {
      const m = ui.modal({ title: 'Something you notice', closable: false, body: h('div', { class: 'row', style: { alignItems: 'flex-start', gap: '16px' } }, h('div', { style: { flex: 'none' } }, face(a.who, 'ambitious', 84)),
        h('div', { class: 'col grow' }, h('div', { class: 'lbl', text: cn(a.who) }), h('p', { class: 'prose', text: 'Over the last few days you notice:' }),
          h('ul', { class: 'prose', style: { margin: '2px 0 6px', paddingLeft: '20px' } }, worldPick(g, a.tg, a.tb, 2).map(t => h('li', { text: t }))),
          h('p', { class: 'muted small', text: 'Some of this means something. Some is just noise. Remember it.' }), h('div', { class: 'row end' }, ui.btn('Continue', () => { m.close(); res(); }, 'primary')))) });
    });
  }

  /* each new game keeps one of two problems for a level, picked at random the first time it is needed */
  function variant(kind, id) {
    const s = st(), base = (kind === 'CR' ? CR : TR)[id], alt = BW.STORY2 && BW.STORY2[kind] && BW.STORY2[kind][id];
    if (!alt) return base;
    s.var = s.var || {}; const k = kind + id;
    if (s.var[k] === undefined) s.var[k] = !base ? 1 : Math.random() < .5 ? 1 : 0;
    return s.var[k] ? alt : base;
  }

  /* ---------- public hooks ---------- */
  BW.story = {
    acts: ACTS, roles: roles,
    act: id => ACTS.find(a => id >= a.from && id <= a.to),
    async onBegin(id) {
      const a = ACTS.find(x => x.from === id), s = st();
      if (!a || s.seen['a' + a.id]) return;
      s.seen['a' + a.id] = 1; roles(); BW.save.commit();
      await cut({ bg: a.bg, kicker: 'ACT ' + a.id, title: a.name, sub: a.sub, lines: a.intro });
    },
    async onPass(id) {
      const s = st(), a = BW.story.act(id);
      const c1 = variant('CR', id), t1 = variant('TR', id);
      if (c1 && !s.done[id]) { s.done[id] = 1; BW.save.commit(); await ask(c1); }
      if (t1 && !s.done['t' + id]) { s.done['t' + id] = 1; BW.save.commit(); await ask(build(t1)); }
      for (const al of AL) {
        if (al.f === id && !s.done['f' + id]) { s.done['f' + id] = 1; BW.save.commit(); await warn(al); }
        if (al.e === id && !s.done['e' + id]) { s.done['e' + id] = 1; BW.save.commit(); await ask(build(al)); }
      }
      if (a && a.to === id && !s.seen['e' + a.id]) {
        s.seen['e' + a.id] = 1; BW.save.commit();
        const v = BW.CHARS[a.villain];
        await cut({ bg: a.bg, kicker: 'ACT ' + a.id + ' / FINALE', title: v.name, sub: v.title, lines: ((L) => L.slice(0, -1).concat(SECRET[a.id], L.slice(-1)))(honest(a.villain) ? a.endGood(s.integ) : a.end(s.integ)) });
      }
    }
  };

  BW.story.finalContract = () => ask(build(TR.final));
  BW.story.epilogue = function () {
    const g = st().integ, r = roles();
    const e = g >= 3 ? ['The Honest Empire', 'Partners, customers and even rivals trust your signature. Your empire grows slowly, and it does not break.']
      : g <= -2 ? ['The Empire With Cracks', 'You got here, but the shortcuts are still in your records. Regulators and old partners know your name. The empire stands, with nervous nights.']
        : ['The Self-Made', 'You made hard choices, some good and some less good. The empire stands, and you know exactly what it cost.'];
    const who = ['dex_marlow', 'vince_harlan', 'gordon_vale', 'selene_voss', 'rocket_faller', 'kwame', 'mia', 'grant'];
    return { title: e[0], text: e[1], honesty: g, recap: who.map(k => [cn(k), r[k] ? 'honest' : 'not honest']),
      uday: 'Owen Pryce sent me a letter this week. An apology, after all these years. Whether I answer is for another day. You taught me something too: a mentor learns the most from the student who keeps checking.' };
  };
})(window.BW);
