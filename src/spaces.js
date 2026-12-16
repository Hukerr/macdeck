"use strict";

// Normal desktops have persistent identifiers. Full-screen and Split View spaces are temporary slots.
let desktopSlots=[null,"main"];
const desktopLimit=16;
function startSpaces(){
  data.desktopOrder??=["main"];
  desktopSlots=[null,...data.desktopOrder];
  spaces=data.desktopOrder.length;
  space=Math.max(1,desktopSlots.indexOf(data.selectedDesktop));
}
function restoreSpaces(record){
  space=record.space;spaces=record.spaces;
  if(record.desktopSlots){desktopSlots=[...record.desktopSlots];return;}
  desktopSlots=[null];
  for(let i=1;i<=spaces;i++){
    const full=[...wins.values()].some(w=>immersed(w)&&w.space===i);
    desktopSlots.push(full?null:i===1?"main":uid());
  }
  data.desktopOrder=desktopSlots.filter(Boolean);
}
function ordinaryDesktop(number=space){
  if(desktopSlots[number])return number;
  const resident=[...wins.values()].find(w=>w.space===number&&immersed(w));
  return resident?.homeSpace||1;
}
function desktopKey(number=space){
  return desktopSlots[ordinaryDesktop(number)]||"main";
}
function addDesktop(){
  if(data.desktopOrder.length>=desktopLimit)return;
  const id=uid();
  data.desktopOrder.push(id);
  desktopSlots.push(id);
  spaces++;
  if(!data.prefs.sameWall){
    data.workspaceWalls??={};
    data.workspaceWalls[id]=currentWall();
  }
  save();
  return spaces;
}
function forgetDesktop(number){
  const [id]=desktopSlots.splice(number,1);
  if(!id)return;
  data.desktopOrder=data.desktopOrder.filter(key=>key!==id);
  delete data.workspaceWalls?.[id];
  if(data.desktopOrder.length===1){
    data.prefs.wall=data.workspaceWalls?.[data.desktopOrder[0]]||data.prefs.wall;
    data.workspaceWalls={};
  }
  if(data.selectedDesktop===id)delete data.selectedDesktop;
  for(const [app,assigned] of Object.entries(data.pinnedDesktops||{})){
    if(assigned===id)delete data.pinnedDesktops[app];
  }
  save();
}
function reorderDesktop(source,dest){
  if(source===dest||!desktopSlots[source]||!desktopSlots[dest])return;
  const old=[...desktopSlots];
  const from=data.desktopOrder.indexOf(old[source]);
  const to=data.desktopOrder.indexOf(old[dest]);
  data.desktopOrder.splice(to,0,...data.desktopOrder.splice(from,1));
  let n=0;
  desktopSlots=old.map(id=>id?data.desktopOrder[n++]:null);
  const next=index=>old[index]?desktopSlots.indexOf(old[index]):index;
  for(const win of wins.values()){
    win.space=next(win.space);
    if(win.homeSpace)win.homeSpace=next(win.homeSpace);
  }
  space=next(space);
  data.selectedDesktop=desktopKey();
  save();syncChrome();showBoard("mission");
}
function assignedSpace(app){
  const target=data.pinnedDesktops?.[app];
  const index=desktopSlots.indexOf(target);
  return index>0?index:ordinaryDesktop();
}
function followsDesktop(win){
  return !immersed(win)&&data.pinnedDesktops?.[win.app]==="all";
}
function assignToDesktop(key){
  const [app,mode]=key.split("@");
  data.pinnedDesktops??={};
  if(mode==="none")delete data.pinnedDesktops[app];
  else data.pinnedDesktops[app]=mode==="all"?"all":desktopKey();
  if(mode!=="none"){
    for(const w of wins.values())if(w.app===app&&!immersed(w))w.space=ordinaryDesktop();
  }
  syncChrome();save();signal("assignedDesktop",app,mode);
}
function assignmentMenu(app){
  const selected=data.pinnedDesktops?.[app];
  const options=[["all","所有桌面"],["here","这个桌面"],["none","无"]];
  return [null,["","分配给","",true],...options.map(([key,label])=>{
    const checked=key==="all"?selected==="all":key==="here"?selected===desktopKey():!selected;
    return ["assignSpace:"+app+"@"+key,(checked?"✓　":"　　")+label];
  })];
}
function activateDesktop(number){
  if(number===space)return;
  if(desktopSlots[number]){
    for(const w of wins.values()){
      if(followsDesktop(w))w.space=number;
    }
    data.selectedDesktop=desktopSlots[number];
    save();
  }
  space=number;
  refreshWallpaper();
}
function currentWall(number=space){
  return !data.prefs.sameWall&&data.workspaceWalls?.[desktopKey(number)]||data.prefs.wall;
}
function wallpaperImage(name){
  if(!name?.startsWith("picture-"))return;
  const id=name.slice(8),item=data.files[id];
  return item?.kind==="image"&&!trashed(id)?item:undefined;
}
function desktopBackground(number=space){
  return wallpaper(currentWall(number));
}
function refreshWallpaper(){
  byId("wall").style.background=desktopBackground();
  for(const w of wins.values()){
    if(w.app==="settings"&&w.state.page==="wall"&&w.el.firstElementChild){
      const top=$(".settings-page",w.el)?.scrollTop||0;
      draw(w);
      $(".settings-page",w.el).scrollTop=top;
    }
  }
}
function applyWallpaper(name){
  if(!walls[name]&&!wallpaperImage(name))return;
  const key=desktopKey();
  if(data.prefs.sameWall||data.desktopOrder.length===1){
    data.prefs.wall=name;
    data.workspaceWalls={};
  }else{
    data.workspaceWalls??={};
    data.workspaceWalls[key]=name;
    if(key===data.desktopOrder[0]){
      for(const other of data.desktopOrder.slice(1))data.workspaceWalls[other]??=data.prefs.wall;
      data.prefs.wall=name;
    }
  }
  refreshWallpaper();save();signal("pref","wall");
  signal("wallSet",name,desktopKey());
}
function sharedWallpaper(){
  const name=currentWall();
  data.prefs.sameWall=!data.prefs.sameWall;
  if(data.prefs.sameWall){data.prefs.wall=name;data.workspaceWalls={};}
  refreshWallpaper();save();signal("sharedWall",data.prefs.sameWall?"on":"off");
}
function wallPreferences(){
  const current=currentWall(),photo=wallpaperImage(current);
  const name=photo?.name||walls[current]||walls.tahoe;
  const pictures=entries().filter(([id,f])=>f.kind==="image"&&!trashed(id));
  const layout=[["cover","填充屏幕"],["contain","适合屏幕"],["stretch","拉伸以填充屏幕"],["native","居中"]];
  const placement=`<select aria-label="墙纸显示方式" data-input="wallFit">${optionsMarkup(layout,data.prefs.wallFit||"cover")}</select>`;
  const header=`<div class="wall-info"><div class="wall-monitor" style="background:${esc(wallpaper(current))}"></div>
    <div><b>${esc(name)}</b>${placement}</div></div>`;
  const share=data.desktopOrder.length>1?switcher("sameWall","在所有空间中显示","当前为桌面 "+(data.desktopOrder.indexOf(desktopKey())+1)):"";
  const tile=(key,name,style)=>`<button data-do="wall:${key}" aria-pressed="${key===current}" class="${key===current?"picked":""}">
    <i style="background:${esc(style)}"></i><span>${esc(name)}</span></button>`;
  const choices=Object.entries(walls).map(([id,label])=>tile(id,label,wallpaper(id,"cover"))).join("");
  const custom=pictures.map(([id,f])=>tile("picture-"+id,f.name,wallpaper("picture-"+id,"cover"))).join("");
  return header+share+`<h3>墙纸与颜色</h3><div class="choices wallchoices">${choices}</div>
    <h3>照片</h3><div class="choices wallchoices">${custom}</div>`;
}
document.addEventListener("input",e=>{
  if(e.target.dataset.input!=="wallFit")return;
  data.prefs.wallFit=e.target.value;
  refreshWallpaper();save();signal("wallFit",data.prefs.wallFit);
});
let edgeTimer,heldSide=0;
function stopEdgeDrag(){
  clearTimeout(edgeTimer);heldSide=0;
}
function hoverSpaceEdge(w,ev){
  const side=ev.clientX<5?-1:ev.clientX>=innerWidth-5?1:0;
  if(side===heldSide)return;
  stopEdgeDrag();
  if(!side||!desktopSlots[space+side])return;
  heldSide=side;
  edgeTimer=setTimeout(()=>{
    if(!wins.has(w.id)||w!==front||!heldSide||!desktopSlots[space+side])return;
    const target=space+side;
    w.space=target;
    if(data.pinnedDesktops?.[w.app]&&data.pinnedDesktops[w.app]!=="all")delete data.pinnedDesktops[w.app];
    activateDesktop(target);
    byId("snap-guide").hidden=true;
    syncChrome();slideSpace(side);
    signal("transferWindow",w.app);
  },700);
}
window.addEventListener("blur",stopEdgeDrag);
