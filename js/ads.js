/* Business World - likes and ads.
   BW.likes(post): how many likes a FaceBiz post has (stable per post, grows with age, bigger for famous authors).
   BW.ads: people, companies, attorneys, channels and shops run ads. Some are scams (they teach the red flags).
   Shown inside FaceBiz (every few posts) and on Boogle (home and search results). */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, A = BW.ads = {};
  const hash = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const rnd = (seed, salt) => (hash(seed + ':' + salt) % 10000) / 10000;
  const pickS = (a, seed, salt) => a[hash(seed + ':' + salt) % a.length];

  /* ---------- likes ---------- */
  const pop = who => {
    who = String(who);
    if (who === 'uday' || who === 'mia') return 900;
    if (who === 'news') return 320;
    if (who === 'pw:president') return 6500;
    if (/^pw:politician/.test(who)) return 2200;
    if (who === 'pw:judge') return 800;
    if (/^pw:(gnn|metro24|apex)$/.test(who)) return 1400;
    if (/^pw:/.test(who)) return 380;
    if (/^crowd:|^side:/.test(who)) return 24;
    const c = BW.CHARS && BW.CHARS[who]; if (c) return Math.max(1500, Math.min(30000, Math.round(Math.log10(Math.max(1e6, c.worth || 1e8)) * 1800 - 8000)));
    return 40;
  };
  A.compact = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'K' : String(n);
  BW.likes = p => {
    const age = Math.max(0, BW.live.W().h - p.t), grow = 1 - Math.exp(-age / 9), u = .35 + rnd(p.id, 'like') * 1.25;
    return Math.max(p.kind === 'lesson' ? 12 : 0, Math.round(pop(p.who) * u * (.04 + .96 * grow)));
  };

  /* ---------- advertisers ---------- */
  const TOWN = ['Boise', 'Denver', 'Austin', 'Miami', 'Seattle', 'Chicago'];
  const SCAMS = [
    { n: 'QuickWealth Club', t: 'Turn $500 into $2,000 in 30 days. Guaranteed. Only 12 seats left, join today.', flags: ['A guaranteed return is the oldest red flag. Real investments can lose money.', 'A tiny deadline and a few seats left is pressure, not information.', 'There is no company name, address or license in the ad.'] },
    { n: 'SureProfit Capital', t: 'Risk-free trading signals from a secret insider. Double your money, no experience needed.', flags: ['"Risk-free" and "double your money" cannot both be true.', 'A secret insider means the information is either illegal or invented.', 'Anyone who really knew how to double money would not sell it for a fee.'] },
    { n: 'Easy Crypto Vault', t: 'Send us your coins and we pay you 5 percent per week. Withdraw anytime, trust us.', flags: ['5 percent a week is about 1,100 percent a year. That is not a business.', '"Just trust us" is what every scam says before the account goes quiet.', 'You send the money first, and only then find out whether you can get it back.'] }];
  const IMG = { co: ['startup', 'factory', 'bank', 'city'], person: ['retail', 'farm', 'city'], market: ['retail', 'ship'], channel: ['desk'], law: ['court'], scam: ['crime', 'city'] };
  const pic = (kind, seed) => { const P = BW.NEWSPICS2 || {}, c = pickS(IMG[kind], seed, 'ic'), a = P[c] || P.city || []; return a.length ? a[hash(seed + 'p') % a.length].f : ''; };
  const owners = () => BW.CROWD.map((c, i) => ({ c: c, i: i })).filter(x => /owner|baker|shop|chef|mechanic|farmer|tailor|vendor|agent|contractor|consultant|coach|photograph|plumber|florist|grocer|barber|cafe|trainer|designer/i.test(x.c.role));

  /* one ad, always the same for the same seed. ctx.q = search words to match */
  A.make = function (seed, ctx) {
    ctx = ctx || {}; const q = (ctx.q || '').toLowerCase();
    let r = rnd(seed, 'k'), kind = r < .14 ? 'scam' : r < .42 ? 'co' : r < .68 ? 'person' : r < .76 ? 'law' : r < .84 ? 'channel' : 'market';
    if (q) { if (/lawyer|attorney|legal|court|sue/.test(q)) kind = 'law'; else if (/news|channel|tv|report/.test(q)) kind = 'channel'; else if (/shop|buy|market|store|product/.test(q)) kind = 'market'; else if (/invest|money|profit|return|crypto|trad/.test(q) && r < .5) kind = 'scam'; }
    if (kind === 'scam') { const s = pickS(SCAMS, seed, 's'); return { kind: kind, name: s.n, head: s.n, body: s.t, flags: s.flags, img: pic(kind, seed), cta: 'Join now', who: null }; }
    if (kind === 'co') { const all = BW.live.all(), c = all[hash(seed + 'c') % all.length], city = c.city || pickS(TOWN, seed, 't');
      return { kind: kind, name: c.name, head: pickS(['{n} is growing in {c}', 'Meet {n}: made in {c}', 'Why customers choose {n}', '{n}: see the numbers first'], seed, 'h').replace('{n}', c.name).replace('{c}', city), body: pickS(['A {s} company you can read about in full on Boogle: price, owner and history.', 'See how {n} has done this year before you buy a single share.', 'Real people, real work. {n} is hiring in {c}.'], seed, 'b').replace(/\{s\}/g, c.sector.toLowerCase()).replace(/\{n\}/g, c.name).replace('{c}', city), go: { type: 'co', id: c.tk }, img: pic(kind, seed), cta: 'See company' }; }
    if (kind === 'person') { const o = owners(), x = o[hash(seed + 'o') % o.length];
      return { kind: kind, name: x.c.name, head: x.c.name + ', ' + x.c.role, body: pickS(['New customers get 15 percent off this week. Message me for a quote.', 'Small business, honest work. Ask my customers.', 'Booking next month now. First visit free.', 'I will beat any written quote you bring me.'], seed, 'b'), go: { type: 'person', id: x.i }, face: x.c.name, img: pic(kind, seed), cta: 'See profile' }; }
    if (kind === 'law') { const ids = Object.keys(BW.POWER.people).filter(i => BW.POWER.people[i].kind === 'law'), id = ids[hash(seed + 'l') % ids.length], pq = BW.POWER.people[id];
      return { kind: kind, name: pq.name, head: 'Need a lawyer? ' + pq.name, body: pickS(['Permits, tax planning, court. Message me and tell me what happened.', 'If the police wrote to you, do not guess. Talk to an attorney first.', 'Tax questions answered before they become cases.'], seed, 'b'), go: { type: 'pw', id: id }, pw: id, img: pic(kind, seed), cta: 'See attorney' }; }
    if (kind === 'channel') { const ids = Object.keys(BW.POWER.channels), id = ids[hash(seed + 'n') % ids.length], c = BW.POWER.channels[id];
      return { kind: kind, name: c.name, head: c.name + ': ' + c.slogan, body: pickS(['Markets move fast. Watch the story as it breaks, and compare it with the other channels.', 'Our reporters are on the floor right now.'], seed, 'b'), go: { type: 'pw', id: id }, ch: id, img: pic(kind, seed), cta: 'Open channel' }; }
    return { kind: 'market', name: 'Boogle Shops', head: 'Small sellers, fair prices', body: pickS(['Tools, coffee and desk gear from independent sellers. Compare before you buy.', 'Find something useful and sell it for more. Check the markets.'], seed, 'b'), go: { type: 'markets' }, img: pic('market', seed), cta: 'Browse the markets' };
  };

  /* the card. open(pg) navigates, because FaceBiz and Boogle navigate differently */
  A.card = function (ad, open) {
    const av = ad.kind === 'person' ? BW.avatar(ad.face, 40) : ad.pw ? BW.power.avatar(ad.pw, 40) : ad.ch ? BW.power.chAvatar(ad.ch, 40) : ui.pic(ad.kind === 'scam' ? 'justice_scales' : ad.kind === 'market' ? 'shopping_cart' : 'office_building', 36);
    const act = () => {
      if (ad.kind === 'scam') {
        ui.modal({ title: 'That was a scam ad', body: h('div', { class: 'col' }, h('p', { text: 'No money was taken. This is how the ad gave itself away:' }), h('ul', null, ad.flags.map(f => h('li', { text: f }))), h('p', { class: 'muted small', text: 'Real offers name a company, show a license, and never promise a sure return. In the game, scam offers also come in your messages: check the signs before you send money.' })), buttons: [{ label: 'Got it', cls: 'primary' }] });
        return;
      }
      if (ad.pw) BW.power.find(ad.pw);
      open(ad.go);
    };
    return h('div', { class: 'card ad' + (ad.kind === 'scam' ? ' ad-s' : '') },
      h('div', { class: 'post-h' }, av, h('div', { class: 'grow' }, h('b', { text: ad.name }), h('div', { class: 'muted small', text: 'Sponsored' })), h('span', { class: 'pill', text: 'Ad' })),
      h('div', { class: 'ad-head', text: ad.head }), h('div', { class: 'prose', text: ad.body }),
      ad.img ? h('img', { class: 'post-img', src: BW.news2.src({ img: ad.img }), alt: '', loading: 'lazy', decoding: 'async' }) : null,
      h('div', { style: { marginTop: '8px' } }, ui.btn(ad.cta, act, ad.kind === 'scam' ? 'sm' : 'sm primary')));
  };
})(window.BW);
