/* Business World - intro scenes, black fades, menu scene, per-tab background images */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, C = BW.CONFIG, url = n => 'assets/img/' + n + '.webp';
  const sc = BW.scenes = {};

  const TEXT = {
    about: [
      'Business World is a game about building real business skill from zero. You start with no money and no experience, and every decision you make teaches something you can use outside the game.',
      'The idea is simple. Most people learn business only after they have already lost money. Here you make the mistakes first, see what caused them, and try again for free. Each level teaches one idea, lets you run a business with it, and then tests whether you truly understood. When you fail, you meet a real founder who failed in a similar way and learn how they came back.',
      'The game is made for anyone who wants to understand how money, markets, customers and risk work: students, first-time founders, side hustlers and curious people who have never opened a company. No finance background is needed.',
      'Business World was created by Bunnys Framelab. Play at your own pace, read what each lesson teaches, and treat every failure as a lesson that costs nothing. You can find more from the studio on the website below.'
    ],
    play: [
      'Your mentor Uday guides you. In each level he teaches one lesson, once, so read it carefully. Then you run a live business simulation with that lesson: set prices, buy stock, hire people, spend on ads, borrow from banks and watch the results. When you reach the goal you take a short exam of six questions, and you need at least 80 percent to pass.',
      'Passing unlocks the next level and starts a waiting period measured in game days. The world clock keeps running while the game is open, and a day also passes each time you come back, so return regularly. Reading topics in WikiBiz shortens the wait.',
      'Open the World Map to choose a city and a level. The Dashboard shows your money, banks and progress. Banks give loans and savings, and taxes are real, so plan for them. If you go bankrupt you keep your unlocked levels and experience.',
      'There are 16 levels across online stores, agencies, factories, real estate and stocks. Reach 300 billion dollars in net worth and you can ask Rocket Faller for the final deal.'
    ],
    disc: [
      'Business World is a game made to give you a virtual taste of business life. It exists for learning purposes only.',
      'Everything inside the game is imagined: the levels, companies, people, prices, banks, markets, taxes, events and all game data and documents are fictional simulations. They have no connection to any real person, company or financial product. The only exception is the WikiBiz library, where the facts, case studies and summaries are taken from publicly available sources and books.',
      'You are welcome to use what you learn here as a starting point for real business. But the game does not promise that you will become a professional businessperson, earn money or succeed in real life, and the studio takes no responsibility for any decision, loss or outcome that follows from playing. Real business carries real risk, and nothing in this game is financial, legal or tax advice.'
    ],
    story: [
      'You arrive in Boise with nothing but a name and a mentor. Uday has built businesses, lost one, and learned more from the loss than from any win.',
      'The story runs in four acts. Act 1, Survive: your first store, and a seller named Dex Marlow who copies and cheats. Act 2, Build: people, contracts, factories, and an investor named Vince Harlan with a long contract. Act 3, Rise: property, and a developer named Gordon Vale who hides the truth. Act 4, Empire: the stock market, and a star trader named Selene Voss.',
      'Behind them all stands Rocket Faller, the richest man in the game. He is greedy, a hard bargainer, and he keeps his word. Reach 300 billion dollars and you can face him in a deal that runs over six rounds.',
      'Every level also brings a problem real founders meet: a late payer, a defect, a rate shock, a hot tip. They can happen to anyone, so you learn them here before life teaches them the hard way.',
      'Nothing is fixed. In every new game, each person may be honest or a betrayer, and nobody tells you which. The signs you see are always true, but some details mean nothing. If you know the lessons, you can read them and win steadily. If you act on a guess, the result is a gamble.'
    ]
  };
  const INFO = { story: ['Game Story', 'story'], about: ['About', 'about'], help: ['Help', 'play'], disclaimer: ['Disclaimer', 'disc'] };
  const discBox = () => h('div', { class: 'sc-disc' }, h('div', { class: 'sc-disc-h' }, ui.pic('app_icon_caution_triangle_eraser', 22), h('b', { text: 'DISCLAIMER' })), paras(TEXT.disc));

  /* two stacked layers so one image cross-fades into the next */
  function stack(cls) {
    const L = [h('div', { class: cls }), h('div', { class: cls })]; let on = 1, cur = '';
    return { els: L, set(src) {
      if (src === cur) return; cur = src;
      const n = on ^ 1; L[n].style.backgroundImage = src ? 'url(' + src + ')' : 'none';
      L[n].classList.add('on'); L[on].classList.remove('on'); on = n;
    } };
  }

  /* ---------- black fade ---------- */
  const veil = h('div', { class: 'veil on' }), FADE = 700;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  sc.reveal = async () => { await frame(); veil.classList.remove('on'); await wait(FADE); };
  sc.fade = async fn => { veil.classList.add('on'); await wait(FADE); fn(); await sc.reveal(); };

  /* ---------- scene shell ---------- */
  const bgs = stack('sc-bg'), body = h('div', { class: 'sc-body' });
  let built = false;
  function build() {
    const el = ui.titleEl; el.classList.add('scene');
    if (!built) { built = true; BW.put(el, bgs.els, h('div', { class: 'sc-shade' }), body); el.parentNode.appendChild(veil); }
    ui.show('title');
  }
  async function swap(node, cls) {
    body.classList.add('out'); await wait(220);
    body.textContent = ''; body.className = 'sc-body out ' + (cls || ''); BW.put(body, node);
    await frame(); body.classList.remove('out');
  }
  const brand = size => h('div', { class: 'sc-brand' }, ui.logo('sc-logo', size), h('h1', { html: 'BUSINESS <span>WORLD</span>' }));
  const paras = a => a.map(t => h('p', { text: t }));
  const site = () => { const a = ui.links(); return a.length ? h('p', { class: 'sc-links' }, 'Website: ', a[0]) : null; };

  sc.info = function (key) {
    const i = INFO[key], T = TEXT[i[1]];
    ui.modal({ title: i[0], wide: true, body: key === 'disclaimer' ? discBox() : h('div', { class: 'prose' }, paras(T), key === 'about' ? site() : null), buttons: [{ label: 'Close', cls: 'primary' }] });
  };

  /* first launch: image, logo, title, Start the game, two text pages */
  sc.intro = async function (done) {
    build();
    bgs.set(url(Math.random() < .5 ? 'starting_image_01_v1' : 'starting_image_01_v2'));
    const NEXT = { about: 'play', play: 'disc' };
    const page = (k, last) => swap(h('div', { class: 'sc-card' }, k === 'disc' ? discBox() : paras(TEXT[k]), k === 'about' ? site() : null,
      h('div', { class: 'sc-act' }, ui.btn(k === 'disc' ? 'I understand, start' : 'Next', () => (k === 'disc' ? done() : page(NEXT[k])), 'primary lg'))), 'text');
    await swap(h('div', { class: 'sc-hero' }, brand(132), ui.btn('Start the game', () => page('about'), 'primary lg')), 'hero');
    await sc.reveal();
  };

  /* main menu: buttons on the right. top = [label, fn, cls] items shown first */
  sc.menu = function (top) {
    build();
    bgs.set(url('starting_image_2nd_scene'));
    body.textContent = ''; body.className = 'sc-body menu';
    const item = (label, fn, i) => h('button', { class: 'sc-item' + (i ? '' : ' first'), type: 'button', onclick: () => { BW.sfx('click'); fn(); } }, label);
    const all = top.map(t => [t[0], t[1]]).concat(Object.keys(INFO).map(k => [INFO[k][0], () => sc.info(k)]));
    BW.put(body, h('div', { class: 'sc-top' }, brand(84)),
      h('div', { class: 'sc-menu' }, all.map((t, i) => item(t[0], t[1], i))),
      h('div', { class: 'sc-foot' }, 'Created by ', h('b', { text: C.studio }), h('div', null, ui.links()), h('div', { text: 'V' + C.version })));
  };

  /* new game: a random in-game picture behind the form. Returns a function that restores the menu picture */
  sc.randomBg = function () {
    const all = flat();
    bgs.set(url(all[Math.floor(Math.random() * all.length)]));
    return () => bgs.set(url('starting_image_2nd_scene'));
  };

  /* ---------- in-game: one soft image per tab / level, blended behind the view ---------- */
  const hub = stack('bgimg');
  const LEVELS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14', '15', '16'].map(n => 'level_' + n);
  const TABS = { home: 'tab_home', bank: 'tab_bank', accounts: 'tab_bank', bugle: 'tab_boogle', wiki: 'tab_wiki', feed: ['tab_feed', 'tab_feed2', 'extra_2'], market: 'tab_market', company: 'tab_company', progress: 'tab_progress', faller: 'tab_faller', play: 'level_01', settings: ['tab_settings', 'tab_settings2'], map: 'extra_3' };
  const flat = () => [...new Set([].concat(...Object.values(TABS)).concat(LEVELS, ['extra_1', 'extra_4', 'extra_5', 'act_01', 'act_02', 'act_03', 'act_04']))];
  const one = k => Array.isArray(k) ? k[Math.floor(Math.random() * k.length)] : k;
  /* tab banner: title, one line about the tab, and its picture. Put your own art in assets/ui/hero_<tab>.webp and list the tab in CONFIG.heroImages. */
  const TAG = { home: 'Your money, your businesses, and what to do next.', play: 'Run the business you chose. Learn once, build, then prove it.', bank: 'Savings, loans and the cost of money.', market: 'Live prices for stocks, metals and bonds.', company: 'Your own company, partners and holdings.', bugle: 'Search companies, people, shops and the news.', wiki: 'Real cases and clear explanations to learn from.', feed: 'Posts from the business world, and your messages.', progress: 'Levels, stars and everything you have learned.', settings: 'Sound, saves and your career.', faller: 'The meeting you have been building toward.' };
  sc.hero = function (name, title) {
    const own = (C.heroImages || []).indexOf(name) >= 0, img = own ? 'assets/ui/hero_' + name + '.webp' : (() => { let k = one(TABS[name]); if (name === 'play') { const r = BW.save.d.run; if (r && LEVELS[r.level - 1]) k = LEVELS[r.level - 1]; } return k ? url(k) : ''; })();
    return h('div', { class: 'hero2' }, img ? h('div', { class: 'hero-img', style: { backgroundImage: 'url(' + img + ')' } }) : null, h('div', null, h('div', { class: 'kick', text: 'Business World' }), h('h1', { text: title }), TAG[name] ? h('p', { text: TAG[name] }) : null));
  };
  /* steady picture for a key (used by company websites) */
  sc.pick = k => { let x = 5; for (let i = 0; i < k.length; i++) x = (x * 31 + k.charCodeAt(i)) >>> 0; const all = flat(); return all[x % all.length]; };
  /* a light veil over the picture below the top banner: the banner shows the picture at full strength, the page below shows it soft (one picture, no repeat) */
  const bgVeil = h('div', { class: 'bgveil' });
  hub.els.push(bgVeil);
  const placeVeil = () => { const el = document.querySelector('.hero2'), top = el && el.isConnected ? Math.max(58, el.getBoundingClientRect().bottom) : 58; bgVeil.style.top = Math.min(top, window.innerHeight) + 'px'; };
  let vq = 0; document.addEventListener('scroll', () => { if (!vq) vq = requestAnimationFrame(() => { vq = 0; placeVeil(); }); }, { capture: true, passive: true }); window.addEventListener('resize', placeVeil);
  sc.hubBg = {
    els: hub.els,
    view(name) {
      let k = one(TABS[name]);
      if (name === 'play') { const r = BW.save.d.run; if (r && LEVELS[r.level - 1]) k = LEVELS[r.level - 1]; }
      hub.set(k ? url(k) : '');
      placeVeil(); setTimeout(placeVeil, 60); setTimeout(placeVeil, 400);
    }
  };
})(window.BW);
