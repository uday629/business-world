/* Business World - power layer screens: Boogle pages (channels, attorneys, government, profiles) and the cards inside Messages.
   Engine: js/power.js. Pages are added through BW.powerUI.pages(PAGES, URL, go, helpers) from apps.js. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, D = BW.POWER, P = BW.power, U = BW.powerUI = {};
  const W = () => BW.live.W();
  const kindName = { rep: 'News reporter', pol: 'Police', law: 'Attorney', judge: 'Judge', polit: 'Politician', pres: 'President' };

  /* ---------- cards inside messages ---------- */
  U.cardKinds = ['case', 'retain', 'review', 'fund', 'favor'];
  U.card = function (wrap, id, m) {
    const c = m.card, s = P.state(), refresh = () => BW.dm.refresh && BW.dm.refresh(), row = h('div', { class: 'row wrap', style: { marginTop: '8px' } });
    if (c.kind === 'case') {
      const k = P.caseOf(c.cid); if (!k) return;
      wrap.appendChild(h('div', { class: 'pw-case' }, h('b', { text: 'Case #' + k.id + ': ' + k.title }), h('div', { class: 'muted small', text: 'Fine ' + F.usd(k.fine) + (k.state === 'open' ? ' / answer by day ' + BW.live.day(k.due) : '') })));
      if (k.state === 'open') {
        BW.put(row, [ui.btn('Pay fine (' + F.usd(k.fine) + ')', () => { P.act(k.id, 'pay'); refresh(); }, 'sm primary'),
          ui.btn('Go to court', () => { P.act(k.id, 'court'); refresh(); }, 'sm'),
          k.lawyer ? ui.btn('Ask my lawyer to settle', () => { P.act(k.id, 'settle'); refresh(); }, 'sm') : ui.btn('Find a lawyer', () => ui.go('bugle', { type: 'law' }), 'sm'),
          ui.btn('Offer money quietly', async () => { if (await ui.confirm('Offering money to an officer is a crime. If they refuse, the fine rises by half and it goes to court. If they accept, it may come out later. Do it?', 'Offer it', true)) { P.act(k.id, 'bribe'); refresh(); } }, 'sm ghost')]);
        wrap.appendChild(row);
      } else wrap.appendChild(h('div', { class: 'row', style: { marginTop: '8px' } }, h('span', { class: 'pill ' + (k.how === 'won' || k.how === 'settled' || k.how === 'bribed' ? 'g' : k.state === 'court' ? 'y' : ''), text: k.state === 'court' ? 'In court' : ({ paid: 'Paid', settled: 'Settled', bribed: 'Closed (under the table)', pardoned: 'Waived (paid contribution)', won: 'Dismissed', lost: 'Lost in court', default: 'Closed by default' })[k.how] || 'Closed' })));
      return;
    }
    const done = c.state !== 'open';
    if (c.kind === 'favor') wrap.appendChild(h('div', { class: 'muted small', style: { marginTop: '6px' }, text: c.act === 'plant' ? 'A paid story about ' + c.name + '. The price moves for a while, then falls back. A crime if traced to you.' : 'A paid waiver for a case. Not a sure thing, and a crime if exposed.' }));
    if (c.kind === 'fund') wrap.appendChild(h('div', { class: 'muted small', style: { marginTop: '6px' }, text: 'A gift to a public official for a vote. Not a sure thing, and a crime if exposed.' }));
    BW.put(row, done ? h('span', { class: 'pill ' + (c.state === 'accepted' ? 'g' : ''), text: c.state === 'accepted' ? 'Accepted' : 'Declined' }) :
      [ui.btn((c.kind === 'fund' ? 'Give ' : 'Pay ') + F.usd(c.kind === 'fund' ? c.amt : c.fee), () => { P[c.kind === 'retain' ? 'retain' : c.kind](id, m); }, 'sm primary'), ui.btn('No thanks', () => { c.state = 'declined'; BW.save.commit(); refresh(); }, 'sm ghost')]);
    wrap.appendChild(row);
  };

  /* ---------- Boogle pages ---------- */
  const talk = id => ui.btn('Send a message', () => ui.go('feed', { tab: 'msg', to: id }), 'primary');
  const storyCard = n => h('div', { class: 'pw-story' }, n.img ? h('img', { class: 'pw-simg', src: BW.news2.src(n), alt: '', loading: 'lazy', decoding: 'async' }) : null,
    h('div', null, h('div', { class: 'small muted', text: (D.people[n.rep] ? D.people[n.rep].name + ' / ' : '') + D.channels[n.ch].short + ' / ' + BW.live.ago(n.h) }), h('div', { text: n.text })));
  const section = (t, kids) => h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: t })), kids);

  U.pages = function (PAGES, URL, go, X) {
    const link = (t, p) => h('a', { class: 'bg-link', text: t, onclick: () => go(p) });
    const chHeader = c => h('div', { class: 'pw-chhead', style: { borderColor: c.color } }, h('img', { src: c.logo, alt: c.name, class: 'pw-logo' }), h('div', null, h('h1', { class: 'wtitle', text: c.name }), h('div', { class: 'muted', text: c.slogan }), h('div', { class: 'small muted', text: c.site })));
    PAGES.channels = () => {
      const wrap = h('div', { class: 'col' }), draw = () => {
        wrap.textContent = ''; const s = P.state();
        BW.put(wrap, X.banner(false), h('h1', { class: 'wtitle', text: 'News channels' }), h('p', { class: 'muted small', text: 'Three channels cover the market. They compete, they hurry, and sometimes they get it wrong. One may spread a rumor while the others stay honest. Which one changes. Check each story against the others and against the price.' }),
          h('div', { class: 'pw-chgrid' }, Object.keys(D.channels).map(k => { const c = D.channels[k], last = s.log.find(x => x.ch === k); return h('div', { class: 'card res pw-chcard', onclick: () => go({ type: 'pw', id: k }) }, h('img', { src: c.logo, alt: c.name, class: 'pw-logo' }), h('div', { class: 'muted small', text: c.slogan }), last ? h('div', { class: 'pw-last', text: last.text }) : h('div', { class: 'muted small', text: 'No stories yet.' })); })),
          section('Latest from all channels', s.log.length ? s.log.slice(0, 14).map(storyCard) : h('p', { class: 'muted', text: 'Quiet so far. The world clock is running.' })));
      };
      draw(); BW.news2.watch(wrap, draw, () => P.state().log.length + ':' + ((P.state().log[0] || {}).h || 0)); return wrap;
    };
    PAGES.law = () => {
      const ids = Object.keys(D.people).filter(i => D.people[i].kind === 'law'); ids.forEach(P.find);
      return h('div', { class: 'col' }, X.banner(false), h('h1', { class: 'wtitle', text: 'Attorneys' }), h('p', { class: 'muted small', text: 'Three attorneys practice near you. There is no price list and no biography. Message one, say what you need, and see what they say. They do not all take every case, and they are not always available.' }),
        h('div', { class: 'grid2' }, ids.map(i => h('div', { class: 'card res', onclick: () => go({ type: 'pw', id: i }) }, h('div', { class: 'row' }, P.avatar(i, 64, 'ambitious'), h('div', null, h('b', { text: D.people[i].name }), h('div', { class: 'muted small', text: D.people[i].title })))))));
    };
    PAGES.gov = () => {
      const s = P.state(), laws = Object.keys(D.policies).map(k => h('div', { class: 'row between bg-row' }, h('b', { text: D.policies[k].name }), h('span', { class: 'pill y', text: D.policies[k].opts[s.laws[k]].t })));
      const ppl = Object.keys(D.people).filter(i => /polit|pres|judge/.test(D.people[i].kind));
      return h('div', { class: 'col' }, X.banner(false), h('h1', { class: 'wtitle', text: 'Government and courts' }), h('p', { class: 'muted small', text: 'Three politicians push the President. The President signs the laws. The judge decides disputes and answers to facts only. Powerful businessmen fund politicians, and politicians change their minds.' }),
        section('Laws in force today', laws), s.lawLog.length ? section('Recent changes', s.lawLog.slice(0, 5).map(l => h('div', { class: 'small', style: { marginBottom: '4px' }, text: 'Day ' + BW.live.day(l.h) + ': ' + l.text }))) : null,
        h('div', { class: 'grid2' }, ppl.map(i => h('div', { class: 'card res', onclick: () => go({ type: 'pw', id: i }) }, h('div', { class: 'row' }, P.avatar(i, 64), h('div', null, h('b', { text: D.people[i].name }), h('div', { class: 'muted small', text: D.people[i].title })))))));
    };
    PAGES.pw = p => {
      const id = p.id, s = P.state();
      if (D.channels[id]) { const c = D.channels[id], wrap = h('div', { class: 'col' }), draw = () => { wrap.textContent = ''; const reps = Object.keys(D.people).filter(i => D.people[i].ch === id), mine = s.log.filter(x => x.ch === id), corr = mine.filter(x => x.truth === 'corr').length;
        BW.put(wrap, X.banner(false), chHeader(c), h('div', { class: 'row wrap' }, h('span', { class: 'pill', text: mine.length + ' stories logged' }), h('span', { class: 'pill', text: corr + ' corrections issued' })),
          section('Reporters', h('div', { class: 'grid2' }, reps.map(i => h('div', { class: 'res', onclick: () => go({ type: 'pw', id: i }) }, h('div', { class: 'row' }, P.avatar(i, 48), h('div', null, h('b', { text: D.people[i].name }), h('div', { class: 'muted small', text: D.people[i].title }))))))),
          section('Stories', mine.length ? mine.slice(0, 14).map(storyCard) : h('p', { class: 'muted', text: 'No stories yet.' }))); }; draw(); BW.news2.watch(wrap, draw, () => P.state().log.length + ':' + ((P.state().log[0] || {}).h || 0)); return wrap; }
      const q = D.people[id]; if (!q) return h('p', { text: 'Not found.' });
      if (q.kind === 'law') P.find(id);
      const kids = [X.banner(false), h('div', { class: 'row', style: { gap: '18px' } }, P.avatar(id, 120), h('div', null, h('h1', { class: 'wtitle', text: q.name }), h('div', { class: 'muted', text: q.title }), q.ch ? link(D.channels[q.ch].name, { type: 'pw', id: q.ch }) : null, h('div', { style: { marginTop: '10px' } }, q.kind === 'pol' ? null : talk(id))))];
      const B = D.bios && D.bios[id];
      if (B) kids.push(h('div', { class: 'card' }, h('div', { class: 'card-h' }, h('h3', { text: 'Profile' })),
        h('div', { class: 'pw-facts' }, [['Age', B.age], ['From', B.from], ['Education', B.school], ['Family', B.family], ['Habit', B.habit]].map(r => h('div', null, h('span', { class: 'lbl', text: r[0] }), h('div', { text: String(r[1]) })))),
        h('div', { class: 'pw-career' }, h('span', { class: 'lbl', text: 'Career' }), h('div', { class: 'row wrap', style: { marginTop: '4px' } }, B.career.map((c, i) => h('span', { class: 'pill' + (i === B.career.length - 1 ? ' y' : ''), text: c })))),
        B.pro ? h('div', { class: 'pw-pro' }, h('span', { class: 'lbl', text: 'The profession' }), h('p', { class: 'prose', text: B.pro.sum }), h('span', { class: 'lbl', text: 'What ' + q.name.split(' ').slice(-1)[0] + ' handles' }), h('ul', null, B.pro.does.map(x => h('li', { text: x }))), h('span', { class: 'lbl', text: 'A typical day' }), h('p', { class: 'prose', text: B.pro.day })) : null,
        h('blockquote', { class: 'pw-quote', text: '"' + B.quote + '"' }), B.bio.map(t => h('p', { class: 'prose', text: t }))));
      if (q.kind === 'rep') { const mine = s.log.filter(x => x.rep === id); kids.push(section('Recent stories', mine.length ? mine.slice(0, 8).map(storyCard) : h('p', { class: 'muted', text: 'Nothing filed lately.' })), h('p', { class: 'muted small', text: 'Reporters sometimes share tips if you ask. How good the tip is depends on the day, and on them.' })); }
      if (q.kind === 'law') kids.push(h('p', { class: 'muted', text: 'Fees, the cases they accept and how good they are cannot be read from a profile. Write to them and see.' }));
      if (q.kind === 'judge') kids.push(section('Recent rulings', s.verd.length ? s.verd.map(v => h('div', { class: 'small', style: { marginBottom: '6px' }, text: 'Day ' + BW.live.day(v.h) + ' / Case #' + v.cid + ' ' + v.title + ': ' + v.text + (v.pay ? ' Paid ' + F.usd(v.pay) + '.' : '') })) : h('p', { class: 'muted', text: 'No rulings involving you yet. The judge is neutral: money, fame and favors change nothing in this court.' })));
      if (q.kind === 'polit' || q.kind === 'pres') { const pol = s.pp[id], keys = Object.keys(D.policies); kids.push(section('Public positions', q.kind === 'pres' ? s.lawLog.slice(0, 6).map(l => h('div', { class: 'small', text: 'Day ' + BW.live.day(l.h) + ': ' + l.text })) : keys.map((k, i) => { return h('div', { class: 'row between bg-row' }, h('span', { text: D.policies[k].name }), h('span', { class: 'pill', text: 'says: ' + D.policies[k].opts[pol ? pol.lean[i] : 1].t })); })), h('p', { class: 'muted small', text: q.kind === 'pres' ? 'The President signs or changes laws after listening to Congress and the donors who matter.' : 'Politicians say one thing in public. Who funds them often decides how they vote. Mr. Faller\'s group is among the largest donors to all three.' })); }
      if (q.kind === 'pol') kids.push(h('p', { class: 'muted', text: 'Police do not take messages from the public. They write to you when a case opens.' }));
      return h('div', { class: 'col' }, kids);
    };
    URL.pw = p => 'boogle.com/' + (D.channels[p.id] ? 'channels/' + p.id : 'people/' + String(D.people[p.id] ? D.people[p.id].name : p.id).toLowerCase().replace(/[^a-z]+/g, '-'));
    URL.channels = () => 'boogle.com/news-channels'; URL.law = () => 'boogle.com/attorneys'; URL.gov = () => 'boogle.com/government';
  };
  U.index = function (index) {
    Object.keys(D.channels).forEach(k => { const c = D.channels[k]; index.push({ k: 'News channel', t: c.name, d: c.slogan, x: (c.name + ' news channel tv ' + c.site).toLowerCase(), pg: { type: 'pw', id: k } }); });
    Object.keys(D.people).forEach(i => { const q = D.people[i]; if (q.kind === 'pol') return;
      index.push({ k: q.kind === 'law' ? 'Attorney' : 'Person', t: q.name, d: q.title, x: (q.name + ' ' + q.title + ' ' + (q.kind === 'law' ? 'lawyer attorney legal law firm counsel court sue defend' : q.kind === 'rep' ? 'reporter journalist news' : q.kind === 'judge' ? 'judge court ruling' : 'politician government president senator law')).toLowerCase(), pg: { type: 'pw', id: i } }); });
    index.push({ k: 'Attorney', t: 'Attorneys near you', d: 'Find a lawyer for a case or a tax question.', x: 'lawyer lawyers attorney attorneys legal law firm counsel defend case police court tax help', pg: { type: 'law' } });
    index.push({ k: 'Government', t: 'Government and courts', d: 'Laws in force, politicians, the President, the judge.', x: 'government politician politicians president senator governor law laws tax tariff grant court judge', pg: { type: 'gov' } });
    index.push({ k: 'News channel', t: 'News channels', d: 'GNN, Metro 24 and Apex News.', x: 'news channels tv gnn metro apex rumor', pg: { type: 'channels' } });
  };
})(window.BW);
