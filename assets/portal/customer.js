(() => {
  const portal = document.querySelector('.portal');
  const toggle = portal.querySelector('.art');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function updateMotion() {
    const paused = document.body.classList.contains('still');
    toggle.disabled = motion.matches;
    toggle.title = motion.matches ? '' : paused ? 'Resume animation' : 'Pause animation';
    toggle.setAttribute('aria-label', toggle.title || 'Animation disabled');
  }
  toggle.addEventListener('click', () => {
    document.body.classList.toggle('still');
    updateMotion();
  });
  motion.addEventListener('change', updateMotion);
  updateMotion();

  const search = portal.querySelector('.pill input');
  const clear = portal.querySelector('.pill .clear');
  function reset() {
    search.value = '';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    search.focus();
  }
  clear.addEventListener('click', reset);
  search.addEventListener('input', () => { clear.hidden = !search.value; });
  search.addEventListener('keydown', event => { if (event.key === 'Escape') reset(); });
  clear.hidden = !search.value;
})();
