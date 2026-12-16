"use strict";

const _webAppsPro = (() => {
  const EXTERNAL_PREFIX = "web~";

  const CATEGORIES = [
    { id: "all", label: "全部" },
    { id: "productivity", label: "效率" },
    { id: "dev", label: "开发" },
    { id: "ai", label: "AI" },
    { id: "media", label: "影音" },
    { id: "knowledge", label: "知识" }
  ];

  const CATEGORY_LABELS = Object.fromEntries(CATEGORIES.map(c => [c.id, c.label]));

  const CURATED_APPS = [
    {
      id: "github",
      name: "GitHub",
      shortName: "GitHub",
      url: "https://github.com",
      category: "dev",
      desc: "全球代码托管、开源协作与 Pull Request 评审平台",
      glyph: "code",
      color: "#24292f",
      gradient: "linear-gradient(145deg,#3d4652,#16191e)",
      keywords: "github git code 开源 代码 仓库 开发"
    },
    {
      id: "bilibili",
      name: "哔哩哔哩 Bilibili",
      shortName: "哔哩哔哩",
      url: "https://www.bilibili.com",
      category: "media",
      desc: "弹幕视频、学习教程、番剧与科技数码创作社区",
      glyph: "monitor-play",
      color: "#fb7299",
      gradient: "linear-gradient(145deg,#ff89ac,#eb477c)",
      keywords: "bilibili b站 哔哩哔哩 视频 番剧 弹幕 影音"
    },
    {
      id: "notion",
      name: "Notion",
      shortName: "Notion",
      url: "https://www.notion.so",
      category: "productivity",
      desc: "一体化笔记、知识库、任务看板与团队协作工作区",
      glyph: "notebook-pen",
      color: "#2f3437",
      gradient: "linear-gradient(145deg,#4a5058,#1e2125)",
      keywords: "notion 笔记 文档 知识库 效率 协作"
    },
    {
      id: "chatgpt",
      name: "ChatGPT",
      shortName: "ChatGPT",
      url: "https://chatgpt.com",
      category: "ai",
      desc: "OpenAI 智能对话助手，写作、编程与灵感探索",
      glyph: "lightbulb",
      color: "#10a37f",
      gradient: "linear-gradient(145deg,#1ec99e,#0b8466)",
      keywords: "chatgpt openai ai 人工智能 对话 助手"
    },
    {
      id: "gemini",
      name: "Gemini",
      shortName: "Gemini",
      url: "https://gemini.google.com",
      category: "ai",
      desc: "Google 多模态 AI 助手，深度推理与创意生成",
      glyph: "star",
      color: "#4e7cf6",
      gradient: "linear-gradient(145deg,#5a95ff,#7c5cfa)",
      keywords: "gemini google ai 人工智能 助手 多模态"
    },
    {
      id: "youtube",
      name: "YouTube",
      shortName: "YouTube",
      url: "https://www.youtube.com",
      category: "media",
      desc: "全球高清视频、音乐现场与科技频道内容平台",
      glyph: "circle-play",
      color: "#e62117",
      gradient: "linear-gradient(145deg,#ff444f,#c7141f)",
      keywords: "youtube 油管 视频 音乐 影音 直播"
    },
    {
      id: "figma",
      name: "Figma",
      shortName: "Figma",
      url: "https://www.figma.com",
      category: "productivity",
      desc: "实时多人协作 UI/UX 界面设计与交互原型工具",
      glyph: "layers",
      color: "#8b5cf6",
      gradient: "linear-gradient(145deg,#a865ff,#f24e1e)",
      keywords: "figma 设计 ui ux 原型 矢量 效率"
    },
    {
      id: "excalidraw",
      name: "Excalidraw",
      shortName: "Excalidraw",
      url: "https://excalidraw.com",
      category: "productivity",
      desc: "手绘风格无限画布白板，轻松绘制架构图与草图",
      glyph: "pen-line",
      color: "#6965db",
      gradient: "linear-gradient(145deg,#837ff2,#524dc4)",
      keywords: "excalidraw 白板 画图 架构图 手绘 草图 效率"
    },
    {
      id: "mdn",
      name: "MDN Web Docs",
      shortName: "MDN",
      url: "https://developer.mozilla.org/zh-CN/",
      category: "dev",
      desc: "权威 HTML、CSS、JavaScript 与 Web API 中文手册",
      glyph: "terminal",
      color: "#1b73e8",
      gradient: "linear-gradient(145deg,#3392ff,#1456c4)",
      keywords: "mdn mozilla web docs 文档 前端 html css js 开发"
    },
    {
      id: "wikipedia",
      name: "维基百科",
      shortName: "维基百科",
      url: "https://zh.wikipedia.org",
      category: "knowledge",
      desc: "自由协作的中文百科全书与全球词条知识检索",
      glyph: "book-open",
      color: "#4e607a",
      gradient: "linear-gradient(145deg,#6f84a3,#39475c)",
      keywords: "wikipedia 维基百科 百科 词条 知识"
    },
    {
      id: "zhihu",
      name: "知乎",
      shortName: "知乎",
      url: "https://www.zhihu.com",
      category: "knowledge",
      desc: "中文高质量问答社区、专栏文章与专业经验分享",
      glyph: "graduation-cap",
      color: "#0066ff",
      gradient: "linear-gradient(145deg,#2a87ff,#0052d9)",
      keywords: "zhihu 知乎 问答 社区 专栏 知识"
    },
    {
      id: "amap",
      name: "高德地图",
      shortName: "高德地图",
      url: "https://ditu.amap.com",
      category: "productivity",
      desc: "实时路线规划、地点检索与城市交通出行地图",
      glyph: "map",
      color: "#16a37f",
      gradient: "linear-gradient(145deg,#25c79c,#0d8264)",
      keywords: "amap 高德 地图 导航 路线 出行 效率"
    }
  ];

  const CURATED_MAP = new Map(CURATED_APPS.map(item => [item.id, item]));

  const SAFARI_QUICK_DIALS = [
    {
      id: "bilibili",
      title: "哔哩哔哩",
      url: "https://www.bilibili.com",
      glyph: "monitor-play",
      gradient: "linear-gradient(145deg,#ff89ac,#eb477c)"
    },
    {
      id: "github",
      title: "GitHub",
      url: "https://github.com",
      glyph: "code",
      gradient: "linear-gradient(145deg,#3d4652,#16191e)"
    },
    {
      id: "bing",
      title: "必应",
      url: "https://www.bing.com",
      glyph: "search",
      gradient: "linear-gradient(145deg,#21c7d8,#0078d4)"
    },
    {
      id: "wikipedia",
      title: "维基百科",
      url: "https://zh.wikipedia.org",
      glyph: "book-open",
      gradient: "linear-gradient(145deg,#6f84a3,#39475c)"
    },
    {
      id: "mdn",
      title: "MDN",
      url: "https://developer.mozilla.org/zh-CN/",
      glyph: "terminal",
      gradient: "linear-gradient(145deg,#3392ff,#1456c4)"
    },
    {
      id: "excalidraw",
      title: "Excalidraw",
      url: "https://excalidraw.com",
      glyph: "pen-line",
      gradient: "linear-gradient(145deg,#837ff2,#524dc4)"
    }
  ];

  const SAFARI_DIAL_MAP = new Map(SAFARI_QUICK_DIALS.map(item => [item.id, item]));

  const ACCENT_PALETTE = [
    { name: "海湾蓝", color: "#0a84ff", gradient: "linear-gradient(145deg,#32a2ff,#0066e6)" },
    { name: "星辰靛", color: "#5e5ce6", gradient: "linear-gradient(145deg,#7e7cff,#4b47c9)" },
    { name: "兰花紫", color: "#af52de", gradient: "linear-gradient(145deg,#c974f5,#8e35bf)" },
    { name: "珊瑚红", color: "#ff375f", gradient: "linear-gradient(145deg,#ff6382,#dc1e47)" },
    { name: "琥珀橙", color: "#ff9500", gradient: "linear-gradient(145deg,#ffb340,#e07800)" },
    { name: "松林绿", color: "#28b463", gradient: "linear-gradient(145deg,#42d47e,#1c944f)" },
    { name: "石墨灰", color: "#484d58", gradient: "linear-gradient(145deg,#666d7c,#2c3038)" }
  ];

  const SEARCH_ENGINES = {
    bing: {
      label: "必应",
      build: q => "https://www.bing.com/search?q=" + encodeURIComponent(q)
    },
    duckduckgo: {
      label: "DuckDuckGo",
      build: q => "https://duckduckgo.com/?q=" + encodeURIComponent(q)
    },
    baidu: {
      label: "百度",
      build: q => "https://www.baidu.com/s?wd=" + encodeURIComponent(q)
    },
    google: {
      label: "Google",
      build: q => "https://www.google.com/search?q=" + encodeURIComponent(q)
    }
  };

  const SAFE_GLYPHS = new Set([
    "code", "monitor-play", "notebook-pen", "lightbulb", "star", "circle-play",
    "layers", "pen-line", "terminal", "book-open", "graduation-cap", "map",
    "globe", "search", "store", "app-window-mac", "plus", "trash-2",
    "move-up-right", "x", "check", "wifi", "wifi-off", "lock", "dock"
  ]);

  const BARE_DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,24}|xn--[a-z0-9-]{2,59})(?::\d{1,5})?(?:[/?#][^\s]*)?$/i;
  const IPV4_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const UNSAFE_SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

  const fallbackState = {
    waCat: "all",
    waQuery: "",
    waCustomName: "",
    waCustomUrl: "",
    waCustomColor: 0,
    waCustomErr: ""
  };

  function safeEsc(value) {
    if (typeof esc === "function") return esc(value);
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
  }

  function safeIcon(name, size = 18) {
    const glyph = SAFE_GLYPHS.has(name) ? name : "globe";
    if (typeof icon === "function") return icon(glyph, size);
    return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${glyph}"/></svg>`;
  }

  function safeSignal(name, value, detail) {
    if (typeof signal === "function") signal(name, value, detail);
  }

  function safeToast(msg) {
    if (typeof toast === "function") toast(msg);
  }

  function safeSave() {
    if (typeof save === "function") save();
  }

  function safeDrawDock() {
    if (typeof drawDock === "function") drawDock();
  }

  function isClassroomMode() {
    if (typeof training !== "undefined" && training) return true;
    if (typeof challengeActive === "function" && challengeActive()) return true;
    return false;
  }

  function isLiveEnabled() {
    if (isClassroomMode()) return false;
    if (typeof liveAllowed === "function") return !!liveAllowed();
    return !!(typeof data !== "undefined" && data?.prefs?.liveNetwork);
  }

  function isSimulatedOnline() {
    if (typeof practiceOnline === "function") return !!practiceOnline();
    return true;
  }

  function getState(w) {
    const s = w?.state || fallbackState;
    if (!s.waCat) s.waCat = "all";
    if (typeof s.waQuery !== "string") s.waQuery = "";
    if (typeof s.waCustomName !== "string") s.waCustomName = "";
    if (typeof s.waCustomUrl !== "string") s.waCustomUrl = "";
    if (!Number.isInteger(s.waCustomColor) || s.waCustomColor < 0 || s.waCustomColor >= ACCENT_PALETTE.length) {
      s.waCustomColor = 0;
    }
    if (typeof s.waCustomErr !== "string") s.waCustomErr = "";
    return s;
  }

  function isPrivateIpv4(a, b, c, d) {
    if ([a, b, c, d].some(n => !Number.isInteger(n) || n < 0 || n > 255)) return true;
    if (a === 0) return true;                          // 0.0.0.0/8
    if (a === 10) return true;                         // 10.0.0.0/8
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 127) return true;                        // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true;           // 169.254.0.0/16 link-local / metadata
    if (a === 172 && b >= 16 && b <= 31) return true;  // 172.16.0.0/12
    if (a === 192 && b === 0 && c === 0) return true;  // 192.0.0.0/24
    if (a === 192 && b === 168) return true;           // 192.168.0.0/16
    if (a === 198 && (b === 18 || b === 19)) return true; // 198.18.0.0/15
    if (a >= 224) return true;                         // 224.0.0.0/4 multicast + 240/4 reserved
    return false;
  }

  function parseIpv6Groups(rawIp) {
    let ip = rawIp.toLowerCase();
    const zoneIdx = ip.indexOf("%");
    if (zoneIdx >= 0) ip = ip.slice(0, zoneIdx);

    // Handle trailing dotted IPv4 (e.g. ::ffff:127.0.0.1)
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

  function isPrivateIpv6(rawBracketed) {
    const inner = rawBracketed.startsWith("[") && rawBracketed.endsWith("]")
      ? rawBracketed.slice(1, -1)
      : rawBracketed;
    const g = parseIpv6Groups(inner);
    if (!g) return true;
    const allZeroPrefix = g[0] === 0 && g[1] === 0 && g[2] === 0 && g[3] === 0 && g[4] === 0;
    if (allZeroPrefix && g[5] === 0 && g[6] === 0 && (g[7] === 0 || g[7] === 1)) return true; // :: and ::1
    if ((g[0] & 0xfe00) === 0xfc00) return true; // fc00::/7 ULA
    if ((g[0] & 0xffc0) === 0xfe80) return true; // fe80::/10 link-local
    if ((g[0] & 0xffc0) === 0xfec0) return true; // fec0::/10 deprecated site-local
    if ((g[0] & 0xff00) === 0xff00) return true; // ff00::/8 multicast
    // IPv4-mapped ::ffff:0:0/96 or IPv4-compatible ::/96
    if (allZeroPrefix && (g[5] === 0xffff || g[5] === 0)) {
      const a = (g[6] >> 8) & 0xff;
      const b = g[6] & 0xff;
      const c = (g[7] >> 8) & 0xff;
      const d = g[7] & 0xff;
      return isPrivateIpv4(a, b, c, d);
    }
    return false;
  }

  function isBlockedHostname(hostname) {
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
    const m = IPV4_RE.exec(host);
    if (m) {
      return isPrivateIpv4(Number(m[1]), Number(m[2]), Number(m[3]), Number(m[4]));
    }
    // Reject single-label intranet hostnames without a dot
    if (!host.includes(".")) return true;
    return false;
  }

  function validateHttpsWebAppUrl(raw) {
    const text = String(raw || "").trim();
    if (!text) return { ok: false, error: "请输入以 https:// 开头的网址。" };
    if (text.length > 2048 || /[\r\n\t\\]/.test(text) || /\s/.test(text)) {
      return { ok: false, error: "网址格式不正确，请检查是否包含空格或非法字符。" };
    }
    if (/^http:\/\//i.test(text)) {
      return { ok: false, error: "网页应用仅支持 https:// 安全连接，不支持 http://。" };
    }
    if (!/^https:\/\//i.test(text)) {
      return { ok: false, error: "请输入以 https:// 开头的完整网址（如 https://example.com）。" };
    }
    let parsed;
    try {
      parsed = new URL(text);
    } catch {
      return { ok: false, error: "无法解析该网址，请检查拼写是否正确。" };
    }
    if (parsed.protocol !== "https:") {
      return { ok: false, error: "仅支持 https:// 协议网址。" };
    }
    if (parsed.username || parsed.password) {
      return { ok: false, error: "网址不能包含用户名或密码。" };
    }
    if (parsed.port === "0") {
      return { ok: false, error: "无效的网络端口。" };
    }
    if (isBlockedHostname(parsed.hostname)) {
      return { ok: false, error: "安全限制：不允许安装 localhost、本机回环或内网地址。" };
    }
    return { ok: true, url: parsed.href, hostname: parsed.hostname.toLowerCase() };
  }

  function toWebPageKey(url) {
    if (typeof externalSite === "function") return externalSite(url);
    const text = String(url || "").trim();
    if (!text || text.length > 8192 || /[\r\n\t\\]/.test(text)) return "";
    try {
      const u = new URL(text);
      if (u.protocol !== "https:" || u.username || u.password || u.hostname === "mac-practice.invalid" || u.href.length > 8192) {
        return "";
      }
      return EXTERNAL_PREFIX + encodeURIComponent(u.href);
    } catch {
      return "";
    }
  }

  function fromWebPageKey(page) {
    if (typeof webUrl === "function") return webUrl(page);
    if (typeof page !== "string" || !page.startsWith(EXTERNAL_PREFIX)) return "";
    try {
      const decoded = decodeURIComponent(page.slice(EXTERNAL_PREFIX.length));
      return toWebPageKey(decoded) === page ? decoded : "";
    } catch {
      return "";
    }
  }

  function hostnameOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./i, "");
    } catch {
      return String(url || "");
    }
  }

  function findInstalledByCatalog(app) {
    if (typeof data === "undefined" || !data?.webApps) return null;
    const targetPage = toWebPageKey(app.url);
    for (const [key, entry] of Object.entries(data.webApps)) {
      if (!entry) continue;
      if (entry.catalogId === app.id || entry.page === targetPage) {
        return { key, entry };
      }
    }
    return null;
  }

  function findInstalledByPage(pageKey) {
    if (typeof data === "undefined" || !data?.webApps || !pageKey) return null;
    for (const [key, entry] of Object.entries(data.webApps)) {
      if (entry?.page === pageKey) return { key, entry };
    }
    return null;
  }

  function redrawRelatedWindows(includeSafari = false) {
    if (typeof wins === "undefined" || typeof draw !== "function") return;
    for (const win of wins.values()) {
      if (win.app === "store" || (includeSafari && (win.app === "safari" || win.app === "settings"))) {
        draw(win);
      }
    }
  }

  function installWebAppRecord({ title, url, color, gradient, glyph, catalogId }) {
    const check = validateHttpsWebAppUrl(url);
    if (!check.ok) return { ok: false, error: check.error };
    const page = toWebPageKey(check.url);
    if (!page) return { ok: false, error: "无法创建该网页应用地址。" };
    const cleanTitle = String(title || "").trim().slice(0, 40) || hostnameOf(check.url);
    const safeGlyph = SAFE_GLYPHS.has(glyph) ? glyph : "globe";
    const fallbackPalette = ACCENT_PALETTE[0];
    const safeColor = /^#[0-9a-f]{3,8}$/i.test(color || "") ? color : fallbackPalette.color;
    const safeGradient = typeof gradient === "string" && /^linear-gradient\([0-9a-z#%,.\s-]+\)$/i.test(gradient)
      ? gradient
      : fallbackPalette.gradient;

    data.webApps ??= {};
    const existing = findInstalledByPage(page) || (catalogId ? Object.entries(data.webApps).find(([, v]) => v?.catalogId === catalogId) : null);
    const existingKey = Array.isArray(existing) ? existing[0] : existing?.key;
    const key = existingKey || (typeof uid === "function" ? uid() : "wa" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6));

    // Preserve exact core schema { page, title } required by workflows.js / desktop.js / apps.js / sessions.js
    data.webApps[key] = {
      page,
      title: cleanTitle,
      color: safeColor,
      gradient: safeGradient,
      glyph: safeGlyph,
      catalogId: catalogId || ""
    };
    (data.webTitles ??= {})[page] = cleanTitle;

    safeSave();
    safeDrawDock();
    redrawRelatedWindows(false);
    safeSignal("webApp", page);
    safeSignal("webAppInstalled", catalogId || page);
    safeToast("已将「" + cleanTitle + "」安装到程序坞");
    return { ok: true, key, page, title: cleanTitle };
  }

  function launchWebAppWindow(key) {
    const entry = data?.webApps?.[key];
    if (!entry?.page) return false;
    if (typeof changeOnline === "function" && !(typeof onlineWeb !== "undefined" && onlineWeb)) {
      changeOnline(true);
    }
    const existingWin = typeof wins !== "undefined"
      ? [...wins.values()].find(win => win.state?.webApp === key)
      : null;
    if (existingWin && typeof restoreWindow === "function") {
      restoreWindow(existingWin.id);
    } else if (typeof launch === "function") {
      const tab = typeof safariTab === "function"
        ? safariTab(entry.page)
        : { history: [entry.page], index: 0 };
      launch("safari", { another: true, webApp: key, browser: [tab], slot: 0, closed: [] });
    }
    safeSignal("webOpen", entry.page);
    return true;
  }

  function enableLiveAndRun(onEnabled) {
    if (isClassroomMode()) {
      safeToast("课程练习模式仅使用本地站点，回到自由桌面后即可开启实时联网。");
      return false;
    }
    data.prefs ??= {};
    data.prefs.liveNetwork = true;
    data.prefs.liveWeb = true;
    if (typeof changeOnline === "function") changeOnline(true);
    if (typeof syncHostBridge === "function") syncHostBridge();
    safeSave();
    safeSignal("pref", "liveNetwork");
    redrawRelatedWindows(true);
    if (typeof onEnabled === "function") onEnabled();
    return true;
  }

  function openWebAppByKey(key) {
    const entry = data?.webApps?.[key];
    if (!entry?.page) {
      safeToast("该网页应用尚未安装。");
      return false;
    }
    if (isClassroomMode()) {
      safeToast("当前处于课程练习模式，回到自由桌面后即可打开在线网页应用。");
      return false;
    }
    if (!isSimulatedOnline()) {
      safeToast("请先在控制中心开启无线局域网。");
      return false;
    }
    if (!isLiveEnabled()) {
      const url = fromWebPageKey(entry.page);
      const host = hostnameOf(url) || entry.title;
      const title = "开启实时联网并打开「" + entry.title + "」？";
      const detail = "将开启「实时联网仿真」与在线网页浏览，并通过独立窗口访问 " + host + "。你可随时在「系统设置 → 实时联网与硬件」中关闭。";
      if (typeof dialog === "function") {
        dialog(title, detail, "开启并打开", () => {
          enableLiveAndRun(() => launchWebAppWindow(key));
        }, null, "store");
        safeSignal("webAppEnablePrompt", key);
        return true;
      }
      return false;
    }
    return launchWebAppWindow(key);
  }

  function removeWebAppByKey(key) {
    const entry = data?.webApps?.[key];
    if (!entry) return false;
    if (typeof wins !== "undefined" && typeof closeWin === "function") {
      for (const win of [...wins.values()]) {
        if (win.state?.webApp === key) closeWin(win);
      }
    }
    const label = entry.title || "网页应用";
    const tag = entry.catalogId || entry.page || key;
    delete data.webApps[key];
    safeSave();
    safeDrawDock();
    redrawRelatedWindows(false);
    safeSignal("webAppRemoved", tag);
    safeToast("已从程序坞移除「" + label + "」");
    return true;
  }

  function createCustomWebApp(w) {
    const s = getState(w);
    const name = s.waCustomName.trim();
    const rawUrl = s.waCustomUrl.trim();
    if (!name) {
      s.waCustomErr = "请输入应用名称。";
      updateCustomErrorDom(w, s.waCustomErr);
      safeToast(s.waCustomErr);
      return false;
    }
    const check = validateHttpsWebAppUrl(rawUrl);
    if (!check.ok) {
      s.waCustomErr = check.error;
      updateCustomErrorDom(w, s.waCustomErr);
      safeToast(check.error);
      return false;
    }
    const palette = ACCENT_PALETTE[s.waCustomColor] || ACCENT_PALETTE[0];
    const res = installWebAppRecord({
      title: name,
      url: check.url,
      color: palette.color,
      gradient: palette.gradient,
      glyph: "globe",
      catalogId: ""
    });
    if (!res.ok) {
      s.waCustomErr = res.error;
      updateCustomErrorDom(w, s.waCustomErr);
      safeToast(res.error);
      return false;
    }
    s.waCustomName = "";
    s.waCustomUrl = "";
    s.waCustomErr = "";
    if (w && typeof draw === "function") draw(w);
    safeSignal("webAppCustomCreated", res.page);
    return true;
  }

  function updateCustomErrorDom(w, message) {
    if (!w?.el || typeof $ !== "function") return;
    const errEl = $(".wa-form-err", w.el);
    if (!errEl) return;
    errEl.textContent = message || "";
    errEl.hidden = !message;
  }

  function matchesAppQuery(app, query) {
    if (!query) return true;
    const hay = (app.name + " " + app.shortName + " " + app.desc + " " + app.url + " " + (CATEGORY_LABELS[app.category] || "") + " " + app.keywords).toLowerCase();
    return hay.includes(query);
  }

  function filterCardsInPlace(w, queryRaw) {
    const s = getState(w);
    const q = String(queryRaw ?? "").trim().toLowerCase();
    s.waQuery = String(queryRaw ?? "");
    if (!w?.el || typeof $$ !== "function") return;
    const cards = $$(".wa-card[data-wa-id]", w.el);
    let visibleCount = 0;
    for (const card of cards) {
      const app = CURATED_MAP.get(card.dataset.waId);
      if (!app) continue;
      const catOk = s.waCat === "all" || app.category === s.waCat;
      const queryOk = matchesAppQuery(app, q);
      const show = catOk && queryOk;
      card.hidden = !show;
      if (show) visibleCount++;
    }
    const emptyEl = $(".wa-empty", w.el);
    if (emptyEl) emptyEl.hidden = visibleCount > 0;
    const clearBtn = $("[data-do=waClearSearch]", w.el);
    if (clearBtn) clearBtn.hidden = !s.waQuery;
  }

  function curatedCardMarkup(app, s) {
    const installed = findInstalledByCatalog(app);
    const q = s.waQuery.trim().toLowerCase();
    const catOk = s.waCat === "all" || app.category === s.waCat;
    const hidden = !(catOk && matchesAppQuery(app, q));
    const catLabel = CATEGORY_LABELS[app.category] || "";
    const host = hostnameOf(app.url);
    const actions = installed
      ? `<button type="button" class="wa-btn wa-btn-open" data-do="waOpen:${safeEsc(app.id)}" title="打开 ${safeEsc(app.name)}">${safeIcon("move-up-right", 13)}打开</button>` +
        `<button type="button" class="wa-btn wa-btn-remove" data-do="waRemove:${safeEsc(app.id)}" title="从程序坞移除 ${safeEsc(app.name)}" aria-label="移除 ${safeEsc(app.name)}">${safeIcon("trash-2", 13)}<span>移除</span></button>`
      : `<button type="button" class="wa-btn wa-btn-install" data-do="waInstall:${safeEsc(app.id)}" title="将 ${safeEsc(app.name)} 安装到程序坞">${safeIcon("plus", 13)}安装到程序坞</button>`;

    return `<div class="wa-card ${installed ? "is-installed" : ""}" data-wa-id="${safeEsc(app.id)}" data-wa-cat="${safeEsc(app.category)}" ${hidden ? "hidden" : ""}>
      <span class="wa-icon" style="background:${app.gradient}">${safeIcon(app.glyph, 22)}</span>
      <div class="wa-card-body">
        <div class="wa-card-head">
          <strong>${safeEsc(app.name)}</strong>
          <span class="wa-cat-tag">${safeEsc(catLabel)}</span>
        </div>
        <p class="wa-desc">${safeEsc(app.desc)}</p>
        <small class="wa-host">${safeIcon("lock", 11)}${safeEsc(host)}</small>
      </div>
      <div class="wa-card-actions">${actions}</div>
    </div>`;
  }

  function customInstalledListMarkup() {
    if (typeof data === "undefined" || !data?.webApps) return "";
    const curatedPages = new Set(CURATED_APPS.map(app => toWebPageKey(app.url)));
    const customEntries = Object.entries(data.webApps).filter(([, entry]) => {
      if (!entry?.page) return false;
      if (entry.catalogId && CURATED_MAP.has(entry.catalogId)) return false;
      if (curatedPages.has(entry.page)) return false;
      return true;
    });
    if (!customEntries.length) return "";

    const rows = customEntries.map(([key, entry]) => {
      const url = fromWebPageKey(entry.page);
      const host = url ? hostnameOf(url) : entry.page + ".mac";
      const bg = entry.gradient || entry.color || ACCENT_PALETTE[0].gradient;
      const glyph = SAFE_GLYPHS.has(entry.glyph) ? entry.glyph : "globe";
      return `<div class="wa-custom-row" data-wa-key="${safeEsc(key)}">
        <span class="wa-icon sm" style="background:${safeEsc(bg)}">${safeIcon(glyph, 17)}</span>
        <div class="wa-card-body">
          <strong>${safeEsc(entry.title || host)}</strong>
          <small class="wa-host">${safeEsc(host)}</small>
        </div>
        <div class="wa-card-actions">
          <button type="button" class="wa-btn wa-btn-open" data-do="waOpenKey:${safeEsc(key)}" title="打开 ${safeEsc(entry.title || host)}">打开</button>
          <button type="button" class="wa-btn wa-btn-remove" data-do="waRemoveKey:${safeEsc(key)}" title="从程序坞移除" aria-label="移除 ${safeEsc(entry.title || host)}">${safeIcon("trash-2", 13)}<span>移除</span></button>
        </div>
      </div>`;
    }).join("");

    return `<div class="wa-installed-box">
      <div class="wa-subhead">${safeIcon("dock", 15)}<strong>已安装的自定义网页应用</strong><small>${customEntries.length} 个</small></div>
      <div class="wa-custom-list">${rows}</div>
    </div>`;
  }

  function purchasesWebAppsMarkup() {
    if (typeof data === "undefined" || !data?.webApps) return "";
    const entries = Object.entries(data.webApps).filter(([, entry]) => !!entry?.page);
    if (!entries.length) return "";
    const rows = entries.map(([key, entry]) => {
      const curated = (entry.catalogId && CURATED_MAP.get(entry.catalogId)) ||
        CURATED_APPS.find(app => toWebPageKey(app.url) === entry.page);
      const bg = curated?.gradient || entry.gradient || entry.color || ACCENT_PALETTE[0].gradient;
      const glyph = curated?.glyph || (SAFE_GLYPHS.has(entry.glyph) ? entry.glyph : "globe");
      const url = fromWebPageKey(entry.page);
      const host = url ? hostnameOf(url) : entry.page + ".mac";
      return `<div class="wa-custom-row" data-wa-key="${safeEsc(key)}">
        <span class="wa-icon sm" style="background:${safeEsc(bg)}">${safeIcon(glyph, 17)}</span>
        <div class="wa-card-body">
          <strong>${safeEsc(entry.title || curated?.name || host)}</strong>
          <small class="wa-host">${safeEsc(host)}</small>
        </div>
        <div class="wa-card-actions">
          <button type="button" class="wa-btn wa-btn-open" data-do="waOpenKey:${safeEsc(key)}">打开</button>
          <button type="button" class="wa-btn wa-btn-remove" data-do="waRemoveKey:${safeEsc(key)}" aria-label="移除 ${safeEsc(entry.title || host)}">${safeIcon("trash-2", 13)}<span>移除</span></button>
        </div>
      </div>`;
    }).join("");
    return `<section class="wa-market wa-purchases" aria-label="已安装的网页应用">
      <div class="wa-subhead">${safeIcon("globe", 16)}<strong>已安装的网页应用</strong><small>${entries.length} 个在程序坞</small></div>
      <div class="wa-custom-list">${rows}</div>
    </section>`;
  }

  function storeSection(w) {
    const page = w?.state?.page || "discover";
    if (page === "tools" || page === "created") return "";
    if (page === "purchases") return purchasesWebAppsMarkup();

    const s = getState(w);
    const live = isLiveEnabled();
    const classroom = isClassroomMode();
    const installedCount = Object.keys(data?.webApps || {}).length;
    const selectedPalette = ACCENT_PALETTE[s.waCustomColor] || ACCENT_PALETTE[0];

    const statusBadge = classroom
      ? `<span class="wa-status is-classroom">${safeIcon("wifi-off", 13)}课堂离线模式</span>`
      : live
        ? `<span class="wa-status is-live"><i class="wa-dot"></i>实时联网已开启</span>`
        : `<button type="button" class="wa-status is-off" data-do="waEnableLive" title="开启实时联网以直接运行网页应用">${safeIcon("wifi", 13)}点击开启实时联网</button>`;

    const catPills = CATEGORIES.map(cat =>
      `<button type="button" class="wa-cat-pill ${s.waCat === cat.id ? "selected" : ""}" data-do="waCat:${cat.id}" aria-pressed="${s.waCat === cat.id}">${safeEsc(cat.label)}</button>`
    ).join("");

    const cardsHtml = CURATED_APPS.map(app => curatedCardMarkup(app, s)).join("");
    const visibleCount = CURATED_APPS.filter(app =>
      (s.waCat === "all" || app.category === s.waCat) && matchesAppQuery(app, s.waQuery.trim().toLowerCase())
    ).length;

    const swatches = ACCENT_PALETTE.map((item, idx) =>
      `<button type="button" class="wa-swatch ${s.waCustomColor === idx ? "picked" : ""}" data-do="waColor:${idx}" style="background:${item.gradient}" title="${safeEsc(item.name)}" aria-label="主题色 ${safeEsc(item.name)}" aria-pressed="${s.waCustomColor === idx}">${s.waCustomColor === idx ? safeIcon("check", 12) : ""}</button>`
    ).join("");

    return `<section class="wa-market ${page === "webapps" ? "is-standalone" : ""}" aria-label="网页应用市场">
      <div class="wa-header">
        <div class="wa-title-wrap">
          <span class="wa-market-badge">${safeIcon("app-window-mac", 20)}</span>
          <div>
            <h3>网页应用市场</h3>
            <small>将真实 HTTPS 网站一键安装到程序坞，以独立无框 Mac 窗口运行${installedCount ? " · 已安装 " + installedCount + " 个" : ""}</small>
          </div>
        </div>
        ${statusBadge}
      </div>

      <div class="wa-toolbar">
        <div class="wa-cats" role="tablist" aria-label="网页应用分类">${catPills}</div>
        <label class="wa-search">
          ${safeIcon("search", 14)}
          <input type="search" data-input="waSearch" placeholder="筛选网页应用…" aria-label="筛选网页应用" value="${safeEsc(s.waQuery)}">
          <button type="button" class="wa-search-clear" data-do="waClearSearch" aria-label="清除筛选" ${s.waQuery ? "" : "hidden"}>${safeIcon("x", 12)}</button>
        </label>
      </div>

      <div class="wa-grid">${cardsHtml}</div>
      <div class="wa-empty" ${visibleCount > 0 ? "hidden" : ""}>
        ${safeIcon("search", 28)}
        <strong>没有找到匹配的网页应用</strong>
        <small>试试切换分类，或在下方将任意 HTTPS 网站安装为 Mac 应用。</small>
      </div>

      ${customInstalledListMarkup()}

      <div class="wa-creator" aria-label="将任意网站安装为 Mac 应用">
        <div class="wa-creator-head">
          <div>
            <h4>将任意网站安装为 Mac 应用</h4>
            <small>仅支持公开 HTTPS 网址，安装后自动出现在程序坞与聚焦搜索中。</small>
          </div>
        </div>
        <div class="wa-creator-row">
          <span class="wa-icon wa-preview-tile" style="background:${selectedPalette.gradient}">${safeIcon("globe", 22)}</span>
          <label class="wa-field">
            <span>应用名称</span>
            <input type="text" data-input="waCustomName" maxlength="40" placeholder="例如：少数派 / Linear" aria-label="应用名称" value="${safeEsc(s.waCustomName)}">
          </label>
          <label class="wa-field">
            <span>HTTPS 网址</span>
            <input type="url" data-input="waCustomUrl" maxlength="512" placeholder="https://example.com" aria-label="HTTPS 网址" value="${safeEsc(s.waCustomUrl)}">
          </label>
        </div>
        <div class="wa-creator-foot">
          <div class="wa-palette" role="group" aria-label="选择图标强调色">
            <small>强调色</small>
            ${swatches}
          </div>
          <button type="button" class="primary wa-create-btn" data-do="waCreateCustom">${safeIcon("plus", 15)}安装到程序坞</button>
        </div>
        <p class="wa-form-err" role="alert" ${s.waCustomErr ? "" : "hidden"}>${safeEsc(s.waCustomErr)}</p>
      </div>
    </section>`;
  }

  function searchUrl(query) {
    const q = String(query ?? "").trim();
    if (!q) return "";
    const engineId = (typeof data !== "undefined" && data?.prefs?.searchEngine) || "bing";
    const engine = Object.hasOwn(SEARCH_ENGINES, engineId) ? SEARCH_ENGINES[engineId] : SEARCH_ENGINES.bing;
    return engine.build(q);
  }

  function isLocalPracticeTarget(raw) {
    const stripped = raw.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    const lower = stripped.toLowerCase();
    if (!lower || lower === "home" || lower === "home.mac" || lower.endsWith(".mac")) return true;
    const localKeys = typeof pages !== "undefined" && pages
      ? Object.keys(pages)
      : ["guide", "trip", "photo", "keys"];
    for (const k of localKeys) {
      const title = typeof pages !== "undefined" && pages?.[k]?.title
        ? pages[k].title.toLowerCase()
        : "";
      if (lower === k || lower === k + ".mac" || (title && lower === title)) {
        return true;
      }
    }
    return false;
  }

  function safariResolveInput(raw) {
    if (typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;

    // 1. Offline, classroom mode, or safariLiveDefault disabled -> preserve existing Safari behavior 100%
    if (!isLiveEnabled() || !data?.prefs?.safariLiveDefault) return null;

    // 2. Preserve existing internal web~ keys, explicit https:// / http:// URLs, and all local practice sites
    if (trimmed.startsWith(EXTERNAL_PREFIX)) return null;
    if (/^https?:\/\//i.test(trimmed)) return null;
    if (isLocalPracticeTarget(trimmed)) return null;

    // 3. Never resolve dangerous/non-HTTP schemes (javascript:, file:, data:, about:, etc.)
    if (UNSAFE_SCHEME_RE.test(trimmed) && !BARE_DOMAIN_RE.test(trimmed)) return null;

    // 4. Reject explicit private/local host inputs like localhost, 127.0.0.1, 192.168.1.1, [::1]
    const hostCandidate = trimmed.split(/[/?#]/)[0];
    if (
      /^localhost(?::\d+)?$/i.test(hostCandidate) ||
      /^\[[^\]]+\](?::\d+)?$/.test(hostCandidate) ||
      IPV4_RE.test(hostCandidate.replace(/:\d+$/, "")) ||
      /\.(?:localhost|local|internal|home\.arpa|localdomain)$/i.test(hostCandidate.replace(/:\d+$/, ""))
    ) {
      return null;
    }

    // 5. Bare public domain (e.g. github.com, bilibili.com, zhihu.com/explore) -> https://...
    if (!/\s/.test(trimmed) && BARE_DOMAIN_RE.test(trimmed)) {
      const candidate = "https://" + trimmed;
      const check = validateHttpsWebAppUrl(candidate);
      if (check.ok) return check.url;
      return null;
    }

    // 6. Free-text search query -> active searchEngine URL
    return searchUrl(trimmed);
  }

  function safariLiveStartSection() {
    if (!isLiveEnabled()) return "";
    const engineId = (typeof data !== "undefined" && data?.prefs?.searchEngine) || "bing";
    const engineLabel = (Object.hasOwn(SEARCH_ENGINES, engineId) ? SEARCH_ENGINES[engineId] : SEARCH_ENGINES.bing).label;
    const dials = SAFARI_QUICK_DIALS.map(item =>
      `<button type="button" class="wa-dial-btn" data-do="waSafariVisit:${safeEsc(item.id)}" title="${safeEsc(item.title)} (${safeEsc(hostnameOf(item.url))})">
        <i style="background:${item.gradient}">${safeIcon(item.glyph, 27)}</i>
        <span>${safeEsc(item.title)}</span>
      </button>`
    ).join("");

    const moreTile = `<button type="button" class="wa-dial-btn wa-dial-more" data-do="waOpenStore" title="在 App Store 浏览更多网页应用">
      <i>${safeIcon("store", 27)}</i>
      <span>更多网页应用</span>
    </button>`;

    return `<section class="wa-safari-live" aria-label="在线常用网站">
      <div class="wa-live-head">
        <h2>在线常用网站</h2>
        <span class="wa-live-pill"><i class="wa-dot"></i>实时联网 · ${safeEsc(engineLabel)}搜索</span>
      </div>
      <div class="wa-live-dials">${dials}${moreTile}</div>
    </section>`;
  }

  function openWebAppsStore() {
    if (typeof launch !== "function") return false;
    const storeWin = launch("store", { page: "discover" });
    if (storeWin?.el && typeof $ === "function") {
      if ($('[data-do="storePage:webapps"]', storeWin.el)) {
        storeWin.state.page = "webapps";
        if (typeof draw === "function") draw(storeWin);
      } else {
        const target = $(".wa-market", storeWin.el);
        target?.scrollIntoView?.({ behavior: "smooth", block: "start" });
      }
    }
    safeSignal("webAppsStoreOpened");
    return true;
  }

  function command(action, arg, w, el) {
    switch (action) {
      case "waCat": {
        if (!CATEGORIES.some(c => c.id === arg)) return true;
        const s = getState(w);
        s.waCat = arg;
        if (w && typeof draw === "function") draw(w);
        safeSignal("webAppCategory", arg);
        return true;
      }
      case "waClearSearch": {
        const s = getState(w);
        s.waQuery = "";
        if (w?.el && typeof $ === "function") {
          const inp = $('[data-input="waSearch"]', w.el);
          if (inp) { inp.value = ""; inp.focus(); }
        }
        filterCardsInPlace(w, "");
        return true;
      }
      case "waInstall": {
        const app = CURATED_MAP.get(arg);
        if (!app) return true;
        installWebAppRecord({
          title: app.shortName || app.name,
          url: app.url,
          color: app.color,
          gradient: app.gradient,
          glyph: app.glyph,
          catalogId: app.id
        });
        return true;
      }
      case "waOpen": {
        const app = CURATED_MAP.get(arg);
        if (!app) return true;
        const installed = findInstalledByCatalog(app);
        if (!installed) {
          const res = installWebAppRecord({
            title: app.shortName || app.name,
            url: app.url,
            color: app.color,
            gradient: app.gradient,
            glyph: app.glyph,
            catalogId: app.id
          });
          if (res.ok) openWebAppByKey(res.key);
        } else {
          openWebAppByKey(installed.key);
        }
        return true;
      }
      case "waRemove": {
        const app = CURATED_MAP.get(arg);
        if (!app) return true;
        const installed = findInstalledByCatalog(app);
        if (installed) removeWebAppByKey(installed.key);
        return true;
      }
      case "waOpenKey": {
        openWebAppByKey(arg);
        return true;
      }
      case "waRemoveKey": {
        removeWebAppByKey(arg);
        return true;
      }
      case "waColor": {
        const idx = Number(arg);
        if (!Number.isInteger(idx) || idx < 0 || idx >= ACCENT_PALETTE.length) return true;
        const s = getState(w);
        s.waCustomColor = idx;
        if (w?.el && typeof $ === "function" && typeof $$ === "function") {
          const preview = $(".wa-preview-tile", w.el);
          if (preview) preview.style.background = ACCENT_PALETTE[idx].gradient;
          for (const btn of $$(".wa-swatch", w.el)) {
            const active = btn.dataset.do === "waColor:" + idx;
            btn.classList.toggle("picked", active);
            btn.setAttribute("aria-pressed", String(active));
            btn.innerHTML = active ? safeIcon("check", 12) : "";
          }
        }
        return true;
      }
      case "waCreateCustom": {
        createCustomWebApp(w);
        return true;
      }
      case "waEnableLive": {
        if (isClassroomMode()) {
          safeToast("当前处于课程练习模式，回到自由桌面后即可开启实时联网。");
          return true;
        }
        if (typeof dialog === "function") {
          dialog(
            "开启实时联网仿真？",
            "开启后，可直接运行程序坞中的网页应用，并在 Safari 地址栏访问真实 HTTPS 网站。你可随时在「系统设置 → 实时联网与硬件」中关闭。",
            "开启实时联网",
            () => {
              enableLiveAndRun();
              safeToast("已开启实时联网仿真");
            },
            null,
            "store"
          );
        } else {
          enableLiveAndRun();
        }
        return true;
      }
      case "waOpenStore": {
        openWebAppsStore();
        return true;
      }
      case "waSafariVisit": {
        const dial = SAFARI_DIAL_MAP.get(arg);
        if (!dial) return true;
        if (!isLiveEnabled()) {
          safeToast("请先开启实时联网仿真后再访问在线网站。");
          return true;
        }
        if (!isSimulatedOnline()) {
          safeToast("请先在控制中心开启无线局域网。");
          return true;
        }
        const targetWin = w?.app === "safari" ? w : (typeof launch === "function" ? launch("safari") : null);
        if (typeof changeOnline === "function" && !(typeof onlineWeb !== "undefined" && onlineWeb)) {
          changeOnline(true);
        }
        if (targetWin && typeof browse === "function") {
          browse(targetWin, dial.url);
        }
        safeSignal("safariQuickDial", dial.id);
        return true;
      }
      default:
        return false;
    }
  }

  function input(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input || "";
    const val = value === undefined && typeof field === "object" ? String(field?.value ?? "") : String(value ?? "");
    const s = getState(w);
    switch (key) {
      case "waSearch":
      case "products":
        filterCardsInPlace(w, val);
        return true;
      case "waCustomName":
        s.waCustomName = val;
        if (s.waCustomErr) {
          s.waCustomErr = "";
          updateCustomErrorDom(w, "");
        }
        return true;
      case "waCustomUrl":
        s.waCustomUrl = val;
        if (s.waCustomErr) {
          s.waCustomErr = "";
          updateCustomErrorDom(w, "");
        }
        return true;
      default:
        return false;
    }
  }

  // Allow pressing Enter inside the Custom Web App Creator inputs to install immediately
  if (typeof document !== "undefined") {
    document.addEventListener("keydown", e => {
      if (e.key !== "Enter" || e.isComposing) return;
      const el = e.target;
      if (!el?.matches?.('.wa-creator input[data-input="waCustomName"], .wa-creator input[data-input="waCustomUrl"]')) return;
      e.preventDefault();
      e.stopPropagation();
      const w = typeof getWin === "function" ? getWin(el) : null;
      createCustomWebApp(w);
    });
  }

  return {
    storeSection,
    command,
    input,
    safariLiveStartSection,
    safariResolveInput,
    searchUrl,
    // Expose internal helpers solely for diagnostics / unit checks via _webAppsPro
    catalog: CURATED_APPS,
    validateHttpsWebAppUrl
  };
})();

function webAppStoreSection(w) { return _webAppsPro.storeSection(w); }
function webAppsCommand(action, arg, w, el) { return _webAppsPro.command(action, arg, w, el); }
function webAppsInput(field, value, w) { return _webAppsPro.input(field, value, w); }
function safariLiveStartSection() { return _webAppsPro.safariLiveStartSection(); }
function safariResolveInput(raw) { return _webAppsPro.safariResolveInput(raw); }
function webAppSearchUrl(query) { return _webAppsPro.searchUrl(query); }
