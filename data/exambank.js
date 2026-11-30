/* Business World - exam bank: ~200 extra questions. d = difficulty (e easy, m medium, h hard). Marks are equal per question (20 questions = 5 marks each, 100 total).
   BW.EXAMGEN.general = questions about marketing, selling, habits, negotiation and money that any level can draw on.
   BW.EXAMGEN.byLevel[id] = extra questions for that level. Exams mix own-level, earlier-level and general questions and avoid repeats. */
(function (BW) {
  'use strict';
  const Q = (d, q, a, b, c, e, why) => ({ d: d, q: q, o: [a, b, c, e], a: 0, why: why });
  const G = BW.EXAMGEN = { general: [], byLevel: {} };
  G.general = [
    Q('e', 'In the Value Equation from $100M Offers, which two parts should you make SMALLER to raise value?', 'Time delay, and effort and sacrifice', 'Dream outcome, and perceived likelihood', 'Price, and profit', 'Reach, and frequency', 'Customers want results fast and with little effort. Dream outcome and belief in success should go up.'),
    Q('e', 'What are the four ways to get leads in the Core Four?', 'Warm outreach, free content, cold outreach, paid ads', 'Radio, TV, print, billboards', 'Email, SMS, fax, post', 'Discounts, coupons, sales, bundles', 'The Core Four combine warm or cold audiences with one-to-one or one-to-many messages.'),
    Q('e', 'The Mom Test says a compliment from a friend about your idea is:', 'Bad data, because it costs them nothing', 'Strong proof of demand', 'A sales order', 'A legal commitment', 'Compliments and fluff feel nice but do not show that anyone will pay.'),
    Q('e', 'In StoryBrand, who is the hero of the story?', 'The customer', 'Your brand', 'The founder', 'The competitor', 'The customer wants something and your brand is the guide who helps them get it.'),
    Q('e', 'Pay yourself first means:', 'Move a share of your income to savings before you spend', 'Spend on yourself before bills', 'Take a loan to pay yourself', 'Pay staff before suppliers', 'The saved part comes out first so there is always something left.'),
    Q('e', 'A habit loop has which four parts?', 'Cue, craving, response, reward', 'Plan, do, check, act', 'Goal, effort, result, praise', 'Time, place, tool, partner', 'The four laws of behavior change follow the four steps of the loop.'),
    Q('e', 'Which is a vanity metric?', 'Total page views', 'Paying customers this week', 'Repeat purchase rate', 'Profit per order', 'Page views look big but do not show that anyone paid.'),
    Q('e', 'Jab, jab, jab, right hook means:', 'Give value several times before you ask for the sale', 'Attack competitors on social media', 'Post ads every hour', 'Offer discounts then raise prices', 'Useful content builds trust before a direct sales message.'),
    Q('e', 'What does MVP mean in The Lean Startup?', 'Minimum viable product', 'Most valuable player', 'Maximum value price', 'Major venture plan', 'It is the smallest version that lets you learn from real customers.'),
    Q('e', 'Which of these is a liability in Rich Dad Poor Dad terms?', 'Something that takes money out of your pocket each month', 'A rental that pays you a profit', 'A share that pays dividends', 'A business with growing sales', 'A liability costs you money, an asset puts money in.'),
    Q('e', 'Which of the six persuasion levers is "people copy what others do"?', 'Social proof', 'Scarcity', 'Authority', 'Liking', 'Real reviews and customer counts reduce doubt.'),
    Q('e', 'In Never Split the Difference, mirroring means:', 'Repeating the last few words the other person said, as a question', 'Copying their body language exactly', 'Agreeing with everything', 'Splitting the price in half', 'Mirroring encourages them to explain and shows you are listening.'),
    Q('m', 'A startup spends heavily building a full product before asking customers. What is the main risk named by The Lean Startup?', 'Building something nobody wants', 'Having too many features', 'Paying too much tax', 'Hiring too slowly', 'Validated learning comes from real customer behavior, not from effort.'),
    Q('m', 'Which question is best for a customer interview?', 'When did you last have this problem and what did you do?', 'Would you buy this if I built it?', 'Do you think my idea is good?', 'Would you pay $50 for it one day?', 'Specific past facts are reliable. Opinions about the future are not.'),
    Q('m', 'You want to test whether people will pay before building. Which is the best first step?', 'Offer it to ten real prospects and ask for a deposit', 'Run a survey among friends', 'Design a logo', 'Rent an office', 'Money or a firm commitment is proof. Friends\' opinions are not.'),
    Q('m', 'A message talks only about your company history. Which StoryBrand rule does it break?', 'The customer is the hero', 'Use a long headline', 'Show a price', 'Avoid calls to action', 'Customers want to see themselves in the story.'),
    Q('m', 'Why does Zero to One say competition is overrated?', 'In a crowded market profits are competed away', 'Competition makes products worse', 'Competitors always copy', 'Customers dislike choice', 'A business with a unique position can earn lasting profit.'),
    Q('m', 'Which action is the best use of the two-minute rule?', 'Shrink a new habit until it takes two minutes, then repeat it daily', 'Work for two minutes then quit', 'Reply to emails in two minutes', 'Limit meetings to two minutes', 'Starting small makes the habit easy to repeat.'),
    Q('m', 'A competitor offers a 20 percent discount. Which response fits the Value Equation best?', 'Raise perceived value: proof, guarantee, speed, ease', 'Cut price by 30 percent', 'Ignore customers', 'Raise price without changing anything', 'Value has four levers and price is only one of them.'),
    Q('m', 'You send 200 copied cold messages and get no replies. What is the most useful change?', 'Send fewer, personal messages that name something specific about each person', 'Send 2,000 messages', 'Remove the offer', 'Wait a year', 'Relevance beats volume in cold outreach.'),
    Q('m', 'Which is a trigger in the STEPPS idea?', 'Linking your product to something people meet every day', 'Making the logo larger', 'A long sales page', 'A higher price', 'Frequent cues remind people to talk about your product.'),
    Q('m', 'A founder asks the team "What would make this a bad idea?" before launching. This is called:', 'Farming for dissent', 'Micromanaging', 'Cold outreach', 'Anchoring', 'Asking for disagreement early prevents costly mistakes.'),
    Q('m', 'Compounding works best when:', 'You give it a long time and do not break the chain', 'You change plans every month', 'You take big risks early', 'You spend the gains', 'Most of the growth comes late.'),
    Q('m', 'Which saving habit best matches the Babylon parable?', 'Set aside at least a tenth of earnings first, then live on the rest', 'Save whatever is left at month end', 'Borrow to invest', 'Spend first and save later', 'Pay yourself first.'),
    Q('m', 'Customer lifetime profit is $90 and it costs $60 to win a customer. What is the LTV to CAC ratio?', '1.5', '0.67', '3', '30', '90 / 60 = 1.5, well under the common target of 3.'),
    Q('m', 'A store gets 1,000 visitors and 20 buy. The average profit per order is $25. What is the profit per visitor?', '$0.50', '$5', '$25', '$2.50', '20 x 25 = $500, divided by 1,000 visitors = $0.50.'),
    Q('m', 'In negotiation, which words show the other side feels understood?', '"That\'s right"', '"You\'re right"', '"Maybe"', '"No deal"', 'Hearing "that\'s right" means your summary captured their view.'),
    Q('m', 'Which is best for building trust with a new customer?', 'Real reviews and clear results', 'A bigger discount', 'Loud adverts', 'A longer contract', 'Proof lowers perceived risk.'),
    Q('m', 'A keystone habit is:', 'A habit that triggers changes in many other habits', 'The last habit you form', 'A habit done at night', 'A habit that costs money', 'Changing one key habit can lift an entire system.'),
    Q('m', 'What is a pivot in The Lean Startup?', 'A change in strategy that keeps what you learned', 'Quitting the business', 'A price cut', 'Hiring a new CEO', 'You keep the learning and change one major part.'),
    Q('h', 'Your ad costs $30 to win one customer who buys once for $50 with $20 gross profit and rarely returns. What should you do?', 'Fix the offer or retention before spending more', 'Double the ad budget', 'Raise the ad bid', 'Cut product quality', 'Each customer loses $10. Scaling would multiply the loss.'),
    Q('h', 'A negotiator wants to avoid triggering defensiveness. Which question is best?', 'How am I supposed to do that?', 'Why won\'t you agree?', 'Will you sign now?', 'Do you accept?', 'Calibrated how and what questions give control without confrontation.'),
    Q('h', 'A business has 3 customers: A gives 70 percent of revenue, B 20 percent, C 10 percent. What is the key risk?', 'Concentration: losing A would end most of the revenue', 'Too many customers', 'Prices too high', 'Staff too motivated', 'Over-dependence on one customer is a classic risk.'),
    Q('h', 'A company grows 10 percent a month for 12 months. Roughly how many times larger is it?', 'About 3.1 times', 'About 1.2 times', 'About 12 times', 'About 120 times', '1.1^12 is about 3.14.'),
    Q('h', 'You improve ten parts of your process by 1 percent each, and they multiply. About what total gain results?', 'About 10.5 percent', 'About 1 percent', 'About 100 percent', 'About 5 percent', '1.01^10 is about 1.105. Small gains compound.'),
    Q('h', 'A founder wants to start from why. Which sentence best fits?', '"We believe every family should come home to a dry house."', '"We sell plumbing services."', '"We are the best in town."', '"Call us at any time."', 'A belief about the customer\'s world is a why, not a product list.'),
    Q('h', 'A parable says gold flees from those who invest in what they do not understand. Which modern rule matches?', 'Stay inside your circle of competence', 'Always chase the hottest trend', 'Never save', 'Borrow as much as possible', 'Knowing what you own reduces the risk of costly errors.'),
    Q('h', 'A business keeps asking friends for opinions and gets only praise. Which method fixes this?', 'Ask about past specifics and ask for a commitment', 'Ask more friends', 'Ask louder', 'Stop asking', 'The Mom Test aims to get facts and commitments, not compliments.'),
    Q('h', 'Which pair best describes warm and cold outreach?', 'Warm: people who know you. Cold: strangers.', 'Warm: email. Cold: phone.', 'Warm: paid. Cold: free.', 'Warm: online. Cold: offline.', 'Audience temperature depends on whether they already know you.'),
    Q('h', 'The author of Atomic Habits says a goal differs from a system because:', 'A system is the process that produces results, a goal is the target', 'A goal is more important', 'Systems are only for sports', 'A goal has no deadline', 'Focus on the process you can repeat.')
  ];

  /* number generators: every attempt gets different values, so these never repeat exactly */
  const $ = n => '$' + Math.round(n).toLocaleString('en-US');
  const R2 = x => Math.round(x * 100) / 100;
  const GN = (d, fn) => { fn.d = d; return fn; };
  G.general.push(
    GN('e', r => { const c = r.pick([8, 12, 15, 20, 24, 30]), m = r.pick([25, 40, 50, 60, 100]), a = c * (1 + m / 100); return { q: 'A product costs you ' + $(c) + ' and you add a ' + m + '% markup. What is the selling price?', num: a, tol: .02, unit: '$', why: c + ' x ' + (1 + m / 100) + ' = ' + $(a) + '.' }; }),
    GN('e', r => { const p = r.pick([40, 60, 80, 120, 250]), d = r.pick([10, 15, 20, 25, 30]), a = p * (1 - d / 100); return { q: 'A $' + p + ' item gets a ' + d + '% discount. What is the new price?', num: a, tol: .02, unit: '$', why: p + ' x ' + (1 - d / 100) + ' = ' + $(a) + '.' }; }),
    GN('e', r => { const rev = r.pick([2000, 5000, 8000, 12000]), c = rev * r.pick([.5, .6, .7, .8]), a = (rev - c) / rev * 100; return { q: 'Sales were ' + $(rev) + ' and total costs were ' + $(c) + '. What is the profit margin (percent)?', num: a, tol: .1, unit: '%', why: '(' + rev + ' - ' + c + ') / ' + rev + ' = ' + R2(a) + '%.' }; }),
    GN('e', r => { const o = r.pick([40, 50, 80, 120]), v = o * r.pick([20, 25, 30, 45]), a = v / o; return { q: 'You had ' + o + ' orders worth ' + $(v) + ' in total. What is the average order value?', num: a, tol: .02, unit: '$', why: v + ' / ' + o + ' = ' + $(a) + '.' }; }),
    GN('e', r => { const rent = r.pick([800, 1200, 1500, 2200]), n = r.pick([3, 5, 6, 8]), a = rent * n; return { q: 'A tenant pays ' + $(rent) + ' a month. How much rent is that over ' + n + ' months?', num: a, tol: 0, unit: '$', why: rent + ' x ' + n + ' = ' + $(a) + '.' }; }),
    GN('m', r => { const f = r.pick([30000, 45000, 60000, 90000]), p = r.pick([30, 40, 50, 60]), v = p * r.pick([.4, .5, .6]), a = Math.ceil(f / (p - v)); return { q: 'Fixed costs are ' + $(f) + ' a month, the price is ' + $(p) + ' and variable cost is ' + $(v) + ' per unit. How many units are needed to break even?', num: a, tol: 1, unit: 'units', why: f + ' / (' + p + ' - ' + v + ') = ' + a + ' units.' }; }),
    GN('m', r => { const p = r.pick([2000, 5000, 10000]), g = r.pick([5, 8, 10, 12]), y = r.pick([2, 3]), a = p * Math.pow(1 + g / 100, y); return { q: 'You invest ' + $(p) + ' at ' + g + '% a year for ' + y + ' years with no withdrawals. What is it worth?', num: a, tol: .01, unit: '$', why: p + ' x ' + (1 + g / 100) + '^' + y + ' = ' + $(a) + '.' }; }),
    GN('m', r => { const c = r.pick([20, 30, 45, 60]), l = c * r.pick([2, 3, 4, 5]), a = l / c; return { q: 'A customer costs ' + $(c) + ' to win and brings ' + $(l) + ' of lifetime profit. What is the LTV to CAC ratio?', num: a, tol: .05, why: l + ' / ' + c + ' = ' + R2(a) + '.' }; }),
    GN('m', r => { const d = r.pick([20, 25, 40, 50]), a = d / (100 - d) * 100; return { q: 'An investment falls ' + d + '%. What percent gain is needed to get back to the start?', num: a, tol: .3, unit: '%', why: d + ' / ' + (100 - d) + ' = ' + R2(a) + '%.' }; }),
    GN('m', r => { const c = r.pick([40, 60, 90]), m = r.pick([10, 15, 20, 30]), a = c / m; return { q: 'It costs ' + $(c) + ' to win a customer who gives ' + $(m) + ' of profit a month. In how many months do you earn the cost back?', num: a, tol: .05, unit: 'months', why: c + ' / ' + m + ' = ' + R2(a) + ' months.' }; }),
    GN('m', r => { const b = r.pick([90, 100, 110, 120, 130]), a = b / 160 * 100; return { q: 'A consultant works 160 hours and bills ' + b + ' of them. What is their utilization (percent)?', num: a, tol: .5, unit: '%', why: b + ' / 160 = ' + R2(a) + '%.' }; }),
    GN('m', r => { const n = r.pick([12000, 15000, 18000, 24000]), pr = r.pick([150000, 200000, 240000, 300000]), a = n / pr * 100; return { q: 'A property earns NOI of ' + $(n) + ' a year and costs ' + $(pr) + '. What is the cap rate (percent)?', num: a, tol: .05, unit: '%', why: n + ' / ' + pr + ' = ' + R2(a) + '%.' }; }),
    GN('m', r => { const d = r.pick([10, 12, 15, 20]), t = r.pick([5, 7, 10]), s = r.pick([20, 30, 40]), a = d * t + s; return { q: 'You sell ' + d + ' units a day, supply takes ' + t + ' days and you keep ' + s + ' units of safety stock. At what stock level do you reorder?', num: a, tol: 0, unit: 'units', why: d + ' x ' + t + ' + ' + s + ' = ' + a + '.' }; }),
    GN('h', r => { const n = r.pick([100, 120, 150]), pr = r.pick([20, 25, 30]), c = pr / 2, up = r.pick([10, 20]), lose = r.pick([10, 20, 30]), a = Math.round(n * (1 - lose / 100)) * (pr * (1 + up / 100) - c); return { q: 'You sell ' + n + ' units at ' + $(pr) + ' with a unit cost of ' + $(c) + '. You raise the price by ' + up + '% and lose ' + lose + '% of buyers. What is the new profit?', num: a, tol: 1, unit: '$', why: 'Buyers: ' + Math.round(n * (1 - lose / 100)) + '. New margin: ' + R2(pr * (1 + up / 100) - c) + '. Profit = ' + $(a) + '.' }; }),
    GN('h', r => { const sold = r.pick([10, 15, 20, 25]), fut = r.pick([10, 20]), a = 100 * (1 - sold / 100) * (1 - fut / 100); return { q: 'You own 100% of a company. You sell ' + sold + '% to one investor, then ' + fut + '% of the remaining company to another. What percent do you own now?', num: a, tol: .1, unit: '%', why: '100 x ' + (1 - sold / 100) + ' x ' + (1 - fut / 100) + ' = ' + R2(a) + '%.' }; }),
    GN('h', r => { const l = r.pick([120000, 180000, 240000]), i = r.pick([5, 6, 7.5]), a = l * i / 100 / 12; return { q: 'A loan of ' + $(l) + ' at ' + i + '% a year is interest-only. What is the monthly interest payment?', num: a, tol: 1, unit: '$', why: l + ' x ' + (i / 100) + ' / 12 = ' + $(a) + '.' }; }),
    GN('h', r => { const pr = r.pick([150000, 250000, 400000]), m = r.pick([2.5, 3, 4]), a = pr * m; return { q: 'A business earns ' + $(pr) + ' profit a year and similar businesses sell for ' + m + ' times profit. What is it worth?', num: a, tol: 1, unit: '$', why: pr + ' x ' + m + ' = ' + $(a) + '.' }; })
  );

  const L = (id, arr) => { G.byLevel[id] = arr; };
  L(1, [
    Q('e', 'You have time but no money. Where should you find your first customers?', 'People you can contact directly', 'Paid billboards', 'A big warehouse', 'A loan', 'Time-based outreach costs nothing.'),
    Q('e', 'Price should be based mostly on:', 'The value the buyer expects', 'Your cost only', 'Your rival\'s age', 'The color of the logo', 'Cost sets your floor, value sets what is possible.'),
    Q('e', 'Profit equals:', 'Revenue minus all costs', 'Revenue minus tax only', 'Cash in the bank', 'Sales count', 'Profit is what is left after all costs.'),
    Q('e', 'A 10 percent price rise with no loss of buyers will:', 'Raise profit by more than 10 percent', 'Lower profit', 'Not change profit', 'Raise cost', 'The extra price falls straight to profit.'),
    Q('m', 'You sell 100 units at $20 with $12 cost. A $2 discount lifts sales to 130. Compared with before, profit:', 'Falls from $800 to $780', 'Rises to $1,040', 'Stays at $800', 'Falls to $600', '130 x 6 = 780, versus 100 x 8 = 800.'),
    Q('m', 'Which offer is stronger?', 'Results in 7 days or your money back', 'Cheapest in town', 'We try our best', 'Call us', 'A guarantee and speed raise value.'),
    Q('m', 'A shipping fee surprises buyers at checkout. What is the likely effect?', 'More people abandon the cart', 'Higher repeat sales', 'More reviews', 'No effect', 'Hidden costs reduce trust and conversion.'),
    Q('m', 'Why test with a small first order of stock?', 'To learn demand before spending more', 'To avoid all risk', 'To get a bigger discount', 'To impress suppliers', 'Small tests limit loss.'),
    Q('h', 'A product costs $9 to make, $4 to ship, and the processor takes 2.9 percent + $0.30 on a $29 sale. Profit per order?', '$14.86', '$16', '$12.50', '$15.99', '29 - 9 - 4 - (0.841 + 0.30) = 14.86.'),
    Q('h', 'You get 5 replies from 50 messages, and 1 buys. What is the sale rate per message?', '2 percent', '10 percent', '20 percent', '0.2 percent', '1 / 50 = 2 percent.')
  ]);
  L(2, [
    Q('e', 'CAC stands for:', 'Customer acquisition cost', 'Cash after costs', 'Company asset cost', 'Capital and credit', 'It is what you spend to win one customer.'),
    Q('e', 'LTV stands for:', 'Lifetime value', 'Last time visit', 'Low-tier volume', 'Loan to value', 'It is the profit a customer brings over their whole time with you.'),
    Q('e', 'A common rule of thumb for LTV to CAC is:', 'At least 3 to 1', '1 to 3', '1 to 1', '10 to 1 maximum', 'Under 3 leaves little margin for other costs.'),
    Q('e', 'As you scale ads on the same audience, cost per customer usually:', 'Rises', 'Falls', 'Stays the same', 'Disappears', 'The best prospects are reached first.'),
    Q('m', 'CAC is $40 and monthly profit per customer is $10. Payback time is:', '4 months', '1 month', '40 months', '2 months', '40 / 10 = 4.'),
    Q('m', 'Which action increases LTV?', 'Add a useful repeat product or subscription', 'Cut quality', 'Raise ad spend', 'Hide fees', 'Selling more over time raises lifetime profit.'),
    Q('m', 'Ad spend is $2,000 and brings 40 customers. LTV is $120. Profit from this campaign (ignoring other costs) is:', '$2,800', '$4,800', '$2,000', '-$800', '40 x 120 = 4,800 minus 2,000 = 2,800.'),
    Q('m', 'Why test two ad versions at once?', 'To learn which one works better with the same audience', 'To double the budget', 'To confuse rivals', 'To get discounts', 'A/B tests compare changes fairly.'),
    Q('h', 'An ad gets 1,000 clicks at $0.80 each. 2 percent buy, profit per sale is $30 (first order only). Result?', '$-200', '$600', '$0', '$-800', 'Cost $800. Sales 20 x 30 = 600. Net -200.'),
    Q('h', 'CAC doubles after you scale from $500 to $5,000 a month. Which explanation is most likely?', 'Audience saturation and rising competition for attention', 'Customers got richer', 'The product improved', 'Taxes fell', 'Costs usually rise as you reach colder audiences.')
  ]);
  L(3, [
    Q('e', 'Cash flow differs from profit because:', 'Cash moves when money arrives or leaves, not when sales are made', 'Profit is always smaller', 'Cash includes tax only', 'Profit includes loans', 'Timing differences can empty the bank while the books show profit.'),
    Q('e', 'A stockout means:', 'You ran out of an item customers want', 'You have too much stock', 'You sold at a loss', 'You closed early', 'It costs lost sales and trust.'),
    Q('e', 'A reorder point is the stock level at which you:', 'Place a new order', 'Sell everything', 'Stop ads', 'Count the cash', 'Order before the shelf is empty.'),
    Q('e', 'Safety stock is:', 'Extra stock kept to cover delays or surges', 'Stock for sale', 'Damaged stock', 'Stock held by a supplier', 'It protects you from uncertainty.'),
    Q('m', 'A hire pays for itself when:', 'The extra profit they create exceeds their full cost', 'They work long hours', 'They are friendly', 'They are cheap', 'Compare value created with cost.'),
    Q('m', 'Paying a supplier in 30 days while customers pay in 60 days does what to cash?', 'Strains it, because you pay out before cash comes in', 'Helps it', 'No effect', 'Raises profit', 'You finance the gap.'),
    Q('m', 'Which reduces the risk of a stockout?', 'Ordering earlier and keeping a buffer', 'Ordering later', 'Cutting ads', 'Raising prices', 'Lead time plus buffer protects you.'),
    Q('m', 'Why can fast growth cause a cash crisis?', 'Stock and costs are paid before the sales cash arrives', 'Profit falls', 'Taxes rise', 'Customers leave', 'Growth needs working capital.'),
    Q('h', 'Daily sales 12 units, lead time 9 days, safety stock 36. Reorder point?', '144', '108', '36', '120', '12 x 9 + 36 = 144.'),
    Q('h', 'Net profit is $20,000 but stock rose $15,000 and receivables rose $8,000. Approximate operating cash change?', '-$3,000', '$20,000', '$43,000', '-$23,000', '20,000 - 15,000 - 8,000 = -3,000.')
  ]);
  L(4, [
    Q('e', 'Retention means:', 'Keeping customers who buy again', 'Hiring staff', 'Saving money', 'Reducing prices', 'Existing customers are cheaper to sell to.'),
    Q('e', 'Platform risk is:', 'Depending on a platform that can change rules or reach', 'A risk of low prices', 'A risk of stock', 'A tax risk', 'You do not own the audience.'),
    Q('e', 'An email list you own is useful because:', 'No platform can cut your reach', 'It is always large', 'It is free forever', 'It needs no content', 'Owned channels reduce platform risk.'),
    Q('e', 'Buyers pay more for a business that:', 'Has repeat customers and does not depend on the owner', 'Depends on one customer', 'Has no records', 'Has falling profit', 'Predictable and transferable income is worth more.'),
    Q('m', 'A store has 1,000 customers and loses 5 percent a month. About how many remain after 3 months, no new customers?', '857', '950', '850', '700', '1,000 x 0.95^3 is about 857.'),
    Q('m', 'Which is the best sign of strong retention?', 'Customers return without new ad spend', 'More ads each month', 'Heavy discounts', 'Few reviews', 'Repeat buying shows lasting value.'),
    Q('m', 'A company earns $300,000 profit and is valued at 3.5 times profit. Value?', '$1,050,000', '$300,000', '$3,500,000', '$105,000', '300,000 x 3.5.'),
    Q('m', 'Which reduces dependence on one platform?', 'Collect emails and build your own site', 'Post more on that platform', 'Buy more followers', 'Delete the account', 'Build channels you control.'),
    Q('h', 'Two businesses earn the same profit. A has 60 percent of sales from one platform. B is spread across five channels. Which is likely worth more?', 'B, because it is less risky', 'A, because it is focused', 'Equal', 'Neither', 'Buyers pay for lower risk.'),
    Q('h', 'Monthly churn is 4 percent. Average customer lifetime in months is about:', '25', '4', '40', '12', '1 / 0.04 = 25.')
  ]);
  L(5, [
    Q('e', 'Utilization in an agency means:', 'The share of working hours that are billed', 'The number of clients', 'Profit margin', 'Software use', 'Idle hours still cost money.'),
    Q('e', 'Value pricing sets price based on:', 'The result the client gets', 'Hours worked', 'Rival rates', 'Your mood', 'The client pays for outcomes.'),
    Q('e', 'Upfront payment helps an agency because:', 'It improves cash before work begins', 'It lowers profit', 'It raises costs', 'It needs no contract', 'Cash arrives first.'),
    Q('e', 'A niche helps because:', 'You become known for one type of client', 'You avoid marketing', 'You work less', 'Prices fall', 'Focus builds reputation and speed.'),
    Q('m', 'You bill 96 of 160 hours. Utilization?', '60 percent', '96 percent', '40 percent', '160 percent', '96 / 160 = 0.6.'),
    Q('m', 'Net 60 terms mean a client:', 'Pays about 60 days after invoice', 'Pays 60 percent', 'Pays in advance', 'Pays in 6 days', 'You wait for your money.'),
    Q('m', 'Which is a sign you should raise prices?', 'Clients accept without comment and demand is high', 'Sales are falling', 'No leads', 'Costs fell', 'Easy acceptance suggests you are under-priced.'),
    Q('m', 'Why is a retainer valuable?', 'It gives predictable monthly income', 'It lowers prices', 'It adds clients', 'It removes work', 'Recurring revenue is easier to plan and sell.'),
    Q('h', 'Staff cost $4,000 a month and bill out at 60 percent utilization with $60 an hour on 160 hours. Monthly billing per person?', '$5,760', '$9,600', '$4,000', '$3,840', '160 x 0.6 x 60 = 5,760.'),
    Q('h', 'An agency has one client at 55 percent of revenue. Which step lowers risk fastest?', 'Win several mid-sized clients', 'Raise prices for that client only', 'Cut costs', 'Wait', 'Diversify revenue.')
  ]);
  L(6, [
    Q('e', 'Churn is:', 'The rate at which customers leave', 'The rate of growth', 'A type of tax', 'A hiring plan', 'Lower churn means longer customer life.'),
    Q('e', 'A system in a business is:', 'A repeatable process that works without heroics', 'A software only', 'A manager', 'A budget', 'Systems let others do the work well.'),
    Q('e', 'A contract protects you by:', 'Setting clear terms for scope and payment', 'Guaranteeing profit', 'Removing risk entirely', 'Avoiding tax', 'Clarity prevents disputes.'),
    Q('e', 'Why document a process?', 'So others can repeat it', 'To look professional', 'To avoid training', 'To save paper', 'Written steps reduce errors.'),
    Q('m', 'A client pays $3,000 a month at 50 percent margin and stays 18 months. Lifetime profit?', '$27,000', '$54,000', '$1,500', '$9,000', '3,000 x 0.5 x 18.'),
    Q('m', 'Junior vs senior: choose the senior when:', 'Their extra output outweighs their extra cost', 'You want to look big', 'You have spare cash', 'Never', 'Compare value to cost.'),
    Q('m', 'Which best reduces churn?', 'Regular check-ins and quick results', 'Raising prices', 'Slower replies', 'More invoices', 'Clients stay when they see value.'),
    Q('m', 'Dependence on one big client is risky because:', 'Losing them could threaten the whole business', 'It lowers profit', 'It reduces staff', 'It raises tax', 'Concentration risk.'),
    Q('h', 'Monthly churn 5 percent, monthly profit per client $1,200. Approximate lifetime profit?', '$24,000', '$6,000', '$60,000', '$1,200', '1 / 0.05 = 20 months x 1,200.'),
    Q('h', 'A client contract has no end date and no scope. What is the main danger?', 'Scope creep: more work for the same fee', 'Higher tax', 'Too many clients', 'Too little work', 'Unclear scope erodes profit.')
  ]);
  L(7, [
    Q('e', 'Valuation multiple means:', 'Value divided by profit or revenue', 'Price times quantity', 'Number of staff', 'Number of clients', 'It is how many times profit a buyer pays.'),
    Q('e', 'Dilution happens when:', 'New shares are issued and your percentage falls', 'Profit falls', 'Prices fall', 'A client leaves', 'You own less of a bigger company.'),
    Q('e', 'A term sheet is:', 'A summary of the main terms of an investment', 'A final contract', 'A tax form', 'A job offer', 'It sets the outline before full documents.'),
    Q('e', 'BATNA means:', 'Your best alternative if the deal fails', 'A bank loan', 'A tax rate', 'A price tag', 'A strong alternative gives negotiating power.'),
    Q('m', 'An investor puts $500,000 into a $2,000,000 company (pre-money). What share do they hold?', '20 percent', '25 percent', '10 percent', '50 percent', '500 / (2,000 + 500) = 20 percent.'),
    Q('m', 'A 1x liquidation preference means:', 'The investor gets their money back first on a sale', 'The investor gets double', 'The founder gets paid first', 'No one gets paid', 'Preferences set the order of payout.'),
    Q('m', 'Which reduces your value in a sale?', 'Dependence on the owner', 'Recurring contracts', 'Clean accounts', 'Diverse clients', 'Buyers pay less for owner-dependent firms.'),
    Q('m', 'In negotiation, who should usually speak less?', 'The one who wants to learn more', 'Both equally', 'The buyer only', 'The seller only', 'Listening reveals needs.'),
    Q('h', 'You own 100 percent, sell 20 percent, then 15 percent of the remainder in a second round. Your stake?', '68 percent', '65 percent', '80 percent', '72 percent', '100 x 0.8 x 0.85 = 68.'),
    Q('h', 'A buyer offers 3x profit of $400,000, you want 4x. The best opening move?', 'Ask about their concerns, then anchor with evidence for 4x', 'Accept at once', 'Walk away', 'Offer 2x', 'Understand needs, then justify the price.')
  ]);
  L(8, [
    Q('e', 'A fixed cost is one that:', 'Stays the same whatever you produce', 'Rises with every unit', 'Is always small', 'Is paid in cash only', 'Rent is fixed.'),
    Q('e', 'A variable cost is one that:', 'Changes with the number of units made', 'Never changes', 'Is paid yearly', 'Is tax', 'Materials are variable.'),
    Q('e', 'Break-even is the point where:', 'Total revenue equals total cost', 'Profit is highest', 'Cash is zero', 'Sales begin', 'Below it you lose money.'),
    Q('e', 'Contribution margin per unit is:', 'Price minus variable cost', 'Price minus fixed cost', 'Profit', 'Revenue', 'It covers fixed costs first.'),
    Q('m', 'Price $50, variable cost $30, fixed costs $40,000. Break-even units?', '2,000', '800', '1,333', '4,000', '40,000 / 20 = 2,000.'),
    Q('m', 'Which lowers break-even?', 'Lower fixed costs or a higher margin per unit', 'More fixed costs', 'Lower prices', 'More staff', 'Smaller hurdle to clear.'),
    Q('m', 'A cheap supplier has 6 percent defects. What should you compare?', 'Total cost including scrap and returns', 'Unit price only', 'Distance', 'Size', 'Defects hide cost.'),
    Q('m', 'Spreading fixed costs over more units does what to unit cost?', 'Lowers it', 'Raises it', 'Nothing', 'Doubles it', 'Fixed cost per unit falls with volume.'),
    Q('h', 'Capacity 10,000 units a month, fixed $120,000, variable $8, price $20. Profit at full capacity?', '$0', '$120,000', '$80,000', '$-20,000', '10,000 x 12 = 120,000 minus 120,000 = 0.'),
    Q('h', 'Price falls 10 percent with no change in cost. For a product with 25 percent margin, units must rise by about:', '67 percent', '10 percent', '25 percent', '40 percent', 'Margin falls from 25 to 15 of the old price: 25/15 = 1.67.')
  ]);
  L(9, [
    Q('e', 'A bottleneck is:', 'The slowest step that limits output', 'The fastest machine', 'A supplier', 'A budget', 'The whole line moves at its pace.'),
    Q('e', 'A hedge is:', 'A way to lock in a price to reduce risk', 'A loan', 'A tax break', 'A guarantee of profit', 'It trades some upside for certainty.'),
    Q('e', 'When rates rise, a variable-rate loan payment:', 'Rises', 'Falls', 'Stays the same', 'Ends', 'It follows market rates.'),
    Q('e', 'Supplier power is high when:', 'You have few alternatives', 'You have many alternatives', 'Prices fall', 'You buy little', 'Dependence weakens your position.'),
    Q('m', 'Stages handle 900, 700 and 1,100 units a day in series. Output?', '700', '900', '1,100', '2,700', 'The slowest sets the limit.'),
    Q('m', 'A large buyer demands lower prices. What helps most?', 'Diversify customers', 'Cut quality', 'Raise price', 'Ignore them', 'Less dependence means more leverage.'),
    Q('m', 'Debt in a downturn is dangerous because:', 'Payments are fixed even when sales fall', 'Interest is tax-free', 'Banks lend more', 'Costs fall', 'Fixed obligations do not shrink.'),
    Q('m', 'Adding capacity at a non-bottleneck stage will:', 'Not raise total output', 'Double output', 'Lower costs', 'Raise quality', 'Only the bottleneck matters.'),
    Q('h', 'A $10 million loan at 6 percent fixed or 4 percent variable that rises 3 points. Which is safer for planning?', 'Fixed', 'Variable', 'Same', 'Neither', 'Fixed gives certainty.'),
    Q('h', 'A hedge costs 2 percent and a price spike of 30 percent occurs. The hedge:', 'Saves most of the spike cost', 'Doubles the spike', 'Removes all risk forever', 'Is wasted', 'It insures against a spike.')
  ]);
  L(10, [
    Q('e', 'An IPO is:', 'First sale of shares to the public', 'A loan', 'A tax', 'A bank', 'The company becomes listed.'),
    Q('e', 'P/E ratio is:', 'Price divided by earnings per share', 'Profit divided by equity', 'Price divided by equity', 'Profit divided by sales', 'It shows how much investors pay per unit of earnings.'),
    Q('e', 'Governance means:', 'How a company is directed and controlled', 'Its price', 'Its tax', 'Its logo', 'Boards, audits and rights.'),
    Q('e', 'Why do public companies often get higher multiples?', 'Shares are easy to sell and information is shared', 'They have no debt', 'They are older', 'They pay no tax', 'Liquidity and transparency.'),
    Q('m', 'Earnings per share $4, price $60. P/E?', '15', '240', '0.07', '56', '60 / 4 = 15.'),
    Q('m', 'An IPO sells new shares equal to 25 percent of existing. Owners then hold:', '80 percent of the new total', '75 percent', '100 percent', '125 percent', '100 / 125 = 80.'),
    Q('m', 'Best sign of good governance?', 'Independent board and honest reporting', 'Famous founder', 'High pay', 'No audit', 'Oversight protects shareholders.'),
    Q('m', 'Why can a hot IPO price fall later?', 'Early hype can exceed real value', 'Taxes rise', 'Profit is fixed', 'Prices never fall', 'Value follows earnings in the long run.'),
    Q('h', 'A company with 10 million shares at $20 raises $50 million by issuing new shares at $20. New shares and stake of old owners?', '2.5 million new shares, old owners 80 percent', '5 million new, 66 percent', '10 million new, 50 percent', '1 million new, 90 percent', '50 / 20 = 2.5m. 10 / 12.5 = 80.'),
    Q('h', 'Which is the more serious governance red flag?', 'The CEO also picks the auditor and the board', 'A large board', 'A quarterly report', 'An annual vote', 'Lack of independence.')
  ]);
  L(11, [
    Q('e', 'NOI stands for:', 'Net operating income', 'Net owner interest', 'New occupancy index', 'Notional income', 'Rent minus operating costs, before the mortgage.'),
    Q('e', 'Cap rate is:', 'NOI divided by price', 'Rent divided by tax', 'Loan divided by value', 'Profit divided by sales', 'It shows yield before financing.'),
    Q('e', 'A cash reserve helps because:', 'Repairs and vacancies arrive without warning', 'It lowers tax', 'It raises rent', 'Banks require none', 'Reserves avoid forced sales.'),
    Q('e', 'Cash-on-cash return is:', 'Yearly cash flow divided by cash invested', 'Value divided by price', 'Rent divided by tax', 'Profit divided by loan', 'It measures return on your own money.'),
    Q('m', 'Rent $2,000 a month, 8 percent vacancy, costs $7,000 a year. NOI?', '$15,080', '$17,000', '$24,000', '$22,080', '24,000 x 0.92 = 22,080 minus 7,000 = 15,080.'),
    Q('m', 'NOI $15,000 and price $200,000. Cap rate?', '7.5 percent', '13.3 percent', '3 percent', '15 percent', '15 / 200.'),
    Q('m', 'A mortgage payment is not part of NOI because:', 'NOI measures the property before financing', 'It is tax', 'It is small', 'It is capital', 'NOI excludes debt service.'),
    Q('m', 'Which expense do beginners often forget?', 'Maintenance and vacancy', 'Rent', 'Price', 'The loan amount', 'Ignoring them overstates income.'),
    Q('h', 'You invest $50,000 cash and the property gives $4,500 a year after the mortgage. Cash-on-cash?', '9 percent', '4.5 percent', '11 percent', '45 percent', '4,500 / 50,000.'),
    Q('h', 'Two properties both have 8 percent cap rate. One needs $30,000 in repairs soon. Which has the better real yield?', 'The one without the repairs', 'The one with repairs', 'Equal', 'Cannot tell', 'The repair raises your true cost.')
  ]);
  L(12, [
    Q('e', 'Vacancy is:', 'Time a unit is empty', 'Rent increase', 'A tax', 'A loan', 'It means lost rent.'),
    Q('e', 'Tenant screening checks:', 'Income, history and references', 'Their age', 'Their name', 'Their pets only', 'It reduces risk.'),
    Q('e', 'Forced appreciation means:', 'Raising value by improving income or the property', 'Waiting for the market', 'A law', 'A tax rule', 'Value follows NOI.'),
    Q('e', 'BRRRR stands for:', 'Buy, rehab, rent, refinance, repeat', 'Borrow, rent, rest, repeat, repay', 'Buy, rent, rest, rebuild, repeat', 'Bank, rate, rent, resell, repeat', 'A method to recycle capital.'),
    Q('m', 'NOI is $18,000 and cap rate in the area is 7.5 percent. Value?', '$240,000', '$135,000', '$18,000', '$450,000', '18,000 / 0.075.'),
    Q('m', 'A rehab raises NOI by $3,000. At a 6 percent cap rate, value rises by:', '$50,000', '$3,000', '$180,000', '$18,000', '3,000 / 0.06.'),
    Q('m', 'Why refinance in BRRRR?', 'To pull out equity and buy the next property', 'To raise rent', 'To pay tax', 'To avoid costs', 'You recycle your cash.'),
    Q('m', 'Which tenant is lower risk?', 'Stable income, good references', 'Cash only, no history', 'Unemployed, no references', 'Unknown', 'Evidence of reliability matters.'),
    Q('h', 'A rehab costs $30,000 and raises value from $150,000 to $230,000. Equity gain?', '$50,000', '$80,000', '$30,000', '$20,000', '80,000 - 30,000.'),
    Q('h', 'The appraisal comes in lower than expected after rehab. Biggest risk?', 'You cannot pull out as much cash and are tied in', 'Taxes fall', 'Rent rises', 'Cap rate rises', 'The refinance depends on value.')
  ]);
  L(13, [
    Q('e', 'Leverage means:', 'Using borrowed money to buy an asset', 'Saving cash', 'Selling stock', 'Paying tax', 'It magnifies gains and losses.'),
    Q('e', 'In a downturn, leverage:', 'Can turn a loss into a wipe-out', 'Always helps', 'Has no effect', 'Reduces risk', 'Debt must still be paid.'),
    Q('e', 'A fixed-rate loan means:', 'The rate stays the same', 'The rate follows the market', 'No payments', 'No interest', 'Payments are predictable.'),
    Q('e', 'A property cycle has:', 'Rising and falling phases', 'Only rises', 'Only falls', 'No pattern', 'Markets move through cycles.'),
    Q('m', 'You buy with 20 percent down and prices fall 10 percent. How much of your equity is gone?', '50 percent', '10 percent', '20 percent', '5 percent', '10 / 20.'),
    Q('m', 'Loan $240,000, value $300,000. LTV?', '80 percent', '125 percent', '20 percent', '60 percent', '240 / 300.'),
    Q('m', 'An adjustable loan is riskier when:', 'Rates are rising', 'Rates are falling', 'Rates are flat', 'Prices rise', 'Payments reset higher.'),
    Q('m', 'Which protects against a downturn?', 'Low debt and cash reserves', 'Maximum borrowing', 'No insurance', 'Short leases', 'Staying power wins.'),
    Q('h', 'Buy at $400,000 with $80,000 down. Prices rise 10 percent, then fall 15 percent from the new level. What is your equity (value minus the $320,000 loan)?', '$54,000', '$80,000', '$-4,000', '$-80,000', '440,000 x 0.85 = 374,000. 374,000 - 320,000 = 54,000.'),
    Q('h', 'Why do lenders fall back to forced sales in crashes?', 'Borrowers cannot meet payments or refinance', 'Rates are low', 'Prices are rising', 'Taxes drop', 'Credit tightens when it is needed most.')
  ]);
  L(14, [
    Q('e', 'A share is:', 'A part of ownership in a company', 'A loan', 'A bond', 'A guarantee', 'Shareholders are part-owners.'),
    Q('e', 'Diversification means:', 'Spreading money across many investments', 'Putting all in one', 'Borrowing', 'Selling everything', 'One failure hurts less.'),
    Q('e', 'Compounding is:', 'Earning returns on earlier returns', 'A fee', 'A tax', 'A loan type', 'It grows with time.'),
    Q('e', 'The biggest risk for many small investors is:', 'Their own behavior in panic', 'Inflation of paper', 'Too many dividends', 'Too little news', 'Selling in fear destroys returns.'),
    Q('m', '$5,000 grows at 8 percent for 3 years. Value?', '$6,299', '$6,200', '$5,400', '$7,000', '5,000 x 1.08^3 = 6,298.6.'),
    Q('m', 'An index fund holds:', 'Many companies in one fund', 'One company', 'Only bonds', 'Only cash', 'It is diversified.'),
    Q('m', 'Which is more reliable for most people?', 'Regular saving and long holding', 'Guessing the top', 'Day trading', 'Tips', 'Time in the market beats timing.'),
    Q('m', 'A dividend is:', 'A share of profit paid to owners', 'A tax', 'A loan', 'A fee', 'Paid from profits.'),
    Q('h', 'Rule of 72: at 6 percent, money doubles in about:', '12 years', '6 years', '24 years', '72 years', '72 / 6.'),
    Q('h', 'Fees of 2 percent a year on a 7 percent return over 30 years mean you keep approximately:', 'About 43 percent less final wealth', 'The same', 'More', 'Exactly 5 percent', '1.07^30 is about 7.6, 1.05^30 is about 4.3, so roughly 43 percent less. Fees compound too.')
  ]);
  L(15, [
    Q('e', 'A moat is:', 'A lasting advantage over competitors', 'A cash pile', 'A brand logo', 'A loan', 'It protects profit.'),
    Q('e', 'Margin of safety means:', 'Buying below your estimate of value', 'Buying at any price', 'Selling early', 'Holding cash', 'It protects against mistakes.'),
    Q('e', 'Circle of competence means:', 'Investing in what you understand', 'Investing in friends', 'Investing in everything', 'Investing in foreign firms', 'Stay in your lane.'),
    Q('e', 'P/E ratio helps you:', 'Compare price with earnings', 'Find debt', 'Count staff', 'Measure size', 'Higher means a higher price per unit of profit.'),
    Q('m', 'Value $120, price $84. Margin of safety?', '30 percent', '70 percent', '43 percent', '3 percent', '(120 - 84) / 120.'),
    Q('m', 'Which signals a strong business?', 'High returns on equity with low debt', 'Rising debt', 'Falling margins', 'Shrinking sales', 'Efficient use of owner capital.'),
    Q('m', 'Which is a moat?', 'A brand that lets you charge more', 'A new logo', 'A big office', 'A loud ad', 'Pricing power.'),
    Q('m', 'Earnings yield is the inverse of:', 'P/E', 'Dividends', 'Debt', 'Cash', '1 / P/E.'),
    Q('h', 'A share trades at $50 with EPS $5. The market P/E average is 20. What does it suggest?', 'It looks cheaper than average, but check why', 'It is overpriced', 'It is bankrupt', 'It pays no dividend', '50 / 5 = 10, below 20.'),
    Q('h', 'Why can a low P/E be a trap?', 'Earnings may be about to fall', 'Debt is low', 'It has a moat', 'It pays tax', 'Cheap for a reason.')
  ]);
  L(16, [
    Q('e', 'A bubble is:', 'A price far above value driven by hype', 'A small price rise', 'A bank loan', 'A tax', 'Buyers buy because prices rise.'),
    Q('e', 'Margin debt means:', 'Borrowing to buy investments', 'Saving cash', 'Selling short', 'A dividend', 'Losses can exceed your own money.'),
    Q('e', 'Being greedy when others are fearful means:', 'Fear can create bargains for the prepared', 'Buy anything that falls', 'Use more debt', 'Never sell', 'It requires cash and knowledge.'),
    Q('e', 'Panic selling tends to:', 'Lock in losses', 'Reduce risk always', 'Raise returns', 'Avoid tax', 'It often happens near lows.'),
    Q('m', 'A share falls 40 percent. Gain needed to recover?', '66.7 percent', '40 percent', '60 percent', '100 percent', '40 / 60.'),
    Q('m', 'You borrow equal to your capital, then the market falls 50 percent. Your equity?', 'Wiped out', 'Down 25 percent', 'Unchanged', 'Doubled', 'The loan must still be repaid.'),
    Q('m', 'Which is a sign of late bubble behavior?', 'Everyone talking about easy profits', 'Falling volume', 'Bargain hunting', 'Rising savings', 'Mass excitement is a warning.'),
    Q('m', 'A sound crash plan is:', 'Decided in advance, with cash and rules', 'Improvised', 'Sell all', 'Borrow more', 'Rules prevent panic.'),
    Q('h', 'Why do leveraged investors fail even if prices later recover?', 'They are forced to sell at the bottom', 'Prices never recover', 'Interest is zero', 'Taxes rise', 'Margin calls remove the chance to wait.'),
    Q('h', 'A portfolio falls 30 percent then rises 30 percent. Compared with the start it is:', '9 percent lower', 'Equal', '9 percent higher', '30 percent lower', '0.7 x 1.3 = 0.91.')
  ]);
})(window.BW);
