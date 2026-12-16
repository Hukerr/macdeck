"use strict";

const planColors=["#1684ef","#ff463b","#ed9a0d","#30ad63","#ad57d4","#ed508c","#6b7184"];
const repeatChoices={none:"永不",daily:"每天",weekdays:"每个工作日",weekly:"每周",monthly:"每月",yearly:"每年"};
const noticeChoices={"":"无","0":"日程开始时","5":"提前 5 分钟","15":"提前 15 分钟","30":"提前 30 分钟","60":"提前 1 小时","1440":"提前 1 天"};
const planChanges=new WeakMap();
function preparePlans(){
  data.events??=[];data.reminders??=[];
  data.calendars??=[{id:"home",name:"家庭",color:1},{id:"work",name:"工作",color:0},{id:"trip",name:"旅行",color:3}];
  data.lists??=[{id:"personal",name:"我的清单",color:0}];
  for(const ev of data.events){
    ev.id??=uid();
    ev.calendar??="home";
  }
  for(const task of data.reminders){
    task.id??=uid();task.done??=false;
    task.list??="personal";
  }
}
function dayDate(day){
  // Noon avoids skipped local midnights. Calendar navigation follows civil days, including across DST.
  return new Date(day+"T12:00:00");
}
function afterDays(day,count){
  const date=dayDate(day);
  date.setDate(date.getDate()+count);
  return today(date);
}
function daysBetween(first,last){
  const epoch=day=>Date.parse(day+"T00:00:00Z");
  return (epoch(last)-epoch(first))/86400000;
}
function afterMonths(day,count){
  const date=dayDate(day),original=date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth()+count);
  const max=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();
  date.setDate(Math.min(max,original));
  return today(date);
}
function monday(day){
  return afterDays(day,-((dayDate(day).getDay()+6)%7));
}
function shortDate(day,weekday=false){
  const d=dayDate(day);
  return (d.getMonth()+1)+"月"+d.getDate()+"日"+(weekday?" 周"+dayNames[d.getDay()]:"");
}
function minutesOf(time){
  if(!time)return 0;
  const [hour,minute]=time.split(":").map(Number);
  return hour*60+minute;
}
function planTime(minute){
  const number=(minute+1440)%1440;
  return String(Math.floor(number/60)).padStart(2,"0")+":"+String(number%60).padStart(2,"0");
}
function repeatMatches(item,day){
  if(!item.day||day<item.day||item.until&&day>item.until||item.except?.includes(day))return false;
  if(day===item.day)return true;
  switch(item.repeat){
    case "daily":return true;
    case "weekdays":return ![0,6].includes(dayDate(day).getDay());
    case "weekly":return dayDate(day).getDay()===dayDate(item.day).getDay();
    case "monthly":return day.slice(-2)===item.day.slice(-2);
    case "yearly":return day.slice(-5)===item.day.slice(-5);
    default:return false;
  }
}
function recurring(item){return !!item.repeat&&item.repeat!=="none";}
function spanDays(ev){return ev.through?Math.max(0,daysBetween(ev.day,ev.through)):0;}
function groupFor(item,task){
  const source=task?data.lists:data.calendars;
  const id=task?item.list:item.calendar;
  return source.find(group=>group.id===id)||source[0];
}
function planColor(item,task){return planColors[groupFor(item,task).color];}
function visibleCalendars(w){
  return data.calendars.filter(c=>!w.state.hiddenGroups?.includes(c.id));
}
function entriesByDay(first,last,w){
  const days=new Map();
  const count=daysBetween(first,last)+1;
  for(let i=0;i<count;i++)days.set(afterDays(first,i),[]);
  data.events.forEach((event,index)=>{
    if(w?.state.hiddenGroups?.includes(event.calendar))return;
    const span=spanDays(event);
    if(event.day>last)return;
    const add=day=>{
      const until=afterDays(day,span);
      for(let current=day<first?first:day;current<=until&&current<=last;current=afterDays(current,1)){
        const start=current===day?event.start:"00:00";
        const end=current===until?event.end:"24:00";
        if(current!==day&&end==="00:00")continue;
        days.get(current)?.push({event,index,day,current,start:event.start?start:"",end:event.start?end:""});
      }
    };
    if(!recurring(event)){
      if(afterDays(event.day,span)>=first)add(event.day);
      return;
    }
    for(let i=-span;i<count;i++){
      const day=afterDays(first,i);
      if(repeatMatches(event,day))add(day);
    }
  });
  if(!w?.state.hideTasks) data.reminders.forEach((event,index)=>{
    if(!event.day||event.deleted||!days.has(event.day))return;
    days.get(event.day).push({event,index,day:event.day,current:event.day,task:true,start:event.start||""});
  });
  for(const records of days.values())records.sort((a,b)=>a.start.localeCompare(b.start)||Number(!!a.task)-Number(!!b.task));
  return days;
}
function scheduleState(){
  return structuredClone({events:data.events,reminders:data.reminders,lists:data.lists,calendars:data.calendars});
}
function planHistory(){
  if(!planChanges.has(data))planChanges.set(data,{undo:[],redo:[]});
  return planChanges.get(data);
}
function rememberPlans(){
  const history=planHistory();
  history.undo.push(scheduleState());
  if(history.undo.length>25)history.undo.shift();
  history.redo=[];
}
function undoPlan(redo=false){
  const history=planHistory();
  const source=redo?history.redo:history.undo;
  if(!source.length)return toast(redo?"没有可以重做的计划":"没有可以撤销的计划");
  (redo?history.undo:history.redo).push(scheduleState());
  Object.assign(data,source.pop());
  dismissPlanBanner();
  refreshPlans();signal(redo?"planRedo":"planUndo");
}
function refreshPlans(){
  for(const w of wins.values()){
    if(!["calendar","reminders"].includes(w.app))continue;
    const panel=$(".day-scroll,.task-scroll,.year-view,.month-scroll",w.el);
    const scroll=panel?.scrollTop;
    const left=panel?.scrollLeft;
    const editing=w.el.contains(document.activeElement)?document.activeElement.dataset.input:null;
    draw(w);
    const next=$(".day-scroll,.task-scroll,.year-view,.month-scroll",w.el);
    if(panel&&next&&next.className===panel.className){
      next.scrollTop=scroll;
      next.scrollLeft=left;
    }
    if(editing&&w===front)$("[data-input='"+editing+"']",w.el)?.focus({preventScroll:true});
  }
  drawWidgets();drawDock();save();
  if(popupType==="notifications")showNotifications();
  const banner=byId("plan-banner"),activeNotice=recordById(banner.dataset.planId);
  if(!activeNotice||activeNotice.alerted==null)dismissPlanBanner();
}
function recordById(id){
  if(!id)return;
  return data.events.find(ev=>ev.id===id)||data.reminders.find(r=>r.id===id&&!r.deleted&&!r.done);
}
function optionsMarkup(entries,selected){
  return entries.map(([id,label])=>`<option value="${esc(id)}" ${String(id)===String(selected)?"selected":""}>${esc(label)}</option>`).join("");
}
function planGroups(task){return task?data.lists:data.calendars;}
function editPlanGroup(w,task,id){
  const groups=planGroups(task);
  const old=groups.find(g=>g.id===id);
  const label=task?"列表":"日历";
  dialog((old?"编辑":"新建")+label,"在我的 Mac 上",old?"完成":"添加",name=>{
    if(groups.some(g=>g!==old&&g.name===name))return toast("请换一个容易区分的名称。");
    rememberPlans();
    const group=old||{id:uid()};
    Object.assign(group,{name,color});
    if(!old)groups.push(group);
    if(task)w.state.filter=group.id;
    else w.state.calendar=group.id;
    refreshPlans();signal(task?"madeList":"madeCalendar",group.id);
  },old?.name||"未命名"+label,task?"reminders":"calendar");
  let color=old?.color??groups.length%planColors.length;
  const swatches=planColors.map((c,i)=>`<button type="button" data-color="${i}" aria-label="${["蓝","红","橙","绿","紫","粉","灰"][i]}色" style="--color:${c}" aria-pressed="${i===color}"></button>`).join("");
  $("footer",shade).insertAdjacentHTML("beforebegin",`<div class="plan-swatches">${swatches}</div>`);
  $(".plan-swatches",shade).onclick=e=>{
    if(!e.target.dataset.color)return;
    color=Number(e.target.dataset.color);
    for(const btn of $$(".plan-swatches button",shade))btn.setAttribute("aria-pressed",btn===e.target);
    $("input",shade).focus();
  };
}
function removePlanGroup(task,id){
  const source=planGroups(task);
  const group=source.find(g=>g.id===id);
  if(!group||source[0]===group)return;
  const property=task?"list":"calendar";
  dialog("移除“"+group.name+"”？","已有项目会移到「"+source[0].name+"」。","移除",()=>{
    rememberPlans();
    for(const row of task?data.reminders:data.events)if(row[property]===id)row[property]=source[0].id;
    source.splice(source.indexOf(group),1);
    refreshPlans();
  },null,task?"reminders":"calendar");
}
function scheduleCommand(action,arg,w,el){
  if(action==="quickReminder"){createFromSpot($("span:not(.art)",el).textContent);return true;}
  if(action==="openPlan"){revealPlan(arg);return true;}
  if(action==="snoozePlan"){snoozePlan();return true;}
  if(action==="clearBanner"){dismissPlanBanner();return true;}
  if(action==="finishBanner"){finishBanner();return true;}
  if(!["calendar","reminders"].includes(w?.app))return false;
  const task=w.app==="reminders";
  switch(action){
    case "newPlanGroup":editPlanGroup(w,task);break;
    case "renamePlanGroup":editPlanGroup(w,task,arg);break;
    case "removePlanGroup":removePlanGroup(task,arg);break;
    case "planUndo":case "planRedo":undoPlan(action==="planRedo");break;
    case "check":toggleTask(Number(arg));break;
    case "editTask":openPlanEditor(w,true,data.reminders[arg]);break;
    case "remove":trashTask(Number(arg));break;
    case "planDetails":showPlanDetails();break;
    case "deleteEvent":{
      const [index,day]=arg.split("@");removeEvent(Number(index),day);break;
    }
    case "eventKind":switchPlanKind(arg==="task");break;
    default:return task?reminderCommand(w,action,arg,el):calendarCommand(w,action,arg,el);
  }
  return true;
}
function planShortcuts(e,key,cmd,typing){
  if(!front||!["calendar","reminders"].includes(active))return false;
  const calendar=active==="calendar";
  const handled=calendar?!typing&&calendarKeys(front,e,key,cmd):reminderKeys(front,e,key,cmd,typing);
  if(handled){
    e.preventDefault();return true;
  }
  if(!cmd||e.altKey)return false;
  let action;
  if(e.shiftKey&&key==="n")action="newPlanGroup";
  else if(key==="f")action="planSearch";
  else if(!typing&&key==="z")action=e.shiftKey?"planRedo":"planUndo";
  else if(calendar&&!typing){
    const views={1:"day",2:"week",3:"month",4:"year"};
    if(views[key])action="calView:"+views[key];
    else if(key==="t")action=e.shiftKey?"goDate":"month:0";
    else if(key==="arrowleft"||key==="arrowright")action="month:"+(key==="arrowleft"?-1:1);
  }
  if(!action)return false;
  e.preventDefault();route(action);return true;
}

