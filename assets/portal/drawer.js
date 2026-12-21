(() => {
  const menu = document.getElementById('sideMenu');
  const overlay = document.getElementById('menuOverlay');
  const mobile = matchMedia('(max-width: 1023px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const allowOpen = document.currentScript.hasAttribute('data-swipe-open');
  let gesture;

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.classList.contains('-translate-x-full')) {
      closeMenu();
      document.querySelector('.bnav button')?.focus({ preventScroll: true });
    }
  });

  function dxBlocked(target) {
    for (let node = target; node && node !== document.body; node = node.parentElement) {
      if (node.scrollWidth > node.clientWidth + 2 &&
          /^(auto|scroll)$/.test(getComputedStyle(node).overflowX)) return true;
    }
    return false;
  }

  document.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return finish(true);
    const target = event.target;
    if (target.closest('#placeOrderBtn, input, textarea, select, [contenteditable], [role="dialog"]')) return;
    const touch = event.touches[0];
    const open = !menu.classList.contains('-translate-x-full');
    if (open ? !menu.contains(target) && target !== overlay : !target.closest('main, .dashboard-header')) return;
    if (!open && (!allowOpen || !mobile.matches || dxBlocked(target))) return;
    gesture = { x: touch.clientX, y: touch.clientY, open, width: menu.offsetWidth, dragging: false, lastX: touch.clientX, lastTime: event.timeStamp, velocity: 0 };
  }, { passive: true });

  document.addEventListener('touchmove', event => {
    if (!gesture || event.touches.length !== 1) return finish(true);
    const touch = event.touches[0];
    const dx = touch.clientX - gesture.x;
    const dy = touch.clientY - gesture.y;
    if (!gesture.dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.1 || (gesture.open ? dx >= 0 : dx <= 0)) {
        gesture = undefined;
        return;
      }
      gesture.dragging = true;
    }
    if (event.cancelable) event.preventDefault();
    const elapsed = event.timeStamp - gesture.lastTime;
    if (elapsed > 0) {
      const delta = touch.clientX - gesture.lastX;
      gesture.velocity = (gesture.open ? -delta : delta) / elapsed;
      gesture.lastTime = event.timeStamp;
      gesture.lastX = touch.clientX;
    }
    gesture.distance = gesture.open ? -dx : dx;
    if (reduced.matches) return;
    const offset = Math.max(-gesture.width, Math.min(0, dx - (gesture.open ? 0 : gesture.width)));
    menu.style.transitionDuration = '0ms';
    menu.style.transform = 'translateX(' + offset + 'px)';
    overlay.classList.remove('hidden');
    overlay.style.opacity = String(1 + offset / gesture.width);
  }, { passive: false });

  function finish(cancelled, time, end) {
    const current = gesture;
    gesture = undefined;
    if (!current) return;
    // A short flick can end before the browser sends its first touchmove.
    if (!cancelled && current.open && end) {
      const dx = current.x - end.changedTouches[0].clientX;
      const dy = Math.abs(current.y - end.changedTouches[0].clientY);
      if (dx >= 14 && dx > dy * 1.1) current.dragging = true;
      current.distance = dx;
      if (current.dragging && end.cancelable) end.preventDefault();
    }
    if (!current.dragging) return;
    const fast = time - current.lastTime < 90 && current.velocity > 0.22;
    const threshold = current.open || fast ? 14 : Math.min(38, current.width * 0.16);
    const commit = !cancelled && current.distance >= threshold;
    // Commit the dragged position before restoring the drawer transition.
    if (!reduced.matches) menu.getBoundingClientRect();
    if (commit ? !current.open : current.open) openMenu();
    else closeMenu();
    menu.style.removeProperty('transition-duration');
    menu.style.removeProperty('transform');
    overlay.style.removeProperty('opacity');
  }

  document.addEventListener('touchend', event => {
    finish(false, event.timeStamp, event);
  }, { passive: false });
  document.addEventListener('touchcancel', () => finish(true), { passive: true });
})();
