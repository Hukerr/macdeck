"use strict";

const screenScales=[125,110,100,90,80];
let requestedScale=100;
function intervalDay(from,to,now=new Date()){
  const at=now.getHours()*60+now.getMinutes();
  const start=minutesOf(from),stop=minutesOf(to);
  if(start===stop)return null;
  if(start<stop)return at>=start&&at<stop?today(now):null;
  if(at>=start)return today(now);
  return at<stop?afterDays(today(now),-1):null;
}
function nightActive(p=data.prefs,now=new Date()){
  if(p.nightOverride&&p.nightOverride.until>now.getTime())return p.nightOverride.on;
  return !!(p.nightSchedule&&intervalDay(p.nightStart||"22:00",p.nightEnd||"07:00",now));
}
function nextNightChange(p,now){
  const times=p.nightSchedule?[p.nightStart||"22:00",p.nightEnd||"07:00"]:["07:00"];
  return Math.min(...times.map(time=>{
    const date=new Date(today(now)+"T"+time);
    if(date<=now)date.setDate(date.getDate()+1);
    return date.getTime();
  }));
}
function paintWarmth(active,warmth){
  const tone=data.prefs.trueTone ? .045 : 0;
  byId("night-screen").style.opacity=tone+(active ? .05+warmth*.0027 : 0);
}
function applyDisplay(){
  const p=data.prefs;
  const dim=p.lowPower==="always"||p.lowPower==="battery"&&p.unplugged;
  byId("dim").style.opacity=Math.min(.76,(100-p.brightness)/130+(dim ? .1 : 0));
  for(const item of $$("[data-input=brightness]"))item.value=p.brightness;
  p.night=nightActive();
  paintWarmth(p.night,p.warmth);
  const scale=screenScales.includes(p.displayScale)?p.displayScale:100;
  if(scale!==requestedScale){
    requestedScale=scale;
    native?.postMessage("desktopScale|"+scale);
  }
}
function displaySettings(){
  const p=data.prefs;
  const sizes=screenScales.map((scale,i)=>`<button data-do="displaySize:${scale}" aria-pressed="${p.displayScale===scale}" aria-label="${scale}%" title="${scale}%">
    <i style="--screen-letters:${26-i*3}px"><span>Aa</span></i><small>${["文字更大","","默认","","更多空间"][i]}</small></button>`).join("");
  return `<div class="screen-model"><i></i>内建显示屏</div>
    <div class="display-sizes">${sizes}</div>
    <p class="scale-readout">界面缩放　${p.displayScale}%</p>
    ${slider("brightness","亮度",25)}${switcher("trueTone","原彩显示","模拟环境光下偏暖的显示效果。")}
    <div class="system-footer">${button("nightSettings","夜览","","夜览…","soft")}</div>`;
}
function nightPanel(record){
  const p=data.prefs;
  const current=record||{active:p.night,scheduled:p.nightSchedule,start:p.nightStart||"22:00",end:p.nightEnd||"07:00",warmth:p.warmth};
  overlay("night-settings",`<form class="device-sheet glass" role="dialog" aria-label="夜览">
    <h3>夜览</h3><p>让显示屏的颜色变得更暖。你可以定时开启，或者临时预览。</p>
    <label>定时<select name="schedule">${optionsMarkup([["off","关闭"],["custom","自定"]],current.scheduled?"custom":"off")}</select></label>
    <div class="timerange"><label>从<input type="time" name="start" value="${current.start}" required></label>
      <label>到<input type="time" name="end" value="${current.end}" required></label></div>
    <label>手动启用<input name="active" type="checkbox" ${current.active?"checked":""}></label>
    <label>色温<span class="balance">较冷<input name="level" type="range" min="0" max="100" value="${current.warmth}">较暖</span></label>
    <small role="alert"></small><footer><button type="button" data-do="dismiss" class="soft">取消</button><button class="primary">完成</button></footer></form>`);
  const form=$("form",shade),fields=form.elements;
  form.record=()=>({active:fields.active.checked,scheduled:fields.schedule.value==="custom",start:fields.start.value,end:fields.end.value,warmth:Number(fields.level.value)});
  const update=()=>{
    const entry=form.record();
    $(".timerange",form).hidden=!entry.scheduled;
    fields.start.disabled=fields.end.disabled=!entry.scheduled;
    $("[role=alert]",form).textContent="";
    paintWarmth(entry.active,entry.warmth);
  };
  form.oninput=e=>{
    const entry=form.record();
    if(["schedule","start","end"].includes(e.target.name))fields.active.checked=entry.scheduled&&!!intervalDay(entry.start,entry.end);
    update();
    if(entry.scheduled)signal("nightSchedule");
    if(e.target===fields.level||e.target===fields.active)signal("nightLevel",entry.warmth);
  };
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const entry=form.record();
    if(entry.scheduled&&entry.start===entry.end){$("[role=alert]",form).textContent="请选择不同的开始和结束时间。";return;}
    if(["nightSchedule","nightLevel","nightConfigured:true"].includes(systemTask())&&
       (!entry.scheduled||entry.start!=="22:00"||entry.end!=="07:00"||!entry.active||entry.warmth<75)){
      $("[role=alert]",form).textContent="选择自定，从 22:00 到 07:00，手动启用后将色温往右拉到四分之三。";return;
    }
    p.nightSchedule=entry.scheduled;p.nightStart=entry.start;p.nightEnd=entry.end;p.warmth=entry.warmth;
    delete p.nightOverride;
    if(nightActive(p)!==entry.active)p.nightOverride={on:entry.active,until:nextNightChange(p,new Date())};
    closeModal();applyDisplay();refreshSettings();save();signal("nightConfigured",p.night);
  };
  update();signal("nightPanel");
}
function batterySettings(){
  const p=data.prefs;
  const hb=typeof liveHostBattery==="function"?liveHostBattery():null;
  const pct=hb?hb.percent:100;
  const unplugged=hb?!hb.acOnline:p.unplugged;
  const statusText=hb?(hb.charging?"正在充电 · 本机真实电池":hb.acOnline?"电源适配器供电 · 本机真实电池":"电池供电 · 本机真实电池"):(p.unplugged?"电池供电":"已充满 · 电源适配器");
  return `<div class="power-display">${icon(unplugged?"battery":"battery-full",55)}<strong>${pct}%</strong>
    <small>${statusText}</small></div>
    <label class="setting-line">低电量模式<select data-input="lowPower">${optionsMarkup([["never","永不"],["always","始终"],["battery","仅使用电池时"]],p.lowPower||"never")}</select></label>
    ${switcher("unplugged","模拟拔掉电源适配器","低电量模式开启时，练习桌面会稍微调低屏幕亮度。")}
    ${switcher("batteryNumber","在菜单栏显示百分比")}${button("page:display","显示器设置","","显示器设置…","soft")}`;
}
function displayCommand(action,arg){
  switch(action){
    case "displaySize":{
      const scale=Number(arg);
      if(screenScales.includes(scale)){
        updatePrefs("displayScale",scale);signal("scaleSet",scale);
      }
      break;
    }
    case "nightSettings":nightPanel();break;
    case "nightQuick":{
      const p=data.prefs;
      p.nightOverride={on:!p.night,until:nextNightChange(p,new Date())};
      applyDisplay();refreshSettings();save();controlDetail("display");signal("nightChanged",p.night);break;
    }
    default:return false;
  }
  return true;
}
document.addEventListener("input",e=>{
  if(e.target.dataset.input==="lowPower")updatePrefs("lowPower",e.target.value);
});
