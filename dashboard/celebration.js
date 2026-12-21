// First setup only. Prepare audio during the user's final gesture, before the profile write.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sides = [-1, 1];
  const delay = side => side < 0 ? .38 : .56;
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const foil = ['#f9b80c','#ffdc58','#fa445a','#08afce','#2567e4','#00ae83','#ac52cd','#ff803d'];

  // A short paper crack, a falling tube resonance and a softer scattering tail.
  function pop(ctx, side) {
    const rate = ctx.sampleRate;
    const clip = ctx.createBuffer(2, Math.ceil(.69 * rate), rate);
    const near = clip.getChannelData(side < 0 ? 0 : 1);
    const far = clip.getChannelData(side < 0 ? 1 : 0);
    let low = 0, previous = 0;
    const pitch = side < 0 ? 116 : 137;
    for (let i = 0; i < near.length; i++) {
      const t = i / rate;
      const noise = random(-1, 1);
      low += (noise - low) * .27;
      const thump = Math.sin(2 * Math.PI * (pitch*t + 2.1*(1-Math.exp(-88*t))));
      const hit = (thump * .57 + low * 1.9) * Math.exp(-42*t) + noise * Math.exp(-180*t);
      const tail = (noise - previous) * (.06 + .03*Math.sin(137*t)) * Math.exp(-8*t);
      previous = noise;
      near[i] = .43 * Math.tanh(hit + tail) * Math.min(1, t * 5000);
    }
    // Short, quiet reflections soften the transient on phone speakers.
    for (const gap of [.019, .034, .057]) {
      const offset = Math.round(rate * gap);
      for (let i = offset; i < near.length; i++) near[i] += near[i-offset] * .115;
    }
    for (let i = 0; i < far.length; i++) far[i] = near[i] * .54;
    return clip;
  }

  function tube(ctx, time, length, angle) {
    const rise = 1 - Math.pow(1 - Math.min(1, (time + .24) / .24), 3);
    const drop = Math.max(0, time - .085) / .3;
    const recoil = time > 0 ? 10 * Math.sin(Math.min(Math.PI, time*19)) : 0;
    const reach = length * (rise - drop*drop) - recoil;
    if (reach < -15) return;
    ctx.save();
    ctx.rotate(angle);
    ctx.translate(0, -reach);
    const radius = length * .175;
    const gold = ['#874309','#fcae21','#fff6a8','#ffcd3e','#be6c09','#ffe476'];
    const red = ['#740d12','#e73224','#ff9680','#ed3229','#980b14','#fb5f30'];
    function band(y, height, stops) {
      const fill = ctx.createLinearGradient(-radius, 0, radius, 0);
      stops.forEach((colour, i) => fill.addColorStop(i/(stops.length-1), colour));
      ctx.fillStyle = fill;
      ctx.fillRect(-radius, y, radius*2, height);
    }
    band(0, length + 24, gold);
    band(0, 8, red);
    band(11, 2, red);
    band(length*.62, length*.4, red);
    band(length*.7, 2, gold);
    ctx.beginPath();
    ctx.ellipse(0, 0, radius, radius*.29, 0, 0, 2*Math.PI);
    ctx.fillStyle = time < 0 ? '#ec483b' : '#4d2019';
    ctx.fill();
    ctx.strokeStyle = '#ffca59';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  function launch(canvas, audio, finished) {
    const ctx = canvas.getContext('2d');
    const w = innerWidth, h = innerHeight, scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.scale(scale, scale);
    const length = Math.min(92, w*.2, h*.12);
    const angle = Math.atan2(w*.41, h*.77);
    const papers = sides.flatMap(side => Array.from({length:Math.min(158, Math.round(w*.25))}, (_, i) => ({
      side, ribbon:i < 9, tint:foil[i % foil.length], spin:random(-9,9), phase:random(0,6.28),
      lift:random(.32,.88) * h, range:random(.06,.97) * w, drag:random(2.2,4.3),
      drift:random(7,28), gravity:random(1.15,1.65)*h, size:random(3.2,7.8),
      start:delay(side) + random(0,.048)
    })));
    let frame, start;
    function cleanup() {
      cancelAnimationFrame(frame);
      canvas.remove();
      finished();
      audio?.close().catch(() => {});
      window.removeEventListener('pagehide', cleanup);
      document.removeEventListener('visibilitychange', cleanup);
    }
    function draw(now) {
      if (motion.matches || !canvas.isConnected) return cleanup();
      if (start === undefined) {
        start = now;
        if (audio?.state === 'running') {
          const base = audio.currentTime;
          for (const side of sides) {
            const source = audio.createBufferSource();
            source.buffer = pop(audio, side);
            source.playbackRate.value = .84;
            source.connect(audio.destination);
            source.start(base + delay(side) * 2.05);
          }
        }
      }
      const elapsed = (now-start)/2050;
      ctx.clearRect(0, 0, w, h);
      for (const side of sides) {
        const local = elapsed - delay(side);
        if (local < -.24 || local > .42) continue;
        ctx.save();
        ctx.translate(side < 0 ? 12 : w-12, h+4);
        tube(ctx, local, length, -side*angle);
        ctx.restore();
      }
      let alive = false;
      for (const p of papers) {
        const t = elapsed - p.start;
        if (t < 0) continue;
        // Drag slows the launch. Gravity accelerates each tumbling piece toward terminal velocity.
        const travel = 1 - Math.exp(-p.drag*t);
        const sway = Math.sin(p.phase + 5*t) * p.drift * travel;
        const x = (p.side < 0 ? 12 : w-12) - p.side*(length*Math.sin(angle) + p.range*travel) + sway;
        const y = h+4 - length*Math.cos(angle) - p.lift*(1-Math.exp(-5.2*t))
          + p.gravity*.65*(t - .65*(1-Math.exp(-t/.65))) + sway*.32;
        if (y > h+46) continue;
        alive = true;
        const roll = p.phase+p.spin*t;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(roll);
        ctx.scale(1, Math.cos(roll*1.6));
        ctx.fillStyle = ctx.strokeStyle = p.tint;
        if (p.ribbon) {
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-22,0);
          ctx.bezierCurveTo(-9,-19,8,19,22,0);
          ctx.stroke();
        } else {
          ctx.fillRect(-p.size*.45,-p.size,p.size*.9,p.size*2);
          ctx.fillStyle = 'rgba(255,255,255,.42)';
          ctx.fillRect(-p.size*.45,-p.size,p.size*.9,p.size*.45);
        }
        ctx.restore();
      }
      if (!alive && elapsed > .5) return cleanup();
      frame = requestAnimationFrame(draw);
    }
    window.addEventListener('pagehide', cleanup, { once:true });
    document.addEventListener('visibilitychange', cleanup, { once:true });
    frame = requestAnimationFrame(draw);
  }

  window.gxPrepareCelebration = () => {
    if (motion.matches || document.hidden) return;
    let audio;
    try {
      audio = new AudioContext();
      audio.resume().catch(() => {});
    } catch { /* Visuals still work when audio is unavailable. */ }
    return success => {
      if (!success || document.hidden || motion.matches) {
        audio?.close().catch(() => {});
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden','true');
      canvas.id = 'gxCelebration';
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100000';
      document.body.append(canvas);
      return new Promise(resolve => launch(canvas, audio, resolve));
    };
  };
})();
