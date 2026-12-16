"use strict";

const browserLessons=[
  [13,"把湖光放进起始页","safari","每次新开一页都能看见湖面，想看的网站放在最趁手的地方。",[
    ["open:safari","打开 Safari 浏览器。","dock:safari"],
    ["startPanel","点起始页右下角的调节按钮。","startControls"],
    ["startImage:mount","在背景图像中选有小船的碧湖。","startImage:mount"],
    ["favoriteOrder:trip","把「周末旅行」拖到「新手指南」的位置，排到第一位。",".sites [data-do='visit:trip']"],
    ["newtab","按 Ctrl + T 新建一页，检查刚才的布置。","snew"],
    ["browse:trip","打开排在第一位的「周末旅行」。",".sites [data-do='visit:trip']"]
  ],"改的是 Safari 起始页。关掉窗口，你的桌面墙纸依旧是原来的样子。"],
  [13,"留一个位置给旅行攻略","safari","今天总要回来查路线。让攻略缩成一个固定的小图标，其余网页就可以放心开关了。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:trip","点「周末旅行」。",".sites [data-do='visit:trip']"],
    ["newtab","按 Ctrl + T。","snew"],
    ["browse:photo","再点「摄影手记」。",".sites [data-do='visit:photo']"],
    ["siteMenu:trip","右击上方的「周末旅行」标签页。","[data-tab='0']"],
    ["pinSite:on","点「固定标签页」，留意最左边的小背包。","pinSite:0"],
    ["tabselect:1","按 Ctrl + 9 到最后一页。","[data-tab='1']"],
    ["tabselect:0","按 Ctrl + 1 回到固定的攻略。","[data-tab='0']"],
    ["pinSite:off","右击小背包，选择「取消固定标签页」。",".tabs .pinned"]
  ],"固定的网页会留在标签栏左侧。想一口气关掉其他标签页，可以按住 Alt，点击要保留那一页的关闭按钮。"],
  [13,"把旅行资料装成一组","safari","把木屋照片和乘船攻略放在一起。下次要查行程，点一个名字就能同时找回两页。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:trip","打开「周末旅行」。",".sites [data-do='visit:trip']"],
    ["newtab","按 Ctrl + T 打开新标签页。","snew"],
    ["browse:photo","打开「摄影手记」。",".sites [data-do='visit:photo']"],
    ["safariSide:open","点左上方的边栏按钮。","bookmarks"],
    ["groupMenu","点「标签页组」旁边的加号。","tabGroupMenu"],
    ["createdGroup:all","选「用 2 个标签页新建标签页组」，起名「湖边」，点创建。","newTabGroup:all"],
    ["tabGroup:normal","点边栏的「未分组」，回到起始页。","switchTabGroup:normal"],
    ["tabGroup","再点刚建好的「湖边」，把两页一起找回来。","[data-do^='switchTabGroup:x']"]
  ],"标签页组可以记住一套网页和它们的排列。随时在边栏里给组改名，或把另一个标签页移进去。"],
  [13,"把后来找到的照片归队","safari","小满又传来了一篇摄影手记。把它放进之前的旅行组，原来的网页也要保留。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:photo","打开「摄影手记」。",".sites [data-do='visit:photo']"],
    ["newtab","按 Ctrl + T 新建一页。","snew"],
    ["browse:guide","打开「新手指南」。",".sites [data-do='visit:guide']"],
    ["siteMenu:photo","右击左边的「摄影手记」。","[data-tab='0']"],
    ["sentToGroup","选「移至『湖边』」。","[data-do^='sendToGroup:']"],
    ["tabGroup","点边栏里的「湖边」，看看多出来的标签。","switchTabGroup:lakeGroup"],
    ["tabselect:1","按 Ctrl + 9 找到刚才移进来的照片。","[data-tab='1']"],
    ["tabGroup:normal","回到「未分组」，看看新手指南还在吗？","switchTabGroup:normal"]
  ],"整理完网页，原来的未分组窗口里只剩下新手指南。两个任务现在各有自己的位置。"],
  [13,"找回那张已经打开的网页","safari","标签页开得太多，攻略藏在了哪里？这次只用地址栏，直接跳到原来的网页。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:trip","打开「周末旅行」。",".sites [data-do='visit:trip']"],
    ["newtab","按 Ctrl + T。","snew"],
    ["browse:photo","打开「摄影手记」。",".sites [data-do='visit:photo']"],
    ["address","按 Ctrl + L 选中智能搜索栏。",".address"],
    ["addressResults:周末","输入「周末」，先别按回车。",".address"],
    ["switchSite:trip","按 ↓ 选中「切换到标签页」，按回车。","[data-do^='switchSite:']","也可以直接点带有「切换到标签页」字样的那一行。"],
    ["overview","按 Ctrl + Shift + 反斜杠，数一数缩略图。","overview","反斜杠位于回车键附近，也可以点右上角的重叠方框。"]
  ],"总数还是两页。地址栏给出的建议会标出已打开的网页，选它可以避免重复开页。"],
  [13,"先收下，晚上再读","safari","现在没空看攻略。先把它收进阅读列表，晚上看完再标成已读。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["readLink:trip","按住 Shift，单击「周末旅行」。",".sites [data-do='visit:trip']"],
    ["safariPanel:reading","按 Ctrl + Alt + 2 打开阅读列表。","bar:favorites","真机组合键是 Control + Command + 2。也可以在顶部「书签」菜单中打开。"],
    ["browse:trip","点阅读列表中的「周末旅行」。",".safari-side [data-do='visit:trip']"],
    ["readingMarked:read","点这条记录右边的空心圆，标成已读。","markReading:trip"],
    ["unreadOnly:true","点「只显示未读」，看看列表。","onlyUnread"],
    ["unreadOnly:false","点「显示全部」找回刚才的攻略。","onlyUnread"],
    ["readingMarked:unread","再点一次带勾的圆，留到晚上重读。","markReading:trip"]
  ],"在网页上按 ⇧⌘D 可以存下当前页。按住 Shift 点链接，则能先收下还没打开的那一页。"],
  [13,"在没网的车上看攻略","safari","把字号调大，纸张换成暖色，再为进隧道做准备。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:trip","打开「周末旅行」。",".sites [data-do='visit:trip']"],
    ["reader:on","按 Ctrl + Shift + R 进入阅读器。","reader"],
    ["readerOptions","点地址栏里的 Aa。","readerOptions"],
    ["readerPaper:cream","点米色圆圈。","readerPaper:cream"],
    ["readerSize:more","点右边的大 A，让正文字号大一档。","readerSize:more"],
    ["offlineArticle:trip","点「离线保存」。","saveArticle"],
    ["reader:off","按 Esc，回到原网页。","reader"],
    ["newtab","按 Ctrl + T。","snew"],
    ["pref:wifi","点右上角的无线局域网图标，关掉开关。","wifi"],
    ["safariPanel:reading","按 Ctrl + Alt + 2 打开阅读列表。","bar:favorites"],
    ["browse:trip","点左侧的「周末旅行」，确认还能看见文字。",".safari-side [data-do='visit:trip']"]
  ],"进了隧道也能看正文。离线副本保留了保存时的文字，原网页更新后可以联网重新保存。"],
  [13,"刚才下载的照片去了哪儿","safari","下载完成后，最省事的找法就在浏览器右上角。试一次直接从下载记录跳到访达。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:photo","打开「摄影手记」。",".sites [data-do='visit:photo']"],
    ["download:photo","点文章下方的「下载照片」。","download:photo"],
    ["browserDownloads","点工具栏里刚出现的圆形向下箭头。","browserDownloads"],
    ["reveal","点照片右边的放大镜，在访达中显示。","[data-do^='revealDownload:']"],
    ["quick","文件已选中，按空格查看。",".finder .item.selected"],
    ["unlook","再按空格收起。","dismiss"],
    ["open:safari","点程序坞里的 Safari。","dock:safari"],
    ["browserDownloadsCleared:clearDownloads","再次打开下载记录，点「清除」。","browserDownloads"]
  ],"清除的是下载列表。访达里还能找到照片，要删除文件需要在访达里把它移到废纸篓。"],
  [13,"把书签整理进文件夹","safari","把旅行攻略像文件一样收好，练习用拖放整理书签。",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:trip","打开「周末旅行」。",".sites [data-do='visit:trip']"],
    ["bookmark","按 Ctrl + D 添加书签。","bookmark"],
    ["safariPanel:bookmarks","按 Ctrl + Alt + 1 打开书签边栏。","bar:favorites"],
    ["bookFolder","点击「我的书签」旁的文件夹加号，取一个名字。","newBookFolder"],
    ["bookMoved:trip","把「周末旅行」书签拖到新建的文件夹上。","[data-web-bookmark=trip]","也可以右击这条书签，选择「移至」开头的项目。"],
    ["bookOpen:closed","点文件夹，把书签收进去。","[data-do^='toggleBookFolder:']"],
    ["bookOpen:open","保持文件夹选中，按 → 展开它。","[data-do^='toggleBookFolder:']"],
    ["openBookFolder","按住 Ctrl 点文件夹，把里面的网页都打开。","[data-do^='toggleBookFolder:']"]
  ],"收藏的网页可以按用途分文件夹。以后想给书签起个短名字，点文件夹后按 ↓ 选中它，再按回车。"],
  [13,"一口气后退两站","safari","看完好几篇攻略，突然想回去看第一篇。按住后退箭头会发生什么？",[
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:trip","打开「周末旅行」。",".sites [data-do='visit:trip']"],
    ["browse:photo","按 Ctrl + L，输入 photo.mac 并回车。",".address"],
    ["browse:keys","按 Ctrl + L，输入 keys.mac 并回车。",".address"],
    ["historyMenu:back","按住左上角的后退箭头，稍等半秒。","sprev","也可以右击后退箭头。"],
    ["webBackTo:trip","在列表中选「周末旅行」。","webBackTo:1"],
    ["historyMenu:forward","按住右边的前进箭头。","snext"],
    ["webBackTo:keys","点「键盘小抄」，回到最后一站。","webBackTo:3"]
  ],"每个标签页都有自己的前后路线。按住 Option 再长按箭头，可以把网页名称换成网址。"]
];
function prepareBrowserLesson(index){
  if(lessons[index][4].some(([tag])=>tag==="sentToGroup")){
    data.tabGroups=[{id:"lakeGroup",name:"湖边",tabs:[safariTab("trip")],slot:0}];
  }
}
function validBrowserStep(event,value,context,steps){
  const needs=id=>steps.some(([key])=>key===id);
  const s=front?.state;
  const {targets}=training;
  if(event==="createdGroup"){
    if(!context.tabs.some(t=>tabSite(t)==="trip")||!context.tabs.some(t=>tabSite(t)==="photo"))return false;
    targets.browserGroup=context.id;
  }
  if(event==="tabGroup"&&value!=="normal")return value===(targets.browserGroup||"lakeGroup");
  if(event==="pinSite")return context==="trip";
  if(event==="sentToGroup")return context==="photo"&&value==="lakeGroup";
  if(event==="switchSite"||event==="overview")return s.browser.length===2&&safariPage(s)==="trip";
  if(event==="pref"&&value==="wifi")return !data.prefs.wifi;
  if(event==="browse"&&needs("offlineArticle:trip")&&training.step>3)return !data.prefs.wifi&&!!$(".reader-view",front.el);
  if(event==="readingMarked")return context==="trip";
  if(event==="bookFolder")targets.bookFolder=value;
  if(event==="bookMoved")return context===targets.bookFolder;
  if(event==="bookOpen")return context===targets.bookFolder;
  if(event==="openBookFolder")return value===targets.bookFolder&&context.includes("trip");
  if(event==="reveal"||event==="quick")return value===targets.download;
  if(event==="browserDownloadsCleared")return data.files[targets.download]?.parent==="downloads"&&!data.safariDownloads.length;
  if(event==="newtab"&&needs("startImage:mount"))return data.startPage.image==="mount"&&favoriteSites()[0]==="trip";
  return true;
}

