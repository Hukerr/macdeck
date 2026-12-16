"use strict";

const editTripTasks=[...openDownloadsTasks,["file:trip","双击「周末出游.txt」。","[data-id=trip]"]];
const keyboardTasks=[["open:settings","打开系统设置。","dock:settings"],["page:keyboard","点左侧的「键盘」。","page:keyboard"],
  ["shortcutPanel:spaces","点「键盘快捷键…」。","keyboardShortcuts"]];
const documentLessons=[
  [15,"在打开窗口里找车票","text","正在写行程，忘了火车几点开。试试不离开文本编辑就把车票找出来。",[
    ...editTripTasks,
    ["picker:open","按 Ctrl + O 打开文件选择窗口。","openDoc"],
    ["panelPath","按 Ctrl + Shift + G，输入文件夹路径。","panelPath"],
    ["panelFolder:practice","输入 ~/Desktop/练，按 Tab 补全，再按回车。",".panel-go input"],
    ["panelSelect:ticket","点选「车票信息.txt」。","pickItem:ticket"],
    ["panelPreview:text","按空格，先看看车次和时间。","pickItem:ticket"],
    ["backToPanel:ticket","再按空格，回到刚才的选择窗口。","dismiss"],
    ["pickerOpen:ticket","按回车打开车票。",".document-picker .primary"]
  ],"打开面板也能认路径、用空格预览。车票和清单现在各占一扇窗口，可以按 Ctrl 加反引号切换。"],
  [15,"一封邮件附两份资料","mail","小满想要照片和清单。这次只开一次附件窗口，把两份资料一起带过去。",[
    ["open:mail","打开模拟邮件。","dock:mail"],
    ["composeMail:reply","点回信箭头。","reply"],
    ["draftBody","在正文中写一句话。",".compose textarea"],
    ["picker:attach","按 Ctrl + Shift + A，也可以点回形针。","attachFile"],
    ["panelFolder:downloads","按 Ctrl + Alt + L 进入「下载」。","pickFolder:downloads"],
    ["panelView:icons","按 Ctrl + 1 切到图标显示。","panelView:icons"],
    ["panelSelect:trip","点选周末出游清单。","pickItem:trip"],
    ["panelSelect:map","按住 Ctrl，再选中木屋照片。","pickItem:map"],
    ["attached:mail","确认选中两项，点「附加」。",".document-picker .primary"],
    ["savedDraft","按 Ctrl + S 存下这封带附件的草稿。","saveMail"]
  ],"两个附件都在这封草稿里。多选时，Command 可以逐个加入，Shift 可以连着选一段。"],
  [15,"给同行的人留一份 Word 文稿","text","同伴在 Windows 上整理行程。给他准备一份 Word 副本，并用绿色标签标记。",[
    ...editTripTasks,
    ["picker:save","点文本编辑工具栏最右边的「存储为」。","saveas"],
    ["panelExpanded:true","点文件名右边的箭头，展开存储位置。","expandPicker"],
    ["panelFolder:desktop","按 Ctrl + D 快速到桌面。","pickFolder:desktop"],
    ["panelFormat:docx","在「文件格式」中选 Word 文稿。","panelFormat:docx"],
    ["panelTag:3","点绿色标签。","pickTag:3"],
    ["save:desktop","输入「共享行程」作为文件名，按回车。",".doc-name"],
    ["close:text","按 Ctrl + W 关闭这份副本。","close"],
    ["open:finder","回到访达。","dock:finder"],
    ["dir:tag-3","点左侧的绿色标签，看看新文稿的名称。","go:tag-3"]
  ],"原来的清单还在下载里。自由桌面中的 Word 文稿可以通过「文件」菜单导出到 Windows。"],
  [15,"给集合时间换一身衣服","text","集合时间藏在一堆文字里，容易看漏。选中第一行，换成 24 磅的蓝色字。",[
    ...editTripTasks,
    ["chosenExcerpt:trip","先按 Ctrl + ↑，再按 Ctrl + Shift + → 选中第一行。",".text .editor"],
    ["fontPanel:text","按 Ctrl + T 显示字体面板。","bar:format"],
    ["fontApplied:24","大小选 24，点下方蓝色圆点，再点「应用」。","[data-points='24']","蓝色在颜色条左起第六个。"],
    ["textUndo:undo","按 Ctrl + Z，撤销字体修改。","bar:edit"],
    ["textUndo:redo","按 Ctrl + Shift + Z，让蓝色大字回来。","bar:edit"],
    ["save","按 Ctrl + S 存储。","save"]
  ],"字体面板适合精确设置字号和颜色。只要把字调大一档，也可以按 Command 加加号。"],
  [15,"把段首往右挪一点","text","两段文字挤在一起，拖一拖标尺，让段落开头更容易辨认。",[
    ...editTripTasks,
    ["chosenExcerpt:trip","按 Ctrl + ↑，再按 Ctrl + Shift + →，选中第一行。",".text .editor"],
    ["makeRich","按 Ctrl + Shift + T，把纯文本转换为多信息文本。","bar:format"],
    ["textRuler:on","按 Ctrl + R 显示标尺。","textRuler"],
    ["indent:first","拖动标尺左上角的蓝色小横条，向右移半个大格以上。",".ruler-first","上方的横条控制首行，下方的三角控制整段。"],
    ["indent:left","再把左下角的三角形向右拖半个大格。",".ruler-left"],
    ["save","按 Ctrl + S 存储。","save"]
  ],"首行和整段的起点可以分开调。右边的三角负责段落右边距。选中另一段后还可以使用「粘贴标尺」。"],
  [15,"把一行字变成网页入口","safari","让同行的人点一下集合时间就能读到周末攻略。",[
    ...editTripTasks,
    ["chosenExcerpt:trip","按 Ctrl + ↑，再按 Ctrl + Shift + → 选中第一行。",".text .editor"],
    ["linkSheet","按 Ctrl + K 添加链接。","bar:edit"],
    ["textLink:trip","在地址栏填入 https://trip.mac，点「好」。",".text-link input"],
    ["followTextLink:trip","按住 Ctrl 单击蓝色文字，打开练习网页。",".text .editor a"]
  ],"选中的文字成了链接名称。自由桌面里也能使用 HTTPS 地址，打开外部网站时可以选择在线浏览。"],
  [15,"把原件锁好，改副本","text","这是已经发给全队的集合通知。想试一个新时间，先保护原件。",[
    ...editTripTasks,
    ["documentDetails:trip","把指针移到标题上，点名称旁的下拉箭头。","docDetails"],
    ["documentLock:on","勾选「已锁定」，点「完成」。",".doc-properties [name=locked]"],
    ["lockedPrompt:trip","点击正文，试着输入一个英文字母。",".text .editor"],
    ["unlockedCopy:trip","在提示中选「复制」。","unlockedCopy:trip"],
    ["write:text","按 Ctrl + A 全选，改成「十点集合」。",".text .editor"],
    ["save","按 Ctrl + S 存下副本。","save"],
    ["close:text","按 Ctrl + W，回到原来的清单。","close"]
  ],"原件仍然显示「已锁定」，内容仍是九点半。点标题旁的锁可以解锁原件。"],
  [15,"误改了原件，关窗时撤回","settings","临时把通知改成了下午。关窗口之前收到消息，时间还是按原计划。",[
    ["open:settings","打开系统设置。","dock:settings"],
    ["page:dock","选择「桌面与程序坞」。","page:dock"],
    ["pref:askBeforeClosing","打开「关闭文稿时要求存储更改」。","toggle:askBeforeClosing"],
    ...editTripTasks,
    ["write:text","按 Ctrl + A 全选，输入「下午集合」。",".text .editor"],
    ["closeQuestion:one","按 Ctrl + W，看看关窗时的选择。","close"],
    ["closedPanel:close-document","先点「取消」，看看文稿还在吗？",".close-document [data-do=dismiss]"],
    ["closeQuestion:one","再按一次 Ctrl + W。","close"],
    ["closeDecision:revert","点「复原更改」。","closeAnswer:revert"],
    ["open:finder","打开访达。","dock:finder"],
    ["quick:trip","选中清单，按空格确认九点半的通知还在。","[data-id=trip]"]
  ],"取消会回到文稿继续编辑。复原会回到上次存储的版本。关闭前是否询问，可以在桌面与程序坞中设置。"],
  [15,"不用拷贝粘贴也能记下来","notes","只想把集合时间记进备忘录。试试 Mac 的「服务」，把选中的一句话直接交给另一款应用。",[
    ...editTripTasks,
    ["chosenExcerpt:trip","按 Ctrl + ↑，再按 Ctrl + Shift + → 选中集合时间。",".text .editor"],
    ["menu:app","点顶部「文本编辑」应用菜单。","bar:app"],
    ["serviceMenu","把鼠标移到「服务」。","services"],
    ["performedService:serviceNote","点「使用所选内容新建备忘录」。","serviceNote"]
  ],"这条笔记只收下了选中的那一句。服务菜单里的可用项目会随当前所选内容变化。"],
  [15,"在文件夹当前位置打开终端","terminal","不想手打好几层路径？从访达把当前文件夹交给终端。",[
    openFinderTask,
    ["dir:pictures","进入「图片」。","go:pictures"],
    ["select:samples","单击旅行相册文件夹，先别打开。","[data-id=samples]"],
    ["menu:app","点顶部的「访达」菜单。","bar:app"],
    ["serviceMenu","移到「服务」子菜单。","services"],
    ["performedService:serviceFolder","选「在文件夹位置新建终端窗口」。","serviceFolder"],
    ["pwd:samples","输入 pwd，按回车，看一眼当前位置。",".prompt-input"],
    ["ls:samples","输入 ls，按回车，看看有哪些照片。",".prompt-input"]
  ],"先在访达选文件夹，再用服务打开终端，能直接从选中的位置开始工作。练习室里的命令只作用于模拟文件。"],
  [15,"给访达定一个顺手的快捷键","settings","经常查看文件简介？给它加一组自己好记的按键，试试菜单里的标注会不会跟着变。",[
    ...keyboardTasks,
    ["shortcutPanel:applications","选左侧的「App 快捷键」。","keyGroup:applications"],
    ["keyEditor:applications","点加号。","editAppKey:new"],
    ["keyRecorded:Ctrl+Shift+Y","应用选「访达」，菜单标题选「显示简介」，点键盘快捷键栏，按 Ctrl + Shift + Y。",".edit-key [name=command]"],
    ["assignedKey:info","点「添加」。",".edit-key .primary"],
    ["closedPanel:key-settings","点「完成」。",".key-settings .primary"],
    ...openDownloadsTasks,
    ["select:trip","点选「周末出游.txt」。","[data-id=trip]"],
    ["customCommand:info","按刚设置的 Ctrl + Shift + Y，查看简介。","bar:file"]
  ],"快捷键只对选中的应用生效。本课的设置随课程保存，回到自由桌面后可以自己设置。"],
  [15,"让聚焦听你的快捷键","apps","Windows 输入法有时会占用 Ctrl 加空格。换一组按键，再试试搜索。",[
    ...keyboardTasks,
    ["shortcutPanel:spotlight","选择「聚焦」。","keyGroup:spotlight"],
    ["keyEditor:spotlight","点击「显示聚焦搜索」右侧的按键。","editSystemKey:spot"],
    ["keyRecorded:Ctrl+Shift+J","按 Ctrl + Shift + J。",".key-input"],
    ["assignedKey:spot","点「完成」，存下组合键。",".edit-key .primary"],
    ["closedPanel:key-settings","再点一次「完成」，退出快捷键面板。",".key-settings .primary"],
    ["customCommand:spot","使用 Ctrl + Shift + J 打开聚焦。","spot"],
    ["open:notes","输入「备忘录」，按回车打开它。","[data-input=spot]"]
  ],"系统快捷键可以改，键盘面板里的「恢复默认」会恢复当前分类。"],
  [15,"从旧版本里拿回另一份","text","旧版写着早班车，新版写着晚班车。两份都要留着，试试把旧版本单独取出来。",[
    ...editTripTasks,
    ["write:text","按 Ctrl + A 全选，输入「改乘晚班车」。",".text .editor"],
    ["save","按 Ctrl + S 存下晚班车版本。","save"],
    ["versions","点「文件」菜单，选「复原到…」。","bar:file"],
    ["versionSelected:1","在右上角的版本菜单里选较早的第 1 版。",".version select"],
    ["versionCopy","点「恢复副本」。","recoverDocCopy:1"],
    ["picker:save","按 Ctrl + S，为刚恢复的副本取名。","save"],
    ["panelFolder:desktop","按 Ctrl + D 放到桌面。",".save-row select"],
    ["save:desktop","输入「早班车」，按回车。",".doc-name"]
  ],"晚班车的版本留在下载，早班车的版本在桌面。直接复原会改当前文稿，恢复副本则能让两版同时存在。"],
  [15,"把 Word 行程单转成 RTF","text","小满提供了一份带表格的 Word 行程单。用文本编辑检查内容，再存一份多信息文本。",[
    openFinderTask,
    ["dir:documents","打开「文稿」。","go:documents"],
    ["file:itinerary","双击「出游行程.docx」。","[data-id=itinerary]"],
    ["picker:save","点工具栏的「存储为」。","saveas"],
    ["panelFormat:rtf","点「多信息文本（RTF）」。","panelFormat:rtf"],
    ["panelFolder:desktop","按 Ctrl + D 把位置切换到桌面。",".save-row select"],
    ["save:desktop","输入「行程副本」，按回车。",".doc-name"],
    ["close:text","关闭文稿。","close"],
    ["dir:desktop","到访达的桌面文件夹里找这份副本。","go:desktop"],
    ["quick","选中「行程副本.rtf」，按空格看看表格。",".filearea .item:last-child"]
  ],"RTF 可以保存基本文字格式。自由桌面的「导出到 Windows」还可以输出 Word、网页或纯文本。"]
];

