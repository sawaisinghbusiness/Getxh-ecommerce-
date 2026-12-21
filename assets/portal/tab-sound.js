// Signed-in navigation, primary actions and explicit preference choices only.
(() => {
  const sound = document.getElementById('balanceSound') || new Audio('/dashboard/balance-toggle.wav');
  const actions = [
    '.bnav-item', '.bnav-fab', '.menu-item', '#balanceToggle', '.funds',
    '#placeOrderBtn', '#moPlaceBtn', '#tabNewOrder', '#tabMassOrder',
    '.cta', '.pay-btn', '.ma-btn', '.primary', '.gx-pref-row',
    '#gxWelcome .gx-lang', '#gxWelcome .gx-choices button', '#gxWelcome .gx-confirm'
  ].join(',');
  let press;
  document.addEventListener('pointerdown', e => {
    press = e.isPrimary && e.button === 0
      ? { id:e.pointerId, x:e.clientX, y:e.clientY, action:e.target.closest(actions) }
      : null;
  }, true);
  function track(e) {
    if (press?.id === e.pointerId && Math.hypot(e.clientX-press.x, e.clientY-press.y) > 10) press = null;
  }
  document.addEventListener('pointermove', track, true);
  document.addEventListener('pointerup', track, true);
  document.addEventListener('pointercancel', () => { press = null; }, true);
  document.addEventListener('click', e => {
    if (!e.isTrusted) return;
    const action = e.target.closest(actions);
    const tapped = press?.action === action;
    press = null;
    if (!action || (e.detail && !tapped) || action.matches(':disabled,[aria-disabled="true"]')) return;
    navigator.vibrate?.(8);
    sound.currentTime = 0;
    sound.play().catch(() => {});
  }, true);
})();
