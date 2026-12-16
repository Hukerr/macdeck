"use strict";
const barTimeFormatters=new Map();
function barTimeFormatter(){
  const key=(data.prefs.clock12?2:0)|(data.prefs.seconds?1:0);
  let fmt=barTimeFormatters.get(key);
  if(!fmt){
    const opts={hour:"2-digit",minute:"2-digit",hour12:!!data.prefs.clock12};
    if(data.prefs.seconds)opts.second="2-digit";
    fmt=new Intl.DateTimeFormat("zh-CN",opts);
    barTimeFormatters.set(key,fmt);
  }
  return fmt;
}
let cachedClockSec=-1,cachedClockKey=-1,cachedClockStr="";
function clockText() {
  const now=Date.now();
  const sec=Math.floor(now/1000);
  const key=(data.prefs.clock12?2:0)|(data.prefs.seconds?1:0);
  if(sec===cachedClockSec&&key===cachedClockKey)return cachedClockStr;
  const d=new Date(now);
  cachedClockSec=sec;
  cachedClockKey=key;
  cachedClockStr=`${d.getMonth()+1}月${d.getDate()}日 周${dayNames[d.getDay()]}　${barTimeFormatter().format(d)}`;
  return cachedClockStr;
}
const apple=`<svg width="17" height="19" viewBox="0 0 24 27" fill="currentColor" aria-hidden="true"><path d="M12 6C12 2.6 14.8.4 17.6 0c.2 3-2.6 6.1-5.6 6M12 7.8C9 7.8 8.3 5.3 4.4 7.4-1 10.4 1.6 19.3 5.2 24c2.8 3.5 4.2.5 7.1.5 3.2 0 4.6 2.7 7.1-.6a18 18 0 0 0 3.1-5.6c-5.3-2.3-5.2-8-.9-10.2-2.9-3.5-6.6-1.8-9.6-.3"/></svg>`;
let lastBarDate="",lastBarMenus="",lastBarStatus="",lastBarClock="";
let barAppleEl=null,barGrowEl=null,barClockEl=null;
function drawBar() {
  const date=today();
  if(date!==lastBarDate){lastBarDate=date;bar.dataset.date=date;}
  const names=menuTitles();
  const p=data.prefs;
  const menusHtml=Object.entries(names).map(([k,n])=>button("bar:"+k,n,"",n,k)).join("");
  const statusHtml=statusItems(p);
  const clock=clockText();
  if(statusHtml===lastBarStatus&&barAppleEl?.isConnected&&barGrowEl?.isConnected&&barClockEl?.isConnected){
    if(menusHtml!==lastBarMenus){
      lastBarMenus=menusHtml;
      while(barAppleEl.nextSibling&&barAppleEl.nextSibling!==barGrowEl)barAppleEl.nextSibling.remove();
      barAppleEl.insertAdjacentHTML("afterend",menusHtml);
    }
    if(clock!==lastBarClock){
      lastBarClock=clock;
      barClockEl.textContent=clock;
    }
    return;
  }
  lastBarMenus=menusHtml;
  lastBarStatus=statusHtml;
  lastBarClock=clock;
  bar.innerHTML=button("bar:apple","苹果菜单","",apple,"apple")+menusHtml+
    `<span class="grow"></span>${statusHtml}${button("notifications","通知中心","",clock,"clock")}`;
  barAppleEl=bar.firstElementChild;
  barGrowEl=$(".grow",bar);
  barClockEl=$(".clock",bar);
}
function menus(type) {
  const finder=active==="finder",app=nameOf(active);
  const planner=active==="calendar"||active==="reminders";
  const selection=selectionWin===front&&chosen.length>0;
  const selectedFile=selection&&data.files[chosen[0]];
  const typing=front&&$(".editor,.messagebox,.address,.addline,.compose textarea,.prompt-input",front.el);
  const fileNew={
    contacts:["personNew","新建联系人","⌘N"],shortcuts:["newWorkflow","新建快捷指令","⌘N"],terminal:["newwin","新建窗口","⌘N"],finder:["newwin","新建访达窗口","⌘N"],text:["newwin","新建","⌘N"],notes:["newnote","新建备忘录","⌘N"],
    safari:["snew","新建标签页","⌘T"],mail:["compose","新建邮件","⌘N"],reminders:["addtask","新提醒事项","⌘N"],calendar:["event:"+(front?.state.day||today()),"新建日程","⌘N"]
  };
  switch(type){
    case "apple":return appleMenu();
    case "format":return textFormatItems();
    case "playback":return [["music",player?"暂停":"播放","空格"],["prevMusic","上一首"],["nextMusic","下一首"]];
    case "pdf":return pdfToolItems(front);
    case "photo":return [["setWall:"+front?.state.file,"设为墙纸","",!front?.state.file],["rotate","向左旋转","⌘R",!front?.state.file],["fav","切换个人收藏","",!front?.state.file],["editPicture","编辑照片","",!front?.state.file]];
    case "terminalWindow":return terminalProMenus("terminalWindow",front);
    case "calcConvert":return calculatorProMenus("calcConvert",front);
    case "app":return [["aboutApp","关于 "+app],...(active==="class"?[["learn:keys","快捷键速查"]]:active==="safari"?[["browserSettings","设置…","⌘,"]]:finder?[["finderPrefs","设置…","⌘,"]]:[]),null,["services","服务","›"],null,["hide","隐藏"+app,"⌘H"],["hideOthers","隐藏其他","⌥⌘H"],["showAll","全部显示","",![...wins.values()].some(w=>w.hidden)],...(finder?[]:[["quit","退出"+app,"⌘Q"]])];
    case "file":return [fileNew[active],...(planner?[["newPlanGroup",active==="calendar"?"新建日历…":"添加列表…","⇧⌘N"]]:[]),...(finder?[["newfolder","新建文件夹","⇧⌘N"],["groupFiles","用所选项目新建文件夹","⌃⌘N",!selectedFile],["smart","新建智能文件夹"],["startSearch","查找","⌘F",!front],["newtab","新建标签页","⌘T"],null,["openfile","打开","⌘O",!selection],["look","快速查看","空格",!selection],["info","显示简介","⌘I",!selection],["rename","重新命名","Return",!selectedFile],["duplicate","复制","⌘D",!selectedFile],["alias","制作替身","⌃⌘A",!selectedFile],["compress","压缩","",!selectedFile],["shareFile","共享…","",!selectedFile],["tags","标签…","",!selectedFile],["trash","移到废纸篓","⌘⌫",!selectedFile],["empty","清倒废纸篓…","⇧⌘⌫",!childrenOf("trash").length]]:[]),
      ...(active==="mail"?[["attachFile","附加文件…","⇧⌘A",!front?.state.compose],["saveMail","存储草稿","⌘S",!front?.state.compose]]:[]),...(active==="notes"?[["addNoteFolder","新建文件夹","⇧⌘N"],["noteDuplicate","复制备忘录","⌘D",!front?.state.note||front.state.recentlyDeleted],["attachFile","添加附件…","",!front||front.state.recentlyDeleted]]:[]),...(active==="terminal"?terminalProMenus("file",front):[]),...(active==="activity"?activityProMenus("file",front):[]),...(active==="maps"&&typeof mapsMenus==="function"?mapsMenus("file",front):[]),...(active==="news"&&typeof newsMenus==="function"?newsMenus("file",front):[]),...(["text","preview"].includes(active)?[["openDoc","打开…","⌘O"],["recentDoc","打开最近使用","›"]]:[]),...(active==="text"?[["save","存储","⌘S"],["saveas","存储为…","⇧⌥⌘S",!front],["copyDoc","复制","⇧⌘S",!front],["revertDoc","复原到…","",!front?.state.file]]:[]),...(active==="safari"?[["safariWindow","新建窗口","⌘N"],["safariWindow:private","新建无痕浏览窗口","⇧⌘N"],["newTabGroup:empty","新建空白标签页组","⌃⌘N",!front||front?.state.privateWindow],["newTabGroup:all","用当前标签页新建标签页组","",!front||front?.state.privateWindow],null,["bookmark","添加书签","⌘D"],["webApp","添加到程序坞…","",!front],["reopen","重新打开刚关闭的标签页","⇧⌘T"]]:[]),
      ...(["text","preview"].includes(active)&&front?.state.file&&!front.state.edit?[["docDetails","重新命名…"]]:[]),...(pdfRecord(front)?[["pdfSave","存储","⌘S"],["exportPage","仅导出当前页…"]]:[]),...transferMenu(front),...(activeWeb(front)||printable(front)?[null,["printDocument","打印…","⌘P"]]:[]),null,["closeTab","关闭窗口或标签页","⌘W",!front],["closeAll","关闭所有窗口","⌥⌘W",!recent(active)]];
    case "edit":
      if(pdfRecord(front))return [["pdfUndo","撤销","⌘Z",!pdfHistory(front).undo.length],["pdfRedo","重做","⇧⌘Z",!pdfHistory(front).redo.length],null,
        ["pdfCopy","拷贝","⌘C",!pdfTextSelection(front)],["pdfSelect","全选本页","⌘A"],["pdfHighlight","高亮所选文字","",!pdfTextSelection(front)],null,["pdfFind","查找…","⌘F"],["pdfInsert","从文件插入…"],["pdfDelete","删除当前页","Delete",pdfCount(pdfRecord(front))<=1]];
      if(planner&&!document.activeElement.matches("input,textarea"))return [["planUndo","撤销","⌘Z",!planHistory().undo.length],["planRedo","重做","⇧⌘Z",!planHistory().redo.length],null,["planSearch","查找…","⌘F"]];
      if(active==="calculator")return [...calculatorProMenus("edit",front),["characterPanel","表情与符号","⌃⌘空格"]];
      return [["undo","撤销","⌘Z",finder?!undoFiles.length:!typing],["redo","重做","⇧⌘Z",finder?!redoFiles.length:!typing],null,...(!finder?[["cut","剪切","⌘X",!typing]]:[]),["copy","拷贝","⌘C",finder?!selectedFile:!typing],...(finder?[["copyPath","拷贝为路径名称","⌥⌘C",!selection]]:[]),["paste","粘贴","⌘V",finder?!clip:!typing],
      ...(finder?[["movehere","将项目移到这里","⌥⌘V",!clip]]:[]),["selectall","全选","⌘A",!finder&&!typing],...(active==="safari"?[null,["pageFind","查找…","⌘F",!front]]:[]),...(active==="activity"?[null,...activityProMenus("edit",front)]:[]),...(active==="maps"&&typeof mapsMenus==="function"?[null,...mapsMenus("edit",front)]:[]),...(active==="news"&&typeof newsMenus==="function"?[null,...newsMenus("edit",front)]:[]),...(active==="notes"?[null,["noteLink","添加链接…","⌘K",!typing||typing.readOnly],["noteSearch","在备忘录中查找…","⌘F",!typing],["noteSearch:all","搜索所有备忘录","⌥⌘F",!front],["noteNext","查找下一个","⌘G",!front?.state.noteQuery&&!front?.el.querySelector(".note-find")]]:[]),...(["notes","text","mail","messages"].includes(active)?[["substitutions","替换","›"]]:[]),...(active==="text"?[null,["textLink","添加链接…","⌘K",!typing||typing.readOnly],["removeTextLink","移除链接","",!typing?.isContentEditable],["findText","查找与替换…","⌘F",!front]]:[]),null,["characterPanel","表情与符号","⌃⌘空格"]];
    case "view":return [...(active==="terminal"?[...terminalProMenus("view",front),null]:[]),...(active==="activity"?[...activityProMenus("view",front),null]:[]),...(active==="calculator"?calculatorProMenus("view",front):[]),...(active==="maps"&&typeof mapsMenus==="function"?[...mapsMenus("view",front),null]:[]),...(active==="news"&&typeof newsMenus==="function"?[...newsMenus("view",front),null]:[]),...(active==="notes"?[["noteSidebar",front?.state.noFolders?"显示边栏":"隐藏边栏","",!front],["noteTravel:back","后退","⌥⌘[",!front?.state.noteBack?.length],["noteTravel:forward","前进","⌥⌘]",!front?.state.noteForward?.length],null]:[]),...(pdfRecord(front)?pdfViewMenu(front):[]),...(active==="calendar"?calendarMenu():[]),...(active==="safari"?safariViewOptions(front):[]),...(finder?[...viewMenu(!front),null,...detailControls(front),["sidebar",front?.state.noSide?"显示边栏":"隐藏边栏","⌥⌘S",!front],["showOptions","查看显示选项","⌘J"],["browseBackup","浏览时间机器备份"],["stacks",(data.prefs.stacks?"✓　":"")+"使用叠放","⌃⌘0"],["pileOptions","叠放分组方式","›",!data.prefs.stacks],null]:[]),
      ["full","切换全屏幕","⌃⌘F",!front],["shot:all","截取整个屏幕","⇧⌘3"],["shot:region","截取所选部分","⇧⌘4"],["shot:options","截屏工具栏","⇧⌘5"]];
    case "go":return [["back","后退","⌘[",!front],["forward","前进","⌘]",!front],["up","上层文件夹","⌘↑",!front],null,
      ["goto","前往文件夹…","⇧⌘G"],["connectServer","连接服务器…","⌘K"],null,...goLocations()];
    case "window":return [["min","最小化","⌘M",!front],["minAll","全部最小化","⌥⌘M",!front],["mission","调度中心","F3"],["appWindows","显示所有窗口","⌃↓",!recent(active)],["desktop","显示桌面","F11"],["switch","切换应用","⌘Tab"],["nextWindow","循环切换窗口","⌘\u0060"],
      ...windowMenuRows(front),...(tabGroup(front)?[null,["tearTab","将标签页移到新窗口","",tabGroup(front).list.length<2],["mergeTabs","合并所有窗口","",![...wins.values()].some(w=>w!==front&&w.app===front.app)]]:[]),null,...[...wins.values()].map(w=>["unmin:"+w.id,(front===w?"✓　":"")+windowLabel(w)])];
    case "visits":return [["shome","主页","⇧⌘H",!front],["sprev","后退","⌘["],["snext","前进","⌘]"],["spanel:visits","显示历史记录","⌘Y"],["clearVisits","清除历史记录…","",!data.visits?.length],null,...(data.visits||[]).map(id=>["visit:"+id,siteDetails(id)?.title||"网页"])];
    case "favorites":return [["spanel:bookmarks","显示书签","⌃⌘1"],["spanel:reading","显示阅读列表","⌃⌘2"],["newBookFolder","新建书签文件夹…","",!front],["bookmark","添加书签","⌘D"],["readlater","添加到阅读列表","⇧⌘D"],null,...data.bookmarks.map(id=>["visit:"+id,bookmarkName(id)])];
    case "help":return [["learn:home","Mac 课堂"],["learn:windows","Windows 对照"],["learn:challenges","独立实战"],["learn:catalog","课程目录"],["learn:keys","快捷键速查"],["learn:gestures","触控板手势"],null,["hostfull","切换沉浸模式","F10"]];
  }
}
function changeSpace(n) {
  const destination=clamp(n,1,spaces);
  const previous=space;
  board.hidden=true;
  activateDesktop(destination);
  focusWin(topWin());arrange();
  if(previous!==destination)slideSpace(destination-previous);
  signal("space",space);
}
function cycle(container,step) {
  const items=$$("button:not(:disabled)",container).filter(item=>item.offsetWidth);
  if(!items.length)return;
  const current=$(".current",container);
  const i=current?(items.indexOf(current)+step%items.length+items.length)%items.length:step>0?0:items.length-1;
  current?.classList.remove("current");items[i].classList.add("current");
  items[i].scrollIntoView({block:"nearest"});
}
let shotDB,mediaReady;
const urls=new Map();
const originalImage=f=>f.shot?(urls.get(f.shot)||"assets/shot.png"):"assets/"+f.src+".webp";
const imageUrl=f=>f.edit?.url||originalImage(f);
function loadShots(){
  if(!window.indexedDB)return;
  mediaReady=new Promise(resolve=>{
    const opening=indexedDB.open("MacPracticeImages",1);
    opening.onupgradeneeded=()=>opening.result.createObjectStore("images");
    opening.onerror=()=>resolve();
    opening.onsuccess=()=>{
      shotDB=opening.result;
      const store=shotDB.transaction("images","readwrite").objectStore("images");
      const used=usedShots();
      store.openCursor().onsuccess=e=>{
        const cursor=e.target.result;
        if(!cursor)return;
        if(!used.has(cursor.key))cursor.delete();
        else attachBlob(cursor.key,cursor.value);
        cursor.continue();
      };
      store.transaction.oncomplete=()=>{resolve();syncFiles();};
      store.transaction.onabort=()=>resolve();
    };
  });
}
function usedShots(){
  const used=new Set();
  function retain(file){
    if(file.shot)used.add(file.shot);
    retainDocumentPictures(file.rich,used);
    for(const version of file.versions||[])retainDocumentPictures(version.rich,used);
    for(const page of file.pdfOrder||[])if(page.source)used.add(page.source);
    for(const [,child] of file.packed||[])retain(child);
  }
  for(const item of [...clipboardHistory,...(freeWorkspace?.clipboardHistory||[])]){
    if(item.attachment)retain(item.attachment);
  }
  for(const d of [data,training?.free,...Object.values(lessonsOnHold).map(record=>record.data),...Object.values(challengeSaves).map(record=>record.data)]){
    for(const draft of d?.drafts||[])retainDocumentPictures(draft.rich,used);
    const savedRecords=[...(d?.loginSession?.windows||[]),...(d?.closedApps?.text||[])];
    for(const {state} of savedRecords){
      retainDocumentPictures(state.rich,used);
      retainDocumentPictures(state.changeStart?.rich,used);
    }
    const snapshots=(d?.backups||[]).flatMap(b=>Object.values(b.files));
    for(const f of [...Object.values(d?.files||{}),...(d?.phoneFiles||[]),...snapshots])retain(f);
    for(const owner of [...(d?.notes||[]),...(d?.mail||[]),...(d?.mailDrafts||[])]){
      for(const file of owner.attachments||[])retain(file);
    }
  }
  const suspended=[...Object.values(lessonsOnHold),...Object.values(challengeSaves)];
  for(const item of suspended)for(const files of [...(item.history||[]),...(item.future||[])])for(const file of Object.values(files))retain(file);
  const windows=[...wins.values(),...(freeWorkspace?.items||[]),...suspended.flatMap(record=>record.windows||[])];
  for(const {state,el} of windows){
    retainDocumentPictures(state.rich,used);
    retainDocumentPictures(state.changeStart?.rich,used);
    const edits=el&&noteHistory.get($(".editor",el));
    if(edits)for(const entry of [...edits.undo,...edits.redo])retainDocumentPictures(entry.html,used);
    const history=state.pdfHistory;
    if(history)for(const past of [...history.undo,...history.redo])retain(past);
  }
  for(const files of [...undoFiles,...redoFiles,...(freeWorkspace?.undoFiles||[]),...(freeWorkspace?.redoFiles||[])]){
    for(const f of Object.values(files))retain(f);
  }
  return used;
}
function pruneShots(){
  const used=usedShots();
  for(const [id,url] of urls){
    if(used.has(id))continue;
    URL.revokeObjectURL(url);urls.delete(id);dataCopies.delete(id);
    if(shotDB)shotDB.transaction("images","readwrite").objectStore("images").delete(id);
  }
}
let crop=null,captureSpace=null;
let shotDelay=0;
let shotCountdown;
function startShot(type){
  if(recording){
    if(recording.stopping){
      const owner=data;
      recording.finished.then(()=>{if(data===owner&&!modalType&&!recording)startShot(type);});
    }else stopRecording();
    return;
  }
  if(shotCountdown||captureSpace||movieReceiver)return toast("正在截屏，请稍候。");
  byId("shot-thumbnail").hidden=true;
  movieMode=false;
  if(type==="options")return capturePanel();
  if(type==="region"&&["shot-options","frame"].includes(modalType))return framePanel(false);
  if(type==="region"||type==="window"){
    overlay(type,`<div class="crop"></div>`);
    if(type==="region")signal("region");
    return;
  }
  crop=null;capture();
}
function shotWindowAt(e){
  const targets=[...wins.values()].filter(w=>!w.el.hidden).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
  for(const w of targets){
    const {offsetLeft:x,offsetTop:y,offsetWidth:width,offsetHeight:height}=w.el;
    if(e.clientX<x||e.clientX>x+width||e.clientY<y||e.clientY>y+height)continue;
    return {x,y,w:width,h:height,id:w.id};
  }
  return null;
}
shade.addEventListener("pointermove",e=>{
  if(modalType!=="window")return;
  const box=$(".crop",shade),target=shotWindowAt(e);
  box.hidden=!target;
  if(target)Object.assign(box.style,{left:target.x+"px",top:target.y+"px",width:target.w+"px",height:target.h+"px"});
});
function capture() {
  closeModal();closePop();byId("beacon").hidden=true;
  if(!native)return toast("区域截屏需使用 Windows 版 MacDeck。");
  if(captureSpace||shotCountdown)return toast("正在截屏，请稍候。");
  if(!shotDelay)return movieMode?beginRecording():requestCapture();
  let seconds=shotDelay;
  const el=byId("shot-counter");
  el.hidden=false;el.textContent=seconds;
  shotCountdown=setInterval(()=>{
    el.textContent=--seconds;
    if(!seconds){cancelCountdown();if(movieMode)beginRecording();else requestCapture();}
  },1000);
}
function cancelCountdown(){
  clearInterval(shotCountdown);shotCountdown=null;byId("shot-counter").hidden=true;
}
function requestCapture(){
  captureSpace=data;
  document.body.classList.add("capturing");
  byId("shot-thumbnail").hidden=true;
  if(crop?.id){
    for(const w of wins.values())if(w.id!==crop.id)w.el.classList.add("mask-capture");
    const el=wins.get(crop.id)?.el;
    if(el)el.classList.add("still");
  }
  requestAnimationFrame(()=>requestAnimationFrame(()=>native.postMessage("capture")));
}
let thumbnailTimer;
function shotThumbnail(id){
  const el=byId("shot-thumbnail");
  el.dataset.do="shotPreview:"+id;
  el.innerHTML=`<img src="${imageUrl(data.files[id])}" alt="预览刚截取的画面">`;
  el.hidden=false;
  clearTimeout(thumbnailTimer);
  thumbnailTimer=setTimeout(()=>el.hidden=true,4600);
}
async function finishCapture(url) {
  if(movieReceiver){
    const resolve=movieReceiver;
    movieReceiver=null;resolve(url);return;
  }
  document.body.classList.remove("capturing");
  const requested=captureSpace;
  captureSpace=null;
  for(const el of $$(".mask-capture,.still"))el.classList.remove("mask-capture","still");
  if(requested!==data)return;
  const dest=data,region=crop;
  if(!url)return toast("截图没有成功，请再试一次。");
  const img=new Image();
  img.src=url;
  try{await img.decode();}
  catch{return toast("截图解码失败，请重试。");}
  const c=document.createElement("canvas");
  const scale=img.width/innerWidth;
  const r=region||{x:0,y:0,w:innerWidth,h:innerHeight};
  c.width=Math.round(r.w*scale);c.height=Math.round(r.h*scale);
  c.getContext("2d").drawImage(img,-r.x*scale,-r.y*scale);
  const blob=await new Promise(resolve=>c.toBlob(resolve,"image/png"));
  if(dest!==data||!blob)return;
  const id=await storeMedia(blob,"image",c.width,c.height,dest);
  if(!id)return;
  if(data.files[id].parent==="desktop")selectFiles(null,[id]);
  signal("capture",id,region);
  if(data.prefs.shotPreview)shotThumbnail(id);
}

