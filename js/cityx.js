/* Business World - city life and city intelligence.
   1. Dynamics: every game day each city drifts (mood, danger, demand per sector). Now and then a city event happens (boom, slump,
      strike, scam wave, new plant, grant...) and a pop-up opportunity appears on the map. Both go out through world.event, so they
      become news, a FaceBiz post, a Boogle city card and a map pin together.
   2. Voices: 10 to 50 people per city "post" what they want, like, hate, lack. Generated from the real city state (plus about 20 percent
      noise), different every week and for every save. Only a name and a photo: no profile, so faces and names may repeat anywhere.
   3. Boogle pages: `city` (market research report) and `cities` (all cities). FaceBiz and news cards get a location bar with "Go to map".
   All numbers are GAME values. Data: js/world.js, data/worlddef.js. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, D = BW.WORLDDEF, cx = BW.cityx = {};
  const WD = () => BW.world, LW = () => BW.live.W();
  const hash = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const week = () => Math.floor(LW().h / (24 * 7));
  const rg = key => new BW.RNG((LW().seed ^ hash(key)) >>> 0);
  const cl = BW.clamp, r2 = x => Math.round(x * 100) / 100;
  const SEC = { retail: 'shopping', service: 'marketing and services', industry: 'factory work', housing: 'housing', farm: 'farming' };

  /* ---------- dynamics ---------- */
  const EV = [
    { w: 3, s: 'retail', d: .18, m: 3, t: c => 'Shoppers are back in ' + c.short, b: c => 'Weekend crowds are bigger and tills are busy across ' + c.short + '. Shop owners say stock is selling out.', k: 'g' },
    { w: 3, s: 'retail', d: -.16, m: -3, t: c => 'Spending slows in ' + c.short, b: c => 'Shops in ' + c.short + ' report quiet weeks. Customers are saving and waiting for sales.', k: 'r' },
    { w: 3, s: 'housing', d: .18, m: -3, t: c => 'Rents jump in ' + c.short, b: c => 'Landlords in ' + c.short + ' are raising rents as new workers arrive. Few homes are left to rent.', k: 'y' },
    { w: 2, s: 'housing', d: -.17, m: 0, t: c => 'Home prices soften in ' + c.short, b: c => 'More homes sit unsold in ' + c.short + '. Sellers are cutting asking prices.', k: 'r' },
    { w: 2, s: 'industry', d: .2, m: 4, t: c => 'New plant to open near ' + c.short, b: c => 'A new plant near ' + c.short + ' will need hundreds of workers and local suppliers.', k: 'g' },
    { w: 2, s: 'industry', d: -.18, m: -5, t: c => 'Layoffs rumored in ' + c.short, b: c => 'Factory workers in ' + c.short + ' say shifts are being cut. Companies deny it for now.', k: 'r' },
    { w: 2, s: 'retail', d: -.12, m: -6, t: c => 'Delivery strike hits ' + c.short, b: c => 'Drivers walked out in ' + c.short + '. Shelves run thin and shops wait for stock.', k: 'r' },
    { w: 2, s: null, d: 0, m: 0, v: 10, t: c => 'Police warn of a scam wave in ' + c.short, b: c => 'Officers in ' + c.short + ' say fake sellers are taking deposits and vanishing. Check papers before you pay.', k: 'r' },
    { w: 2, s: 'retail', d: .1, m: 8, t: c => 'Festival fills the streets of ' + c.short, b: c => 'Thousands of visitors are spending in ' + c.short + ' this week. Hotels and stalls are full.', k: 'g' },
    { w: 2, s: 'service', d: .17, m: 2, t: c => 'Local brands look for marketing help in ' + c.short, b: c => 'Small firms in ' + c.short + ' say their ads no longer work and they want help getting customers.', k: 'y' },
    { w: 1, s: 'service', d: -.14, m: -2, t: c => 'Companies cut ad budgets in ' + c.short, b: c => 'Marketing work is drying up in ' + c.short + ' as firms tighten their belts.', k: 'r' },
    { w: 1, s: 'farm', d: .2, m: 2, t: c => 'Good harvest prices around ' + c.short, b: c => 'Farmers near ' + c.short + ' are getting strong prices this season.', k: 'g' },
    { w: 1, s: 'farm', d: -.2, m: -3, t: c => 'Crop prices fall near ' + c.short, b: c => 'Farmers near ' + c.short + ' say buyers are paying far less than last year.', k: 'r' },
    { w: 1, s: 'service', d: .15, m: 3, t: c => 'City offers small business grants in ' + c.short, b: c => 'The council in ' + c.short + ' opens a fund for new small businesses. Applications are limited.', k: 'g' }
  ];
  function wpick(r, list) { let t = 0; list.forEach(x => { t += x.w; }); let x = r.next() * t; for (let i = 0; i < list.length; i++) { x -= list[i].w; if (x < 0) return list[i]; } return list[0]; }

  function drift() {
    const W = WD(), patches = {}, r = new BW.RNG((LW().seed ^ (LW().h * 2654435761)) >>> 0);
    W.cities().forEach(c => {
      const dem = {}; D.SECTORS.forEach(s => { dem[s] = r2(cl(c.dem[s] + (1 - c.dem[s]) * .04 + (r.next() - .5) * .04, .5, 1.6)); });
      patches[c.key] = { dem: dem, mood: c.mood + (55 - c.mood) * .03 + (r.next() - .5) * 2.2, danger: c.danger + (40 - c.danger) * .02 + (r.next() - .5) * 1.6 };
    });
    W.tuneCities(patches);
  }
  function cityEvent(r) {
    const W = WD(), cs = W.cities(), pop = cs.reduce((a, c) => a + c.pop, 0); let x = r.next() * pop, c = cs[0];
    for (let i = 0; i < cs.length; i++) { x -= cs[i].pop; if (x < 0) { c = cs[i]; break; } }
    const e = wpick(r, EV), patch = { mood: c.mood + e.m };
    if (e.s) { patch.dem = Object.assign({}, c.dem); patch.dem[e.s] = r2(cl(c.dem[e.s] + e.d, .5, 1.6)); }
    if (e.v) patch.danger = c.danger + e.v;
    W.setCity(c.key, patch);
    W.event({ type: 'city', city: c.key, title: e.t(c), body: e.b(c), k: e.k, hours: 36, label: e.t(c), icon: 'mark' });
  }
  function opportunity(r) {
    const W = WD(), cs = W.cities(), c = cs[r.int(0, cs.length - 1)], st = W.store();
    const list = W.places(c.key).filter(p => p.kind !== 'police' && !p.inst && p.owner && p.owner !== W.PLAYER && p.offer !== 'sale' && !(st.seen.opp || []).some(o => o.place === p.id));
    if (!list.length) return;
    /* shady owners post "too good to be true" offers three times as often */
    const bag = []; list.forEach(p => { const o = W.person(p.owner), n = o && o.type === 'cheat' ? 3 : 1; for (let i = 0; i < n; i++) bag.push(p); });
    const p = bag[r.int(0, bag.length - 1)], o = W.person(p.owner), K = W.kind(p.kind);
    const ask = o.type === 'cheat' ? .62 : .78 + r.next() * .1;
    W.setPlace(p.id, { offer: 'sale', ask: r2(ask) });
    (st.seen.opp = st.seen.opp || []).push({ place: p.id, until: LW().h + 72, owner: o.id });
    const t = [o.name + ' wants a quick sale of ' + p.name + ' in ' + c.short, o.name + ' is selling ' + p.name + ' below the going price', 'Owner of ' + p.name + ' in ' + c.short + ' needs cash fast'][r.int(0, 2)];
    W.event({ type: 'opportunity', place: p.id, person: o.id, city: c.key, title: t, body: 'The ' + K.label.toLowerCase() + ' is listed for ' + F.usd(W.price(W.place(p.id))) + ' for the next three days. Look before you leap.', k: 'y', hours: 72, label: 'Opportunity: ' + p.name, icon: 'mark', kind: 'biz' });
    BW.save.commit();
  }
  function endOpportunities() {
    const W = WD(), st = W.store(), now = LW().h; if (!(st.seen.opp || []).length) return;
    const keep = [];
    st.seen.opp.forEach(o => {
      if (o.until > now) { keep.push(o); return; }
      const p = W.place(o.place);
      if (p && p.owner === o.owner && p.offer === 'sale') W.setPlace(p.id, { offer: 'none', ask: 1 });
    });
    st.seen.opp = keep; BW.save.commit();
  }
  function day() {
    if (!WD().ready()) return;
    const r = new BW.RNG((LW().seed ^ (LW().h * 40503 + 17)) >>> 0);
    drift(); endOpportunities();
    if (r.chance(.4)) cityEvent(r);
    if (r.chance(.28)) opportunity(r);
  }

  /* ---------- voices: what people say ---------- */
  const T = {
    housing: { high: ['Rent in {c} jumped again. I cannot find a place under {r} a month.', 'Every flat on {s} is taken. Landlords are laughing.', 'We need more houses here. My cousin sleeps on my sofa.'], low: ['Landlords on {s} cannot fill their houses. Empty windows everywhere.', 'My landlord just cut the rent. Strange times.'], mid: ['Housing in {c} is fair for now. No complaints.'] },
    retail: { high: ['I walked three shops looking for {g} and none had any left.', 'The shops in {c} are packed every weekend and prices keep creeping up.'], low: ['Half the shops on {s} are quiet. People are saving.', 'Nobody is spending. The shop next door closes at four now.'], mid: ['Shopping in {c} is normal. Nothing special.'] },
    service: { high: ['Small shops here need help getting customers. Does anyone know a good agency?', 'I run a stall and my posters do nothing. Who does real marketing in {c}?'], low: ['Nobody hires agencies around here. Budgets are cut.'], mid: ['Plenty of marketing people in {c}, plenty of work too.'] },
    industry: { high: ['The factories are hiring but cannot find workers.', 'Truck drivers earn well this month. The plants are busy.'], low: ['Rumor says a plant is cutting shifts. People are nervous.'], mid: ['Factory work in {c} is steady.'] },
    farm: { high: ['Farmers are getting good prices this season.', 'The farm stall sold out by noon.'], low: ['Harvest prices crashed. The farmers around {c} are angry.'], mid: ['Farms near {c} are doing about as usual.'] },
    safety: { high: ['Another scam on {s} this week. Check who you deal with.', 'Somebody took a deposit and vanished. Police say report it.', 'Do not pay cash to strangers in {c}. Ask for papers.'], low: ['{c} feels safe. I leave my shop door open.'], mid: ['Crime in {c} is about average.'] },
    mood: { high: ['I love living in {c}. Things are looking up.', 'Good week in {c}. People are smiling.'], low: ['Tired of {c}. Prices up, wages flat.', 'People here are angry about everything lately.'], mid: ['Just another week in {c}.'] },
    lack: { high: ['There is no {t} in my part of {c}. I drive to the next town.', 'We badly need a {t} nearby.', 'Wish someone would open a {t} on {s}. They would sell out.'], low: [], mid: [] }
  };
  const level = (v, hi, lo) => (v >= hi ? 'high' : v <= lo ? 'low' : 'mid');
  const subs = c => { const have = {}; WD().places(c.key, 'shop').forEach(p => { have[p.sub] = 1; }); return D.SHOPS.map(s => s[0]).filter(s => !have[s]); };
  const fill = (t, c, r) => t.replace(/\{c\}/g, c.short).replace(/\{s\}/g, r.pick(D.STREETS)).replace(/\{r\}/, F.usd(Math.round(BW.CITYDATA[c.key].rent * 22 / 50) * 50)).replace(/\{g\}/g, r.pick(['phone cases', 'rice', 'work boots', 'school bags', 'bread', 'lamps'])).replace(/\{t\}/g, (r._t || 'shop').toLowerCase());
  cx.missing = c => subs(c);
  cx.count = key => { const c = WD().city(key); return Math.min(50, 10 + c.tier * 10 + hash(key) % 10); };
  cx.voice = function (key, i) {
    const c = WD().city(key), r = rg(key + ':v' + i + ':' + week()), miss = subs(c);
    r._t = miss.length ? miss[r.int(0, miss.length - 1)] + ' shop' : 'shop';
    const th = [['housing', Math.abs(c.dem.housing - 1) * 3 + .3, c.dem.housing], ['retail', Math.abs(c.dem.retail - 1) * 3 + .3, c.dem.retail], ['service', Math.abs(c.dem.service - 1) * 2 + .15, c.dem.service], ['industry', Math.abs(c.dem.industry - 1) * 2.5 + .2, c.dem.industry], ['farm', Math.abs(c.dem.farm - 1) * 2 + .1, c.dem.farm], ['safety', Math.abs(c.danger - 40) / 25 + .2, c.danger >= 55 ? 2 : c.danger <= 25 ? 0 : 1], ['mood', Math.abs(c.mood - 55) / 20 + .2, c.mood], ['lack', miss.length ? .5 : 0, 2]];
    let tot = 0; th.forEach(x => { tot += x[1]; }); let x = r.next() * tot, pick = th[0];
    for (let k = 0; k < th.length; k++) { x -= th[k][1]; if (x < 0) { pick = th[k]; break; } }
    let lv = pick[0] === 'safety' ? (pick[2] === 2 ? 'high' : pick[2] === 0 ? 'low' : 'mid') : pick[0] === 'mood' ? level(c.mood, 65, 45) : pick[0] === 'lack' ? 'high' : level(pick[2], 1.08, .92);
    if (r.next() < .2) lv = r.pick(['high', 'low', 'mid']); /* noise: people exaggerate and misjudge */
    const pool = (T[pick[0]][lv] && T[pick[0]][lv].length ? T[pick[0]][lv] : T[pick[0]].mid.length ? T[pick[0]].mid : T.mood.mid);
    const bad = (lv === 'low' && pick[0] !== 'safety') || (lv === 'high' && (pick[0] === 'safety' || pick[0] === 'housing'));
    return { name: r.pick(D.FIRST) + ' ' + r.pick(D.LAST), face: r.int(0, BW.FACE_N - 1), theme: pick[0], tone: pick[0] === 'lack' ? 'want' : bad ? 'bad' : lv === 'mid' ? 'mid' : 'good', text: fill(r.pick(pool), c, r) };
  };
  /* the real top lack of a city (a shop type nobody has), for the survey mission, with wrong answers */
  cx.truth = function (key) { const c = WD().city(key), miss = subs(c), have = D.SHOPS.map(s => s[0]).filter(s => miss.indexOf(s) < 0); const lack = miss[0] || D.SHOPS[0][0]; return { lack: 'A ' + lack.toLowerCase() + ' shop', decoys: have.slice(0, 3).map(s => 'A ' + s.toLowerCase() + ' shop').concat(['A casino', 'A ski shop']) }; };
  /* what the city report says. Each line is true about 85 percent of the time. */
  cx.report = function (key) {
    const c = WD().city(key), r = rg(key + ':rep:' + week()), out = { want: [], happy: [], angry: [], lack: [], problem: [] }, miss = subs(c);
    const DEC = { want: ['More parking near the market', 'Cheaper bus fares', 'A bigger weekend market'], happy: ['Good schools', 'Clean parks', 'Friendly neighbours'], angry: ['Slow buses', 'Noisy building works', 'Long queues at the bank'], lack: ['Parking spaces', 'Public toilets', 'Late-night buses'], problem: ['Potholes in the roads', 'Slow internet', 'Litter on the streets'] };
    const noisy = (list, key) => { const l = list.slice(0, 3); if (l.length && r.next() < .15) l[l.length - 1] = r.pick(DEC[key]); return l; };
    D.SECTORS.forEach(s => { const v = c.dem[s]; if (v >= 1.12) { out.want.push(['More ' + SEC[s] + ' businesses', v]); } if (v <= .9) out.angry.push(['Weak ' + SEC[s], -v]); if (v >= 1.08 && s !== 'housing') out.happy.push(['Strong ' + SEC[s], v]); });
    if (c.dem.housing >= 1.12) { out.lack.push(['Homes to rent or buy', c.dem.housing]); out.angry.push(['High rents', c.dem.housing]); }
    if (c.dem.housing <= .9) out.happy.push(['Cheap, plentiful housing', -c.dem.housing]);
    miss.slice(0, 3).forEach((s, i) => { out.lack.push(['A good ' + s.toLowerCase() + ' shop', 1.3 - i * .1]); out.want.push(['A ' + s.toLowerCase() + ' shop nearby', 1.2 - i * .1]); });
    if (c.dem.industry >= 1.12) out.lack.push(['Factory workers', c.dem.industry]);
    if (c.dem.service >= 1.12) out.lack.push(['Marketing help for small shops', c.dem.service]);
    if (c.danger >= 55) out.problem.push(['Scams and fake sellers', c.danger]); if (c.danger <= 28) out.happy.push(['Feeling safe', 100 - c.danger]);
    if (c.mood <= 42) out.problem.push(['Low morale, people are worried', 100 - c.mood]); if (c.mood >= 66) out.happy.push(['A hopeful mood', c.mood]);
    if (c.dem.retail <= .9) out.problem.push(['Shops that stay empty', -c.dem.retail]); if (c.dem.industry <= .9) out.problem.push(['Jobs disappearing', -c.dem.industry]); if (c.dem.farm <= .88) out.problem.push(['Falling crop prices', -c.dem.farm]);
    for (const k in out) { out[k].sort((a, b) => b[1] - a[1]); out[k] = noisy(out[k].map(x => x[0]), k); }
    return out;
  };


  /* ---------- product pages, job circulars, profiles (Boogle) ---------- */
  const baseP = g => 3 + Math.floor(hash(g) / 4294967296 * 47);
  /* weekly trend of a shop type: changes with time, and it really moves customer demand in biz.js */
  cx.trend = cat => { if (!cat || !WD().ready()) return 0; return r2(rg('trend:' + cat + ':' + week()).range(-.18, .25)); };
  const priceOf = (g, p) => { const c = WD().city(p.city); return Math.max(1, Math.round(baseP(g) * c.mk * (.92 + hash(p.id + g) / 4294967296 * .2) * 100) / 100); };
  cx.priceOf = priceOf;
  cx.shopsOf = cat => { const W = WD(), out = []; W.cities().forEach(c => W.places(c.key, 'shop').forEach(p => { if (p.sub === cat && p.owner && p.owner !== W.PLAYER) out.push(p); })); return out; };
  const A_FEE = 120;
  const jobCircs = () => {
    const W = WD(), out = [], r = rg('jobs:' + week());
    W.cities().forEach(c => W.places(c.key).forEach(p => {
      if (['shop', 'agency', 'company', 'factory', 'market'].indexOf(p.kind) < 0 || !p.owner) return;
      if (p.owner === W.PLAYER) { if ((p.hiring || 0) > LW().h) out.push({ p: p, t: 'Hiring at ' + p.name + ' (you)', d: 'Your circular is out. Applicants come within a day.' }); return; }
      if (r.next() > .12) return;
      const o = W.person(p.owner), scam = o && o.type === 'cheat' && r.next() < .75, pay = Math.round(1800 * BW.CITYDATA[c.key].wage / 100 / 10) * 10;
      const role = p.kind === 'factory' ? 'machine operator' : p.kind === 'agency' ? 'junior account executive' : p.kind === 'company' ? 'office assistant' : 'shop assistant';
      out.push({ p: p, t: (scam ? 'EARN ' + F.usd(pay * 3) + ' A MONTH, NO EXPERIENCE: ' : 'Hiring: ') + role + ' at ' + p.name, d: scam ? 'Start today. A small ' + F.usd(A_FEE) + ' training and uniform fee is paid to the owner first. Message only, no interview.' : c.short + '. ' + F.usd(pay) + ' a month. Bring references.' });
    }));
    return out.slice(0, 16);
  };
  cx.pages2 = function (PAGES, URL, go, X) {
    URL.products = () => 'boogle.com/products'; URL.product = p => 'boogle.com/products/' + String(p.id).toLowerCase().replace(/\s+/g, '-'); URL.jobs = () => 'boogle.com/jobs';
    URL.wp = p => { const q = WD().person(p.id); return 'boogle.com/people/' + (q ? q.name.toLowerCase().replace(/\s+/g, '-') : p.id); };
    const arrow = t => (t > .03 ? 'rising ' + Math.round(t * 100) + '%' : t < -.03 ? 'falling ' + Math.round(-t * 100) + '%' : 'flat');
    PAGES.products = () => h('div', { class: 'col' }, X.banner(false), h('h1', { class: 'wtitle', text: 'Products and shops' }), h('p', { class: 'muted small', text: 'What is selling, by type of shop. Trends change every week. A rising type has more customers, a falling type has fewer.' }),
      h('div', { class: 'grid2' }, D.SHOPS.map(s => { const t = cx.trend(s[0]); return h('div', { class: 'card res', onclick: () => go({ type: 'product', id: s[0] }) }, h('div', { class: 'row between' }, h('b', { text: s[0] }), h('span', { class: 'pill ' + (t > .03 ? 'g' : t < -.03 ? 'r' : ''), text: arrow(t) })), h('div', { class: 'small muted', text: s[2].join(', ') }), h('div', { class: 'small', text: cx.shopsOf(s[0]).length + ' shops in the world' })); })));
    PAGES.product = p => {
      const cat = D.SHOPS.find(s => s[0] === p.id); if (!cat) return h('p', { class: 'muted', text: 'Unknown product type.' });
      const t = cx.trend(cat[0]), shops = cx.shopsOf(cat[0]).slice(0, 14);
      return h('div', { class: 'col' }, X.banner(false), h('h1', { class: 'wtitle', text: cat[0] + ' shops' }), h('div', { class: 'row' }, h('span', { class: 'pill ' + (t > .03 ? 'g' : t < -.03 ? 'r' : ''), text: 'This week: ' + arrow(t) }), h('span', { class: 'small muted', text: 'Goods: ' + cat[2].join(', ') })),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Shops selling it' })), shops.map(s => { const c = WD().city(s.city), g = cat[2][0]; return h('div', { class: 'cx-ev' }, h('div', { class: 'row between' }, h('b', { text: s.name }), h('span', { class: 'small', text: c.short })), h('div', { class: 'small', text: s.sign + ' | ' + g + ' ' + F.usd2(priceOf(g, s)) }), cx.goBtn({ city: s.city, place: s.id }, 'Show on map')); })));
    };
    PAGES.jobs = () => {
      const L = jobCircs();
      return h('div', { class: 'col' }, X.banner(false), h('h1', { class: 'wtitle', text: 'Job circulars' }), h('p', { class: 'muted small', text: 'Businesses that are hiring this week. Some offers are too good to be true: real employers do not ask you to pay to get a job.' }),
        L.length ? L.map(j => h('div', { class: 'card' }, h('b', { text: j.t }), h('div', { class: 'small', text: j.d }), cx.goBtn({ city: j.p.city, place: j.p.id }, 'Show on map'))) : h('p', { class: 'muted', text: 'No circulars this week.' }));
    };
    PAGES.wp = p => {
      const W = WD(), q = W.person(p.id); if (!q) return h('p', { class: 'muted', text: 'Profile not found.' });
      const c = W.city(q.city), inf = BW.people && BW.people.info ? BW.people.info(q.name, q.role, { city: c.short }) : null, posts = LW().feed.filter(x => x.who === 'wp:' + q.id).slice(0, 5), pl = q.place ? W.place(q.place) : null;
      return h('div', { class: 'col' }, X.banner(false), h('div', { class: 'row' }, W.avatar(q.id, 72), h('div', null, h('h1', { class: 'wtitle', text: q.name }), h('div', { class: 'muted', text: q.role + ' in ' + c.short }), pl ? h('div', { class: 'small', text: 'Works at ' + pl.name }) : null)),
        cx.goBtn({ city: q.city, place: q.place }, 'Go to map'), inf ? h('div', { class: 'card' }, inf.bio.map(t => h('p', { class: 'prose', text: t }))) : null,
        posts.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Recent posts' })), posts.map(x => h('div', { class: 'cx-ev' }, h('div', { class: 'small muted', text: BW.live.ago(x.t) }), h('div', { text: x.title ? x.title + '. ' + x.text : x.text })))) : null);
    };
  };
  cx.index2 = function (index) {
    if (!WD().ready()) return;
    index.push({ k: 'Products', t: 'Products and shops', d: 'What sells, by type of shop, with weekly trends.', x: 'products shops trend selling type goods marketplace listing', pg: { type: 'products' } });
    index.push({ k: 'Jobs', t: 'Job circulars', d: 'Who is hiring this week.', x: 'jobs job circular hiring work employment vacancy apply', pg: { type: 'jobs' } });
    D.SHOPS.forEach(s => index.push({ k: 'Products', t: s[0] + ' shops', d: s[2].join(', '), x: (s[0] + ' ' + s[2].join(' ') + ' products shops').toLowerCase(), pg: { type: 'product', id: s[0] } }));
    WD().cities().forEach(c => WD().people(c.key).forEach(q => index.push({ k: 'Person', t: q.name, d: q.role + ', ' + c.short, x: (q.name + ' ' + q.role + ' ' + c.short).toLowerCase(), pg: { type: 'wp', id: q.id } })));
  };

  /* ---------- FaceBiz: a person of the city posts one of the voices ---------- */
  function ambient() {
    const W = WD(); if (!W.ready() || Math.random() > .07) return;
    const cs = W.cities(), pop = cs.reduce((a, c) => a + c.pop, 0); let x = Math.random() * pop, c = cs[0];
    for (let i = 0; i < cs.length; i++) { x -= cs[i].pop; if (x < 0) { c = cs[i]; break; } }
    const ppl = W.people(c.key).filter(p => p.role !== W.kind('police').role); if (!ppl.length) return;
    const p = ppl[Math.floor(Math.random() * ppl.length)], v = cx.voice(c.key, Math.floor(Math.random() * cx.count(c.key)));
    /* one post in five is a product listing from a shop owner */
    const sp = Math.random() < .2 ? W.places(c.key, 'shop').find(x => x.owner === p.id) : null;
    if (sp && sp.stock && sp.stock.length) { const g = sp.stock[Math.floor(Math.random() * sp.stock.length)].g; BW.live.postRaw(0, { who: 'wp:' + p.id, title: 'For sale: ' + g + ' at ' + F.usd2(priceOf(g, sp)), text: sp.name + ' in ' + c.short + ' has ' + g.toLowerCase() + ' in stock. ' + sp.sign + '.', kind: 'biz', city: c.key, place: sp.id }); return; }
    BW.live.postRaw(0, { who: 'wp:' + p.id, text: v.text, kind: 'life', city: c.key, place: p.place || null });
  }

  /* ---------- location bar with "Go to map" (FaceBiz posts and news cards) ---------- */
  cx.locBar = function (p) {
    if (!p || !p.city || !WD().ready()) return null;
    const loc = WD().loc({ city: p.city, place: p.place });
    return loc ? h('div', { class: 'loc-bar' }, h('span', { class: 'loc-pin', html: BW.mapcity ? BW.mapcity.icon('land').replace('fill="#fff"', 'fill="currentColor"') : '' }), h('span', { class: 'small', text: loc.label }),
      h('button', { class: 'loc-go', type: 'button', onclick: e => { e.stopPropagation(); ui.go('map', { city: loc.city, place: loc.place }); } }, 'Go to map')) : null;
  };
  cx.goBtn = (loc, label) => h('button', { class: 'loc-go', type: 'button', onclick: e => { e.stopPropagation(); ui.go('map', { city: loc.city, place: loc.place || null }); } }, label || 'Go to map');

  /* ---------- Boogle pages ---------- */
  const bar = (v, max, cls) => ui.bar(cl(v / max, 0, 1), cls);
  const list = (title, items, cls) => h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: title })), items.length ? h('ul', { class: 'cx-list' }, items.map(t => h('li', { class: cls || '', text: t }))) : h('p', { class: 'muted small', text: 'Nothing stands out right now.' }));
  const voiceRow = v => h('div', { class: 'cx-voice ' + v.tone }, h('img', { src: BW.faceImg(v.face), alt: v.name, loading: 'lazy', decoding: 'async', draggable: 'false' }), h('div', null, h('b', { class: 'small', text: v.name }), h('div', { text: v.text })));
  cx.pages = function (PAGES, URL, go, X) {
    cx.pages2(PAGES, URL, go, X);
    URL.city = p => 'boogle.com/cities/' + p.id; URL.cities = () => 'boogle.com/cities';
    PAGES.city = p => {
      const W = WD(), c = W.city(p.id); if (!c) return h('p', { class: 'muted', text: 'The world is still loading.' }); if (BW.meta) BW.meta.note('report');
      const rep = cx.report(c.key), n = cx.count(c.key), tier = ['Small city', 'Mid-size city', 'Large city', 'Megacity'][c.tier];
      const feed = h('div', { class: 'cx-voices' }), draw = all => { feed.textContent = ''; const m = all ? n : Math.min(12, n); for (let i = 0; i < m; i++) feed.appendChild(voiceRow(cx.voice(c.key, i))); if (!all && n > m) feed.appendChild(ui.btn('Show all ' + n + ' voices', () => draw(true), 'sm')); };
      draw(false);
      const ev = W.cards(c.key, 8), pl = W.places(c.key), cnt = k => pl.filter(x => x.kind === k).length;
      return h('div', { class: 'col' }, X.banner(false),
        h('div', { class: 'row between' }, h('div', null, h('h1', { class: 'wtitle', text: c.short + ': city report' }), h('div', { class: 'muted small', text: tier + ', ' + c.pop + 'M people. People\'s voices change every week. Not everyone is right.' })), cx.goBtn({ city: c.key }, 'Go to map')),
        h('div', { class: 'kpis' }, ui.kpi('Mood', c.mood + ' / 100'), ui.kpi('Danger', c.danger + ' / 100'), ui.kpi('Shops', String(cnt('shop'))), ui.kpi('Agencies', String(cnt('agency')))),
        h('div', { class: 'grid2' }, list('What people want', rep.want), list('What they like', rep.happy, 'g'), list('What makes them angry', rep.angry, 'r'), list('What they lack', rep.lack), list('Problems', rep.problem, 'r')),
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Mood of the city' })), bar(c.mood, 100, c.mood < 45 ? 'r' : c.mood > 65 ? 'g' : 'y')),
        ev.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Recent events here' })), ev.map(e => h('div', { class: 'cx-ev ' + e.k }, h('div', { class: 'small muted', text: 'Day ' + BW.live.day(e.t) + ' / ' + BW.live.ago(e.t) }), h('b', { text: e.title }), h('div', { class: 'small', text: e.body }), e.place ? cx.goBtn({ city: e.city, place: e.place }, 'Show on map') : null))) : null,
        h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'What people are posting (' + n + ')' })), feed));
    };
    PAGES.cities = () => {
      const W = WD(), cs = W.cities().slice().sort((a, b) => b.pop - a.pop);
      return h('div', { class: 'col' }, X.banner(false), h('h1', { class: 'wtitle', text: 'City reports' }), h('p', { class: 'muted small', text: 'Pick a city, read what its people say, then decide which business fits it. Cities change over time: a good place for one business can be bad for another.' }),
        h('div', { class: 'grid2' }, cs.map(c => h('div', { class: 'card res', onclick: () => go({ type: 'city', id: c.key }) }, h('div', { class: 'row between' }, h('b', { text: c.short }), h('span', { class: 'muted small', text: c.pop + 'M' })), h('div', { class: 'small muted', text: 'Mood ' + c.mood + ', danger ' + c.danger }), bar(c.mood, 100, c.mood < 45 ? 'r' : c.mood > 65 ? 'g' : 'y')))));
    };
  };
  cx.index = function (index) {
    if (!WD().ready()) return; cx.index2(index);
    WD().cities().forEach(c => index.push({ k: 'City report', t: c.short + ' city report', d: 'What people in ' + c.short + ' want, like and complain about.', x: (c.name + ' city report people market research mood demand lack problems what people want').toLowerCase(), pg: { type: 'city', id: c.key } }));
    index.push({ k: 'City report', t: 'City reports', d: 'Market research for all cities.', x: 'city cities report reports market research people want opportunity', pg: { type: 'cities' } });
  };

  if (BW.bus) { BW.bus.on('day', day); BW.bus.on('hour', ambient); }
})(window.BW);
