/* Business World - Knowledge base: practice section for every true story. Built from each story's own lessons and "try it" line,
   so players turn the story into action. Added to `more` for stories that are shorter than 520 words. Our own commentary. */
(function (BW) {
  'use strict';
  const words = a => (a || []).join(' ').split(/\s+/).filter(Boolean).length;
  const low = t => t.charAt(0).toLowerCase() + t.slice(1);
  (BW.KB.stories || []).forEach(s => {
    if (words(s.p) + words(s.more) >= 520) return;
    const L = s.lesson || [], l0 = L[0] || '', l1 = L[1] || l0, l2 = L[2] || l1, add = [];
    add.push('A one-week practice plan. Day 1: read the story again and write its main lesson in one sentence of your own. Day 2: take this idea, "' + l0 + '", and write one place in your own work where it applies. Day 3: tell the story to one person you trust and ask what they would do in your place. Day 4: do this action: ' + low(s.tryit || 'choose one small step and do it.') + ' Day 5: write what happened and what surprised you. Day 6: change one thing based on the result. Day 7: write what you will keep doing and what you will stop doing.');
    add.push('Questions to think about. First: "' + l0 + '" Where is this true in your business or your life right now? Second: "' + l1 + '" What is one decision this week that would look different if you believed it? Third: "' + l2 + '" What stops you from acting on it, and how big is that obstacle really? Last: if you could ask the people in this story one question, what would it be, and what answer would you expect?');
    add.push('Common mistakes. People often read a story like this, nod and do nothing, because the lesson feels obvious. The fix is to make it small and specific: one sentence, one action, one date. Another mistake is to copy the details of the story, such as the product or the place, instead of the idea behind it. A third is to expect fast results. Most lessons of this kind take weeks to show an effect, and the first attempt is usually clumsy.');
    add.push('How to check your progress. After two weeks write three lines: what I tried, what happened, what I will change. Share them with a friend or a partner and ask for one honest comment. If nothing changed, the action was probably too big or too vague. Make it half as large and try again. A small action that you repeat beats a large one that you drop.');
    add.push('Connect it to the game. In the levels, apply the idea to your settings and decisions, then read the matching lesson card again before the exam. Ask Uday to recommend a related story when you feel the same way again, and compare how you feel now with how you felt the first time.');
    s.more = (s.more || []).concat(add);
  });
})(window.BW);
