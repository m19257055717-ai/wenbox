/* WenBox V21 — single source of truth for dock navigation */
(() => {
 const init=()=>{
  const dock=document.getElementById("bottomDock");
  if(!dock||dock.dataset.v21Ready==="1")return;
  const links=[...dock.querySelectorAll(".dock-item[data-target]")];
  const sections=links.map(a=>document.getElementById(a.dataset.target));
  if(!links.length||sections.some(s=>!s))return;
  dock.dataset.v21Ready="1";
  const activate=id=>{
   links.forEach(a=>{
    const active=a.dataset.target===id;
    a.classList.toggle("active",active);
    if(active)a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
   });
  };
  let raf=0,manualUntil=0;
  const sync=()=>{
   raf=0;
   if(Date.now()<manualUntil)return;
   const marker=Math.min(innerHeight*.34,230);
   let current=sections[0];
   for(const section of sections){
    if(section.getBoundingClientRect().top<=marker)current=section;
    else break;
   }
   if(scrollY+innerHeight>=document.documentElement.scrollHeight-6)current=sections[sections.length-1];
   if(current)activate(current.id);
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync);};
  links.forEach(a=>a.addEventListener("click",e=>{
   const target=document.getElementById(a.dataset.target);
   if(!target)return;
   e.preventDefault();activate(target.id);manualUntil=Date.now()+700;
   target.scrollIntoView({behavior:"smooth",block:"start"});
   history.replaceState(null,"","#"+target.id);
   setTimeout(schedule,720);
  }));
  addEventListener("scroll",schedule,{passive:true});
  document.addEventListener("scroll",schedule,{capture:true,passive:true});
  addEventListener("resize",schedule,{passive:true});
  addEventListener("pageshow",schedule);
  if("IntersectionObserver"in window){
   const observer=new IntersectionObserver(schedule,{root:null,rootMargin:"-12% 0px -68% 0px",threshold:[0,.01,.2,.5,1]});
   sections.forEach(s=>observer.observe(s));
  }
  requestAnimationFrame(()=>{sync();setTimeout(sync,250);});
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();