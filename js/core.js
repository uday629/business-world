/* Business World - core: DOM helper, formatting, RNG, save, sound */
window.BW = window.BW || {};
(function (BW) {
  'use strict';
  const C = BW.CONFIG;

  /* ---------- DOM ---------- */
  BW.$ = (s, r) => (r || document).querySelector(s);
  function append(el, kids) {
    for (let i = 0; i < kids.length; i++) {
      const c = kids[i];
      if (c == null || c === false || c === true) continue;
      if (Array.isArray(c)) append(el, c);
      else el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
    }
  }
  /* h('div', {class:'x', onclick:fn, text:'..'}, child, ...) */
  BW.h = function (tag, a) {
    const el = document.createElement(tag);
    if (a) for (const k in a) {
      const v = a[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style') { for (const sk in v) { if (sk.charCodeAt(0) === 45) el.style.setProperty(sk, v[sk]); else el.style[sk] = v[sk]; } }
      else if (k === 'value') el.value = v;
      else if (k[0] === 'o' && k[1] === 'n') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    if (arguments.length > 2) append(el, Array.prototype.slice.call(arguments, 2));
    return el;
  };
  /* Like el.append, but skips null/false and flattens arrays. */
  BW.put = function (el) { append(el, Array.prototype.slice.call(arguments, 1)); return el; };
  BW.clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

  /* ---------- formatting ---------- */
  const nf0 = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  BW.fmt = {
    usd(n) { const v = Math.round(n); return (v < 0 ? '-$' : '$') + nf0.format(Math.abs(v)); },
    usd2(n) { return (n < 0 ? '-$' : '$') + nf2.format(Math.abs(n)); },
    num(n) { return nf0.format(Math.round(n)); },
    pct(x, d) { return (x * 100).toFixed(d == null ? 1 : d) + '%'; },
    spct(x, d) { return (x >= 0 ? '+' : '') + (x * 100).toFixed(d == null ? 1 : d) + '%'; },
    k(n) {
      const a = Math.abs(n), s = n < 0 ? '-$' : '$';
      if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M';
      if (a >= 1e4) return s + (a / 1e3).toFixed(0) + 'k';
      if (a >= 1e3) return s + (a / 1e3).toFixed(1) + 'k';
      return s + a.toFixed(0);
    }
  };

  /* ---------- seeded RNG (mulberry32). State is one integer, so it saves cleanly ---------- */
  function RNG(seed) { this.s = (seed >>> 0) || 1; }
  RNG.prototype = {
    next() {
      let t = (this.s = (this.s + 0x6D2B79F5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(a, b) { return a + (b - a) * this.next(); },
    int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); },
    pick(arr) { return arr[Math.floor(this.next() * arr.length)]; },
    chance(p) { return this.next() < p; },
    gauss() { const u = Math.max(1e-9, this.next()), v = this.next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v); },
    shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  };
  BW.RNG = RNG;
  BW.newSeed = () => (Math.floor(Math.random() * 2147483646) + 1);

  /* ---------- save (localStorage, autosave only) ---------- */
  function fresh() {
    return {
      v: 1, created: Date.now(), name: '', product: null, settings: { sound: true },
      progress: { v2: 1, unlocked: 1, passed: {}, cooldownUntil: 0, lessons: {}, attempts: {}, maxSeen: 0 },
      run: null, seen: {}, likes: {}, stats: { events: 0, good: 0, fails: 0, skills: {} }
    };
  }
  BW.save = {
    d: null,
    load() {
      let d = null;
      try { const raw = localStorage.getItem(C.saveKey); if (raw) d = JSON.parse(raw); } catch (e) { d = null; }
      this.d = d && d.v === 1 && d.progress ? d : fresh();
      /* saves from before Agency and Factory existed: old levels 5-10 are now 11-16 */
      const P = this.d.progress;
      if (!P.v2) {
        ['passed', 'lessons', 'attempts'].forEach(k => { const o = P[k] || {}, n = {}; for (const id in o) n[+id >= 5 ? +id + 6 : id] = o[id]; P[k] = n; });
        if (this.d.run && this.d.run.level >= 5) this.d.run = null;
        if (P.unlocked > 5) P.unlocked = 5;
        P.cooldownUntil = 0; P.v2 = 1;
      }
    },
    commit() { try { localStorage.setItem(C.saveKey, JSON.stringify(this.d)); } catch (e) { /* storage full or blocked */ } },
    wipe() { this.d = fresh(); this.commit(); }
  };
  /* Clock that never runs backwards, so winding the PC clock back does not shorten waits. */
  BW.now = function () {
    const p = BW.save.d.progress, t = Date.now();
    if (t > p.maxSeen) p.maxSeen = t;
    return p.maxSeen;
  };

  /* ---------- sound: tiny synthesized tones, no audio files ---------- */
  let ac = null;
  const TONES = {
    click: [[520, .04]], tick: [[400, .03]], coin: [[880, .05], [1320, .09]],
    good: [[523, .08], [659, .08], [784, .13]], bad: [[330, .11], [247, .2]],
    win: [[523, .09], [659, .09], [784, .09], [1047, .26]]
  };
  BW.sfx = function (name) {
    if (!BW.save.d || !BW.save.d.settings.sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      let t = ac.currentTime;
      const seq = TONES[name] || TONES.click;
      for (let i = 0; i < seq.length; i++) {
        const o = ac.createOscillator(), g = ac.createGain(), d = seq[i][1];
        o.type = 'sine'; o.frequency.value = seq[i][0];
        g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(.05, t + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(ac.destination);
        o.start(t); o.stop(t + d + .02); t += d;
      }
    } catch (e) { /* audio unavailable */ }
  };
  /* open the audio engine on the first touch so the first click sound is not late */
  document.addEventListener('pointerdown', () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { /* audio unavailable */ } }, { once: true, capture: true });
})(window.BW);
