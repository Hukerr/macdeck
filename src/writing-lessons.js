"use strict";

const writingLessons=[
  [12,"给相机装好电池","notes","相机进包了，电池呢？把它缩进一层，挂在相机下面，出门前就能一起检查。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N 新建备忘录。","newnote"],
    ["noteList:on","按 Ctrl + Shift + L，或点击上方的核对清单按钮。","checkNote","找两行短线旁边带勾的图标。"],
    ["write:notes","在圆圈后面输入「相机」。",".notes .editor [data-tick]"],
    ["noteList:next","按回车，下一行会多一个圆圈。",".notes [data-tick]"],
    ["noteIndent:1","按 Tab，让第二行向右缩进。",".notes [data-tick]:last-child","Tab 在字母 Q 的左侧。"],
    ["write:notes","在第二行输入「备用电池」。",".notes [data-tick]:last-child"],
    ["noteTick:on","按 Ctrl + Shift + U，勾掉刚装好的备用电池。",".notes [data-tick]:last-child .tick-control"],
    ["noteTick:on","现在点「相机」前面的空心圆。",".notes [data-tick]:first-child .tick-control"]
  ],"两个圆圈都变黄了。下次核对行李时，再点一次就能取消勾选。按 Shift + Tab 可以减少一层缩进。"],
  [12,"把已装好的东西沉到底","notes","收行李时，最想看见的是还没装的东西。试试让勾掉的项目自己排到最后。",[
    ["open:notes","打开备忘录，看这份三件套清单。","dock:notes"],
    ["menu:format","点屏幕顶部的「格式」。","bar:format"],
    ["pref:sortChecks","打开「自动将已勾选的项目移到底部」。","sortChecks"],
    ["noteTick:on","点击「水壶」前面的圆圈，看看它去哪了。",".notes .tick-control"],
    ["noteUndo:undo","糟糕，水壶还在桌上。按 Ctrl + Z 撤销。","bar:edit"],
    ["noteUndo:redo","装好了！按 Ctrl + Shift + Z 重做。","bar:edit"],
    ["noteList:next","把光标放在最后一项末尾，按回车。",".notes [data-tick]:last-child"],
    ["noteList:end","空着这一项再按一次回车，结束清单。",".notes [data-tick]:last-child"]
  ],"回车会续写清单，空行再回车就回到普通正文。取消勾选时，水壶会回到待办区域。"],
  [12,"把集合地点填进表格","notes","小满看错了一次集合时间。把时间和地点放进一张小表，再多留一列写联系人。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N 新建一条。","newnote"],
    ["noteTable:insert","按 Ctrl + Alt + T 插入表格。","noteTable","也可以点击上方的方格按钮。"],
    ["write:notes","在左上角输入「时间」。",".notes tr:first-child td:first-child"],
    ["noteCell:0-1","按 Tab 移到右上角。",".notes tr:first-child td:last-child"],
    ["write:notes","输入「地点」。",".notes tr:first-child td:last-child"],
    ["noteCell:1-1","按回车，直接向下移动一行。",".notes tr:last-child td:last-child"],
    ["write:notes","输入「东码头」。",".notes tr:last-child td:last-child"],
    ["noteCell:1-0","按 Shift + Tab，移到左边的空格。",".notes tr:last-child td:first-child"],
    ["write:notes","输入 09:30。",".notes tr:last-child td:first-child"],
    ["noteTable:right","按 Ctrl + Alt + →，在时间右边添加一列。",".notes tr:last-child td:first-child","也可以右击时间，选「在右侧添加列」。"]
  ],"表格里 Tab 横着走，Return 竖着走。到了最后一行，按 Return 还能接着加行。"],
  [12,"给攻略留一条回去的路","notes","想把行程和打包清单连起来？给两条笔记搭一条往返路线，避免来回复制。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N 新建一条笔记。","newnote"],
    ["noteSuggest","在正文里连续输入两个大于号 >>。",".notes .editor","切到英文输入，按住 Shift，连按两次句号键。"],
    ["noteLink:n1","从弹出的建议中点「周末计划」。","quickNoteLink:n1"],
    ["linkedNote:open","点正文里刚出现的「周末计划」链接。",".notes [data-note-id=n1]"],
    ["linkedNote:back","按 Ctrl + Alt + [ 回到刚才的备忘录。","noteTravel:back","左方括号键在字母 P 的右边。"],
    ["linkedNote:forward","按 Ctrl + Alt + ] 再去看看计划。","noteTravel:forward"]
  ],"同一份行程可以被很多笔记引用。直接使用标题作链接，改了原笔记的标题，重新打开链接所在的笔记就能看到新标题。"],
  [12,"从三张便签里找出拍摄地点","notes","两张笔记提到湖边，两张提到摄影。哪一张同时提到了这两件事？",[
    ["open:notes","打开备忘录，在左侧找到「标签」。","dock:notes"],
    ["tagNotes:1","点「#湖边」，看看列表缩短了多少。","noteTag:湖边"],
    ["tagNotes:2","再点「#摄影」，找出同时带有两个标签的笔记。","noteTag:摄影"],
    ["noteSearch:all","按 Ctrl + Alt + F 搜索所有备忘录。","[data-input=noteFilter]"],
    ["noteMatch:0","输入「栈桥」，按回车跳到第一处。","[data-input=noteFilter]"],
    ["noteMatch:1","按 Ctrl + G，找出第二处「栈桥」。",".notes .editor"],
    ["noteMatch:0","按 Ctrl + Shift + G 回到第一处。",".notes .editor"]
  ],"在正文里输入 # 加上一个词就会生成标签。标签可以跨文件夹筛选，搜索还能直接定位到正文。"],
  [12,"用三个字母约好见面地点","settings","每次都要发集合地点？给它配一个只属于你的缩写，打三个字母就能展开。",[
    ["open:settings","打开系统设置。","dock:settings"],
    ["page:keyboard","在左侧找到「键盘」。","page:keyboard"],
    ["phrasePanel","点「自定义短语…」。","managePhrases"],
    ["editPhrase","点左下角的加号。","[data-phrase=add]"],
    ["phraseAdded:ddm","输入码填 ddm，短语填「东码头见」，点「添加」。",".phrase-sheet input[name=code]","切到英文输入小写 ddm，然后按 Tab 填写短语。"],
    ["phraseDone","确认列表中有这一条，点「完成」。",".phrase-sheet .primary"],
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N 新建一条。","newnote"],
    ["phraseExpanded:ddm","用英文输入 ddm，再按一下空格。",".notes .editor","如果它没有展开，检查前面是不是紧挨着别的字母。"]
  ],"下次可以给常用地址、邮件落款也配个缩写。课程里的短语只在本课生效，回到自由桌面后可以设置自己的短语。"],
  [12,"找回被覆盖的门牌号","notes","刚拷贝了木屋门牌号，又拷贝了车次。用聚焦把前一个号码找回来，交给一条新笔记。",[
    ["open:notes","打开备忘录，第一条写着木屋门牌号。","dock:notes"],
    ["copiedText:note","在第一条正文按 Ctrl + A，再按 Ctrl + C。",".notes .editor"],
    ["viewNote:n2","点第二条「城际列车 G208」。","note:n2"],
    ["copiedText:note","再按 Ctrl + A 和 Ctrl + C，拷贝车次。",".notes .editor"],
    ["newnote","按 Ctrl + N 新建一条空白笔记。","newnote"],
    ["spot","按 F4 打开聚焦。","spot"],
    ["scope:4","按 Ctrl + 4 查看练习剪贴板。","scope:4"],
    ["pickedClip:木屋 302","在搜索框输入 302，再按 Ctrl + C 拷贝这条记录。","[data-input=spot]","也可以点预览下方的「拷贝」。"],
    ["pasteEntry:note","按 Ctrl + V，把门牌号放进空白笔记。",".notes .editor"]
  ],"在这台模拟 Mac 上，聚焦只记录练习室里拷贝的内容。右上角的更多按钮可以清除这段历史。"],
  [12,"让照片跟着文字一起走","notes","把木屋照片从访达拷贝到笔记里。鼠标不用拖过半个屏幕。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:downloads","前往「下载」。","go:downloads"],
    ["copy:map","选中木屋的 JPG 照片，按 Ctrl + C。","[data-id=map]"],
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N 新建一条。","newnote"],
    ["write:notes","输入「今晚住这里」。",".notes .editor"],
    ["attached:notes","按 Ctrl + V 粘贴照片。",".notes .editor"],
    ["attachmentPreview:image","点笔记底部的照片，核对小木屋。",".notes .attached button"],
    ["unlook","按空格收起照片。","dismiss"]
  ],"同样的操作也能给模拟邮件加附件。练习时可以比较三种手法，拖入、点回形针，或者拷贝后粘贴。"],
  [12,"把一句话变成链接","notes","给「出发前看这里」这句话加上链接，点它就能翻到周末的行程。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N 新建一条。","newnote"],
    ["write:notes","输入「出发前看这里」。",".notes .editor"],
    ["noteLinkSheet","按 Ctrl + A 全选，再按 Ctrl + K 添加链接。",".notes .editor","选中的文字会自动填入名称栏。"],
    ["noteLink:n1","在上方搜索「周末计划」，保留名称「出发前看这里」，点「好」。",".note-link input[name=query]"],
    ["linkedNote:open","点「出发前看这里」，核对打开的是周末计划。",".notes [data-note-id=n1]"],
    ["linkedNote:back","点左上方的后退箭头，回到自定义链接。","noteTravel:back"]
  ],"自定义名称能说明点开后会看到什么。右击链接可以修改名称、换目标，或只移除链接保留原文。"],
  [12,"一口气选中整段话","notes","小满想听日出的故事。换行很长，试试把光标一下送到段落边界。",[
    ["open:notes","打开备忘录，看看湖边日记。","dock:notes"],
    ["documentEnd","按 Ctrl + ↓，跳到整篇日记结尾。",".notes .editor"],
    ["paragraphStart","按 Alt + ↑，回到最后一段开头。",".notes .editor"],
    ["paragraphSelected","按住 Alt 和 Shift，按 ↓ 选中这段话。",".notes .editor","在 Mac 上，Option 键用来跨过一个词或一段。"],
    ["copiedText:note","按 Ctrl + C 拷贝这一段。",".notes .editor"],
    ["newnote","按 Ctrl + N。","newnote"],
    ["write:notes","按 Ctrl + V，把刚才的日出贴到新笔记。",".notes .editor"]
  ],"Command 让光标跳到一行或整篇的边界。Option 可以跨词、跨段落。加上 Shift，移动经过的文字就会被选中。"]
];

