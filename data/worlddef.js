/* Business World - definitions for the shared World (cities, places, people).
   Everything here is GAME data (invented numbers and names), not real-world figures.
   The generator that uses it is js/world.js. City tier index: 0 small, 1 mid-size, 2 large, 3 megacity. */
(function (BW) {
  'use strict';
  const L = s => s.split(',');

  BW.WORLDDEF = {
    /* Place kinds.
       n: [min, max] count per city tier. fl: [min, max] floors per tier (max = tallest allowed build).
       cost: GAME build cost of one floor at land index 1. rent: GAME monthly rent of one floor at rent index 1.
       cap: people one floor holds. unlock: level that must be passed before the player may build or buy this kind
       (0 = from the start, -1 = never). sector: which city demand it follows. grp: who tends to own it. */
    KINDS: {
      shop: { label: 'Shop', role: 'Shopkeeper', grp: 'biz', sector: 'retail', n: [[3, 4], [4, 5], [5, 7], [6, 8]], fl: [[1, 1], [1, 1], [1, 1], [1, 1]], cost: 60000, rent: 450, cap: 6, unlock: 1 },
      market: { label: 'Market', role: 'Market trader', grp: 'biz', sector: 'retail', n: [[0, 1], [1, 1], [1, 2], [2, 3]], fl: [[1, 1], [1, 1], [1, 2], [1, 2]], cost: 180000, rent: 1350, cap: 30, unlock: 4 },
      agency: { label: 'Agency', role: 'Agency owner', grp: 'biz', sector: 'service', n: [[0, 1], [0, 1], [0, 2], [1, 3]], fl: [[1, 1], [1, 2], [1, 3], [1, 4]], cost: 120000, rent: 900, cap: 12, unlock: 5 },
      company: { label: 'Company', role: 'Company director', grp: 'biz', sector: 'service', n: [[1, 1], [1, 2], [2, 3], [3, 5]], fl: [[1, 3], [1, 6], [2, 12], [3, 30]], cost: 250000, rent: 1900, cap: 25, unlock: 14 },
      factory: { label: 'Factory', role: 'Factory owner', grp: 'biz', sector: 'industry', n: [[0, 1], [1, 2], [1, 3], [2, 3]], fl: [[1, 1], [1, 2], [1, 2], [1, 3]], cost: 600000, rent: 4500, cap: 60, unlock: 8 },
      house: { label: 'House', role: 'Landlord', grp: 'land', sector: 'housing', n: [[2, 3], [3, 4], [3, 5], [4, 6]], fl: [[1, 2], [1, 3], [1, 3], [1, 3]], cost: 90000, rent: 650, cap: 4, unlock: 11 },
      land: { label: 'Land', role: 'Landowner', grp: 'land', sector: 'housing', n: [[2, 3], [2, 4], [3, 4], [3, 5]], fl: [[0, 0], [0, 0], [0, 0], [0, 0]], cost: 40000, rent: 120, cap: 0, unlock: 11 },
      farm: { label: 'Farm', role: 'Farmer', grp: 'land', sector: 'farm', n: [[2, 3], [1, 3], [1, 2], [0, 1]], fl: [[1, 1], [1, 1], [1, 1], [1, 1]], cost: 150000, rent: 700, cap: 8, unlock: 11 },
      police: { label: 'Police station', role: 'Police officer', grp: 'gov', sector: null, n: [[1, 1], [1, 1], [1, 1], [1, 1]], fl: [[1, 1], [1, 2], [2, 3], [3, 4]], cost: 0, rent: 0, cap: 20, unlock: -1 },
      bank: { label: 'Bank', role: 'Banker', grp: 'gov', sector: null, n: [[0, 0], [0, 0], [0, 0], [0, 0]], fl: [[1, 3], [1, 3], [1, 3], [1, 3]], cost: 0, rent: 0, cap: 40, unlock: -1 },
      court: { label: 'Court', role: 'Judge', grp: 'gov', sector: null, n: [[0, 0], [0, 0], [0, 0], [0, 0]], fl: [[1, 3], [1, 3], [1, 3], [1, 3]], cost: 0, rent: 0, cap: 60, unlock: -1 },
      gov: { label: 'Government hall', role: 'Official', grp: 'gov', sector: null, n: [[0, 0], [0, 0], [0, 0], [0, 0]], fl: [[1, 4], [1, 4], [1, 4], [1, 4]], cost: 0, rent: 0, cap: 100, unlock: -1 },
      tax: { label: 'Tax office', role: 'Tax officer', grp: 'gov', sector: null, n: [[0, 0], [0, 0], [0, 0], [0, 0]], fl: [[1, 4], [1, 4], [1, 4], [1, 4]], cost: 0, rent: 0, cap: 50, unlock: -1 },
      media: { label: 'News media', role: 'Reporter', grp: 'gov', sector: null, n: [[0, 0], [0, 0], [0, 0], [0, 0]], fl: [[1, 9], [1, 9], [1, 9], [1, 9]], cost: 0, rent: 0, cap: 40, unlock: -1 },
      exchange: { label: 'Exchange', role: 'Exchange official', grp: 'gov', sector: null, n: [[0, 0], [0, 0], [0, 0], [0, 0]], fl: [[1, 4], [1, 4], [1, 4], [1, 4]], cost: 0, rent: 0, cap: 80, unlock: -1 },
      law: { label: 'Law office', role: 'Attorney', grp: 'gov', sector: null, n: [[0, 0], [0, 0], [0, 0], [0, 0]], fl: [[1, 3], [1, 3], [1, 3], [1, 3]], cost: 0, rent: 0, cap: 12, unlock: -1 }
    },
    /* generation order: also the order places are numbered in a city */
    /* institutions (fixed places, one person inside, own building design). ref = person in data/power.js, bank = id in js/bank.js, ch = news channel */
    INST: [
      { id: 'bank:liberty', city: 'maple', kind: 'bank', name: 'First Liberty Bank', sign: 'Old, careful money', bank: 'liberty', accent: '#5aa9ff', floors: 2 },
      { id: 'bank:summit', city: 'ridge', kind: 'bank', name: 'Summit Credit Union', sign: 'Owned by its members', bank: 'summit', accent: '#2fd08a', floors: 2 },
      { id: 'bank:fed', city: 'dc', kind: 'bank', name: 'US Federal Savings Bank', sign: 'Backed by the government', bank: 'fed', accent: '#3b6fb0', floors: 3 },
      { id: 'bank:ndb', city: 'dc', kind: 'bank', name: 'National Development Bank', sign: 'Loans for builders', bank: 'ndb', accent: '#2f8f6a', floors: 3 },
      { id: 'bank:pacific', city: 'solara', kind: 'bank', name: 'Pacific Commerce Bank', sign: 'Business banking', bank: 'pacific', accent: '#8b5cf6', floors: 3 },
      { id: 'bank:redwood', city: 'windy', kind: 'bank', name: 'Halvania Trust', sign: 'The highest rates in the country', bank: 'redwood', accent: '#fb7185', floors: 2 },
      { id: 'court:dc', city: 'dc', kind: 'court', name: 'District Court', sign: 'Justice under law', ref: 'judge', floors: 3 },
      { id: 'court:arden', city: 'arden', kind: 'court', name: 'Manhattan Court House', sign: 'Facts decide', role: 'Court clerk', floors: 3 },
      { id: 'gov:dc', city: 'dc', kind: 'gov', name: 'Government Hall', sign: 'Laws, taxes, grants', ref: 'politician_01', floors: 3 },
      { id: 'tax:dc', city: 'dc', kind: 'tax', name: 'Tax Office', sign: 'File on time', role: 'Tax officer', floors: 3 },
      { id: 'media:gnn', city: 'atlanta', kind: 'media', name: 'GNN Global News', sign: 'The world in one hour', ch: 'gnn', accent: '#1d3f7a', floors: 8 },
      { id: 'media:metro24', city: 'arden', kind: 'media', name: 'Metro 24 News', sign: 'City first. All day.', ch: 'metro24', accent: '#c8202a', floors: 7 },
      { id: 'media:apex', city: 'calder', kind: 'media', name: 'Apex News', sign: 'Where money listens', ch: 'apex', accent: '#b8892b', floors: 7 },
      { id: 'exchange:stock', city: 'arden', kind: 'exchange', name: 'Stock Exchange', sign: 'Wall Street', role: 'Exchange official', floors: 3 },
      { id: 'exchange:commodity', city: 'windy', kind: 'exchange', name: 'Commodity Exchange', sign: 'Grain, oil, metals', role: 'Exchange official', floors: 3 },
      { id: 'law:1', city: 'arden', kind: 'law', name: 'Cole Attorneys', sign: 'Attorney at law', ref: 'lawyer_01', floors: 2 },
      { id: 'law:2', city: 'windy', kind: 'law', name: 'Pike Business and Tax Law', sign: 'Contracts and tax', ref: 'lawyer_02', floors: 2 },
      { id: 'law:3', city: 'dc', kind: 'law', name: 'Grant Litigation', sign: 'We argue in court', ref: 'lawyer_03', floors: 2 },
      { id: 'police:1', city: 'arden', kind: 'police', name: 'Business Crimes Unit', sign: 'POLICE HQ', ref: 'police_01', floors: 3 },
      { id: 'police:2', city: 'windy', kind: 'police', name: 'Financial Investigations', sign: 'POLICE HQ', ref: 'police_02', floors: 3 },
      { id: 'police:3', city: 'dc', kind: 'police', name: 'Licensing and Inspection', sign: 'POLICE HQ', ref: 'police_03', floors: 3 }
    ],
    ORDER: ['police', 'shop', 'market', 'agency', 'company', 'factory', 'house', 'land', 'farm'],
    /* what the player may put on empty land */
    BUILDABLE: ['house', 'shop', 'company', 'agency', 'factory', 'market', 'farm'],
    SECTORS: ['retail', 'service', 'industry', 'housing', 'farm'],

    /* one general building formula, reused everywhere (GAME):
       cost = kind.cost x floors^costPow x landIndex;  capacity = kind.cap x floors;
       rent = kind.rent x floors x rentIndex x demand;  value = cost x city price index. */
    FORMULA: { costPow: 1.35, landRef: 100, rentRef: 30, askMin: .92, askMax: 1.28 },

    /* people per city tier [min, max], and how many of them own nothing (staff, customers, brokers) */
    PEOPLE: [[6, 10], [10, 16], [15, 24], [22, 30]],
    EXTRA_SHARE: .25,
    EXTRA_ROLES: ['Customer', 'Shop assistant', 'Property broker', 'Delivery driver', 'Wholesale agent', 'Job seeker', 'Street vendor', 'Bookkeeper'],
    /* hidden type odds: about half of everyone cheats or betrays */
    TYPES: [['honest', .5], ['cheat', .3], ['betray', .2]],

    /* travel (GAME): fare = base + perMile x miles, time = wait + miles / mph. One map unit is about 3.6 miles. */
    MILES_PER_UNIT: 3.6,
    TRAVEL: {
      bus: { label: 'Bus', base: 8, perMile: .09, mph: 45, wait: 1 },
      car: { label: 'Car', base: 20, perMile: .2, mph: 60, wait: 0 },
      plane: { label: 'Plane', base: 95, perMile: .3, mph: 480, wait: 3 }
    },

    /* how long things stay (game hours) and how many are kept in the save */
    LIMITS: { cards: 150, marks: 60, events: 60, memory: 8, markHours: 72 },

    FIRST: L('Abel,Ada,Aiko,Alba,Amara,Anders,Anika,Ansel,Arlo,Asha,Basil,Bea,Boris,Bruno,Cal,Carmen,Cleo,Cyrus,Dalia,Dario,Delia,Dmitri,Edith,Elan,Emre,Enzo,Etta,Fatima,Finn,Flora,Gael,Greta,Hamid,Hattie,Hector,Imran,Irene,Isaac,Jada,Jonas,Juno,Kai,Karim,Keiko,Lena,Leon,Lionel,Lucia,Mabel,Malik,Marco,Mina,Moses,Nell,Nico,Nora,Odette,Olin,Otis,Paloma,Pavel,Petra,Rafael,Reza,Rosa,Rufus,Sami,Selim,Sonia,Stellan,Tamar,Theo,Tobias,Una,Vance,Viola,Wanda,Wes,Yusuf,Zora'),
    LAST: L('Acosta,Albright,Amato,Barros,Becker,Blackwood,Brandt,Castellan,Cho,Clement,Corbin,Dalton,Demir,Dorsey,Eastman,Egan,Farrow,Fontaine,Garland,Gupta,Hale,Hartley,Hossain,Iverson,Jaramillo,Keller,Khalil,Kowalski,Lachance,Lindqvist,Lowell,Marsh,Mbeki,Mercer,Moreau,Nakamura,Novak,Oduya,Ortega,Pascal,Petrov,Pike,Quintero,Radley,Rasool,Renner,Sato,Sheridan,Sorensen,Strand,Tanaka,Teague,Toledo,Ueda,Varga,Vickers,Waller,Watanabe,Weiss,Yoon,Zamora,Zeller'),

    /* shop types: name, sign line, goods on the shelf */
    SHOPS: [
      ['Grocery', 'Fresh every morning', ['Rice', 'Cooking oil', 'Eggs', 'Canned food', 'Snacks']],
      ['Electronics', 'Phones, parts and repairs', ['Phone cases', 'Chargers', 'Earbuds', 'Power banks', 'Cables']],
      ['Clothing', 'New styles every week', ['T-shirts', 'Jeans', 'Jackets', 'Caps', 'Socks']],
      ['Hardware', 'Tools for every job', ['Hand tools', 'Paint', 'Nails and screws', 'Light bulbs', 'Garden hose']],
      ['Bakery', 'Baked before sunrise', ['Bread', 'Pastries', 'Cakes', 'Cookies', 'Coffee']],
      ['Pharmacy', 'Care you can count on', ['Vitamins', 'First aid', 'Skin care', 'Baby care', 'Soap']],
      ['Bookshop', 'Read more, pay less', ['Books', 'Notebooks', 'Pens', 'Greeting cards', 'Magazines']],
      ['Furniture', 'Built to last', ['Chairs', 'Desks', 'Shelves', 'Lamps', 'Mattresses']],
      ['Sports', 'Gear up', ['Sneakers', 'Yoga mats', 'Water bottles', 'Dumbbells', 'Backpacks']],
      ['Toys', 'Fun for every age', ['Board games', 'Puzzles', 'Soft toys', 'Building blocks', 'Kites']],
      ['Home goods', 'Everything for the house', ['Candles', 'Kitchenware', 'Towels', 'Storage boxes', 'Curtains']],
      ['Pet supplies', 'Happy pets, happy home', ['Pet food', 'Leashes', 'Pet beds', 'Toys for pets', 'Grooming kits']]
    ],
    MARKETS: [['Wholesale Market', 'Buy by the box'], ['Farmers Market', 'Straight from the farm'], ['Flea Market', 'Bargains every weekend'], ['Trade Center', 'Open to traders']],
    AGENCIES: [['Marketing', 'We grow your sales'], ['Advertising', 'Seen by the right people'], ['Media', 'Your story, told well']],
    COMPANIES: ['Holdings', 'Group', 'Partners', 'Logistics', 'Systems', 'Trading Co', 'Services', 'Supply', 'Consulting', 'Ventures'],
    FACTORIES: [['Packaging Works', 'Boxes and cartons'], ['Textile Mill', 'Fabric by the roll'], ['Food Plant', 'Packed and sealed daily'], ['Metal Works', 'Parts cut to order'], ['Plastics Plant', 'Molded parts'], ['Furniture Works', 'Made in this city'], ['Print Works', 'Labels and print runs']],
    FARMS: [['Grain Farm', 'Wheat and corn'], ['Dairy Farm', 'Milk daily'], ['Vegetable Farm', 'Seasonal produce'], ['Orchard', 'Fruit in season'], ['Poultry Farm', 'Eggs and chicken']],
    STREETS: L('Maple Street,Oak Avenue,River Road,Hill Street,Station Road,Park Lane,Mill Road,Cedar Street,Market Street,Lake Drive,Church Street,Pine Avenue'),
    /* what the owner says about selling, by ownership group: [offer, odds] */
    OFFERS: { land: [['sale', .4], ['rent', .35], ['none', .25]], biz: [['sale', .15], ['rent', .15], ['none', .7]], gov: [['none', 1]] },
    /* sign text by what the owner is offering: 'sale', 'rent' or 'none' */
    OFFER_SIGN: { sale: 'FOR SALE', rent: 'FOR RENT', none: 'PRIVATE. NOT FOR SALE' }
  };
})(window.BW);
