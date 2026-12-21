// Shared by the dashboard bell and the inbox. Delivery of a toast is separate
// from opening the inbox. Each source advances only when its rows are shown.
(() => {
  const key = (uid, source) => 'gx_opened_' + source + '_' + uid;
  function opened(uid, source) {
    try { return Number(localStorage.getItem(key(uid, source))) || 0; }
    catch { return 0; }
  }
  function latest(uid, feeds) {
    const now = Date.now();
    const sources = { ...feeds, local: gxNotify.readHistory(uid) };
    return Object.entries(sources).flatMap(([source, entries]) => {
      if (!Array.isArray(entries)) return [];
      const seen = opened(uid, source);
      return entries.filter(item => item && Number(item.ts) > 0 && Number(item.ts) <= now)
        .map(item => ({ ...item, source, unread: Number(item.ts) > seen }));
    }).sort((a, b) => b.ts - a.ts).slice(0, 50);
  }
  function markOpened(uid, items) {
    const marked = new Set();
    for (const { source, ts } of items) {
      if (marked.has(source)) continue;
      marked.add(source); // newest first
      try {
        if (ts > opened(uid, source)) localStorage.setItem(key(uid, source), String(ts));
      } catch { /* Storage is optional. */ }
    }
  }
  window.gxInbox = { latest, markOpened };

  const bell = document.getElementById('notificationBell');
  if (!bell) return;
  const badge = bell.querySelector('.notification-count');
  let account;
  let feeds = {};
  function refresh() {
    const count = account ? latest(account, feeds).filter(item => item.unread).length : 0;
    badge.hidden = !count;
    badge.textContent = count ? String(count) : '';
    const label = document.documentElement.lang === 'hi'
      ? 'सूचनाएँ' + (count ? ', ' + count + ' नई' : '')
      : 'Notifications' + (count ? ', ' + count + ' new' : '');
    bell.setAttribute('aria-label', label);
  }
  window.gxInbox.bind = uid => {
    account = uid;
    feeds = {};
    refresh();
  };
  window.gxInbox.update = (uid, source, entries) => {
    if (uid !== account) return;
    feeds[source] = entries;
    refresh();
  };
  for (const name of ['gx-history', 'gx-language', 'pageshow']) window.addEventListener(name, refresh);
  window.addEventListener('storage', e => {
    if (!e.key || e.key.endsWith('_' + account)) refresh();
  });
})();
