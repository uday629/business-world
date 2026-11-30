/* Business World - designed WikiBiz articles (true stories, marketing course, tax course, book summaries).
   Same texts as before (data/kb_*.js), new presentation: picture hero, Uday's hook question, a key-point card, a clickable flow map,
   colored section cards, a side rail with Mia's tip and a section-length chart, reflection questions at the bottom.
   Replaces BW.KB.article for the four text types; case studies and everything else keep their own page. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, uday = BW.uday, K = BW.KB;
  if (!K || !K.article) return;
  const orig = K.article;
  const hash = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const PAL = ['#d9822b', '#2f7fe0', '#14a067', '#7c5cf0', '#dc4545', '#0e9aa7'];
  const words = a => (a || []).join(' ').split(/\s+/).filter(Boolean).length;
  const lead = t => { t = String(t || ''); const m = /^(.{25,170}?[.!?])(\s|$)/.exec(t); return m ? [m[1], t.slice(m[0].length).trim()] : [t, '']; };
  const clip = (t, n) => { t = String(t || '').replace(/\s+/g, ' '); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '...' : t; };
  const ic = (name, s) => (K.pic || ui.pic)(name, s);
  const IMGCAT = { life: 'city', bio: 'desk', fail: 'crash', goal: 'startup', win: 'surge', work: 'factory', mkt: 'retail', tax: 'tax', sum: 'desk' };
  const ACC = { life: '#d9822b', bio: '#2f7fe0', fail: '#dc4545', goal: '#7c5cf0', win: '#14a067', work: '#0e9aa7', mkt: '#d9822b', tax: '#14a067', sum: '#7c5cf0' };
  const HOOK = {
    life: ['Have you ever put off a good habit because "next month" felt easier?', 'What small choice, repeated for years, would change your life most?', 'If someone gave you one lesson about money today, what would you want it to be?'],
    bio: ['Do you think great founders were born ready, or built by their mistakes?', 'What did this person have at the start? Probably less than you think.', 'Could you keep going if nobody believed in your idea yet?'],
    fail: ['What is the most expensive mistake you can imagine making, and how would you spot it early?', 'Would you know if your business was failing before the bank account did?', 'Failure leaves clues. Can you find them before you finish reading?'],
    goal: ['If you wrote down your goal today, would it have a number and a date?', 'What would you do this week if you were certain you could not fail?', 'A goal is a decision. What are you actually deciding?'],
    win: ['What does a real win look like: a big number, or a habit that held?', 'Was it luck, skill or timing? Decide before you read, then check yourself.', 'How would you spot the next winner before everyone else does?'],
    work: ['What would you do if nobody was watching and nobody paid you for it?', 'Hard work or smart work: can you tell which one this story is about?', 'Where does your time actually go in a week?'],
    mkt: ['Would a stranger understand what you sell in five seconds?', 'If you could fix one thing in your store this week, which would it be?', 'Why would someone choose you over a competitor today?'],
    tax: ['Is it clever, or is it legal? Those are not the same question.', 'If an auditor asked you to explain this move, could you do it in two sentences?', 'Where does smart planning end and a crime begin?'],
    sum: ['Can a book you finish in ten minutes change a decision you make this week?', 'Which idea here would you test in your own game business first?', 'What would you do differently after reading this?']
  };
  const ASK = {
    story: ['Which part of this story could happen in your own business?', 'What would you have done at the key moment?', 'Write one thing you will do differently this week.'],
    mkt: ['Which step could you finish in under an hour today?', 'What would your customer say is missing from your page?', 'Which mistake on the list is closest to your habit?'],
    tax: ['Which of these moves is legal planning, and which one is a crime?', 'What record would you need to prove it?', 'Would you be comfortable explaining it to an auditor?'],
    sum: ['Which step will you try first?', 'Where in your game business does this idea apply?', 'What would change after 30 days of doing it?']
  };
  const pickByKey = (arr, key) => arr[hash(key) % arr.length];
  const figure = (key, cat) => { const L = (BW.NEWSPICS2 || {})[cat] || (BW.NEWSPICS2 || {}).city || []; if (!L.length) return null; const e = L[hash(key + 'fig') % L.length]; return h('figure', { class: 'kx-fig' }, h('img', { src: 'assets/news2/' + e.f, alt: '', loading: 'lazy', decoding: 'async' }), h('figcaption', { text: 'Scene: ' + e.a })); };

  /* ---------- builders ---------- */
  const sceneCard = (n, label, title, paras, color, fig) => {
    const first = lead(paras[0]);
    return h('section', { class: 'kx-card', id: 'kx-s' + n, style: { '--c': color } },
      h('div', { class: 'kx-card-h' }, h('span', { class: 'kx-num', text: n }), h('span', { class: 'kx-label', text: label })),
      title ? h('h2', { class: 'kx-h2', text: title }) : null,
      h('p', { class: 'kx-lead', text: first[0] }), first[1] ? h('p', { class: 'prose', text: first[1] }) : null,
      paras.slice(1).map(t => h('p', { class: 'prose', text: t })), fig || null);
  };
  const panel = (cls, icon, title, kids) => h('section', { class: 'kx-panel ' + cls }, h('div', { class: 'kx-panel-h' }, ic(icon, 30), h('h3', { text: title })), kids);
  const checks = (items, icon, cls) => h('ul', { class: 'kx-list ' + cls }, items.map(t => h('li', null, ui.icon(icon, 18), h('span', { text: t }))));

  function build(art, o, type, pick, crumb, M) {
    const key = type + (o.id || o.t), cat = M.cat, ac = ACC[cat] || '#d9822b';
    const secs = M.sections; let n = 0;
    const nodes = secs.map(s => ({ id: 'kx-s' + (++n), t: s.map, w: s.w, c: s.c }));
    /* hero */
    const L = (BW.NEWSPICS2 || {})[IMGCAT[cat]] || (BW.NEWSPICS2 || {}).city || [], hero = h('div', { class: 'kx-hero', style: { '--ac': ac } },
      h('div', { class: 'kx-hero-in' }, h('div', { class: 'kx-ico' }, ic(M.icon, 64)), h('div', { class: 'grow' }, h('div', { class: 'kx-kick', text: M.kicker }), h('h1', { class: 'kx-title', text: o.t }), h('div', { class: 'row wrap' }, M.tags.map((t, i) => h('span', { class: 'kx-tag', text: t })), h('span', { class: 'kx-tag dim', text: 'About ' + M.words + ' words / ' + Math.max(1, Math.round(M.words / 200)) + ' min' })))));
    if (L.length) { const e = L[hash(key) % L.length]; hero.style.backgroundImage = 'linear-gradient(100deg,rgba(10,14,28,.88) 18%,rgba(10,14,28,.35)),url(assets/news2/' + e.f + ')'; }
    const hook = h('div', { class: 'kx-hook' }, uday.face('thinking', 86), h('div', { class: 'kx-bubble' }, h('b', { text: 'Uday asks' }), h('p', { text: pickByKey(HOOK[cat] || HOOK.life, key) }), M.line ? h('div', { class: 'kx-sub', text: M.line }) : null));
    const keyCard = h('div', { class: 'kx-key', style: { '--c': ac } }, ic('glowing_lightbulb_app_icon', 54), h('div', null, h('div', { class: 'kx-kick', text: 'The key point' }), h('p', { text: M.key })));
    const map = h('div', { class: 'kx-map' }, h('div', { class: 'kx-map-t', text: 'The path through this page' }), h('div', { class: 'kx-map-row' }, nodes.map((s, i) => h('button', { class: 'kx-node', type: 'button', style: { '--c': s.c }, onclick: () => { const el = document.getElementById(s.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); BW.sfx('tick'); } }, h('span', { class: 'kx-dot', text: i + 1 }), h('span', { class: 'kx-nl', text: clip(s.t, 34) })))));
    /* rail */
    const maxW = Math.max.apply(null, nodes.map(s => s.w).concat([1]));
    const chart = h('div', { class: 'kx-side' }, h('div', { class: 'kx-side-t', text: 'How the page is built' }), h('div', { class: 'kx-bars' }, nodes.map((s, i) => h('div', { class: 'kx-bar', onclick: () => { const el = document.getElementById(s.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, h('span', { class: 'kx-bn', text: i + 1 }), h('span', { class: 'kx-bt', style: { '--w': Math.max(8, Math.round(s.w / maxW * 100)) + '%', '--c': s.c } }, h('i')), h('span', { class: 'kx-bw', text: s.w + ' words' })))));
    const mia = h('div', { class: 'kx-side kx-mia' }, h('img', { class: 'kx-face', src: BW.charImg('mia', 'happy'), alt: 'Mia', draggable: 'false' }), h('div', null, h('div', { class: 'kx-side-t', text: "Mia's tip" }), h('p', { text: M.tip })));
    const rail = h('aside', { class: 'kx-rail' }, mia, chart, M.related && M.related.length ? h('div', { class: 'kx-side' }, h('div', { class: 'kx-side-t', text: 'Read next' }), M.related.map(r => h('button', { class: 'kx-rel', type: 'button', onclick: r.go }, h('b', { text: r.t }), h('small', { text: r.s })))) : null);
    const ask = h('section', { class: 'kx-ask' }, h('div', { class: 'kx-ask-faces' }, uday.face('happy', 72), h('img', { class: 'kx-face', src: BW.charImg('mia', 'ambitious'), alt: 'Mia', draggable: 'false' })),
      h('div', { class: 'grow' }, h('h3', { text: 'Ask yourself' }), h('ol', null, ASK[type].map(q => h('li', { text: q })))));
    BW.put(art, crumb(M.crumb), hero, hook, keyCard, map, h('div', { class: 'kx-grid' }, h('div', { class: 'kx-main' }, secs.map(s => s.el), ask, M.foot), rail));
  }

  K.article = function (art, cur, pick, crumb) {
    const type = K.TYPES[cur.type], o = K.find(type, cur.id);
    if (!o || !(type === 'story' || type === 'mkt' || type === 'tax' || type === 'sum')) return orig.apply(this, arguments);
    const back = ui.btn('Back to library', () => pick(null), 'seg-b');
    let n = 0; const next = () => ++n;
    let M;
    if (type === 'story') {
      const c = (K.cats || []).find(x => x.k === o.cat) || { name: o.cat, icon: 'target' }, mine = (K.stories || []).filter(x => x.id !== o.id && x.cat === o.cat).slice(0, 3);
      const secs = o.p.map((t, i) => ({ map: clip(lead(t)[0], 40), w: words([t]), c: PAL[i % PAL.length], el: sceneCard(i + 1, 'Part ' + (i + 1), null, [t], PAL[i % PAL.length], i === 1 ? figure(o.id, IMGCAT[o.cat] || 'city') : null) }));
      if (o.more && o.more.length) secs.push({ map: 'What it means for your business', w: words(o.more), c: '#2f7fe0', el: h('div', { class: 'kx-withface', id: 'kx-s' + (secs.length + 1) }, panel('blue', 'glowing_lightbulb_app_icon', 'What it means for your business', o.more.map(t => h('p', { class: 'prose', text: t }))), h('img', { class: 'kx-side-face', src: BW.charImg('mia', 'excited'), alt: 'Mia', draggable: 'false' })) });
      if (o.tryit) secs.push({ map: 'Try it this week', w: words([o.tryit]), c: '#14a067', el: h('div', { id: 'kx-s' + (secs.length + 1) }, panel('green', 'arrow_hitting_bullseye_app_icon', 'Try it this week', [h('p', { class: 'prose', text: o.tryit })])) });
      M = { cat: o.cat, icon: c.icon, kicker: 'True story / ' + c.name, tags: [c.name, o.src.split(',')[0]], words: words(o.p) + words(o.more), line: o.line, key: (() => { const c = (o.more || []).concat(o.p.slice(-1)).map(t => lead(t)[0]).filter(t => t.length > 55 && t.length < 230); return c.length ? c.sort((x, y) => y.length - x.length)[0] : lead(o.p[o.p.length - 1])[0]; })(), tip: o.tryit ? clip(lead(o.tryit)[0], 190) : clip(lead(o.p[0])[0], 190), sections: secs, crumb: 'True stories / ' + c.name,
        related: mine.map(m => ({ t: m.t, s: 'Same group', go: () => pick({ type: 'kstory', id: m.id }) })),
        foot: h('div', null, h('p', { class: 'muted small', text: 'Retold in our own words from: ' + o.src + '. The "what it means" part is our own commentary. Read the book for the full story.' }), back) };
    } else if (type === 'mkt' || type === 'tax') {
      const AR = type === 'tax' ? K.tax : K.marketing, TK = type === 'tax' ? 'ktax' : 'kmkt', i = AR.indexOf(o), prev = AR[i - 1], nxt = AR[i + 1], base = type === 'tax' ? 'Tax and wealth' : 'Marketing course';
      const secs = o.steps.map((s, k) => ({ map: s.h, w: words(s.p), c: PAL[k % PAL.length], el: sceneCard(k + 1, 'Step ' + (k + 1), s.h, s.p, PAL[k % PAL.length], k === 0 ? figure(o.id, type === 'tax' ? 'tax' : 'retail') : null) }));
      if (o.deep && o.deep.length) secs.push({ map: 'Going deeper', w: words(o.deep), c: '#2f7fe0', el: h('div', { id: 'kx-s' + (secs.length + 1) }, panel('blue', 'glowing_lightbulb_app_icon', 'Going deeper', o.deep.map(t => h('p', { class: 'prose', text: t })))) });
      if (o.check && o.check.length) secs.push({ map: 'Checklist', w: words(o.check), c: '#14a067', el: h('div', { id: 'kx-s' + (secs.length + 1) }, panel('green', 'arrow_hitting_bullseye_app_icon', 'Checklist', [checks(o.check, 'check', 'ok')])) });
      if (o.mistakes && o.mistakes.length) secs.push({ map: 'Common mistakes', w: words(o.mistakes), c: '#dc4545', el: h('div', { id: 'kx-s' + (secs.length + 1) }, panel('red', 'app_icon_caution_triangle_eraser', 'Common mistakes', [checks(o.mistakes, 'x', 'no')])) });
      M = { cat: type, icon: o.icon || 'megaphone', kicker: base + ' / Lesson ' + (i + 1) + ' of ' + AR.length, tags: [o.sub], words: words([o.intro]) + words(o.steps.reduce((a, s) => a.concat(s.p), [])) + words(o.deep), key: lead(o.intro)[0], line: clip(o.intro, 260), tip: o.check && o.check[0] ? 'First thing to do: ' + clip(o.check[0], 170) : clip(lead(o.intro)[0], 190), sections: secs, crumb: base + ' / Lesson ' + (i + 1),
        related: [prev ? { t: prev.t, s: 'Previous lesson', go: () => pick({ type: TK, id: prev.id }) } : null, nxt ? { t: nxt.t, s: 'Next lesson', go: () => pick({ type: TK, id: nxt.id }) } : null].filter(Boolean),
        foot: h('div', null, h('p', { class: 'muted small', text: 'Source: ' + o.src + '. Explanations are in our own words.' }), h('div', { class: 'row between' }, prev ? ui.btn('Previous: ' + prev.t, () => pick({ type: TK, id: prev.id }), 'seg-b') : back, nxt ? ui.btn('Next: ' + nxt.t, () => pick({ type: TK, id: nxt.id }), 'seg-b on') : back)) };
    } else {
      const secs = [{ map: 'The big idea', w: words([o.big]), c: '#7c5cf0', el: h('div', { id: 'kx-s1' }, panel('violet', 'glowing_lightbulb_app_icon', 'The big idea', [h('p', { class: 'kx-lead', text: o.big })])) }];
      o.parts.forEach((s, k) => secs.push({ map: s.h, w: words(s.p), c: PAL[(k + 1) % PAL.length], el: sceneCard(secs.length + 1, 'Part ' + (k + 1), s.h, s.p, PAL[(k + 1) % PAL.length], k === 0 ? figure(o.id, 'desk') : null) }));
      if (o.deep && o.deep.length) secs.push({ map: 'Going deeper', w: words(o.deep), c: '#2f7fe0', el: h('div', { id: 'kx-s' + (secs.length + 1) }, panel('blue', 'glowing_lightbulb_app_icon', 'Going deeper', o.deep.map(t => h('p', { class: 'prose', text: t })))) });
      secs.push({ map: 'Do it step by step', w: words(o.steps), c: '#14a067', el: h('div', { id: 'kx-s' + (secs.length + 1) }, panel('green', 'arrow_hitting_bullseye_app_icon', 'Do it step by step', [checks(o.steps, 'check', 'ok')])) });
      secs.push({ map: 'Where you use it in the game', w: words([o.use]), c: '#d9822b', el: h('div', { id: 'kx-s' + (secs.length + 1) }, panel('amber', 'trophy_icon_on_podium', 'Where you use it in the game', [h('p', { class: 'prose', text: o.use })])) });
      M = { cat: 'sum', icon: o.icon || 'contract', kicker: 'Book summary', tags: [o.by, o.topic].concat((o.lvl || []).length ? ['Useful in levels ' + o.lvl.join(', ')] : []), words: words([o.big]) + words(o.parts.reduce((a, s) => a.concat(s.p), [])) + words(o.deep) + words(o.steps), key: lead(o.big)[0], line: '', tip: 'Start with step 1: ' + clip(o.steps[0], 170), sections: secs, crumb: 'Book summaries', related: [],
        foot: h('div', null, h('p', { class: 'muted small', text: 'Summary in our own words, checked against the library copy of the book. Read the full book for real depth.' }), back) };
    }
    build(art, o, type, pick, crumb, M);
  };
})(window.BW);
