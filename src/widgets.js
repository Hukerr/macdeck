"use strict";

const widgetShapes={small:"小型",medium:"中型",large:"大型"};
const worldZones={
  local:"本地时间","Asia/Shanghai":"上海","Asia/Tokyo":"东京","Europe/London":"伦敦",
  "Europe/Paris":"巴黎","America/New_York":"纽约","America/Los_Angeles":"洛杉矶","Australia/Sydney":"悉尼"
};
function widgetSize(id,area="desktop"){
  if(id==="class")return "medium";
  const sizes=area==="desktop"?data.widgetSizes:data.noticeSizes;
  return sizes?.[id]||"small";
}
function widgetMarkup(id,area="desktop",size=widgetSize(id,area)){
  return `<section class="widget w-${id} widget-${size}" data-widget="${id}" data-place="${area}"
    tabindex="0" role="group" aria-label="${widgetTitles[id]}">${widgetBody(id,size)}</section>`;
}
function clockCity(zone){
  const name=worldZones[zone];
  return `<div class="city" data-city="${zone}"><b>${name}</b><time></time><small></small></div>`;
}
function cityClock(size){
  const locations=data.clockZones||["Asia/Shanghai","Europe/London","America/New_York","America/Los_Angeles"];
  if(size==="small")return clockWidget();
  return `<div class="world-grid">${locations.map(clockCity).join("")}</div>`;
}
const zoneFormatters=new Map();
function updateCities(d){
  const cities=document.getElementsByClassName("city");
  if(!cities.length)return;
  const minKey=d.getHours()*60+d.getMinutes();
  for(let i=0;i<cities.length;i++){
    const city=cities[i];
    if(city._cityMin===minKey)continue;
    const zone=city.dataset.city;
    if(!zone||!Object.hasOwn(worldZones,zone))continue;
    if(!zoneFormatters.has(zone))zoneFormatters.set(zone,new Intl.DateTimeFormat("zh-CN",{
      hour:"2-digit",minute:"2-digit",weekday:"short",hourCycle:"h23",timeZone:zone==="local"?undefined:zone
    }));
    const parts=Object.fromEntries(zoneFormatters.get(zone).formatToParts(d).map(p=>[p.type,p.value]));
    const time=parts.hour+":"+parts.minute;
    city._cityMin=minKey;
    const timeEl=$("time",city);
    if(timeEl.textContent!==time){
      timeEl.textContent=time;
      $("small",city).textContent=parts.weekday;
      city.classList.toggle("night",Number(parts.hour)<6||Number(parts.hour)>=19);
    }
  }
}
function widgetAppointments(size){
  const month=calendarWidget(new Date());
  if(size==="small")return month;
  const day=today(),days=entriesByDay(day,afterDays(day,6));
  const rows=[];
  for(const [key,items] of days){
    for(const r of items){
      if(r.event.done||r.current!==r.day&&key!==day)continue;
      const title=esc(r.event.title);
      rows.push(`<button title="${title}" data-do="openPlan:${r.event.id}" style="--color:${planColor(r.event,r.task)}">
        <small>${key===day?"今天":shortDate(key)}　${r.start||"全天"}</small><b>${title}</b></button>`);
    }
  }
  if(!rows.length)rows.push("<small>未来七天没有日程</small>");
  return `<div class="widget-agenda">${rows.slice(0,size==="large"?6:3).join("")}</div><div class="widget-month">${month}</div>`;
}
function widgetTasks(size){
  const group=data.lists.find(g=>g.id===data.widgetList);
  const filter=group?.id||"all",records=tasksIn(filter);
  const label=group?.name||"提醒事项",limit={small:3,medium:3,large:8}[size];
  const buttons=records.slice(0,limit).map(task=>`<button class="widget-task" data-do="widgetCheck:${task.id}" title="完成 ${esc(task.title)}">
    ${icon("circle",16)}<span>${esc(task.title)}</span>${size!=="small"&&task.day?`<small>${taskDue(task)}</small>`:""}</button>`).join("");
  return `<strong style="--color:${planColors[group?.color||0]}"><span>${esc(label)}</span><b>${records.length}</b></strong>${buttons||"<p>全部完成</p>"}`;
}
function widgetNote(){
  const candidates=data.notes.filter(n=>!n.deleted);
  const selected=candidates.find(n=>n.id===data.widgetNote)||candidates[0];
  return `<strong>${icon("notebook-pen",16)}备忘录</strong><p>${esc(selected?.body||"新建备忘录")}</p>`;
}
function widgetPhoto(){
  const id=data.widgetPhoto;
  const f=id&&data.files[id]&&!trashed(id)?data.files[id]:data.files.mount;
  if(!f||f.kind!=="image"||trashed(id||"mount"))return `<img draggable="false" src="assets/mount.webp" alt="碧湖泛舟">`;
  return `<img src="${esc(imageUrl(f))}" alt="${esc(f.name)}" draggable="false" style="transform:rotate(${f.turn||0}deg)">`;
}
function openWidget(id){
  document.body.classList.remove("peek");
  closePop();
  if(id==="notes"&&data.notes.some(n=>!n.deleted&&n.id===data.widgetNote))return launch("notes",{note:data.widgetNote,recentlyDeleted:false});
  if(id==="photos"&&data.files[data.widgetPhoto]&&!trashed(data.widgetPhoto))return launch("photos",{file:data.widgetPhoto,zoom:1});
  if(id==="reminders"&&data.widgetList)return launch("reminders",{filter:data.widgetList,query:""});
  route(widgetOpen[id]);
}
function widgetMenu(widget,x,y){
  const id=widget.dataset.widget,area=widget.dataset.place;
  const size=widgetSize(id,area);
  const canEdit=["notes","reminders","photos","time"].includes(id);
  const rows=[["widgetOpen:"+id,"打开"+widgetTitles[id]]];
  if(canEdit)rows.push(["widgetEdit:"+id+"@"+area,"编辑“"+widgetTitles[id]+"”…"]);
  if(id!=="class"){
    rows.push(null);
    for(const [key,name] of Object.entries(widgetShapes)){
      if(id==="time"&&key==="large")continue;
      rows.push(["widgetSize:"+[id,area,key].join("@"),(size===key?"✓　":"　　")+name]);
    }
  }
  rows.push(null,["widgets:"+area,"编辑小组件…"],[(area==="notice"?"noticeRemove:":"widgetRemove:")+id,"移除小组件"]);
  menuAt(x,y,rows);
}
function editWidget(id,area){
  let controls;
  const select=(name,options,selected)=>`<select aria-label="${name}">${optionsMarkup(options,selected)}</select>`;
  if(id==="time"){
    const zones=data.clockZones||["Asia/Shanghai","Europe/London","America/New_York","America/Los_Angeles"];
    controls=zones.map((city,i)=>`<label>城市 ${i+1}${select("城市 "+(i+1),Object.entries(worldZones),city)}</label>`).join("");
  }else{
    let options,selected;
    if(id==="reminders"){options=[["all","全部"],...data.lists.map(g=>[g.id,g.name])];selected=data.widgetList;}
    if(id==="notes"){options=[["","最新备忘录"],...data.notes.filter(n=>!n.deleted).map(n=>[n.id,n.body.split("\n")[0]||"新建备忘录"])];selected=data.widgetNote;}
    if(id==="photos"){options=entries().filter(([key,f])=>f.kind==="image"&&!trashed(key)).map(([key,f])=>[key,f.name]);selected=data.widgetPhoto||"mount";}
    controls=`<label>${id==="reminders"?"列表":widgetTitles[id]}${select(widgetTitles[id],options,selected)}</label>`;
  }
  overlay("widget-editor",`<article class="glass sheet"><h3>编辑“${widgetTitles[id]}”</h3>${controls}
    <footer>${button("dismiss","取消","","取消","soft")}${button("saveWidget:"+id+"@"+area,"完成","","完成","primary")}</footer></article>`);
}
function setWidgetSize(id,area,size){
  const sizes=area==="notice"?(data.noticeSizes??={}):(data.widgetSizes??={});
  sizes[id]=size;
  if(area==="desktop")drawWidgets();
  else showNotifications();
  save();signal("widgetSize",id,size);
}
function updateWidgetPrefs(id,area){
  const values=$$("select",shade).map(el=>el.value);
  if(id==="time"){
    data.clockZones=values;
    const sizes=area==="notice"?(data.noticeSizes??={}):(data.widgetSizes??={});
    sizes.time="medium";
  }
  if(id==="notes")data.widgetNote=values[0];
  if(id==="photos")data.widgetPhoto=values[0];
  if(id==="reminders")data.widgetList=values[0];
  closeModal();drawWidgets();save();
  if(area==="notice")showNotifications();
}
function noticeWidgets(){
  return data.noticeWidgets??=["calendar","time"];
}
function widgetCollection(area){
  return area==="notice"?noticeWidgets():data.widgets;
}
function widgetGallery(area="desktop",filter="",search=""){
  const current=widgetCollection(area);
  const nav=[["","全部小组件"],...Object.entries(widgetTitles)].map(([key,name])=>
    button("widgetCategory:"+key,name,key?"":"layout-grid",(key?art(key==="time"?"clock":key,21):"")+name,key===filter?"side current":"side")).join("");
  const cards=Object.entries(widgetTitles).map(([id,n])=>{
    const placed=current.includes(id);
    return `<div class="widget-card" data-sample="${id}" draggable="true">
      <div inert>${widgetMarkup(id,"gallery",id==="class"?"medium":"small")}</div>
      ${button("widgetChange:"+id,n,placed?"circle-minus":"circle-plus",n,"widget-add "+(placed?"placed":""))}</div>`;
  }).join("");
  const tabs=button("widgetArea:desktop","桌面","","桌面",area==="desktop"?"selected":"")+
    button("widgetArea:notice","通知中心","","通知中心",area==="notice"?"selected":"");
  overlay("widget-gallery",`<section class="glass" data-area="${area}" data-filter="${filter}">
    <header><strong>编辑小组件</strong><div class="segments">${tabs}</div>${button("dismiss","完成","","完成","primary")}</header>
    <main><aside><label class="searchbox">${icon("search",15)}<input placeholder="搜索" aria-label="搜索小组件" value="${esc(search)}"></label>${nav}</aside>
    <div class="widget-options">${cards}${blank("search","找不到小组件")}</div></main></section>`);
  const field=$("input",shade);
  field.oninput=()=>{
    const query=field.value.trim().toLowerCase();
    let count=0;
    for(const card of $$(".widget-card",shade)){
      const id=card.dataset.sample;
      card.hidden=(!query&&filter&&id!==filter)||!(widgetTitles[id]+id).toLowerCase().includes(query);
      if(!card.hidden)count++;
    }
    $(".blank",shade).hidden=count>0;
  };
  field.oninput();
  refreshClocks();
}
function changeWidget(id,area,position){
  const list=widgetCollection(area),i=list.indexOf(id);
  if(i<0)list.push(id);
  else if(!position)list.splice(i,1);
  if(area==="desktop"){
    if(position)data.widgetPositions[id]=position;
    else delete data.widgetPositions[id];
    drawWidgets();
  }
  save();signal("widget",id);
}
function widgetAction(action,arg,oldPop){
  const sample=modalType==="widget-gallery"?$("section[data-area]",shade):null;
  const area=sample?.dataset.area||"desktop";
  switch(action){
    case "widgets":widgetGallery(arg||(oldPop==="notifications"&&!training?"notice":"desktop"));signal("widgets");break;
    case "widgetCategory":widgetGallery(area,arg);break;
    case "widgetArea":widgetGallery(arg);break;
    case "widgetOpen":openWidget(arg);break;
    case "widgetEdit":editWidget(...arg.split("@"));break;
    case "saveWidget":updateWidgetPrefs(...arg.split("@"));break;
    case "widgetSize":setWidgetSize(...arg.split("@"));break;
    case "widgetCheck":{
      const i=data.reminders.findIndex(t=>t.id===arg&&!t.done&&!t.deleted);
      if(i>=0){toggleTask(i);signal("widgetChecked",arg);}
      if(oldPop==="notifications")showNotifications();
      break;
    }
    case "widgetChange":{
      const query=$("input",sample).value;
      const filter=sample.dataset.filter;
      changeWidget(arg,area);
      widgetGallery(area,filter,query);
      break;
    }
    case "widgetRemove":changeWidget(arg,"desktop");break;
    case "noticeRemove":changeWidget(arg,"notice");showNotifications();break;
    default:return false;
  }
  return true;
}

