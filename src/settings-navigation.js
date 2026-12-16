"use strict";

const extraSettings={storage:"储存空间",continuity:"隔空投送与接力",backup:"时间机器",update:"软件更新",loginItems:"登录项与扩展"};
const settingTopics=[
  ["wifi","无线局域网","无线 网络 WiFi WLAN 互联网 热点 宽带 wifi", "toggle:wifi"],
  ["bluetooth","蓝牙","bluetooth 配对 AirPods 耳机 音箱 蓝牙设备","toggle:bluetooth"],
  ["sound","输出与输入","声音 音频 声卡 音响 扬声器 耳机 输出设备 麦克风 输入设备","audioTab:output"],
  ["sound","输入音量","mic 录音 麦克风 输入电平","audioTab:input"],
  ["sound","输出音量","声音 音量 静音 音频","volume"],
  ["sound","提醒声音","系统声音 提示音","alertSound"],
  ["display","显示器分辨率","显示 屏幕 缩放 文字大小 更多空间 分辨率 DPI","displaySize:100"],
  ["display","亮度","背光 屏幕调暗","brightness"],
  ["display","夜览","护眼 夜间模式 色温 蓝光 night shift","nightSettings"],
  ["display","原彩显示","True Tone","toggle:trueTone"],
  ["appearance","外观","主题 深色 浅色 自动 黑暗模式 颜色","theme:dark"],
  ["appearance","图标与小组件","透明 色调 液态玻璃","tone:clear"],
  ["wall","墙纸","背景 壁纸 桌面图片"],
  ["general","通用","时间 时钟 日期 12小时制","toggle:clock12"],
  ["storage","储存空间","存储 容量 硬盘 空间 磁盘 清理"],
  ["about","关于本机","系统版本 电脑 配置"],
  ["update","软件更新","检查更新 新版本 升级 下载 update software","checkUpdates"],
  ["backup","时间机器","time machine 备份 还原"],
  ["continuity","隔空投送与接力","airdrop iPhone 接力 handoff","toggle:handoff"],
  ["control","菜单栏","控制中心 时钟 菜单栏 图标","barMode"],
  ["control","显示电池百分比","电量 菜单栏","toggle:batteryNumber"],
  ["dock","桌面与程序坞","dock 任务栏 自动隐藏 放大","toggle:autoDock"],
  ["dock","台前调度","窗口 分组 stage manager","toggle:stage"],
  ["dock","关闭文稿时要求存储更改","保存 文稿","toggle:askBeforeClosing"],
  ["dock","窗口平铺","分屏 窗口边缘","toggle:tileEdges"],
  ["dock","调度中心","多桌面 空间 mission control","toggle:missionGroups"],
  ["access","辅助功能","无障碍 对比度","toggle:highContrast"],
  ["access","降低透明度","模糊 毛玻璃","toggle:opaque"],
  ["access","减弱动态效果","动画 动效","toggle:reduce"],
  ["access","摇动鼠标指针以定位","光标 鼠标","toggle:shakePointer"],
  ["keyboard","键盘快捷键","按键 热键 服务 截屏 聚焦","keyboardShortcuts"],
  ["keyboard","文本替换","自定义短语 文字输入","managePhrases"],
  ["keyboard","输入法","中文 拼音 键盘"],
  ["pad","触控板","鼠标 手势 轻点","toggle:tap"],
  ["pad","自然滚动","滚动方向 滚轮","toggle:natural"],
  ["notifications","通知","通知中心 横幅 提示 消息 弹窗 预览"],
  ["focus","专注模式","勿扰模式 定时 工作 学习 专心"],
  ["battery","电池","电源 节能 低电量 续航"]
];
function settingsTitle(page){
  return settingsPages[page]?.[0]||extraSettings[page]||"系统设置";
}
function settingsIcon(page){
  const [,glyph,color]=settingsPages[page]||settingsPages.general;
  return `<i style="background:${color}">${icon(glyph,15)}</i>`;
}
function settingsSidebar(page){
  const current=extraSettings[page]?"general":page;
  const rows=Object.keys(settingsPages).map(id=>{
    const group=["general","notifications","keyboard"].includes(id)?" group-start":"";
    return `<button class="side ${id===current?"current":""}${group}" data-do="page:${id}">${settingsIcon(id)}${settingsTitle(id)}</button>`;
  }).join("");
  return `<div class="user"><img src="assets/sea.webp" alt=""><span>练习账户<small>本地练习资料</small></span></div>${rows}`;
}
function settingsLayout(w,page,side,body){
  const nav=`<div class="chrome-group settings-history">
    ${button("settingBack","后退  ⌘[","chevron-left")}${button("settingForward","前进  ⌘]","chevron-right")}</div>`;
  return `<div class="split"><aside><div class="titlebar">${traffic()}</div>
    <label class="searchbox">${icon("search",15)}<input type="search" autocomplete="off" aria-label="搜索设置" data-input="settingFilter" placeholder="搜索" value="${esc(w.state.settingsQuery||"")}"></label>
    <div class="pref-list">${side}</div><div class="preference-results scroll" hidden></div></aside>
    <section>${titlebar(settingsTitle(page),"",nav)}<div class="settings-page" data-settings-page="${page}"><article>${body}</article></div></section></div>`;
}
function settingResults(query){
  const normalize=text=>text.toLowerCase().replace(/[\s-]+/g,"");
  const term=normalize(query);
  if(!term)return [];
  return settingTopics.map(([page,title,words,target],index)=>{
    const caption=normalize(title);
    const rank=caption===term?0:caption.includes(term)?1:normalize(page+" "+words).includes(term)?2:3;
    return {page,title,target,index,rank};
  }).filter(item=>item.rank<3).sort((a,b)=>a.rank-b.rank);
}
function searchSettings(w,value,restoring=false){
  const list=$(".pref-list",w.el),hits=$(".preference-results",w.el);
  const text=value.trim();
  w.state.settingsQuery=value;
  list.hidden=!!text;hits.hidden=!text;
  if(!text){hits.innerHTML="";return;}
  const results=settingResults(text);
  const pages=new Set();
  const items=results.map(({page,title,index},i)=>{
    const action=pages.has(page)?"settingJump:"+index:"page:"+page;
    pages.add(page);
    return `<button class="side ${i===0?"current":""}" data-do="${action}" data-topic="${index}">
      ${settingsIcon(page)}<span>${title}${settingsTitle(page)!==title?"<small>"+settingsTitle(page)+"</small>":""}</span></button>`;
  });
  hits.innerHTML=items.join("")||"<p>找不到匹配的设置</p>";
  if(!restoring)signal("settingsSearch",results[0]?.page,text);
}
function prepareSettingsNavigation(w){
  $("[data-input=settingFilter]",w.el).onfocus=()=>signal("settingsFind");
  $("[data-do=settingBack]",w.el).disabled=!w.state.past?.length&&!w.state.focusEdit&&!w.state.noticeEdit;
  $("[data-do=settingForward]",w.el).disabled=!w.state.nextPages?.length;
  if(w.state.settingsQuery)searchSettings(w,w.state.settingsQuery,true);
  else $(".pref-list .current",w.el)?.scrollIntoView({block:"nearest"});
  if(w.state.page==="sound")updateMicMeter();
}
function rememberSettingsPage(w,page){
  const s=w.state,previous=s.page||"appearance";
  delete s.settingsQuery;
  if(page===previous)return;
  (s.past??=[]).push(previous);s.past=s.past.slice(-50);s.nextPages=[];
  delete s.focusEdit;delete s.noticeEdit;
}
function openSettingsPage(w,page,topic){
  if(!settingsPages[page]&&!extraSettings[page])return;
  if(!w||w.app!=="settings")w=launch("settings",{page});
  else rememberSettingsPage(w,page);
  const s=w.state;
  s.page=page;
  if(page==="sound"&&topic)s.audioTab=topic[3]==="audioTab:input"?"input":"output";
  if(page==="focus")delete s.focusEdit;
  if(page==="notifications")delete s.noticeEdit;
  draw(w);
  if(topic?.[3]){
    const target=$("[data-do='"+topic[3]+"'],[data-input='"+topic[3]+"']",w.el);
    if(target){
      const row=target.closest(".setting-line,.device-heading,.display-sizes")||target;
      row.scrollIntoView({block:"center"});row.classList.add("pref-match");
      setTimeout(()=>row.classList.remove("pref-match"),2300);
    }
  }
  signal("page",page);
  if(topic)signal("settingFound",page,topic[1]);
  save();
}
function travelSettings(w,back){
  const s=w.state;
  if(back&&(s.focusEdit||s.noticeEdit)){
    delete s.focusEdit;delete s.noticeEdit;draw(w);signal("settingBack",s.page);return;
  }
  const past=s.past??=[],next=s.nextPages??=[];
  const page=(back?past:next).pop();
  if(!page)return;
  (back?next:past).push(s.page||"appearance");
  s.page=page;delete s.settingsQuery;
  draw(w);signal(back?"settingBack":"settingForward",page);save();
}
function settingsKey(event,key,cmd){
  const field=$("[data-input=settingFilter]",front.el);
  if(!field)return false;
  if(cmd&&key==="f"){field.select();signal("settingsFind");}
  else if(cmd&&(key==="["||key==="]"))travelSettings(front,key==="[");
  else if(event.target===field&&key==="escape"){
    field.value="";searchSettings(front,"");field.blur();
  }else if(event.target===field&&key==="enter"){
    $(".preference-results .current",front.el)?.click();
  }else if(event.target===field&&["arrowdown","arrowup"].includes(key)){
    const rows=$$(".preference-results button",front.el);
    const index=rows.findIndex(row=>row.classList.contains("current"));
    const next=clamp(index+(key==="arrowdown"?1:-1),0,rows.length-1);
    rows.forEach((row,i)=>row.classList.toggle("current",i===next));
    rows[next]?.scrollIntoView({block:"nearest"});
  }else return false;
  event.preventDefault();return true;
}
function settingsCommand(action,arg,w,el){
  if((action==="page"&&el?.dataset.topic!=null)||action==="settingJump"){
    if(modalType==="spot")closeModal();
    const topic=settingTopics[Number(el?.dataset.topic??arg)];
    if(topic)openSettingsPage(w,topic[0],topic);
  }else if(action==="ccSettings")openSettingsPage(recent("settings")===front?front:null,arg);
  else return false;
  return true;
}
