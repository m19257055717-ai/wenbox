/* WenBox V30 — reliable section navigation in browser and installed PWA */
(() => {
 const $=s=>document.querySelector(s);
 const dock=$("#bottomDock"),wrap=document.querySelector("main.wrap");
 if(!dock||!wrap)return;
 const appMode=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 document.body.classList.toggle("app-mode",appMode);
 const links=[...dock.querySelectorAll("[data-page-target]")];
 const pages=[...wrap.querySelectorAll(".app-page")];
 const byId=id=>pages.find(p=>p.dataset.page===id);
 const defaultAnchor={home:"home",ai:"ai",image:"image",office:"work",daily:"daily"};
 let raf=0;
 const setActive=id=>links.forEach(a=>{
  const yes=a.dataset.pageTarget===id;
  a.classList.toggle("active",yes);
  if(yes)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
 });
 const go=(id,anchor)=>{
  const page=byId(id);if(!page)return;
  const anchorId=anchor||defaultAnchor[id];
  const target=anchorId?page.querySelector("#"+CSS.escape(anchorId)):null;
  setActive(id);
  if(appMode){
   page.scrollIntoView({behavior:"smooth",block:"nearest",inline:"start"});
   if(target)requestAnimationFrame(()=>setTimeout(()=>target.scrollIntoView({behavior:"smooth",block:"start"}),180));
   else page.scrollTo({top:0,behavior:"smooth"});
  }else{
   const webTarget=target||page.querySelector("section[id]")||page.querySelector(".hero")||page;
   if(webTarget!==page)webTarget.scrollIntoView({behavior:"smooth",block:"start"});
   else window.scrollTo({top:0,behavior:"smooth"});
   if(anchorId)history.replaceState(null,"","#"+anchorId);
  }
 };
 links.forEach(a=>a.addEventListener("click",e=>{e.preventDefault();go(a.dataset.pageTarget)}));
 document.addEventListener("click",e=>{
  const a=e.target.closest('a[href^="#"]');if(!a||a.classList.contains("dock-item"))return;
  const id=a.getAttribute("href").slice(1);
  if(!id){e.preventDefault();go("home");return;}
  const target=document.getElementById(id),page=target?.closest(".app-page");
  if(page){e.preventDefault();go(page.dataset.page,id);}
 });
 const sync=()=>{
  raf=0;
  if(appMode){
   const center=wrap.scrollLeft+wrap.clientWidth*.5;
   const p=pages.reduce((best,item)=>Math.abs(item.offsetLeft+item.offsetWidth*.5-center)<Math.abs(best.offsetLeft+best.offsetWidth*.5-center)?item:best,pages[0]);
   if(p)setActive(p.dataset.page);
  }else{
   const marker=innerHeight*.36;
   let current=pages[0];
   pages.forEach(page=>{
    const anchors=[...page.querySelectorAll(".hero[id],section[id]")];
    anchors.forEach(item=>{if(item.getBoundingClientRect().top<=marker)current=page;});
   });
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
  if(target)setTimeout(()=>target.scrollIntoView({block:"start"}),150);
 }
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
})();
