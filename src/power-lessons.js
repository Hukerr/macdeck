"use strict";

const powerLessons=[
  [17,"终端管道与文件筛选","terminal","想从信件里摘出提到 Mac 的句子，顺手存成一份新笔记。用管道把命令串起来，结果直接写进访达。",[
    ["open:terminal","按 F4 打开聚焦，搜索「终端」并回车。","spot"],
    ["cd:desktop","输入 cd ~/Desktop 并回车，来到桌面目录。",".prompt-input"],
    ["shellGrep:Mac","输入 grep Mac 写给你的信.txt 并回车，筛出包含 Mac 的行。",".prompt-input"],
    ["shellPipe:2","按 ↑ 调出上一条命令，在末尾加上 | wc -l 并回车，统计匹配行数。",".prompt-input","竖线 | 在回车键上方，按住 Shift 加反斜杠键输入。完整命令：grep Mac 写给你的信.txt | wc -l"],
    ["shellRedirect:>","输入 grep Mac 写给你的信.txt > ~/Documents/摘要.txt 并回车，把结果写进文稿。",".prompt-input"],
    ["open:finder","点程序坞里的访达笑脸。","dock:finder"],
    ["dir:documents","点左侧栏的「文稿」，确认「摘要.txt」已经出现在列表里。","go:documents"]
  ],"管道 | 把前一条命令的输出交给下一条处理，> 把结果写进新文件（>> 则是追加）。终端里写入的文件会立即出现在访达中。"],
  [17,"终端效率：剪贴板、别名与系统配置","terminal","每次都要查系统版本、打长命令、切外观？用 Mac 专属命令 pbcopy、alias 和 defaults 一步到位。",[
    ["open:terminal","按 F4，输入「终端」并回车打开。","spot"],
    ["shellPbcopy","输入 sw_vers | pbcopy 并回车，把系统版本信息直接送进剪贴板。",".prompt-input"],
    ["shellAlias:ll","输入 alias ll='ls -lh' 并回车，给长列表命令起个短别名。",".prompt-input"],
    ["shellDefaults:com.apple.dock:autohide","输入 defaults write com.apple.dock autohide -bool true 并回车，用命令行自动隐藏程序坞。",".prompt-input"],
    ["shellDefaults:com.apple.dock:autohide","再输入 defaults write com.apple.dock autohide -bool false 并回车，把程序坞恢复常驻。",".prompt-input"],
    ["shellProfile:pro","点终端标题栏的外观按钮，切换成「Pro（深黑透明）」。","termProfileMenu"],
    ["shellSearch","按 Ctrl + R（或点标题栏的放大镜）展开历史搜索栏，回看刚敲过的命令。","termSearch"]
  ],"pbcopy 和 pbpaste 让命令行与桌面共享剪贴板，alias 缩短常用命令，defaults 可直接读写 macOS 偏好设置。"],
  [17,"读懂活动监视器：标签、排序与系统进程","activity","风扇一转，想知道谁在忙？在活动监视器里切换监控维度、展开全部进程，找出真正占资源的项目。",[
    ["open:safari","先打开 Safari 浏览器，让桌面上多一个正在工作的进程。","dock:safari"],
    ["open:activity","按 F4，搜索「活动监视器」并回车打开。","spot"],
    ["activityTab:memory","点顶部的「内存」标签（或按 Ctrl + 2），留意底部的内存压力曲线。","actTab:memory"],
    ["activityTab:energy","切到「能耗」（Ctrl + 3），看看是谁在消耗电量。","actTab:energy"],
    ["activityTab:cpu","切回「CPU」（Ctrl + 1），准备查看完整进程列表。","actTab:cpu"],
    ["activityScope:all","点左上角的范围筛选按钮，把「我的进程」切换成「所有进程」。","actScopeMenu"],
    ["activitySort:name","点击列表顶部的「进程名称」列头，按名称重新排列进程。","actSort:name"]
  ],"活动监视器把 CPU、内存、能耗、磁盘和网络分门别类。排查卡顿时，先看内存压力颜色和 % CPU 排序。"],
  [17,"进程检查器、打开的文件与堆栈取样","activity","Safari 占用了不少内存，里面到底打开了哪些网页和端口？打开检查器看一眼，再做一次进程取样。",[
    ["open:safari","先打开 Safari 浏览器。","dock:safari"],
    ["browse:trip","点开个人收藏里的「周末旅行」，让浏览器多一个活动页面。",".sites [data-do='visit:trip']"],
    ["open:activity","按 F4 搜索「活动监视器」并回车打开。","spot"],
    ["process:safari","在进程列表里点选「Safari 浏览器」。","process:safari"],
    ["activityInspect:safari","点工具栏的 i 图标（或按 Ctrl + I），打开进程检查器。","detailsApp"],
    ["activitySample:safari","可先切到「打开的文件和端口」看看连接，再点左下角「取样」查看调用堆栈。","actSample:safari"],
    ["closedPanel:act-inspector","看完取样报告后，点「完成」或按 Esc 关闭窗口。",".act-sample-sheet .primary"]
  ],"⌘I 打开进程检查器，可以查看内存细分、统计数据与打开的文件端口；取样则能记录线程调用栈帮助排障。"],
  [17,"看懂储存空间并清理大文件","settings","硬盘还剩多少空间？进入系统设置的储存空间，按类别找出大照片，并开启废纸篓自动清理。",[
    ["open:settings","点程序坞里的齿轮，打开系统设置。","dock:settings"],
    ["page:general","在左侧栏选择「通用」。","page:general"],
    ["page:storage","点「储存空间」，看看彩色的容量条和分类占用。","page:storage"],
    ["pref:autoEmptyTrash","打开「30 天后自动移除废纸篓项目」。","toggle:autoEmptyTrash"],
    ["storageCategory:photos","在下方「储存类别」里点击「照片」，查看按体积降序排列的图片。",".sec-cat-row[data-storage-cat=photos] .sec-cat-main"],
    ["storageClean:trash","点第一张大照片右侧的废纸篓图标，将它移到废纸篓。",".sec-sheet-row [data-do^='secTrashFile:']"],
    ["closedPanel:sec-storage-sheet","点右下角「完成」回到储存空间总览，留意废纸篓占用变化。",".sec-sheet .primary"]
  ],"储存空间按类别统计真实占用，点开任意分类都能按大小排序，直接快速查看、定位或清理大文件。"],
  [17,"隐私权、Gatekeeper 与安全防护","settings","从网页下载的小工具被系统拦截了？在隐私与安全性里管理应用权限、放行可信工具，并认识文件保险箱。",[
    ["open:settings","点程序坞里的齿轮，打开系统设置。","dock:settings"],
    ["page:privacy","在左侧栏点「隐私与安全性」。","page:privacy"],
    ["privacyPermission:fullDisk:terminal","点「完全磁盘访问权限」展开列表，关闭「终端」右侧的开关，体验权限回收。","secPerm:fullDisk@terminal"],
    ["privacyPermission:fullDisk:terminal","再把「终端」的完全磁盘访问权限重新打开，允许它访问受保护目录。","secPerm:fullDisk@terminal"],
    ["gatekeeper:store","在「安全性」里点选「App Store」，体验更严格的应用来源限制。","secGatekeeper:store"],
    ["gatekeeper:identified","切回「App Store 和已知开发者」。","secGatekeeper:identified"],
    ["gatekeeperAllow:QuickBench.app","点拦截提示右侧的「仍要打开」，并在确认弹窗里再点一次「仍要打开」。","secGatekeeperAllow:QuickBench.app"],
    ["fileVault:true","向下滚动到「磁盘与网络防护」，开启「文件保险箱」。","secFileVault"]
  ],"遇到无法验证开发者的可信软件，到隐私与安全性点「仍要打开」即可添加例外；文件保险箱负责全盘加密保护。"],
  [17,"管理登录项与后台扩展","settings","开机总自动弹出应用，或者后台多了常驻服务？去「登录项与扩展」集中管理，再回活动监视器核对。",[
    ["open:settings","点程序坞里的齿轮，打开系统设置。","dock:settings"],
    ["page:general","在左侧栏选择「通用」。","page:general"],
    ["page:loginItems","点「登录项与扩展」。","page:loginItems"],
    ["loginItemAdd:calendar","点「添加应用…」，在弹出列表中选择「日历」，让它登录时自动打开。","secLoginAdd"],
    ["backgroundHelper:audiobridge","向下滚动到「允许在后台」，开启「音频虚拟桥接」。","secHelper:audiobridge"],
    ["open:activity","按 F4 打开「活动监视器」，看看进程列表有什么变化。","spot"],
    ["process:helper-audiobridge","在进程列表里找到并选中刚开启的「音频虚拟桥接」。","process:helper-audiobridge"]
  ],"登录项决定重新进入桌面时自动启动的应用，后台扩展的开关会实时反映在活动监视器中。"],
  [17,"科学计算、单位换算与历史记录","calculator","算完数值，还想顺手换算英里、翻看历史算式？试试升级后的 macOS Tahoe 计算器。",[
    ["open:calculator","点程序坞里的「计算器」。","dock:calculator"],
    ["calcMode:scientific","点标题栏右上角的模式按钮（或按 Ctrl + 2），切换到「科学」计算器。","calcModeMenu"],
    ["calculate:25","先按数字 5，点 x² 键，再按等号（=）算出 25。","calc:sq"],
    ["calcConvert:currency","按 Ctrl + Alt + C（或点标题栏的双向箭头），打开内置单位换算。","calcConvertToggle"],
    ["calcConvert:length","在换算栏左侧的下拉菜单里把「货币」改成「长度」，实时看千米与英里换算。","[data-input=calcConvCat]"],
    ["calcHistory:open","按 Ctrl + Alt + S（或点左上角时钟图标），展开历史记录边栏。","calcHistoryToggle"],
    ["calcHistory:recall","点击历史记录里刚存下的「25」，把它重新填回屏幕。","calcHistPick:0"]
  ],"⌘1 至 ⌘4 快速切换四种计算模式，⌥⌘C 开启内置单位换算，⌥⌘S 随时翻看并回填历史算式。"],
  [17,"编程器二进制位与数学笔记","calculator","想直观观察二进制和十六进制，或者像草稿纸一样用中文变量算预算？一次体验编程器和数学笔记。",[
    ["open:calculator","打开计算器。","dock:calculator"],
    ["calcMode:programmer","按 Ctrl + 3（或点模式按钮），切换到「编程器」。","calcModeMenu"],
    ["calcBitFlip:3","点击二进制位格子里的第 3 位（右侧数第四格），观察十进制立刻变成 8。","calcBit:3"],
    ["calcBitFlip:0","再点最右边的第 0 位，看看十进制和十六进制同时变成 9。","calcBit:0"],
    ["calcMode:notes","按 Ctrl + 4（或点模式按钮），切换到「数学笔记」。","calcModeMenu"],
    ["calcMathNote","点上方模板里的「购物折扣」，观察右侧栏自动算出的折后价和实付金额。","calcMathPreset:discount"],
    ["calcMathNote","把编辑区里的「原价 = 1299」改成「原价 = 1000」，看实付结果实时更新为 750。","[data-input=calcMath]"]
  ],"编程器支持 64/32/16/8 位实时二进制翻转与多进制对照；数学笔记让你用中文变量像草稿纸一样联动求值。"],
  [17,"终端排障：递归查找与命令行退出应用","terminal","想快速找出所有纯文本文稿，或者不点鼠标就把卡住的应用收尾？用 find、open -a 和 killall 完成一次命令行排障。",[
    ["open:notes","先打开「备忘录」，稍后尝试用终端命令来退出它。","dock:notes"],
    ["open:terminal","按 F4 搜索「终端」并回车打开。","spot"],
    ["shellFind:home","输入 find ~ -name \"*.txt\" 并回车，递归找出个人文件夹里的全部纯文本文稿。",".prompt-input"],
    ["shellOpen:calculator","输入 open -a Calculator 并回车，从命令行直接启动计算器。",".prompt-input"],
    ["open:terminal","点程序坞里的终端图标切回终端，准备用 killall 退出应用。","dock:terminal"],
    ["stopped:notes","输入 killall Notes 并回车，用命令行退出备忘录。",".prompt-input"]
  ],"find 能按通配符递归搜遍文件夹，open -a 可直接启动任意应用，killall 则能按名称快速结束运行中的应用。"]
];

