"use strict";

const groupNames={kind:"种类",date:"修改日期",opened:"上次打开日期",added:"添加日期",size:"大小",tag:"标签"};
const previewFields={kind:"种类",pages:"页数",size:"大小",date:"修改日期",pixels:"尺寸",tags:"标签",actions:"快速操作"};
function currentGroup(w){
  if(!w||!["list","icons"].includes(w.state.view))return "";
  return tabOf(w).group||"";
}
function groupLabel(f,by){
  if(by==="kind")return fileType(f);
  if(by==="tag")return tagName(fileTagIds(f)[0])||"无标签";
  if(by==="opened")return f.opened?groupLabel({date:f.opened},"date"):"从未打开";
  if(by==="added")return groupLabel({date:f.added||f.date},"date");
  if(by==="date"){
    if(!f.date)return "更早";
    const date=new Date(f.date),today=new Date();
    const days=(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())-
      Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()))/86400000;
    if(days<=0)return "今天";
    if(days===1)return "昨天";
    if(days<7)return "过去 7 天";
    return date.toLocaleDateString("zh-CN",{year:"numeric",month:"long"});
  }
  const bytes=fileBytes(f);
  if(bytes==null)return "未指定";
  if(bytes<10000)return "小于 10 KB";
  if(bytes<1000000)return "10 KB 到 1 MB";
  return "1 MB 以上";
}
function orderFiles(list,state){
  const key=state?.sortKey;
  if(!key)return list;
  const value=f=>{
    if(key==="kind")return fileType(f);
    if(key==="extension")return fileExtension(f.name);
    if(key==="comment")return f.comment||"";
    if(key==="size")return fileBytes(f)||0;
    if(key==="added")return f.added||f.date||0;
    if(key==="date"||key==="opened")return f[key]||0;
    if(key==="tag")return tagName(fileTagIds(f)[0])||"\uffff";
    return f.name;
  };
  return list.sort(([,a],[,b])=>{
    if(key==="name"&&data.prefs.foldersFirst&&(a.kind==="folder")!==(b.kind==="folder"))return a.kind==="folder"?-1:1;
    const cmp=typeof value(a)==="number"?value(a)-value(b):String(value(a)).localeCompare(String(value(b)),"zh",{numeric:true});
    return state.descending?-cmp:cmp;
  });
}
function finderRows(w,list){
  const tab=tabOf(w),by=currentGroup(w);
  const tree=w.state.view==="list"&&!folderIsSearching(tab)&&!data.smart?.[currentDir(w)]&&tagIndex(currentDir(w))<0;
  const groups=new Map();
  for(const pair of list){
    const name=by?groupLabel(pair[1],by):"";
    if(!groups.has(name))groups.set(name,[]);
    groups.get(name).push(pair);
  }
  const result=[];
  function addRows(rows,group,depth){
    for(const [id,file] of rows){
      const expandable=tree&&file.kind==="folder";
      const expanded=expandable&&tab.expanded?.includes(id);
      result.push([id,file,{group,depth,expandable,expanded}]);
      if(expanded)addRows(orderFiles(folderItems(id),w.state),group,depth+1);
    }
  }
  for(const [group,rows] of groups)addRows(rows,group,0);
  return result;
}
function rowMarkup(w,files,list){
  let last;
  return files.map(([id,file,meta])=>{
    const group=meta?.group;
    const heading=group&&group!==last?`<div class="file-group">${esc(group)}</div>`:"";
    last=group;
    return heading+itemMarkup(w,id,file,list,list,meta);
  }).join("");
}
function disclosure(id,meta){
  if(!meta?.expandable)return "";
  return `<i role="button" data-do="expandFolder:${id}" aria-label="${meta.expanded?"折叠":"展开"}" aria-expanded="${!!meta.expanded}">${icon(meta.expanded?"chevron-down":"chevron-right",13)}</i>`;
}
function toggleFolderRow(w,id,opening,recursive=false){
  const tab=tabOf(w);
  const expanded=new Set(tab.expanded||[]);
  const open=opening??!expanded.has(id);
  function update(key){
    if(open)expanded.add(key);
    else expanded.delete(key);
    if(recursive)for(const [child,f] of folderItems(key)){
      if(f.kind==="folder")update(child);
    }
  }
  update(id);
  tab.expanded=[...expanded];
  const list=$(".filearea",w.el);
  const scroll=list.scrollTop;
  list.innerHTML=fileList(w);
  restoreSelection(w);
  list.scrollTop=scroll;
  signal(open?"unfold":"fold",id);
}
function treeKey(w,key,recursive){
  if(w?.state.view!=="list"||chosen.length!==1||!["arrowleft","arrowright"].includes(key))return false;
  const id=chosen[0],row=$(".item.selected",w.el);
  const control=$("[data-do^='expandFolder:']",row||w.el);
  if(control&&(key==="arrowright"||control.getAttribute("aria-expanded")==="true")){
    toggleFolderRow(w,id,key==="arrowright",recursive);
  }else if(key==="arrowleft"&&Number(row?.dataset.depth)>0){
    const parent=data.files[id]?.parent||"home";
    selectFiles(w,[parent]);
    $(".item.selected",w.el)?.scrollIntoView({block:"nearest"});
  }
  return true;
}
function groupMenu(w){
  const current=currentGroup(w);
  const choices=Object.entries({none:"无",...groupNames}).map(([key,name])=>
    ["fileGroup:"+key,((current||"none")===key?"✓　":"　　")+name,"",!["icons","list"].includes(w.state.view)]);
  const sorts=[["name","名称"],...Object.entries(groupNames)].map(([key,name])=>
    ["sort:"+key,(w.state.sortKey===key?(w.state.descending?"↓　":"↑　"):"　　")+name]);
  menuFor($("[data-do=sortmenu]",w.el),[["","分组方式","",true],...choices,null,["","排序方式","",true],...sorts]);
}
function previewVisible(w){
  if(!w)return false;
  return ["gallery","columns"].includes(w.state.view)?!w.state.noMetadata:!!w.state.showPreview;
}
function detailControls(w){
  const s=w?.state;
  const enabled=w&&currentDir(w)!=="airdrop";
  return [["toolbarVisibility",s?.noToolbar?"显示工具栏":"隐藏工具栏","⌥⌘T",!w],["toolbarEdit","自定义工具栏…","",!w||s.noToolbar],null,["previewToggle",previewVisible(w)?"隐藏预览":"显示预览","⇧⌘P",!enabled],
    ["previewOptions","显示预览选项…","",!enabled||!previewVisible(w)],
    ["pathToggle",s?.noPath?"显示路径栏":"隐藏路径栏","⌥⌘P",!enabled],
    ["statusToggle",s?.noStatus?"显示状态栏":"隐藏状态栏","⌘/",!enabled],
    ["tabToggle",s?.alwaysTabs||s?.tabs.length>1?"隐藏标签页栏":"显示标签页栏","⇧⌘T",!w||s.tabs.length>1]];
}
function previewSidebar(w){
  if(!w.state.showPreview||!["icons","list"].includes(w.state.view))return "";
  return `<section class="preview-sidebar" style="--preview-width:${w.state.previewWidth||235}px">
    <i class="preview-divider" role="separator" aria-label="调整预览宽度"></i>
    <div class="preview-body"></div></section>`;
}
function previewDetails(w){
  const panel=$(".preview-body",w.el);
  if(!panel)return;
  const selected=savedSelection(w);
  const hidden=w.state.hiddenFields||[];
  if(!selected.length){
    panel.innerHTML=`<div class="no-preview">未选择任何项目</div>`;
    return;
  }
  const id=selected[0],f=virtualItem(id);
  if(!f)return;
  if(selected.length>1){
    const images=selected.slice(0,3).reverse().map(key=>fileArt(key,virtualItem(key),72)).join("");
    panel.innerHTML=`<div class="multi-preview">${images}</div><h3>已选择 ${selected.length} 项</h3>
      ${hidden.includes("actions")?"":button("look","快速查看","eye","快速查看","soft")+(quickActionOptions(selected).length?button("makePdf","创建 PDF","files","创建 PDF","soft"):"")}`;
    return;
  }
  const values={kind:fileType(f),pages:f.kind==="pdf"?pdfCount(f):null,size:f.kind==="folder"?folderItems(id).length+" 项":fileSize(f),
    date:f.date?new Date(f.date).toLocaleString("zh-CN",{dateStyle:"short",timeStyle:"short"}):"",pixels:dimensions(f),
    tags:fileTagIds(f).map(tagName).join("、")};
  const rows=Object.entries(values).filter(([key,v])=>!hidden.includes(key)&&v&&v!=="—").map(([key,v])=>
    `<div><dt>${previewFields[key]}</dt><dd>${esc(v)}</dd></div>`).join("");
  const media=previewMedia(id,f,false);
  const actions=previewActions(id,f);
  panel.innerHTML=`<article data-preview-id="${id}" class="file-preview">${media}<h3>${esc(f.name)}</h3>
    ${rows?`<details open><summary>信息</summary><dl>${rows}</dl></details>`:""}
    ${hidden.includes("actions")?"":`<footer>${actions}</footer>`}</article>`;
}
function resizePreview(e,w){
  e.preventDefault();
  e.target.setPointerCapture(e.pointerId);
  const container=$(".browser-view",w.el);
  const sidebar=$(".preview-sidebar",w.el);
  const initial=sidebar.offsetWidth;
  drag(e,dx=>{
    const target=initial-dx;
    sidebar.classList.toggle("collapse",target<84);
    w.state.previewWidth=clamp(target,135,container.offsetWidth*.55);
    sidebar.style.setProperty("--preview-width",w.state.previewWidth+"px");
  },()=>{
    if(sidebar.classList.contains("collapse"))finderDetailAction("previewToggle","",w);
  });
}
function previewOptions(w){
  const options=Object.entries(previewFields).map(([id,label])=>
    `<label class="setting-line">${label}<input type="checkbox" value="${id}" ${w.state.hiddenFields?.includes(id)?"":"checked"}></label>`).join("");
  overlay("preview-options",`<section class="sheet glass"><h3>预览选项</h3>${options}
    <footer>${button("dismiss","完成","","完成","primary")}</footer></section>`);
  $(".sheet",shade).onchange=()=>{
    w.state.hiddenFields=$$("input:not(:checked)",shade).map(el=>el.value);
    refreshInspector(w);
  };
}
function finderDetailAction(action,arg,w){
  if(!w)return false;
  const s=w.state;
  switch(action){
    case "expandFolder":toggleFolderRow(w,arg);return true;
    case "fileGroup":
      tabOf(w).group=arg==="none"?"":arg;
      editDisplayPrefs(w).group=tabOf(w).group;save();break;
    case "previewOptions":previewOptions(w);return true;
    case "previewToggle":
      if(["gallery","columns"].includes(s.view))s.noMetadata=!s.noMetadata;
      else s.showPreview=!s.showPreview;
      break;
    case "pathToggle":s.noPath=!s.noPath;break;
    case "statusToggle":s.noStatus=!s.noStatus;break;
    case "tabToggle":s.alwaysTabs=!s.alwaysTabs;break;
    default:return false;
  }
  const scroll=$(".filearea",w.el)?.scrollTop;
  draw(w);
  const list=$(".filearea",w.el);
  if(list)list.scrollTop=scroll||0;
  if(action==="previewToggle")signal("previewPane",previewVisible(w)?"on":"off");
  else signal(action,arg);
  return true;
}
