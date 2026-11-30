/* Business World - small text generator so that texts do not repeat.
   tg.pick(list, key): a random item that was not one of the last few used for that key.
   tg.expand(grammar, symbol, ctx): fills {name} from the grammar (random, recursive) or from ctx.
   tg.syn(text): swaps common phrases for equivalent ones, at random. tg.cap(text): capital first letter. */
(function (BW) {
  'use strict';
  const tg = BW.tg = {}, recent = {};
  tg.pick = (arr, key) => {
    if (!arr || !arr.length) return '';
    const r = recent[key] || (recent[key] = []), keep = Math.min(8, Math.floor(arr.length / 2));
    let c; for (let i = 0; i < 10; i++) { c = arr[Math.floor(Math.random() * arr.length)]; if (keep < 1 || r.indexOf(c) < 0) break; }
    r.push(c); while (r.length > keep) r.shift(); return c;
  };
  tg.cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  tg.expand = function (g, sym, ctx, depth) {
    depth = depth || 0; ctx = ctx || {};
    const src = g[sym]; let t = Array.isArray(src) ? tg.pick(src, 'g:' + sym) : String(src == null ? '' : src);
    if (depth > 6) return t;
    return t.replace(/\{(\w+)\}/g, (m, k) => g[k] != null ? tg.expand(g, k, ctx, depth + 1) : ctx[k] != null ? ctx[k] : m);
  };
  /* phrase swaps: [pattern, [alternatives]] (the first group of the pattern is kept when an alternative has $1) */
  const SYN = [
    [/\bI need partners\b/, ['I am looking for partners', 'I want partners', 'I need people to join me']],
    [/\bI am opening\b/, ['I am about to open', 'I am setting up', 'I will open']],
    [/\babout (\{ret\}|[\d.]+x) back in\b/, ['roughly $1 back in', 'around $1 returned within', 'close to $1 back in']],
    [/\bback in (\{days\}|\d+) days\b/, ['after $1 days', 'within $1 days']],
    [/\bI pay about\b/, ['I will pay about', 'you get roughly', 'I will pay you around']],
    [/\bPut in\b/, ['Join with', 'Come in with', 'Commit']],
    [/\bBuy it together\b/, ['Let us buy it together', 'We buy it as a team']],
    [/\bI have a buyer\b/, ['A buyer is waiting', 'I already have a buyer']],
    [/\bMy ([a-z -]+) needs\b/, ['My $1 is short of', 'My $1 is looking for']],
    [/\bI will lend you\b/, ['I can lend you', 'I am ready to lend you']],
    [/\bexpect about\b/i, ['expect roughly', 'you can count on about']],
    [/\bhas loyal customers\b/, ['keeps its loyal customers', 'still has loyal customers']],
    [/\bThe owner of\b/, ['The owner behind', 'The man who runs']]
  ];
  tg.syn = t => { let s = String(t); SYN.forEach(r => { if (Math.random() < .55) { const alt = r[1][Math.floor(Math.random() * r[1].length)]; s = s.replace(r[0], (m, a) => alt.replace(/\$1/g, a || '')); } }); return s; };
})(window.BW);
