// Start on press so navigation never needs to wait for audio.
(() => {
  const tabs = document.querySelector('.bnav');
  if (!tabs) return;
  const sound = document.getElementById('balanceSound') || new Audio('/dashboard/balance-toggle.wav');
  let pressed;
  function play(tab) {
    pressed = tab;
    sound.currentTime = 0;
    sound.play().catch(() => { pressed = null; });
  }
  tabs.addEventListener('pointerdown', event => {
    const tab = event.target.closest('.bnav-item,.bnav-fab');
    if (tab && event.isPrimary && event.button === 0) play(tab);
  });
  tabs.addEventListener('click', event => {
    const tab = event.target.closest('.bnav-item,.bnav-fab');
    if (tab && (event.detail === 0 || pressed !== tab)) play(tab);
    pressed = null;
  }, true);
  tabs.addEventListener('pointercancel', () => { pressed = null; });
})();
