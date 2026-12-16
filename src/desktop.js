"use strict";

const widgets=byId("widgets"),stage=byId("stage");
const widgetTitles={calendar:"日历",time:"时钟",weather:"天气",class:"Mac 课堂",photos:"照片",reminders:"提醒事项",notes:"备忘录"};
const widgetOpen={calendar:"dock:calendar",time:"worldclock",weather:"dock:weather",photos:"dock:photos",notes:"dock:notes",reminders:"dock:reminders",class:"dock:class"};
function calendarWidget(now){
  const y=now.getFullYear(),m=now.getMonth();
  const first=(new Date(y,m,1).getDay()+6)%7;
  const length=new Date(y,m+1,0).getDate();
  return `<strong>${m+1}月</strong><div class="mini-month">
    ${[..."一二三四五六日"].map(c=>`<b>${c}</b>`).join("")}${"<i></i>".repeat(first)}
    ${Array.from({length},(_,i)=>`<i class="${now.getDate()===i+1?"now":""}">${i+1}</i>`).join("")}
  </div>`;
}
function clockWidget(){
  const dial=Array.from({length:60},(_,i)=>`<i style="--tick:${i*6}deg"></i>`).join("");
  const digits=Array.from({length:12},(_,i)=>`<span style="--n:${(i+1)*30}deg">${i+1}</span>`).join("");
  return `<div class="clockface">${dial}${digits}<b class="hour"></b><b class="minute"></b><b class="second"></b><em></em></div>`;
}
function refreshClocks(force=false){
  if(document.hidden&&!force)return;
  const d=new Date();
  const faces=document.getElementsByClassName("clockface");
  if(faces.length){
    const hour=(d.getHours()%12*30+d.getMinutes()/2)+"deg";
    const minute=(d.getMinutes()*6+d.getSeconds()/10)+"deg";
    const second=d.getSeconds()*6+"deg";
    for(let i=0;i<faces.length;i++){
      const el=faces[i],st=el.style;
      if(el._ch!==hour){el._ch=hour;st.setProperty("--hour",hour);}
      if(el._cm!==minute){el._cm=minute;st.setProperty("--minute",minute);}
      if(el._cs!==second){el._cs=second;st.setProperty("--second",second);}
    }
  }
  updateCities(d);
  if(!shade.hidden){
    const live=$(".locked h1",shade);
    if(live){
      const hm=d.toTimeString().slice(0,5);
      if(live.textContent!==hm)live.textContent=hm;
    }
    const time=$(".world-clock time",shade);
    if(time){
      const hms=d.toTimeString().slice(0,8);
      if(time.textContent!==hms)time.textContent=hms;
    }
  }
}
function widgetBody(id,size="small"){
  if(id==="calendar")return widgetAppointments(size);
  if(id==="time")return cityClock(size);
  if(id==="weather")return typeof weatherWidgetMarkup==="function"?weatherWidgetMarkup(size):"";
  if(id==="photos")return widgetPhoto();
  if(id==="notes")return widgetNote();
  if(id==="reminders")return widgetTasks(size);
  const next=pausedLesson?.index??lessons.findIndex((_,i)=>!progress.includes(i));
  return `<div class="widget-course"><span>${art("class",27)} Mac 课堂</span>
    <small>${pausedLesson?"第 "+(pausedLesson.index+1)+" 课 · 第 "+(pausedLesson.step+1)+" 步":progress.length+" / "+lessons.length}</small></div>
    <b>${next<0?"全部课程已完成":lessons[next][1]}</b>
    <div class="widget-actions">${button("begin","开始学习","",next<0?"重温课程":pausedLesson||progress.length?"继续学习":"开始第一课","primary")}
      ${button("learn:catalog","课程目录","book-open","课程目录")}</div>`;
}
let lastWidgetsHtml=null,lastWidgetsPosKey="",lastInactiveWidgets=null,lastWidgetsHidden=null;
function syncWidgetClasses(){
  const dim=data.prefs.widgetDim||"auto";
  const inactive=dim==="always"||dim==="auto"&&!!front;
  if(inactive!==lastInactiveWidgets){
    lastInactiveWidgets=inactive;
    document.body.classList.toggle("inactive-widgets",inactive);
  }
  const hidden=!!(data.prefs.hideWidgets||data.prefs.stage&&data.prefs.hideStageWidgets);
  if(hidden!==lastWidgetsHidden){
    lastWidgetsHidden=hidden;
    widgets.classList.toggle("desktop-hidden",hidden);
  }
}
function drawWidgets(){
  const html=data.widgets.map(id=>widgetMarkup(id)).join("");
  const htmlChanged=html!==lastWidgetsHtml;
  if(htmlChanged){
    lastWidgetsHtml=html;
    widgets.innerHTML=html;
    lastWidgetsPosKey="";
  }else if(data.widgets.includes("notes")){
    const noteEl=$(".w-notes p",widgets);
    if(noteEl){
      const candidates=data.notes.filter(n=>!n.deleted);
      const selected=candidates.find(n=>n.id===data.widgetNote)||candidates[0];
      const body=selected?.body||"新建备忘录";
      if(noteEl.textContent!==body)noteEl.textContent=body;
    }
  }
  const posKey=`${innerWidth}x${innerHeight}|${data.prefs.dockSide}|${data.prefs.size}|${data.prefs.autoDock}|${JSON.stringify(data.widgetPositions)}`;
  if(htmlChanged||posKey!==lastWidgetsPosKey){
    lastWidgetsPosKey=posKey;
    positionWidgets();
  }
  syncWidgetClasses();
  placeDesktopItems();
  if(htmlChanged)refreshClocks(true);
}
let lastDesktopIconProp="";
function placeDesktopItems(){
  const nextProp=data.desktopIconSize?iconSizeFor(null)+"px":"";
  if(nextProp!==lastDesktopIconProp){
    lastDesktopIconProp=nextProp;
    if(nextProp)desktop.style.setProperty("--desktop-icon",nextProp);
    else desktop.style.removeProperty("--desktop-icon");
  }
  const usePos=!data.prefs.stacks;
  const children=desktop.children;
  const writes=[];
  const vw=innerWidth,vh=innerHeight;
  for(let i=0;i<children.length;i++){
    const el=children[i];
    const pos=usePos&&data.positions[el.dataset.id];
    if(pos){
      writes.push({el,left:clamp(pos.x,0,vw-el.offsetWidth)+"px",top:clamp(pos.y,30,vh-el.offsetHeight-4)+"px"});
    }else if(el.hasAttribute("style")){
      writes.push({el,clear:true});
    }
  }
  for(let i=0;i<writes.length;i++){
    const w=writes[i];
    if(w.clear)w.el.removeAttribute("style");
    else{
      const st=w.el.style;
      if(st.position!=="fixed")st.position="fixed";
      if(st.left!==w.left)st.left=w.left;
      if(st.top!==w.top)st.top=w.top;
    }
  }
}
function positionFiles(ids,ev){
  const firstItem=$(".item[data-id='"+ids[0]+"']",desktop);
  if(!firstItem)return;
  const first=firstItem.getBoundingClientRect();
  for(const id of ids){
    const node=$(".item[data-id='"+id+"']",desktop);
    if(!node)continue;
    const r=node.getBoundingClientRect();
    data.positions[id]={x:ev.clientX+r.left-first.left-r.width/2,y:ev.clientY+r.top-first.top-r.height/2};
  }
  placeDesktopItems();save();
}
let widgetMoved=false;
widgets.addEventListener("pointerdown",e=>{
  if(e.button||e.target.closest("button"))return;
  const el=e.target.closest(".widget");
  if(!el)return;
  const r=el.getBoundingClientRect();
  widgetMoved=false;
  drag(e,(dx,dy)=>{
    if(!widgetMoved&&Math.abs(dx)+Math.abs(dy)<4)return;
    widgetMoved=true;
    el.classList.add("moving");
    data.widgetPositions[el.dataset.widget]={x:r.left+dx,y:r.top+dy};
    positionWidgets();
  },()=>{
    el.classList.remove("moving");
    if(widgetMoved){positionWidgets();save();}
    setTimeout(()=>widgetMoved=false,0);
  });
});
widgets.addEventListener("click",e=>{
  const id=e.target.closest(".widget")?.dataset.widget;
  if(!id||e.target.closest("button")||widgetMoved)return;
  openWidget(id);
});
widgets.addEventListener("keydown",e=>{
  if(e.target.matches(".widget")&&["Enter"," "].includes(e.key)){e.preventDefault();e.stopPropagation();e.target.click();}
});
function lockScreen(){
  dismissPlanBanner();
  const now=new Date();
  overlay("locked",`<article><b>${now.getMonth()+1}月${now.getDate()}日　星期${dayNames[now.getDay()]}</b>
    <h1>${now.toTimeString().slice(0,5)}</h1><div class="grow"></div>
    <img src="assets/sea.webp" alt=""><strong>练习账户</strong>
    ${button("dismiss","解锁","lock-keyhole-open","点按解锁","soft")}</article>`);
  shade.style.background=desktopBackground();
}
function dockItem(name,action,label,opened,size,content=""){
  return `<button data-do="${action}" data-label="${esc(label)}" aria-label="${esc(label)}"
    draggable="${action.startsWith("dock:")&&name!=="finder"}" class="${opened?"running":""}">${content||art(name,size,data.prefs.iconMode)}</button>`;
}
function verticalDock(){return data.prefs.dockSide!=="bottom";}
let lastDockHtml=null,lastDockSize=0;
let dockMetrics=null,dockHoverRaf=0,dockPointer=null;
function invalidateDockMetrics(){
  dockMetrics=null;
  if(dockHoverRaf){cancelAnimationFrame(dockHoverRaf);dockHoverRaf=0;}
}
function drawDock(){
  const avail=new Set(availableApps());
  const apps=data.dock.filter(a=>a==="apps"||avail.has(a));
  const recentApps=data.prefs.showRecent?(data.recents||[]).filter(a=>isInstalled(a)&&!apps.includes(a)).slice(0,3):[];
  const extras=[...new Set([...recentApps,...running])].filter(a=>!apps.includes(a));
  const mini=data.prefs.minToApp?[]:[...wins.values()].filter(w=>w.min);
  const axis=verticalDock()?innerHeight-30:innerWidth;
  const handover=handoffIcon();
  const favorites=(data.shortcuts||[]).filter(id=>(data.files[id]||targetFolder(id))&&!trashed(id));
  const pagesPinned=Object.entries(data.webApps||{});
  const count=apps.length+extras.length+2+mini.length+favorites.length+pagesPinned.length+(handover?1:0);
  const size=Math.max(12,Math.min(data.prefs.size,Math.floor((axis-66)/count)-8));
  if(size!==lastDockSize){
    lastDockSize=size;
    dock.style.setProperty("--dock-size",size+"px");
    invalidateDockMetrics();
  }
  const unread=data.prefs.mailBadges&&noticeOptions("mail").enabled?unreadMail().length:0;
  const overdue=data.reminders.filter(r=>!r.deleted&&isOverdue(r)).length;
  const render=a=>{
    const badgeCount=a==="mail"?unread:a==="reminders"?overdue:0;
    const badge=badgeCount?`<span class="dock-badge">${badgeCount>99?"99+":badgeCount}</span>`:"";
    return dockItem(a,"dock:"+a,nameOf(a),running.has(a),size,badge?art(a,size,data.prefs.iconMode)+badge:"");
  };
  const html=apps.map(render).join("")+pagesPinned.map(([key,info])=>siteIcon(key,info,size)).join("")+(extras.length?"<i></i>"+extras.map(render).join(""):"")+"<i></i>"+handover+
    mini.map(w=>dockItem(w.app,"unmin:"+w.id,windowLabel(w),false,size,`<span class="miniature" data-mirror="${w.id}"></span>${art(w.app,Math.max(12,size*.41))}`)).join("")+
    favorites.map(id=>dockItem("shortcut","dockFile:"+id,placeName(id),false,size,virtualItem(id).kind==="folder"?dockFolderArt(id,size):fileArt(id,virtualItem(id),size))).join("")+
    dockItem("downloads","downloads","下载",false,size,dockFolderArt("downloads",size))+dockItem(childrenOf("trash").length?"full":"trash","bin","废纸篓",false,size);
  if(html===lastDockHtml)return;
  lastDockHtml=html;
  invalidateDockMetrics();
  dock.innerHTML=html;
  fillMirrors(dock);
}
function dockMenu(btn,event){
  const [kind,app]=btn.dataset.do.split(":");
  let menu=[[btn.dataset.do,"打开"]];
  if(kind==="downloads"||kind==="dockFile"&&virtualItem(app)?.kind==="folder"){
    const id=kind==="downloads"?"downloads":app;
    menu.push(...folderMenu(id));
  }
  if(kind==="webOpen")menu.push(["webRemove:"+app,"从程序坞中移除"]);
  if(kind==="dockFile")menu.push(["dockRemove:"+app,"从程序坞中移除"]);
  if(kind==="bin")menu.push(["empty","清倒废纸篓…"]);
  if(kind==="dock"){
    const list=[...wins.values()].filter(w=>w.app===app);
    if(list.length)menu.unshift(...list.map(w=>["unmin:"+w.id,windowLabel(w)]),null);
    if(app!=="finder"&&app!=="apps")menu.push(["pin:"+app,data.dock.includes(app)?"从程序坞中移除":"在程序坞中保留"]);
    if(app==="finder")menu.push(["findernew","新建访达窗口"]);
    if(data.desktopOrder.length>1&&app!=="apps")menu.push(...assignmentMenu(app),null);
    if(list.length)menu.push(["appWindows:"+app,"显示所有窗口"]);
    if(running.has(app))menu.push(["hideDock:"+app,list.length&&list.every(w=>w.hidden)?"显示":"隐藏"]);
    if(running.has(app)&&app!=="finder")menu.push(["kill:"+app,"退出"]);
  }
  menuAt(event.clientX,event.clientY,menu,"menu",!verticalDock());
  if(kind==="downloads")signal("stackMenu","downloads");
}
function bounce(app){
  if(data.prefs.reduce||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const el=$('[data-do="dock:'+app+'"] .art',dock);
  const offset=verticalDock()?"translateX("+(data.prefs.dockSide==="left"?9:-9)+"px)":"translateY(-13px)";
  el?.animate([{transform:"none"},{transform:offset,offset:.4},{transform:"none"}],{duration:360,easing:"ease-out"});
}
let dockDrag="";
dock.addEventListener("dragstart",e=>{
  const btn=e.target.closest("button");
  if(!btn?.draggable)return;
  invalidateDockMetrics();
  dockDrag=btn.dataset.do.slice(5);
  e.dataTransfer.effectAllowed="move";
  e.dataTransfer.setData("text/plain",nameOf(dockDrag));
  btn.classList.add("lifting");
});
dock.addEventListener("dragover",e=>{
  if(!dockDrag&&dragged.length&&canPinHere(e.target)){
    e.preventDefault();e.stopPropagation();dock.classList.add("pin-target");
    e.dataTransfer.dropEffect="copy";return;
  }
  if(!dockDrag)return;
  e.preventDefault();e.stopPropagation();
  e.dataTransfer.dropEffect="move";
  const target=e.target.closest("button");
  $$(".insert",dock).forEach(el=>el.classList.remove("insert"));
  if(target)target.classList.add("insert");
});
dock.addEventListener("drop",e=>{
  dock.classList.remove("pin-target");
  if(!dockDrag&&dragged.length&&canPinHere(e.target)){
    e.preventDefault();e.stopPropagation();pinDragged();return;
  }
  if(!dockDrag)return;
  e.preventDefault();e.stopPropagation();
  const dest=e.target.closest("button")?.dataset.do.split(":")[1];
  if(dest!==dockDrag){
    data.dock=data.dock.filter(a=>a!==dockDrag);
    const i=dest?data.dock.indexOf(dest):-1;
    data.dock.splice(i<0?data.dock.length:Math.max(i,1),0,dockDrag);
    save();signal("reorder");
  }
  dockDrag="";
  $$(".lifting,.insert",dock).forEach(el=>el.classList.remove("lifting","insert"));
  drawDock();
});
dock.addEventListener("dragend",()=>{
  dock.classList.remove("pin-target");dockDrag="";
  $$(".lifting,.insert",dock).forEach(el=>el.classList.remove("lifting","insert"));
  drawDock();
});
function readDockMetrics(){
  const vertical=verticalDock(),r=dock.getBoundingClientRect(),buttons=$$("button",dock);
  const limit=clamp((vertical?innerHeight-30-r.height:innerWidth-r.width)/84,0,1);
  const items=buttons.map(b=>({
    el:b,
    relCenter:vertical?b.offsetTop+b.offsetHeight/2:b.offsetLeft+b.offsetWidth/2,
    denom:b.offsetWidth+7
  }));
  return {vertical,left:r.left,top:r.top,limit,items};
}
function applyDockMagnify(){
  dockHoverRaf=0;
  if(!dockPointer||!data.prefs.zoom||dockDrag||data.prefs.reduce)return;
  if(!dockMetrics)dockMetrics=readDockMetrics();
  const {vertical,left,top,limit,items}=dockMetrics;
  let baseX=left,baseY=top;
  if(data.prefs.autoDock||immersed(front)){
    const r=dock.getBoundingClientRect();
    baseX=r.left;baseY=r.top;
  }
  const mid=vertical?baseY:baseX;
  const pos=vertical?dockPointer.y:dockPointer.x;
  dock.style.setProperty("--shine-x",(dockPointer.x-baseX).toFixed(1)+"px");
  dock.style.setProperty("--shine-y",(dockPointer.y-baseY).toFixed(1)+"px");
  for(let i=0;i<items.length;i++){
    const item=items[i];
    const delta=(mid+item.relCenter-pos)/item.denom;
    const grow=Math.exp(-delta*delta*.55);
    const shift=Math.tanh(delta*.89)*25*limit;
    const scale=1+grow*(.22+limit*.27);
    const move=vertical?`translateY(${shift.toFixed(2)}px)`:`translateX(${shift.toFixed(2)}px)`;
    const st=item.el.style;
    st.transform=`${move} scale(${scale.toFixed(4)})`;
    st.setProperty("--inverse",(1/scale).toFixed(4));
  }
}
dock.addEventListener("pointerenter",()=>{
  if(data.prefs.zoom&&!dockDrag&&!data.prefs.reduce)dockMetrics=readDockMetrics();
});
dock.addEventListener("pointermove",e=>{
  if(!data.prefs.zoom||dockDrag||data.prefs.reduce)return;
  dockPointer={x:e.clientX,y:e.clientY};
  if(!dockHoverRaf)dockHoverRaf=requestAnimationFrame(applyDockMagnify);
});
dock.addEventListener("pointerleave",()=>{
  dockPointer=null;
  const items=dockMetrics?.items;
  invalidateDockMetrics();
  if(items){for(let i=0;i<items.length;i++)items[i].el.removeAttribute("style");}
  else{for(const b of $$("button",dock))b.removeAttribute("style");}
});
function controls(){
  renderControls();
  signal("controls");
}
function desktopAction(action,arg,w,el){
  switch(action){
    case "music":music();break;
    case "dockside":updatePrefs("dockSide",arg);drawWidgets();break;
    case "tone":updatePrefs("iconMode",arg);break;
    case "pin":
      if(data.dock.includes(arg))data.dock=data.dock.filter(a=>a!==arg);
      else data.dock.push(arg);
      save();drawDock();break;
    case "hideDock":
      if(recent(arg)?.hidden)launch(arg);
      else hideApp(arg);
      break;
    case "findernew":launch("finder",{another:true});break;
    case "tidy":data.positions={};placeDesktopItems();save();break;
    case "worldclock":
      overlay("dialog",`<div class="world-clock glass sheet">${clockWidget()}<time>${new Date().toTimeString().slice(0,8)}</time><p>${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</p>${button("dismiss","完成","","完成","primary")}</div>`);
      refreshClocks(true);break;
    default:return false;
  }
  return true;
}
refreshClocks(true);
setInterval(refreshClocks,1000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refreshClocks();});
window.addEventListener("resize",()=>{invalidateDockMetrics();positionWidgets();placeDesktopItems();drawStage();});

