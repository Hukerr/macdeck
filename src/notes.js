"use strict";

function noteFolderName(id){
  return data.noteFolders?.find(f=>f.id===id)?.name||"备忘录";
}
function folderForNote(note){
  return note.deleted?"trash":note.folder||"default";
}
function noteFolders(){
  return [{id:"default",name:"备忘录"},...(data.noteFolders||[])];
}
const noteTimeFmtShort=new Intl.DateTimeFormat("zh-CN",{hour:"2-digit",minute:"2-digit"});
const noteDateFmtShort=new Intl.DateTimeFormat("zh-CN",{month:"numeric",day:"numeric"});
const noteTimeFmtFull=new Intl.DateTimeFormat("zh-CN",{month:"long",day:"numeric",year:"numeric",hour:"2-digit",minute:"2-digit"});
function noteTime(time,short=false){
  const date=new Date(time);
  if(short){
    if(today(date)===today())return noteTimeFmtShort.format(date);
    return noteDateFmtShort.format(date);
  }
  return noteTimeFmtFull.format(date);
}
function folderButtons(s){
  const list=[{id:"all",name:"所有备忘录"},...noteFolders(),{id:"trash",name:"最近删除"}];
  return list.map(({id,name})=>{
    const count=data.notes.filter(n=>id==="all"?!n.deleted:folderForNote(n)===id).length;
    const glyph=id==="trash"?"trash-2":id==="all"?"notebook":"folder";
    const selected=!s.tagged&&id===(s.recentlyDeleted?"trash":s.folder||"all");
    return `<button class="side ${selected?"current":""}" data-do="noteSection:${id}" title="${esc(name)}">
       ${icon(glyph,16)}<span>${esc(name)}</span><small>${count}</small></button>`;
  }).join("");
}
function notesView(w){
  const s=w.state;
  const folder=s.recentlyDeleted?"trash":s.folder||"all";
  const notes=data.notes.filter(n=>noteInView(n,s))
    .sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||b.time-a.time);
  const note=notes.find(n=>n.id===s.note)||notes[0];
  s.note=note?.id;
  const title=s.tagged?(s.noteTags.map(t=>"#"+t).join(" ")||"所有标签"):folder==="trash"?"最近删除":folder==="all"?"所有备忘录":noteFolderName(folder);
  let group;
  const rows=notes.map(n=>{
    const next=n.pinned?"已置顶":today(new Date(n.time))===today()?"今天":"较早";
    const heading=group===next?"":`<h4>${esc(next)}</h4>`;
    group=next;
    const [first,...lines]=n.body.split("\n");
    return heading+`<button draggable="true" class="note ${n===note?"current":""}" data-do="note:${n.id}">
      <b>${n.pinned?icon("pin",12):""}<span>${esc(first||n.attachments?.[0]?.name||"新建备忘录")}</span></b>
      <div><time>${noteTime(n.time,true)}</time><small>${esc(lines.join(" ")||(n.attachments?.length?n.attachments.length+" 个附件":"无附加文本"))}</small></div>
      ${folder==="all"?`<em>${icon("folder",12)}${esc(noteFolderName(n.folder))}</em>`:""}</button>`;
  }).join("");
  const tools=note?`<div class="chrome-group">
    ${button("formatMenu","设置文本格式","","Aa","tool type-menu")}
    ${button("wtOpen:notes","写作工具","audio-lines")}
    ${button("checkNote","核对清单  ⇧⌘L","list-checks")}${button("noteTable","插入表格  ⌥⌘T","grid")}${button("attachFile","添加附件","paperclip")}
    ${button("moveNote","移到文件夹","folder")}
    ${button("pinNote","置顶或取消置顶","pin","",note.pinned?"tool picked":"tool")}
    ${button("deletenote","删除当前备忘录","trash-2")}</div>`:"";
  const controls=s.recentlyDeleted?(note?button("recoverNote","移回备忘录","undo-2","恢复"):""):
    tools+button("newnote","新建备忘录  ⌘N","square-pen");
  const paper=note?`<small class="stamp">${noteTime(note.time)}</small>
    <textarea class="editor" spellcheck="false" aria-label="备忘录内容" data-input="note" placeholder="在这里写点什么…" ${note.deleted?"readonly":""}>${esc(note.body)}</textarea>`:blank("notebook-pen",s.recentlyDeleted?"没有最近删除的备忘录":"还没有备忘录",s.recentlyDeleted?"":"点右上角的方框铅笔，写下第一条。");
  const folders=`<nav>${folderButtons(s)}<div class="note-tags">${noteTagButtons(s)}</div></nav>${button("addNoteFolder","新建文件夹","folder-plus","新建文件夹","side new-note-folder")}`;
  return `<div class="split ${s.noFolders?"hide-folders":""}">
    <aside class="note-folders"><div class="titlebar">${traffic()}</div>
      <h4>在我的 Mac 上</h4>${folders}</aside>
    <div class="note-list"><header class="titlebar">${traffic()}${button("noteSidebar","显示或隐藏文件夹","panel-left")}
        ${s.noteBack?.length?button("noteTravel:back","后退  ⌥⌘[","chevron-left"):""}${s.noteForward?.length?button("noteTravel:forward","前进  ⌥⌘]","chevron-right"):""}
      </header>
      <label class="searchbox">${icon("search",14)}<input data-input="noteFilter" aria-label="搜索备忘录" placeholder="搜索" value="${esc(s.noteQuery||"")}"><button data-do="clearNoteSearch" class="clear-note-search" aria-label="清除搜索" hidden>${icon("circle-x",14)}</button></label>
      <div class="compact-folders">${folders}</div>
      <div class="note-rows scroll">${rows}<p class="note-no-results" hidden>没有匹配项</p></div><small>${notes.length} 条备忘录</small></div>
    <section>${titlebar(title,controls)}${paper}${attachmentChips(note,!note?.deleted)}</section></div>`;
}
function updateNotesWidgetPreview(){
  if(!data.widgets.includes("notes")&&!$(".w-notes"))return;
  const boxes=$$(".w-notes");
  if(!boxes.length){
    if(data.widgets.includes("notes"))drawWidgets();
    return;
  }
  const candidates=data.notes.filter(n=>!n.deleted);
  const selected=candidates.find(n=>n.id===data.widgetNote)||candidates[0];
  const text=selected?.body||"新建备忘录";
  for(const box of boxes){
    const p=$("p",box);
    if(!p){drawWidgets();return;}
    if(p.textContent!==text)p.textContent=text;
  }
}
function refreshNoteLabel(w,note){
  updateNoteTags(w);
  const current=$(".note.current",w.el);
  if(!current)return;
  const nl=note.body.indexOf("\n");
  const title=nl<0?note.body:note.body.slice(0,nl);
  const rest=nl<0?"":note.body.slice(nl+1).replace(/\n/g," ");
  const label=$("b span",current);
  const name=title||note.attachments?.[0]?.name||"新建备忘录";
  if(label.textContent!==name){
    label.textContent=name;
    syncLinkedTitles(w,note);
  }
  const sub=$("small",current);
  const subText=rest||(note.attachments?.length?note.attachments.length+" 个附件":"无附加文本");
  if(sub&&sub.textContent!==subText)sub.textContent=subText;
  const timeEl=$("time",current);
  const shortTime=noteTime(note.time,true);
  if(timeEl&&timeEl.textContent!==shortTime)timeEl.textContent=shortTime;
  const stamp=$(".stamp",w.el);
  const fullTime=noteTime(note.time);
  if(stamp&&stamp.textContent!==fullTime)stamp.textContent=fullTime;
}
function editNoteFolder(w,id){
  const folder=data.noteFolders?.find(f=>f.id===id);
  dialog(folder?"重新命名文件夹":"新建文件夹","在我的 Mac 上",folder?"完成":"创建",name=>{
    if(noteFolders().some(f=>f.id!==id&&f.name===name))return toast("已有同名文件夹。");
    if(folder)folder.name=name;
    else{
      data.noteFolders??=[];
      const created={id:uid(),name};
      data.noteFolders.push(created);
      clearNoteFilters(w.state);
      Object.assign(w.state,{folder:created.id,note:null,recentlyDeleted:false});
      signal("madeNoteFolder",created.id);
    }
    save();draw(w);
  },folder?.name||"未命名文件夹","notes");
}
function moveToFolder(w,noteId,folder){
  const note=data.notes.find(n=>n.id===noteId);
  if(!note||!noteFolders().some(f=>f.id===folder))return;
  note.deleted=false;note.folder=folder;
  w.state.note=note.id;
  save();draw(w);drawWidgets();
  signal("movedNote",folder,noteId);
}
function folderAction(action,arg,w,el){
  if(w?.app!=="notes")return false;
  const s=w.state;
  switch(action){
    case "noteSection":
      clearNoteFilters(s);
      Object.assign(s,{folder:arg==="trash"?"all":arg,recentlyDeleted:arg==="trash",note:null});
      draw(w);signal("noteFolder",arg);break;
    case "noteSidebar":s.noFolders=!s.noFolders;draw(w);break;
    case "addNoteFolder":editNoteFolder(w);break;
    case "renameNoteFolder":editNoteFolder(w,arg);break;
    case "removeNoteFolder":
      dialog("移除文件夹？","里面的内容将移到「备忘录」文件夹。","移除",()=>{
        for(const n of data.notes)if(n.folder===arg)delete n.folder;
        data.noteFolders=data.noteFolders.filter(f=>f.id!==arg);
        if(s.folder===arg)s.folder="default";
        save();draw(w);
      },null,"notes");break;
    case "moveNote":{
      const n=data.notes.find(n=>n.id===s.note);
      if(!n)return true;
      menuFor(el,noteFolders().map(f=>["toNoteFolder:"+f.id,(folderForNote(n)===f.id?"✓　":"　　")+f.name,"",folderForNote(n)===f.id]));
      break;
    }
    case "toNoteFolder":moveToFolder(w,s.note,arg);break;
    default:return false;
  }
  return true;
}
document.addEventListener("contextmenu",e=>{
  const row=e.target.closest(".notes [data-do^='noteSection:']");
  const id=row?.dataset.do.split(":")[1];
  if(!data.noteFolders?.some(f=>f.id===id))return;
  e.preventDefault();e.stopImmediatePropagation();
  focusWin(getWin(row));
  menuAt(e.clientX,e.clientY,[["renameNoteFolder:"+id,"重新命名"],["removeNoteFolder:"+id,"移除文件夹…"]]);
});
document.addEventListener("dragstart",e=>{
  const note=e.target.closest(".notes .note");
  if(!note)return;
  e.dataTransfer.setData("application/x-practice-note",note.dataset.do.split(":")[1]);
  e.dataTransfer.effectAllowed="move";
});
function dropNote(e){
  const row=e.target.closest(".notes [data-do^='noteSection:']");
  if(!row||!e.dataTransfer.types.includes("application/x-practice-note"))return;
  const folder=row.dataset.do.split(":")[1];
  if(!noteFolders().some(f=>f.id===folder))return;
  e.preventDefault();e.dataTransfer.dropEffect="move";
  if(e.type==="drop")moveToFolder(getWin(row),e.dataTransfer.getData("application/x-practice-note"),folder);
  else row.classList.add("drop-target");
}
document.addEventListener("dragover",dropNote);
document.addEventListener("drop",dropNote);
