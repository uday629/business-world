/* Business World - Factory simulation (levels 8-10). One turn = one month.
   Real manufacturing economics: fixed vs variable cost, contribution margin, break-even,
   bottlenecks (Goldratt), quality and lean (Toyota), supplier risk, big-buyer power, debt for machines. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, clamp = BW.clamp, ui = BW.ui, uday = BW.uday;
  const cfg = s => BW.LEVELS[s.lvl - 1].sim;
  const SUP = {
    local: { name: 'Local supplier', f: 1, d: .02, note: 'Reliable and more expensive.' },
    lin: { name: 'Lin\'s factory', f: .82, d: .03, note: 'Cheapest. Quality can quietly slip.', who: 'Lin Wei' },
    imp: { name: 'Import via KimLine', f: .82, d: .035, note: 'Cheap, but freight costs swing.', who: 'Shii Kim' }
  };
  BW.facSup = SUP; /* exposed so the audit tool can try other supplier prices */
  const QC = [0, .6, 1.2, 2], MT = [0, .5, 1];

  const rnd = (s, k) => Math.round(cfg(s).cap * k);
  const crewCost = s => { const c = cfg(s); return s.lines * c.crew * c.wage * (s.wm || 1) * (s.shifts + (s.shifts === 3 ? .15 : 0)); };
  const fixed = s => { const c = cfg(s); return crewCost(s) + s.lines * c.over * (1 + MT[s.maint] * .25) + s.debt * s.rate / 12; };
  const matCost = s => { const c = cfg(s), S = SUP[s.sup]; return c.mat * (s.hedge > 0 ? s.hedgeAt : s.mat) * S.f * (s.sup === 'imp' ? s.freight : 1); };
  const varCost = s => matCost(s) + cfg(s).price * .015 * QC[s.qc];
  const capL = s => cfg(s).cap * (s.cm || 1), maxCap = s => s.lines * s.shifts * capL(s);
  const margin = s => s.price - varCost(s);
  const breakEven = s => margin(s) > 0 ? fixed(s) / margin(s) : Infinity;
  function valuation(s) {
    const a = s.hist.slice(-3); if (a.length < 2) return 0;
    const p = a.reduce((x, y) => x + y.ebitda, 0) / a.length; if (p <= 0) return 0;
    const share = a.reduce((x, y) => x + y.czRev, 0) / Math.max(1, a.reduce((x, y) => x + y.rev, 0));
    let m = clamp(5.5 + (s.rep - 50) / 25 - (share > .5 ? 1.5 : 0), 2.5, 8);
    if (cfg(s).ipo) m *= 2.2;
    s.mult = m;
    return p * 12 * m;
  }
  const recv = s => s.recv.reduce((a, x) => a + x.amt, 0);
  const total = s => s.cash + recv(s) + s.inv * varCost(s) * .6 + s.lines * cfg(s).lineCost * .25 + valuation(s) - s.debt;
  const ratio = s => total(s) / s.start;

  function init(L, seed, save) {
    const c = L.sim, r = new BW.RNG(seed);
    const s = { t: 'factory', lvl: L.id, month: 0, months: c.months, cash: c.cash, start: c.cash, debt: 0, rate: .08, lines: c.lines, building: [], shifts: 1,
      price: c.price, plan: rnd({ lvl: L.id }, c.lines * .8), sup: 'local', fade: 0, qc: 1, maint: 1, inv: 0, rep: 50, mat: 1, freight: 1, hedge: 0, hedgeAt: 1,
      cz: null, war: 0, recv: [], strike: 0, hist: [], notes: [], used: [], pend: null, good: 0, bad: 0, tipAt: 0, neg: 0, rs: 0, grow: 1 };
    s.rs = r.s;
    if (BW.mapfx) BW.mapfx.start(s, save);
    return s;
  }

  function step(s) {
    const r = new BW.RNG(s.rs), c = cfg(s), notes = s.notes = [];
    s.month++;
    // markets for materials and freight drift and revert
    s.mat = clamp(s.mat * Math.exp(r.gauss() * .05 + (1 - s.mat) * .08), .6, 1.9);
    s.freight = clamp(s.freight * Math.exp(r.gauss() * .08 + (1 - s.freight) * .12), .7, 3);
    if (s.hedge > 0) s.hedge--;
    s.building = s.building.filter(b => { if (b <= s.month) { s.lines++; notes.push(['A new production line is running.', 'g']); return false; } return true; });
    // capacity after breakdowns and strikes
    let capU = 0;
    for (let i = 0; i < s.lines; i++) { const down = r.chance(.09 - MT[s.maint] * .07); if (down) { s.cash -= c.over * .5; notes.push(['A machine broke down: one line lost 40% of the month.', 'r']); } capU += s.shifts * capL(s) * (down ? .6 : 1); }
    if (s.strike > 0) { capU *= .3; s.strike--; notes.push(['The strike continues. Output is down 70%.', 'r']); }
    const made = Math.round(Math.min(s.plan, capU));
    // quality: defects, caught before shipping or found by customers
    if (s.sup === 'lin' && s.qc < 2) s.fade = Math.min(.12, s.fade + .008);
    const defect = clamp(SUP[s.sup].d + (s.sup === 'lin' ? s.fade : 0) - s.qc * .006, .004, .3);
    const caught = Math.min(.96, .3 + s.qc * .22), bad = made * defect, scrap = bad * caught, shippedBad = bad - scrap;
    s.inv += made - scrap;
    // demand: retail responds to price, reputation, season, rivals' price wars
    const season = 1 + .12 * Math.sin((s.month + r.next()) / 12 * 6.283);
    const rival = s.war > 0 ? .62 : 1; if (s.war > 0) s.war--;
    s.grow *= 1 + c.growth / 12;
    const D = Math.round(c.demand * s.grow * Math.pow(c.price / s.price, 2.1) * (.7 + s.rep / 166) * season * rival * (BW.mapfx ? BW.mapfx.conv(s) : 1) * r.range(.9, 1.1));
    let sold = Math.min(s.inv, D); s.inv -= sold;
    let czSold = 0;
    if (s.cz) { czSold = Math.min(s.inv, s.cz.vol); s.inv -= czSold; if (czSold < s.cz.vol) { s.rep -= 3; s.cash -= (s.cz.vol - czSold) * s.cz.p * .1; notes.push(['Short on CheapZilla\'s order: penalty charged.', 'r']); } }
    const rev = sold * s.price, czRev = czSold * (s.cz ? s.cz.p : 0);
    if (czRev) s.recv.push({ amt: czRev, due: s.month + 3 });
    let cashIn = rev; s.recv = s.recv.filter(x => { if (x.due <= s.month) { cashIn += x.amt; return false; } return true; });
    // costs
    const warranty = shippedBad * s.price * .6, mats = made * matCost(s), qcCost = made * c.price * .015 * QC[s.qc];
    const fx = fixed(s), hold = s.inv * varCost(s) * .015;
    s.cash += cashIn - mats - qcCost - fx - warranty - hold;
    s.rep = clamp(s.rep + (shippedBad / Math.max(1, sold + czSold) < .01 ? 1.5 : -(shippedBad / Math.max(1, sold + czSold)) * 260) + (D > made * 1.3 ? -1 : 0), 0, 100);
    const ebitda = rev + czRev - mats - qcCost - (fx - s.debt * s.rate / 12) - warranty - hold;
    if (shippedBad > made * .04) notes.push(['Customers are returning faulty units: ' + F.num(shippedBad) + ' this month.', 'r']);
    if (D > made + s.inv * 1.2 && made >= capU * .95) notes.push(['Demand was ' + F.num(D) + ', you could make ' + F.num(capU) + '. Your bottleneck is capacity.', 'y']);
    s.hist.push({ cash: s.cash, rev: rev + czRev, czRev: czRev, ebitda: ebitda, made: made, D: D, defect: defect, val: 0 });
    s.hist[s.hist.length - 1].val = total(s);
    if (s.cash < 0) { s.neg++; notes.push(['Not enough cash to pay suppliers and wages.', 'r']); } else s.neg = 0;
    BW.events.roll(s, r, EVENTS, c.evp);
    s.rs = r.s;
  }

  function outcome(s) {
    const g = cfg(s).goal;
    if (s.neg >= 2) return { win: false, cause: 'cash', summary: 'Two months unable to pay wages and suppliers. Your lenders took the factory.' };
    if (s.month < s.months) return null;
    const v = total(s);
    if (v >= g.val) return { win: true, score: v >= g.val * 1.3 ? 1 : .6, summary: 'Factory valued at ' + F.usd(valuation(s)) + ' (' + (s.mult || 0).toFixed(1) + 'x yearly profit' + (cfg(s).ipo ? ', public market price' : '') + '), cash ' + F.usd(s.cash) + ', debt ' + F.usd(s.debt) + '. Total ' + F.usd(v) + '.' };
    return { win: false, cause: s.rep < 35 ? 'quality' : valuation(s) <= 0 ? 'profit' : 'val', summary: 'Time is up. Everything you own in the factory is worth ' + F.usd(v) + '. The goal was ' + F.usd(g.val) + '.' };
  }

  /* ---------- events ---------- */
  const K = s => cfg(s).price * cfg(s).cap;
  const EVENTS = [
    { id: 'czdeal', sk: 'fin', who: ['Bald Man', 'Founder, CheapZilla', 'laughing'], cond: s => !s.cz && s.month > 1, title: 'CheapZilla wants to buy in bulk',
      roll: (s, r) => ({ vol: Math.round(maxCap(s) * r.range(.5, .8)), p: Math.round(s.price * r.range(.68, .78) * 100) / 100 }),
      text: (s, p) => '<p>"I will take <b>' + F.num(p.vol) + ' units every month</b> at <b>' + F.usd2(p.p) + '</b> each. We pay in 90 days. Miss a delivery and we charge a penalty."</p><p>Your cost per unit right now is about ' + F.usd2(varCost(s)) + ' plus your fixed costs.</p>',
      opts: [
        { l: 'Sign the full contract', good: .5, f: (s, p) => { s.cz = { vol: p.vol, p: p.p }; return 'Big, steady volume. Check: does the price cover your full cost per unit? And what happens when he asks for another cut next year, knowing you depend on him?'; } },
        { l: 'Sign for half the volume, so no single buyer is most of your sales', good: 1, f: (s, p) => { s.cz = { vol: Math.round(p.vol / 2), p: p.p }; return 'Useful volume that fills idle capacity, without handing one buyer control of your company.'; } },
        { l: 'Decline', good: .5, f: () => 'You keep your prices and your independence. You also leave capacity idle.' }] },
    { id: 'squeeze', sk: 'sales', who: ['Bald Man', 'Founder, CheapZilla', 'angry'], cond: s => !!s.cz, title: 'CheapZilla wants 12% off',
      text: s => '<p>"Times are hard. From next month we pay <b>' + F.usd2(s.cz.p * .88) + '</b> per unit, not ' + F.usd2(s.cz.p) + '. Or we find another factory. Your choice."</p>',
      opts: [
        { l: 'Accept: you cannot lose them', good: 0, f: s => { s.cz.p *= .88; return 'You accepted, and he learned that you always accept. Michael Porter calls it buyer power: when one customer is big enough, they set your price.'; } },
        { l: 'Show your cost numbers, offer 4% off for a 2-year contract and earlier payment', good: 1, f: (s, p, r) => { if (r.chance(.65)) { s.cz.p *= .96; return 'He takes it. Negotiating with data, and trading something he values (certainty) for what you need, works far better than giving in.'; } s.cz = null; return 'He walks. It hurts, and you still have your margins and your other customers.'; } },
        { l: 'Refuse outright', good: .5, f: (s, p, r) => { if (r.chance(.5)) s.cz = null; return s.cz ? 'He backs down. This time.' : 'He leaves. You must sell that capacity elsewhere.'; } }] },
    { id: 'linfade', sk: 'ops', who: ['Lin Wei', 'Supplier', 'happy'], cond: s => s.sup === 'lin' && s.fade > .03, title: 'Returns are rising',
      text: s => '<p>Your defect rate is now about <b>' + F.pct(SUP.lin.d + s.fade - s.qc * .006, 1) + '</b>. Lin says: "Same materials as always, my friend. Must be your workers."</p>',
      opts: [
        { l: 'Trust her, she has been reliable', good: 0, f: s => { s.fade += .02; return 'Returns keep rising. The first samples were perfect; later batches use cheaper materials. Trust, then verify.'; } },
        { l: 'Send samples to an independent lab and add a quality clause with penalties', good: 1, f: s => { s.cash -= cfg(s).over * .3; s.fade = 0; return 'The lab finds cheaper plastic. Lin "fixes a mistake". The clause makes it expensive for her to try again.'; } },
        { l: 'Switch back to the local supplier', good: .5, f: s => { s.sup = 'local'; s.fade = 0; return 'Higher cost, fewer headaches.'; } }] },
    { id: 'freight', sk: 'fin', who: ['Shii Kim', 'KimLine Freight', 'ok'], cond: s => s.sup === 'imp', title: 'Freight rates triple',
      text: () => '<p>"Port congestion. Container rates are up 200% this month. Our contract allows it. Read clause 9."</p>',
      opts: [
        { l: 'Keep importing at the new rate', good: 0, f: s => { s.freight = 2.6; return 'Your material cost jumps. A cheap supplier is only cheap while the route is calm.'; } },
        { l: 'Split supply: half local, keep a safety stock, renegotiate freight for a longer contract', good: 1, f: s => { s.sup = 'local'; s.freight = 1.4; s.inv += Math.round(maxCap(s) * .2); return 'More resilient. Toyota\'s "just in time" works only when supply is stable; when it is not, a buffer is cheap insurance.'; } },
        { l: 'Switch to Lin\'s factory', good: .5, f: s => { s.sup = 'lin'; return 'Cheaper, at least at first.'; } }] },
    { id: 'strike', sk: 'human', who: ['Malik Johnson', 'Workers\' representative', 'angry'], cond: s => s.shifts >= 2 || s.month > 6, title: 'The workers want a raise',
      text: () => '<p>"Prices went up, our pay did not. Three shifts, night work, and no raise in two years. 8% or we stop the line on Monday."</p>',
      opts: [
        { l: 'Refuse and threaten to fire anyone who strikes', good: 0, f: s => { s.strike = 2; s.rep -= 5; return 'They strike for two months. Output collapses, orders are missed, and the best workers find other jobs.'; } },
        { l: 'Open the books, offer 5% now plus a bonus tied to output and quality', good: 1, f: s => { s.wm = (s.wm || 1) * 1.05; s.rep += 2; return 'They accept. People work harder for a share of what they help create.'; } },
        { l: 'Pay the full 8%', good: .5, f: s => { s.wm = (s.wm || 1) * 1.08; return 'Peace, at a higher fixed cost.'; } }] },
    { id: 'faller', sk: 'psych', who: ['Rocket Faller', 'Faller Group', 'ambitious'], cond: s => s.month > 3, title: 'Rocket Faller makes an offer',
      roll: s => ({ v: Math.max(cfg(s).cash, valuation(s) * .55) }),
      text: (s, p) => '<p>"I will buy your factory for <b>' + F.usd(p.v) + '</b>. Today only. If you say no, Faller Industries will start making the same product next month. At a lower price. I do not lose price wars."</p>',
      opts: [
        { l: 'Panic and sell', good: 0, f: (s, p) => { s.cash += p.v; s.lines = 0; s.plan = 0; s.sold = 1; return 'You sold at a fear price. The threat was the negotiation. He buys most things this way.'; } },
        { l: 'Decline calmly, and prepare: lock in customers with contracts and cut costs', good: 1, f: s => { s.war = 4; s.rep += 3; return 'He starts the price war, but your customers are under contract and your costs are lean. After four months he moves on to an easier target.'; } },
        { l: 'Decline and cut your own price 25% to fight him', good: 0, f: s => { s.price *= .75; s.war = 4; return 'Fighting a giant on price uses up your cash, not his. Compete where he is weak: service, speed, quality.'; } }] },
    { id: 'inspector', sk: 'human', who: ['Henry Walsh', 'Building inspector', 'laughing'], title: 'The inspector has a suggestion',
      text: () => '<p>"I found a few safety problems. Fixing them properly costs money and two weeks. Or... a small consulting fee to me, $5,000, and my report says everything is fine."</p>',
      opts: [
        { l: 'Pay him', good: 0, f: (s, p, r) => { s.cash -= 5000; if (r.chance(.4)) { s.cash -= cfg(s).over * 2; s.rep -= 20; return 'A worker is injured by the faulty guard you never fixed. Then the bribe comes out. Corruption saves money until the day it costs everything.'; } return 'He goes away. The danger does not.'; } },
        { l: 'Refuse, fix the problems, and report him', good: 1, f: s => { s.cash -= cfg(s).over * .6; s.rep += 4; return 'Costly and right. Your workers notice who you are.'; } }] },
    { id: 'emon', sk: 'adapt', who: ['Emon Musk', 'Voltra Motors', 'excited'], cond: s => s.month > 2, title: 'A giant order, if you can deliver',
      roll: s => ({ q: Math.round(maxCap(s) * 1.6) }),
      text: (s, p) => '<p>"I need <b>' + F.num(p.q) + ' units</b> next month. Premium price, 30% above market. You will need more capacity. Can you do it? Yes or no, I am busy."</p>',
      opts: [
        { l: 'Say yes, borrow and rush a new line', good: 0, f: (s, p, r) => { s.debt += cfg(s).lineCost; s.cash += cfg(s).lineCost * .2; s.building.push(s.month + 2); if (r.chance(.5)) { s.rep -= 6; return 'The line is not ready in time. He cancels and posts about "suppliers who overpromise". You have a new loan and an idle line.'; } s.cash += p.q * s.price * .3; return 'You deliver, barely. He pays. Lucky this time.'; } },
        { l: 'Offer what you can truly make, with a firm date for the rest', good: 1, f: (s, p) => { s.cash += Math.min(p.q, maxCap(s)) * s.price * .25; s.rep += 3; return 'He grumbles, takes it, and orders again. Underpromise, overdeliver.'; } },
        { l: 'Decline', good: .5, f: () => 'You keep your current customers happy.' }] },
    { id: 'recall', sk: 'ops', story: 'boeing', cond: s => s.hist.length && s.hist[s.hist.length - 1].defect > .05, title: 'A safety defect',
      text: () => '<p>Several customers report the same failure. Engineers say a part can overheat. Fixing it means a recall of everything sold in the last three months.</p>',
      opts: [
        { l: 'Stay quiet and fix it in new units only', good: 0, f: s => { s.rep -= 30; s.cash -= K(s) * .5; return 'A journalist breaks the story. Hiding a defect turns a quality problem into a trust disaster.'; } },
        { l: 'Recall now, tell customers the truth, and fix the root cause', good: 1, f: s => { s.cash -= K(s) * .35; s.rep += 5; s.qc = Math.max(s.qc, 2); return 'Expensive and honest. Toyota\'s rule: stop the line when there is a problem, fix the cause, never pass a defect forward.'; } }] },
    { id: 'robots', sk: 'adapt', story: 'teslaprod', who: ['Owen Fisher', 'Automation salesman', 'excited'], title: 'Full automation',
      text: s => '<p>"Replace your whole line with robots. ' + F.usd(cfg(s).lineCost * 2) + ', 40% lower labor costs, zero human error. Everyone serious is doing it."</p>',
      opts: [
        { l: 'Automate everything at once', good: 0, f: (s, p, r) => { s.cash -= cfg(s).lineCost * 2; s.strike = 1; return 'Robots struggle with tasks people did easily. Output drops for months while engineers fix it. Automate a bottleneck, not everything.'; } },
        { l: 'Automate only your slowest step and test it first', good: 1, f: s => { s.cash -= cfg(s).lineCost * .4; s.cm = (s.cm || 1) * 1.12; return 'Capacity up 12% for a fraction of the price. Eliyahu Goldratt\'s point in The Goal: improve the constraint, not everything.'; } },
        { l: 'Not now', good: .5, f: () => 'Fine. Your current line still works.' }] },
    { id: 'halv', sk: 'fin', who: ['Halvania', 'Halvania Trust', 'happy'], title: 'Cheap money',
      text: s => '<p>"Borrow up to <b>' + F.usd(cfg(s).lineCost * 2) + '</b> at just 3%! Variable rate, of course. Expand while money is cheap."</p>',
      opts: [
        { l: 'Borrow the full amount and expand', good: 0, f: s => { s.debt += cfg(s).lineCost * 2; s.cash += cfg(s).lineCost * 2; s.rate = .11; return 'Six months later the "variable" rate is 11%. Cheap money that can change is not cheap money.'; } },
        { l: 'Borrow only what a planned expansion needs, at a fixed rate elsewhere', good: 1, f: s => { s.debt += cfg(s).lineCost; s.cash += cfg(s).lineCost; s.rate = .075; return 'Fixed, sized to the plan. You know what you will pay next year.'; } },
        { l: 'No thanks', good: .5, f: () => 'No new risk.' }] },
    { id: 'kwame', sk: 'sales', who: ['Kwame Mensah', 'Materials trader', 'ambitious'], title: 'Another buyer wants your materials',
      text: () => '<p>"Another factory wants this whole batch. If you want it, pay 15% more today and I hold it for you."</p>',
      opts: [
        { l: 'Pay the premium', good: 0, f: s => { s.mat *= 1.1; return 'There was no other buyer. "Someone else wants it" is the oldest pressure trick in trade.'; } },
        { l: 'Say you will wait, and ask two other traders for prices', good: 1, f: s => { s.mat *= .95; return 'Kwame calls back an hour later with a discount. Never negotiate against an invisible competitor.'; } }] }
  ];

  function advise(s) {
    if (s.month < s.tipAt) return;
    const last = s.hist[s.hist.length - 1]; let t = null;
    if (margin(s) <= 0) t = 'You lose money on every unit before fixed costs. Price ' + F.usd2(s.price) + ', variable cost ' + F.usd2(varCost(s)) + '. What has to change?';
    else if (last && last.made < breakEven(s) * .95) t = 'You need about ' + F.num(breakEven(s)) + ' units a month to cover fixed costs, and you made ' + F.num(last.made) + '. Where is the gap: demand, price or capacity?';
    else if (s.inv > maxCap(s) * 1.2) t = 'Your warehouse holds ' + F.num(s.inv) + ' unsold units. Stock is cash you cannot spend.';
    else if (last && last.D > last.made * 1.3 && !s.building.length) t = 'Customers wanted ' + F.num(last.D) + ' and you made ' + F.num(last.made) + '. What is your bottleneck? Shifts are cheaper than new machines.';
    else if (s.cz && last && last.czRev > last.rev * .55) t = 'CheapZilla is more than half your sales. What happens to your price the day he knows that?';
    if (t) { s.tipAt = s.month + 4; uday.tip(t, 'thinking'); }
  }

  /* ---------- UI ---------- */
  function mount(root, s, api, L) {
    const c = L.sim, g = c.goal, wrap = h('div', { class: 'sim' });
    let busy = false, stop = false;
    BW.put(root, wrap);
    const set = fn => { fn(); api.save(); render(); };
    function slider(label, min, max, stepv, val, fmt, on) {
      const b = h('b', { text: fmt(val) });
      return h('div', { class: 'slider-row' }, h('span', { text: label }), h('input', { type: 'range', min: min, max: max, step: stepv, value: val, oninput: e => { b.textContent = fmt(+e.target.value); }, onchange: e => set(() => on(+e.target.value)) }), b);
    }
    function render() {
      const v = total(s), last = s.hist[s.hist.length - 1], be = breakEven(s), mc = maxCap(s);
      const bott = !last ? '-' : last.D > last.made * 1.15 && last.made >= mc * .9 ? 'Capacity' : last.D > last.made * 1.15 ? 'Your plan' : last.D < last.made * .9 ? 'Demand' : s.strike ? 'Workers' : 'Balanced';
      const b1 = ui.btn('Next month', () => run(1), 'primary lg', 'arrow'), b3 = ui.btn('Run 3 months', () => run(3), 'lg');
      b1.disabled = b3.disabled = busy;
      wrap.textContent = '';
      BW.put(wrap,
        h('div', { class: 'card goal' },
          h('div', null, h('div', { class: 'lbl', text: 'Month' }), h('div', { class: 'big', text: s.month + ' / ' + s.months })),
          h('div', { class: 'col', style: { gap: '6px' } }, h('div', { class: 'lbl', text: 'Factory value + cash - debt / goal ' + F.usd(g.val) }), ui.bar(v / g.val, v >= g.val ? 'g' : ''), h('div', { class: 'small muted', text: F.usd(v) + ' (' + (s.mult || 0).toFixed(1) + 'x yearly profit' + (c.ipo ? ', public market multiple' : '') + ')' })),
          h('div', { style: { textAlign: 'right' } }, h('div', { class: 'lbl', text: 'Cash' }), h('div', { class: 'big ' + (s.cash < 0 ? 'down' : 'goldt'), text: F.usd(s.cash) }))),
        h('div', { class: 'kpis' }, ui.kpi('Lines', s.lines + (s.building.length ? ' (+' + s.building.length + ' building)' : '')), ui.kpi('Max output', F.num(mc) + '/mo'), ui.kpi('Made last month', last ? F.num(last.made) : '-'), ui.kpi('Demand last month', last ? F.num(last.D) : '-'),
          ui.kpi('Bottleneck', bott, bott === 'Capacity' ? 'goldt' : bott === 'Demand' ? 'down' : ''), ui.kpi('Defect rate', last ? F.pct(last.defect, 1) : '-', last && last.defect > .04 ? 'down' : ''), ui.kpi('Reputation', F.num(s.rep) + ' / 100'), ui.kpi('Debt', F.usd(s.debt), s.debt ? 'down' : '')),
        h('div', { class: 'sim-grid' },
          h('div', { class: 'col' },
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('calculator', 24), 'Unit economics')),
              h('div', { class: 'report' }, h('span', { text: 'Price per unit' }), h('b', { text: F.usd2(s.price) }), h('span', { text: 'Material per unit (' + SUP[s.sup].name + (s.hedge ? ', locked' : '') + ')' }), h('span', { text: F.usd2(matCost(s)) }),
                h('span', { text: 'Quality checks per unit' }), h('span', { text: F.usd2(c.price * .015 * QC[s.qc]) }), h('span', { class: 't', text: 'Contribution margin per unit' }), h('b', { class: 't ' + (margin(s) > 0 ? 'up' : 'down'), text: F.usd2(margin(s)) }),
                h('span', { text: 'Fixed costs per month (wages, overhead, interest)' }), h('span', { text: F.usd(fixed(s)) }), h('span', { class: 't', text: 'Break-even output' }), h('b', { class: 't', text: isFinite(be) ? F.num(be) + ' units' : 'never' }))),
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('gears', 24), 'Production')),
              slider('Your price', 70, 150, 1, Math.round(s.price / c.price * 100), x => F.usd2(c.price * x / 100), x => { s.price = c.price * x / 100; }),
              slider('Plan per month', 0, Math.max(1, mc), Math.max(1, Math.round(mc / 50)), Math.min(s.plan, mc), F.num, x => { s.plan = x; }),
              h('div', { class: 'lbl', text: 'Shifts (third shift pays a night premium)' }), ui.seg([1, 2, 3].map(n => ({ v: n, l: n + ' shift' + (n > 1 ? 's' : '') })), s.shifts, v => set(() => { s.shifts = v; })),
              h('div', { class: 'lbl', text: 'Supplier' }), ui.seg(Object.keys(SUP).map(k => ({ v: k, l: SUP[k].name, tip: SUP[k].note })), s.sup, v => set(() => { s.sup = v; })),
              h('div', { class: 'lbl', text: 'Quality control' }), ui.seg(['None', 'Basic', 'Strong', 'Every unit'].map((l, i) => ({ v: i, l: l })), s.qc, v => set(() => { s.qc = v; })),
              h('div', { class: 'lbl', text: 'Maintenance' }), ui.seg(['Fix when broken', 'Scheduled', 'Preventive'].map((l, i) => ({ v: i, l: l })), s.maint, v => set(() => { s.maint = v; }))),
            h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { class: 'row' }, ui.pic('factory', 24), 'Invest and finance')),
              h('div', { class: 'row wrap' },
                ui.btn('Buy a line (' + F.usd(c.lineCost) + ')', () => set(() => { if (s.cash < c.lineCost * .3) return ui.toast('You need at least 30% of the price in cash.', 'bad'); const loan = Math.max(0, c.lineCost - Math.max(0, s.cash - c.lineCost * .3)); s.cash -= c.lineCost - loan; s.debt += loan; s.building.push(s.month + 2); }), 'sm'),
                ui.btn('Sell a line', () => set(() => { if (s.lines > 1) { s.lines--; s.cash += c.lineCost * .45; } }), 'sm ghost'),
                ui.btn('Lock material price 6 months', () => set(() => { s.hedge = 6; s.hedgeAt = s.mat * 1.03; s.cash -= c.over * .1; }), 'sm'),
                s.debt > 0 ? ui.btn('Repay ' + F.usd(Math.min(s.debt, Math.max(0, s.cash))), () => set(() => { const a = Math.min(s.debt, Math.max(0, s.cash)); s.debt -= a; s.cash -= a; }), 'sm') : null),
              h('div', { class: 'muted small', text: 'A new line takes 2 months to install. Material market index now ' + s.mat.toFixed(2) + (s.sup === 'imp' ? ', freight index ' + s.freight.toFixed(2) : '') + '. Loan rate ' + F.pct(s.rate, 1) + '.' }))),
          h('div', { class: 'col' },
            s.cz ? h('div', { class: 'card row' }, BW.avatar('Bald Man', 40), h('div', { class: 'grow' }, h('b', { text: 'CheapZilla contract' }), h('div', { class: 'muted small', text: F.num(s.cz.vol) + ' units a month at ' + F.usd2(s.cz.p) + ', paid in 90 days' })), ui.btn('End contract', () => set(() => { s.cz = null; s.rep -= 2; }), 'sm ghost')) : null,
            s.notes.length ? h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'This month' })), h('div', { class: 'news' }, s.notes.map(x => h('div', { class: 'news-i ' + x[1], text: x[0] })))) : null,
            h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Made vs demand' })), ui.chart([{ data: s.hist.map(x => x.D), color: '#f0a92e' }, { data: s.hist.map(x => x.made), color: '#2f7fe0' }], { fmt: F.num })),
            h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Value' })), ui.chart([{ data: [s.start].concat(s.hist.map(x => x.val)), color: '#14a067', fill: 'rgba(20,160,103,.18)' }], { goal: g.val })),
            h('div', { class: 'card row' }, ui.pic('package_box', 34), h('div', null, h('b', { text: F.num(s.inv) + ' units in stock' }), h('div', { class: 'muted small', text: 'Unpaid by buyers: ' + F.usd(recv(s)) }))))),
        h('div', { class: 'runbar' }, b3, b1));
    }
    async function run(n) {
      if (busy) return; busy = true; uday.untip();
      for (let i = 0; i < n; i++) {
        step(s); api.save(); render();
        if (s.pend) { await BW.events.show(s, EVENTS, api); render(); }
        const out = outcome(s);
        if (out) { busy = false; return api.finish(out); }
        if (s.cash < 0 || stop) break;
        if (n > 1) await new Promise(r => setTimeout(r, 260));
      }
      busy = false; render(); advise(s); api.save();
    }
    render();
    if (s.pend) { busy = true; BW.events.show(s, EVENTS, api).then(() => { busy = false; const out = outcome(s); if (out) api.finish(out); else render(); }); }
    return () => { stop = true; uday.untip(); };
  }

  BW.sims.factory = { init: init, step: step, outcome: outcome, mount: mount, ratio: ratio, total: total, valuation: valuation, maxCap: maxCap, breakEven: breakEven, margin: margin, varCost: varCost };
})(window.BW);