function preparePowerLesson(index){
  if(!lessons[index]||lessons[index][0]!==17)return;
}

function validPowerStep(event,value,context,steps){
  const {step,targets}=training;
  const needs=tag=>steps.some(([key])=>key===tag);
  if(event==="shellGrep")return String(value||"").toLowerCase()==="mac";
  if(event==="shellRedirect"){
    const f=data.files[context];
    if(!f||f.parent!=="documents"||f.name!=="摘要.txt"||!f.text?.includes("Mac")){
      toast("试试输入 grep Mac 写给你的信.txt > ~/Documents/摘要.txt 并回车。");
      return false;
    }
    targets.redirectFile=context;
  }
  if(event==="shellPbcopy"){
    if(!String(value||"").includes("macOS")||!String(value||"").includes("26.0")){
      toast("输入 sw_vers | pbcopy 并回车，把系统版本拷贝到剪贴板。");
      return false;
    }
  }
  if(event==="shellAlias")return !!data.shellAliases?.ll;
  if(event==="shellDefaults"&&value==="com.apple.dock:autohide"){
    const wantOn=step===3;
    if(data.prefs.autoDock!==wantOn){
      toast(wantOn?"输入 defaults write com.apple.dock autohide -bool true 并回车。":"输入 defaults write com.apple.dock autohide -bool false 并回车。");
      return false;
    }
  }
  if(event==="pref"&&value==="autoEmptyTrash")return !!data.prefs.autoEmptyTrash;
  if(event==="privacyPermission"){
    const wantAllowed=step>2;
    return context===wantAllowed;
  }
  if(event==="fileVault")return !!data.prefs.fileVault;
  if(event==="backgroundHelper"&&value==="audiobridge")return context===true;
  if(event==="calcConvert"&&value==="length")return front?.state.calcConvCat==="length";
  if(event==="calcMathNote"){
    if(step===5)return !!data.mathNotes?.includes("折后价");
    if(step===6)return String(value)==="750"&&!!data.mathNotes?.includes("1000");
  }
  if(event==="stopped"&&value==="notes"&&needs("shellFind:home"))return !running.has("notes");
  return true;
}

