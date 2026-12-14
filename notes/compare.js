(() => {
  const example = document.getElementById('before-after');
  const photos = example.querySelector('.room-photos');
  const mode = example.querySelector('.comparison-mode');
  const wipe = example.querySelector('.room-wipe');
  const amount = wipe.querySelector('input');

  function showAmount() {
    const before = Number(amount.value);
    photos.style.setProperty('--divide', before + '%');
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
  amount.addEventListener('input', showAmount);
  setSliding(true);
  mode.hidden = false;
})();
