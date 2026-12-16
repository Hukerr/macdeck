"use strict";

const validFilename=name=>!!name&&!name.startsWith(".")&&!/[/:]/.test(name);
function groupFiles(ids,w){
  const roots=rootsOf(ids);
  const dir=data.files[roots[0]]?.parent;
  if(!targetFolder(dir)||!roots.length||roots.some(id=>data.files[id].parent!==dir))return toast("请选择同一文件夹中的项目。");
  checkpoint();
  const folder=uid();
  data.files[folder]={name:uniqueName("包含项目的文件夹",dir),kind:"folder",parent:dir,date:Date.now()};
  for(const key of roots){
    data.files[key].parent=folder;
    delete data.positions[key];
  }
  if(w&&currentDir(w)!==dir)go(w,dir);
  if(w)clearFileSearch(tabOf(w));
  syncFiles();selectFiles(w,[folder]);renameItem(folder,w);
  signal("groupFiles",folder,roots);
}
function favoriteDrop(e){
  const target=e.target.closest(".favorites-list");
  if(!target)return false;
  const destination=e.target.closest("[data-do^='go:']")?.dataset.do.slice(3);
  if(destination&&dragged.some(id=>onShare(id)!==onShare(destination)))return false;
  return e.ctrlKey||e.metaKey||!!e.target.closest("summary")&&dragged.every(id=>virtualItem(id)?.kind==="folder");
}
function addFavorite(ids){
  const valid=ids.filter(id=>!trashed(id)&&virtualItem(id)&&!places[id]&&id!=="clockDisk");
  if(!valid.length)return toast("选择一个练习文件或文件夹再添加。");
  data.starred=[...new Set([...(data.starred||[]),...valid])];
  syncFiles();signal("favorite",valid[0]);
}
function extraFavorites(w){
  const ids=[...(data.starred||[]),...Object.keys(data.smart||{})];
  return ids.map(id=>{
    const smart=data.smart?.[id],f=virtualItem(id);
    if(!smart&&(!f||trashed(id)))return "";
    const glyph=smart?"folder-search":f.kind==="folder"?"folder":f.kind==="app"?"app-window":"file";
    const name=smart?.name||f?.name;
    return `<button class="side ${currentDir(w)===id?"current":""}" data-favorite="${id}" data-do="favoriteOpen:${id}" title="${esc(name)}">
     ${icon(glyph,16)}<span>${esc(name)}</span></button>`;
  }).join("");
}
function filterFiles(model){
  if(model.search)return searchFiles(model.search);
  const {kind,tag,query}=model;
  const text=query.trim().toLowerCase();
  return entries().filter(([id,f])=>!trashed(id)&&(!kind||f.kind===kind)&&
    (tag===""||f.tags?.includes(Number(tag)))&&(!text||f.name.toLowerCase().includes(text)));
}
function smartFolder(id){
  if(data.smart?.[id]?.search)return editSearch(id);
  const previous=data.smart?.[id]||{name:"",kind:"",tag:"",query:""};
  const types=[["","所有项目"],["image","图像"],["text","文稿"],["pdf","PDF 文稿"],["folder","文件夹"],["zip","归档"],["app","应用程序"]];
  const options=types.map(([k,label])=>`<option value="${k}" ${previous.kind===k?"selected":""}>${label}</option>`).join("");
  const tags=optionsMarkup(finderTags().map(tag=>[tag.id,tag.name]),previous.tag);
  overlay("organize",`<section class="glass sheet"><h3>${id?"编辑":"新建"}智能文件夹</h3>
    <label>名称<input name="folderName" placeholder="例如　所有照片" value="${esc(previous.name)}" maxlength="64"></label>
    <label>种类<select name="kind">${options}</select></label>
    <label>标签<select name="tag"><option value="">任意</option>${tags}</select></label>
    <label>名称包含<input name="searchName" placeholder="可选" value="${esc(previous.query)}" maxlength="100"></label>
    <div class="organize-preview"></div>
    <footer>${button("dismiss","取消","","取消","soft")}<button class="primary" id="applySmart">存储到边栏</button></footer></section>`);
  const form=$(".sheet",shade);
  const read=()=>({
    name:$("[name=folderName]",form).value.trim(),kind:$("[name=kind]",form).value,
    tag:$("[name=tag]",form).value,query:$("[name=searchName]",form).value.trim()
  });
  function update(){
    const model=read(),items=filterFiles(model);
    const valid=validFilename(model.name)&&!Object.entries(data.smart||{}).some(([key,f])=>key!==id&&f.name===model.name);
    $("#applySmart").disabled=!valid;
    $(".organize-preview",form).innerHTML=`<b>匹配 ${items.length} 项</b>${items.map(([key,f])=>`<p>${fileArt(key,f,23)} ${esc(f.name)}</p>`).join("")}`;
  }
  form.addEventListener("input",update);
  $("#applySmart").onclick=()=>{
    const key=id||uid();
    data.smart??={};
    data.smart[key]=read();
    closeModal();syncFiles();
    go(front?.app==="finder"?front:null,key);
    signal("smart",key);
  };
  update();$("input",form).focus();
}
function batchRename(ids,saved={}){
  const candidates=ids.filter(id=>data.files[id]&&!trashed(id)&&data.files[id].kind!=="app");
  if(candidates.length!==ids.length)return toast("请只选中可以改名的文件或文件夹。");
  overlay("organize",`<section class="sheet glass">
    <h3>给 ${ids.length} 个访达项目重新命名</h3>
    <label>方式<select name="method"><option value="replace">替换文本</option><option value="add">添加文本</option><option value="format">格式</option></select></label>
    <label class="number-format">名称格式<select name="format"><option value="index">名称与索引</option><option value="counter">名称与计数</option><option value="date">名称与日期</option></select></label>
    <label class="search-for">查找<input maxlength="64" name="search"></label>
    <label><span class="change-label">替换成</span><input name="newText" maxlength="64"></label>
    <label class="prefix-at">位置<select name="at"><option value="after">名称之后</option><option value="before">名称之前</option></select></label>
    <label class="start-index">起始编号<input name="number" required type="number" min="0" step="1" max="99999" value="1"></label>
    <div class="organize-preview"></div><footer>${button("dismiss","取消","","取消","soft")}<button class="primary" id="applyNames">重新命名</button></footer></section>`);
  const form=$(".sheet",shade),commit=$("#applyNames");
  const read=name=>$("[name="+name+"]",form).value;
  const time=new Date(saved.timestamp||Date.now());
  form.dataset.timestamp=time.getTime();
  for(const [key,value] of Object.entries(saved)){
    const field=$("[name="+key+"]",form);
    if(field)field.value=value;
  }
  const stamp=today(time)+" "+time.toTimeString().slice(0,8).replaceAll(":",".");
  const propose=(id,i)=>{
    const f=data.files[id],dot=f.name.lastIndexOf(".");
    const method=read("method"),value=read("newText");
    if(method==="replace")return read("search")?f.name.replaceAll(read("search"),()=>value):f.name;
    const ext=dot>0&&f.kind!=="folder"?f.name.slice(dot):"";
    const stem=f.name.slice(0,f.name.length-ext.length);
    const base=method==="format"?value||stem:stem;
    let text=value;
    if(method==="format"){
      const number=String(Number(read("number"))+i);
      const format=read("format");
      if(format==="date"){
        const suffix=value&&i?" "+(i+1):"";
        return (read("at")==="before"?stamp+" "+base:base+" "+stamp)+suffix+ext;
      }
      text=format==="counter"?number.padStart(5,"0"):number;
    }
    return (read("at")==="before"?text+base:base+text)+ext;
  };
  function update(){
    const method=read("method");
    $(".search-for",form).hidden=method!=="replace";
    $(".prefix-at",form).hidden=method==="replace";
    $(".number-format",form).hidden=method!=="format";
    $(".start-index",form).hidden=method!=="format"||read("format")==="date";
    $(".change-label",form).textContent={replace:"替换成",add:"添加文本",format:"自定义格式"}[method];
    const taken=new Set(entries().filter(([key])=>!ids.includes(key)).map(([,f])=>f.parent+"/"+f.name.toLowerCase()));
    const draft=ids.map(propose);
    let changed=0;
    let error=method==="format"&&read("format")!=="date"&&!$("[name=number]",form).validity.valid?"请检查起始编号。":"";
    const lines=ids.map((id,i)=>{
      const f=data.files[id],next=draft[i];
      if(!validFilename(next)||next.length>255)error="请换一个有效且不超过 255 个字符的文件名。";
      const key=f.parent+"/"+next.toLowerCase();
      if(taken.has(key))error="同一文件夹下存在重名，请调整设置。";
      taken.add(key);
      if(next!==f.name)changed++;
      return `<p>${esc(f.name)}　→　${esc(next)}</p>`;
    }).join("");
    $(".organize-preview",form).innerHTML=`<b>${error||"将更改 "+changed+" 项"}</b>${lines}`;
    commit.disabled=!!error||!changed;
    signal("namePreview",method,{format:read("format"),valid:!commit.disabled,names:draft});
    if(method==="format"&&read("format")==="counter")signal("nameCounter");
  }
  form.addEventListener("input",update);
  commit.onclick=()=>{
    update();
    if(commit.disabled)return;
    const draft=ids.map(propose);
    if(training&&!challengeActive()&&lessons[training.index][0]===14&&lessons[training.index][4][training.step]?.[0]==="batchRename:5"&&!usableBatch(draft)){
      $(".organize-preview b",form).textContent="请核对预览，第一项应为「旅行-00012.jpg」。";
      return;
    }
    checkpoint();
    ids.forEach((id,i)=>{
      data.files[id].name=draft[i];data.files[id].date=Date.now();
    });
    closeModal();syncFiles();signal("batchRename",ids.length,{ids,draft});
  };
  update();$(read("method")==="replace"?"[name=search]":"[name=newText]",form).focus();signal("batchPanel",ids.length,ids);
}
function organizeAction(action,arg,w){
  const win=w?.app==="finder"?w:null;
  switch(action){
    case "groupFiles":groupFiles(chosen,win);break;
    case "sidebarAdd":addFavorite(chosen);break;
    case "sidebarRemove":data.starred=data.starred.filter(id=>id!==arg);syncFiles();break;
    case "favoriteOpen":
      if(data.smart?.[arg])go(win,arg);else openItem(arg,win);
      break;
    case "smart":smartFolder(arg);break;
    case "smartRemove":delete data.smart[arg];syncFiles();break;
    default:return false;
  }
  return true;
}