function browserSnapshot(){
  const addr=front?.app==="safari"&&$(".address",front.el);
  return {popup:popupType,address:addr?.value,editing:addr&&document.activeElement===addr,dialog:$(".dialog input",shade)?.value??$("input",shade)?.value};
}
function resumeBrowserLesson(snapshot,task){
  if(front?.app!=="safari")return;
  const w=front,info=snapshot.browser||{},s=w.state;
  const anchor=key=>$("[data-do='"+key+"']",w.el);
  if(task==="startImage:mount")editStart(w,anchor("startControls"));
  if(task==="readerPaper:cream"||task==="readerSize:more"||task==="offlineArticle:trip"){
    const aa=anchor("readerOptions");if(aa)readerOptions(w,aa);
  }
  if(task==="createdGroup:all"){
    if(snapshot.modal==="dialog")newBrowserGroup(w,"all");
    else if(anchor("tabGroupMenu"))safariCollectionCommand("tabGroupMenu","",w,anchor("tabGroupMenu"));
  }
  if(task==="bookFolder"&&snapshot.modal==="dialog")editBookFolder(w);
  if(task==="bookOpen:open")$("[data-do^='toggleBookFolder:']",w.el)?.focus();
  if(snapshot.modal==="dialog"&&modalType==="dialog"&&info.dialog!=null)$("input",shade).value=info.dialog;
  if(task==="pinSite:on"||task==="sentToGroup"){
    const tab=$("[data-tab='0']",w.el);
    if(tab){const rect=tab.getBoundingClientRect();safariTabMenu(w,0,{clientX:rect.left,clientY:rect.bottom});}
  }
  if(task==="switchSite:trip"||info.editing){
    const input=$(".address",w.el);
    input.focus();input.value=info.address||"";
    if(task==="switchSite:trip")addressChoices(input);
    else input.select();
  }
  if(task.startsWith("webBackTo:"))historyMenu(w,anchor(task==="webBackTo:trip"?"sprev":"snext"),false);
  if((task==="reveal"||info.popup==="browser-downloads")&&downloadHistory(s).length)browserDownloads(w,anchor("browserDownloads"));
}

