/* Business World - Agency (levels 5-7) and Factory (levels 8-10) levels, the funding ladder,
   new cities and extra real case studies and books. Loaded after lessons.js: it inserts the new
   levels after the Online Store, renumbers everything, and sets how much of your own money each
   funded level needs (stake.min), can use (stake.max), and how much investor money joins (stake.lp). */
(function (BW) {
  'use strict';
  const U = BW.fmt.usd, N = BW.fmt.num, P = (n, d) => (n * 100).toFixed(d == null ? 1 : d) + '%';
  const PX = lon => 60 + (lon + 125) * 15.04, PY = lat => 70 + (49.5 - lat) * 19.04;
  const city = (name, lon, lat, act, story) => ({ name: name, x: PX(lon), y: PY(lat), act: act, story: story });
  Object.assign(BW.CITIES, {
    windy: city('Chicago, Illinois', -87.63, 41.88, 'Agencies and trading', 'Advertising grew up here and in New York. Today hundreds of small agencies fight for the same restaurants, clinics and shops. The good ones specialise.'),
    palm: city('Miami, Florida', -80.19, 25.76, 'Fast money', 'A gateway for trade with Latin America and a magnet for new money. Clients come fast here, and so do people with deals that are too good to be true.'),
    motor: city('Detroit, Michigan', -83.05, 42.33, 'Car parts', 'The home of American carmaking. Thousands of small factories supply parts to the giants, and every one of them lives by its cost per unit.'),
    oil: city('Houston, Texas', -95.37, 29.76, 'Industry and energy', 'The energy capital of the country, and Faller Petroleum\'s home. Plants here learn that a business tied to one price needs deep reserves.'),
    rain: city('Seattle, Washington', -122.33, 47.61, 'Batteries and IPOs', 'Aircraft, coffee chains and cloud computing all grew here. Investors here pay for growth, and punish anyone who stops growing.')
  });
  BW.SPOTS = BW.SPOTS.filter(s => ['Chicago', 'Miami', 'Detroit', 'Houston', 'Seattle'].indexOf(s.name) < 0);

  Object.assign(BW.STORIES, {
    boeing: { t: 'Boeing 737 MAX: when schedule beat safety', tag: 'Quality and safety',
      hook: 'Boeing learned that playing down a safety problem costs far more than fixing it.',
      what: 'In October 2018 and March 2019 two new Boeing 737 MAX jets crashed, a Lion Air flight and an Ethiopian Airlines flight, killing 346 people. Investigations pointed to MCAS, flight-control software that could act on a single faulty sensor, and pilots had not been fully told about it. Regulators grounded the plane worldwide in March 2019.',
      fix: 'Boeing redesigned the software to compare two sensors, changed pilot training, and replaced its chief executive in December 2019. The US Federal Aviation Administration cleared the plane to fly again in November 2020, after twenty months on the ground and billions of dollars in costs.',
      lesson: 'Quality and safety are not a department. When speed and cost beat honesty about a defect, the bill arrives later and much bigger.' },
    teslaprod: { t: 'Tesla Model 3: production hell', tag: 'Scaling a factory',
      hook: 'Tesla also found that automating everything at once can slow a factory down.',
      what: 'In 2017 and 2018 Tesla could not build its Model 3 fast enough. Much of the line was heavily automated, and many robots struggled with work people did easily. Elon Musk called it "production hell" and later admitted that too much automation had been a mistake.',
      fix: 'Tesla removed some automation, hired more people, and even built an extra assembly line in a large tent beside its Fremont factory. At the end of June 2018 it reached its target of about 5,000 Model 3 cars a week.',
      lesson: 'Find the slowest step and fix that first. Automate a process after it works, not before.' }
  });
  BW.BOOKS.push(
    { id: 'goal', t: 'The Goal', by: 'Eliyahu M. Goldratt and Jeff Cox', year: 1984, topic: 'Operations', ideas: ['A business novel about a failing factory. Its idea is the Theory of Constraints.', 'Every system has one bottleneck that limits output. An hour lost at the bottleneck is an hour lost for the whole factory.', 'Improving any step that is not the bottleneck mostly builds piles of unfinished work.', 'Find the constraint, use it fully, make everything else follow it, then raise it, and repeat.'], use: 'Factory levels: the Bottleneck indicator and the capacity decisions.' },
    { id: 'tps', t: 'Toyota Production System', by: 'Taiichi Ohno', year: 1988, topic: 'Operations', ideas: ['Toyota\'s method rests on two pillars: just-in-time (make only what is needed, when it is needed) and jidoka (stop when something is wrong).', 'Any worker can stop the line when they see a defect, so problems are fixed at the source.', 'Waste (muda) includes overproduction, waiting, extra stock, extra movement and defects.', 'Ask "why" five times to reach the root cause.'], use: 'Factory levels: quality control, stock and recalls. (Published in Japanese in 1978; English edition 1988.)' },
    { id: 'yes', t: 'Getting to Yes', by: 'Roger Fisher and William Ury', year: 1981, topic: 'Negotiation', ideas: ['Separate the people from the problem.', 'Focus on interests (why they want something), not positions (what they say they want).', 'Know your BATNA, your best alternative to a negotiated agreement. It decides how hard you can push.', 'Use fair, objective standards instead of a contest of wills.'], use: 'Agency and factory negotiations, and the final meeting with Rocket Faller.' }
  );

  const NEW = [
  /* ============================ MARKETING AGENCY ============================ */
  { track: 'agency', city: 'windy', title: 'Hired Brains', sub: 'Start a marketing agency', stake: { min: 1e5, max: 6e5 },
    goalText: 'Within 24 months, grow cash plus the value of your agency to $270,000 (base size), starting from $40,000.',
    learn: ['What an agency really sells', 'Utilization and why idle hours kill agencies', 'Pricing by value, niching and payment terms'],
    uday: 'You sold your store. Now you sell something harder: your brain, by the hour. In Chicago a hundred agencies want the same restaurants and clinics. Most of them die from the same three mistakes. Let me show you which.',
    sim: { months: 24, cash: 40000, fee: 2500, wage: 1, warm: 40, aud: 0, goal: { val: 270000 }, evp: .3 },
    fail: { cash: 'pets', profit: 'hormozi', val: 'lego', _: 'zappos' }, win: 'dsc',
    lesson: [
      { t: 'An agency sells time, skill and results',
        b: '<p>An online store sells boxes. An agency sells <b>work</b>: ads, content, websites, strategy. Your stock is hours, and an hour you did not sell is gone forever.</p><p>Agencies earn in two main ways:</p><ul><li><b>Projects</b>: one job, one invoice, then you hunt again.</li><li><b>Retainers</b>: a fixed fee every month for ongoing work.</li></ul><p>Retainers are worth far more. Revenue that repeats every month is predictable, lets you plan hiring, and is what buyers of agencies pay most for.</p><span class="f">Monthly profit = Retainer fees - Salaries - Tools and office - Your own marketing</span><p>There is almost no stock and no machinery. That is why agencies can be very profitable, and why they can collapse in two bad months: the costs are people, and people are paid every month whether clients pay or not.</p>',
        k: 'Sell recurring work. Your inventory is hours, and unsold hours are lost.' },
      { t: 'Utilization: the number that decides everything',
        b: '<p>Utilization tells you how much of the time you pay for is actually sold:</p><span class="f">Utilization = Hours sold to clients / Hours available</span><p>A marketer works about 130 to 160 hours a month. Some of that is meetings, admin and training, so no team sells 100%.</p><ul><li><b>Too low</b> (say under 60%): you are paying salaries for idle time. Profit disappears.</li><li><b>Too high</b> (over 100%): people rush, quality falls, clients get unhappy and leave.</li></ul><p>Agency owners watch this weekly. Hire when utilization stays high for a while and you have signed work to fill the new person\'s hours. Not before.</p>',
        k: 'Too idle and you lose money. Too busy and you lose clients.',
        check: { q: 'Your team has 400 available hours and sells 300. What is utilization?', o: ['33%', '75%', '100%', '133%'], a: 1, why: '300 / 400 = 75%. A healthy level for most agencies.' } },
      { t: 'Price the result, not the hour',
        b: '<p>Beginners charge "$50 an hour". The client then compares you to every cheaper freelancer on the internet. Alex Hormozi\'s value equation from <b>$100M Offers</b> applies here too: clients pay for the <b>dream outcome</b>, how <b>likely</b> it feels, how <b>fast</b> it arrives and how little <b>effort</b> it needs from them.</p><p>Suppose your ads bring a dental clinic 15 new patients a month, each worth $1,000 in profit to them. That is $15,000 a month of value. A $3,000 retainer is cheap. A $50-an-hour quote for the same work would look expensive.</p><span class="f">Fair price = a share of the value you create, not your cost</span><p>Higher prices also mean fewer, better clients. Cheap clients usually demand the most and pay the slowest.</p>',
        k: 'Talk about what the client gains. Then the price looks small.',
        check: { q: 'Your work brings a client $20,000 a month in extra profit. Which retainer is easiest to defend?', o: ['$500, to be safe', '$4,000, because it is a fraction of the value', '$25,000, because value is high', 'Whatever the client suggests'], a: 1, why: 'A fee well below the value created is an easy yes for the client and a strong margin for you. Charging more than the value makes no sense to anyone.' } },
      { t: 'Niche: be the obvious choice for someone',
        b: '<p>In <b>Positioning</b> (1981), Al Ries and Jack Trout argued that marketing is a battle for a place in the customer\'s mind. "A marketing agency" is a place in nobody\'s mind. "The agency that fills dental chairs" is.</p><p>A niche helps in three ways:</p><ul><li>You <b>win more often</b>: clients trust specialists who have solved their exact problem before.</li><li>You can <b>charge more</b>: experts are not compared with generalists on price.</li><li>You <b>deliver faster</b>: the same playbook works client after client.</li></ul><p>The cost: you will turn away work from other industries, and changing niche later costs some reputation. Choose an industry with real budgets and clients who stay.</p><p>Finding clients still uses the Core Four from <b>$100M Leads</b>: warm outreach, posting content, cold outreach and paid ads. Outreach pays this month. Content pays in a few months and keeps paying.</p>',
        k: 'A specialist wins more and charges more than a generalist.' },
      { t: 'Profit is not cash: payment terms',
        b: '<p>You did the work in March. The client pays "net 60", meaning 60 days after the invoice. Your staff wanted their salary in March.</p><span class="f">Cash this month = Payments received this month - Bills paid this month</span><p>Growing agencies often die <b>profitable</b>: every new client adds salaries today and money in two months. The faster you grow on long terms, the bigger the gap.</p><ul><li><b>Paid upfront</b>: best for cash, harder to sell.</li><li><b>Net 30</b>: the usual middle ground.</li><li><b>Net 60</b>: easier to win big clients, dangerous for a small firm.</li></ul><p>Watch unpaid invoices. Some clients pay late, and a few never pay. A client who is late and still asks for more work is a warning, not an opportunity.</p>',
        k: 'Track cash, not just profit. Long payment terms are a loan you give your client.',
        check: { q: 'You win a $9,000-a-month client on net 60 terms and hire someone at $5,000 a month to serve them. In the first two months, what happens to your cash?', o: ['It rises by $8,000', 'It falls by about $10,000', 'Nothing changes', 'It rises by $18,000'], a: 1, why: 'You pay $5,000 in each of the first two months and receive nothing until month three. Growth costs cash first.' } },
      { t: 'Red flags and traps',
        b: '<p>Some clients cost more than they pay. Learn the signs:</p><ul><li><b>Scope creep</b>: "Can you also just..." every week, for the same fee. Fix it with a written scope; extra work is billed.</li><li><b>Spec work</b>: "Pitch us a full campaign for free." The best agencies sell paid workshops instead.</li><li><b>Pay-to-play</b>: a dream client who needs a "registration fee" first. Real clients never charge you to pay you.</li><li><b>One giant client</b>: if one customer is half your revenue, they control your prices and your future.</li></ul><p>And a human trap: offers that arrive when you are desperate. Money that is easy to get is usually the most expensive money there is. Read every clause.</p>',
        k: 'Write the scope down. Check before you trust. Never let one client own you.' }
    ],
    exam: [
      r => { const a = r.pick([320, 400, 480]), s = r.pick([0.6, 0.7, 0.85]), sold = Math.round(a * s);
        return { q: 'Your team has ' + a + ' available hours a month and sells ' + sold + '. What is utilization? (percent, whole number)', num: sold / a * 100, tol: .6, unit: '%', why: sold + ' / ' + a + ' = ' + Math.round(sold / a * 100) + '%.' }; },
      r => { const fee = r.pick([3000, 4000, 5000]), hrs = r.pick([40, 50, 60]);
        return { q: 'A client pays ' + U(fee) + ' a month and needs ' + hrs + ' hours of work. What do you effectively earn per hour? (dollars)', num: fee / hrs, tol: .6, unit: '$', why: U(fee) + ' / ' + hrs + ' = ' + U(fee / hrs) + ' per hour.' }; },
      r => { const c = r.pick([3, 4, 5]), fee = r.pick([2500, 3000]), sal = r.pick([4000, 4500]);
        return { q: 'You have ' + c + ' clients at ' + U(fee) + ' a month each. One employee costs ' + U(sal) + ' and tools cost $600. What is monthly profit?', num: c * fee - sal - 600, tol: 1, unit: '$', why: c + ' x ' + fee + ' - ' + sal + ' - 600 = ' + U(c * fee - sal - 600) + '.' }; },
      { q: 'Why is a retainer worth more than the same money from one-off projects?', o: ['It repeats every month, so revenue is predictable and buyers pay more for it', 'It is taxed less', 'Clients on retainer never leave', 'Projects are illegal for agencies'], a: 0, why: 'Recurring revenue lets you plan and is valued far higher when you sell.' },
      { q: 'A prospect asks for a full free campaign to "see how you think" before choosing among five agencies. Best response?', o: ['Offer a paid strategy workshop and show past results', 'Do the full campaign for free', 'Copy another agency\'s work', 'Lower your price by half'], a: 0, why: 'Free spec work rarely wins and often gets copied. A paid workshop filters serious clients.' },
      { q: 'Utilization has been 115% for three months. What is the risk?', o: ['Quality falls and clients start leaving', 'Too much cash', 'Salaries are wasted', 'Nothing, more work is always good'], a: 0, why: 'Over 100% means people are overloaded. Quality and client happiness drop first.' },
      r => { const v = r.pick([10, 15, 20]), w = r.pick([800, 1000, 1500]);
        return { q: 'Your work brings a clinic ' + v + ' new patients a month, each worth ' + U(w) + ' in profit to the clinic. How much value do you create per month?', num: v * w, tol: 1, unit: '$', why: v + ' x ' + U(w) + ' = ' + U(v * w) + '. Your fee should be a fraction of this.' }; },
      { q: 'A "hotel chain" offers a huge contract but needs a vendor registration fee from you first. What is this most likely?', o: ['A scam', 'Normal big-company procurement', 'A test of your loyalty', 'A discount'], a: 0, why: 'Real clients pay you. They never ask you to pay to become their supplier.' }
    ] },

  { track: 'agency', city: 'palm', title: 'Team and Systems', sub: 'Grow past yourself', stake: { min: 1e6, max: 4e6 },
    goalText: 'Within 24 months, grow cash plus agency value to $675,000 (base size), starting from $150,000.',
    learn: ['When to hire, and junior versus senior', 'Client churn and lifetime value', 'Systems, contracts and platform risk'],
    uday: 'In Miami money moves fast and so do people. You cannot do all the work yourself any more. The question is no longer "can I do it?" It is "can my team do it without me?"',
    sim: { months: 24, cash: 150000, fee: 6000, wage: 1.1, warm: 25, aud: 2000, ads: 1, goal: { val: 675000 }, evp: .32 },
    fail: { cash: 'pets', profit: 'hormozi', val: 'lego', _: 'zappos' }, win: 'zappos',
    lesson: [
      { t: 'Do the hiring math first',
        b: '<p>A hire is a fixed cost that starts on day one. The revenue it enables arrives later, if at all.</p><span class="f">A hire pays when: extra hours you can sell x your effective rate > salary + overhead</span><p>Example: a junior costs $4,200 a month including overhead and can deliver about 100 sellable hours. If clients pay you $60 per delivered hour, that is $6,000, a $1,800 gain. If those hours stay unsold, it is a $4,200 loss.</p><ul><li><b>Juniors</b> are cheaper, slower and need supervision. Quality is lower.</li><li><b>Seniors</b> cost about twice as much, work faster and keep clients happy.</li></ul><p>A team of only juniors looks cheap and often costs you clients. Mix them, and hire when signed work, not hope, fills the hours.</p>',
        k: 'Hire for work you have, not work you wish you had.',
        check: { q: 'A senior costs $8,000 a month and lets you take two more clients at $5,000 each. Ignoring other costs, the monthly gain is:', o: ['-$3,000', '$2,000', '$10,000', '$18,000'], a: 1, why: '2 x 5,000 - 8,000 = $2,000 a month, as long as both clients stay.' } },
      { t: 'Churn and client lifetime value',
        b: '<p>Churn is the share of clients who leave each month.</p><span class="f">Average client lifetime (months) = 1 / monthly churn</span><span class="f">Client lifetime value = monthly fee x margin x lifetime</span><p>With 5% monthly churn, an average client stays 20 months. At a $4,000 fee and 50% margin, that client is worth $40,000 of profit. Halve churn to 2.5% and the same client is worth $80,000.</p><p>That is why keeping clients happy is the cheapest growth there is. Clients leave when results fall, when they feel ignored, or when the person they liked leaves your company. Happy clients also send referrals, the cheapest leads you will ever get.</p>',
        k: 'Cutting churn in half doubles what every client is worth.',
        check: { q: 'Monthly churn is 4%. How long does an average client stay?', o: ['4 months', '12 months', '25 months', '40 months'], a: 2, why: '1 / 0.04 = 25 months.' } },
      { t: 'Systems: work on the business, not only in it',
        b: '<p>Michael Gerber\'s <b>The E-Myth Revisited</b> (1995) says most small businesses are run by a technician who loves the work and becomes trapped by it. The owner is the business, so the business cannot grow past the owner\'s hours.</p><p>The fix is boring and powerful: write down how each task is done (a checklist, a template, a standard), train others on it, and check the results instead of doing the work.</p><ul><li>Quality becomes consistent, not dependent on who did it.</li><li>New hires become useful in weeks, not months.</li><li>The business can run while you sell, rest or are sick.</li></ul><p>It also changes what your company is worth. A buyer will pay little for a business that only works when you are in the room.</p>',
        k: 'If it only works when you do it, it is a job, not a business.' },
      { t: 'Contracts that protect you',
        b: '<p>Agreements that sound like paperwork save agencies every year:</p><ul><li><b>Written scope</b>: what is included, how many revisions, what costs extra.</li><li><b>Payment terms</b> and a late fee, plus the right to pause work when invoices are overdue.</li><li><b>Notice period</b>: clients give 30 or 60 days before leaving, so revenue does not vanish overnight.</li><li><b>Non-solicitation</b> in employee contracts: staff who leave may not take your clients for a period. Rules on how enforceable these are vary by state, so get local legal advice.</li></ul><p>Contracts do not replace relationships. A client who loves your work stays without a contract. But when things go wrong, the written word is all you have.</p>',
        k: 'Put scope, payment and notice in writing before the work starts.' },
      { t: 'Never depend on one platform',
        b: '<p>Many agencies run all their clients\' ads on one or two big ad platforms. Those platforms change their rules, prices and ranking whenever they like. One update can cut results for every client overnight.</p><p>Protect yourself the way investors do: diversify.</p><ul><li>Build channels you own: email lists, content, relationships.</li><li>Report honestly and fast when a platform changes. Clients forgive problems, not surprises.</li><li>Price on outcomes the client cares about, not on one platform\'s metrics.</li></ul><p>The same rule applies to your own business: if one client, one employee or one supplier can sink you, that is your biggest risk.</p>',
        k: 'If one platform, client or person can sink you, fix that first.' }
    ],
    exam: [
      r => { const c = r.pick([2, 2.5, 4, 5]);
        return { q: 'Monthly client churn is ' + c + '%. How many months does an average client stay?', num: 100 / c, tol: .2, unit: '', why: '1 / ' + (c / 100) + ' = ' + (100 / c) + ' months.' }; },
      r => { const fee = r.pick([3000, 4000, 6000]), m = r.pick([.4, .5]), c = r.pick([.04, .05]);
        return { q: 'A client pays ' + U(fee) + ' a month, your margin is ' + P(m, 0) + ' and monthly churn is ' + P(c, 0) + '. What is the client\'s lifetime value in profit?', num: fee * m / c, tol: 1, unit: '$', why: fee + ' x ' + m + ' / ' + c + ' = ' + U(fee * m / c) + '.' }; },
      r => { const sal = r.pick([7000, 8000, 9000]), f = r.pick([3000, 4000, 5000]), n = r.pick([2, 3]);
        return { q: 'A senior costs ' + U(sal) + ' a month and lets you serve ' + n + ' more clients at ' + U(f) + ' each. What is the monthly gain?', num: n * f - sal, tol: 1, unit: '$', why: n + ' x ' + U(f) + ' - ' + U(sal) + ' = ' + U(n * f - sal) + '.' }; },
      { q: 'What does Michael Gerber mean by working ON the business rather than IN it?', o: ['Building systems so the business runs without you doing every task', 'Working longer hours', 'Moving the office', 'Doing the most difficult client work yourself'], a: 0, why: 'Systems turn your knowledge into something others can repeat.' },
      { q: 'An ad platform changes its rules and every client\'s results drop. Best first move?', o: ['Tell clients quickly, explain the plan and shift some budget to other channels', 'Blame the platform and wait', 'Say nothing and hope they do not notice', 'Lower all fees to zero'], a: 0, why: 'Honesty and a plan keep trust. Diversifying reduces the damage next time.' },
      { q: 'Which clause protects you when a client wants to leave suddenly?', o: ['A 30- or 60-day notice period', 'A logo clause', 'A free revisions clause', 'A discount clause'], a: 0, why: 'Notice gives you time to replace the revenue or reduce costs.' },
      { q: 'Your team is all juniors because they are cheap. What is the most likely problem?', o: ['Lower quality and unhappy clients', 'Too much profit', 'Too many seniors', 'Lower salaries cost more tax'], a: 0, why: 'Cheap capacity without experience shows up in results, and clients leave.' }
    ] },

  { track: 'agency', city: 'arden', dx: -3, title: 'Built to Sell', sub: 'Make the agency worth buying', stake: { min: 5e6, max: 2.5e7 },
    goalText: 'Within 30 months, grow cash plus agency value to $3,000,000 (base size), starting from $500,000 with two clients.',
    learn: ['How businesses are valued', 'Investors, dilution and term sheets', 'Negotiating like a professional'],
    uday: 'New York. The clients are bigger, the salaries are bigger, and so are the sharks. This time the goal is not just profit. It is a business that someone would pay a high price to own.',
    sim: { months: 30, cash: 500000, fee: 15000, wage: 1.2, warm: 15, aud: 6000, ads: 1, start: 2, goal: { val: 3000000 }, evp: .32 },
    fail: { cash: 'pets', profit: 'hormozi', val: 'lego', _: 'zappos' }, win: 'dsc',
    lesson: [
      { t: 'What is a business worth?',
        b: '<p>Most private businesses are priced as a <b>multiple of yearly profit</b>:</p><span class="f">Value = Yearly profit x Multiple</span><p>The multiple is the buyer\'s view of how safe and how growing that profit is. Small service businesses often sell for a low single-digit multiple; safer, growing, recurring businesses get more.</p><p>What raises the multiple:</p><ul><li><b>Recurring revenue</b> on retainers.</li><li><b>Many clients</b>, none too big.</li><li><b>Growth</b> and a strong reputation.</li><li><b>Independence from the founder</b>: a team and systems that run without you.</li></ul><p>What lowers it: one giant client, an owner who does all the work, messy books, and unpaid invoices.</p>',
        k: 'You can raise value two ways: more profit, or a higher multiple.',
        check: { q: 'Profit is $400,000 a year. Buyer A offers 3x. After you fix client concentration, buyer B offers 4.5x. How much did the fix add?', o: ['$60,000', '$200,000', '$600,000', '$1,800,000'], a: 2, why: '400,000 x (4.5 - 3) = $600,000, without one more dollar of profit.' } },
      { t: 'Customer concentration',
        b: '<p>Concentration measures how much of your revenue depends on your biggest clients.</p><span class="f">Concentration = Biggest client\'s revenue / Total revenue</span><p>Above about a quarter for one client, buyers and banks start to worry. Above half, that client effectively owns you: they can demand discounts, delay payments and threaten to leave, and you will say yes.</p><p>This is the trap of the giant contract. It feels like a win: revenue doubles in a month. It is often the moment the business stops being yours.</p>',
        k: 'No single client should be able to sink you.' },
      { t: 'Investors and term sheets',
        b: '<p>Selling part of your company for cash is called raising equity. Three ideas matter:</p><ul><li><b>Dilution</b>: if you sell 30%, you now own 70% of everything, forever.</li><li><b>Liquidation preference</b>: the investor gets their money back first when the company is sold. With a 1x preference on $1 million, the first $1 million of any sale goes to them.</li><li><b>Control</b>: board seats and veto rights can let an investor block decisions or replace you.</li></ul><p>Venture money makes sense for businesses that must spend heavily before they earn. Most service businesses, like agencies, can grow from their own profits. Taking investor money you do not need is one of the most expensive decisions a founder can make.</p>',
        k: 'Read the terms, not just the amount.',
        check: { q: 'An investor put in $1M for 30% with a 1x liquidation preference. The company sells for $3M. Roughly how much does the investor receive?', o: ['$900,000', '$1,000,000 plus 30% of the remaining $2M = $1.6M', '$300,000', '$3,000,000'], a: 1, why: 'With a participating 1x preference they take $1M first, then 30% of what is left. Terms vary, and this is why founders must read them.' } },
      { t: 'Negotiation: interests, alternatives and calm',
        b: '<p>Two classic books shape how professionals negotiate:</p><ul><li><b>Getting to Yes</b> (Roger Fisher and William Ury, 1981): focus on <b>interests</b> (why they want something), not positions (what they say). Know your <b>BATNA</b>, your best alternative if there is no deal. The better your alternative, the calmer you can be.</li><li><b>Never Split the Difference</b> (Chris Voss, 2016): listen first, label emotions ("It sounds like timing is a big concern"), and ask "how" and "what" questions that make the other side solve your problem.</li></ul><p>Pressure tactics, "today only", "another buyer is waiting", "everyone else accepts these terms", are designed to stop you thinking. The professional response is to slow down.</p>',
        k: 'The side with the better alternative wins. Build alternatives before you negotiate.' },
      { t: 'Getting ready to sell',
        b: '<p>Before a buyer pays, they investigate everything. This is called <b>due diligence</b>. They will check:</p><ul><li>Clean, accurate accounts for several years.</li><li>Contracts with clients and staff.</li><li>Unpaid invoices and any legal disputes.</li><li>Who really does the work, and who the clients are loyal to.</li></ul><p>Founders who prepare for this for a year or two sell for much more than founders who decide to sell on a Monday. Even if you never sell, a business that is ready to be sold is a business that is easier to run.</p>',
        k: 'Build the company as if you will sell it, even if you never do.' }
    ],
    exam: [
      r => { const p = r.pick([300000, 500000, 800000]), m = r.pick([3, 4, 5]);
        return { q: 'An agency makes ' + U(p) + ' profit a year and is valued at ' + m + 'x profit. What is it worth?', num: p * m, tol: 1, unit: '$', why: U(p) + ' x ' + m + ' = ' + U(p * m) + '.' }; },
      r => { const a = r.pick([120000, 200000, 300000]), t = r.pick([400000, 500000, 600000]);
        return { q: 'Your biggest client pays ' + U(a) + ' a year out of total revenue of ' + U(t) + '. What is your concentration? (percent, whole number)', num: a / t * 100, tol: .6, unit: '%', why: U(a) + ' / ' + U(t) + ' = ' + Math.round(a / t * 100) + '%.' }; },
      r => { const s = r.pick([20, 25, 30, 40]);
        return { q: 'You own 100% and sell ' + s + '% to an investor. Then the company is sold for $10,000,000 with no preferences. How much do you receive?', num: 1e7 * (100 - s) / 100, tol: 1, unit: '$', why: 'You own ' + (100 - s) + '%. ' + (100 - s) + '% of $10M = ' + U(1e7 * (100 - s) / 100) + '.' }; },
      { q: 'What does BATNA mean?', o: ['Your best alternative if there is no deal', 'A type of business loan', 'The buyer\'s first offer', 'A payment term'], a: 0, why: 'From Getting to Yes. A strong alternative gives you power and calm.' },
      { q: 'Which change most raises the multiple a buyer will pay?', o: ['The business runs well without the founder', 'The founder works more hours', 'One client grows to 70% of revenue', 'Invoices are paid later'], a: 0, why: 'Buyers pay for profit that survives the founder leaving.' },
      { q: 'A buyer says "today only, another firm is waiting". What is the professional response?', o: ['Slow down and check your alternatives', 'Sign immediately', 'Lower your price', 'Stop answering forever'], a: 0, why: 'Artificial urgency is a pressure tactic. Real deals survive a day of thinking.' },
      { q: 'What does a 1x liquidation preference mean?', o: ['The investor gets their money back first in a sale', 'The investor owns 100%', 'The founder is paid first', 'Shares cannot be sold'], a: 0, why: 'It protects the investor and reduces what founders get in a modest sale.' }
    ] },

  /* ============================ FACTORY ============================ */
  { track: 'factory', city: 'motor', title: 'First Factory', sub: 'Make things, not just sell them', stake: { min: 1.5e7, max: 8e7 },
    goalText: 'Within 30 months, grow factory value plus cash minus debt to $12,800,000 (base size), starting from $2,000,000 and one brake-pad line.',
    learn: ['Fixed and variable costs, contribution margin', 'Break-even and why volume matters', 'Quality, suppliers and stock'],
    uday: 'Detroit. Faller Industries is twenty miles away and it eats small factories for breakfast. You make brake pads. Every cent per unit matters, and one bad batch can end you. First, let us learn to count like a factory owner.',
    sim: { months: 30, cash: 2000000, lines: 1, cap: 20000, price: 18, mat: 7, crew: 20, wage: 4000, over: 60000, lineCost: 1500000, demand: 30000, growth: .06, goal: { val: 12800000 }, evp: .28 },
    fail: { cash: 'ggp', quality: 'boeing', profit: 'teslaprod', val: 'lego', _: 'teslaprod' }, win: 'teslaprod',
    lesson: [
      { t: 'Two kinds of cost',
        b: '<p>A factory has two very different kinds of cost:</p><ul><li><b>Variable costs</b> rise with every unit: materials, packaging, energy for the machines.</li><li><b>Fixed costs</b> arrive every month whatever you make: wages for a shift, rent, insurance, loan interest, maintenance.</li></ul><p>The gap between price and variable cost is the money each unit contributes to paying the fixed costs:</p><span class="f">Contribution margin per unit = Price - Variable cost per unit</span><p>Brake pads selling at $18 with $7 of materials contribute $11 each. Make 30,000 and you have $330,000 to pay the month\'s fixed costs. Whatever is left is profit.</p>',
        k: 'Every unit pays its own materials, then chips in for the fixed costs.',
        check: { q: 'Price $25, materials $9, quality checks $1 per unit. What is the contribution margin per unit?', o: ['$15', '$16', '$24', '$34'], a: 0, why: '25 - 9 - 1 = $15.' } },
      { t: 'Break-even',
        b: '<p>How many units must you sell before you stop losing money?</p><span class="f">Break-even units = Fixed costs per month / Contribution margin per unit</span><p>Fixed costs of $220,000 and an $11 margin means 20,000 units a month just to break even. Unit 20,001 is the first one that makes profit.</p><p>This is called <b>operating leverage</b>. Above break-even, profit grows very fast with volume because the fixed costs are already paid. Below it, losses grow just as fast. A factory running at half its normal volume can lose more money than it ever made.</p><p>That is why factories fight so hard for volume, and why a second shift on machines you already own is often the cheapest growth there is.</p>',
        k: 'Know your break-even. Above it you fly, below it you burn.',
        check: { q: 'Fixed costs are $300,000 a month and each unit contributes $12. What is break-even?', o: ['12,000 units', '25,000 units', '36,000 units', '300,000 units'], a: 1, why: '300,000 / 12 = 25,000 units.' } },
      { t: 'Capacity and shifts',
        b: '<p>A production line can make a certain number of units per shift. You can raise output in three ways:</p><ul><li><b>More shifts</b>: the machines already exist; you add a crew. The third shift usually pays a night premium.</li><li><b>More lines</b>: big investment, months to install, and more fixed costs forever.</li><li><b>Better use</b> of what you have: less downtime, faster changeovers, fewer defects.</li></ul><p>Before buying machines, check that demand is real and lasting. A new line that runs half empty raises your break-even and turns profit into loss.</p>',
        k: 'Use the machines you own fully before buying more.' },
      { t: 'Quality: the cheapest defect is the one you never ship',
        b: '<p>Toyota\'s production system, described by Taiichi Ohno, gave any worker the right to <b>stop the line</b> when they saw a problem, so defects were fixed at the source. The idea is called <b>jidoka</b>.</p><p>The cost of a defect grows the further it travels:</p><ul><li>Caught by your own quality check: you lose the materials.</li><li>Found by the customer: refunds, shipping, warranty costs, and lost trust.</li><li>A safety failure: recalls, lawsuits, and sometimes the end of the company.</li></ul><p>Quality checks cost money on every unit. Not checking costs more, later, and all at once.</p>',
        k: 'Spend on prevention. Defects found by customers cost many times more.' },
      { t: 'Suppliers and stock',
        b: '<p>Your supplier decides your quality and your cost. The cheapest is not always cheapest:</p><ul><li>Some suppliers send perfect samples, then slowly swap in cheaper materials. Test batches independently and write quality penalties into the contract.</li><li>Imports can be cheap until freight rates jump.</li><li>Material prices move with world markets. You can <b>lock a price</b> for months, paying a small premium for certainty.</li></ul><p>Stock in your warehouse is cash you cannot spend. Toyota made "just in time" famous: make only what customers need, when they need it. It works beautifully when supply is calm, and needs a safety buffer when it is not.</p>',
        k: 'Trust, then verify. Stock is frozen cash.' }
    ],
    exam: [
      r => { const p = r.pick([18, 22, 30]), m = r.pick([6, 8, 11]);
        return { q: 'A unit sells for ' + U(p) + ' and its materials cost ' + U(m) + '. What is the contribution margin per unit?', num: p - m, tol: .01, unit: '$', why: p + ' - ' + m + ' = ' + U(p - m) + '.' }; },
      r => { const f = r.pick([200000, 240000, 300000]), c = r.pick([8, 10, 12]);
        return { q: 'Fixed costs are ' + U(f) + ' a month and each unit contributes ' + U(c) + '. How many units must you sell to break even?', num: f / c, tol: 1, unit: '', why: f + ' / ' + c + ' = ' + N(f / c) + ' units.' }; },
      r => { const f = r.pick([200000, 300000]), v = r.pick([6, 8]), q1 = r.pick([20000, 25000]), q2 = q1 * 2;
        return { q: 'Fixed costs ' + U(f) + ' a month, variable cost ' + U(v) + ' per unit. What is the total cost per unit at ' + N(q2) + ' units? (dollars, two decimals)', num: v + f / q2, tol: .011, unit: '$', why: v + ' + ' + f + ' / ' + q2 + ' = ' + U(v + f / q2) + '. Volume spreads fixed costs thinner.' }; },
      r => { const n = r.pick([30000, 40000]), d = r.pick([2, 3, 4]), p = r.pick([20, 25]);
        return { q: 'You ship ' + N(n) + ' units and ' + d + '% are faulty. Each faulty unit costs 60% of its ' + U(p) + ' price in refunds and shipping. What do the defects cost?', num: n * d / 100 * p * .6, tol: 1, unit: '$', why: N(n * d / 100) + ' faulty x ' + U(p * .6) + ' = ' + U(n * d / 100 * p * .6) + '.' }; },
      { q: 'Your line runs one shift and demand is above capacity. Cheapest first step?', o: ['Add a second shift on the machines you have', 'Buy a new factory', 'Raise prices 50%', 'Cut quality checks'], a: 0, why: 'A shift adds wages, not machines. Use existing capacity fully first.' },
      { q: 'A new supplier\'s samples are perfect and 25% cheaper. What protects you?', o: ['Independent batch tests and quality penalties in the contract', 'A handshake', 'Paying a year in advance', 'Buying more samples'], a: 0, why: 'Quality can fade after the first order. Verify every batch and make cheating expensive.' },
      { q: 'What does jidoka mean at Toyota?', o: ['Stopping production when a defect appears, so it is fixed at the source', 'Making as much as possible', 'Hiring cheap labor', 'Buying robots'], a: 0, why: 'Any worker can stop the line. Problems are solved, not passed on.' }
    ] },

  { track: 'factory', city: 'oil', title: 'Scale Up', sub: 'Bottlenecks, big buyers and debt', stake: { min: 8e7, max: 4e8 },
    goalText: 'Within 30 months, grow factory value plus cash minus debt to $45,000,000 (base size), starting from $10,000,000 and two water-heater lines.',
    learn: ['The bottleneck decides your output', 'Big-buyer power and supplier power', 'Debt, fixed and variable rates, and hedging'],
    uday: 'Houston. Bigger factory, bigger customers, bigger loans. CheapZilla will call. Rocket Faller already knows your name. This level is about not being squeezed, and not squeezing yourself with debt.',
    sim: { months: 30, cash: 10000000, lines: 2, cap: 15000, price: 95, mat: 48, crew: 30, wage: 4600, over: 250000, lineCost: 6000000, demand: 26000, growth: .08, goal: { val: 45000000 }, evp: .3 },
    fail: { cash: 'ggp', quality: 'boeing', profit: 'teslaprod', val: 'lego', _: 'ggp' }, win: 'teslaprod',
    lesson: [
      { t: 'The bottleneck rules the factory',
        b: '<p>In <b>The Goal</b> (1984), Eliyahu Goldratt tells the story of a plant manager who saves his failing factory by finding one thing: the <b>bottleneck</b>, the slowest step in the whole system.</p><p>A factory can only produce as fast as its slowest step. Speeding up any other step only builds piles of half-finished work. His five steps:</p><ul><li><b>Identify</b> the constraint.</li><li><b>Exploit</b> it: never let it stand idle.</li><li><b>Subordinate</b> everything else to it.</li><li><b>Elevate</b> it: invest to raise its capacity.</li><li><b>Repeat</b>: a new bottleneck will appear.</li></ul><p>Sometimes the bottleneck is not inside the factory at all. It may be demand (not enough buyers), cash, or workers.</p>',
        k: 'Find the slowest step. Fix only that. Then look again.',
        check: { q: 'Cutting makes 500 units an hour, welding 300, painting 450. How many finished units per hour?', o: ['300', '417', '450', '1,250'], a: 0, why: 'The slowest step, welding, sets the pace: 300.' } },
      { t: 'Big buyers, big power',
        b: '<p>Michael Porter\'s <b>Competitive Strategy</b> (1980) describes five forces that decide how profitable an industry is. Two of them hit factories hardest:</p><ul><li><b>Buyer power</b>: when one buyer takes a large share of your output, they can push your price down year after year. Giant retailers are famous for it.</li><li><b>Supplier power</b>: when one supplier controls something you need, they set your cost.</li></ul><p>A huge contract can fill idle machines, which is good when the price still covers your variable cost and part of your fixed cost. It becomes dangerous when the buyer becomes most of your sales. Then every negotiation is a threat.</p><p>Defend with data (know your exact cost), alternatives (other customers), and trades: offer what the buyer values, like a longer contract or reliable delivery, instead of simply cutting price.</p>',
        k: 'Take big orders. Never let one buyer own you.' },
      { t: 'Debt for machines',
        b: '<p>Factories buy expensive machines, usually with loans. Debt is useful: the machine pays for itself over years. Debt is also a fixed cost that never takes a month off.</p><span class="f">Interest coverage = Operating profit / Interest</span><p>Banks get nervous below about 3x. Below 1.5x, one bad quarter can mean you cannot pay.</p><ul><li><b>Fixed rates</b> cost a little more today and never surprise you.</li><li><b>Variable rates</b> look cheap and can double when the central bank raises rates.</li></ul><p>A sensible rule: borrow for an expansion only when demand for its output is proven, and when you could still pay the loan if sales fell for a while.</p>',
        k: 'Borrow for proven demand. Prefer rates that cannot surprise you.',
        check: { q: 'Operating profit is $1.2M a year and interest is $400,000. What is interest coverage?', o: ['0.33x', '1.6x', '3x', '4.8x'], a: 2, why: '1,200,000 / 400,000 = 3x.' } },
      { t: 'Prices you do not control',
        b: '<p>Steel, copper, plastic and freight move with world markets. Your profit can vanish because of a price you never set.</p><p>Tools to manage it:</p><ul><li><b>Locking prices</b> (hedging): agree a price for several months, paying a small premium. You give up the chance of cheaper materials to remove the risk of expensive ones.</li><li><b>Several suppliers</b> and some safety stock for critical parts.</li><li><b>Pass-through clauses</b> with customers, so big cost jumps can be shared.</li></ul><p>The 2021 global shortages of chips and shipping capacity taught many manufacturers that the cheapest supply chain is not the strongest one.</p>',
        k: 'Hedging costs a little to avoid losing a lot.' },
      { t: 'Operating leverage cuts both ways',
        b: '<p>Your factory now has high fixed costs: two lines, crews, loans. Above break-even, every extra unit is almost pure profit. In a downturn, the same structure works in reverse: sales fall 20% and profit can fall 60% or turn into a loss.</p><p>Strong manufacturers prepare in good years:</p><ul><li>Keep cash reserves for several months of fixed costs.</li><li>Use shifts and overtime to flex capacity before buying machines.</li><li>Keep customers loyal with quality, so they stay when cheaper rivals appear.</li></ul><p>When a giant starts a price war, you rarely win by cutting prices further. You win by being cheaper to run, better to deal with, or simply still there when they move on.</p>',
        k: 'Prepare for the bad year while the good year pays for it.' }
    ],
    exam: [
      r => { const a = r.pick([400, 500, 600]), b = r.pick([250, 300, 350]), c = r.pick([380, 420]);
        return { q: 'Step A makes ' + a + ' units an hour, step B ' + b + ', step C ' + c + '. How many finished units per hour?', num: Math.min(a, b, c), tol: .1, unit: '', why: 'The slowest step sets the pace: ' + Math.min(a, b, c) + '.' }; },
      r => { const o = r.pick([1200000, 1500000, 2000000]), i = r.pick([300000, 400000, 500000]);
        return { q: 'Operating profit is ' + U(o) + ' a year and interest is ' + U(i) + '. What is interest coverage? (one decimal)', num: o / i, tol: .06, unit: '', why: o + ' / ' + i + ' = ' + (o / i).toFixed(1) + 'x.' }; },
      r => { const q = r.pick([20000, 30000]), m = r.pick([40, 50]), up = r.pick([10, 20]);
        return { q: 'You use ' + N(q) + ' units of material a month at ' + U(m) + '. You locked the price; the market then rose ' + up + '%. How much did the lock save this month?', num: q * m * up / 100, tol: 1, unit: '$', why: N(q) + ' x ' + U(m) + ' x ' + up + '% = ' + U(q * m * up / 100) + '.' }; },
      r => { const a = r.pick([4, 6, 8]), t = r.pick([10, 12]);
        return { q: 'One buyer takes ' + a + ' million of your ' + t + ' million yearly sales. What share is that? (percent, whole number)', num: a / t * 100, tol: .6, unit: '%', why: a + ' / ' + t + ' = ' + Math.round(a / t * 100) + '%.' }; },
      { q: 'You improve the speed of a step that is NOT the bottleneck. What happens to output?', o: ['Almost nothing; work piles up before the bottleneck', 'It doubles', 'It falls to zero', 'Costs disappear'], a: 0, why: 'From The Goal: only improving the constraint raises the output of the whole system.' },
      { q: 'A bank offers a 3% variable-rate loan. What is the main risk?', o: ['The rate can rise sharply later', 'The rate can only fall', 'Variable loans cannot be repaid', 'There is no risk'], a: 0, why: 'Variable rates follow the market. Cheap today can be expensive next year.' },
      { q: 'A giant buyer asks for another 12% price cut. Best approach?', o: ['Negotiate with your cost data and trade something they value, like a longer contract', 'Accept every time', 'Insult them', 'Stop making products'], a: 0, why: 'Data and trades beat simple concessions, and other customers give you the power to say no.' }
    ] },

  { track: 'factory', city: 'rain', title: 'Going Public', sub: 'Grow fast enough for Wall Street', stake: { min: 4e8, max: 2.5e9 },
    goalText: 'Within 36 months, grow your battery-pack company to a public-market value plus cash minus debt of $787,500,000 (base size), starting from $50,000,000 and three lines.',
    learn: ['Why public markets pay higher multiples', 'Growth, profit and what investors reward', 'Governance, honesty and competing with giants'],
    uday: 'Seattle. Investors here will pay a fortune for a company that grows, and they will punish you the day it stops. If you reach the goal, your company goes public. Remember: the stock price is not the business. The business is the business.',
    sim: { months: 36, cash: 50000000, lines: 3, cap: 12000, price: 420, mat: 230, crew: 40, wage: 5200, over: 900000, lineCost: 20000000, demand: 34000, growth: .12, ipo: 1, goal: { val: 787500000 }, evp: .3 },
    fail: { cash: 'ggp', quality: 'boeing', profit: 'teslaprod', val: 'dotcom', _: 'enron' }, win: 'netflix',
    lesson: [
      { t: 'Private value and public value',
        b: '<p>A small private company might be valued at five to eight times its yearly profit. The same company listed on a stock exchange can be valued much higher. Why?</p><ul><li><b>Liquidity</b>: public shares can be sold any day, so investors accept a higher price.</li><li><b>Reach</b>: millions of investors, including big funds, can buy.</li><li><b>Growth stories</b>: public markets often pay a lot for expected future growth.</li></ul><p>A common measure is the price-to-earnings ratio:</p><span class="f">P/E = Share price / Earnings per share = Company value / Yearly profit</span><p>The cost of being public: strict reporting every quarter, outside shareholders, and a share price that reacts to every piece of news.</p>',
        k: 'Public markets pay more for profit, and demand more in return.',
        check: { q: 'A company earns $50M a year and trades at a P/E of 20. What is it worth?', o: ['$70M', '$250M', '$1B', '$2.5B'], a: 2, why: '50M x 20 = $1 billion.' } },
      { t: 'How an IPO works',
        b: '<p>An initial public offering (IPO) is the first sale of a company\'s shares to the public.</p><ul><li>Investment banks (underwriters) help set the price and sell the shares to big investors after a series of meetings called a roadshow.</li><li>The company sells new shares to raise money, which dilutes existing owners.</li><li>Founders and early investors usually agree to a <b>lock-up</b>, often around 180 days, during which they cannot sell.</li></ul><p>After the IPO the price moves with results and mood. Many companies that listed during booms, such as the dot-com era, later fell far below their first price when growth disappointed.</p>',
        k: 'An IPO is a starting line, not a finish line.' },
      { t: 'Growth versus profit',
        b: '<p>Investors pay for growth, but growth must eventually turn into cash. A company growing sales 40% a year while losing more each year is only valuable if there is a believable path to profit.</p><p>Healthy growth in a factory business comes from:</p><ul><li>Demand that is real and repeat, not bought with discounts.</li><li>Capacity added just ahead of proven demand.</li><li>Cost per unit falling as volume rises.</li><li>Quality high enough that customers stay.</li></ul><p>Expanding faster than quality, cash or demand allows is how many promising manufacturers have burned out.</p>',
        k: 'Grow as fast as quality and cash allow. Not faster.' },
      { t: 'Honesty under pressure',
        b: '<p>Public companies report results every quarter. Missing expectations can drop the share price sharply, and some managers have been tempted to "adjust" the numbers.</p><p>Enron, once one of America\'s most admired companies, collapsed in 2001 after years of accounting tricks hid its debts. Executives went to prison, and its auditor, Arthur Andersen, was destroyed.</p><p>Good governance is not paperwork. Independent directors, honest accounts and clear rules exist because the temptation is real. A bad quarter is survivable. Lost trust usually is not.</p>',
        k: 'Report the truth, especially when it hurts.' },
      { t: 'Competing with giants',
        b: '<p>Giants have money, brands and lawyers. They also have weaknesses. In <b>The Innovator\'s Dilemma</b> (1997), Clayton Christensen showed how successful companies often ignore smaller, cheaper or newer approaches because their best customers do not want them yet.</p><p>Giants sometimes use <b>predatory pricing</b>: selling below cost to drive rivals out, then raising prices. In the United States this can break antitrust law, which dates back to the Sherman Act of 1890, written partly in response to the oil monopolies of that era. It is hard to prove, so small firms must be ready to survive it.</p><p>Your defences: lower costs, better quality, loyal customers under contract, and enough cash to outlast a price war.</p>',
        k: 'Do not fight a giant where it is strong. Win where it is slow.' }
    ],
    exam: [
      r => { const p = r.pick([40, 60, 80]), pe = r.pick([15, 20, 25]);
        return { q: 'A company earns ' + p + ' million dollars a year and trades at a P/E of ' + pe + '. What is it worth, in millions?', num: p * pe, tol: .5, unit: '', why: p + ' x ' + pe + ' = ' + (p * pe) + ' million.' }; },
      r => { const own = r.pick([60, 70, 80]), sell = r.pick([10, 20, 25]);
        return { q: 'You own ' + own + '% of your company. In the IPO it sells new shares equal to ' + sell + '% of the company after the offering. What percent do you own afterwards? (one decimal)', num: own * (100 - sell) / 100, tol: .06, unit: '%', why: own + '% x (1 - ' + sell + '%) = ' + (own * (100 - sell) / 100).toFixed(1) + '%.' }; },
      r => { const e = r.pick([20, 30, 50]), m = r.pick([12, 15, 18]);
        return { q: 'Yearly profit before interest, tax and depreciation is ' + e + ' million and the market pays ' + m + 'x. Debt is 50 million. What is the value for shareholders, in millions?', num: e * m - 50, tol: .5, unit: '', why: e + ' x ' + m + ' - 50 = ' + (e * m - 50) + ' million.' }; },
      { q: 'What is a lock-up period?', o: ['A period after the IPO when insiders may not sell their shares', 'A time when the factory is closed', 'A loan with a fixed rate', 'The time to build a new line'], a: 0, why: 'Lock-ups, often around 180 days, stop insiders from selling straight after listing.' },
      { q: 'Why did Enron collapse?', o: ['Accounting tricks hid its debts until trust vanished', 'It grew too slowly', 'It paid too much tax', 'It had too many customers'], a: 0, why: 'When hidden debts came out, investors and lenders fled within weeks.' },
      { q: 'Which US law is the foundation of antitrust rules against monopolies?', o: ['The Sherman Act of 1890', 'The Banking Act of 2001', 'The Internet Act of 1995', 'The Factory Act of 1950'], a: 0, why: 'The Sherman Antitrust Act of 1890 was passed in the era of the great oil and railroad trusts.' },
      { q: 'A giant cuts prices below cost in your market. Best defence?', o: ['Keep costs low, keep customers under contract and keep cash to outlast it', 'Cut your price even further below cost', 'Sell immediately at any price', 'Lower quality to save money'], a: 0, why: 'Predatory pricing aims to drain your cash. Survive it, and win where the giant is slow.' }
    ] }
  ];

  BW.LEVELS.splice(4, 0, ...NEW);
  BW.LEVELS.forEach((L, i) => { L.id = i + 1; });
  /* funding ladder for the original Real Estate and Stock Market levels (now 11-16) */
  const FUND = { 11: { min: 1.5e9, max: 1e10, lp: 8 }, 12: { min: 4e9, max: 3e10, lp: 10 }, 13: { min: 1e10, max: 8e10, lp: 12 },
    14: { min: 2e10, max: 1.5e11, lp: 10 }, 15: { min: 4e10, max: 3e11, lp: 12 }, 16: { min: 8e10, max: 6e11, lp: 15 } };
  for (const id in FUND) BW.LEVELS[id - 1].stake = FUND[id];
})(window.BW);
