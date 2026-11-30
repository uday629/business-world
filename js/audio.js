/* Business World - audio: generated sound effects and generative music. No audio files.
   Music is built live with the Web Audio API: soft pads, plucks, a light bass and quiet percussion.
   Menu music is clearly audible (about -14 dB). Inside the game it fades down to about -27 dB and changes with the act (business track),
   the screen (map, lesson, simulation, exam, market, wiki, messages) and big moments (win, loss, final meeting).
   BW.audio.mood(name), BW.audio.stinger(name), BW.sfx(name). The sound button in the top bar turns everything off. */
(function (BW) {
  'use strict';
  const A = BW.audio = {};
  let ac = null, master, musicBus, sfxBus, rev, noiseBuf;
  const MENU_DB = -15, GAME_DB = -37, MIX_PEAK_DB = -9;
  const gainOf = db => Math.pow(10, (db - MIX_PEAK_DB) / 20);
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
  const on = () => !BW.save || !BW.save.d || !BW.save.d.settings || BW.save.d.settings.sound !== false;

  function ctx() {
    if (ac) return ac;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .25;
    master = ac.createGain(); master.gain.value = 1;
    musicBus = ac.createGain(); musicBus.gain.value = 0;
    sfxBus = ac.createGain(); sfxBus.gain.value = .55;
    musicBus.connect(master); sfxBus.connect(master); master.connect(comp); comp.connect(ac.destination); A.master = master;
    /* soft room reverb from decaying noise */
    const len = ac.sampleRate * 1.8, imp = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    rev = ac.createConvolver(); rev.buffer = imp; const rg = ac.createGain(); rg.gain.value = .55; rev.connect(rg); rg.connect(musicBus);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return ac;
  }
  A.ctx = ctx;

  /* ---------- voices ---------- */
  function env(g, t, a, peak, d, end) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  function osc(type, f, t, dur, dest, peak, a, det) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det; env(g, t, a, peak, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + a + dur + .05); return g; }
  /* sustained voice: linear rise, hold, linear fall. Neighbouring bars cross-fade into each other, so the level stays constant (no breathing). */
  function holdOsc(type, f, t, a, hold, rel, dest, peak, det) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; if (det) o.detune.value = det;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.setValueAtTime(peak, t + a + hold); g.gain.linearRampToValueAtTime(.0001, t + a + hold + rel);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + a + hold + rel + .05);
  }
  function pad(out, t, notes, bar, v) {
    const X = Math.min(bar * .7, 2.8), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = .5; lp.connect(out); lp.connect(rev);
    notes.forEach(n => { holdOsc('triangle', mtof(n), t, X, bar - X, X, lp, v, -5); holdOsc('sine', mtof(n), t, X, bar - X, X, lp, v * .8, 5); });
  }
  function pluck(out, t, n, dur, v) {
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(out); lp.connect(rev);
    osc('sine', mtof(n), t, dur, lp, v, .006); osc('triangle', mtof(n) * 2, t, dur * .6, lp, v * .28, .004);
  }
  function bell(out, t, n, dur, v) { const f = mtof(n); osc('sine', f, t, dur, out, v, .004); osc('sine', f * 2.01, t, dur * .7, out, v * .35, .004); osc('sine', f * 3.97, t, dur * .4, out, v * .15, .004); const g = out; }
  function bass(out, t, n, dur, v) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.connect(out); const X = Math.min(dur * .5, 1.4); holdOsc('sine', mtof(n), t, X, dur - X, X, lp, v); holdOsc('triangle', mtof(n), t, X, dur - X, X, lp, v * .3); }
  function hat(out, t, v) { const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; hp.type = 'highpass'; hp.frequency.value = 7500; env(g, t, .002, v, .04); s.connect(hp); hp.connect(g); g.connect(out); s.start(t, Math.random() * .5, .08); }
  function kick(out, t, v) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .14); env(g, t, .004, v, .22); o.connect(g); g.connect(out); o.start(t); o.stop(t + .3); }
  function tickc(out, t, v) { osc('square', 1800, t, .02, out, v, .001); }

  /* ---------- moods ---------- */
  /* root: MIDI note of the tonic. chords: one per bar, [bass offset, tones...]. sc: scale offsets for the melody. */
  const MAJ = [0, 2, 4, 7, 9], MIN = [0, 3, 5, 7, 10], MIXO = [0, 2, 4, 7, 9, 10], DOR = [0, 2, 3, 5, 7, 9];
  const MOODS = {
    menu: { bpm: 66, root: 50, sc: [0, 1, 3, 5, 7, 8, 10], chords: [[0, 7, 10, 15], [1, 8, 12, 15], [0, 6, 10, 15], [-2, 5, 10, 14]], pad: .1, arp: 0, mel: .32, hats: 0, kick: .3, tick: 1, bell: 1, shimmer: 1 },
    calm: { bpm: 80, root: 48, sc: MAJ, chords: [[0, 7, 11, 14], [-3, 4, 9, 12], [5, 9, 12, 16], [-5, 7, 11, 14]], pad: .09, arp: 4, mel: .3, hats: .5, kick: 0 },
    learn: { bpm: 66, root: 53, sc: MAJ, chords: [[0, 7, 11, 16], [4, 7, 11, 14], [-3, 4, 9, 12], [-5, 2, 7, 11]], pad: .1, arp: 0, mel: .4, hats: 0, kick: 0, bell: 1 },
    focus: { bpm: 92, root: 45, sc: DOR, chords: [[0, 7, 10, 15], [-2, 5, 10, 14], [3, 7, 10, 14], [-5, 7, 10, 15]], pad: .06, arp: 2, mel: .15, hats: 1, kick: .5 },
    exam: { bpm: 84, root: 47, sc: MIN, chords: [[0, 7, 10, 15], [-4, 3, 8, 12], [-2, 5, 9, 12], [-7, 2, 7, 10]], pad: .08, arp: 0, mel: .1, hats: 0, kick: 0, tick: 1 },
    market: { bpm: 100, root: 52, sc: MIXO, chords: [[0, 7, 11, 14], [5, 9, 12, 16], [-2, 5, 10, 14], [0, 7, 11, 14]], pad: .06, arp: 2, mel: .25, hats: 1, kick: .6 },
    store: { bpm: 96, root: 48, sc: MAJ, chords: [[0, 7, 11, 16], [5, 9, 12, 16], [-3, 4, 9, 12], [-5, 7, 11, 14]], pad: .07, arp: 2, mel: .35, hats: 1, kick: .4 },
    agency: { bpm: 92, root: 50, sc: MIXO, chords: [[0, 7, 10, 14], [5, 9, 12, 16], [-2, 5, 9, 14], [0, 7, 10, 14]], pad: .07, arp: 2, mel: .3, hats: 1, kick: .4 },
    factory: { bpm: 100, root: 40, sc: MIN, chords: [[0, 7, 10, 15], [-4, 3, 8, 12], [-2, 5, 9, 12], [0, 7, 10, 15]], pad: .07, arp: 2, mel: .12, hats: 1, kick: .9 },
    estate: { bpm: 84, root: 53, sc: MAJ, chords: [[0, 7, 11, 16], [2, 9, 14, 17], [-3, 4, 9, 12], [-5, 7, 12, 14]], pad: .09, arp: 4, mel: .35, hats: .4, kick: 0 },
    stocks: { bpm: 104, root: 45, sc: MIN, chords: [[0, 7, 10, 14], [-4, 3, 8, 12], [-2, 5, 9, 14], [0, 7, 10, 14]], pad: .06, arp: 2, mel: .2, hats: 1, kick: .7 },
    tense: { bpm: 90, root: 43, sc: MIN, chords: [[0, 6, 10, 15], [-1, 5, 10, 14], [0, 6, 10, 15], [-4, 3, 8, 12]], pad: .08, arp: 0, mel: .08, hats: 0, kick: .6, tick: 1 },
    final: { bpm: 78, root: 46, sc: MIN, chords: [[0, 7, 10, 15], [-4, 3, 8, 12], [-7, 5, 9, 12], [-5, 7, 11, 14]], pad: .12, arp: 4, mel: .35, hats: 0, kick: .5, bell: 1 }
  };
  /* the in-game family: high, mysterious, business-deal suspense. One steady texture (overlapping pads, a soft clock tick, a slow high motif);
     each business track only changes the key, and the change is a long cross-fade, so the flow never breaks. */
  const AMB = r => ({ bpm: 72, root: r, sc: [0, 2, 4, 7, 9], chords: [[0, 7, 12, 16, 19], [-5, 7, 11, 14, 19], [-3, 9, 12, 16, 21], [-7, 5, 9, 12, 17]], pad: .07, arp: 0, mel: 0, hats: 0, kick: 0, motif: [0, 4, 7, 9, 12, 9, 7, 4], mstep: 4, shimmer: 1 });
  MOODS.deal0 = AMB(62); MOODS.deal1 = AMB(64); MOODS.deal2 = AMB(66); MOODS.deal3 = AMB(67); MOODS.deal4 = AMB(69); MOODS.deal5 = AMB(71);
  const TRACK_MOOD = { store: 'deal0', agency: 'deal1', factory: 'deal2', estate: 'deal3', stocks: 'deal4' };
  const cur = {}; /* active mood runners by name */
  let activeName = null, lookTimer = null;

  function runner(name) {
    const m = MOODS[name], out = ac.createGain(); out.gain.value = 0; out.connect(musicBus);
    const spb = 60 / m.bpm, step = spb / 4;
    const r = { name: name, out: out, step: 0, next: ac.currentTime + .1, mel: Math.floor(Math.random() * m.sc.length), alive: true };
    r.tick = () => {
      if (!r.alive) return;
      while (r.next < ac.currentTime + .35) {
        const s = r.step, t = r.next + (s % 2 ? step * .12 : 0), bar = Math.floor(s / 16) % m.chords.length, ch = m.chords[bar], root = m.root;
        if (s % 16 === 0) {
          pad(out, t, ch.slice(1).map(x => root + x), spb * 4, m.pad);
          if (m.shimmer) pad(out, t, ch.slice(1).map(x => root + 12 + x), spb * 4, m.pad * .45);
          bass(out, t, root + ch[0] - 12, spb * 4, m.pad * 1.05);
        }

        if (m.arp && s % m.arp === 0 && (s % 16) < 14) { const tones = ch.slice(1), k = (s / m.arp) | 0; pluck(out, t, root + 12 + tones[k % tones.length], spb * .9, m.pad * .55); }
        if (m.motif && s % (m.mstep || 2) === 0) pluck(out, t, root + 24 + m.motif[(s / (m.mstep || 2) | 0) % m.motif.length], spb * .9, m.pad * .3);
        if (m.hats && s % 4 === 2) hat(out, t, .018 * m.hats);
        if (m.kick && s % 16 === 0) kick(out, t, .09 * m.kick);
        if (m.kick && s % 16 === 8) kick(out, t, .06 * m.kick);
        if (m.tick && s % 4 === 0) tickc(out, t, .006);
        if (s % 4 === 0 && Math.random() < m.mel) {
          r.mel = Math.max(0, Math.min(m.sc.length * 2 - 1, r.mel + [-2, -1, 0, 1, 1, 2][Math.floor(Math.random() * 6)]));
          const n = root + 24 + m.sc[r.mel % m.sc.length] + (r.mel >= m.sc.length ? 12 : 0);
          (m.bell ? bell : pluck)(out, t, n - 12, spb * 1.6, m.pad * .7);
        }
        r.step++; r.next += step;
      }
    };
    return r;
  }
  function loop() {
    if (!ac) return;
    Object.keys(cur).forEach(k => cur[k].tick());
  }
  /* switch the music to another mood with a cross-fade. db = loudness of the music bus, fade in seconds. */
  A.mood = function (name, db, fade) {
    if (!MOODS[name]) return;
    try { ctx(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return; }
    A.wantMood = name; A.wantDb = db == null ? GAME_DB : db;
    if (!on()) return;
    if (activeName === name && A.curDb === A.wantDb) return;
    A.curDb = A.wantDb;
    const t = ac.currentTime, f = fade == null ? 3 : fade;
    if (activeName !== name) {
      Object.keys(cur).forEach(k => { const r = cur[k]; r.out.gain.cancelScheduledValues(t); r.out.gain.setValueAtTime(r.out.gain.value, t); r.out.gain.linearRampToValueAtTime(0, t + f); r.alive = false; setTimeout(() => { try { r.out.disconnect(); } catch (e) { } delete cur[k]; }, (f + 1) * 1000); });
      const r = runner(name); cur[name + t] = r; r.out.gain.setValueAtTime(0, t); r.out.gain.linearRampToValueAtTime(1, t + f);
      activeName = name;
      if (!lookTimer) lookTimer = setInterval(loop, 90);
    }
    musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t); musicBus.gain.linearRampToValueAtTime(gainOf(A.wantDb), t + Math.max(2, f));
  };
  A.volume = (db, fade) => { if (!ac) return; A.wantDb = db; const t = ac.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t); musicBus.gain.linearRampToValueAtTime(on() ? gainOf(db) : 0, t + (fade || 2)); };
  A.silence = () => { if (!ac) return; const t = ac.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setValueAtTime(musicBus.gain.value, t); musicBus.gain.linearRampToValueAtTime(0, t + .4); };

  /* short musical moments over the music: win, sad, unlock, reveal */
  A.stinger = function (kind) {
    if (!on()) return; try { ctx(); } catch (e) { return; }
    const t = ac.currentTime + .05, out = ac.createGain(); out.gain.value = gainOf(Math.min(-18, A.wantDb == null ? GAME_DB : A.wantDb) + 2); out.connect(master); out.connect(rev);
    const seq = { win: [[67, 0], [71, .12], [74, .24], [79, .36], [83, .52]], sad: [[62, 0], [58, .18], [55, .36], [50, .6]], unlock: [[72, 0], [76, .1], [79, .2], [84, .32]], reveal: [[57, 0], [64, .25], [69, .5], [76, .8]] }[kind];
    if (!seq) return; seq.forEach(x => bell(out, t + x[1], x[0], 1.6, .5));
    if (kind === 'win' || kind === 'unlock') pad(out, t, [55, 59, 62, 67], 2.4, .12);
    if (kind === 'sad') pad(out, t, [50, 53, 57], 2.6, .1);
  };

  /* ---------- sound effects ---------- */
  function ping(notes, v, type) { if (!on()) return; try { ctx(); } catch (e) { return; } if (ac.state === 'suspended') ac.resume(); let t = ac.currentTime + .005; notes.forEach(n => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = n[0]; env(g, t, .006, v, n[1]); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + n[1] + .05); t += n[2] != null ? n[2] : n[1] * .8; }); }
  function noise(freq, dur, v, type) { if (!on()) return; try { ctx(); } catch (e) { return; } const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; f.type = type || 'bandpass'; f.frequency.value = freq; env(g, t, .01, v, dur); s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * .3, dur + .1); }
  const SFX = {
    click: () => ping([[620, .05]], .05), tick: () => ping([[440, .03]], .035),
    coin: () => ping([[988, .06, .05], [1480, .16]], .06), cash: () => { noise(5200, .06, .05, 'highpass'); ping([[1318, .05, .06], [1760, .22]], .06); },
    good: () => ping([[523, .08], [659, .08], [784, .16]], .055), bad: () => ping([[262, .12], [196, .26]], .07, 'triangle'),
    win: () => { ping([[523, .1], [659, .1], [784, .1], [1047, .34]], .06); A.stinger('win'); }, lose: () => { ping([[311, .16], [233, .32]], .07, 'triangle'); A.stinger('sad'); },
    msg: () => ping([[880, .07, .09], [1175, .16]], .045), news: () => ping([[659, .06, .07], [880, .06, .07], [1047, .2]], .035),
    page: () => noise(1800, .09, .035), swoosh: () => noise(900, .14, .03), unlock: () => { ping([[784, .07], [988, .07], [1175, .07], [1568, .3]], .05); A.stinger('unlock'); },
    stamp: () => { ping([[110, .12]], .12, 'triangle'); noise(300, .06, .06); }, error: () => ping([[200, .15]], .07, 'sawtooth')
  };
  BW.sfx = function (name) { if (!on()) return; const f = SFX[name] || SFX.click; try { f(); if (name === 'bad') A.stinger('sad'); else if (name === 'win') { } } catch (e) { /* audio unavailable */ } };
  /* the two fanfares above already trigger their own stingers; plain bad/win calls get one here */
  const orig = BW.sfx; BW.sfx = function (name) { if (name === 'win') { try { if (on()) SFX.win(); } catch (e) { } return; } if (name === 'bad') { try { if (on()) { SFX.bad(); A.stinger('sad'); } } catch (e) { } return; } return orig(name); };

  /* ---------- automatic mood by screen ---------- */
  function actMood() {
    const run = BW.save && BW.save.d && BW.save.d.run, L = run && BW.LEVELS ? BW.LEVELS[(run.level || 1) - 1] : null, n = BW.game && BW.game.passedCount ? BW.game.passedCount() : 0;
    const lv = L || (BW.LEVELS && BW.LEVELS[Math.min(15, n)]);
    return lv && TRACK_MOOD[lv.track] ? TRACK_MOOD[lv.track] : 'calm';
  }
  A.auto = function (view) {
    if (!on() || !ac) return;
    const m = view === 'final' ? 'deal5' : actMood();
    if (m !== activeName) A.mood(m, GAME_DB, 12);   /* only an act change moves the music, and slowly */
  };
  /* called the moment the player clicks Continue or New Game: the menu music starts to give way at once */
  A.enterGame = function () {
    try { ctx(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return; }
    A.mood(actMood(), GAME_DB, 6);
  };
  A.backToMenu = function () { A.mood('menu', MENU_DB, 3); };

  /* ---------- hooks ---------- */
  function hook() {
    const ui = BW.ui; if (!ui || ui.__audio) return; ui.__audio = 1;
    const go = ui.go, show = ui.show, toast = ui.toast;
    ui.go = function (name) { const r = go.apply(this, arguments); try { A.auto(name); } catch (e) { } return r; };
    ui.show = function (which) { const r = show.apply(this, arguments); try { if (which === 'title') A.mood('menu', MENU_DB, 3); else if (which === 'hub') A.mood(actMood(), GAME_DB, 6); } catch (e) { } return r; };
    ui.toast = function (text, kind) { try { if (/^New message/.test(text)) BW.sfx('msg'); else if (kind === 'good') BW.sfx('good'); } catch (e) { } return toast.apply(this, arguments); };
  }
  hook();
  /* browsers need a first click before sound: start the menu music then */
  document.addEventListener('pointerdown', () => { try { ctx(); if (ac.state === 'suspended') ac.resume(); if (on() && !activeName) { const hub = document.querySelector('.hub') && document.querySelector('.hub').offsetParent; A.mood(hub ? 'calm' : 'menu', hub ? GAME_DB : MENU_DB, 2); } } catch (e) { } }, { capture: true });
  /* follow the sound button */
  setInterval(() => { if (!ac) return; const t = ac.currentTime; if (!on()) { if (musicBus.gain.value > .0005) A.silence(); } else if (musicBus.gain.value < .0005 && A.wantDb != null) { if (activeName) A.volume(A.wantDb, 1.5); else if (A.wantMood) A.mood(A.wantMood, A.wantDb, 2); } }, 500);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on()) ac.resume(); });
})(window.BW);
