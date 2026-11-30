/* Business World - makes long reading text easier on the eye.
   After a screen is drawn, long paragraphs (bios, WikiBiz, guides) get: a bold first sentence, amber money/number marks,
   green and red words for gains and losses, violet quotes, and very long paragraphs are split in two.
   Chat, feed posts, buttons and dark headers are left alone. */
(function (BW) {
  'use strict';
  const NUM = '\\$\\s?\\d[\\d,]*(?:\\.\\d+)?(?:\\s?(?:trillion|billion|million|thousand|bn|m|k)\\b)?|\\b\\d[\\d,]*(?:\\.\\d+)?\\s?(?:%|percent|trillion|billion|million)(?![a-z])|\\b(?:1[5-9]\\d\\d|20[0-4]\\d)\\b';
  const BAD = '\\b(?:lost|loss(?:es)?|fail(?:ed|ure|ures)?|bankrupt(?:cy)?|debts?|fraud|collaps(?:e|ed)|crash(?:ed)?|scams?|fired|traps?|mistakes?|risks?|broke|ruined?|lawsuits?|penalt(?:y|ies)|evasion)\\b';
  const GOOD = '\\b(?:profits?|profitable|grew|growth|won|trust|saved|success(?:ful)?|record|survived|recovered|breakthrough|wins?)\\b';
  const QUO = '\\u201c[^\\u201d]{20,220}\\u201d|"[^"\\n]{20,220}"';
  const RX = new RegExp('(' + QUO + ')|(' + NUM + ')|(' + BAD + ')|(' + GOOD + ')', 'gi');
  const SKIP = '.post,.chat,.dm,.uday,.utip,.kb-hero,.kb-case-hero,.sc-body,.cert,.hero2,.modal-h,button,a,input,textarea,.hl,.nrow,.ncard,.kb-tile,.res';

  function mark(node) {
    const t = node.nodeValue; RX.lastIndex = 0; let m, last = 0, frag = null;
    while ((m = RX.exec(t))) {
      if (!m[0]) { RX.lastIndex++; continue; }
      frag = frag || document.createDocumentFragment();
      if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
      const s = document.createElement('span'); s.className = 'hl ' + (m[1] ? 'hl-q' : m[2] ? 'hl-n' : m[3] ? 'hl-bad' : 'hl-good'); s.textContent = m[0];
      frag.appendChild(s); last = m.index + m[0].length;
    }
    if (frag) { if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last))); node.parentNode.replaceChild(frag, node); }
  }
  function split(p) {
    const t = p.textContent; if (t.length < 720 || p.children.length) return;
    let cut = -1, best = 1e9; const re = /[.!?]\s+(?=[A-Z"“])/g; let m;
    while ((m = re.exec(t))) { const d = Math.abs(m.index + 1 - t.length / 2); if (d < best) { best = d; cut = m.index + 1; } }
    if (cut < 200 || t.length - cut < 200) return;
    const q = p.cloneNode(false); q.textContent = t.slice(cut).trim(); p.textContent = t.slice(0, cut); p.after(q); return q;
  }
  function lead(p) {
    const n = p.firstChild; if (!n || n.nodeType !== 3 || p.textContent.length < 300) return;
    const t = n.nodeValue, m = /^(.{40,170}?[.!?])(\s|$)/.exec(t); if (!m) return;
    const b = document.createElement('span'); b.className = 'hl hl-lead'; b.textContent = m[1];
    const rest = document.createTextNode(t.slice(m[1].length)); p.replaceChild(rest, n); p.insertBefore(b, rest);
  }
  function enrich(root) {
    root = root || document.getElementById('view'); if (!root) return;
    const list = Array.from(root.querySelectorAll('.prose')).filter(p => !p.dataset.rich && p.textContent.length > 160 && !p.closest(SKIP));
    list.forEach(p => {
      p.dataset.rich = 1;
      const extra = p.tagName === 'P' ? split(p) : null;
      [p, extra].forEach(x => {
        if (!x) return; x.dataset.rich = 1;
        if (x.tagName === 'P') lead(x);
        const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode.closest('.hl') || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT }), nodes = [];
        while (w.nextNode()) nodes.push(w.currentNode);
        nodes.forEach(mark);
      });
    });
  }
  BW.rich = enrich;
  /* run after each screen change and when a screen redraws itself */
  let tm = 0; const later = () => { clearTimeout(tm); tm = setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(() => enrich(), { timeout: 400 }) : enrich()), 90); };
  const boot = () => {
    const v = document.getElementById('view'); if (!v) return setTimeout(boot, 400);
    new MutationObserver(later).observe(v, { childList: true, subtree: true });
    later();
  };
  boot();
})(window.BW);
