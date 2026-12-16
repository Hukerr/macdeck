"use strict";
const walls={tahoe:"湖光 · 动态",moon:"月光",wave:"晴空",mount:"碧湖",lake:"木屋",dusk:"薄暮",ocean:"深海",pink:"莓果"};
function wallpaper(name,fit=data.prefs.wallFit||"cover") {
  const solid={dusk:"linear-gradient(145deg,#1c1c44,#996ba8 56%,#ff9a68)",ocean:"linear-gradient(145deg,#026568,#019eac 38%,#043564)",pink:"linear-gradient(145deg,#ffadaa,#df4674 55%,#45145a)"};
  if(name==="tahoe"&&document.body.classList.contains("dark"))name="moon";
  const image=wallpaperImage(name);
  const source=image?imageUrl(image):"assets/"+(Object.hasOwn(walls,name)?name:"tahoe")+".webp";
  const sizing=fit==="native"?"auto":fit==="stretch"?"100% 100%":fit;
  return solid[name]||`#151924 url("${source}") center/${sizing} no-repeat`;
}
const settingsPages={
  wifi:["无线局域网","wifi","#168bf6"],bluetooth:["蓝牙","bluetooth","#168bf6"],live:["实时联网与硬件","globe","#0c8ce9"],siri:["Apple 智能与 Siri","audio-lines","#9b59ff"],
  general:["通用","settings-2","#838690"],appearance:["外观","contrast","#545963"],
  access:["辅助功能","accessibility","#3679ef"],control:["菜单栏","sliders-horizontal","#84878c"],
  dock:["桌面与程序坞","dock","#5678ae"],display:["显示器","monitor","#2589ec"],wall:["墙纸","image","#31a5cf"],
  notifications:["通知","inbox","#ed4257"],sound:["声音","volume-2","#fc5170"],focus:["专注模式","moon","#7967e7"],
  battery:["电池","battery-full","#45b453"],privacy:["隐私与安全性","lock-keyhole","#2380f5"],keyboard:["键盘","keyboard","#777e8a"],pad:["触控板","touchpad","#777e8a"],
  about:["关于本机","info","#828c9c"]
};
function switcher(key,label,description="") {
  return `<button class="setting-line" data-do="toggle:${key}" role="switch" aria-checked="${data.prefs[key]}">
   <span>${label}<small>${description}</small></span><i class="switch"></i></button>`;
}
function slider(key,label,min=0,max=100) {
  return `<label class="setting-line">${label}<input type="range" min="${min}" max="${max}" value="${data.prefs[key]}" data-input="${key}"></label>`;
}
function applySettings() {
  const p=data.prefs;
  document.body.classList.toggle("dark",p.theme==="dark"||(p.theme==="auto"&&matchMedia("(prefers-color-scheme:dark)").matches));
  document.body.classList.toggle("reduce",p.reduce);
  byId("wall").style.background=desktopBackground();
  applyDisplay();
  document.body.classList.toggle("auto",p.autoDock);
  document.body.classList.toggle("bar-fill",p.barFill);
  document.body.classList.toggle("opaque",!!p.opaque);
  applyAccent(p);
  document.body.classList.toggle("contrast",!!p.highContrast);
  document.body.dataset.tone=p.iconMode;
  document.body.dataset.dock=p.dockSide;
  document.body.classList.toggle("touch-controls",!!p.touchGestures);
  dock.classList.toggle("magnify",p.zoom);
  syncChrome();
  if(typeof syncHostBridge==="function")syncHostBridge();
}
function settingsView(w) {
  const page=w.state.page||"appearance",p=data.prefs;
  const side=settingsSidebar(page);
  let body="";
  switch(page){
    case "general":
      body=button("page:update","软件更新","cloud-download","软件更新","side")+button("page:backup","时间机器","history","时间机器","side")+button("page:continuity","隔空投送与接力","radio","隔空投送与接力","side")+button("page:about","关于本机","info","关于本机","side")+button("page:storage","储存空间","hard-drive","储存空间","side")+button("page:loginItems","登录项与扩展","power","登录项与扩展","side")+
        switcher("seconds","显示时间中的秒钟")+switcher("clock12","使用 12 小时制")+
        button("page:keyboard","键盘设置","keyboard","键盘与快捷键","side");
      break;
    case "update":body=softwareUpdateSettings();break;
    case "continuity":body=continuitySettings();break;
    case "backup":body=backupSettings();break;
    case "storage":body=storageProSettings();break;
    case "privacy":body=privacySettings(w);break;
    case "loginItems":body=loginItemsSettings();break;
    case "access":body=switcher("highContrast","增强对比度")+switcher("opaque","降低透明度")+switcher("reduce","减弱动态效果")+switcher("shakePointer","摇动鼠标指针以定位","快速左右摇动鼠标，暂时放大指针。");break;
    case "control":body=menuBarPreferences();break;
    case "notifications":body=notificationSettings(w);break;
    case "focus":body=focusSettings(w);break;
    case "battery":body=batterySettings();break;
    case "appearance":
      body=`<div class="choices">${["light","dark","auto"].map((k,i)=>`<button data-do="theme:${k}" class="${p.theme===k?"picked":""}"><i class="sample ${k}"></i>${["浅色","深色","自动"][i]}</button>`).join("")}</div>
        <div class="setting-line">图标与小组件<div class="segments">${[["default","默认"],["dark","深色"],["clear","透明"],["tint","色调"]].map(([k,n])=>button("tone:"+k,n,"",n,p.iconMode===k?"selected":"")).join("")}</div></div>`+appearanceChoices(p)+switcher("reduce","减弱动态效果");break;
    case "wall":body=wallPreferences();break;
    case "dock":
      body=slider("size","大小",37,68)+switcher("zoom","放大")+
        `<div class="setting-line">置于屏幕上的位置<div class="segments">${[["left","左边"],["bottom","底部"],["right","右边"]].map(([k,n])=>button("dockside:"+k,n,"",n,p.dockSide===k?"selected":"")).join("")}</div></div>`+
        switcher("autoDock","自动隐藏和显示程序坞")+switcher("mailBadges","在邮件图标上显示未读数量")+switcher("expose","点按墙纸以显示桌面")+
        switcher("stage","台前调度","拖移侧边的窗口缩略图可将应用编成一组。")+
        switcher("stageRecent","在台前调度中显示最近使用的 App")+
        `<label class="setting-line">显示应用程序窗口<select data-input="stageMode">${optionsMarkup([["all","一次全部"],["one","一次一个"]],p.stageSingle?"one":"all")}</select></label>`+
        switcher("askBeforeClosing","关闭文稿时要求存储更改","在文本编辑中，可以决定保留还是复原最近的修改。")+
        switcher("closeWindows","退出应用程序时关闭窗口")+
        switcher("reopenDesktop","再次打开练习室时恢复窗口","恢复自由桌面的布局、标签页和打开的文稿。无痕窗口会关闭。")+
        switcher("tileEdges","将窗口拖到屏幕边缘以平铺")+switcher("tileBar","将窗口拖到菜单栏以填充屏幕")+
        switcher("tileOption","按住 Option 键拖移窗口以平铺","这里按住 Alt 拖移窗口。")+
        switcher("margin","平铺窗口留出边距")+switcher("barFill","显示菜单栏背景")+
        dockSettings(p)+switcher("missionGroups","使窗口按应用程序成组","在调度中心将同一应用的窗口排在一起。")+
        switcher("dragMission","将窗口拖到屏幕顶部进入调度中心")+switcher("hideWidgets","隐藏桌面小组件")+switcher("hideStageWidgets","在台前调度中隐藏小组件")+
        `<label class="setting-line">使桌面小组件变暗<select data-input="widgetDim">${optionsMarkup([["auto","自动"],["always","始终"],["never","永不"]],p.widgetDim||"auto")}</select></label>`+
        button("widgets","编辑小组件","layout-grid","编辑小组件…","soft");break;
    case "display":body=displaySettings();break;
    case "sound":body=soundSettings(w);break;
    case "wifi":body=wifiSettings();break;
    case "bluetooth":body=bluetoothPanel();break;
    case "live":body=liveSettingsView();break;
    case "siri":body=typeof siriSettingsView==="function"?siriSettingsView():"";break;
    case "keyboard":body=button("keyboardShortcuts","键盘快捷键…","keyboard","键盘快捷键…","soft")+inputPreferences()+keyGuide()+button("learn:keys","快捷键速查","command","打开快捷键速查","soft");break;
    case "pad":
      body=switcher("tap","轻点来点按","在下方的触控板中试试单击。")+switcher("natural","自然滚动","切换方向后，试着在下方区域向上拖动。")+
        switcher("touchGestures","多点触摸手势","支持多点输入的屏幕可用三指轻扫切换空间，双指轻点显示菜单。")+
        `<div class="pad-lab"><div class="mini-files">${Object.entries(photoData).map(([src,name])=>`<div><img src="assets/${src}.webp" alt="">${name}</div>`).join("")}</div>
        <div class="pad-surface">${icon("touchpad",36)}<span>在这里上下拖动</span></div></div>`+button("learn:gestures","手势指南","hand","打开手势练习","soft");break;
    case "about":body=`<div class="about">${art("class",78)}<h2>MacDeck</h2><p>Windows 模拟桌面 · ${esc(appVersion)}<br>参考 macOS Tahoe 26 常用操作设计<br>练习文件和课程记录保存在本机。<br>在线浏览使用 Microsoft Edge WebView2。</p><div class="about-actions">${button("page:update","软件更新","cloud-download","软件更新…","soft")}${button("credits","素材信息","info","素材与许可","soft")}</div></div>`;break;
  }
  return settingsLayout(w,page,side,body);
}
function chime() {
  const level=soundLevel()*data.prefs.alertLevel/100;
  if(!level){toast("当前已静音或音量为零。");return;}
  const ctx=new AudioContext(),pan=ctx.createStereoPanner();
  const osc=ctx.createOscillator(),gain=ctx.createGain();
  gain.gain.value=level*.002;
  pan.pan.value=data.prefs.balance/100;
  osc.frequency.value=({bell:660,glass:986,drop:520})[data.prefs.alertSound]||660;
  if(data.prefs.alertSound==="drop")osc.frequency.exponentialRampToValueAtTime(260,ctx.currentTime+.21);
  osc.connect(gain).connect(pan).connect(ctx.destination);
  gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.52);
  osc.start();osc.stop(ctx.currentTime+.55);
  osc.onended=()=>ctx.close();
  signal("soundTest",audioRoute("output"));
}
const pages={
  guide:{title:"新手指南",glyph:"book-open",color:"#2e78ed",hero:"peaks",sub:"第一次用 Mac，先记住这三件事",body:"① 菜单栏跟着当前使用的应用变化。试试在备忘录和访达之间切换。\n\n② 看文件，先点一下，再按空格。想改名才按回车。\n\n③ 最常用的修饰键是 ⌘ Command。在练习室里使用 Ctrl，真机上它就在空格键两侧。"},
  trip:{title:"周末旅行",glyph:"backpack",color:"#18a781",hero:"mount",sub:"周六，去湖边坐一趟小船",body:"早上在码头会合，沿着湖边的林道走到小木屋。下午去乘船，别忘了回程前给相机留点电。\n\n点下方按钮，出行清单会出现在访达的「下载」里。"},
  photo:{title:"摄影手记",glyph:"camera",color:"#9160d6",hero:"lake",sub:"湖面是今天的第二片天空",body:"起得足够早，就能拍到倒影。想把这张照片带走吗？把它下载到模拟桌面，再用空格键快速查看。"},
  keys:{title:"键盘小抄",glyph:"keyboard",color:"#ff8332",hero:"desert",sub:"一只手就能按下的快捷键",body:"⌘T 打开新标签页，⌘L 选中地址栏，⌘D 添加书签，⌘W 关闭当前标签页。\n\n想回到上个网页，试试 ⌘[。误关闭标签页，按 ⇧⌘T 恢复。"}
};
function safariTab(url="home") {return {history:[url],index:0};}
function safariPage(s){const t=s.browser[s.slot];return t.history[t.index];}
function browse(w,url) {
  const s=w.state,t=s.browser[s.slot];
  const addr=siteId(url);
  const current=webTabs.get(t);
  if(current&&webUrl(addr)&&webUrl(tabSite(t))){
    t.history=t.history.slice(0,t.index+1);
    t.history[t.index]=addr;
    delete t.caption;
    current.error="";current.pendingAddress="";
    s.overview=false;draw(w);signal("browse",addr);return;
  }
  if(current&&!webUrl(addr))dropWeb(current);
  t.history=t.history.slice(0,t.index+1);
  t.history.push(addr);t.index++;
  t.reader=false;
  if(t.offsets)delete t.offsets[t.index];
  s.overview=false;
  if(!webUrl(addr))visitPage(addr,s.privateWindow);
  draw(w);signal("browse",addr);
}
function safariOverview(s){
  return `<div class="overview">${s.browser.map((tab,i)=>{
    const page=siteDetails(tabSite(tab),tab);
    const src=webSnapshots.get(tab)||"assets/"+(page?.hero||"tahoe")+".webp";
    return `<button data-do="stab:${i}"><img src="${esc(src)}" alt=""><b>${esc(tabCaption(tab))}</b></button>`;
  }).join("")}</div>`;
}
function safariView(w) {
  const s=w.state;
  if(!s.browser)Object.assign(s,{browser:[safariTab()],slot:0,closed:[]});
  restoreSafariTabs(w);
  const current=safariPage(s), site=Object.hasOwn(pages,current)?pages[current]:null,home=current==="home";
  const tab=s.browser[s.slot];
  const article=readerSource(tab);
  const reader=article&&(tab.reader||!practiceOnline()&&data.savedArticles?.[current]);
  const online=webUrl(current);
  const localDev=current?.startsWith("local~")?current:"";
  const localAddr=localDev?(typeof devLocalDisplayUrl==="function"?devLocalDisplayUrl(localDev):"http://localhost:"+localDev.slice(6)):"";
  const address=`<div class="address-wrap ${s.privateWindow?"private-address":""}">
    ${site||online?button("reader",reader?"退出阅读器":"显示阅读器　⇧⌘R","book-open","",reader?"tool picked":"tool"):icon(localDev?"code":online?"lock":"search",14)}
    ${reader?button("readerOptions","阅读器外观","","Aa","tool reader-aa"):""}
    <input class="address" autocomplete="off" spellcheck="false" data-input="address" placeholder="搜索或输入网站名称" aria-label="智能搜索栏" value="${home?"":esc(site?current+".mac":localDev?localAddr:online||current)}">
    ${button("sreload","重新载入","rotate-cw")}</div>`;
  const controls=`<div class="chrome-group">
    <button class="tool" data-do="browserDownloads" aria-label="下载项" title="显示下载项  ⌥⌘L" ${downloadHistory(s).length?"":"hidden"}>${icon("circle-arrow-down")}</button>
    ${button("bookmark","添加书签  ⌘D",data.bookmarks.includes(current)?"bookmark-check":"bookmark")}
    ${button("sShare","共享","share")}${button("snew","新建标签页  ⌘T","plus")}${button("overview","标签页概览","copy")}</div>`;
  const tabs=safariTabsMarkup(s);
  let body;
  if(s.overview)body=safariOverview(s);
  else if(reader)body=readerMarkup(article);
  else if(localDev)body=typeof devRenderLocalhost==="function"?devRenderLocalhost(localDev,w):blank("code","本地开发预览","无法渲染 "+localAddr);
  else if(!practiceOnline())body=blank("wifi-off",data.prefs.wifi?"尚未连接到网络":"练习网络已关闭","在菜单栏的无线局域网菜单中选择一个网络，再试一次。");
  else if(online)body=webArticle(tab);
  else if(site)body=`<article class="website"><img src="assets/${site.hero}.webp" alt=""><h2>${site.sub}</h2><p>${site.body}</p>
    ${current==="photo"||current==="trip"?button("download:"+current,"下载","download",current==="trip"?"下载出行清单":"下载照片","primary"):""}</article>`;
  else body=safariStart(s,home,current);
  if(s.webApp){
    let label=data.webApps?.[s.webApp]?.title||site?.title||"网页";
    if(online)label+=" · "+new URL(online).hostname;
    return titlebar(label,button("browserOpen","在 Safari 中打开","compass","在 Safari 中打开"))+safariFindBar()+`<div class="scroll web-scroll">${body}</div>`;
  }
  const arrows=button("bookmarks","显示边栏","panel-left")+`<div class="chrome-group">${button("sprev","后退","chevron-left")}${button("snext","前进","chevron-right")}</div>`;
  return `<header class="titlebar">${traffic()}${arrows}${address}${controls}</header>${tabs}${safariFindBar()}<div class="browser-body">${safariSidebar(s)}<div class="scroll">${body}</div></div>`;
}
function saveDownload(kind,w) {
  const image=kind==="photo";
  const id=addFile("downloads",image?"湖畔照片.jpg":"出行清单.txt",image?"image":"text",image?{src:"lake"}:{text:"出行清单\n相机、雨伞、充电器、野餐垫、水壶。"});
  data.files[id].downloadedFrom=kind;
  trackDownload(w,id);
  toast("已存入「下载」文件夹");
  signal("download",kind,id);
}
function selectAddress(w){
  if(w.state.webApp)w=normalBrowser(w.state.webApp);
  const field=$(".address",w.el);field.focus();field.select();signal("address");
}
function closeTab(w,index) {
  const s=w.state;
  if(w.app==="safari"&&closePinnedOrGrouped(w,index))return;
  if(w.app==="terminal"&&s.sessions.length>1){
    const dropped=s.sessions[s.current];
    if(dropped&&typeof agentDetachTui==="function"){
      for(const p of dropped.panes||[dropped])agentDetachTui(p?.tui);
    }
    s.sessions.splice(s.current,1);s.current=Math.min(s.current,s.sessions.length-1);draw(w);
    if(typeof notifyActivityPro==="function")notifyActivityPro();
  }else if(w.app==="finder"&&s.tabs.length>1) {
    s.tabs.splice(s.tab,1);s.tab=Math.min(s.tabs.length-1,s.tab);restorePosition(w);
  }else if(w.app==="safari"&&s.browser.length>1){
    const i=index==null?s.slot:Number(index);
    s.closed.push(...s.browser.splice(i,1));
    s.slot=Math.min(s.browser.length-1,s.slot-(i<s.slot?1:0));
    draw(w);signal("tabclose");
  }else closeWin(w);
}
function newNote(w){
  const id=uid();
  const folder=w.state.folder;
  data.notes.unshift({id,body:"",time:Date.now(),folder:folder&&folder!=="all"?folder:"default"});
  Object.assign(w.state,{note:id,recentlyDeleted:false,tagged:false,noteTags:[],noteQuery:"",noteBack:[],noteForward:[]});
  save();draw(w);$(".editor",w.el).focus();
  signal("newnote",id);
}
function calcKey(w,k) {
  if(typeof calculatorProCommand==="function"){calculatorProCommand("calc",k,w);return;}
  const s=w.state;
  if(k==="AC"||s.value==="错误")Object.assign(s,{value:"0",op:"",prev:0,next:false});
  else if(k==="±"||k==="%")s.value=String(Number(s.value)*(k==="±"?-1:.01));
  else if(k==="Backspace")s.value=s.value.slice(0,-1)||"0";
  else if(/[0-9.]/.test(k)){
    if(s.next){s.value="0";s.next=false;}
    if(k==="."&&s.value.includes("."))return;
    if(s.value.length<13)s.value=(s.value==="0"&&k!=="."?"":s.value)+k;
  }else{
    const a=s.prev,b=Number(s.value);
    if(s.op&&!s.next){
      const v={"+":a+b,"-":a-b,"*":a*b,"/":a/b}[s.op];
      s.value=Number.isFinite(v)?String(Number(v.toPrecision(12))):"错误";
    }
    s.prev=Number(s.value);s.op=k==="="?"":k;s.next=true;
  }
  $("output",w.el).textContent=s.value;
  if(k==="=")signal("calculate",s.value);
}
function appView(w) {
  const s=w.state;
  switch(w.app) {
    case "notes":return notesView(w);
    case "calendar":return calendarView(w);
    case "clock":return clockView(w);
    case "photos":case "preview":return pdfRecord(w)?pdfView(w,pdfRecord(w)):gallery(w);
    case "safari":return safariView(w);
    case "text":return textView(w);
    case "calculator":return calculatorProView(w);
    case "reminders":return reminderView(w);
    case "mail":return mailView(w);
    case "messages":return `<div class="split"><aside><div class="titlebar">${traffic()}</div>
      <label class="searchbox">${icon("search",14)}<input data-input="messages" placeholder="搜索" aria-label="搜索对话"></label>
      <div class="contact"><img src="assets/mount.webp" alt=""><span><b>小满</b><small>${esc(data.posts.at(-1)||"周末一起去湖边吧！")}</small></span></div></aside>
      <section>${titlebar("小满",button("contact","对话详情","info"))}`+
      `<div class="conversation scroll"><p>周末一起去湖边吧！出行清单我放在邮件里了。</p>${data.posts.map((msg,i)=>`<p class="${i%2?"":"mine"}">${esc(msg)}</p>`).join("")}</div>
      <input data-input="chat" class="messagebox" placeholder="输入练习信息，回车发送" aria-label="信息"></section></div>`;
  }
}
let sizeDragRaf=0;
function updatePrefs(key,value){
  const p=data.prefs;
  const prevVolGlyph=key==="volume"?volumeGlyph():"";
  if(key==="focus")resetFocusTimer(value);
  p[key]=value;
  if(key==="volume")p.muted=false;
  if(key==="focus")releaseHiddenBanner();
  if(key==="wifi"&&value)reconnectWifi();
  if(key==="bluetooth"){
    if(value){
      const pair=practiceDevices().pods;
      if(pair?.connected&&pair.mode!=="last")selectAudioDevice("output","pods");
    }else{
      restoreAudioRoutes();
      if(activeNetwork()===hotspotNetwork)updatePrefs("networkName","");
    }
  }
  const networkChanged=key==="wifi"||key==="networkName";
  if(networkChanged&&!practiceOnline()&&data.shareMounted)disconnectShare();
  if(key==="closeWindows"&&value)delete data.closedApps;
  if(key==="reopenDesktop"&&!value)delete data.loginSession;
  if(["volume","balance","muted"].includes(key))updateSoundLevel();
  if(key==="micLevel")updateMicMeter();
  const sliding=["size","brightness","volume","balance","micLevel","alertLevel","warmth"].includes(key);
  if(sliding){
    if(key==="brightness"){
      const dim=p.lowPower==="always"||p.lowPower==="battery"&&p.unplugged;
      byId("dim").style.opacity=Math.min(.76,(100-p.brightness)/130+(dim?.1:0));
      const bVal=String(p.brightness);
      for(const item of $$("[data-input=brightness]"))if(item.value!==bVal)item.value=bVal;
    }else if(key==="warmth"){
      paintWarmth(p.night,p.warmth);
    }else if(key==="volume"){
      const nextVolGlyph=volumeGlyph();
      if(p.showSound&&nextVolGlyph!==prevVolGlyph){
        const barSound=$('[data-do="statusPane:sound"]',bar);
        if(barSound)barSound.innerHTML=icon(nextVolGlyph);
        else drawBar();
      }
    }else if(key==="size"){
      dock.style.setProperty("--dock-size",p.size+"px");
      if(!sizeDragRaf){
        sizeDragRaf=requestAnimationFrame(()=>{
          sizeDragRaf=0;
          arrange();
          drawDock();
        });
      }
    }
  }else applySettings();
  save();
  for(const w of wins.values()) {
    if(w.app==="settings"&&!sliding)redrawSettings(w);
    if(w.app==="safari"&&networkChanged)draw(w);
    if(w.app==="finder"&&networkChanged&&["network","studio"].includes(currentDir(w)))draw(w);
    if(["showExtensions","finderTabs","spring","folderTint","foldersFirst"].includes(key)){
      if(w.app==="finder")draw(w);
    }
    if(["wifi","bluetooth","handoff","discover"].includes(key)&&(w.app==="phone"||w.app==="finder"&&currentDir(w)==="airdrop"))draw(w);
  }
  if(key==="folderTint"){desktop.innerHTML=fileList(null);placeDesktopItems();}
  signal("pref",key);
}
function appAction(action,arg,w) {
  const s=w?.state;
  switch(action) {
    case "page":openSettingsPage(w,arg);return true;
    case "settingBack":case "settingForward":travelSettings(w,action==="settingBack");return true;
    case "toggle":
      if(arg==="sameWall")sharedWallpaper();
      else updatePrefs(arg,!data.prefs[arg]);
      return true;
    case "wall":applyWallpaper(arg);return true;
    case "theme":updatePrefs(action,arg);return true;
    case "chime":chime();return true;
    case "tick":
      if(s.started){s.elapsed+=Date.now()-s.started;s.started=0;}
      else s.started=Date.now();
      break;
    case "tickReset":s.elapsed=s.started=0;break;
    case "credits":
      fetch("license.txt").then(r=>r.text()).then(info=>overlay("quick",`<div class="quickbox glass"><header>${button("dismiss","关闭","x")}素材与许可</header><section><pre>${esc(info)}</pre></section></div>`));return true;
    case "note":showNote(w,arg);return true;
    case "checkNote":checklist(w);return true;
    case "pinNote":case "recoverNote":{
      const note=data.notes.find(n=>n.id===s.note);
      if(!note)return true;
      if(action==="pinNote"){
        note.pinned=!note.pinned;
        signal("notePin",note.pinned?"on":"off",note.id);
      }
      else {note.deleted=false;s.recentlyDeleted=false;}
      save();drawWidgets();break;
    }
    case "newnote":newNote(w);return true;
    case "deletenote":
      if(!s.note)return true;
      dialog("删除这条备忘录？","你可以在「最近删除」中恢复它。","删除",()=>{
        const note=data.notes.find(n=>n.id===s.note);
        if(note)note.deleted=true;
        draw(w);save();drawWidgets();
      },null,"notes");return true;
    case "save":saveText(w);return true;
    case "calc":calcKey(w,arg);return true;
    case "gallery":s.file=null;s.edit=null;break;
    case "image":s.file=arg;s.zoom=1;signal("image",arg);break;
    case "zoomout":case "zoomin":s.zoom=clamp((s.zoom||1)+(action==="zoomout"?-.2:.2),.4,4);break;
    case "rotate":{
      const f=data.files[s.file];
      if(!f||lockedPrompt(s.file))return true;
      checkpoint();
      f.turn=((f.turn||0)+270)%360;f.date=Date.now();
      syncFiles();signal("rotate");break;
    }
    case "liked":s.liked=!s.liked;break;
    case "fav":
      if(data.favorites.includes(s.file))data.favorites=data.favorites.filter(id=>id!==s.file);
      else data.favorites.push(s.file);
      signal("fav");save();break;
    case "previous":case "next":{
      const ids=entries().filter(([id,f])=>f.kind==="image"&&!trashed(id)&&(!s.liked||data.favorites.includes(id))).map(([id])=>id);
      if(!ids.length)return true;
      s.file=ids[(ids.indexOf(s.file)+(action==="next"?1:-1)+ids.length)%ids.length];
      s.zoom=1;s.edit=null;break;
    }
    case "visit":browse(w,arg);return true;
    case "sprev":case "snext":{
      const t=s.browser[s.slot];
      t.index=clamp(t.index+(action==="sprev"?-1:1),0,t.history.length-1);t.reader=false;break;
    }
    case "sreload":break;
    case "sclose":closeTab(w,arg);return true;
    case "stab":s.slot=Number(arg);s.overview=false;draw(w);signal("tabselect",s.slot);return true;
    case "overview":s.overview=!s.overview;signal("overview");break;
    case "spanel":s.panel=arg;signal("safariPanel",arg);break;
    case "sShare":
      menuFor($("[data-do=sShare]",w.el),[["bookmark","添加书签","⌘D"],["readlater","添加到阅读列表","⇧⌘D"],["shareNote","添加到备忘录"],["webApp","添加到程序坞…"]],"menu",true);
      return true;
    case "shareNote":case "readlater":{
      const page=safariPage(s);
      const details=siteDetails(page,s.browser[s.slot]);
      if(!details)return toast("先打开一个网页。");
      if(details.url)(data.webTitles??={})[page]=details.title;
      if(action==="readlater"){
        data.safariRead=data.safariRead?.filter(id=>id!==page);
        data.reading=[page,...(data.reading||[]).filter(id=>id!==page)];s.panel="reading";save();signal("readlater",page);
      }else{
        const id=uid();
        data.notes.unshift({id,body:details.title+"\n"+(details.url||(details.localDev?details.sub:page+".mac"))+"\n"+details.sub,time:Date.now()});
        save();launch("notes",{note:id});signal("share",page);
      }
      break;
    }
    case "forget":
      data[s.panel]=data[s.panel].filter(k=>k!==arg);
      if(s.panel==="reading"&&data.savedArticles)delete data.savedArticles[arg];
      if(s.panel==="bookmarks"){
        if(data.bookmarkLocations)delete data.bookmarkLocations[arg];
        if(data.bookmarkNames)delete data.bookmarkNames[arg];
      }
      save();break;
    case "snew":case "reopen":
      s.overview=false;
      s.browser.push((action==="reopen"&&s.closed.pop())||safariTab());s.slot=s.browser.length-1;
      draw(w);selectAddress(w);signal("newtab");return true;
    case "bookmark":{
      const page=safariPage(s);
      const details=siteDetails(page,s.browser[s.slot]);
      if(!details){toast("请先打开一个网页。");return true;}
      if(details.url)(data.webTitles??={})[page]=details.title;
      if(!data.bookmarks.includes(page))data.bookmarks.push(page);
      save();toast("已添加到书签");signal("bookmark",page);break;
    }
    case "bookmarks":s.panel=s.panel?"":"bookmarks";signal("safariSide",s.panel?"open":"closed");break;
    case "download":saveDownload(arg,w);return true;
    case "contact":dialog("小满","练习室中的模拟联系人。收发的信息会留在本地。","完成",null,null,"messages");return true;
    case "letter":s.mail=Number(arg);s.compose=false;data.mail[s.mail].read=true;drawDock();save();break;
    case "mailFolder":s.box=arg;s.compose=false;s.mail=undefined;break;
    case "starMail":case "trashMail":case "restoreMail":{
      const letter=data.mail[s.mail];
      if(!letter)return true;
      if(action==="starMail")letter.starred=!letter.starred;
      else letter.deleted=action==="trashMail";
      drawDock();save();break;
    }
    case "compose":case "reply":writeMail(w,action==="reply");return true;
    default:return false;
  }
  draw(w);return true;
}
document.addEventListener("submit",e=>{
  if(!e.target.matches(".compose"))return;
  e.preventDefault();
  const w=getWin(e.target),[to,title,body]=[...e.target.elements];
  if(![to,title,body].every(input=>input.value.trim()))return toast("请填写收件人、主题和正文。");
  const attachments=attachmentOwner(w)?.attachments;
  data.mail.unshift({from:"已发送给 "+to.value.trim(),title:title.value.trim(),body:body.value,sent:true,read:true,attachments});
  const {reply,draftId}=w.state;
  removeMailDraft(w.state);
  Object.assign(w.state,{mail:0,box:"sent"});save();draw(w);signal("send",reply,draftId);toast("已保存到模拟邮箱");
});
document.addEventListener("input",e=>{
  if(e.target.isContentEditable)return;
  const field=e.target,value=field.value,w=getWin(field),key=field.dataset.input;
  switch(key){
    case "stageMode":updatePrefs("stageSingle",value==="one");break;
    case "widgetDim":updatePrefs("widgetDim",value);break;
    case "volume":case "size":case "brightness":updatePrefs(key,Number(value));break;
    case "settingFilter":searchSettings(w,value);break;
    case "messages":
      for(const el of $$(".conversation p",w.el))el.hidden=!el.innerText.includes(value);
      break;
    case "mailFilter":
      for(const el of $$(".note",w.el)){
        const [action,id]=el.dataset.do.split(":");
        const letter=action==="letter"?data.mail[id]:data.mailDrafts?.find(d=>d.id===id);
        const names=letter?.attachments?.map(f=>f.name).join(" ")||"";
        el.hidden=!(el.textContent+" "+names).toLowerCase().includes(value.toLowerCase());
      }
      break;
    case "noteFilter":filterNotes(w,value);break;
    case "note":{
      if(e.isComposing)return;
      const n=data.notes.find(n=>n.id===w.state.note);
      n.body=value;n.time=Date.now();
      refreshNoteLabel(w,n);
      save();
      if(typeof updateNotesWidgetPreview==="function")updateNotesWidgetPreview();
      else if(data.widgets.includes("notes"))drawWidgets();
      if(value.trim())signal("write","notes",n.id);break;
    }
    case "text":
      if(e.isComposing||field.readOnly)return;
      beforeTextChange(w);
      w.state.body=value;
      const currentFile=data.files[w.state.file];
      if(currentFile){
        currentFile.text=value;
        currentFile.date=Date.now();
      }
      updateTextCount(w);
      save();
      if(value.trim())signal("write","text");break;
    case "files":
      if(currentDir(w)==="airdrop"){
        if(!value)return;
        go(w,"home");
        const next=$("[data-input=files]",w.el);
        next.value=value;next.focus();next.dispatchEvent(new Event("input",{bubbles:true}));
        return;
      }
      tabOf(w).query=value;
      updateSearchResults(w);
      break;
    case "spot":showResults(value);break;
    case "calcMath":case "calcConvCat":case "calcConvFrom":case "calcConvTo":
      calculatorProInput(field,value,w);break;
    case "liveSearchEngine":case "liveTempUnit":
      if(typeof liveSettingsInput==="function")liveSettingsInput(field,value,w);break;
    case "weatherCitySearch":
      if(typeof weatherInput==="function")weatherInput(field,value,w);break;
    case "waSearch":case "waCustomName":case "waCustomUrl":
      if(typeof webAppsInput==="function")webAppsInput(field,value,w);break;
    case "siriPrompt":case "siriBaseUrl":case "siriModel":case "siriApiKey":case "wtSource":
      if(typeof siriInput==="function")siriInput(field,value,w);break;
    case "mapsSearch":case "mapsFrom":case "mapsTo":
      if(typeof mapsInput==="function")mapsInput(field,value,w);break;
    case "radioSearch":
      if(typeof radioInput==="function")radioInput(field,value,w);break;
    case "newsFilter":case "newsSubName":case "newsSubUrl":case "newsSubCat":
      if(typeof newsInput==="function")newsInput(field,value,w);break;
  }
});
function enterField(input,w) {
  const value=input.value.trim();
  if(!value)return;
  switch(input.dataset.input){
    case "task":
      addQuickReminder(w,value);break;
    case "chat":
      data.posts.push(value,["收到！周六码头见。","好呀，我记下了。","那我带上相机！"][Math.floor(data.posts.length/2)%3]);
      draw(w);save();$(".messagebox",w.el).focus();$(".conversation",w.el).scrollTop=100000;signal("message");break;
    case "address":browse(w,value);break;
    case "files":{
      const id=contents(w)[0]?.[0];
      if(id)openItem(id,w);break;
    }
  }
}


