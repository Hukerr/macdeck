"use strict";

const connectedLessons=[
  [18,"天气与城市预报","weather","出门前先看看多座城市的晴雨和温差。在天气里切换城市、调整温标，并从内置城市库添加新目的地。",[
    ["open:weather","按 F4 打开聚焦，搜索「天气」并回车打开。","spot"],
    ["weatherCity:上海","在左侧城市列表点击「上海」，观察动态天空背景与 24 小时、7 日预报。","weatherSelectCity:shanghai"],
    ["weatherUnit:F","点击右上角的「°F」，将所有气温切换为华氏度。","weatherUnit:F"],
    ["weatherUnit:C","再点击「°C」，切回常用的摄氏度。","weatherUnit:C"],
    ["weatherAddCity","在左上角搜索框输入「杭州」（或「成都」），点击搜索结果把城市加入列表。","[data-input=weatherCitySearch]"],
    ["weatherRefresh:offline","查看新城市的 7 日预报后，点右上角刷新按钮，了解离线演示与实时气象的切换提示。","weatherRefresh"],
    ["weatherCity:北京","点回左侧的「北京」，对比两座城市的 7 日气温区间条与体感详情。","weatherSelectCity:beijing"]
  ],"天气应用支持 28 座离线内置城市与桌面小组件；回到自由桌面开启「实时联网仿真」后，即可接入 Open-Meteo 实时预报。"],
  [18,"把常用网站装成程序坞应用","store","每天都要打开的网站，不想总在几十个标签页里翻找？在 App Store 的网页应用市场一键装到程序坞。",[
    ["open:store","点程序坞里的蓝色「App Store」。","dock:store"],
    ["webAppCategory:dev","向下滚动到「网页应用市场」，点分类标签「开发」筛选开发类网站。","waCat:dev"],
    ["webAppInstalled:github","点击「GitHub」右侧的「安装到程序坞」，留意底部程序坞立即多出 GitHub 图标。","waInstall:github"],
    ["webAppCategory:ai","点「AI」分类看看其他常用网站，也可顺手点左侧「已购项目」查看已安装清单。","waCat:ai"],
    ["webAppCategory:all","点回「全部」分类标签，准备管理已安装的网页应用。","waCat:all"],
    ["webAppRemoved:github","在「GitHub」卡片（或左侧「已购项目」）中点「移除」，将它从程序坞卸载。","waRemove:github"]
  ],"网页应用会把 HTTPS 网站封装为独立无框窗口并固定到程序坞，既能一键安装，也能随时从市场或已购项目中移除。"],
  [18,"唤醒 Siri 自然语言控桌面","shortcuts","不想层层翻菜单？唤醒 Siri 用一句话切换外观、打开科学计算器、查快捷键，或者直接算一道算式。",[
    ["siriOpen","点击顶部菜单栏最右侧的彩色 Siri 球（或按 Alt + 空格 / F6）唤醒 Siri。","siriToggle"],
    ["siriIntent:theme","点击快捷建议「切换深色模式」（或输入后回车），用一句话切换深色外观。","siriChip:0"],
    ["siriIntent:calcMode","点击快捷建议「打开科学计算器」，让 Siri 直接打开计算器并切到科学模式。","siriChip:3"],
    ["siriIntent:shortcut","点击快捷建议「Mac 怎么截图？」，看看 Siri 返回的快捷键对照卡片。","siriChip:4"],
    ["siriIntent:math","在底部输入框敲一道算式（如 128 * 4）并回车，体验 Siri 内置安全计算卡片。","[data-input=siriPrompt]"],
    ["siriIntent:theme","再在输入框输入「切换浅色模式」并回车，恢复明亮外观。","[data-input=siriPrompt]"],
    ["siriClose","点 Siri 面板右上角的 ×（或按 Esc）收起 Siri。","siriClose"]
  ],"Siri 的本地智能引擎在完全离线时即可控桌面、算算式与查快捷键；在自由桌面配置兼容 OpenAI 的模型后还可开启 AI 增强对话。"],
  [18,"用 Apple 智能写作工具润色备忘录","notes","随手写下的行程草稿有点口语化，还夹杂了错别字和半角标点？用备忘录里的写作工具一键润色并提取要点。",[
    ["open:notes","点程序坞里的「备忘录」，查看刚准备好的行程草稿。","dock:notes"],
    ["writingToolsOpen:备忘录","点备忘录工具栏的波形图标，打开 Apple 智能「写作工具」，先看自动校对结果。","wtOpen:notes"],
    ["writingToolsRun:rewrite","点顶部的「改写」标签，按专业语气重新润色这段行程说明。","wtTab:rewrite"],
    ["writingToolsRun:rewrite","在改写风格里点「友好」，对比不同语气下的实时润色效果。","wtTone:friendly"],
    ["writingToolsRun:keypoints","切换到「提取要点」标签，把整段文字一键整理成结构化条目。","wtTab:keypoints"],
    ["writingToolsApply:备忘录","点右下角「替换原文」，把提炼好的要点直接写回备忘录。","wtApply"]
  ],"写作工具同样集成在邮件与文本编辑中，离线支持校对、专业/友好/简洁改写、摘要与提取要点，并可一键替换原文。"],
  [18,"在地图中搜索地标与规划路线","maps","出发前先摸清景点位置和路线距离。在地图里搜索故宫博物院、加入收藏、规划路线，并体验深色卫星视图。",[
    ["open:maps","按 F4 打开聚焦，搜索「地图」并回车打开。","spot"],
    ["mapsSearch","在左上角搜索框输入「故宫」，在内置 24 个地标中即时检索。","[data-input=mapsSearch]"],
    ["mapsSelect:故宫博物院","点击下拉结果里的「故宫博物院」，飞往地标并展开地点详情卡片。","mapsSelect:bj-palace"],
    ["mapsFavorite:add:故宫博物院","在地图右下角的地点卡片上点「收藏」，把故宫博物院加入个人收藏。","mapsFavToggle:bj-palace"],
    ["mapsRoute","切到左侧「路线规划」标签并点「开始规划路线」，查看离线路径与分段指引。","mapsCalcRoute"],
    ["mapsStyle:satellite","点顶部工具栏的「深色卫星」，切换高对比度夜间卫星视图。","mapsStyle:satellite"],
    ["mapsZoom","点右下角的 + 按钮放大地图，观察街区轮廓与动态比例尺变化。","mapsZoom:in"]
  ],"地图在离线时内置 10 城矢量路网与 24 个地标，支持收藏与距离路线估算；自由桌面联网后还可实时检索全球地点与真实路网。"],
  [18,"在音乐中收听广播电台","music","工作或读书时想放一点专注背景音？在音乐里切换到「广播电台」，体验内置 Web Audio 声景与 24 段实时频谱。",[
    ["open:music","按 F4 打开聚焦，搜索「音乐」并回车打开。","spot"],
    ["radioTab:radio","点标题栏的「广播电台」，进入 MacDeck 内置无损电台视图。","radioTab:radio"],
    ["radioPlay:lofi","点击「Lo-Fi 专注电台」开始收听，留意上方 24 段实时音频频谱。","radioPlay:lofi"],
    ["radioFavorite:curated~lofi","点击播放器上的「收藏」心形按钮，把 Lo-Fi 专注电台加入收藏栏。","radioFavorite:active"],
    ["radioPlay:rain","再点击「雨声白噪音」切换频道，感受雨声声景与频谱律动。","radioPlay:rain"],
    ["radioStop","点击「停止」结束播放，让频谱回到待机状态。","radioStop"],
    ["radioTab:library","点标题栏的「资料库」，随时切回本地音乐库。","radioTab:library"]
  ],"音乐的广播电台内置 6 套零断流 Web Audio 合成声景，音量与输出设备和系统完全同步；联网后还能浏览全球在线电台目录。"],
  [18,"用资讯与 RSS 整理阅读并存笔记","news","不想被算法信息流打断？在「资讯与 RSS」里按订阅源筛文章、加星标与稍后阅读，并一键存为备忘录。",[
    ["open:news","按 F4 打开聚焦，搜索「资讯」并回车打开。","spot"],
    ["newsFeed:sspai","在左侧订阅源列表点击「少数派 SSPai」，只看该来源的精选文章。","newsFeed:sspai"],
    ["newsSelect","点击中间列表的第一篇文章，在阅读窗格展开正文。",".news-articles .news-card"],
    ["newsStar:on","点阅读器顶部工具栏的星标图标，收藏这篇文章。","newsStar"],
    ["newsLater:on","点星标旁边的眼镜图标，将文章加入「稍后阅读」清单。","newsLater"],
    ["newsFont:up","点工具栏的「A+」，增大正文阅读字号。","newsFont:up"],
    ["newsToNote","点右上角「存为备忘录」，将文章连同出处一键存进备忘录并打开查看。","newsSaveNote"]
  ],"资讯与 RSS 内置安全 HTML 净洗引擎，离线可阅读精选好文并一键摘录到备忘录；联网后支持订阅任意公开 HTTPS RSS / Atom 源。"],
  [18,"配置实时联网与 Apple 智能设置","settings","回到自由桌面后，如何选择搜索引擎、温度单位与 AI 模型服务商？来系统设置里一次摸清联网与智能偏好。",[
    ["open:settings","点程序坞里的灰色齿轮，打开系统设置。","dock:settings"],
    ["page:live","在左侧栏点击「实时联网与硬件」，查看课堂沙盒保护与安全隔离说明。","page:live"],
    ["livePref:searchEngine","在「搜索与区域偏好」里把默认搜索引擎改成「DuckDuckGo」（或百度 / Google）。","[data-input=liveSearchEngine]"],
    ["livePref:tempUnit","把「温度单位」切换为「°F」，留意它会与天气应用和小组件同步；离开课堂后也可点下方「重新运行设置助理」调整模式。","liveTempUnit:F"],
    ["page:siri","在左侧栏点击「Apple 智能与 Siri」，了解本地引擎与 AI 模型预设。","page:siri"],
    ["siriPref:aiProvider","在「服务商预设」点「本地 Ollama」，观察下方接口地址与模型名自动填入本机免密钥配置。","siriPreset:ollama"],
    ["siriPref:aiProvider","再点「DMXAPI」切回多模型预设，记住 API 密钥仅存于本机浏览器，绝不写入练习快照。","siriPreset:dmxapi"],
    ["siriTestAi:classroom","向下滚动点击「测试 AI 连接」，确认课堂沙盒会自动拦截外部 AI 请求以保障离线稳定。","siriTestAi"]
  ],"所有实时联网、硬件遥测与外部 AI 开关都在进入课堂时自动隔离；回到自由桌面后，你可随时在系统设置中按需开启。"]
];

