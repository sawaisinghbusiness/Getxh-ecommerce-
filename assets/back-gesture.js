// Progressive enhancement for pages with a visible Back control.
// Native OS gestures may consume the touch stream. Never intercept browser history.
(() => {
  const back = document.querySelector('.gx-back, .back-link');
  if (!back) return;
  const edge = document.createElement('div');
  edge.className = 'gx-back-edge';
  edge.setAttribute('aria-hidden', 'true');
  document.body.append(edge);
  let drag;
  const stop = () => {
    drag = null;
    edge.classList.remove('is-dragging', 'is-ready');
    edge.style.removeProperty('--gx-pull');
    document.removeEventListener('touchmove', move);
  };

  function move(event) {
    if (!drag || event.touches.length !== 1 || event.defaultPrevented) return stop();
    const point = event.touches[0];
    const distance = drag.x - point.clientX;
    const vertical = Math.abs(drag.y - point.clientY);
    if (vertical > Math.max(9, distance * 0.75) || distance < -4) return stop();
    if (distance < 6 && !drag.started) return;
    if (!event.cancelable) return stop();
    event.preventDefault();
    drag.started = true;
    const progress = Math.max(0, Math.min(1, distance / drag.threshold));
    edge.style.setProperty('--gx-pull', String(progress));
    edge.classList.toggle('is-ready', progress === 1);
    edge.classList.add('is-dragging');
  }

  document.addEventListener('touchstart', event => {
    stop();
    if (event.touches.length !== 1 || event.defaultPrevented || !back.getClientRects().length) return;
    const point = event.touches[0];
    if (innerWidth - point.clientX > 28 || window.visualViewport?.scale > 1) return;
    if (event.target.closest('a,button,label,input,textarea,select,summary,[contenteditable],[role="button"]')) return;
    if (document.querySelector('dialog[open],[aria-modal="true"]:not([hidden]),.nav-drawer.open')) return;
    drag = { x: point.clientX, y: point.clientY, threshold: Math.min(96, innerWidth * 0.22) };
    edge.style.top = point.clientY + 'px';
    document.addEventListener('touchmove', move, { passive: false });
  }, { passive: true });

  document.addEventListener('touchend', event => {
    if (!drag) return;
    const point = event.changedTouches[0];
    const commit = drag.started && !event.defaultPrevented && !event.touches.length &&
      drag.x - point.clientX >= drag.threshold && Math.abs(drag.y - point.clientY) < drag.threshold * 0.75;
    stop();
    if (commit) back.click();
  }, { passive: true });
  document.addEventListener('touchcancel', stop, { passive: true });
  window.addEventListener('pagehide', stop);
  window.addEventListener('blur', stop);
})();
