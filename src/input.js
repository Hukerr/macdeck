"use strict";

const sourceNames={system:"跟随 Windows 输入法",abc:"ABC",pinyin:"简体拼音"};
const sources=Object.keys(sourceNames);
let pinyinEdit=null;
const candidates=document.createElement("aside");
candidates.id="candidates";
candidates.className="glass";
candidates.setAttribute("aria-live","polite");
candidates.hidden=true;
document.body.append(candidates);
const pinyinDictionary=new Map();
const dictionaryReady=fetch("assets/mandarin.txt").then(response=>{
  if(!response.ok)throw new Error("missing word table");
  return response.text();
}).then(text=>{
  for(const line of text.split("\n")){
    const [key,characters,...words]=line.trimEnd().split(" ");
    if(key)pinyinDictionary.set(key,[...words,...(characters||"")]);
  }
  if(pinyinEdit)refreshCandidates();
}).catch(()=>{
  if(data.prefs.inputSource==="pinyin")chooseSource("system");
  toast("离线拼音词表读取失败，请使用系统输入法。");
});
function sourceButton(){
  const source=data.prefs.inputSource;
  const glyph={system:"中",abc:"A",pinyin:"拼"}[source];
  return button("keyboard","输入法菜单 · "+sourceNames[source],"",`<span class="input-source">${glyph}</span>`,"source-control");
}
function inputMenu(el){
  const items=sources.map(id=>["inputSource:"+id,(data.prefs.inputSource===id?"✓　":"　　")+sourceNames[id]]);
  items.push(null,["characterPanel","显示表情与符号","⌃⌘空格"],["keyboardViewer",keyboardPanel.hidden?"显示虚拟键盘":"隐藏虚拟键盘"],null,
    ["learn:keys","键盘对照与快捷键"],["learn:gestures","触控板手势"],["keySettings","键盘设置…"]);
  menuFor(el,items,"input-menu",true);
}
function inputPreferences(){
  const controls=sources.map(id=>button("inputSource:"+id,sourceNames[id],"",id==="system"?"系统":sourceNames[id],data.prefs.inputSource===id?"selected":"")).join("");
  return `<div class="setting-line">输入法<nav class="segments">${controls}</nav></div>
    <p>用 Ctrl + Shift + 空格切换。简体拼音练习使用英文字母输入，数字选字，空格确认。Windows 中文输入法弹出时，先把它切换到英文。</p>`+
    switcher("verticalCandidates","垂直显示候选词")+switcher("zhPunctuation","使用中文标点")+`<div class="setting-line">自定义短语${button("managePhrases","自定义短语…","","自定义短语…","soft")}</div>`;
}
function chooseSource(source){
  if(!sources.includes(source))return;
  cancelPinyin();
  data.prefs.inputSource=source;save();drawBar();
  if(front?.app==="settings"&&front.state.page==="keyboard")draw(front);
  if(typingTarget?.isConnected&&getWin(typingTarget)===front&&typingTarget.offsetWidth)typingTarget.focus();
  signal("inputSource",source);
}
function cycleSource(){
  const index=sources.indexOf(data.prefs.inputSource);
  const next=sources[(index+1)%sources.length];
  chooseSource(next);
  toast(sourceNames[next]);
}
function cancelPinyin(){
  pinyinEdit=null;
  candidates.hidden=true;
  candidates.innerHTML="";
}
function optionsFor(raw){
  const key=raw.replaceAll("'","");
  const choices=[],seen=new Set();
  const insert=(word,length)=>{
    if(!word||seen.has(word)||choices.length>=90)return;
    seen.add(word);choices.push({word,length});
  };
  // Prefer the longest complete phrase, then offer prefixes so an unfamiliar word can be entered in parts.
  for(const entry of data.phrases||[])if(entry.code===key&&phrasesEnabled(active))insert(entry.text,key.length);
  const cached=data.frequentInput?.[key];
  if(cached)insert(cached,key.length);
  for(let i=Math.min(key.length,29);i>0;i--){
    const text=key.slice(0,i);
    const words=pinyinDictionary.get(text);
    if(!words)continue;
    for(const word of words)insert(word,i);
  }
  if(!choices.length&&key.length<=6){
    for(const [syllable,words] of pinyinDictionary){
      if(syllable.startsWith(key)&&words[0]?.length===1)insert(words[0],key.length);
      if(choices.length>=24)break;
    }
  }
  return choices;
}
function caretPosition(field,offset=field.selectionStart,unbounded=false){
  if(field.isContentEditable&&getSelection().rangeCount){
    const caret=getSelection().getRangeAt(0).getBoundingClientRect();
    if(caret.height)return {x:caret.x,y:caret.bottom};
    const rect=field.getBoundingClientRect();
    return {x:rect.x+20,y:rect.y+40};
  }
  const box=field.getBoundingClientRect();
  const styles=getComputedStyle(field);
  const mirror=document.createElement("div");
  const properties=["font","fontSize","fontFamily","fontWeight","lineHeight","letterSpacing","padding","wordBreak","whiteSpace","textIndent","boxSizing","overflowWrap","textAlign"];
  for(const key of properties)mirror.style[key]=styles[key];
  Object.assign(mirror.style,{position:"fixed",left:box.left+"px",top:box.top+"px",width:field.clientWidth+"px",visibility:"hidden",pointerEvents:"none"});
  if(field.tagName==="INPUT")mirror.style.whiteSpace="pre";
  mirror.textContent=field.value.slice(0,offset);
  const cursor=document.createElement("span");cursor.textContent="\u200b";mirror.append(cursor);document.body.append(mirror);
  const r=cursor.getBoundingClientRect();
  mirror.remove();
  if(unbounded)return {x:r.x-box.x,y:r.bottom-box.y};
  return {x:clamp(r.x-field.scrollLeft,box.left,box.right),y:clamp(r.bottom-field.scrollTop,box.top+12,box.bottom)};
}
function refreshCandidates(reset=true){
  const edit=pinyinEdit;
  if(!edit)return;
  if(!edit.field.isConnected||!edit.raw)return cancelPinyin();
  if(reset){
    edit.items=optionsFor(edit.raw);
    edit.index=0;
  }
  const page=Math.floor(edit.index/7),items=edit.items.slice(page*7,page*7+7);
  const rows=items.map(({word},i)=>`<button data-index="${page*7+i}" class="${edit.index===page*7+i?"picked":""}"><small>${i+1}</small>${esc(word)}</button>`).join("");
  candidates.classList.toggle("vertical",data.prefs.verticalCandidates);
  candidates.hidden=false;
  candidates.innerHTML=`<header><span>${esc(edit.raw)}</span>
    <button data-index="prev" aria-label="上一页" ${!page?"disabled":""}>${icon("chevron-left",14)}</button>
    <button data-index="next" aria-label="下一页" ${edit.items.length<=(page+1)*7?"disabled":""}>${icon("chevron-right",14)}</button></header>
    <div>${rows||"<small>按回车输入字母</small>"}</div>`;
  const caret=caretPosition(edit.field);
  const top=caret.y+candidates.offsetHeight+10>innerHeight?caret.y-candidates.offsetHeight-28:caret.y+7;
  candidates.style.left=clamp(caret.x,6,innerWidth-candidates.offsetWidth-6)+"px";
  candidates.style.top=clamp(top,5,innerHeight-candidates.offsetHeight-4)+"px";
}
function insertAtCaret(field,text){
  if(!field.isConnected||!text)return;
  field.focus();
  if(field.matches(".editor.rich"))rememberNote(field,"insertReplacementText");
  if(document.execCommand("insertText",false,text))return;
  if(field.isContentEditable)return;
  field.setRangeText(text,field.selectionStart,field.selectionEnd,"end");
  field.dispatchEvent(new InputEvent("input",{inputType:"insertText",data:text,bubbles:true}));
}
function acceptCandidate(index,literal=false){
  if(!pinyinEdit)return;
  const {items,raw,field}=pinyinEdit,choice=items[index];
  if(!choice&&!literal)return;
  const key=raw.replaceAll("'","");
  const text=literal?raw:choice.word;
  const rest=literal?"":key.slice(choice.length);
  if(!literal&&choice.length===key.length&&index>0){
    const previous=Object.entries(data.frequentInput||{}).filter(([k])=>k!==key).slice(-99);
    data.frequentInput=Object.fromEntries([...previous,[key,choice.word]]);
    save();
  }
  cancelPinyin();
  insertAtCaret(field,text);
  if(rest&&field.isConnected){
    pinyinEdit={raw:rest,field};refreshCandidates();
  }
  signal("commitPinyin",text);
}
function moveCandidate(delta){
  if(!pinyinEdit?.items.length)return;
  const edit=pinyinEdit;
  edit.index=clamp(edit.index+delta,0,edit.items.length-1);
  refreshCandidates(false);
}
candidates.addEventListener("pointerdown",e=>{
  const btn=e.target.closest("[data-index]");
  e.preventDefault();e.stopPropagation();
  if(!btn||btn.disabled)return;
  const index=btn.dataset.index;
  if(index==="next"||index==="prev")moveCandidate(index==="next"?7:-7);
  else acceptCandidate(Number(index));
});
document.addEventListener("focusout",e=>{
  if(e.target===pinyinEdit?.field)cancelPinyin();
});
document.addEventListener("compositionstart",cancelPinyin);
document.addEventListener("compositionend",e=>{
  if(e.target.matches(".editor"))e.target.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertCompositionText",data:e.data}));
});
const punctuate={",":"，",".":"。","!":"！","?":"？",":":"：",";":"；","(":"（",")":"）","[":"【","]":"】","\\":"、","<":"《",">":"》"};
function inputKey(e){
  if(e.isComposing||e.keyCode===229||["key-training","sleep","poweredOff","starting","locked"].includes(modalType))return;
  if(e.ctrlKey&&e.shiftKey&&!e.altKey&&e.code==="Space"){
    e.preventDefault();e.stopImmediatePropagation();cycleSource();return;
  }
  const field=e.target;
  if(!field.matches?.("textarea,input:not([type]),input[type=text],input[type=search],[contenteditable=true]")||field.readOnly||field.disabled)return;
  if(field.matches(".phrase-sheet input[name=code]"))return;
  if(data.prefs.inputSource!=="pinyin"||e.ctrlKey||e.altKey||e.metaKey)return;
  const key=e.key;
  const eat=()=>{e.preventDefault();e.stopImmediatePropagation();};
  if(!e.shiftKey&&(/^[a-z]$/i.test(key)||(key==="'"&&pinyinEdit))){
    eat();
    if(!pinyinEdit)pinyinEdit={field,raw:""};
    if(pinyinEdit.raw.length<46)pinyinEdit.raw+=key.toLowerCase();
    refreshCandidates();
    return;
  }
  if(pinyinEdit){
    const state=pinyinEdit;
    if(key==="Backspace"){eat();state.raw=state.raw.slice(0,-1);refreshCandidates();return;}
    if(key==="Escape"){eat();cancelPinyin();return;}
    if(key==="Enter"){eat();acceptCandidate(0,true);return;}
    if(key===" "){eat();acceptCandidate(state.index,!state.items.length);return;}
    if(/^[1-7]$/.test(key)){eat();acceptCandidate(Math.floor(state.index/7)*7+Number(key)-1);return;}
    const delta={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,PageUp:-7,PageDown:7,"-":-7,"=":7}[key];
    if(delta){eat();moveCandidate(delta);return;}
  }
  if(Object.hasOwn(punctuate,key)&&data.prefs.zhPunctuation&&!field.matches(".prompt-input,.address,.rename,.doc-name")){
    eat();
    if(pinyinEdit)acceptCandidate(pinyinEdit.index,!pinyinEdit.items.length);
    if(!expandPhrase(field,punctuate[key]))insertAtCaret(field,punctuate[key]);
  }
}
window.addEventListener("keydown",inputKey,true);
window.addEventListener("resize",cancelPinyin);
