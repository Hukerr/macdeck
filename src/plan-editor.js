"use strict";

let planEdit=null;
function openPlanEditor(w,task,source,day,start,occurrence){
  if(!w)return;
  const group=task?w.state.filter:w.state.calendar;
  const allowed=planGroups(task).find(g=>g.id===group);
  const initial=source?structuredClone(source):{
    title:"",day:day??(task?"":w.state.day||today()),start:start||"",
    calendar:(!task&&allowed||data.calendars[0]).id,
    list:(task&&allowed||data.lists[0]).id,repeat:"none",priority:0
  };
  if(!source&&start&&!task){
    const stop=minutesOf(start)+60;
    initial.end=planTime(stop);
    if(stop>=1440)initial.through=afterDays(initial.day,1);
  }
  const picked=occurrence||initial.day;
  if(source&&!task&&recurring(source)&&picked){
    initial.through=afterDays(picked,spanDays(source));initial.day=picked;
  }
  planEdit={w,task,source,item:initial,occurrence:picked};
  paintPlanEditor();
}
function paintPlanEditor(){
  const {task,item,source}=planEdit;
  const groups=planGroups(task);
  const group=groupFor(item,task);
  const tabs=source||planEdit.w.app!=="calendar"?`<strong>${source?"编辑":"新建"}${task?"提醒事项":"日程"}</strong>`:
    `<nav class="segments">${button("eventKind:event","日程","","日程",task?"":"selected")}${button("eventKind:task","提醒事项","","提醒事项",task?"selected":"")}</nav>`;
  const range=item.day?shortDate(item.day,true)+(item.start?"　"+item.start+(item.end?" – "+item.end:""):"　全天"):"添加日期";
  const remove=source?button((task?"remove:"+data.reminders.indexOf(source):"deleteEvent:"+data.events.indexOf(source)),"删除","trash-2","删除","danger"):"";
  overlay("plan-editor",`<section class="glass plan-sheet" role="dialog" aria-label="${task?"提醒事项":"日程"}">
    <header>${button("dismiss","关闭","x")}${tabs}<span></span></header>
    <form id="planForm"><input required name="subject" aria-label="标题" placeholder="${task?"提醒我…":"新日程"}" maxlength="160" autocomplete="off" value="${esc(item.title)}"></form>
    <div class="plan-group-choice"><i style="background:${planColors[group.color]}"></i><select name="group" aria-label="${task?"列表":"日历"}">${optionsMarkup(groups.map(g=>[g.id,g.name]),group.id)}</select></div>
    <button class="details-toggle" data-do="planDetails">${icon("calendar",17)}<span>${range}</span>${icon("chevron-right",16)}</button>
    <div class="plan-fields" hidden></div>
    ${source&&!task&&recurring(source)?`<label class="plan-scope">应用更改<select name="scope"><option value="single">仅此次日程</option><option value="future">此次及以后的日程</option><option value="all">所有日程</option></select></label>`:""}
    <p role="status" hidden></p>
    <footer>${remove}<span class="grow"></span>${button("dismiss","取消","","取消","soft")}<button class="primary" form="planForm" type="submit">${source?"存储":"添加"}</button></footer>
  </section>`);
  const field=$("[name=subject]",shade);
  field.select();
  const groupSelect=$("[name=group]",shade);
  groupSelect.onchange=()=>{
    $(".plan-group-choice i",shade).style.background=planColors[groups.find(g=>g.id===groupSelect.value).color];
  };
  if(task||item.start||item.location||item.notes||recurring(item))showPlanDetails();
  signal("editPlan",task?"task":"event",source?.id);
}
function switchPlanKind(task){
  if(!planEdit||task===planEdit.task||planEdit.source)return;
  const item=readPlanFields();
  if(!item)return;
  item.day||=planEdit.w.state.day||today();
  planEdit.item=item;planEdit.task=task;
  paintPlanEditor();
}
function showPlanDetails(){
  const fields=$(".plan-fields",shade);
  if(!fields||!planEdit)return;
  const {item,task}=planEdit;
  $(".details-toggle",shade).hidden=true;
  fields.hidden=false;
  const date=day=>`type="date" min="1000-01-01" max="9998-12-31" value="${esc(day||"")}"`;
  const start=item.start||"09:00";
  const end=item.end||planTime(minutesOf(start)+60);
  const priority=optionsMarkup([[0,"无"],[1,"低"],[2,"中"],[3,"高"]],item.priority||0);
  fields.innerHTML=`<label>${task?"日期":"开始"}<input name="day" ${date(item.day)}></label>
    <label>指定时间<input type="checkbox" name="timed" ${item.start?"checked":""}></label>
    <label class="time-field">${task?"时间":"开始时间"}<input type="time" name="start" value="${start}"></label>
    ${task?"":`<label>结束<input name="through" ${date(item.through||item.day)}></label>
      <label class="time-field">结束时间<input name="end" type="time" value="${end}"></label>`}
    <label class="repeat-field">重复<select name="repeat">${optionsMarkup(Object.entries(repeatChoices),item.repeat||"none")}</select></label>
    <label class="until-field">结束重复<input name="until" ${date(item.until)}></label>
    ${task?`<label>优先级<select name="priority">${priority}</select></label>
      <label>旗标<input type="checkbox" name="flagged" ${item.flagged?"checked":""}></label>`:
      `<label>提醒<select name="alert">${optionsMarkup(Object.entries(noticeChoices),item.alert??"")}</select></label>
      <label>位置<input type="text" name="location" placeholder="添加位置" maxlength="160" value="${esc(item.location)}"></label>`}
    <textarea aria-label="备注" name="notes" maxlength="4000" placeholder="添加备注">${esc(item.notes)}</textarea>`;
  const field=name=>$("[name="+name+"]",shade);
  const update=()=>{
    for(const row of $$(".time-field",fields))row.hidden=!field("timed").checked;
    $(".until-field",fields).hidden=field("repeat").value==="none";
    if(!field("day").value&&(field("timed").checked||field("repeat").value!=="none"))field("day").value=today();
  };
  if(!task){
    let before=field("day").value;
    field("day").onchange=()=>{
      const next=field("day").value;
      if(next&&before)field("through").value=afterDays(next,Math.max(0,daysBetween(before,field("through").value||before)));
      before=next;
    };
    let priorStart=minutesOf(start);
    field("start").onchange=()=>{
      const day=field("day").value;
      const length=day&&field("through").value?daysBetween(day,field("through").value)*1440+minutesOf(field("end").value)-priorStart:60;
      priorStart=minutesOf(field("start").value);
      const value=priorStart+(length>0?length:60);
      field("end").value=planTime(value);
      if(day)field("through").value=afterDays(day,Math.floor(value/1440));
    };
  }
  const scope=field("scope");
  if(scope){
    const showRepeat=()=>{
      const single=scope.value==="single";
      $(".repeat-field",fields).hidden=single;
      $(".until-field",fields).hidden=single||field("repeat").value==="none";
    };
    scope.onchange=showRepeat;
    fields.onchange=()=>{update();showRepeat();};
    update();showRepeat();
  }else{fields.onchange=update;update();}
  signal("planDetails");
}
function readPlanFields(){
  if(!planEdit||modalType!=="plan-editor")return;
  const {task}=planEdit;
  const item={...planEdit.item};
  const field=name=>$("[name="+name+"]",shade);
  item.title=field("subject").value.trim();
  item[task?"list":"calendar"]=field("group").value;
  if(!$(".plan-fields",shade).hidden){
    item.day=field("day").value;
    item.start=field("timed").checked?field("start").value:"";
    item.repeat=field("repeat").value;
    item.until=recurring(item)?field("until").value:"";
    item.notes=field("notes").value.trim();
    if(task){
      item.priority=Number(field("priority").value);
      item.flagged=field("flagged").checked;
    }else{
      item.end=item.start?field("end").value:"";
      item.through=field("through").value||item.day;
      item.alert=field("alert").value;
      item.location=field("location").value.trim();
    }
  }
  if(task){
    item.done??=false;
    delete item.calendar;delete item.end;delete item.through;delete item.alert;
  }else{
    delete item.done;delete item.priority;delete item.flagged;delete item.list;
  }
  return item;
}
function planError(text){
  const error=$(".plan-sheet [role=status]",shade);
  error.textContent=text;error.hidden=false;
  error.scrollIntoView({block:"center"});
}
function refreshNotice(item){
  delete item.alerted;
  delete item.snooze;
  delete item.dismissedOn;
  delete item.notified;
}
function singleOccurrence(item){
  item.repeat="none";item.until="";delete item.except;
  return item;
}
function commitOccurrence(source,item,day,scope){
  if(scope==="all"){
    const start=afterDays(source.day,daysBetween(day,item.day));
    item.through=afterDays(start,spanDays(item));item.day=start;
  }
  if(scope==="single"){
    source.except=[...new Set([...(source.except||[]),day])];
    item.id=uid();
    data.events.push(singleOccurrence(item));
  }else if(scope==="future"&&source.day!==day){
    source.until=afterDays(day,-1);
    item.id=uid();
    data.events.push(item);
  }else {refreshNotice(source);Object.assign(source,item);}
}
function savePlan(){
  const item=readPlanFields();
  if(!item)return;
  const {source,w,task,occurrence}=planEdit;
  const scope=$("[name=scope]",shade)?.value;
  if(!item.title)return planError("写下标题，再存储。");
  if(training&&!challengeActive()&&lessons[training.index][4][training.step]?.[0]==="timedEvent"){
    if(task||!meetingMatchesLesson(item)){
      return planError("标题中写上「码头」，时间设为当天 09:30 至 10:30，提醒选提前 15 分钟。");
    }
  }
  if(!item.day&&(!task||item.start||recurring(item)))return planError("请先选择日期。");
  if($("[name=timed]",shade)?.checked&&!item.start)return planError("请补上开始时间。");
  if(!task){
    if(item.through&&item.through<item.day)return planError("结束日期应在开始日期当天或之后。");
    if(item.start&&(!item.end||!spanDays(item)&&minutesOf(item.end)<=minutesOf(item.start)))return planError("请检查结束时间。跨午夜的日程可以把结束日期设为第二天。");
    if(recurring(item)&&spanDays(item)>365)return planError("请缩短单次重复日程的天数。");
  }
  if(scope!=="single"&&item.until&&item.until<item.day)return planError("结束重复的日期要晚于或等于开始日期。");
  if($$(".plan-fields input",shade).some(el=>!el.closest("[hidden]")&&!el.validity.valid))return planError("请检查日期或时间。");
  rememberPlans();
  item.id??=uid();
  if(!source||source.day!==item.day||source.start!==item.start||source.alert!==item.alert)refreshNotice(item);
  const day=item.day;
  if(source&&task)item.modified=true;
  if(source&&!task&&recurring(source))commitOccurrence(source,item,occurrence,scope);
  else if(source){refreshNotice(source);Object.assign(source,item);}
  else (task?data.reminders:data.events).push(item);
  if(w.app==="calendar"&&day){
    w.state.day=day;
    if(task)w.state.hideTasks=false;
    else w.state.hiddenGroups=w.state.hiddenGroups?.filter(g=>g!==item.calendar);
  }
  closeModal();refreshPlans();
  signal(task?"task":"event",item.id,item);
  if(task&&item.day)signal("scheduledTask",item.id,item);
  if(!task&&item.start)signal("timedEvent",item.id,item);
}
function removeEvent(index,day){
  const item=data.events[index];
  if(!item)return;
  const occurrence=day||planEdit?.occurrence;
  const single=recurring(item)&&occurrence&&($("[name=scope]",shade)?.value||"single")==="single";
  rememberPlans();
  if(single)item.except=[...new Set([...(item.except||[]),occurrence])];
  else if(recurring(item)&&$("[name=scope]",shade)?.value==="future"&&occurrence!==item.day)item.until=afterDays(occurrence,-1);
  else data.events.splice(index,1);
  closeModal();refreshPlans();signal("removedEvent",item.id);
}
