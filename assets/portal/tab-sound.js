// Signed-in pages only. Use one shared clip for the eye, setup and page taps.
(() => {
  const sound = document.getElementById('balanceSound') || new Audio('/dashboard/balance-toggle.wav');
  function play() {
    sound.currentTime = 0;
    sound.play().catch(() => {}); // Audio policy must never delay an action.
  }

  // Give navigation audio a head start before the current document unloads.
  let pressed;
  const navigation = target => target.closest('a[href],.bnav-item,.bnav-fab');
  document.addEventListener('pointerdown', event => {
    if (!event.isTrusted || !event.isPrimary || event.button !== 0) return;
    pressed = navigation(event.target);
    if (pressed) play();
  }, true);
  document.addEventListener('pointercancel', () => { pressed = null; }, true);
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;
    const played = event.detail > 0 && pressed && pressed === navigation(event.target);
    pressed = null;
    if (played) return;
    // Clicking a label dispatches another click to its control.
    if (event.target.closest('label') && !event.target.closest('button,input,select,textarea,a[href]') &&
        event.target.closest('label').control) return;
    play();
  }, true);
})();
