/* Business World - extra exam questions (4 per level) added to each level's pool after lessons2.js. Standard finance arithmetic and concepts only. */
(function (BW) {
  'use strict';
  const U = BW.fmt.usd, R2 = x => Math.round(x * 100) / 100;
  const X = {
    1: [
      { q: 'A buyer decides whether your offer is worth it mainly by comparing:', o: ['The value they expect against the price', 'Your cost against your price', 'Your hours against theirs', 'Your logo against your rivals'], a: 0, why: 'Price is judged against expected value to the buyer. Your cost is your own concern.' },
      r => { const n = r.pick([30, 40, 50]), p = r.pick([25, 35, 45]), c = r.pick([10, 12, 15]), a = n * (p - c);
        return { q: 'You sell ' + n + ' units at $' + p + ' each. Each costs you $' + c + ' to make and ship. What is your total profit? (ignore fees)', num: a, tol: 1, unit: '$', why: 'Profit per unit is ' + (p - c) + '. ' + n + ' x ' + (p - c) + ' = ' + U(a) + '.' }; },
      { q: 'Which action most raises the buyer\'s confidence that your product will work?', o: ['A clear guarantee and real customer reviews', 'A longer product description', 'A bigger logo', 'A higher price'], a: 0, why: 'Guarantees and proof raise perceived likelihood of success, one of the four parts of value.' },
      { q: 'Early on you have time but little money. Which customer source fits?', o: ['People you can reach directly: friends of friends, local groups, direct messages', 'A large paid advertising campaign', 'A big first inventory order', 'Hiring a sales team'], a: 0, why: 'Direct outreach costs time, not cash, and gives fast feedback.' }
    ],
    2: [
      r => { const s = r.pick([600, 900, 1200]), n = r.pick([20, 30, 40]), a = s / n;
        return { q: 'You spend $' + s + ' on ads and win ' + n + ' new customers. What is your customer acquisition cost (CAC)?', num: a, tol: .02, unit: '$', why: 'CAC = ad spend / new customers = ' + s + ' / ' + n + ' = ' + U(a) + '.' }; },
      r => { const c = r.pick([20, 25, 30]), l = r.pick([60, 90, 120]), a = l / c;
        return { q: 'A customer costs $' + c + ' to acquire and is worth $' + l + ' over their lifetime (LTV). What is the LTV to CAC ratio?', num: a, tol: .02, why: 'LTV / CAC = ' + l + ' / ' + c + ' = ' + R2(a) + '. A common rule of thumb is to aim for 3 or more.' }; },
      { q: 'As you spend more on the same ad audience, the cost per customer usually:', o: ['Rises, because the best prospects are reached first', 'Falls, because of scale', 'Stays exactly the same', 'Drops to zero'], a: 0, why: 'You reach the most interested people first. Later customers cost more to win.' },
      r => { const c = r.pick([30, 45, 60]), m = r.pick([10, 15, 20]), a = c / m;
        return { q: 'CAC is $' + c + ' and each customer brings $' + m + ' of profit per month. In how many months do you earn back the CAC?', num: a, tol: .05, why: 'Payback = ' + c + ' / ' + m + ' = ' + R2(a) + ' months.' }; }
    ],
    3: [
      { q: 'A business shows a profit this month but its bank account is nearly empty. What is the most likely reason?', o: ['Cash is tied up in unsold stock or unpaid invoices', 'Profit is always equal to cash', 'Taxes were reduced', 'The business has no costs'], a: 0, why: 'Profit counts sales when made. Cash moves when money arrives or leaves.' },
      r => { const d = r.pick([10, 15, 20]), t = r.pick([5, 7, 10]), sf = r.pick([20, 30, 40]), a = d * t + sf;
        return { q: 'You sell ' + d + ' units a day. Supplier delivery takes ' + t + ' days and you keep ' + sf + ' units as a safety buffer. At what stock level should you reorder?', num: a, tol: 0, unit: 'units', why: 'Reorder point = daily sales x lead time + safety stock = ' + d + ' x ' + t + ' + ' + sf + ' = ' + a + ' units.' }; },
      { q: 'When does hiring someone make sense?', o: ['When the extra profit they free or produce is larger than their cost', 'Whenever you feel busy', 'Only when the business has lots of cash', 'Never before year two'], a: 0, why: 'A hire pays for itself if the value created exceeds the full cost.' },
      { q: 'What is the main cost of a stockout on a best-selling item?', o: ['Lost sales and customers who may buy elsewhere', 'Lower storage costs', 'Higher profit margin', 'No cost at all'], a: 0, why: 'You lose the sale now and may lose the customer for later.' }
    ],
    4: [
      { q: 'Why is an email list you own safer than followers on a platform?', o: ['The platform cannot change the rules or remove your reach', 'It is always larger', 'It costs nothing to build', 'It never needs updating'], a: 0, why: 'Platform risk means rule or algorithm changes can cut your reach overnight.' },
      r => { const n = r.pick([200, 400, 500]), k = r.pick([70, 80, 90]), a = Math.round(n * k / 100);
        return { q: 'You have ' + n + ' customers and ' + k + '% stay for another year. How many are left after one year (no new customers)?', num: a, tol: 0, why: n + ' x ' + k + '% = ' + a + '.' }; },
      { q: 'A buyer will usually pay a higher multiple for a business that has:', o: ['Repeat customers and income that does not depend on the owner', 'The owner working every hour', 'One customer making up most sales', 'Rising costs'], a: 0, why: 'Recurring, diversified, owner-independent income is lower risk for a buyer.' },
      { q: 'Which is the best sign of a healthy retention rate?', o: ['Customers keep buying without new ad spend', 'Ad spend rises each month', 'Most sales come from discounts', 'Reviews are hidden'], a: 0, why: 'Retention shows customers see lasting value.' }
    ],
    5: [
      r => { const b = r.pick([90, 100, 110, 120]), a = Math.round(b / 160 * 100);
        return { q: 'You work 160 hours in a month and bill clients for ' + b + ' hours. What is your utilization (in percent)?', num: a, tol: 1, unit: '%', why: b + ' / 160 = ' + a + '%. Unbilled hours still cost you time.' }; },
      { q: 'An agency prices by value rather than by hour. This means the price is based mainly on:', o: ['The result the client gets', 'The hours you spend', 'The rivals\' hourly rate', 'Your lowest acceptable pay'], a: 0, why: 'Value pricing links price to the outcome for the client.' },
      { q: 'A client pays on net 60 terms. What does this do to your cash?', o: ['You wait about 60 days for money you have already earned', 'You are paid in advance', 'It raises your profit', 'It has no effect'], a: 0, why: 'Long payment terms tie up cash while you still pay your staff.' },
      { q: 'Why can a niche help a small agency?', o: ['You become known for one kind of client and can charge for expertise', 'You can ignore marketing', 'Costs fall to zero', 'Every client pays the same'], a: 0, why: 'Focus builds reputation and repeatable results.' }
    ],
    6: [
      r => { const ch = r.pick([2, 4, 5, 10]), a = 100 / ch;
        return { q: 'Your average monthly client churn is ' + ch + '%. About how many months does an average client stay? (1 / churn)', num: a, tol: .1, unit: 'months', why: '1 / ' + (ch / 100) + ' = ' + R2(a) + ' months.' }; },
      r => { const f = r.pick([2000, 3000, 4000]), m = r.pick([40, 50, 60]), l = r.pick([10, 20, 25]), a = f * m / 100 * l;
        return { q: 'A client pays $' + f + ' a month, your margin is ' + m + '% and they stay ' + l + ' months. What is their lifetime profit to you?', num: a, tol: 1, unit: '$', why: f + ' x ' + m + '% x ' + l + ' = ' + U(a) + '.' }; },
      { q: 'A senior hire costs more than a junior. When can the senior still be the better choice?', o: ['When they produce more billable value per month than the extra cost', 'Never', 'Only for admin work', 'When the junior is tired'], a: 0, why: 'Compare output against cost, not salary alone.' },
      { q: 'What is the main risk of depending on one big client?', o: ['Losing them could remove a large share of revenue at once', 'You pay too much tax', 'You get too many reviews', 'Staff work too fast'], a: 0, why: 'Concentration risk: one loss can threaten the whole business.' }
    ],
    7: [
      r => { const p = r.pick([200000, 300000, 400000]), m = r.pick([3, 4, 5]), a = p * m;
        return { q: 'An agency earns $' + p + ' a year in profit and similar firms sell for ' + m + ' times profit. What is a fair value?', num: a, tol: 1, unit: '$', why: p + ' x ' + m + ' = ' + U(a) + '.' }; },
      r => { const pct = r.pick([10, 20, 25, 30]), a = 100 - pct;
        return { q: 'You own 100% of a company and sell ' + pct + '% to an investor. What percent do you own now?', num: a, tol: 0, unit: '%', why: '100 - ' + pct + ' = ' + a + '%.' }; },
      r => { const pre = r.pick([2, 3, 4]) * 1e6, inv = r.pick([500, 1000]) * 1e3, a = pre + inv;
        return { q: 'An investor puts $' + inv.toLocaleString('en-US') + ' into a company with a pre-money valuation of ' + U(pre) + '. What is the post-money valuation?', num: a, tol: 1, unit: '$', why: 'Post-money = pre-money + new money = ' + U(a) + '.' }; },
      { q: 'In a negotiation, what strengthens your position most?', o: ['A good alternative if the deal fails', 'Showing you are desperate', 'Accepting the first offer', 'Hiding your costs from yourself'], a: 0, why: 'Your best alternative to the deal sets how much you can push.' }
    ],
    8: [
      r => { const p = r.pick([20, 25, 30]), v = r.pick([8, 10, 12]), a = p - v;
        return { q: 'A part sells for $' + p + ' and has $' + v + ' of variable cost. What is the contribution margin per unit?', num: a, tol: .01, unit: '$', why: p + ' - ' + v + ' = ' + U(a) + '.' }; },
      r => { const f = r.pick([60000, 90000, 120000]), cm = r.pick([6, 10, 12]), a = Math.ceil(f / cm);
        return { q: 'Fixed costs are $' + f + ' a month and each unit contributes $' + cm + '. How many units must you sell to break even?', num: a, tol: 1, unit: 'units', why: f + ' / ' + cm + ' = ' + a + ' units.' }; },
      { q: 'Which of these is a fixed cost for a factory?', o: ['Monthly rent on the building', 'Raw material per unit', 'Packaging per unit', 'Piece-rate wages'], a: 0, why: 'Rent stays the same whatever you make. The others rise with volume.' },
      { q: 'A cheaper supplier has more defective parts. What should you compare?', o: ['Total cost including scrap, returns and delays', 'Only the unit price', 'Only the delivery date', 'Only the supplier\'s size'], a: 0, why: 'Low price can hide high cost in defects.' }
    ],
    9: [
      r => { const a1 = r.pick([900, 1000, 1200]), a2 = r.pick([600, 700, 800]), a3 = r.pick([1100, 1300]), a = Math.min(a1, a2, a3);
        return { q: 'A plant has three stages that can handle ' + a1 + ', ' + a2 + ' and ' + a3 + ' units a day in a row. What is the most it can finish per day?', num: a, tol: 0, unit: 'units', why: 'The slowest stage sets output: ' + a + ' units.' }; },
      { q: 'You have a variable-rate loan. If interest rates rise, your payments:', o: ['Rise', 'Fall', 'Stay the same', 'Stop'], a: 0, why: 'A variable rate follows the market rate.' },
      { q: 'What does hedging a raw material price do?', o: ['Locks in a price to reduce the risk of a spike, at a cost', 'Guarantees a profit', 'Removes all risk', 'Raises the market price'], a: 0, why: 'Hedging trades some upside for certainty.' },
      { q: 'One customer buys half your output and demands a lower price. Why is your position weak?', o: ['Losing them would hurt you much more than it hurts them', 'You have too many customers', 'Prices are too high', 'Your costs are too low'], a: 0, why: 'Big-buyer power comes from your dependence on them.' }
    ],
    10: [
      r => { const p = r.pick([30, 45, 60]), e = r.pick([2, 3, 4]), a = p / e;
        return { q: 'A share trades at $' + p + ' and the company earns $' + e + ' per share a year. What is the price-to-earnings (P/E) ratio?', num: a, tol: .1, why: p + ' / ' + e + ' = ' + R2(a) + '.' }; },
      { q: 'Why do public companies often get higher valuation multiples than private ones?', o: ['Shares can be sold easily and information is audited and shared', 'They are always more profitable', 'They pay no tax', 'They have no debt'], a: 0, why: 'Liquidity and transparency reduce risk for investors.' },
      { q: 'When a company sells new shares at an IPO, existing owners:', o: ['Own a smaller percent of a larger company', 'Own more percent', 'Lose all control by law', 'Are paid in bonds only'], a: 0, why: 'New shares dilute percent ownership.' },
      { q: 'Which is the best long-term sign of good governance?', o: ['Honest reporting and a board that can challenge management', 'A famous founder', 'High pay for executives', 'No outside directors'], a: 0, why: 'Independent oversight and honest numbers protect shareholders.' }
    ],
    11: [
      r => { const rent = r.pick([24000, 30000, 36000]), vac = r.pick([5, 8]), ox = r.pick([8000, 10000, 12000]), a = Math.round(rent * (1 - vac / 100) - ox);
        return { q: 'A property has $' + rent + ' of yearly rent, ' + vac + '% vacancy and $' + ox + ' of operating costs (no mortgage). What is the net operating income (NOI)?', num: a, tol: 1, unit: '$', why: 'Rent after vacancy = ' + U(rent * (1 - vac / 100)) + '. Minus costs = ' + U(a) + '.' }; },
      r => { const n = r.pick([12000, 15000, 18000]), p = r.pick([150000, 200000, 250000]), a = n / p * 100;
        return { q: 'NOI is $' + n + ' and the price is $' + p + '. What is the cap rate (in percent)?', num: a, tol: .05, unit: '%', why: n + ' / ' + p + ' = ' + R2(a) + '%.' }; },
      r => { const cf = r.pick([3000, 4000, 5000]), ci = r.pick([40000, 50000, 60000]), a = cf / ci * 100;
        return { q: 'You invest $' + ci + ' of your own cash and the property gives $' + cf + ' a year after the mortgage. What is the cash-on-cash return (in percent)?', num: a, tol: .05, unit: '%', why: cf + ' / ' + ci + ' = ' + R2(a) + '%.' }; },
      { q: 'Why keep a cash reserve for a rental property?', o: ['Repairs and empty months arrive without warning, and the mortgage is still due', 'To pay less tax', 'Because banks forbid spending', 'To raise the rent'], a: 0, why: 'Reserves stop a normal surprise from becoming a default.' }
    ],
    12: [
      r => { const rent = r.pick([1200, 1500, 1800]), m = r.pick([1, 2, 3]), a = rent * m;
        return { q: 'A unit that rents for $' + rent + ' a month sits empty for ' + m + ' months. How much rent is lost?', num: a, tol: 0, unit: '$', why: rent + ' x ' + m + ' = ' + U(a) + '.' }; },
      { q: 'What is forced appreciation?', o: ['Raising a property\'s value by raising its income or improving it', 'Waiting for the market to rise', 'A law that fixes prices', 'A tax rule'], a: 0, why: 'Value follows NOI, so you can raise it with better management or upgrades.' },
      r => { const n = r.pick([15000, 18000, 24000]), c = r.pick([6, 8, 10]), a = n / (c / 100);
        return { q: 'A building earns NOI of $' + n + ' and similar buildings sell at a ' + c + '% cap rate. What is it worth?', num: a, tol: 1, unit: '$', why: 'Value = NOI / cap rate = ' + n + ' / ' + (c / 100) + ' = ' + U(a) + '.' }; },
      { q: 'What is the main purpose of tenant screening?', o: ['To reduce missed rent and damage', 'To raise the rent', 'To avoid all vacancy', 'To skip leases'], a: 0, why: 'Checking income, history and references lowers the risk of loss.' }
    ],
    13: [
      r => { const pr = r.pick([200000, 300000, 400000]), d = r.pick([10, 20]), drop = r.pick([10, 15]), a = Math.round(pr * drop / 100 / (pr * d / 100) * 100);
        return { q: 'You buy a property for $' + pr + ' with ' + d + '% down. The price falls ' + drop + '%. What percent of your down payment have you lost on paper?', num: a, tol: 1, unit: '%', why: 'Loss = ' + U(pr * drop / 100) + '. Down payment = ' + U(pr * d / 100) + '. The ratio is ' + a + '%. This is how leverage cuts both ways.' }; },
      { q: 'If rates rise sharply, who carries more risk?', o: ['The owner with an adjustable-rate loan', 'The owner with a fixed-rate loan', 'Neither', 'Only renters'], a: 0, why: 'An adjustable rate resets with the market; a fixed rate does not.' },
      r => { const l = r.pick([160000, 240000, 320000]), v = r.pick([200000, 300000, 400000]), a = l / v * 100;
        return { q: 'A loan of $' + l + ' is secured on a property worth $' + v + '. What is the loan-to-value ratio (percent)?', num: a, tol: .1, unit: '%', why: l + ' / ' + v + ' = ' + R2(a) + '%.' }; },
      { q: 'Which habit best protects you through a property downturn?', o: ['Low debt and enough reserves to hold through bad years', 'Borrowing the maximum', 'Selling after any fall', 'Ignoring the loan terms'], a: 0, why: 'Survivors can wait for recovery.' }
    ],
    14: [
      { q: 'What does owning a share of a company mean?', o: ['You own a small part of the business', 'You have lent it money', 'You are guaranteed a dividend', 'You can run it'], a: 0, why: 'A share is a part-ownership claim, not a loan or a guarantee.' },
      r => { const p = r.pick([1000, 2000, 5000]), g = r.pick([5, 7, 10]), a = p * Math.pow(1 + g / 100, 2);
        return { q: 'You invest $' + p + ' and it grows ' + g + '% a year for 2 years with no withdrawals. What is it worth?', num: a, tol: .02, unit: '$', why: p + ' x ' + (1 + g / 100) + '^2 = ' + U(R2(a)) + '.' }; },
      { q: 'Why spread money across many different companies?', o: ['One failure then hurts less', 'It guarantees a profit', 'It removes all market risk', 'It avoids fees'], a: 0, why: 'Diversification cuts the damage from any single failure but does not remove market risk.' },
      { q: 'For most small investors the biggest risk is often:', o: ['Their own reactions, such as panic selling', 'Inflation of paper', 'Lack of news', 'Too many dividends'], a: 0, why: 'Selling in fear and chasing hot stocks destroys returns.' }
    ],
    15: [
      r => { const v = r.pick([100, 120, 150]), pr = r.pick([60, 70, 80]), a = (v - pr) / v * 100;
        return { q: 'You estimate a share is worth $' + v + ' and you can buy it at $' + pr + '. What is your margin of safety (percent of value)?', num: a, tol: .1, unit: '%', why: '(' + v + ' - ' + pr + ') / ' + v + ' = ' + R2(a) + '%.' }; },
      { q: 'A moat in investing means:', o: ['A lasting advantage that protects profits from competitors', 'A large cash balance', 'A high share price', 'A famous CEO'], a: 0, why: 'Brand, cost advantage, network effects or switching costs defend profit.' },
      { q: 'Your circle of competence is:', o: ['The set of businesses you understand well enough to judge', 'Your friends in finance', 'The stocks that rose last year', 'The biggest companies'], a: 0, why: 'Stay inside what you can analyze and say no outside it.' },
      r => { const p = r.pick([40, 60, 90]), e = r.pick([3, 4, 5]), a = e / p * 100;
        return { q: 'A share costs $' + p + ' and earns $' + e + ' per share. What is the earnings yield (percent)?', num: a, tol: .05, unit: '%', why: e + ' / ' + p + ' = ' + R2(a) + '%.' }; }
    ],
    16: [
      { q: 'What usually marks the late stage of a bubble?', o: ['Prices rise far beyond earnings while many new buyers join because of rising prices', 'Falling volumes and low interest', 'Companies paying large dividends', 'Careful investors buying most'], a: 0, why: 'Buying because prices are rising, not because of value, is the classic sign.' },
      { q: 'You borrow as much as you invest and the market falls 50%. What happens to your own money?', o: ['It can be wiped out', 'It falls 25%', 'It is unchanged', 'It doubles'], a: 0, why: 'A 50% fall on a doubled position removes all your equity before interest.' },
      r => { const d = r.pick([20, 25, 50]), a = d / (100 - d) * 100;
        return { q: 'A share falls ' + d + '%. What percent gain does it need to get back to the start?', num: a, tol: .2, unit: '%', why: 'It needs ' + d + ' / ' + (100 - d) + ' = ' + R2(a) + '%. Losses are harder to recover than they look.' }; },
      { q: 'Be greedy when others are fearful. What does this mean in practice?', o: ['Fear can push prices below value, which creates chances if you have done the work', 'Buy anything that has fallen', 'Use more borrowed money in crashes', 'Never sell'], a: 0, why: 'Panic can create bargains, but only for those who know the value and have cash.' }
    ]
  };
  Object.keys(X).forEach(k => { const L = BW.LEVELS[k - 1]; if (L && L.exam) L.exam.push.apply(L.exam, X[k]); });
})(window.BW);
