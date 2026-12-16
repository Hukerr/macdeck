"use strict";

function displayName(file){
  if(data.prefs.showExtensions||file.hideExtension===false||!["text","image","pdf","zip","dmg","movie"].includes(file.kind))return file.name;
  return file.name.replace(/([^.])\.[^./]+$/,"$1");
}
function finderPreferences(tab="general"){
  const dirs=["home","recent","desktop","documents","downloads","pictures","apps","cloud"];
  const options=dirs.map(dir=>`<option value="${dir}" ${data.prefs.openAt===dir?"selected":""}>${placeName(dir)}</option>`).join("");
  const nav=[["general","通用"],["tags","标签"],["sidebar","边栏"],["advanced","高级"]];
  const toolbar=nav.map(([id,label])=>button("finderPrefTab:"+id,label,"",label,tab===id?"selected":"")).join("");
  const general=`<label class="setting-line">新的访达窗口会显示<select aria-label="新的访达窗口会显示">${options}</select></label>
    ${switcher("finderTabs","在标签页中打开文件夹","按住 ⌘ 双击一个文件夹时，在新的标签页中打开。")}
    ${switcher("spring","弹簧式载入","拖动文件时，在目标文件夹上短暂停留即可打开它。")}
    ${switcher("showExtensions","显示所有文件扩展名")}`;
  const advanced=`${switcher("showExtensions","显示所有文件扩展名")}${switcher("warnExtension","更改扩展名之前显示警告")}
    ${switcher("foldersFirst","按名称排序时将文件夹保留在顶部")}
    <label class="setting-line">执行搜索时<select aria-label="默认搜索范围">${optionsMarkup([["all","搜索这台 Mac"],["here","搜索当前文件夹"],["last","使用之前的搜索范围"]],data.prefs.searchAt||"all")}</select></label>`;
  overlay("finder-prefs",`<section class="sheet glass"><header>${button("dismiss","关闭","x")}
    ${art("finder",28)}<b>访达设置</b></header>
    <nav class="segments">${toolbar}</nav>
    ${tab==="tags"?tagsPreferences():tab==="sidebar"?sidebarPreferences():tab==="advanced"?advanced:general}
    <footer>${button("dismiss","完成","","完成","primary")}</footer></section>`);
  if(tab==="general")$("select",shade).onchange=e=>{data.prefs.openAt=e.target.value;save();};
  if(tab==="advanced")$("select",shade).onchange=e=>{
    data.prefs.searchAt=e.target.value;
    for(const win of wins.values())if(win.app==="finder"){
      for(const t of win.state.tabs)if(!folderIsSearching(t))delete t.localSearch;
      draw(win);
    }
    save();signal("defaultSearch",e.target.value);
  };
  signal("finderSettings",tab);
}
function openFolderSeparately(w,id){
  if(!w||!data.prefs.finderTabs){
    launch("finder",{another:true,folder:id});
    signal("separateWindow",id);
    return;
  }
  const s=w.state;
  storePosition(w);
  s.tabs.push(finderTab(id));s.tab=s.tabs.length-1;
  draw(w);selectFiles(w,[]);
  signal("folderTab",id);
}
function makeAliases(ids,dir,w){
  const roots=rootsOf(ids).filter(id=>data.files[id].kind!=="app"&&!trashed(id));
  if(!roots.length)return toast("请先选中一个文件或文件夹。");
  if(dir&&!targetFolder(dir))return toast("请选择一个普通文件夹。");
  checkpoint();
  const aliases=roots.map(id=>{
    const original=data.files[id];
    const parent=dir||original.parent;
    const target=original.kind==="alias"?original.target:id;
    const alias=uid();
    data.files[alias]={kind:"alias",target,parent,name:uniqueName(original.name+" 替身",parent),date:Date.now()};
    return alias;
  });
  selectFiles(w,aliases);
  syncFiles();
  signal("alias",roots[0],aliases[0]);
}
function openAlias(id,w,revealOnly=false){
  const target=data.files[id]?.target;
  const original=data.files[target];
  if(!original||original.kind==="alias"||trashed(target)){
    return toast("找不到原身。请检查废纸篓，或从时间机器恢复原文件。");
  }
  if(revealOnly)reveal(target);
  else openItem(target,w);
  signal(revealOnly?"original":"aliasOpen",target);
}
let springTimer,springTarget;
function cancelSpring(){
  clearTimeout(springTimer);springTarget=null;
}
function springOver(where){
  const target=where.el;
  if(!data.prefs.spring||!target.matches(".item,[data-do^='go:']")||where.dir==="trash"||dragged.some(id=>parents(where.dir).includes(id))){
    cancelSpring();return;
  }
  if(springTarget===target)return;
  cancelSpring();springTarget=target;
  const workspace=data;
  springTimer=setTimeout(()=>{
    if(!target.isConnected||!dragged.length||data!==workspace)return;
    const w=getWin(target);
    if(w&&currentDir(w)===where.dir)return;
    const original=dragged.slice();
    if(w){
      storePosition(w);
      const t=tabOf(w);
      t.path=t.path.slice(0,t.index+1);t.path.push(where.dir);t.index++;clearFileSearch(t);
      t.selected=[];t.scroll=0;delete t.history[t.index];
      if(w===front)restoreSelection(w);
      draw(w);
    }else launch("finder",{folder:where.dir});
    dragged=original;
    signal("spring",where.dir);
  },780);
}
function backupSettings(){
  const last=data.backups?.[0];
  return `<div class="backup-setting">${icon("history",42)}
    <div><b>时间机器</b><small>${last?"上次备份　"+new Date(last.time).toLocaleString("zh-CN"):"尚未备份"}</small></div></div>
    <p>在模拟备份盘里保存练习文件的版本。你可以按时间查找照片和文稿，也可以恢复整份文件夹。</p>
    <div class="backup-actions">${button("backupNow","立即备份","database-backup","立即备份","primary")}
    ${button("browseBackup","浏览时间机器备份","history","浏览备份","soft")}</div>
    ${switcher("showBackup","在菜单栏中显示时间机器")}`;
}
function backupNow(){
  const files=Object.fromEntries(entries().filter(([id,f])=>!trashed(id)&&f.kind!=="app"));
  const latest={time:Date.now(),files:structuredClone(files)};
  const before=data.backups||[];
  const next=[latest,...before].slice(0,12);
  data.backups=next;
  flush();
  for(const w of wins.values())if(w.app==="settings"&&w.state.page==="backup")draw(w);
  toast("已备份 "+Object.keys(files).length+" 个练习项目。");
  signal("backup");
}
let archiveView=null;
function browseBackup(){
  if(!data.backups?.length){
    return dialog("还没有备份","先保存一份当前练习文件，稍后就能从这里找回它们。","立即备份",backupNow);
  }
  archiveView={index:0,filter:"",selected:new Set()};
  paintBackups();
  signal("browseBackup");
}
function archivedPath(files,id){
  const path=[];
  while(id&&files[id]){
    path.unshift(files[id].name);id=files[id].parent;
  }
  if(id)path.unshift(placeName(id));
  return path.join(" › ");
}
function paintBackups(){
  const state=archiveView,snapshot=data.backups[state.index];
  const dates=data.backups.map((b,i)=>{
    const time=new Date(b.time);
    return button("version:"+i,time.toLocaleString("zh-CN"),"history",time.toLocaleDateString("zh-CN")+"　"+time.toTimeString().slice(0,8),"side "+(i===state.index?"current":""));
  }).join("");
  const rows=Object.entries(snapshot.files).map(([id,f])=>{
    const path=archivedPath(snapshot.files,f.parent);
    return `<button data-do="recoverItem:${id}" class="backup-item" aria-pressed="false">
      ${fileArt(id,f,32)}<span>${esc(f.name)}<small>${esc(path)}</small></span>
      ${icon("circle-check")}</button>`;
  }).join("");
  overlay("archive",`<section class="glass">
    <header>${icon("history",25)}<b>时间机器</b><span class="grow"></span>
    <label class="searchbox">${icon("search",15)}<input placeholder="搜索备份" aria-label="搜索备份"></label></header>
    <div class="backup-browser"><aside><small>备份时间</small>${dates}</aside>
      <article>${rows}${blank("files","没有匹配的文件")}</article></div>
    <footer>${button("dismiss","取消","","取消","soft")}<span class="grow"></span>
     ${button("recover","恢复选定的项目","","恢复","primary")}</footer></section>`);
  const input=$("input",shade);
  input.value=state.filter;
  input.oninput=()=>{state.filter=input.value;filterBackups();};
  filterBackups();
}
function filterBackups(){
  const state=archiveView;
  let count=0;
  for(const el of $$(".backup-item",shade)){
    el.hidden=!el.textContent.toLowerCase().includes(state.filter.toLowerCase());
    if(!el.hidden)count++;
    else state.selected.delete(el.dataset.do.split(":")[1]);
  }
  $(".blank",shade).hidden=!!count;
  const restore=$("[data-do=recover]",shade);
  restore.disabled=!state.selected.size;
  restore.textContent=state.selected.size?"恢复 "+state.selected.size+" 项":"恢复";
}
function restoreItems(){
  const {index,selected}=archiveView;
  const files=data.backups[index].files;
  if(!selected.size)return;
  const snapshot=structuredClone(data.files);
  const mapping=new Map();
  // Map parents first. Existing unrelated names get a suffix rather than overwriting live edits.
  function restore(id,includeContents){
    const file=files[id];
    if(!file)return id;
    if(mapping.has(id))return mapping.get(id);
    const parent=restore(file.parent,false);
    const activeFile=data.files[id];
    const merge=activeFile?.kind==="folder"&&activeFile.parent===parent;
    let key=id;
    if(!merge){
      if(activeFile)key=uid();
      data.files[key]={...structuredClone(file),parent,name:uniqueName(file.name,parent)};
    }
    mapping.set(id,key);
    if(includeContents&&file.kind==="folder"){
      for(const [child,f] of Object.entries(files))if(f.parent===id)restore(child,true);
    }
    return key;
  }
  const ordered=[...selected].sort((a,b)=>archivedPath(files,a).length-archivedPath(files,b).length);
  const results=ordered.map(id=>restore(id,true));
  for(const [id,key] of mapping){
    const f=files[id];
    if(f.kind==="alias"&&mapping.has(f.target))data.files[key].target=mapping.get(f.target);
  }
  undoFiles.push(snapshot);redoFiles=[];
  closeModal();syncFiles();
  const dest=data.files[results[0]].parent;
  if(dest==="desktop"){focusWin(null);selectFiles(null,results);}
  else{
    const w=launch("finder",{folder:dest});
    selectFiles(w,results.filter(key=>data.files[key].parent===dest));
  }
  toast("已放回原始位置，同名项目会保留两份。");
  signal("recover",ordered[0]);
}
function recoveryAction(action,arg,w,el){
  switch(action){
    case "finderPrefs":finderPreferences();break;
    case "alias":makeAliases(chosen,null,w);break;
    case "original":
      if(data.files[chosen[0]]?.kind==="alias")openAlias(chosen[0],w,true);
      else toast("请先选中一个替身。");
      break;
    case "backupMenu":menuFor(el,[["backupNow","立即备份"],["browseBackup","浏览时间机器备份"],null,["backupPref","时间机器设置…"]],"menu",true);break;
    case "backupPref":launch("settings",{page:"backup"});break;
    case "backupNow":backupNow();break;
    case "browseBackup":browseBackup();break;
    case "version":archiveView.index=Number(arg);archiveView.selected.clear();paintBackups();break;
    case "recoverItem":{
      const set=archiveView.selected;
      if(set.has(arg))set.delete(arg);else set.add(arg);
      el.setAttribute("aria-pressed",String(set.has(arg)));filterBackups();
      break;
    }
    case "recover":restoreItems();break;
    default:return false;
  }
  return true;
}
