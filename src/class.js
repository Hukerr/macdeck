"use strict";
// Each step listens to the same command used by the desktop, menus and keyboard.
const chapters=["先认路","把文件放对地方","像在 Mac 上工作","独立完成挑战","进阶实操","设备互联与文件管理","日常排障与效率","中文输入与多窗口实战","时间安排与待办","定制自己的 Mac","照片与 PDF 工作坊","多窗口与文件整理","笔记、输入与剪贴板","Safari 浏览与整理","访达搜索与批量整理","文稿与键盘工作坊","设置与控制中心","进阶工具与系统安全","联网服务与 Apple 智能",...(typeof devChapters!=="undefined"?devChapters:[])];
const openGuideSteps=[
  ["open:finder","点程序坞里的访达笑脸。","dock:finder"],
  ["dir:documents","选左侧的「文稿」。","go:documents"],
  ["file:weekendGuide","双击「湖边的周六.pdf」，用「预览」打开。","[data-id=weekendGuide]"]
];
const openAlbumSteps=[
  ["open:finder","打开访达。","dock:finder"],
  ["dir:pictures","去左边的「图片」。","go:pictures"],
  ["dir:samples","双击蓝色文件夹「旅行相册」。","[data-id=samples]"]
];
const lessons=[
  [0,"窗口关了，应用还在？","notes","把窗口想成一张摊开的纸。关上它，再看看谁还坐在书桌前。",[
    ["open:notes","单击底部程序坞里黄白相间的「备忘录」。抬头看，菜单栏的名字也跟着变了。","dock:notes"],
    ["close:notes","点备忘录左上角的红点，关掉这个窗口。再低头看看图标下的小圆点。","close"],
    ["open:notes","小圆点还在，说明应用还在运行。再点一下程序坞里的「备忘录」。","dock:notes"],
    ["quit:notes","按 ⌘Q 彻底退出。在这里按 Ctrl + Q，也可点顶部「备忘录」选「退出备忘录」。","bar:app"]
  ],"红点关窗口，⌘Q 退应用。下方的小圆点就是应用的在岗标记。"],
  [0,"红黄绿，谁管什么？","finder","试着把一扇窗收进程序坞，再把它铺满屏幕。",[
    ["open:finder","点程序坞最左边的蓝白笑脸，打开「访达」。","dock:finder"],
    ["min:finder","点左上角的黄点，窗口会被收进程序坞。","min"],
    ["restore:finder","点程序坞里的访达笑脸或刚出现的窗口缩略图。","dock:finder"],
    ["layout:full","点绿点进入全屏幕。再把鼠标移回左上角。","full"],
    ["layout:","再点一次绿点退出全屏幕。也可以按 Esc。","full"]
  ],"黄色最小化，绿色切换全屏幕。把指针停在绿点上，还能选择平铺方式。"],
  [0,"菜单会跟着你走","text","一边看备忘录，一边写文稿。两个应用，怎么只有一条菜单栏？",[
    ["open:notes","打开「备忘录」，找找屏幕最上方的「文件」。","dock:notes"],
    ["menu:file","点屏幕顶部的「文件」。看看「新建备忘录」右边的 ⌘N。","bar:file"],
    ["newnote","点菜单里的「新建备忘录」，或者按 Ctrl + N。","newnote"],
    ["open:finder","再点程序坞的「访达」，看看左上角的名字变成了谁。","dock:finder"],
    ["menu:file","再打开「文件」菜单，刚才的新建命令变成了什么？","bar:file"]
  ],"先确认屏幕左上方的应用名，再去找菜单。同一个 ⌘N，在访达里会新开窗口。"],
  [0,"把聚焦当作起跑线","apps","找应用不用翻文件夹。召唤聚焦，算一笔旅行预算。",[
    ["spot","按 ⌘空格（Ctrl + 空格）打开聚焦。若输入法抢先响应，按 F4 或点右上角放大镜。","spot"],
    ["open:calculator","输入“计算器”或 calc，按回车打开第一项。","[data-input=spot]"],
    ["calculate:168","两张船票，每张 84 元。用鼠标或数字键输入 84 × 2，再按等号。","calc:8"]
  ],"⌘空格、输入名称、回车，这三个动作足够找到大多数东西。聚焦本身也能算简单的四则运算。"],
  [1,"空格才是偷看键","preview","检查桌面上的照片和信件，全程只打开快速查看。",[
    ["select:sea","单击右上方的「海边日落.jpg」，只点一下。","[data-id=sea]"],
    ["quick:sea","按空格键。照片会浮在桌面上方。","[data-id=sea]"],
    ["unlook","再按空格键，收起照片。","dismiss"],
    ["select:welcome","单击桌面的「写给你的信.txt」。","[data-id=welcome]"],
    ["quick:welcome","按空格读信。试试方向键切换桌面上的其他项目。","[data-id=welcome]"]
  ],"先选，再按空格。看完再按空格回到原地，连应用都不用开。"],
  [1,"回车键换了份工作","finder","给日落照片起个新名字，再按 Mac 的习惯打开它。",[
    ["select:sea","单击桌面上的海边照片。","[data-id=sea]"],
    ["rename:sea","按回车，输入“旅途第一天”，再按回车确定。","[data-id=sea]"],
    ["file:sea","保持选中，按 ⌘O（Ctrl + O）打开照片。双击照片也可以。","[data-id=sea]"]
  ],"Return 负责改名，⌘O 负责打开，空格负责快速查看。"],
  [1,"给旅行资料安个家","folder","从访达侧边栏出发，亲手建一个文件夹。",[
    ["open:finder","打开访达，它相当于你熟悉的文件资源管理器。","dock:finder"],
    ["dir:documents","单击左栏的「文稿」。","go:documents"],
    ["create","按 ⇧⌘N（Ctrl + Shift + N），或点工具栏里带加号的文件夹。","newfolder"],
    ["rename","输入“周末旅行”，再按回车确认。","input.rename"],
    ["view:list","按 ⌘2（Ctrl + 2），切换为列表。","view:list"]
  ],"⌘1 看图标，⌘2 看列表。想快速新建文件夹，记住 ⇧⌘N。"],
  [1,"拷贝一张备用车票","document","出门前给车票做一份备份，原件继续留在练习文件里。",[
    ["dir:practice","双击桌面的「练习文件」文件夹。","[data-id=practice]"],
    ["copy:ticket","单击「车票信息.txt」，按 ⌘C（Ctrl + C）。","[data-id=ticket]"],
    ["dir:documents","从左栏进入「文稿」。","go:documents"],
    ["paste:documents","按 ⌘V（Ctrl + V）粘贴一份。","bar:edit"]
  ],"普通粘贴会保留原件。下一课只多按一个键，就能把原件搬走。"],
  [1,"文件搬家，别急着剪切","downloads","在 Windows 你可能先按 Ctrl + X。在访达里，要到目的地再决定搬还是复制。",[
    ["open:finder","单击访达笑脸。","dock:finder"],
    ["dir:downloads","点左栏「下载」。","go:downloads"],
    ["copy:trip","单击「周末出游.txt」，按 ⌘C（Ctrl + C）。","[data-id=trip]"],
    ["dir:documents","进入左栏「文稿」。","go:documents"],
    ["movefile:documents","按 ⌥⌘V（Ctrl + Alt + V），也可以右击空白处选「将项目移到这里」。","bar:edit"],
    ["dir:downloads","回「下载」检查一下，原位置还剩下什么？","go:downloads"]
  ],"拷贝后，⌘V 留副本，⌥⌘V 搬原件。文件的去留在粘贴时决定。"],
  [1,"废纸篓里的后悔药","trash","把信丢掉，再让它自己走回原位。",[
    ["select:welcome","单击桌面上的信。","[data-id=welcome]"],
    ["trash:welcome","按 ⌘Delete（Ctrl + 退格键），或把信拖到右下角的废纸篓。","bin"],
    ["dir:trash","单击程序坞最右侧的废纸篓。","bin"],
    ["putback:welcome","右击废纸篓里的信，选「放回」。","[data-id=welcome]"]
  ],"丢错文件可以马上按 ⌘Z 撤销。隔一会儿才发现，就进废纸篓选「放回」。"],
  [2,"一条随手记","notes","如果灵感只能停留十秒，你能把它留下来吗？",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 ⌘N（Ctrl + N）新建一条备忘录。","newnote"],
    ["write:notes","写下旅途中最想拍的东西。第一行会变成标题。",".notes .editor"],
    ["hide:notes","按 ⌘H（Ctrl + H）隐藏整个应用。","bar:app"],
    ["restore:notes","点程序坞里的备忘录，检查刚写下的内容。","dock:notes"]
  ],"⌘H 藏起整个应用，⌘M 只收起一个窗口。备忘录会自动保存输入。"],
  [2,"Safari 里找攻略","safari","在练习网站找到周末攻略，把清单带回访达。",[
    ["open:safari","点指南针，打开 Safari 浏览器。","dock:safari"],
    ["newtab","按 ⌘T（Ctrl + T）新建标签页。","snew"],
    ["browse:trip","按 ⌘L（Ctrl + L）选中地址栏，输入 trip.mac 并回车。也可以点「周末旅行」。","visit:trip"],
    ["bookmark","按 ⌘D（Ctrl + D）添加书签。","bookmark"],
    ["download:trip","向下滚动，点击「下载出行清单」。","download:trip"],
    ["dir:downloads","点程序坞右侧的蓝色下载文件夹，再点「在访达中打开」。","downloads"]
  ],"⌘T 开标签，⌘L 找地址栏，⌘W 关标签。下载好的文件可以从程序坞直接找到。"],
  [2,"一心二用，左右开窗","safari","把网页和笔记并排摆放。",[
    ["open:safari","打开 Safari 浏览器。","dock:safari"],
    ["layout:left","把指针停在绿点上，稍等片刻，再选「移到左半屏」。","full"],
    ["open:notes","打开备忘录。","dock:notes"],
    ["layout:right","同样停在备忘录绿点上，选「移到右半屏」。","full"]
  ],"平铺能同时看到两个窗口。双击标题栏可以切换填充和原来大小。"],
  [2,"桌面太挤，换个空间","apps","给工作和休息各留一张桌子。",[
    ["open:notes","先打开备忘录，让它留在桌面 1。","dock:notes"],
    ["mission","按 F3 进入调度中心。真机还可以按 Control + ↑。","bar:window"],
    ["addspace","点上方加号，添加桌面 2。","addspace"],
    ["space:2","点击「桌面 2」进入新空间。","space:2"],
    ["space:1","再按 F3，点「桌面 1」回来。","bar:window"]
  ],"调度中心把散落的窗口摊开。真机还可在触控板上用三指或四指左右轻扫切换空间。"],
  [2,"给桌面换个心情","settings","找到外观设置，把桌面布置成适合夜间工作的样子。",[
    ["open:settings","点灰色齿轮，打开系统设置。","dock:settings"],
    ["pref:theme","在「外观」里选择「深色」。","theme:dark"],
    ["page:wall","从左边进入「墙纸」。","page:wall"],
    ["pref:wall","换成你喜欢的一张风景照。","wall:mount"]
  ],"外观决定界面明暗，墙纸决定桌面背景。这些练习设置会随课程结束而复原。"],
  [2,"只截你需要的那一块","shot","给桌面上的旅行照片截一张局部特写。",[
    ["region","按 ⇧⌘4（Ctrl + Shift + 4）开始区域截屏，或从「显示」菜单选「截取所选部分」。","bar:view"],
    ["capture","按住鼠标左键画一个框，松手后截图会出现在练习桌面上。",""],
    ["quick","单击新截图，按空格检查。",".item:last-child"]
  ],"⇧⌘3 截全屏，⇧⌘4 截区域，⇧⌘5 打开截屏工具栏。这里只截取练习室画面。"],
  [2,"把出发时间写进日历","calendar","给未来的自己留一条约定，再把准备事项打钩。",[
    ["open:calendar","打开日历。","dock:calendar"],
    ["event","点击一个日期的数字，输入“码头集合”，再点「添加」。",".today"],
    ["open:reminders","打开提醒事项。","dock:reminders"],
    ["task","在清单底部写下“带船票”，按回车。",".addline"],
    ["check","点一条事项左侧的圆圈，标为已完成。",".task:last-of-type button"]
  ],"日历放有明确时间的安排，提醒事项放可以一件件划掉的任务。"],
  [2,"从邮箱带走附件","mail","把小满发来的清单存下来，再回个信。",[
    ["open:mail","点程序坞里的蓝色信封，打开邮件。","dock:mail"],
    ["download","点「出行清单.txt」，把附件存入下载。","download:trip"],
    ["send","点击回复箭头，填好主题和正文，发送到模拟邮箱。","reply"]
  ],"附件会进入下载文件夹。这里的邮件只在本地模拟邮箱里流转。"],
  [2,"安装一个随行时钟","clock","这次来试一种常见的 Mac 安装方式。桌面里的磁盘映像只供练习。",[
    ["open:finder","先打开访达。","dock:finder"],
    ["dir:downloads","进入「下载」，找到扩展名为 .dmg 的磁盘映像。","go:downloads"],
    ["mount","双击「随行时钟.dmg」打开它。","[data-id=sampleApp]"],
    ["install","按住时钟图标，把它拖到右边的「应用程序」文件夹上，再松手。",".disk-app"],
    ["eject","拷贝好了。点击右上角的「推出」收起磁盘映像。","eject"],
    ["dir:apps","在访达左边选「应用程序」。","go:apps"],
    ["open:clock","双击刚装好的「随行时钟」，试着计时。","[data-id=travelclock]"]
  ],"安装后可以从应用程序或聚焦打开它。想练习卸载这个小工具，先按 ⌘Q 退出，再把它从应用程序拖进废纸篓。"],
  [2,"打包两份旅行资料","zip","把行程和照片装进一个压缩包，再试试如何取出来。",[
    ["open:finder","点程序坞里的访达。","dock:finder"],
    ["dir:downloads","打开「下载」。","go:downloads"],
    ["multi","单击「周末出游.txt」，按住 ⌘（这里是 Ctrl）再点「湖畔木屋.jpg」。","[data-id=map]"],
    ["zip:2","右击选中的任一文件，选「压缩」。","[data-id=trip]"],
    ["unzip:2","双击「归档.zip」。观察和它同名的新文件夹。",".filearea .item:last-child"]
  ],"处理多个项目时，⌘ 逐个选，Shift 连续选，鼠标也能画框选。多个文件解压后会放进一个文件夹。"],
  [3,"挑战 · 救回旅行照片","photos","小满找不到照片了。按目标完成任务，卡住时再看提示。",[
    ["trash:sea","把桌面上的海边照片移到废纸篓。","[data-id=sea]","先选中照片，再按 Ctrl + 退格键。"],
    ["undo","用快捷键撤销刚才的动作。","bar:edit","在访达下按 ⌘Z（Ctrl + Z）。"],
    ["quick:sea","确认恢复成功，快速查看这张照片。","[data-id=sea]","单击照片后按空格。"],
    ["file:sea","用预览打开它。","quickOpen:sea","点快速查看右上方的「打开」。"],
    ["rotate","把照片转个方向。","rotate","在预览顶部点旋转箭头。"]
  ],"从删除到撤销，再到预览，你已经在把零散的按键连成一套动作。"],
  [3,"毕业挑战 · 周末出发","class","来一次从查攻略到整理文件的完整练习。试试全程少用几次鼠标。",[
    ["spot","用聚焦开始今天的行程。","spot","按 Ctrl + 空格，或点击右上角放大镜。"],
    ["open:safari","找到并打开 Safari。","[data-input=spot]","输入 Safari 回车。"],
    ["download:trip","前往周末旅行站点，下载出行清单。","visit:trip","按 Ctrl + L，输入 trip.mac，回车后点击下载。"],
    ["dir:downloads","用访达打开下载文件夹。","downloads","点程序坞的下载文件夹，选「在访达中打开」。"],
    ["copy","拷贝刚下载的「出行清单.txt」。",".filearea .item:last-child","单击文件，按 Ctrl + C。"],
    ["dir:documents","打开「文稿」。","go:documents","点访达左侧的「文稿」。"],
    ["movefile:documents","把刚拷贝的文件移到这里。","bar:edit","按 Ctrl + Alt + V。"],
    ["quick","快速查看清单，核对要带的东西。",".filearea .item:last-child","单击出行清单，按空格。"]
  ],"你已完成搜索、浏览、下载、移动和核对。接下来还有一组进阶实操。"],
  [4,"把照片铺在灯箱上","photos","五张照片都藏在旅行相册里。找出湖畔的小木屋，试着换两种视图看它。",[
    ["open:finder","点开访达。","dock:finder"],
    ["dir:pictures","从侧栏进入「图片」。","go:pictures"],
    ["dir:samples","双击「旅行相册」。","[data-id=samples]"],
    ["view:columns","按 ⌘3（Ctrl + 3）切换分栏视图。","view:columns"],
    ["select:lake","在最后一栏点「湖畔木屋.jpg」，观察右侧预览。","[data-id=lake]"],
    ["view:gallery","按 ⌘4（Ctrl + 4）看画廊，留意底部胶片条。","view:gallery"],
    ["select:trees","按一次右方向键，找出下一张「森林小径.jpg」。","[data-id=trees]"]
  ],"⌘1 到 ⌘4 对应图标、列表、分栏、画廊。看层级用分栏，挑照片用画廊。"],
  [4,"给车票打上红标签","folder","预订信息散落各处，给它们同一个颜色，以后就能一眼找到。",[
    ["dir:practice","双击桌面的「练习文件」。","[data-id=practice]"],
    ["select:ticket","单击「车票信息.txt」。","[data-id=ticket]"],
    ["label:0","点击访达上方标签按钮，选红色圆点。右击文件也可以找到「标签」。","tags"],
    ["dir:tag-0","向下滚动访达侧栏，点击标签区的「红色」。","go:tag-0"],
    ["quick:ticket","单击车票后按空格，看看座位在哪里。","[data-id=ticket]"]
  ],"标签就像便利贴。它让同一文件出现在不同分类里，原件还在练习文件夹。"],
  [4,"输入地址，直达下载","downloads","只记得文件夹的路径时，试试访达的「前往文件夹」。",[
    ["open:finder","打开访达。","dock:finder"],
    ["goto:downloads","按 ⇧⌘G（Ctrl + Shift + G），输入 ~/Downloads 后回车。也可从「前往」菜单打开。","bar:go"],
    ["view:list","按 ⌘2 显示为列表。","view:list"],
    ["sort:kind","点「种类」栏标题。窗口较窄时，打开排序菜单后选「种类」。","sortmenu"]
  ],"波浪号 ~ 表示你的个人文件夹。路径中的 / 把一层层文件夹隔开。"],
  [4,"聚焦，带我回原处","apps","小满只记得文件名有“车票”两个字。先找文件，再看看它放在哪里。",[
    ["spot","点菜单栏的放大镜或按 F4。","spot"],
    ["scope:2","按 ⌘2（Ctrl + 2），或点右边的文件按钮。","scope:2"],
    ["reveal:ticket","输入“车票”，看到结果后按 ⌘R（Ctrl + R）。","[data-input=spot]"],
    ["copy:ticket","访达已经选中了车票。按 ⌘C（Ctrl + C）。","[data-id=ticket]"],
    ["spot","再按 F4 打开聚焦。","spot"],
    ["scope:4","按 ⌘4（Ctrl + 4），看本次练习的拷贝记录。","scope:4"],
    ["recall","按回车，再次取用刚才那张车票。",".results .current"]
  ],"搜索结果里按回车会打开文件。⌘R 让你看到它所在的文件夹，适合继续整理。"],
  [4,"把灵感装进阅读列表","safari","旅途中信号断断续续。先练习存下要看的网页，再把它分享给备忘录。",[
    ["open:safari","点程序坞里的指南针。","dock:safari"],
    ["browse:photo","从个人收藏进入「摄影手记」。","visit:photo"],
    ["readlater:photo","按 ⇧⌘D（Ctrl + Shift + D），或点分享按钮，加入阅读列表。","sShare"],
    ["newtab","按 ⌘T 新建标签页，刚才的网页还留在第一个标签页。","snew"],
    ["overview","点右上方两个重叠的方框查看标签页概览。","overview"],
    ["tabselect:0","点击木屋那一张，回到「摄影手记」。","stab:0"],
    ["share:photo","点工具栏分享按钮，选「添加到备忘录」。","sShare"]
  ],"书签留住常用网址，阅读列表放准备读的文章。你还可以把网页地址记在备忘录里。"],
  [4,"让窗口排队候场","settings","台前调度会把最近使用的应用摆在一边。练习在写作和查资料之间来回切换。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["open:safari","再打开 Safari。","dock:safari"],
    ["controls","点屏幕右上角的双开关图标，打开控制中心。","control"],
    ["pref:stage","点蓝牙旁边的小窗口按钮，开启台前调度。","toggle:stage"],
    ["stage:notes","点击画面左侧的备忘录缩略图，回到笔记。","#stage button"],
    ["pref:stage","再打开一次控制中心，关闭台前调度。","control"]
  ],"台前调度负责按应用整理桌面，调度中心 F3 能把各个窗口摊开让你挑。"],
  [4,"把日历贴到桌面","calendar","把每天都要看的东西放在伸手就能够到的地方。",[
    ["widgets","右击桌面空白处，选「编辑小组件」。也可以点击右上角时间再选「编辑小组件」。","notifications"],
    ["widget:calendar","点「日历」下方的加号。","widgetChange:calendar"],
    ["open:calendar","点击「完成」，再点桌面上的月历。",".w-calendar"],
    ["peek","点一下露出来的空白墙纸，把日历窗口移开。","#desktop"]
  ],"点一下空白墙纸就能看到小组件，再点一次空白处会恢复各个窗口。"],
  [4,"跨桌面搬运窗口","apps","桌面 1 写笔记，桌面 2 查资料。这回自己把窗口送到目的地。",[
    ["open:notes","先打开备忘录。","dock:notes"],
    ["open:safari","再打开 Safari 浏览器。","dock:safari"],
    ["mission","按 F3 进入调度中心。","bar:window"],
    ["addspace","点加号添加一个桌面。","addspace"],
    ["transferWindow:safari","把下方 Safari 的窗口预览拖到上方「桌面 2」的缩略图上。","space:2"],
    ["space:2","点击桌面 2，看刚才移过来的窗口。","space:2"],
    ["space:1","按 Ctrl + ← 回到桌面 1，或通过调度中心切换。","bar:window"]
  ],"现在可以把笔记和网页放在不同空间了。真机上还可以左右轻扫来回切换。"],
  [4,"从商店带回一个工具","store","如果拿到手的不是磁盘映像，可以去 App Store 搜索。在这里练习获取和卸载一个单位换算工具。",[
    ["open:store","在程序坞打开蓝色的 App Store。","dock:store"],
    ["acquire:units","搜索“换算”，点「随行换算」旁的「获取」，再点「安装」。","get:units"],
    ["open:units","点击「打开」。","dock:units"],
    ["convert","输入一个距离，试试英里和千米之间的换算。","[data-input=conversion]"],
    ["quit:units","按 ⌘Q（Ctrl + Q）退出随行换算。","bar:app"],
    ["dir:apps","在访达左侧进入「应用程序」。","dock:finder"],
    ["trash:travelunits","选中「随行换算」，按 Ctrl + 退格键，或拖到废纸篓。","[data-id=travelunits]"]
  ],"商店下载的 App 可以再次获取。在真机上，商店可能要求你登录 Apple 账户或验证身份。"],
  [5,"把日落送到手机上","phone","旅行结束了，想给手机留张照片。用同一模拟账户的两台设备练习。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:airdrop","在侧栏点击「隔空投送」，也可按 ⇧⌘R（Ctrl + Shift + R）。","go:airdrop"],
    ["sentDevice:phone","将桌面上的「海边日落.jpg」拖到“我的 iPhone”头像上。","[data-receiver=phone]"],
    ["open:phone","点下方「查看 iPhone」按钮，打开模拟手机。","dock:phone"],
    ["phonePage:photos","点手机屏幕中的「照片」。","phonePage:photos"],
    ["phoneImage:sea","打开刚收到的日落照片。",".phone-files .phone-row"]
  ],"同一 Apple 账户的设备可以自动接收。若看不到对方，先检查两台设备的无线局域网和蓝牙。"],
  [5,"接住朋友发来的风景照","photos","这次小满从附近发来一张照片。你来决定接不接收。",[
    ["open:finder","点访达笑脸。","dock:finder"],
    ["dir:airdrop","进入「隔空投送」。","go:airdrop"],
    ["incoming","点击「练习接收」，让模拟联系人发来一张照片。","incoming"],
    ["receive:friend","检查发送者和文件名，点击「接受」。","form .primary"],
    ["dir:downloads","在访达侧栏点击「下载」。","go:downloads"],
    ["quick","选中「码头风景.jpg」，按空格快速查看。",".filearea .item:last-child"]
  ],"收到别人的文件时，你能选择接受或拒绝。Mac 上收到的许多文件可以在「下载」中找到。"],
  [5,"一段文字，跨两块屏幕","notes","手机里有集合地点，电脑上要写行程。试试只拷贝一次。",[
    ["open:phone","从左上角苹果菜单选择「iPhone 镜像」，打开模拟手机。","bar:apple"],
    ["phonePage:notes","打开手机里的「备忘录」。","phonePage:notes"],
    ["phoneCopy","点文字下方的「拷贝」。","phoneCopy"],
    ["open:notes","在 Mac 程序坞里打开「备忘录」。","dock:notes"],
    ["newnote","按 ⌘N（Ctrl + N）新建一条备忘录。","newnote"],
    ["universalPaste:note","按 ⌘V（Ctrl + V），看看手机里的文字是否出现了。",".notes textarea.editor"]
  ],"通用剪贴板会短暂保留内容。真机上要在附近的设备上使用同一 Apple 账户，同时打开接力、无线局域网和蓝牙。"],
  [5,"在电脑上接着读","safari","路上只看了一半攻略。翻开电脑，接着读同一页。",[
    ["open:phone","从模拟苹果菜单选择「iPhone 镜像」。","bar:apple"],
    ["phonePage:safari","点手机上的指南针，打开 Safari 浏览器。","phonePage:safari"],
    ["handoff:trip","找到 Mac 程序坞右边带手机角标的指南针，点它接力。","continueWeb"],
    ["readlater:trip","按 ⇧⌘D（Ctrl + Shift + D）把这页存进阅读列表。","sShare"]
  ],"看到程序坞里的设备小角标，就可以接着处理另一台设备上的任务。"],
  [5,"让替身替你指路","finder","车票还在练习文件夹。把替身搬到桌面，给原件留一个入口。",[
    ["dir:practice","双击桌面「练习文件」。","[data-id=practice]"],
    ["select:ticket","选中「车票信息.txt」。","[data-id=ticket]"],
    ["alias:ticket","右击车票，选「制作替身」。也可以按 Ctrl + Alt + A。","bar:file"],
    ["movefile:desktop","把带小箭头的替身拖到右上方的桌面空白处。",".alias-badge"],
    ["original:ticket","选中桌面的替身，按 ⌘R（Ctrl + R）显示原身。","#desktop .alias-badge"]
  ],"替身记录的是文件的位置关系。删掉替身，原件还在。移动原件，替身仍然能跟着它走。"],
  [5,"把五张照片摆在一起","preview","旅途结束后选一张封面。可以先把五张摆在一起再决定。",[
    ["open:finder","打开访达，点「图片」。","dock:finder"],
    ["dir:samples","打开「图片」中的「旅行相册」。","go:pictures"],
    ["quick","按 ⌘A（Ctrl + A）全选，再按空格。",".filearea .item"],
    ["quickGrid","按 ⌘Return（Ctrl + Enter）或点四个小方框，打开索引表。","quick-grid"],
    ["quickChoice:mount","点「碧湖泛舟.jpg」。","quick-pick:mount"],
    ["quickRotate:mount","点击向左旋转按钮。","quick-rotate"]
  ],"空格快速查看时，多选可以一次比较多份文件。返回访达后仍可以撤销刚才的旋转。"],
  [5,"圈出明天的集合点","preview","发路线图之前，先在照片上给集合地点做个醒目标记。",[
    ["select:sea","单击桌面「海边日落.jpg」。","[data-id=sea]"],
    ["quick:sea","按空格进入快速查看。","[data-id=sea]"],
    ["markup","点右上角的笔形按钮进入标记。","quick-ink"],
    ["tool:ellipse","选择椭圆工具。","markTool:ellipse"],
    ["marked:sea","在照片上拖出一个圆圈，点击「完成」。","[data-do=savePicture]"]
  ],"标记跟着图片保存。回到编辑页，还可以复原到原始状态。"],
  [5,"桌上只留下一个应用","apps","打开三个应用，再练习只保留你要看的那一个。",[
    ["open:finder","打开访达。","dock:finder"],
    ["open:notes","接着打开备忘录。","dock:notes"],
    ["open:safari","再打开 Safari。","dock:safari"],
    ["isolate:safari","按 ⌥⌘H（Ctrl + Alt + H）隐藏其他应用。也可以点左上方的 Safari 浏览器菜单。","bar:app"],
    ["showAll","在 Safari 浏览器菜单里选「全部显示」。","bar:app"],
    ["switchTo:notes","按住 Ctrl 再按 Tab，选择备忘录后松开 Ctrl。","bar:window"]
  ],"⌘Tab 在应用间切换。想在同一应用的多扇窗口间切换，试试 ⌘ 加 Tab 上方的反引号键。"],
  [5,"时间机器找回旧照片","clock","在模拟桌面备份一次，再把一张照片从废纸篓中清掉，体验恢复流程。",[
    ["backup","点击右上角带逆时针箭头的时钟，选「立即备份」。","backupMenu"],
    ["trash:sea","选中海边照片，按 Ctrl + 退格键。","[data-id=sea]"],
    ["empty","右击废纸篓，选择「清倒废纸篓」并确认。","bin"],
    ["browseBackup","重新点菜单栏的时间机器，选择「浏览时间机器备份」。","backupMenu"],
    ["recover:sea","在备份中选「海边日落.jpg」，点击「恢复」。","recoverItem:sea"],
    ["quick:sea","回到桌面，按空格检查已经恢复的照片。","[data-id=sea]"]
  ],"时间机器可以把文件放回原来的位置。练习室保存的是虚拟文件版本，真机需要配置自己的备份磁盘。"],
  [6,"把出行清单另存一份","text","今天给行程表戴一颗绿点，让整理好的资料更容易找到。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:downloads","单击「下载」。","go:downloads"],
    ["file:trip","双击「周末出游.txt」。","[data-id=trip]"],
    ["picker:save","点击文本编辑工具栏最右侧的「存储为」，也可以按 Ctrl + Shift + S。","saveas"],
    ["save:documents","把位置选为「文稿」，点绿色标签，再用新名字保存。",".save-row select"],
    ["dir:tag-3","回到访达，从侧栏找到绿色标签。","dock:finder"],
    ["quick","单击刚才存的副本，再按空格。",".filearea .item"]
  ],"有了副本，就可以放心改动内容。真机中如果找不到「存储为」，按住 Option 再打开文件菜单。"],
  [6,"让文稿回到上一版","text","原本说好带三明治，后来又改主意。把文稿改掉，再让旧计划回来。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:downloads","进入下载文件夹。","go:downloads"],
    ["file:trip","双击「周末出游.txt」。","[data-id=trip]"],
    ["replaceText","按 Ctrl + F，查找“三明治”，替换为“饭团”，点「全部替换」。","findText"],
    ["save","按 ⌘S（Ctrl + S）保存新版本。","save"],
    ["versions","点顶部「文件」，打开「复原到」。","bar:file"],
    ["revertDoc","在右上角的版本菜单选最早的第 1 版，再点「恢复」。",".version select"]
  ],"恢复前可以同时对照新旧内容。想两个都留下，选择「恢复副本」。"],
  [6,"桌面角落里的开关","settings","把调度中心藏在左上角，下次只需要移动鼠标。",[
    ["open:settings","打开系统设置。","dock:settings"],
    ["page:dock","在侧栏找到「桌面与程序坞」。","page:dock"],
    ["corners","滚动右侧，打开「触发角」，将左上角设成调度中心，点「完成」。","corners"],
    ["corner:mission","移动鼠标到模拟屏幕最左上角，停留片刻。","#desktop"]
  ],"触发角还可以设置成显示桌面、锁定屏幕或打开通知中心。"],
  [6,"十秒找回第二扇窗","finder","从两扇访达窗口中找出刚才收起来的那一扇。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:documents","进入「文稿」。","go:documents"],
    ["open:finder","按 ⌘N（Ctrl + N）新开第二扇访达窗口。","bar:file"],
    ["dir:downloads","在新窗口打开「下载」。","go:downloads"],
    ["min:finder","按 ⌘M（Ctrl + M）收起下载窗口。","min"],
    ["expose:finder","按 Shift + F3，或右击程序坞里的访达图标，选择「显示所有窗口」。","dock:finder"],
    ["restore:finder","从预览中选择「下载 · 已最小化」。","#board [data-win]:last-child"]
  ],"调度中心看全部窗口，应用程序窗口视图可以专门找回某个应用的窗口。"],
  [6,"找出还在运行的应用","activity","备忘录的窗口关了，它还在吗？用相当于任务管理器的工具查一查。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["close:notes","用红点关掉窗口。","close"],
    ["open:activity","按 F4，搜“活动监视器”，按回车。","spot"],
    ["process:notes","选中列表里的「备忘录」。看看它的窗口数。","process:notes"],
    ["stopped:notes","点工具栏的停止图标，再选择「退出」。","stopApp"]
  ],"窗口数为零时应用仍然可以运行。遇到应用没有响应，真机也提供「强制退出」选项。"],
  [6,"初识终端，看看我在哪","terminal","终端和访达可以到达同一处地方。这次用英文命令去找出游清单。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:utilities","按 ⇧⌘U（Ctrl + Shift + U）进入实用工具。","bar:go"],
    ["open:terminal","双击「终端」。","[data-id=app-terminal]"],
    ["pwd","输入 pwd，按回车查看当前路径。",".prompt-input"],
    ["cd:downloads","输入 cd ~/Downloads 并回车。注意 cd 后有空格。",".prompt-input"],
    ["ls","输入 ls，按回车列出文件。",".prompt-input"],
    ["shellOpen:downloads","输入 open . 并回车。这里的点表示当前位置。",".prompt-input"]
  ],"访达出现了同样的文件。以后看到 /Users/guest/Downloads，就知道它对应「下载」。"],
  [6,"拖给终端看","terminal","不想手打又长又复杂的路径？把文件直接拖给终端。",[
    ["open:terminal","按 F4，输入“终端”，回车。","spot"],
    ["readText:welcome","输入 cat 和一个空格，把桌面上的信拖到终端里，再按回车。","[data-id=welcome]"],
    ["cd:documents","输入 cd ~/Documents 并回车。",".prompt-input"],
    ["shellCreate:folder","输入 mkdir 周末计划 并回车。",".prompt-input"],
    ["shellOpen:documents","输入 open . 并回车，到访达检查刚建好的文件夹。",".prompt-input"]
  ],"拖入文件会填入路径。mkdir 创建目录，open . 用访达打开你所在的位置。"],
  [6,"不靠鼠标切换应用","apps","你在备忘录里记住宿地址，Safari 漏了一条重要信息。试试不用鼠标返回网页。",[
    ["open:safari","先打开 Safari。","dock:safari"],
    ["browse:trip","点击「周末旅行」。","visit:trip"],
    ["open:notes","再打开备忘录。","dock:notes"],
    ["switcher","按住 Ctrl，轻按一次 Tab，先保持 Ctrl 按住。","bar:window"],
    ["switchTo:safari","看到指南针被选中，松开 Ctrl。","#board .current"],
    ["bookmark","按 Ctrl + D，保存当前页面到书签。","bookmark"]
  ],"⌘Tab 会优先选择上一个使用的应用。保持 ⌘ 按住，反复按 Tab 可以继续选择。"],
  [7,"用拼音寄一张明信片","notes","在湖边给朋友写一句「你好，世界」。先把 Windows 输入法切到英文，让练习室接收字母。",[
    ["open:notes","从程序坞打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N，拿一张新便签。","newnote"],
    ["inputSource:pinyin","单击右上角的输入法图标，选择「简体拼音」。","keyboard","找到方框里的「中」或「A」。"],
    ["commitPinyin:你好","输入 nihao，看到「你好」后，按空格选中第一个词。",".notes .editor","候选词在光标下方。按 Esc 清除拼音，重新输入。"],
    ["commitPinyin:世界","按逗号，输入 shijie，再按数字 1 选「世界」。",".notes .editor","按数字键选词。也可以单击对应的候选词。"],
    ["inputSource:system","按 Ctrl + Shift + 空格，切回「跟随 Windows 输入法」。","keyboard","也可以从输入法菜单直接切换。"],
    ["notePin:on","点一下图钉，把这张明信片留在列表顶部。","pinNote"]
  ],"明信片已置顶。真机用 ⌃空格切换输入法，⌘空格打开聚焦。这两个键在 Mac 上各有分工。"],
  [7,"把集合时间标亮","text","早起赶车最容易记混时间。给出游清单第一行加粗，再给它画条下划线。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:downloads","去「下载」找出游清单。","go:downloads"],
    ["file:trip","双击「周末出游.txt」。","[data-id=trip]"],
    ["caret:ArrowUp","在正文里按 Ctrl + ↑，让光标回到文稿开头。",".text .editor"],
    ["extended:ArrowRight","按 Ctrl + Shift + →，选中第一行。",".text .editor","Ctrl + → 到行尾。多按一个 Shift，就能选中沿途文字。"],
    ["format:b","按 Ctrl + B，给选中的集合时间加粗。",".text .editor","如果选区丢了，按 Ctrl + ↑ 后再按 Ctrl + Shift + →。"],
    ["format:u","保持选中，按 Ctrl + U 添加下划线。",".text .editor"],
    ["save:downloads","按 Ctrl + S 存储，留意文稿下方的「富文本」。","save"]
  ],"⌘ 配合方向键能跳到行首、行尾或文稿两端。加上 Shift 就能一边跳，一边选择文字。"],
  [7,"出发前，临时改菜单","text","野餐换成了热汤。保留集合时间，把清单的第二行换成你最想带的东西。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:downloads","单击「下载」。","go:downloads"],
    ["file:trip","打开「周末出游.txt」。","[data-id=trip]"],
    ["caret:ArrowDown","在文稿里按 Ctrl + ↓，跳到整篇文稿末尾。",".text .editor"],
    ["deleteChunk:line","按 Ctrl + 退格键，一口气删到行首。",".text .editor","先把光标放到第二行最后，按住 Ctrl 再按退格键。"],
    ["write:text","在空白的第二行写一样想带的东西。",".text .editor"],
    ["save:downloads","按 Ctrl + S，保存新菜单。","save"]
  ],"⌘Delete 在编辑器里删到行首，在访达里把文件移到废纸篓。看一眼菜单栏，就知道是哪个应用在听。"],
  [7,"忘了命令，找菜单帮忙","finder","要给周末照片建个家，可一时想不起快捷键。让 Mac 从菜单里把命令找出来。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:documents","在边栏进入「文稿」。","go:documents"],
    ["menu:help","点屏幕顶端的「帮助」。","bar:help"],
    ["helpCommand:newfolder","搜索「新建文件夹」，回车执行搜索结果。",".command-filter input","输入「新建文件夹」，选中「文件 › 新建文件夹」。"],
    ["rename","给新文件夹起个名字，按回车。",".rename"]
  ],"帮助里的搜索框会列出当前应用的菜单命令。记得命令中几个字，就能顺便查到它在哪个菜单里。"],
  [7,"两个访达，谁在听？","finder","一个窗口选清单，一个窗口选照片。切回清单，看看空格键会打开哪一份。",[
    ["open:finder","打开第一个访达窗口。","dock:finder"],
    ["dir:downloads","单击边栏的「下载」。","go:downloads"],
    ["select:trip","选中「周末出游.txt」。",".front [data-id=trip]"],
    ["open:finder","按 Ctrl + N，再开一个访达窗口。","bar:file","单击「文件」里的「新建访达窗口」。"],
    ["dir:desktop","在新窗口的边栏里点「桌面」。",".front [data-do='go:desktop']"],
    ["select:sea","在这个窗口里选中「海边日落.jpg」。",".front [data-id=sea]"],
    ["cycle:finder","按住 Ctrl，按一下 Tab 上方的反引号键，回到第一个窗口。","bar:window","也可以点「窗口」里的「循环切换窗口」。"],
    ["quick:trip","直接按空格，检查出现的是不是出游清单。",".front [data-id=trip]"]
  ],"同一个应用内用 ⌘反引号切换窗口，跨应用用 ⌘Tab。每个窗口都会记住自己的选区。"],
  [7,"两张标签，一趟搬完","finder","把出游清单搬到文稿，试试让两个文件夹共用一个窗口。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:downloads","来到「下载」。","go:downloads"],
    ["select:trip","单击「周末出游.txt」。","[data-id=trip]"],
    ["ftab","按 Ctrl + T，新建标签页。","bar:file"],
    ["dir:documents","在新标签页进入「文稿」。","go:documents"],
    ["selectTab:downloads","点回「下载」标签页，观察清单的选中颜色。","ftab:0"],
    ["copy:trip","按 Ctrl + C 拷贝清单。","[data-id=trip]"],
    ["selectTab:documents","切到「文稿」标签页。","ftab:1"],
    ["movefile:documents","按 Ctrl + Alt + V，把清单搬进来。","bar:edit","打开「编辑」，选择「将项目移到这里」。"]
  ],"标签页像摊在同一扇窗口里的两个文件夹。Mac 上按 ⌃Tab 可切到下一页，用 ⇧⌃Tab 往回切。"],
  [7,"在文件夹外看车票","finder","车要开了！不离开桌面文件夹，找出车票信息，并读出发车时间。",[
    ["open:finder","打开访达。","dock:finder"],
    ["dir:desktop","在边栏单击「桌面」。","go:desktop"],
    ["view:list","按 Ctrl + 2 切换为列表。","view:list"],
    ["unfold:practice","点「练习文件」左边的小箭头，展开文件夹。","expandFolder:practice","也可选中文件夹，再按 →。"],
    ["select:ticket","选中缩进一格的「车票信息.txt」。",".front [data-id=ticket]"],
    ["previewPane:on","按 Ctrl + Shift + P，在右边直接查看车票内容。",".front [data-id=ticket]","也可以用「显示」菜单里的「显示预览」。"],
    ["fileGroup:kind","点工具栏的分组按钮，按「种类」分组。","sortmenu","选上方「分组方式」下的「种类」。"]
  ],"08:15 的城际列车，记得带证件！列表里的三角箭头能展开一层，按住 ⌥ 再点可以一次展开多层。"],
  [7,"给灵感一个固定住址","notes","把旅途里的灵感和日常琐事分开，试试在备忘录里建文件夹、移笔记。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["madeNoteFolder","按 Ctrl + Shift + N，给文件夹起个名字，再按回车。","bar:file","从「文件」菜单选择「新建文件夹」。"],
    ["newnote","在新文件夹里，按 Ctrl + N 新建备忘录。","newnote"],
    ["write:notes","写下最想去的地方。",".notes .editor"],
    ["notePin:on","点工具栏的图钉，把这条笔记置顶。","pinNote"],
    ["movedNote:default","点正文上方的文件夹图标，把笔记移到「备忘录」。","moveNote"],
    ["noteFolder:default","点左侧的「备忘录」文件夹，找回刚才的笔记。","noteSection:default"]
  ],"移到另一个文件夹，置顶标记也跟着走。还可以从列表直接把笔记拖到左边的文件夹上。"],
  [7,"网页太长，先找关键词","safari","朋友说「空格」有个藏得很深的用法。把页面换成适合阅读的样子，再去找那句话。",[
    ["open:safari","从程序坞打开 Safari 浏览器。","dock:safari"],
    ["browse:guide","在个人收藏里打开「新手指南」。",".sites [data-do='visit:guide']"],
    ["reader:on","点地址栏左侧的书本图标，打开阅读器。","reader"],
    ["pageFind","按 Ctrl + F，在当前网页里查找。","bar:edit"],
    ["webMatch:空格","在上方查找框输入「空格」。看看黄色高亮落在哪里。",".page-find input"],
    ["endPageFind","按 Esc，收起查找框。","endPageFind"],
    ["pageZoom:110","按 Ctrl + =，把页面放大到 110%。","bar:view","也可以在「显示」里选「放大」。按 Ctrl + 0 恢复原尺寸。"],
    ["reader:off","再点一次蓝色书本，回到原网页。","reader"]
  ],"想浏览整洁的正文，用 ⇧⌘R。找关键词用 ⌘F，按回车可以跳到下一处。"],
  [7,"出游攻略，悄悄打开","safari","周末旅行是个惊喜。先把攻略放到后台，再开一扇单独的无痕窗口看照片。",[
    ["open:safari","打开 Safari 浏览器。","dock:safari"],
    ["backgroundLink:trip","按住 Ctrl，单击个人收藏里的「周末旅行」。先留在起始页。",".sites [data-do='visit:trip']"],
    ["tabselect:1","按 Ctrl + 2，切到第二个标签页。","stab:1"],
    ["readlater:trip","按 Ctrl + Shift + D，把攻略放进阅读列表。","sShare"],
    ["privateWindow","按 Ctrl + Shift + N，新建无痕浏览窗口，观察地址栏。","bar:file"],
    ["browse:photo","在无痕窗口的地址栏输入 photo.mac，按回车。",".front .address"],
    ["close:safari","按 Ctrl + W 关掉这扇窗口，回到刚才的攻略。",".front [data-do=close]"]
  ],"⌘点按可以在后台打开链接。无痕窗口使用深色地址栏，你在里面访问的练习网页会跳过浏览历史。"],
  [7,"没写完的回信去哪了","mail","小满来催出发时间，正好有人敲门。先把写到一半的回复收好，回来后接着写。",[
    ["notifications","点菜单栏最右边的时间，打开通知中心。","notifications"],
    ["noticeRead:mail","点小满发来的「周末见！」，观察程序坞的红色数字。","mailOpen:0"],
    ["composeMail:reply","点回复箭头，检查自动填好的收件人。","reply"],
    ["draftBody","在正文里写一句回复。",".compose textarea"],
    ["savedDraft","按 Ctrl + S，存进草稿箱。","saveMail"],
    ["editDraft","单击刚才的草稿，继续编辑。","[data-do^='editDraft:']"],
    ["send","确认收件人是小满，发送到模拟邮箱。",".compose .primary"]
  ],"草稿会留在本机。点开来信时，程序坞的未读数也会更新。"],
  [7,"毕业实战 · 寻找蓝色湖畔","class","小满想看你收藏的木屋照。去下载指定照片，整理好，再通过标签找到它。这次只给目标，卡住时点提示。",[
    ["open:safari","打开 Safari 浏览器。","dock:safari","在程序坞找蓝色指南针。"],
    ["browse:photo","进入「摄影手记」。",".sites [data-do='visit:photo']","按 Ctrl + L，输入 photo.mac，回车。"],
    ["download:photo","下载木屋照片。","download:photo","在文章下方点「下载照片」。"],
    ["dir:downloads","在访达里查看下载文件夹。","downloads","点程序坞的下载文件夹，再点「在访达中打开」。"],
    ["copy","拷贝这次下载的「湖畔照片.jpg」。",".filearea .item:last-child","别选同一文件夹里的「湖畔木屋.jpg」。选中刚下载的文件后按 Ctrl + C。"],
    ["dir:pictures","前往图片文件夹。","go:pictures","点访达左边的「图片」。"],
    ["movefile:pictures","把原件移到这里。","bar:edit","按 Ctrl + Alt + V。"],
    ["label:4","给这张照片加蓝色标签。","tags","选中照片，点工具栏的标签图标，选蓝色圆点。"],
    ["dir:tag-4","只查看带蓝色标签的文件。","go:tag-4","在边栏向下滚动，点蓝色标签。"],
    ["quick","快速查看你刚整理的木屋照片。",".filearea .item","单击「湖畔照片.jpg」，按空格。"]
  ],"木屋照找到了！按空格收起预览。你刚把浏览、下载、移动、标签和快速查看串成了一次完整的操作。"],
  [8,"让日历提前叫我出门","calendar","和小满约好九点半在码头碰头。给这次约会留一小时，再留十五分钟赶路。",[
    ["open:calendar","打开程序坞里的日历。","dock:calendar"],
    ["calView:day","按 Ctrl + 1，切到「日」视图。","calView:day"],
    ["editPlan:event","按 Ctrl + N，打开新日程。","calAdd","也可以点日历左上角的加号，再选「新建日程」。"],
    ["planDetails","标题写「码头集合」，点下面带小日历的日期那一行。","planDetails"],
    ["timedEvent","勾选「指定时间」，开始设为 09:30，结束设为 10:30，提醒选「提前 15 分钟」，点添加。","[name=timed]","时间可按小时和分钟分别输入。结束日期保留当天。"],
    ["calView:week","按 Ctrl + 2，看看这次集合在一周的哪一天。","calView:week"],
    ["calView:month","按 Ctrl + 3，拉远到整个月。","calView:month"]
  ],"时间和提醒分别存好了。练习室打开时会在右上角弹出提醒。按 ⌘1、⌘2、⌘3、⌘4 可以切换日、周、月、年。"],
  [8,"聚焦里记下出门清单","reminders","快出门时才想起少带了一样东西。用聚焦记下来，给它插一面小旗。",[
    ["spot","按 F4 打开聚焦。","spot"],
    ["quickReminder","输入 nr 带上望远镜，按回车。注意 nr 后面有一个空格。","[data-input=spot]","把 Windows 输入法切成英文输入 nr，再切到中文输入内容。"],
    ["open:reminders","打开提醒事项，找到刚加的望远镜。","dock:reminders"],
    ["selectedTask","点一下「带上望远镜」的文字。",".task:last-of-type .task-body"],
    ["taskFlag:on","按 Ctrl + Shift + F，加一面橙色小旗。","flagTask:3","也可以将鼠标移到任务上，点右侧的旗子。"],
    ["taskFilter:flagged","看左侧，点「旗标」。","taskFilter:flagged"],
    ["check","望远镜装包了！点任务左侧的圆圈。",".task-circle"],
    ["taskFilter:finished","点「已完成」，确认它真的进了背包。","taskFilter:finished"]
  ],"旗标能把重要的事集中起来。换个列表视角，原来的记录仍在。"],
  [8,"日历里也能打钩","reminders","给相机充电这件事，既要出现在今天的日历上，也要能在清单里打勾。",[
    ["open:reminders","打开提醒事项。","dock:reminders"],
    ["selectedTask","点第一条「给相机充电」的文字。",".task:first-of-type .task-body"],
    ["scheduledTask","按 Ctrl + T，设为今天。",".task.picked","选中任务后按住 Ctrl 再按 T。"],
    ["open:calendar","在程序坞打开日历。","dock:calendar"],
    ["calView:day","按 Ctrl + 1，留意时间表上方的「全天」。","calView:day"],
    ["check","点「给相机充电」前的空心圆。","[data-calendar-task='0'] [data-do='check:0']"],
    ["open:reminders","点程序坞里的提醒事项。","dock:reminders"],
    ["taskFilter:finished","去「已完成」看看，刚才的操作已经同步。","taskFilter:finished"]
  ],"在提醒事项里安排日期，日历就会显示它。哪边完成都只需打一次钩。"],
  [8,"单独收好旅行清单","reminders","备忘录放灵感，提醒事项放行动。建一个专门的列表，顺手演练一次误删恢复。",[
    ["open:reminders","打开提醒事项。","dock:reminders"],
    ["madeList","按 Ctrl + Shift + N，起名「旅行」，选喜欢的颜色并回车。","newPlanGroup"],
    ["task","点下方「新提醒事项」，写「装好充电器」并回车。",".addline"],
    ["selectedTask","点一下刚写下的提醒事项。",".task-body"],
    ["trashTask","按退格键删除这条提醒事项。",".task.picked","也可以右击选中项，点「删除」。"],
    ["taskFilter:deleted","从左侧找到「最近删除」，点进去。","taskFilter:deleted"],
    ["restoredTask","点右边的「恢复」，看它回到哪个列表。","restoreTask:3"]
  ],"找回来的充电器仍在旅行清单。刚刚误删时，按 ⌘Z 也能直接撤销。"],
  [8,"这周的散步，挪到明天","calendar","朋友临时有事，约会改到明天。先把一个日程移走，再试试撤销。",[
    ["open:calendar","打开日历。","dock:calendar"],
    ["calView:week","按 Ctrl + 2 切到周视图。","calView:week"],
    ["selectPlan","按 Tab 选中「湖边散步」。","[data-appointment^='0@']","看到日程颜色加深就选中了。"],
    ["planMoved","同时按 Ctrl + Alt + →，把日程往后移一天。","[data-appointment^='0@']","也可以把散步日程拖到相邻的下一天。"],
    ["planUndo","按 Ctrl + Z，撤销这次改期。","bar:edit"],
    ["planRedo","按 Ctrl + Shift + Z，把散步再次移到明天。","bar:edit"],
    ["calDay","按 Ctrl + T 回到今天。","month:0"]
  ],"移动一整天用左右方向键，在日、周视图里微调时间用上下方向键。真机上按住 ⌃ 和 ⌥，每次调整十五分钟。"], 
  [9,"给两个桌面换上不同风景","settings","想让工作和休息一眼就能分清？保留这片蓝色湖光，再给第二张桌面换上木屋。",[
    ["open:settings","打开系统设置。","dock:settings"],
    ["page:wall","点左侧的「墙纸」。","page:wall"],
    ["mission","按 F3，打开调度中心。","bar:window"],
    ["addspace","点击加号，添加第二张桌面。","addspace"],
    ["space:1","单击「桌面 1」，回到刚才的设置窗口。","space:1"],
    ["assignedDesktop:settings","右击程序坞里的系统设置，选择「分配给」下的「所有桌面」。","dock:settings","现在设置窗口可以和你一起切换桌面。"],
    ["space:2","按 Ctrl + →，观察系统设置窗口跟了过来。","bar:window","也可按 F3 选桌面 2。"],
    ["wallSet:lake","在墙纸里选「木屋」。让「在所有空间中显示」保持关闭。","wall:lake"],
    ["space:1","按 Ctrl + ←，检查第一张桌面上的蓝色湖光。","bar:window"]
  ],"应用可以跟着你，墙纸可以各不相同。右击程序坞里的应用，选「分配给」下的「无」即可取消绑定。"],
  [9,"把一张照片铺满桌面","photos","今天就让海边日落当背景。试试从文件出发，再用系统设置改变照片的显示方式。",[
    ["select:sea","点一下桌面上的「海边日落.jpg」。","[data-id=sea]"],
    ["wallSet:picture-sea","右击照片，选「设为桌面图片」。","[data-id=sea]"],
    ["open:settings","打开系统设置。","dock:settings"],
    ["page:wall","进入「墙纸」。","page:wall"],
    ["wallFit:contain","把右上角的「填充屏幕」改为「适合屏幕」，看看完整画幅。","[data-input=wallFit]"],
    ["wallFit:cover","再选回「填充屏幕」，比较画面边缘。","[data-input=wallFit]"]
  ],"适合屏幕可以看到照片全貌。填充屏幕会铺满屏幕，照片与屏幕的比例不同时，边缘会被裁去一部分。"],
  [9,"让桌面提醒我充电","reminders","小组件也能完成任务。把清单放在桌面，给相机插上电源，然后勾掉第一项。",[
    ["widgets","右击墙纸，打开「编辑小组件」。也可以从通知中心进入。","notifications"],
    ["widget:reminders","选择桌面，在图库里搜索「提醒事项」，点下方加号。","widgetChange:reminders"],
    ["widgetSize:reminders","点「完成」。右击刚添加的提醒事项小组件，选「中型」。","#widgets .w-reminders"],
    ["widgetChecked","直接在小组件里点「给相机充电」左侧的圆圈。","#widgets .widget-task"],
    ["open:reminders","点击程序坞里的提醒事项。","dock:reminders"],
    ["taskFilter:finished","点「已完成」核对记录。","taskFilter:finished"]
  ],"想让桌面更清爽，右击小组件选择移除。原来的待办和完成记录依然保存在提醒事项里。"],
  [10,"日落到底是几点？","preview","小满发来一份三页的行程表。她只想知道，几点到码头能赶上日落？",[
    ...openGuideSteps.slice(0,2),
    ["select:weekendGuide","单击「湖边的周六.pdf」，先选中它。","[data-id=weekendGuide]"],
    ["quick:weekendGuide","按空格，看看封面上的小船。","[data-id=weekendGuide]"],
    ["quickPdf:2","按一下 ↓ 翻到第二页。现在看到林间小径了吗？","quick-pdfNext"],
    ["file:weekendGuide","点右上角「打开」，在「预览」里继续看。","quickOpen:weekendGuide"],
    ["pdfFind","按 Ctrl + F，叫出文稿内的搜索框。","pdfFind"],
    ["pdfMatch:日落","输入「日落」，留意页码和匹配次数。","[data-input=pdfSearch]"],
    ["pdfHit:2","点搜索框旁的右箭头，跳到第二处「日落」。","pdfHit:1"],
    ["pdfEndFind","看清左边那一行的时间后，按 Esc 关闭搜索。","pdfEndFind"]
  ],"17:10，码头见！第一次搜到的是页眉，第二次才是行程。真机上也可以用 ⌘F 在文稿里查找。"],
  [10,"把路线单独装进口袋","preview","去徒步的伙伴只需要「木屋以北」。先认清页面方向，再把这一页单独拿出来。",[
    ...openGuideSteps,
    ["pdfPage:2","在缩略图边栏选第 2 页。","pdfGo:1"],
    ["pdfRotated:2","按 Ctrl + L，让小径向左转一次。","pdfTurn"],
    ["pdfUndo:2","按 Ctrl + Z，把树扶正。","bar:edit"],
    ["pdfRedo:2","按 Ctrl + Shift + Z，看看重做的效果。","bar:edit"],
    ["pdfUndo:2","再按 Ctrl + Z，让手册回到正向。","bar:edit"],
    ["pdfExtracted:2","点边栏底部的双页按钮，把第 2 页提取到桌面。","pdfExtract","也可以把第 2 页的缩略图拖到桌面空白处。"]
  ],"桌面上多了一份单页 PDF，原手册仍有三页。真机上试试把「预览」里的缩略图直接拖到桌面。"],
  [10,"剪一个森林开场","preview","摄影组想把树林安排在第一幕。给三页手册重新排一次顺序，再试一次删页和反悔。",[
    ...openGuideSteps,
    ["pdfReordered:1","按住第 2 页缩略图，拖到第 1 页缩略图上松开。","pdfGo:1","把森林拖到小船的位置。"],
    ["pdfPage:2","选中现在排在第 2 页的小船。","pdfGo:1"],
    ["pdfRemoved:2","点边栏下方的废纸篓，看看总页数。","pdfDelete"],
    ["pdfUndo:2","按 Ctrl + Z，让小船回来。","bar:edit"],
    ["pdfSaved","按 Ctrl + S 存储，检查第一张是不是树林。","bar:file"]
  ],"现在是树林、小船、日落。要删除一页，也可以选中缩略图后按退格键。"],
  [10,"给集合地点画重点","preview","同伴总在西码头等。用荧光笔标出正确的集合点，再给整张照片画框。",[
    ...openGuideSteps,
    ["pdfTools:true","点击窗口顶部的画笔，展开标记工具栏。","pdfMark"],
    ["pdfMarked:1","选「高亮」，拖过照片下方第二行的「东码头集合」。",".pdf-paper","在 09:30 右边，从「东」字左上方拖到「合」字右下方。"],
    ["pdfPen:box","切换到「方框」。","pdfPen:box"],
    ["pdfMarked:1","从照片左上角拖到右下角，框住小船和山。",".pdf-paper","拖动时会出现红色轮廓。"],
    ["pdfTools:false","点标记栏右边的「完成」。",".pdf-markbar [data-do=pdfMark]"]
  ],"高亮用来提醒读者看文字，方框适合圈出图中位置。选中文字后右击，也能给整段加上高亮。"],
  [10,"一张能塞进邮件的照片","finder","朋友只想看一张小样。给碧湖上的小船做一份长边 640 像素的 PNG 副本。",[
    ...openAlbumSteps,
    ["select:mount","选中「碧湖泛舟.jpg」。","[data-id=mount]"],
    ["fileActions","右击选中的照片，点「快速操作」。","[data-id=mount]"],
    ["convertSheet","选「转换图像」。","convertImages"],
    ["convertedImages:png","格式选 PNG，大小选「中型」，再点「转换」。",".convert-images [name=format]","中型的长边为 640 像素。"],
    ["quick","按空格，检查访达刚刚选中的小样。",".front .item.selected"]
  ],"同一文件夹里保留了原图和小样。回自由桌面后，可以从访达的「文件」菜单导入一张 Windows 照片试试。"],
  [10,"把两张照片订成一本书","finder","你是这本小相册的编辑。封面用湖畔木屋，翻开才是碧湖里的小船。",[
    ...openAlbumSteps,
    ["select:lake","先点「湖畔木屋.jpg」。","[data-id=lake]"],
    ["photoPair","按住 Ctrl 再点「碧湖泛舟.jpg」，选中两张。","[data-id=mount]","用 Ctrl 模拟按住 Command 多选。"],
    ["fileActions","右击选中的任意一张，选「快速操作」。","[data-id=mount]"],
    ["combinedPdf:pdf","点「创建 PDF」，等新文件被选中。","makePdf"],
    ["quick","按空格，确认封面是湖畔木屋。",".front .item.selected"],
    ["quickPdf:2","按 ↓ 翻到第二页，找找那只小船。","quick-pdfNext"]
  ],"两张照片变成了一份可翻页的文稿。改变选择顺序，还能换一个封面。"],
  [10,"打印时把中间一页跳过去","preview","小满只参加早晨和傍晚的活动。帮她把第一、三页另存成一份两页的 PDF。",[
    ...openGuideSteps,
    ["printDialog:preview","按 Ctrl + P。真机上用 ⌘P 打开打印面板。","bar:file"],
    ["printCustom","将「页码」改成「指定范围」。",".print-sheet [name=range]"],
    ["printRange:1,3","在范围里输入 1,3。看看左下角预计保存几页。",".print-sheet [name=custom]","用逗号分开两页。输入 1-3 会包含中间的第 2 页。"],
    ["printSave:custom","点左下角的「PDF」按钮。",".print-pdf"],
    ["printedPdf:documents","改名为「晨昏」，位置选「文稿」，点「存储」。",".print-save [name=filename]"],
    ["quick","按空格查看刚生成的 PDF。",".front .item.selected"],
    ["quickPdf:2","按 ↓，确认第二页是「最后一束光」。","quick-pdfNext"]
  ],"总共两页，中间的徒步路线已经跳过了。存到自由桌面的 PDF 可以在访达选中后，从「文件」菜单导出到 Windows。"],
  [10,"给备忘录留一份纸样","notes","把相机清单做成小纸条。试试换小一号的 A5 纸，横过来摆放。",[
    ["open:notes","打开备忘录。","dock:notes"],
    ["newnote","按 Ctrl + N，新建一条备忘录。","newnote"],
    ["write:notes","输入「带上相机」或你最想随身带的一样东西。",".notes .editor"],
    ["printDialog:notes","按 Ctrl + P 打开打印面板。","bar:file"],
    ["printLayout","纸张大小选 A5，方向改成横向。",".print-sheet [name=paper]"],
    ["printSave:all","点左下角的「PDF」。",".print-pdf"],
    ["printedPdf:documents","位置保留「文稿」，点「存储」。",".print-save .primary"],
    ["quick","按空格检查横向纸条。",".front .item.selected"]
  ],"备忘录可以接着改，PDF 留下刚才的版本。邮件、网页和文本编辑里的文稿也可以这样保存。"],
  [10,"小径走丢了，把它插回来","preview","假装把树林这一页弄丢一次，再从单页副本把它拼回原处。",[
    ...openGuideSteps,
    ["pdfPage:2","点第 2 页「木屋以北」。","pdfGo:1"],
    ["pdfExtracted:2","点边栏底部的双页按钮，把第 2 页留一份在桌面。","pdfExtract"],
    ["pdfRemoved:2","点边栏的废纸篓，移除手册里的第 2 页。","pdfDelete"],
    ["pdfPage:1","点小船封面，新页面会插在它后面。","pdfGo:0"],
    ["pdfInsertMenu","点缩略图边栏下方的加号。","pdfInsert"],
    ["pdfMerged:2","选刚才提取的「湖边的周六 第 2 页.pdf」。","#pop [data-do^='insertDoc:']"],
    ["pdfSaved","检查三页顺序，按 Ctrl + S 存储。","bar:file"]
  ],"小船、林间小径、码头日落都回来了。在两份 PDF 之间直接拖动缩略图，也可以把所需页面放到一起。"],
  [10,"忘了文件名，只记得一句话","apps","你只记得手册里有一句「溪边休息」，还有它在文稿里。让聚焦替你翻书。",[
    ["spot","按 F4 或点右上角的放大镜。","spot"],
    ["spotFilter:documents","输入「文稿」，按 Tab。搜索框左边会多出一个蓝色的范围标签。","[data-input=spot]"],
    ["spotContent:weekendGuide","输入「溪边休息」，等聚焦找到手册第 2 页。","[data-input=spot]","聚焦会查找 PDF 中能选取的文字。"],
    ["spotOpened:2","按回车，直接跳到手册里提到小溪的那一页。",".spot [data-do='stack:weekendGuide']"],
    ["pdfBookmark:2","点击下方的书签图标，记住这一页。","pdfBookmark"]
  ],"13:45，去听溪水穿过树根。下次点「显示」里的「目录」，就可以直接找到这张书签。"],
  [10,"把两段行程摊开比较","preview","上午坐船，下午徒步。把两页摊在一起，看看从午餐到出发有多久。",[
    ...openGuideSteps,
    ["menu:view","点屏幕顶部的「显示」。","bar:view"],
    ["pdfMode:pair","选「双页」。让上午和下午并排出现。","pdfMode:pair"],
    ["pdfPage:2","点右边那一页，注意页码和蓝色边框。",".pdf-pair .pdf-paper[data-index='1']"],
    ["pdfOutline:true","再点「显示」，选「目录」。","bar:view"],
    ["pdfPage:3","点目录里的「最后一束光」。",".pdf-contents [data-page='2']"],
    ["pdfMode:scroll","在「显示」菜单选「连续滚动」。","bar:view"],
    ["pdfPage:2","向上滚动一页，或点目录里的「木屋以北」。",".pdf-contents [data-page='1']"]
  ],"11:30 到 13:00，一共一个半小时。长文稿可以连续读，要对比两页时用双页，要找章节时点目录。"],
  [10,"把行程表带到手机上","phone","准备出门了。把手册投送到练习 iPhone，在小屏上验证路线，再传一份回来。",[
    ...openGuideSteps.slice(0,2),
    ["select:weekendGuide","单击「湖边的周六.pdf」。","[data-id=weekendGuide]"],
    ["shareSheet:weekendGuide","右击手册，点「共享」。","[data-id=weekendGuide]"],
    ["sentDevice:phone","点击「我的 iPhone」头像。","[data-receiver=phone]"],
    ["open:phone","点左上角苹果菜单，选择「iPhone 镜像」。","bar:apple"],
    ["phonePage:files","在模拟手机上打开「文件」。","phonePage:files"],
    ["phoneDocument","点刚收到的「湖边的周六.pdf」。",".phone-files .phone-row"],
    ["phonePdf:2","点击手机里的右箭头，翻到森林那页。","phonePdf:1"],
    ["receive","往下滚动，在手机上点「隔空投送到 Mac」。","returnDrop"],
    ["open:finder","点程序坞里的访达。","dock:finder"],
    ["dir:downloads","点「下载」，找找刚传回来的手册。","go:downloads"],
    ["quick","点选刚收到的 PDF，按空格核对内容。",".front .item:has(.pdf-icon)"]
  ],"在「文稿」和「下载」各有一份同名手册。投送练习使用模拟设备，两份文稿可以分开编辑。"],
  ...windowLessons,
  ...writingLessons,
  ...browserLessons,
  ...finderLessons,
  ...documentLessons,
  ...systemLessons,
  ...powerLessons,
  ...connectedLessons,
  ...(typeof devLessons!=="undefined"?devLessons:[])
];
const shortcuts=[
  ["系统设置中查找","⌘ F","Ctrl + F"],["系统设置后退与前进","⌘ [ / ]","Ctrl + [ / ]"],
  ["显示字体面板","⌘ T","Ctrl + T（文本编辑、备忘录）"],
  ["切换纯文本和多信息文本","⇧ ⌘ T","Ctrl + Shift + T（文本编辑）"],
  ["调整字号","⌘ + / −","Ctrl + = / −（文本编辑）"],
  ["链接到网页","⌘ K","Ctrl + K（文本编辑）"],
  ["显示或隐藏标尺","⌘ R","Ctrl + R（文本编辑）"],
  ["存储时前往桌面","⌘ D","Ctrl + D（存储面板）"],
  ["打开面板内查看文件","空格","空格（选中文件后）"],
  ["打开面板内查看上层目录","⌘ ↑","Ctrl + ↑（文件夹内）"],
  ["连接服务器","⌘ K","Ctrl + K"],["打开网络","⇧ ⌘ K","Ctrl + Shift + K"],
  ["打开上层文件夹并保留原窗口","⌥ ⌘ ↑","Ctrl + Alt + ↑"],["放映所选文件","⌥ ⌘ Y","Ctrl + Alt + Y"],
  ["快速查看所选文件","⌘ Y","Ctrl + Y"],["清倒废纸篓","⇧ ⌘ Delete","Ctrl + Shift + 退格键"],
  ["最小化当前应用的所有窗口","⌥ ⌘ M","Ctrl + Alt + M"],["在不同磁盘之间移动","⌘ 拖移","按住 Ctrl 拖动"],
  ["显示或隐藏访达工具栏","⌥ ⌘ T","Ctrl + Alt + Shift + T"],
  ["将项目添加到访达工具栏","⌘ 拖移","按住 Ctrl 拖动到工具栏"],
  ["访达搜索文件","⌘ F","Ctrl + F"],["添加一组搜索条件","⌥ 点按搜索栏的加号","Alt + 单击搜索栏的加号"],
  ["显示或隐藏隐藏项目","⇧ ⌘ .","Ctrl + Shift + 句点"],["在前往菜单里显示资源库","按住 ⌥","按住 Alt"],
  ["访达显示选项","⌘ J","Ctrl + J"],["多个项目的摘要简介","⌃ ⌘ I","Ctrl + Alt + I"],
  ["切换七种收藏标签","⌃ 1 至 7","Ctrl + Alt + 1 至 7"],["批量重新命名","选中多项，右击再重新命名","选中多项后按 Enter"],
  ["Safari · 前往主页","⇧ ⌘ H","Ctrl + Shift + H"],
  ["显示或隐藏书签边栏","⌃ ⌘ 1","Ctrl + Alt + 1"],["显示或隐藏阅读列表","⌃ ⌘ 2","Ctrl + Alt + 2"],
  ["将链接加入阅读列表","⇧ 点按链接","Shift + 单击链接"],["显示标签页概览","⇧ ⌘ \\","Ctrl + Shift + 反斜杠"],
  ["查看标签页访问记录","按住前进或后退按钮","长按前进或后退按钮"],
  ["查看访问记录中的网址","⌥ 按住前进或后退按钮","Alt + 长按箭头"],
  ["在新标签页中打开文件夹内的书签","⌘ 点按书签文件夹","Ctrl + 单击书签文件夹"],
  ["备忘录 · 核对清单","⇧ ⌘ L","Ctrl + Shift + L"],["标记为完成 / 取消标记","⇧ ⌘ U","Ctrl + Shift + U"],
  ["增加 / 减少缩进","Tab / ⇧ Tab","Tab / Shift + Tab"],
  ["插入表格","⌥ ⌘ T","Ctrl + Alt + T"],["在表格中插入行或列","⌥ ⌘ 方向键","Ctrl + Alt + 方向键"],
  ["备忘录 · 添加链接","⌘ K","Ctrl + K"],["跟随链接后退 / 前进","⌥ ⌘ [ / ]","Ctrl + Alt + [ / ]"],
  ["复制备忘录","⌘ D","Ctrl + D"],["搜索所有备忘录","⌥ ⌘ F","Ctrl + Alt + F"],
  ["跳到段落开头 / 结尾","⌥ ↑ / ↓","Alt + ↑ / ↓"],["选择到段落边界","⇧ ⌥ ↑ / ↓","Alt + Shift + ↑ / ↓"],
  ["剪贴板历史","⌘ 空格 后按 ⌘ 4","F4 后按 Ctrl + 4"],
  ["在邮件里附加文件","⇧ ⌘ A","Ctrl + Shift + A"],
  ["填充 / 居中 / 恢复窗口","Fn ⌃ F / C / R","按住 F6 和 Ctrl，再按 F / C / R"],
  ["移动到半屏","Fn ⌃ 方向键","F6 + Ctrl + 方向键"],
  ["排列两扇窗口","Fn ⌃ ⇧ 方向键","F6 + Ctrl + Shift + 方向键"],
  ["排列三扇窗口","Fn ⌃ ⌥ ⇧ 方向键","F6 + Ctrl + Alt + Shift + 方向键"],
  ["加速边缘平铺","⌥ 拖移窗口","Alt + 拖移窗口"],
  ["访达中拷贝路径名称","⌥ ⌘ C","Ctrl + Alt + C"],["查看上层路径","⌘ 点按窗口标题","Ctrl + 单击窗口标题"],
  ["聚焦里限定文件位置或 App","输入位置或 App 名后按 Tab","如 文稿 + Tab"],
  ["查找下一处 / 上一处 PDF 文字","⌘ G / ⇧ ⌘ G","Ctrl + G / Ctrl + Shift + G"],
  ["把焦点移到菜单栏","⌃ F2","Ctrl + F2"],
  ["打印与存储 PDF","⌘ P","Ctrl + P"],["在 PDF 中查找","⌘ F","Ctrl + F"],
  ["PDF 向左 / 向右旋转","⌘ L / R","Ctrl + L / R"],["PDF 放大 / 缩小","⌘ + / −","Ctrl + = / -"],
  ["日历切换日、周、月、年","⌘ 1 至 4","Ctrl + 1 至 4"],
  ["日历回到今天 / 前往日期","⌘ T / ⇧ ⌘ T","Ctrl + T / Ctrl + Shift + T"],
  ["日历翻到上一个 / 下一个","⌘ ← / →","Ctrl + ← / →"],
  ["选中日程后移动日期或时间","⌃ ⌥ 方向键","Ctrl + Alt + 方向键"],
  ["提醒事项新建列表","⇧ ⌘ N","Ctrl + Shift + N"],
  ["选中提醒事项后加旗标 / 完成","⇧ ⌘ F / C","Ctrl + Shift + F / C"],
  ["将提醒设为今天 / 明天","⌘ T / ⌥ ⌘ T","Ctrl + T / Ctrl + Alt + T"],
  ["隐藏或显示已完成的提醒","⇧ ⌘ H","Ctrl + Shift + H"],
  ["Safari 阅读器","⇧ ⌘ R","Ctrl + Shift + R"],
  ["网页内查找","⌘ F","Ctrl + F"],
  ["页面放大 / 缩小 / 还原","⌘ + / − / 0","Ctrl + = / − / 0"],
  ["后台打开网页","⌘ 点按链接","Ctrl + 单击链接"],
  ["切换至指定标签页","⌘ 1 至 9","Ctrl + 1 至 9"],
  ["新建无痕浏览窗口","⇧ ⌘ N","Ctrl + Shift + N"],
  ["存储邮件草稿","⌘ S","Ctrl + S"],
  ["加粗 / 斜体 / 下划线","⌘ B / I / U","Ctrl + B / I / U"],
  ["删除到行首","⌘ Delete","Ctrl + 退格键（编辑文字时）"],
  ["选择至行首 / 行尾","⇧ ⌘ ← / →","Ctrl + Shift + ← / →"],
  ["菜单命令搜索","⇧ ⌘ /","Ctrl + Shift + /"],
  ["上一个 / 下一个标签页","⇧ ⌃ Tab / ⌃ Tab","Ctrl + Shift + [ / ]"],
  ["访达预览面板","⇧ ⌘ P","Ctrl + Shift + P"],
  ["访达路径栏 / 状态栏","⌥ ⌘ P / ⌘ /","Ctrl + Alt + P / Ctrl + /"],
  ["访达标签页栏","⇧ ⌘ T","Ctrl + Shift + T"],
  ["最近使用 / iCloud 云盘","⇧ ⌘ F / I","Ctrl + Shift + F / I"],
  ["展开 / 折叠列表里的文件夹","→ / ←","→ / ←"],
  ["访达后退 / 前进","⌘ [ / ]","Ctrl + [ / ]"],
  ["切换输入法","⌃ 空格","Ctrl + Shift + 空格"],["行首 / 行尾","⌘ ← / →","Ctrl + ← / →（编辑文字时）"],
  ["文稿开头 / 末尾","⌘ ↑ / ↓","Ctrl + ↑ / ↓（编辑文字时）"],["上一个 / 下一个字词","⌥ ← / →","Alt + ← / →"],
  ["删除前一个字词","⌥ Delete","Alt + 退格键"],["循环切换同一个应用的窗口","⌘ \u0060","Ctrl + \u0060（Tab 上方）"],["存储文稿 / 存储为","⌘ S / ⇧⌥⌘ S","Ctrl + S / Ctrl + Shift + S"],
  ["关闭当前应用的所有窗口","⌥ ⌘ W","Ctrl + Alt + W"],["隐藏其他应用","⌥ ⌘ H","Ctrl + Alt + H"],
  ["只看当前应用窗口","⌃ ↓","Shift + F3"],["在访达中定位应用","⌘ 点按程序坞图标","Ctrl + 单击应用"],
  ["在应用之间切换","⌘ Tab","Ctrl + Tab"],["聚焦搜索","⌘ 空格","Ctrl + 空格 / F4"],["调度中心","⌃ ↑","F3"],
  ["切换桌面","⌃ ← / →","Ctrl + ← / →"],["显示桌面","F11 或 fn + F11","F11"],
  ["新建窗口或文稿","⌘ N","Ctrl + N"],["关闭标签页或窗口","⌘ W","Ctrl + W"],
  ["最小化窗口","⌘ M","Ctrl + M"],["隐藏应用","⌘ H","Ctrl + H"],["退出应用","⌘ Q","Ctrl + Q"],
  ["进入或退出全屏幕","⌃ ⌘ F","Ctrl + Alt + F"],["强制退出窗口","⌥ ⌘ Esc","Ctrl + Alt + Esc"],
  ["快速查看","空格","空格"],["重新命名","Return","Enter"],["打开所选项目","⌘ O","Ctrl + O"],
  ["新建文件夹","⇧ ⌘ N","Ctrl + Shift + N"],["拷贝 / 粘贴","⌘ C / V","Ctrl + C / V"],
  ["将项目移到这里","⌥ ⌘ V","Ctrl + Alt + V"],["撤销 / 重做","⌘ Z / ⇧ ⌘ Z","Ctrl + Z / Ctrl + Shift + Z"],
  ["移到废纸篓","⌘ Delete","Ctrl + Backspace"],["显示简介","⌘ I","Ctrl + I"],["上层文件夹","⌘ ↑","Ctrl + ↑（访达内）"],
  ["表情与符号","⌃ ⌘ 空格","Ctrl + Alt + 空格"],["显示或隐藏程序坞","⌥ ⌘ D","Ctrl + Alt + D"],
  ["用所选项目新建文件夹","⌃ ⌘ N","Ctrl + Alt + N"],["添加到访达边栏","⌃ ⌘ T","Ctrl + Alt + T"],
  ["推出磁盘映像","⌘ E","Ctrl + E"],["访达 · 实用工具","⇧ ⌘ U","Ctrl + Shift + U"],["访达设置","⌘ ,","Ctrl + ,"],["隔空投送","⇧ ⌘ R","Ctrl + Shift + R"],["制作替身 / 显示原身","⌃ ⌘ A / ⌘ R","Ctrl + Alt + A / Ctrl + R"],
  ["访达的四种视图","⌘ 1 / 2 / 3 / 4","Ctrl + 1 / 2 / 3 / 4"],["前往文件夹","⇧ ⌘ G","Ctrl + Shift + G"],
  ["切换访达边栏","⌥ ⌘ S","Ctrl + Alt + S"],["聚焦内分类搜索","⌘ 1 / 2 / 3 / 4","Ctrl + 1 / 2 / 3 / 4"],
  ["聚焦中定位文件","⌘ R","Ctrl + R"],["加入阅读列表","⇧ ⌘ D","Ctrl + Shift + D"],
  ["新建标签页","⌘ T","Ctrl + T"],["选中地址栏","⌘ L","Ctrl + L"],["添加书签","⌘ D","Ctrl + D"],
  ["截全屏 / 区域 / 工具栏","⇧ ⌘ 3 / 4 / 5","Ctrl + Shift + 3 / 4 / 5"],
  ["终端 · 搜索历史命令","⌃ R","Ctrl + R（终端）"],
  ["终端 · 清除屏幕","⌘ K","Ctrl + K（终端）"],
  ["终端 · 放大 / 缩小 / 还原字号","⌘ + / − / 0","Ctrl + = / − / 0（终端）"],
  ["活动监视器 · 切换监控标签","⌘ 1 至 5","Ctrl + 1 至 5（活动监视器）"],
  ["活动监视器 · 检查所选进程","⌘ I","Ctrl + I（活动监视器）"],
  ["活动监视器 · 对所选进程取样","⌥ ⌘ S","Ctrl + Alt + S（活动监视器）"],
  ["计算器 · 基本 / 科学 / 编程器 / 数学笔记","⌘ 1 至 4","Ctrl + 1 至 4（计算器）"],
  ["计算器 · 开启或关闭单位换算","⌥ ⌘ C","Ctrl + Alt + C（计算器）"],
  ["计算器 · 显示或隐藏历史记录","⌥ ⌘ S","Ctrl + Alt + S（计算器）"],
  ["唤醒或关闭 Siri","长按 ⌘ 空格 / 听写键","Alt + 空格 / F6（Siri）"],
  ["关闭 Siri 或写作工具","Esc","Esc（Siri / 写作工具）"],
  ["写作工具 · 重新生成结果","⌘ Return","Ctrl + Enter（写作工具）"],
  ["地图 · 探索 / 驾车 / 卫星视图","⌘ 1 / 2 / 3","菜单「显示」（地图）"],
  ["地图 · 搜索地点 / 路线规划","⌘ F / ⌘ R","搜索框 / 路线规划（地图）"],
  ["资讯 · 今日全部 / 稍后阅读 / 已收藏","⌘ 1 / 2 / 3","边栏智能视图（资讯）"],
  ["资讯 · 收藏 / 加入稍后阅读","⌘ D / ⇧ ⌘ D","工具栏星标 / 眼镜（资讯）"],
  ["资讯 · 增大 / 减小 / 还原字号","⌘ + / − / 0","工具栏 A+ / A−（资讯）"],
  ...(typeof devShortcuts!=="undefined"?devShortcuts:[])
];
const gestures=[
  ["右键菜单","双指轻点","两根手指放在一起，轻点一次。也可以按住 Control 再点按。","鼠标右键",2,"tap"],
  ["滚动","双指上下滑动","开启自然滚动时，手指往上推，内容也向上滑。","鼠标滚轮",2,"vertical"],
  ["缩放","双指捏合或张开","用拇指和食指拉开来放大照片，捏拢来缩小。","预览里的放大镜",2,"pinch"],
  ["调度中心","三指向上轻扫","一次看到所有打开的窗口。部分 Mac 设置为四指。","按 F3",3,"up"],
  ["切换空间","三指左右轻扫","在不同桌面间移动，部分设置使用四指。","Ctrl + 左右方向键",3,"horizontal"],
  ["显示桌面","拇指与三指张开","把窗口暂时推到一边，露出桌面。","按 F11",4,"spread"],
  ["应用窗口","三指向下轻扫","你会看到当前应用的所有窗口，适合找回某一份文稿。","按 Shift + F3",3,"down"],
  ["切换页面","双指左右轻扫","向右返回上一页，向左前进一页。在 Safari 里试试。","Ctrl + [ 或 Ctrl + ]",2,"pages"],
  ["旋转照片","双指转动","像转动一张纸那样，两指绕中点旋转。","预览里的旋转按钮",2,"twist"],
  ["通知中心","从右边缘向左轻扫","将两根手指放到触控板右边缘，向内滑动。","点击右上角的时间",2,"edge"],
  ["显示 App","拇指与三指捏合","四指同时向掌心靠拢，找到已安装的应用。","点程序坞中的 App",4,"gather"]
];

