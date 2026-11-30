/* Business World - hub screens: World Map, Bugle, WikiBiz, FaceBiz, Companies, Progress, Settings */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, uday = BW.uday, game = BW.game, views = BW.views, C = BW.CONFIG;
  const S = () => BW.save.d;
  const ST = { done: ['Completed', 'g'], open: ['Open', 'y'], cooldown: ['Opening soon', 'b'], locked: ['Locked', ''] };

  /* ---------- World Map ---------- */
  views.map = {
    title: 'World Map: United States',
    render(root, arg) {
      const d = S();
      let sel = arg || (d.run ? d.run.level : Math.min(d.progress.unlocked, BW.LEVELS.length));
      const plane = h('div', { class: 'map-plane' }, h('div', { class: 'map-svg', html: BW.MAP_SVG }));
      const info = h('div', { class: 'card map-info' }), pins = {};
      let spot = null; const spots = [];
      for (const id in BW.CITIES) { const c = BW.CITIES[id], pos = { left: c.x / 10 + '%', top: c.y / 6.2 + '%' }; BW.put(plane, h('div', { class: 'city', text: c.name.split(',')[0], style: pos }), h('div', { class: 'act', text: c.act, style: pos })); }
      BW.SPOTS.forEach(sp => { const b = h('button', { class: 'spot', type: 'button', style: { left: sp.x / 10 + '%', top: sp.y / 6.2 + '%', color: sp.c }, onclick: () => { BW.sfx('tick'); spot = sp; draw(); } }, h('i', { style: { background: sp.c } }), h('span', { text: sp.name })); spots.push([sp, b]); BW.put(plane, b); });
      BW.MOVERS.forEach(m => { const el = h('div', { class: 'mover ' + m.k }), st = el.style; st.setProperty('--x1', m.x1 / 10 + '%'); st.setProperty('--y1', m.y1 / 6.2 + '%'); st.setProperty('--x2', m.x2 / 10 + '%'); st.setProperty('--y2', m.y2 / 6.2 + '%'); st.setProperty('--t', m.t + 's'); st.setProperty('--a', (Math.atan2(m.y2 - m.y1, m.x2 - m.x1) * 180 / Math.PI + 90) + 'deg'); BW.put(plane, el); });
      BW.LEVELS.forEach(L => {
        const c = BW.CITIES[L.city], st = game.status(L.id);
        pins[L.id] = h('button', { class: 'pin ' + st, type: 'button', title: 'Level ' + L.id + ': ' + L.title, style: { left: (c.x / 10 + (L.dx || 0)) + '%', top: c.y / 6.2 + '%' },
          onclick: () => { BW.sfx('click'); sel = L.id; spot = null; draw(); } }, st === 'done' ? ui.icon('check', 18) : st === 'locked' ? ui.icon('lock', 15) : h('span', { text: L.id }));
        BW.put(plane, pins[L.id]);
      });
      let timerEl = null;
      function draw() {
        for (const k in pins) pins[k].classList.toggle('sel', !spot && +k === sel);
        for (const x of spots) x[1].classList.toggle('sel', x[0] === spot);
        if (spot) { timerEl = null; info.textContent = ''; BW.put(info, h('span', { class: 'pill b', text: 'Place of business' }), h('div', null, h('div', { class: 'lbl', text: spot.act }), h('h2', { text: spot.name })), h('p', { class: 'prose', text: spot.story }), h('div', { class: 'muted small', text: 'Click a numbered pin to see a level.' })); return; }
        const L = game.level(sel), c = BW.CITIES[L.city], st = game.status(L.id), T = game.TRACK[L.track], pass = d.progress.passed[L.id];
        timerEl = null;
        info.textContent = '';
        BW.put(info, 
          h('div', { class: 'row between' }, h('span', { class: 'pill ' + T.pill }, ui.icon(T.icon, 14), T.name), h('span', { class: 'pill ' + ST[st][1], text: ST[st][0] })),
          h('div', null, h('div', { class: 'lbl', text: 'Level ' + L.id + ' / ' + c.name }), h('h2', { text: L.title }), h('div', { class: 'muted', text: L.sub })),
          h('p', { class: 'prose', style: { fontSize: '13.5px' }, text: c.story }),
          h('div', { class: 'goalbox' }, h('div', { class: 'lbl', text: 'Goal' }), h('div', { text: L.goalText })),
          pass ? h('div', { class: 'stars', style: { justifyContent: 'flex-start' } }, [1, 2, 3].map(i => h('span', { class: i <= pass.stars ? 'on' : '' }, ui.icon('star', 24)))) : null,
          st === 'cooldown' ? h('div', { class: 'key' }, ui.icon('clock', 16), timerEl = h('span')) : null,
          st === 'locked' ? h('div', { class: 'muted', text: 'Pass Level ' + (L.id - 1) + ' to unlock this city.' }) : null,
          h('div', { style: { marginTop: 'auto' } },
            st === 'open' || st === 'done' ? ui.btn(d.run && d.run.level === L.id ? 'Continue' : st === 'done' ? 'Replay for stars' : 'Start level', () => game.begin(L.id), 'primary lg', 'arrow') : null));
        tick();
      }
      function tick() {
        if (!timerEl) return;
        const left = game.cooldownLeft();
        if (left <= 0) { ui.go('map', sel); return; }
        timerEl.textContent = 'Opens in ' + game.clock(left) + '. Mastery needs rest between lessons.';
      }
      BW.put(root, h('div', { class: 'map-wrap' }, h('div', { class: 'map-stage' }, plane), info));
      draw();
      const iv = setInterval(tick, 1000);
      return () => clearInterval(iv);
    }
  };

  /* ---------- shared: who wrote a post / who is this ---------- */
  const F = BW.fmt;
  function who(w) {
    if (String(w).indexOf('pw:') === 0 && BW.power) { const r = BW.power.who(w); if (r) return r; }
    if (String(w).indexOf('co:') === 0 && BW.feedgen) { const r = BW.feedgen.who(w); if (r) return r; }
    if (String(w).indexOf('wp:') === 0 && BW.world) { const r = BW.world.who(w); if (r) return r; }
    if (w === 'me') { const d = BW.save.d; return { name: d.name || 'You', role: 'You', ava: s => BW.avatar(d.name, s) }; }
    if (w === 'news') return { name: 'BW Newswire', role: 'Business news', ava: s => h('span', { class: 'ava', style: { width: s + 'px', height: s + 'px', display: 'grid', placeItems: 'center' } }, ui.pic('megaphone', s * .7)) };
    if (String(w).indexOf('crowd:') === 0) { const p = BW.CROWD[+w.slice(6)]; return { name: p.name, role: p.role, go: { type: 'person', id: +w.slice(6) }, ava: (s, m) => BW.avatar(p.name, s, m) }; }
    if (String(w).indexOf('side:') === 0) { const sc = BW.people && BW.people.get(w.slice(5)); return sc ? { name: sc.name, role: sc.role, go: { type: 'side', id: sc.id }, ava: s => BW.people.avatar(sc, s) } : { name: 'Former member', role: 'Left FaceBiz', ava: s => BW.people.avatar(null, s) }; }
    const c = BW.CHARS[w] || BW.CHARS.uday;
    return { id: w, name: c.name, role: c.title, ava: (s, m) => BW.avatar(c.name, s, m) };
  }
  BW.who = who;
  const L = () => BW.live, Wd = () => BW.live.W();
  const roughUsd = v => { if (v == null) return 'Not public'; const e = Math.pow(10, Math.floor(Math.log10(v)) - 1), r = Math.round(v / e) * e; return 'about ' + (r >= 1e12 ? '$' + (r / 1e12).toFixed(2) + 'T' : r >= 1e9 ? '$' + (r / 1e9).toFixed(1) + 'B' : r >= 1e6 ? '$' + (r / 1e6).toFixed(1) + 'M' : '$' + Math.round(r / 1e3) + 'k'); };
  const big = v => v >= 1e12 ? '$' + (v / 1e12).toFixed(2) + 'T' : v >= 1e9 ? '$' + (v / 1e9).toFixed(1) + 'B' : v >= 1e6 ? '$' + (v / 1e6).toFixed(1) + 'M' : F.usd(v);
  function spark(data, w, ht) {
    if (!data || data.length < 2) return h('span');
    let mn = Math.min.apply(null, data), mx = Math.max.apply(null, data); if (mx === mn) mx = mn + 1;
    const pts = data.map((v, i) => (i * w / (data.length - 1)).toFixed(1) + ',' + (ht - 2 - (v - mn) / (mx - mn) * (ht - 4)).toFixed(1)).join(' ');
    const c = data[data.length - 1] >= data[0] ? '#14a067' : '#dc4545';
    return h('span', { class: 'spark', html: '<svg width="' + w + '" height="' + ht + '"><polyline fill="none" stroke="' + c + '" stroke-width="1.8" points="' + pts + '"/></svg>' });
  }
  const chg = x => h('b', { class: x >= 0 ? 'up' : 'down', text: F.spct(x, 2) });

  /* ---------- WikiBiz: real knowledge, clearly organised ---------- */
  const KBL = BW.KB && BW.KB.lists ? BW.KB.lists : null;
  const WCAT = (KBL ? [
    { k: 'kstory', name: 'True stories', icon: 'golden_key', sub: 'Life lessons, biographies, failures and wins from the books', list: KBL.kstory },
    { k: 'kmkt', name: 'Marketing course', icon: 'megaphone', sub: 'Steps, types, process and real campaigns', list: KBL.kmkt },
    { k: 'ktax', name: 'Tax and wealth', icon: 'justice_scales', sub: 'Legal tax planning, charity, foundations, and where the law ends', list: KBL.ktax },
    { k: 'kcase', name: 'Marketing case studies', icon: 'trophy', sub: '50 real campaigns, chapter by chapter, and a bonus', list: KBL.kcase },
    { k: 'ksum', name: 'Book summaries', icon: 'contract', sub: 'Business books, one step at a time', list: KBL.ksum }
  ] : []).concat([
    { k: 'guide', name: 'Deep guides', icon: 'growth_chart', sub: 'Long, sourced explanations with real numbers', list: () => (BW.GUIDES || []).map(g => ({ id: g.id, t: g.t.split(':')[0], s: g.tag + ' / ' + g.sub.slice(0, 50) })) },
    { k: 'story', name: 'Real case studies', icon: 'document_search', sub: 'What really happened to real companies', list: () => Object.keys(BW.STORIES).map(id => ({ id: id, t: BW.STORIES[id].t.split(':')[0], s: BW.STORIES[id].tag })) },
    { k: 'book', name: 'Book lessons', icon: 'signed_contract', sub: 'Key ideas from famous business books', list: () => BW.BOOKS.map(b => ({ id: b.id, t: b.t, s: b.by + ', ' + b.year })) },
    { k: 'term', name: 'Business terms', icon: 'calculator', sub: 'Words every founder must know', list: () => BW.GLOSSARY.map((g, i) => ({ id: i, t: g[0], s: g[1].slice(0, 60) + '...' })) }
  ]);
  views.wiki = {
    title: 'WikiBiz',
    render(root, arg) {
      let cur = arg || null, q = '';
      const nav = h('div', { class: 'card wiki-nav' }), art = h('div', { class: 'card wiki-art' });
      const find = h('input', { class: 'input', type: 'text', placeholder: 'Filter topics...', oninput: e => { q = e.target.value.toLowerCase(); drawNav(); } });
      const pick = c => { cur = c; BW.sfx('tick'); drawNav(); drawArt(); };
      const GROUPS = [
        { k: 'g1', name: 'True stories', icon: 'golden_key', sub: 'Life, biography, failure, goals, wins, hard work', keys: ['kstory'] },
        { k: 'g2', name: 'Marketing courses', icon: 'megaphone', sub: 'Lessons: from first idea to leads and ads', keys: ['kmkt'] },
        { k: 'g6', name: 'Marketing case studies', icon: 'trophy', sub: '50 real campaigns, chapter by chapter, plus a bonus', keys: ['kcase'] },
        { k: 'g5', name: 'Tax and wealth', icon: 'justice_scales', sub: 'How owners lower tax legally, and what is a crime', keys: ['ktax'] },
        { k: 'g3', name: 'Deep guides', icon: 'growth_chart', sub: 'Long, sourced company guides and case studies', keys: ['guide', 'story'] },
        { k: 'g4', name: 'Books and terms', icon: 'contract', sub: 'Book summaries, key ideas, business words', keys: ['ksum', 'book', 'term'] }
      ];
      const SUBN = { ktax: 'Lessons', kmkt: 'Lessons', kcase: 'Case studies', guide: 'Company guides', story: 'Real case studies', ksum: 'Book summaries', book: 'Book lessons', term: 'Business terms', kstory: '' };
      const openG = {};
      function drawNav() {
        Array.from(nav.children).forEach(x => { if (x !== find) x.remove(); });
        if (!find.isConnected) nav.appendChild(find);
        const home = h('button', { class: 'wiki-home' + (cur ? '' : ' on'), type: 'button', onclick: () => pick(null) }, ui.pic('golden_key', 20), h('b', { text: 'Library home' }));
        BW.put(nav, home, GROUPS.map(g => {
          const secs = g.keys.map(k => WCAT.find(c => c.k === k)).filter(Boolean).map(c => ({ c: c, items: c.list().filter(x => !q || (x.t + ' ' + x.s).toLowerCase().indexOf(q) >= 0) })).filter(x => x.items.length);
          if (!secs.length) return null;
          const total = secs.reduce((n, x) => n + x.items.length, 0), hasCur = cur && g.keys.indexOf(cur.type) >= 0, isOpen = !!q || openG[g.k] || (openG[g.k] === undefined && hasCur);
          return h('div', { class: 'wgrp' + (isOpen ? ' open' : '') },
            h('button', { class: 'wgrp-h', type: 'button', onclick: () => { openG[g.k] = !isOpen; BW.sfx('tick'); drawNav(); } }, ui.pic(g.icon, 28), h('div', { class: 'grow' }, h('b', { text: g.name }), h('small', { text: g.sub })), h('span', { class: 'pill', text: total }), h('span', { class: 'wgrp-c', text: isOpen ? '\u25be' : '\u25b8' })),
            isOpen ? h('div', { class: 'wgrp-b' }, secs.map(x => [SUBN[x.c.k] ? h('div', { class: 'wgrp-s', text: SUBN[x.c.k] + ' (' + x.items.length + ')' }) : null,
              x.items.map(it => h('button', { class: 'wiki-item' + (cur && cur.type === x.c.k && cur.id === it.id ? ' on' : ''), type: 'button', onclick: () => pick({ type: x.c.k, id: it.id }) }, h('b', { text: it.t }), h('small', { text: it.s })))])) : null);
        }));
      }
      function drawArt() {
        art.textContent = ''; art.scrollTop = 0;
        if (!cur) {
          if (BW.KB && BW.KB.home) { BW.KB.home(art, pick, WCAT.filter(c => !/^k/.test(c.k))); return; }
          BW.put(art, h('div', { class: 'lbl', text: 'WikiBiz' }), h('h1', { class: 'wtitle', text: 'The business library' }));
          return;
        }
        const crumb = t => h('div', { class: 'lbl', text: 'WikiBiz / ' + t });
        game.study('w:' + cur.type + ':' + cur.id);
        if (/^k(story|mkt|sum|case|tax)$/.test(cur.type)) { BW.KB.article(art, cur, pick, crumb); return; }
        if (cur.type === 'guide') {
          const g = BW.GUIDES.find(x => x.id === cur.id), top = [];
          const words = g.sections.reduce((n, x) => n + x.p.join(' ').split(/\s+/).length, 0);
          BW.put(art, crumb('Deep guide'), h('h1', { class: 'wtitle', text: g.t }), h('div', { class: 'row wrap' }, h('span', { class: 'pill y', text: 'Topic: ' + g.tag }), h('span', { class: 'pill', text: g.sections.length + ' parts / about ' + words + ' words' })),
            h('p', { class: 'prose', style: { fontSize: '16px' }, text: g.intro }),
            h('div', { class: 'kpis guide-kpis' }, g.numbers.map(n => ui.kpi(n[1], n[0]))),
            h('div', { class: 'wsec b col' }, h('b', { text: 'In this guide' }), g.sections.map((x, i) => h('a', { class: 'bg-link', text: x.h, onclick: () => top[i] && top[i].scrollIntoView({ behavior: 'smooth', block: 'start' }) }))),
            g.sections.map((x, i) => top[i] = h('div', { class: 'card col guide-sec' }, h('h2', { text: x.h }), x.p.map(t => h('p', { class: 'prose', text: t })),
              x.pts ? h('div', { class: 'wsec g' }, h('h3', { text: 'Keep in mind' }), h('ul', { class: 'prose', style: { margin: 0, paddingLeft: '20px' } }, x.pts.map(t => h('li', { text: t })))) : null)),
            h('div', { class: 'wsec y' }, h('h3', { text: 'Use it in your own business' }), h('ul', { class: 'prose', style: { margin: 0, paddingLeft: '20px' } }, g.apply.map(t => h('li', { text: t })))),
            h('div', { class: 'wsec r' }, h('h3', { text: 'How reliable is this guide?' }), h('p', { class: 'prose', text: g.note })),
            h('div', { class: 'wsec' }, h('h3', { text: 'Sources we read' }), g.sources.map(x => h('div', null, h('a', { class: 'bg-link', href: x[1], target: '_blank', rel: 'noopener', text: x[0] })))),
            h('p', { class: 'muted small', text: 'Written in our own words. Open the sources for the full detail, and check figures before you rely on them.' }));
        } else if (cur.type === 'story') {
          const st = BW.STORIES[cur.id]; S().seen[cur.id] = 1;
          BW.put(art, crumb('Real case study'), h('h1', { class: 'wtitle', text: st.t }), h('div', { class: 'row wrap' }, h('span', { class: 'pill y', text: 'Topic: ' + st.tag })),
            h('div', { class: 'wsec r' }, h('h3', { text: 'What went wrong' }), h('p', { class: 'prose', text: st.what })),
            h('div', { class: 'wsec g' }, h('h3', { text: 'How it was overcome' }), h('p', { class: 'prose', text: st.fix })),
            h('div', { class: 'wsec b' }, h('h3', { text: 'The lesson' }), h('p', { class: 'prose', text: st.lesson })));
        } else if (cur.type === 'book') {
          const b = BW.BOOKS.find(x => x.id === cur.id);
          BW.put(art, crumb('Book lessons'), h('h1', { class: 'wtitle', text: b.t }), h('div', { class: 'row wrap' }, h('span', { class: 'pill b', text: b.by }), h('span', { class: 'pill', text: 'Published ' + b.year }), h('span', { class: 'pill y', text: b.topic })),
            h('h3', { text: 'Key ideas', style: { margin: '14px 0 6px' } }),
            b.ideas.map((x, i) => h('div', { class: 'idea' }, h('span', { class: 'idea-n', text: i + 1 }), h('p', { class: 'prose', text: x }))),
            h('div', { class: 'wsec b' }, h('h3', { text: 'Where you meet this in Business World' }), h('p', { class: 'prose', text: b.use })),
            h('p', { class: 'muted small', text: 'Summary in our own words. Read the full book for the real depth.' }));
        } else {
          const g = BW.GLOSSARY[cur.id], word = g[0].toLowerCase().split(/[ (]/)[0];
          const rel = Object.keys(BW.STORIES).filter(id => (BW.STORIES[id].what + BW.STORIES[id].lesson + BW.STORIES[id].fix).toLowerCase().indexOf(word) >= 0).slice(0, 4);
          BW.put(art, crumb('Business terms'), h('h1', { class: 'wtitle', text: g[0] }), h('div', { class: 'wsec b' }, h('h3', { text: 'Meaning' }), h('p', { class: 'prose', text: g[1] })),
            rel.length ? h('div', null, h('h3', { text: 'See it in real stories', style: { margin: '12px 0 6px' } }), rel.map(id => h('button', { class: 'seg-b', type: 'button', style: { margin: '0 6px 6px 0' }, text: BW.STORIES[id].t.split(':')[0], onclick: () => pick({ type: 'story', id: id }) }))) : null);
        }
      }
      BW.put(root, h('div', { class: 'wiki' }, nav, art));
      drawNav(); drawArt();
    }
  };

  /* ---------- Boogle: search engine + browser for the game world ---------- */
  let index = null;
  function buildIndex() {
    index = [];
    L().all().forEach(c => index.push({ k: 'Company', t: c.name + ' (' + c.tk + ')', d: c.sector + ', ' + c.city + '. ' + c.story, x: (c.name + ' ' + c.tk + ' ' + c.sector + ' ' + c.city + ' ' + c.story + ' ' + (c.owner ? BW.CHARS[c.owner].name : '')).toLowerCase(), pg: { type: 'co', id: c.tk } }));
    L().all().forEach(c => index.push({ k: 'Website', t: c.site, d: 'Official website of ' + c.name, x: (c.site + ' ' + c.name + ' website').toLowerCase(), pg: { type: 'site', id: c.tk } }));
    for (const id in BW.CHARS) { const c = BW.CHARS[id]; index.push({ k: 'Person', t: c.name, d: c.title + '. ' + c.public, x: (c.name + ' ' + c.title + ' ' + c.public + ' ' + (c.dominates || '') + ' ' + (c.companies || []).map(x => x.name).join(' ')).toLowerCase(), pg: { type: 'char', id: id } }); }
    if (BW.KB && BW.KB.search) BW.KB.search().forEach(x => index.push(x));
    BW.BOOKS.forEach(b => index.push({ k: 'Book', t: b.t + ' by ' + b.by, d: b.ideas[0], x: (b.t + ' ' + b.by + ' ' + b.topic + ' ' + b.ideas.join(' ')).toLowerCase(), go: () => ui.go('wiki', { type: 'book', id: b.id }) }));
    for (const id in BW.STORIES) { const s = BW.STORIES[id]; index.push({ k: 'Case study', t: s.t, d: s.lesson, x: (s.t + ' ' + s.tag + ' ' + s.what + ' ' + s.fix + ' ' + s.lesson).toLowerCase(), go: () => ui.go('wiki', { type: 'story', id: id }) }); }
    (BW.GUIDES || []).forEach(g => index.push({ k: 'Deep guide', t: g.t, d: g.intro, x: (g.t + ' ' + g.tag + ' ' + g.intro + ' ' + g.sections.map(x => x.h + ' ' + x.p.join(' ')).join(' ')).toLowerCase(), go: () => ui.go('wiki', { type: 'guide', id: g.id }) }));
    BW.GLOSSARY.forEach((g, i) => index.push({ k: 'Term', t: g[0], d: g[1], x: (g[0] + ' ' + g[1]).toLowerCase(), go: () => ui.go('wiki', { type: 'term', id: i }) }));
    if (BW.econUI) BW.econUI.index(index);
    if (BW.powerUI) BW.powerUI.index(index);
    if (BW.cityx) BW.cityx.index(index);
    for (const id in BW.CITIES) { const c = BW.CITIES[id]; index.push({ k: 'Place', t: c.name, d: c.story, x: (c.name + ' ' + c.story).toLowerCase(), go: () => ui.go('map') }); }
  }
  const QUICK = [['Online markets', { type: 'markets' }, 'shopping_cart'], ['Market today', { type: 'market' }, 'stats_growth'], ['Richest people', { type: 'rich' }, 'gold_bars'], ['Business news', { type: 'news' }, 'megaphone'], ['Game companies', { type: 'companies' }, 'office_building'], ['Real companies', { type: 'real' }, 'document_search'], ['Books', { type: 'search', q: 'book' }, 'signed_contract'], ['News channels', { type: 'channels' }, 'megaphone'], ['Attorneys', { type: 'law' }, 'justice_scales'], ['Government', { type: 'gov' }, 'justice_scales'], ['City reports', { type: 'cities' }, 'document_search'], ['Products', { type: 'products' }, 'shopping_cart'], ['Job circulars', { type: 'jobs' }, 'signed_contract']];
  views.bugle = {
    title: 'Boogle',
    render(root, arg) {
      if (!index) buildIndex();
      const hist = []; let pg = arg || { type: 'home' }, coLive = null;
      const url = h('div', { class: 'browser-url' }), body = h('div', { class: 'bg-body' });
      const back = h('button', { class: 'xbtn', type: 'button', title: 'Back', style: { transform: 'scaleX(-1)' }, onclick: () => { if (hist.length) { pg = hist.pop(); draw(); } } }, ui.icon('arrow', 16));
      const go = p => { hist.push(pg); pg = p; BW.sfx('tick'); draw(); };
      const searchBox = v => { const i = h('input', { class: 'input bg-q', type: 'text', value: v || '', placeholder: 'Search companies, people, websites, books, news...', onkeydown: e => { if (e.key === 'Enter' && i.value.trim()) go({ type: 'search', q: i.value.trim() }); } }); return i; };
      const logo = sz => h('div', { class: 'bugle-logo', style: { fontSize: sz + 'px' }, html: '<i style="color:#2f7fe0">B</i><i style="color:#dc4545">o</i><i style="color:#f0a92e">o</i><i style="color:#2f7fe0">g</i><i style="color:#14a067">l</i><i style="color:#dc4545">e</i>' });
      const REAL_K = ['Book', 'Case study', 'Deep guide', 'Book summary', 'True story', 'Marketing', 'Term', 'Real company'];
      const srcTag = k => REAL_K.indexOf(k) >= 0 ? h('span', { class: 'src-tag real', text: 'REAL' }) : h('span', { class: 'src-tag game', text: 'GAME' });
      const banner = real => h('div', { class: 'src-banner ' + (real ? 'real' : 'game') }, ui.pic(real ? 'document_search' : 'office_building', 26), h('div', null, h('b', { text: real ? 'REAL WORLD: true information' : 'GAME WORLD: fictional, made for Business World' }), h('div', { class: 'small', text: real ? 'Real companies, real books and real events from history. Check facts before you rely on them.' : 'These people and companies do not exist outside this game. Their numbers, news and stories are invented.' })));
      const link = (t, p) => h('a', { class: 'bg-link', text: t, onclick: () => go(p) });
      const coRow = r => h('div', { class: 'row between bg-row', onclick: () => go({ type: 'co', id: r.c.tk }) }, h('span', null, h('b', { class: 'tkr', text: r.c.tk }), ' ' + r.c.name), chg(r.o.p / r.o.open - 1));
      const PAGES = {
        home: () => h('div', { class: 'bg-home' }, logo(64), searchBox(), h('div', { class: 'bg-quick' }, QUICK.map(x => h('button', { class: 'wcard sm', type: 'button', onclick: () => go(x[1]) }, ui.pic(x[2], 34), h('b', { text: x[0] })))),
          h('p', { class: 'muted small', style: { textAlign: 'center' }, text: 'Boogle shows what is public. Public is never the whole story.' })),
        search: p => {
          const words = p.q.toLowerCase().split(/\s+/).filter(w => w.length > 1), hits = [];
          for (const it of index) { let sc = 0; for (const w of words) { if (it.t.toLowerCase().indexOf(w) >= 0) sc += 5; else if (it.k.toLowerCase().indexOf(w) >= 0) sc += 3; else if (it.x.indexOf(w) >= 0) sc += 1; else { sc = 0; break; } } if (sc) hits.push([sc, it]); }
          hits.sort((a, b) => b[0] - a[0]);
          return h('div', { class: 'col' }, h('div', { class: 'row' }, logo(28), searchBox(p.q)), h('div', { class: 'muted small', text: hits.length + ' results' }), BW.ads.card(BW.ads.make('s' + p.q + Math.floor(Wd().h / 24), { q: p.q }), go),
            hits.length ? hits.slice(0, 30).map(x => h('div', { class: 'res', onclick: () => x[1].pg ? go(x[1].pg) : x[1].go() }, srcTag(x[1].k), ' ', h('span', { class: 'pill', text: x[1].k }), ' ', h('b', { text: x[1].t }), h('div', { class: 'muted small', text: x[1].d.length > 160 ? x[1].d.slice(0, 160) + '...' : x[1].d }))) : h('div', { class: 'muted', text: 'No results for "' + p.q + '".' }));
        },
        co: p => {
          const c = L().get(p.id), o = Wd().co[c.tk], own = c.owner ? BW.CHARS[c.owner] : null, cv = h('div');
          let livePx, liveCh, liveSp;
          coLive = () => { if (!livePx || !livePx.isConnected) return; const v = L().q(c.tk), dir = L().qdir(c.tk); livePx.textContent = F.usd2(v); livePx.classList.remove('fl-up', 'fl-dn'); void livePx.offsetWidth; if (dir) livePx.classList.add(dir > 0 ? 'fl-up' : 'fl-dn'); liveCh.textContent = ''; BW.put(liveCh, chg(v / o.open - 1)); const sp = spark(L().ticks(c.tk), 160, 36); liveSp.replaceWith(sp); liveSp = sp; };
          let range = 'year';
          const drawChart = () => { cv.textContent = ''; const data = range === 'day' ? o.hr : range === 'year' ? o.d.concat([o.p]) : L().history(c.tk).concat(o.d.filter((_, i) => i % 30 === 0), [o.p]); BW.put(cv, ui.seg([{ v: 'day', l: '48 hours' }, { v: 'year', l: 'Since day 1' }, { v: 'ten', l: '10 years' }], range, v => { range = v; drawChart(); }), ui.chart([{ data: data, color: '#2f7fe0', fill: 'rgba(47,127,224,.18)' }], { fmt: F.usd2 })); };
          drawChart();
          const nw = Wd().news.filter(n => n.tk === c.tk).slice(0, 6);
          return h('div', { class: 'col' },
            h('div', { class: 'row between wrap' }, h('div', null, h('div', { class: 'lbl', text: c.sector + ' / ' + c.city }), h('h1', { class: 'wtitle', text: c.name }), h('span', { class: 'tkr', text: c.tk })),
              h('div', { style: { textAlign: 'right' } }, livePx = h('div', { class: 'big live-p', style: { fontSize: '30px' }, text: F.usd2(L().q(c.tk)) }), liveCh = h('span', null, chg(L().q(c.tk) / o.open - 1)), h('div', { class: 'muted small', text: (L().open() ? 'Market open' : 'Market closed') + ' . live' }), liveSp = spark(L().ticks(c.tk), 160, 36))),
            h('div', { class: 'card' }, cv),
            h('div', { class: 'kpis' }, ui.kpi('Market value', c.cap ? big(c.cap * o.p / o.p0) : 'Small cap'), ui.kpi('Since day 1', F.spct(o.p / o.p0 - 1)), ui.kpi('Owner', own ? own.name : 'Public shareholders'), ui.kpi('Website', c.site)),
            h('div', { class: 'wsec b' }, h('h3', { text: 'Company story' }), (BW.COBIO[c.tk] ? BW.COBIO[c.tk].story : [c.story + (c.desc ? ' ' + c.desc : '')]).map(t => h('p', { class: 'prose', text: t })), c.moat ? h('p', { class: 'prose', text: c.moat }) : null),
            h('div', { class: 'wsec y' }, h('h3', { text: 'Ten-year goal (as stated by the company)' }), h('p', { class: 'prose', style: { fontWeight: 600 }, text: c.goal }), (BW.COBIO[c.tk] ? BW.COBIO[c.tk].goal : []).map(t => h('p', { class: 'prose', text: t }))),
            own ? h('div', { class: 'row' }, BW.avatar(own.name, 44), h('span', null, 'Controlled by ', link(own.name, { type: 'char', id: c.owner }))) : null,
            h('div', null, link('Visit ' + c.site, { type: 'site', id: c.tk })),
            h('div', null, h('h3', { text: 'Latest news', style: { margin: '6px 0' } }), nw.length ? h('div', { class: 'news' }, nw.map(n => h('div', { class: 'news-i ' + n.k, text: L().ago(n.t) + ': ' + n.text }))) : h('div', { class: 'muted small', text: 'No news yet.' })),
            h('p', { class: 'muted small', text: 'Trading opens in the Stock Market levels. Until then you can watch, learn and wait.' }));
        },
        char: p => {
          const c = BW.CHARS[p.id], cos = L().all().filter(x => x.owner === p.id), posts = Wd().feed.filter(x => x.who === p.id).slice(0, 4);
          return h('div', { class: 'col' },
            h('div', { class: 'row wrap', style: { gap: '18px' } }, BW.avatar(c.name, 120, 'ambitious'),
              h('div', { class: 'grow' }, h('div', { class: 'lbl', text: 'Public profile' }), h('h1', { class: 'wtitle', text: c.name }), h('div', { class: 'goldt', style: { fontWeight: 700 }, text: c.title }),
                h('div', { class: 'row wrap', style: { marginTop: '8px' } }, ui.btn('Message', () => ui.go('feed', { tab: 'msg', to: p.id }), 'sm primary'), ui.btn('See FaceBiz', () => ui.go('feed'), 'sm ghost')))),
            h('div', { class: 'kpis' }, ui.kpi('Net worth (estimate)', roughUsd(L().worth(p.id) || c.worth)), ui.kpi('Base', c.city ? (BW.CITIES[c.city] ? BW.CITIES[c.city].name.split(',')[0] : c.city) : 'Travels')),
            c.dominates ? h('div', { class: 'key' }, ui.pic('trophy', 22), h('span', { text: 'Dominates: ' + c.dominates })) : null,
            h('div', { class: 'wsec b' }, h('h3', { text: 'Biography' }), (BW.BIO[p.id] ? BW.BIO[p.id].story : [c.public]).map(t => h('p', { class: 'prose', text: t })), c.quote ? h('p', { class: 'prose', style: { fontStyle: 'italic' }, text: '"' + c.quote + '"' }) : null),
            BW.BIO[p.id] ? h('div', { class: 'wsec y' }, h('h3', { text: 'What drives ' + c.name.split(' ')[0] }), h('p', { class: 'prose', text: BW.BIO[p.id].goal })) : null,
            cos.length ? h('div', null, h('h3', { text: 'Companies', style: { margin: '6px 0' } }), cos.map(x => h('div', { class: 'res', onclick: () => go({ type: 'co', id: x.tk }) }, h('span', { class: 'tkr', text: x.tk }), ' ', h('b', { text: x.name }), ' ', chg(Wd().co[x.tk].p / Wd().co[x.tk].p0 - 1), h('span', { class: 'muted small', text: ' since day 1' })))) : null,
            posts.length ? h('div', null, h('h3', { text: 'Recent FaceBiz posts', style: { margin: '6px 0' } }), posts.map(x => h('div', { class: 'news-i', text: L().ago(x.t) + ': ' + x.text }))) : null,
            h('div', { class: 'key' }, ui.pic('padlock', 22), h('span', { text: 'This is only what the public knows. Real intentions show in how people act when money is on the table.' })));
        },
        person: p => {
          const c = BW.CROWD[p.id], w = BW.dm ? BW.dm.crowdWorth(p.id) : 0, posts = Wd().feed.filter(x => x.who === 'crowd:' + p.id).slice(0, 4), id = 'x' + p.id;
          return h('div', { class: 'col' },
            h('div', { class: 'row wrap', style: { gap: '18px' } }, BW.avatar(c.name, 120),
              h('div', { class: 'grow' }, h('div', { class: 'lbl', text: 'Public profile' }), h('h1', { class: 'wtitle', text: c.name }), h('div', { class: 'goldt', style: { fontWeight: 700 }, text: c.role }),
                h('div', { class: 'row wrap', style: { marginTop: '8px' } }, ui.btn('Message', () => ui.go('feed', { tab: 'msg', to: id }), 'sm primary')))),
            h('div', { class: 'kpis' }, ui.kpi('Net worth (estimate)', roughUsd(w)), ui.kpi('Works as', c.role), ui.kpi('On FaceBiz', 'Yes')),
            h('div', { class: 'wsec b' }, h('h3', { text: 'About' }), h('p', { class: 'prose', text: c.name + ' works as a ' + c.role.toLowerCase() + ' and posts on FaceBiz. Public profiles show only what a person chooses to share. How someone behaves in a deal is something you learn by dealing with them.' })),
            posts.length ? h('div', null, h('h3', { text: 'Recent FaceBiz posts', style: { margin: '6px 0' } }), posts.map(x => h('div', { class: 'news-i', text: L().ago(x.t) + ': ' + x.text }))) : null,
            h('div', { class: 'key' }, ui.pic('padlock', 22), h('span', { text: 'Net worth figures are estimates. Anyone can write to anyone, but people much smaller than you may not answer.' })));
        },
        site: p => {
          const c = L().get(p.id), o = Wd().co[c.tk];
          return h('div', { class: 'site' }, h('div', { class: 'site-nav' }, h('b', { text: c.name }), h('div', null, ['Products', 'About', 'Careers', 'Investors'].map(x => h('span', { text: x })))),
            h('div', { class: 'site-hero1 pic', style: { backgroundImage: 'linear-gradient(135deg,rgba(16,24,48,.82),rgba(30,50,100,.55)),url(assets/img/' + BW.scenes.pick(c.tk) + '.webp)' } }, h('h2', { text: c.goal }), h('p', { text: c.sector + '. Headquartered in ' + c.city + '.' })),
            h('div', { class: 'grid3', style: { padding: '0 22px 18px' } }, h('div', { class: 'think col' }, h('b', { text: 'Our story' }), h('div', { text: c.story })),
              h('div', { class: 'think col' }, h('b', { text: 'Investors' }), h('div', { text: c.tk + ' ' + F.usd2(o.p) + ' (' + F.spct(o.p / o.open - 1, 2) + ' today)' })),
              h('div', { class: 'think col' }, h('b', { text: 'Careers' }), h('div', { text: 'We hire people who want to win. Apply today.' }))), BW.sitetext.company(c, o));
        },
        market: () => {
          const rows = L().all().map(c => ({ c: c, o: Wd().co[c.tk] })).sort((a, b) => (b.o.p / b.o.open) - (a.o.p / a.o.open));
          return h('div', { class: 'col' }, h('h1', { class: 'wtitle', text: 'Market today' }), h('div', { class: 'row' }, h('span', { class: 'big', text: 'BW Index ' + L().index().toFixed(1) }), h('span', { class: 'pill ' + (L().open() ? 'g' : ''), text: L().open() ? 'Open' : 'Closed' })),
            h('div', { class: 'grid2' }, h('div', { class: 'card' }, h('h3', { text: 'Top gainers' }), rows.slice(0, 5).map(coRow)), h('div', { class: 'card' }, h('h3', { text: 'Top losers' }), rows.slice(-5).reverse().map(coRow))),
            h('div', { class: 'card' }, h('h3', { text: 'Latest market news' }), h('div', { class: 'news' }, Wd().news.slice(0, 8).map(n => h('div', { class: 'news-i ' + n.k, text: L().ago(n.t) + ': ' + n.text })))));
        },
        rich: () => {
          const list = Object.keys(BW.CHARS).filter(k => BW.CHARS[k].worth).map(k => [k, L().worth(k)]).sort((a, b) => b[1] - a[1]);
          return h('div', { class: 'col' }, h('h1', { class: 'wtitle', text: 'Richest people in America' }), h('p', { class: 'muted small', text: 'Estimates from public information. Debt is often hidden.' }),
            list.map((x, i) => h('div', { class: 'res row', onclick: () => go({ type: 'char', id: x[0] }) }, h('b', { text: '#' + (i + 1), style: { width: '34px' } }), BW.avatar(BW.CHARS[x[0]].name, 44), h('div', { class: 'grow' }, h('b', { text: BW.CHARS[x[0]].name }), h('div', { class: 'muted small', text: BW.CHARS[x[0]].title })), h('b', { class: 'goldt', text: roughUsd(x[1]) }))));
        },
        news: () => h('div', { class: 'col' }, h('h1', { class: 'wtitle', text: 'Business news' }), Wd().news.length ? h('div', { class: 'news', style: { maxHeight: 'none' } }, Wd().news.map(n => h('div', { class: 'news-i ' + n.k, onclick: n.tk ? () => go({ type: 'co', id: n.tk }) : null }, h('small', { class: 'muted', text: L().when(n.t) + '  ' }), n.text))) : h('p', { class: 'muted', text: 'Quiet so far. The world clock is running: news will come.' }))
      };
      const URL = { search: p => 'boogle.com/search?q=' + p.q, co: p => 'boogle.com/finance/' + p.id, char: p => 'boogle.com/people/' + p.id, person: p => 'boogle.com/people/' + BW.CROWD[p.id].name.toLowerCase().replace(/\s+/g, '-'), site: p => 'www.' + L().get(p.id).site, market: () => 'boogle.com/finance', rich: () => 'boogle.com/rich-list', news: () => 'boogle.com/news', companies: () => 'boogle.com/game-companies', real: () => 'boogle.com/real-companies' };
      /* game companies list, real companies list, news cards, source banners */
      PAGES.companies = () => {
        const rows = L().all().map(c => ({ c: c, o: Wd().co[c.tk] }));
        return h('div', { class: 'col' }, banner(false), h('h1', { class: 'wtitle', text: 'Game companies' }), h('p', { class: 'muted small', text: rows.length + ' fictional companies in the Business World market.' }),
          h('div', { class: 'grid2' }, rows.map(r => h('div', { class: 'card res', onclick: () => go({ type: 'co', id: r.c.tk }) }, h('div', { class: 'row between' }, h('span', null, h('b', { class: 'tkr', text: r.c.tk }), ' ', h('b', { text: r.c.name })), chg(r.o.p / r.o.open - 1)), h('div', { class: 'muted small', text: r.c.sector + ' / ' + r.c.city })))));
      };
      PAGES.real = () => {
        const real = (BW.CASES || []).map(c => ({ t: c.brand + ': ' + c.campaign, d: 'Marketing case study', go: () => ui.go('wiki', { type: 'kcase', id: c.id }) }))
          .concat(Object.keys(BW.STORIES).map(id => ({ t: BW.STORIES[id].t, d: 'Case study: ' + BW.STORIES[id].tag, go: () => ui.go('wiki', { type: 'story', id: id }) })))
          .concat((BW.GUIDES || []).map(g => ({ t: g.t, d: 'Deep guide', go: () => ui.go('wiki', { type: 'guide', id: g.id }) })));
        return h('div', { class: 'col' }, banner(true), h('h1', { class: 'wtitle', text: 'Real companies' }), h('p', { class: 'muted small', text: real.length + ' real-world cases in WikiBiz. Open one to read it.' }),
          real.map(x => h('div', { class: 'res', onclick: x.go }, srcTag('Case study'), ' ', h('b', { text: x.t }), h('div', { class: 'muted small', text: x.d }))));
      };
      const imgOf = n => BW.scenes && BW.scenes.pick ? BW.scenes.pick(n.tk || (n.k === 'r' ? 'bad' : 'news') + n.t) : 'business_life';
      const KIND_N = { g: ['Good news', 'growth_chart', 'g'], r: ['Warning', 'justice_scales', 'r'], y: ['Update', 'megaphone', 'y'] };
      const split = n => { const m = /^([^:]{3,28}):\s+(.*)$/.exec(n.text), who = m && Object.keys(BW.CHARS).find(k => BW.CHARS[k].name === m[1]); const body = who ? m[2] : n.text, cut = body.search(/[.!?]\s/); return { who: who, head: cut > 20 && cut < 130 ? body.slice(0, cut + 1) : body, rest: cut > 20 && cut < 130 ? body.slice(cut + 2) : '' }; };
      const newsCard = (n, big) => {
        const k = KIND_N[n.k] || KIND_N.y, sp = split(n), co = n.tk ? L().get(n.tk) : null;
        return h('article', { class: 'ncard' + (big ? ' big' : '') + ' nk-' + (n.k || 'y'), onclick: n.tk ? () => go({ type: 'co', id: n.tk }) : null },
          h('div', { class: 'ncard-img', style: { backgroundImage: 'linear-gradient(180deg,rgba(10,16,32,.05),rgba(10,16,32,.55)),url(' + BW.news2.src(n) + ')' } }, h('span', { class: 'ncard-k' }, ui.pic(k[1], 18), k[0]), n.breaking ? h('span', { class: 'ncard-brk', text: 'BREAKING' }) : null),
          h('div', { class: 'ncard-b' }, h('div', { class: 'ncard-src' }, ui.pic('megaphone', 16), h('b', { text: n.src || 'BW Business Daily' }), h('span', { class: 'muted', text: ' . ' + L().ago(n.t) })),
            h('h3', { text: n.title || sp.head }), (n.body || sp.rest) ? h('p', { class: 'prose', text: n.body || sp.rest }) : null, BW.cityx ? BW.cityx.locBar(n) : null,
            h('div', { class: 'row wrap' }, sp.who ? [BW.avatar(BW.CHARS[sp.who].name, 30), h('span', { class: 'small', text: BW.CHARS[sp.who].name })] : null, co ? h('span', { class: 'chip' }, h('b', { class: 'tkr', text: co.tk }), co.name) : null)));
      };
      const newsRow = n => { const sp = split(n), k = KIND_N[n.k] || KIND_N.y; return h('div', { class: 'nrow nk-' + (n.k || 'y'), onclick: n.tk ? () => go({ type: 'co', id: n.tk }) : null }, h('div', { class: 'nrow-img', style: { backgroundImage: 'url(' + BW.news2.src(n) + ')' } }), h('div', { class: 'grow' }, h('div', { class: 'small muted' }, ui.pic(k[1], 14), ' ' + k[0] + ' . ' + L().ago(n.t)), h('b', { text: n.title || sp.head }))); };
      PAGES.news = () => { const wrap = h('div', { class: 'col' }), body = h('div'), draw = () => { body.textContent = ''; BW.put(body, newsPage()); }; let w2; const re = () => { if (w2) w2.redraw(); else draw(); }; BW.put(wrap, h('div', { class: 'row end' }, ui.btn('Refresh', re, 'sm')), body); draw(); w2 = BW.news2.watch(wrap, draw); return wrap; };
      const newsPage = () => { const list = Wd().news; return h('div', { class: 'col' }, h('div', { class: 'row' }, ui.pic('megaphone', 40), h('div', null, h('h1', { class: 'wtitle', text: 'Business news' }), h('div', { class: 'muted small', text: 'BW Business Daily. Game world news. Not everything is as it seems.' }))),
        list.length ? h('div', { class: 'ngrid' }, list.slice(0, 1).map(n => newsCard(n, true)), list.slice(1).map(n => newsCard(n))) : h('p', { class: 'muted', text: 'Quiet so far. The world clock is running: news will come.' })); };
      ['co', 'char', 'person'].forEach(k => { const orig = PAGES[k]; if (!orig) return; PAGES[k] = p => { const el = orig(p); el.insertBefore(banner(false), el.firstChild); if (k === 'co') { const cc0 = L().get(p.id); if (cc0) el.insertBefore(BW.news2.banner(cc0.tk, BW.news2.sectorCat(cc0.sector)), el.children[1] || null); const mc = BW.marketx && BW.marketx.coCard(p.id); if (mc) el.insertBefore(mc, el.children[2] || null); }  if (k === 'co') { const c = L().get(p.id), box = el.querySelector('.news'); if (box) { const rows = Wd().news.filter(n => n.tk === c.tk).slice(0, 6); box.replaceWith(h('div', { class: 'nlist' }, rows.map(newsRow))); } } return el; }; });
      { const om = PAGES.market; PAGES.market = p => { const el = om(p), box = Array.from(el.querySelectorAll('.news')).pop(); if (box) box.replaceWith(h('div', { class: 'nlist' }, Wd().news.slice(0, 8).map(newsRow))); return el; }; }
      { const oh = PAGES.home; PAGES.home = p => { const el = oh(p); { const dk = Math.floor(Wd().h / 24); el.appendChild(h('div', { class: 'bg-ads' }, [0, 1].map(i => BW.ads.card(BW.ads.make('hm' + dk + i), go)))); } el.appendChild(h('div', { class: 'row wrap', style: { justifyContent: 'center', marginTop: '10px' } }, h('span', { class: 'src-tag game', text: 'GAME' }), h('span', { class: 'small muted', text: 'fictional world of Business World' }), h('span', { class: 'src-tag real', text: 'REAL' }), h('span', { class: 'small muted', text: 'real businesses, books and history' }))); return el; }; }
      if (BW.econUI) BW.econUI.pages(PAGES, URL, go);
      if (BW.powerUI) BW.powerUI.pages(PAGES, URL, go, { banner: banner, link: link });
      if (BW.cityx) BW.cityx.pages(PAGES, URL, go, { banner: banner });
      function draw() {
        body.textContent = ''; body.scrollTop = 0;
        url.textContent = URL[pg.type] ? URL[pg.type](pg) : 'boogle.com';
        BW.put(body, (PAGES[pg.type] || PAGES.home)(pg));
      }
      const offQ = L().onq(() => { if (coLive) coLive(); });
      BW.put(root, h('div', { class: 'browser bg' }, h('div', { class: 'browser-bar' }, h('i'), h('i'), h('i'), back, h('button', { class: 'xbtn', type: 'button', title: 'Home', onclick: () => go({ type: 'home' }) }, ui.pic('golden_key', 18)), url), body));
      draw();
      return offQ;
    }
  };

  /* ---------- FaceBiz: the live social feed ---------- */
  const KIND = { lesson: ['Lesson', 'b'], tip: ['Numbers tip', 'b'], up: ['Good news', 'g'], down: ['Bad news', 'r'], news: ['News', 'y'], launch: ['New business', 'y'], biz: ['Business', ''], life: ['', ''] };
  views.feed = {
    title: 'FaceBiz',
    render(root) {
      const d = S(); let filt = 'all';
      const list = h('div', { class: 'col' }), bar = h('div', { class: 'row wrap' }), fresh = h('button', { class: 'btn sm primary hide', type: 'button', onclick: () => draw() });
      const FL = [['all', 'Everything'], ['lead', 'Business leaders'], ['co', 'Companies'], ['gov', 'Officials and law'], ['uday', 'Uday and Mia'], ['people', 'People'], ['news', 'News']];
      const ok = p => filt === 'all' || (filt === 'lead' && BW.CHARS[p.who] && p.who !== 'uday' && p.who !== 'mia') || (filt === 'uday' && (p.who === 'uday' || p.who === 'mia')) || (filt === 'people' && (/^(crowd|side):/.test(String(p.who)) || p.who === 'me')) || (filt === 'co' && /^co:/.test(String(p.who))) || (filt === 'gov' && /^pw:(police|lawyer|judge|politician|president)/.test(String(p.who))) || (filt === 'news' && (p.who === 'news' || p.kind === 'news' || /^pw:(gnn|metro24|apex|reporter)/.test(String(p.who))));
      function card(p) {
        if (p.kind === 'share') return BW.social.shareCard(p, who(p.who));
        const w = who(p.who), key = 'f' + p.id, K = KIND[p.kind] || KIND.biz;
        const cos = BW.CHARS[p.who] ? L().all().filter(x => x.owner === p.who) : [];
        const base = BW.likes(p), cnt = h('span', { class: 'like-n', text: BW.ads.compact(base + (d.likes[key] ? 1 : 0)) });
        const like = h('button', { class: 'like' + (d.likes[key] ? ' on' : ''), type: 'button', onclick: () => { d.likes[key] = d.likes[key] ? 0 : 1; BW.save.commit(); like.classList.toggle('on', !!d.likes[key]); cnt.textContent = BW.ads.compact(base + (d.likes[key] ? 1 : 0)); BW.sfx('tick'); } }, ui.icon('heart', 16), 'Like ', cnt);
        const mood = p.kind === 'down' ? 'tension' : p.kind === 'up' ? 'happy' : p.kind === 'lesson' ? 'ambitious' : null;
        const prof = w.id && BW.CHARS[w.id] && BW.CHARS[w.id].public;
        return h('div', { class: 'card post' + (p.who === 'uday' ? ' uday-post' : '') },
          h('div', { class: 'post-h' }, w.ava(46, mood), h('div', { class: 'grow' }, prof ? h('a', { class: 'bg-link', text: w.name, onclick: () => ui.go('bugle', { type: 'char', id: w.id }) }) : w.go ? h('a', { class: 'bg-link', style: { fontWeight: 700 }, text: w.name, onclick: () => ui.go('bugle', w.go) }) : h('b', { text: w.name }), h('div', { class: 'muted small', text: w.role + ' . ' + L().ago(p.t) })),
            p.tag ? h('span', { class: 'pill ' + (p.tagc || ''), text: p.tag }) : K[0] ? h('span', { class: 'pill ' + K[1], text: K[0] }) : null),
          p.title ? h('div', { class: 'post-title', text: p.title }) : null,
          h('div', { class: 'prose' + (p.big ? ' post-big' : ''), text: p.text }),
          p.img ? h('img', { class: 'post-img', src: BW.news2.src({ img: p.img }), alt: '', loading: 'lazy', decoding: 'async' }) : null,
          BW.cityx ? BW.cityx.locBar(p) : null,
          p.kb ? h('div', { style: { marginTop: '8px' } }, ui.btn('Read: ' + BW.KB.refTitle(p.kb), () => ui.go('wiki', BW.KB.nav(p.kb)), 'sm', 'book')) : null,
          cos.length ? h('div', { class: 'row wrap', style: { marginTop: '8px' } }, cos.map(x => { const o = Wd().co[x.tk]; return h('span', { class: 'chip', style: { cursor: 'pointer' }, onclick: () => ui.go('bugle', { type: 'co', id: x.tk }) }, h('b', { class: 'tkr', text: x.tk }), F.usd2(o.p), chg(o.p / o.open - 1)); })) : null,
          BW.social.bar(p, like));
      }
      function draw() {
        bar.textContent = ''; BW.put(bar, ui.btn('Refresh', () => draw(), 'sm primary'), FL.map(f => h('button', { class: 'seg-b' + (filt === f[0] ? ' on' : ''), type: 'button', text: f[1], onclick: () => { filt = f[0]; draw(); } })));
        list.textContent = ''; fresh.classList.add('hide');
        const posts = Wd().feed.filter(ok);
        BW.put(list, posts.length ? posts.map(p => p.id % 5 === 2 ? [card(p), BW.ads.card(BW.ads.make('f' + p.id), pg => ui.go('bugle', pg))] : card(p)) : h('p', { class: 'muted', text: 'Nothing here yet.' }));
        const n = game.gateCount(), old = BW.FEED.filter(p => p.lv <= n && (filt === 'all' || filt === 'people'));
        if (old.length) BW.put(list, h('div', { class: 'lbl', text: 'Earlier posts' }), old.reverse().map(p => h('div', { class: 'card post' }, h('div', { class: 'post-h' }, BW.avatar(p.who, 46), h('div', null, h('b', { text: p.who }), h('div', { class: 'muted small', text: p.role }))), h('div', { class: 'prose', text: p.text }))));
        L().seen();
      }
      BW.put(root, h('div', { class: 'feed' }, h('div', { class: 'card row' }, ui.pic('megaphone', 40), h('div', { class: 'grow' }, h('b', { text: 'What the business world is saying' }), h('div', { class: 'muted small', text: 'Live. New posts arrive as the world clock runs. Not everyone tells the truth.' }))), bar, fresh, list));
      draw();
      return L().on(() => { const n = Wd().unread; if (n) { fresh.textContent = n + ' new post' + (n > 1 ? 's' : '') + '. Show'; fresh.classList.remove('hide'); } });
    }
  };

  /* ---------- Stock market (watch only until the Stock Market levels) ---------- */
  views.market = {
    title: 'Stock Market (live)',
    render(root) {
      const wrap = h('div', { class: 'col', style: { maxWidth: '1060px', margin: '0 auto' } });
      function idxDays() { const co = Wd().co, days = co.FPET.d.length, out = []; for (let i = 0; i < days; i++) { let s = 0, n = 0; for (const tk in co) { if (tk === 'ZNTX' || co[tk].d[i] == null) continue; s += co[tk].d[i] / co[tk].p0; n++; } out.push(1000 * s / n); } out.push(L().index()); return out; }
      const cells = {};
      function tape() {
        const items = L().all().map(c => { const o = Wd().co[c.tk], x = L().q(c.tk) / o.open - 1; return h('span', { class: 'tk-i' }, h('b', { text: c.tk }), ' ' + F.usd2(L().q(c.tk)) + ' ', h('i', { class: x >= 0 ? 'up' : 'down', text: (x >= 0 ? '+' : '') + (x * 100).toFixed(2) + '%' })); });
        return h('div', { class: 'tape' }, h('div', { class: 'tape-in' }, items, items.map(n => n.cloneNode(true))));
      }
      function draw() {
        wrap.textContent = '';
        const idxD = idxDays();
        BW.put(wrap, tape(),
          h('div', { class: 'card row wrap' }, ui.pic('stats_growth', 46), h('div', { class: 'grow' }, h('div', { class: 'lbl', text: 'BW Index' }), h('div', { class: 'big', style: { fontSize: '28px' }, text: L().index().toFixed(1) })),
            h('span', { class: 'pill ' + (L().open() ? 'g' : ''), text: L().open() ? 'Market open (9:00 to 16:00, Mon to Fri)' : 'Market closed. Prices still drift on after-hours news.' })),
          idxD.length > 2 ? h('div', { class: 'card' }, ui.chart([{ data: idxD, color: '#2f7fe0', fill: 'rgba(47,127,224,.15)' }], { fmt: v => v.toFixed(0) })) : null,
          h('div', { class: 'card', style: { overflowX: 'auto' } }, h('table', { class: 'tbl' }, h('tr', null, ['Company', 'Owner', '48h', 'Price', 'Today', 'Since day 1'].map(x => h('th', { text: x }))),
            L().all().map(c => { const o = Wd().co[c.tk], own = c.owner ? BW.CHARS[c.owner] : null;
              return h('tr', { class: 'click', onclick: () => ui.go('bugle', { type: 'co', id: c.tk }) }, h('td', null, h('b', { class: 'tkr', text: c.tk }), ' ' + c.name),
                h('td', null, own ? h('span', { class: 'row', style: { justifyContent: 'flex-end', gap: '6px' } }, BW.avatar(own.name, 24), own.name) : h('span', { class: 'muted', text: 'Public' })),
                h('td', null, cells[c.tk + 's'] = spark(L().ticks(c.tk).length > 5 ? L().ticks(c.tk) : o.hr, 90, 26)), cells[c.tk + 'p'] = h('td', { class: 'live-p', text: F.usd2(L().q(c.tk)) }), cells[c.tk + 'c'] = h('td', null, chg(L().q(c.tk) / o.open - 1)), h('td', null, chg(o.p / o.p0 - 1))); }))),
          h('p', { class: 'muted small', text: 'You can watch every listed company from day one. Trading opens in the Stock Market levels (14 to 16). Prices move every game hour (' + BW.CONFIG.onlineRate + ' game hours pass each real minute).' }));
      }
      BW.put(root, wrap); draw();
      const live1 = () => L().all().forEach(c => {
        const p = cells[c.tk + 'p']; if (!p) return;
        const v = L().q(c.tk), dir = L().qdir(c.tk), o = Wd().co[c.tk];
        p.textContent = F.usd2(v); p.classList.remove('fl-up', 'fl-dn'); void p.offsetWidth; if (dir) p.classList.add(dir > 0 ? 'fl-up' : 'fl-dn');
        cells[c.tk + 'c'].textContent = ''; BW.put(cells[c.tk + 'c'], chg(v / o.open - 1));
        const sp = spark(L().ticks(c.tk), 90, 26); cells[c.tk + 's'].replaceWith(sp); cells[c.tk + 's'] = sp;
      });
      const offA = L().on(draw), offB = L().onq(live1);
      return () => { offA(); offB(); };
    }
  };

  /* ---------- Progress ---------- */
  views.progress = {
    title: 'Progress',
    render(root) {
      const d = S(), p = d.progress, done = game.passedCount(), all = done === BW.LEVELS.length;
      BW.put(root, h('div', { class: 'col', style: { maxWidth: '860px', margin: '0 auto' } },
        all ? h('div', { class: 'cert' }, uday.face('celebrate', 100), h('div', { class: 'lbl', text: 'Certificate of completion' }), h('h1', { text: d.name }),
          h('p', { class: 'prose', text: 'has completed all ' + BW.LEVELS.length + ' levels of Business World: Online Store, Agency, Factory, Real Estate and the Stock Market.' }),
          h('div', { class: 'stars', style: { margin: '12px 0' } }, [1, 2, 3].map(() => h('span', { class: 'on' }, ui.icon('star', 30)))),
          h('p', { class: 'muted', text: game.stars() + ' of 30 stars. Created by ' + C.studio + '.' })) : null,
        h('div', { class: 'kpis' }, ui.kpi('Levels passed', done + ' / ' + BW.LEVELS.length), ui.kpi('Stars', game.stars() + ' / ' + BW.LEVELS.length * 3), ui.kpi('Decisions faced', String(d.stats.events)),
          ui.kpi('Best calls', String(d.stats.good)), ui.kpi('Businesses failed', String(d.stats.fails)), ui.kpi('Bankruptcies', String(d.stats.bankrupt || 0))),
        h('div', { class: 'card' }, BW.LEVELS.map(L => {
          const st = game.status(L.id), ps = p.passed[L.id], T = game.TRACK[L.track];
          return h('div', { class: 'lvrow' }, h('div', { class: 'lvn ' + st, text: L.id }),
            h('div', null, h('b', { text: L.title }), h('div', { class: 'muted small', text: T.name + ' / ' + BW.CITIES[L.city].name + (p.attempts[L.id] ? ' / failed attempts: ' + p.attempts[L.id] : '') })),
            ps ? h('div', { class: 'stars' }, [1, 2, 3].map(i => h('span', { class: i <= ps.stars ? 'on' : '' }, ui.icon('star', 18)))) : h('span', { class: 'pill ' + ST[st][1], text: ST[st][0] }));
        }))));
    }
  };

  /* ---------- Settings + credits ---------- */
  views.settings = {
    title: 'Settings',
    render(root) {
      const d = S();
      const name = h('input', { class: 'input', type: 'text', maxlength: 24, value: d.name, style: { maxWidth: '280px' } });
      BW.put(root, h('div', { class: 'col', style: { maxWidth: '640px', margin: '0 auto' } },
        h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Player' })),
          h('div', { class: 'row' }, name, ui.btn('Save name', () => { const v = name.value.trim(); if (v) { d.name = v; BW.save.commit(); ui.refreshTop(); ui.toast('Name saved', 'good'); } }, 'sm')),
          h('div', { class: 'row between' }, h('span', { text: 'Sound effects' }), ui.seg([{ v: true, l: 'On' }, { v: false, l: 'Off' }], d.settings.sound, v => { d.settings.sound = v; BW.save.commit(); ui.go('settings'); }))),
        h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Saving' })),
          h('p', { class: 'muted', text: 'The game saves by itself after every turn and every decision, on this computer only. Nothing is sent anywhere: Business World works fully offline.' }),
          h('div', { class: 'row end' }, ui.btn('Erase all progress', async () => {
            if (await ui.confirm('This deletes your whole career, including unlocked levels. It cannot be undone.', 'Erase everything', true)) { BW.save.wipe(); BW.title(); }
          }, 'danger sm'))),
        h('div', { class: 'card col credit' }, h('div', { class: 'card-h' }, h('h3', { text: 'Credits' })),
          h('div', { class: 'row' }, ui.logo('logo-mark', 38), h('div', null, h('b', { text: 'Business World' }), h('div', { class: 'muted small', text: 'Version ' + C.version }))),
          h('p', { class: 'prose' }, 'Created by ', h('b', { text: C.studio }), '.'),
          h('div', null, ui.links()),
          h('p', { class: 'muted small', text: 'The companies and characters in this game are fictional. Case studies in WikiBiz describe real, publicly reported events in our own words and are for education only. This game teaches business principles. It is not financial advice.' }))));
    }
  };
})(window.BW);
