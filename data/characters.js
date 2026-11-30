/* Business World - the people. All characters and companies are fictional.
   Main characters have a 3x3 expression sprite cut into assets/chars/<id>/<mood>.webp.
   The 63 ordinary people are single portraits in assets/crowd/pNN.webp.
   behave: 0..1 numbers the simulations roll against, so the same person does not act
   the same way twice (risk = bold moves, honesty = keeps promises, aggression = attacks rivals). */
(function (BW) {
  'use strict';
  BW.MOODS = ['sad', 'happy', 'angry', 'ambitious', 'tension', 'excited', 'surprised', 'confused', 'laughing'];

  /* Boogle shows `public` freely. `hidden` is only revealed by events in play. */
  BW.CHARS = {
    uday: {
      name: 'Uday', title: 'Your mentor and guide', align: 'guide', city: null,
      traits: ['Patient', 'Blunt about mistakes', 'Teaches with questions'],
      quote: 'I will not tell you what to do. I will show you what the numbers say.',
      public: 'Uday built and sold three small companies before he turned forty, then lost most of the money in one overconfident bet. He now spends his time teaching founders the mistakes he made, so they can skip them. He walks with you from your first dollar to the last level.',
      hidden: ''
    },
    mia: {
      name: 'Mia Tanaka', title: 'Uday\'s analyst and assistant', align: 'guide', crowd: 2, city: 'maple',
      traits: ['Spreadsheet brain', 'Fast', 'Asks for the data'],
      quote: 'Show me the numbers before you show me the dream.',
      public: 'Mia joined Uday after watching her family\'s bakery close with a full order book and an empty bank account. She checks every plan for cash flow first. She steps in when the numbers get tricky: margins, unit costs, loan math.',
      hidden: ''
    },
    rocket_faller: {
      name: 'Rocket Faller', title: 'The richest man in the game', align: 'greedy', city: 'arden',
      worth: 1e12, debt: 0, dominates: 'Oil, energy, prime real estate and heavy industry',
      companies: [
        { name: 'Faller Petroleum', sector: 'Oil and gas', city: 'Houston', value: 4.1e11 },
        { name: 'Faller Estates', sector: 'Commercial real estate', city: 'New York', value: 3.2e11 },
        { name: 'Faller Industries', sector: 'Steel, rail and chemicals', city: 'Detroit', value: 2.7e11 }
      ],
      traits: ['Self-focused', 'Monopolist', 'Patient predator', 'Never forgets'],
      behave: { risk: 0.35, honesty: 0.3, aggression: 0.9 },
      quote: 'Competition is a sin. I simply forgive my rivals by buying them.',
      public: 'Rocket Faller started at sixteen hauling fuel drums for a small refinery in Houston. At twenty-two he owned the refinery. At thirty he owned the railway that carried his rivals\' oil, and he charged them more than he charged himself. Today the Faller Group touches energy, steel and the most expensive office towers in Manhattan. Every big market in this game has felt his shadow, and he has never once lost a price war he chose to start.',
      hidden: 'He buys small fast-growing companies before they become a threat, and he uses secret rebate deals with shippers and suppliers so rivals pay more for the same thing. When he cannot buy you, he floods your market with cheap product until you run out of cash. His weak point: he hates being laughed at in public, and he overpays when his pride is hurt.',
      tactics: ['predatory pricing', 'supplier lock-in', 'buyout offer', 'hire your best people']
    },
    emon_musk: {
      name: 'Emon Musk', title: 'The ambitious visionary', align: 'good', city: 'ashton',
      worth: 3e11, debt: 1.2e10, dominates: 'Electric vehicles and private space launch',
      companies: [
        { name: 'Voltra Motors', sector: 'Electric vehicles', city: 'Austin', value: 2.1e11 },
        { name: 'Skyward Rockets', sector: 'Space launch', city: 'Austin', value: 9e10 }
      ],
      traits: ['Ambitious', 'Huge risk-taker', 'Good-hearted', 'Impatient'],
      behave: { risk: 0.95, honesty: 0.8, aggression: 0.5 },
      quote: 'If it is not a little scary, it is not big enough.',
      public: 'Emon Musk nearly went bankrupt twice before Voltra Motors sold its first profitable car. He bets the whole company on one product every few years, and so far he has won more often than he has lost. He likes young founders who take bold risks, and he has been known to back them with his own money.',
      hidden: 'His promises run on his own timeline. Deadlines he gives you are usually late by months. He will back you, but if your business stops fitting his vision he moves on without warning.',
      tactics: ['big bet', 'surprise investment', 'missed deadline']
    },
    ban_illum: {
      name: 'Ban Illum', title: 'The most talented businessman, tech industry', align: 'mixed', city: 'Seattle',
      worth: 2e11, debt: 0, dominates: 'Software, cloud and online ad platforms',
      companies: [
        { name: 'Illumsoft', sector: 'Software and cloud', city: 'Seattle', value: 1.6e11 },
        { name: 'Glint Ads', sector: 'Online advertising', city: 'San Francisco', value: 4e10 }
      ],
      traits: ['Brilliant', 'Fair on paper', 'Ruthless in practice'],
      behave: { risk: 0.5, honesty: 0.55, aggression: 0.7 },
      quote: 'Platforms are not built. They are owned.',
      public: 'Ban Illum wrote his first program at thirteen and sold software licences from a garage at nineteen. Illumsoft now runs the computers of half the businesses in the country, and Glint Ads sells most of the online ads your store will ever buy. He gives generously to schools and hospitals.',
      hidden: 'Every rule change on Glint Ads raises your ad costs and lowers his risk. If you depend on one platform you depend on him. He bundles a free copy of whatever your startup makes into his own products until you are worth buying cheaply.',
      tactics: ['platform rule change', 'bundle and crush', 'acquihire']
    },
    waffel_ban: {
      name: 'Waffel Ban', title: 'The stock market king', align: 'good', city: 'Omaha',
      worth: 1.7e11, debt: 0, dominates: 'Long-term investing and insurance',
      companies: [{ name: 'Berkline Holdings', sector: 'Insurance and holding company', city: 'Omaha', value: 7.9e11 }],
      traits: ['Patient', 'Frugal', 'Plain-spoken'],
      behave: { risk: 0.15, honesty: 0.95, aggression: 0.1 },
      quote: 'The market is a voting machine today and a weighing machine tomorrow.',
      public: 'Waffel Ban bought his first share at eleven and still lives in the house he bought sixty years ago. Berkline Holdings buys whole businesses with honest managers and durable advantages, then holds them for decades. His yearly letter to shareholders is read by more investors than any newspaper.',
      hidden: 'He never chases. When everyone is selling in panic he quietly buys, and when you see him selling, the bubble is close to the top.',
      tactics: ['buys in panic', 'sells in bubbles']
    },
    robert_saki: {
      name: 'Robert Saki', title: 'The real estate king', align: 'mixed', city: 'gold',
      worth: 5e9, debt: 2.3e10, dominates: 'Rental housing in the Sun Belt',
      companies: [{ name: 'Saki Realty Group', sector: 'Rental housing', city: 'Phoenix', value: 2.8e10 }],
      traits: ['Debt-driven', 'Charming', 'Real estate expert', 'Lives on the edge'],
      behave: { risk: 0.85, honesty: 0.65, aggression: 0.4 },
      quote: 'Rich people do not use their own money. They use the bank\'s.',
      public: 'Robert Saki owns more than forty thousand rental homes across Phoenix, Austin and Indianapolis. He controls an empire worth twenty-eight billion dollars with five billion of his own money. He teaches seminars on buying with borrowed money and is famous for refinancing everything.',
      hidden: 'Almost all his loans reset in the same two years. If rates rise or prices fall at the wrong moment, he must sell fast, and anyone partnered with him sells at the bottom too.',
      tactics: ['partnership offer', 'fire sale', 'over-leverage']
    },
    volcania: {
      name: 'Volcania', title: 'The ruthless businesswoman', align: 'villain', city: 'Miami',
      worth: 1e10, debt: 2e9, dominates: 'Predatory lending and hostile takeovers',
      companies: [
        { name: 'Volcania Capital', sector: 'Private credit and takeovers', city: 'Miami', value: 1.4e10 },
        { name: 'Magma Media', sector: 'Tabloids and paid reviews', city: 'Miami', value: 1.2e9 }
      ],
      traits: ['Greedy', 'Charming at first', 'Betrays partners', 'Patient'],
      behave: { risk: 0.6, honesty: 0.1, aggression: 0.95 },
      quote: 'Friendship is a contract with no exit clause. I prefer contracts.',
      public: 'Volcania arrives when a business is in trouble, with money nobody else will lend. Her companies have taken over dozens of struggling firms, and Magma Media runs gossip sites read by millions. Interviews describe her as warm and generous.',
      hidden: 'Her loans hide clauses that hand her your company if you miss one payment. She buys fake reviews against rivals, poaches staff with promises she does not keep, and short-sells companies while her tabloids attack them.',
      tactics: ['trap loan', 'fake reviews', 'staff poaching', 'short and distort']
    },
    bluu_pary: {
      name: 'Bluu Pary', title: 'Boss of the cinema industry', align: 'mixed', city: 'calder',
      worth: 8e8, debt: 1.5e8, dominates: 'Movies, celebrity deals and product placement',
      companies: [{ name: 'Pary Pictures', sector: 'Film and streaming', city: 'Los Angeles', value: 1.1e9 }],
      traits: ['Star maker', 'Trend hunter', 'Moody'],
      behave: { risk: 0.7, honesty: 0.6, aggression: 0.35 },
      quote: 'People do not buy products. They buy the person holding them.',
      public: 'Bluu Pary started as an extra in a cereal commercial and now runs the studio behind three of the last five summer hits. A product placed in her films can sell out across the country in a weekend.',
      hidden: 'Placement deals cost a fortune and she owns the timing. If a film flops, your product is tied to a flop.',
      tactics: ['product placement', 'celebrity deal', 'late payment']
    },
    shii_kim: {
      name: 'Shii Kim', title: 'King of shipping and supply', align: 'mixed', city: 'calder',
      worth: 4e9, debt: 8e8, dominates: 'Import, freight and factory sourcing',
      companies: [
        { name: 'KimLine Freight', sector: 'Container shipping', city: 'Los Angeles', value: 3.1e9 },
        { name: 'Pacific Source Co.', sector: 'Factory sourcing', city: 'Seattle', value: 1.4e9 }
      ],
      traits: ['Precise', 'Cold negotiator', 'Keeps his word to the letter'],
      behave: { risk: 0.3, honesty: 0.75, aggression: 0.55 },
      quote: 'A contract says exactly what it says. Read it.',
      public: 'Shii Kim arrived in Los Angeles with one suitcase and a list of factory phone numbers. He now moves a large share of the containers between Asian factories and American stores. Almost every online seller in the game buys stock that crossed the ocean on his ships.',
      hidden: 'He keeps every promise exactly as written and not one word more. Freight rates jump when demand spikes, and his contracts let him raise them. Sellers who read the small print get fair deals. Sellers who do not, pay.',
      tactics: ['freight spike', 'minimum order', 'exclusive supplier']
    },
    bald_man: {
      name: 'Bald Man', title: 'The discount empire', align: 'greedy', city: 'bright',
      worth: 2.5e10, debt: 4e9, dominates: 'Discount retail and online marketplace',
      companies: [
        { name: 'CheapZilla', sector: 'Discount stores and marketplace', city: 'Memphis', value: 3.6e10 }
      ],
      traits: ['Price killer', 'Efficient', 'Squeezes suppliers'],
      behave: { risk: 0.45, honesty: 0.45, aggression: 0.85 },
      quote: 'Margin is a gift your customers have not taken back yet.',
      public: 'Nobody remembers his real name. He shaved his head the day he opened his first warehouse store in Memphis and the nickname stuck. CheapZilla now ships to every state within two days and sells almost everything for less than anyone else.',
      hidden: 'He watches what sells on CheapZilla, then launches his own cheaper copy. Sellers who depend on his marketplace give him their best data for free.',
      tactics: ['copycat product', 'price war', 'marketplace fees']
    },
    halvania: {
      name: 'Halvania', title: 'The smooth banker', align: 'mixed', city: 'Chicago',
      worth: 2e9, debt: 1.1e10, dominates: 'High-yield banking and consumer credit',
      companies: [{ name: 'Halvania Trust', sector: 'Banking', city: 'Chicago', value: 3.4e9 }],
      traits: ['Persuasive', 'Elegant', 'Lives on confidence'],
      behave: { risk: 0.8, honesty: 0.4, aggression: 0.3 },
      quote: 'Why let your money sleep when it could work?',
      public: 'Halvania built Halvania Trust in ten years by paying savers more interest than any big bank. Her adverts are everywhere and her branches feel like hotels.',
      hidden: 'High interest to savers must be paid by risky loans. When too many of those loans go bad at once, depositors run for the door. Deposits above the insured limit are not safe with any bank, and less so with hers.',
      tactics: ['teaser rate', 'bank run']
    },
    golder: {
      name: 'Golder', title: 'The gold obsessive', align: 'gold', city: 'Denver',
      worth: 6e9, debt: 0, dominates: 'Gold mining and bullion vaults',
      companies: [{ name: 'Golder Bullion & Mining', sector: 'Gold', city: 'Denver', value: 7.5e9 }],
      traits: ['Gold-obsessed', 'Distrusts banks', 'Predicts doom every year'],
      behave: { risk: 0.4, honesty: 0.85, aggression: 0.2 },
      quote: 'Paper money is a promise. Gold is a fact.',
      public: 'Golder keeps most of his fortune in physical gold in vaults under Denver. He has predicted the collapse of the dollar every year for thirty years. When fear hits the markets, his phone never stops ringing.',
      hidden: 'Gold protects against panic and inflation, but it pays no dividends and grows no profits. In calm years his fortune falls behind every business owner in the game.',
      tactics: ['fear sale', 'gold rush']
    },
    alax_hills: {
      name: 'Alax Hills', title: 'Online business specialist', align: 'good', city: 'solara',
      worth: 1e8, debt: 0, dominates: 'Direct-to-consumer brands',
      companies: [{ name: 'Hills Commerce Lab', sector: 'E-commerce brands and coaching', city: 'San Francisco', value: 1.3e8 }],
      traits: ['Data-driven', 'Hates waste', 'Tests everything'],
      behave: { risk: 0.4, honesty: 0.85, aggression: 0.3 },
      quote: 'Your customer told you the answer. You just did not measure it.',
      public: 'Alax Hills built and sold four online brands before thirty-five. He now buys small online stores that have good products but weak marketing, fixes them, and grows them. You meet him near the end of your online store years.',
      hidden: 'He only buys at a fair price, never a hopeful one. If your store\'s numbers are clean, his offer is the best exit in the game.',
      tactics: ['buyout offer', 'growth audit']
    }
  };

  /* Smaller players. They use crowd portraits (crowd = pNN). Everyone here looks after themselves first. */
  const mid = (id, crowd, worth, title, align, city, traits, quote, pub, hid) =>
    (BW.CHARS[id] = { name: null, crowd: crowd, worth: worth, debt: 0, title: title, align: align, city: city, traits: traits, quote: quote, public: pub, hidden: hid, small: 1 });
  mid('leo', 5, 1.4e4, 'Hustling dropshipper', 'greedy', 'calder', ['Copies winners', 'Fake countdown timers', 'Lives on credit cards'],
    'If it sells for them, it sells for me. Cheaper.',
    'Leo delivers parcels by day and runs three online stores by night. He finds whatever product is trending, copies the advert, and sells it a dollar cheaper. Some months he makes more than his driver salary. Most months he does not.',
    'His stores run on three maxed-out credit cards. He will copy your best product the week it starts selling.');
  mid('tony', 40, 1e5, 'Restaurant owner', 'mixed', 'arden', ['Proud', 'Cuts corners', 'Always one bad month from closing'],
    'Everybody loves my food. The landlord loves my rent more.',
    'Tony runs a 40-seat Italian place in Brooklyn that his father opened. The reviews are great and the margins are terrible: food, staff and rent eat almost everything.',
    'He pays some staff in cash and borrows from suppliers by paying late. One bad month and the dominoes fall.');
  mid('imani', 31, 8.5e4, 'Local shop owner, your first rival', 'mixed', 'maple', ['Hard-working', 'Knows every customer', 'Will undercut you'],
    'Big brands come and go. My customers know my name.',
    'Imani runs Imani\'s Corner, a gift and home shop in Boise with a small online store. She built it with no loans and no investors. When you start selling in her town, she notices.',
    'She is honest with customers and ruthless with rivals. If your product sells, she will ask your supplier for the same thing.');
  mid('jada', 8, 1.2e6, 'Influencer, 2.1 million followers', 'greedy', 'calder', ['Charming', 'Sells to the highest bidder', 'Never admits a mistake'],
    'I only promote things I truly love. This week I love you.',
    'Jada went viral at nineteen with honest product reviews. Today brands pay her up to $40,000 a post. Her followers trust her completely.',
    'She stopped testing products years ago. She promotes whatever pays, including penny stocks and coins that her friends are about to dump.');
  mid('kwame', 1, 1e6, 'Fabric and textile importer', 'mixed', 'bright', ['Patient', 'Master negotiator', 'Plays both sides'],
    'In trade, the one who needs the deal less sets the price.',
    'Kwame started selling fabric from the trunk of his car in Memphis. He now imports container loads from mills in Asia and Africa and supplies hundreds of small brands.',
    'He tells every buyer that another buyer wants the same stock, and sometimes that is even true.');
  mid('lin', 23, 1.5e7, 'Factory owner', 'mixed', 'Guangdong', ['Fast', 'Cheap', 'Quality fades quietly'],
    'You want cheaper? I can make it cheaper.',
    'Lin owns a 600-worker factory that makes home goods for American brands. Her first samples are always excellent and her prices are hard to beat.',
    'After the first order she swaps in cheaper materials unless the buyer checks every batch. Many brands only find out from their refund rates.');
  mid('dan', 26, 4e5, 'Real estate agent', 'greedy', 'gold', ['Friendly', 'Commission first', 'Says what you want to hear'],
    'This one will not last the weekend.',
    'Dan has sold more homes in Phoenix than any agent in his office for three years running. He is fast, friendly and always available.',
    'He is paid when the deal closes, not when it works out for you. He has a habit of not mentioning foundation cracks.');
  mid('paul', 46, 3e6, 'Stock broker', 'villain', 'arden', ['Smooth talker', 'Hot tips', 'Paid per trade'],
    'This is a once in a decade opportunity. Today only.',
    'Paul runs a small brokerage on Wall Street that calls investors with hot tips. Some of his clients made money in the last bubble and still swear by him.',
    'He earns on every trade, win or lose, so he wants you trading all the time. He is paid in secret to push certain tiny stocks.');
  mid('victor', 54, 4e7, 'Venture capital investor', 'mixed', 'solara', ['Sharp', 'Reads every clause', 'Founder friendly in public'],
    'I invest in people. And in liquidation preferences.',
    'Victor runs Adeyemi Ventures in San Francisco. He has backed two companies that became household names and dozens that disappeared.',
    'His term sheets give him his money back first in any sale, and a board seat that lets him replace the founder.');
  mid('nathan', 47, 2.5e5, 'Financial journalist', 'mixed', 'arden', ['Ambitious', 'Hungry for scoops', 'Easily used'],
    'I just report what my sources tell me.',
    'Nathan writes the most-read markets column in the country. A single story from him can move a stock ten percent.',
    'His best sources are people with a reason to leak. Volcania is one of them.');
  mid('grant', 3, 9e5, 'Loan officer, First Liberty Bank', 'mixed', 'maple', ['Careful', 'Polite', 'Paid bonuses for add-ons'],
    'I lend on what you own, not on what you dream.',
    'Grant has approved loans at First Liberty for twenty years. He has seen every kind of business plan and believes almost none of them.',
    'He earns a bonus for every loan insurance policy he sells, so he always suggests one.');
  mid('beatrice', 45, 6e5, 'Community lender, Summit Credit Union', 'good', 'ridge', ['Honest', 'Strict', 'Remembers who repaid'],
    'Pay on time once, and my door stays open.',
    'Beatrice runs the business desk at Summit Credit Union. She lends small amounts to people the big banks ignore and checks on every one of them.',
    '');
  mid('walter', 16, 8e6, 'Retired investor and angel', 'mixed', 'ridge', ['Patient money', 'Old school', 'Wants control'],
    'I will give you money. I will also give you my opinion. Daily.',
    'Walter sold his family\'s hardware chain in 2008 and now invests in small local businesses. He is patient and pays fair prices.',
    'Every deal he signs gives him a veto over spending. Founders call it fair until they want to grow.');
  mid('ravi', 32, 2.5e6, 'Motel owner and bargain buyer', 'mixed', 'ashton', ['Frugal', 'Hard bargainer', 'Buys from the desperate'],
    'The best time to buy is when the seller needs to sell.',
    'Ravi bought a broken motel in Austin with his savings and fixed it with his own hands. He now owns six, plus a row of rentals.',
    'He waits for owners in trouble and offers fast cash far below value. Many accept.');

  /* 63 ordinary people, in portrait order (assets/crowd/p01..p63). Name|role */
  BW.CROWD = ('Kwame Mensah|Fabric importer;Mia Tanaka|Analyst;Grant Whitfield|Bank loan officer;Amira Haddad|Customer;Leo Santos|Delivery driver;' +
    'Edna Morrow|Landlady;Harjit Singh|Contractor;Jada Brooks|Influencer;Kenji Watanabe|Supplier;Tasha Greene|Customer;' +
    'Ryan Cho|Web developer;Sofia Marino|Graphic designer;Clara Byrne|Brand consultant;Marcus Hill|Warehouse manager;Toby Nguyen|Student customer;' +
    'Walter Price|Retired investor;Priya Nair|Accountant;Dre Walker|Musician tenant;Margaret Ellis|Property inspector;Yuna Park|Social media manager;' +
    'Jake Turner|Plumber;Rosa Delgado|Customer service lead;Lin Wei|Factory owner;Ethan Ross|Junior copywriter;Ngozi Okafor|Nurse tenant;' +
    'Dan Keller|Real estate agent;Bianca Lopez|Teacher customer;Frank Doyle|Handyman;Hannah Weiss|Lawyer;Kai Yamada|Freelance photographer;' +
    'Imani Carter|Small shop owner;Ravi Patel|Motel owner;Winona Begay|Jewelry maker;Owen Fisher|Data analyst;Ruth Collins|Bank teller;' +
    'Sora Kim|College student;Malik Johnson|Mechanic tenant;Chloe Adams|Intern;George Novak|Old shopkeeper;Tony Russo|Restaurant owner;' +
    'Isabel Cruz|Wedding planner;Jun Li|Software engineer;Earl Higgins|Farmer;Grace Lam|Tax advisor;Beatrice Owusu|Community lender;' +
    'Paul Becker|Stock broker;Nathan Gray|Financial journalist;Elena Petrova|Economist;Sam Rivera|Courier;Lucy Hart|Bookkeeper;' +
    'Henry Walsh|Building inspector;Diego Ramos|Painter;Keisha Moore|Customer;Victor Adeyemi|Venture investor;Aaliyah Grant|Hair salon owner;' +
    'June Harper|Retired teacher;Adam Price|Sales rep;Noah Bennett|Barista;Lily Evans|Student tenant;Arthur Stone|Old money investor;' +
    'Nina Alvarez|Florist;Jamal Reed|Gym owner;Zara Mbeki|TV host').split(';').map((s, i) => { const p = s.split('|'); return { name: p[0], role: p[1], img: 'assets/crowd/p' + String(i + 1).padStart(2, '0') + '.webp' }; });

  for (const k in BW.CHARS) { const c = BW.CHARS[k]; if (c.crowd && !c.name) c.name = BW.CROWD[c.crowd - 1].name; if (c.crowd) BW.CROWD[c.crowd - 1].char = k; }
  BW.charImg =(id, mood) => 'assets/chars/' + id + '/' + (BW.MOODS.indexOf(mood) < 0 ? 'ambitious' : mood) + '.webp';
})(window.BW);
