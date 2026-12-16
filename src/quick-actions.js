"use strict";

function quickActionOptions(ids){
  const items=ids.map(id=>data.files[id]);
  if(!items.length||items.some(item=>!["image","pdf"].includes(item?.kind))||ids.some(trashed))return [];
  const pictures=items.every(item=>item.kind==="image");
  const rows=[["makePdf","创建 PDF"]];
  if(pictures)rows.push(["convertImages","转换图像…"],["turnSelected","向左旋转"]);
  if(items.length===1)rows.push(["markFile","标记"]);
  return rows;
}
function outputDirectory(w,ids){
  const dir=currentDir(w);
  return targetFolder(dir)?dir:data.files[ids[0]]?.parent||"documents";
}
async function combineDocuments(files){
  const {PDFDocument}=await pdfWriter();
  const document=await PDFDocument.create();
  document.setCreator("MacDeck");
  for(const file of files){
    if(file.kind==="image"){
      const image=await encodePicture(file,"jpg",.94);
      const jpg=await document.embedJpg(await image.arrayBuffer());
      const factor=Math.min(1,842/Math.max(jpg.width,jpg.height));
      const width=jpg.width*factor,height=jpg.height*factor;
      document.addPage([width,height]).drawImage(jpg,{x:0,y:0,width,height});
    }else{
      const pdf=await pdfResult(file);
      const input=await PDFDocument.load(await pdf.arrayBuffer(),{updateMetadata:false});
      const pages=await document.copyPages(input,input.getPageIndices());
      for(const page of pages)document.addPage(page);
    }
  }
  return new Blob([await document.save()],{type:"application/pdf"});
}
async function createFromSelection(w,ids,format="pdf",longEdge=0){
  if(transferJob)return toast("请等待文件操作完成。");
  const files=ids.map(id=>data.files[id]);
  if(!quickActionOptions(ids).length)return;
  const dir=outputDirectory(w,ids);
  const job=beginTransfer(format==="pdf"?"正在创建 PDF":"正在转换图像");
  const records=new Map(),blobs=new Map();
  try{
    const total=format==="pdf"?1:files.length;
    for(let i=0;i<total;i++){
      const source=files[i];
      transferStep(job,i,total,source.name);
      const name=exportName(source.name,format);
      if(format==="pdf"){
        const blob=await combineDocuments(files);
        const shot=uid();
        const pages=files.reduce((n,f)=>n+(f.kind==="image"?1:pdfCount(f)),0);
        blobs.set(shot,blob);
        records.set(uid(),{name,kind:"pdf",parent:dir,pages,bytes:blob.size,shot,date:Date.now()});
      }else{
        const [width,height]=dimensions(source).split(" × ").map(Number);
        const scale=longEdge?Math.min(1,longEdge/Math.max(width,height)):1;
        const target=Math.max(1,Math.round(width*scale));
        const blob=await encodePicture(source,format,.94,target);
        const image=await createImageBitmap(blob);
        const shot=uid();
        records.set(uid(),{name,kind:"image",parent:dir,width:image.width,height:image.height,date:Date.now(),
          bytes:blob.size,shot,extension:format});
        image.close();blobs.set(shot,blob);
      }
    }
    const count=await saveImportedBatch(job,dir,w,records,blobs);
    if(count)signal(format==="pdf"?"combinedPdf":"convertedImages",format,{ids,outputs:[...records.keys()],longEdge});
  }catch(error){transferError(error);}
  finally{finishTransfer(job);}
}
function conversionSheet(w,ids,settings){
  const file=data.files[ids[0]];
  if(!file||file.kind!=="image")return;
  const sizes=[["0","实际大小"],["320","小型 · 320 像素"],["640","中型 · 640 像素"],["1280","大型 · 1280 像素"]];
  overlay("convert-images",`<form class="glass transfer-sheet" role="dialog" aria-label="转换图像">
    <header>${fileArt(ids[0],file,60)}<div><h3>转换图像</h3><small>${ids.length===1?esc(file.name):ids.length+" 张图像"}</small></div></header>
    <label>格式<select name="format" aria-label="格式"><option value="jpg">JPEG</option><option value="png">PNG</option><option value="webp">WebP</option></select></label>
    <label>图像大小<select name="size" aria-label="图像大小">${optionsMarkup(sizes,"0")}</select></label>
    <p>副本保存在「${esc(placeName(outputDirectory(w,ids)))}」。</p>
    <footer><button type="button" data-do="dismiss" class="soft">取消</button><button type="submit" class="primary">转换</button></footer>
    </form>`);
  const form=$("form",shade);
  if(settings){form.elements.size.value=settings.size;form.elements.format.value=settings.format;}
  form.oninput=save;
  signal("convertSheet");
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const {format,size}=form.elements;closeModal();
    createFromSelection(w,ids,format.value,Number(size.value));
  };
}
function fileQuickAction(action,w){
  if(["turnSelected","markFile"].includes(action)){
    const locked=chosen.find(key=>data.files[key]?.locked);
    if(locked)return lockedPrompt(locked);
  }
  if(w&&w.app!=="finder")return false;
  const ids=chosen.slice();
  switch(action){
    case "fileActions":menuAt(innerWidth/2-100,innerHeight/2-60,quickActionOptions(ids),"file-actions");signal("fileActions");break;
    case "makePdf":createFromSelection(w,ids);break;
    case "convertImages":conversionSheet(w,ids);break;
    case "turnSelected":{
      const images=ids.map(id=>data.files[id]).filter(f=>f?.kind==="image");
      if(!images.length)break;
      checkpoint();
      for(const f of images){f.turn=((f.turn||0)+270)%360;f.date=Date.now();}
      syncFiles();signal("rotateImages",images.length);break;
    }
    case "markFile":{
      const id=ids[0],f=data.files[id];
      if(f?.kind==="image"){quickLook(id);quickCommand("quick-ink");}
      if(f?.kind==="pdf"){
        openItem(id,w);
        if(pdfRecord(front)&&!front.state.marking)pdfCommand(front,"pdfMark");
      }
      break;
    }
    default:return false;
  }
  return true;
}
