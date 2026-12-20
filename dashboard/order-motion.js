// Tap, keyboard and swipe all use the button's existing validated click handler.
function bindOrderSwipe(button) {
  let drag;
  let suppressClick = false;
  const track = button.querySelector('.order-track');
  button.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (!event.isPrimary || event.button !== 0 || button.disabled || !track.contains(event.target)) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const y = Math.abs(event.clientY - drag.y);
    drag.distance = Math.max(drag.distance || 0, x);
    if (Math.abs(x) > 7 || y > 7) suppressClick = true;
    if (y > 22 || x < -8 || drag.distance - x > 14) drag.cancelled = true;
  });
  button.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = Math.abs(event.clientY - drag.y);
    const valid = !drag.cancelled && dx >= 44 && dy <= 22;
    drag = null;
    if (Math.abs(dx) > 7 || dy > 7) suppressClick = true;
    if (valid && !button.disabled) button.click();
  });
  const abort = event => {
    if (drag?.id === event.pointerId) {
      drag = null;
      suppressClick = true;
    }
  };
  button.addEventListener('pointercancel', abort);
  button.addEventListener('lostpointercapture', abort);
  button.addEventListener('click', event => {
    if (button.disabled || (suppressClick && event.detail !== 0)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    if (event.detail) suppressClick = false;
  }, true);
}

function setOrderBusy(button, busy) {
  button.disabled = busy;
  if (busy) {
    button.setAttribute('aria-busy','true');
    button.setAttribute('aria-label','Submitting order');
  } else {
    button.removeAttribute('aria-busy');
    button.removeAttribute('aria-label');
  }
}
