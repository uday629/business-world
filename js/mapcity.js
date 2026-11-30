/* Business World - city detail on the 3D map: every Place of the shared World drawn as a building, plot, field or station.
   Buildings are CSS 3D boxes (4 walls + roof), so floors stack in the same 3D plane as map3d.js. One city is drawn at a time
   (the one nearest the middle of the view), so cost stays small. Icons are code-drawn SVG. Data comes from js/world.js.
   map3d.js calls: sync (city layer), syncMarks (pop-up opportunity pins), pick (click on a place), pos, card. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt;
  const mc = BW.mapcity = {};
  const CELL = 3.8;
  const KC = { bank: '#2f8f6a', court: '#6b5b8a', gov: '#475569', tax: '#64748b', media: '#d9462b', exchange: '#8b5cf6', law: '#8a6a2a', shop: '#e08a2e', market: '#d9622b', agency: '#2f7fe0', company: '#5b6fd0', factory: '#7a6a62', house: '#3f9b6a', land: '#a8955a', farm: '#5aa23a', police: '#3b5a9a' };
  /* ---------- look: textured, shaded buildings ----------
     Walls and roofs are CSS 3D faces. Every building gets its own look from its id: palette, size (+-7 percent), 90 degree turn, small shift.
     Textures: one tiny noise image (grain) + window and floor patterns + a small drawn front (door, shopfront, rolling doors). Shade: darker right and back
     walls, darker base, soft contact shadow, roof edge light. Houses, shops and barns get gable roofs (two slopes and two gable ends). */
  const hn = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
  const NZ = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .1 0 0 0 0 .1 0 0 0 .9 -.3"/></filter><rect width="64" height="64" filter="url(#n)"/></svg>') + '")';
  const dc = inner => 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" preserveAspectRatio="none">' + inner + '</svg>') + '")';
  const GL = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9cde6"/><stop offset="1" stop-color="#4d7a9c"/></linearGradient>';
  const DEC = {
    house: dc('<defs>' + GL + '</defs><rect x="12" y="9" width="20" height="22" fill="url(#g)"/><rect x="12" y="9" width="20" height="22" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M22 9V31M12 20H32" stroke="#fff" stroke-width="1.3"/><rect x="68" y="9" width="20" height="22" fill="url(#g)"/><rect x="68" y="9" width="20" height="22" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M78 9V31M68 20H88" stroke="#fff" stroke-width="1.3"/><rect x="42" y="10" width="16" height="30" rx="1.5" fill="#7a4b32"/><rect x="45" y="13" width="10" height="9" fill="#c9a37a" opacity=".5"/><circle cx="55" cy="27" r="1.3" fill="#e8c36a"/><rect x="40" y="37" width="20" height="3" fill="rgba(0,0,0,.18)"/>'),
    shop: dc('<defs>' + GL + '</defs><rect x="0" y="0" width="100" height="6" fill="rgba(0,0,0,.22)"/><rect x="7" y="12" width="52" height="26" fill="url(#g)"/><path d="M33 12V38M7 25H59" stroke="#fff" stroke-width="1.3"/><path d="M10 14L28 14L12 30Z" fill="#fff" opacity=".28"/><rect x="66" y="12" width="26" height="28" rx="1" fill="#33404f"/><rect x="69" y="15" width="20" height="14" fill="url(#g)" opacity=".8"/><circle cx="88" cy="28" r="1.2" fill="#e8c36a"/><rect x="0" y="38" width="100" height="2" fill="rgba(0,0,0,.2)"/>'),
    market: dc('<rect x="0" y="0" width="100" height="16" fill="rgba(0,0,0,.25)"/><path d="M0 0H100" stroke="#fff" stroke-width="0"/><rect x="4" y="18" width="92" height="22" fill="rgba(35,28,22,.78)"/><path d="M22 18V40M40 18V40M58 18V40M76 18V40" stroke="#c9a766" stroke-width="2.4"/><rect x="8" y="28" width="12" height="9" fill="#d9822b"/><rect x="44" y="30" width="12" height="7" fill="#7aa84e"/><rect x="80" y="28" width="12" height="9" fill="#c94f3d"/>'),
    agency: dc('<defs>' + GL + '</defs><rect x="5" y="8" width="90" height="26" fill="url(#g)"/><path d="M23 8V34M41 8V34M59 8V34M77 8V34" stroke="#fff" stroke-width="1.6"/><path d="M5 8H95V34H5Z" fill="none" stroke="#fff" stroke-width="2"/><rect x="0" y="34" width="100" height="6" fill="rgba(0,0,0,.22)"/>'),
    company: dc('<defs>' + GL + '</defs><rect x="24" y="6" width="52" height="34" fill="url(#g)"/><path d="M50 6V40M37 6V40M63 6V40" stroke="#fff" stroke-width="1.4"/><rect x="45" y="18" width="10" height="22" fill="#26384a"/><rect x="0" y="34" width="100" height="6" fill="rgba(0,0,0,.25)"/><rect x="20" y="3" width="60" height="3" fill="rgba(0,0,0,.3)"/>'),
    factory: dc('<rect x="8" y="10" width="34" height="30" fill="#8b9097"/><path d="M8 16H42M8 22H42M8 28H42M8 34H42" stroke="#6f747b" stroke-width="1.4"/><rect x="58" y="10" width="34" height="30" fill="#8b9097"/><path d="M58 16H92M58 22H92M58 28H92M58 34H92" stroke="#6f747b" stroke-width="1.4"/><path d="M0 38H100" stroke="#e0b93b" stroke-width="3" stroke-dasharray="6 4"/>'),
    police: dc('<defs>' + GL + '</defs><rect x="0" y="28" width="100" height="12" fill="#2c4a80"/><rect x="40" y="8" width="20" height="32" fill="#ecf1f8"/><path d="M50 8V40" stroke="#2c4a80" stroke-width="1.6"/><rect x="8" y="10" width="22" height="16" fill="url(#g)"/><rect x="70" y="10" width="22" height="16" fill="url(#g)"/><path d="M50 3l2 4 4 .6-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.6z" fill="#e8c36a"/>'),
    barn: dc('<rect x="26" y="6" width="48" height="34" fill="#6e2f22"/><path d="M26 6L74 40M74 6L26 40M26 6H74V40H26Z" stroke="#ecdcc4" stroke-width="2.2" fill="none"/>')
  };

  /* institution looks: temple fronts (columns, entablature, steps) for banks, courts, government and exchanges, a newsroom screen for media, offices for tax and law */
  const cols = (n, x0, x1) => { let s = ''; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1); s += '<rect x="' + (x - 2.2).toFixed(1) + '" y="10" width="4.4" height="24" fill="#f7f3ea" stroke="rgba(0,0,0,.3)" stroke-width=".5"/>'; } return s; };
  const temple = (n, door) => '<rect x="0" y="3" width="100" height="7" fill="rgba(0,0,0,.16)"/><rect x="0" y="4" width="100" height="1.2" fill="rgba(255,255,255,.5)"/>' + cols(n, 8, 92) + door + '<rect x="0" y="34" width="100" height="6" fill="rgba(0,0,0,.2)"/><rect x="0" y="31.5" width="100" height="2.5" fill="rgba(255,255,255,.4)"/>';
  const mediaDec = c => dc('<rect x="5" y="4" width="90" height="24" fill="#0e1c28"/><rect x="8" y="7" width="40" height="18" fill="' + (c || '#c8202a') + '"/><path d="M13 20H43M13 14H34" stroke="#fff" stroke-width="2.2" opacity=".85"/><path d="M53 10H90M53 16H86M53 22H90" stroke="#9fd0ff" stroke-width="1.8"/><rect x="0" y="30" width="100" height="10" fill="rgba(0,0,0,.25)"/><rect x="40" y="30" width="20" height="10" fill="#26384a"/>');
  Object.assign(DEC, {
    bank: dc(temple(6, '<rect x="43" y="14" width="14" height="20" fill="#2a3a4a"/><circle cx="50" cy="23" r="4" fill="none" stroke="#d9b24a" stroke-width="1.3"/><path d="M50 19V27M46 23H54" stroke="#d9b24a" stroke-width="1"/>')),
    court: dc(temple(6, '<rect x="44" y="14" width="12" height="20" fill="#3a2f2a"/><path d="M50 15V22M45 18H55M45 18L43 22H47ZM55 18L53 22H57Z" stroke="#d9b24a" stroke-width="1.1" fill="none"/>')),
    gov: dc(temple(8, '<rect x="45" y="12" width="10" height="22" fill="#26384a"/><rect x="46.5" y="14" width="7" height="8" fill="#b8892b" opacity=".55"/>')),
    exchange: dc(temple(8, '<rect x="44" y="14" width="12" height="20" fill="#2a3a4a"/>') + '<rect x="18" y="11" width="64" height="3" fill="#b8892b"/>'),
    tax: dc('<defs>' + GL + '</defs><rect x="6" y="9" width="24" height="20" fill="url(#g)"/><rect x="70" y="9" width="24" height="20" fill="url(#g)"/><path d="M18 9V29M82 9V29M6 19H30M70 19H94" stroke="#fff" stroke-width="1.2"/><rect x="42" y="9" width="16" height="31" fill="#2c3a4a"/><circle cx="50" cy="19" r="4.6" fill="none" stroke="#d9b24a" stroke-width="1.3"/><rect x="0" y="34" width="100" height="6" fill="rgba(0,0,0,.2)"/>'),
    law: dc('<defs>' + GL + '</defs><rect x="10" y="9" width="26" height="20" fill="url(#g)"/><rect x="64" y="9" width="26" height="20" fill="url(#g)"/><path d="M23 9V29M77 9V29" stroke="#fff" stroke-width="1.2"/><rect x="42" y="9" width="16" height="31" fill="#4a2f26"/><rect x="44" y="17" width="12" height="4" fill="#d9b24a"/><rect x="0" y="36" width="100" height="4" fill="rgba(0,0,0,.2)"/>')
  });
  const P = (a, b, c, d) => [a, b, c, d];
  /* visual height: tall towers are compressed above 8 floors so a 30 floor tower stays in proportion */
  const vh = (fl, sp) => sp.fh * (Math.min(fl, 8) + Math.max(0, fl - 8) * .4);
  const SPEC = {
    bank: { w: 3.3, d: 2.7, fh: 1.9, roof: 'gable', rh: .55, dec: 'bank', pal: [P('#efe9dc', '#cdc4b0', '#7a8a96', '#4e6a86')] },
    court: { w: 3.4, d: 2.8, fh: 2.0, roof: 'gable', rh: .5, dec: 'court', feat: 'dome', pal: [P('#e6e1d6', '#bfb7a6', '#8f8a80', '#51607a')] },
    gov: { w: 3.8, d: 3.0, fh: 1.9, roof: 'flat', dec: 'gov', feat: 'domeflag', pal: [P('#f2efe8', '#cfcabf', '#c9c6bd', '#4a5f80')] },
    tax: { w: 2.9, d: 2.5, fh: 1.6, roof: 'flat', dec: 'tax', feat: 'flag', pal: [P('#b9bec6', '#8d939c', '#a9aeb6', '#3f566e')] },
    media: { w: 2.2, d: 2.2, fh: 1.4, roof: 'flat', dec: 'media', feat: 'dish', pal: [P('#9fc0d8', '#6f93b0', '#c7d2da', '#1f3f5c')] },
    exchange: { w: 3.5, d: 2.8, fh: 1.9, roof: 'gable', rh: .6, dec: 'exchange', feat: 'flags2', pal: [P('#f0e8d2', '#cfc2a0', '#8f7f5a', '#51607a')] },
    law: { w: 2.2, d: 2.0, fh: 1.5, roof: 'flat', dec: 'law', pal: [P('#c98f78', '#a56f5a', '#8a8f96', '#6c93ab')] },
    shop: { w: 2.5, d: 2.1, fh: 1.8, roof: 'gable', rh: .55, dec: 'shop', aw: ['#c94f3d', '#2f7fa8', '#3f9b6a', '#d99a2b'], pal: [P('#efe0bd', '#cdb68a', '#b9573f', '#6f8fa8'), P('#e9d6c0', '#c4a98a', '#7d8a96', '#5f84a0'), P('#f0e6d2', '#d2c2a2', '#a85a45', '#6c93ab'), P('#e3dccd', '#bfb5a2', '#8a5a48', '#78909c')] },
    market: { w: 3.0, d: 2.5, fh: 1.7, roof: 'flat', dec: 'market', aw: ['#d9622b', '#3f9b6a', '#2f7fa8', '#c94f3d'], pal: [P('#f0c38a', '#cf9a5c', '#a9a091', '#8a6a4a'), P('#e8d0a4', '#c4a678', '#9a948a', '#7d6a50'), P('#f2d7b0', '#d0b088', '#b0a89a', '#8c7458')] },
    agency: { w: 2.3, d: 2.3, fh: 1.5, roof: 'flat', dec: 'agency', pal: [P('#b9cde3', '#8aa6c4', '#6f90b8', '#2f5f9a'), P('#c9d8e6', '#9bb2c8', '#7f9bbb', '#3a6a9e'), P('#d4cfe6', '#a8a0c4', '#8a84b0', '#4a4a8a')] },
    company: { w: 2.5, d: 2.5, fh: 1.3, roof: 'flat', dec: 'company', pal: [P('#a9bccf', '#7d93a9', '#c0c9d2', '#2c4a68'), P('#b8c4d0', '#8a98a8', '#cfd4da', '#33516e'), P('#c4c0b4', '#9a9588', '#d6d2c8', '#3a4f62'), P('#9fb4c6', '#738aa0', '#b8c4cf', '#244560')] },
    factory: { w: 3.2, d: 2.7, fh: 2.5, roof: 'flat', dec: 'factory', pal: [P('#b4a29a', '#8c7a72', '#7f8a93', '#5b5550'), P('#bdb6a8', '#968f80', '#858d94', '#5e5a52'), P('#a8a8a8', '#818181', '#767e86', '#4a4a4a')] },
    house: { w: 2.0, d: 1.9, fh: 1.5, roof: 'gable', rh: .75, dec: 'house', pal: [P('#f1e8d8', '#d3c6ae', '#a8523c', '#7894ab'), P('#e6efe2', '#c2cfbc', '#6f6a66', '#7a94a8'), P('#f3e2cf', '#d6bea0', '#8f4a3a', '#7690a4'), P('#e2e9f1', '#bcc7d4', '#5f6b78', '#7a96ac')] },
    police: { w: 2.5, d: 2.2, fh: 1.7, roof: 'flat', dec: 'police', pal: [P('#a9b8d6', '#7c8fb6', '#34507f', '#2b3f66')] },
    barn: { w: 1.5, d: 1.3, fh: 1.4, roof: 'gable', rh: .55, dec: 'barn', fixed: 1, pal: [P('#c46a4c', '#9c4a32', '#6e3a2c', '#6e3a2c')] }
  };
  const ICON = {
    bank: '<path d="M10 2L2 7v1.5h16V7zM4 10h2v6H4zM9 10h2v6H9zM14 10h2v6h-2zM2 17h16v2H2z"/>',
    court: '<path d="M9.2 3h1.6v11H9.2z"/><path d="M4 5.5h12v1.4H4z"/><path d="M2 12l2.5-5L7 12zM13 12l2.5-5 2.5 5z" opacity=".8"/><path d="M5 15.5h10V18H5z"/>',
    gov: '<path d="M10 2l8 5.5v1H2v-1zM4 10h2v6H4zM9 10h2v6H9zM14 10h2v6h-2zM2 17h16v2H2z"/><circle cx="10" cy="6" r="1.2" fill="var(--k)"/>',
    tax: '<circle cx="10" cy="10" r="7.5"/><path d="M10 5v10M7.5 7.5h3.5a1.6 1.6 0 010 3.2H8.7a1.6 1.6 0 000 3.2h3.8" stroke="var(--k)" stroke-width="1.3" fill="none"/>',
    media: '<path d="M3 5h14v9H3z"/><path d="M7 17h6M10 14v3" stroke="#fff" stroke-width="1.5"/><path d="M5.5 7h9v4.5h-9z" fill="var(--k)"/>',
    exchange: '<path d="M2 16h16v2H2zM4 8h2v7H4zM9 4h2v11H9zM14 10h2v5h-2z"/>',
    law: '<path d="M4 3h9a2 2 0 012 2v12H6a2 2 0 01-2-2z"/><path d="M6.5 6h6M6.5 9h6" stroke="var(--k)" stroke-width="1.2" fill="none"/>',
    shop: '<path d="M2 8l1.6-5h12.8L18 8z"/><path d="M3.5 9.5h13V17h-13z" opacity=".75"/><path d="M8.5 12h3v5h-3z" fill="var(--k)"/>',
    market: '<path d="M2 7h16l-1 3H3z"/><path d="M4 10h2v7H4zM14 10h2v7h-2z" opacity=".75"/><path d="M8 12h4v2H8z"/>',
    agency: '<path d="M3 8l9-4v10L3 12z"/><path d="M13 8.5c2 .4 3.4 1.2 3.4 2.5S15 13.1 13 13.5z" opacity=".75"/><path d="M5 12.5l1.2 4h2.2l-1-3.6z"/>',
    company: '<path d="M5 17V3h7v14z"/><path d="M12 8h4v9h-4z" opacity=".75"/><path d="M7 5.5h1.5V7H7zM9.5 5.5H11V7H9.5zM7 9h1.5v1.5H7zM9.5 9H11v1.5H9.5z" fill="var(--k)"/>',
    factory: '<path d="M2 17V9l5 3V9l5 3V9l4 2V4h2v13z"/>',
    house: '<path d="M10 3l8 7h-2.5v7h-11v-7H2z"/><path d="M8.5 12h3v5h-3z" fill="var(--k)"/>',
    land: '<path d="M3 15l7-3 7 3-7 3z"/><path d="M9.2 3h1.6v10H9.2z"/><path d="M10.8 3.5H16V7h-5.2z" opacity=".8"/>',
    farm: '<path d="M10 3c2 2 2 4 0 6-2-2-2-4 0-6zM6 8c2 1 2.5 3 1 5-2-1-2.5-3-1-5zM14 8c2 1 2.5 3 1 5-2-1-2.5-3-1-5zM9.2 11h1.6v6H9.2z"/>',
    police: '<path d="M10 2l6 2.5v5c0 4-3 6.5-6 8-3-1.5-6-4-6-8v-5z"/><path d="M10 6l1.2 2.4 2.6.4-1.9 1.8.5 2.6L10 12l-2.4 1.2.5-2.6L6.2 8.8l2.6-.4z" fill="var(--k)"/>',
    mark: '<path d="M10 2l8 15H2z"/><path d="M9.2 7h1.6v5H9.2zM9.2 13.2h1.6v1.6H9.2z" fill="var(--k)"/>'
  };
  const svg = k => '<svg viewBox="0 0 20 20" width="14" height="14" fill="#fff">' + (ICON[k] || '') + '</svg>';
  mc.icon = svg; mc.nz = NZ;
  mc.color = k => KC[k] || '#16203a';

  const hf = n => (n > 1 ? n + ' floors' : '1 floor');
  const cell = (c, gx, gy) => { const m = (c.grid - 1) / 2; return [(gx - m) * CELL, (gy - m) * CELL]; };
  /* map-space position of a place (centre of its block) */
  mc.pos = function (p) {
    const c = BW.world.city(p.city), o = BW.CITIES[p.city], q = cell(c, p.gx, p.gy);
    return { x: o.x + q[0], y: o.y + q[1] };
  };
  mc.height = p => (p.kind === 'land' ? 0 : Math.max(.4, vh(p.floors, SPEC[p.kind] || SPEC.shop)));

  /* roof features: flag poles, a stacked dome, a satellite dish. Plain absolutely placed faces, so no extra CSS is needed. */
  function feat(el, f, w, d, H, rh) {
    const top = H + rh, add = (css) => { const e = h('div', { class: 'f ft' }); e.style.cssText = css; el.appendChild(e); };
    const flag = (xp, yp) => { add('left:' + xp + '%;top:' + yp + '%;width:.07px;height:2.3px;background:#8a8f96;transform-origin:0 0;transform:translateZ(' + top.toFixed(2) + 'px) rotateX(90deg)'); add('left:calc(' + xp + '% + .07px);top:' + yp + '%;width:.95px;height:.58px;background:linear-gradient(#c0392b 0 33%,#f4f1ea 33% 66%,#2c4a80 66%);transform-origin:0 0;transform:translateZ(' + (top + 1.7).toFixed(2) + 'px) rotateX(90deg)'); };
    if (f === 'flag') flag(50, 50);
    if (f === 'flags2') { flag(14, 50); flag(86, 50); }
    if (f === 'dome' || f === 'domeflag') {
      const R = Math.min(w, d) * .27;
      [[R, 0, '#d8dde2'], [R * .84, R * .3, '#d2d8de'], [R * .58, R * .56, '#c8cfd6'], [R * .28, R * .8, '#e0b53b']].forEach(a => add('left:50%;top:50%;width:' + (a[0] * 2).toFixed(2) + 'px;height:' + (a[0] * 2).toFixed(2) + 'px;margin:' + (-a[0]).toFixed(2) + 'px 0 0 ' + (-a[0]).toFixed(2) + 'px;border-radius:50%;background-color:' + a[2] + ';background-image:radial-gradient(circle at 35% 30%,rgba(255,255,255,.55),rgba(0,0,0,.2));box-shadow:0 0 0 .06px rgba(0,0,0,.3);transform:translateZ(' + (top + a[1]).toFixed(2) + 'px)'));
      if (f === 'domeflag') flag(50, 22);
    }
    if (f === 'dish') {
      add('left:64%;top:38%;width:1.1px;height:1.1px;margin:-.55px 0 0 -.55px;border-radius:50%;background-color:#eef2f5;background-image:radial-gradient(circle at 50% 50%,#9aa3ab 0 12%,transparent 14%),radial-gradient(circle at 35% 30%,#fff,#b9c2ca);box-shadow:0 0 0 .06px rgba(0,0,0,.3);transform:translateZ(' + (top + .55).toFixed(2) + 'px) rotateX(-42deg)');
      add('left:64%;top:38%;width:.07px;height:.6px;background:#8a8f96;transform-origin:0 0;transform:translateZ(' + top.toFixed(2) + 'px) rotateX(90deg)');
    }
  }
  /* ---------- one building: contact shadow, 4 walls, roof (flat or gable), shop awning ---------- */
  function box(p, sp, x, y, extra) {
    const hv = k => hn(p.id + k), own = p.owner === BW.world.PLAYER, fl = extra && extra.floors != null ? extra.floors : p.floors, fixed = !!(extra && extra.fixed) || !!sp.fixed;
    const flip = !fixed && hv('f') < .5, sc = fixed ? 1 : (.92 + hv('s') * .14) * (p.inst ? 1.1 : 1), slim = fl > 8 ? .8 : 1, w = (flip ? sp.d : sp.w) * sc * slim, d = (flip ? sp.w : sp.d) * sc * slim, H = Math.max(.4, vh(fl, sp) * (fl > 1 && !fixed ? .9 + hv('h') * .2 : 1));
    const pal = sp.pal[Math.floor(hv('p') * sp.pal.length) % sp.pal.length], jr = Math.max(0, Math.min(.6, (CELL - Math.max(w, d)) / 2 - .15)), jx = fixed ? 0 : (hv('x') - .5) * 2 * jr, jy = fixed ? 0 : (hv('y') - .5) * 2 * jr;
    const gable = sp.roof === 'gable', rh = gable ? Math.min(sp.rh, d * .45) : 0, half = d / 2, L = Math.hypot(half, rh), a = Math.atan2(rh, half) * 180 / Math.PI;
    const el = h('div', { class: 'mc-b k-' + p.kind + (own ? ' own' : '') + (gable ? ' gb' : ' fl'), 'data-pid': p.id });
    el.style.cssText = 'left:' + (x + jx - w / 2).toFixed(2) + 'px;top:' + (y + jy - d / 2).toFixed(2) + 'px;width:' + w.toFixed(2) + 'px;height:' + d.toFixed(2) + 'px;--H:' + H.toFixed(2) + 'px;--fh:' + sp.fh + 'px;--wl:' + pal[0] + ';--wd:' + pal[1] + ';--rf:' + (p.accent && sp.dec === 'bank' ? p.accent : pal[2]) + ';--gl:' + pal[3] + ';--rh:' + rh.toFixed(2) + 'px;--L:' + L.toFixed(2) + 'px;--a:' + a.toFixed(1) + 'deg;--dc:' + (sp.dec === 'media' ? mediaDec(p.accent) : DEC[sp.dec]) + ';--aw:' + ((sp.aw && sp.aw[Math.floor(hv('a') * sp.aw.length)]) || '#c94f3d');
    if (!fixed) el.style.transform = 'translateZ(.9px) rotate(' + ((hv('r') - .5) * 26).toFixed(1) + 'deg)';
    ['sh', 'fr', 'bk', 'rt', 'lf'].forEach(c => el.appendChild(h('div', { class: 'f ' + c })));
    /* tall flat-roofed towers get a stepped crown with an antenna */
    if (!gable && fl >= 10) { const w2 = w * .62, d2 = d * .62, H2 = Math.min(3.2, H * .16), cr = h('div', { class: 'mc-b2' }); cr.style.cssText = 'left:' + ((w - w2) / 2).toFixed(2) + 'px;top:' + ((d - d2) / 2).toFixed(2) + 'px;width:' + w2.toFixed(2) + 'px;height:' + d2.toFixed(2) + 'px;--H:' + H2.toFixed(2) + 'px;transform:translateZ(' + (H + .04).toFixed(2) + 'px)'; ['fr', 'bk', 'rt', 'lf', 'tp', 'an1', 'an2'].forEach(c => cr.appendChild(h('div', { class: 'f ' + c }))); el.appendChild(cr); }
    if (gable) ['rfa', 'rfb', 'gl', 'gr'].forEach(c => el.appendChild(h('div', { class: 'f ' + c })));
    else el.appendChild(h('div', { class: 'f tp' }));
    if (sp.aw && fl === 1) el.appendChild(h('div', { class: 'f aw' }));
    if (sp.feat || (p.inst && p.kind === 'police')) feat(el, sp.feat || 'flag', w, d, H, rh);
    return el;
  }

  /* ---------- the layer of one city ---------- */
  let layer = null, cur = null, selId = null, ctx = null, raf = 0;
  function lot(p, x, y) {
    const w = CELL - 1.3, el = h('div', { class: 'mc-lot k-' + p.base + (p.owner === BW.world.PLAYER ? ' own' : ''), 'data-pid': p.id });
    el.style.cssText = 'left:' + (x - w / 2).toFixed(2) + 'px;top:' + (y - w / 2).toFixed(2) + 'px;width:' + w + 'px;height:' + w + 'px';
    return el;
  }
  function pad(cls, x, y) { const w = CELL - 1, el = h('div', { class: 'mc-pad ' + cls }); el.style.cssText = 'left:' + (x - w / 2).toFixed(2) + 'px;top:' + (y - w / 2).toFixed(2) + 'px;width:' + w + 'px;height:' + w + 'px'; return el; }
  /* a tree: three stacked discs and two crossed trunk planes (cheap 3D) */
  function tree(x, y, r, g) {
    /* ONE camera-facing element (crown + trunk drawn with gradients). The old 5 stacked planes cost 5 compositor layers per tree and made the map lag */
    const w = r * 2, hh = r * 3.2, el = h('div', { class: 'mc-tr' });
    el.style.cssText = 'left:' + (x - r).toFixed(2) + 'px;top:' + (y - hh).toFixed(2) + 'px;width:' + w.toFixed(2) + 'px;height:' + hh.toFixed(2) + 'px;--g:' + g;
    return el;
  }
  function sign(p, z) {
    const own = p.owner === BW.world.PLAYER, W = BW.world, o = !own && p.kind !== 'police' ? W.person(p.owner) : null;
    const tag = own ? 'me' : p.offer === 'sale' ? 'sale' : p.offer === 'rent' ? 'rent' : '';
    const el = h('div', { class: 'mc-sign k-' + p.kind, 'data-pid': p.id },
      h('div', { class: 'bd' },
        h('div', { class: 'chip', html: svg(p.kind), style: { background: KC[p.kind] || '#16203a', '--k': KC[p.kind] || '#16203a' } }, tag ? h('i', { class: 'dot ' + tag }) : null),
        h('div', { class: 'tx' }, h('b', { class: 't1', text: p.name }), h('i', { class: 't2', text: p.sign }),
          tag ? h('em', { class: 't3 ' + tag, text: tag === 'me' ? 'YOURS' : tag === 'sale' ? 'FOR SALE' : 'FOR RENT' }) : null,
          o ? h('span', { class: 't4', text: o.name }) : null)));
    return { kind: 'mc', lab: el, z: z + 1.2 };
  }
  function build(key, items, reg) {
    const W = BW.world, c = W.city(key), o = BW.CITIES[key];
    if (!c) return;
    const g = c.grid, size = g * CELL, tr = new BW.RNG(key.charCodeAt(0) * 911 + key.length * 37 + 9);
    layer = h('div', { class: 'mc' });
    layer.style.cssText = 'left:' + o.x + 'px;top:' + o.y + 'px;--nz:' + NZ + ';--cs:' + CELL + 'px';
    const abs = (cls, x, y, w, hh) => { const e = h('div', { class: cls }); e.style.cssText = 'left:' + x.toFixed(2) + 'px;top:' + y.toFixed(2) + 'px;width:' + w.toFixed(2) + 'px;height:' + hh.toFixed(2) + 'px'; return e; };
    /* suburbs fade into the land, then the street grid with lane markings */
    layer.appendChild(abs('mc-sub', -size / 2 - 16, -size / 2 - 16, size + 32, size + 32));
    /* countryside around the city: striped fields at random angles, scattered trees (crisp vector, so the edges stay sharp at any zoom) */
    const FC = [['#d8d38a', '#bdb866'], ['#e0c67e', '#c8a95c'], ['#a3c677', '#86ad5c'], ['#c9b78e', '#ad9a70']];
    for (let i = 0; i < 18; i++) {
      const a = tr.range(0, 6.283), dd = size / 2 + 12 + tr.range(0, 38), w = tr.range(6, 14), hh = tr.range(5, 10), cc = FC[tr.int(0, 3)], f = h('div', { class: 'mc-fld' });
      f.style.cssText = 'left:' + (Math.cos(a) * dd - w / 2).toFixed(1) + 'px;top:' + (Math.sin(a) * dd - hh / 2).toFixed(1) + 'px;width:' + w.toFixed(1) + 'px;height:' + hh.toFixed(1) + 'px;--f1:' + cc[0] + ';--f2:' + cc[1] + ';--an:' + (tr.next() < .5 ? 90 : 0) + 'deg;transform:translateZ(.3px) rotate(' + tr.range(-25, 25).toFixed(0) + 'deg)';
      layer.appendChild(f);
    }
    for (let i = 0; i < 30; i++) { const a = tr.range(0, 6.283), dd = size / 2 + 8 + tr.range(0, 44); layer.appendChild(tree(Math.cos(a) * dd, Math.sin(a) * dd, tr.range(.85, 1.35), ['#356f3c', '#2f6636', '#3f7d44', '#2a5e33'][tr.int(0, 3)])); }
    layer.appendChild(abs('mc-ground', -size / 2 - .4, -size / 2 - .4, size + .8, size + .8));
    for (let k = 0; k <= g; k++) { const v = (k - g / 2) * CELL; layer.appendChild(abs('mc-lane h', -size / 2, v - .035, size, .07)); layer.appendChild(abs('mc-lane v', v - .035, -size / 2, .07, size)); }
    /* a few cars drive along the streets (pure CSS animation, about 2 per street row, GAME look) */
    { const CC = ['#c0392b', '#2c6fbb', '#e8e8e8', '#1f2933', '#e2a93b', '#3f8f5a'], nc = Math.min(16, g * 2);
      for (let i = 0; i < nc; i++) {
        const k = tr.int(0, g), v = (k - g / 2) * CELL, hz = tr.next() < .5, dirn = tr.next() < .5 ? 1 : -1, off = dirn > 0 ? -.07 : .0, car = h('div', { class: 'mc-car ' + (hz ? 'h' : 'v') });
        const L = hz ? .5 : .5, W2 = .26;
        car.style.cssText = (hz ? 'left:' + (-size / 2) + 'px;top:' + (v + (dirn > 0 ? -.2 : -.02)).toFixed(2) + 'px;width:' + L + 'px;height:' + W2 + 'px' : 'left:' + (v + (dirn > 0 ? -.2 : -.02)).toFixed(2) + 'px;top:' + (-size / 2) + 'px;width:' + W2 + 'px;height:' + L + 'px')
          + ';background:' + CC[tr.int(0, CC.length - 1)] + ';--len:' + (dirn * size).toFixed(1) + 'px;animation-duration:' + tr.range(16, 40).toFixed(1) + 's;animation-delay:-' + tr.range(0, 40).toFixed(1) + 's' + (dirn < 0 ? ';margin-' + (hz ? 'left' : 'top') + ':' + size + 'px' : '');
        layer.appendChild(car);
      } }
    /* a pad under every block: pavement for business, grass for homes, parks where nothing stands */
    const used = {}; W.places(key).forEach(p => { used[p.gx + ',' + p.gy] = p; });
    const TREEG = ['#356f3c', '#2f6636', '#3f7d44', '#2a5e33'];
    for (let gy = 0; gy < g; gy++) for (let gx = 0; gx < g; gx++) {
      const q = cell(c, gx, gy), p = used[gx + ',' + gy];
      const cls = !p ? 'park' : (p.kind === 'house' || p.kind === 'land' || p.kind === 'farm') ? 'gr' : 'pv';
      /* trees inside the city are painted into the pad (round canopies seen from above), so they cost no extra layers */
      const pd = layer.appendChild(pad(cls, q[0], q[1])), pw = CELL - 1, dots = [];
      if (!p) { const n = tr.int(3, 5); for (let i = 0; i < n; i++) dots.push([pw / 2 + tr.range(-1.1, 1.1), pw / 2 + tr.range(-1.1, 1.1), tr.range(.38, .6), TREEG[tr.int(0, 3)]]); }
      else if (p.kind !== 'farm' && p.kind !== 'land' && tr.next() < .55) { const sx = tr.next() < .5 ? -1 : 1, sy = tr.next() < .5 ? -1 : 1; dots.push([pw / 2 + sx * 1.5, pw / 2 + sy * 1.5, tr.range(.3, .45), TREEG[tr.int(0, 3)]]); }
      if (dots.length) pd.style.setProperty('--dots', dots.map(d => 'radial-gradient(circle at ' + d[0].toFixed(2) + 'px ' + d[1].toFixed(2) + 'px,' + d[3] + ' 0,' + d[3] + ' ' + (d[2] * .8).toFixed(2) + 'px,rgba(0,35,0,.5) ' + d[2].toFixed(2) + 'px,transparent ' + (d[2] + .12).toFixed(2) + 'px)').join(','));
    }
    W.places(key).forEach(p => {
      const q = cell(c, p.gx, p.gy), sp = SPEC[p.kind];
      if (p.base === 'land' || p.base === 'farm') layer.appendChild(lot(p, q[0], q[1]));
      if (p.kind === 'farm') layer.appendChild(box(p, SPEC.barn, q[0] + .55, q[1] - .45, { floors: 1 }));
      else if (p.kind !== 'land') layer.appendChild(box(p, sp, q[0], q[1]));
      const it = sign(p, p.kind === 'land' ? 1.2 : p.kind === 'farm' ? 2 : mc.height(p) + (SPEC[p.kind] && SPEC[p.kind].rh ? SPEC[p.kind].rh : 0));
      const pos = layer.appendChild(h('div', { class: 'mc-at' }));
      pos.style.cssText = 'left:' + q[0].toFixed(2) + 'px;top:' + q[1].toFixed(2) + 'px';
      pos.appendChild(it.lab); items.push(it); reg(it);
    });
    mc.apply(selId);
    return layer;
  }

  /* show the layer for city `key` (or none). Returns true when the layer changed. */
  mc.sync = function (plane, key, items, reg) {
    if (!key && !layer) return false;
    if (key === cur && layer && layer.isConnected) return false;
    mc.clear(items);
    if (!key || !BW.world.ready()) { cur = null; return true; }
    cur = key; ctx = { plane: plane, items: items, reg: reg };
    build(key, items, reg);
    if (layer) plane.insertBefore(layer, plane.children[8] || null);
    return true;
  };
  mc.clear = function (items) {
    if (layer) { layer.remove(); layer = null; }
    if (items) for (let i = items.length - 1; i >= 0; i--) if (items[i].kind === 'mc') items.splice(i, 1);
    cur = null;
  };
  mc.current = () => cur;
  /* a place changed (bought, built, sign edited): redraw the city layer once per frame */
  if (BW.bus) BW.bus.on('place', () => { if (!cur || !ctx || raf) return; raf = requestAnimationFrame(() => { raf = 0; if (!cur || !ctx) return; const k = cur, c = ctx; mc.clear(c.items); mc.sync(c.plane, k, c.items, c.reg); }); });
  mc.apply = function (id) {
    selId = id || null;
    if (!layer) return;
    layer.querySelectorAll('.sel').forEach(e => e.classList.remove('sel'));
    if (selId) layer.querySelectorAll('[data-pid="' + selId + '"]').forEach(e => e.classList.add('sel'));
  };

  /* ---------- pop-up opportunity pins (World marks) ---------- */
  let mlayer = null;
  mc.syncMarks = function (plane, items, reg) {
    if (mlayer) { mlayer.remove(); mlayer = null; }
    for (let i = items.length - 1; i >= 0; i--) if (items[i].kind === 'mark') items.splice(i, 1);
    const W = BW.world; if (!W.ready()) return;
    mlayer = h('div', { class: 'mc-marks' });
    const add = (el, x, y, z) => { el.style.cssText = 'left:' + x.toFixed(2) + 'px;top:' + y.toFixed(2) + 'px'; mlayer.appendChild(el); const it = { kind: 'mark', lab: el, z: z }; items.push(it); reg(it); };
    W.marks().forEach((m, i) => {
      const pl = m.place ? W.place(m.place) : null, o = BW.CITIES[m.city]; if (!o) return;
      const at = pl ? mc.pos(pl) : { x: o.x + (i % 3 - 1) * 9, y: o.y - 14 - Math.floor(i / 3) * 8 };
      add(h('div', { class: 'mc-mark ' + (m.k || 'y'), 'data-eid': m.id, title: m.label }, h('span', { class: 'pin', html: svg('mark') }), h('b', { text: m.label })), at.x, at.y, pl ? mc.height(pl) + 4 : 8);
    });
    /* "?" side missions: always a few in every city */
    if (BW.side) BW.side.pins().forEach(m => { const pl = W.place(m.place); if (!pl) return; const at = mc.pos(pl); add(h('div', { class: 'mc-mark q', 'data-pid': pl.id, title: 'Side mission at ' + pl.name }, h('span', { class: 'pin', text: '?' })), at.x, at.y, mc.height(pl) + 3); });
    /* where you are */
    const hk = BW.travel && BW.travel.here(), ho = hk && BW.CITIES[hk];
    if (ho) add(h('div', { class: 'mc-mark you', title: 'You are here' }, h('span', { class: 'pin', html: '<svg viewBox="0 0 20 20" width="14" height="14" fill="#fff"><circle cx="10" cy="7" r="3.4"/><path d="M3.5 17c.6-3.6 3.2-5.4 6.5-5.4s5.900 1.800 6.500 5.400z"/></svg>' }), h('b', { text: 'You are here' })), ho.x + 12, ho.y + 8, 9);
    plane.appendChild(mlayer);
  };

  /* ---------- place card (Phase 3 turns this into the talk window) ---------- */
  mc.onPlace = null;
  mc.pick = function (id, stage) {
    const p = BW.world.place(id); if (!p) return;
    mc.apply(id);
    if (mc.onPlace) { mc.onPlace(p, stage); return; }
    mc.card(p, stage);
  };
  mc.card = function (p, stage, away) {
    const W = BW.world, K = W.kind(p.kind), own = p.owner === W.PLAYER, o = own || p.kind === 'police' ? null : W.person(p.owner);
    const old = stage.querySelector('.mc-card'); if (old) old.remove();
    const rows = [['Kind', K.label + (p.sub ? ', ' + p.sub : '')]];
    if (p.kind !== 'land') rows.push(['Size', hf(p.floors) + ', holds ' + W.capacity(p.kind, p.floors) + ' people']);
    if (p.kind !== 'police') { rows.push(['Value', F.usd(W.value(p))]); rows.push(['Rent', F.usd(W.rent(p)) + ' / month']); }
    if (p.kind !== 'police' && !own) rows.push(['Owner says', p.offer === 'sale' ? 'For sale at ' + F.usd(W.price(p)) : p.offer === 'rent' ? 'For rent at ' + F.usd(W.rent(p)) + ' / month' : 'Not for sale']);
    const el = h('div', { class: 'mc-card' },
      h('button', { class: 'x', type: 'button', onclick: e => { e.stopPropagation(); el.remove(); mc.apply(null); } }, 'x'),
      h('div', { class: 'row', style: { gap: '10px', alignItems: 'center' } },
        o ? W.avatar(o.id, 44) : null,
        h('div', null, h('b', { text: p.name }), h('div', { class: 'muted small', text: own ? 'You own this' : o ? o.name + ', ' + o.role : 'City service' }))),
      h('div', { class: 'sign', text: p.sign }),
      h('table', null, rows.map(r => h('tr', null, h('td', { text: r[0] }), h('td', { text: r[1] })))),
      away ? h('div', { class: 'away' }, h('div', { class: 'small', text: 'You are in ' + W.city(away).short + '. To talk to people here you have to travel to ' + W.city(p.city).short + '.' }), h('button', { class: 'dl-b', type: 'button', onclick: () => { BW.travel.open(p.city, stage); } }, 'Travel to ' + W.city(p.city).short)) : null);
    stage.appendChild(el);
  };
  mc.closeCard = stage => { const old = stage.querySelector('.mc-card'); if (old) old.remove(); mc.apply(null); };
})(window.BW);
