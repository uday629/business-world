/* Business World - Knowledge base screens for WikiBiz: true stories, marketing course, book summaries, library home with Uday.
   Data lives in data/kb_*.js. apps.js (WikiBiz) calls BW.KB.home and BW.KB.article. Also helpers for FaceBiz and level notes. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, uday = BW.uday, K = BW.KB = BW.KB || {};
  const IC = { building: '3d_office_building_icon', lightbulb: 'glowing_lightbulb_app_icon', person: 'suit_icon_with_spotlight', warning: 'app_icon_caution_triangle_eraser', target: 'arrow_hitting_bullseye_app_icon', trophy: 'trophy_icon_on_podium', hammer: 'wrench_and_hammer_app_icon', coin: 'coin_stack_with_green_arrow', rocket: 'candlestick_chart_up_arrow_icon', heart: 'handshake_app_icon', key: 'golden_key_app_icon', bolt: 'lightning_bolt_over_cracked_chart', compass: 'compass_app_icon_spinning_needle', megaphone: 'megaphone_app_icon', bulb: 'glowing_lightbulb_app_icon', clock: '3d_hourglass_app_icon', handshake: 'handshake_app_icon', chat: 'app_icon_with_speech_bubbles', brain: 'question_mark_app_icon', tag: 'price_tag_icon', book: 'glossy_open_book_app_icon', phone: 'phone_ringing_warning_icon', growth_chart: 'candlestick_chart_up_arrow_icon' };
  const pic = (n, s) => ui.pic(IC[n] || n || 'document_search', s);
  K.pic = pic;
  const CAT = k => (K.cats || []).find(c => c.k === k) || { name: k, icon: 'target' };
  const words = a => (a || []).join(' ').split(/\s+/).filter(Boolean).length;
  /* FaceBiz: make sure every story and summary has an Uday post */
  if (K.feed) {
    (K.stories || []).forEach(x => { if (!K.feed.uday.some(k => k.kb === 'story:' + x.id)) K.feed.uday.push({ t: x.line, kb: 'story:' + x.id }); });
    (K.summaries || []).forEach(x => { if (!K.feed.uday.some(k => k.kb === 'sum:' + x.id)) K.feed.uday.push({ t: 'Book summary: ' + x.t + ' by ' + x.by + '. ' + x.big.split('. ')[0] + '.', kb: 'sum:' + x.id }); });
    (BW.CASES || []).forEach(x => { if (!K.feed.uday.some(k => k.kb === 'case:' + x.id)) K.feed.uday.push({ t: 'Marketing case study: ' + x.campaign + ' by ' + x.brand + '. Read the story, then the takeaway you can copy.', kb: 'case:' + x.id }); });
    (K.marketing || []).forEach(x => { if (!K.feed.uday.some(k => k.kb === 'mkt:' + x.id)) K.feed.uday.push({ t: 'Marketing lesson: ' + x.t + '. ' + x.sub + '.', kb: 'mkt:' + x.id }); });
  }
  K.TYPES = { kstory: 'story', kmkt: 'mkt', ksum: 'sum', kcase: 'case', ktax: 'tax' };
  K.find = (type, id) => type === 'case' ? (BW.CASES || []).find(x => x.id === id) : type === 'story' ? (K.stories || []).find(x => x.id === id) : type === 'mkt' ? (K.marketing || []).find(x => x.id === id) : type === 'tax' ? (K.tax || []).find(x => x.id === id) : (K.summaries || []).find(x => x.id === id);
  K.nav = ref => { const p = String(ref).split(':'); return { type: p[0] === 'story' ? 'kstory' : p[0] === 'mkt' ? 'kmkt' : p[0] === 'tax' ? 'ktax' : p[0] === 'case' ? 'kcase' : 'ksum', id: p[1] }; };
  K.refTitle = ref => { const p = String(ref).split(':'), o = K.find(p[0], p[1]); return o ? (o.t || (o.campaign + ' (' + o.brand + ')')) : ''; };
  /* WikiBiz navigation lists */
  K.lists = {
    kstory: () => { const order = (K.cats || []).map(c => c.k); return (K.stories || []).slice().sort((a, b) => order.indexOf(a.cat) - order.indexOf(b.cat)).map(s => ({ id: s.id, t: s.t, s: CAT(s.cat).name + ' / ' + s.src.split(',')[0] })); },
    kmkt: () => (K.marketing || []).map((m, i) => ({ id: m.id, t: (i + 1) + '. ' + m.t, s: m.sub })),
    ktax: () => (K.tax || []).map((m, i) => ({ id: m.id, t: (i + 1) + '. ' + m.t, s: m.sub })),
    kcase: () => (BW.CASES || []).map(c => ({ id: c.id, t: (c.bonus ? 'Bonus' : String(c.n).padStart(2, '0')) + '. ' + c.campaign, s: c.brand })),
    ksum: () => (K.summaries || []).map(b => ({ id: b.id, t: b.t, s: b.by + ' / ' + b.topic }))
  };
  K.search = () => [].concat(
    (K.stories || []).map(s => ({ k: 'True story', t: s.t, d: s.line, x: (s.t + ' ' + s.src + ' ' + s.p.join(' ')).toLowerCase(), go: () => ui.go('wiki', { type: 'kstory', id: s.id }) })),
    (K.marketing || []).map(m => ({ k: 'Marketing', t: m.t, d: m.intro, x: (m.t + ' ' + m.sub + ' ' + m.intro).toLowerCase(), go: () => ui.go('wiki', { type: 'kmkt', id: m.id }) })),
    (K.tax || []).map(m => ({ k: 'Tax and wealth', t: m.t, d: m.intro, x: (m.t + ' ' + m.sub + ' ' + m.intro).toLowerCase(), go: () => ui.go('wiki', { type: 'ktax', id: m.id }) })),
    (BW.CASES || []).map(c => ({ k: 'Case study', t: c.campaign + ' - ' + c.brand, d: 'Marketing case study ' + (c.bonus ? '(bonus)' : c.n), x: (c.campaign + ' ' + c.brand + ' ' + c.md).toLowerCase(), go: () => ui.go('wiki', { type: 'kcase', id: c.id }) })),
    (K.summaries || []).map(b => ({ k: 'Book summary', t: b.t + ' by ' + b.by, d: b.big, x: (b.t + ' ' + b.by + ' ' + b.big).toLowerCase(), go: () => ui.go('wiki', { type: 'ksum', id: b.id }) })));
  /* Uday's note for a level (used on the level intro and pass screens) */
  K.levelCard = function (lid) {
    const n = (K.levelNotes || {})[lid]; if (!n) return null; const nv = K.nav(n.kb);
    return h('div', { class: 'card kb-note' }, uday.face('advice', 64),
      h('div', { class: 'grow' }, h('div', { class: 'lbl', text: 'Uday recommends' }), h('p', { class: 'prose', style: { margin: '2px 0 8px' }, text: n.line }),
        ui.btn('Read: ' + K.refTitle(n.kb), () => ui.go('wiki', nv), 'sm', 'book')));
  };
  const chips = (items, cls) => h('div', { class: 'row wrap' }, items.map(t => h('span', { class: 'pill ' + (cls || ''), text: t })));
  const bullets = a => h('ul', { class: 'prose kb-ul' }, a.map(t => h('li', { text: t })));

  /* Markdown renderer for the marketing case studies (text is shown exactly as in the owner's file) */
  const findClose = (s, tok, from) => { for (let k = from; k < s.length; k++) { if (s[k] === '\\') { k++; continue; } if (s.startsWith(tok, k) && (tok !== '*' || s[k + 1] !== '*')) return k; } return -1; };
  const inline = s => {
    const out = []; let buf = '', i = 0;
    const flush = () => { if (buf) { out.push(buf); buf = ''; } };
    while (i < s.length) {
      const c = s[i];
      if (c === '\\' && i + 1 < s.length) { buf += s[i + 1]; i += 2; continue; }
      if (c === '`') { const j = s.indexOf('`', i + 1); if (j > i) { flush(); out.push(h('code', { class: 'kb-code', text: s.slice(i + 1, j) })); i = j + 1; continue; } }
      if (c === '*' && s[i + 1] === '*') { const j = findClose(s, '**', i + 2); if (j > 0) { flush(); out.push(h('b', null, inline(s.slice(i + 2, j)))); i = j + 2; continue; } }
      if (c === '*') { const j = findClose(s, '*', i + 1); if (j > 0) { flush(); out.push(h('i', null, inline(s.slice(i + 1, j)))); i = j + 1; continue; } }
      buf += c; i++;
    }
    flush(); return out;
  };
  const SEC = { 'The Story': ['story', 'contract', 'happy'], 'Background': ['bg', 'document_search', 'thinking'], 'Core Concepts': ['core', 'gears', 'advice'], 'Execution': ['exec', 'megaphone', 'celebrate'], 'Success': ['win', 'growth_chart', 'celebrate'], 'Global Takeaway': ['take', 'golden_key', 'advice'] };
  const secKey = t => { for (const k in SEC) if (t.indexOf(k) === 0) return SEC[k]; return ['bg', 'document_search', 'advice']; };
  const caseSections = md => {
    const secs = []; let cur = null, list = null;
    md.split('\n').forEach(line => {
      let m;
      if ((m = /^###\s+(.*)$/.exec(line))) { cur = { title: m[1].replace(/\\(.)/g, '$1'), blocks: [] }; secs.push(cur); list = null; return; }
      if (!cur) return;
      if ((m = /^-\s+(.*)$/.exec(line))) { if (!list || list.t !== 'ul') { list = { t: 'ul', items: [] }; cur.blocks.push(list); } list.items.push(m[1]); return; }
      if ((m = /^\d+\.\s+(.*)$/.exec(line))) { if (!list || list.t !== 'ol') { list = { t: 'ol', items: [] }; cur.blocks.push(list); } list.items.push(m[1]); return; }
      if (/^\s*$/.test(line)) { list = null; return; }
      list = null; cur.blocks.push({ t: 'p', text: line });
    });
    return secs;
  };
  K.caseView = function (art, c, pick, crumb) {
    const secs = caseSections(c.md), i = BW.CASES.indexOf(c), prev = BW.CASES[i - 1], next = BW.CASES[i + 1], tops = [];
    const sectionEl = (sc, n) => {
      const key = secKey(sc.title), body = sc.blocks.map(b => b.t === 'p' ? h('p', { class: 'prose' + (key[0] === 'story' ? ' kb-lead' : '') }, inline(b.text))
        : h(b.t === 'ul' ? 'ul' : 'ol', { class: 'prose kb-ul' }, b.items.map(it => h('li', null, inline(it)))));
      return tops[n] = h('div', { class: 'card kb-case-sec kc-' + key[0] },
        h('div', { class: 'kb-case-h' }, ui.pic(key[1], 36), h('h2', null, inline(sc.title)), key[0] === 'story' || key[0] === 'take' ? uday.face(key[2], 54) : null), body);
    };
    BW.put(art, crumb('Marketing case studies / ' + (c.bonus ? 'Bonus' : 'Case ' + c.n)),
      h('div', { class: 'kb-case-hero' }, h('div', { class: 'kb-case-num', text: c.bonus ? 'Bonus' : String(c.n).padStart(2, '0') }),
        h('div', { class: 'grow' }, h('div', { class: 'lbl', text: 'Marketing case study' }), h('h1', { class: 'wtitle', text: c.campaign }), h('div', { class: 'row wrap' }, h('span', { class: 'pill y', text: c.brand }), h('span', { class: 'pill', text: secs.length + ' parts' }))),
        uday.face('happy', 110)),
      h('div', { class: 'row wrap' }, secs.map((sc, n) => h('button', { class: 'seg-b', type: 'button', text: sc.title.replace(/\s*&.*$/, ''), onclick: () => tops[n] && tops[n].scrollIntoView({ behavior: 'smooth', block: 'start' }) }))),
      secs.map(sectionEl),
      h('div', { class: 'row between' }, prev ? h('button', { class: 'seg-b', type: 'button', text: 'Previous: ' + prev.campaign, onclick: () => pick({ type: 'kcase', id: prev.id }) }) : h('span'),
        next ? h('button', { class: 'seg-b on', type: 'button', text: 'Next: ' + next.campaign, onclick: () => pick({ type: 'kcase', id: next.id }) }) : h('span')));
  };

  /* Library home (shown when nothing is selected) */
  K.home = function (art, pick, groups) {
    const rec = h('div', { class: 'kb-rec' });
    function recommend(m) {
      const list = (K.stories || []).filter(s => s.mood.indexOf(m.k) >= 0), s = list[Math.floor(Math.random() * list.length)];
      rec.textContent = '';
      if (!s) return;
      BW.put(rec, h('div', { class: 'card kb-bubble' }, uday.face(m.k === 'failed' || m.k === 'lost' ? 'concerned' : m.k === 'dream' ? 'celebrate' : 'advice', 70),
        h('div', { class: 'grow' }, h('b', { text: m.ask }), h('p', { class: 'prose', style: { margin: '4px 0 8px' }, text: s.line }),
          ui.btn('Read: ' + s.t, () => pick({ type: 'kstory', id: s.id }), 'primary sm', 'book'))));
    }
    const tiles = (K.cats || []).map(c => {
      const n = (K.stories || []).filter(s => s.cat === c.k).length;
      return h('button', { class: 'kb-tile', type: 'button', onclick: () => pick({ type: 'kstory', id: ((K.stories || []).find(s => s.cat === c.k) || {}).id }) }, pic(c.icon, 44), h('b', { text: c.name }), h('small', { text: c.sub }), h('span', { class: 'pill', text: n + (n === 1 ? ' story' : ' stories') }));
    });
    BW.put(art,
      h('div', { class: 'kb-hero' }, uday.face('happy', 130), h('div', { class: 'grow' }, h('div', { class: 'lbl', text: 'WikiBiz library' }), h('h1', { class: 'wtitle', text: 'Learn while you play' }),
        h('p', { class: 'prose', text: 'True stories, a marketing course, step-by-step book summaries, deep company guides and plain-English terms. Tell Uday how you feel, or pick a path below.' }))),
      h('div', { class: 'lbl', text: 'How are you today?' }),
      h('div', { class: 'row wrap' }, (K.moods || []).map(m => h('button', { class: 'kb-mood', type: 'button', onclick: () => { BW.sfx('tick'); recommend(m); } }, pic(m.icon, 22), h('span', { text: m.ask })))),
      rec,
      h('div', { class: 'lbl', text: 'True stories' }), h('div', { class: 'kb-grid' }, tiles),
      h('div', { class: 'lbl', text: 'Learning paths' }),
      h('div', { class: 'kb-grid' },
        h('button', { class: 'kb-tile wide', type: 'button', onclick: () => pick({ type: 'kmkt', id: (K.marketing[0] || {}).id }) }, pic('megaphone', 48), h('b', { text: 'Marketing course' }), h('small', { text: K.marketing.length + ' lessons: the steps, the types, the process and real campaigns.' })),
        h('button', { class: 'kb-tile wide', type: 'button', onclick: () => pick({ type: 'ktax', id: ((K.tax || [])[0] || {}).id }) }, pic('warning', 48), h('b', { text: 'Tax and wealth' }), h('small', { text: (K.tax || []).length + ' lessons: how owners lower tax legally, charity, foundations, and where the law ends.' })),
        h('button', { class: 'kb-tile wide', type: 'button', onclick: () => pick({ type: 'kcase', id: (BW.CASES[0] || {}).id }) }, pic('trophy', 48), h('b', { text: 'Marketing case studies' }), h('small', { text: (BW.CASES || []).length + ' real campaigns: story, background, core ideas, execution, results and takeaways.' })),
        h('button', { class: 'kb-tile wide', type: 'button', onclick: () => pick({ type: 'ksum', id: (K.summaries[0] || {}).id }) }, pic('contract', 48), h('b', { text: 'Book summaries' }), h('small', { text: K.summaries.length + ' business books, one step at a time.' })),
        groups.map(g => h('button', { class: 'kb-tile wide', type: 'button', onclick: () => pick({ type: g.k, id: g.list()[0].id }) }, ui.pic(g.icon, 48), h('b', { text: g.name }), h('small', { text: g.sub + ' (' + g.list().length + ')' })))));
  };

  /* Article pages */
  K.article = function (art, cur, pick, crumb) {
    const type = K.TYPES[cur.type], o = K.find(type, cur.id);
    if (!o) return;
    if (type === 'case') { K.caseView(art, o, pick, crumb); return; }
    const back = h('button', { class: 'seg-b', type: 'button', text: 'Back to library', onclick: () => pick(null) });
    if (type === 'story') {
      const c = CAT(o.cat), mine = (K.stories || []).filter(x => x.id !== o.id && x.cat === o.cat).slice(0, 3);
      BW.put(art, crumb('True stories / ' + c.name), h('div', { class: 'kb-head' }, pic(c.icon, 56), h('div', null, h('h1', { class: 'wtitle', text: o.t }), chips([c.name, o.src], 'y'))),
        h('div', { class: 'card kb-bubble' }, uday.face('thinking', 60), h('div', { class: 'grow' }, h('b', { text: 'Uday says' }), h('p', { class: 'prose', style: { margin: '2px 0 0' }, text: o.line }))),
        h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: 'About ' + (words(o.p) + words(o.more)) + ' words' })),
        o.p.map(t => h('p', { class: 'prose kb-p', text: t })),
        o.more && o.more.length ? h('div', { class: 'wsec b' }, h('h3', { text: 'What it means for your business' }), o.more.map(t => h('p', { class: 'prose', text: t }))) : null,
        h('div', { class: 'wsec g' }, h('h3', { text: 'Lessons to keep' }), bullets(o.lesson)),
        h('div', { class: 'wsec y' }, h('h3', { text: 'Try it this week' }), h('p', { class: 'prose', text: o.tryit })),
        h('p', { class: 'muted small', text: 'Retold in our own words from: ' + o.src + '. The "what it means" part is our own commentary. Read the book for the full story.' }),
        mine.length ? h('div', null, h('h3', { text: 'More in this group', style: { margin: '8px 0' } }), mine.map(m => h('button', { class: 'seg-b', type: 'button', style: { margin: '0 6px 6px 0' }, text: m.t, onclick: () => pick({ type: 'kstory', id: m.id }) }))) : null, back);
    } else if (type === 'mkt' || type === 'tax') {
      const AR = type === 'tax' ? K.tax : K.marketing, TK = type === 'tax' ? 'ktax' : 'kmkt', i = AR.indexOf(o), prev = AR[i - 1], next = AR[i + 1];
      BW.put(art, crumb((type === 'tax' ? 'Tax and wealth' : 'Marketing course') + ' / Lesson ' + (i + 1)), h('div', { class: 'kb-head' }, pic(o.icon, 56), h('div', null, h('h1', { class: 'wtitle', text: o.t }), chips([o.sub], 'y'))),
        h('p', { class: 'prose', style: { fontSize: '16px' }, text: o.intro }),
        h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: 'About ' + words(o.steps.reduce((a, s) => a.concat(s.p), [o.intro]).concat(o.deep || [])) + ' words' }), h('span', { class: 'pill b', text: 'Lesson ' + (i + 1) + ' of ' + AR.length })),
        o.steps.map((s, n) => h('div', { class: 'card kb-step' }, h('span', { class: 'kb-n', text: n + 1 }), h('div', { class: 'grow' }, h('h2', { text: s.h }), s.p.map(t => h('p', { class: 'prose', text: t }))))),
        o.deep && o.deep.length ? h('div', { class: 'wsec b' }, h('h3', { text: 'Going deeper' }), o.deep.map(t => h('p', { class: 'prose', text: t }))) : null,
        h('div', { class: 'wsec g' }, h('h3', { text: 'Checklist' }), bullets(o.check)),
        h('div', { class: 'wsec r' }, h('h3', { text: 'Common mistakes' }), bullets(o.mistakes)),
        h('p', { class: 'muted small', text: 'Source: ' + o.src + '. Explanations are in our own words.' }),
        h('div', { class: 'row between' }, prev ? h('button', { class: 'seg-b', type: 'button', text: 'Previous: ' + prev.t, onclick: () => pick({ type: TK, id: prev.id }) }) : back, next ? h('button', { class: 'seg-b on', type: 'button', text: 'Next: ' + next.t, onclick: () => pick({ type: TK, id: next.id }) }) : back));
    } else {
      BW.put(art, crumb('Book summaries'), h('div', { class: 'kb-head' }, pic(o.icon, 56), h('div', null, h('h1', { class: 'wtitle', text: o.t }), chips([o.by, o.topic], 'y'))),
        h('div', { class: 'wsec b' }, h('h3', { text: 'The big idea' }), h('p', { class: 'prose', text: o.big })),
        h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: 'About ' + words(o.parts.reduce((a, s) => a.concat(s.p), [o.big]).concat(o.deep || []).concat(o.steps)) + ' words' }), (o.lvl || []).length ? h('span', { class: 'pill g', text: 'Useful in levels ' + o.lvl.join(', ') }) : null),
        o.parts.map((s, n) => h('div', { class: 'card kb-step' }, h('span', { class: 'kb-n', text: n + 1 }), h('div', { class: 'grow' }, h('h2', { text: s.h }), s.p.map(t => h('p', { class: 'prose', text: t }))))),
        o.deep && o.deep.length ? h('div', { class: 'wsec b' }, h('h3', { text: 'Going deeper' }), o.deep.map(t => h('p', { class: 'prose', text: t }))) : null,
        h('div', { class: 'wsec g' }, h('h3', { text: 'Do it step by step' }), h('ol', { class: 'prose kb-ul' }, o.steps.map(t => h('li', { text: t })))),
        h('div', { class: 'wsec y' }, h('h3', { text: 'Where you use it in the game' }), h('p', { class: 'prose', text: o.use })),
        h('p', { class: 'muted small', text: 'Summary in our own words, checked against the library copy of the book. Read the full book for real depth.' }), back);
    }
  };
})(window.BW);
