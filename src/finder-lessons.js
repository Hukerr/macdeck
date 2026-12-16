"use strict";

const openFinderTask=["open:finder","点程序坞里的访达笑脸。","dock:finder"];
const openPhotoTasks=[openFinderTask,["dir:pictures","在边栏点「图片」。","go:pictures"],["dir:samples","双击「旅行相册」。","[data-id=samples]"]];
const openDownloadsTasks=[openFinderTask,["dir:downloads","点边栏里的「下载」。","go:downloads"]];
const finderLessons=[
  [14,"只挑两张大照片","finder","旅行相册有五张图，只有两张超过 200 KB。让访达替你挑出来，顺手把找法存好。",[
    openFinderTask,
    ["dir:pictures","进入「图片」，先留在这一层。","go:pictures"],
    ["startSearch","按 Ctrl + F 开始搜索。",".finder .searchbox"],
    ["newCondition:row","点搜索栏右边的加号。","addCondition"],
    ["searchCriterion:image","在「种类」旁的菜单中选「图像」。","[data-rule='0'] [data-rule-key=value]"],
    ["where:here","把范围从「这台 Mac」切到「图片」。","searchWhere:here"],
    ["newCondition:row","再点一次加号。","addCondition"],
    ["searchCriterion:size","把第二行「种类」改成「文件大小」。","[data-rule='1'] [data-rule-key=field]"],
    ["searchCriterion:200","保留「大于」和 KB，把数值填成 200。","[data-rule='1'] input"],
    ["savedSearch","点「存储」，给智能文件夹起名「大照片」。","saveSearch","看一眼结果，应该是小船和木屋两张照片。"]
  ],"再拍一张超过 200 KB 的照片放进图片文件夹，「大照片」就会自动收下它。这个文件夹保存的是搜索条件。"],
  [14,"一张车票和一本手册","finder","出发前只要两样东西。车票是一份文字文稿，手册是一份 PDF。怎样用一次搜索把两件都找出来？",[
    openFinderTask,
    ["startSearch","按 Ctrl + F。",".finder .searchbox"],
    ["newCondition:group","按住 Alt 点搜索栏上的加号，添加一组「任一」条件。","addCondition","真机上按住 Option，再点搜索栏右侧的按钮。"],
    ["searchCriterion:pdf","在组内把种类选为 PDF 文稿。","[data-rule='0.0'] [data-rule-key=value]"],
    ["newCondition:child","点「任一」这一行最右边的圆圈加号。","addCondition:0"],
    ["searchCriterion:name","把新增一行的「种类」改成「名称」。","[data-rule='0.1'] [data-rule-key=field]"],
    ["searchCriterion:车票","在「包含」旁边输入「车票」。","[data-rule='0.1'] input"],
    ["select:ticket","点选搜索结果中的车票。","[data-id=ticket]"],
    ["quick:ticket","按空格，看看列车几点出发。","[data-id=ticket]"]
  ],"「任一」允许结果只满足其中一条。「全部」要求每条都符合。「无一」负责把不想看见的项目排除。"],
  [14,"让车票和照片共用一个名字","folder","车票要留在桌面，木屋照片要留在下载。给它们贴同一枚标签，换个入口就能一起看。",[
    ...openDownloadsTasks,
    ["select:map","选中木屋的 JPG 照片。","[data-id=map]"],
    ["tagsPanel:map","右击照片，点「标签…」。","[data-id=map]"],
    ["tagApplied:added","在标签输入框填「出发前」，按回车创建标签。",".tag-name-field"],
    ["dir:desktop","点边栏的「桌面」。","go:desktop"],
    ["dir:practice","双击「练习文件」。","[data-id=practice]"],
    ["tagApplied:added","把「车票信息.txt」拖到左边的「出发前」标签上。","[data-id=ticket]","先往下滚动左边栏，露出新标签。也可右击车票，打开标签菜单，选择「出发前」。"],
    ["dir:tag-7","点「出发前」，看看两个文件是否都在。","go:tag-7"],
    ["summaryInfo:2","按 Ctrl + A 全选，再按 Ctrl + Alt + I 查看两项的摘要。","bar:file"]
  ],"它们的存放位置依旧不同。同一个文件还可以有第二枚、第三枚标签。"],
  [14,"给标签换个颜色","finder","想用紫色标记要带走的资料？改一次标签，贴了这枚标签的文件都会跟着变。",[
    openFinderTask,
    ["finderSettings:general","按 Ctrl + 逗号打开访达设置。","bar:app"],
    ["finderSettings:tags","选择「标签」。","finderPrefTab:tags"],
    ["tagEditor","点下方的「新建标签」。","newFinderTag"],
    ["editedTag","输入「打包」，选紫色后点「完成」。",".tag-editor input","从左往右第六个圆点是紫色。"],
    ["tagVisible:false","在新建的「打包」旁取消勾选。","[data-sidebar-tag='7']"],
    ["tagVisible:true","再勾选一次，把它放回边栏。","[data-sidebar-tag='7']"],
    ["closedPanel:finder-prefs","点「完成」。","#shade .primary"],
    ["dir:tag-7","在访达边栏点紫色的「打包」。","go:tag-7"]
  ],"标签刚建好，里面是空的。以后把文件拖到它上面，在不同文件夹也能统一归类。"],
  [14,"文件名忘了，还有注释","finder","记不住清单叫什么，只记得准备去骑车。把线索写进文件简介，以后直接搜「骑车」。",[
    ...openDownloadsTasks,
    ["select:trip","点选「周末出游.txt」。","[data-id=trip]"],
    ["inspectItem:trip","按 Ctrl + I 打开简介。","bar:file"],
    ["infoSaved:trip","在「注释」里写「周末骑车」，点完成。",".inspector textarea","向下滚动简介窗口，找到注释。"],
    ["dir:documents","先切换到「文稿」。","go:documents"],
    ["startSearch","按 Ctrl + F 搜索这台 Mac。",".finder .searchbox"],
    ["fileResults:1","输入「骑车」。",".finder .searchbox"],
    ["foundOriginal:trip","右击找到的清单，点「在上层文件夹中显示」。","[data-id=trip]","也可以点选它，再按 Ctrl + R。"],
    ["quick:trip","确认来到了下载文件夹，再按空格。","[data-id=trip]"]
  ],"文件名、正文和注释都是搜索线索。给一张照片写上同行人的名字，下次也能按名字找它。"],
  [14,"一次改好五个文件名","folder","五张照片按顺序编号，第一张从 12 开始。先看改名预览，再放心操作。",[
    ...openPhotoTasks,
    ["batchPanel:5","按 Ctrl + A 全选，按回车打开批量改名。","bar:file"],
    ["namePreview:format","在「方式」中选「格式」。","[name=method]"],
    ["nameCounter","将名称格式改成「名称与计数」。","[name=format]"],
    ["batchRename:5","自定义格式填「旅行-」，起始编号填 12。确认首项为「旅行-00012.jpg」后点重新命名。","[name=newText]","计数会补足五位数字。如果编号放错了位置，把位置设为「名称之后」。"],
    ["undo","按 Ctrl + Z，让原名回来。","bar:edit"],
    ["redo","按 Ctrl + Shift + Z 恢复新名字。","bar:edit"]
  ],"批量改名也能一次撤销。下次只想加一个前缀，可以把「方式」换成「添加文本」。"],
  [14,"相册自己记住看图习惯","photos","想给相册留一套专用显示方式？试着把名称放到图片旁，再把尺寸也显示出来。",[
    ...openPhotoTasks,
    ["displayOptions:icons","按 Ctrl + J 查看显示选项。","bar:view"],
    ["displayValue:always","勾选「始终以图标显示方式打开」。","[name=always]"],
    ["displayValue:rightLabels","勾选「标签位置在右侧」。","[name=rightLabels]"],
    ["displayValue:info","勾选「显示项目简介」。","[name=info]"],
    ["closedPanel:folder-display","按 Ctrl + J 收起面板。","#shade .primary"],
    ["dir:pictures","按 Ctrl + ↑ 回到上层。","bar:go"],
    ["view:list","按 Ctrl + 2 改用列表。","bar:view"],
    ["dir:samples","重新双击旅行相册，看它能否自己切回图标。","[data-id=samples]"]
  ],"相册用图标和尺寸，其他目录可以继续用列表。想让更多文件夹跟着用这一套，可以在显示选项里点「用作默认」。"],
  [14,"整理列表里的栏位","finder","列表太挤了。先拿掉不常看的栏，再给文件名称多留点地方。",[
    ...openDownloadsTasks,
    ["view:list","按 Ctrl + 2 切到列表。","bar:view"],
    ["columnsMenu","右击「名称」栏标题。","[data-column=name]"],
    ["columnVisible:kind","点「种类」，取消它的勾。","listColumn:kind"],
    ["columnVisible:added","再右击「名称」，勾选「添加日期」。","[data-column=name]"],
    ["columnOrder:added","把「添加日期」标题拖到「修改日期」标题上。","[data-column=added]","小窗口可以先横向滚动列表。拖动时从文字中间开始，避开最右边的分隔线。"],
    ["fitColumn:name","双击「名称」栏右边的分隔线，让它适合文件名。","[data-column=name] .resize-column"]
  ],"按住分隔线可以手动调宽。双击时，练习室会量一量这一栏的文字，再把栏宽调到合适的位置。"],
  [14,"找到平时藏起来的资源库","finder","习惯了 Windows 的 AppData，换到 Mac 后，应用的支持文件通常放在哪里？先找到当前用户的资源库。",[
    openFinderTask,
    ["dir:home","按 Ctrl + Shift + H，回到个人文件夹。","bar:go"],
    ["hiddenItems:show","按 Ctrl + Shift + 句点，显示隐藏项目。",".finder .filearea","句点键在逗号右边。注意新出现的半透明图标。"],
    ["dir:library","双击「资源库」。","[data-id=library]"],
    ["dir:support","双击 Application Support。","[data-id=support]"],
    ["hiddenItems:hide","再按 Ctrl + Shift + 句点，恢复隐藏。",".finder .filearea"],
    ["folderPicker","按 Ctrl + Shift + G，打开「前往文件夹」。","bar:go"],
    ["goto:library","输入 ~/Library，按回车直达资源库。",".path-picker input"]
  ],"波浪号代表当前用户的个人文件夹。还可以在访达里点「前往」，按住 Option，菜单里会出现「资源库」。"],
  [14,"只在眼前这个文件夹找","settings","你已经知道照片都在图片里，搜索时可以直接从这里开始。",[
    openFinderTask,
    ["finderSettings:general","按 Ctrl + 逗号打开访达设置。","bar:app"],
    ["finderSettings:advanced","选择「高级」。","finderPrefTab:advanced"],
    ["defaultSearch:here","把「执行搜索时」改为「搜索当前文件夹」。","[aria-label=默认搜索范围]"],
    ["closedPanel:finder-prefs","点「完成」。","#shade .primary"],
    ["dir:pictures","进入「图片」。","go:pictures"],
    ["startSearch","按 Ctrl + F。",".finder .searchbox"],
    ["fileResults:5","输入 kind:image，看看范围和数量。",".finder .searchbox","输入英文冒号，也可输入「种类：图像」。"],
    ["where:all","点「这台 Mac」，看看多出的两张照片。","searchWhere:all"]
  ],"默认范围可以在设置中修改。临时需要扩大一次搜索时，切换上方的范围按钮就行。"],
  [14,"给两份资料一起贴标","finder","清单和照片散在下载文件夹里，想一次给它们加上同样的标签。用一次不连续多选，再从边栏检查。",[
    ...openDownloadsTasks,
    ["multi","按住 Ctrl 依次点选「周末出游.txt」和木屋照片。","[data-id=trip]"],
    ["label:3","按 Ctrl + Alt + 4，一起加绿色标签。","bar:file","在真实 Mac 的访达里，Control + 数字键可切换收藏标签。"],
    ["dir:tag-3","点边栏里的绿色标签。","go:tag-3"],
    ["summaryInfo:2","按 Ctrl + A，再按 Ctrl + Alt + I 查看合计大小。","bar:file"],
    ["closedPanel:inspector","按 Esc 返回。","dismiss"],
    ["label:3","保持两项选中，再按 Ctrl + Alt + 4 移除绿色标签。","bar:file"]
  ],"标签被移除后，文件会从绿色标签列表中消失。到下载文件夹仍然能看见它们。"],
  [14,"只搜 PDF 里的那句话","preview","书名忘了，只记得休息的地方靠着溪水。把正文搜索存下来，再从结果直达那一页。",[
    openFinderTask,
    ["startSearch","按 Ctrl + F。",".finder .searchbox"],
    ["newCondition:row","点右侧加号。","addCondition"],
    ["searchCriterion:contents","把种类改为「内容」。","[data-rule='0'] [data-rule-key=field]"],
    ["fileResults:1","输入「溪边休息」，等手册出现。","[data-rule='0'] input"],
    ["newCondition:row","添加第二条搜索条件。","addCondition"],
    ["searchCriterion:pdf","把第二行种类选为 PDF 文稿。","[data-rule='1'] [data-rule-key=value]"],
    ["savedSearch","点存储，给搜索取一个名字。","saveSearch"],
    ["file:weekendGuide","双击手册，看看打开的是哪一页。","[data-id=weekendGuide]"]
  ],"搜索会定位到手册里的第二页。如果有其他 PDF 包含相同的句子，智能文件夹也会把它们列出来。"],
  [14,"连上小满的工作室","finder","小满给了你一个共享地址。用客人身份连到练习服务器，取回拍摄安排后断开连接。",[
    openFinderTask,
    ["connectPanel","按 Ctrl + K 打开「连接服务器」。","bar:go"],
    ["serverFavorite","输入 smb://studio.local，点地址右边的加号。","#server-address","这是本机模拟的工作室。以后可以从个人收藏里直接选它。"],
    ["serverGuest","点右下角的「连接」。",".connect-server .primary"],
    ["chooseVolume","保持「客人」选中，点「连接」。",".server-guest .primary"],
    ["mountedShare","确认选中「共享资料」，点「好」。",".server-volume .primary"],
    ["paste:documents","把「拍摄安排.txt」拖到左边栏的「文稿」。","[data-id=studioPlan]","留意共享资料里是否还保留着原文件。"],
    ["unmountedShare","在共享资料窗口按 Ctrl + E 断开连接。",".server-banner [data-do=ejectShare]"],
    ["dir:documents","点边栏里的「文稿」。","go:documents"],
    ["quick","选中拍摄安排，按空格看看几点集合。",".filearea .item:last-child"]
  ],"跨磁盘拖动默认拷贝。断开共享位置后，文稿里的副本仍然能打开。真实 Mac 上要用对方提供的地址和访问权限。"],
  [14,"把照片从共享盘移回来","finder","这次小满让你直接取走取景参考。先在网络中找到共享电脑，再按住 Command 拖动。",[
    openFinderTask,
    ["dir:network","按 Ctrl + Shift + K，打开「网络」。","bar:go"],
    ["dir:studio","双击「工作室」。",".filearea [data-id=studio]"],
    ["serverGuest","点窗口上方的「连接身份…」。","guestShare"],
    ["chooseVolume","点「连接」，使用客人身份。",".server-guest .primary"],
    ["mountedShare","点「好」，进入共享资料。",".server-volume .primary"],
    ["movefile:pictures","按住 Ctrl，将「取景参考.jpg」拖到边栏「图片」。","[data-id=studioImage]","练习室的 Ctrl 对应 Mac 的 Command。若是普通拖动，先按 Ctrl + Z 撤销拷贝。"],
    ["undo","小满改变主意了。按 Ctrl + Z 把原图还回共享盘。","bar:edit"],
    ["select:studioImage","点一下回到共享资料里的「取景参考.jpg」。","[data-id=studioImage]"],
    ["unmountedShare","点「断开连接」。",".server-banner [data-do=ejectShare]"]
  ],"同一磁盘上拖动一般是移动，跨磁盘则默认拷贝。按住 Option 可以请求拷贝，按住 Command 可以请求移动。"],
  [14,"用键盘放映旅行相册","photos","想在大屏幕上把五张图轮流放给朋友看？在访达里就能直接播放。",[
    ...openPhotoTasks,
    ["showFiles:5","按 Ctrl + A 全选，再按 Ctrl + Alt + Y 播放幻灯片。","bar:file"],
    ["quickGrid","点顶部的九宫格按钮，展开所有照片。","quick-grid"],
    ["quickChoice:mount","点选碧湖小船的照片。","quick-pick:mount"],
    ["unlook","按空格回到访达。","dismiss"],
    ["select:mount","单击碧湖小船那一张。","[data-id=mount]"],
    ["quick:mount","按 Ctrl + Y 快速查看单张照片。","[data-id=mount]"]
  ],"放映适合连续看图，索引表可以跳到任意一张。平时想快速扫一眼，按空格也能打开快速查看。"]
];
function usableBatch(names){
  return names.length===5&&names.every((name,i)=>name==="旅行-"+String(12+i).padStart(5,"0")+".jpg");
}
function validFinderStep(event,value,context,steps){
  const {targets,step}=training;
  const needs=task=>steps.some(([key])=>key===task);
  const w=front?.app==="finder"?front:null;
  const t=w&&tabOf(w);
  if(event==="searchCriterion"){
    const rule=ruleAt(t,context.index);
    if(value==="200")return rule[0][rule[1]].op==="gt"&&Number(rule[0][rule[1]].unit)===1000&&contents(w).length===2;
    if(value==="车票")return contents(w).length===2&&t.rules[0].searchMode==="any";
    if(value==="pdf"&&needs("newCondition:group"))return context.index==="0.0";
  }
  if(event==="savedSearch"){
    if(needs("searchCriterion:size")&&(!context.localSearch||context.scopeFolder!=="pictures"||searchFiles(context).length!==2))return false;
    targets.finderSmart=value;
  }
  if(event==="fileResults"){
    if(context!==w||!t)return false;
    if(needs("infoSaved:trip"))return t.query.trim()==="骑车"&&contents(w)[0]?.[0]==="trip";
    if(needs("defaultSearch:here"))return t.localSearch&&documentQuery(t.query).kind==="image";
    if(needs("searchCriterion:contents"))return contentTerm(t)==="溪边休息"&&contents(w)[0]?.[0]==="weekendGuide";
  }
  if(event==="serverFavorite")return value===studioServer;
  if(event==="paste"&&needs("mountedShare")){
    if(!context.roots.includes("studioPlan")||data.files.studioPlan?.parent!=="workshare")return false;
    targets.planCopy=context.moved[context.roots.indexOf("studioPlan")];
  }
  if(event==="quick"&&targets.planCopy)return value===targets.planCopy;
  if(event==="movefile"&&needs("mountedShare"))return context.roots.includes("studioImage")&&data.files.studioImage.parent==="pictures";
  if(event==="undo"&&needs("mountedShare"))return data.files.studioImage.parent==="workshare";
  if(event==="file"&&value==="weekendGuide")return front?.state.pdfPage===1;
  if(event==="tagApplied"){
    const target=step===4?"map":"ticket";
    if(!context.ids.includes(target)||!data.files[target].tags?.includes(context.index))return false;
    if(target==="map"){
      if(tagName(context.index)!=="出发前"){
        toast("请给木屋照片添加名为「出发前」的标签。");return false;
      }
      targets.customTag=context.index;
      if(context.index!==7)targets.tagFolder="tag-"+context.index;
    }else if(context.index!==targets.customTag)return false;
  }
  if(event==="editedTag"){
    if(context.color!==5||context.name!=="打包"){
      toast("点刚建的标签，把名称设为「打包」，再选紫色。");return false;
    }
    targets.customTag=value;
    if(value!==7)targets.tagFolder="tag-"+value;
  }
  if(event==="tagVisible"&&context!==targets.customTag)return false;
  if(event==="label"&&value==="3"){
    const present=id=>!!data.files[id].tags?.includes(3);
    return step<5?present("trip")&&present("map"):!present("trip")&&!present("map");
  }
  if(event==="summaryInfo")return context.includes("map")&&context.includes(needs("multi")?"trip":"ticket");
  if(event==="infoSaved"&&!context.comment.includes("骑车")){
    toast("再按 Ctrl + I，给清单添加包含「骑车」的注释。");return false;
  }
  if(event==="batchPanel")targets.names=Object.fromEntries(context.map(id=>[id,data.files[id].name]));
  if(event==="batchRename")return usableBatch(context.draft);
  if(event==="undo"&&needs("batchRename:5"))return Object.entries(targets.names).every(([id,name])=>data.files[id].name===name);
  if(event==="redo"&&needs("batchRename:5"))return usableBatch(Object.keys(targets.names).map(id=>data.files[id].name));
  if(event==="displayValue"&&!context)return false;
  if(event==="dir"&&value==="samples"&&step>4&&needs("displayValue:always")){
    return w.state.view==="icons"&&displayPrefs(w).info&&displayPrefs(w).rightLabels;
  }
  if(event==="columnVisible")return value==="kind"?!context:context;
  if(event==="columnOrder")return tableColumns(w)[0]==="added";
  if(event==="where")return value==="here"?contents(w).length===5:contents(w).length===7;
  return true;
}
function folderPracticeSnapshot(){
  const prefs=$(".finder-prefs .segments .selected",shade);
  const batch=$("#applyNames",shade);
  return {
    selectedTab:prefs?.dataset.do.split(":")[1],
    batch:batch?Object.fromEntries([...$$("[name]",shade).map(el=>[el.name,el.value]),["timestamp",Number($(".sheet",shade).dataset.timestamp)]]):null,
    info:modalType==="inspector"?infoValues():null,
    name:$(".tag-name-field",pop)?.value??$("input",shade)?.value,
    color:$(".tag-editor [aria-pressed=true]",shade)?.dataset.color,
    server:modalType==="server-guest"?$("form",shade).dataset.address:null,
    tags:popupType==="tags",columns:!!$("[data-do^='listColumn:']",pop),
    inSearch:document.activeElement.matches("[data-input=files]"),
    scroll:$(".condition-list",front?.el||document)?.scrollTop
  };
}
function resumeFolderPractice(snapshot,task){
  const w=front,model=snapshot.filePractice;
  if(!model||w?.app!=="finder")return;
  const id=chosen[0];
  if(snapshot.modal==="connect-server")connectSheet(w,model.name);
  if(snapshot.modal==="server-guest")guestSheet(w,model.server);
  if(snapshot.modal==="server-volume")volumeSheet(w);
  if(snapshot.modal==="finder-prefs")finderPreferences(model.selectedTab);
  if(snapshot.modal==="tag-editor"){
    tagEditor(null,true);
    if(model.color)$("[data-color='"+model.color+"']",shade)?.click();
    $("input",shade).value=model.name||"";
  }
  if(snapshot.modal==="folder-display")showFinderOptions(w);
  if(snapshot.modal==="inspector"&&id){
    if(model.info)fileInspector(id,model.info);
    else inspectMany(chosen);
  }
  if(snapshot.modal==="organize"&&model.batch)batchRename(chosen,model.batch);
  if(snapshot.modal==="dialog"&&task==="savedSearch"){
    storeSearch(w);
    if($("input",shade))$("input",shade).value=model.name||"";
  }
  if(model.tags&&id)changeTags(chosen,model.name);
  if(model.columns&&$(".filehead",w.el)){
    const box=$(".filehead",w.el).getBoundingClientRect();
    columnMenu(w,{clientX:box.left+20,clientY:box.bottom});
  }
  if(model.inSearch)$("[data-input=files]",w.el)?.focus();
  if(model.scroll&&$(".condition-list",w.el))$(".condition-list",w.el).scrollTop=model.scroll;
}

