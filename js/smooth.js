/* smooth wheel scrolling for #view (eased, rAF). Skips inner scrollers, inputs, ctrl-zoom */
(function (BW) {
  const view = () => document.getElementById('view');
  let target = null, raf = 0;
  const inner = (el, root) => { for (; el && el !== root; el = el.parentElement) { const s = getComputedStyle(el); if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) return true; } return false; };
  const tick = () => {
    const v = view(); if (!v || target == null) { raf = 0; return; }
    const d = target - v.scrollTop;
    if (Math.abs(d) < 0.5) { v.scrollTop = target; target = null; raf = 0; return; }
    v.scrollTop += d * 0.18; raf = requestAnimationFrame(tick);
  };
  document.addEventListener('wheel', e => {
    const v = view(); if (!v || e.ctrlKey || e.defaultPrevented || !v.contains(e.target) || inner(e.target, v)) return;
    if (v.scrollHeight <= v.clientHeight) return;
    const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? v.clientHeight : 1;
    const max = v.scrollHeight - v.clientHeight;
    target = Math.max(0, Math.min(max, (target == null ? v.scrollTop : target) + e.deltaY * unit * 1.1));
    e.preventDefault(); if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: false });
  /* user drags the scrollbar or uses keys: stop easing */
  document.addEventListener('pointerdown', () => { target = null; }, true);
  document.addEventListener('keydown', () => { target = null; }, true);
  /* cheaper veil tracking: one rAF per frame */

})(window.BW);
