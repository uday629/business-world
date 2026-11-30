/* Business World - empire: market share, your own prices, monopoly and the government.
   The more of one kind of business you own in a city (value share), the more power you have over its prices. All numbers are GAME values:
   - price level per city and sector, 60 to 200 percent of the market price (default 100). Demand falls when you raise the price: with a small share a rise loses
     money, with a big share it earns (elasticity 2.4 at 0 share down to 0.2 at 100 share). A price below 100 sells more (up to +25 percent) but costs margin.
   - Above the share limit set by the competition law (35 / 50 / 70 percent for strict / normal / weak), or with prices far above normal, the police open a
     monopoly or price-gouging case (js/power.js). Lose it and a forced sale follows. Lawyers, politicians (laws), and the President can change the result.
   - High prices where you hold a big share make people angry (city mood falls); low prices push small rivals out. The President can cap prices by decree. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, E = BW.empire = {};
  const WD = () => BW.world, cl = BW.clamp, now = () => BW.live.W().h;
  const SEC = { retail: 'Retail', service: 'Services', industry: 'Industry', housing: 'Housing', farm: 'Farming' };
  const UPKEEP = .016;
  E.upkeepDay = 0;
  const KCOST = .55; /* share of the sales price that is the cost of goods */
  const st = () => { const s = WD().store(); return s ? (s.emp || (s.emp = { px: {}, cap: {}, mil: {}, next: {} })) : null; };
  const key = (c, s) => c + '|' + s;
  const sectorOf = p => { const k = WD().kind(p.kind); return k ? k.sector : null; };

  /* value share of a sector in a city that belongs to you (0 to 1) */
  E.share = function (city, sec) {
    const W = WD(); let own = 0, tot = 0;
    W.places(city).forEach(p => { if (sectorOf(p) !== sec) return; const v = W.value(p); tot += v; if (p.owner === W.PLAYER) own += v; });
    return tot > 0 ? own / tot : 0;
  };
  /* highest share allowed before the competition office looks at you */
  E.limit = () => [.7, .5, .35][BW.power ? BW.power.law('antitrust') : 1];
  E.px = function (city, sec) {
    const s = st(); if (!s) return 1; const k = key(city, sec), c = s.cap[k], v = s.px[k] != null ? s.px[k] : 1;
    return c && c.until > now() ? Math.min(v, c.max) : v;
  };
  E.setPx = function (city, sec, v) { const s = st(); s.px[key(city, sec)] = cl(Math.round(v * 100) / 100, .6, 2); BW.save.commit(); };
  /* demand elasticity: a big share means customers have nowhere else to go */
  const elast = sh => cl(2.4 - 2.2 * sh, .2, 2.4);
  /* income multiplier for one place you run (1 at market price). units = px^-e (at most +25 percent), income = (price - cost) x units / (1 - cost) */
  E.mult = function (p) {
    const sec = sectorOf(p); if (!sec || !p.run) return 1;
    const px = E.px(p.city, sec); if (Math.abs(px - 1) < .005) return 1;
    const u = Math.min(1.25, Math.pow(px, -elast(E.share(p.city, sec))));
    return cl((px - KCOST) * u / (1 - KCOST), .2, 3);
  };

  const news = (title, body, k, city) => { const W = WD(); try { W.event({ type: 'empire', city: city, title: title, body: body, k: k || 'y', hours: 96, label: 'Market power', icon: 'mark', kind: 'biz' }); } catch (e) { /* world not ready */ } };
  const MILE = [.25, .4, .6, .8];

  function daily() {
    const W = WD(), s = st(); if (!s || !W.ready() || !BW.power) return;
    /* upkeep and property tax: 1.6 percent of the value of everything you own, per year (GAME). Unpaid upkeep becomes tax debt */
    const all = W.owned(); if (all.length) { const val = all.reduce((a, p) => a + W.value(p), 0), cost = val * UPKEEP / 365, w = BW.bank.w(); E.upkeepDay = cost; if (w.hand >= cost) w.hand -= cost; else { const T = BW.econ.tax(); T.debt = (T.debt || 0) + cost - Math.max(0, w.hand); w.hand = 0; } } else E.upkeepDay = 0;
    const owned = new Set(); W.owned().forEach(p => { const sc = sectorOf(p); if (sc) owned.add(p.city + '|' + sc); });
    owned.forEach(k => {
      const [city, sec] = k.split('|'), c = W.city(city), sh = E.share(city, sec), px = E.px(city, sec), lim = E.limit(), h0 = now();
      /* milestones: news when you cross 25, 40, 60 and 80 percent */
      const m = MILE.filter(x => sh >= x).length, was = s.mil[k] || 0;
      if (m > was) { s.mil[k] = m; news('One owner holds ' + Math.round(sh * 100) + ' percent of ' + SEC[sec].toLowerCase() + ' in ' + c.short, 'Customers and small owners are watching who sets the prices now. The competition office reads the numbers too.', m >= 3 ? 'r' : 'y', city); if (m >= 1 && BW.meta) BW.meta.note('share25'); }
      else if (m < was) s.mil[k] = m;
      /* people dislike high prices from a dominant owner */
      if (px > 1.12 && sh > .3 && c) WD().setCity(city, { mood: Math.max(8, c.mood - (px - 1) * sh * 2.2) });
      /* low prices drive small rivals away */
      if (px < .92 && sh > .15 && BW.realism2 && Math.random() < .05) { const x = BW.realism2.comp(city); if (x.n > 0) { x.n--; news('A small rival gives up in ' + c.short, 'It could not match the prices of a bigger owner. Customers now have one choice less.', 'g', city); } }
      /* the President can cap prices when anger and prices are both high */
      if (px > 1.3 && sh > .4 && c && c.mood < 35 && !(s.cap[k] && s.cap[k].until > h0) && Math.random() < .04) { s.cap[k] = { max: 1.1, until: h0 + 24 * 60 }; news('President Ashford caps ' + SEC[sec].toLowerCase() + ' prices in ' + c.short, 'A decree for 60 days: no owner may charge more than 10 percent above the normal price. Angry customers wrote to the President.', 'r', city); BW.ui.toast('The President capped your prices in ' + c.short + ' for 60 days.', 'bad'); }
      /* the police: share above the limit, or gouging */
      if (h0 < (s.next[k] || 0)) return;
      const over = Math.max(0, sh - lim), gouge = px > 1.35 && sh > .35;
      let p = 0, type = 'antitrust';
      if (over > 0) p = .015 + over * .12 + Math.max(0, px - 1) * .05; else if (gouge) { p = .012; type = 'gouging'; }
      if (p > 0 && BW.power.state().cases.some(x => x.type === type && x.state !== 'closed')) p = 0;
      if (p > 0 && Math.random() < Math.min(.25, p)) {
        s.next[k] = h0 + 24 * 30;
        BW.power.openCase(type, { guilty: type === 'gouging' ? Math.random() < .7 : true, mul: type === 'antitrust' ? (1 + over * 3) * [.5, 1, 1.6][BW.power.law('antitrust')] : 1, remedy: type === 'antitrust' ? { city: city, sec: sec } : null });
        news('Competition office opens an investigation in ' + c.short, type === 'antitrust' ? 'The owner of most ' + SEC[sec].toLowerCase() + ' businesses is accused of using his market share against customers.' : 'Customers say prices jumped far above fair levels with nowhere else to shop.', 'r', city);
      }
    });
    /* lift a forced remedy flag after the cap ends */
    Object.keys(s.cap).forEach(k => { if (s.cap[k].until <= now()) delete s.cap[k]; });
  }
  /* a lost monopoly case: the court orders you to sell your biggest place in that market (at 70 percent of its value) */
  E.remedy = function (c) {
    const W = WD(), r = c.remedy; if (!r) return;
    const mine = W.owned().filter(p => p.city === r.city && sectorOf(p) === r.sec).sort((a, b) => W.value(b) - W.value(a));
    if (!mine.length) return; const p = mine[0], buyer = W.people(r.city)[0], got = Math.round(W.value(p) * .7);
    W.setPlace(p.id, { owner: buyer ? buyer.id : null, run: false, staff: [], apps: [], hiring: 0, tenant: null, offer: 'none' });
    BW.bank.w().hand += got; ui.refreshTop();
    news('Court orders a forced sale in ' + W.city(r.city).short, 'To restore competition, ' + p.name + ' must be sold. The owner receives ' + F.usd(got) + ', below its value.', 'r', r.city);
    ui.toast('Forced sale: ' + p.name + ' for ' + F.usd(got) + '.', 'bad');
  };

  /* ---------- panel (inside Goals, Your empire) ---------- */
  E.panel = function () {
    const W = WD(), rows = []; const seen = {};
    W.owned().forEach(p => { const sc = sectorOf(p); if (sc) seen[p.city + '|' + sc] = 1; });
    Object.keys(seen).map(k => { const [city, sec] = k.split('|'); return { city: city, sec: sec, sh: E.share(city, sec) }; }).sort((a, b) => b.sh - a.sh).slice(0, 8).forEach(r => {
      const lab = h('span', { class: 'small muted' }), pxEl = h('b', { class: 'small' });
      const draw = () => { const px = E.px(r.city, r.sec), sh = E.share(r.city, r.sec), lim = E.limit(), c = WD().city(r.city);
        pxEl.textContent = Math.round(px * 100) + '%';
        lab.textContent = Math.round(sh * 100) + '% of ' + SEC[r.sec].toLowerCase() + ' in ' + c.short + ' (limit ' + Math.round(lim * 100) + '%)' + (sh >= lim ? ' | investigation risk' : px > 1.12 && sh > .3 ? ' | customers are angry' : ''); };
      draw();
      rows.push(h('div', { class: 'gp-rk' }, lab, h('span', { class: 'grow' }), ui.btn('-5', () => { E.setPx(r.city, r.sec, E.px(r.city, r.sec) - .05); draw(); }, 'sm ghost'), pxEl, ui.btn('+5', () => { E.setPx(r.city, r.sec, E.px(r.city, r.sec) + .05); draw(); }, 'sm ghost')));
    });
    const up = E.upkeepDay ? h('div', { class: 'small muted', text: 'Upkeep and property tax: about ' + F.usd(E.upkeepDay * 30) + ' a month for everything you own.' }) : null;
    if (!rows.length) return up;
    return h('div', null, h('div', { class: 'small', text: 'Market power: your share and your prices. A big share lets you charge more, and draws the police.' }), rows, up);
  };

  if (BW.bus) BW.bus.on('day', () => { try { daily(); } catch (e) { console.error('empire', e); } });
})(window.BW);
