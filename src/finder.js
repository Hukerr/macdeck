"use strict";

function finderSidebar(w){
  const dir=currentDir(w);
  const rows=ids=>ids.filter(id=>id.startsWith("tag-")||sidebarShown(id)).map(id=>{
    const tag=tagIndex(id);
    const label=placeName(id);
    const glyph=tag<0?icon(places[id][1],17):tagSpot(tag);
    return button("go:"+id,label,"",glyph+"<span>"+esc(label)+"</span>","side "+(dir===id&&!folderIsSearching(tabOf(w))?"current":""));
  }).join("");
  const group=(title,ids)=>`<details open><summary>${title}${icon("chevron-down",13)}</summary>${rows(ids)}</details>`;
  return rows(["recent","airdrop"])+`<details open class="favorites-list"><summary>个人收藏${icon("chevron-down",13)}</summary>
    ${rows(["apps","desktop","documents","downloads","pictures","movies","musicFiles","publicFiles","home"])}${extraFavorites(w)}</details>`+
    group("位置",["cloud","drive","network","trash"])+shareLocation()+
    (data.mounted?`<div class="volume-row">${button("mount","随行时钟","hard-drive","随行时钟","side")}
      ${button("eject","推出随行时钟","chevron-up")}</div>`:"")+
    group("标签",finderTags().filter(tag=>tag.visible).map(tag=>"tag-"+tag.id));
}
function prepareFinder(w){
  const t=tabOf(w);
  applyViewStyle(w);
  indexFinderSearch(w);
  $(".tabs .here",w.el)?.scrollIntoView({block:"nearest",inline:"nearest"});
  if(!w.state.noToolbar){
    $("[data-do=back]",w.el).disabled=t.index===0;
    $("[data-do=forward]",w.el).disabled=t.index===t.path.length-1;
  }
  if(currentDir(w)==="airdrop"&&!folderIsSearching(t))return;
  if(w.state.view==="columns"){
    const area=$(".filearea",w.el);
    area.scrollLeft=area.scrollWidth;
  }
  refreshInspector(w);
}
function viewMenu(disabled=false){
  return Object.entries(finderViews).map(([view,[label]],i)=>["view:"+view,"显示为"+label,"⌘"+(i+1),disabled]);
}
function resizeSidebar(e,w){
  const initial=$("aside",w.el).offsetWidth;
  drag(e,dx=>{
    w.state.sideWidth=clamp(initial+dx,139,Math.min(w.el.offsetWidth*.43,325));
    $("aside",w.el).style.setProperty("--sidebar",w.state.sideWidth+"px");
  });
}
function columnView(w,files){
  const dir=currentDir(w);
  const path=parents(dir);
  if(["desktop","documents","downloads","pictures","apps","musicFiles","movies","publicFiles","library"].includes(path[0]))path.unshift("home");
  const columns=path.map((folder,i)=>{
    const rows=folder===dir?files:folderItems(folder);
    const content=rows.map(([id,f])=>`<div class="column-row ${path[i+1]===id?"ancestor":""}">
      ${itemMarkup(w,id,f,true)}${f.kind==="folder"?icon("chevron-right",13):""}</div>`).join("");
    return `<div class="file-column" data-dir="${folder}"><i class="file-column-grip" role="separator" aria-label="调整分栏宽度"></i>${content||"<small>空文件夹</small>"}</div>`;
  });
  return columns.join("")+`<div class="column-preview"></div>`;
}
function previewMedia(id,f,large){
  let artBox=fileArt(id,f,large?145:100);
  if(f.kind==="image")artBox=`<img src="${imageUrl(f)}" alt="${esc(f.name)}" style="transform:rotate(${f.turn||0}deg)">`;
  else if(f.kind==="pdf")artBox=`<canvas data-pdf-preview="${id}"></canvas>`;
  else if(f.kind==="text")artBox=`<pre>${formattedText(f.text.slice(0,1000),f.text.length<=1000?f.rich:null)}</pre>`;
  return `<div data-do="look" class="preview-media">${artBox}</div>`;
}
function previewActions(id,f){
  return button("look","快速查看","eye")+(data.files[id]?button("tags","标签","tag"):"")+
    (f.kind==="image"?button("turnfile","向左旋转","rotate-ccw"):"")+button("info","显示简介","info");
}
function previewPane(id,large=false,hidden=[]){
  const f=virtualItem(id||"");
  if(!f)return "";
  const tags=fileTagIds(f).map(i=>tagSpot(i)+esc(tagName(i))).join("　");
  const lines={kind:fileType(f),pages:f.kind==="pdf"?pdfCount(f)+" 页":"",pixels:dimensions(f),size:fileSize(f),date:f.date?new Date(f.date).toLocaleDateString("zh-CN"):""};
  const details=Object.entries(lines).filter(([key,v])=>!hidden.includes(key)&&v&&v!=="—").map(([,v])=>`<small>${esc(v)}</small>`).join("");
  return `<div class="file-preview" data-preview-id="${id}">${previewMedia(id,f,large)}
    <div class="metadata"><b>${esc(f.name)}</b>${details}
    ${tags&&!hidden.includes("tags")?`<p>${tags}</p>`:""}${hidden.includes("actions")?"":`<div>${previewActions(id,f)}</div>`}</div></div>`;
}
function refreshInspector(w){
  const selected=savedSelection(w);
  refreshPathTrail(w);
  const panel=$(".gallery-preview,.column-preview",w.el);
  const count=$(".filecount",w.el);
  if(count)count.textContent=(selected.length?"已选择 "+selected.length+" 项，共 ":"")+contents(w).length+" 项";
  const label=$("[data-do=tags]",w.el);
  if(label)label.disabled=!selected.some(id=>data.files[id]);
  previewDetails(w);
  if(!panel){drawFilePdf(w);return;}
  const area=$(".filearea",w.el);
  const gallery=w.state.view==="gallery";
  const id=selected[0]||(gallery?contents(w)[0]?.[0]:null);
  panel.innerHTML=id?previewPane(id,gallery,w.state.hiddenFields):"";
  panel.hidden=!id||!gallery&&w.state.noMetadata;
  if(id&&!gallery)area.scrollLeft=area.scrollWidth;
  drawFilePdf(w);
}
function drawFilePdf(w){
  const canvas=$("canvas[data-pdf-preview]",w.el);
  if(!canvas||!canvas.offsetWidth)return;
  const file=data.files[canvas.dataset.pdfPreview];
  if(file)standalonePdf(canvas,file,0);
}
function finderTools(action,arg,w,ids){
  const s=w?.state;
  switch(action){
    case "goto":goToFolder(w);break;
    case "sidebar":
      if(!w)break;
      s.noSide=!s.noSide;draw(w);break;
    case "fclose":{
      const index=Number(arg);
      if(s.tabs.length<2){closeWin(w);break;}
      if(index!==s.tab)storePosition(w);
      s.tabs.splice(index,1);
      s.tab=clamp(s.tab-(index<s.tab?1:0),0,s.tabs.length-1);
      restorePosition(w);break;
    }
    case "tags":changeTags(ids);break;
    case "label":applyFileTags(ids,arg==="clear"?null:Number(arg));break;
    case "tint":{
      const files=ids.map(id=>data.files[id]).filter(f=>f?.kind==="folder");
      if(!files.length)break;
      checkpoint();
      for(const f of files)f.tint=Number(arg);
      syncFiles();signal(action,arg);break;
    }
    case "sortmenu":groupMenu(w);break;
    case "viewmenu":menuFor($("[data-do=viewmenu]",w.el),viewMenu());break;
    case "turnfile":{
      const f=data.files[ids[0]];
      if(f?.kind!=="image"||lockedPrompt(ids[0]))break;
      checkpoint();f.turn=((f.turn||0)+270)%360;syncFiles();signal("rotate");break;
    }
    default:return finderDetailAction(action,arg,w);
  }
  return true;
}

