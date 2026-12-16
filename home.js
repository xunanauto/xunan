const fmt=n=>new Intl.NumberFormat('ru-RU').format(n),featured=document.querySelector('#featuredCars');
function addPhotoFallbacks(){document.querySelectorAll('.car-image img').forEach(img=>img.onerror=()=>{img.remove();const link=img.parentElement;link.classList.add('no-photo');link.textContent='Ожидается загрузка фото…'});}
const mobileHomepage = matchMedia('(max-width: 700px)');
function renderFeatured(rate){
  const cars=window.XUNAN_CARS||[];
  if(!featured)return;
  featured.innerHTML=[...cars].filter(c=>Number(c.priceCNY)>0 && c.model!=='Yaris L').sort((a,b)=>a.priceCNY-b.priceCNY).slice(0,6).map(c=>'<article class="car-card" data-car-id="'+c.id+'"><div class="car-image"><a class="car-image-link" href="vehicle.html?id='+c.id+'" aria-label="Открыть '+c.title+'"><img src="assets/cars/'+c.id+'/cover-640.webp" alt="'+c.title+'" loading="lazy"></a></div><div class="car-content"><h3>'+c.title+'</h3><div class="car-trim">'+c.trim+'</div><div class="car-meta">'+c.color+'　·　'+fmt(c.mileage)+' км　·　'+c.engine+'</div><strong class="car-price">'+fmt(c.priceCNY)+' ¥</strong><small class="rub-price">'+formatCnyRubPrice(c.priceCNY,rate.value)+'</small><a class="button button-outline" href="vehicle.html?id='+c.id+'">Подробнее</a></div></article>').join('');
  addPhotoFallbacks();
}
featured?.addEventListener('error',()=>{},true);
function addPhotoFallbacks(){document.querySelectorAll('.car-image img').forEach(img=>img.onerror=()=>{img.remove();const link=img.parentElement;link.classList.add('no-photo');link.textContent='Ожидается загрузка фото…'});}

function setupFeaturedCarousel() {
  const section = featured.closest('#featured');
  section.classList.add('stock-carousel');
  renderFeatured(window.XUNAN_RATE);
  const catalogCard = document.createElement('a');
  catalogCard.className = 'stock-catalog-link button';
  catalogCard.href = 'catalog.html';
  catalogCard.textContent = 'Перейти в каталог →';
  const catalogFooter = document.createElement('div');
  catalogFooter.className = 'stock-catalog-footer';
  catalogFooter.append(catalogCard);
  section.append(catalogFooter);
  const originals = [...featured.children];
  originals.forEach(card => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    if (clone.matches('a')) clone.tabIndex = -1;
    clone.querySelectorAll('a,button').forEach(link => link.tabIndex = -1);
    featured.append(clone);
  });
  const viewport = document.createElement('div');
  viewport.className = 'stock-carousel-frame';
  featured.before(viewport);
  viewport.append(featured);
  let visible = false, dragging = false, previous = 0, position = 0, resumeAt = 0, frame;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cycleWidth = () => featured.children[originals.length].offsetLeft - featured.firstElementChild.offsetLeft;
  function animate(time) {
    const delta = Math.min(time - (previous || time), 50);
    previous = time;
    if (visible && !document.hidden && !motion.matches && !dragging && time > resumeAt &&
        !viewport.matches(':hover') && !viewport.contains(document.activeElement)) {
      position += delta * .026;
      const cycle = cycleWidth();
      if (cycle > 0) { position %= cycle; featured.scrollLeft = position; }
    }
    else { position = featured.scrollLeft; }
    frame = requestAnimationFrame(animate);
  }
  for (const [direction, label, icon] of [[-1,'Предыдущие автомобили','‹'],[1,'Следующие автомобили','›']]) {
    const button = document.createElement('button');
    button.className = 'stock-carousel-arrow ' + (direction < 0 ? 'is-prev' : 'is-next');
    button.type = 'button'; button.setAttribute('aria-label', label); button.textContent = icon;
    button.onclick = () => {
      const cycle = cycleWidth();
      if (direction < 0 && featured.scrollLeft < 1) featured.scrollLeft = cycle;
      featured.scrollBy({left: direction * (featured.firstElementChild.getBoundingClientRect().width + 20), behavior: motion.matches ? 'instant' : 'smooth'});
      resumeAt = performance.now() + 2000;
    };
    viewport.append(button);
  }
  featured.tabIndex = 0;
  featured.setAttribute('aria-label','Шесть автомобилей с самой низкой ценой');
  featured.addEventListener('pointerdown', () => dragging = true);
  window.addEventListener('pointerup', () => { dragging = false; resumeAt = performance.now() + 2000; });
  window.addEventListener('pointercancel', () => dragging = false);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, {threshold: .1}).observe(featured);
  frame = requestAnimationFrame(animate);
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame), {once:true});
}
if (featured) setupFeaturedCarousel();
window.addEventListener('xunan-rate-updated', event => {
  featured?.querySelectorAll('[data-car-id]').forEach(card => {
    const car = (window.XUNAN_CARS || []).find(c => String(c.id) === card.dataset.carId);
    if (car) card.querySelector('.rub-price').textContent = formatCnyRubPrice(car.priceCNY,event.detail.value);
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
