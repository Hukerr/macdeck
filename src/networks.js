"use strict";

const networks=["练习室 Wi-Fi","湖边小屋","码头访客网络","自习室 Wi-Fi","小满的 iPhone"];
const studyNetwork=3;
const hotspotNetwork=4;
const practiceCode="lake2026";
function networkProfiles(){
  return data.networkProfiles??={0:{auto:true},1:{auto:true},2:{auto:false}};
}
function activeNetwork(){
  return data.prefs.wifi?networks.indexOf(data.prefs.networkName):-1;
}
function practiceOnline(){
  return activeNetwork()>=0;
}
function reconnectWifi(){
  const profiles=networkProfiles();
  const candidates=[networks.indexOf(data.prefs.networkName),...Object.keys(profiles).map(Number)];
  const id=candidates.find(i=>profiles[i]?.auto&&i!==hotspotNetwork);
  data.prefs.networkName=networks[id]||"";
}
function chooseNetwork(id){
  if(!networks[id])return;
  const profiles=networkProfiles();
  if(id===studyNetwork&&!profiles[id])return joinStudyWifi();
  if(id===hotspotNetwork&&!data.prefs.bluetooth)return toast("请先打开蓝牙，以便发现附近的个人热点。");
  profiles[id]??={auto:id!==hotspotNetwork};
  updatePrefs("networkName",networks[id]);
  toast("已连接到模拟网络「"+networks[id]+"」");
  signal("wifiConnected",id);
}
function joinStudyWifi(){
  overlay("join-wifi",`<form class="glass device-sheet" role="dialog" aria-label="加入网络">
    <i class="wifi-disc">${icon("wifi",30)}</i><h3>加入「${networks[studyNetwork]}」</h3>
    <p>这是练习网络，请使用示例密码 <b>${practiceCode}</b>。</p>
    <label>密码<input type="password" name="code" required maxlength="40" autocomplete="off"></label>
    <label class="check-line"><input type="checkbox" name="reveal">显示密码</label>
    <small role="alert"></small><footer><button type="button" class="soft" data-do="dismiss">取消</button><button class="primary">加入</button></footer></form>`);
  const form=$("form",shade),field=form.elements.code;
  form.elements.reveal.onchange=e=>{field.type=e.target.checked?"text":"password";};
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    if(field.value!==practiceCode){
      $("[role=alert]",form).textContent="示例密码有误，请留意小写字母和数字。";
      field.select();return;
    }
    networkProfiles()[studyNetwork]={auto:true};
    closeModal();chooseNetwork(studyNetwork);
  };
  field.focus();signal("joinSheet",studyNetwork);
}
function wifiRow(id,details){
  const name=networks[id],active=activeNetwork()===id,known=networkProfiles()[id];
  const hotspot=id===hotspotNetwork;
  const label=active?"已连接":hotspot?"个人热点":known?.auto?"自动加入":"";
  return `<div class="wifi-line"><button data-do="network:${id}" class="network" aria-pressed="${active}">
    <i class="${active?"connected":""}">${icon(hotspot?"smartphone":"wifi",18)}</i>
    <span>${name}${label&&details?`<small>${label}</small>`:""}</span>
    ${active?icon("check",15):id===2||hotspot?"":icon("lock",13)}</button>
    ${details&&known?button("wifiInfo:"+id,name+"详细信息",active?"":"circle-ellipsis",active?"详细信息…":"",active?"device-button":"tool"):""}</div>`;
}
function wifiRows(details=false){
  const profiles=networkProfiles(),active=activeNetwork();
  const ids=networks.map((_,i)=>i).filter(i=>i!==active&&i!==hotspotNetwork);
  const section=(title,list)=>list.length?`<h3>${title}</h3><div class="device-group">${list.map(id=>wifiRow(id,details)).join("")}</div>`:"";
  return (active>=0?`<div class="device-group connected-wifi">${wifiRow(active,details)}</div>`:'<p>尚未连接到网络</p>')+
    (data.prefs.bluetooth&&active!==hotspotNetwork?section("个人热点",[hotspotNetwork]):"")+
    section("已知的网络",ids.filter(id=>profiles[id]))+section("其他网络",ids.filter(id=>!profiles[id]));
}
function wifiSettings(){
  return switcher("wifi","无线局域网")+(data.prefs.wifi?wifiRows(true):"<p>无线局域网已关闭</p>")+
    "<p>这里练习加入、切换和忽略模拟网络。网络状态会影响练习室内的浏览与共享文件夹。</p>";
}
function wifiMenu(){
  controlDetail("wifi",false);
}
function wifiDetails(id,record){
  const profile=networkProfiles()[id];
  if(!profile)return;
  const connected=activeNetwork()===id;
  const tab=record?.tab||"network";
  const items=[["network","无线局域网"],["ip","TCP/IP"],["dns","DNS"]];
  const navigation=items.map(([key,label])=>`<button type="button" class="side ${tab===key?"current":""}" data-network-page="${key}">${label}</button>`).join("");
  overlay("wifi-info",`<form class="glass connection-sheet" role="dialog" data-item="${id}" aria-label="网络详细信息">
    <nav>${navigation}</nav><div><header>${icon("wifi",23)}<b>${esc(networks[id])}</b></header>
    <section data-info="network">
      <label class="setting-line">自动加入此网络<input name="auto" type="checkbox" ${(record?.auto??profile.auto)?"checked":""}></label>
      <label class="setting-line">低数据模式<input name="lowData" type="checkbox" ${(record?.lowData??profile.lowData)?"checked":""}></label>
      <label class="setting-line">专用无线局域网地址<select name="privateAddr">${optionsMarkup([["fixed","固定"],["rotate","轮替"],["off","关闭"]],record?.privateAddr||profile.privateAddr||"fixed")}</select></label>
      <p>打开低数据模式，将暂停练习浏览器自动保存网页快照。</p>
      ${button("wifiForget:"+id,"忽略此网络","","忽略此网络…","danger")}</section>
    <section data-info="ip"><div class="setting-line">配置 IPv4<span>使用 DHCP</span></div>
      <div class="setting-line">IP 地址<span>${connected?"192.0.2."+(12+id):"未连接"}</span></div>
      <div class="setting-line">子网掩码<span>${connected?"255.255.255.0":"—"}</span></div>
      <div class="setting-line">路由器<span>${connected?"192.0.2.1":"—"}</span></div>
      <p>这些地址来自练习室的模拟网络。</p></section>
    <section data-info="dns"><h3>DNS 服务器</h3><div class="setting-line">${connected?"192.0.2.1":"未连接"}</div>
      <p>DNS 服务器负责将网站名称解析为网络地址。</p></section>
    <small role="alert"></small>
    <footer>${connected?button("wifiLeave","断开连接","","断开连接","soft"):""}<span class="grow"></span>
      <button type="button" class="soft" data-do="dismiss">取消</button><button class="primary">好</button></footer></div></form>`);
  const form=$("form",shade),fields=form.elements;
  for(const btn of $$("button[data-do]",form))btn.type="button";
  function selectTab(key){
    for(const item of $$("[data-network-page]",form))item.classList.toggle("current",item.dataset.networkPage===key);
    for(const group of $$("[data-info]",form))group.hidden=group.dataset.info!==key;
    form.dataset.tab=key;
  }
  for(const item of $$("[data-network-page]",form))item.onclick=()=>{
    selectTab(item.dataset.networkPage);signal("networkTab",form.dataset.tab,id);
  };
  form.record=()=>({id,tab:form.dataset.tab,auto:fields.auto.checked,lowData:fields.lowData.checked,privateAddr:fields.privateAddr.value});
  form.onsubmit=e=>{
    e.preventDefault();e.stopPropagation();
    const {auto,lowData,privateAddr}=form.record();
    if((systemTask()==="networkSaved:3"&&auto)||(systemTask()==="networkSaved:4"&&!lowData)){
      selectTab("network");
      $("[role=alert]",form).textContent=id===3?"先取消勾选「自动加入此网络」。":"先打开「低数据模式」。";return;
    }
    Object.assign(profile,{auto,lowData,privateAddr});
    closeModal();refreshSettings();save();signal("networkSaved",id);
  };
  selectTab(tab);signal("networkDetails",id);
}
function networkCommand(action,arg){
  const id=Number(arg);
  switch(action){
    case "network":chooseNetwork(id);break;
    case "wifiInfo":wifiDetails(id);break;
    case "wifiForget":
      dialog("忽略「"+networks[id]+"」？","忽略后，练习室会移除这个网络的自动加入设置。","忽略",()=>{
        delete networkProfiles()[id];
        if(activeNetwork()===id)updatePrefs("networkName","");
        else{refreshSettings();save();}
        signal("networkForgot",id);
      },null,"settings");signal("networkForget",id);break;
    case "wifiLeave":{
      const old=activeNetwork();
      closeModal();updatePrefs("networkName","");signal("networkLeft",old);break;
    }
    default:return false;
  }
  return true;
}
