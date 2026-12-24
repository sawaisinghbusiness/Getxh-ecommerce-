// Keep ordinary scrolling, text selection and single-finger navigation intact.
(() => {
  const prevent = event => { if (event.cancelable) event.preventDefault(); };
  const options = { capture: true, passive: false };
  document.addEventListener('gesturestart', prevent, options);
  document.addEventListener('gesturechange', prevent, options);
  document.addEventListener('touchmove', event => {
    if (event.touches.length > 1) prevent(event);
  }, options);
  document.addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey) prevent(event);
  }, options);
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && !event.altKey &&
        ['+', '-', '=', '0'].includes(event.key)) prevent(event);
  }, true);
})();