const sunriseText="太阳从山后探出头来，第一束光穿过薄雾，在湖面铺出一条金色的小路。";
function prepareWriting(index){
  if(lessons[index][0]!==12)return;
  const tasks=lessons[index][4].map(([key])=>key);
  const [first,next]=data.notes;
  if(tasks.includes("pref:sortChecks"))first.body="出发前再看一眼\n☐ 水壶\n☐ 钥匙\n☐ 船票";
  if(tasks.includes("tagNotes:2")){
    first.body="日出机位\n日出前到栈桥等我。站在栈桥的尽头，正好可以拍到第一缕晨光。\n#湖边 #摄影";
    next.body="订船票\n到湖边后去售票亭。\n#湖边";
    data.notes.push({id:"n3",body:"器材清单\n镜头布和快门线\n#摄影",time:Date.now()-40000});
  }
  if(tasks.includes("pasteEntry:note")){
    first.body="木屋 302";next.body="城际列车 G208";
  }
  if(tasks.includes("paragraphStart"))first.body="湖边日记\n早晨五点，我们摸黑来到了湖边，架好脚架静静等待。\n"+sunriseText;
}
function validWritingStep(event,value,context,steps){
  const {targets,step}=training;
  const needs=task=>steps.some(([key])=>key===task);
  const note=front?.app==="notes"&&noteOrText(front);
  if(event==="pref")return !!data.prefs.sortChecks;
  if(event==="noteTick"){
    if(needs("pref:sortChecks"))return note.body.endsWith("☑ 水壶");
    if(targets.note!==context)return false;
    const ticks=$$("[data-tick]",front.el);
    return ticks[1]?.dataset.tick==="on"&&(step===7||ticks[0].dataset.tick==="on");
  }
  if(event==="noteUndo")return value==="undo"?note.body.includes("☐ 水壶"):note.body.endsWith("☑ 水壶");
  if(event==="noteList"||event==="noteIndent"||event==="noteTable"||event==="noteCell"){
    if(targets.note&&context!==targets.note)return false;
    if(event==="noteTable"&&value==="right")return $$(".editor tr:first-child td",front.el).length===3;
    if(event==="noteList"&&value==="end")return note.body.includes("☑ 水壶")&&$$("[data-tick]",front.el).length===3;
  }
  if(event==="tagNotes")return context.includes("湖边")&&(value===1||context.includes("摄影"));
  if(event==="noteMatch")return context==="n1"&&front.state.noteQuery?.trim()==="栈桥";
  if(event==="noteLink"){
    if(context!==targets.note)return false;
    if(needs("noteLinkSheet")&&$(".editor [data-note-id=n1]",front.el)?.textContent!=="出发前看这里"){
      toast("右击正文链接，点「编辑链接…」，把名称填成「出发前看这里」。");return false;
    }
  }
  if(event==="linkedNote")return context===(value==="back"?targets.note:"n1");
  if(event==="phraseAdded"&&context!=="东码头见"){
    toast("双击 ddm 这一行，把短语改成「东码头见」。");return false;
  }
  if(event==="phraseExpanded")return context==="notes"&&note.id===targets.note&&note.body.includes("东码头见");
  if(event==="copiedText"){
    const wanted=needs("paragraphStart")?sunriseText:step===1?"木屋 302":"城际列车 G208";
    return context===wanted;
  }
  if(event==="pasteEntry")return note.id===targets.note&&note.body.includes("木屋 302");
  if(event==="attached")return context.owner.id===targets.note&&context.ids.includes("map");
  if(event==="attachmentPreview")return viewer?.attachment?.src==="lake";
  if(event==="write"){
    if(note.id!==targets.note)return false;
    if(needs("noteCell:0-1")){
      const cells=$$(".editor td",front.el);
      const [i,expect]={3:[0,"时间"],5:[1,"地点"],7:[3,"东码头"],9:[2,"09:30"]}[step];
      return cells[i]?.textContent.replace("：",":").trim()===expect;
    }
    if(needs("noteIndent:1"))return step===3?note.body.includes("☐ 相机"):note.body.includes("\t☐ 备用电池");
    if(needs("noteLinkSheet"))return note.body.trim()==="出发前看这里";
    if(needs("attached:notes"))return note.body.includes("今晚住这里");
    if(needs("paragraphStart"))return note.body.trim()===sunriseText;
  }
  return true;
}

