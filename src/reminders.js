"use strict";

const smartLists={
  today:["今天","calendar",0],planned:["计划","clock",1],
  all:["全部","inbox",6],flagged:["旗标","flag",2],finished:["已完成","check",3],deleted:["最近删除","trash-2",6]
};
function taskMatches(task,filter){
  if(filter==="deleted")return !!task.deleted;
  if(task.deleted)return false;
  switch(filter){
    case "finished":return !!task.done;
    case "today":return task.day&&task.day<=today();
    case "planned":return !!task.day;
    case "flagged":return !!task.flagged;
    case "all":return true;
    default:return task.list===filter;
  }
}
function tasksIn(filter){
  return data.reminders.filter(task=>taskMatches(task,filter)&&(!task.done||filter==="finished"||filter==="deleted"));
}
function taskSidebar(w){
  const s=w.state;
  const cards=Object.entries(smartLists).filter(([id])=>id!=="deleted").map(([id,[name,glyph,color]])=>{
    const count=tasksIn(id).length;
    return `<button class="smart-list ${s.filter===id?"current":""}" data-do="taskFilter:${id}" style="--color:${planColors[color]}">
      <i>${icon(glyph,16)}</i><b>${count}</b><span>${name}</span></button>`;
  }).join("");
  const list=data.lists.map(group=>`<button data-plan-group="${group.id}" data-task-list="${group.id}" data-do="taskFilter:${group.id}" style="--color:${planColors[group.color]}" class="side ${group.id===s.filter?"current":""}">
      <i>${icon("list",14)}</i><span>${esc(group.name)}</span><small>${tasksIn(group.id).length}</small></button>`).join("");
  return `<aside class="task-sidebar"><div class="titlebar">${traffic()}</div>
    <label class="searchbox">${icon("search",14)}<input data-input="planFilter" aria-label="搜索提醒事项" placeholder="搜索" value="${esc(s.query)}"></label>
    <div class="scroll"><nav>${cards}</nav><h4>我的列表</h4>${list}
    ${tasksIn("deleted").length?button("taskFilter:deleted","最近删除","trash-2","最近删除","side "+(s.filter==="deleted"?"current":"")):""}</div>
    ${button("newPlanGroup","添加列表","circle-plus","添加列表","side new-list")}</aside>`;
}
function taskDue(task){
  if(!task.day)return "";
  const day=task.day;
  const date=day===today()?"今天":day===afterDays(today(),1)?"明天":
    (day.slice(0,4)===today().slice(0,4)?"":day.slice(0,4)+"年")+shortDate(day);
  return date+(task.start?" "+task.start:"");
}
function isOverdue(task){
  if(!task.day||task.done)return false;
  return task.day<today()||task.start&&task.day===today()&&new Date(task.day+"T"+task.start)<new Date();
}
function taskRows(w){
  const s=w.state;
  const query=s.query?.toLowerCase().trim();
  const results=data.reminders.map((task,index)=>({task,index})).filter(({task})=>{
    if(query)return !task.deleted&&(task.title+" "+(task.notes||"")).toLowerCase().includes(query);
    return taskMatches(task,s.filter)&&(s.completed||!task.done||["finished","deleted"].includes(s.filter));
  });
  if(["today","planned"].includes(s.filter))results.sort((a,b)=>
    (a.task.day+(a.task.start||"")).localeCompare(b.task.day+(b.task.start||"")));
  if(s.filter==="finished")results.sort((a,b)=>(b.task.completedAt||0)-(a.task.completedAt||0));
  if(!results.length)return blank(query?"search":"list-checks",query?"找不到提醒事项":"没有提醒事项");
  let previous;
  return results.map(({task,index})=>{
    const group=groupFor(task,true);
    const details=[taskDue(task),task.notes,recurring(task)?repeatChoices[task.repeat]:"",s.filter!==group.id?group.name:""].filter(Boolean).join("，");
    const title=esc(task.title);
    let heading="";
    if(s.filter==="planned"&&!query&&previous!==task.day){
      previous=task.day;
      heading=`<h4>${shortDate(task.day,true)}</h4>`;
    }
    if(task.deleted)return `<div class="task deleted"><span>${title}</span>${button("restoreTask:"+index,"恢复","undo-2","恢复")}</div>`;
    const mark=task.flagged?" flagged":"";
    return heading+`<div class="task ${s.taskId===task.id?"picked":""} ${task.done?"completed":""}" draggable="true" data-task-id="${task.id}" style="--color:${planColors[group.color]}">
      ${button("check:"+index,task.done?"标为未完成":"标为完成",task.done?"circle-check":"circle","","task-circle")}
      <button data-do="selectTask:${task.id}" class="task-body"><span>${task.priority?`<em>${"!".repeat(task.priority)} </em>`:""}${title}</span>
       ${details?`<small class="${isOverdue(task)?"late":""}">${esc(details)}</small>`:""}</button>
      ${button("flagTask:"+index,task.flagged?"清除旗标":"加旗标","flag","","tool"+mark)}
      ${button("editTask:"+index,"显示详细信息","info")}
      ${button("remove:"+index,"删除","trash-2")}</div>`;
  }).join("");
}
function reminderView(w){
  const s=w.state;
  let group=data.lists.find(g=>g.id===s.filter);
  if(!group&&!smartLists[s.filter]){
    group=data.lists[0];s.filter=group.id;
  }
  const name=group?.name||smartLists[s.filter][0],color=planColors[group?.color??smartLists[s.filter][2]];
  const count=tasksIn(s.filter).length;
  const controls=`<div class="chrome-group">${button("addtask","新提醒事项　⌘N","plus")}${button("taskMore","更多","circle-ellipsis")}</div>`;
  const canCreate=!["finished","deleted"].includes(s.filter);
  const completed=data.reminders.filter(r=>r.done&&taskMatches(r,s.filter)).length;
  return `<div class="split ${s.noSidebar?"no-side":""}">${s.noSidebar?"":taskSidebar(w)}
    <section style="--list-color:${color}">${titlebar("",controls,button("toggleTaskSidebar","显示或隐藏边栏","panel-left"))}
    <header class="task-heading"><h2>${esc(name)}</h2><b>${count}</b></header>
    ${canCreate&&completed?`<div class="completed-count"><small>已完成 ${completed} 项</small>${button("showCompleted","切换已完成的提醒事项","",s.completed?"隐藏":"显示","")}</div>`:""}
    <div class="task-scroll scroll">${taskRows(w)}</div>
    ${canCreate?`<label class="add-task">${icon("circle-plus",19)}<input class="addline" data-input="task" placeholder="新提醒事项" aria-label="新提醒事项" value="${esc(s.draft)}"></label>`:""}
    </section></div>`;
}
function addQuickReminder(w,title){
  const s=w.state;
  const group=data.lists.find(g=>g.id===s.filter)||data.lists[0];
  const task={id:uid(),list:group.id,title,done:false};
  if(["planned","today"].includes(s.filter))task.day=today();
  if(s.filter==="flagged")task.flagged=true;
  rememberPlans();
  data.reminders.push(task);
  s.draft="";s.query="";
  refreshPlans();
  const el=$("[data-task-id='"+task.id+"']",w.el);
  el?.scrollIntoView({block:"nearest"});
  $(".addline",w.el)?.focus();
  signal("task",task.id,task);
}
function nextTaskDate(task){
  for(let n=1;n<=1461;n++){
    const day=afterDays(task.day,n);
    if(task.until&&day>task.until)return;
    if(repeatMatches(task,day))return day;
  }
}
function toggleTask(index){
  const task=data.reminders[index];
  if(!task||task.deleted)return;
  rememberPlans();
  task.done=!task.done;
  refreshNotice(task);
  if(task.done){
    task.completedAt=Date.now();
    if(recurring(task)&&task.day&&!data.reminders.some(r=>r.predecessor===task.id)){
      const day=nextTaskDate(task);
      if(day){
        const next={...task,id:uid(),day,done:false,predecessor:task.id};
        delete next.completedAt;
        data.reminders.push(next);
      }
    }
  }else{
    delete task.completedAt;
    const key=data.reminders.findIndex(r=>r.predecessor===task.id&&!r.done&&!r.modified);
    if(key>=0)data.reminders.splice(key,1);
  }
  refreshPlans();
  if(task.done)signal("check",index,task.id);
  else signal("uncheck",index,task.id);
}
function trashTask(index){
  const task=data.reminders[index];
  if(!task||task.deleted)return;
  rememberPlans();
  task.deleted=true;task.modified=true;
  closeModal();refreshPlans();signal("trashTask",task.id);
}
function moveTaskToList(task,id){
  if(task.list===id||!data.lists.some(group=>group.id===id))return;
  rememberPlans();
  task.list=id;task.modified=true;
  refreshPlans();signal("movedTask",id,task.id);
}
function reminderCommand(w,action,arg,el){
  const s=w.state;
  switch(action){
    case "selectTask":selectTaskRow(w,arg);break;
    case "taskFilter":s.filter=arg;s.query="";delete s.taskId;draw(w);signal("taskFilter",arg);break;
    case "toggleTaskSidebar":s.noSidebar=!s.noSidebar;draw(w);break;
    case "showCompleted":s.completed=!s.completed;draw(w);break;
    case "planSearch":{
      if(s.noSidebar){s.noSidebar=false;draw(w);}
      $("[data-input=planFilter]",w.el).select();break;
    }
    case "addtask":
      if(!$(".addline",w.el)){s.filter=data.lists[0].id;draw(w);}
      $(".addline",w.el).focus();break;
    case "taskMore":
      menuFor(el,[["newPlanGroup","添加列表…","⇧⌘N"],["scheduledNew","新建计划的提醒事项…"],
        ["showCompleted",s.completed?"隐藏已完成项目":"显示已完成项目"],["taskFilter:deleted","最近删除"]],"menu",true);break;
    case "scheduledNew":openPlanEditor(w,true,null,today());break;
    case "flagTask":{
      const task=data.reminders[arg];
      rememberPlans();
      task.flagged=!task.flagged;task.modified=true;
      refreshPlans();signal("taskFlag",task.flagged?"on":"off",task.id);break;
    }
    case "restoreTask":{
      const task=data.reminders[arg];
      rememberPlans();task.deleted=false;s.filter=task.list;
      refreshPlans();signal("restoredTask",task.id);break;
    }
    default:return false;
  }
  return true;
}
document.addEventListener("input",e=>{
  const field=e.target;
  if(!field.matches(".reminders input"))return;
  const w=getWin(field);
  if(field.dataset.input==="task")w.state.draft=field.value;
  if(field.dataset.input==="planFilter"){
    w.state.query=field.value;
    $(".task-scroll",w.el).innerHTML=taskRows(w);
  }
});

