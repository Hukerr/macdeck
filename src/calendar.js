"use strict";

const calendarViews={day:"日",week:"周",month:"月",year:"年"};
const calendarWeekdays="一二三四五六日";
function calendarTitle(day,view){
  const date=dayDate(day);
  const year=date.getFullYear(),month=date.getMonth()+1;
  if(view==="year")return year+"年";
  if(view==="day")return year+"年"+shortDate(day,true);
  if(view==="month")return year+"年"+month+"月";
  const start=monday(day),end=afterDays(start,6);
  const label=start.slice(0,4)+"年"+shortDate(start);
  return label+" – "+(end.slice(0,4)!==start.slice(0,4)?end.slice(0,4)+"年":"")+shortDate(end);
}
function calendarMenu(){
  return [...Object.entries(calendarViews).map(([id,label],i)=>["calView:"+id,label+"视图","⌘"+(i+1)]),null,
    ["calSidebar","显示或隐藏日历列表"],["calTasks","显示或隐藏计划的提醒事项"],
    ["month:0","今天","⌘T"],["goDate","前往日期…","⇧⌘T"],["month:-1","上一个","⌘←"],["month:1","下一个","⌘→"],null];
}
function miniCalendar(day,focused,yearView=false){
  const first=day.slice(0,8)+"01";
  const offset=(dayDate(first).getDay()+6)%7;
  const count=daysBetween(first,afterMonths(first,1));
  const header=`<button data-do="calMonth:${first}">${Number(first.slice(5,7))}月</button>`;
  const weekdays=[...calendarWeekdays].map(d=>`<small>${d}</small>`).join("");
  const days=Array.from({length:count},(_,i)=>{
    const date=afterDays(first,i);
    const active=date===today()?"now":focused===date?"focused":"";
    return `<button class="${active}" data-do="calPick:${date}" aria-label="${date}">${i+1}</button>`;
  }).join("");
  return `<div class="tiny-dates ${yearView?"in-year":""}">${header}<div>${weekdays}${"<i></i>".repeat(offset)}${days}</div></div>`;
}
function calendarSidebar(w){
  const s=w.state;
  const rows=data.calendars.map(group=>{
    const show=!s.hiddenGroups?.includes(group.id);
    return `<button class="side" data-plan-group="${group.id}" data-do="calGroup:${group.id}" role="checkbox" aria-checked="${show}" style="--color:${planColors[group.color]}">
      <i>${show?icon("check",12):""}</i><span>${esc(group.name)}</span></button>`;
  }).join("");
  return `<aside class="calendar-side">
    <div class="titlebar">${traffic()}<span class="grow"></span>${button("calSidebar","隐藏日历列表","panel-left")}</div>
    <div class="scroll"><h4>在我的 Mac 上</h4>${rows}
    ${button("newPlanGroup","新建日历","plus","新建日历","side new-cal")}
    <h4>其他</h4>
    <button class="side" data-do="calTasks" role="checkbox" aria-checked="${!s.hideTasks}" style="--color:var(--blue)">
      <i>${!s.hideTasks?icon("check",12):""}</i>计划的提醒事项</button></div>
    ${miniCalendar(s.day,s.day)}</aside>`;
}
function calendarChip(record,position=""){
  const {event,index,day,task,start,end}=record;
  const label=esc(event.title);
  const key=index+"@"+day;
  const time=start?start+(position&&end?" – "+end:""):"";
  const toggle=task?`<i data-do="check:${index}" role="button" aria-label="${event.done?"恢复":"完成"}提醒事项">${icon(event.done?"circle-check":"circle",13)}</i>`:"";
  const action=task?"editTask:"+index:"editEvent:"+key;
  const resize=position&&!task&&spanDays(event)===0?`<i class="event-end" aria-label="调整结束时间"></i>`:"";
  return `<button class="cal-chip ${position?"duration":""} ${start?"timed":""} ${event.done?"done":""}"
    draggable="true" data-do="${action}" ${task?`data-calendar-task="${index}"`:`data-appointment="${key}"`}
    title="${time} ${label}${event.location?"　"+esc(event.location):""}" style="--color:${planColor(event,task)};${position}">
    ${toggle}<span>${label}</span>${time?`<time>${time}</time>`:""}${resize}</button>`;
}
function monthCalendar(w){
  const s=w.state;
  const first=s.day.slice(0,8)+"01",start=monday(first);
  const rows=Math.ceil(daysBetween(start,afterMonths(first,1))/7);
  const map=entriesByDay(start,afterDays(start,rows*7-1),w);
  const days=[...map].map(([day,entries],i)=>{
    const classes=[day===today()?"current-date":"",day===s.day?"chosen-day":"",day.slice(0,7)!==s.day.slice(0,7)?"outside":"",i%7>4?"weekend":""];
    return `<div class="cal-cell ${classes.join(" ")}" data-cal-day="${day}" data-do="event:${day}" role="gridcell" aria-label="${day}" tabindex="0">
      <header><button data-do="event:${day}" aria-label="在 ${day} 新建日程">${icon("plus",13)}</button><b class="${day===today()?"today":""}">${Number(day.slice(8))}</b></header>
      <div>${entries.map(entry=>calendarChip(entry)).join("")}</div></div>`;
  }).join("");
  const names=[...calendarWeekdays].map(name=>`<span>周${name}</span>`).join("");
  return `<div class="month-days">${names}</div><div class="month-scroll scroll"><div class="month-grid" role="grid" style="--rows:${rows}">${days}</div></div>`;
}
function arrangeTimes(records){
  const result=[];
  let cluster=[],end=-1,lanes=[];
  function flush(){
    for(const {record,start,duration,lane} of cluster){
      const width=100/lanes.length;
      result.push(calendarChip(record,`top:${start}px;height:${duration}px;left:${lane*width}%;width:calc(${width}% - 2px)`));
    }
    cluster=[];lanes=[];
  }
  for(const record of records){
    const start=minutesOf(record.start);
    const duration=Math.min(1440-start,Math.max(23,record.end?minutesOf(record.end)-start:25));
    if(start>=end)flush();
    const vacant=lanes.findIndex(stop=>stop<=start);
    const lane=vacant<0?lanes.length:vacant;
    lanes[lane]=start+duration;end=Math.max(end,start+duration);
    cluster.push({record,start,duration,lane});
  }
  flush();
  return result.join("");
}
function timeCalendar(w){
  const s=w.state,week=s.view==="week";
  const first=week?monday(s.day):s.day;
  const days=[...entriesByDay(first,week?afterDays(first,6):first,w)];
  const labels=days.map(([date])=>`<button data-do="calPick:${date}" class="${date===today()?"now":""}">
    周${dayNames[dayDate(date).getDay()]} <b>${Number(date.slice(8))}</b></button>`).join("");
  const all=days.map(([date,list])=>`<div data-cal-day="${date}" data-do="event:${date}">
    ${list.filter(item=>!item.start).map(item=>calendarChip(item)).join("")}</div>`).join("");
  const hours=Array.from({length:24},(_,i)=>`<time>${planTime(i*60)}</time>`).join("");
  const tracks=days.map(([date,list])=>`<div class="hour-track" data-cal-day="${date}">
    ${date===today()?'<i class="now-marker"></i>':""}${arrangeTimes(list.filter(item=>item.start))}</div>`).join("");
  return `<div class="timeline" style="--days:${days.length}">
    <div class="day-head"><i></i>${labels}</div><div class="all-day"><small>全天</small>${all}</div>
    <div class="day-scroll scroll"><div class="hour-grid"><div class="hour-labels">${hours}</div>${tracks}</div></div></div>`;
}
function calendarView(w){
  const s=w.state;
  s.day??=s.month&&s.month!==today().slice(0,7)?s.month+"-01":today();
  s.month=s.day.slice(0,7);
  s.view??="month";
  const tabs=Object.entries(calendarViews).map(([view,name],i)=>
    button("calView:"+view,name+"视图  ⌘"+(i+1),"",name,view===s.view?"selected":"")).join("");
  const controls=`<nav class="segments cal-tabs">${tabs}</nav><span class="grow"></span>
    <div class="chrome-group">${button("events","日程列表","list")}${button("planSearch","搜索日程  ⌘F","search")}</div>`;
  const start=(!s.sidebar?button("calSidebar","显示日历列表","panel-left"):"")+button("calAdd","添加日程或提醒事项","plus");
  const navigation=`<div class="chrome-group">${button("month:-1","上一个","chevron-left")}${button("month:0","今天　⌘T","","今天")}${button("month:1","下一个","chevron-right")}</div>`;
  let body;
  if(s.view==="month")body=monthCalendar(w);
  else if(s.view==="year")body=`<div class="year-view scroll">${Array.from({length:12},(_,i)=>miniCalendar(afterMonths(s.day.slice(0,4)+"-01-01",i),s.day,true)).join("")}</div>`;
  else body=timeCalendar(w);
  return `<div class="split ${s.sidebar?"":"no-side"}">${s.sidebar?calendarSidebar(w):""}
    <section>${titlebar("",controls,start)}<div class="cal-caption"><strong>${calendarTitle(s.day,s.view)}</strong>${navigation}</div>${body}</section></div>`;
}
function updateTimeMarker(w){
  const now=new Date();
  const bar=$(".now-marker",w.el);
  if(bar)bar.style.top=(now.getHours()*60+now.getMinutes())+"px";
}
function prepareCalendar(w){
  w.el.style.setProperty("--cal-size",(w.state.fontSize||12)+"px");
  if(w.state.selection)selectCalendarChip(w,$(".cal-chip[data-do='"+w.state.selection+"']",w.el),false);
  const scroll=$(".day-scroll",w.el);
  if(scroll){
    updateTimeMarker(w);
    const selected=$(".duration",w.el);
    const first=selected?parseFloat(selected.style.top):540;
    scroll.scrollTop=Math.max(0,Math.min(462,first-50));
  }
}
function jumpCalendar(w,day,view){
  if(!day||day<"1000-01-01"||day>"9998-12-31")return toast("日期超出可显示的范围。");
  w.state.day=day;
  if(view)w.state.view=view;
  draw(w);
  signal("calDay",day);
  if(view)signal("calView",view);
}
function changeCalendarDate(w,delta){
  const {view,day}=w.state;
  if(!delta)return jumpCalendar(w,today());
  if(view==="month"||view==="year")jumpCalendar(w,afterMonths(day,(view==="year"?12:1)*delta));
  else jumpCalendar(w,afterDays(day,(view==="week"?7:1)*delta));
}
function openDatePicker(w){
  dialog("前往日期","选择要查看的日期。","前往",value=>jumpCalendar(w,value),w.state.day,"calendar");
  const field=$("input",shade);
  field.type="date";field.min="1000-01-01";field.max="9998-12-31";field.focus();
}
function calendarCommand(w,action,arg,el){
  const s=w.state;
  switch(action){
    case "calAdd":
      menuFor(el,[["event:"+s.day,"新建日程","⌘N"],["calendarTask","新建提醒事项"]]);break;
    case "eventCalendar":moveEventCalendar(w,arg);break;
    case "calSidebar":s.sidebar=!s.sidebar;draw(w);signal(action);break;
    case "calendarTask":openPlanEditor(w,true,null,s.day);break;
    case "calTasks":s.hideTasks=!s.hideTasks;draw(w);signal("calTasks",!s.hideTasks?"on":"off");break;
    case "calGroup":{
      const hidden=new Set(s.hiddenGroups);
      if(hidden.has(arg))hidden.delete(arg);else hidden.add(arg);
      s.hiddenGroups=[...hidden];
      if(!hidden.has(arg))s.calendar=arg;
      else if(s.calendar===arg)s.calendar=visibleCalendars(w)[0]?.id;
      draw(w);signal("calGroup",arg);break;
    }
    case "calView":jumpCalendar(w,s.day,arg);break;
    case "calPick":jumpCalendar(w,arg,s.view==="year"||s.view==="week"?"day":s.view);break;
    case "calMonth":jumpCalendar(w,arg,"month");break;
    case "goDate":openDatePicker(w);break;
    case "month":changeCalendarDate(w,Number(arg));break;
    case "events":{
      const items=data.events.map((ev,i)=>["editEvent:"+i,shortDate(ev.day)+"　"+(ev.start||"")+" "+ev.title]);
      items.push(null,["event:"+s.day,"新建日程…"]);
      menuFor($("[data-do=events]",w.el),items,"menu",true);break;
    }
    case "event":openPlanEditor(w,false,null,arg);break;
    case "editEvent":{
      const [index,occurrence]=arg.split("@");
      if(data.events[index])openPlanEditor(w,false,data.events[index],null,null,occurrence);
      break;
    }
    case "planSearch":searchPlans();break;
    default:return false;
  }
  return true;
}

