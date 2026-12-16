"use strict";

const detailTitles={wifi:"无线局域网",bluetooth:"蓝牙",sound:"声音",display:"显示器",focus:"专注模式"};
function menuBarPreferences(){
  return menuSettings()+switcher("showBackup","在菜单栏中显示时间机器")+switcher("showBattery","在菜单栏中显示电池")+
    switcher("showWifi","在菜单栏中显示无线局域网")+switcher("showBluetooth","在菜单栏中显示蓝牙")+
    switcher("showSound","在菜单栏中显示声音")+switcher("showDisplay","在菜单栏中显示显示器")+
    switcher("showInput","在菜单栏中显示输入法")+switcher("showTutor","在菜单栏中显示 Mac 课堂")+
    button("control","打开控制中心","sliders-horizontal","打开控制中心","soft");
}
function statusOrder(){
  const order=data.prefs.statusOrder?.filter(key=>defaultStatusOrder.includes(key))||[...defaultStatusOrder];
  for(const key of defaultStatusOrder)if(!order.includes(key))order.splice(Math.max(0,order.indexOf("wifi")),0,key);
  return order;
}
function controlDetail(page,back=true){
  const p=data.prefs;
  let body;
  if(page==="wifi")body=switcher("wifi","无线局域网")+(p.wifi?wifiRows():"");
  else if(page==="bluetooth")body=bluetoothPanel(true);
  else if(page==="focus")body=quickFocusPane();
  else if(page==="sound"){
    body=outputVolume()+`<h3>输出</h3>${soundDeviceList("output")}`;
  }else if(page==="display"){
    body=slider("brightness","亮度",25)+
      `<div class="screen-options">${button("theme:"+(document.body.classList.contains("dark")?"light":"dark"),"深色模式","moon","深色模式",document.body.classList.contains("dark")?"lit":"")}
      ${button("nightQuick","夜览","sun","夜览",p.night?"lit":"")}
      ${button("toggle:trueTone","原彩显示","contrast","原彩显示",p.trueTone?"lit":"")}</div>`;
  }else return;
  const key={bluetooth:"showBluetooth",wifi:"showWifi",sound:"showSound",display:"showDisplay"}[page];
  const pin=key?button("pinControl:"+page,p[key]?"从菜单栏移除":"添加到菜单栏","pin","",p[key]?"tool picked":"tool"):"";
  const label=detailTitles[page];
  const link=page==="wifi"?"wifiSettings":"ccSettings:"+page;
  menuAt(innerWidth-342,35,`<section data-control-detail="${page}" data-back="${back}">
    <header>${back?button("controlBack","返回控制中心","chevron-left"):""}<b>${label}</b><span class="grow"></span>${pin}</header>
    ${body}<footer>${button(link,label+"设置","",""+label+"设置…","side")}</footer></section>`,"control-detail");
  signal("expandedControl",page);
}
function controlCommand(action,arg,w,el){
  const detail=el?.closest("[data-control-detail]");
  if(detail&&["theme","toggle"].includes(action)){
    if(action==="theme")updatePrefs("theme",arg);
    else updatePrefs(arg,!data.prefs[arg]);
    controlDetail(detail.dataset.controlDetail,detail.dataset.back==="true");return true;
  }
  switch(action){
    case "controlBack":controls();break;
    case "ccPane":controlDetail(arg);break;
    case "statusPane":controlDetail(arg,false);break;
    case "pinControl":{
      const key=arg==="wifi"?"showWifi":statusPrefs["statusPane:"+arg];
      if(!key)break;
      updatePrefs(key,!data.prefs[key]);
      controlDetail(arg,detail?.dataset.back==="true");signal("controlPin",arg,data.prefs[key]);break;
    }
    default:return false;
  }
  return true;
}
function controlTile(id,glyph,detail){
  const name=detailTitles[id],lit=data.prefs[id];
  return `<div class="cc-tile ${lit?"lit":""}">
    ${button("toggle:"+id,name,glyph,"","cc-power")}
    ${button("ccPane:"+id,name+"选项","",`<span>${name}<small>${esc(detail)}</small></span>${icon("chevron-right",11)}`,"cc-more")}</div>`;
}
function controlRange(page,key,label,min=0){
  return `<div class="cc-range">
    <button data-do="ccPane:${page}" aria-label="${label}选项">${label}${icon("chevron-right",13)}</button>
    <div><button data-do="${key==="volume"?"muteSound":"ccPane:display"}" aria-label="${key==="volume"?"静音或取消静音":"显示器设置"}" ${key==="volume"?"data-volume-icon":""}>
    ${icon(key==="volume"?volumeGlyph():"sun",17)}</button>
    <input type="range" min="${min}" max="100" value="${data.prefs[key]}" data-input="${key}" aria-label="${label}"></div></div>`;
}
function quickControl(id){
  const [label,glyph,command]=controlCatalog[id];
  const dark=document.body.classList.contains("dark");
  const action=command==="theme"?"theme:"+(dark?"light":"dark"):command;
  const lit=command==="theme"?dark:data.prefs[id]===true;
  const main=button(action,label,glyph,"","cc-round "+(lit?"lit":""));
  if(id!=="bluetooth")return main;
  return `<div class="cc-bluetooth">${main}${button("ccPane:bluetooth","蓝牙选项","chevron-right","","cc-corner")}</div>`;
}
function renderControls(){
  const p=data.prefs;
  const ids=p.controls||Object.keys(controlCatalog).slice(0,8);
  const [libTitle,cover]=musicLibrary[data.track??0];
  const radioNp=typeof radioNowPlaying==="function"?radioNowPlaying():{playing:false,title:"",subtitle:""};
  const playing=player?.state==="running"||radioNp.playing;
  const title=radioNp.playing&&radioNp.title?radioNp.title:libTitle;
  const musicSub=radioNp.playing?(radioNp.subtitle||"正在收听电台"):(playing?"正在播放":"练习室原声");
  const wifiLabel=practiceOnline()?p.networkName:p.wifi?"未连接":"关闭";
  menuAt(innerWidth-337,35,`<section class="cc-layout">
    ${controlTile("wifi",p.wifi?"wifi":"wifi-off",wifiLabel)}
    <div class="cc-music"><button data-do="dock:music" aria-label="打开音乐"><img src="assets/${cover}.webp" alt=""></button>
    <button data-do="tileMusic" aria-label="${playing?"暂停":"播放"}"><strong>${esc(title)}</strong><small>${esc(musicSub)}</small></button>
      <div>${button("prevMusic","上一首","skip-back")}${button("music","播放或暂停",playing?"pause":"play")}${button("nextMusic","下一首","skip-forward")}</div></div>
    ${ids.slice(0,2).map(quickControl).join("")}
    ${controlTile("focus",focusModes()[p.focusMode]?.glyph||"moon",focusLabel())}
    ${ids.slice(2,4).map(quickControl).join("")}
    ${controlRange("display","brightness","显示器",25)}${controlRange("sound","volume","声音")}
    ${ids.slice(4).map(quickControl).join("")}</section>
    <footer>${button("editControls","编辑控制中心","","编辑控制中心","soft")}</footer>`,"control");
}