function prepareConnectedLesson(index){
  if(!lessons[index]||lessons[index][0]!==18)return;
  // Seed a rich draft note for L172 (Writing Tools) so proofread/rewrite/keypoints visibly transform the text
  if(lessons[index][1]==="用 Apple 智能写作工具润色备忘录"){
    data.notes.unshift({
      id:"wt-draft",
      body:"周末露营行程\n大家好,这周末我们打算去湖边露营,其实我觉得早上9点30分在东码头集合挺好的。大概需要准备相机,充电器和三明治,如果以经确定参加的话,请尽快回复我,谢谢!",
      time:Date.now()+1000
    });
  }
}

function validConnectedStep(event,value,context,steps){
  const {step}=training;
  if(event==="weatherAddCity"){
    if(["北京","上海","深圳","东京","旧金山"].includes(String(value||""))){
      toast("请在搜索框输入「杭州」或「成都」，添加一座新城市。");
      return false;
    }
    return true;
  }
  if(event==="siriIntent"&&value==="theme"){
    const want=step<=2?"dark":"light";
    if(context!==want){
      toast(want==="dark"?"请先点击「切换深色模式」或输入「切换深色模式」并回车。":"请在输入框输入「切换浅色模式」并回车。");
      return false;
    }
  }
  if(event==="siriIntent"&&value==="math"&&context==="error")return false;
  if(event==="writingToolsRun"&&value==="rewrite"&&step===3){
    if(!$('[data-do="wtTone:friendly"][aria-pressed="true"]',shade))return false;
  }
  if(event==="mapsSearch"){
    const q=String(value||"").toLowerCase();
    if(!q.includes("故宫")&&!q.includes("gugong"))return false;
  }
  if(event==="radioFavorite"&&value==="curated~lofi")return context===true;
  if(event==="livePref"&&value==="searchEngine")return !!context&&context!=="bing";
  if(event==="livePref"&&value==="tempUnit")return context==="F";
  if(event==="siriPref"&&value==="aiProvider"){
    const want=step===5?"ollama":"dmxapi";
    if(context!==want){
      toast(want==="ollama"?"请先点击「本地 Ollama」预设。":"请再点击「DMXAPI」预设切换回来。");
      return false;
    }
  }
  return true;
}