let calendarDrag;
function timeAt(rail,y){
  return clamp(Math.floor((y-rail.getBoundingClientRect().top)/15)*15,0,1425);
}
function moveRecord(row,day,minute,copy){
  const {item,task,occurrence}=row;
  if(!item)return;
  const original=occurrence||item.day;
  const moved=structuredClone(item);
  moved.day=day;
  if(!task)moved.through=afterDays(day,spanDays(item));
  if(minute!=null){
    moved.start=planTime(minute);
    if(!task){
      const length=item.start?spanDays(item)*1440+minutesOf(item.end)-minutesOf(item.start):60;
      const end=minute+Math.max(15,length);
      moved.through=afterDays(day,Math.floor(end/1440));
      moved.end=planTime(end);
    }
  }else if(row.allDay){moved.start="";moved.end="";}
  if(!copy&&day===original&&moved.start===item.start)return;
  rememberPlans();
  refreshNotice(moved);
  if(task)moved.modified=true;
  if(copy){
    moved.id=uid();
    if(task)data.reminders.push(moved);
    else data.events.push(singleOccurrence(moved));
  }else if(!task&&recurring(item))commitOccurrence(item,moved,original,"single");
  else {refreshNotice(item);Object.assign(item,moved);}
  refreshPlans();signal(copy?"planCopy":"planMoved",moved.id,moved);
  return moved;
}
function clearCalendarDrag(){
  for(const el of $$(".cal-drop"))el.classList.remove("cal-drop");
  for(const el of $$(".drop-hour"))el.remove();
  calendarDrag=null;
}
document.addEventListener("dragstart",e=>{
  const chip=e.target.closest(".cal-chip,[data-task-id]");
  if(!chip)return;
  const task=chip.dataset.appointment==null;
  const [index,occurrence]=(chip.dataset.appointment||"").split("@");
  const item=task?(chip.dataset.taskId?data.reminders.find(r=>r.id===chip.dataset.taskId):data.reminders[chip.dataset.calendarTask]):data.events[index];
  if(!item||item.deleted)return;
  calendarDrag={item,task,occurrence};
  e.dataTransfer.effectAllowed="copyMove";
  e.dataTransfer.setData("application/x-calendar-record",item.id);
});
function scheduleDrop(e){
  if(!calendarDrag)return;
  const list=e.target.closest("[data-task-list]");
  const cell=e.target.closest("[data-cal-day]");
  const activeList=list&&calendarDrag.task;
  for(const el of $$(".cal-drop"))if(el!==cell&&el!==list)el.classList.remove("cal-drop");
  for(const el of $$(".drop-hour"))if(el.parentElement!==cell)el.remove();
  if(!activeList&&!cell)return;
  e.preventDefault();e.dataTransfer.dropEffect=e.altKey&&!activeList?"copy":"move";
  const rail=cell?.classList.contains("hour-track");
  const minute=rail?timeAt(cell,e.clientY):null;
  if(e.type==="dragover"){
    (activeList?list:cell).classList.add("cal-drop");
    if(rail){
      let marker=$(".drop-hour",cell);
      if(!marker){marker=document.createElement("div");marker.className="drop-hour";cell.append(marker);}
      marker.style.top=minute+"px";marker.textContent=planTime(minute);
    }
    return;
  }
  const record=calendarDrag;
  clearCalendarDrag();
  if(activeList)return moveTaskToList(record.item,list.dataset.taskList);
  record.allDay=!!cell.closest(".all-day");
  moveRecord(record,cell.dataset.calDay,minute,e.altKey);
}
document.addEventListener("dragover",scheduleDrop);
document.addEventListener("drop",scheduleDrop);
document.addEventListener("dragend",clearCalendarDrag);
document.addEventListener("click",e=>{
  const rail=e.target.closest(".hour-track");
  if(!rail||e.target!==rail)return;
  openPlanEditor(getWin(rail),false,null,rail.dataset.calDay,planTime(timeAt(rail,e.clientY)));
});
document.addEventListener("pointerdown",e=>{
  const handle=e.target.closest(".event-end");
  if(!handle||e.button)return;
  const chip=handle.closest(".cal-chip");
  const [id,day]=chip.dataset.appointment.split("@");
  const event=data.events[id],start=minutesOf(event.start),end=minutesOf(event.end);
  e.preventDefault();
  handle.setPointerCapture(e.pointerId);
  chip.draggable=false;
  const preview=dy=>{
    const next=clamp(Math.round((end+dy)/15)*15,start+15,1440);
    chip.style.height=next-start+"px";
    $("time",chip).textContent=event.start+" – "+planTime(next);
    return next;
  };
  drag(e,(dx,dy)=>preview(dy),ev=>{
    chip.draggable=true;
    const next=preview(ev.type==="pointerup"?ev.clientY-e.clientY:0);
    if(next===end||!chip.isConnected)return;
    rememberPlans();
    const item={...event,day,end:planTime(next),through:afterDays(day,next===1440?1:0)};
    if(recurring(event))commitOccurrence(event,item,day,"single");
    else Object.assign(event,item);
    refreshPlans();signal("resizedEvent",item.id);
  });
});
document.addEventListener("click",e=>{
  if(e.target.closest(".event-end"))e.stopImmediatePropagation();
},true);
document.addEventListener("keydown",e=>{
  const cell=e.target.closest(".cal-cell");
  if(!cell||cell!==e.target||e.isComposing)return;
  if(e.key==="Enter"||e.key===" "){
    e.preventDefault();cell.click();
  }
});


