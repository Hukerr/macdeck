"use strict";
const catalog={
  units:["实用工具","千米、英里、温度与重量换算","mount","出发前，算一算路程"],
  sketch:["图形与设计","画出旅行路线，随手记下灵感","lake","在湖畔写生"],
  sounds:["音乐","用节拍器练习，找到自己的节奏","trees","带着节奏出发"]
};
function storeView(w){
  const s=w.state;
  const sections=[["discover","发现","compass"],["tools","实用工具","wrench"],["created","创作","paintbrush"],["purchases","已购项目","circle-user-round"]];
  const sidebar=sections.map(([k,label,glyph])=>button("storePage:"+k,label,glyph,label,"side "+((s.page||"discover")===k?"current":""))).join("");
  const filter=app=>s.page==="purchases"?data.purchases?.includes(app):s.page==="tools"?app==="units":s.page==="created"?app!=="units":true;
  const list=Object.keys(catalog).filter(filter);
  const cards=list.map(app=>{
    const installed=isInstalled(app),owned=data.purchases?.includes(app);
    const label=installed?"打开":owned?"重新下载":s.confirm===app?"安装":"获取";
    const action=installed?"dock:"+app:"get:"+app;
    const [category,summary]=catalog[app];
    return `<div class="product" data-product="${app}">
      ${art(app,54)}<div><strong>${nameOf(app)}</strong><small>${summary}</small></div>
      ${button(action,label,owned&&!installed?"cloud-download":"",label,"get-app "+(s.confirm===app?"confirming":""))}</div>`;
  }).join("");
  const featured=list[0],hero=catalog[featured];
  const waSection=typeof webAppStoreSection==="function"?webAppStoreSection(w):"";
  return `<div class="split"><aside>
    <div class="titlebar">${traffic()}</div>
    <label class="searchbox">${icon("search",15)}<input data-input="products" placeholder="搜索" aria-label="搜索 App"></label>${sidebar}
    <small>练习账户 · 本地模拟商店</small></aside><section>${titlebar(sections.find(([k])=>k===s.page)?.[1]||"发现")}
    <div class="scroll products">${hero?`<article style="background-image:linear-gradient(80deg,#0009,transparent),url(assets/${hero[2]}.webp)">
      <small>${hero[0]}</small><h2>${hero[3]}</h2><b>${nameOf(featured)}</b></article>
      ${cards}`:""}${waSection}<div class="no-product" ${cards||waSection?"hidden":""}>${blank("search","没有找到应用","在「发现」中搜索换算、画板或节拍器。")}</div></div>
    </section></div>`;
}
function acquire(w,app){
  const s=w.state;
  if(!practiceOnline())return toast("请在控制中心选择一个无线局域网。");
  if(!data.purchases?.includes(app)&&s.confirm!==app){
    s.confirm=app;
    const btn=$("[data-do='get:"+app+"']",w.el);
    btn.textContent="安装";btn.setAttribute("aria-label","安装");btn.classList.add("confirming");
    return;
  }
  if(isInstalled(app))return;
  checkpoint();
  data.files[installable[app]]={name:nameOf(app),kind:"app",app,parent:"apps",date:Date.now()};
  data.purchases=[...new Set([...(data.purchases||[]),app])];
  delete s.confirm;
  syncFiles();signal("acquire",app);
}
const measures={
  length:["千米","英里",x=>x/1.609344,x=>x*1.609344],
  heat:["摄氏度","华氏度",x=>x*1.8+32,x=>(x-32)/1.8],
  mass:["千克","磅",x=>x/0.45359237,x=>x*0.45359237]
};
function answer(s){
  if(s.input===""||s.input===undefined)return "—";
  const n=measures[s.measure][s.swap?3:2](Number(s.input));
  return String(Number(n.toFixed(5)));
}
const beatTimers=new Map();
function stopBeat(w){
  const current=beatTimers.get(w.id);
  if(!current)return;
  clearInterval(current.timer);
  current.audio.close();
  beatTimers.delete(w.id);
}
function startBeat(w){
  stopBeat(w);
  const audio=new AudioContext();
  let count=0;
  const play=()=>{
    const sound=audio.createOscillator(),gain=audio.createGain();
    sound.frequency.value=count%4?720:1220;
    sound.connect(gain).connect(audio.destination);
    gain.gain.value=soundLevel()/500;
    gain.gain.exponentialRampToValueAtTime(.00001,audio.currentTime+.09);
    sound.start();sound.stop(audio.currentTime+.1);
    $$(".beats i",w.el).forEach((dot,i)=>dot.classList.toggle("lit",i===count%4));
    count++;
  };
  beatTimers.set(w.id,{audio,timer:setInterval(play,60000/w.state.bpm)});
  play();
}
function utilityView(w){
  const s=w.state;
  if(w.app==="units"){
    s.measure??="length";
    const measuresNav=[["length","长度"],["heat","温度"],["mass","重量"]].map(([k,n])=>button("measure:"+k,n,"",n,s.measure===k?"selected":"")).join("");
    const side=s.swap?1:0;
    return titlebar("随行换算")+`<section class="conversion"><nav class="segments">${measuresNav}</nav>
      <label><input type="number" step="any" aria-label="数值" placeholder="0" data-input="conversion" value="${esc(s.input||"")}">${measures[s.measure][side]}</label>
      ${button("swap","交换单位","arrow-down-up")}
      <label><output>${answer(s)}</output>${measures[s.measure][1-side]}</label></section>`;
  }
  if(w.app==="sounds"){
    s.bpm??=96;
    return titlebar("随行节拍器")+`<section class="beat"><div class="beats">${"<i></i>".repeat(4)}</div>
      <output>${s.bpm} BPM</output><input type="range" min="40" max="200" value="${s.bpm}" data-input="tempo" aria-label="速度">
      ${button("beat","播放或暂停",beatTimers.has(w.id)?"pause":"play",beatTimers.has(w.id)?"暂停":"开始","primary")}</section>`;
  }
  s.ink??="#182745";
  const palette=["#182745","#177df5","#f14a49","#fdad2b","#1cac75","#ffffff"];
  return titlebar("随行画板",button("strokeUndo","撤销","undo-2")+button("clearSketch","清空","trash-2"))+
    `<div class="drawing"><canvas width="1100" height="635" aria-label="画板"></canvas></div>
    <nav class="palette">${palette.map(c=>`<button title="${c==="#ffffff"?"橡皮擦":"画笔"}" class="${s.ink===c?"current":""}" data-do="ink:${c}" style="background:${c}"></button>`).join("")}</nav>`;
}
function paint(w){
  const canvas=$("canvas",w.el);
  if(!canvas)return;
  const ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.lineJoin="round";ctx.lineCap="round";
  for(const stroke of data.sketch||[]){
    ctx.strokeStyle=stroke.color;
    ctx.lineWidth=stroke.color==="#ffffff"?31:5;
    ctx.beginPath();
    for(const point of stroke.points)ctx.lineTo(...point);
    ctx.stroke();
  }
}
document.addEventListener("pointerdown",e=>{
  if(!e.target.matches(".drawing canvas")||e.button)return;
  const w=getWin(e.target),r=e.target.getBoundingClientRect();
  const dest=data;
  dest.sketch??=[];
  const line={color:w.state.ink,points:[]};
  dest.sketch.push(line);
  function point(ev){
    if(data!==dest)return;
    line.points.push([Math.round((ev.clientX-r.left)*1100/r.width),Math.round((ev.clientY-r.top)*635/r.height)]);
    paint(w);
  }
  point(e);drag(e,(_,__,ev)=>point(ev),ev=>{point(ev);save();});
});
document.addEventListener("input",e=>{
  const key=e.target.dataset.input,w=getWin(e.target),val=e.target.value;
  if(key==="products"){
    const visible=$$(".product",w.el).filter(el=>{
      const app=el.dataset.product;
      el.hidden=!(app+nameOf(app)+catalog[app].join("")).includes(val.trim().toLowerCase());
      return !el.hidden;
    });
    if(typeof webAppsInput==="function")webAppsInput("products",val,w);
    const visibleWa=$$(".wa-card[data-wa-id]:not([hidden])",w.el).length;
    const hero=$(".products article",w.el);
    if(hero)hero.hidden=!!val;
    $(".no-product",w.el).hidden=visible.length>0||visibleWa>0;
  }
  if(key==="tempo"){
    w.state.bpm=Number(val);$("output",w.el).textContent=val+" BPM";
    if(beatTimers.has(w.id))startBeat(w);
  }
  if(key==="conversion"){
    w.state.input=val;
    $("output",w.el).textContent=answer(w.state);
    if(val!=="")signal("convert");
  }
});
function storeAction(action,arg,w){
  switch(action){
    case "storePage":w.state.page=arg;w.state.confirm=null;break;
    case "get":acquire(w,arg);return true;
    case "measure":w.state.measure=arg;break;
    case "swap":w.state.swap=!w.state.swap;break;
    case "strokeUndo":data.sketch?.pop();save();break;
    case "clearSketch":
      dialog("清空画板？","将清除当前练习画板的全部笔画。","清空",()=>{data.sketch=[];paint(w);save();},null,"sketch");
      return true;
    case "ink":w.state.ink=arg;break;
    case "beat":if(beatTimers.has(w.id))stopBeat(w);else startBeat(w);break;
    default:return false;
  }
  draw(w);return true;
}
