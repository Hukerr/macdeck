"use strict";

const reduceMotion=()=>data.prefs.reduce||matchMedia("(prefers-reduced-motion: reduce)").matches;
const flights=new Map();
const boundsAnimations=new WeakMap();
const cornerOptions={
  none:"–",mission:"调度中心",appWindows:"应用程序窗口",desktop:"桌面",
  notifications:"通知中心",spot:"聚焦",quicknote:"快速备忘录",lock:"锁定屏幕"
};
let pendingCorner=null,cornerTimer;
function rememberApp(app){
  if(data.dock.includes(app))return;
  data.recents=[app,...(data.recents||[]).filter(id=>id!==app&&isInstalled(id))].slice(0,3);
  save();
}
function dockSettings(p){
  const choices=(label,action,values,value)=>`<div class="setting-line">${label}<div class="segments">${values.map(([id,title])=>button(action+":"+id,title,"",title,value===id?"selected":"")).join("")}</div></div>`;
  return choices("最小化窗口时使用","effect",[["genie","神奇效果"],["scale","缩放效果"]],p.dockEffect)+
    choices("连按窗口标题栏","titleAction",[["fill","填充"],["min","最小化"],["none","无操作"]],p.doubleTitle)+
    switcher("minToApp","将窗口最小化为应用程序图标")+
    switcher("animateOpen","打开应用程序时显示动画效果")+
    switcher("showRecent","在程序坞中显示最近使用的应用程序")+
    `<div class="setting-line">触发角${button("corners","设置触发角","","触发角…","soft")}</div>`;
}
function cornerSettings(){
  const choices=["左上角","右上角","左下角","右下角"].map((location,i)=>{
    const current=data.prefs.corners?.[i]||"none";
    return `<label>${location}<select aria-label="${location}">${Object.entries(cornerOptions).map(([id,name])=>`<option value="${id}" ${id===current?"selected":""}>${name}</option>`).join("")}</select></label>`;
  });
  overlay("corners",`<section class="sheet glass"><h3>触发角</h3>
    <p>将指针移到练习桌面的任一角落，停留片刻即可执行相应操作。</p>
    <div class="corner-grid">${choices[0]}${choices[1]}<i style='background:${desktopBackground()}'></i>${choices[2]}${choices[3]}</div>
    <footer>${button("dismiss","取消","","取消","soft")}${button("saveCorners","完成","","完成","primary")}</footer></section>`);
}
function saveCorners(){
  const selects=$$("select",shade);
  data.prefs.corners=selects.map(el=>el.value);
  closeModal();save();signal("corners");
}
function resetCorner(){
  if(cornerTimer){clearTimeout(cornerTimer);cornerTimer=null;}
  pendingCorner=null;
}
document.addEventListener("pointermove",e=>{
  if(!data.prefs.corners)return;
  if(e.buttons||e.pointerType==="touch"||modalType||popupType){if(pendingCorner!==null)resetCorner();return;}
  const x=e.clientX<5?0:e.clientX>=innerWidth-5?1:-1;
  const y=e.clientY<5?0:e.clientY>=innerHeight-5?1:-1;
  if(x<0||y<0){if(pendingCorner!==null)resetCorner();return;}
  const index=x+2*y;
  if(index===pendingCorner)return;
  resetCorner();pendingCorner=index;
  const command=data.prefs.corners[index];
  if(!command||command==="none")return;
  cornerTimer=setTimeout(()=>{
    if(modalType||popupType||pendingCorner!==index)return;
    if(!board.hidden){board.hidden=true;return;}
    if(command==="quicknote")newNote(launch("notes"));
    else route(command);
    signal("corner",command);
  },380);
});
window.addEventListener("blur",resetCorner);
document.addEventListener("pointerleave",resetCorner);
document.addEventListener("pointerdown",resetCorner);

