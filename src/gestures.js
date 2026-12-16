"use strict";
const gesturePractice={
  tap:["在练习板上单击一次，模拟双指轻点。","辅助菜单已打开。"],
  vertical:["在练习板上向上或向下拖动。","列表滚动了。"],
  pinch:["从中间向外拖动，模拟两指分开。","画面放大了。"],
  up:["在练习板上向上拖动。","窗口已经摊开。"],
  horizontal:["在练习板上左右拖动。","已切换到另一个空间。"],
  spread:["从中间向外拖动，模拟四指张开。","所有窗口都已移开。"],
  down:["在练习板上向下拖动。","只显示当前应用的窗口。"],
  pages:["在练习板上向右拖动。","已返回上一个网页。"],
  twist:["从右侧圆点开始，绕中心画一段弧线。","照片旋转了。"],
  edge:["从练习板最右侧向左拖动。","通知中心已展开。"],
  gather:["从边缘往中间拖动，模拟四指合拢。","已打开应用程序列表。"]
};
function gestureGuide(n){
  const [,title,explain,keys,count,mode]=gestures[n];
  const rows=gestures.map(([label],i)=>button("gesture:"+i,label,"",label,"side "+(i===n?"current":""))).join("");
  const artwork=`<div class="practice-scene" data-result="${mode}"><div class="tiny-scene">
    <div class="sample-window one"><header>访达</header>${art("folder",24)}${art("document",24)}</div>
    <div class="sample-window two"><header>备忘录</header><i></i><i></i><i></i></div>
    <div class="demo-panel">${art("calendar",27)}${art("notes",27)}${art("settings",27)}</div>
    <div class="tap-menu">打开<br>快速查看<br>拷贝</div>
    <img src="assets/mount.webp" alt="湖面上的小船">
    <div class="mini-sites">${Object.entries(photoData).map(([id,name])=>`<p><img src="assets/${id}.webp" alt="">${name}</p>`).join("")}</div>
  </div></div>`;
  return `<div class="gesture-header"><h2>触控板手势</h2><small>${n+1} / ${gestures.length}</small></div>
    <div class="gesture-practice"><nav class="gesture-list">${rows}</nav><section data-mode="${mode}" data-count="${count}">
      <h3>${title}</h3><p>${explain}</p>
      <div class="gesture-lab">${artwork}
        <div role="group" aria-label="手势练习板" class="pad-demo ${mode}">${"<i></i>".repeat(count)}</div></div>
      <div class="gesture-feedback" aria-live="polite">${gesturePractice[mode][0]}</div>
      <div class="gesture-nav"><small>键鼠操作　${keys}</small>${button("gesture:"+((n+1)%gestures.length),"下一个手势","",n===gestures.length-1?"从头练习":"下一个","soft")}</div>
    </section></div>`;
}
function geometry(points){
  const x=points.reduce((v,p)=>v+p.x,0)/points.length,y=points.reduce((v,p)=>v+p.y,0)/points.length;
  const radius=points.reduce((v,p)=>v+Math.hypot(p.x-x,p.y-y),0)/points.length;
  return {x,y,radius,angle:Math.atan2(points[0].y-y,points[0].x-x)};
}
function gestureSample(active){
  const {points,rect,mouse,mode}=active;
  const current=[...points.values()];
  if(!mouse)return current;
  const [p]=current,x=rect.width/2,y=rect.height/2;
  if(["pinch","spread","gather","twist"].includes(mode)){
    const pair=[p,{x:2*x-p.x,y:2*y-p.y}];
    if(active.count===4)pair.push({x:x+p.y-y,y:y-p.x+x},{x:x-p.y+y,y:y+p.x-x});
    return pair;
  }
  return Array.from({length:active.count},(_,i)=>({x:p.x+(i-(active.count-1)/2)*23,y:p.y}));
}
function checkMovement(active,points){
  const {first,mode,rect}=active;
  const now=geometry(points);
  const dx=now.x-first.x,dy=now.y-first.y;
  const distance=now.radius-first.radius;
  const turn=Math.abs(Math.atan2(Math.sin(now.angle-first.angle),Math.cos(now.angle-first.angle)));
  const mostlyVertical=Math.abs(dx)<Math.abs(dy);
  switch(mode){
    case "tap":return Math.hypot(dx,dy)<11&&performance.now()-active.start<550;
    case "up":return mostlyVertical&&dy<-27;
    case "down":return mostlyVertical&&dy>27;
    case "vertical":return mostlyVertical&&Math.abs(dy)>25;
    case "horizontal":return !mostlyVertical&&Math.abs(dx)>31;
    case "pages":return !mostlyVertical&&dx>29;
    case "pinch":case "spread":return distance>19;
    case "gather":return distance<-19;
    case "edge":return first.x>rect.width*.72&&dx<-28&&!mostlyVertical;
    case "twist":return now.radius>14&&first.radius>14&&turn>.62;
  }
}
function updatePractice(active){
  const points=gestureSample(active);
  const dots=$$("i",active.pad);
  dots.forEach((el,i)=>{
    const p=points[i];el.hidden=!p;
    if(!p)return;
    el.style.left=p.x+"px";el.style.top=p.y+"px";
  });
  if(points.length!==active.count)return;
  active.ready=true;
  active.first??=geometry(points);
  active.passed=checkMovement(active,points);
  if(active.mode!=="tap")active.scene.classList.toggle("achieved",active.passed);
}
let touches=null;
document.addEventListener("pointerdown",e=>{
  const pad=e.target.closest(".gesture-practice .pad-demo");
  if(!pad||e.button)return;
  e.preventDefault();
  const rect=pad.getBoundingClientRect(),section=pad.closest("[data-mode]");
  if(!touches||touches.pad!==pad){
    touches={pad,rect,points:new Map(),count:Number(section.dataset.count),mode:section.dataset.mode,
      mouse:e.pointerType!=="touch",scene:$(".practice-scene",section),feedback:$(".gesture-feedback",section),start:performance.now()};
    touches.scene.classList.remove("achieved");touches.feedback.className="gesture-feedback";
    pad.classList.add("tracking");
  }
  pad.setPointerCapture(e.pointerId);
  touches.points.set(e.pointerId,{x:e.clientX-rect.x,y:e.clientY-rect.y});
  updatePractice(touches);
});
document.addEventListener("pointermove",e=>{
  if(!touches?.points.has(e.pointerId)||touches.done)return;
  const {rect}=touches;
  touches.points.set(e.pointerId,{x:e.clientX-rect.x,y:e.clientY-rect.y});
  updatePractice(touches);
});
function finishPractice(e){
  if(!touches?.points.has(e.pointerId))return;
  const active=touches;
  if(!active.done){
    const success=e.type!=="pointercancel"&&active.passed&&active.points.size===(active.mouse?1:active.count)&&
      (active.mode!=="tap"||performance.now()-active.start<550);
    active.done=true;
    active.scene.classList.toggle("achieved",!!success);
    const [retry,feedback]=gesturePractice[active.mode];
    const prompt=active.ready?retry:"请用 "+active.count+" 根手指同时触碰练习板。";
    active.feedback.textContent=success?"做到了！"+feedback:prompt;
    active.feedback.classList.toggle("success",!!success);
    if(success)signal("gesture",active.mode);
  }
  active.points.delete(e.pointerId);
  if(active.points.size)return;
  active.pad.classList.remove("tracking");
  for(const dot of $$("i",active.pad)){dot.removeAttribute("style");dot.hidden=false;}
  touches=null;
}
document.addEventListener("pointerup",finishPractice);
document.addEventListener("pointercancel",finishPractice);

