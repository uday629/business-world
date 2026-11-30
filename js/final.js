/* Business World - the final meeting with Rocket Faller. Unlocks at CONFIG.finalNetWorth.
   Six rounds. Each choice moves his respect (r) and his pride (p). Agreeing to break the law ends it.
   Win: a partnership deal and the ending. Lose: he starts a price war on your empire; retry in 7 game days. */
(function (BW) {
  'use strict';
  const h = BW.h, ui = BW.ui, uday = BW.uday, F = BW.fmt, C = BW.CONFIG;
  const S = () => BW.save.d;
  const RF = 'Rocket Faller';
  const ROUNDS = [
    { mood: 'ambitious', say: 'You have ten minutes. Everybody who sits in that chair wants something. What do you want?',
      opts: [
        ['Tell him he is the greatest businessman alive and you are honoured', -1, 0, 'He yawns. "I own mirrors. I do not need visitors to be one."'],
        ['Say exactly what you propose, and what it earns him, in numbers', 2, 0, '"Numbers. Good. Continue."'],
        ['Ask him: "What would make this the best ten minutes of your week?"', 2, 1, 'He pauses. Nobody asks him questions. "An idea I have not heard before."'],
        ['Warn him you will report Faller Group to antitrust regulators unless he deals', -2, -2, 'His face does not move. "Then we are enemies. I like enemies. They are easier to plan for."']] },
    { mood: 'laughing', say: 'Here is my offer. I buy everything you own for 40 percent of what you think it is worth. Cash. Today. You retire rich and I sleep well.',
      opts: [
        ['Accept: it is still a fortune', -3, 0, '"So you are a seller, not a builder. Thank you for your time."', 'sold'],
        ['Calmly mention that Berkline Holdings has offered a partnership too, and you are not in a hurry', 2, 0, 'He knows Waffel Ban does not bluff. "Fine. No more games."'],
        ['Say: "It sounds like you see me as a threat you would rather own than fight."', 2, 1, '"...Perhaps." He almost smiles. Naming his feeling took the heat out of it.'],
        ['Stand up and shout that he insults you', -2, -1, '"Sit down. Emotion is expensive. You just raised your price of doing business with me."']] },
    { mood: 'angry', say: 'Why should I not do to you what I do to everyone? I cut prices until you run out of cash. It has never failed.',
      opts: [
        ['Beg him not to', -2, 0, '"Begging is information. Now I know you are afraid."'],
        ['Show him: two years of cash, customers under long contracts, costs lower than his', 2, 0, '"Two years." He does the maths. A price war would cost him more than it costs you.'],
        ['Propose dividing nothing, but building something new together: a market neither of you owns yet', 2, 1, '"Competition is for losers," he says, half to himself. "A new market with no rivals... continue."'],
        ['Threaten to start a price war against him first', -2, -1, 'He laughs. "With what? I have more cash than your country has patience."']] },
    { mood: 'laughing', say: 'Simpler idea. We stop competing. You set your prices, I set mine, same numbers, every quarter. Nobody needs to know.',
      opts: [
        ['Agree. It is easy money', -9, 0, 'You shake hands. Eighteen months later prosecutors charge you both with price fixing. Your empire is frozen.', 'crime'],
        ['Refuse: price fixing is a crime. Offer a legal joint venture with its own prices instead', 2, 1, '"You know the law. My last three partners did not. Good."'],
        ['Say you will think about it', -1, 0, '"Thinking is how people get caught. Next question."']] },
    { mood: 'tension', say: 'Magma Media printed a cartoon of me this morning. A small old man counting coins. People are laughing. Did you see it?',
      opts: [
        ['Laugh and say it was quite funny', -2, -3, 'The room goes cold. You have just found his weak point by stepping on it.'],
        ['Offer to announce the deal as his idea, with him on the stage: the man who builds the future', 1, 2, 'Dale Carnegie\'s oldest rule: let the other person feel the idea is theirs. "On the stage... yes."'],
        ['Say Volcania owns Magma Media and is short-selling his companies, and show him the trades', 2, 1, '"Volcania." He writes the name down slowly. "You just did me a favour. I remember favours."'],
        ['Change the subject quickly', 0, 0, 'He lets it go. Barely.']] },
    { mood: 'ambitious', say: 'Final terms. What exactly do you want from Rocket Faller?',
      opts: [
        ['A 50/50 joint venture for a new market: I run it, you fund half, neutral board, profits split by stake', 2, 1, 'He reads it twice. "Fair. I hate fair. Sign."'],
        ['Everything: 70% for me, he funds it all, and he steps back from my markets for ten years', -2, -1, '"Greed. I recognise it. In others I do not tolerate it."'],
        ['Whatever he thinks is fair', -1, 0, '"Fair to me is everything. You should not have asked."'],
        ['A merger: one company, his name first, my team running operations, my shares protected by contract', 1, 2, '"My name first." He likes that more than he admits.']] }
  ];

  BW.views.faller = {
    title: 'The Faller Meeting',
    render(root) {
      const d = S(), f = d.final = d.final || { tries: 0 }, nw = BW.bank.netWorth(), W = BW.live.W();
      const wrap = h('div', { class: 'col', style: { maxWidth: '880px', margin: '0 auto' } });
      BW.put(root, wrap);
      if (f.won) return ending(wrap, f);
      if (nw < C.finalNetWorth) { BW.put(wrap, h('div', { class: 'empty' }, BW.avatar(RF, 140, 'laughing'), h('h2', { text: 'He will not see you yet.' }), h('p', { text: 'Rocket Faller meets people worth at least ' + F.usd(C.finalNetWorth) + '. You are worth ' + F.usd(nw) + '.' }))); return; }
      if (f.retry && W.h < f.retry) { BW.put(wrap, h('div', { class: 'empty' }, BW.avatar(RF, 140, 'angry'), h('h2', { text: 'His office is not answering.' }), h('p', { text: 'After your last meeting he needs time to forget. Try again in ' + BW.game.clock(f.retry - W.h) + '.' }))); return; }
      let i = 0, r = 0, p = 0, end = null;
      const log = [];
      function draw() {
        wrap.textContent = '';
        const R = ROUNDS[i];
        BW.put(wrap,
          h('div', { class: 'card row', style: { gap: '18px', alignItems: 'flex-start' } }, BW.avatar(RF, 150, R.mood),
            h('div', { class: 'grow col' }, h('div', { class: 'lbl', text: 'Faller Tower, New York. Round ' + (i + 1) + ' of ' + ROUNDS.length }), h('h2', { text: '"' + R.say + '"' }),
              h('div', { class: 'row wrap' }, h('span', { class: 'pill ' + (r >= 0 ? 'g' : 'r'), text: 'His respect: ' + (r > 3 ? 'high' : r > 0 ? 'rising' : r === 0 ? 'neutral' : 'falling') }), h('span', { class: 'pill ' + (p >= 0 ? 'y' : 'r'), text: 'His pride: ' + (p >= 2 ? 'flattered' : p >= 0 ? 'calm' : 'hurt') })))),
          h('div', { class: 'card col' }, h('div', { class: 'lbl', text: 'Your answer' }), R.opts.map(o => h('button', { class: 'opt', type: 'button', text: o[0], onclick: () => pick(o) }))),
          log.length ? h('div', { class: 'card news', style: { maxHeight: 'none' } }, log.map(x => h('div', { class: 'news-i ' + x[1], text: x[0] }))) : null);
      }
      function pick(o) {
        r += o[1]; p += o[2]; BW.sfx(o[1] > 0 ? 'good' : 'bad');
        log.unshift([o[3], o[1] > 0 ? 'g' : o[1] < 0 ? 'r' : '']);
        if (o[4]) { end = o[4]; return finish(); }
        if (r <= -5 || p <= -4) { end = 'thrown'; return finish(); }
        i++;
        if (i >= ROUNDS.length) return finish();
        draw();
      }
      function finish() {
        const win = !end && r >= 7 && p >= 1;
        f.tries++;
        if (win) { f.won = W.h; f.r = r; f.p = p; BW.save.commit(); BW.sfx('win'); return (BW.story ? BW.story.finalContract() : Promise.resolve()).then(() => { uday.say('You did not beat him. You did something harder: you made him want you as a partner. That is how the biggest deals in history were made.', 'celebrate'); ending(wrap, f); }); }
        const hit = end === 'crime' ? .5 : end === 'sold' ? 0 : .15;
        let lost = 0;
        BW.bank.holdings().forEach(x => { lost += x.v * hit; x.v *= 1 - hit; });
        f.retry = W.h + 24 * 7; BW.save.commit();
        wrap.textContent = '';
        BW.put(wrap, h('div', { class: 'card hero' }, BW.avatar(RF, 140, end === 'sold' ? 'laughing' : 'angry'),
          h('h1', { text: end === 'crime' ? 'Indicted' : end === 'sold' ? 'You sold yourself short' : 'No deal' }),
          h('p', { class: 'prose', text: end === 'crime' ? 'Agreeing to fix prices was the end. Regulators froze half of your empire\'s value in fines and legal costs.' : end === 'sold' ? 'He respects builders, not sellers. The meeting is over.' : 'He was not convinced. Faller Group starts a price war in your markets: your businesses lose ' + F.usd(lost) + ' in value.' }),
          h('p', { class: 'muted', text: 'Study what moved him and what did not. You can ask for another meeting in 7 game days.' }),
          h('div', { class: 'row end' }, ui.btn('Read: Getting to Yes', () => ui.go('wiki', { type: 'book', id: 'yes' }), 'ghost'), ui.btn('Back to Dashboard', () => ui.go('home'), 'primary'))));
        if (end !== 'sold') uday.say('He is a mirror. Pressure meets pressure, flattery meets contempt, and fear meets a price war. What did he respect?', 'thinking');
      }
      uday.say('Rocket Faller agreed to one meeting. He has never lost a negotiation he cared about. Remember everything you learned: interests, alternatives, honesty, and his pride.', 'advice').then(draw);
    }
  };

  /* the ending you earned, and who was honest in this run */
  function epilogue() {
    const e = BW.story.epilogue();
    return h('div', { class: 'col', style: { textAlign: 'left', margin: '14px 0' } },
      h('div', { class: 'end-img', style: { backgroundImage: 'url(assets/img/' + (e.honesty >= 3 ? 'ending_honest' : e.honesty <= -4 ? 'ending_ruin' : e.honesty <= -2 ? 'ending_shady' : 'ending_quiet') + '.webp)' } }),
      h('div', { class: 'wsec ' + (e.honesty >= 3 ? 'g' : e.honesty <= -2 ? 'r' : 'y') + ' col' }, h('div', { class: 'lbl', text: 'Your ending' }), h('h2', { text: e.title }), h('p', { class: 'prose', text: e.text }), h('p', { class: 'prose', style: { fontStyle: 'italic' }, text: '"' + e.uday + '" Uday' })),
      h('div', { class: 'card col' }, h('div', { class: 'lbl', text: 'Who they really were in this game' }),
        h('div', { class: 'row wrap' }, e.recap.map(x => h('span', { class: 'pill ' + (x[1] === 'honest' ? 'g' : 'r'), text: x[0] + ': ' + x[1] }))),
        h('p', { class: 'muted small', text: 'Next game they may be different. Start a new career and read the signs again.' })));
  }

  function ending(wrap, f) {
    const d = S();
    wrap.textContent = '';
    BW.put(wrap, h('div', { class: 'cert' }, h('div', { class: 'row', style: { justifyContent: 'center', gap: '18px' } }, BW.avatar(d.name || 'You', 110, 'happy'), BW.avatar(RF, 110, 'happy')),
      h('div', { class: 'lbl', text: 'Business World: the deal of the century' }), h('h1', { text: d.name + ' and Rocket Faller' }),
      h('p', { class: 'prose', text: 'From $0 in Boise to a partnership with the richest man in America. You built a store, an agency, factories, a property fund and an investment firm. You were lied to, squeezed, tempted and tested, and you learned from every failure.' }),
      h('div', { class: 'kpis', style: { margin: '14px 0' } }, ui.kpi('Net worth', F.usd(BW.bank.netWorth())), ui.kpi('Levels', BW.game.passedCount() + ' / ' + BW.LEVELS.length), ui.kpi('Stars', BW.game.stars() + ' / ' + BW.LEVELS.length * 3), ui.kpi('Meetings needed', String(f.tries))),
      BW.story ? epilogue() : null,
      h('p', { class: 'muted', text: 'Created by ' + C.studio + '. The world keeps running: markets, people and your empire. Keep playing, replay levels for stars, or start a new career.' }),
      h('div', { class: 'row end' }, ui.btn('Main menu', () => BW.title(), 'ghost'))));
  }
})(window.BW);
