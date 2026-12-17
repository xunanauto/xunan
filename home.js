const fmt=n=>new Intl.NumberFormat('ru-RU').format(n),featured=document.querySelector('#featuredCars');
function addPhotoFallbacks(){document.querySelectorAll('.car-image img').forEach(img=>img.onerror=()=>{img.remove();const link=img.parentElement;link.classList.add('no-photo');link.textContent='Ожидается загрузка фото…'});}
const mobileHomepage = matchMedia('(max-width: 700px)');
function renderFeatured(rate){
  const cars=window.XUNAN_CARS||[];
  if(!featured)return;
  featured.innerHTML=[...cars].filter(c=>Number(c.priceCNY)>0 && c.model!=='Yaris L').sort((a,b)=>a.priceCNY-b.priceCNY).slice(0,6).map(c=>'<article class="car-card" data-car-id="'+c.id+'"><div class="car-image"><a class="car-image-link" href="'+c.url+'" aria-label="Открыть '+c.title+'"><img src="assets/cars/'+c.id+'/cover-640.webp" alt="'+c.title+'" loading="lazy"></a></div><div class="car-content"><h3>'+c.title+'</h3><div class="car-trim">'+c.trim+'</div><div class="car-meta">'+c.color+'　·　'+fmt(c.mileage)+' км　·　'+c.engine+'</div><strong class="car-price">'+fmt(c.priceCNY)+' ¥</strong><small class="rub-price">'+formatCnyRubPrice(c.priceCNY,rate.value)+'</small><a class="button button-outline" href="'+c.url+'">Подробнее</a></div></article>').join('');
  addPhotoFallbacks();
}
featured?.addEventListener('error',()=>{},true);
function addPhotoFallbacks(){document.querySelectorAll('.car-image img').forEach(img=>img.onerror=()=>{img.remove();const link=img.parentElement;link.classList.add('no-photo');link.textContent='Ожидается загрузка фото…'});}

