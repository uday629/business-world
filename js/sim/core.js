/* Business World - simulation core. The single source of truth for the simulated world.
   State lives in BW.save.d.sim (saved with the normal autosave). Modules register on tick tiers
   (hour, day, week, month) and on init. Every change goes out through core.emit(type, ent, cause, ctx):
   it is stored in world history and sent on the bus as 'sim:<TYPE>' and 'sim'.
   Runs in the browser and in node (tools/simtest.js). Needs BW.TUNE (data/tune.js). */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core = {};
  const T = () => BW.TUNE;
  const V = 1;
  const tiers = { init: [], hour: [], day: [], week: [], month: [] };
  let S = null, busy = false;

  /* ---------- registration ---------- */
  /* fn(S, fresh) for init; fn(dt, S) for ticks (dt = hours for hour tier, days otherwise). Lower order runs first. */
  core.register = function (tier, name, fn, order) {
    const L = tiers[tier];
    if (!L || typeof fn !== 'function') return;
    const i = L.findIndex(x => x.name === name);
    const it = { name: name, fn: fn, order: order == null ? 50 : order };
    if (i >= 0) L[i] = it; else L.push(it);
    L.sort((a, b) => a.order - b.order);
    if (tier === 'init' && S) run1(it, S, false);
  };
  function run1(it, a, b) { try { it.fn(a, b); } catch (e) { if (typeof console !== 'undefined') console.error('[sim] ' + it.name, e); } }
  function runTier(tier, dt) { const L = tiers[tier]; for (let i = 0; i < L.length; i++) run1(L[i], dt, S); }

  /* ---------- state ---------- */
  function fresh(seed) {
    return { v: V, h: 0, seed: seed >>> 0 || 1, rng: seed >>> 0 || 1, nid: 1, speed: 1, hist: [], m: {} };
  }
  /* d = the save object (BW.save.d or a test object). seed only matters for a new world. */
  core.init = function (d, seed) {
    if (!d) return null;
    let isNew = false;
    if (!d.sim || d.sim.v !== V || typeof d.sim.h !== 'number') {
      const sd = seed || (d.wm && d.wm.seed) || (BW.newSeed ? BW.newSeed() : 12345);
      d.sim = fresh(sd); isNew = true;
    }
    S = d.sim;
    if (!Array.isArray(S.hist)) S.hist = [];
    if (!S.m) S.m = {};
    tiers.init.forEach(it => run1(it, S, isNew));
    return S;
  };
  /* follows the real save: a wipe or load swaps BW.save.d, so we re-attach */
  core.ensure = function () {
    const d = BW.save && BW.save.d;
    if (d && (!S || d.sim !== S)) core.init(d);
    return S;
  };
  core.state = () => S;
  core.mod = name => { if (!S) return null; return S.m[name] || (S.m[name] = {}); };
  core.day = hh => Math.floor((hh == null ? (S ? S.h : 0) : hh) / 24) + 1;
  core.uid = p => (p || 'x') + (S.nid++).toString(36);

  /* ---------- seeded random, state saved in S.rng ---------- */
  const rng = core.rng = {
    next() {
      let t = (S.rng = (S.rng + 0x6D2B79F5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(a, b) { return a + (b - a) * rng.next(); },
    int(a, b) { return a + Math.floor(rng.next() * (b - a + 1)); },
    pick(arr) { return arr && arr.length ? arr[Math.floor(rng.next() * arr.length)] : undefined; },
    chance(p) { return rng.next() < p; },
    gauss() { const u = Math.max(1e-9, rng.next()), v = rng.next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v); }
  };

  /* ---------- math helpers shared by all sim modules ---------- */
  core.clamp = (x, a, b) => (x !== x ? a : x < a ? a : x > b ? b : x);
  core.num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : (d || 0));
  core.r2 = x => Math.round(x * 100) / 100;

  /* ---------- events and history ---------- */
  core.emit = function (type, ent, cause, ctx) {
    if (!S) return null;
    const ev = { id: S.nid++, type: type, t: S.h, cause: cause || null, ent: ent || {}, ctx: ctx || {} };
    if (!T().tick.noHistory || T().tick.noHistory.indexOf(type) < 0) S.hist.push(ev);
    const max = T().tick.historyMax;
    if (S.hist.length > max) S.hist.splice(0, S.hist.length - max);
    const ls = (lis[type] || []).concat(lis['*'] || []);
    for (let i = 0; i < ls.length; i++) { try { ls[i](ev); } catch (e) { if (typeof console !== 'undefined') console.error('[sim] on ' + type, e); } }
    if (BW.bus) { BW.bus.emit('sim:' + type, ev); BW.bus.emit('sim', ev); }
    return ev;
  };
  /* sim modules react to each other here (works in node too). '*' = every event */
  const lis = Object.create(null);
  core.on = function (type, fn) { if (typeof fn === 'function') lis[type] = (lis[type] || []).concat(fn); };
  /* q: { type, ent (any entity id), since (sim hour), limit } newest first */
  core.history = function (q) {
    if (!S) return [];
    q = q || {};
    const out = [], lim = q.limit || 50;
    for (let i = S.hist.length - 1; i >= 0 && out.length < lim; i--) {
      const e = S.hist[i];
      if (q.since != null && e.t < q.since) break;
      if (q.type && e.type !== q.type) continue;
      if (q.ent) { let hit = false; for (const k in e.ent) if (e.ent[k] === q.ent) { hit = true; break; } if (!hit) continue; }
      out.push(e);
    }
    return out;
  };

  /* ---------- clock ---------- */
  core.pause = () => { if (S) S.speed = 0; };
  core.resume = () => { if (S && !S.speed) S.speed = 1; };
  core.setSpeed = x => { if (!S) return 0; const sp = T().tick.speeds; S.speed = sp.indexOf(x) >= 0 ? x : 1; return S.speed; };
  core.paused = () => !S || !S.speed;

  function step(dtH) {
    const h0 = S.h; S.h += dtH;
    runTier('hour', dtH);
    const d0 = Math.floor(h0 / 24), d1 = Math.floor(S.h / 24);
    for (let d = d0 + 1; d <= d1; d++) {
      runTier('day', 1);
      if (d % T().tick.weekDays === 0) runTier('week', T().tick.weekDays);
      if (d % T().tick.monthDays === 0) runTier('month', T().tick.monthDays);
    }
  }
  /* advance the world. Up to two days: hour by hour. Longer: coarse day steps (offline catch-up). */
  core.tick = function (hours, force) {
    if (!S || busy) return 0;
    if (!force && !S.speed) return 0;
    hours = core.clamp(Math.floor(core.num(hours)), 0, T().tick.maxHoursPerCall);
    if (!hours) return 0;
    busy = true;
    try {
      if (hours <= 48) for (let i = 0; i < hours; i++) step(1);
      else {
        let left = hours;
        const firstH = (24 - (S.h % 24)) % 24;
        if (firstH && left >= firstH) { step(firstH); left -= firstH; }
        while (left >= 24) { step(24); left -= 24; }
        if (left) step(left);
      }
    } finally { busy = false; }
    return hours;
  };
  core.offline = hours => core.tick(Math.min(core.num(hours), T().tick.offlineMaxDays * 24), true);

  /* ---------- stable hash of the whole state (save/load tests) ---------- */
  core.hash = function (obj) {
    const s = JSON.stringify(obj === undefined ? S : obj);
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16);
  };

  /* ---------- browser hook: the world clock (js/live.js) drives the simulation ---------- */
  if (BW.bus) {
    BW.bus.on('hour', function () {
      if (!core.ensure() || !S.speed) return;
      core.tick(T().tick.busHourToSimHours * S.speed);
    });
  }
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