function groupedCalendarClick(w,id,alt){
  const s=w.state;
  if(alt)s.hiddenGroups=data.calendars.filter(g=>g.id!==id).map(g=>g.id);
  else s.hiddenGroups=visibleCalendars(w).length===data.calendars.length?data.calendars.map(g=>g.id):[];
  s.calendar=visibleCalendars(w)[0]?.id;
  draw(w);
}
function selectCalendarChip(w,chip,focus=true){
  for(const node of $$(".cal-chip.picked",w.el))node.classList.remove("picked");
  if(!chip){
    delete w.state.selection;return;
  }
  w.state.selection=chip.dataset.do;
  chip.classList.add("picked");
  if(focus){
    chip.focus({preventScroll:true});
    chip.scrollIntoView({block:"nearest"});
    if(chip.dataset.appointment)signal("selectPlan",data.events[chip.dataset.appointment.split("@")[0]].id);
  }
}
function moveFromKeyboard(w,chip,key){
  const [index,day]=(chip.dataset.appointment||"").split("@");
  const task=!day;
  const item=task?data.reminders[chip.dataset.calendarTask]:data.events[index];
  const earlier=key==="arrowup"||key==="arrowleft";
  const vertical=["arrowup","arrowdown"].includes(key);
  const timed=vertical&&w.state.view!=="month"&&item.start;
  const delta=earlier?-1:1;
  const start=minutesOf(item.start)+delta*15;
  const shift=timed?Math.floor(start/1440):delta*(vertical&&w.state.view==="month"?7:1);
  const date=afterDays(day||item.day,shift);
  const newItem=moveRecord({task,item,occurrence:day},date,timed?(start+1440)%1440:null,false);
  if(!newItem)return;
  const newIndex=(task?data.reminders:data.events).findIndex(record=>record.id===newItem.id);
  const target=task?"editTask:"+newIndex:"editEvent:"+newIndex+"@"+date;
  if(!$("[data-cal-day='"+date+"']",w.el))jumpCalendar(w,date);
  selectCalendarChip(w,$(".cal-chip[data-do='"+target+"']",w.el));
}
function calendarKeys(w,e,key,cmd){
  const rows=$$(".cal-chip",w.el);
  const selected=$(".cal-chip.picked",w.el);
  const arrow=key.startsWith("arrow");
  if(cmd&&e.altKey&&arrow&&selected){
    moveFromKeyboard(w,selected,key);return true;
  }
  if((!cmd&&!e.altKey&&(arrow||key==="tab"))&&rows.length){
    const delta=e.shiftKey||key==="arrowleft"||key==="arrowup"?-1:1;
    const index=selected?rows.indexOf(selected)+delta:delta>0?0:rows.length-1;
    selectCalendarChip(w,rows[(index+rows.length)%rows.length]);return true;
  }
  if(cmd&&(key==="+"||key==="="||key==="-")){
    w.state.fontSize=clamp((w.state.fontSize||12)+(key==="-"?-1:1),10,19);
    w.el.style.setProperty("--cal-size",w.state.fontSize+"px");return true;
  }
  if(!selected)return false;
  if(cmd&&["e","i"].includes(key)||key==="enter"){
    route(selected.dataset.do);return true;
  }
  if(!cmd&&key==="escape"){selectCalendarChip(w,null);return true;}
  if(!cmd&&["delete","backspace"].includes(key)){
    if(selected.dataset.appointment)route("deleteEvent:"+selected.dataset.appointment);
    else trashTask(Number(selected.dataset.calendarTask));
    return true;
  }
  return false;
}
function moveEventCalendar(w,arg){
  const [index,day,id]=arg.split("@");
  const item=data.events[index];
  if(!item||!data.calendars.some(g=>g.id===id))return;
  rememberPlans();
  if(recurring(item)){
    commitOccurrence(item,{...item,day,calendar:id,through:afterDays(day,spanDays(item))},day,"single");
  }else item.calendar=id;
  w.state.hiddenGroups=w.state.hiddenGroups?.filter(key=>key!==id);
  refreshPlans();
}
document.addEventListener("pointerdown",e=>{
  const w=getWin(e.target);
  if(w?.app!=="calendar")return;
  const item=e.target.closest(".cal-chip");
  if(item||e.target.closest(".hour-track,.cal-cell,.all-day"))selectCalendarChip(w,item,false);
});

