"use strict";

function gallery(w){
  const s=w.state,rows=entries().filter(([id,f])=>f.kind==="image"&&!trashed(id)&&(!s.liked||data.favorites.includes(id)));
  const id=s.file,f=data.files[id];
  if(f?.kind==="image"){
    if(s.edit)return editingView(w);
    const back=w.app==="photos"?button("gallery","返回图库","chevron-left"):"";
    const controls=`<div class="chrome-group">${button("previous","上一张","chevron-left")}${button("next","下一张","chevron-right")}</div>
      <div class="chrome-group">${button("zoomout","缩小","zoom-out")}${button("zoomin","放大","zoom-in")}${button("rotate","向左旋转","rotate-ccw")}</div>
      ${button("fav","个人收藏","heart","",data.favorites.includes(id)?"tool liked":"tool")}
      ${button("editPicture","编辑照片","sliders-horizontal","编辑","soft")}`;
    return titlebar(f.name,controls,back)+`<div class="imageview">
      <div class="photo-stage"><img alt="${esc(f.name)}" draggable="false" src="${imageUrl(f)}" style="transform:translate(-50%,-50%) rotate(${f.turn||0}deg)"></div></div>`;
  }
  const side=button("allphotos","图库","images","图库","side "+(s.liked?"":"current"))+
    button("liked","个人收藏","heart","个人收藏","side "+(s.liked?"current":""));
  const list=rows.map(([key,img])=>`<button draggable="true" data-do="image:${key}"><span><img alt="${esc(img.name)}" src="${imageUrl(img)}" style="transform:rotate(${img.turn||0}deg)">
      ${data.favorites.includes(key)?icon("heart",18):""}</span><small>${esc(img.name)}</small></button>`).join("");
  const content=list?`<div class="gallery">${list}</div>`:blank("heart","还没有收藏照片","打开一张照片，然后点击心形按钮。");
  return `<div class="split"><aside><div class="titlebar">${traffic()}</div><small>照片</small>${side}</aside>
    <section>${titlebar(s.liked?"个人收藏":"图库",`<small>${rows.length} 张照片</small>`)}${content}</section></div>`;
}
function editingView(w){
  const f=data.files[w.state.file];
  const edit=w.state.edit;
  const adjustments=[["brightness","亮度",50,150],["contrast","对比度",50,160],["saturation","饱和度",0,180]];
  const sliders=adjustments.map(([key,label,min,max])=>`<label>${label}<input type="range" data-adjust="${key}" min="${min}" max="${max}" value="${edit[key]}"></label>`).join("");
  const options=[["original","原比例"],["square","方形"],["wide","16:9"],["portrait","4:5"]];
  const tools=edit.markup?markupTools(edit):`<h3>调整</h3>${sliders}<h3>裁剪</h3>
     <div class="ratios">${options.map(([key,label])=>button("ratio:"+key,label,"",label,edit.ratio===key?"selected":"")).join("")}</div>
     <small>拖动照片调整裁剪位置</small>`;
  return titlebar("编辑",button("markup",edit.markup?"调整":"标记",edit.markup?"sliders-horizontal":"pen-line",edit.markup?"调整":"标记","soft")+button("discardPicture","取消","","取消")+button("savePicture","完成","","完成","primary"))+
    `<div class="edit-photo"><div class="canvas-area"><canvas aria-label="调整后的照片"></canvas></div>
    <aside>${tools}
     ${button("resetPicture","重置调整","undo-2","重置调整","side")}
     ${f.edit||f.turn?button("originalPicture","复原到原始状态","history","复原到原始状态","side"):""}</aside></div>`;
}
function initialEdit(f){
  return {color:"#ff3b30",tool:"pen",strokes:[],brightness:100,contrast:100,saturation:100,ratio:"original",x:.5,y:.5,...structuredClone(f.edit?.params||{}),markup:false};
}
function setupPicture(w){
  const f=data.files[w.state.file],edit=w.state.edit;
  const canvas=$("canvas",w.el),img=new Image();
  if(!canvas||!f)return;
  const button=$("[data-do=savePicture]",w.el);
  button.disabled=true;
  function render(){
    if(!img.naturalWidth)return;
    const a=img.naturalWidth,b=img.naturalHeight;
    const ratios={original:a/b,square:1,wide:16/9,portrait:.8};
    const ratio=ratios[edit.ratio];
    const width=Math.min(a,b*ratio),height=width/ratio;
    canvas.width=Math.max(1,Math.round(width));canvas.height=Math.max(1,Math.round(height));
    const ctx=canvas.getContext("2d");
    ctx.filter=`brightness(${edit.brightness}%) contrast(${edit.contrast}%) saturate(${edit.saturation}%)`;
    ctx.drawImage(img,(a-width)*edit.x,(b-height)*edit.y,width,height,0,0,canvas.width,canvas.height);
    ctx.filter="none";
    for(const mark of edit.strokes||[])paintStroke(ctx,mark,(a-width)*edit.x,(b-height)*edit.y);
    canvas.style.transform=`rotate(${f.turn||0}deg)`;
    canvas.classList.toggle("marking",!!edit.markup);
    button.disabled=false;
  }
  img.onload=render;
  img.onerror=()=>toast("照片加载失败，请重新打开。");
  img.src=originalImage(f);
  canvas.addEventListener("pointerdown",e=>{
    if(e.button)return;
    const {x,y}=edit;
    const angle=(f.turn||0)*Math.PI/180;
    if(edit.markup){
      if(!img.naturalWidth)return;
      markPhoto(e,canvas,img,angle,edit,render);
      return;
    }
    drag(e,(dx,dy)=>{
      edit.x=clamp(x-(dx*Math.cos(angle)+dy*Math.sin(angle))/canvas.clientWidth,0,1);
      edit.y=clamp(y-(dy*Math.cos(angle)-dx*Math.sin(angle))/canvas.clientHeight,0,1);
      render();
    });
  });
  for(const el of $$("[data-adjust]",w.el)){
    el.addEventListener("input",()=>{edit[el.dataset.adjust]=Number(el.value);render();});
  }
}
function photoAction(action,arg,w){
  if(!w||!["photos","preview"].includes(w.app))return false;
  const s=w.state,f=data.files[s.file];
  if(f?.locked&&["editPicture","savePicture","originalPicture"].includes(action))return lockedPrompt(s.file);
  switch(action){
    case "allphotos":s.file=null;s.liked=false;break;
    case "editPicture":s.edit=initialEdit(f);break;
    case "markup":s.edit.markup=!s.edit.markup;break;
    case "markTool":s.edit.tool=arg;signal("tool",arg);break;
    case "markColor":s.edit.color=arg;break;
    case "undoMark":s.edit.strokes.pop();break;
    case "ratio":s.edit.ratio=arg;s.edit.x=s.edit.y=.5;break;
    case "discardPicture":s.edit=null;break;
    case "resetPicture":s.edit=initialEdit({});break;
    case "savePicture":{
      if(training&&!challengeActive()&&lessons[training.index][4][training.step]?.[0]==="marked:sea"&&!s.edit.strokes.some(mark=>mark.tool==="ellipse")){
        toast("先用椭圆工具在照片上拖一个圈。");return true;
      }
      const canvas=$("canvas",w.el);
      const url=canvas.toDataURL("image/webp",.86);
      const size=Math.ceil(url.length*.75);
      const edit={params:s.edit,url,bytes:size,width:canvas.width,height:canvas.height};
      checkpoint();f.edit=edit;f.date=Date.now();s.edit=null;s.zoom=1;
      syncFiles();
      if(edit.params.strokes?.length)signal("marked",s.file);
      return true;
    }
    case "originalPicture":checkpoint();delete f.edit;f.turn=0;s.edit=null;s.zoom=1;syncFiles();return true;
    default:return false;
  }
  draw(w);return true;
}