function findPlans(match,kind){
  const hits=[];
  for(const [items,app] of [[data.events,"calendar"],[data.reminders,"reminders"]]){
    if(kind&&kind!==app)continue;
    for(const item of items){
      if(item.deleted||!match([item.title,item.location,item.notes,item.day].filter(Boolean).join(" ")))continue;
      const detail=[item.day,item.start,item.location].filter(Boolean).join("　");
      hits.push(spotRow("openPlan:"+item.id,art(app,31),item.title,detail||nameOf(app)));
    }
  }
  return hits.slice(0,40).join("");
}
function searchPlans(){
  overlay("schedule-search",`<article class="glass"><label class="searchbox">${icon("search",17)}<input type="search" aria-label="搜索日程" placeholder="搜索日程和提醒事项"></label>
    <div class="plan-results"></div></article>`);
  const field=$("input",shade),results=$(".plan-results",shade);
  field.oninput=()=>{
    const query=field.value.trim().toLowerCase();
    results.innerHTML=findPlans(text=>text.toLowerCase().includes(query))||blank("calendar","未找到日程");
    $("button",results)?.classList.add("current");
  };
  field.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==="Enter"){e.preventDefault();e.stopPropagation();$(".current",results)?.click();}
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){
      e.preventDefault();cycle(results,e.key==="ArrowDown"?1:-1);
    }
  };
  field.oninput();field.focus();
}
function revealPlan(id){
  const ev=data.events.find(r=>r.id===id);
  const item=ev||data.reminders.find(t=>t.id===id&&!t.deleted);
  if(!item)return;
  dismissPlanBanner();
  closeModal();
  if(ev){
    const date=ev.notified||ev.day;
    const w=launch("calendar",{day:date});
    if(w.state.view==="year")jumpCalendar(w,date,"month");
    if(w.state.hiddenGroups?.includes(ev.calendar)){
      w.state.hiddenGroups=w.state.hiddenGroups.filter(key=>key!==ev.calendar);draw(w);
    }
    openPlanEditor(w,false,ev,null,null,date);
  }else{
    const w=launch("reminders",{filter:item.list,query:"",completed:!!item.done});
    $("[data-task-id='"+id+"']",w.el)?.scrollIntoView({block:"nearest"});
    openPlanEditor(w,true,item);
  }
  signal("revealPlan",id);
}
document.addEventListener("contextmenu",e=>{
  const group=e.target.closest("[data-plan-group]"),row=e.target.closest("[data-task-id]"),chip=e.target.closest("[data-calendar-task]");
  if(!group&&!row&&!chip)return;
  e.preventDefault();e.stopImmediatePropagation();
  const w=getWin(e.target);
  focusWin(w);
  if(group){
    const id=group.dataset.planGroup;
    const first=planGroups(w.app==="reminders")[0];
    menuAt(e.clientX,e.clientY,[["renamePlanGroup:"+id,"名称与颜色…"],["removePlanGroup:"+id,"移除…","",first.id===id]]);
  }else{
    const i=row?data.reminders.findIndex(t=>t.id===row.dataset.taskId):Number(chip.dataset.calendarTask);
    const task=data.reminders[i];
    const items=[["editTask:"+i,"显示详细信息"],["check:"+i,task.done?"标记为未完成":"标记为已完成"],["remove:"+i,"删除"]];
    if(row)items.splice(2,0,["flagTask:"+i,task.flagged?"清除旗标":"加旗标"]);
    menuAt(e.clientX,e.clientY,items);
  }
});
function upcomingPlans(){
  const now=today(),entries=entriesByDay(now,now).get(now);
  for(const ev of data.events){
    if(ev.notified&&ev.alerted&&ev.notified>now&&!entries.some(row=>row.event===ev))entries.push({event:ev,day:ev.notified});
  }
  return entries.filter(r=>!r.task&&r.event.dismissedOn!==now);
}
function activeTasks(){
  return data.reminders.filter(r=>!r.done&&!r.deleted&&(!r.day||r.day<=today())&&r.dismissedOn!==today());
}
let noticeTimer;
function dismissPlanBanner(){
  const banner=byId("plan-banner");
  clearTimeout(noticeTimer);
  banner.hidden=true;banner.replaceChildren();
  delete banner.dataset.planId;
}
function snoozePlan(){
  const item=recordById(byId("plan-banner").dataset.planId);
  if(item){item.snooze=Date.now()+300000;save();}
  dismissPlanBanner();
}
function finishBanner(){
  const index=data.reminders.findIndex(r=>r.id===byId("plan-banner").dataset.planId);
  dismissPlanBanner();
  if(index>=0&&!data.reminders[index].done){
    const id=data.reminders[index].id;
    toggleTask(index);
    if(training?.targets.sampleBanner===id)signal("finishSample",id);
  }
}
function planNotice(item,day,task){
  const banner=byId("plan-banner");
  const label=task?"提醒事项":"日历";
  const options=noticeOptions(task?"reminders":"calendar");
  banner.innerHTML=`<button data-do="openPlan:${item.id}">${art(task?"reminders":"calendar",38)}
    <span><small>${label}　${day===today()?"今天":shortDate(day)} ${item.start||"全天"}</small>
    <strong>${options.previews?esc(item.title):"收到一条通知"}</strong></span></button>
    <div>${task?button("finishBanner","标记为已完成","","完成"):""}${button("snoozePlan","五分钟后再次提醒","","稍后提醒")}</div>
    ${button("clearBanner","关闭","x")}`;
  banner.dataset.planId=item.id;
  banner.hidden=false;
  if(options.banner!=="persistent")noticeTimer=setTimeout(dismissPlanBanner,7500);
}
function checkPlanNotices(){
  if(!storageReady||!data||modalType||!board.hidden||!byId("plan-banner").hidden||
    document.body.classList.contains("capturing")||!pop.hidden||document.hidden)return;
  const now=Date.now(),day=today();
  for(const [items,task] of [[data.events,false],[data.reminders,true]]){
    if(!bannerAllowed(task?"reminders":"calendar"))continue;
    for(const item of items){
      if(!item.day||item.deleted||item.done)continue;
      if(item.snooze){
        if(item.snooze>now)continue;
        delete item.snooze;
        planNotice(item,item.notified||item.day,task);save();return;
      }
      if(!task&&(item.alert==null||item.alert===""))continue;
      const yesterday=afterDays(day,-1);
      for(const candidate of task?[yesterday,day]:[yesterday,day,afterDays(day,1)]){
        if(task?item.day!==candidate:!repeatMatches(item,candidate))continue;
        const time=new Date(candidate+"T"+(item.start||"09:00")).getTime();
        const alarm=time-(task?0:Number(item.alert))*60000;
        if(item.alerted===alarm||now<alarm||now-alarm>3600000)continue;
        item.alerted=alarm;item.notified=candidate;delete item.dismissedOn;
        planNotice(item,candidate,task);save();return;
      }
    }
  }
}
let scheduleCheckTimer=0;
function tickScheduleChecks(){
  if(!storageReady||document.hidden)return;
  for(const w of wins.values())if(w.app==="calendar"&&visible(w))updateTimeMarker(w);
  checkPlanNotices();
}
function syncScheduleTimer(){
  if(document.hidden){
    if(scheduleCheckTimer){clearInterval(scheduleCheckTimer);scheduleCheckTimer=0;}
    return;
  }
  if(!scheduleCheckTimer)scheduleCheckTimer=setInterval(tickScheduleChecks,15000);
}
syncScheduleTimer();
document.addEventListener("visibilitychange",()=>{
  syncScheduleTimer();
  if(!document.hidden)tickScheduleChecks();
});

