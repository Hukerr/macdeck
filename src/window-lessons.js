"use strict";

const windowLessons=[
  [11,"一键摆好攻略和清单","safari","左边读攻略，右边记要带的东西。试试用一次操作摆好两扇窗口。",[
    ["open:notes","先点程序坞里的备忘录。","dock:notes"],
    ["open:safari","再打开 Safari，让它成为最前面的窗口。","dock:safari"],
    ["browse:trip","在个人收藏里打开「周末旅行」。",".sites [data-do='visit:trip']"],
    ["tilePicker:safari","把鼠标放在 Safari 左上角的绿点上，稍等片刻。",".front [data-do=full]","保持指针不动，也可以右击绿点。"],
    ["arranged:left","看「排列」区，点左侧深、右侧浅的第一个图标。","arrange:left","上面一组图标只移动一扇窗。下面一组能同时摆放多个窗口。"],
    ["tileResized:x","把两扇窗口中间的分界线往右拖，给攻略多留一点地方。",".tile-line.x i","按住两扇窗口之间的缝隙，向右挪动。"],
    ["tileEven:x","双击这条分界线，让两边一样宽。",".tile-line.x i"]
  ],"排列顺序取决于刚才谁在最前面。让备忘录来到前面，再用相同的排列方式，就可以让它在左边。"],
  [11,"把照片、邮件和笔记摆在一起","mail","三人小队，分工明确。笔记用半张桌子，邮件和照片各占一角。",[
    ["open:photos","打开照片。","dock:photos"],
    ["open:mail","再打开邮件。","dock:mail"],
    ["open:notes","打开备忘录，让它在最前面。","dock:notes"],
    ["menu:window","点屏幕顶部的「窗口」。","bar:window"],
    ["windowOptions:tileOptions","把指针移到「移动与调整大小」上，展开子菜单。","tileOptions"],
    ["arranged:left3","选「左侧与四等分」。","arrange:left3","在「排列」里找左边一整块、右边分上下两块的图标。"],
    ["open:finder","打开访达，凑齐四扇窗口。","dock:finder"],
    ["arranged:quarters","右击访达绿点，在「排列」区选择「四等分」。",".front [data-do=full]","找画着四个小方块的图标。"]
  ],"四份资料已经各占一角。想把其中一扇还原，点它的绿点菜单，选「恢复上一个大小」。"],
  [11,"绿点有两种放大法","finder","想把访达放大，又想保留程序坞？用一次填充，再体验一下独占一个空间的全屏幕。",[
    ["open:finder","打开访达。","dock:finder"],
    ["layout:fill","按住 Alt 单击绿点，填充当前桌面。",".front [data-do=full]","Alt 对应 Mac 上的 Option。留意下方程序坞。"],
    ["layout:","再按住 Alt 点一次绿点，恢复原来大小。",".front [data-do=full]"],
    ["layout:full","这次松开 Alt，直接点绿点。",".front [data-do=full]"],
    ["mission","按 F3，看看上方多出来的访达空间。","bar:window"],
    ["space:2","点顶部的访达缩略图，回到全屏幕。","space:2"],
    ["layout:","按 Esc，回到普通桌面。",".front [data-do=full]"]
  ],"填充会保留当前桌面，全屏幕会把应用放进独立的空间。选哪个取决于你还需不需要同时看别的窗口。"],
  [11,"让两扇窗口独占一个空间","safari","要认真读攻略，又不想丢下笔记。试着把两扇窗口送到同一个全屏幕空间。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["open:safari","打开 Safari。","dock:safari"],
    ["splitChoose:left","右击 Safari 的绿点，在「全屏幕拼贴」下选「屏幕左侧」。",".front [data-do=full]"],
    ["splitPair:notes","点击备忘录窗口预览。","#board.pairing [data-app=notes]"],
    ["splitResize","拖动中间的黑色分隔栏，让 Safari 宽一点。","#divider","按住黑线中间的短竖条，往右拖动。"],
    ["splitEven","双击黑色分隔栏，恢复等宽。","#divider"],
    ["splitSwap:notes","右击备忘录的绿点，点「互换位置」。",".notes [data-do=full]"],
    ["splitDesktop:notes","再次右击备忘录的绿点，选「移到桌面」。",".notes [data-do=full]"]
  ],"备忘录回了原来的桌面，Safari 在另一处保持全屏幕。按 F3 就能看见两个空间。"],
  [11,"中途把搭档换成访达","finder","左边正在读网页，右边忽然要查车票。试试保留网页，换掉右边的窗口。",[
    ["open:finder","先打开访达，等一会儿用它替换笔记。","dock:finder"],
    ["open:notes","打开备忘录。","dock:notes"],
    ["open:safari","再打开 Safari。","dock:safari"],
    ["splitChoose:left","右击 Safari 绿点，选「屏幕左侧」。",".safari [data-do=full]"],
    ["splitPair:notes","选备忘录做右边的搭档。","#board.pairing [data-app=notes]"],
    ["splitChoose:replace","右击右侧备忘录的绿点，选择「替换拼贴窗口」。",".notes [data-do=full]"],
    ["splitReplace:finder","点击访达预览，看看左边的网页。","#board.pairing [data-app=finder]"],
    ["splitAlone:finder","右击访达绿点，选「使窗口全屏幕显示」。",".finder [data-do=full]"],
    ["mission","按 F3，数一数现在有几个空间。","bar:window"]
  ],"原桌面、Safari 和访达各有一个空间。分屏时替换下来的备忘录回到了原来的桌面。"],
  [11,"把搭档编成一组","settings","一组负责写旅行攻略，另一组负责找文件。用台前调度在两项工作之间切换。",[
    ["open:finder","打开访达。","dock:finder"],
    ["open:notes","打开备忘录。","dock:notes"],
    ["open:safari","再打开 Safari。","dock:safari"],
    ["controls","点右上角的控制中心。","control"],
    ["pref:stage","打开台前调度，留意左侧的缩略图。","toggle:stage"],
    ["stageJoined:notes","把左侧的备忘录缩略图拖到 Safari 窗口中央。","#stage [data-app=notes]","也可以按住 Shift 点击备忘录缩略图。"],
    ["arranged:right","右击前面窗口的绿点，在「排列」下点右侧颜色较深的图标。",".front [data-do=full]"],
    ["stage:finder","点左边的访达缩略图，暂时切出去。","#stage [data-app=finder]"],
    ["stage:notes","点左侧带两个图标的窗口组，让网页和备忘录一起回来。","#stage [data-app=notes]"],
    ["stageDetached:notes","按住备忘录的标题栏，拖到屏幕最左边再松开。",".notes .titlebar","从备忘录的标题栏空白处开始，拖到缩略图上。"]
  ],"把窗口拖入同一组，就能一起切换。把其中一扇拖回侧边栏，就能单独使用。"],
  [11,"退出后接着读","settings","关掉浏览器后，还能让刚才看的网页回来吗？决定权在系统设置里。",[
    ["open:settings","打开系统设置。","dock:settings"],
    ["page:dock","选择「桌面与程序坞」。","page:dock"],
    ["pref:closeWindows","向下滚动，关闭「退出应用程序时关闭窗口」。","toggle:closeWindows"],
    ["open:safari","打开 Safari。","dock:safari"],
    ["browse:photo","从个人收藏打开「摄影手记」。",".sites [data-do='visit:photo']"],
    ["quit:safari","按 Ctrl + Q 退出浏览器。","bar:app"],
    ["reopened:safari","点程序坞的 Safari，看刚才的网页回来了吗？","dock:safari"]
  ],"关闭这项设置后，退出应用时打开的普通窗口可以随应用重新打开。保留网页时还要留意浏览器自己的设置。"],
  [11,"两张同名清单怎么放","finder","把周末清单拷贝两次，练习遇到同名文件时保留两个版本，再撤销刚才的操作。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:downloads","进入「下载」。","go:downloads"],
    ["copy:trip","选「周末出游.txt」，按 Ctrl + C。","[data-id=trip]"],
    ["dir:documents","点左侧的「文稿」。","go:documents"],
    ["paste:documents","按 Ctrl + V，粘贴第一份清单。","bar:edit"],
    ["fileConflict:file","再按一次 Ctrl + V，观察同名提示。","bar:edit"],
    ["resolvedFile:both","选「保留两者」，检查新文件的名字。","[data-answer=both]"],
    ["undo","按 Ctrl + Z 撤销第二次粘贴。","bar:edit"],
    ["redo","按 Ctrl + Shift + Z，恢复带编号的副本。","bar:edit"]
  ],"保留两者会为新副本加上编号。看到替换按钮时，先比较两份文件的日期和大小。"],
  [11,"把两个人的照片合在一起","folder","你和小满各有一个「旅行照片」文件夹，一份有湖景，一份有树林。把照片合到「文稿」里。",[
    ["open:finder","点访达。","dock:finder"],
    ["dir:downloads","打开「下载」。","go:downloads"],
    ["select:tripPhotos","点选「旅行照片」文件夹。","[data-id=tripPhotos]"],
    ["fileConflict:merge","按住 Alt，把这个文件夹拖到访达边栏的「文稿」上。","[data-id=tripPhotos]","也可以拷贝文件夹，进入文稿后粘贴。"],
    ["resolvedFile:merge","选「合并」，让两边的照片都留下。","[data-answer=merge]"],
    ["dir:documents","点边栏里的「文稿」。","go:documents"],
    ["dir:sharedPhotos","双击「旅行照片」，看看湖景和树林是否都在。","[data-id=sharedPhotos]"],
    ["select:trailPhoto","点一下「森林小径.jpg」。","[data-id=trailPhoto]"],
    ["quick:trailPhoto","按空格，看看小满拍的树林。","[data-id=trailPhoto]"]
  ],"同名文件夹里的内容能互补时，可以合并。遇到两个版本的同名文件，需要先决定取舍。"],
  [11,"把下载文件夹变成一把扇子","downloads","想找昨天下载的清单？从程序坞展开文件夹，换种看法，再用键盘挑文件。",[
    ["stackMenu:downloads","右击程序坞右侧的蓝色下载文件夹。","downloads"],
    ["folderPref:view-fan","在「将内容显示为」里选「扇形」。","folderPref:downloads@view@fan"],
    ["stackOpen:fan","单击下载文件夹，看文件沿弧线展开。","downloads"],
    ["file:trip","点击「周末出游.txt」。","stack:trip"],
    ["close:text","点红点关闭文本编辑窗口。","close"],
    ["folderPref:view-list","右击下载文件夹，把显示方式改为「列表」。","downloads"],
    ["stackOpen:list","再次单击下载文件夹。","downloads"],
    ["quick","用方向键选一个文件，再按空格预览。","#pop .stack-entry"]
  ],"文件较少时可以用扇形，较多时可以试试列表或网格。拖到程序坞的其他文件夹也能单独设置。"],
  [11,"把旅行手册夹进笔记","notes","先把手册夹进备忘录，再从笔记取出一份单独的 PDF。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N 新建一条备忘录。","newnote"],
    ["write:notes","输入「湖边的路线」作为笔记标题。",".notes .editor"],
    ["open:finder","点击访达。","dock:finder"],
    ["dir:documents","点左侧「文稿」，找到湖边手册。","go:documents"],
    ["arranged:left","右击访达绿点，在「排列」区点第一个图标。",".finder [data-do=full]"],
    ["attached:notes","把左边的「湖边的周六.pdf」拖到右边的笔记正文里。","[data-id=weekendGuide]","按住手册的图标，移动到笔记的空白处再松手。"],
    ["attachmentPreview:pdf","点笔记下方新出现的手册附件。",".notes [data-do^='seeAttachment:']"],
    ["savedAttachment:downloads","点击快速查看窗口右上角的「存储到下载」。","[data-do^='saveLookCopy:']"],
    ["dir:downloads","回到左边的访达，在「下载」里找刚才的副本。","go:downloads"],
    ["quick","选中那份 PDF，按空格核对第一页。",".finder .item:has(.pdf-icon)"]
  ],"笔记里保存了添加时的内容。以后即使改动文稿里的手册，也能从笔记中取回这个版本。"],
  [11,"回信时附上一张湖景","mail","小满想看看木屋长什么样。给她写一封模拟回信，把正确的照片附上。",[
    ["open:mail","点击程序坞里的邮件。","dock:mail"],
    ["composeMail:reply","在第一封信上方点回复箭头。","reply"],
    ["draftBody","给小满写一句话。",".compose textarea"],
    ["picker:attach","按 Ctrl + Shift + A，或者点击回形针。","attachFile"],
    ["attached:mail","选择「下载」里的「湖畔木屋.jpg」，再点「附加」。","pickFolder:downloads","如果已经在下载里，直接点选湖畔木屋。"],
    ["attachmentPreview:image","点正文下方的附件，确认能看到木屋。",".mail [data-do^='seeAttachment:']"],
    ["unlook","按空格收起照片。","dismiss"],
    ["send","点「发送到模拟邮箱」，在已发送里查看附件。",".compose .primary"]
  ],"这封练习邮件留在本机。以后在 Mac 上写邮件，也可以把访达里的文件拖到正文中。"],
  [11,"只输半条路径就到站","finder","听说「练习文件」藏在桌面。用「前往文件夹」试一次路径补全。",[
    ["open:finder","打开访达。","dock:finder"],
    ["folderPicker","按 Ctrl + Shift + G，打开「前往文件夹」。","bar:go"],
    ["folderCompletion:practice","输入 ~/Desktop/练，然后按 Tab。",".path-picker input","波浪号表示个人文件夹。英文输入法下按 Shift 和反引号键可以打出它。"],
    ["goto:practice","路径补全后按回车，进入「练习文件」。",".path-picker input"],
    ["copyPath:ticket","选中「车票信息.txt」，按 Ctrl + Alt + C 拷贝它的路径。","[data-id=ticket]"],
    ["spot","按 F4，打开聚焦。","spot"],
    ["scope:4","按 Ctrl + 4 看练习剪贴板，核对刚才复制的完整路径。","scope:4"]
  ],"~/Desktop 和 /Users/guest/Desktop 在这台模拟 Mac 上指向同一个地方。真实的个人文件夹名称会随登录账户变化。"]
];

