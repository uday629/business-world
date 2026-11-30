/* Business World - what you did on the map changes your online store level (levels 1-4, js/sim_store.js).
   When the level sim starts: finished map goals, the demand and mood of the city you are in, rivals there, your shop sign and the money you earned on the map
   change your starting audience, warm leads, reputation and cash a little (never below 95 percent, so every level stays beatable). During the weeks,
   the season (half strength) moves conversion. The sim shows a "From your map business" card (js/lvmap.js). Headless audits pass no real save, so they are not affected. */
(function (BW) {
  'use strict';
  const F = BW.fmt, mf = BW.mapfx = {}, cl = BW.clamp;
  /* agency (levels 5-7): same idea with the service sector: warm leads, reputation, audience, cash, rivals in your city */
  function agency(s, save) {
    const W = BW.world, notes = [], rows = BW.missions.progress(s.lvl), f = rows.length ? rows.reduce((a, r) => a + Math.min(1, r.cur / Math.max(1, r.n)), 0) / rows.length : 0;
    let warm = 1, aud = 1;
    if (f > 0) { warm *= 1 + .2 * f; aud *= 1 + .12 * f; s.rep = Math.min(100, s.rep + Math.round(4 * f)); notes.push('Map goals ' + Math.round(f * 100) + ' percent done: warm leads +' + Math.round(20 * f) + '%, audience +' + Math.round(12 * f) + '%, reputation +' + Math.round(4 * f) + '.'); }
    const hk = BW.travel ? BW.travel.here() : 'maple', c = W.city(hk);
    if (c) {
      const cf = cl(1 + (c.dem.service - 1) * .4 + (c.mood - 55) / 400, .95, 1.15), rv = BW.realism2 ? BW.realism2.comp(hk).n : 0, rf = cl(1 - .02 * rv, .92, 1);
      warm *= cf * rf; aud *= cf * rf; notes.push(c.short + ': companies ' + (cf > 1.02 ? 'are hiring agencies' : cf < .99 ? 'are cutting marketing budgets' : 'spend as usual') + ' (leads ' + (cf >= 1 ? '+' : '') + Math.round((cf - 1) * 100) + '%)' + (rv ? ', and ' + rv + ' rival firm' + (rv > 1 ? 's' : '') + ' chase the same clients' : '') + '.');
    }
    const earned = (BW.meta ? BW.meta.ct('jobpay') + BW.meta.ct('profit') : 0), bonus = Math.round(Math.min(.35 * earned, .4 * s.cash) / 10) * 10;
    if (bonus >= 10) { s.cash += bonus; notes.push('You put ' + F.usd(bonus) + ' of what you earned on the map into the agency.'); }
    s.warm = Math.round(s.warm * Math.max(.95, warm)); s.aud = Math.round(s.aud * Math.max(.95, aud));
    s.mapnote = notes;
  }
  /* factory (levels 8-10): industry sector. Map goals and city demand lift demand growth, reputation and cash */
  function factory(s, save) {
    const W = BW.world, notes = [], rows = BW.missions.progress(s.lvl), f = rows.length ? rows.reduce((a, r) => a + Math.min(1, r.cur / Math.max(1, r.n)), 0) / rows.length : 0;
    let g = 1;
    if (f > 0) { g *= 1 + .1 * f; s.rep = Math.min(100, s.rep + Math.round(4 * f)); notes.push('Map goals ' + Math.round(f * 100) + ' percent done: customer demand +' + Math.round(10 * f) + '%, reputation +' + Math.round(4 * f) + '.'); }
    const hk = BW.travel ? BW.travel.here() : 'maple', c = W.city(hk);
    if (c) {
      const cf = cl(1 + (c.dem.industry - 1) * .4 + (c.mood - 55) / 400, .95, 1.15), rv = BW.realism2 ? BW.realism2.comp(hk).n : 0, rf = cl(1 - .02 * rv, .92, 1);
      g *= cf * rf; notes.push(c.short + ': factories ' + (cf > 1.02 ? 'are in demand' : cf < .99 ? 'face weak orders' : 'see normal orders') + ' (demand ' + (cf >= 1 ? '+' : '') + Math.round((cf - 1) * 100) + '%)' + (rv ? ', and ' + rv + ' rival firm' + (rv > 1 ? 's' : '') + ' compete for buyers' : '') + '.');
    }
    const earned = (BW.meta ? BW.meta.ct('jobpay') + BW.meta.ct('profit') : 0), bonus = Math.round(Math.min(.35 * earned, .4 * s.cash) / 10) * 10;
    if (bonus >= 10) { s.cash += bonus; notes.push('You put ' + F.usd(bonus) + ' of what you earned on the map into the factory.'); }
    s.grow *= Math.max(.95, g); s.mapnote = notes;
  }
  /* estate (levels 11-13): housing sector. City housing demand moves the rent level, goals lift tenant demand, earnings add cash */
  function estate(s, save) {
    const W = BW.world, notes = [], rows = BW.missions.progress(s.lvl), f = rows.length ? rows.reduce((a, r) => a + Math.min(1, r.cur / Math.max(1, r.n)), 0) / rows.length : 0;
    if (f > 0) { s.mk.fm *= 1 + .08 * f; notes.push('Map goals ' + Math.round(f * 100) + ' percent done: more tenants answer your ads (+' + Math.round(8 * f) + '%).'); }
    const hk = BW.travel ? BW.travel.here() : 'maple', c = W.city(hk);
    if (c) {
      const hf = cl(1 + (c.dem.housing - 1) * .3 + (c.mood - 55) / 500, .95, 1.1);
      s.mk.rx *= hf; notes.push(c.short + ': rents ' + (hf > 1.02 ? 'are rising' : hf < .99 ? 'are soft' : 'are steady') + ' (rent level ' + (hf >= 1 ? '+' : '') + Math.round((hf - 1) * 100) + '%).');
    }
    const earned = (BW.meta ? BW.meta.ct('jobpay') + BW.meta.ct('profit') : 0), bonus = Math.round(Math.min(.35 * earned, .4 * s.cash) / 10) * 10;
    if (bonus >= 10) { s.cash += bonus; notes.push('You put ' + F.usd(bonus) + ' of what you earned on the map into your property fund.'); }
    s.mapnote = notes;
  }
  /* stocks (levels 14-16): the market does not care about your map business, so only your capital grows.
     Up to 35 percent of map earnings (max 10 percent of the level cash) is added to cash AND to the deposit base, so the result ratio is not inflated. */
  function stocks(s, save) {
    const earned = (BW.meta ? BW.meta.ct('jobpay') + BW.meta.ct('profit') : 0), bonus = Math.round(Math.min(.35 * earned, .1 * s.cash) / 10) * 10;
    s.mapnote = [];
    if (bonus >= 10) { s.cash += bonus; s.dep += bonus; s.start += bonus; s.hist[0] = s.cash; s.mapnote.push('You added ' + F.usd(bonus) + ' of what you earned on the map to your trading account. The market itself does not care about your business.'); }
  }
  mf.start = function (s, save) {
    if (!save || !save.progress || !BW.world || !BW.world.ready() || !BW.missions) return;
    if (s.t === 'stocks') return stocks(s, save);
    if (s.t === 'estate') return estate(s, save);
    if (s.t === 'agency') return agency(s, save);
    if (s.t === 'factory') return factory(s, save);
    const W = BW.world, L = BW.LEVELS[s.lvl - 1], notes = [], rows = BW.missions.progress(s.lvl), f = rows.length ? rows.reduce((a, r) => a + Math.min(1, r.cur / Math.max(1, r.n)), 0) / rows.length : 0;
    let aud = 1, warm = 1;
    if (f > 0) { aud *= 1 + .12 * f; warm *= 1 + .2 * f; s.rep = Math.min(100, s.rep + Math.round(4 * f)); notes.push('Map goals ' + Math.round(f * 100) + ' percent done: audience +' + Math.round(12 * f) + '%, warm leads +' + Math.round(20 * f) + '%, reputation +' + Math.round(4 * f) + '.'); }
    const hk = BW.travel ? BW.travel.here() : 'maple', c = W.city(hk);
    if (c) {
      const cf = cl(1 + (c.dem.retail - 1) * .4 + (c.mood - 55) / 400, .95, 1.15), rv = BW.realism2 ? BW.realism2.comp(hk).n : 0, rf = cl(1 - .02 * rv, .92, 1);
      aud *= cf * rf; notes.push(c.short + ': shoppers ' + (cf > 1.02 ? 'are in the mood to buy' : cf < .99 ? 'are holding back' : 'behave normally') + ' (audience ' + (cf >= 1 ? '+' : '') + Math.round((cf - 1) * 100) + '%)' + (rv ? ', and ' + rv + ' rival shop' + (rv > 1 ? 's' : '') + ' take some of them' : '') + '.');
    }
    const sign = W.owned().concat((W.store().ls || []).map(l => W.place(l.place)).filter(Boolean)).find(p => p.kind === 'shop' && p.sign && p.sign.length > 6);
    if (sign) { aud *= 1.03; notes.push('Your shop sign "' + sign.sign + '" brings a few extra visitors (+3%).'); }
    const earned = (BW.meta ? BW.meta.ct('jobpay') + BW.meta.ct('profit') : 0), bonus = Math.round(Math.min(.35 * earned, .4 * s.cash) / 10) * 10;
    if (bonus >= 10) { s.cash += bonus; notes.push('You put ' + F.usd(bonus) + ' of what you earned on the map into the store.'); }
    s.aud = Math.round(s.aud * Math.max(.95, aud)); s.warm = Math.round(s.warm * warm);
    s.mapnote = notes;
  };
  /* the season moves conversion at half strength */
  mf.conv = function (s) { if (!s.mapnote || !BW.realism2) return 1; return 1 + (BW.realism2.season(s.t === 'agency' ? 'service' : s.t === 'factory' ? 'industry' : s.t === 'estate' ? 'housing' : 'retail') - 1) * .5; };
})(window.BW);
