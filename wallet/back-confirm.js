// One same-document step for browser Back, plus Android's native close request
// for browsers which skip history entries created before the first interaction.
export function confirmWalletBack(dialog, request, active = () => true) {
  const key = 'gxWalletBack';
  let watcher;
  let leaving = false;

  function armHistory() {
    if (history.state?.[key] || !active()) return;
    try {
      history.pushState({ ...history.state, [key]: true }, '', location.href);
    } catch { /* The visible Back control still works in restricted webviews. */ }
  }

  function armNative() {
    if (!window.CloseWatcher || !matchMedia('(pointer: coarse)').matches ||
        watcher || dialog.open || !active() || leaving) return;
    watcher = new CloseWatcher();
    watcher.onclose = () => {
      watcher = null;
      if (!dialog.open && active()) request();
    };
  }

  function disarmNative() {
    watcher?.destroy();
    watcher = null;
  }

  function onPop() {
    if (leaving || history.state?.[key]) return;
    if (!active()) {
      // Skip the extra checkout entry after payment, cancellation or expiry.
      if (history.length > 2) history.back();
      else location.replace('/wallet/');
      return;
    }
    armHistory();
    if (!dialog.open) request();
    else if (dialog.requestClose) dialog.requestClose();
    else if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close();
  }

  window.addEventListener('popstate', onPop);
  window.addEventListener('pagehide', disarmNative);
  window.addEventListener('pageshow', event => {
    if (event.persisted) leaving = false;
    armNative();
  });
  dialog.addEventListener('close', armNative);
  armHistory();
  armNative();

  return {
    disarmNative,
    leave() {
      leaving = true;
      disarmNative();
      const previous = document.referrer && new URL(document.referrer);
      if (previous && previous.origin === location.origin && /^\/dashboard\/?$/.test(previous.pathname) &&
          history.length > 2 && history.state?.[key]) history.go(-2);
      else location.replace('/dashboard/');
    }
  };
}
