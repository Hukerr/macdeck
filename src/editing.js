"use strict";

const wordsOf=new Intl.Segmenter("zh-CN",{granularity:"word"});
function editBoundary(field,offset,key,option){
  const content=field.value;
  if(key==="ArrowUp"){
    if(!option||!offset)return 0;
    const from=content[offset-1]==="\n"?offset-2:offset-1;
    return from<0?0:content.lastIndexOf("\n",from)+1;
  }
  if(key==="ArrowDown"){
    if(!option)return content.length;
    const boundary=content.indexOf("\n",offset+Number(content[offset]==="\n"));
    return boundary<0?content.length:boundary;
  }
  const left=key==="ArrowLeft"||key==="Backspace";
  if(!option){
    if(left)return offset===0?0:content.lastIndexOf("\n",offset-1)+1;
    const next=content.indexOf("\n",offset);
    return next===-1?content.length:next;
  }
  let boundary=0;
  for(const token of wordsOf.segment(content)){
    if(!token.isWordLike)continue;
    if(left){
      if(token.index>=offset)break;
      boundary=token.index;
    }else{
      const end=token.index+token.segment.length;
      if(end>offset)return end;
    }
  }
  return left?boundary:content.length;
}
function moveInsertion(e){
  const field=e.target;
  if(e.isComposing||e.keyCode===229||field.isContentEditable||field.readOnly||!field.matches?.(".editor,.compose textarea,.phone-doc textarea,.messagebox,.address,.addline"))return;
  const cmd=e.ctrlKey||e.metaKey;
  if(!cmd&&!e.altKey||cmd&&e.altKey)return;
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Backspace","Delete"].includes(e.key))return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const horizontal=e.key==="ArrowLeft"||e.key==="ArrowRight";
  if(!e.altKey&&horizontal&&field.tagName==="TEXTAREA"){
    const direction=e.key==="ArrowLeft"?"backward":"forward";
    getSelection().modify(e.shiftKey?"extend":"move",direction,"lineboundary");
    signal(e.shiftKey?"extended":"caret",e.key);
    return;
  }
  const backwards=field.selectionDirection==="backward";
  const start=field.selectionStart,end=field.selectionEnd;
  const anchor=backwards?end:start,caret=backwards?start:end;
  const next=editBoundary(field,caret,e.key,e.altKey);
  if(e.key==="Backspace"||e.key==="Delete"){
    if(start===end){
      if(!e.altKey&&field.tagName==="TEXTAREA")getSelection().modify("extend",e.key==="Backspace"?"backward":"forward","lineboundary");
      else field.setSelectionRange(Math.min(caret,next),Math.max(caret,next));
    }
    if(field.selectionStart!==field.selectionEnd){
      if(!document.execCommand("delete")){
        field.setRangeText("",field.selectionStart,field.selectionEnd,"end");
        field.dispatchEvent(new InputEvent("input",{inputType:"deleteContentBackward",bubbles:true}));
      }
      signal("deleteChunk",e.altKey?"word":"line");
    }
    return;
  }
  if(e.shiftKey){
    field.setSelectionRange(Math.min(anchor,next),Math.max(anchor,next),next<anchor?"backward":"forward");
  }else field.setSelectionRange(next,next);
  if(field.tagName==="TEXTAREA")scrollTextCaret(field,next);
  paragraphPractice(field,e);
  signal(e.shiftKey?"extended":"caret",e.key);
}
function scrollTextCaret(field,offset){
  if(field.scrollHeight<=field.clientHeight)return;
  if(!offset){field.scrollTop=0;return;}
  if(offset===field.value.length){field.scrollTop=field.scrollHeight;return;}
  const height=parseFloat(getComputedStyle(field).lineHeight)||22;
  const point=caretPosition(field,offset,true);
  if(point.y-height<field.scrollTop)field.scrollTop=point.y-height-8;
  else if(point.y>field.scrollTop+field.clientHeight-5)field.scrollTop=point.y-field.clientHeight+8;
}
window.addEventListener("keydown",moveInsertion,true);

const fieldSelector="textarea,input:not([type]),input[type=text],input[type=search],[contenteditable=true]";
function focusedField(w){
  const field=typingTarget;
  if(field?.isConnected&&field.offsetWidth&&getWin(field)===w)return field;
  return w?$(".editor,.messagebox,.address,.addline,.compose textarea,.prompt-input",w.el):null;
}
function restoreTyping(w){
  if(!w||front!==w||w.el.hidden||modalType||!board.hidden)return;
  const wanted=w.focusedField;
  if(wanted?.isConnected&&wanted.offsetWidth&&!wanted.readOnly)wanted.focus({preventScroll:true});
  else if(["notes","text","terminal","messages"].includes(w.app)){
    const el=$(".editor:not([readonly]),.prompt-input,.messagebox",w.el);
    el?.focus({preventScroll:true});
  }
}
const editorSelections=new WeakMap();
document.addEventListener("focusout",e=>{
  if(!e.target.matches(".rich"))return;
  const sel=getSelection();
  if(sel.rangeCount&&e.target.contains(sel.anchorNode)&&e.target.contains(sel.focusNode)){
    editorSelections.set(e.target,sel.getRangeAt(0).cloneRange());
  }
});
document.addEventListener("focusin",e=>{
  const saved=editorSelections.get(e.target);
  if(saved&&e.target.contains(saved.commonAncestorContainer)){
    getSelection().removeAllRanges();
    getSelection().addRange(saved);
  }
  const w=getWin(e.target);
  if(w&&e.target.matches(fieldSelector))w.focusedField=e.target;
});
document.addEventListener("pointerdown",e=>{
  if(e.target.closest("#pop.menu button,#submenu button,[data-do=formatMenu],.notes .chrome-group button,.tick-control,#bar button,#virtual-keyboard button,#virtual-keyboard kbd"))e.preventDefault();
},true);
function editContextMenu(e){
  const field=e.target.closest(".rich")||e.target;
  if(!field.matches(fieldSelector)||modalType||field.matches(".rename"))return false;
  const selected=field.isContentEditable?!getSelection().isCollapsed:field.selectionStart!==field.selectionEnd;
  typingTarget=field;
  menuAt(e.clientX,e.clientY,[
    ["undo","撤销","⌘Z",field.readOnly],["redo","重做","⇧⌘Z",field.readOnly],null,
    ["cut","剪切","⌘X",!selected||field.readOnly],["copy","拷贝","⌘C",!selected],
    ["paste","粘贴","⌘V",field.readOnly],["selectall","全选","⌘A",!(field.isContentEditable?field.innerText:field.value)],
    null,["services","服务","›"],["characterPanel","表情与符号","⌃⌘空格",field.readOnly]
  ],"text-context");
  return true;
}
