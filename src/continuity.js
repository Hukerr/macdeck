"use strict";
let handoffText="",handoffUntil=0,pendingShare=[];
const dropReady=()=>data.prefs.wifi&&data.prefs.bluetooth;
const continuityReady=()=>dropReady()&&data.prefs.handoff;
function resetContinuity(){
  handoffText="";
  handoffUntil=0;
  pendingShare=[];
}
function continuitySettings(){
  return switcher("handoff","允许在这台 Mac 和 iCloud 设备之间使用“接力”","在练习室里，Mac 和 iPhone 使用同一个模拟账户。")+
    `<div class="setting-line">隔空投送<div class="segments">${[["none","关闭"],["contacts","仅限联系人"],["everyone","所有人"]].map(([key,label])=>
        button("visibility:"+key,label,"",label,data.prefs.discover===key?"selected":"")).join("")}</div></div>
      <p>开启无线局域网和蓝牙，在访达打开「隔空投送」，把文件拖到附近设备的头像上。</p>
      ${button("dock:phone","iPhone 镜像","smartphone","iPhone 镜像","soft")}`;
}
function nearby(){
  if(!dropReady())return `<div class="nearby-missing">${icon("radio",44)}<h3>隔空投送需要无线局域网和蓝牙</h3>
    ${data.prefs.wifi?"":button("radio:wifi","打开无线局域网","wifi","打开无线局域网","soft")}
    ${data.prefs.bluetooth?"":button("radio:bluetooth","打开蓝牙","bluetooth","打开蓝牙","soft")}</div>`;
  return `<div class="receivers">
    <button data-do="deliver:phone" data-receiver="phone"><img src="assets/sea.webp" alt="">
      <b>我的 iPhone</b><small>我的设备</small></button>
    <button data-do="deliver:friend" data-receiver="friend"><img src="assets/mount.webp" alt="">
      <b>小满</b><small>模拟联系人</small></button></div>`;
}
function dropRoom(){
  const visibility={none:"不允许任何人",contacts:"仅限联系人",everyone:"所有人"};
  return `<div class="drop-room">${nearby()}
    <footer>${icon("radio",29)}<p>将文件拖到头像上，练习隔空投送。</p>
      ${button("visibilityMenu","更改接收选项","",visibility[data.prefs.discover]+" ﹀","soft")}
      ${button("dock:phone","打开模拟设备","smartphone","查看 iPhone","soft")}
      ${button("incoming","练习接收朋友发来的文件","download","练习接收","soft")}</footer></div>`;
}
function shareSheet(ids){
  pendingShare=ids.filter(id=>["text","image","pdf"].includes(data.files[id]?.kind)&&!trashed(id));
  if(!pendingShare.length)return toast("请选择图片或文稿进行共享。");
  const first=data.files[pendingShare[0]];
  overlay("nearby",`<section class="sheet glass">
    <header>${button("dismiss","关闭","x")}<b>隔空投送</b></header>
    <div class="share-preview">${fileArt(pendingShare[0],first,52)}<strong>${esc(first.name)}${pendingShare.length>1?" 等 "+pendingShare.length+" 项":""}</strong></div>
    ${nearby()}<nav class="share-apps">
      ${button("attachFromFinder:mail","添加到模拟邮件","",art("mail",30)+"邮件","soft")}
      ${button("attachFromFinder:notes","添加到备忘录","",art("notes",30)+"备忘录","soft")}
    </nav><small>练习室内的模拟设备</small>
  </section>`);
  signal("shareSheet",pendingShare[0]);
}
function sendToDevice(ids,recipient){
  if(!dropReady())return toast("请先开启无线局域网和蓝牙。");
  const files=ids.map(id=>data.files[id]).filter(f=>f&&["text","image","pdf"].includes(f.kind));
  if(!files.length)return toast("请把图片或文稿拖到设备头像上。");
  if(recipient==="phone"){
    data.phoneFiles??=[];
    const received=files.map(file=>{
      const copy=structuredClone(file);
      delete copy.parent;
      return {...copy,id:uid(),date:Date.now()};
    });
    data.phoneFiles.unshift(...received);
    const phone=recent("phone");
    if(phone){phone.state.screen="files";draw(phone);}
    save();
  }
  pendingShare=[];
  closeModal();
  toast("模拟投送完成，"+(recipient==="phone"?"我的 iPhone":"小满")+" 已接收 "+files.length+" 项。");
  signal("sentDevice",recipient,ids);
}
function handoffIcon(){
  if(!continuityReady()||!data.phoneSite)return "";
  return `<button data-do="continueWeb" data-label="来自 iPhone 的 Safari 浏览器" aria-label="从 iPhone 接力">
    ${art("safari",Math.min(data.prefs.size,45))}<i>${icon("smartphone",14)}</i></button>`;
}
function pasteHandoff(field){
  if(!handoffText||!continuityReady()||Date.now()>handoffUntil||field.readOnly)return false;
  if(!field.matches("textarea,input:not([type]),input[type=text],[contenteditable=true]"))return false;
  insertAtCaret(field,handoffText);
  signal("universalPaste",field.dataset.input);
  return true;
}
document.addEventListener("copy",()=>{handoffText="";});
function phoneFile(id){
  return (data.phoneFiles||[]).find(file=>file.id===id);
}
function phoneHome(){
  const apps=[["photos","照片","photos"],["safari","Safari","safari"],["files","文件","folder"],["notes","备忘录","notes"]];
  return `<div class="iphone-home">
    <div class="phone-date">星期${dayNames[new Date().getDay()]}<strong>${new Date().getDate()}</strong><small>本地模拟设备</small></div>
    <div>${apps.map(([id,name,asset])=>button("phonePage:"+id,name,"",art(asset,47)+name,"mobile-app")).join("")}</div>
  </div>`;
}
function phonePdf(w,file){
  const index=w.state.phonePage||0;
  return `<div class="phone-pdf"><canvas></canvas></div><nav>
    ${button("phonePdf:-1","上一页","chevron-left")}
    <small>第 ${index+1} / ${pdfCount(file)} 页</small>
    ${button("phonePdf:1","下一页","chevron-right")}</nav>`;
}
function phoneView(w){
  const s=w.state;
  const page=s.screen||"home";
  let body;
  if(!dropReady())body=`<div class="phone-offline">${icon("smartphone",39)}<b>无法连接到 iPhone</b>
    <p>请打开无线局域网与蓝牙。</p>${button("control","控制中心","sliders-horizontal","控制中心","soft")}</div>`;
  else if(page==="home")body=phoneHome();
  else if(page==="files"||page==="photos"){
    const rows=(data.phoneFiles||[]).filter(f=>page==="files"||f.kind==="image");
    body=`<article class="phone-files"><h2>${page==="files"?"文件":"照片"}</h2><small>最近收到</small>
    ${rows.map(f=>button("phoneOpen:"+f.id,f.name,"",fileArt(f.id,f,40)+"<span>"+esc(f.name)+"</span>","phone-row")).join("")}
    ${page==="files"?button("phoneOpen:pass","取票码.txt","",art("document",40)+"取票码.txt","phone-row"):button("phoneOpen:walk","森林小径","",fileArt("trees",{kind:"image",src:"trees"},40)+"森林小径","phone-row")}</article>`;
  }else if(page==="file"){
    const f=inPhone(s.selected);
    const preview=f.kind==="pdf"?phonePdf(w,f):f.kind==="image"?`<img src="${imageUrl(f)}" alt="" style="transform:rotate(${f.turn||0}deg)">`:`<pre>${esc(f.text)}</pre>`;
    body=`<article class="phone-doc"><strong>${esc(f.name)}</strong>${preview}
     ${button("returnDrop","发送到练习 Mac","radio","隔空投送到 Mac","soft")}
     ${phoneFile(s.selected)?button("removePhone","从手机移除","trash-2","移除","tool"):""}</article>`;
  }else if(page==="notes"){
    body=`<article><h2>备忘录</h2><textarea aria-label="iPhone 备忘录" data-input="phoneNote">${esc(data.phoneText??"周六 09:30 在湖边码头会合。")}</textarea>
     ${button("phoneCopy","拷贝到通用剪贴板","copy","拷贝","soft")}<p>回到 Mac 的备忘录里，按 Ctrl + V 粘贴。</p></article>`;
  }else if(page==="safari"){
    const id=data.phoneSite||"trip",site=pages[id];
    body=`<article class="phone-browser"><small>${id}.mac</small><img src="assets/${site.hero}.webp" alt=""><h3>${site.sub}</h3>
      <p>${site.body}</p>${button("phoneVisit:"+(id==="trip"?"photo":"trip"),"另一页","",id==="trip"?"摄影手记":"周末旅行","soft")}</article>`;
  }
  return titlebar("iPhone 镜像",button("phonePage:home","主屏幕","layout-grid"))+
    `<div class="phone-shell ${page==="home"&&dropReady()?"show-home":""}"><header><b>${new Date().toTimeString().slice(0,5)}</b><i></i>${icon("wifi",14)}${icon("battery-full",16)}</header>
      <section>${body}</section><button aria-label="主屏幕" data-do="phonePage:home" class="home-bar"></button></div>`;
}
function inPhone(id){
  if(id==="pass")return {kind:"text",name:"取票码.txt",text:"湖畔游船 · 预约信息\n\n出发时间　09:30\n取票码　6328\n\n请在码头出示取票码。"};
  if(id==="walk")return {kind:"image",name:"森林小径.jpg",src:"trees"};
  return phoneFile(id);
}
function continuityAction(action,arg,w){
  switch(action){
    case "shareFile":shareSheet(chosen);break;
    case "deliver":
      if(modalType!=="nearby")toast("从桌面或访达把文件拖到头像上。");
      else sendToDevice(pendingShare,arg);
      break;
    case "radio":
      updatePrefs(arg,true);
      if(modalType==="nearby")shareSheet(pendingShare);
      break;
    case "visibilityMenu":
      menuFor($("[data-do=visibilityMenu]",w.el),[["visibility:none","关闭接收"],["visibility:contacts","仅限联系人"],["visibility:everyone","所有人"]]);break;
    case "visibility":updatePrefs("discover",arg);break;
    case "phonePage":
      w.state.screen=arg;
      if(arg==="safari")data.phoneSite??="trip";
      else delete data.phoneSite;
      draw(w);drawDock();save();signal("phonePage",arg);break;
    case "phoneVisit":data.phoneSite=arg;draw(w);drawDock();save();break;
    case "phoneOpen":
      w.state.phonePage=0;w.state.selected=arg;w.state.screen="file";draw(w);signal("phoneOpen",arg);
      signal("phoneImage",phoneFile(arg)?.src);
      if(phoneFile(arg)?.kind==="pdf")signal("phoneDocument",arg);
      break;
    case "phonePdf":{
      const doc=inPhone(w.state.selected);
      if(doc?.kind!=="pdf")break;
      w.state.phonePage=clamp((w.state.phonePage||0)+Number(arg),0,pdfCount(doc)-1);
      draw(w);save();signal("phonePdf",w.state.phonePage+1);break;
    }
    case "removePhone":
      data.phoneFiles=data.phoneFiles.filter(f=>f.id!==w.state.selected);
      w.state.screen="files";draw(w);save();pruneShots();break;
    case "incoming":case "returnDrop":{
      if(!dropReady()){toast("请先打开无线局域网和蓝牙。");break;}
      if(data.prefs.discover==="none"){
        toast("接收已关闭，可在系统设置的「通用」里打开隔空投送。");return true;
      }
      if(action==="incoming"){
        signal("incoming");
        dialog("隔空投送","小满想要共享照片「码头风景.jpg」。","接受",()=>{
          const id=addFile("downloads","码头风景.jpg","image",{src:"mount"});
          toast("照片已存入「下载」。");
          signal("receive","friend",id);
        },null,"phone");
        $("footer button",shade).textContent="拒绝";
      }else{
        const {name,kind,id:source,...props}=inPhone(w.state.selected);
        const id=addFile("downloads",name,kind,props);
        toast("同账户设备已自动接收，文件位于「下载」。");
        signal("receive",w.state.selected,id);
      }
      break;
    }
    case "continueWeb":{
      const site=data.phoneSite;
      if(!site||!continuityReady())return true;
      const browser=launch("safari");
      if(safariPage(browser.state)!=="home")appAction("snew",null,browser);
      browse(browser,site);
      delete data.phoneSite;drawDock();save();signal("handoff",site);break;
    }
    case "phoneCopy":{
      if(!continuityReady()){toast("请先在「通用」中允许接力。");break;}
      const input=$("textarea",w.el);
      handoffText=input.value.slice(input.selectionStart,input.selectionEnd)||input.value;
      if(!handoffText)return toast("先输入一段文字。");
      handoffUntil=Date.now()+120000;
      recordClip({text:handoffText});toast("已拷贝到练习室的通用剪贴板。");signal("phoneCopy");break;
    }
    default:return false;
  }
  return true;
}
document.addEventListener("input",e=>{
  if(e.target.dataset.input==="phoneNote"){data.phoneText=e.target.value;save();}
});
