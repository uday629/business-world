/* Business World - metals, diamonds and bonds, traded next to stocks.
   Prices move every game hour: gold falls when stocks rise fast, silver follows industry, diamonds drift slowly,
   bond prices move against interest rates, corporate bonds suffer when credit tightens.
   Trading opens after CONFIG.marketLevel levels are passed. Buying costs the dealer spread, selling gets the lower price. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, C = BW.CONFIG, S = () => BW.save.d, W = () => BW.live.W();
  const A = BW.assets = {};

  /* [name, unit, start price, spread each way, yearly risk, what it is, what moves it, risk, how to use it] */
  const DEF = {
    gold: ['Gold', 'ounce', 2100, .005, '15%', 'Gold has been used as money and a store of value for thousands of years. It pays no interest and no dividend. You earn only if the price rises.',
      'Real interest rates (when safe bonds pay less than inflation, gold looks better), the dollar, buying by central banks, and fear. It often rises when stocks fall hard.',
      'Long flat stretches, and the price can fall 20 percent or more. No income while you hold it.', 'A small share of savings as insurance against inflation and market panic, not as a way to get rich quickly.'],
    silver: ['Silver', 'ounce', 26, .01, '28%', 'Silver is both a precious metal and an industrial one, used in electronics, solar panels and jewellery.',
      'The economy (factories need it), gold, and investor demand. Much of it is a by-product of mining other metals, so supply is slow to react.',
      'Swings are about twice as big as gold. Wider dealer spread.', 'A more volatile cousin of gold. Size your position so a 30 percent drop would not hurt.'],
    diamond: ['Diamonds', 'carat (1 ct stone index)', 5500, .12, '8%', 'Diamonds are not traded on an open exchange. Dealers quote prices by size and quality (carat, colour, clarity, cut).',
      'Jewellery demand, the cost of lab-grown stones (they pushed prices of natural stones down), and the economy of big buyer countries.',
      'A huge gap between the price you pay and the price you get (about 12 percent each way), slow to sell, and prices drift down. Experts only.', 'A lesson in liquidity: it can be worth a lot on paper and still cost you a lot to sell.'],
    tbond: ['Treasury bond', '$100 of face value', 100, .001, '8%', 'A loan to the government. It pays a fixed coupon every year (4%) and returns the face value at the end.',
      'Interest rates. When rates go up, existing bonds fall, because new bonds pay more. When rates fall, existing bonds rise. The longer the bond, the bigger the move.',
      'Almost no risk of default, but the price can fall when rates rise.', 'The anchor of a portfolio: steady income, lower swings, a place to wait.'],
    cbond: ['Corporate bond', '$100 of face value', 100, .005, '10%', 'A loan to a company. It pays a higher coupon (6.5%) than government bonds because the company can fail to repay.',
      'Interest rates, and how risky investors think companies are (the credit spread). In a panic the spread widens and prices fall. A default can cut the price a lot.',
      'Default risk and falling prices in a downturn. A higher yield is payment for taking that risk.', 'Income above bonds and below stocks, if you check the company\'s ability to pay.']
  };
  const KEYS = Object.keys(DEF);
  A.DEF = DEF; A.KEYS = KEYS;

  const st = () => S().assets || (S().assets = { h: 0, p: { gold: 2100, silver: 26, diamond: 5500, tbond: 100, cbond: 100 }, y: 4.2, sp: 2.5, idx: 0, pos: {}, hist: { gold: [], silver: [], diamond: [], tbond: [], cbond: [] }, day: 0, def: 0, inc: 0 });
  A.price = k => st().p[k];
  A.ask = k => st().p[k] * (1 + DEF[k][3]);
  A.bid = k => st().p[k] * (1 - DEF[k][3]);
  A.value = () => { const a = S().assets; if (!a) return 0; let v = 0; for (const k in a.pos) v += a.pos[k].q * a.p[k] * (1 - DEF[k][3]); return v; };
  A.wipe = () => { const a = st(); a.pos = {}; };

  /* one game hour of price movement */
  function step(a, hr, last) {
    const R = new BW.RNG(hr * 7919 + 13), gold = R.gauss(), own = R.gauss(), own2 = R.gauss();
    let ir = 0; if (last && a.idx) { const now = BW.live.index(); ir = Math.log(now / a.idx); a.idx = now; } else if (last) a.idx = BW.live.index();
    const mr = (k, base) => -.0004 * Math.log(a.p[k] / base);
    a.p.gold *= Math.exp(.03 / 8760 + .0016 * gold - .25 * ir + mr('gold', 2100 * (1 + hr / 8760 * .03)));
    a.p.silver *= Math.exp(.0032 * (.5 * gold + .87 * own) + .3 * ir + mr('silver', 26 * (1 + hr / 8760 * .03)));
    a.p.diamond *= Math.exp(-.01 / 8760 + .00085 * own2 + mr('diamond', 5500));
    a.y = Math.max(.5, Math.min(9, a.y + .0004 * (4.3 - a.y) + .006 * R.gauss()));
    a.sp = Math.max(1.2, Math.min(9, a.sp + .0005 * (2.5 - a.sp) + .01 * R.gauss() - (last ? 30 * Math.min(0, ir) : 0)));
    a.p.tbond = Math.max(40, 100 + (4 - a.y) * 8);
    if (!a.def) { a.p.cbond = Math.max(30, 100 + (6.5 - (a.y + a.sp)) * 5.5); if (R.next() < 1 / (24 * 365 * 40)) { a.def = 1; a.p.cbond *= .4; } }
  }
  A.advance = function () {
    const a = st(), now = W().h;
    if (!a.h) { a.h = now; a.idx = BW.live.index(); a.day = BW.live.day(now); return; }
    let from = a.h + 1; if (now - from > 24 * 60) from = now - 24 * 60;
    for (let t = from; t <= now; t++) {
      step(a, t, t === now);
      const d = BW.live.day(t);
      if (d !== a.day) {
        const n = d - a.day; a.day = d;
        KEYS.forEach(k => { a.hist[k].push(+a.p[k].toFixed(2)); if (a.hist[k].length > 120) a.hist[k].shift(); });
        let cpn = 0; if (a.pos.tbond) cpn += a.pos.tbond.q * 4 / 365 * n; if (a.pos.cbond && !a.def) cpn += a.pos.cbond.q * 6.5 / 365 * n;
        if (cpn > 0) { BW.bank.w().hand += cpn; a.inc += cpn; }
      }
    }
    a.h = now; BW.save.commit();
  };
  const startLive = BW.live.start;
  BW.live.start = function () { const r = startLive.apply(this, arguments); if (!A.hooked) { A.hooked = 1; BW.live.on(() => A.advance()); } A.advance(); return r; };

  /* ---------- trading ---------- */
  A.open = () => BW.game.gateCount() >= C.marketLevel;
  A.buy = function (k, q) {
    q = Math.floor(q); if (!(q > 0)) return 'Enter how many units.';
    if (!A.open()) return 'Trading opens after Level ' + C.marketLevel + '.';
    const a = st(), w = BW.bank.w(), cost = q * A.ask(k);
    if (w.hand < cost) return 'You need ' + F.usd(cost) + ' in hand cash.';
    w.hand -= cost; const p = a.pos[k] || (a.pos[k] = { q: 0, cost: 0 }); p.q += q; p.cost += cost; BW.save.commit(); BW.sfx('coin'); return null;
  };
  A.sell = function (k, q) {
    const a = st(), p = a.pos[k]; q = Math.floor(q);
    if (!p || !(q > 0)) return 'Enter how many units to sell.';
    q = Math.min(q, p.q); const get = q * A.bid(k), basis = p.cost * q / p.q;
    BW.bank.w().hand += get; p.cost -= basis; p.q -= q; if (p.q <= 0) delete a.pos[k];
    if (get > basis && BW.econ && BW.econ.taxAdd) BW.econ.taxAdd('inc', get - basis);
    BW.save.commit(); BW.sfx('coin'); return null;
  };

  /* ---------- screen ---------- */
  function render(box) {
    const grid = h('div', { class: 'col' });
    const num = v => parseFloat(String(v).replace(/,/g, '')) || 0;
    function draw() {
      const a = st(); grid.textContent = '';
      let val = 0, cost = 0; for (const k in a.pos) { val += a.pos[k].q * A.bid(k); cost += a.pos[k].cost; }
      BW.put(grid,
        h('div', { class: 'card row wrap' }, ui.pic('gold_bars', 46), h('div', { class: 'grow' }, h('b', { text: 'Metals, diamonds and bonds' }), h('div', { class: 'muted small', text: A.open() ? 'Prices update every game hour. You pay the dealer spread when buying and receive the lower price when selling. Gains are taxed as income.' : 'Watch the prices now. Trading opens after you pass Level ' + C.marketLevel + '.' })),
          h('span', { class: 'pill ' + (A.open() ? 'g' : 'y'), text: A.open() ? 'Trading open' : 'Watch only' })),
        h('div', { class: 'kpis' }, ui.kpi('Your holdings (sale value)', F.usd(val)), ui.kpi('Unrealised gain', (val - cost >= 0 ? '+' : '-') + F.usd(Math.abs(val - cost))), ui.kpi('Bond coupons received', F.usd(a.inc)), ui.kpi('Interest rate', a.y.toFixed(2) + '%'), ui.kpi('Credit spread', a.sp.toFixed(2) + '%')),
        KEYS.map(k => {
          const d = DEF[k], pos = a.pos[k], hist = a.hist[k].concat([+a.p[k].toFixed(2)]), chg = hist.length > 1 ? a.p[k] / hist[0] - 1 : 0, q = h('input', { class: 'input', type: 'text', inputmode: 'numeric', placeholder: 'Units', style: { maxWidth: '90px' } });
          const say = e => e ? ui.toast(e, 'bad') : draw();
          return h('div', { class: 'card col' },
            h('div', { class: 'row between wrap' }, h('div', null, h('h3', { text: d[0], style: { margin: 0 } }), h('div', { class: 'muted small', text: 'per ' + d[1] + ' / yearly swing about ' + d[4] })),
              h('div', { style: { textAlign: 'right' } }, h('div', { class: 'big', style: { fontSize: '26px' }, text: F.usd2(a.p[k]) }), h('span', { class: chg >= 0 ? 'up' : 'down', text: (chg >= 0 ? '+' : '') + (chg * 100).toFixed(1) + '% over ' + Math.max(1, hist.length - 1) + ' days' }))),
            hist.length > 2 ? ui.chart([{ data: hist, color: '#c98a1a', fill: 'rgba(224,150,58,.15)' }], { fmt: v => '$' + (v >= 100 ? Math.round(v) : v.toFixed(2)) }) : h('p', { class: 'muted small', text: 'The chart appears after a couple of game days.' }),
            h('div', { class: 'prod-d' }, h('b', { text: 'What it is: ' }), d[5]), h('div', { class: 'prod-d' }, h('b', { text: 'What moves it: ' }), d[6]), h('div', { class: 'prod-d' }, h('b', { text: 'Risks: ' }), d[7]), h('div', { class: 'prod-d' }, h('b', { text: 'How to use it: ' }), d[8]),
            k === 'cbond' && a.def ? h('div', { class: 'key' }, ui.pic('padlock', 20), h('span', { text: 'The issuer defaulted. Price fell sharply and coupons stopped.' })) : null,
            h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: 'Buy ' + F.usd2(A.ask(k)) }), h('span', { class: 'pill', text: 'Sell ' + F.usd2(A.bid(k)) }), pos ? h('span', { class: 'pill y', text: 'You hold ' + pos.q + ' (avg ' + F.usd2(pos.cost / pos.q) + ')' }) : null),
            h('div', { class: 'row wrap' }, q, ui.btn('Buy', () => say(A.buy(k, num(q.value))), 'sm primary'), pos ? ui.btn('Sell', () => say(A.sell(k, num(q.value) || pos.q)), 'sm') : null, pos ? ui.btn('Sell all', () => say(A.sell(k, pos.q)), 'sm ghost') : null));
        }));
    }
    BW.put(box, grid); draw();
    return BW.live.on(draw);
  }

  /* Stock Market gets two tabs */
  const base = BW.views.market.render;
  BW.views.market.render = function (root, arg) {
    let mode = (arg && arg.tab) || 'stocks', cleanup = null;
    const box = h('div'), tabs = h('div', { class: 'row', style: { marginBottom: '12px', maxWidth: '1060px', margin: '0 auto 12px' } });
    function show(m) {
      mode = m; if (cleanup) { cleanup(); cleanup = null; } box.textContent = ''; tabs.textContent = '';
      BW.put(tabs, [['stocks', 'Stocks'], ['assets', 'Metals and bonds']].map(x => h('button', { class: 'seg-b' + (mode === x[0] ? ' on' : ''), type: 'button', text: x[1], onclick: () => show(x[0]) })));
      cleanup = m === 'stocks' ? base(box) : render(box);
      if (m === 'assets') box.firstChild.style.cssText = 'max-width:1060px;margin:0 auto';
    }
    BW.put(root, tabs, box); show(mode);
    return () => { if (cleanup) cleanup(); };
  };
})(window.BW);