let clockTimer=0,clockTimerMs=0;
const clockObservers=new WeakMap();
function visibleClockWins(){
  const list=[];
  for(const w of wins.values())if(w.app==="clock"&&visible(w)&&w.el?.isConnected)list.push(w);
  return list;
}
function tickClockWindows(){
  if(document.hidden){syncClockTimer();return;}
  const list=visibleClockWins();
  if(!list.length){syncClockTimer();return;}
  const now=Date.now(),timeStr=new Date(now).toTimeString().slice(0,8);
  let anyRunning=false;
  for(const w of list){
    const s=w.state;
    const h1=$("h1",w.el);
    if(h1&&h1.textContent!==timeStr)h1.textContent=timeStr;
    if(s.started){
      anyRunning=true;
      const out=$("output",w.el);
      const txt=((s.elapsed+now-s.started)/1000).toFixed(1)+" 秒";
      if(out&&out.textContent!==txt)out.textContent=txt;
    }
  }
  const wantMs=anyRunning?100:1000;
  if(clockTimerMs!==wantMs)syncClockTimer();
}
function syncClockTimer(){
  if(document.hidden){
    if(clockTimer){clearInterval(clockTimer);clockTimer=0;clockTimerMs=0;}
    return;
  }
  const list=visibleClockWins();
  if(!list.length){
    if(clockTimer){clearInterval(clockTimer);clockTimer=0;clockTimerMs=0;}
    return;
  }
  const wantMs=list.some(w=>w.state.started)?100:1000;
  if(clockTimer&&clockTimerMs===wantMs)return;
  if(clockTimer)clearInterval(clockTimer);
  clockTimerMs=wantMs;
  clockTimer=setInterval(tickClockWindows,wantMs);
}
function watchClockWindow(w){
  if(!w?.el||clockObservers.has(w)||typeof MutationObserver!=="function")return;
  const obs=new MutationObserver(()=>{
    if(!w.el.isConnected){obs.disconnect();clockObservers.delete(w);}
    syncClockTimer();
    if(visible(w)&&!document.hidden)tickClockWindows();
  });
  obs.observe(w.el,{attributes:true,attributeFilter:["hidden"]});
  clockObservers.set(w,obs);
}
document.addEventListener("visibilitychange",()=>{
  syncClockTimer();
  if(!document.hidden&&visibleClockWins().length)tickClockWindows();
});
document.addEventListener("change",e=>{
  if(e.target?.dataset?.input==="size"){
    if(sizeDragRaf){cancelAnimationFrame(sizeDragRaf);sizeDragRaf=0;}
    arrange();
    drawDock();
  }
});
function clockView(w) {
  const s=w.state;
  s.elapsed??=0;
  watchClockWindow(w);
  syncClockTimer();
  return titlebar("随行时钟")+`<div class="watch"><small>现在</small><h1>${new Date().toTimeString().slice(0,8)}</h1>
    <output>${((s.elapsed+(s.started?Date.now()-s.started:0))/1000).toFixed(1)} 秒</output>
    <div>${button("tickReset","复位","","复位","soft")} ${button("tick","秒表","",s.started?"停止":"开始计时","primary")}</div></div>`;
}


