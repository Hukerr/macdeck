"use strict";

// Attachments are independent document snapshots. Media bytes stay in the local blob store.
function canAttach(file){
  return ["text","image","pdf","movie","zip"].includes(file?.kind);
}
function attachmentOwner(w){
  if(w?.app==="notes")return data.notes.find(note=>note.id===w.state.note);
  if(w?.app==="mail"){
    if(w.state.compose)return data.mailDrafts?.find(d=>d.id===w.state.draftId);
    return data.mail[w.state.mail];
  }
}
function attachmentFor(id){
  for(const owner of [...data.notes,...data.mail,...(data.mailDrafts||[])]){
    const found=owner.attachments?.find(item=>item.id===id);
    if(found)return found;
  }
}
function attachmentChips(owner,canRemove){
  const files=owner?.attachments||[];
  if(!files.length)return "";
  const rows=files.map(file=>`<div class="attached" draggable="true" data-attachment="${file.id}">
    <button type="button" data-do="seeAttachment:${file.id}" title="快速查看 ${esc(file.name)}">
      ${fileArt(file.id,file,39)}<span>${esc(file.name)}<small>${esc(file.kind==="pdf"?pdfCount(file)+" 页":fileSize(file))}</small></span>
    </button>
    <button type="button" data-do="attachmentMenu:${file.id}" data-removable="${canRemove}" title="附件操作" aria-label="附件操作">${icon("chevron-down",15)}</button>
  </div>`).join("");
  return `<div class="attachment-strip">${rows}</div>`;
}
function attachFiles(w,ids){
  if(!w||!wins.has(w.id)||w.app==="mail"&&!w.state.compose)return;
  const owner=w.app==="mail"?storeMailDraft(w):attachmentOwner(w);
  if(!owner||owner.deleted)return toast("请先选择一条可以编辑的备忘录。");
  const incoming=ids.filter(id=>!disconnectedFile(id)).map(id=>data.files[id]||attachmentFor(id)).filter(canAttach);
  if(!incoming.length)return toast("请选择文稿、照片、影片或 ZIP 归档。");
  return attachCopies(w,owner,incoming,ids);
}
function attachCopies(w,owner,incoming,ids=[]){
  const copies=incoming.map(file=>{
    const copy=structuredClone(file);
    delete copy.parent;delete copy.origin;delete copy.versions;
    copy.id=uid();
    return copy;
  });
  (owner.attachments??=[]).push(...copies);
  if(w.app==="notes")owner.time=Date.now();
  focusWin(w);
  refreshAttachments(w);
  save();
  if(w.app==="notes")drawWidgets();
  signal("attached",w.app,{owner,files:copies,ids});
  return copies;
}
function refreshAttachments(w){
  const field=$(".editor,.compose textarea",w.el),owner=attachmentOwner(w);
  if(!field||!owner)return;
  // Updating just the attachment strip preserves the editor's selection, undo stack and composition.
  $(".attachment-strip",w.el)?.remove();
  field.insertAdjacentHTML("afterend",attachmentChips(owner,true));
  if(w.app==="notes")refreshNoteLabel(w,owner);
  if(front===w&&!document.body.inert)field.focus({preventScroll:true});
  $(".attachment-strip",w.el)?.lastElementChild?.scrollIntoView({block:"nearest",inline:"nearest"});
}
function saveAttachment(source,folder="downloads",open=false){
  const file=attachmentFor(source);
  if(!file||!targetFolder(folder))return;
  const {id,name,kind,...fields}=structuredClone(file);
  const saved=addFile(folder,name,kind,{...fields,added:Date.now()});
  if(open)openItem(saved,null);
  else toast("已将「"+data.files[saved].name+"」存入「"+placeName(folder)+"」。");
  signal("savedAttachment",folder,{file,id:saved});
  return saved;
}
function previewAttachment(id){
  const file=attachmentFor(id);
  if(!file)return;
  endQuickLook();
  viewer={sequence:[id],group:[id],index:0,attachment:file,zoom:1,grid:false,full:false};
  paintLook();signal("attachmentPreview",file.kind);
}
function attachmentCommands(action,arg,w,el){
  switch(action){
    case "attachFile":
      if(w?.app==="mail"&&!w.state.compose)writeMail(w);
      if(w?.app==="notes"&&!attachmentOwner(w))newNote(w);
      openPicker(w,"attach");break;
    case "attachmentMenu":{
      const rows=[["seeAttachment:"+arg,"快速查看附件"],["openAttachment:"+arg,"打开附件副本"],["saveAttachment:"+arg,"存储到“下载”"]];
      if(el.dataset.removable==="true")rows.push(null,["removeAttachment:"+arg,"移除附件"]);
      menuFor(el,rows,"menu",true);break;
    }
    case "seeAttachment":previewAttachment(arg);break;
    case "saveAttachment":saveAttachment(arg);break;
    case "openAttachment":saveAttachment(arg,"downloads",true);break;
    case "removeAttachment":{
      const owner=attachmentOwner(w);
      if(!owner?.attachments||owner.deleted||w.app==="mail"&&!w.state.compose)break;
      owner.attachments=owner.attachments.filter(file=>file.id!==arg);
      refreshAttachments(w);save();pruneShots();signal("attachmentRemoved",w.app);break;
    }
    case "attachFromFinder":{
      const ids=chosen.slice();
      if(!ids.length)break;
      closeModal();
      const target=launch(arg);
      if(arg==="notes")newNote(target);
      else writeMail(target);
      attachFiles(target,ids);break;
    }
    default:return false;
  }
  return true;
}
let draggingAttachment=null;
document.addEventListener("dragstart",e=>{
  const chip=e.target.closest("[data-attachment]");
  const photo=e.target.closest(".photos .gallery [data-do^='image:']");
  if(!chip&&!photo)return;
  draggingAttachment=chip?.dataset.attachment||photo.dataset.do.split(":")[1];
  e.dataTransfer.effectAllowed="copy";
  e.dataTransfer.setData("application/x-practice-attachment",draggingAttachment);
});
document.addEventListener("dragend",()=>{draggingAttachment=null;clearDrop();});
function dropAttachment(e){
  if(modalType)return;
  const ids=draggingAttachment?[draggingAttachment]:dragged;
  if(!ids.length)return;
  const target=e.target.closest(".mail .compose,.notes .split>section");
  const place=draggingAttachment&&dropLocation(e.target);
  if(!target&&(!place||!targetFolder(place.dir)||!attachmentFor(draggingAttachment)))return;
  e.preventDefault();e.stopImmediatePropagation();clearDrop();cancelSpring();
  e.dataTransfer.dropEffect="copy";
  if(e.type==="dragover"){
    (target||place.el).classList.add("drop-target");return;
  }
  const source=draggingAttachment;
  draggingAttachment=null;dragged=[];
  if(target)attachFiles(getWin(target),ids);
  else saveAttachment(source,place.dir);
}
document.addEventListener("dragover",dropAttachment,true);
document.addEventListener("drop",dropAttachment,true);
document.addEventListener("dragleave",e=>{
  const target=e.target.closest(".drop-target");
  if(target?.matches(".mail .compose,.notes .split>section")&&!target.contains(e.relatedTarget))target.classList.remove("drop-target");
});

