"use strict";

// The lesson numbers below refer to the same exercises shown in the course catalog.
const windowsGuide=[
  {
    task:"打开文件",keywords:"重命名 F2 改名 回车",windows:"Enter",mac:"⌘ O",here:"Ctrl + O",app:"finder",lesson:6,
    story:"你选中了「海边日落.jpg」，像在 Windows 上一样按下回车。接下来会发生什么？",
    choices:["照片打开了","文件名可以编辑了","照片进入全屏幕"],correct:1,
    why:"在访达里，Return 用来重新命名。按 Esc 退出改名，然后双击照片或按 ⌘O。"
  },
  {
    task:"快速看一眼",windows:"预览窗格",mac:"空格",here:"空格",app:"preview",lesson:5,
    story:"小满拍了十张几乎一样的湖景。想快速看大图，顺手挑出最好的一张，你会怎么做？",
    choices:["选中照片，按空格","按 Return","按 ⌘I"],correct:0,
    why:"空格打开快速查看。用方向键切换照片，再按空格就能回到刚才的文件夹。⌘I 显示的是文件简介。"
  },
  {
    task:"移动文件",keywords:"剪切 剪贴 复制 搬家",windows:"Ctrl + X，再 Ctrl + V",mac:"⌘ C，再 ⌥ ⌘ V",here:"Ctrl + C，再 Ctrl + Alt + V",app:"folder",lesson:9,
    story:"你已从「下载」拷贝了出游清单，现在到了「文稿」。想把原件搬过来，该按哪组键？",
    choices:["⌘ V","⌘ X","⌥ ⌘ V"],correct:2,
    why:"⌘V 粘贴一份副本。加上 Option，菜单中的操作变为「将项目移到这里」。真机的 Option 键上有 ⌥ 符号。"
  },
  {
    task:"删除和还原",windows:"Delete、回收站",mac:"⌘ Delete、废纸篓",here:"Ctrl + 退格键",app:"trash",lesson:10,
    story:"出发前误删了车票。你在废纸篓里找到了它，怎样让它回到原来的文件夹？",
    choices:["右击后选「放回」","点「清倒」","按空格"],correct:0,
    why:"「放回」会把文件送回原位置。刚刚删错时，还可以在访达里按 ⌘Z 撤销。"
  },
  {
    task:"退出应用",keywords:"关闭程序 关闭窗口 红点",windows:"Alt + F4",mac:"⌘ Q",here:"Ctrl + Q",app:"notes",lesson:1,
    story:"点了备忘录的红点，窗口没了，程序坞图标下的小点还亮着。想彻底退出，该按什么？",
    choices:["⌘ W","⌘ M","⌘ Q"],correct:2,
    why:"⌘W 关闭当前窗口或标签页，⌘M 把窗口缩小到程序坞。⌘Q 退出当前应用。在练习室按 Alt + F4 会关闭整个练习室。"
  },
  {
    task:"切换应用",keywords:"任务栏 切换程序",windows:"Alt + Tab",mac:"⌘ Tab",here:"Ctrl + Tab",app:"safari",lesson:48,
    story:"浏览器里开着攻略，备忘录里写着清单。来回切换两个应用时，哪个键需要一直按住？",
    choices:["Option","Command","Shift"],correct:1,
    why:"按住 ⌘ 再轻按 Tab，松开 ⌘ 就会切过去。继续按 Tab 会依次选中其他正在运行的应用。"
  },
  {
    task:"切换同一应用的窗口",windows:"Alt + Tab",mac:"⌘ ＋ 反引号",here:"Ctrl ＋ Tab 上方的键",app:"finder",lesson:53,
    story:"有两扇访达窗口，一扇放车票，一扇放照片。⌘Tab 里只有一个访达图标，怎样直接换到另一扇窗口？",
    choices:["⌘ 加反引号键","⌘ N","⌘ H"],correct:0,
    why:"⌘Tab 在应用之间切换。同一应用的窗口用 ⌘ 加反引号键，常见英文键盘上它在 Tab 上方。"
  },
  {
    task:"打开文件管理器",keywords:"资源管理器 此电脑 我的电脑 文件夹",windows:"Win + E",mac:"访达",here:"点程序坞里的蓝白笑脸",app:"finder",lesson:7,
    story:"想找刚下载的车票，桌面上却没有「此电脑」。你先点哪儿？",
    choices:["控制中心","程序坞里的访达","左上角的苹果菜单"],correct:1,
    why:"访达的边栏可以直达下载、文稿和桌面。需要第二扇窗口时，先激活访达，再按 ⌘N。"
  },
  {
    task:"查找应用和文件",keywords:"开始菜单 聚焦 搜索框 Spotlight",windows:"Win + S",mac:"⌘ 空格",here:"Ctrl + 空格 或 F4",app:"apps",lesson:78,
    story:"聚焦里输入「文稿」后，想把搜索限定在这个文件夹。下一步按哪个键？",
    choices:["Esc","Return","Tab"],correct:2,
    why:"Tab 把位置变成蓝色搜索条件。你可以接着输入文件名或手册里的一句话。按住 ⌘ 还能查看选中文件的路径。"
  },
  {
    task:"截取一块屏幕",keywords:"截图 截屏 截图工具",windows:"Win + Shift + S",mac:"⇧ ⌘ 4",here:"Ctrl + Shift + 4",app:"shot",lesson:16,
    story:"你想只截下地图的一小块。按完快捷键，指针变成十字。画框时想换个位置，怎么办？",
    choices:["保持鼠标按下，按住空格拖动","松开鼠标再拖","按 Esc 后再按回车"],correct:0,
    why:"按住空格可以移动选框，松开空格可以继续调整大小。松开鼠标完成截取，Esc 取消。"
  },
  {
    task:"查看全部窗口",keywords:"虚拟桌面 任务视图",windows:"Win + Tab",mac:"⌃ ↑",here:"F3",app:"apps",lesson:14,
    story:"屏幕被窗口盖满了。想先看看所有窗口，再把旅行资料放到另一张桌面，用哪个功能？",
    choices:["聚焦","调度中心","快速查看"],correct:1,
    why:"调度中心会摊开当前桌面的窗口。顶部空间栏可以添加桌面，再把窗口拖上去。"
  },
  {
    task:"处理卡住的应用",keywords:"任务管理器 无响应 强制退出 结束任务",windows:"Ctrl + Shift + Esc",mac:"⌥ ⌘ Esc",here:"Ctrl + Alt + Esc",app:"activity",lesson:45,
    story:"有一个应用点什么都没反应，你想先列出正在运行的应用，再选择要强制退出的那一个。",
    choices:["打开废纸篓","按 ⌘W","按 ⌥⌘Esc"],correct:2,
    why:"⌥⌘Esc 会打开强制退出窗口。要查看进程和资源使用情况，去「活动监视器」。点下面的练习，查找仍在运行的应用。"
  },
  {
    task:"将文稿存成 PDF",keywords:"打印机 另存为 打印文件",windows:"Microsoft Print to PDF",mac:"⌘ P → PDF",here:"Ctrl + P → PDF",app:"preview",lesson:75,
    story:"你只需要第一、三页。打印面板打开后，在指定范围里该填什么？",
    choices:["1-3","1,3","3"],correct:1,
    why:"逗号把两页分开，短横线表示从第一页到第三页。确认预览后，点左下角 PDF，取名并选择保存位置。"
  },
  {
    task:"给文件做快捷方式",windows:"快捷方式",mac:"替身 · ⌃ ⌘ A",here:"Ctrl + Alt + A",app:"folder",lesson:36,
    story:"原件要留在文件夹里，桌面只放一个能打开原件的入口。你会选什么？",
    choices:["制作替身","复制","压缩"],correct:0,
    why:"替身图标上有一个小箭头。打开它会找到原件，删除替身也只会移除这个入口。"
  },
  {
    task:"安装下载的应用",keywords:"安装软件 安装包 exe msi 安装程序",windows:"运行安装程序",mac:"打开 .dmg 磁盘映像",here:"双击映像，按提示拖放",app:"dmg",lesson:19,
    story:"随行时钟的安装窗口里有一个时钟图标和一个「应用程序」文件夹。怎么把时钟装进去？",
    choices:["直接推出磁盘","把时钟拖到应用程序文件夹","把文件夹拖到时钟上"],correct:1,
    why:"这一类磁盘映像会提示你把应用拖进去。拷贝完成后，推出映像，在访达的「应用程序」中找时钟。"
  },
  {
    task:"剪贴板历史",keywords:"Win+V 复制记录 找回文本",windows:"Win + V",mac:"⌘ 空格，再 ⌘ 4",here:"F4，再 Ctrl + 4",app:"notes",lesson:100,
    story:"刚拷贝了一段门牌号，随后又拷贝了车次。想找回第一段内容，先打开哪里？",
    choices:["聚焦的剪贴板","访达的最近使用","时间机器"],correct:0,
    why:"启用剪贴板历史后，在聚焦里按 ⌘4 可以搜索先前的拷贝记录。选中门牌号，按 ⌘C，再回到需要输入的地方按 ⌘V。"
  },
  {
    task:"跨段落选字",keywords:"文字 光标 段首 段尾",windows:"Ctrl + Shift + ↑ 或 ↓",mac:"⇧ ⌥ ↑ 或 ↓",here:"Alt + Shift + ↑ 或 ↓",app:"text",lesson:103,
    story:"光标在一段长文的开头。想选中这一整段，到段尾停下，该按哪一组？",
    choices:["⌘ ↓","⇧ ⌥ ↓","⇧ ⌘ ↓"],correct:1,
    why:"Option 配合上下箭头可以跨段落。按住 Shift 的同时移动，就能选中经过的内容。Command 配合上下箭头则能跳到文稿开头或末尾。"
  },
  {
    task:"把文字变成链接",keywords:"插入超链接 便签 记事本",windows:"Ctrl + K",mac:"⌘ K",here:"Ctrl + K",app:"notes",lesson:102,
    story:"想让备忘录里的「行程入口」四个字能直接打开另一条笔记，先做什么？",
    choices:["给笔记置顶","点核对清单","选中这四个字，按 ⌘K"],correct:2,
    why:"选中文字后再添加链接，这几个字会成为显示名称。直接输入两个大于号还可以快速选取其他备忘录。"
  },
  {
    task:"整理浏览器标签页",keywords:"Edge Chrome 标签组",windows:"标签页分组",mac:"Safari 标签页组",here:"边栏 → 标签页组旁的加号",app:"safari",lesson:106,
    story:"旅行、购物和学习的网页都混在一个窗口里。想用一个名字同时找回几张旅行网页，你会用什么？",
    choices:["历史记录","标签页组","下载项"],correct:1,
    why:"在 Safari 边栏里新建标签页组，可以在不同任务之间切换。组中的网页也能分别固定和移动。"
  },
  {
    task:"查找浏览器下载",keywords:"Ctrl+J 下载文件 保存位置",windows:"Ctrl + J",mac:"下载项按钮",here:"Safari 右上角的圆形下载箭头",app:"downloads",lesson:111,
    story:"照片下载好了。想知道它到底放在哪儿，应该点下载记录里的哪一个按钮？",
    choices:["放大镜","关闭按钮","清除"],correct:0,
    why:"放大镜可以在访达中定位下载的文件。清除记录以后，文件仍然保存在原来的文件夹里。"
  },
  {
    task:"打开收藏夹",keywords:"Edge 书签",windows:"Ctrl + Shift + O",mac:"⌃ ⌘ 1",here:"Ctrl + Alt + 1",app:"safari",lesson:112,
    story:"已经给一组旅行网页建好了书签文件夹。想一次打开里面的所有网页，要用哪个修饰键点文件夹？",
    choices:["Shift","Option","Command"],correct:2,
    why:"按住 Command 点书签文件夹会打开其中的网页，每个网站各占一个标签页。"
  },
  {
    task:"寻找应用支持文件",keywords:"AppData 用户目录 资源库 隐藏文件",windows:"%AppData%",mac:"~/Library/Application Support",here:"Ctrl + Shift + G",app:"folder",lesson:122,
    story:"在 Mac 上，想看看当前用户的应用支持文件，如何直接进入个人资源库？",
    choices:["打开废纸篓","前往文件夹，填 ~/Library","打开调度中心"],correct:1,
    why:"波浪号代表个人文件夹。进入个人资源库后，Application Support 存放应用支持文件，Preferences 用于偏好设置。"
  },
  {
    task:"给一批照片编号",keywords:"批量改名 重命名 计数",windows:"选中多项后按 F2",mac:"右击 → 重新命名",here:"选中多项后按 Enter",app:"finder",lesson:119,
    story:"希望文件名里出现 00001、00002 这样的编号，该选哪一种名称格式？",
    choices:["名称与日期","名称与索引","名称与计数"],correct:2,
    why:"名称与计数会给数字补零。改名前先看预览，确认前后顺序和编号起点。"
  },
  {
    task:"自定义文件夹视图",keywords:"资源管理器 文件夹选项 详细信息",windows:"查看 → 选项",mac:"⌘ J",here:"Ctrl + J",app:"finder",lesson:120,
    story:"想让相册每次都按图标排列，其他文件夹继续用列表。显示选项里应该怎么设？",
    choices:["勾选始终以图标显示方式打开","用作默认","只调整文字大小"],correct:0,
    why:"「始终」会记住这个文件夹的显示方式。点「用作默认」则会影响使用同类视图的其他文件夹。"
  },
  {
    task:"连接共享文件夹",keywords:"SMB 局域网 映射网络驱动器",windows:"资源管理器 → 网络",mac:"⌘ K",here:"Ctrl + K",app:"finder",lesson:126,
    story:"同事发来一个共享地址。访达里从哪里输入地址，选择要连接的共享文件夹？",
    choices:["前往 → 连接服务器","显示 → 分组方式","文件 → 新建智能文件夹"],correct:0,
    why:"访达的「前往」菜单里有「连接服务器」。已知共享地址时可以直接输入，也可以通过网络浏览可用的电脑。"
  },
  {
    task:"在打开面板预览",keywords:"选文件 空格 预览窗格",windows:"预览窗格",mac:"空格",here:"在打开面板按空格",app:"preview",lesson:129,
    story:"要给邮件附上车票，发现文件名十分相似，怎么在选择窗口内快速核对文本？",
    choices:["点选文件后按空格","按 Esc","按 Delete"],correct:0,
    why:"空格可以在打开面板里快速查看选中的文件。再按空格回到面板，选中状态会保留。"
  },
  {
    task:"给同伴准备 Word 文稿",keywords:"DOCX 文档 RTF 写字板",windows:"另存为 Word 文档",mac:"文本编辑 → 存储为",here:"Ctrl + Shift + S",app:"text",lesson:131,
    story:"同伴希望继续在 Word 中编辑带格式的行程单。应该使用哪种格式？",
    choices:["纯文本 .txt","Word 文稿 .docx","屏幕截图 .png"],correct:1,
    why:"DOCX 可以保留文字、段落和基本样式。保存时先选位置，再检查文件格式。"
  },
  {
    task:"自定义应用快捷键",keywords:"热键 改键 宏 快捷方式",windows:"应用内快捷键设置",mac:"键盘 → 键盘快捷键",here:"系统设置 → 键盘",app:"settings",lesson:139,
    story:"希望按一组键直接看文件简介，又想让其他应用继续使用自己的按键。快捷键的应用范围怎么选？",
    choices:["所有应用程序","文本编辑","访达"],correct:2,
    why:"把快捷键指定给访达的菜单命令，切换到其他应用后就会使用各自的快捷键。"
  },
  {
    task:"查找系统选项",keywords:"控制面板 设置 搜索",windows:"设置中的搜索",mac:"系统设置 → 搜索",here:"Ctrl + F",app:"settings",lesson:143,
    story:"想改变触控板滚动方向，却记不清它在哪一页。搜索哪个关键词最直接？",
    choices:["自然滚动","缩放比例","调度中心"],correct:0,
    why:"系统设置左上方的搜索框可以按具体操作定位。按回车就能跳到匹配的选项。"
  },
  {
    task:"切换声音输出",keywords:"耳机 喇叭 蓝牙 扬声器",windows:"任务栏 → 扬声器",mac:"控制中心 → 声音",here:"点声音旁的小箭头",app:"music",lesson:145,
    story:"耳机连接成功，声音还从电脑放出来。接下来该检查哪里？",
    choices:["电池","声音输出设备","触控板"],correct:1,
    why:"在声音输出设备里选中耳机，蓝色对勾会跟着移动。麦克风由输入列表另行选择。"
  },
  {
    task:"管理已知网络",keywords:"无线 wifi 忘记网络 自动连接",windows:"管理已知网络",mac:"无线局域网 → 详细信息",here:"点网络旁的详细信息",app:"settings",lesson:147,
    story:"想保留网络记录，但下次自己决定要不要连。哪种做法合适？",
    choices:["忽略网络","关闭蓝牙","取消自动加入"],correct:2,
    why:"网络还在已知列表里，再次点选就能连接。"
  },
  {
    task:"安静一小时",keywords:"免打扰 勿扰 专注助手 定时",windows:"专注 → 开始专注",mac:"控制中心 → 专注模式",here:"点工作旁的箭头",app:"settings",lesson:154,
    story:"只想专心写一小时，结束后还要接收通知，怎样比较省心？",
    choices:["选择持续 1 小时","关掉所有通知","隐藏菜单栏"],correct:0,
    why:"到时间自动结束。打开允许的 App 列表，还能保留必要的横幅。"
  },
  {
    task:"命令行筛选与剪贴板",keywords:"PowerShell cmd 管道 重定向 clip findstr zsh",windows:"findstr、clip",mac:"grep、|、pbcopy",here:"终端内直接输入命令",app:"terminal",lesson:159,
    story:"在终端里查出系统版本后，想直接粘贴到备忘录里，省去鼠标拖选。把 sw_vers 的输出用管道送给哪个命令？",
    choices:["pbcopy","mkdir","pwd"],correct:0,
    why:"pbcopy 把标准输入写入剪贴板，pbpaste 则把剪贴板内容输出到终端，配合管道 | 非常顺手。"
  },
  {
    task:"检查磁盘占用与清理",keywords:"存储感知 磁盘清理 释放空间 硬盘容量 C盘",windows:"设置 → 存储 / 磁盘清理",mac:"通用 → 储存空间",here:"系统设置 → 通用 → 储存空间",app:"settings",lesson:163,
    story:"想知道照片、文稿和安装包各占了多少空间，并按体积从大到小找出要清理的大文件，应该去哪里？",
    choices:["墙纸设置","系统设置 → 通用 → 储存空间","聚焦搜索"],correct:1,
    why:"储存空间会用彩色容量条展示各类占用，点开任意分类即可按体积排序，直接快速查看或移到废纸篓。"
  },
  {
    task:"放行未知来源应用与开机启动",keywords:"SmartScreen 启动项 自启动 权限 防火墙 BitLocker",windows:"SmartScreen、启动应用",mac:"隐私与安全性、登录项与扩展",here:"系统设置 → 隐私与安全性",app:"settings",lesson:164,
    story:"从官网下载的小工具被系统拦截，提示无法验证开发者。若确认来源可信，应到哪里点击「仍要打开」？",
    choices:["隐私与安全性","外观设置","电池设置"],correct:0,
    why:"macOS 的 Gatekeeper 会在「隐私与安全性」里提供一次性「仍要打开」入口；开机自启与后台扩展则在「通用 → 登录项与扩展」里集中管理。"
  },
  {
    task:"科学计算、进制与草稿算式",keywords:"计算器 科学 程序员 单位换算 数学笔记 二进制 汇率",windows:"计算器菜单切换模式",mac:"⌘ 1 至 ⌘ 4、⌥ ⌘ C",here:"Ctrl + 1 至 4、Ctrl + Alt + C",app:"calculator",lesson:166,
    story:"打开计算器后，想快速切到能写中文变量和联动公式的「数学笔记」模式，该按哪组快捷键？",
    choices:["⌘ 1","⌘ 4","⌘ Q"],correct:1,
    why:"⌘1 基本、⌘2 科学、⌘3 编程器、⌘4 数学笔记；在基本或科学模式下按 ⌥⌘C 还能直接展开单位换算。"
  },
  {
    task:"查看城市天气与预报",keywords:"天气 预报 气温 摄氏度 华氏度 小组件 气象",windows:"任务栏天气卡片 / MSN 天气",mac:"天气 App 与桌面小组件",here:"按 F4 搜索「天气」",app:"weather",lesson:169,
    story:"想对比北京与杭州未来一周的气温变化，并随时在摄氏度与华氏度之间切换，在 Mac 上去哪里看？",
    choices:["在天气 App 中添加城市并切换单位","在终端里输入 pwd","打开预览旋转图片"],correct:0,
    why:"天气 App 左侧可搜索并管理多座城市，右侧展示 24 小时、7 日预报与多项气象指标，顶部按钮可一键切换 °C 与 °F。"
  },
  {
    task:"把网站装成桌面应用",keywords:"PWA Edge 应用 网页应用 固定网站 程序坞",windows:"Edge → 将此站点作为应用安装",mac:"添加到程序坞 / 网页应用",here:"App Store 网页应用市场",app:"store",lesson:170,
    story:"每天都要打开 GitHub 或 Notion，想让网站像独立 App 一样常驻程序坞、无地址栏运行，该怎么做？",
    choices:["把网址存进废纸篓","在 App Store 网页应用市场安装到程序坞","把窗口最小化到桌面"],correct:1,
    why:"macOS 支持将常用 HTTPS 网站封装为独立网页应用放入程序坞，既能在 App Store 市场一键安装，也可从 Safari 共享菜单添加。"
  },
  {
    task:"自然语言控桌面与写作润色",keywords:"Copilot Cortana AI 助手 语音 Siri 写作工具 润色 改写",windows:"Copilot 侧边栏",mac:"Siri 与 Apple 智能写作工具",here:"点菜单栏彩色球 / Alt + 空格",app:"shortcuts",lesson:171,
    story:"写备忘录时，想先把文字整理成结构化要点，顺便一句话切到深色模式，可以用哪一组功能？",
    choices:["Siri 面板与备忘录里的写作工具","时间机器立即恢复","访达批量重命名"],correct:0,
    why:"Siri 既能离线响应外观切换、分屏、算式与快捷键问答，也能接入 AI 模型；备忘录等编辑器内置的写作工具可一键校对、改写与提取要点。"
  },
  {
    task:"地图路线、广播电台与 RSS 阅读",keywords:"地图 导航 路线 卫星 广播 电台 RSS 资讯 订阅 阅读器",windows:"Windows 地图 / 新闻小组件",mac:"地图、音乐广播与资讯 RSS",here:"按 F4 搜索地图、音乐或资讯",app:"maps",lesson:173,
    story:"周末出行前想在地图收藏地标并规划路线，同时把几篇实用攻略存进备忘录，该怎么配合使用？",
    choices:["在地图收藏并规划路线，在资讯里一键存为备忘录","把所有文件压缩成 ZIP","关闭无线局域网"],correct:0,
    why:"地图支持收藏地标、驾车或步行路线与深色卫星视图；资讯与 RSS 支持星标、稍后阅读与一键存为备忘录，音乐广播电台还能伴读专注声景。"
  }
];
function switchingGuide(){
  const rows=windowsGuide.map((item,index)=>`<button data-switch="${index}" aria-pressed="false">
    ${art(item.app,26)}<span>${esc(item.task)}</span>${icon("chevron-right",13)}</button>`).join("");
  return `<header class="switch-heading"><h2>Windows 对照</h2>
      <label class="searchbox">${icon("search",15)}<input placeholder="搜索操作或按键" aria-label="搜索 Windows 操作"></label></header>
    <div class="switch-guide"><nav class="scroll">${rows}</nav>
      <section class="switch-detail"><article class="scroll" aria-live="polite"></article><div class="switch-action"></div></section></div>`;
}
function showMapping(root,index){
  const item=windowsGuide[index];
  const body=$(".switch-guide article",root),action=$(".switch-action",root);
  action.replaceChildren();
  for(const btn of $$("[data-switch]",root))btn.setAttribute("aria-pressed",btn.dataset.switch===String(index));
  if(!item){
    body.innerHTML=blank("search","没有找到对应操作","试试输入「移动」或「Alt + Tab」。");
    return;
  }
  const options=item.choices.map((answer,n)=>`<button data-answer="${n}">${icon("circle",15)}${esc(answer)}</button>`).join("");
  body.innerHTML=`<h3>${esc(item.task)}</h3>
    <dl><dt>Windows</dt><dd>${esc(item.windows)}</dd><dt>Mac</dt><dd>${esc(item.mac)}</dd>
    <dt>练习室</dt><dd>${esc(item.here)}</dd></dl>
    <p>${esc(item.story)}</p><div class="switch-quiz">${options}</div>
    <div class="switch-answer" hidden></div>`;
  action.innerHTML=`<button class="switch-lesson" data-do="lesson:${item.lesson-1}">${art("class",21)}<span>练习第 ${item.lesson} 课　${esc(lessons[item.lesson-1][1])}</span>${icon("arrow-right",15)}</button>`;
  body.scrollTop=0;
  for(const btn of $$("[data-answer]",body)){
    btn.onclick=()=>{
      const correct=Number(btn.dataset.answer)===item.correct;
      const hint=$(".switch-answer",body);
      if(correct){
        $(".switch-quiz",body).hidden=true;
        hint.innerHTML=`<b>${icon("circle-check",17)}${esc(item.choices[item.correct])}</b><p>${esc(item.why)}</p>`;
      }else{
        btn.disabled=true;
        $(".ic",btn).outerHTML=icon("circle-x",15);
        hint.textContent="再试一次，留意上面的 Mac 操作。";
      }
      hint.hidden=false;
      if(correct&&body.scrollHeight<=body.clientHeight)body.scrollTop=0;
      else hint.scrollIntoView({block:"nearest"});
    };
  }
}
function prepareSwitching(root){
  const page=$(".switch-guide",root)?.closest(".class-page");
  if(!page)return;
  const buttons=$$("[data-switch]",page);
  for(const button of buttons)button.onclick=()=>showMapping(page,Number(button.dataset.switch));
  const input=$(".switch-heading input",page);
  const compact=value=>value.toLowerCase().replace(/windows/g,"win").replace(/[\s+＋]/g,"");
  input.oninput=()=>{
    const text=compact(input.value);
    for(const [index,button] of buttons.entries()){
      const {task,windows,mac,here,keywords=""}=windowsGuide[index];
      button.hidden=!compact(task+windows+mac+here+keywords).includes(text);
    }
    showMapping(page,buttons.findIndex(button=>!button.hidden));
  };
  showMapping(page,0);
}
