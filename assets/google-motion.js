// Animate the button only. Each page retains its own provider and sign-in flow.
(() => {
  const button = document.querySelector('.login-fields .btn-google');
  if (!button) return;
  const logo = button.querySelector('svg');
  const label = button.querySelector('.google-label');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const note = document.getElementById('googleNote');
  let retry = false;

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    note.hidden = true;
    const animations = [];
    try {
      if (!retry && motion.matches && logo.animate) {
        const icon = logo.getBoundingClientRect();
        const text = label.getBoundingClientRect();
        const offset = text.left - (icon.left + icon.width / 2);
        const timing = { duration: 850, easing: 'cubic-bezier(.35,0,.2,1)', fill: 'forwards' };
        animations.push(logo.animate([
          { transform: 'translateX(0)' },
          { transform: 'translateX(' + (text.width + offset) + 'px)' }
        ], timing));
        animations.push(label.animate([
          { clipPath: 'inset(-4px 0 -4px -' + offset + 'px)' },
          { clipPath: 'inset(-4px 0 -4px 100%)' }
        ], timing));
        await Promise.all(animations.map(animation => animation.finished));
      }
      if (typeof window.signInWithGoogle !== 'function') {
        note.textContent = 'Google sign-in is still loading. Please try again.';
        note.hidden = false;
        return;
      }
      // Some browsers expire popup permission during motion. A retry runs synchronously.
      if (animations.length && navigator.userActivation && !navigator.userActivation.isActive) {
        retry = true;
        note.textContent = 'Tap again to open Google sign-in.';
        note.hidden = false;
        return;
      }
      retry = false;
      await window.signInWithGoogle();
    } finally {
      animations.forEach(animation => animation.cancel());
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  });
})();
