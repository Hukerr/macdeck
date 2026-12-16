"use strict";
const routineColors=["#347bfa","#159d93","#ea5768","#7c56d0","#ff9724","#286177"];
function routines(){
  data.workflows??=[
    {name:"准备出游",color:1,steps:["site:trip","folder:downloads","app:notes"]},
    {name:"专心写作",color:0,steps:["focus:on","app:text"]},
    {name:"看一张照片",color:3,steps:["file:sea"]}
  ];
  return data.workflows;
}
function describeStep(step){
  const [type,arg]=step.split(":");
  if(type==="app")return "打开 "+nameOf(arg);
  if(type==="site")return "浏览 "+pages[arg].title;
  if(type==="folder")return "进入 "+placeName(arg);
  if(type==="file")return "打开 "+(data.files[arg]?.name||"已移除的文件");
  if(type==="focus")return (arg==="on"?"开启":"关闭")+"专注模式";
  return "切换到"+(arg==="dark"?"深色":"浅色")+"外观";
}
function shortcutView(w){
  const s=w.state;
  if(s.editing){
    const routine=s.editing;
    const options=[
      ...availableApps().filter(a=>!["shortcuts","shot","time"].includes(a)).map(a=>"app:"+a),
      ...["desktop","documents","downloads","pictures","cloud"].map(dir=>"folder:"+dir),
      ...Object.keys(pages).map(id=>"site:"+id),
      ...entries().filter(([id,f])=>!trashed(id)&&["text","image"].includes(f.kind)).map(([id])=>"file:"+id),
      "focus:on","focus:off","theme:dark","theme:light"
    ];
    const available=options.map((step,i)=>button("appendAction:"+i,describeStep(step),"circle-plus",esc(describeStep(step)),"side")).join("");
    s.options=options;
    const steps=routine.steps.map((step,i)=>`<div class="action-step"><span>${esc(describeStep(step))}</span>
      ${button("raiseAction:"+i,"上移","chevron-up")}${button("dropAction:"+i,"移除","x")}</div>`).join("");
    const colors=routineColors.map((c,i)=>`<button style="background:${c}" aria-label="颜色 ${i+1}" class="${i===routine.color?"chosen":""}" data-do="routineColor:${i}"></button>`).join("");
    return titlebar("快捷指令",button("cancelWorkflow","取消","","取消")+button("saveWorkflow","完成","","完成","primary"))+
      `<div class="routine-editor"><section><input data-input="routineName" aria-label="快捷指令名称" value="${esc(routine.name)}" maxlength="48" placeholder="快捷指令名称">
        <div class="routine-colors">${colors}</div>${steps||blank("layers","从右侧添加操作")}</section>
        <aside><label class="searchbox">${icon("search",14)}<input data-input="routineFilter" placeholder="搜索操作" aria-label="搜索操作"></label>${available}</aside></div>`;
  }
  const cards=routines().map((item,i)=>`<article style="--card:${routineColors[item.color]}">
      <header>${icon("layers",25)}<span class="grow"></span>${button("editWorkflow:"+i,"编辑","circle-ellipsis")}</header>
      <button class="run-workflow" data-do="runWorkflow:${i}"><b>${esc(item.name)}</b><small>${item.steps.length} 个操作</small>${icon("play",17)}</button>
    </article>`).join("");
  return titlebar("所有快捷指令",button("newWorkflow","新建快捷指令","plus"))+
    `<div class="routines scroll">${cards||blank("layers","点击加号新建快捷指令")}</div>`;
}
function runWorkflow(index){
  const routine=routines()[index];
  for(const step of routine.steps){
    const [type,key]=step.split(":");
    if(type==="app"&&!isInstalled(key))return toast(nameOf(key)+" 已卸载，请先重新安装。");
    if(type==="file"&&(!data.files[key]||trashed(key)))return toast("请先在快捷指令中重新选择文件。");
    if(type==="site"&&!practiceOnline())return toast("先打开练习室的无线局域网。");
  }
  for(const step of routine.steps){
    const [type,key]=step.split(":");
    if(type==="app")launch(key);
    if(type==="site")browse(launch("safari"),key);
    if(type==="folder")go(null,key);
    if(type==="file")openItem(key,null);
    if(type==="focus")updatePrefs("focus",key==="on");
    if(type==="theme")updatePrefs("theme",key);
  }
  toast("已运行「"+routine.name+"」");signal("ranWorkflow",index);
}
function siteIcon(key,info,size){
  const page=siteDetails(info.page);
  const active=[...wins.values()].some(win=>win.state.webApp===key);
  const bg=info.gradient||info.color||page?.color||"#4487cf";
  const sym=info.glyph||page?.glyph||"globe";
  const glyph=`<i class="web-symbol" style="background:${bg};width:${size}px;height:${size}px">${icon(sym,size*.57)}</i>`;
  return dockItem("web","webOpen:"+key,info.title,active,size,glyph);
}
function normalBrowser(key){
  const w=launch("safari");
  const page=data.webApps?.[key]?.page;
  if(page)browse(w,page);
  return w;
}
function saveWebsite(w){
  const page=safariPage(w.state);
  if(!siteDetails(page))return toast("先打开一个网页。");
  dialog("添加到程序坞","为这个网页取一个名称。","添加",title=>{
    data.webApps??={};
    const existing=Object.keys(data.webApps).find(k=>data.webApps[k].page===page);
    data.webApps[existing||uid()]={page,title};
    save();drawDock();signal("webApp",page);
  },siteDetails(page,w.state.browser[w.state.slot]).title,"safari");
}
function contactList(){return data.contacts??=[{name:"小满",email:"xiaoman@example.invalid",phone:"",note:"周末旅行的小伙伴"}];}
function contactView(w){
  const s=w.state;
  const list=contactList(),entry=list[s.index??0];
  const side=list.map((person,i)=>button("person:"+i,person.name,"circle-user-round",esc(person.name),"side "+((s.index??0)===i?"current":""))).join("");
  let content=blank("circle-user-round","点击加号新建联系人");
  const controls=button("personNew","新建联系人","plus");
  if(s.person){
    const labels={name:"姓名",phone:"电话",email:"电子邮件",note:"备注"};
    const inputs=Object.entries(labels).map(([key,label])=>`<label>${label}<input data-person="${key}" aria-label="${label}" maxlength="120" value="${esc(s.person[key])}"></label>`).join("");
    content=`<div class="person-edit">${inputs}${button("personCancel","取消","","取消","soft")}${button("personSave","完成","","完成","primary")}</div>`;
  }else if(entry){
    const rows=[["电话",entry.phone],["电子邮件",entry.email],["备注",entry.note]].filter(([,v])=>v).map(([key,value])=>`<p><small>${key}</small>${esc(value)}</p>`).join("");
    content=`<article class="contact-sheet-main"><span>${esc(entry.name.slice(0,1))}</span><h2>${esc(entry.name)}</h2>
      <nav>${button("personMail","撰写练习邮件","mail","邮件","soft")}${button("personEdit","编辑","square-pen","编辑","soft")}${button("personRemove","删除","trash-2","","tool")}</nav>
      ${rows}</article>`;
  }
  return `<div class="split"><aside><div class="titlebar">${traffic()}</div>
    <label class="searchbox">${icon("search",14)}<input data-input="personFilter" aria-label="搜索联系人" placeholder="搜索"></label>${side}</aside>
    <section>${titlebar("所有联系人",controls)}<div class="scroll">${content}</div></section></div>`;
}
const musicLibrary=[
  ["湖边散步","mount",[261.63,329.63,392,523.25,493.88,392,329.63,293.66,220,329.63,392,440,493.88,392,329.63,261.63]],
  ["山的回声","peaks",[293.66,369.99,440,554.37,493.88,440,369.99,277.18,293.66,220,246.94,293.66,369.99,329.63,277.18,220]],
  ["最后一缕阳光","sea",[349.23,440,523.25,659.26,523.25,440,349.23,329.63,293.66,349.23,440,523.25,440,392,349.23,261.63]]
];
let player=null,musicGain=null,musicPan=null,musicTimer=null;
function stopMusic(){
  clearTimeout(musicTimer);
  player?.close();player=null;musicGain=null;musicPan=null;
  if(typeof cleanupRadio==="function"&&typeof radioNowPlaying==="function"&&radioNowPlaying().playing)cleanupRadio();
}
function music(){
  if(player)stopMusic();
  else{
    if(typeof cleanupRadio==="function")cleanupRadio();
    const context=player=new AudioContext();
    musicGain=context.createGain();
    musicPan=context.createStereoPanner();
    updateSoundLevel();musicGain.connect(musicPan).connect(context.destination);
    const notes=musicLibrary[data.track??0][2];
    function playPhrase(){
      if(context!==player)return;
      const base=context.currentTime+.035;
      notes.forEach((frequency,i)=>{
        const time=base+i*.43;
        for(const factor of i%4===0?[1,.5]:[1]){
          const tone=context.createOscillator(),level=context.createGain();
          tone.frequency.value=frequency*factor;
          tone.connect(level).connect(musicGain);
          level.gain.setValueAtTime(0,time);level.gain.linearRampToValueAtTime(factor,time+.025);
          level.gain.exponentialRampToValueAtTime(.001,time+1.25);
          tone.start(time);tone.stop(time+1.3);
        }
      });
      musicTimer=setTimeout(playPhrase,notes.length*430);
    }
    playPhrase();
  }
  if(!pop.hidden&&popupType==="control")controls();
  const w=recent("music");if(w)draw(w);
  signal("musicState",player?"play":"pause");
}
function changeTrack(index,start){
  const wasPlaying=!!player;stopMusic();
  data.track=(index+musicLibrary.length)%musicLibrary.length;save();
  if(wasPlaying||start)music();
  else draw(recent("music"));
}
function musicView(w){
  const isRadio=w?.state?.musicTab==="radio";
  const tabs=`<div class="segments" role="tablist" aria-label="音乐视图">${button("radioTab:library","资料库","music","资料库",isRadio?"":"selected")}${button("radioTab:radio","广播电台","radio","广播电台",isRadio?"selected":"")}</div>`;
  if(isRadio&&typeof radioSectionView==="function"){
    return titlebar("音乐",tabs+button("radioRefresh","刷新电台目录","rotate-cw"))+radioSectionView(w);
  }
  const track=data.track??0,[title,src]=musicLibrary[track];
  return titlebar("音乐",tabs+button("prevMusic","上一首","skip-back")+button("music","播放或暂停",player?"pause":"play")+button("nextMusic","下一首","skip-forward"))+
    `<div class="music-shelf scroll"><section><img src="assets/${src}.webp" alt=""><div><small>${player?"正在播放":"练习室原声"}</small><h2>${title}</h2>
    ${button("music","播放或暂停",player?"pause":"play",player?"暂停":"播放","primary")}</div></section><h3>资料库</h3>
    ${musicLibrary.map(([name,cover],i)=>button("chooseTrack:"+i,name,"",`<img alt="" src="assets/${cover}.webp"><b>${name}</b>${i===track&&player?icon("audio-lines"):""}`,"track")).join("")}</div>`;
}
function workflowAction(action,arg,w){
  const s=w?.state;
  switch(action){
    case "webApp":saveWebsite(w);return true;
    case "webOpen":{
      const entry=data.webApps?.[arg];
      if(!entry)return true;
      if(webUrl(entry.page)&&!onlineWeb&&!(typeof liveAllowed==="function"&&liveAllowed())&&typeof webAppsCommand==="function"){
        return webAppsCommand("waOpenKey",arg,w);
      }
      const page=entry.page;
      const open=[...wins.values()].find(win=>win.state.webApp===arg);
      if(open)restoreWindow(open.id);
      else launch("safari",{another:true,webApp:arg,browser:[safariTab(page)],slot:0,closed:[]});
      signal("webOpen",page);return true;
    }
    case "webRemove":
      for(const win of [...wins.values()])if(win.state.webApp===arg)closeWin(win);
      delete data.webApps[arg];save();drawDock();return true;
    case "browserOpen":normalBrowser(s.webApp);return true;
    case "contactOpen":launch("contacts",{index:Number(arg),person:null});return true;
    case "personNew":
      if(!w)w=launch("contacts");
      w.state.person={name:"",phone:"",email:"",note:""};w.state.creating=true;break;
    case "person":s.person=null;s.index=Number(arg);break;
    case "personCancel":s.person=null;break;
    case "personEdit":s.person={...contactList()[s.index||0]};s.creating=false;break;
    case "personSave":{
      if(!s.person.name.trim())return toast("请填写姓名。");
      if(s.creating){s.index=contactList().length;contactList().push(s.person);}
      else contactList()[s.index||0]=s.person;
      s.person=null;save();signal("contactSaved");break;
    }
    case "personMail":{
      const contact=contactList()[s.index||0];
      launch("mail",{compose:true,reply:false,to:contact.email||contact.name});return true;
    }
    case "personRemove":
      dialog("移除这个联系人？","只删除练习室中的名片。","移除",()=>{contactList().splice(s.index||0,1);s.index=0;draw(w);save();},null,"contacts");
      return true;
    case "prevMusic":case "nextMusic":changeTrack((data.track??0)+(action==="nextMusic"?1:-1),true);return true;
    case "chooseTrack":changeTrack(Number(arg),true);return true;
    case "newWorkflow":
      if(!w)w=launch("shortcuts");
      w.state.editing={name:"",steps:[],color:0};w.state.index=null;break;
    case "editWorkflow":s.index=Number(arg);s.editing=structuredClone(routines()[s.index]);break;
    case "appendAction":s.editing.steps.push(s.options[arg]);break;
    case "dropAction":s.editing.steps.splice(Number(arg),1);break;
    case "raiseAction":
      if(Number(arg)>0){
        const [item]=s.editing.steps.splice(Number(arg),1);s.editing.steps.splice(Number(arg)-1,0,item);
      }
      break;
    case "routineColor":s.editing.color=Number(arg);break;
    case "cancelWorkflow":s.editing=null;break;
    case "saveWorkflow":
      if(!s.editing.name.trim()||!s.editing.steps.length)return toast("为快捷指令命名并添加操作。");
      if(s.index==null)routines().push(s.editing);
      else routines()[s.index]=s.editing;
      s.editing=null;save();signal("savedWorkflow");break;
    case "runWorkflow":runWorkflow(Number(arg));return true;
    default:return false;
  }
  draw(w);return true;
}
document.addEventListener("input",e=>{
  const field=e.target,w=getWin(field);
  if(!w)return;
  if(field.dataset.person)w.state.person[field.dataset.person]=field.value;
  if(field.dataset.input==="routineName")w.state.editing.name=field.value;
  if(["routineFilter","personFilter"].includes(field.dataset.input)){
    for(const btn of $$("aside .side",w.el)){
      btn.hidden=!btn.textContent.toLowerCase().includes(field.value.trim().toLowerCase());
    }
  }
});