function connectedPracticeSnapshot(){
  const state={};
  const siriPanel=document.getElementById("siri-panel");
  if(siriPanel&&!siriPanel.hidden)state.siriOpen=true;
  if(modalType==="writing-tools"){
    state.wtOpen=true;
    state.wtMode=$(".wt-tab.active",shade)?.dataset.do?.split(":")[1]||"proofread";
    state.wtTone=$(".wt-tone.active",shade)?.dataset.do?.split(":")[1]||"formal";
  }
  if(typeof radioNowPlaying==="function"&&radioNowPlaying().playing){
    state.radioPlaying=true;
    const mw=recent("music");
    state.radioStation=$(".radio-card.playing",mw?.el)?.dataset.station||"lofi";
  }
  if(front?.app==="settings"){
    state.scroll=$(".settings-page",front.el)?.scrollTop||0;
    state.side=$(".pref-list",front.el)?.scrollTop||0;
  }
  if(front?.app==="store"){
    state.storeScroll=$(".scroll.products",front.el)?.scrollTop||0;
  }
  return state;
}

function resumeConnectedPractice(snapshot,task){
  const state=snapshot.connectedPractice||{};
  if(front?.app==="settings"){
    const page=$(".settings-page",front.el);
    const side=$(".pref-list",front.el);
    if(page)page.scrollTop=state.scroll||0;
    if(side)side.scrollTop=state.side||0;
  }
  if(front?.app==="store"&&state.storeScroll){
    const box=$(".scroll.products",front.el);
    if(box)box.scrollTop=state.storeScroll;
  }
  if((state.siriOpen||["siriIntent:theme","siriIntent:calcMode","siriIntent:shortcut","siriIntent:math","siriClose"].includes(task))&&typeof openSiri==="function"){
    openSiri();
  }
  if(state.wtOpen&&typeof siriCommand==="function"){
    siriCommand("wtOpen","notes");
    if(state.wtMode&&state.wtMode!=="proofread")siriCommand("wtTab",state.wtMode);
    if(state.wtMode==="rewrite"&&state.wtTone&&state.wtTone!=="formal")siriCommand("wtTone",state.wtTone);
  }
  if((state.radioPlaying||task==="radioStop")&&typeof radioCommand==="function"){
    const mw=recent("music");
    if(mw&&mw.state.musicTab==="radio"){
      radioCommand("radioPlay",state.radioStation||(task==="radioStop"?"rain":"lofi"),mw);
    }
  }
}

