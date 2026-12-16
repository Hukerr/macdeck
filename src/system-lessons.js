"use strict";

const settingsStart=["open:settings","点程序坞里的齿轮，打开系统设置。","dock:settings"];
const openControlStep=["controls","点菜单栏右边的双开关，展开控制中心。","control"];
const enterNetworkSettings=[settingsStart,["page:wifi","在左边点「无线局域网」。","page:wifi"]];
const enterBluetooth=[settingsStart,["page:bluetooth","选择左边的「蓝牙」。","page:bluetooth"]];
const connectHeadphones=["connectedDevice:pods","在「附近的设备」里找到 AirPods，点右侧的「连接」。","deviceConnect:pods"];
const audioSettingsStep=["page:sound","选择左边的「声音」。","page:sound"];
const displayStart=[settingsStart,["page:display","点左侧的「显示器」。","page:display"]];
const notificationStart=[settingsStart,["page:notifications","选左侧的「通知」。","page:notifications"]];
const systemLessons=[
  [16,"找设置，直接搜动作","settings","手指往上推，页面却朝陌生的方向跑。用系统设置的搜索框找到滚动方向。",[
    settingsStart,
    ["settingsFind","按 Ctrl + F，或者单击左上方的搜索框。","[data-input=settingFilter]"],
    ["settingsSearch:pad","输入「自然滚动」。","[data-input=settingFilter]"],
    ["settingFound:pad","按回车，看看蓝框标出的设置。",".preference-results [data-do='page:pad']"],
    ["pref:natural","关掉「自然滚动」。","toggle:natural"],
    ["padScroll","在右侧灰色触控板上，按住鼠标向上拖一小段。",".pad-surface"],
    ["settingBack:appearance","按 Ctrl + [ 返回上一页。","settingBack"],
    ["settingForward:pad","按 Ctrl + ] 回到触控板。","settingForward"]
  ],"自然滚动开启时，内容跟着手指移动。习惯 Windows 鼠标滚轮的方向时，可以先关闭试试。"],
  [16,"车厢里的两副耳机","settings","小满把耳机借给你，明早通勤要用。先配对，再给这副耳机改个一眼能认出的名字。",[
    ...enterBluetooth,connectHeadphones,
    ["deviceInfo:pods","耳机已经移到「我的设备」。点它右侧圆圈里的 i。","deviceInfo:pods"],
    ["savedDevice:pods","名称改成「通勤耳机」，点「完成」。",".device-info [name=accessory]"],
    audioSettingsStep,
    ["audioOut:speakers","在输出列表里点「MacBook 扬声器」。","audioOut:speakers"],
    ["audioOut:pods","再选「通勤耳机」，观察蓝色对勾。","audioOut:pods"]
  ],"蓝牙页决定连着哪些设备。声音页的对勾告诉你声音送往哪里。下次耳机连上却没声，先查这个对勾。"],
  [16,"别让音乐在车里外放","music","列车刚进站，想听一小段旅行配乐。先看清输出设备，再按播放。",[
    openControlStep,
    ["expandedControl:bluetooth","点蓝牙圆钮右下角的小箭头，展开设备列表。","ccPane:bluetooth"],
    ["connectedDevice:pods","点「小满的 AirPods Pro」连接耳机。","deviceConnect:pods"],
    ["controls","点左上角返回箭头。","controlBack"],
    ["expandedControl:sound","点音量滑杆上方的「声音」。","ccPane:sound"],
    ["audioOut:pods","确认 AirPods 是输出设备，点一下这副耳机。","audioOut:pods"],
    ["pref:volume","把输出音量拖到 30% 以下。","#pop [data-input=volume]"],
    ["controls","点返回箭头，回到控制中心。","controlBack"],
    ["musicState:play","点右上方封面下面的播放三角。","#pop [data-do=music]","试听来自这台 Windows 电脑，耳机是练习设备。"],
    ["musicState:pause","点同一位置暂停。","#pop [data-do=music]","如果重新进入时音乐已停，点播放后再点一次暂停。"]
  ],"控制中心里，点图标可以开关功能，点名称或小箭头可以继续选择设备。模拟的每个输出设备还会记住自己的音量。"],
  [16,"听得见，为什么对方听不见","settings","要开视频会议了。戴耳机听，用电脑麦克风说，把输入和输出分开选。",[
    ...enterBluetooth,connectHeadphones,audioSettingsStep,
    ["audioTab:input","点右上方的「输入」。","audioTab:input"],
    ["audioIn:builtInMic","点「MacBook 麦克风」。","audioIn:builtInMic"],
    ["pref:micLevel","把输入音量拖到四分之三以上，观察模拟电平条。","[data-input=micLevel]"],
    ["audioTab:output","回到「输出」，确认耳机旁仍有对勾。","audioTab:output"]
  ],"输入管别人听到什么，输出管你听到什么。练习电平使用模拟声音，可以放心反复切换。"],
  [16,"第一次加入自习室网络","settings","桌牌上写着网络名和密码。你可以从菜单栏加入，再去系统设置看看接到的地址。",[
    ["expandedControl:wifi","点菜单栏右边的无线局域网图标。","wifi"],
    ["joinSheet:3","在「其他网络」里选「自习室 Wi-Fi」。","network:3"],
    ["wifiConnected:3","输入桌牌上的示例密码 "+practiceCode+"，按回车。",".join-wifi [name=code]"],
    ...enterNetworkSettings,
    ["networkDetails:3","点自习室网络旁的「详细信息…」。","wifiInfo:3"],
    ["networkTab:ip","点「TCP/IP」，找到 IP 地址。","[data-network-page=ip]"],
    ["networkTab:network","点左上方的「无线局域网」。","[data-network-page=network]"],
    ["networkSaved:3","取消勾选「自动加入此网络」，点「好」。",".wifi-info [name=auto]"]
  ],"离开自习室前，取消自动加入就能保留这条记录，下次由你决定什么时候连接。这里的地址和密码都属于练习网络。"],
  [16,"扇形图标亮着，网页却打不开","safari","练习网络正在换线路。试试只断开当前连接，体验一下无线局域网开着却离线的情况。",[
    ...enterNetworkSettings,
    ["networkDetails:0","点「练习室 Wi-Fi」旁的「详细信息…」。","wifiInfo:0"],
    ["networkLeft:0","点击左下角「断开连接」。","wifiLeave"],
    ["open:safari","打开 Safari 浏览器。","dock:safari"],
    ["browse:trip","在地址栏输入 trip.mac，按回车看看提示。",".front .address"],
    ["expandedControl:wifi","点菜单栏的无线局域网图标。","wifi"],
    ["wifiConnected:1","选中已知网络「湖边小屋」。","network:1"],
    ["readlater:trip","攻略出现了，按 Ctrl + Shift + D 加入阅读列表。","bar:favorites"]
  ],"开关控制无线功能，网络名旁的对勾代表连接。现在回到宿舍，你也能分辨是开关关了，还是还没选网络。"],
  [16,"告别一次性的访客网络","settings","码头的访客网只用一天。先试试切过去，再从已知网络里把它移除。",[
    ...enterNetworkSettings,
    ["wifiConnected:2","在已知网络里点「码头访客网络」。","network:2"],
    ["networkDetails:2","点当前网络的「详细信息…」。","wifiInfo:2"],
    ["networkForget:2","点「忽略此网络…」。","wifiForget:2"],
    ["networkForgot:2","确认忽略这一个网络。",".dialog .primary"],
    ["wifiConnected:0","选「练习室 Wi-Fi」恢复连接。","network:0"]
  ],"断开会保留熟悉的网络。忽略会清掉这条网络的加入记录，它现在回到了「其他网络」里。"],
  [16,"借一会儿手机的网","phone","船刚离开码头，岸上的无线网变弱了。用控制中心切到模拟 iPhone 热点，再回到原来的网络。",[
    openControlStep,
    ["expandedControl:wifi","点「无线局域网」文字旁的小箭头。","ccPane:wifi"],
    ["wifiConnected:4","在「个人热点」里点「小满的 iPhone」。","network:4"],
    ...enterNetworkSettings,
    ["networkDetails:4","点手机热点右侧的「详细信息…」。","wifiInfo:4"],
    ["networkSaved:4","勾选「低数据模式」，点「好」。",".wifi-info [name=lowData]"],
    ["wifiConnected:0","到岸了，改连「练习室 Wi-Fi」。","network:0"]
  ],"控制中心可以快速换网络。下次用手机流量时，可以在这个网络自己的设置中打开低数据模式。"],
  [16,"想多看几行，又怕字太小","settings","两张清单并排放有点挤。调一调显示面积，找到看得舒服的大小。",[
    ...displayStart,
    ["scaleSet:90","点默认右边一格的 Aa，让桌面容下更多内容。","displaySize:90"],
    ["scaleSet:100","点中间的「默认」，回到原来的比例。","displaySize:100"],
    ["pref:trueTone","打开「原彩显示」，留意白色部分的变化。","toggle:trueTone"],
    ["pref:brightness","把亮度拖到一半左右。","[data-input=brightness]"]
  ],"显示缩放会一起改变菜单、窗口和文字的大小。练习室里的亮度和原彩效果只作用于模拟桌面。"],
  [16,"睡前读书的暖色屏幕","settings","夜车上准备读完最后一章。让屏幕每晚十点开始变暖，第二天早上七点恢复。",[
    ...displayStart,
    ["nightPanel","点页面下方的「夜览…」。","nightSettings"],
    ["nightSchedule","把「定时」改成「自定」，检查从 22:00 到 07:00。",".night-settings select"],
    ["nightLevel","勾选手动启用，把色温往较暖一侧拖到四分之三以上。",".night-settings [name=level]"],
    ["nightConfigured:true","点击「完成」保存。",".night-settings .primary"],
    openControlStep,
    ["expandedControl:display","点亮度条上方的「显示器」。","ccPane:display"],
    ["nightChanged:false","点一下「夜览」，临时切回正常颜色。","nightQuick"]
  ],"夜览能跨过午夜。控制中心可以临时开关，原先设定的下一段定时依然有效。"],
  [16,"还剩一站，带着电脑走","settings","电源插座要留给同伴了。让 Mac 在使用电池时节电，再把电量百分比放到菜单栏。",[
    settingsStart,["page:battery","选择「电池」。","page:battery"],
    ["pref:lowPower","在低电量模式里选「仅使用电池时」。","[data-input=lowPower]"],
    ["pref:unplugged","打开「模拟拔掉电源适配器」，观察亮度。","toggle:unplugged"],
    ["pref:batteryNumber","打开「在菜单栏显示百分比」。","toggle:batteryNumber"],
    ["batteryPanel","点顶部菜单栏的电池图标，看一眼供电状态。","battery"]
  ],"电池菜单可以查看当前电源。练习室用屏幕稍微变暗来演示低电量模式。"],
  [16,"安静一小时，别错过会议","settings","接下来一小时要写报告，只想收到日历和提醒事项的横幅。",[
    openControlStep,["expandedControl:focus","点专注模式旁的箭头。","ccPane:focus"],
    ["focusLengths:work","点「工作」这一行最右侧的箭头。","focusLength:work"],
    ["focusChanged:work","选择「1 小时」。","focusHour:work"],
    ["page:focus","点下方的「专注模式设置…」。","ccSettings:focus"],
    ["focusEdit:work","打开「工作」。","editFocus:work"],
    ["focusAllow:reminders","在允许通知的 App 里勾选「提醒事项」。","[data-focus-app=reminders]"],
    ["focusChanged:off","报告写好了，点页面右上方的「关闭」。","chooseFocus:work"]
  ],"工作模式可以给某些 App 留一条通道。选一小时会自动结束，提前完成时也可以手动关闭。"],
  [16,"工作日自动进入专注","settings","从明天起，每个工作日上午都想安静读书。把这段时间交给系统来记。",[
    settingsStart,["page:focus","选择「专注模式」。","page:focus"],
    ["focusEdit:personal","点「个人」。","editFocus:personal"],
    ["focusTimer:personal","点「添加定时…」。","scheduleFocus:personal"],
    ["focusSchedule:personal","保留周一至周五，开始设为 09:00，结束改成 11:00，点「完成」。",".focus-time [name=end]"],
    ["focusTimer:personal","再点刚设好的「09:00 – 11:00」。","scheduleFocus:personal"],
    ["deletedTimer:personal","点「删除定时」，把这个练习安排撤回。","deleteFocusTime:personal"]
  ],"勾选的星期决定哪几天启用。夜班如果跨过了零点，起始那天就是安排生效的星期。"],
  [16,"投屏时，藏好来信标题","mail","马上要把屏幕给别人看。希望能看到来信提醒，又想把具体内容藏起来。",[
    ...notificationStart,
    ["noticeEdit:mail","选择「邮件」。","noticeEdit:mail"],
    ["noticeOption:previews","关闭「显示预览」。","noticeToggle:previews"],
    ["notifications","点菜单栏最右侧的时间。","notifications"],
    ["noticeExpanded:mail","点邮件通知右侧的数字，展开两封来信。","noticeGroup:mail"],
    ["noticeCleared:mail","鼠标移到第一封邮件上，点左上角的 × 清除这一条。","clearNotice:mail|0"],
    ["open:mail","点程序坞的「邮件」，看看刚才的信还在不在。","dock:mail"]
  ],"隐藏预览可以让旁人看不见标题。清掉一条通知后，来信仍然保留在收件箱。"],
  [16,"给提醒多留几秒","reminders","有时候还没看清横幅，它就已经消失了。试试让提醒一直待到自己处理。",[
    ...notificationStart,["noticeEdit:reminders","点「提醒事项」。","noticeEdit:reminders"],
    ["bannerStyle:persistent","把横幅样式改成「持续」。","[data-input=bannerStyle]"],
    ["sampleBanner","点「试发一条提醒」。","testBanner:reminders"],
    ["finishSample","点横幅里的「完成」，勾掉这个任务。","finishBanner"],
    ["open:reminders","打开提醒事项。","dock:reminders"]
  ],"持续横幅会等你处理。刚才点的「完成」已经让那项任务打上了对勾。"],
  [16,"把常用开关搬到手边","settings","会议中经常要换耳机。把声音放上菜单栏，试着直接点开，再练习移除。",[
    openControlStep,["expandedControl:sound","点音量滑杆上方的「声音」。","ccPane:sound"],
    ["controlPin:sound","点右上角的图钉，固定到菜单栏。","pinControl:sound"],
    ["expandedControl:sound","在菜单栏找到新出现的小喇叭，点开它。","statusPane:sound"],
    ["page:sound","点「声音设置…」。","ccSettings:sound"],
    ["page:control","选左侧的「菜单栏」。","page:control"],
    ["pref:showSound","关掉「在菜单栏中显示声音」，看看喇叭图标消失了没有。","toggle:showSound"]
  ],"需要时从控制中心固定，菜单栏拥挤时再去系统设置精简。你也可以按住 Ctrl 把图标往下拖出菜单栏。"]
];
function systemTask(){
  if(!training||training.restoring||challengeActive()||lessons[training.index][0]!==16)return "";
  return lessons[training.index][4][training.step]?.[0]||"";
}
function validSystemStep(event,value,context){
  const p=data.prefs;
  if(event==="settingsSearch")return context.includes("自然滚动");
  if(event==="settingFound")return context==="自然滚动";
  if(event==="pref"){
    if(value==="natural"||value==="showSound")return !p[value];
    if(value==="lowPower")return p.lowPower==="battery";
    if(value==="brightness")return p.brightness>=40&&p.brightness<=62;
    if(value==="volume")return p.volume>0&&p.volume<=30;
    if(value==="micLevel")return p.micLevel>=75;
    return !!p[value];
  }
  if(event==="focusChanged"&&value==="work")return context==="hour";
  if(event==="focusAllow"||event==="controlPin")return !!context;
  if(event==="noticeOption")return context===false;
  if(event==="audioTab"&&value==="output")return audioRoute("output")==="pods"&&audioRoute("input")==="builtInMic";
  if(event==="nightLevel")return value>=75&&$("form",shade)?.elements.active.checked;
  if(event==="networkTab")return context===studyNetwork;
  if(event==="browse")return !practiceOnline();
  if(event==="noticeCleared")return data.mail.some(message=>message.dismissed&&!message.read);
  return true;
}
function systemPracticeSnapshot(){
  const state={popup:popupType};
  const form=$("form",shade);
  if(["night-settings","focus-time","wifi-info","device-info"].includes(modalType)){
    state.fields=form?.record?.();state.id=form?.dataset.item;
  }
  const detail=$("[data-control-detail]",pop);
  if(detail){
    state.panel=detail.dataset.controlDetail;
    state.back=detail.dataset.back==="true";
    state.duration=$(".focus-length button",detail)?.dataset.do?.split(":")[1];
  }
  if(popupType==="notifications")state.group=$(".notification-stack",pop)?.dataset.expanded;
  if(front?.app==="settings"){
    state.scroll=$(".settings-page",front.el).scrollTop;
    state.side=$(".pref-list",front.el).scrollTop;
  }
  if(!byId("plan-banner").hidden)state.banner=byId("plan-banner").dataset.planId;
  return state;
}
function resumeSystemPractice(snapshot,task){
  const state=snapshot.systemPractice||{};
  if(front?.app==="settings"){
    $(".settings-page",front.el).scrollTop=state.scroll||0;
    $(".pref-list",front.el).scrollTop=state.side||0;
    if(task==="settingsSearch:pad"||task==="settingFound:pad")$("[data-input=settingFilter]",front.el).focus();
  }
  if(state.popup==="control")controls();
  if(state.panel){
    controlDetail(state.panel,state.back);
    if(state.duration)focusCommand("focusLength",state.duration);
  }
  if(state.popup==="notifications")showNotifications(state.group);
  if(snapshot.modal==="device-info")accessoryInfo(state.id,state.fields);
  if(snapshot.modal==="join-wifi")joinStudyWifi();
  if(snapshot.modal==="wifi-info")wifiDetails(Number(state.id),state.fields);
  if(snapshot.modal==="night-settings")nightPanel(state.fields);
  if(snapshot.modal==="focus-time")scheduleFocus(state.id,state.fields);
  if(task==="networkForgot:2"&&snapshot.modal==="dialog")networkCommand("wifiForget","2");
  const item=state.banner&&recordById(state.banner);
  if(item&&!item.done)planNotice(item,today(),true);
}
function systemHint(event,target){
  if(target)return target;
  const fallback={
    savedDevice:"deviceInfo:pods",wifiConnected:"wifi",networkTab:"wifiInfo:"+studyNetwork,networkSaved:"wifiInfo:"+activeNetwork(),
    networkForgot:"wifiInfo:2",nightConfigured:"nightSettings",nightLevel:"nightSettings",nightSchedule:"nightSettings",
    focusSchedule:"scheduleFocus:personal",deletedTimer:"scheduleFocus:personal",finishSample:"testBanner:reminders",
    noticeCleared:"notifications",noticeExpanded:"notifications",expandedControl:"control",
    focusChanged:"ccPane:focus",focusLengths:"ccPane:focus",musicState:"control",controlPin:"ccPane:sound"
  };
  const action=event.split(":")[0];
  if(action==="wifiConnected"&&event.endsWith(":3"))return hintTarget("network:3")||hintTarget("wifi");
  if(action==="expandedControl"&&event.endsWith(":wifi"))return hintTarget("wifi");
  if(action==="pref"&&event.endsWith(":volume"))return hintTarget("ccPane:sound")||hintTarget("control");
  const alternative=fallback[action];
  if(!alternative)return null;
  return hintTarget(alternative)||hintTarget("control");
}
