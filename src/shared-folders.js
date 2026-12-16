"use strict";

// This is an in-memory practice computer. Opening it only mounts the training files.
const studioServer="smb://studio.local";
const studioVolume=studioServer+"/Shared";
function onShare(id){
  return id==="workshare"||!!(data.shareReady&&id&&parents(id).includes("workshare"));
}
function disconnectedFile(id){
  return !data.shareMounted&&onShare(id);
}
function practiceAddress(value){
  const address=value.trim().replace(/\/+$/,"").toLowerCase();
  if(address==="studio.local"||address===studioServer)return studioServer;
  return address===studioVolume.toLowerCase()?studioVolume:"";
}
function connectSheet(w,initial){
  const favorites=data.serverFavorites||[];
  const rows=favorites.map(address=>`<button type="button" class="side" data-address="${esc(address)}">${icon("monitor",16)}${esc(address)}</button>`).join("");
  const recent=(data.recentServers||[]).map((address,i)=>`<button type="button" class="side" data-previous="${i}">${esc(address)}</button>`).join("");
  overlay("connect-server",`<form class="sheet glass" role="dialog">
    <h3>连接服务器</h3>
    <label for="server-address">服务器地址</label>
    <div class="server-address">
      <input id="server-address" autocomplete="off" spellcheck="false" maxlength="145" aria-label="服务器地址" placeholder="${studioServer}" value="${esc(initial??data.recentServers?.[0]??"")}">
      <button type="button" class="tool" data-server-recent aria-label="最近使用的服务器" ${recent?"":"disabled"}>${icon("chevron-down",15)}</button>
      <button type="button" class="tool" data-server-add aria-label="添加到个人收藏">${icon("plus",17)}</button>
    </div>
    <section class="recent-servers" hidden>${recent}</section>
    <small>练习服务器　${studioServer}　·　本机模拟</small>
    <p role="alert" hidden></p><label>个人收藏服务器</label>
    <div class="server-list">${rows}</div>
    <footer><button type="button" class="soft" data-do="browseNetwork">浏览</button>
      <button type="button" data-server-remove class="tool" aria-label="移除所选收藏" disabled>${icon("minus",16)}</button>
      <span class="grow"></span><button type="button" data-do="dismiss">取消</button>
      <button type="submit" class="primary">连接</button></footer>
    </form>`);
  const form=$("form",shade),input=$("input",form),error=$("[role=alert]",form),recentList=$(".recent-servers",form);
  function check(){
    const address=practiceAddress(input.value);
    error.textContent="请使用练习地址 "+studioServer+"，也可点「浏览」查找工作室。";
    error.hidden=!!address;
    return address;
  }
  function picked(){
    error.hidden=true;
    for(const row of $$("[data-address]",form))row.classList.toggle("selected",practiceAddress(input.value)===row.dataset.address);
    $("[data-server-remove]",form).disabled=!favorites.includes(practiceAddress(input.value));
  }
  form.onsubmit=event=>{
    event.preventDefault();event.stopPropagation();
    const address=check();
    if(!address)return;
    if(!practiceOnline()){
      error.hidden=false;error.textContent="练习网络已关闭。请先打开无线局域网。";return;
    }
    guestSheet(w,address);
  };
  input.oninput=picked;
  $("[data-server-recent]",form).onclick=()=>recentList.hidden=!recentList.hidden;
  $("[data-server-add]",form).onclick=()=>{
    const address=check();
    if(!address)return;
    data.serverFavorites=[...new Set([...favorites,address])];
    save();connectSheet(w,address);signal("serverFavorite",address);
  };
  $("[data-server-remove]",form).onclick=()=>{
    data.serverFavorites=favorites.filter(f=>f!==practiceAddress(input.value));
    save();connectSheet(w,"");
  };
  for(const option of $$("[data-address],[data-previous]",form)){
    option.onclick=event=>{
      input.value=option.dataset.address||data.recentServers[option.dataset.previous];recentList.hidden=true;
      picked();input.focus();if(event.detail===2)form.requestSubmit();
    };
  }
  picked();input.select();signal("connectPanel");
}
function guestSheet(w,address){
  if(!practiceOnline())return toast("请先打开练习网络。");
  overlay("server-guest",`<form class="glass sheet" role="dialog" data-address="${esc(address)}">
    <div class="computer-screen">${icon("monitor",46)}</div>
    <h3>连接到「工作室」</h3><p>练习服务器允许客人访问共享文件夹。</p>
    <label><input type="radio" name="identity" checked> 客人</label>
    <footer><button type="button" data-do="dismiss">取消</button><button class="primary">连接</button></footer>
    </form>`);
  $("form",shade).onsubmit=event=>{
    event.preventDefault();event.stopPropagation();
    if(address===studioVolume)connectShare(w,address);
    else volumeSheet(w);
  };
  $(".primary",shade).focus();signal("serverGuest");
}
function volumeSheet(w){
  overlay("server-volume",`<form class="sheet glass"><h3>选择要装载的宗卷</h3>
    <p>工作室　·　studio.local</p>
    <button type="button" class="side selected" aria-pressed="true">${icon("folder",18)}共享资料　Shared</button>
    <footer><button type="button" data-do="dismiss">取消</button><button class="primary">好</button></footer></form>`);
  $("form",shade).onsubmit=event=>{event.preventDefault();event.stopPropagation();connectShare(w,studioServer);};
  $(".primary",shade).focus();signal("chooseVolume");
}
function connectShare(w,address){
  if(!practiceOnline())return;
  closeModal();
  if(!data.shareReady){
    const date=Date.now();
    const shared={
      studioPlan:{name:"拍摄安排.txt",kind:"text",parent:"workshare",text:"清晨拍摄安排\n早上五点半在木栈桥集合，先拍日出，再沿湖取景。",date,added:date},
      studioImage:{name:"取景参考.jpg",kind:"image",src:"mount",parent:"workshare",date,added:date}
    };
    // Mounting the example volume is independent of previous local undo operations.
    for(const files of [data.files,...undoFiles,...redoFiles])Object.assign(files,structuredClone(shared));
    data.shareReady=true;
  }
  data.shareMounted=true;
  data.recentServers=[address,...(data.recentServers||[]).filter(id=>id!==address)].slice(0,8);
  syncFiles();go(w,"workshare");save();signal("mountedShare");
}
function disconnectShare(){
  if(!data.shareMounted)return;
  for(const w of [...wins.values()]){
    if(w.app==="finder"){
      for(const tab of w.state.tabs){
        if(!onShare(tab.path[tab.index]))continue;
        tab.path=["network"];tab.index=0;tab.selected=[];tab.scroll=0;tab.history={};
        clearFileSearch(tab);
      }
    }else if(w.state.file&&onShare(w.state.file))closeWin(w);
    if(w.app==="terminal"){
      for(const session of w.state.sessions)if(onShare(session.cwd))session.cwd="home";
      draw(w);
    }
  }
  if(clip?.some(onShare))clip=null;
  data.shareMounted=false;
  syncFiles();toast("已断开与工作室的连接。");signal("unmountedShare");
}
function shareLocation(){
  if(!data.shareMounted)return "";
  return `<div class="volume-row">
    ${button("go:workshare","共享资料","monitor","共享资料","side")}
    ${button("ejectShare","断开工作室连接","chevron-up")}</div>`;
}
function networkHeader(dir){
  if(dir==="network")return `<div class="server-banner">${icon("globe",17)}<span>${practiceOnline()?"练习网络":data.prefs.wifi?"未连接":"练习网络已关闭"}</span>
    <span class="grow"></span>${practiceOnline()?button("connectServer","连接服务器","","连接服务器…","soft"):data.prefs.wifi?button("wifi","选择网络","","选择网络…","soft"):button("toggle:wifi","打开无线局域网","","打开无线局域网","soft")}</div>`;
  if(dir!=="studio"&&dir!=="workshare")return "";
  return `<div class="server-banner">${icon("monitor",18)}<span>工作室 · ${data.shareMounted?"已连接为客人":"未连接"}</span><span class="grow"></span>
    ${data.shareMounted?button("ejectShare","断开连接","","断开连接","soft"):button("guestShare","连接身份","","连接身份…","soft")}</div>`;
}
function sharedFolderAction(action,w){
  const finder=w?.app==="finder"?w:null;
  switch(action){
    case "connectServer":connectSheet(finder);break;
    case "browseNetwork":closeModal();go(finder,"network");break;
    case "guestShare":guestSheet(finder,studioServer);break;
    case "ejectShare":disconnectShare();break;
    default:return false;
  }
  return true;
}
function copyOnDrop(ids,dir,event){
  if(dir==="trash")return false;
  if(event.altKey)return true;
  return !event.ctrlKey&&!event.metaKey&&ids.some(id=>onShare(id)!==onShare(dir));
}
