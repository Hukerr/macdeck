"use strict";

// The built-in seven IDs are shared with old notes, file snapshots, lessons and saved searches.
function finderTag(id){
  if(id==null||id<0)return null;
  const tag=data.tagCatalog?.[id];
  if(tag?.removed)return null;
  if(tag)return tag;
  if(tagNames[id])return {id,name:tagNames[id],color:id,visible:true};
  return null;
}
function finderTags(){
  const ids=new Set([...tagNames.keys(),...Object.keys(data.tagCatalog||{}).map(Number)]);
  return [...ids].map(finderTag).filter(Boolean);
}
function tagName(id){return finderTag(id)?.name||"";}
function tagClass(id){return "tag-dot tag-"+(finderTag(id)?.color??6);}
function fileTagIds(file){return (file.tags||[]).filter(id=>!!finderTag(id));}
function tagSpot(id){
  const tag=finderTag(id);
  return tag?`<i class="${tagClass(id)}" title="${esc(tag.name)}"></i>`:"";
}
function saveTagRecord(id,name,color){
  const tags=data.tagCatalog??={};
  if(id==null)id=Math.max(tagNames.length-1,...Object.keys(tags).map(Number))+1;
  const entry={id,name,color,visible:finderTag(id)?.visible!==false};
  tags[id]=entry;
  return entry;
}
function applyFileTags(ids,index,mode="toggle"){
  const files=ids.map(id=>data.files[id]).filter(Boolean);
  if(!files.length||index!==null&&!finderTag(index))return;
  const have=files.every(file=>file.tags?.includes(index));
  if(mode==="add"&&have)return;
  checkpoint();
  for(const file of files){
    const tags=new Set(fileTagIds(file));
    if(index===null)tags.clear();
    else if(have)tags.delete(index);
    else tags.add(index);
    file.tags=[...tags];
  }
  syncFiles();signal("label",index===null?"clear":String(index),ids);
  if(index!=null)signal("tagApplied",have?"removed":"added",{index,ids});
}
function changeTags(ids,initial=""){
  const valid=ids.filter(id=>data.files[id]);
  if(!valid.length)return toast("先选中要添加标签的文件或文件夹。");
  const common=id=>valid.every(key=>data.files[key].tags?.includes(id));
  const row=finderTags().filter(tag=>tag.id<7).map(tag=>
    button("label:"+tag.id,tag.name,"",common(tag.id)?icon("check",15):"",tagClass(tag.id))).join("");
  const options=finderTags().map(tag=>
    `<button class="side" data-do="label:${tag.id}" data-tag-name="${esc(tag.name)}">${tagSpot(tag.id)}<span>${esc(tag.name)}</span>
      ${common(tag.id)?icon("check",14):valid.some(id=>data.files[id].tags?.includes(tag.id))?icon("minus",14):""}</button>`).join("");
  const tints=valid.every(id=>data.files[id].kind==="folder")?`<small>文件夹颜色</small><div>${[0,1,2,3,4,5].map(i=>
    button("tint:"+i,["蓝色","紫色","粉色","橙色","绿色","灰色"][i],"",`<span class="shade-${i}">${art("folder",32)}</span>`,"")).join("")}</div>`:"";
  const anchor=$(".selected.item",fileRoot(selectionWin))?.getBoundingClientRect()||{left:innerWidth/2,top:innerHeight/2};
  menuAt(anchor.left+35,anchor.top+39,`<small>标签</small><div class="tag-swatches">${row}</div>
    <input class="tag-name-field" aria-label="标签名称" maxlength="48" placeholder="查找或创建标签" value="${esc(initial)}">
    <section class="tag-choices">${options}</section>
    <button class="side create-tag" hidden>${icon("plus",15)}<span></span></button>
    ${tints}${button("label:clear","清除标签","","清除标签","side")}${button("manageTags","管理标签…","","管理标签…","side")}`,"tags");
  const field=$(".tag-name-field",pop),create=$(".create-tag",pop);
  function update(){
    const text=normalizedTerm(field.value.trim());
    const choices=$$("[data-tag-name]",pop);
    for(const btn of choices)btn.hidden=!normalizedTerm(btn.dataset.tagName).includes(text);
    create.hidden=!text||choices.some(btn=>normalizedTerm(btn.dataset.tagName)===text);
    $("span",create).textContent="创建「"+field.value.trim()+"」";
  }
  function commit(){
    const name=field.value.trim().normalize("NFC");
    if(!name)return;
    const tag=finderTags().find(tag=>normalizedTerm(tag.name)===normalizedTerm(name))||saveTagRecord(null,name,6);
    closePop();applyFileTags(valid,tag.id,"add");save();
  }
  create.onclick=commit;
  field.addEventListener("input",update);
  field.addEventListener("keydown",event=>{
    if(event.key==="Enter"&&!event.isComposing){
      event.preventDefault();event.stopPropagation();commit();
    }
  });
  update();field.focus();signal("tagsPanel",valid[0]);
}
function tagEditor(id,fromPrefs=false){
  const existing=finderTag(id);
  const colors=tagNames.map((label,index)=>`<button type="button" title="${label}" aria-label="${label}" data-color="${index}"
    aria-pressed="${(existing?.color??0)===index}" class="tag-dot tag-${index}">${icon("check",14)}</button>`).join("");
  overlay("tag-editor",`<form class="glass sheet"><h3>${existing?"编辑标签":"新建标签"}</h3>
    <input aria-label="标签名称" maxlength="48" required value="${esc(existing?.name||"")}">
    <div class="tag-colors">${colors}</div><small role="alert"></small>
    <footer><button type="button">取消</button><button type="submit" class="primary">完成</button></footer></form>`);
  const form=$("form",shade),field=$("input",form);
  const finish=()=>fromPrefs?finderPreferences("tags"):closeModal();
  $("footer button",form).onclick=finish;
  for(const btn of $$("[data-color]",form))btn.onclick=()=>{
    $("[aria-pressed=true]",form).setAttribute("aria-pressed","false");
    btn.setAttribute("aria-pressed","true");
    field.focus();
  };
  form.addEventListener("submit",event=>{
    event.preventDefault();event.stopPropagation();
    const name=field.value.trim().normalize("NFC");
    if(!name||finderTags().some(t=>t.id!==id&&normalizedTerm(t.name)===normalizedTerm(name))){
      $("[role=alert]",form).textContent="请使用尚未占用的标签名称。";return;
    }
    const color=Number($("[aria-pressed=true]",form).dataset.color);
    const entry=saveTagRecord(id,name,color);
    syncFiles();finish();signal("editedTag",entry.id,entry);
  });
  field.select();signal("tagEditor",id);
}
function tagsPreferences(){
  const rows=finderTags().map(tag=>`<li>
    <button class="side" data-do="editFinderTag:${tag.id}" title="编辑标签">${tagSpot(tag.id)}<span>${esc(tag.name)}</span></button>
    <input type="checkbox" aria-label="在边栏显示${esc(tag.name)}" data-sidebar-tag="${tag.id}" ${tag.visible?"checked":""}>
    ${tag.id>=7?button("removeFinderTag:"+tag.id,"移除标签","circle-minus"):"<i></i>"}</li>`).join("");
  return `<p>点按名称更改颜色或名称。勾选要在边栏中显示的标签。</p>
    <ul class="tag-settings-list">${rows}</ul>${button("newFinderTag","新建标签","plus","新建标签","soft")}`;
}
const sidebarPlaces=["recent","airdrop","apps","desktop","documents","downloads","pictures","movies","musicFiles","publicFiles","home","cloud","drive","network","trash"];
function sidebarShown(id){
  if(["movies","musicFiles","publicFiles"].includes(id))return !!data.extraPlaces?.includes(id);
  return !data.hiddenPlaces?.includes(id);
}
function sidebarPreferences(){
  const options=sidebarPlaces.map(id=>`<label><input type="checkbox" data-sidebar-location="${id}" ${sidebarShown(id)?"checked":""}>
    ${icon(places[id][1],16)}${esc(placeName(id))}</label>`);
  return `<p>在边栏中显示这些项目</p><div class="sidebar-prefs">${options.join("")}</div>`;
}
function changeTagVisibility(id,visible){
  const tag=finderTag(id);
  if(!tag)return;
  (data.tagCatalog??={})[id]={...tag,visible};
  syncFiles();signal("tagVisible",String(visible),id);
}
function changeLocationVisibility(id,visible){
  const hidden=new Set(data.hiddenPlaces);
  if(visible)hidden.delete(id);else hidden.add(id);
  if(["movies","musicFiles","publicFiles"].includes(id)){
    const extra=new Set(data.extraPlaces);
    if(visible)extra.add(id);else extra.delete(id);
    data.extraPlaces=[...extra];
  }
  data.hiddenPlaces=[...hidden];syncFiles();signal("showLocation",visible?"show":"hide",id);
}
document.addEventListener("change",event=>{
  const field=event.target;
  if(field.matches("[data-sidebar-tag]"))changeTagVisibility(Number(field.dataset.sidebarTag),field.checked);
  if(field.matches("[data-sidebar-location]"))changeLocationVisibility(field.dataset.sidebarLocation,field.checked);
});
document.addEventListener("contextmenu",event=>{
  const row=event.target.closest(".finder .locations [data-do^='go:']");
  if(!row)return;
  event.preventDefault();event.stopImmediatePropagation();
  const id=row.dataset.do.slice(3),index=tagIndex(id);
  focusWin(getWin(row));
  const menu=index>=0?[["editFinderTag:"+index,"编辑标签…"],["hideTag:"+index,"从边栏移除"],
    ...(index>=7?[["removeFinderTag:"+index,"删除标签…"]]:[]),null,["manageTags","管理标签…"]]:
    [["openPlaceTab:"+id,"在新标签页中打开"],["openPlaceWindow:"+id,"在新窗口中打开"],null,["hidePlace:"+id,"从边栏移除"],["manageSidebar","边栏设置…"]];
  menuAt(event.clientX,event.clientY,menu);
});
function finderTagAction(action,arg,w){
  const inPrefs=modalType==="finder-prefs";
  switch(action){
    case "finderPrefTab":finderPreferences(arg);break;
    case "manageTags":finderPreferences("tags");break;
    case "manageSidebar":finderPreferences("sidebar");break;
    case "newFinderTag":tagEditor(null,true);break;
    case "editFinderTag":tagEditor(Number(arg),inPrefs);break;
    case "hideTag":changeTagVisibility(Number(arg),false);break;
    case "hidePlace":changeLocationVisibility(arg,false);break;
    case "openPlaceTab":{
      storePosition(w);w.state.tabs.push(finderTab(arg));w.state.tab=w.state.tabs.length-1;
      restorePosition(w);signal("folderTab",arg);break;
    }
    case "openPlaceWindow":launch("finder",{another:true,folder:arg});break;
    case "removeFinderTag":{
      const id=Number(arg);
      if(id<7||!finderTag(id))break;
      dialog("删除标签「"+tagName(id)+"」？","会从所有练习文件中移除该标签。","删除",()=>{
        data.tagCatalog[id]={removed:true};
        for(const file of Object.values(data.files))if(file.tags?.includes(id))file.tags=file.tags.filter(tag=>tag!==id);
        syncFiles();if(inPrefs)finderPreferences("tags");
      },null,"finder");break;
    }
    default:return false;
  }
  return true;
}
function sidebarTagDrop(event){
  const row=event.target.closest(".locations [data-do^='go:tag-']");
  if(!row||!dragged.length)return;
  event.preventDefault();event.stopImmediatePropagation();
  clearDrop();cancelSpring();event.dataTransfer.dropEffect="copy";
  if(event.type==="drop"){
    const ids=dragged;dragged=[];
    applyFileTags(ids,tagIndex(row.dataset.do.slice(3)),"add");
  }else row.classList.add("drop-target");
}
document.addEventListener("dragover",sidebarTagDrop,true);
document.addEventListener("drop",sidebarTagDrop,true);
