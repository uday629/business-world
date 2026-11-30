/* Business World - tax evasion temptations, lawyers who are busy, and politicians tied to businessmen.
   1. Every few weeks (after Level 5) an adviser, a shady lawyer or a rich friend offers a way to pay less tax. Some ways are legal (credit line against shares,
      charity, depreciation: Boogle / My Company tax card), most in this list are crimes. A scheme cuts your taxable income for 90 days, but each one can be audited.
      An audit opens a police case in the power engine (js/power.js): fine, lawyer, court and a judge who sometimes rules for you and sometimes does not.
   2. Lawyers may be busy with another client when you call (about 3 in 10 times): ask a different attorney.
   3. The 3 politicians each back one rich businessman for about a month (Rocket Faller backs two of them most of the time). The backed man's city gets a boom in one sector,
      his companies' shares rise a little, and the news says why. Backing moves on, so a market that rose falls back later in another city.
   4. You can hire a politician (Government Hall on the map): boost the demand of a sector in a city, or cut a fine. It costs money, can fail, and can be exposed.
   All numbers are GAME values. The text teaches how evasion is caught, not how to do it. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, ig = BW.intrigue = {};
  const WD = () => BW.world, LW = () => BW.live.W(), now = () => LW().h, S = () => BW.save.d;
  const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1));
  const st = () => { const s = WD().store(); if (!s) return null; return s.ig || (s.ig = { cards: [], ev: null, pol: { links: {}, next: 0, cities: {} }, next: 0, seq: 1, aud: [] }); };
  const PW = () => (BW.POWER && BW.POWER.people) || {};
  const nameOf = id => (PW()[id] ? PW()[id].name : BW.CHARS[id] ? BW.CHARS[id].name : id);

  /* ---------- evasion schemes ---------- */
  const SCH = {
    cash: { name: 'Leave cash sales off the books', pct: .35, aud: .5, type: 'tax', mul: 1, pitch: 'Half of your customers pay cash. Nobody checks cash. Just do not write all of it down, and your tax drops by about a third.', how: 'This is tax evasion. It is caught when the bank deposits, supplier invoices and stock numbers do not match the sales you reported. Auditors compare them.' },
    invoice: { name: 'Fake supplier invoices from a shell company', pct: .5, aud: .6, type: 'tax', mul: 1.6, pitch: 'I know a company that sends you invoices for work that was never done. Your costs go up, your profit and your tax go down.', how: 'Invoices for work that did not happen are fraud. The shell company has no staff, no premises and no real clients, and that is exactly what investigators look for.' },
    found: { name: 'Pay yourself through a charity foundation', pct: .4, aud: .55, type: 'selfd', mul: 1, pitch: 'Give to your own foundation, deduct it, and let the foundation pay your bills. Charity is tax free.', how: 'A real foundation must give most of its money away. Paying your own costs from it is self-dealing, and it is a crime.' },
    offshore: { name: 'Park profits in a hidden offshore company', pct: .7, aud: .7, type: 'tax', mul: 2.4, pitch: 'Move the profit to a company on a small island. No tax there. Nobody will ever look.', how: 'Hiding income abroad is evasion. Banks and governments share account information, and the fines for hidden foreign income are the largest of all.' },
    bribe: { name: 'Pay a tax officer to look away', pct: .6, aud: .5, type: 'bribe', mul: 1, pitch: 'One officer in the tax office takes care of friends. A small gift and your file stays at the bottom of the pile.', how: 'Paying an official is bribery, a second crime on top of the first. Many officers are honest, and the one who is not may record you.' }
  };
  const LEGAL = 'Legal ways exist: a credit line against shares instead of selling them, charity that really gives, and depreciation. Ask a lawyer for a tax review. Open My Company > tax card.';

  /* tax cut: wrap the planning cut used by econ.js */
  (function cut() {
    const E = BW.econ; if (!E || !E.planCut) return setTimeout(cut, 800);
    const base = E.planCut;
    E.planCut = function (T) { const s = st(), ev = s && s.ev; let c = base.apply(this, arguments); if (ev && ev.until > now()) c += Math.max(0, T.inc - T.loss - (T.carry || 0)) * ev.pct; return c; };
  })();

  function advisor() {
    const s = st(), roll = Math.random();
    if (roll < .5) return 'lawyer_02';
    if (BW.offers && roll < .8) return pick(BW.offers.top());
    return pick(['lawyer_01', 'lawyer_03']);
  }
  function offerScheme() {
    const s = st(), T = BW.econ && BW.econ.tax ? BW.econ.tax() : null;
    if (!BW.game.gate(5) || !T || T.inc < 3000 || s.ev && s.ev.until > now() || s.cards.some(c => c.state === 'open')) return;
    const k = pick(Object.keys(SCH)), c = { id: s.seq++, k: k, from: advisor(), state: 'open', t: now() };
    s.cards.push(c);
    if (BW.dm) BW.dm.deliver(c.from, { text: SCH[k].pitch + ' Everyone in my circle does it.', card: { kind: 'ev', cid: c.id, state: 'open' } });
    ui.toast(nameOf(c.from) + ' sent you a tax tip. Read it in Messages.', 'good');
  }
  const cardOf = id => st().cards.find(c => c.id === id);
  ig.use = function (cid) {
    const s = st(), c = cardOf(cid), x = SCH[c.k], w = BW.bank.w(), fee = Math.max(100, Math.round(x.pct * 2000));
    if (w.hand < fee) return ui.toast('The "arrangement" costs ' + F.usd(fee) + ' up front.', 'bad');
    w.hand -= fee; ui.refreshTop();
    c.state = 'used'; s.ev = { k: c.k, pct: x.pct, until: now() + 24 * 90, from: c.from };
    s.aud.push({ h: now() + 24 * rint(15, 110), k: c.k, from: c.from });
    if (BW.rep && BW.rep.add) BW.rep.add('tax', -2, null, 'a risky tax scheme');
    if (BW.meta) BW.meta.add('evaded', 1);
    BW.dm.deliver(c.from, { text: 'Good. Do not tell anyone and do not write anything down.' });
    BW.dm.deliver(c.from, { sys: 1, text: 'Uday: your tax is lower for 90 days. So is your sleep. If an audit comes you will need a lawyer, and the court decides on facts.' });
    BW.save.commit(); if (BW.dm.refresh) BW.dm.refresh();
  };
  ig.learn = function (cid) { const c = cardOf(cid), x = SCH[c.k]; BW.dm.deliver(c.from, { sys: 1, text: 'Uday: ' + x.how + ' ' + LEGAL }); };
  ig.no = function (cid) { const c = cardOf(cid); c.state = 'declined'; if (BW.rep && BW.rep.add) BW.rep.add('tax', 2, null, 'refused a tax scheme'); if (BW.meta) BW.meta.add('evadeno', 1); BW.dm.deliver(c.from, { sys: 1, text: 'Uday: staying legal costs more tax today and nothing later.' }); BW.save.commit(); if (BW.dm.refresh) BW.dm.refresh(); };
  function audits() {
    const s = st(); if (!s.aud.length) return; const keep = [];
    s.aud.forEach(a => {
      if (a.h > now()) { keep.push(a); return; }
      const x = SCH[a.k];
      if (Math.random() < x.aud && BW.power && BW.power.openCase) {
        BW.power.openCase(x.type, { mul: x.mul, guilty: true });
        WD().event({ type: 'case', city: BW.travel ? BW.travel.here() : 'arden', title: 'Tax investigators open a case against a business owner', body: 'The case follows a scheme to pay less tax. Fines and a court date are expected.', k: 'r', mark: false, post: false });
        ui.toast('Tax investigators opened a case against you. Read Messages: pay, hire a lawyer, or go to court.', 'bad');
      } else { if (BW.meta) BW.meta.add('gotaway', 1); ui.toast('The tax authority never looked at your file. This time.', ''); }
    });
    s.aud = keep;
  }

  /* ---------- lawyers who are busy ---------- */
  (function lawyers() {
    const P = BW.power; if (!P || !P.retain) return setTimeout(lawyers, 800);
    const orig = P.retain;
    P.retain = function (id, m) {
      if (!m.card.busyChecked) { m.card.busyChecked = 1; if (Math.random() < .3) { m.card.state = 'declined'; const days = rint(2, 6); BW.dm.deliver(id, { text: 'I took another client an hour ago, a restaurant owner with a tax case. I cannot represent you for about ' + days + ' days. Ask another attorney, or wait.' }); BW.save.commit(); if (BW.dm.refresh) BW.dm.refresh(); return; } }
      return orig.apply(this, arguments);
    };
  })();

  /* ---------- politicians back businessmen ---------- */
  const SECT = [['retail', 'shopping'], ['service', 'marketing and services'], ['industry', 'factory work'], ['housing', 'housing'], ['farm', 'farming']];
  const cityKey = c => { if (!c) return null; if (BW.CITYDATA[c]) return c; for (const k in BW.CITYDATA) if (BW.CITYDATA[k].name.indexOf(c) === 0) return k; return null; };
  function backing() {
    const s = st(), p = s.pol; if (now() < p.next || !BW.offers) return; p.next = now() + 24 * rint(22, 34);
    const W = WD(), top = BW.offers.top(), polIds = ['politician_01', 'politician_02', 'politician_03'];
    /* undo last month's boom in the old cities, a little */
    for (const k in p.cities) { const c = W.city(k); if (c) { const dem = Object.assign({}, c.dem); dem[p.cities[k]] = Math.max(.5, +(dem[p.cities[k]] - .12).toFixed(2)); W.setCity(k, { dem: dem }); } }
    p.cities = {};
    polIds.forEach((pid, i) => {
      const bid = i !== 1 && BW.CHARS.rocket_faller && Math.random() < .75 ? 'rocket_faller' : pick(top), city = cityKey(BW.CHARS[bid] && BW.CHARS[bid].city), sec = pick(SECT);
      p.links[pid] = bid; if (!city || !W.city(city)) return;
      const c = W.city(city), dem = Object.assign({}, c.dem); dem[sec[0]] = Math.min(1.6, +(dem[sec[0]] + .15).toFixed(2)); W.setCity(city, { dem: dem, mood: c.mood + 2 }); p.cities[city] = sec[0];
      BW.live.all().filter(x => x.owner === bid).forEach(x => { const o = LW().co[x.tk]; if (o) o.p *= 1 + rnd(.01, .035); });
      W.event({ type: 'politics', city: city, who: 'pw:' + pid, title: nameOf(pid) + ' backs ' + nameOf(bid) + ' in ' + W.city(city).short, body: 'Analysts expect ' + SECT.find(z => z[0] === sec[0])[1] + ' to boom in ' + W.city(city).short + ' while the backing lasts. Other cities may cool.', k: 'y', hours: 72, label: 'Politics: ' + W.city(city).short, icon: 'mark', kind: 'biz' });
    });
    BW.save.commit();
  }
  ig.links = () => st().pol.links;

  /* ---------- hire a politician (Government Hall) ---------- */
  ig.price = id => Math.max(5000, Math.round(Math.max(0, BW.bank.netWorth()) * .01 / 500) * 500) * (st().pol.links[id] === 'rocket_faller' ? 1.5 : 1);
  ig.lobbyOpts = function (S, back, api) {
    const O = [], W = WD(), s = st();
    if (!S.lob) {
      ['politician_01', 'politician_02', 'politician_03'].forEach(id => { const bid = s.pol.links[id]; O.push({ t: nameOf(id) + ' (' + F.usd(ig.price(id)) + ')' + (bid ? ', currently backing ' + nameOf(bid) : ''), f: () => { S.lob = id; api.say(S, 'me', 'I would like a favor from ' + nameOf(id) + '.'); api.say(S, 'p', 'The Senator is generous with friends. What do you need?'); } }); });
      return O.concat([back]);
    }
    const id = S.lob, fee = ig.price(id), here = BW.travel ? BW.travel.here() : 'maple', c = W.city(here), faller = s.pol.links[id] === 'rocket_faller';
    const go = (label, fn) => O.push({ t: label + ' (' + F.usd(fee) + ')', f: () => {
      if (!api.pay(fee)) { api.say(S, 'm', 'That costs ' + F.usd(fee) + '. You have ' + F.usd(api.cash()) + '.'); return; }
      const p = Math.max(.15, .65 - (faller ? .15 : 0) - Math.random() * .15);
      api.say(S, 'me', 'I need your help: ' + label.toLowerCase() + '.');
      if (Math.random() < p) { fn(); BW.sfx('good'); api.say(S, 'p', 'Done. You were never here.'); if (BW.meta) BW.meta.add('lobby', 1); }
      else api.say(S, 'p', 'I tried. The votes were not there. The fee stays with the office.');
      if (Math.random() < .14 + (faller ? 0 : .04) && BW.power) BW.power.state().pend.push({ h: now() + rint(72, 700), kind: 'expose2', pol: id });
      api.say(S, 'm', 'A payment to an official before a decision is a crime if it comes out. About one in seven comes out.'); S.lob = null;
    } });
    SECT.forEach(z => go('Boost ' + z[1] + ' demand in ' + c.short, () => { const dem = Object.assign({}, c.dem); dem[z[0]] = Math.min(1.6, +(dem[z[0]] + .22).toFixed(2)); W.setCity(here, { dem: dem }); }));
    const open = BW.power ? BW.power.state().cases.filter(k => k.state !== 'closed') : [];
    if (open.length) go('Reduce my open fine by 40 percent', () => { open.forEach(k => { k.fine = Math.round(k.fine * .6 / 50) * 50; }); BW.save.commit(); });
    return O.concat([{ t: 'Choose another politician', f: () => { S.lob = null; } }, back]);
  };

  /* ---------- time ---------- */
  function daily() {
    if (!WD().ready()) return; const s = st(); if (!s) return;
    backing(); audits();
    if (now() >= s.next && BW.game.gate(5)) { s.next = now() + 24 * rint(12, 22); offerScheme(); }
    BW.save.commit();
  }
  if (BW.bus) BW.bus.on('day', daily);
  if (BW.deal) BW.deal.modes.lobby = (S, back) => ig.lobbyOpts(S, back, BW.deal.api);

  /* ---------- message card ---------- */
  (function card() {
    const PU = BW.powerUI; if (!PU) return setTimeout(card, 800);
    if (PU.cardKinds.indexOf('ev') < 0) PU.cardKinds.push('ev');
    const old = PU.card;
    PU.card = function (wrap, id, m) {
      const c = m.card; if (c.kind !== 'ev') return old.apply(this, arguments);
      const k = cardOf(c.cid); if (!k) return; const x = SCH[k.k], row = h('div', { class: 'row wrap', style: { marginTop: '8px' } });
      wrap.appendChild(h('div', { class: 'pw-case' }, h('b', { text: x.name }), h('div', { class: 'muted small', text: k.state === 'open' ? 'Cuts taxable income by about ' + Math.round(x.pct * 100) + ' percent for 90 days. Legal? Read first.' : k.state === 'used' ? 'You used it. An audit can still come.' : 'Declined' })));
      if (k.state === 'open') BW.put(row, [ui.btn('How does this work?', () => ig.learn(k.id), 'sm'), ui.btn('Use it', () => ig.use(k.id), 'sm ghost'), ui.btn('Stay legal', () => ig.no(k.id), 'sm primary')]);
      wrap.appendChild(row);
    };
  })();
})(window.BW);
