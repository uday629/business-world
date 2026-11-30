/* Business World - deeper lesson text, levels 9 to 16, and the code that adds all of it (data/deep1.js too) to the lessons.
   Examples use round, made-up numbers so you can check the maths. Nothing here is personal financial advice. */
(function (BW) {
  'use strict';
  BW.DEEP = BW.DEEP || {};
  Object.assign(BW.DEEP, {
    9: {
      0: `<p>Every factory is a chain of steps, and the chain makes only as many units as its slowest step. Speeding up any other step only builds a pile of unfinished goods in front of the slow one.</p>
<h4>Worked example</h4><p>Cutting makes 120 units an hour, assembly 80, and packing 100. The factory makes 80. If you buy a faster cutting machine, you still make 80. If you upgrade assembly to 95, output becomes 95 and the bottleneck moves to packing at 100. At a $10 contribution per unit, the 15 extra units an hour are worth $150 an hour.</p>
<h4>In real life</h4><p>Find the step where work waits in front of it. Fix that step, measure again, and repeat. It is the cheapest way to grow output.</p>`,
      1: `<p>A big buyer gives you volume, which lowers your cost per unit. It also gives them power: they can ask for lower prices, longer payment times, special packaging, and a threat to leave.</p>
<h4>Worked example</h4><p>A buyer takes half of your $2 million of sales and asks for 8% off. That is $80,000 a year if the discount only applies to their half, or $160,000 if it spreads to everyone. They also ask for 90-day payment on $1 million of sales: about $250,000 of your cash is waiting for them at any time. Before you say yes, count what these terms cost, and decide if the volume still pays.</p>
<h4>In real life</h4><p>Take the order, but keep adding other customers. If the top buyer is over a third of your sales, you work for them.</p>`,
      2: `<p>Debt for machines can multiply a good business, and sink a weak one. Compare what the machine earns to what the loan costs, and check that the business can pay even in a bad year.</p>
<h4>Worked example</h4><p>A $500,000 loan at 8% over 5 years has a monthly payment of about $10,138, or $121,656 a year. If the factory has $180,000 a year available to pay debts:</p><span class="f">Debt service coverage = 180,000 / 121,656 = 1.48</span><p>Lenders often want at least 1.25. If the rate is variable and rises to 10%, the payment becomes about $10,624, which is roughly $485 more every month.</p>
<h4>In real life</h4><p>Borrow for demand you have proof of, not hope. Prefer fixed rates when your margins are thin.</p>`,
      3: `<p>Your prices for raw materials can move with markets, and you may have already promised a selling price to customers. Hedging means fixing a price in advance (with a supplier contract, or a financial contract for some commodities) so a spike cannot ruin you. It costs a little, like insurance.</p>
<h4>Worked example</h4><p>You need 100 tons of steel next quarter at $800 a ton. If the price jumps 30%, you pay $24,000 more. A fixed-price contract at $820 costs you $2,000 more than today but removes the risk of a $24,000 jump. If the price falls, you pay a little extra too: you bought certainty.</p>
<h4>In real life</h4><p>Hedge enough to survive the bad case, not to bet on the price.</p>`,
      4: `<p>Operating leverage means high fixed costs. When sales grow, profit grows even faster. When sales fall, profit falls even faster.</p>
<h4>Worked example</h4><p>Sales are $1,000,000, variable costs 60%, fixed costs $300,000, profit $100,000.</p><ul><li>Sales -20% to $800,000: variable $480,000, profit = 800,000 - 480,000 - 300,000 = $20,000. Profit fell 80%.</li><li>Sales +20% to $1,200,000: variable $720,000, profit $180,000. Profit rose 80%.</li></ul>
<h4>In real life</h4><p>Build a cash cushion in the good years. The cost structure that makes a boom thrilling makes a downturn dangerous.</p>`,
      x: { t: 'Your scale-up checklist', b: `<ul><li>Which step is the bottleneck, and what is the output if it improves?</li><li>What share of sales is your biggest buyer, and what concessions did it cost?</li><li>Debt service coverage: cash available divided by loan payments. Is it above 1.25 in a bad year?</li><li>Which input prices can hurt you, and which one should you fix?</li><li>What would profit be if sales fell 20 percent?</li></ul>`, k: 'Growth is safe only when it survives the bad year.',
        check: { q: 'Sales are $1,000,000, variable costs 60%, fixed costs $300,000. Sales fall 20%. What is the new profit?', o: ['$20,000', '$80,000', '$100,000', '$0'], a: 0, why: '800,000 - 480,000 - 300,000 = 20,000.' } }
    },
    10: {
      0: `<p>A private company is sold by negotiation. A public company has a price every second, set by thousands of buyers and sellers. Public investors also get information: you must publish accounts, explain results and answer to shareholders.</p>
<h4>Worked example</h4><p>A company earns $50 million with 100 million shares: earnings per share (EPS) of $0.50. If investors pay 20 times earnings (a price-to-earnings or P/E of 20), the share price is $10 and the market value is $1 billion. If investors lose confidence and pay 12 times, it is worth $600 million, with no change in profit.</p>
<h4>In real life</h4><p>When you hear about a company's "value", ask: what multiple of what profit is that, and why would it be worth more or less?</p>`,
      1: `<p>In an IPO, the company hires underwriters (banks) who help set a price, market the shares to investors, and sell them. The company publishes a long document (a prospectus) about its business, risks and finances. After the IPO, insiders are usually asked not to sell for a period, often three to six months (a lock-up).</p>
<h4>Worked example</h4><p>You sell 20 million new shares at $10, raising $200 million. If underwriting and other fees take around 7%, you receive about $186 million. Existing owners now own a smaller slice of a bigger company.</p>
<h4>In real life</h4><p>The day of an IPO is the start of a new job: quarterly reports, investors, higher standards. Plan for that, not only for the party.</p>`,
      2: `<p>Investors like fast growth, but growth bought with losses has to end somewhere. A rule of thumb used in some industries, especially software, adds the growth rate and the profit margin: if it adds up to 40 or more, the company is considered healthy. It is only a guide.</p>
<h4>Worked example</h4><p>Company A grows 30% a year with a 5% profit margin: 35. Company B grows 15% with a 25% margin: 40. B is growing slower, but it can fund its own growth. A needs new money to keep going. If money gets expensive, A is in trouble first.</p>
<h4>In real life</h4><p>Ask whether the growth is paid by customers or by new investors.</p>`,
      3: `<p>When a quarter looks weak, there is pressure to make numbers look better. Some ways are honest (cut costs, fix operations). Others are not: booking sales before they happen, hiding returns, or pushing products onto distributors at quarter-end that will come back later. These tricks usually come out, and then the company loses its price, its reputation, and sometimes its leaders go to prison.</p>
<h4>Worked example</h4><p>A company books $5 million of next quarter's orders into this quarter. This quarter looks great. Next quarter has a $5 million hole and the trick must be repeated, bigger. Eventually it cannot be.</p>
<h4>In real life</h4><p>If you feel pressure to change the story to match the numbers, the numbers are telling you something. Listen to them.</p>`,
      4: `<p>A giant has money, distribution and brand. You have speed, focus and the ability to serve customers it ignores. Win where the giant is slow or finds the market too small or too awkward.</p>
<h4>Worked example</h4><p>A giant sells to millions with a one-size product and a call centre. You serve a group of 50,000 customers with special needs, answer in an hour, and customise. The giant can copy a feature, but not your relationship, without lowering its own margins.</p>
<h4>In real life</h4><p>Do not copy the giant. Find the customers it serves worst, and serve them best.</p>`,
      x: { t: 'Your going-public checklist', b: `<ul><li>Know your earnings per share and the multiple investors pay.</li><li>Understand what an IPO costs in fees, time and reporting.</li><li>Check whether your growth is paid by customers or by new investors.</li><li>Decide in advance that your numbers will be true, even in a bad quarter.</li><li>Choose the customers a giant cannot serve well.</li></ul>`, k: 'Public markets reward honest growth and punish stories.',
        check: { q: 'A company earns $50 million with 100 million shares and investors pay a P/E of 20. What is the share price?', o: ['$10', '$20', '$0.50', '$5'], a: 0, why: 'EPS = 50 / 100 = $0.50. Price = 20 x 0.50 = $10.' } }
    },
    11: {
      0: `<p>A rental can pay you in four ways: monthly cash flow, loan paydown (each payment reduces what you owe), appreciation (the price may rise), and tax benefits (in many countries you can deduct the building's wear as depreciation). Experienced investors treat cash flow as the base, and the other three as extras they cannot count on.</p>
<h4>In real life</h4><p>Ask of every deal: if prices never rise, does it still work?</p>`,
      1: `<p>Net operating income (NOI) is rent minus vacancy and operating costs, before the loan. Cap rate = NOI / price. It lets you compare buildings without the effect of financing.</p>
<h4>Worked example</h4><p>A $200,000 home rents for $1,800 a month: $21,600 a year. Subtract 5% vacancy ($1,080) and $7,200 of costs (tax, insurance, repairs, management):</p><span class="f">NOI = 21,600 - 1,080 - 7,200 = $13,320</span><span class="f">Cap rate = 13,320 / 200,000 = 6.66%</span>
<h4>Common mistake</h4><p>Leaving out costs that feel rare: vacancy, repairs, management, even if you do it yourself.</p>`,
      2: `<p>A mortgage lets you control a big asset with a small down payment, but the payment is due every month, whether the house is full or empty.</p>
<h4>Worked example</h4><p>Continue the $200,000 home. You put 20% down and borrow $160,000 at 6.5% for 30 years. The payment is about $1,011 a month, around $12,135 a year.</p><ul><li>NOI $13,320 minus $12,135 = about $1,185 a year of cash flow.</li><li>Debt service coverage = 13,320 / 12,135 = about 1.10.</li></ul><p>That is thin. One empty month or a $3,000 repair wipes out a year's cash flow.</p>`,
      3: `<p>Rules of thumb are quick filters. The "1 percent rule" says monthly rent should be at least 1% of the price. The "50 percent rule" says about half of the rent will go to costs other than the loan. They are for screening, not deciding.</p>
<h4>Worked example</h4><p>Our home: $1,800 / $200,000 = 0.9%, just under the 1% rule. A seller's sheet might show costs of only 38% of rent ($8,280 of $21,600), well below the 50% rule. When seller numbers look better than the rule, ask which costs were left out.</p>
<h4>In real life</h4><p>Rebuild every seller's numbers yourself, with quotes for insurance and tax, and call a property manager for a price.</p>`,
      4: `<p>Reserves are cash you keep for the bad month. Many investors keep six months of all payments and costs for each property.</p>
<h4>Worked example</h4><p>For our home: loan payments $12,135 plus costs $7,200 is $19,335 a year, or about $1,611 a month. Six months is about $9,700 of reserves, on top of the down payment and closing costs.</p>
<h4>In real life</h4><p>If using your last dollar makes the deal work, it does not work yet. Wait or find a smaller deal.</p>`,
      x: { t: 'Your first-rental checklist', b: `<ul><li>Does the deal work with no price rise?</li><li>Build NOI yourself, including vacancy and repairs. Cap rate = NOI / price.</li><li>Check debt service coverage. Is it comfortably above 1.2?</li><li>Compare to rules of thumb, then ask what the seller left out.</li><li>Keep about six months of payments and costs in reserve.</li></ul>`, k: 'Real estate rewards the one who counts every cost.',
        check: { q: 'Rent is $21,600 a year, vacancy $1,080 and costs $7,200. The price is $200,000. What is the cap rate?', o: ['6.66%', '10.8%', '8.2%', '4.5%'], a: 0, why: 'NOI = 21,600 - 1,080 - 7,200 = 13,320. 13,320 / 200,000 = 6.66%.' } }
    },
    12: {
      0: `<p>Vacancy is lost income that still has costs: the loan, taxes and insurance keep going. Each empty month is about 8% of a year's rent.</p>
<h4>Worked example</h4><p>Rent is $1,500 a month, $18,000 a year. One empty month costs $1,500, which is 8.3% of the year's income. A slightly lower rent that keeps the house full is often better than a high rent and long gaps.</p>
<h4>In real life</h4><p>Check what similar homes rent for, answer enquiries fast, and fix small problems quickly so good tenants stay.</p>`,
      1: `<p>A good tenant pays on time and takes care of the home. A bad one can cost months of rent and thousands in damage, plus the time and legal costs of an eviction.</p>
<h4>What to check</h4><ul><li>Income, often at least three times the rent.</li><li>Previous landlord references, and whether they paid on time.</li><li>Identity and rental history, in line with local law (rules differ by place and you must treat applicants equally and fairly).</li></ul>
<h4>In real life</h4><p>Set your standards in writing before you meet applicants, and apply them to everyone.</p>`,
      2: `<p>A building has parts that wear out: roof, heating, plumbing, paint, floors. You do not know the exact date, but you know they will.</p>
<h4>Worked example</h4><p>A roof costs $12,000 and lasts about 20 years: $12,000 / 240 months = $50 a month. Do the same for other parts and add them up. Save the amount every month in a separate account. When the roof fails, the money is there.</p>
<h4>Common mistake</h4><p>Counting rent as profit, then being surprised by the first big bill.</p>`,
      3: `<p>Forced appreciation means raising a property's value by improving it, instead of waiting for the market. A property's value is related to its NOI divided by the cap rate. Raise NOI, raise value.</p>
<h4>Worked example</h4><p>At a 6.5% cap rate, an extra $2,400 a year of NOI adds about:</p><span class="f">2,400 / 0.065 = $36,923 of value</span><p>If the improvements (a new kitchen, an added bedroom, better management) cost $8,000, you created about $28,900 of value. It only works if tenants truly pay the higher rent.</p>`,
      4: `<p>BRRRR stands for buy, rehab, rent, refinance, repeat. You buy a run-down property below market, improve it, rent it out, then refinance based on the new, higher value and take your money back to buy the next one.</p>
<h4>Worked example</h4><p>Buy for $100,000 and spend $30,000 on repairs: $130,000 in. After repairs the home is worth $170,000. A lender gives 75% of the value: $127,500. You get $127,500 back, leaving only $2,500 in the deal.</p>
<h4>Risks</h4><p>The new value may come in lower, lenders may require waiting periods, repairs often cost more and take longer, and the new loan adds payments. Keep reserves.</p>`,
      x: { t: 'Your landlord checklist', b: `<ul><li>Price to keep the house full. Count what one empty month costs.</li><li>Write your tenant standards down and apply them equally.</li><li>Save for big repairs every month: cost divided by life in months.</li><li>Only improve what raises rent, and check the value maths.</li><li>If you refinance, assume the value comes in lower and keep reserves.</li></ul>`, k: 'Boring, steady management beats clever tricks.',
        check: { q: 'A roof costs $12,000 and lasts 20 years. How much should you save each month?', o: ['$50', '$100', '$600', '$12'], a: 0, why: '20 years is 240 months. 12,000 / 240 = $50.' } }
    },
    13: {
      0: `<p>Leverage means using borrowed money. It multiplies gains and losses by the same amount.</p>
<h4>Worked example</h4><p>You buy a $300,000 property with $60,000 down and $240,000 borrowed.</p><ul><li>Price up 10% to $330,000: you gain $30,000 on your $60,000, which is +50%.</li><li>Price down 10% to $270,000: you lose $30,000, which is -50%.</li></ul><p>(Ignoring interest and costs.) In a deeper fall, the loan can be bigger than the property, and you may lose everything you put in.</p>`,
      1: `<p>A fixed-rate loan has the same payment for years. An adjustable-rate loan starts cheaper but can rise when rates rise.</p>
<h4>Worked example</h4><p>On a $240,000 loan, a 2-point rise in the rate adds about $4,800 a year of interest, about $400 a month. If your cash flow was $1,185 a year, an adjustable loan can turn a tidy profit into a monthly loss.</p>
<h4>In real life</h4><p>Choose fixed when your cash flow is thin. Choose adjustable only if you can survive the highest payment it can reach.</p>`,
      2: `<p>Property prices rise and fall in cycles linked to credit: when loans are easy, more buyers push prices up. When loans tighten, prices fall.</p>
<h4>Signs of a late boom</h4><ul><li>Very easy loans and tiny down payments.</li><li>Prices rising far faster than rents or wages.</li><li>Everyone you know is buying, and talking about it.</li><li>People buying with the plan to sell to the next buyer.</li></ul><p>Nobody can time the top. But you can make sure that you survive a fall of 20 to 30 percent.</p>`,
      3: `<p>Property is illiquid: it can take months to sell and costs a lot to sell.</p>
<h4>Worked example</h4><p>A $300,000 home sold with 8% total selling costs (agent, closing and fees) leaves you $276,000, before the loan. In a falling market it can take longer, and the price may fall as you wait. If your loan matures and you must refinance in a downturn, the bank may say no.</p>
<h4>In real life</h4><p>If your plan needs the bank to say yes later, you have a hope, not a plan. Keep loan terms long and reserves high.</p>`,
      4: `<p>In every bust, there are buyers who prepared in the boom: they kept cash, kept their debt low and kept their credit clean. They buy great properties from people who have no choice.</p>
<h4>How to be one of them</h4><ul><li>Hold cash and unused credit that you will not need for ordinary costs.</li><li>Know in advance what you would buy and at what price.</li><li>Buy only if the rent covers the costs at today's rates.</li></ul><p>In a boom, protect yourself. In a bust, go shopping.</p>`,
      x: { t: 'Your leverage-and-cycle checklist', b: `<ul><li>What happens to your equity if prices fall 10 percent? 30 percent?</li><li>Fixed or adjustable: can you survive the highest payment?</li><li>Which late-boom signs do you see today?</li><li>How long would it take, and what would it cost, to sell?</li><li>Do you have cash ready for the bargains a bust brings?</li></ul>`, k: 'Survive the fall, and you get to buy at the bottom.',
        check: { q: 'You buy a $300,000 property with $60,000 down. The price falls 10%. What is the change in your equity (ignoring costs)?', o: ['-50%', '-10%', '-20%', '-30%'], a: 0, why: 'The price falls $30,000, which is half of your $60,000.' } }
    },
    14: {
      0: `<p>A share is a small ownership slice of a real company. The company earns profit, and shares claim a part of that. Over short periods the price follows mood, news and fear. Over many years, it tends to follow what the business earns.</p>
<h4>Worked example</h4><p>A company earns $5 per share and its share costs $100. The price-to-earnings ratio (P/E) is 20, which is a "yield" of 5% (5 / 100) on earnings. If earnings grow to $10 per share and the P/E stays at 20, the price becomes $200.</p>
<h4>In real life</h4><p>Before you buy, say out loud: "I am buying a piece of a business that earns X because Y."</p>`,
      1: `<p>Compounding means earning returns on your earlier returns. Small differences in time and rate become huge over decades.</p>
<h4>Worked example</h4><p>$10,000 growing at 7% a year:</p><ul><li>After 30 years: 10,000 x 1.07^30 = about $76,100.</li><li>If you start 10 years later (20 years): about $38,700.</li></ul><p>Ten extra years doubled the result. A quick estimate is the rule of 72: divide 72 by the rate to get the years to double (72 / 7 = about 10 years). The 7% is an illustration, not a promise: real returns vary a lot from year to year.</p>`,
      2: `<p>One company can fail for reasons you cannot predict. Owning many different businesses means no single failure can ruin you. Most of this benefit comes from the first 20 to 30 well-chosen companies in different industries. A broad index fund gives you hundreds at once at very low cost.</p>
<h4>Worked example</h4><p>You put all $10,000 in one company and it falls 80%: you have $2,000. If you put $500 in each of 20 companies and one falls 80%, you lose $400, which is 4% of your total.</p>`,
      3: `<p>Every trade costs something: fees, the gap between buying and selling prices, and often tax. Fund fees (a yearly percentage) quietly eat the result.</p>
<h4>Worked example</h4><p>$10,000 growing at 7% a year for 30 years. With a 1% yearly fee the net return is 6%: about $57,400. With a 0.1% fee the net return is 6.9%: about $74,000. The fee difference alone costs about $16,600.</p>
<h4>In real life</h4><p>Look at the fee of every fund before you buy. Trade rarely.</p>`,
      4: `<p>The biggest risk in investing is your own behavior: fear when prices fall and greed when they rise. Most people buy more when everything feels great and sell when everything feels terrible, the opposite of what works.</p>
<h4>How to protect yourself</h4><ul><li>Write a plan when you are calm: how much, how often, what you will do if prices fall 30%.</li><li>Invest on a schedule (the same amount each month) so you do not have to guess the timing.</li><li>Do not invest money you need within a few years.</li></ul>`,
      x: { t: 'Your investor-basics checklist', b: `<ul><li>Can you explain what the business does and how it earns?</li><li>Start early, add regularly, and do not interrupt compounding.</li><li>Hold many different companies, or a broad low-cost fund.</li><li>Check the yearly fee on every fund.</li><li>Write your plan for a 30% fall before it happens.</li></ul>`, k: 'Time, diversification and low costs do most of the work.',
        check: { q: 'Using the rule of 72, about how many years does money take to double at 8% a year?', o: ['9', '6', '12', '18'], a: 0, why: '72 / 8 = 9.' } }
    },
    15: {
      0: `<p>Price is what you pay. Value is what you get. They are not the same, and the market can be wrong about both for a long time. A good investor first estimates what a business is worth, and only then compares it to the price.</p>
<h4>Worked example</h4><p>A steady business produces $10 a share of free cash each year with no growth. If you want 10% a year:</p><span class="f">Value = 10 / 0.10 = $100 per share</span><p>At $60 it is a bargain. At $150 you are paying for hope. Real estimates are less exact, so you use ranges and not one number.</p>`,
      1: `<p>Reported profit can be shaped by accounting choices. Cash cannot. Look at:</p><ul><li><b>Free cash flow</b>: cash from operations minus spending to maintain and grow the business.</li><li><b>Return on invested capital</b>: profit compared with the money put into the business. High and steady is good.</li><li><b>Debt</b>: how much the business owes, and whether it can pay without borrowing more.</li></ul>
<h4>Worked example</h4><p>A company reports $20 million profit but its cash flow is -$5 million for three years because customers pay late and it keeps adding stock. That is a warning, not a result.</p>`,
      2: `<p>A moat is a lasting advantage that keeps competitors out and keeps profits high. Common sources:</p><ul><li><b>Brand</b>: people pay more for the name.</li><li><b>Switching costs</b>: leaving is painful or expensive.</li><li><b>Network effects</b>: the service is better with more users.</li><li><b>Cost advantage</b>: you make it cheaper than anyone.</li><li><b>Legal or license barriers.</b></li></ul>
<p>High profits with no moat attract competitors, and profits fall.</p>
<h4>In real life</h4><p>Ask: if a rich competitor copied this company tomorrow, what stops them?</p>`,
      3: `<p>Your estimate of value will be wrong sometimes. A margin of safety is the gap between the price and your estimate, which protects you from mistakes and bad luck.</p>
<h4>Worked example</h4><p>You estimate a business is worth $100 a share. Buying at $95 leaves almost no protection. Buying at $65 leaves a 35% cushion: if you are wrong by 20%, you are still not losing money on the price.</p>
<h4>In real life</h4><p>Decide your buy price before you look at today's quote, and be willing to wait, sometimes for years.</p>`,
      4: `<p>You do not need to understand everything. You need to understand a few things well, and know the edge of what you understand. This circle can grow over time.</p>
<h4>In real life</h4><p>Write one sentence for each holding: how does it make money, who are its customers, what could break it? If you cannot, you are guessing. There is no prize for owning more names. A short list of good businesses bought at fair prices is enough.</p>`,
      x: { t: 'Your value-investing checklist', b: `<ul><li>Estimate value first, from cash the business produces. Use a range.</li><li>Check free cash flow, return on capital and debt, not only profit.</li><li>Name the moat and what could erode it.</li><li>Buy with a clear margin of safety, and set the price in advance.</li><li>Stay inside what you understand.</li></ul>`, k: 'Pay less than it is worth, and be patient.',
        check: { q: 'A business produces $10 a share of cash each year with no growth. You require 10% a year. What is its value per share?', o: ['$100', '$10', '$50', '$200'], a: 0, why: '10 / 0.10 = 100.' } }
    },
    16: {
      0: `<p>The parable of Mr. Market comes from Benjamin Graham. Imagine a business partner who offers every day to buy your share or sell you his, at a price that swings with his mood. Some days he is cheerful and quotes a very high price. Other days he is gloomy and quotes a very low one. You are free to ignore him, and you should never let his mood decide what your business is worth.</p>
<h4>In real life</h4><p>A price is an offer. When the market offers a price far from value, you can take it, or you can ignore it. Either way, you are in charge, as long as you do not have to sell.</p>`,
      1: `<p>A bubble is when prices rise only because they are rising and people buy to sell to someone else at a higher price. They tend to share the same signs: a story that "this time is different", prices far above what the business earns, strangers giving tips, and borrowed money.</p>
<h4>Worked example</h4><p>A stock earns $2 a share and trades at $200: you pay 100 years of current earnings. For it to be worth that, earnings must grow enormously. If growth is only good and not extraordinary, a fall is likely.</p>
<h4>In real life</h4><p>Ask: what must go right for today's price to make sense, and how many things must go right at once?</p>`,
      2: `<p>Borrowed money (margin) magnifies results and removes the main advantage of an investor: the ability to wait. If the price falls enough, the lender demands more money or sells for you at the bottom.</p>
<h4>Worked example</h4><p>You have $10,000 and borrow $10,000, buying $20,000 of stock. The stock falls 25% to $15,000. You owe $10,000, so your equity is $5,000: you lost 50% of your money from a 25% fall. If the fall continues, your broker will force a sale.</p>
<h4>In real life</h4><p>Do not borrow to invest unless you could survive the worst fall without being forced to sell.</p>`,
      3: `<p>Survival comes before returns. Losses are harder to recover than they look: after a 50% loss, you need a 100% gain just to get back.</p>
<h4>How to size positions</h4><ul><li>Decide how much you can lose on one idea (many investors use a small share of their total, such as 1 to 2 percent as the loss they will accept).</li><li>Keep cash for emergencies so that you never have to sell at a bad time.</li><li>Never put your whole future on one outcome.</li></ul>`,
      4: `<p>"Be fearful when others are greedy, and greedy when others are fearful." It is easy to say and very hard to do. When prices are low, the news is terrible, and everyone around you is afraid. Stock indexes fell by more than half from 2007 to 2009 and recovered over the following years. Those who had cash and courage did very well. Those who had debt did not survive to see the recovery.</p>
<h4>In real life</h4><p>Prepare in good times. Have a list of businesses you would like to own, the prices you would pay, and the cash to do it. Then when the fear comes, you already know what to do.</p>`,
      x: { t: 'Your market-survival checklist', b: `<ul><li>Treat every price as an offer, not advice.</li><li>If price is the only reason to buy, be careful: ask what must go right.</li><li>No borrowed money that can force you to sell.</li><li>Decide in advance the most you can lose on one idea.</li><li>Keep a wish list and cash ready for the next bust.</li></ul>`, k: 'Stay in the game long enough for the odds to work.',
        check: { q: 'You use $10,000 of your own money and $10,000 borrowed to buy stock. It falls 25%. How much of your own money have you lost?', o: ['50%', '25%', '12.5%', '75%'], a: 0, why: 'The $20,000 position falls $5,000. Your loss of $5,000 is half of your $10,000.' } }
    }
  });

  /* add the deeper text under each lesson card, and the closing checklist card */
  BW.LEVELS.forEach(L => {
    const d = BW.DEEP[L.id]; if (!d || L.deepAdded) return; L.deepAdded = 1;
    (L.lesson || []).forEach((c, i) => { if (d[i]) c.b += '<div class="deep"><div class="deep-h">Go deeper</div>' + d[i] + '</div>'; });
    if (d.x) L.lesson.push(d.x);
  });
})(window.BW);
