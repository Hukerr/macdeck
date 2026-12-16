"use strict";

const textTypes=["txt","md","csv","tsv","log","json","text","srt"];
const imageTypes={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",bmp:"image/bmp",gif:"image/gif",avif:"image/avif"};
const inputTypes=[...textTypes,...officeTypes,...Object.keys(imageTypes),"pdf","zip","webm","mp4"];
const importTypes=inputTypes.map(ext=>"."+ext).join(",");
const dataCopies=new Map();
let transferJob;
function fileExtension(name){
  return name.includes(".")?name.split(".").at(-1).toLowerCase():"";
}
function transferLocation(w){
  const dir=currentDir(w);
  if(w?.app==="photos"||w?.app==="preview")return "pictures";
  if(w?.app==="text")return "documents";
  return targetFolder(dir)?dir:"documents";
}
function canExport(f){
  return f&&["image","text","pdf","zip","movie","folder"].includes(f.kind);
}
function transferMenu(w){
  const app=w?.app||active;
  if(!["finder","preview","photos","text","notes"].includes(app))return [];
  const items=[];
  if(!training&&app!=="notes")items.push(["importFiles","从 Windows 导入副本…"],["importFolder","导入 Windows 文件夹…"]);
  if(app==="finder"){
    const selection=selectionWin===w?chosen:[];
    if(quickActionOptions(selection).length)items.push(["fileActions","快速操作","›"]);
    items.push(["exportFiles","导出到 Windows…","",!selection.length||!selection.every(id=>canExport(data.files[id]))]);
  }else{
    const file=w&&data.files[w.state.file];
    const disabled=!w||!!w.state.edit||!(file||app==="text"||app==="notes"&&w.state.note);
    items.push(["exportFiles","导出到 Windows…","",disabled]);
  }
  return items.length?[null,...items]:[];
}
function beginTransfer(label){
  if(transferJob)throw new Error("正在处理文件，请稍候。");
  const owner=data;
  let finish;
  const done=new Promise(resolve=>{finish=resolve;});
  const job={owner,finish,done,canceled:false,label};
  transferJob=job;
  const el=byId("transfer-progress");
  el.innerHTML=`<div><strong>${esc(label)}</strong><small></small><progress></progress></div>${button("cancelTransfer","取消","circle-x")}`;
  el.hidden=false;
  return job;
}
function transferStep(job,index,total,name){
  if(data!==job.owner||job.canceled)throw new DOMException("操作已取消","AbortError");
  const el=byId("transfer-progress");
  $("small",el).textContent=(index+1)+" / "+total+"　"+name;
  const meter=$("progress",el);
  meter.max=total;meter.value=index;
}
function finishTransfer(job){
  if(job!==transferJob)return;
  transferJob=null;
  byId("transfer-progress").hidden=true;
  job.finish();
}
function transferError(error){
  if(error?.name==="AbortError")return;
  const message=error instanceof Error&&error.name==="Error"?error.message:"处理文件失败，请检查文件格式和可用空间。";
  toast(message);
}
function attachBlob(id,blob){
  urls.set(id,URL.createObjectURL(blob));
  dataCopies.set(id,blob);
  if(documentPictureId.test(id)){
    for(const image of $$("img[data-doc-image='"+id+"']"))image.src=urls.get(id);
  }
}
async function storedBlob(id){
  if(!id)throw new Error("文稿内容不可用。");
  if(dataCopies.has(id))return dataCopies.get(id);
  if(mediaReady)await mediaReady;
  if(dataCopies.has(id))return dataCopies.get(id);
  if(!shotDB)throw new Error("无法打开本地资料库。");
  const blob=await new Promise((resolve,reject)=>{
    const request=shotDB.transaction("images").objectStore("images").get(id);
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  if(!blob)throw new Error("没有找到文件的本地副本。");
  return blob;
}
async function writeBlobs(blobs){
  if(!blobs.size)return;
  if(mediaReady)await mediaReady;
  if(!shotDB)throw new Error("无法写入本地资料库，请重新打开练习室。");
  await new Promise((resolve,reject)=>{
    const tx=shotDB.transaction("images","readwrite"),store=tx.objectStore("images");
    tx.oncomplete=resolve;
    tx.onabort=()=>reject(new Error("存储空间不足，导入已取消。"));
    try{for(const [id,blob] of blobs)store.put(blob,id);}
    catch(e){tx.abort();reject(e);}
  });
}
function forgetBlobs(blobs){
  if(!shotDB||!blobs.size)return;
  const tx=shotDB.transaction("images","readwrite");
  for(const id of blobs.keys()){
    if(urls.has(id))URL.revokeObjectURL(urls.get(id));
    dataCopies.delete(id);urls.delete(id);
    tx.objectStore("images").delete(id);
  }
}
function decodeDocument(bytes){
  let encoding="utf-8";
  if(bytes[0]===255&&bytes[1]===254)encoding="utf-16le";
  else if(bytes[0]===254&&bytes[1]===255)encoding="utf-16be";
  let text;
  try{text=new TextDecoder(encoding,{fatal:true}).decode(bytes);}
  catch{text=new TextDecoder("gb18030",{fatal:true}).decode(bytes);encoding="gb18030";}
  if(text.includes("\0"))throw new Error("无法将二进制内容作为文稿打开。");
  return {text:text.replace(/\r\n?/g,"\n"),encoding,lineEnding:text.includes("\r\n")?"crlf":"lf",bom:bytes[0]===239&&bytes[1]===187&&bytes[2]===191};
}
async function importRecord(input,blobs){
  const {file}=input;
  const name=file.name.normalize("NFC"),ext=fileExtension(name);
  const record={name,date:file.lastModified||Date.now(),added:Date.now(),bytes:file.size,extension:ext};
  if(!validFilename(name)||/[\\\x00-\x1f]/.test(name))throw new Error("文件名不能以句点开头，也不能含有路径分隔符。");
  if(officeTypes.includes(ext))return officeImport(file,record,blobs);
  if(textTypes.includes(ext)){
    if(file.size>16777216)throw new Error("这份文稿超过 16 MB，请分成较小的文稿。");
    return {...record,kind:"text",...decodeDocument(new Uint8Array(await file.arrayBuffer()))};
  }
  if(!inputTypes.includes(ext))throw new Error("暂不支持这个文件格式。");
  // Copy bytes, not a reference to a mutable file on the Windows disk.
  const type=imageTypes[ext]||({pdf:"application/pdf",zip:"application/zip",webm:"video/webm",mp4:"video/mp4"})[ext];
  const blob=new Blob([await file.arrayBuffer()],{type});
  if(imageTypes[ext]){
    let image;
    try{image=await createImageBitmap(blob);}
    catch{throw new Error("图片无法解码。");}
    const {width,height}=image;
    image.close();
    if(width*height>67108864)throw new Error("图片像素过多，请先缩小尺寸。");
    Object.assign(record,{kind:"image",width,height});
  }else if(ext==="pdf"){
    const pdf=await readPdf(blob);
    record.kind="pdf";record.pages=pdf.numPages;
    await pdf.loadingTask.destroy();
  }else if(ext==="zip"){
    const list=readZip(new Uint8Array(await blob.arrayBuffer()));
    record.kind="zip";record.items=list.size;
  }else record.kind="movie";
  record.shot=uid();
  blobs.set(record.shot,blob);
  return record;
}
function destinationForDrop(target){
  const win=getWin(target);
  if(modalType||training||!board.hidden)return;
  const where=dropLocation(target);
  if(where&&targetFolder(where.dir))return {dir:where.dir,w:win};
  if(win?.app==="finder"&&targetFolder(currentDir(win)))return {dir:currentDir(win),w:win};
  if(target.closest("#desktop"))return {dir:"desktop"};
  if(win&&["photos","preview","text"].includes(win.app))return {dir:transferLocation(win),w:win,open:true};
}
function readEntry(entry,parents,output){
  if(!entry)return;
  if(entry.isFile){
    return new Promise((resolve,reject)=>entry.file(file=>{output.push({file,parents});resolve();},reject));
  }
  if(!entry.isDirectory)return;
  const path=[...parents,entry.name];
  if(path.length>80)throw new Error("文件夹层级超过 80 层，请分批导入。");
  output.push({directory:path});
  const reader=entry.createReader();
  return (async()=>{
    for(;;){
      const entries=await new Promise((resolve,reject)=>reader.readEntries(resolve,reject));
      if(!entries.length)break;
      for(const child of entries){
        if(transferJob?.canceled)throw new DOMException("操作已取消","AbortError");
        await readEntry(child,path,output);
      }
    }
  })();
}
function importDialog(w,folder){
  if(training)return toast("请先回到自由桌面，再导入自己的资料。");
  const input=document.createElement("input");
  input.type="file";input.multiple=true;
  if(folder)input.webkitdirectory=true;
  else input.accept=importTypes;
  const owner=data,dir=transferLocation(w);
  input.onchange=()=>{
    if(owner!==data||!input.files.length)return;
    const rows=Array.from(input.files,file=>({file,parents:file.webkitRelativePath?.split("/").slice(0,-1)||[]}));
    importFiles(rows,{dir,w,open:!folder&&["text","preview","photos"].includes(w?.app)});
  };
  input.click();
}
function directoryBuilder(records,dir){
  const paths=new Map([["",dir]]);
  return function ensure(parts){
    if(parts.length>80)throw new Error("文件夹层级超过 80 层，请分批导入。");
    if(parts.some(raw=>!validFilename(raw)||/[\\\x00-\x1f]/.test(raw)))throw new Error("文件夹名称无效。");
    let key="",parent=dir;
    for(const raw of parts){
      const name=raw.normalize("NFC");
      key+="/"+name;
      if(!paths.has(key)){
        const id=uid();
        records.set(id,{name,parent,kind:"folder",date:Date.now()});
        paths.set(key,id);
      }
      parent=paths.get(key);
    }
    return parent;
  };
}
async function importFiles(inputs,destination,dragEntries){
  if(transferJob)return toast("请等本次文件处理完毕。");
  const {dir,w,open}=destination;
  const job=beginTransfer("正在拷贝到「"+placeName(dir)+"」");
  const records=new Map(),blobs=new Map(),skipped=[];
  const ensure=directoryBuilder(records,dir);
  try{
    if(dragEntries)for(const entry of dragEntries)await readEntry(entry,[],inputs);
    for(let i=0;i<inputs.length;i++){
      const input=inputs[i];
      transferStep(job,i,inputs.length,input.file?.name||input.directory?.at(-1));
      let row;
      try{
        if(input.directory){ensure(input.directory);continue;}
        row=await importRecord(input,blobs);
        row.parent=ensure(input.parents);
        records.set(uid(),row);
      }catch(error){
        if(error.name==="AbortError")throw error;
        if(row?.shot)blobs.delete(row.shot);
        if(row?.rich){
          const unused=new Set();retainDocumentPictures(row.rich,unused);
          for(const id of unused)blobs.delete(id);
        }
        skipped.push([input.file?.name||input.directory?.at(-1),error.message]);
      }
    }
    if(job.owner!==data||job.canceled)return;
    if(!records.size){
      if(skipped.length)skippedItems(skipped,0);
      return;
    }
    const count=await saveImportedBatch(job,dir,w,records,blobs,open);
    if(count&&data===job.owner&&skipped.length)skippedItems(skipped,records.size);
  }catch(error){transferError(error);}
  finally{finishTransfer(job);}
}
function skippedItems(skipped,count){
  const rows=skipped.map(([file,error])=>`<li><b>${esc(file)}</b>${esc(error)}</li>`).join("");
  overlay("transfer-report",`<section class="sheet glass"><h3>已拷贝 ${count} 项，跳过 ${skipped.length} 项</h3>
    <ul>${rows}</ul><footer>${button("dismiss","完成","","完成","primary")}</footer></section>`);
}
async function saveImportedBatch(job,dir,w,records,blobs,open=false){
  transferStep(job,0,1,"正在保存");
  await writeBlobs(blobs);
  if(job.canceled||job.owner!==data||!targetFolder(dir)){
    forgetBlobs(blobs);
    if(!job.canceled&&job.owner===data)throw new Error("原来的目标文件夹已被移除。");
    return;
  }
  job.committing=true;
  const base=data.files,previousUndo=undoFiles,previousRedo=redoFiles;
  const next={...base};
  const taken=new Map();
  for(const f of Object.values(base)){
    if(!taken.has(f.parent))taken.set(f.parent,new Set());
    taken.get(f.parent).add(f.name.toLowerCase());
  }
  const roots=[];
  for(const [id,f] of records){
    if(!taken.has(f.parent))taken.set(f.parent,new Set());
    f.name=unusedName(f.name,taken.get(f.parent));
    taken.get(f.parent).add(f.name.toLowerCase());
    if(f.parent===dir)roots.push(id);
    next[id]=f;
  }
  undoFiles=[...previousUndo.slice(-29),structuredClone(base)];redoFiles=[];
  data.files=next;
  const wasInert=document.body.inert;
  document.body.inert=true;
  try{
    let pending=flush(),ok=await pending;
    while(pending!==writePending&&ok){pending=writePending;ok=await pending;}
    if(!ok)throw new Error("本地保存失败，已撤销本次导入。");
  }catch(e){
    job.owner.files=base;
    if(job.owner===data){undoFiles=previousUndo;redoFiles=previousRedo;}
    else if(job.owner===training?.free&&freeWorkspace){
      freeWorkspace.undoFiles=previousUndo;freeWorkspace.redoFiles=previousRedo;
    }
    forgetBlobs(blobs);throw e;
  }finally{document.body.inert=wasInert;}
  for(const [id,blob] of blobs)attachBlob(id,blob);
  if(data!==job.owner)return;
  syncFiles();
  if(open&&roots.length===1&&!["folder","zip"].includes(data.files[roots[0]].kind))openItem(roots[0],null);
  else if(dir==="desktop"&&!w){focusWin(null);selectFiles(null,roots);}
  else{
    const win=w?.app==="finder"&&wins.has(w.id)?w:launch("finder",{folder:dir});
    focusWin(win);
    if(currentDir(win)!==dir||folderIsSearching(tabOf(win)))go(win,dir);
    selectFiles(win,roots);
    $(".item.selected",win.el)?.scrollIntoView({block:"nearest"});
  }
  toast(job.savedName?"已将「"+job.savedName+"」存储到「"+placeName(dir)+"」":"已拷贝 "+roots.length+" 项到「"+placeName(dir)+"」");
  signal("imported",dir,roots);
  return records.size;
}
document.addEventListener("dragover",e=>{
  if(!e.dataTransfer.types.includes("Files"))return;
  e.stopImmediatePropagation();e.preventDefault();clearDrop();
  const destination=destinationForDrop(e.target);
  e.dataTransfer.dropEffect=destination?"copy":"none";
  if(destination){
    const where=dropLocation(e.target);
    (where?.el||destination.w?.el||desktop).classList.add("drop-target");
  }
},true);
document.addEventListener("dragleave",e=>{
  if(e.dataTransfer.types.includes("Files")&&!e.relatedTarget)clearDrop();
});
document.addEventListener("drop",e=>{
  if(!e.dataTransfer.types.includes("Files"))return;
  e.stopImmediatePropagation();e.preventDefault();clearDrop();
  const dest=destinationForDrop(e.target);
  if(!dest)return toast(training?"请先回到自由桌面，再导入自己的文件。":"请拖到桌面或访达里的文件夹。");
  const list=Array.from(e.dataTransfer.items).filter(i=>i.kind==="file");
  const entries=list.map(item=>item.webkitGetAsEntry?.());
  if(entries.some(entry=>entry?.isDirectory)&&entries.every(Boolean))importFiles([],dest,entries);
  else importFiles(Array.from(e.dataTransfer.files,file=>({file,parents:[]})),dest);
},true);

async function unpackZip(id,w){
  if(transferJob)return toast("请等待当前文件处理完毕。");
  const f=data.files[id],dir=f.parent;
  const job=beginTransfer("正在展开「"+f.name+"」");
  try{
    const bytes=new Uint8Array(await (await storedBlob(f.shot)).arrayBuffer());
    const list=readZip(bytes),records=new Map(),blobs=new Map(),ensure=directoryBuilder(records,dir);
    const rows=[...list].filter(([key])=>!key.startsWith("__MACOSX/")&&!key.split("/").some(part=>part.startsWith(".")));
    const top=new Set(rows.map(([key])=>key.split("/")[0]));
    const prefix=top.size===1?[]:[f.name.replace(/\.zip$/i,"")||"归档"];
    const skipped=[];
    for(const [i,[path,entry]] of rows.entries()){
      transferStep(job,i,rows.length,path);
      const parts=[...prefix,...path.split("/")];
      const name=parts.pop();
      if(!name){ensure(parts);continue;}
      if(!inputTypes.includes(fileExtension(name))){skipped.push([path,"不支持该文件类型"]);continue;}
      const file=new File([await entry.read()],name);
      const result=await importRecord({file},blobs);
      result.parent=ensure(parts);records.set(uid(),result);
    }
    if(!records.size&&!skipped.length)throw new Error("归档中没有可以展开的文件。");
    if(records.size)await saveImportedBatch(job,dir,w,records,blobs);
    if(job.owner===data&&!job.canceled){
      if(skipped.length)skippedItems(skipped,records.size);
      if(records.size)signal("unzip",top.size,id);
    }
  }catch(error){transferError(error);}
  finally{finishTransfer(job);}
}
function portableName(name){
  let safe=name.normalize("NFC").replace(/[<>:"/\\|?*\x00-\x1f]/g,"_").replace(/[. ]+$/g,"");
  if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(safe))safe="_"+safe;
  return safe||"未命名";
}
function defaultFormat(file){
  if(file.kind==="text"){
    const ext=fileExtension(file.name);
    if(officeTypes.includes(ext))return ext;
    if(file.rich)return "html";
    return textTypes.includes(ext)?ext:"txt";
  }
  if(file.kind==="image"){
    const ext=fileExtension(file.name);
    if(!file.turn&&!file.edit&&file.extension)return file.extension;
    return ["jpg","jpeg","png","webp"].includes(ext)?ext:"png";
  }
  if(file.kind==="movie")return file.extension||"webm";
  return file.kind==="folder"?"zip":file.kind;
}
function exportName(name,ext){
  const base=name.replace(/\.(txt|md|csv|tsv|log|json|text|srt|html|docx|rtf|png|jpg|jpeg|webp|bmp|gif|avif|pdf|zip|webm|mp4)$/i,"");
  return portableName(base)+"."+ext;
}
async function textDocument(file,format){
  if(format==="html"){
    const page=document.createElement("div");
    page.innerHTML=formattedText(file.text,file.rich);
    for(const row of $$("[data-tick]",page)){
      row.prepend(document.createTextNode(row.dataset.tick==="on"?"☑  ":"☐  "));
      row.style.marginLeft=Number(row.dataset.depth)*1.6+"em";
      row.removeAttribute("data-tick");row.removeAttribute("data-depth");
    }
    for(const link of $$("[data-note-id]",page)){
      link.removeAttribute("data-note-id");link.removeAttribute("data-auto");
    }
    await embedDocumentPictures(page);
    const markup=page.innerHTML;
    return new Blob([`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${esc(file.name)}</title>
      <style>body{max-width:46em;margin:auto;padding:3em 2em;font:17px/1.8 system-ui,sans-serif;white-space:pre-wrap;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td{padding:.25em .55em;border:1px solid #bbb}</style><body>${markup}</body></html>`],{type:"text/html;charset=utf-8"});
  }
  const text=file.lineEnding==="crlf"?file.text.replace(/\r?\n/g,"\r\n"):file.text;
  return new Blob([file.bom||["csv","tsv"].includes(format)?"\ufeff":"",text],{type:"text/plain;charset=utf-8"});
}
async function encodePicture(f,format,quality,width){
  const mime=imageTypes[format];
  if(f.shot&&!f.edit&&!f.turn&&!width&&mime===imageTypes[f.extension||"png"]&&quality==null)return storedBlob(f.shot);
  if(f.shot&&!f.edit&&!urls.has(f.shot)){
    const blob=await storedBlob(f.shot);
    if(!urls.has(f.shot))attachBlob(f.shot,blob);
  }
  const img=new Image();
  img.src=imageUrl(f);
  await img.decode();
  const canvas=document.createElement("canvas"),turn=f.turn||0;
  const swap=turn%180!==0;
  const natural=swap?img.naturalHeight:img.naturalWidth;
  const ratio=(swap?img.naturalWidth:img.naturalHeight)/natural;
  canvas.width=width||natural;canvas.height=Math.max(1,Math.round(canvas.width*ratio));
  if(canvas.width*canvas.height>67108864)throw new Error("输出的图片太大，请调小宽度。");
  const ctx=canvas.getContext("2d");
  if(mime==="image/jpeg"){
    ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  ctx.imageSmoothingQuality="high";
  ctx.translate(canvas.width/2,canvas.height/2);
  ctx.rotate(turn*Math.PI/180);
  const x=swap?canvas.height:canvas.width,y=swap?canvas.width:canvas.height;
  ctx.drawImage(img,-x/2,-y/2,x,y);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,mime,quality??.94));
  if(!blob||blob.type!==mime)throw new Error("无法以此格式保存照片，请选择 PNG。");
  return blob;
}
async function exportRecord(file,options={}){
  const format=options.format||defaultFormat(file);
  if(file.kind==="text")return officeTypes.includes(format)?officeExport(file,format):textDocument(file,format);
  if(file.kind==="pdf")return pdfResult(file,options.pages);
  if(file.kind==="image"){
    if(format==="pdf")return combineDocuments([file]);
    return encodePicture(file,format,options.quality,options.width);
  }
  if(file.kind==="movie")return storedBlob(file.shot);
  if(file.kind==="zip"){
    if(file.shot)return storedBlob(file.shot);
    return exportArchive(file.roots,Object.fromEntries(file.packed));
  }
  throw new Error("请选取文稿、图片、视频或文件夹。");
}
async function exportArchive(ids,files){
  const records=[],names=new Map(),skipped=[];
  async function visit(id,dir){
    const f=files[id];
    if(!canExport(f)){skipped.push(f?.name||"项目");return;}
    const folder=f.kind==="folder";
    const preferred=folder?portableName(f.name):exportName(f.name,defaultFormat(f));
    if(!names.has(dir))names.set(dir,new Set());
    const name=unusedName(preferred,names.get(dir));
    names.get(dir).add(name.toLowerCase());
    const path=dir+name+(folder?"/":"");
    records.push({path,date:f.date,body:folder?new Blob():await exportRecord(f)});
    if(folder)for(const [key,file] of Object.entries(files))if(file.parent===id)await visit(key,path);
  }
  for(const id of ids)await visit(id,"");
  if(skipped.length)throw new Error("所选内容含有无法导出的应用、替身或安装包，请只选择可导出的文件。");
  return writeZip(records);
}
function transferSelection(w){
  if(!w||w.app==="finder"){
    const ids=selectionWin===w?rootsOf(chosen):[];
    if(!ids.length||!ids.every(id=>canExport(data.files[id])))return;
    return {ids,files:ids.map(id=>data.files[id])};
  }
  if(w.app==="text"||w.app==="notes"){
    const obj=noteOrText(w);
    if(!obj)return;
    const text=obj.text??obj.body??"";
    const name=obj.name||(w.app==="notes"?text.split("\n")[0].slice(0,55):"")||"未命名";
    return {files:[{...obj,text,name,kind:"text"}]};
  }
  if(w.state.file&&canExport(data.files[w.state.file]))return {ids:[w.state.file],files:[data.files[w.state.file]]};
}
function sendToWindows(blob,name){
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;link.download=name;
  document.body.append(link);
  link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function exportDialog(w,onePage=false){
  const selection=transferSelection(w);
  if(!selection)return toast("请先选中要导出的项目。");
  const {files,ids}=selection,first=files[0];
  const many=files.length>1||first.kind==="folder";
  const picture=first.kind==="image"&&!many;
  const format=many?"zip":defaultFormat(first);
  const name=files.length>1?"归档":onePage?first.name.replace(/\.pdf$/i,"")+" 第 "+((w.state.pdfPage||0)+1)+" 页":first.name;
  const choices=new Set([format]);
  if(picture)for(const ext of ["png","jpg","webp","pdf"])choices.add(ext);
  if(first.kind==="text"&&!many){
    choices.add("txt");choices.add("docx");choices.add("rtf");
    if(first.rich)choices.add("html");
  }
  const typeNames={html:"网页文稿（保留格式）",txt:"纯文本（UTF-8）",docx:"Word 文稿（.docx）",rtf:"多信息文本（.rtf）"};
  const formats=Array.from(choices,ext=>[ext,typeNames[ext]||ext.toUpperCase()]);
  const page=onePage?w.state.pdfPage||0:0;
  const preview=many?art("zip",50):fileArt(ids?.[0]||"export",first,50);
  const size=picture?dimensions(first).split(" × ").map(Number):[];
  overlay("export-sheet",`<form class="glass transfer-sheet" role="dialog" aria-label="导出到 Windows">
    <header>${preview}<div><h3>导出到 Windows</h3><small>${onePage?"仅第 "+(page+1)+" 页":many?files.length+" 个项目":esc(fileType(first))}</small></div></header>
    <label>存储为<input name="exportName" aria-label="存储为" required maxlength="150" value="${esc(exportName(name,format))}"></label>
    <label>格式<select name="format" aria-label="格式">${optionsMarkup(formats,format)}</select></label>
    ${picture?`<label class="quality">质量<input type="range" min="10" max="100" name="quality" value="94"><output>94%</output></label>
      <label class="resolution">宽度<input type="number" min="1" max="16384" name="width" value="${size[0]}" required><small>像素</small></label>`:""}
    <p>${many?"文件夹和多选项目会打包成 ZIP。":first.kind==="text"?"纯文本按 UTF-8 编码保存。":"将在 Windows 中另存为副本。"}</p>
    <footer><button type="button" data-do="dismiss" class="soft">取消</button><button class="primary" type="submit">选择保存位置…</button></footer>
  </form>`);
  const form=$("form",shade),controls=form.elements;
  let changedQuality=false;
  const update=()=>{
    const ext=controls.format.value;
    controls.exportName.value=exportName(controls.exportName.value,ext);
    if(first.kind==="text"&&!many){
      const description={
        html:"导出带样式、表格、内嵌图片和网页链接的文稿。",
        docx:"支持基本文字样式、表格、内嵌 PNG 和 JPEG 图片及 HTTPS 链接。编辑后可能丢失复杂版式和批注。",
        rtf:"支持基本字体样式和表格。编辑后导出时，图片和链接会丢失。"
      };
      $("p",form).textContent=description[ext]||"按 UTF-8 编码保存正文，去除格式和插图。";
    }
    if(picture){
      $(".quality",form).hidden=!["jpg","jpeg","webp"].includes(ext);
      $(".resolution",form).hidden=!["jpg","jpeg","webp","png"].includes(ext);
      controls.width.disabled=$(".resolution",form).hidden;
    }
  };
  controls.format.onchange=update;
  if(picture)controls.quality.oninput=()=>{
    changedQuality=true;$("output",form).value=controls.quality.value+"%";
  };
  update();controls.exportName.select();
  controls.exportName.setSelectionRange(0,controls.exportName.value.lastIndexOf("."));
  form.onsubmit=async e=>{
    e.preventDefault();e.stopPropagation();
    if(transferJob)return toast("请等待当前导出完成。");
    const ext=controls.format.value;
    const filename=exportName(controls.exportName.value.trim(),ext);
    const options={format:ext};
    if(onePage)options.pages=[pdfPageList(first)[page]];
    if(picture&&!controls.width.disabled){
      const width=Number(controls.width.value);
      if(width!==size[0])options.width=width;
      if(changedQuality)options.quality=Number(controls.quality.value)/100;
    }
    const job=beginTransfer("正在准备「"+filename+"」");
    const submit=$(".primary",form);
    submit.disabled=true;
    try{
      let handle;
      if(window.showSaveFilePicker){
        try{handle=await window.showSaveFilePicker({suggestedName:filename});}
        catch(error){
          if(!["NotSupportedError","SecurityError"].includes(error.name))throw error;
        }
      }
      if(!form.isConnected||job.canceled)return;
      const blob=many?await exportArchive(ids,data.files):await exportRecord(first,options);
      if(!form.isConnected||job.canceled)return;
      if(handle){
        const writable=await handle.createWritable();
        try{
          await writable.write(blob);
          if(job.canceled||!form.isConnected){await writable.abort();return;}
          $("[data-do=cancelTransfer]",byId("transfer-progress")).disabled=true;
          await writable.close();
        }
        catch(error){await writable.abort().catch(()=>{});throw error;}
      }else sendToWindows(blob,filename);
      if(form.isConnected)closeModal();
      toast(handle?"已导出「"+filename+"」":"已将「"+filename+"」交给 Windows 下载");
      signal("exported",ext);
    }catch(error){transferError(error);}
    finally{submit.disabled=false;finishTransfer(job);}
  };
}
function transferAction(action,w){
  switch(action){
    case "importFolder":case "importFiles":importDialog(w,action==="importFolder");break;
    case "exportFiles":exportDialog(w);break;
    case "exportPage":exportDialog(w,true);break;
    case "cancelTransfer":
      if(transferJob&&!transferJob.committing){transferJob.canceled=true;toast("已取消处理。");}
      break;
    default:return false;
  }
  return true;
}

