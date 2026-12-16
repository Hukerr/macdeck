"use strict";

const tilePositions={
  left:["左侧","←"],right:["右侧","→"],top:["顶部","↑"],bottom:["底部","↓"],
  topleft:["左上"],topright:["右上"],bottomleft:["左下"],bottomright:["右下"],
  fill:["填充","F"],center:["居中","C"],reset:["恢复上一个大小","R"]
};
const tileGroups={
  left:["左半屏和右半屏","left","right"],right:["右半屏和左半屏","right","left"],
  top:["顶部与底部","top","bottom"],bottom:["底部与顶部","bottom","top"],
  left3:["左侧与四等分","left","topright","bottomright"],
  right3:["右侧与四等分","right","topleft","bottomleft"],
  top3:["顶部与四等分","top","bottomleft","bottomright"],
  bottom3:["底部与四等分","bottom","topleft","topright"],
  quarters:["四等分","topleft","topright","bottomleft","bottomright"]
};
const tileGuide=byId("snap-guide");
const tileLines=byId("tile-lines");
function tileRect(mode,box,win={}){
  const gap=data.prefs.margin?8:0;
  const left=mode.includes("left"),right=mode.includes("right");
  const top=mode.includes("top"),bottom=mode.includes("bottom");
  const middleX=Math.round(box.width*(win.tileX??.5));
  const middleY=Math.round(box.height*(win.tileY??.5));
  const x=right?middleX+gap/2:gap;
  const y=bottom?middleY+gap/2:gap;
  const endX=left?middleX-gap/2:box.width-gap;
  const endY=top?middleY-gap/2:box.height-gap;
  return {x:x+box.x,y:y+box.y,width:endX-x,height:endY-y};
}
function windowsToArrange(w){
  return [w,...[...wins.values()].filter(other=>other!==w&&!other.el.hidden&&!immersed(other))
    .sort((a,b)=>Number(b.el.style.zIndex)-Number(a.el.style.zIndex))];
}
function applyArrangement(mode,w=front){
  if(!w||immersed(w)||!tileGroups[mode])return;
  const [label,...positions]=tileGroups[mode];
  const windows=windowsToArrange(w).slice(0,positions.length);
  if(positions.length>windows.length)return toast("「"+label+"」需要 "+positions.length+" 扇可见窗口。");
  const before=windows.map(win=>win.el.getBoundingClientRect());
  windows.forEach((win,index)=>{
    win.mode=positions[index];win.tileX=win.tileY=.5;
  });
  arrange();
  windows.forEach((win,index)=>animateBounds(win,before[index]));
  save();signal("arranged",mode,windows);
}
function tileShortcut(key,shift,alt){
  if(!front||immersed(front))return false;
  const side={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"top",ArrowDown:"bottom"}[key];
  if(side&&shift)applyArrangement(side+(alt?"3":""));
  else{
    const mode=side||{f:"fill",r:"reset",c:"center"}[key.toLowerCase()];
    if(!mode||shift||alt)return false;
    layout(mode==="reset"?"":mode,front);
  }
  return true;
}
let fnHeld=false;
window.addEventListener("keydown",event=>{
  if(modalType||!board.hidden||event.isComposing)return;
  if(event.key==="F6"){fnHeld=true;event.preventDefault();return;}
  if(fnHeld&&event.ctrlKey&&tileShortcut(event.key,event.shiftKey,event.altKey)){
    event.preventDefault();event.stopImmediatePropagation();
  }
},true);
window.addEventListener("keyup",event=>{if(event.key==="F6")fnHeld=false;},true);
window.addEventListener("blur",()=>fnHeld=false);

