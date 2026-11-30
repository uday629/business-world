/* Business World - news and social influence. Turns simulation events into news items with a sentiment,
   and sentiment moves the world: company reputation, market trend, and the fair value of listed stocks
   in the same sector (BW.LISTED + js/marketx.js). In the browser notable items also go out through
   world.event() (news + FaceBiz post + map pin), rate limited per game day. */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const MD = sim.media = {};
  let st = null;

  const TM = () => BW.TUNE.media;
  core.register('init', 'media', function () { st = core.mod('media'); st.feed = st.feed || []; st.fvm = st.fvm || {}; st.out = st.out || [0, 0]; }, 16);

  const O = () => sim.ops, N = () => sim.npc;
  const label = s => (BW.TUNE.sectors[s] ? BW.TUNE.sectors[s].label : s || 'business');
  const cityName = c => (BW.CITIES && BW.CITIES[c] ? BW.CITIES[c].name : c || 'the region');
  function who(id) { if (id === 'P') return (BW.save && BW.save.d && BW.save.d.name) || 'You'; const p = N() && N().get(id); return p ? p.n : id || 'An investor'; }
  function coName(id) { const c = O() && O().get(id); return c ? c.n : id; }
  function coOf(id) { return O() && O().get(id); }

  /* sim sector -> words that match BW.LISTED sector text */
  const SEC = {
    retail: /retail|marketplace|discount/i, online: /online|software|marketplace|streaming/i, agency: /advertis|media|tabloid|pictures/i,
    factory: /industr|steel|motor|manufact|food|freight|mining/i, estate: /estate|realty|housing/i, finance: /bank|insur|capital|credit|holding|trust/i
  };
  MD.tickers = function (sector) {
    const re = SEC[sector]; if (!re || !BW.LISTED) return [];
    return BW.LISTED.filter(c => re.test(c.sector)).map(c => c.tk);
  };

  /* ---------- sim event -> news ---------- */
  const W = {
    BUSINESS_CREATED: e => ({ title: who(e.ent.owner) + ' opens ' + coName(e.ent.company), text: 'A new ' + label(e.ctx.sector).toLowerCase() + ' business opened in ' + cityName(e.ent.city) + '.', sent: 0.2, sector: e.ctx.sector, minor: e.ent.owner !== 'P' }),
    COMPETITOR_ENTERED_MARKET: e => ({ title: 'New rival in ' + cityName(e.ent.city) + ' ' + label(e.ctx.sector).toLowerCase(), text: coName(e.ent.company) + ' now competes with ' + e.ctx.rivals.length + ' existing business' + (e.ctx.rivals.length > 1 ? 'es' : '') + '.', sent: -0.1, sector: e.ctx.sector, minor: true }),
    PRICE_WAR: e => ({ title: 'Price war in ' + cityName(e.ent.city), text: coName(e.ent.company) + ' cut prices hard. Rivals feel the squeeze, shoppers love it.', sent: -0.3, sector: e.ctx.sector }),
    ACQUISITION: e => { const c = coOf(e.ent.company); return { title: who(e.ent.buyer) + ' buys ' + coName(e.ent.company), text: 'The deal values the business at $' + Math.round(e.ctx.price).toLocaleString('en-US') + '.', sent: 0.3, sector: c && c.s }; },
    ACQUISITION_OFFER: e => ({ title: who(e.ent.from) + ' wants to buy ' + coName(e.ent.company), text: 'Offer on the table: $' + Math.round(e.ctx.price).toLocaleString('en-US') + '.', sent: 0.1, player: true, nopub: true }),
    BUSINESS_CLOSED: e => { const c = coOf(e.ent.company); return { title: coName(e.ent.company) + ' closes its doors', text: 'Owner ' + who(e.ent.owner) + ' shut the business' + (e.cause ? ' (' + String(e.cause).toLowerCase().replace(/_/g, ' ') + ')' : '') + '.', sent: -0.4, sector: c && c.s, minor: e.ent.owner !== 'P' }; },
    BUSINESS_BANKRUPTCY: e => ({ title: who(e.ent.owner) + ' declared bankrupt', text: 'Creditors recovered $' + Math.round(e.ctx.recovered).toLocaleString('en-US') + ' of $' + Math.round(e.ctx.owed).toLocaleString('en-US') + ' owed.', sent: -0.7 }),
    LOAN_DEFAULTED: e => ({ title: who(e.ent.owner) + ' misses loan payments', text: 'Banks are worried: $' + Math.round(e.ctx.owed).toLocaleString('en-US') + ' is overdue.', sent: -0.5 }),
    SUPPLIER_FAILED: e => ({ title: 'Supply trouble in ' + cityName(e.ent.city), text: 'A major supplier is down for about ' + e.ctx.days + ' days. Shelves may run empty.', sent: -0.3, city: e.ent.city }),
    PARTNER_BETRAYED_PLAYER: e => ({ title: who(e.ent.npc) + ' breaks the deal', text: who(e.ent.npc) + ' opened a rival ' + label(e.ctx.sector).toLowerCase() + ' business in ' + cityName(e.ent.city) + ' despite the partnership.', sent: -0.6, sector: e.ctx.sector, player: true }),
    DEAL_SIGNED: e => ({ title: who(e.ent.a) + ' and ' + who(e.ent.b) + ' sign a deal', text: 'A partnership for ' + label(e.ctx.sector).toLowerCase() + ' in ' + cityName(e.ent.city) + '.', sent: 0.3, sector: e.ctx.sector }),
    MISSION_OFFERED: e => ({ title: 'New mission: ' + e.ctx.title, text: 'Reward $' + Math.round(e.ctx.reward).toLocaleString('en-US') + '.', sent: 0, player: true, nopub: true }),
    MISSION_DONE: e => ({ title: 'Mission complete: ' + e.ctx.title, text: 'Reward paid: $' + Math.round(e.ctx.reward).toLocaleString('en-US') + '.', sent: 0, player: true }),
    EVENT: e => ({ title: e.ctx.title, text: e.ctx.text, sent: core.num(e.ctx.sent), sector: e.ent.sector, city: e.ent.city })
  };

  MD.publish = function (it, ev) {
    const sentM = core.clamp(core.num(it.sent), -1, 1);
    const n = { id: core.uid('nw'), t: core.state().h, title: String(it.title || ''), text: String(it.text || ''), sent: sentM, ev: ev ? ev.id : null, type: ev ? ev.type : 'NEWS', ent: ev ? ev.ent : {}, p: it.player || (ev && JSON.stringify(ev.ent).indexOf('"P"') >= 0) ? 1 : 0 };
    st.feed.push(n); if (st.feed.length > TM().feedMax) st.feed.shift();
    influence(n, it, ev);
    core.emit('NEWS_PUBLISHED', { news: n.id, company: n.ent.company || null, city: n.ent.city || it.city || null }, ev ? ev.type : null, { sent: sentM, title: n.title });
    forward(n, it, ev);
    return n;
  };

  /* sentiment moves the world */
  function influence(n, it, ev) {
    const s = n.sent, t = TM();
    if (!s) return;
    const co = ev && ev.ent && ev.ent.company ? coOf(ev.ent.company) : null;
    if (co) co.rep = core.clamp(core.num(co.rep, 1) + s * t.repPerSent, 0.2, 2);
    const city = (co && co.c) || it.city || (ev && ev.ent && ev.ent.city), sector = (co && co.s) || it.sector;
    if (city && sector && sim.market && !it.minor) {
      const m = sim.market.get(city, sector);
      if (m) m.tr = core.clamp(m.tr + s * t.trendPerSent, BW.TUNE.bounds.trend[0], BW.TUNE.bounds.trend[1]);
    }
    if (sector && !it.minor && Math.abs(s) >= t.stockMinSent) {
      MD.tickers(sector).forEach(tk => {
        const f = Math.exp(s * t.fvPerSent);
        st.fvm[tk] = core.clamp(core.num(st.fvm[tk], 1) * f, t.fvBounds[0], t.fvBounds[1]);
        const mx = BW.marketx && BW.marketx.state && BW.marketx.state();
        if (mx && mx.fv && mx.fv[tk]) mx.fv[tk] *= f;
        core.emit('STOCK_PRICE_CHANGED', { ticker: tk }, n.type, { fvMult: Math.round(f * 1e4) / 1e4, news: n.id });
      });
    }
  }

  /* browser: notable items reach the real news feed, FaceBiz and the map (rate limited per game day) */
  function forward(n, it, ev) {
    if ((it.nopub && !n.p) || core.state().quiet) return;
    if (!BW.world || typeof BW.world.event !== 'function' || !BW.live) return;
    const d = core.day();
    if (st.out[0] !== d) st.out = [d, 0];
    if (!n.p && (it.minor || st.out[1] >= TM().forwardPerDay)) return;
    st.out[1]++;
    const city = (ev && ev.ent && (ev.ent.city || (coOf(ev.ent.company) || {}).c)) || it.city || null;
    try { BW.world.event({ type: 'sim', title: n.title, body: n.text, city: BW.CITIES && BW.CITIES[city] ? city : null, k: n.sent < -0.2 ? 'r' : n.sent > 0.2 ? 'g' : 'y', src: 'BW Business Daily', data: { sim: n.id } }); }
    catch (e) { if (typeof console !== 'undefined') console.error('[media] forward', e); }
  }

  core.on('*', ev => {
    const f = W[ev.type]; if (!f) return;
    let it = null;
    try { it = f(ev); } catch (e) { it = null; }
    if (it && it.title) MD.publish(it, ev);
  });

  MD.feed = (q, n) => { q = q || {}; return st.feed.filter(x => (!q.player || x.p) && (!q.company || x.ent.company === q.company)).slice(-(n || 30)).reverse(); };
  MD.fv = tk => core.num(st.fvm[tk], 1);
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
