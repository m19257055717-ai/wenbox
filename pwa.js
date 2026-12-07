/* WenBox Android PWA installation */
(() => {
 const android=/Android/i.test(navigator.userAgent);
 const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 if(android)document.body.classList.add("android-device");
 const btn=document.getElementById("installApp");
 if(!btn)return;
 if(standalone){btn.textContent="✓ 已安装";btn.disabled=true;btn.setAttribute("aria-label","WenBox 已安装");}
 let deferred=null;
 window.addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();deferred=e;
  if(btn&&!standalone){btn.textContent="↓ 下载 App";btn.disabled=false;}
 });
 window.addEventListener("appinstalled",()=>{
  deferred=null;btn.textContent="✓ 已安装";btn.disabled=true;
  if(typeof note==="function")note("WenBox 已成功安装");
 });
 btn.addEventListener("click",async()=>{
  if(!android){if(typeof note==="function")note("目前仅提供 Android 安装");return;}
  if(standalone){if(typeof note==="function")note("WenBox 已经安装在设备上");return;}
  if(deferred){
   deferred.prompt();
   const choice=await deferred.userChoice;
   if(choice?.outcome==="accepted"){btn.textContent="正在安装…";}
   deferred=null;return;
  }
  if(typeof modal==="function"){
   modal("安装 WenBox App",'<p>WenBox 提供 Android 网页应用安装版，无需下载 APK，也无需注册。</p><div class="output">如果浏览器没有弹出安装提示：<br>1. 使用 Chrome 或支持 PWA 的 Android 浏览器打开本网站<br>2. 点击浏览器右上角「⋮」菜单<br>3. 选择「安装应用」或「添加到主屏幕」<br>4. 确认后即可从桌面像普通 App 一样打开</div><p class="hint">安装后会启用横向页面切换和独立应用窗口。首次安装需要联网。</p>');
  }else if(typeof note==="function")note("请从浏览器菜单选择「安装应用」或「添加到主屏幕」");
 });
 if("serviceWorker"in navigator){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js",{scope:"./"}).catch(()=>{}));
 }
})();
