"use strict";

function noteTitle(note){
  return note.body.split("\n",1)[0].trim()||note.attachments?.[0]?.name||"新建备忘录";
}
function syncLinkedTitles(w,target){
  const title=noteTitle(target);
  for(const note of data.notes){
    if(note===target||!note.rich?.includes('data-note-id="'+target.id+'"'))continue;
    const copy=document.createElement("div");
    copy.innerHTML=formattedText(note.body,note.rich);
    const links=$$("[data-note-id][data-auto]",copy).filter(link=>link.dataset.noteId===target.id&&link.textContent!==title);
    if(!links.length)continue;
    for(const link of links)link.textContent=title;
    // Use the same text conversion as the visible editor, including table cells and list markers.
    copy.className="editor rich";
    copy.style.cssText="position:fixed;left:-200vw;top:0;opacity:0;pointer-events:none;width:800px";
    document.body.append(copy);
    note.body=readableNote(copy);
    note.rich=copy.innerHTML;
    copy.remove();
    const row=$$(".note",w.el).find(item=>item.dataset.do==="note:"+note.id);
    if(row){
      $("b span",row).textContent=noteTitle(note);
      $("small",row).textContent=note.body.split("\n").slice(1).join(" ")||"无附加文本";
    }
  }
}
function tagsOfNote(note){
  const found=note.body.matchAll(/(?:^|[\s，。！？、,;；])#([\p{L}\p{N}_-]{1,64})(?![\p{L}\p{N}_-])/gu);
  return [...new Set(Array.from(found,match=>match[1].toLowerCase()))];
}
function noteTagButtons(s){
  const tags=[...new Set(data.notes.filter(n=>!n.deleted).flatMap(tagsOfNote))].sort((a,b)=>a.localeCompare(b,"zh-CN"));
  if(!tags.length&&!s.noteTags?.length)return "";
  const active=s.noteTags||[];
  const chips=[...new Set([...tags,...active])].map(tag=>
    `<button data-do="noteTag:${esc(tag)}" aria-pressed="${active.includes(tag)}">#${esc(tag)}</button>`).join("");
  return `<h4>标签</h4><div class="tag-cloud"><button data-do="allNoteTags" aria-pressed="${!!s.tagged&&!active.length}">所有标签</button>${chips}</div>`;
}
const noteTagTimers=new WeakMap();
function flushNoteTags(w){
  if(!w?.el?.isConnected)return;
  const pending=noteTagTimers.get(w);
  if(pending){clearTimeout(pending);noteTagTimers.delete(w);}
  const html=noteTagButtons(w.state);
  for(const pane of $$(".note-tags",w.el))if(pane.innerHTML!==html)pane.innerHTML=html;
}
function updateNoteTags(w,immediate=false){
  if(!w?.el)return;
  if(immediate){flushNoteTags(w);return;}
  const prev=noteTagTimers.get(w);
  if(prev)clearTimeout(prev);
  noteTagTimers.set(w,setTimeout(()=>{
    noteTagTimers.delete(w);
    flushNoteTags(w);
  },180));
}
function noteInView(n,s){
  if(s.recentlyDeleted)return !!n.deleted;
  if(n.deleted)return false;
  if(s.tagged){
    const tags=tagsOfNote(n);
    return tags.length>0&&s.noteTags.every(tag=>tags.includes(tag));
  }
  return !s.folder||s.folder==="all"||folderForNote(n)===s.folder;
}
function clearNoteFilters(s){
  Object.assign(s,{noteQuery:"",noteTags:[],tagged:false,recentlyDeleted:false,folder:"all",noteMatch:0});
}
function chooseNoteTag(w,tag){
  const pending=noteTagTimers.get(w);
  if(pending){clearTimeout(pending);noteTagTimers.delete(w);}
  const s=w.state;
  const selected=new Set(s.noteTags);
  clearNoteFilters(s);
  if(tag){
    if(selected.has(tag))selected.delete(tag);
    else selected.add(tag);
    s.noteTags=[...selected];
  }
  s.tagged=true;
  draw(w);
  $$(".note-tags [aria-pressed=true]",w.el).find(btn=>btn.offsetWidth)?.scrollIntoView({block:"nearest"});
  signal("tagNotes",s.noteTags.length,s.noteTags);
}
function filterNotes(w,query){
  const needle=query.toLowerCase().trim();
  w.state.noteQuery=query;
  let count=0;
  for(const row of $$(".note",w.el)){
    const n=data.notes.find(n=>n.id===row.dataset.do.slice(5));
    const keys=[n.body,...(n.attachments||[]).map(a=>a.name),noteFolderName(n.folder)];
    row.hidden=!keys.some(key=>key.toLowerCase().includes(needle));
    if(!row.hidden)count++;
  }
  for(const group of $$(".note-rows h4",w.el))group.hidden=!!needle;
  $(".note-list>small",w.el).textContent=count+" 条备忘录";
  $(".clear-note-search",w.el).hidden=!query;
  $(".note-no-results",w.el).hidden=!!count||!needle;
}
function showNote(w,id){
  const pending=noteTagTimers.get(w);
  if(pending){clearTimeout(pending);noteTagTimers.delete(w);}
  w.state.note=id;
  w.state.noteMatch=0;
  draw(w);restoreTyping(w);
  $(".note.current",w.el)?.scrollIntoView({block:"nearest"});
  if(w.state.noteQuery)findNoteMatch(w,0);
  signal("viewNote",w.state.note);
}
function searchNotes(w,all=false){
  if(all){
    clearNoteFilters(w.state);
    draw(w);
    const field=$("[data-input=noteFilter]",w.el);
    field.focus();field.select();
    signal("noteSearch","all");return;
  }
  const editor=$(".editor",w.el);
  if(!editor)return;
  if(!$(".note-find",w.el)){
    const selected=editor.isContentEditable?getSelection().toString():editor.value.slice(editor.selectionStart,editor.selectionEnd);
    const text=selected.trim().slice(0,150)||w.state.noteQuery||"";
    $(".stamp",w.el).insertAdjacentHTML("beforebegin",`<div class="note-find">
      <label class="searchbox">${icon("search",14)}<input aria-label="在备忘录中查找" value="${esc(text)}" maxlength="150" placeholder="查找"><small></small></label>
      ${button("noteNext:previous","上一处  ⇧⌘G","chevron-up")}${button("noteNext:next","下一处  ⌘G","chevron-down")}
      ${button("endNoteFind","结束查找","","完成","soft")}</div>`);
    const input=$(".note-find input",w.el);
    input.addEventListener("input",()=>{
      w.state.noteMatch=0;
      findNoteMatch(w,0,true);
    });
    findNoteMatch(w,0,true);
  }
  const field=$(".note-find input",w.el);
  field.focus();field.select();
  signal("noteSearch","visible");
}
function findNoteMatch(w,step,preview=false){
  const editor=$(".editor",w.el),search=$(".note-find input",w.el);
  const needle=(search?.value??w.state.noteQuery??"").toLowerCase().trim();
  if(!editor)return;
  if(!needle&&!search)return searchNotes(w);
  const body=(editor.isContentEditable?editor.textContent:editor.value).toLowerCase();
  const indexes=[];
  let i=needle?body.indexOf(needle):-1;
  while(i>=0){
    indexes.push(i);
    i=body.indexOf(needle,i+needle.length);
  }
  const current=indexes.length?((w.state.noteMatch||0)+step+indexes.length)%indexes.length:0;
  if(search){
    const label=$(".note-find small",w.el);
    label.textContent=needle?(indexes.length?(current+1)+" / "+indexes.length:"无结果"):"";
    for(const button of $$(".note-find .tool",w.el))button.disabled=!indexes.length;
  }
  if(!indexes.length||preview)return;
  w.state.noteMatch=current;
  const start=indexes[current],end=start+needle.length;
  editor.focus();
  if(editor.isContentEditable){
    richRange(editor,start,end);
    const block=noteBlock(editor);
    if(block)revealNoteCaret(block);
  }else{
    editor.setSelectionRange(start,end);
    scrollTextCaret(editor,start);
  }
  signal("noteMatch",current,w.state.note);
}
function visitNote(w,id,direction="open"){
  const target=data.notes.find(n=>n.id===id&&!n.deleted);
  if(!target){toast("目标备忘录已删除。可以在「最近删除」中恢复。");return;}
  const s=w.state;
  s.noteBack??=[];s.noteForward??=[];
  const history=direction==="back"?s.noteForward:s.noteBack;
  const editor=$(".editor",w.el);
  if(s.note&&editor)history.push({id:s.note,position:editorPosition(editor)});
  if(history.length>50)history.shift();
  if(direction==="open")s.noteForward=[];
  const entry=direction==="back"?s.noteBack.pop():direction==="forward"?s.noteForward.pop():null;
  clearNoteFilters(s);
  showNote(w,id);
  const field=$(".editor",w.el);
  if(entry?.position){
    const pos=entry.position;
    if(field.isContentEditable)applyNotePosition(field,pos);
    else{field.setSelectionRange(pos.start,pos.end);field.scrollTop=pos.scroll;}
  }
  signal("linkedNote",direction,id);
}
function quickLinkText(field){
  const raw=field.isContentEditable?getSelection().anchorNode?.data:field.value;
  if(!raw||(!raw.includes(">>")&&!raw.includes("》》")))return null;
  const prefix=field.isContentEditable?raw.slice(0,getSelection().anchorOffset):
    raw.slice(0,field.selectionStart);
  return prefix?.match(/(?:>>|》》)([^>\n》]{0,60})$/u);
}
function otherNotes(w,query=""){
  return data.notes.filter(n=>n.id!==w.state.note&&!n.deleted&&noteTitle(n).toLowerCase().includes(query.toLowerCase().trim()))
    .sort((a,b)=>b.time-a.time);
}
function suggestNoteLink(w,field){
  const match=quickLinkText(field);
  if(!match){
    if(popupType==="note-suggest")closePop();
    return;
  }
  const rows=otherNotes(w,match[1]).slice(0,8).map(n=>["quickNoteLink:"+n.id,noteTitle(n),noteFolderName(n.folder)]);
  if(!rows.length){if(popupType==="note-suggest")closePop();return;}
  const caret=caretPosition(field);
  menuAt(caret.x,caret.y+5,rows,"note-suggest");
  $("button",pop)?.classList.add("current");
  signal("noteSuggest");
}
function putNoteLink(w,id,label="",length=0,old=null){
  const target=data.notes.find(n=>n.id===id&&!n.deleted);
  if(!target)return;
  const editor=editableNote(w);
  if(!editor)return;
  rememberNote(editor);
  const link=document.createElement("span");
  link.dataset.noteId=id;
  if(!label)link.dataset.auto="1";
  link.textContent=label||noteTitle(target);
  if(old?.isConnected)old.replaceWith(link);
  else{
    const sel=getSelection();
    if(!sel.rangeCount||!editor.contains(sel.anchorNode))noteCaret(editor,true);
    const range=sel.getRangeAt(0);
    if(length&&range.startContainer.nodeType===3)range.setStart(range.startContainer,Math.max(0,range.startOffset-length));
    range.deleteContents();
    range.insertNode(link);
  }
  decorateNote(editor);
  const point=document.createRange();
  point.setStartAfter(link);point.collapse(true);
  getSelection().removeAllRanges();getSelection().addRange(point);
  commitNote(w,editor,"noteLink",id);
}
function chooseNoteLink(w,old=null,saved=null){
  const field=$(".editor",w.el);
  if(!field||field.readOnly)return;
  field.focus();
  const selected=old?(old.dataset.auto?"":old.textContent):field.isContentEditable?
    getSelection().toString():field.value.slice(field.selectionStart,field.selectionEnd);
  const label=saved?.label??selected;
  const query=saved?.query??"";
  overlay("note-link",`<form role="dialog" aria-label="添加链接" class="writing-sheet glass">
    <h3>${old?"编辑链接":"添加链接"}</h3>
    <label class="searchbox">${icon("search",16)}<input name="query" aria-label="链接到" placeholder="搜索其他备忘录" autocomplete="off" value="${esc(query)}"></label>
    <div class="link-options scroll"></div>
    <label class="link-name">名称<input name="label" maxlength="180" value="${esc(label)}" placeholder="使用备忘录标题"></label>
    <footer><button type="button" data-do="dismiss">取消</button><button class="primary">好</button></footer></form>`);
  const form=$("form",shade),results=$(".link-options",form),input=form.elements.query;
  let selectedId=old?.dataset.noteId||saved?.id;
  function paint(){
    const list=otherNotes(w,input.value);
    if(!list.some(n=>n.id===selectedId))selectedId=list[0]?.id;
    results.innerHTML=list.map(n=>`<button type="button" class="${n.id===selectedId?"current":""}" data-choice="${n.id}">
      ${icon("notebook",17)}<span>${esc(noteTitle(n))}</span><small>${esc(noteFolderName(n.folder))}</small></button>`).join("")||`<p>没有匹配的备忘录</p>`;
    $(".primary",form).disabled=!selectedId;
    $(".current",results)?.scrollIntoView({block:"nearest"});
  }
  input.addEventListener("input",paint);
  input.addEventListener("keydown",event=>{
    if(!["ArrowDown","ArrowUp"].includes(event.key)||event.isComposing)return;
    event.preventDefault();
    cycle(results,event.key==="ArrowUp"?-1:1);
    selectedId=$(".current",results)?.dataset.choice;
  });
  results.addEventListener("click",event=>{
    const btn=event.target.closest("[data-choice]");
    if(!btn)return;
    selectedId=btn.dataset.choice;
    $(".current",results)?.classList.remove("current");btn.classList.add("current");
    if(event.detail===2)form.requestSubmit();
    else input.focus();
  });
  form.addEventListener("submit",event=>{
    event.stopPropagation();event.preventDefault();
    const text=form.elements.label.value.trim();
    if(!selectedId)return;
    closeModal();putNoteLink(w,selectedId,text,0,old);
  });
  paint();input.focus();signal("noteLinkSheet");
}
function noteCommand(action,arg,w,el){
  if(w?.app!=="notes")return false;
  const s=w.state;
  const field=$(".editor",w.el);
  switch(action){
    case "noteTag":chooseNoteTag(w,arg);break;
    case "allNoteTags":chooseNoteTag(w);break;
    case "noteSearch":searchNotes(w,arg==="all");break;
    case "clearNoteSearch":filterNotes(w,"");$("[data-input=noteFilter]",w.el).value="";break;
    case "endNoteFind":
      $(".note-find",w.el)?.remove();field?.focus();break;
    case "noteNext":findNoteMatch(w,arg==="previous"?-1:1);break;
    case "noteTable":insertNoteTable(w);break;
    case "noteGrid":changeNoteTable(w,w.tableCell,arg);w.tableCell=null;break;
    case "noteLink":chooseNoteLink(w);break;
    case "quickNoteLink":putNoteLink(w,arg,"",quickLinkText(field)?.[0].length);break;
    case "editNoteLink":chooseNoteLink(w,w.clickedLink);break;
    case "unlinkNote":{
      const link=w.clickedLink;
      if(!link?.isConnected)break;
      field.focus();rememberNote(field);
      link.replaceWith(document.createTextNode(link.textContent));commitNote(w,field);
      w.clickedLink=null;break;
    }
    case "noteTravel":{
      const path=arg==="back"?s.noteBack:s.noteForward;
      if(path?.length)visitNote(w,path.at(-1).id,arg);
      break;
    }
    case "noteCheckItem":{
      if(!field?.isContentEditable)break;
      field.focus();
      const row=noteBlock(field);
      if(row?.dataset.tick)markNoteRow(w,row);
      break;
    }
    case "noteDuplicate":{
      const source=noteOrText(w);
      if(!source||source.deleted)break;
      const copy=structuredClone(source);
      copy.id=uid();copy.time=Date.now();copy.pinned=false;
      for(const entry of copy.attachments||[])entry.id=uid();
      data.notes.unshift(copy);save();drawWidgets();showNote(w,copy.id);
      signal("duplicateNote",source.id,copy.id);break;
    }
    case "sortChecks":
      updatePrefs("sortChecks",!data.prefs.sortChecks);
      break;
    default:return false;
  }
  return true;
}
function noteKeys(w,e,key,cmd){
  const field=e.target;
  if(key==="escape"&&$(".note-find",w.el))return noteCommand("endNoteFind","",w);
  if(field.matches(".note-find input")&&key==="enter"){
    findNoteMatch(w,e.shiftKey?-1:0);return true;
  }
  if(field.matches("[data-input=noteFilter]")){
    if(key==="enter"){
      const result=$(".note:not([hidden])",w.el);
      if(result)showNote(w,result.dataset.do.slice(5));
      return true;
    }
    if(key==="escape"){noteCommand("clearNoteSearch","",w);restoreTyping(w);return true;}
  }
  if(key==="enter"&&field.matches("[data-note-id]")){visitNote(w,field.dataset.noteId);return true;}
  if(cmd){
    if(key==="f"){searchNotes(w,e.altKey);return true;}
    if(key==="g"){findNoteMatch(w,e.shiftKey?-1:1);return true;}
    if(e.altKey&&["[","]"].includes(key))return noteCommand("noteTravel",key==="["?"back":"forward",w);
    if(e.altKey&&key==="t")return noteCommand("noteTable","",w);
    if(!e.altKey&&!e.shiftKey&&key==="k")return noteCommand("noteLink","",w);
    if(!e.altKey&&!e.shiftKey&&key==="d")return noteCommand("noteDuplicate","",w);
    if(e.shiftKey&&key==="l"){checklist(w);return true;}
    if(e.shiftKey&&key==="u")return noteCommand("noteCheckItem","",w);
    if(e.shiftKey&&["t","h","b"].includes(key))return formatAction("heading",{t:"title",h:"subtitle",b:"body"}[key],w);
  }
  if(!field.matches(".editor.rich"))return false;
  if(cmd&&key==="z")return undoNote(w,field,e.shiftKey);
  const block=noteBlock(field);
  if(block?.matches("td"))return noteTableKey(w,block,e,key,cmd);
  if(!block?.dataset.tick)return false;
  if((!cmd&&!e.altKey&&key==="tab")||(cmd&&!e.altKey&&["[","]"].includes(key))){
    indentNoteRow(w,block,key==="["||e.shiftKey?-1:1);return true;
  }
  if(key==="enter"&&!e.shiftKey&&!cmd){splitNoteRow(w,block);return true;}
  if(key==="backspace"&&!block.textContent&&!cmd){splitNoteRow(w,block);return true;}
  return false;
}
document.addEventListener("input",e=>{
  if(e.target.matches(".notes .editor")&&!e.isComposing)suggestNoteLink(getWin(e.target),e.target);
});
document.addEventListener("focusout",e=>{
  if(e.target?.matches?.(".notes .editor")){
    const w=getWin(e.target);
    if(w&&noteTagTimers.has(w))flushNoteTags(w);
  }
});
document.addEventListener("click",e=>{
  const target=e.target.closest(".notes .tick-control,.notes [data-note-id]");
  if(!target)return;
  e.preventDefault();
  if(target.dataset.noteId)visitNote(getWin(target),target.dataset.noteId);
  else markNoteRow(getWin(target),target.parentElement);
});
document.addEventListener("contextmenu",e=>{
  const target=e.target.closest(".notes td,.notes [data-note-id],.notes .tick-control");
  if(!target)return;
  e.preventDefault();e.stopImmediatePropagation();
  const w=getWin(target);
  if(target.matches("td"))noteTableMenu(w,target,e);
  else if(target.dataset.noteId){
    w.clickedLink=target;
    menuAt(e.clientX,e.clientY,[["editNoteLink","编辑链接…"],["unlinkNote","移除链接"]]);
  }else{
    noteCaret(target.parentElement);
    menuAt(e.clientX,e.clientY,[["noteCheckItem",target.parentElement.dataset.tick==="on"?"取消标记":"标记为完成","⇧⌘U"],
      ["sortChecks",(data.prefs.sortChecks?"✓　":"")+"自动将已勾选的项目移到底部"]]);
  }
});
