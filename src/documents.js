"use strict";
let picker=null;
function rememberFile(id){
  if(data.files[id])data.files[id].opened=Date.now();
  refreshAfterEditing();
  data.recentFiles=[id,...(data.recentFiles||[]).filter(key=>key!==id&&data.files[key])].slice(0,12);
  save();
}
function canOpenDrop(target,ids){
  const app=target.closest("#dock button")?.dataset.do.split(":")[1];
  const type={text:"text",preview:"image"}[app];
  return type&&ids.length&&ids.every(id=>(data.files[id]?.kind===type||app==="preview"&&data.files[id]?.kind==="pdf")&&!trashed(id));
}
function textView(w){
  const s=w.state,f=data.files[s.file];
  s.body??=f?.text||"";
  const controls=button("formatMenu","设置文本格式","","Aa","tool type-menu")+button("wtOpen:text","写作工具","audio-lines")+button("openDoc","打开文稿  ⌘O","folder-open")+button("findText","查找  ⌘F","search")+
    button("save","存储  ⌘S","save","存储")+button("saveas","存储为","save-all");
  const find=s.finding?`<div class="find-row">
    <input placeholder="查找" aria-label="查找" value="${esc(s.search||"")}">
    <input placeholder="替换为" aria-label="替换为" value="${esc(s.replace||"")}">
    ${button("findPrevious","上一个","chevron-left")}${button("findNext","下一个","chevron-right")}
    ${button("replaceOne","替换","","替换","soft")}${button("replaceEvery","全部替换","","全部替换","soft")}
    ${button("endFind","完成","x")}</div>`:"";
  return titlebar(f?.name||"未命名",controls)+typeRibbon(w,f||s)+find+
    `<textarea class="editor" data-input="text" spellcheck="false" aria-label="文本编辑">${esc(s.body)}</textarea>
    <footer class="status"><span>${noteOrText(w).rich?"富文本":"纯文本　UTF-8"}</span><span class="grow"></span><small>${[...s.body].length} 个字符</small></footer>`;
}
function updateTextCount(w){
  updateDocumentBadge(w);
  if(w.state.file){
    if(data.files[w.state.file]?.originalContent)data.files[w.state.file].editedOffice=true;
    refreshAfterEditing();
  }
  $(".status span",w.el).textContent=noteOrText(w).rich?"富文本":"纯文本　UTF-8";
  $(".status small",w.el).textContent=[...w.state.body].length+" 个字符";
}
function addVersion(f){
  f.versions??=[];
  if(f.versions[0]?.text===f.text&&f.versions[0]?.rich===f.rich)return;
  f.versions.unshift({text:f.text,rich:f.rich,date:Date.now()});
  f.versions=f.versions.slice(0,12);
  if(f.versions.reduce((total,v)=>total+v.text.length,0)>500000)f.versions=f.versions.slice(0,2);
}
function finishEditing(w){
  const f=data.files[w.state.file];
  if(!f||f.kind!=="text"||f.locked)return;
  f.text=w.state.body;
  delete w.state.changeStart;updateDocumentBadge(w);
  addVersion(f);save();
}
function saveText(w,copy=false){
  const f=data.files[w.state.file];
  if(f&&!copy){
    if(lockedPrompt(w.state.file))return;
    finishEditing(w);syncFiles();
    toast("已存储到「"+placeName(f.parent)+"」");
    signal("save",f.parent);return;
  }
  openPicker(w,"save");
}
function pickerNotice(message){
  const content=picker?.mode==="save"?noteOrText(picker.w):null;
  if(!message&&content?.rich){
    if(textTypes.includes(picker.format))message="纯文本只保留文字，图片、链接和排版会丢失。";
    if(picker.format==="rtf"&&content.rich.includes("data-doc-image"))message="选 Word 文稿可以保留插图。RTF 副本只保存文字、样式和表格。";
  }
  $(".picker-warning",shade).textContent=message;
}
function commitPicker(){
  const state=picker;
  if(!state)return;
  const {dir,w,mode,file}=state;
  if(!targetFolder(dir))return pickerNotice("存储位置已不可用，请选择其他文件夹。");
  if(state.creating){
    const name=$(".folder-input",shade)?.value.trim();
    if(name==null)return cancelPickerFolder();
    if(!validFilename(name)||uniqueName(name,dir)!==name)return pickerNotice("请输入有效且不重复的文件夹名称。");
    chooseFolder(addFile(dir,name,"folder"));
    return;
  }
  if(data.files[file]?.kind==="folder")return chooseFolder(file);
  if(mode==="attach"||mode==="open"){
    const selected=state.selected.filter(key=>data.files[key]&&!trashed(key)&&!disconnectedFile(key)&&pickerPermits(data.files[key]));
    if(!selected.length||selected.length!==state.selected.length)return pickerNotice("请重新选择可用文件。");
    const feedback=documentPanelFeedback(state);
    if(feedback)return pickerNotice(feedback);
    closeModal();
    if(mode==="attach")attachFiles(w,selected);
    else{
      for(const key of selected)openItem(key,null);
      signal("pickerOpen",selected.at(-1),selected);
    }
    return;
  }
  const raw=state.filename.trim();
  if(!validFilename(raw))return pickerNotice("文件名不能为空，也不能包含 / 或 :");
  const source=data.files[w.state.file];
  const current=fileExtension(source?.name||"");
  const allowed=[...textTypes,...officeTypes];
  const fallback=allowed.includes(state.format)?state.format:allowed.includes(current)?current:"txt";
  const name=allowed.includes(fileExtension(raw))?raw:raw+"."+fallback;
  const extension=fileExtension(name);
  const feedback=documentPanelFeedback(state,name);
  if(feedback)return pickerNotice(feedback);
  const existing=childrenOf(dir).find(([,f])=>f.name.toLowerCase()===name.toLowerCase());
  if(existing?.[1]&&existing[1].kind!=="text")return pickerNotice("已有其他类型的同名项目，请换一个文件名。");
  const conflict=existing?.[0];
  if(conflict&&conflict!==w.state.file&&[...wins.values()].some(win=>win!==w&&win.state.file===conflict)){
    return pickerNotice("同名文稿正在另一个窗口中编辑。请先关闭它，或换一个名称。");
  }
  if(conflict&&conflict!==w.state.file&&state.replaceId!==conflict){
    state.replaceId=conflict;
    pickerNotice("「"+name+"」已存在。再次点击替换会保留原文稿的版本。");
    $(".primary",shade).textContent="替换";
    return;
  }
  const tags=[...state.tags];
  const rich=officeTypes.includes(extension)?noteOrText(w).rich:undefined;
  const formatData=source?.originalFormat===extension?{shot:source.shot,originalContent:source.originalContent,originalFormat:source.originalFormat,bytes:source.bytes,editedOffice:source.editedOffice}:{};
  if(conflict){
    const f=data.files[conflict];
    if(f.locked)return pickerNotice("这份文稿已锁定，请换一个名称或先解锁。");
    addVersion(f);
    if(source!==f){
      delete f.shot;delete f.originalFormat;delete f.originalContent;delete f.bytes;
      Object.assign(f,formatData);
    }
    f.extension=extension;
    f.text=w.state.body;f.rich=rich;f.date=Date.now();f.tags=tags;
    addVersion(f);
    w.state.file=conflict;
  }else{
    w.state.file=addFile(dir,name,"text",{
      text:w.state.body,rich,tags,extension,...formatData,
      lineEnding:source?.lineEnding,bom:source?.bom
    });
    addVersion(data.files[w.state.file]);
  }
  w.state.rich=rich;
  delete w.state.changeStart;
  closeModal();syncFiles();draw(w);restoreTyping(w);rememberFile(w.state.file);
  signal("save",dir,w.state.file);toast("已存储到「"+placeName(dir)+"」");
  if(state.afterClose)completeDocumentClose(w,state.afterClose);
}
function compareVersion(w,index){
  const f=data.files[w.state.file];
  const versions=f?.versions||[];
  if(!versions.length)return toast("这份文稿还没有存储过旧版本。");
  const current=versions[index];
  const labels=versions.map((v,i)=>`<option value="${i}" ${i===index?"selected":""}>第 ${versions.length-i} 版　${new Date(v.date).toLocaleString("zh-CN")}</option>`).join("");
  overlay("version",`<article class="glass"><header>${icon("history",20)}<b>${esc(f.name)}</b><span class="grow"></span><select aria-label="选择版本">${labels}</select></header>
    <div><section><b>当前文稿</b><pre>${formattedText(w.state.body,f.rich)}</pre></section><section><b>以前存储的版本</b><pre>${formattedText(current.text,current.rich)}</pre></section></div>
    <footer>${button("dismiss","完成","","完成","soft")}<span class="grow"></span>${button("recoverDocCopy:"+index,"恢复副本","","恢复副本","soft")}${button("recoverDoc:"+index,"恢复","","恢复","primary")}</footer></article>`);
  $("select",shade).onchange=e=>{
    const index=Number(e.target.value);compareVersion(w,index);signal("versionSelected",index);
  };
  signal("versions");
}
function findText(w,action){
  const box=$(".editor",w.el),[field,replace]=$$(".find-row input",w.el);
  const query=field.value;
  if(!query)return field.focus();
  w.state.search=query;w.state.replace=replace.value;
  if(box.readOnly&&["replaceOne","replaceEvery"].includes(action))return lockedPrompt(w.state.file);
  if(box.matches(".rich")){
    const content=box.textContent;
    if(action==="replaceOne"||action==="replaceEvery")rememberNote(box,"replace");
    if(w.state.lastFind!==query)delete w.state.findIndex;
    w.state.lastFind=query;
    const previous=w.state.findIndex,reverse=action==="findPrevious";
    const from=reverse?content.lastIndexOf(query,previous?previous-1:content.length):
      content.indexOf(query,previous==null?0:previous+query.length);
    let index=from;
    if(index<0)index=reverse?content.lastIndexOf(query):content.indexOf(query);
    if(action==="replaceOne"&&previous!=null&&content.slice(previous,previous+query.length)===query)index=previous;
    if(index<0)return toast("没有找到「"+query+"」。");
    box.focus();
    if(action==="replaceEvery"){
      const matches=[];
      for(let i=content.indexOf(query);i!==-1;i=content.indexOf(query,i+query.length))matches.push(i);
      for(const i of matches.reverse()){richRange(box,i,i+query.length);document.execCommand("insertText",false,replace.value);}
      delete w.state.findIndex;signal("replaceText");return;
    }
    w.state.findIndex=index;
    richRange(box,index,index+query.length);
    if(action==="replaceOne"){
      document.execCommand("insertText",false,replace.value);
      delete w.state.findIndex;signal("replaceText");
    }
    return;
  }
  const start=box.selectionStart,end=box.selectionEnd;
  if(action==="replaceEvery"){
    const changed=box.value.replaceAll(query,()=>replace.value);
    if(box.value===changed)return toast("没有需要替换的文字。");
    box.focus();box.select();document.execCommand("insertText",false,changed);signal("replaceText");return;
  }
  if(action==="replaceOne"&&box.value.slice(start,end)===query){
    box.focus();document.execCommand("insertText",false,replace.value);
  }
  const pos=action==="findPrevious"?box.value.lastIndexOf(query,start?start-1:box.value.length):box.value.indexOf(query,box.selectionEnd);
  const found=pos<0?box.value.indexOf(query):pos;
  if(found<0)return toast("没有找到「"+query+"」。");
  box.focus();box.setSelectionRange(found,found+query.length);
  box.scrollTop=Math.max(0,(box.value.slice(0,found).split("\n").length-3)*25);
}
function recentDocumentRows(){
  const kinds=active==="preview"?["image","pdf"]:["text"];
  const list=(data.recentFiles||[]).filter(id=>kinds.includes(data.files[id]?.kind)&&!trashed(id)&&!disconnectedFile(id));
  return list.length?recentFileRows(list):[["","最近没有打开的文稿","",true]];
}
function documentAction(action,arg,w){
  switch(action){
    case "docDetails":editDocumentInfo(w);break;
    case "docLocation":go(w?.app==="finder"?w:null,arg);break;
    case "openDoc":openPicker(w,"open");break;
    case "recentDoc":menuAt(112,34,recentDocumentRows());break;
    case "copyDoc":launch("text",{another:true,body:w.state.body,rich:noteOrText(w).rich});break;
    case "revertDoc":compareVersion(w,0);break;
    case "recoverDoc":case "recoverDocCopy":{
      const f=data.files[w.state.file],{text,rich}=f.versions[arg];
      if(action==="recoverDoc"&&lockedPrompt(w.state.file))return true;
      closeModal();
      if(action==="recoverDocCopy"){launch("text",{another:true,body:text,rich});signal("versionCopy",arg);}
      else{
        delete w.state.changeStart;addVersion(f);f.text=w.state.body=text;f.rich=w.state.rich=rich;f.date=Date.now();addVersion(f);
        draw(w);syncFiles();signal("revertDoc");
      }
      break;
    }
    case "findText":
      w.state.finding=true;draw(w);$(".find-row input",w.el).select();break;
    case "findNext":case "findPrevious":case "replaceOne":case "replaceEvery":findText(w,action);break;
    case "endFind":w.state.finding=false;draw(w);$(".editor",w.el).focus();break;
    default:return false;
  }
  return true;
}

