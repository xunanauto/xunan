const fmt=n=>new Intl.NumberFormat('ru-RU').format(n),featured=document.querySelector('#featuredCars');
function addPhotoFallbacks(){document.querySelectorAll('.car-image img').forEach(img=>img.onerror=()=>{img.remove();const link=img.parentElement;link.classList.add('no-photo');link.textContent='Ожидается загрузка фото…'});}
const featuredCars = [...(window.XUNAN_CARS || [])].filter(car => Number.isFinite(car.priceCNY) && car.priceCNY > 0).sort((a, b) => a.priceCNY - b.priceCNY).slice(0, 7);
const mobileHomepage = matchMedia('(max-width: 700px)');
function renderFeatured(rate){
  const cars = featuredCars;
  if(!featured)return;
  featured.innerHTML=cars.map(c=>'<article class="car-card"><div class="car-image"><a class="car-image-link" href="vehicle.html?id='+c.id+'" aria-label="Открыть '+c.title+'"><img src="assets/cars/'+c.id+'/cover-640.webp" alt="'+c.title+'" loading="lazy"></a></div><div class="car-content"><h3>'+c.title+'</h3><div class="car-trim">'+c.trim+'</div><div class="car-meta">'+c.color+'　·　'+fmt(c.mileage)+' км　·　'+c.engine+'</div><strong class="car-price">'+fmt(c.priceCNY)+' ¥</strong><small class="rub-price">'+formatCnyRubPrice(c.priceCNY,rate.value)+'</small><a class="button button-outline" href="vehicle.html?id='+c.id+'">Подробнее</a></div></article>').join('');
  addPhotoFallbacks();
}

function setupFeaturedCarousel() {
  const section = featured.closest('#featured');
  const controls = section.querySelector('.featured-controls');
  const pause = controls.querySelector('[data-featured="pause"]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let paused = false;
  let interacting = false;
  let timer;

  renderFeatured(window.XUNAN_RATE);
  if (!featuredCars.length) controls.hidden = true;
  featured.insertAdjacentHTML('beforeend', '<div class="featured-catalog-card"><a class="button" href="catalog.html">Открыть полный каталог</a></div>');
  const cards = [...featured.children];

  function offset(card) {
    return card.offsetLeft - cards[0].offsetLeft;
  }

  function current() {
    return cards.reduce((best, card, index) =>
      Math.abs(offset(card) - featured.scrollLeft) < Math.abs(offset(cards[best]) - featured.scrollLeft)
        ? index : best, 0);
  }

  function go(index) {
    featured.scrollTo({ left: offset(cards[index]), behavior: motion.matches ? 'instant' : 'smooth' });
  }

  function schedule() {
    clearTimeout(timer);
    if (!visible || paused || interacting || motion.matches || document.hidden ||
        featuredCars.length < 2 || section.contains(document.activeElement)) return;
    timer = setTimeout(() => {
      const index = current();
      go(index + 1 < featuredCars.length ? index + 1 : 0);
      schedule();
    }, 5000);
  }

  function move(direction) {
    go(Math.max(0, Math.min(cards.length - 1, current() + direction)));
    schedule();
  }

  controls.querySelector('[data-featured="prev"]').addEventListener('click', () => move(-1));
  controls.querySelector('[data-featured="next"]').addEventListener('click', () => move(1));
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? 'Продолжить' : 'Пауза';
    schedule();
  });
  featured.addEventListener('keydown', event => {
    if (event.target !== featured || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    move(event.key === 'ArrowRight' ? 1 : -1);
  });
  section.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    interacting = true;
    schedule();
  });
  section.addEventListener('pointerleave', () => { interacting = false; schedule(); });
  featured.addEventListener('pointerdown', () => { interacting = true; schedule(); });
  for (const event of ['pointerup', 'pointercancel']) {
    window.addEventListener(event, () => { interacting = section.matches(':hover') && matchMedia('(hover: hover)').matches; schedule(); });
  }
  section.addEventListener('focusin', schedule);
  section.addEventListener('focusout', () => setTimeout(schedule, 0));
  featured.addEventListener('scroll', schedule, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }, { threshold: .35 }).observe(featured);

  const processHeading = document.querySelector('#process h2');
  const desktopTitle = processHeading.textContent;
  function updateLayout() {
    section.classList.toggle('mobile-stock', mobileHomepage.matches);
    document.querySelector('.mobile-order-copy').hidden = !mobileHomepage.matches;
    processHeading.textContent = mobileHomepage.matches ? 'Этапы перевозки' : desktopTitle;
  }
  mobileHomepage.addEventListener('change', updateLayout);
  updateLayout();
}

if (featured) setupFeaturedCarousel();

window.addEventListener('xunan-rate-updated', event => {
  featured?.querySelectorAll('.rub-price').forEach((price, index) => {
    price.textContent = formatCnyRubPrice(featuredCars[index].priceCNY, event.detail.value);
  });
});
const menu=document.querySelector('.menu-toggle');
if(menu)menu.onclick=()=>document.querySelector('.topbar nav').classList.toggle('open');
document.querySelectorAll('.topbar nav a').forEach(a=>a.onclick=()=>document.querySelector('.topbar nav').classList.remove('open'));
const processCards=[...document.querySelectorAll('.process-steps article')];
if(processCards.length){
  let activeStep=0,stepTimer;
  function setActiveStep(index){activeStep=(index+processCards.length)%processCards.length;processCards.forEach((card,n)=>card.classList.toggle('is-highlighted',n===activeStep))}
  function startStepCycle(){clearInterval(stepTimer);stepTimer=setInterval(()=>setActiveStep(activeStep+1),2000)}
  processCards.forEach((card,index)=>{
    card.addEventListener('mouseenter',()=>{clearInterval(stepTimer);setActiveStep(index)});
    card.addEventListener('mouseleave',startStepCycle);
    card.addEventListener('focusin',()=>{clearInterval(stepTimer);setActiveStep(index)});
    card.addEventListener('focusout',event=>{if(!card.contains(event.relatedTarget))startStepCycle()});
  });
  setActiveStep(0);startStepCycle();
}
