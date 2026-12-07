/* WenBox V25 — responsive web anchors + native-feeling horizontal PWA pages */
(() => {
 const $=s=>document.querySelector(s);
 const dock=$("#bottomDock"),wrap=document.querySelector("main.wrap");
 if(!dock||!wrap)return;
 const appMode=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 document.body.classList.toggle("app-mode",appMode);
 const links=[...dock.querySelectorAll("[data-page-target]")];
 const pages=[...wrap.querySelectorAll(".app-page")];
 const byId=id=>pages.find(p=>p.dataset.page===id);
 let active="home",raf=0;
 const setActive=id=>{
  active=id;
  links.forEach(a=>{
   const yes=a.dataset.pageTarget===id;
   a.classList.toggle("active",yes);
   if(yes)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  });
 };
 const go=(id,anchor)=>{
  const page=byId(id);if(!page)return;
  setActive(id);
  if(appMode){
   page.scrollIntoView({behavior:"smooth",block:"nearest",inline:"start"});
   if(anchor){
    const target=page.querySelector("#"+CSS.escape(anchor));
    if(target)setTimeout(()=>target.scrollIntoView({behavior:"smooth",block:"start"}),260);
   }else page.scrollTo({top:0,behavior:"smooth"});
  }else{
   const target=anchor?page.querySelector("#"+CSS.escape(anchor)):page;
   const webTarget=target||page.querySelector("section[id]")||page.querySelector(".hero")||page;
   webTarget.scrollIntoView({behavior:"smooth",block:"start"});
   if(anchor)history.replaceState(null,"","#"+anchor);
   else if(id!=="home")history.replaceState(null,"","#"+(page.querySelector("section[id]")?.id||id));
   else history.replaceState(null,"",location.pathname+location.search);
  }
 };
 links.forEach(a=>a.addEventListener("click",e=>{e.preventDefault();go(a.dataset.pageTarget)}));
 document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains("dock-item"))return;
  const id=a.getAttribute("href").slice(1);if(!id){if(appMode){e.preventDefault();go("home")}return;}
  const target=document.getElementById(id),page=target?.closest(".app-page");
  if(appMode&&page){e.preventDefault();go(page.dataset.page,id);}
 });

 const sync=()=>{
  raf=0;
  if(appMode){
   const center=wrap.scrollLeft+wrap.clientWidth*.5;
   let p=pages.reduce((best,item)=>Math.abs(item.offsetLeft+item.offsetWidth*.5-center)<Math.abs(best.offsetLeft+best.offsetWidth*.5-center)?item:best,pages[0]);
   if(p)setActive(p.dataset.page);
  }else{
   const marker=innerHeight*.36;
   const anchors=[...wrap.querySelectorAll("#home,section[id]")];
   let p=pages[0];
   anchors.forEach(item=>{if(item.getBoundingClientRect().top<=marker){const owner=item.closest(".app-page");if(owner)p=owner}});
   if(p)setActive(p.dataset.page);
  }
 };
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};
 if(appMode){wrap.addEventListener("scroll",schedule,{passive:true});}
 else{addEventListener("scroll",schedule,{passive:true});}
 addEventListener("resize",schedule,{passive:true});
 setActive("home");
 if(!appMode&&location.hash){
  const target=document.querySelector(location.hash);
  if(target)setTimeout(()=>target.scrollIntoView({block:"start"}),150);
 }
 /* Liquid-glass overflow menu */
 const trigger=$("#moreTrigger"),panel=$("#morePanel"),backdrop=$("#moreBackdrop"),close=$("#closeMore");
 const showMore=on=>{
  panel?.classList.toggle("show",on);backdrop?.classList.toggle("show",on);
  trigger?.setAttribute("aria-expanded",String(on));
  panel?.setAttribute("aria-hidden",String(!on));
 };
 trigger?.addEventListener("click",()=>showMore(!panel.classList.contains("show")));
 close?.addEventListener("click",()=>showMore(false));
 backdrop?.addEventListener("click",()=>showMore(false));
 document.querySelectorAll("[data-more-page]").forEach(b=>b.addEventListener("click",()=>{
  showMore(false);go(b.dataset.morePage,b.dataset.moreAnchor||"");
 }));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")showMore(false)});
 /* Touch fallback for browsers without reliable scroll snapping */
 if(appMode){
  let startX=0,startY=0;
  wrap.addEventListener("touchstart",e=>{const t=e.touches[0];startX=t.clientX;startY=t.clientY},{passive:true});
  wrap.addEventListener("touchend",e=>{
   const t=e.changedTouches[0],dx=t.clientX-startX,dy=t.clientY-startY;
   if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.25){
    const i=pages.findIndex(p=>p.dataset.page===active),next=Math.max(0,Math.min(pages.length-1,i+(dx<0?1:-1)));
    go(pages[next].dataset.page);
   }
  },{passive:true});
 }
})();
