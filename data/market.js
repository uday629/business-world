/* Business World - the live world market: listed companies, scams, startups, post templates.
   All companies are fictional. vol = typical daily move, drift = expected yearly growth. */
(function (BW) {
  'use strict';
  /* [tk, name, owner, sector, city, market cap, price, vol, drift, site, story, ten-year goal] */
  BW.LISTED = [
    ['FPET', 'Faller Petroleum', 'rocket_faller', 'Oil and gas', 'Houston', 4.1e11, 182, .017, .05, 'fallerpetroleum.com', 'Founded as a single refinery 40 years ago. Grew by buying rivals and controlling the railways and pipelines that move oil.', 'Control 50% of US fuel refining and every major pipeline into the Gulf Coast.'],
    ['FEST', 'Faller Estates', 'rocket_faller', 'Commercial real estate', 'New York', 3.2e11, 96, .014, .04, 'fallerestates.com', 'Owns 140 office towers. Buys from desperate sellers in every downturn.', 'Own the skyline of five American cities.'],
    ['FIND', 'Faller Industries', 'rocket_faller', 'Steel, rail and chemicals', 'Detroit', 2.7e11, 74, .016, .04, 'fallerindustries.com', 'A merger of 23 steel, rail and chemical companies bought over two decades.', 'Be the only American supplier of steel for cars and rail.'],
    ['VLTR', 'Voltra Motors', 'emon_musk', 'Electric vehicles', 'Austin', 2.1e11, 241, .038, .14, 'voltramotors.com', 'Nearly bankrupt twice in its first eight years. First profitable year arrived in year eleven.', 'Sell 5 million electric cars a year and make gasoline cars a museum piece.'],
    ['ILSM', 'Illumsoft', 'ban_illum', 'Software and cloud', 'Seattle', 1.6e11, 312, .019, .1, 'illumsoft.com', 'Started selling software licences from a garage. Now runs most business computers in the country.', 'Every business in America on Illumsoft Cloud, paying every month.'],
    ['GLNT', 'Glint Ads', 'ban_illum', 'Online advertising', 'San Francisco', 4e10, 88, .028, .11, 'glintads.com', 'Bought by Illumsoft eight years ago. Sells most of the online ads small businesses buy.', 'Take 40% of every advertising dollar spent online.'],
    ['BRKL', 'Berkline Holdings', 'waffel_ban', 'Insurance and holdings', 'Omaha', 7.9e11, 455, .011, .09, 'berkline.com', 'Started as a failing textile mill. Turned into a holding company that buys whole businesses and keeps them forever.', 'Own 100 great businesses and never need to sell one.'],
    ['SAKI', 'Saki Realty Group', 'robert_saki', 'Rental housing', 'Phoenix', 2.8e10, 37, .033, .08, 'sakirealty.com', 'Bought 40,000 rental homes in 15 years using almost entirely borrowed money.', 'Own 100,000 homes. Mostly financed by banks.'],
    ['VOLC', 'Volcania Capital', 'volcania', 'Private credit and takeovers', 'Miami', 1.4e10, 61, .029, .07, 'volcaniacapital.com', 'Lends to companies in trouble. Took control of 31 of them when they missed payments.', 'Own a controlling stake in 100 companies, at a discount.'],
    ['MGMA', 'Magma Media', 'volcania', 'Tabloids and paid reviews', 'Miami', 1.2e9, 12, .041, .02, 'magmamedia.com', 'Gossip and finance sites read by 30 million people a month.', 'Be the first headline every investor reads in the morning.'],
    ['PARY', 'Pary Pictures', 'bluu_pary', 'Film and streaming', 'Los Angeles', 1.1e9, 23, .035, .06, 'parypictures.com', 'From one low-budget horror hit to three of the last five summer blockbusters.', 'Own the stories that sell the products the country buys.'],
    ['KIML', 'KimLine Freight', 'shii_kim', 'Container shipping', 'Los Angeles', 3.1e9, 44, .03, .06, 'kimline.com', 'One leased ship 20 years ago. Now 120 ships between Asia and the US West Coast.', 'Carry one in five containers that land in America.'],
    ['CZLA', 'CheapZilla', 'bald_man', 'Discount retail and marketplace', 'Memphis', 3.6e10, 128, .021, .09, 'cheapzilla.com', 'One warehouse store in Memphis, then two-day delivery to every state.', 'Sell everything to everyone for less, and own the shelf the competition rents.'],
    ['HALV', 'Halvania Trust', 'halvania', 'Banking', 'Chicago', 3.4e9, 29, .03, .07, 'halvaniatrust.com', 'Grew from one branch to $40 billion in deposits by paying the highest savings rate in the country.', 'Become a top ten US bank within a decade.'],
    ['GLDR', 'Golder Bullion & Mining', 'golder', 'Gold', 'Denver', 7.5e9, 52, .018, .03, 'golderbullion.com', 'Owns three gold mines and the largest private vaults in the Mountain West.', 'Hold more gold than the treasuries of most countries.'],
    ['ZNTX', 'Zentrix Mining', null, 'Lithium exploration (penny stock)', 'Reno', 4e7, .82, .07, -.1, 'zentrixmining.com', 'Has owned exploration rights in Nevada for nine years. Has never sold a single ton of anything.', 'Find lithium. Any lithium.']
  ].map(a => ({ tk: a[0], name: a[1], owner: a[2], sector: a[3], city: a[4], cap: a[5], p: a[6], vol: a[7], drift: a[8], site: a[9], story: a[10], goal: a[11] }));

  /* Story and ten-year goal for the 10 companies of the Stock Market levels. */
  BW.CO_GOALS = {
    QBIT: ['Started by two accountants in a San Francisco flat. Grew slowly for 12 years on renewals alone.', 'Double customers to 800,000 without losing the 96% renewal rate.'],
    STON: ['A 90-year-old food maker. Same pasta, sauces and cereal, slowly growing every year.', 'Grow 5% a year and raise the dividend every single year.'],
    VOLT: ['A regulated power utility. Profits are capped, but so are surprises.', 'Replace its coal plants with solar and wind while keeping the dividend.'],
    HLIO: ['An electric car startup with a famous founder and more pre-orders than cars.', 'Deliver its first 100,000 cars. It has promised this three times.'],
    NOVA: ['Delivery app that grew into 14 regions in three years by spending heavily on discounts.', 'Become profitable in every region it serves.'],
    AURA: ['An airline that bought 60 new jets on borrowed money just before fuel prices rose.', 'Survive its debt payments, then grow again.'],
    PEAK: ['Fitness clothing brand started at a kitchen table in Boise.', 'Become a national brand without paying for every customer with ads.'],
    CRWN: ['Builds and owns office towers, funded with short-term loans.', 'Finish five towers, fill them, and refinance before the loans come due.'],
    MEDI: ['Medical device maker that lost five years to a failed product.', 'Win back hospitals with a new heart monitor now in final testing.'],
    LOOP: ['Chat app that was cool five years ago. Users are drifting away.', 'Find a new reason to exist before the cash runs out.']
  };

  /* Market-wide scams, manipulation and shocks. fx: tk -> multiplier, or '*' for whole market. */
  BW.SCAMS = [
    { id: 'pump', p: 1, who: 'paul', tk: 'ZNTX', kind: 'Pump and dump',
      a: 'Zentrix Mining up {x}% today on "huge lithium discovery" rumours. Influencers are buying.', fxA: 2.6,
      b: 'Zentrix Mining collapses {y}%. The "discovery" was never filed. Promoters sold at the top.', fxB: .18,
      lesson: 'A pump and dump: insiders buy a tiny stock cheap, hype it through paid promoters, then sell to the crowd. If a stranger is excited to share a "secret" stock, ask who paid them.' },
    { id: 'fraud', p: .7, kind: 'Accounting fraud', pick: 1,
      a: '{co} reports record profits again. Analysts call the growth "remarkable".', fxA: 1.08,
      b: 'Short seller report: {co} booked fake sales for three years. Shares fall {y}%.', fxB: .45,
      lesson: 'When profits grow but cash never arrives, sales may be invented. Check that operating cash flow follows reported profit. Enron and Wirecard looked brilliant until they did not.' },
    { id: 'insider', p: .8, kind: 'Insider trading', pick: 1,
      a: 'Unusual options buying in {co} the day before a surprise buyout offer. Shares jump {x}%.', fxA: 1.22,
      b: 'Regulators charge three executives at {co} with insider trading. Buyout deal cancelled.', fxB: .82,
      lesson: 'Trading on secret company news is a crime. The market looks fair, but some players always know first. Do not build a plan that needs you to be first.' },
    { id: 'pricefix', p: .6, kind: 'Price fixing', tk: 'CZLA', tk2: 'FPET',
      a: 'Fuel and grocery prices rise together across 12 states. Companies blame "costs".', fxA: 1.05,
      b: 'CheapZilla and Faller Petroleum fined for secretly agreeing on delivery fuel surcharges.', fxB: .93,
      lesson: 'Price fixing is when rivals secretly agree prices instead of competing. It is illegal, and it still happens. When every seller raises prices on the same day, ask why.' },
    { id: 'bribe', p: .7, kind: 'Corruption', tk: 'FEST',
      a: 'Faller Estates wins approval for a 90-floor tower in record time.', fxA: 1.06,
      b: 'City planning official arrested for taking bribes. Three Faller Estates permits under review.', fxB: .9,
      lesson: 'Corruption is a cost some businesses pay to skip the line. It works until it does not, and then it destroys reputations that took decades to build.' },
    { id: 'shortattack', p: .8, who: 'volcania', kind: 'Short and distort', pick: 1,
      a: 'Magma Media publishes "the {co} disaster nobody is talking about". Shares fall {y}%.', fxA: .78,
      b: '{co} proves the Magma Media story false. Shares recover. Volcania Capital had been betting against it.', fxB: 1.2,
      lesson: 'Short and distort: bet against a stock, then spread fear to push it down. Before you sell in panic, check who is talking and whether they profit from your fear.' },
    { id: 'bankrun', p: 1, who: 'halvania', tk: 'HALV', kind: 'Bank run',
      a: 'Posts claim Halvania Trust has big loan losses. Long queues at branches.', fxA: .7,
      b: 'Halvania Trust raises emergency cash. Withdrawals slowing. Shares rebound.', fxB: 1.25,
      lesson: 'A bank lends out most of what you deposit. If everyone wants their money at once, no bank has it. That is why deposit insurance exists, up to a limit.' },
    { id: 'bubble', p: 1, kind: 'Market bubble', tk: '*',
      a: 'Everyone is talking about stocks. Your barber has tips. Markets up {x}% in a month.', fxA: 1.12,
      b: 'The bubble pops. Markets down {y}% in a week. Margin calls everywhere.', fxB: .84,
      lesson: 'When people who never cared about stocks start giving tips, prices often run far ahead of value. Benjamin Graham called the market a manic-depressive partner: use his moods, do not catch them.' },
    { id: 'ponzi', p: 1, kind: 'Ponzi scheme',
      a: 'Investment club run by a crowd-favourite advisor pays 2% a month "guaranteed". Hundreds have joined.', fxA: 1,
      b: 'The investment club collapses. Returns were paid from new members\' money. $90 million gone.', fxB: 1,
      lesson: 'A Ponzi scheme pays old investors with new investors\' money. Steady high returns with no losing months is not a sign of skill. It is a warning.' },
    { id: 'rate', p: 1, kind: 'Interest rate shock', tk: '*',
      a: 'Central bank holds rates. Borrowers relieved. Stocks rise.', fxA: 1.04,
      b: 'Central bank raises rates 0.75%. Property and growth stocks fall hardest.', fxB: .95,
      lesson: 'Higher interest rates make debt costlier and future profits worth less today. Companies and landlords who borrowed heavily feel it first.' }
  ];

  /* Small businesses started by ordinary people. Real-world odds: about 80% fail, 20% survive, about 1% boom. */
  BW.VENTURES = [
    ['coffee cart', 'Opening a coffee cart downtown. Best espresso in the city!'], ['online T-shirt store', 'My T-shirt store is live. Designs from local artists.'],
    ['food truck', 'Bought a food truck with my savings. Tacos every weekday!'], ['fitness studio', 'Opened a small fitness studio. First class free!'],
    ['phone repair shop', 'Phone repair shop open. Screens fixed in 30 minutes.'], ['candle brand', 'Launched my handmade candle brand online.'],
    ['cleaning company', 'Started a home cleaning company with two friends.'], ['mobile app', 'Our budgeting app is live. Free for now, we will figure out money later.'],
    ['bakery', 'Opened my bakery. 4am starts. Living the dream.'], ['dog grooming van', 'Dog grooming van on the road!'],
    ['vintage clothing shop', 'Vintage clothing shop online. Every piece one of a kind.'], ['tutoring service', 'Started an online tutoring service for high school maths.']
  ];
  BW.FAIL_WHY = [
    'Ran out of cash. Sales were fine, but customers paid in 60 days and suppliers wanted money in 15.',
    'Nobody wanted it at a price that covered costs. I built what I liked, not what people would pay for.',
    'My partner emptied the business account and disappeared.',
    'Rent and wages ate everything. Busy every day, broke every month.',
    'A bigger competitor opened next door with lower prices.',
    'Spent all our money on ads before we knew if the product worked.',
    'Grew too fast. Hired 8 people before we had steady customers.',
    'One big customer was 70% of sales. They left.',
    'Did not track the numbers. Thought we were profitable. We were not.',
    'Burned out. Seven days a week for two years.'
  ];
  BW.SURVIVE = ['Two years in and still open. Not rich, but paying myself a salary now.', 'Finally profitable. Slow and steady.', 'Still here. Raised prices 20% and lost almost no customers.'];
  BW.BOOM = ['We just signed a national retail deal. From one cart to 400 stores!', 'Acquired by a big company for $40 million. Three years ago I had $2,000.', 'Went viral and never stopped. Revenue up 30 times this year.'];
})(window.BW);
