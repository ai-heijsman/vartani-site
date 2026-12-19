(()=>{
  'use strict';
  const root=document.getElementById('binnenplaats');
  const one=(s,host=root)=>host.querySelector(s),all=(s,host=root)=>[...host.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const menus=all('.hamb');
  function menu(b,isOpen){
    one('#'+b.getAttribute('aria-controls')).classList.toggle('is-open',isOpen);
    b.setAttribute('aria-expanded',String(isOpen));
    if(isOpen)one('#'+b.getAttribute('aria-controls')+' a').focus({preventScroll:true});
  }
  function collapse(){menus.forEach(b=>menu(b,false))}
  for(const b of menus)b.onclick=()=>menu(b,b.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',event=>{if(!event.target.closest('.mast'))collapse()});
  document.addEventListener('focusin',event=>{if(!event.target.closest('.mast'))collapse()});

  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const b=one('.hamb[aria-expanded=true]');
    if(b){collapse();b.focus()}
  });
  for(const a of all('.mast a'))a.addEventListener('click',collapse);
  function pressed(items,selected){items.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)))}
  function fresh(...nodes){
    if(reduce.matches)return;
    for(const node of nodes)node.classList.remove('swapped');
    void nodes[0].offsetWidth;
    for(const node of nodes)node.classList.add('swapped');
  }
  const film=one('#kathleen');
  const start=one('.film .speel');
  const filmFrame=one('.film');
  const tip=one('#koffietip');
  if(film.canPlayType('video/mp4')){
    const sound=one('.film .geluid');
    let inView=false,autoStart=true;
    function standby(again=false){
      film.controls=false;
      start.hidden=false;
      sound.hidden=true;
      one('b',start).textContent=again?'Speel opnieuw':'Speel video af';
      filmFrame.classList.remove('actief');
    }
    function controls(){
      film.controls=true;
      start.hidden=true;
      sound.hidden=!film.muted;
      filmFrame.classList.add('actief');
    }
    async function play(automatic){
      autoStart=false;
      try{
        await film.play();
      }catch(error){
        if(error.name==='AbortError')return;
        if(error.name==='NotAllowedError'){
          if(automatic&&!film.muted&&inView&&!document.hidden){
            film.muted=true;
            return play(true);
          }
          standby();
          return;
        }
        standby();
        tip.textContent='De video start niet. Je kunt het gesprek hieronder meelezen.';
        one('.koffiekeuze details').open=true;
      }
    }
    standby();
    start.onclick=sound.onclick=event=>{
      const keyboard=event.currentTarget.matches(':focus-visible');
      film.muted=false;
      if(film.currentTime)film.currentTime=0;
      controls();
      if(keyboard)film.focus({preventScroll:true});
      play(false);
    };
    film.onplay=controls;
    film.onvolumechange=()=>{sound.hidden=!start.hidden||!film.muted};
    film.onended=()=>{
      const focused=document.activeElement===film;
      standby(true);
      if(focused)start.focus({preventScroll:true});
    };
    // Begin pas bij het filmpje. Hervat alleen als de pagina zelf pauzeerde.
    function syncFilm(){
      if(inView&&!document.hidden){
        if(autoStart)play(true);
      }else if(!film.paused){
        film.pause();
        autoStart=true;
      }
    }
    if('IntersectionObserver' in window){
      const nearby=new IntersectionObserver(([entry])=>{
        if(!entry.isIntersecting)return;
        film.preload='auto';
        nearby.disconnect();
      },{rootMargin:'500px 0px'});
      nearby.observe(film);
      new IntersectionObserver(([entry])=>{
        if(entry.intersectionRatio>=0.65)inView=true;
        else if(entry.intersectionRatio<0.25)inView=false;
        syncFilm();
      },{threshold:[0.25,0.65]}).observe(film);
      document.addEventListener('visibilitychange',syncFilm);
    }
  }
  const places=all('[data-plek]');
  one('.terras').hidden=false;
  places.forEach((button,i)=>button.onclick=()=>{
    pressed(places,i);
    tip.textContent=button.dataset.plek==='terras'
      ?'Precies! ‘En terrasse, merci’ betekent ‘Op het terras, graag’.'
      :'Met ‘au comptoir’ kies je de bar. Hoe vraag je om een plekje buiten?';
    fresh(tip);
  });
})();
