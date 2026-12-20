// One in-document view per history entry. Native dialogs handle focus and inertness.
(() => {
  let active;
  let reopen;
  let closing;
  let restoring = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function transition(panel, entering, done) {
    const start = getComputedStyle(panel).transform;
    panel.getAnimations().forEach(animation => animation.cancel());
    if (reduced.matches) return done();
    const offset = matchMedia('(max-width:649px)').matches ? '100%' : '32px';
    const edge = 'translateX(' + offset + ')';
    const animation = panel.animate([
      {transform:entering ? edge : start},
      {transform:entering ? 'none' : edge}
    ], {duration:entering ? 230 : 180, easing:'cubic-bezier(.22,.72,.28,1)'});
    animation.onfinish = done;
  }
  window.openPortalPanel = (panel, dismiss, restore) => {
    if (closing) closing();
    if (panel.open) return;
    const replacing = active && !active.panel.isConnected;
    active = {panel, dismiss};
    panel.showModal();
    if (replacing) return;
    reopen = restore;
    if (!restoring) history.pushState({portalPanel:true}, '');
    transition(panel, true, () => {});
  };
  window.closePortalPanel = (panel, done, immediate = false) => {
    if (active?.panel !== panel) return;
    active = null;
    if (history.state?.portalPanel) history.back();
    const finish = () => {
      if (closing !== finish) return;
      closing = null;
      panel.getAnimations().forEach(animation => animation.cancel());
      panel.close();
      done?.();
    };
    closing = finish;
    if (immediate) finish();
    else transition(panel, false, finish);
  };
  addEventListener('popstate', () => {
    if (!history.state?.portalPanel) {
      active?.dismiss();
    } else if (!active && reopen) {
      restoring = true;
      try { reopen(); } finally { restoring = false; }
    }
  });
})();
