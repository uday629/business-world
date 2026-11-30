/* Business World - business offers from the 30 richest people (and anyone else, including scammers).
   Each of the top 30 businessmen is powerful in a city. When you are in or near it (after you passed the level that unlocks a kind of business),
   one of them may offer you a deal: up to 5 deals each, one at a time, 25 kinds x 8 industries = 200 real offers. Strangers and impersonators send
   100 fake offers (10 scam kinds x 10 products). Offers arrive as a FaceBiz message and as a pop-up on the map. You can accept, negotiate, check the sender,
   ask Uday and Mia, decline, or report. You can also write a pitch to a rich person in Messages: they answer only when their net worth is within reach
   (at least a third of yours) or your pitch is strong. The sender's mood (honest or shady) drifts with time, so nobody is always good or always bad.
   Data: data/offerdata.js. State: world.store().bo. All numbers are GAME values. */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, D = BW.OFFERX, of = BW.offers = {};
  const S = () => BW.save.d, WD = () => BW.world, LW = () => BW.live.W(), now = () => LW().h, day = () => BW.live.day();
  const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => a + Math.random() * (b - a), rint = (a, b) => Math.floor(rnd(a, b + 1));
  const hashN = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0) / 4294967296; };
  const passed = i => BW.game.gate(i);
  const TRK = { any: () => passed(1), store: () => passed(1), agency: () => passed(5), factory: () => passed(8), estate: () => passed(11), stocks: () => passed(14) };
  const st = () => { const s = WD().store(); if (!s) return null; return s.bo || (s.bo = { b: {}, o: [], run: [], seq: 1, last: 0 }); };
  const A_ = () => BW.deal.api;

  /* ---------- the top 30 ---------- */
  const cityKey = c => { if (!c) return null; if (BW.CITYDATA[c]) return c; for (const k in BW.CITYDATA) if (BW.CITYDATA[k].name.indexOf(c) === 0) return k; return null; };
  let topC = null;
  of.top = function () {
    if (topC && topC.length) return topC;
    const ids = Object.keys(BW.CHARS).filter(k => BW.CHARS[k].worth > 0 && BW.CHARS[k].align !== 'guide');
    ids.sort((a, b) => (BW.live.worth(b) || BW.CHARS[b].worth) - (BW.live.worth(a) || BW.CHARS[a].worth));
    return (topC = ids.slice(0, 30));
  };
  of.isTop = id => of.top().indexOf(id) >= 0;
  const baseCity = id => cityKey(BW.CHARS[id] && BW.CHARS[id].city) || Object.keys(BW.CITYDATA)[Math.floor(hashN(id + 'c') * 26) % 26];
  const nameOf = id => (BW.CHARS[id] ? BW.CHARS[id].name : /^x\d+$/.test(id) && BW.CROWD[+id.slice(1)] ? BW.CROWD[+id.slice(1)].name : id);
  /* how honest a sender is at the start: named people by their own number or by alignment, crowd members by a fixed roll (a quarter of them cheat) */
  const baseHon = id => { const c = BW.CHARS[id]; if (c && c.behave && c.behave.honesty != null) return Math.max(.1, Math.min(.9, c.behave.honesty + .15)); if (c) return ({ villain: .15, greedy: .35, mixed: .55, good: .8, gold: .9 })[c.align] || .55; const r = hashN(id + 'h'); return r < .25 ? .1 : r < .75 ? .55 : .8; };
  /* everyone you can message in FaceBiz can send offers: the 30 richest and the crowd. Cheaters write too. */
  let poolC = null;
  of.pool = function () { if (poolC) return poolC; const ids = of.top().slice(); BW.CROWD.forEach((c, i) => ids.push('x' + i)); return (poolC = ids); };
  of.scammer = function () { const p = of.pool(); let best = null, bw = -1; for (let i = 0; i < 6; i++) { const id = p[Math.floor(Math.random() * p.length)], w = (1 - bs(id).d) * Math.random(); if (w > bw) { bw = w; best = id; } } return best; };
  const bs = id => { const s = st(), b = s.b[id] || (s.b[id] = { d: Math.max(.08, Math.min(.92, baseHon(id) + rnd(-.2, .2))), n: 0, last: -999, rel: 0, used: [] }); return b; };
  of.mood = id => bs(id).d;
  of.get = id => { const s = st(); return s ? s.o.find(o => o.id === id) || null : null; };
  of.list = state => { const s = st(); return s ? s.o.filter(o => !state || o.state === state) : []; };

  /* ---------- make an offer ---------- */
  const fill = (t, o, ind) => t.replace(/\{n\}/g, nameOf(o.bid).split(' ')[0]).replace(/\{prod\}/g, o.prod).replace(/\{biz\}/g, o.biz).replace(/\{ind\}/g, o.indn).replace(/\{city\}/g, WD().city(o.city).short).replace(/\{amt\}/g, F.usd(o.ask)).replace(/\{ret\}/g, o.ret.toFixed(1) + 'x').replace(/\{days\}/g, o.days);
  const SHADY = ['I have other partners waiting, so I need your answer today.', 'Cash only, no paperwork. It keeps things simple.', 'The exact terms are in my head. We can write them down later.', 'Do not ask my other partners about me, they are jealous.'];
  function make(bid, real, opt) {
    const s = st(), nw = Math.max(0, BW.bank.netWorth()); opt = opt || {};
    if (real) {
      const b = bs(bid); let pool = D.ARCH.filter(a => TRK[a.track]() && b.used.indexOf(a.id) < 0 && (!opt.arche || a.id === opt.arche));
      if (!pool.length && !opt.arche) { b.used = []; pool = D.ARCH.filter(a => TRK[a.track]()); }
      if (!pool.length) return null;
      const a = pick(pool), fav = [0, 1, 2].map(k => Math.floor(hashN(bid + 'i' + k) * D.IND.length)), ii = opt.ind != null ? opt.ind : pick(fav);
      const tier = b.n, ask = Math.round(Math.max(40, nw * a.frac * (1 + tier * .35) * rnd(.8, 1.2)) / 10) * 10;
      const o = { id: s.seq++, bid: bid, real: 1, a: a.id, i: ii, ask: ask, ret: +rnd(a.ret[0], a.ret[1]).toFixed(2), days: rint(a.days[0], a.days[1]), risk: a.risk, shady: Math.random() > b.d ? 1 : 0, state: 'open', t: now(), exp: now() + 24 * 5, city: baseCity(bid), prod: D.IND[ii][1], biz: D.IND[ii][2], indn: D.IND[ii][0], mode: a.mode, req: a.req, clause: 0, checked: null, pitched: !!opt.pitched };
      const fn = nameOf(bid).split(' ')[0]; o.title = fill(a.title, o);
      const body = a.gen ? a.gen(o, fn) : fill(a.text, o) + ((D.DETAIL && D.DETAIL[a.id] && D.DETAIL[a.id][ii]) ? ' ' + fill(D.DETAIL[a.id][ii], o) : '');
      o.text = (D.decorate ? D.decorate(o, body, (S().name || 'friend').split(' ')[0]) : body) + (o.shady && Math.random() < .75 ? ' ' + pick(SHADY) : '');
      b.used.push(a.id); b.last = now(); st().last = now();
      s.o.push(o); return o;
    }
    const f = pick(D.FAKE), pj = Math.floor(Math.random() * D.FIND.length), bid2 = bid || of.scammer();
    const o = { id: s.seq++, bid: bid2, real: 0, f: f.id, i: pj, ask: Math.round(Math.max(60, nw * rnd(.03, .1)) / 10) * 10, ret: 0, days: rint(2, 5), risk: 1, shady: 1, state: 'open', t: now(), exp: now() + 24 * 4, city: baseCity(bid2), prod: D.FIND[pj], biz: D.FIND[pj] + ' shop', indn: D.FIND[pj], mode: 'scam', req: null, clause: 0, checked: null };
    o.title = fill(f.title, o); o.text = D.decorate ? D.decorate(o, fill(f.text, o), (S().name || 'friend').split(' ')[0]) : fill(f.text, o); st().last = now();
    s.o.push(o); return o;
  }
  of.make = make;

  /* ---------- tell the player: message + map pop-up ---------- */
  function deliver(o) {
    if (BW.dm) BW.dm.deliver(o.bid, { text: o.text, card: { kind: 'bo', oid: o.id, state: 'open' } });
    const stage = document.querySelector('.m3-stage');
    if (stage && ui.current() === 'map') pop(o, stage); else ui.toast(nameOf(o.bid) + ' offers you a business deal. See Messages in FaceBiz.', 'good');
    BW.save.commit(); if (BW.bus) BW.bus.emit('offer', o);
  }
  function pop(o, stage) {
    stage.querySelectorAll('.bo-pop').forEach(e => e.remove());
    const el = h('div', { class: 'bo-pop' }, BW.avatar(nameOf(o.bid), 40), h('div', { class: 'grow' }, h('b', { text: nameOf(o.bid) }), h('div', { class: 'small', text: o.real ? 'wants to do business with you' : 'sent you a business message' })),
      h('button', { class: 'dl-b', type: 'button', onclick: () => { el.remove(); of.open(o.id); } }, 'View'), h('button', { class: 'x', type: 'button', onclick: () => el.remove() }, 'x'));
    stage.appendChild(el); BW.sfx('msg'); setTimeout(() => { if (el.isConnected) el.remove(); }, 40000);
  }

  /* ---------- the offer panel (same look as the deal window) ---------- */
  let cur = null;
  const say = (P, w, t) => P.log.push({ w: w, t: t });
  const nm = w => (w === 'u' ? 'Uday' : w === 'm' ? 'Mia' : w === 'me' ? (S().name || 'You') : null);
  function owns(kind) { const W = WD(); return W.owned().some(p => p.kind === kind) || (kind === 'shop' && (W.store().ls || []).some(l => (W.place(l.place) || {}).kind === 'shop')); }
  function reqMsg(o) {
    const r = o.req; if (!r) return '';
    if (r === 'shop' && !owns('shop')) return 'You need a shop of your own or a leased shop for this';
    if (r === 'agency' && !WD().owned().some(p => p.kind === 'agency' && p.run)) return 'You need an agency that you run';
    if (r === 'factory' && !WD().owned().some(p => p.kind === 'factory' && p.run)) return 'You need a factory that you run';
    if (r === 'staff' && !WD().owned().some(p => (p.staff || []).length)) return 'You need at least one employee';
    return '';
  }
  const sub = o => o.real ? D.ARCH.find(a => a.id === o.a) : D.FAKE.find(f => f.id === o.f);
  function mia(o) {
    const a = A_(), cash = a.cash();
    if (!o.real) return 'The sender wants ' + F.usd(o.ask) + ' from you first and shows nothing in return. Real deals are explained before money moves.';
    if (o.mode === 'earn') return 'You do the work, no money up front. If it goes well you earn about ' + F.usd(Math.round(o.ask * o.ret)) + ' in ' + o.days + ' days. Your cash: ' + F.usd(cash) + '.';
    if (o.mode === 'borrow') return 'You get ' + F.usd(o.ask) + ' now and repay about ' + F.usd(Math.round(o.ask * o.ret)) + ' in ' + o.days + ' days. That is an interest of ' + Math.round((o.ret - 1) * 100) + ' percent. Only borrow if your next move earns more than that.';
    const p = Math.max(.08, Math.min(.95, 1 - o.risk)), ev = Math.round(p * o.ask * o.ret - o.ask);
    return 'You put in ' + F.usd(o.ask) + '. If it works: about ' + F.usd(Math.round(o.ask * o.ret)) + ' back in ' + o.days + ' days. If it fails you lose it. For the average deal of this kind the chance to work is about ' + Math.round(p * 100) + ' percent, so the expected result is ' + (ev >= 0 ? '+' : '-') + F.usd(Math.abs(ev)) + '. Your cash: ' + F.usd(cash) + '.';
  }
  function udayHint(o) {
    if (!o.real) return 'Look at what they ask from you first: ' + (sub(o) ? sub(o).tells.slice(0, 2).join(', ') : 'money before work') + '. ' + (sub(o) ? sub(o).why : '');
    if (o.shady && Math.random() < .7) return 'Something is off. ' + pick(['He pushes you to decide fast.', 'Nothing is in writing.', 'He does not want you to talk to others.']) + ' People are not always straight with you, and the same person can be honest one month and shady the next. Ask for a clause that protects you and see how he reacts.';
    return 'Nothing wrong that I can see. That proves little: ask for references and put the key terms in writing. ' + sub(o).why;
  }
  function render(P) {
    const o = P.o, box = P.stage.querySelector('.dl') || P.stage.appendChild(h('div', { class: 'dl' }));
    box.textContent = '';
    const head = h('div', { class: 'dl-h' }, BW.avatar(nameOf(o.bid), 44), h('div', { class: 'grow' }, h('b', { text: nameOf(o.bid) }), h('div', { class: 'muted small', text: o.title })), h('button', { class: 'x', type: 'button', onclick: () => close() }, 'x'));
    const log = h('div', { class: 'dl-log' }, P.log.map(m => h('div', { class: 'dl-m ' + (m.w === 'me' ? 'me' : m.w === 'u' ? 'u' : m.w === 'm' ? 'm' : 'p') }, m.w === 'u' ? BW.avatar(BW.CHARS.uday.name, 26, 'ambitious') : m.w === 'm' ? BW.avatar('Mia Tanaka', 26, 'ambitious') : null, h('div', null, h('small', { text: nm(m.w) || nameOf(o.bid) }), h('div', { text: m.t })))));
    const wrap = h('div', { class: 'dl-o' });
    opts(P).forEach(x => wrap.appendChild(h('button', { class: 'dl-b' + (x.k ? ' k-' + x.k : '') + (x.off ? ' off' : ''), type: 'button', title: x.off || '', onclick: () => { if (x.off) { say(P, 'm', x.off + '.'); render(P); return; } BW.sfx('click'); x.f(); if (cur === P) render(P); } }, x.t)));
    BW.put(box, head, log, h('div', { class: 'dl-cash small muted', text: 'Cash in hand: ' + F.usd(A_().cash()) + (o.state !== 'open' ? '  |  ' + o.state : '') }), wrap);
    log.scrollTop = log.scrollHeight;
  }
  function close() { if (cur) { const b = cur.stage.querySelector('.dl'); if (b) b.remove(); } cur = null; }
  of.open = function (id) {
    const o = of.get(id); if (!o) return;
    const go = () => { const stage = document.querySelector('.m3-stage'); if (!stage) return; stage.querySelectorAll('.dl,.mc-card,.bo-pop').forEach(e => e.remove()); if (BW.deal.close) BW.deal.close(); const P = cur = { o: o, stage: stage, log: [], mode: 'root' }; say(P, 'p', o.text); if (o.state !== 'open') say(P, 'm', 'This offer is ' + o.state + '.'); render(P); };
    if (ui.current() !== 'map') { ui.go('map'); setTimeout(go, 500); } else go();
  };
  function opts(P) {
    const o = P.o, O = [], a = A_(), common = [{ t: 'Ask Uday', k: 'u', f: () => say(P, 'u', udayHint(o)) }, { t: 'Ask Mia for the numbers', k: 'm', f: () => say(P, 'm', mia(o)) }, { t: 'Later', k: 'x', f: () => close() }];
    if (o.state !== 'open') return common;
    if (P.mode === 'neg') {
      const b = o.real ? bs(o.bid) : null;
      O.push({ t: 'Ask for a bigger share (+20 percent return)', f: () => { say(P, 'me', 'I would like a bigger share for the risk I take.'); if (!o.real) { say(P, 'p', 'Of course, of course. Whatever you want, just send the money today.'); return; } const ok = Math.random() < (o.shady ? .9 : .5); if (ok) { o.ret = +(o.ret * 1.2).toFixed(2); o.risk = Math.min(.9, o.risk + .04); say(P, 'p', o.shady ? 'Fine, fine. Anything you ask.' : 'All right. ' + o.ret.toFixed(1) + 'x it is.'); } else say(P, 'p', 'No. The split stays as it is.'); P.mode = 'root'; } });
      O.push({ t: 'Ask for a protective clause (escrow, milestones, penalty)', f: () => { say(P, 'me', 'I want the key terms and a protective clause in writing.'); if (!o.real) { say(P, 'p', 'A contract? There is no time. The offer ends tonight.'); P.mode = 'root'; return; } const ok = Math.random() < (o.shady ? .15 : .8); if (ok) { o.clause = 1; say(P, 'p', 'Reasonable. We write it down.'); } else say(P, 'p', pick(['We do not need lawyers between friends.', 'That slows everything down. Take it as it is or leave it.'])); if (!ok && o.shady) say(P, 'm', 'A partner who refuses to write anything down tells you something.'); P.mode = 'root'; } });
      O.push({ t: 'Ask for references', f: () => { say(P, 'me', 'Can I speak to someone you worked with?'); const bad = !o.real || o.shady; if (bad && Math.random() < .7) say(P, 'p', pick(['They are abroad, hard to reach.', 'I do not give out names, it is private.'])); else { say(P, 'p', 'Of course. Here are two names you can call.'); } o.checked = { bad: bad && Math.random() < .8 }; P.mode = 'root'; } });
      O.push({ t: 'Take half the stake (half the cost, half the return)', f: () => { o.ask = Math.max(20, Math.round(o.ask / 20) * 10); say(P, 'me', 'I will join with a smaller stake.'); say(P, 'p', o.real ? 'That works for me.' : 'No, no, the full amount is needed for the paperwork.'); P.mode = 'root'; } });
      O.push({ t: 'Back', k: 'x', f: () => { P.mode = 'root'; } });
      return O;
    }
    const miss = reqMsg(o), fee = Math.max(30, Math.round(o.ask * .03));
    O.push({ t: o.mode === 'earn' ? 'Accept the job' : o.mode === 'borrow' ? 'Accept the loan' : 'Accept and pay ' + F.usd(o.ask), off: miss, f: () => accept(P) });
    O.push({ t: 'Negotiate the terms', f: () => { P.mode = 'neg'; say(P, 'm', 'You can ask for a better share, a protective clause, references, or a smaller stake. How they react tells you about them.'); } });
    O.push({ t: 'Check the sender first (' + F.usd(fee) + ')', off: o.checked && o.checked.done ? 'Already checked' : '', f: () => { if (!a.pay(fee)) { say(P, 'm', 'A background check costs ' + F.usd(fee) + '. You have ' + F.usd(a.cash()) + '.'); return; } const bad = !o.real || o.shady, flag = bad ? Math.random() < .8 : Math.random() < .05; o.checked = { done: 1, bad: flag }; say(P, 'me', 'I paid for a background check.'); say(P, 'm', flag ? (o.real ? 'The check found complaints about broken promises and late payments. Be very careful.' : 'The sender is not registered anywhere and the account was opened last week. I would not pay.') : 'No complaints found. A clean check lowers the risk, it does not remove it.'); } });
    O.push({ t: o.real ? 'Decline politely' : 'Decline and report it', f: () => { say(P, 'me', o.real ? 'No thank you.' : 'No. I am reporting this.'); decline(o); close(); } });
    return O.concat(common);
  }
  function decline(o) { o.state = 'declined'; if (!o.real) { if (BW.meta) BW.meta.add('scamdodged', 1); if (BW.rep && BW.rep.add) BW.rep.add('deal', 1, null, 'avoided a scam'); ui.toast('Good call. Uday: "The best deal you can make with a scam is none."', 'good'); } BW.save.commit(); if (BW.dm && BW.dm.refresh) BW.dm.refresh(); }
  function accept(P) {
    const o = P.o, a = A_(), W = WD();
    if (o.mode === 'invest' || o.mode === 'lend' || o.mode === 'scam') { if (!a.pay(o.ask)) { say(P, 'm', 'You need ' + F.usd(o.ask) + ' in hand. Try a smaller stake in the negotiation.'); return; } }
    if (o.mode === 'borrow') { a.earn(o.ask); }
    o.state = 'accepted'; o.due = now() + o.days * 24; st().run.push(o.id); BW.save.commit();
    if (BW.meta) BW.meta.add('bo', 1);
    say(P, 'me', 'We have a deal.'); say(P, 'p', o.real ? 'Good. You will hear from me in ' + o.days + ' days.' : 'Perfect. I will send everything tomorrow.');
    if (BW.dm && BW.dm.refresh) BW.dm.refresh();
  }

  /* ---------- results ---------- */
  function lose(o, why) { const s = WD().store(); s.loss.push({ id: now() * 1000 + s.loss.length, amt: o.ask, person: null, place: null, h: now(), st: 'open', why: why }); }
  function finish(o) {
    const a = A_(), b = o.real ? bs(o.bid) : null, arch = sub(o);
    let res = 'win', amt = 0, why = [];
    if (!o.real) { res = 'scam'; lose(o, 'scam offer'); if (BW.rep && BW.rep.add) BW.rep.add('deal', -1, null, 'a scam'); why.push(arch.why); }
    else {
      let p = 1 - o.risk + (o.checked && o.checked.done ? .04 : 0) + (o.clause ? .13 : 0) - (o.shady ? .45 : 0) + Math.min(.08, b.rel / 250) + (BW.rep && BW.rep.dealAdj ? BW.rep.dealAdj() : 0);
      if (o.mode === 'earn') p -= reqMsg(o) ? .5 : 0;
      p = Math.max(.07, Math.min(.95, p)); const roll = Math.random();
      if (roll < p) { res = 'win'; amt = Math.round(o.ask * o.ret); if (o.shady && !o.clause) { amt = Math.round(amt * .7); res = 'partial'; } }
      else if (roll < p + .12 && !o.shady) { res = 'partial'; amt = Math.round(o.ask * (1 + (o.ret - 1) * .25)); }
      else res = o.shady && Math.random() < .75 ? 'betray' : 'fail';
      if (o.mode === 'borrow') { const owe = Math.round(o.ask * o.ret * (o.shady && !o.clause ? 1.25 : 1)), w = BW.bank.w(); if (w.hand >= owe) { w.hand -= owe; } else { w.loan += owe - w.hand; w.hand = 0; } ui.refreshTop(); res = o.shady && !o.clause ? 'betray' : 'win'; amt = 0; why.push('You repaid ' + F.usd(owe) + ' on a loan of ' + F.usd(o.ask) + (o.shady && !o.clause ? '. A hidden fee raised it, because nothing was in writing.' : '.')); }
      else if (res === 'win' || res === 'partial') a.earn(amt);
      else if (res === 'betray') { if (o.mode !== 'earn') lose(o, 'betrayed in a deal'); }
      if (o.shady) why.push(o.clause ? 'He was not straight with you, but your clause limited the damage.' : 'He was not straight with you and there was no clause to protect you.'); else why.push(o.clause ? 'Your clause made the deal safer.' : 'No clause was in writing, so the result depended on his goodwill.');
      if (o.checked && o.checked.done) why.push('Your check lowered the risk a little.');
      why.push(arch.why);
      b.rel += res === 'win' ? 8 : res === 'partial' ? 2 : -10; if (res !== 'scam') b.n++; b.last = now();
      if (BW.rep && BW.rep.add && res === 'betray') BW.rep.add('deal', -2, null, 'a betrayal');
    }
    o.state = 'done'; o.res = res; o.amt = amt;
    const money = res === 'win' || res === 'partial' ? ' You received ' + F.usd(amt) + '.' : '';
    const line = res === 'win' ? 'Deal done: ' + o.title + '.' + money : res === 'partial' ? 'The deal paid less than promised.' + money : res === 'scam' ? 'It was a scam. You lost ' + F.usd(o.ask) + '. Report it at a police station.' : res === 'betray' ? o.title + ': ' + nameOf(o.bid) + ' let you down. You lost ' + F.usd(o.ask) + '.' : 'The deal did not work out. You lost ' + F.usd(o.ask) + '.';
    ui.toast(line, res === 'win' ? 'good' : 'bad');
    if (BW.dm) { BW.dm.deliver(o.bid, { text: res === 'win' ? 'It worked out well. Pleasure doing business.' : res === 'partial' ? 'Not as good as hoped, but we both learned something.' : res === 'scam' ? 'Thanks for the payment, friend.' : 'Business is risky. These things happen.' }); BW.dm.deliver(o.bid, { sys: 1, kb: res === 'scam' || res === 'betray' ? BW.dm.KB.scam : res === 'fail' ? BW.dm.KB.lev : null, text: 'Mia: ' + why.join(' ') }); }
    if (o.real && res === 'win' && BW.live.postRaw) BW.live.postRaw(0, { who: o.bid, title: 'Deal closed: ' + o.title, text: nameOf(o.bid) + ' closed a deal with ' + (S().name || 'a newcomer') + ' in ' + WD().city(o.city).short + '.', kind: 'biz', city: o.city });
    if (BW.meta) { if (res === 'win') BW.meta.add('bowin', 1); }
    BW.save.commit();
  }

  /* ---------- time: moods drift, offers are sent, offers end ---------- */
  const near = key => { const W = WD(), a = W.city(key), b = W.city(BW.travel ? BW.travel.here() : 'maple'); if (!a || !b) return 0; if (a.key === b.key) return 2; return W.dist2(a, b) < 100 * 100 ? 1 : 0; };
  function eligible(id) { const b = bs(id), s = st(); return b.n < 14 && !s.o.some(o => o.bid === id && (o.state === 'open' || o.state === 'accepted')) && now() - b.last >= 72; }
  function scan(extra) {
    const s = st(); if (!s || !passed(1) || now() - s.last < 8 || s.o.filter(o => o.state === 'open' && o.real).length >= 5) return;
    for (const id of of.pool().slice().sort(() => Math.random() - .5)) {
      if (!eligible(id)) continue; const n = near(baseCity(id)); if (!n) continue;
      if (Math.random() < (extra ? (n === 2 ? .7 : .35) : (n === 2 ? .3 : .08))) { const o = make(id, 1); if (o) { deliver(o); return; } }
    }
  }
  function daily() {
    if (!WD().ready()) return; const s = st(); if (!s) return;
    of.pool().forEach(id => { const b = bs(id); b.d = Math.max(.05, Math.min(.95, b.d + (baseHon(id) - b.d) * .08 + (Math.random() - .5) * .26)); });
    s.o.forEach(o => { if (o.state === 'open' && o.exp <= now()) o.state = 'expired'; });
    if (s.o.length > 120) s.o = s.o.filter(o => o.state === 'open' || o.state === 'accepted').concat(s.o.filter(o => o.state !== 'open' && o.state !== 'accepted').slice(-60));
    scan(false);
    /* scammers write to anyone, now and then */
    if (passed(1) && !s.o.some(o => !o.real && o.state === 'open') && Math.random() < .14) { const o = make(null, 0); if (o) deliver(o); }
    BW.save.commit();
  }
  function hourly() { const s = st(); if (!s || !s.run.length) return; const keep = []; s.run.forEach(id => { const o = of.get(id); if (!o || o.state !== 'accepted') return; if (o.due <= now()) finish(o); else keep.push(id); }); s.run = keep; }
  if (BW.bus) { BW.bus.on('day', daily); BW.bus.on('hour', hourly); BW.bus.on('travel', () => { if (WD().ready()) scan(true); }); }

  /* ---------- player pitches in Messages: rich people answer only when a deal makes sense ---------- */
  const KW = [[/supply|supplier|factory|produce/i, 'supply'], [/invest|share|stake|partner/i, 'equity'], [/distribut|resell|reseller|wholesale/i, 'dist'], [/franchise/i, 'franchise'], [/building|property|rent|house/i, 'recoinvest'], [/land/i, 'landflip'], [/advert|campaign|marketing|media/i, 'adwork'], [/loan|lend|borrow|capital/i, 'lend'], [/export/i, 'export'], [/import/i, 'import']];
  function quality(text) { const w = text.split(/\s+/).filter(Boolean).length; let q = 0; if (w >= 12) q++; if (/\d/.test(text)) q++; if (/(profit|return|share|margin|revenue|customers?|market|supply|invest)/i.test(text)) q++; if (/(city|shop|factory|agency|stock|property|store)/i.test(text)) q++; return q; }
  of.pitch = function (id, text) {
    const s = st(), b = bs(id), r = BW.dm.worth(id) / Math.max(1, BW.dm.nwNow());
    if (!passed(1)) return 'Come back when you have some results to show.';
    if (b.n >= 5) return 'We have done enough together for now. Look for someone new.';
    if (s.o.some(o => o.bid === id && (o.state === 'open' || o.state === 'accepted'))) return 'We already have a deal open. Let us finish it first.';
    if (r > 3 && quality(text) < 3) return null;
    if (r <= 3 && quality(text) < 1) return 'Interesting, but I need more: what is the business, how much money, what do I get?';
    let arche = null; KW.some(k => { if (k[0].test(text)) { arche = k[1]; return true; } return false; });
    const pool = D.ARCH.filter(a => TRK[a.track]() && b.used.indexOf(a.id) < 0);
    const o = make(id, 1, { arche: pool.some(a => a.id === arche) ? arche : null, pitched: true });
    if (!o) return 'I do not see how this fits what I do right now.';
    setTimeout(() => deliver(o), 1500 + Math.random() * 1500);
    return 'I like where you are going. Here is how I would do it.';
  };
  /* the existing dm.send keeps its rules for everything else; top-30 pitches go through the engine */
  (function hook() {
    if (!BW.dm || !BW.dm.send || !BW.dm.add) return setTimeout(hook, 800);
    const orig = BW.dm.send;
    BW.dm.send = function (id, intent, text) {
      text = (text || '').trim();
      if (!text || !of.isTop(id) || ['deal', 'offer', 'partner', 'coop'].indexOf(intent) < 0 || !WD().ready()) return orig.apply(this, arguments);
      const r = BW.dm.worth(id) / Math.max(1, BW.dm.nwNow());
      if (r < 1 / 3) return orig.apply(this, arguments); /* people under a third of your net worth do not answer: the old rule */
      BW.dm.add(id, { me: 1, text: text, intent: intent });
      const reply = of.pitch(id, text);
      setTimeout(() => BW.dm.deliver(id, reply ? { text: reply } : { sys: 1, text: 'Seen. No reply.' }), 1200 + Math.random() * 1800);
    };
  })();

  /* ---------- message card ---------- */
  (function card() {
    const PU = BW.powerUI; if (!PU) return setTimeout(card, 800);
    if (PU.cardKinds.indexOf('bo') < 0) PU.cardKinds.push('bo');
    const old = PU.card;
    PU.card = function (wrap, id, m) {
      const c = m.card; if (c.kind !== 'bo') return old.apply(this, arguments);
      const o = of.get(c.oid); if (!o) return;
      const row = h('div', { class: 'row wrap', style: { marginTop: '8px' } });
      wrap.appendChild(h('div', { class: 'pw-case' }, h('b', { text: o.title }), h('div', { class: 'muted small', text: o.state === 'open' ? 'Open offer' : o.state === 'accepted' ? 'Running, due in ' + Math.max(0, Math.ceil((o.due - now()) / 24)) + ' days' : o.state === 'done' ? 'Finished: ' + o.res : o.state })));
      if (o.state === 'open') row.appendChild(ui.btn('View offer on the map', () => of.open(o.id), 'sm primary')); wrap.appendChild(row);
    };
  })();
})(window.BW);
