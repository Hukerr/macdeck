"use strict";

let movieMode=false,recording=null,movieReceiver=null;
let drawingRegion=false,movingRegion=false;
function captureTools(){
  const recordingButtons=typeof MediaRecorder==="function"?
    button("record:all","录制整个练习桌面","monitor-play")+button("record:window","录制所选窗口","app-window-mac")+button("record:region","录制所选部分","scan-line"):"";
  return `<div class="glass capture-panel">
    ${button("dismiss","关闭","circle-x")}
    ${button("shot:all","截取整个屏幕","monitor")}
    ${button("shot:window","截取所选窗口","app-window")}
    ${button("shot:region","截取所选部分","scan")}
    ${recordingButtons}
    <label>定时器<select aria-label="定时器"><option value="0">无</option><option value="5">5 秒</option><option value="10">10 秒</option></select></label>
    ${button("shotOptions","选项","chevron-down","选项")}
    ${button("captureNow",movieMode?"录制":"截取","",movieMode?"录制":"截取","primary")}
   </div>`;
}
function initCaptureTools(){
  const timer=$("select",shade);
  timer.value=String(shotDelay);
  timer.onchange=()=>shotDelay=Number(timer.value);
}
function capturePanel(){
  movieMode=false;
  overlay("shot-options",captureTools());
  initCaptureTools();
}
function captureOptions(){
  const el=$("[data-do=shotOptions]",shade),r=el.getBoundingClientRect();
  const locations=["desktop","documents","downloads","pictures"].map(dir=>
    ["setShotDir:"+dir,(dir===data.prefs.shotTarget?"✓　":"　　")+placeName(dir)]);
  const toggles=[["shotPreview","显示浮动缩略图"],["rememberFrame","记住上次所选内容"]].map(([key,label])=>
    ["setShotFlag:"+key,(data.prefs[key]?"✓　":"　　")+label]);
  menuAt(r.left-119,r.top-7,[["","存储到","",true],...locations,null,...toggles],"menu",true);
}
function fitCrop(r){
  const w=clamp(r.w,44,innerWidth),h=clamp(r.h,44,innerHeight);
  return {x:clamp(r.x,0,innerWidth-w),y:clamp(r.y,0,innerHeight-h),w,h};
}
function framePanel(movie){
  movieMode=movie;
  const last=data.prefs.rememberFrame?data.prefs.lastCrop:null;
  crop=fitCrop(last||{x:innerWidth*.23,y:innerHeight*.15,w:innerWidth*.54,h:innerHeight*.55});
  const handles=["n","s","w","e","nw","ne","sw","se"].map(dir=>`<i data-handle="${dir}"></i>`).join("");
  overlay("frame",`<div class="crop">${handles}<small></small></div>${captureTools()}`);
  initCaptureTools();positionCrop();
  if(!movie)signal("region");
}
function positionCrop(){
  const box=$(".crop",shade);
  if(!box||!crop)return;
  Object.assign(box.style,{left:crop.x+"px",top:crop.y+"px",width:crop.w+"px",height:crop.h+"px"});
  const label=$("small",box);
  if(label)label.textContent=Math.round(crop.w)+" × "+Math.round(crop.h);
}
function confirmFrame(){
  if(modalType!=="frame")crop=null;
  else if(data.prefs.rememberFrame){data.prefs.lastCrop={...crop};save();}
  capture();
}
function resizeFrame(e){
  const handle=e.target.dataset.handle,prior={...crop};
  const move=!!e.target.closest(".crop");
  drag(e,(dx,dy)=>{
    if(modalType!=="frame")return;
    if(!move){
      crop=fitCrop({x:Math.min(e.clientX,e.clientX+dx),y:Math.min(e.clientY,e.clientY+dy),w:Math.abs(dx),h:Math.abs(dy)});
    }else if(handle){
      const left=handle.includes("w")?clamp(prior.x+dx,0,prior.x+prior.w-44):prior.x;
      const top=handle.includes("n")?clamp(prior.y+dy,0,prior.y+prior.h-44):prior.y;
      const right=clamp(prior.x+prior.w+(handle.includes("e")?dx:0),left+44,innerWidth);
      const bottom=clamp(prior.y+prior.h+(handle.includes("s")?dy:0),top+44,innerHeight);
      crop={x:left,y:top,w:right-left,h:bottom-top};
    }else crop=fitCrop({...prior,x:prior.x+dx,y:prior.y+dy});
    positionCrop();
  });
}
function drawRegion(e){
  let x=e.clientX,y=e.clientY,px=x,py=y;
  crop=null;drawingRegion=true;movingRegion=false;
  $(".crop",shade).innerHTML="<small></small>";
  drag(e,(dx,dy,event)=>{
    if(modalType!=="region"||!drawingRegion)return;
    if(movingRegion&&crop){
      const moveX=clamp(event.clientX-px,-crop.x,innerWidth-crop.x-crop.w);
      const moveY=clamp(event.clientY-py,-crop.y,innerHeight-crop.y-crop.h);
      x+=moveX;y+=moveY;crop.x+=moveX;crop.y+=moveY;
    }else{
      const tx=clamp(event.clientX,0,innerWidth),ty=clamp(event.clientY,0,innerHeight);
      crop={x:Math.min(x,tx),y:Math.min(y,ty),w:Math.abs(tx-x),h:Math.abs(ty-y)};
    }
    px=event.clientX;py=event.clientY;positionCrop();
  },()=>{
    drawingRegion=false;movingRegion=false;
    if(modalType!=="region"||!(crop?.w>5&&crop.h>5))return;
    if(data.prefs.rememberFrame)data.prefs.lastCrop={...crop};
    capture();
  });
}
window.addEventListener("keyup",e=>{if(e.code==="Space")movingRegion=false;});
window.addEventListener("blur",()=>movingRegion=false);
async function storeMedia(blob,kind,width,height,owner){
  if(!blob||owner!==data)return null;
  const shot=uid();
  if(shotDB){
    try{
      await new Promise((resolve,reject)=>{
        const tx=shotDB.transaction("images","readwrite");
        tx.objectStore("images").put(blob,shot);
        tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
      });
    }catch{toast("保存失败，练习室存储空间不足。");return null;}
  }else toast("当前图片资料库不可用，这份画面只能临时查看。");
  if(owner!==data)return null;
  attachBlob(shot,blob);
  const name=(kind==="image"?"截屏 ":"录屏 ")+today()+" "+new Date().toTimeString().slice(0,8).replaceAll(":",".")+(kind==="image"?".png":".webm");
  const dir=targetFolder(data.prefs.shotTarget)?data.prefs.shotTarget:"desktop";
  const id=addFile(dir,name,kind,{shot,width,height,bytes:blob.size});
  flush();
  return id;
}
function recordingFrame(){
  return new Promise(resolve=>{
    movieReceiver=resolve;
    native.postMessage("capture");
  });
}
function renderMovieFrame(state,img){
  let rect=state.rect||{x:0,y:0,w:innerWidth,h:innerHeight};
  if(rect.id){
    const w=wins.get(rect.id);
    if(!w||!visible(w)||w.el.hidden){stopRecording();return;}
    const activeRect=w.el.getBoundingClientRect();
    if([...wins.values()].some(other=>{
      if(other===w||other.el.hidden||Number(other.el.style.zIndex)<Number(w.el.style.zIndex))return false;
      const box=other.el.getBoundingClientRect();
      return box.x<activeRect.right&&box.right>activeRect.x&&box.y<activeRect.bottom&&box.bottom>activeRect.y;
    })){
      // Keep the last unobstructed frame until the target window becomes visible again.
      return;
    }
    rect={x:w.el.offsetLeft,y:w.el.offsetTop,w:w.el.offsetWidth,h:w.el.offsetHeight};
  }
  const sx=img.naturalWidth/innerWidth,sy=img.naturalHeight/innerHeight;
  state.ctx.drawImage(img,rect.x*sx,rect.y*sy,rect.w*sx,rect.h*sy,0,0,state.canvas.width,state.canvas.height);
  state.frames++;
}
async function pumpMovie(state){
  if(recording!==state||state.stopping)return;
  try{
    state.inFlight=recordingFrame();
    const url=await state.inFlight;
    state.inFlight=null;
    if(state.stopping||state!==recording)return;
    if(!url)throw new Error("capture");
    const img=new Image();img.src=url;await img.decode();
    if(state.stopping||state!==recording)return;
    renderMovieFrame(state,img);
    if(state.stopping)return;
    if(state.recorder.state==="inactive"&&state.frames>0){
      state.recorder.start(1000);
      state.started=performance.now();
    }
    if(state.stopRequested&&state.frames>=2){stopRecording();return;}
    const duration=Math.floor((performance.now()-state.started)/1000);
    byId("record-status").textContent="◉ "+Math.floor(duration/60)+":"+String(duration%60).padStart(2,"0")+"　停止";
    state.timer=setTimeout(()=>pumpMovie(state),52);
  }catch{
    toast("本次录屏中断，已尝试保留收到的画面。");
    stopRecording(true);
  }
}
function beginRecording(){
  if(recording)return;
  const canvas=document.createElement("canvas");
  const size=crop||{w:innerWidth,h:innerHeight};
  const scale=Math.min(1,1600/size.w,1000/size.h);
  canvas.width=Math.max(2,Math.round(size.w*scale/2)*2);
  canvas.height=Math.max(2,Math.round(size.h*scale/2)*2);
  const stream=canvas.captureStream(15);
  const type=["video/webm;codecs=vp8","video/webm"].find(t=>MediaRecorder.isTypeSupported(t));
  if(!type){stream.getTracks().forEach(t=>t.stop());toast("此渲染组件未提供 WebM 视频编码。");return;}
  let recorder;
  try{recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:2200000});}
  catch{stream.getTracks().forEach(t=>t.stop());toast("录屏编码器暂时不可用。");return;}
  if(crop?.id&&wins.has(crop.id))focusWin(wins.get(crop.id));
  const state=recording={canvas,recorder,ctx:canvas.getContext("2d"),rect:crop,parts:[],owner:data,stream,frames:0,started:performance.now()};
  state.finished=new Promise(resolve=>state.resolve=resolve);
  recorder.ondataavailable=e=>{if(e.data.size)state.parts.push(e.data);};
  recorder.onstop=async()=>{
    stream.getTracks().forEach(t=>t.stop());
    try{
      if(state.parts.length&&data===state.owner){
        const blob=new Blob(state.parts,{type:"video/webm"});
        const file=await storeMedia(blob,"movie",canvas.width,canvas.height,state.owner);
        if(file){toast("录屏已存入「"+placeName(data.files[file].parent)+"」。");signal("movie",file);}
      }
    }finally{await finishRecording(state);}
  };
  recorder.onerror=()=>stopRecording(true);
  const indicator=byId("record-status");
  indicator.hidden=false;indicator.textContent="◉ 正在录制　停止";
  pumpMovie(state);
}
async function finishRecording(state){
  // CapturePreview may deliver its last frame after MediaRecorder has already stopped.
  if(state.inFlight)await state.inFlight;
  if(recording===state)recording=null;
  state.resolve();
}
function stopRecording(force=false){
  const state=recording;
  if(!state)return;
  if(state.stopping)return state.finished;
  if(!force&&state.frames<2){
    state.stopRequested=true;
    state.deadline??=setTimeout(()=>{if(recording===state)stopRecording(true);},1500);
    return state.finished;
  }
  clearTimeout(state.deadline);clearTimeout(state.timer);
  state.stopping=true;
  byId("record-status").hidden=true;
  if(state.recorder.state==="inactive"){
    state.stream.getTracks().forEach(t=>t.stop());
    finishRecording(state);
  }else state.recorder.stop();
  return state.finished;
}
function captureAction(action,arg){
  switch(action){
    case "shotOptions":captureOptions();break;
    case "setShotDir":data.prefs.shotTarget=arg;save();break;
    case "setShotFlag":data.prefs[arg]=!data.prefs[arg];save();break;
    case "captureNow":confirmFrame();break;
    case "recordStop":stopRecording();break;
    case "record":
      movieMode=true;
      if(arg==="region")framePanel(true);
      else if(arg==="window")overlay("window",'<div class="crop"></div>');
      else{crop=null;capture();}
      break;
    default:return false;
  }
  return true;
}
