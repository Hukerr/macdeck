"use strict";

let tabDrag=null,typingTarget=null;
const keyboardPanel=document.createElement("aside");
keyboardPanel.id="virtual-keyboard";
keyboardPanel.hidden=true;
document.body.append(keyboardPanel);
function clearInteractions(){
  tabDrag=null;typingTarget=null;keyboardPanel.hidden=true;
}
function canPinHere(target){
  if(!dragged.length||target.closest("[data-do=bin],[data-do=downloads],[data-do^='dockFile:']"))return false;
  if(canOpenDrop(target,dragged))return false;
  return dragged.every(id=>id!=="clockDisk"&&virtualItem(id)&&!trashed(id));
}
function pinDragged(){
  data.shortcuts??=[];
  for(const id of dragged){
    const file=virtualItem(id);
    if(file.kind==="app"){
      if(!data.dock.includes(file.app))data.dock.push(file.app);
    }else if(!data.shortcuts.includes(id)&&id!=="downloads")data.shortcuts.push(id);
  }
  const id=dragged[0];
  dragged=[];clearDrop();drawDock();save();signal("pinFile",id);
}
dock.addEventListener("dragleave",e=>{
  if(!dock.contains(e.relatedTarget))dock.classList.remove("pin-target");
});
document.addEventListener("dragend",()=>dock.classList.remove("pin-target"));
function dockShortcut(id){
  const file=virtualItem(id);
  if(!file)return;
  if(file.kind!=="folder")openItem(id,null);
  else showStack(id);
}
function tabGroup(w){
  if(!w||w.state.webApp)return;
  const s=w.state;
  if(w.app==="finder")return {list:s.tabs,selected:"tab"};
  if(w.app==="safari")return {list:s.browser,selected:"slot"};
  if(w.app==="terminal")return {list:s.sessions,selected:"current"};
}
function cycleTab(direction){
  const group=tabGroup(front),index=front.state[group.selected];
  const next=(index+direction+group.list.length)%group.list.length;
  if(front.app==="finder")route("ftab:"+next);
  else setTab(front,next);
}
function setTab(w,index){
  const group=tabGroup(w);
  w.state[group.selected]=index;
  if(w.app==="finder")restorePosition(w);
  else draw(w);
}
function closeOtherTabs(w,index){
  const group=tabGroup(w);
  if(!group)return;
  if(w.app==="finder")storePosition(w);
  const keep=group.list[index];
  if(w.app==="safari"){
    w.state.closed.push(...group.list.filter(tab=>tab!==keep&&!tab.pinned));
    const pinned=group.list.filter(tab=>tab.pinned&&tab!==keep);
    group.list.splice(0,group.list.length,...pinned,keep);
    setTab(w,pinned.length);
    return;
  }
  group.list.splice(0,group.list.length,keep);
  setTab(w,0);
}
function moveTab(source,index,destination,at){
  const sourceGroup=tabGroup(source);
  const destGroup=tabGroup(destination);
  if(!sourceGroup||!destGroup||destination.app!==source.app)return;
  if(!!source.state.privateWindow!==!!destination.state.privateWindow)return;
  if(source.app==="finder"){
    storePosition(source);
    if(source!==destination&&destGroup.list.length)storePosition(destination);
  }
  const [tab]=sourceGroup.list.splice(index,1);
  const next=clamp(at,0,destGroup.list.length);
  destGroup.list.splice(next,0,tab);
  if(source!==destination){
    if(!sourceGroup.list.length)closeWin(source);
    else{
      const old=source.state[sourceGroup.selected];
      setTab(source,Math.min(old-(index<old?1:0),sourceGroup.list.length-1));
    }
  }
  focusWin(destination);setTab(destination,next);
  signal("tabMove");
}
function tearTab(w,index,position){
  const group=tabGroup(w);
  if(!group||group.list.length<2)return;
  const newWin=launch(w.app,{another:true,privateWindow:w.state.privateWindow});
  tabGroup(newWin).list.length=0;
  moveTab(w,index??w.state[group.selected],newWin,0);
  if(position){
    newWin.rect.x=position.x-newWin.rect.width/2;
    newWin.rect.y=position.y-20;
    newWin.positioned=true;fit(newWin);
  }
  signal("tabTear",w.app);
}
function mergeTabs(w){
  const group=tabGroup(w);
  for(const other of [...wins.values()]){
    if(other===w||other.app!==w.app||other.state.webApp||!!other.state.privateWindow!==!!w.state.privateWindow)continue;
    if(other.app==="finder")storePosition(other);
    group.list.push(...tabGroup(other).list);
    if(other.app==="safari")w.state.closed.push(...other.state.closed);
    closeWin(other);
  }
  draw(w);focusWin(w);signal("merge",w.app);
}
document.addEventListener("dragstart",e=>{
  const tab=e.target.closest(".tabs [data-tab]");
  if(!tab)return;
  tabDrag={w:getWin(tab),index:Number(tab.dataset.tab)};
  e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",tab.innerText);
});
document.addEventListener("dragover",e=>{
  if(!tabDrag)return;
  e.preventDefault();
  const over=e.target.closest(".tabs [data-tab]");
  for(const tab of $$(".tabs .insert"))tab.classList.remove("insert");
  if(over&&getWin(over)?.app===tabDrag.w.app)over.classList.add("insert");
});
document.addEventListener("drop",e=>{
  if(!tabDrag)return;
  const {w,index}=tabDrag;
  tabDrag=null;
  const target=getWin(e.target),tab=e.target.closest("[data-tab]");
  if(target?.app===w.app&&tab)moveTab(w,index,target,Number(tab.dataset.tab));
  else if(target&&target!==w&&target.app===w.app)moveTab(w,index,target,tabGroup(target).list.length);
  else if(desktop.contains(e.target))tearTab(w,index,{x:e.clientX,y:e.clientY});
});
document.addEventListener("dragend",()=>{
  tabDrag=null;
  for(const el of $$(".tabs .insert"))el.classList.remove("insert");
});
document.addEventListener("focusin",e=>{
  if(e.target.matches(".win textarea,.win input:not([type]),.win input[type=text],.win [contenteditable=true]"))typingTarget=e.target;
});
const symbolGroups=[
  ["表情","😀 😃 😄 😆 😍 🥰 😎 🥳 😅 😂 🤣 😊 😇 🙃 😬 🧐 🤔 😴 🥺 😭 😮 🫡 😤 💡"],
  ["手势","👍 👎 👋 🙌 👐 🤲 🤝 🙏 👏 ✌️ 🤞 👌 ✍️ 💪 👆 👇 👉 👈"],
  ["旅行","✈️ 🚆 🚙 🚲 🏕️ 🛶 🚢 🌲 🌄 🏔️ 🏖️ 🌈 🌞 ☁️ ⛈️ 🌊 🧭 📸"],
  ["符号","⌘ ⌥ ⌃ ⇧ ⎋ ⇥ ⌫ ⌦ ⏎ ← ↑ → ↓ ✓ ✗ ☐ ☑ ○ ● ★ ☆ ℃ © ® ™ ▲ ▼ × ÷ ∞ ± ≈ ≠ ≤ ≥"],
  ["收藏","❤️ 💙 💚 🧡 💛 💜 🩷 💯 💫 ✨ 🎉 🎁 ⭐ 🔥 🌟 🌻 🌸 ☕"]
];
function insertCharacters(text){
  const field=typingTarget;
  if(!field?.isConnected||field.readOnly||!field.offsetWidth||getWin(field)!==front){
    recordClip({text});toast("已加入练习剪贴板。可以从聚焦的剪贴板取用。");return;
  }
  field.focus();
  const ok=document.execCommand("insertText",false,text);
  if(!ok&&!field.isContentEditable){
    field.setRangeText(text,field.selectionStart,field.selectionEnd,"end");
    field.dispatchEvent(new Event("input",{bubbles:true}));
  }
  signal("character");
}
function characters(){
  const groups=symbolGroups.map(([name,values])=>`<section><h4>${name}</h4><div>${values.split(" ").map(c=>button("character:"+c,name+" "+c,"",c,"char")).join("")}</div></section>`).join("");
  const bounds=typingTarget?.getBoundingClientRect();
  const x=bounds?.left||innerWidth/2-151;
  menuAt(x,Math.min(innerHeight-376,(bounds?.top||95)+40),
    `<label class="searchbox">${icon("search",15)}<input aria-label="搜索表情与符号" placeholder="搜索表情与符号"></label><div class="char-list">${groups}</div>`,"characters");
  const filter=$("input",pop);
  filter.oninput=()=>{
    const query=filter.value.trim();
    for(const [i,section] of $$("section",pop).entries()){
      const extra=["笑脸 开心 难过 心情","点赞 赞 拍手 感谢","火车 山 露营 飞机 照片","键盘 command control 回车 快捷键 对勾","爱心 心 礼物 庆祝 星星"][i];
      section.hidden=!(section.innerText+extra).toLowerCase().includes(query.toLowerCase());
    }
  };
  filter.focus();
}
function showKeyViewer(){
  keyboardPanel.hidden=!keyboardPanel.hidden;
  if(keyboardPanel.hidden)return;
  keyboardPanel.className="glass";
  keyboardPanel.innerHTML=`<header>${button("closeKeyboard","关闭","x")}<b>虚拟键盘</b><span class="grow"></span><small>Ctrl 对应 ⌘　Alt 对应 ⌥</small></header>
    <div class="practice-board">${macKeyboard()}</div>`;
  for(const cap of $$("kbd",keyboardPanel)){
    cap.setAttribute("role","button");
    cap.tabIndex=0;
    cap.addEventListener("click",()=>pressVirtual(cap));
    cap.onkeydown=e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();e.stopPropagation();pressVirtual(cap);}};
  }
}
function pressVirtual(cap){
  const key=cap.dataset.key;
  cap.classList.add("tapped");
  setTimeout(()=>cap.classList.remove("tapped"),140);
  if(key==="CapsLock"){cap.classList.toggle("latched");return;}
  if(key==="Fn"&&cap.classList.contains("latched")){cap.classList.remove("latched");characters();return;}
  if(["Control","Alt","Shift","MacCtrl","Fn"].includes(key)){
    cap.classList.toggle("latched");return;
  }
  const flags=$$("kbd.latched",keyboardPanel).map(el=>el.dataset.key);
  const cmd=flags.includes("Control"),shift=flags.includes("Shift"),alt=flags.includes("Alt");
  for(const el of $$(".latched:not([data-key=CapsLock])",keyboardPanel))el.classList.remove("latched");
  const field=typingTarget?.isConnected&&getWin(typingTarget)===front?typingTarget:null;
  if(field&&!field.readOnly)field.focus();
  if(key==="Power")return lockScreen();
  if(flags.includes("MacCtrl")&&flags.includes("Fn")&&tileShortcut(key,shift,alt))return;
  if(key==="F2"&&flags.includes("MacCtrl")){barMenu("apple");cycle(pop,1);return;}
  if(key==="F1"||key==="F2")return updatePrefs("brightness",clamp(data.prefs.brightness+(key==="F2"?5:-5),25,100));
  if(key==="F10"||key==="F11"||key==="F12"){
    if(key==="F10"){
      updatePrefs("muted",!data.prefs.muted);toast(data.prefs.muted?"已静音":"已取消静音");return;
    }
    const newValue=data.prefs.volume+(key==="F11"?-5:5);
    updatePrefs("volume",clamp(newValue,0,100));
    toast("练习室音量　"+data.prefs.volume+"%");return;
  }
  if(key==="F6")return updatePrefs("focus",!data.prefs.focus);
  if(key==="F8")return music();
  if(key==="F7"||key==="F9"){
    if(pdfRecord(front))return pdfCommand(front,"pdfStep",key==="F7"?-1:1);
    if(front?.state.file&&["preview","photos"].includes(active))return appAction(key==="F7"?"previous":"next",null,front);
    return changeTrack((data.track??0)+(key==="F7"?-1:1),true);
  }
  if(key==="F5")return toast("听写需要真实的输入设备支持。");
  const code=key==="\u0060"?"Backquote":key.length===1&&/[A-Z]/.test(key)?"Key"+key:key;
  const keyName=key==="Space"?" ":key;
  const virtualEvent=new KeyboardEvent("keydown",{key:keyName,code,ctrlKey:cmd,shiftKey:shift,altKey:alt,bubbles:true,cancelable:true});
  if(active==="text"&&cmd&&shift&&!alt&&key==="S")return route("copyDoc");
  if(flags.includes("MacCtrl")&&key==="ArrowUp")return showBoard("mission");
  if(flags.includes("MacCtrl")&&key==="ArrowDown")return appOverview(active);
  if(flags.includes("MacCtrl")&&["ArrowLeft","ArrowRight"].includes(key))return changeSpace(space+(key==="ArrowRight"?1:-1));
  if(active==="finder"&&cmd&&key==="T"&&alt)return route("toolbarVisibility");
  if(active==="finder"&&cmd&&key==="T"&&flags.includes("MacCtrl"))return route("sidebarAdd");
  if(cmd&&shift&&key==="."&&active==="finder")return route("hiddenItems");
  if(flags.includes("MacCtrl")&&!cmd&&active==="finder"&&/^[0-7]$/.test(key)){
    return route("label:"+(key==="0"?"clear":Number(key)-1));
  }
  if(flags.includes("MacCtrl")&&cmd&&front?.app==="safari"){
    if(["1","2"].includes(key)){
      const panel=key==="1"?"bookmarks":"reading";
      return route(front.state.panel===panel?"bookmarks":"spanel:"+panel);
    }
    if(key==="N"&&!front.state.privateWindow)return route("newTabGroup:empty");
  }
  if(flags.includes("MacCtrl")&&cmd&&key==="Space")return characters();
  if(flags.includes("MacCtrl")&&key==="Space")return cycleSource();
  if(flags.includes("MacCtrl")&&key==="Tab"&&tabGroup(front))return cycleTab(shift?-1:1);
  if(key==="Tab"&&cmd){
    switcherPanel(shift?-1:1);const app=$(".current",board)?.dataset.app;
    board.hidden=true;if(app)switchTo(app);return;
  }
  if(key==="Tab"&&field?.tagName==="TEXTAREA"&&!cmd)return insertCharacters("\t");
  if(field?.isContentEditable&&!cmd&&!alt&&key.startsWith("Arrow")){
    const direction=key==="ArrowLeft"||key==="ArrowUp"?"backward":"forward";
    getSelection().modify(shift?"extend":"move",direction,key==="ArrowUp"||key==="ArrowDown"?"line":"character");
    return;
  }
  if(field&&!cmd&&!alt&&key.startsWith("Arrow")&&!pinyinEdit){
    const {selectionStart:start,value}=field;
    let next=start+(key==="ArrowRight"?1:-1);
    if(key==="ArrowUp")next=value.lastIndexOf("\n",start-1);
    if(key==="ArrowDown"){next=value.indexOf("\n",start);next=next<0?value.length:next+1;}
    field.setSelectionRange(clamp(next,0,value.length),clamp(next,0,value.length));return;
  }
  if(!(field||document.body).dispatchEvent(virtualEvent))return;
  if(cmd&&["A","X","C","V","Z"].includes(key))return route(({A:"selectall",X:"cut",C:"copy",V:"paste",Z:"undo"})[key]);
  if(key==="Enter"&&field?.isContentEditable)return document.execCommand("insertParagraph");
  if(key==="Backspace"&&field?.isConnected)return document.execCommand("delete");
  if(key==="Enter"&&field?.isConnected&&field.tagName==="TEXTAREA")return insertCharacters("\n");
  if(!cmd&&keyName.length===1){
    const shifted={"1":"!","2":"@","3":"#","4":"$","5":"%","6":"^","7":"&","8":"*","9":"(","0":")","-":"_","=":"+","[":"{","]":"}",";":":","'":'"',",":"<",".":">","/":"?","\\":"|","\u0060":"~"};
    const upper=shift!==flags.includes("CapsLock");
    const value=shift&&Object.hasOwn(shifted,keyName)?shifted[keyName]:upper?keyName:keyName.toLowerCase();
    insertCharacters(value);
  }
}
keyboardPanel.addEventListener("pointerdown",e=>{
  if(e.target.closest("kbd"))e.preventDefault();
  if(e.target.closest("header")&&!e.target.closest("button")){
    const r=keyboardPanel.getBoundingClientRect();
    drag(e,(dx,dy)=>{
      keyboardPanel.style.left=clamp(r.x+dx,0,innerWidth-r.width)+"px";
      keyboardPanel.style.top=clamp(r.y+dy,0,innerHeight-r.height)+"px";
      keyboardPanel.style.bottom="auto";
      keyboardPanel.style.translate="none";
    });
  }
});
function reflectKey(e){
  if(keyboardPanel.hidden||!e.isTrusted)return;
  for(const cap of $$("kbd",keyboardPanel))if(cap.dataset.key===keyCode(e))cap.classList.toggle("held",e.type==="keydown");
}
window.addEventListener("keydown",reflectKey,true);
window.addEventListener("keyup",reflectKey,true);
window.addEventListener("blur",()=>$$(".held",keyboardPanel).forEach(k=>k.classList.remove("held")));
function interactionAction(action,arg,w,el){
  switch(action){
    case "dockFile":dockShortcut(arg,el);break;
    case "dockRemove":data.shortcuts=data.shortcuts.filter(id=>id!==arg);drawDock();save();break;
    case "tearTab":tearTab(w);break;
    case "mergeTabs":mergeTabs(w);break;
    case "keyboardViewer":showKeyViewer();break;
    case "closeKeyboard":keyboardPanel.hidden=true;break;
    case "characterPanel":characters();break;
    case "character":insertCharacters(arg);break;
    case "keySettings":launch("settings",{page:"keyboard"});break;
    default:return false;
  }
  return true;
}
