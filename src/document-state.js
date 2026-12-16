"use strict";

function beforeTextChange(w){
  const s=w.state,file=data.files[s.file];
  if(s.changeStart||!file)return;
  s.changeStart={text:file.text,rich:file.rich,date:file.date,editedOffice:file.editedOffice};
}
function hasDraftContent(state){
  return !!state.body||!!state.rich?.includes("data-doc-image");
}
function hasTextChanges(w){
  if(w?.app!=="text")return false;
  const s=w.state,base=s.changeStart;
  if(!s.file)return hasDraftContent(s);
  if(!base)return false;
  const file=data.files[s.file];
  return !!file&&(base.text!==file.text||(base.rich||"")!==(file.rich||""));
}
function updateDocumentBadge(w){
  const dirty=hasTextChanges(w);
  w.el.classList.toggle("has-document-changes",dirty&&(!w.state.file||data.prefs.askBeforeClosing));
  const close=$("[data-do=close]",w.el);
  if(close)close.title=dirty?"关闭窗口 · 有更改":"关闭窗口  ⌘W";
}
function requestDocumentClose(w,mode){
  if(!data.prefs.askBeforeClosing)return false;
  const next=mode==="one"?w:[...wins.values()].filter(win=>hasTextChanges(win)).sort((a,b)=>Number(b.el.style.zIndex)-Number(a.el.style.zIndex))[0];
  if(!hasTextChanges(next))return false;
  focusWin(next);board.hidden=true;
  const file=data.files[next.state.file];
  const title=file?.name||"未命名";
  overlay("close-document",`<section class="glass sheet" data-closing="${mode}" role="dialog" aria-label="保留更改">
    ${art("text",54)}<h3>要存储对「${esc(title)}」的更改吗？</h3>
    <p>${file?"复原会放弃自上次存储以来的修改。":"你可以给新文稿取一个名字，选择存储位置。"}</p>
    <footer>${button("closeAnswer:revert",file?"复原更改":"删除未命名文稿","",file?"复原更改":"删除","soft")}
      <span class="grow"></span>${button("dismiss","取消","","取消","soft")}
      ${button("closeAnswer:save","存储","","存储","primary")}</footer></section>`);
  $(".primary",shade).focus();
  signal("closeQuestion",mode,file?.name);
  return true;
}
function completeDocumentClose(w,mode){
  if(!w||!wins.has(w.id))return;
  if(mode==="quit")quitApp("text");
  else if(mode==="all")closeAppWindows();
  else closeWin(w);
}
function answerDocumentClose(choice,w){
  if(w?.app!=="text"||modalType!=="close-document")return;
  const mode=$("[data-closing]",shade).dataset.closing;
  closeModal();
  const s=w.state,file=data.files[s.file];
  if(choice==="save"&&!file){
    openPicker(w,"save",{afterClose:mode});return;
  }
  if(choice==="save")finishEditing(w);
  else if(file&&s.changeStart){
    Object.assign(file,s.changeStart);
    s.body=file.text;s.rich=file.rich;
  }else{
    s.body="";delete s.rich;
  }
  delete s.changeStart;
  draw(w);syncFiles();
  signal("closeDecision",choice,s.file);
  completeDocumentClose(w,mode);
}
function lockable(file){
  return !!file&&["text","pdf","image"].includes(file.kind);
}
function setFileLock(id,lock){
  const file=data.files[id];
  if(!lockable(file))return;
  if(lock&&file.kind==="text"){
    addVersion(file);
    for(const win of wins.values())if(win.state.file===id)delete win.state.changeStart;
  }
  file.locked=lock;
}
function synchronizeLock(w){
  if(w.app!=="text")return;
  const file=data.files[w.state.file],locked=!!file?.locked;
  const field=$(".editor",w.el);
  if(!field)return;
  if(field.readOnly!==locked){
    field.readOnly=locked;
    if(field.matches(".rich")){
      field.contentEditable=String(!locked);
      field.tabIndex=0;
    }
  }
  w.el.classList.toggle("locked-document",locked);
  updateRibbon(w);
  const indicator=$(".doc-lock",w.el);
  if(locked&&!indicator)$(".titlebar b",w.el)?.insertAdjacentHTML("afterend",button("unlockDoc","文稿已锁定","lock","已锁定","tool doc-lock"));
  else if(!locked)indicator?.remove();
  updateDocumentBadge(w);
}
function unlockedCopy(id){
  const f=data.files[id];
  if(!f||trashed(id))return;
  const {name,parent,kind,locked,origin,versions,...rest}=structuredClone(f);
  const copy=addFile(parent,name,kind,{...rest,locked:false});
  openItem(copy,null);
  signal("unlockedCopy",id,copy);
}
function lockedPrompt(id){
  const file=data.files[id];
  if(!file?.locked)return false;
  overlay("locked-document",`<section class="glass sheet" role="dialog" aria-label="文稿已锁定">
    ${icon("lock",38)}<h3>「${esc(file.name)}」已锁定</h3>
    <p>解锁后可编辑这份文稿。也可以创建一份副本来修改。</p>
    <footer>${button("dismiss","取消","","取消","soft")}
      ${button("unlockedCopy:"+id,"复制","","复制","soft")}
      ${button("unlockDoc:"+id,"解锁","","解锁","primary")}</footer></section>`);
  $(".primary",shade).focus();signal("lockedPrompt",id);return true;
}
function documentStateCommand(action,arg,w){
  switch(action){
    case "closeAnswer":answerDocumentClose(arg,w);break;
    case "unlockDoc":{
      const id=arg||w?.state.file;
      if(!data.files[id]?.locked)break;
      checkpoint();setFileLock(id,false);
      closeModal();syncFiles();restoreTyping(w);signal("unlockedDoc",id);break;
    }
    case "unlockedCopy":closeModal();unlockedCopy(arg);break;
    default:return false;
  }
  return true;
}
function lockedInput(e){
  if(modalType||front?.app!=="text")return false;
  const file=data.files[front.state.file];
  if(!file?.locked||!e.target.closest(".text .editor"))return false;
  const writing=(e.ctrlKey||e.metaKey)?["x","v","z","b","u","i"].includes(e.key.toLowerCase()):
    e.key.length===1||["Backspace","Delete","Enter"].includes(e.key);
  if(!writing)return false;
  e.preventDefault();e.stopImmediatePropagation();
  return lockedPrompt(front.state.file);
}
window.addEventListener("keydown",lockedInput,true);
function warnLockedTrash(ids,operation){
  const locked=entries().filter(([key,file])=>file.locked&&parents(key).some(id=>ids.includes(id)));
  if(!locked.length)return false;
  const label=locked.length===1?"「"+locked[0][1].name+"」已锁定":"有 "+locked.length+" 个已锁定的项目";
  dialog(label+"，仍要移到废纸篓吗？","将来清倒废纸篓时，这些项目也会被删除。","移到废纸篓",operation,null,"finder");
  signal("lockedTrash",locked.length);return true;
}
