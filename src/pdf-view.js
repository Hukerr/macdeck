"use strict";

const pdfSessions=new WeakMap();
function releasePdf(w){
  const session=pdfSessions.get(w);
  if(!session)return;
  pdfSessions.delete(w);
  session.observer?.disconnect();
  session.pages?.disconnect();
  session.resize?.disconnect();
  clearTimeout(session.delay);
  session.lookup++;
  for(const pending of session.documents.values()){
    pending.then(doc=>doc.loadingTask.destroy()).catch(()=>{});
  }
}
function pdfSession(w,file){
  let session=pdfSessions.get(w);
  if(session&&session.id!==w.state.file){releasePdf(w);session=null;}
  if(!session){
    session={id:w.state.file,documents:new Map(),indices:new Map(),lookup:0};
    pdfSessions.set(w,session);
  }
  session.document=entry=>{
    const key=pdfSource(file,entry);
    if(!session.documents.has(key)){
      const ready=pdfSourceBlob(key).then(readPdf).catch(e=>{session.documents.delete(key);throw e;});
      session.documents.set(key,ready);
    }
    return session.documents.get(key);
  };
  return session;
}
function pdfThumbnail(entry,i,s){
  const current=i===s.pdfPage;
  return `<button data-do="pdfGo:${i}" class="pdf-thumb ${current?"here":""}" data-page="${i}" draggable="true"
    aria-label="第 ${i+1} 页" aria-pressed="${current}">
    <canvas></canvas><small>${entry.bookmark?icon("bookmark",12):""}${i+1}</small></button>`;
}
function pdfView(w,file){
  const s=w.state,rows=pdfPageList(file);
  s.pdfPage=clamp(s.pdfPage??file.lastPage??0,0,rows.length-1);
  s.pdfZoom??=1;
  const left=button("pdfSide","显示或隐藏缩略图","panel-left");
  const tools=`<div class="chrome-group pdf-scales">${button("pdfMinus","缩小　⌘−","zoom-out")}${button("pdfFit","适合窗口","maximize-2")}
    ${button("pdfPlus","放大　⌘+","zoom-in")}</div>
    <div class="chrome-group">${button("pdfTurn","向左旋转　⌘L","rotate-ccw")}
    ${button("pdfMark","显示标记工具栏","pen-line","",s.marking?"tool picked":"tool")}
    ${button("pdfTools","更多","circle-ellipsis")}</div>${button("pdfFind","查找　⌘F","search")}`;
  const search=s.pdfFinding?`<div class="pdf-find"><label class="searchbox">${icon("search",14)}
    <input type="search" data-input="pdfSearch" value="${esc(s.pdfQuery)}" placeholder="在文稿中查找" aria-label="查找 PDF 内容"></label>
    <small aria-live="polite"></small>${button("pdfHit:-1","上一处","chevron-left")}${button("pdfHit:1","下一处","chevron-right")}
    ${button("pdfEndFind","结束查找","x")}</div>`:"";
  const marks=s.marking?`<div class="pdf-markbar"><nav class="segments">
    ${button("pdfPen:highlight","高亮","","高亮",s.pdfTool==="box"?"":"selected")}
    ${button("pdfPen:box","方框","","方框",s.pdfTool==="box"?"selected":"")}</nav>
    ${button("pdfUndo","撤销　⌘Z","undo-2")}${button("pdfRedo","重做　⇧⌘Z","redo")}
    <span class="grow"></span>${button("pdfMark","完成标记","","完成","soft")}</div>`:"";
  const navigation=s.pdfOutline?`<div class="pdf-contents scroll"><small>正在读取目录…</small></div>`:
    `<div class="pdf-nav scroll">${rows.map((entry,i)=>pdfThumbnail(entry,i,s)).join("")}</div>`;
  const side=s.pdfNoSide?"":`<aside class="pdf-side">
    <div class="titlebar">${traffic()}${left}</div>
    ${navigation}
    <footer>${button("pdfInsert","从文件插入","plus")}${button("pdfExtract","提取当前页","copy")}${button("pdfDelete","删除当前页","trash-2")}</footer></aside>`;
  return `<div class="split pdf-reader ${s.pdfNoSide?"no-side":""}">
    ${side}<section>${titlebar(file.name,tools,s.pdfNoSide?left:"")}${search}${marks}
    <div class="pdf-scroll scroll" tabindex="0" aria-label="PDF 页面"><div class="pdf-paper"></div></div>
    <footer class="pdf-pager">${button("pdfStep:-1","上一页","chevron-left")}
    <span>第 <input type="number" min="1" max="${rows.length}" value="${s.pdfPage+1}" aria-label="前往页码"> 页，共 ${rows.length} 页</span>
    ${button("pdfStep:1","下一页","chevron-right")}<span class="grow"></span>
    ${button("pdfBookmark","添加或移除书签","bookmark","",rows[s.pdfPage].bookmark?"tool bookmarked":"tool")}<small class="pdf-scale"></small>${button("exportFiles","导出到 Windows","share","导出")}</footer>
    </section></div>`;
}
function pdfViewMenu(w){
  const s=w.state;
  const tick=enabled=>enabled?"✓　":"";
  return [["pdfSide",s.pdfNoSide?"显示边栏":"隐藏边栏"],
    ["pdfThumbnails",tick(!s.pdfNoSide&&!s.pdfOutline)+"缩略图"],
    ["pdfOutline",tick(!s.pdfNoSide&&s.pdfOutline)+"目录"],null,
    ["pdfMode:scroll",tick(s.pdfMode==="scroll")+"连续滚动"],
    ["pdfMode:single",tick(!s.pdfMode||s.pdfMode==="single")+"单页"],
    ["pdfMode:pair",tick(s.pdfMode==="pair")+"双页"],null,
    ["pdfMinus","缩小","⌘−"],["pdfPlus","放大","⌘+"],["pdfFit","适合窗口","⌘0"],null];
}
async function showPdfContents(w,session,file,rows){
  const container=$(".pdf-contents",w.el);
  const pages=new Map(),items=[];
  rows.forEach((entry,i)=>{
    const key=pdfSource(file,entry);
    if(!pages.has(key))pages.set(key,new Map());
    const lookup=pages.get(key);
    if(!lookup.has(entry.number))lookup.set(entry.number,i);
  });
  for(const [key,lookup] of pages){
    if(!container.isConnected)return;
    try{
      const source=await session.document({source:key});
      async function collect(outline,depth){
        for(const item of outline||[]){
          if(!container.isConnected||items.length>=1500)return;
          const dest=typeof item.dest==="string"?await source.getDestination(item.dest):item.dest;
          if(dest?.length){
            const page=Number.isInteger(dest[0])?dest[0]:await source.getPageIndex(dest[0]);
            const index=lookup.get(page+1);
            if(index!=null)items.push({index,title:item.title,depth});
          }
          if(depth<10&&item.items?.length)await collect(item.items,depth+1);
        }
      }
      await collect(await source.getOutline(),0);
    }catch{/* Some PDFs omit destinations or contain links to other documents. */}
  }
  if(!container.isConnected)return;
  const row=({index,title,depth})=>`<button data-do="pdfGo:${index}" data-page="${index}" style="--depth:${depth}" title="${esc(title)}"><span>${esc(title)}</span><small>${index+1}</small></button>`;
  const bookmarks=rows.map((entry,index)=>entry.bookmark?row({index,title:"第 "+(index+1)+" 页",depth:0}):"").join("");
  container.innerHTML=(bookmarks?"<b>书签</b>"+bookmarks:"")+"<b>目录</b>"+
    (items.length?items.map(row).join(""):"<small>此文稿没有目录</small>");
  updatePageButtons(w,w.state.pdfPage);
  if(front===w&&w.state.pdfOutline)signal("pdfOutline",true);
}
function updatePageButtons(w,index){
  const file=pdfRecord(w);
  if(!file)return;
  const field=$(".pdf-pager input",w.el);
  field.value=index+1;
  $("[data-do='pdfStep:-1']",w.el).disabled=!index;
  $("[data-do='pdfStep:1']",w.el).disabled=index===pdfCount(file)-1;
  $("[data-do=pdfBookmark]",w.el).classList.toggle("bookmarked",!!file.pdfOrder?.[index]?.bookmark);
  for(const button of $$(".pdf-side [data-page]",w.el)){
    const current=Number(button.dataset.page)===index;
    button.classList.toggle("here",current);
    button.setAttribute("aria-pressed",current);
    if(current)button.scrollIntoView({block:"nearest"});
  }
  for(const sheet of $$(".pdf-paper.here",w.el))sheet.classList.remove("here");
  $(".pdf-paper[data-index='"+index+"']",w.el)?.classList.add("here");
}
function positionPdf(w,index,announce=true){
  const f=pdfRecord(w);
  if(!f)return;
  if(w.state.pdfPage!==index)delete pdfSessions.get(w).selectPage;
  w.state.pdfPage=f.lastPage=index;
  updatePageButtons(w,index);
  if(announce){save();signal("pdfPage",index+1);}
}
function currentPaper(w){
  return $(".pdf-paper[data-index='"+w.state.pdfPage+"']",w.el);
}
function paintPaper(w,session,sheet,entry,area,zoom){
  if(!sheet.isConnected||sheet.childElementCount)return;
  const canvas=document.createElement("canvas");
  sheet.replaceChildren(canvas);
  session.document(entry).then(doc=>drawPdfPage(doc,entry,canvas,area,zoom)).then(page=>{
    if(!page||!canvas.isConnected)return;
    const viewport=page.getViewport({scale:1,rotation:(page.rotate+entry.turn)%360});
    sheet.viewport=viewport;
    canvas.onpointerdown=e=>startPdfMark(e,w,viewport);
    paintMatches(w,session,sheet);
    addSelectableText(w,page,canvas,viewport,entry).catch(()=>{if(canvas.isConnected)toast("此页暂时无法选择文字。");});
  }).catch(error=>{
    if(canvas.isConnected)sheet.textContent=error.name==="Error"?error.message:"无法显示此页，请重新打开 PDF。";
  });
}
function renderPdf(w,reset=false){
  const file=pdfRecord(w),pane=$(".pdf-scroll",w.el);
  if(!file||!pane?.clientWidth||!pane.clientHeight)return;
  const session=pdfSession(w,file),s=w.state,rows=pdfPageList(file);
  const pair=s.pdfMode==="pair",scroll=s.pdfMode==="scroll";
  const area={width:Math.max(80,pair?(pane.clientWidth-48)/2:pane.clientWidth-36),height:Math.max(80,pane.clientHeight-32)};
  const first=scroll?0:pair?s.pdfPage-s.pdfPage%2:s.pdfPage;
  const end=scroll?rows.length:Math.min(rows.length,first+(pair?2:1));
  const pageHeight=Math.round(area.height*s.pdfZoom);
  const gap=13;
  const stack=document.createElement("div");
  stack.className=scroll?"pdf-stack":pair?"pdf-pair":"pdf-single";
  session.pages?.disconnect();
  pane.onscroll=null;
  if(reset)pane.scrollLeft=0;
  $(".pdf-scale",w.el).textContent=Math.round(s.pdfZoom*100)+"%";
  if(scroll){
    stack.style.setProperty("--slot-height",pageHeight+"px");
    stack.style.gap=gap+"px";
    session.pages=new IntersectionObserver(events=>{
      for(const event of events){
        const sheet=event.target.firstElementChild;
        if(!sheet.isConnected)continue;
        if(event.isIntersecting)paintPaper(w,session,sheet,rows[Number(sheet.dataset.index)],area,s.pdfZoom);
        else sheet.replaceChildren();
      }
    },{root:pane,rootMargin:"65% 0px"});
  }
  for(let index=first;index<end;index++){
    const slot=document.createElement("div"),sheet=document.createElement("div");
    slot.className="pdf-slot";
    sheet.dataset.index=index;
    sheet.className="pdf-paper"+(s.marking?" marking":"")+(index===s.pdfPage?" here":"");
    slot.append(sheet);stack.append(slot);
    if(scroll)session.pages.observe(slot);
  }
  pane.replaceChildren(stack);
  pane.scrollTop=scroll?s.pdfPage*(pageHeight+gap):0;
  if(scroll){
    pane.onscroll=()=>{
      if(!pane.isConnected)return;
      const centered=pane.scrollTop+pane.clientHeight/2-12;
      const index=clamp(Math.floor(centered/(pageHeight+gap)),0,rows.length-1);
      if(index!==s.pdfPage)positionPdf(w,index);
    };
  }else for(const slot of stack.children){
    const sheet=slot.firstElementChild;
    paintPaper(w,session,sheet,rows[Number(sheet.dataset.index)],area,s.pdfZoom);
  }
  stack.onpointerdown=e=>{
    delete session.selectPage;
    const sheet=e.target.closest(".pdf-paper");
    if(sheet&&Number(sheet.dataset.index)!==s.pdfPage)positionPdf(w,Number(sheet.dataset.index));
  };
}
function showPdfPage(w,index,announce=true){
  const f=pdfRecord(w);
  if(!f)return;
  const page=clamp(Math.trunc(index)||0,0,pdfCount(f)-1);
  positionPdf(w,page,announce);
  const sheet=currentPaper(w);
  if(w.state.pdfMode==="scroll"&&sheet){
    const pane=$(".pdf-scroll",w.el);
    pane.scrollTop=sheet.parentElement.offsetTop-12;
    paintMatches(w,pdfSessions.get(w));
  }else if(w.state.pdfMode==="pair"&&sheet)paintMatches(w,pdfSessions.get(w));
  else renderPdf(w,true);
}
function preparePdf(w){
  const file=pdfRecord(w);
  const session=pdfSession(w,file),s=w.state,rows=pdfPageList(file);
  const pane=$(".pdf-scroll",w.el);
  session.resize?.disconnect();session.observer?.disconnect();session.pages?.disconnect();
  delete session.selectPage;
  session.lookup++;
  session.matches=[];session.hit=0;
  let width=pane.clientWidth,height=pane.clientHeight;
  session.resize=new ResizeObserver(()=>{
    if(!pane.isConnected||pane.clientWidth===width&&pane.clientHeight===height)return;
    width=pane.clientWidth;height=pane.clientHeight;
    clearTimeout(session.delay);
    session.delay=setTimeout(()=>{if(pane.isConnected)renderPdf(w);},105);
  });
  session.resize.observe(pane);
  if(!s.pdfNoSide&&s.pdfOutline)showPdfContents(w,session,file,rows);
  else if(!s.pdfNoSide){
    const root=$(".pdf-nav",w.el);
    session.observer=new IntersectionObserver(async entries=>{
      for(const event of entries){
        if(!event.isIntersecting||!event.target.isConnected)continue;
        const el=event.target,entry=rows[Number(el.dataset.page)];
        session.observer.unobserve(el);
        const canvas=$("canvas",el);
        try{
          const doc=await session.document(entry);
          await drawPdfPage(doc,entry,canvas,{width:Math.min(93,el.clientWidth-18),height:118});
        }catch{if(canvas.isConnected)canvas.replaceWith("无法预览");}
      }
    },{root,rootMargin:"250px"});
    for(const t of $$(".pdf-thumb",root))session.observer.observe(t);
  }
  const input=$(".pdf-pager input",w.el);
  input.onchange=()=>{
    const page=clamp(Math.trunc(Number(input.value)||1),1,rows.length);
    if(page!==s.pdfPage+1)showPdfPage(w,page-1);
    else input.value=page;
  };
  input.onfocus=()=>input.select();
  $(".pdf-reader",w.el).addEventListener("wheel",e=>{
    if(!e.ctrlKey)return;
    e.preventDefault();pdfCommand(w,e.deltaY>0?"pdfMinus":"pdfPlus");
  },{passive:false});
  const search=$("[data-input=pdfSearch]",w.el);
  if(search){
    search.oninput=()=>{s.pdfQuery=search.value;s.pdfHit=0;save();searchPdf(w);};
    search.onsearch=()=>search.oninput();
    if(s.pdfQuery)searchPdf(w);
  }
  const previous=s.pdfPage;
  showPdfPage(w,previous,false);
}
function pdfHistory(w){
  const s=w.state;
  if(s.pdfHistory?.file!==s.file)s.pdfHistory={file:s.file,undo:[],redo:[]};
  return s.pdfHistory;
}
function pdfRevision(w){
  const file=pdfRecord(w);
  return {pdfOrder:file.pdfOrder,page:w.state.pdfPage,date:file.date};
}
function restorePdfRevision(w,redo){
  if(lockedPrompt(w.state.file))return;
  const history=pdfHistory(w);
  const previous=(redo?history.redo:history.undo).pop();
  if(!previous)return toast(redo?"这份文稿没有可以重做的操作。":"这份文稿没有可以撤销的操作。");
  (redo?history.undo:history.redo).push(pdfRevision(w));
  const file=pdfRecord(w);
  file.pdfOrder=previous.pdfOrder;file.date=previous.date;
  w.state.pdfPage=file.lastPage=previous.page;
  syncFiles();
  signal(redo?"pdfRedo":"pdfUndo",previous.page+1,file);
}
function pdfEdit(w,page,change,signalName){
  const file=pdfRecord(w);
  if(!file||lockedPrompt(w.state.file))return;
  const rows=structuredClone(pdfPageList(file));
  change(rows);
  if(!rows.length)return toast("PDF 至少需要保留一页。");
  const history=pdfHistory(w);
  history.undo.push(pdfRevision(w));
  if(history.undo.length>30)history.undo.shift();
  history.redo=[];
  file.pdfOrder=rows;file.date=Date.now();
  w.state.pdfPage=file.lastPage=clamp(page,0,rows.length-1);
  syncFiles();
  signal(signalName,file.lastPage+1,file);
}
function pdfStamp(w,entry){
  const file=pdfRecord(w);
  return {...structuredClone(entry),source:pdfSource(file,entry)};
}
function startPdfMark(e,w,viewport){
  if(e.button||!w.state.marking)return;
  e.preventDefault();
  const canvas=e.currentTarget,rect=canvas.getBoundingClientRect();
  const index=Number(canvas.parentElement.dataset.index);
  const mark=document.createElement("i");
  const mode=w.state.pdfTool||"highlight";
  mark.className="pdf-stroke "+mode;
  canvas.parentElement.append(mark);
  const x0=e.clientX-rect.x,y0=e.clientY-rect.y;
  const point=(x,y)=>viewport.convertToPdfPoint(x*viewport.width/rect.width,y*viewport.height/rect.height);
  let x,y;
  drag(e,(dx,dy)=>{
    x=clamp(x0+dx,0,rect.width);y=clamp(y0+dy,0,rect.height);
    Object.assign(mark.style,{left:Math.min(x0,x)+"px",top:Math.min(y0,y)+"px",width:Math.abs(x0-x)+"px",height:Math.abs(y0-y)+"px"});
  },ev=>{
    mark.remove();
    if(ev.type!=="pointerup"||!canvas.isConnected||x==null||Math.abs(x-x0)<3||Math.abs(y-y0)<3)return;
    const [x1,y1]=point(x0,y0),[x2,y2]=point(x,y);
    const data={mode,x:Math.min(x1,x2),y:Math.min(y1,y2),width:Math.abs(x1-x2),height:Math.abs(y1-y2),color:mode==="highlight"?[1,.79,0]:[.94,.14,.1]};
    pdfEdit(w,index,rows=>{(rows[index].marks??=[]).push(data);},"pdfMarked");
  });
}
function paintMatches(w,session,paper){
  if(!paper){
    for(const sheet of $$(".pdf-paper",w.el))paintMatches(w,session,sheet);
    return;
  }
  const view=paper.viewport;
  if(!paper||!view)return;
  for(const el of $$(".pdf-match",paper))el.remove();
  for(const [i,hit] of (session.matches||[]).entries()){
    if(hit.page!==Number(paper.dataset.index))continue;
    for(const rect of hit.boxes){
      const [x1,y1,x2,y2]=mappedRectangle(view,rect);
      const marker=document.createElement("i");
      marker.className="pdf-match"+(i===session.hit?" active":"");
      Object.assign(marker.style,{left:100*Math.min(x1,x2)/view.width+"%",top:100*Math.min(y1,y2)/view.height+"%",
        width:100*Math.abs(x1-x2)/view.width+"%",height:100*Math.abs(y2-y1)/view.height+"%"});
      paper.append(marker);
    }
  }
  const current=$(".pdf-match.active",paper);
  if(current&&paper===currentPaper(w)&&w.state.pdfZoom>1)current.scrollIntoView({block:"nearest",inline:"nearest"});
}
function pdfMatches(items,query,page){
  let text="";
  const spans=[];
  for(const item of items){
    if(!item.str?.trim())continue;
    const str=item.str.toLowerCase().replace(/\s+/g,"");
    const start=text.length;
    text+=str;
    spans.push({start,end:text.length,item});
  }
  const hits=[];
  for(let i=text.indexOf(query);i>=0&&hits.length<500;i=text.indexOf(query,i+query.length)){
    const boxes=[];
    for(const {start,end,item} of spans){
      if(start>=i+query.length)break;
      if(end<=i)continue;
      const [,b,,,x,y]=item.transform;
      const left=Math.max(0,i-start)/(end-start),right=Math.min(1,(i+query.length-start)/(end-start));
      if(b!==0)boxes.push([x-item.height,y,x,y+item.width]);
      else boxes.push([x+item.width*left,y-item.height*.2,x+item.width*right,y+item.height*.9]);
    }
    hits.push({page,boxes});
  }
  return hits;
}
async function searchPdf(w){
  const file=pdfRecord(w),session=pdfSessions.get(w);
  const query=w.state.pdfQuery.trim().toLowerCase().replace(/\s+/g,"");
  const token=++session.lookup;
  session.matches=[];session.hit=0;
  const label=$(".pdf-find small",w.el);
  label.textContent="";
  paintMatches(w,session);
  if(!query)return;
  const hits=[];
  label.textContent="查找中…";
  try{
    for(const [index,entry] of pdfPageList(file).entries()){
      if(token!==session.lookup)return;
      const key=pdfSource(file,entry)+":"+entry.number;
      if(!session.indices.has(key)){
        const pdf=await session.document(entry);
        const page=await pdf.getPage(entry.number);
        const {items}=await page.getTextContent();
        session.indices.set(key,items);
      }
      hits.push(...pdfMatches(session.indices.get(key),query,index));
      if(hits.length>=500)break;
    }
    if(token!==session.lookup)return;
    session.matches=hits;
    if(!hits.length){label.textContent="未找到";return;}
    choosePdfHit(w,Math.min(hits.length-1,w.state.pdfHit||0));
    signal("pdfMatch",query);
  }catch{
    if(token===session.lookup)label.textContent="查找失败";
  }
}
function choosePdfHit(w,delta){
  const session=pdfSessions.get(w),hits=session.matches;
  if(!hits.length)return;
  session.hit=(session.hit+delta+hits.length)%hits.length;
  w.state.pdfHit=session.hit;save();
  $(".pdf-find small",w.el).textContent=(session.hit+1)+" / "+hits.length;
  const page=hits[session.hit].page;
  if(page!==w.state.pdfPage)showPdfPage(w,page);
  else paintMatches(w,session);
  if(delta)signal("pdfHit",session.hit+1);
}
function insertPdfPages(w,id){
  const other=data.files[id];
  if(other?.kind!=="pdf"||trashed(id))return;
  const insert=pdfPageList(other).map(entry=>({...structuredClone(entry),source:pdfSource(other,entry)}));
  const at=w.state.pdfPage+1;
  pdfEdit(w,at,list=>list.splice(at,0,...insert),"pdfMerged");
}
function newPdfFromPage(w,index,dir="desktop"){
  const file=pdfRecord(w);
  if(!file)return;
  const entry=pdfStamp(w,pdfPageList(file)[index]);
  const name=file.name.replace(/\.pdf$/i,"")+" 第 "+(index+1)+" 页.pdf";
  const id=addFile(dir,name,"pdf",{pages:1,pdfOrder:[entry]});
  signal("pdfExtracted",index+1,id);
  return id;
}
function pdfToolItems(w){
  return [["pdfTurn","向左旋转","⌘L"],["pdfTurnRight","向右旋转","⌘R"],["pdfMark","标记工具栏"],
    null,["pdfDuplicate","复制当前页"],["pdfInsert","从文件插入…"],["pdfExtract","将此页提取到桌面"],
    ["pdfDelete","删除当前页","Delete",pdfCount(pdfRecord(w))<=1],null,["exportPage","仅导出当前页…"],["exportFiles","导出到 Windows…"]];
}
function pdfCommand(w,action,arg,el){
  const f=pdfRecord(w);
  if(!f)return false;
  const s=w.state,index=s.pdfPage;
  switch(action){
    case "pdfCopy":document.execCommand("copy");break;
    case "pdfSelect":selectPdfText(w);break;
    case "pdfHighlight":highlightPdfText(w);break;
    case "pdfGo":showPdfPage(w,Number(arg));break;
    case "pdfStep":showPdfPage(w,index+Number(arg));break;
    case "pdfSide":s.pdfNoSide=!s.pdfNoSide;draw(w);break;
    case "pdfThumbnails":case "pdfOutline":
      s.pdfNoSide=false;s.pdfOutline=action==="pdfOutline";draw(w);save();
      if(!s.pdfOutline)signal("pdfOutline",false);
      break;
    case "pdfMode":
      s.pdfMode=arg;renderPdf(w,true);save();signal("pdfMode",arg);break;
    case "pdfBookmark":
      pdfEdit(w,index,rows=>{rows[index].bookmark=!rows[index].bookmark;},"pdfBookmark");break;
    case "pdfBlank":
      pdfEdit(w,index+1,rows=>rows.splice(index+1,0,{source:"blank",number:1,turn:0}),"pdfInserted");break;
    case "pdfMark":if(lockedPrompt(s.file))break;s.marking=!s.marking;draw(w);signal("pdfTools",s.marking);break;
    case "pdfPen":s.pdfTool=arg;draw(w);signal("pdfPen",arg);save();break;
    case "pdfTools":menuFor(el,pdfToolItems(w),"menu",true);signal("pdfMenu");break;
    case "pdfMinus":case "pdfPlus":case "pdfFit":
      s.pdfZoom=action==="pdfFit"?1:clamp(s.pdfZoom+(action==="pdfPlus"?.25:-.25),.5,4);
      renderPdf(w);signal("pdfZoom",s.pdfZoom);break;
    case "pdfFind":
      if(!s.pdfFinding){s.pdfFinding=true;draw(w);}
      $("[data-input=pdfSearch]",w.el).select();signal("pdfFind");break;
    case "pdfEndFind":s.pdfFinding=false;s.pdfQuery="";s.pdfHit=0;draw(w);save();signal("pdfEndFind");break;
    case "pdfHit":choosePdfHit(w,Number(arg));break;
    case "pdfTurn":case "pdfTurnRight":
      pdfEdit(w,index,pages=>{pages[index].turn=(pages[index].turn+(action==="pdfTurn"?270:90))%360;},"pdfRotated");break;
    case "pdfDuplicate":
      pdfEdit(w,index+1,pages=>pages.splice(index+1,0,structuredClone(pages[index])),"pdfDuplicate");break;
    case "pdfDelete":pdfEdit(w,index,pages=>pages.splice(index,1),"pdfRemoved");break;
    case "pdfExtract":newPdfFromPage(w,index);toast("当前页已保存到桌面。");break;
    case "pdfInsert":{
      const files=entries().filter(([key,file])=>file.kind==="pdf"&&key!==s.file&&!trashed(key));
      const choices=files.map(([id,file])=>["insertDoc:"+id,file.name]);
      if(choices.length)choices.push(null);
      choices.push(["pdfBlank","插入空白页"]);
      const anchor=el?.isConnected?el:$("[data-do=pdfTools]",w.el);
      menuFor(anchor,choices,"menu",true);
      signal("pdfInsertMenu");
      break;
    }
    case "insertDoc":insertPdfPages(w,arg);break;
    case "pdfUndo":case "pdfRedo":restorePdfRevision(w,action==="pdfRedo");break;
    case "pdfSave":{
      const owner=data;
      flush().then(ok=>{
        if(data!==owner||!ok)return;
        toast("已存储练习副本。");signal("pdfSaved");
      });
      break;
    }
    default:return false;
  }
  return true;
}
function pdfShortcut(w,e,key,cmd,typing){
  if(!pdfRecord(w))return false;
  const s=w.state;
  if(key==="escape"&&s.pdfFinding)return pdfCommand(w,"pdfEndFind");
  if(key==="enter"&&e.target.matches(".pdf-find input"))return pdfCommand(w,"pdfHit",e.shiftKey?-1:1);
  if(key==="enter"&&e.target.matches(".pdf-pager input")){
    e.target.blur();return true;
  }
  if(cmd&&!e.altKey){
    if(!typing&&key==="a")return pdfCommand(w,"pdfSelect");
    if(key==="g"&&s.pdfFinding)return pdfCommand(w,"pdfHit",e.shiftKey?-1:1);
    const actions={f:"pdfFind",l:"pdfTurn",r:"pdfTurnRight","=":"pdfPlus","+":"pdfPlus","-":"pdfMinus","0":"pdfFit",s:"pdfSave"};
    if(key==="z"&&!typing)return pdfCommand(w,e.shiftKey?"pdfRedo":"pdfUndo");
    if(actions[key])return pdfCommand(w,actions[key]);
  }
  if(typing)return false;
  if(["backspace","delete"].includes(key)&&$(".pdf-thumb:focus",w.el))return pdfCommand(w,"pdfDelete");
  if(key==="home"||key==="end")return pdfCommand(w,"pdfGo",key==="home"?0:pdfCount(pdfRecord(w))-1);
  if(s.pdfMode==="scroll"&&!cmd&&!e.altKey&&!$(".pdf-thumb:focus",w.el)&&["arrowup","arrowdown","pageup","pagedown"," "].includes(key)){
    const pane=$(".pdf-scroll",w.el);
    const direction=key.endsWith("up")||key===" "&&e.shiftKey?-1:1;
    pane.scrollTop+=direction*(key.startsWith("arrow")?38:pane.clientHeight*.93);return true;
  }
  if(!cmd&&["pageup","pagedown","arrowup","arrowdown","arrowleft","arrowright"].includes(key)){
    return pdfCommand(w,"pdfStep",["pageup","arrowup","arrowleft"].includes(key)?-1:1);
  }
  return false;
}
let draggedPage=null;
document.addEventListener("dragstart",e=>{
  const chip=e.target.closest(".pdf-thumb");
  if(!chip)return;
  draggedPage={w:getWin(chip),index:Number(chip.dataset.page)};
  e.dataTransfer.setData("text/plain","第 "+(draggedPage.index+1)+" 页");
  e.dataTransfer.effectAllowed="copyMove";
});
function pdfDrop(e){
  const target=e.target.closest(".pdf-thumb,.pdf-nav");
  const dest=getWin(target);
  const draggedFile=dragged.length===1&&data.files[dragged[0]]?.kind==="pdf";
  if(!draggedPage&&!(dest&&draggedFile))return;
  const place=dropLocation(e.target);
  if(!dest&&!(place&&targetFolder(place.dir)))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.type==="dragover"){
    e.dataTransfer.dropEffect=draggedPage?.w===dest&&!e.altKey?"move":"copy";
    clearDrop();(target||place.el).classList.add("drop-target");return;
  }
  clearDrop();
  if(draggedFile&&!draggedPage){
    const id=dragged[0];dragged=[];focusWin(dest);insertPdfPages(dest,id);return;
  }
  const {w,index}=draggedPage;draggedPage=null;
  if(!pdfRecord(w))return;
  if(!dest){newPdfFromPage(w,index,place.dir);return;}
  const at=Number(target.dataset.page??pdfCount(pdfRecord(dest)));
  if(w===dest&&at===index&&!e.altKey)return;
  const info=pdfStamp(w,pdfPageList(pdfRecord(w))[index]);
  focusWin(dest);
  pdfEdit(dest,at,rows=>{
    if(w===dest&&!e.altKey)rows.splice(index,1);
    rows.splice(at,0,info);
  },"pdfReordered");
}
document.addEventListener("dragover",pdfDrop,true);
document.addEventListener("drop",pdfDrop,true);
document.addEventListener("dragend",()=>{draggedPage=null;clearDrop();});

