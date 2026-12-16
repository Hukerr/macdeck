"use strict";

function samplePdf(){
  return {name:"湖边的周六.pdf",kind:"pdf",parent:"documents",pages:3,bytes:500192,date:Date.now(),sample:true};
}
let pdfComponents,readerReady,writerReady;
async function unpackPdfEngine(){
  // The engine is a local, pinned ZIP resource. Only its three checked modules are executable.
  const response=await fetch("assets/pdf-engine.bin");
  if(!response.ok)throw new Error("无法载入 PDF 阅读组件。");
  const bytes=new Uint8Array(await response.arrayBuffer());
  const hash=await crypto.subtle.digest("SHA-256",bytes);
  const actual=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("");
  if(actual!=="42ca97ee41ae514f9735ddf14bd9b194970fcc948d40b1f65497133103b9fb6a")throw new Error("PDF 阅读组件校验失败。");
  return readZip(bytes);
}
async function engineModule(file){
  const files=await (pdfComponents??=unpackPdfEngine());
  const bytes=await files.get(file).read();
  return URL.createObjectURL(new Blob([bytes],{type:"text/javascript"}));
}
async function pdfReader(){
  if(!readerReady)readerReady=(async()=>{
    const [source,worker]=await Promise.all([engineModule("display.mjs"),engineModule("engine.mjs")]);
    const reader=await import(source);
    reader.GlobalWorkerOptions.workerSrc=worker;
    return reader;
  })().catch(err=>{readerReady=null;pdfComponents=null;throw err;});
  return readerReady;
}
function pdfWriter(){
  if(!writerReady)writerReady=engineModule("writer.mjs").then(url=>import(url)).catch(error=>{
    writerReady=null;pdfComponents=null;throw error;
  });
  return writerReady;
}
class LocalPdfAssets{
  async fetch({filename}){
    const assets=await pdfComponents;
    const resource=assets.get(filename);
    if(!resource||!/\.(?:pfb|ttf|bcmap|wasm)$/.test(filename))throw new Error("缺少 PDF 字体或解码组件。");
    return (await resource.read()).slice();
  }
}
async function readPdf(blob){
  const reader=await pdfReader();
  const bytes=new Uint8Array(await blob.arrayBuffer());
  const task=reader.getDocument({
    data:bytes,BinaryDataFactory:LocalPdfAssets,useWorkerFetch:false,disableWorkerRendering:true,
    useSystemFonts:true,enableXfa:false,maxImageSize:67108864,canvasMaxAreaInBytes:67108864,verbosity:0
  });
  try{return await task.promise;}
  catch(error){
    await task.destroy().catch(()=>{});
    if(error.name==="PasswordException")throw new Error("这份 PDF 已加密，请用解锁后的副本练习。");
    throw new Error("无法读取 PDF，请检查文稿是否完整。");
  }
}
function pdfPageList(file){
  return file.pdfOrder||Array.from({length:file.pages},(_,i)=>({number:i+1,turn:0}));
}
function pdfCount(file){return file.pdfOrder?.length||file.pages;}
function pdfRecord(view){
  const file=data.files[view?.state?.file];
  return view?.app==="preview"&&file?.kind==="pdf"?file:null;
}
async function pdfOriginal(file){
  if(file.shot)return storedBlob(file.shot);
  const response=await fetch("assets/weekend.pdf");
  if(!response.ok)throw new Error("找不到周末手册。");
  return response.blob();
}
function pdfSource(file,entry){
  return entry.source??file.shot??"builtin";
}
let blankPdf;
async function pdfSourceBlob(key){
  if(key==="blank"){
    if(!blankPdf){
      const {PDFDocument}=await pdfWriter();
      const doc=await PDFDocument.create();doc.addPage();
      blankPdf=new Blob([await doc.save()],{type:"application/pdf"});
    }
    return blankPdf;
  }
  return key==="builtin"?pdfOriginal({}):storedBlob(key);
}
async function pdfResult(file,selection){
  if(!file.pdfOrder&&!selection)return pdfOriginal(file);
  const {PDFDocument,degrees,rgb,PDFHexString}=await pdfWriter();
  const output=await PDFDocument.create();
  const order=selection||pdfPageList(file);
  const groups=new Map();
  for(const [i,entry] of order.entries()){
    const key=pdfSource(file,entry);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(i);
  }
  const sheets=new Array(order.length),titles=new Map();
  for(const [key,indices] of groups){
    const source=await pdfSourceBlob(key);
    const input=await PDFDocument.load(await source.arrayBuffer(),{updateMetadata:false});
    if(input.catalog.has(input.context.obj("Outlines"))){
      const original=await readPdf(source);
      try{
        for(const item of await original.getOutline()||[]){
          const dest=typeof item.dest==="string"?await original.getDestination(item.dest):item.dest;
          if(!dest?.length)continue;
          const number=(Number.isInteger(dest[0])?dest[0]:await original.getPageIndex(dest[0]))+1;
          const match=indices.find(i=>order[i].number===number);
          if(match!=null)titles.set(match,item.title);
        }
      }catch{/* Skip unresolved links when rebuilding the table of contents. */}
      finally{await original.loadingTask.destroy().catch(()=>{});}
    }
    const pages=await output.copyPages(input,indices.map(i=>order[i].number-1));
    indices.forEach((index,j)=>sheets[index]=pages[j]);
  }
  sheets.forEach((page,i)=>{
    page.setRotation(degrees((page.getRotation().angle+order[i].turn)%360));
    for(const mark of order[i].marks||[]){
      const {x,y,width,height}=mark;
      const color=rgb(...mark.color);
      if(mark.mode==="highlight")page.drawRectangle({x,y,width,height,color,opacity:.33});
      else page.drawRectangle({x,y,width,height,borderColor:color,borderWidth:2});
    }
    output.addPage(page);
  });
  order.forEach((entry,i)=>{
    if(entry.bookmark&&!titles.has(i))titles.set(i,"第 "+(i+1)+" 页");
  });
  if(titles.size){
    const ctx=output.context,outline=ctx.nextRef();
    const items=[...titles].sort(([a],[b])=>a-b).map(([index,title])=>({index,title,ref:ctx.nextRef()}));
    for(const [i,{index,title,ref}] of items.entries()){
      const node={Title:PDFHexString.fromText(title),Parent:outline,Dest:[sheets[index].ref,"Fit"]};
      if(i)node.Prev=items[i-1].ref;
      if(i+1<items.length)node.Next=items[i+1].ref;
      ctx.assign(ref,ctx.obj(node));
    }
    ctx.assign(outline,ctx.obj({Type:"Outlines",First:items[0].ref,Last:items.at(-1).ref,Count:items.length}));
    output.catalog.set(ctx.obj("Outlines"),outline);
  }
  output.setTitle(file.name.replace(/\.pdf$/i,""));
  output.setCreator("MacDeck");
  return new Blob([await output.save()],{type:"application/pdf"});
}
function mappedRectangle(view,[x1,y1,x2,y2]){
  return [...view.convertToViewportPoint(x1,y1),...view.convertToViewportPoint(x2,y2)];
}
async function drawPdfPage(documentPdf,pageInfo,canvas,extent,scale=1){
  const page=await documentPdf.getPage(pageInfo.number);
  if(!canvas.isConnected)return;
  const rotation=(page.rotate+pageInfo.turn)%360;
  const unit=page.getViewport({scale:1,rotation});
  const ratio=Math.min(extent.width/unit.width,extent.height/unit.height)*scale;
  const cssWidth=Math.max(1,Math.round(unit.width*ratio));
  const cssHeight=Math.max(1,Math.round(unit.height*ratio));
  const quality=Math.min(Math.max(devicePixelRatio,1.5),Math.sqrt(10000000/(cssWidth*cssHeight)));
  const vp=page.getViewport({scale:ratio*quality,rotation});
  const buffer=document.createElement("canvas");
  buffer.width=Math.ceil(vp.width);buffer.height=Math.ceil(vp.height);
  const context=buffer.getContext("2d",{alpha:false});
  const renderer=page.render({canvasContext:context,viewport:vp});
  await renderer.promise;
  if(!canvas.isConnected)return;
  for(const mark of pageInfo.marks||[]){
    const [x1,y1,x2,y2]=mappedRectangle(vp,[mark.x,mark.y,mark.x+mark.width,mark.y+mark.height]);
    context.fillStyle=context.strokeStyle="rgb("+mark.color.map(c=>Math.round(c*255)).join(",")+")";
    if(mark.mode==="highlight"){
      context.globalAlpha=.33;context.fillRect(x1,y1,x2-x1,y2-y1);context.globalAlpha=1;
    }else{
      context.lineWidth=Math.max(1,2*vp.scale);context.strokeRect(x1,y1,x2-x1,y2-y1);
    }
  }
  canvas.width=buffer.width;canvas.height=buffer.height;
  canvas.style.width=cssWidth+"px";canvas.style.height=cssHeight+"px";
  canvas.getContext("2d").drawImage(buffer,0,0);
  canvas.classList.add("painted");
  return page;
}
async function standalonePdf(canvas,file,index,zoom=1){
  let doc;
  try{
    const entry=pdfPageList(file)[index];
    const blob=await pdfSourceBlob(pdfSource(file,entry));
    if(!canvas.isConnected)return;
    doc=await readPdf(blob);
    if(!canvas.isConnected)return;
    const pane=canvas.parentElement;
    await drawPdfPage(doc,pdfPageList(file)[index],canvas,{width:pane.clientWidth-32,height:pane.clientHeight-30},zoom);
  }catch(e){
    if(canvas.isConnected)canvas.parentElement.textContent="PDF 预览失败，请重新打开。";
  }finally{await doc?.loadingTask.destroy().catch(()=>{});}
}