let finderPrefix="",prefixOwner,prefixAt=0;
function selectByPrefix(char){
  const w=front?.app==="finder"?front:null,owner=w?tabOf(w):desktop;
  const time=performance.now();
  const next=char.toLocaleLowerCase();
  const prior=prefixOwner===owner&&time-prefixAt<880?finderPrefix:"";
  const files=contents(w);
  const starts=(f,part)=>f.name.toLocaleLowerCase().startsWith(part);
  const match=files.find(([,file])=>starts(file,prior+next));
  const result=match||files.find(([,file])=>starts(file,next));
  finderPrefix=match?prior+next:next;prefixAt=time;prefixOwner=owner;
  if(!result)return false;
  const id=result[0];
  selectFiles(w,[id]);
  $(".item[data-id='"+id+"']",fileRoot(w))?.scrollIntoView({block:"nearest",inline:"nearest"});
  return true;
}
function copyFilePath(ids){
  const text=ids.filter(id=>data.files[id]||places[id]).map(posixPath).join("\n");
  if(!text)return toast("请先选中一个文件或文件夹。");
  clip=null;
  recordClip({text});
  const field=document.createElement("textarea");
  field.style.cssText="position:fixed;opacity:0;pointer-events:none";
  field.value=text;document.body.append(field);field.select();
  const copied=document.execCommand("copy");
  field.remove();
  toast(copied?"已拷贝路径名称":"已将路径加入练习剪贴板");
  signal("copyPath",ids[0]);
}
