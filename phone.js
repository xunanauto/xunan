(()=>{
  const menu=document.querySelector('header .menu-toggle'), nav=document.querySelector('header nav');
  if(menu && nav){
    const sync=()=>{
      const open=nav.classList.contains('open');
      menu.setAttribute('aria-expanded',String(open));
      menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    };
    if(document.querySelector('main.vehicle-page,main #faq')) menu.addEventListener('click',()=>nav.classList.toggle('open'));
    document.addEventListener('click',e=>{
      if(!menu.contains(e.target)) nav.classList.remove('open');
      sync();
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && nav.classList.contains('open')){nav.classList.remove('open');sync();menu.focus()}
    });
    sync();
  }
  const thumbs=document.querySelector('#galleryThumbs');
  if(thumbs)new MutationObserver(()=>{
    const active=thumbs.querySelector('.active');
    if(active && matchMedia('(max-width:700px)').matches) {
      const dx=active.getBoundingClientRect().left-thumbs.getBoundingClientRect().left;
      if(dx<0 || dx+active.offsetWidth>thumbs.clientWidth)thumbs.scrollLeft+=dx-(thumbs.clientWidth-active.offsetWidth)/2;
    }
  }).observe(thumbs,{subtree:true,attributes:true,attributeFilter:['class']});
})();