function writingSnapshot(field){
  const state={};
  if(field&&noteHistory.has(field)){
    const history=noteHistory.get(field);
    state.undo=history.undo.slice(-3);
    state.redo=history.redo.slice(-3);
  }
  const form=$("form",shade);
  if(modalType==="edit-phrase"&&form)state.phrase={index:Number(form.dataset.index),code:form.elements.code.value,text:form.elements.text.value};
  if(modalType==="note-link"&&form)state.link={query:form.elements.query.value,label:form.elements.label.value,id:$(".current",form)?.dataset.choice};
  if(popupType==="note-suggest")state.suggest=true;
  if(popupType==="bar"&&$(".pressed",bar)?.dataset.do==="bar:format")state.format=true;
  return state;
}
function resumeWriting(snapshot,task){
  const state=snapshot.writing||{};
  const field=front&&$(".editor",front.el);
  if(field&&noteHistory.has(field))Object.assign(noteHistory.get(field),{undo:state.undo||[],redo:state.redo||[]});
  if(task==="pref:sortChecks"||state.format)barMenu("format");
  if(snapshot.modal==="phrases")phraseSheet();
  if(state.phrase)editPhrase(state.phrase.index,state.phrase);
  if(state.link&&field)chooseNoteLink(front,null,state.link);
  if(state.suggest&&field)suggestNoteLink(front,field);
  if(task==="noteMatch:0"&&front?.app==="notes"&&training.step===4){
    const filter=$("[data-input=noteFilter]",front.el);
    filter.focus();filter.setSelectionRange(filter.value.length,filter.value.length);
  }
  if(clipboardHistory.length&&(task==="pasteEntry:note"||task==="attached:notes"||task==="write:notes"&&clipboardHistory[0].text===sunriseText)){
    clipboardHistory[0].selected=true;
  }
}
function paragraphPractice(field,e){
  if(!training||lessons[training.index][0]!==12||field.dataset.input!=="note"||!field.value.endsWith(sunriseText))return;
  const end=field.value.length,start=end-sunriseText.length;
  if(!e.altKey&&e.key==="ArrowDown"&&field.selectionStart===end)signal("documentEnd");
  if(e.altKey&&e.key==="ArrowUp"&&field.selectionStart===start)signal("paragraphStart");
  if(e.altKey&&e.shiftKey&&field.selectionStart===start&&field.selectionEnd===end)signal("paragraphSelected");
}

