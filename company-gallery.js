(() => {
  const gallery = document.querySelector('.company-gallery');
  if (!gallery) return;
  const photos = [...gallery.querySelectorAll('.company-gallery-photo')];
  const dots = [...gallery.querySelectorAll('.company-gallery-dots button')];
  const pause = gallery.querySelector('.company-gallery-pause');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0, timer, visible = false, paused = motion.matches;
  function show(index) {
    active = index;
    photos.forEach((photo, i) => {
      photo.classList.toggle('is-active', i === active);
      photo.setAttribute('aria-hidden', String(i !== active));
      dots[i].setAttribute('aria-pressed', String(i === active));
    });
  }
  function schedule() {
    clearTimeout(timer);
    if (paused || !visible || document.hidden || gallery.matches(':hover') || gallery.contains(document.activeElement)) return;
    timer = setTimeout(() => { show((active + 1) % photos.length); schedule(); }, 3500);
  }
  function updatePause() {
    pause.textContent = paused ? 'Продолжить' : 'Пауза';
    pause.setAttribute('aria-pressed', String(paused));
    pause.setAttribute('aria-label', paused ? 'Продолжить смену фотографий' : 'Приостановить смену фотографий');
    schedule();
  }
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); schedule(); }));
  pause.addEventListener('click', () => { paused = !paused; updatePause(); });
  ['mouseenter', 'mouseleave', 'focusin'].forEach(event => gallery.addEventListener(event, schedule));
  gallery.addEventListener('focusout', () => setTimeout(schedule, 0));
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => { paused = motion.matches; updatePause(); });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }, {threshold: .2}).observe(gallery);
  updatePause();
})();
