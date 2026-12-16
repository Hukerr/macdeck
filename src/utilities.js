"use strict";

const utilities=["terminal","activity","shot"];
const directoryNames={movies:"Movies",musicFiles:"Music",publicFiles:"Public",library:"Library",support:"Application Support",caches:"Caches",preferences:"Preferences",desktop:"Desktop",documents:"Documents",downloads:"Downloads",pictures:"Pictures",apps:"Applications",utilities:"Utilities",trash:".Trash",cloud:"iCloud Drive"};
const isUtilityFolder=id=>id==="workshare"&&data.shareMounted||id==="home"||id==="drive"||Object.hasOwn(directoryNames,id);
function posixPath(id){
  if(onShare(id))return ["/Volumes/Shared",...parents(id).slice(1).map(placeName)].join("/");
  if(id==="drive")return "/";
  if(id==="home")return "/Users/guest";
  if(id==="utilities")return "/Applications/Utilities";
  if(id==="apps")return "/Applications";
  const parts=parents(id);
  if(!parts.length)return "";
  const dir=parts.shift();
  if(dir==="apps"||dir==="utilities")return [posixPath(dir),...parts.map(placeName)].join("/");
  return ["/Users/guest",directoryNames[dir]||placeName(dir),...parts.map(placeName)].join("/");
}
function terminalPath(name,cwd){
  if(!name||name==="~")return "home";
  let id=cwd;
  if(data.shareMounted&&/^\/Volumes\/Shared(?:\/|$)/.test(name)){
    id="workshare";name=name.slice("/Volumes/Shared".length);
  }
  const absolute=name.match(/^(?:~|\/Users\/guest)(?:\/|$)/);
  if(absolute){id="home";name=name.slice(absolute[0].length);}
  else if(name.startsWith("/")&&id!=="workshare"){id="home";name=name.slice(1);}
  for(const part of name.split("/").filter(Boolean)){
    if(part===".")continue;
    if(part===".."){id=enclosingFolder(id);continue;}
    const child=folderItems(id).find(([,entry])=>entry.name===part);
    const key=Object.keys(directoryNames).find(k=>directoryNames[k].toLowerCase()===part.toLowerCase()||places[k]?.[0]===part);
    if(child)id=child[0];
    else if(key&&(id==="home"||key==="utilities"&&id==="apps"))id=key;
    else return null;
  }
  return id;
}
function shellWords(input){
  const words=[];
  let word="",quote="",escaped=false;
  for(const ch of input){
    if(escaped){word+=ch;escaped=false;continue;}
    if(ch==="\\"&&quote!=="'"){escaped=true;continue;}
    if(quote){
      if(ch===quote)quote="";
      else word+=ch;
    }else if(ch==="'"||ch==='"')quote=ch;
    else if(/\s/.test(ch)){
      if(word)words.push(word);
      word="";
    }else word+=ch;
  }
  if(escaped||quote)return null;
  if(word)words.push(word);
  return words;
}
function terminalSession(cwd="home"){
  return {cwd,lines:[],history:[],draft:"",cursor:0};
}
function currentShell(w){return w.state.sessions[w.state.current];}
function terminalView(w){
  const s=w.state;
  if(!s.sessions)Object.assign(s,{sessions:[terminalSession()],current:0});
  const t=currentShell(w);
  if(!isUtilityFolder(t.cwd)&&!data.files[t.cwd])t.cwd="home";
  const tabbar=s.sessions.length>1?`<nav class="tabs">${s.sessions.map((session,i)=>button("promptTab:"+i,"标签页 "+(i+1),"",esc(placeName(session.cwd)),""+(s.current===i?"here":""))).join("")}</nav>`:"";
  const lines=t.lines.map(line=>esc(line)).join("\n");
  return titlebar(placeName(t.cwd)+" — zsh",button("terminalTab","新建标签页","plus"))+tabbar+
    `<div class="terminal-screen"><pre>${lines}</pre><label><b>${esc(promptTitle(t))}</b><input class="prompt-input" aria-label="模拟终端命令" value="${esc(t.draft)}" spellcheck="false" autocomplete="off"></label></div>
      <footer class="status">模拟终端　·　输入 help 查看可练习的命令</footer>`;
}
function promptTitle(t){
  return "guest@Mac "+(t.cwd==="home"?"~":directoryNames[t.cwd]||placeName(t.cwd))+" % ";
}
function readyPrompt(w){
  if(typeof prepareTerminalPro==="function")return prepareTerminalPro(w);
  const field=$(".prompt-input",w.el),screen=$(".terminal-screen",w.el);
  if(!field)return;
  field.oninput=()=>currentShell(w).draft=field.value;
  if(front===w)field.focus();
  screen.scrollTop=screen.scrollHeight;
}
function insertTerminalPaths(w,ids){
  if(typeof terminalProDrop==="function")return terminalProDrop(w,ids);
  const field=$(".prompt-input",w.el);
  if(!field)return;
  const paths=ids.map(id=>posixPath(id).replace(/([\s'"\\])/g,"\\$1"));
  focusWin(w);field.focus();field.setRangeText(paths.join(" ")+" ",field.selectionStart,field.selectionEnd,"end");
  currentShell(w).draft=field.value;
}
function executePracticeCommand(t,command,args){
  const names=args.filter(s=>!s.startsWith("-"));
  const id=terminalPath(names[0]||(command==="cd"?"~":"."),t.cwd);
  const file=virtualItem(id||"");
  const missing="找不到文件或目录　"+(names[0]||"");
  switch(command){
    case "help":return "pwd    显示当前位置        ls -l   列出文件\ncd     进入文件夹          cat     阅读纯文本\nmkdir  新建文件夹          touch   新建空白文稿\nopen   在访达或应用中打开   open -R 显示文件位置\ncp     拷贝到文件夹        mv      移入文件夹\necho   输出文字            history 命令历史\nclear  清屏               exit    关闭标签页\n\n试试 cd ~/Downloads，再输入 open .";
    case "pwd":signal("pwd",t.cwd);return posixPath(t.cwd);
    case "echo":return args.join(" ");
    case "history":return t.history.map((cmd,i)=>(i+1)+"  "+cmd).join("\n");
    case "clear":t.lines=[];return "";
    case "ls":{
      if(!file)return missing;
      if(file.kind!=="folder")return file.name;
      signal("ls",id);
      const long=args.some(s=>s.startsWith("-")&&s.includes("l"));
      const hidden=args.some(s=>s.startsWith("-")&&/[aA]/.test(s));
      const rows=id==="home"?folderItems(id).filter(([key])=>key!=="trash"&&key!=="library"):folderItems(id);
      if(hidden&&id==="home")rows.push(["library",virtualItem("library")],["trash",virtualItem("trash")]);
      return rows.map(([key,f])=>{
        const name=directoryNames[key]||f.name;
        return long?`${fileType(f).padEnd(9)} ${fileSize(f).padEnd(12)} ${name}`:name;
      }).join(long?"\n":"    ");
    }
    case "cd":
      if(!file)return missing;
      if(file.kind!=="folder")return "目标不是文件夹。";
      t.cwd=id;signal("cd",id);return "";
    case "cat":
      if(!file)return missing;
      if(file.kind!=="text")return "请选择纯文本文稿。";
      signal("readText",id);return file.text;
    case "open":
      if(!file)return missing;
      if(args.includes("-R")&&data.files[id])reveal(id);
      else openItem(id,null);
      signal("shellOpen",id);return "";
    case "mkdir":case "touch":{
      const input=names[0]||"";
      const slash=input.lastIndexOf("/");
      const name=input.slice(slash+1),dir=slash<0?t.cwd:terminalPath(input.slice(0,slash),t.cwd);
      const kind=command==="mkdir"?"folder":"text";
      if(!dir||!targetFolder(dir))return "在桌面、下载或文稿目录里试试。";
      if(!name||[".",".."].includes(name)||name.includes(":"))return "请指定有效的名称。";
      if(uniqueName(name,dir)!==name)return "已经有同名项目。";
      const created=addFile(dir,name,kind,kind==="text"?{text:""}:{});
      signal("shellCreate",kind,created);return "";
    }
    case "cp":case "mv":{
      if(!data.files[id])return missing;
      const dest=names[1]&&terminalPath(names[1],t.cwd);
      if(!targetFolder(dest)||parents(dest).includes(id))return "请指定一个已存在的目标文件夹。";
      if(file.kind==="folder"&&command==="cp"&&!args.includes("-R")&&!args.includes("-r"))return "复制整个目录请加 -R。";
      transfer([id],dest,command==="cp");return "";
    }
    default:return "练习室未识别该命令。输入 help 查看命令列表。";
  }
}
function terminalKey(event,w){
  if(w?.app!=="terminal")return false;
  const t=currentShell(w),field=event.target;
  const key=event.key;
  if(event.ctrlKey&&["l","k"].includes(key.toLowerCase())){
    event.preventDefault();t.lines=[];draw(w);return true;
  }
  if(key==="ArrowUp"||key==="ArrowDown"){
    event.preventDefault();
    t.cursor=clamp(t.cursor+(key==="ArrowUp"?-1:1),0,t.history.length);
    field.value=t.draft=t.history[t.cursor]||"";
    field.setSelectionRange(field.value.length,field.value.length);
    return true;
  }
  if(key==="Tab"&&!event.shiftKey){
    event.preventDefault();
    const last=field.value.split(" ").at(-1);
    const matches=folderItems(t.cwd).map(([id,f])=>directoryNames[id]||f.name).filter(n=>n.toLowerCase().startsWith(last.toLowerCase()));
    if(matches.length===1)field.value=t.draft=field.value.slice(0,field.value.length-last.length)+matches[0].replaceAll(" ","\\ ");
    else if(matches.length)t.lines.push(matches.join("  "));
    draw(w);return true;
  }
  if(key!=="Enter")return false;
  event.preventDefault();
  const raw=field.value.trim();
  if(raw==="exit"){closeTab(w);return true;}
  t.lines.push(promptTitle(t)+raw);
  t.draft="";
  if(raw){
    t.history.push(raw);t.history=t.history.slice(-100);t.cursor=t.history.length;
    const words=shellWords(raw);
    const answer=words?executePracticeCommand(t,words[0],words.slice(1)):"缺少结束引号或转义字符。";
    if(answer)t.lines.push(answer.slice(0,18000));
    t.lines=t.lines.slice(-180);
  }
  draw(w);return true;
}
function activityView(w){
  return titlebar("活动监视器",button("stopApp","停止所选应用","octagon-x")+button("detailsApp","查看应用信息","info")+
    `<label class="searchbox">${icon("search",14)}<input placeholder="搜索" aria-label="搜索进程" data-input="appSearch" value="${esc(w.state.filter||"")}"></label>`)+
    `<div class="process-labels"><span>应用名称</span><span>窗口</span><span>状态</span><span>用户</span></div>
    <section class="processes scroll">${activityRows(w)}</section><footer>${activityFooter()}</footer>`;
}
function activityFooter(){
  return `<span>练习室中的应用 <b>${running.size}</b></span><span>窗口 <b>${wins.size}</b></span>
    <span>已最小化 <b>${[...wins.values()].filter(w=>w.min).length}</b></span>`;
}
function activityRows(w){
  const s=w.state,query=(s.filter||"").toLowerCase();
  const rows=[...running].filter(a=>(a+nameOf(a)).toLowerCase().includes(query)).map(app=>{
    const windows=[...wins.values()].filter(win=>win.app===app);
    const state=!windows.length?"无窗口":windows.every(win=>win.hidden)?"已隐藏":windows.every(win=>win.min)?"已最小化":"正在运行";
    return `<button data-do="process:${app}" class="${s.selected===app?"current":""}">
      <span>${art(app,22)}${nameOf(app)}</span><span>${windows.length}</span><span>${state}</span><span>练习账户</span></button>`;
  });
  return rows.join("")||blank("search","没有匹配的应用");
}
function refreshActivity(){
  for(const w of wins.values()){
    if(w.app!=="activity"||!$(".processes",w.el))continue;
    const rows=$(".processes",w.el);
    if(!running.has(w.state.selected))w.state.selected=null;
    rows.innerHTML=activityRows(w);
    $("footer",w.el).innerHTML=activityFooter();
    const selected=!!$(".current",rows);
    for(const btn of $$("[data-do=stopApp],[data-do=detailsApp]",w.el))btn.disabled=!selected;
  }
}
document.addEventListener("input",e=>{
  if(e.target.dataset.input==="appSearch"){
    getWin(e.target).state.filter=e.target.value;
    refreshActivity();
  }
});
function utilityAction(action,arg,w){
  switch(action){
    case "terminalTab":{
      if(!w){launch("terminal");return true;}
      w.state.sessions.push(terminalSession(currentShell(w).cwd));
      w.state.current=w.state.sessions.length-1;
      draw(w);break;
    }
    case "promptTab":w.state.current=Number(arg);draw(w);break;
    case "process":w.state.selected=arg;refreshActivity();signal("process",arg);break;
    case "detailsApp":{
      const app=w.state.selected;
      if(!app)return true;
      const windows=[...wins.values()].filter(win=>win.app===app);
      dialog(nameOf(app),"打开的窗口　"+windows.length+"\n"+windows.map(windowLabel).join("\n"),"完成",null,null,app);
      break;
    }
    case "stopApp":{
      const app=w.state.selected;
      if(!app)return true;
      dialog("退出「"+nameOf(app)+"」？","操作仅针对练习桌面中的应用。",app==="finder"?"重新开启":"退出",()=>{
        route("kill:"+app);
        signal("stopped",app);
      },null,app);
      if(app!=="finder")$("footer",shade).insertAdjacentHTML("afterbegin",`<button type="button" data-do="forceProcess:${app}">强制退出</button>`);
      break;
    }
    case "forceProcess":closeModal();route("kill:"+arg);signal("stopped",arg);break;
    default:return false;
  }
  return true;
}
