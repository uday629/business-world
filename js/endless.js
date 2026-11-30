/* Business World - the final goal and the endless game.
   Goal: $1 trillion net worth and the number 1 place among the richest (above Rocket Faller), held for 30 game days. Then the "Richest Man" ending plays
   (its tone depends on your honesty score) and the game goes on. Offers (js/offers.js) scale with your net worth, so growth never stalls.
   Also: open branches of a business you run in other cities (a chain). Numbers are GAME values. State: world.store().ig.rich */
(function (BW) {
  'use strict';
  const h = BW.h, F = BW.fmt, ui = BW.ui, en = BW.endless = {};
  const WD = () => BW.world, S = () => BW.save.d, DL = () => BW.deal;
  const TARGET = 1e12, HOLD = 30;
  const rich = () => { const s = WD().store(); if (!s) return null; const ig = s.ig || (s.ig = { cards: [], ev: null, pol: { links: {}, next: 0, cities: {} }, next: 0, seq: 1, aud: [] }); return ig.rich || (ig.rich = { days: 0, won: 0, best: 0 }); };

  en.rank = () => { const rk = BW.meta ? BW.meta.ranking() : [], me = rk.find(x => x.me); return { rank: me ? me.r : 99, top: rk[0], me: me, next: me && me.r > 1 ? rk[me.r - 2] : null }; };
  en.panel = function () {
    const r = rich(), k = en.rank(), nw = BW.bank.netWorth();
    return [h('div', { class: 'small', text: 'Reach ' + F.k(TARGET) + ' net worth and be the richest person in the world for ' + HOLD + ' game days.' }),
      h('div', { class: 'gp-rk' + (nw >= TARGET ? ' me' : '') }, h('span', { class: 'grow', text: 'Your net worth' }), h('b', { text: F.k(nw) + ' of ' + F.k(TARGET) })),
      ui.bar(Math.min(1, nw / TARGET), nw >= TARGET ? 'g' : 'y'),
      h('div', { class: 'gp-rk' }, h('span', { class: 'grow', text: 'Your place' }), h('b', { text: '#' + k.rank + (k.next ? ' (next: ' + k.next.n + ' ' + F.k(k.next.w) + ')' : '') })),
      h('div', { class: 'gp-rk' }, h('span', { class: 'grow', text: 'Days as #1 with ' + F.k(TARGET) }), h('b', { text: r.days + ' of ' + HOLD })),
      r.won ? h('div', { class: 'gp-rk me' }, h('span', { class: 'grow', text: 'Next milestone (no end): ' + F.k(en.target()) }), h('b', { text: F.k(nw) })) : null];
  };

  /* after the ending the game does not stop: every milestone below is a new goal, and after the last one each is 4 times bigger (no end) */
  const TIERS = [5e12, 2e13, 1e14, 5e14, 2e15];
  en.target = () => { const r = rich(); if (!r || !r.won) return TARGET; const t = r.tier || 0; return t < TIERS.length ? TIERS[t] : TIERS[TIERS.length - 1] * Math.pow(4, t - TIERS.length + 1); };
  function tierCheck(r) {
    const nw = BW.bank.netWorth(), tg = en.target(); r.best = Math.max(r.best, nw);
    if (nw < tg) return; r.tier = (r.tier || 0) + 1; BW.sfx('win');
    const text = 'Your net worth passes ' + F.k(tg) + '. Next milestone: ' + F.k(en.target()) + '.';
    ui.toast(text, 'good'); try { WD().event({ type: 'rich', title: 'The richest person passes ' + F.k(tg), body: 'Analysts say no private owner has ever held this much. Governments, rivals and reporters are watching every move.', k: 'y', hours: 120, label: 'Net worth ' + F.k(tg), icon: 'mark', kind: 'biz' }); } catch (e) { /* world not ready */ }
    if (BW.meta) BW.meta.add('richest', 1); BW.save.commit();
  }
  function daily() {
    if (!WD().ready()) return; const r = rich(); if (!r) return; if (r.won) return tierCheck(r);
    const nw = BW.bank.netWorth(), k = en.rank();
    r.best = Math.max(r.best, nw);
    if (nw >= TARGET && k.rank === 1) r.days++; else r.days = 0;
    if (r.days >= HOLD) win(r);
    BW.save.commit();
  }
  function win(r) {
    r.won = 1; BW.sfx('win');
    const integ = S().story && S().story.integ != null ? S().story.integ : 0, good = integ >= 0;
    const rf = BW.CHARS.rocket_faller;
    const box = h('div', { class: 'win-ov' },
      h('div', { class: 'win-c' }, h('div', { class: 'lbl', text: 'The richest person in the world' }), h('h1', { text: good ? 'You built it, and you built it straight.' : 'You got there. People still whisper how.' }),
        h('p', { class: 'prose', text: good ? 'Net worth ' + F.k(BW.bank.netWorth()) + ', and number one for ' + HOLD + ' days. Rocket Faller sends a note: "I said I do not destroy people who pay. I did not say I would lose to one. Well played."' : 'Net worth ' + F.k(BW.bank.netWorth()) + ', number one for ' + HOLD + ' days. Rocket Faller sends a note: "You are the richest. Ask yourself whom you stepped on to get here, because the newspapers will."' }),
        h('p', { class: 'muted small', text: 'Uday: "Money keeps the score. The way you played is what you keep." The game goes on: every business is still yours to run, and new offers keep coming.' }),
        h('div', { class: 'row end' }, ui.btn('Keep playing', () => box.remove(), 'primary lg', 'arrow'))));
    ui.hubEl.appendChild(box);
    if (BW.meta) BW.meta.add('richest', 1);
  }

  /* ---------- chains: open a branch of a business you run in another city ---------- */
  function branchCost(p) { return Math.round(BW.world.value(p) * .6 / 100) * 100; }
  const mon = DL() && DL().monthly;
  if (DL() && DL().monthly) {
    const base = DL().monthly;
    DL().monthly = function (p) { const m = base(p), b = p.branches || 0; if (b) { m.revenue = Math.round(m.revenue * (1 + .45 * b)); m.wages = Math.round(m.wages * (1 + .3 * b)); } return m; };
  }
  if (DL()) DL().extras.push((S2, O) => {
    const p = S2.place; if (!S2.own || !p.run || ['shop', 'agency', 'factory', 'market', 'company'].indexOf(p.kind) < 0) return;
    const b = p.branches || 0, cost = branchCost(p);
    O.push({ t: 'Open a branch in another city (' + F.usd(cost) + ', ' + b + ' open)', off: b >= 8 ? 'Eight branches is the limit for one business' : '', f: () => {
      const a = DL().api; if (!a.pay(cost)) { a.say(S2, 'm', 'A branch costs ' + F.usd(cost) + '. You have ' + F.usd(a.cash()) + '.'); return; }
      WD().setPlace(p.id, { branches: b + 1 }); S2.place = WD().place(p.id); BW.sfx('good'); if (BW.meta) BW.meta.add('branch', 1);
      a.say(S2, 'm', 'Branch ' + (b + 1) + ' is open. Revenue rises about 45 percent per branch, wages 30 percent. A chain earns more, and a bad manager in one city can cost you in all of them.');
    } });
  });

  if (BW.bus) BW.bus.on('day', daily);
})(window.BW);
