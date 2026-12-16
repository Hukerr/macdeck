"use strict";

// The practice desktop has its own radio, paired devices and per-device sound preferences.
const nearbyDevices={
  keys:{name:"妙控键盘",glyph:"keyboard",battery:96},
  pods:{name:"小满的 AirPods Pro",glyph:"audio-lines",battery:84,output:true,input:true},
  speaker:{name:"客厅音箱",glyph:"volume-2",battery:68,output:true},
  pad:{name:"妙控板",glyph:"touchpad",battery:90}
};
const internalAudio={
  speakers:{name:"MacBook 扬声器",glyph:"monitor",output:true},
  builtInMic:{name:"MacBook 麦克风",glyph:"monitor",input:true}
};
function practiceDevices(){
  return data.devices??={keys:{connected:true}};
}
function connectedDevices(){
  if(!data.prefs.bluetooth)return [];
  return Object.keys(nearbyDevices).filter(id=>practiceDevices()[id]?.connected);
}
function deviceName(id){
  return practiceDevices()[id]?.name||nearbyDevices[id]?.name||internalAudio[id]?.name;
}
function deviceGlyph(id){
  const glyph=nearbyDevices[id]?.glyph||internalAudio[id]?.glyph;
  return `<i class="device-art accessory-${id}">${id==="pods"?'<i></i><i></i>':icon(glyph,22)}</i>`;
}
function deviceRow(id,compact){
  const name=deviceName(id),device=nearbyDevices[id],paired=practiceDevices()[id];
  const connected=!!paired?.connected&&data.prefs.bluetooth;
  const status=connected?"已连接　"+device.battery+"%":paired?"未连接":"附近的设备";
  const desc=`${deviceGlyph(id)}<span>${esc(name)}<small>${status}</small></span>`;
  const cmd="deviceConnect:"+id;
  if(compact)return `<button class="device-row" data-do="${cmd}" aria-pressed="${connected}">${desc}${connected?icon("check",16):""}</button>`;
  return `<div class="device-row" data-device="${id}">${desc}
    ${data.prefs.bluetooth?button(cmd,connected?"断开连接":"连接","",(connected?"断开连接":"连接"),"device-button"):""}
    ${paired?button("deviceInfo:"+id,"查看"+name+"的详细信息","info"):""}</div>`;
}
function bluetoothPanel(compact=false){
  const enabled=data.prefs.bluetooth,items=Object.keys(nearbyDevices);
  const known=items.filter(id=>practiceDevices()[id]),nearby=items.filter(id=>!practiceDevices()[id]);
  const section=(title,list)=>list.length?`<h3>${title}</h3><div class="device-group">${list.map(id=>deviceRow(id,compact)).join("")}</div>`:"";
  return switcher("bluetooth","蓝牙")+
    (enabled?`<p>其他设备可发现这台模拟 Mac，名称为「练习室的 MacBook」。</p>`:"<p>打开蓝牙以发现附近的设备。</p>")+
    section("我的设备",known)+(enabled?section("附近的设备",nearby):"");
}
function refreshSettings(){
  for(const w of wins.values())if(w.app==="settings")redrawSettings(w);
}
function redrawSettings(w){
  const pane=$(".settings-page",w.el),list=$(".pref-list",w.el);
  const top=pane?.scrollTop||0,side=list?.scrollTop||0;
  draw(w);
  $(".settings-page",w.el).scrollTop=top;
  $(".pref-list",w.el).scrollTop=side;
}
function changeDeviceConnection(id,forget=false){
  if(!nearbyDevices[id]||!data.prefs.bluetooth&&!forget)return;
  const gear=practiceDevices(),paired=gear[id];
  const connected=!forget&&!paired?.connected;
  if(forget)delete gear[id];
  else gear[id]={...paired,connected};
  if(!connected)restoreAudioRoutes();
  if(connected&&nearbyDevices[id].output)selectAudioDevice("output",id);
  if(connected&&nearbyDevices[id].input)selectAudioDevice("input",id);
  refreshSettings();drawBar();save();
  signal(forget?"forgotDevice":connected?"connectedDevice":"disconnectedDevice",id);
}
function accessoryInfo(id,snapshot){
  const device=practiceDevices()[id];
  if(!device)return;
  const connected=device.connected&&data.prefs.bluetooth;
  overlay("device-info",`<form class="glass device-sheet" role="dialog" data-item="${id}" aria-label="设备详细信息">
    ${deviceGlyph(id)}<h3>${esc(deviceName(id))}</h3>
    <p>${connected?"已连接　电量 "+nearbyDevices[id].battery+"%":"未连接"}</p>
    <label>名称<input name="accessory" maxlength="55" value="${esc(snapshot?.name??deviceName(id))}" required></label>
    ${id==="pods"?`<label>连接到此 Mac<select name="automatic">${optionsMarkup([["always","自动"],["last","上次连接到此 Mac 时"]],snapshot?.mode||device.mode||"always")}</select></label>`:""}
    <footer>${button("forgetDevice:"+id,"忽略此设备","","忽略此设备…","danger")}<span class="grow"></span>
    <button type="button" class="soft" data-do="dismiss">取消</button><button class="primary">完成</button></footer></form>`);
  const form=$("form",shade);
  $(".danger",form).type="button";
  form.record=()=>({id,name:form.elements.accessory.value,mode:form.elements.automatic?.value});
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const name=form.elements.accessory.value.trim();
    if(!name)return form.elements.accessory.select();
    if(systemTask()==="savedDevice:pods"&&name!=="通勤耳机"){
      toast("这次把名称填成「通勤耳机」。");form.elements.accessory.select();return;
    }
    device.name=name;
    if(id==="pods")device.mode=form.elements.automatic.value;
    closeModal();refreshSettings();save();signal("savedDevice",id);
  };
  signal("deviceInfo",id);
}
function audioDeviceIds(direction){
  const base=direction==="output"?"speakers":"builtInMic";
  return [base,...connectedDevices().filter(id=>nearbyDevices[id][direction])];
}
function audioRoute(direction){
  const ids=audioDeviceIds(direction);
  const chosen=data.prefs[direction+"Device"];
  return ids.includes(chosen)?chosen:ids[0];
}
function selectAudioDevice(direction,id){
  if(!audioDeviceIds(direction).includes(id))return;
  const p=data.prefs;
  if(direction==="output"){
    const profiles=data.soundLevels??={};
    profiles[p.outputDevice||"speakers"]={volume:p.volume,muted:!!p.muted,balance:p.balance??0};
    Object.assign(p,profiles[id]||{volume:55,muted:false,balance:0});
    updateSoundLevel();
  }
  p[direction+"Device"]=id;
}
function restoreAudioRoutes(){
  for(const direction of ["input","output"]){
    const id=data.prefs[direction+"Device"];
    if(id&&id!==audioRoute(direction))selectAudioDevice(direction,audioRoute(direction));
  }
}
function soundLevel(){
  return data.prefs.muted?0:data.prefs.volume;
}
function updateSoundLevel(){
  const p=data.prefs;
  if(musicGain)musicGain.gain.value=soundLevel()/1350;
  if(musicPan)musicPan.pan.value=(p.balance||0)/100;
  const volFrac=soundLevel()/100;
  for(const video of $$("video"))if(video.volume!==volFrac)video.volume=volFrac;
  const volText=p.volume+"%";
  for(const item of $$("[data-audio-percent]"))if(item.textContent!==volText)item.textContent=volText;
  const muted=!!p.muted;
  for(const box of $$("[data-audio-mute]"))if(box.checked!==muted)box.checked=muted;
  for(const node of $$("[data-input=volume],[data-input=brightness]")){
    const next=String(p[node.dataset.input]);
    if(node.value!==next)node.value=next;
  }
  const glyph=volumeGlyph();
  for(const label of $$("[data-volume-icon]")){
    if(label.dataset.glyph!==glyph){
      label.dataset.glyph=glyph;
      label.innerHTML=icon(glyph,18);
    }
  }
}
function volumeGlyph(){
  return soundLevel()===0?"volume":soundLevel()<50?"volume-1":"volume-2";
}
function soundDeviceList(direction){
  const current=audioRoute(direction);
  return `<div class="device-group">${audioDeviceIds(direction).map(id=>`<button class="device-row" data-do="${direction==="output"?"audioOut":"audioIn"}:${id}" aria-pressed="${id===current}">
     ${deviceGlyph(id)}<span>${esc(deviceName(id))}<small>${nearbyDevices[id]?"蓝牙":"内建"}</small></span>
     ${id===current?icon("check",17):""}</button>`).join("")}</div>`;
}
function outputVolume(){
  return `<div class="volume-control">${slider("volume","输出音量")}<small data-audio-percent>${data.prefs.volume}%</small>
    <label><input type="checkbox" data-audio-mute ${data.prefs.muted?"checked":""}>静音</label></div>`;
}
function soundSettings(w){
  const p=data.prefs,dir=w.state.audioTab||"output";
  const tabs=[["output","输出"],["input","输入"]].map(([id,name])=>button("audioTab:"+id,name,"",name,id===dir?"selected":"")).join("");
  const output=outputVolume()+`<label class="setting-line">平衡<span class="balance">左
    <input type="range" min="-100" max="100" value="${p.balance||0}" data-input="balance">右</span></label>`;
  const input=slider("micLevel","输入音量")+`<div class="setting-line">输入电平<div class="mic-sample" role="meter" aria-label="练习输入电平">
    ${"<i></i>".repeat(16)}</div></div><p>电平条使用模拟声音，拖动输入音量查看变化。</p>`;
  return `<div class="device-heading"><h3>输出与输入</h3><div class="segments">${tabs}</div></div>
    ${soundDeviceList(dir)}${dir==="output"?output:input}
    <h3>声音效果</h3>
    <label class="setting-line">提醒声音<select data-input="alertSound">${optionsMarkup([["bell","铃声"],["glass","玻璃"],["drop","水滴"]],p.alertSound||"bell")}</select></label>
    ${slider("alertLevel","提醒音量")}
    ${switcher("volumeFeedback","更改音量时播放反馈")}
    <div class="system-footer">${button("chime","试听提示音","music","试听提示音","soft")}${button("page:bluetooth","蓝牙设置","","蓝牙设置…","soft")}</div>`;
}
let micMeterTimer=0;
const micWinObservers=new WeakMap();
function activeMicMeters(){
  if(document.hidden)return [];
  const out=[];
  for(const el of $$(".mic-sample")){
    const winEl=el.closest(".win");
    if(!winEl||!winEl.hidden)out.push(el);
  }
  return out;
}
function stopMicMeterTimer(){
  if(micMeterTimer){clearInterval(micMeterTimer);micMeterTimer=0;}
}
function watchMicWindow(meter){
  const winEl=meter.closest(".win");
  if(!winEl||micWinObservers.has(winEl)||typeof MutationObserver!=="function")return;
  const obs=new MutationObserver(()=>{
    if(!winEl.isConnected||!winEl.querySelector(".mic-sample")){
      obs.disconnect();micWinObservers.delete(winEl);
      if(!activeMicMeters().length)stopMicMeterTimer();
      return;
    }
    if(winEl.hidden){
      if(!activeMicMeters().length)stopMicMeterTimer();
    }else if(!document.hidden){
      updateMicMeter();
    }
  });
  obs.observe(winEl,{attributes:true,attributeFilter:["hidden"]});
  micWinObservers.set(winEl,obs);
}
function updateMicMeter(){
  const meters=activeMicMeters();
  if(!meters.length){stopMicMeterTimer();return;}
  const percent=data.prefs.micLevel/100;
  const now=Date.now();
  const level=Math.round(16*percent*(.66+.22*Math.sin(now/170)+.12*Math.sin(now/90)));
  const pctStr=String(Math.round(level/16*100));
  for(const meter of meters){
    watchMicWindow(meter);
    if(meter.getAttribute("aria-valuenow")!==pctStr)meter.setAttribute("aria-valuenow",pctStr);
    const ticks=meter.children;
    for(let i=0;i<ticks.length;i++){
      const lit=i<level;
      if(ticks[i].classList.contains("lit")!==lit)ticks[i].classList.toggle("lit",lit);
    }
  }
  if(!micMeterTimer)micMeterTimer=setInterval(updateMicMeter,115);
}
function deviceCommand(action,arg,w,el){
  const quick=el?.closest("[data-control-detail]")?.dataset.controlDetail;
  switch(action){
    case "deviceConnect":
      changeDeviceConnection(arg);
      if(quick)controlDetail(quick);
      break;
    case "deviceInfo":accessoryInfo(arg);break;
    case "forgetDevice":
      dialog("忽略「"+deviceName(arg)+"」？","下次使用前需要重新连接这台模拟设备。","忽略",()=>changeDeviceConnection(arg,true),null,"settings");break;
    case "audioTab":
      w.state.audioTab=arg;draw(w);signal("audioTab",arg);break;
    case "audioIn":case "audioOut":
      selectAudioDevice(action==="audioIn"?"input":"output",arg);
      refreshSettings();drawBar();save();
      if(quick)controlDetail(quick);
      signal(action,arg);break;
    case "muteSound":updatePrefs("muted",!data.prefs.muted);if(quick)controlDetail(quick);break;
    default:return false;
  }
  return true;
}
document.addEventListener("input",e=>{
  const el=e.target;
  if(el.matches("[data-audio-mute]"))updatePrefs("muted",el.checked);
  const key=el.dataset.input;
  if(["balance","micLevel","alertLevel"].includes(key))updatePrefs(key,Number(el.value));
  if(key==="alertSound"){updatePrefs(key,el.value);chime();}
});
document.addEventListener("change",event=>{
  if(event.target.dataset.input==="volume"&&data.prefs.volumeFeedback)chime();
});
document.addEventListener("play",event=>{
  if(event.target.matches?.("video"))event.target.volume=soundLevel()/100;
},true);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden)stopMicMeterTimer();
  else if($(".mic-sample"))updateMicMeter();
});