function markupTools(edit){
  const palette=["#ff3b30","#ffcc00","#34c759","#007aff","#202124","#ffffff"];
  const tools=[["pen","手绘","pen-line"],["rect","矩形","square"],["ellipse","椭圆","circle"],["arrow","箭头","move-up-right"]];
  return `<h3>标记</h3><nav class="mark-tools">${tools.map(([id,name,icon])=>button("markTool:"+id,name,icon,"","tool "+(edit.tool===id?"selected":""))).join("")}</nav>
    <div class="mark-palette">${palette.map((color,i)=>`<button aria-label="${["红色","黄色","绿色","蓝色","黑色","白色"][i]}" data-do="markColor:${color}" class="${color===edit.color?"selected":""}" style="background:${color}"></button>`).join("")}</div>
    <small>按住鼠标，在照片上拖动。</small>${button("undoMark","撤销上一个标记","undo","撤销标记","side")}`;
}
function paintStroke(ctx,mark,offsetX,offsetY){
  const [[x,y]]=mark.points;
  const [lastX,lastY]=mark.points.at(-1);
  const dx=lastX-x,dy=lastY-y;
  ctx.save();
  ctx.translate(-offsetX,-offsetY);
  ctx.lineJoin=ctx.lineCap="round";
  ctx.strokeStyle=mark.color;
  ctx.lineWidth=mark.width;
  ctx.beginPath();
  if(mark.tool==="rect")ctx.rect(x,y,dx,dy);
  else if(mark.tool==="ellipse")ctx.ellipse(x+dx/2,y+dy/2,Math.abs(dx/2),Math.abs(dy/2),0,0,2*Math.PI);
  else if(mark.tool==="arrow"){
    const heading=Math.atan2(dy,dx),length=mark.width*4;
    ctx.moveTo(x,y);ctx.lineTo(lastX,lastY);
    for(const sign of [-1,1]){
      const angle=heading+sign*Math.PI/5;
      ctx.moveTo(lastX,lastY);
      ctx.lineTo(lastX-Math.cos(angle)*length,lastY-Math.sin(angle)*length);
    }
  }else for(const p of mark.points)ctx.lineTo(...p);
  ctx.stroke();ctx.restore();
}
function markPhoto(e,canvas,img,angle,edit,render){
  const rect=canvas.getBoundingClientRect();
  const scale=Math.min(canvas.clientWidth/canvas.width,canvas.clientHeight/canvas.height);
  const offsetX=(img.naturalWidth-canvas.width)*edit.x;
  const offsetY=(img.naturalHeight-canvas.height)*edit.y;
  function locate(ev){
    const dx=ev.clientX-rect.x-rect.width/2,dy=ev.clientY-rect.y-rect.height/2;
    const x=(dx*Math.cos(angle)+dy*Math.sin(angle))/scale+canvas.width/2;
    const y=(dy*Math.cos(angle)-dx*Math.sin(angle))/scale+canvas.height/2;
    return [Math.round(x+offsetX),Math.round(y+offsetY)];
  }
  const [x,y]=locate(e);
  if(x<offsetX||y<offsetY||x>offsetX+canvas.width||y>offsetY+canvas.height)return;
  const mark={color:edit.color,width:3.6/scale,tool:edit.tool,points:[[x,y]]};
  edit.strokes.push(mark);
  let paintRequest;
  function addPoint(ev){
    if(mark.tool!=="pen")mark.points.length=1;
    mark.points.push(locate(ev));
    if(!paintRequest)paintRequest=requestAnimationFrame(()=>{render();paintRequest=null;});
  }
  drag(e,(dx,dy,ev)=>addPoint(ev),ev=>{
    addPoint(ev);cancelAnimationFrame(paintRequest);render();
  });
}


