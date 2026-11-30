/* Business World - event bus. One stream that every screen can listen to.
   Types in use: 'hour' (game hour), 'day' (game day), 'post' (FaceBiz post added), 'news' (news item added),
   'event' (a world event, see world.js), 'event:<type>', 'place', 'person', 'city' (state changed), '*' (everything).
   A listener gets (data, type). A listener that throws never stops the others. */
(function (BW) {
  'use strict';
  const map = Object.create(null);
  const MAX_DEPTH = 12;
  let depth = 0;

  function run(list, data, type) {
    if (!list) return;
    /* the list is replaced, never changed in place, so a listener may subscribe or unsubscribe while we loop */
    for (let i = 0; i < list.length; i++) {
      try { list[i](data, type); } catch (e) { if (window.console) console.error('[bus] ' + type, e); }
    }
  }

  const bus = BW.bus = {
    on(type, fn) {
      if (typeof fn !== 'function') return () => {};
      map[type] = (map[type] || []).concat(fn);
      return () => bus.off(type, fn);
    },
    once(type, fn) {
      const off = bus.on(type, (data, t) => { off(); fn(data, t); });
      return off;
    },
    off(type, fn) {
      const list = map[type];
      if (!list) return;
      const i = list.indexOf(fn);
      if (i < 0) return;
      if (list.length === 1) delete map[type]; else map[type] = list.slice(0, i).concat(list.slice(i + 1));
    },
    emit(type, data) {
      if (depth >= MAX_DEPTH) { if (window.console) console.warn('[bus] emit loop stopped at ' + type); return; }
      depth++;
      try { run(map[type], data, type); run(map['*'], data, type); } finally { depth--; }
    },
    count(type) { return map[type] ? map[type].length : 0; }
  };
})(window.BW);
