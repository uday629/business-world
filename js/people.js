/* Business World - characters. Every person in the game gets a drawn face generated from
   their name, so the same person always looks the same. All characters are fictional. */
(function (BW) {
  'use strict';
  function hash(str) { let x = 2166136261; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  const MOOD = { ok: 'ambitious', happy: 'happy', angry: 'angry', sly: 'laughing' };

  /* Main characters show their drawn expression; anyone else gets a stable face from the crowd.
     mood: 'ok' | 'happy' | 'angry' | 'sly' or any of BW.MOODS */
  BW.FACE_N = 63 + 82;
  BW.faceImg = i => i < 63 ? BW.CROWD[i].img : 'assets/crowd2/f' + String(i - 62).padStart(3, '0') + '.webp';
  BW.avatar = function (name, size, mood) {
    let id = null;
    for (const k in BW.CHARS) if (BW.CHARS[k].name === name && !BW.CHARS[k].crowd) { id = k; break; }
    const c = BW.CHARS && Object.values(BW.CHARS).find(x => x.name === name && x.crowd);
    const d = BW.save && BW.save.d;
    if (d && d.name && name === d.name && !id) { const f = (d.me && d.me.face) || 1; return BW.h('span', { class: 'ava me', title: name, style: { width: size + 'px', height: size + 'px' } }, BW.h('img', { src: BW.faceImg(f - 1), alt: name, draggable: 'false' })); }
    const src = id ? BW.charImg(id, MOOD[mood] || mood) : c && c.name === 'Mia Tanaka' ? BW.charImg('mia', MOOD[mood] || mood) : (c ? BW.CROWD[c.crowd - 1] : (BW.CROWD.find(x => x.name === name) || BW.CROWD[hash(name) % BW.CROWD.length])).img;
    return BW.h('span', { class: 'ava' + (id ? ' star' : ''), title: name, style: { width: size + 'px', height: size + 'px' } },
      BW.h('img', { src: src, alt: name, draggable: 'false' }));
  };
  BW.person = (name, role, size, mood) => BW.h('div', { class: 'person' }, BW.avatar(name, size || 64, mood), BW.h('div', null, BW.h('b', { text: name }), BW.h('div', { class: 'muted small', text: role })));

  /* skills the game tracks through your decisions */
  BW.SKILLS = { psych: 'Business psychology', mkt: 'Marketing', sales: 'Sales and pricing', brand: 'Branding', human: 'Human nature', fail: 'Failure handling', adapt: 'Adaptability', fin: 'Money sense', ops: 'Operations' };
})(window.BW);
