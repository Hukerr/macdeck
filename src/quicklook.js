"use strict";
let viewer=null;
let showTimer=null;
function endQuickLook(){
  clearInterval(showTimer);
  clearTimeout(viewer?.resize);
  showTimer=null;
  viewer=null;
}
function quickLook(id=chosen.at(-1)){
  if(!id)return toast("先选中文件，再按空格。");
  if(!virtualItem(id))return;
  endQuickLook();
  const group=chosen.includes(id)?chosen.filter(key=>virtualItem(key)):[id];
  const w=front?.app==="finder"?front:null;
  const directory=contents(w).map(([key])=>key);
  const sequence=group.length>1||!directory.includes(id)?group:directory;
  viewer={group,sequence,index:sequence.indexOf(id),zoom:1,full:false,grid:false,w};
  paintLook();
  signal("quick",id);
}
function quickPage(id,f){
  if(viewer.grid){
    return `<div class="contact-sheet">${viewer.group.map(key=>{
      const file=virtualItem(key);
      return button("quick-pick:"+key,file.name,"",fileArt(key,file,92)+`<span>${esc(file.name)}</span>`,id===key?"selected":"");
    }).join("")}</div>`;
  }
  if(f.kind==="pdf")return `<div class="quick-pdf"><canvas></canvas></div>`;
  if(f.kind==="movie")return `<video controls autoplay playsinline src="${esc(urls.get(f.shot)||"")}" aria-label="${esc(f.name)}"></video>`;
  if(f.kind==="image"){
    return `<div class="light-table">
      <img alt="${esc(f.name)}" src="${imageUrl(f)}"
      style="transform:rotate(${f.turn||0}deg) scale(${viewer.zoom})" draggable="false"></div>`;
  }
  if(f.kind==="text")return `<pre style="font-size:${viewer.zoom*16}px">${formattedText(f.text,f.rich)}</pre>`;
  const subtitle=f.kind==="folder"?folderItems(id).length+" 项":fileType(f);
  return `<div class="quick-item">${fileArt(id,f,124)}<h3>${esc(f.name)}</h3><small>${subtitle}</small></div>`;
}
function paintLook(){
  if(!viewer)return;
  const {group,sequence,index,grid,full,zoom}=viewer;
  const id=sequence[index],f=viewer.attachment||virtualItem(id);
  if(!f){closeModal();return;}
  const many=group.length>1;
  const media=f.kind==="image"&&!grid&&!trashed(id)&&!viewer.attachment&&!viewer.fromPicker;
  const isPdf=f.kind==="pdf"&&!grid;
  if(isPdf&&viewer.pdfId!==id){viewer.pdfId=id;viewer.pdfPage=0;}
  const zoomable=(f.kind==="image"||isPdf||f.kind==="text")&&!grid;
  const controls=`<div class="look-lights">${button("dismiss","关闭快速查看","x")}
    ${button("quick-full",full?"退出全屏幕":"全屏幕",full?"minimize-2":"maximize-2")}</div>
    ${many?button("quick-grid","索引表  ⌘Return","layout-grid"):""}
    <b>${grid?group.length+" 个项目":esc(f.name)}</b><span class="grow"></span>
    ${media?button("quick-rotate","向左旋转，按住 Option 向右旋转","rotate-ccw")+button("quick-ink","标记","pen-line"):""}
    ${viewer.attachment?button("saveLookCopy:"+id,"存储到下载","download","存储到下载","soft"):!viewer.fromPicker&&!grid&&!trashed(id)&&f.kind!=="movie"?button("quickOpen:"+id,"打开","","打开","soft"):""}`;
  const navigation=`<footer>
    ${isPdf?button("quick-pdfPrev","上一页","chevron-up")+`<small>第 ${viewer.pdfPage+1} / ${pdfCount(f)} 页</small>`+button("quick-pdfNext","下一页","chevron-down"):""}
    ${sequence.length>1&&!grid?button("quick-prev","上一个","chevron-left")+
      `<small>${index+1} / ${sequence.length}</small>`+button("quick-next","下一个","chevron-right"):""}
    ${many&&full&&!grid?button("quick-play",showTimer?"暂停":"播放幻灯片",showTimer?"pause":"play"):""}
    ${zoomable?button("quick-minus","缩小  ⌘−","zoom-out")+button("quick-fit","还原缩放","",Math.round(zoom*100)+"%")+button("quick-plus","放大  ⌘+","zoom-in"):""}</footer>`;
  overlay("quick",`<div class="quickbox glass look ${full?"expanded":""}"><header>${controls}</header>
    <section>${quickPage(id,f)}</section>${grid?"":navigation}</div>`);
  const panel=$(".quickbox",shade);
  if(!full&&viewer.rect)Object.assign(panel.style,viewer.rect);
  if(isPdf){
    $("[data-do=quick-pdfPrev]",shade).disabled=viewer.pdfPage===0;
    $("[data-do=quick-pdfNext]",shade).disabled=viewer.pdfPage===pdfCount(f)-1;
    const area=$(".quick-pdf",shade);
    const render=()=>{
      const canvas=document.createElement("canvas");
      area.replaceChildren(canvas);
      standalonePdf(canvas,f,viewer.pdfPage,zoom);
    };
    let width=area.clientWidth,height=area.clientHeight;
    const watch=new ResizeObserver(()=>{
      if(!area.isConnected){watch.disconnect();return;}
      if(width===area.clientWidth&&height===area.clientHeight)return;
      width=area.clientWidth;height=area.clientHeight;
      clearTimeout(viewer.resize);
      viewer.resize=setTimeout(()=>{if(area.isConnected)render();},60);
    });
    watch.observe(area);
    render();
  }
  const img=$(".light-table img",shade);
  if(img){
    const table=img.parentElement;
    const update=()=>{
      const turn=!!(f.turn%180);
      img.style.width=(turn?table.clientHeight:table.clientWidth)+"px";
      img.style.height=(turn?table.clientWidth:table.clientHeight)+"px";
    };
    update();
    const observer=new ResizeObserver(()=>{
      if(!table.isConnected){observer.disconnect();return;}
      update();
    });
    observer.observe(table);
    img.addEventListener("dblclick",()=>quickCommand(viewer.zoom===1?"quick-plus":"quick-fit"));
    img.addEventListener("pointerdown",e=>{
      if(viewer.zoom<=1)return;
      e.preventDefault();
      const startX=img.offsetLeft+img.offsetWidth/2,startY=img.offsetTop+img.offsetHeight/2;
      drag(e,(dx,dy)=>{
        img.style.left=clamp(startX+dx,0,table.clientWidth)+"px";
        img.style.top=clamp(startY+dy,0,table.clientHeight)+"px";
      });
    });
  }
}
function quickCommand(action,arg){
  if(!viewer)return;
  const state=viewer;
  if(action!=="quick-next"&&action!=="quick-prev"){
    const playing=!!showTimer;
    clearInterval(showTimer);showTimer=null;
    if(action==="quick-play"&&!playing)showTimer=setInterval(()=>quickCommand("quick-next"),3200);
  }
  const id=state.sequence[state.index],f=state.attachment||virtualItem(id);
  if(f?.locked&&["quick-ink","quick-rotate"].includes(action)){endQuickLook();lockedPrompt(id);return;}
  switch(action){
    case "quick-grid":if(state.group.length>1)state.grid=!state.grid;break;
    case "quick-full":state.full=!state.full;break;
    case "quick-ink":{
      closeModal();
      const w=launch("preview",{file:id,another:true});
      w.state.edit=initialEdit(f);
      photoAction("markup",null,w);
      signal("markup");
      return;
    }
    case "quick-rotate":
      if(f?.kind!=="image"||trashed(id))return;
      checkpoint();
      f.turn=((f.turn||0)+(arg==="right"?90:270))%360;
      f.date=Date.now();
      syncFiles();
      signal("quickRotate",id);break;
    case "quick-pick":state.index=state.sequence.indexOf(arg);state.grid=false;state.zoom=1;signal("quickChoice",arg);break;
    case "quick-prev":case "quick-next":{
      if(state.attachment)return;
      const jump=action==="quick-prev"?-1:1;
      state.index=(state.index+jump+state.sequence.length)%state.sequence.length;
      state.zoom=1;
      const key=state.sequence[state.index];
      if(state.group.length===1){
        state.group=[key];
        if(contents(state.w).some(([file])=>file===key))selectFiles(state.w,[key]);
      }
      signal("quickPage",key);break;
    }
    case "quick-pdfPrev":case "quick-pdfNext":state.pdfPage=clamp(state.pdfPage+(action==="quick-pdfNext"?1:-1),0,pdfCount(f)-1);break;
    case "quick-minus":case "quick-plus":state.zoom=clamp(state.zoom+(action==="quick-minus"?-.25:.25),.25,4);break;
    case "quick-fit":state.zoom=1;break;
  }
  paintLook();
  if(state.grid)signal("quickGrid");
  if(action==="quick-pdfPrev"||action==="quick-pdfNext"){signal("quickPdf",state.pdfPage+1,id);save();}
}
function quickKey(e,key,cmd){
  const actions={arrowleft:"prev",arrowup:"prev",arrowright:"next",arrowdown:"next"};
  if(key===" "||cmd&&key==="y"){e.preventDefault();route("dismiss");return;}
  if($(".quick-pdf",shade)&&["arrowdown","pagedown","arrowup","pageup"].includes(key)){
    e.preventDefault();quickCommand(key.endsWith("down")?"quick-pdfNext":"quick-pdfPrev");return;
  }
  const name=cmd?({enter:"grid","-":"minus","=":"plus","+":"plus","0":"fit",f:"full"})[key]:actions[key];
  if(name){e.preventDefault();quickCommand("quick-"+name);}
  else if(key==="enter"&&viewer.grid){
    e.preventDefault();quickCommand("quick-pick",viewer.sequence[viewer.index]);
  }
}
shade.addEventListener("pointerdown",e=>{
  if(!viewer||viewer.full||e.button)return;
  const panel=e.target.closest(".quickbox.look");
  if(!panel)return;
  const r=panel.getBoundingClientRect();
  const resize=e.clientX>r.right-20&&e.clientY>r.bottom-20;
  if(!resize&&(!e.target.closest("header")||e.target.closest("button")))return;
  drag(e,(dx,dy)=>{
    if(!viewer)return;
    const width=resize?clamp(r.width+dx,345,innerWidth-r.x):r.width;
    const height=resize?clamp(r.height+dy,245,innerHeight-r.y):r.height;
    const left=resize?r.x:clamp(r.x+dx,0,innerWidth-r.width);
    const top=resize?r.y:clamp(r.y+dy,0,innerHeight-r.height);
    viewer.rect={position:"fixed",left:left+"px",top:top+"px",width:width+"px",height:height+"px",margin:"0"};
    Object.assign(panel.style,viewer.rect);
  });
});