function prepareWindowPractice(index){
  if(!lessons[index][4].some(([task])=>task==="dir:sharedPhotos"))return;
  const date=Date.now();
  Object.assign(data.files,{
    tripPhotos:{kind:"folder",name:"旅行照片",parent:"downloads",date},
    lakePhoto:{kind:"image",name:"湖畔木屋.jpg",src:"lake",parent:"tripPhotos",date},
    sharedPhotos:{kind:"folder",name:"旅行照片",parent:"documents",date},
    trailPhoto:{kind:"image",name:"森林小径.jpg",src:"trees",parent:"sharedPhotos",date}
  });
}
function validWindowStep(event,value,context,steps){
  const needs=task=>steps.some(([key])=>key===task);
  if(event==="attached"){
    if(value==="notes"){
      if(context.owner.id!==training.targets.note||!context.ids.includes("weekendGuide"))return false;
      training.targets.attachment=context.files.find(file=>file.kind==="pdf")?.id;
    }else{
      if(context.owner.id!==training.targets.draft||!context.ids.includes("map"))return false;
      training.targets.attachment=context.files.find(file=>file.src==="lake")?.id;
    }
  }
  if(event==="attachmentPreview"&&training.targets.attachment!==viewer?.attachment?.id)return false;
  if(event==="savedAttachment"){
    if(context.file.id!==training.targets.attachment)return false;
    training.targets.received=context.id;
  }
  if(event==="send"&&needs("attached:mail")&&!data.mail[0]?.attachments?.some(file=>file.id===training.targets.attachment))return false;
  if(event==="arranged"){
    if(needs("attached:notes"))return context[0]?.app==="finder"&&context[1]?.app==="notes";
    const expect={left:"safari,notes",left3:"notes,mail,photos",right:"notes,safari",quarters:"finder,notes,mail,photos"};
    const apps=context.map(w=>w.app);
    if(value==="quarters"&&new Set(apps).size===4)return expect[value].split(",").every(app=>apps.includes(app));
    return apps.join()===expect[value];
  }
  if(event==="tileResized")return recent("safari")?.tileX>.51;
  if(event==="splitResize")return value>.51;
  if(event==="pref"&&value==="stage")return data.prefs.stage;
  if(event==="pref"&&value==="closeWindows")return !data.prefs.closeWindows;
  if(event==="reopened")return safariPage(front.state)==="photo";
  if(event==="undo"||event==="redo"){
    const copies=childrenOf("documents").filter(([,f])=>f.text===data.files.trip.text);
    return copies.length===(event==="undo"?1:2);
  }
  if(event==="resolvedFile"&&value==="merge"){
    return childrenOf("sharedPhotos").length===2&&data.files.lakePhoto.parent==="tripPhotos";
  }
  if(event==="folderPref"||event==="stackOpen")return context==="downloads";
  if(event==="quick"&&needs("stackOpen:list"))return data.files[value]?.parent==="downloads";
  if(event==="stage"&&value==="notes")return !!recent("notes")&&!!recent("safari")&&onSameStage(recent("notes"),recent("safari"));
  return true;
}