function setupFeaturedCarousel() {
  const section = featured.closest('#featured');
  section.classList.add('stock-carousel');
  renderFeatured(window.XUNAN_RATE);
  const originals = [...featured.children];
  if (originals.length < 2) return;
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
  let nextSlide = 0, pointer = null, suppressClick = false;
  function pauseAutoplay() {
    const now = performance.now();
    resumeAt = now + 2500;
    nextSlide = now + 4800;
  }
  const step = () => featured.children[1].offsetLeft - featured.children[0].offsetLeft;
  function slide(direction) {
    const cycle = cycleWidth(), width = step();
    if (!cycle || !width) return;
    let current = Math.round(featured.scrollLeft / width);
    if (current >= originals.length || (current === 0 && direction < 0)) {
      current = current >= originals.length ? current - originals.length : originals.length;
      featured.scrollLeft = current * width;
    }
    featured.scrollTo({left: (current + direction) * width, behavior: motion.matches ? 'instant' : 'smooth'});
    pauseAutoplay();
  }
  function animate(time) {
    const delta = Math.min(time - (previous || time), 50);
    previous = time;
    if (visible && !document.hidden && !motion.matches && !dragging && time > resumeAt &&
        !viewport.querySelector(':focus-visible')) {
      if (mobileHomepage.matches) {
        if (!nextSlide) nextSlide = time + 4800;
        if (time >= nextSlide) slide(1);
      } else {
      position += delta * .026;
      const cycle = cycleWidth();
      if (cycle > 0) { position %= cycle; featured.scrollLeft = position; }
      }
    }
    else { position = featured.scrollLeft; }
    frame = requestAnimationFrame(animate);
  }
  for (const [direction, label] of [[-1,'Предыдущие автомобили'],[1,'Следующие автомобили']]) {
    const button = document.createElement('button');
    button.className = 'stock-carousel-arrow ' + (direction < 0 ? 'is-prev' : 'is-next');
    button.type = 'button'; button.setAttribute('aria-label', label);
    button.onclick = () => slide(direction);
    viewport.append(button);
  }
  featured.addEventListener('scroll', () => {
    if (mobileHomepage.matches) nextSlide = performance.now() + 4800;
  }, {passive:true});
  featured.tabIndex = 0;
  featured.setAttribute('aria-label','Шесть автомобилей с самой низкой ценой');
  featured.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    slide(event.key === 'ArrowLeft' ? -1 : 1);
  });
  featured.addEventListener('wheel', event => {
    if (event.ctrlKey || (!event.deltaX && !event.shiftKey)) return;
    pauseAutoplay();
    if (event.shiftKey && !event.deltaX && event.deltaY) {
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? featured.clientWidth : 1;
      featured.scrollLeft += event.deltaY * unit;
    }
  }, {passive:false});
  featured.addEventListener('dragstart', event => event.preventDefault());
  featured.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    dragging = true;
    pauseAutoplay();
    pointer = {id:event.pointerId, type:event.pointerType, x:event.clientX, left:featured.scrollLeft};
    featured.scrollTo({left:pointer.left, behavior:'instant'});
  });
  window.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId || pointer.type !== 'mouse') return;
    const distance = event.clientX - pointer.x;
    if (!suppressClick && Math.abs(distance) < 6) return;
    if (!suppressClick) {
      suppressClick = true;
      featured.setPointerCapture(event.pointerId);
      featured.style.userSelect = 'none';
      featured.style.cursor = 'grabbing';
      featured.style.scrollSnapType = 'none';
      window.getSelection()?.removeAllRanges();
    }
    const cycle = cycleWidth();
    if (cycle > 0) featured.scrollLeft = ((pointer.left - distance) % cycle + cycle) % cycle;
  });
  function finishPointer(event) {
    if (pointer?.id !== event.pointerId) return;
    pointer = null;
    dragging = false;
    pauseAutoplay();
    featured.style.removeProperty('user-select');
    featured.style.removeProperty('cursor');
    featured.style.removeProperty('scroll-snap-type');
    if (suppressClick) setTimeout(() => { suppressClick = false; }, 0);
  }
  window.addEventListener('pointerup', finishPointer);
  window.addEventListener('pointercancel', finishPointer);
  featured.addEventListener('lostpointercapture', finishPointer);
  featured.addEventListener('click', event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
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
const trip=document.querySelector('.trip');
if(trip){
  const road=trip.querySelector('.trip-road'), line=trip.querySelector('path');
  const car=trip.querySelector('.trip-car'), stops=[...trip.querySelectorAll('li')];
  const narrow=matchMedia('(max-width:760px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const widePath=line.getAttribute('d');
  let frame,visible=false;
  function startTrip(){
    cancelAnimationFrame(frame);
    const small=narrow.matches;
    road.setAttribute('viewBox',small?'0 0 80 400':'0 0 1000 100');
    line.setAttribute('d',small?'M20 40 C20 75 60 85 60 120 S20 165 20 200 S60 245 60 280 S20 325 20 360':widePath);
    stops.forEach(s=>s.classList.toggle('lit',reduced.matches));
    if(!visible||reduced.matches)return;
    const length=line.getTotalLength(), sx=road.clientWidth/(small?80:1000), sy=road.clientHeight/(small?400:100);
    const start=performance.now();
    function draw(now){
      const time=(now-start)%12000, i=Math.min(4,Math.floor(time/2500));
      const t=Math.max(0,Math.min(1,(time-i*2500-1250)/1250));
      const distance=length*Math.min(1,(i+t*t*(3-2*t))/4);
      const p=line.getPointAtLength(distance), a=line.getPointAtLength(Math.max(0,distance-1)), b=line.getPointAtLength(Math.min(length,distance+1));
      car.style.left=p.x*sx+'px';car.style.top=p.y*sy+'px';
      car.style.setProperty('--angle',Math.atan2((b.y-a.y)*sy,(b.x-a.x)*sx)+'rad');
      car.style.opacity=Math.min(1,time/300,(12000-time)/350);
      stops.forEach((s,j)=>s.classList.toggle('lit',j===i));
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;startTrip()}).observe(trip);
  new ResizeObserver(startTrip).observe(trip);
  reduced.addEventListener('change',startTrip);
}
