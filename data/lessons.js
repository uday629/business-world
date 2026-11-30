/* Business World - Online Store (1-4), Real Estate and Stock Market levels (renumbered to 11-16 by lessons2.js): briefing, one-time lesson, exam pool, simulation settings.
   Exam items are either fixed objects or functions (r = seeded random) that build a fresh
   question with new numbers each time, so answers cannot be memorized.
   Fixed question: { q, o:[options], a:indexOfCorrect, why }
   Number question: { q, num:answer, tol:allowedError, unit:'$'|'%'|'', why } */
(function (BW) {
  'use strict';
  const U = BW.fmt.usd, N = BW.fmt.num;

  BW.LEVELS = [
  /* ============================ ONLINE STORE ============================ */
  { id: 1, track: 'store', city: 'maple', title: 'First Dollar', sub: 'Start an online store with $0',
    goalText: 'Earn $2,800 total profit within 12 weeks, starting with no money.',
    learn: ['What makes an offer valuable', 'Why price is not about cost', 'How to find customers with time instead of money'],
    uday: 'You have $0 and 40 hours a week. No stock, no ads. You sell first, then your supplier ships. Let me teach you how an offer works.',
    sim: { weeks: 12, cash: 0, goal: { type: 'profit', v: 2800 }, warm: 160, aud: 0, cust: 0, evp: .42 },
    fail: { cash: 'pets', service: 'gymshark', pricing: 'hormozi', _: 'airbnb' }, win: 'dsc',
    lesson: [
      { t: 'A business solves a problem for money',
        b: '<p>Every business does one thing: it takes something a person wants and delivers it for more than it costs.</p><span class="f">Profit = Revenue - Costs</span><p>You start with <b>$0</b>. So you will use a <b>sell first, buy second</b> model: a customer pays you, then you pay a supplier who ships the product. You need no stock and no savings. The price you pay for this is control: the supplier decides how fast it ships.</p>',
        k: 'You do not need money to start. You need a customer.' },
      { t: 'The Value Equation',
        b: '<p>Why do people pay $5 for one coffee and refuse $2 for another? Alex Hormozi, in his book <b>$100M Offers</b>, explains value with four parts:</p><span class="f">Value = (Dream Outcome x Perceived Likelihood) / (Time Delay x Effort and Sacrifice)</span><ul><li><b>Dream outcome</b>: the result the customer really wants.</li><li><b>Perceived likelihood</b>: how sure they feel it will work for them.</li><li><b>Time delay</b>: how long until they get the result.</li><li><b>Effort and sacrifice</b>: what they must do or give up.</li></ul><p>Make the top two bigger and the bottom two smaller. In your store these are four levers: <b>Bonuses</b>, <b>Proof</b>, <b>Speed</b> and <b>Ease</b>.</p>',
        k: 'You raise value four ways: bigger result, more certainty, less waiting, less effort.',
        check: { q: 'A 30-day money-back guarantee mainly improves which part?', o: ['Dream outcome', 'Perceived likelihood', 'Time delay', 'Product cost'], a: 1, why: 'A guarantee removes risk. The customer feels more certain the purchase will work out, so perceived likelihood rises. The cost to you is more refunds.' } },
      { t: 'Price follows value, not cost',
        b: '<p>Beginners set price by adding a little to their cost. Customers do not care what it cost you. They compare the <b>price</b> to the <b>value they feel</b>.</p><p>Look at what a higher price does. A product costs you $9:</p><ul><li>Sell at $19: you keep $10 per order.</li><li>Sell at $29: you keep $20 per order.</li></ul><p>At $29 you need only <b>half as many customers</b> for the same profit. Fewer orders also means less customer service. But push the price past the value people feel and sales collapse.</p>',
        k: 'To charge more, first make the offer worth more.',
        check: { q: 'You sell 100 units a week at $19 (cost $9). At $29, how many units give the same profit?', o: ['100', '75', '50', '25'], a: 2, why: 'At $19 you earn $10 x 100 = $1,000. At $29 you earn $20 each, so 50 units make $1,000.' } },
      { t: 'Customers without an ad budget',
        b: '<p>In <b>$100M Leads</b> Hormozi lists the only four ways to let people know about your offer, the <b>Core Four</b>:</p><ul><li><b>Warm outreach</b>: personally contact people who already know you.</li><li><b>Free content</b>: post useful things so strangers find you.</li><li><b>Cold outreach</b>: contact strangers one by one.</li><li><b>Paid ads</b>: pay to reach strangers at scale.</li></ul><p>With no money, <b>time is your currency</b>. Warm outreach works immediately but the list of people you know runs out. Content starts slow and keeps growing. A smart beginner starts with outreach and builds content for later.</p>',
        k: 'Outreach pays today. Content pays later. You need both.' },
      { t: 'Every order has hidden costs',
        b: '<p>Your real profit on one order is smaller than price minus product cost:</p><ul><li><b>Payment fee</b>: card processors typically take about 2.9% plus 30 cents per sale.</li><li><b>Refunds</b>: some buyers will send it back.</li><li><b>Extras</b> you promised: faster shipping, bundles.</li></ul><p>And there is one more cost: <b>your time</b>. Every order creates questions and problems. Ignore customers and your reputation falls, then fewer visitors trust you enough to buy. Keep some hours for service every week.</p>',
        k: 'Know your profit per order. Protect your reputation: it multiplies everything else.' }
    ],
    exam: [
      r => { const p = r.pick([24, 29, 34, 39]), c = r.pick([8, 9, 11, 12]), a = p - c - (p * .029 + .3);
        return { q: 'You sell a product for $' + p + '. It costs you $' + c + '. The payment processor takes 2.9% plus $0.30. What is your profit on one order? (in dollars, to the cent)', num: a, tol: .02, unit: '$', why: 'Fee = ' + p + ' x 0.029 + 0.30 = $' + (p * .029 + .3).toFixed(2) + '. Profit = ' + p + ' - ' + c + ' - fee = $' + a.toFixed(2) + '.' }; },
      { q: 'Which change raises the value of an offer WITHOUT lowering the price?', o: ['Delivering in 2 days instead of 2 weeks', 'A 20% discount code', 'Spending more hours on outreach', 'Switching to a cheaper supplier with slower shipping'], a: 0, why: 'Faster delivery cuts time delay, one of the four parts of value. A discount changes price, outreach changes reach, and slower shipping lowers value.' },
      { q: 'In the Value Equation, which two parts do you want to make SMALLER?', o: ['Time delay, and effort and sacrifice', 'Dream outcome and perceived likelihood', 'Dream outcome and time delay', 'Perceived likelihood and effort'], a: 0, why: 'Time delay and effort sit on the bottom of the equation. Less waiting and less effort mean more value.' },
      r => { const n = r.pick([80, 100, 120]), x = r.pick([30, 40]), a = Math.round(n * (100 - x) / 100) * 20;
        return { q: 'You sell ' + n + ' units a week at $20. Each costs you $10. You raise the price to $30 and lose ' + x + '% of your buyers. What is your new weekly profit?', num: a, tol: 1, unit: '$', why: 'Buyers left: ' + Math.round(n * (100 - x) / 100) + '. Profit each is now $20. ' + Math.round(n * (100 - x) / 100) + ' x 20 = ' + U(a) + ', compared with ' + U(n * 10) + ' before.' }; },
      { q: 'You have $0 and 40 free hours this week. What is the smartest first move?', o: ['Personally contact people who already know you and make them an offer', 'Wait until you can afford advertising', 'Order 500 units of stock on credit', 'Spend the week designing a logo'], a: 0, why: 'Warm outreach costs only time and brings the first sales and feedback fastest.' },
      { q: 'What is the main COST of offering a money-back guarantee?', o: ['More refunds', 'Slower shipping', 'Higher payment fees', 'Fewer visitors'], a: 0, why: 'A guarantee lifts trust and sales, and some of those extra buyers will claim it.' },
      r => { const v = r.pick([300, 400, 500]), cv = r.pick([2, 3, 4]), p = r.pick([25, 30, 40]), c = r.pick([10, 12, 15]), f = r.pick([40, 60]), a = v * cv / 100 * (p - c) - f;
        return { q: v + ' people visit your store this week and ' + cv + '% buy. Price is $' + p + ', total cost per order is $' + c + ', and you have $' + f + ' of fixed weekly costs. What is the week\'s profit?', num: a, tol: 1, unit: '$', why: 'Orders = ' + v + ' x ' + cv + '% = ' + v * cv / 100 + '. Profit = ' + v * cv / 100 + ' x (' + p + ' - ' + c + ') - ' + f + ' = ' + U(a) + '.' }; }
    ] },

  { id: 2, track: 'store', city: 'calder', title: 'Paid Growth', sub: 'Turn advertising into profit',
    goalText: 'Grow your cash from $2,500 to $12,600 within 16 weeks.',
    learn: ['Customer acquisition cost (CAC)', 'Lifetime value (LTV) and the 3 to 1 rule', 'Why ads get more expensive as you scale'],
    uday: 'You proved people want it. Now Los Angeles will sell you all the attention you can pay for. Most people here lose money doing exactly that.',
    sim: { weeks: 16, cash: 2500, goal: { type: 'cash', v: 12600 }, ads: 1, upsell: 1, loan: 4000, tools: 40, sat: 4000, warm: 120, aud: 1500, cust: 150, evp: .45 },
    fail: { cash: 'pets', service: 'gymshark', pricing: 'netflix', _: 'pets' }, win: 'hormozi',
    lesson: [
      { t: 'What does a customer cost?',
        b: '<p>Paid ads buy visitors. Some visitors buy. Divide what you spent by the customers you won and you have the most important number in advertising:</p><span class="f">CAC = Ad spend / New customers</span><p>Spend $600, win 30 customers, and each one cost you <b>$20</b>. If you only earn $15 of gross profit from that customer, you have just paid $20 to receive $15.</p>',
        k: 'An ad is not "working" because it brings sales. It works when a customer earns more than they cost.',
        check: { q: 'You spend $900 on ads and gain 45 customers. What is your CAC?', o: ['$45', '$20', '$9', '$2'], a: 1, why: '900 / 45 = $20 per customer.' } },
      { t: 'What is a customer worth?',
        b: '<p>A customer may buy more than once. Their <b>lifetime value</b> is all the gross profit they ever bring you:</p><span class="f">LTV = Gross profit per order x Number of orders</span><p>Hormozi\'s guide for a healthy business is that lifetime gross profit should be at least <b>3 times</b> the cost to acquire the customer. Below that, small problems wipe out your margin. Far above it, you can probably afford to grow faster.</p>',
        k: 'Aim for LTV at least 3 times CAC.',
        check: { q: 'Gross profit per order is $20. A typical customer orders 3 times. CAC is $15. What is LTV to CAC?', o: ['1.3 to 1', '3 to 1', '4 to 1', '60 to 1'], a: 2, why: 'LTV = 20 x 3 = $60. 60 / 15 = 4 to 1.' } },
      { t: 'The next dollar costs more',
        b: '<p>Your first ad dollars reach the people most likely to buy. As you spend more, you reach people who care less, so each click costs more and fewer of them buy.</p><p>This means <b>average</b> CAC hides the truth. Your first $500 might win customers at $12 each while your last $500 wins them at $30. Always ask: what did the <b>last</b> dollars bring?</p><p>Scale in steps, watch the numbers each week, and pull back when the extra customers cost more than they earn.</p>',
        k: 'Judge ads by the marginal customer, not the average one.' },
      { t: 'Earn more per customer',
        b: '<p>There are two ways to win at ads: pay less for a customer, or <b>earn more from each one</b>. The second is usually easier.</p><ul><li><b>Upsell</b>: offer something extra at checkout.</li><li><b>Bundle</b>: sell a set instead of a single item.</li><li><b>Repeat sales</b>: keep them coming back.</li></ul><p>A classic marketing saying, often credited to Dan Kennedy, puts it this way: the business that can spend the most to acquire a customer wins. You can only spend more if each customer is worth more.</p>',
        k: 'A higher order value lets you outbid rivals for the same customer.' },
      { t: 'Good numbers can still bankrupt you',
        b: '<p>You pay for the ad <b>today</b>. If the profit comes back over six months of repeat orders, your bank account empties long before the customer has paid you back.</p><p>That is why, when cash is tight, you want the <b>first order</b> to cover the cost of winning the customer. Hormozi calls this client-financed acquisition: the customer\'s own first purchases pay for finding the next customer.</p><p>You now have a credit line at 24% yearly interest. It is a bridge for a few weeks, never a way of life.</p>',
        k: 'Know how many weeks it takes to earn back your CAC.' }
    ],
    exam: [
      r => { const n = r.pick([30, 40, 50, 60]), c = r.pick([12, 15, 20, 24]);
        return { q: 'You spent ' + U(n * c) + ' on ads this week and won ' + n + ' new customers. What is your CAC?', num: c, tol: .05, unit: '$', why: U(n * c) + ' / ' + n + ' = $' + c + '.' }; },
      r => { const g = r.pick([18, 20, 25]), n = r.pick([2, 3, 4]), c = r.pick([10, 12, 15, 20]), a = g * n / c;
        return { q: 'Gross profit per order is $' + g + '. The average customer orders ' + n + ' times. CAC is $' + c + '. What is the LTV to CAC ratio? (one decimal)', num: a, tol: .06, unit: '', why: 'LTV = ' + g + ' x ' + n + ' = $' + g * n + '. ' + g * n + ' / ' + c + ' = ' + a.toFixed(1) + '.' }; },
      { q: 'Your first $500 a week of ads wins customers at $12 each. The next $500 wins them at $30 each. Each customer brings $24 of gross profit. What should you do?', o: ['Keep the first $500 and cut the second', 'Keep both, because the average CAC is fine', 'Double the budget again', 'Stop all advertising'], a: 0, why: 'The second $500 buys customers for $30 who only earn $24. Averages hide that loss.' },
      r => { const b = r.pick([60, 70, 80]), c = r.pick([22, 25, 28]), a = b * .5 - c;
        return { q: 'CAC is $' + c + ' and your gross margin is 50%. An upsell lifts the average order from $40 to $' + b + '. How much gross profit is left per new customer after paying CAC?', num: a, tol: .5, unit: '$', why: 'Gross profit = ' + b + ' x 50% = $' + b * .5 + '. Minus CAC $' + c + ' = $' + a + '. At a $40 order it would have been ' + U(20 - c) + '.' }; },
      { q: 'How can a store with excellent lifetime value still run out of money while growing with ads?', o: ['It pays for each customer today but the profit returns slowly over months', 'Lifetime value is always wrong', 'Ads stop working after a month', 'Customers demand refunds on every order'], a: 0, why: 'Cash leaves at once and comes back slowly. Fast growth multiplies that gap.' },
      { q: 'In Hormozi\'s guide, lifetime gross profit per customer should be at least how many times the CAC?', o: ['1', '2', '3', '10'], a: 2, why: 'About 3 to 1 leaves enough margin for costs you did not plan for.' },
      r => { const pr = r.pick([[36, 12], [45, 15], [60, 12], [60, 15], [48, 12]]);
        return { q: 'CAC is $' + pr[0] + '. Each customer brings $' + pr[1] + ' of gross profit per month. How many months until you have earned back the CAC?', num: pr[0] / pr[1], tol: .05, unit: '', why: pr[0] + ' / ' + pr[1] + ' = ' + pr[0] / pr[1] + ' months.' }; }
    ] },

  { id: 3, track: 'store', city: 'bright', title: 'Scale Without Dying', sub: 'Stock, staff and cash flow',
    goalText: 'Grow your net worth (cash + stock - debt) from $15,000 to $62,000 within 20 weeks.',
    learn: ['Why profit is not cash', 'Reorder points and stockouts', 'When a hire pays for itself'],
    uday: 'Memphis is where stores become companies. You will buy stock in bulk now: cheaper per unit, but your cash sits on a shelf for weeks. This is where most growing stores die.',
    sim: { weeks: 20, cash: 15000, goal: { type: 'networth', v: 62000 }, ads: 1, upsell: 1, inv: 1, staff: 1, loan: 15000, tools: 90, sat: 9000, warm: 100, aud: 6000, cust: 900, evp: .45 },
    fail: { cash: 'lego', service: 'zappos', pricing: 'netflix', _: 'lego' }, win: 'zappos',
    lesson: [
      { t: 'Profit is not cash',
        b: '<p>From now on you hold your own stock. Buying in bulk cuts your unit cost by more than a quarter. But follow the money:</p><ul><li><b>Today</b>: you pay the supplier.</li><li><b>3 weeks later</b>: the stock arrives.</li><li><b>Over the next weeks</b>: it slowly sells.</li></ul><p>Your accounts may show a healthy profit while your bank balance falls, because the cash is sitting in boxes. Businesses do not die from low profit. They die from an empty bank account.</p>',
        k: 'Stock is cash that cannot pay bills.' },
      { t: 'When to reorder',
        b: '<p>Order too late and you run out. A stockout loses the sale and damages your reputation. Order too much and your cash is frozen.</p><span class="f">Reorder point = Weekly sales x Delivery weeks + Safety stock</span><p>If you sell 150 a week and delivery takes 3 weeks, you will sell 450 while you wait. Add a safety margin for a good week, and reorder when stock falls to that level.</p>',
        k: 'Reorder based on how long delivery takes, not on when the shelf is empty.',
        check: { q: 'You sell 200 units a week. Delivery takes 3 weeks. You want 150 units of safety stock. At what stock level do you reorder?', o: ['200', '600', '750', '950'], a: 2, why: '200 x 3 = 600 sold while waiting, plus 150 safety = 750.' } },
      { t: 'The bulk discount trap',
        b: '<p>Suppliers reward big orders. 18% off for 4,000 units sounds irresistible.</p><p>But if you sell 150 a week, 4,000 units is half a year of stock. That cash cannot buy ads, pay staff or cover a bad month. And if demand changes, you own a mountain of something nobody wants.</p><p>A discount is only real if you can afford to wait for it.</p>',
        k: 'Buy what you can sell in a few weeks, even at a higher unit cost, when cash is tight.' },
      { t: 'Hiring',
        b: '<p>You have 40 hours. At some point answering customers takes all of them, and nothing else gets done. A hire buys your time back.</p><p>But a wage is a <b>fixed cost</b>: it is due every week whether you sell or not. Before hiring, work out how many extra orders the hire must make possible:</p><span class="f">Break-even orders = Weekly wage / Gross profit per order</span><p>Hire when a real bottleneck is costing you more than the wage.</p>',
        k: 'Hire to remove a bottleneck you can measure.',
        check: { q: 'A support assistant costs $520 a week. Gross profit per order is $20. How many extra weekly orders pay for the hire?', o: ['13', '20', '26', '52'], a: 2, why: '520 / 20 = 26 orders a week.' } },
      { t: 'Growth eats cash',
        b: '<p>Here is the cruel part. The faster you grow, the more cash you need: more stock, more ads, more staff, all paid <b>before</b> the customers pay you.</p><p>So a company can double its sales and go bankrupt in the same quarter. Protect yourself:</p><ul><li>Know your <b>runway</b>: cash divided by weekly losses.</li><li>Keep a cash buffer for surprises.</li><li>Grow at the speed your cash allows.</li></ul>',
        k: 'Never grow faster than your cash can follow.' }
    ],
    exam: [
      r => { const w = r.pick([120, 150, 200]), l = r.pick([2, 3, 4]), s = r.pick([100, 150]);
        return { q: 'You sell ' + w + ' units a week. Delivery takes ' + l + ' weeks. You keep ' + s + ' units of safety stock. What is your reorder point in units?', num: w * l + s, tol: .5, unit: '', why: w + ' x ' + l + ' + ' + s + ' = ' + (w * l + s) + ' units.' }; },
      r => { const q = r.pick([1000, 1500, 2000]), c = r.pick([6, 8, 9]), w = r.pick([100, 125, 250]);
        return { q: 'You order ' + N(q) + ' units at $' + c + ' each and sell ' + w + ' a week. How many weeks will this stock last?', num: q / w, tol: .05, unit: '', why: N(q) + ' / ' + w + ' = ' + q / w + ' weeks. You pay ' + U(q * c) + ' today and wait that long to get it all back.' }; },
      { q: 'Your store made $8,000 profit this month on paper, but your bank balance fell. What is the most likely reason?', o: ['You paid for stock that has not sold yet', 'The profit figure must be fake', 'Customers paid too quickly', 'Payment fees were refunded'], a: 0, why: 'Stock is paid for when ordered and only becomes a cost in the accounts when it sells.' },
      r => { const pr = r.pick([[480, 16], [480, 20], [480, 24], [600, 20], [600, 24], [520, 20]]);
        return { q: 'A new hire costs $' + pr[0] + ' a week. Your gross profit per order is $' + pr[1] + '. How many extra orders a week must the hire make possible to pay for themselves?', num: pr[0] / pr[1], tol: .5, unit: '', why: pr[0] + ' / ' + pr[1] + ' = ' + pr[0] / pr[1] + ' orders.' }; },
      r => { const c = r.pick([12000, 18000, 24000]), b = r.pick([1500, 2000, 3000]);
        return { q: 'You have ' + U(c) + ' in the bank and are losing ' + U(b) + ' a week. What is your runway in weeks?', num: c / b, tol: .05, unit: '', why: U(c) + ' / ' + U(b) + ' = ' + c / b + ' weeks.' }; },
      { q: 'A supplier offers 18% off if you order 4,000 units, about 6 months of sales, instead of 500. Cash is tight. What is the best choice?', o: ['Order the smaller batch and keep your cash', 'Take the discount: cheaper is always better', 'Borrow at 24% to take the discount', 'Stop selling until you can afford 4,000'], a: 0, why: 'Cash locked in six months of stock cannot pay for ads, wages or surprises.' },
      { q: 'What does "growth eats cash" mean?', o: ['Selling more means paying for stock, ads and staff before customers pay you', 'Growing companies pay more tax', 'Big companies waste money', 'Growth lowers your prices'], a: 0, why: 'Costs come first and income later. Faster growth widens the gap.' }
    ] },

  { id: 4, track: 'store', city: 'solara', title: 'The Machine', sub: 'Build a business someone would buy',
    goalText: 'Build a business valued at $2,200,000 or more within 24 weeks.',
    learn: ['Retention and owned customers', 'Platform risk', 'What makes a business valuable to a buyer'],
    uday: 'Welcome to San Francisco. Here nobody asks what you sell. They ask what your business is worth. A buyer pays for profit that will continue without you.',
    sim: { weeks: 24, cash: 60000, goal: { type: 'valuation', v: 2200000 }, ads: 1, upsell: 1, inv: 1, staff: 1, retain: 1, loan: 40000, tools: 250, sat: 22000, warm: 100, aud: 20000, cust: 5000, evp: .5 },
    fail: { cash: 'lego', service: 'starbucks08', pricing: 'netflix', _: 'apple97' }, win: 'starbucks08',
    lesson: [
      { t: 'The cheapest customer is one you already have',
        b: '<p>Winning a new customer costs money every time. A past customer already trusts you and costs almost nothing to reach, if you have a way to reach them.</p><p>An <b>email list</b> is a channel you own. No ad platform can raise its price or switch it off. Each repeat order raises lifetime value with no acquisition cost at all.</p>',
        k: 'Retention raises LTV for free. Own your customer list.',
        check: { q: 'Gross profit per order is $25. A retention program lifts the average customer from 1.5 orders to 2.5. How much more is each customer worth?', o: ['$10', '$25', '$37.50', '$62.50'], a: 1, why: 'One extra order x $25 = $25 more lifetime gross profit per customer.' } },
      { t: 'Platform risk',
        b: '<p>If most of your sales come from one ad platform, your business belongs to that platform. One account ban, one rule change or one price rise and your income can fall by half overnight.</p><p>A strong business stands on several legs: ads, content, email, repeat buyers. Spread your sources of customers before you are forced to.</p>',
        k: 'If one channel can end your business, you have a risk, not a strategy.' },
      { t: 'Brand',
        b: '<p>A brand is the trust people feel before they have looked at the details. A trusted brand can charge more, pays less for attention, and keeps customers when a rival is cheaper.</p><p>Brand is not a logo. It is built by keeping the same promise thousands of times: the product arrives, it works, and problems are fixed. It builds slowly and breaks quickly.</p>',
        k: 'Brand is reputation at scale. It lets you escape price wars.' },
      { t: 'A business, not a job',
        b: '<p>If nothing happens unless you personally do it, a buyer is not buying a business. They are buying a job, and they will not pay much for it.</p><p>A real business has <b>systems</b>: an operations manager, trained staff, written processes. The owner can leave for a month and the machine keeps running.</p>',
        k: 'Make yourself replaceable. That is what makes the business valuable.' },
      { t: 'What a buyer pays',
        b: '<p>Small businesses are usually sold for a <b>multiple</b> of yearly profit:</p><span class="f">Value = Yearly profit x Multiple</span><p>$150,000 profit at a multiple of 3 is $450,000. The multiple is the buyer\'s opinion of risk. It rises with repeat customers, several sales channels, a strong reputation and a business that runs without the owner. It falls when sales depend on one platform or one person.</p>',
        k: 'You raise value two ways: more profit, and safer profit.',
        check: { q: 'A store earns $200,000 a year and is valued at a multiple of 3.5. What is it worth?', o: ['$57,000', '$350,000', '$600,000', '$700,000'], a: 3, why: '200,000 x 3.5 = $700,000.' } }
    ],
    exam: [
      r => { const p = r.pick([120000, 150000, 200000]), m = r.pick([2.5, 3, 3.5]);
        return { q: 'A business earns ' + U(p) + ' profit a year and buyers pay a multiple of ' + m + '. What is it worth?', num: p * m, tol: 1, unit: '$', why: U(p) + ' x ' + m + ' = ' + U(p * m) + '.' }; },
      { q: 'Which of these raises a buyer\'s multiple the most?', o: ['A large share of sales from repeat customers on your own email list', 'One viral advertisement', 'The owner working 80 hours a week', 'Cutting prices below every rival'], a: 0, why: 'Repeat income from customers you own is predictable and low risk, which is what buyers pay for.' },
      r => { const g = r.pick([20, 25, 30]), n1 = r.pick([1.2, 1.5]), n2 = r.pick([2, 2.5]), a = g * (n2 - n1);
        return { q: 'Gross profit per order is $' + g + '. A loyalty program raises the average customer from ' + n1 + ' orders to ' + n2 + '. By how much does lifetime gross profit per customer rise?', num: a, tol: .05, unit: '$', why: g + ' x (' + n2 + ' - ' + n1 + ') = $' + a.toFixed(2) + '.' }; },
      { q: '80% of your sales come from a single ad platform. What is the biggest danger?', o: ['One ban or rule change can remove most of your sales overnight', 'Your CAC will fall too low', 'Customers will buy too often', 'Your stock will arrive early'], a: 0, why: 'Concentration in a channel you do not control is platform risk.' },
      { q: 'A giant rival cuts its price by 30%. What is your best response?', o: ['Strengthen your offer and brand so customers do not compare on price alone', 'Cut your price by 35%', 'Stop serving existing customers to save money', 'Pretend it is not happening and change nothing ever'], a: 0, why: 'A small firm cannot win a price war with a giant. It can win on value, service and trust.' },
      { q: 'A buyer finds that nothing in your business works unless you do it personally. What happens to the price they offer?', o: ['It falls: they would be buying a job', 'It rises: you are clearly essential', 'Nothing changes', 'They pay double for your expertise'], a: 0, why: 'Profit that depends on one person is risky profit, so the multiple drops.' },
      r => { const a = r.pick([60000, 70000]), b = r.pick([20000, 25000]), c = r.pick([10000, 15000]), s = a / (a + b + c) * 100;
        return { q: 'Sales by channel: ads ' + U(a) + ', email ' + U(b) + ', content ' + U(c) + '. What percent of sales depends on ads? (nearest whole number)', num: s, tol: .6, unit: '%', why: U(a) + ' / ' + U(a + b + c) + ' = ' + s.toFixed(0) + '%.' }; }
    ] },

  /* ============================ REAL ESTATE ============================ */
  { id: 5, track: 'estate', city: 'ridge', title: 'First Rental', sub: 'Buy a property that pays you',
    goalText: 'Within 30 months: own a rental, earn $150 a month or more in cash flow, and reach $43,000 net worth.',
    learn: ['NOI, cap rate and cash-on-cash return', 'How a mortgage changes the numbers', 'Why reserves matter'],
    uday: 'You have $38,000. In Indianapolis that buys a small rental, if you choose well. The seller will show you beautiful numbers. Do not believe them. Do your own.',
    sim: { months: 30, cash: 38000, goal: { nw: 43000, cf: 150, units: 1 }, scen: 'steady', evp: .08 },
    fail: { cash: 'ggp', cf: 'stuytown', nw: 'stuytown', _: 'stuytown' }, win: 'stuytown',
    lesson: [
      { t: 'Four ways a rental pays you',
        b: '<p>A rental property can make money in four ways:</p><ul><li><b>Cash flow</b>: rent left over after every bill.</li><li><b>Appreciation</b>: the property becomes worth more.</li><li><b>Loan paydown</b>: the tenant\'s rent pays off your mortgage.</li><li><b>Tax benefits</b>: real, but different in every country, so this game leaves them out.</li></ul><p>Only one of these pays your bills this month: cash flow. Appreciation is a hope. Cash flow is survival.</p>',
        k: 'Buy for cash flow. Treat appreciation as a bonus.' },
      { t: 'NOI and cap rate',
        b: '<p>Start by ignoring the loan. Ask what the property earns on its own:</p><span class="f">NOI = Rent - Operating costs</span><p>Operating costs are property tax, insurance, repairs, management and the months it sits empty. NOI stands for net operating income.</p><span class="f">Cap rate = Yearly NOI / Price</span><p>Cap rate lets you compare any two properties, whatever their price or loan.</p>',
        k: 'NOI is what the building earns. Cap rate is its yield.',
        check: { q: 'Rent is $1,200 a month. Operating costs are $400 a month. The price is $120,000. What is the cap rate?', o: ['4%', '8%', '10%', '12%'], a: 1, why: 'NOI = 800 x 12 = $9,600 a year. 9,600 / 120,000 = 8%.' } },
      { t: 'The mortgage',
        b: '<p>Few people pay cash. You put some money down and borrow the rest. Now:</p><span class="f">Cash flow = NOI - Loan payment</span><p>And the return on <b>your</b> money is:</p><span class="f">Cash-on-cash return = Yearly cash flow / Cash you invested</span><p>Cash invested means the down payment plus closing costs plus any repairs. A loan can raise your return, because you control a whole property with a quarter of its price. It also adds a bill that arrives every month, whether or not the tenant pays.</p>',
        k: 'A loan lifts returns and adds a payment that never takes a month off.',
        check: { q: 'You invest $30,000 in cash. The property leaves you $250 a month after all costs and the loan. What is your cash-on-cash return?', o: ['0.8%', '8.3%', '10%', '12%'], a: 2, why: '250 x 12 = $3,000 a year. 3,000 / 30,000 = 10%.' } },
      { t: 'Rules of thumb, and seller numbers',
        b: '<p>Two quick screens used by rental investors:</p><ul><li><b>1% rule</b>: if monthly rent is at least about 1% of the price, look closer.</li><li><b>50% rule</b>: over time, operating costs tend to eat about half the rent, before the loan.</li></ul><p>These are screens, not answers. And beware the seller\'s sheet: it usually shows the best rent ever achieved, no empty months and no repairs. Always redo the numbers with your own assumptions for vacancy and maintenance.</p>',
        k: 'Screen fast with rules of thumb. Decide with your own numbers.' },
      { t: 'Reserves and DSCR',
        b: '<p>Banks measure safety with one ratio:</p><span class="f">DSCR = NOI / Loan payment</span><p>DSCR is the debt service coverage ratio. Above 1, rent covers the loan. Lenders want a cushion above that, and so should you.</p><p>Then keep <b>reserves</b>: several months of costs in cash. A tenant leaves, a heater dies, and the mortgage is still due. Landlords rarely fail because the property was bad. They fail because they had no cash when a normal problem arrived.</p>',
        k: 'Never spend your last dollar on the down payment.' }
    ],
    exam: [
      r => { const rent = r.pick([1100, 1250, 1400]), e = r.pick([350, 420, 480]), p = r.pick([120000, 140000, 160000]), a = (rent - e) * 12 / p * 100;
        return { q: 'Rent is ' + U(rent) + ' a month, operating costs are ' + U(e) + ' a month and the price is ' + U(p) + '. What is the cap rate? (percent, one decimal)', num: a, tol: .06, unit: '%', why: 'NOI = (' + rent + ' - ' + e + ') x 12 = ' + U((rent - e) * 12) + '. Divided by ' + U(p) + ' = ' + a.toFixed(1) + '%.' }; },
      r => { const cf = r.pick([2400, 3000, 3600]), inv = r.pick([30000, 36000, 40000]), a = cf / inv * 100;
        return { q: 'A rental gives you ' + U(cf) + ' of cash flow a year. You invested ' + U(inv) + ' of your own cash. What is the cash-on-cash return? (percent, one decimal)', num: a, tol: .06, unit: '%', why: U(cf) + ' / ' + U(inv) + ' = ' + a.toFixed(1) + '%.' }; },
      r => { const rent = r.pick([1300, 1500, 1700]), e = r.pick([450, 520]), m = r.pick([600, 700, 780]);
        return { q: 'Rent ' + U(rent) + ', operating costs ' + U(e) + ', loan payment ' + U(m) + ', all per month. What is the monthly cash flow?', num: rent - e - m, tol: .5, unit: '$', why: rent + ' - ' + e + ' - ' + m + ' = ' + U(rent - e - m) + '.' }; },
      { q: 'Which listing passes the 1% rule?', o: ['A $150,000 house renting for $1,600', 'A $220,000 house renting for $1,700', 'A $95,000 condo renting for $800', 'A $310,000 duplex renting for $2,400'], a: 0, why: '1,600 / 150,000 = 1.07%. The others are 0.77%, 0.84% and 0.77%.' },
      r => { const rent = r.pick([1200, 1400, 1600, 2000]), m = r.pick([400, 500, 550]);
        return { q: 'Rent is ' + U(rent) + ' a month and the loan payment is ' + U(m) + '. Using the 50% rule, what monthly cash flow should you expect?', num: rent * .5 - m, tol: .5, unit: '$', why: 'Half the rent, ' + U(rent * .5) + ', goes to operating costs. ' + U(rent * .5) + ' - ' + U(m) + ' = ' + U(rent * .5 - m) + '.' }; },
      r => { const n = r.pick([900, 1000, 1200]), d = r.pick([600, 750, 800]), a = n / d;
        return { q: 'NOI is ' + U(n) + ' a month and the loan payment is ' + U(d) + ' a month. What is the DSCR? (two decimals)', num: a, tol: .011, unit: '', why: n + ' / ' + d + ' = ' + a.toFixed(2) + '.' }; },
      { q: 'A seller\'s information sheet shows 0% vacancy and no repair costs. What should you do?', o: ['Redo the numbers with realistic vacancy, repairs and reserves', 'Trust it: the seller knows the property best', 'Offer more than the asking price', 'Assume rents will double'], a: 0, why: 'Every property has empty months and repairs. Seller numbers show the best case.' },
      { q: 'Which of these is NOT a way a rental property makes you money?', o: ['The yearly property tax bill', 'Monthly cash flow', 'The tenant\'s rent paying down your loan', 'The property rising in value'], a: 0, why: 'Property tax is a cost. The others are three of the four sources of return.' }
    ] },

  { id: 6, track: 'estate', city: 'ashton', title: 'Landlord', sub: 'Tenants, repairs and recycling your cash',
    goalText: 'Within 42 months: own 2 or more properties, earn $350 a month in cash flow, and reach $98,000 net worth.',
    learn: ['Vacancy and tenant screening', 'Forced appreciation', 'The BRRRR method'],
    uday: 'Austin is a student town: high rents, high turnover, tired houses. You have $75,000, which is not enough to buy three good houses outright. You will have to make your money work twice.',
    sim: { months: 42, cash: 75000, goal: { nw: 98000, cf: 350, units: 2 }, scen: 'bump', arm: 1, evp: .1 },
    fail: { cash: 'ggp', cf: 'stuytown', nw: 'crisis08', units: 'stuytown', _: 'stuytown' }, win: 'zappos',
    lesson: [
      { t: 'Vacancy is the silent killer',
        b: '<p>One empty month costs 1/12 of a year\'s rent: about <b>8.3%</b>. Two empty months cost 16.7%, more than most landlords earn in profit.</p><p>The main cause of vacancy is asking too much. Rent $100 above the market and the house may sit empty for an extra month or two. You would need most of a year of the higher rent just to get back to even.</p>',
        k: 'A slightly cheaper full house beats an expensive empty one.',
        check: { q: 'Rent is $1,400. You ask $1,500 and it takes one extra month to fill. Over the next 12 months, how do you compare with keeping $1,400 and filling it at once?', o: ['$1,200 better', '$100 better', '$300 worse', '$1,500 worse'], a: 2, why: '11 months x $1,500 = $16,500 against 12 x $1,400 = $16,800. You are $300 worse off.' } },
      { t: 'Choose tenants carefully',
        b: '<p>A bad tenant costs far more than an empty month: unpaid rent, legal costs to evict and damage to repair.</p><p>Careful landlords <b>screen</b>: they check income, a common standard being income of about 3 times the rent, and they call previous landlords. Screening costs a little and takes longer to fill the unit. It is still one of the best investments in the business.</p>',
        k: 'Waiting two extra weeks for a good tenant is cheap insurance.' },
      { t: 'Big repairs are certain, only the date is unknown',
        b: '<p>Roofs, heating systems and water heaters wear out on a schedule. These big, rare costs are called <b>capital expenditure</b>, or CapEx.</p><p>A $12,000 roof that lasts 25 years really costs $40 every month. Set that money aside monthly and the bill is no surprise. Pretend it does not exist and one bad month can empty your account.</p>',
        k: 'Budget for the roof every month, not on the day it leaks.' },
      { t: 'Forced appreciation',
        b: '<p>You cannot control the housing market. You can control the <b>condition</b> of your property.</p><p>A worn house sells at a discount and rents for less. Renovate it and two things rise together: the rent, and the value. This is forced appreciation. It is the one kind of appreciation that does not depend on luck.</p><p>The catch: renovation costs cash and the house earns nothing while the work is done.</p>',
        k: 'Buy the problem a little money can fix.' },
      { t: 'BRRRR',
        b: '<p>With limited cash, how do you buy several properties? Investors use a method known as <b>BRRRR</b>:</p><ul><li><b>Buy</b> a worn property below market value.</li><li><b>Rehab</b> it.</li><li><b>Rent</b> it at the new, higher rent.</li><li><b>Refinance</b>: the bank lends about 75% of the new, higher value. You get most of your cash back.</li><li><b>Repeat</b> with that same cash.</li></ul><p>The risks: the renovation costs more than planned, the bank values it lower than you hoped, or interest rates rise before you refinance.</p>',
        k: 'Refinancing lets the same dollars buy the next house.',
        check: { q: 'You buy for $90,000 and spend $25,000 on rehab. The bank values it at $140,000 and lends 75%. How much of your cash is still in the deal?', o: ['$0', '$10,000', '$25,000', '$35,000'], a: 1, why: 'You put in $115,000. The loan is 75% x 140,000 = $105,000. 115,000 - 105,000 = $10,000 left in.' } }
    ],
    exam: [
      r => { const v = r.pick([1, 2, 3]), a = v / 12 * 100;
        return { q: 'A rental sits empty for ' + v + ' month' + (v > 1 ? 's' : '') + ' in a year. What percent of the year\'s rent is lost? (one decimal)', num: a, tol: .06, unit: '%', why: v + ' / 12 = ' + a.toFixed(1) + '%.' }; },
      r => { const R = r.pick([1200, 1400, 1600]), x = r.pick([50, 100]), a = 11 * (R + x) - 12 * R;
        return { q: 'Market rent is ' + U(R) + '. You ask ' + U(R + x) + ' instead and it takes one extra month to fill. Over 12 months, what is the difference compared with charging ' + U(R) + ' and filling it immediately? (negative if worse)', num: a, tol: 1, unit: '$', why: '11 x ' + (R + x) + ' = ' + U(11 * (R + x)) + ' against 12 x ' + R + ' = ' + U(12 * R) + '. Difference ' + U(a) + '.' }; },
      r => { const s = r.pick([[90, 25, 140], [85, 25, 140], [90, 20, 140], [95, 25, 150]]), a = (s[0] + s[1] - .75 * s[2]) * 1000;
        return { q: 'BRRRR deal: buy for $' + s[0] + ',000, rehab $' + s[1] + ',000. The bank values it at $' + s[2] + ',000 and lends 75%. How much of your own cash stays in the deal? (ignore fees)', num: a, tol: 1, unit: '$', why: 'Cash in = ' + U((s[0] + s[1]) * 1000) + '. Loan = 75% x ' + U(s[2] * 1000) + ' = ' + U(.75 * s[2] * 1000) + '. Left in = ' + U(a) + '.' }; },
      r => { const c = r.pick([9000, 12000, 15000]), y = r.pick([20, 25]), a = c / (y * 12);
        return { q: 'A roof costs ' + U(c) + ' and lasts ' + y + ' years. How much should you set aside each month for it?', num: a, tol: .6, unit: '$', why: U(c) + ' / (' + y + ' x 12 months) = ' + U(a) + ' a month.' }; },
      { q: 'A common screening standard says a tenant\'s monthly income should be about how many times the rent?', o: ['1 times', '2 times', '3 times', '10 times'], a: 2, why: 'Around 3 times rent leaves the tenant enough room to keep paying when life gets expensive.' },
      r => { const x = r.pick([1200, 1800, 2400]), c = r.pick([6, 8]), a = x / (c / 100);
        return { q: 'An apartment building is valued at yearly NOI divided by the cap rate. You raise NOI by ' + U(x) + ' a year. At a cap rate of ' + c + '%, how much value did you add?', num: a, tol: 1, unit: '$', why: U(x) + ' / ' + c + '% = ' + U(a) + '.' }; },
      { q: 'What does BRRRR stand for?', o: ['Buy, Rehab, Rent, Refinance, Repeat', 'Borrow, Rent, Raise, Resell, Retire', 'Buy, Rent, Resell, Reinvest, Relax', 'Build, Renovate, Rent, Repay, Repeat'], a: 0, why: 'Buy, Rehab, Rent, Refinance, Repeat.' },
      { q: 'Why is forced appreciation safer than market appreciation?', o: ['You control it through improvements', 'Banks guarantee it', 'It needs no cash', 'It is never taxed'], a: 0, why: 'Market prices are outside your control. The condition and income of your property are not.' }
    ] },

  { id: 7, track: 'estate', city: 'gold', title: 'Leverage and the Cycle', sub: 'Survive a boom and what follows',
    goalText: 'Within 66 months: reach $210,000 net worth and never lose a property to the bank.',
    learn: ['How leverage cuts both ways', 'Fixed and adjustable loans', 'Property cycles'],
    uday: 'Phoenix. Prices up eleven percent a year, banks handing out loans with a smile. You have $160,000. Everyone at dinner will tell you that you cannot lose. Remember this conversation.',
    sim: { months: 66, cash: 160000, goal: { nw: 210000, cf: -99999, units: 0 }, scen: 'cycle', arm: 1, evp: .1 },
    fail: { cash: 'macklowe', nw: 'crisis08', _: 'crisis08' }, win: 'buffett08',
    lesson: [
      { t: 'Leverage cuts both ways',
        b: '<p>Put 20% down and you control a property worth 5 times your cash. If the price rises 10%, your own money grows by <b>50%</b>. That is why borrowing feels like genius in a rising market.</p><p>Now run it backwards. A 10% fall wipes out <b>half</b> your money. A 20% fall wipes out all of it. The property is the same. Only the loan changed the outcome.</p>',
        k: 'Leverage multiplies your result. It does not care about the direction.',
        check: { q: 'You buy with 25% down. The price falls 15%. What share of your down payment is gone?', o: ['15%', '25%', '40%', '60%'], a: 3, why: '15 / 25 = 60%. The loan stays the same, so the whole fall comes out of your money.' } },
      { t: 'Fixed or adjustable',
        b: '<p>A <b>fixed-rate</b> loan has the same payment for its whole life. An <b>adjustable-rate</b> loan starts cheaper, then moves with market rates.</p><p>In a boom the adjustable loan looks clever: lower payment, bigger property. Then rates rise and the payment jumps just when rents are falling and you cannot sell. The low starting rate was the price of taking that risk.</p>',
        k: 'A fixed payment is boring. In a crisis, boring is what you want.' },
      { t: 'The cycle',
        b: '<p>Property moves in long cycles. In a boom, credit is easy, prices run ahead of rents and everyone has a story about a friend who got rich. Then lending tightens, forced sellers appear and prices fall.</p><p>In the US housing crash of 2007 to 2009, national home prices fell roughly a quarter from their peak, and far more in the hottest cities.</p><p>Nobody can time the turn. You can only be ready: positive cash flow, fixed debt, and cash in reserve.</p>',
        k: 'Signs of a late boom: easy loans, tiny down payments, prices far ahead of rents.' },
      { t: 'You cannot sell a house on Tuesday',
        b: '<p>Property is <b>illiquid</b>. Selling takes months, and in a crash there may be no buyers at any sensible price. A forced seller always gets the worst price.</p><p>So never build a plan that needs you to sell or refinance by a certain date. Short-term loans on long-term assets have ruined some of the most experienced developers in the world.</p>',
        k: 'If your plan needs the bank to say yes later, you do not have a plan.' },
      { t: 'The bargain hunters',
        b: '<p>The same crash that ruins the over-borrowed creates the best prices in a decade. But only for those who arrive with cash, steady financing and patience.</p><p>Warren Buffett\'s rule for shares applies to property too: be fearful when others are greedy, and greedy when others are fearful. In a boom, the winning move is often to do less, keep cash and wait.</p>',
        k: 'In a boom, protect yourself. In a bust, go shopping.' }
    ],
    exam: [
      r => { const d = r.pick([20, 25]), x = r.pick([10, 15]), a = x / d * 100;
        return { q: 'You buy a property with ' + d + '% down. The price falls ' + x + '%. What percent of your down payment has been lost?', num: a, tol: .6, unit: '%', why: x + ' / ' + d + ' = ' + a.toFixed(0) + '%. The loan does not shrink, so you absorb the whole fall.' }; },
      r => { const P = r.pick([200000, 300000, 400000]), a = P * .8 - P * .9;
        return { q: 'You buy for ' + U(P) + ' with 10% down on an interest-only loan. The price falls 20%. What is your equity now? (negative if you owe more than it is worth)', num: a, tol: 1, unit: '$', why: 'Value = ' + U(P * .8) + '. Loan = ' + U(P * .9) + '. Equity = ' + U(a) + '. You are underwater.' }; },
      r => { const L = r.pick([200000, 240000, 300000]), a = L * .03 / 12;
        return { q: 'An interest-only loan of ' + U(L) + ' resets from 4% to 7%. By how much does the monthly payment rise?', num: a, tol: 1, unit: '$', why: U(L) + ' x 3% / 12 = ' + U(a) + ' more every month.' }; },
      r => { const n = r.pick([1500, 1800]), p = r.pick([1200, 1500]), a = n * .8 / p;
        return { q: 'NOI is ' + U(n) + ' a month and the loan payment is ' + U(p) + '. In a downturn NOI falls 20%. What is the new DSCR? (two decimals)', num: a, tol: .011, unit: '', why: 'New NOI = ' + U(n * .8) + '. ' + n * .8 + ' / ' + p + ' = ' + a.toFixed(2) + '.' }; },
      { q: 'Why is short-term debt on a long-term asset dangerous?', o: ['The loan can come due when you cannot sell or refinance', 'Short-term loans always have higher rates', 'Banks never renew loans', 'Buildings lose value every year'], a: 0, why: 'If credit is frozen on the due date, a good property can be lost.' },
      { q: 'Which is a sign of a late-stage property boom?', o: ['Tiny down payments, easy loans and prices far ahead of rents', 'Banks demanding 30% down', 'Rents rising faster than prices', 'Few buyers at open houses'], a: 0, why: 'Loose credit and prices disconnected from income are the classic warnings.' },
      { q: 'Who gets the bargains after a crash?', o: ['Investors with cash, fixed-rate debt and patience', 'Those who borrowed the most during the boom', 'Whoever sells first at any price', 'Nobody: prices never recover'], a: 0, why: 'You can only buy from forced sellers if you are not one of them.' },
      { q: 'What is the main trade-off of an adjustable-rate loan?', o: ['A lower payment now for the risk of a higher one later', 'A higher payment now for a lower one later', 'No interest for the first five years', 'It can never be refinanced'], a: 0, why: 'The discount at the start is your pay for carrying interest-rate risk.' }
    ] },

  /* ============================ STOCK MARKET ============================ */
  { id: 8, track: 'stocks', city: 'arden', dx: -4.4, title: 'Investor Basics', sub: 'Your first portfolio',
    goalText: 'Start with $10,000 and add $300 a month. Reach $28,500 within 48 months.',
    learn: ['What a share really is', 'Compounding and diversification', 'Why your own behavior is the biggest risk'],
    uday: 'New York, Wall Street. Ten companies and one index fund. You will add $300 from your salary every month for four years. The hard part is not picking. The hard part is sitting still.',
    sim: { months: 48, cash: 10000, add: 300, goal: { type: 'nw', v: 28500 }, scen: 'correction', evp: .14 },
    fail: { margin: 'ltcm', hype: 'dotcom', panic: 'buffett08', overtrade: 'bet', cash: 'bet', _: 'newton' }, win: 'bet',
    lesson: [
      { t: 'A share is a piece of a business',
        b: '<p>A share is not a number on a screen. It is part-ownership of a real company with customers, staff and profits. Own one share of Stonebridge Foods and you own a tiny slice of every loaf it sells.</p><p>Over many years a share price follows what the business earns. Over days and months it follows the mood of the crowd. Most beginners watch the mood. Investors watch the business.</p>',
        k: 'In the short run price follows moods. In the long run it follows earnings.' },
      { t: 'Compounding',
        b: '<p>When your gains earn gains of their own, growth speeds up. $10,000 growing 10% a year becomes:</p><ul><li>$25,937 after 10 years</li><li>$67,275 after 20 years</li><li>$174,494 after 30 years</li></ul><p>A quick shortcut is the <b>Rule of 72</b>: divide 72 by the yearly return to see how many years it takes to double. At 8%, money doubles in about 9 years.</p>',
        k: 'Time does most of the work. Start early and do not interrupt it.',
        check: { q: 'Using the Rule of 72, about how long does money take to double at 6% a year?', o: ['6 years', '9 years', '12 years', '72 years'], a: 2, why: '72 / 6 = 12 years.' } },
      { t: 'Do not put all your eggs in one company',
        b: '<p>Any single company can fail, however exciting it looks today. If it is half your portfolio, half your money goes with it.</p><p>An <b>index fund</b> owns a slice of the whole market in one purchase. One company failing barely moves it. Warren Buffett has said for years that a low-cost index fund is the best choice for most investors, and he won a ten-year bet against hedge funds to prove it.</p>',
        k: 'Diversification is protection against what you do not know.' },
      { t: 'Costs and activity',
        b: '<p>Every trade costs money: a commission, plus a small gap between the buying and selling price. One trade is cheap. Fifty trades a year is a hole in the boat.</p><p>Worse, frequent trading means frequent decisions, and every decision is a chance to be wrong. The investors who do best are often the ones who do least.</p>',
        k: 'Activity feels productive. In investing it mostly costs money.' },
      { t: 'The enemy in the mirror',
        b: '<p>Markets fall 10% or 20% regularly. This is normal. A falling price is only a loss if you sell.</p><p>Beginners do the opposite of what works: they buy when prices are high and everyone is excited, and sell when prices are low and everyone is frightened.</p><p>A simple defense is to invest the same amount every month whatever the headlines say. When prices are low, your money buys more shares.</p>',
        k: 'Have a plan before the panic. Then follow it during the panic.',
        check: { q: 'The market falls 20%. Your goals and income have not changed. What is usually the best move?', o: ['Sell everything and wait for calm', 'Keep investing on schedule', 'Borrow money to bet on a rebound', 'Stop looking at your salary'], a: 1, why: 'Regular buying during a fall lowers your average cost. Selling locks the loss in.' } }
    ],
    exam: [
      r => { const P = r.pick([5000, 10000]), rt = r.pick([8, 10]), n = r.pick([2, 3]), a = P * Math.pow(1 + rt / 100, n);
        return { q: U(P) + ' grows at ' + rt + '% a year, compounded yearly. What is it worth after ' + n + ' years? (nearest dollar)', num: a, tol: 1.5, unit: '$', why: U(P) + ' x ' + (1 + rt / 100).toFixed(2) + ' to the power ' + n + ' = ' + U(a) + '.' }; },
      r => { const rt = r.pick([6, 8, 9, 12]);
        return { q: 'By the Rule of 72, how many years does it take to double your money at ' + rt + '% a year?', num: 72 / rt, tol: .05, unit: '', why: '72 / ' + rt + ' = ' + 72 / rt + ' years.' }; },
      { q: 'What do you own when you own one share of a company?', o: ['A small piece of a real business', 'A loan to the company', 'A bet with the stock exchange', 'A promise of fixed yearly payments'], a: 0, why: 'A share is part-ownership, with a claim on the company\'s profits.' },
      r => { const t = r.pick([20, 40, 50]), c = r.pick([5, 8]), P = r.pick([5000, 10000]), a = t * c / P * 100;
        return { q: 'You make ' + t + ' trades a year at $' + c + ' each on a ' + U(P) + ' account. What percent of your account do trading costs eat each year? (one decimal)', num: a, tol: .06, unit: '%', why: t + ' x ' + c + ' = ' + U(t * c) + '. ' + t * c + ' / ' + P + ' = ' + a.toFixed(1) + '%.' }; },
      r => { const s = r.pick([[30, 20, 25], [50, 25, 50], [60, 30, 40]]), sh = 300 / s[0] + 300 / s[1] + 300 / s[2], a = 900 / sh;
        return { q: 'You invest $300 a month for three months at share prices of $' + s[0] + ', $' + s[1] + ' and $' + s[2] + '. What is your average cost per share? (two decimals)', num: a, tol: .02, unit: '$', why: 'Shares bought: ' + (300 / s[0]) + ' + ' + (300 / s[1]) + ' + ' + (300 / s[2]) + ' = ' + sh + '. $900 / ' + sh + ' = $' + a.toFixed(2) + '. Lower prices bought more shares.' }; },
      { q: 'The market falls 20% and your index fund is down. Nothing has changed in your life or plans. What is usually the best move?', o: ['Keep investing on schedule', 'Sell now and buy back when it feels safe', 'Move everything into the one stock that is still rising', 'Borrow to double your position'], a: 0, why: 'Falls are normal. Selling turns a temporary fall into a permanent loss.' },
      { q: 'Why does an index fund protect a beginner?', o: ['One company failing barely affects it', 'It can never go down', 'It is guaranteed by the government', 'It trades more often than single shares'], a: 0, why: 'It holds many companies, so no single failure can do serious damage.' },
      { q: 'What has Warren Buffett long recommended for most ordinary investors?', o: ['A low-cost index fund', 'Day trading popular shares', 'Buying whatever has risen most this year', 'Keeping all savings in cash'], a: 0, why: 'Low costs and broad ownership beat most attempts to be clever.' }
    ] },

  { id: 9, track: 'stocks', city: 'arden', dx: 0, title: 'Value Investor', sub: 'Price is what you pay, value is what you get',
    goalText: 'Start with $50,000. Over 60 months, beat the market index by 15 percentage points or more.',
    learn: ['Reading a company\'s key numbers', 'Moats and margin of safety', 'Your circle of competence'],
    uday: 'Anyone can match the market with an index fund. Now try to beat it. To do that you must know what a business is worth, and buy only when Mr. Market offers it for much less.',
    sim: { months: 60, cash: 50000, add: 0, goal: { type: 'beat', v: .15 }, scen: 'panic', evp: .14 },
    fail: { margin: 'ltcm', hype: 'dotcom', panic: 'buffett08', trap: 'textile', overtrade: 'bet', _: 'dexter' }, win: 'dexter',
    lesson: [
      { t: 'Price and value are different things',
        b: '<p>Warren Buffett wrote in his 2008 letter to shareholders: price is what you pay, value is what you get.</p><p>A company\'s <b>intrinsic value</b> comes from the cash it will earn for its owners in future. Its share <b>price</b> is simply what the last buyer agreed to pay. The two drift apart all the time. The whole craft of value investing is to estimate value, then wait for a price well below it.</p>',
        k: 'First decide what it is worth. Only then look at the price.' },
      { t: 'The numbers that matter',
        b: '<ul><li><b>EPS</b>: earnings per share, the profit belonging to one share.</li><li><b>P/E ratio</b>: price divided by EPS. A P/E of 15 means you pay $15 for $1 of yearly profit.</li><li><b>ROE</b>: return on equity, profit divided by the owners\' money. High and steady is the mark of a strong business.</li><li><b>Debt to equity</b> and <b>interest coverage</b>: how heavy the debt is, and how many times profit covers the interest. Low coverage is dangerous.</li><li><b>Free cash flow</b>: the cash actually left over. If reported profit rises while cash flow is negative, be suspicious.</li></ul>',
        k: 'Profit that never turns into cash is a warning, not a result.',
        check: { q: 'A share costs $60 and earnings per share are $4. What is the P/E ratio?', o: ['4', '15', '24', '240'], a: 1, why: '60 / 4 = 15.' } },
      { t: 'Moats',
        b: '<p>A profitable business attracts competitors. What stops them is a <b>moat</b>: a durable advantage, an idea Buffett made famous.</p><ul><li><b>Switching costs</b>: leaving is painful for the customer.</li><li><b>Brand</b>: people pay more for the name.</li><li><b>Network effects</b>: the product improves as more people use it.</li><li><b>Cost advantage</b>: nobody can make it cheaper.</li></ul><p>The key word is durable. Ask what the business will look like in ten years, and what could destroy its advantage.</p>',
        k: 'Without a moat, today\'s high profit is an invitation to competitors.' },
      { t: 'Margin of safety',
        b: '<p>Benjamin Graham, Buffett\'s teacher, gave investing its central rule in <b>The Intelligent Investor</b>: always buy with a <b>margin of safety</b>. Your estimate of value will be wrong sometimes, so buy far enough below it that being wrong does not hurt.</p><p>Graham also offered a quick formula for a stable, profitable company:</p><span class="f">Value = EPS x (8.5 + 2 x growth rate)</span><p>The growth rate is the yearly percentage you expect for many years. Treat the result as a rough guide. It fails badly for companies whose growth is temporary, bought with debt, or not backed by cash.</p>',
        k: 'If you think it is worth $100, do not pay $95. Wait for $65.',
        check: { q: 'EPS is $4 and you expect steady 5% growth. What does Graham\'s formula give?', o: ['$34', '$54', '$74', '$108'], a: 2, why: '4 x (8.5 + 2 x 5) = 4 x 18.5 = $74.' } },
      { t: 'Circle of competence',
        b: '<p>You do not have to have an opinion on every company. Buffett describes a <b>circle of competence</b>: the businesses you truly understand. Its size does not matter. Knowing where its edge is does.</p><p>If you cannot explain how a company will make money, or why it will still be strong in ten years, it goes in the "too hard" pile. Passing costs nothing. There is no penalty in investing for the opportunities you skip.</p>',
        k: 'You only need a few good decisions. Skip everything you do not understand.' }
    ],
    exam: [
      r => { const e = r.pick([3, 4, 5]), g = r.pick([4, 6, 8]), a = e * (8.5 + 2 * g);
        return { q: 'A stable company earns $' + e + ' per share and you expect ' + g + '% yearly growth. What value per share does Graham\'s formula give?', num: a, tol: .06, unit: '$', why: e + ' x (8.5 + 2 x ' + g + ') = ' + e + ' x ' + (8.5 + 2 * g) + ' = $' + a.toFixed(2) + '.' }; },
      r => { const V = r.pick([80, 100, 120]), m = r.pick([25, 30, 40]), a = V * (1 - m / 100);
        return { q: 'You estimate a share is worth $' + V + ' and demand a ' + m + '% margin of safety. What is the most you should pay?', num: a, tol: .05, unit: '$', why: V + ' x (1 - ' + m + '%) = $' + a + '.' }; },
      r => { const p = r.pick([45, 60, 84, 96]), e = r.pick([3, 4, 6]), a = p / e;
        return { q: 'A share costs $' + p + ' and earns $' + e + ' per share. What is the P/E ratio? (one decimal)', num: a, tol: .06, unit: '', why: p + ' / ' + e + ' = ' + a.toFixed(1) + '.' }; },
      { q: 'Which of these is the strongest moat?', o: ['Customers would lose years of data and have to retrain staff if they left', 'The company spent the most on ads this year', 'The share price doubled recently', 'The founder is famous'], a: 0, why: 'High switching costs keep customers through price rises and rival offers. The others can vanish quickly.' },
      { q: 'A company\'s reported profit rises every year, but its free cash flow is negative. What might this mean?', o: ['Growth is being bought with cash and may not last', 'It is definitely a wonderful business', 'It pays too much in dividends', 'Its shares must be cheap'], a: 0, why: 'Real profit eventually shows up as cash. When it does not, question the profit.' },
      r => { const n = r.pick([12, 15, 20]), e = r.pick([60, 80, 100]), a = n / e * 100;
        return { q: 'A company earns $' + n + ' million on $' + e + ' million of shareholders\' equity. What is its ROE? (percent, one decimal)', num: a, tol: .06, unit: '%', why: n + ' / ' + e + ' = ' + a.toFixed(1) + '%.' }; },
      { q: 'A popular company loses money and you cannot explain how it will ever earn a profit. What does a value investor do?', o: ['Passes: it is outside their circle of competence', 'Buys a lot before it is too late', 'Borrows to buy it', 'Buys because the price keeps rising'], a: 0, why: 'There is no penalty for skipping what you do not understand.' },
      { q: 'Company A has debt to equity of 0.3 and profit covering interest 20 times. Company B has debt to equity of 4.5 and covers interest 1.3 times. What happens in a recession with rising rates?', o: ['B may not survive', 'A is in more danger', 'Both are equally safe', 'B benefits from higher rates'], a: 0, why: 'With coverage of 1.3, a small fall in profit or rise in interest leaves B unable to pay.' },
      { q: 'A share has a very low P/E, but the business has shrunk for years with no sign of change. What is this called?', o: ['A value trap', 'A margin of safety', 'A moat', 'An index fund'], a: 0, why: 'Cheap is not the same as good. A shrinking business can stay cheap all the way down.' }
    ] },

  { id: 10, track: 'stocks', city: 'arden', dx: 4.4, title: 'Mr. Market', sub: 'The final test: a bubble and a crash',
    goalText: 'Start with $100,000. Reach $156,000 within 96 months without being wiped out.',
    learn: ['Bubbles and how they end', 'The danger of borrowed money', 'Being greedy when others are fearful'],
    uday: 'This is the last one. Eight years. Somewhere in them the market will go mad, and then it will break. Your broker will lend you money. Your friends will get rich before you. Everything I taught you is about to be tested.',
    sim: { months: 96, cash: 100000, add: 0, goal: { type: 'nw', v: 156000 }, scen: 'bubble', margin: 1, evp: .13 },
    fail: { margin: 'ltcm', hype: 'dotcom', panic: 'buffett08', trap: 'textile', overtrade: 'bet', cash: 'buffett08', _: 'newton' }, win: 'buffett08',
    lesson: [
      { t: 'Meet Mr. Market',
        b: '<p>Benjamin Graham asked investors to imagine a business partner called <b>Mr. Market</b>. Every day he offers to buy your share of the business or sell you his, at a price that depends entirely on his mood.</p><p>Some days he is thrilled and names a silly high price. Other days he is terrified and offers to sell for almost nothing. You are free to ignore him. He is there to <b>serve</b> you, not to <b>guide</b> you. The mistake is to let his mood become yours.</p>',
        k: 'A price is an offer, not advice.' },
      { t: 'Bubbles',
        b: '<p>A bubble begins with a true story: a real new technology or industry. Then prices rise, rising prices attract buyers, and soon people buy only because it is going up. Profits stop mattering. Anyone who doubts "does not get it".</p><p>In the dot-com bubble the Nasdaq index peaked near 5,048 in March 2000 and fell about 78% by October 2002. Even Amazon, a real business, fell more than 90% before recovering.</p>',
        k: 'When the only reason to buy is that it is rising, you are in a bubble.',
        check: { q: 'A share falls 75%. What gain does it need to get back to where it started?', o: ['75%', '150%', '300%', '750%'], a: 2, why: '$100 falls to $25. To return to $100 it must gain $75 on $25, which is 300%.' } },
      { t: 'Borrowed money',
        b: '<p>A broker will lend you money to buy more shares. This is a <b>margin loan</b>. Borrow as much as you own and every move is doubled: a 25% fall costs you 50%.</p><p>And there is a trap door. If your own share of the account falls too low, the broker sells your shares for you, at the bottom, whether you agree or not. That is a <b>margin call</b>. In 1998 it destroyed Long-Term Capital Management, a fund run by some of the smartest people in finance.</p>',
        k: 'Debt takes away the one advantage a patient investor has: the ability to wait.' },
      { t: 'Staying alive',
        b: '<p>Buffett is often quoted with two rules. Rule one: never lose money. Rule two: never forget rule one. He does not mean prices never fall. He means never risk a loss you cannot recover from.</p><ul><li>No single position big enough to ruin you.</li><li>No debt that can force you to sell.</li><li>Some cash, always. Cash looks lazy in a boom. In a crash it is the only thing that buys bargains.</li></ul>',
        k: 'Never bet so much that being wrong ends the game.' },
      { t: 'Greedy when others are fearful',
        b: '<p>In October 2008, with markets collapsing, Buffett wrote a newspaper article titled "Buy American. I Am." His reasoning: be fearful when others are greedy, and greedy when others are fearful.</p><p>A crash puts the best businesses on sale alongside the worst. Nobody rings a bell at the bottom. Buffett himself bought too early and prices kept falling for months. So buy good businesses in steps, well below their value, with money you will not need for years.</p>',
        k: 'The best prices come with the worst headlines.',
        check: { q: 'In a crash, a strong company with little debt falls 45% though its long-term earning power is unchanged. For an investor with spare cash this is mostly...', o: ['A reason to sell everything', 'An opportunity', 'Proof the company is failing', 'A reason to borrow heavily'], a: 1, why: 'The business is the same and the price is far lower. That is a larger margin of safety.' } }
    ],
    exam: [
      r => { const f = r.pick([50, 60, 75, 80]), a = f / (100 - f) * 100;
        return { q: 'A share falls ' + f + '%. What percentage gain is needed to return to the starting price?', num: a, tol: .6, unit: '%', why: 'From 100 it falls to ' + (100 - f) + '. It must gain ' + f + ' on ' + (100 - f) + ', which is ' + a.toFixed(0) + '%.' }; },
      r => { const x = r.pick([20, 25, 30]);
        return { q: 'You invest your own $10,000 plus $10,000 borrowed from your broker. Shares fall ' + x + '%. By what percent has your own money fallen? (ignore interest)', num: 2 * x, tol: .6, unit: '%', why: 'The $20,000 position loses ' + U(200 * x) + '. All of it comes out of your $10,000, a ' + 2 * x + '% loss.' }; },
      r => { const L = r.pick([10000, 20000]), a = L / .7;
        return { q: 'You hold shares bought with ' + U(L) + ' of your own money and ' + U(L) + ' borrowed. The broker demands your equity stay at 30% of the position or more. At what position value does a margin call happen? (nearest dollar)', num: a, tol: 2, unit: '$', why: 'Equity = value - ' + U(L) + '. Set (V - ' + L + ') / V = 0.30, so V = ' + L + ' / 0.70 = ' + U(a) + '. A fall of about 29% triggers it.' }; },
      { q: 'How should you treat the prices Mr. Market offers each day?', o: ['As offers you may accept or ignore, not as advice', 'As the true value of each business', 'As instructions to buy or sell', 'As predictions of next year\'s profit'], a: 0, why: 'He is there to serve you. His mood says nothing reliable about value.' },
      { q: 'Which is the clearest sign of a bubble?', o: ['People buy because the price is rising, and profits no longer matter', 'Share prices fall for a year', 'Companies raise dividends', 'Banks refuse to lend'], a: 0, why: 'When price becomes its own reason and "this time is different" replaces numbers, it is a bubble.' },
      r => { const s = r.pick([[50, 750], [40, 840], [20, 960]]);
        return { q: 'Your $1,000 falls ' + s[0] + '%, then rises ' + s[0] + '%. How much do you have?', num: s[1], tol: .5, unit: '$', why: '1,000 x ' + (1 - s[0] / 100) + ' x ' + (1 + s[0] / 100) + ' = ' + U(s[1]) + '. Equal falls and rises do not cancel.' }; },
      { q: 'What is the purpose of holding some cash during a boom?', o: ['It lets you buy bargains in a crash and never be forced to sell', 'Cash always grows faster than shares', 'It is required by law', 'It increases your margin loan'], a: 0, why: 'Cash is optionality. It is worth most exactly when everything else is cheap.' },
      { q: 'What is the main lesson of Long-Term Capital Management?', o: ['Even brilliant models fail when leverage is high and markets panic', 'Hedge funds never lose money', 'Nobel Prize winners should not invest', 'Russian bonds are always safe'], a: 0, why: 'With more than $25 borrowed per $1 owned, a small surprise was fatal before the bets could recover.' },
      { q: 'What do Buffett\'s "rule one: never lose money" and "rule two: never forget rule one" really mean?', o: ['Never risk a loss you cannot recover from', 'Sell at the first sign of a falling price', 'Only buy shares that have never fallen', 'Keep everything in cash'], a: 0, why: 'Prices fall often. The rule is about permanent loss: avoiding ruin through sizing, quality and no forced sales.' }
    ] }
  ];
})(window.BW);
