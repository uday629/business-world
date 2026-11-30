/* Business World - FaceBiz people: profile details for everyone, one voice engine for all chats, and rotating side characters.
   - Every ordinary person (the 63 portraits) and every side character has a public profile with details.
   - There is ONE chat system. BW.people.voice(id, text) only changes HOW a person says it (style), so each person sounds different.
   - Side characters arrive on FaceBiz with new names and profiles all the time. They stay for 24 real hours. If you message one,
     the profile and the chat stay for 24 real hours after your last message, then the person leaves FaceBiz. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, S = () => BW.save.d;
  const P = BW.people = BW.people || {};
  const DAY = 24 * 3600 * 1000, MAX_ACTIVE = 14;
  const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a);
  const hashN = str => { let x = 2166136261; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
  const hp = (key, a) => a[Math.floor(hashN(key) * a.length) % a.length];

  const FIRST = 'Aiden,Alma,Amir,Anya,Arjun,Beth,Bilal,Camila,Carlos,Chen,Dana,Darius,Dena,Eli,Elise,Emeka,Esra,Farah,Felix,Gia,Gus,Hana,Hugo,Ida,Ines,Ivan,Jamila,Jorge,Kira,Kofi,Lara,Leila,Luca,Mara,Mateo,Maya,Nadia,Niko,Noor,Omar,Pia,Quinn,Rami,Rhea,Sade,Salma,Tariq,Tess,Uma,Vera,Wade,Xavi,Yara,Zane'.split(',');
  const LAST = 'Abbott,Adeyemi,Alvarez,Bauer,Bishop,Calloway,Chaudhry,Delgado,Donovan,Ellison,Fairbanks,Gallo,Haas,Ibrahim,Jansen,Kapoor,Larkin,Maddox,Navarro,Okonkwo,Pruitt,Quigley,Rahman,Sandoval,Thorne,Underhill,Vasquez,Whitlock,Yilmaz,Zielinski'.split(',');
  const ROLES = ['Bakery owner', 'Freelance designer', 'Mobile mechanic', 'Online seller', 'Coffee cart owner', 'Tutor', 'Print shop owner', 'Photographer', 'Tailor', 'Fitness coach', 'Tax preparer', 'Food truck owner', 'Wedding caterer', 'Bike repairer', 'Furniture maker', 'Pet groomer', 'Cleaning service owner', 'Small farm owner', 'Mortgage broker', 'Insurance agent', 'Real estate agent', 'Recruiter', 'Warehouse supervisor', 'Importer', 'Software contractor', 'Marketing freelancer', 'Barber', 'Florist', 'Landlord', 'Angel investor', 'Retired shop owner', 'Business student', 'Delivery rider', 'Accountant', 'Event planner', 'Craft brewer'];
  const CITIES = ['Boise', 'Chicago', 'Austin', 'Miami', 'Denver', 'Seattle', 'Atlanta', 'Phoenix', 'Portland', 'Detroit', 'Nashville', 'Tampa'];
  const HOBBY = ['long-distance running', 'cooking for friends', 'chess', 'fishing', 'gardening', 'old movies', 'cycling', 'volunteering', 'reading biographies', 'woodworking', 'football', 'travel planning', 'photography', 'board games'];
  const TOPICS = [[/owner|shop|cart|truck|bakery|caterer|brewer|barber|florist|groomer|print|tailor/i, ['pricing', 'rent and costs', 'hiring help', 'regular customers']], [/invest|landlord|broker|real estate|insurance|tax|account/i, ['risk', 'cash flow', 'contracts', 'markets']], [/student|tutor|intern|rider|freelance/i, ['first clients', 'saving money', 'learning fast', 'side income']], [/software|market|design|photo|recruit|event/i, ['finding clients', 'fair rates', 'late payments', 'portfolio work']]];
  const DEFAULT_TOPICS = ['small business life', 'prices', 'good service', 'staying afloat'];

  /* ---------- profile details (stable for the same person) ---------- */
  function info(name, role, extra) {
    const age = 24 + Math.floor(hashN(name + 'a') * 42), years = 1 + Math.floor(hashN(name + 'y') * Math.min(25, age - 22));
    const city = extra && extra.city || hp(name + 'c', CITIES), h1 = hp(name + 'h1', HOBBY), h2 = hp(name + 'h2', HOBBY.filter(x => x !== h1));
    const tp = (TOPICS.find(t => t[0].test(role)) || [0, DEFAULT_TOPICS])[1], topics = tp.slice().sort((a, b) => hashN(name + a) - hashN(name + b)).slice(0, 3);
    const first = name.split(' ')[0];
    return { age: age, years: years, city: city, hobbies: [h1, h2], topics: topics,
      bio: [first + ' works as a ' + role.toLowerCase() + ' in ' + city + ' and has been at it for about ' + years + (years === 1 ? ' year' : ' years') + '. ' + first + ' is ' + age + ' years old.',
        'Outside work, ' + first + ' enjoys ' + h1 + ' and ' + h2 + '. On FaceBiz ' + first + ' mostly writes about ' + topics.join(', ') + '.',
        'Public profiles only show what a person chooses to share. How someone behaves in a deal is something you learn by dealing with them.'] };
  }
  P.info = info;

  /* ---------- one voice engine: same content, different speaker ---------- */
  const STYLES = [
    { k: 'warm', f: t => 'Hi there! ' + t + ' Hope that helps :)' },
    { k: 'blunt', f: t => first(t) },
    { k: 'formal', f: t => 'Good day. ' + t.replace(/\bI'm\b/g, 'I am').replace(/\bdon't\b/g, 'do not').replace(/\bcan't\b/g, 'cannot') + ' Kind regards.' },
    { k: 'jokey', f: t => t + ' (no pressure, I only bite on Mondays)' },
    { k: 'nervous', f: t => 'Um, hi. ' + t + ' Sorry if that is a silly answer.' },
    { k: 'salesy', f: t => 'Great to hear from you! ' + t + ' Let me know and we can make it happen.' },
    { k: 'skeptic', f: t => 'Hmm. ' + t + ' Show me the numbers, though.' },
    { k: 'chatty', f: t => 'Oh, hello! By the way, ' + t.replace(/^(\w)/, (m, c) => c.toLowerCase()) + ' Anyway, you know how it is.' },
    { k: 'elder', f: t => 'Well now. ' + t + ' I have seen a few cycles, so take your time.' },
    { k: 'techie', f: t => 'Short version: ' + t + ' Happy to share the details in a doc.' }
  ];
  function first(t) { const m = /^(.+?[.!?])(\s|$)/.exec(t); return m ? m[1] : t; }
  P.voice = function (id, text) {
    const p = id[0] === 's' ? P.get(id) : null, key = p ? p.name : (/^x\d+$/.test(id) ? BW.CROWD[+id.slice(1)].name : null);
    if (!key || !text) return text;
    const st = STYLES[Math.floor(hashN(key + 'v') * STYLES.length)];
    return st.f(text);
  };

  /* ---------- side characters ---------- */
  const st = () => S().side || (S().side = { list: [], seq: 0, next: 0, post: 0 });
  P.list = () => st().list.filter(p => p.exp > Date.now());
  P.get = id => st().list.find(p => p.id === id && p.exp > Date.now());
  P.avatar = (p, size) => h('span', { class: 'ava', title: p ? p.name : 'Left FaceBiz', style: { width: size + 'px', height: size + 'px' } }, h('img', { src: p ? BW.faceImg(p.face) : BW.faceImg(0), alt: '', draggable: 'false', style: p ? null : { filter: 'grayscale(1)', opacity: .5 } }));
  P.touch = id => { const p = P.get(id); if (p) { p.exp = Math.max(p.exp, Date.now() + DAY); BW.save.commit(); } };
  P.left = p => { const ms = p.exp - Date.now(), hr = Math.max(0, Math.ceil(ms / 3600000)); return hr >= 2 ? hr + ' hours' : hr === 1 ? 'about an hour' : 'a few minutes'; };
  const INTRO = [
    p => 'Just joined FaceBiz. I am a ' + p.role.toLowerCase() + ' in ' + p.city + '. Happy to meet other owners.',
    p => 'New here! Anyone in ' + p.city + ' working as a ' + p.role.toLowerCase() + '? Would love to compare notes.',
    p => 'First post. I run my work as a ' + p.role.toLowerCase() + ' and I am looking for honest advice on prices.',
    p => 'Hello FaceBiz. ' + p.years + ' years as a ' + p.role.toLowerCase() + ' and still learning something new every week.',
    p => 'Opening up to new partners and customers in ' + p.city + '. Message me if you want to talk business.',
    p => 'Quick question for the group: how do you decide when to hire your first helper? I am a ' + p.role.toLowerCase() + '.'
  ];
  const CHATTER = ['A slow day. Good time to fix the small things I keep putting off.', 'Customers love a clear price list. Mine took ten minutes to write and saved hours of questions.', 'Reminder to myself: write every agreement down, even the small ones.', 'Learned today that one late payment can ruin a week. Invoice sooner.', 'Anyone else find that your best customers come from a recommendation?', 'Tried a new supplier this week. Small order first, just in case.', 'Busy morning. Coffee first, spreadsheets second.'];
  function spawn() {
    const s = st(), name = pick(FIRST) + ' ' + pick(LAST), role = pick(ROLES), face = Math.floor(Math.random() * BW.FACE_N), now = Date.now();
    const inf = info(name, role), band = /invest|landlord|broker|real estate|importer/i.test(role) ? [3e5, 6e6] : /owner|agent|insurance|accountant|tax|planner|contractor|recruiter|maker|farm/i.test(role) ? [3e4, 6e5] : [3e3, 7e4];
    const p = { id: 's' + (++s.seq), name: name, role: role, face: face, city: inf.city, worth: Math.round(band[0] * Math.pow(band[1] / band[0], Math.random())), born: now, exp: now + DAY };
    s.list.push(p);
    if (BW.live && BW.live.postRaw && BW.live.W()) BW.live.postRaw(0, { who: 'side:' + p.id, text: pick(INTRO)(Object.assign({ years: inf.years }, p)), kind: 'launch' });
    BW.save.commit(); return p;
  }
  P.spawn = spawn;
  function expire() {
    const s = st(), now = Date.now(), gone = s.list.filter(p => p.exp <= now);
    if (!gone.length) return;
    s.list = s.list.filter(p => p.exp > now);
    const d = S().dm;
    if (d) { gone.forEach(p => { delete d.th[p.id]; delete d.last[p.id]; }); d.q = (d.q || []).filter(q => !gone.some(p => p.id === q.id)); }
    BW.save.commit(); if (BW.dm && BW.dm.refresh) BW.dm.refresh();
  }
  P.tick = function () {
    if (!BW.live || !BW.live.W || !BW.live.W() || !S().name) return;
    expire();
    const s = st(), now = Date.now();
    if (!s.next) { s.next = now; for (let i = 0; i < 3; i++) spawn(); s.next = now + rnd(6, 12) * 60000; return; }
    if (now >= s.next && P.list().length < MAX_ACTIVE) { spawn(); s.next = now + rnd(6, 16) * 60000; }
    const act = P.list();
    if (act.length && now >= (s.post || 0)) { const p = pick(act); BW.live.postRaw && BW.live.postRaw(0, { who: 'side:' + p.id, text: pick(CHATTER), kind: 'life' }); s.post = now + rnd(2, 6) * 60000; BW.save.commit(); }
  };
  setInterval(P.tick, 30000);
  setTimeout(P.tick, 4000);

  /* ---------- profile pages (hooked into Boogle) ---------- */
  function profile(go, data) {
    const inf = info(data.name, data.role, { city: data.city }), side = data.side, posts = BW.live.W().feed.filter(x => x.who === data.who).slice(0, 4);
    const roughUsd = v => { const e = Math.pow(10, Math.floor(Math.log10(Math.max(1, v))) - 1), r = Math.round(v / e) * e; return 'about ' + (r >= 1e6 ? '$' + (r / 1e6).toFixed(1) + 'M' : r >= 1e3 ? '$' + (r / 1e3).toFixed(0) + 'K' : '$' + r); };
    return h('div', { class: 'col' },
      h('div', { class: 'src-banner game' }, ui.pic('office_building', 26), h('div', null, h('b', { text: 'GAME WORLD: fictional, made for Business World' }), h('div', { class: 'small', text: 'This person does not exist outside this game.' }))),
      h('div', { class: 'row wrap', style: { gap: '18px' } }, data.ava(120),
        h('div', { class: 'grow' }, h('div', { class: 'lbl', text: 'Public profile' }), h('h1', { class: 'wtitle', text: data.name }), h('div', { class: 'goldt', style: { fontWeight: 700 }, text: data.role }),
          h('div', { class: 'row wrap', style: { marginTop: '8px' } }, ui.btn('Message', () => ui.go('feed', { tab: 'msg', to: data.id }), 'sm primary'), side ? h('span', { class: 'pill y', text: 'On FaceBiz for about ' + P.left(side) + ' more' }) : null))),
      h('div', { class: 'kpis' }, ui.kpi('Net worth (estimate)', roughUsd(data.worth)), ui.kpi('Based in', inf.city), ui.kpi('Age', inf.age), ui.kpi('Years in work', inf.years)),
      h('div', { class: 'wsec b' }, h('h3', { text: 'About' }), inf.bio.map(t => h('p', { class: 'prose', text: t }))),
      h('div', { class: 'wsec' }, h('h3', { text: 'Interests' }), h('div', { class: 'row wrap' }, inf.hobbies.concat(inf.topics).map(t => h('span', { class: 'pill', text: t })))),
      posts.length ? h('div', null, h('h3', { text: 'Recent FaceBiz posts', style: { margin: '6px 0' } }), posts.map(x => h('div', { class: 'news-i', text: BW.live.ago(x.t) + ': ' + x.text }))) : null,
      h('div', { class: 'key' }, ui.pic('padlock', 22), h('span', { text: 'Net worth figures are estimates. Anyone can write to anyone, but people much smaller than you may not answer.' })));
  }
  const hook = BW.econUI && BW.econUI.pages;
  if (BW.econUI) BW.econUI.pages = function (PAGES, URL, go) {
    if (hook) hook.apply(this, arguments);
    PAGES.person = p => { const c = BW.CROWD[p.id], id = 'x' + p.id; return profile(go, { id: id, who: 'crowd:' + p.id, name: c.name, role: c.role, worth: BW.dm.crowdWorth(p.id), ava: s => BW.avatar(c.name, s) }); };
    PAGES.side = p => { const sc = P.get(p.id); if (!sc) return h('div', { class: 'col' }, h('h1', { class: 'wtitle', text: 'Profile not available' }), h('p', { class: 'muted', text: 'This person has left FaceBiz.' })); return profile(go, { id: sc.id, who: 'side:' + sc.id, name: sc.name, role: sc.role, city: sc.city, worth: sc.worth, side: sc, ava: s => P.avatar(sc, s) }); };
    URL.side = p => { const sc = P.get(p.id); return 'boogle.com/people/' + (sc ? sc.name.toLowerCase().replace(/\s+/g, '-') : 'unknown'); };
    URL.person = p => 'boogle.com/people/' + BW.CROWD[p.id].name.toLowerCase().replace(/\s+/g, '-');
  };
})(window.BW);
