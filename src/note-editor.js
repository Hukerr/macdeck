"use strict";

// Keep an exact DOM position as well as a text offset. Multiple empty cells can share one offset.
function notePoint(editor,node,offset){
  const path=[];
  for(let part=node;part!==editor;part=part.parentNode){
    if(!part?.parentNode)return null;
    path.unshift(Array.prototype.indexOf.call(part.parentNode.childNodes,part));
  }
  return {path,offset};
}
function applyNotePosition(editor,position){
  const resolve=point=>{
    if(!point)return;
    const node=point.path.reduce((parent,i)=>parent?.childNodes[i],editor);
    if(node&&point.offset<=(node.length??node.childNodes.length))return [node,point.offset];
  };
  const start=resolve(position.first),end=resolve(position.last);
  if(start&&end)getSelection().setBaseAndExtent(...start,...end);
  else richRange(editor,position.start,position.end);
  editor.scrollTop=position.scroll||0;
}
function noteCaret(node,atEnd=false){
  const range=document.createRange();
  range.selectNodeContents(node);
  if(node.firstChild?.matches?.(".tick-control"))range.setStartAfter(node.firstChild);
  if(node.lastChild?.nodeName==="BR")range.setEndBefore(node.lastChild);
  range.collapse(!atEnd);
  const sel=getSelection();
  sel.removeAllRanges();sel.addRange(range);
  revealNoteCaret(node);
}
function revealNoteCaret(node){
  const editor=node.closest(".editor");
  if(!editor)return;
  const area=editor.getBoundingClientRect(),target=node.getBoundingClientRect();
  if(target.bottom>area.bottom-10)editor.scrollTop+=target.bottom-area.bottom+10;
  else if(target.top<area.top+10)editor.scrollTop+=target.top-area.top-10;
}
function noteBlock(editor,node=getSelection().anchorNode){
  if(!node||!editor.contains(node))return;
  if(node===editor)return editor.children[getSelection().anchorOffset]||editor.lastElementChild;
  const element=node.nodeType===1?node:node.parentElement;
  const cell=element.closest("td,li");
  if(cell)return cell;
  while(node.parentNode!==editor)node=node.parentNode;
  return node.nodeType===1?node:null;
}
function plainNoteHTML(text){
  return text.split("\n").map(line=>{
    const task=line.match(/^(\t*)[☑☐]\s?(.*)$/u);
    if(!task)return `<div>${esc(line)||"<br>"}</div>`;
    const tick=line.trimStart().startsWith("☑")?"on":"off";
    return `<div data-tick="${tick}" data-depth="${Math.min(5,task[1].length)}">${esc(task[2])||"<br>"}</div>`;
  }).join("");
}
function decorateNote(editor){
  for(const btn of $$(".tick-control",editor)){
    if(!btn.parentElement.hasAttribute("data-tick")||btn!==btn.parentElement.firstChild)btn.remove();
  }
  for(const row of $$("[data-tick]",editor)){
    const checked=row.dataset.tick==="on";
    let btn=row.firstChild;
    if(!btn?.matches?.(".tick-control")){
      btn=document.createElement("button");
      btn.type="button";btn.className="tick-control";btn.contentEditable="false";
      btn.tabIndex=-1;
      btn.setAttribute("role","checkbox");
      row.prepend(btn);
    }
    btn.setAttribute("aria-checked",String(checked));
    btn.title=checked?"取消标记　⇧⌘U":"标记为完成　⇧⌘U";
    btn.setAttribute("aria-label",(checked?"取消标记":"标记完成")+" "+row.textContent.trim());
    row.style.setProperty("--depth",String(Number(row.dataset.depth)||0));
    if(row.childNodes.length===1)row.append(document.createElement("br"));
  }
  for(const link of $$("[data-note-id]",editor)){
    const target=data.notes.find(n=>n.id===link.dataset.noteId&&!n.deleted);
    link.contentEditable="false";
    link.setAttribute("role","link");
    link.tabIndex=0;
    link.classList.toggle("unavailable",!target);
    link.title=target?"前往 "+noteTitle(target):"在「最近删除」中恢复目标备忘录";
    if(target&&link.dataset.auto&&link.textContent!==noteTitle(target))link.textContent=noteTitle(target);
  }
}
function readableNote(editor){
  if(!$("[data-tick],table",editor))return editor.innerText;
  return Array.from(editor.childNodes,node=>{
    if(node.nodeType===3)return node.data;
    if(node.matches("table"))return Array.from(node.rows,row=>Array.from(row.cells,cell=>cell.innerText.trimEnd()).join("\t")).join("\n");
    const prefix=node.dataset.tick?"\t".repeat(Number(node.dataset.depth)||0)+(node.dataset.tick==="on"?"☑ ":"☐ "):"";
    return prefix+(node.innerText==="\n"?"":node.innerText);
  }).join("\n");
}
function editableNote(w){
  const field=$(".editor",w.el);
  if(!field||field.readOnly)return;
  if(field.isContentEditable){
    field.focus({preventScroll:true});
    return field;
  }
  const {selectionStart:start,selectionEnd:end,value,scrollTop}=field;
  const editor=richEditor(w,field,plainNoteHTML(value));
  editor.focus({preventScroll:true});
  function point(offset){
    const lines=value.slice(0,offset).split("\n"),row=editor.children[lines.length-1];
    const text=row?.lastChild;
    if(text?.nodeType===3)return [text,Math.min(text.length,lines.at(-1).length)];
    return row?[row,row.dataset.tick?1:0]:[editor,0];
  }
  getSelection().setBaseAndExtent(...point(start),...point(end));
  editor.scrollTop=scrollTop;
  return editor;
}

