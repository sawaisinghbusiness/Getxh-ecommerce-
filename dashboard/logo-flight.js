(() => {
  const link = document.querySelector('.dashboard-logo');
  const logo = link?.querySelector('img');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!logo || reduced.matches) return;

  const art = new Image();
  const layer = document.createElement('canvas');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:absolute;pointer-events:none;width:109.375%;height:auto;aspect-ratio:1680/1500;max-width:none;left:0;top:50%;transform:translateY(-67.4667%)';
  const ctx = layer.getContext('2d');
  if (!ctx) return;

  // Coordinates use the original 1536 × 1024 artwork. Follow the gap below the fins.
  const cut = new Path2D('M980 240H1120V400H1029V362H980Z');
  const base = document.createElement('canvas');
  base.width = 1536;
  base.height = 1024;
  const body = base.getContext('2d');
  const ship = document.createElement('canvas');
  ship.width = 140;
  ship.height = 160;
  const engine = ship.getContext('2d');
  if (!body || !engine) return;

  // Each knot specifies time, position and velocity. The tangent steers the nose.
  const climb = [
    [0,1052,324,0,0], [.26,1042,337,0,0],
    [.66,1116,154,126,-890], [1.16,1138,-450,0,-1500]
  ];
  const returnPath = [
    [1.22,1430,-450,0,1300], [2.07,1484,440,10,975],
    [2.56,1270,835,-870,402], [3.12,746,893,-695,-182],
    [3.46,661,766,281,-370], [3.72,780,674,440,-560],
    [4.34,992,397,330,-412], [4.76,1081,287,0,0],
    [5.13,1052,324,0,0]
  ];
  function at(path, t) {
    let i = 1;
    while (i < path.length - 1 && t > path[i][0]) i++;
    const a = path[i-1], b = path[i], duration = b[0]-a[0];
    const u = Math.max(0, Math.min(1, (t-a[0])/duration));
    const s = u*u*(3-2*u);
    return [1,2].map(k => a[k]*(1-s)+b[k]*s+
      duration*u*(1-u)*((1-u)*a[k+2]-u*b[k+2]));
  }

  function draw(t) {
    ctx.clearRect(0,-500,1680,1500);
    const path = t < 1.2 ? climb : returnPath;
    const [x,y] = at(path,t);
    const [px,py] = at(path,t-.012);
    const angle = t < .27 || t > 3.73 ? 0 : Math.atan2(y-py,x-px)+.91;
    const size = 1 + .52*Math.max(0,Math.min(1,(t-.32)*2,(3.72-t)*2));
    ctx.save();
    // The lower and upper edges of the diagonal act as the two openings.
    if (t > 3.35 && t < 4.14) {
      ctx.beginPath();
      ctx.rect(0,674,1680,340);
      ctx.clip();
    } else if (t >= 4.14) {
      ctx.beginPath();
      ctx.moveTo(0,-500);ctx.lineTo(1680,-500);
      ctx.lineTo(1680,866);ctx.lineTo(1024,366);ctx.lineTo(0,-418);
      ctx.clip();
    }
    if (t > .29 && t < 4.35) {
      ctx.lineCap = 'round';
      for (let i=25;i>0;i--) {
        const a = at(path,t-i*.009), b = at(path,t-(i-1)*.009);
        ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);
        ctx.strokeStyle = 'rgba(0,142,255,'+(.62*(1-i/26))+')';
        ctx.lineWidth = 1+9*(1-i/26);
        ctx.stroke();
      }
    }
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.scale(size,size);
    ctx.drawImage(ship,-72,-84);
    ctx.restore();

    ctx.drawImage(base,0,0);
    if (t > 3.64 && t < 4.55) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(722,674);ctx.lineTo(956,385);ctx.lineTo(1025,364);
      ctx.lineTo(800,674);ctx.closePath();ctx.clip();
      ctx.globalCompositeOperation='source-atop';
      const light=ctx.createLinearGradient(x-40,y+52,x+40,y-52);
      light.addColorStop(0,'#6af0ff00');
      light.addColorStop(.5,'#93edff');
      light.addColorStop(1,'#6af0ff00');
      ctx.fillStyle=light;
      ctx.fillRect(720,360,310,320);
      ctx.restore();
    }
  }

  let timer, frame;
  function stop() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    layer.remove();
    logo.style.visibility = '';
  }
  function schedule(delay) {
    stop();
    if (document.hidden || reduced.matches) return;
    timer = setTimeout(() => {
      const rect = link.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > innerHeight || !rect.width) {
        schedule(3000);
        return;
      }
      const scale = Math.min(1, rect.width * devicePixelRatio * 1.5 / 1536);
      layer.width = Math.round(1680*scale);
      layer.height = Math.round(1500*scale);
      ctx.setTransform(layer.width/1680,0,0,layer.height/1500,0,layer.height/3);
      logo.style.visibility = 'hidden';
      link.append(layer);
      const start = performance.now();
      function tick(now) {
        const t = (now-start)/1000;
        if (t >= 5.13) return schedule(14000);
        draw(t);
        frame = requestAnimationFrame(tick);
      }
      tick(start);
    },delay);
  }
  art.onload = () => {
    body.drawImage(art,0,0);
    body.globalCompositeOperation='destination-out';
    body.fill(cut);
    engine.translate(-980,-240);
    engine.clip(cut);
    engine.drawImage(art,0,0);
    document.addEventListener('visibilitychange',()=>schedule(3000));
    reduced.addEventListener('change',()=>schedule(3000));
    schedule(2300);
  };
  art.src='/getxh%20new%20logo.png';
})();
