/* Business World - exam bank part 3: questions from the true stories and newer summaries (general pool) plus 4 more for levels 1 to 3. */
(function (BW) {
  'use strict';
  const Q = (d, q, a, b, c, e, why) => ({ d: d, q: q, o: [a, b, c, e], a: 0, why: why });
  const G = BW.EXAMGEN;
  G.general.push(
    Q('e', 'In the Psychology of Money story, what did the janitor Ronald Read mainly do to build his wealth?', 'Saved steadily and invested in solid companies for decades', 'Won a lottery', 'Inherited a fortune', 'Traded daily', 'Patience and saving, not luck or tricks.'),
    Q('e', 'In the Wright brothers and Langley story, what did the Wrights have that Langley did not?', 'The ability to inspire a dedicated group around a cause', 'More money', 'Government funding', 'A famous name', 'Belief attracted effort.'),
    Q('e', 'What was Paul O\'Neill\'s keystone habit at Alcoa?', 'Worker safety', 'Daily price cuts', 'Faster layoffs', 'More meetings', 'Safety pulled other habits with it.'),
    Q('e', 'What does Pay yourself first mean in The Richest Man in Babylon?', 'Keep at least a tenth of what you earn before you spend', 'Spend on yourself first', 'Take a loan for yourself', 'Pay staff last', 'Saving comes first.'),
    Q('e', 'What does a habit tracker such as a calendar with marks do?', 'Makes the habit visible and rewarding and keeps you honest', 'Replaces the habit', 'Costs money', 'Creates debt', 'Progress is motivating.'),
    Q('e', 'In the Zappos experiment, the founder first photographed shoes in local stores to test:', 'Whether customers would buy shoes online', 'Camera quality', 'Store rents', 'Shipping costs only', 'A small test of the core assumption.'),
    Q('e', 'What did Ray Kroc say business McDonald\'s was really in, in the Rich Dad story?', 'Real estate', 'Hamburgers', 'Coffee', 'Advertising', 'The book tells it as a teaching story about assets.'),
    Q('e', 'What does the 80/20 Principle suggest?', 'A few causes produce most of the results', 'All causes are equal', 'Results are random', 'Effort never matters', 'Find the vital few.'),
    Q('e', 'In Platform Revolution, what is a network effect?', 'The value grows as more people use the platform', 'The platform gets cheaper', 'The platform gets slower', 'Ads get louder', 'More users make it more useful to each user.'),
    Q('e', 'In SPIN Selling, what do Implication questions explore?', 'The effects and consequences of the problem', 'Basic facts', 'The price', 'Rival names', 'They show the true size of a problem.'),
    Q('m', 'A company\'s Credo guided a wide product recall in a crisis, while a rival recalled only locally. What does Built to Last suggest?', 'Real values show in costly decisions', 'Recalls are a waste', 'Credos are only decoration', 'Local recalls are better', 'Values must guide action.'),
    Q('m', 'Why did Febreze sales fall even with ads and samples?', 'The product did not fit how customers noticed and used it', 'The price was too low', 'Shelves were empty', 'Ads were banned', 'Customers left the bottle unused. A big campaign cannot fix a poor fit.'),
    Q('m', 'In the Nissho and Onitsuka story, what is the main risk shown?', 'Depending on one supplier who may drop you', 'Having too many banks', 'Paying too early', 'Selling too much', 'Build backups before you need them.'),
    Q('m', 'The rubber mallets in Start With Why are a metaphor for:', 'Short-term fixes that hide a root cause', 'Good design', 'Strong tools', 'Customer service', 'Fix the cause, not the symptom.'),
    Q('m', 'In the Gupta story, what did the author say was the key financial skill he lacked?', 'Knowing what is enough', 'Math', 'Speed', 'Education', 'Risking what you have for what you do not need is a bad trade.'),
    Q('m', 'What did Shackleton\'s hiring suggest according to Start With Why?', 'Hire people who share your belief, not only skills', 'Hire only experts', 'Hire cheaply', 'Hire relatives', 'Belief holds a team together in crisis.'),
    Q('m', 'PayPal paid new users $10 and $10 per referral. What was the main trade-off?', 'It bought fast growth but was costly and needed a plan after', 'It had no cost', 'It lowered users', 'It was illegal', 'Growth by incentives is expensive.'),
    Q('m', 'Which is a good use of the Pepsodent story\'s lesson?', 'Check whether your product fits an existing habit', 'Skip customer research', 'Raise prices', 'Copy rivals', 'Products that need a new habit are harder to sell.'),
    Q('m', 'What did LogMeIn do about users who signed up and left?', 'Emailed them to ask why', 'Ignored them', 'Charged them', 'Called lawyers', 'The answers showed what to fix.'),
    Q('m', 'IBM\'s 1963 discovery was that about 80 percent of a computer\'s time was spent on:', 'About 20 percent of the code', 'All the code', 'Half the code', 'Printing', 'It rewrote software so the used part was easy.'),
    Q('m', 'What does Blue Ocean Strategy say Cirque du Soleil did?', 'Created new demand instead of fighting rivals', 'Cut ticket prices to zero', 'Bought a rival', 'Copied the largest circus', 'It made the competition irrelevant.'),
    Q('m', 'Hotmail\'s automatic signature in emails worked as:', 'A built-in advertisement', 'A tax', 'A password', 'A virus', 'The product promoted itself.'),
    Q('m', 'In the marshmallow test, children who waited were later more likely to be:', 'Socially competent and personally effective', 'Less social', 'Poorer', 'Taller', 'Delaying a reward is a basic skill.'),
    Q('m', 'In The Power of Habit, the golden rule of habit change says:', 'Keep the cue and reward, change the routine', 'Remove the cue only', 'Add more rewards', 'Stop all routines', 'The craving is still satisfied.'),
    Q('h', 'A founder says she will wait for the perfect idea before starting. Which story best challenges this?', 'HP started without a product idea and tried many things', 'Netflix Qwikster', 'The Nissho deal', 'The marshmallow test', 'Many lasting companies began with small, imperfect starts.'),
    Q('h', 'A business loses its largest supplier and has no backup. Which earlier story is closest?', 'Knight and Onitsuka', 'Bowerman\'s waffle iron', 'Seinfeld\'s chain', 'The Think Week', 'Single-supplier dependence.'),
    Q('h', 'Why did Bowerman\'s three failed molds matter?', 'Each failure told him what to change next', 'They were luck', 'They wasted money only', 'They proved the idea was bad', 'Good experiments change one thing at a time.'),
    Q('h', 'Which question best tests whether a growth number is a vanity metric?', 'Would it still rise if customers did not like the product?', 'Is it large?', 'Is it popular?', 'Is it round?', 'Actionable metrics tie to real customer behavior.'),
    Q('h', 'A sales team asks about the effects of a client\'s problem and then the value of fixing it. Which two SPIN types are used?', 'Implication and Need-payoff', 'Situation and Problem', 'Features and Benefits', 'Closing and Opening', 'They build the buyer\'s own case.'),
    Q('h', 'A shop owner finds that 20 of 100 customers produce 80 percent of profit. What is the best first action?', 'Look after and ask referrals from the top 20', 'Drop all small customers at once', 'Raise prices for everyone by 50 percent', 'Ignore the data', 'Focus on the vital few, but check before cutting.')
  );
  const A = (id, arr) => { G.byLevel[id] = (G.byLevel[id] || []).concat(arr); };
  A(1, [
    Q('e', 'Your first customers are most likely to come from:', 'People you already know or can reach directly', 'A billboard', 'A big store', 'A bank', 'Warm outreach costs time, not money.'),
    Q('m', 'You pay $4.20 in fees and materials for a $15 product, and ship for $3. Profit per order?', '$7.80', '$10.80', '$15', '$3', '15 - 4.20 - 3.'),
    Q('m', 'Which is the best question to ask a possible customer?', 'What did you do the last time you had this problem?', 'Do you like my idea?', 'Would you pay $100?', 'Will you tell friends?', 'Past facts beat opinions.'),
    Q('h', 'You get 8 sales from 400 visitors at $20 profit each and spend $60 on ads. Profit per visitor?', '$0.25', '$0.40', '$2', '$0.05', '(160 - 60) / 400.')
  ]);
  A(2, [
    Q('e', 'Returning customers usually cost:', 'Less than new customers to win', 'More than new customers', 'The same as ads', 'Nothing ever', 'They already trust you.'),
    Q('m', 'CAC $50, average first order profit $20, customers reorder twice on average. Lifetime profit?', '$60', '$20', '$40', '$100', '20 x 3 = 60.'),
    Q('m', 'Which message likely brings a better reply rate?', 'A short personal one that mentions something about the person', 'A long copied one', 'An all-caps one', 'A one-word one', 'Relevance wins.'),
    Q('h', 'An ad costs $600 for 20 customers worth $25 profit each. Net result?', '-$100', '$100', '$500', '-$600', '500 - 600.')
  ]);
  A(3, [
    Q('e', 'A buffer of cash helps because:', 'Bills arrive before sales do', 'Taxes fall', 'Prices rise', 'Staff leave', 'Timing gaps are normal.'),
    Q('m', 'A supplier lead time doubles. What should you do about your reorder point?', 'Raise it', 'Lower it', 'Leave it', 'Remove it', 'Longer lead time needs earlier orders.'),
    Q('m', 'Which is the best reason to hire?', 'The work they free or create is worth more than their cost', 'You feel busy', 'A friend needs a job', 'You like them', 'Value must exceed cost.'),
    Q('h', 'Sales rise 40 percent but cash falls. Which is the most likely cause?', 'Stock and unpaid invoices grew faster than cash', 'Taxes fell', 'Prices rose', 'Costs vanished', 'Growth needs working capital.')
  ]);
})(window.BW);