let lastZoom=0;
document.addEventListener("wheel",e=>{
  if(!e.ctrlKey)return;
  const look=modalType==="quick"&&e.target.closest(".light-table");
  const image=!modalType&&e.target.closest(".imageview");
  if(!look&&!image)return;
  e.preventDefault();
  if(performance.now()-lastZoom<55)return;
  lastZoom=performance.now();
  if(look)quickCommand(e.deltaY<0?"quick-plus":"quick-minus");
  else appAction(e.deltaY<0?"zoomin":"zoomout",null,getWin(image));
},{passive:false});

let directTouch=null,ignoreTouchClickUntil=0;
function touchCommand(state){
  const {first,latest,count,w,target,start}=state;
  if(!first||!latest||!target.isConnected)return;
  const dx=latest.x-first.x,dy=latest.y-first.y;
  const horizontal=Math.abs(dx)>Math.abs(dy);
  const radius=latest.radius-first.radius;
  const turn=Math.atan2(Math.sin(latest.angle-first.angle),Math.cos(latest.angle-first.angle));
  if(count===4&&Math.abs(radius)>30){
    if(radius>0)route("desktop");
    else spotlight(true);
    return;
  }
  if(count===3||count===4){
    if(horizontal&&Math.abs(dx)>48)changeSpace(space+(dx<0?1:-1));
    else if(!horizontal&&dy<-42)showBoard("mission");
    else if(!horizontal&&dy>42)appOverview(active);
    return;
  }
  if(count!==2)return;
  if(horizontal&&dx<-40&&first.x>=innerWidth-85){showNotifications();return;}
  if(Math.hypot(dx,dy)<11&&Math.abs(radius)<7&&Math.abs(turn)<.22&&performance.now()-start<500){
    target.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,button:2,clientX:first.x,clientY:first.y}));
    return;
  }
  if(!w)return;
  if(pdfRecord(w)){
    if(Math.abs(turn)>.65)pdfCommand(w,turn<0?"pdfTurn":"pdfTurnRight");
    else if(Math.abs(radius)>12)pdfCommand(w,radius>0?"pdfPlus":"pdfMinus");
    else if(Math.abs(dy)>30)pdfCommand(w,"pdfStep",dy<0?1:-1);
    return;
  }
  if(["photos","preview"].includes(w.app)&&w.state.file){
    if(Math.abs(turn)>.65){
      const file=data.files[w.state.file];
      checkpoint();file.turn=((file.turn||0)+(turn<0?270:90))%360;
      file.date=Date.now();syncFiles();signal("rotate");return;
    }
    if(Math.abs(radius)>12){
      w.state.zoom=clamp((w.state.zoom||1)*latest.radius/Math.max(10,first.radius),.4,4);
      draw(w);return;
    }
  }
  if(horizontal&&Math.abs(dx)>48&&["finder","safari"].includes(w.app)){
    route(w.app==="finder"?(dx>0?"back":"forward"):(dx>0?"sprev":"snext"),w);
    return;
  }
  if(Math.abs(dy)>12){
    const area=target.closest(".filearea,.scroll,.terminal-screen,.locations");
    if(area)area.scrollTop+=dy*(data.prefs.natural?-1:1);
  }
}
function touchPoint(e){return {x:e.clientX,y:e.clientY};}
document.addEventListener("pointerdown",e=>{
  if(e.pointerType!=="touch"||modalType||!data.prefs.touchGestures||!board.hidden||popupType)return;
  if(e.target.closest(".pad-demo,.pad-surface,.drawing,.canvas-area,input,textarea,#coach,.titlebar"))return;
  if(!directTouch)directTouch={points:new Map(),w:getWin(e.target),target:e.target,start:performance.now(),count:0};
  const state=directTouch;
  if(state.done)return;
  state.points.set(e.pointerId,touchPoint(e));
  state.count=state.points.size;
  if(state.count===1){
    state.scroller=e.target.closest(".filearea,.safari .browser-body>.scroll");
    state.previous=touchPoint(e);
  }
  if(state.count>=2){
    state.first=state.latest=geometry([...state.points.values()]);
    e.preventDefault();
  }
},true);
document.addEventListener("pointermove",e=>{
  const state=directTouch;
  if(!state?.points.has(e.pointerId)||state.done)return;
  state.points.set(e.pointerId,touchPoint(e));
  if(state.count>=2)state.latest=geometry([...state.points.values()]);
  else if(state.scroller){
    state.scroller.scrollTop+=state.previous.y-e.clientY;
    state.scroller.scrollLeft+=state.previous.x-e.clientX;
    state.previous=touchPoint(e);
  }
},true);
function endTouch(e){
  const state=directTouch;
  if(!state?.points.has(e.pointerId))return;
  state.points.delete(e.pointerId);
  if(!state.done&&state.count>=2){
    state.done=true;ignoreTouchClickUntil=performance.now()+460;
    if(e.type==="pointerup")touchCommand(state);
  }
  if(!state.points.size)directTouch=null;
}
document.addEventListener("pointercancel",endTouch,true);
document.addEventListener("pointerup",endTouch,true);
window.addEventListener("blur",()=>{directTouch=null;touches=null;});

let swipeDistance=0,lastSwipe=0,swipeTarget;
document.addEventListener("wheel",e=>{
  if(modalType||popupType||!board.hidden||e.ctrlKey||!data.prefs.touchGestures)return;
  const w=getWin(e.target);
  if(!w||w!==front||!["safari","finder"].includes(w.app)||Math.abs(e.deltaX)<Math.abs(e.deltaY)*2)return;
  const area=e.target.closest(".scroll,.filearea,.tabs,.filmstrip");
  if(!area||area.scrollWidth>area.clientWidth+2)return;
  e.preventDefault();
  const now=performance.now();
  if(now-lastSwipe>230||swipeTarget!==w)swipeDistance=0;
  swipeTarget=w;lastSwipe=now;
  if(swipeDistance===null)return;
  swipeDistance+=e.deltaX;
  if(Math.abs(swipeDistance)<105)return;
  const back=swipeDistance<0;swipeDistance=null;
  route(w.app==="safari"?(back?"sprev":"snext"):(back?"back":"forward"),w);
},{passive:false});

