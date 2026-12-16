"use strict";

const fileColumns={
  name:["名称",190],date:["修改日期",105],size:["大小",85],kind:["种类",98],
  added:["添加日期",105],opened:["上次打开日期",118],tag:["标签",108],comment:["注释",160],extension:["扩展名",78]
};
const usualColumns=["date","size","kind"];
function folderSettings(w){
  const key=w?currentDir(w):"desktop";
  return data.folderSettings?.[key]||{};
}
function displayPrefs(w){
  const view=w?.state.view||"icons";
  return folderSettings(w).views?.[view]||data.defaultViews?.[view]||{};
}
function editDisplayPrefs(w){
  const dir=w?currentDir(w):"desktop",view=w?.state.view||"icons";
  data.folderSettings??={};
  const record=data.folderSettings[dir]??={};
  record.views??={};
  return record.views[view]??=structuredClone(data.defaultViews?.[view]||{});
}
function applyFolderPrefs(w){
  const t=tabOf(w),dir=currentDir(w);
  if(t.configuredDir===dir&&w.currentTab===t)return;
  if(t.configuredDir&&t.configuredDir!==dir)delete t.group;
  w.currentTab=t;t.configuredDir=dir;
  const own=folderSettings(w);
  const ancestor=parents(dir).slice(0,-1).reverse().map(key=>data.folderSettings?.[key]).find(record=>record?.browse&&record.view);
  const forced=own.always?own.view:ancestor?.view;
  const view=forced||t.view||w.state.view||"icons";
  w.state.view=Object.hasOwn(finderViews,view)?view:"icons";
  const prefs=displayPrefs(w);
  if(prefs.sortKey!=null){
    w.state.sortKey=prefs.sortKey;w.state.descending=!!prefs.descending;
  }else if(w.usedFolderSort){
    delete w.state.sortKey;delete w.state.descending;
  }
  w.usedFolderSort=prefs.sortKey!=null;
  if(prefs.group!=null)t.group=prefs.group;
}
function iconSizeFor(w){
  if(!w)return data.desktopIconSize||63;
  return displayPrefs(w).iconSize||data.prefs.iconSize||60;
}
function tableColumns(w){
  return displayPrefs(w).columns||usualColumns;
}
function listHeader(w){
  return `<div class="filehead">${["name",...tableColumns(w)].map(key=>{
    const arrow=w.state.sortKey===key?(w.state.descending?" ⌄":" ⌃"):"";
    return `<button data-do="sort:${key}" data-column="${key}" draggable="${key!=="name"}">
      <span>${fileColumns[key][0]}${arrow}</span><i class="resize-column" role="separator" aria-label="调整${fileColumns[key][0]}栏宽"></i></button>`;
  }).join("")}</div>`;
}
function sizeText(bytes){
  return fileSize({kind:"zip",bytes});
}
function folderTotal(dir){
  let bytes=0,count=0;
  for(const [id,f] of entries()){
    if(!parents(f.parent).includes(dir))continue;
    count++;bytes+=fileBytes(f)||0;
  }
  return {bytes,count};
}
function listValues(w,id,f){
  const prefs=displayPrefs(w);
  return tableColumns(w).map(key=>{
    let value;
    if(key==="kind")value=fileType(f);
    else if(key==="size")value=f.kind==="folder"&&prefs.folderSizes?sizeText(folderTotal(id).bytes):fileSize(f);
    else if(key==="tag")value=fileTagIds(f).map(tagName).join("、");
    else if(key==="extension")value=f.kind==="folder"?"":fileExtension(f.name);
    else if(key==="comment")value=f.comment;
    else{
      const time=f[key]||(key==="added"&&f.date);
      if(time){
        const date=new Date(time),days=daysBetween(today(date),today());
        value=prefs.relative&&days>=0&&days<=1?["今天","昨天"][days]+" "+date.toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"}):date.toLocaleDateString("zh-CN");
      }
    }
    return `<span data-column="${key}" title="${esc(value||"")}">${esc(value||"—")}</span>`;
  }).join("");
}
function itemDescription(id,file){
  if(file.kind==="folder")return folderItems(id).length+" 项";
  return dimensions(file)||fileSize(file);
}
function applyListWidths(w){
  const area=$(".filearea.list",w.el);
  if(!area)return;
  const {columns,widths={}}=displayPrefs(w);
  if(!columns&&!Object.keys(widths).length)return;
  const visible=tableColumns(w);
  const sizes=visible.map(key=>widths[key]||fileColumns[key][1]);
  const name=widths.name||193;
  const extra=sizes.reduce((sum,width)=>sum+width,0);
  area.classList.add("custom-list");
  area.style.setProperty("--layout",["24px","minmax("+Math.max(42,name-88)+"px,1fr)","37px",...sizes.map(n=>n+"px")].join(" "));
  area.style.setProperty("--list-min",name+extra+visible.length+3+"px");
}
function applyViewStyle(w){
  const area=$(".filearea",w.el);
  if(!area)return;
  const prefs=displayPrefs(w);
  area.style.setProperty("--thumb-size",iconSizeFor(w)+"px");
  area.style.setProperty("--name-size",(prefs.textSize||12.5)+"px");
  area.style.setProperty("--view-gap",(prefs.gridGap??22)+"px");
  if(prefs.columnWidth)area.style.setProperty("--col-size",prefs.columnWidth+"px");
  area.classList.toggle("name-right",!!prefs.rightLabels);
  area.classList.toggle("has-info",!!prefs.info);
  area.classList.toggle("show-gallery-names",!!prefs.names);
  area.classList.toggle("wide-rows",!!prefs.largeRows);
  area.classList.toggle("no-thumbnails",!!prefs.noThumbnails);
  if(prefs.background)area.dataset.background=prefs.background;
  applyListWidths(w);
}
function updateFolderWindows(w){
  const scroll=$(".filearea",w.el)?.scrollTop;
  draw(w);
  const area=$(".filearea",w.el);
  if(area&&scroll)area.scrollTop=scroll;
  save();
}
function toggleTableColumn(w,key,show){
  const prefs=editDisplayPrefs(w);
  const columns=new Set(tableColumns(w));
  const add=show??!columns.has(key);
  if(add)columns.add(key);else columns.delete(key);
  prefs.columns=[...columns];
  updateFolderWindows(w);signal("columnVisible",key,add);
}
function columnMenu(w,event){
  const columns=tableColumns(w);
  menuAt(event.clientX,event.clientY,Object.entries(fileColumns).slice(1).map(([id,[name]])=>
    ["listColumn:"+id,(columns.includes(id)?"✓　":"　　")+name]));
  signal("columnsMenu");
}
document.addEventListener("contextmenu",e=>{
  const header=e.target.closest(".finder .filehead");
  if(!header)return;
  e.preventDefault();e.stopImmediatePropagation();
  const w=getWin(header);
  focusWin(w);columnMenu(w,e);
},true);
document.addEventListener("pointerdown",event=>{
  const handle=event.target.closest(".resize-column,.file-column-grip");
  if(!handle||event.button!==0)return;
  event.preventDefault();event.stopImmediatePropagation();
  handle.setPointerCapture(event.pointerId);
  const w=getWin(handle);
  focusWin(w);
  const area=$(".filearea",w.el),column=handle.parentElement;
  const prefs=editDisplayPrefs(w),key=column.dataset.column,width=column.offsetWidth;
  let moved=false;
  drag(event,dx=>{
    if(Math.abs(dx)<2&&!moved)return;
    moved=true;
    if(!key){
      prefs.columnWidth=clamp(width+dx,125,500);
      area.style.setProperty("--col-size",prefs.columnWidth+"px");
    }else{
      prefs.widths??={};
      prefs.widths[key]=clamp(width+dx,key==="name"?110:55,620);
      applyListWidths(w);
    }
  },()=>{
    if(moved){save();signal("columnWidth",key||"folder");}
  });
},true);
document.addEventListener("click",event=>{
  if(event.target.closest(".resize-column,.file-column-grip")){
    event.preventDefault();event.stopImmediatePropagation();
  }
},true);
document.addEventListener("dblclick",event=>{
  const grip=event.target.closest(".resize-column,.file-column-grip");
  if(!grip)return;
  const w=getWin(grip),key=grip.parentElement.dataset.column;
  const prefs=editDisplayPrefs(w);
  if(!key)delete prefs.columnWidth;
  else{
    const list=key==="name"?$$(".list .filename",w.el):$$(".list .item [data-column='"+key+"']",w.el);
    const canvas=document.createElement("canvas"),context=canvas.getContext("2d");
    context.font=getComputedStyle(list[0]||grip).font;
    let length=0;
    for(const cell of list)length=Math.max(length,context.measureText(cell.textContent).width);
    (prefs.widths??={})[key]=clamp(Math.ceil(length)+(key==="name"?95:22),key==="name"?110:65,550);
  }
  updateFolderWindows(w);signal("fitColumn",key||"folder");
});
let movingHeader;
document.addEventListener("dragstart",event=>{
  const button=event.target.closest(".filehead [data-column]");
  if(!button||button.dataset.column==="name")return;
  movingHeader=button;
  event.dataTransfer.setData("application/x-finder-column",button.dataset.column);
  event.dataTransfer.effectAllowed="move";
});
document.addEventListener("dragend",()=>movingHeader=null);
function dropTableColumn(event){
  if(!movingHeader)return;
  event.preventDefault();event.stopImmediatePropagation();
  const target=event.target.closest(".filehead [data-column]");
  if(!target||getWin(target)!==getWin(movingHeader)||target===movingHeader)return;
  event.dataTransfer.dropEffect="move";
  if(event.type==="dragover")return;
  const w=getWin(target),columns=[...tableColumns(w)];
  const key=movingHeader.dataset.column;
  const dest=Math.max(0,columns.indexOf(target.dataset.column));
  columns.splice(columns.indexOf(key),1);columns.splice(dest,0,key);
  editDisplayPrefs(w).columns=columns;movingHeader=null;
  updateFolderWindows(w);signal("columnOrder",key);
}
document.addEventListener("dragover",dropTableColumn,true);
document.addEventListener("drop",dropTableColumn,true);
function showFinderOptions(w){
  const view=w?.state.view||"icons",name=finderViews[view][0];
  const options=w?folderSettings(w):{},prefs=w?displayPrefs(w):{};
  const check=(key,title,checked)=>`<label><input type="checkbox" name="${key}" ${checked?"checked":""}>${title}</label>`;
  const range=(key,label,min,max,value)=>`<label>${label}<input type="range" min="${min}" max="${max}" name="${key}" value="${value}"><output>${value}</output></label>`;
  let body=range("iconSize","图标大小",32,96,iconSizeFor(w));
  if(w){
    body=view==="icons"?body+range("gridGap","网格间距",4,55,prefs.gridGap??22)+
      check("rightLabels","标签位置在右侧",prefs.rightLabels)+check("info","显示项目简介",prefs.info)+
      `<label>背景<select name="background">${optionsMarkup([["","默认"],["sand","暖米色"],["blue","浅蓝色"],["sage","鼠尾草绿"]],prefs.background||"")}</select></label>`:"";
    if(view==="list")body=check("relative","使用相对日期",prefs.relative)+check("folderSizes","计算所有大小",prefs.folderSizes)+check("largeRows","使用大图标",prefs.largeRows)+
      `<fieldset><legend>显示栏</legend>${Object.entries(fileColumns).slice(1).map(([id,[title]])=>check("column-"+id,title,tableColumns(w).includes(id))).join("")}</fieldset>`;
    if(view==="columns")body=range("columnWidth","分栏宽度",125,440,prefs.columnWidth||184);
    if(view==="gallery")body=check("names","显示文件名",prefs.names)+range("iconSize","缩略图大小",42,88,iconSizeFor(w));
    body=check("always","始终以"+name+"显示方式打开",options.always&&options.view===view)+
      check("browse","以"+name+"显示方式浏览子文件夹",options.browse&&options.view===view)+
      `<label>排序方式<select name="sortKey">${optionsMarkup([["","无"],["name","名称"],...Object.entries(groupNames)],w.state.sortKey||"")}</select></label>`+
      (["list","icons"].includes(view)?`<label>分组方式<select name="group">${optionsMarkup([["","无"],...Object.entries(groupNames)],currentGroup(w))}</select></label>`:"")+
      body+`<label>文字大小<select name="textSize">${optionsMarkup([10,11,12,12.5,13,14,16,18].map(n=>[n,n+" 磅"]),prefs.textSize||12.5)}</select></label>`+
      (view==="gallery"?"":check("noThumbnails","显示图标预览",!prefs.noThumbnails));
  }
  overlay("folder-display",`<section class="sheet glass" role="dialog" aria-label="显示选项">
    <header>${button("dismiss","关闭","x")}<b>${esc(w?placeName(currentDir(w)):"桌面")}</b></header>
    <div class="display-panel scroll">${body}</div>
    <footer>${w&&view!=="columns"?button("viewDefault","用作默认","","用作默认","soft"):""}${button("dismiss","完成","","完成","primary")}</footer></section>`);
  $(".display-panel",shade).oninput=e=>{
    const field=e.target,key=field.name;
    if(!key)return;
    let value=field.type==="checkbox"?field.checked:field.type==="range"||key==="textSize"?Number(field.value):field.value;
    if(field.type==="range")field.nextElementSibling.textContent=value;
    if(!w){
      data.desktopIconSize=value;syncFiles();signal("displayValue",key,value);return;
    }
    if(key.startsWith("column-"))return toggleTableColumn(w,key.slice(7),value);
    const record=editDisplayPrefs(w);
    if(key==="always"||key==="browse")Object.assign(folderSettings(w),{view,[key]:value});
    else{
      if(key==="noThumbnails")value=!value;
      if(key==="sortKey"){
        w.state.sortKey=value;
        record.descending=w.state.descending=false;
        w.usedFolderSort=true;
      }
      if(key==="group")tabOf(w).group=value;
      record[key]=value;
    }
    updateFolderWindows(w);signal("displayValue",key,value);
  };
  signal("displayOptions",view);
}
function finderViewAction(action,arg,w){
  if(action==="showOptions"){showFinderOptions(w?.app==="finder"?w:null);return true;}
  if(w?.app!=="finder")return false;
  if(action==="listColumn"){toggleTableColumn(w,arg);return true;}
  if(action==="viewDefault"){
    (data.defaultViews??={})[w.state.view]=structuredClone(displayPrefs(w));
    save();toast("已设为"+finderViews[w.state.view][0]+"显示的默认选项。");signal("viewDefault",w.state.view);return true;
  }
  return false;
}

