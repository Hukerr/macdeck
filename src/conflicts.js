"use strict";

// Make decisions before applying a batch, so stopping a transfer never leaves half a folder.
function sameNamedItem(dir,name){
  const normalized=name.normalize("NFC").toLowerCase();
  return childrenOf(dir).find(([,f])=>f.name.normalize("NFC").toLowerCase()===normalized)?.[0];
}
function matchingCopies(a,b){
  if(a.kind!==b.kind)return false;
  if(a.kind==="text")return a.text===b.text&&a.rich===b.rich;
  if(a.kind==="image")return a.shot===b.shot&&a.src===b.src&&a.turn===b.turn&&a.edit?.url===b.edit?.url;
  if(a.kind==="pdf")return a.shot===b.shot&&JSON.stringify(a.pdfOrder)===JSON.stringify(b.pdfOrder);
  if(a.kind==="alias")return a.target===b.target;
  return !!a.shot&&a.shot===b.shot;
}
function mergeCandidates(id,dest,missing=[]){
  for(const [key,child] of childrenOf(id)){
    const existing=sameNamedItem(dest,child.name);
    if(!existing)missing.push([key,dest]);
    else if(child.kind==="folder"&&data.files[existing].kind==="folder"){
      if(!mergeCandidates(key,existing,missing))return null;
    }else if(!matchingCopies(child,data.files[existing]))return null;
  }
  return missing;
}
function transferWarning(plan,conflict){
  const {id,dest,merge}=conflict;
  const file=data.files[id],existing=data.files[dest];
  const row=(label,key,f)=>`<div>${fileArt(key,f,44)}<span>${label}<b>${esc(f.name)}</b><small>${esc([fileType(f),f.kind==="folder"?childrenOf(key).length+" 项":fileSize(f),f.date?new Date(f.date).toLocaleString("zh-CN",{dateStyle:"short",timeStyle:"short"}):""].filter(Boolean).join(" · "))}</small></span></div>`;
  const folder=file.kind==="folder"&&existing.kind==="folder";
  const multiple=plan.pending.length>1;
  const replaceMessage=folder?"替换会移除目标文件夹中原有的内容。":"替换会使用传入的版本。";
  const message=merge?"合并会保留原有内容，并加入另外 "+merge.length+" 项。":replaceMessage;
  const choice=(key,label)=>`<button type="button" class="soft" data-answer="${key}">${label}</button>`;
  overlay("transfer-conflict",`<section class="sheet glass" role="alertdialog" aria-label="文件重名">
    <header>${art("finder",40)}<b>“${esc(placeName(plan.dir))}”中已有同名项目</b></header>
    <article>${row(plan.copy?"正在拷贝":"正在移动",id,file)}${row("已有项目",dest,existing)}</article>
    <p>${message}</p>
    ${multiple?' <label><input type="checkbox">对其他同类冲突执行相同操作</label>':""}
    <footer>${choice("stop","停止")}${multiple?choice("skip","跳过"):""}
      ${folder?merge?choice("merge","合并"):"":choice("both","保留两者")}
      ${choice("replace","替换")}</footer>
  </section>`);
  const form=$("section",shade);
  form.conflictPlan=plan;
  form.onclick=e=>{
    const action=e.target.closest("[data-answer]")?.dataset.answer;
    if(!action)return;
    const all=$("input",form)?.checked;
    closeModal();
    if(action==="stop")return;
    const rest=[];
    for(const next of plan.pending){
      if(next===conflict||all&&next.type===conflict.type)next.answer=action;
      else rest.push(next);
    }
    plan.pending=rest;
    continueTransfer(plan);
  };
  $("[data-answer=stop]",form).focus();
  signal("fileConflict",conflict.type);
}
function prepareTransfer(roots,dir,copy,win,drop){
  const operations=[];
  for(const id of roots){
    const file=data.files[id];
    if(file.parent===dir&&!copy)continue;
    const dest=dir!=="trash"&&file.parent!==dir?sameNamedItem(dir,file.name):null;
    const action={id,dest};
    if(dest){
      const folder=file.kind==="folder"&&data.files[dest].kind==="folder";
      const missing=folder&&copy?mergeCandidates(id,dest):null;
      action.merge=missing?.length?missing:null;
      action.type=action.merge?"merge":folder?"folder":"file";
      if(roots.some(root=>parents(root).includes(dest))){
        toast("目标文件夹包含正在处理的项目，请选择其他位置。");return;
      }
    }
    operations.push(action);
  }
  if(!operations.length)return;
  const pending=operations.filter(op=>op.dest);
  continueTransfer({operations,pending,dir,copy,win,drop,files:data.files});
}
function continueTransfer(plan){
  const {files,dir,copy,win,operations,drop,pending}=plan;
  if(files!==data.files||dir!=="trash"&&!targetFolder(dir)||operations.some(op=>!files[op.id]||op.dest&&sameNamedItem(dir,files[op.id].name)!==op.dest)){
    return toast("文件位置已变化，请重新选择项目。");
  }
  if(pending.length)return transferWarning(plan,pending[0]);
  const applied=operations.filter(op=>op.answer!=="skip");
  if(!applied.length)return;
  const replaced=new Set(applied.filter(op=>op.answer==="replace").map(op=>op.dest));
  if(replaced.size){
    for(const [key] of entries())if(parents(key).some(id=>replaced.has(id)))replaced.add(key);
    if([...replaced].some(id=>files[id]?.locked))return toast("目标包含已锁定的文稿。请解锁或选择保留两者。");
    const busy=[...wins.values()].find(w=>replaced.has(w.state.file));
    if(busy)return toast("请先关闭已打开的「"+files[busy.state.file].name+"」再替换。");
  }
  checkpoint();
  for(const key of replaced)delete data.files[key];
  const moved=[];
  for(const {id,answer,dest,merge} of applied){
    const file=files[id];
    if(answer==="merge"){
      for(const [child,parent] of merge)cloneFile(child,parent);
      files[dest].date=Date.now();
      moved.push(dest);
    }else if(copy)moved.push(cloneFile(id,dir));
    else{
      if(dir==="trash"&&!trashed(id))file.origin=file.parent;
      if(dir!=="trash")delete file.origin;
      file.name=uniqueName(file.name,dir,id);
      if(file.parent==="desktop")delete data.positions[id];
      file.parent=dir;file.added=Date.now();
      moved.push(id);
    }
  }
  if(currentDir(win)===dir){
    focusWin(win);
    selectFiles(win,moved);
  }
  syncFiles();
  if(drop&&dir==="desktop")positionFiles(moved,drop);
  const roots=applied.map(op=>op.id);
  const context={roots,moved};
  signal(dir==="trash"?"trash":copy?"paste":"movefile",dir==="trash"?roots[0]:dir,context);
  for(const op of applied)if(op.answer)signal("resolvedFile",op.answer,context);
}
function suspendedTransfer(){
  const plan=$(".transfer-conflict section",shade)?.conflictPlan;
  if(!plan)return;
  const {dir,copy,win,drop,operations}=plan;
  return {dir,copy,win:win?.id,drop,operations};
}
function resumeTransfer(saved,windows){
  const pending=saved.operations.filter(op=>op.dest&&!op.answer);
  continueTransfer({...saved,win:windows.get(saved.win)||null,files:data.files,pending});
}
