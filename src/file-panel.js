"use strict";

function openPicker(w,mode,options={}){
  const file=data.files[w?.state.file];
  const kind=w?.app==="preview"||!w&&active==="preview"?"image":"text";
  const dir=targetFolder(file?.parent)?file.parent:kind==="image"?"pictures":"documents";
  const rich=file?.rich||w?.state.rich;
  const original=mode==="save"&&file?fileExtension(file.name):"";
  const defaultFormat=rich?.includes("data-doc-image")?"docx":rich?"rtf":"txt";
  const format=officeTypes.includes(original)||!rich&&textTypes.includes(original)?original:defaultFormat;
  const filename=file&&original!==format&&mode==="save"?exportName(file.name,format):file?.name;
  picker={w,mode,kind,dir,format,history:[dir],cursor:0,query:"",selected:[],file:"",
    filename:filename||"未命名."+format,tags:new Set(mode==="save"?file?.tags:[]),
    expanded:mode!=="save",view:data.prefs.panelView||"list",...options};
  drawPicker();
  signal("picker",mode);
  const input=$(".doc-name",shade);
  if(input){
    input.focus();input.setSelectionRange(0,input.value.lastIndexOf(".")>0?input.value.lastIndexOf("."):input.value.length);
  }
}
function panelFolders(){
  return ["documents","desktop","downloads","pictures","cloud","movies","musicFiles",...(data.shareMounted?["workshare"]:[])];
}
function pickerPermits(f){
  if(!f)return false;
  if(f.kind==="folder")return true;
  if(picker.mode==="attach")return canAttach(f);
  return picker.kind===f.kind||picker.kind==="image"&&f.kind==="pdf";
}
function pickerRows(){
  const {dir,query,selected,view}=picker;
  const term=normalizedTerm(query).trim();
  const items=term?entries().filter(([id,f])=>!trashed(id)&&parents(f.parent).includes(dir)&&
    (normalizedTerm(f.name).includes(term)||normalizedTerm(f.text).includes(term))):childrenOf(dir);
  const rows=items.map(([id,file])=>{
    const iconSize=view==="icons"?47:22;
    const disabled=!pickerPermits(file);
    const current=selected.includes(id);
    return `<button type="button" data-do="pickItem:${id}" data-panel-file="${id}" class="pick-row ${current?"current":""}" aria-pressed="${current}" ${disabled?"disabled":""} title="${esc(file.name)}">
      ${fileArt(id,file,iconSize)}<span>${esc(displayName(file))}</span><small>${esc(fileType(file))}</small>
      ${file.kind==="folder"?icon("chevron-right",14):""}</button>`;
  });
  return rows.join("")||blank(term?"search":"folder",term?"没有匹配项":"空文件夹");
}
function pickerBrowser(){
  const {dir,view,history,cursor,query}=picker;
  const locations=panelFolders().map(id=>button("pickFolder:"+id,placeName(id),places[id][1],esc(placeName(id)),"side "+(id===dir?"current":""))).join("");
  const extras=(data.starred||[]).filter(id=>targetFolder(id)).map(id=>button("pickFolder:"+id,placeName(id),"folder",esc(placeName(id)),"side "+(id===dir?"current":""))).join("");
  const viewButtons=["icons","list"].map(id=>button("panelView:"+id,finderViews[id][0],finderViews[id][1],"","tool "+(view===id?"picked":""))).join("");
  const path=parents(dir).map(id=>button("panelCrumb:"+id,placeName(id),"",esc(placeName(id)),"")).join(icon("chevron-right",11));
  return `<div class="picker-browser"><aside>${locations}${extras}</aside>
    <div class="panel-content">
      <nav>
        <div class="chrome-group">
          <button type="button" class="tool" data-do="panelTravel:back" aria-label="后退" ${!cursor?"disabled":""}>${icon("chevron-left",15)}</button>
          <button type="button" class="tool" data-do="panelTravel:forward" aria-label="前进" ${cursor>=history.length-1?"disabled":""}>${icon("chevron-right",15)}</button>
        </div>
        <div class="chrome-group">${viewButtons}</div>
        ${button("panelPath","前往文件夹  ⇧⌘G","folder-search")}
        <span class="grow"></span><label class="searchbox">${icon("search",14)}<input type="search" aria-label="在当前文件夹中搜索" value="${esc(query)}" placeholder="搜索"></label>
      </nav>
      <section class="panel-rows ${view} scroll" tabindex="0" aria-label="文件">${pickerRows()}</section>
      <div class="panel-trail">${path}<span class="grow"></span><small></small></div>
    </div></div>`;
}
function drawPicker(){
  const {dir,filename,mode,expanded,tags,format}=picker;
  const saving=mode==="save",label=saving?"存储为":mode==="attach"?"附加文件":"打开";
  const marks=finderTags().map(({name,id})=>button("pickTag:"+id,name,"",tags.has(id)?icon("check",11):"",tagClass(id))).join("");
  const header=saving?`<div class="save-row"><label for="docname">存储为</label>
    <input id="docname" class="doc-name" value="${esc(filename)}" maxlength="255" required>
    ${button("expandPicker",expanded?"收起":"更多存储位置",expanded?"chevron-up":"chevron-down")}</div>
    <div class="save-row"><span>标签</span><div>${marks}</div></div>`:"";
  const formatChoices=[["txt","纯文本"],["rtf","多信息文本（RTF）"],["docx","Word 文稿（.docx）"]];
  if(textTypes.includes(format)&&format!=="txt")formatChoices.push([format,format.toUpperCase()]);
  const type=saving?`<div class="save-row"><span>文件格式</span><div class="panel-format">
    ${formatChoices.map(([key,name])=>`<button type="button" data-do="panelFormat:${key}" aria-pressed="${key===format}">${name}</button>`).join("")}</div></div>`:"";
  const canGoUp=targetFolder(enclosingFolder(dir));
  overlay("document-picker",`<form class="sheet glass ${expanded?"large":""}" role="dialog" aria-label="${label}">
    ${header}<div class="save-row"><span>位置</span><select aria-label="存储位置">${destinationOptions(dir)}</select>
    ${canGoUp?button("pickUp","上层文件夹","arrow-up"):""}</div>${type}
    ${expanded?pickerBrowser():""}<div class="picker-warning" role="status"></div>
    <footer>${expanded?button("pickNewFolder","新建文件夹","folder-plus","新建文件夹","soft"):""}<span class="grow"></span>
      <button type="button" data-do="dismiss">取消</button><button class="primary" type="submit"></button></footer></form>`);
  for(const button of $$("button[data-do]",shade))button.type="button";
  const form=$("form",shade);
  form.addEventListener("click",event=>{
    if(!event.target.closest(".panel-go"))$(".panel-go",form)?.remove();
    if(picker?.creating&&!event.target.closest(".folder-input,footer .primary,[data-do=pickNewFolder]")){
      const cancel=event.target.closest("[data-do=dismiss]");
      cancelPickerFolder();
      if(cancel){event.preventDefault();event.stopPropagation();}
    }
  },true);
  $("select",shade).onchange=e=>chooseFolder(e.target.value);
  if(saving)$(".doc-name",shade).oninput=e=>{
    picker.filename=e.target.value;
    picker.replaceId=null;picker.file="";picker.selected=[];
    const ext=fileExtension(picker.filename);
    if([...officeTypes,...textTypes].includes(ext)){
      picker.format=ext;
      for(const btn of $$(".panel-format button",shade))btn.setAttribute("aria-pressed",String(btn.dataset.do==="panelFormat:"+ext));
    }
    pickerNotice("");refreshPickerSelection();
  };
  const pane=$(".panel-rows",shade);
  if(pane){
    $(".searchbox input",shade).oninput=e=>{
      picker.query=e.target.value;
      picker.file="";picker.selected=[];picker.replaceId=null;picker.anchor="";
      pane.innerHTML=pickerRows();refreshPickerSelection();
      signal("panelQuery",picker.query);
    };
    pane.addEventListener("click",e=>{
      const row=e.target.closest(".pick-row");
      if(!row||row.disabled)return;
      e.stopPropagation();
      selectPanelItem(row.dataset.panelFile,e);
      if(e.detail===2)commitPicker();
    });
    pane.scrollTop=picker.scroll||0;
  }
  if(saving)pickerNotice("");
  refreshPickerSelection();
  if(!saving&&pane)pane.focus({preventScroll:true});
}
function panelOptions(){
  const rows=$$(".pick-row:not(:disabled)",shade);
  return rows.map(row=>row.dataset.panelFile);
}
function refreshPickerSelection(){
  const {file,mode,selected,creating}=picker;
  for(const row of $$(".pick-row",shade)){
    const marked=selected.includes(row.dataset.panelFile);
    row.classList.toggle("current",marked);row.setAttribute("aria-pressed",String(marked));
  }
  const status=$(".panel-trail small",shade);
  if(status)status.textContent=selected.length?"已选 "+selected.length+" 项":$$(".pick-row",shade).length+" 项";
  const submit=$("footer .primary",shade);
  const folder=data.files[file]?.kind==="folder";
  submit.disabled=!creating&&!folder&&mode!=="save"&&!selected.length;
  submit.textContent=creating?"创建":folder?"打开":mode==="attach"?"附加":mode==="open"?"打开":picker.replaceId?"替换":"存储";
}
function selectPanelItem(id,event={}){
  const f=data.files[id];
  if(!pickerPermits(f)||!panelOptions().includes(id))return;
  const p=picker,existing=p.selected.slice();
  let selected=[id];
  if(p.mode!=="save"&&f.kind!=="folder"){
    const available=panelOptions().filter(key=>data.files[key].kind!=="folder");
    if(event.shiftKey&&available.includes(p.anchor)){
      const left=available.indexOf(p.anchor),right=available.indexOf(id);
      selected=available.slice(Math.min(left,right),Math.max(left,right)+1);
    }else if(event.ctrlKey||event.metaKey){
      const previous=existing.filter(key=>available.includes(key));
      selected=previous.includes(id)?previous.filter(key=>key!==id):[...previous,id];
    }
  }
  if(!event.shiftKey)p.anchor=id;
  p.selected=selected;p.file=selected.includes(id)?id:selected.at(-1)||"";
  p.replaceId=null;pickerNotice("");
  if(p.mode==="save"&&f.kind!=="folder"){
    p.filename=f.name;
    p.format=fileExtension(f.name);pickerNotice("");
    $(".doc-name",shade).value=f.name;
    for(const btn of $$(".panel-format button",shade))btn.setAttribute("aria-pressed",String(btn.dataset.do==="panelFormat:"+p.format));
  }
  refreshPickerSelection();
  const row=$("[data-panel-file='"+id+"']",shade);
  row?.scrollIntoView({block:"nearest",inline:"nearest"});
  if(row&&document.activeElement!==row)$(".panel-rows",shade).focus({preventScroll:true});
  signal("panelSelect",p.file,p.selected);
}
function chooseFolder(dir,travel=false){
  if(!targetFolder(dir))return pickerNotice("这个位置当前不可用。");
  if(!travel&&dir!==picker.dir){
    picker.history=picker.history.slice(0,picker.cursor+1);
    picker.history.push(dir);picker.cursor++;
  }
  Object.assign(picker,{dir,file:"",selected:[],anchor:"",scroll:0,query:"",replaceId:null,creating:false});
  drawPicker();signal("panelFolder",dir);
}
function panelGoPath(initial=""){
  if(!picker.expanded){picker.expanded=true;drawPicker();}
  const form=$("form",shade);
  if($(".panel-go",form))return $(".panel-go input",form).select();
  const panel=document.createElement("section");
  panel.className="panel-go";
  panel.innerHTML=`<b>前往文件夹</b><input aria-label="文件夹路径" placeholder="~/Documents" value="${esc(initial)}"><div class="scroll"></div><small></small>`;
  form.append(panel);
  const field=$("input",panel);
  const list=()=>pathChoices(field.value, picker.dir).filter(row=>targetFolder(row.id));
  const update=()=>{
    $(".scroll",panel).innerHTML=list().slice(0,8).map(row=>button("pickFolder:"+row.id,row.path,"folder",esc(row.short),"side")).join("");
    for(const btn of $$("button",panel))btn.type="button";
    $("small",panel).textContent=$("button",panel)?"Tab 补全　回车前往":"没有匹配的文件夹。";
  };
  field.oninput=update;
  field.onkeydown=e=>{
    if(e.isComposing)return;
    e.stopPropagation();
    if(["Escape","Tab","Enter","ArrowDown","ArrowUp"].includes(e.key))e.preventDefault();
    if(e.key==="Escape"){panel.remove();$(".panel-rows",form).focus();return;}
    if(e.key==="ArrowDown"||e.key==="ArrowUp"){cycle(panel,e.key==="ArrowDown"?1:-1);return;}
    const rows=list();
    const chosen=$(".current",panel)?.dataset.do.split(":")[1];
    const match=rows.find(row=>row.id===chosen)||rows[0];
    if(e.key==="Tab"&&match){field.value=match.short+"/";update();return;}
    if(e.key==="Enter"&&field.value.trim()){
      const id=chosen||rows.find(row=>row.rank===0)?.id||resolveFolder(field.value,null,picker.dir)||(rows.length===1?match.id:null);
      if(targetFolder(id))chooseFolder(id);
      else $("small",panel).textContent="找不到这个位置，请检查路径。";
    }
  };
  update();field.select();signal("panelPath");
}
function cancelPickerFolder(){
  $(".folder-input",shade)?.remove();
  picker.creating=false;
  pickerNotice("");refreshPickerSelection();
  $(".panel-rows",shade)?.focus({preventScroll:true});
}
function pickerPreview(preview={}){
  const ids=picker.selected.filter(id=>data.files[id]?.kind!=="folder");
  if(!ids.length)return;
  picker.scroll=$(".panel-rows",shade).scrollTop;
  const index=clamp(preview.index??ids.indexOf(picker.file),0,ids.length-1),id=ids[index];
  viewer={sequence:ids,group:ids,index,zoom:preview.zoom||1,grid:!!preview.grid,full:!!preview.full,fromPicker:true};
  if(data.files[id].kind==="pdf"){
    viewer.pdfId=id;
    viewer.pdfPage=clamp(preview.page||0,0,pdfCount(data.files[id])-1);
  }
  paintLook();signal("panelPreview",data.files[id].kind);
}
function filePanelAction(action,arg){
  if(!picker)return false;
  switch(action){
    case "panelTravel":{
      const next=picker.cursor+(arg==="back"?-1:1);
      if(!picker.history[next])break;
      picker.cursor=next;chooseFolder(picker.history[next],true);break;
    }
    case "panelView":
      data.prefs.panelView=picker.view=arg;save();drawPicker();signal("panelView",arg);break;
    case "panelPath":panelGoPath();break;
    case "panelCrumb":case "pickFolder":chooseFolder(arg);break;
    case "pickUp":chooseFolder(enclosingFolder(picker.dir));break;
    case "pickItem":selectPanelItem(arg);break;
    case "pickTag":{
      const key=Number(arg);
      if(picker.tags.has(key))picker.tags.delete(key);else picker.tags.add(key);
      const button=$("[data-do='pickTag:"+key+"']",shade);
      if(button)button.innerHTML=picker.tags.has(key)?icon("check",11):"";
      signal("panelTag",key);break;
    }
    case "expandPicker":
      picker.expanded=!picker.expanded;picker.creating=false;drawPicker();signal("panelExpanded",picker.expanded);break;
    case "panelFormat":{
      picker.format=arg;
      const ext=fileExtension(picker.filename);
      const stem=[...officeTypes,...textTypes].includes(ext)?picker.filename.slice(0,-ext.length-1):picker.filename;
      picker.filename=stem+"."+arg;
      picker.replaceId=null;drawPicker();signal("panelFormat",arg);break;
    }
    case "pickNewFolder":{
      if(!picker.expanded){picker.expanded=true;drawPicker();}
      if(picker.creating){$(".folder-input",shade).select();break;}
      picker.replaceId=null;pickerNotice("");
      picker.creating=true;
      $("footer",shade).insertAdjacentHTML("beforebegin",`<input class="folder-input" aria-label="新建文件夹" value="未命名文件夹" maxlength="100">`);
      $(".folder-input",shade).select();refreshPickerSelection();signal("panelNewFolder");break;
    }
    default:return false;
  }
  return true;
}
function pickerKey(e,key,cmd){
  const p=picker;
  if(!p)return false;
  const inField=e.target.matches("input,textarea,select");
  const action=fn=>{e.preventDefault();fn();return true;};
  if(key==="escape"){
    if(p.creating)return action(cancelPickerFolder);
    if(p.query)return action(()=>chooseFolder(p.dir));
    return false;
  }
  if(p.creating)return key==="enter"?action(commitPicker):false;
  if(cmd&&key==="d")return action(()=>chooseFolder("desktop"));
  if(cmd&&key==="l"&&e.altKey)return action(()=>chooseFolder("downloads"));
  if(cmd&&e.shiftKey&&key==="g")return action(()=>panelGoPath());
  if(cmd&&e.shiftKey&&key==="n")return action(()=>filePanelAction("pickNewFolder"));
  if(cmd&&key==="arrowup"&&targetFolder(enclosingFolder(p.dir)))return action(()=>chooseFolder(enclosingFolder(p.dir)));
  if(cmd&&(key==="["||key==="]"))return action(()=>filePanelAction("panelTravel",key==="["?"back":"forward"));
  if(cmd&&key==="f")return action(()=>{
    if(!p.expanded){p.expanded=true;drawPicker();}
    $(".searchbox input",shade).select();signal("panelSearch");
  });
  if(p.expanded&&cmd&&["1","2"].includes(key))return action(()=>filePanelAction("panelView",key==="1"?"icons":"list"));
  if(key==="enter"&&e.target.matches(".searchbox input"))return action(()=>{
    const id=panelOptions()[0];if(id)selectPanelItem(id);
  });
  if(key==="enter"&&!e.target.matches("footer button,select"))return action(commitPicker);
  if(!p.expanded||inField)return false;
  if(key===" "&&p.file)return action(pickerPreview);
  if(key==="a"&&cmd&&p.mode!=="save")return action(()=>{
    p.selected=panelOptions().filter(id=>data.files[id].kind!=="folder");
    p.file=p.selected.at(-1)||"";p.anchor=p.selected[0]||"";
    refreshPickerSelection();signal("panelSelect",p.file,p.selected);
  });
  if(cmd&&key==="arrowdown"&&p.file)return action(commitPicker);
  if(!cmd&&key.startsWith("arrow"))return action(()=>{
    const ids=panelOptions();
    const vertical=key==="arrowup"||key==="arrowdown";
    const pane=$(".panel-rows",shade);
    const columns=p.view==="icons"&&vertical?getComputedStyle(pane).gridTemplateColumns.split(" ").length:1;
    const step=["arrowup","arrowleft"].includes(key)?-columns:columns;
    const index=ids.indexOf(p.file);
    const id=ids[clamp(index<0?0:index+step,0,ids.length-1)];
    if(id)selectPanelItem(id,e);
  });
  return false;
}
function panelSnapshot(){
  if(!picker||!["document-picker","quick"].includes(modalType))return null;
  const {w,tags,...state}=picker;
  return {...state,tags:[...tags],scroll:$(".panel-rows",shade)?.scrollTop??state.scroll??0,
    newFolder:$(".folder-input",shade)?.value,location:$(".panel-go input",shade)?.value,
    preview:viewer?.fromPicker?{index:viewer.index,page:viewer.pdfPage,zoom:viewer.zoom,full:viewer.full,grid:viewer.grid}:null};
}
function restorePanel(w,record){
  const {newFolder,location,preview,...state}=record;
  openPicker(w,state.mode,{...state,tags:new Set(state.tags),creating:false});
  if(newFolder!=null){filePanelAction("pickNewFolder");$(".folder-input",shade).value=newFolder;}
  if(location!=null)panelGoPath(location);
  if(preview)pickerPreview(preview);
}
