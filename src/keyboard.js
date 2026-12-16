"use strict";
const drillGroups=["访达与窗口","桌面与截屏","写作与浏览"];
// Each exercise names the Mac keys. The last field lists equivalent input on a Windows keyboard.
const keyDrills=[
  ["想打开一张照片，先快速看看内容","空格","Space"],
  ["选中文件后，给它改个名字","Return","Enter"],
  ["把选中的行程表拷贝下来","⌘ C","Ctrl+C"],
  ["保留原件，粘贴一份副本","⌘ V","Ctrl+V"],
  ["刚才拷贝的文件，这次把原件移到这里","⌥ ⌘ V","Ctrl+Alt+V"],
  ["在访达里新建一个文件夹","⇧ ⌘ N","Ctrl+Shift+N"],
  ["把选中的文件移到废纸篓","⌘ Delete","Ctrl+Backspace"],
  ["撤销刚才的删除","⌘ Z","Ctrl+Z"],
  ["把现在的窗口收进程序坞","⌘ M","Ctrl+M"],
  ["把同一个应用的所有窗口藏起来","⌘ H","Ctrl+H"],
  ["只关当前窗口或标签页","⌘ W","Ctrl+W"],
  ["这次连应用也一起退出","⌘ Q","Ctrl+Q"],

  ["忘了清单放在哪儿，打开聚焦找一找","⌘ 空格","Ctrl+Space","F4"],
  ["从备忘录切换到刚才用过的应用","⌘ Tab","Ctrl+Tab"],
  ["屏幕被窗口挤满了，打开调度中心","⌃ ↑","F3"],
  ["只看这个应用打开的所有窗口","⌃ ↓","Shift+F3"],
  ["切换到右边的桌面空间","⌃ →","Ctrl+ArrowRight"],
  ["切回左边的桌面空间","⌃ ←","Ctrl+ArrowLeft"],
  ["让访达窗口铺满整个屏幕，进入全屏幕模式","⌃ ⌘ F","Ctrl+Alt+F"],
  ["只留下当前应用，把其他应用藏起来","⌥ ⌘ H","Ctrl+Alt+H"],
  ["暂时把底部的程序坞藏起来","⌥ ⌘ D","Ctrl+Alt+D"],
  ["把整个屏幕截成一张图","⇧ ⌘ 3","Ctrl+Shift+3"],
  ["只想截车票上的二维码，开始选择截屏区域","⇧ ⌘ 4","Ctrl+Shift+4"],
  ["想录下操作过程，先打开截屏工具栏","⇧ ⌘ 5","Ctrl+Shift+5"],

  ["在文本编辑中新建一份文稿","⌘ N","Ctrl+N"],
  ["打开已经写好的出游清单","⌘ O","Ctrl+O"],
  ["把插入点移到整份文稿的开头","⌘ ↑","Ctrl+ArrowUp"],
  ["从当前位置选到本行末尾","⇧ ⌘ →","Ctrl+Shift+ArrowRight"],
  ["让选中的集合时间变成粗体","⌘ B","Ctrl+B"],
  ["给这段文字加上攻略链接","⌘ K","Ctrl+K"],
  ["为出游计划存一版进度","⌘ S","Ctrl+S"],
  ["在 Safari 里新建标签页","⌘ T","Ctrl+T"],
  ["想换个网址，选中 Safari 地址栏","⌘ L","Ctrl+L"],
  ["把攻略加入 Safari 书签","⌘ D","Ctrl+D"],
  ["路上再慢慢看，把当前页面加入阅读列表","⇧ ⌘ D","Ctrl+Shift+D"],
  ["手滑关掉攻略，重新打开刚关的标签页","⇧ ⌘ T","Ctrl+Shift+T"]
];
const drillModifiers=["Control","MacCtrl","Shift","Alt","Fn"];
const drillCapKeys={"⌘":"Control","⌃":"MacCtrl","⇧":"Shift","⌥":"Alt","空格":"Space",Return:"Enter",Delete:"Backspace",
  "↑":"ArrowUp","↓":"ArrowDown","←":"ArrowLeft","→":"ArrowRight"};
