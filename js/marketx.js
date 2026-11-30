/* Business World - market realism: earnings calendar, analyst view, fundamentals.
   - Each listed company reports about every 60 game days (staggered). Analysts publish an expected profit growth; the real number is expected + a surprise.
     The price reacts to the SURPRISE, not to the good or bad news itself (a great result that is already expected moves little).
   - A hidden fair value follows the results. Prices drift toward it slowly (live.js marketTick uses pull/vol/vola), so the market can be studied: fundamentals matter, but not in a straight line.
   - Analysts rate each company Buy / Hold / Sell with a target price. They see fair value with some error, so they can be wrong.
   - Prices also share a market factor and a sector factor (live.js), so companies in one sector tend to move together.
   State: world.mx = { fv, rep, rate }. This game's numbers are fictional (GAME), the method is how real markets read earnings. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, M = BW.marketx = {};
  const W = () => BW.live.W(), rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
  const gauss = () => { const u = Math.max(1e-9, Math.random()), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307 * v); };
  const hash = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const PERIOD = 24 * 60;
  function mx() {
    const w = W(); if (!w) return null; let m = w.mx;
    if (!m) { m = w.mx = { fv: {}, rep: {}, rate: {}, skill: {} }; }
    BW.live.all().forEach(c => { if (!w.co[c.tk]) return;
      if (m.fv[c.tk] == null) { m.fv[c.tk] = w.co[c.tk].p; m.skill[c.tk] = +rnd(-2, 2).toFixed(1); m.rep[c.tk] = { next: w.h + 24 + (hash(c.tk) % PERIOD), last: null, exp: M.expect(c) }; m.rate[c.tk] = { r: 'Hold', tp: w.co[c.tk].p }; } });
    return m;
  }
  M.expect = c => +(5 + c.drift * 60 + gauss() * 2).toFixed(1);
  M.state = mx;
  /* hooks used by live.js marketTick */
  M.pull = (tk, p) => { const m = W() && W().mx; return m && m.fv[tk] ? .03 * Math.log(m.fv[tk] / p) : 0; };
  M.vola = tk => { const m = W() && W().mx, r = m && m.rep[tk]; return r && r.next - W().h < 48 && r.next - W().h > -6 ? 1.3 : 1; };
  const dayStr = hh => BW.live.day(hh);

  function rate(c) {
    const m = mx(), w = W(), est = m.fv[c.tk] * Math.exp(gauss() * .06), ratio = w.co[c.tk].p / est, old = m.rate[c.tk].r, r = ratio < .9 ? 'Buy' : ratio > 1.12 ? 'Sell' : 'Hold';
    m.rate[c.tk] = { r: r, tp: +(est * 1.05).toFixed(2) };
    if (r !== old) { const up = ['Sell', 'Hold', 'Buy'].indexOf(r) > ['Sell', 'Hold', 'Buy'].indexOf(old), t = c.name + ': analysts ' + (up ? 'upgrade' : 'downgrade') + ' the stock to ' + r;
      BW.live.newsRaw(t, up ? 'g' : 'r', c.tk, BW.news2.match('analyst chart ' + c.name, ['bank']), { title: t, body: 'The new target price is ' + F.usd2(m.rate[c.tk].tp) + ' against ' + F.usd2(w.co[c.tk].p) + ' today. Analysts see the fair value with some error, so a rating is an opinion, not a promise.', src: 'Analyst desk' }); }
  }
  function report(c) {
    const m = mx(), w = W(), R = m.rep[c.tk], exp = R.exp, sk = m.skill[c.tk];
    const s = +(gauss() * 4 * (BW.realism ? BW.realism.market() : 1) + sk * .5).toFixed(1), actual = +(exp + s).toFixed(1), mv = Math.max(-.08, Math.min(.08, s * .01));
    [[.5, 0], [.3, ri(10, 20)], [.2, ri(26, 44)]].forEach(x => BW.power.state().pend.push({ h: w.h + x[1], kind: 'move', tk: c.tk, f: 1 + mv * x[0] }));
    m.fv[c.tk] *= Math.exp(s * .006 + c.drift / 12);
    R.last = { h: w.h, exp: exp, actual: actual, s: s, mv: mv };
    const beat = s > 1 ? 'beats' : s < -1 ? 'misses' : 'meets', title = c.name + ' ' + beat + ' expectations: profit growth ' + actual + '% vs ' + exp + '% expected';
    const body = 'Analysts expected profit to grow ' + exp + '%. It grew ' + actual + '%, a surprise of ' + (s >= 0 ? '+' : '') + s + ' points. ' + (Math.abs(s) < 1 ? 'Because the result was in line, the price should not move much.' : s > 0 ? 'A result above what the market expected usually lifts the price. A result that only matches a great forecast does not.' : 'A shortfall against expectations usually weighs on the price, even if profit still grew.') + ' Prices react to the surprise, not to the number alone.';
    if (Math.abs(s) >= 2.5) BW.live.newsRaw(title, s > 1 ? 'g' : s < -1 ? 'r' : 'y', c.tk, BW.news2.match('shareholders corporate results ' + c.name, ['bank', 'surge']), { title: title, body: body, breaking: Math.abs(s) > 4, src: 'Results desk' });
    BW.live.postRaw(0, { who: 'co:' + c.tk, title: c.name + ' results: ' + actual + '% profit growth', text: c.name + ' reported profit growth of ' + actual + '% against ' + exp + '% expected. ' + (s > 1 ? 'We thank our customers and our people.' : s < -1 ? 'We missed, and we will explain why in our call with investors.' : 'In line with the plan.'), kind: 'biz', tag: 'Results', tagc: s > 1 ? 'g' : s < -1 ? 'r' : 'y', big: 1 });
    R.next = w.h + PERIOD + ri(-72, 72); R.exp = M.expect(c); rate(c);
  }
  function preview(c) {
    const m = mx(), R = m.rep[c.tk]; if (R.pre === R.next) return; R.pre = R.next;
    const t = c.name + ' reports results on day ' + dayStr(R.next); BW.live.newsRaw(t, 'y', c.tk, BW.news2.match('shareholders corporate meeting', ['bank']), { title: t, body: 'Analysts expect profit growth of ' + R.exp + '%. Traders often reduce their positions before results, so prices can swing more than usual in the days before.', src: 'Results desk' });
  }
  M.tick = () => {
    const w = W(); if (!w || !BW.power || !BW.power.state) return; const m = mx(); let n = 0;
    BW.live.all().forEach(c => { const R = m.rep[c.tk]; if (!R) return; if (w.h >= R.next && n++ < 2) report(c); else if (R.next - w.h < 72 && R.next - w.h > 0) preview(c); });
    if (w.h % 24 < 3) BW.live.all().forEach(c => { if (m.fv[c.tk]) m.fv[c.tk] *= Math.exp(c.drift / 365 * .5); });
  };
  { const v = BW.views.market, o = v.render; v.render = function (root) { const off = o.apply(this, arguments); root.appendChild(M.table()); return off; }; }
  let started = false; M.start = () => { if (started || !BW.live || !BW.live.on) return; started = true; BW.live.on(() => { try { M.tick(); } catch (e) { console.error('marketx', e); } }); }; M.start();

  /* ---------- screens ---------- */
  M.table = function () {
    const m = mx(), w = W(); if (!m) return h('div');
    const rows = BW.live.all().filter(c => m.rep[c.tk]).sort((a, b) => m.rep[a.tk].next - m.rep[b.tk].next);
    return h('div', { class: 'card', style: { overflowX: 'auto' } }, h('div', { class: 'card-h' }, h('h3', { text: 'Results calendar and analyst view' }), h('span', { class: 'muted small', text: 'Prices react to the surprise, not the news alone' })),
      h('table', { class: 'tbl' }, h('tr', null, ['Company', 'Reports', 'Expected profit growth', 'Last result', 'Analysts', 'Target'].map(x => h('th', { text: x }))),
        rows.map(c => { const R = m.rep[c.tk], rt = m.rate[c.tk], d = Math.round((R.next - w.h) / 24), L = R.last;
          return h('tr', null, h('td', { class: 'l' }, h('b', { class: 'tkr', text: c.tk }), ' ' + c.name), h('td', { text: 'day ' + dayStr(R.next) + ' (' + (d <= 0 ? 'now' : 'in ' + d + 'd') + ')' }), h('td', { text: R.exp + '%' }),
            h('td', { text: L ? L.actual + '% (' + (L.s >= 0 ? '+' : '') + L.s + ')' : 'none yet' }), h('td', null, h('span', { class: 'pill ' + (rt.r === 'Buy' ? 'g' : rt.r === 'Sell' ? 'r' : 'y'), text: rt.r })), h('td', { text: F.usd2(rt.tp) })); })));
  };
  M.coCard = function (tk) {
    const m = mx(), w = W(), R = m && m.rep[tk]; if (!R) return null; const rt = m.rate[tk], L = R.last, d = Math.round((R.next - w.h) / 24);
    return h('div', { class: 'card col' }, h('div', { class: 'card-h' }, h('h3', { text: 'Results and analysts' }), h('span', { class: 'pill ' + (rt.r === 'Buy' ? 'g' : rt.r === 'Sell' ? 'r' : 'y'), text: 'Analysts: ' + rt.r })),
      h('div', { class: 'small', text: 'Next results on day ' + dayStr(R.next) + ' (' + (d <= 0 ? 'now' : 'in ' + d + ' game days') + '). Analysts expect profit growth of ' + R.exp + '%. Target price ' + F.usd2(rt.tp) + '.' }),
      L ? h('div', { class: 'small', text: 'Last result: ' + L.actual + '% vs ' + L.exp + '% expected, a surprise of ' + (L.s >= 0 ? '+' : '') + L.s + ' points.' }) : null,
      h('div', { class: 'muted small', text: 'Method from real markets. The numbers belong to the game world.' }));
  };
})(window.BW);