function mailView(w){
  const s=w.state;
  const folders={inbox:["收件箱","inbox"],drafts:["草稿箱","square-pen"],flagged:["已标旗","flag"],sent:["已发送","send"],deleted:["废纸篓","trash-2"]};
  const box=s.box||"inbox";
  const rows=data.mail.map((m,i)=>({m,i})).filter(({m})=>{
    if(box==="drafts")return false;
    if(box==="deleted")return m.deleted;
    if(m.deleted)return false;
    if(box==="flagged")return m.starred;
    const sent=m.sent||m.from.startsWith("已发送给 ");
    return box==="sent"?sent:!sent;
  });
  if(!rows.some(row=>row.i===s.mail))s.mail=rows[0]?.i;
  const letter=data.mail[s.mail];
  const mailbox=Object.entries(folders).map(([id,[name,glyph]])=>button("mailFolder:"+id,name,glyph,name,"side "+(id===box?"current":""))).join("");
  const list=box==="drafts"?draftList(s):rows.map(({m,i})=>`<button data-do="letter:${i}" class="note ${s.mail===i&&!s.compose?"current":""}">
   <b>${m.read?"":'<i class="unread"></i>'}${esc(m.from)}${m.attachment||m.attachments?.length?icon("paperclip",13):""}${m.starred?icon("flag",13):""}</b><strong>${esc(m.title)}</strong>
   <small>${esc(m.body)}</small></button>`).join("");
  const compose=mailComposer(s,letter);
  const content=letter?`<article class="pad scroll"><section class="sender"><i>${esc(letter.from.slice(0,1))}</i>
    <div><b>${esc(letter.from)}</b><small>${letter.sent?"已发送":"收件人　练习账户"}</small></div></section>
    <h2>${esc(letter.title)}</h2><p>${esc(letter.body)}</p>
    ${attachmentChips(letter,false)}${letter.attachment?button("download:trip","存储附件","paperclip","出行清单.txt","soft"):""}</article>`:
    blank("mail-open",box==="drafts"&&list?"选择一封草稿继续编辑":"没有邮件");
  const actions=letter&&!s.compose?`<div class="chrome-group">${letter.deleted?button("restoreMail","恢复邮件","archive-restore"):button("trashMail","移到废纸篓","trash-2")}
    ${letter.sent?"":button("markRead",letter.read?"标为未读":"标为已读",letter.read?"mail":"mail-open")}
    ${button("starMail","切换旗标","flag","",letter.starred?"tool flagged":"tool")}
    ${button("reply","回复","reply")}</div>`:"";
  return `<div class="split"><aside><div class="titlebar">${traffic()}</div><small>个人收藏</small>${mailbox}</aside>
    <section>${titlebar(s.compose?"新邮件":folders[box][0],actions+(s.compose?button("attachFile","附加文件  ⇧⌘A","paperclip"):"")+button("compose","写邮件","square-pen"))}
    <div class="mailbox"><div class="letter-list"><label class="searchbox">${icon("search",14)}
    <input data-input="mailFilter" placeholder="搜索" aria-label="搜索邮件"></label>${list}</div>
    ${s.compose?compose:content}</div></section></div>`;
}


function prepareSettings(w){
  prepareSettingsNavigation(w);
  const pad=$(".pad-surface",w.el);
  if(!pad)return;
  const list=$(".mini-files",w.el);
  list.scrollTop=55;
  pad.addEventListener("pointerdown",e=>{
    e.preventDefault();
    const top=list.scrollTop;
    let moved=false;
    pad.classList.add("pressed");
    drag(e,(dx,dy)=>{
      if(Math.abs(dy)<4&&!moved)return;
      moved=true;
      list.scrollTop=top+(data.prefs.natural?-dy:dy);
      $("span",pad).textContent=dy<0?"手指向上":"手指向下";
    },()=>{
      pad.classList.remove("pressed");
      if(moved){signal("padScroll",list.scrollTop);return;}
      if(!data.prefs.tap){
        $("span",pad).textContent="请先开启轻点来点按";
        return;
      }
      const i=Math.floor((list.scrollTop+list.clientHeight/2)/43);
      [...list.children].forEach((el,j)=>el.classList.toggle("current",i===j));
      $("span",pad).textContent="已选中中间的项目";
    });
  });
}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{
  if(data.prefs.theme==="auto")applySettings();
});

