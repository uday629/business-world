/* Business World - the shared World: one data source for the map, Boogle, FaceBiz, news, messages and levels.
   City, Place and Person are generated from the world seed (the same every time for one save), so the save
   only stores what changed (save.d.wm). One world event produces a news item, a FaceBiz post, a Boogle city card
   and a map mark together (world.event). Definitions and GAME numbers: data/worlddef.js. Bus: js/bus.js.

   City   { key, name, short, x, y, tier, pop, mood 0-100, danger 0-100, mk (price index), dem {sector: demand}, opp [], grid }
   Place  { id 'city:n', city, kind, base (kind it was generated as), name, sign, owner (person id | 'player' | null),
            floors, ask, offer 'sale'|'rent'|'none', gx, gy, sub?, stock? [{g, q}], price?, rent? (set values) }
   Person { id 'city:pN', city, name, role, place (id | null), type 'honest'|'cheat'|'betray' (hidden), face, trust?, mem? }
   Event  { id, t, type, city, place, person, title, body, k } */
(function (BW) {
  'use strict';
  const D = BW.WORLDDEF, K = D.KINDS, F = D.FORMULA, LIM = D.LIMITS, bus = BW.bus, h = BW.h;
  const world = BW.world = {};
  world.ver = 0; /* grows with every saved change, so other modules can cache */
  const PLAYER = world.PLAYER = 'player';
  const S = () => BW.save.d;
  const LW = () => (BW.live && BW.live.W ? BW.live.W() : null);
  const r2 = x => Math.round(x * 100) / 100;

  function hash(str) { let x = 2166136261; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  const rng = (seed, key) => new BW.RNG((seed ^ hash(key)) >>> 0);
  const tierOf = pop => (pop >= 8 ? 3 : pop >= 3 ? 2 : pop >= 1 ? 1 : 0); /* same cut-offs as the map (map3d.js tier) */
  function weighted(r, table) { let x = r.next(); for (let i = 0; i < table.length; i++) { x -= table[i][1]; if (x < 0) return table[i][0]; } return table[table.length - 1][0]; }

  /* ---------- saved state: only what changed ---------- */
  function state(seed) {
    const d = S();
    if (!d.wm || d.wm.v !== 1 || d.wm.seed !== seed) d.wm = { v: 1, seed: seed, pl: {}, pe: {}, ct: {}, cards: [], marks: [], ev: [], eid: 1, inv: {}, ls: [], loss: [], pend: [], seen: {} };
    return d.wm;
  }

  /* ---------- generation (once per save, a few milliseconds) ---------- */
  let C = null;

  function genCity(G, key, used) {
    const d = BW.CITYDATA[key], pos = BW.CITIES[key], r = rng(G.seed, 'city:' + key), t = tierOf(d.pop);
    const short = d.name.split(',')[0], dem = {};
    D.SECTORS.forEach(s => { dem[s] = r2(r.range(.65, 1.35)); });
    const city = G.cities[key] = { key: key, name: d.name, short: short, x: pos.x, y: pos.y, tier: t, pop: d.pop, mood: r.int(35, 75), danger: r.int(15, 65), mk: r2(r.range(.88, 1.12)), dem: dem, opp: [], grid: 0 };
    const places = [], people = [];
    G.byCity[key] = { places: places, people: people };

    /* places */
    D.ORDER.forEach(kind => {
      const k = K[kind], n = r.int(k.n[t][0], k.n[t][1]);
      for (let i = 0; i < n; i++) {
        const p = { id: key + ':' + (places.length + 1), city: key, kind: kind, base: kind, name: '', sign: '', owner: null, floors: r.int(k.fl[t][0], k.fl[t][1]), ask: r2(r.range(F.askMin, F.askMax)), offer: weighted(r, D.OFFERS[k.grp]), gx: 0, gy: 0 };
        places.push(p); G.places[p.id] = p;
      }
    });

    /* institutions: fixed places of this city (banks, courts, media, police HQ...), added before the grid so they get a block */
    const INS = (D.INST || []).filter(x => x.city === key);
    INS.forEach(x => { const p = { id: key + ':' + (places.length + 1), city: key, kind: x.kind, base: x.kind, name: x.name, sign: x.sign, owner: null, floors: x.floors || 2, ask: 1, offer: 'none', gx: 0, gy: 0, inst: x.id, accent: x.accent || null }; places.push(p); G.places[p.id] = p; });
    /* block grid: buildings in the middle, land and farms on the edge */
    const g = city.grid = Math.max(4, Math.ceil(Math.sqrt(places.length * 1.5))), mid = (g - 1) / 2, cells = [];
    for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) cells.push([x, y, Math.hypot(x - mid, y - mid) + r.next() * .4]);
    cells.sort((a, b) => a[2] - b[2]);
    const outer = places.filter(p => p.kind === 'land' || p.kind === 'farm'), inner = places.filter(p => p.kind !== 'land' && p.kind !== 'farm');
    const inCells = r.shuffle(cells.slice(0, inner.length)), outCells = r.shuffle(cells.slice(cells.length - outer.length));
    inner.forEach((p, i) => { p.gx = inCells[i][0]; p.gy = inCells[i][1]; });
    outer.forEach((p, i) => { p.gx = outCells[i][0]; p.gy = outCells[i][1]; });

    /* people: one police officer, owners, then people who own nothing */
    const N = r.int(D.PEOPLE[t][0], D.PEOPLE[t][1]), extras = Math.max(1, Math.round(N * D.EXTRA_SHARE)), slots = Math.max(1, N - extras - 1);
    function person(role, place) {
      let name = '';
      for (let i = 0; i < 60; i++) { name = r.pick(D.FIRST) + ' ' + r.pick(D.LAST); if (!used[name]) break; }
      used[name] = 1;
      const p = { id: key + ':p' + (people.length + 1), city: key, name: name, role: role, place: place || null, type: weighted(r, D.TYPES), face: 0 };
      people.push(p); G.people[p.id] = p; G.names[name] = p.id;
      return p;
    }
    const station = places.find(p => p.kind === 'police');
    person(K.police.role, station && station.id);
    const ownable = r.shuffle(places.filter(p => p.kind !== 'police' && !p.inst)), owners = [];
    ownable.forEach((p, i) => {
      let o;
      if (i < slots) { o = person(K[p.kind].role, p.id); o.grp = K[p.kind].grp; owners.push(o); }
      else { const same = owners.filter(x => x.grp === K[p.kind].grp); o = r.pick(same.length ? same : owners); }
      p.owner = o.id;
    });
    owners.forEach(o => { delete o.grp; });
    const shops = places.filter(p => p.kind === 'shop');
    for (let i = 0; i < extras; i++) { const role = r.pick(D.EXTRA_ROLES); person(role, role === 'Shop assistant' && shops.length ? r.pick(shops).id : null); }

    /* the person inside each institution: named people come from the power layer and the banks, the rest are generated */
    const PW = (BW.POWER && BW.POWER.people) || {};
    INS.forEach(x => {
      const pl = places.find(q => q.inst === x.id); let name = '', role = K[x.kind].role, ref = null;
      if (x.ref && PW[x.ref]) { name = PW[x.ref].name; role = PW[x.ref].title; ref = x.ref; }
      else if (x.bank) { const b = (BW.BANKS || []).find(z => z.id === x.bank); if (b) { name = b.who; role = b.role; } }
      else if (x.ch) { const rid = Object.keys(PW).find(z => PW[z].kind === 'rep' && PW[z].ch === x.ch); if (rid) { name = PW[rid].name; role = PW[rid].title; ref = rid; } }
      if (!name) { for (let i = 0; i < 60; i++) { name = r.pick(D.FIRST) + ' ' + r.pick(D.LAST); if (!used[name]) break; } if (x.role) role = x.role; }
      used[name] = 1;
      const q = { id: key + ':p' + (people.length + 1), city: key, name: name, role: role, place: pl.id, type: 'honest', face: 0, ref: ref, inst: 1 };
      people.push(q); G.people[q.id] = q; G.names[name] = q.id; pl.owner = q.id;
    });
    /* names, signs, stock */
    const last = p => G.people[p.owner].name.split(' ')[1];
    const pools = { market: r.shuffle(D.MARKETS), factory: r.shuffle(D.FACTORIES) }, taken = {};
    let lot = 0;
    places.forEach(p => {
      if (p.inst) return;
      let nm = '', sign = '';
      if (p.kind === 'police') { nm = short + ' Police Station'; sign = 'POLICE'; }
      else if (p.kind === 'shop') { const s = r.pick(D.SHOPS); p.sub = s[0]; nm = last(p) + ' ' + s[0]; sign = s[1]; p.stock = s[2].map(x => ({ g: x, q: r.int(5, 60) })); }
      else if (p.kind === 'market') { const s = pools.market.pop() || r.pick(D.MARKETS); p.sub = s[0]; nm = short + ' ' + s[0]; sign = s[1]; }
      else if (p.kind === 'agency') { const s = r.pick(D.AGENCIES); p.sub = s[0]; nm = last(p) + ' ' + s[0] + ' Agency'; sign = s[1]; }
      else if (p.kind === 'company') { p.sub = r.pick(d.ind); nm = last(p) + ' ' + r.pick(D.COMPANIES); sign = p.sub; }
      else if (p.kind === 'factory') { const s = pools.factory.pop() || r.pick(D.FACTORIES); p.sub = s[0]; nm = short + ' ' + s[0]; sign = s[1]; }
      else if (p.kind === 'farm') { const s = r.pick(D.FARMS); p.sub = s[0]; nm = last(p) + ' ' + s[0]; sign = s[1]; }
      else if (p.kind === 'house') { nm = r.int(10, 980) + ' ' + r.pick(D.STREETS); sign = D.OFFER_SIGN[p.offer]; }
      else { nm = 'Lot ' + (++lot) + ', ' + r.pick(D.STREETS); sign = D.OFFER_SIGN[p.offer]; }
      /* two places in one city never share a name */
      if (taken[nm]) nm += ' ' + (++taken[nm]); else taken[nm] = 1;
      p.name = nm; p.sign = sign;
    });
  }

  /* Faces: unique inside a city, and never shared with the nearest cities. Far cities may reuse a face. */
  function assignFaces(G, keys) {
    const near = {}, done = {};
    keys.forEach(a => {
      const A = G.cities[a];
      near[a] = keys.filter(b => b !== a).sort((b1, b2) => world.dist2(A, G.cities[b1]) - world.dist2(A, G.cities[b2])).slice(0, 2);
    });
    const all = []; for (let i = 0; i < BW.FACE_N; i++) all.push(i);
    keys.forEach(a => {
      const banned = {}, people = G.byCity[a].people;
      Object.keys(done).forEach(b => { if (near[a].indexOf(b) >= 0 || near[b].indexOf(a) >= 0) done[b].forEach(f => { banned[f] = 1; }); });
      const order = rng(G.seed, 'face:' + a).shuffle(all), free = order.filter(f => !banned[f]), rest = order.filter(f => banned[f]);
      const pick = free.concat(rest).slice(0, people.length);
      people.forEach((p, i) => { p.face = pick[i % pick.length]; });
      done[a] = pick;
    });
  }

  function gen(seed) {
    const G = { seed: seed, d: S(), cities: {}, places: {}, people: {}, byCity: {}, names: {} }, used = {};
    for (const k in BW.CHARS) used[BW.CHARS[k].name] = 1;
    (BW.CROWD || []).forEach(c => { used[c.name] = 1; });
    const keys = G.keys = Object.keys(BW.CITYDATA).filter(k => BW.CITIES[k]);
    keys.forEach(k => genCity(G, k, used));
    assignFaces(G, keys);
    /* put the saved changes on top */
    const st = state(seed);
    const apply = (src, dst) => { for (const id in src) if (dst[id]) Object.assign(dst[id], src[id]); };
    apply(st.pl, G.places); apply(st.pe, G.people); apply(st.ct, G.cities);
    return G;
  }
  function ensure() {
    const W = LW();
    if (!W) return null;
    if (!C || C.seed !== W.seed || C.d !== S()) C = gen(W.seed);
    return C;
  }
  world.ready = () => !!ensure();
  world.dist2 = (a, b) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);

  /* ---------- read ---------- */
  world.cities = () => { const G = ensure(); return G ? G.keys.map(k => G.cities[k]) : []; };
  world.city = key => { const G = ensure(); return (G && G.cities[key]) || null; };
  world.places = (city, kind) => { const G = ensure(), b = G && G.byCity[city]; return b ? (kind ? b.places.filter(p => p.kind === kind) : b.places) : []; };
  world.place = id => { const G = ensure(); return (G && G.places[id]) || null; };
  world.people = city => { const G = ensure(), b = G && G.byCity[city]; return b ? b.people : []; };
  world.person = id => { const G = ensure(); return (G && G.people[id]) || null; };
  world.byName = name => { const G = ensure(); return (G && G.people[G.names[name]]) || null; };
  world.ownerOf = id => { const p = world.place(id); return p && p.owner && p.owner !== PLAYER ? world.person(p.owner) : null; };
  world.placesOf = pid => { const G = ensure(); if (!G) return []; const out = []; for (const id in G.places) if (G.places[id].owner === pid) out.push(G.places[id]); return out; };
  world.owned = () => world.placesOf(PLAYER);
  world.kind = k => K[k] || null;

  /* ---------- the one building formula (GAME numbers in worlddef.js) ---------- */
  const landIdx = key => Math.sqrt(BW.CITYDATA[key].land / F.landRef);
  const rentIdx = key => BW.CITYDATA[key].rent / F.rentRef;
  /* cost grows faster than floors */
  world.cost = function (kind, floors, city) {
    const k = K[kind]; if (!k || !BW.CITYDATA[city]) return 0;
    return Math.round(k.cost * Math.pow(Math.max(1, floors), F.costPow) * landIdx(city) / 100) * 100;
  };
  world.capacity = (kind, floors) => (K[kind] ? K[kind].cap * Math.max(0, floors) : 0);
  /* monthly rent grows with floors, the city rent index and local demand */
  world.rentFor = function (kind, floors, city) {
    const k = K[kind], c = world.city(city); if (!k || !c) return 0;
    return Math.round(k.rent * Math.max(1, floors) * rentIdx(city) * (k.sector ? c.dem[k.sector] : 1) / 10) * 10;
  };
  world.maxFloors = (kind, city) => { const k = K[kind], c = world.city(city); return k && c ? k.fl[c.tier][1] : 0; };
  /* fair value follows cost and the city market; something built on a lot also carries the land */
  world.value = function (p) {
    const c = world.city(p.city); if (!c) return 0;
    const land = p.base === 'land' && p.kind !== 'land' ? world.cost('land', 1, p.city) : 0;
    return Math.round((world.cost(p.kind, p.floors, p.city) + land) * c.mk / 100) * 100;
  };
  /* asking price and monthly rent: a set value wins, otherwise the formula */
  world.price = p => (p.price != null ? p.price : Math.round(world.value(p) * p.ask / 100) * 100);
  world.rent = p => (p.rent != null ? p.rent : world.rentFor(p.kind, p.floors, p.city));
  /* may the player build or buy this kind yet? Passing the level unlocks it for good. */
  world.unlocked = function (kind) {
    const k = K[kind]; if (!k || k.unlock < 0) return false;
    return k.unlock === 0 || BW.game.gate(k.unlock);
  };

  /* ---------- travel (GAME): fare and hours for bus, car and plane between two cities ---------- */
  world.miles = function (a, b) { const A = world.city(a), B = world.city(b); return A && B ? Math.round(Math.sqrt(world.dist2(A, B)) * D.MILES_PER_UNIT) : 0; };
  world.travel = function (a, b) {
    if (a === b || !world.city(a) || !world.city(b)) return null;
    const mi = world.miles(a, b), wage = (BW.CITYDATA[a].wage + BW.CITYDATA[b].wage) / 200, out = { miles: mi };
    for (const m in D.TRAVEL) { const t = D.TRAVEL[m]; out[m] = { label: t.label, cost: Math.round((t.base + t.perMile * mi) * wage), hours: Math.max(1, Math.round(t.wait + mi / t.mph)) }; }
    return out;
  };

  /* ---------- write: change the object and remember only the change ---------- */
  function patchInto(bucket, obj, patch, type) {
    const st = state(C.seed);
    Object.assign(obj, patch);
    Object.assign(st[bucket][obj.id || obj.key] || (st[bucket][obj.id || obj.key] = {}), patch); world.ver++;
    BW.save.commit(); bus.emit(type, obj);
    return obj;
  }
  world.setPlace = function (id, patch) {
    const p = world.place(id); if (!p || !patch) return null;
    const q = Object.assign({}, patch);
    delete q.id; delete q.city; delete q.base; delete q.gx; delete q.gy;
    if (q.kind != null && !K[q.kind]) delete q.kind;
    if (q.floors != null) q.floors = BW.clamp(Math.round(q.floors), 0, world.maxFloors(q.kind || p.kind, p.city));
    if (q.sign != null) q.sign = String(q.sign).slice(0, 60);
    return patchInto('pl', p, q, 'place');
  };
  world.setPerson = function (id, patch) {
    const p = world.person(id); if (!p || !patch) return null;
    const q = Object.assign({}, patch);
    delete q.id; delete q.city; delete q.face; delete q.name;
    return patchInto('pe', p, q, 'person');
  };
  world.setCity = function (key, patch) {
    const c = world.city(key); if (!c || !patch) return null;
    const q = Object.assign({}, patch);
    delete q.key; delete q.name; delete q.short; delete q.x; delete q.y; delete q.tier; delete q.grid;
    if (q.mood != null) q.mood = BW.clamp(Math.round(q.mood), 0, 100);
    if (q.danger != null) q.danger = BW.clamp(Math.round(q.danger), 0, 100);
    return patchInto('ct', c, q, 'city');
  };

  /* many cities at once (daily drift): one save, one bus message. patches = { cityKey: {mood, danger, dem} } */
  world.tuneCities = function (patches) {
    const G = ensure(); if (!G) return;
    const st = state(G.seed);
    for (const k in patches) {
      const c = G.cities[k]; if (!c) continue;
      const q = Object.assign({}, patches[k]);
      if (q.mood != null) q.mood = BW.clamp(Math.round(q.mood), 0, 100);
      if (q.danger != null) q.danger = BW.clamp(Math.round(q.danger), 0, 100);
      Object.assign(c, q); Object.assign(st.ct[k] || (st.ct[k] = {}), q);
    }
    world.ver++; BW.save.commit(); bus.emit('city', null);
  };

  /* ---------- memory: what a person remembers about the player ---------- */
  world.remember = function (pid, key, val, trust) {
    const p = world.person(pid); if (!p) return null;
    const W = LW(), mem = (p.mem || []).slice();
    mem.unshift([W.h, key, val == null ? 1 : val]);
    if (mem.length > LIM.memory) mem.length = LIM.memory;
    const patch = { mem: mem };
    if (trust) patch.trust = BW.clamp((p.trust || 0) + trust, -100, 100);
    return world.setPerson(pid, patch);
  };
  world.memory = (pid, key) => { const p = world.person(pid), m = (p && p.mem) || []; return key ? m.filter(x => x[1] === key) : m; };
  world.trust = pid => { const p = world.person(pid); return (p && p.trust) || 0; };

  /* ---------- faces and names for other screens ---------- */
  world.face = pid => { const p = world.person(pid); return p ? BW.faceImg(p.face) : ''; };
  world.avatar = function (pid, size) {
    const p = world.person(pid), s = size || 48;
    if (p && p.ref && BW.power && BW.power.avatar && BW.POWER && BW.POWER.people[p.ref]) return BW.power.avatar(p.ref, s, 'ambitious');
    return h('span', { class: 'ava', title: p ? p.name : '', style: { width: s + 'px', height: s + 'px' } }, p ? h('img', { src: BW.faceImg(p.face), alt: p.name, draggable: 'false' }) : null);
  };
  /* FaceBiz author for posts written by a world person: who = 'wp:<person id>' */
  world.who = function (w) {
    const p = world.person(String(w).slice(3)); if (!p) return null;
    return { name: p.name, role: p.role + ', ' + world.city(p.city).short, loc: world.loc(p.id), go: { type: 'wp', id: p.id }, ava: s => world.avatar(p.id, s) };
  };
  /* where something is, for "Go to map": takes a city key, place id, person id, or anything with city / place */
  world.loc = function (x) {
    if (!x) return null;
    let city = null, place = null;
    if (typeof x === 'string') {
      const pl = world.place(x), pe = pl ? null : world.person(x);
      if (pl) { place = pl; city = pl.city; } else if (pe) { city = pe.city; place = pe.place ? world.place(pe.place) : null; } else city = x;
    } else { place = x.place ? world.place(x.place) : null; city = x.city || (place && place.city); }
    const c = world.city(city); if (!c) return null;
    return { city: c.key, place: place ? place.id : null, x: c.x, y: c.y, label: (place ? place.name + ', ' : '') + c.short };
  };

  /* ---------- one event, four outputs ----------
     world.event({ type, city | place | person, title, body, k ('y' | 'r' | 'g'), tk, img, src, who, kind, icon, label, hours, data })
     Each output can be switched off: news: false, post: false, card: false, mark: false. Returns the stored event. */
  world.event = function (e) {
    const G = ensure(); if (!G || !e || !e.title) return null;
    const st = state(G.seed), W = LW(), live = BW.live;
    const pl = e.place ? G.places[e.place] : null, pe = e.person ? G.people[e.person] : null;
    const city = e.city || (pl && pl.city) || (pe && pe.city) || null;
    const ev = { id: st.eid++, t: W.h, type: e.type || 'info', city: city, place: pl ? pl.id : null, person: pe ? pe.id : null, title: e.title, body: e.body || '', k: e.k || 'y' };
    if (e.data !== undefined) ev.data = e.data;
    const where = { city: ev.city, place: ev.place, eid: ev.id };
    if (e.news !== false) live.newsRaw(ev.title, ev.k, e.tk || null, e.img || '', Object.assign({ title: ev.title, body: ev.body, src: e.src || 'BW Business Daily' }, where));
    if (e.post !== false) {
      const p = Object.assign({ who: e.who || (pe ? 'wp:' + pe.id : 'news'), title: ev.title, text: ev.body || ev.title, kind: e.kind || 'news' }, where);
      if (e.img) p.img = e.img;
      live.postRaw(0, p);
    }
    if (e.card !== false && city) {
      st.cards.unshift({ id: ev.id, t: ev.t, type: ev.type, city: city, place: ev.place, person: ev.person, title: ev.title, body: ev.body, k: ev.k });
      if (st.cards.length > LIM.cards) st.cards.length = LIM.cards;
    }
    if (e.mark !== false && city) {
      st.marks.unshift({ id: ev.id, t: ev.t, until: ev.t + (e.hours || LIM.markHours), type: ev.type, city: city, place: ev.place, icon: e.icon || '', label: e.label || ev.title, k: ev.k });
      if (st.marks.length > LIM.marks) st.marks.length = LIM.marks;
    }
    st.ev.unshift(ev); if (st.ev.length > LIM.events) st.ev.length = LIM.events;
    BW.save.commit();
    bus.emit('event', ev); bus.emit('event:' + ev.type, ev);
    return ev;
  };
  const wm = () => { const G = ensure(); return G ? state(G.seed) : null; };
  /* saved extras (goods you carry, leases, losses, pending deal events) */
  world.store = function () { const s = wm(); if (s) { s.inv = s.inv || {}; s.ls = s.ls || []; s.loss = s.loss || []; s.pend = s.pend || []; s.seen = s.seen || {}; } return s; };
  /* Boogle city cards, newest first */
  world.cards = function (city, n) { const st = wm(); if (!st) return []; const out = city ? st.cards.filter(c => c.city === city) : st.cards; return n ? out.slice(0, n) : out; };
  /* map marks that have not expired */
  world.marks = function (city) { const st = wm(), W = LW(); if (!st) return []; return st.marks.filter(m => m.until > W.h && (!city || m.city === city)); };
  world.events = n => { const st = wm(); return st ? (n ? st.ev.slice(0, n) : st.ev) : []; };
  world.eventById = id => world.events().find(e => e.id === id) || null;

  /* expired map marks leave the save once a game day */
  bus.on('day', function () {
    const st = wm(), W = LW(); if (!st) return;
    if (st.marks.some(m => m.until <= W.h)) st.marks = st.marks.filter(m => m.until > W.h);
  });

  /* quick numbers for testing in the console */
  world.stats = function () {
    const G = ensure(); if (!G) return null;
    const out = { cities: G.keys.length, places: 0, people: 0, kinds: {}, types: {} };
    for (const id in G.places) { out.places++; out.kinds[G.places[id].kind] = (out.kinds[G.places[id].kind] || 0) + 1; }
    for (const id in G.people) { out.people++; out.types[G.people[id].type] = (out.types[G.people[id].type] || 0) + 1; }
    return out;
  };
})(window.BW);