function tileDiagram(positions){
  return `<span class="tile-diagram" aria-hidden="true">${positions.map(mode=>`<i class="place-${mode}"></i>`).join("")}</span>`;
}
function tileMenuRows(w){
  const count=windowsToArrange(w).length;
  const one=Object.entries(tilePositions).map(([mode,[label,key]])=>
    ["tile:"+mode,label,key?"fn ⌃ "+key:"",mode==="reset"&&!w.mode]);
  const many=Object.entries(tileGroups).map(([mode,[label,side,...rest]])=>{
    const combo=mode==="quarters"?"":(rest.length===2?"fn ⌃ ⌥ ⇧ ":"fn ⌃ ⇧ ")+tilePositions[side][1];
    return ["arrange:"+mode,label,combo,count<rest.length+1];
  });
  return [...one.slice(8,10),null,...one.slice(0,8),null,one.at(-1),null,["","排列","",true],...many];
}
function splitMenuRows(w){
  if(w.mode==="split")return [
    ["swapSplit","互换位置"],["replaceSplit","替换拼贴窗口"],null,
    ["splitDesktop","移到桌面"],["splitAlone","使窗口全屏幕显示"]
  ];
  return [["full",immersed(w)?"退出全屏幕":"整个屏幕","⌃⌘F"],null,["split:left","屏幕左侧"],["split:right","屏幕右侧"]];
}
function windowMenuRows(w){
  if(!w)return [];
  const rows=[["splitOptions",w.mode==="split"?"分屏浏览":"全屏幕拼贴","›"],["full",immersed(w)?"退出全屏幕":"进入全屏幕","⌃⌘F"]];
  if(!immersed(w))rows.unshift(["tileOptions","移动与调整大小","›"]);
  return [null,...rows];
}
function tilePicker(el){
  const w=getWin(el);
  if(!w)return;
  const count=windowsToArrange(w).length;
  const cell=(action,title,positions)=>`<button class="tile-option" data-do="${action}" title="${title}" aria-label="${title}" ${positions.length>count?"disabled":""}>${tileDiagram(positions)}</button>`;
  const one=Object.keys(tilePositions).slice(0,8).map(mode=>cell("tile:"+mode,tilePositions[mode][0],[mode])).join("");
  const many=Object.entries(tileGroups).map(([mode,[label,...positions]])=>cell("arrange:"+mode,label,positions)).join("");
  const controls=immersed(w)?"":`<small>移动与调整大小</small><div class="tiles-one">${one}</div>
    <div class="tile-wide">${button("tile:fill","填充","maximize","填充","side")}${button("tile:center","居中","focus","居中","side")}</div>
    ${w.mode?button("tile:reset","恢复上一个大小","undo-2","恢复上一个大小","side"):""}<hr>
    <small>排列</small><div class="tiles-many">${many}</div><hr>`;
  const full=splitMenuRows(w).filter(Boolean).map(([command,label])=>{
    const glyph={full:"maximize-2","split:left":"panel-left","split:right":"panel-right",swapSplit:"arrow-left-right",
      replaceSplit:"replace",splitDesktop:"monitor",splitAlone:"maximize"}[command];
    return button(command,label,glyph,command==="full"&&!immersed(w)?"进入全屏幕":label,"side");
  }).join("");
  const r=el.getBoundingClientRect();
  menuAt(r.left-22,r.bottom+6,`<section>${controls}<small>${w.mode==="split"?"分屏浏览":"全屏幕拼贴"}</small>${full}</section>`,"tile-menu");
  signal("tilePicker",w.app);
}
function tileAt(event){
  const box=maxRect();
  const px=event.clientX,py=event.clientY;
  const option=event.altKey&&data.prefs.tileOption;
  const left=px<=box.x+(option?box.width*.23:6);
  const right=px>=box.x+box.width-(option?box.width*.23:7);
  if(!option&&!data.prefs.tileEdges)return py<30&&data.prefs.tileBar?"fill":"";
  if(left||right){
    const corner=option?box.height*.25:Math.min(80,box.height*.16);
    const row=py<box.y+corner?"top":py>box.y+box.height-corner?"bottom":"";
    return row+(left?"left":"right");
  }
  if(option&&py<box.y+box.height*.23)return "top";
  if(py<30&&data.prefs.tileBar)return "fill";
  if(py>innerHeight-(option?box.height*.27:8))return "bottom";
  return "";
}
let lastTilePreviewKey="";
function hideTilePreview(){
  if(!lastTilePreviewKey&&tileGuide.hidden)return;
  lastTilePreviewKey="";
  tileGuide.hidden=true;
  tileGuide.replaceChildren();
}
function tilePreview(positions){
  const box=maxRect();
  const key=positions.join(",")+"@"+box.x+","+box.y+","+box.width+","+box.height+","+(data.prefs.margin?1:0);
  if(key===lastTilePreviewKey&&!tileGuide.hidden)return;
  lastTilePreviewKey=key;
  tileGuide.hidden=false;
  tileGuide.innerHTML=positions.map(mode=>{
    const {x,y,width,height}=tileRect(mode,box);
    return `<i style="left:${x}px;top:${y}px;width:${width}px;height:${height}px"></i>`;
  }).join("");
}
function showSnap(ev){
  const mode=tileAt(ev);
  if(mode)tilePreview([mode]);
  else hideTilePreview();
}
function previewTileCommand(event){
  const target=event.target.closest("button[data-do]");
  if(!target||target.disabled||immersed(front))return hideTilePreview();
  const [name,mode]=target.dataset.do.split(":");
  if(name==="arrange")tilePreview(tileGroups[mode].slice(1));
  else if(name==="tile"&&!["center","reset"].includes(mode))tilePreview([mode]);
  else hideTilePreview();
}
for(const panel of [pop,subMenu]){
  panel.addEventListener("pointerover",previewTileCommand);
  panel.addEventListener("pointerleave",hideTilePreview);
}
function updateTileLines(){
  if(tileLines.firstChild)tileLines.replaceChildren();
  if(!front||immersed(front)||front.el.hidden||!front.mode)return;
  const list=windowsToArrange(front).filter(win=>win.mode&&win.mode!=="fill");
  const box=maxRect();
  for(const axis of ["x","y"]){
    const horizontal=axis==="x";
    const start=horizontal?"left":"top",end=horizontal?"right":"bottom";
    const key=horizontal?"tileX":"tileY";
    const ratio=front[key]??.5;
    const group=list.filter(w=>(w[key]??.5)===ratio&&(w.mode.includes(start)||w.mode.includes(end)));
    if(!group.includes(front))continue;
    const a=group.filter(w=>w.mode.includes(start)),b=group.filter(w=>w.mode.includes(end));
    if(!a.length||!b.length)continue;
    const spans=[];
    for(const first of a)for(const second of b){
      const left=tileRect(first.mode,box,first),right=tileRect(second.mode,box,second);
      const low=horizontal?Math.max(left.y,right.y):Math.max(left.x,right.x);
      const high=horizontal?Math.min(left.y+left.height,right.y+right.height):Math.min(left.x+left.width,right.x+right.width);
      if(low<high)spans.push({low,high});
    }
    if(!spans.length)continue;
    const line=document.createElement("div");
    line.className="tile-line "+axis;
    line.setAttribute("role","separator");
    line.setAttribute("aria-label",horizontal?"调整左右窗口":"调整上下窗口");
    line.setAttribute("aria-orientation",horizontal?"vertical":"horizontal");
    for(const {low,high} of spans){
      const handle=document.createElement("i");
      handle.style[horizontal?"top":"left"]=low+"px";
      handle.style[horizontal?"height":"width"]=high-low+"px";
      line.append(handle);
    }
    const origin=horizontal?box.x:box.y,extent=horizontal?box.width:box.height;
    function resize(next){
      for(const w of group){w[key]=next;fit(w);}
      line.style[horizontal?"left":"top"]=(origin+Math.round(next*extent))+"px";
      line.setAttribute("aria-valuenow",Math.round(next*100));
    }
    line.addEventListener("pointerdown",e=>{
      if(e.button)return;
      e.preventDefault();e.target.setPointerCapture(e.pointerId);
      const min=Math.min(.46,(horizontal?320:210)/extent);
      line.classList.add("dragging");
      let moved=false;
      drag(e,(dx,dy,ev)=>{
        if(!line.isConnected||ev.pointerId!==e.pointerId)return;
        moved=true;
        resize(clamp(((horizontal?ev.clientX:ev.clientY)-origin)/extent,min,1-min));
      },ev=>{
        line.classList.remove("dragging");
        if(!moved||!line.isConnected)return;
        if(ev.type==="pointercancel"){resize(ratio);return;}
        updateTileLines();save();signal("tileResized",axis);
      });
    });
    line.ondblclick=()=>{resize(.5);updateTileLines();save();signal("tileEven",axis);};
    tileLines.append(line);
    resize(ratio);
  }
}
