"use strict";

const systemKeyGroups={
  spaces:["调度中心",[
    ["mission","调度中心","F3","⌃↑"],["appWindows","应用程序窗口","Shift+F3","⌃↓"],["desktop","显示桌面","F11","F11"]
  ]],
  spotlight:["聚焦",[
    ["spot","显示聚焦搜索","Ctrl+Space","⌘空格"],["dock:apps","显示应用程序","",""]
  ]],
  screen:["截屏",[
    ["shot:all","将屏幕图片存储为文件","Ctrl+Shift+3","⇧⌘3"],["shot:region","将所选区域的图片存储为文件","Ctrl+Shift+4","⇧⌘4"],
    ["shot:options","截屏和录制选项","Ctrl+Shift+5","⇧⌘5"]
  ]],
  input:["输入法",[["cycleSource","切换输入法","Ctrl+Shift+Space","⌃空格"],["characterPanel","显示表情与符号","Ctrl+Alt+Space","⌃⌘空格"]]]
};
const serviceCatalog=[
  ["serviceNote","使用所选内容新建备忘录"],["serviceText","使用所选内容新建文稿"],["serviceMail","使用所选内容新建邮件"],
  ["serviceFolder","在文件夹位置新建终端窗口"],["servicePath","拷贝完整路径"]
];
const appKeyMenus={
  any:[["min","最小化"],["appWindows","显示所有窗口"],["learn:keys","快捷键速查"],["learn:catalog","课程目录"]],
  finder:[["newfolder","新建文件夹"],["showOptions","查看显示选项"],["info","显示简介"],["smart","新建智能文件夹"],
    ["toolbarEdit","自定义工具栏…"],["quickSlideshow","播放幻灯片"],["connectServer","连接服务器…"],["finderPrefs","设置…"],["startSearch","查找"],["goto","前往文件夹…"]],
  text:[["openDoc","打开…"],["copyDoc","复制"],["saveas","存储为…"],["findText","查找与替换…"],["revertDoc","复原到…"],["fonts","显示字体"],["textLink","添加链接…"]],
  notes:[["newnote","新建备忘录"],["noteTable","插入表格"],["noteLink","添加链接…"],["checkNote","核对清单"],["noteDuplicate","复制备忘录"],["noteSearch:all","搜索所有备忘录"]],
  safari:[["snew","新建标签页"],["overview","显示所有标签页"],["safariWindow:private","新建无痕浏览窗口"],["browserDownloads","显示下载项"],
    ["readlater","添加到阅读列表"],["browserSettings","设置…"],["spanel:bookmarks","显示书签"]],
  mail:[["compose","新建邮件"],["attachFile","附加文件…"],["saveMail","存储草稿"]],
  calendar:[["newPlanGroup","新建日历…"],["planSearch","查找…"]],reminders:[["addtask","新提醒事项"],["newPlanGroup","添加列表…"]],
  preview:[["openDoc","打开…"],["pdfFind","查找…"],["pdfSave","存储"]]
};
const keyGroups={...systemKeyGroups,services:["服务",serviceCatalog],applications:["App 快捷键",[]]};
function keyLabel(combo){
  if(!combo)return "无";
  const symbols={Ctrl:"⌘",Alt:"⌥",Shift:"⇧",Space:"空格",Backspace:"⌫",Enter:"↩",ArrowLeft:"←",ArrowRight:"→",ArrowDown:"↓",ArrowUp:"↑"};
  return combo.split("+").reverse().slice(1).map(part=>symbols[part]||part).join("")+(symbols[combo.split("+").at(-1)]||combo.split("+").at(-1));
}
function physicalCombo(e){
  if(["Control","Shift","Alt","Meta"].includes(e.key))return "";
  let name=e.key;
  if(e.code==="Space"||name===" ")name="Space";
  else if(/^Key[A-Z]$/.test(e.code))name=e.code.slice(3);
  else if(/^Digit\d$/.test(e.code))name=e.code.slice(5);
  else if(name.length===1)name=name.toUpperCase();
  return [e.ctrlKey||e.metaKey?"Ctrl":"",e.altKey?"Alt":"",e.shiftKey?"Shift":"",name].filter(Boolean).join("+");
}
function originalKeys(){
  return Object.entries(systemKeyGroups).flatMap(([group,[,items]])=>items.map(([action,label,combo,mac])=>({group,action,label,combo,mac})));
}
function assignedKeys(){
  return originalKeys().map(row=>{
    const saved=data.systemKeys?.[row.action];
    return {...row,combo:saved?.combo??row.combo,enabled:saved?.enabled!==false};
  });
}
function keyCaption(action,defaultLabel){
  const custom=data.appKeys?.find(row=>row.action===action&&[active,"any"].includes(row.app));
  if(custom)return keyLabel(custom.combo);
  const record=data.systemKeys?.[action];
  if(!record)return defaultLabel;
  if(!record.enabled)return "";
  return record.combo?keyLabel(record.combo):defaultLabel;
}
function keySettingsPanel(group="spaces"){
  const [name,items]=keyGroups[group];
  const tabs=Object.entries(keyGroups).map(([id,[label]])=>button("keyGroup:"+id,label,"",label,"side "+(id===group?"current":""))).join("");
  let rows="";
  if(group==="applications"){
    rows=(data.appKeys||[]).map((rule,i)=>`<div class="binding-line">
      <span>${esc(rule.label)}<small>${rule.app==="any"?"所有应用程序":esc(nameOf(rule.app))}</small></span>
      ${button("editAppKey:"+i,"编辑快捷键","",esc(keyLabel(rule.combo)),"key-chord")}
      ${button("dropAppKey:"+i,"移除快捷键","minus")}</div>`).join("")||
      `<p class="key-empty-list">点下方的加号，为菜单命令指定快捷键。</p>`;
  }else if(group==="services"){
    rows=items.map(([id,label])=>`<label class="binding-line">
      <input type="checkbox" data-service="${id}" ${data.disabledServices?.includes(id)?"":"checked"}>${label}</label>`).join("");
  }else{
    rows=assignedKeys().filter(rule=>rule.group===group).map(rule=>{
      const original=items.find(item=>item[0]===rule.action);
      const title=rule.combo===original[2]?rule.mac:keyLabel(rule.combo);
      return `<div class="binding-line">
        <input type="checkbox" aria-label="${esc(rule.label)}" data-system-key="${rule.action}" ${rule.enabled?"checked":""}>
        <span>${esc(rule.label)}<small>${esc(rule.combo.split("+").join(" + "))}</small></span>
        ${button("editSystemKey:"+encodeURIComponent(rule.action),"更改快捷键","",esc(title||"添加"),"key-chord")}</div>`;
    }).join("");
  }
  overlay("key-settings",`<section class="glass shortcuts-sheet" role="dialog" aria-label="键盘快捷键" data-group="${group}">
    <nav>${tabs}</nav><section><h3>${name}</h3><div class="bindings scroll">${rows}</div>
    ${group==="applications"?button("editAppKey:new","添加 App 快捷键","plus"):""}
    <footer>${button("defaultKeys","恢复默认","","恢复默认","soft")}<span class="grow"></span>
    ${button("dismiss","完成","","完成","primary")}</footer></section></section>`);
  for(const box of $$("[data-system-key]",shade))box.onchange=()=>{
    const id=box.dataset.systemKey;
    const existing=data.systemKeys?.[id];
    (data.systemKeys??={})[id]={...existing,enabled:box.checked};
    save();signal("systemKeyOn",id,box.checked);
  };
  for(const box of $$("[data-service]",shade))box.onchange=()=>{
    const ids=new Set(data.disabledServices||[]);
    if(box.checked)ids.delete(box.dataset.service);else ids.add(box.dataset.service);
    data.disabledServices=[...ids];save();signal("serviceEnabled",box.dataset.service,box.checked);
  };
  signal("shortcutPanel",group);
}
function checkBinding(combo,app,action,editingIndex){
  const end=combo.split("+").at(-1);
  if(!combo||!(/^[A-Z0-9]$/.test(end)||/^F(?:[1-9]|1[0-2])$/.test(end)||["Space","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(end))){
    return "请用字母、数字、方向键、空格或功能键。";
  }
  if(!combo.includes("Ctrl+")&&!/^F\d+$/.test(end))return "请按住 Ctrl，再按其他键。";
  const otherSystem=[...assignedKeys(),...originalKeys()].find(rule=>rule.action!==action&&rule.combo===combo);
  if(otherSystem)return "这个组合已用于「"+otherSystem.label+"」。";
  const same=(data.appKeys||[]).find((rule,index)=>index!==editingIndex&&(!app||app==="any"||rule.app==="any"||rule.app===app)&&
    (rule.combo===combo||rule.action===action));
  if(same)return "「"+same.label+"」已分配快捷键，请选用其他组合。";
  const system=originalKeys().find(rule=>rule.action===action);
  if(system?.combo===combo)return "";
  if(["F6","F10","F4"].includes(end)||/^Ctrl\+(?:[A-Z1-9]$|Arrow)/.test(combo)||
    /^Ctrl\+Shift\+(?:[ABCDGHIKNOPQRSTUWZ]$|Arrow)/.test(combo)||/^Ctrl\+Alt\+(?:[ACDFHILMNPQTVWY0-9]$|Arrow)/.test(combo)||combo==="Ctrl+Alt+Shift+T"){
    return "练习室已将这个组合用于其他操作，请换一个。";
  }
  return "";
}
function editKeyBinding(id,appMode,snapshot){
  const index=appMode?Number(id):-1;
  const current=appMode?data.appKeys?.[index]:assignedKeys().find(rule=>rule.action===id);
  const group=appMode?"applications":current.group;
  let app=snapshot?.app||current?.app||"finder";
  let action=snapshot?.action||current?.action||appKeyMenus[app][0][0];
  let combo=snapshot?.combo??current?.combo??"";
  const apps=Object.keys(appKeyMenus).map(key=>[key,key==="any"?"所有应用程序":nameOf(key)]);
  const setup=appMode?`<label>应用程序<select name="app">${optionsMarkup(apps,app)}</select></label>
    <label>菜单标题<select name="command">${optionsMarkup(appKeyMenus[app],action)}</select></label>`:"";
  overlay("edit-key",`<form class="glass sheet" role="dialog"><h3>${appMode?"App 快捷键":esc(current.label)}</h3>
    ${setup}<label>键盘快捷键<input class="key-input" readonly aria-label="键盘快捷键" placeholder="点按这里，再按组合键"></label>
    <small class="key-details"></small><p role="alert"></p>
    <footer>${button("keyGroup:"+group,"取消","","取消","soft")}<button class="primary">${appMode&&!current?"添加":"完成"}</button></footer></form>`);
  const form=$("form",shade),field=$(".key-input",form),error=$("[role=alert]",form);
  $("button[data-do]",form).type="button";
  form.record=()=>({id,appMode,app,action,combo});
  function update(){
    field.value=combo?keyLabel(combo):"";
    $(".key-details",form).textContent=combo?"本机按键　"+combo.split("+").join(" + "):"例如按住 Ctrl 和 Shift，再按 Y。";
    error.textContent=combo?(checkBinding(combo,appMode?app:"",action,index)||documentBindingFeedback(app,action,combo)):"";
    $(".primary",form).disabled=!!error.textContent||!combo;
    if(combo&&!error.textContent)signal("keyRecorded",combo,true);
  }
  if(appMode){
    form.elements.app.onchange=e=>{
      app=e.target.value;action=appKeyMenus[app][0][0];
      form.elements.command.innerHTML=optionsMarkup(appKeyMenus[app],action);update();
    };
    form.elements.command.onchange=e=>{action=e.target.value;update();field.focus();};
  }
  field.record=key=>{combo=key;update();};
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    update();
    if($(".primary",form).disabled)return;
    if(appMode){
      const label=appKeyMenus[app].find(row=>row[0]===action)[1];
      data.appKeys??=[];
      data.appKeys[current?index:data.appKeys.length]={app,action,label,combo};
    }else (data.systemKeys??={})[action]={enabled:true,combo};
    save();keySettingsPanel(group);signal("assignedKey",action,combo);
  };
  update();field.focus();signal("keyEditor",group);
}
function keyPreferencesAction(action,arg){
  if(action==="keyboardShortcuts")keySettingsPanel();
  else if(action==="keyGroup")keySettingsPanel(arg);
  else if(action==="editAppKey")editKeyBinding(arg,true);
  else if(action==="editSystemKey")editKeyBinding(decodeURIComponent(arg),false);
  else if(action==="dropAppKey"){
    const [removed]=data.appKeys.splice(Number(arg),1);
    save();keySettingsPanel("applications");signal("removedKey",removed?.action);
  }else if(action==="defaultKeys"){
    const group=$(".shortcuts-sheet",shade).dataset.group;
    if(group==="applications")data.appKeys=[];
    else if(group==="services")data.disabledServices=[];
    else if(data.systemKeys)for(const [id] of keyGroups[group][1])delete data.systemKeys[id];
    save();keySettingsPanel(group);signal("resetKeys",group);
  }else return false;
  return true;
}
window.addEventListener("keydown",e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(modalType==="edit-key"){
    if(e.key==="Escape"){
      e.preventDefault();e.stopImmediatePropagation();
      const record=$("form",shade).record();
      keySettingsPanel(record.appMode?"applications":assignedKeys().find(item=>item.action===record.id)?.group);return;
    }
    if(e.target.matches(".key-input")&&e.key!=="Tab"){
      e.preventDefault();e.stopImmediatePropagation();
      if(e.key==="Enter"){$("form",shade).requestSubmit();return;}
      const combo=physicalCombo(e);
      if(combo&&!e.repeat)e.target.record(combo);
    }
    return;
  }
  if(modalType||!board.hidden||popupType||(!data.appKeys?.length&&!data.systemKeys))return;
  const combo=physicalCombo(e);
  if(!combo)return;
  const appRule=data.appKeys?.find(rule=>[active,"any"].includes(rule.app)&&rule.combo===combo);
  const system=Object.entries(data.systemKeys||{}).find(([,entry])=>entry.enabled&&entry.combo===combo);
  const hidden=originalKeys().find(rule=>data.systemKeys?.[rule.action]&&(rule.combo===combo||rule.action==="spot"&&combo==="F4")&&
    (!data.systemKeys[rule.action].enabled||data.systemKeys[rule.action].combo&&data.systemKeys[rule.action].combo!==combo));
  if(!appRule&&!system&&!hidden)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(appRule){
    const menu=Object.keys(menuTitles()).flatMap(type=>menus(type)).find(row=>row?.[0]===appRule.action);
    if(menu?.[3]||!front&&!["newfolder","goto","startSearch","finderPrefs","connectServer","browserSettings","learn:catalog","learn:keys","appWindows"].includes(appRule.action)){
      toast("当前窗口暂时无法使用「"+appRule.label+"」。");return;
    }
    if(!front&&active==="finder"&&appRule.action==="startSearch")launch("finder");
    route(appRule.action);
    signal("customCommand",appRule.action,combo);
  }else if(system){
    if(system[0]==="cycleSource")cycleSource();
    else route(system[0]);
    signal("customCommand",system[0],combo);
  }
},true);

