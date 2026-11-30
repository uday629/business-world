/* Business World - map overlay: one colored disc per city, colored by a simulation metric (BW.TUNE.overlay.ramp).
   BW.mapoverlay = { set(metric|null), metric(), attach(plane), control(box), metrics }.
   Non-destructive: one wrapper element with one disc per city is appended to the map plane (map3d.js build() calls
   attach(plane) after it redraws, the same elements are reused). Values are recomputed at most once per game day
   (bus 'day') and when the metric changes. Shown at low zoom only (data-lod 0-2). Default off. */
(function (BW) {
  'use strict';
  const O = BW.mapoverlay = {};
  const METRICS = [
    { v: 'demand', l: 'Demand (value per day)' }, { v: 'competition', l: 'Competition (sellers)' }, { v: 'opportunity', l: 'Opportunity' },
    { v: 'price', l: 'Price level' }, { v: 'risk', l: 'Risk (outages, bad news)' }, { v: 'mine', l: 'My companies' }
  ];
  O.metrics = METRICS;
  let metric = null, plane = null, wrap = null, legend = null, sel = null, ctrl = null, lastDay = -1;
  const discs = {};   /* city -> element, reused */

  function css() {
    if (document.getElementById('mo-css')) return;
    const st = document.createElement('style'); st.id = 'mo-css';
    st.textContent = '.mo-w{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;transform:translateZ(2px)}' +
      '.mo-d{position:absolute;border-radius:50%;pointer-events:none;opacity:.8}' +
      '.m3-stage[data-lod="3"] .mo-w,.m3-stage[data-lod="4"] .mo-w,.m3-stage[data-lod="5"] .mo-w{display:none}' +
      '.mo-leg{position:absolute;left:12px;bottom:12px;z-index:6;padding:8px 10px;border-radius:12px;background:rgba(255,253,248,.95);box-shadow:var(--sh);font-size:11px;font-weight:600;color:#16203a;pointer-events:none}' +
      '.mo-leg i{display:block;height:8px;width:150px;border-radius:4px;margin:4px 0 2px}' +
      '.mo-leg span{display:flex;justify-content:space-between;font-weight:500;color:#4b5875}' +
      '.mo-ctl{display:flex;flex-direction:column;gap:4px;border-top:1px solid rgba(0,0,0,.1);padding-top:6px}' +
      '.mo-ctl select{font:inherit;padding:3px 6px;border-radius:8px;border:1px solid rgba(0,0,0,.2);background:#fff}';
    document.head.appendChild(st);
  }

  /* ---------- colors ---------- */
  const ramp = () => (BW.TUNE && BW.TUNE.overlay && BW.TUNE.overlay.ramp) || ['#1b3a5c', '#d9b44a', '#b02a2a'];
  const rgb = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  function color(t) {
    const r = ramp(), x = Math.min(1, Math.max(0, t)) * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x)), f = x - i;
    const a = rgb(r[i]), b = rgb(r[i + 1]);
    return 'rgb(' + a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',') + ')';
  }

  /* ---------- values ---------- */
  function raw(m, city, S) {
    const secs = S.market.sectors();
    if (m === 'mine') return S.ops.list({ owner: 'P', city: city, open: 1 }).length;
    if (m === 'risk') {
      let v = 0;
      const sup = S.supply && S.supply.info(city);
      if (sup && sup.base && sup.base.down) v += 2;
      return v;
    }
    let sum = 0, n = 0, mx = -Infinity;
    secs.forEach(sk => {
      const i = S.market.info(city, sk); if (!i) return;
      const ref = BW.TUNE.sectors[sk].refPrice;
      if (m === 'demand') sum += i.demand * i.price;
      else if (m === 'competition') sum += i.sellers;
      else if (m === 'opportunity') mx = Math.max(mx, i.opportunity);
      else if (m === 'price') { sum += i.price / ref; n++; }
    });
    if (m === 'opportunity') return mx === -Infinity ? 0 : mx;
    if (m === 'price') return n ? sum / n : 1;
    return sum;
  }
  function compute() {
    const S = BW.sim;
    if (!metric || !S || !S.core || !S.core.ensure() || !BW.CITIES) return null;
    const keys = Object.keys(BW.CITIES), v = {};
    keys.forEach(k => { v[k] = raw(metric, k, S); });
    if (metric === 'risk') {
      const st = S.core.state(), bad = S.core.history({ type: 'EVENT', since: st.h - 30 * 24, limit: 400 });
      bad.forEach(e => { if (e.ent.city && v[e.ent.city] != null && e.ctx && e.ctx.sent < 0) v[e.ent.city] += 1; });
    }
    let lo = Infinity, hi = -Infinity;
    keys.forEach(k => { lo = Math.min(lo, v[k]); hi = Math.max(hi, v[k]); });
    const out = {};
    keys.forEach(k => {
      if (metric === 'price') out[k] = (v[k] - 0.7) / 0.8;
      else if (metric === 'risk' || metric === 'mine') out[k] = v[k] / Math.max(3, hi);
      else out[k] = hi - lo > 1e-9 ? (v[k] - lo) / (hi - lo) : 0.5;
    });
    return out;
  }

  /* ---------- drawing ---------- */
  function paint() {
    if (!wrap || !plane || !plane.isConnected) return;
    wrap.style.display = metric ? '' : 'none';
    if (legend) legend.style.display = metric ? '' : 'none';
    if (!metric) return;
    const t = compute(); if (!t) return;
    for (const k in t) {
      const p = BW.CITIES[k]; if (!p) continue;
      let el = discs[k];
      if (!el) { el = discs[k] = document.createElement('div'); el.className = 'mo-d'; wrap.appendChild(el); }
      const r = 24 + 26 * t[k], c = color(t[k]);
      el.style.cssText = 'left:' + (p.x - r) + 'px;top:' + (p.y - r) + 'px;width:' + 2 * r + 'px;height:' + 2 * r + 'px;background:radial-gradient(circle,' + c + ' 0%,' + c + ' 38%,transparent 72%)';
    }
    const m = METRICS.find(x => x.v === metric);
    legend.firstChild.textContent = m ? m.l : '';
    legend.children[1].style.background = 'linear-gradient(90deg,' + ramp().join(',') + ')';
  }

  /* map3d.js build() calls this after each redraw of the plane */
  O.attach = function (pl) {
    css();
    plane = pl;
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'mo-w'; }
    if (!legend) {
      legend = document.createElement('div'); legend.className = 'mo-leg';
      const b = document.createElement('b'), g = document.createElement('i'), s = document.createElement('span');
      s.innerHTML = '<em>low</em><em>high</em>'; s.querySelectorAll('em').forEach(e => { e.style.fontStyle = 'normal'; });
      legend.appendChild(b); legend.appendChild(g); legend.appendChild(s);
    }
    pl.appendChild(wrap);
    const stage = pl.closest ? pl.closest('.m3-stage') : null;
    if (stage) stage.appendChild(legend);
    paint();
  };

  /* control inside the map's layers box (map3d.js) */
  O.control = function (box) {
    css();
    ctrl = document.createElement('div'); ctrl.className = 'mo-ctl';
    const t = document.createElement('div'); t.textContent = 'Business overlay';
    sel = document.createElement('select');
    [{ v: '', l: 'Off' }].concat(METRICS).forEach(m => { const o = document.createElement('option'); o.value = m.v; o.textContent = m.l; sel.appendChild(o); });
    sel.value = metric || '';
    sel.addEventListener('change', e => { e.stopPropagation(); O.set(sel.value || null); });
    ctrl.appendChild(t); ctrl.appendChild(sel);
    box.appendChild(ctrl);
  };

  O.metric = () => metric;
  O.set = function (m) {
    metric = METRICS.some(x => x.v === m) ? m : null;
    if (sel) sel.value = metric || '';
    lastDay = -1;
    paint();
  };

  if (BW.bus) BW.bus.on('day', () => {
    if (!metric || !wrap || !plane || !plane.isConnected) return;
    const S = BW.sim, d = S && S.core && S.core.state() ? S.core.day() : -1;
    if (d === lastDay) return;
    lastDay = d; paint();
  });
})(window.BW = window.BW || {});