const pdfCovers=new Map();
const coverQueue=new Set();
let drawingCover=false;
const visibleCovers=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(!entry.isIntersecting)continue;
    visibleCovers.unobserve(entry.target);
    coverQueue.add(entry.target);
  }
  paintCovers();
},{rootMargin:"90px"});
customElements.define("pdf-cover",class extends HTMLElement {
  connectedCallback(){
    if(this.firstChild)return;
    if(this.closest(".info-art")){coverQueue.add(this);paintCovers();}
    else visibleCovers.observe(this);
  }
  disconnectedCallback(){visibleCovers.unobserve(this);coverQueue.delete(this);}
});
async function paintCovers(){
  if(drawingCover)return;
  drawingCover=true;
  try{
    for(const node of coverQueue){
      coverQueue.delete(node);
      if(!node.isConnected)continue;
      const file=data.files[node.dataset.file]||phoneFile(node.dataset.file)||attachmentFor(node.dataset.file);
      if(file?.kind!=="pdf")continue;
      const first=file.pdfOrder?.[0]||{number:1,turn:0};
      const key=pdfSource(file,first)+JSON.stringify(first);
      let url=pdfCovers.get(key);
      if(!url){
        const buffer=document.createElement("canvas");
        node.append(buffer);
        let pdf;
        try{
          pdf=await readPdf(await pdfSourceBlob(pdfSource(file,first)));
          await drawPdfPage(pdf,first,buffer,{width:155,height:155});
          if(!node.isConnected)continue;
          url=buffer.toDataURL("image/webp",.87);
          if(pdfCovers.size>=60)pdfCovers.delete(pdfCovers.keys().next().value);
          pdfCovers.set(key,url);
        }catch{continue;}
        finally{buffer.remove();await pdf?.loadingTask.destroy().catch(()=>{});}
      }
      if(!node.isConnected)continue;
      const image=new Image();
      image.draggable=false;image.alt="";image.src=url;
      node.replaceChildren(image);
    }
  }finally{drawingCover=false;}
}