let drill;
function keyTrainer(){
  return `<button class="practice-keys" data-do="practiceKeys">${icon("keyboard",24)}<span>快捷键跟练<small>点按 Mac 键帽，或用 Windows 键盘练习 ${keyDrills.length} 个动作</small></span>${icon("chevron-right")}</button>`;
}
function drillLog(){
  const owner=training?.free||data;
  return owner.keyPractice??={};
}
function drillMisses(){
  const log=drillLog();
  return keyDrills.filter(([,mac])=>log[mac]===false);
}
function startKeyDrill(group=0){
  const review=group==="review";
  const count=keyDrills.length/drillGroups.length;
  const tasks=review?drillMisses():keyDrills.slice(group*count,(group+1)*count);
  if(!tasks.length)return;
  drill={group,tasks,index:0,correct:0,missed:false,selected:new Set()};
  drawTrainer();
}
function macKeyboard(){
  const row=keys=>`<div>${keys.map(key=>{
    const [code,label=code,units=1]=Array.isArray(key)?key:[key];
    if(code==="ArrowPair")return `<span class="split-arrows"><kbd data-key="ArrowUp">↑</kbd><kbd data-key="ArrowDown">↓</kbd></span>`;
    return `<kbd data-key="${esc(code)}" style="--units:${units}">${esc(label)}</kbd>`;
  }).join("")}</div>`;
  const rows=[
    [["Escape","esc",1.45],...Array.from({length:12},(_,i)=>"F"+(i+1)),["Power","◉",1.2]],
    ["\u0060",..."1234567890-=",["Backspace","delete",1.75]],
    [["Tab","tab",1.5],..."QWERTYUIOP[]","\\"],
    [["CapsLock","caps lock",1.9],..."ASDFGHJKL;'",["Enter","return",1.95]],
    [["Shift","⇧ shift",2.4],..."ZXCVBNM,./",["Shift","shift ⇧",2.55]],
    [["Fn","fn"],["MacCtrl","⌃ control",1.45],["Alt","⌥ option",1.4],["Control","⌘ command",1.9],
     ["Space","",5.3],["Control","⌘ command",1.9],["Alt","⌥ option",1.4],
     ["ArrowLeft","←"],["ArrowPair","↕"],["ArrowRight","→"]]
  ];
  return rows.map(row).join("");
}
function drillBoardKeys(task){
  return task[1].split(" ").map(key=>drillCapKeys[key]||key);
}
function drillWindowsLabel(task){
  const names={Space:"空格",Backspace:"退格键",ArrowUp:"↑",ArrowDown:"↓",ArrowLeft:"←",ArrowRight:"→"};
  return task.slice(2).map(combo=>combo.split("+").map(k=>names[k]||k).join(" + ")).join(" 或 ");
}
function drawTrainer(){
  const d=drill,task=d.tasks[d.index];
  const tabs=drillGroups.map((title,index)=>`<button data-drill="${index}" aria-pressed="${index===d.group}">${title}</button>`);
  const missed=drillMisses().length;
  if(missed||d.group==="review")tabs.push(`<button data-drill="review" aria-pressed="${d.group==="review"}" ${missed?"":"disabled"}>错题 ${missed}</button>`);
  let body;
  if(task){
    body=`<small>第 ${d.index+1} / ${d.tasks.length} 题</small>
      <h2>${task[0]}</h2>
      <div class="practice-board" aria-label="Mac 键盘">${macKeyboard()}</div>
      <p role="status">点按屏幕上的修饰键，再点目标键。也可以直接用 Windows 键盘作答。</p>
      ${button("drillHint","显示答案","lightbulb","提示","soft")}`;
  }else{
    const next=typeof d.group==="number"&&d.group+1<drillGroups.length?d.group+1:null;
    body=`<h2>首次按对 ${d.correct} / ${d.tasks.length} 题</h2>
      <p>${missed?"还有 "+missed+" 个组合需要巩固。重新练习时，独立按对就能移出错题。":"这一组拿下了！"}</p>
      <footer>${typeof d.group==="number"?`<button class="soft" data-drill="${d.group}">再练一次</button>`:""}
      ${missed?'<button class="primary" data-drill="review">只练错题</button>':""}
      ${next==null?"":`<button class="${missed?"soft":"primary"}" data-drill="${next}">下一组 →</button>`}</footer>`;
  }
  overlay("key-training",`<section class="glass"><header>${button("endKeys","返回快捷键速查","x")}<b>快捷键跟练</b>
    <nav>${tabs.join("")}</nav></header>${body}</section>`);
  for(const btn of $$("[data-drill]",shade))btn.onclick=()=>{
    const group=btn.dataset.drill;
    if(task&&String(drill.group)===group)return;
    startKeyDrill(group==="review"?group:Number(group));
  };
  if(!task)return;
  for(const cap of $$(".practice-board kbd",shade)){
    cap.setAttribute("role","button");
    const key=cap.dataset.key;
    cap.setAttribute("aria-label",cap.textContent||"空格");
    if(drillModifiers.includes(key))cap.setAttribute("aria-pressed","false");
    cap.onclick=()=>clickDrillKey(key);
  }
  $("[data-do=drillHint]",shade).onclick=()=>drillFeedback("提示");
}
function keyCode(e){
  if(e.code==="Space")return "Space";
  if(e.code.startsWith("Key"))return e.code.slice(3);
  if(e.code.startsWith("Digit"))return e.code.slice(5);
  return e.key;
}
function lightDrillKeys(keys){
  for(const cap of $$(".practice-board kbd",shade)){
    cap.classList.toggle("held",keys.includes(cap.dataset.key));
    if(cap.hasAttribute("aria-pressed"))cap.setAttribute("aria-pressed",String(keys.includes(cap.dataset.key)));
  }
}
function drillFeedback(message){
  const d=drill,task=d.tasks[d.index];
  if(!task||d.waiting)return;
  d.missed=true;
  drillLog()[task[1]]=false;
  save();
  const tip=$("p",shade);
  tip.textContent=message+"　Mac "+task[1]+"　·　Windows "+drillWindowsLabel(task);
  tip.className="retry";
  const expected=drillBoardKeys(task);
  for(const cap of $$(".practice-board kbd",shade))cap.classList.toggle("suggested",expected.includes(cap.dataset.key));
}
function answerDrill(match){
  const d=drill,task=d.tasks[d.index];
  d.selected.clear();
  if(!match)return drillFeedback("再试一次");
  if(!d.missed)d.correct++;
  drillLog()[task[1]]=!d.missed;
  save();
  d.waiting=true;
  lightDrillKeys(drillBoardKeys(task));
  const tip=$("p",shade);
  tip.className="correct";
  tip.textContent="按对了！　Mac "+task[1]+"　·　Windows "+drillWindowsLabel(task);
  setTimeout(()=>{
    if(modalType!=="key-training"||d!==drill)return;
    d.index++;d.waiting=false;d.missed=false;drawTrainer();
  },610);
}
function clickDrillKey(key){
  const d=drill;
  if(d.waiting)return;
  const selected=d.selected;
  if(selected.has(key))selected.delete(key);else selected.add(key);
  lightDrillKeys([...selected]);
  if(drillModifiers.includes(key))return;
  const expected=drillBoardKeys(d.tasks[d.index]);
  answerDrill(expected.length===selected.size&&expected.every(name=>selected.has(name)));
  if(!d.waiting)lightDrillKeys([]);
}
function drillKey(e){
  if(modalType!=="key-training"||e.isComposing)return;
  const k=keyCode(e);
  if(k==="Tab"&&!e.ctrlKey&&!e.metaKey&&!e.altKey){drill.tabFocus=true;return;}
  if(drill.tabFocus&&e.target.matches?.("button")&&["Space","Enter"].includes(k))return;
  drill.tabFocus=false;
  e.preventDefault();e.stopImmediatePropagation();
  if(k==="Escape"){route("endKeys");return;}
  const d=drill,task=d.tasks[d.index];
  if(!task||e.repeat||d.waiting)return;
  d.selected.clear();
  const flags=[];
  if(e.ctrlKey||e.metaKey)flags.push("Ctrl");
  if(e.altKey)flags.push("Alt");
  if(e.shiftKey)flags.push("Shift");
  const modifier=drillModifiers.includes(k)||k==="Meta";
  const held=flags.map(key=>key==="Ctrl"?"Control":key);
  if(!modifier)held.push(k);
  lightDrillKeys(held);
  if(!modifier)answerDrill(task.slice(2).includes([...flags,k].join("+")));
}
window.addEventListener("keydown",drillKey,true);
window.addEventListener("keyup",e=>{
  if(modalType!=="key-training"||drill.waiting)return;
  const code=e.key==="Meta"?"Control":keyCode(e);
  for(const cap of $$(".practice-board kbd",shade))if(cap.dataset.key===code){
    cap.classList.remove("held");
    if(cap.hasAttribute("aria-pressed"))cap.setAttribute("aria-pressed","false");
  }
});
window.addEventListener("blur",()=>{
  if(modalType!=="key-training"||drill.waiting)return;
  drill.selected.clear();lightDrillKeys([]);
});
function guideKey(e,key,cmd){
  if(challengeActive())return;
  const expected=lessons[training.index][4][training.step]?.[0];
  const text=$(".extra",coach);
  if(!expected||!text)return;
  const keys={
    f2:"在访达里选中文件后，按回车键改名。",
    delete:"要移到废纸篓，按住 Ctrl 再按退格键，对应 Mac 的 ⌘Delete。",
    x:"访达移动文件要分两次。先 Ctrl + C，再到目标文件夹按 Ctrl + Alt + V。",
    enter:"回车在访达中用于改名。若想打开，按 Esc 取消改名，再按 Ctrl + O。"
  };
  if(active!=="finder")return;
  if(key==="enter"&&!expected.startsWith("rename")||key==="x"&&cmd||key==="delete"&&!cmd||key==="f2"){
    e.preventDefault();
    text.textContent=keys[key];text.hidden=false;keepCoach();
  }
}
