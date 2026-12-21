// Device-only storage, deliberately separate from login caches and remote user data.
(() => {
  const store = 'preferences';
  function access(key, value) {
    return new Promise((resolve, reject) => {
      const open = indexedDB.open('getxh-profile', 1);
      open.onupgradeneeded = () => open.result.createObjectStore(store);
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const db = open.result;
        const read = value === undefined;
        const tx = db.transaction(store, read ? 'readonly' : 'readwrite');
        const data = tx.objectStore(store);
        const request = read ? data.get(key) : value === null ? data.delete(key) : data.put(value, key);
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = () => reject(tx.error);
        db.close();
      };
    });
  }

  let channel;
  try { channel = new BroadcastChannel('getxh-profile'); } catch { /* Refresh on focus instead. */ }
  let stop;
  function bindAvatar(uid, avatar) {
    stop?.();
    if (!avatar) return;
    const image = new Image();
    image.alt = '';
    image.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover';
    avatar.style.position = 'relative';
    let revision = 0;
    async function refresh() {
      const id = ++revision;
      const url = await access([uid, 'photo']).catch(() => null);
      if (id !== revision) return;
      if (url?.startsWith('data:image/jpeg;base64,')) {
        image.src = url;
        avatar.append(image);
      } else image.remove();
    }
    channel?.addEventListener('message', refresh);
    window.addEventListener('pageshow', refresh);
    window.addEventListener('focus', refresh);
    stop = () => {
      revision++;
      image.remove();
      channel?.removeEventListener('message', refresh);
      window.removeEventListener('pageshow', refresh);
      window.removeEventListener('focus', refresh);
    };
    refresh();
  }

  window.localProfile = {
    bindAvatar,
    read: (uid, field) => access([uid, field]),
    async save(uid, field, value) {
      await access([uid, field], value);
      if (field === 'photo') channel?.postMessage('refresh');
    }
  };
})();
