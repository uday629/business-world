/* Business World - 3D world map (pure CSS 3D + SVG, no libraries, works offline).
   Drag to pan, wheel to zoom, toolbar to tilt/rotate/toggle layers. Cities have metro borders and size
   tiers, towers for market size, an info button (history, legacy, today) and clickable landmarks
   (banks, exchanges, HQs, trade centres) that open the matching screen. The journey bar shows all levels. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, game = BW.game, S = () => BW.save.d;
  const ST = { done: ['Completed', 'g'], open: ['Open now', 'y'], cooldown: ['Opening soon', 'b'], locked: ['Locked', ''] };
  const TC = { store: '#f97316', agency: '#2f7fe0', factory: '#dc4545', estate: '#14a067', stocks: '#8b5cf6' };
  const cam = { z: 1, cx: 500, cy: 310, s: 1, tilt: 46, rot: -24, layers: { places: 1, borders: 1, levels: 1, traffic: 1, clouds: 1, heat: 0 } };
  const P = (lon, lat) => [60 + (lon + 125) * 15.04, 70 + (49.5 - lat) * 19.04];
  const tier = c => c.pop >= 8 ? ['Megacity', 30, 15] : c.pop >= 3 ? ['Large city', 22, 13] : c.pop >= 1 ? ['Mid-size city', 16, 12] : ['Small city', 11, 11];
  const cityOf = name => Object.values(BW.CITYDATA).find(c => c.name.indexOf(name) === 0);
  const bossOf = c => { const b = c.boss; return BW.CHARS[b[0]] ? { id: b[0], name: BW.CHARS[b[0]].name, title: BW.CHARS[b[0]].title } : { id: null, name: b[0], title: b[1] }; };
  const levelsIn = key => BW.LEVELS.filter(L => L.city === key);
  const hqIn = key => BW.live.all().filter(c => { const k = cityOf(c.city); return k && k.key === key; });
  const towerH = c => 12 + Math.sqrt(c.pop) * 15;
  const line = pts => 'M' + pts.map(p => P(p[0], p[1]).map(v => v.toFixed(1)).join(' ')).join('L');

  /* ---------- the land ----------
     terrain(): a filtered SVG (biomes, shaded mountain relief, grain, coastal shelf) rendered once as an image.
     detSVG(): crisp vector details on top (rivers, lakes, highways, urban areas, borders, text). */
  function landSVG(fill) {
    const M = BW.MAP_SHAPES;
    return '<svg viewBox="0 0 1000 620" width="1000" height="620" xmlns="http://www.w3.org/2000/svg"><path d="' + M.path(M.CANADA) + '" fill="' + fill + '"/><path d="' + M.path(M.MEXICO) + '" fill="' + fill + '"/><path d="' + M.path(M.USA) + '" fill="' + fill + '"/></svg>';
  }
  let TERR = null;
  function terrain() {
    if (TERR) return TERR;
    const M = BW.MAP_SHAPES, usa = M.path(M.USA), can = M.path(M.CANADA), mex = M.path(M.MEXICO), pg = (pts, f) => '<path d="' + line(pts) + 'Z" fill="' + f + '"/>';
    const s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620" width="3000" height="1860"><defs>' +
      '<filter id="rel" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="6" seed="7" result="n"/><feDiffuseLighting in="n" surfaceScale="8" diffuseConstant="1.2" lighting-color="#fff" result="l"><feDistantLight azimuth="225" elevation="40"/></feDiffuseLighting><feGaussianBlur in="SourceAlpha" stdDeviation="10" result="m"/><feComposite in="l" in2="m" operator="in"/></filter>' +
      '<filter id="gr"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .28 0 0 0 0 .16 0 0 0 .5 0"/><feComposite in2="SourceAlpha" operator="in"/></filter>' +
      '<filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="15"/></filter><filter id="b6" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<clipPath id="u"><path d="' + usa + '"/></clipPath>' +
      '<pattern id="fm" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="3.4" height="3.4" fill="#d9d68f"/><rect x="3.6" width="3.4" height="3.4" fill="#a9c47c"/><rect y="3.6" width="3.4" height="3.4" fill="#c6c98a"/><rect x="3.6" y="3.6" width="3.4" height="3.4" fill="#e0d7a0"/></pattern></defs>' +
      '<g fill="none" stroke="#bfe6f2" stroke-width="30" stroke-linejoin="round" filter="url(#b6)" opacity=".75"><path d="' + usa + '"/><path d="' + can + '"/><path d="' + mex + '"/></g>' +
      '<path d="' + can + '" fill="#9fb592"/><path d="' + mex + '" fill="#cdb98f"/><path d="' + usa + '" fill="#b4cb96"/>' +
      '<g clip-path="url(#u)"><g filter="url(#bl)">' +
        pg([[-105, 49], [-97, 49], [-97, 33], [-103, 31], [-105, 37]], '#cbcd98') +
        pg([[-120, 42], [-112, 42.5], [-111, 37.5], [-119, 37]], '#cdbf98') +
        pg([[-120, 36], [-114, 39], [-108, 37], [-103, 33], [-104, 29], [-111, 31], [-117, 32.5]], '#dcc699') +
        pg([[-115, 48], [-109, 48], [-105, 39], [-106, 33], [-109, 33], [-113, 40]], '#a5a685') +
        pg([[-125, 49], [-120, 49], [-121, 41], [-124.5, 40]], '#6c9a69') +
        pg([[-85, 47], [-67, 47.5], [-70, 41], [-76, 36], [-83, 34], [-86, 38]], '#84ad7a') +
        pg([[-95, 35], [-80, 35.5], [-80, 31], [-84, 29.5], [-90, 29], [-95, 29.5]], '#90b37e') +
        pg([[-83, 30.5], [-80.5, 30.5], [-80, 25.3], [-82, 26]], '#8cbb83') + '</g>' +
        '<g opacity=".42" filter="url(#b6)"><path d="' + line([[-100, 48], [-90, 46], [-84, 41], [-88, 37.5], [-97, 36.5], [-101, 41]]) + 'Z" fill="#000"/></g>' +
        '<path d="' + line([[-100, 48], [-90, 46], [-84, 41], [-88, 37.5], [-97, 36.5], [-101, 41]]) + 'Z" fill="url(#fm)" opacity=".34"/>' +
        '<g filter="url(#rel)" style="mix-blend-mode:multiply" opacity=".9">' +
          pg([[-116, 49], [-109, 49], [-104, 40], [-105, 33], [-109, 32], [-113, 37], [-115, 43]], '#000') +
          pg([[-123, 49], [-120.5, 49], [-118, 36], [-120, 36], [-122.5, 42]], '#000') +
          pg([[-84.5, 34.5], [-82, 35], [-76, 41.5], [-73, 44.5], [-75, 44.5], [-80, 40], [-85, 35.5]], '#000') + '</g>' +
      '</g>' +
      '<g filter="url(#gr)"><path d="' + usa + '"/><path d="' + can + '"/><path d="' + mex + '"/></g>' +
      '<path d="' + usa + '" fill="none" stroke="#efe4c4" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    return (TERR = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<g opacity=".42" filter="url(#b6)"><path d="' + line([[-100, 48], [-90, 46], [-84, 41], [-88, 37.5], [-97, 36.5], [-101, 41]]) + 'Z" fill="#000"/></g>', '')));
  }
  function detSVG() {
    const M = BW.MAP_SHAPES, C = BW.CITYDATA, keys = Object.keys(C), seen = {};
    let s = '<svg class="m3-det" viewBox="0 0 1000 620" width="1000" height="620" xmlns="http://www.w3.org/2000/svg"><defs>' +
      '<pattern id="st" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#cbc7bb"/><path d="M0 0H3M0 0V3" stroke="#a8a295" stroke-width=".5"/></pattern>' +
      '<radialGradient id="ug"><stop offset=".45" stop-color="#cfcbbf" stop-opacity=".8"/><stop offset="1" stop-color="#cfcbbf" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="heat"><stop offset="0" stop-color="#ff8a3d" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a3d" stop-opacity="0"/></radialGradient></defs>';
    const rivers = [
      [[-93.3, 45], [-91.2, 43.8], [-90.7, 42.5], [-90.5, 41.5], [-91, 40.4], [-90.2, 38.6], [-89.2, 37], [-90.05, 35.15], [-90.9, 32.35], [-91.2, 30.45], [-90.07, 29.95], [-89.3, 29.1]],
      [[-111.3, 47.5], [-104, 48], [-100.8, 46.8], [-100.35, 44.37], [-96.4, 42.5], [-95.94, 41.26], [-94.6, 39.1], [-92.2, 38.6], [-90.2, 38.6]],
      [[-80, 40.44], [-81.6, 39.3], [-84.5, 39.1], [-85.76, 38.25], [-87.6, 37.9], [-89.18, 37]],
      [[-105.8, 40.2], [-109.5, 38.5], [-111.5, 36.9], [-114.6, 36], [-114.6, 32.7]], [[-106.6, 37.7], [-106.6, 32], [-104.5, 29.6], [-99.5, 27.5], [-97.2, 25.9]], [[-117, 46.4], [-119, 46.2], [-121.2, 45.7], [-123.8, 46.2]]
    ];
    s += '<g fill="none" stroke="#5f9fd0" stroke-linecap="round" stroke-linejoin="round">' + rivers.map((r, i) => '<path d="' + line(r) + '" stroke-width="' + (i < 2 ? 1.9 : 1.3) + '"/>').join('') + '</g>';
    s += '<g fill="#6ea9d6" stroke="#a9d3ee" stroke-width=".8"><path d="' + M.path(M.MICH) + '"/>' + M.lake(-87.5, 47.6, 46, 13) + M.lake(-82.4, 44.6, 15, 26) + M.lake(-81.2, 42.25, 30, 8) + M.lake(-77.9, 43.65, 24, 7) + '<ellipse cx="' + P(-112.5, 41.1)[0].toFixed(0) + '" cy="' + P(-112.5, 41.1)[1].toFixed(0) + '" rx="7" ry="10"/></g>';
    let hw = '';
    keys.forEach(a => keys.map(b => [Math.hypot(BW.CITIES[a].x - BW.CITIES[b].x, BW.CITIES[a].y - BW.CITIES[b].y), b]).filter(x => x[1] !== a).sort((x, y) => x[0] - y[0]).slice(0, 2).forEach(x => {
      const id = [a, x[1]].sort().join(); if (seen[id]) return; seen[id] = 1; const A = BW.CITIES[a], B = BW.CITIES[x[1]];
      hw += 'M' + A.x.toFixed(0) + ' ' + A.y.toFixed(0) + 'Q' + ((A.x + B.x) / 2 + (A.y - B.y) * .08).toFixed(0) + ' ' + ((A.y + B.y) / 2 + (B.x - A.x) * .08).toFixed(0) + ' ' + B.x.toFixed(0) + ' ' + B.y.toFixed(0);
    }));
    s += '<path d="' + hw + '" fill="none" stroke="#8a7f64" stroke-width="1.6" opacity=".5"/><path d="' + hw + '" fill="none" stroke="#f4e8c2" stroke-width=".7"/>';
    /* farmland around the cities: striped fields at different angles and sizes, only on land */
    { const pc = document.createElement('canvas').getContext('2d'), usa = new Path2D(M.path(M.USA)), cols = [['#dcd78a', '#b9b45f'], ['#e4cb82', '#c9a95c'], ['#a3c677', '#7ea754'], ['#cdb990', '#a8946a']]; let fd = '<g class="fields" opacity=".9">';
      keys.forEach(k => {
        const c = C[k], p = BW.CITIES[k], R = tier(c)[1], r = new BW.RNG(k.charCodeAt(0) * 53 + k.length * 7 + 3);
        for (let i = 0; i < 10; i++) {
          const a = r.range(0, 6.283), d = R * r.range(1.35, 2.9), w = r.range(6, 16), hh = r.range(5, 11), cx = p.x + Math.cos(a) * d, cy = p.y + Math.sin(a) * d * .8, ang = r.int(0, 3) * 22 + r.range(-6, 6), cc = cols[r.int(0, 3)], sw = r.range(.9, 1.6);
          if (!pc.isPointInPath(usa, cx, cy)) continue;
          fd += '<g transform="translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + ang.toFixed(0) + ')"><rect x="' + (-w / 2).toFixed(1) + '" y="' + (-hh / 2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hh.toFixed(1) + '" fill="' + cc[0] + '" stroke="#6f7f4e" stroke-width=".4"/>';
          for (let y = -hh / 2 + sw; y < hh / 2; y += sw * 2) fd += '<rect x="' + (-w / 2).toFixed(1) + '" y="' + y.toFixed(2) + '" width="' + w.toFixed(1) + '" height="' + sw.toFixed(2) + '" fill="' + cc[1] + '"/>';
          fd += '</g>';
        }
      });
      s += fd + '</g>'; }
    if (cam.layers.heat) for (const k in C) { const c = C[k], p = BW.CITIES[k]; s += '<circle cx="' + p.x.toFixed(0) + '" cy="' + p.y.toFixed(0) + '" r="' + (20 + c.mkt.size * 9 + c.mkt.growth * 5).toFixed(0) + '" fill="url(#heat)"/>'; }
    for (const k in C) {
      const c = C[k], p = BW.CITIES[k], R = tier(c)[1], r = new BW.RNG(k.length * 131 + k.charCodeAt(0) * 7), n = 14; let d = '';
      for (let i = 0; i < n; i++) { const a = i / n * 6.283, rr = R * r.range(.82, 1.14); d += (i ? 'L' : 'M') + (p.x + Math.cos(a) * rr).toFixed(1) + ' ' + (p.y + Math.sin(a) * rr * .8).toFixed(1); }
      s += '<ellipse cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" rx="' + (R * 1.7).toFixed(0) + '" ry="' + (R * 1.36).toFixed(0) + '" fill="url(#ug)"/>' +
        '<path d="' + d + 'Z" fill="url(#st)"' + (cam.layers.borders ? ' stroke="#7d7768" stroke-width=".7" stroke-linejoin="round"' : '') + '/>' +
        '<ellipse cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" rx="' + (R * .4).toFixed(1) + '" ry="' + (R * .32).toFixed(1) + '" fill="#b3aea2" opacity=".75"/>';
    }
    const txt = (a, sz, col) => a.map(t => { const q = P(t[1], t[2]); return '<text x="' + q[0].toFixed(0) + '" y="' + q[1].toFixed(0) + '" font-size="' + sz + '" fill="' + col + '">' + t[0] + '</text>'; }).join('');
    s += '<g font-family="Segoe UI,Arial" font-weight="700" letter-spacing="4">' +
      '<g class="lb-reg">' + txt([['PACIFIC NORTHWEST', -123.5, 47.4], ['ROCKY MOUNTAINS', -110.5, 46], ['GREAT PLAINS', -101, 41], ['MIDWEST', -90, 43.5], ['SOUTHWEST', -112, 34.5], ['THE SOUTH', -88.5, 32.5], ['NORTHEAST', -74.5, 43.5], ['TEXAS', -100, 31]], 10, 'rgba(40,50,40,.38)') + '</g><g class="lb-nat" letter-spacing="8">' + txt([['UNITED STATES', -99, 39.2]], 30, 'rgba(40,50,40,.5)') + txt([['CANADA', -98, 50.2], ['MEXICO', -103, 26.5]], 22, 'rgba(40,50,40,.48)') + '</g><g class="lb-cty">' +
      txt([['PACIFIC OCEAN', -127.6, 33], ['ATLANTIC OCEAN', -72.5, 33.5], ['GULF OF MEXICO', -92, 26.6]], 11, 'rgba(255,255,255,.7)') + '</g></g>' +
      '<g class="lb-riv" font-family="Segoe UI,Arial" font-style="italic">' + txt([['Mississippi', -91.6, 34], ['Missouri', -99.5, 45.5], ['Ohio', -84.8, 38.6], ['Colorado', -113.6, 37.4], ['Rio Grande', -104, 28.6]], 8, '#2d6a9f') + '</g></svg>';
    return s;
  }

  /* ---------- city buildings: drawn on one canvas per city, only when zoomed in ----------
     Fake extrusion in the ground plane: a height H is drawn as an offset of H x tan(tilt) toward
     the top of the screen, so one flat canvas looks 3D from the current camera. */
  const HM = { 15: 20, 13: 13, 12: 8, 11: 5 }, NB = { 15: 72, 13: 44, 12: 24, 11: 12 };
  const WALL = [['#8d9fb0', '#566b80'], ['#a7b4bf', '#6d8193'], ['#7f8f9d', '#4f6172'], ['#c9c2b4', '#8c8478'], ['#d6d0c5', '#9a9388'], ['#b9b0a0', '#857c6e'], ['#b28e74', '#7d5f4c'], ['#c4b59e', '#8b7d68']];
  const ROOF = ['#8b6f5e', '#7a7f86', '#9c9184', '#6f5a4e', '#a39b90'];
  function mkCity(k) {
    const c = BW.CITYDATA[k], p = BW.CITIES[k], T = tier(c), R = T[1], t = T[2], Hm = HM[t], r = new BW.RNG(k.charCodeAt(0) * 911 + k.length * 37 + 5), cells = [];
    for (let y = -R * .8; y <= R * .8; y += 3) for (let x = -R; x <= R; x += 3) { const dd = Math.hypot(x / R, y / (R * .8)); if (dd < .95) cells.push([x + r.range(-.5, .5), y + r.range(-.5, .5), dd, dd + r.next() * .5]); }
    cells.sort((a, b) => a[3] - b[3]);
    const B = cells.slice(0, NB[t]).map(a => {
      const q = Math.pow(1 - a[2], 2.2), H = a[2] > .6 ? r.range(.5, 1.1) : .9 + q * Hm * r.range(.55, 1), tall = H > Hm * .45;
      return { x: a[0], y: a[1], w: tall ? r.range(1.3, 1.9) : r.range(1.5, 2.4), d: tall ? r.range(1.3, 1.9) : r.range(1.4, 2.2), H: H, tall: tall, c: tall ? WALL[r.int(0, 2)] : H > 1.6 ? WALL[r.int(3, 7)] : null, roof: ROOF[r.int(0, 4)], wall: ['#d9d3c8', '#cdc4b4', '#e2ddd3'][r.int(0, 2)] };
    });
    const trees = cells.slice(NB[t], NB[t] + Math.round(NB[t] * .8)).map(a => [a[0], a[1], r.range(.45, .85)]);
    const Mg = Hm * 2.4 + 6, cw = 2 * R + 2 * Mg, ch = 1.6 * R + 2 * Mg, cv = h('canvas', { class: 'm3-cv' });
    cv.style.cssText = 'left:' + (p.x - cw / 2) + 'px;top:' + (p.y - ch / 2) + 'px;width:' + cw + 'px;height:' + ch + 'px';
    return { cv: cv, B: B, trees: trees, cw: cw, ch: ch };
  }
  function paint(o, s) {
    const q = Math.min(10, Math.max(3, Math.ceil(s * (window.devicePixelRatio || 1)))), cv = o.cv, W = Math.round(o.cw * q), Hh = Math.round(o.ch * q);
    if (cv.width !== W) { cv.width = W; cv.height = Hh; }
    const g = cv.getContext('2d'), r = cam.rot * Math.PI / 180, kk = Math.tan(Math.min(cam.tilt, 66) * Math.PI / 180), ux = -Math.sin(r) * kk, uy = -Math.cos(r) * kk;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, Hh); g.setTransform(q, 0, 0, q, W / 2, Hh / 2);
    const dot = (x, y, rad, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 6.283); g.fill(); };
    o.trees.forEach(t => { dot(t[0] + .3, t[1] + .22, t[2], 'rgba(25,40,30,.28)'); dot(t[0], t[1], t[2], '#5c8a55'); dot(t[0] - .15, t[1] - .15, t[2] * .55, '#7ba972'); });
    g.fillStyle = 'rgba(22,28,45,.27)';
    o.B.forEach(b => { const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, y0 = b.y - b.d / 2, y1 = b.y + b.d / 2, a = b.H * .55, c = b.H * .32; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1 + a, y0 + c); g.lineTo(x1 + a, y1 + c); g.lineTo(x0 + a, y1 + c); g.lineTo(x0, y1); g.closePath(); g.fill(); });
    const sn = Math.sin(r), cs = Math.cos(r);
    o.B.slice().sort((a, b) => (a.x * sn + a.y * cs) - (b.x * sn + b.y * cs)).forEach(b => {
      const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, y0 = b.y - b.d / 2, y1 = b.y + b.d / 2, ox = ux * b.H, oy = uy * b.H, wc = b.c ? b.c[0] : b.wall, dk = b.c ? b.c[1] : '#9d9689', nf = Math.floor(b.H / .8);
      const quad = (ax, ay, bx, by, sh) => {
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(bx + ox, by + oy); g.lineTo(ax + ox, ay + oy); g.closePath(); g.fillStyle = wc; g.fill(); if (sh) { g.fillStyle = sh; g.fill(); }
        if (b.c && nf > 1) { g.beginPath(); for (let f = 1; f < nf; f++) { const t = f / nf; g.moveTo(ax + ox * t, ay + oy * t); g.lineTo(bx + ox * t, by + oy * t); } if (b.tall) for (const m of [.33, .66]) { g.moveTo(ax + (bx - ax) * m, ay + (by - ay) * m); g.lineTo(ax + (bx - ax) * m + ox, ay + (by - ay) * m + oy); } g.strokeStyle = dk; g.lineWidth = .13; g.globalAlpha = .6; g.stroke(); g.globalAlpha = 1; }
      };
      if (r > .02) quad(x1, y1, x1, y0, 'rgba(10,15,30,.3)'); else if (r < -.02) quad(x0, y0, x0, y1, 'rgba(255,255,255,.16)');
      quad(x0, y1, x1, y1, b.tall ? 'rgba(255,255,255,.07)' : null);
      g.fillStyle = b.c ? (b.tall ? '#b4bbc1' : '#bdb7ab') : b.roof; g.fillRect(x0 + ox, y0 + oy, b.w, b.d);
      if (!b.c) { g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x0 + ox, y0 + oy, b.w, b.d / 2); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = .1; g.beginPath(); g.moveTo(x0 + ox, b.y + oy); g.lineTo(x1 + ox, b.y + oy); g.stroke(); }
      else { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = .09; g.strokeRect(x0 + ox, y0 + oy, b.w, b.d); g.fillStyle = dk; g.fillRect(b.x + ox - .3, b.y + oy - .3, .6, .6); }
    });
  }

  BW.views.map = {
    title: 'World Map: United States',
    render(root, arg) {
      const d = S();
      let sel = null, tab = 'overview', selLevel = null;
      let goPlace = null;
      if (arg && typeof arg === 'object') { sel = arg.city || null; goPlace = arg.place || null; }
      else if (arg) { const L = typeof arg === 'number' ? game.level(arg) : null; sel = L ? L.city : arg; selLevel = L ? L.id : null; }
      else if (d.run) { sel = game.level(d.run.level).city; selLevel = d.run.level; }
      const stage = h('div', { class: 'm3-stage' }), world = h('div', { class: 'm3-world' }), plane = h('div', { class: 'm3-plane' }), info = h('div', { class: 'm3-panel' });
      stage.appendChild(world); world.appendChild(plane);
      const items = [];
      let bl = {}, raf = 0, texEl = null;
      const xf = it => { it.lab.style.transform = 'translateZ(' + it.z + 'px) rotateZ(' + (-cam.rot) + 'deg) rotateX(' + (-cam.tilt) + 'deg) scale(' + (1 / Math.max(.75, Math.pow(cam.z, .8))) + ')'; };
      const marks = () => { if (BW.mapcity) BW.mapcity.syncMarks(plane, items, it => xf(it)); };
      function build() {
        plane.textContent = ''; items.length = 0; bl = {}; if (BW.mapcity) BW.mapcity.clear();
        BW.put(plane, h('div', { class: 'm3-sea' }));
        for (let i = 6; i >= 1; i--) BW.put(plane, h('div', { class: 'm3-slab', style: { transform: 'translateZ(' + (-i * 3) + 'px)' }, html: landSVG(i > 3 ? '#6f6248' : '#8d7c5a') }));
        BW.put(plane, h('div', { class: 'm3-top', html: detSVG() }));
        plane.lastChild.insertBefore(h('img', { src: terrain(), alt: '', draggable: 'false' }), plane.lastChild.firstChild);
        /* fine ground grain on land, crisp at any zoom (small repeating texture, masked to the country shapes) */
        if (BW.mapcity) { const tx = texEl = h('div', { class: 'm3-tex' }), mk = 'url("data:image/svg+xml,' + encodeURIComponent(landSVG('#000')) + '")'; tx.style.backgroundImage = BW.mapcity.nz; tx.style.webkitMaskImage = mk; tx.style.maskImage = mk; plane.lastChild.insertBefore(tx, plane.lastChild.children[1] || null); }
        for (const k in BW.CITYDATA) {
          const c = BW.CITYDATA[k], p = BW.CITIES[k], T = tier(c), lv = levelsIn(k);
          const badges = cam.layers.levels && lv.length ? h('div', { class: 'm3-lv' }, lv.map(L => { const st = game.status(L.id); const b = h('button', { class: 'm3-b ' + st, type: 'button', title: 'Level ' + L.id + ': ' + L.title + ' (' + game.TRACK[L.track].name + ')', onclick: e => { e.stopPropagation(); selLevel = L.id; select(k); } }, st === 'locked' ? ui.icon('lock', 9) : st === 'done' ? ui.icon('check', 10) : null, 'L' + L.id); b.style.setProperty('--tc', TC[L.track]); return b; })) : null;
          const lab = h('div', { class: 'm3-lab c' + T[2] + (sel === k ? ' sel' : ''), onclick: e => { e.stopPropagation(); select(k); } }, h('small', { text: T[0] }),
            h('div', { class: 'm3-name t' + T[2] }, h('span', { text: c.name.split(',')[0] }), h('button', { class: 'm3-i', type: 'button', title: 'History, legacy and today', onclick: e => { e.stopPropagation(); cityModal(k); } }, 'i')),
            badges);
          plane.appendChild(lab); lab.style.left = p.x + 'px'; lab.style.top = p.y + 'px';
          items.push({ kind: 'city', k: k, lab: lab, z: HM[T[2]] + 5 });
        }
        if (cam.layers.places) {
          const count = {};
          BW.PLACES.forEach(pl => {
            const p = BW.CITIES[pl[0]]; if (!p) return;
            const i = count[pl[0]] = (count[pl[0]] || 0) + 1, c = BW.CITYDATA[pl[0]], R = tier(c)[1] + 14, a = -2.2 + i * 1.15;
            const el = h('button', { class: 'm3-place k-' + pl[3].toLowerCase(), type: 'button', title: pl[1] + ' (' + pl[3] + '). Click to open.', onclick: e => { e.stopPropagation(); BW.sfx('click'); ui.go(pl[4][0], pl[4][1]); } }, ui.pic(pl[2], 22), h('span', { text: pl[1] }));
            el.style.left = (p.x + Math.cos(a) * R) + 'px'; el.style.top = (p.y + Math.sin(a) * R * .8) + 'px';
            plane.appendChild(el); items.push({ kind: 'place', lab: el, z: 3 });
          });
        }
        if (cam.layers.traffic) BW.MOVERS.forEach(m => { const el = h('div', { class: 'mover ' + m.k }), s2 = el.style; s2.setProperty('--x1', m.x1 + 'px'); s2.setProperty('--y1', m.y1 + 'px'); s2.setProperty('--x2', m.x2 + 'px'); s2.setProperty('--y2', m.y2 + 'px'); s2.setProperty('--t', m.t + 's'); s2.setProperty('--a', (Math.atan2(m.y2 - m.y1, m.x2 - m.x1) * 180 / Math.PI + 90) + 'deg'); plane.appendChild(el); });
        if (cam.layers.clouds) { const r = new BW.RNG(77); for (let i = 0; i < 8; i++) { const cl = h('div', { class: 'm3-cloud' }); cl.style.cssText = 'left:' + r.int(-80, 900) + 'px;top:' + r.int(-40, 560) + 'px;width:' + r.int(120, 240) + 'px;height:' + r.int(50, 90) + 'px;animation-duration:' + r.int(70, 130) + 's;animation-delay:-' + r.int(0, 60) + 's'; plane.appendChild(cl); } }
        if (BW.mapoverlay) BW.mapoverlay.attach(plane);
        marks(); apply();
      }
      function apply() {
        const W = stage.clientWidth || 900, base = Math.max(.45, (W > 1000 ? W - 400 : W) / 1040), s = base * cam.z;
        cam.s = s; world.style.transform = 'scale(' + s + ')';
        plane.style.transform = 'rotateX(' + cam.tilt + 'deg) rotateZ(' + cam.rot + 'deg) translate(' + (500 - cam.cx) + 'px,' + (310 - cam.cy) + 'px)'; plane.style.setProperty('--rot', cam.rot + 'deg'); plane.style.setProperty('--tilt', cam.tilt + 'deg');
        const lod = cam.z < 1.5 ? 0 : cam.z < 2.3 ? 1 : cam.z < 3.2 ? 2 : cam.z < 8 ? 3 : cam.z < 24 ? 4 : 5;
        stage.setAttribute('data-lod', lod);
        /* the ground grain keeps one screen size at every zoom, so it never turns blurry */
        if (texEl) texEl.style.backgroundSize = (72 / s).toFixed(2) + 'px';
        for (const it of items) xf(it);
        zl.textContent = Math.round(cam.z * 100) + '%';
        cancelAnimationFrame(raf); raf = requestAnimationFrame(() => drawCities(lod, s));
      }
      /* buildings exist only for the (up to 3) cities nearest the middle of the view, at the closest zoom level */
      function drawCities(lod, s) {
        const cx = cam.cx, cy = cam.cy;
        const ranked = lod < 3 ? [] : Object.keys(BW.CITYDATA).map(k => [Math.hypot(BW.CITIES[k].x - cx, BW.CITIES[k].y - cy), k]).filter(a => a[0] < 190).sort((a, b) => a[0] - b[0]);
        /* the city under the middle of the view gets its real places (mapcity.js); the other near cities keep the drawn skyline */
        const fk = ranked.length && ranked[0][0] < 34 && BW.mapcity && BW.world.ready() ? ranked[0][1] : null;
        if (BW.mapcity) BW.mapcity.sync(plane, fk, items, it => xf(it));
        const near = ranked.slice(0, 3).map(a => a[1]).filter(k => k !== fk);
        for (const k in bl) if (near.indexOf(k) < 0) { bl[k].cv.remove(); delete bl[k]; }
        near.forEach(k => { if (!bl[k]) { bl[k] = mkCity(k); plane.insertBefore(bl[k].cv, plane.children[8] || null); } paint(bl[k], s); });
      }
      function focus(k, z) { const p = BW.CITIES[k]; cam.z = z || Math.max(cam.z, 2); cam.cx = p.x; cam.cy = p.y; select(k); apply(); }
      function select(k) { sel = k; if (!selLevel || game.level(selLevel).city !== k) selLevel = null; tab = 'overview'; BW.sfx('tick'); items.forEach(it => { if (it.kind === 'city') it.lab.classList.toggle('sel', it.k === k); }); drawInfo(); drawJourney(); }

      /* ---------- toolbar ---------- */
      const zl = h('b', { class: 'm3-zl', text: '100%' });
      const zoom = f => { cam.z = BW.clamp(cam.z * f, .7, 104); apply(); };
      const tb = (icon, title, fn) => h('button', { class: 'm3-tb', type: 'button', title: title, onclick: e => { e.stopPropagation(); fn(); } }, icon);
      const layersBox = h('div', { class: 'm3-layers hide' }, [['clouds', 'Clouds'], ['borders', 'City borders'], ['places', 'Banks, exchanges, HQs'], ['levels', 'Level badges'], ['traffic', 'Trucks, ships, planes'], ['heat', 'Market heat']].map(x => h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: !!cam.layers[x[0]], onchange: e => { cam.layers[x[0]] = e.target.checked ? 1 : 0; build(); } }), x[1])));
      if (BW.mapoverlay) BW.mapoverlay.control(layersBox);
      const bar = h('div', { class: 'm3-bar-tools' },
        tb('+', 'Zoom in', () => zoom(1.25)), zl, tb('-', 'Zoom out', () => zoom(.8)),
        tb('⟲', 'Rotate left', () => { cam.rot = BW.clamp(cam.rot - 10, -60, 60); apply(); }), tb('⟳', 'Rotate right', () => { cam.rot = BW.clamp(cam.rot + 10, -60, 60); apply(); }),
        tb('▲', 'Flatter', () => { cam.tilt = BW.clamp(cam.tilt - 8, 0, 66); apply(); }), tb('▼', 'More 3D', () => { cam.tilt = BW.clamp(cam.tilt + 8, 0, 66); apply(); }),
        tb('⌂', 'Reset view', () => { Object.assign(cam, { z: 1, cx: 500, cy: 310, tilt: 46, rot: -24 }); apply(); }),
        tb('✈', 'Travel to the selected city', () => { if (!sel) { BW.ui.toast('Click a city first, then press travel.'); return; } BW.travel.open(sel, stage); }),
        tb('G', 'Goals, titles, rankings and the Whisper File', () => { if (BW.meta) BW.meta.open(stage); }),
        (() => { const x = tb('WB', 'World Business: companies, markets, rivals', () => { if (BW.simpanel) BW.simpanel.open(); }); x.style.fontSize = '12px'; return x; })(),
        tb('☰', 'Layers', () => layersBox.classList.toggle('hide')));
      let drag = null;
      stage.addEventListener('pointerdown', e => { if (e.target.closest('.m3-bar-tools,.m3-layers,.m3-panel,.m3-journey,.m3-place,.m3-lab,.mc-card,.dl,.gp,.lv,.lv-tab')) return; const hit = e.target.closest('[data-pid]'); drag = { x: e.clientX, y: e.clientY, cx: cam.cx, cy: cam.cy, pid: hit ? hit.getAttribute('data-pid') : null }; stage.setPointerCapture(e.pointerId); stage.classList.add('drag'); });
      stage.addEventListener('pointermove', e => { if (!drag) return; const r = cam.rot * Math.PI / 180, du = (e.clientX - drag.x) / cam.s, dv = (e.clientY - drag.y) / (cam.s * Math.max(.35, Math.cos(cam.tilt * Math.PI / 180))); cam.cx = BW.clamp(drag.cx - (du * Math.cos(r) + dv * Math.sin(r)), 0, 1000); cam.cy = BW.clamp(drag.cy - (-du * Math.sin(r) + dv * Math.cos(r)), 0, 620); apply(); });
      stage.addEventListener('pointerup', e => { const dr = drag; drag = null; stage.classList.remove('drag'); if (dr && dr.pid && Math.hypot(e.clientX - dr.x, e.clientY - dr.y) < 5 && BW.mapcity) { BW.sfx('click'); BW.mapcity.pick(dr.pid, stage); } });
      stage.addEventListener('wheel', e => { if (e.target.closest('.m3-panel,.lv,.dl,.gp')) return; e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : .89); }, { passive: false });

      /* ---------- journey bar: all levels in order ---------- */
      const journey = h('div', { class: 'm3-journey' });
      function drawJourney() {
        journey.textContent = '';
        const tracks = ['store', 'agency', 'factory', 'estate', 'stocks'];
        BW.put(journey, tracks.map(t => {
          const Ls = BW.LEVELS.filter(L => L.track === t);
          const g = h('div', { class: 'm3-jg' }, h('div', { class: 'm3-jt', text: game.TRACK[t].name }),
            h('div', { class: 'row', style: { gap: '4px' } }, Ls.map(L => { const st = game.status(L.id), b = h('button', { class: 'm3-jb ' + st + (selLevel === L.id ? ' on' : ''), type: 'button', title: 'Level ' + L.id + ': ' + L.title + ', ' + BW.CITIES[L.city].name, onclick: () => { selLevel = L.id; focus(L.city, 4); } }, st === 'done' ? ui.icon('check', 11) : st === 'locked' ? ui.icon('lock', 10) : null, String(L.id)); b.style.setProperty('--tc', TC[t]); return b; })));
          g.style.setProperty('--tc', TC[t]); return g;
        }));
      }

      /* ---------- side panel ---------- */
      let timerEl = null;
      function drawInfo() {
        info.textContent = ''; timerEl = null;
        if (!sel) return national();
        const c = BW.CITYDATA[sel], b = bossOf(c), lv = levelsIn(sel), hq = hqIn(sel), T = tier(c), places = BW.PLACES.filter(p => p[0] === sel);
        const TABS = [['overview', 'Overview'], ['land', 'Land'], ['industry', 'Industry'], ['market', 'Market'], ['people', 'People'], ['biz', 'Places']];
        BW.put(info,
          h('div', { class: 'm3-ph' }, h('div', null, h('div', { class: 'lbl', text: T[0] + ' . ' + c.act }), h('h2', { text: c.name })),
            h('div', { class: 'row' }, ui.btn('History', () => cityModal(sel), 'sm'), h('button', { class: 'xbtn', type: 'button', title: 'Back to USA', onclick: () => { sel = null; selLevel = null; items.forEach(it => it.lab.classList && it.lab.classList.remove('sel')); drawInfo(); drawJourney(); } }, ui.icon('x', 18)))),
          h('div', { class: 'm3-boss' }, BW.avatar(b.name, 50), h('div', null, h('div', { class: 'lbl', text: 'Most powerful here' }), b.id ? h('a', { class: 'bg-link', text: b.name, onclick: () => ui.go('bugle', { type: 'char', id: b.id }) }) : h('b', { text: b.name }), h('div', { class: 'muted small', text: b.title }))),
          selLevel ? levelCard(game.level(selLevel), true) : null,
          h('div', { class: 'seg m3-tabs' }, TABS.map(t => h('button', { class: 'seg-b' + (tab === t[0] ? ' on' : ''), type: 'button', text: t[1], onclick: () => { tab = t[0]; drawInfo(); } }))));
        const meter = (label, v, max, cls) => h('div', null, h('div', { class: 'row between small' }, h('span', { text: label }), h('b', { text: v + ' / ' + max })), ui.bar(v / max, cls));
        if (tab === 'overview') {
          BW.put(info, h('p', { class: 'prose', style: { fontSize: '14px' }, text: c.story }),
            h('div', { class: 'kpis' }, ui.kpi('Metro population', 'about ' + c.pop + 'M'), ui.kpi('Market growth', F.pct(c.mkt.growth / 100, 1) + '/yr', c.mkt.growth > 2 ? 'up' : ''), ui.kpi('State income tax', c.noTax ? 'None' : 'Yes'), ui.kpi('Companies based here', String(hq.length))),
            lv.length ? h('div', { class: 'lbl', text: 'Levels in this city' }) : null, lv.filter(L => L.id !== selLevel).map(L => levelCard(L)),
            !lv.length ? h('div', { class: 'muted small', text: 'No level is played here. You can still study it, visit its places, and trade with its businesses.' }) : null);
        } else if (tab === 'land') {
          const home = Math.round(c.land * 1400 / 1000) * 1000;
          BW.put(info, h('div', { class: 'kpis' }, ui.kpi('Land, per sq ft', F.usd(c.land)), ui.kpi('Office rent, sq ft/yr', F.usd(c.rent)), ui.kpi('Typical home', F.usd(home)), ui.kpi('Wages vs US', c.wage + '%', c.wage > 110 ? 'down' : 'up')),
            h('div', { class: 'wsec b' }, h('h3', { text: 'What it means for you' }), h('p', { class: 'prose', style: { fontSize: '13.5px' }, text: (c.land > 300 ? 'Space is very expensive: factories and warehouses rarely make sense, offices must earn a lot per square foot. ' : c.land < 50 ? 'Land is cheap: factories, warehouses and rentals cost little to build, but local prices and rents are low too. ' : 'Land costs are moderate. ') + (c.wage > 115 ? 'Wages are high: hire carefully and automate wisely. ' : c.wage < 95 ? 'Wages are below the national level, which helps labour-heavy businesses. ' : '') + (c.noTax ? 'No state income tax on wages helps attract workers and head offices.' : '') })),
            h('p', { class: 'muted small', text: 'Land, rent and home prices are Business World values for comparing cities, not real quotes.' }));
        } else if (tab === 'industry') {
          const ic = ['factory', 'gears', 'office_building', 'cargo_truck', 'analytics_report'];
          BW.put(info, c.ind.map((x, i) => h('div', { class: 'res row' }, ui.pic(ic[i % ic.length], 28), h('b', { text: x }))));
        } else if (tab === 'market') {
          BW.put(info, h('div', { class: 'goalbox' }, h('div', { class: 'lbl', text: 'Market type' }), h('b', { text: c.mkt.type })),
            meter('Market size', c.mkt.size, 5, 'b'), meter('Competition', c.mkt.comp, 5, c.mkt.comp >= 4 ? 'r' : ''),
            h('div', { class: 'wsec y' }, h('h3', { text: 'How to win here' }), h('p', { class: 'prose', style: { fontSize: '13.5px' }, text: advice(c) })));
        } else if (tab === 'people') {
          const r = new BW.RNG(sel.length * 977 + sel.charCodeAt(0)), locals = r.shuffle(BW.CROWD.filter(p => !p.char)).slice(0, 4);
          const based = Object.keys(BW.CHARS).filter(k => BW.CHARS[k].city === sel && k !== b.id);
          BW.put(info, based.length ? h('div', { class: 'lbl', text: 'Known business people based here' }) : null,
            based.map(k => h('div', { class: 'res row', onclick: () => ui.go('bugle', { type: 'char', id: k }) }, BW.avatar(BW.CHARS[k].name, 38), h('div', null, h('b', { text: BW.CHARS[k].name }), h('div', { class: 'muted small', text: BW.CHARS[k].title })))),
            h('div', { class: 'lbl', text: 'People you may meet' }), locals.map(p => h('div', { class: 'res row' }, BW.avatar(p.name, 34), h('div', null, h('b', { text: p.name }), h('div', { class: 'muted small', text: p.role })))));
        } else {
          BW.put(info, places.length ? h('div', { class: 'lbl', text: 'Places on the map (click to open)' }) : null,
            places.map(pl => h('div', { class: 'res row', onclick: () => ui.go(pl[4][0], pl[4][1]) }, ui.pic(pl[2], 30), h('div', { class: 'grow' }, h('b', { text: pl[1] }), h('div', { class: 'muted small', text: pl[3] })), ui.icon('arrow', 14))),
            hq.length ? h('div', { class: 'lbl', text: 'Listed companies based here' }) : null,
            hq.map(x => h('div', { class: 'res', onclick: () => ui.go('bugle', { type: 'co', id: x.tk }) }, h('div', { class: 'row between' }, h('span', null, h('b', { class: 'tkr', text: x.tk }), ' ' + x.name), h('b', { text: F.usd2(BW.live.q(x.tk)) })), h('div', { class: 'muted small', text: x.sector + (x.owner ? ' . ' + BW.CHARS[x.owner].name : '') }))),
            !places.length && !hq.length ? h('p', { class: 'muted', text: 'No banks, exchanges or head offices here yet.' }) : null);
        }
        tick();
      }
      function advice(c) {
        const t = [];
        if (c.mkt.comp >= 5) t.push('Competition is brutal: compete on a clear niche, not on price.');
        else if (c.mkt.comp <= 2) t.push('Few competitors: being first and reliable can make you the local default.');
        if (c.mkt.size >= 5) t.push('The market is enormous, so even a tiny share can be a big business, but advertising is expensive.');
        if (c.mkt.growth > 2.4) t.push('Fast growth brings customers and new rivals every month. Move early.');
        if (c.mkt.growth < .8) t.push('Slow growth: you win customers from others, not from new demand. Keep the ones you have.');
        if (/Price/.test(c.mkt.type)) t.push('Buyers compare prices: keep costs lean and show value clearly.');
        if (/brand|Rich|Wealthy|Educated/.test(c.mkt.type)) t.push('Buyers pay for brand and quality. Cheap looks suspicious here.');
        if (/Tourist|holiday/.test(c.mkt.type)) t.push('Seasonal demand: save in busy months for the slow ones.');
        if (/Government/.test(c.mkt.type)) t.push('The biggest customer is the government: slow to decide, reliable to pay, strict on rules.');
        return t.join(' ') || 'A balanced market: good products, fair prices and honest service win.';
      }
      function levelCard(L, big) {
        const st = game.status(L.id), T = game.TRACK[L.track], pass = d.progress.passed[L.id];
        const card = h('div', { class: 'm3-level' + (big ? ' big' : '') }, h('div', { class: 'row between' }, h('span', { class: 'm3-lt', text: 'Level ' + L.id + ' . ' + T.name }), h('span', { class: 'pill ' + ST[st][1], text: ST[st][0] })),
          h('b', { class: 'm3-ln', text: L.title }), h('div', { class: 'muted small', text: L.sub }), big ? h('div', { class: 'small', text: L.goalText }) : null,
          big && L.learn ? h('ul', { class: 'm3-learn' }, L.learn.map(x => h('li', { text: x }))) : null,
          pass ? h('div', { class: 'stars', style: { justifyContent: 'flex-start' } }, [1, 2, 3].map(i => h('span', { class: i <= pass.stars ? 'on' : '' }, ui.icon('star', 16)))) : null,
          st === 'cooldown' ? h('div', { class: 'key' }, ui.icon('clock', 15), timerEl = h('span')) : null,
          st === 'locked' ? h('div', { class: 'muted small', text: 'Pass Level ' + (L.id - 1) + ' to unlock.' }) : null,
          big && st !== 'locked' && !pass && BW.missions && BW.world.ready() ? h('div', { class: 'col' }, h('div', { class: 'lbl', text: 'Mission goals (on the map)' }), BW.missions.rowsEl(BW.missions.progress(L.id)), h('div', { class: 'small muted', text: 'Play it in any city you like: the goals count wherever you do them.' })) : null,
          (st === 'open' || st === 'done') ? ui.btn(d.run && d.run.level === L.id ? 'Continue' : st === 'done' ? 'Replay for stars' : 'Start level ' + L.id, () => game.begin(L.id), 'primary sm', 'arrow') : null,
          (st === 'open' || st === 'done') && BW.missions && BW.world.ready() && BW.missions.anchor(L) ? h('a', { class: 'bg-link small', text: 'Starts at ' + BW.missions.anchor(L).name + '. Show on map', onclick: () => ui.go('map', { city: L.city, place: BW.missions.anchor(L).id }) }) : null,
          !big ? h('a', { class: 'bg-link small', text: 'Details', onclick: () => { selLevel = L.id; drawInfo(); drawJourney(); } }) : null);
        card.style.setProperty('--tc', TC[L.track]);
        return card;
      }
      function national() {
        const rf = BW.CHARS.rocket_faller, nxt = BW.LEVELS[Math.min(d.progress.unlocked, BW.LEVELS.length) - 1];
        const big = Object.values(BW.CITYDATA).sort((a, b) => b.pop - a.pop);
        BW.put(info, h('div', { class: 'm3-ph' }, h('div', null, h('div', { class: 'lbl', text: 'Business World' }), h('h2', { text: 'United States' }))),
          h('div', { class: 'm3-boss', style: { borderColor: '#f0a92e' } }, BW.avatar(rf.name, 58, 'ambitious'), h('div', null, h('div', { class: 'lbl', text: 'Owns the board' }), h('a', { class: 'bg-link', text: rf.name, onclick: () => ui.go('bugle', { type: 'char', id: 'rocket_faller' }) }), h('div', { class: 'muted small', text: 'Oil in Houston, steel in Detroit and Pittsburgh, towers in New York. Every market here pays him a toll somewhere.' }))),
          nxt ? levelCard(nxt, true) : null,
          nxt ? ui.btn('Fly to ' + BW.CITIES[nxt.city].name.split(',')[0], () => { selLevel = nxt.id; focus(nxt.city, 4); }, 'sm') : null,
          h('div', { class: 'kpis' }, ui.kpi('Cities', String(Object.keys(BW.CITYDATA).length)), ui.kpi('Megacities', String(big.filter(c => c.pop >= 8).length)), ui.kpi('BW Index', BW.live.index().toFixed(0))),
          h('div', { class: 'lbl', text: 'Cities by size' }),
          big.map(c => h('div', { class: 'm3-crow', onclick: () => focus(c.key, 4) }, h('b', { text: c.name.split(',')[0] }), h('span', { class: 'muted small', text: tier(c)[0] }), h('span', { class: 'small', text: c.pop + 'M' }))),
          h('p', { class: 'muted small', text: 'Drag to move, scroll to zoom: city names appear first, then landmarks, then every building. Click a city name for details, the i button for its history, and any icon on the map to open that place.' }));
      }
      function tick() { if (!timerEl) return; const left = game.cooldownLeft(); if (left <= 0) { drawInfo(); return; } timerEl.textContent = 'Opens in ' + game.clock(left).split(' (')[0]; }

      BW.put(stage, bar, layersBox, info, journey);
      BW.put(root, stage);
      if (BW.missions) BW.missions.ready();
      build(); drawInfo(); drawJourney();
      /* "Go to map" from anywhere: ui.go('map', {city, place}) flies to the city, or right to the building */
      function goTo(pid) {
        const p = BW.world.ready() && BW.world.place(pid); if (!p) return;
        const at = BW.mapcity.pos(p); cam.z = 16; cam.cx = at.x; cam.cy = at.y; select(p.city); apply(); BW.mapcity.pick(pid, stage);
      }
      requestAnimationFrame(() => { if (goPlace) goTo(goPlace); else if (sel) focus(sel, 4); else apply(); });
      const onR = () => apply(); window.addEventListener('resize', onR);
      const iv = setInterval(tick, 1000);
      const offs = BW.bus ? ['event', 'day', 'travel', 'side'].map(t => BW.bus.on(t, marks)) : [];
      return () => { clearInterval(iv); window.removeEventListener('resize', onR); offs.forEach(f => f()); if (BW.deal) BW.deal.close(); if (BW.mapcity) BW.mapcity.clear(); };
    }
  };

  /* history, legacy and the city today */
  function cityModal(k) {
    const c = BW.CITYDATA[k], lore = BW.CITYLORE[k] || ['', '', ''], b = bossOf(c), hq = hqIn(k), T = tier(c), lv = levelsIn(k);
    ui.modal({ title: c.name, icon: 'document_search', wide: true, buttons: [{ label: 'Close', cls: 'primary' }],
      body: h('div', { class: 'col' },
        h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: T[0] }), h('span', { class: 'pill', text: 'Metro about ' + c.pop + 'M people' }), h('span', { class: 'pill b', text: c.mkt.type }), c.noTax ? h('span', { class: 'pill g', text: 'No state income tax' }) : null),
        h('div', { class: 'wsec b' }, h('h3', { text: 'History' }), h('p', { class: 'prose', text: lore[0] })),
        h('div', { class: 'wsec y' }, h('h3', { text: 'Business legacy' }), h('p', { class: 'prose', text: lore[1] })),
        h('div', { class: 'wsec g' }, h('h3', { text: 'Today in Business World' }), h('p', { class: 'prose', text: lore[2] }),
          h('div', { class: 'kpis' }, ui.kpi('Most powerful', b.name), ui.kpi('Market growth', F.pct(c.mkt.growth / 100, 1) + '/yr'), ui.kpi('Competition', c.mkt.comp + ' / 5'), ui.kpi('Levels here', lv.length ? lv.map(L => L.id).join(', ') : 'None')),
          hq.length ? h('div', { class: 'row wrap', style: { marginTop: '8px' } }, hq.map(x => h('span', { class: 'chip', style: { cursor: 'pointer' }, onclick: () => ui.go('bugle', { type: 'co', id: x.tk }) }, h('b', { class: 'tkr', text: x.tk }), F.usd2(BW.live.q(x.tk))))) : null),
        h('p', { class: 'muted small', text: 'History uses well-known public facts. Companies, people and prices in "Today" are fictional.' })) });
  }
})(window.BW);