function prepareDocumentLesson(index){
  if(!lessons[index][4].some(([key])=>key==="file:itinerary"))return;
  const cell=(text,b=false)=>[{runs:[{text,b}]}];
  const doc=richOfficeDocument([
    {level:1,align:"center",runs:[{text:"周末环湖行程",b:true,size:20,color:"#2361ae"}]},
    {runs:[{text:"小满和我的周六",i:true}]},
    {table:[[cell("时间",true),cell("地点",true)],[cell("09:30"),cell("东码头")],[cell("16:00"),cell("木屋")]]},
    {runs:[{text:"随身带好车票和相机。"}]}
  ]);
  data.files.itinerary={kind:"text",parent:"documents",name:"出游行程.docx",date:Date.now(),extension:"docx",...doc};
}
function documentTask(){
  if(!training||training.restoring||challengeActive()||lessons[training.index][0]!==15)return "";
  return lessons[training.index][4][training.step]?.[0]||"";
}
function documentPanelFeedback(state,name){
  const task=documentTask();
  if(!task)return "";
  const steps=lessons[training.index][4];
  if(state.mode==="attach"&&steps.some(([key])=>key==="attached:mail")){
    if(task!=="attached:mail")return "先单击周末出游清单，再按住 Ctrl 点木屋照片。";
    if(state.selected.length!==2||!["map","trip"].every(id=>state.selected.includes(id))){
      return "只需要清单和木屋照片。按住 Ctrl 点选项目，可以补选或取消选择。";
    }
  }
  if(state.mode==="open"&&steps.some(([key])=>key==="pickerOpen:ticket")){
    if(state.file!=="ticket"||state.selected.length!==1)return "这次只打开「车票信息.txt」。它在桌面的「练习文件」里。";
    if(task==="panelPreview:text")return "先按空格查看车票，再按一次空格返回。";
  }
  if(state.mode==="save"&&steps.some(([key])=>key==="save:desktop")){
    if(task!=="save:desktop")return "还差一步，先按课堂提示设置存储选项。";
    if(state.dir!=="desktop")return "按 Ctrl + D，选桌面作为存储位置。";
    if(steps.some(([key])=>key==="panelFormat:docx")){
      if(!state.tags.has(3))return "点一下绿色标签，确认圆点里出现了对勾。";
      if(name!=="共享行程.docx")return "选 Word 文稿，文件名填「共享行程」。";
    }else if(steps.some(([key])=>key==="panelFormat:rtf")){
      if(name!=="行程副本.rtf")return "选多信息文本（RTF），文件名填「行程副本」。";
    }else if(name!=="早班车.txt")return "选纯文本，文件名填「早班车」。";
  }
  return "";
}
function documentBindingFeedback(app,action,combo){
  const task=documentTask();
  if(!task.startsWith("keyRecorded:")&&!task.startsWith("assignedKey:"))return "";
  if(lessons[training.index][4].some(([key])=>key==="assignedKey:info")){
    if(app!=="finder"||action!=="info")return "应用程序选「访达」，菜单标题选「显示简介」。";
    if(combo!=="Ctrl+Shift+Y")return "点按快捷键栏，按 Ctrl + Shift + Y。";
  }else{
    if(action!=="spot")return "请点「取消」，选择「显示聚焦搜索」右侧的快捷键。";
    if(combo!=="Ctrl+Shift+J")return "点按快捷键栏，按 Ctrl + Shift + J。";
  }
  return "";
}
function documentStep(event,value,context,steps){
  const targets=training.targets;
  const requires=tag=>steps.some(([key])=>key===tag);
  const original=data.files.trip;
  const text=original.versions?.at(-1)?.text||original.text;
  const timing=text.split("\n")[0];
  if(event==="chosenExcerpt")return context===timing;
  if(event==="panelSelect"&&value==="map")return context.includes("trip")&&context.length===2;
  if(event==="panelTag")return picker.tags.has(value);
  if(event==="attached")return context.owner.id===targets.draft&&context.ids.length===2&&["map","trip"].every(key=>context.ids.includes(key));
  if(event==="savedDraft")return data.mailDrafts?.find(d=>d.id===value)?.attachments?.length===2;
  if(event==="panelPreview")return picker?.file==="ticket";
  if(event==="fontApplied"){
    const span=$$(".text.front .editor span").find(node=>node.textContent===timing&&documentPoints(node.style.fontSize)===24);
    if(!span||documentColor(getComputedStyle(span).color)!=="#0878df"){
      toast("重新选中第一行，按 Ctrl + T，选 24 磅和蓝色。");return false;
    }
  }
  if(event==="indent"&&context[value]<20)return false;
  if(event==="documentLock")return context==="trip";
  if(event==="unlockedCopy")targets.writable=context;
  if(event==="write"){
    const expected=requires("unlockedCopy:trip")?"十点集合":requires("versionCopy")?"改乘晚班车":"下午集合";
    return front?.state.body===expected&&front.state.file===(targets.writable||"trip");
  }
  if(event==="closeDecision")return original.text===text;
  if(event==="pref"&&value==="askBeforeClosing")return data.prefs.askBeforeClosing;
  if(event==="save"&&requires("unlockedCopy:trip"))return original.locked&&original.text===text&&front.state.file===targets.writable;
  if(event==="save"&&value==="desktop"){
    const file=data.files[context];
    if(!file)return false;
    if(requires("panelFormat:docx")&&(!file.tags?.includes(3)||file.name!=="共享行程.docx"))return false;
    if(requires("panelFormat:rtf")&&(file.name!=="行程副本.rtf"||!file.rich?.includes("<table>")))return false;
    if(requires("versionCopy")&&(file.text!==text||file.name!=="早班车.txt"||original.text!=="改乘晚班车"))return false;
    targets.savedDoc=context;
  }
  if(event==="quick"&&targets.savedDoc)return value===targets.savedDoc;
  if(event==="performedService")return value==="serviceNote"?context===timing&&data.notes[0].body===timing:context==="samples";
  if(event==="keyRecorded")return !!context;
  if(event==="assignedKey"||event==="customCommand"){
    const app=requires("assignedKey:info");
    if(app&&event==="customCommand"&&$("[data-inspect]",shade)?.dataset.inspect!=="trip")return false;
    return context===(app?"Ctrl+Shift+Y":"Ctrl+Shift+J");
  }
  return true;
}
function documentPracticeSnapshot(field){
  const state={};
  if(field&&noteHistory.has(field)){
    const history=noteHistory.get(field);
    state.undo=history.undo.slice(-2);state.redo=history.redo.slice(-2);
  }
  if(modalType==="doc-properties")state.locked=$("[name=locked]",shade).checked;
  if(modalType==="close-document")state.closing=$("[data-closing]",shade).dataset.closing;
  if(modalType==="key-settings")state.group=$(".shortcuts-sheet",shade).dataset.group;
  if(modalType==="edit-key")state.binding=$("form",shade).record();
  if(modalType==="font-panel"||modalType==="text-link")state.dialog=$("form",shade).record();
  if(modalType==="version")state.version=Number($("select",shade).value);
  return state;
}
function resumeDocumentPractice(snapshot,task){
  const state=snapshot.documentPractice||{};
  const w=front;
  if(!w)return;
  const editor=$(".editor",w.el);
  if(editor&&noteHistory.has(editor))Object.assign(noteHistory.get(editor),{undo:state.undo||[],redo:state.redo||[]});
  if(snapshot.modal==="doc-properties"){
    editDocumentInfo(w);$("[name=locked]",shade).checked=!!state.locked;
  }
  if(state.closing)requestDocumentClose(w,state.closing);
  if(snapshot.modal==="locked-document")lockedPrompt(w.state.file);
  if(state.group)keySettingsPanel(state.group);
  if(state.binding)editKeyBinding(state.binding.id,state.binding.appMode,state.binding);
  if(snapshot.modal==="font-panel")fontPanel(w,state.dialog);
  if(snapshot.modal==="text-link")textLink(w,state.dialog);
  if(state.version!=null)compareVersion(w,state.version);
  if(task==="serviceMenu"||task.startsWith("performedService:")){
    barMenu("app");
    if(task.startsWith("performedService:"))openSubMenu($("[data-do=services]",pop));
  }
}
document.addEventListener("selectionchange",()=>{
  if(training&&!training.restoring&&!challengeActive()&&lessons[training.index][0]===15&&front?.app==="text"){
    const field=$(".editor",front.el);
    if(field===document.activeElement)signal("chosenExcerpt",front.state.file,selectedServiceText());
  }
});