function selectTaskRow(w,id){
  const task=$("[data-task-id='"+id+"']",w.el);
  for(const row of $$(".task.picked",w.el))row.classList.remove("picked");
  w.state.taskId=task?.dataset.taskId;
  if(!task)return;
  task.classList.add("picked");
  $(".task-body",task).focus({preventScroll:true});
  task.scrollIntoView({block:"nearest"});
  signal("selectedTask",id);
}
function reminderKeys(w,e,key,cmd,typing){
  const s=w.state;
  if(cmd&&e.altKey&&key==="s"){reminderCommand(w,"toggleTaskSidebar");return true;}
  if(cmd&&e.shiftKey&&key==="h"){reminderCommand(w,"showCompleted");return true;}
  if(cmd&&!typing&&/^[1-5]$/.test(key)){
    reminderCommand(w,"taskFilter",Object.keys(smartLists)[Number(key)-1]);return true;
  }
  if(typing)return false;
  if(!cmd&&["arrowdown","arrowup"].includes(key)){
    const rows=$$("[data-task-id]",w.el);
    if(!rows.length)return false;
    const index=rows.findIndex(el=>el.dataset.taskId===s.taskId);
    const next=index<0?0:clamp(index+(key==="arrowup"?-1:1),0,rows.length-1);
    selectTaskRow(w,rows[next].dataset.taskId);
    return true;
  }
  if(!s.taskId||!$(".task.picked",w.el))return false;
  const i=data.reminders.findIndex(r=>r.id===s.taskId);
  const task=data.reminders[i];
  if(!task||task.deleted)return false;
  if(cmd&&e.shiftKey&&key==="c"){toggleTask(i);return true;}
  if(cmd&&e.shiftKey&&key==="f"){reminderCommand(w,"flagTask",i);return true;}
  if(cmd&&["t","k"].includes(key)){
    const weekend=afterDays(monday(today()),5);
    const nextWeekend=daysBetween(today(),weekend)<2?afterDays(weekend,7):weekend;
    const day=key==="t"?afterDays(today(),e.altKey?1:0):e.altKey?afterDays(monday(today()),7):nextWeekend;
    rememberPlans();task.day=day;task.modified=true;
    refreshNotice(task);refreshPlans();signal("scheduledTask",task.id,task);
    return true;
  }
  if(!cmd&&(key==="enter"||key===" ")){openPlanEditor(w,true,task);return true;}
  if(!cmd&&(key==="backspace"||key==="delete")){trashTask(i);return true;}
  if(!cmd&&key==="escape"){selectTaskRow(w,null);return true;}
  return false;
}
function reminderFromSpot(query){
  const match=query.trim().match(/^(?:nr|新提醒事项|添加提醒事项)\s+(.+)$/i);
  if(!match)return;
  const title=match[1].trim();
  const result=spotRow("quickReminder",art("reminders",34),title,"添加到提醒事项");
  return result;
}
function createFromSpot(title){
  const task={id:uid(),list:data.lists[0].id,title,done:false};
  rememberPlans();
  data.reminders.push(task);refreshPlans();
  toast("已添加提醒事项「"+title+"」");
  signal("quickReminder",task.id,task);
}

