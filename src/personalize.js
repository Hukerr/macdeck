"use strict";

const colorOptions=[
  ["蓝色","#087df5"],["紫色","#9e52dd"],["粉色","#e34782"],["橙色","#f48420"],["绿色","#219b5b"],
  ["石墨色","#767a84"],["红色","#ea4344"],["黄色","#db9a0e"]
];
const folderSymbols=["heart","star","check","circle-check","camera","music","gamepad-2","clapperboard","book-open","file","pen-line","palette","graduation-cap","briefcase","image","code","house","gift","flag","plane","shopping-bag","cloud","key-round","archive"];
const folderEmoji=[..."🐱🐶🦊🐼🌲🌊🌻🌙⭐🍀🍎🥐🚗🚀📷🎹🎵🎨📁📚💼🎁🎓✨"];
const controlCatalog={
  bluetooth:["蓝牙","bluetooth","toggle:bluetooth"],
  stage:["台前调度","layout-panel-left","toggle:stage"],
  mission:["调度中心","panels-top-left","mission"],
  desktop:["显示桌面","monitor","desktop"],
  theme:["切换外观","contrast","theme"],
  calculator:["计算器","calculator","dock:calculator"],
  shot:["截屏","scan","shot:options"],
  settings:["系统设置","settings","dock:settings"],
  search:["聚焦","search","spot"],
  mirror:["iPhone 镜像","smartphone","dock:phone"],
  send:["隔空投送","radio","go:airdrop"],
  keyboard:["虚拟键盘","keyboard","keyboardViewer"],
  quicknote:["快速备忘录","square-pen","quicknote"],
  timer:["时间机器","history","browseBackup"],
  lock:["锁定屏幕","lock-keyhole","lock"],
  lessons:["Mac 课堂","graduation-cap","learn:catalog"]
};
let controlDraft,folderDraft,activeControl;
function colorPicker(action,selected){
  return `<div class="color-picker">${colorOptions.map(([name,hex],i)=>
    `<button data-do="${action}:${i}" title="${name}" aria-label="${name}" aria-pressed="${i===selected}" style="--swatch:${hex}">${i===selected?icon("check",12):""}</button>`).join("")}</div>`;
}
function applyAccent(p){
  const color=colorOptions[p.accent]?.[1]||colorOptions[0][1];
  document.body.style.setProperty("--blue",color);
  document.body.style.setProperty("--blue-hover",`color-mix(in srgb, ${color} 93%, black)`);
  document.body.style.setProperty("--hot",`color-mix(in srgb, ${color} 85%, ${document.body.classList.contains("dark")?"white":"black"})`);
  document.body.classList.toggle("glass-tint",!!p.glassTint);
}
function appearanceChoices(p){
  return `<div class="setting-line">强调色${colorPicker("accent",p.accent)}</div>
    <div class="setting-line">文件夹颜色${colorPicker("folderTint",p.folderTint)}</div>`+
    switcher("glassTint","带色玻璃","提高工具栏和边栏的不透明度。");
}
function customizeFolder(ids){
  const selected=ids.filter(id=>data.files[id]?.kind==="folder"&&!trashed(id));
  if(!selected.length)return;
  const {tint,emoji,symbol}=data.files[selected[0]];
  folderDraft={ids:selected,mode:emoji?"emoji":"symbol",tint:tint??data.prefs.folderTint,emoji,symbol};
  showFolderDraft();
}
function showFolderDraft(){
  const d=folderDraft;
  const view={kind:"folder",...d};
  const symbols=d.mode==="symbol";
  const choices=symbols?folderSymbols:folderEmoji;
  overlay("folder-design",`<article class="sheet glass">
    <header>${button("dismiss","取消","x")}<span class="grow"></span><b>自定义文件夹</b><span class="grow"></span>
    ${button("folderCommit","完成","","完成","primary")}</header>
    <div class="folder-example">${fileArt("",view,99)}<strong>${d.ids.length===1?esc(data.files[d.ids[0]].name):d.ids.length+" 个文件夹"}</strong></div>
    ${colorPicker("folderColor",d.tint)}
    <nav class="segments">${button("folderMode:symbol","符号","","符号",symbols?"selected":"")}${button("folderMode:emoji","表情符号","","表情符号",symbols?"":"selected")}</nav>
    <div class="glyph-list">${choices.map((choice,i)=>button("folderMark:"+i,symbols?"符号 "+(i+1):choice,
       symbols?choice:"",symbols?"":choice,d[d.mode]===choice?"selected":"")).join("")}</div>
    ${button("folderClear","还原默认外观","undo-2","还原默认外观","tool")}</article>`);
}
function customizeControls(){
  const all=Object.entries(controlCatalog);
  const selected=controlDraft.map((id,i)=>{
    const [label,glyph]=controlCatalog[id];
    return `<div class="control-order" draggable="true" data-order="${i}">
     ${button("removeControl:"+i,"移除"+label,"circle-minus")}
     <span>${icon(glyph,22)}${label}</span>${button("moveControl:"+i,"上移","chevron-up")}</div>`;
  }).join("");
  const available=all.filter(([id])=>!controlDraft.includes(id)).map(([id,[label,glyph]])=>
    button("addControl:"+id,label,glyph,label,"side")).join("");
  overlay("edit-controls",`<section class="sheet glass"><header><b>编辑控制中心</b><span class="grow"></span>
     ${button("resetControls","恢复默认设置","","恢复默认设置")}${button("dismiss","取消","","取消","soft")}
     ${button("applyControls","完成","","完成","primary")}</header>
    <div><article><small>选取控制项</small>${available||"已添加全部控制项"}</article>
    <article><small>拖移以重新排列</small>${selected}</article></div></section>`);
}
shade.addEventListener("dragstart",e=>{
  const row=e.target.closest("[data-order]");
  if(!row)return;
  activeControl=Number(row.dataset.order);
  e.dataTransfer.setData("text/plain",controlDraft[activeControl]);
  e.dataTransfer.effectAllowed="move";
});
shade.addEventListener("dragover",e=>{
  if(modalType==="edit-controls"&&activeControl!=null){
    e.preventDefault();
    e.dataTransfer.dropEffect="move";
  }
});
shade.addEventListener("drop",e=>{
  if(modalType!=="edit-controls"||activeControl==null)return;
  const target=e.target.closest("[data-order]");
  if(!target)return;
  e.preventDefault();
  const [item]=controlDraft.splice(activeControl,1);
  controlDraft.splice(Number(target.dataset.order),0,item);
  activeControl=null;customizeControls();
});
function personalizeAction(action,arg,w){
  switch(action){
    case "accent":case "folderTint":updatePrefs(action,Number(arg));break;
    case "customFolder":customizeFolder(chosen);break;
    case "folderColor":folderDraft.tint=Number(arg);showFolderDraft();break;
    case "folderMode":folderDraft.mode=arg;showFolderDraft();break;
    case "folderMark":{
      const useSymbol=folderDraft.mode==="symbol";
      folderDraft.symbol=useSymbol?folderSymbols[arg]:null;
      folderDraft.emoji=useSymbol?null:folderEmoji[arg];
      showFolderDraft();break;
    }
    case "folderClear":Object.assign(folderDraft,{tint:null,emoji:null,symbol:null});showFolderDraft();break;
    case "folderCommit":{
      const {ids,tint,emoji,symbol}=folderDraft;
      checkpoint();
      for(const id of ids)Object.assign(data.files[id],{tint,emoji,symbol});
      closeModal();syncFiles();signal("customFolder",ids[0]);
      break;
    }
    case "editControls":
      controlDraft=[...(data.prefs.controls||Object.keys(controlCatalog).slice(0,8))];
      activeControl=null;customizeControls();break;
    case "addControl":controlDraft.push(arg);customizeControls();break;
    case "removeControl":controlDraft.splice(Number(arg),1);customizeControls();break;
    case "moveControl":{
      const [id]=controlDraft.splice(Number(arg),1);
      controlDraft.splice(Math.max(0,Number(arg)-1),0,id);
      customizeControls();break;
    }
    case "resetControls":controlDraft=Object.keys(controlCatalog).slice(0,8);customizeControls();break;
    case "applyControls":data.prefs.controls=controlDraft.slice();closeModal();save();controls();break;
    case "quicknote":newNote(launch("notes"));break;
    default:return false;
  }
  return true;
}
