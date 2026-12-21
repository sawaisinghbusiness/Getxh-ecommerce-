// Animate the button only. Each page retains its own provider and sign-in flow.
(() => {
  const button = document.querySelector('.login-fields .btn-google');
  if (!button) return;
  let transition;
  window.gxGoogleTransition = active => {
    if (!active) {
      transition?.close();
      return;
    }
    if (!transition) {
      transition = document.createElement('dialog');
      transition.className = 'gx-google-transition';
      transition.setAttribute('aria-label', 'Signing in to GETXH');
      transition.innerHTML = '<div role="status"><span aria-hidden="true"></span><p>Getting your account ready…</p></div>';
      transition.addEventListener('cancel', event => event.preventDefault());
      document.body.append(transition);
    }
    if (!transition.open) transition.showModal();
  };
  window.addEventListener('pageshow', event => { if (event.persisted) window.gxGoogleTransition(false); });
  const logo = button.querySelector('svg');
  const label = button.querySelector('.google-label');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const note = document.getElementById('googleNote');
  let retry = false;
  let current;

  function reset(attempt) {
    if (!attempt || current !== attempt) return;
    current = null;
    attempt.animations.forEach(animation => animation.cancel());
    button.disabled = false;
    button.removeAttribute('aria-busy');
  }

  // On mobile, Back can restore the page before Firebase settles the popup.
  function resume() {
    if (current?.opened && !document.hidden && !transition?.open) reset(current);
  }
  window.addEventListener('focus', resume);
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', resume);
  window.addEventListener('pagehide', () => reset(current));

  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    note.hidden = true;
    const attempt = { animations: [], opened: false };
    current = attempt;
    const { animations } = attempt;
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
        await Promise.all(animations.map(animation => animation.finished))
          .catch(error => {
            if (error.name !== 'AbortError') throw error;
          });
        if (current !== attempt) return;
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
      attempt.opened = true;
      // The completed wipe should never hide the label while the provider is open.
      animations.forEach(animation => animation.cancel());
      await window.signInWithGoogle();
    } finally {
      // A late cancellation from an older popup must not unlock a new attempt.
      reset(attempt);
    }
  });
})();
