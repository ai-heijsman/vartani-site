(()=>{
  'use strict';
  const root=document.getElementById('binnenplaats');
  const one=(s,host=root)=>host.querySelector(s),all=(s,host=root)=>[...host.querySelectorAll(s)];
  const txt=(sel,value)=>{one(sel).textContent=value};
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
  // De boog toont bij het kiezen alvast het boek of de reisgenoot.
  const arch=one('.studio .arch');
  for(const [selector,source,kind] of [['#boeken','.cover img','book'],['https://globo.vartanistudio.com/',null,'reader']]){
    if(!arch||(source&&!one(source)))continue;
    const still=new Image();
    still.className='scene glimpse '+kind;still.alt='';still.setAttribute('aria-hidden','true');
    still.src=source?one(source).src:'hof/granita.avif';arch.append(still);
    for(const a of all('.studio :is(.mast,.passage) a[href="'+selector+'"]')){
      function preview(){
        if(one('.studio .menu').classList.contains('is-open'))return;
        still.src=source?one(source).src:'hof/granita.avif';
        still.classList.add('active');
      }
      a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview()});
      a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))preview()});
      for(const event of ['pointerleave','blur','click'])a.addEventListener(event,()=>still.classList.remove('active'));
    }
  }
  if(one('#response')){
  const questions=[
    [one('#response').textContent,one('#reason').textContent],
    ['Inchecken kan vanaf 15.00 uur. Of dat ook op zondag geldt, vraag ik voor je na bij de receptie.','De site noemt zondag niet apart.'],
    ['Ik geef je vraag door aan de receptie. Het team kijkt morgenochtend of er nog een bedje vrij is.','De receptie bevestigt de reservering.']
  ];
  const book=[
    [one('#first').textContent,one('#voice').textContent],
    ['Ze was al weg toen de eerste kaart kwam.','Nu staat zij vooraan. Je hoort het iemand aan de keukentafel zeggen. Wel raak je het wat ouderwetse ‘ansichtkaart’ kwijt.'],
    ['Het handschrift op de kaart was van haar vader. Die was al elf jaar dood.','Deze versie verzint een vader en een sterfdatum. Staan die nergens in je manuscript? Dan kun je dit AI-voorstel schrappen.']
  ];
  function bindSet(selector,examples,heading,body,region){
    const group=all(selector);
    group.forEach((button,i)=>button.onclick=()=>{
      pressed(group,i);
      txt(heading,examples[i][0]);txt(body,examples[i][1]);fresh(one(region));
    });
  }
  bindSet('[data-ask]',questions,'#response','#reason','.quotation');
  bindSet('[data-edit]',book,'#first','#voice','.prose');
  }
})();
