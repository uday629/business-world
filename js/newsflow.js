/* Business World - a steady flow of news. Every 1 to 4 game hours one new item arrives (about 8 a day), mixed:
   market (index, big movers, sectors: from the real prices in js/live.js), business (city demand, places for sale, owners, scam warnings: from the real world data),
   city life (weather, sports, roads, festivals) and general news (science, health, culture, transport, education). The texts come from small grammars (js/textgen.js)
   so they rarely repeat. About a third are also posted in FaceBiz by a reporter. All people, teams and events are made up. Numbers of items are GAME values. */
(function (BW) {
  'use strict';
  const nf = BW.newsflow = {}, tg = BW.tg, F = BW.fmt;
  const WD = () => BW.world, LW = () => BW.live.W();
  const rint = (a, b) => Math.floor(a + Math.random() * (b - a + 1)), rnd = (a, b) => a + Math.random() * (b - a), pick = (a, k) => tg.pick(a, k);
  const st = () => { const s = WD().store(); return s ? (s.nf || (s.nf = { next: 0, idx: 0, n: 0 })) : null; };
  const pct = x => (Math.abs(x) * 100).toFixed(1) + '%';
  const MASCOT = ['Foxes', 'Rockets', 'Miners', 'Pilots', 'Herons', 'Bears', 'Comets', 'Sailors', 'Wolves', 'Falcons', 'Rangers', 'Cyclones'];
  const SPORT = ['basketball', 'baseball', 'football', 'hockey', 'soccer'];
  const SEC = { retail: 'Retail', service: 'Services', industry: 'Industry', housing: 'Housing', farm: 'Farming' };

  const GEN = {
    weather: ['{city} braces for {wx} this weekend, the weather service says.', '{wx} hits {city}: schools open late and buses run slower.', 'Forecast for {city}: {wx}, then a clear week.', 'Farmers near {city} welcome {wx} after a dry month.', 'A {wx} warning is in force for {city} until tomorrow morning.'],
    scamw: ['fake wholesale', 'pyramid-scheme', 'guaranteed-return fund', 'permit-fee', 'overpayment refund', 'login-phishing', 'fake franchise', 'pay-to-work'],
    wx: ['heavy rain', 'a heat wave', 'strong winds', 'an early frost', 'thick fog', 'a late snowfall', 'a thunderstorm', 'a cold snap'],
    sport: ['The {city} {m1} beat the {c2} {m2} {s1}-{s2} in {sp}, with a late goal that sent the crowd home happy.', '{c2} {m2} win away: {city} {m1} lose {s2}-{s1} in front of a full stadium.', 'The {city} {m1} sign a new coach after a poor run, the club says.', 'A packed arena in {city} sees the {m1} edge the {c2} {m2} {s1}-{s2}.', 'Youth {sp} league opens in {city} with 40 teams, more than ever.'],
    road: ['Roadworks on the main road in {city} start Monday and last three weeks. Expect delays.', 'The {city} bridge reopens a week early after repairs.', 'A water pipe burst closes a street in {city} for a day.', 'Bus fares in {city} stay unchanged this year, the council says.', 'A new bike lane opens in {city}. Shops on the street are watching sales.', '{city} airport adds a morning flight after a busy season.'],
    fest: ['{city} food festival opens with 60 stalls and a line down the street.', 'The {city} summer fair draws a record crowd, say the organizers.', 'A free open-air concert fills a park in {city} on Saturday.', 'The {city} farmers market adds a second day because of demand.', 'Art walk in {city}: forty studios open their doors tonight.', 'A parade through {city} marks the town\'s anniversary.'],
    school: ['Teachers and the school board in {city} agree a new budget for next year.', '{city} library reopens after repairs with longer hours.', 'A {city} school wins a regional science contest with a water-saving design.', 'Parents in {city} ask for a safer crossing at the elementary school.', 'University in {city} announces more places for evening students.'],
    health: ['A {city} clinic offers free checks this week, and queues form early.', 'Doctors in {city} remind people to get a flu shot before winter.', 'Hospital in {city} opens a new children\'s wing with 30 beds.', 'Researchers say a daily walk of 30 minutes cuts the risk of many illnesses, a study of 5,000 people finds.', 'A {city} gym chain starts free classes for people over 60.'],
    sci: ['Engineers say a new battery design could last twice as long. It needs testing.', 'A team at a {city} university builds a cheap water filter for villages.', 'Astronomers announce a bright comet visible to the naked eye next month.', 'A drone survey maps a large field in a day instead of a week, farmers say.', 'Scientists find a way to recycle more plastic into new bottles. Plants are watching the cost.'],
    culture: ['A film shot in {city} opens to long lines. Local cafes sell out of popcorn coffee.', 'The {city} museum adds an evening opening on Fridays.', 'A {city} band tops the streaming charts for a week.', 'Street artists paint a long wall in {city}. The council says it will stay.', 'The {city} theater announces a season of five new plays.'],
    crime: ['Police in {city} warn about {scam} messages. Never pay before you check who is asking.', 'A {city} shop owner reports a fake {scam} call. Police say it is a known trick.', 'Detectives arrest two men in {city} over a {scam} case worth thousands.', 'A fraud warning goes out in {city}: {scam} offers are on the rise.'],
    shopnews: ['Owner {pn} of {pl} in {city} says business is {mood} this week.', '{pl} in {city} cuts opening hours after a {mood} month, says {pn}.', 'Customers line up outside {pl} in {city}: {pn} says it is the best week in a year.', '{pn} of {pl}: "{quote}"'],
    quote: ['People spend, but they ask for the price twice.', 'Good staff are the hardest thing to find right now.', 'Rent is the cost that never sleeps.', 'We keep a small stock and reorder often.', 'I check my numbers every evening, even when I am tired.'],
    mood: ['busy', 'slow', 'steady', 'better than last year', 'harder than last year', 'unusually quiet'],
    demand_up: ['{sec} demand is strong in {city}: owners say they cannot hire fast enough.', 'Owners in {city} report more customers for {secl}. Rents on the main street are rising.', 'Business is busy for {secl} in {city}: new customers every week.', '{city} is buying: {secl} owners call it the best season in a while.'],
    demand_dn: ['{sec} is weak in {city}: customers hold back and shops cut prices.', 'Shoppers in {city} are careful: {secl} owners report slower weeks.', 'Fewer customers for {secl} in {city}. Some owners cut hours.', 'Prices for {secl} soften in {city} as demand cools.']
  };
  const tgl = (sym, ctx) => tg.expand(GEN, sym, ctx);
  const cityPick = () => { const W = WD(), cs = W.cities(); if (Math.random() < .3 && BW.travel) { const c = W.city(BW.travel.here()); if (c) return c; } return cs[Math.floor(Math.random() * cs.length)]; };
  const rep = () => { const ids = Object.keys(BW.POWER ? BW.POWER.people : {}).filter(i => BW.POWER.people[i].kind === 'rep'); return ids[Math.floor(Math.random() * ids.length)]; };
  const img = c => (BW.power && BW.power.img ? BW.power.img(c) : '') || undefined;

  /* each maker returns { text, k, cat } or null */
  const MAKE = {
    market() {
      const all = BW.live.all(), w = LW(); if (!all.length) return null; const s = st(), idx = BW.live.index(), r = Math.random();
      if (r < .35) { const prev = s.idx || idx, ch = idx / prev - 1; s.idx = idx; if (Math.abs(ch) < .0008) return { text: pick(['Stocks drift sideways', 'A quiet hour on the market', 'The market index barely moves', 'Traders sit on their hands'], 'ms') + ': the index is ' + idx.toFixed(0) + ', little changed. ' + pick(['Traders wait for the next big story.', 'Volume is thin.', 'Everyone is watching the next announcement.'], 'ms2'), k: '', cat: 'desk' };
        return { text: 'Stocks ' + (ch > 0 ? pick(['rise', 'climb', 'gain ground'], 'mu') : pick(['fall', 'slip', 'lose ground'], 'md')) + ': the market index is ' + (ch > 0 ? 'up ' : 'down ') + pct(ch) + ' at ' + idx.toFixed(0) + '. ' + pick(['Volume is light.', 'Traders say the move is cautious.', 'Analysts call it a normal day.', 'Buyers outnumber sellers.'], 'mx'), k: ch > 0 ? 'g' : 'r', cat: ch > 0 ? 'surge' : 'crash' }; }
      if (r < .7) { const l = all.filter(c => w.co[c.tk]).map(c => ({ c: c, ch: BW.live.chg(c.tk) })).sort((a, b) => Math.abs(b.ch) - Math.abs(a.ch)); const t = l[0]; if (!t || Math.abs(t.ch) < .004) return null;
        return { text: t.c.name + ' ' + (t.ch > 0 ? pick(['jumps', 'climbs', 'rallies'], 'cu') : pick(['slides', 'drops', 'sinks'], 'cd')) + ' ' + pct(t.ch) + ' today. ' + pick(['Traders point to heavy buying.', 'No news from the company, which makes some nervous.', 'The sector is moving with it.', 'Analysts are reviewing their targets.'], 'cn'), k: t.ch > 0 ? 'g' : 'r', tk: t.c.tk, cat: t.ch > 0 ? 'surge' : 'crash' }; }
      const sec = {}; all.forEach(c => { if (!w.co[c.tk]) return; (sec[c.sector] = sec[c.sector] || []).push(BW.live.chg(c.tk)); });
      const e = Object.keys(sec).map(k => ({ k: k, v: sec[k].reduce((a, b) => a + b, 0) / sec[k].length })).sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0]; if (!e || Math.abs(e.v) < .003) return null;
      return { text: String(e.k).replace(/^./, m => m.toUpperCase()) + ' stocks ' + (e.v > 0 ? 'lead the market' : 'drag the market') + ', ' + (e.v > 0 ? 'up' : 'down') + ' about ' + pct(e.v) + ' on average.', k: e.v > 0 ? 'g' : 'r', cat: 'desk' };
    },
    business() {
      const W = WD(), c = cityPick(), r = Math.random(), places = W.places(c.key);
      if (r < .3) { const sc = ['retail', 'service', 'industry', 'housing', 'farm'].map(s => ({ s: s, v: c.dem[s] })).sort((a, b) => Math.abs(b.v - 1) - Math.abs(a.v - 1))[0]; if (Math.abs(sc.v - 1) < .08) return null;
        return { text: tgl(sc.v > 1 ? 'demand_up' : 'demand_dn', { city: c.short, sec: SEC[sc.s], secl: SEC[sc.s].toLowerCase() }), k: sc.v > 1 ? 'g' : 'r', cat: sc.s === 'housing' ? 'rent' : sc.s === 'farm' ? 'farm' : sc.s === 'industry' ? 'factory' : 'retail' }; }
      if (r < .55) { const p = places.filter(x => x.offer === 'sale' && x.owner !== W.PLAYER && W.kind(x.kind) && W.kind(x.kind).sector)[0] ? pick(places.filter(x => x.offer === 'sale' && x.owner !== W.PLAYER && W.kind(x.kind) && W.kind(x.kind).sector), 'sale') : null; if (!p) return null;
        return { text: pick(['For sale in ' + c.short + ': ' + p.name + ', asking ' + F.usd(W.price(p)) + '.', p.name + ' in ' + c.short + ' goes on the market at ' + F.usd(W.price(p)) + '. Agents expect interest.', 'The owner of ' + p.name + ' in ' + c.short + ' wants ' + F.usd(W.price(p)) + '. Buyers are asking about the papers.'], 'sale'), k: '', cat: 'rent' }; }
      if (r < .85) { const p = pick(places.filter(x => x.owner && x.owner !== W.PLAYER && W.person(x.owner) && W.kind(x.kind) && W.kind(x.kind).sector), 'shopn'); if (!p) return null; const o = W.person(p.owner);
        return { text: tgl('shopnews', { city: c.short, pl: p.name, pn: o.name, mood: pick(GEN.mood, 'mood'), quote: pick(GEN.quote, 'quote') }), k: '', cat: 'retail' }; }
      const f = pick(BW.OFFERX.FAKE, 'fk'); return { text: 'Police warn about "' + f.title.replace(/\{prod\}/g, 'goods').toLowerCase() + '" messages sent to small owners in ' + c.short + '. ' + f.why, k: 'y', cat: 'scam' };
    },
    city() {
      const c = cityPick(), r = Math.random(); const cc = WD().cities(); const c2 = cc[Math.floor(Math.random() * cc.length)];
      const ctx = { city: c.short, wx: pick(GEN.wx, 'wx'), m1: pick(MASCOT, 'm1'), m2: pick(MASCOT, 'm2'), c2: c2.short, s1: rint(1, 5), s2: rint(0, 3), sp: pick(SPORT, 'sp') };
      if (ctx.s1 <= ctx.s2) ctx.s1 = ctx.s2 + rint(1, 3);
      const sym = r < .22 ? 'weather' : r < .44 ? 'sport' : r < .64 ? 'road' : 'fest';
      return { text: tgl(sym, ctx), k: '', cat: 'city' };
    },
    general() {
      const c = cityPick(), r = Math.random(), sym = r < .2 ? 'school' : r < .4 ? 'health' : r < .6 ? 'sci' : r < .8 ? 'culture' : 'crime';
      return { text: tgl(sym, { city: c.short, scam: pick(GEN.scamw, 'scw') }), k: '', cat: sym === 'crime' ? 'crime' : 'city' };
    }
  };
  const WEIGHT = [['market', .26], ['business', .3], ['city', .22], ['general', .22]];

  nf.tick = function () {
    const s = st(), w = LW(); if (!s || !w || !WD().ready()) return;
    if (!s.next) { s.next = w.h + rint(1, 3); return; }
    if (w.h < s.next) return;
    s.next = w.h + rint(1, 4);
    let r = Math.random(), key = 'market'; for (const e of WEIGHT) { if (r < e[1]) { key = e[0]; break; } r -= e[1]; }
    let n = null; try { n = MAKE[key](); } catch (e) { console.error('newsflow', e); }
    if (!n || !n.text) return;
    s.rc = s.rc || []; if (s.rc.indexOf(n.text) >= 0) return; s.rc.push(n.text); if (s.rc.length > 40) s.rc.shift();
    BW.live.newsRaw(n.text, n.k || '', n.tk || null, img(n.cat));
    s.n++;
    if (Math.random() < .33 && BW.POWER) { const id = rep(); if (id) BW.live.postRaw(0, { who: 'pw:' + id, text: n.text, kind: 'news', img: img(n.cat), ch: BW.POWER.people[id].ch }); }
  };
  if (BW.bus) BW.bus.on('hour', () => { try { nf.tick(); } catch (e) { console.error('newsflow', e); } });
})(window.BW);
