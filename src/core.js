"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const byId = id => document.getElementById(id);
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const clamp = (x, min, max) => Math.max(min, Math.min(x, max));
const uid = () => "x" + crypto.randomUUID().replaceAll("-", "");
const today = (d = new Date()) => [d.getFullYear(), d.getMonth()+1, d.getDate()].map(n => String(n).padStart(2,"0")).join("-");
const dayNames = "日一二三四五六";
function icon(name, size = 18) {
  return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${name}"/></svg>`;
}
function art(name, size = 48, tone="default") {
  const d = new Date();
  const date = name === "calendar" ? `<b>周${dayNames[d.getDay()]}</b><i>${d.getDate()}</i>` : "";
  const file=tone!=="default"&&appInfo[name]&&!["shot","phone","terminal","activity","time","music","contacts","shortcuts"].includes(name)?name+(tone==="dark"?"-dark.webp":"-glass.webp"):name+".png";
  return `<span class="art" style="--size:${size}px"><img draggable="false" alt="" src="assets/${file}">${date}</span>`;
}
function button(action, label, glyph="", text="", cls="tool") {
  return `<button class="${cls}" data-do="${esc(action)}" title="${esc(label)}" aria-label="${esc(label)}">${glyph ? icon(glyph) : ""}${text}</button>`;
}
function blank(glyph,title,sub="") {
  return `<div class="blank">${icon(glyph,46)}<b>${esc(title)}</b><span>${esc(sub)}</span></div>`;
}
const desktop = byId("desktop"), dock = byId("dock"), bar = byId("bar");
const subMenu=byId("submenu");
const shade = byId("shade"), pop = byId("pop"), board = byId("board"), coach = byId("coach");
const native = window.chrome?.webview;
const appInfo = {
  finder:["访达",894,566,"Finder 文件 资源管理器"], apps:["App",680,480,"应用程序 启动台 Launchpad"],
  safari:["Safari 浏览器",864,548,"浏览器 网页 上网"], messages:["信息",722,470,"聊天 短信 iMessage"],
  mail:["邮件",830,520,"Mail 电子邮箱"], photos:["照片",800,530,"Photos 相册 图片"],
  calendar:["日历",944,618,"Calendar 日程"], notes:["备忘录",880,528,"Notes 笔记 便签"],
  reminders:["提醒事项",788,526,"Reminders 待办 清单"], calculator:["计算器",306,448,"Calculator 计算"],
  weather:["天气",720,520,"Weather 气象 预报 温度 空气"],
  maps:["地图",780,540,"Maps 地图 导航 路线 地点"],
  news:["资讯",800,550,"News 资讯 新闻 RSS 订阅 阅读"],
  settings:["系统设置",745,526,"Settings 控制面板 偏好设置"], text:["文本编辑",635,447,"TextEdit 记事本 文本"],
  preview:["预览",746,506,"Preview 图片 查看器"], shot:["截屏",0,0,"截图 Screenshot"],
  shortcuts:["快捷指令",802,526,"自动化 shortcuts 快捷方式"],music:["音乐",807,515,"Music 播放器 歌曲"],
  contacts:["通讯录",752,490,"Contacts 联系人 名片"],
  terminal:["终端",860,540,"Terminal 控制台 命令行 shell zsh git brew claude codex gemini ai agent 开发"],activity:["活动监视器",746,494,"Activity Monitor 任务管理器 强制退出"],time:["时间机器",0,0,"Time Machine 备份 恢复"],
  phone:["iPhone 镜像",334,639,"手机 镜像 隔空投送 AirDrop 接力 Handoff"],
  store:["App Store",850,552,"商店 APP 安装 下载"],units:["随行换算",500,390,"换算 长度 温度 重量 面积"],sketch:["随行画板",695,480,"画画 涂鸦 草图 手写"],
  sounds:["随行节拍器",390,403,"音乐 节拍器 BPM"],
  clock:["随行时钟",424,358,"Clock 时间 秒表"],class:["Mac 课堂",690,516,"教程 学习 帮助 快捷键 练习室"]
};
const nameOf = app => appInfo[app]?.[0] || "";
const installable={clock:"travelclock",sketch:"travelart",units:"travelunits",sounds:"travelbeats"};
const isInstalled=app=>!installable[app]||data.files[installable[app]]?.parent==="apps";
const availableApps = () => Object.keys(appInfo).filter(a=>a!=="apps"&&isInstalled(a));
const pinned = ["finder","apps","safari","messages","mail","photos","calendar","notes","reminders","calculator","store","settings","class"];
const defaultPrefs = {
  theme:"light",wall:"tahoe",volume:60,brightness:100,size:51,zoom:true,autoDock:false,
  seconds:false,clock12:false,showBattery:true,showWifi:true,showInput:true,showTutor:true,
  expose:true,stage:false,stageRecent:true,stageSingle:false,askBeforeClosing:false,closeWindows:true,reopenDesktop:false,margin:true,tileBar:true,tileEdges:true,tileOption:true,dragMission:true,missionGroups:false,barFill:false,iconMode:"default",dockSide:"bottom",
  dockEffect:"genie",minToApp:false,doubleTitle:"fill",showRecent:true,animateOpen:true,
  wifi:true,bluetooth:true,focus:false,focusMode:"quiet",showBluetooth:false,showSound:false,showDisplay:false,
  outputDevice:"speakers",inputDevice:"builtInMic",volumeFeedback:false,muted:false,balance:0,micLevel:65,alertLevel:75,
  displayScale:100,warmth:45,night:false,trueTone:false,tap:false,natural:true,reduce:false,
  handoff:true,discover:"contacts",finderTabs:true,openAt:"home",showExtensions:true,warnExtension:true,
  menuVisibility:"fullscreen",networkName:"练习室 Wi-Fi",batteryNumber:false,
  folderTint:0,accent:0,glassTint:false,touchGestures:true,
  inputSource:"system",verticalCandidates:false,zhPunctuation:true,
  shotTarget:"desktop",shotPreview:true,rememberFrame:true,
  showBackup:true,spring:true,mailBadges:true,shakePointer:true,
  widgetDim:"auto",hideWidgets:false,hideStageWidgets:false,
  sameWall:false,wallFit:"cover",
  terminalProfile:"basic",terminalFontSize:13,terminalPromptTheme:"default",terminalAutoSuggest:true,
  autoEmptyTrash:false,gatekeeper:"identified",fileVault:false,firewall:true,
  liveNetwork:false,realTelemetry:false,realClipboard:false,liveSpotSearch:true,safariLiveDefault:true,searchEngine:"bing",tempUnit:"C",
  aiProvider:"openai",aiBaseUrl:"https://api.openai.com/v1/chat/completions",aiModel:"gpt-4o-mini",aiEnabled:false,aiAllowActions:true
};
const photoData = {mount:"碧湖泛舟",sea:"海边日落",peaks:"雪山峡谷",lake:"湖畔木屋",trees:"森林小径",desert:"荒漠公路"};
function freshData() {
  const files = {
    practice:{name:"练习文件",kind:"folder",parent:"desktop"},
    sea:{name:"海边日落.jpg",kind:"image",parent:"desktop",src:"sea"},
    welcome:{name:"写给你的信.txt",kind:"text",parent:"desktop",text:"写给刚到 Mac 的你\n\n第一次用 Mac，我对着关掉的窗口发呆了十分钟。程序坞里怎么还有个小点？\n\n后来才知道，窗口像书里的一页，关掉一页，书还摊着。想合上整本书，试试 ⌘Q。\n\n在这里按 Ctrl 就能代替 ⌘。按空格快速看看桌面上的照片，再按一次就会收起。\n\n祝你玩得开心！"},
    trip:{name:"周末出游.txt",parent:"downloads",kind:"text",text:"周六 09:30 湖边集合\n准备相机、帽子和一份三明治。"},
    ticket:{name:"车票信息.txt",parent:"practice",kind:"text",text:"周六 08:15 城际列车\n靠窗座位，记得带证件。"},
    map:{name:"湖畔木屋.jpg",parent:"downloads",kind:"image",src:"lake"},
    journal:{name:"旅行手记.txt",parent:"documents",kind:"text",text:"在山脚下的木屋醒来，窗外是明镜一样的湖水。"},
    sampleApp:{name:"随行时钟.dmg",parent:"downloads",kind:"dmg"},
    samples:{name:"旅行相册",parent:"pictures",kind:"folder"}
  };
  for (const [src,title] of Object.entries(photoData)) {
    if(src!=="sea") files[src]={name:title+".jpg",kind:"image",parent:"samples",src};
  }
  files.weekendGuide=samplePdf();
  for(const f of Object.values(files))f.date=Date.now();
  const created=Date.now();
  return {
    hasGuide:true,files,notes:[{id:"n1",body:"周末计划\n去湖边拍日落，记得提前查好路线。",time:created},
      {id:"n2",body:"第一次用 Mac\n试试新建一条备忘录，写下今天学会的快捷键。",time:created-1}],
    reminders:[{title:"给相机充电",done:false},{title:"整理周末旅行照片",done:false},{title:"预订木屋",done:true}],
    events:[{day:today(),title:"湖边散步"}],favorites:[],bookmarks:["guide"],posts:[],
    mail:[{from:"小满",title:"周末见！",body:"周六早上九点半，我们在湖边码头碰头。附件是出行清单，点一下可以存到「下载」。",attachment:true},
      {from:"Mac 课堂",title:"欢迎来到练习室",body:"你可以在这里练习收发邮件。试着回复这封信，发出的内容会保存在模拟邮箱。"}],
    prefs:{...defaultPrefs},dock:[...pinned],widgets:["calendar","time","class"],widgetPositions:{},positions:{}
  };
}
let saved=readSmallSnapshot();
let data,progress,pausedLesson,lessonsOnHold,challengeSaves,challengeRecords;
function useSnapshot(snapshot){
  data=snapshot?.space??freshData();
  data.prefs={...defaultPrefs,...(typeof liveDefaultPrefs==="object"?liveDefaultPrefs:{}),...(typeof siriDefaultPrefs==="object"?siriDefaultPrefs:{}),...(typeof devDefaultPrefs==="object"?devDefaultPrefs:{}),...data.prefs};
  data.dock??=[...pinned];
  data.widgets??=["calendar","time","class"];
  data.widgetPositions??={};
  data.positions??={};
  progress=snapshot?.progress??[];
  challengeSaves=snapshot?.challengeSaves||{};
  challengeRecords=snapshot?.challengeRecords||{};
  lessonsOnHold=snapshot?.lessonsOnHold||{};
  const last=snapshot?.resume;
  pausedLesson=Number.isInteger(last?.index)?last:lessonsOnHold[snapshot?.lastLesson]||null;
  if(pausedLesson)lessonsOnHold[pausedLesson.index]=pausedLesson;
  if(typeof syncHostBridge==="function")syncHostBridge();
}
useSnapshot(saved);
let training = null;
let saveTimer;
function save() {
  clearTimeout(saveTimer);
  saveTimer=setTimeout(flush,450);
}
function saveDraft(w) {
  const name=w.state.rich?.includes("data-doc-image")?"未命名.docx":"未命名.txt";
  data.files[w.id]={name:uniqueName(name,"documents",w.id),parent:"documents",kind:"text",text:w.state.body,rich:w.state.rich,date:Date.now()};
  w.state.file=w.id;
  toast("未命名文稿已自动存入「文稿」。");
  syncFiles();
}
function flush() {
  clearTimeout(saveTimer);
  if(!storageReady)return writePending;
  const space=training?.free??data;
  if(space.prefs.reopenDesktop){
    space.loginSession=captureSession();
    space.drafts=[];
  }else if(!training)space.drafts=[...wins.values()].filter(w=>w.app==="text"&&!w.state.file&&hasDraftContent(w.state)).map(w=>({text:w.state.body,rich:w.state.rich}));
  if(training)storeLesson();
  return persistSnapshot({space,progress,lessonsOnHold,challengeSaves,challengeRecords,lastLesson:pausedLesson?.index});
}
window.addEventListener("pagehide",flush);
document.addEventListener("visibilitychange",()=>{if(document.hidden) flush();});
let toastTimer;
function toast(message) {
  const el=byId("toast");
  el.textContent=message;
  el.hidden=false;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.hidden=true,3100);
}
let popupType="", modalType="", onConfirm;
function closePop() {
  closeSubMenu();hideTilePreview();
  pop.hidden=true;
  pop.style.maxHeight="";
  pop.innerHTML="";
  popupType="";
  $$(".pressed",bar).forEach(el=>el.classList.remove("pressed"));
  bar.classList.remove("showing");
}
function closeModal() {
  if(modalType==="night-settings")paintWarmth(data.prefs.night,data.prefs.warmth);
  if(modalType==="web-download")endBrowserOffer(false);
  if(modalType==="print-dialog")closePrint($(".print-sheet",shade).printJob);
  if(modalType==="plan-editor")planEdit=null;
  if(modalType==="quick")endQuickLook();
  drawingRegion=false;movingRegion=false;
  if(modalType==="document-picker"||modalType==="quick"&&picker)picker=null;
  shade.hidden=true;
  shade.style.background="";
  shade.innerHTML="";
  modalType="";
  onConfirm=null;
}
function overlay(type,body) {
  if(modalType==="print-dialog")closeModal();
  if(modalType==="quick"&&type!=="quick")endQuickLook();
  if(modalType==="plan-editor"&&type!=="plan-editor")planEdit=null;
  closePop();
  modalType=type;
  shade.className=type;
  shade.innerHTML=body;
  shade.hidden=false;
}
function dialog(title,detail,accept,callback,initial,app="finder") {
  overlay("dialog",`<form class="sheet glass" role="dialog" aria-label="${esc(title)}">
    ${art(app,54)}<h3>${esc(title)}</h3><p>${esc(detail)}</p>
    ${initial==null?"":`<input aria-label="${esc(title)}" maxlength="120" value="${esc(initial)}" required>`}
    <footer><button type="button" data-do="dismiss">取消</button><button type="submit" class="primary">${esc(accept)}</button></footer></form>`);
  onConfirm=callback;
  const input=$("input",shade);
  if(input) input.select(); else $(".primary",shade).focus();
}
shade.addEventListener("submit",e=>{
  e.preventDefault();
  if(modalType==="document-picker"){commitPicker();return;}
  if(modalType==="plan-editor"){savePlan();return;}
  const cb=onConfirm, value=$("input",shade)?.value.trim();
  if(value==="") return;
  closeModal();
  cb?.(value);
});
function menuAt(x,y,items,type="menu",above=false) {
  closePop();
  popupType=type;
  pop.className="glass "+(Array.isArray(items)?"menu":type);
  pop.innerHTML=Array.isArray(items)?menuMarkup(items):items;
  if(type==="bar")pop.style.maxHeight=Math.max(80,innerHeight-y-6)+"px";
  pop.scrollTop=0;
  pop.hidden=false;
  pop.style.left=clamp(x,5,innerWidth-pop.offsetWidth-5)+"px";
  pop.style.top=clamp(above ? y-pop.offsetHeight:y,3,innerHeight-pop.offsetHeight-6)+"px";
}
function menuFor(el,items,type="menu",right=false) {
  const r=el.getBoundingClientRect();
  menuAt(right?r.right-245:r.left,r.bottom+4,items,type);
}
const wins = new Map();
const running = new Set(["finder"]);
let front=null, active="finder", space=1, spaces=1, z=1;
const getWin=el=>wins.get(el?.closest(".win")?.id);
const visible=w=>!w.min&&!w.hidden&&w.space===space;
function maxRect(w) {
  const full=immersed(w);
  const top=barHidden(full)?0:30;
  let reserve=0;
  if(training&&!training.compact) reserve=innerWidth>=1050?314:innerWidth>=800?268:0;
  const dockSpace=full||data.prefs.autoDock?0:data.prefs.size+34;
  const bottom=verticalDock()?0:dockSpace;
  const side=verticalDock()?dockSpace:0;
  const leftDock=data.prefs.dockSide==="left";
  const recentStrip=data.prefs.stage&&data.prefs.stageRecent&&!full?Math.min(158,innerWidth*.14,Math.max(0,innerWidth-reserve-side-395)):0;
  const x=leftDock?side:recentStrip;
  return {x,y:top,width:innerWidth-reserve-side-recentStrip,height:innerHeight-top-bottom};
}
function fit(w) {
  const box=maxRect(w);
  let {x,y,width,height}=w.rect;
  if(w.mode){
    ({x,y,width,height}=box);
    if(w.mode==="split"){
      const leftWidth=Math.round(box.width*(w.splitRatio||.5));
      width=w.side==="left"?leftWidth-3:box.width-leftWidth-3;
      if(w.side==="right")x+=leftWidth+3;
    }else if(w.mode!=="full"){
      ({x,y,width,height}=tileRect(w.mode,box,w));
    }
  }else{
    width=Math.min(width,box.width-(w.positioned?0:12));
    height=Math.min(height,box.height-(w.positioned?0:12));
    if(!w.positioned){
      x=box.x+(box.width-width)/2+w.offset;
      y=box.y+(box.height-height)/2+w.offset;
    }
    x=clamp(x,box.x,box.x+box.width-width);
    y=clamp(y,box.y,box.y+box.height-height);
  }
  const hidden=!visible(w)||!!(data.prefs.stage&&front&&!immersed(front)&&!onSameStage(front,w));
  const last=w._fit,st=w.el.style;
  if(!last||last.x!==x)st.left=x+"px";
  if(!last||last.y!==y)st.top=y+"px";
  if(!last||last.width!==width)st.width=width+"px";
  if(!last||last.height!==height)st.height=height+"px";
  if(!last||last.mode!==w.mode)w.el.dataset.mode=w.mode;
  if(!last||last.hidden!==hidden)w.el.hidden=hidden;
  w._fit={x,y,width,height,mode:w.mode,hidden};
}
let lastFrontEl=null,lastImmersive=null,lastHideMenu=null,lastDesktopInactive=null;
function syncFrontClass(){
  const nextEl=front?.el||null;
  if(lastFrontEl&&lastFrontEl!==nextEl){
    if(lastFrontEl.isConnected)lastFrontEl.classList.remove("front");
  }
  if(nextEl&&!nextEl.classList.contains("front"))nextEl.classList.add("front");
  lastFrontEl=nextEl;
}
function notifyActivityPro(){
  for(const win of wins.values()){
    if(win.app==="activity"){prepareActivityPro();return;}
  }
}
function arrange() {
  for (const w of wins.values()) fit(w);
  const full=immersed(front),hideMenu=barHidden(full);
  if(full!==lastImmersive){lastImmersive=full;document.body.classList.toggle("immersive",full);}
  if(hideMenu!==lastHideMenu){lastHideMenu=hideMenu;document.body.classList.toggle("hide-menu",hideMenu);}
  if(!hideMenu&&bar.classList.contains("edge-open"))bar.classList.remove("edge-open");
  syncDivider();updateTileLines();
  drawStage();
}
function syncChrome(opts) {
  arrange();
  const inactive=!!front||active!=="finder";
  if(inactive!==lastDesktopInactive){lastDesktopInactive=inactive;desktop.classList.toggle("inactive",inactive);}
  syncFrontClass();
  drawBar();
  drawDock();
  if(opts?.focusOnly){
    if(typeof syncWidgetClasses==="function")syncWidgetClasses();
    else drawWidgets();
  }else{
    drawWidgets();
    notifyActivityPro();
  }
}
function focusWin(w=null) {
  if(w&&w===front&&visible(w)&&!w.el.hidden)return;
  const wasHiddenOrMin=!!(w&&(w.hidden||w.min));
  if(w) {
    if(document.body.classList.contains("peek"))document.body.classList.remove("peek");
    if(w.space!==space)activateDesktop(w.space);
    w.hidden=w.min=false;
    w.el.style.zIndex=++z;
  }
  if(document.activeElement?.closest(".win")!==w?.el) document.activeElement?.blur();
  front=w;
  active=w?.app??"finder";
  restoreSelection(w);
  syncChrome({focusOnly:true});
  if(wasHiddenOrMin&&w?.app==="activity")prepareActivityPro(w);
  if(w?.app==="text"||w?.app==="notes")restoreTyping(w);
}
function topWin() {
  return [...wins.values()].filter(visible).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
}
function recent(app) {
  return [...wins.values()].filter(w=>w.app===app).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
}
function closeWin(w=front,quit=false) {
  if(!w) return;
  const {app}=w;
  if(!quit&&app==="text"&&requestDocumentClose(w,"one"))return;
  if(immersed(w))leaveFull(w,false);
  if(w.app==="preview")releasePdf(w);
  if(w.app==="safari")storeTabGroup(w);
  if(app==="text"&&w.state.file)finishEditing(w);
  if(app==="sounds")stopBeat(w);
  if(app==="phone"){delete data.phoneSite;save();}
  if(app==="music"){if(player)stopMusic();if(typeof cleanupRadio==="function")cleanupRadio();}
  if(app==="terminal"&&typeof cleanupTerminalWindow==="function")cleanupTerminalWindow(w);
  if(app==="text"&&!w.state.file&&hasDraftContent(w.state))saveDraft(w);
  stopFlight(w);
  w.el.remove();
  wins.delete(w.id);
  if(app==="activity"&&![...wins.values()].some(win=>win.app==="activity"))cleanupActivityPro();
  if(selectionWin===w){selectionWin=null;chosen=desktopSelection;}
  if(front===w) {
    front=null;
    const next=topWin();
    if(next?.app===app||quit||data.prefs.stage&&next){focusWin(next);if(!quit)notifyActivityPro();}
    else {active=app;syncChrome();}
  }else syncChrome();
  if(!quit) signal("close",app);
}
function quitApp(app=active,forced=false) {
  if(app==="finder") return toast("访达一直管理着桌面。用 ⌘W 关闭访达窗口即可。");
  if(!forced){
    if(app==="text"&&requestDocumentClose(null,"quit"))return;
    for(const w of wins.values())if(w.app===app&&app==="text"&&!w.state.file&&hasDraftContent(w.state))saveDraft(w);
    savedApplication(app);
  }
  for (const w of [...wins.values()]) if(w.app===app)closeWin(w,true);
  running.delete(app);
  if(active===app){focusWin(topWin());notifyActivityPro();}
  else syncChrome();
  save();signal("quit",app);
}
function hideApp(app=active){
  for(const w of wins.values()) if(w.app===app){
    if(immersed(w))leaveFull(w,false);
    w.hidden=true;
  }
  focusWin(topWin());
  arrange();
  signal("hide",app);
}
function minWin(w=front) {
  if(!w) return;
  if(immersed(w))leaveFull(w,false);
  w.min=true;
  const from=w.el.getBoundingClientRect();
  focusWin(topWin());
  const thumbnail=dockTarget(w);
  if(thumbnail)flyWindow(w,from,thumbnail.getBoundingClientRect(),false);
  signal("min",w.app);
}
function layout(mode,w=front) {
  if(!w) return;
  const previous=w.el.getBoundingClientRect();
  if(immersed(w)){
    leaveFull(w,true);
    if(mode==="full"){animateBounds(w,previous);signal("layout","");return;}
  }
  if(mode==="full")enterFull(w);
  else{
    w.tileX=w.tileY=.5;
    if(mode==="center"){
      const box=maxRect(w);
      const {width,height}=w.rect;
      w.positioned=true;
      w.rect.x=box.x+Math.round((box.width-width)/2);
      w.rect.y=box.y+Math.round((box.height-height)/2);
      w.mode="";
    }else w.mode=w.mode===mode?"":mode;
  }
  arrange();
  animateBounds(w,previous);
  save();signal("layout",mode==="center"?mode:w.mode);
}
function freshWindow(app) {
  const [,width,height]=appInfo[app];
  const offset=([...wins.values()].filter(visible).length%5)*21;
  const el=document.createElement("section");
  el.className="win "+app;
  el.id=uid();
  el.setAttribute("aria-label",nameOf(app));
  const w={el,id:el.id,app,space:assignedSpace(app),offset,mode:"",rect:{x:0,y:0,width,height},state:{}};
  wins.set(w.id,w);
  byId("windows").append(el);
  return w;
}
function launch(app,params={}) {
  closePop();
  board.hidden=true;
  if(app==="apps") return spotlight(true);
  if(app==="shot") return startShot("options");
  if(app==="time") return browseBackup();
  if(!appInfo[app]) return;
  if(!isInstalled(app))return toast(app==="clock"?"先在下载文件夹打开「随行时钟.dmg」。":"请先在 App Store 里获取这个练习应用。");
  if(app==="class" && training) return courseMenu(params.page);
  const windows=[...wins.values()].filter(w=>w.app===app&&(!w.state.webApp||params.webApp===w.state.webApp)).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
  if(!windows.length){
    const restored=reopenApp(app,params);
    if(restored)return restored;
  }
  const prev=windows.find(w=>w.space===space&&w.min)||windows.find(w=>w.space===space&&!w.hidden)||windows[0];
  const reuse=prev&&!params.another;
  const w=reuse?prev:freshWindow(app);
  if(!reuse&&app==="preview"&&data.files[params.file]?.kind==="pdf"){
    w.rect.width=clamp(innerWidth*.68,746,1040);
    w.rect.height=clamp(innerHeight*.85,506,960);
  }
  const restored=w.min||w.hidden;
  const from=w.min&&dockTarget(w)?.getBoundingClientRect();
  running.add(app);
  data.lastOpened=[app,...(data.lastOpened||[]).filter(key=>key!==app)].slice(0,8);
  save();
  rememberApp(app);
  if(!params.another) for(const item of wins.values()) if(item.app===app) item.hidden=false;
  if(app==="finder"){
    if(!reuse)w.state={tabs:[finderTab(params.folder||data.prefs.openAt)],tab:0,view:data.view||"icons"};
    else if(params.folder){
      storePosition(w);
      const index=w.state.tabs.findIndex(t=>t.path[t.index]===params.folder);
      if(index>=0)w.state.tab=index;
      else {
        const tab=tabOf(w);
        tab.path=tab.path.slice(0,tab.index+1);
        tab.path.push(params.folder);tab.index++;
        tab.scroll=0;delete tab.history[tab.index];
      }
      clearFileSearch(tabOf(w));
      if(index<0)tabOf(w).selected=[];
    }
  }
  if(app==="notes"&&params.note)Object.assign(w.state,{folder:"all",tagged:false,noteTags:[],noteQuery:"",recentlyDeleted:false,noteBack:[],noteForward:[]});
  if(app==="mail"&&params.compose){w.state.draftId=uid();w.state.reply=false;}
  if(app==="settings"&&params.page&&reuse)rememberSettingsPage(w,params.page);
  Object.assign(w.state,params);
  focusWin(w);
  if(reuse&&app==="finder"&&params.folder)restorePosition(w);
  else if(!reuse || Object.keys(params).length)draw(w);
  if(!reuse&&app!=="activity")notifyActivityPro();
  if(app==="text"||app==="notes")restoreTyping(w);
  if(app==="terminal")prepareTerminalPro(w);
  if(from)flyWindow(w,w.el.getBoundingClientRect(),from,true);
  if(!reuse&&data.prefs.animateOpen)bounce(app);
  if(restored) signal("restore",app);
  signal("open",app);
  return w;
}
function traffic() {
  return `<div class="traffic">
   ${button("close","关闭窗口  ⌘W","x")}${button("min","最小化  ⌘M","minus")}${button("full","进入或退出全屏幕，悬停以平铺窗口","maximize-2")}
  </div>`;
}
function titlebar(title,actions="",leading="") {
  return `<header class="titlebar">${traffic()}${leading}<b>${esc(title)}</b><span class="grow"></span>${actions}</header>`;
}
function draw(w) {
  if(!w||!wins.has(w.id)) return;
  if(pinyinEdit&&w.el.contains(pinyinEdit.field))cancelPinyin();
  let html;
  switch(w.app) {
    case "class":html=classView(w);break;
    case "finder":html=finderView(w);break;
    case "settings":html=settingsView(w);break;
    case "phone":html=phoneView(w);break;
    case "terminal":html=terminalProView(w);break;
    case "activity":html=activityProView(w);break;
    case "calculator":html=calculatorProView(w);break;
    case "weather":html=weatherView(w);break;
    case "maps":html=mapsView(w);break;
    case "news":html=newsView(w);break;
    case "store":html=storeView(w);break;
    case "shortcuts":html=shortcutView(w);break;
    case "music":html=musicView(w);break;
    case "contacts":html=contactView(w);break;
    case "sketch":case "sounds":case "units":html=utilityView(w);break;
    default: html=appView(w);
  }
  w.el.innerHTML=html+["t","b","l","r","tl","tr","bl","br"].map(edge=>`<i data-edge="${edge}"></i>`).join("");
  $(".split:not(.no-side)>section>.titlebar>.traffic",w.el)?.remove();
  if(w.app==="class"&&w.state.page==="windows")prepareSwitching(w.el);
  if(w.app==="finder")prepareFinder(w);
  prepareDocumentTitle(w);
  if(w.app==="phone"){
    const canvas=$(".phone-pdf canvas",w.el);
    if(canvas)standalonePdf(canvas,inPhone(w.state.selected),w.state.phonePage||0);
  }
  if(pdfRecord(w))preparePdf(w);
  if(w.app==="safari")prepareSafari(w);
  if(w.app==="calendar")prepareCalendar(w);
  if(w.app==="settings")prepareSettings(w);
  if(w.app==="sketch")paint(w);
  if(w.app==="terminal")prepareTerminalPro(w);
  if(w.app==="text"||w.app==="notes")restoreFormat(w);
  if(w.app==="text")synchronizeLock(w);
  if(w.app==="notes"&&w.state.noteQuery)filterNotes(w,w.state.noteQuery);
  if(w.app==="activity")prepareActivityPro(w);
  if(w.app==="weather")prepareWeather(w);
  if(w.app==="maps"&&typeof prepareMaps==="function")prepareMaps(w);
  if(w.app==="news"&&typeof prepareNews==="function")prepareNews(w);
  if(w.app==="music"&&typeof prepareRadio==="function")prepareRadio(w);
  if(w.state.edit&&["photos","preview"].includes(w.app))setupPicture(w);
  if($(".imageview",w.el))fitPhoto(w);
}
function drag(e,move,done=()=>{}) {
  const x=e.clientX,y=e.clientY;
  const track=ev=>{
    if(ev.pointerId===e.pointerId)move(ev.clientX-x,ev.clientY-y,ev);
  };
  const end=ev=>{
    if(ev.pointerId!==e.pointerId)return;
    window.removeEventListener("pointermove",track);
    window.removeEventListener("pointerup",end);
    window.removeEventListener("pointercancel",end);
    done(ev);
  };
  window.addEventListener("pointermove",track);
  window.addEventListener("pointerup",end);
  window.addEventListener("pointercancel",end);
}
function dragWindow(e,w,edge) {
  if(e.button||w.mode==="full")return;
  endBoundsAnimation(w);
  if(w.mode==="split"){
    if(!edge)drag(e,()=>{},ev=>{
      if(ev.type!=="pointerup"||Math.abs(ev.clientX-e.clientX)<10)return;
      if((ev.clientX>maxRect(w).width/2)===(w.side==="left"))swapSplit(w);
    });
    return;
  }
  const el=w.el;
  const start={rect:{...w.rect},mode:w.mode,positioned:w.positioned};
  const box=maxRect(w),initialSpace=w.space;
  let x=el.offsetLeft,y=el.offsetTop,width=el.offsetWidth,height=el.offsetHeight;
  let baseX=x,baseY=y,dragX=x,dragY=y;
  let detaching=false,lastDetaching=false;
  let moved=false,overview=false,topTimer=null;
  let rafId=0,pendingDx=0,pendingDy=0,pendingEv=null,hasPending=false;
  const pointAtSpace=event=>{
    for(const node of $$(".insert",board))node.classList.remove("insert");
    const target=document.elementFromPoint(event.clientX,event.clientY)?.closest("#board [data-space],#board [data-do=addspace]");
    if(target)target.classList.add("insert");
    return target;
  };
  const endDragVisual=()=>{
    if(rafId){cancelAnimationFrame(rafId);rafId=0;}
    hasPending=false;pendingEv=null;
    el.classList.remove("dragging");
    document.body.classList.remove("dragging-win");
    if(el.style.transform)el.style.transform="";
  };
  const applyMove=()=>{
    rafId=0;
    if(!hasPending||overview||!wins.has(w.id))return;
    const dx=pendingDx,dy=pendingDy,ev=pendingEv;
    hasPending=false;
    if(edge){
      const left=edge.includes("l"), top=edge.includes("t");
      const deltaX=left?-dx:edge.includes("r")?dx:0;
      const deltaY=top?-dy:edge.includes("b")?dy:0;
      const rightMargin=box.x+box.width-x-width,bottomMargin=box.y+box.height-y-height;
      const maxW=ev.altKey?width+2*Math.min(x-box.x,rightMargin):width+(left?x-box.x:rightMargin);
      const maxH=ev.altKey?height+2*Math.min(y-box.y,bottomMargin):height+(top?y-box.y:bottomMargin);
      const minW=Math.min(width,365,appInfo[w.app][1]),minH=Math.min(260,height);
      const newW=clamp(width+deltaX*(ev.altKey?2:1),minW,maxW);
      const newH=clamp(height+deltaY*(ev.altKey?2:1),minH,maxH);
      const newX=x+(width-newW)*(ev.altKey ? .5 : left?1:0);
      const newY=y+(height-newH)*(ev.altKey ? .5 : top?1:0);
      w.rect={x:newX,y:newY,width:newW,height:newH};
      fit(w);
    }else{
      dragX=clamp(x+dx,box.x,box.x+box.width-width);
      dragY=clamp(y+dy,box.y,box.y+box.height-height);
      el.style.transform=`translate3d(${dragX-baseX}px,${dragY-baseY}px,0)`;
      detaching=canDetachFromStage(w,ev);
      if(detaching!==lastDetaching){
        lastDetaching=detaching;
        stage.classList.toggle("receiving",detaching);
      }
      if(detaching){hideTilePreview();stopEdgeDrag();}
      else{showSnap(ev);hoverSpaceEdge(w,ev);}
    }
  };
  drag(e,(dx,dy,ev)=>{
    if(overview){pointAtSpace(ev);return;}
    if(!moved && Math.abs(dx)+Math.abs(dy)<4) return;
    if(!moved){
      moved=true;
      if(tileLines.firstChild)tileLines.replaceChildren();
      el.classList.add("dragging");
      document.body.classList.add("dragging-win");
      if(!edge&&w.mode){
        const fraction=(e.clientX-x)/width;
        width=Math.min(w.rect.width,box.width-12);
        height=Math.min(w.rect.height,box.height-12);
        x=e.clientX-fraction*width;
        w.mode="";
        w.positioned=true;
        baseX=clamp(x,box.x,box.x+box.width-width);
        baseY=clamp(y,box.y,box.y+box.height-height);
        dragX=baseX;dragY=baseY;
        w.rect={x:baseX,y:baseY,width,height};
        fit(w);
      }else{
        w.mode="";
        w.positioned=true;
        if(!edge){
          baseX=x;baseY=y;dragX=x;dragY=y;
          w.rect={x:baseX,y:baseY,width,height};
        }
      }
    }
    pendingDx=dx;pendingDy=dy;pendingEv=ev;hasPending=true;
    if(!edge){
      if(ev.clientY>3||ev.altKey||canDetachFromStage(w,ev)){
        if(topTimer){clearTimeout(topTimer);topTimer=null;}
      }else if(data.prefs.dragMission&&!topTimer){
        topTimer=setTimeout(()=>{
          if(!w.el.isConnected||!board.hidden||modalType)return;
          stopEdgeDrag();hideTilePreview();overview=true;
          endDragVisual();
          Object.assign(w,start);fit(w);showBoard("mission");
          board.classList.add("moving-window");
          $("[data-win='"+w.id+"']",board)?.classList.add("carried");
        },390);
      }
    }
    if(!rafId)rafId=requestAnimationFrame(applyMove);
  },ev=>{
    if(topTimer){clearTimeout(topTimer);topTimer=null;}
    const crossed=w.space!==initialSpace;
    stopEdgeDrag();
    if(!moved){endDragVisual();return;}
    if(hasPending&&!overview)applyMove();
    endDragVisual();
    hideTilePreview();
    if(lastDetaching){lastDetaching=false;stage.classList.remove("receiving");}
    if(!wins.has(w.id))return;
    if(overview){
      const target=pointAtSpace(ev);
      board.classList.remove("moving-window");
      $(".carried",board)?.classList.remove("carried");
      if(target&&ev.type==="pointerup"&&!board.hidden)moveToSpace(w,target);
      return;
    }
    if(ev.type!=="pointerup"){Object.assign(w,start);arrange();return;}
    if(detaching){Object.assign(w,start);fit(w);detachFromStage(w);return;}
    if(!edge){
      w.rect={x:dragX,y:dragY,width,height};
      fit(w);
    }
    const position=tileAt(ev);
    if(!edge&&!crossed&&position){w.rect=start.rect;w.positioned=start.positioned;layout(position,w);}
    else {updateTileLines();save();signal(edge?"resize":"move",w.app);}
  });
}
