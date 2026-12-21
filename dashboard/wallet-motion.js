(() => {
  const card = document.querySelector('.welcome-card');
  if (!card || !window.IntersectionObserver || !window.ResizeObserver) return;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'wallet-waves';
  canvas.setAttribute('aria-hidden', 'true');
  card.prepend(canvas);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  let width, height, frame, previous, visible = false, elapsed = 0;

  const rgb = hex => hex ? hex.slice(1).match(/../g).map(n => parseInt(n, 16)).join(',') : '';
  const root = document.documentElement;
  let tint = root.hasAttribute('data-custom-accent') ? rgb(root.style.getPropertyValue('--pref-vivid')) : '';
  window.addEventListener('gx-accent', event => { tint = rgb(event.detail); });
  function paint(ms) {
    const phase = tau * (ms % 8400) / 8400;
    const swell = (1 - Math.cos(phase)) / 2;
    ctx.clearRect(0, 0, width, height);
    // Shift each contour in sequence so the fan folds and opens again.
    for (let i = 0; i < 47; i++) {
      const depth = i / 46;
      const angle = phase - depth * 4.6;
      const crest = .52 + .42 * Math.sin(angle);
      const spread = .08 + .21 * swell;
      const sweep = .26 + depth * .77 + .045 * Math.cos(angle);
      const band = Math.pow(Math.max(0, Math.cos(angle + 1.15)), 5);
      const ink = ctx.createLinearGradient(0, 0, 0, height);
      ink.addColorStop(0, 'rgba(' + (tint || '40,152,255') + ',.28)');
      ink.addColorStop(crest, 'rgba(' + (tint || '100,211,255') + ',' + (.49 + .48 * band) + ')');
      ink.addColorStop(1, 'rgba(' + (tint || '28,137,244') + ',.38)');
      ctx.strokeStyle = ink;
      ctx.lineWidth = .72 + .58 * band;
      ctx.beginPath();
      ctx.moveTo(width * (sweep - .07), height * 1.15);
      ctx.bezierCurveTo(
        width * (sweep + spread * Math.sin(angle + .9)), height * .62,
        width * (sweep + .12 + spread * Math.cos(angle)), height * .34,
        width * (sweep + .38 + .10 * Math.sin(angle)), -height * .15
      );
      ctx.stroke();
    }
  }

  function tick(now) {
    if (previous === undefined || now - previous >= 1000 / 30 - 1) {
      if (previous !== undefined) elapsed += Math.min(80, now - previous);
      previous = now;
      paint(elapsed);
    }
    frame = requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    previous = undefined;
    if (!visible || document.hidden || reduced.matches || !width || !height) return;
    frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(() => {
    width = card.clientWidth;
    height = card.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    update();
  }).observe(card);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(card);
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', update);
})();
