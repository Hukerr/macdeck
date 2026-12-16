"use strict";
const places={
  network:["网络","globe"],studio:["工作室","monitor"],workshare:["共享资料","folder"],
  recent:["最近使用","clock-3"],airdrop:["隔空投送","radio"],home:["练习账户","house"],apps:["应用程序","app-window"],
  desktop:["桌面","monitor"],documents:["文稿","files"],downloads:["下载","circle-arrow-down"],
  musicFiles:["音乐","music"],movies:["影片","monitor-play"],publicFiles:["公共","users"],
  library:["资源库","book-open"],support:["Application Support","app-window"],caches:["Caches","archive"],preferences:["Preferences","settings-2"],
  pictures:["图片","image"],utilities:["实用工具","wrench"],cloud:["iCloud 云盘","cloud"],drive:["Macintosh HD","hard-drive"],trash:["废纸篓","trash-2"]
};
const tagNames=["红色","橙色","黄色","绿色","蓝色","紫色","灰色"];
const finderViews={icons:["图标","layout-grid"],list:["列表","list"],columns:["分栏","columns-3"],gallery:["画廊","gallery-thumbnails"]};
const placeName=id=>places[id]?.[0]||data.files[id]?.name||data.smart?.[id]?.name||tagName(tagIndex(id))||"练习账户";
function tagIndex(id){return id?.startsWith("tag-")&&finderTag(Number(id.slice(4)))?Number(id.slice(4)):-1;}
const entries=()=>data.shareReady&&!data.shareMounted?Object.entries(data.files).filter(([id])=>!onShare(id)):Object.entries(data.files);
const childrenOf=key=>entries().filter(([,f])=>f.parent===key);
const fileType=f=>({folder:"文件夹",text:documentTypeName(f),image:"图像",pdf:"PDF 文稿",movie:"影片",app:"应用程序",volume:"已装载的磁盘映像",alias:"替身",zip:"ZIP 归档",dmg:"磁盘映像"})[f.kind];
const virtualItem=id=>disconnectedFile(id)?undefined:id==="clockDisk"&&data.mounted?{kind:"volume",name:"随行时钟"}:id.startsWith("app-")?{kind:"app",app:id.slice(4),name:nameOf(id.slice(4))}
  :places[id]?{kind:"folder",name:placeName(id)}:data.files[id];