function cancelMotions(){
  for(const flight of flights.values())flight.cancel();
  resetCorner();
  byId("windows").getAnimations().forEach(a=>a.cancel());
}
function endBoundsAnimation(w){
  boundsAnimations.get(w)?.cancel();
  boundsAnimations.delete(w);
}
function animateBounds(w,before){
  endBoundsAnimation(w);
  if(reduceMotion()||w.el.hidden||!before.width||!before.height)return;
  const r=w.el.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const transform=`translate(${before.x-r.x}px,${before.y-r.y}px) scale(${before.width/r.width},${before.height/r.height})`;
  const animation=w.el.animate([{transformOrigin:"0 0",transform},{transformOrigin:"0 0",transform:"none"}],
    {duration:225,easing:"cubic-bezier(.2,.73,.22,1)"});
  boundsAnimations.set(w,animation);
  animation.onfinish=()=>boundsAnimations.delete(w);
}
function slideSpace(direction){
  if(reduceMotion())return;
  const group=byId("windows");
  group.getAnimations().forEach(a=>a.cancel());
  group.animate([{opacity:.64,transform:`translateX(${Math.sign(direction)*18}%)`},{opacity:1,transform:"none"}],
    {duration:240,easing:"cubic-bezier(.23,.74,.25,1)"});
}
function animateOverview(){
  if(reduceMotion())return;
  for(const card of $$("[data-win]",board)){
    const w=wins.get(card.dataset.win);
    if(!w||w.min||w.el.hidden)continue;
    const origin=w.el.getBoundingClientRect(),target=$("[data-mirror]",card).getBoundingClientRect();
    const dx=origin.left+origin.width/2-(target.left+target.width/2);
    const dy=origin.top+origin.height/2-(target.top+target.height/2);
    const scale=Math.min(2,Math.max(origin.width/target.width,origin.height/target.height));
    $("[data-mirror]",card).animate([
      {transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:.5},
      {transform:"none",opacity:1}
    ],{duration:235,easing:"cubic-bezier(.22,.76,.18,1)"});
  }
}
function dockTarget(w){
  return $("button[data-do='unmin:"+w.id+"']",dock)||$("button[data-do='dock:"+w.app+"']",dock);
}
function stopFlight(w){
  flights.get(w.id)?.cancel();
}
// Map a rectangular strip to a trapezoid. Adjacent strips share both edges,
// so text and outlines stay continuous while the window bends toward the Dock.
function curveMatrix(near,far,length,scale,travel,horizontal){
  const ratio=near.scale/far.scale;
  const shift=(far.shift*ratio-near.shift)/length;
  const axisScale=scale*ratio+travel*(ratio-1)/length;
  const perspective=(ratio-1)/length;
  const matrix=horizontal?
    [axisScale,shift,0,perspective, 0,near.scale,0,0, 0,0,1,0, travel,near.shift,0,1]:
    [near.scale,0,0,0, shift,axisScale,0,perspective, 0,0,1,0, near.shift,travel,0,1];
  return "matrix3d("+matrix.join(",")+")";
}
function flyWindow(w,start,end,reverse){
  stopFlight(w);
  endBoundsAnimation(w);
  if(reduceMotion()||!start.width||!start.height||!end.width)return;
  const holder=document.createElement("div");
  holder.className="flying";
  holder.setAttribute("aria-hidden","true");
  Object.assign(holder.style,{left:start.x+"px",top:start.y+"px",width:start.width+"px",height:start.height+"px"});
  const useGenie=data.prefs.dockEffect==="genie"&&w.el.getElementsByTagName("*").length<380;
  const duration=useGenie?345:230;
  const reveal=reverse?w.el.animate([{opacity:0},{opacity:0,offset:.86},{opacity:1}],duration):null;
  const animations=[];
  const direction=reverse?"reverse":"normal";
  if(useGenie){
    const horizontal=verticalDock();
    const flip=horizontal&&data.prefs.dockSide==="left";
    const length=horizontal?start.width:start.height;
    const breadth=horizontal?start.height:start.width;
    const targetLength=horizontal?end.width:end.height;
    const targetBreadth=horizontal?end.height:end.width;
    const travel=horizontal?end.left-start.left:end.top-start.top;
    const cross=horizontal?end.top-start.top:end.left-start.left;
    const slices=8;
    const frameCount=16;
    const sliceSize=length/slices;
    const template=buildMirrorTemplate(w,260);
    const frag=document.createDocumentFragment();
    const strips=[];
    for(let i=0;i<slices;i++){
      const strip=document.createElement("div");
      strip.className="flight-slice";
      const lane=flip?slices-i-1:i;
      const startOffset=lane*sliceSize;
      strip.style[horizontal?"left":"top"]=startOffset+"px";
      strip.style[horizontal?"width":"height"]=(sliceSize+3.2)+"px";
      const pane=document.createElement("div");
      pane.style[horizontal?"left":"top"]=-startOffset+"px";
      pane.style.width=start.width+"px";pane.style.height=start.height+"px";
      mirror(w,pane,{template,width:start.width,height:start.height,scale:1});
      strip.append(pane);frag.append(strip);
      const frames=[];
      for(let frame=0;frame<=frameCount;frame++){
        const time=frame/frameCount;
        const move=clamp((time-.15)/.85,0,1);
        const progress=move*move*(3-2*move);
        const size=1-(1-targetLength/length)*progress;
        const offset=(travel+startOffset*(targetLength/length-1))*progress;
        const edge=n=>{
          const position=flip?1-n/slices:n/slices;
          const start=clamp(time*1.44-(1-position)*.44,0,1);
          const narrow=start*start*(3-2*start);
          return {scale:1-(1-targetBreadth/breadth)*narrow,shift:cross*narrow};
        };
        const transform=curveMatrix(edge(lane),edge(lane+1),sliceSize,size,offset,horizontal);
        frames.push({transform,opacity:1-.84*Math.pow(time,10)});
      }
      strips.push({strip,frames});
    }
    holder.append(frag);
    document.body.append(holder);
    for(let i=0;i<strips.length;i++){
      animations.push(strips[i].strip.animate(strips[i].frames,{duration,direction,fill:"both"}));
    }
  }else{
    mirror(w,holder,{width:start.width,height:start.height,scale:1,maxNodes:260});
    document.body.append(holder);
    const dx=end.x+end.width/2-start.x-start.width/2,dy=end.y+end.height/2-start.y-start.height/2;
    const factor=Math.min(end.width/start.width,end.height/start.height);
    animations.push(holder.animate([{transform:"none",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(${factor})`,opacity:.15}],
      {duration,direction,easing:"ease-in-out"}));
  }
  function cancel(){
    animations.forEach(a=>a.cancel());
    reveal?.cancel();holder.remove();flights.delete(w.id);
  }
  flights.set(w.id,{cancel});
  animations[0].onfinish=cancel;
}
function toggleDesktop(){
  if(immersed(front))changeSpace(front.homeSpace||1);
  const show=!document.body.classList.contains("peek");
  const windows=[...wins.values()].filter(w=>!w.el.hidden);
  if(!windows.length)return;
  if(show){
    document.activeElement?.blur();
    front=null;active="finder";restoreSelection(null);syncChrome();
  }
  document.body.classList.toggle("peek",show);
  for(const w of windows){
    const rect=w.el.getBoundingClientRect();
    const x=rect.left+rect.width/2<innerWidth/2?-rect.right+12:innerWidth-rect.left-12;
    w.el.style.setProperty("--away",x+"px");
  }
  if(show)signal("peek");
  else focusWin(topWin());
}
function hideOthers(){
  for(const w of wins.values())if(w.app!==active)w.hidden=true;
  syncChrome();signal("isolate",active);
}
function unhideAll(){
  for(const w of wins.values())w.hidden=false;
  syncChrome();signal("showAll");
}
function closeAppWindows(){
  const app=active;
  if(app==="text"&&requestDocumentClose(null,"all"))return;
  for(const w of [...wins.values()])if(w.app===app)closeWin(w);
  signal("closeAll",app);
}
function modifiedClick(btn,e){
  const [action,app]=btn.dataset.do.split(":");
  const cmd=e.ctrlKey||e.metaKey;
  if(e.shiftKey&&stage.contains(btn)&&action==="unmin"&&front){
    joinStage(wins.get(app));return true;
  }
  if(action==="calGroup"&&cmd){groupedCalendarClick(getWin(btn),app,e.altKey);return true;}
  if(action==="visit"&&e.shiftKey&&!cmd&&front?.app==="safari"){
    data.reading=[app,...(data.reading||[]).filter(key=>key!==app)];
    data.safariRead=data.safariRead?.filter(key=>key!==app);
    save();closePop();toast("已添加到阅读列表。");signal("readLink",app);return true;
  }
  if(action==="toggleBookFolder"&&cmd&&front?.app==="safari"){route("openBookFolder:"+app);return true;}
  if(action==="visit"&&cmd&&front?.app==="safari"){
    closePop();openInTab(front,app,e.shiftKey);return true;
  }
  if(action==="dock"&&dock.contains(btn)&&app!=="apps"){
    if(cmd&&e.altKey){
      launch(app);hideOthers();return true;
    }
    if(cmd){
      const w=launch("finder",{folder:utilities.includes(app)?"utilities":"apps"});
      const id=installable[app]||"app-"+app;
      selectFiles(w,[id]);
      $(".item.selected",w.el)?.scrollIntoView({block:"nearest"});
      signal("locateApp",app);
      return true;
    }
    if(e.altKey){
      if(active===app)hideApp(app);
      else {const previous=active;launch(app);hideApp(previous);focusWin(recent(app));}
      return true;
    }
    if(e.shiftKey&&data.closedApps?.[app])delete data.closedApps[app];
    if(e.shiftKey&&["finder","text"].includes(app)){
      launch(app,{another:true});return true;
    }
  }
  if(e.altKey&&["sclose","fclose"].includes(action)){
    closeOtherTabs(getWin(btn),Number(app));return true;
  }
  if(e.altKey&&btn.closest(".traffic")){
    if(action==="close"){closeAppWindows();return true;}
    if(action==="full"){layout("fill",getWin(btn));return true;}
  }
  return false;
}
function switcherPanel(step=1){
  closePop();closeModal();board.hidden=false;board.className="switch";
  const apps=[active,...[...running].filter(a=>a!==active).sort((a,b)=>
    Number(recent(b)?.el.style.zIndex||0)-Number(recent(a)?.el.style.zIndex||0))];
  const size=clamp(Math.floor((innerWidth-80)/apps.length)-23,18,84);
  board.innerHTML=`<section>${apps.map(a=>`<button data-do="switchTo:${a}" data-app="${a}" aria-label="${nameOf(a)}">${art(a,size,data.prefs.iconMode)}
    <span>${nameOf(a)}</span></button>`).join("")}</section>`;
  $$("button",board)[(apps.length+step)%apps.length]?.classList.add("current");
  signal("switcher");
}
function switchTo(app,unmin=false){
  const windows=[...wins.values()].filter(w=>w.app===app).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
  for(const w of windows)w.hidden=false;
  const selected=windows.find(w=>!w.min);
  if(selected)focusWin(selected);
  else if(unmin&&windows.length)restoreWindow(windows[0].id);
  else{
    front=null;active=app;document.activeElement?.blur();syncChrome();
  }
  if(selected)restoreTyping(selected);
  if(selected&&app==="terminal")readyPrompt(selected);
  signal("switchTo",app);
}
function appOverview(app){
  closeModal();closePop();
  document.body.classList.remove("peek");
  board.hidden=false;board.className="mission expose";board.dataset.app=app;
  const list=[...wins.values()].filter(w=>w.app===app);
  const tiles=list.map(w=>`<button data-win="${w.id}" data-do="unmin:${w.id}">
    <span data-mirror="${w.id}"></span><b>${esc(windowLabel(w))}${w.min?" · 已最小化":""}</b></button>`).join("");
  const columns=Math.max(1,Math.ceil(Math.sqrt(list.length)));
  const height=Math.max(133,Math.floor((innerHeight*.69)/Math.max(1,Math.ceil(list.length/columns)))-37);
  board.innerHTML=`<header>${art(app,38)}<strong>${nameOf(app)}</strong></header>
    <section style="--cols:${columns};--row-size:${height}px">${tiles||"没有打开的窗口"}</section>`;
  fillMirrors(board);animateOverview();
  $("button",board)?.classList.add("current");
  signal("expose",app);
}
function handleBoardKey(e,key){
  const switching=board.classList.contains("switch");
  const expose=board.classList.contains("expose");
  if(board.classList.contains("pairing")&&key==="escape")pendingSplit=null;
  if(key==="escape"||key==="f3"||key==="."&&switching||expose&&key==="arrowdown"&&e.ctrlKey){
    e.preventDefault();board.hidden=true;return;
  }
  if(key==="enter"){
    e.preventDefault();
    const selected=$("section .current",board)||$(".current",board);
    selected?.click();return;
  }
  if(switching){
    e.preventDefault();
    const btn=$(".current",board);
    const app=btn?.dataset.app;
    if(key==="arrowup"||key==="arrowdown")return appOverview(app);
    if(key==="h"||key==="q"){
      if(key==="h")hideApp(app);
      else if(app!=="finder"){
        const next=btn.nextElementSibling||btn.parentElement.firstElementChild;
        quitApp(app);btn.remove();next?.classList.add("current");
      }
      return;
    }
  }
  if(expose&&key==="tab"){
    e.preventDefault();
    const list=[...running],i=list.indexOf(board.dataset.app);
    appOverview(list[(i+(e.shiftKey?-1:1)+list.length)%list.length]);
    return;
  }
  if(["tab","arrowup","arrowdown","arrowleft","arrowright"].includes(key)){
    e.preventDefault();
    const delta=e.shiftKey||["arrowleft","arrowup"].includes(key)?-1:1;
    const grid=board.classList.contains("mission");
    const container=grid?$("section",board):board;
    const jump=grid&&["arrowup","arrowdown"].includes(key)?Number(container.style.getPropertyValue("--cols")):1;
    cycle(container,delta*jump);
    if(grid)$$("header .current",board).forEach(el=>el.classList.remove("current"));
  }
}
board.addEventListener("pointermove",e=>{
  const tile=e.target.closest("button[data-app],button[data-win]");
  if(!tile)return;
  if(!board.classList.contains("switch")&&!board.classList.contains("expose")&&!board.classList.contains("mission"))return;
  $("section .current",board)?.classList.remove("current");
  tile.classList.add("current");
});
