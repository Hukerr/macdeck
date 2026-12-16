"use strict";

const challenges=[
  {
    title:"两份车票，一份原件",app:"finder",lesson:7,
    brief:"小满想拿到一份车票。原件得留在桌面上的「练习文件」里。",
    goals:[
      ["在文稿里建一个叫「周末」的文件夹。","在访达中打开文稿，按 Ctrl + Shift + N，再输入名称。"],
      ["把车票信息拷贝到「周末」。","原件在「桌面 › 练习文件」。拷贝后打开「周末」再粘贴。"],
      ["给副本打红色标签，原件留在原处。","选中副本，点标签图标，选择红色。再查看原文件夹。"]
    ],
    check(){
      const folder=childrenOf("documents").find(([,f])=>f.name==="周末"&&f.kind==="folder");
      const copy=folder&&childrenOf(folder[0]).find(([id,f])=>id!=="ticket"&&f.kind==="text"&&f.text===data.files.ticket?.text);
      return [!!folder,!!copy,!!copy?.[1].tags?.includes(0)&&data.files.ticket?.parent==="practice"&&data.files.practice?.parent==="desktop"];
    },
    end:"你保留了原件，也交付了单独标记的副本。可以再试着按住 Alt 拖动，直接拷贝到目标文件夹。"
  },
  {
    title:"晚点通知",app:"calendar",lesson:60,
    brief:"集合推迟到今天 10:30，在东码头碰头。请把日期、地点和随身物品都安排好。",
    goals:[
      ["在日历安排今天 10:30 至 11:30 的「集合」。","按 Ctrl + N 新建日程，点日期，勾选「指定时间」。"],
      ["同一日程填入「东码头」，提前 15 分钟提醒。","在日程详情里填位置，在「提醒」里选提前 15 分钟。"],
      ["新建今天的「带船票」提醒事项，加上旗标。","可以在日历左上角点加号，选新建提醒事项，也能从提醒事项应用完成。"]
    ],
    check(){
      const meetings=data.events.filter(ev=>ev.title.includes("集合")&&repeatMatches(ev,today())&&ev.start==="10:30"&&ev.end==="11:30"&&!spanDays(ev));
      return [meetings.length>0,meetings.some(ev=>ev.location?.includes("东码头")&&ev.alert==="15"),
        data.reminders.some(r=>!r.deleted&&r.day===today()&&r.title.includes("船票")&&!!r.flagged)];
    },
    end:"集合时间、地点和出门提醒都对上了。日程适合留出时间段，提醒事项适合做完打钩。"
  },
  {
    title:"把木屋带回家",app:"safari",lesson:26,
    brief:"假期快结束了。收藏「摄影手记」，给自己留一条笔记，再把网页里的照片归入图片。",
    goals:[
      ["把「摄影手记」加入 Safari 阅读列表。","打开 photo.mac，按 Ctrl + Shift + D。"],
      ["在备忘录里留下一条含 photo.mac 的笔记。","打开网页的共享菜单，选择「添加到备忘录」。"],
      ["把下载的「湖畔照片.jpg」放进「图片」。","点网页中的下载照片。访达里拷贝下载的照片，再到图片按 Ctrl + Alt + V。"]
    ],
    check(){
      return [!!data.reading?.includes("photo"),data.notes.some(n=>!n.deleted&&n.body.toLowerCase().includes("photo.mac")),
        childrenOf("pictures").some(([,f])=>f.kind==="image"&&f.src==="lake"&&f.name==="湖畔照片.jpg"&&f.downloadedFrom==="photo")];
    },
    end:"文章、笔记和图片都找到了。现在你知道下次只记得网页地址时，可以去哪里找。"
  },
  {
    title:"给日落做张封面",app:"photos",lesson:37,
    brief:"请把桌面上的海边日落做成方形封面，同时给自己留一份可以恢复的原图。",
    goals:[
      ["先用时间机器备份未经修改的日落。","点右上角时间机器，选「立即备份」。如果已经裁剪，先在照片编辑里复原。"],
      ["把「海边日落.jpg」裁成方形并保存。","在照片里选日落，点编辑、方形、完成。"],
      ["收藏日落，并把方形版本投送到模拟 iPhone。","点照片里的心形图标。右击桌面文件，选择共享，再选我的 iPhone。"]
    ],
    check(){
      const photo=data.files.sea;
      const square=photo&&!trashed("sea")&&photo.edit?.params?.ratio==="square"&&photo.edit.width===photo.edit.height;
      const backed=data.backups?.some(b=>b.files.sea?.src==="sea"&&!b.files.sea.edit&&!b.files.sea.turn);
      const delivered=data.phoneFiles?.some(f=>f.src==="sea"&&f.edit?.url===photo?.edit?.url);
      return [!!backed,!!square,!!square&&data.favorites.includes("sea")&&!!delivered];
    },
    end:"原始版留在备份里，手机拿到方形封面。以后编辑前，先想好要保留哪个版本。"
  },
  {
    title:"整理下载文件夹",app:"downloads",lesson:19,
    brief:"把出游清单和湖畔木屋照打包，放到文稿。下载文件夹还要留着两份原件。",
    goals:[
      ["把「周末出游.txt」和「湖畔木屋.jpg」压成一个 ZIP。","在下载里按住 Ctrl 多选两项，右击选择压缩。"],
      ["把这份 ZIP 移到文稿，下载中只留原文件和安装包。","可拖到访达边栏的文稿，或拷贝后到文稿按 Ctrl + Alt + V。"],
      ["把 ZIP 改名为「行李.zip」。","只选压缩包，按回车。名称选区会保留扩展名，输入「行李」即可。"]
    ],
    check(){
      const packs=entries().filter(([id,f])=>!trashed(id)&&f.kind==="zip"&&f.roots?.length===2&&["trip","map"].every(key=>f.roots.includes(key)));
      const files=["trip","map","sampleApp"].every(key=>data.files[key]?.parent==="downloads")&&childrenOf("downloads").length===3;
      return [packs.length>0,files&&packs.some(([,f])=>f.parent==="documents"),packs.some(([,f])=>f.parent==="documents"&&f.name==="行李.zip")];
    },
    end:"打包、移动和重命名都完成了。给文件改名时保留扩展名，就能继续按原来的方式打开。"
  },
  {
    title:"做一张出发看板",app:"reminders",lesson:28,
    brief:"整理好桌面，出门前只看一眼，就知道今天的安排和剩下的任务。",
    goals:[
      ["桌面放一个中型或大型日历，能看到日程。","右击墙纸，选择编辑小组件，添加日历。点完成，再右击日历改大小。"],
      ["添加提醒事项小组件。","打开小组件图库，在「桌面」下搜索提醒事项，点加号。"],
      ["直接在桌面勾掉「给相机充电」，留下整理照片。","点击提醒事项小组件内的圆圈。勾错可以打开提醒事项，在已完成里重新勾选。"]
    ],
    check(){
      const items=data.widgets;
      const charged=data.reminders[0];
      return [items.includes("calendar")&&widgetSize("calendar")!=="small",items.includes("reminders"),
        charged?.done&&!charged.deleted&&!!training.targets.ticked?.includes(charged.id)&&!data.reminders[1]?.done&&!data.reminders[1]?.deleted];
    },
    end:"日程和待办都在桌面上。右击提醒事项小组件，还能指定只看某一个列表。"
  },
  {
    title:"给小满的迷你手册",app:"preview",lesson:74,
    brief:"小满只想看集合路线和日落安排。给她做一份两页的随身版，留好自己的完整手册。",
    goals:[
      ["保留文稿中三页的《湖边的周六》，顺序照旧。","在访达的「文稿」里打开手册。用打印面板另存指定页，可以保留原书。"],
      ["桌面放一份「晨昏.pdf」，只有原书第 1、3 页。","按 Ctrl + P，页码选「指定范围」，输入 1,3。点左下角「PDF」，命名为「晨昏」，位置选桌面。也能复制一份原书后删掉中间页。"],
      ["给桌面上的这份 PDF 打绿色标签。","在访达左侧选「桌面」，选中晨昏，点标签图标，选绿色。"]
    ],
    check(){
      const book=data.files.weekendGuide;
      const printouts=training.targets.printouts||{};
      function order(file){
        if(file?.kind!=="pdf")return "";
        return pdfPageList(file).map(entry=>{
          const src=pdfSource(file,entry);
          return src==="builtin"?entry.number:printouts[src]?.[entry.number-1]||0;
        }).join();
      }
      const copy=childrenOf("desktop").find(([,file])=>file.name==="晨昏.pdf"&&order(file)==="1,3");
      return [book?.parent==="documents"&&order(book)==="1,2,3",!!copy,copy?.[1].tags?.includes(3)];
    },
    end:"一天的首尾都在这份随身版里。想再核对一次，按空格，再按向下箭头翻到日落那页。"
  },
  {
    title:"出发前的双窗口工作台",app:"safari",lesson:80,
    brief:"一边看旅行攻略，一边记下集合时间。把两扇窗口平铺在同一个桌面上。",
    goals:[
      ["左半屏打开 Safari 的「周末旅行」。","点 Safari 起始页里的周末旅行。让 Safari 来到前面，再使用绿点菜单的排列功能。"],
      ["右半屏的备忘录里新建一条包含「09:30」的笔记。","按 Ctrl + N 新建备忘录。半角和全角冒号都可以。"],
      ["把中线往右拖，让左边更宽。","拖两扇普通窗口之间的缝隙。可以先分别把浏览器和备忘录移到左半屏和右半屏。"]
    ],
    check(){
      const open=[...wins.values()].filter(w=>!w.el.hidden);
      const browser=open.find(w=>w.app==="safari"&&w.mode==="left"&&safariPage(w.state)==="trip");
      const notes=open.find(w=>w.app==="notes"&&w.mode==="right");
      const memo=notes&&data.notes.find(n=>n.id===notes.state.note&&!n.deleted&&n.id!=="n1"&&n.id!=="n2");
      return [!!browser,!!memo&&/09[:：]30/.test(memo.body),!!(browser&&notes&&browser.tileX>.52&&browser.tileX===notes.tileX)];
    },
    end:"左边读路线，右边能随手记时间。双击分隔线可以恢复等宽，按 F3 能查看整个桌面的窗口。"
  },
  {
    title:"摄影师的出门清单",app:"notes",lesson:93,
    brief:"用同一条新备忘录收好两件装备，标出已装包的那件，再把它连到周末计划。",
    goals:[
      ["给新笔记加上 #摄影 标签。","新建一条备忘录，输入「行李 #摄影」。标签前留一个空格。"],
      ["写两项非空的核对清单，一项已勾选，一项待办。","在新行按 Ctrl + Shift + L，输入装备名字。回车续项，点圆圈勾选一项。"],
      ["在这条笔记里添加指向「周末计划」的链接。","清单末尾按两次回车，再输入 >>，从列表里点「周末计划」。"]
    ],
    check(){
      const scores=data.notes.filter(n=>!n.deleted&&!["n1","n2"].includes(n.id)).map(n=>{
        const root=document.createElement("div");
        root.innerHTML=formattedText(n.body,n.rich);
        const filled=status=>$$('[data-tick="'+status+'"]',root).some(row=>!!row.textContent.trim());
        return [tagsOfNote(n).includes("摄影"),filled("on")&&filled("off"),!!$("[data-note-id=n1]",root)&&data.notes.some(t=>t.id==="n1"&&!t.deleted)];
      });
      const count=score=>score.filter(Boolean).length;
      return scores.sort((a,b)=>count(b)-count(a))[0]||[false,false,false];
    },
    end:"装备的状态和行程放到了一起。出发前点一下链接，就能查集合地点。"
  },
  {
    title:"没有信号的周末",app:"safari",lesson:105,
    brief:"出发前把攻略和照片放在同一组，准备一份离线文字，下载一张木屋的照片。",
    goals:[
      ["建一个标签页组，同时保留周末旅行和摄影手记。","分别打开这两页，在 Safari 边栏点标签页组旁的加号，选用当前标签页新建。"],
      ["把「周末旅行」存成阅读列表里的离线文章。","打开旅行攻略，按 Ctrl + Shift + R。点 Aa，再选「离线保存」。"],
      ["把「摄影手记」的木屋照片下载到访达。","网页下方有下载按钮。在下载列表点放大镜，就能在访达找到照片。"]
    ],
    check(){
      return [!!data.tabGroups?.some(g=>["trip","photo"].every(name=>g.tabs.some(tab=>tabSite(tab)===name))),
        !!(data.reading?.includes("trip")&&data.savedArticles?.trip?.body===pages.trip.body),
        childrenOf("downloads").some(([,f])=>f.kind==="image"&&f.downloadedFrom==="photo"&&f.src==="lake")];
    },
    end:"两页资料随时能再打开，文字和照片也都有本地副本。现在可以试试关闭练习网络，再读一遍攻略。"
  },
  {
    title:"给照片挑两张主角",app:"finder",lesson:113,
    brief:"从旅行相册中只挑出超过 200 KB 的两张图，保存搜索，再给这两张照片加上同一个标签。",
    goals:[
      ["在「图片」里查找超过 200 KB 的图像，存储到访达边栏。","进入图片后按 Ctrl + F，选「图片」范围。用加号添加种类和大小，最后点存储。"],
      ["给两张符合条件的照片加上自定义标签「入选」。","在智能文件夹中按 Ctrl + A，右击打开「标签…」，输入「入选」并按回车。"],
      ["把「入选」改成绿色，保留两张照片的位置。","右击边栏的「入选」，点「编辑标签…」，选择绿色并完成。"]
    ],
    check(){
      const tag=finderTags().find(t=>t.name==="入选"),ids=["mount","lake"];
      const smart=Object.values(data.smart||{}).some(f=>{
        const model=f.search;
        if(!model?.localSearch||model.scopeFolder!=="pictures"||model.searchMode!=="all")return false;
        const matches=searchFiles(model);
        const size=model.rules.some(r=>r.field==="size"&&r.op==="gt"&&Number(r.unit)*Number(r.value)===200000);
        const images=model.rules.some(r=>r.field==="kind"&&r.value==="image")||documentQuery(model.query).kind==="image";
        return size&&images&&matches.length===2&&matches.every(([id])=>ids.includes(id));
      });
      const chosen=entries().filter(([id,f])=>!trashed(id)&&tag&&f.tags?.includes(tag.id));
      const tagged=chosen.length===2&&chosen.every(([id])=>ids.includes(id));
      return [smart,tagged,tagged&&tag?.color===3&&chosen.every(([,f])=>f.parent==="samples")];
    },
    end:"以后再放进一张大照片，搜索结果会自动更新。只有你亲手选中的照片会带上绿色标签。"
  },
  {
    title:"交一份能改的行程单",app:"text",lesson:130,
    brief:"保留下载的清单，在桌面给同伴准备一份带绿色标签的 Word 文稿，把集合时间放大。",
    goals:[
      ["桌面有一份「同行通知.docx」，原清单保留在下载。","双击下载里的周末出游，点存储为，按 Ctrl + D 选桌面。在文件格式里选 Word 文稿。"],
      ["给 Word 文稿加绿色标签，保留两行正文。","可以在存储面板点绿色圆点，也可以在访达里找到副本后给它加标签。"],
      ["第一行集合通知使用至少 20 磅的字号。","选中第一行，按 Ctrl + T 选择字号，点应用。按 Ctrl + S 存储。"]
    ],
    check(){
      const original=data.files.trip;
      const doc=childrenOf("desktop").find(([,file])=>file.name==="同行通知.docx"&&file.kind==="text")?.[1];
      const same=!!doc&&doc.text.trim()===original?.text.trim()&&doc.text.includes("09:30")&&doc.text.includes("三明治");
      const root=document.createElement("div");
      if(doc?.rich)root.innerHTML=formattedText(doc.text,doc.rich);
      const heading=$$("span",root).some(el=>documentPoints(el.style.fontSize)>=20&&el.textContent.includes("09:30"));
      return [!!doc&&original?.parent==="downloads",!!(same&&doc.tags?.includes(3)),!!(same&&heading)];
    },
    end:"原清单和给同伴的 Word 文稿可以分别修改。想在 Windows 上打开自己做的文稿，可以在自由桌面使用「文件」里的导出功能。"
  },
  {
    title:"登上安静车厢",app:"settings",lesson:143,
    brief:"戴上耳机，把声音调低。让会议通知可以进来，其他提醒暂时安静。",
    goals:[
      ["连接 AirPods，声音输出选这副耳机。","在系统设置的蓝牙页点连接，再去声音页看蓝色对勾。"],
      ["耳机的输出音量调到 1% 至 30%，保持有声。","点控制中心的声音滑杆，或者调整系统设置里的输出音量。"],
      ["打开「工作」专注模式，只允许日历。","在控制中心点专注模式旁的箭头，选工作。可以到系统设置里核对允许通知的 App。"]
    ],
    check(){
      const pods=audioRoute("output")==="pods";
      const mode=focusModes().work;
      return [pods,pods&&soundLevel()>0&&soundLevel()<=30,
        data.prefs.focus&&data.prefs.focusMode==="work"&&mode.allow.length===1&&mode.allow[0]==="calendar"];
    },
    end:"耳机、音量和专注模式都准备好了。来到安静的地方，可以按这个顺序快速检查一次。"
  },
  {
    title:"在咖啡店临时办公",app:"settings",lesson:146,
    brief:"加入自习室的练习网络，避免下次自动连接，再把邮件标题藏起来。",
    goals:[
      ["加入「自习室 Wi-Fi」。","点菜单栏的无线局域网，在其他网络中选择自习室，用弹窗里给的示例密码加入。"],
      ["关闭该网络的自动加入，并打开低数据模式。","到系统设置的无线局域网页，点网络右侧的详细信息，分别设置两个选项。"],
      ["允许邮件通知，隐藏来信预览。","在系统设置中选择通知、邮件，保持允许通知，关闭显示预览。"]
    ],
    check(){
      const profile=networkProfiles()[studyNetwork],mail=noticeOptions("mail");
      return [activeNetwork()===studyNetwork,!!profile&&!profile.auto&&!!profile.lowData,mail.enabled&&!mail.previews];
    },
    end:"这份网络设置只对自习室生效。下次换一家店，你可以选择另一套偏好。"
  },
  {
    title:"系统体检与空间清理",app:"settings",lesson:162,
    brief:"出发前给 Mac 做一次系统体检：整理储存空间、精简登录项与后台扩展，并在活动监视器核对状态。",
    goals:[
      ["开启「30 天后自动移除废纸篓项目」，并清理「随行时钟.dmg」。","进入系统设置 › 通用 › 储存空间，打开 30 天自动移除开关，点「归档与安装包」把「随行时钟.dmg」移到废纸篓或彻底删除。"],
      ["把「备忘录」移出登录项，并开启「音频虚拟桥接」后台扩展。","进入系统设置 › 通用 › 登录项与扩展，点备忘录右侧的减号，再打开下方「音频虚拟桥接」。"],
      ["打开活动监视器，切到「内存」标签并选中「音频虚拟桥接」。","按 F4 打开活动监视器，按 Ctrl + 2 切到「内存」，在列表里点选「音频虚拟桥接」。"]
    ],
    check(){
      const act=recent("activity");
      return [
        !!data.prefs.autoEmptyTrash&&(!data.files.sampleApp||trashed("sampleApp")),
        !!data.security&&!data.security.loginItems?.includes("notes")&&!!data.security.helpers?.audiobridge,
        !!(act&&!act.min&&!act.hidden&&act.state.tab==="memory"&&act.state.selected==="helper-audiobridge")
      ];
    },
    end:"大安装包清理了、多余的自启项目移除了，也能在活动监视器里随时核对后台扩展和内存压力。"
  },
  {
    title:"命令行与全能计算工作流",app:"terminal",lesson:158,
    brief:"把终端、系统安全与计算器串成一套高效工作流：命令行生成摘要、放行受阻应用，并用数学笔记算清预算。",
    goals:[
      ["在终端把包含「Mac」的行写入文稿里的「笔记.txt」，并新建别名 ll。","运行 grep Mac ~/Desktop/写给你的信.txt > ~/Documents/笔记.txt，再运行 alias ll='ls -lh'。"],
      ["在「隐私与安全性」批准「QuickBench.app」仍要打开，并开启「文件保险箱」。","进入系统设置 › 隐私与安全性，点「仍要打开」确认放行 QuickBench.app，再开启「文件保险箱」。"],
      ["用计算器的「数学笔记」模式，算出包含「总计」且结果为 600 的预算。","打开计算器按 Ctrl + 4，写下变量与算式（如 机票 = 480、餐费 = 120、总计 = 机票 + 餐费 =），让结果为 600。"]
    ],
    check(){
      const calc=recent("calculator");
      return [
        childrenOf("documents").some(([,f])=>f.kind==="text"&&f.name==="笔记.txt"&&f.text?.includes("Mac"))&&!!data.shellAliases?.ll,
        !!data.security?.approvedApps?.includes("QuickBench.app")&&!!data.prefs.fileVault,
        !!(calc&&calc.state.calcMode==="notes"&&data.mathNotes?.includes("总计")&&String(calc.state.value)==="600")
      ];
    },
    end:"你已经把 zsh 管道重定向、Gatekeeper 放行、文件保险箱与数学笔记连成一套流畅的进阶工作流。"
  },
  {
    title:"智能出行与资讯筹备",app:"maps",lesson:172,
    brief:"出发前的全套行前筹备：在地图收藏地标并规划路线、在天气里添加目的地城市，再把攻略资讯收藏并存进备忘录。",
    goals:[
      ["在「地图」中收藏任意地标，并完成一次路线规划。","按 F4 打开地图，点击一个地标卡片上的星标收藏，再切到「路线规划」点「开始规划路线」。"],
      ["在「天气」中添加一座新城市（如杭州或成都）到城市列表。","按 F4 打开天气，在左上角搜索框输入「杭州」或「成都」，点搜索结果加入城市列表。"],
      ["在「资讯」中收藏一篇文章，并将它存为备忘录。","按 F4 打开资讯，点选任意文章后点顶部星标收藏，再点右上角「存为备忘录」。"]
    ],
    check(){
      const defaultCities=["beijing","shanghai","shenzhen","tokyo","sf"];
      return [
        !!(Array.isArray(data.mapsFavorites)&&data.mapsFavorites.length>0&&(training.targets.mapsRoute||recent("maps")?.state?.route)),
        Array.isArray(data.weatherCities)&&data.weatherCities.some(c=>!defaultCities.includes(c.id)),
        Array.isArray(data.rssStarred)&&data.rssStarred.length>0&&data.notes.some(n=>!n.deleted&&n.body.includes("#资讯摘录"))
      ];
    },
    end:"路线、目的地天气和离线攻略都已就绪。自由桌面开启实时联网后，它们还能自动同步全球地图、气象与最新 RSS。"
  },
  {
    title:"打造你的专属智能工作台",app:"shortcuts",lesson:170,
    brief:"把网页应用、Siri、写作工具、音乐广播与 Apple 智能设置串成一套高效桌面工作台。",
    goals:[
      ["在 App Store 网页应用市场安装至少一个常用网站到程序坞。","打开程序坞里的 App Store，向下滚动到「网页应用市场」，点 GitHub 或任意网站的「安装到程序坞」。"],
      ["用 Siri 执行一条本地指令（如切换深色模式），并在备忘录中用写作工具替换原文。","点顶部彩色 Siri 球点击「切换深色模式」；再打开备忘录点波形图标打开写作工具，选改写或提取要点后点「替换原文」。"],
      ["在音乐「广播电台」收藏一个电台，并在系统设置把 Apple 智能预设切到「本地 Ollama」。","按 F4 打开音乐切到「广播电台」点心形收藏任意频道；再打开系统设置 › Apple 智能与 Siri，选择「本地 Ollama」。"]
    ],
    check(){
      return [
        Object.keys(data.webApps||{}).length>0,
        !!(training.targets.siriIntent&&training.targets.wtApplied==="备忘录"),
        Array.isArray(data.radioFavorites)&&data.radioFavorites.length>0&&data.prefs.aiProvider==="ollama"
      ];
    },
    end:"你的专属智能工作台已经搭建完成：程序坞网页应用、Siri 自然语言控桌面、写作工具、专注电台与 AI 预设一应俱全。"
  },
  ...(typeof devChallenges!=="undefined"?devChallenges:[])
];
function challengeCatalog(){
  const cards=challenges.map(({title,app,brief},i)=>{
    const paused=challengeSaves[i],record=challengeRecords[i];
    const status=paused?"继续实战":record?(record.independent?"独立完成":"已完成"):"开始";
    const glyph=paused?"circle-play":record?"circle-check":"chevron-right";
    return `<button data-do="challenge:${i}">${art(app,39)}<span><b>${title}</b><small>${brief}</small></span>
      <em>${status}</em>${icon(glyph,17)}</button>`;
  }).join("");
  return `<div class="class-head"><h2>独立实战</h2><span>已通过 ${Object.keys(challengeRecords).length} / ${challenges.length}</span></div>
    <p>自己选方法，顺序不限。完成后点「检查结果」，需要帮助时点任务旁的灯泡。</p><div class="challenge-list">${cards}</div>`;
}
function challengeButton(){
  const passed=Object.keys(challengeRecords).length;
  return `<button class="challenge-entry" data-do="learn:challenges">${icon("flag",19)}
    <span>独立实战<small>试试自己整理车票、安排行程、制作相册封面</small></span><small>${passed} / ${challenges.length}</small>${icon("chevron-right",16)}</button>`;
}
function challengeActive(){return training?.challenge!=null;}
function activeChallenge(){return challenges[training.challenge];}
function openChallenge(index,restart=false){
  if(!challenges[index])return;
  if(!restart&&training?.challenge===index){closeModal();return;}
  const suspended=!restart&&challengeSaves[index];
  if(suspended)return continueLesson(suspended);
  beginLesson(challenges[index].lesson,null,index);
}
function showChallenge(){
  const {challenge,compact,targets}=training;
  const {title,brief,goals,end}=activeChallenge();
  const finished=!!targets.passed;
  coach.hidden=false;
  coach.className="glass challenge-coach"+(compact?" compact":"");
  coach.innerHTML=`<header>${art("class",23)}<b>独立实战</b><span class="grow"></span>
    ${button("learn:challenges","选择实战","list")}${button("compact",compact?"展开":"收起",compact?"chevron-up":"minus")}${button("leave","退出实战","x")}</header>`;
  if(compact)return;
  const rows=goals.map(([label,tip],i)=>{
    const state=targets.results?.[i];
    const status=state===false?"miss":state?"hit":"";
    const glyph=state===true?"circle-check":state===false?"circle-x":"circle";
    return `<li class="${status}">${icon(glyph,17)}<span>${label}</span>${button("challengeHint:"+i,"查看提示","lightbulb")}</li>
      ${targets.expanded===i?`<li class="challenge-tip"><span>${stepMarkup(tip)}</span></li>`:""}`;
  }).join("");
  const score=targets.results?.filter(Boolean).length;
  const status=finished?(targets.usedHint?"已完成":"独立完成"):score==null?"": "已达到 "+score+" / "+goals.length+" 项";
  const action=finished?button("nextChallenge","下一场实战","",challenge===challenges.length-1?"返回实战列表":"下一场 →","primary"):
    button("assess","检查结果","","检查结果","primary");
  coach.insertAdjacentHTML("beforeend",`<h3>${title}</h3>
    ${finished?`<div class="challenge-finish">${icon("circle-check",34)}<b>${status}</b></div><p>${end}</p>`:
    `<p>${brief}</p><ul>${rows}</ul><small role="status">${status}</small>`}
    <footer>${button("restart","重新开始","rotate-ccw","重来")}<span class="grow"></span>${action}</footer>`);
  keepCoach();
}
function assessChallenge(){
  const {challenge,targets}=training;
  const results=activeChallenge().check().map(Boolean);
  targets.results=results;
  delete targets.expanded;
  if(results.every(Boolean)){
    const independent=!targets.usedHint;
    targets.passed=true;
    challengeRecords[challenge]={independent:independent||!!challengeRecords[challenge]?.independent};
    delete challengeSaves[challenge];
    flush();
  }else save();
  showChallenge();
}
function challengeCommand(action,arg){
  if(action==="challenge"){openChallenge(Number(arg));return true;}
  if(!challengeActive())return false;
  const {challenge,targets}=training;
  switch(action){
    case "challengeHint":
      targets.expanded=targets.expanded===Number(arg)?null:Number(arg);
      targets.usedHint=true;showChallenge();save();break;
    case "assess":assessChallenge();break;
    case "nextChallenge":
      if(challenge===challenges.length-1)leaveLesson("challenges");
      else openChallenge(challenge+1);
      break;
    case "restart":openChallenge(challenge,true);break;
    default:return false;
  }
  return true;
}
