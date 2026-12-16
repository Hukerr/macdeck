"use strict";

// The desktop owns navigation and training state. Each external tab uses an independent native web surface.
let onlineWeb=false,clearingProfile=null;
const webPages=new Map();
const webTabs=new WeakMap();
const webOffers=new Map();
const webTransfers=new Map();
const webSnapshots=new WeakMap();
let webAnimation=0,watchUntil=0;
const webOverlapIds=new Set([
  "shade","board","pop","submenu","bar","dock","stage","divider","tile-lines","snap-guide",
  "plan-banner","toast","shot-thumbnail","shot-counter","transfer-progress","record-status",
  "virtual-keyboard","candidates","windows"
]);
function isWebLayoutMutation(m){
  const t=m.target;
  if(t===document.body){
    if(m.type==="childList")return true;
    return m.attributeName==="inert"||m.attributeName==="class"||m.attributeName==="hidden";
  }
  if(t.nodeType!==1)return false;
  if(t.id&&webOverlapIds.has(t.id))return true;
  if(t.classList?.contains("win"))return true;
  const winEl=t.closest?.(".win");
  if(winEl){
    const w=wins.get(winEl.id);
    if(!w||w.app!=="safari")return false;
    return !!(w.state.browser&&w.state.browser.some(tab=>webTabs.has(tab)));
  }
  if(t.closest?.("#widgets,#desktop,#dock button,#bar button"))return false;
  return !!t.closest?.("#pop,#submenu,#stage,#tile-lines,#snap-guide,#shade,#board");
}
const webObserver=new MutationObserver(mutations=>{
  if(!webPages.size)return;
  for(let i=0;i<mutations.length;i++){
    if(isWebLayoutMutation(mutations[i])){
      scheduleWebLayout();
      return;
    }
  }
});
function scheduleWebLayout(){
  if(!webPages.size)return;
  watchUntil=performance.now()+300;
  if(!webAnimation)webAnimation=requestAnimationFrame(webLayout);
}
window.addEventListener("resize",scheduleWebLayout);
document.addEventListener("visibilitychange",scheduleWebLayout);
document.addEventListener("transitionend",e=>{if(webPages.size&&!e.target?.closest?.("#widgets,#desktop"))scheduleWebLayout();});
document.addEventListener("animationend",e=>{if(webPages.size&&!e.target?.closest?.("#widgets,#desktop"))scheduleWebLayout();});
const externalPrefix="web~";
function externalSite(input){
  const text=input.trim();
  if(!text||text.length>8192||/[\r\n\t\\]/.test(text))return "";
  try{
    const url=new URL(text);
    if(url.protocol!=="https:"||url.username||url.password||url.hostname==="mac-practice.invalid"||url.href.length>8192)return "";
    return externalPrefix+encodeURIComponent(url.href);
  }catch{return "";}
}
function webUrl(site){
  if(!site?.startsWith(externalPrefix))return "";
  try{
    const url=decodeURIComponent(site.slice(externalPrefix.length));
    return externalSite(url)===site?url:"";
  }catch{return "";}
}
function siteDetails(site,tab){
  if(Object.hasOwn(pages,site))return pages[site];
  if(site?.startsWith("local~")){
    if(typeof devLocalSiteDetails==="function")return devLocalSiteDetails(site);
    const rest=site.slice(6);
    const slash=rest.indexOf("/");
    const port=slash<0?rest:rest.slice(0,slash);
    const path=slash<0?"/":rest.slice(slash);
    return {title:"localhost:"+port,sub:"http://localhost:"+port+path,glyph:"code",color:"#646cff",localDev:true,port:Number(port)||0,path};
  }
  const url=webUrl(site);
  if(!url)return null;
  const hostname=new URL(url).hostname;
  const title=tab?.caption?.site===site?tab.caption.text:data.webTitles?.[site];
  return {url,title:title||hostname,sub:hostname,glyph:"globe",color:"#4487cf"};
}
function tabSite(tab){return tab.history[tab.index];}
function tabCaption(tab){
  const site=tabSite(tab);
  return siteDetails(site,tab)?.title||(site==="home"?"起始页":site);
}
function activeWeb(w){
  if(w?.app!=="safari"||!w.state.browser)return;
  const tab=w.state.browser[w.state.slot];
  return tab&&webUrl(tabSite(tab))&&!$(".reader-view",w.el)?webTabs.get(tab):null;
}
function sendWeb(session,action,value=""){
  native?.postMessage?.("web|"+session.id+"|"+action+"|"+value);
}
function dropWeb(session){
  clearTimeout(session.timer);
  sendWeb(session,"close");
  webPages.delete(session.id);
  webTabs.delete(session.tab);
  if(!webPages.size){
    webObserver.disconnect();cancelAnimationFrame(webAnimation);webAnimation=0;
  }
  for(const [id,item] of webOffers)if(item.session===session)webOffers.delete(id);
  for(const [id,item] of webTransfers)if(item.session===session)webTransfers.delete(id);
  if(modalType==="web-download"&&shade.dataset.session===session.id)closeModal();
}
function resetWeb(){
  for(const session of webPages.values())dropWeb(session);
}
function changeOnline(value){
  onlineWeb=!!value&&!training&&!clearingProfile;
  if(!onlineWeb)resetWeb();
  closeModal();
  for(const w of wins.values())if(w.app==="safari")draw(w);
}
function browserSettings(){
  overlay("browser-settings",`<div class="glass sheet" role="dialog" aria-label="Safari 浏览器设置">
    ${art("safari",52)}<h3>Safari 浏览器设置</h3>
    <div class="setting-line">在线浏览<button role="switch" data-do="onlineWeb" aria-checked="${onlineWeb&&!training}" aria-label="在线浏览" ${training?"disabled":""}><i class="switch"></i></button></div>
    <p>${training?"课程使用本地练习站点。在自由桌面可以打开实际网站。":"本次运行中，可用独立的 WebView2 页面访问 HTTPS 网站。选择在线搜索会把关键词发给必应。"}</p>
    ${!training?`<div class="setting-line">网站数据<button class="soft" data-do="clearWebsiteData" ${clearingProfile?"disabled":""}>${clearingProfile?"正在清除…":"清除网站数据…"}</button></div>`:""}
    <footer><button class="primary" data-do="dismiss">完成</button></footer></div>`);
}
function clearWebsiteData(){
  if(training||clearingProfile||!native?.addEventListener)return;
  dialog("清除练习室的在线网站数据？","将关闭在线浏览，清除网站缓存、Cookie、登录状态和访问记录。你的书签、离线文章和练习文件会保留。","清除",()=>{
    changeOnline(false);
    const id=uid();
    const timeout=setTimeout(()=>{
      if(clearingProfile?.id!==id)return;
      clearingProfile=null;toast("暂时无法确认是否清除成功，请稍后再试。");
    },30000);
    clearingProfile={id,timeout,owner:data};
    sendWeb({id},"clearData");
  },null,"safari");
}
function webArticle(tab){
  const site=tabSite(tab),details=siteDetails(site,tab);
  const session=webTabs.get(tab);
  if(!onlineWeb||training){
    const buttonHTML=training?"":button("allowSite","本次运行开启在线浏览并打开网站","","开启在线浏览并打开","primary");
    return `<article class="web-notice">${icon("globe",42)}<h2>${esc(details.sub)}</h2>
      <p>${training?"课程使用内置练习站点。回到自由桌面后，可以访问实际网站。":"这是互联网网站。本次运行开启后，网址将交给独立的 WebView2 页面载入。可在 Safari 浏览器设置中关闭。"}</p>
      ${buttonHTML}${button("shome","回到起始页","","回到起始页","soft")}</article>`;
  }
  if(session?.error||!native?.addEventListener){
    const reason=session?.error==="connection"?"请检查网址和网络连接后再试。":session?.error==="blocked"?"练习室的在线浏览支持 HTTPS 网址。":"请检查 Windows 上的 Microsoft Edge WebView2 运行时。";
    return `<article class="web-notice">${icon("globe",42)}<h2>无法打开网页</h2><p>${esc(details.sub)}<br>${reason}</p>
      ${button("sreload","重新载入","rotate-cw","重新载入","soft")}${button("shome","回到起始页","","回到起始页","soft")}</article>`;
  }
  return `<div class="web-pane" aria-label="${esc(details.sub)}"><img alt="" hidden>
    <div class="web-notice">${icon("globe",42)}<span>${esc(details.sub)}</span></div></div>`;
}
function prepareWeb(w){
  const s=w.state,tab=s.browser[s.slot];
  const pane=$(".web-pane",w.el);
  let session=webTabs.get(tab);
  if(!pane||!onlineWeb||training)return;
  const address=webUrl(tabSite(tab));
  if(!address||!native?.addEventListener)return;
  if(!session){
    session={tab,w,address,id:uid(),loading:true,owner:data};
    webTabs.set(tab,session);
    webPages.set(session.id,session);
    sendWeb(session,s.privateWindow?"private":"open",address);
    session.timer=setTimeout(()=>{
      if(!session.ready&&webPages.has(session.id))webFailure(session,"runtime");
    },20000);
    if(webPages.size===1){
      webObserver.observe(document.body,{attributes:true,attributeFilter:["class","style","hidden","inert"],childList:true,subtree:true});
    }
    scheduleWebLayout();
  }else{
    session.w=w;
    if(address!==session.address){
      session.address=address;
      session.loading=true;session.preview="";
      sendWeb(session,"navigate",address);
    }
  }
  if(session.preview)showWebStill(w,session.preview);
  sendWeb(session,"zoom",tab.zoom||100);
  refreshWebChrome(session);
}
function webFailure(session,reason){
  session.error=reason;
  session.loading=false;
  clearTimeout(session.timer);
  if(activeWeb(session.w)===session)draw(session.w);
}
function showWebStill(w,src){
  const preview=$(".web-pane img",w.el);
  if(!preview)return;
  preview.src=src;
  preview.hidden=false;
}
function webGeometry(session){
  const w=session.w,pane=$(".web-pane",w.el);
  if(!pane||activeWeb(w)!==session||session.error||training||document.hidden||w.el.hidden||
     modalType||!board.hidden||document.body.inert||document.body.classList.contains("peek")||
     w.el.classList.contains("mask-capture")||w.el.getAnimations().length)return "";
  const rect=pane.getBoundingClientRect();
  if(rect.width<2||rect.height<2)return "";
  const ratio=devicePixelRatio||1;
  const px=n=>Math.round(n*ratio);
  const x=px(rect.left),y=px(rect.top);
  const bounds=[x,y,px(rect.right)-x,px(rect.bottom)-y,px(parseFloat(getComputedStyle(w.el).borderBottomRightRadius)||0)];
  const overlaps=[pop,subMenu,bar,dock,byId("plan-banner"),byId("toast"),byId("shot-thumbnail"),byId("transfer-progress"),byId("record-status"),byId("virtual-keyboard"),byId("candidates"),...$$("#stage button,#divider,.tile-line,#shot-counter,#snap-guide")];
  for(const win of wins.values())if(Number(win.el.style.zIndex)>Number(w.el.style.zIndex))overlaps.push(win.el);
  if(!immersed(w))overlaps.push(...$$("[data-edge]",w.el));
  for(const item of overlaps){
    if(!item||item.hidden||!item.offsetWidth)continue;
    const box=item.getBoundingClientRect();
    if(box.bottom<=rect.top||box.right<=rect.left||box.top>=rect.bottom||box.left>=rect.right)continue;
    bounds.push(px(box.left)-x,px(box.top)-y,px(box.right)-x,px(box.bottom)-y);
  }
  return bounds.join(" ");
}
function webLayout(){
  for(const session of webPages.values()){
    const {tab}=session;
    const owner=[...wins.values()].find(win=>win.app==="safari"&&win.state.browser.includes(tab));
    if(!owner||!onlineWeb||training||session.owner!==data||!practiceOnline()){
      dropWeb(session);continue;
    }
    session.w=owner;
    const frame=webGeometry(session);
    if(session.frame!==frame){
      if(!frame&&session.frame&&!networkProfiles()[activeNetwork()]?.lowData)sendWeb(session,"preview");
      session.frame=frame;
      sendWeb(session,"frame",frame);
    }
  }
  webAnimation=webPages.size&&performance.now()<watchUntil?requestAnimationFrame(webLayout):0;
}
function refreshWebChrome(session){
  const {w,tab}=session;
  const btn=$("[data-tab='"+w.state.browser.indexOf(tab)+"'] b",w.el);
  if(btn)btn.textContent=tabCaption(tab);
  if(activeWeb(w)!==session)return;
  const field=$(".address",w.el);
  if(field){
    const address=session.pendingAddress||session.address;
    field.defaultValue=address;
    if(document.activeElement!==field)field.value=address;
    field.parentElement.classList.toggle("loading",!!session.loading);
    const refresh=$("[data-do=sreload]",w.el);
    refresh.title=session.loading?"停止载入":"重新载入";
    refresh.setAttribute("aria-label",refresh.title);
    refresh.innerHTML=icon(session.loading?"x":"rotate-cw");
  }
  const back=$("[data-do=sprev]",w.el),next=$("[data-do=snext]",w.el);
  if(back)back.disabled=!session.back&&!tab.index;
  if(next)next.disabled=!session.forward&&tab.index>=tab.history.length-1;
  const mark=$("[data-do=bookmark]",w.el);
  if(mark)mark.innerHTML=icon(data.bookmarks.includes(tabSite(tab))?"bookmark-check":"bookmark");
}
function recallWebsite(session){
  if(session.w.state.privateWindow||session.owner!==data||training)return;
  const key=tabSite(session.tab);
  const details=siteDetails(key,session.tab);
  if(!details?.url)return;
  visitPage(key,false);
  storeTabGroup(session.w);
  data.webTitles??={};
  data.webTitles[key]=details.title;
  const keep=new Set([...data.bookmarks,...data.visits,...(data.reading||[]),...(data.safariFavorites||[])]);
  for(const name of Object.keys(data.webTitles))if(!keep.has(name))delete data.webTitles[name];
  save();
}
function browserKey(w,message){
  const [vk,ctrl,shift,alt]=message.split(" ").map(Number);
  const names={9:"Tab",32:" ",114:"F3",115:"F4",121:"F10",122:"F11",187:"=",189:"-",219:"[",220:"\\",221:"]"};
  const key=names[vk]||String.fromCharCode(vk).toLowerCase();
  const code=vk===220?"Backslash":vk===219?"BracketLeft":vk===221?"BracketRight":key;
  focusWin(w);
  if(ctrl&&vk===9){
    switcherPanel(shift?-1:1);
    const target=$(".current",board)?.dataset.app;
    board.hidden=true;if(target)switchTo(target);
    return;
  }
  w.el.dispatchEvent(new KeyboardEvent("keydown",{key,code,ctrlKey:!!ctrl,altKey:!!alt,shiftKey:!!shift,bubbles:true,cancelable:true}));
}
function webMessage(event){
  if(typeof event.data!=="string"||!event.data.startsWith("web|"))return;
  const [prefix,id,action,...rest]=event.data.split("|");
  if(action==="cleared"&&id===clearingProfile?.id){
    const {owner,timeout}=clearingProfile;
    clearTimeout(timeout);clearingProfile=null;
    if(rest[0]==="ok"){
      owner.visits=(owner.visits||[]).filter(key=>!webUrl(key));
      owner.webTitles=Object.fromEntries(Object.entries(owner.webTitles||{}).filter(([key])=>
        owner.bookmarks.includes(key)||owner.reading?.includes(key)||owner.safariFavorites?.includes(key)));
      save();
      if(data===owner)for(const win of wins.values())if(win.app==="safari")draw(win);
    }
    if(modalType==="browser-settings")browserSettings();
    if(data===owner)toast(rest[0]==="ok"?"已清除在线网站数据。":"清除失败，请稍后再试。");
    return;
  }
  const session=webPages.get(id);
  if(!session||training||session.owner!==data)return;
  const {w,tab}=session;
  if(!wins.has(w.id)||!w.state.browser.includes(tab))return;
  const value=rest.join("|");
  switch(action){
    case "article":receiveArticle(session,value);return;
    case "ready":clearTimeout(session.timer);session.ready=true;break;
    case "loading":
      session.loading=true;session.pendingAddress=value;session.error="";
      if(tab.reader){tab.reader=false;readerArticles.delete(tab);draw(w);}
      if(activeWeb(w)===session&&!$(".web-pane",w.el)&&!w.state.overview)draw(w);
      break;
    case "source":{
      const site=externalSite(value);
      if(!site||!webUrl(tabSite(tab)))return;
      session.address=value;session.pendingAddress="";
      tab.history[tab.index]=site;
      if(!session.loading)recallWebsite(session);
      break;
    }
    case "title":
      tab.caption={site:tabSite(tab),text:value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g," ").slice(0,150)};
      if(!session.loading&&!session.error)recallWebsite(session);
      break;
    case "loaded":case "stopped":
      session.loading=false;session.pendingAddress="";
      if(action==="loaded"){
        recallWebsite(session);
        if(session.articleRequest)sendWeb(session,"article");
      }
      break;
    case "history":{
      const [back,forward]=value.split(" ").map(Number);
      Object.assign(session,{back,forward});break;
    }
    case "preview":
      if(networkProfiles()[activeNetwork()]?.lowData)return;
      if(!value.startsWith("data:image/jpeg;base64,"))return;
      session.preview=value;webSnapshots.set(tab,value);
      if(activeWeb(w)===session)showWebStill(w,value);
      return;
    case "focus":
      if(!modalType&&!w.el.hidden){
        closePop();focusWin(w);
      }
      return;
    case "key":if(!modalType&&!w.el.hidden)browserKey(w,value);return;
    case "newtab":if(externalSite(value))openInTab(w,value,true);return;
    case "matches":{
      const [at,total]=value.split(" ").map(Number),count=$(".page-find small",w.el);
      if(activeWeb(w)===session&&count)count.textContent=total?Math.max(1,at)+" / "+total:"未找到";
      return;
    }
    case "blocked":toast("在线浏览支持 HTTPS 网站。");session.loading=false;session.pendingAddress="";break;
    case "unavailable":
      if(value==="find"){toast("当前 WebView2 运行时不支持网页内查找。");return;}
      webFailure(session,"runtime");return;
    case "error":webFailure(session,"connection");return;
    default:browserFileEvent(session,action,value);return;
  }
  refreshWebChrome(session);
}
native?.addEventListener?.("message",webMessage);
function webCommand(w,action,arg){
  if(action==="clearWebsiteData"){clearWebsiteData();return true;}
  if(action==="browserSettings"){browserSettings();return true;}
  if(action==="onlineWeb"){changeOnline(!onlineWeb);browserSettings();return true;}
  if(action==="allowSite"&&!training){changeOnline(true);return true;}
  if(action==="shome"){browse(w,"home");return true;}
  if(action==="searchOnline"&&!training){
    const term=$(".address",w.el).value.trim();
    const target=typeof webAppSearchUrl==="function"?webAppSearchUrl(term):"https://www.bing.com/search?q="+encodeURIComponent(term);
    if(term)browse(w,target);
    return true;
  }
  const session=activeWeb(w);
  if(!session)return false;
  switch(action){
    case "sreload":
      if(session.error){dropWeb(session);draw(w);}
      else sendWeb(session,session.loading?"stop":"reload");
      return true;
    case "sprev":case "snext":{
      const dir=action==="sprev"?"back":"forward";
      if(!session[dir])return false;
      sendWeb(session,dir);return true;
    }
    case "pageZoom":{
      const tab=session.tab;
      tab.zoom=arg==="reset"?100:clamp((tab.zoom||100)+(arg==="more"?10:-10),60,220);
      sendWeb(session,"zoom",tab.zoom);toast("页面缩放　"+tab.zoom+"%");return true;
    }
    case "endPageFind":sendWeb(session,"find");return false;
    case "pagePrevious":case "pageNext":sendWeb(session,action==="pagePrevious"?"previous":"next");return true;
    case "printDocument":{
      const job=session.id+"-print";
      if(!webTransfers.has(job)&&!session.loading&&!session.error){
        webTransfers.set(job,{session,parts:[],name:portableName(tabCaption(session.tab)).slice(0,90)+".pdf"});
        toast("正在生成网页 PDF…");sendWeb(session,"print");
      }
      return true;
    }
  }
  return false;
}