function connectedHint(event,target){
  if(event.startsWith("open:")){
    const app=event.slice(5);
    return hintTarget("dock:"+app)||target||hintTarget("spot");
  }
  if(event.startsWith("weatherCity:")||event==="weatherAddCity"){
    if(event==="weatherAddCity")return hintTarget(".wx-search-results .wx-sr-row")||target||hintTarget("weatherSidebar")||hintTarget("dock:weather");
    return target||hintTarget("weatherSidebar")||hintTarget("dock:weather");
  }
  if(event.startsWith("weatherUnit:")||event.startsWith("weatherRefresh")){
    return target||hintTarget("dock:weather");
  }
  if(event.startsWith("webAppCategory:")||event.startsWith("webAppInstalled:")){
    return target||hintTarget("waCat:dev")||hintTarget("storePage:discover")||hintTarget("dock:store");
  }
  if(event.startsWith("webAppRemoved:")){
    return target||hintTarget("[data-do^='waRemoveKey:']")||hintTarget("waCat:all")||hintTarget("storePage:discover");
  }
  if(event.startsWith("siriIntent:")||event==="siriClose"){
    return target||hintTarget("siriToggle");
  }
  if(event.startsWith("writingTools")){
    return target||hintTarget("wtTab:rewrite")||hintTarget("wtOpen:notes")||hintTarget("dock:notes");
  }
  if(event==="mapsSearch"){
    return target||hintTarget("mapsSidebar")||hintTarget("dock:maps");
  }
  if(event==="mapsSelect:故宫博物院"){
    return target||hintTarget("[data-input=mapsSearch]")||hintTarget("mapsGuide:guide-beijing");
  }
  if(event.startsWith("mapsFavorite:")){
    return target||hintTarget("mapsSelect:bj-palace")||hintTarget("mapsGuide:guide-beijing");
  }
  if(event==="mapsRoute"){
    return hintTarget("mapsCalcRoute")||hintTarget("mapsTab:route")||hintTarget("mapsSidebar");
  }
  if(event.startsWith("mapsStyle:")||event==="mapsZoom"){
    return target||hintTarget("dock:maps");
  }
  if(event.startsWith("radio")){
    if(event.startsWith("radioFavorite:"))return target||hintTarget("radioFavorite:curated~lofi")||hintTarget("radioTab:radio");
    if(event==="radioStop")return target||hintTarget("radioPlay:rain")||hintTarget("radioTab:radio");
    return target||hintTarget("radioTab:radio")||hintTarget("dock:music");
  }
  if(event.startsWith("news")){
    if(event.startsWith("newsFeed:"))return target||hintTarget("newsSidebar")||hintTarget("dock:news");
    if(event==="newsSelect")return target||hintTarget("newsBackList")||hintTarget("newsFeed:sspai");
    return target||hintTarget(".news-articles .news-card")||hintTarget("dock:news");
  }
  if(event.startsWith("livePref:")){
    return target||hintTarget("page:live")||hintTarget("dock:settings");
  }
  if(event.startsWith("siriPref:")||event.startsWith("siriTestAi:")){
    return target||hintTarget("page:siri")||hintTarget("dock:settings");
  }
  return target;
}