function powerPracticeSnapshot(){
  const state={popup:popupType};
  if(front?.app==="settings"){
    state.scroll=$(".settings-page",front.el)?.scrollTop||0;
    state.side=$(".pref-list",front.el)?.scrollTop||0;
  }
  if(modalType==="sec-storage-sheet"){
    state.storageCat=$("[data-sec-cat]",shade)?.dataset.secCat||"photos";
  }
  if(modalType==="sec-gatekeeper-sheet"){
    state.gatekeeperApp="QuickBench.app";
  }
  if(modalType==="sec-login-picker"){
    state.loginPicker=true;
  }
  if(modalType==="act-inspector"){
    state.actSampling=!!$(".act-sample-sheet",shade);
    state.actInspectTab=$(".act-inspect-tabs .selected",shade)?.dataset.do?.split(":")[1]||"memory";
    const sampleBtn=$("[data-do^='actSample:']",shade);
    state.actInspectId=sampleBtn?sampleBtn.dataset.do.split(":")[1]:front?.state.selected||"safari";
  }
  if(popupType==="menu"){
    if($("[data-do^='termProfile:']",pop))state.menuKind="termProfile";
    else if($("[data-do^='actScope:']",pop))state.menuKind="actScope";
    else if($("[data-do^='calcMode:']",pop))state.menuKind="calcMode";
  }
  return state;
}

