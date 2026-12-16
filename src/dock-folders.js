"use strict";

function stackPrefs(id){
  return {sort:"added",icon:"folder",view:"auto",...data.stacks?.[id]};
}
function folderMenu(id){
  const selected=stackPrefs(id);
  const section=(key,title,choices)=>[null,["",title,"",true],...Object.entries(choices).map(([value,name])=>
    ["folderPref:"+id+"@"+key+"@"+value,(selected[key]===value?"✓　":"")+name])];
  return [...section("sort","排序方式",{name:"名称",added:"添加日期",date:"修改日期",kind:"种类"}),
    ...section("icon","显示为",{folder:"文件夹",stack:"叠放"}),
    ...section("view","将内容显示为",verticalDock()?{grid:"网格",list:"列表",auto:"自动"}:{fan:"扇形",grid:"网格",list:"列表",auto:"自动"}),
    null,["stackFinder:"+id,"在访达中打开"]];
}
function setFolderPref(arg){
  const [id,key,value]=arg.split("@");
  data.stacks??={};
  data.stacks[id]={...stackPrefs(id),[key]:value};
  drawDock();save();signal("folderPref",key+"-"+value,id);
}
function stackItems(id,prefs){
  const rows=folderItems(id);
  if(prefs.sort==="added"){
    rows.reverse();
    rows.sort(([,a],[,b])=>(b.added||b.date||0)-(a.added||a.date||0));
  }else orderFiles(rows,{sortKey:prefs.sort,descending:prefs.sort==="date"});
  return rows;
}
function dockFolderArt(id,size){
  const prefs=stackPrefs(id);
  if(prefs.icon==="stack"){
    const files=stackItems(id,prefs).slice(0,3);
    if(files.length){
      const layers=files.reverse().map(([key,f],index)=>
        `<span style="--offset:${files.length-index-1}">${fileArt(key,f,Math.round(size*.86))}</span>`).join("");
      return `<span class="dock-layers">${layers}</span>`;
    }
  }
  return id==="downloads"?art("downloads",size,data.prefs.iconMode):fileArt(id,virtualItem(id),size);
}
function stackTarget(id){
  return $(id==="downloads"?"[data-do=downloads]":`[data-do="dockFile:${id}"]`,dock);
}
function showStack(id,anchor=id){
  const buttonEl=stackTarget(anchor),file=virtualItem(id);
  if(!buttonEl||!file||file.kind!=="folder")return;
  const prefs=stackPrefs(anchor),rows=stackItems(id,prefs);
  let view=prefs.view;
  if(view==="auto")view=rows.length&&rows.length<=7&&!verticalDock()?"fan":"grid";
  if(view==="fan"&&(!rows.length||verticalDock()))view="grid";
  const r=buttonEl.getBoundingClientRect();
  const available=innerHeight-parseInt(getComputedStyle(dock).getPropertyValue("--dock-size"))-72;
  const maxFan=Math.max(1,Math.min(10,Math.floor(available/61)-1));
  const size=view==="list"?23:view==="fan"?52:54;
  const item=([key,f],index)=>{
    const folder=f.kind==="folder";
    const action=folder?"stackFolder:"+key+"@"+anchor:"stack:"+key;
    const title=esc(displayName(f));
    const more=folder&&view==="list"?icon("chevron-right",14):"";
    return `<button data-do="${action}" title="${title}" class="stack-entry" style="--i:${index}">
      <span class="stack-art">${fileArt(key,f,size)}</span><span class="stack-name">${title}</span>${more}</button>`;
  };
  const list=view==="fan"?rows.slice(0,maxFan):rows;
  const open=`<button class="stack-open" data-do="go:${id}">${icon("corner-up-right",18)}<span>在访达中打开</span></button>`;
  const back=id!==anchor?button("stackFolder:"+file.parent+"@"+anchor,"上一级","chevron-left"):"";
  const body=view==="fan"?`<section>${list.map(item).join("")}${open}${back}</section>`:
    `<header>${back}<b>${esc(file.name)}</b>${open}</header><section>${list.map(item).join("")||blank("folder","空文件夹")}</section>`;
  menuAt(0,0,body,"download-stack");
  pop.dataset.folder=id;pop.dataset.anchor=anchor;
  pop.classList.add("stack-"+view);
  pop.style.maxHeight=Math.max(180,available)+"px";
  const box=dock.getBoundingClientRect(),side=data.prefs.dockSide;
  const x=verticalDock()?(side==="left"?box.right+8:box.left-pop.offsetWidth-8):
    view==="fan"?r.x+r.width/2-pop.offsetWidth+29:r.left+r.width/2-pop.offsetWidth/2;
  const y=verticalDock()?r.y+r.height/2-pop.offsetHeight/2:box.top-11-pop.offsetHeight;
  pop.style.left=clamp(x,6,innerWidth-pop.offsetWidth-6)+"px";
  pop.style.top=clamp(y,34,innerHeight-pop.offsetHeight-6)+"px";
  if(!reduceMotion()){
    if(view==="fan"){
      for(const [index,el] of $$(".stack-entry",pop).entries()){
        const rect=el.getBoundingClientRect();
        const timing={duration:190,delay:12*index,fill:"backwards",easing:"cubic-bezier(.15,.72,.28,1)"};
        $(".stack-art",el).animate([{translate:`${r.x-rect.right+50}px ${r.y-rect.y}px`,opacity:0,scale:.7},
          {translate:"0 0",opacity:1,scale:1}],timing);
        $(".stack-name",el).animate([{opacity:0,translate:"12px 0"},{opacity:1,translate:"0 0"}],timing);
      }
    }else pop.animate([{opacity:0},{opacity:1}],{duration:155,easing:"ease-out"});
  }
  signal("stackOpen",view,id);
}
function stackKeys(e,key){
  if(popupType!=="download-stack")return false;
  const current=$(".current",pop);
  if(key==="enter"||key==="arrowright"&&current?.dataset.do.startsWith("stackFolder:")){
    (current||$(".stack-entry",pop)||$(".stack-open",pop))?.click();
  }else if(key==="arrowleft"&&pop.dataset.folder!==pop.dataset.anchor){
    showStack(data.files[pop.dataset.folder].parent,pop.dataset.anchor);
  }else if(key===" "&&current?.dataset.do.startsWith("stack:")){
    const id=current.dataset.do.split(":")[1];quickLook(id);
  }else if(["arrowup","arrowdown","arrowleft","arrowright"].includes(key)){
    const buttons=$$(".stack-entry",pop);
    if(!buttons.length)return false;
    const rows=pop.classList.contains("stack-grid")?4:1;
    let delta=key==="arrowup"?-rows:key==="arrowdown"?rows:key==="arrowleft"?-1:1;
    if(pop.classList.contains("stack-fan"))delta*=-1;
    const i=buttons.indexOf(current);
    const next=i<0?0:clamp(i+delta,0,buttons.length-1);
    current?.classList.remove("current");buttons[next].classList.add("current");
    buttons[next].scrollIntoView({block:"nearest"});
  }else return false;
  e.preventDefault();return true;
}