// Observe News font-size adjustment strictly during Chapter 19 lessons without touching news-rss.js
{
  let prevNewsFont=16;
  document.addEventListener("click",e=>{
    if(!training||challengeActive()||lessons[training.index]?.[0]!==18)return;
    const btn=e.target?.closest?.("[data-do]");
    if(btn&&!btn.disabled&&btn.dataset.do==="newsFont:up")prevNewsFont=Number(data?.rssFontSize)||16;
  },true);
  document.addEventListener("DOMContentLoaded",()=>{
    document.addEventListener("click",e=>{
      if(!training||challengeActive()||lessons[training.index]?.[0]!==18)return;
      const btn=e.target?.closest?.("[data-do]");
      if(!btn||btn.dataset.do!=="newsFont:up")return;
      if((Number(data?.rssFontSize)||16)>prevNewsFont)signal("newsFont","up");
    });
    // Keep Writing Tools modal unobstructed by #coach during lessons & challenges at narrow viewports
    const keepWritingToolsClear=()=>{
      if(typeof shade==="undefined"||!shade)return;
      if(!shade.hidden&&modalType==="writing-tools"&&training&&!coach.hidden&&!training.compact){
        const pad=coach.offsetWidth+20;
        const onRight=coach.getBoundingClientRect().left>innerWidth/2;
        shade.style.paddingRight=onRight?pad+"px":"";
        shade.style.paddingLeft=onRight?"":pad+"px";
        const sheet=$(".wt-sheet",shade);
        if(sheet)sheet.style.maxWidth="100%";
      }else if(shade.style.paddingRight||shade.style.paddingLeft){
        shade.style.paddingRight="";
        shade.style.paddingLeft="";
      }
    };
    if(typeof MutationObserver==="function"&&typeof shade!=="undefined"&&shade){
      new MutationObserver(keepWritingToolsClear).observe(shade,{attributes:true,attributeFilter:["hidden","class"],childList:true});
    }
    window.addEventListener("resize",keepWritingToolsClear);
  });
}
