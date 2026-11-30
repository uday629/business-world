/* Business World - news photos and a steady stream of fresh headlines.
   News and FaceBiz posts get a photo (assets/news, grouped in data/news_pics.js). While you play, a new headline
   is written every few game hours from what the market is really doing, and is posted to the news page and to FaceBiz. */
(function (BW) {
  'use strict';
  const N2 = BW.news2 = {}, P0 = BW.NEWSPICS || {}, P2 = BW.NEWSPICS2 || {};
  /* one pool per category: the first 33 photos (names) plus the 319 newer ones (file names) */
  const P = {}; new Set(Object.keys(P0).concat(Object.keys(P2))).forEach(k => { P[k] = (P0[k] || []).concat((P2[k] || []).map(x => x.f)); });
  const hash = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const RULES = [['court', /court|judge|lawsuit|ruling|verdict|attorney/i], ['crime', /police|arrest|investigat|bribe|cyber|hack|smuggl|customs/i], ['tax', /tax|filing|irs|audit/i], ['charity', /charity|donat|foundation|giving|food bank/i], ['politics', /president|senator|governor|mayor|minister|law|tariff|grant|vote/i], ['scam', /scam|fake|fraud|flyer|guaranteed|too good/i], ['reg', /regulator|probe|investigat|audit|fine\b|watchdog/i], ['crash', /crash|plunge|slide|slump|fear|panic|collapse|tumble|wipe|sell-?off|falls?\b|drops?\b/i],
    ['surge', /surge|jump|rall(y|ies)|soar|record high|climb|rises?\b|gains?\b/i], ['factory', /factory|plant|production|supplier|recall|assembly/i], ['farm', /farm|harvest|crop|tractor|coffee|livestock/i], ['energy', /solar|wind|oil|power line|blackout|fuel|energy/i], ['startup', /startup|founder|funding round|pitch|seed round/i], ['retail', /shop|store owner|retail|shopper|bakery|market stall/i], ['inspect', /inspect|safety|recall|health check/i], ['launch', /launch|unveil|new product|release|debut/i],
    ['ship', /shipping|port\b|cargo|freight|container/i], ['rent', /rent|tenant|housing|landlord|propert|estate/i], ['deal', /deal|partner|merger|acqui|agree|takeover/i], ['bank', /bank|loan|rate\b|credit|lender/i], ['desk', /analyst|report|says|warns|survey/i]];
  /* pick the photo whose file name (what it shows) best matches the words of a post */
  const STOP = new Set('a an the of in on at to for and with by from is are was as into over under it its this that has have had be will new says say after before more than up down'.split(' '));
  const stem = w => w.replace(/(ing|ers|er|ed|es|s)$/, '');
  const toks = t => String(t || '').toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/[\s-]+/).filter(w => w.length > 2 && !STOP.has(w)).map(stem);
  const SYN = { loan: 'bank couple officer mortgage', lender: 'bank loan', rate: 'bank', stock: 'stock board financial chart broker trader exchange', share: 'stock board chart', trader: 'broker stock exchange', surge: 'cheering celebrating chart', rally: 'cheering stock', plunge: 'collaps analyst sweating broker', crash: 'collaps analyst broker sweating', recall: 'inspector faulty product officer', defect: 'inspector faulty product', supplier: 'warehouse cargo parcel manager', strike: 'workers leader factory', lawsuit: 'courtroom lawyer judge', court: 'judge courtroom lawyer', judge: 'judge courtroom', tax: 'tax accountant receipts clerk', audit: 'auditor accountant balance', fraud: 'investigator detective fake', scam: 'fake flyer suspicious envelope', police: 'investigator detective', factory: 'factory manager conveyor machinist', plant: 'factory manager', launch: 'founder presenting gadget stage', unveil: 'founder presenting gadget stage', product: 'founder inventor presenting', contract: 'signing handshake chief', deal: 'handshake chiefs signing merger', merger: 'merger signing ceremony handshake', ceo: 'executive chief', founder: 'founder entrepreneur', startup: 'founder cofounder team', hiring: 'applicants team office', rent: 'landlord apartment', housing: 'apartment developer', shipping: 'cargo ship port container', port: 'cargo ship harbor', oil: 'oil workers rig fuel', energy: 'solar wind power', solar: 'solar installers', farm: 'farmer tractor', harvest: 'farmer tractor', bakery: 'baker bread', shop: 'shop owner', retail: 'shop owner customers', charity: 'donating charity giving', donat: 'donating charity', foundation: 'philanthropist trust', regulator: 'regulators officials press', senator: 'officials podium minister', president: 'minister podium diplomat', governor: 'minister mayor podium', mayor: 'mayor ribbon', election: 'minister podium', cyber: 'cybersecurity analyst hacker', hack: 'cybersecurity', robot: 'robotic sorters engineer', delivery: 'delivery courier parcel', airline: 'cargo plane airport', real: 'estate agent developer', estate: 'estate developer apartment', tower: 'developer towers skyline', bank: 'bank loan officer', insurance: 'insurance adjuster', pharmacy: 'pharmacist', hospital: 'hospital nurse', teacher: 'teacher professor', student: 'students', lawyer: 'lawyer legal family trust', attorney: 'lawyer legal', refund: 'customer cashier', customer: 'customers shop cashier', price: 'shoppers shop', inflation: 'shoppers market', ad: 'founder presenting', marketing: 'founder presenting pitch', brand: 'entrepreneur presenting', dividend: 'shareholders corporate', investor: 'investor pitch listening', shareholder: 'shareholders arriving corporate', ipo: 'bell founder funding round', funding: 'team celebrating funding round', rumor: 'man flyer suspicious', gossip: 'man flyer suspicious', denies: 'press regulator conference' };
  let IDX = null;
  function buildIdx() { IDX = []; Object.keys(P2).forEach(cat => P2[cat].forEach(e => IDX.push({ f: e.f, cat: cat, t: new Set(toks(e.a)) }))); Object.keys(P0).forEach(cat => P0[cat].forEach(n => IDX.push({ f: n, cat: cat, t: new Set(toks(n.replace(/_/g, ' '))) }))); }
  /* returns a picture name; cats = categories to prefer when words do not decide */
  N2.match = (text, cats, avoid) => {
    if (!IDX) buildIdx();
    let q = toks(text); q = q.concat(...q.map(w => toks(SYN[w] || SYN[w.replace(/e$/, '')] || '')));
    const want = new Set(q), best = [];
    IDX.forEach(e => { let s = 0; want.forEach(w => { if (e.t.has(w)) s += 2; }); if (cats && cats.indexOf(e.cat) >= 0) s += 1.2; if (avoid && avoid.has(e.f)) s -= 1.5; if (s > 0) best.push([s + Math.random() * .6, e.f]); });
    best.sort((a, b) => b[0] - a[0]);
    if (best.length && best[0][0] >= 2) return best[Math.floor(Math.random() * Math.min(3, best.length))][1];
    const pool = (cats || []).concat(['city']).map(c => P[c]).filter(Boolean)[0] || [];
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : '';
  };
  N2.cat = (text, k) => { const r = RULES.find(x => x[1].test(text)); return r ? r[0] : k === 'r' ? 'crash' : k === 'g' ? 'surge' : 'city'; };
  const recentPics = new Set();
  N2.pic = (text, k) => { const c = N2.cat(text, k), f = N2.match(text, [c], recentPics); if (f) { recentPics.add(f); if (recentPics.size > 40) recentPics.delete(recentPics.values().next().value); } return f || ''; };
  const MISC = ['city', 'desk', 'launch', 'rent', 'ship', 'factory', 'deal'];
  N2.misc = text => N2.pic(text, '') || N2.misc0(text);
  N2.misc0 = text => { const a = P[MISC[hash(text) % MISC.length]] || []; return a.length ? a[(hash(text) >>> 3) % a.length] : ''; };
  N2.src = n => { const i = n.img || N2.pic(n.text || '', n.k); return /\.webp$/.test(i) ? 'assets/news2/' + i : 'assets/news/' + i + '.webp'; };

  /* a steady picture for any page: same key always gives the same photo from the right category */
  const SECT = [[/bank|financ|insur|lend/i, 'bank'], [/ship|logist|freight|transport|port/i, 'ship'], [/farm|agri|food|coffee|tea/i, 'farm'], [/energy|oil|power|solar|fuel|utilit/i, 'energy'], [/real estate|estate|property|construct|housing/i, 'rent'], [/retail|shop|store|consumer|fashion|brand/i, 'retail'], [/tech|software|internet|ai|digital|media|ads/i, 'startup'], [/factory|manufact|steel|industr|mining|machine|auto/i, 'factory'], [/pharma|health|medic/i, 'inspect']];
  N2.sectorCat = sector => { const r = SECT.find(x => x[0].test(sector || '')); return r ? r[1] : 'city'; };
  N2.banner = (key, cat) => { const a = P[cat] || P.city || []; if (!a.length) return BW.h('span'); const i = a[hash(key) % a.length]; return BW.h('div', { class: 'kb-banner', style: { backgroundImage: 'linear-gradient(180deg,rgba(12,16,30,.02),rgba(12,16,30,.5)),url(' + N2.src({ img: i }) + ')' } }); };
  const KBCATS = { story: ['startup', 'retail', 'city', 'farm', 'factory', 'bank'], mkt: ['retail', 'startup', 'desk', 'city'], sum: ['desk', 'startup', 'bank'], tax: ['tax', 'charity', 'court', 'bank'], book: ['desk', 'startup'], guide: ['factory', 'bank', 'ship', 'rent', 'energy'], case: ['retail', 'startup'] };
  if (BW.KB && BW.KB.article) { const oa = BW.KB.article; BW.KB.article = function (art, cur) { const r = oa.apply(this, arguments); try { const t = BW.KB.TYPES[cur.type], cs = KBCATS[t] || ['desk']; if (art && art.firstChild && !art.querySelector('.kb-banner,.kx-hero')) art.insertBefore(N2.banner(String(cur.id), cs[hash(String(cur.id) + 'c') % cs.length]), art.children[1] || null); } catch (e) { } return r; }; }
  /* re-run draw() whenever the world moves, until the element leaves the page */
  /* Pages do not redraw on their own. When something new arrives, a bar at the top says so; the Refresh button (or opening the page again) shows everything that has loaded. */
  N2.watch = (el, draw, sig) => {
    const sg = sig || (() => { const w = BW.live.W(); return w.news.length + ':' + (w.news[0] ? w.news[0].t + (w.news[0].text || '') : ''); });
    let base = sg(), bar = null;
    const off = BW.live.on(() => {
      if (!el.isConnected) return off();
      if (sg() !== base && (!bar || !bar.isConnected)) { bar = BW.h('button', { class: 'btn sm primary refresh-bar', type: 'button', onclick: () => { base = sg(); bar = null; draw(); } }, 'New stories have loaded. Refresh'); el.insertBefore(bar, el.firstChild); }
    });
    const redraw = () => { base = sg(); bar = null; draw(); };
    return { off: off, redraw: redraw };
  };

  const CITY = ['Boise', 'Los Angeles', 'Houston', 'Miami', 'New York', 'Chicago', 'Seattle', 'Denver', 'Atlanta', 'Austin'];
  const T = {
    surge: ['{co} jumps {pct} as traders bet on a strong quarter.', '{co} climbs {pct}. Buyers outnumber sellers all day.', 'A rally lifts {co} by {pct}. Analysts warn that fast gains can fade just as fast.'],
    crash: ['{co} slides {pct} after weak guidance. Investors head for the exits.', '{co} falls {pct}. Traders say the selling is stronger than the news.', 'A sell-off hits {co}, down {pct}. Check the numbers before you buy the dip.'],
    factory: ['{co} pauses a production line after a supplier delay. Output is expected to recover next week.', 'A factory in {city} cuts shifts as orders slow. Workers wait for news.', '{co} reports a defect at one plant. A recall is possible.'],
    bank: ['Banks tighten lending in {city}. Small businesses find loans harder to get.', 'Savers get a better rate as banks compete for deposits.', 'A lender in {city} warns that late payments are rising.'],
    reg: ['Regulators open a review of lending practices at several banks.', 'A watchdog fines a trading firm for misleading investors. The firm says it will appeal.', 'Auditors question the books at a mid-sized company. Shares wait for answers.'],
    scam: ['Fake investment flyers circulate in {city}. Regulators repeat: guaranteed returns are a red flag.', 'A new scam promises fast profit from a private tip. Several people have already lost money.', 'Warning: someone is posing as a bank officer. Never send money to prove your identity.'],
    launch: ['{co} unveils a new product. Early orders are strong.', 'A new brand launches in {city} with a price below every rival. Competitors watch closely.', '{co} announces a launch event next week. Shoppers are already lining up online.'],
    ship: ['Shipping delays hit the {city} port. Goods arrive late and prices tick up.', 'Freight costs rise again. Importers pass the cost to customers.', 'A cargo backlog slows deliveries across the country. Stores warn of empty shelves.'],
    rent: ['Rents rise in {city}. Small shop owners ask for a cap.', 'Landlords in {city} raise prices again. Tenants organise a public meeting.', 'Property prices cool in {city}. Buyers wait for a better offer.'],
    deal: ['{co} and {co2} agree a partnership. Analysts expect cost savings.', '{co} buys a smaller rival. The price is high, but the customers come with it.', 'Two company chiefs shake hands on a supply deal worth millions.'],
    desk: ['Analysts say small businesses should watch cash, not sales, this quarter.', 'A new survey finds most founders have no written plan for a bad month.', 'Experts warn: one customer paying half your income is a risk, not a win.'],
    city: ['Startups in {city} raise record funding. Hiring picks up.', 'A young founder in {city} opens a second store. Customers say the service made the difference.', 'Mayor of {city} promises faster permits for new businesses.']
  };
  const WEIGHT = [['surge', 3], ['crash', 3], ['factory', 2], ['bank', 2], ['reg', 1], ['scam', 2], ['launch', 2], ['ship', 2], ['rent', 2], ['deal', 2], ['desk', 2], ['city', 2], ['tax', 1], ['charity', 1], ['farm', 1], ['energy', 1], ['startup', 2], ['retail', 2], ['inspect', 1], ['crime', 1], ['politics', 1], ['court', 1]];
  Object.assign(T, {
    tax: ['Tax season opens. Accountants say the owners who keep receipts all year pay less in the end.', 'Queues outside the tax office grow on deadline day. Late filers face penalties.', 'A new guide explains legal tax planning: charity, depreciation, and what is a crime.'],
    charity: ['A bakery owner gives away unsold bread every evening. Neighbors call it the best advertising money cannot buy.', 'A donor sets up a family foundation. Experts remind: a foundation must give, not just hold.', 'Food banks report a record year of donations from small business owners.'],
    farm: ['Harvest begins in the valley. Farmers hope prices hold after a dry summer.', 'A coffee farmer opens a direct-sales brand. Cutting the middleman raises the profit per bag.', 'Livestock prices wobble as feed costs climb.'],
    energy: ['A solar firm installs panels on hundreds of rooftops. Customers cut their power bills.', 'A storm knocks out power lines in {city}. Crews work through the night.', 'Oil prices swing again. Fuel-heavy businesses watch their margins.'],
    startup: ['Two founders close a seed round after 40 rejections. They say the 41st pitch was the same pitch.', 'A startup in {city} lets staff work four days a week. Output holds steady.', 'A young team ships its first product from a garage. The first customer order arrives the same night.'],
    retail: ['A corner store owner in {city} says loyal regulars kept the doors open through a hard month.', 'Shoppers return to small shops as online delivery fees rise.', 'A street vendor adds a card reader. Sales rise by a third.'],
    inspect: ['Inspectors visit restaurants in {city}. Most pass, a few get a warning.', 'A safety check closes a warehouse for a day. The owner fixes the problem and reopens.', 'A recall pulls a faulty product from shelves. Refunds start this week.'],
    crime: ['Police investigate a fake invoice ring in {city}. Several businesses are named.', 'Customs officers seize a shipment of counterfeit goods at the port.', 'A cyber gang hits a small retailer. The owner says backups saved the shop.'],
    politics: ['Senators debate a new tariff. Importers and farmers pull in opposite directions.', 'The Governor promises permits in 30 days for new shops. Owners say they will believe it when they see it.', 'Lawmakers argue over small business grants. The vote is close.'],
    court: ['A judge dismisses a case for lack of evidence. Lawyers say records decided it.', 'A court orders a company to refund customers. The firm says it will appeal.', 'A tax dispute reaches court. The judge asks for paper, not promises.']
  });
  const KIND = { surge: 'g', crash: 'r', factory: 'y', bank: 'y', reg: 'r', scam: 'r', launch: 'g', ship: 'r', rent: 'y', deal: 'g', desk: 'y', city: 'g', tax: 'y', charity: 'g', farm: 'y', energy: 'y', startup: 'g', retail: 'g', inspect: 'y', crime: 'r', politics: 'y', court: 'y' };
  const recent = [];
  /* one headline for a category (used by feedgen for non-market news) */
  N2.make = cat => { const a = T[cat]; if (!a) return ''; const rows = (BW.LISTED || []), co = rows.length ? pick(rows) : { name: 'A local firm', city: 'Boise' }; return pick(a).replace(/\{co2\}/g, co.name).replace(/\{co\}/g, co.name).replace(/\{city\}/g, pick(CITY.concat([co.city]))).replace(/\{pct\}/g, '4.0%'); };

  function gen() {
    const W = BW.live.W(); if (!W || !BW.LISTED) return;
    const tot = WEIGHT.reduce((a, x) => a + x[1], 0); let r = Math.random() * tot, cat = 'city';
    for (const x of WEIGHT) { if ((r -= x[1]) <= 0) { cat = x[0]; break; } }
    const rows = BW.LISTED.filter(x => W.co[x.tk]), mv = x => W.co[x.tk].p / W.co[x.tk].open - 1;
    let co = pick(rows);
    if (cat === 'surge') co = rows.reduce((a, x) => mv(x) > mv(a) ? x : a, rows[0]); else if (cat === 'crash') co = rows.reduce((a, x) => mv(x) < mv(a) ? x : a, rows[0]);
    const co2 = pick(rows.filter(x => x !== co)) || co, city = pick(CITY.concat([co.city]));
    const pct = Math.max(.3, Math.abs(mv(co)) * 100).toFixed(1) + '%';
    let text, n = 0;
    do { text = pick(T[cat]).replace(/\{co2\}/g, co2.name).replace(/\{co\}/g, co.name).replace(/\{city\}/g, city).replace(/\{pct\}/g, pct); } while (recent.indexOf(text) >= 0 && ++n < 6);
    recent.unshift(text); recent.length = Math.min(recent.length, 12);
    const tk = /\{co\}/.test(T[cat].join('')) && text.indexOf(co.name) >= 0 ? co.tk : null, img = pick(P[cat] || P.city || ['']);
    const cx = (BW.FEEDTEXT && (BW.FEEDTEXT.context[cat] || BW.FEEDTEXT.context.default)) || [''];
    BW.live.newsRaw(text, KIND[cat], tk, img, { title: text, body: pick(cx), src: 'BW Business Daily' });
    BW.live.postRaw(0, { who: 'news', title: text, text: pick(cx), kind: 'news', img: img, big: 1 });
  }
  N2.gen = gen;
  let started = false;
  N2.start = () => {
    if (started || !BW.live || !BW.live.on) return; started = true;
    BW.live.on(() => {
      const W = BW.live.W(); if (!W) return;
      const s = W.n2 || (W.n2 = { next: W.h + 2 });
      if (W.h >= s.next) { gen(); s.next = W.h + 50 + Math.floor(Math.random() * 70); BW.save.commit(); }
    });
  };
  N2.start();
})(window.BW);