function resumePowerPractice(snapshot,task){
  const state=snapshot.powerPractice||{};
  if(front?.app==="settings"){
    const page=$(".settings-page",front.el);
    const side=$(".pref-list",front.el);
    if(page)page.scrollTop=state.scroll||0;
    if(side)side.scrollTop=state.side||0;
  }
  if(state.storageCat)securitySettingsCommand("secStorageCat",state.storageCat,front);
  if(state.gatekeeperApp)securitySettingsCommand("secGatekeeperAllow",state.gatekeeperApp,front);
  if(state.loginPicker)securitySettingsCommand("secLoginAdd","",front);
  if(state.actInspectId){
    const aw=front?.app==="activity"?front:recent("activity");
    if(aw){
      if(!aw.state.selected)aw.state.selected=state.actInspectId;
      if(state.actSampling)activityProCommand("actSample",state.actInspectId,aw);
      else{
        activityProCommand("detailsApp","",aw);
        if(state.actInspectTab&&state.actInspectTab!=="memory")activityProCommand("actInspectTab",state.actInspectTab,aw);
      }
    }
  }
  if(state.menuKind==="termProfile"&&front?.app==="terminal"){
    const btn=$("[data-do=termProfileMenu]",front.el);
    if(btn)terminalProCommand("termProfileMenu","",front,btn);
  }
  if(state.menuKind==="actScope"&&front?.app==="activity"){
    const btn=$("[data-do=actScopeMenu]",front.el);
    if(btn)activityProCommand("actScopeMenu","",front,btn);
  }
  if(state.menuKind==="calcMode"&&front?.app==="calculator"){
    const btn=$("[data-do=calcModeMenu]",front.el);
    if(btn)calculatorProCommand("calcModeMenu","",front,btn);
  }
  if(front?.app==="calculator"&&front.state.calcMode==="notes"){
    $("[data-input=calcMath]",front.el)?.focus({preventScroll:true});
  }
}

