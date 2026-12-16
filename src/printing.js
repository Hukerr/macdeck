"use strict";

const paperFormats={a4:[595.28,841.89],letter:[612,792],a5:[419.53,595.28]};
function printable(w){
  if(!w||w.state.edit)return;
  if(["preview","photos"].includes(w.app))return data.files[w.state.file];
  if(["text","notes"].includes(w.app))return transferSelection(w)?.files[0];
  if(w.app==="mail"){
    const letter=data.mail[w.state.mail];
    if(w.state.compose||!letter)return;
    return {name:letter.title,text:letter.title+"\n"+letter.from+"\n\n"+letter.body,kind:"text"};
  }
  if(w.app==="safari"){
    if($(".reader-view",w.el)){
      const article=readerSource(w.state.browser[w.state.slot]);
      if(article)return {name:article.title,text:article.title+"\n\n"+article.body,kind:"text"};
    }
    const site=pages[safariPage(w.state)];
    if(!site||!practiceOnline())return;
    return {name:site.title,text:site.sub+"\n\n"+site.body,kind:"text"};
  }
}
function paperSize(job){
  const [width,height]=paperFormats[job.size];
  return job.orientation==="landscape"?[height,width]:[width,height];
}
function printedTextPages(job,cell){
  const [width,height]=cell?[cell.width,cell.height]:paperSize(job);
  const ctx=cell?.ctx||document.createElement("canvas").getContext("2d");
  const family='"Microsoft YaHei UI","Segoe UI",sans-serif';
  const size=12*job.scale,margin=cell?.padding??42;
  const pages=[[]];
  let y=margin,line=[],length=0;
  function flush(){
    const fontSize=Math.max(size,...line.map(run=>run.size||0));
    const baseline=Math.max(fontSize,...line.map(run=>run.picture?run.height:0));
    const lineHeight=baseline+fontSize*.68;
    if(y+baseline>height-margin&&y>margin){pages.push([]);y=margin;}
    const align=line[0]?.align;
    const left=margin+(line[0]?.indent||0),right=width-margin-(line[0]?.right||0);
    let x=align==="center"?(right+left-length)/2:align==="right"?right-length:left;
    for(const run of line){
      pages.at(-1).push({...run,x,y:y+baseline-(run.picture?run.height:0)});
      x+=run.width;
    }
    line=[];length=0;y+=lineHeight;
  }
  const widths=cell?.widths||new Map();
  function append(text,style){
    const font=(style.i?"italic ":"")+(style.b?"bold ":"")+style.size+"px "+(style.family||family);
    ctx.font=font;
    if(!widths.has(font))widths.set(font,new Map());
    const metrics=widths.get(font);
    let run;
    for(const c of text.replace(/\t/g,"    ")){
      if(c==="\n"){flush();run=null;continue;}
      if(!metrics.has(c))metrics.set(c,ctx.measureText(c).width);
      const widthOfChar=metrics.get(c);
      if(length&&length+widthOfChar>width-margin*2-(style.indent||0)-(style.right||0)){flush();run=null;}
      if(!run){run={...style,font,text:"",width:0};line.push(run);}
      run.text+=c;run.width+=widthOfChar;
      length+=widthOfChar;
    }
  }
  function appendPicture(node,style){
    const image=pictureInfo(node);
    if(!image)return;
    const available=Math.max(1,width-margin*2-(style.indent||0)-(style.right||0));
    const ratio=Math.min(.75*job.scale,available/image.width,(height-margin*2-size*.68)/image.height);
    const pictureWidth=image.width*ratio;
    if(length&&length+pictureWidth>available)flush();
    line.push({...style,picture:image.id,width:pictureWidth,height:image.height*ratio});
    length+=pictureWidth;
  }
  function appendTable(table){
    if(line.length)flush();
    const rows=Array.from(table.rows);
    const columns=rows.reduce((count,row)=>Math.max(count,row.cells.length),1);
    const columnWidth=(width-margin*2)/columns;
    const padding=Math.min(5,columnWidth*.1);
    const innerHeight=height-margin*2;
    for(const row of rows){
      const cells=Array.from(row.cells,root=>printedTextPages(job,{
        root,width:columnWidth,height:innerHeight,padding,ctx,widths
      }));
      const parts=cells.reduce((count,item)=>Math.max(count,item.pages.length),1);
      for(let index=0;index<parts;index++){
        const rowHeight=Math.min(innerHeight,cells.reduce((max,item)=>{
          if(index>=item.pages.length)return max;
          return Math.max(max,index===item.pages.length-1?item.used:innerHeight);
        },size*1.68+2*padding));
        if(y+rowHeight>height-margin&&y>margin){pages.push([]);y=margin;}
        for(let column=0;column<columns;column++){
          const x=margin+columnWidth*column;
          pages.at(-1).push({border:true,x,y,width:columnWidth,height:rowHeight});
          for(const fragment of cells[column]?.pages[index]||[]){
            pages.at(-1).push({...fragment,x:x+fragment.x,y:y+fragment.y});
          }
        }
        y+=rowHeight;
      }
    }
    y+=size*.45;
  }
  function addRich(node,style){
    if(node.nodeType===Node.TEXT_NODE){append(node.data,style);return;}
    const tag=node.tagName;
    if(tag==="BR"){flush();return;}
    if(tag==="IMG"){appendPicture(node,style);return;}
    if(tag==="TABLE"){appendTable(node);return;}
    const block=["P","DIV","H2","H3","LI","UL","OL","TR","TABLE"].includes(tag);
    if(block&&line.length)flush();
    const next={...style};
    if(node.style.textAlign)next.align=node.style.textAlign;
    if(node.style.marginLeft||node.style.marginRight||node.style.textIndent){
      const layout=paragraphValues(node);
      next.indent=clamp((layout.left+layout.first)*.75*job.scale,0,width*.48);
      next.right=clamp(layout.right*.75*job.scale,0,width*.33);
    }
    const face=documentFont(node.style.fontFamily),points=documentPoints(node.style.fontSize);
    if(face)next.family='"'+face+'",'+family;
    if(points)next.size=points*job.scale;
    if(node.style.color)next.color=node.style.color;
    if(["H2","H3","B","STRONG"].includes(tag))next.b=true;
    if(["EM","I"].includes(tag))next.i=true;
    if(tag==="U"||tag==="A")next.underline=true;
    if(tag==="S"||tag==="STRIKE")next.strike=true;
    if(tag==="H2"||tag==="H3")next.size=size*(tag==="H2"?1.6:1.27);
    if(node.dataset.tick)append("\t".repeat(Number(node.dataset.depth)||0)+(node.dataset.tick==="on"?"☑  ":"☐  "),next);
    if(tag==="A"&&!next.color)next.color="#1169cd";
    if(node.dataset.noteId)next.underline=true;
    if(tag==="LI"){
      const list=node.parentElement;
      append(list.tagName==="OL"?([...list.children].indexOf(node)+1)+".  ":"•   ",next);
    }
    for(const child of node.childNodes)addRich(child,next);
    if(block&&line.length)flush();
  }
  if(cell)addRich(cell.root,{size});
  else if(job.file.rich){
    const root=document.createElement("div");
    root.innerHTML=formattedText(job.file.text,job.file.rich);
    addRich(root,{size});
  }else append(job.file.text,{size});
  if(line.length)flush();
  return {pages,widths,used:y+margin};
}
// Pair the painted page with an embedded, non-painting Type 3 text layer.
// Widths come from the same Windows fonts and layout as the preview.
function printTextLayer(output,page,layout,rows,height){
  const ctx=output.context;
  const glyphs=new Map(),fonts=[];
  const hex=n=>n.toString(16).padStart(2,"0");
  const ops=["BT"];
  for(const row of rows){
    if(!row.text)continue;
    const metrics=layout.widths.get(row.font);
    const posX=row.x.toFixed(3),posY=(height-row.y).toFixed(3);
    ops.push(`1 0 0 1 ${posX} ${posY} Tm`);
    let current,encoded="";
    for(const c of row.text){
      const width=Math.round(metrics.get(c)*1000/row.size);
      const key=c+":"+width;
      if(!glyphs.has(key)){
        let font=fonts.at(-1);
        if(!font||font.entries.length===240){
          font={id:"Text"+fonts.length,entries:[]};
          fonts.push(font);
        }
        const code=hex(font.entries.length+1);
        const utf16=c.split("").map(v=>v.charCodeAt(0).toString(16).padStart(4,"0")).join("");
        font.entries.push({code,utf16,width});
        glyphs.set(key,{font,code});
      }
      const glyph=glyphs.get(key);
      if(glyph.font!==current){
        if(encoded)ops.push("<"+encoded+"> Tj");
        encoded="";
        current=glyph.font;
        ops.push(`/${current.id} ${row.size.toFixed(3)} Tf`);
      }
      encoded+=glyph.code;
    }
    if(encoded)ops.push("<"+encoded+"> Tj");
  }
  const streams=new Map();
  for(const {id,entries} of fonts){
    const cmap=["/CIDInit /ProcSet findresource begin","12 dict begin","begincmap",
      "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
      "/CMapName /MacPracticeText def","/CMapType 2 def","1 begincodespacerange","<00> <FF>","endcodespacerange"];
    for(let i=0;i<entries.length;i+=100){
      const group=entries.slice(i,i+100);
      cmap.push(group.length+" beginbfchar",...group.map(g=>`<${g.code}> <${g.utf16}>`),"endbfchar");
    }
    cmap.push("endcmap","CMapName currentdict /CMap defineresource pop","end","end");
    const procs={};
    for(const {width,code} of entries){
      if(!streams.has(width))streams.set(width,ctx.register(ctx.stream(width+" 0 d0")));
      procs["g"+code]=streams.get(width);
    }
    const font=ctx.obj({
      Type:"Font",Subtype:"Type3",FontBBox:[0,-220,1100,900],FontMatrix:[.001,0,0,.001,0,0],
      FirstChar:1,LastChar:entries.length,Widths:entries.map(g=>g.width),CharProcs:procs,Resources:{},
      Encoding:{Type:"Encoding",Differences:[1,...entries.map(g=>"g"+g.code)]},
      ToUnicode:ctx.register(ctx.flateStream(cmap.join("\n")))
    });
    page.node.normalizedEntries().Font.set(ctx.obj(id),ctx.register(font));
  }
  ops.push("ET");
  page.node.addContentStream(ctx.register(ctx.flateStream(ops.join("\n"))));
}
function printRange(job){
  if(job.range==="all")return Array.from({length:job.total},(_,i)=>i);
  if(job.range==="current")return [clamp(job.page,0,job.total-1)];
  const numbers=new Set();
  for(const part of job.custom.split(/[,，]/)){
    const match=part.trim().match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if(!match)return [];
    const a=Number(match[1]),b=Number(match[2]??match[1]);
    if(a<1||b>job.total||a>b)return [];
    for(let i=a;i<=b;i++)numbers.add(i-1);
  }
  return [...numbers];
}
function printFit(width,height,boxWidth,boxHeight,factor){
  const ratio=Math.min(boxWidth/width,boxHeight/height)*factor;
  return {width:width*ratio,height:height*ratio,x:(boxWidth-width*ratio)/2,y:(boxHeight-height*ratio)/2};
}
async function renderPaper(job,index,zoom,canvas){
  const [width,height]=paperSize(job);
  canvas.width=Math.round(width*zoom);canvas.height=Math.round(height*zoom);
  const ctx=canvas.getContext("2d",{alpha:false});
  ctx.scale(zoom,zoom);ctx.fillStyle="white";ctx.fillRect(0,0,width,height);
  if(job.file.kind==="text"){
    ctx.fillStyle="#121214";ctx.textBaseline="alphabetic";
    for(const row of job.layout.pages[index]){
      if(row.border){
        ctx.strokeStyle="#a8a8ac";ctx.lineWidth=.55;
        ctx.strokeRect(row.x,row.y,row.width,row.height);
        continue;
      }
      if(row.picture){
        const picture=await createImageBitmap(await storedBlob(row.picture));
        try{ctx.drawImage(picture,row.x,row.y,row.width,row.height);}
        finally{picture.close();}
        continue;
      }
      ctx.fillStyle=row.color||"#121214";
      ctx.font=row.font;ctx.fillText(row.text,row.x,row.y,row.width);
      if(row.underline)ctx.fillRect(row.x,row.y+row.size*.13,row.width,row.size*.06);
      if(row.strike)ctx.fillRect(row.x,row.y-row.size*.36,row.width,row.size*.06);
    }
    return;
  }
  let bitmap;
  if(job.file.kind==="pdf"){
    const original=await job.pdf;
    const page=await original.getPage(index+1);
    const vp=page.getViewport({scale:1});
    const scale=Math.min(width/vp.width,height/vp.height)*job.scale*zoom;
    const view=page.getViewport({scale});
    bitmap=document.createElement("canvas");
    bitmap.width=Math.ceil(view.width);bitmap.height=Math.ceil(view.height);
    await page.render({canvasContext:bitmap.getContext("2d"),viewport:view}).promise;
  }else bitmap=await job.image;
  const fit=printFit(bitmap.width,bitmap.height,width,height,job.scale);
  ctx.drawImage(bitmap,fit.x,fit.y,fit.width,fit.height);
}
async function generatePrintPdf(job){
  const {PDFDocument,degrees}=await pdfWriter();
  const output=await PDFDocument.create();
  output.setCreator("Mac 练习室");
  output.setTitle(job.name);
  const [width,height]=paperSize(job);
  const input=job.file.kind==="pdf"?await PDFDocument.load(await (await job.blob).arrayBuffer(),{updateMetadata:false}):null;
  for(const i of printRange(job)){
    if(job.closed||job.transfer?.canceled)throw new DOMException("操作已取消","AbortError");
    const page=output.addPage([width,height]);
    if(input){
      const src=input.getPage(i);
      if(!src.node.Contents())continue;
      const crop=src.getCropBox();
      const original=await output.embedPage(src,{left:crop.x,bottom:crop.y,right:crop.x+crop.width,top:crop.y+crop.height});
      const turn=(src.getRotation().angle+360)%360;
      const sideways=turn%180!==0;
      const fit=printFit(sideways?crop.height:crop.width,sideways?crop.width:crop.height,width,height,job.scale);
      const x=fit.x+([180,270].includes(turn)?fit.width:0);
      const y=fit.y+([90,180].includes(turn)?fit.height:0);
      page.drawPage(original,{x,y,width:sideways?fit.height:fit.width,height:sideways?fit.width:fit.height,rotate:degrees(-turn)});
    }else{
      const canvas=document.createElement("canvas");
      await renderPaper(job,i,2,canvas);
      const photo=job.file.kind==="image";
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,photo?"image/jpeg":"image/png",.94));
      const image=photo?await output.embedJpg(await blob.arrayBuffer()):await output.embedPng(await blob.arrayBuffer());
      page.drawImage(image,{width,height,x:0,y:0});
      if(!photo)printTextLayer(output,page,job.layout,job.layout.pages[i],height);
    }
  }
  return new Blob([await output.save()],{type:"application/pdf"});
}
function closePrint(job){
  job.closed=true;
  if(job.transfer&&!job.transfer.committing)job.transfer.canceled=true;
  job.resize?.disconnect();
  clearTimeout(job.timer);
  job.pdf?.then(pdf=>pdf.loadingTask.destroy()).catch(()=>{});
  job.image?.then(img=>img.close()).catch(()=>{});
}
async function refreshPrint(job){
  if(job.closed||job.saving||job.transfer)return;
  const token=++job.token;
  const root=job.root;
  const fields=root.elements;
  job.size=fields.paper.value;
  job.orientation=fields.orientation.value;
  job.scale=Number(fields.percent.value)/100;
  job.range=fields.range.value;
  job.custom=fields.custom.value;
  fields.custom.closest("label").hidden=job.range!=="custom";
  if(job.range==="custom")signal("printCustom");
  const label=$(".print-error",root),submit=$(".print-pdf",root);
  submit.disabled=true;
  label.textContent="";
  $(".print-summary",root).textContent="";
  if(!fields.percent.validity.valid||!job.scale){label.textContent="缩放比例为 25% 至 200%。";return;}
  if(job.file.kind==="text"){
    const key=[job.size,job.orientation,job.scale].join(",");
    if(job.layoutKey!==key){job.layout=printedTextPages(job);job.layoutKey=key;}
    job.total=job.layout.pages.length;
  }
  job.page=clamp(job.page,0,job.total-1);
  const range=printRange(job);
  if(range.length&&job.range==="custom"&&!range.includes(job.page))job.page=range[0];
  const selected=job.range==="custom"?range.indexOf(job.page):-1;
  $(".print-count",root).textContent="第 "+(job.page+1)+" 页，共 "+job.total+" 页";
  $(".print-left",root).disabled=job.range==="custom"?selected<1:job.page===0;
  $(".print-right",root).disabled=job.range==="custom"?selected<0||selected===range.length-1:job.page===job.total-1;
  if(!range.length){label.textContent="请指定有效的页码，例如 1, 3-5。";return;}
  const canvas=document.createElement("canvas");
  const area=$(".print-preview",root);
  area.replaceChildren(canvas);
  const [width,height]=paperSize(job);
  const fit=printFit(width,height,Math.max(100,area.clientWidth-30),Math.max(100,area.clientHeight-32),1);
  canvas.style.width=fit.width+"px";canvas.style.height=fit.height+"px";
  try{
    await renderPaper(job,job.page,Math.min(1.6,Math.max(.65,fit.width/width*2)),canvas);
    if(job.closed||token!==job.token)return;
    submit.disabled=false;canvas.classList.add("ready");
    $(".print-summary",root).textContent="将保存 "+range.length+" 页";
    if(job.range==="custom")signal("printRange",range.map(i=>i+1).join());
    if(job.size==="a5"&&job.orientation==="landscape")signal("printLayout");
  }catch{
    if(!job.closed&&token===job.token)label.textContent="无法生成预览，请重新打开文件。";
  }
}
function showPrintDialog(w,settings={}){
  const file=printable(w);
  if(!file)return toast("请先打开要打印的文稿、照片或网页。");
  if(file.kind==="text"&&file.text.length>500000)return toast("请把长文稿分成较小的部分打印。");
  const name=exportName(file.name,"pdf");
  const destinations=destinationOptions(settings.dir||"documents");
  const options=optionsMarkup([["a4","A4　210 × 297 毫米"],["a5","A5　148 × 210 毫米"],["letter","US Letter"]],settings.size||"a4");
  overlay("print-dialog",`<form class="glass print-sheet" role="dialog" aria-label="打印">
    <section><div class="print-preview"></div><nav>
      <button class="tool print-left" type="button" aria-label="前一页">${icon("chevron-left")}</button>
      <small class="print-count"></small><button class="tool print-right" type="button" aria-label="后一页">${icon("chevron-right")}</button>
    </nav></section>
    <article><header>打印</header>
      <div class="scroll">
        <label>打印机 <b>未选择打印机</b></label>
        <label>纸张大小<select name="paper">${options}</select></label>
        <label>方向<select name="orientation">${optionsMarkup([["portrait","纵向"],["landscape","横向"]],settings.orientation||"portrait")}</select></label>
        <label>页码<select name="range">${optionsMarkup([["all","全部"],["current","当前页"],["custom","指定范围"]],settings.range||"all")}</select></label>
        <label hidden>范围<input name="custom" placeholder="1, 3-5" value="${esc(settings.custom)}"></label>
        <label>缩放<span><input name="percent" type="number" min="25" max="200" step="1" value="${settings.percent||100}" required> %</span></label>
        <small role="status" class="print-error"></small>
      </div>
    </article>
    <footer class="print-controls">
      <button type="button" class="soft print-pdf" disabled>PDF</button>
      <button type="button" class="soft print-menu" aria-label="PDF 菜单">${icon("chevron-down",14)}</button>
      <small class="print-summary" aria-live="polite"></small>
      <span class="grow"></span><button type="button" class="soft" data-do="dismiss">取消</button>
      <button type="button" class="soft" disabled title="练习室支持存储 PDF">打印</button>
    </footer>
    <div class="print-save" hidden>
      <div class="glass">
        <header>存储为 PDF</header>
        <label>存储为<input name="filename" value="${esc(settings.name??name)}" maxlength="122" required></label>
        <label>位置<select name="dir">${destinations}</select></label>
        <footer><button type="button" class="soft print-back">取消</button><button class="primary" type="submit">存储</button></footer>
      </div>
    </div></form>`);
  const root=$("form",shade);
  const job={file,root,token:0,page:settings.page??w.state.pdfPage??0,total:file.kind==="pdf"?pdfCount(file):1};
  root.printJob=job;
  job.resize=new ResizeObserver(()=>{
    if(job.saving)return;
    refreshPrint(job).then(()=>{
      if(settings.saving&&!job.closed&&!$(".print-pdf",root).disabled){delete settings.saving;saveAs();}
    });
  });
  job.resize.observe($(".print-preview",root));
  const saveAs=(where)=>{
    if($(".print-pdf",root).disabled)return;
    if(where)root.elements.dir.value=where;
    job.saving=true;
    $(".print-save",root).hidden=false;
    $(".print-controls",root).inert=true;
    $("article",root).inert=true;
    $("section",root).inert=true;
    const field=root.elements.filename;
    field.focus();field.setSelectionRange(0,field.value.replace(/\.pdf$/i,"").length);
    signal("printSave",job.range,printRange(job));
    save();
  };
  $(".print-pdf",root).onclick=()=>saveAs();
  $(".print-menu",root).onclick=e=>{
    if($(".print-pdf",root).disabled)return;
    const anchor=e.currentTarget.getBoundingClientRect();
    menuAt(anchor.left-48,anchor.top-4,[["printSaveAs","存储为 PDF…"],["printCloud","存储到 iCloud 云盘…"]],"print",true);
  };
  job.saveAs=saveAs;
  root.elements.paper.focus({preventScroll:true});
  $(".print-back",root).onclick=()=>{
    job.saving=false;
    $(".print-save",root).hidden=true;
    for(const el of $$("section,article,.print-controls",root))el.inert=false;
    root.elements.paper.focus({preventScroll:true});
    refreshPrint(job);save();
  };
  if(file.kind==="pdf"){
    job.blob=pdfResult(file);job.pdf=job.blob.then(readPdf);
    job.pdf.catch(()=>{});
  }
  if(file.kind==="image"){
    job.image=encodePicture(file,"png").then(blob=>createImageBitmap(blob));
    job.image.catch(()=>{});
  }
  const step=delta=>{
    if(job.range==="custom"){
      const pages=printRange(job);
      job.page=pages[pages.indexOf(job.page)+delta]??job.page;
    }else job.page+=delta;
    refreshPrint(job);save();
  };
  $(".print-left",root).onclick=()=>step(-1);
  $(".print-right",root).onclick=()=>step(1);
  root.oninput=e=>{
    save();
    if(e.target.name==="dir"||e.target.name==="filename")return;
    clearTimeout(job.timer);
    job.token++;
    $(".print-pdf",root).disabled=true;
    job.timer=setTimeout(()=>refreshPrint(job),e.target.tagName==="INPUT"?150:0);
  };
  root.onsubmit=async e=>{
    e.preventDefault();e.stopPropagation();
    if(transferJob||!job.saving||$(".primary",root).disabled)return;
    if(!validFilename(root.elements.filename.value.trim())){toast("请输入有效的文件名。");root.elements.filename.focus();return;}
    const dir=root.elements.dir.value;
    job.name=exportName(root.elements.filename.value.trim(),"pdf");
    const output=uid(),shot=uid();
    const transfer=beginTransfer("正在存储「"+job.name+"」");job.transfer=transfer;
    transfer.savedName=job.name;
    $(".print-back",root).disabled=true;
    $(".primary",root).disabled=true;
    try{
      const blob=await generatePrintPdf(job);
      if(job.closed||transfer.canceled)return;
      const pages=printRange(job).length;
      const record={name:job.name,kind:"pdf",parent:dir,shot,date:Date.now(),bytes:blob.size,pages};
      const result=await saveImportedBatch(transfer,dir,null,new Map([[output,record]]),new Map([[shot,blob]]));
      if(result){
        if(root.isConnected)closeModal();
        signal("printedPdf",dir,{id:output,pages,source:w.state.file,range:printRange(job),paper:job.size,orientation:job.orientation});
      }
    }catch(error){transferError(error);}
    finally{
      job.transfer=null;finishTransfer(transfer);
      $(".primary",root).disabled=false;$(".print-back",root).disabled=false;
    }
  };
  signal("printDialog",w.app);save();
}
function printSettings(){
  const root=$(".print-sheet",shade);
  if(!root)return;
  const controls=root.elements;
  return {saving:root.printJob.saving,name:controls.filename.value,dir:controls.dir.value,percent:controls.percent.value,size:controls.paper.value,
    orientation:controls.orientation.value,range:controls.range.value,custom:controls.custom.value,page:root.printJob.page};
}