function windowLabel(w){
  const s=w.state;
  if(w.app==="terminal"&&s.sessions)return "终端 · "+placeName(currentShell(w).cwd);
  if(w.app==="finder")return placeName(currentDir(w));
  if(w.app==="safari"&&s.browser)return data.webApps?.[s.webApp]?.title||siteDetails(safariPage(s),s.browser[s.slot])?.title||"Safari 浏览器";
  return data.files[s.file]?.name||nameOf(w.app);
}
// Keep each preview inert and isolate its window styles from the board and Dock.
let previewStyles;
function getPreviewStyles(){
  if(!previewStyles){
    previewStyles=new CSSStyleSheet();
    const rules=[];
    for(const sheet of document.styleSheets){
      let cssRules;
      try{cssRules=sheet.cssRules;}catch{continue;}
      for(const rule of cssRules){
        if(rule.type===CSSRule.KEYFRAMES_RULE)continue;
        let text=rule.cssText;
        if(text.includes("backdrop-filter"))text=text.replace(/(?:-webkit-)?backdrop-filter\s*:[^;}]+;?/gi,"");
        if(text.includes("animation"))text=text.replace(/animation(?:-[a-z-]+)?\s*:[^;}]+;?/gi,"");
        if(text.includes("transition"))text=text.replace(/transition(?:-[a-z-]+)?\s*:[^;}]+;?/gi,"");
        rules.push(text);
      }
    }
    rules.push(".mirror,.mirror *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;animation:none!important;transition:none!important;box-shadow:none!important;text-shadow:none!important;will-change:auto!important}");
    previewStyles.replaceSync(rules.join("\n"));
  }
  return previewStyles;
}
function buildMirrorTemplate(w,maxNodes=260){
  let count=0;
  const root=w.el;
  function cloneSubtree(node){
    if(node.nodeType===3)return node.cloneNode(false);
    if(node.nodeType!==1)return null;
    if(node!==root&&(node.hidden||node.dataset.edge||node.style.display==="none"))return null;
    if(count>=maxNodes)return null;
    count++;
    if(node.tagName==="CANVAS"){
      if(node.width&&node.height&&(node.clientWidth||node.classList.contains("painted"))){
        try{
          const img=document.createElement("img");
          const wCap=node.closest(".pdf-reader")?Math.min(360,node.width):node.width;
          if(wCap<node.width){
            const tmp=document.createElement("canvas");
            tmp.width=wCap;tmp.height=Math.round(node.height*wCap/node.width);
            tmp.getContext("2d").drawImage(node,0,0,tmp.width,tmp.height);
            img.src=tmp.toDataURL();
          }else{
            img.src=node.toDataURL();
          }
          img.className=node.className;
          img.style.cssText=node.style.cssText;
          if(!img.style.width&&node.clientWidth)img.style.width=node.clientWidth+"px";
          if(!img.style.height&&node.clientHeight)img.style.height=node.clientHeight+"px";
          return img;
        }catch{}
      }
      return node.cloneNode(false);
    }
    const copy=node.cloneNode(false);
    if(copy.hasAttribute("autofocus"))copy.removeAttribute("autofocus");
    if(node.tagName==="TEXTAREA")copy.textContent=node.value;
    else if(node.tagName==="INPUT"){
      if(node.type==="checkbox"||node.type==="radio"){if(node.checked)copy.setAttribute("checked","");}
      else if(node.value)copy.setAttribute("value",node.value);
    }
    for(let child=node.firstChild;child;child=child.nextSibling){
      if(child.nodeType===1&&count>=maxNodes)break;
      const cloned=cloneSubtree(child);
      if(cloned)copy.appendChild(cloned);
    }
    return copy;
  }
  const view=cloneSubtree(root);
  view.removeAttribute("id");view.removeAttribute("hidden");
  view.classList.remove("dragging");
  view.classList.add("mirror");view.inert=true;
  return view;
}
function mountMirror(view,target,width,height,scale){
  if(!scale)return;
  view.style.cssText=`width:${width}px;height:${height}px;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(${scale});transform-origin:center;animation:none;pointer-events:none`;
  const shadow=target.shadowRoot||target.attachShadow({mode:"open"});
  shadow.adoptedStyleSheets=[getPreviewStyles()];
  shadow.replaceChildren(view);
}
function mirror(w,target,opts){
  const width=opts?.width||parseFloat(w.el.style.width)||w.rect.width;
  const height=opts?.height||parseFloat(w.el.style.height)||w.rect.height;
  const scale=opts?.scale??Math.min(target.clientWidth/width,target.clientHeight/height);
  if(!scale)return;
  const view=opts?.template?opts.template.cloneNode(true):buildMirrorTemplate(w,opts?.maxNodes??260);
  mountMirror(view,target,width,height,scale);
}
function fillMirrors(root){
  const targets=$$("[data-mirror]",root);
  if(!targets.length)return;
  const jobs=[];
  for(const target of targets){
    const w=wins.get(target.dataset.mirror);
    if(!w)continue;
    const width=parseFloat(w.el.style.width)||w.rect.width;
    const height=parseFloat(w.el.style.height)||w.rect.height;
    const scale=Math.min(target.clientWidth/width,target.clientHeight/height);
    if(scale)jobs.push({w,target,width,height,scale});
  }
  const templates=new Map();
  for(const {w,target,width,height,scale} of jobs){
    let tpl=templates.get(w.id);
    if(!tpl){tpl=buildMirrorTemplate(w,260);templates.set(w.id,tpl);}
    mountMirror(tpl.cloneNode(true),target,width,height,scale);
  }
}
function restoreWindow(id){
  const w=wins.get(id);
  if(!w)return;
  const from=w.min&&dockTarget(w)?.getBoundingClientRect();
  focusWin(w);
  if(from)flyWindow(w,w.el.getBoundingClientRect(),from,true);
  restoreTyping(w);
  signal("restore",w.app);
}
function stageKey(w){
  return w.stageGroup||(data.prefs.stageSingle?w.id:w.app);
}
function onSameStage(a,b){
  return a===b||stageKey(a)===stageKey(b);
}
function stagePeers(w){
  return [...wins.values()].filter(item=>visible(item)&&onSameStage(w,item));
}
function joinStage(w,point){
  if(!w||!front||!visible(w)||onSameStage(w,front))return;
  const group=front.stageGroup||uid();
  for(const win of [...stagePeers(front),...stagePeers(w)])win.stageGroup=group;
  if(point){
    w.mode="";w.positioned=true;
    w.rect.x=point.x-w.rect.width/2;
    w.rect.y=point.y-25;
  }
  focusWin(w);save();signal("stageJoined",w.app);
}
function canDetachFromStage(w,ev){
  if(!data.prefs.stage||!w.stageGroup)return false;
  const edge=data.prefs.dockSide==="left"?innerWidth-ev.clientX:ev.clientX;
  return edge<Math.min(innerWidth*.115,118)&&stagePeers(w).length>1;
}
function detachFromStage(w){
  const next=stagePeers(w).filter(other=>other!==w).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
  if(!next)return;
  w.stageGroup=uid();
  focusWin(next);save();signal("stageDetached",w.app);
}
let lastStageKey="";
function drawStage(){
  const enabled=data.prefs.stage&&!immersed(front);
  if(stage.hidden!==!enabled)stage.hidden=!enabled;
  stage.classList.toggle("autohide",!data.prefs.stageRecent);
  if(!enabled){
    if(lastStageKey!==""){lastStageKey="";stage.replaceChildren();}
    return;
  }
  const groups=new Map();
  const windows=[...wins.values()].filter(w=>visible(w)&&(!front||!onSameStage(front,w))).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex);
  for(const w of windows){
    const id=stageKey(w);
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(w);
  }
  const topGroups=[...groups.values()].slice(0,6);
  const key=topGroups.map(ms=>ms.map(w=>w.id+":"+windowLabel(w)).join(",")).join("|")+"@"+innerWidth+"x"+innerHeight;
  if(key===lastStageKey)return;
  lastStageKey=key;
  stage.replaceChildren();
  for(const members of topGroups){
    const w=members[0],item=document.createElement("button");
    item.dataset.do="unmin:"+w.id;
    item.dataset.app=w.app;
    item.title=members.map(windowLabel).join("、");
    item.setAttribute("aria-label",item.title);
    const apps=[...new Set(members.map(win=>win.app))];
    const previews=members.slice(0,3).reverse().map((win,index)=>`<span data-mirror="${win.id}" style="--level:${index}"></span>`).join("");
    const icons=apps.slice(0,3).map(app=>art(app,26)).join("");
    item.innerHTML=`<span class="stage-stack" style="--total:${Math.min(3,members.length)}">${previews}</span><span class="stage-icons">${icons}</span>`;
    stage.append(item);
  }
  fillMirrors(stage);
}
stage.addEventListener("pointerdown",e=>{
  const button=e.target.closest("button");
  if(!button||e.button||!front)return;
  const w=wins.get(button.dataset.do.split(":")[1]);
  if(!w)return;
  const start=button.getBoundingClientRect();
  let dragging=false;
  drag(e,(dx,dy,ev)=>{
    if(!button.isConnected||(!dragging&&Math.abs(dx)+Math.abs(dy)<6))return;
    if(!dragging){
      dragging=true;
      button.setPointerCapture(ev.pointerId);
      button.classList.add("lifting");
    }
    button.style.translate=dx+"px "+dy+"px";
  },ev=>{
    if(!dragging)return;
    button.style.translate="";button.classList.remove("lifting");
    if(ev.type!=="pointerup"||!button.isConnected)return;
    const inward=data.prefs.dockSide==="left"?ev.clientX<start.left:ev.clientX>start.right;
    if(inward)joinStage(w,{x:ev.clientX,y:ev.clientY});
    else button.addEventListener("click",click=>click.stopPropagation(),{once:true});
  });
});
document.addEventListener("pointermove",e=>{
  if(stage.hidden||data.prefs.stageRecent||modalType||!board.hidden)return;
  const edge=data.prefs.dockSide==="left"?innerWidth-e.clientX:e.clientX;
  if(edge<6)stage.classList.add("expanded");
  if(edge>180)stage.classList.remove("expanded");
});
function missionCard(w){
  return `<button data-do="unmin:${w.id}" draggable="true" data-win="${w.id}">
    <span data-mirror="${w.id}"></span><b>${art(w.app,24)}${esc(windowLabel(w))}</b></button>`;
}
function spaceCard(number){
  const regular=!!desktopSlots[number];
  const residents=[...wins.values()].filter(w=>!w.hidden&&!w.min&&(w.space===number||regular&&followsDesktop(w)))
    .sort((a,b)=>a.el.style.zIndex-b.el.style.zIndex);
  const title=regular?"桌面 "+(data.desktopOrder.indexOf(desktopSlots[number])+1):
    residents.sort((a,b)=>a.side==="left"?-1:b.side==="left"?1:0).map(w=>nameOf(w.app)).join(" + ");
  const mirrors=residents.slice(-6).map(win=>{
    const style=win.el.style;
    const x=parseFloat(style.left)||0,y=parseFloat(style.top)||0;
    const width=parseFloat(style.width)||win.rect.width,height=parseFloat(style.height)||win.rect.height;
    const box=maxRect(win);
    return `<span data-mirror="${win.id}" style="left:${100*x/(box.x+box.width)}%;top:${100*y/innerHeight}%;width:${100*width/(box.x+box.width)}%;height:${100*height/innerHeight}%"></span>`;
  }).join("");
  const remove=number>1?button("rmspace:"+number,regular?"移除此桌面":"退出全屏幕",regular?"x":"minimize-2"):"";
  return `<div class="space-tile">
    <button data-do="space:${number}" data-space="${number}" draggable="${regular}" class="${number===space?"current":""}">
    <span class="space-image" style="background:${esc(desktopBackground(number))}">${mirrors}</span>
    <span class="space-name">${esc(title)}</span></button>${remove}</div>`;
}
function showBoard(type){
  closePop();closeModal();
  board.hidden=false;board.className=type;
  document.body.classList.remove("peek");
  if(type==="switch")return switcherPanel();
  board.style.setProperty("--desktop-ratio",innerWidth/innerHeight);
  const desktops=Array.from({length:spaces},(_,i)=>spaceCard(i+1)).join("");
  const list=[...wins.values()].filter(visible);
  const groups=new Map();
  for(const w of list){
    const id=data.prefs.missionGroups?w.app:w.id;
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push(w);
  }
  const cols=Math.max(1,Math.ceil(Math.sqrt(groups.size)));
  const rows=Math.max(1,Math.ceil(groups.size/cols));
  const height=Math.max(112,Math.floor((innerHeight*.69-rows*46)/rows));
  const panels=[...groups.values()].map(group=>{
    if(group.length===1)return missionCard(group[0]);
    return `<div class="mission-group"><div>${group.map(missionCard).join("")}</div>
      <strong>${art(group[0].app,22)}${esc(nameOf(group[0].app))}</strong></div>`;
  }).join("");
  board.innerHTML=`<header>${desktops}${data.desktopOrder.length<desktopLimit?button("addspace","添加桌面","plus"):""}</header>
    <section style="--cols:${cols};--row-size:${height}px">${panels||"没有打开的窗口"}</section>`;
  fillMirrors(board);animateOverview();
  $("button.current",board)?.scrollIntoView({inline:"nearest",block:"nearest"});
  signal("mission");
}
let spaceDrag,orderingSpace=0;
board.addEventListener("wheel",e=>{
  const header=e.target.closest(".mission header");
  if(!header||header.scrollWidth<=header.clientWidth||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
  e.preventDefault();header.scrollLeft+=e.deltaY;
},{passive:false});
board.addEventListener("dragstart",e=>{
  orderingSpace=Number(e.target.closest("[data-space]")?.dataset.space||0);
  if(orderingSpace){e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","桌面 "+orderingSpace);return;}
  spaceDrag=e.target.closest("[data-win]")?.dataset.win;
  if(!spaceDrag)return;
  e.dataTransfer.setData("text/plain",windowLabel(wins.get(spaceDrag)));
  e.dataTransfer.effectAllowed="move";
});
board.addEventListener("dragover",e=>{
  if(!spaceDrag&&!orderingSpace)return;
  e.preventDefault();e.stopPropagation();
  const target=e.target.closest("[data-space],[data-do=addspace]");
  for(const el of $$(".insert",board))el.classList.remove("insert");
  if(target)target.classList.add("insert");
});
board.addEventListener("drop",e=>{
  const w=wins.get(spaceDrag),target=e.target.closest("[data-space],[data-do=addspace]");
  if(orderingSpace&&target?.dataset.space){
    e.preventDefault();e.stopPropagation();reorderDesktop(orderingSpace,Number(target.dataset.space));orderingSpace=0;return;
  }
  if(!target||!w)return;
  e.preventDefault();e.stopPropagation();
  spaceDrag=null;
  moveToSpace(w,target);
});
function moveToSpace(w,target){
  const dest=target.dataset.space?Number(target.dataset.space):spaces+1;
  if(w.space===dest)return;
  const resident=[...wins.values()].find(other=>other.space===dest&&immersed(other));
  if(resident?.mode==="split")return toast("这个分屏空间已有两个窗口。");
  if(immersed(w))return toast("请先退出全屏幕，再移动这个窗口。");
  if(resident){
    w.homeSpace=w.space;w.mode="split";w.side="right";
    resident.mode="split";resident.side="left";w.splitRatio=resident.splitRatio=.5;
  }
  if(dest>spaces&&!addDesktop())return;
  if(!resident&&data.pinnedDesktops?.[w.app])delete data.pinnedDesktops[w.app];
  w.space=dest;save();
  focusWin(topWin());arrange();showBoard("mission");if(w.space===2)signal("transferWindow",w.app);
}
board.addEventListener("dragend",()=>{spaceDrag=null;orderingSpace=0;for(const node of $$(".insert",board))node.classList.remove("insert");});
const divider=byId("divider");
function immersed(w){return w?.mode==="full"||w?.mode==="split";}
function partnerOf(w){
  return [...wins.values()].find(other=>other!==w&&other.mode==="split"&&other.space===w.space);
}
function syncDivider(){
  const hide=front?.mode!=="split";
  if(divider.hidden!==hide)divider.hidden=hide;
  if(!hide){
    const box=maxRect(front);
    divider.style.left=box.x+Math.round(box.width*front.splitRatio)-3+"px";
    divider.style.top=box.y+"px";
  }
}
divider.addEventListener("dblclick",()=>{
  const other=partnerOf(front);
  if(!other)return;
  front.splitRatio=other.splitRatio=.5;
  arrange();save();signal("splitEven");
});
divider.addEventListener("pointerdown",e=>{
  const first=front,other=partnerOf(first);
  if(!other||e.button)return;
  e.preventDefault();
  divider.setPointerCapture(e.pointerId);
  divider.classList.add("stretching");
  const initial=first.splitRatio;
  function resize(ev){
    if(ev.pointerId!==e.pointerId||first.mode!=="split"||other.mode!=="split")return;
    const {x,width}=maxRect(first);
    const margin=Math.min(.44,350/width);
    first.splitRatio=other.splitRatio=clamp((ev.clientX-x)/width,margin,1-margin);
    fit(first);fit(other);syncDivider();
  }
  drag(e,(dx,dy,ev)=>resize(ev),ev=>{
    if(ev.type==="pointerup")resize(ev);
    else{first.splitRatio=other.splitRatio=initial;arrange();}
    divider.classList.remove("stretching");
    if(Math.abs(first.splitRatio-initial)>.01){save();signal("splitResize",first.splitRatio);}
  });
});
function swapSplit(w){
  const other=partnerOf(w);
  if(!other)return;
  [w.side,other.side]=[other.side,w.side];arrange();save();signal("splitSwap",w.app);
}
function removeSpace(number){
  if(number<=1||number>spaces)return;
  const fallback=ordinaryDesktop(number-1);
  const removedId=desktopSlots[number];
  for(const w of wins.values()){
    if(w.space===number){
      if(immersed(w)){w.space=w.homeSpace||1;w.mode="";delete w.homeSpace;}
      else w.space=fallback;
    }
    if(w.space>number)w.space--;
    if(w.homeSpace===number)w.homeSpace=fallback;
    else if(w.homeSpace>number)w.homeSpace--;
  }
  forgetDesktop(number);spaces--;
  space=clamp(space===number?fallback:space>number?space-1:space,1,spaces);
  if(desktopSlots[space]){
    data.selectedDesktop=desktopSlots[space];
    for(const win of wins.values())if(followsDesktop(win))win.space=space;
  }
  refreshWallpaper();focusWin(topWin());syncChrome();
  if(removedId)signal("removedSpace",number);
}
function enterFull(w){
  w.homeSpace=w.space;
  w.mode="full";
  w.space=++spaces;
  desktopSlots.push(null);
  activateDesktop(w.space);
}
function leaveFull(w,keepFocus){
  const oldSpace=w.space;
  const other=partnerOf(w);
  w.mode="";
  w.space=w.homeSpace||1;
  delete w.homeSpace;
  if(other)other.mode="full";
  else removeSpace(oldSpace);
  if(keepFocus){
    activateDesktop(w.space);
    focusWin(w);
  }
  arrange();
}
let pendingSplit;
function choosePartner(w,side,replace=false){
  const candidates=[...wins.values()].filter(other=>other!==w&&!other.min&&!other.hidden&&!immersed(other));
  if(!candidates.length)return toast("再打开另一个窗口，就可以进行分屏浏览。");
  pendingSplit={w,side,replace};
  board.hidden=false;board.className="pairing";
  board.innerHTML=`<header>${replace?"替换拼贴窗口":"选择另一个窗口"}</header><section>${candidates.map(win=>`<button data-do="pair:${win.id}" data-app="${win.app}"><span data-mirror="${win.id}"></span><b>${art(win.app,23)}${esc(windowLabel(win))}</b></button>`).join("")}</section>`;
  fillMirrors(board);$("button",board)?.classList.add("current");
  signal("splitChoose",replace?"replace":side);
}
function pairWith(id){
  const other=wins.get(id);
  if(!pendingSplit||!other||immersed(other))return;
  const {w,side,replace}=pendingSplit;
  pendingSplit=null;
  if(!wins.has(w.id)||w===other)return;
  const remaining=replace?partnerOf(w):w;
  if(!remaining)return;
  if(!immersed(w))enterFull(w);
  other.homeSpace=other.space;other.space=w.space;
  if(replace){
    other.splitRatio=remaining.splitRatio;other.side=w.side;
    w.space=w.homeSpace||1;w.mode="";delete w.homeSpace;
  }else{
    w.side=side;
    other.side=side==="left"?"right":"left";
    w.splitRatio=other.splitRatio=.5;
  }
  remaining.mode=other.mode="split";
  focusWin(other);arrange();save();
  signal(replace?"splitReplace":"splitPair",other.app);
}
function separateFull(w){
  const other=partnerOf(w);
  if(!other)return;
  other.mode=w.mode="full";
  w.space=++spaces;
  desktopSlots.push(null);
  activateDesktop(w.space);
  syncChrome();save();signal("splitAlone",w.app);
}
const expandedPiles=new Set();
const pileNames={pdf:"PDF 文稿",image:"图像",text:"文稿",zip:"归档",dmg:"磁盘映像",movie:"影片"};
const pileModes={kind:"种类",date:"修改日期",added:"添加日期",opened:"上次打开日期",tag:"标签"};
function pileMenuRows(){
  return Object.entries(pileModes).map(([mode,title])=>["pileBy:"+mode,((data.prefs.pileBy||"kind")===mode?"✓　":"")+title]);
}
function pileGroup(file){
  const mode=data.prefs.pileBy||"kind";
  if(mode==="kind")return [file.kind,pileNames[file.kind]];
  if(mode==="tag"){
    const tag=fileTagIds(file)[0];
    return [tag==null?"unlabelled":"tag-"+tag,tagName(tag)||"无标签"];
  }
  const time=mode==="date"?file.date:mode==="opened"?file.opened:file.added||file.date;
  const title=time?groupLabel({date:time},"date"):"从未打开";
  return [encodeURIComponent(title),title];
}
function desktopStacks(files){
  const groups=new Map();
  let body="";
  for(const [id,f] of files){
    if(!pileNames[f.kind]){body+=itemMarkup(null,id,f);continue;}
    const [key,title]=pileGroup(f);
    if(!groups.has(key))groups.set(key,{title,list:[]});
    groups.get(key).list.push([id,f]);
  }
  for(const [key,{title,list}] of groups){
    const expanded=expandedPiles.has(key);
    const icons=list.slice(0,3).reverse().map(([id,f])=>fileArt(id,f,57)).join("");
    body+=`<button class="item pile ${expanded?"expanded":""}" data-do="pile:${key}" aria-expanded="${expanded}">
      <span class="tile">${expanded?icon("chevron-down",34):icons}</span><span class="filename">${esc(title)}（${list.length}）</span></button>`;
    if(expanded)body+=list.map(([id,f])=>itemMarkup(null,id,f)).join("");
  }
  return body;
}
desktop.addEventListener("wheel",event=>{
  const pile=event.target.closest(".pile:not(.expanded)");
  if(!pile||Math.max(Math.abs(event.deltaX),Math.abs(event.deltaY))<2)return;
  const mode=pile.dataset.do.split(":")[1];
  const files=contents(null).filter(([,f])=>pileNames[f.kind]&&pileGroup(f)[0]===mode);
  if(files.length<2)return;
  event.preventDefault();
  const delta=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;
  const index=(Number(pile.dataset.n||0)+Math.sign(delta)+files.length)%files.length;
  pile.dataset.n=index;
  const [key,file]=files[index];
  $(".tile",pile).innerHTML=fileArt(key,file,60);
  $(".filename",pile).textContent=displayName(file);
  selectFiles(null,[key]);
  signal("pilePeek",key);
},{passive:false});
desktop.addEventListener("pointerout",e=>{
  const pile=e.target.closest(".pile[data-n]");
  if(!pile||pile.contains(e.relatedTarget))return;
  const key=pile.dataset.do.split(":")[1];
  const files=contents(null).filter(([,f])=>pileNames[f.kind]&&pileGroup(f)[0]===key);
  if(!files.length)return;
  delete pile.dataset.n;
  $(".tile",pile).innerHTML=files.slice(0,3).reverse().map(([id,f])=>fileArt(id,f,57)).join("");
  $(".filename",pile).textContent=pileGroup(files[0][1])[1]+"（"+files.length+"）";
});
function togglePile(kind){
  if(expandedPiles.has(kind))expandedPiles.delete(kind);
  else expandedPiles.add(kind);
  desktop.innerHTML=fileList(null);
  placeDesktopItems();signal("pile",kind,expandedPiles.has(kind));
}
function toggleStacks(){
  expandedPiles.clear();
  data.prefs.stacks=!data.prefs.stacks;
  selectFiles(null,[]);syncFiles();signal("stacks",data.prefs.stacks);
}


function revealDockAtEdge(e){
  const onDemand=data.prefs.autoDock||immersed(front);
  if(!onDemand||!board.hidden||modalType){
    if(dock.classList.contains("revealed"))dock.classList.remove("revealed");
    return;
  }
  const side=data.prefs.dockSide;
  const offset=side==="left"?e.clientX:side==="right"?innerWidth-e.clientX:innerHeight-e.clientY;
  const opened=dock.classList.contains("revealed");
  const boundary=opened?data.prefs.size+47:5;
  dock.classList.toggle("revealed",offset<=boundary||dock.contains(e.target));
}
document.addEventListener("pointermove",revealDockAtEdge);
document.addEventListener("pointerleave",()=>{if(dock.classList.contains("revealed"))dock.classList.remove("revealed");});


// Detect quick reversals over meaningful travel, ignoring slow motion and pointer jitter.
let shakeOrigin=0,shakeDirection=0,shakeStart=0,shakeTurns=0,shrinkTimer;
document.addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse"||e.buttons||!data.prefs.shakePointer)return;
  if(!shakeStart||e.timeStamp-shakeStart>700){
    shakeOrigin=e.clientX;shakeStart=e.timeStamp;shakeTurns=0;shakeDirection=0;
    return;
  }
  const travel=e.clientX-shakeOrigin;
  if(Math.abs(travel)<45)return;
  if(shakeDirection===-Math.sign(travel))shakeTurns++;
  shakeDirection=Math.sign(travel);
  shakeOrigin=e.clientX;
  if(shakeTurns<3)return;
  document.body.classList.add("locate-pointer");
  clearTimeout(shrinkTimer);
  shrinkTimer=setTimeout(()=>document.body.classList.remove("locate-pointer"),650);
});