function route(command,w=front,el) {
  const [action,arg]=command.split(":");
  const oldPop=popupType;
  const fromHelp=!!el?.closest(".command-results");
  if(el?.matches("#pop [aria-haspopup=menu]")){openSubMenu(el);return;}
  if(oldPop==="control"){
    if(action==="music"||action==="tileMusic"){
      if(typeof radioNowPlaying==="function"&&radioNowPlaying().playing&&typeof radioCommand==="function"){radioCommand("radioToggle","",recent("music"));renderControls();return;}
      music();return;
    }
    if(action==="nextMusic"||action==="prevMusic"){workflowAction(action,arg,w);return;}
    if(action==="muteSound"){updatePrefs("muted",!data.prefs.muted);renderControls();return;}
  }
  if(action==="focusLength"){focusCommand(action,arg,w,el);return;}
  if(action==="bar"){
    if(oldPop==="bar"&&el?.classList.contains("pressed"))closePop();
    else barMenu(arg);
    return;
  }
  if(!["hint","leave"].includes(action)&&(!["toggle","theme"].includes(action)||popupType!=="control"))closePop();
  if(!board.hidden&&command!=="addspace"&&action!=="rmspace"&&action!=="hint")board.hidden=true;
  if(action==="clipTools"){clipboardTools(el);return;}
  if(action==="clearClips"){confirmClearClips();return;}
  if(action==="copyClip"){copyClipEntry(Number(arg));return;}
  if(controlCommand(action,arg,w,el)||networkCommand(action,arg)||deviceCommand(action,arg,w,el))return;
  if(displayCommand(action,arg)||focusCommand(action,arg,w,el)||settingsCommand(action,arg,w,el)||updateCommand(action))return;
  if(downloadCommand(action,arg,w,el))return;
  if(action==="scope"){setScope(Number(arg));return;}
  if(action==="clearSpotFilter"){setScope(0);return;}
  if(action.startsWith("quick-")){quickCommand(action,arg);return;}
  const matchPage=modalType==="spot"&&action==="stack"?findPdfText(data.files[arg],$("[data-input=spot]",shade)?.value):-1;
  if(modalType==="spot"&&action!=="hint")closeModal();
  if(action==="dismiss"||action==="quickOpen") {
    if(viewer?.fromPicker&&picker){endQuickLook();drawPicker();signal("backToPanel",picker.file);return;}
    const previousPanel=modalType;
    const wasPhrases=modalType==="phrases";
    const quick=modalType==="quick";
    const page=quick&&viewer?.pdfId===arg?viewer.pdfPage:null;
    closeModal();
    if(previousPanel)signal("closedPanel",previousPanel);
    if(previousPanel==="locked"&&pendingLoginItems){pendingLoginItems=false;secRunLoginItems();}
    if(wasPhrases)signal("phraseDone");
    if(quick)signal("unlook");
    if(action==="quickOpen"){
      openItem(arg,w?.app==="finder"?w:null);
      if(page!=null&&pdfRecord(front)&&front.state.file===arg)showPdfPage(front,page);
    }
    return;
  }
  if(securitySettingsCommand(action,arg,w,el)||terminalProCommand(action,arg,w,el))return;
  if(typeof devEnvCommand==="function"&&devEnvCommand(action,arg,w,el))return;
  if(typeof devAgentCommand==="function"&&devAgentCommand(action,arg,w,el))return;
  if(activityProCommand(action,arg,w,el)||calculatorProCommand(action,arg,w,el))return;
  if(liveSettingsCommand(action,arg,w,el)||weatherCommand(action,arg,w,el)||webAppsCommand(action,arg,w,el)||activityLiveCommand(action,arg,w,el))return;
  if(siriCommand(action,arg,w,el)||mapsCommand(action,arg,w,el)||radioCommand(action,arg,w,el)||newsCommand(action,arg,w,el))return;
  if(["undo","redo","cut","copy","paste","selectall"].includes(action)&&(w?.app!=="finder"&&w||oldPop==="text-context")){
    const field=focusedField(w);
    if(field){
      if(field.readOnly&&w?.app==="text"&&["undo","redo","cut","paste"].includes(action)&&lockedPrompt(w.state.file))return;
      field.focus();
      if((action==="undo"||action==="redo")&&undoNote(w,field,action==="redo"))return;
      if(action==="paste"&&(pastePracticeClip(field)||pasteHandoff(field)))return;
      if(action==="paste"&&!document.execCommand("paste")){
        if(clipboardHistory[0]&&!clipboardHistory[0].ids)recallClip(0);
        else toast("按 Ctrl + V 粘贴剪贴板中的文字。");
      }else if(action!=="paste")document.execCommand(action);
    }
    return;
  }
  switch(action) {
    case "dock":launch(arg);return;
    case "apple":barMenu("apple");return;
    case "printDocument":if(!webCommand(w,action,arg))showPrintDialog(w);return;
    case "saveLookCopy":closeModal();saveAttachment(arg);return;
    case "printSaveAs":case "printCloud":$(".print-sheet",shade)?.printJob.saveAs(action==="printCloud"?"cloud":null);return;
    case "about":launch("settings",{page:"about"});return;
    case "aboutApp":dialog(nameOf(active),"MacDeck "+appVersion+"　·　"+nameOf(active)+" 操作模拟","好",null,null,active);return;
    case "keyboard":inputMenu(el);return;
    case "inputSource":chooseSource(arg);return;
    case "battery":batteryMenu();return;
    case "pageDisplay":launch("settings",{page:"display"});return;
    case "wifi":wifiMenu();return;
    case "wifiSettings":launch("settings",{page:"wifi"});return;
    case "wallpaper":launch("settings",{page:"wall"});return;
    case "control":controls();return;
    case "notifications":showNotifications();return;
    case "hideNotice":hideNotice(arg);return;
    case "noticeGroup":showNotifications(arg==="collapse"?null:arg);signal("noticeExpanded",arg);return;
    case "clearNotice":clearSingleNotice(arg);return;
    case "exit":native?.postMessage("exit");return;
    case "hostfull":native?.postMessage("fullscreen");return;
    case "lock":lockScreen();return;
    case "force":forcePanel();return;
    case "kill":
      if(modalType==="force")closeModal();
      if(arg==="finder"){
        for(const win of [...wins.values()])if(win.app==="finder")closeWin(win,true);
        launch("finder");
      }else quitApp(arg,true);
      return;
    case "spot":spotlight();return;
    case "mission":case "switch":showBoard(action);return;
    case "appWindows":appOverview(arg||active);return;
    case "switchTo":switchTo(arg);return;
    case "hideOthers":hideOthers();return;
    case "showAll":unhideAll();return;
    case "closeAll":closeAppWindows();return;
    case "effect":updatePrefs("dockEffect",arg);return;
    case "titleAction":updatePrefs("doubleTitle",arg);return;
    case "corners":cornerSettings();return;
    case "saveCorners":saveCorners();return;
    case "space":changeSpace(Number(arg));return;
    case "addspace":
      if(addDesktop()){
        showBoard("mission");
        $("[data-space='"+spaces+"']",board)?.scrollIntoView({block:"nearest",inline:"center"});
        signal("addspace");
      }
      return;
    case "assignSpace":assignToDesktop(arg);return;
    case "setWall":applyWallpaper("picture-"+arg);return;
    case "rmspace":removeSpace(Number(arg));showBoard("mission");return;
    case "split":choosePartner(w,arg);return;
    case "arrange":applyArrangement(arg,w);return;
    case "replaceSplit":choosePartner(w,w.side,true);return;
    case "splitAlone":separateFull(w);return;
    case "splitDesktop":leaveFull(w,true);save();signal("splitDesktop",w.app);return;
    case "pair":pairWith(arg);return;
    case "swapSplit":swapSplit(w);return;
    case "stacks":toggleStacks();return;
    case "pileBy":
      data.prefs.pileBy=arg;expandedPiles.clear();selectFiles(null,[]);syncFiles();signal("pileBy",arg);return;
    case "pile":togglePile(arg);return;
    case "desktop":toggleDesktop();return;
    case "shot":startShot(arg);return;
    case "shotPreview":{
      byId("shot-thumbnail").hidden=true;
      const w=launch("preview",{file:arg,another:true});
      photoAction("editPicture",null,w);photoAction("markup",null,w);
      return;
    }
    case "cancelShot":cancelCountdown();return;
    case "close":closeWin(w);return;
    case "nextWindow":case "prevWindow":{
      const same=[...wins.values()].filter(win=>win.app===active&&visible(win));
      if(same.length>1){
        const change=action==="nextWindow"?1:-1;
        focusWin(same[(same.indexOf(front)+change+same.length)%same.length]);
        signal("cycle",active);
      }
      return;
    }
    case "saveas":if(w?.app==="text")saveText(w,true);return;
    case "closeTab":if(w)closeTab(w);return;
    case "min":minWin(w);return;
    case "unmin":
      if(el&&stage.contains(el))signal("stage",wins.get(arg)?.app);
      restoreWindow(arg);
      return;
    case "hide":hideApp();return;
    case "quit":quitApp();return;
    case "full":layout("full",w);return;
    case "tile":layout(arg==="reset"?"":arg,w);return;
    case "stack":
      openItem(arg,null);
      if(matchPage>=0&&pdfRecord(front)){
        showPdfPage(front,matchPage);
        if(front.state.file==="weekendGuide")signal("spotOpened",matchPage+1);
      }
      return;
    case "reveal":reveal(arg);return;
    case "spotAction":runSpotAction(arg);return;
    case "spotSettings":launch("settings",{page:arg});return;
    case "spotSite":browse(launch("safari"),arg);return;
    case "recall":recallClip(Number(arg));return;
    case "noteOpen":launch("notes",{note:arg,recentlyDeleted:false});return;
    case "mailOpen":{
      const m=data.mail[arg];
      if(!m)return;
      m.read=true;
      launch("mail",{mail:Number(arg),compose:false,box:m.deleted?"deleted":m.sent?"sent":"inbox"});
      signal("noticeRead","mail");return;
    }
    case "downloads":showStack("downloads");return;
    case "stackFolder":showStack(...arg.split("@"));return;
    case "stackFinder":go(null,arg);return;
    case "folderPref":setFolderPref(arg);return;
    case "bin":go(null,"trash");return;
    case "go":
      if(oldPop==="download-stack")go(null,arg);
      else go(w?.app==="finder"?w:null,arg);
      return;
    case "minAll":{
      const app=active;
      for(const win of [...wins.values()].filter(win=>win.app===app&&!win.min&&!immersed(win)))minWin(win);
      signal("minimizedAll",app);return;
    }
    case "newwin":launch(["text","terminal"].includes(active)?active:"finder",{another:true});return;
  }
  if(w?.state.webApp&&["bookmark","snew","reopen","snext","sprev","spanel","readlater","visit"].includes(action))w=normalBrowser(w.state.webApp);
  if(action==="formatMenu"){
    menuFor(el,textFormatItems(),"menu",true);return;
  }
  if(attachmentCommands(action,arg,w,el))return;
  if(fileQuickAction(action,w))return;
  if(transferAction(action,w))return;
  if(pdfCommand(w,action,arg,el))return;
  if(widgetAction(action,arg,oldPop))return;
  if(mailCommand(w,action,arg))return;
  if(safariCollectionCommand(action,arg,w,el))return;
  if(safariCommand(action,arg,w))return;
  if(phraseAction(action,arg,w,el))return;
  if(noteCommand(action,arg,w,el))return;
  if(folderAction(action,arg,w,el))return;
  if(rulerCommand(action,w)||fontCommand(action,w))return;
  if(formatAction(action,arg,w))return;
  if(menuAction(action,arg,w,el))return;
  if(captureAction(action,arg))return;
  if(workflowAction(action,arg,w))return;
  if(interactionAction(action,arg,w,el))return;
  if(personalizeAction(action,arg,w))return;
  if(finderInfoAction(action))return;
  if(sharedFolderAction(action,w))return;
  if(toolbarCommand(action,arg,w))return;
  if(finderPathAction(action,arg,w))return;
  if(finderSearchAction(action,arg,w))return;
  if(finderTagAction(action,arg,w,el))return;
  if(finderViewAction(action,arg,w,el))return;
  if(organizeAction(action,arg,w))return;
  if(keyPreferencesAction(action,arg)||runService(action))return;
  if(documentStateCommand(action,arg,w))return;
  if(filePanelAction(action,arg))return;
  if(documentAction(action,arg,w))return;
  if(utilityAction(action,arg,w))return;
  if(recoveryAction(action,arg,w,el))return;
  if(continuityAction(action,arg,w))return;
  if(photoAction(action,arg,w))return;
  if(storeAction(action,arg,w))return;
  if(desktopAction(action,arg,w,el))return;
  if(challengeCommand(action,arg))return;
  if(classAction(action,arg,w))return;
  if(!w&&action==="browserSettings")return browserSettings();
  if(!w&&action==="page")return launch("settings",{page:arg});
  if(!w&&action==="addNoteFolder")return folderAction(action,arg,launch("notes"),el);
  if(!w&&["newnote","snew","compose","addtask","save","bookmark","reopen","event","readlater","sprev","snext","spanel","visit","overview","planSearch","calView","newPlanGroup","month","goDate","calTasks","calSidebar","planUndo","planRedo"].includes(action)){
    w=launch(active);
  }
  if(scheduleCommand(action,arg,w,el))return;
  if(appAction(action,arg,w)){
    if(modalType==="finder-prefs"&&action==="toggle"){
      el.setAttribute("aria-checked",String(data.prefs[arg]));
      if(arg==="showExtensions")syncFiles();
    }
    if(oldPop==="control"&&["toggle","theme"].includes(action)){
      if(training)closePop();
      else controls();
    }
    return;
  }
  fileAction(action,arg,w);
  if(fromHelp)signal("helpCommand",action,chosen[0]);
}
let tileTimer;
document.addEventListener("pointerdown",e=>{
  const target=e.target;
  if(target.closest("#coach button")){
    e.preventDefault();return;
  }
  if(popupType==="download-stack"&&stackTarget(pop.dataset.anchor)?.contains(target)){
    target.closest("button").dataset.closing="true";closePop();return;
  }
  if(!pop.hidden&&target.closest("#bar [data-do=control],#bar [data-do=notifications]")?.dataset.do===popupType){
    closePop();
    target.closest("button").dataset.closing="true";
    return;
  }
  if(!pop.hidden&&!pop.contains(target)&&target===desktop){
    closePop();
    suppressPeek=true;
    window.addEventListener("pointerup",()=>setTimeout(()=>suppressPeek=false,0),{once:true});
  }
  if(!pop.contains(target)&&!subMenu.contains(target)&&!target.closest("[data-do^='bar:']")&&!target.closest("[data-do=hint]"))closePop();
  if(modalType==="window"&&shade.contains(target)){
    crop=shotWindowAt(e);
    if(crop)capture();
    return;
  }
  if(modalType==="region"&&shade.contains(target)){
    drawRegion(e);return;
  }
  if(modalType==="frame"&&shade.contains(target)&&!target.closest(".capture-panel")){
    resizeFrame(e);return;
  }
  if(target===shade&&!["locked","sleep","poweredOff","starting"].includes(modalType)){
    route("dismiss");return;
  }
  if(target===board||target.closest("#board")&&!target.closest("[data-do]")){board.hidden=true;return;}
  if(target.closest("#coach header")&&!target.closest("button")){
    delete coach.dataset.autoMoved;
    const x=coach.offsetLeft,y=coach.offsetTop;
    drag(e,(dx,dy)=>{
      Object.assign(coach.style,{left:x+dx+"px",top:y+dy+"px",bottom:"auto",right:"auto"});keepCoach();
    });
    return;
  }
  if(e.pointerType==="touch"&&directTouch?.points.size>1)return;
  const w=getWin(target);
  if(w) {
    focusWin(w);
    if(target.matches(".preview-divider"))resizePreview(e,w);
    else if(target.matches(".side-handle"))resizeSidebar(e,w);
    else if(target.dataset.edge)dragWindow(e,w,target.dataset.edge);
    else if((e.ctrlKey||e.metaKey)&&target.matches(".titlebar b")&&showDocumentPath(w,target)){
      e.preventDefault();return;
    }
    else if(target.closest(".titlebar")&&!target.closest("button,input,label"))dragWindow(e,w);
  }else if(desktop.contains(target)){
    focusWin(null);
    if(!target.closest(".item"))selectFiles(null,[]);
  }
  if(target.closest(".filearea")&&!target.closest(".item,.file-preview,[data-do]"))selectFiles(w,[]);
  if(!e.button&&e.pointerType!=="touch"&&target.matches("#desktop,.filearea"))dragSelection(e,w||null);
});
document.addEventListener("click",e=>{
  const target=e.target;
  if(e.pointerType==="touch"&&performance.now()<ignoreTouchClickUntil)return;
  if(target===desktop&&data.prefs.expose&&topWin()&&!chosen.length&&!suppressPeek){
    toggleDesktop();
  }
  const btn=target.closest("[data-do]");
  if(ignoreMenuClick&&btn?.dataset.do.startsWith("bar:")&&e.detail>0)return;
  if(btn?.dataset.closing){delete btn.dataset.closing;return;}
  if(btn&&!btn.disabled){
    if(btn.dataset.do.startsWith("openDownload:")&&e.detail===1){
      $(".web-download-row .selected",pop)?.classList.remove("selected");
      btn.classList.add("selected");return;
    }
    if(!btn.closest("#desktop")&&btn.dataset.do!=="desktop"&&!btn.dataset.do.startsWith("widgetCheck:"))document.body.classList.remove("peek");
    if(btn.dataset.do==="quick-rotate"&&e.altKey){quickCommand("quick-rotate","right");return;}
    if(e.altKey&&btn.dataset.do==="addCondition"){route("addConditionGroup",getWin(btn));return;}
    if(modifiedClick(btn,e))return;
    if(e.altKey&&btn.dataset.do.startsWith("expandFolder:"))return toggleFolderRow(getWin(btn),btn.dataset.do.slice(13),undefined,true);
    const previewId=btn.closest(".file-preview")?.dataset.previewId;
    if(previewId&&!chosen.includes(previewId))selectFiles(getWin(btn),[previewId]);
    route(btn.dataset.do,getWin(target)||front,btn);
    return;
  }
  const file=target.closest(".item[data-id]");
  if(file&&!target.closest("input"))pickFile(e,getWin(file)||null,file);
});
document.addEventListener("dblclick",e=>{
  const edge=e.target.dataset.edge,win=getWin(e.target);
  if(edge&&win&&!immersed(win)){
    const el=win.el,box=maxRect(win);
    const left=edge.includes("l"),top=edge.includes("t"),right=edge.includes("r"),bottom=edge.includes("b");
    const x=left||e.altKey&&(left||right)?box.x:el.offsetLeft;
    const y=top||e.altKey&&(top||bottom)?box.y:el.offsetTop;
    const farX=right||e.altKey&&(left||right)?box.x+box.width:el.offsetLeft+el.offsetWidth;
    const farY=bottom||e.altKey&&(top||bottom)?box.y+box.height:el.offsetTop+el.offsetHeight;
    win.mode="";win.positioned=true;
    win.rect={x,y,width:farX-x,height:farY-y};
    arrange();save();return;
  }
  const task=e.target.closest(".task-body");
  if(task){
    const w=getWin(task);
    openPlanEditor(w,true,data.reminders.find(t=>t.id===w.state.taskId));return;
  }
  const item=e.target.closest(".item");
  if(item?.dataset.id&&!e.target.closest("input")){
    document.body.classList.remove("peek");
    const id=item.dataset.id,w=getWin(item);
    if(e.altKey&&w&&virtualItem(id)?.kind==="folder"){
      launch("finder",{another:true,folder:id});
      closeWin(w);signal("replaceFolder",id);
    }else if(w?.state.noToolbar&&virtualItem(id)?.kind==="folder")launch("finder",{another:true,folder:id});
    else if((e.ctrlKey||e.metaKey)&&virtualItem(id)?.kind==="folder")openFolderSeparately(w,id);
    else openItem(id,w||null);
  }
  else if(e.target.closest(".titlebar")&&!e.target.closest("button,input,label")){
    const w=getWin(e.target);
    if(data.prefs.doubleTitle==="min")minWin(w);
    if(data.prefs.doubleTitle==="fill")layout("fill",w);
  }
});
document.addEventListener("contextmenu",e=>{
  e.preventDefault();
  const target=e.target,w=getWin(target)||null,file=target.closest(".item");
  if(editContextMenu(e))return;
  const favorite=target.closest("[data-favorite]");
  if(favorite){
    const id=favorite.dataset.favorite;
    const menu=data.smart?.[id]?[["smart:"+id,"编辑智能文件夹…"],["smartRemove:"+id,"移除智能文件夹"]]:
       [["favoriteOpen:"+id,"打开"],["sidebarRemove:"+id,"从边栏中移除"]];
    menuAt(e.clientX,e.clientY,menu);return;
  }
  const appointment=target.closest("[data-appointment]");
  if(appointment){
    const key=appointment.dataset.appointment;
    const selected=data.events[key.split("@")[0]];
    const calendars=data.calendars.map(g=>["eventCalendar:"+key+"@"+g.id,(selected.calendar===g.id?"✓　":"　　")+g.name]);
    menuAt(e.clientX,e.clientY,[["editEvent:"+key,"编辑日程…","⌘E"],null,["","移到日历","",true],...calendars,null,["deleteEvent:"+key,recurring(selected)?"删除此次日程":"删除"]]);
    return;
  }
  if(file||target.closest("#desktop,.filearea")){
    if(file?.dataset.id&&!chosen.includes(file.dataset.id))selectFiles(w,[file.dataset.id]);
    menuAt(e.clientX,e.clientY,fileMenu(w,file?.dataset.id));
  }
  const btn=target.closest("#dock button");
  if(btn) dockMenu(btn,e);
  const widget=target.closest("[data-widget]");
  if(widget&&widget.dataset.place!=="gallery")widgetMenu(widget,e.clientX,e.clientY);
  if(target.closest(".traffic [data-do=full]")){focusWin(w);tilePicker(target.closest("button"));}
});
document.addEventListener("pointerover",e=>{
  const full=e.target.closest(".traffic [data-do=full]");
  if(full&&!modalType&&!popupType){
    clearTimeout(tileTimer);
    tileTimer=setTimeout(()=>{
      if(full.matches(":hover")&&full.isConnected&&!modalType&&!popupType&&board.hidden){
        focusWin(getWin(full));tilePicker(full);
      }
    },420);
  }
  const btn=e.target.closest("#bar [data-do^='bar:']");
  if(btn&&popupType==="bar"&&!btn.classList.contains("pressed"))barMenu(btn.dataset.do.split(":")[1]);
});
window.addEventListener("resize",()=>{closePop();arrange();drawDock();keepCoach();avoidLessonTarget();});
function actionFromKey(e,key,cmd,typing) {
  const w=front,app=active;
  if(e.key==="F3")return e.shiftKey?"appWindows":"mission";
  if(e.key==="F4"&&!e.altKey)return "spot";
  if(e.key==="F10")return "hostfull";
  if(e.key==="F11")return "desktop";
  if(cmd){
    if(app==="finder"&&e.shiftKey&&(e.code==="Period"||e.key==="."))return "hiddenItems";
    if(app==="finder"&&!typing&&key==="y")return e.altKey?"quickSlideshow":"look";
    if(app==="finder"&&!typing&&key==="arrowup"&&e.altKey)return "parentWindow";
    if(app==="finder"&&!typing&&key==="arrowdown"&&e.altKey)return "openAndClose";
    if(app==="finder"&&!typing&&key==="backspace"&&e.shiftKey)return "empty";
    if(app==="finder"&&e.altKey&&!typing&&key==="i")return "summaryInfo";
    if(app==="finder"&&e.altKey&&!typing&&/^[1-7]$/.test(key))return "label:"+(Number(key)-1);
    if(app==="finder"&&e.altKey&&key==="c"&&!typing)return "copyPath";
    if(w&&app==="finder"){
      if(e.altKey&&key==="p")return "pathToggle";
      if(key==="/")return "statusToggle";
      if(e.shiftKey&&key==="p")return "previewToggle";
      if(e.shiftKey&&!e.altKey&&key==="t")return "tabToggle";
    }
    if(key==="r"&&["preview","photos"].includes(app)&&w?.state.file)return "rotate";
    if(key===","&&app==="settings")return "page:general";
    if(app==="safari"&&!w&&key==="n")return e.shiftKey?"safariWindow:private":"safariWindow";
    if(app==="finder"&&!typing&&key==="k")return e.shiftKey?"go:network":"connectServer";
    if(key==="e"&&app==="finder"&&data.shareMounted&&(onShare(currentDir(w))||chosen[0]==="workshare"))return "ejectShare";
    if(key==="e"&&app==="finder"&&data.mounted)return "eject";
    if(e.altKey&&key==="q")return "lock";
    if(e.shiftKey&&key==="q")return "power:signout";
    if(key===","&&app==="finder")return "finderPrefs";
    if(["notes","text"].includes(app)&&w&&!e.altKey&&["b","i","u"].includes(key))return "style:"+key;
    if(app==="text"&&w&&key==="f")return "findText";
    if(["text","preview"].includes(app)&&key==="o")return "openDoc";
    if(e.code==="Backquote")return e.shiftKey?"prevWindow":"nextWindow";
    if(e.shiftKey&&key==="s"&&active==="text")return "saveas";
    if(e.shiftKey&&key==="w")return "close";
    if(e.altKey) {
      if(key==="d")return "toggle:autoDock";
      if(key===" ")return "characterPanel";
      if(key==="w")return "closeAll";
      if(key==="m")return "minAll";
      if(key==="h")return "hideOthers";
      if(key==="a"&&app==="finder")return "alias";
      if(key==="n"&&app==="finder")return "groupFiles";
      if(key==="t"&&app==="finder")return e.shiftKey||!chosen.length?"toolbarVisibility":"sidebarAdd";
      if(key==="0"&&app==="finder")return "stacks";
      if(key==="escape")return "force";
      if(key==="f")return "full";
      if(!typing&&app==="finder")return {v:"movehere",l:"go:downloads",s:"sidebar"}[key];
    }
    if(e.shiftKey){
      if(app==="mail"&&w?.state.compose&&key==="a")return "attachFile";
      if(app==="notes"&&key==="n")return "addNoteFolder";
      if(["3","4","5"].includes(key))return "shot:"+({"3":"all","4":"region","5":"options"})[key];
      if(key==="z"&&!typing)return "redo";
      if(app==="safari"){
        if(e.code==="Backslash")return "overview";
        if(key==="d")return "readlater";
        if(key==="t")return "reopen";
      }
      if(app==="finder")return {n:"newfolder",i:"go:cloud",c:"go:drive",f:"go:recent",u:"go:utilities",r:"go:airdrop",g:"goto",a:"go:apps",h:"go:home",o:"go:documents",d:"go:desktop"}[key];
      return;
    }
    const global={" ":"spot",tab:"switch",w:"closeTab",q:"quit",m:"min",h:"hide",",":"dock:settings"};
    if(global[key])return global[key];
    if(key==="arrowup"&&!typing)return app==="finder"&&w?"up":"mission";
    if(app==="terminal"&&key==="t")return "terminalTab";
    if(key==="n")return ({contacts:"personNew",shortcuts:"newWorkflow",terminal:"newwin",notes:"newnote",mail:"compose",reminders:"addtask",calendar:"event:"+(w?.state.day||today()),safari:"snew",text:"newwin",finder:"newwin"})[app];
    if(key==="s"&&app==="mail"&&w?.state.compose)return "saveMail";
    if(key==="s"&&app==="text")return "save";
    if(app==="safari"){
      const nav={t:"snew","[":"sprev","]":"snext",r:"sreload",d:"bookmark"};
      if(nav[key])return nav[key];
    }
    if(!typing&&app==="finder"){
      return {o:"openfile",r:"original",arrowdown:"openfile",i:"info",a:"selectall",c:"copy",v:"paste",d:"duplicate",z:"undo",backspace:"trash",delete:"trash",t:"newtab","1":"view:icons","2":"view:list","3":"view:columns","4":"view:gallery",j:"showOptions","[":"back","]":"forward"}[key];
    }
  }
  if(!typing&&app==="finder"){
    if(key==="enter")return "rename";
    if(key===" ")return "look";
  }
}
function shortcut(e) {
  if(e.isComposing||e.keyCode===229)return;
  const key=e.code.startsWith("Key")?e.code.slice(3).toLowerCase():e.code.startsWith("Digit")?e.code.slice(5):e.key.toLowerCase();
  const cmd=e.ctrlKey||e.metaKey;
  const typing=e.target.matches("input,textarea,[contenteditable=true]");
  const run=action=>{e.preventDefault();route(action);};
  if(recording&&cmd&&e.key==="Escape"){e.preventDefault();stopRecording();return;}
  if(!modalType&&active==="finder"&&front){
    if(!popupType&&key==="escape"&&(tabOf(front).showRules||folderIsSearching(tabOf(front)))&&!e.target.matches(".rename"))return run("closeSearch");
    if(!cmd&&e.target.matches(".search-where select"))return;
    if(cmd&&key==="r"&&!typing&&chosen.length&&data.files[chosen[0]]&&(folderIsSearching(tabOf(front))||data.smart?.[currentDir(front)]||currentDir(front)==="recent"||tagIndex(currentDir(front))>=0))return run("revealResult");
  }
  if(key==="escape"&&shotCountdown){cancelCountdown();return;}
  if(popupType&&key==="escape"){
    e.preventDefault();
    if(popupType==="control-detail"&&$("[data-control-detail][data-back=true]",pop)){controls();return;}
    if(popupType==="address-choices"&&e.target.matches(".address")){e.target.value=e.target.defaultValue;e.target.blur();}
    if(!subMenu.hidden)closeSubMenu();
    else closePop();
    return;
  }
  if(stackKeys(e,key))return;
  if(popupType==="tile-menu"&&["arrowleft","arrowright","arrowup","arrowdown","enter"].includes(key)){
    e.preventDefault();
    const current=$(".current",pop);
    if(key==="enter")current?.click();
    else{
      const columns=current?.closest(".tiles-many")?5:current?.closest(".tiles-one")?4:1;
      const stride=["arrowup","arrowdown"].includes(key)?columns:1;
      cycle(pop,["arrowleft","arrowup"].includes(key)?-stride:stride);
      previewTileCommand({target:$(".current",pop)});
    }
    return;
  }
  if(popupType&&menuKeys(e,key))return;
  if(modalType){
    if(modalType==="web-download"&&key==="enter"&&!e.target.matches("[data-do=dismiss]")){e.preventDefault();route("webAccept");return;}
    if(modalType==="organize"&&key==="enter"&&e.target.matches("input")){e.preventDefault();$(".primary",shade)?.click();return;}
    if(modalType==="font-panel"&&cmd&&key==="t")return run("dismiss");
    if(modalType==="folder-display"&&cmd&&key==="j")return run("dismiss");
    if(modalType==="inspector"&&key==="enter"&&e.target.matches("input[name=fileName]"))return run("applyInfo");
    if(modalType==="inspector"&&cmd&&["i","w"].includes(key))return run("dismiss");
    if(modalType==="act-inspector"&&activityProKey(e,key,cmd,front))return;
    if(modalType==="writing-tools"&&typeof siriKey==="function"&&siriKey(e,key,cmd))return;
    if(powerKeys(e,key))return;
    if(modalType==="edit-phrase"&&key==="escape"){
      e.preventDefault();phraseSheet(Number($("form",shade).dataset.index));return;
    }
    if(modalType==="print-dialog"&&key==="escape"&&!$(".print-save",shade).hidden){
      e.preventDefault();$(".print-back",shade).click();return;
    }
    if(modalType==="export-sheet"&&key==="enter"&&e.target.matches("input")){e.preventDefault();$("form",shade).requestSubmit();return;}
    if(modalType==="plan-editor"&&key==="enter"&&shade.contains(e.target)&&!e.target.matches("textarea,button,select,input[type=date],input[type=time]")){
      e.preventDefault();savePlan();return;
    }
    if(modalType==="disk"&&cmd&&["e","w"].includes(key))return run(key==="e"?"eject":"dismiss");
    if(key===" "&&modalType==="region"&&drawingRegion){e.preventDefault();movingRegion=true;return;}
    if(key==="enter"&&modalType==="frame"){e.preventDefault();confirmFrame();return;}
    if(key===" "&&["region","window"].includes(modalType)){
      e.preventDefault();startShot(modalType==="window"?"region":"window");return;
    }
    if(modalType==="document-picker"&&pickerKey(e,key,cmd))return;
    if(key==="escape"&&modalType==="quick"&&viewer&&(viewer.grid||viewer.full)){
      e.preventDefault();quickCommand(viewer.grid?"quick-grid":"quick-full");return;
    }
    if(key==="escape"&&modalType!=="locked")return run("dismiss");
    if(modalType==="locked"&&["enter"," "].includes(key))return run("dismiss");
    if(modalType==="spot"){
      spotKeys(e,key,cmd);
    }else if(modalType==="quick"&&viewer){
      quickKey(e,key,cmd);
    }
    return;
  }
  if(cmd&&key==="f2"){
    e.preventDefault();barMenu("apple");cycle(pop,1);return;
  }
  if(handleMenuNavigation(e,key,cmd))return;
  if(!board.hidden){
    handleBoardKey(e,key);
    return;
  }
  if(e.altKey&&!cmd&&!e.shiftKey&&e.code==="Space"&&(!typing||e.target.dataset?.input==="siriPrompt"))return run("siriToggle");
  if(typeof siriKey==="function"&&siriKey(e,key,cmd))return;
  if(front?.app==="settings"&&settingsKey(e,key,cmd))return;
  if(front?.app==="activity"&&activityProKey(e,key,cmd,front))return;
  if(front?.app==="calculator"&&!(key==="escape"&&document.body.classList.contains("peek"))&&calculatorProKey(e,key,cmd,front))return;
  if(cmd&&!e.altKey&&!e.shiftKey&&key==="p")return run("printDocument");
  if(cmd&&front&&["notes","text"].includes(active)&&!e.altKey){
    if(key==="t"&&!e.shiftKey)return run("fonts");
    if(active==="text"&&key==="r")return run("textRuler");
    if(active==="text"&&key==="t"&&e.shiftKey)return run($(".editor.rich",front.el)?"removeFormat":"makeRich");
    if(active==="text"&&key==="k")return run("textLink");
    if(key==="="||key==="+")return run("typeLarger");
    if(key==="-")return run("typeSmaller");
    if(active==="text"&&key==="z"&&e.target.isContentEditable)return run(e.shiftKey?"redo":"undo");
  }
  if(active==="notes"&&front&&noteKeys(front,e,key,cmd)){e.preventDefault();return;}
  if(pdfShortcut(front,e,key,cmd,typing)){e.preventDefault();return;}
  if(planShortcuts(e,key,cmd,typing))return;
  if(safariShortcut(e,key,cmd)){e.preventDefault();return;}
  if(cmd&&e.shiftKey&&["BracketLeft","BracketRight"].includes(e.code)&&tabGroup(front)){
    e.preventDefault();
    cycleTab(e.code==="BracketRight"?1:-1);
    return;
  }
  if(cmd&&key==="tab"){
    e.preventDefault();
    switcherPanel(e.shiftKey?-1:1);
    return;
  }
  if(cmd&&!typing&&key==="arrowdown"&&active!=="finder")return run("appWindows");
  if(key==="escape"){
    if(front?.app==="terminal"&&typeof terminalProEscape==="function"&&terminalProEscape(e,front))return;
    if(front?.app==="text"&&front.state.finding)return run("endFind");
    if(front?.state.edit&&["photos","preview"].includes(front.app))return run("discardPicture");
    if(document.body.classList.contains("peek"))toggleDesktop();
    else if(immersed(front))run("full");
    else if(typing)e.target.blur();
    else if(active==="finder")selectFiles(front,[]);
    return;
  }
  if(e.target.isContentEditable&&handleRichKeys(e,e.target))return;
  if(cmd&&key==="v"&&typing&&!e.shiftKey&&(pastePracticeClip(e.target)||pasteHandoff(e.target))){e.preventDefault();return;}
  if(cmd&&key==="l"&&front?.app==="safari"){e.preventDefault();selectAddress(front);return;}
  if(cmd&&key==="f"&&!e.altKey&&front?.app==="finder")return run("startSearch");
  if(cmd&&["arrowleft","arrowright"].includes(key)&&!typing){e.preventDefault();changeSpace(space+(key==="arrowleft"?-1:1));return;}
  if(e.target.matches(".find-row input")&&key==="enter"){return run(e.shiftKey?"findPrevious":"findNext");}
  if(front?.app==="terminal"&&terminalProKey(e,key,cmd,front))return;
  if(!cmd&&!typing&&!e.altKey&&!popupType&&active==="finder"&&e.key.length===1&&e.key!==" "&&selectByPrefix(e.key)){
    e.preventDefault();return;
  }
  if(typing&&key==="enter"&&e.target.dataset.input==="courseSearch"){
    e.preventDefault();$("[data-lesson]:not([hidden])",e.target.closest(".class-page"))?.click();return;
  }
  if(typing&&key==="enter"&&e.target.tagName==="INPUT"&&!e.target.classList.contains("rename")){
    e.preventDefault();enterField(e.target,getWin(e.target));return;
  }
  if(!cmd&&(key==="enter"||key===" ")&&e.target.matches("button:focus-visible:not(.item)")&&!chosen.length)return;
  if(!cmd&&!typing&&active==="music"&&key===" ")return run("music");
  if(cmd&&!typing&&key==="f"&&active==="finder"&&!front){
    e.preventDefault();
    const w=launch("finder");route("startSearch",w);return;
  }
  if(!cmd&&!typing&&key.startsWith("arrow")&&active==="finder"){
    e.preventDefault();
    if(treeKey(front,key,e.altKey))return;
    if(front?.state.view==="columns"&&key==="arrowleft"){route("up");return;}
    if(front?.state.view==="columns"&&key==="arrowright"&&virtualItem(chosen[0]||"")?.kind==="folder"){route("openfile");return;}
    moveChoice(key,e.shiftKey);return;
  }
  if(!cmd&&!typing&&!front?.state.edit&&front?.state.file&&["photos","preview"].includes(front.app)&&key.startsWith("arrow"))return run(key==="arrowleft"?"previous":"next");
  if(training&&!typing)guideKey(e,key,cmd);
  const action=actionFromKey(e,key,cmd,typing);
  if(action)return run(action);
  if(cmd&&!typing&&key==="x"&&active==="finder"){e.preventDefault();toast("移动文件先按 ⌘C，到目的地再按 ⌥⌘V。");}
}
function moveChoice(key,extend=false) {
  const w=front?.app==="finder"?front:null;
  const list=contents(w);
  if(!list.length)return;
  const tab=w&&tabOf(w);
  const last=tab&&chosen.includes(tab.last)?tab.last:chosen[0];
  const i=list.findIndex(([id])=>id===last);
  const items=$$(".item",fileRoot(w));
  const across=items.length?items.filter(item=>item.offsetTop===items[0].offsetTop).length:1;
  let delta=["arrowleft","arrowup"].includes(key)?-1:1;
  if(w?.state.view==="icons"&&["arrowup","arrowdown"].includes(key))delta*=Math.max(1,across);
  if(!w&&["arrowleft","arrowright"].includes(key)){
    const rows=items.filter(item=>item.offsetLeft===items[0]?.offsetLeft).length;
    delta*=-Math.max(1,rows);
  }
  const next=i<0?0:clamp(i+delta,0,list.length-1);
  const id=list[next][0];
  const anchor=tab&&chosen.includes(tab.anchor)?tab.anchor:chosen[0];
  if(extend&&i>=0){
    const start=list.findIndex(([key])=>key===anchor);
    selectFiles(w,list.slice(Math.min(start,next),Math.max(start,next)+1).map(([key])=>key));
    if(tab)Object.assign(tab,{anchor,last:id});
  }else selectFiles(w,[id]);
  items.find(item=>item.dataset.id===id)?.scrollIntoView({block:"nearest",inline:"nearest"});
}
let siriFnPending=false;
window.addEventListener("keydown",e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==="F6"){
    if(!e.repeat&&!modalType&&board.hidden&&!e.ctrlKey&&!e.altKey&&!e.shiftKey)siriFnPending=true;
    else if(e.ctrlKey||e.altKey||e.shiftKey)siriFnPending=false;
  }else if(siriFnPending)siriFnPending=false;
},true);
window.addEventListener("keyup",e=>{
  if(e.key==="F6"&&siriFnPending){
    siriFnPending=false;
    if(!modalType&&board.hidden&&typeof toggleSiri==="function")toggleSiri();
  }
},true);
window.addEventListener("blur",()=>{siriFnPending=false;});
window.addEventListener("keydown",shortcut);
window.addEventListener("keyup",e=>{
  if(!board.hidden&&board.className==="switch"&&["Control","Meta"].includes(e.key)){
    const app=$(".current",board)?.dataset.app;
    board.hidden=true;
    if(app)switchTo(app,e.altKey);
  }
});
function tickBarClock(){
  if(document.hidden)return;
  const el=barClockEl&&barClockEl.isConnected?barClockEl:(barClockEl=$(".clock",bar));
  if(el){
    const text=clockText();
    if(text!==lastBarClock){
      lastBarClock=text;
      el.textContent=text;
    }
  }
  const d=today();
  if(d!==lastBarDate&&d!==bar.dataset.date){drawBar();refreshPlans();}
}
setInterval(tickBarClock,1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tickBarClock();});
function startDesktop(){
  // At this point Finder's naming helpers are available for both storage formats.
  if(!data.hasGuide){
    const guide=samplePdf();
    guide.name=uniqueName(guide.name,"documents");
    data.files.weekendGuide??=guide;
    data.hasGuide=true;
  }
  preparePlans();startSpaces();
  for(const [key,record] of Object.entries(challengeSaves)){
    if(!challenges[key]||!record?.data?.files||record.challenge!==Number(key))delete challengeSaves[key];
  }
  for(const key of Object.keys(lessonsOnHold)){
    const record=lessonsOnHold[key];
    if(!record?.data?.files||!lessons[record.index]?.[4][record.step])delete lessonsOnHold[key];
  }
  pausedLesson=lessonsOnHold[pausedLesson?.index]||Object.values(lessonsOnHold)[0]||null;
  for(const draft of data.drafts||[]){
    const {text,rich}=typeof draft==="string"?{text:draft}:draft;
    const name=rich?.includes("data-doc-image")?"未命名.docx":"未命名.txt";
    data.files[uid()]={name:uniqueName(name,"documents"),parent:"documents",kind:"text",text,rich,date:Date.now()};
  }
  data.drafts=[];
  storageReady=true;
  restoreAudioRoutes();refreshTimedSettings();applySettings();
  desktop.innerHTML=fileList(null);
  loadShots();
  restoreLogin();
  drawWidgets();
  if(typeof liveAllowed==="function"&&liveAllowed())onlineWeb=true;
  if(typeof syncHostBridge==="function")syncHostBridge();
  if(typeof maybeShowSetupAssistant==="function")maybeShowSetupAssistant();
  saved=null;
}
if(saved?.large)restoreLargeSnapshot(saved);
else startDesktop();
