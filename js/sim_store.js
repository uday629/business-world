/* Business World - Online Store simulation (levels 1-4). One turn = one week.
   The model is pure data + functions (init/step), so it can be tested without the UI. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, clamp = BW.clamp, ui = BW.ui, uday = BW.uday;

  /* val = what a typical visitor feels the basic product is worth; conv = base conversion rate;
     ref = refund rate; rep = weekly chance a past customer buys again; cpc = base cost per ad click */
  const PRODUCTS = BW.PRODUCTS = [
    { id: 'fit', name: 'FitLoop Band Kit', desc: 'Resistance bands for home workouts. Cheap, popular, and many rivals sell the same thing.', cost: 9, val: 42, conv: .039, ref: .04, rep: .010, cpc: .32 },
    { id: 'brew', name: 'BrewNest Coffee Kit', desc: 'A pour-over coffee set with beans. Customers come back for refills.', cost: 22, val: 80, conv: .025, ref: .06, rep: .013, cpc: .45 },
    { id: 'desk', name: 'DeskMate Laptop Stand', desc: 'A premium ergonomic stand. Few rivals, a high price, and people rarely buy twice.', cost: 31, val: 120, conv: .0205, ref: .08, rep: .005, cpc: .60 }
  ];
  /* each level: [name, one-time cost, extra cost per order, value multiplier] */
  const LEVERS = [
    { k: 'Proof', eq: 'more certainty', lv: [['None', 0, 0, 1], ['Reviews', 0, 0, 1.10], ['Guarantee', 0, 0, 1.18], ['Warranty', 0, 1.5, 1.24]],
      d: ['No proof at all.', 'Real customer reviews and photos. Needs 10 customers first.', '30-day money-back guarantee. Expect more refunds.', 'Results-or-refund plus a 1-year warranty. More refunds again.'] },
    { k: 'Speed', eq: 'less waiting', lv: [['10-14 days', 0, 0, 1], ['5-7 days', 0, 2, 1.06], ['2-3 days', 0, 5, 1.12], ['Next day', 0, 9, 1.16]],
      d: ['Standard shipping.', 'Faster courier.', 'Express courier.', 'Next-day delivery.'] },
    { k: 'Ease', eq: 'less effort', lv: [['None', 0, 0, 1], ['Guide', 120, 0, 1.05], ['Video + chat', 500, 0, 1.10], ['Done-for-you', 0, 4, 1.15]],
      d: ['Customer works it out alone.', 'A printed quick-start guide.', 'Setup videos and live chat. Takes 3 of your service hours a week.', 'Arrives fully set up and ready to use.'] },
    { k: 'Bonuses', eq: 'bigger result', lv: [['None', 0, 0, 1], ['Digital pack', 90, 0, 1.06], ['Accessories', 0, 3, 1.12], ['Premium club', 900, 6, 1.20]],
      d: ['Just the product.', 'A digital plan, recipes or tips.', 'Useful accessories in the box.', 'Premium packaging and a members club.'] }
  ];
  const REACH = [0, 1, 2, 4, 8], TIERS = { 3: [250, 600, 1500, 4000], 4: [1000, 2500, 6000, 15000] }, DISC = [0, .05, .10, .16];

  const cfg = s => BW.LEVELS[s.lvl - 1].sim;
  const prod = s => PRODUCTS.find(p => p.id === s.prod);
  function mod(s, k) { let m = 1; for (const x of s.mods) if (x.k === k && x.u > s.week && x.m) m *= x.m; return m; }
  function modAdd(s, k) { let a = 0; for (const x of s.mods) if (x.k === k && x.u > s.week && x.a) a += x.a; return a; }
  function perceived(s) { let m = 1; for (let i = 0; i < 4; i++) m *= LEVERS[i].lv[s.offer[i]][3]; return prod(s).val * m * (1 + s.brand * .04); }
  function unitExtra(s) { let c = 0; for (let i = 0; i < 4; i++) c += LEVERS[i].lv[s.offer[i]][2]; return c; }
  function unitCost(s) { return (cfg(s).inv ? (s.invCost || prod(s).cost * .72) : prod(s).cost * mod(s, 'cost')) + unitExtra(s); }
  function refundRate(s, short) { return clamp(prod(s).ref + [0, 0, .02, .045][s.offer[0]] + (s.rep < 45 ? .03 : 0) + (short || 0) * .06 + modAdd(s, 'ref') + LST.refAdd(s), 0, .6); }
  function convBase(s) {
    const r = s.price / perceived(s);
    return prod(s).conv * clamp(Math.exp(-2.2 * (r - .6)), 0, 1.7) * (.55 + .45 * s.rep / 100) * mod(s, 'conv') * LST.mult(s) * (BW.mapfx ? BW.mapfx.conv(s) : 1);
  }
  function gpOrder(s) { return s.price - unitCost(s) - (s.price * .029 + .3) - s.price * refundRate(s); }
  function retain(s) { return [1, 1.6, 2.3][s.email] * (s.rep / 60); }
  function netWorth(s) {
    let v = s.cash + s.inv * s.invCost - s.loan;
    for (const o of s.po) v += o.q * o.c;
    for (const x of s.recv) v += x.a;
    if (s.held) v += s.held.a;
    return v;
  }
  function multiple(s, repShare, adShare) {
    return 2 + .9 * clamp(repShare / .35, 0, 1) + .5 * clamp((s.rep - 50) / 45, 0, 1) + .4 * clamp(s.brand / 3, 0, 1) + (s.staff.ops ? .3 : 0) - (adShare > .65 ? .5 : 0);
  }
  function recent(s) {
    const n = Math.min(8, s.hist.length), o = { n: n, p: 0, o: 0, ad: 0, rp: 0 };
    for (const x of s.hist.slice(-n)) { o.p += x.profit; o.o += x.orders; o.ad += x.adO; o.rp += x.repO; }
    o.repShare = o.o ? o.rp / o.o : 0; o.adShare = o.o ? o.ad / o.o : 0;
    return o;
  }
  function valuation(s) {
    const q = recent(s);
    if (q.n < 4) return netWorth(s);
    const annual = q.p / q.n * 52;
    return netWorth(s) + (annual > 0 ? annual * multiple(s, q.repShare, q.adShare) : 0);
  }
  function goalValue(s) {
    const t = cfg(s).goal.type;
    return t === 'profit' ? s.cum.profit : t === 'cash' ? s.cash - s.loan : t === 'networth' ? netWorth(s) : valuation(s);
  }

  function init(L, seed, save) {
    const c = L.sim, s = {
      t: 'store', lvl: L.id, week: 0, weeks: c.weeks, cash: c.cash, prod: save.product || null, price: 0,
      offer: [L.id > 1 ? 1 : 0, 0, 0, 0], paid: [1, 0, 0, 0], hrs: { out: 20, con: 12, svc: 8 }, ad: 0, upsell: false,
      aud: c.aud, warm: c.warm, cust: c.cust, rep: 55, inv: 0, invCost: 0, po: [], staff: { sup: 0, ops: 0 }, loan: 0, email: 0, brand: 0, brandSpend: 0,
      hist: [], cum: { rev: 0, profit: 0, orders: 0 }, mods: [], used: [], pend: null, held: null, recv: [], neg: 0, good: 0, bad: 0, tipAt: 0, rs: seed, last: null
    };
    if (s.prod) setup(s);
    if (BW.mapfx) BW.mapfx.start(s, save);
    return s;
  }
  function setup(s) {
    const P = prod(s), c = cfg(s);
    s.price = Math.round(P.val * .62);
    if (c.inv) { s.invCost = +(P.cost * .72).toFixed(2); s.inv = s.lvl === 3 ? 400 : 2500; }
  }

  /* ---------- your own listing: title, description, keywords. Quality moves conversion and free search visits; hype and false promises cost trust ---------- */
  const KW = {
    fit: { core: ['resistance band', 'resistance bands', 'workout', 'home workout', 'fitness', 'exercise', 'strength', 'stretch'], ben: ['portable', 'travel', 'no gym', 'full body', 'stretching', 'lightweight', 'tone'], inc: ['five', '5 bands', 'carry bag', 'guide', 'bag'] },
    brew: { core: ['pour-over', 'pour over', 'coffee', 'coffee kit', 'brew', 'dripper', 'filter'], ben: ['fresh', 'smooth', 'cafe', 'barista', 'kitchen', 'flavor', 'flavour', 'beans', 'aroma'], inc: ['beans', 'dripper', 'filters', 'kettle', 'set'] },
    desk: { core: ['laptop stand', 'laptop', 'stand', 'ergonomic', 'desk'], ben: ['posture', 'neck', 'back pain', 'adjustable', 'comfort', 'work from home', 'aluminum', 'aluminium', 'stable'], inc: ['foldable', 'adjustable', 'non-slip', 'fits'] }
  };
  const HYPE = ['best in the world', '#1', 'number one', 'miracle', 'guaranteed results', 'cure', 'cures', '100% safe', 'instant results', 'lose weight fast', 'life-changing', 'never fails', 'works for everyone'];
  const has = (t, w) => t.indexOf(w) >= 0;
  const hits = (t, a) => a.filter(w => has(t, w)).length;
  const LST = {
    text: s => { const l = s.listing || {}; return { title: String(l.title || ''), desc: String(l.desc || ''), kw: String(l.kw || '') }; },
    eval(s) {
      const k = KW[s.prod] || KW.fit, x = LST.text(s), T = x.title.toLowerCase(), D = x.desc.toLowerCase(), all = T + ' ' + D + ' ' + x.kw.toLowerCase();
      const kws = Array.from(new Set(x.kw.toLowerCase().split(/[,;\n]/).map(a => a.trim()).filter(Boolean))), rows = [];
      const empty = !x.title.trim() && !x.desc.trim() && !x.kw.trim();
      let sc = 0;
      const add = (pts, max, ok, good, tip) => { const p = Math.max(0, Math.min(max, pts)); sc += p; rows.push({ ok: ok, pts: Math.round(p), max: max, t: ok ? good : tip }); };
      const letters = x.title.replace(/[^A-Za-z]/g, ''), caps = letters.length ? letters.replace(/[^A-Z]/g, '').length / letters.length : 0;
      const tl = x.title.trim().length;
      add(tl >= 20 && tl <= 70 ? 8 : tl >= 10 && tl <= 90 ? 4 : 0, 8, tl >= 20 && tl <= 70, 'Title length is easy to read (20 to 70 characters).', 'Title: aim for 20 to 70 characters. Short titles say too little, long ones get cut off.');
      add(hits(T, k.core) ? 9 : 0, 9, hits(T, k.core) > 0, 'Title names what the product is, in words people search for.', 'Title: say plainly what it is. People search for the thing, not your brand name.');
      add(hits(T, k.ben) || hits(T, k.inc) ? 5 : 0, 5, hits(T, k.ben) + hits(T, k.inc) > 0, 'Title adds a reason to choose it.', 'Title: add one reason to choose it (a benefit or what is included).');
      const shout = (caps > .6 && letters.length > 8) || /!{2,}/.test(x.title);
      if (shout) sc -= 6;
      rows.push({ ok: !shout, pts: shout ? -6 : 0, max: 0, t: shout ? 'Title: ALL CAPS and many exclamation marks look cheap and cost trust.' : 'Title is calm, no shouting.' });
      const dl = x.desc.trim().length;
      add(dl >= 140 && dl <= 520 ? 12 : dl >= 60 ? 6 : 0, 12, dl >= 140 && dl <= 520, 'Description has a good length (140 to 520 characters).', 'Description: write 140 to 520 characters. Enough to answer questions, short enough to read.');
      add(hits(D, k.ben) ? 8 : 0, 8, hits(D, k.ben) > 0, 'Description sells a benefit, not just features.', 'Description: say what changes for the customer (comfort, time saved, results), not only what it is.');
      add(hits(D, k.inc) || /\b\d+\b/.test(D) ? 5 : 0, 5, hits(D, k.inc) > 0 || /\b\d+\b/.test(D), 'Description says exactly what is included.', 'Description: list what is in the box, with numbers.');
      add(/\b(you|your)\b/.test(D) ? 4 : 0, 4, /\b(you|your)\b/.test(D), 'You talk to the customer ("you", "your").', 'Description: talk to the customer. Use "you" and "your".');
      add(/\b(order|buy|get yours|try|add to cart|start)\b/.test(D) ? 3 : 0, 3, /\b(order|buy|get yours|try|add to cart|start)\b/.test(D), 'It ends with a clear next step.', 'Description: finish with a clear next step (order, try, get yours).');
      const kc = hits(all, k.core), kb = hits(all, k.ben), near = (w, a) => a.some(c => has(w, c) || has(c, w));
      add(kws.length >= 3 && kws.length <= 8 ? 7 : kws.length >= 1 && kws.length <= 12 ? 3 : 0, 7, kws.length >= 3 && kws.length <= 8, 'Keywords: a focused list (3 to 8).', 'Keywords: list 3 to 8 phrases a buyer would type, separated by commas.');
      add(Math.min(3, kws.filter(w => near(w, k.core)).length) * 4, 12, kws.some(w => near(w, k.core)), 'Keywords match what buyers really search.', 'Keywords: use the words buyers type, like the product name and what it is for.');
      add(Math.min(2, kws.filter(w => near(w, k.ben)).length) * 3, 6, kws.some(w => near(w, k.ben)), 'Keywords include a need or benefit.', 'Keywords: add a search about the need (for example a problem it solves).');
      const stuff = kws.length > 10 || x.kw.split(/[,;\n]/).length - kws.length > 1;
      if (stuff) sc -= 8;
      rows.push({ ok: !stuff, pts: stuff ? -8 : 0, max: 0, t: stuff ? 'Keywords: too many or repeated keywords is stuffing. Search sites punish it.' : 'No keyword stuffing.' });
      const hype = HYPE.filter(w => has(all, w)).length, o = s.offer || [0, 0, 0, 0];
      const g = /guarantee|money-back|money back|refund/.test(all) && o[0] < 2, f = /\b(next-day|next day|overnight|2-day|two-day|2 day|fast shipping|express)\b/.test(all) && o[1] < 2;
      const trust = Math.max(0, empty ? 8 : 15 - hype * 7 - (g ? 5 : 0) - (f ? 5 : 0));
      rows.push({ ok: !hype && !g && !f, pts: trust, max: 15, t: hype ? 'Overclaim: "' + HYPE.find(w => has(all, w)) + '" is a promise you cannot prove. Customers and regulators punish it.' : g ? 'You mention a guarantee but your Offer has no money-back guarantee. That is a false promise.' : f ? 'You promise fast delivery but your Offer ships slowly. That is a false promise.' : 'Every claim is honest and matches your real offer.' });
      sc += trust;
      const q = empty ? .4 : Math.max(0, Math.min(1, sc / 100));
      const kwq = kws.length ? Math.min(1, (kc * 1.2 + kb * .6) / 6) * (stuff ? .5 : 1) : (empty ? .25 : Math.min(.6, (kc * 1.2 + kb * .6) / 8));
      return { q: q, score: Math.round(q * 100), rows: rows, hype: hype, fake: (g ? 1 : 0) + (f ? 1 : 0), empty: empty, kw: kwq };
    },
    mult: s => { const e = LST.eval(s); return .85 + .3 * e.q + (e.hype ? .03 : 0); },
    seo: s => { const e = LST.eval(s); return 14 * REACH[s.lvl] * e.kw * (1 + s.cust / 150) * (.6 + s.rep / 125); },
    refAdd: s => { const e = LST.eval(s); return Math.min(.08, e.hype * .02 + e.fake * .03); },
    repAdd: s => { const e = LST.eval(s); return -(e.hype * .5 + e.fake * .6); }
  };

  function step(s) {
    const r = new BW.RNG(s.rs), P = prod(s), c = cfg(s), noise = () => 1 + (r.next() - .5) * .22;
    s.week++;
    for (let i = s.po.length - 1; i >= 0; i--) if (s.po[i].w <= s.week) { const o = s.po[i]; s.invCost = (s.inv * s.invCost + o.q * o.c) / (s.inv + o.q); s.inv += o.q; s.po.splice(i, 1); }
    for (let i = s.recv.length - 1; i >= 0; i--) if (s.recv[i].w <= s.week) { s.cash += s.recv[i].a; s.recv.splice(i, 1); }
    if (s.held && s.held.w <= s.week) { s.cash += s.held.a; s.held = null; }

    const V = perceived(s), conv = convBase(s);
    const contacts = Math.min(s.warm, s.hrs.out * 5);
    const dWarm = contacts * Math.min(.45, conv * 5) * noise();
    s.aud = s.aud * .985 + s.hrs.con * 12 * REACH[s.lvl] * (.6 + s.rep / 125) * mod(s, 'reach');
    const vCon = s.aud * .12, dCon = vCon * conv * 1.3 * noise();
    const vSeo = LST.seo(s), dSeo = vSeo * conv * noise();
    let dAd = 0, vAd = 0;
    if (c.ads && s.ad > 0) { const cpc = P.cpc * (1 + Math.pow(s.ad / c.sat, 1.2)) * mod(s, 'cpc') / (1 + s.brand * .05); vAd = s.ad / cpc; dAd = vAd * conv * .9 * noise(); }
    const dRep = s.cust * P.rep * retain(s) * clamp(.75 / (s.price / V), .3, 1.3) * noise();
    const dm = mod(s, 'demand'), demand = (dWarm + dCon + dSeo + dAd + dRep) * dm;

    let orders = Math.round(demand), lost = 0;
    if (c.inv) { if (orders > s.inv) { lost = orders - s.inv; orders = s.inv; } s.inv -= orders; }
    const tot = dWarm + dCon + dSeo + dAd + dRep || 1;
    const adO = orders * dAd / tot, repO = orders * dRep / tot, newC = orders - repO;

    const need = orders * .15 + (s.offer[2] >= 2 ? 3 : 0), cap = s.hrs.svc + s.staff.sup * 38;
    const short = need > cap ? (need - cap) / need : 0;
    s.rep = clamp(s.rep + (short > 0 ? -short * 14 : 1.2) + s.offer[1] * .25 - (lost ? Math.min(6, lost / (orders + lost) * 14) : 0) + modAdd(s, 'rep') + LST.repAdd(s), 0, 100);

    const rr = refundRate(s, short);
    const rev = orders * s.price, up = c.upsell && s.upsell ? orders * .22 * s.price * .45 : 0;
    const base = c.inv ? s.invCost : P.cost * mod(s, 'cost'), cogs = orders * (base + unitExtra(s)) + up * .35;
    const fees = (rev + up) * .029 + orders * .3, refunds = (rev + up) * rr;
    const wages = s.staff.sup * 520 + s.staff.ops * 680;
    const fixed = (c.tools || 0) + [0, 60, 150][s.email] + s.brandSpend;
    const interest = s.loan * .24 / 52;
    const profit = rev + up - cogs - fees - refunds - s.ad - wages - fixed - interest;
    s.cash += profit + (c.inv ? orders * base : 0);   /* stock was paid for when it was ordered */
    if (s.cut && profit > 0) s.cash -= profit * s.cut;   /* a partner taking a share (see the 'partner' event) */
    s.brand = clamp(s.brand * .985 + Math.sqrt(s.brandSpend / 1000) * .1, 0, 5);
    s.cust += newC;
    s.warm = Math.max(0, s.warm - contacts * .7) + newC * 1.5;

    if (s.cash < 0 && c.loan) { const draw = Math.min(c.loan - s.loan, -s.cash); if (draw > 0) { s.loan += draw; s.cash += draw; } }
    s.neg = s.cash < -1 ? s.neg + 1 : 0;
    s.cum.rev += rev + up; s.cum.profit += profit; s.cum.orders += orders;
    s.last = { rev: rev + up, cogs: cogs, fees: fees, refunds: refunds, ad: s.ad, wages: wages, fixed: fixed, interest: interest, profit: profit, orders: orders, lost: lost,
      visitors: contacts + vCon + vSeo + vAd, conv: conv, adO: adO, repO: repO, need: need, cap: cap, short: short, cac: adO > .5 ? s.ad / adO : 0, src: [dWarm * dm, dCon * dm, dAd * dm, dRep * dm, dSeo * dm] };
    s.hist.push({ profit: profit, cash: s.cash, orders: orders, adO: adO, repO: repO, g: 0 });
    s.hist[s.hist.length - 1].g = goalValue(s);
    if (s.week < s.weeks) BW.events.roll(s, r, EVENTS, c.evp);
    s.rs = r.s;
  }

  function outcome(s) {
    const g = cfg(s).goal;
    if (s.neg >= 2) return { win: false, cause: 'cash', summary: 'You ran out of money in week ' + s.week + ' and could not pay your bills.' };
    if (goalValue(s) >= g.v) return { win: true, score: s.week <= s.weeks * .8 ? 1 : .6, summary: 'Goal reached in week ' + s.week + ' of ' + s.weeks + '. Total profit ' + F.usd(s.cum.profit) + '.' };
    if (s.week >= s.weeks) {
      const r = s.price / perceived(s);
      return { win: false, cause: s.rep < 42 ? 'service' : (r > 1.02 || r < .46) ? 'pricing' : '_', summary: 'Time ran out. You reached ' + F.usd(goalValue(s)) + ' of the ' + F.usd(g.v) + ' goal.' };
    }
    return null;
  }

  /* ---------- events ---------- */
  const add = (s, k, o, weeks) => s.mods.push(Object.assign({ k: k, u: s.week + weeks }, o));
  const sc = s => [0, 1, 1, 3, 8][s.lvl];
  const EVENTS = [
    { id: 'influencer', sk: 'mkt', who: ['Kayla Brooks', 'Influencer, 410,000 followers', 'happy'], cond: s => s.lvl >= 2, title: 'An influencer wants to work with you',
      roll: s => ({ c: 900 * sc(s) }),
      text: (s, p) => '<p>"I LOVE your product! Three posts to my 410,000 followers for just <b>' + F.usd(p.c) + '</b>, paid upfront. My last brand sold out in a day."</p><p>You look at her profile. Her last five posts got 380, 420, 510, 290 and 450 likes. Most comments are single emojis from accounts with no photo.</p>',
      opts: [
        { l: (s, p) => 'Pay the ' + F.usd(p.c) + '. 410,000 people is a huge audience', good: 0, f: (s, p) => { s.cash -= p.c; add(s, 'demand', { m: 1.03 }, 2); return 'Three posts, eleven orders. About 400 likes from 410,000 followers is an engagement rate of 0.1%: most of that audience was bought. You paid for a number, not for people.'; } },
        { l: 'Offer commission only: 15% of every sale made with her code', good: 1, f: () => 'She stops replying. Someone with a real audience would gladly take that deal. 400 likes on 410,000 followers had already told you the followers were not real.' },
        { l: 'Negotiate her down to half price, still paid upfront', good: 0, f: (s, p) => { s.cash -= p.c * .5; return 'A fake audience at half price is still a fake audience. The clue was in the likes: 0.1% engagement.'; } }] },
    { id: 'partner', sk: 'human', who: ['Victor Hale', 'Private investor', 'sly'], cond: s => s.lvl >= 2 && !s.cut, title: 'A generous investor',
      roll: s => ({ a: 3000 * sc(s) }),
      text: (s, p) => '<p>"I like you. I will put in <b>' + F.usd(p.a) + '</b> today for 40% of the business. No lawyers needed, we are friends. Just add me to the bank account so I can help with the boring money side."</p>',
      opts: [
        { l: (s, p) => 'Accept. ' + F.usd(p.a) + ' now would speed everything up', good: 0, f: (s, p) => { s.cash += p.a; s.cut = .4; return 'The money arrives. So does his hand in your account: from now on 40% of every profitable week leaves with him, and nothing is written down about what he owes you.'; } },
        { l: 'Offer a written loan instead: his money, fair interest, no access to the account', good: 1, f: () => '"A contract? I thought we trusted each other." He leaves. A person who truly wanted to help would not object to writing it down. Flattery, hurry and "no lawyers" are the pattern to remember.' },
        { l: 'Decline politely', good: .5, f: () => 'Safe. You never learned what he really wanted, and you did not need to.' }] },
    { id: 'staff', sk: 'human', who: ['Dana Whitfield', 'Your operations manager'], cond: s => s.staff.ops > 0, title: 'A request from your best employee',
      text: () => '<p>"Could you send me the full customer list as a spreadsheet? I want to work on some ideas at home this weekend." Dana is your best employee. You also know a rival store has been trying to hire your people.</p>',
      opts: [
        { l: 'Send the file. She has earned your trust', good: 0, f: (s, p, r) => { if (r.chance(.4)) { s.cust = Math.round(s.cust * .75); add(s, 'conv', { m: .9 }, 6); s.staff.ops = 0; return 'Three weeks later Dana joins the rival, and your customers start receiving their offers. Trusting someone and handing over the keys are different things.'; } return 'Nothing bad happens, this time. Your most valuable asset now sits as a file on a personal laptop.'; } },
        { l: 'Give her access inside the store system, with her own login and no bulk export', good: 1, f: () => 'Dana gets what she needs and does good work with it. You protected the business without accusing anyone. Good systems let you trust people without betting everything on it.' },
        { l: 'Tell her you know about the rival and that you are watching her', good: 0, f: s => { s.staff.ops = 0; s.rep = clamp(s.rep - 3, 0, 100); return 'She was not talking to anyone. She is now, and she resigns on Monday. Suspicion without evidence destroys loyalty you already had.'; } }] },
    { id: 'fraud', sk: 'psych', cond: s => s.lvl >= 2, title: 'A very urgent order',
      roll: s => ({ n: 40 * sc(s) }),
      text: (s, p) => '<p>A new customer orders <b>' + p.n + ' units</b> with overnight shipping to a freight-forwarding warehouse. The payment is split across three different cards. Their email reads: "URGENT!!! Must ship TODAY. Will order 500 more next week."</p>',
      opts: [
        { l: 'Ship today. An order this size is a gift', good: 0, f: (s, p) => { const loss = p.n * unitCost(s) + 75; s.cash -= loss; if (cfg(s).inv) s.inv = Math.max(0, s.inv - p.n); return 'The cards were stolen. The real owners reverse the charges, the goods are gone and you pay the dispute fees: ' + F.usd(loss) + ' lost. Hurry plus a promise of more is how people are rushed past their own judgment.'; } },
        { l: 'Hold the order for 48 hours and verify the cardholders', good: 1, f: () => 'The bank confirms all three cards were reported stolen. You cancel. Split cards, a forwarding address, pressure to hurry and a promised reward: four warning signs in one email.' },
        { l: 'Cancel and refund immediately', good: .5, f: () => 'Safe. A quick check would have told you for certain, and that habit will matter the day a real big order looks strange.' }] },
    { id: 'agency', sk: 'mkt', who: ['Brent Calloway', 'Growth agency director', 'sly'], cond: s => s.lvl >= 2, title: 'Guaranteed growth',
      roll: s => ({ c: 1500 * sc(s) }),
      text: (s, p) => '<p>"We GUARANTEE ten times your sales in 30 days or your money back. ' + F.usd(p.c) + ' upfront, twelve-month contract. Two other stores in your niche are deciding today, and I only take one."</p><p>The refund clause, in small print: valid only "if the client follows all agency recommendations".</p>',
      opts: [
        { l: 'Sign. A money-back guarantee means there is no risk', good: 0, f: (s, p) => { s.cash -= p.c; add(s, 'cpc', { m: 1.15 }, 4); return 'Sales do not move. When you ask for the refund, they point to a recommendation you "did not follow": tripling your ad budget. A guarantee is only as good as its conditions.'; } },
        { l: 'Ask for three client references and a one-month trial paid on results', good: 1, f: () => 'He never calls back. Fake scarcity, a deadline and a guarantee with an escape clause. Anyone who can really deliver is happy to be paid on results.' },
        { l: 'Negotiate the price down by half and sign', good: 0, f: (s, p) => { s.cash -= p.c * .5; return 'You negotiated the price of a bad deal. The trap was the contract, not the cost.'; } }] },
    { id: 'bait', sk: 'ops', who: ['Golden Harvest Trading', 'New supplier', 'sly'], cond: s => !!cfg(s).inv, title: 'A cheaper supplier',
      roll: s => ({ q: TIERS[s.lvl][1] }),
      text: (s, p) => '<p>A new supplier sends a perfect sample and offers <b>35% below</b> your current cost for ' + F.num(p.q) + ' units, a total of ' + F.usd(p.q * prod(s).cost * .72 * .65) + '. Their terms: 100% by bank transfer before production. "This price ends Friday."</p>',
      opts: [
        { l: 'Wire the full amount before Friday', good: 0, f: (s, p, r) => { const a = p.q * prod(s).cost * .72 * .65; s.cash -= a; if (s.cash < 0 && cfg(s).loan) { const d = Math.min(cfg(s).loan - s.loan, -s.cash); s.loan += d; s.cash += d; } if (r.chance(.55)) return 'The stock never arrives and the emails stop. A perfect sample proves they can buy one good unit, nothing more.'; s.po.push({ q: p.q, c: prod(s).cost * .72 * .65, w: s.week + 4 }); add(s, 'ref', { a: .09 }, 10); add(s, 'rep', { a: -1 }, 10); return 'The stock arrives a week late and nothing like the sample. Refunds climb for months.'; } },
        { l: 'Order a small paid test batch with an inspection, on a 30% deposit', good: 1, f: s => { s.cash -= 300; return 'The inspector finds the test batch far below the sample. It cost you $300 to learn what the full order would have taught you for thousands.'; } },
        { l: 'Stay with your current supplier', good: .5, f: () => 'No harm done. Testing a new supplier cheaply is how you find a real second source, which you will want one day.' }] },
    { id: 'delay', sk: 'fail', who: ['Wei Zhang', 'Your supplier'], story: 'zappos', cond: s => !cfg(s).inv && s.last && s.last.orders > 3, title: 'Supplier delay',
      roll: (s, r) => ({ n: Math.max(3, Math.round(s.last.orders * .6)), d: r.int(8, 18) }),
      text: (s, p) => '<p>Your supplier emails: a shipment is stuck. <b>' + p.n + ' orders</b> will arrive about <b>' + p.d + ' days late</b>. The customers do not know yet.</p>',
      opts: [
        { l: (s, p) => 'Tell every customer today, apologize, and add a $4 credit each (' + F.usd(p.n * 4) + ')', good: 1, f: (s, p) => { s.cash -= p.n * 4; s.rep = clamp(s.rep + 4, 0, 100); return 'Most customers reply with thanks. Being told early turned a failure into proof you can be trusted.'; } },
        { l: 'Say nothing. Most people will not notice', good: 0, f: s => { s.rep = clamp(s.rep - 9, 0, 100); add(s, 'ref', { a: .05 }, 3); return 'They noticed. Angry messages and refund requests pour in for weeks.'; } },
        { l: 'Cancel and refund all the delayed orders', good: .5, f: (s, p) => { s.cash -= p.n * s.price * .9; s.rep = clamp(s.rep + 1, 0, 100); return 'Honest, but expensive. You gave back sales that most customers would have waited for.'; } }] },
    { id: 'review', sk: 'brand', story: 'gymshark', cond: s => s.cum.orders > 15, title: 'A one-star review goes viral',
      text: () => '<p>A customer posts a photo of a damaged product with the caption "Do NOT buy from this store." It is being shared widely.</p>',
      opts: [
        { l: 'Reply in public, apologize, replace it for free and fix the packaging ($60)', good: 1, f: s => { s.cash -= 60; s.rep = clamp(s.rep + 5, 0, 100); return 'The customer updates the post: "They fixed it within a day." The thread becomes free advertising.'; } },
        { l: 'Ignore it. It will blow over', good: 0, f: s => { add(s, 'conv', { m: .78 }, 4); s.rep = clamp(s.rep - 5, 0, 100); return 'It does not blow over. Visitors search your name, find the post and leave.'; } },
        { l: 'Pay for 30 fake five-star reviews to bury it ($150)', good: 0, f: (s, p, r) => { s.cash -= 150; if (r.chance(.55)) { s.rep = clamp(s.rep - 16, 0, 100); add(s, 'conv', { m: .7 }, 5); return 'Customers spot the fakes within days and screenshot them. Now the story is that you cheat.'; } add(s, 'conv', { m: .93 }, 3); return 'It mostly works this time. You have also taught yourself to hide problems instead of fixing them.'; } }] },
    { id: 'copycat', sk: 'mkt', story: 'apple97', cond: s => s.week > 2, title: 'A copycat undercuts you',
      roll: (s) => ({ c: Math.round(LEVERS[3].lv[1][1] + 110) }),
      text: s => '<p>A new store is selling a near-identical product for <b>20% less</b> than your ' + F.usd(s.price) + '. Two customers ask if you will match it.</p>',
      opts: [
        { l: s => 'Match their price: drop to ' + F.usd(Math.round(s.price * .8)), good: 0, f: s => { s.price = Math.round(s.price * .8); add(s, 'conv', { m: .95 }, 6); return 'They cut again the following week. A price war has only one winner: whoever can lose money longest.'; } },
        { l: (s, p) => 'Keep the price and make the offer clearly better (' + F.usd(p.c) + ')', good: 1, f: (s, p) => { s.cash -= p.c; add(s, 'conv', { m: 1.1 }, 8); return 'Customers who compare the two now see the difference. You compete on value, where a copycat cannot follow cheaply.'; } },
        { l: 'Do nothing and watch', good: .5, f: s => { add(s, 'conv', { m: .9 }, 4); return 'You lose some bargain hunters. No disaster, but nothing gained either.'; } }] },
    { id: 'friend', sk: 'sales', who: ['Tom Brennan', 'Gym owner and old friend'], cond: s => s.lvl === 1 && s.week > 1, title: 'A friend wants a deal',
      roll: (s, r) => ({ n: r.int(8, 14) }),
      text: (s, p) => '<p>A friend who runs a small gym wants <b>' + p.n + ' units</b>, but only at <b>half price</b>. "I will tell everyone about you," he says.</p>',
      opts: [
        { l: 'Agree to half price', good: 0, f: (s, p) => { const u = s.price * .5 - unitCost(s); s.cash += u * p.n; s.cum.profit += u * p.n; return u >= 0 ? 'You made ' + F.usd(u * p.n) + ' in total on a big order, and now others ask for the same price.' : 'You lost ' + F.usd(-u * p.n) + ' on the order. The promised referrals never came.'; } },
        { l: 'Offer 10% off, plus a free unit for every 5 customers he sends', good: 1, f: (s, p, r) => { if (r.chance(.7)) { const u = s.price * .9 - unitCost(s); s.cash += u * p.n; s.cum.profit += u * p.n; s.warm += 30; return 'He accepts. You earn ' + F.usd(u * p.n) + ' and his members start contacting you.'; } return 'He says no, with no hard feelings. You kept your price, which matters more than one order.'; } },
        { l: 'Refuse politely', good: .5, f: () => 'No sale, no loss. A fair counter-offer might have won the order.' }] },
    { id: 'hold', sk: 'fin', cond: s => s.lvl >= 2 && s.cash > 2500 && !s.held, title: 'Payment processor freezes your money',
      roll: (s, r) => ({ a: Math.round(s.cash * r.range(.25, .4)) }),
      text: (s, p) => '<p>Your payment processor flags your sudden sales growth as "unusual" and holds <b>' + F.usd(p.a) + '</b> of your money for review.</p>',
      opts: [
        { l: 'Send tracking numbers and supplier invoices straight away', good: 1, f: (s, p) => { s.cash -= p.a; s.held = { a: p.a, w: s.week + 1 }; return 'Good records speed everything up. The money is released next week.'; } },
        { l: 'Complain loudly about them on social media', good: 0, f: (s, p) => { s.cash -= p.a; s.held = { a: p.a, w: s.week + 4 }; return 'The review now takes four weeks. The lesson: never run with so little cash that one delay can stop you.'; } },
        { l: 'Wait quietly for the review to finish', good: .5, f: (s, p) => { s.cash -= p.a; s.held = { a: p.a, w: s.week + 3 }; return 'Released in three weeks. Until then you operate with less cash than you planned.'; } }] },
    { id: 'adban', sk: 'adapt', cond: s => cfg(s).ads && s.ad > 300, title: 'Ad account restricted',
      text: s => '<p>Your ad account is restricted by an automated check. Ads are your source for <b>' + Math.round((s.last ? s.last.adO / Math.max(1, s.last.orders) : 0) * 100) + '%</b> of orders.</p>',
      opts: [
        { l: 'Appeal properly and move your hours into content and outreach meanwhile', good: 1, f: s => { add(s, 'cpc', { m: 3 }, 2); add(s, 'reach', { m: 1.3 }, 4); return 'Two slow weeks for ads, then the account returns. Your other channels grew while you waited.'; } },
        { l: 'Open a second account against the platform rules', good: 0, f: (s, p, r) => { if (r.chance(.5)) { add(s, 'cpc', { m: 1.7 }, 99); return 'The platform links the accounts and penalizes you permanently. Every click now costs far more.'; } return 'It works, for now. Your business rests on a rule you are breaking.'; } },
        { l: 'Stop advertising completely', good: .5, f: s => { s.ad = 0; return 'Safe, but you have walked away from a channel that was earning money.'; } }] },
    { id: 'viral', sk: 'adapt', story: 'gymshark', cond: s => s.lvl >= 2 && s.week > 2, title: 'An influencer features your product',
      text: s => '<p>A popular creator posts about your product without being asked. Demand will roughly <b>triple for two weeks</b>.' + (cfg(s).inv ? ' You have ' + F.num(s.inv) + ' units in stock.' : '') + '</p>',
      opts: [
        { l: 'Take every order and promise normal delivery times', good: 0, f: s => { add(s, 'demand', { m: 2.8 }, 2); add(s, 'rep', { a: -4 }, 3); add(s, 'ref', { a: .04 }, 4); return 'Orders flood in and you cannot keep the promise. Late deliveries turn new fans into angry reviewers.'; } },
        { l: 'Take orders with honest, longer delivery dates and extra service hours', good: 1, f: s => { add(s, 'demand', { m: 2.4 }, 2); add(s, 'rep', { a: 1 }, 3); return 'A little demand is lost to the longer wait. Everyone who orders gets exactly what you promised.'; } },
        { l: 'Raise the price 25% while it lasts', good: .5, f: s => { s.price = Math.round(s.price * 1.25); add(s, 'demand', { m: 2.2 }, 2); add(s, 'rep', { a: -1.5 }, 3); return 'More profit per order this fortnight. Some new visitors notice the jump and remember it.'; } }] },
    { id: 'cost', sk: 'sales', who: ['Wei Zhang', 'Your supplier'], story: 'netflix', cond: s => s.lvl >= 2 && !cfg(s).inv, title: 'Supplier raises prices',
      text: () => '<p>Your supplier raises its price to you by <b>15%</b> for at least the next 8 weeks.</p>',
      opts: [
        { l: 'Raise your price 8% and tell customers what they get for it', good: 1, f: s => { add(s, 'cost', { m: 1.15 }, 8); s.price = Math.round(s.price * 1.08); return 'Almost nobody leaves. A price rise with a reason is accepted far more easily than one without.'; } },
        { l: 'Absorb the cost and change nothing', good: .5, f: s => { add(s, 'cost', { m: 1.15 }, 8); return 'Customers are happy. Your profit per order just shrank and nobody thanked you.'; } },
        { l: 'Switch to an unknown, cheaper supplier', good: 0, f: s => { add(s, 'cost', { m: .9 }, 8); add(s, 'ref', { a: .07 }, 8); add(s, 'rep', { a: -1.2 }, 8); return 'Cheaper, and worse. Returns and complaints cost far more than you saved.'; } }] },
    { id: 'bigorder', sk: 'fin', who: ['Linda Park', 'Buyer for a retail chain'], story: 'lego', cond: s => cfg(s).inv && s.inv > 300, title: 'A retailer wants a large order',
      roll: s => ({ n: Math.round(s.inv * .6) }),
      text: (s, p) => '<p>A retail chain wants <b>' + F.num(p.n) + ' units</b> at 30% below your price, paying <b>in 8 weeks</b>. That is ' + F.usd(p.n * s.price * .7) + ' of sales, and most of your stock.</p>',
      opts: [
        { l: 'Accept as offered', good: s => s.cash > 25000 ? .5 : 0, f: (s, p) => { s.inv -= p.n; s.recv.push({ a: p.n * s.price * .7, w: s.week + 8 }); return 'A big sale on paper. Your stock is gone, the cash arrives in 8 weeks, and your own customers find empty shelves.'; } },
        { l: 'Accept only with 50% paid now', good: 1, f: (s, p, r) => { if (r.chance(.65)) { const a = p.n * s.price * .7; s.inv -= p.n; s.cash += a * .5; s.recv.push({ a: a * .5, w: s.week + 8 }); return 'They agree. Half the money arrives now, which pays for replacement stock.'; } return 'They walk away. You kept your stock and your cash position, which is worth more than a sale you cannot fund.'; } },
        { l: 'Decline', good: .5, f: () => 'You keep serving your own customers. A deposit might have made the deal work.' }] }
  ];

  /* ---------- Uday's coaching: questions, not answers ---------- */
  function advise(s) {
    if (!s.last || s.week < s.tipAt) return;
    const L = s.last, r = s.price / perceived(s), c = cfg(s), gp = gpOrder(s);
    let t = null;
    if (L.short > .15) t = 'Customers needed ' + L.need.toFixed(0) + ' hours of help and got ' + L.cap + '. What happens to trust when messages go unanswered?';
    else if (c.inv && L.lost > 0) t = 'You ran out of stock and lost ' + L.lost + ' orders. How many units do you sell in the weeks a delivery takes?';
    else if (r < .5) t = 'You sell easily but keep ' + F.usd(gp) + ' per order. What would a 15% higher price do to that number?';
    else if (r > 1) t = 'People visit, look and leave. Is the price too high for what they feel they get, or is the offer too weak for the price?';
    else if (c.ads && L.cac > gp && L.cac > 0) t = 'An ad customer costs ' + F.usd(L.cac) + ' and the first order earns ' + F.usd(gp) + '. Where will the difference come from?';
    else if (s.warm < 15 && s.hrs.out >= 12) t = 'You have already spoken to nearly everyone you know. Where will next month\'s visitors come from?';
    else if (c.ads && s.ad === 0 && s.week > 3) t = 'You have cash and an offer that sells. What is stopping you from testing a small ad budget?';
    else if (LST.eval(s).empty && s.week > 2) t = 'Your listing is still blank. Customers read your title and description before they pay. What does yours say about you?';
    else if (LST.eval(s).hype || LST.eval(s).fake) t = 'Your listing makes a promise your business cannot keep. Where does that end up: in refunds or in reviews?';
    else if (c.retain && s.email === 0 && s.week > 3) t = 'You have ' + F.num(s.cust) + ' past customers. How are you reaching them again?';
    if (t) { s.tipAt = s.week + 3; uday.tip(t, 'thinking'); }
  }

  /* ---------- UI ---------- */
  function mount(root, s, api, L) {
    const c = L.sim, wrap = h('div', { class: 'sim' });
    let busy = false, tab = 'admin';
    BW.put(root, wrap);

    function pickProduct() {
      BW.put(wrap, h('div', { class: 'brief' },
        h('div', { class: 'card hero' }, uday.face('thinking', 96), h('h1', { text: 'What will you sell?' }), h('p', { class: 'muted', text: 'This choice stays with you through all four Online Store levels. Each product is a different kind of business.' })),
        PRODUCTS.map(P => h('div', { class: 'card col' },
          h('div', { class: 'row between' }, h('h3', { text: P.name }), ui.btn('Choose', () => { BW.save.d.product = s.prod = P.id; setup(s); api.save(); render(); }, 'primary sm')),
          h('p', { class: 'muted', text: P.desc }),
          h('div', { class: 'kpis' }, ui.kpi('Supplier price', F.usd(P.cost)), ui.kpi('Typical shop price', F.usd(P.val * .62)), ui.kpi('Repeat buying', P.rep > .012 ? 'High' : P.rep > .008 ? 'Medium' : 'Low'), ui.kpi('Refund rate', F.pct(P.ref, 0)))))));
    }

    function leverCard() {
      return h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Your offer' }), h('span', { class: 'pill y', text: 'Value: ' + F.usd(perceived(s)) })),
        LEVERS.map((Lv, i) => h('div', { class: 'lever' },
          h('div', { class: 'lever-h' }, h('b', { text: Lv.k }), h('span', { class: 'muted small', text: Lv.eq })),
          ui.seg(Lv.lv.map((x, j) => ({ v: j, l: x[0], tip: Lv.d[j] + (x[1] ? ' One-time ' + F.usd(x[1]) + '.' : '') + (x[2] ? ' +' + F.usd2(x[2]) + ' per order.' : '') })), s.offer[i], j => setLever(i, j)),
          h('div', { class: 'muted small', style: { marginTop: '5px' }, text: Lv.d[s.offer[i]] + (Lv.lv[s.offer[i]][2] ? ' Costs ' + F.usd2(Lv.lv[s.offer[i]][2]) + ' per order.' : '') }))));
    }

    /* the player writes the page: title, description, keywords. Scored live by LST.eval */
    const EXAMPLE = { fit: ['Home Resistance Band Kit, 5 Bands for Full Body Workout', 'Train anywhere with five resistance bands and a carry bag. Light enough to travel, strong enough for a full body workout at home. You get a simple guide to start today. Order now and train without a gym.', 'resistance bands, home workout, fitness, full body workout, portable'],
      brew: ['Pour-Over Coffee Kit with Fresh Beans for Smooth Cafe Taste', 'Brew smooth, fresh coffee in your own kitchen. The set includes a dripper, filters and a bag of beans, so you can start the same day. You control the flavor, from first cup to last. Try it and taste the difference.', 'pour-over coffee, coffee kit, fresh beans, brew at home, cafe coffee'],
      desk: ['Adjustable Ergonomic Laptop Stand for Better Posture', 'Raise your screen to eye level and take the strain off your neck and back. This stand is adjustable, folds flat and has a non-slip grip. You can set it up in seconds. Add it to your desk today.', 'laptop stand, ergonomic, posture, back pain, work from home'] };
    function listingCard() {
      const l = s.listing || (s.listing = { title: '', desc: '', kw: '' }), meter = h('div'), tips = h('div', { class: 'col', style: { gap: '4px', marginTop: '8px' } });
      const paint = () => {
        const e = LST.eval(s); meter.textContent = ''; tips.textContent = '';
        BW.put(meter, h('div', { class: 'row between' }, h('b', { text: 'Listing quality: ' + e.score + ' / 100' }), h('span', { class: 'pill ' + (e.score >= 70 ? 'g' : e.score >= 45 ? 'y' : 'r'), text: e.empty ? 'Blank: default page' : e.score >= 70 ? 'Strong' : e.score >= 45 ? 'Okay' : 'Weak' })), ui.bar(e.score / 100, e.score >= 70 ? 'g' : e.score >= 45 ? '' : 'r'));
        BW.put(tips, e.rows.filter(r => !r.ok).slice(0, 4).concat(e.rows.filter(r => r.ok).slice(0, 2)).map(r => h('div', { class: 'small', style: { color: r.ok ? '#0d7a4b' : '#a8670a' }, text: (r.ok ? 'OK. ' : 'Improve. ') + r.t })));
      };
      const bind = (el, k) => { el.addEventListener('input', () => { l[k] = el.value; paint(); }); el.addEventListener('change', () => { api.save(); if (tab === 'site') render(); }); return el; };
      const t = bind(h('input', { class: 'input', type: 'text', maxlength: 90, placeholder: 'Product title, for example: ' + EXAMPLE[s.prod][0].slice(0, 28) + '...', value: l.title }), 'title');
      const d = bind(h('textarea', { class: 'input', rows: 4, maxlength: 600, placeholder: 'Describe it for the customer: what it does for them, what is included, what to do next.', style: { resize: 'vertical', width: '100%' } }), 'desc'); d.value = l.desc;
      const k = bind(h('input', { class: 'input', type: 'text', maxlength: 140, placeholder: 'Keywords people search, separated by commas', value: l.kw }), 'kw');
      paint();
      return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Your product page' }), h('span', { class: 'muted small', text: 'You write it. The market reads it.' })),
        h('div', { class: 'muted small', text: 'A clear title and honest description lift conversion. Good keywords bring free search visitors. Promises you cannot keep cost refunds and trust.' }),
        h('label', { class: 'lbl', text: 'Title' }), t, h('label', { class: 'lbl', text: 'Description' }), d, h('label', { class: 'lbl', text: 'Keywords' }), k, meter, tips,
        h('div', { class: 'row wrap' }, ui.btn('Show me an example', () => { const e = EXAMPLE[s.prod]; s.listing = { title: e[0], desc: e[1], kw: e[2] }; api.save(); render(); }, 'sm ghost'), ui.btn('Clear', () => { s.listing = { title: '', desc: '', kw: '' }; api.save(); render(); }, 'sm ghost')));
    }
    function setLever(i, j) {
      const x = LEVERS[i].lv[j];
      if (i === 0 && j >= 1 && s.cust < 10) return ui.toast('You need 10 customers before you have reviews to show.', 'bad');
      if (j > s.paid[i]) {
        let cost = 0; for (let k = s.paid[i] + 1; k <= j; k++) cost += LEVERS[i].lv[k][1];
        if (cost > s.cash) return ui.toast('That needs ' + F.usd(cost) + ' up front. You have ' + F.usd(s.cash) + '.', 'bad');
        s.cash -= cost; s.paid[i] = j;
        if (cost) ui.toast('Paid ' + F.usd(cost) + ' for ' + x[0], 'good');
      }
      s.offer[i] = j; api.save(); render();
    }

    function priceCard() {
      const P = prod(s), info = h('div', { class: 'row between small' }), val = h('b', { class: 'big goldt' });
      const upd = () => {
        const r = s.price / perceived(s);
        val.textContent = F.usd(s.price);
        info.textContent = '';
        BW.put(info, h('span', { class: 'pill ' + (r < .7 ? 'g' : r < .95 ? 'y' : 'r'), text: r < .45 ? 'Feels like a steal' : r < .7 ? 'Feels like a great deal' : r < .95 ? 'Feels fair' : r < 1.2 ? 'Feels expensive' : 'Feels overpriced' }),
          h('span', { class: 'muted', text: 'You keep about ' + F.usd2(gpOrder(s)) + ' per order' }));
      };
      const sl = h('input', { type: 'range', min: Math.ceil(P.cost + 2), max: Math.round(P.val * 2.4), step: 1, value: s.price, oninput: e => { s.price = +e.target.value; upd(); }, onchange: () => api.save() });
      upd();
      return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Price' }), val), sl, info);
    }

    function hoursCard() {
      const left = h('span', { class: 'pill' }), rows = [['out', 'Outreach'], ['con', 'Content'], ['svc', 'Customer service']];
      const upd = () => { left.textContent = 'Unused: ' + (40 - s.hrs.out - s.hrs.con - s.hrs.svc) + ' h'; };
      upd();
      return h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Your 40 hours this week' }), left),
        rows.map(rw => {
          const b = h('b', { text: s.hrs[rw[0]] + ' h' });
          return h('div', { class: 'slider-row' }, h('span', { text: rw[1] }), h('input', { type: 'range', min: 0, max: 40, step: 1, value: s.hrs[rw[0]], oninput: e => {
            let v = +e.target.value; const others = s.hrs.out + s.hrs.con + s.hrs.svc - s.hrs[rw[0]];
            if (v + others > 40) { v = 40 - others; e.target.value = v; }
            s.hrs[rw[0]] = v; b.textContent = v + ' h'; upd();
          }, onchange: () => api.save() }), b);
        }),
        h('div', { class: 'muted small', text: 'People you know and have not contacted yet: ' + F.num(s.warm) + '. Audience following your content: ' + F.num(s.aud) + '.' + (s.last ? ' Service needed last week: ' + s.last.need.toFixed(0) + ' h.' : '') }));
    }

    function adsCard() {
      const b = h('b', { text: F.usd(s.ad) + ' / week' });
      return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Paid ads' }), b),
        h('input', { type: 'range', min: 0, max: Math.round(c.sat * 1.5), step: c.sat >= 9000 ? 100 : 50, value: s.ad, oninput: e => { s.ad = +e.target.value; b.textContent = F.usd(s.ad) + ' / week'; }, onchange: () => api.save() }),
        s.last && s.last.cac ? h('div', { class: 'muted small', text: 'Last week: ' + s.last.adO.toFixed(0) + ' ad customers at ' + F.usd2(s.last.cac) + ' each.' }) : h('div', { class: 'muted small', text: 'Clicks get more expensive the more you spend on the same audience.' }),
        c.upsell ? h('div', { class: 'row between' }, h('span', { text: 'Checkout upsell (about 1 in 5 buyers add it)' }), ui.seg([{ v: false, l: 'Off' }, { v: true, l: 'On' }], s.upsell, v => { s.upsell = v; api.save(); render(); })) : null);
    }

    function stockCard() {
      const P = prod(s), wk = s.last ? s.last.orders + s.last.lost : 0, lead = s.staff.ops ? 2 : 3, base = P.cost * .72;
      return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Stock' }), h('span', { class: 'pill ' + (wk && s.inv < wk * lead ? 'r' : 'g'), text: F.num(s.inv) + ' units' + (wk ? ' / ' + (s.inv / wk).toFixed(1) + ' weeks' : '') })),
        s.po.length ? h('div', { class: 'small', text: 'On the way: ' + s.po.map(o => F.num(o.q) + ' units in ' + (o.w - s.week) + ' wk').join(', ') }) : h('div', { class: 'muted small', text: 'Nothing on order. Delivery takes ' + lead + ' weeks.' }),
        h('div', { class: 'seg' }, TIERS[s.lvl].map((q, i) => { const u = base * (1 - DISC[i]), tot = q * u;
          return h('button', { class: 'seg-b', type: 'button', title: F.usd2(u) + ' per unit', onclick: () => {
            if (tot > s.cash + (c.loan - s.loan)) return ui.toast('You cannot fund ' + F.usd(tot) + ', even with your credit line.', 'bad');
            s.cash -= tot; if (s.cash < 0) { s.loan -= s.cash; s.cash = 0; }
            s.po.push({ q: q, c: +u.toFixed(3), w: s.week + lead }); api.save(); render(); ui.toast('Ordered ' + F.num(q) + ' units for ' + F.usd(tot), 'good');
          } }, h('b', { text: F.num(q) }), h('div', { class: 'muted small', text: F.usd(tot) + (DISC[i] ? ' (-' + DISC[i] * 100 + '%)' : '') })); })));
    }

    function teamCard() {
      const cnt = (k, name, wage, note) => h('div', { class: 'row between' }, h('div', null, h('div', { text: name }), h('div', { class: 'muted small', text: F.usd(wage) + ' / week each. ' + note })),
        h('div', { class: 'row' }, ui.btn('-', () => { if (s.staff[k] > 0) { s.staff[k]--; api.save(); render(); } }, 'sm'), h('b', { text: s.staff[k], style: { minWidth: '18px', textAlign: 'center' } }),
          ui.btn('+', () => { if (k === 'ops' && s.staff.ops >= 1) return; s.staff[k]++; api.save(); render(); }, 'sm')));
      return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Team' })),
        cnt('sup', 'Support assistants', 520, 'Each adds 38 service hours.'), cnt('ops', 'Operations manager', 680, 'Delivery in 2 weeks. The business can run without you.'));
    }

    function growthCard() {
      const b = h('b', { text: F.usd(s.brandSpend) + ' / week' }), setup = [0, 1500, 5000];
      return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Retention and brand' }), h('span', { class: 'pill', text: 'Brand strength ' + s.brand.toFixed(1) + ' / 5' })),
        h('div', { class: 'row between' }, h('span', { text: 'Customer email program' }), ui.seg([{ v: 0, l: 'None' }, { v: 1, l: 'Newsletter', tip: 'Setup $1,500, then $60 a week' }, { v: 2, l: 'Loyalty program', tip: 'Setup $5,000, then $150 a week' }], s.email, v => {
          if (v > (s.emailPaid || 0)) { const cost = setup[v] - setup[s.emailPaid || 0]; if (cost > s.cash) return ui.toast('Setup costs ' + F.usd(cost) + '.', 'bad'); s.cash -= cost; s.emailPaid = v; ui.toast('Paid ' + F.usd(cost) + ' setup', 'good'); }
          s.email = v; api.save(); render();
        })),
        h('div', { class: 'row between' }, h('span', { text: 'Brand building' }), b),
        h('input', { type: 'range', min: 0, max: 5000, step: 250, value: s.brandSpend, oninput: e => { s.brandSpend = +e.target.value; b.textContent = F.usd(s.brandSpend) + ' / week'; }, onchange: () => api.save() }));
    }

    function reportCard() {
      const L = s.last, row = (a, v, cls) => [h('span', { class: cls || '', text: a }), h('span', { class: cls || '', text: v })];
      if (!L) return h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Weekly report' })), h('p', { class: 'muted', text: 'Set your offer, price and hours on the left, then run your first week.' }));
      const src = (L.src || [0, 0, 0, 0]).concat(0), tot = src[0] + src[1] + src[2] + src[3] + (src[4] || 0) || 1, pc = i => Math.round((src[i] || 0) / tot * 100) + '%';
      return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Week ' + s.week + ' report' }), h('span', { class: 'pill ' + (L.profit >= 0 ? 'g' : 'r'), text: (L.profit >= 0 ? 'Profit ' : 'Loss ') + F.usd(Math.abs(L.profit)) })),
        h('div', { class: 'report' }, row('Sales (' + L.orders + ' orders)', F.usd(L.rev)), row('Product and delivery', F.usd(-L.cogs)), row('Payment fees', F.usd(-L.fees)), row('Refunds', F.usd(-L.refunds)),
          L.ad ? row('Advertising', F.usd(-L.ad)) : null, L.wages ? row('Wages', F.usd(-L.wages)) : null, L.fixed ? row('Tools and programs', F.usd(-L.fixed)) : null, L.interest > .5 ? row('Loan interest', F.usd(-L.interest)) : null,
          row('Profit this week', F.usd(L.profit), 't')),
        h('div', { class: 'muted small', text: 'Orders came from: outreach ' + pc(0) + ', content ' + pc(1) + ', ads ' + pc(2) + ', repeat customers ' + pc(3) + ', search ' + pc(4) + '.' + (L.lost ? ' Lost ' + L.lost + ' orders: out of stock.' : '') }));
    }

    const SITE = { fit: ['FitLoop', 'Home Resistance Band Kit', 'Train anywhere. Five bands, one bag.'], brew: ['BrewNest', 'Pour-Over Coffee Kit', 'Cafe-quality coffee in your own kitchen.'], desk: ['DeskMate', 'Ergonomic Laptop Stand', 'Sit straighter. Work longer. Hurt less.'] };
    const ART = {
      fit: '<svg viewBox="0 0 120 120" width="170"><g fill="none" stroke-width="9" stroke-linecap="round"><ellipse cx="60" cy="60" rx="44" ry="20" stroke="#fb7185"/><ellipse cx="60" cy="60" rx="44" ry="20" stroke="#34d399" transform="rotate(60 60 60)"/><ellipse cx="60" cy="60" rx="44" ry="20" stroke="#60a5fa" transform="rotate(120 60 60)"/></g></svg>',
      brew: '<svg viewBox="0 0 120 120" width="170"><path d="M34 30h52l-18 34H52z" fill="#fff" stroke="#7c4a21" stroke-width="5" stroke-linejoin="round"/><path d="M40 66h40v30a10 10 0 0 1-10 10H50a10 10 0 0 1-10-10z" fill="#7c4a21"/><path d="M80 74h10a9 9 0 0 1 0 18H80" fill="none" stroke="#7c4a21" stroke-width="5"/><path d="M52 14q6 6 0 12M66 12q6 6 0 12" fill="none" stroke="#b08968" stroke-width="4" stroke-linecap="round"/></svg>',
      desk: '<svg viewBox="0 0 120 120" width="170"><path d="M22 52l70-18 8 6-72 20z" fill="#334155"/><path d="M28 60l72-20v6L30 66z" fill="#94a3b8"/><path d="M40 62l-8 38h56l-8-48" fill="none" stroke="#475569" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/></svg>'
    };
    function tabsRow() {
      return h('div', { class: 'tabs' }, [['admin', 'Backend: your admin panel'], ['site', 'Frontend: what customers see']].map(t => h('button', { class: 'tab' + (tab === t[0] ? ' on' : ''), type: 'button', onclick: () => { tab = t[0]; BW.sfx('tick'); render(); } }, t[1])));
    }
    /* The storefront is drawn from the same state as the admin panel, so every backend change shows here. */
    function siteView(runBtn) {
      const N = SITE[s.prod], r = s.price / perceived(s), rating = (2.4 + s.rep / 100 * 2.5).toFixed(1), o = s.offer;
      const badge = (on, t) => h('span', { class: on ? '' : 'off', text: t });
      const thoughts = [
        r > 1.05 ? ['Nora', 'angry', F.usd(s.price) + ' for this? I can find it cheaper somewhere else.'] : r < .5 ? ['Nora', 'happy', 'Only ' + F.usd(s.price) + '? I would have paid more. Adding it to my cart.'] : ['Nora', 'ok', F.usd(s.price) + ' seems about right for what I get.'],
        o[0] === 0 ? ['Imran', 'sly', 'No reviews, no guarantee. Is this shop even real?'] : o[0] === 1 ? ['Imran', 'ok', 'Other people seem happy with it. But what if it does not work for me?'] : ['Imran', 'happy', 'A money-back guarantee. So I cannot really lose.'],
        o[1] === 0 ? ['Chloe', 'angry', 'Two weeks for delivery? I need it this month.'] : o[1] >= 2 ? ['Chloe', 'happy', 'Here in a couple of days. Perfect.'] : ['Chloe', 'ok', 'A week is fine, I suppose.'],
        o[2] === 0 && o[3] === 0 ? ['Owen', 'ok', 'It is just the product. Will I work out how to use it?'] : ['Owen', 'happy', 'It comes with extras and help getting started. Nice.']
      ];
      const revs = [];
      if (s.last && s.last.short > .1) revs.push(['Paula R.', 'angry', '1/5. Asked a question four days ago. Still no answer.']);
      if (s.last && s.last.lost > 0) revs.push(['Devon K.', 'angry', '2/5. "Out of stock" after I had already decided to buy.']);
      if (s.rep >= 70) revs.push(['Hannah M.', 'happy', '5/5. Exactly as described, and they answered within the hour.']);
      if (o[1] >= 2) revs.push(['Luis G.', 'happy', '5/5. Arrived faster than promised.']);
      if (s.rep < 45) revs.push(['Kim T.', 'angry', '1/5. Would not order again.']);
      if (!revs.length) revs.push(['Alex P.', 'ok', '4/5. Does the job.']);
      return h('div', { class: 'col' },
        h('div', { class: 'browser' },
          h('div', { class: 'browser-bar' }, h('i'), h('i'), h('i'), h('div', { class: 'browser-url', text: 'https://www.' + N[0].toLowerCase() + '.shop/products/' + s.prod })),
          h('div', { class: 'site-nav' }, h('div', { text: N[0] }), h('div', null, h('span', { text: 'Shop' }), h('span', { text: 'Reviews' }), h('span', { text: 'Help' }), h('span', { text: 'Cart (0)' }))),
          h('div', { class: 'site-hero' }, h('div', { class: 'site-img', html: ART[s.prod] }),
            h('div', null, h('h2', { text: (s.listing && s.listing.title.trim()) || N[1] }), h('div', { style: { color: '#55607a' }, text: (s.listing && s.listing.desc.trim()) || N[2] }),
              h('div', { style: { marginTop: '8px' } }, s.cust >= 10 && o[0] >= 1 ? h('span', { class: 'site-stars', text: rating + ' / 5  (' + F.num(s.cust) + ' customers)' }) : h('span', { style: { color: '#9aa5bd' }, text: 'No reviews shown' })),
              h('div', { class: 'site-price', text: F.usd(s.price) }),
              h('div', { class: 'site-badges' }, badge(o[0] >= 2, o[0] >= 3 ? 'Results or refund + 1-year warranty' : o[0] === 2 ? '30-day money-back guarantee' : 'No guarantee'), badge(o[1] > 0, 'Delivery: ' + LEVERS[1].lv[o[1]][0]),
                badge(o[2] > 0, o[2] > 0 ? 'Includes: ' + LEVERS[2].lv[o[2]][0] : 'No setup help'), badge(o[3] > 0, o[3] > 0 ? 'Bonus: ' + LEVERS[3].lv[o[3]][0] : 'No bonuses'), s.upsell ? badge(true, 'Add-on offered at checkout') : null),
              h('button', { class: 'site-buy', type: 'button', onclick: () => ui.toast('About ' + F.pct(convBase(s), 1) + ' of visitors click this and finish paying.', 'good') }, 'Add to cart'))),
          h('div', { class: 'site-rev' }, revs.slice(0, 4).map(x => h('div', { class: 'rv' }, BW.avatar(x[0], 34, x[1]), h('div', null, h('b', { text: x[0] }), h('div', { text: x[2] })))))),
        BW.sitetext.store(s),
        h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'What four visitors are thinking right now' }), h('span', { class: 'muted small', text: 'Change the offer in the backend, then look again' })),
          h('div', { class: 'grid2' }, thoughts.map(t => h('div', { class: 'think' }, BW.avatar(t[0], 40, t[1]), h('div', null, h('b', { text: t[0] }), h('div', { text: t[2] })))))),
        h('div', { class: 'runbar' }, runBtn));
    }

    function render() {
      wrap.textContent = '';
      if (!s.prod) return pickProduct();
      const g = c.goal, gv = goalValue(s), L = s.last, gp = gpOrder(s), ltv = gp * (1 + prod(s).rep * retain(s) * 26);
      const gname = { profit: 'Total profit', cash: 'Cash after debt', networth: 'Net worth', valuation: 'Business value' }[g.type];
      const runBtn = ui.btn('Run week ' + (s.week + 1), () => run(1), 'primary lg', 'arrow');
      BW.put(wrap, 
        h('div', { class: 'card goal' },
          h('div', null, h('div', { class: 'lbl', text: 'Week' }), h('div', { class: 'big', text: s.week + ' / ' + s.weeks })),
          h('div', null, h('div', { class: 'row between' }, h('span', { class: 'lbl', text: gname }), h('b', { text: F.usd(gv) + ' of ' + F.usd(g.v) })), ui.bar(gv / g.v, gv < 0 ? 'r' : '')),
          h('div', { style: { textAlign: 'right' } }, h('div', { class: 'lbl', text: 'Cash' }), h('div', { class: 'big ' + (s.cash < 0 ? 'down' : 'goldt'), text: F.usd(s.cash) }))),
        tabsRow(),
        tab === 'site' ? siteView(runBtn) : h('div', { class: 'sim-grid' },
          h('div', { class: 'col' }, leverCard(), listingCard(), priceCard(), hoursCard(), c.ads ? adsCard() : null, c.inv ? stockCard() : null, c.staff ? teamCard() : null, c.retain ? growthCard() : null),
          h('div', { class: 'col' },
            h('div', { class: 'kpis' },
              ui.kpi('Orders', L ? F.num(L.orders) : '-'), ui.kpi('Conversion', L ? F.pct(L.conv, 2) : '-'), ui.kpi('Visitors', L ? F.num(L.visitors) : '-'),
              ui.kpi('Reputation', s.rep.toFixed(0) + ' / 100', s.rep < 45 ? 'down' : s.rep > 70 ? 'up' : ''), ui.kpi('Customers', F.num(s.cust)),
              c.ads ? ui.kpi('CAC', L && L.cac ? F.usd2(L.cac) : '-') : null, c.ads ? ui.kpi('LTV : CAC', L && L.cac ? (ltv / L.cac).toFixed(1) : '-', L && L.cac ? (ltv / L.cac >= 3 ? 'up' : ltv / L.cac < 1.5 ? 'down' : '') : '') : null,
              c.loan ? ui.kpi('Debt (24%)', F.usd(s.loan), s.loan > 0 ? 'down' : '', 'limit ' + F.usd(c.loan)) : null,
              g.type === 'valuation' ? ui.kpi('Buyer multiple', (() => { const q = recent(s); return multiple(s, q.repShare, q.adShare).toFixed(1) + 'x'; })()) : null),
            h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: gname + ' over time' }), s.held ? h('span', { class: 'pill r', text: F.usd(s.held.a) + ' frozen' }) : null),
              ui.chart([{ data: [g.type === 'profit' ? 0 : s.hist.length ? s.hist[0].g : gv].concat(s.hist.map(x => x.g)), color: '#f6b93b', fill: 'rgba(246,185,59,.25)' }], { goal: g.v })),
            reportCard(),
            s.loan > 0 && s.cash > 0 ? h('div', { class: 'card row between' }, h('span', { text: 'You owe ' + F.usd(s.loan) + ' at 24% yearly interest.' }), ui.btn('Repay ' + F.usd(Math.min(s.cash, s.loan)), () => { const a = Math.min(s.cash, s.loan); s.cash -= a; s.loan -= a; api.save(); render(); }, 'sm')) : null,
            h('div', { class: 'runbar' }, runBtn))));
      runBtn.disabled = busy;
    }

    async function run() {
      if (busy) return; busy = true;
      uday.untip();
      step(s); api.save(); BW.sfx(s.last.profit >= 0 ? 'coin' : 'tick');
      render();
      if (s.pend) { await BW.events.show(s, EVENTS, api); render(); }
      const out = outcome(s);
      busy = false;
      if (out) return api.finish(out);
      render(); advise(s); api.save();
    }

    render();
    if (s.pend) { busy = true; BW.events.show(s, EVENTS, api).then(() => { busy = false; const out = outcome(s); if (out) api.finish(out); else render(); }); }
    return () => uday.untip();
  }

  BW.sims.store = { init: init, step: step, outcome: outcome, mount: mount, goalValue: goalValue, setup: setup };
})(window.BW);
