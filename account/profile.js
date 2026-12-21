(() => {
  const el = id => document.getElementById(id);
  const avatar = el('maAvatar');
  const status = el('profileStatus');
  const file = el('photoFile');
  const menu = el('photoMenu');
  const crop = el('cropDialog');
  const birth = el('birthDialog');
  const date = el('birthInput');
  const view = el('cropView');
  const zoom = el('cropZoom');
  const ctx = view.getContext('2d');
  const points = new Map();
  const initial = () => (el('maUsername').textContent.trim() || 'U').charAt(0);
  let uid, photo, birthday, image, saving = false, generation = 0;
  let x, y, scale, angle;

  function update(field, value) {
    if (field === 'birth') {
      birthday = value || '';
      el('birthValue').textContent = birthday
        ? new Date(birthday + 'T12:00:00').toLocaleDateString(document.documentElement.lang === 'hi' ? 'hi-IN' : 'en-GB', { day:'numeric', month:'short', year:'numeric' })
        : gxLabel('Add date');
      return;
    }
    photo = value;
    avatar.textContent = initial();
    if (photo) {
      const img = new Image();
      img.alt = '';
      img.src = photo;
      avatar.replaceChildren(img);
    }
    el('photoAction').textContent = gxLabel(photo ? 'Change' : 'Add photo');
    el('editPhoto').setAttribute('aria-label', gxLabel(photo ? 'Change profile photo' : 'Choose profile photo'));
  }

  window.addEventListener('gx-language', () => {
    update('birth', birthday);
    update('photo', photo);
  });

  const storageError = 'Local storage is unavailable. Allow site data in this browser and try again.';
  window.bindProfileSettings = async userId => {
    const version = ++generation;
    uid = userId;
    document.querySelectorAll('.profile-dialog[open]').forEach(dialog => dialog.close());
    const controls = [el('editPhoto'), el('photoOptions'), el('editBirth')];
    controls.forEach(button => button.disabled = true);
    update('photo', null);
    update('birth', null);
    try {
      const [picture, dob] = await Promise.all(['photo', 'birth'].map(key => localProfile.read(uid, key)));
      if (version !== generation) return;
      update('photo', picture);
      update('birth', dob);
      controls.forEach(button => button.disabled = false);
    } catch { status.textContent = storageError; }
  };

  async function save(field, value, dialog, message) {
    if (saving) return;
    const version = generation;
    saving = true;
    try {
      await localProfile.save(uid, field, value);
      if (version !== generation) return;
      update(field, value);
      status.textContent = message;
    } catch { status.textContent = storageError; }
    finally {
      saving = false;
      if (version === generation) dialog.close();
    }
  }

  document.querySelectorAll('.profile-dialog').forEach(dialog => {
    dialog.querySelector('[data-dismiss]').onclick = () => { if (!saving) dialog.close(); };
    dialog.addEventListener('cancel', event => { if (saving) event.preventDefault(); });
  });
  el('editBirth').onclick = () => {
    status.textContent = '';
    const now = new Date();
    date.max = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    date.value = birthday;
    el('removeBirth').hidden = !birthday;
    birth.showModal();
  };
  el('saveBirth').onclick = () => {
    if (date.reportValidity()) save('birth', date.value, birth, 'Date of birth saved in this browser.');
  };
  el('removeBirth').onclick = () => save('birth', null, birth, 'Date of birth removed.');
  el('editPhoto').onclick = el('photoOptions').onclick = () => {
    status.textContent = '';
    if (photo) menu.showModal();
    else file.click();
  };
  el('replacePhoto').onclick = () => { menu.close(); file.click(); };
  el('removePhoto').onclick = () => save('photo', null, menu, 'Profile photo removed.');

  // The visible circle spans 88% of the canvas. Use the same coordinate
  // system for gestures, bounds and export, independent of screen density.
  const size = view.width;
  const diameter = size * .88;
  const clamp = (v, low, high) => Math.min(high, Math.max(low, v));
  function paint(target, output = false) {
    const factor = diameter * scale / Math.min(image.naturalWidth, image.naturalHeight);
    const w = image.naturalWidth * factor, h = image.naturalHeight * factor;
    const dx = ((angle % 2 ? h : w) - diameter) / 2;
    const dy = ((angle % 2 ? w : h) - diameter) / 2;
    x = clamp(x, -dx, dx);
    y = clamp(y, -dy, dy);
    target.save();
    const width = target.canvas.width;
    target.fillStyle = '#102134';
    target.fillRect(0, 0, width, width);
    target.translate(width / 2, width / 2);
    if (output) target.scale(width / diameter, width / diameter);
    target.translate(x, y);
    target.rotate(angle * Math.PI / 2);
    target.imageSmoothingQuality = output ? 'high' : 'medium';
    target.drawImage(image, -w / 2, -h / 2, w, h);
    target.restore();
  }

  function reset() {
    x = y = angle = 0;
    scale = 1;
    zoom.value = '1';
    paint(ctx);
  }
  el('resetCrop').onclick = reset;
  el('rotateCrop').onclick = () => {
    angle = (angle + 1) % 4;
    [x, y] = [-y, x];
    paint(ctx);
  };
  let selection = 0;
  file.onchange = async () => {
    const source = file.files[0];
    if (!source) return;
    file.value = '';
    if (!['image/jpeg','image/png','image/webp'].includes(source.type) || source.size > 20 * 1024 * 1024) {
      status.textContent = 'Choose a JPG, PNG or WebP up to 20 MB.';
      return;
    }
    const url = URL.createObjectURL(source);
    const candidate = new Image();
    const version = generation, id = ++selection;
    try {
      candidate.src = url;
      await candidate.decode();
      if (generation !== version || id !== selection) return;
      image = candidate;
      reset();
      crop.showModal();
    } catch { status.textContent = 'This photo could not be opened. Choose another image.'; }
    finally { URL.revokeObjectURL(url); }
  };
  crop.addEventListener('close', () => {
    points.clear();
    image = null;
    ctx.clearRect(0, 0, size, size);
  });
  el('savePhoto').onclick = () => {
    const output = document.createElement('canvas');
    output.width = output.height = 512;
    paint(output.getContext('2d'), true);
    save('photo', output.toDataURL('image/jpeg', .92), crop, 'Photo saved in this browser.');
  };

  function transform(next, from = {x:0,y:0}, to = from) {
    const value = clamp(next, 1, 5);
    x = to.x + (x - from.x) * value / scale;
    y = to.y + (y - from.y) * value / scale;
    scale = value;
    zoom.value = String(scale);
    paint(ctx);
  }
  zoom.oninput = () => transform(Number(zoom.value));
  el('zoomIn').onclick = () => transform(scale + .25);
  el('zoomOut').onclick = () => transform(scale - .25);
  function position(event) {
    const r = view.getBoundingClientRect();
    return { x: ((event.clientX-r.left)/r.width-.5)*size, y: ((event.clientY-r.top)/r.height-.5)*size };
  }
  function gesture() {
    const [a,b] = points.values();
    if (!b) return { ...a, distance:1 };
    return { x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)) };
  }
  view.onpointerdown = event => {
    if (points.size >= 2 || event.button !== 0) return;
    view.setPointerCapture(event.pointerId);
    points.set(event.pointerId, position(event));
  };
  view.onpointermove = event => {
    if (!points.has(event.pointerId)) return;
    const before = gesture();
    points.set(event.pointerId, position(event));
    const after = gesture();
    transform(scale * after.distance / before.distance, before, after);
  };
  view.onlostpointercapture = view.onpointerup = view.onpointercancel = event => points.delete(event.pointerId);
  view.addEventListener('wheel', event => {
    event.preventDefault();
    transform(scale * Math.exp(-event.deltaY * .002), position(event));
  }, { passive:false });
  view.onkeydown = event => {
    const delta = { ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1] }[event.key];
    if (!delta) return;
    event.preventDefault();
    x += 10 * delta[0];
    y += 10 * delta[1];
    paint(ctx);
  };
})();