// Windows provides screenshot bytes on the paste event. Only the active document receives them.
document.addEventListener("paste",event=>{
  const field=event.target;
  if(training||modalType||field.readOnly||!field.matches(".notes .editor,.mail .compose textarea"))return;
  const images=Array.from(event.clipboardData?.files||[]).filter(file=>Object.values(imageTypes).includes(file.type));
  if(!images.length)return;
  event.preventDefault();event.stopImmediatePropagation();
  pasteScreenshots(getWin(field),images);
},true);
async function pasteScreenshots(w,images){
  if(transferJob)return toast("正在处理上一份文件。");
  const owner=w.app==="mail"?storeMailDraft(w):attachmentOwner(w);
  if(!owner||owner.deleted)return;
  const job=beginTransfer("粘贴图像"),blobs=new Map(),files=[];
  let copies,previousTime;
  try{
    for(const [i,image] of images.entries()){
      const ext=Object.keys(imageTypes).find(k=>imageTypes[k]===image.type);
      const name="剪贴板图像 "+new Date().toLocaleTimeString("zh-CN",{hour12:false}).replaceAll(":","-")+
        (images.length>1?" "+(i+1):"")+"."+ext;
      transferStep(job,i,images.length,name);
      const file=new File([image],name,{type:image.type});
      files.push(await importRecord({file},blobs));
    }
    await writeBlobs(blobs);
    if(job.owner!==data||job.canceled||!wins.has(w.id)||attachmentOwner(w)!==owner||owner.deleted||w.app==="mail"&&!w.state.compose){
      forgetBlobs(blobs);
      if(!job.canceled&&job.owner===data)toast("已离开原来的文稿，请在目标文稿里重新粘贴。");
      return;
    }
    job.committing=true;
    const inert=document.body.inert;
    const focused=document.activeElement;
    document.body.inert=true;
    try{
      previousTime=owner.time;
      for(const [id,blob] of blobs)attachBlob(id,blob);
      copies=attachCopies(w,owner,files);
      let pending=flush(),ok=await pending;
      while(pending!==writePending&&ok){pending=writePending;ok=await pending;}
      if(!ok)throw new Error("本地存储空间不足，粘贴已撤销。");
      for(const copy of copies)recordClip({text:copy.name,attachment:copy});
    }finally{
      document.body.inert=inert;
      if(!inert&&focused?.isConnected)focused.focus({preventScroll:true});
    }
  }catch(error){
    if(copies){
      owner.attachments=owner.attachments.filter(file=>!copies.includes(file));
      owner.time=previousTime;
      if(wins.has(w.id)&&attachmentOwner(w)===owner)refreshAttachments(w);
      save();
    }
    forgetBlobs(blobs);transferError(error);
  }finally{finishTransfer(job);}
}