function parents(id) {
  const path=[];
  while(id && !path.includes(id)) {
    path.unshift(id);
    id=data.files[id]?.parent||(libraryChildren.includes(id)?"library":null);
  }
  return path;
}
const trashed=id=>parents(id).includes("trash");
const targetFolder=id=>!disconnectedFile(id)&&!["network","studio","recent","apps","trash","home","drive","airdrop","utilities"].includes(id)&&!trashed(id)&&(places[id]||data.files[id]?.kind==="folder");
const photosInfo={
  desert:[79462,1050,695],lake:[340840,1800,1200],mount:[483936,1800,1200],
  peaks:[120826,1050,700],sea:[47312,1050,698],trees:[160572,1050,699]
};
function fileBytes(f){
  if(f.kind==="text")return f.originalContent&&f.bytes&&!f.editedOffice?f.bytes:new Blob([f.text]).size;
  if(["movie","pdf","zip"].includes(f.kind))return f.bytes;
  if(f.kind==="image")return f.edit?.bytes??f.bytes??photosInfo[f.src]?.[0];
}
function fileSize(f){
  const bytes=fileBytes(f);
  if(bytes==null)return "—";
  if(bytes<1000)return bytes+" 字节";
  if(bytes<1000000)return (bytes/1000).toFixed(1)+" KB";
  return (bytes/1000000).toFixed(1)+" MB";
}
function dimensions(f){
  const [,w,h]=f.edit?[0,f.edit.width,f.edit.height]:photosInfo[f.src]||[0,f.width,f.height];
  if(!w||!h)return "";
  return (f.turn%180?[h,w]:[w,h]).join(" × ");
}
let chosen=[],selectionWin=null,clip=null,undoFiles=[],redoFiles=[],desktopSelection=[];
function resetSelection() {
  chosen=[];desktopSelection=[];selectionWin=null;clip=null;undoFiles=[];redoFiles=[];
  for(const w of wins.values())if(w.app==="finder")for(const t of w.state.tabs)t.selected=[];
}
function finderTab(folder) {
  return {path:[folder],index:0,query:"",selected:[],scroll:0,history:{}};
}
const tabOf=w=>w.state.tabs[w.state.tab];
const currentDir=w=>w?.app==="finder"?tabOf(w).path[tabOf(w).index]:"desktop";
const fileRoot=w=>w?.app==="finder"?w.el:desktop;
function folderItems(dir) {
  if(data.smart?.[dir])return filterFiles(data.smart[dir]);
  if(dir==="home"){
    const visible=["desktop","documents","downloads","pictures","apps","movies","musicFiles","publicFiles"];
    if(data.prefs.showHidden)visible.push("library","trash");
    return visible.map(id=>[id,virtualItem(id)]);
  }
  if(dir==="network")return practiceOnline()?[["studio",virtualItem("studio")]]:[];
  if(dir==="studio")return data.shareMounted?[["workshare",virtualItem("workshare")]]:[];
  if(dir==="library")return [...libraryChildren.map(key=>[key,virtualItem(key)]),...childrenOf(dir)];
  if(dir==="drive")return ["home","apps"].map(id=>[id,virtualItem(id)]);
  if(dir==="apps")return [...childrenOf("apps"),...availableApps().filter(a=>!installable[a]&&!utilities.includes(a)).map(a=>["app-"+a,virtualItem("app-"+a)]),["utilities",virtualItem("utilities")]];
  if(dir==="utilities")return utilities.map(app=>["app-"+app,virtualItem("app-"+app)]);
  if(dir==="recent")return entries().filter(([id,f])=>f.kind!=="folder"&&!trashed(id)).sort(([,a],[,b])=>(b.date||0)-(a.date||0));
  if(tagIndex(dir)>=0)return entries().filter(([id,f])=>f.tags?.includes(tagIndex(dir))&&!trashed(id));
  const items=childrenOf(dir);
  if(dir==="desktop"&&data.mounted)items.push(["clockDisk",virtualItem("clockDisk")]);
  return items;
}
function contents(w) {
  const dir=currentDir(w),tab=w?tabOf(w):null;
  const list=tab&&folderIsSearching(tab)?searchFiles(tab,dir):folderItems(dir);
  orderFiles(list,w?.state);
  return w?finderRows(w,list):list;
}
function savedSelection(w){
  return w?.app==="finder"?tabOf(w).selected||[]:desktopSelection;
}
function setSelection(w,ids){
  if(w?.app==="finder")tabOf(w).selected=ids;
  else desktopSelection=ids;
  chosen=ids;
  selectionWin=w;
}
function restoreSelection(w){
  if(w&&w.app!=="finder")return;
  const ids=savedSelection(w);
  const showing=ids.length?new Set(contents(w).map(([id])=>id)):null;
  setSelection(w,showing?ids.filter(id=>showing.has(id)):[]);
  for(const el of $$(".item",fileRoot(w)))el.classList.toggle("selected",chosen.includes(el.dataset.id));
  if(w)refreshInspector(w);
}
function storePosition(w){
  const t=tabOf(w);
  const list=$(".filearea",w.el);
  t.scroll=list?.scrollTop||0;
  t.view=w.state.view;
  t.history??={};
  const {selected,scroll,view,query,rules,searchMode,editSmart,scopeFolder,localSearch,showRules,group}=t;
  t.history[t.index]=structuredClone({selected,scroll,view,query,rules,searchMode,editSmart,scopeFolder,localSearch,showRules,group});
}
function restorePosition(w,navigate=false){
  const t=tabOf(w);
  if(navigate){
    const past=t.history?.[t.index];
    clearFileSearch(t);
    delete t.group;
    Object.assign(t,{selected:[],scroll:0},past);
    delete t.configuredDir;
  }
  w.state.view=t.view||w.state.view;
  draw(w);
  if(w===front)restoreSelection(w);
  const list=$(".filearea",w.el);
  if(list)list.scrollTop=t.scroll||0;
}
function go(w,dir) {
  if(disconnectedFile(dir))return connectSheet(w,studioVolume);
  if(w?.app!=="finder") w=launch("finder",{folder:dir});
  else {
    const t=tabOf(w);
    if(dir!==currentDir(w)||folderIsSearching(t)){
      storePosition(w);
      t.path=t.path.slice(0,t.index+1);
      t.path.push(dir);
      t.index++;
    }
    clearFileSearch(t);
    t.selected=[];t.scroll=0;
    delete t.history?.[t.index];
    draw(w);
  }
  selectFiles(w,[]);
  signal("dir",dir);
}
function fileArt(id,f,size){
  if(f.kind==="volume")return `<span class="mounted-drive" style="--size:${size}px">${icon("hard-drive",size*.5)}</span>`;
  if(f.kind==="alias"){
    const original=data.files[f.target];
    const preview=original&&original.kind!=="alias"?fileArt(f.target,original,size):art("document",size);
    return `<span class="alias-badge">${preview}${icon("corner-up-right",Math.max(10,size*.29))}</span>`;
  }
  if(f.kind==="folder"){
    const overlay={desktop:"monitor",documents:"file",pictures:"image",apps:"app-window",home:"house",cloud:"cloud"}[id];
    const custom=f.emoji?`<i class="folder-emoji">${esc(f.emoji)}</i>`:f.symbol?icon(f.symbol,size*.42):"";
    return `<span class="folder-art" style="--icon:${size}px"><span class="shade-${f.tint??data.prefs.folderTint}">${art(id==="downloads"?"downloads":"folder",size)}${overlay?icon(overlay,size*.44):""}</span>${custom}</span>`;
  }
  if(f.kind==="image")return `<img class="thumb" alt="" draggable="false" style="--size:${size}px;transform:rotate(${f.turn||0}deg)" src="${imageUrl(f)}">`;
  if(f.kind==="pdf"){
    const page=size>=34?`<pdf-cover data-file="${esc(id)}"></pdf-cover>`:"";
    return `<span class="pdf-icon" style="--pdf-size:${size}px">${art("document",size)}<i>PDF</i>${page}</span>`;
  }
  if(f.kind==="text"&&size>=40&&f.text?.trim()){
    return `<span class="text-icon" style="--text-size:${size}px"><span>${esc(f.text.slice(0,230))}</span></span>`;
  }
  if(f.kind==="movie")return art("shot",size);
  if(f.kind==="dmg"||f.kind==="zip")return art(f.kind,size);
  return art(f.app||(id==="downloads"?"downloads":f.kind==="text"?"document":"folder"),size);
}
function itemMarkup(w,id,f,small=false,list=false,meta){
  const selected=savedSelection(w).includes(id);
  const tags=fileTagIds(f).slice(0,4).map(tagSpot).join("");
  const prefs=w?displayPrefs(w):{};
  const size=small?(list&&prefs.largeRows?29:21):iconSizeFor(w);
  const graphic=prefs.noThumbnails&&["text","image","pdf"].includes(f.kind)?art("document",size):fileArt(id,f,size);
  const summary=prefs.info&&w?.state.view==="icons"?`<small class="item-info">${esc(itemDescription(id,f))}</small>`:"";
  return `<button class="item ${selected?"selected":""}" data-id="${id}" ${w&&currentDir(w)==="home"&&["library","trash"].includes(id)?`data-hidden-file="true"`:""} draggable="true" title="${esc(f.name)}" ${list?`data-depth="${meta.depth}" style="--depth:${meta.depth}"`:""}>
    <span class="tile">${list?disclosure(id,meta):""}${graphic}</span><span class="filename">${esc(displayName(f))}</span>
    <span class="file-tags">${tags}</span>
    ${list?listValues(w,id,f):summary}</button>`;
}
function fileList(w) {
  const files=contents(w),view=w?.state.view,dir=currentDir(w);
  if(!w&&data.prefs.stacks)return desktopStacks(files);
  if(view==="columns"&&!folderIsSearching(tabOf(w)))return columnView(w,files);
  const list=view==="list";
  const header=list?listHeader(w):"";
  if(!files.length){
    if(!w)return "";
    if(dir==="studio"&&!folderIsSearching(tabOf(w)))return blank("monitor","工作室","点「连接身份」以客人身份访问练习共享文件夹。");
    return header+blank("folder-open",folderIsSearching(tabOf(w))?"没有找到匹配的文件":"这里是空的",
      currentDir(w)==="trash"?"移到废纸篓的项目会出现在这里。":currentDir(w)==="cloud"?"在练习室里模拟云盘文件整理。":"");
  }
  if(view==="gallery"){
    const selected=savedSelection(w)[0]||files[0][0];
    return `<div class="gallery-preview">${previewPane(selected,true)}</div>
      <div class="filmstrip">${files.map(([id,f])=>itemMarkup(w,id,f)).join("")}</div>`;
  }
  return header+rowMarkup(w,files,list);
}
function finderView(w) {
  applyFolderPrefs(w);
  const s=w.state,t=tabOf(w),dir=currentDir(w);
  const tabs=s.tabs.length<2&&!s.alwaysTabs?"":`<nav class="tabs">${s.tabs.map((tab,i)=>`<button draggable="true" data-tab="${i}" data-do="ftab:${i}" class="${s.tab===i?"here":""}">${esc(placeName(tab.path[tab.index]))}<span data-do="fclose:${i}">×</span></button>`).join("")}${button("newtab","新建标签页","plus")}</nav>`;
  const search=`<label class="searchbox">${icon("search",16)}<input placeholder="搜索" aria-label="搜索文件" data-input="files" value="${esc(t.query)}"></label>`;
  const switches=Object.entries(finderViews).map(([k,[label,glyph]],i)=>button("view:"+k,label+"显示  ⌘"+(i+1),glyph,"","tool "+(s.view===k?"picked":""))).join("");
  const controls=`<div class="chrome-group view-switch">${switches}</div>${button("viewmenu","显示方式",finderViews[s.view][1],"","tool compact-view")}
    ${finderActionsBar()}${search}`;
  const arrows=`<div class="chrome-group arrows">${button("back","后退","chevron-left")}${button("forward","前进","chevron-right")}</div>`;
  const trail=pathTrail(w);
  const count=contents(w).length;
  const hideSidebar=s.noSide||s.noToolbar;
  return `<div class="split ${hideSidebar?"no-side":""} ${s.noToolbar?"no-toolbar":""}">
    ${hideSidebar?"":`<aside style="--sidebar:${s.sideWidth||196}px"><div class="titlebar">${traffic()}</div>
      <div class="locations">${finderSidebar(w)}</div><i class="side-handle"></i></aside>`}
    <section>${titlebar(placeName(dir),s.noToolbar?"":controls,s.noToolbar?"":arrows)}${tabs}${finderSearchOptions(w)}${!folderIsSearching(t)?networkHeader(dir):""}
      ${dir==="airdrop"&&!folderIsSearching(t)?dropRoom():`<div class="browser-view ${s.noMetadata?"no-metadata":""}"><div class="filearea ${s.view} ${folderIsSearching(t)?"searching":""}" data-dir="${dir}" style="--thumb-size:${iconSizeFor(w)}px">${fileList(w)}</div>${previewSidebar(w)}</div>
      <footer class="status" ${s.noPath&&s.noStatus&&dir!=="trash"?"hidden":""}><span class="crumbs" ${s.noPath?"hidden":""}>${trail}</span><span class="grow"></span><span class="filecount" ${s.noStatus?"hidden":""}>${count} 项</span>
       ${dir==="trash"?button("empty","清倒废纸篓","","清倒"):""}</footer>`}
    </section></div>`;
}
function syncFiles() {
  desktopSelection=desktopSelection.filter(id=>data.files[id]?.parent==="desktop"||id==="clockDisk"&&data.mounted);
  if(!selectionWin)chosen=desktopSelection;
  desktop.innerHTML=fileList(null);
  placeDesktopItems();
  for(const w of wins.values()) if(w.app==="finder"){
    for(const t of w.state.tabs) {
      t.path=t.path.map(dir=>disconnectedFile(dir)?"network":(places[dir]||data.smart?.[dir]||tagIndex(dir)>=0||data.files[dir]?.kind==="folder")?dir:"home");
    }
    const valid=new Set(contents(w).map(([id])=>id));
    const t=tabOf(w);
    t.selected=(t.selected||[]).filter(id=>valid.has(id));
    if(w===selectionWin)chosen=t.selected;
    const scroll=$(".filearea",w.el)?.scrollTop||0;
    draw(w);
    const list=$(".filearea",w.el);
    if(list)list.scrollTop=scroll;
  }
  for(const w of wins.values()){
    if(w.app==="preview"&&w.state.file&&!data.files[w.state.file]){closeWin(w);continue;}
    if(["store","photos","preview"].includes(w.app))draw(w);
    if(w.app==="text"&&data.files[w.state.file]){
      $(".titlebar b",w.el).textContent=data.files[w.state.file].name;synchronizeLock(w);
    }
    if(w.app==="text"&&w.state.file&&!data.files[w.state.file]){
      w.state.file=null;draw(w);
    }
  }
  drawDock();
  if(currentWall().startsWith("picture-"))refreshWallpaper();
  if(data.widgetPhoto)drawWidgets();
  save();
}
function selectFiles(w,ids) {
  setSelection(w,ids);
  for(const el of $$(".item",fileRoot(w))) el.classList.toggle("selected",ids.includes(el.dataset.id));
  if(w?.app==="finder"){
    refreshInspector(w);
    tabOf(w).anchor=ids[0];
    tabOf(w).last=ids.at(-1);
  }
  if(ids.length) signal("select",ids[0]);
  if(ids.length===2&&ids.includes("trip")&&ids.includes("map"))signal("multi");
  if(ids.length===2&&ids[0]==="lake"&&ids[1]==="mount")signal("photoPair");
}
function pickFile(e,w,el) {
  const id=el.dataset.id;
  if(w?.state.view==="columns"&&!folderIsSearching(tabOf(w))&&!e.ctrlKey&&!e.shiftKey){
    const parent=el.closest(".file-column")?.dataset.dir;
    if(virtualItem(id)?.kind==="folder"){go(w,id);return;}
    if(parent&&parent!==currentDir(w))go(w,parent);
  }
  const ids=selectionWin===w?chosen:[];
  if(e.shiftKey&&ids.length) {
    const all=contents(w).map(([key])=>key);
    const anchor=w?tabOf(w).anchor||ids[0]:ids[0];
    const a=all.indexOf(anchor),b=all.indexOf(id);
    selectFiles(w,all.slice(Math.min(a,b),Math.max(a,b)+1));
    if(w)Object.assign(tabOf(w),{anchor,last:id});
  }else if(e.ctrlKey||e.metaKey)selectFiles(w,ids.includes(id)?ids.filter(key=>key!==id):[...ids,id]);
  else selectFiles(w,[id]);
}
function openItem(id,w) {
  const f=virtualItem(id);
  if(!f) return;
  if(trashed(id)&&f.kind!=="folder")return quickLook(id);
  if(f.kind==="movie")return quickLook(id);
  if(f.kind==="alias")return openAlias(id,w);
  if(f.kind==="app") return launch(f.app);
  if(f.kind==="dmg"||f.kind==="volume")return mountDisk();
  if(f.kind==="zip")return f.shot?unpackZip(id,w):unpack(id,w);
  if(f.kind==="folder") return go(w,id);
  if(f.kind==="text"&&!f.versions?.length)addVersion(f);
  rememberFile(id);
  const opened=[...wins.values()].find(win=>win.state.file===id&&win.app!=="photos");
  if(opened)focusWin(opened);
  else launch(["image","pdf"].includes(f.kind)?"preview":"text",{file:id,another:true});
  if(f.kind==="pdf"&&w?.app==="finder"){
    const page=findPdfText(f,{text:contentTerm(finderSearchModel(w))});
    if(page>=0)showPdfPage(front,page);
  }
  signal("file",id);
}
function uniqueName(name,dir,ignore) {
  const taken=new Set(childrenOf(dir).filter(([id])=>id!==ignore).map(([,f])=>f.name.toLowerCase()));
  return unusedName(name,taken);
}
function unusedName(name,taken){
  if(!taken.has(name.toLowerCase())) return name;
  const dot=name.lastIndexOf(".");
  const [base,ext]=dot>0?[name.slice(0,dot),name.slice(dot)]:[name,""];
  let i=2;
  while(taken.has((base+" "+i+ext).toLowerCase())) i++;
  return base+" "+i+ext;
}
function checkpoint() {
  undoFiles.push(structuredClone(data.files));
  if(undoFiles.length>30)undoFiles.shift();
  redoFiles=[];
}
function undoChange(redo=false){
  const past=redo?redoFiles:undoFiles;
  if(!past.length) return toast(redo?"没有可以重做的操作":"没有可以撤销的文件操作");
  const previous=past.pop();
  for(const [id,f] of Object.entries(previous)){
    const current=data.files[id];
    if(f.kind==="pdf"&&current?.kind==="pdf"&&current.shot===f.shot){
      f.pdfOrder=current.pdfOrder;f.lastPage=current.lastPage;
    }
    if(f.kind==="text"&&current){
      f.text=data.files[id].text;f.rich=data.files[id].rich;f.versions=data.files[id].versions;
    }
  }
  (redo?undoFiles:redoFiles).push(data.files);
  data.files=previous;
  syncFiles();
  signal(redo?"redo":"undo");
}
function addFile(parent,name,kind,fields={}) {
  checkpoint();
  const id=uid();
  data.files[id]={name:uniqueName(name,parent),kind,parent,date:Date.now(),...fields};
  syncFiles();
  return id;
}
function renameItem(id,w) {
  const f=data.files[id];
  const el=$(".item[data-id='"+id+"'] .filename",fileRoot(w));
  if(!el||!f||f.kind==="app"||trashed(id)) return toast("请先选中要重新命名的文件。");
  const input=document.createElement("input");
  input.maxLength=92;
  const visibleName=displayName(f);
  input.value=visibleName;
  input.className="rename";
  input.setAttribute("aria-label","重新命名");
  el.replaceChildren(input);
  input.focus();
  const dot=visibleName.lastIndexOf(".");
  input.setSelectionRange(0,visibleName===f.name&&f.kind!=="folder"&&dot>0?dot:visibleName.length);
  input.addEventListener("keydown",ev=>{
    if(ev.isComposing) return;
    if(ev.key==="Escape"||ev.key==="Enter"){
      ev.preventDefault();
      if(ev.key==="Escape")input.value=visibleName;
      input.blur();
    }
    ev.stopPropagation();
  });
  input.addEventListener("blur",()=>{
    const entered=input.value.trim().normalize("NFC");
    const hiddenExtension=f.name.slice(visibleName.length);
    const name=entered&&!entered.endsWith(hiddenExtension)?entered+hiddenExtension:entered;
    if(name&&name!==f.name){
      if(!validFilename(name)||uniqueName(name,f.parent,id)!==name)toast("请换一个未使用的名称，避开开头的句点、斜杠和冒号。");
      else {
        const before=fileExtension(f.name),after=fileExtension(name);
        if(data.prefs.warnExtension&&before&&after&&f.kind!=="folder"&&before!==after){
          el.textContent=visibleName;
          dialog("要将扩展名从「."+before+"」更改为「."+after+"」吗？","更改扩展名可能影响文稿的打开方式。","使用 ."+after,()=>{
            if(data.files[id]!==f||uniqueName(name,f.parent,id)!==name)return;
            checkpoint();f.name=name;f.date=Date.now();syncFiles();signal("rename",id);
          },null,"finder");
          return;
        }
        checkpoint();
        f.name=name;
        f.date=Date.now();
        save();
        for(const node of $$(".item[data-id='"+id+"']")){
          node.title=name;
          const label=$(".filename",node);
          if(label!==el)label.textContent=displayName(f);
        }
        for(const open of wins.values()){
          if(open.state.file===id){const title=$(".titlebar b",open.el);if(title)title.textContent=name;}
          if(open.app==="finder"&&currentDir(open)===id)draw(open);
        }
        refreshAfterEditing();signal("rename",id);
      }
    }
    el.textContent=displayName(f);
  },{once:true});
}
function newFolder(w) {
  let dir=currentDir(w);
  if(dir==="home"||dir==="recent"||dir==="drive") {go(w,"documents");dir="documents";}
  if(!targetFolder(dir))return toast("请打开桌面、下载或文稿文件夹。");
  if(w)clearFileSearch(tabOf(w));
  const id=addFile(dir,"未命名文件夹","folder");
  selectFiles(w,[id]);
  $(".item.selected",fileRoot(w))?.scrollIntoView({block:"nearest"});
  renameItem(id,w);
  signal("create",id);
}
function rootsOf(ids) {
  return ids.filter(id=>data.files[id]&&!parents(id).slice(0,-1).some(p=>ids.includes(p)));
}
function cloneFile(id,dir) {
  const f=data.files[id], newId=uid();
  data.files[newId]={...structuredClone(f),parent:dir,name:uniqueName(f.name,dir),added:Date.now()};
  delete data.files[newId].origin;
  for(const [child] of childrenOf(id))cloneFile(child,newId);
  return newId;
}
function transfer(ids,dir,copy=false,w=null,drop=null,confirmed=false) {
  const roots=rootsOf(ids);
  if(!confirmed&&dir==="trash"&&warnLockedTrash(roots,()=>transfer(roots,dir,copy,w,drop,true)))return;
  if(roots.some(disconnectedFile))return toast("请先重新连接工作室。");
  if(!roots.length)return toast("请先选中练习文件。");
  if(roots.some(id=>data.files[id].kind==="app")){
    if(roots.some(id=>running.has(data.files[id].app)))return toast("请先退出应用，再移到废纸篓。");
    if(dir!=="trash"||copy)return toast("在“应用程序”里练习卸载，或在废纸篓里选「放回」。");
  }
  if(dir!=="trash"&&!targetFolder(dir))return toast("请选择一个普通文件夹作为目的地。");
  if(roots.some(id=>parents(dir).includes(id)))return toast("文件夹不能放进它自己。");
  prepareTransfer(roots,dir,copy,w,drop);
}
function putBack() {
  const ids=chosen.filter(id=>data.files[id]?.parent==="trash");
  if(!ids.length)return;
  checkpoint();
  for(const id of ids) {
    const f=data.files[id],dir=f.kind==="app"?"apps":targetFolder(f.origin)?f.origin:"desktop";
    f.name=uniqueName(f.name,dir);
    f.parent=dir;
    delete f.origin;
  }
  syncFiles();
  signal("putback",ids[0]);
}
function fileMenu(w,id){
  if(id==="workshare")return [["openfile","打开"],["ejectShare","断开连接","⌘E"]];
  if(id==="clockDisk")return [["mount","打开","⌘O"],["eject","推出“随行时钟”","⌘E"]];
  if(id) {
    const trash=trashed(id);
    const result=w&&(folderIsSearching(tabOf(w))||data.smart?.[currentDir(w)]||tagIndex(currentDir(w))>=0||currentDir(w)==="recent");
    return [["openfile","打开","⌘O"],...(result?[["revealResult","在上层文件夹中显示","⌘R"]]:[]),["look","快速查看","空格"],["info",chosen.length>1?"显示摘要简介":"显示简介",chosen.length>1?"⌃⌘I":"⌘I"],null,
      ...(data.files[id]?trash?[["putback","放回"]]:[...(data.files[id].kind==="app"?[]:[
        ["rename",chosen.length>1?"给 "+chosen.length+" 个项目重新命名…":"重新命名","Return"],
        ...(chosen.length>1?[["groupFiles","用所选项目新建文件夹","⌃⌘N"]]:[]),
        ...(quickActionOptions(chosen).length?[["fileActions","快速操作","›"]]:[]),
        ...(data.files[id].kind==="image"?[["setWall:"+id,"设为桌面图片"]]:[]),
        ...(data.files[id].kind==="folder"?[["customFolder","自定义文件夹…"]]:[]),["sidebarAdd","添加到边栏","⌃⌘T"],["copy","拷贝","⌘C"],["duplicate","复制","⌘D"],...(data.files[id].kind==="alias"?[["original","显示原身","⌘R"]]:[["alias","制作替身","⌃⌘A"]]),["compress","压缩"],...(["image","text","pdf"].includes(data.files[id].kind)?[["shareFile","共享…"]]:[]),["tags","标签…"],...(canExport(data.files[id])?[["exportFiles","导出到 Windows…"]]:[])]),
        ["trash","移到废纸篓","⌘⌫"]]:[])];
  }
  return [["newfolder","新建文件夹","⇧⌘N"],...(!training?[["importFiles","从 Windows 导入副本…"]]:[]),["paste","粘贴项目","⌘V",!clip],["movehere","将项目移到这里","⌥⌘V",!clip],null,
    ...(w?[...viewMenu(),["showOptions","查看显示选项","⌘J"],["sort:name","按名称排序"],["sidebar","显示或隐藏边栏"]]:
      [["wallpaper","更改墙纸…"],["widgets","编辑小组件…"],["stacks",(data.prefs.stacks?"✓　":"")+"使用叠放","⌃⌘0"],["pileOptions","叠放分组方式","›",!data.prefs.stacks],["tidy","整理桌面"],["showOptions","查看显示选项","⌘J"],["desktop","显示桌面","F11"]])];
}
function fileAction(action,arg,w) {
  const win=w?.app==="finder"?w:null;
  const ids=selectionWin===win?chosen:[];
  const id=ids[0], f=virtualItem(id||"");
  const s=win?.state;
  switch(action){
    case "back":case "forward":{
      if(!win)return;
      const t=tabOf(win);
      storePosition(win);
      t.index=clamp(t.index+(action==="back"?-1:1),0,t.path.length-1);
      restorePosition(win,true);
      break;
    }
    case "up":go(win,enclosingFolder(currentDir(win)));break;
    case "ftab":
      storePosition(win);s.tab=Number(arg);restorePosition(win);
      signal("selectTab",currentDir(win));break;
    case "newtab":
      if(!win)return launch("finder");
      storePosition(win);s.tabs.push(finderTab(data.prefs.openAt));s.tab=s.tabs.length-1;
      draw(win);selectFiles(win,[]);signal("ftab");break;
    case "searchWhere":
      if(!win)return;
      tabOf(win).localSearch=arg==="here";data.lastFinderSearch=arg;
      draw(win);selectFiles(win,[]);
      $("[data-input=files]",win.el).focus();signal("where",arg);break;
    case "view":
      if(!win) return;
      s.view=data.view=arg;tabOf(win).view=arg;
      const pref=displayPrefs(win);
      if(pref.sortKey!=null){s.sortKey=pref.sortKey;s.descending=!!pref.descending;win.usedFolderSort=true;}
      if(pref.group!=null)tabOf(win).group=pref.group;
      save();draw(win);
      if(arg==="gallery"&&(!id||!contents(win).some(([key])=>key===id)))selectFiles(win,contents(win).slice(0,1).map(([key])=>key));
      signal("view",arg);break;
    case "sort":
      if(!s)return;
      s.descending=s.sortKey===arg&&!s.descending;
      s.sortKey=arg;
      Object.assign(editDisplayPrefs(win),{sortKey:arg,descending:s.descending});
      win.usedFolderSort=true;
      updateFolderWindows(win);signal("sort",arg);break;
    case "more":menuFor($('[data-do="more"]',win.el),fileMenu(win,id));break;
    case "openfile":
      if(!id)return toast("先选中一个项目。");
      if(ids.length>1&&ids.every(key=>["image","text","pdf"].includes(data.files[key]?.kind))){
        for(const key of ids)openItem(key,win);
      }else openItem(id,win);
      break;
    case "parentWindow":
      launch("finder",{another:true,folder:enclosingFolder(currentDir(win))});break;
    case "openAndClose":
      if(!id)break;
      if(f?.kind==="folder")launch("finder",{another:true,folder:id});
      else openItem(id,win);
      if(win&&front!==win)closeWin(win);
      break;
    case "quickSlideshow":
      if(!id)return toast("请先选中要播放的文件。");
      quickLook(ids.at(-1));
      if(viewer){
        quickCommand("quick-full");
        if(viewer.group.length>1)quickCommand("quick-play");
        signal("showFiles",viewer.group.length);
      }
      break;
    case "look":if(id)quickLook(ids.at(-1));else toast("先单击一个文件，再按空格。");break;
    case "summaryInfo":
    case "info":
      if(ids.length>1&&ids.every(key=>data.files[key]))inspectMany(ids);
      else if(f)fileInspector(id);
      break;
    case "rename":if(ids.length>1)batchRename(ids);else renameItem(id,win);break;
    case "newfolder":newFolder(win);break;
    case "trash":transfer(ids,"trash");break;
    case "putback":putBack();break;
    case "compress":compressFiles(ids,win);break;
    case "mount":mountDisk();break;
    case "inspectApplications":toast("将左侧的时钟拖进这个文件夹即可安装。");break;
    case "eject":ejectDisk();break;
    case "empty":
      if(!childrenOf("trash").length) return toast("废纸篓已经是空的。");
      dialog("清倒废纸篓？","将永久删除练习室废纸篓中的全部项目。","清倒",()=>{
        const trash=entries().filter(([key])=>trashed(key));
        for(const [key] of trash)delete data.files[key];
        resetSelection();syncFiles();pruneShots();signal("empty");
      });break;
    case "selectall":selectFiles(win,contents(win).map(([key])=>key));break;
    case "copyPath":copyFilePath(ids);break;
    case "copy":
      if(!data.files[id])return toast("先选中一个练习文件。");
      clip=[...ids];recordClip({ids:clip,selected:true,text:ids.map(key=>virtualItem(key)?.name).join("、")});toast("已拷贝 "+ids.length+" 项");signal("copy",id);break;
    case "duplicate":if(f)transfer(ids,f.parent,true,win);break;
    case "paste":case "movehere":
      if(!clip)return toast("请先按 ⌘C 拷贝文件。");
      transfer(clip,currentDir(win),action==="paste",win);break;
    case "undo":case "redo":undoChange(action==="redo");break;
    default:return finderTools(action,arg,win,ids);
  }
  return true;
}
let dragged=[];
document.addEventListener("dragstart",e=>{
  if(e.target.closest(".disk-app")){
    e.dataTransfer.setData("text/plain","随行时钟.app");
    e.dataTransfer.effectAllowed="copy";
    return;
  }
  const el=e.target.closest(".item");
  if(!el?.dataset.id)return;
  const w=getWin(el);
  if(selectionWin!==(w||null)||!chosen.includes(el.dataset.id))selectFiles(w||null,[el.dataset.id]);
  dragged=chosen.slice();
  e.dataTransfer.effectAllowed="copyMove";
  e.dataTransfer.setData("text/plain",virtualItem(dragged[0]).name);
});
function dropLocation(target) {
  const el=target.closest("[data-id],[data-dir],#desktop,[data-do^='go:'],[data-do='bin'],[data-do='downloads'],[data-do^='dockFile:']");
  if(!el)return;
  let dir=el.dataset.dir||el.dataset.do?.split(":")[1]||"desktop";
  if(el.dataset.id)dir=el.dataset.id;
  if(el.dataset.do==="bin")dir="trash";
  if(el.dataset.do==="downloads")dir="downloads";
  if(dir==="trash"||targetFolder(dir))return {dir,el};
}
function clearDrop(){
  $$(".drop-target").forEach(el=>el.classList.remove("drop-target"));
}
document.addEventListener("dragover",e=>{
  e.preventDefault();
  clearDrop();
  if(dragged.length&&favoriteDrop(e)){
    e.dataTransfer.dropEffect="copy";
    e.target.closest(".favorites-list").classList.add("drop-target");
    return;
  }
  if(modalType==="disk"&&e.target.closest(".install-target")){
    e.target.closest(".install-target").classList.add("drop-target");
    e.dataTransfer.dropEffect="copy";
    return;
  }
  const receiver=e.target.closest("[data-receiver]");
  if(receiver&&dragged.length){
    e.dataTransfer.dropEffect="copy";
    receiver.classList.add("drop-target");
    return;
  }
  if(canOpenDrop(e.target,dragged)){e.dataTransfer.dropEffect="copy";e.target.closest("button").classList.add("drop-target");return;}
  if(e.target.closest(".terminal-screen")&&dragged.length){
    e.dataTransfer.dropEffect="copy";return;
  }
  const where=dropLocation(e.target);
  if(!dragged.length||!where){cancelSpring();return;}
  springOver(where);
  e.dataTransfer.dropEffect=copyOnDrop(dragged,where.dir,e)?"copy":"move";
  where.el.classList.add("drop-target");
});
document.addEventListener("drop",e=>{
  e.preventDefault();cancelSpring();
  if(modalType==="disk"&&e.target.closest(".install-target")&&e.dataTransfer.getData("text/plain")==="随行时钟.app")return installClock();
  if(canOpenDrop(e.target,dragged)){
    const ids=dragged;dragged=[];
    clearDrop();for(const id of ids)openItem(id,null);
    return;
  }
  if(dragged.length&&favoriteDrop(e)){
    addFavorite(dragged);dragged=[];clearDrop();return;
  }
  const terminal=e.target.closest(".terminal-screen");
  if(terminal&&dragged.length){
    insertTerminalPaths(getWin(terminal),dragged);dragged=[];clearDrop();return;
  }
  const receiver=e.target.closest("[data-receiver]");
  if(receiver&&dragged.length){
    const ids=dragged;
    dragged=[];clearDrop();
    sendToDevice(ids,receiver.dataset.receiver);
    return;
  }
  const where=dropLocation(e.target);
  if(where?.dir==="trash"&&dragged.includes("clockDisk"))ejectDisk();
  else if(where&&e.altKey&&(e.ctrlKey||e.metaKey))makeAliases(dragged,where.dir,getWin(where.el)||null);
  else if(where?.dir==="desktop"&&dragged.length&&!e.altKey&&dragged.every(id=>data.files[id]?.parent==="desktop")){
    positionFiles(dragged,e);
  }else if(dragged.length&&where){
    const point=where.el===desktop?{clientX:e.clientX,clientY:e.clientY}:null;
    transfer(dragged,where.dir,copyOnDrop(dragged,where.dir,e),getWin(where.el)||null,point);
  }
  dragged=[];clearDrop();
});
document.addEventListener("dragend",()=>{dragged=[];clearDrop();cancelSpring();});

