/* WenBox V20 — isolated dock controller */
(() => {
 const init=()=>{
  const dock=document.getElementById("bottomDock");
  if(!dock||dock.dataset.v20Ready==="1")return;
  const links=[...dock.querySelectorAll(".dock-item[data-target]")];
  const sections=links.map(a=>document.getElementById(a.dataset.target));
  if(!links.length||sections.some(s=>!s))return;
  dock.dataset.v20Ready="1";
  let indicator=document.createElement("span");
  indicator.className="dock-indicator";indicator.setAttribute("aria-hidden","true");dock.prepend(indicator);
  let active="",raf=0;
  const move=a=>{indicator.style.width=a.offsetWidth+"px";indicator.style.transform="translateX("+a.offsetLeft+"px)";};
  const activate=id=>{
   const a=links.find(x=>x.dataset.target===id);if(!a)return;
   links.forEach(x=>{const yes=x===a;x.classList.toggle("active",yes);if(yes)x.setAttribute("aria-current","location");else x.removeAttribute("aria-current");});
   active=id;move(a);
  };
  const sync=()=>{
   raf=0;const marker=Math.min(innerHeight*.34,230);let current=sections[0];
   for(const s of sections){if(s.getBoundingClientRect().top<=marker)current=s;else break;}
   if(scrollY+innerHeight>=document.documentElement.scrollHeight-8)current=sections[sections.length-1];
   if(current&&current.id!==active)activate(current.id);else if(current)move(links.find(a=>a.dataset.target===current.id));
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync);};
  links.forEach(a=>a.addEventListener("click",e=>{const s=document.getElementById(a.dataset.target);if(!s)return;e.preventDefault();activate(s.id);s.scrollIntoView({behavior:"smooth",block:"start"});history.replaceState(null,"","#"+s.id);}));
  addEventListener("scroll",schedule,{passive:true});
  document.addEventListener("scroll",schedule,{capture:true,passive:true});
  addEventListener("resize",schedule,{passive:true});addEventListener("pageshow",schedule);
  if("ResizeObserver"in window){const ro=new ResizeObserver(()=>{const a=links.find(x=>x.dataset.target===active);if(a)move(a);});ro.observe(dock);}
  requestAnimationFrame(()=>{sync();setTimeout(sync,250);});
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();