function selectedServiceText(){
  const w=front;
  if(!w||modalType)return "";
  const field=document.activeElement;
  if(w.el.contains(field)&&field.matches("textarea,input:not([type]),input[type=text],input[type=search]")){
    return field.value.slice(field.selectionStart,field.selectionEnd);
  }
  const sel=getSelection();
  if(sel.rangeCount&&w.el.contains(sel.anchorNode)&&w.el.contains(sel.focusNode))return sel.toString();
  return "";
}
function serviceItems(){
  const text=selectedServiceText(),files=active==="finder"&&chosen.length>0;
  const entries=serviceCatalog.filter(([id])=>!data.disabledServices?.includes(id)).map(([id,label])=>{
    const folder=id==="serviceFolder",path=id==="servicePath";
    const available=folder?files&&chosen.length===1&&virtualItem(chosen[0])?.kind==="folder":path?files:!!text;
    return [id,label,"",!available];
  });
  return [...entries,null,["keyGroup:services","服务设置…"]];
}
function runService(action){
  if(!serviceCatalog.some(row=>row[0]===action))return false;
  if(data.disabledServices?.includes(action))return true;
  const text=selectedServiceText();
  if(action==="serviceFolder"&&active==="finder"&&virtualItem(chosen[0])?.kind==="folder"){
    const cwd=chosen[0];
    launch("terminal",{another:true,sessions:[terminalSession(cwd)],current:0});
    signal("performedService",action,cwd);return true;
  }
  if(action==="servicePath"&&active==="finder"){copyFilePath(chosen);signal("performedService",action);return true;}
  if(!text)return true;
  if(action==="serviceText"){
    const w=launch("text",{another:true,body:text});
    $(".editor",w.el).focus();
  }else if(action==="serviceNote"){
    const w=launch("notes");newNote(w);insertAtCaret($(".editor",w.el),text);
  }else if(action==="serviceMail"){
    const w=launch("mail");writeMail(w);
    insertAtCaret($(".compose textarea",w.el),text);
    $(".compose input",w.el).focus();
  }
  signal("performedService",action,text);return true;
}