// Keep extracted text only in memory. Each search reads unique source pages in order.
const pdfIndexes=new WeakMap(),pendingSearches=new WeakMap();
function findPdfText(file,query){
  if(!query||file?.kind!=="pdf")return -1;
  const filters=typeof query==="string"?documentQuery(query):query;
  if(filters.kind&&!["files","pdf"].includes(filters.kind)||!filters.text)return -1;
  const cached=pdfIndexes.get(file);
  if(!cached||cached.order!==file.pdfOrder)return -1;
  const normalized=filters.text.replace(/\s+/g,"");
  return normalized?cached.text.findIndex(text=>text.includes(normalized)):-1;
}
const documentKinds={
  pdf:"pdf",图片:"image",图像:"image",照片:"image",image:"image",images:"image",photo:"image",
  文稿:"text",文本:"text",text:"text",文件夹:"folder",folder:"folder",文件:"files",file:"files",
  影片:"movie",视频:"movie",电影:"movie",movie:"movie",video:"movie",归档:"zip",zip:"zip",
  应用程序:"apps",应用:"apps",app:"apps",设置:"settings",系统设置:"settings",settings:"settings",
  日历:"calendar",日程:"calendar",calendar:"calendar",提醒事项:"reminders",reminders:"reminders",
  邮件:"mail",电子邮件:"mail",mail:"mail",备忘录:"notes",notes:"notes",联系人:"contacts",通讯录:"contacts",
  快捷指令:"shortcuts",书签:"bookmarks",bookmark:"bookmarks"
};
function documentQuery(raw){
  const criteria={kind:"",name:"",tag:""};
  const stripped=raw.toLowerCase().trim().replace(/(?:^|\s)(?:(种类|类型|kind|标签|tag|名称|name|标题|title)[:：]|\/)(?:"([^"]+)"|(\S+))/gu,
    (match,prefix,quoted,plain)=>{
      const value=quoted||plain;
      if(["名称","name","title","标题"].includes(prefix))criteria.name=value;
      else if(["tag","标签"].includes(prefix))criteria.tag=value;
      else if(Object.hasOwn(documentKinds,value))criteria.kind=documentKinds[value];
      else return match;
      return " ";
    });
  criteria.text=stripped.trim().replace(/^["“](.*)["”]$/u,"$1");
  return criteria;
}
function matchesDocument(file,filters){
  const {name,tag,kind,text}=filters;
  if(kind&&kind!=="files"&&kind!==file.kind)return false;
  const filename=file.name.toLowerCase();
  if(name&&!filename.includes(name))return false;
  if(tag&&!file.tags?.some(i=>normalizedTerm(tagName(i)).includes(tag)))return false;
  return !text||filename.includes(text)||file.text?.toLowerCase().includes(text)||
    normalizedTerm(file.comment).includes(text)||file.tags?.some(i=>normalizedTerm(tagName(i)).includes(text))||findPdfText(file,filters)>=0;
}
function searchPdfContents(query,root,includeContents=false){
  clearTimeout(pendingSearches.get(root));
  const filters=documentQuery(query);
  if(!includeContents&&(!filters.text||filters.kind&&!["pdf","files"].includes(filters.kind)))return;
  const files=entries().filter(([id,file])=>{
    if(file.kind!=="pdf"||trashed(id))return false;
    const index=pdfIndexes.get(file);
    return !index||index.order!==file.pdfOrder;
  }).map(([,file])=>file);
  if(!files.length)return;
  const origin=data;
  const field=$("[data-input=spot],[data-input=files]",root);
  const view=root===shade?null:getWin(root);
  const model=view&&finderSearchModel(view);
  const waiting=()=>{
    if(pendingSearches.get(root)!==timer||origin!==data||!root.isConnected)return false;
    if(view&&finderSearchModel(view)!==model)return false;
    if(!field)return !!model&&view?.state.noToolbar;
    return field.isConnected&&field.value.trim().toLowerCase()===query.trim().toLowerCase();
  };
  const timer=setTimeout(async()=>{
    for(const file of files){
      if(!waiting())return;
      const before=file.pdfOrder;
      const sources=new Map(),text=[];
      let length=0;
      try{
        for(const entry of pdfPageList(file)){
          if(!waiting())return;
          const key=pdfSource(file,entry);
          if(!sources.has(key))sources.set(key,await readPdf(await pdfSourceBlob(key)));
          const page=await sources.get(key).getPage(entry.number);
          const content=await page.getTextContent();
          const body=content.items.map(item=>item.str).join("").toLowerCase().replace(/\s+/g,"");
          text.push(body);
          length+=body.length;
          page.cleanup();
          if(length>4000000)break;
        }
      }catch{/* Image-only and damaged pages remain searchable by file name. */}
      finally{for(const pdf of sources.values())await pdf.loadingTask.destroy().catch(()=>{});}
      if(file.pdfOrder===before)pdfIndexes.set(file,{order:before,text});
    }
    if(!waiting()||root===shade&&![0,2].includes(scope))return;
    if(root===shade){
      const selected=$(".results .current",root)?.dataset.do;
      const scroll=$(".results",root).scrollTop;
      showResults(field.value);
      const results=$(".results",root);
      const previous=$$("button",results).find(btn=>btn.dataset.do===selected);
      if(previous){
        $(".current",results)?.classList.remove("current");previous.classList.add("current");
        results.scrollTop=scroll;
      }
    }else{
      const w=view,area=$(".filearea",root);
      if(!w||!area)return;
      const scroll=area.scrollTop;
      const visible=new Set(contents(w).map(([id])=>id));
      const selected=savedSelection(w).filter(id=>visible.has(id));
      tabOf(w).selected=selected;
      if(selectionWin===w)chosen=selected;
      area.innerHTML=fileList(w);
      area.scrollTop=scroll;
      refreshInspector(w);if(training)signal("fileResults",visible.size,w);
    }
  },180);
  pendingSearches.set(root,timer);
}