let widgetDrag=null;
function endWidgetDrag(){
  widgetDrag=null;
  shade.classList.remove("dragging-widget");
  for(const node of $$(".widget-insert"))node.classList.remove("widget-insert");
}
document.addEventListener("dragstart",e=>{
  const target=e.target.closest("[data-sample],.notice-widgets .widget");
  if(!target)return;
  widgetDrag={id:target.dataset.sample||target.dataset.widget,notice:!!target.dataset.widget};
  e.dataTransfer.setData("application/x-mac-practice-widget",widgetDrag.id);
  e.dataTransfer.effectAllowed=widgetDrag.notice?"move":"copy";
  if(!widgetDrag.notice)requestAnimationFrame(()=>{if(widgetDrag)shade.classList.add("dragging-widget");});
});
document.addEventListener("dragover",e=>{
  if(!widgetDrag)return;
  e.preventDefault();e.dataTransfer.dropEffect=widgetDrag.notice?"move":"copy";
  const next=e.target.closest(".notice-widgets .widget");
  for(const node of $$(".widget-insert"))node.classList.remove("widget-insert");
  if(next)next.classList.add("widget-insert");
});
document.addEventListener("drop",e=>{
  if(!widgetDrag)return;
  e.preventDefault();
  const {id,notice}=widgetDrag;
  endWidgetDrag();
  if(notice){
    const target=e.target.closest(".notice-widgets .widget")?.dataset.widget;
    if(!target||target===id)return;
    const list=noticeWidgets(),i=list.indexOf(target);
    list.splice(list.indexOf(id),1);list.splice(i,0,id);
    showNotifications();save();return;
  }
  if(!shade.classList.contains("widget-gallery"))return;
  const size=parseFloat(getComputedStyle(widgets).gridTemplateColumns.split(" ")[0]);
  const toNotice=$(".widget-gallery>section",shade)?.dataset.area==="notice"&&e.clientX>innerWidth-320;
  changeWidget(id,toNotice?"notice":"desktop",{x:e.clientX-size/2,y:e.clientY-size/2});
  closeModal();
  if(toNotice)showNotifications();
});
document.addEventListener("dragend",endWidgetDrag);
document.addEventListener("click",e=>{
  const card=e.target.closest(".widget-card");
  if(card&&!e.target.closest("button"))widgetAction("widgetChange",card.dataset.sample);
  const notice=e.target.closest(".notice-widgets .widget");
  if(notice&&!e.target.closest("button"))openWidget(notice.dataset.widget);
});
let lastWidgetGridW=0,lastWidgetGridCol=0;
function widgetGridUnit(){
  if(innerWidth!==lastWidgetGridW||!lastWidgetGridCol){
    lastWidgetGridW=innerWidth;
    lastWidgetGridCol=parseFloat(getComputedStyle(widgets).gridTemplateColumns.split(" ")[0])||150;
  }
  return lastWidgetGridCol;
}
function positionWidgets(){
  const all=[...widgets.children];
  if(!all.length)return;
  const gutter=innerWidth<=950?10:14;
  const inset=verticalDock()?data.prefs.size+36:0;
  const top=45,left=data.prefs.dockSide==="left"?inset:innerWidth<=950?12:18;
  const right=innerWidth-(data.prefs.dockSide==="right"?inset:0)-10;
  const bottom=innerHeight-(verticalDock()||data.prefs.autoDock?12:data.prefs.size+34);
  const preferred=widgetGridUnit()+gutter;
  const room={width:right-left-94,height:bottom-top};
  const priority=el=>el.classList.contains("moving")?2:data.widgetPositions[el.dataset.widget]?1:0;
  const first=[...all].sort((a,b)=>priority(b)-priority(a));
  const shape=el=>({columns:el.classList.contains("widget-small")?1:2,rows:el.classList.contains("widget-large")?2:1});
  function pack(elements,step,manual){
    const placed=[];
    for(const el of elements){
      const {columns,rows}=shape(el);
      const width=columns*step-gutter,height=rows*step-gutter;
      const origin=manual&&data.widgetPositions[el.dataset.widget];
      const candidates=[];
      if(origin)candidates.push({x:clamp(origin.x,left,right-width),y:clamp(origin.y,top,bottom-height),score:-1});
      for(let row=0;row*step+height<=room.height;row++){
        for(let col=0;col*step+width<=room.width;col++){
          const x=left+col*step,y=top+row*step;
          const score=origin?Math.hypot(x-origin.x,y-origin.y):Math.floor(col/2)*10000+row*100+col;
          candidates.push({x,y,score});
        }
      }
      const free=rect=>placed.every(p=>rect.x>=p.x+p.width+6||rect.x+width+6<=p.x||
        rect.y>=p.y+p.height+6||rect.y+height+6<=p.y);
      const spot=candidates.sort((a,b)=>a.score-b.score).find(free);
      if(!spot)return;
      placed.push({el,width,height,...spot});
    }
    return placed;
  }
  let step=preferred,layout=pack(first,step,true);
  const largest=[...all].sort((a,b)=>shape(b).rows-shape(a).rows||shape(b).columns-shape(a).columns);
  while(!layout&&step>55){
    layout=pack(largest,step,false);
    if(!layout)step-=3;
  }
  if(!layout)return;
  const factor=(step-gutter)/(preferred-gutter);
  for(const {el,x,y} of layout){
    const scale=factor<1?factor:1;
    Object.assign(el.style,{position:"fixed",left:x+"px",top:y+"px",transformOrigin:"top left",scale:String(scale)});
  }
}
