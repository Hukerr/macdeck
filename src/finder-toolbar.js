"use strict";

const standardFinderTools=["sortmenu","tags","newfolder","more"];
const finderToolsList={
  sortmenu:["分组与排序","list-filter"],tags:["标签","tag"],newfolder:["新建文件夹","folder-plus"],
  more:["更多操作","circle-ellipsis"],info:["显示简介","info"],look:["快速查看","eye"],
  trash:["移到废纸篓","trash-2"],up:["上层文件夹","arrow-up"],newtab:["新建标签页","plus"],
  previewToggle:["切换预览","panel-right"],startSearch:["查找","search"],connectServer:["连接服务器","monitor"]
};
function finderToolLabel(id){
  return finderToolsList[id]?.[0]||virtualItem(id)?.name;
}
function availableToolbarItems(){
  return (data.finderTools||standardFinderTools).filter(id=>finderToolsList[id]||virtualItem(id)&&!trashed(id));
}
function finderToolIcon(id){
  const tool=finderToolsList[id];
  return tool?icon(tool[1],18):fileArt(id,virtualItem(id),20);
}
function finderActionsBar(){
  const tools=availableToolbarItems();
  return `<div class="chrome-group finder-buttons ${tools.length>4?"many-tools":""}">${tools.map(id=>{
    const label=finderToolLabel(id),action=finderToolsList[id]?id:"toolbarItem:"+id;
    return `<button class="tool" draggable="true" data-tool="${esc(id)}" data-do="${esc(action)}" title="${esc(label)}" aria-label="${esc(label)}">${finderToolIcon(id)}</button>`;
  }).join("")}</div>`;
}
function replaceToolbar(items){
  data.finderTools=items;
  save();
  for(const win of wins.values())if(win.app==="finder")updateFolderWindows(win);
}
function editFinderToolbar(){
  const current=availableToolbarItems();
  const options=[...new Set([...current,...Object.keys(finderToolsList)])];
  overlay("finder-tools",`<section class="sheet glass" role="dialog">
    <h3>自定义工具栏</h3>
    <p>拖移按钮来调整顺序，点按下方的工具来添加或移除。</p>
    <div class="toolbar-sample"></div><div class="toolbar-options"></div>
    <footer><button data-reset-tools>恢复默认</button><span class="grow"></span>
      <button data-do="dismiss">取消</button><button class="primary">完成</button></footer></section>`);
  const form=$(".sheet",shade);
  function paint(){
    $(".toolbar-sample",form).innerHTML=current.map(id=>
      `<button class="tool" title="${esc(finderToolLabel(id))}" draggable="true" data-slot="${esc(id)}">${finderToolIcon(id)}</button>`).join("")||"<small>在下方选择工具</small>";
    $(".toolbar-options",form).innerHTML=options.map(id=>
      `<button class="custom-tool" data-offer="${esc(id)}" draggable="true" aria-pressed="${current.includes(id)}">
        ${finderToolIcon(id)}<span>${esc(finderToolLabel(id))}</span>${current.includes(id)?icon("check",12):""}</button>`).join("");
  }
  const replace=(key,slot)=>{
    const old=current.indexOf(key);
    if(old>=0)current.splice(old,1);
    if(slot!=null)current.splice(slot,0,key);
    paint();
  };
  form.onclick=e=>{
    const selected=e.target.closest("[data-offer],[data-slot]");
    if(selected){
      const key=selected.dataset.offer||selected.dataset.slot;
      replace(key,current.includes(key)?null:current.length);
    }else if(e.target.matches("[data-reset-tools]")){
      current.splice(0,current.length,...standardFinderTools);paint();
    }else if(e.target.matches(".primary")){
      closeModal();replaceToolbar(current);signal("changedToolbar",current.length);
    }
  };
  form.ondragstart=e=>{
    const option=e.target.closest("[data-offer],[data-slot]");
    if(!option)return;
    e.dataTransfer.setData("application/x-practice-tool",option.dataset.offer||option.dataset.slot);
  };
  form.ondragover=e=>e.preventDefault();
  form.ondrop=e=>{
    const id=e.dataTransfer.getData("application/x-practice-tool");
    if(!options.includes(id))return;
    e.preventDefault();e.stopPropagation();
    const target=e.target.closest("[data-slot]");
    if(target)replace(id,current.indexOf(target.dataset.slot));
    else replace(id,e.target.closest(".toolbar-sample")?current.length:null);
  };
  paint();
}
function toolbarCommand(action,id,w){
  if(w?.app!=="finder")return false;
  switch(action){
    case "toolbarEdit":editFinderToolbar();break;
    case "toolbarRemove":replaceToolbar(availableToolbarItems().filter(key=>key!==id));break;
    case "toolbarItem":openItem(id,w);break;
    case "toolbarVisibility":w.state.noToolbar=!w.state.noToolbar;draw(w);save();break;
    default:return false;
  }
  return true;
}
let movingTool;
document.addEventListener("dragstart",e=>{
  const tool=e.target.closest(".finder [data-tool]");
  if(!tool)return;
  if(!e.ctrlKey&&!e.metaKey){e.preventDefault();return;}
  movingTool=tool.dataset.tool;e.dataTransfer.setData("application/x-finder-tool",movingTool);
  e.dataTransfer.effectAllowed="move";
});
document.addEventListener("dragend",()=>{movingTool=null;});
function dropOnToolbar(e){
  const toolbar=e.target.closest(".finder .split>section>.titlebar");
  if(!movingTool&&(!toolbar||!dragged.length||!(e.ctrlKey||e.metaKey)))return;
  e.preventDefault();e.stopImmediatePropagation();clearDrop();cancelSpring();
  if(e.type==="dragover"){
    e.dataTransfer.dropEffect=movingTool?"move":"copy";
    toolbar?.classList.add("drop-target");return;
  }
  const ids=movingTool?[movingTool]:dragged.filter(id=>virtualItem(id)&&!trashed(id)&&id!=="clockDisk");
  const current=availableToolbarItems(),slot=e.target.closest("[data-tool]")?.dataset.tool;
  const next=current.filter(id=>!ids.includes(id));
  if(toolbar)next.splice(slot?current.indexOf(slot):next.length,0,...ids);
  movingTool=null;dragged=[];
  replaceToolbar(next);
  if(toolbar)signal("toolbarAdded",ids[0]);
}
document.addEventListener("dragover",dropOnToolbar,true);
document.addEventListener("drop",dropOnToolbar,true);
document.addEventListener("contextmenu",e=>{
  const header=e.target.closest(".finder .split>section>.titlebar");
  if(!header||e.target.closest("input"))return;
  e.stopImmediatePropagation();e.preventDefault();
  const w=getWin(header),item=e.target.closest("[data-tool]");
  focusWin(w);
  menuAt(e.clientX,e.clientY,[
    ...(item?[["toolbarRemove:"+item.dataset.tool,"移除项目"],null]:[]),
    ["toolbarVisibility",w.state.noToolbar?"显示工具栏":"隐藏工具栏","⌥⌘T"],["toolbarEdit","自定义工具栏…"]]);
},true);
