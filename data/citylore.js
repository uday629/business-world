/* Business World - city history (real, kept to well-known facts), business legacy, and today in the
   game world (fiction). Plus landmarks on the 3D map: click one to open the matching screen. */
(function (BW) {
  'use strict';
  /* Washington, DC: government money lives here */
  const PX = lon => 60 + (lon + 125) * 15.04, PY = lat => 70 + (49.5 - lat) * 19.04;
  BW.CITYDATA.dc = { key: 'dc', name: 'Washington, DC', lon: -77.04, lat: 38.9, pop: 6.3, boss: ['Ruth Collins', 'Treasury veteran, government banking'], ind: ['Federal government', 'Contractors', 'Lobbying', 'Consulting'], mkt: { type: 'Government contracts', size: 4, comp: 3, growth: 1.3 }, land: 330, rent: 55, wage: 122, noTax: false, act: 'Banks and taxes', story: 'The capital. Laws, taxes and government money start here, and an army of contractors and lobbyists lives on them.' };
  BW.CITIES.dc = { name: 'Washington, DC', x: PX(-77.04), y: PY(38.9), act: 'Banks and taxes', story: BW.CITYDATA.dc.story };

  /* [history, legacy, today] */
  BW.CITYLORE = {
    maple: ['Boise began as Fort Boise, a military post founded in 1863 near the Oregon Trail, and became the capital of Idaho Territory in 1866. For a century it was a quiet farming and government town.', 'Its legacy is independence: businesses here grew without big-city money, relying on loyal local customers and low costs.', 'In Business World, Boise is where you start with $0. Imani Carter runs the most loved shop in town, and she notices every newcomer.'],
    calder: ['Los Angeles grew from a small Spanish settlement founded in 1781 into a giant city. Film studios moved to Hollywood in the 1910s for the sunshine and space, and its port grew into the busiest container port in the country.', 'Its legacy is attention: films, music, fashion and now social media. It sells dreams to the whole world.', 'Bluu Pary\'s studio sets the trends, KimLine\'s ships fill the port, and every product here competes for the same expensive eyeballs.'],
    bright: ['Memphis sits on a bluff above the Mississippi and was a centre of the cotton trade in the 1800s. Its Beale Street became famous for the blues. In 1973 a small air-freight company began overnight operations here, and the airport became one of the busiest cargo airports in the world.', 'Its legacy is logistics: moving things cheaply, quickly and at enormous scale.', 'CheapZilla rules its warehouses. Freight jobs are plentiful, margins are thin, and price is king.'],
    solara: ['San Francisco exploded during the Gold Rush of 1849. In the twentieth century the valley to its south filled with computer chip and software companies, and the region became the world\'s technology capital.', 'Its legacy is the startup: a small team, borrowed money and a big idea that might change the world or vanish.', 'Venture investors like Victor Adeyemi hunt for the next giant here, and rents are among the highest in the game.'],
    ridge: ['Indianapolis was planned as Indiana\'s capital in the 1820s and became a railway and manufacturing hub. The first Indianapolis 500 race was held in 1911.', 'Its legacy is steadiness: logistics, insurance and medicine, with few booms and few busts.', 'Walter Price backs local businesses here, and landlords enjoy rents that rarely surprise anyone.'],
    ashton: ['Austin became the capital of Texas in 1839, and the University of Texas opened there in 1883. In recent decades chip makers, software firms and new factories turned it into one of the fastest-growing cities in the country.', 'Its legacy is youth and reinvention: students, musicians and engineers in one city.', 'Emon Musk\'s Voltra Motors and Skyward Rockets are based here. Growth is fast, housing is tight and change never stops.'],
    gold: ['Phoenix grew from a farming settlement in the late 1800s. After the Second World War, air conditioning and cheap land turned it into one of America\'s fastest-growing cities, and it was among the hardest-hit in the 2008 housing crash.', 'Its legacy is the boom and bust of real estate.', 'Robert Saki owns thousands of homes here with borrowed money. Prices are rising again, and so are the loans.'],
    arden: ['New York became the country\'s great port after the Erie Canal opened in 1825 and connected it to the Great Lakes. Its stock exchange traces its roots to the Buttonwood Agreement signed by brokers in 1792.', 'Its legacy is money: banking, trading, insurance and media for the whole country.', 'Wall Street never sleeps. Rocket Faller\'s tower watches over it, Paul Becker\'s phones never stop, and the stock exchange decides prices for every listed company in the game.'],
    windy: ['Chicago grew as a rail and shipping hub on Lake Michigan. The Chicago Board of Trade was founded in 1848 to trade grain, and the city rebuilt quickly after the Great Fire of 1871.', 'Its legacy is trading risk: futures, commodities and banking, plus a long tradition of advertising agencies.', 'Halvania Trust\'s glossy branches are everywhere, and agencies fight for every client.'],
    palm: ['Miami was incorporated in 1896, the year a railroad reached it. Tourism, real estate booms and trade with Latin America shaped its growth.', 'Its legacy is new money and fast deals, sometimes too fast.', 'Volcania Capital and Magma Media are headquartered here. Money arrives quickly, and so do traps.'],
    motor: ['Detroit became the capital of the car industry in the early 1900s. Henry Ford introduced the moving assembly line in 1913, transforming manufacturing everywhere. After decades of decline, the city filed for bankruptcy in 2013, the largest municipal bankruptcy in US history, and has been rebuilding since.', 'Its legacy is manufacturing, and the lesson of an industry that stopped adapting.', 'Faller Industries dominates steel nearby. Small parts makers survive on cost per unit and quality.'],
    oil: ['Texas oil fever began with the Spindletop gusher near Beaumont in 1901. Houston, with its ship channel opened in 1914, became the centre of the oil and petrochemical industry.', 'Its legacy is energy: enormous fortunes, enormous busts and companies that learned to keep reserves.', 'Faller Petroleum\'s refineries line the ship channel. When oil prices move, the whole city feels it.'],
    rain: ['Seattle boomed as the supply port for the Klondike gold rush in 1897. An aircraft company founded here in 1916 grew into a giant, and later coffee, cloud computing and online retail companies followed.', 'Its legacy is ambitious companies that began as small bets.', 'Ban Illum\'s Illumsoft runs the cloud from here. Investors reward growth and punish anyone who slows down.'],
    denver: ['Denver was founded in 1858 during the Pike\'s Peak gold rush. Mining, railways and later aerospace and outdoor industries built its economy.', 'Its legacy is resources: gold, silver and the people who supply the miners.', 'Golder\'s vaults lie under its streets, full of gold owned by people who trust nothing else.'],
    omaha: ['Omaha grew on the Missouri River and was the eastern starting point of the Union Pacific railroad, which began building the first transcontinental line in the 1860s. Insurance, food processing and railways became its backbone.', 'Its legacy is quiet, patient business.', 'Waffel Ban runs Berkline Holdings from a modest office here, and his annual meeting fills the city with investors once a year.'],
    atlanta: ['Atlanta grew as a railway junction and was largely burned during the Civil War in 1864, then rebuilt. Coca-Cola was invented here in 1886, and its airport became one of the busiest in the world.', 'Its legacy is rebuilding and connecting: transport, media and a thriving Black business community.', 'Aaliyah Grant\'s salon empire and a fast-growing creative scene make it a key market for any brand in the South.'],
    dallas: ['Dallas was founded in 1841 and grew on cotton, railways and later oil. In 1958 an engineer at a Dallas electronics company built the first integrated circuit, a foundation of modern computing.', 'Its legacy is business ambition: corporate headquarters, franchises and deals.', 'Companies move here for space and no state income tax. Jamal Reed builds franchise empires in its suburbs, and the city\'s business exchange is where companies are bought and sold.'],
    boston: ['Boston is one of America\'s oldest cities, and Harvard was founded nearby in 1636. Universities and hospitals made it a centre of medicine, science and later biotechnology.', 'Its legacy is knowledge: ideas that become companies.', 'Biotech investors like Elena Petrova fund research here. Customers are educated and check every claim.'],
    nashville: ['Nashville became Tennessee\'s capital and a publishing centre. The Grand Ole Opry radio show began in 1925 and made it Music City.', 'Its legacy is music, hospitality and healthcare companies.', 'Tourists pour in, restaurants and venues boom, and competition grows every year.'],
    minne: ['Minneapolis grew around waterfalls on the Mississippi that powered flour mills. By the late 1800s it was the flour-milling capital of the country.', 'Its legacy is big, steady companies in retail, food and medical devices.', 'Customers are loyal to brands that treat them fairly. Grace Lam advises half the retailers in town on tax.'],
    reno: ['Reno grew as a railway town and called itself "The Biggest Little City in the World". Nevada legalised casino gambling in 1931, and Reno became a gaming centre. In recent years battery factories and warehouses have moved to the region.', 'Its legacy is reinvention and risk-taking.', 'Battery suppliers boom here, and so do small mining companies with exciting stories, including Zentrix Mining.'],
    pitts: ['Pittsburgh became the steel capital of the world in the late 1800s. Andrew Carnegie\'s steel company was merged into U.S. Steel in 1901, then the largest company in the world.', 'Its legacy is industry, and a successful reinvention into robotics, universities and hospitals after the steel mills declined.', 'Faller Industries still runs its oldest mills here, beside robotics labs that might replace them.'],
    nola: ['New Orleans was founded by the French in 1718 and became part of the United States through the Louisiana Purchase of 1803. Its port at the mouth of the Mississippi carried the country\'s trade.', 'Its legacy is trade, food, music and resilience after many storms.', 'Hospitality businesses make most of their money in a few seasons. Nina Alvarez runs festivals that fill the city.'],
    desmo: ['Des Moines grew in the heart of Iowa\'s farmland and became one of the country\'s major insurance centres.', 'Its legacy is agriculture: farmers who sell the same crops as their neighbours at the market\'s price.', 'Earl Higgins trades grain here. Prices are set by world markets, not by brands.'],
    vegas: ['Las Vegas was founded as a railroad town in 1905. The nearby Hoover Dam was built in the 1930s, the same decade Nevada legalised gambling, and the city grew into a world capital of casinos and conventions.', 'Its legacy is the business of experience, pricing and human psychology.', 'Isabel Cruz\'s events empire books weddings by the thousand. Everything here is designed to make visitors spend.'],
    dc: ['Washington was chosen as the national capital in 1790 and planned as a federal city. Government agencies, embassies and the businesses that serve them grew around the Capitol.', 'Its legacy is rules: laws, regulations, taxes and the money government spends.', 'In Business World, government banks and the tax office are here. Cheap government loans exist, for registered companies that keep their taxes in order.']
  };

  /* Landmarks: [city, label, icon, kind, action] action: [view, arg] */
  BW.PLACES = [
    ['arden', 'Stock Exchange', 'stats_growth', 'Exchange', ['market']],
    ['arden', 'Faller Tower', 'office_building', 'HQ', ['bugle', { type: 'char', id: 'rocket_faller' }]],
    ['arden', 'Faller Estates', 'golden_key', 'HQ', ['bugle', { type: 'co', id: 'FEST' }]],
    ['dc', 'US Federal Savings Bank', 'safe', 'Bank', ['bank']],
    ['dc', 'National Development Bank', 'piggy_bank', 'Bank', ['bank']],
    ['dc', 'Tax Office', 'justice_scales', 'Government', ['bank']],
    ['windy', 'Halvania Trust', 'piggy_bank_brown', 'Bank', ['bank']],
    ['windy', 'Commodity Exchange', 'analytics_report', 'Exchange', ['bugle', { type: 'market' }]],
    ['maple', 'First Liberty Bank', 'safe', 'Bank', ['bank']],
    ['ridge', 'Summit Credit Union', 'piggy_bank', 'Bank', ['bank']],
    ['solara', 'Pacific Commerce Bank', 'safe', 'Bank', ['bank']],
    ['solara', 'Glint Ads', 'megaphone', 'HQ', ['bugle', { type: 'co', id: 'GLNT' }]],
    ['calder', 'Trade Center', 'shopping_cart', 'Market', ['bugle', { type: 'markets' }]],
    ['calder', 'Port of LA / KimLine', 'cargo_truck', 'Trade', ['bugle', { type: 'co', id: 'KIML' }]],
    ['calder', 'Pary Pictures', 'billboard', 'HQ', ['bugle', { type: 'co', id: 'PARY' }]],
    ['bright', 'CheapZilla HQ', 'store', 'HQ', ['bugle', { type: 'co', id: 'CZLA' }]],
    ['bright', 'Freight Hub', 'delivery_truck', 'Trade', ['bugle', { type: 'shop', id: 'bulk' }]],
    ['omaha', 'Berkline Holdings', 'trophy', 'HQ', ['bugle', { type: 'co', id: 'BRKL' }]],
    ['denver', 'Golder Vaults', 'gold_bars', 'HQ', ['bugle', { type: 'co', id: 'GLDR' }]],
    ['rain', 'Illumsoft', 'gears', 'HQ', ['bugle', { type: 'co', id: 'ILSM' }]],
    ['oil', 'Faller Petroleum', 'factory', 'HQ', ['bugle', { type: 'co', id: 'FPET' }]],
    ['motor', 'Faller Industries', 'factory', 'HQ', ['bugle', { type: 'co', id: 'FIND' }]],
    ['palm', 'Volcania Capital', 'contract', 'HQ', ['bugle', { type: 'co', id: 'VOLC' }]],
    ['palm', 'Magma Media', 'megaphone', 'HQ', ['bugle', { type: 'co', id: 'MGMA' }]],
    ['gold', 'Saki Realty', 'golden_key', 'HQ', ['bugle', { type: 'co', id: 'SAKI' }]],
    ['ashton', 'Voltra Motors', 'growth_chart', 'HQ', ['bugle', { type: 'co', id: 'VLTR' }]],
    ['dallas', 'Business Exchange', 'handshake', 'Deals', ['company']],
    ['atlanta', 'News Network', 'megaphone', 'Media', ['bugle', { type: 'news' }]],
    ['boston', 'University Library', 'signed_contract', 'Learning', ['wiki']],
    ['vegas', 'Convention Center', 'promo_megaphone', 'Social', ['feed']],
    ['reno', 'Zentrix Mining', 'question_gold', 'HQ', ['bugle', { type: 'co', id: 'ZNTX' }]],
    ['nola', 'Gulf Port', 'cargo_truck', 'Trade', ['bugle', { type: 'shop', id: 'pac' }]]
  ];
})(window.BW);
