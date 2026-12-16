"use strict";

const statusPrefs={"statusPane:bluetooth":"showBluetooth","statusPane:sound":"showSound","statusPane:display":"showDisplay",backupMenu:"showBackup","learn:catalog":"showTutor",keyboard:"showInput",battery:"showBattery",wifi:"showWifi"};
const defaultStatusOrder=["backupMenu","learn:catalog","keyboard","battery","statusPane:display","statusPane:sound","statusPane:bluetooth","wifi","spot","control"];
let menuPressed=null,ignoreMenuClick=false,statusDrag=null,pendingLoginItems=false;
function menuTitles(){
  const names={app:nameOf(active),file:"文件",edit:"编辑",view:"显示"};
  if(active==="finder")names.go="前往";
  if(active==="safari")Object.assign(names,{visits:"历史记录",favorites:"书签"});
  if(["text","notes"].includes(active))names.format="格式";
  if(active==="terminal")names.terminalWindow="Shell";
  if(active==="calculator")names.calcConvert="换算";
  if(pdfRecord(front))names.pdf="工具";
  else if(active==="photos"||active==="preview")names.photo="图像";
  if(active==="music")names.playback="播放";
  return {...names,window:"窗口",help:"帮助"};
}
function statusItems(p){
  const hb=typeof liveHostBattery==="function"?liveHostBattery():null;
  const batPct=hb?hb.percent:100;
  const batLabel=hb?`电池 ${batPct}%${hb.charging?"（正在充电）":""}`:"电池";
  const buttons={
    backupMenu:button("backupMenu","时间机器","history","","backup-icon"),
    "learn:catalog":button("learn:catalog","Mac 课堂 · 课程目录","graduation-cap","","small-status"),
    keyboard:sourceButton(),battery:button("battery",batLabel,"",`${p.batteryNumber?batPct+"%":""}<i class="battery-level"${hb?` style="--bat:${batPct}%"`:""}></i>`,"small-status"),
    wifi:button("wifi","无线局域网",practiceOnline()?"wifi":"wifi-off"),
    "statusPane:sound":button("statusPane:sound","声音",volumeGlyph()),
    "statusPane:display":button("statusPane:display","显示器","monitor"),
    "statusPane:bluetooth":button("statusPane:bluetooth","蓝牙","bluetooth","",p.bluetooth?"":"inactive-radio"),
    spot:button("spot","聚焦搜索  ⌘空格","search"),
    control:button("control","控制中心","",'<span class="controlglyph"><i></i><i></i></span>')
  };
  const order=statusOrder();
  const visible=order.filter(key=>!statusPrefs[key]||p[statusPrefs[key]]);
  const focus=p.focus?button("statusPane:focus",focusLabel(),focusModes()[p.focusMode]?.glyph||"moon","","focus-indicator"):"";
  const siriBtn=button("siriToggle","Siri 与 Apple 智能  ⌥空格 / F6","",'<span class="siri-bar-orb" aria-hidden="true"></span>',"siri-bar-btn");
  return focus+visible.map(key=>buttons[key]).join("")+siriBtn;
}
document.addEventListener("pointermove",e=>{
  if(!document.body.classList.contains("hide-menu"))return;
  if(e.clientY>36){
    if(bar.classList.contains("edge-open"))bar.classList.remove("edge-open");
  }else if(e.clientY<=2&&!e.buttons&&!modalType&&board.hidden){
    if(!bar.classList.contains("edge-open"))bar.classList.add("edge-open");
  }
});
window.addEventListener("blur",()=>{if(bar.classList.contains("edge-open"))bar.classList.remove("edge-open");});
function barHidden(full){
  const mode=data.prefs.menuVisibility;
  return mode==="always"||mode==="desktop"&&!full||mode==="fullscreen"&&full;
}
function menuSettings(){
  const modes=[["fullscreen","仅在全屏幕下"],["always","始终"],["desktop","仅在桌面上"],["never","永不"]];
  return `<label class="setting-line">自动隐藏和显示菜单栏<select data-input="barMode">${modes.map(([id,label])=>
    `<option value="${id}" ${data.prefs.menuVisibility===id?"selected":""}>${label}</option>`).join("")}</select></label>
    ${switcher("batteryNumber","显示电池百分比")}
    ${button("resetStatus","恢复默认排列","rotate-ccw","恢复菜单栏排列","soft")}`;
}
function appleMenu(){
  return [["about","关于本机"],null,["dock:settings","系统设置…"],["dock:store","App Store…"],["dock:apps","浏览 App"],["dock:phone","iPhone 镜像"],null,
    ["recentItems","最近使用的项目","›"],null,["force","强制退出…","⌥⌘Esc"],null,
    ["sleep","睡眠"],["power:restart","重新启动…"],["power:off","关机…"],null,["lock","锁定屏幕","⌃⌘Q"],
    ["power:signout","退出登录“练习账户”…","⇧⌘Q"],null,["hostfull","切换沉浸模式","F10"],["exit","退出 MacDeck","Alt F4"]];
}
function barMenu(type){
  const el=$('[data-do="bar:'+type+'"]',bar);
  if(!el)return;
  const items=menus(type).filter((r,i,list)=>r!==undefined&&(r||i&&i<list.length-1));
  menuFor(el,items,"bar");
  el.classList.add("pressed");
  bar.classList.add("showing");
  pop.dataset.menu=type;
  if(type==="help"){
    pop.insertAdjacentHTML("afterbegin",`<label class="searchbox command-filter">${icon("search",15)}
      <input autocomplete="off" placeholder="搜索" aria-label="搜索菜单命令"></label><div class="command-results" hidden></div>`);
    const input=$("input",pop);
    input.oninput=()=>filterCommands(input.value.trim());
    input.focus();
  }
  signal("menu",type);
}
function filterCommands(query){
  const box=$(".command-results",pop);
  if(!query){box.hidden=true;return;}
  const results=[];
  for(const [type,name] of Object.entries(menuTitles())){
    if(type==="help")continue;
    for(const row of menus(type).filter(Boolean)){
      const nested=row[2]==="›";
      const children=nested?submenuChoices(row[0]):[row];
      const path=nested?name+" › "+row[1]:name;
      for(const item of children){
        if(!item?.[0]||!item[1])continue;
        const label=item[1].replace(/^✓?　*/,"");
        if(!(nested?row[1]+" "+label:label).toLowerCase().includes(query.toLowerCase()))continue;
        results.push(`<button data-do="${esc(item[0])}" ${row[3]||item[3]?"disabled":""}><span>${esc(path)} › ${esc(label)}</span><kbd>${esc(item[2]||"")}</kbd></button>`);
      }
    }
  }
  box.innerHTML=results.slice(0,8).join("")||"<small>当前应用没有匹配的菜单命令。</small>";
  box.hidden=false;
  $("button:not(:disabled)",box)?.classList.add("current");
}
function recentFileRows(ids){
  return ids.map(id=>{
    const file=data.files[id],name=file.name;
    const duplicate=ids.some(other=>other!==id&&data.files[other]?.name===name);
    return ["stack:"+id,duplicate?name+"  —  "+placeName(file.parent):name];
  });
}
function recentItemRows(){
  const apps=(data.lastOpened||[]).filter(app=>isInstalled(app)).map(key=>["dock:"+key,nameOf(key)]);
  const docs=recentFileRows((data.recentFiles||[]).filter(id=>data.files[id]&&!trashed(id)&&!disconnectedFile(id)));
  return [["","应用程序","",true],...apps,null,["","文稿","",true],...docs,null,["clearRecent","清除菜单"]];
}
function batteryMenu(){
  const hb=typeof liveHostBattery==="function"?liveHostBattery():null;
  const pct=hb?hb.percent:100;
  const source=hb?(hb.acOnline?"电源适配器（本机）":"电池（本机）"):(data.prefs.unplugged?"电池":"电源适配器");
  const state=hb?(hb.charging?"正在充电（本机真实电池）":hb.acOnline?"已接通电源（本机真实电池）":"正在使用电池（本机真实电池）"):"已充满（模拟）";
  menuAt(innerWidth-303,35,`<header><b>电池</b><small>${pct}%</small></header>
    <p>电源　${source}</p><p>状态　${state}</p><hr>
    ${switcher("batteryNumber","显示百分比")}${button("ccSettings:battery","电池设置","battery","电池设置…","side")}${button("pageDisplay","显示器设置","monitor","显示器设置…","side")}`,"status-card");
  signal("batteryPanel");
}
function forcePanel(selected=active){
  const apps=[...running];
  if(!running.has(selected))selected=apps[0];
  const rows=apps.map(a=>button("selectForce:"+a,nameOf(a),"",art(a,23)+nameOf(a),"side "+(a===selected?"current":""))).join("");
  overlay("force",`<section class="sheet glass"><header>${button("dismiss","关闭","x")}<b>强制退出应用程序</b></header>
    <p>选择需要退出的练习应用。</p><div class="force-list">${rows}</div>
    <footer><span class="grow"></span>${button("forceConfirm:"+selected,selected==="finder"?"重新开启":"强制退出","",""+(selected==="finder"?"重新开启":"强制退出"),"primary")}</footer></section>`);
  $(".force-list .current",shade)?.scrollIntoView({block:"nearest"});
}
function powerPrompt(mode){
  const label={off:"关机",restart:"重新启动",signout:"退出登录"}[mode];
  overlay("power",`<section class="sheet glass">${art("class",51)}<h3>确定要${label}吗？</h3>
    <p>此操作仅影响模拟桌面。练习资料会保存在本机。</p>
    <label><input type="checkbox" ${data.prefs.loginWindows===false?"":"checked"}>再次登录时重新打开窗口</label>
    <footer>${button("dismiss","取消","","取消","soft")}${button("powerConfirm:"+mode,label,"",label,"primary")}</footer></section>`);
}
function startSimulatedMac(){
  overlay("starting",`<section>${apple}<progress max="100" value="0"></progress></section>`);
  const meter=$("progress",shade);
  const start=performance.now();
  function advance(t){
    if(!meter.isConnected)return;
    meter.value=Math.min(100,(t-start)/(reduceMotion()?1:11));
    if(meter.value>=100)return lockScreen();
    requestAnimationFrame(advance);
  }
  requestAnimationFrame(advance);
}
function simulatePower(mode){
  const reopen=$("input",shade).checked;
  data.prefs.loginWindows=reopen;
  stopMusic();
  if(typeof cleanupRadio==="function")cleanupRadio();
  if(typeof closeSiri==="function")closeSiri();
  for(const w of [...wins.values()]){
    if(w.app==="sounds")stopBeat(w);
    if(!reopen||w.state.privateWindow)closeWin(w,true);
  }
  if(!reopen){
    running.clear();running.add("finder");startSpaces();focusWin(null);
  }
  pendingLoginItems=true;
  flush();
  if(mode==="off"){
    overlay("poweredOff",button("startMac","启动模拟 Mac","power","启动模拟 Mac","soft"));
  }else if(mode==="restart")startSimulatedMac();
  else lockScreen();
}
function sleepDesktop(){
  stopMusic();
  if(typeof cleanupRadio==="function")cleanupRadio();
  if(typeof closeSiri==="function")closeSiri();
  overlay("sleep",`<button data-do="wake" aria-label="唤醒模拟桌面">${icon("moon",35)}<span>点按唤醒</span></button>`);
}
function powerKeys(e,key){
  if(!["sleep","starting","poweredOff","force","power"].includes(modalType))return false;
  if(modalType==="sleep"){e.preventDefault();lockScreen();return true;}
  if(modalType==="poweredOff"&&key==="enter"){e.preventDefault();startSimulatedMac();return true;}
  if(["starting","poweredOff"].includes(modalType))return true;
  if(modalType==="force"&&["arrowup","arrowdown"].includes(key)){
    e.preventDefault();
    const apps=[...running],current=$(".force-list .current",shade).dataset.do.split(":")[1];
    forcePanel(apps[(apps.indexOf(current)+(key==="arrowup"?-1:1)+apps.length)%apps.length]);return true;
  }
  if(key==="enter"){e.preventDefault();$(".primary",shade).click();return true;}
  return false;
}
function cancelMenuTracking(){
  menuPressed=null;ignoreMenuClick=false;statusDrag=null;
  bar.classList.remove("arranging");
  for(const el of $$(".insert",bar))el.classList.remove("insert");
}
function handleMenuNavigation(e,key,cmd){
  if(cmd&&(key==="?"||e.code==="Slash"&&e.shiftKey||key==="/"&&active!=="finder")){e.preventDefault();barMenu("help");return true;}
  if(!popupType)return false;
  if(popupType==="bar"&&["arrowleft","arrowright"].includes(key)&&!e.target.matches("input")){
    const items=$$("[data-do^='bar:']",bar).filter(el=>el.offsetWidth);
    const i=items.findIndex(el=>el.classList.contains("pressed"));
    e.preventDefault();
    barMenu(items[(i+(key==="arrowleft"?-1:1)+items.length)%items.length].dataset.do.split(":")[1]);
    return true;
  }
  if(e.target.matches(".command-filter input")&&key==="enter"){
    e.preventDefault();$(".command-results .current",pop)?.click();return true;
  }
  return false;
}
function menuAction(action,arg,w,el){
  switch(action){
    case "recentItems":menuAt(48,38,recentItemRows());break;
    case "clearRecent":data.lastOpened=[];data.recentFiles=[];save();break;
    case "selectForce":forcePanel(arg);break;
    case "forceConfirm":
      dialog(arg==="finder"?"重新开启访达？":"强制退出“"+nameOf(arg)+"”？","操作仅限当前模拟桌面。",arg==="finder"?"重新开启":"强制退出",()=>route("kill:"+arg),null,arg);break;
    case "power":powerPrompt(arg);break;
    case "powerConfirm":simulatePower(arg);break;
    case "startMac":startSimulatedMac();break;
    case "sleep":sleepDesktop();break;
    case "wake":lockScreen();break;
    case "resetStatus":delete data.prefs.statusOrder;updatePrefs("showInput",true);
      for(const key of Object.values(statusPrefs))data.prefs[key]=defaultPrefs[key];
      updatePrefs("barFill",data.prefs.barFill);break;
    case "clearShell":currentShell(w).lines=[];draw(w);break;
    default:return false;
  }
  return true;
}
document.addEventListener("input",e=>{
  if(e.target.dataset.input==="barMode")updatePrefs("menuVisibility",e.target.value);
});
bar.addEventListener("pointerdown",e=>{
  if(e.button||e.pointerType==="touch")return;
  const btn=e.target.closest("[data-do]");
  if(!btn)return;
  const key=btn.dataset.do;
  if((e.ctrlKey||e.metaKey)&&defaultStatusOrder.includes(key)){
    statusDrag={btn,key,x:e.clientX,dragged:false};
    return;
  }
  if(!key.startsWith("bar:"))return;
  menuPressed=btn;
  if(!btn.classList.contains("pressed"))barMenu(key.split(":")[1]);
  else closePop();
});
document.addEventListener("pointermove",e=>{
  if(!statusDrag||!e.buttons)return;
  if(!statusDrag.dragged&&Math.abs(e.clientX-statusDrag.x)+Math.max(0,e.clientY-29)<6)return;
  statusDrag.dragged=true;
  statusDrag.btn.style.translate=`${e.clientX-statusDrag.x}px ${Math.max(0,e.clientY-15)}px`;
  bar.classList.add("arranging");
  for(const b of $$("[data-do]",bar)){
    b.classList.toggle("insert",b!==statusDrag.btn&&defaultStatusOrder.includes(b.dataset.do)&&Math.abs(e.clientX-b.offsetLeft-b.offsetWidth/2)<b.offsetWidth/2);
  }
});
window.addEventListener("pointerup",e=>{
  if(statusDrag){
    const {btn,key,dragged}=statusDrag;
    btn.style.translate="";
    if(dragged){
      const target=$(".insert",bar);
      if(e.clientY>54&&statusPrefs[key])data.prefs[statusPrefs[key]]=false;
      else if(target){
        const order=statusOrder().filter(id=>id!==key);
        const before=order.indexOf(target.dataset.do);
        order.splice(before,0,key);data.prefs.statusOrder=order;
      }
      drawBar();save();
      if(recent("settings")?.state.page==="control")draw(recent("settings"));
    }
    cancelMenuTracking();
    return;
  }
  if(!menuPressed)return;
  menuPressed=null;
  ignoreMenuClick=true;
  setTimeout(()=>ignoreMenuClick=false,0);
  const item=e.target.closest("#pop button:not(:disabled),#submenu button:not(:disabled)");
  if(item&&item.dataset.do)route(item.dataset.do,front,item);
});
window.addEventListener("pointercancel",cancelMenuTracking);
window.addEventListener("blur",cancelMenuTracking);