function endBrowserOffer(accept){
  const key=shade.dataset.offer,offer=webOffers.get(key);
  delete shade.dataset.offer;delete shade.dataset.session;
  if(!offer)return;
  webOffers.delete(key);
  if(accept){
    webTransfers.set(offer.session.id+"-"+key,offer);
    sendWeb(offer.session,"accept",key);
    toast("正在下载「"+offer.name+"」…");
  }else sendWeb(offer.session,"reject",key);
}
function browserFileEvent(session,action,value){
  const split=value.indexOf(" ");
  const key=split<0?value:value.slice(0,split);
  const payload=split<0?"":value.slice(split+1);
  if(action==="offer"){
    const name=portableName(payload);
    if(modalType||session.w!==front||session!==activeWeb(front)||!inputTypes.includes(fileExtension(name))){
      sendWeb(session,"reject",key);
      toast("请在当前标签页下载图片、文稿、PDF、视频或 ZIP 文件。");return;
    }
    webOffers.set(key,{name,session,parts:[]});
    overlay("web-download",`<section role="dialog" class="glass sheet">${art("downloads",54)}
      <h3>下载「${esc(name)}」？</h3><p>${esc(new URL(session.address).hostname)}<br>文件会存入练习室的「下载」文件夹，单个文件上限为 24 MB。</p>
      <footer>${button("dismiss","取消","","取消","soft")}${button("webAccept","下载","","下载","primary")}</footer></section>`);
    shade.dataset.offer=key;shade.dataset.session=session.id;
    $(".primary",shade).focus();return;
  }
  const id=session.id+"-"+key,job=webTransfers.get(id);
  if(action==="downloadFailed"){
    webTransfers.delete(id);toast("网页文件读取失败，请检查网络和文件大小。");return;
  }
  if(!job)return;
  if(action==="chunk"){
    job.parts.push(Uint8Array.from(atob(payload),ch=>ch.charCodeAt(0)));return;
  }
  if(action==="downloaded"){
    webTransfers.delete(id);
    storeWebFile(job,key==="print").catch(transferError);
  }
}
async function storeWebFile(download,printing){
  const {name,session,parts}=download;
  while(transferJob)await transferJob.done;
  if(training||data!==session.owner||!webPages.has(session.id))return;
  const job=beginTransfer(printing?"正在生成 PDF":"正在保存下载项目"),blobs=new Map();
  try{
    const file=await importRecord({file:new File(parts,name)},blobs);
    if(job.owner!==data||job.canceled)return;
    file.parent="downloads";
    const id=uid();
    if(await saveImportedBatch(job,"downloads",null,new Map([[id,file]]),blobs,printing)){
      if(job.owner===data)trackDownload(session.w,id);
    }
  }finally{finishTransfer(job);}
}
function trackDownload(w,id){
  const store=w?.state.privateWindow?w.state:data;
  store.safariDownloads=[id,...(store.safariDownloads||[]).filter(key=>key!==id&&data.files[key])].slice(0,60);
  save();
  for(const win of wins.values()){
    if(win.app!=="safari")continue;
    const button=$("[data-do=browserDownloads]",win.el);
    if(button)button.hidden=!downloadHistory(win.state).length;
  }
}
function downloadHistory(s){
  return (s.privateWindow?s:data).safariDownloads||[];
}
function browserDownloads(w,anchor){
  const list=downloadHistory(w.state);
  const rows=list.map(id=>{
    const f=data.files[id];
    const exists=f&&!trashed(id);
    const title=f?.name||"已移除的文件";
    return `<div class="web-download-row">
      <button title="连按两次打开" data-do="openDownload:${id}" ${exists?"":"disabled"}>${f?fileArt(id,f,38):icon("file",30)}
        <span>${esc(title)}<small>${exists?esc(fileSize(f)):"文件已移除"}</small></span></button>
      ${exists?button("revealDownload:"+id,"在访达中显示","search"):""}
      ${button("forgetDownload:"+id,"从列表移除","x")}</div>`;
  }).join("");
  const html=`<header><b>下载</b>${button("clearDownloads","清除记录，保留文件","","清除","soft")}</header>${rows||"<p>暂无下载项目</p>"}`;
  const target=anchor?.isConnected?anchor:$("[data-do=sreload]",w.el);
  if(target)menuFor(target,html,"browser-downloads",true);
  signal("browserDownloads");
}
function downloadCommand(action,arg,w,el){
  if(action==="webAccept"){endBrowserOffer(true);closeModal();return true;}
  if(w?.app!=="safari")return false;
  const s=w.state;
  switch(action){
    case "browserDownloads":browserDownloads(w,el);break;
    case "revealDownload":reveal(arg);break;
    case "openDownload":if(data.files[arg])openItem(arg,null);break;
    case "clearDownloads":case "forgetDownload":{
      const store=s.privateWindow?s:data;
      store.safariDownloads=action==="clearDownloads"?[]:downloadHistory(s).filter(id=>id!==arg);
      save();
      for(const win of wins.values())if(win.app==="safari"){
        const button=$("[data-do=browserDownloads]",win.el);
        if(button)button.hidden=!downloadHistory(win.state).length;
      }
      if(store.safariDownloads.length)browserDownloads(w,$("[data-do=browserDownloads]",w.el));
      signal("browserDownloadsCleared",action);break;
    }
    default:return false;
  }
  return true;
}

