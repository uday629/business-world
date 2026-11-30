/* Business World - UI shell: icons, router, modal, toast, chart, Uday */
(function (BW) {
  'use strict';
  const h = BW.h, $ = BW.$, C = BW.CONFIG;
  const ui = BW.ui = {}, views = BW.views = {}, uday = BW.uday = {};
  /* old mood names -> sprite expressions */
  const UF = { advice: 'ambitious', happy: 'happy', celebrate: 'excited', concerned: 'tension', shocked: 'surprised', thinking: 'confused', sad: 'sad', angry: 'angry', laughing: 'laughing' };
  const udaySrc = m => BW.charImg('uday', UF[m || 'advice'] || m);

  const IC = {
    map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
    play: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    book: 'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10',
    feed: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M17 11a3 3 0 1 0 0-6M22 20c0-2.5-2-4.4-4.5-4.9',
    chart: 'M4 20V4M4 20h16M7 15l4-5 3 3 5-7',
    trophy: 'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1.5 4.5 3.5 5M17 6h3c0 3-1.5 4.5-3.5 5M12 14v4M8 20h8',
    gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1',
    lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
    check: 'M5 12l5 5 9-10',
    star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    x: 'M6 6l12 12M18 6 6 18',
    clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
    sound: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
    mute: 'M4 10v4h4l5 4V6L8 10zM17 9l5 6M22 9l-5 6',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    cart: 'M3 4h3l2 11h10l2-8H7M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
    home: 'M4 20V10l8-6 8 6v10zM10 20v-6h4v6',
    heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
    bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
    dash: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
    exit: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9'
  };
  ui.icon = function (n, sz) {
    sz = sz || 18;
    return h('span', { class: 'ic', html: '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="' + (n === 'star' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + (IC[n] || '') + '"/></svg>' });
  };
  /* colour picture icons from assets/icons (see CODEMAP) */
  const NEW2 = new Set(BW.ICONS2 || []);
  ui.pic = (n, sz, cls) => { const m = BW.PICMAP[n] || (NEW2.has(n) ? n : null); return h('img', { class: 'pic ' + (cls || ''), src: m ? 'assets/icons2/' + m + '.webp' : 'assets/icons/' + n + '.webp', width: sz || 22, height: sz || 22, alt: '', draggable: 'false', loading: 'lazy', decoding: 'async' }); };
  ui.btn = (label, fn, cls, icon) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, icon ? ui.icon(icon, 16) : null, h('span', { text: label }));
  ui.kpi = (label, value, cls, sub) => h('div', { class: 'kpi' }, h('span', { text: label }), h('b', { class: cls || '', text: value }), sub ? h('small', { text: sub }) : null);
  ui.bar = (f, cls) => h('div', { class: 'bar ' + (cls || '') }, h('i', { style: { width: (BW.clamp(f || 0, 0, 1) * 100).toFixed(1) + '%' } }));
  ui.seg = (opts, cur, pick) => h('div', { class: 'seg' }, opts.map(o => h('button', { class: 'seg-b' + (o.v === cur ? ' on' : ''), type: 'button', disabled: o.dis || null, title: o.tip || null, onclick: () => pick(o.v) }, o.l)));
  ui.logo = (cls, size) => h('img', { class: cls, src: 'assets/img/business_world_logo.webp', width: size, height: size, alt: 'Business World', draggable: 'false' });
  ui.links = function () {
    const L = C.links, out = [];
    if (L.website) out.push(h('a', { href: L.website, target: '_blank', rel: 'noopener', text: 'Website' }));
    if (L.instagram) out.push(h('a', { href: L.instagram, target: '_blank', rel: 'noopener', text: 'Instagram' }));
    return out;
  };

  /* ---------- shell ---------- */
  const NAV = [['home', 'Dashboard', 'speedometer_app_icon_rising_needle'], ['map', 'World Map', 'folded_world_map_app_icon'], ['play', 'My Business', '3d_glossy_app_icon_shop'], ['bank', 'Banks', '3d_bank_icon'], ['accounts', 'Accounts', 'folder_app_icon_with_chart'], ['market', 'Stock Market', 'candlestick_chart_up_arrow_icon'], ['company', 'My Company', 'glass_office_tower_app_icon'], ['bugle', 'Boogle', 'magnifying_glass_over_globe_icon'], ['wiki', 'WikiBiz', '3d_app_icon_open_book'], ['feed', 'FaceBiz', 'app_icon_with_speech_bubbles'], ['progress', 'Progress', 'trophy_icon_on_podium'], ['settings', 'Settings', 'gear_with_slider_icon']];
  const GROUPS = { home: 'Play', bank: 'Money', bugle: 'Learn and connect', progress: 'You' };
  let cur = null, cleanup = null, tipTimer = 0;

  ui.boot = function () {
    const app = $('#app');
    ui.titleEl = h('div', { class: 'screen title' });
    ui.navEl = h('nav', null, NAV.map(n => [GROUPS[n[0]] ? h('div', { class: 'nav-grp', text: GROUPS[n[0]] }) : null, h('button', { class: 'nav-btn', type: 'button', 'data-v': n[0], onclick: () => { BW.sfx('click'); ui.go(n[0]); } }, ui.pic(n[2], 28), h('span', { text: n[1] }))]));
    ui.topTitle = h('h2');
    ui.topInfo = h('div', { class: 'row' });
    ui.sndBtn = h('button', { class: 'xbtn', type: 'button', title: 'Sound', onclick: () => { const s = BW.save.d.settings; s.sound = !s.sound; BW.save.commit(); ui.refreshTop(); BW.sfx('click'); } });
    ui.viewEl = h('main', { id: 'view' });
    ui.hubEl = h('div', { class: 'screen hub hide' },
      h('aside', { class: 'side' },
        h('div', { class: 'logo' }, ui.logo('logo-mark', 38), h('div', null, h('b', { text: 'Business' }), h('span', { text: 'WORLD' }))),
        ui.navEl,
        h('div', { class: 'side-foot' }, 'Created by ', h('b', { text: C.studio }), h('div', null, ui.links()))),
      h('header', { class: 'top' }, ui.topTitle,
        h('div', { class: 'top-r' }, ui.topInfo, ui.sndBtn,
          h('button', { class: 'xbtn', type: 'button', title: 'Main menu', onclick: () => BW.title() }, ui.icon('exit', 20)))),
      BW.scenes.hubBg.els, ui.viewEl);
    ui.modalsEl = h('div', { id: 'modals' });
    ui.toastsEl = h('div', { class: 'toasts' });
    uday.txt = h('div', { class: 'uday-text' });
    uday.img = h('img', { class: 'face', width: 150, height: 158, alt: C.mentor, draggable: 'false' });
    uday.btn = ui.btn('Continue', null, 'primary sm');
    uday.el = h('div', { class: 'uday hide' }, h('div', { class: 'uday-box' }, uday.img,
      h('div', { class: 'uday-bub' }, h('div', { class: 'uday-name', text: C.mentor }), uday.txt, uday.btn)));
    BW.put(app, ui.titleEl, ui.hubEl, ui.modalsEl, uday.el, ui.toastsEl);
    Object.keys(UF).forEach(m => { new Image().src = udaySrc(m); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { const o = ui.modalsEl.lastElementChild; if (o && o._close) o._close(); }
      if (e.key === 'Enter' && !uday.el.classList.contains('hide')) uday.btn.click();
    });
  };
  ui.show = function (which) {
    ui.titleEl.classList.toggle('hide', which !== 'title');
    ui.hubEl.classList.toggle('hide', which !== 'hub');
  };
  ui.go = function (name, arg) {
    if (cleanup) { try { cleanup(); } catch (e) { /* view already gone */ } cleanup = null; }
    uday.untip();
    cur = name;
    const v = views[name], root = ui.viewEl;
    ui.topTitle.textContent = v.title;
    ui.hubEl.setAttribute('data-v', name);
    BW.scenes.hubBg.view(name);
    for (const b of ui.navEl.children) b.classList.toggle('on', b.getAttribute('data-v') === name);
    root.textContent = '';
    if (name !== 'map' && BW.scenes) BW.put(root, BW.scenes.hero(name, v.title));
    root.style.animation = 'none'; void root.offsetWidth; root.style.animation = '';
    root.scrollTop = 0;
    cleanup = v.render(root, arg) || null;
    ui.refreshTop();
  };
  ui.current = () => cur;
  ui.refreshTop = function () {
    const d = BW.save.d, g = BW.game;
    ui.sndBtn.textContent = ''; BW.put(ui.sndBtn, ui.icon(d.settings.sound ? 'sound' : 'mute', 20));
    ui.topInfo.textContent = '';
    BW.put(ui.topInfo, 
      BW.bank ? h('span', { class: 'chip', title: 'Net worth' }, ui.pic('money_bag', 20), BW.fmt.usd(BW.bank.netWorth())) : null,
      h('span', { class: 'chip' }, ui.icon('star', 14), g ? g.stars() + ' / ' + BW.LEVELS.length * 3 : '0'),
      h('span', { class: 'chip', text: 'Level ' + Math.min(BW.LEVELS.length, d.progress.unlocked) }),
      d.name ? h('span', { class: 'chip', text: d.name }) : null,
      d.world ? h('span', { class: 'chip', id: 'wclock', title: '1 real minute = ' + BW.CONFIG.onlineRate + ' game hours' }, ui.pic('stopwatch', 18), h('span')) : null);
    if (BW.live) BW.live.paint();
    const pb = ui.navEl.querySelector('[data-v=play]');
    if (pb) pb.classList.toggle('dot', !!d.run);
  };

  /* ---------- modal / confirm / toast ---------- */
  ui.modal = function (o) {
    const api = {};
    const foot = o.buttons && o.buttons.length ? h('div', { class: 'modal-f' }, o.buttons.map(b => ui.btn(b.label, () => { if (!b.fn || b.fn(api) !== false) api.close(); }, b.cls, b.icon))) : null;
    const box = h('div', { class: 'modal' + (o.wide ? ' wide' : '') },
      o.title ? h('div', { class: 'modal-h' }, h('h3', { class: 'row' }, o.icon ? ui.pic(o.icon, 30) : null, h('span', { text: o.title })), o.closable === false ? null : h('button', { class: 'xbtn', type: 'button', onclick: () => api.close() }, ui.icon('x', 18))) : null,
      h('div', { class: 'modal-b' }, o.body), foot);
    const wrap = h('div', { class: 'overlay' }, box);
    api.el = box; api.body = box.querySelector('.modal-b');
    api.close = function () {
      if (api.done) return; api.done = true;
      wrap.classList.remove('in'); setTimeout(() => wrap.remove(), 190);
      if (o.onClose) o.onClose();
    };
    if (o.closable !== false) wrap._close = api.close;
    ui.modalsEl.appendChild(wrap);
    requestAnimationFrame(() => wrap.classList.add('in'));
    return api;
  };
  ui.confirm = (text, yes, danger) => new Promise(res => {
    let ans = false;
    ui.modal({ title: 'Are you sure?', icon: 'question_gold', body: h('p', { class: 'prose', text: text }), onClose: () => res(ans),
      buttons: [{ label: 'Cancel', cls: 'ghost' }, { label: yes || 'Yes', cls: danger ? 'danger' : 'primary', fn: () => { ans = true; } }] });
  });
  ui.toast = function (text, kind) {
    const t = h('div', { class: 'toast row ' + (kind || '') }, kind ? ui.pic(kind === 'good' ? 'gold_coins' : 'padlock', 24) : null, h('span', { text: text }));
    ui.toastsEl.appendChild(t);
    if (kind) BW.sfx(kind === 'good' ? 'coin' : 'bad');
    setTimeout(() => t.remove(), 3400);
  };

  /* ---------- line chart (canvas, DPR aware) ---------- */
  ui.line = function (cv, series, o) {
    o = o || {};
    const dpr = window.devicePixelRatio || 1, w = cv.clientWidth || 320, ht = cv.clientHeight || 150;
    cv.width = Math.round(w * dpr); cv.height = Math.round(ht * dpr);
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    let mn = Infinity, mx = -Infinity, n = 0;
    for (const s of series) { for (const v of s.data) { if (v < mn) mn = v; if (v > mx) mx = v; } if (s.data.length > n) n = s.data.length; }
    if (o.goal != null) { if (o.goal > mx) mx = o.goal; if (o.goal < mn) mn = o.goal; }
    if (!isFinite(mn)) return;
    if (o.zero && mn > 0) mn = 0;
    if (mx === mn) { mx += 1; mn -= 1; }
    const pad = (mx - mn) * .08; mn -= pad; mx += pad;
    const L = 50, R = 8, T = 8, B = 8, fm = o.fmt || BW.fmt.k;
    const X = i => L + (w - L - R) * (n < 2 ? 0 : i / (n - 1)), Y = v => T + (ht - T - B) * (1 - (v - mn) / (mx - mn));
    g.font = '11px "Segoe UI",sans-serif'; g.textBaseline = 'middle'; g.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const v = mn + (mx - mn) * i / 3, y = Y(v);
      g.strokeStyle = 'rgba(40,38,30,.09)'; g.beginPath(); g.moveTo(L, y); g.lineTo(w - R, y); g.stroke();
      g.fillStyle = 'rgba(90,96,115,.9)'; g.fillText(fm(v), 2, y);
    }
    if (o.goal != null) {
      g.strokeStyle = 'rgba(246,185,59,.8)'; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(L, Y(o.goal)); g.lineTo(w - R, Y(o.goal)); g.stroke(); g.setLineDash([]);
    }
    for (const s of series) {
      if (!s.data.length) continue;
      g.beginPath();
      s.data.forEach((v, i) => { if (i) g.lineTo(X(i), Y(v)); else g.moveTo(X(i), Y(v)); });
      g.strokeStyle = s.color; g.lineWidth = 2.2; g.lineJoin = 'round'; g.stroke();
      if (s.fill) {
        g.lineTo(X(s.data.length - 1), ht - B); g.lineTo(X(0), ht - B); g.closePath();
        const gr = g.createLinearGradient(0, T, 0, ht); gr.addColorStop(0, s.fill); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fill();
      }
    }
  };
  /* canvas that draws itself once it is in the page */
  ui.chart = function (series, o) {
    const cv = h('canvas', { class: 'chart' });
    requestAnimationFrame(() => { if (cv.isConnected) ui.line(cv, series, o); });
    return cv;
  };

  /* ---------- Uday ---------- */
  uday.face = (mood, size) => h('img', { class: 'face', src: udaySrc(mood), width: size || 84, height: Math.round((size || 84) * 1.05), alt: C.mentor, draggable: 'false' });
  /* Blocking line with typewriter. Resolves when the player continues. */
  uday.say = function (text, mood) {
    return new Promise(res => {
      uday.untip();
      uday.img.src = udaySrc(mood);
      uday.el.classList.remove('hide');
      let i = 0, timer = 0;
      const step = () => { i = Math.min(text.length, i + 2); uday.txt.textContent = text.slice(0, i); if (i < text.length) timer = setTimeout(step, 13); };
      step();
      const next = e => {
        if (e) e.stopPropagation();
        if (i < text.length) { clearTimeout(timer); i = text.length; uday.txt.textContent = text; return; }
        uday.el.classList.add('hide'); uday.btn.onclick = null; uday.el.onclick = null; BW.sfx('tick'); res();
      };
      uday.btn.onclick = next; uday.el.onclick = next;
    });
  };
  uday.lines = async function (arr) { for (let i = 0; i < arr.length; i++) await uday.say(arr[i][0], arr[i][1]); };
  /* Non-blocking hint in the corner. */
  uday.tip = function (text, mood) {
    uday.untip();
    uday.tipEl = h('div', { class: 'utip', onclick: () => uday.untip() }, uday.face(mood || 'thinking', 64),
      h('div', { class: 'uday-bub' }, h('div', { class: 'uday-name', text: C.mentor }), h('div', { class: 'uday-text', text: text })));
    ui.hubEl.appendChild(uday.tipEl);
    tipTimer = setTimeout(() => uday.untip(), 12000);
  };
  uday.untip = function () { clearTimeout(tipTimer); if (uday.tipEl) { uday.tipEl.remove(); uday.tipEl = null; } };
})(window.BW);
