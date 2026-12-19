// Keep focus inside the existing price dialog and return it to the originating row.
(() => {
  const overlay = document.getElementById('modalBg');
  const dialog = document.getElementById('modalBox');
  const results = document.getElementById('tableArea');
  let opener;
  results.addEventListener('keydown', event => {
    const heading = event.target.closest('.cat-head');
    if (!heading || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    heading.click();
  });
  results.addEventListener('click', event => {
    const heading = event.target.closest('.cat-head');
    if (heading) heading.setAttribute('aria-expanded', String(!heading.closest('.cat-block').classList.contains('collapsed')));
    const button = event.target.closest('.view-btn');
    if (button) opener = button;
  });
  new MutationObserver(() => {
    if (overlay.classList.contains('open')) {
      document.getElementById('modalCloseBtn').focus();
    } else {
      (opener?.isConnected ? opener : document.getElementById('searchInput')).focus();
    }
  }).observe(overlay, { attributes: true, attributeFilter: ['class'] });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const items = dialog.querySelectorAll('button:not(:disabled),a[href]');
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey ? event.target === first : event.target === last) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });
})();
