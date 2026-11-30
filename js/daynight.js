/* Business World - day and night on the map. A dark blue layer over the city (not over panels) gets stronger at night by the game hour:
   about 0 from 7 to 17, warm dusk 18 to 20, darkest 22 to 4 (GAME look values). Runs on the hour event and when the map is built. */
(function (BW) {
  'use strict';
  const dn = BW.daynight = {};
  /* darkness 0..1 for a game hour (0-23.99) */
  dn.dark = hr => {
    if (hr >= 7 && hr < 17) return 0;
    if (hr >= 17 && hr < 21) return (hr - 17) / 4 * .8;
    if (hr >= 21 || hr < 4) return .8 + (hr >= 21 || hr < 3 ? .2 : .1);
    return (1 - (hr - 4) / 3) * .9;
  };
  dn.apply = function () {
    const st = document.querySelector('.m3-stage'); if (!st) return;
    const w = BW.live && BW.live.W && BW.live.W(); if (!w) return;
    let el = st.querySelector(':scope > .m3-dark');
    if (!el) { el = document.createElement('div'); el.className = 'm3-dark'; st.appendChild(el); }
    const hr = ((w.h % 24) + 24) % 24, k = dn.dark(hr);
    el.style.opacity = (k * .32).toFixed(2);
    el.style.background = hr >= 17 && hr < 21 ? '#5a2a46' : '#08142e';
  };
  setInterval(dn.apply, 2500);
  if (BW.bus) BW.bus.on('hour', dn.apply);
})(window.BW);
