/* Business World - the long text on websites: product details, delivery, returns, warranty, privacy, terms and conditions, careers, investors.
   Company sites (Boogle), marketplace shops, and the player's own store. Numbers come from the game state, so a faster delivery or a
   guarantee you offer shows up in the rules your customers read. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, X = BW.sitetext = {};
  const pol = (title, paras, open) => h('details', open ? { class: 'pol', open: 'open' } : { class: 'pol' }, h('summary', { text: title }), paras.map(t => Array.isArray(t) ? h('ul', null, t.map(x => h('li', { text: x }))) : h('p', { text: t })));
  const box = (title, sub, kids) => h('section', { class: 'sx' }, h('div', { class: 'sx-h' }, h('h3', { text: title }), sub ? h('span', { class: 'muted small', text: sub }) : null), kids);
  const LINES = [
    [/oil|gas|fuel|energy|petrol/i, ['Fuels and lubricants', 'Pipeline and storage services', 'Industrial energy supply'], ['Refinery operations', 'Logistics planner', 'Safety engineer', 'Account manager']],
    [/real estate|estate|property|housing|rental/i, ['Office and retail leasing', 'Property management', 'Development and construction'], ['Leasing agent', 'Property manager', 'Site engineer', 'Analyst']],
    [/steel|rail|chemical|industr|manufact|machine|mining|gold|bullion/i, ['Core materials', 'Custom orders for large buyers', 'Technical support and testing'], ['Plant operator', 'Quality inspector', 'Maintenance technician', 'Buyer']],
    [/software|cloud|tech|internet|digital|ai\b|media|ads|advertis/i, ['The core platform', 'Business plans with support', 'Analytics and reporting'], ['Software engineer', 'Customer success manager', 'Data analyst', 'Designer']],
    [/bank|financ|insur|trust|holding|invest/i, ['Business accounts and loans', 'Savings and deposits', 'Insurance and advice'], ['Loan officer', 'Risk analyst', 'Branch manager', 'Compliance officer']],
    [/freight|ship|logist|transport|rail|airline/i, ['Freight and delivery', 'Warehousing', 'Tracking and customer service'], ['Dispatcher', 'Driver', 'Warehouse lead', 'Operations analyst']],
    [/retail|shop|store|brand|consumer|food|coffee/i, ['The main product range', 'Subscriptions and bundles', 'Customer support'], ['Store manager', 'Buyer', 'Customer care agent', 'Marketing specialist']],
    [/car|auto|electric|vehicle/i, ['Vehicles and parts', 'Service and warranty plans', 'Charging and maintenance'], ['Assembly technician', 'Designer', 'Sales advisor', 'Service engineer']]
  ];
  const lineFor = sector => { const r = LINES.find(x => x[0].test(sector || '')); return r || [null, ['Core products', 'Business services', 'Customer support'], ['Operations lead', 'Sales representative', 'Analyst', 'Customer care agent']]; };

  /* ---------- company website ---------- */
  X.company = function (c, o) {
    const [, prods, roles] = lineFor(c.sector), px = o ? F.usd2(o.p) : '', year = 2030;
    return h('div', { class: 'sx-wrap' },
      box('Products and services', c.sector, h('div', { class: 'grid3' }, prods.map((p, i) => h('div', { class: 'think col' }, h('b', { text: p }), h('div', { text: [
        c.name + ' makes this line for businesses and households in ' + c.city + ' and beyond. Prices are published, warranties are written, and every order has a contact person who answers.',
        'Large buyers can ask for a quote with volume discounts. We confirm delivery dates in writing before work starts and we stand behind them.',
        'Support is part of the product. If something does not work, tell us. We keep the record of every request and its answer.'][i % 3] }))))),
      box('About us', 'Headquarters: ' + c.city, [h('p', { text: c.story }), h('p', { text: 'Our goal: ' + c.goal.charAt(0).toLowerCase() + c.goal.slice(1) + ' We publish our results every quarter and we are listed as ' + c.tk + '. We believe a company earns the right to grow by delivering what it promised, on the day it promised.' }),
        h('ul', { class: 'sx-facts' }, ['Sector: ' + c.sector, 'Listed as: ' + c.tk, 'Share price today: ' + px, 'Owner and leadership are named on Boogle', 'We do not pay officials for favors. If anyone asks you to, report it.'].map(t => h('li', { text: t })))]),
      box('Careers', 'We hire all year', [h('p', { text: 'We hire people who like clear numbers and fast feedback. Typical roles:' }), h('ul', { class: 'sx-facts' }, roles.map(r => h('li', { text: r }))),
        h('p', { text: 'How we hire: one application, one phone call, one practical task, one decision within two weeks. We write job descriptions that match the job, pay on time, and put the salary range in the advert. Overtime is paid. Safety training is on the first day.' })]),
      box('Investors', c.tk + ' ' + px, [h('p', { text: 'We report each quarter and publish the numbers in full: sales, costs, profit, cash and debt. Shares can rise and fall, and ' + c.name + ' does not guarantee any return. Past results do not promise future ones.' }), h('p', { text: 'Main risks we list for investors: lower demand, higher costs, a delay in deliveries, a change in law (tax, tariffs or grants), a legal dispute, and a rumor that moves the price before the facts are known.' })]),
      box('Customer policies and terms', 'Please read before you buy', [
        pol('Terms and conditions', [
          ['1. Agreement. By ordering from ' + c.name + ' you agree to these terms. Orders are accepted when we confirm them in writing.', '2. Prices. Prices include the taxes shown at checkout. We may change prices before you order, never after we confirm.', '3. Delivery. We give an estimated date, and tell you in writing if it changes. A late order can be cancelled for a full refund.', '4. Payment. We charge when we dispatch. We never ask you to pay by gift card or by sending money to a person.', '5. Quality. Goods must match the description. If they do not, you are entitled to a repair, a replacement or a refund.', '6. Liability. We are responsible for faults we cause. We are not responsible for losses that come from misuse, or from events outside our control, such as a port closure.', '7. Complaints. Write to us. If we have not answered within 14 days, you may report the matter to the authorities.', '8. Changes. We may update these terms. The version that applied on the day of your order is the one that counts.']
        ], true),
        pol('Returns, refunds and warranty', ['You may return an unused item within 30 days for a full refund of the price you paid. We pay return shipping when the item is faulty.', 'Our standard warranty is 12 months from delivery. It covers faults in materials and workmanship. It does not cover damage from misuse or repair by someone else.', 'We pay refunds within 7 days of receiving the item. If we refuse a refund, we write down the reason, because a refusal without a reason is a complaint waiting to happen.']),
        pol('Delivery and shipping', ['Orders ship from our nearest depot. Standard delivery takes 3 to 7 working days within the country. Large or special orders are scheduled by date and confirmed in writing.', 'We use trackable delivery. If a parcel is damaged on arrival, take a photo and write to us within 7 days.']),
        pol('Privacy', ['We collect only what we need to deliver your order: name, address, contact details and payment confirmation. We do not sell your personal data. You may ask us to show it, correct it or delete it, and we answer within 30 days.', 'We keep order records for the period the law requires, for tax and for warranty claims, and then delete them.']),
        pol('Code of conduct', ['We do not bribe officials. We do not give or accept gifts that could change a decision. We do not make claims we cannot prove. We keep records so anyone can check what we said and what we did.'])]));
  };

  /* ---------- marketplace shop (Boogle shops) ---------- */
  X.shop = function (s) {
    const fee = s.sell ? Math.round(s.sell * 100) + '%' : 'no fee';
    return h('div', { class: 'sx-wrap' }, box('Shop rules and terms', s.name, [
      pol('How this marketplace works', ['' + s.name + ' lists products from independent sellers. Prices are set by sellers and by demand, and they change during the day. The price you see when you press Buy is the price you pay.', s.min > 1 ? 'Minimum order: ' + s.min + ' units. Smaller orders are not accepted.' : 'There is no minimum order.', s.ship ? 'Delivery takes about ' + s.ship + ' game days after your order. The date is shown before you pay.' : 'Delivery is instant for digital goods and for stock held by the shop.'], true),
      pol('Terms and conditions', [['1. Buyers must be able to pay in full at the time of the order.', '2. Prices and stock can change. If an item sells out before your order is processed, you are refunded in full.', '3. Selling here: ' + (s.sell ? 'the shop keeps a fee of ' + fee + ' of the price you receive.' : 'selling is not offered by this shop.'), '4. Income from selling goods is business income. You must record it and report it when you file taxes.', '5. We remove listings that are fake, unsafe, or that promise results they cannot deliver.', '6. A seller or buyer who commits fraud is reported to the authorities and banned.']]),
      pol('Returns and refunds', ['Return unused goods within 14 days for a refund of the item price. Delivery cost is refunded if the item was not as described.', 'Digital goods are refundable only if they fail to work as described.']),
      pol('Safety, reviews and scams', ['Ratings marked Verified buyers come from people who bought the product here. Ratings without that label may be written by the seller or by people paid to write them. Read both and compare them with the price.', 'Never pay outside this site, and never pay by gift card. A real shop does not ask.'])]));
  };

  /* a fold-out under each marketplace product: details, warranty, returns */
  X.prodMore = function (it, inf, s) {
    return pol('Full details and rules', [
      'Brand: ' + inf[0] + '. ' + (inf[1] || '') + ' Listed by an independent seller on ' + s.name + '.',
      ['What you get: ' + it.name + ' as pictured, in retail packaging, with a printed quick-start card.', 'Warranty: 12 months from delivery against faults in materials and workmanship. Misuse and repairs by others are not covered.', 'Returns: unused items within 14 days for a refund of the price. If the item is faulty, the seller pays return shipping.', 'Delivery: ' + (s.ship ? 'about ' + s.ship + ' game days' : 'instant') + '. You see the date before you pay.', 'Reviews: marked Verified buyers when they come from real purchases here.'],
      'Selling it again? Profit from reselling goods is business income and must be reported when you file taxes.']);
  };

  /* ---------- the player's store: policies come from the levers you chose ---------- */
  X.store = function (s) {
    const o = s.offer, PROOF = ['no reviews on the page', 'reviews from real customers on the page', 'a 30-day money-back guarantee', 'a results-or-refund promise and a 1-year warranty'], SPEED = ['10 to 14 days', '5 to 7 days', '2 to 3 days', 'next day'], EASE = ['no setup help', 'a written guide', 'video lessons and chat help', 'done-for-you setup'], BON = ['no bonus', 'a digital pack', 'free accessories', 'a premium club membership'];
    const name = (s.listing && s.listing.title && s.listing.title.trim()) || 'This product', price = F.usd(s.price), g = o[0];
    return h('div', { class: 'sx-wrap' }, box('Product details, policies and terms', 'What your customers read before they buy', [
      pol('Product details', ['' + name + ' is sold at ' + price + '. ' + ((s.listing && s.listing.desc && s.listing.desc.trim()) || 'Add a description in the backend to tell customers what they get and what to do next.'), ['Delivery: ' + SPEED[o[1]] + '.', 'Help included: ' + EASE[o[2]] + '.', 'Bonus: ' + BON[o[3]] + '.', 'Proof on the page: ' + PROOF[g] + '.']], true),
      pol('Delivery and shipping', ['We ship within 1 working day of your order. Estimated delivery: ' + SPEED[o[1]] + '. ' + (o[1] >= 2 ? 'This is faster than most stores in the market, and customers notice.' : 'Faster delivery improves conversion and reduces cancellations.'), 'If your order is late by more than 3 days, write to us and we will cancel it or refund the shipping.']),
      pol('Returns, guarantee and warranty', [g >= 3 ? 'Results or refund: if you follow the guide and do not get the result, we refund the full price. The product also carries a 1-year warranty against faults.' : g === 2 ? 'You may return the product within 30 days for a full refund, no questions asked.' : g === 1 ? 'Returns are accepted within 14 days if the product is unused and in its package.' : 'There is no guarantee on this page. Refunds are at our discretion. Pages without a guarantee convert fewer visitors.', 'We pay refunds within 7 days. We track refund requests to find problems early.']),
      pol('Terms and conditions', [['1. Orders are accepted when we confirm them by email.', '2. Prices include the taxes shown at checkout.', '3. We do not promise results that depend on you, only the product and the help described on this page.', '4. Claims on this page are true, or we will remove them. A false promise can lead to a complaint and a fine.', '5. We keep the version of these terms that applied on the day of your order.', '6. Complaints are answered within 14 days.']]),
      pol('Privacy', ['We keep the details you give us only to deliver your order and to answer your questions. We do not sell them. You can ask us to show or delete them.'])]));
  };
})(window.BW);