function fitPhoto(w){
  const pane=$(".imageview",w.el),stage=$(".photo-stage",pane),img=$("img",stage);
  const file=data.files[w.state.file];
  const zoom=w.state.zoom||1;
  const swapped=!!(file.turn%180);
  const resize=()=>{
    if(!pane.isConnected||!img.naturalWidth)return;
    const width=swapped?img.naturalHeight:img.naturalWidth;
    const height=swapped?img.naturalWidth:img.naturalHeight;
    const factor=Math.min(pane.clientWidth/width,pane.clientHeight/height)*zoom;
    stage.style.width=Math.round(width*factor)+"px";
    stage.style.height=Math.round(height*factor)+"px";
    img.style.width=Math.round(img.naturalWidth*factor)+"px";
    img.style.height=Math.round(img.naturalHeight*factor)+"px";
    pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;
    pane.scrollTop=(pane.scrollHeight-pane.clientHeight)/2;
  };
  if(img.complete)resize();else img.onload=resize;
  const observer=new ResizeObserver(()=>{
    if(!pane.isConnected){observer.disconnect();return;}
    resize();
  });
  observer.observe(pane);
  pane.classList.toggle("pannable",zoom>1);
  pane.ondblclick=()=>{w.state.zoom=zoom>1?1:2;draw(w);};
  pane.onpointerdown=e=>{
    if(e.button||zoom<=1)return;
    const x=pane.scrollLeft,y=pane.scrollTop;
    e.preventDefault();drag(e,(dx,dy)=>{pane.scrollLeft=x-dx;pane.scrollTop=y-dy;});
  };
}