function keyGuide() {
  return `<div class="keyguide"><p>真机上，⌘ Command 紧挨空格键。这里用 Windows 键盘练习，下表右列是你要按的键。</p>
  <div><kbd>⌘ Command</kbd> → <kbd>Ctrl</kbd>　 <kbd>⌥ Option</kbd> → <kbd>Alt</kbd></div>
  <p>⇧ 是 Shift，⌃ 是 Mac 的 Control。遇到 Windows 输入法占用快捷键时，可以使用对应菜单。</p></div>`;
}
function welcomeView() {
  const more=!!pausedLesson||progress.length>0,all=progress.length===lessons.length;
  return `<header class="titlebar welcome-bar">${traffic()}<span class="grow"></span>
     ${button("learn:catalog","课程目录","book-open","课程目录")}
     ${button("learn:challenges","独立实战","flag","独立实战")}
     ${button("learn:keys","快捷键速查","keyboard","快捷键")}
   </header>
   <div class="intro">
    <img class="hero" src="assets/welcome.webp" alt="微笑的笔记本电脑、Command 键和蓝色文件夹" draggable="false">
    <h1>你好，Mac！</h1>
    <p>用熟悉的 Windows 键盘，练习 Mac 的日常操作。</p>
    <div class="cta"><button class="primary" data-do="begin">${all?"重温课程":more?"继续学习":"开始第一课"} ${icon("arrow-right",18)}</button>
    <button class="soft" data-do="explore">自由探索</button></div>
   </div>
   <footer class="class-foot"><span>${icon("graduation-cap",18)}${more?"已完成 "+progress.length+" / ":"共 "}${lessons.length} 节互动课</span>
    <button data-do="learn:windows">${icon("arrow-left-right",16)}Windows 对照</button>
    <button data-do="learn:gestures">${icon("hand",16)}触控板手势 ${icon("chevron-right",14)}</button></footer>`;
}
function storeLesson(){
  const snapshot=snapshotLesson();
  if(challengeActive()){
    if(snapshot)challengeSaves[training.challenge]=snapshot;
    else delete challengeSaves[training.challenge];
    return;
  }
  if(snapshot)lessonsOnHold[training.index]=snapshot;
  else delete lessonsOnHold[training.index];
  pausedLesson=snapshot||Object.values(lessonsOnHold).sort((a,b)=>(b.updated||0)-(a.updated||0))[0]||null;
}
const windowsTerms={
  "资源管理器":[1,5,6,7,8,22,23,24,35,45,51,52,53,54],
  "便笺":[10,48,55],
  "记事本排版":[49,50],
  "输入法切换":[48],
  "分组":[54],
  "任务栏":[0,1,10,13,38,43],
  "任务管理器":[0,44],
  "剪切":[7,8,21],
  "回收站":[9,20,39],
  "控制面板":[14,27,28,42,142,151,152,157],
  "快捷方式":[35],
  "记事本":[10,40,41,49,93,94,95,96,97],
  "截图":[15,37],
  "开始菜单":[3,25,30],
  "虚拟桌面":[13,29,65],
  "桌面背景":[14,65,66],
  "小工具":[28,67],
  "命令提示符":[45,46],
  "命令行":[45,46],
  "待办":[16,61,62,63],
  "闹钟":[60],
  "时间管理":[16,60,61,62,63,64],
  "浏览器":[11,12,21,26,34,47,56,57,59],
  "隐私模式":[57],
  "通知":[58,153,154,155,156],
  "草稿箱":[58],
  "窗口切换":[38,43,47],
  "任务视图":[13,29,43],
  "备份":[39,41],
  "安装包":[18,30],
  "压缩包":[19],
  "重命名":[5,6],
  "回车":[5],
  "微信传文件":[31,32,33],
  "alt+tab":[38,47],
  "ctrl+x":[8,21],
  "贴靠布局":[80,81,82],"win+z":[80,81],"分屏":[12,80,81,83,84],"最大化":[1,82],
  "任务栏文件夹":[89],"重名文件":[87,88],"合并文件夹":[88],"恢复窗口":[86],
  "核对清单":[93,94],"打勾":[93,94],"表格":[95],"自动更正":[98],"短语":[98],"文本替换":[98],
  "剪贴板历史":[99],"win+v":[99],"附件":[90,91,100],"链接":[96,101],"段落":[102],
  "收藏夹":[103,111],"标签组":[105,106],"固定网页":[104],"查找标签页":[107],"离线阅读":[109],"下载记录":[110],"网页历史":[112],"浏览器主页":[103],
  "资源库":[121],"appdata":[121],"显示隐藏文件":[121],"文件夹选项":[119,120,122],"批量改名":[118],
  "文件搜索":[113,114,117,122,124],"智能文件夹":[113,124],"扩展名":[117,120],"文件标签":[115,116,123],
  "网络共享":[125,126],"网络驱动器":[125,126],"映射网络驱动器":[125,126],"smb":[125,126],"幻灯片":[127],
  "office":[130,141],"word":[130,141],"docx":[130,141],"rtf":[130,141],"另存为":[39,130,140,141],
  "存储面板":[128,129,130,141],"锁定文件":[134],"只读":[134],"修改快捷键":[138,139],"字体":[131,132],"服务菜单":[136,137],
  "屏幕缩放":[150],"夜间模式":[151],"麦克风":[145],"耳机":[143,144,145],
  "音量":[144,145],"蓝牙":[143,144,145,149],"wifi":[146,147,148,149],"热点":[149],
  "网络连接":[146,147,148,149],"专注":[153,154],"滚动方向":[142],"电池":[152],"任务栏图标":[157],
  "打印机":[74,75],"ctrl+p":[74,75],"合并pdf":[73,76],"压缩图片":[72],"图片转pdf":[73],"pdf拆分":[69,74],
  "powershell":[158,159,167],"cmd":[158,159,167],"管道":[158],"重定向":[158],"别名":[159],"系统版本":[159],
  "进程":[160,161,164],"内存占用":[160,161],"cpu":[160],"能耗":[160],"磁盘清理":[162],"存储感知":[162],"释放空间":[162],
  "隐私":[163],"权限":[163],"gatekeeper":[163],"smartscreen":[163],"bitlocker":[163],"文件保险箱":[163],"防火墙":[163],
  "开机启动":[164],"自启动":[164],"启动项":[164],"后台进程":[164],
  "计算器":[3,165,166],"科学计算":[165],"单位换算":[165],"汇率":[165],"程序员":[166],"二进制":[166],"数学笔记":[166],
  "天气":[168,175],"气温":[168],"预报":[168],"华氏度":[168,175],
  "网页应用":[169],"pwa":[169],"github":[169],
  "siri":[170,175],"copilot":[170,171,175],"cortana":[170],"智能助手":[170,175],"ai":[170,171,175],
  "写作工具":[171],"润色":[171],"校对":[171],"改写":[171],"提取要点":[171],
  "地图":[172],"导航":[172],"路线规划":[172],"卫星":[172],
  "广播":[173],"电台":[173],"白噪音":[173],"lofi":[173],
  "资讯":[174],"新闻":[174],"rss":[174],"订阅":[174],"稍后阅读":[174],
  "实时联网":[175],"搜索引擎":[175],"openai":[175],"deepseek":[175],"ollama":[175],
  ...(typeof devWindowsTerms!=="undefined"?devWindowsTerms:{})
};
function lessonRows(){
  return chapters.map((chapter,i)=>{
    const list=lessons.map(([part,title,app,,steps],j)=>{
      if(i!==part)return "";
      const suspended=lessonsOnHold[j];
      const status=suspended?"继续第 "+(suspended.step+1)+" 步":steps.length+" 步";
      const glyph=suspended?"circle-play":progress.includes(j)?"circle-check":"chevron-right";
      return `<button data-do="lesson:${j}" data-lesson="${j}">${art(app,31)}<span>${title}</span>
        <small>${status}</small>${icon(glyph,glyph==="chevron-right"?16:19)}</button>`;
    }).join("");
    return `<section class="course-part" data-chapter="${i}"><h3>${chapter}</h3><div class="course-list">${list}</div></section>`;
  }).join("");
}
function catalogTools(){
  const filters=[["all","全部课程"],["resume","进行中"],["new","未完成"],["done","已完成"],...chapters.map((chapter,i)=>["chapter"+i,chapter])];
  return `<div class="catalog-tools"><label class="searchbox">${icon("search",16)}
      <input data-input="courseSearch" placeholder="搜索课程，如「资源管理器」" aria-label="搜索课程"></label>
      <select data-input="courseFilter" aria-label="课程筛选">${filters.map(([value,name])=>`<option value="${value}">${name}</option>`).join("")}</select></div>
    <div class="catalog-empty" hidden>${blank("search","暂时没有匹配的课程","换一个词或重新选择分类。")}</div>`;
}
function filterCourses(root){
  const query=$("[data-input=courseSearch]",root).value.trim().toLowerCase().replaceAll(" ","");
  const filter=$("[data-input=courseFilter]",root).value;
  const translated=Object.entries(windowsTerms).filter(([key])=>key.includes(query)).flatMap(([,indices])=>indices);
  let matched=0;
  for(const el of $$("[data-lesson]",root)){
    const i=Number(el.dataset.lesson);
    const [chapter,title,app,intro,steps,summary]=lessons[i];
    const text=(title+nameOf(app)+app+intro+steps.map(step=>step[1]).join("")+summary).toLowerCase().replaceAll(" ","");
    const included=filter==="all"||filter==="chapter"+chapter||
      filter==="new"&&!progress.includes(i)||filter==="done"&&progress.includes(i)||
      filter==="resume"&&!!lessonsOnHold[i];
    el.hidden=!included||!!query&&!text.includes(query)&&!translated.includes(i)&&query!==String(i+1);
    if(!el.hidden)matched++;
  }
  for(const section of $$(".course-part",root))section.hidden=!$("[data-lesson]:not([hidden])",section);
  $(".catalog-empty",root).hidden=matched>0;
}
document.addEventListener("input",e=>{
  const parent=e.target.closest(".catalog-tools");
  if(parent)filterCourses(parent.parentElement);
  if(e.target.dataset.input==="keySearch"){
    const term=e.target.value.trim().toLowerCase().replaceAll(" ","");
    const root=e.target.closest(".class-page");
    for(const row of $$("tbody tr",root))row.hidden=!row.textContent.toLowerCase().replaceAll(" ","").includes(term);
    $(".key-empty",root).hidden=!!$("tbody tr:not([hidden])",root);
  }
});
function classView(w){
  const s=w.state,tab=s.page||"home";
  if(tab==="home")return welcomeView();
  const header=titlebar("",button("learn:catalog","课程目录","book-open","课程目录")+button("learn:windows","Windows 对照","arrow-left-right","Windows 对照")+button("learn:keys","快捷键速查","keyboard","快捷键")+button("learn:gestures","触控板手势","hand","手势"),button("learn:home","返回欢迎页","chevron-left","首页"));
  return header+`<div class="class-page scroll">${referencePage(tab,s.gesture)}</div>`;
}
function referencePage(tab,gesture=0){
  let body;
  if(tab==="windows")return switchingGuide();
  if(tab==="challenges")return challengeCatalog();
  if(tab==="catalog")body=`<div class="class-head"><h2>课程目录</h2><span>已完成 ${progress.length} / ${lessons.length}</span></div>
    <progress max="${lessons.length}" value="${progress.length}"></progress><p>每节课都有独立的练习桌面。离开课程后，会回到你自己的桌面。</p>${challengeButton()}${catalogTools()}${lessonRows()}`;
  if(tab==="keys")body=`<h2>快捷键速查</h2>${keyGuide()}${keyTrainer()}<label class="searchbox key-search">${icon("search",16)}<input data-input="keySearch" placeholder="搜索操作或组合键" aria-label="搜索快捷键"></label><table><thead><tr><th>要做什么</th><th>Mac 键盘</th><th>本机练习键</th></tr></thead>
    <tbody>${shortcuts.map(row=>`<tr>${row.map(col=>`<td>${col}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="key-empty" hidden>没有匹配的快捷键。</p>`;
  if(tab==="gestures")body=gestureGuide(gesture);
  return body;
}
function clearWindows(){
  resetWeb();
  pendingSplit=null;hideTilePreview();tileLines.replaceChildren();stage.classList.remove("receiving","expanded");fnHeld=false;
  stopEdgeDrag();endWidgetDrag();dismissPlanBanner();clearCalendarDrag();stopDemonstration();cancelMenuTracking();cancelPinyin();stopRecording(true);shotDelay=0;stopMusic();if(typeof cleanupRadio==="function")cleanupRadio();if(typeof closeSiri==="function")closeSiri();if(typeof cleanupDevRuntime==="function")cleanupDevRuntime();if(typeof agentCleanup==="function")agentCleanup();cleanupActivityPro();pendingLoginItems=false;clearInteractions();cancelSpring();resetContinuity();cancelCountdown();cancelMotions();byId("shot-thumbnail").hidden=true;
  closePop();closeModal();board.hidden=true;board.replaceChildren();
  for(const w of wins.values()){
    if(w.app==="sounds")stopBeat(w);
    if(w.app==="preview")releasePdf(w);
  }
  byId("windows").replaceChildren();wins.clear();running.clear();running.add("finder");
  clipboardHistory=[];
  expandedPiles.clear();
  resetSelection();front=null;active="finder";space=spaces=1;
  document.body.classList.remove("peek");byId("toast").hidden=true;
  byId("beacon").hidden=true;
}
let freeWorkspace=null;
function parkWindows(){
  if(spaces===1&&![...wins.values()].some(win=>win.app!=="class"))return null;
  const items=[...wins.values()].filter(win=>win.app!=="class");
  const previous=items.find(w=>w===front)||items.filter(visible).sort((a,b)=>b.el.style.zIndex-a.el.style.zIndex)[0];
  const snapshot={items,running:[...running].filter(a=>a!=="class"),previous,space,spaces,desktopSlots:[...desktopSlots],selectionWin,
    chosen,desktopSelection,clip,undoFiles,redoFiles,clipboardHistory,piles:[...expandedPiles]};
  for(const w of items){
    if(w.app==="sounds")stopBeat(w);
    if(pdfRecord(w))releasePdf(w);
    w.el.remove();
  }
  return snapshot;
}
function unparkWindows(){
  if(!freeWorkspace)return;
  const saved=freeWorkspace;freeWorkspace=null;
  restoreSpaces(saved);
  for(const win of saved.items){
    wins.set(win.id,win);byId("windows").append(win.el);
    if(win.app==="sounds"||pdfRecord(win)||win.app==="safari")draw(win);
    if(win.app==="text"&&win.state.file){
      const heading=$(".titlebar b",win.el);
      if(heading)heading.textContent=data.files[win.state.file]?.name||"未命名";
    }
  }
  for(const app of saved.running)running.add(app);
  for(const key of saved.piles)expandedPiles.add(key);
  chosen=saved.chosen;desktopSelection=saved.desktopSelection;selectionWin=saved.selectionWin;
  clip=saved.clip;undoFiles=saved.undoFiles;redoFiles=saved.redoFiles;
  clipboardHistory=saved.clipboardHistory;
  front=saved.previous||null;active=front?.app||"finder";
}
function snapshotLesson(){
  const {index,step,targets}=training;
  const challenge=training.challenge;
  const nextStep=challengeActive()?["challenge"]:lessons[index][4][step];
  if(!nextStep||targets.passed)return null;
  const windows=[...wins.values()].map(({app,id,hidden,min,space,rect,mode,positioned,state,el,side,homeSpace,splitRatio,tileX,tileY,stageGroup})=>
    ({app,id,hidden,min,space,rect,mode,positioned,state,side,homeSpace,splitRatio,tileX,tileY,stageGroup,z:Number(el.style.zIndex)}));
  const history=nextStep[0]==="undo"?undoFiles.slice(-1):[];
  const future=nextStep[0]==="redo"?redoFiles.slice(-1):[];
  const writingLesson=lessons[index][0]===12;
  const recentCopies=writingLesson?clipboardHistory.slice(0,5):index===25?clipboardHistory.filter(c=>c.ids):lessons[index][4].some(([key])=>key==="copyPath:ticket")?clipboardHistory.slice(0,1):[];
  const field=front&&$(".editor",front.el);
  const caret=field?editorPosition(field):null;
  const calendarUndo=nextStep[0]==="planUndo"?planHistory().undo.slice(-1):[];
  const calendarRedo=nextStep[0]==="planRedo"?planHistory().redo.slice(-1):[];
  const editingPlan=modalType==="plan-editor"&&planEdit?{
    sourceId:planEdit.source?.id,task:planEdit.task,item:readPlanFields(),occurrence:planEdit.occurrence,
    details:!$(".plan-fields",shade).hidden,scope:$("[name=scope]",shade)?.value
  }:null;
  const convert=$(".convert-images form",shade);
  const converting=convert?{format:convert.elements.format.value,size:convert.elements.size.value}:null;
  const spot=modalType==="spot"?{scope,spotFilter,value:$("[data-input=spot]",shade).value}:null;
  const pairing=board.className==="pairing"&&!board.hidden&&pendingSplit?{win:pendingSplit.w.id,side:pendingSplit.side,replace:pendingSplit.replace}:null;
  const filePanel=panelSnapshot();
  const stack=popupType==="download-stack"?{id:pop.dataset.folder,anchor:pop.dataset.anchor}:null;
  const snapshot={index,challenge,step,targets,caret,data,devPractice:[19,20].includes(lessons[index]?.[0])&&typeof devPracticeSnapshot==="function"?devPracticeSnapshot():null,connectedPractice:lessons[index][0]===18?connectedPracticeSnapshot():null,powerPractice:lessons[index][0]===17?powerPracticeSnapshot():null,systemPractice:lessons[index][0]===16?systemPracticeSnapshot():null,
    documentPractice:lessons[index][0]===15?documentPracticeSnapshot(field):null,filePractice:lessons[index][0]===14?folderPracticeSnapshot():null,browser:lessons[index][0]===13?browserSnapshot():null,writing:writingLesson?writingSnapshot(field):null,converting,spot,filePanel,quickAttachment:viewer?.attachment?.id,pathInput:modalType==="path-picker"?$("input",shade).value:null,piles:[...expandedPiles],conflict:suspendedTransfer(),future,pairing,stack,calendarUndo,calendarRedo,editingPlan,updated:Date.now(),space,spaces,desktopSlots,windows,running:[...running],active,chosen,desktopSelection,clip,history,recentCopies,
    printing:printSettings(),quickId:viewer?.sequence[viewer.index],quickGrid:viewer?.grid,quickPage:viewer?.pdfPage,front:front?.id,selection:selectionWin?.id,modal:modalType,board:board.hidden?null:board.className};
  return structuredClone(snapshot);
}
function continueLesson(snapshot){
  const {index,step,targets}=snapshot;
  if(!lessons[index]?.[4][step])return;
  beginLesson(index,snapshot,snapshot.challenge);
  training.step=step;
  training.targets=targets;
  spaces=snapshot.spaces;space=snapshot.space;
  const restored=new Map();
  for(const win of snapshot.windows.sort((a,b)=>a.z-b.z)){
    const w=freshWindow(win.app);
    restored.set(win.id,w);
    Object.assign(w,{hidden:win.hidden,min:win.min,space:win.space,rect:win.rect,mode:win.mode,
      positioned:win.positioned,state:win.state,side:win.side,homeSpace:win.homeSpace,splitRatio:win.splitRatio,tileX:win.tileX,tileY:win.tileY,stageGroup:win.stageGroup});
    w.el.style.zIndex=++z;
    draw(w);
  }
  restoreSpaces(snapshot);
  front=restored.get(snapshot.front)||null;
  active=snapshot.active;
  for(const a of snapshot.running)running.add(a);
  clipboardHistory=snapshot.recentCopies;
  clip=snapshot.clip;desktopSelection=snapshot.desktopSelection||[];undoFiles=snapshot.history;
  for(const key of snapshot.piles||[])expandedPiles.add(key);
  desktop.innerHTML=fileList(null);
  applySettings();drawCoach();
  training.restoring=true;
  selectFiles(restored.get(snapshot.selection)||null,snapshot.chosen);
  const task=challengeActive()?"challenge":lessons[index][4][step][0];
  redoFiles=snapshot.future||[];
  if(snapshot.pairing&&restored.has(snapshot.pairing.win)){
    const {win,side,replace}=snapshot.pairing;
    choosePartner(restored.get(win),side,replace);
  }
  if(snapshot.stack)showStack(snapshot.stack.id,snapshot.stack.anchor);
  if(snapshot.pathInput!=null)goToFolder(front,snapshot.pathInput);
  if(task==="arranged:left"&&front&&front.app==="safari")tilePicker($(".traffic [data-do=full]",front.el));
  if(task==="windowOptions:tileOptions"||task==="arranged:left3"){
    barMenu("window");
    if(task==="arranged:left3")openSubMenu($("[data-do=tileOptions]",pop));
  }
  if(task==="folderPref:view-fan"){
    const target=stackTarget("downloads"),rect=target.getBoundingClientRect();
    dockMenu(target,{clientX:rect.x,clientY:rect.y});
  }
  if(task==="pref:stage"&&lessons[index][0]===11)controls();
  if(snapshot.calendarUndo?.length)planHistory().undo=snapshot.calendarUndo;
  if(snapshot.calendarRedo?.length)planHistory().redo=snapshot.calendarRedo;
  if(snapshot.editingPlan&&front){
    const info=snapshot.editingPlan;
    const source=(info.task?data.reminders:data.events).find(item=>item.id===info.sourceId);
    planEdit={...info,w:front,source};paintPlanEditor();
    if(info.details&&$(".plan-fields",shade).hidden)showPlanDetails();
    const select=$("[name=scope]",shade);
    if(select&&info.scope){select.value=info.scope;select.dispatchEvent(new Event("change"));}
  }
  if(snapshot.board==="mission"&&["addspace","space:2","transferWindow:safari"].includes(task))showBoard("mission");
  if(snapshot.conflict)resumeTransfer(snapshot.conflict,restored);
  if(snapshot.printing&&front)showPrintDialog(front,snapshot.printing);
  if(snapshot.converting&&front&&chosen.length)conversionSheet(front,chosen.slice(),snapshot.converting);
  if(task==="pdfMerged:2"&&pdfRecord(front))pdfCommand(front,"pdfInsert");
  if(["convertSheet","combinedPdf:pdf"].includes(task)&&chosen.length)fileQuickAction("fileActions",front);
  if(snapshot.modal==="spot"){
    spotlight();
    if(snapshot.spot){
      const {scope,spotFilter,value}=snapshot.spot;
      if(spotFilter)useSpotFilter(spotFilter.folder||spotFilter.app);
      else setScope(scope);
      $("[data-input=spot]",shade).value=value;
      showResults(value);
    }
  }
  if(task==="sentDevice:phone"&&snapshot.modal==="nearby"&&chosen.length)shareSheet(chosen);
  if(task==="pdfMode:pair")barMenu("view");
  if(snapshot.modal==="disk")mountDisk();
  if(snapshot.filePanel)restorePanel(front,snapshot.filePanel);
  if(!snapshot.filePanel&&snapshot.attaching&&front){
    openPicker(front,"attach");chooseFolder(snapshot.attaching.dir);
    if(data.files[snapshot.attaching.file])selectPanelItem(snapshot.attaching.file);
  }
  if(!snapshot.filePanel&&snapshot.modal==="quick"&&(snapshot.quickAttachment||chosen[0])){
    if(snapshot.quickAttachment)previewAttachment(snapshot.quickAttachment);
    else quickLook(snapshot.quickId||chosen.at(-1));
    if(snapshot.quickPage&&viewer?.pdfId){viewer.pdfPage=snapshot.quickPage;paintLook();}
    if(snapshot.quickGrid)quickCommand("quick-grid");
  }
  if(!snapshot.filePanel&&task==="save:documents"&&snapshot.modal==="document-picker")saveText(front,true);
  if(task==="revertDoc"&&front)compareVersion(front,0);
  if(task==="restore:finder"&&snapshot.board==="mission expose")appOverview("finder");
  if(task==="receive:friend")continuityAction("incoming",null,front);
  if(task==="recover:sea")browseBackup();
  if(task==="universalPaste:note"){
    handoffText=data.phoneText??"周六 09:30 在湖边码头会合。";handoffUntil=Date.now()+120000;
    $(".notes textarea.editor")?.focus();
  }
  if(task==="handoff:trip")drawDock();
  if(task==="rename"&&targets.folder)renameItem(targets.folder,front);
  if(task==="helpCommand:newfolder")barMenu("help");
  if(task==="noticeRead:mail")showNotifications();
  if(task==="draftBody"||task==="savedDraft")$(".compose textarea",front.el)?.focus();
  if(task==="webMatch:空格"||task==="endPageFind"){
    safariCommand("pageFind",null,front);
    if(task==="endPageFind"){
      $(".page-find input",front.el).value="空格";findOnPage(front,"空格");
    }
  }
  if(task==="browse:photo"&&front?.state.privateWindow)selectAddress(front);
  if(front&&["notes","text"].includes(front.app)){
    restoreTyping(front);
    const field=$(".editor",front.el);
    if(field&&snapshot.caret){
      const {start,end,scroll}=snapshot.caret;
      if(field.matches(".rich")||field.isContentEditable)applyNotePosition(field,snapshot.caret);
      else field.setSelectionRange(start,end);
      field.scrollTop=scroll;
    }
  }
  if(task==="capture")startShot("region");
  if(task==="quick"&&targets.capture&&shotDB&&!urls.has(targets.capture)){
    training.step--;drawCoach();startShot("region");
  }
  if(task==="widget:calendar"||task==="widget:reminders")widgetGallery();
  if(task==="space:1"&&snapshot.board==="mission")showBoard("mission");
  if(task==="switchTo:safari")switcherPanel();
  if(task==="quickChoice:mount"&&viewer&&!viewer.grid)quickCommand("quick-grid");
  if(task==="open:clock"&&front?.app==="finder"&&currentDir(front)!=="apps")go(front,"apps");
  if(front?.app==="terminal")readyPrompt(front);
  if(task==="write:notes")$(".notes .editor")?.focus();
  if(lessons[index][0]===12)resumeWriting(snapshot,task);
  if(lessons[index][0]===13&&!challengeActive())resumeBrowserLesson(snapshot,task);
  if(lessons[index][0]===14)resumeFolderPractice(snapshot,task);
  if(lessons[index][0]===15)resumeDocumentPractice(snapshot,task);
  if(lessons[index][0]===16)resumeSystemPractice(snapshot,task);
  if(lessons[index][0]===17)resumePowerPractice(snapshot,task);
  if(lessons[index][0]===18)resumeConnectedPractice(snapshot,task);
  if([19,20].includes(lessons[index][0])&&typeof resumeDevPractice==="function")resumeDevPractice(snapshot,task);
  training.restoring=false;
}
function beginLesson(index,snapshot,challenge) {
  const free=training?.free||data;
  if(!training){
    for(const w of wins.values()){
      if(w.app==="text"&&!w.state.file&&hasDraftContent(w.state))saveDraft(w);
    }
  }
  flush();
  if(!training)freeWorkspace=parkWindows();
  clearWindows();
  training={index,challenge,step:0,free,compact:false,targets:{}};
  if(typeof syncHostBridge==="function")syncHostBridge();
  data=snapshot?.data||freshData();
  preparePlans();startSpaces();
  data.prefs={...defaultPrefs,...data.prefs};
  if(!snapshot){data.widgets=[];prepareWindowPractice(index);prepareWriting(index);prepareBrowserLesson(index);prepareDocumentLesson(index);preparePowerLesson(index);prepareConnectedLesson(index);if(typeof prepareDevLesson==="function")prepareDevLesson(index);}
  if(challengeActive())delete challengeSaves[challenge];
  else {
    delete lessonsOnHold[index];
    pausedLesson=null;
  }
  pruneShots();
  Object.assign(coach.style,{left:"",right:"",top:"",bottom:""});
  desktop.innerHTML=fileList(null);
  applySettings();drawCoach();save();
}
function leaveLesson(page) {
  storeLesson();
  clearWindows();
  data=training.free;training=null;
  startSpaces();unparkWindows();
  flush();
  pruneShots();
  coach.hidden=true;
  desktop.innerHTML=fileList(null);
  placeDesktopItems();
  applySettings();
  if(typeof liveAllowed==="function"&&liveAllowed())onlineWeb=true;
  if(typeof syncHostBridge==="function")syncHostBridge();
  if(page)launch("class",{page});
  else if(!wins.size)toast("点击程序坞里的蓝色学士帽，随时回到 Mac 课堂。");
}
function courseMenu(tab="catalog",gesture=0) {
  if(tab==="home")tab="catalog";
  overlay("catalog",`<section class="glass sheet"><header>${button("dismiss","继续练习","x")}
    ${button("learn:catalog","课程目录","book-open","课程目录")}${button("learn:windows","Windows 对照","arrow-left-right","Windows 对照")}${button("learn:keys","快捷键","keyboard","快捷键")}
    ${button("learn:gestures","手势","hand","手势")}<span class="grow"></span>
    ${button("leave","回到自由桌面","log-out","自由探索")}</header>
    <div class="class-page scroll">${referencePage(tab,gesture)}</div></section>`);
  if(tab==="windows")prepareSwitching(shade);
}
function stepMarkup(message){
  const aliases={Ctrl:"Control",空格:"Space",退格键:"Backspace","←":"ArrowLeft","→":"ArrowRight","↑":"ArrowUp","↓":"ArrowDown",Esc:"Escape"};
  const combos=/(Ctrl(?: \+ (?:Shift|Alt))? \+ (?:Enter|Tab|[A-Z0-9=]|空格|退格键|←|→|↑|↓)|Shift \+ F3|F3|F4|F11|Esc|⌘[A-Z0-9])/g;
  return esc(message).replace(combos,combo=>{
    const keys=combo.split(" + ").map(key=>`<span data-press="${aliases[key]||key}">${key}</span>`);
    return `<kbd>${keys.join(" + ")}</kbd>`;
  });
}
function drawCoach() {
  stopDemonstration();
  if(challengeActive())return showChallenge();
  const {index,step,compact}=training;
  const [,title,,intro,steps,result]=lessons[index],done=step===steps.length;
  coach.hidden=false;
  coach.className="glass"+(compact?" compact":"");
  if(coach.dataset.autoMoved){
    coach.style.left="";coach.style.right="";delete coach.dataset.autoMoved;
  }
  coach.innerHTML=`<header>${art("class",24)}<b>第 ${index+1} 课</b><span class="grow"></span>
   ${button("courses","课程目录","list")}${button("compact",compact?"展开":"收起",compact?"chevron-up":"minus")}${button("leave","退出课程","x")}</header>`;
  coach.classList.remove("above-target","small-instruction");
  if(compact)return;
  coach.insertAdjacentHTML("beforeend",`<h3>${done?"完成！"+title:title}</h3><div class="ticks">${steps.map((_,i)=>`<i class="${i<step?"passed":""}"></i>`).join("")}</div>
    ${step===0?`<p class="lesson-why">${intro}</p>`:""}
    <div aria-live="polite" class="instruction">${done?result:`<small>第 ${step+1} / ${steps.length} 步</small>${stepMarkup(steps[step][1])}`}</div>
    <div class="extra" hidden></div>
    <footer>${button("restart","重新练习本课","rotate-ccw","重来")}
    <span class="grow"></span>${done?button("advance","继续","",index+1<lessons.length?"下一课 →":"回到课程目录","primary"):
    button("hint","操作提示","lightbulb",steps[step][3]?"给我提示":"指给我看","soft")}</footer>`);
  keepCoach();
  avoidLessonTarget();
}
function avoidLessonTarget(){
  if(!training||challengeActive()||coach.hidden||training.compact||coach.style.top)return;
  const row=lessons[training.index][4][training.step];
  const selector=row?.[2];
  coach.classList.remove("above-target");
  if(!selector?.startsWith("[data-id="))return;
  const target=$(selector,desktop);
  if(!target)return;
  const box=target.getBoundingClientRect();
  const rect=coach.getBoundingClientRect();
  if(rect.left<box.right&&rect.right>box.left&&rect.top<box.bottom&&rect.bottom>box.top){
    coach.classList.add("above-target");
    if(coach.getBoundingClientRect().bottom>box.top)coach.classList.add("small-instruction");
  }
}
function keepCoach() {
  if(coach.hidden||!coach.style.left)return;
  coach.style.left=clamp(coach.offsetLeft,0,innerWidth-coach.offsetWidth)+"px";
  coach.style.top=clamp(coach.offsetTop,30,innerHeight-coach.offsetHeight-4)+"px";
}
let beaconTimer;
function hintTarget(selector){
  if(!selector)return null;
  const query=/^[.#\[]|^input|^form /.test(selector)?selector:`[data-do="${selector}"]`;
  const roots=[subMenu,pop,shade,board,front?.el,document].filter(Boolean);
  for(const root of roots){
    const found=$$(query,root).find(el=>el.offsetWidth&&!el.closest("[inert]")&&!el.disabled);
    if(found)return found;
  }
  return null;
}
function hint(){
  const {index,step}=training;
  const [event,,selector,tip]=lessons[index][4][step];
  const extra=$(".extra",coach);
  let target=hintTarget(selector);
  let note=tip;
  if(modalType==="spot"&&selector==="spot")target=$("[data-input=spot]",shade);
  if(event==="marked:sea"&&!target)target=$("canvas",front?.el||document);
  if(event==="sentDevice:phone")note=modalType==="nearby"?"点一下「我的 iPhone」的头像。":"先按住右边的照片，再拖到头像上。";
  if([19,20].includes(lessons[index][0])&&typeof devHint==="function")target=devHint(event,target);
  if(lessons[index][0]===18)target=connectedHint(event,target);
  if(lessons[index][0]===17)target=powerHint(event,target);
  if(lessons[index][0]===16)target=systemHint(event,target);
  if(lessons[index][0]===15){
    if(event==="fontApplied:24"&&!target)target=hintTarget("bar:format");
    if(event==="serviceMenu"&&!target)target=hintTarget("bar:app");
    if(event.startsWith("performedService:")&&!target)target=hintTarget("bar:app");
    if(event==="documentLock:on"&&!target)target=hintTarget("docDetails");
    if(event==="textLink:trip"&&!target)target=hintTarget("bar:edit");
    if(event==="save:desktop"&&!target)target=hintTarget("saveas");
  }
  if(lessons[index][0]===14){
    if(event==="dir:tag-7"&&training.targets.tagFolder)target=hintTarget("go:"+training.targets.tagFolder);
    if(event==="savedSearch"&&modalType==="dialog")target=$("input",shade);
    if(event==="columnVisible:kind"&&!target)target=hintTarget("[data-column=name]");
    if(event==="infoSaved:trip"&&!target)target=hintTarget("[data-id=trip]");
    if(event==="tagApplied:added"&&!target)target=hintTarget("[data-id=map]");
    if(event==="batchRename:5"&&!target)target=hintTarget("bar:file");
    if(event.startsWith("tagVisible:"))target=hintTarget("[data-sidebar-tag='"+training.targets.customTag+"']")||target;
  }
  if(lessons[index][0]===13){
    if(event==="reveal"&&!target)target=hintTarget("browserDownloads");
    if(event==="pref:wifi")target=hintTarget("toggle:wifi")||target;
    if(event==="createdGroup:all"&&!target)target=hintTarget(".dialog input")||hintTarget("tabGroupMenu");
    if(event==="startImage:mount"&&!target)target=hintTarget("startControls");
    if(event==="switchSite:trip"&&!target)target=hintTarget(".address");
    if(event==="pinSite:on"&&!target||event==="sentToGroup"&&!target)target=hintTarget("[data-tab='0']");
    if(event.startsWith("webBackTo:")&&!target)target=hintTarget(event==="webBackTo:trip"?"sprev":"snext");
    if(["readerPaper:cream","readerSize:more","offlineArticle:trip"].includes(event)&&!target)target=hintTarget("readerOptions");
  }
  if(event==="noteLink:n1"&&!target){
    target=hintTarget(".notes .editor");
    note=selector.startsWith(".note-link")?"在笔记里按 Ctrl + K，点「周末计划」，把名称填成「出发前看这里」。":"在笔记末尾输入 >>，选择周末计划。";
  }
  if(event==="pref:sortChecks"&&!target)target=hintTarget("bar:format");
  if(event==="noteTick:on"&&!target&&lessons[index][4].some(([key])=>key==="pref:sortChecks")){
    target=hintTarget("note:n1")||hintTarget("dock:notes");
    note="在备忘录列表里点「出发前再看一眼」，再点「水壶」前的圆圈。";
  }
  if(event==="phraseAdded:ddm"&&!target)target=hintTarget("[data-phrase=edit]")||hintTarget("managePhrases");
  if(event==="attached:mail"&&modalType!=="document-picker")target=hintTarget("attachFile");
  if(event==="pdfMode:pair"&&!target)target=hintTarget("bar:view");
  if(event==="arranged:left"&&!target)target=hintTarget(".front [data-do=full]");
  if((event==="arranged:left3"||event==="windowOptions:tileOptions")&&!target)target=hintTarget("bar:window");
  if(event==="folderPref:view-fan"&&!target)target=hintTarget("downloads");
  if(event==="resolvedFile:merge"&&!target)target=hintTarget("[data-id=tripPhotos]");
  if(event==="resolvedFile:both"&&!target)target=hintTarget("bar:edit");
  if(event==="mission"&&immersed(front))target=hintTarget(".front [data-do=full]");
  if(event==="stageDetached:notes")target=hintTarget(".front section .titlebar")||target;
  if(event==="pref:stage"&&lessons[index][0]===11)target=hintTarget("toggle:stage")||hintTarget("control");
  if(event==="quick"&&selector==="#pop .stack-entry"&&!target)target=hintTarget("downloads");
  if(event==="spotOpened:2"&&!target)target=hintTarget("[data-input=spot]");
  if(selector.startsWith("view:")&&!target){
    target=hintTarget("viewmenu");
    note="点亮起的视图按钮，再选择「"+finderViews[selector.split(":")[1]][0]+"」。";
  }
  if(modalType==="widget-gallery"&&(event==="open:calendar"||event==="widgetSize:reminders")){
    target=$("[data-do=dismiss]",shade);
    note=event==="open:calendar"?"点完成，回到桌面后单击日历。":"点完成，右击提醒事项小组件，选「中型」。";
  }
  if(event==="pdfMarked:1")target=$(".pdf-scroll",front?.el||document)||target;
  if(event==="pdfMerged:2"&&!target)target=hintTarget("pdfInsert");
  if(event==="convertSheet"&&!target)target=hintTarget(".front .item.selected");
  if(event==="combinedPdf:pdf"&&!target)target=hintTarget(".front .item.selected");
  if(event==="convertedImages:png"&&!target)target=hintTarget("[data-id=mount]");
  if(event==="printSave:custom"||event==="printSave:all")target=$(".print-pdf",shade)||hintTarget("bar:file");
  if(event==="printedPdf:documents"&&!target)target=$(".print-pdf",shade)||hintTarget("bar:file");
  if(event==="capture"){
    note="在桌面照片左上方按住鼠标，向右下角拖，再松开。";
  }
  if(event==="timedEvent"){
    if(modalType==="plan-editor"){
      target=$("[name=timed]",shade);
      if(target?.checked)target=$("[name=alert]",shade);
    }else {target=hintTarget("calAdd");note="点加号创建日程，或点刚才的日程继续修改。";}
  }
  if(event==="widget:reminders"&&!target)target=$(".widget-gallery input",shade);
  if(event==="taskFlag:on"&&front?.app==="reminders")target=$(".task.picked",front.el)||target;
  if(event==="selectPlan"&&!target)target=hintTarget("month:0");
  if(event==="noticeRead:mail"&&!target){target=hintTarget("notifications");note="点时间重新打开通知中心。";}
  if(event==="helpCommand:newfolder"&&!target){target=hintTarget("bar:help");note="点「帮助」再搜索命令。";}
  if(event==="send"&&$(".compose",front?.el||document)){
    target=$(".compose .primary",front.el);
    note="确认收件人、主题和内容都已填写，再点发送。";
  }
  if(event==="movefile:desktop")note="按住带箭头的替身，拖到右上角没有图标的桌面空白处。";
  if(event==="original:ticket"){
    target=$(".alias-badge",desktop);
    note="点一次替身，按 Ctrl + R。";
  }
  if(event==="corner:mission")note="把鼠标推到屏幕左上角的最边缘，不用点击。";
  if(event==="peek")note="点右上方桌面露出来的壁纸，避开文件图标。";
  let rect;
  if(target===desktop){
    rect=event==="corner:mission"?{x:4,y:4,width:23,height:23}:{x:innerWidth-174,y:82,width:48,height:48};
  }else if(target){
    if(target.closest("#plan-banner"))for(const move of byId("plan-banner").getAnimations())move.finish();
    target.scrollIntoView({block:"nearest",inline:"nearest"});
    rect=target.getBoundingClientRect();
  }
  extra.innerHTML=stepMarkup(note||(!target?"先检查当前应用和文件夹是否与上一步一致，或点「重来」恢复本课桌面。":"蓝色框标出了要操作的位置。"));
  extra.hidden=false;
  if(event==="sentDevice:phone"&&modalType!=="nearby"&&innerHeight<635){
    coach.classList.add("small-instruction");
    extra.hidden=true;
  }
  keepCoach();
  if(!rect){demonstrateDrag(event);return;}
  const c=coach.getBoundingClientRect();
  if(c.left<rect.x+rect.width&&c.right>rect.x&&c.top<rect.y+rect.height&&c.bottom>rect.y){
    coach.dataset.autoMoved="1";
    coach.style.left=(rect.x>innerWidth/2?10:innerWidth-c.width-10)+"px";
    coach.style.right="auto";keepCoach();
  }
  const beacon=byId("beacon");
  const highlight=()=>{
    let r=target===desktop?rect:target.getBoundingClientRect();
    if(event==="pdfMarked:1"){
      const guide=pdfDemoArea();
      if(guide)r=guide;
    }

    Object.assign(beacon.style,{left:r.x-4+"px",top:r.y-4+"px",width:r.width+8+"px",height:r.height+8+"px"});
  };
  if(dock.contains(target)){
    dock.classList.add("revealed");
    dock.getAnimations().filter(a=>a.transitionProperty==="bottom").forEach(a=>a.finish());
  }
  highlight();beacon.hidden=false;
  if(event==="pdfMarked:1"&&!pdfDemoArea()){
    const page=$(".front .pdf-paper.here canvas");
    if(page){
      const ready=new MutationObserver(()=>{
        if(!page.classList.contains("painted"))return;
        ready.disconnect();
        if(page.isConnected&&training?.index===index&&training.step===step&&!beacon.hidden){
          highlight();demonstrateDrag(event);
        }
      });
      ready.observe(page,{attributes:true,attributeFilter:["class"]});
      setTimeout(()=>ready.disconnect(),3200);
    }
  }
  demonstrateDrag(event);
  if(dock.contains(target))setTimeout(()=>{if(target.isConnected&&training?.step===step)highlight();},250);
  clearTimeout(beaconTimer);
  beaconTimer=setTimeout(()=>beacon.hidden=true,3300);
}
function meetingMatchesLesson(item){
  return item.title.includes("码头")&&item.start==="09:30"&&item.end==="10:30"&&!spanDays(item)&&item.alert==="15";
}
function correctTripEdit(event,value){
  if(front?.state.file!=="trip")return false;
  const field=$(".editor",front.el);
  const text=front.state.body;
  const first=data.files.trip.versions?.at(-1)?.text?.split("\n")[0]||"周六 09:30 湖边集合";
  if(event==="caret")return field.selectionStart===(value==="ArrowUp"?0:text.length);
  if(event==="extended")return field.selectionStart===0&&field.selectionEnd===first.length;
  if(event==="format"){
    if($$(value,field).some(node=>node.textContent===first))return true;
    toast("先选中第一行的集合时间，再应用格式。");return false;
  }
  if(event==="deleteChunk")return text===first+"\n";
  if(event==="write")return text.startsWith(first+"\n")&&text.slice(first.length).trim().length>0;
  return true;
}
function workshopAction(event,value,context,steps){
  const {targets}=training;
  const needs=task=>steps.some(([key])=>key===task);
  const guide=data.files.weekendGuide;
  const fail=message=>{toast(message);return false;};
  if(event.startsWith("pdf")&&front?.state.file!=="weekendGuide")return fail("请打开文稿里的「湖边的周六.pdf」。");
  if(event==="pdfBookmark"&&!pdfPageList(guide)[1]?.bookmark)return false;
  if(event==="receive"&&context&&data.files[context]?.kind!=="pdf")return false;
  if(event==="pdfRotated"&&context.pdfOrder[1]?.turn!==270)return fail("按 Ctrl + Z 还原，再向左旋转。");
  if(event==="pdfUndo"&&needs("pdfRotated:2")&&pdfPageList(guide)[1]?.turn!==0)return false;
  if(event==="pdfRedo"&&pdfPageList(guide)[1]?.turn!==270)return false;
  if(event==="pdfExtracted"){
    const copy=data.files[context];
    if(copy?.parent!=="desktop"||copy.pdfOrder?.[0].number!==2||copy.pdfOrder[0].turn)return fail("先把第 2 页转正，再提取到桌面。");
  }
  if(event==="pdfReordered"||event==="pdfMerged"||event==="pdfSaved"||event==="pdfUndo"&&needs("pdfReordered:1")){
    const order=pdfPageList(guide).map(p=>p.number).join();
    if(needs("pdfReordered:1")?order!=="2,1,3":order!=="1,2,3")return fail("再检查一下左侧的缩略图顺序。");
  }
  if(event==="pdfRemoved"&&pdfCount(guide)!==2)return false;
  if(event==="pdfMarked"){
    const mark=pdfPageList(guide)[0].marks?.at(-1);
    if(!mark)return false;
    const covers=(x,y)=>mark.x<=x&&mark.x+mark.width>=x&&mark.y<=y&&mark.y+mark.height>=y;
    if(!targets.highlight){
      if(mark.mode!=="highlight"||!covers(179,235)||mark.height>90)return fail("试试划过 09:30 右边的「东码头集合」。");
      targets.highlight=true;
    }else if(mark.mode!=="box"||!covers(120,550)||!covers(450,410))return fail("选择方框，从照片左上方拖到右下方，框住整张照片。");
  }
  if(event==="pdfTools"&&!value){
    const marks=pdfPageList(guide)[0].marks||[];
    if(!marks.some(m=>m.mode==="box")||!marks.some(m=>m.mode==="highlight"))return fail("重新打开画笔，保留荧光笔和方框两种标记。");
  }
  if(event==="fileActions"){
    if(needs("photoPair"))return chosen.join()==="lake,mount"||fail("先点木屋，按住 Ctrl 再点碧湖泛舟。");
    return chosen.length===1&&chosen[0]==="mount";
  }
  if(event==="combinedPdf"||event==="convertedImages"){
    const output=data.files[context.outputs[0]];
    if(event==="combinedPdf"&&(context.ids.join()!=="lake,mount"||output.pages!==2))return fail("按木屋、小船的顺序选两张，再创建 PDF。");
    if(event==="convertedImages"&&(context.ids.join()!=="mount"||context.longEdge!==640||output.width!==640))return fail("右击碧湖泛舟原图，选 PNG 和中型，再转换一次。");
    targets.output=context.outputs[0];
  }
  if(event==="printDialog"&&value==="preview"&&front?.state.file!=="weekendGuide")return false;
  if(event==="printSave"&&needs("printCustom")&&context.join()!=="0,2")return fail("取消命名，回到页码范围输入 1,3。");
  if(event==="printedPdf"){
    const output=data.files[context.id];
    if(needs("printCustom")){
      if(context.source!=="weekendGuide"||context.range.join()!=="0,2"||output.name!=="晨昏.pdf")return fail("回到原手册按 Ctrl + P，选 1,3，命名为「晨昏」。");
    }else if(context.paper!=="a5"||context.orientation!=="landscape")return fail("回到备忘录，选 A5 和横向再打印一次。");
    targets.output=context.id;
  }
  if(event==="quick"&&targets.output&&value!==targets.output)return fail("请选中刚做好的副本，再按空格。");
  if(event==="quickPdf"&&context!==(targets.output||"weekendGuide"))return false;
  return true;
}
function signal(event,value,context){
  if(!training||training.restoring)return;
  if(challengeActive()){
    if(event==="printedPdf"&&activeChallenge().app==="preview"){
      const source=data.files[context.source],printed=data.files[context.id];
      if(source?.kind==="pdf"&&printed){
        const log=training.targets.printouts??={};
        log[printed.shot]=context.range.map(i=>{
          const page=pdfPageList(source)[i],key=pdfSource(source,page);
          return key==="builtin"?page.number:log[key]?.[page.number-1]||0;
        });
        save();
      }
    }
    if(event==="widgetChecked"){
      training.targets.ticked??=[];
      if(!training.targets.ticked.includes(value))training.targets.ticked.push(value);
      save();
    }
    if(event==="mapsRoute"){
      training.targets.mapsRoute=value||true;
      save();
    }
    if(event==="siriIntent"){
      training.targets.siriIntent=value||true;
      save();
    }
    if(event==="writingToolsApply"){
      training.targets.wtApplied=value||true;
      save();
    }
    if(/^(dev|agent)[A-Z]/.test(event)){
      (training.targets.devSignals??={})[event+":"+value]=true;
      save();
    }
    return;
  }
  const {index,step}=training,steps=lessons[index][4];
  let expected=steps[step]?.[0];
  if(expected==="dir:tag-7"&&training.targets.tagFolder)expected="dir:"+training.targets.tagFolder;
  if(!expected||!(event===expected||event+":"+value===expected))return;
  const {targets}=training;
  if([19,20].includes(lessons[index][0])&&typeof validDevStep==="function"&&!validDevStep(event,value,context,steps))return;
  if(lessons[index][0]===18&&!validConnectedStep(event,value,context,steps))return;
  if(lessons[index][0]===17&&!validPowerStep(event,value,context,steps))return;
  if(lessons[index][0]===16&&!validSystemStep(event,value,context))return;
  if(lessons[index][0]===15&&!documentStep(event,value,context,steps))return;
  if(lessons[index][0]===14&&!validFinderStep(event,value,context,steps))return;
  if(lessons[index][0]===13&&!validBrowserStep(event,value,context,steps))return;
  if(lessons[index][0]===12&&!validWritingStep(event,value,context,steps))return;
  if(lessons[index][0]===10&&!workshopAction(event,value,context,steps))return;
  if(lessons[index][0]===11&&!validWindowStep(event,value,context,steps))return;
  if(event==="assignedDesktop"&&context!=="all")return;
  if(event==="wallSet"&&value==="lake"&&(space!==2||currentWall(1)!=="tahoe")){
    toast("先切回桌面 1 选「湖光」，关闭共享墙纸，再到桌面 2 选「木屋」。");return;
  }
  if(event==="widgetSize"&&context!=="medium")return;
  if(event==="widgetChecked"&&value!==data.reminders[0].id)return;
  if(event==="timedEvent"&&!meetingMatchesLesson(context))return;
  if(event==="quickReminder"){
    if(!context.title.includes("望远镜")){toast("再用聚焦输入 nr 带上望远镜。");return;}
    targets.task=value;
  }
  if(event==="madeList")targets.list=value;
  if(event==="task"&&targets.list){
    const item=data.reminders.find(r=>r.id===value);
    if(item?.list!==targets.list)return;
    targets.task=value;
  }
  if(event==="selectedTask"){
    if(targets.task&&value!==targets.task)return;
    if(steps.some(([key])=>key==="scheduledTask")&&value!==data.reminders[0].id)return;
    targets.task=value;
  }
  if(event==="scheduledTask"&&(value!==targets.task||context.day!==today()))return;
  if((event==="taskFlag"||event==="check")&&targets.task&&context!==targets.task)return;
  if((event==="trashTask"||event==="restoredTask")&&value!==targets.task)return;
  if(event==="planMoved"&&(context.day!==afterDays(targets.initialDay,1)||context.id!==targets.eventId))return;
  if(event==="planUndo"&&data.events[0]?.day!==targets.initialDay)return;
  if(event==="planRedo"&&data.events[0]?.day!==afterDays(targets.initialDay,1))return;
  if(event==="selectPlan"){
    if(value!==data.events[0]?.id)return;
    targets.initialDay=data.events[0].day;targets.eventId=value;
  }
  if(event==="calDay"&&value!==today())return;
  if(event==="helpCommand")targets.folder=context;
  if(event==="draftBody")targets.draft=value;
  if(["savedDraft","editDraft"].includes(event)&&value!==targets.draft)return;
  if(event==="send"&&targets.draft&&context!==targets.draft)return;
  if(event==="browse"&&steps.some(([key])=>key==="privateWindow")&&!front?.state.privateWindow)return;
  if(event==="close"&&steps.some(([key])=>key==="privateWindow")&&(!front||front.state.privateWindow))return;
  if(event==="previewPane"&&chosen[0]!=="ticket")return;
  if(event==="select"&&value==="sea"&&steps.some(([key])=>key==="cycle:finder")&&(!front||currentDir(front)!=="desktop"))return;
  if(steps.some(([key])=>key==="label:4")){
    if((event==="copy"||event==="quick")&&value!==targets.download){
      toast("找找刚下载的「湖畔照片.jpg」。");return;
    }
    if(event==="label"&&!data.files[targets.download]?.tags?.includes(4))return;
  }
  if(event==="commitPinyin"){
    const note=data.notes.find(n=>n.id===targets.note);
    if(front?.state.note!==targets.note||!note)return;
    if(value==="世界"&&!note.body.includes("你好，世界")){
      toast("保留「你好」，再输入逗号和 shijie，选「世界」。");return;
    }
  }
  if(event==="notePin"&&context!==targets.note)return;
  if(event==="madeNoteFolder")targets.noteFolder=value;
  if(event==="movedNote"&&context!==targets.note)return;
  if(event==="noteFolder"&&!data.notes.some(n=>n.id===targets.note&&folderForNote(n)===value))return;
  if(event==="newnote"&&targets.noteFolder&&front.state.folder!==targets.noteFolder)return;
  if(event==="cycle"&&steps.some(([key])=>key==="quick:trip")&&currentDir(front)!=="downloads")return;
  if(event==="open"&&value==="finder"&&step>0&&steps.some(([key])=>key==="cycle:finder")&&
    [...wins.values()].filter(w=>w.app==="finder"&&visible(w)).length<2)return;
  if(["format","deleteChunk","caret","extended","write","save"].includes(event)&&
    steps.some(([key])=>key==="caret:ArrowDown"||key==="caret:ArrowUp")&&!correctTripEdit(event,value))return;
  if(event==="corners"&&data.prefs.corners?.[0]!=="mission")return;
  if(event==="open"&&value==="finder"&&step>0&&steps.some(([action])=>action==="expose:finder")&&[...wins.values()].filter(win=>win.app==="finder").length<2)return;
  if(event==="restore"&&steps.some(([action])=>action==="expose:finder")&&currentDir(front)!=="downloads")return;
  if(event==="save"&&expected==="save:documents"){
    const f=data.files[front?.state.file];
    if(!f?.tags?.includes(3)||f.name==="周末出游.txt"){
      toast("用新的名字和绿色标签再存一次。");return;
    }
    targets.copyDoc=front.state.file;
  }
  if(event==="quick"&&targets.copyDoc&&value!==targets.copyDoc)return;
  if(event==="replaceText"&&(!front?.state.body.includes("饭团")||front.state.body.includes("三明治")))return;
  if(event==="revertDoc"&&!front?.state.body.includes("三明治"))return;
  if(event==="copy")targets.copied=value;
  if(event==="sentDevice"&&!context?.includes(steps.some(([key])=>key==="phoneDocument")?"weekendGuide":"sea"))return;
  if(event==="receive")targets.received=context;
  if(event==="quick"&&targets.received&&targets.received!==value)return;
  if(event==="alias")targets.alias=context;
  if(event==="movefile"&&targets.alias&&!context?.roots.includes(targets.alias))return;
  if(event==="quick"&&steps.some(step=>step[0]==="quickGrid")&&!steps.some(step=>step[0]==="showFiles:5")&&viewer?.group.length!==5)return;
  if(event==="marked"&&!data.files[value]?.edit?.params.strokes.some(mark=>mark.tool==="ellipse"))return;
  if(event==="create"){
    if(data.files[value]?.parent!=="documents")return;
    targets.folder=value;
  }
  if(event==="newnote")targets.note=value;
  if(event==="send"&&!value)return;
  if(event==="download"){
    if(index===17&&active!=="mail")return;
    targets.download=context;
  }
  if(event==="zip"){
    const archive=chosen[0],roots=data.files[archive]?.roots||[];
    if(!roots.includes("map")||!roots.includes("trip"))return;
    targets.archive=archive;
  }
  if(event==="unzip"&&targets.archive!==context)return;
  if(expected==="rename"&&value!==targets.folder)return;
  if(expected==="pref:theme"&&data.prefs.theme!=="dark")return;
  if(expected==="pref:wall"&&!["mount","lake"].includes(data.prefs.wall))return;
  if(expected==="pref:stage"&&lessons[index][0]!==11&&data.prefs.stage!==(step===3))return;
  if(expected==="write:notes"&&targets.note!==context)return;
  if(expected==="bookmark"&&value!=="trip")return;
  if(expected==="label:0"&&!data.files.ticket?.tags?.includes(0))return;
  if(expected==="layout:left"&&active!=="safari")return;
  if(expected==="layout:right"&&(active!=="notes"||recent("safari")?.mode!=="left"))return;
  if(event==="undo"&&data.files.sea?.parent!=="desktop")return;
  if(event==="rotate"&&front?.state.file!=="sea")return;
  if(event==="capture"){
    if(!context)return;
    targets.capture=value;
  }
  if(targets.capture&&event==="quick"&&value!==targets.capture)return;
  if(["paste","movefile"].includes(event)&&targets.copied&&!context?.roots.includes(targets.copied))return;
  if(index===21){
    if(event==="copy"&&value!==targets.download)return;
    if(event==="movefile"&&data.files[targets.download]?.parent!=="documents")return;
    if(event==="quick"&&value!==targets.download)return;
  }
  byId("beacon").hidden=true;
  training.step++;
  save();
  if(training.step===steps.length){
    if(!progress.includes(index))progress.push(index);
    flush();
    training.compact=false;
    if(modalType!=="quick"&&!(event==="scope"&&value===4))closeModal();
    board.hidden=true;
    arrange();
  }
  drawCoach();
}
function classAction(action,arg,w) {
  switch(action) {
    case "learn":
      if(training) {courseMenu(arg);return true;}
      launch("class",{page:arg});break;
    case "practiceKeys":startKeyDrill();break;
    case "endKeys":closeModal();if(training)courseMenu("keys");break;
    case "gesture":
      if(training)courseMenu("gestures",Number(arg));
      else {w.state.gesture=Number(arg);draw(w);}
      $(".gesture-list .current",training?shade:w.el)?.scrollIntoView({block:"nearest"});
      break;
    case "begin":{
      if(pausedLesson&&lessons[pausedLesson.index]){continueLesson(pausedLesson);break;}
      const i=lessons.findIndex((_,n)=>!progress.includes(n));
      if(i===-1)return classAction("learn","catalog",w);
      beginLesson(i);break;
    }
    case "explore":quitApp("class");focusWin(topWin());toast("点击下方的蓝色学士帽，随时回到 Mac 课堂。");break;
    case "lesson":
      if(!challengeActive()&&training?.index===Number(arg)){closeModal();return true;}
      if(lessonsOnHold[Number(arg)])continueLesson(lessonsOnHold[Number(arg)]);
      else beginLesson(Number(arg));
      break;
    case "courses":courseMenu();break;
    case "restart":beginLesson(training.index);break;
    case "compact":training.compact=!training.compact;drawCoach();arrange();break;
    case "hint":hint();break;
    case "advance":
      if(training.index+1===lessons.length)leaveLesson("catalog");
      else if(lessonsOnHold[training.index+1])continueLesson(lessonsOnHold[training.index+1]);
      else beginLesson(training.index+1);
      break;
    case "leave":leaveLesson();break;
    default:return false;
  }
  return true;
}


let lessonMotion;
function stopDemonstration(){
  lessonMotion?.remove();
  lessonMotion=null;
}
function pdfDemoArea(){
  const paper=$(".front .pdf-paper.here canvas.painted")?.getBoundingClientRect();
  if(!paper?.width)return;
  const box=training.targets.highlight;
  const x=paper.left+paper.width*(box ? .068 : .23);
  const y=paper.top+paper.height*(box ? .216 : .675);
  return {x,y,width:paper.width*(box ? .862 : .176),height:paper.height*(box ? .31 : .033)};
}
function demonstrateDrag(event){
  stopDemonstration();
  if(reduceMotion()||event==="sentDevice:phone"&&modalType==="nearby")return;
  const paths={
    install:[".disk-app",".install-target"],
    "attached:notes":[".finder [data-id=weekendGuide]",".notes .editor"],
    "stageJoined:notes":["#stage [data-app=notes]","#windows>.safari.front"],
    "stageDetached:notes":["#windows>.notes.front section .titlebar","#stage"],
    "tileResized:x":[".tile-line.x i",".tile-line.x i"],
    splitResize:["#divider","#divider"],
    "fileConflict:merge":[".front [data-id=tripPhotos]",".front [data-do='go:documents']"],
    "pdfReordered:1":[".front [data-page='1']",".front [data-page='0']"],
    "pdfMarked:1":[".front .pdf-paper canvas.painted",".front .pdf-paper canvas.painted"],
    "transferWindow:safari":["#board section [data-win='"+recent("safari")?.id+"']","[data-space='2']"],
    "sentDevice:phone":["#desktop [data-id=sea]","[data-receiver=phone]"],
    "readText:welcome":["#desktop [data-id=welcome]",".front .terminal-screen"],
    "trash:welcome":["#desktop [data-id=welcome]","#dock [data-do=bin]"],
    "trash:travelunits":[".front [data-id=travelunits]","#dock [data-do=bin]"],
    "movefile:desktop":[".front .alias-badge","#desktop"],
    capture:["#desktop [data-id=sea]","#desktop [data-id=sea]"]
  };
  const path=paths[event];
  if(!path)return;
  const [start,end]=path.map(selector=>$(selector)?.getBoundingClientRect());
  if(!start?.width||!end?.width)return;
  const from={x:start.left+start.width/2,y:start.top+start.height/2};
  const to={x:end.left+end.width/2,y:end.top+end.height/2};
  if(event==="pdfMarked:1"){
    const area=pdfDemoArea();
    if(!area)return;
    from.x=area.x;from.y=area.y;
    to.x=area.x+area.width;to.y=area.y+area.height;
  }
  if(event==="tileResized:x"||event==="splitResize")to.x+=Math.min(105,innerWidth*.1);
  if(event==="stageDetached:notes")to.x=27;
  if(event==="movefile:desktop"){
    to.x=innerWidth-55;to.y=55;
  }
  if(event==="capture"){
    from.x=start.left;from.y=start.top;
    to.x=start.right;to.y=start.bottom;
  }
  const demo=document.createElement("div");
  demo.className="drag-demo";
  demo.setAttribute("aria-hidden","true");
  demo.style.left=from.x+"px";demo.style.top=from.y+"px";
  const dx=to.x-from.x,dy=to.y-from.y;
  const marker=document.createElement("i");
  const distance=Math.hypot(dx,dy);
  marker.style.width=distance+"px";
  marker.style.transform=`rotate(${Math.atan2(dy,dx)}rad)`;
  const pointer=document.createElement("b");
  demo.append(marker,pointer);
  document.body.append(demo);lessonMotion=demo;
  const endPosition=`translate(${dx}px,${dy}px)`;
  const move=pointer.animate([
    {transform:"scale(.8)",opacity:0},
    {transform:"scale(1)",opacity:1,offset:.12},
    {transform:"scale(.78)",offset:.22,easing:"ease-in-out"},
    {transform:endPosition+" scale(.78)",offset:.77},
    {transform:endPosition+" scale(1.16)",opacity:1,offset:.89},
    {transform:endPosition+" scale(1.28)",opacity:0}
  ],{duration:1600,iterations:2});
  move.onfinish=()=>{if(lessonMotion===demo)stopDemonstration();};
}
document.addEventListener("pointerdown",stopDemonstration,true);
window.addEventListener("resize",stopDemonstration);

function lightLessonKey(e){
  if(!training||training.compact||e.isComposing)return;
  const code=keyCode(e);
  for(const cap of $$("kbd [data-press]",coach)){
    const key=cap.dataset.press;
    const held=key==="Control"?e.ctrlKey:key==="Alt"?e.altKey:key==="Shift"?e.shiftKey:
      key===code&&e.type==="keydown";
    cap.classList.toggle("held",held);
  }
}
window.addEventListener("keydown",lightLessonKey,true);
window.addEventListener("keyup",lightLessonKey,true);
window.addEventListener("blur",()=>$$("kbd .held",coach).forEach(el=>el.classList.remove("held")));

