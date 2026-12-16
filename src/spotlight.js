"use strict";

let scope=0,spotFilter=null;
let clipboardHistory=[];
const scopes=[["聚焦搜索","search"],["应用程序","layout-grid"],["文件","files"],["操作","circle-play"],["剪贴板","clipboard"]];
const actions=[
  ["note","新建备忘录","notes"],["task","添加提醒事项","reminders"],
  ["letter","写邮件","mail"],["folder","新建文件夹","folder"],
  ["focus","切换专注模式","settings"],["appearance","切换深色模式","settings"],
  ["shot","截屏","shot"],["mission","调度中心","apps"],["keys","快捷键速查","class"]
];
function recordClip(item){
  if(!item.text)return;
  const keep=x=>{
    if(item.attachment||x.attachment)return item.attachment?.id!==x.attachment?.id;
    return x.text!==item.text||!!x.ids!==!!item.ids;
  };
  clipboardHistory=[item,...clipboardHistory.filter(keep)].slice(0,30);
  if(!item.fromHost&&!item.ids&&!item.attachment&&typeof pushHostClipboard==="function")pushHostClipboard(item.text);
}
function captureSelection(e){
  const sel=getSelection();
  const field=e.target.closest(".rich")||e.target;
  const anchor=sel.anchorNode;
  const source=anchor?.nodeType===3?anchor.parentElement:anchor;
  if(!sel.isCollapsed&&source?.closest?.(".website p,.reader-view,.mail p,.conversation p,.phone-doc pre,.quickbox pre,.terminal-screen")){
    const text=sel.toString();
    if(text.trim())recordClip({text});
    return;
  }
  if(!field.closest(".win")||!field.matches("input:not([type]),input[type=text],input[type=search],textarea,[contenteditable=true]"))return;
  const text=field.isContentEditable?sel.toString():field.value.slice(field.selectionStart,field.selectionEnd);
  if(!text.trim())return;
  const entry={text};
  if(training&&lessons[training.index][0]===12)entry.selected=true;
  if(field.isContentEditable&&sel.rangeCount&&field.contains(sel.anchorNode)){
    const range=sel.getRangeAt(0),box=document.createElement("div");
    box.append(range.cloneContents());
    let ancestor=range.commonAncestorContainer;
    if(ancestor.nodeType===3)ancestor=ancestor.parentElement;
    while(ancestor&&ancestor!==field){
      if(ancestor.matches("b,i,s,strong,em,u,strike")){
        const wrapper=document.createElement(ancestor.localName);
        wrapper.append(...box.childNodes);box.append(wrapper);
      }
      ancestor=ancestor.parentElement;
    }
    if($("b,i,s,u,em,strong,strike",box)&&!$("table,td,button,[data-note-id]",box)){
      entry.rich=cleanRichContent(box);
    }
  }
  recordClip(entry);
  signal("copiedText",field.dataset.input,text);
}
document.addEventListener("copy",captureSelection);
document.addEventListener("cut",captureSelection);
function pastePracticeEntry(field,entry){
  if(!field||field.readOnly||!entry)return false;
  const w=getWin(field);
  if(entry.attachment){
    if(!field.matches(".notes .editor,.mail .compose textarea"))return false;
    const owner=w.app==="mail"?storeMailDraft(w):attachmentOwner(w);
    if(!owner||owner.deleted)return false;
    attachCopies(w,owner,[entry.attachment]);
    return true;
  }
  if(entry.ids){
    if(!field.matches(".notes .editor,.mail .compose textarea"))return false;
    const ids=entry.ids.filter(id=>!disconnectedFile(id)&&canAttach(data.files[id]));
    if(!ids.length)return false;
    attachFiles(w,ids);return true;
  }
  if(entry.rich&&field.matches(".editor")){
    let editor=field;
    if(w.app==="notes"){
      editor=editableNote(w);
      rememberNote(editor);
    }else if(!field.isContentEditable){
      const start=field.selectionStart,end=field.selectionEnd;
      editor=richEditor(w,field);editor.focus();richRange(editor,start,end);
    }else field.focus();
    if(document.execCommand("insertHTML",false,formattedText(entry.text,entry.rich)))return true;
    field=editor;
  }
  insertAtCaret(field,entry.text);
  return true;
}
function pastePracticeClip(field){
  const entry=clipboardHistory[0];
  if(!entry?.selected||!field.matches(".win .editor,.win .compose textarea,.win .messagebox,.win .address,.win .addline,.win .prompt-input,.win .phone-doc textarea"))return false;
  if(!pastePracticeEntry(field,entry))return false;
  signal("pasteEntry",field.dataset.input,entry.text);return true;
}
window.addEventListener("blur",()=>{
  if(clipboardHistory[0])delete clipboardHistory[0].selected;
});
function copyClipEntry(index){
  const entry=clipboardHistory[index];
  if(!entry)return;
  handoffText="";
  if(entry.ids){
    clip=entry.ids.filter(id=>data.files[id]&&!disconnectedFile(id));
    if(!clip.length)return toast("这些项目已经被移除。");
  }else clip=null;
  recordClip({...entry,selected:true});
  closeModal();restoreTyping(front);
  toast("已拷贝到练习剪贴板，按 Ctrl + V 粘贴。");
  signal("pickedClip",entry.text);
}
function recallClip(index){
  const entry=clipboardHistory[index];
  if(!entry)return;
  if(entry.ids||entry.attachment){
    copyClipEntry(index);
  }else{
    const field=front&&focusedField(front);
    if(!field||field.readOnly){
      const w=launch("notes");
      newNote(w);
      pastePracticeEntry($(".editor",w.el),entry);
    }else pastePracticeEntry(field,entry);
  }
  signal("recall");
}
function clipDetails(){
  const panel=$(".clip-detail",shade);
  if(!panel)return;
  const row=$(".results button.current",shade);
  const index=Number(row?.dataset.do.split(":")[1]);
  const entry=scope===4&&clipboardHistory[index];
  panel.hidden=!entry;
  if(!entry){panel.replaceChildren();return;}
  let picture="";
  if(entry.attachment||entry.ids?.length===1){
    const file=entry.attachment||data.files[entry.ids[0]];
    if(file?.kind==="image")picture=`<img src="${esc(imageUrl(file))}" alt="">`;
    else if(file)picture=fileArt(entry.ids[0],file,62);
  }
  const body=entry.rich?formattedText(entry.text,entry.rich):esc(entry.text);
  panel.innerHTML=`<div class="clip-preview scroll">${picture}<div>${body}</div></div>
    <button data-do="copyClip:${index}" class="soft">${icon("copy",14)}拷贝 <kbd>⌘C</kbd></button>`;
}
function clipboardTools(el){
  menuFor(el,[["clearClips","清除历史记录…","",!clipboardHistory.length]],"clip-tools",true);
}
function confirmClearClips(){
  overlay("clear-clips",`<form class="sheet glass" role="dialog">
    ${icon("clipboard",36)}<h3>清除剪贴板历史？</h3><p>这会移除本次练习中记录的 ${clipboardHistory.length} 项内容。</p>
    <footer><button type="button" data-do="dismiss">取消</button><button class="primary">清除</button></footer></form>`);
  onConfirm=()=>{
    clipboardHistory=[];pruneShots();
    spotlight();setScope(4);signal("clearedClips");
  };
  $(".primary",shade).focus();
}
function runSpotAction(id){
  switch(id){
    case "note":newNote(launch("notes"));break;
    case "task":reminderCommand(launch("reminders"),"addtask");break;
    case "letter":launch("mail",{compose:true,to:""});break;
    case "folder":newFolder(null);break;
    case "focus":updatePrefs("focus",!data.prefs.focus);toast(data.prefs.focus?"已打开专注模式":"已关闭专注模式");break;
    case "appearance":updatePrefs("theme",document.body.classList.contains("dark")?"light":"dark");break;
    case "mission":showBoard("mission");break;
    case "shot":startShot("options");break;
    case "keys":route("learn:keys");break;
  }
  signal("operation",id);
}
function reveal(id){
  const f=data.files[id];
  if(!f)return;
  const w=launch("finder",{folder:f.parent});
  selectFiles(w,[id]);
  $(".item.selected",w.el)?.scrollIntoView({block:"nearest",inline:"nearest"});
  signal("reveal",id);
}
function spotlight(grid=false){
  const tools=scopes.slice(1).map(([label,glyph],i)=>button("scope:"+(i+1),label+"　⌘"+(i+1),glyph)).join("");
  overlay("spot",`<section class="glass">
    <header>${button("scope:0","所有结果","search")}
      <button class="spot-filter" data-do="clearSpotFilter" hidden></button>
      <input autocomplete="off" aria-label="聚焦搜索" data-input="spot" spellcheck="false">
      <nav>${tools}${button("clipTools","更多剪贴板选项","circle-ellipsis")}</nav></header>
    <div class="spot-content"><div class="results"></div><aside class="clip-detail" hidden></aside></div><footer></footer></section>`);
  setScope(grid?1:0);
  signal("spot");
}
function setScope(n){
  scope=n;
  spotFilter=null;
  $(".spot-filter",shade).hidden=true;
  const field=$("[data-input=spot]",shade);
  $("[data-do=clipTools]",shade).hidden=n!==4;
  field.placeholder=n?"搜索"+scopes[n][0]:scopes[n][0];
  for(const el of $$("header button",shade))el.classList.toggle("on",!!n&&el.dataset.do==="scope:"+n);
  field.focus();
  showResults(field.value);
  signal("scope",n);
}
function spotRow(action,picture,label,detail=""){
  return `<button data-do="${esc(action)}">${picture}<span>${esc(label)}</span><small>${esc(detail)}</small></button>`;
}
function spotMath(text){
  const tokens=text.replaceAll("×","*").replaceAll("÷","/").replace(/\s/g,"").match(/(\d+(?:\.\d+)?|[-+*/()])/g);
  if(!tokens||tokens.length<3||tokens.length>80||tokens.join("")!==text.replaceAll("×","*").replaceAll("÷","/").replace(/\s/g,""))return "";
  let i=0;
  function value(){
    const token=tokens[i++];
    if(token==="-")return -value();
    if(token==="("){
      const x=add();
      return tokens[i++]===")"?x:NaN;
    }
    return Number(token);
  }
  function product(){
    let x=value();
    while(["*","/"].includes(tokens[i])){
      const op=tokens[i++],next=value();
      x=op==="*"?x*next:x/next;
    }
    return x;
  }
  function add(){
    let x=product();
    while(["+","-"].includes(tokens[i])){
      const op=tokens[i++],next=product();
      x=op==="+"?x+next:x-next;
    }
    return x;
  }
  const result=add();
  return i===tokens.length&&Number.isFinite(result)?spotRow("dock:calculator",art("calculator",34),text+" = "+Number(result.toPrecision(12)),"计算器"):"";
}
function useSpotFilter(value){
  const v=value.trim().toLowerCase();
  const folder=["documents","pictures","downloads","desktop","cloud"].find(id=>
    placeName(id).toLowerCase()===v||directoryNames[id].toLowerCase()===v||id==="cloud"&&v==="icloud");
  const app=["notes","mail","reminders","calendar","settings","contacts","shortcuts"].find(a=>nameOf(a)===v||a===v);
  if(!folder&&!app)return false;
  const field=$("[data-input=spot]",shade),label=folder?placeName(folder):nameOf(app);
  field.value="";
  setScope(folder?2:0);
  spotFilter={folder,app};
  const badge=$(".spot-filter",shade);
  badge.hidden=false;
  badge.innerHTML=(folder?icon(places[folder][1],17):art(app,21))+esc(label)+icon("x",13);
  field.placeholder="搜索"+label;
  showResults("");signal("spotFilter",folder||app);save();return true;
}
function showResults(value){
  const query=value.trim().toLowerCase();
  const filter=documentQuery(query);
  const kind=spotFilter?.app||filter.kind;
  const matchApp=app=>!kind||kind===app;
  const matches=name=>name.toLowerCase().includes(filter.text);
  const hasFilter=!!(kind||filter.tag||filter.name||spotFilter);
  const grid=scope===1&&!query;
  let result="";
  if(!scope&&!hasFilter)result=reminderFromSpot(value)||spotMath(query);
  if(scope===1||!scope&&query&&(!hasFilter||kind==="apps")){
    for(const a of availableApps()){
      if(matches(nameOf(a)+" "+a+" "+appInfo[a][3]))result+=spotRow("dock:"+a,art(a,grid?54:35),nameOf(a),grid?"":"应用程序");
    }
  }
  if(scope===2||!scope&&query&&!spotFilter?.app){
    const folder=spotFilter?.folder;
    const list=entries().filter(([id,f])=>!trashed(id)&&(!folder||parents(f.parent).includes(folder))&&matchesDocument(f,filter));
    for(const [id,f] of list.slice(0,45)){
      const page=findPdfText(f,filter);
      const detail=placeName(f.parent)+(page>=0?"　·　第 "+(page+1)+" 页":"");
      result+=spotRow("stack:"+id,fileArt(id,f,34),f.name,detail);
    }
    if(query)searchPdfContents(query,shade);
  }
  if(!scope&&(query||spotFilter)&&!filter.tag&&!filter.name){
    if(matchApp("contacts"))for(const [index,person] of contactList().entries()){
      if(matches(person.name+person.phone+person.email))result+=spotRow("contactOpen:"+index,art("contacts",34),person.name,"通讯录");
    }
    if(matchApp("shortcuts"))for(const [i,routine] of routines().entries()){
      if(matches(routine.name))result+=spotRow("runWorkflow:"+i,art("shortcuts",34),routine.name,"快捷指令");
    }
    if(matchApp("notes"))for(const n of data.notes.filter(n=>!n.deleted&&matches(n.body+" "+(n.attachments||[]).map(f=>f.name).join(" "))))result+=spotRow("noteOpen:"+n.id,art("notes",34),n.body.split("\n")[0]||n.attachments?.[0]?.name||"新建备忘录","备忘录");
    result+=findPlans(matches,kind);
    if(matchApp("mail"))data.mail.forEach((m,i)=>{
      if(!m.deleted&&matches(m.title+m.from+m.body+(m.attachments||[]).map(f=>f.name).join(" ")))result+=spotRow("mailOpen:"+i,art("mail",34),m.title,m.from);
    });
    if(kind==="settings"||!kind&&filter.text&&!filter.folder){
      const hits=filter.text?settingResults(filter.text):settingTopics.map(([page,title,,target],index)=>({page,title,target,index}));
      for(const hit of hits.slice(0,kind?24:4)){
        result+=spotRow("settingJump:"+hit.index,art("settings",34),hit.title,"系统设置　"+settingsTitle(hit.page));
      }
    }
    if(kind==="bookmarks")for(const id of data.bookmarks){
      const site=siteDetails(id);
      if(site&&matches(bookmarkName(id)+site.title+site.sub))result+=spotRow("spotSite:"+id,art("safari",34),bookmarkName(id),"书签");
    }
  }
  if(scope===3||!scope&&query&&!hasFilter){
    for(const [id,label,a] of actions)if(matches(label))result+=spotRow("spotAction:"+id,art(a,35),label,"操作");
  }
  if(scope===4){
    clipboardHistory.forEach((entry,i)=>{
      if(!matches(entry.text))return;
      const file=entry.attachment||(entry.ids?.length===1&&data.files[entry.ids[0]]);
      const picture=file?fileArt(entry.attachment?.id||entry.ids[0],file,34):entry.ids?art("folder",34):icon("text",28);
      result+=spotRow("recall:"+i,picture,entry.text,entry.attachment?"图像":entry.ids?"文件":entry.rich?"富文本":"文本");
    });
  }
  const liveSection=!scope&&!spotFilter&&typeof spotLiveWebSection==="function"?spotLiveWebSection(value):"";
  const combined=result+liveSection;
  const el=$(".results",shade);
  el.classList.toggle("grid",grid);
  el.hidden=!scope&&!query&&!spotFilter;
  const empty=scope===4&&!query?blank("clipboard","还没有拷贝过内容","此处只记录这次练习中拷贝的文件和文本。"):blank("search","没有找到匹配项","试试应用名称、文件名或 84 × 2");
  el.innerHTML=combined||empty;
  $("button",el)?.classList.add("current");
  if(typeof scheduleSpotLiveSuggest==="function")scheduleSpotLiveSuggest(liveSection?value:"",el);
  clipDetails();
  if(training&&spotFilter?.folder==="documents"&&filter.text==="溪边休息"&&findPdfText(data.files.weekendGuide,filter)===1){
    signal("spotContent","weekendGuide");
  }
  if(training)save();
  const footer=$("footer",shade);
  delete footer.dataset.help;
  footer.hidden=el.hidden||!combined;
  footer.textContent=scope===4?"⌘C　拷贝　　↩　重新使用　　Esc　关闭":scope===2?"⌘R　在访达中显示　　空格　快速查看　　↩　打开":"↑ ↓　选择　　↩　打开　　Esc　关闭";
}
function spotPath(show){
  if(modalType!=="spot")return;
  const footer=$("footer",shade);
  const action=$(".results .current",shade)?.dataset.do;
  if(show&&action?.startsWith("stack:")){
    const id=action.split(":")[1];
    footer.dataset.help??=footer.textContent;
    footer.textContent=parents(id).map(placeName).join("  ›  ");
  }else if(footer.dataset.help){
    footer.textContent=footer.dataset.help;
    delete footer.dataset.help;
  }
}
window.addEventListener("keyup",event=>{
  if(event.key==="Control"||event.key==="Meta")spotPath(false);
});
window.addEventListener("blur",()=>spotPath(false));
function spotKeys(e,key,cmd){
  const current=$(".results .current",shade);
  const field=$("[data-input=spot]",shade);
  if(scope===4&&cmd&&key==="c"&&current){
    e.preventDefault();copyClipEntry(Number(current.dataset.do.split(":")[1]));return;
  }
  if(key==="control"||key==="meta")spotPath(true);
  if(key==="tab"&&!cmd&&useSpotFilter(field.value)){e.preventDefault();return;}
  if(key==="backspace"&&spotFilter&&!field.value){e.preventDefault();setScope(0);return;}
  if(cmd&&["1","2","3","4"].includes(key)){
    e.preventDefault();setScope(Number(key));return;
  }
  if(key==="enter"){e.preventDefault();current?.click();return;}
  const result=$(".results",shade);
  if(["arrowup","arrowdown"].includes(key)||result.classList.contains("grid")&&["arrowleft","arrowright"].includes(key)){
    e.preventDefault();
    const step=["arrowup","arrowleft"].includes(key)?-1:1;
    const cols=result.classList.contains("grid")&&["arrowup","arrowdown"].includes(key)?getComputedStyle(result).gridTemplateColumns.split(" ").length:1;
    cycle(result,step*cols);if(scope===4)clipDetails();spotPath(cmd);return;
  }
  if(cmd&&key===" "){e.preventDefault();closeModal();return;}
  if(current?.dataset.do.startsWith("stack:")){
    const id=current.dataset.do.split(":")[1];
    if(cmd&&key==="r"){e.preventDefault();closeModal();reveal(id);}
    if(key===" "&&!cmd){
      e.preventDefault();
      const page=findPdfText(data.files[id],$("[data-input=spot]",shade).value);
      quickLook(id);
      if(page>0&&viewer?.pdfId===id){viewer.pdfPage=page;paintLook();}
    }
  }
}
