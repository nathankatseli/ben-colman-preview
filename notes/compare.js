(() => {
  const example = document.getElementById('before-after');
  const photos = example.querySelector('.room-photos');
  const mode = example.querySelector('.comparison-mode');
  const wipe = example.querySelector('.room-wipe');
  const amount = wipe.querySelector('input');

  let position = 50;
  function showAmount(value = Number(amount.value)) {
    position = value;
    photos.style.setProperty('--divide', value + '%');
    const before = Math.round(value);
    amount.value = before;
    amount.setAttribute('aria-valuetext', before + '% before, ' + (100 - before) + '% after');
  }

  const compact = window.matchMedia('(max-width:700px)');
  function showMode() {
    const sliding = photos.classList.contains('is-sliding');
    const label = sliding ? 'Show both photos' : 'Compare with slider';
    mode.querySelector('span').textContent = compact.matches ? (sliding ? 'Show both' : 'Try slider') : label;
    mode.setAttribute('aria-label', compact.matches ? (sliding ? 'Show both photos' : 'Try slider to compare photos') : label);
  }
  function setSliding(sliding) {
    photos.classList.toggle('is-sliding', sliding);
    wipe.hidden = !sliding;
    showMode();
    if (sliding) {
      amount.value = 50;
      showAmount();
    }
  }
  compact.addEventListener('change', showMode);
  mode.addEventListener('click', () => setSliding(wipe.hidden));
  amount.addEventListener('input', () => showAmount());

  // Let the page keep vertical swipes. Only move on a tap or horizontal drag.
  // The native range remains the keyboard and assistive technology control.
  if (window.PointerEvent && wipe.setPointerCapture) {
    let gesture = null;
    wipe.classList.add('direct-drag');

    wipe.addEventListener('pointerdown', event => {
      if (!event.isPrimary) {
        gesture = null;
        return;
      }
      if (event.button !== 0) return;
      const rect = wipe.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const lineX = rect.left + rect.width * position / 100;
      const knobX = Math.max(rect.left + 24, Math.min(rect.right - 24, lineX));
      const onHandle = Math.abs(startX - lineX) < 10 ||
        (Math.abs(startX - knobX) <= 26 && Math.abs(startY - rect.top - rect.height / 2) <= 26);
      gesture = {
        id: event.pointerId, startX, startY, rect, onHandle, dragging:false,
        offset: onHandle ? startX - lineX : 0
      };
      wipe.setPointerCapture(event.pointerId);
      if (event.pointerType === 'mouse') amount.focus({preventScroll:true});
    });

    function track(event) {
      const g = gesture;
      if (!g || event.pointerId !== g.id) return;
      if (!g.dragging) {
        const dx = Math.abs(event.clientX - g.startX);
        const dy = Math.abs(event.clientY - g.startY);
        if (Math.max(dx, dy) < 6) {
          if (event.type !== 'pointerup' || g.onHandle) return;
        } else if (dy >= dx) {
          gesture = null;
          return;
        }
        g.dragging = true;
      }
      const x = event.clientX - g.rect.left;
      const value = x <= 0 ? 0 : x >= g.rect.width ? 100 : (x - g.offset) * 100 / g.rect.width;
      showAmount(Math.max(0, Math.min(100, value)));
    }
    function end(event) {
      if (gesture && gesture.id === event.pointerId) gesture = null;
    }
    wipe.addEventListener('pointermove', track);
    wipe.addEventListener('pointerup', event => { track(event); end(event); });
    wipe.addEventListener('pointercancel', end);
    wipe.addEventListener('lostpointercapture', end);
  }

  setSliding(true);
  mode.hidden = false;
})();
