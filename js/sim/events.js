/* Business World - dynamic event engine. Event defs (BW.SIM_EVENTS, format in tools/EVENT_SCHEMA.md) fire at random
   (daily roll per eligible entity) or when a sim event happens (def.on). Effects go through ledger/ops/market/npc/supply.
   Player choices wait in st.pend (auto: last choice after the timeout), NPC owners choose by a simple utility. */
(function (BW) {
  'use strict';
  const sim = BW.sim = BW.sim || {};
  const core = sim.core;
  const E = sim.events = {};
  const W = 'world';
  const TU = () => BW.TUNE, TE = () => BW.TUNE.events;
  let st = null, depth = 0;
  const extra = [];   /* defs added with E.define */

  core.register('init', 'events', function () {
    st = core.mod('events');
    st.cd = st.cd || {}; st.pend = st.pend || []; st.fu = st.fu || []; st.log = st.log || [];
  }, 15);

  /* ---------- defs ---------- */
  E.defs = () => (Array.isArray(BW.SIM_EVENTS) ? BW.SIM_EVENTS : []).filter(d => d && !extra.some(x => x.id === d.id)).concat(extra);
  E.def = id => E.defs().find(d => d.id === id) || null;
  E.define = function (def) {
    if (!def || !def.id) return false;
    const i = extra.findIndex(x => x.id === def.id);
    if (i >= 0) extra[i] = def; else extra.push(def);
    return true;
  };

  /* ---------- entities: { key, company?, owner?, city, sector?, co? } ---------- */
  const O = () => sim.ops, L = () => sim.ledger, M = () => sim.market, N = () => sim.npc;
  const open = () => O().list({ open: 1 }).sort((a, b) => (a.id < b.id ? -1 : 1));
  function ent(scope, key) {
    if (scope === 'company') {
      const c = O().get(key);
      return c && c.open ? { key: key, company: c.id, owner: c.o, city: c.c, sector: c.s, co: c } : null;
    }
    if (scope === 'market') {
      const p = String(key).split('|');
      return p.length === 2 && O().inMarket(p[0], p[1]).length ? { key: key, city: p[0], sector: p[1] } : null;
    }
    if (scope === 'city') return open().some(c => c.c === key) ? { key: key, city: key } : null;
    return null;
  }
  function keys(def) {
    const sc = def.scope || 'company', ok = c => !def.sectors || !def.sectors.length || def.sectors.indexOf(c.s) >= 0, set = {};
    open().filter(ok).forEach(c => { set[sc === 'company' ? c.id : sc === 'market' ? c.c + '|' + c.s : c.c] = 1; });
    return Object.keys(set).sort();
  }

  /* ---------- conditions ---------- */
  E.check = function (def, e) {
    if (typeof e === 'string') e = ent(def.scope || 'company', e);
    if (!def || !e) return false;
    const cnd = def.cond || {}, sc = def.scope || 'company', co = e.co, d = core.day();
    if (def.sectors && def.sectors.length) {
      if (e.sector) { if (def.sectors.indexOf(e.sector) < 0) return false; }
      else if (!open().some(c => c.c === e.city && def.sectors.indexOf(c.s) >= 0)) return false;
    }
    if (cnd.minDay != null && d < cnd.minDay) return false;
    if (cnd.rivalsAtLeast != null) {
      const n = e.sector ? O().inMarket(e.city, e.sector).length : open().filter(c => c.c === e.city).length;
      if (n < cnd.rivalsAtLeast) return false;
    }
    if (cnd.unmetAbove != null && e.sector) {
      const i = M().info(e.city, e.sector);
      if (!i || !(i.demand > 0) || i.unmet / i.demand <= cnd.unmetAbove) return false;
    }
    if (sc === 'company' && co) {   /* company-only conds */
      const sh = L().sheet(co.id);
      if (cnd.profitBelow != null && !(sh.profit30 < cnd.profitBelow)) return false;
      if (cnd.profitAbove != null && !(sh.profit30 > cnd.profitAbove)) return false;
      if (cnd.cashBelow != null && !(sh.cash < cnd.cashBelow)) return false;
      if (cnd.cashAbove != null && !(sh.cash > cnd.cashAbove)) return false;
      if (cnd.staffAtLeast != null && co.staff < cnd.staffAtLeast) return false;
      if (cnd.ownerIs != null && (cnd.ownerIs === 'P' ? co.o !== 'P' : co.o === 'P')) return false;
      if (cnd.shareAbove != null || cnd.shareBelow != null) {
        const i = M().info(co.c, co.s), x = i && i.shares.find(s => s.id === co.id), s = x ? x.share : 0;
        if (cnd.shareAbove != null && !(s > cnd.shareAbove)) return false;
        if (cnd.shareBelow != null && !(s < cnd.shareBelow)) return false;
      }
    }
    return true;
  };
  const onCd = (def, key) => { const t = st.cd[def.id + '|' + key]; return t != null && core.day() - t < core.num(def.cooldownDays); };

  /* ---------- effects ---------- */
  E.apply = function (effects, ctx) {
    ctx = ctx || {};
    (effects || []).forEach(f => { try { one(f, ctx); } catch (e) { if (typeof console !== 'undefined') console.error('[events] effect', f && f.k, e); } });
  };
  /* fixed amounts in the data are for a company with about 100k revenue a month; scale to this company */
  function size(cid) { const s = L().sheet(cid); return core.clamp((s ? s.revenue30 : 0) / BW.TUNE.events.refMonthlyRevenue, BW.TUNE.events.sizeBounds[0], BW.TUNE.events.sizeBounds[1]); }
  function one(f, ctx) {
    if (!f) return;
    const co = ctx.company ? O().get(ctx.company) : null, cid = co && co.open ? co.id : null, b = TU().bounds, why = ctx.def || null;
    switch (f.k) {
      case 'cash': {
        if (!cid) return;
        let amt = core.num(f.amt) * size(cid);
        if (f.pct != null) { const a = L().acct(cid); amt = a && a.c > 0 ? a.c * core.num(f.pct) : 0; }
        if (amt > 0) L().post({ from: W, to: cid, amt: amt, kind: 'other', memo: why });
        else if (amt < 0) L().post({ from: cid, to: W, amt: -amt, kind: 'cost', memo: why, force: true });
        return;
      }
      case 'fine': if (cid && f.amt > 0) L().post({ from: cid, to: W, amt: f.amt * size(cid), kind: 'fine', memo: why, force: true }); return;
      case 'quality': if (cid) co.q = core.clamp(co.q + core.num(f.d), b.quality[0], b.quality[1]); return;
      case 'rep': if (cid) co.rep = core.clamp(co.rep + core.num(f.d), 0.2, 2); return;
      case 'staff': if (cid) { const n = Math.round(core.num(f.d)); if (n > 0) O().hire(cid, n); else if (n < 0) O().fire(cid, -n); } return;
      case 'price': if (cid) O().setPrice(cid, co.p * core.num(f.mult, 1)); return;
      case 'stock': {
        if (!cid) return;
        const m = Math.max(0, core.num(f.mult, 1));
        co.stock *= m;
        if (m < 1) { const a = L().acct(cid), bk = a && a.as.inv || 0; if (bk > 0) L().consume(cid, 'inv', bk * (1 - m), 'cost'); }
        return;
      }
      case 'demand': if (ctx.city && ctx.sectorKey) M().shock(ctx.city, ctx.sectorKey, f.mult, f.days, why); return;
      case 'trend': {
        if (!ctx.city || !ctx.sectorKey) return;
        const m = M().get(ctx.city, ctx.sectorKey); if (m) m.tr = core.clamp(m.tr + core.num(f.d), b.trend[0], b.trend[1]);
        return;
      }
      case 'supply': if (ctx.city && sim.supply) sim.supply.fail('sup:' + ctx.city, f.days, why); return;
      case 'rel': {
        if (!ctx.city || !ctx.sectorKey || !ctx.owner) return;
        const seen = {};
        O().inMarket(ctx.city, ctx.sectorKey).forEach(c => {
          if (c.o === ctx.owner || seen[c.o]) return; seen[c.o] = 1;
          if (N().get(c.o)) N().adjust(c.o, ctx.owner, f.field, core.num(f.d), why);
        });
        return;
      }
    }
  }

  /* ---------- fire ---------- */
  const ownerName = o => o === 'P' ? 'You' : (N() && N().get(o) ? N().get(o).n : o);
  const fill = (s, tags) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => (tags[k] != null ? tags[k] : m));
  /* rough utility of a choice for an npc */
  function score(ch, co, greed) {
    const a = L().acct(co.id), cash = a ? a.c : 0, unit = Math.max(1000, cash * 0.1);
    let s = 0, cost = 0;
    (ch.effects || []).forEach(f => {
      let v = 0;
      if (f.k === 'cash') v = f.pct != null ? Math.max(0, cash) * core.num(f.pct) : core.num(f.amt);
      else if (f.k === 'fine') v = -core.num(f.amt);
      else if (f.k === 'quality' || f.k === 'rep' || f.k === 'trend') v = core.num(f.d) * unit * 5;
      else if (f.k === 'demand') v = (core.num(f.mult, 1) - 1) * Math.min(30, core.num(f.days, 7)) / 30 * unit * 5;
      else if (f.k === 'price') v = (core.num(f.mult, 1) - 1) * unit;
      else if (f.k === 'stock') v = (core.num(f.mult, 1) - 1) * unit;
      s += v; if (v < 0) cost += -v;
    });
    return greed > 0.6 ? s - cost * 0.5 : s;
  }
  function addLog(rec) { st.log.push(rec); if (st.log.length > 100) st.log.splice(0, st.log.length - 100); }

  /* schedule follow-ups [{id, delay, prob}] of a def or of a taken choice */
  function sched(list, def, key) {
    (list || []).forEach(f => {
      if (!f || !f.id || !core.rng.chance(f.prob == null ? 1 : f.prob)) return;
      const dl = f.delay || TE().followUpDelayDays;
      st.fu.push({ def: f.id, ent: key, scope: (E.def(f.id) || def).scope || 'company', due: core.day() + core.rng.int(dl[0], dl[1]), parent: def.id });
    });
  }

  E.fire = function (defId, entKey, cause) {
    const def = E.def(defId); if (!def || !st) return null;
    const sc = def.scope || 'company', e = ent(sc, entKey); if (!e) return null;
    const co = e.co, lab = e.sector && TU().sectors[e.sector] ? TU().sectors[e.sector].label : '';
    const ctx = { company: co ? co.id : undefined, owner: e.owner, city: e.city, sectorKey: e.sector, def: def.id };
    const tags = { company: co ? co.n : '', owner: e.owner ? ownerName(e.owner) : '', city: e.city, sector: lab };
    const rec = { id: core.uid('ev'), def: def.id, t: core.state().h, ent: e.key, choice: null };
    st.cd[def.id + '|' + e.key] = core.day();
    addLog(rec);
    E.apply(def.effects, ctx);
    const en = { city: e.city, def: def.id };
    if (co) { en.company = co.id; en.owner = co.o; }
    if (e.sector) en.sector = e.sector;
    core.emit('EVENT', en, cause || null, { title: fill(def.title, tags), text: fill(def.text, tags), sent: core.num(def.sent), fired: rec.id });
    const ch = def.choices;
    if (co && ch && ch.length) {
      if (co.o === 'P') {
        const p = { id: core.uid('pe'), def: def.id, ent: e.key, until: core.day() + Math.max(1, core.num(def.timeoutDays, 3)) };
        st.pend.push(p);
        core.emit('EVENT_CHOICE', en, def.id, { fired: rec.id, pend: p.id, choices: ch.map(c => ({ id: c.id, label: c.label })) });
      } else {
        const pr = N() && N().get(co.o), greed = pr ? pr.tr.greed : 0.5;
        let best = null, bs = -Infinity;
        ch.forEach(c => { const v = score(c, co, greed); if (v > bs) { bs = v; best = c; } });
        if (best) { rec.choice = best.id; E.apply(best.effects, ctx); sched(best.follow, def, e.key); }
      }
    }
    sched(def.follow, def, e.key);
    return rec;
  };

  /* ---------- player choices ---------- */
  function ctxOf(def, key) {
    const e = ent(def.scope || 'company', key); if (!e) return null;
    return { company: e.co ? e.co.id : undefined, owner: e.owner, city: e.city, sectorKey: e.sector, def: def.id };
  }
  function resolve(p, choice, auto) {
    const i = st.pend.indexOf(p); if (i >= 0) st.pend.splice(i, 1);
    const def = E.def(p.def), ctx = def && ctxOf(def, p.ent);
    if (ctx) E.apply(choice.effects, ctx);
    if (def) sched(choice.follow, def, p.ent);
    for (let k = st.log.length - 1; k >= 0; k--) if (st.log[k].def === p.def && st.log[k].ent === p.ent) { st.log[k].choice = choice.id; break; }
    core.emit('EVENT_CHOSEN', { company: p.ent, def: p.def }, null, auto ? { choice: choice.id, auto: true } : { choice: choice.id });
  }
  E.choose = function (pendId, choiceId) {
    const p = st && st.pend.find(x => x.id === pendId); if (!p) return false;
    const def = E.def(p.def), c = def && (def.choices || []).find(x => x.id === choiceId); if (!c) return false;
    resolve(p, c, false);
    return true;
  };
  E.pending = () => (st ? st.pend.map(p => Object.assign({}, p)) : []);
  E.log = n => (st ? st.log.slice(-(n || 20)).reverse() : []);

  /* ---------- daily tick: expire choices, follow-ups, random roll ---------- */
  core.register('day', 'events', function () {
    if (!st) return;
    const d = core.day();
    st.pend.slice().forEach(p => {
      if (p.until >= d) return;
      const def = E.def(p.def), ch = def && def.choices;
      if (!ch || !ch.length) { st.pend.splice(st.pend.indexOf(p), 1); return; }
      resolve(p, ch[ch.length - 1], true);
    });
    const due = st.fu.filter(f => f.due <= d);
    st.fu = st.fu.filter(f => f.due > d);
    due.forEach(f => E.fire(f.def, f.ent, 'follow:' + f.parent));
    let n = 0;
    const defs = E.defs();
    for (let i = 0; i < defs.length && n < TE().maxActive; i++) {
      const def = defs[i]; if (!def || def.on) continue;
      const p = (def.prob != null ? def.prob : TE().dailyBaseProb / 100) * TE().probMult, ks = keys(def);
      for (let j = 0; j < ks.length && n < TE().maxActive; j++) {
        if (onCd(def, ks[j])) continue;
        const e = ent(def.scope || 'company', ks[j]);
        if (!e || !E.check(def, e)) continue;
        if (core.rng.chance(p) && E.fire(def.id, ks[j], null)) n++;
      }
    }
  }, 35);

  /* ---------- triggers: defs with 'on' ---------- */
  const SKIP = { EVENT: 1, EVENT_CHOICE: 1, EVENT_CHOSEN: 1 };
  core.on('*', function (ev) {
    if (!st || SKIP[ev.type] || depth >= 3) return;
    const defs = E.defs().filter(d => d && d.on === ev.type);
    if (!defs.length) return;
    depth++;
    try {
      defs.forEach(def => {
        const sc = def.scope || 'company', x = ev.ent || {}, cx = ev.ctx || {};
        let key = null;
        if (sc === 'company') key = x.company;
        else if (sc === 'market') {
          const c = x.company ? O().get(x.company) : null, ci = x.city || (c && c.c), se = cx.sector || x.sector || (c && c.s);
          if (ci && se) key = ci + '|' + se;
        } else key = x.city || (x.company && O().get(x.company) ? O().get(x.company).c : null);
        if (!key || onCd(def, key)) return;
        const e = ent(sc, key);
        if (!e || !E.check(def, e)) return;
        if (core.rng.chance(def.prob == null ? 1 : def.prob)) E.fire(def.id, key, ev.type);
      });
    } finally { depth--; }
  });
})(typeof window !== 'undefined' ? (window.BW = window.BW || {}) : (globalThis.BW = globalThis.BW || {}));
