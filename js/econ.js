/* Business World - player economy outside the levels: your profile, your own company,
   buying and selling businesses, online marketplaces (buy here, sell there) and taxes.
   Tax rules are simplified and fictional, inspired by how real systems work. */
(function (BW) {
  'use strict';
  const E = BW.econ = {}, F = BW.fmt;
  const S = () => BW.save.d, Wh = () => (BW.live.W() ? BW.live.W().h : 0), day = () => Math.floor(Wh() / 24);
  const passed = n => BW.game.gate(n);
  E.UNLOCK = { company: 4, deals: 4, ipo: 10 };

  /* ---------- profile ---------- */
  E.me = () => { const d = S(); d.me = d.me || { face: 1, title: 'Founder' }; return d.me; };

  /* ---------- your company ---------- */
  E.company = () => S().co || null;
  E.createCo = function (name, tk, icon) {
    if (!passed(E.UNLOCK.company)) return 'Pass Level ' + E.UNLOCK.company + ' first.';
    if (!name || name.length < 2) return 'Choose a name.';
    S().co = { name: name, tk: (tk || name).replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || 'MINE', icon: icon || 'office_building', t: Wh(), pub: false, own: 1 };
    BW.save.commit(); return null;
  };
  E.coValue = () => BW.bank.holdTotal();
  E.ipo = function () {
    const c = E.company(); if (!c || c.pub) return 'Not possible.';
    if (!passed(E.UNLOCK.ipo)) return 'Pass Level ' + E.UNLOCK.ipo + ' (Going Public) first.';
    const v = E.coValue(); if (v < 1e8) return 'Your company needs businesses worth at least $100,000,000 to list.';
    const raise = v * 1.3 * .2;
    BW.bank.holdings().forEach(x => { x.v *= .8; x.cost = (x.cost || 0) * .8; });
    BW.bank.w().hand += raise; c.pub = true; c.own = .8; c.ipoAt = Wh(); c.shares = 1e9; c.px = v * 1.3 / c.shares;
    E.taxAdd('cg', raise * .5, 0);
    BW.save.commit(); return null;
  };
  E.coPrice = () => { const c = E.company(); return c && c.pub ? E.coValue() / c.own * 1.3 / c.shares : 0; };

  /* ---------- holdings management: how each kept business is run ---------- */
  E.MODES = { grow: { l: 'Grow', g: .035, y: -1, note: 'Reinvest all cash: faster growth, no payouts' }, bal: { l: 'Balanced', g: 0, y: 0, note: 'Normal growth and payouts' }, cash: { l: 'Cash cow', g: -.045, y: .05, note: 'Pay out more cash now, business slowly weakens' } };
  E.invest = function (id, amt) {
    const w = BW.bank.w(), x = BW.bank.holdings().find(h => h.id === id);
    if (!x || amt <= 0 || amt > w.hand) return 'Not enough hand cash.';
    w.hand -= amt; x.v += amt * .92; x.cost = (x.cost || 0) + amt; BW.save.commit(); return null;
  };

  /* ---------- businesses for sale (unlocks after Level 4) ---------- */
  const DTYPES = [['Online store', 'store', 2.5], ['Marketing agency', 'agency', 3.5], ['Parts factory', 'factory', 5.5], ['Apartment building', 'estate', 9], ['Restaurant group', 'store', 2.2], ['Logistics firm', 'factory', 6], ['Software studio', 'agency', 6], ['Car wash chain', 'store', 4]];
  function seedR(k) { const W = BW.live.W(); return new BW.RNG(((W ? W.seed : 1) ^ (k * 2654435761)) >>> 0); }
  E.deals = function () {
    const d = S(), round = Math.floor(day() / 10);
    if (!d.deals || d.deals.round !== round) {
      const r = seedR(round + 7), nw = Math.max(5e5, BW.bank.netWorth()), list = [];
      for (let i = 0; i < 6; i++) {
        const T = r.pick(DTYPES), price = Math.round(nw * r.range(.04, .45) / 1000) * 1000, stated = price / (T[2] * r.range(.8, 1.25));
        const honest = r.chance(.6), real = stated * (honest ? r.range(.9, 1.1) : r.range(.35, .75));
        const p = BW.CROWD[r.int(0, BW.CROWD.length - 1)];
        list.push({ id: round + '-' + i, name: p.name.split(' ')[1] + ' ' + T[0], type: T[1], seller: p.name, price: price, stated: Math.round(stated), real: Math.round(real), fair: T[2], dd: false, sold: false,
          why: honest ? r.pick(['The owner is retiring.', 'The owner is moving abroad.', 'Partners disagree about the future.']) : r.pick(['"The owner wants a new challenge."', '"Priced for a quick sale."', '"Huge growth potential."']) });
      }
      d.deals = { round: round, list: list };
    }
    return d.deals.list;
  };
  E.diligence = function (id) {
    const x = E.deals().find(z => z.id === id), w = BW.bank.w(), cost = Math.round(x.price * .01);
    if (w.hand < cost) return 'Due diligence costs ' + F.usd(cost) + '.';
    w.hand -= cost; x.dd = true; E.taxAdd('loss', cost); BW.save.commit(); return null;
  };
  E.buyDeal = function (id) {
    const x = E.deals().find(z => z.id === id), w = BW.bank.w();
    if (!x || x.sold) return 'Already sold.';
    if (w.hand < x.price) return 'You need ' + F.usd(x.price) + ' in hand cash.';
    w.hand -= x.price; x.sold = true;
    BW.bank.holdings().push({ id: 'd' + Date.now(), name: x.name, track: x.type, v: x.real * x.fair, v0: x.price, cost: x.price, t: Wh(), mode: 'bal' });
    BW.save.commit(); return null;
  };

  /* ---------- online marketplaces on Boogle: buy on one, sell on another ---------- */
  E.ITEMS = [['case', 'Phone cases (box of 10)', 40], ['buds', 'Wireless earbuds', 35], ['lamp', 'LED desk lamps', 28], ['yoga', 'Yoga mats', 22], ['shoe', 'Sneakers', 70], ['candle', 'Handmade candles', 18],
    ['coffee', 'Coffee beans, 1 kg', 24], ['game', 'Board games', 32], ['watch', 'Smart watches', 120], ['knife', 'Kitchen knife sets', 55], ['jacket', 'Vintage jackets', 60], ['head', 'Gaming headsets', 65],
    ['soap', 'Handmade soap sets', 14], ['bottle', 'Insulated water bottles', 20], ['tote', 'Canvas tote bags', 12], ['mouse', 'Wireless mice', 18], ['kb', 'Mechanical keyboards', 55], ['plant', 'Desk plant starter packs', 15],
    ['journal', 'Leather journals', 16], ['sun', 'Sunglasses', 25], ['cap', 'Baseball caps', 12], ['bag', 'Backpacks', 38], ['tea', 'Specialty tea boxes', 15], ['spice', 'Spice sets', 20],
    ['pan', 'Non-stick pans', 30], ['dumb', 'Dumbbell sets', 45], ['charger', 'Fast chargers', 17], ['speaker', 'Bluetooth speakers', 34], ['toy', 'Wooden toys', 22], ['puzzle', 'Jigsaw puzzles', 14]]
    .map(a => ({ id: a[0], name: a[1], base: a[2] }));
  /* buy = price factor when you buy, sell = factor of base you receive before the fee, ship = game days to arrive, min = minimum units, fake = chance a batch is counterfeit */
  E.SHOPS = [
    { id: 'cz', name: 'CheapZilla', site: 'cheapzilla.com', who: 'bald_man', buy: .8, sell: .85, fee: .15, ship: 2, min: 1, items: '*', note: 'Lowest prices, huge traffic, high seller fees.' },
    { id: 'glint', name: 'Glint Market', site: 'glintmarket.com', who: 'ban_illum', buy: .95, sell: 1, fee: .12, ship: 3, min: 1, items: 'case buds lamp watch head game mouse kb charger speaker', note: 'Tech-friendly marketplace from the Glint Ads family.' },
    { id: 'bay', name: 'TradeBay', site: 'tradebay.com', buy: .85, sell: .95, fee: .13, ship: 4, min: 1, items: '*', vol: .25, note: 'Auctions: prices swing a lot from day to day.' },
    { id: 'craft', name: 'Craftly', site: 'craftly.com', buy: 1.2, sell: 1.25, fee: .065, ship: 4, min: 1, items: 'candle coffee jacket knife yoga soap tote journal tea spice plant toy', note: 'Handmade and premium buyers who pay more.' },
    { id: 'bulk', name: 'BulkBox Wholesale', site: 'bulkbox.com', buy: .55, sell: 0, fee: 0, ship: 7, min: 50, items: '*', note: 'Wholesale only: buy in bulk, cannot sell here.' },
    { id: 'pac', name: 'Pacific Source Direct', site: 'pacificsource.com', who: 'shii_kim', buy: .42, sell: 0, fee: 0, ship: 12, min: 200, items: '*', bad: .1, note: 'Factory direct from Asia. Cheapest, slow, about 10% of units arrive faulty.' },
    { id: 'faller', name: 'Faller Mart', site: 'fallermart.com', who: 'rocket_faller', buy: .9, sell: .9, fee: .18, ship: 2, min: 1, items: '*', note: 'Rocket Faller\'s marketplace. Reliable, and he takes his cut.' },
    { id: 'style', name: 'StyleNest', site: 'stylenest.com', who: 'bluu_pary', buy: 1.25, sell: 1.4, fee: .2, ship: 3, min: 1, items: 'shoe jacket watch yoga sun cap bag tote', note: 'Fashion buyers pay for brands and style.' },
    { id: 'gadget', name: 'GadgetHub', site: 'gadgethub.com', buy: 1, sell: 1.08, fee: .1, ship: 3, min: 1, items: 'buds watch head lamp case mouse kb charger speaker', note: 'Electronics fans. Quick sales on popular gadgets.' },
    { id: 'flip', name: 'FlipNow', site: 'flipnow.com', buy: 0, sell: .55, fee: 0, ship: 0, min: 1, items: '*', note: 'Instant buy-back: sells anything, pays little. No fees.' },
    { id: 'drop', name: 'DealDrop', site: 'dealdrop.com', who: 'jada', buy: .5, sell: 0, fee: 0, ship: 5, min: 10, items: '*', fake: .3, note: 'Flash deals promoted by influencers. Too cheap to be true?' }
  ];
  const lists = (S2, it) => S2.items === '*' || S2.items.split(' ').indexOf(it) >= 0;
  E.shop = id => E.SHOPS.find(x => x.id === id);
  function wobble(si, ii, extra) { const r = seedR(day() * 131 + si * 17 + ii * 7 + (extra || 0)); return Math.exp(r.gauss() * .08); }
  E.priceBuy = (s, it) => { const si = E.SHOPS.indexOf(s), ii = E.ITEMS.indexOf(it); return s.buy && lists(s, it.id) ? +(it.base * s.buy * wobble(si, ii) * (s.vol ? Math.exp(seedR(day() + si).gauss() * s.vol) : 1)).toFixed(2) : 0; };
  E.priceSell = (s, it) => { const si = E.SHOPS.indexOf(s), ii = E.ITEMS.indexOf(it); return s.sell && lists(s, it.id) ? +(it.base * s.sell * wobble(si, ii, 3) * (1 - s.fee) * (s.vol ? Math.exp(seedR(day() + si + 50).gauss() * s.vol) : 1)).toFixed(2) : 0; };
  E.goods = () => { const d = S(); d.goods = d.goods || []; return d.goods; };
  E.buyGoods = function (sid, iid, q) {
    const s = E.shop(sid), it = E.ITEMS.find(x => x.id === iid), p = E.priceBuy(s, it), w = BW.bank.w();
    if (!p) return 'Not sold here.'; if (q < s.min) return 'Minimum order is ' + s.min + '.';
    const cost = p * q; if (cost > w.hand) return 'Not enough hand cash.';
    w.hand -= cost;
    const r = seedR(Date.now() % 100000), fake = s.fake && r.chance(s.fake), badN = s.bad ? Math.round(q * s.bad) : 0;
    E.goods().push({ id: 'g' + Date.now(), item: iid, q: q - badN, bad: badN, unit: p, fake: fake, from: s.name, at: Wh() + s.ship * 24 });
    BW.save.commit(); return null;
  };
  E.sellGoods = function (gid, sid, q) {
    const g = E.goods().find(x => x.id === gid), s = E.shop(sid), it = E.ITEMS.find(x => x.id === g.item);
    if (Wh() < g.at) return 'Still in transit.';
    if (g.fake && s.id !== 'flip') { g.q = 0; BW.save.commit(); return 'The marketplace removed your listing: the goods are counterfeit. You cannot sell them. Cheap deals from influencers are often fakes.'; }
    const p = E.priceSell(s, it); if (!p) return 'This marketplace does not buy that.';
    q = Math.min(q, g.q); if (q <= 0) return 'Nothing to sell.';
    const daily = s.id === 'flip' ? 1e9 : 30 + Math.round(seedR(day() + E.SHOPS.indexOf(s)).range(0, 40));
    const sold = Math.min(q, daily), rev = sold * p;
    g.q -= sold; BW.bank.w().hand += rev;
    E.taxAdd('inc', rev - sold * g.unit);
    if (!g.q) E.goods().splice(E.goods().indexOf(g), 1);
    BW.save.commit();
    return sold < q ? 'Sold ' + sold + ' today (that is all buyers wanted). Try again tomorrow.' : null;
  };

  /* ---------- taxes (simplified) ---------- */
  E.TAX = { period: 90, free: 30000, grace: 30, brackets: [[10000, 0], [100000, .2], [Infinity, .32]], cgLong: .15, longDays: 180, deduct: .1, hideAudit: .25, lateAudit: .012 };
  E.tax = () => { const d = S(); d.tax = d.tax || { reg: false, need: false, needAt: 0, inc: 0, cg: 0, loss: 0, carry: 0, start: Wh(), debt: 0, hide: false, paid: 0, hist: [], yr: 0 }; return d.tax; };
  /* kind: 'inc' ordinary income, 'cg' capital gain (heldDays decides the rate), 'loss' deductible loss */
  E.taxAdd = function (kind, amt, held) {
    const T = E.tax();
    if (kind === 'loss' || amt < 0) { T.loss += Math.abs(amt); return; }
    if (kind === 'cg' && held >= E.TAX.longDays) T.cg += amt; else T.inc += amt;
    T.yr += amt;
  };
  function owed(T) {
    let base = Math.max(0, T.inc - T.loss - T.carry), tax = 0, prev = 0;
    if (T.reg) base *= 1 - E.TAX.deduct;
    if (T.reg && E.planCut) base = Math.max(0, base - E.planCut(T));
    const used = Math.min(T.loss + T.carry, T.inc), left = T.loss + T.carry - used;
    for (const b of E.TAX.brackets) { const part = Math.max(0, Math.min(base, b[0]) - prev); tax += part * b[1]; prev = b[0]; if (base <= b[0]) break; }
    const cg = Math.max(0, T.cg - left);
    const pm = BW.power && BW.power.taxMult ? BW.power.taxMult() : 1;
    return { tax: (tax + cg * E.TAX.cgLong) * pm, carry: Math.max(0, left - T.cg), base: base };
  }
  E.estimate = () => owed(E.tax()).tax;
  E.register = function () { const T = E.tax(); T.reg = true; BW.save.commit(); };
  /* runs once per game day from bank.daily */
  E.daily = function () {
    const d = S(), T = E.tax(), w = BW.bank.w(), h = Wh();
    if (!T.need && (d.progress.unlocked >= 5 || T.yr > E.TAX.free)) { T.need = true; T.needAt = h; log('You now earn enough to need a tax file. Register within ' + E.TAX.grace + ' game days.', 'y'); BW.ui.toast('You must open a tax file within ' + E.TAX.grace + ' game days (Banks > Taxes).'); }
    if (T.debt > 0) T.debt *= 1 + .1 / 365;
    if (T.need && !T.reg && h - T.needAt > E.TAX.grace * 24 && Math.random() < E.TAX.lateAudit) {
      const back = owed(T).tax + T.yr * .08, fine = back * .25;
      pay(back + fine); T.reg = true; T.audits = (T.audits || 0) + 1;
      log('TAX AUDIT: you never opened a tax file. Back taxes and a 25% penalty: ' + F.usd(back + fine) + '.', 'r');
      BW.ui.toast('Tax audit: ' + F.usd(back + fine) + ' in back taxes and penalties.', 'bad');
    }
    if (h - T.start >= E.TAX.period * 24) file();
  };
  function pay(a) { const w = BW.bank.w(), T = E.tax(), p = Math.min(a, Math.max(0, w.hand)); w.hand -= p; T.debt += a - p; T.paid += p; }
  function log(t, k) { const w = BW.bank.w(); w.log.unshift({ t: t, k: k || '' }); if (w.log.length > 30) w.log.length = 30; }
  function file() {
    const T = E.tax(), o = owed(T);
    if (T.reg) {
      let tax = o.tax, msg = 'Tax filed for the last ' + E.TAX.period + ' game days: ' + F.usd(tax) + '.';
      if (T.hide) {
        tax *= .7;
        if (Math.random() < E.TAX.hideAudit) { const extra = o.tax * .3 * 2 + o.tax * .3; tax += extra; msg = 'AUDIT: the tax office found hidden income. Tax, back tax and a 100% penalty: ' + F.usd(tax) + '.'; BW.ui.toast('Caught hiding income: ' + F.usd(extra) + ' extra.', 'bad'); T.audits = (T.audits || 0) + 1; }
        else msg += ' (You hid part of your income. This time nobody checked.)';
      }
      pay(tax);
      T.hist.unshift({ t: Wh(), inc: T.inc, cg: T.cg, loss: T.loss, tax: tax }); if (T.hist.length > 12) T.hist.length = 12;
      log(msg, tax > 0 ? 'r' : 'g');
      T.carry = o.carry;
    }
    if (T.reg && E.afterFile) E.afterFile(T);
    if (T.reg) { T.inc = 0; T.cg = 0; T.loss = 0; }
    T.start = Wh(); if (T.hist.length % 4 === 0) T.yr = 0;
  }
  E.payDebt = function () { const T = E.tax(), w = BW.bank.w(), a = Math.min(T.debt, w.hand); w.hand -= a; T.debt -= a; BW.save.commit(); };
})(window.BW);