function prepareDocumentTitle(w){
  if(!["text","preview"].includes(w.app)||w.state.edit)return;
  const file=data.files[w.state.file],label=$(".titlebar b",w.el);
  if(!file||!label)return;
  label.title="按住 Ctrl 点按，显示所在位置";
  label.insertAdjacentHTML("afterend",button("docDetails","更改名称、标签和位置","chevron-down","","doc-details"));
}
function showDocumentPath(w,label){
  const dir=w.app==="finder"?currentDir(w):data.files[w.state.file]?.parent;
  if(!dir)return false;
  const locations=parents(dir).reverse();
  if(!["home","drive","apps","utilities","trash","recent","airdrop"].includes(locations.at(-1)))locations.push("home");
  if(dir==="utilities")locations.push("apps");
  if(dir!=="drive")locations.push("drive");
  const rows=locations.map(key=>["docLocation:"+key,placeName(key)]);
  if(w.app!=="finder")rows.unshift(["reveal:"+w.state.file,data.files[w.state.file].name],null);
  menuFor(label,rows);return true;
}
function destinationOptions(dir){
  const dirs=[...new Set([...panelFolders(),...(targetFolder(dir)?[dir]:[]),...entries().filter(([id,f])=>f.kind==="folder"&&!trashed(id)).map(([id])=>id)])];
  const choices=dirs.map(id=>[id,parents(id).map(placeName).join(" › ")]);
  return optionsMarkup(choices,dir);
}
function editDocumentInfo(w){
  const id=w?.state.file,f=data.files[id];
  if(!f||trashed(id)||w.state.edit)return toast("请打开一份可以编辑的文稿。");
  const labels=finderTags().map(({name,id})=>`<button type="button" class="${tagClass(id)}" aria-label="${esc(name)}" title="${esc(name)}" aria-pressed="${!!f.tags?.includes(id)}" value="${id}">${icon("check",12)}</button>`).join("");
  overlay("doc-properties",`<form class="glass transfer-sheet" role="dialog" aria-label="文稿信息">
    <label>名称<input name="filename" required maxlength="255" value="${esc(f.name)}"></label>
    <div class="doc-labels">标签<div>${labels}</div></div>
    <label>位置<select name="where">${destinationOptions(f.parent)}</select></label>
    <label class="lock-choice">${icon("lock",15)} 已锁定<input name="locked" type="checkbox" ${f.locked?"checked":""}></label>
    <small role="status"></small>
    <footer><button type="button" class="soft" data-do="dismiss">取消</button><button class="primary" type="submit">完成</button></footer>
  </form>`);
  const form=$("form",shade),field=form.elements.filename;
  form.oninput=()=>{$("[role=status]",form).textContent="";};
  const r=$(".titlebar b",w.el).getBoundingClientRect();
  const panel=form.getBoundingClientRect();
  const area=maxRect(w);
  form.style.left=clamp((r.width?r.x+r.width/2:w.el.offsetLeft+w.el.clientWidth/2)-panel.width/2,8,Math.min(innerWidth-8,area.x+area.width)-panel.width)+"px";
  form.style.top=clamp(r.bottom||w.el.offsetTop+52,26,innerHeight-panel.height-9)+"px";
  for(const tag of $$(".tag-dot",form)){
    tag.onclick=()=>tag.setAttribute("aria-pressed",tag.getAttribute("aria-pressed")!=="true");
  }
  field.focus();
  const dot=f.name.lastIndexOf(".");
  field.setSelectionRange(0,dot>0?dot:f.name.length);
  signal("documentDetails",id);
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const name=field.value.trim().normalize("NFC"),dir=form.elements.where.value;
    const tags=$$(".tag-dot[aria-pressed=true]",form).map(el=>Number(el.value));
    const error=$("[role=status]",form);
    if(!validFilename(name)){error.textContent="请换一个有效的文件名。";return;}
    if(!targetFolder(dir)||data.files[id]!==f){error.textContent="文件位置发生变化，请重新打开。";return;}
    if(uniqueName(name,dir,id)!==name){error.textContent="这里已有同名项目，请换一个名称。";return;}
    const lock=form.elements.locked.checked;
    if(documentTask()==="documentLock:on"&&!lock){error.textContent="先勾选「已锁定」，保护这份原件。";return;}
    if(f.name!==name||dir!==f.parent||tags.join()!==(f.tags||[]).join()||lock!==!!f.locked){
      checkpoint();
      if(dir!==f.parent)delete data.positions[id];
      if(lock!==!!f.locked)setFileLock(id,lock);
      Object.assign(f,{name,parent:dir,tags,date:Date.now()});
      syncFiles();
    }
    closeModal();restoreTyping(w);signal("documentLock",lock?"on":"off",id);
  };
}