const libraryChildren=["support","caches","preferences"];
function enclosingFolder(id){
  if(id==="studio")return "network";
  if(id==="workshare")return "studio";
  if(libraryChildren.includes(id))return "library";
  if(id==="utilities")return "apps";
  if(id==="home"||id==="drive")return "drive";
  return data.files[id]?.parent||"home";
}
function goLocations(){
  const ids=["recent","home","desktop","documents","downloads","pictures","movies","musicFiles","cloud","apps","utilities","drive","network","airdrop","trash"];
  if(optionVisible)ids.splice(5,0,"library");
  const shortcuts={network:"⇧⌘K",home:"⇧⌘H",utilities:"⇧⌘U",downloads:"⌥⌘L",apps:"⇧⌘A",desktop:"⇧⌘D",documents:"⇧⌘O",recent:"⇧⌘F",cloud:"⇧⌘I",drive:"⇧⌘C",airdrop:"⇧⌘R"};
  return ids.map(id=>["go:"+id,placeName(id),shortcuts[id]]);
}
let optionVisible=false;
function toggleLibraryMenu(state){
  if(state===optionVisible)return;
  optionVisible=state;
  if(popupType==="bar"&&pop.dataset.menu==="go"){
    pop.innerHTML=menuMarkup(menus("go"));
    if(state)signal("showLibraryMenu");
  }
}
window.addEventListener("keydown",e=>{if(e.key==="Alt")toggleLibraryMenu(true);},true);
window.addEventListener("keyup",e=>{if(e.key==="Alt")toggleLibraryMenu(false);},true);
window.addEventListener("blur",()=>toggleLibraryMenu(false));
function pathTrail(w){
  const selected=savedSelection(w);
  const id=selected.length===1?selected[0]:null;
  const file=id&&data.files[id];
  const dir=file?file.parent:currentDir(w);
  const parts=parents(dir);
  if(["desktop","documents","downloads","pictures","musicFiles","movies","publicFiles","library"].includes(parts[0]))parts.unshift("home");
  if(parts[0]==="utilities")parts.unshift("apps");
  if(parts[0]==="workshare")parts.unshift("studio");
  if(!["drive","recent","airdrop","trash","studio","network"].includes(parts[0])&&!data.smart?.[dir]&&tagIndex(dir)<0)parts.unshift("drive");
  const items=parts.map(key=>button("pathFolder:"+key,placeName(key),"",esc(placeName(key)),"path-part"));
  if(file)items.push(button("pathFile:"+id,file.name,"",esc(displayName(file)),"path-part leaf-path"));
  return items.join(icon("chevron-right",11));
}
function refreshPathTrail(w){
  const crumbs=$(".crumbs",w.el);
  if(!crumbs)return;
  crumbs.innerHTML=pathTrail(w);
  crumbs.scrollLeft=crumbs.scrollWidth;
}
function finderPathAction(action,id,w){
  if(action==="hiddenItems"){
    data.prefs.showHidden=!data.prefs.showHidden;
    syncFiles();signal("hiddenItems",data.prefs.showHidden?"show":"hide");return true;
  }
  if(w?.app!=="finder")return false;
  if(action==="pathFolder"){go(w,id);return true;}
  if(action==="pathFile"){openItem(id,w);return true;}
  if(action==="copyBreadcrumb"){copyFilePath([id]);return true;}
  return false;
}
document.addEventListener("contextmenu",event=>{
  const part=event.target.closest(".finder .crumbs .path-part");
  if(!part)return;
  event.preventDefault();event.stopImmediatePropagation();
  const [action,id]=part.dataset.do.split(":");
  const folder=action==="pathFolder";
  const menu=[[action+":"+id,"打开"],...(folder?[["openPlaceTab:"+id,"在新标签页中打开"],["openPlaceWindow:"+id,"在新窗口中打开"]]:[]),
    null,["copyBreadcrumb:"+id,"将「"+placeName(id)+"」拷贝为路径名称"]];
  focusWin(getWin(part));menuAt(event.clientX,event.clientY,menu);
});
function updateFinderResults(){
  for(const win of wins.values()){
    if(win.app!=="finder")continue;
    if(!finderSearchModel(win)&&!data.smart?.[currentDir(win)]&&currentDir(win)!=="recent")continue;
    const area=$(".filearea",win.el);
    if(!area||$(".rename",area))continue;
    const tab=tabOf(win);
    const shown=new Set(contents(win).map(([id])=>id));
    tab.selected=(tab.selected||[]).filter(id=>shown.has(id));
    if(win===selectionWin)chosen=tab.selected;
    const scroll=area.scrollTop;
    area.innerHTML=fileList(win);
    area.scrollTop=scroll;
    refreshInspector(win);indexFinderSearch(win);
  }
}
let fileUpdateTimer;
function refreshAfterEditing(){
  const owner=data;
  clearTimeout(fileUpdateTimer);
  fileUpdateTimer=setTimeout(()=>{if(owner===data)updateFinderResults();},125);
}

