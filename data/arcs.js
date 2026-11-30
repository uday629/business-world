/* Business World - character story arcs, played by the live world clock.
   Each beat: [game day, chance it goes well, good text, bad text, net worth x if good, x if bad].
   Day 1 = first day of the player's career. 1 real minute = 1 game hour, so a game day is 24 real minutes.
   The same beat can go either way on every new game: nobody's future is fixed. Text is posted by that character. */
(function (BW) {
  'use strict';
  BW.ARCS = {
    rocket_faller: [
      [3, .7, 'Faller Petroleum signs a 20-year deal with the three biggest freight railways. Rival refiners will now pay more to ship their oil.', 'Regulators open an inquiry into Faller Petroleum\'s railway rebates. My lawyers are bored already.', 1.04, .97],
      [40, .6, 'Faller Industries buys Ostrow Steel, our last independent competitor in the Midwest. Welcome to the family.', 'Ostrow Steel refuses my offer. They will regret it when steel prices fall. And they will.', 1.05, 1],
      [95, .55, 'We cut fuel prices 15% in every state where a new refiner opened this year. Consumers win. Some refiners will not survive. That is competition.', 'Our price war in Texas cost us more than planned. A small refiner survived. I have noted the name.', .99, .95],
      [170, .5, 'Faller Estates buys the Hudson Yards tower from a fund that ran out of cash. Price: 60 cents on the dollar.', 'The Senate calls me to testify about monopoly power. I will be polite. I will also remember who voted.', 1.06, .93],
      [260, .5, 'A young founder turned down my buyout offer this year. I respect that. I have launched a competing product at half the price.', 'Faller Petroleum fined $2.1 billion for price-fixing. We will appeal. We always appeal.', 1.02, .92],
      [360, .45, 'Record year for the Faller Group. People ask what I want next. The answer is the same as always: more.', 'Oil crashes 40% in a quarter. Faller Group survives. Half our competitors will not. Patience pays.', 1.08, .9]
    ],
    emon_musk: [
      [6, .5, 'Voltra Model Q orders pass 400,000 in one week. Deliveries start next year. Probably.', 'Model Q launch event: the "unbreakable" window broke on stage. We will fix it. Orders still came in.', 1.1, .95],
      [55, .4, 'Skyward Rockets lands a booster on a ship at sea. Reusable rockets cut launch costs by 70%.', 'Skyward test rocket exploded on the pad. Nobody hurt. We learned 400 things. Next one flies in 8 weeks.', 1.08, .94],
      [120, .35, 'Voltra hit its production target this quarter for the first time ever. The team slept on the factory floor. Worth it.', 'Production hell. Voltra is burning $1 billion a month. I moved into the factory. We will either fix it or die trying.', 1.15, .8],
      [210, .5, 'I am backing three young founders this year with my own money. Bold bets only. Apply on FaceBiz.', 'Sold $8 billion of Voltra shares to save Skyward. Short sellers celebrate. They have been wrong before.', 1.02, .88],
      [330, .45, 'Voltra is now the most valuable car company in the country. Ten years ago everyone said we would be bankrupt in a year.', 'Recall: 120,000 Model Q cars need a software fix. Our fault. Fixing it over the air tonight.', 1.2, .9]
    ],
    ban_illum: [
      [10, .6, 'Illumsoft Cloud now runs 52% of all small business software in the country. Thank you for trusting us.', 'A rival cloud is growing fast. I am not worried. Illumsoft Office now includes their main feature for free.', 1.04, 1],
      [75, .5, 'Glint Ads changes how ads are ranked. Better results for advertisers that spend more. Fair for everyone.', 'Advertisers protest the new Glint Ads rules. Ad costs up 30%. We are listening. Rules stay.', 1.06, 1.02],
      [150, .5, 'Illumsoft acquires Nimbus Notes for $1.2 billion. Their team of 40 will build great things here.', 'Antitrust case filed against Illumsoft over bundling. I believe in free markets, and in very good lawyers.', 1.03, .94],
      [280, .55, 'Pledging $10 billion to schools and clinics. Business is how you earn it. Giving is how you use it.', 'Data leak at Glint Ads exposes 9 million advertiser accounts. Unacceptable. Two vice presidents have left.', 1, .92]
    ],
    waffel_ban: [
      [15, .7, 'My yearly letter is out. Short version: buy good businesses at fair prices, then do nothing for a long time.', 'Berkline lagged the market for the third year running. The newspapers say I am finished. They said that in 1999 too.', 1.02, .99],
      [130, .5, 'Berkline has $140 billion in cash. People ask why. Because one day everyone will need it, and we will have it.', 'I missed the cloud software boom. I did not understand it, so I did not buy it. That rule cost us money this year. I keep the rule.', 1.01, .98],
      [250, .6, 'Markets fell 25% this month. Berkline bought more this month than in the last three years combined.', 'Insurance losses from the hurricane season were the worst in our history. We priced the risk badly. My mistake.', 1.06, .96],
      [380, .6, 'Fifty-eight years running Berkline. Compounding is boring every single year, and astonishing over fifty.', 'Asked who replaces me. The answer is in a sealed letter. The business does not depend on one old man.', 1.04, 1]
    ],
    robert_saki: [
      [8, .6, 'Closed on 1,200 more rental homes in Phoenix this week. 92% financed. Your house is a liability. Mine are assets.', 'One lender refused to refinance a package of 800 homes. Plenty of other lenders out there.', 1.08, .97],
      [65, .55, 'Saki seminar in Austin sold out: 4,000 people learning to buy with other people\'s money.', 'Interest rates up again. My loan payments rose $48 million this year. Rents will go up too.', 1.03, .9],
      [140, .4, 'Refinanced the whole portfolio at a lower rate. Pulled out $600 million tax free. This is the game.', 'Two banks called my loans early. I am selling 3,000 homes fast. Buyers smell blood and offer low.', 1.1, .7],
      [230, .45, 'Phoenix prices up 18% this year. My net worth doubled on paper. Paper is enough for the bank.', 'Saki Realty misses a bond payment. Lawyers say it is a technical default. Tenants are calling. So are reporters.', 1.25, .6],
      [340, .5, 'Back from the edge. Saki Realty restructured and survives. I am still buying. Lesson: keep more cash. Maybe.', 'Saki Realty files for bankruptcy protection on 11,000 homes. I will be back. I always come back.', 1.3, .5]
    ],
    volcania: [
      [12, .7, 'Volcania Capital launches a rescue fund for struggling small businesses. Fast money, no awkward questions. Call us.', 'A court froze one of my takeover deals. The founder claims my contract was "misleading". It was perfectly clear in clause 47.', 1.05, .97],
      [70, .65, 'Magma Media reports serious problems at a company I happen to be betting against. What a coincidence.', 'Magma Media sued for defamation by a company it attacked. We stand by our sources. Mostly.', 1.08, .95],
      [160, .6, 'Took control of Brightline Foods today. The old owner missed one loan payment. Rules are rules.', 'Former partner says I stole his company. He signed every page. I have copies.', 1.1, .97],
      [250, .5, 'Volcania Capital now owns 31 companies, all bought from people who said they would never sell.', 'Regulators raid Volcania Capital over short-and-distort trading. I am cooperating fully. My lawyers bill hourly.', 1.08, .82],
      [370, .4, 'Every investigation closed. No charges. My critics owe me an apology. I accept cash.', 'Indicted for securities fraud. Magma Media is suddenly very quiet. So are my friends.', 1.1, .55]
    ],
    bluu_pary: [
      [20, .5, 'Pary Pictures\' summer film opens at number one. The sneakers in the chase scene sold out in 48 hours.', 'Our summer film flopped. 22% on reviews. The brand that paid for placement wants a refund. They will not get one.', 1.2, .85],
      [110, .5, 'Signed a streaming deal worth $400 million. Cinema is not dead. It moved to your sofa.', 'Our lead actor quit mid-shoot. $60 million over budget. The show goes on, slowly.', 1.15, .88],
      [240, .45, 'Opening placement slots in the next three films. Your product next to a star. Prices start at $500,000.', 'Two placement partners have not been paid royalties in six months. Accounting delays, my team says.', 1.05, .92]
    ],
    shii_kim: [
      [9, .6, 'KimLine adds 14 new ships. Shipping a container from Asia to Los Angeles now takes 16 days.', 'Port congestion in Los Angeles. 40 of our ships wait at sea. Freight rates up 200% until it clears. Contracts allow it.', 1.06, 1.1],
      [100, .5, 'Freight rates back to normal. Sellers who stocked early are winning. Sellers who did not are explaining delays.', 'New tariffs on imported goods. Our customers pay more, ship less. Volumes down 18%.', 1.02, .9],
      [220, .55, 'Pacific Source now audits every factory we work with. Brands asked for it. We charge for it.', 'A factory in our network was caught swapping materials. We dropped them. Read your quality clauses.', 1.05, .97]
    ],
    bald_man: [
      [5, .7, 'CheapZilla now delivers in one day to 70% of homes. Lowest prices, always. Our suppliers love us too. Mostly.', 'Supplier group says CheapZilla forces them to sell below cost. They are free to leave. They will not.', 1.05, .98],
      [80, .6, 'Launched CheapZilla Basics: our own versions of the 500 best-selling products on our marketplace.', 'Marketplace sellers sue, saying we used their sales data to copy them. Our data, our platform.', 1.07, .96],
      [190, .5, 'Raised marketplace fees to 19%. Sellers grumble. Sellers stay. Where else would they go?', 'Price war with Faller Retail. Both of us losing money on every order. The customer is very happy.', 1.05, .9],
      [320, .55, 'CheapZilla passes $300 billion in yearly sales. Low prices are a habit nobody wants to break.', 'Warehouse workers strike in four states. Deliveries slow. Turns out people are not machines.', 1.08, .93]
    ],
    halvania: [
      [4, .7, 'Halvania Trust now pays 6% on savings. The highest in the country. Why let your money sleep?', 'Ratings agency puts Halvania Trust on watch. They do not understand modern banking.', 1.05, .97],
      [90, .5, 'Deposits passed $40 billion. We lend to the businesses other banks are afraid of. That is our edge.', 'Loan losses rising. We are raising the savings rate to 6.5% to attract new deposits. Confidence is everything.', 1.08, .93],
      [200, .4, 'Strongest year in our history. The doubters can keep their 2%.', 'Rumours on FaceBiz about our loan book. Long queues at three branches today. We are completely solid.', 1.06, .75],
      [300, .4, 'Survived the panic. Deposits flowing back. Banking runs on trust, and trust is back.', 'Regulators have taken over Halvania Trust. Insured deposits are safe. Everything above the limit is not.', 1.1, .3]
    ],
    golder: [
      [11, .5, 'Gold up 3% this week. Inflation is coming. It always is.', 'Gold down 4% this month. Stocks at record highs. The calm before the storm, my friends.', 1.04, .97],
      [125, .5, 'Market panic. Gold up 11% in a month. Everyone who laughed at me is calling me now.', 'Stocks up 30% this year, gold flat. I lost to a boring index fund again. Again.', 1.12, .97],
      [290, .5, 'Golder Mining opens a new deep mine in Nevada. 25 years of reserves.', 'Mine accident halts production for six months. Gold is forever. Mines are not.', 1.08, .9]
    ],
    alax_hills: [
      [30, .7, 'Bought a skincare store doing $40k a month with terrible ads. Fixed the offer and the funnel. Now $160k a month.', 'Bought a store whose reviews turned out to be fake. Due diligence failure. Wrote off $2 million.', 1.1, .9],
      [180, .6, 'Looking to buy two small online stores this year. Clean numbers, real customers, fair prices. No fake reviews.', 'Ad costs on Glint up 40% this year. Three of my stores are now break-even. Diversify your traffic.', 1.05, .93]
    ],
    leo: [
      [7, .3, 'Found a viral posture corrector. Copied the ad. $9,000 in sales this week!', 'Facebook account banned for "suspicious activity". All my ads are gone. Starting again.', 2.5, .7],
      [45, .25, 'Quit my delivery job. Full-time ecommerce now. Living the dream.', 'Supplier sent 600 broken units. Refunds wiped out my profit. Credit cards maxed.', 3, .5],
      [150, .2, 'New store doing $30k a month. Never giving up.', 'Store closed. $22,000 in credit card debt. Back driving. Will try again next month.', 4, .3]
    ],
    tony: [
      [18, .4, 'Food critic gave us 5 stars. Booked solid for six weeks.', 'Rent up 25% at renewal. Landlord says the street is "hot" now.', 1.4, .7],
      [130, .3, 'Opened a second location in Queens. Expansion time.', 'Health inspection found problems in the kitchen. Closed for 10 days. Staff quit.', 1.6, .5],
      [260, .25, 'Second location finally profitable. Never take your eyes off the numbers.', 'We are closing. 31 years in my family. Too much rent, too little margin, too much pride.', 1.5, .2]
    ],
    imani: [
      [14, .5, 'Imani\'s Corner online sales up 40%. Small shops can win when they know their customers.', 'A new online seller in town is undercutting me on price. We will see who lasts longer.', 1.2, .95],
      [160, .4, 'Opened a second shop downtown. No loans. Paid cash.', 'Lost my biggest supplier to a bigger buyer. Scrambling to replace 30% of my products.', 1.4, .8]
    ],
    jada: [
      [16, .6, 'New partnership with a skincare brand. Use my code JADA20!', 'Some followers say the product I promoted gave them a rash. I only share what I love!', 1.2, .9],
      [85, .45, 'Huge week. Promoting Zentrix Mining, the stock everyone will be talking about. Not financial advice!', 'Zentrix Mining crashed 85% after I promoted it. I did not know. I was paid in shares too.', 1.3, .7],
      [230, .4, 'Launched my own beauty line. Sold out in 4 hours.', 'Regulators fined me for undisclosed paid promotions. Lost 400,000 followers in a week.', 1.6, .6]
    ],
    kwame: [
      [22, .6, 'Two containers of premium cotton landed. Prices locked before the freight spike. Timing is everything.', 'Container stuck at port for three weeks. Customers waiting. Freight cost doubled.', 1.15, .9],
      [190, .5, 'Now supplying 140 small clothing brands across the country.', 'A big buyer went bankrupt owing me $180,000. Never give that much credit to one customer.', 1.2, .8]
    ],
    lin: [
      [25, .6, 'Factory expanded to 800 workers. Orders from 30 American brands.', 'Raw material costs up 20%. Our prices go up next month. Contracts allow it.', 1.1, .95],
      [175, .5, 'New automated line cuts our costs 15%. More profit, same price.', 'Two brands caught our material swap and cancelled. Lost $4 million in orders.', 1.15, .8]
    ],
    dan: [
      [20, .6, 'Sold 9 homes this month. Phoenix is on fire. Buy now or pay more later!', 'Buyer sued me over a foundation crack. My lawyer says it was "not obvious". It was.', 1.2, .85],
      [270, .4, 'Top agent in the region again. The market only goes up.', 'Sales down 60%. Prices falling. Half my office quit real estate. I am driving for a rideshare app at night.', 1.1, .5]
    ],
    paul: [
      [13, .5, 'My clients made 40% this quarter. Call me for my next pick. Limited spots.', 'Clients complaining about too many trades and too many fees. Active investing is not for everyone.', 1.2, .95],
      [85, .5, 'Zentrix Mining is my top pick of the year. Get in before the news breaks.', 'Zentrix collapsed. Clients lost millions. I sold early. Lucky timing.', 1.4, .9],
      [280, .3, 'Opened a second office. Business has never been better.', 'Banned from the industry for life and fined $3 million for running a pump-and-dump. My lawyer says no comment.', 1.2, .3]
    ],
    victor: [
      [28, .5, 'Led a $20M round in a payments startup. Founders with grit.', 'Portfolio company shut down. 80 jobs gone. That is venture. Most bets fail.', 1.1, .95],
      [200, .3, 'One of our companies just sold for $1.4 billion. One win pays for every loss. That is the math.', 'Replaced the founder of one of our companies. Board decision. Nothing personal. Shares are mine first in any sale.', 2.2, .97]
    ],
    nathan: [
      [24, .5, 'My story on an accounting scandal moved the stock 18%. This is why journalism matters.', 'A company I reported on proved my story was wrong. Correction printed on page 14.', 1.1, .9],
      [250, .4, 'Book deal signed. The inside story of Wall Street, from the people who were there.', 'Revealed: my best source was shorting the stocks I wrote about. I did not know. I should have asked.', 1.5, .7]
    ],
    grant: [
      [35, .6, 'Approved 40 small business loans this quarter. Default rate under 2%. Collateral matters.', 'Bank targets missed. Pressure to approve riskier loans. I said no to three. My boss said yes.', 1.05, 1]
    ],
    beatrice: [
      [42, .7, 'Every loan I made last year was repaid. Small loans, careful checks, real relationships.', 'Two borrowers lost their shops in the same month. We restructured both. Nobody walked away.', 1.05, .98]
    ],
    walter: [
      [50, .5, 'Invested in a local brewery. Fair price, good people. I check the books every Friday.', 'Founder of a company I backed wants to raise more money. I vetoed it. Growth is not always progress.', 1.1, .97]
    ],
    ravi: [
      [60, .5, 'Bought a fourplex from an owner who had to sell in two weeks. 30% below value. Fast cash wins.', 'Renovation went 50% over budget. Contractor disappeared with the deposit. Lesson: never prepay.', 1.15, .93],
      [300, .5, 'Prices dropped. Owners are desperate. This is my season. Bought 11 properties this month.', 'Bought too early. Prices kept falling. Holding on. Cash flow still positive, barely.', 1.2, .9]
    ]
  };
})(window.BW);