const menuIcons={
  about:"info",aboutApp:"info","dock:settings":"settings","dock:store":"store","dock:phone":"smartphone",
  recentItems:"clock-3",recentDoc:"clock-3",force:"octagon-x",sleep:"moon","power:restart":"rotate-cw","power:off":"power",
  lock:"lock","power:signout":"log-out",hostfull:"fullscreen",exit:"log-out",hide:"eye",quit:"log-out",
  connectServer:"monitor",ejectShare:"chevron-up",browserSettings:"settings",browserDownloads:"circle-arrow-down",newTabGroup:"panels-top-left",newBookFolder:"folder-plus",pinSite:"pin",shome:"globe",newwin:"app-window",newfolder:"folder-plus",groupFiles:"folder-input",smart:"folder-search",newtab:"plus",
  openfile:"folder-open",openDoc:"folder-open",look:"eye",info:"info",rename:"pen-line",duplicate:"copy",
  alias:"corner-up-right",compress:"archive",shareFile:"share",tags:"tag",trash:"trash-2",empty:"trash-2",
  importFiles:"download",importFolder:"folder-input",exportFiles:"share",fileActions:"circle-ellipsis",setWall:"wallpaper",
  printDocument:"print",makePdf:"files",convertImages:"images",turnSelected:"rotate-ccw",markFile:"pen-line",
  undo:"undo-2",redo:"redo",copy:"copy",paste:"clipboard",movehere:"folder-input",cut:"cut",newnote:"square-pen",
  save:"save",saveas:"save-all",pdfSave:"save",pdfInsert:"plus",pdfDelete:"trash-2",pdfTurn:"rotate-ccw",pdfTurnRight:"rotate-cw",
  pdfFind:"search",pdfMark:"pen-line",pdfDuplicate:"copy",pdfExtract:"files",pdfUndo:"undo-2",pdfRedo:"redo",
  back:"chevron-left",forward:"chevron-right",up:"arrow-up",goto:"folder",full:"maximize-2",compose:"square-pen",
  snew:"plus",bookmark:"bookmark",readlater:"glasses",newWorkflow:"plus",addtask:"circle-plus",personNew:"user",
  mission:"layout",desktop:"monitor",switch:"app-window",sidebar:"panel-left",search:"search",min:"minimize-2"
};
function menuMarkup(items){
  const rows=items.map(item=>{
    if(!item)return "<hr>";
    const [action,label,shortcut="",disabled]=item;
    const [name,arg]=action.split(":");
    const checked=label.startsWith("✓");
    const glyph=menuIcons[action]||menuIcons[name]||(["go","docLocation"].includes(name)&&places[arg]?.[1]);
    let leading=glyph?icon(glyph,15):"";
    if(name==="tile"&&arg!=="reset")leading=tileDiagram([arg]);
    else if(name==="arrange")leading=tileDiagram(tileGroups[arg].slice(1));
    else if(checked)leading=icon("check",14);
    else if(name==="dock"&&appInfo[arg])leading=art(arg,17);
    else if((name==="stack"||name==="reveal")&&data.files[arg])leading=fileArt(arg,data.files[arg],17);
    else if(name==="docLocation"&&data.files[arg]?.kind==="folder")leading=art("folder",17);
    const nested=shortcut==="›";
    const attrs=nested?' aria-haspopup="menu" aria-expanded="false"':"";
    const key=nested?icon("chevron-right",14):esc(keyCaption(action,shortcut));
    const title=checked?label.slice(1).trim():label;
    return `<button data-do="${esc(action)}"${disabled?" disabled":""}${attrs}>
      <span class="menu-name">${leading?'<i>'+leading+'</i>':""}<span>${esc(title)}</span></span><kbd>${key}</kbd></button>`;
  });
  return rows.join("");
}
let submenuTimer,menuOwner;
function closeSubMenu(){
  if(menuOwner)hideTilePreview();
  clearTimeout(submenuTimer);
  if(menuOwner){
    menuOwner.setAttribute("aria-expanded","false");
    menuOwner=null;
  }
  subMenu.hidden=true;
  subMenu.replaceChildren();
}
function submenuChoices(name){
  const choices={
    services:serviceItems,substitutions:replacementMenu,pileOptions:pileMenuRows,fileActions:()=>quickActionOptions(chosen),recentDoc:recentDocumentRows,recentItems:recentItemRows,
    tileOptions:()=>tileMenuRows(front),splitOptions:()=>splitMenuRows(front)
  };
  return choices[name]?.()||[];
}
function openSubMenu(el,keyboard=false){
  if(!el.isConnected||!pop.contains(el)||el.disabled)return;
  clearTimeout(submenuTimer);
  if(menuOwner===el){
    if(keyboard&&!$(".current",subMenu))cycle(subMenu,1);
    return;
  }
  const name=el.dataset.do;
  const items=submenuChoices(name);
  if(!items.length)return;
  closeSubMenu();
  menuOwner=el;
  el.setAttribute("aria-expanded","true");
  subMenu.innerHTML=menuMarkup(items);
  subMenu.hidden=false;
  subMenu.scrollTop=0;
  const r=el.getBoundingClientRect(),anchor=pop.getBoundingClientRect();
  const x=anchor.right+subMenu.offsetWidth>innerWidth-5?anchor.left-subMenu.offsetWidth+3:anchor.right-3;
  subMenu.style.left=clamp(x,5,innerWidth-subMenu.offsetWidth-5)+"px";
  subMenu.style.top=clamp(r.top-6,4,innerHeight-subMenu.offsetHeight-5)+"px";
  if(keyboard)cycle(subMenu,1);
  if(name==="services")signal("serviceMenu");
  if(name==="fileActions")signal("fileActions");
  if(name==="tileOptions"||name==="splitOptions")signal("windowOptions",name);
}
function menuKeys(e,key){
  if(!pop.classList.contains("menu")||e.target.matches(".command-filter input")&&key==="enter")return false;
  const panel=subMenu.hidden?pop:subMenu;
  const selected=$("button.current",panel);
  if(key==="arrowright"&&selected?.matches("[aria-haspopup=menu]"))openSubMenu(selected,true);
  else if(key==="arrowleft"&&panel===subMenu)closeSubMenu();
  else if(key==="arrowup"||key==="arrowdown"){
    const results=$(".command-results:not([hidden])",panel);
    cycle(results||panel,key==="arrowdown"?1:-1);
  }
  else if(key==="enter")selected?.click();
  else return false;
  e.preventDefault();return true;
}
pop.addEventListener("pointerover",e=>{
  if(e.pointerType==="touch"||!pop.classList.contains("menu"))return;
  const el=e.target.closest("button");
  if(!el||el.contains(e.relatedTarget))return;
  clearTimeout(submenuTimer);
  $(".current",pop)?.classList.remove("current");
  if(!el.disabled)el.classList.add("current");
  if(el===menuOwner)return;
  if(el.matches("[aria-haspopup=menu]")){
    submenuTimer=setTimeout(()=>{if(el.matches(":hover"))openSubMenu(el);},145);
  }else if(menuOwner)submenuTimer=setTimeout(closeSubMenu,245);
});
pop.addEventListener("scroll",closeSubMenu);
subMenu.addEventListener("pointerover",e=>{
  clearTimeout(submenuTimer);
  const btn=e.target.closest("button");
  if(!btn)return;
  if(menuOwner){
    $(".current",pop)?.classList.remove("current");
    menuOwner.classList.add("current");
  }
  $(".current",subMenu)?.classList.remove("current");
  if(!btn.disabled)btn.classList.add("current");
});
