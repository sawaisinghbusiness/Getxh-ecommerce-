// Device-local indicator for confirmed orders since the last visit to Orders.
(() => {
  const tab = document.querySelector('.bnav a[href="/orders"]');
  if (!tab) return;
  const onOrders = tab.getAttribute('aria-current') === 'page';
  const badge = document.createElement('span');
  badge.className = 'order-unread';
  badge.hidden = true;
  badge.setAttribute('aria-hidden', 'true');
  tab.append(badge);

  let key;
  let count = 0;
  function read() {
    try {
      const stored = Number(localStorage.getItem(key));
      return Number.isInteger(stored) && stored > 0 ? Math.min(6, stored) : 0;
    } catch { return count; }
  }
  function display(value) {
    count = value;
    badge.hidden = !count;
    badge.textContent = count > 5 ? '5+' : String(count);
    if (!count) tab.removeAttribute('aria-label');
    else tab.setAttribute('aria-label', 'Orders, ' + (count > 5 ? 'more than 5' : count) + ' new ' + (count === 1 ? 'order' : 'orders'));
  }
  function refresh() {
    if (!key) return;
    if (onOrders) {
      try { localStorage.removeItem(key); } catch {}
      display(0);
    } else display(read());
  }
  window.orderBadge = {
    bind(uid) {
      key = uid ? 'gx_unseen_orders_' + uid : null;
      display(0);
      refresh();
    },
    added() {
      if (!key || onOrders) return;
      const next = Math.min(6, read() + 1);
      try { localStorage.setItem(key, String(next)); } catch {}
      display(next);
    }
  };
  window.addEventListener('pageshow', refresh);
  window.addEventListener('storage', event => {
    if (!onOrders && (!event.key || event.key === key)) refresh();
  });
})();
