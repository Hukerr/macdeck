"use strict";

function bookmarkName(key){
  return data.bookmarkNames?.[key]||siteDetails(key)?.title||"网页";
}
function bookmarkLocation(key){
  const folder=data.bookmarkLocations?.[key];
  return data.bookmarkFolders?.some(f=>f.id===folder)?folder:"root";
}
function bookmarkLibrary(s){
  function rows(id){
    return data.bookmarks.filter(key=>bookmarkLocation(key)===id).map(key=>{
      const site=siteDetails(key);
      if(!site)return "";
      const title=bookmarkName(key);
      return `<div draggable="true" class="bookmark-row" data-web-bookmark="${esc(key)}">
        ${button("visit:"+key,title,site.glyph,"<span>"+esc(title)+"</span>","side")}
        ${button("forget:"+key,"删除书签","x")}</div>`;
    }).join("");
  }
  const folders=(data.bookmarkFolders||[]).map(folder=>{
    const hidden=s.foldBookmarks?.includes(folder.id);
    return `<div class="bookmark-branch"><button class="side" data-do="toggleBookFolder:${folder.id}" aria-expanded="${!hidden}">
      ${icon(hidden?"chevron-right":"chevron-down",12)}${icon("folder",15)}<span>${esc(folder.name)}</span></button>
      ${hidden?"":rows(folder.id)}</div>`;
  }).join("");
  return `<header><b>我的书签</b>${button("newBookFolder","新建书签文件夹","folder-plus")}</header>
    <div class="bookmark-tree">${folders}${rows("root")}</div>`;
}
function renameBookmark(w,id){
  dialog("重新命名书签","网址会保留。","完成",name=>{
    (data.bookmarkNames??={})[id]=name;
    draw(w);save();signal("bookName",id);
  },bookmarkName(id),"safari");
}
function editBookFolder(w,id){
  const folder=data.bookmarkFolders?.find(f=>f.id===id);
  dialog(folder?"重新命名书签文件夹":"新建书签文件夹","书签","完成",name=>{
    if(folder)folder.name=name;
    else{
      id=uid();
      (data.bookmarkFolders??=[]).push({id,name});
    }
    w.state.panel="bookmarks";draw(w);save();signal("bookFolder",id);
  },folder?.name||"未命名文件夹","safari");
}
function moveBookmark(w,key,id){
  if(!data.bookmarks.includes(key))return;
  if(id!=="root"&&!data.bookmarkFolders?.some(g=>g.id===id))return;
  (data.bookmarkLocations??={})[key]=id;
  if(w.state.foldBookmarks)w.state.foldBookmarks=w.state.foldBookmarks.filter(fid=>fid!==id);
  draw(w);save();signal("bookMoved",key,id);
}
function bookmarkAction(w,action,arg){
  const s=w.state;
  switch(action){
    case "newBookFolder":editBookFolder(w);break;
    case "nameBookFolder":editBookFolder(w,arg);break;
    case "removeBookFolder":
      dialog("移除书签文件夹？","其中的网站会移回「我的书签」。","移除",()=>{
        for(const id of data.bookmarks)if(data.bookmarkLocations?.[id]===arg)delete data.bookmarkLocations[id];
        data.bookmarkFolders=data.bookmarkFolders.filter(folder=>folder.id!==arg);
        draw(w);save();
      },null,"safari");break;
    case "bookMove":moveBookmark(w,w.contextBookmark,arg);break;
    case "bookRename":renameBookmark(w,arg);break;
    case "toggleBookFolder":{
      const closed=new Set(s.foldBookmarks);
      if(closed.has(arg))closed.delete(arg);else closed.add(arg);
      s.foldBookmarks=[...closed];draw(w);
      const btn=$("[data-do='toggleBookFolder:"+arg+"']",w.el);
      btn?.focus({preventScroll:true});
      signal("bookOpen",closed.has(arg)?"closed":"open",arg);break;
    }
    case "openBookFolder":{
      const keys=data.bookmarks.filter(id=>bookmarkLocation(id)===arg);
      for(const key of keys)s.browser.push(safariTab(key));
      if(keys.length){s.slot=s.browser.length-keys.length;s.overview=false;draw(w);signal("openBookFolder",arg,keys);}
      else toast("这个文件夹还是空的。");
      break;
    }
    case "webBackTo":{
      const tab=s.browser[s.slot];
      tab.index=clamp(Number(arg),0,tab.history.length-1);tab.reader=false;
      const session=webTabs.get(tab);
      if(session)dropWeb(session);
      draw(w);signal("webBackTo",tabSite(tab));break;
    }
    default:return false;
  }
  return true;
}
function bookmarkKey(w,field,key){
  const tree=field.closest(".bookmark-tree");
  if(!tree)return false;
  const buttons=$$(".side",tree);
  const index=buttons.indexOf(field);
  if(["arrowdown","arrowup"].includes(key)){
    buttons[clamp(index+(key==="arrowdown"?1:-1),0,buttons.length-1)]?.focus();
    return true;
  }
  const [action,arg]=field.dataset.do.split(":");
  if(action==="visit"&&key==="enter"){renameBookmark(w,arg);return true;}
  if(action==="toggleBookFolder"){
    const expanded=field.getAttribute("aria-expanded")==="true";
    if(key==="arrowleft"&&expanded||key==="arrowright"&&!expanded){field.click();return true;}
  }
  if(key===" "){field.click();return true;}
  return false;
}
document.addEventListener("contextmenu",event=>{
  const row=event.target.closest("[data-do^='toggleBookFolder:'],[data-web-bookmark]");
  if(!row)return;
  event.preventDefault();event.stopImmediatePropagation();
  const w=getWin(row);focusWin(w);
  const key=row.dataset.webBookmark;
  if(key){
    w.contextBookmark=key;
    const destinations=[{id:"root",name:"我的书签"},...(data.bookmarkFolders||[])].filter(f=>bookmarkLocation(key)!==f.id);
    menuAt(event.clientX,event.clientY,[["visitNew:"+key,"在新标签页中打开"],["bookRename:"+key,"重新命名","Return"],
      ["toggleFavoriteSite:"+key,favoriteSites().includes(key)?"从个人收藏移除":"添加到个人收藏"],
      ...destinations.map(f=>["bookMove:"+f.id,"移至「"+f.name+"」"]),null,["forget:"+key,"删除书签"]]);
  }else{
    const id=row.dataset.do.split(":")[1];
    menuAt(event.clientX,event.clientY,[["openBookFolder:"+id,"在新标签页中打开全部"],["nameBookFolder:"+id,"重新命名"],["removeBookFolder:"+id,"移除文件夹…"]]);
  }
},true);
document.addEventListener("dragstart",event=>{
  const row=event.target.closest("[data-web-bookmark]");
  if(!row)return;
  event.dataTransfer.setData("application/x-mac-bookmark",row.dataset.webBookmark);
  event.dataTransfer.effectAllowed="move";
});
function bookmarkDrop(event){
  const target=event.target.closest("[data-do^='toggleBookFolder:'],.safari-side [data-do='spanel:bookmarks']");
  if(!target||!event.dataTransfer.types.includes("application/x-mac-bookmark"))return;
  event.preventDefault();event.dataTransfer.dropEffect="move";
  if(event.type==="drop"){
    const dest=target.dataset.do.split(":")[1];
    moveBookmark(getWin(target),event.dataTransfer.getData("application/x-mac-bookmark"),dest==="bookmarks"?"root":dest);
  }else target.classList.add("drop-target");
}
document.addEventListener("dragover",bookmarkDrop);
document.addEventListener("drop",bookmarkDrop);
document.addEventListener("dragleave",event=>event.target.closest("[data-do^='toggleBookFolder:']")?.classList.remove("drop-target"));

