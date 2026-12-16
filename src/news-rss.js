"use strict";

const _newsPro = (() => {
  const RSS_TTL_MS = 30 * 60 * 1000;
  const MAX_ITEMS_PER_FEED = 25;
  const MAX_RAW_HTML_LEN = 64 * 1024;
  const MAX_STORED_HTML_LEN = 24 * 1024;
  const MAX_READ_HISTORY = 500;
  const MAX_CONCURRENT_FETCH = 2;
  const DEFAULT_FONT_SIZE = 16;
  const MIN_FONT_SIZE = 13;
  const MAX_FONT_SIZE = 22;

  const DEFAULT_FEEDS = [
    {
      id: "sspai",
      name: "少数派 SSPai",
      url: "https://sspai.com/feed",
      category: "效率",
      color: "#d71a1b",
      glyph: "lightbulb"
    },
    {
      id: "ruanyifeng",
      name: "阮一峰的网络日志",
      url: "https://www.ruanyifeng.com/blog/atom.xml",
      category: "技术",
      color: "#2563eb",
      glyph: "code"
    },
    {
      id: "apple-newsroom",
      name: "Apple Newsroom",
      url: "https://www.apple.com/newsroom/rss-feed.rss",
      category: "苹果",
      color: "#3a3a44",
      glyph: "apple"
    },
    {
      id: "hn",
      name: "Hacker News",
      url: "https://hnrss.org/frontpage",
      category: "科技",
      color: "#f97316",
      glyph: "terminal"
    },
    {
      id: "v2ex",
      name: "V2EX 热门",
      url: "https://www.v2ex.com/index.xml",
      category: "社区",
      color: "#4f46e5",
      glyph: "globe"
    }
  ];

  const FEED_PALETTE = [
    "#0a84ff",
    "#5e5ce6",
    "#af52de",
    "#ff375f",
    "#ff9500",
    "#16a34a",
    "#0d9488"
  ];

  const SAFE_GLYPHS = new Set([
    "inbox", "glasses", "star", "plus", "trash-2", "panel-left", "rotate-cw",
    "check", "search", "x", "chevron-left", "chevron-right", "mail", "mail-open",
    "notebook-pen", "compass", "globe", "lightbulb", "code", "apple", "terminal",
    "book-open", "bookmark", "bookmark-check", "image", "clock", "info", "wifi-off",
    "move-up-right", "radio", "tag"
  ]);

  const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;

  // 8 rich offline curated starter articles across the 5 default feeds
  const NOW_REF = Date.now();
  const HOUR_MS = 3600 * 1000;

  const STARTER_ARTICLES = [
    {
      id: "starter__tahoe-workflow",
      feedId: "sspai",
      feedName: "少数派 SSPai",
      category: "效率",
      title: "macOS Tahoe 26 效率工作流指南：台前调度、分屏平铺与多桌面协作",
      author: "少数派编辑部",
      date: NOW_REF - 1.5 * HOUR_MS,
      link: "https://sspai.com/post/macos-tahoe-workflow",
      summary: "系统梳理 macOS Tahoe 窗口平铺、台前调度与多空间协作的核心技巧，帮你在一块屏幕上同时保持专注与并行效率。",
      curated: true,
      html: `
        <p>在 macOS Tahoe 26 中，窗口管理不再需要在「全屏孤岛」和「满屏重叠」之间二选一。借助原生的窗口平铺、台前调度（Stage Manager）与多桌面空间，你可以在几秒钟内搭出井然有序的工作区。</p>
        <h2>一、用窗口平铺替代手动拖边框</h2>
        <p>将指针悬停在窗口左上角的绿色全屏按钮上，或把窗口直接拖向屏幕左右边缘，系统会自动吸附并留出视觉呼吸边距：</p>
        <ul>
          <li><strong>左右半屏协作</strong>：左侧打开 Safari 查资料，右侧放置备忘录或终端，边读边记。</li>
          <li><strong>按住 Option 键拖移</strong>：预览平铺位置，松手即刻贴合半屏或四分之一屏。</li>
          <li><strong>双击标题栏</strong>：在「系统设置 → 桌面与程序坞」中设为「填充」，一键铺满工作区而不隐藏菜单栏。</li>
        </ul>
        <h2>二、用多个桌面空间隔绝上下文切换</h2>
        <p>按下 <strong>F3</strong> 进入调度中心，点击右上角即可新增桌面空间。建议按任务角色划分空间：桌面 1 负责沟通与阅读，桌面 2 专注写作或编码，桌面 3 放置参考资料与计算工具。</p>
        <blockquote>把同类窗口留在同一个桌面，用三指轻扫或快捷键切换场景，比在二十个重叠窗口里来回翻找省心得多。</blockquote>
        <h3>三、开启「台前调度」自动归组</h3>
        <p>如果你习惯单屏专注，开启台前调度后，未在前端的应用会自动退居左侧缩略条。需要双应用联动时，将左侧缩略图拖入当前画面即可编为一组，下次点击即可整体切回。</p>
      `
    },
    {
      id: "starter__win-to-mac-shortcuts",
      feedId: "sspai",
      feedName: "少数派 SSPai",
      category: "效率",
      title: "从 Windows 迁移到 Mac：一周内掌握最常用的 12 组 ⌘ 快捷键",
      author: "林清风",
      date: NOW_REF - 5 * HOUR_MS,
      link: "https://sspai.com/post/windows-to-mac-shortcuts",
      summary: "告别「关掉窗口却没退出应用」和「按回车变成重命名」的困惑，用最贴近肌肉记忆的方式快速上手 Mac 快捷键。",
      curated: true,
      html: `
        <p>刚从 Windows 切到 Mac 时，最容易让人停顿三秒的往往不是复杂功能，而是几个每天按几十次的基础按键差异。</p>
        <h2>先记住三个底层逻辑</h2>
        <ol>
          <li><strong>⌘ Command 是主力修饰键</strong>：复制 <code>⌘C</code>、粘贴 <code>⌘V</code>、撤销 <code>⌘Z</code>、新建标签页 <code>⌘T</code> 都围绕空格键旁的 ⌘ 展开。</li>
          <li><strong>关闭窗口 ≠ 退出应用</strong>：<code>⌘W</code> 只合上当前文档或标签页，彻底退出应用并释放内存请用 <code>⌘Q</code>。</li>
          <li><strong>访达里看文件按空格，改名才按回车</strong>：选中文件后按空格键立即触发「快速查看」，再按一次即刻收起。</li>
        </ol>
        <h2>高频效率组合速查</h2>
        <ul>
          <li><code>⌘空格</code>：呼出聚焦搜索（Spotlight），既能启动 App、查文件，也能直接算算式和查汇率。</li>
          <li><code>⌘Tab</code> 与 <code>⌘\`</code>：前者在不同 App 间切换，后者在<strong>同一 App 的多个窗口</strong>间循环切换。</li>
          <li><code>⇧⌘3</code> / <code>⇧⌘4</code> / <code>⇧⌘5</code>：全屏截图、框选区域截图、打开录屏与截屏工具栏。</li>
          <li><code>⌥⌘Esc</code>：类似任务管理器的「强制退出应用程序」面板，遇到无响应时一键救援。</li>
        </ul>
        <p>每天刻意替换 2 组鼠标点击，不出五天就会形成自然顺手的 Mac 操作直觉。</p>
      `
    },
    {
      id: "starter__terminal-tips",
      feedId: "ruanyifeng",
      feedName: "阮一峰的网络日志",
      category: "技术",
      title: "macOS 终端高效指北：管道、文本检索与网络诊断命令实战",
      author: "阮一峰",
      date: NOW_REF - 3 * HOUR_MS,
      link: "https://www.ruanyifeng.com/blog/macos-terminal-tips.html",
      summary: "从文件系统浏览、文本过滤管道到剪贴板互通与网络排障，精选日常最实用的 macOS Shell 命令组合。",
      curated: true,
      html: `
        <p>图形界面擅长直观操作，而命令行（Terminal）则擅长批处理与精确诊断。在 macOS 上，很多高频小任务用一行命令就能在一秒内完成。</p>
        <h2>1. 文件检索与管道过滤</h2>
        <p>Unix 哲学的精髓是把短小工具用管道符 <code>|</code> 串联起来。例如检索日志中的关键行并统计出现次数：</p>
        <pre><code>grep -i "error" app.log | sort | uniq -c | head -n 10</code></pre>
        <p>配合 <code>find . -name "*.txt"</code> 或 <code>wc -l</code>，你可以迅速摸清整个目录的文件分布与行数规模。</p>
        <h2>2. 终端与桌面剪贴板无缝衔接</h2>
        <p>macOS 内置的 <code>pbcopy</code> 和 <code>pbpaste</code> 是极好用的胶水命令，免去了用鼠标框选复制的麻烦：</p>
        <pre><code>cat notes.txt | pbcopy
pbpaste | wc -w</code></pre>
        <h2>3. 日常网络排障四件套</h2>
        <ul>
          <li><code>ping -c 4 example.com</code>：检测基础连通性与往返延迟波动。</li>
          <li><code>dig +short example.com A</code> 或 <code>nslookup</code>：核查 DNS 解析记录是否生效。</li>
          <li><code>curl -I https://example.com</code>：快速查看 HTTP 状态码、重定向与响应头。</li>
          <li><code>whois example.com</code>：查询域名注册商与到期归属信息。</li>
        </ul>
        <blockquote>小技巧：在终端里按 <code>⌃R</code> 可以反向检索历史命令，输入几个关键字就能瞬间找回上周敲过的长指令。</blockquote>
      `
    },
    {
      id: "starter__why-rss-matters",
      feedId: "ruanyifeng",
      feedName: "阮一峰的网络日志",
      category: "技术",
      title: "RSS 为什么依然值得使用：用开放标准夺回信息流主导权",
      author: "阮一峰",
      date: NOW_REF - 14 * HOUR_MS,
      link: "https://www.ruanyifeng.com/blog/why-rss-still-matters.html",
      summary: "算法推荐越发喧嚣的今天，基于开放 XML 协议的 RSS 2.0 与 Atom 依然是最安静、可控且不过时的个人阅读基础设施。",
      curated: true,
      html: `
        <p>每当打开信息流 App，我们的注意力都会被推荐算法不断切碎。相比之下，诞生二十余年的 RSS 与 Atom 协议显得朴素得不可思议——没有追踪脚本，没有无限下拉，只有你亲手挑选的作者按时间顺序更新。</p>
        <h2>RSS 2.0 与 Atom 1.0 的结构之美</h2>
        <p>无论是 RSS 的 <code>&lt;channel&gt;&lt;item&gt;</code>，还是 Atom 的 <code>&lt;feed&gt;&lt;entry&gt;</code>，本质上都只是结构清晰的纯文本 XML 文件：</p>
        <pre><code>&lt;item&gt;
  &lt;title&gt;文章标题&lt;/title&gt;
  &lt;link&gt;https://example.com/post&lt;/link&gt;
  &lt;pubDate&gt;Wed, 16 Dec 2026 08:00:00 GMT&lt;/pubDate&gt;
&lt;/item&gt;</code></pre>
        <h2>建立「低噪音」阅读习惯的三条建议</h2>
        <ol>
          <li><strong>控制订阅总数</strong>：保持 5 到 15 个高信噪比源，远胜于订阅上百个从未打开的频道。</li>
          <li><strong>区分浏览与深读</strong>：通勤或碎片时间快速扫标题，遇到长文点击「稍后阅读」留到晚上静心细读。</li>
          <li><strong>读完即沉淀</strong>：看到真正有启发的内容，直接「存为备忘录」并打上标签，让阅读转化为自己的知识卡片。</li>
        </ol>
      `
    },
    {
      id: "starter__tahoe-liquid-glass",
      feedId: "apple-newsroom",
      feedName: "Apple Newsroom",
      category: "苹果",
      title: "macOS Tahoe 设计语言解析：Liquid Glass 液态玻璃与聚焦体验",
      author: "Apple 设计与体验团队",
      date: NOW_REF - 6 * HOUR_MS,
      link: "https://www.apple.com/newsroom/macos-tahoe-design",
      summary: "了解 macOS Tahoe 如何通过半透明层级、自适应图标色调与无障碍视觉调节，让界面退居幕后、让内容成为主角。",
      curated: true,
      html: `
        <p>macOS Tahoe 的界面语言围绕「通透」与「清晰」展开。菜单栏、程序坞以及应用边栏均采用动态毛玻璃质感，会随桌面墙纸与当前光线条件柔和映出底层色彩。</p>
        <h2>自适应外观与图标风格</h2>
        <p>在「系统设置 → 外观」中，除了传统的浅色、深色与自动跟随日落切换外，你还可以自由切换程序坞与小组件的图标风格：</p>
        <ul>
          <li><strong>默认与深色</strong>：夜间使用时图标背景自动沉降为深灰，避免高亮度色块刺眼。</li>
          <li><strong>透明与色调模式</strong>：将整排图标与桌面小组件统一为清透玻璃或主题色系，搭配纯色或风景墙纸极具整体感。</li>
        </ul>
        <h2>兼顾精致与可读性的辅助功能</h2>
        <p>如果你更偏好高对比度阅读体验，前往「系统设置 → 辅助功能」即可一键开启<strong>降低透明度</strong>、<strong>增强对比度</strong>与<strong>减弱动态效果</strong>。系统会立即把半透明边栏转为清晰实底，并关闭多余缩放动画，让文字与按钮边界始终一目了然。</p>
      `
    },
    {
      id: "starter__shortcuts-focus-automation",
      feedId: "apple-newsroom",
      feedName: "Apple Newsroom",
      category: "苹果",
      title: "用「快捷指令」与「专注模式」自动化你的日常工作节奏",
      author: "Apple 效率专题",
      date: NOW_REF - 22 * HOUR_MS,
      link: "https://www.apple.com/newsroom/shortcuts-focus-tips",
      summary: "把每天早上打开文档、静音干扰通知、整理下载文件这些重复动作编排成一键流程，把精力留给真正的思考。",
      curated: true,
      html: `
        <p>很多人以为自动化是程序员的专属，其实借助 macOS 内置的「快捷指令」与「专注模式」，普通用户几分钟就能搭出顺手的日常节奏。</p>
        <h2>场景一：一键进入「深度工作」状态</h2>
        <ol>
          <li>在控制中心启用<strong>专注模式</strong>（如「安静」或「工作」），暂时收起非紧急横幅通知。</li>
          <li>运行自定义快捷指令，自动在备忘录里新建当日工作清单，并同步启动专注背景音。</li>
          <li>结束后切换回默认模式，在通知中心统一查阅被延后收纳的摘要消息。</li>
        </ol>
        <h2>场景二：周期性文件整理</h2>
        <p>配合访达的<strong>智能文件夹</strong>与<strong>标签</strong>，你可以将所有带有「待处理」标签的文稿或过去 7 天下载的 PDF 自动汇聚到边栏视图，无需反复拖动文件目录，即可随时清点进度。</p>
        <blockquote>好的自动化不是替你做决定，而是把每次进入工作状态前的 5 分钟阻力降到零。</blockquote>
      `
    },
    {
      id: "starter__macos-privacy-security",
      feedId: "hn",
      feedName: "Hacker News",
      category: "科技",
      title: "深入理解 macOS 隐私与安全架构：文件保险箱、门禁与沙盒保护",
      author: "Security Weekly",
      date: NOW_REF - 9 * HOUR_MS,
      link: "https://news.ycombinator.com/item?id=macos-security-guide",
      summary: "从全盘加密、应用签名校验到网络安全与零信任浏览习惯，系统盘点保障个人设备数据安全的关键防线。",
      curated: true,
      html: `
        <p>现代桌面系统的安全性并不依赖繁琐的弹窗，而是隐藏在多层默认开启的底层机制里。理解这些开关的作用，能帮你在便捷与安全之间做出明智取舍。</p>
        <h2>核心三道防线</h2>
        <ul>
          <li><strong>文件保险箱（FileVault）</strong>：对整块启动磁盘执行硬件加速加密。即使设备意外遗失，没有登录密码或恢复密钥也无法直接读取磁盘文件。</li>
          <li><strong>门禁（Gatekeeper）</strong>：安装来路不明的软件时自动核验开发者签名与公证记录，大幅降低恶意程序伪装风险。</li>
          <li><strong>应用防火墙</strong>：限制未授权的入站网络连接，尤其适合在咖啡馆或机场公共 Wi-Fi 下办公时保持开启。</li>
        </ul>
        <h2>日常上网与阅读的安全准则</h2>
        <p>订阅外部 RSS 源或访问网页时，始终优先使用 <code>https://</code> 加密连接，避免向内网或未知地址暴露本地凭据。本阅读器内置严格的 HTML 净洗引擎，会自动剥离第三方文章中的脚本、内嵌框架与外链追踪图片，仅保留干净的排版与可信链接。</p>
      `
    },
    {
      id: "starter__v2ex-mac-gems",
      feedId: "v2ex",
      feedName: "V2EX 热门",
      category: "社区",
      title: "V 友热议：有哪些相见恨晚的 Mac 隐藏小技巧？",
      author: "V2EX 社区精选",
      date: NOW_REF - 18 * HOUR_MS,
      link: "https://www.v2ex.com/t/macos-hidden-gems",
      summary: "汇总社区高频点赞的 Mac 隐藏功能：拷贝路径名称、显示隐藏文件、触发角、备忘录双向链接与阅读器模式。",
      curated: true,
      html: `
        <p>很多用了好几年 Mac 的老用户，依然会在社区讨论帖里发现让人眼前一亮的原生小功能。以下整理了回复中提及率最高的 6 个实用技巧：</p>
        <ol>
          <li><strong><code>⌥⌘C</code> 直接拷贝文件路径</strong>：在访达选中任意文件，按下 Option + Command + C 就能复制完整路径，贴进终端或文档极其方便。</li>
          <li><strong><code>⇧⌘.</code> 切换隐藏文件</strong>：查看 <code>.gitignore</code>、<code>.zshrc</code> 等点文件时无需打开终端，在访达窗口里一键显示或重新隐藏。</li>
          <li><strong>Safari <code>⇧⌘R</code> 阅读器视图</strong>：遇到广告密布的长网页，按一次就能抽出纯净排版，还能调字号和背景色调。</li>
          <li><strong>备忘录 <code>#标签</code> 与 <code>⌘K</code> 内部链接</strong>：给碎片笔记加上 <code>#项目</code> 标签即可自动聚合，还能互相链接成轻量级知识库。</li>
          <li><strong>触发角（Hot Corners）</strong>：把屏幕角落设为「显示桌面」或「调度中心」，鼠标轻轻一甩即可腾出视野。</li>
          <li><strong>按住 <code>⌘</code> 拖动菜单栏图标</strong>：不用进设置页面，直接把常用状态图标排到顺手的位置。</li>
        </ol>
        <p>试试在当前阅读器点击右上角的「存为备忘录」，把这份清单收进你的个人笔记吧！</p>
      `
    }
  ];

  // Runtime state (in-memory, non-persisted)
  const inFlightFeeds = new Map();
  const fetchQueue = [];
  let activeFetches = 0;
  const feedErrors = new Map();

  // ---------- Safe Environment Bridges ----------

  function safeEsc(val) {
    if (typeof esc === "function") return esc(val);
    return String(val ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function safeIcon(name, size = 18) {
    const glyph = SAFE_GLYPHS.has(name) ? name : "globe";
    if (typeof icon === "function") return icon(glyph, size);
    return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${glyph}"/></svg>`;
  }

  function safeBtn(action, label, glyph = "", text = "", cls = "tool") {
    if (typeof button === "function") {
      const safeGlyph = glyph ? (SAFE_GLYPHS.has(glyph) ? glyph : "globe") : "";
      return button(action, label, safeGlyph, text, cls);
    }
    return `<button class="${cls}" data-do="${safeEsc(action)}" title="${safeEsc(label)}" aria-label="${safeEsc(label)}">${glyph ? safeIcon(glyph) : ""}${text}</button>`;
  }

  function safeBlank(glyph, title, sub = "") {
    const safeGlyph = SAFE_GLYPHS.has(glyph) ? glyph : "book-open";
    if (typeof blank === "function") return blank(safeGlyph, title, sub);
    return `<div class="blank">${safeIcon(safeGlyph, 46)}<b>${safeEsc(title)}</b><span>${safeEsc(sub)}</span></div>`;
  }

  function safeTraffic() {
    if (typeof traffic === "function") return traffic();
    return `<div class="traffic"></div>`;
  }

  function safeUid() {
    if (typeof uid === "function") return uid();
    return "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function safeSave() {
    if (typeof save === "function") save();
  }

  function safeSignal(...args) {
    if (typeof signal === "function") signal(...args);
  }

  function safeToast(msg) {
    if (typeof toast === "function") toast(msg);
  }

  function safeDraw(w) {
    if (w && typeof draw === "function") draw(w);
  }

  function safeDrawWidgets() {
    if (typeof drawWidgets === "function") drawWidgets();
  }

  function isClassroomOrChallenge() {
    if (typeof training !== "undefined" && training) return true;
    if (typeof challengeActive === "function" && challengeActive()) return true;
    return false;
  }

  function isLiveAllowed() {
    if (isClassroomOrChallenge()) return false;
    if (typeof liveAllowed === "function") return !!liveAllowed();
    return !!(typeof data !== "undefined" && data?.prefs?.liveNetwork);
  }

  function openNewsWins() {
    if (typeof wins === "undefined" || !wins || typeof wins.values !== "function") return [];
    return [...wins.values()].filter(w => w && w.app === "news");
  }

  function ensureNewsWin(w) {
    if (w?.app === "news") return w;
    return openNewsWins()[0] || null;
  }

  function redrawAllNews() {
    for (const w of openNewsWins()) safeDraw(w);
  }

  function hashId(str) {
    let h = 2166136261;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(36);
  }

  // ---------- Anti-SSRF & Strict HTTPS URL Validation ----------

  function isPrivateIpv4(a, b, c, d) {
    if ([a, b, c, d].some(n => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    if (a === 0) return true;
    if (a === 10) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 0 && c === 0) return true;
    if (a === 192 && b === 168) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a >= 224) return true;
    return false;
  }

  function parseIpv6Groups(rawIp) {
    let ip = String(rawIp || "").toLowerCase();
    const zoneIdx = ip.indexOf("%");
    if (zoneIdx >= 0) ip = ip.slice(0, zoneIdx);

    const lastColon = ip.lastIndexOf(":");
    if (lastColon >= 0 && ip.slice(lastColon + 1).includes(".")) {
      const m = IPV4_RE.exec(ip.slice(lastColon + 1));
      if (!m) return null;
      const [a, b, c, d] = m.slice(1).map(Number);
      if ([a, b, c, d].some(n => n > 255)) return null;
      const hi = ((a << 8) | b).toString(16);
      const lo = ((c << 8) | d).toString(16);
      ip = ip.slice(0, lastColon + 1) + hi + ":" + lo;
    }

    const halves = ip.split("::");
    if (halves.length > 2) return null;
    const left = halves[0] ? halves[0].split(":") : [];
    const right = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
    const missing = 8 - (left.length + right.length);
    if (halves.length === 1 && missing !== 0) return null;
    if (halves.length === 2 && missing < 1) return null;
    const parts = [...left, ...Array(Math.max(0, missing)).fill("0"), ...right];
    if (parts.length !== 8) return null;

    const groups = [];
    for (const p of parts) {
      if (!/^[0-9a-f]{1,4}$/.test(p)) return null;
      groups.push(parseInt(p, 16));
    }
    return groups;
  }

  function isPrivateIpv6(rawHost) {
    const inner = rawHost.startsWith("[") && rawHost.endsWith("]")
      ? rawHost.slice(1, -1)
      : rawHost;
    const g = parseIpv6Groups(inner);
    if (!g) return true;
    const zeroPrefix = g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0;
    if (zeroPrefix && g[5] === 0 && g[6] === 0 && (g[7] === 0 || g[7] === 1)) return true;
    if ((g[0] & 0xfe00) === 0xfc00) return true; // ULA fc00::/7
    if ((g[0] & 0xffc0) === 0xfe80) return true; // link-local fe80::/10
    if ((g[0] & 0xffc0) === 0xfec0) return true; // deprecated site-local
    if ((g[0] & 0xff00) === 0xff00) return true; // multicast
    if (zeroPrefix && (g[5] === 0xffff || g[5] === 0)) {
      return isPrivateIpv4((g[6] >> 8) & 0xff, g[6] & 0xff, (g[7] >> 8) & 0xff, g[7] & 0xff);
    }
    return false;
  }

  function isBlockedHost(hostname) {
    const host = String(hostname || "").toLowerCase().replace(/\.+$/, "");
    if (!host) return true;
    if (host === "localhost" || host === "mac-practice.invalid") return true;
    if (
      host.endsWith(".localhost") ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host.endsWith(".home.arpa") ||
      host.endsWith(".localdomain") ||
      host.endsWith(".mac")
    ) {
      return true;
    }
    if (host.startsWith("[") || host.includes(":")) {
      return isPrivateIpv6(host);
    }
    const ipv4 = IPV4_RE.exec(host);
    if (ipv4) {
      return isPrivateIpv4(Number(ipv4[1]), Number(ipv4[2]), Number(ipv4[3]), Number(ipv4[4]));
    }
    if (/^\d+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) return true;
    if (!host.includes(".")) return true;
    return false;
  }

  function validateHttpsUrl(raw, kind = "feed") {
    const text = String(raw || "").replace(/[\u0000-\u001f\u007f]/g, "").trim();
    if (!text) {
      return { ok: false, error: "请输入以 https:// 开头的订阅地址。" };
    }
    if (text.length > 2048 || /[\r\n\t\\]/.test(text) || /\s/.test(text)) {
      return { ok: false, error: "网址格式不正确，请检查是否包含空格或非法字符。" };
    }
    if (/^http:\/\//i.test(text)) {
      return {
        ok: false,
        error: kind === "feed"
          ? "安全限制：RSS / Atom 订阅源仅支持 https:// 加密连接，不支持 http://。"
          : "仅支持 https:// 安全链接。"
      };
    }
    if (!/^https:\/\//i.test(text)) {
      return { ok: false, error: "请输入以 https:// 开头的完整地址（如 https://example.com/feed）。" };
    }
    let parsed;
    try {
      parsed = new URL(text);
    } catch {
      return { ok: false, error: "无法解析该网址，请检查拼写是否正确。" };
    }
    if (parsed.protocol !== "https:") {
      return { ok: false, error: "仅支持 https:// 协议地址。" };
    }
    if (parsed.username || parsed.password) {
      return { ok: false, error: "地址中不能包含用户名或密码。" };
    }
    if (parsed.port === "0") {
      return { ok: false, error: "无效的网络端口。" };
    }
    if (isBlockedHost(parsed.hostname)) {
      return { ok: false, error: "安全限制：不允许访问 localhost、本机回环或内网地址。" };
    }
    return { ok: true, url: parsed.href, hostname: parsed.hostname.toLowerCase() };
  }

  function sanitizeHref(raw) {
    const decoded = decodeEntities(String(raw || "")).replace(/[\u0000-\u001f\u007f]/g, "").trim();
    if (!decoded) return "";
    const res = validateHttpsUrl(decoded, "link");
    return res.ok ? res.url : "";
  }

  function hostnameOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, "");
    } catch {
      return String(url || "");
    }
  }

  // ---------- XML / HTML Entity Decoding ----------

  const NAMED_ENTITIES = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
    mdash: "—", ndash: "–", hellip: "…", copy: "©", reg: "®", trade: "™",
    lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", middot: "·", bull: "•",
    times: "×", divide: "÷", laquo: "«", raquo: "»"
  };

  function decodeEntities(str) {
    return String(str || "").replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]+);/g, (full, body) => {
      if (body[0] === "#") {
        const isHex = body[1] === "x" || body[1] === "X";
        const code = parseInt(isHex ? body.slice(2) : body.slice(1), isHex ? 16 : 10);
        if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
          return "";
        }
        try {
          return String.fromCodePoint(code);
        } catch {
          return "";
        }
      }
      const key = body.toLowerCase();
      return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key) ? NAMED_ENTITIES[key] : full;
    });
  }

  function unwrapCdata(raw) {
    return String(raw || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  }

  function stripAllTags(html) {
    return decodeEntities(
      String(html || "")
        .replace(/<(script|style|iframe|object|svg|math|noscript)\b(?:"[^"]*"|'[^']*'|[^"'<>])*>[\s\S]*?(?:<\/\1\s*>|$)/gi, " ")
        .replace(/<!--[\s\S]*?-->/g, " ")
        .replace(/<[^>]*>/g, " ")
    ).replace(/\s+/g, " ").trim();
  }

  // ---------- Strict Pure-JS HTML Sanitizer (XSS + CSP-Safe) ----------

  const ALLOWED_TAGS = new Set([
    "p", "h2", "h3", "h4", "ul", "ol", "li",
    "blockquote", "pre", "code", "strong", "em", "br", "a"
  ]);

  const TAG_REMAP = {
    h1: "h2",
    h5: "h4",
    h6: "h4",
    b: "strong",
    i: "em"
  };

  const VOID_DANGEROUS_RE = /<(embed|link|meta|base|frame|frameset|applet|source|track|input|param|area)\b(?:"[^"]*"|'[^']*'|[^"'<>])*\/?>/gi;
  const SELF_CLOSING_DANGEROUS_RE = /<(script|style|iframe|object|svg|math|template|noscript|head|title|form|textarea|select|option|button|video|audio|canvas)\b(?:"[^"]*"|'[^']*'|[^"'<>])*\/\s*>/gi;
  const STRIP_WITH_CONTENT_RE = /<(script|style|iframe|object|svg|math|template|noscript|head|title|form|textarea|select|option|button|video|audio|canvas)\b(?:"[^"]*"|'[^']*'|[^"'<>])*>[\s\S]*?(?:<\/\1\s*>|$)/gi;

  function parseTagAttrs(attrStr) {
    const attrs = Object.create(null);
    const re = /([a-zA-Z_][a-zA-Z0-9_:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let m;
    while ((m = re.exec(attrStr)) !== null) {
      const name = m[1].toLowerCase();
      const val = m[2] ?? m[3] ?? m[4] ?? "";
      if (!Object.prototype.hasOwnProperty.call(attrs, name)) {
        attrs[name] = val;
      }
    }
    return attrs;
  }

  function buildImagePlaceholder(rawSrc, rawAlt) {
    const safeSrc = sanitizeHref(rawSrc);
    const altText = decodeEntities(String(rawAlt || "")).replace(/\s+/g, " ").trim().slice(0, 120);
    if (!safeSrc) {
      return altText ? `<p class="news-img-note">[图片：${safeEsc(altText)}]</p>` : "";
    }
    const host = hostnameOf(safeSrc);
    const enc = encodeURIComponent(safeSrc);
    return `<div class="news-img-card">` +
      `<span class="news-img-ic">${safeIcon("image", 15)}</span>` +
      `<span class="news-img-meta"><b>${safeEsc(altText || "外部插图（已按安全策略拦截外链加载）")}</b><small>${safeEsc(host)}</small></span>` +
      `<a class="news-ext-link news-img-open" href="${safeEsc(safeSrc)}" data-do="newsOpenLink:${enc}" data-news-href="${safeEsc(safeSrc)}" target="_blank" rel="noopener noreferrer">在 Safari 查看</a>` +
      `</div>`;
  }

  function sanitizeHtml(rawHtml) {
    let input = String(rawHtml || "");
    if (!input.trim()) return "";
    if (input.length > MAX_RAW_HTML_LEN) {
      input = input.slice(0, MAX_RAW_HTML_LEN);
    }

    // Remove comments and dangerous containers iteratively (defeats nested tag tricks)
    let cleaned = input.replace(/<!--[\s\S]*?-->/g, "");
    for (let pass = 0; pass < 4; pass++) {
      const next = cleaned
        .replace(VOID_DANGEROUS_RE, "")
        .replace(SELF_CLOSING_DANGEROUS_RE, "")
        .replace(STRIP_WITH_CONTENT_RE, "");
      if (next === cleaned) break;
      cleaned = next;
    }

    // Tokenize into text and tags; emit strictly allowlisted semantic tags with zero untrusted attributes
    const tokenRe = /<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:\s+(?:"[^"]*"|'[^']*'|[^"'<>])*)?)\s*(\/?)>/g;
    const stack = [];
    const out = [];
    let lastIdx = 0;
    let hasBlockTag = false;
    let m;

    const pushEscapedText = txt => {
      if (!txt) return;
      const decoded = decodeEntities(txt);
      if (decoded) out.push(safeEsc(decoded));
    };

    const closeTop = () => {
      const top = stack.pop();
      if (top) out.push(`</${top}>`);
    };

    while ((m = tokenRe.exec(cleaned)) !== null) {
      if (m.index > lastIdx) {
        pushEscapedText(cleaned.slice(lastIdx, m.index));
      }
      lastIdx = tokenRe.lastIndex;

      const isClose = m[1] === "/";
      const rawTag = m[2].toLowerCase();
      const attrPart = m[3] || "";
      const selfClose = m[4] === "/";

      // Strip external <img> and convert to CSP-safe link/placeholder card
      if (rawTag === "img") {
        if (!isClose) {
          const attrs = parseTagAttrs(attrPart);
          const card = buildImagePlaceholder(attrs.src || attrs["data-src"] || "", attrs.alt || attrs.title || "");
          if (card) {
            if (stack[stack.length - 1] === "p") closeTop();
            out.push(card);
            hasBlockTag = true;
          }
        }
        continue;
      }

      // Preserve line separation for stripped block wrappers like div/section/figure/tr
      if (rawTag === "hr") {
        if (!isClose) out.push("<br>");
        continue;
      }

      const tag = TAG_REMAP[rawTag] || rawTag;
      if (!ALLOWED_TAGS.has(tag)) {
        if (isClose && (rawTag === "div" || rawTag === "figure" || rawTag === "figcaption" || rawTag === "tr")) {
          out.push("<br>");
        }
        continue;
      }

      if (tag === "br") {
        if (!isClose) out.push("<br>");
        continue;
      }

      if (isClose) {
        const pos = stack.lastIndexOf(tag);
        if (pos >= 0) {
          while (stack.length > pos) closeTop();
        }
        continue;
      }

      // Opening allowed tag
      if (tag === "p" || tag === "h2" || tag === "h3" || tag === "h4" || tag === "ul" || tag === "ol" || tag === "blockquote" || tag === "pre") {
        hasBlockTag = true;
        // Auto-close unclosed <p> before another block element
        if (stack[stack.length - 1] === "p") closeTop();
      }
      if (tag === "li" && stack[stack.length - 1] === "li") {
        closeTop();
      }

      if (tag === "a") {
        // Prevent nested <a>
        if (stack.includes("a")) continue;
        const attrs = parseTagAttrs(attrPart);
        const safeHref = sanitizeHref(attrs.href || "");
        if (!safeHref) continue;
        if (!selfClose) {
          const enc = encodeURIComponent(safeHref);
          out.push(`<a class="news-ext-link" href="${safeEsc(safeHref)}" data-do="newsOpenLink:${enc}" data-news-href="${safeEsc(safeHref)}" target="_blank" rel="noopener noreferrer">`);
          stack.push("a");
        }
        continue;
      }

      if (!selfClose) {
        out.push(`<${tag}>`);
        stack.push(tag);
      }
    }

    if (lastIdx < cleaned.length) {
      pushEscapedText(cleaned.slice(lastIdx));
    }

    while (stack.length) closeTop();

    let result = out.join("").trim();
    if (!result) return "";

    // If result has no block containers (e.g. plain-text RSS summary), wrap paragraphs neatly
    if (!hasBlockTag) {
      const paras = result
        .split(/(?:<br>\s*){2,}|\n{2,}/)
        .map(p => p.replace(/^(?:<br>|\s)+|(?:<br>|\s)+$/g, "").trim())
        .filter(Boolean);
      if (paras.length) {
        result = paras.map(p => `<p>${p}</p>`).join("");
      }
    }

    if (result.length > MAX_STORED_HTML_LEN) {
      // Truncate cleanly by paragraph/tag boundary if oversized
      const plain = stripAllTags(result).slice(0, 4000);
      result = `<p>${safeEsc(plain)}…</p>`;
    }
    return result;
  }

  // ---------- Pure-JS RSS 2.0 + Atom 1.0 XML Parser (DOMParser + Regex Fallback) ----------

  function parseDateMs(raw) {
    const s = String(raw || "").trim();
    if (!s) return 0;
    const ms = Date.parse(s);
    if (Number.isFinite(ms) && ms > 0) return ms;
    // Handle RFC-ish / Chinese YYYY-MM-DD HH:mm:ss
    const m = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
    if (m) {
      const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
      if (!Number.isNaN(dt.getTime())) return dt.getTime();
    }
    return 0;
  }

  function normalizeItemLink(rawLink, feedUrl) {
    const trimmed = decodeEntities(unwrapCdata(String(rawLink || ""))).trim();
    if (!trimmed) return "";
    const direct = validateHttpsUrl(trimmed, "link");
    if (direct.ok) return direct.url;
    // Upgrade same-host http:// feed item link to https:// (common in Chinese RSS feeds like ruanyifeng.com)
    if (/^http:\/\//i.test(trimmed) && feedUrl) {
      try {
        const u = new URL(trimmed);
        const f = new URL(feedUrl);
        if (u.hostname.toLowerCase() === f.hostname.toLowerCase()) {
          u.protocol = "https:";
          const upgraded = validateHttpsUrl(u.href, "link");
          if (upgraded.ok) return upgraded.url;
        }
      } catch {}
    }
    return "";
  }

  function normalizeParsedItem(raw, feed, idx) {
    const title = stripAllTags(decodeEntities(unwrapCdata(raw.title || ""))).slice(0, 220) || "无标题文章";
    const link = normalizeItemLink(raw.link || "", feed?.url || "");
    const guid = stripAllTags(decodeEntities(unwrapCdata(raw.guid || ""))).trim();
    const author = stripAllTags(decodeEntities(unwrapCdata(raw.author || ""))).slice(0, 80);
    const dateMs = parseDateMs(raw.date) || (Date.now() - idx * 60000);

    // Choose richest content body; handle HTML-entity-encoded content inside RSS/Atom
    const bodyCandidates = [raw.content, raw.summary].filter(s => typeof s === "string" && s.trim());
    let rawBody = "";
    for (const c of bodyCandidates) {
      const unwrapped = unwrapCdata(c).trim();
      if (unwrapped.length > rawBody.length) rawBody = unwrapped;
    }

    // If XML escaped HTML tags (e.g. &lt;p&gt;hello&lt;/p&gt;), decode once before sanitizing
    if (rawBody && !/<[a-z][\s\S]*?>/i.test(rawBody) && /&lt;\/?[a-z]/i.test(rawBody)) {
      rawBody = decodeEntities(rawBody);
    }

    const html = sanitizeHtml(rawBody) || `<p>${safeEsc(title)}</p>`;
    const plainSummary = stripAllTags(html).slice(0, 180) || title;
    const feedId = feed?.id || "feed";
    const stableKey = guid || link || `${title}_${dateMs}`;
    const id = `${feedId}__${hashId(stableKey)}`;

    return {
      id,
      feedId,
      feedName: feed?.name || raw.feedTitle || "订阅源",
      category: feed?.category || raw.category || "订阅",
      title,
      author,
      date: dateMs,
      link,
      summary: plainSummary,
      html,
      live: true
    };
  }

  function directChildren(el) {
    return el && el.childNodes ? [...el.childNodes].filter(n => n.nodeType === 1) : [];
  }

  function localTagName(el) {
    return String(el?.localName || el?.tagName || "").replace(/^.*:/, "").toLowerCase();
  }

  function fullTagName(el) {
    return String(el?.tagName || el?.nodeName || "").toLowerCase();
  }

  function childText(parent, names) {
    for (const want of names) {
      for (const ch of directChildren(parent)) {
        const local = localTagName(ch);
        const full = fullTagName(ch);
        if (full === want || local === want) {
          const text = (ch.textContent || "").trim();
          if (text) return text;
        }
      }
    }
    return "";
  }

  function serializeXhtmlNode(el) {
    if (!el) return "";
    if (typeof XMLSerializer === "function") {
      try {
        const ser = new XMLSerializer();
        return [...el.childNodes].map(n => ser.serializeToString(n)).join("");
      } catch {}
    }
    return el.textContent || "";
  }

  function parseXmlWithDom(xmlText, feed) {
    if (typeof DOMParser !== "function") return null;
    let doc;
    try {
      doc = new DOMParser().parseFromString(xmlText, "application/xml");
    } catch {
      return null;
    }
    if (!doc || !doc.documentElement) return null;
    if (doc.getElementsByTagName("parsererror").length > 0) return null;

    const rootTag = localTagName(doc.documentElement);
    const items = [];
    let feedTitle = "";

    if (rootTag === "feed") {
      // Atom 1.0
      feedTitle = childText(doc.documentElement, ["title"]);
      const entries = directChildren(doc.documentElement).filter(el => localTagName(el) === "entry");
      entries.slice(0, MAX_ITEMS_PER_FEED).forEach((entry, idx) => {
        const title = childText(entry, ["title"]);
        const guid = childText(entry, ["id"]);
        const date = childText(entry, ["published", "updated"]);
        let author = "";
        const authorEl = directChildren(entry).find(el => localTagName(el) === "author");
        if (authorEl) author = childText(authorEl, ["name"]) || (authorEl.textContent || "").trim();

        // Pick best <link> (prefer rel="alternate" or no rel, skip self/replies)
        let link = "";
        const linkEls = directChildren(entry).filter(el => localTagName(el) === "link");
        const altLink = linkEls.find(el => {
          const rel = (el.getAttribute("rel") || "alternate").toLowerCase();
          return rel === "alternate" && el.getAttribute("href");
        });
        const anyLink = altLink || linkEls.find(el => {
          const rel = (el.getAttribute("rel") || "").toLowerCase();
          return rel !== "self" && rel !== "replies" && el.getAttribute("href");
        });
        if (anyLink) link = anyLink.getAttribute("href") || "";

        let content = "";
        let summary = "";
        for (const ch of directChildren(entry)) {
          const ln = localTagName(ch);
          if (ln === "content") {
            const tp = (ch.getAttribute("type") || "").toLowerCase();
            content = tp === "xhtml" ? serializeXhtmlNode(ch) : (ch.textContent || "");
          } else if (ln === "summary") {
            const tp = (ch.getAttribute("type") || "").toLowerCase();
            summary = tp === "xhtml" ? serializeXhtmlNode(ch) : (ch.textContent || "");
          }
        }
        items.push(normalizeParsedItem({ title, link, guid, author, date, content, summary, feedTitle }, feed, idx));
      });
      return { format: "atom", feedTitle, items };
    }

    // RSS 2.0 or RDF/RSS 1.0
    const channel = directChildren(doc.documentElement).find(el => localTagName(el) === "channel") || doc.documentElement;
    feedTitle = childText(channel, ["title"]);
    let itemEls = directChildren(channel).filter(el => localTagName(el) === "item");
    if (!itemEls.length) {
      itemEls = [...doc.getElementsByTagName("item")];
    }
    itemEls.slice(0, MAX_ITEMS_PER_FEED).forEach((item, idx) => {
      const title = childText(item, ["title"]);
      const guid = childText(item, ["guid"]);
      let link = childText(item, ["link"]);
      if (!link) {
        const guidEl = directChildren(item).find(el => localTagName(el) === "guid");
        if (guidEl && guidEl.getAttribute("isPermaLink") !== "false" && /^https?:\/\//i.test(guid)) {
          link = guid;
        }
      }
      const date = childText(item, ["pubdate", "dc:date", "date", "published", "updated"]);
      const author = childText(item, ["dc:creator", "creator", "author"]);
      const content = childText(item, ["content:encoded", "encoded", "content"]);
      const summary = childText(item, ["description", "summary"]);
      items.push(normalizeParsedItem({ title, link, guid, author, date, content, summary, feedTitle }, feed, idx));
    });

    return { format: "rss", feedTitle, items };
  }

  function regexExtractTag(block, tagNames) {
    for (const name of tagNames) {
      const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}\\s*>`, "i");
      const m = re.exec(block);
      if (m && m[1].trim()) return m[1].trim();
    }
    return "";
  }

  function regexExtractAtomLink(block) {
    const links = [];
    const re = /<link\b([^>]*?)\/?>/gi;
    let m;
    while ((m = re.exec(block)) !== null) {
      const attrs = parseTagAttrs(m[1] || "");
      if (attrs.href) {
        links.push({ rel: (attrs.rel || "alternate").toLowerCase(), href: attrs.href });
      }
    }
    const alt = links.find(l => l.rel === "alternate");
    if (alt) return alt.href;
    const fallback = links.find(l => l.rel !== "self" && l.rel !== "replies");
    return fallback ? fallback.href : "";
  }

  function parseXmlWithRegex(xmlText, feed) {
    const isAtom = /<feed(?:\s|>)/i.test(xmlText) && /<entry(?:\s|>)/i.test(xmlText);
    const items = [];
    let feedTitle = "";

    if (isAtom) {
      const headerPart = xmlText.split(/<entry(?:\s|>)/i)[0] || "";
      feedTitle = stripAllTags(decodeEntities(unwrapCdata(regexExtractTag(headerPart, ["title"]))));
      const entryRe = /<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry\s*>/gi;
      let m;
      let idx = 0;
      while ((m = entryRe.exec(xmlText)) !== null && idx < MAX_ITEMS_PER_FEED) {
        const block = m[1];
        const title = regexExtractTag(block, ["title"]);
        const guid = regexExtractTag(block, ["id"]);
        const link = regexExtractAtomLink(block);
        const date = regexExtractTag(block, ["published", "updated"]);
        const authorBlock = regexExtractTag(block, ["author"]);
        const author = regexExtractTag(authorBlock, ["name"]) || authorBlock;
        const content = regexExtractTag(block, ["content"]);
        const summary = regexExtractTag(block, ["summary"]);
        items.push(normalizeParsedItem({ title, link, guid, author, date, content, summary, feedTitle }, feed, idx++));
      }
      return { format: "atom", feedTitle, items };
    }

    const headerPart = xmlText.split(/<item(?:\s|>)/i)[0] || "";
    feedTitle = stripAllTags(decodeEntities(unwrapCdata(regexExtractTag(headerPart, ["title"]))));
    const itemRe = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item\s*>/gi;
    let m;
    let idx = 0;
    while ((m = itemRe.exec(xmlText)) !== null && idx < MAX_ITEMS_PER_FEED) {
      const block = m[1];
      const title = regexExtractTag(block, ["title"]);
      const guid = regexExtractTag(block, ["guid"]);
      let link = regexExtractTag(block, ["link"]);
      if (!link && /^https?:\/\//i.test(stripAllTags(guid))) link = guid;
      const date = regexExtractTag(block, ["pubDate", "dc:date", "published", "updated"]);
      const author = regexExtractTag(block, ["dc:creator", "author"]);
      const content = regexExtractTag(block, ["content:encoded", "content"]);
      const summary = regexExtractTag(block, ["description", "summary"]);
      items.push(normalizeParsedItem({ title, link, guid, author, date, content, summary, feedTitle }, feed, idx++));
    }
    return { format: "rss", feedTitle, items };
  }

  function parseFeedXml(rawXml, feed) {
    const cleaned = String(rawXml || "").replace(/^\uFEFF/, "").trim();
    if (!cleaned || !cleaned.includes("<")) {
      return { format: "unknown", feedTitle: feed?.name || "", items: [] };
    }
    let parsed = parseXmlWithDom(cleaned, feed);
    if (!parsed || !parsed.items.length) {
      const fallback = parseXmlWithRegex(cleaned, feed);
      if (fallback.items.length || !parsed) {
        parsed = fallback;
      }
    }
    // Deduplicate & sort newest first
    const seen = new Set();
    const deduped = [];
    for (const item of parsed.items) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      deduped.push(item);
    }
    deduped.sort((a, b) => (b.date || 0) - (a.date || 0));
    return { ...parsed, items: deduped.slice(0, MAX_ITEMS_PER_FEED) };
  }

  // ---------- Data Persistence & Article Store Helpers ----------

  function ensureFeeds() {
    if (typeof data !== "object" || !data) {
      return DEFAULT_FEEDS.map(f => ({ ...f }));
    }
    if (!Array.isArray(data.rssFeeds) || !data.rssFeeds.length) {
      data.rssFeeds = DEFAULT_FEEDS.map(f => ({ ...f }));
    }
    return data.rssFeeds;
  }

  function ensureRssCache() {
    if (typeof data !== "object" || !data) return {};
    data.liveCache ??= {};
    data.liveCache.rss ??= {};
    return data.liveCache.rss;
  }

  function ensureReadList() {
    if (typeof data !== "object" || !data) return [];
    if (!Array.isArray(data.rssRead)) data.rssRead = [];
    return data.rssRead;
  }

  function ensureStarredList() {
    if (typeof data !== "object" || !data) return [];
    if (!Array.isArray(data.rssStarred)) data.rssStarred = [];
    return data.rssStarred;
  }

  function ensureLaterList() {
    if (typeof data !== "object" || !data) return [];
    if (!Array.isArray(data.rssLater)) data.rssLater = [];
    return data.rssLater;
  }

  function ensureSavedMap() {
    if (typeof data !== "object" || !data) return {};
    if (!data.rssSaved || typeof data.rssSaved !== "object") data.rssSaved = {};
    return data.rssSaved;
  }

  function getFontSize() {
    const raw = Number(data?.rssFontSize);
    if (Number.isFinite(raw)) {
      return Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, Math.round(raw)));
    }
    return DEFAULT_FONT_SIZE;
  }

  function setFontSize(next) {
    const clamped = Math.max(MIN_FONT_SIZE, Math.min(MAX_FONT_SIZE, Math.round(next)));
    if (typeof data === "object" && data) data.rssFontSize = clamped;
    return clamped;
  }

  function isFeedFresh(feed) {
    if (!feed) return false;
    const entry = ensureRssCache()[feed.id];
    return !!(entry && entry.live && entry.url === feed.url && Array.isArray(entry.items) && (Date.now() - (entry.fetchedAt || 0)) < RSS_TTL_MS);
  }

  function starterArticlesForFeed(feedId) {
    return STARTER_ARTICLES.filter(a => a.feedId === feedId);
  }

  function articlesForFeed(feed) {
    const cache = ensureRssCache();
    const cached = cache[feed.id];
    const hasLiveItems = isLiveAllowed() && cached && cached.live && cached.url === feed.url && Array.isArray(cached.items) && cached.items.length > 0;
    if (hasLiveItems) {
      return cached.items.map(item => ({
        ...item,
        feedId: feed.id,
        feedName: feed.name,
        category: feed.category || item.category || "订阅",
        feedColor: feed.color || "#0a84ff"
      }));
    }
    return starterArticlesForFeed(feed.id).map(a => ({
      ...a,
      feedName: feed.name,
      category: feed.category || a.category,
      feedColor: feed.color || "#0a84ff"
    }));
  }

  function allAvailableArticles() {
    const feeds = ensureFeeds();
    const map = new Map();
    for (const feed of feeds) {
      for (const art of articlesForFeed(feed)) {
        if (!map.has(art.id)) map.set(art.id, art);
      }
    }
    // Include saved snapshots for starred / later items so bookmarks survive cache eviction
    const saved = ensureSavedMap();
    const keepIds = new Set([...ensureStarredList(), ...ensureLaterList()]);
    for (const id of keepIds) {
      if (!map.has(id) && saved[id]) {
        map.set(id, saved[id]);
      }
    }
    return [...map.values()].sort((a, b) => (b.date || 0) - (a.date || 0));
  }

  function findArticleById(id) {
    if (!id) return null;
    const all = allAvailableArticles();
    return all.find(a => a.id === id) || ensureSavedMap()[id] || null;
  }

  function snapshotArticleForSave(article) {
    if (!article) return;
    const saved = ensureSavedMap();
    saved[article.id] = {
      id: article.id,
      feedId: article.feedId,
      feedName: article.feedName,
      category: article.category,
      feedColor: article.feedColor || "#0a84ff",
      title: article.title,
      author: article.author || "",
      date: article.date || Date.now(),
      link: article.link || "",
      summary: article.summary || "",
      html: article.html || "",
      live: !!article.live,
      curated: !!article.curated
    };
  }

  function pruneSavedSnapshots() {
    const saved = ensureSavedMap();
    const keep = new Set([...ensureStarredList(), ...ensureLaterList()]);
    for (const id of Object.keys(saved)) {
      if (!keep.has(id)) delete saved[id];
    }
  }

  function markArticleRead(id) {
    if (!id) return false;
    const read = ensureReadList();
    if (read.includes(id)) return false;
    read.push(id);
    if (read.length > MAX_READ_HISTORY) {
      read.splice(0, read.length - MAX_READ_HISTORY);
    }
    return true;
  }

  // ---------- Live Fetch Queue (Respects Host maxConcurrent = 6) ----------

  function extractFetchBody(res) {
    if (!res || res.ok === false) return { ok: false, error: String(res?.error || "获取订阅源失败。") };
    const box = res.data && typeof res.data === "object" ? res.data : res;
    if (typeof box.status === "number" && (box.status < 200 || box.status >= 400)) {
      return { ok: false, error: `订阅源返回 HTTP ${box.status}` };
    }
    const body = typeof box.body === "string"
      ? box.body
      : (typeof res.body === "string"
        ? res.body
        : (typeof res.raw === "string" ? res.raw : (typeof res.data === "string" ? res.data : "")));
    if (!body) return { ok: false, error: "订阅源返回空内容。" };
    return { ok: true, body, truncated: !!box.truncated };
  }

  function runQueued(taskFn) {
    return new Promise((resolve, reject) => {
      fetchQueue.push({ taskFn, resolve, reject });
      drainQueue();
    });
  }

  function drainQueue() {
    while (activeFetches < MAX_CONCURRENT_FETCH && fetchQueue.length > 0) {
      const next = fetchQueue.shift();
      activeFetches++;
      Promise.resolve()
        .then(() => next.taskFn())
        .then(next.resolve, next.reject)
        .finally(() => {
          activeFetches--;
          drainQueue();
        });
    }
  }

  async function fetchFeed(feed, force = false) {
    if (!feed || !feed.url) return { ok: false, error: "无效的订阅源。" };
    if (!isLiveAllowed() || typeof liveRequest !== "function") {
      return { ok: false, offline: true, error: "离线模式下使用内置精选内容。" };
    }
    if (!force && isFeedFresh(feed)) {
      return { ok: true, cached: true, items: ensureRssCache()[feed.id].items };
    }
    const valid = validateHttpsUrl(feed.url, "feed");
    if (!valid.ok) {
      feedErrors.set(feed.id, valid.error);
      return { ok: false, error: valid.error };
    }
    if (inFlightFeeds.has(feed.id)) return inFlightFeeds.get(feed.id);

    feedErrors.delete(feed.id);
    const promise = runQueued(async () => {
      try {
        const res = await liveRequest("fetch", "GET|" + valid.url, 15000);
        const extracted = extractFetchBody(res);
        if (!extracted.ok) {
          feedErrors.set(feed.id, extracted.error);
          redrawAllNews();
          return { ok: false, error: extracted.error };
        }
        const parsed = parseFeedXml(extracted.body, feed);
        if (!parsed.items.length) {
          const msg = "未解析到有效的 RSS / Atom 文章条目。";
          feedErrors.set(feed.id, msg);
          redrawAllNews();
          return { ok: false, error: msg };
        }
        const cache = ensureRssCache();
        cache[feed.id] = {
          fetchedAt: Date.now(),
          url: feed.url,
          title: parsed.feedTitle || feed.name,
          format: parsed.format,
          truncated: extracted.truncated,
          live: true,
          items: parsed.items
        };
        feedErrors.delete(feed.id);
        safeSave();
        redrawAllNews();
        return { ok: true, items: parsed.items, format: parsed.format };
      } catch {
        const msg = "拉取订阅源时发生网络错误。";
        feedErrors.set(feed.id, msg);
        redrawAllNews();
        return { ok: false, error: msg };
      }
    }).finally(() => {
      inFlightFeeds.delete(feed.id);
      redrawAllNews();
    });

    inFlightFeeds.set(feed.id, promise);
    redrawAllNews();
    return promise;
  }

  // ---------- Filtering & Formatting Helpers ----------

  function initState(w) {
    const s = w.state || (w.state = {});
    if (!s.scope) s.scope = "all"; // "all" | "later" | "starred" | "feed"
    if (typeof s.newsQuery !== "string") s.newsQuery = "";
    if (!s.unreadMode) s.unreadMode = "all"; // "all" | "unread"
    if (typeof s.subName !== "string") s.subName = "";
    if (typeof s.subUrl !== "string") s.subUrl = "";
    if (typeof s.subCat !== "string") s.subCat = "";
    if (typeof s.subErr !== "string") s.subErr = "";
    return s;
  }

  function getScopedArticles(s) {
    const feeds = ensureFeeds();
    const readSet = new Set(ensureReadList());
    const starSet = new Set(ensureStarredList());
    const laterSet = new Set(ensureLaterList());

    let list;
    if (s.scope === "feed") {
      const feed = feeds.find(f => f.id === s.feedId) || feeds[0];
      list = feed ? articlesForFeed(feed) : [];
    } else {
      list = allAvailableArticles();
      if (s.scope === "starred") {
        list = list.filter(a => starSet.has(a.id));
      } else if (s.scope === "later") {
        list = list.filter(a => laterSet.has(a.id));
      }
    }

    if (s.unreadMode === "unread") {
      list = list.filter(a => !readSet.has(a.id));
    }

    const q = String(s.newsQuery || "").trim().toLowerCase();
    if (q) {
      list = list.filter(a => {
        const hay = `${a.title} ${a.feedName} ${a.category} ${a.author || ""} ${a.summary || ""}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return list;
  }

  function formatRelTime(ts) {
    const n = Number(ts);
    if (!Number.isFinite(n) || n <= 0) return "刚刚";
    const diff = Date.now() - n;
    if (diff < 60 * 1000) return "刚刚";
    if (diff < 3600 * 1000) return `${Math.max(1, Math.floor(diff / 60000))} 分钟前`;
    if (diff < 24 * 3600 * 1000) return `${Math.floor(diff / 3600000)} 小时前`;
    if (diff < 48 * 3600 * 1000) return "昨天";
    const d = new Date(n);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  }

  function formatFullTime(ts) {
    const n = Number(ts);
    if (!Number.isFinite(n) || n <= 0) return "";
    const d = new Date(n);
    const pad = v => String(v).padStart(2, "0");
    return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function estimateReadMins(article) {
    const text = stripAllTags(article?.html || article?.summary || "");
    const len = text.length;
    return Math.max(1, Math.round(len / 340));
  }

  function articleToPlainText(article) {
    const raw = String(article?.html || "")
      .replace(/<\/(p|h2|h3|h4|li|blockquote|pre|div)>/gi, "\n\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<li\b[^>]*>/gi, "• ");
    return decodeEntities(raw.replace(/<[^>]*>/g, ""))
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function currentScopeTitle(s, feeds) {
    if (s.scope === "later") return "稍后阅读";
    if (s.scope === "starred") return "已收藏";
    if (s.scope === "feed") {
      return feeds.find(f => f.id === s.feedId)?.name || "订阅源";
    }
    return "今日全部";
  }

  // ---------- Rendering: Article Cards, Subscribe Form, Full View ----------

  function renderArticleCards(articles, selectedId, readSet, starSet, laterSet, s) {
    if (!articles.length) {
      if (String(s.newsQuery || "").trim()) {
        return `<div class="news-list-empty">${safeBlank("search", "没有匹配的文章", "试试更换关键词，或点击右侧清除搜索。")}</div>`;
      }
      if (s.scope === "later") {
        return `<div class="news-list-empty">${safeBlank("glasses", "稍后阅读清单为空", "在阅读文章时点击顶部「稍后阅读」即可收藏待读。")}</div>`;
      }
      if (s.scope === "starred") {
        return `<div class="news-list-empty">${safeBlank("star", "还没有收藏文章", "点击星标按钮，将喜欢的深度好文永久留存。")}</div>`;
      }
      if (s.unreadMode === "unread") {
        return `<div class="news-list-empty">${safeBlank("check", "全部文章均已阅读", "切换回「全部」可回顾历史文章，或刷新获取更新。")}</div>`;
      }
      if (s.scope === "feed") {
        const err = feedErrors.get(s.feedId);
        const loading = inFlightFeeds.has(s.feedId);
        if (loading) {
          return `<div class="news-list-empty">${safeBlank("rotate-cw", "正在拉取订阅源…", "通过安全 HTTPS 代理获取最新 RSS / Atom 内容。")}</div>`;
        }
        return `<div class="news-list-empty">${safeBlank(
          isLiveAllowed() ? "info" : "wifi-off",
          err ? "暂时无法拉取该订阅源" : "暂无可显示的文章",
          err || (isLiveAllowed() ? "点击右上角刷新重试，或检查 RSS 地址是否可访问。" : "当前为离线模式；开启「实时联网仿真」后即可拉取自定义 RSS。")
        )}</div>`;
      }
      return `<div class="news-list-empty">${safeBlank("book-open", "暂无资讯", "点击顶部刷新按钮获取最新内容。")}</div>`;
    }

    return articles.map(art => {
      const isCur = art.id === selectedId;
      const isRead = readSet.has(art.id);
      const isStar = starSet.has(art.id);
      const isLater = laterSet.has(art.id);
      const dotColor = art.feedColor || "#0a84ff";
      return `<button type="button" class="news-card ${isCur ? "current" : ""} ${isRead ? "read" : "unread-card"}" data-do="newsSelect:${safeEsc(art.id)}" aria-current="${isCur ? "true" : "false"}">
        <div class="news-card-meta">
          <span class="news-card-src">
            ${isRead ? "" : '<i class="news-unread-dot" aria-label="未读"></i>'}
            <i class="news-src-bar" style="background:${safeEsc(dotColor)}"></i>
            <b>${safeEsc(art.feedName)}</b>
          </span>
          <span class="news-card-flags">
            ${isLater ? `<i class="news-flag-ic later" title="稍后阅读">${safeIcon("glasses", 12)}</i>` : ""}
            ${isStar ? `<i class="news-flag-ic star" title="已收藏">${safeIcon("star", 12)}</i>` : ""}
            <time>${safeEsc(formatRelTime(art.date))}</time>
          </span>
        </div>
        <strong class="news-card-title">${safeEsc(art.title)}</strong>
        <p class="news-card-sum">${safeEsc(art.summary)}</p>
        <div class="news-card-foot">
          <span class="news-cat-tag">${safeEsc(art.category || "资讯")}</span>
          <span class="news-origin-tag ${art.live ? "live" : ""}">${art.live ? "实时" : "精选"}</span>
        </div>
      </button>`;
    }).join("");
  }

  function renderSubscribeForm(s) {
    if (!s.subOpen) return "";
    return `<div class="news-sub-form" role="region" aria-label="订阅 RSS / Atom">
      <div class="news-sub-hd">
        <b>订阅 RSS / Atom</b>
        <button type="button" class="news-sub-x" data-do="newsToggleSubForm" aria-label="关闭订阅表单">${safeIcon("x", 13)}</button>
      </div>
      <label class="news-sub-field">
        <span>订阅名称</span>
        <input type="text" data-input="newsSubName" maxlength="40" placeholder="例如：极客公园 / 博客名" value="${safeEsc(s.subName)}" autocomplete="off" spellcheck="false">
      </label>
      <label class="news-sub-field">
        <span>RSS / Atom 网址（仅 HTTPS）</span>
        <input type="url" data-input="newsSubUrl" maxlength="512" placeholder="https://example.com/feed.xml" value="${safeEsc(s.subUrl)}" autocomplete="off" spellcheck="false">
      </label>
      <label class="news-sub-field">
        <span>分类标签（可选）</span>
        <input type="text" data-input="newsSubCat" maxlength="12" placeholder="效率 / 技术 / 科技" value="${safeEsc(s.subCat)}" autocomplete="off" spellcheck="false">
      </label>
      <p class="news-sub-err" ${s.subErr ? "" : "hidden"}>${safeEsc(s.subErr)}</p>
      <div class="news-sub-actions">
        <button type="button" class="soft news-sub-btn" data-do="newsToggleSubForm">取消</button>
        <button type="button" class="primary news-sub-btn" data-do="newsSubscribe">${safeIcon("plus", 13)}添加并拉取</button>
      </div>
    </div>`;
  }

  function renderReaderPane(article, readSet, starSet, laterSet, fontSize, hasNext) {
    if (!article) {
      return `<div class="news-reader-empty">
        ${safeBlank("book-open", "选择一篇文章开始阅读", "支持 RSS 2.0 / Atom 1.0 实时订阅、离线精选阅读与一键存为备忘录。")}
      </div>`;
    }
    const isRead = readSet.has(article.id);
    const isStar = starSet.has(article.id);
    const isLater = laterSet.has(article.id);
    const hasLink = !!sanitizeHref(article.link);
    const mins = estimateReadMins(article);

    const toolbar = `<header class="titlebar news-reader-bar">
      <div class="news-reader-traffic">${safeTraffic()}</div>
      ${safeBtn("newsBackList", "返回文章列表", "chevron-left", "列表", "tool news-back-btn")}
      <div class="chrome-group news-rd-group">
        ${safeBtn("newsToggleRead", isRead ? "标为未读" : "标为已读", isRead ? "mail" : "mail-open", "", "tool")}
        ${safeBtn("newsStar", isStar ? "取消收藏" : "收藏", "star", "", "tool" + (isStar ? " is-starred" : ""))}
        ${safeBtn("newsLater", isLater ? "移出稍后阅读" : "稍后阅读", "glasses", "", "tool" + (isLater ? " is-later" : ""))}
      </div>
      <div class="chrome-group news-font-group" role="group" aria-label="字号调节">
        <button type="button" class="tool news-aa-btn" data-do="newsFont:down" title="减小字号（当前 ${fontSize}px）" aria-label="减小字号" ${fontSize <= MIN_FONT_SIZE ? "disabled" : ""}>A−</button>
        <button type="button" class="tool news-aa-btn" data-do="newsFont:up" title="增大字号（当前 ${fontSize}px）" aria-label="增大字号" ${fontSize >= MAX_FONT_SIZE ? "disabled" : ""}>A+</button>
      </div>
      <span class="grow"></span>
      <div class="chrome-group news-rd-cta">
        <button type="button" class="tool news-action-pill" data-do="newsSaveNote" title="存为备忘录" aria-label="存为备忘录">
          ${safeIcon("notebook-pen", 15)}<span class="news-btn-label">存为备忘录</span>
        </button>
        <button type="button" class="tool news-action-pill" data-do="newsOpenWeb" title="在 Safari 打开原文" aria-label="在 Safari 打开原文" ${hasLink ? "" : "disabled"}>
          ${safeIcon("compass", 15)}<span class="news-btn-label">Safari 原文</span>
        </button>
      </div>
    </header>`;

    const bodyHtml = article.html || `<p>${safeEsc(article.summary || article.title)}</p>`;

    return `${toolbar}
      <div class="news-reader-scroll scroll">
        <article class="news-article">
          <header class="news-article-hd">
            <div class="news-article-kicker">
              <span class="news-src-chip" style="--src-color:${safeEsc(article.feedColor || "#0a84ff")}">
                <i></i>${safeEsc(article.feedName)}
              </span>
              <span class="news-cat-chip">${safeEsc(article.category || "资讯")}</span>
              <span class="news-live-chip ${article.live ? "live" : ""}">${article.live ? "实时 RSS" : "精选离线读物"}</span>
            </div>
            <h1 class="news-article-title">${safeEsc(article.title)}</h1>
            <div class="news-article-byline">
              ${article.author ? `<span>${safeEsc(article.author)}</span><span class="news-sep">·</span>` : ""}
              <time>${safeEsc(formatFullTime(article.date))}</time>
              <span class="news-sep">·</span>
              <span>${safeIcon("clock", 12)}约 ${mins} 分钟阅读</span>
            </div>
          </header>
          <div class="news-prose" style="--news-font:${fontSize}px">${bodyHtml}</div>
          <footer class="news-article-ft">
            <div class="news-ft-actions">
              <button type="button" class="soft news-ft-btn" data-do="newsSaveNote">${safeIcon("notebook-pen", 14)}存为备忘录</button>
              ${hasLink ? `<button type="button" class="soft news-ft-btn" data-do="newsOpenWeb">${safeIcon("move-up-right", 14)}在 Safari 打开原文</button>` : ""}
              ${hasNext ? `<button type="button" class="primary news-ft-btn" data-do="newsNextArticle">下一篇${safeIcon("chevron-right", 14)}</button>` : ""}
            </div>
            <p class="news-ft-hint">${article.live ? "内容已通过安全 HTML 净洗引擎处理，外链图片与脚本均已隔离。" : "离线精选文章 · 在「系统设置 → 实时联网与硬件」开启实时联网即可同步最新 RSS。"}</p>
          </footer>
        </article>
      </div>`;
  }

  function view(w) {
    const s = initState(w);
    const feeds = ensureFeeds();
    if (s.scope === "feed" && !feeds.some(f => f.id === s.feedId)) {
      s.scope = "all";
      s.feedId = null;
    }

    const readSet = new Set(ensureReadList());
    const starSet = new Set(ensureStarredList());
    const laterSet = new Set(ensureLaterList());
    const allArts = allAvailableArticles();
    const totalUnread = allArts.filter(a => !readSet.has(a.id)).length;
    const laterCount = ensureLaterList().length;
    const starredCount = ensureStarredList().length;

    const visibleArts = getScopedArticles(s);
    let selected = visibleArts.find(a => a.id === s.articleId) || visibleArts[0] || null;
    if (selected) {
      s.articleId = selected.id;
    } else if (s.articleId) {
      selected = findArticleById(s.articleId);
    }

    const smartViews = [
      { id: "all", label: "今日全部", glyph: "inbox", count: totalUnread, badge: totalUnread > 0 },
      { id: "later", label: "稍后阅读", glyph: "glasses", count: laterCount, badge: false },
      { id: "starred", label: "已收藏", glyph: "star", count: starredCount, badge: false }
    ];

    const smartNavHtml = smartViews.map(v => {
      const active = s.scope === v.id;
      return `<button type="button" class="side news-side-btn ${active ? "current" : ""}" data-do="newsViewMode:${v.id}" aria-current="${active ? "page" : "false"}">
        ${safeIcon(v.glyph, 16)}
        <span>${safeEsc(v.label)}</span>
        <small class="${v.badge ? "news-badge" : ""}">${v.count}</small>
      </button>`;
    }).join("");

    const canRemoveFeed = feeds.length > 1;
    const feedRowsHtml = feeds.map(feed => {
      const active = s.scope === "feed" && s.feedId === feed.id;
      const arts = articlesForFeed(feed);
      const unread = arts.filter(a => !readSet.has(a.id)).length;
      const loading = inFlightFeeds.has(feed.id);
      const hasLive = isLiveAllowed() && !!ensureRssCache()[feed.id]?.live;
      return `<div class="news-feed-wrap ${active ? "current" : ""}">
        <button type="button" class="side news-feed-btn ${active ? "current" : ""}" data-do="newsFeed:${safeEsc(feed.id)}" title="${safeEsc(feed.name + " · " + feed.url)}" aria-current="${active ? "page" : "false"}">
          <i class="news-feed-icon" style="background:${safeEsc(feed.color || "#0a84ff")}">${safeIcon(feed.glyph || "radio", 12)}</i>
          <span class="news-feed-meta">
            <b>${safeEsc(feed.name)}</b>
            <small>${safeEsc(feed.category || "订阅")}${loading ? " · 同步中" : hasLive ? " · 实时" : ""}</small>
          </span>
          <small class="news-feed-cnt">${unread || ""}</small>
        </button>
        ${canRemoveFeed ? `<button type="button" class="news-feed-del" data-do="newsRemoveFeed:${safeEsc(feed.id)}" title="退订 ${safeEsc(feed.name)}" aria-label="退订 ${safeEsc(feed.name)}">${safeIcon("trash-2", 12)}</button>` : ""}
      </div>`;
    }).join("");

    const listTitle = currentScopeTitle(s, feeds);
    const anyLoading = inFlightFeeds.size > 0;
    const liveOn = isLiveAllowed();
    const hasAnyLive = liveOn && Object.values(ensureRssCache()).some(c => c?.live && c?.items?.length);
    const statusLabel = anyLoading ? "正在同步…" : hasAnyLive ? "实时 RSS" : liveOn ? "联网就绪" : "离线精选";
    const fontSize = getFontSize();
    const curIdx = selected ? visibleArts.findIndex(a => a.id === selected.id) : -1;
    const hasNext = curIdx >= 0 && curIdx < visibleArts.length - 1;

    return `<div class="split news-split ${s.hideSide ? "no-side" : ""} ${s.showReader ? "mobile-reader" : ""}">
      <aside class="news-aside">
        <header class="titlebar news-side-bar">
          ${safeTraffic()}
          <b>资讯与 RSS</b>
          <span class="grow"></span>
          ${safeBtn("newsToggleSubForm", "订阅 RSS / Atom", "plus", "", "tool news-tb-btn" + (s.subOpen ? " picked" : ""))}
        </header>
        <div class="news-side-scroll scroll">
          <div class="news-side-sec">
            <h4>智能视图</h4>
            <nav aria-label="资讯视图">${smartNavHtml}</nav>
          </div>
          <div class="news-side-sec">
            <div class="news-sec-hd">
              <h4>订阅源</h4>
              <small>${feeds.length}</small>
            </div>
            <div class="news-feed-list">${feedRowsHtml}</div>
          </div>
          ${renderSubscribeForm(s)}
        </div>
        <footer class="news-side-foot">
          <button type="button" class="side news-add-feed-btn" data-do="newsToggleSubForm">
            ${safeIcon("plus", 15)}<span>订阅 RSS / Atom</span>
          </button>
        </footer>
      </aside>

      <div class="news-list-pane">
        <header class="titlebar news-list-bar">
          ${safeTraffic()}
          ${safeBtn("newsSidebar", s.hideSide ? "显示边栏" : "隐藏边栏", "panel-left", "", "tool news-tb-btn")}
          <b class="news-list-title">${safeEsc(listTitle)}</b>
          <span class="grow"></span>
          ${safeBtn("newsMarkAllRead", "全部标为已读", "check", "", "tool news-tb-btn")}
          ${safeBtn("newsRefresh", "刷新订阅", "rotate-cw", "", "tool news-tb-btn" + (anyLoading ? " spinning" : ""))}
        </header>
        <div class="news-list-controls">
          <label class="searchbox news-searchbox">
            ${safeIcon("search", 14)}
            <input data-input="newsFilter" placeholder="搜索资讯、来源或正文…" aria-label="搜索资讯" value="${safeEsc(s.newsQuery)}" autocomplete="off" spellcheck="false">
            <button type="button" class="news-search-clear" data-do="newsClearSearch" aria-label="清除搜索" ${s.newsQuery ? "" : "hidden"}>${safeIcon("x", 12)}</button>
          </label>
          <div class="news-list-subbar">
            <div class="news-filter-seg" role="group" aria-label="已读筛选">
              <button type="button" class="${s.unreadMode === "all" ? "on" : ""}" data-do="newsUnreadFilter:all" aria-pressed="${s.unreadMode === "all"}">全部</button>
              <button type="button" class="${s.unreadMode === "unread" ? "on" : ""}" data-do="newsUnreadFilter:unread" aria-pressed="${s.unreadMode === "unread"}">未读</button>
            </div>
            <span class="news-status-pill ${hasAnyLive ? "live" : ""}"><i></i>${safeEsc(statusLabel)}</span>
            <small class="news-list-count">${visibleArts.length} 篇</small>
          </div>
        </div>
        <div class="news-articles scroll">${renderArticleCards(visibleArts, selected?.id, readSet, starSet, laterSet, s)}</div>
      </div>

      <section class="news-reader-pane">
        ${renderReaderPane(selected, readSet, starSet, laterSet, fontSize, hasNext)}
      </section>
    </div>`;
  }

  // ---------- Live Update Without Breaking Search / Form Focus ----------

  function patchListOnly(w) {
    if (!w || !w.el) return;
    const s = initState(w);
    const readSet = new Set(ensureReadList());
    const starSet = new Set(ensureStarredList());
    const laterSet = new Set(ensureLaterList());
    const visibleArts = getScopedArticles(s);
    const listEl = w.el.querySelector(".news-articles");
    if (listEl) {
      listEl.innerHTML = renderArticleCards(visibleArts, s.articleId, readSet, starSet, laterSet, s);
    }
    const cntEl = w.el.querySelector(".news-list-count");
    if (cntEl) cntEl.textContent = `${visibleArts.length} 篇`;
    const clrEl = w.el.querySelector(".news-search-clear");
    if (clrEl) clrEl.hidden = !s.newsQuery;
  }

  // ---------- Lifecycle Preparation ----------

  function prepare(w) {
    if (!w || w.app !== "news") return;
    const s = initState(w);
    const feeds = ensureFeeds();

    // Mark initially auto-selected article? Keep unread until user explicitly clicks or navigates,
    // so unread counters look meaningful on first launch!

    // Bind resilient DOM listeners inside the window (safe against repeated draw() calls)
    if (w.el && w.el.dataset && typeof w.el.addEventListener === "function" && !w.el.dataset.newsEventsBound) {
      w.el.dataset.newsEventsBound = "1";

      // Prevent <a> inside reader prose from navigating the WebView2 desktop shell
      w.el.addEventListener("click", e => {
        const a = e.target?.closest?.(".news-prose a[data-news-href]");
        if (a) {
          e.preventDefault();
        }
      });

      // Fallback input handler for subscribe fields in case integrator only forwards newsFilter
      w.el.addEventListener("input", e => {
        const key = e.target?.dataset?.input;
        if (key === "newsSubName" || key === "newsSubUrl" || key === "newsSubCat") {
          input(e.target, e.target.value, w);
        }
      });

      // Keyboard ergonomics: Enter submits subscribe form, Escape clears search
      w.el.addEventListener("keydown", e => {
        if (e.isComposing) return;
        const key = e.target?.dataset?.input;
        if ((key === "newsSubName" || key === "newsSubUrl" || key === "newsSubCat") && e.key === "Enter") {
          e.preventDefault();
          e.stopPropagation();
          command("newsSubscribe", "", w);
        } else if (key === "newsFilter" && e.key === "Escape" && e.target.value) {
          e.preventDefault();
          e.stopPropagation();
          command("newsClearSearch", "", w);
        }
      });
    }

    // Gently warm up stale feeds when real live networking is enabled
    if (isLiveAllowed()) {
      if (s.scope === "feed") {
        const feed = feeds.find(f => f.id === s.feedId);
        if (feed && !isFeedFresh(feed) && !inFlightFeeds.has(feed.id) && !feedErrors.has(feed.id)) {
          fetchFeed(feed, false);
        }
      } else {
        let queued = 0;
        for (const feed of feeds) {
          if (queued >= 3) break;
          if (!isFeedFresh(feed) && !inFlightFeeds.has(feed.id) && !feedErrors.has(feed.id)) {
            queued++;
            fetchFeed(feed, false);
          }
        }
      }
    }
  }

  // ---------- Actions & Input Routing ----------

  function openExternalInSafari(url) {
    const valid = validateHttpsUrl(url, "link");
    if (!valid.ok) {
      safeToast(valid.error);
      return false;
    }
    if (typeof launch === "function" && typeof browse === "function") {
      browse(launch("safari"), valid.url);
      return true;
    }
    safeToast("无法启动 Safari 打开原文。");
    return false;
  }

  function saveArticleToNotes(article) {
    if (!article) {
      safeToast("请先选择一篇文章。");
      return null;
    }
    if (typeof data !== "object" || !data) return null;
    if (!Array.isArray(data.notes)) data.notes = [];

    const id = safeUid();
    const lines = [
      article.title,
      `来源：${article.feedName}${article.author ? " · " + article.author : ""}`,
      `时间：${formatFullTime(article.date)}`
    ];
    if (article.link) lines.push(`原文：${article.link}`);
    lines.push("", articleToPlainText(article), "", "#资讯摘录");

    data.notes.unshift({
      id,
      body: lines.join("\n"),
      time: Date.now(),
      folder: "default"
    });
    safeSave();
    safeDrawWidgets();
    safeToast(`已存为备忘录「${article.title.slice(0, 18)}${article.title.length > 18 ? "…" : ""}」`);
    if (typeof launch === "function") {
      launch("notes", { note: id });
    }
    safeSignal("newsToNote", id, article.id);
    return id;
  }

  function command(action, arg, w) {
    const win = ensureNewsWin(w);
    const s = win ? initState(win) : { scope: "all", newsQuery: "", unreadMode: "all" };

    switch (action) {
      case "newsSelect": {
        const art = findArticleById(arg);
        if (!art) return true;
        s.articleId = art.id;
        s.showReader = true;
        const changed = markArticleRead(art.id);
        if (changed) safeSave();
        safeDraw(win);
        safeSignal("newsSelect", art.id, art.title);
        return true;
      }

      case "newsViewMode": {
        const mode = ["all", "later", "starred"].includes(arg) ? arg : "all";
        s.scope = mode;
        s.feedId = null;
        s.showReader = false;
        const nextArts = getScopedArticles(s);
        s.articleId = nextArts[0]?.id || null;
        safeDraw(win);
        safeSignal("newsFeed", mode);
        return true;
      }

      case "newsFeed": {
        const feeds = ensureFeeds();
        const feed = feeds.find(f => f.id === arg);
        if (!feed) return true;
        s.scope = "feed";
        s.feedId = feed.id;
        s.showReader = false;
        const nextArts = getScopedArticles(s);
        s.articleId = nextArts[0]?.id || null;
        safeDraw(win);
        if (isLiveAllowed() && !isFeedFresh(feed)) {
          fetchFeed(feed, false);
        }
        safeSignal("newsFeed", feed.id);
        return true;
      }

      case "newsToggleSubForm": {
        s.subOpen = !s.subOpen;
        s.subErr = "";
        safeDraw(win);
        if (s.subOpen && win?.el) {
          const inp = win.el.querySelector('[data-input="newsSubName"]');
          if (inp) inp.focus();
        }
        return true;
      }

      case "newsSubscribe": {
        const feeds = ensureFeeds();
        const rawUrl = String(s.subUrl || "").trim();
        const rawName = String(s.subName || "").trim();
        const rawCat = String(s.subCat || "").trim();

        const valid = validateHttpsUrl(rawUrl, "feed");
        if (!valid.ok) {
          s.subOpen = true;
          s.subErr = valid.error;
          safeDraw(win);
          return true;
        }

        const dup = feeds.find(f => f.url.toLowerCase() === valid.url.toLowerCase());
        if (dup) {
          s.subOpen = false;
          s.subErr = "";
          s.scope = "feed";
          s.feedId = dup.id;
          safeToast(`已订阅「${dup.name}」，已为你切换到该源。`);
          safeDraw(win);
          if (isLiveAllowed()) fetchFeed(dup, true);
          return true;
        }

        const name = (rawName || hostnameOf(valid.url)).slice(0, 40);
        const category = (rawCat || "订阅").slice(0, 12);
        const feed = {
          id: "feed_" + hashId(valid.url + "_" + Date.now()),
          name,
          url: valid.url,
          category,
          color: FEED_PALETTE[feeds.length % FEED_PALETTE.length],
          glyph: "radio",
          custom: true
        };
        feeds.push(feed);
        s.subOpen = false;
        s.subName = "";
        s.subUrl = "";
        s.subCat = "";
        s.subErr = "";
        s.scope = "feed";
        s.feedId = feed.id;
        s.articleId = null;
        s.showReader = false;
        safeSave();
        safeDraw(win);
        safeSignal("newsSubscribe", feed.url, feed.name);

        if (isLiveAllowed()) {
          safeToast(`已订阅「${feed.name}」，正在拉取最新文章…`);
          fetchFeed(feed, true).then(res => {
            if (res?.ok) safeToast(`「${feed.name}」已同步 ${res.items.length} 篇文章`);
          });
        } else {
          safeToast(`已订阅「${feed.name}」（开启实时联网后自动拉取更新）`);
        }
        return true;
      }

      case "newsRemoveFeed": {
        const feeds = ensureFeeds();
        if (feeds.length <= 1) {
          safeToast("至少保留一个订阅源。");
          return true;
        }
        const idx = feeds.findIndex(f => f.id === arg);
        if (idx < 0) return true;
        const [removed] = feeds.splice(idx, 1);
        const cache = ensureRssCache();
        delete cache[removed.id];
        feedErrors.delete(removed.id);
        for (const nw of openNewsWins()) {
          if (nw.state?.scope === "feed" && nw.state?.feedId === removed.id) {
            nw.state.scope = "all";
            nw.state.feedId = null;
            nw.state.articleId = null;
          }
        }
        safeSave();
        redrawAllNews();
        safeToast(`已退订「${removed.name}」`);
        return true;
      }

      case "newsRefresh": {
        const feeds = ensureFeeds();
        if (!isLiveAllowed()) {
          safeToast("当前为离线模式，显示内置精选文章。可在「系统设置 → 实时联网与硬件」开启实时联网。");
          safeSignal("newsRefresh", "offline");
          safeDraw(win);
          return true;
        }
        const targets = s.scope === "feed"
          ? feeds.filter(f => f.id === s.feedId)
          : feeds;
        if (!targets.length) return true;
        Promise.all(targets.map(f => fetchFeed(f, true))).then(results => {
          const okCount = results.filter(r => r?.ok).length;
          if (okCount > 0) safeToast(`已刷新 ${okCount} 个订阅源`);
          else safeToast("未能从远端拉取新文章，已保留可用内容。");
        });
        safeSignal("newsRefresh", s.scope === "feed" ? s.feedId : "all");
        return true;
      }

      case "newsStar": {
        const targetId = arg || s.articleId;
        const art = findArticleById(targetId);
        if (!art) return true;
        const list = ensureStarredList();
        const idx = list.indexOf(art.id);
        let on;
        if (idx >= 0) {
          list.splice(idx, 1);
          on = false;
          pruneSavedSnapshots();
        } else {
          list.unshift(art.id);
          snapshotArticleForSave(art);
          on = true;
        }
        safeSave();
        redrawAllNews();
        safeSignal("newsStar", on ? "on" : "off", art.id);
        return true;
      }

      case "newsLater": {
        const targetId = arg || s.articleId;
        const art = findArticleById(targetId);
        if (!art) return true;
        const list = ensureLaterList();
        const idx = list.indexOf(art.id);
        let on;
        if (idx >= 0) {
          list.splice(idx, 1);
          on = false;
          pruneSavedSnapshots();
        } else {
          list.unshift(art.id);
          snapshotArticleForSave(art);
          on = true;
        }
        safeSave();
        redrawAllNews();
        safeSignal("newsLater", on ? "on" : "off", art.id);
        return true;
      }

      case "newsToggleRead": {
        const targetId = arg || s.articleId;
        if (!targetId) return true;
        const list = ensureReadList();
        const idx = list.indexOf(targetId);
        if (idx >= 0) list.splice(idx, 1);
        else markArticleRead(targetId);
        safeSave();
        redrawAllNews();
        return true;
      }

      case "newsMarkAllRead": {
        const visibleArts = getScopedArticles(s);
        let marked = 0;
        for (const a of visibleArts) {
          if (markArticleRead(a.id)) marked++;
        }
        safeSave();
        redrawAllNews();
        safeToast(marked > 0 ? `已将 ${marked} 篇文章标为已读` : "当前列表均已阅读");
        return true;
      }

      case "newsFont": {
        const cur = getFontSize();
        const next = arg === "up" ? cur + 1 : arg === "down" ? cur - 1 : DEFAULT_FONT_SIZE;
        const updated = setFontSize(next);
        safeSave();
        redrawAllNews();
        safeToast(`阅读字号：${updated}px`);
        return true;
      }

      case "newsSaveNote": {
        const art = findArticleById(arg || s.articleId);
        saveArticleToNotes(art);
        return true;
      }

      case "newsOpenWeb": {
        const art = findArticleById(arg || s.articleId);
        if (!art || !art.link) {
          safeToast("该文章暂无外部原文链接。");
          return true;
        }
        openExternalInSafari(art.link);
        return true;
      }

      case "newsOpenLink": {
        let decoded = "";
        try { decoded = decodeURIComponent(arg || ""); } catch { decoded = String(arg || ""); }
        openExternalInSafari(decoded);
        return true;
      }

      case "newsSidebar": {
        if (!win) return true;
        s.hideSide = !s.hideSide;
        safeDraw(win);
        return true;
      }

      case "newsBackList": {
        if (!win) return true;
        s.showReader = false;
        safeDraw(win);
        return true;
      }

      case "newsClearSearch": {
        if (!win) return true;
        s.newsQuery = "";
        const inp = win.el?.querySelector?.('[data-input="newsFilter"]');
        if (inp) {
          inp.value = "";
          inp.focus();
        }
        patchListOnly(win);
        return true;
      }

      case "newsUnreadFilter": {
        s.unreadMode = arg === "unread" ? "unread" : "all";
        const nextArts = getScopedArticles(s);
        if (!nextArts.some(a => a.id === s.articleId)) {
          s.articleId = nextArts[0]?.id || null;
        }
        safeDraw(win);
        return true;
      }

      case "newsNextArticle":
      case "newsPrevArticle": {
        const list = getScopedArticles(s);
        if (!list.length) return true;
        const idx = list.findIndex(a => a.id === s.articleId);
        const step = action === "newsNextArticle" ? 1 : -1;
        const nextIdx = idx < 0 ? 0 : Math.max(0, Math.min(list.length - 1, idx + step));
        const target = list[nextIdx];
        if (target) {
          s.articleId = target.id;
          s.showReader = true;
          markArticleRead(target.id);
          safeSave();
          safeDraw(win);
          safeSignal("newsSelect", target.id, target.title);
        }
        return true;
      }

      case "newsResetFeeds": {
        const feeds = ensureFeeds();
        let added = 0;
        for (const def of DEFAULT_FEEDS) {
          if (!feeds.some(f => f.id === def.id || f.url === def.url)) {
            feeds.push({ ...def });
            added++;
          }
        }
        safeSave();
        redrawAllNews();
        safeToast(added > 0 ? `已恢复 ${added} 个默认订阅源` : "所有默认订阅源均已存在");
        return true;
      }

      default:
        return false;
    }
  }

  function input(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input;
    if (!key) return false;
    const win = ensureNewsWin(w || (typeof getWin === "function" && typeof Element !== "undefined" && field instanceof Element ? getWin(field) : null));
    if (!win) return false;
    const s = initState(win);
    const val = value !== undefined ? String(value) : String(field?.value ?? "");

    if (key === "newsFilter") {
      s.newsQuery = val;
      patchListOnly(win);
      return true;
    }
    if (key === "newsSubName") {
      s.subName = val;
      if (s.subErr) {
        s.subErr = "";
        const errEl = win.el?.querySelector?.(".news-sub-err");
        if (errEl) { errEl.textContent = ""; errEl.hidden = true; }
      }
      return true;
    }
    if (key === "newsSubUrl") {
      s.subUrl = val;
      if (s.subErr) {
        s.subErr = "";
        const errEl = win.el?.querySelector?.(".news-sub-err");
        if (errEl) { errEl.textContent = ""; errEl.hidden = true; }
      }
      return true;
    }
    if (key === "newsSubCat") {
      s.subCat = val;
      return true;
    }
    return false;
  }

  function menus(type, w) {
    const win = ensureNewsWin(w);
    const s = win ? initState(win) : { scope: "all", hideSide: false, articleId: null };
    const art = findArticleById(s.articleId);
    const hasArt = !!art;
    const hasLink = !!(art && sanitizeHref(art.link));
    const isRead = hasArt && ensureReadList().includes(art.id);
    const isStar = hasArt && ensureStarredList().includes(art.id);
    const isLater = hasArt && ensureLaterList().includes(art.id);
    const tick = on => (on ? "✓　" : "");

    if (type === "file") {
      return [
        ["newsToggleSubForm", "订阅 RSS / Atom…", "⌘N"],
        ["newsRefresh", "刷新订阅源", "⌘R"],
        null,
        ["newsSaveNote", "存为备忘录", "⇧⌘S", !hasArt],
        ["newsOpenWeb", "在 Safari 中打开原文", "⇧⌘O", !hasLink]
      ];
    }
    if (type === "edit") {
      return [
        ["newsToggleRead", isRead ? "标为未读" : "标为已读", "⇧⌘U", !hasArt],
        ["newsMarkAllRead", "全部标为已读", "⌥⌘A"],
        null,
        ["newsStar", isStar ? "取消收藏" : "收藏文章", "⌘D", !hasArt],
        ["newsLater", isLater ? "移出稍后阅读" : "加入稍后阅读", "⇧⌘D", !hasArt]
      ];
    }
    if (type === "view") {
      return [
        ["newsSidebar", s.hideSide ? "显示边栏" : "隐藏边栏", "⌥⌘S"],
        null,
        ["newsViewMode:all", tick(s.scope === "all") + "今日全部", "⌘1"],
        ["newsViewMode:later", tick(s.scope === "later") + "稍后阅读", "⌘2"],
        ["newsViewMode:starred", tick(s.scope === "starred") + "已收藏", "⌘3"],
        null,
        ["newsFont:up", "增大字号", "⌘+"],
        ["newsFont:down", "减小字号", "⌘−"],
        ["newsFont:reset", "默认字号", "⌘0"],
        null,
        ["newsResetFeeds", "恢复默认订阅源"]
      ];
    }
    return [];
  }

  return {
    view,
    command,
    input,
    prepare,
    menus,
    // Expose pure utilities on _newsPro for smoke tests without polluting global scope
    parseFeedXml,
    sanitizeHtml,
    validateHttpsUrl
  };
})();

function newsView(w) { return _newsPro.view(w); }
function newsCommand(action, arg, w, el) { return _newsPro.command(action, arg, w, el); }
function newsInput(field, value, w) { return _newsPro.input(field, value, w); }
function prepareNews(w) { return _newsPro.prepare(w); }
function newsMenus(type, w) { return _newsPro.menus(type, w); }