async function addSelectableText(w,page,canvas,viewport,entry){
  if(w.state.marking)return;
  const content=await page.getTextContent();
  if(!canvas.isConnected)return;
  const session=pdfSessions.get(w);
  if(!session)return;
  session.indices.set(pdfSource(pdfRecord(w),entry)+":"+entry.number,content.items);
  const reader=await pdfReader();
  if(!canvas.isConnected)return;
  const overlay=document.createElement("div");
  overlay.className="pdf-text";
  const scale=canvas.clientWidth/viewport.width;
  const scaled=page.getViewport({scale,rotation:viewport.rotation});
  overlay.style.setProperty("--total-scale-factor",scaled.scale);
  const layer=new reader.TextLayer({container:overlay,viewport:scaled,textContentSource:content});
  canvas.parentElement.append(overlay);
  await layer.render();
  if(canvas.isConnected&&front===w&&session.selectPage===w.state.pdfPage&&canvas.parentElement===currentPaper(w)){
    delete session.selectPage;
    getSelection().selectAllChildren(overlay);
  }
}
function pdfTextSelection(w){
  const text=$(".pdf-text",currentPaper(w)||w.el);
  const sel=getSelection();
  if(!text||!sel.rangeCount||!text.contains(sel.anchorNode)||!text.contains(sel.focusNode))return "";
  return sel.toString();
}
function selectPdfText(w){
  const sheet=currentPaper(w);
  if(!sheet||w.state.marking)return;
  const text=$(".pdf-text",sheet);
  const session=pdfSessions.get(w);
  if(!text?.childElementCount){
    session.selectPage=w.state.pdfPage;
    return;
  }
  delete session.selectPage;
  getSelection().selectAllChildren(text);
}
function highlightPdfText(w){
  const selection=getSelection(),sheet=currentPaper(w);
  if(!sheet?.viewport||!pdfTextSelection(w).trim())return false;
  const viewport=sheet.viewport;
  const canvas=$("canvas",sheet);
  const bounds=canvas.getBoundingClientRect();
  const point=(x,y)=>viewport.convertToPdfPoint((x-bounds.x)*viewport.width/bounds.width,(y-bounds.y)*viewport.height/bounds.height);
  const marks=[];
  for(const rect of selection.getRangeAt(0).getClientRects()){
    if(rect.width<1||rect.height<1)continue;
    const [x1,y1]=point(rect.left,rect.top),[x2,y2]=point(rect.right,rect.bottom);
    marks.push({mode:"highlight",x:Math.min(x1,x2),y:Math.min(y1,y2),width:Math.abs(x1-x2),height:Math.abs(y1-y2),color:[1,.79,0]});
  }
  const index=w.state.pdfPage;
  if(!marks.length)return false;
  pdfEdit(w,index,rows=>{(rows[index].marks??=[]).push(...marks);},"pdfMarked");
  return true;
}
document.addEventListener("copy",e=>{
  if(!pdfRecord(front)||modalType)return;
  const content=pdfTextSelection(front);
  if(content){
    recordClip({text:content});
    e.clipboardData.setData("text/plain",content);
    e.preventDefault();signal("pdfCopied",content);
  }
});
document.addEventListener("contextmenu",e=>{
  const w=getWin(e.target);
  if(!pdfRecord(w))return;
  const thumbnail=e.target.closest(".pdf-thumb");
  if(thumbnail){
    e.preventDefault();e.stopImmediatePropagation();
    showPdfPage(w,Number(thumbnail.dataset.page));
    menuAt(e.clientX,e.clientY,pdfToolItems(w));
    return;
  }
  if(!e.target.closest(".pdf-text")||!pdfTextSelection(w))return;
  e.preventDefault();e.stopImmediatePropagation();
  menuAt(e.clientX,e.clientY,[["pdfCopy","拷贝","⌘C"],["pdfHighlight","高亮所选文字"],["pdfSelect","全选本页","⌘A"]]);
});