function powerHint(event,target){
  if(event==="shellProfile:pro"){
    return hintTarget("termProfile:pro")||target||hintTarget("termProfileMenu")||hintTarget("dock:terminal");
  }
  if(event==="activityScope:all"){
    return hintTarget("actScope:all")||target||hintTarget("actScopeMenu")||hintTarget("dock:activity");
  }
  if(event==="activitySample:safari"){
    return target||hintTarget("detailsApp")||hintTarget("process:safari");
  }
  if(event==="closedPanel:act-inspector"){
    return target||hintTarget(".act-inspect-sheet .primary")||hintTarget("dismiss");
  }
  if(event==="storageClean:trash"){
    return target||hintTarget(".sec-cat-row[data-storage-cat=photos] .sec-cat-main");
  }
  if(event==="closedPanel:sec-storage-sheet"){
    return target||hintTarget(".sec-sheet .primary")||hintTarget("dismiss");
  }
  if(event==="privacyPermission:fullDisk:terminal"){
    return target||hintTarget("secPermScope:fullDisk")||hintTarget("page:privacy");
  }
  if(event==="gatekeeperAllow:QuickBench.app"){
    if(modalType==="sec-gatekeeper-sheet")return hintTarget("secGatekeeperConfirm:QuickBench.app")||target;
    return target||hintTarget("secGatekeeperAllow:QuickBench.app")||hintTarget("page:privacy");
  }
  if(event==="loginItemAdd:calendar"){
    if(modalType==="sec-login-picker")return hintTarget("secLoginPick:calendar")||target;
    return target||hintTarget("secLoginAdd")||hintTarget("page:loginItems");
  }
  if(event.startsWith("calcMode:")){
    return hintTarget(event)||target||hintTarget("calcModeMenu")||hintTarget("dock:calculator");
  }
  if(event==="calcConvert:length"){
    return target||hintTarget("[data-input=calcConvCat]")||hintTarget("calcConvertToggle");
  }
  if(event==="calcHistory:recall"){
    return target||hintTarget("calcHistPick:0")||hintTarget("calcHistoryToggle");
  }
  if(event.startsWith("calcBitFlip:")){
    return target||hintTarget("calcModeMenu");
  }
  if(event==="calcMathNote"){
    return target||hintTarget("[data-input=calcMath]")||hintTarget("calcModeMenu");
  }
  if(event==="open:terminal"){
    return target||hintTarget("dock:terminal")||hintTarget(".win.terminal");
  }
  if(event==="process:helper-audiobridge"){
    return target||hintTarget("[data-proc='helper-audiobridge']")||hintTarget("dock:activity");
  }
  return target;
}
