/* Business World - boot and title screen */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, uday = BW.uday, C = BW.CONFIG;

  function enter() {
    if (BW.audio) BW.audio.enterGame();
    ui.show('hub');
    const away = BW.live.start();
    ui.go('home');
    if (away > 60) ui.toast('While you were away, ' + Math.floor(away / 24) + ' game days and ' + (away % 24) + ' hours passed. Markets, banks and people kept moving.');
  }

  function newGame() {
    let began = false;
    const inp = h('input', { class: 'input', type: 'text', maxlength: 24, placeholder: 'Your name', style: { fontSize: '17px' } });
    let face = 1 + Math.floor(Math.random() * BW.FACE_N);
    const fw = h('div'); const drawF = () => { fw.textContent = ''; BW.put(fw, BW.econUI.faces(face, i => { face = i; drawF(); })); }; drawF();
    const start = api => {
      const v = inp.value.trim();
      if (!v) { inp.focus(); return false; }
      began = true; BW.save.wipe();
      BW.save.d.name = v; BW.save.d.me = { face: face, title: 'Founder' }; BW.save.commit();
      if (api) api.close();
      ui.show('hub'); BW.live.start(); ui.go('map');
      uday.lines([
        ['Welcome, ' + v + '. I am ' + C.mentor + '. I have built businesses, lost one, and learned more from the loss.', 'happy'],
        ['Here is how this works. Each level, I teach you something once. Then you run a real business with it. Then I test whether you understood.', 'advice'],
        ['You will fail sometimes. When you do, I will show you someone real who failed the same way, and how they came back. Start in Boise. You have $0.', 'thinking']
      ]);
      return false;
    };
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') start(m); });
    const restore0 = BW.scenes.randomBg(), restore = () => { restore0(); if (BW.audio && !began) BW.audio.backToMenu(); };
    if (BW.audio) BW.audio.enterGame();
    const m = ui.modal({ title: 'New career', onClose: restore, body: h('div', { class: 'col' }, h('p', { class: 'muted', text: 'What should ' + C.mentor + ' call you?' }), inp, h('div', { class: 'lbl', text: 'Choose your face' }), fw),
      buttons: [{ label: 'Cancel', cls: 'ghost' }, { label: 'Begin', cls: 'primary', fn: start }] });
    setTimeout(() => inp.focus(), 80);
  }

  let seen = false;
  function menu() {
    const has = !!BW.save.d.name;
    BW.scenes.menu([
      has ? ['Continue', enter, 'primary lg'] : null,
      ['New Game', async () => {
        if (has && !(await ui.confirm('Starting a new game erases your current career.', 'Start over', true))) return;
        newGame();
      }, has ? 'lg' : 'primary lg']
    ].filter(Boolean));
  }
  BW.title = function () {
    uday.untip();
    if (seen) return BW.scenes.fade(menu);
    seen = true;
    BW.scenes.intro(() => BW.scenes.fade(menu));
  };

  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.btn'); if (b && !b.disabled) BW.sfx('click'); }, true);
  BW.save.load();
  ui.boot();
  BW.title();
})(window.BW);
