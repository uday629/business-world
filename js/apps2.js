/* Business World - screens for the player economy: My Company (profile, company, kept businesses,
   businesses for sale, goods), Boogle online marketplaces, the Taxes card and the portrait picker. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, E = BW.econ, S = () => BW.save.d;
  const UI = BW.econUI = {};

  /* grid of the 63 portraits; pick(i) gets a 1-based index */
  UI.faces = function (cur, pick) {
    return h('div', { class: 'faces' }, Array.from({ length: BW.FACE_N }, (_, i) => h('button', { class: 'face-b' + (cur === i + 1 ? ' on' : ''), type: 'button', title: 'Portrait ' + (i + 1), onclick: () => pick(i + 1) }, h('img', { src: BW.faceImg(i), alt: '', loading: 'lazy' }))));
  };
  const amount = (ph, w) => h('input', { class: 'input', type: 'text', inputmode: 'numeric', placeholder: ph, style: { maxWidth: (w || 120) + 'px' } });
  const num = el => { const v = parseFloat(String(el.value).replace(/[$,\s]/g, '')); return isFinite(v) && v > 0 ? Math.floor(v) : 0; };
  const err = (e, ok) => { if (e) ui.toast(e, 'bad'); else if (ok) ui.toast(ok, 'good'); };

  /* ---------- My Company ---------- */
  BW.views.company = {
    title: 'My Company',
    render(root) {
      const d = S(), me = E.me(), co = E.company(), g = BW.game, lockCo = !g.gate(E.UNLOCK.company);
      const wrap = h('div', { class: 'col', style: { maxWidth: '1060px', margin: '0 auto' } });
      const redraw = () => ui.go('company');
      // profile
      const title = h('input', { class: 'input', type: 'text', maxlength: 32, value: me.title, style: { maxWidth: '240px' } });
      BW.put(wrap, h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('briefcase', 24), 'You')),
        h('div', { class: 'row wrap', style: { gap: '18px' } }, BW.avatar(d.name, 96), h('div', { class: 'grow col', style: { gap: '6px' } }, h('h2', { text: d.name }), h('div', { class: 'row' }, title, ui.btn('Save title', () => { me.title = title.value.trim() || 'Founder'; BW.save.commit(); ui.toast('Saved', 'good'); }, 'sm')),
          h('div', { class: 'muted small', text: 'Net worth ' + F.usd(BW.bank.netWorth()) + '. Choose your face below; everyone in the game will see it.' }))),
        h('details', null, h('summary', { class: 'lbl', style: { cursor: 'pointer' }, text: 'Change your portrait' }), UI.faces(me.face, i => { me.face = i; BW.save.commit(); redraw(); }))));
      // company
      if (lockCo) BW.put(wrap, h('div', { class: 'card row' }, ui.pic('padlock', 40), h('div', null, h('b', { text: 'Your own company unlocks after Level ' + E.UNLOCK.company + '.' }), h('div', { class: 'muted small', text: 'Then you can found a company, keep businesses inside it, buy other businesses and later take it public.' }))));
      else if (!co) {
        const nm = h('input', { class: 'input', type: 'text', maxlength: 28, placeholder: 'Company name', style: { maxWidth: '260px' } }), tk = h('input', { class: 'input', type: 'text', maxlength: 4, placeholder: 'TICK', style: { maxWidth: '90px' } });
        let icon = 'office_building';
        const icons = ['office_building', 'factory', 'store', 'golden_key', 'trophy', 'gold_bars', 'growth_chart', 'handshake'];
        const ib = h('div', { class: 'row wrap' }); const drawI = () => { ib.textContent = ''; BW.put(ib, icons.map(n => h('button', { class: 'face-b' + (n === icon ? ' on' : ''), type: 'button', onclick: () => { icon = n; drawI(); } }, ui.pic(n, 34)))); }; drawI();
        BW.put(wrap, h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('signed_contract', 24), 'Found your company')), h('div', { class: 'row wrap' }, nm, tk), h('div', { class: 'lbl', text: 'Logo' }), ib,
          h('div', { class: 'muted small', text: 'Every business you keep becomes part of your company. A registered company can borrow from the National Development Bank.' }),
          h('div', { class: 'row end' }, ui.btn('Found the company', () => { err(E.createCo(nm.value.trim(), tk.value.trim(), icon)); redraw(); }, 'primary'))));
      } else {
        const v = E.coValue();
        BW.put(wrap, h('div', { class: 'card row wrap', style: { gap: '16px' } }, ui.pic(co.icon, 60), h('div', { class: 'grow' }, h('h2', { text: co.name }), h('div', { class: 'muted', text: (co.pub ? 'Listed as ' + co.tk + ' at ' + F.usd2(E.coPrice()) + ' a share. You own ' + F.pct(co.own, 0) + '.' : 'Private company (' + co.tk + ').') + ' Founded on game day ' + Math.floor(co.t / 24 + 1) + '.' })),
          h('div', { style: { textAlign: 'right' } }, h('div', { class: 'lbl', text: 'Businesses inside' }), h('div', { class: 'big goldt', text: F.usd(v) })),
          !co.pub ? ui.btn('Go public (IPO)', async () => { if (await ui.confirm('List ' + co.name + ' on the stock market? You sell 20% to the public at a 30% public-market premium and receive the cash. Unlocks after Level ' + E.UNLOCK.ipo + ', needs $100M of businesses.', 'Go public')) { err(E.ipo(), 'Your company is now public.'); redraw(); } }, 'sm') : null));
      }
      // kept businesses
      const hold = BW.bank.holdings();
      BW.put(wrap, h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('factory', 24), 'Businesses you own and run'), h('b', { class: 'goldt', text: F.usd(BW.bank.holdTotal()) })),
        hold.length ? hold.map(x => {
          const inp = amount('$ amount');
          return h('div', { class: 'prop' }, h('div', { class: 'prop-h' }, h('div', null, h('b', { text: x.name }), h('div', { class: 'muted small', text: 'Bought or kept at ' + F.usd(x.v0) + ' / now ' + F.spct(x.v / Math.max(1, x.v0) - 1) })), h('b', { class: 'goldt', text: F.usd(x.v) })),
            h('div', { class: 'row wrap' }, ui.seg(Object.keys(E.MODES).map(k => ({ v: k, l: E.MODES[k].l, tip: E.MODES[k].note })), x.mode || 'bal', m => { x.mode = m; BW.save.commit(); redraw(); }),
              inp, ui.btn('Invest', () => { err(E.invest(x.id, num(inp)), 'Invested'); redraw(); }, 'sm'),
              ui.btn('Sell', async () => { if (await ui.confirm('Sell ' + x.name + ' for ' + F.usd(x.v * .97) + ' after fees? Profit over what you paid is taxed (lower rate if held ' + E.TAX.longDays + '+ game days).', 'Sell')) { BW.bank.sellHolding(x.id); redraw(); } }, 'sm ghost')),
            h('div', { class: 'muted small', text: E.MODES[x.mode || 'bal'].note + '.' }));
        }) : h('p', { class: 'muted', text: 'None yet. After passing a level you can keep the business running here instead of selling it.' })));
      // deals
      if (!BW.game.gate(E.UNLOCK.deals)) BW.put(wrap, h('div', { class: 'card row' }, ui.pic('padlock', 34), h('b', { text: 'Buying other businesses unlocks after Level ' + E.UNLOCK.deals + '.' })));
      else BW.put(wrap, h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('handshake', 24), 'Businesses for sale'), h('span', { class: 'muted small', text: 'New listings every 10 game days' })),
        h('p', { class: 'muted small', text: 'Sellers state their yearly profit. Some are honest. Due diligence (1% of the price) shows the real number. A fair price is real profit x the usual multiple for that kind of business.' }),
        E.deals().map(x => h('div', { class: 'prop' + (x.sold ? ' muted' : '') }, h('div', { class: 'prop-h' }, h('div', { class: 'row' }, BW.avatar(x.seller, 36), h('div', null, h('b', { text: x.name }), h('div', { class: 'muted small', text: 'Seller: ' + x.seller + '. ' + x.why }))), h('b', { class: 'goldt', text: F.usd(x.price) })),
          h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: 'Stated profit ' + F.usd(x.stated) + '/yr' }), h('span', { class: 'pill', text: 'Asking ' + (x.price / x.stated).toFixed(1) + 'x profit' }), h('span', { class: 'pill b', text: 'Usual multiple ~' + x.fair + 'x' }),
            x.dd ? h('span', { class: 'pill ' + (x.real < x.stated * .9 ? 'r' : 'g'), text: 'Real profit ' + F.usd(x.real) + '/yr' }) : null),
          x.sold ? h('span', { class: 'pill', text: 'Sold' }) : h('div', { class: 'row end' }, x.dd ? null : ui.btn('Due diligence (' + F.usd(x.price * .01) + ')', () => { err(E.diligence(x.id)); redraw(); }, 'sm'), ui.btn('Buy', async () => { if (await ui.confirm('Buy ' + x.name + ' for ' + F.usd(x.price) + '?', 'Buy')) { err(E.buyDeal(x.id), 'You bought ' + x.name); redraw(); } }, 'sm primary'))))));
      // goods
      const goods = E.goods();
      BW.put(wrap, h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('package_box', 24), 'Your goods'), ui.btn('Open online markets', () => ui.go('bugle', { type: 'markets' }), 'sm')),
        goods.length ? h('table', { class: 'tbl' }, h('tr', null, ['Item', 'Units', 'Paid each', 'From', 'Status'].map(t => h('th', { text: t }))),
          goods.map(gd => { const it = E.ITEMS.find(i => i.id === gd.item), W = BW.live.W(); return h('tr', null, h('td', { text: it.name }), h('td', { text: F.num(gd.q) + (gd.bad ? ' (+' + gd.bad + ' faulty)' : '') }), h('td', { text: F.usd2(gd.unit) }), h('td', { text: gd.from }), h('td', { text: W.h < gd.at ? 'Arrives in ' + g.clock(gd.at - W.h).split(' (')[0] : 'Ready to sell' })); }))
          : h('p', { class: 'muted', text: 'Buy goods cheaply on one Boogle marketplace and sell them on another. Watch fees, shipping time, minimum orders and fakes.' })));
      BW.put(root, wrap);
    }
  };

  /* ---------- Boogle pages: marketplaces ---------- */
  UI.pages = function (PAGES, URL, go) {
    PAGES.markets = () => h('div', { class: 'col' }, h('h1', { class: 'wtitle', text: 'Online marketplaces' }), h('p', { class: 'muted', text: 'Prices change every game day. Buy where it is cheap, sell where buyers pay more, after fees. Your goods are listed on My Company.' }),
      h('div', { class: 'grid2' }, E.SHOPS.map(s => h('div', { class: 'res', onclick: () => go({ type: 'shop', id: s.id }) }, h('div', { class: 'row' }, s.who ? BW.avatar(BW.CHARS[s.who].name, 34) : ui.pic('shopping_cart', 30), h('div', null, h('b', { text: s.name }), h('div', { class: 'muted small', text: s.site }))),
        h('div', { class: 'small', style: { marginTop: '6px' }, text: s.note }), h('div', { class: 'row wrap', style: { marginTop: '6px' } }, s.buy ? h('span', { class: 'pill', text: 'Buy here' }) : null, s.sell ? h('span', { class: 'pill g', text: 'Sell here, fee ' + F.pct(s.fee, 1) }) : null, s.min > 1 ? h('span', { class: 'pill y', text: 'Min ' + s.min }) : null, s.ship ? h('span', { class: 'pill', text: s.ship + ' days shipping' }) : null)))));
    PAGES.shop = p => {
      const s = E.shop(p.id), goods = E.goods(), W = BW.live.W();
      const stars = v => '\u2605'.repeat(Math.round(v)) + '\u2606'.repeat(5 - Math.round(v));
      const cards = E.ITEMS.filter(it => E.priceBuy(s, it) || E.priceSell(s, it)).map(it => {
        const pb = E.priceBuy(s, it), ps = E.priceSell(s, it), q = amount('units', 80), inf = BW.products.INFO[it.id] || BW.products.INFO.case, rt = BW.products.rating(s, it.id);
        const mine = goods.filter(gd => gd.item === it.id && W.h >= gd.at && gd.q > 0), have = mine.reduce((a, x) => a + x.q, 0);
        return h('div', { class: 'prod' }, h('div', { class: 'prod-img', html: BW.products.art(it.id) }),
          h('div', { class: 'prod-b' }, h('div', { class: 'prod-brand', text: inf[0] }), h('h3', { text: it.name }),
            h('div', { class: 'prod-rate' }, h('span', { class: 'site-stars', text: stars(rt.stars) }), ' ' + rt.stars.toFixed(1) + ' (' + F.num(rt.count) + ') ', h('small', { class: rt.note === 'Verified buyers' ? 'ok' : 'warn', text: rt.note })),
            h('p', { class: 'prod-d', text: inf[1] }), h('ul', { class: 'prod-s' }, inf.slice(2, 5).map(t => h('li', { text: t }))), BW.sitetext.prodMore(it, inf, s),
            h('div', { class: 'prod-p' }, pb ? h('div', null, h('small', { text: 'Price' }), h('b', { text: F.usd2(pb) })) : null, ps ? h('div', null, h('small', { text: 'You get if you sell' }), h('b', { class: 'g', text: F.usd2(ps) })) : null),
            h('div', { class: 'row wrap' }, q,
              pb ? ui.btn('Buy', () => { err(BW.econ.buyGoods(s.id, it.id, num(q)), 'Ordered. Arrives in ' + s.ship + ' game days.'); go({ type: 'shop', id: s.id }); }, 'sm primary') : null,
              ps && mine.length ? ui.btn('Sell', () => { const e = BW.econ.sellGoods(mine[0].id, s.id, num(q) || mine[0].q); err(e, e ? null : 'Sold'); go({ type: 'shop', id: s.id }); }, 'sm') : null),
            have ? h('div', { class: 'muted small', text: 'You have ' + have + ' in stock' }) : null,
            h('div', { class: 'prod-ship', text: s.ship ? 'Delivery in ' + s.ship + ' game days' : 'Instant' })));
      });
      return h('div', { class: 'site' }, h('div', { class: 'site-nav' }, h('b', { text: s.name }), h('div', null, h('span', { text: s.ship ? 'Ships in ' + s.ship + ' days' : 'Instant' }), h('span', { text: s.min > 1 ? 'Minimum ' + s.min : 'No minimum' }), h('span', { text: s.sell ? 'Seller fee ' + F.pct(s.fee, 1) : 'Buy only' }))),
        h('div', { class: 'site-hero1' }, h('h2', { text: s.note })),
        h('div', { class: 'prod-grid' }, cards), BW.sitetext.shop(s),
        h('p', { class: 'muted small', style: { padding: '0 18px 16px' }, text: 'Profit from selling goods is business income and is taxed. Buyers on each site only want so many units a day.' }));
    };
    URL.markets = () => 'boogle.com/shopping'; URL.shop = p => 'www.' + E.shop(p.id).site;
  };
  UI.index = function (index, go) {
    index.push({ k: 'Website', t: 'Online marketplaces', d: 'Buy and sell goods on ' + E.SHOPS.length + ' marketplaces', x: 'shop market buy sell goods marketplace online store', pg: { type: 'markets' } });
    E.SHOPS.forEach(s => index.push({ k: 'Marketplace', t: s.name + ' (' + s.site + ')', d: s.note, x: (s.name + ' ' + s.site + ' marketplace shop buy sell ' + s.note).toLowerCase(), pg: { type: 'shop', id: s.id } }));
  };

  /* ---------- Taxes card for the Banks screen ---------- */
  UI.taxCard = function () {
    const T = E.tax(), R = E.TAX, W = BW.live.W(), left = Math.max(0, T.start + R.period * 24 - W.h);
    return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('justice_scales', 24), 'Taxes'), h('span', { class: 'pill ' + (T.reg ? 'g' : T.need ? 'r' : ''), text: T.reg ? 'Tax file open' : T.need ? 'Tax file required' : 'No tax file needed yet' })),
      h('div', { class: 'kpis' }, ui.kpi('Income this period', F.usd(T.inc)), ui.kpi('Long-term gains', F.usd(T.cg)), ui.kpi('Losses to offset', F.usd(T.loss + T.carry)), ui.kpi('Estimated tax', F.usd(E.estimate()), 'down'), ui.kpi('Next filing', BW.game.clock(left).split(' (')[0]), T.debt ? ui.kpi('Unpaid tax', F.usd(T.debt), 'down', 'grows 10% a year') : null),
      h('div', { class: 'report' }, h('span', { text: 'Income up to ' + F.usd(R.brackets[0][0]) + ' per period' }), h('b', { text: '0%' }), h('span', { text: 'Next part up to ' + F.usd(R.brackets[1][0]) }), h('b', { text: F.pct(R.brackets[1][1], 0) }), h('span', { text: 'Above that' }), h('b', { text: F.pct(R.brackets[2][1], 0) }),
        h('span', { text: 'Profit from selling a business held ' + R.longDays + '+ game days' }), h('b', { text: F.pct(R.cgLong, 0) })),
      h('ul', { class: 'prose', style: { fontSize: '13.5px', margin: 0 } },
        h('li', { text: 'Small earners do not need a tax file. Once you run a business (Level 5+) or earn over ' + F.usd(R.free) + ', you must open one within ' + R.grace + ' game days, or risk an audit with a 25% penalty.' }),
        h('li', { text: 'Benefits of an open file: ' + F.pct(R.deduct, 0) + ' of income deducted as business costs, losses offset gains and carry forward, and access to cheap government loans.' }),
        h('li', { text: 'Gains on businesses you keep are not taxed until you sell. Holding longer than ' + R.longDays + ' game days gets the lower rate. That is legal tax planning.' }),
        h('li', { text: 'Hiding income is tax evasion, a crime. Audits find it about one time in four.' })),
      h('div', { class: 'row wrap end' },
        !T.reg ? ui.btn('Open a tax file', () => { E.register(); ui.toast('Tax file opened.', 'good'); ui.go('bank'); }, 'primary sm') : null,
        T.reg ? ui.seg([{ v: false, l: 'Report all income' }, { v: true, l: 'Hide 30% (evasion)' }], T.hide, v => { T.hide = v; BW.save.commit(); ui.go('bank'); }) : null,
        T.debt ? ui.btn('Pay tax debt', () => { E.payDebt(); ui.go('bank'); }, 'sm') : null),
      T.hist.length ? h('div', { class: 'news' }, T.hist.map(x => h('div', { class: 'news-i', text: 'Day ' + Math.floor(x.t / 24 + 1) + ': income ' + F.usd(x.inc) + ', gains ' + F.usd(x.cg) + ', tax paid ' + F.usd(x.tax) }))) : null);
  };
})(window.BW);