function historyMenu(w,anchor,showURL){
  const tab=w.state.browser[w.state.slot];
  const back=anchor.dataset.do==="sprev";
  const choices=[];
  const step=back?-1:1;
  for(let i=tab.index+step;i>=0&&i<tab.history.length;i+=step){
    const id=tab.history[i],site=siteDetails(id);
    const title=id==="home"?"起始页":site?.title||id;
    const address=webUrl(id)||(site?id+".mac":title);
    choices.push(["webBackTo:"+i,showURL?address:title]);
  }
  if(!choices.length)return;
  menuFor(anchor,choices);
  signal("historyMenu",back?"back":"forward");
}
document.addEventListener("pointerdown",event=>{
  const anchor=event.target.closest(".safari [data-do=sprev],.safari [data-do=snext]");
  if(!anchor||anchor.disabled||event.button!==0)return;
  const timer=setTimeout(()=>{
    if(!anchor.isConnected)return;
    anchor.dataset.closing="true";
    historyMenu(getWin(anchor),anchor,event.altKey);
  },420);
  function stop(){
    clearTimeout(timer);
    setTimeout(()=>delete anchor.dataset.closing,0);
    window.removeEventListener("pointerup",stop);
    window.removeEventListener("pointercancel",stop);
  }
  window.addEventListener("pointerup",stop);
  window.addEventListener("pointercancel",stop);
});
document.addEventListener("contextmenu",event=>{
  const target=event.target.closest(".safari [data-do=sprev],.safari [data-do=snext]");
  if(!target||target.disabled)return;
  event.preventDefault();event.stopImmediatePropagation();historyMenu(getWin(target),target,event.altKey);
});
