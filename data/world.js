/* Business World - fictional companies and the social feed. Cities and the map are in map.js.
   Every company and person here is invented. Real people and companies appear only in wiki.js. */
(function (BW) {
  'use strict';

  /* 10 fictional listed companies. Each follows a different business story ("arc"). */
  BW.COMPANIES = [
    { tk: 'QBIT', name: 'Qubit Systems', sector: 'Business software', city: 'solara', arc: 'moat', p0: 118, m0: 1.12, pe: 24, g: .12, gs: 12, vol: .035, beta: 1.15, de: .2, cov: 28, div: 0, roe: .29, fcf: 1.05,
      desc: 'Sells accounting and payroll software to 400,000 small firms on yearly subscriptions.',
      moat: 'Customers keep years of records inside the product. Leaving means moving data and retraining staff, so about 96% renew every year.',
      sig: ['Qubit renews 96% of customers for the ninth year running.', 'Qubit raises prices 6%. Almost nobody cancels.', 'Qubit buys back shares with spare cash.'] },
    { tk: 'STON', name: 'Stonebridge Foods', sector: 'Packaged food', city: 'bright', arc: 'value', p0: 54, m0: .97, pe: 15, g: .045, gs: 5, vol: .02, beta: .55, de: .5, cov: 11, div: .038, roe: .17, fcf: 1,
      desc: 'Makes bread, pasta and breakfast cereal sold in almost every shop in America.',
      moat: 'Old, trusted brands and shelf space in every supermarket. Boring, steady, and people eat in every economy.',
      sig: ['Stonebridge raises its dividend for the 31st year in a row.', 'Stonebridge sales up 4%. Analysts call the result "dull".'] },
    { tk: 'VOLT', name: 'VoltGrid Energy', sector: 'Electric utility', city: 'ridge', arc: 'utility', p0: 41, m0: 1, pe: 14, g: .03, gs: 3, vol: .018, beta: .45, de: 1.3, cov: 4, div: .046, roe: .10, fcf: .8,
      desc: 'Runs the power plant and electric grid for the Southwest. Prices are set by the regulator.',
      moat: 'A legal monopoly in its region. Profit is capped by the regulator, so growth is slow but dependable.',
      sig: ['Regulator approves a 3% rate rise for VoltGrid.', 'VoltGrid keeps its dividend unchanged.'] },
    { tk: 'HLIO', name: 'Helio Motors', sector: 'Electric vehicles', city: 'gold', arc: 'hype', loss: true, p0: 210, m0: 2.3, pe: 0, g: .14, gs: 60, vol: .07, beta: 1.9, de: 1.1, cov: 0, div: 0, roe: -.15, fcf: 0,
      desc: 'Builds electric sports cars and promises a self-driving taxi network "within two years".',
      moat: 'A famous founder and passionate fans. No profit yet. Every big carmaker is launching rival models.',
      sig: ['Helio delays its mass-market model again, the third time.', 'Helio sells new shares to fund factories. Existing owners are diluted.', 'Helio burns through cash faster than it planned, filings show.'],
      hype: ['Analyst lifts Helio target: "You cannot value the future with old math."', 'Helio founder: "We will be the biggest company on Earth."', 'Helio shares hit a record. Taxi drivers are buying.'] },
    { tk: 'NOVA', name: 'NovaCart', sector: 'Online marketplace', city: 'calder', arc: 'overexp', loss: true, p0: 64, m0: 1.7, pe: 0, g: .10, gs: 45, vol: .06, beta: 1.6, de: .9, cov: 0, div: 0, roe: -.2, fcf: 0,
      desc: 'An online shopping site expanding into 14 new regions at once with free delivery everywhere.',
      moat: 'Fast growth and a well-known app. Loses money on most orders and funds expansion with borrowed cash.',
      sig: ['NovaCart opens 6 new warehouses before the first 8 are full.', 'NovaCart loses money on every delivery outside big cities, a leaked memo says.', 'NovaCart draws its full bank credit line.'],
      hype: ['NovaCart sales up 45%. "Profit can wait," says the CEO.', 'NovaCart named "Growth Company of the Year".'] },
    { tk: 'AURA', name: 'Aurora Air', sector: 'Airline', city: 'arden', arc: 'debt', p0: 23, m0: 1.05, pe: 8, g: .02, gs: 4, vol: .05, beta: 1.5, de: 4.6, cov: 1.4, div: .02, roe: .22, fcf: .4,
      desc: 'The national airline. Flies 120 planes, almost all bought with borrowed money.',
      moat: 'Landing slots at New York airport. But fares are a price war, fuel costs swing wildly, and debt payments never stop.',
      sig: ['Aurora Air refinances bonds at a higher interest rate.', 'Interest now eats most of Aurora\'s operating profit.', 'Fuel prices jump. Aurora has no hedge in place.'] },
    { tk: 'PEAK', name: 'PeakForm', sector: 'Fitness apparel', city: 'maple', arc: 'cac', p0: 88, m0: 1.55, pe: 26, g: .06, gs: 31, vol: .05, beta: 1.3, de: .7, cov: 6, div: 0, roe: .2, fcf: -.5,
      desc: 'A gym-wear brand that grew from Boise using influencer ads. Reports fast-rising profit.',
      moat: 'A trendy brand. Growth depends on ever larger advertising budgets. Cash going out exceeds cash coming in.',
      sig: ['PeakForm\'s cost to win a new customer has doubled in a year.', 'PeakForm reports profit up, but cash in the bank down.', 'Half of PeakForm buyers never order a second time, a survey finds.'],
      hype: ['PeakForm profit up 31%. "The next global sportswear giant."'] },
    { tk: 'CRWN', name: 'Crownstone Realty', sector: 'Property developer', city: 'gold', arc: 'realty', p0: 47, m0: 1.1, pe: 11, g: .05, gs: 9, vol: .035, beta: 1.2, de: 3.1, cov: 1.9, div: .05, roe: .16, fcf: .6,
      desc: 'Builds and owns apartment towers in Phoenix, financed mostly with short-term loans.',
      moat: 'Prime land in a booming city. Results depend on property prices rising and banks renewing loans.',
      sig: ['Crownstone launches its largest tower yet, funded by two-year loans.', 'Phoenix apartment prices are now 14 times yearly rent.', 'Banks tighten lending to property developers.'] },
    { tk: 'MEDI', name: 'MediCore Labs', sector: 'Medical devices', city: 'ashton', arc: 'turn', p0: 31, m0: .56, pe: 19, g: .08, gs: -6, vol: .04, beta: .9, de: .3, cov: 14, div: 0, roe: .13, fcf: 1.1,
      desc: 'Makes heart monitors. A product recall two years ago crushed its profit and its reputation.',
      moat: 'Patents and hospital contracts. The recall is fixed, a new CEO cut costs, and little debt remains. The market still hates it.',
      sig: ['MediCore\'s new monitor passes safety trials.', 'MediCore directors buy shares with their own money.', 'Hospitals begin re-ordering from MediCore.'] },
    { tk: 'LOOP', name: 'LoopChat', sector: 'Social app', city: 'solara', arc: 'misfit', loss: true, p0: 36, m0: 1.5, pe: 0, g: -.10, gs: -8, vol: .065, beta: 1.5, de: .4, cov: 0, div: 0, roe: -.25, fcf: 0,
      desc: 'A video chat app that was the hit of three summers ago. Daily users are falling.',
      moat: 'Once had network effects. Users are leaving for newer apps and three senior managers quit this year.',
      sig: ['LoopChat daily users fall for the fifth quarter.', 'LoopChat\'s head of product resigns.', 'LoopChat founder sells a block of his own shares.'],
      hype: ['LoopChat teases a "secret new feature". Shares jump.'] }
  ];
  BW.CO = {};
  BW.COMPANIES.forEach(c => { BW.CO[c.tk] = c; });

  /* FaceBiz feed. lv = number of passed levels needed before the post appears. */
  BW.FEED = [
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 0, text: 'Welcome. You have no money, no customers and no reputation. Good. Nothing to lose is the best place to start.' },
    { who: 'Mira Okafor', role: 'Founder, PeakForm', c: '#ff8fb1', lv: 0, text: 'Year one I packed every order myself on my mum\'s kitchen table in Boise. Do the unglamorous work first.' },
    { who: 'Dax Renner', role: 'Dropshipper', c: '#7dd3fc', lv: 0, text: 'Cut my price to $9 to beat a rival. Sold 300 units. Made $41. Lesson learned the hard way: revenue is not profit.' },
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 1, text: 'A customer does not buy a product. They buy a result, how sure they are of getting it, how soon, and with how little effort.' },
    { who: 'NovaCart', role: 'Company page', c: '#a78bfa', lv: 1, text: 'We are now live in 14 regions! Free delivery everywhere, forever. Growth first.' },
    { who: 'Los Angeles Ad Guild', role: 'Agency', c: '#fca5a5', lv: 1, text: 'Clients ask "how much should I spend on ads?" Wrong question. Ask "how much does one customer earn me, and what does one cost?"' },
    { who: 'Lena Voss', role: 'Store owner', c: '#86efac', lv: 2, text: 'My ads were "working" for months. Then I subtracted refunds, fees and shipping. I had been paying $31 to earn $24.' },
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 2, text: 'Profit is an opinion. Cash is a fact. Check your bank balance before you check your sales chart.' },
    { who: 'Memphis Freight', role: 'Logistics', c: '#fdba74', lv: 2, text: 'Reminder to store owners: your stock order takes 3 weeks to arrive. Customers do not wait 3 weeks.' },
    { who: 'Tomas Reyes', role: 'Ex-founder', c: '#94a3b8', lv: 3, text: 'We doubled sales in six months and went bankrupt in the seventh. Every new order needed stock we had to pay for first.' },
    { who: 'Qubit Systems', role: 'Company page', c: '#5aa9ff', lv: 3, text: '96% of our customers renewed again this year. We did not run a single discount.' },
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 3, text: 'If your business stops when you take a week off, you do not own a business. You own a job with extra stress.' },
    { who: 'Priya Nand', role: 'Landlord, Indianapolis', c: '#86efac', lv: 4, text: 'First rental: seller said "never empty". It sat empty four months. Now I assume one empty month every year in every deal.' },
    { who: 'Indianapolis Credit Union', role: 'Bank', c: '#7dd3fc', lv: 4, text: 'We lend on the numbers, not on hope. Show us rent that covers the payment with room to spare.' },
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 5, text: 'A roof does not ask whether this is a good month for you. Keep a reserve.' },
    { who: 'Marco Bell', role: 'Investor, Austin', c: '#fdba74', lv: 5, text: 'Bought the ugliest house on College Row. New kitchen, paint, floors. Rent up 30%, bank valued it higher, and I got my cash back out.' },
    { who: 'Crownstone Realty', role: 'Company page', c: '#f6b93b', lv: 6, text: 'Phoenix prices up 11% this year! Our new tower sold out off-plan. Property only goes one way.' },
    { who: 'Old Hemi', role: 'Phoenix landlord since 1978', c: '#94a3b8', lv: 6, text: 'I have seen three booms here. Each time the ones who borrowed the most looked the smartest, right until they did not.' },
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 7, text: 'A share is not a lottery ticket with a blinking price. It is a slice of a real business. Ask what the business earns.' },
    { who: 'Helio Motors', role: 'Company page', c: '#ff8fb1', lv: 7, text: 'Our shares are up 180% in a year. The doubters do not understand the future.' },
    { who: 'Wall Street Daily', role: 'News', c: '#7dd3fc', lv: 8, text: 'Survey: 7 in 10 new investors bought their last stock because "it was going up".' },
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 8, text: 'You make money in stocks twice: once when you buy below value, and again when you manage not to panic.' },
    { who: 'Ines Park', role: 'Fund manager', c: '#86efac', lv: 9, text: 'The best purchase of my career was made on the worst day of my career. Everything good was on sale and nobody wanted it.' },
    { who: 'Uday', role: 'Your mentor', c: '#f6b93b', lv: 10, text: 'You started in Boise with $0. Look at you now. Go and build something real.' }
  ];
})(window.BW);
