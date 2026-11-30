/* Business World - FaceBiz social layer: comments, shares, profile search.
   - Comments: people write under posts (stance: agrees / doubts / asks). You can comment too, and someone answers.
   - Shares: people share posts they agree with. A share shows who agrees with whom. You can share a post with a line of your own.
   - People tab: search anyone with a FaceBiz profile (characters, ordinary people, officials, reporters, channels, companies) and read their posts.
   Saved state: BW.save.d.social = { c: comments you wrote and replies, sh: posts you shared }. NPC comments and share counts are rebuilt from the post id. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, F = BW.fmt, S = () => BW.save.d, W = () => BW.live.W(), X = BW.social = {};
  const st = () => S().social || (S().social = { c: {}, sh: {} });
  const hash = s => { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; };
  const rn = (seed, salt) => (hash(seed + ':' + salt) % 10000) / 10000;
  const pk = (a, seed, salt) => a[hash(seed + ':' + salt) % a.length];
  const clip = (t, n) => { t = String(t || '').replace(/\s+/g, ' '); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '...' : t; };
  const who = w => BW.who(w);

  /* ---------- comment text by who is posting ---------- */
  const POOL = {
    company: { agree: ['Good to see {co} being open about this.', 'Their products have been solid for me.', 'Customer here. This is the kind of update I like to read.'], doubt: ['Show me the numbers first.', 'Nice words. The price tells the truth.', 'We will see what the next report says.'], ask: ['Are you hiring in {city}?', 'Will prices change this quarter?', 'Does this change the warranty?'] },
    news: { agree: ['Matches what my supplier told me.', 'Thanks for the clear report.', 'Good to see numbers in a news story.'], doubt: ['Is this confirmed by a second source?', 'Rumor or fact? I have seen stories like this get corrected.', 'One channel is not enough. Waiting for the others.'], ask: ['Does this change anything for small shops?', 'Is this a good time to buy or to wait?', 'What is the price doing right now?'] },
    police: { agree: ['Thanks. Sharing this with my staff.', 'Good reminder. I almost paid a fake invoice last month.', 'Clear and useful, thank you.'], doubt: ['Easy to say. What if the problem is inside the office?', 'Enforcement is uneven. We all know that.'], ask: ['Where do I report this?', 'What records should I keep, and for how long?'] },
    lawyer: { agree: ['Wish I had known this a year ago.', 'Clear and useful. Saved.', 'Paper trail first. Always.'], doubt: ['Good advice, but lawyers are expensive for one-person shops.', 'Easy in theory. Messy in practice.'], ask: ['Do you take small cases?', 'What would this cost for a small shop?', 'Is this legal everywhere?'] },
    judge: { agree: ['Respect for putting it so plainly.', 'Neutral and clear. Thank you.'], doubt: ['Courts are slow for small owners.', 'Not everyone can afford to wait for a ruling.'], ask: ['How long does a typical case take?', 'Does a settlement count as a ruling?'] },
    polit: { agree: ['Support. Small owners need this.', 'Finally someone says it.', 'This is what the business community asked for.'], doubt: ['Promises are cheap. Show me the vote.', 'Who is funding you?', 'Same words every year.'], ask: ['When does this take effect?', 'Who pays for it?', 'Will there be a transition period?'] },
    owner: { agree: ['Proud of this company.', 'Customer here. Keep it up.', 'Leadership that explains itself is rare.'], doubt: ['Words after a bad day. Let us see the next report.', 'Fine statement. What about the customers who were hurt?'], ask: ['Is the dividend safe?', 'Any plan for new hires?'] },
    general: { agree: ['Well said.', 'Agree. Seen the same in my own business.', 'Good point.'], doubt: ['I am not sure about that.', 'Where is the evidence?'], ask: ['Can you say more?', 'How does this work in practice?'] }
  };
  const REPLY = { police: ['Thank you for the question. Please keep the records and write to our office.', 'Good question. Check the official notice first, and keep every document.'], lawyer: ['Good question. Message me with the details and I will tell you honestly.', 'It depends on the paperwork. Write to me and I will look at it.'], judge: ['The court answers in the courtroom, with the facts in front of it.'], polit: ['Thank you. My office is reading every comment.', 'I hear you, and I will keep working on it.'], company: ['Thanks for the comment. Our team reads every message.', 'We appreciate the feedback and will follow up.'], owner: ['Thank you for saying so. I read every comment.'], news: ['Thanks for reading. We update as we confirm.'], general: ['Thanks for the comment.', 'Appreciate it.'] };
  const domain = p => { const w = String(p.who); if (/^pw:police/.test(w)) return 'police'; if (/^pw:lawyer/.test(w)) return 'lawyer'; if (w === 'pw:judge') return 'judge'; if (/^pw:(politician|president)/.test(w)) return 'polit'; if (/^co:/.test(w)) return 'company'; if (w === 'news' || /^pw:/.test(w) || p.kind === 'news') return 'news'; if (BW.CHARS[w] && w !== 'uday' && w !== 'mia') return 'owner'; return 'general'; };
  const coIn = text => (BW.LISTED || []).find(c => String(text || '').indexOf(c.name) >= 0) || (BW.LISTED || [])[0];
  const persona = (seed, i) => { const c = BW.CROWD.filter(x => !x.char), x = c[hash(seed + ':p' + i) % c.length]; return x; };
  const likes = p => BW.likes(p);

  X.npcComments = p => {
    const n = Math.min(9, Math.round(Math.sqrt(likes(p)) / 2.6)), d = domain(p), pool = POOL[d] || POOL.general, co = coIn((p.title || '') + ' ' + p.text), age = Math.max(0, W().h - p.t), out = [];
    for (let i = 0; i < n; i++) {
      if (age < i * .9 + .3) break;
      const r = rn(p.id, 's' + i), stance = r < .5 ? 'agree' : r < .72 ? 'doubt' : 'ask', ps = persona(p.id, i);
      out.push({ name: ps.name, role: ps.role, img: ps.img, stance: stance, text: pk(pool[stance], p.id, 't' + i).replace(/\{co\}/g, co.name).replace(/\{city\}/g, co.city) });
    }
    return out;
  };
  X.commentCount = p => X.npcComments(p).length + ((st().c[p.id] || []).length);
  X.shareList = p => {
    const n = Math.round(likes(p) * (.04 + rn(p.id, 'sh') * .09)), names = [], base = BW.CROWD.filter(x => !x.char);
    for (let i = 0; i < Math.min(3, n); i++) names.push(base[hash(p.id + ':sn' + i) % base.length].name);
    return { n: n, names: names };
  };

  /* ---------- the action bar under a post ---------- */
  X.bar = function (p, like, afterRedraw) {
    const S0 = st(), box = h('div', { class: 'soc' }), panel = h('div', { class: 'soc-panel hide' });
    let open = false;
    const drawBar = () => {
      box.textContent = '';
      const sl = X.shareList(p), mine = !!S0.sh[p.id], cc = X.commentCount(p);
      const who0 = who(p.who);
      BW.put(box, h('div', { class: 'soc-row' }, like,
        h('button', { class: 'like' + (open ? ' on' : ''), type: 'button', onclick: () => { open = !open; panel.classList.toggle('hide', !open); drawBar(); if (open) drawPanel(); BW.sfx('tick'); } }, ui.icon('feed', 16), 'Comment ', h('span', { class: 'like-n', text: cc })),
        h('button', { class: 'like' + (mine ? ' on' : ''), type: 'button', onclick: () => X.share(p) }, ui.icon('arrow', 16), 'Share ', h('span', { class: 'like-n', text: sl.n + (mine ? 1 : 0) }))),
        sl.n ? h('div', { class: 'soc-shared small muted', text: 'Shared by ' + sl.names.join(', ') + (sl.n > sl.names.length ? ' and ' + (sl.n - sl.names.length) + ' others' : '') + '. They agree with ' + who0.name + '.' }) : null);
      box.appendChild(panel);
    };
    const drawPanel = () => {
      panel.textContent = '';
      const all = X.npcComments(p).map(c => ({ n: c.name, r: c.role, face: c.img, st: c.stance, t: c.text })).concat((S0.c[p.id] || []).map(c => ({ n: c.me ? (S().name || 'You') : c.n, r: c.me ? 'You' : c.r, me: c.me, st: c.me ? '' : 'reply', t: c.text, face: c.face })));
      const input = h('input', { class: 'input', type: 'text', maxlength: 240, placeholder: 'Write a comment...', onkeydown: e => { if (e.key === 'Enter') send(); } });
      const send = () => {
        const t = input.value.trim(); if (!t) return;
        (S0.c[p.id] = S0.c[p.id] || []).push({ me: 1, text: t, t: W().h }); BW.save.commit(); BW.sfx('msg');
        const d = domain(p), reply = Math.random() < .7, ps = persona(p.id + t, 1), author = who(p.who);
        const authorReplies = d !== 'general' && d !== 'news' && Math.random() < .5;
        if (reply) setTimeout(() => { (S0.c[p.id] = S0.c[p.id] || []).push(authorReplies ? { n: author.name, r: author.role + ' (author)', text: pk(REPLY[d] || REPLY.general, t, 'r') } : { n: ps.name, r: ps.role, face: ps.img, text: pk(['Fair point.', 'I see it the same way.', 'I disagree, but I respect the take.', 'Good question. Anyone know the answer?', 'Thanks for adding that.'], t, 'x') }); BW.save.commit(); if (panel.isConnected && open) drawPanel(); drawBar(); }, 1500 + Math.random() * 1500);
        drawPanel(); drawBar();
      };
      BW.put(panel, all.length ? all.map(c => h('div', { class: 'soc-c' + (c.me ? ' me' : '') }, c.me ? BW.avatar(S().name, 30) : c.face ? h('span', { class: 'ava', style: { width: '30px', height: '30px' } }, h('img', { src: c.face, alt: '' })) : BW.avatar(c.n, 30),
        h('div', { class: 'grow' }, h('div', { class: 'row' }, h('b', { text: c.n }), h('span', { class: 'muted small', text: c.r }), c.st && c.st !== 'reply' ? h('span', { class: 'pill ' + (c.st === 'agree' ? 'g' : c.st === 'doubt' ? 'r' : 'y'), text: c.st === 'agree' ? 'Agrees' : c.st === 'doubt' ? 'Doubts' : 'Asks' }) : null), h('div', { text: c.t })))) : h('p', { class: 'muted small', text: 'No comments yet. Be the first.' }),
        h('div', { class: 'row', style: { marginTop: '8px' } }, input, ui.btn('Send', send, 'sm primary')));
    };
    drawBar(); box.appendChild(panel);
    return box;
  };

  /* ---------- sharing: one line of your own, shown with the original ---------- */
  X.share = function (p) {
    const S0 = st(); if (S0.sh[p.id]) return ui.toast('You already shared this post.', '');
    const a = who(p.who), input = h('textarea', { class: 'input', rows: 3, maxlength: 200, placeholder: 'Why do you agree? (optional)', style: { width: '100%' } });
    ui.modal({ title: 'Share this post', body: h('div', { class: 'col' }, h('p', { class: 'muted', text: 'Sharing means you agree with ' + a.name + '. Everyone in your feed will see it with your name on it.' }), h('div', { class: 'soc-quote' }, h('b', { text: p.title || a.name }), h('div', { class: 'small', text: clip(p.text, 200) })), input),
      buttons: [{ label: 'Share', cls: 'primary', fn: () => { S0.sh[p.id] = 1; BW.live.postRaw(0, { who: 'me', kind: 'share', ref: p.id, orig: { who: p.who, title: p.title || '', text: p.text, img: p.img || '' }, text: input.value.trim() || 'I agree with this.' }); BW.save.commit(); BW.sfx('good'); ui.toast('Shared.', 'good'); } }, { label: 'Cancel', cls: 'ghost' }] });
  };
  X.shareCard = function (p, w) {
    const o = p.orig || {}, a = who(o.who || 'news');
    return h('div', { class: 'card post share' }, h('div', { class: 'post-h' }, w.ava(40), h('div', { class: 'grow' }, h('b', { text: w.name }), h('span', { class: 'muted small', text: ' shared a post . ' + BW.live.ago(p.t) })), h('span', { class: 'pill g', text: 'Agrees with ' + a.name })),
      h('div', { class: 'prose', text: p.text }),
      h('div', { class: 'soc-quote' }, h('div', { class: 'row' }, a.ava(30), h('b', { text: a.name }), h('span', { class: 'muted small', text: a.role })), o.title ? h('div', { class: 'ad-head', text: o.title }) : null, h('div', { class: 'small', text: clip(o.text, 260) }), o.img ? h('img', { class: 'post-img', src: BW.news2.src({ img: o.img }), alt: '', loading: 'lazy' }) : null));
  };
  /* other people share posts too */
  X.npcShare = function () {
    const w = W(), pool = w.feed.slice(0, 24).filter(x => x.kind !== 'share' && x.big), orig = pool[Math.floor(Math.random() * pool.length)]; if (!orig) return;
    const base = BW.CROWD.map((c, i) => ({ c: c, i: i })).filter(x => !x.c.char), s = base[Math.floor(Math.random() * base.length)], a = who(orig.who);
    const lines = ['Sharing because I agree with ' + a.name + '. Worth a read.', 'Exactly right. Every owner should see this.', 'Agree. Sharing it with my team.', 'This is the clearest version of it I have read.', 'Saving this one, and sharing it.'];
    BW.live.postRaw(0, { who: 'crowd:' + s.i, kind: 'share', ref: orig.id, orig: { who: orig.who, title: orig.title || '', text: orig.text, img: orig.img || '' }, text: lines[Math.floor(Math.random() * lines.length)] });
  };

  /* ---------- people search ---------- */
  function entities() {
    const out = [], P = BW.POWER, add = e => out.push(e);
    Object.keys(BW.CHARS).forEach(k => { const c = BW.CHARS[k]; if (!c.name || c.crowd) return; add({ key: k, dm: k, name: c.name, role: c.title, grp: 'people', ava: s => BW.avatar(c.name, s), go: { type: 'char', id: k } }); });
    BW.CROWD.forEach((c, i) => { if (c.char) return; add({ key: 'crowd:' + i, dm: 'x' + i, name: c.name, role: c.role, grp: 'people', ava: s => BW.avatar(c.name, s), go: { type: 'person', id: i } }); });
    (BW.people && BW.people.list ? BW.people.list() : []).forEach(sc => add({ key: 'side:' + sc.id, dm: sc.id, name: sc.name, role: sc.role, grp: 'people', ava: s => BW.people.avatar(sc, s), go: { type: 'side', id: sc.id } }));
    Object.keys(P.people).forEach(i => { const q = P.people[i], k = q.kind; if (k === 'law' && !(BW.power.state().found[i])) return; add({ key: 'pw:' + i, dm: i, name: q.name, role: q.title, grp: k === 'rep' ? 'news' : 'gov', ava: s => BW.power.avatar(i, s), go: { type: 'pw', id: i } }); });
    Object.keys(P.channels).forEach(i => { const c = P.channels[i]; add({ key: 'pw:' + i, dm: null, name: c.name, role: 'News channel', grp: 'news', ava: s => BW.power.chAvatar(i, s), go: { type: 'pw', id: i } }); });
    BW.live.all().forEach(c => add({ key: 'co:' + c.tk, dm: null, name: c.name, role: c.sector + ' / ' + c.city, grp: 'co', co: c, ava: s => BW.feedgen.who('co:' + c.tk).ava(s), go: { type: 'co', id: c.tk } }));
    return out;
  }
  X.miniPost = p => {
    const w = who(p.who), cc = X.commentCount(p);
    if (p.kind === 'share') return X.shareCard(p, w);
    return h('div', { class: 'card post' }, h('div', { class: 'post-h' }, w.ava(40), h('div', { class: 'grow' }, h('b', { text: w.name }), h('div', { class: 'muted small', text: w.role + ' . ' + BW.live.ago(p.t) })), p.tag ? h('span', { class: 'pill ' + (p.tagc || ''), text: p.tag }) : null),
      p.title ? h('div', { class: 'ad-head', text: p.title }) : null, h('div', { class: 'prose', text: p.text }), p.img ? h('img', { class: 'post-img', src: BW.news2.src({ img: p.img }), alt: '', loading: 'lazy' }) : null,
      h('div', { class: 'muted small', style: { marginTop: '6px' }, text: BW.ads.compact(BW.likes(p)) + ' likes . ' + cc + ' comments' }));
  };
  X.people = function (box) {
    let q = '', grp = 'all', cur = null; const all = entities();
    const left = h('div', { class: 'dm-list' }), right = h('div', { class: 'dm-pane soc-prof' });
    const GR = [['all', 'Everyone'], ['people', 'People'], ['gov', 'Officials and law'], ['news', 'News'], ['co', 'Companies']];
    function draw() {
      left.textContent = ''; right.textContent = '';
      const rows = all.filter(e => (grp === 'all' || e.grp === grp) && (!q || (e.name + ' ' + e.role).toLowerCase().indexOf(q) >= 0)).slice(0, 80);
      BW.put(left, h('input', { class: 'input', type: 'text', placeholder: 'Search people, officials, reporters, companies', value: q, oninput: e => { q = e.target.value.toLowerCase(); drawList(); } }),
        h('div', { class: 'row wrap', style: { margin: '6px 0' } }, GR.map(g => h('button', { class: 'seg-b' + (grp === g[0] ? ' on' : ''), type: 'button', text: g[1], onclick: () => { grp = g[0]; draw(); } }))), h('div', { class: 'soc-list' }));
      drawList(); drawProf();
    }
    function drawList() {
      const lst = left.querySelector('.soc-list'); if (!lst) return; lst.textContent = '';
      const rows = all.filter(e => (grp === 'all' || e.grp === grp) && (!q || (e.name + ' ' + e.role).toLowerCase().indexOf(q) >= 0)).slice(0, 80);
      BW.put(lst, rows.length ? rows.map(e => h('button', { class: 'dm-row' + (cur === e ? ' on' : ''), type: 'button', onclick: () => { cur = e; drawList(); drawProf(); } }, e.ava(38), h('div', { class: 'grow', style: { minWidth: 0 } }, h('b', { text: e.name }), h('div', { class: 'muted small dm-snip', text: e.role })))) : h('p', { class: 'muted small', text: 'Nobody matches that search.' }));
    }
    function drawProf() {
      right.textContent = ''; if (!cur) { BW.put(right, h('div', { class: 'empty' }, ui.pic('megaphone', 56), h('h3', { text: 'Find anyone on FaceBiz' }), h('p', { class: 'muted', text: 'Search a name or a job: police, lawyer, baker, reporter, a company. Open a profile to read what they post.' }))); return; }
      const e = cur, posts = W().feed.filter(p => p.who === e.key || (p.kind === 'share' && p.orig && p.orig.who === e.key)).slice(0, 12), o = e.co && W().co[e.co.tk];
      BW.put(right, h('div', { class: 'soc-phead' }, e.ava(84), h('div', { class: 'grow' }, h('h2', { text: e.name }), h('div', { class: 'muted', text: e.role }),
        o ? h('div', { class: 'row wrap', style: { marginTop: '6px' } }, h('span', { class: 'pill', text: F.usd2(o.p) }), h('span', { class: 'pill ' + (o.p >= o.open ? 'g' : 'r'), text: F.spct(o.p / o.open - 1) + ' today' })) : null,
        h('div', { class: 'row wrap', style: { marginTop: '8px' } }, e.dm ? ui.btn('Message', () => ui.go('feed', { tab: 'msg', to: e.dm }), 'primary sm') : null, ui.btn(e.co ? 'Company page on Boogle' : 'Full profile on Boogle', () => ui.go('bugle', e.go), 'sm')))),
        h('div', { class: 'lbl', text: 'Posts (' + posts.length + ')' }), posts.length ? posts.map(X.miniPost) : h('p', { class: 'muted', text: 'No posts yet. Profiles post as the world clock runs.' }));
    }
    draw(); BW.put(box, h('div', { class: 'dm' }, left, right));
    return () => { };
  };
})(window.BW);