// Browser undo covers typing, but editing the structure of a checklist or table also changes the DOM.
const noteHistory=new WeakMap();
function noteSnapshot(editor){
  return {html:cleanRichContent(editor),position:editorPosition(editor)};
}
function rememberNote(editor,kind="structure"){
  const history=noteHistory.get(editor);
  if(!history||history.restoring)return;
  const before=noteSnapshot(editor);
  const previous=history.undo.at(-1);
  if(kind==="insertText"&&history.kind===kind&&previous&&performance.now()-history.time<800&&
     history.end===before.position?.start&&before.position?.start===before.position?.end){
    history.time=performance.now();return;
  }
  history.kind=kind;history.time=performance.now();
  if(before.html!==previous?.html)history.undo.push(before);
  let bytes=0;
  for(let i=history.undo.length-1;i>=0;i--){
    bytes+=history.undo[i].html.length;
    if((bytes>2000000&&i<history.undo.length-1)||history.undo.length-i>70){history.undo.splice(0,i+1);break;}
  }
  history.redo.length=0;
}
function prepareNoteEditor(editor){
  // Older rich notes stored inline nodes and literal newlines directly in the editor.
  if(!editor.querySelector(":scope > :is(div,h2,h3,p,table,ol,ul)")){
    const lines=[];
    let line=document.createElement("div");
    for(const child of Array.from(editor.childNodes)){
      if(child.nodeType!==3){line.append(child);continue;}
      child.data.split("\n").forEach((text,i)=>{
        if(i){lines.push(line);line=document.createElement("div");}
        if(text)line.append(text);
      });
    }
    lines.push(line);
    for(const row of lines)if(!row.firstChild)row.append(document.createElement("br"));
    editor.replaceChildren(...lines);
  }
  decorateNote(editor);
  prepareRichHistory(editor,true);
}
function prepareRichHistory(editor,isNote=false){
  const history={undo:[],redo:[]};
  noteHistory.set(editor,history);
  editor.addEventListener("beforeinput",event=>{
    if(event.isComposing||event.defaultPrevented)return;
    rememberNote(editor,event.inputType);
    const selection=getSelection();
    if(isNote&&!selection.isCollapsed&&editor.children.length>1&&selection.rangeCount&&
       selection.getRangeAt(0).toString()===editor.textContent&&
       selection.getRangeAt(0).intersectsNode(editor.firstChild)&&selection.getRangeAt(0).intersectsNode(editor.lastChild)){
      // Chromium can leave the last non-editable check control behind on a full replacement.
      history.wholeEdit=event.inputType.startsWith("insert")||event.inputType.startsWith("delete");
    }
  });
  editor.addEventListener("compositionstart",()=>rememberNote(editor,"composition"));
  editor.addEventListener("input",event=>{
    if(event.isComposing)return;
    if(history.wholeEdit){
      const last=editor.lastElementChild;
      if(last?.dataset.tick&&!last.textContent&&editor.children.length>1&&!last.contains(getSelection().anchorNode))last.remove();
      delete history.wholeEdit;
    }
    if(isNote)decorateNote(editor);
    history.end=editorPosition(editor)?.end;
  });
}
function undoNote(w,editor,redo=false){
  const history=noteHistory.get(editor);
  if(!history||editor.readOnly)return false;
  const source=redo?history.redo:history.undo;
  const destination=redo?history.undo:history.redo;
  const now=noteSnapshot(editor);
  while(source.at(-1)?.html===now.html)source.pop();
  const entry=source.pop();
  if(!entry)return true;
  destination.push(now);
  history.kind="";history.restoring=true;
  editor.innerHTML=formattedText("",entry.html);
  if(w.app==="notes")decorateNote(editor);
  editor.focus();
  if(entry.position)applyNotePosition(editor,entry.position);
  storeRich(w,editor);
  history.restoring=false;
  signal(w.app==="notes"?"noteUndo":"textUndo",redo?"redo":"undo",w.state.note);
  return true;
}
function commitNote(w,editor,event,value){
  decorateNote(editor);
  storeRich(w,editor);
  if(event)signal(event,value,w.state.note);
}
function noteSelectionRows(editor){
  const selection=getSelection();
  const first=noteBlock(editor);
  if(selection.isCollapsed||!first)return first?[first]:[];
  const range=selection.getRangeAt(0);
  const rows=Array.from(editor.children).filter(node=>range.intersectsNode(node));
  if(rows.length>1&&range.endOffset===0&&rows.at(-1).contains(range.endContainer))rows.pop();
  return rows;
}
function checklist(w){
  const editor=editableNote(w);
  if(!editor)return;
  const rows=noteSelectionRows(editor);
  if(!rows.length||rows.some(row=>row.matches("table,td,ul,ol,li"))){
    toast("请在表格或列表外的段落插入核对清单。");return;
  }
  rememberNote(editor);
  const clear=rows.every(row=>row.dataset.tick);
  for(let row of rows){
    if(clear){
      delete row.dataset.tick;delete row.dataset.depth;row.style.removeProperty("--depth");
    }else{
      if(!row.matches("div")){
        const line=document.createElement("div");
        line.append(...row.childNodes);row.replaceWith(line);row=line;
      }
      row.dataset.tick??="off";
      row.dataset.depth??="0";
    }
  }
  decorateNote(editor);
  const last=rows.at(-1);
  if(last.isConnected&&rows.length===1)noteCaret(last,true);
  commitNote(w,editor,"noteList",clear?"off":"on");
}
function markNoteRow(w,row){
  const editor=row.closest(".editor");
  editor.focus({preventScroll:true});
  rememberNote(editor);
  const checked=row.dataset.tick!=="on";
  row.dataset.tick=checked?"on":"off";
  if(data.prefs.sortChecks){
    const depth=Number(row.dataset.depth)||0;
    const parts=[row];
    let next=row.nextElementSibling;
    while(next?.dataset.tick&&Number(next.dataset.depth)>depth){parts.push(next);next=next.nextElementSibling;}
    let before=row;
    if(checked){
      while(next?.dataset.tick&&Number(next.dataset.depth)>=depth)next=next.nextElementSibling;
      before=next;
    }else{
      while(before.previousElementSibling?.dataset.tick&&Number(before.previousElementSibling.dataset.depth)>=depth)before=before.previousElementSibling;
    }
    if(before!==row)for(const part of parts)row.parentElement.insertBefore(part,before);
  }
  noteCaret(row,true);
  commitNote(w,editor,"noteTick",row.dataset.tick);
}
function indentNoteRow(w,row,delta){
  const editor=row.closest(".editor");
  const max=Math.min(5,Number(row.previousElementSibling?.dataset.depth??-1)+1);
  const depth=clamp((Number(row.dataset.depth)||0)+delta,0,max);
  if(depth===Number(row.dataset.depth))return;
  rememberNote(editor);
  row.dataset.depth=depth;
  commitNote(w,editor,"noteIndent",depth);
}
function splitNoteRow(w,row){
  const editor=row.closest(".editor");
  const range=getSelection().getRangeAt(0);
  if(!row.contains(range.endContainer)||!row.contains(range.startContainer))return;
  rememberNote(editor);
  range.deleteContents();
  if(!row.textContent.trim()){
    if(Number(row.dataset.depth)>0){
      row.dataset.depth--;
      commitNote(w,editor,"noteIndent",Number(row.dataset.depth));return;
    }
    delete row.dataset.tick;delete row.dataset.depth;
    row.replaceChildren(document.createElement("br"));
    noteCaret(row);
    commitNote(w,editor,"noteList","end");return;
  }
  const next=document.createElement("div");
  next.dataset.tick="off";next.dataset.depth=row.dataset.depth||"0";
  range.setEnd(row,row.childNodes.length);
  next.append(range.extractContents());
  row.after(next);
  decorateNote(editor);
  noteCaret(next);
  commitNote(w,editor,"noteList","next");
}
function newNoteLine(){
  const line=document.createElement("div");
  line.append(document.createElement("br"));
  return line;
}
function insertNoteTable(w){
  const editor=editableNote(w);
  if(!editor)return;
  const row=noteBlock(editor);
  if(row?.closest("table"))return noteTableMenu(w,row);
  rememberNote(editor);
  const table=document.createElement("table");
  for(let n=0;n<2;n++){
    const tr=table.insertRow();
    for(let c=0;c<2;c++)tr.insertCell().append(document.createElement("br"));
  }
  if(row?.closest("ul,ol"))row.closest("ul,ol").after(table);
  else if(!row)editor.append(table);
  else if(!row.textContent&&!row.dataset.tick)row.replaceWith(table);
  else row.after(table);
  if(!table.nextElementSibling)table.after(newNoteLine());
  noteCaret(table.rows[0].cells[0]);
  commitNote(w,editor,"noteTable","insert");
}
function noteTableMenu(w,anchor,event){
  const cell=anchor.closest("td")||noteBlock($(".editor",w.el));
  if(!cell?.matches("td"))return;
  w.tableCell=cell;
  const box=cell.getBoundingClientRect();
  menuAt(event?.clientX??box.left,event?.clientY??box.bottom,[
    ["noteGrid:above","在上方添加行","⌥⌘↑"],["noteGrid:below","在下方添加行","⌥⌘↓"],
    ["noteGrid:left","在左侧添加列","⌥⌘←"],["noteGrid:right","在右侧添加列","⌥⌘→"],null,
    ["noteGrid:removeRow","删除行"],["noteGrid:removeColumn","删除列"],null,
    ["noteGrid:convert","转换为文本"],["noteGrid:remove","删除表格"]
  ]);
}
function changeNoteTable(w,cell,action){
  if(!cell?.isConnected)return;
  const table=cell.closest("table"),editor=cell.closest(".editor");
  const r=cell.parentElement.rowIndex,c=cell.cellIndex;
  const width=table.rows[0].cells.length;
  editor.focus();
  rememberNote(editor);
  let destination;
  if(action==="remove"||action==="removeRow"&&table.rows.length===1||action==="removeColumn"&&width===1){
    destination=table.nextElementSibling||newNoteLine();
    if(!destination.isConnected)table.after(destination);
    table.remove();
  }else if(action==="convert"){
    const lines=Array.from(table.rows,row=>{
      const line=document.createElement("div");
      line.textContent=Array.from(row.cells,td=>td.innerText.trimEnd()).join("\t");
      return line;
    });
    table.replaceWith(...lines);destination=lines[0];
  }else if(["above","below"].includes(action)){
    const row=table.insertRow(r+Number(action==="below"));
    for(let i=0;i<width;i++)row.insertCell().append(document.createElement("br"));
    destination=row.cells[c];
  }else if(["left","right"].includes(action)){
    const column=c+Number(action==="right");
    for(const row of table.rows)row.insertCell(column).append(document.createElement("br"));
    destination=table.rows[r].cells[column];
  }else{
    if(action==="removeRow")table.deleteRow(r);
    else for(const row of table.rows)row.deleteCell(c);
    const row=table.rows[Math.min(r,table.rows.length-1)];
    destination=row.cells[Math.min(c,row.cells.length-1)];
  }
  noteCaret(destination);
  commitNote(w,editor,"noteTable",action);
}
function noteTableKey(w,cell,e,key,cmd){
  const row=cell.parentElement,table=cell.closest("table");
  if(cmd&&e.altKey&&key.startsWith("arrow")){
    changeNoteTable(w,cell,{arrowleft:"left",arrowright:"right",arrowup:"above",arrowdown:"below"}[key]);
    return true;
  }
  if(cmd&&key==="a"){
    const sel=getSelection(),range=document.createRange();
    range.selectNodeContents(cell);
    if(!sel.isCollapsed&&sel.toString()===cell.textContent)range.selectNodeContents(table);
    sel.removeAllRanges();sel.addRange(range);return true;
  }
  if(!["tab","enter"].includes(key)||cmd)return false;
  if(e.altKey){
    if(key==="tab")insertAtCaret(cell.closest(".editor"),"\t");
    else document.execCommand("insertParagraph");
    return true;
  }
  const step=e.shiftKey?-1:1;
  const next=key==="tab"?row.cells[cell.cellIndex+step]:null;
  const column=key==="enter"?cell.cellIndex:e.shiftKey?row.cells.length-1:0;
  const target=next||table.rows[row.rowIndex+step]?.cells[column];
  if(target){
    noteCaret(target,true);
    signal("noteCell",target.parentElement.rowIndex+"-"+target.cellIndex,w.state.note);
  }else if(e.shiftKey){
    if(!table.previousElementSibling)table.before(newNoteLine());
    noteCaret(table.previousElementSibling,true);
  }else{
    changeNoteTable(w,cell,"below");
    if(key==="tab")noteCaret(table.rows[row.rowIndex+1].cells[0]);
  }
  return true;
}
