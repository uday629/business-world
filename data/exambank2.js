/* Business World - exam bank part 2: questions from the knowledge base books and stories (general pool), plus 10 more for each of levels 1 to 5. */
(function (BW) {
  'use strict';
  const Q = (d, q, a, b, c, e, why) => ({ d: d, q: q, o: [a, b, c, e], a: 0, why: why });
  const G = BW.EXAMGEN;
  G.general.push(
    Q('e', 'In Good to Great, "first who, then what" means:', 'Get the right people on the bus before deciding where to go', 'Pick a strategy before hiring', 'Hire cheap staff first', 'Ask customers who you are', 'Great leaders started with people, then direction.'),
    Q('e', 'In Blue Ocean Strategy, a red ocean is:', 'A crowded market where rivals fight over the same customers', 'A new market with no rivals', 'A market for fish', 'A tax haven', 'Blue oceans create new demand instead.'),
    Q('e', 'Which is one of the four actions in the Blue Ocean framework?', 'Eliminate', 'Imitate', 'Delay', 'Outsource', 'The four actions are eliminate, reduce, raise and create.'),
    Q('e', 'The Business Model Canvas has how many building blocks?', 'Nine', 'Four', 'Twelve', 'Six', 'Segments, value, channels, relationships, revenue, resources, activities, partners and costs.'),
    Q('e', 'In The E-Myth, an owner who spends all day doing the work is acting as:', 'A technician', 'An investor', 'A customer', 'A banker', 'The cure is to work on the business, not only in it.'),
    Q('e', 'Habit 5 in The 7 Habits is:', 'Seek first to understand, then to be understood', 'Be proactive', 'Sharpen the saw', 'Think win-win', 'Listen before you explain your view.'),
    Q('e', 'In Deep Work, shallow work is:', 'Low-value logistical tasks done while distracted', 'Work done in a pool', 'Creative design', 'Strategic planning', 'Deep work is focused, demanding work that creates new value.'),
    Q('e', 'OKR stands for:', 'Objectives and key results', 'Orders and kept receipts', 'Output, knowledge, resources', 'Open key reports', 'Objectives say what, key results measure it.'),
    Q('e', 'Which of Cialdini\'s principles is "we return favors"?', 'Reciprocation', 'Scarcity', 'Authority', 'Liking', 'A genuine favor makes people want to return it.'),
    Q('e', 'In How to Win Friends, which is a principle for making people like you?', 'Become genuinely interested in other people', 'Win every argument', 'Criticize honestly', 'Talk about yourself', 'Sincere interest in others builds relationships.'),
    Q('m', 'The Stockdale paradox says you should:', 'Keep faith that you will prevail while facing the brutal facts', 'Ignore bad news', 'Expect failure', 'Avoid all risk', 'Honesty and hope together.'),
    Q('m', 'Why does Good to Great warn against the "curse of competence"?', 'Doing something well that you can never be best at can trap a company', 'Competent staff cost more', 'Competence slows growth', 'It lowers prices', 'The core business must be something you can be the best at.'),
    Q('m', 'A strategy canvas is used to:', 'Compare how companies compete on the factors customers care about', 'Draw a logo', 'Plan tax', 'Track staff hours', 'A flat curve across rivals signals a red ocean.'),
    Q('m', 'In the Business Model Canvas, which blocks describe the value side?', 'Customer segments, value propositions, channels, relationships and revenue', 'Costs and partners only', 'Staff and offices', 'Taxes and loans', 'The left side shows efficiency, the right side shows value.'),
    Q('m', 'Which action best fits The E-Myth\'s idea of a franchise prototype?', 'Write systems so anyone could run the business the same way', 'Hire only relatives', 'Open ten shops at once', 'Raise prices', 'Documented systems make results repeatable.'),
    Q('m', 'In the time matrix of The 7 Habits, which box prevents crises?', 'Important but not urgent', 'Urgent and important', 'Urgent but not important', 'Neither', 'Planning and prevention live in the second box.'),
    Q('m', 'Attention residue means:', 'Part of your attention stays on the previous task after you switch', 'Dust on your screen', 'Leftover work', 'A type of habit', 'Constant switching lowers the quality of work.'),
    Q('m', 'A good key result is:', 'Specific, measurable and time-bound', 'A list of tasks', 'Vague and inspiring', 'Always easy', 'You can say yes or no at the end.'),
    Q('m', 'Which of these is honest use of scarcity?', 'A class with only 12 seats because the room is small', 'A countdown that resets daily', 'Claiming stock is low when it is not', 'A fake deadline', 'Scarcity must be true.'),
    Q('m', 'A janitor left more than $8 million while a Harvard banker lost his mansions. The main lesson is:', 'Patience and avoiding debt can beat education in money', 'Education is useless', 'Janitors are better investors', 'Luck decides everything', 'Behavior matters more than knowledge.'),
    Q('m', 'Paul O\'Neill\'s keystone habit at Alcoa was:', 'Worker safety', 'Cutting prices', 'Daily sales calls', 'Hiring more managers', 'One focus pulled many other habits with it.'),
    Q('m', 'British cycling\'s approach under Brailsford is called:', 'The aggregation of marginal gains', 'The big bang', 'The pivot', 'The blue ocean', 'Many 1 percent gains add up.'),
    Q('m', 'In the Wright brothers and Langley story, the author\'s point is that:', 'Inspiring people with a cause matters more than money and experts alone', 'Money always wins', 'Experts are unnecessary', 'Luck decided', 'Belief attracts effort.'),
    Q('h', 'Which is the best example of a key result?', 'Raise repeat customers from 15 to 25 percent by June 30', 'Work harder on retention', 'Send more emails', 'Be better at service', 'It has a number and a date.'),
    Q('h', 'A business wants a blue ocean. What should it ask about non-customers?', 'Why do they avoid the industry, and what pain could we remove?', 'How can we copy rivals?', 'How can we cut staff?', 'How can we raise prices?', 'New demand comes from people the industry ignores.'),
    Q('h', 'After a failed launch, a manager says "I knew it would fail but kept quiet." What does Netflix\'s Qwikster story suggest you do?', 'Make it safe and expected to disagree before decisions', 'Fire the manager', 'Ignore it', 'Blame the CEO', 'Farm for dissent.'),
    Q('h', 'You are drawn to a business model that works only if everything goes well. Which advice from The Psychology of Money applies?', 'Leave room for error', 'Take more risk', 'Wait for luck', 'Copy others', 'A margin of safety protects you.'),
    Q('h', 'A founder uses an invented deadline to push sales. Which is the strongest objection?', 'It is dishonest and damages trust', 'It is illegal everywhere', 'It lowers prices', 'It confuses staff', 'Persuasion levers must be true.'),
    Q('h', 'A coach tries three molds before the waffle sole works. What does this show?', 'Each failure gave information for the next try', 'Luck', 'Waste', 'Genius only', 'Good experiments change one thing at a time.')
  );
  const A = (id, arr) => { G.byLevel[id] = (G.byLevel[id] || []).concat(arr); };
  A(1, [
    Q('e', 'Which of these is a good first step to test an idea?', 'Ask ten possible customers about their last experience with the problem', 'Build the full product', 'Rent a shop', 'Buy ads', 'Cheap conversations come first.'),
    Q('e', 'A fixed price is the same for every customer. A discount is:', 'A reduction from the usual price', 'A tax', 'A fee', 'A loan', 'Discounts lower price and margin.'),
    Q('e', 'Gross profit per order equals:', 'Price minus the cost of the product', 'Price plus cost', 'Cost only', 'Revenue only', 'It is before other expenses.'),
    Q('e', 'Which is the strongest way to prove demand?', 'A customer pays or pre-orders', 'A friend says it is good', 'A like on a post', 'A survey with no money', 'Money is real evidence.'),
    Q('m', 'You sell 80 units at $25 with $15 cost and spend $300 on ads. Profit?', '$500', '$800', '$2,000', '$1,700', '80 x 10 = 800, minus 300 = 500.'),
    Q('m', 'A processor takes 3 percent on a $50 sale. What do you receive?', '$48.50', '$47', '$49', '$50', '50 - 1.50.'),
    Q('m', 'Which offer is clearer?', 'Learn to bake sourdough in 4 weeks or your money back', 'The best bakery lessons', 'Come learn with us', 'Baking course available', 'Result, time and guarantee.'),
    Q('m', 'A customer asks for a discount. What is a smart first response?', 'Ask what they need and offer extra value instead', 'Give 50 percent', 'Refuse rudely', 'Ignore them', 'Protect your price and keep the relationship.'),
    Q('h', 'You raise price from $20 to $24 and sales fall from 100 to 85 units. Cost per unit is $12. Profit change?', 'From $800 to $1,020', 'From $800 to $680', 'No change', 'From $800 to $85', '85 x 12 = 1,020 versus 100 x 8 = 800.'),
    Q('h', 'You test 200 messages: 40 replies, 10 calls, 4 sales. What is the rate from message to sale?', '2 percent', '4 percent', '20 percent', '10 percent', '4 / 200 = 2 percent.')
  ]);
  A(2, [
    Q('e', 'Which metric tells you whether ads pay off?', 'Cost to win a customer compared with their profit', 'Number of likes', 'Page views', 'Followers', 'It links spend to profit.'),
    Q('e', 'Which is a way to lower CAC?', 'Improve the offer so more visitors buy', 'Spend more on the same ad', 'Hide the price', 'Remove reviews', 'Higher conversion lowers cost per customer.'),
    Q('e', 'Repeat purchases raise:', 'Lifetime value', 'CAC', 'Fixed costs', 'Taxes', 'Customers who return are worth more.'),
    Q('e', 'An A/B test compares:', 'Two versions to see which performs better', 'Two prices only', 'Two companies', 'Two years', 'Change one thing at a time.'),
    Q('m', 'CAC $25, first-order profit $20, expected 3 orders total. Is the customer profitable?', 'Yes: lifetime profit $60 against $25', 'No', 'Break-even', 'Cannot tell', '3 x 20 = 60.'),
    Q('m', 'Ad cost per click rises from $0.50 to $1.00 and 2 percent buy. CAC changes from:', '$25 to $50', '$0.50 to $1', '$50 to $25', '$2 to $4', 'CAC = cost per click / conversion rate.'),
    Q('m', 'Why can discounts hurt LTV?', 'They attract bargain hunters who leave and lower your margin', 'They raise prices', 'They remove costs', 'They increase quality', 'Discount customers may not return.'),
    Q('m', 'A message that names a specific problem tends to:', 'Get more replies than a generic one', 'Get fewer replies', 'Cost more', 'Be ignored', 'Relevance beats volume.'),
    Q('h', 'Budget $3,000, CAC $60, LTV $150. Expected total lifetime profit?', '$4,500', '$7,500', '$3,000', '$9,000', '50 customers x 150 = 7,500 minus 3,000 = 4,500.'),
    Q('h', 'LTV/CAC is 2 and gross margin falls 20 percent. The new ratio is about:', '1.6', '2.4', '1', '2', '2 x 0.8.')
  ]);
  A(3, [
    Q('e', 'Cash on hand versus profit: a store with growing stock and unpaid invoices can have:', 'Profit but low cash', 'Cash but no profit always', 'Both high always', 'No sales', 'Working capital absorbs cash.'),
    Q('e', 'Which helps cash most?', 'Getting paid faster by customers', 'Ordering extra stock', 'Longer payment terms to customers', 'Buying new equipment', 'Faster collection brings cash in.'),
    Q('e', 'Lead time is:', 'The time between ordering and receiving', 'Time to hire', 'Customer waiting time only', 'The time to sell', 'It affects reorder points.'),
    Q('e', 'Overstock is risky because:', 'Cash is tied up and goods may go unsold', 'Prices rise', 'Staff leave', 'Taxes fall', 'Idle stock is idle cash.'),
    Q('m', 'A $40,000 order must be paid in 30 days but customers pay in 45. The cash gap is:', '15 days of financing', '30 days', '45 days', 'None', 'You fund the gap.'),
    Q('m', 'Which hire is easiest to justify?', 'One that frees you to earn more than their cost', 'One for status', 'A relative with no role', 'One you like', 'Compare value with cost.'),
    Q('m', 'A stockout on a best seller for 5 days costs:', 'Lost sales and maybe lost customers', 'Nothing', 'Lower costs', 'Higher price', 'Customers may buy elsewhere.'),
    Q('m', 'What does an emergency cash buffer do?', 'Keeps the business paying bills when sales dip', 'Raises profit', 'Cuts taxes', 'Attracts customers', 'Resilience.'),
    Q('h', 'Daily sales 15 units, lead time 12 days, buffer 45. Reorder point?', '225', '180', '45', '135', '15 x 12 + 45.'),
    Q('h', 'Sales $100,000, costs $85,000, but receivables rose $20,000. Approximate cash from operations?', '-$5,000', '$15,000', '$35,000', '$20,000', '15,000 - 20,000.')
  ]);
  A(4, [
    Q('e', 'Which customer source do you own?', 'Your email list', 'A social following', 'A marketplace ranking', 'A search ranking', 'Owned audiences are portable.'),
    Q('e', 'A subscription helps a business by:', 'Making income more predictable', 'Lowering quality', 'Raising costs', 'Ending sales', 'Recurring revenue is easier to plan.'),
    Q('e', 'Churn is bad because:', 'You must keep replacing lost customers', 'It lowers prices', 'It raises margins', 'It lowers costs', 'Retention grows the base.'),
    Q('e', 'A buyer values a business more if:', 'It runs without the owner', 'It depends on the owner', 'It has no records', 'Sales are falling', 'Transferable income is worth more.'),
    Q('m', 'A business earns $120,000 profit and sells at 4 times profit. Price?', '$480,000', '$120,000', '$30,000', '$4,800,000', '120,000 x 4.'),
    Q('m', 'Monthly churn 5 percent on 1,000 customers with no new ones. How many leave in month 1?', '50', '5', '500', '95', '1,000 x 5 percent.'),
    Q('m', 'Why diversify channels?', 'To avoid dependence on one platform', 'To raise taxes', 'To confuse rivals', 'To cut costs always', 'Platform risk is real.'),
    Q('m', 'Which action most improves retention?', 'Follow up after purchase and solve problems fast', 'Ignore complaints', 'Raise prices', 'Reduce quality', 'Service builds loyalty.'),
    Q('h', 'A business gets 70 percent of sales from one marketplace which changes its rules. What is the best long-term response?', 'Build direct channels such as email and a website', 'Hope', 'Cut prices', 'Stop selling', 'Reduce dependence.'),
    Q('h', 'Two businesses have the same profit. One has 80 percent repeat customers, one has 10 percent. Which likely earns a higher multiple?', 'The 80 percent repeat business', 'The 10 percent one', 'Equal', 'Neither', 'Predictability raises value.')
  ]);
  A(5, [
    Q('e', 'An agency earns most when:', 'Billable hours are high and the rate is good', 'Staff are idle', 'Clients pay late', 'Prices are low', 'Utilization and price drive profit.'),
    Q('e', 'A retainer is:', 'A fixed monthly fee for ongoing work', 'A one-off fee', 'A loan', 'A tax', 'It gives predictable income.'),
    Q('e', 'Which payment term is best for an agency?', 'Upfront or deposit', 'Net 90', 'After the project', 'When the client likes it', 'Cash first lowers risk.'),
    Q('e', 'A niche agency can charge more because:', 'Clients value specialist knowledge', 'It works fewer hours', 'It has fewer clients always', 'It spends less', 'Expertise raises perceived value.'),
    Q('m', 'An agency bills $9,600 for a person who works 160 hours at 60 percent utilization. The rate per billed hour is:', '$100', '$60', '$96', '$160', '9,600 / 96 = 100.'),
    Q('m', 'A junior costs $3,000 a month and bills 100 hours at $50. Monthly margin?', '$2,000', '$5,000', '$3,000', '-$3,000', '5,000 - 3,000.'),
    Q('m', 'What is scope creep?', 'The client asks for more work than agreed without more pay', 'A rise in price', 'A tax', 'A new client', 'Define scope clearly.'),
    Q('m', 'Value-based pricing needs you to know:', 'What the result is worth to the client', 'Your hourly cost only', 'Rival prices only', 'Your age', 'Link price to outcome.'),
    Q('h', 'A client worth $60,000 a year is 40 percent of revenue. Losing them cuts revenue to:', '$90,000', '$100,000', '$60,000', '$40,000', 'Total revenue 150,000 minus 60,000.'),
    Q('h', 'You raise rates 10 percent and lose 5 percent of billable work. Revenue changes by about:', 'Up 4.5 percent', 'Down 5 percent', 'Up 10 percent', 'No change', '1.10 x 0.95 = 1.045.')
  ]);
})(window.BW);
