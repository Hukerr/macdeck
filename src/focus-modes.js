"use strict";

const notifyingApps=["mail","calendar","reminders"];
function focusModes(){
  return data.focusModes??={
    quiet:{name:"勿扰模式",glyph:"moon",allow:[]},
    work:{name:"工作",glyph:"briefcase",allow:["calendar"]},
    personal:{name:"个人",glyph:"user",allow:["reminders"]}
  };
}
function focusLabel(){
  const p=data.prefs;
  return p.focus?focusModes()[p.focusMode]?.name||"勿扰模式":"关闭";
}
function noticeOptions(id){
  const preferences=data.notificationOptions??={};
  return preferences[id]??={enabled:true,previews:true,group:true,banner:"temporary"};
}
function bannerAllowed(app){
  const p=data.prefs,options=noticeOptions(app);
  return options.enabled&&options.banner!=="none"&&(!p.focus||!!focusModes()[p.focusMode]?.allow.includes(app));
}
function scheduleInEffect(now=new Date()){
  for(const [key,mode] of Object.entries(focusModes())){
    const schedule=mode.schedule;
    if(!schedule?.enabled)continue;
    const day=intervalDay(schedule.start,schedule.end,now);
    if(day&&schedule.days.includes(new Date(day+"T12:00").getDay()))return {key,stamp:key+day};
  }
}
function resetFocusTimer(value){
  const p=data.prefs;
  delete p.focusUntil;delete p.scheduledFocus;
  p.skippedFocus=value?null:scheduleInEffect()?.stamp||null;
  if(!focusModes()[p.focusMode])p.focusMode="quiet";
}
function releaseHiddenBanner(){
  const banner=byId("plan-banner");
  if(banner.hidden)return;
  const app=data.reminders.some(row=>row.id===banner.dataset.planId)?"reminders":"calendar";
  if(!bannerAllowed(app))dismissPlanBanner();
}
function switchFocus(id,period="toggle"){
  const p=data.prefs;
  if(!focusModes()[id])return;
  const on=period!=="toggle"||!p.focus||id!==p.focusMode;
  p.focusMode=id;resetFocusTimer(on);p.focus=on;
  if(period==="hour")p.focusUntil=Date.now()+3600000;
  if(period==="evening"){
    const date=new Date();date.setHours(19,0,0,0);
    if(date.getTime()<=Date.now())date.setDate(date.getDate()+1);
    p.focusUntil=date.getTime();
  }
  releaseHiddenBanner();applySettings();refreshSettings();save();
  signal("focusChanged",on?id:"off",period);
}
function refreshTimedSettings(now=new Date()){
  if(!storageReady||!data)return;
  const p=data.prefs;
  let changed=false;
  if(p.focusUntil&&p.focusUntil<=now.getTime()){
    delete p.focusUntil;p.focus=false;changed=true;
  }
  const schedule=scheduleInEffect(now);
  if(p.scheduledFocus!==schedule?.stamp){
    if(p.scheduledFocus){p.focus=false;delete p.scheduledFocus;changed=true;}
    if(!p.focus&&schedule&&p.skippedFocus!==schedule.stamp){
      p.focusMode=schedule.key;p.focus=true;p.scheduledFocus=schedule.stamp;changed=true;
    }
  }
  if(p.skippedFocus&&p.skippedFocus!==schedule?.stamp)p.skippedFocus=null;
  if(p.night!==nightActive(p,now)&&modalType!=="night-settings"){
    p.night=nightActive(p,now);paintWarmth(p.night,p.warmth);changed=true;
  }
  if(!changed)return;
  releaseHiddenBanner();drawBar();refreshSettings();save();
  if(popupType==="control")renderControls();
  const detail=$("[data-control-detail]",pop);
  if(detail&&["focus","display"].includes(detail.dataset.controlDetail))controlDetail(detail.dataset.controlDetail,!!$("[data-do=controlBack]",pop));
}
const focusTimeFmt=new Intl.DateTimeFormat("zh-CN",{hour:"2-digit",minute:"2-digit"});
function quickFocusPane(){
  const p=data.prefs;
  const modes=Object.entries(focusModes()).map(([id,mode])=>{
    const selected=p.focus&&p.focusMode===id;
    const time=selected&&p.focusUntil?focusTimeFmt.format(new Date(p.focusUntil)):"";
    return `<div class="focus-row">
      <button data-do="chooseFocus:${id}" aria-pressed="${selected}">
        <i>${icon(mode.glyph)}</i><span>${esc(mode.name)}${time?`<small>直到 ${time}</small>`:""}</span>${selected?icon("check",14):""}</button>
      ${button("focusLength:"+id,"选择"+mode.name+"持续时间","chevron-right")}</div>`;
  }).join("");
  return `<div class="device-group">${modes}</div>`;
}
function focusSettings(w){
  const p=data.prefs,id=w.state.focusEdit,mode=focusModes()[id];
  if(!mode){
    const buttons=Object.entries(focusModes()).map(([key,item])=>`<button data-do="editFocus:${key}" class="device-row">
      <i class="focus-icon">${icon(item.glyph)}</i><span>${esc(item.name)}</span>
      <small>${p.focus&&p.focusMode===key?"打开":item.schedule?.enabled?"已定时":""}</small>${icon("chevron-right",16)}</button>`);
    return `<div class="device-group">${buttons.join("")}</div>
      <div class="system-footer">${button("createFocus","添加专注模式","plus","添加专注模式…","soft")}</div>
      <p>切换专注模式后，允许的 App 可以显示横幅。其他通知可以稍后在通知中心查看。</p>`;
  }
  const schedule=mode.schedule;
  return `<div class="device-heading">${button("focusList","所有专注模式","chevron-left")}<h3>${esc(mode.name)}</h3>
    <span class="grow"></span>${button("chooseFocus:"+id,"切换"+mode.name,"",p.focus&&p.focusMode===id?"关闭":"打开","soft")}</div>
    <h3>允许通知的 App</h3><div class="device-group">
    ${notifyingApps.map(app=>`<label class="device-row">${art(app,30)}<span>${nameOf(app)}</span>
      <input type="checkbox" data-focus-app="${app}" ${mode.allow.includes(app)?"checked":""}></label>`).join("")}</div>
    <h3>设定定时</h3>
    ${button("scheduleFocus:"+id,"定时","clock",schedule?esc(schedule.start+" – "+schedule.end)+(schedule.enabled?"":"（已关闭）"):"添加定时…","soft")}
    ${mode.custom?button("deleteFocus:"+id,"删除专注模式","","删除专注模式…","danger"):""}`;
}
function scheduleFocus(id,record){
  const mode=focusModes()[id];
  if(!mode)return;
  const entry=record||mode.schedule||{start:"09:00",end:"17:00",days:[1,2,3,4,5],enabled:true};
  overlay("focus-time",`<form class="device-sheet glass" data-item="${id}" role="dialog" aria-label="定时">
    <h3>${esc(mode.name)} · 定时</h3>
    <label>启用定时<input type="checkbox" name="enabled" ${entry.enabled?"checked":""}></label>
    <div class="timerange"><label>从<input type="time" name="start" value="${entry.start}" required></label>
    <label>到<input type="time" name="end" value="${entry.end}" required></label></div>
    <div class="schedule-week">${[1,2,3,4,5,6,0].map(day=>`<button type="button" data-weekday="${day}" aria-pressed="${entry.days.includes(day)}">周${dayNames[day]}</button>`).join("")}</div>
    <small role="alert"></small><footer>${mode.schedule?'<button class="danger" type="button" data-do="deleteFocusTime:'+id+'">删除定时</button>':""}
    <span class="grow"></span><button type="button" data-do="dismiss" class="soft">取消</button><button class="primary">完成</button></footer></form>`);
  const form=$("form",shade);
  for(const day of $$("[data-weekday]",form))day.onclick=()=>day.setAttribute("aria-pressed",String(day.getAttribute("aria-pressed")!=="true"));
  form.record=()=>({
    start:form.elements.start.value,end:form.elements.end.value,enabled:form.elements.enabled.checked,
    days:$$('[data-weekday][aria-pressed=true]',form).map(d=>Number(d.dataset.weekday))
  });
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const value=form.record();
    if(!value.days.length||value.start===value.end){
      $("[role=alert]",form).textContent="至少选择一天，并设置不同的开始和结束时间。";return;
    }
    if(systemTask()==="focusSchedule:personal"&&(!value.enabled||value.start!=="09:00"||value.end!=="11:00"||value.days.join()!=="1,2,3,4,5")){
      $("[role=alert]",form).textContent="请启用定时，选择周一至周五，时间设为 09:00 到 11:00。";return;
    }
    mode.schedule=value;delete data.prefs.skippedFocus;closeModal();
    refreshTimedSettings();refreshSettings();save();signal("focusSchedule",id,value);
  };
  signal("focusTimer",id);
}
function notificationSettings(w){
  const app=w.state.noticeEdit;
  if(!notifyingApps.includes(app)){
    const rows=notifyingApps.map(id=>{
      const config=noticeOptions(id);
      return `<button class="device-row" data-do="noticeEdit:${id}">
        ${art(id,36)}<span>${nameOf(id)}<small>${config.enabled?(config.previews?"显示预览":"隐藏预览"):"已关闭"}</small></span>${icon("chevron-right",17)}</button>`;
    });
    return `<h3>来自应用程序的通知</h3><div class="device-group">${rows.join("")}</div>`;
  }
  const options=noticeOptions(app);
  const toggle=(key,label)=>`<button data-do="noticeToggle:${key}" role="switch" class="setting-line" aria-checked="${options[key]}">${label}<i class="switch"></i></button>`;
  return `<div class="device-heading">${button("noticeList","所有应用程序","chevron-left")}${art(app,36)}<h3>${nameOf(app)}</h3></div>
    ${toggle("enabled","允许通知")}
    ${options.enabled?toggle("previews","显示预览")+toggle("group","按应用程序分组")+
      (app==="mail"?switcher("mailBadges","显示 App 图标标记"):`<label class="setting-line">横幅样式<select data-input="bannerStyle">${optionsMarkup([["none","无"],["temporary","临时"],["persistent","持续"]],options.banner)}</select></label>`):""}
    ${options.enabled&&app==="reminders"?button("testBanner:reminders","试发一条提醒","clock","试发一条提醒","soft"):""}`;
}
function focusCommand(action,arg,w,el){
  const s=w?.state;
  switch(action){
    case "focusLength":{
      const mode=focusModes()[arg];
      const row=$("[data-do='chooseFocus:"+arg+"']",pop);
      if(!mode||!row)break;
      const group=row.parentElement;
      const opened=group.nextElementSibling?.matches(".focus-length");
      $(".focus-length",pop)?.remove();
      if(!opened)group.insertAdjacentHTML("afterend",`<div class="focus-length">
        <button data-do="focusHour:${arg}">1 小时</button><button data-do="focusEvening:${arg}">直到${new Date().getHours()>=19?"明天":""}晚上</button></div>`);
      signal("focusLengths",arg);break;
    }
    case "chooseFocus":case "focusHour":case "focusEvening":
      switchFocus(arg,action==="focusHour"?"hour":action==="focusEvening"?"evening":"toggle");
      if(el?.closest("[data-control-detail]"))controlDetail("focus");break;
    case "createFocus":
      dialog("添加专注模式","为这段专心时光起个名字。","添加",value=>{
        const key=uid();
        focusModes()[key]={name:value.slice(0,32),glyph:"star",allow:[],custom:true};
        s.focusEdit=key;draw(w);save();signal("focusCreated",key);
      },"","settings");break;
    case "deleteFocus":
      if(focusModes()[arg]?.custom)dialog("删除「"+focusModes()[arg].name+"」？","定时与允许的 App 也会一起移除。","删除",()=>{
        if(data.prefs.focusMode===arg){resetFocusTimer(false);data.prefs.focus=false;data.prefs.focusMode="quiet";}
        delete focusModes()[arg];delete s.focusEdit;draw(w);drawBar();save();
      },null,"settings");break;
    case "focusList":case "noticeList":travelSettings(w,true);break;
    case "editFocus":s.focusEdit=arg;draw(w);signal("focusEdit",arg);break;
    case "scheduleFocus":scheduleFocus(arg);break;
    case "deleteFocusTime":
      delete focusModes()[arg].schedule;closeModal();refreshTimedSettings();refreshSettings();save();signal("deletedTimer",arg);break;
    case "testBanner":{
      if(!bannerAllowed(arg)){toast("横幅已静音。请检查通知和专注模式。");break;}
      const task=data.reminders.find(item=>!item.deleted&&!item.done);
      if(!task){toast("在提醒事项里新建一条待办，就能试发提醒。");break;}
      planNotice(task,today(),true);
      if(training)training.targets.sampleBanner=task.id;
      signal("sampleBanner",task.id);break;
    }
    case "noticeEdit":s.noticeEdit=arg;draw(w);signal("noticeEdit",arg);break;
    case "noticeToggle":{
      const options=noticeOptions(s.noticeEdit);
      options[arg]=!options[arg];releaseHiddenBanner();draw(w);drawDock();save();
      signal("noticeOption",arg,options[arg]);break;
    }
    default:return false;
  }
  return true;
}
document.addEventListener("change",e=>{
  const app=e.target.dataset.focusApp,s=getWin(e.target)?.state;
  if(app&&s?.focusEdit){
    const mode=focusModes()[s.focusEdit],allow=new Set(mode.allow);
    if(e.target.checked)allow.add(app);else allow.delete(app);
    mode.allow=[...allow];releaseHiddenBanner();save();signal("focusAllow",app,e.target.checked);
  }
  if(e.target.dataset.input==="bannerStyle"){
    noticeOptions(s.noticeEdit).banner=e.target.value;releaseHiddenBanner();save();signal("bannerStyle",e.target.value);
  }
});
let focusCheckTimer=0;
function syncFocusTimer(){
  if(document.hidden){
    if(focusCheckTimer){clearInterval(focusCheckTimer);focusCheckTimer=0;}
    return;
  }
  if(!focusCheckTimer)focusCheckTimer=setInterval(()=>{if(!document.hidden)refreshTimedSettings();},15000);
}
syncFocusTimer();
document.addEventListener("visibilitychange",()=>{
  syncFocusTimer();
  if(!document.hidden)refreshTimedSettings();
});