let suppressPeek=false;
function dragSelection(e,w){
  const box=document.createElement("div");
  box.className="marquee";
  const candidates=$$(".item[data-id]",fileRoot(w)).map(el=>[el.dataset.id,el.getBoundingClientRect()]);
  const bounds=e.target.getBoundingClientRect();
  drag(e,(dx,dy)=>{
    if(!box.isConnected){
      if(Math.abs(dx)+Math.abs(dy)<4)return;
      suppressPeek=true;
      document.body.append(box);
    }
    const x=clamp(e.clientX+dx,bounds.left,bounds.right),y=clamp(e.clientY+dy,bounds.top,bounds.bottom);
    const left=Math.min(x,e.clientX),top=Math.min(y,e.clientY);
    const right=Math.max(x,e.clientX),bottom=Math.max(y,e.clientY);
    Object.assign(box.style,{left:left+"px",top:top+"px",width:right-left+"px",height:bottom-top+"px"});
    const ids=candidates.filter(([,r])=>r.left<right&&r.right>left&&r.bottom>top&&r.top<bottom).map(([id])=>id);
    selectFiles(w,ids);
  },()=>{box.remove();setTimeout(()=>suppressPeek=false,0);});
}

// A simulated archive holds snapshots of the selected items, independent of later edits.
function compressFiles(ids,w){
  const roots=rootsOf(ids);
  if(!roots.length)return;
  const dest=data.files[roots[0]].parent;
  if(!targetFolder(dest)||roots.some(id=>data.files[id].parent!==dest))return toast("请选择同一文件夹里的练习文件。");
  const packed=entries().filter(([id])=>parents(id).some(key=>roots.includes(key)));
  if(packed.some(([,f])=>f.kind==="zip"))return toast("请选择还没有压缩的文件。");
  const base=roots.length>1?"归档":data.files[roots[0]].name;
  const id=addFile(dest,base+".zip","zip",{packed:structuredClone(packed),roots});
  selectFiles(w,[id]);signal("zip",roots.length);
}
function unpack(id,w){
  const f=data.files[id],base=f.name.replace(/\.zip$/i,"");
  checkpoint();
  let dest=f.parent;
  const multi=f.roots.length>1;
  if(multi){
    dest=uid();
    data.files[dest]={parent:f.parent,name:uniqueName(base,f.parent),kind:"folder"};
  }
  const keys=new Map(f.packed.map(([key])=>[key,uid()]));
  for(const [key,old] of f.packed){
    const parent=keys.get(old.parent)||dest;
    data.files[keys.get(key)]={...old,parent,name:uniqueName(old.name,parent),date:Date.now()};
  }
  syncFiles();selectFiles(w||null,[multi?dest:keys.get(f.roots[0])]);signal("unzip",f.roots.length,id);
}
function ejectDisk(){
  if(!data.mounted)return;
  if(modalType==="disk")closeModal();
  data.mounted=false;
  delete data.positions.clockDisk;
  syncFiles();signal("eject");
}
function mountDisk(){
  if(!data.mounted){data.mounted=true;syncFiles();}
  overlay("disk",`<section class="glass">
   <header>${button("dismiss","关闭","x")}<b>随行时钟</b><span class="grow"></span>${button("eject","推出磁盘映像","chevron-up","推出")}</header>
   <div class="install-row"><div class="disk-app" draggable="true">${art("clock",78)}随行时钟</div>
    ${icon("arrow-right",36)}
    <button class="install-target" data-do="inspectApplications">${art("folder",84)}应用程序</button></div>
    <p>拖动左侧的时钟到右侧文件夹，完成模拟安装。</p></section>`);
  if(isInstalled("clock"))$(".disk p",shade).textContent="随行时钟已安装。可以推出磁盘映像。";
  signal("mount");
}
function installClock(){
  if(modalType!=="disk")return;
  if(!availableApps().includes("clock")){
    checkpoint();
    data.files.travelclock={name:"随行时钟",app:"clock",kind:"app",parent:"apps",date:Date.now()};
    syncFiles();
  }
  clearDrop();
  $(".disk p",shade).textContent="已拷贝到「应用程序」。点右上角「推出」收起磁盘映像。";
  signal("install");
}

