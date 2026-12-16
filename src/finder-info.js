"use strict";

function inspectorLines(rows){
  return rows.map(([title,value])=>`<p><span>${esc(title)}</span><strong>${esc(value)}</strong></p>`).join("");
}
function infoTime(timestamp){
  return timestamp?new Date(timestamp).toLocaleString("zh-CN",{dateStyle:"long",timeStyle:"short"}):"—";
}
function inspectMany(ids){
  const roots=rootsOf(ids);
  const types=new Map();
  let size=0,total=0;
  for(const id of roots){
    const file=data.files[id],kind=fileType(file);
    types.set(kind,(types.get(kind)||0)+1);
    if(file.kind==="folder"){
      const contents=folderTotal(id);
      size+=contents.bytes;total+=contents.count;
    }else size+=fileBytes(file)||0;
  }
  const locations=[...new Set(roots.map(id=>data.files[id].parent))];
  const rows=[["种类",Array.from(types,([kind,count])=>count+" 个"+kind).join("、")],
    ["位置",locations.length===1?parents(locations[0]).map(placeName).join(" › "):"多个位置"],["大小",sizeText(size)]];
  if(total)rows.push(["包含",total+" 个项目"]);
  const names=roots.map(id=>`<div>${fileArt(id,data.files[id],25)}<span>${esc(data.files[id].name)}</span><small>${esc(fileSize(data.files[id]))}</small></div>`).join("");
  overlay("inspector",`<article class="glass"><header>${button("dismiss","关闭","x")}<b>${ids.length} 个项目的摘要</b></header>
    <details open><summary>通用</summary>${inspectorLines(rows)}</details>
    <details open><summary>项目</summary><div class="info-list">${names}</div></details></article>`);
  signal("summaryInfo",ids.length,ids);
}
function fileInspector(id,values={}){
  const f=virtualItem(id);
  if(!f)return;
  const canEdit=!!data.files[id]&&!trashed(id)&&f.kind!=="app";
  const folder=f.kind==="folder";
  const ext=fileExtension(f.name);
  const rows=[["种类",fileType(f)],["位置",parents(id).slice(0,-1).map(placeName).join(" › ")||"Macintosh HD"],
    ["大小",folder&&data.files[id]?sizeText(folderTotal(id).bytes)+"，共 "+folderItems(id).length+" 项":folder?folderItems(id).length+" 项":fileSize(f)],
    ["添加日期",infoTime(f.added||f.date)],["修改日期",infoTime(f.date)]];
  if(f.opened)rows.push(["上次打开",infoTime(f.opened)]);
  if(f.kind==="pdf")rows.push(["页数",pdfCount(f)]);
  if(f.kind==="alias")rows.push(["原身",data.files[f.target]?archivedPath(data.files,f.target):"原身已移除"]);
  if(dimensions(f))rows.push(["尺寸",dimensions(f)+" 像素"]);
  const tags=fileTagIds(f).map(index=>`<span>${tagSpot(index)}${esc(tagName(index))}</span>`).join("");
  const displayExt=!folder&&ext?`<label><input name="hide" type="checkbox" ${(values.hide??f.hideExtension??!data.prefs.showExtensions)?"checked":""}> 隐藏扩展名</label>${data.prefs.showExtensions?"<small>访达的「显示所有文件扩展名」优先。</small>":""}`:"";
  overlay("inspector",`<article class="glass" role="dialog" aria-label="显示简介" data-inspect="${esc(id)}">
    <header>${button("dismiss","关闭","x")}<b>${esc(f.name)} 的简介</b></header>
    <section>${fileArt(id,f,54)}<div><b>${esc(f.name)}</b><div class="info-tags">${tags||"<small>无标签</small>"}</div></div></section>
    <details open><summary>通用</summary>${inspectorLines(rows)}
      ${canEdit&&lockable(f)?`<label class="lock-choice"><input type="checkbox" name="locked" ${(values.locked??f.locked)?"checked":""}> 已锁定</label>`:""}
      ${data.files[id]?button("infoPath","拷贝路径名称","copy","拷贝路径名称","soft"):""}</details>
    ${canEdit?`<details open><summary>名称与扩展名</summary>
      <input name="fileName" aria-label="文件名称" maxlength="255" value="${esc(values.fileName??f.name)}">${displayExt}</details>
      <details open><summary>注释</summary><textarea name="comment" aria-label="文件注释" maxlength="1500" placeholder="添加可供搜索的注释">${esc(values.comment??f.comment??"")}</textarea></details>`:""}
    <details open><summary>预览</summary><div class="info-art">${fileArt(id,f,150)}</div></details>
    ${canEdit?`<footer><small role="alert"></small>${button("applyInfo","完成","","完成","primary")}</footer>`:""}</article>`);
  signal("inspectItem",id);
}
function infoValues(){
  const name=$("[name=fileName]",shade);
  if(!name)return;
  return {locked:$("[name=locked]",shade)?.checked,fileName:name.value.trim().normalize("NFC"),hide:$("[name=hide]",shade)?.checked,comment:$("[name=comment]",shade).value.trim()};
}
function commitFileInfo(id){
  const values=infoValues();
  if(!values)return;
  const f=data.files[id];
  if(!f||trashed(id)||f.kind==="app")return closeModal();
  const name=values.fileName;
  if(!validFilename(name)||uniqueName(name,f.parent,id)!==name){
    $("[role=alert]",shade).textContent="请换一个有效且未被占用的名称。";return;
  }
  const lockChanged=values.locked!=null&&values.locked!==!!f.locked;
  const changed=lockChanged||f.name!==name||values.comment!==(f.comment||"")||values.hide!=null&&values.hide!==!!f.hideExtension;
  const saveInfo=()=>{
    if(data.files[id]!==f||uniqueName(name,f.parent,id)!==name)return;
    if(changed){
      checkpoint();
      if(lockChanged)setFileLock(id,values.locked);
      f.name=name;f.comment=values.comment;
      if(values.hide!=null)f.hideExtension=values.hide;
      syncFiles();
    }
    closeModal();signal("infoSaved",id,values);
  };
  const before=fileExtension(f.name),after=fileExtension(name);
  if(data.prefs.warnExtension&&f.kind!=="folder"&&before&&before!==after){
    dialog("确定要更改扩展名吗？","更改扩展名可能影响文稿的打开方式。","更改",saveInfo,null,"finder");return;
  }
  saveInfo();
}
function finderInfoAction(action){
  if(modalType!=="inspector")return false;
  const id=$("[data-inspect]",shade)?.dataset.inspect;
  if(action==="infoPath")copyFilePath([id]);
  else if(action==="applyInfo")commitFileInfo(id);
  else return false;
  return true;
}
