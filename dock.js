/* WenBox V31 — deterministic navigation without scrollIntoView ancestor jumps */
(() => {
 const $=s=>document.querySelector(s);
 const dock=$("#bottomDock"),wrap=document.querySelector("main.wrap");
 if(!dock||!wrap)return;
 const appMode=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 document.body.classList.toggle("app-mode",appMode);
 const links=[...dock.querySelectorAll("[data-page-target]")];
 const pages=[...wrap.querySelectorAll(".app-page")];
 const byId=id=>pages.find(p=>p.dataset.page===id);
 const defaults={home:"home",ai:"ai",image:"image",office:"work",daily:"daily"};
 let raf=0,navLock=false,unlockTimer=0;
 const setActive=id=>links.forEach(a=>{
  const active=a.dataset.pageTarget===id;
  a.classList.toggle("active",active);
  if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
 });
 const unlock=()=>{clearTimeout(unlockTimer);unlockTimer=setTimeout(()=>{navLock=false;sync();},700)};
 const go=(id,anchor)=>{
  const page=byId(id);if(!page)return;
  const anchorId=anchor||defaults[id];
  const target=anchorId?page.querySelector("#"+CSS.escape(anchorId)):null;
  navLock=true;setActive(id);clearTimeout(unlockTimer);
  if(appMode){
   // Move only the horizontal app container; never scroll the document viewport.
   wrap.scrollTo({left:page.offsetLeft,top:0,behavior:"smooth"});
   requestAnimationFrame(()=>{
    if(target){
     const top=target.getBoundingClientRect().top-page.getBoundingClientRect().top+page.scrollTop;
     page.scrollTo({top,behavior:"smooth"});
    }else page.scrollTo({top:0,behavior:"smooth"});
   });
  }else{
   const dest=target||page.querySelector("section[id]")||page.querySelector(".hero")||page;
   const top=dest===page?0:window.scrollY+dest.getBoundingClientRect().top;
   window.scrollTo({top,behavior:"smooth"});
   if(anchorId)history.replaceState(null,"","#"+anchorId);
  }
  unlock();
 };
 links.forEach(a=>a.addEventListener("click",e=>{e.preventDefault();go(a.dataset.pageTarget)}));
 document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||a.classList.contains("dock-item"))return;
  const id=a.getAttribute("href").slice(1);
  if(!id){e.preventDefault();go("home");return;}
  const target=document.getElementById(id),page=target?.closest(".app-page");
  if(page){e.preventDefault();go(page.dataset.page,id);}
 });
 const sync=()=>{
  raf=0;if(navLock)return;
  if(appMode){
   const center=wrap.scrollLeft+wrap.clientWidth/2;
   const p=pages.reduce((best,item)=>Math.abs(item.offsetLeft+item.offsetWidth/2-center)<Math.abs(best.offsetLeft+best.offsetWidth/2-center)?item:best,pages[0]);
   if(p)setActive(p.dataset.page);
  }else{
   const marker=innerHeight*.36;let current=pages[0];
   pages.forEach(page=>page.querySelectorAll(".hero[id],section[id]").forEach(el=>{
    if(el.getBoundingClientRect().top<=marker)current=page;
   }));
   if(current)setActive(current.dataset.page);
  }
 };
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(sync)};
 if(appMode)wrap.addEventListener("scroll",schedule,{passive:true});
 else window.addEventListener("scroll",schedule,{passive:true});
 window.addEventListener("resize",schedule,{passive:true});
 setActive("home");
 if(!appMode&&location.hash){
  const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));
  const page=target?.closest(".app-page");
  if(target&&page)setTimeout(()=>go(page.dataset.page,target.id),100);
 }
 const trigger=$("#moreTrigger"),panel=$("#morePanel"),backdrop=$("#moreBackdrop"),close=$("#closeMore");
 const showMore=on=>{
  panel?.classList.toggle("show",on);backdrop?.classList.toggle("show",on);
  trigger?.setAttribute("aria-expanded",String(on));panel?.setAttribute("aria-hidden",String(!on));
 };
 trigger?.addEventListener("click",()=>showMore(!panel.classList.contains("show")));
 close?.addEventListener("click",()=>showMore(false));
 backdrop?.addEventListener("click",()=>showMore(false));
 document.querySelectorAll("[data-more-page]").forEach(b=>b.addEventListener("click",()=>{
  showMore(false);go(b.dataset.morePage,b.dataset.moreAnchor||"");
 }));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")showMore(false)});
})();