"use strict";

function phrasesEnabled(app){
  return !(data.disabledPhrases||[]).includes(app);
}
function replacementMenu(){
  return [["togglePhrases",(phrasesEnabled(active)?"✓　":"")+"自定义短语"],["managePhrases","编辑自定义短语…"]];
}
function phraseAction(action){
  if(action==="managePhrases"){
    phraseSheet();return true;
  }
  if(action==="togglePhrases"){
    const apps=new Set(data.disabledPhrases);
    if(apps.has(active))apps.delete(active);else apps.add(active);
    data.disabledPhrases=[...apps];save();
    signal("phrasesEnabled",phrasesEnabled(active),active);
    return true;
  }
  return false;
}
function phraseSheet(index=0){
  const list=data.phrases||[];
  index=clamp(index,0,Math.max(0,list.length-1));
  overlay("phrases",`<section class="writing-sheet phrase-sheet glass" role="dialog" aria-label="自定义短语">
    <h3>自定义短语</h3>
    <small>输入缩写后按空格或输入标点，自动将它换成常用的词句。</small>
    <div class="scroll phrase-list" role="listbox" tabindex="0" aria-label="已存短语">
      <header><span>输入码</span><span>短语</span></header>
      ${list.map(({code,text},i)=>`<button data-index="${i}" role="option" title="${esc(text)}"><span>${esc(code)}</span><span>${esc(text)}</span></button>`).join("")||"<p>点左下角的 ＋ 添加第一条短语</p>"}
    </div>
    <footer>
      <button class="tool" data-phrase="add" aria-label="添加短语">${icon("plus",17)}</button>
      <button class="tool" data-phrase="remove" aria-label="删除所选短语" ${list.length?"":"disabled"}>${icon("minus",17)}</button>
      <button data-phrase="edit" ${list.length?"":"disabled"}>编辑…</button>
      <span class="grow"></span><button class="primary" data-do="dismiss">完成</button>
    </footer></section>`);
  const panel=$(".phrase-sheet",shade),rows=$$("[data-index]",panel);
  function choose(i){
    index=clamp(i,0,Math.max(0,list.length-1));
    rows.forEach((row,n)=>{
      row.classList.toggle("current",index===n);
      row.setAttribute("aria-selected",String(index===n));
    });
    rows[index]?.scrollIntoView({block:"nearest"});
  }
  function remove(){
    if(!list[index])return;
    list.splice(index,1);save();phraseSheet(index);
  }
  panel.addEventListener("click",e=>{
    const option=e.target.closest("[data-index]");
    if(option){
      choose(Number(option.dataset.index));
      if(e.detail===2)editPhrase(index);
      return;
    }
    switch(e.target.closest("[data-phrase]")?.dataset.phrase){
      case "add":editPhrase(-1);break;
      case "edit":editPhrase(index);break;
      case "remove":remove();break;
    }
  });
  $(".phrase-list",panel).addEventListener("keydown",e=>{
    if(e.key==="ArrowDown"||e.key==="ArrowUp")choose(index+(e.key==="ArrowDown"?1:-1));
    else if(e.key==="Delete"||e.key==="Backspace")remove();
    else if(e.key==="Enter"&&list.length)editPhrase(index);
    else return;
    e.preventDefault();
  });
  choose(index);$(".phrase-list",panel).focus();signal("phrasePanel");
}
function editPhrase(index,values){
  const list=data.phrases??=[];
  const entry=values||list[index]||{code:"",text:""};
  overlay("edit-phrase",`<form class="writing-sheet phrase-sheet glass" role="dialog" aria-label="${index<0?"添加":"编辑"}自定义短语" data-index="${index}">
    <h3>${index<0?"添加":"编辑"}自定义短语</h3>
    <label>输入码<input name="code" value="${esc(entry.code)}" required maxlength="48" placeholder="例如 ddm" spellcheck="false" autocomplete="off"></label>
    <label>短　语<input name="text" value="${esc(entry.text)}" required maxlength="500" placeholder="例如 周六九点半在东码头见" autocomplete="off"></label>
    <p class="phrase-error" role="alert" hidden></p>
    <footer><button type="button">取消</button><button class="primary">${index<0?"添加":"存储"}</button></footer></form>`);
  const form=$(".phrase-sheet",shade);
  $("button[type=button]",form).onclick=()=>phraseSheet(index);
  form.addEventListener("submit",event=>{
    event.preventDefault();event.stopPropagation();
    const code=form.elements.code.value.trim(),text=form.elements.text.value.trim();
    let message="";
    if(!code||!text||/\s/.test(code))message="请填写两个栏位，输入码中间不能有空格。";
    else if(code===text)message="请填写和输入码不同的短语。";
    else if(list.some((item,i)=>i!==index&&item.code===code))message="已经有这个输入码了。换一个，或双击原来的短语编辑。";
    if(message){
      const error=$(".phrase-error",form);
      error.hidden=false;error.textContent=message;form.elements.code.select();return;
    }
    const dest=index<0?list.length:index;
    list[dest]={code,text};
    save();phraseSheet(dest);signal("phraseAdded",code,text);
  });
  form.elements.code.select();signal("editPhrase");
}
function precedingPhrase(field){
  if(!data.phrases?.length||field.readOnly||!field.matches(".editor,.compose textarea,.messagebox"))return;
  const w=getWin(field);
  if(!w||!phrasesEnabled(w.app))return;
  let prefix;
  if(field.isContentEditable){
    const selection=getSelection();
    if(!selection.isCollapsed||!field.contains(selection.anchorNode))return;
    const range=selection.getRangeAt(0).cloneRange();
    const block=noteBlock(field)||field;
    range.setStart(block,0);
    prefix=range.toString().slice(-49);
  }else{
    if(field.selectionStart!==field.selectionEnd)return;
    prefix=field.value.slice(Math.max(0,field.selectionStart-49),field.selectionStart);
  }
  let best;
  for(const item of data.phrases){
    if(!prefix.endsWith(item.code)||item.code.length<=(best?.code.length||0))continue;
    const before=prefix.at(-item.code.length-1);
    if(before&&/[\p{L}\p{N}_]/u.test(before)&&/^[\p{L}\p{N}_]/u.test(item.code))continue;
    best=item;
  }
  return best;
}
function expandPhrase(field,separator){
  const entry=precedingPhrase(field);
  if(!entry)return false;
  const {code,text}=entry;
  const w=getWin(field);
  if(field.isContentEditable){
    const selection=getSelection();
    const range=selection.getRangeAt(0).cloneRange();
    const block=noteBlock(field)||field;
    range.setStart(block,0);
    const start=range.toString().length-code.length;
    richRange(block,start,start+code.length);
    if(selection.toString()!==code){selection.collapseToEnd();return false;}
  }else field.setSelectionRange(field.selectionStart-code.length,field.selectionStart);
  insertAtCaret(field,text+separator);
  signal("phraseExpanded",code,w.app);
  return true;
}
document.addEventListener("beforeinput",e=>{
  if(e.defaultPrevented||!e.cancelable||e.isComposing||e.inputType!=="insertText"||!e.data)return;
  if(/^[\s.,!?，。！？、；：;:…]$/u.test(e.data)&&expandPhrase(e.target,e.data))e.preventDefault();
},true);
