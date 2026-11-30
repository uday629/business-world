/* Business World - text for FaceBiz posts and news (all fictional, all about business).
   {co} company, {owner} owner, {city} city, {sector} sector, {pct} move, {px} price, {day} day. */
(function (BW) {
  'use strict';
  const T = BW.FEEDTEXT = {};

  /* ---- business events: a cause, a breaking story, the company's answer, the owner's reaction, an analyst view ---- */
  T.down = [
    { id: 'recall', cat: 'inspect', why: 'a safety defect in one product line', title: '{co} recalls a product line after a safety defect',
      body: ['{co} said it is pulling one product line from stores while engineers look for the cause. The defect was reported by a small number of customers, and the company expects refunds and a short pause in sales.', 'Analysts say the real cost depends on how quickly the fix arrives. Recalls that are handled openly tend to be forgiven by customers. Recalls that are hidden are not.'],
      co: 'We found a defect in one line. We are recalling it today and every customer will be refunded. Quality is not negotiable.', analyst: 'A recall of one line is a cost, not a collapse. Watch how many units are involved and how fast refunds are paid.' },
    { id: 'strike', cat: 'factory', why: 'a supplier strike that stopped parts deliveries', title: 'Supplier strike halts parts for {co}',
      body: ['Workers at a key supplier walked out, and {co} says deliveries of parts have stopped. Two production lines slowed within a day.', 'The company has asked other suppliers for emergency deliveries at a higher price. Economists remind readers that businesses that depend on one supplier carry this risk every day.'],
      co: 'A strike at one supplier has slowed our lines. We are sourcing from others and will keep customers informed on dates.', analyst: 'Single-supplier risk is old news until the day it happens. Margins will take a hit while the company pays up for substitutes.' },
    { id: 'lawsuit', cat: 'court', why: 'a customer lawsuit over hidden fees', title: 'Customers sue {co} over hidden fees',
      body: ['A group of customers has filed a lawsuit saying {co} charged fees that were not clear at the time of sale. The company says its terms were available and it will defend the case.', 'Lawsuits take months or years. Investors usually react to the headline first and the facts later, which is why prices can move before anything is proven.'],
      co: 'We believe our terms were clear and we will defend the case. If a customer was misled, we will make it right.', analyst: 'Until a court decides, nobody knows. The price is reacting to uncertainty, and uncertainty is the one thing markets always charge for.' },
    { id: 'exec', cat: 'desk', why: 'the sudden departure of a senior executive', title: 'Top executive leaves {co} suddenly',
      body: ['{co} confirmed that a senior executive has left with immediate effect. No successor has been named, and the company gave no detailed reason.', 'Sudden exits worry investors because they rarely come with an explanation. Sometimes it is a better job. Sometimes it is a sign of a disagreement the public has not heard about.'],
      co: 'We thank our colleague for the years of work. The team is in place and operations are unaffected.', analyst: 'The silence is what hurts, not the departure. A clear explanation in the next days would calm things quickly.' },
    { id: 'outlook', cat: 'bank', why: 'a lower outlook after demand slowed', title: '{co} cuts its outlook as demand slows',
      body: ['{co} lowered its expectations for the coming months, saying customers are ordering less and waiting longer to pay. The company expects lower profit than previously planned.', 'Customers delaying payments is a warning sign in any business. It means cash comes in slower while bills stay the same, and small firms feel it first.'],
      co: 'Demand is softer than we planned. We are cutting costs we control and protecting cash first.', analyst: 'Cutting guidance early is honest, and markets usually forgive honesty faster than surprises.' },
    { id: 'review', cat: 'inspect', why: 'a regulator review of its accounts', title: 'Regulators open a review of {co} accounts',
      body: ['A regulator has opened a routine review of how {co} reports some of its revenue. The company says it is cooperating fully and expects no change to its results.', 'A review is not a finding of wrongdoing. It is a request for documents. But a review near an earnings date tends to make traders nervous.'],
      co: 'We welcome the review and are sharing every record requested. Our accounts follow the rules.', analyst: 'A review is a question, not a verdict. Prices usually recover once the paperwork is clean.' },
    { id: 'cyber', cat: 'crime', why: 'a cyber attack on its systems', title: 'Cyber attack disrupts {co} systems',
      body: ['{co} says a cyber attack forced it to take part of its systems offline. Online orders were paused for several hours while technicians worked.', 'The company says customer payment details were not exposed, and it has asked outside experts to confirm that. Security specialists advise every business to keep offline backups and test them.'],
      co: 'We stopped the attack, restored from backups and are checking everything. Customer money and data are our first concern.', analyst: 'Firms with tested backups recover in hours. Firms without them recover in weeks. The market is guessing which one this is.' },
    { id: 'port', cat: 'ship', why: 'delays at a major port', title: 'Port delays strand {co} shipments',
      body: ['A backlog at a major port left several {co} shipments waiting on the dock. The company says deliveries to customers will be late by about a week.', 'Late shipments cost twice: customers cancel, and the firm pays extra to move stock by air or road. Importers say they are rerouting, which raises costs.'],
      co: 'Our goods are waiting at the port. We are adding trucks and air freight where it makes sense and will update customers directly.', analyst: 'Shipping delays are temporary, but the extra cost lands on this quarter.' }
  ];
  T.up = [
    { id: 'contract', cat: 'deal', why: 'a large multi-year contract', title: '{co} wins a multi-year contract',
      body: ['{co} announced a multi-year supply contract with a large customer. The company says the deal gives it steady orders and lets it plan hiring.', 'Long contracts are valuable because they make income predictable. Predictable income is easier to borrow against and easier to value.'],
      co: 'This contract is the result of years of reliable delivery. We will hire and invest to serve it well.', analyst: 'A big contract is good news, as long as the price leaves a margin. Watch the terms when they are published.' },
    { id: 'glow', cat: 'startup', why: 'a product that sold out within days', title: 'A hit product gives {co} a glow-up',
      body: ['{co} said its newest product sold out within days of launch, and stores are asking for more stock. Social media is full of customers showing it off.', 'Hits are hard to repeat, and production has to catch up before attention moves on. Marketing experts note that the cheapest advertising is a customer who tells a friend.'],
      co: 'We did not expect this much love. We are adding shifts to catch up, and we thank every customer who waited.', analyst: 'A sold-out launch proves demand. The test is whether the company can deliver at scale without cutting quality.' },
    { id: 'results', cat: 'surge', why: 'results that beat expectations', title: '{co} beats expectations and raises its outlook',
      body: ['{co} reported profit above what analysts expected and raised its outlook for the year. The company credited careful costs and steady demand.', 'Beating expectations matters because prices already include what people expected. A surprise, in either direction, is what makes the price move.'],
      co: 'A good quarter comes from small decisions made every day by our people. Thank you to the whole team.', analyst: 'A beat plus a higher outlook is the best combination. The question now is whether growth can last.' },
    { id: 'buy', cat: 'deal', why: 'an agreement to buy a smaller rival', title: '{co} agrees to buy a smaller rival',
      body: ['{co} said it will buy a smaller competitor in a cash and share deal. The company expects savings in purchasing and shipping once the two businesses are combined.', 'Mergers promise savings, but many fail because cultures clash or the price paid was too high. Analysts say the details of the price matter more than the headline.'],
      co: 'The two companies fit well: same customers, different strengths. We will protect jobs where people deliver value.', analyst: 'Deals look better at the announcement than a year later. The price paid will decide the result.' },
    { id: 'margin', cat: 'factory', why: 'cost cuts that lifted margins', title: 'Cost cuts lift {co} margins',
      body: ['{co} said recent changes in purchasing and logistics cut the cost of each unit sold. The company expects profit to grow even if sales are flat.', 'Improving margin is the quiet way to grow: you keep more of every dollar. It is also the hardest to see from the outside.'],
      co: 'We stopped paying for things customers never noticed. The savings are real, and quality is not touched.', analyst: 'Margin gains from real savings last. Margin gains from cutting quality do not.' },
    { id: 'upgrade', cat: 'bank', why: 'a rating upgrade by analysts', title: 'Analysts upgrade {co}',
      body: ['Several analysts raised their view on {co} after a stronger set of numbers and a cleaner balance sheet. They pointed to lower debt and better cash flow.', 'Upgrades move prices because many investors follow them. A sensible investor still checks the numbers behind the rating.'],
      co: 'We are glad analysts see the progress. We will keep doing the boring work that creates it.', analyst: 'Upgrades follow results, they rarely create them. Read the reasoning before you trade on the word.' },
    { id: 'plant', cat: 'factory', why: 'a new plant that will add jobs', title: '{co} opens a new plant in {city}',
      body: ['{co} opened a new plant in {city}, with jobs for several hundred people. The company says the plant cuts delivery times and lowers shipping costs.', 'New plants take years to repay their cost. Local officials welcomed the investment and promised faster permits for suppliers nearby.'],
      co: 'This plant means jobs here and faster service for our customers. We chose {city} because of the people.', analyst: 'Capacity is only an asset if the orders fill it. The first year of utilization will tell the story.' }
  ];
  /* stories that are false: only a channel with a poor record runs them, and the company denies them */
  T.fake = [
    { t: 'Sources: {co} chief executive is about to resign', b: 'Two people said to be close to the company claim the chief executive will step down within days. No official statement exists.', deny: '{co} denies the report: "The chief executive is at work and is not resigning. The report is false."' },
    { t: 'Insiders: {co} to be taken over in a secret bid', b: 'A rival is said to be preparing a surprise offer. The channel says it could not reach either company for comment.', deny: '{co} says it has received no offer: "There is no bid. Please do not trade on a rumor."' },
    { t: 'Unconfirmed: {co} hides a large loss', b: 'An unnamed source claims the company has not told investors about a large loss. No documents were shown.', deny: '{co} calls the story baseless: "Our accounts are audited. We will take legal advice."' },
    { t: 'Sources: {co} faces a surprise investigation', b: 'A source says officials are preparing to raid the company offices. The authorities have not commented.', deny: '{co} says it has not been contacted by any authority. "This is not true."' },
    { t: 'Insiders: {co} will lose its biggest customer', b: 'A person said to know the customer says orders will stop next month. The customer did not reply to questions.', deny: '{co} says the customer has confirmed the contract. "Nothing has changed."' }
  ];
  T.recover = ['Shares of {co} have steadied after the news. Traders say the first reaction was stronger than the facts.', 'The first shock at {co} is fading. Buyers returned slowly, and volumes are back to normal.', '{co} is still below where it was before the news. Analysts say the next test is the company\'s next report.'];
  T.upNote = ['Shares of {co} have held most of their gains. Analysts say sustainable gains need orders, not headlines.', '{co} is trading near its high. Some investors are taking profit, others are waiting for the next report.'];

  /* ---- character posts: each role posts about its own work. Title + a real paragraph. ---- */
  T.police = {
    police_01: [
      { t: 'How a tax review works', b: 'When your filing does not match other records, we ask you for documents. We compare reported income with bank records, contracts and invoices. The easiest way to pass a review is the boring one: keep every receipt and every contract, and file on time. Cleverness without paper becomes a problem, honest records become a defense.' },
      { t: 'Bribery is a crime, and so is offering', b: 'Offering money to an official in exchange for a favor is a crime even if the official refuses. If the official accepts, both sides are in trouble, and these cases tend to come out years later through a letter, a bank record or a colleague. If you were pressured to pay, tell us.' },
      { t: 'Self-dealing from a foundation', b: 'A private foundation must give its money to charity. Paying yourself, a relative or your own company from it is self-dealing, and it comes with penalty taxes and criminal exposure. If you are unsure whether a payment is allowed, ask a lawyer before the money moves, not after.' }
    ],
    police_02: [
      { t: 'Refund disputes: what we need from you', b: 'When a customer says a refund was refused, we ask the seller for three things: the written policy at the time of sale, the order record and any messages. A clear refund policy on your page protects you more than any argument after the fact. Most complaints we close are closed on the paper.' },
      { t: 'Fake invoices cost small shops thousands', b: 'A common scam sends a small shop an invoice for a service it never ordered, hoping the bill gets paid without checking. Before you pay any invoice, match it to an order or a contract. If you cannot match it, call the sender using a number you found yourself, not the one on the bill.' },
      { t: 'Spotting an investment scam', b: 'Guaranteed returns, a fast deadline, a secret insider and a request to send money first. Real investments can lose money, and real offers give you time and a written agreement. If an offer fits four of these four, it is almost certainly a scam. Report it and keep the messages.' }
    ],
    police_03: [
      { t: 'Business permit season: check yours', b: 'Many owners get fined each year for a permit that quietly expired. Check the date on every license for your shop, vehicles and signs, and set a reminder one month ahead. A permit renewal costs little. A fine, plus the day you spend dealing with it, costs much more.' },
      { t: 'Workplace safety: the five-minute checklist', b: 'Clear exits, working fire extinguishers, no loose wiring, wet floors marked, and a first-aid kit anyone can find. These five points cover most of the complaints we see. A five-minute walk each Monday is cheaper than a safety inspection and far cheaper than an accident.' },
      { t: 'Signs and displays: what needs a permit', b: 'Hanging a sign over the pavement or placing a stand on the street usually needs approval. Owners are often surprised because the neighbor next door has one. Ask before you build. It is easier to get a permit than to remove a finished sign.' }
    ]
  };
  T.lawyer = {
    lawyer_01: [
      { t: 'Put it in writing: contracts for small deals', b: 'A good contract states who does what, by when, for how much, and what happens if something goes wrong. Most small disputes I handle start with a handshake and a different memory of it. One page, signed by both sides, would have prevented almost all of them.' },
      { t: 'What to do when a complaint lands on your desk', b: 'Do not ignore it, and do not argue by message. Collect the order record, your policy and any messages, then answer within the deadline. Deadlines matter: a case ignored can turn into a fine with penalties, even when the original complaint was weak.' },
      { t: 'Terms and conditions are a shield, not a trap', b: 'Clear terms about delivery times, returns and who pays for what protect both you and your customer. Write them in plain language, show them before the sale, and keep a copy of the version that applied on the day. A hidden fee in a long text will not survive a judge.' }
    ],
    lawyer_02: [
      { t: 'Tax planning is legal, tax games are not', b: 'Giving to charity, using depreciation on property, and borrowing against assets are legal tools with rules. Hiding income, using a foundation to pay yourself, or inventing expenses is not planning, it is a crime. The difference is almost always paper: a real reason, a real record, and a clear benefit.' },
      { t: 'Foundations must give, not just hold', b: 'A private foundation is expected to pay out about five percent of its assets each year for charitable purposes, and the penalty for falling short is a tax on the missing amount. A foundation is a way to give with structure. It is not a place to park your money.' },
      { t: 'Why I review a tax plan before you file', b: 'A one-hour review costs far less than a dispute. I look at the moves you made, the reason for each one and the paper behind it. When a plan has a hole, it is easier to fix it in March than to explain it to an auditor in October.' },
      { t: 'Borrowing instead of selling', b: 'Some owners borrow against shares rather than sell them, to avoid paying tax on a gain. It can work, but the loan has interest, and if prices fall the lender can force a sale at the worst moment. Know your margin level before you borrow.' }
    ],
    lawyer_03: [
      { t: 'Why records beat memory in court', b: 'A judge decides from facts, not from confidence. A dated email, a signed receipt or a bank record beats a clear memory every time. If you think a dispute might end up in court, start saving paper now, before anyone is angry.' },
      { t: 'What a cross-examination actually does', b: 'It tests whether a claim holds up when someone asks small, specific questions. A weak claim falls apart on dates and numbers. A strong claim survives because the paper agrees with the story. The best prepared side usually wins, regardless of who is louder.' },
      { t: 'Settle or fight?', b: 'Settling saves time and cost, and fighting is worth it only if the facts are on your side. I tell clients honestly how strong their case looks. If it is weak, a settlement at a lower number is often the smartest win available.' }
    ]
  };
  T.judge = [
    { t: 'How a ruling is written', b: 'Every ruling states the facts found, the rule that applies and the reasoning that connects them. If the reasoning is missing, the ruling is incomplete. I publish mine so anyone can check whether facts, or something else, decided the case.' },
    { t: 'Why I do not discuss pending cases', b: 'A court that talks privately to one side is no longer neutral. I decline messages about cases, from everyone, and gifts, from everyone. If you have something to say, say it in the courtroom where both sides can hear it.' },
    { t: 'Records beat confidence', b: 'People often arrive sure of their story. What I need is a document with a date on it. Owners who keep their paperwork in order shorten their own hearings, and almost always do better.' },
    { t: 'Neutral does not mean cold', b: 'I listen to both sides with the same attention and the same patience. A neutral judge is not an indifferent one. The goal is a ruling a stranger could read and agree was fair.' }
  ];
  /* a reporter\'s own voice, behind the story */
  T.reporter = [
    { t: 'Behind the story: {co}', b: 'I spent the morning calling people close to {co}. Here is what I can say with confidence: {fact}. Here is what I cannot yet confirm: how long it will last. I will keep checking and tell you when I know.' },
    { t: 'What I am watching today', b: 'Three things move markets on days like this: orders, costs and nerves. I am watching {co} for the first two, and the rest of the market for the third. If a story sounds too good, I check a second source before I post it.' },
    { t: 'A note on sources', b: 'Readers ask how I decide what to report. If two independent sources agree, I run it. If one source says it, I say so. If nobody will put a name on it, I wait. Rumors travel faster than facts, and I would rather be second and right.' }
  ];
  /* company pages by sector word */
  T.company = [
    { t: 'We are hiring in {city}', b: '{co} is opening new roles across operations and sales. If you like fast work and clear numbers, send us your application. We pay on time and we write job descriptions that match the job.' },
    { t: 'Today\'s share price: {px}', b: 'Shares of {co} closed at {px}, a move of {pct} on the day. We do not comment on daily moves. We report each quarter, and our next update is on the calendar.' },
    { t: 'Customer story of the week', b: 'A customer in {city} told us that switching to {co} saved their business about a day of work every week. We read every message and we use the complaints to improve. If something went wrong for you, write to us.' },
    { t: 'How we price', b: 'We set prices from our costs plus a margin we are willing to defend in public. When costs rise, we try to absorb the first part and pass on only what we must. We will say it plainly when we change a price.' },
    { t: 'Safety and quality update', b: 'Every week our teams in {city} check the lines for quality and safety. We keep the checklist, the dates and the names of the people who signed off. If anything slips, we stop the line first and explain second.' },
    { t: 'Giving back this month', b: '{co} gave a share of this month\'s profit to local food banks and training programs in {city}. We keep a record of every donation, because a gift without a record is a story, not an accounting entry.' }
  ];
  /* politicians and the president (current laws are added by the code) */
  T.polit = {
    politician_01: [
      { t: 'Tax must be simple and fair', b: 'Every owner should be able to explain their tax bill to a friend. When a rule needs a lawyer to read it, the rule is the problem. My committee is working on shorter forms and fewer special cases.' },
      { t: 'On banks and small business loans', b: 'Banks lend when they believe they will be paid back. Small owners need clear rules and fair rates, and banks need predictable ones. I am asking regulators for numbers on how many small loans were refused this year.' }
    ],
    politician_02: [
      { t: 'Permits in thirty days', b: 'A new business should know within a month whether it can open. In my state, we are cutting the steps to get a permit, and publishing the time each office takes. If a form is slow, you will see whose desk it sits on.' },
      { t: 'Small business grants: why they matter', b: 'A small grant can be the difference between a bakery that opens and one that never does. I am asking the President to keep grants alive, with a rule that they go to businesses that are actually operating.' }
    ],
    politician_03: [
      { t: 'On tariffs and trade', b: 'Tariffs protect young factories and raise prices for importers and shoppers. There is no free option. My committee is publishing, for each tariff, who gains and who pays, so you can judge the trade for yourself.' },
      { t: 'Farmers, factories and shipping', b: 'Our farmers need open markets, our factories need fair competition, and our ports need reliability. Trade policy has to balance all three, and I hear from all three every week.' }
    ],
    president: [
      { t: 'A message on the economy', b: 'Jobs, prices and fair rules are the three things I hear about the most. I will keep listening to owners, workers and the people who write the budget, and I will explain every decision in public.' },
      { t: 'Why I read the budget myself', b: 'A law is a promise. Before I sign one, I want to know what it costs, who pays and what happens if it does not work. I will not make a promise I cannot afford to keep.' }
    ]
  };
  /* context sentences used under ordinary headlines */
  T.context = {
    surge: ['Traders pointed to strong orders and steady costs. Analysts caution that fast gains can fade just as fast, so check the numbers behind the move.'],
    crash: ['Sellers outnumbered buyers through the day. Analysts say a fall on thin news can reverse, and a fall on real news usually does not.'],
    factory: ['Production changes ripple through suppliers, shippers and the stores that wait for stock. Managers say communication with customers matters as much as the fix.'],
    bank: ['Lending rules decide which small businesses can grow. When credit tightens, the weakest balance sheets feel it first.'],
    tax: ['Owners who keep records all year file faster and pay less in penalties. Accountants say the best time to plan taxes is before the year ends.'],
    charity: ['Giving works best with a plan and a record. Tax advisers note that a gift must be real to count, and a foundation has rules about how much it must give each year.'],
    farm: ['Weather, feed costs and prices decide a farm\'s year. Cooperatives say selling direct to buyers keeps more of the margin at home.'],
    energy: ['Energy costs sit inside almost every price. Businesses that track their fuel and power bills find savings quickly.'],
    startup: ['Most young companies fail on cash, not ideas. Investors say a clear plan for the next twelve months is worth more than a big forecast.'],
    retail: ['Small shops compete on service and trust. Owners say loyal regulars are the best defense when a bigger store opens nearby.'],
    inspect: ['Inspections reward owners who prepare. A written checklist and dated records make a visit short and calm.'],
    crime: ['Fraud targets the rushed and the trusting. Police advise owners to check every invoice and every offer against a record they already hold.'],
    politics: ['Changes in tax, tariffs or grants reach every owner sooner or later. Business groups ask lawmakers for clear rules and fair notice.'],
    court: ['Courts decide from documents. Lawyers say the side with the cleaner records usually wins.'],
    city: ['Local business activity shapes jobs and rents. Chambers of commerce say a steady permit process is the best way to help small firms.'],
    default: ['Business conditions change quickly, and owners who track their numbers weekly react faster than those who wait for the quarter.']
  };
})(window.BW);
