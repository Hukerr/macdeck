"use strict";

const siriDefaultPrefs = {
  aiProvider: "openai",
  aiBaseUrl: "https://api.openai.com/v1/chat/completions",
  aiModel: "gpt-4o-mini",
  aiEnabled: false,
  aiAllowActions: true
};

const _siriPro = (() => {
  const API_KEY_STORAGE = "macdeck-ai-key";
  const MAX_HISTORY_MSGS = 24;
  const AI_CONTEXT_MSGS = 8;

  const AI_PROVIDERS = [
    {
      id: "openai",
      label: "OpenAI",
      url: "https://api.openai.com/v1/chat/completions",
      model: "gpt-4o-mini",
      needsKey: true,
      note: "OpenAI 官方 Chat Completions 接口"
    },
    {
      id: "deepseek",
      label: "DeepSeek",
      url: "https://api.deepseek.com/v1/chat/completions",
      model: "deepseek-chat",
      needsKey: true,
      note: "DeepSeek 官方兼容接口"
    },
    {
      id: "ollama",
      label: "本地 Ollama",
      url: "http://127.0.0.1:11434/v1/chat/completions",
      model: "qwen2.5:7b",
      needsKey: false,
      note: "连接本机 127.0.0.1:11434 Ollama 服务，无需 API 密钥"
    },
    {
      id: "custom",
      label: "自定义 OpenAI 兼容",
      url: "",
      model: "",
      needsKey: true,
      note: "任意支持 /v1/chat/completions 的 HTTPS 接口"
    }
  ];
  const VALID_PROVIDER_IDS = new Set(AI_PROVIDERS.map(item => item.id));

  const QUICK_CHIPS = [
    "切换深色模式",
    "分屏打开备忘录与 Safari",
    "查北京天气",
    "打开科学计算器",
    "Mac 怎么截图？",
    "帮我润色一段文案"
  ];

  const APP_ALIASES = [
    { id: "activity", label: "活动监视器", names: ["活动监视器", "activity monitor", "activity", "任务管理器", "进程监控"] },
    { id: "calculator", label: "计算器", names: ["科学计算器", "编程计算器", "程序员计算器", "数学笔记", "计算器", "calculator", "calc"] },
    { id: "safari", label: "Safari 浏览器", names: ["safari 浏览器", "safari", "浏览器"] },
    { id: "finder", label: "访达", names: ["访达", "finder", "资源管理器", "文件管理器"] },
    { id: "notes", label: "备忘录", names: ["备忘录", "notes", "笔记", "便签"] },
    { id: "mail", label: "邮件", names: ["邮件", "mail", "邮箱"] },
    { id: "terminal", label: "终端", names: ["终端", "terminal", "命令行", "shell", "zsh"] },
    { id: "weather", label: "天气", names: ["天气", "weather"] },
    { id: "maps", label: "地图", names: ["apple maps", "地图", "maps"] },
    { id: "news", label: "资讯与 RSS", names: ["资讯与 rss", "资讯", "新闻", "news", "rss"] },
    { id: "store", label: "App Store", names: ["app store", "应用商店", "商店", "store"] },
    { id: "settings", label: "系统设置", names: ["系统设置", "偏好设置", "控制面板", "settings", "设置"] },
    { id: "messages", label: "信息", names: ["信息", "imessage", "messages", "短信"] },
    { id: "photos", label: "照片", names: ["照片", "photos", "相册"] },
    { id: "calendar", label: "日历", names: ["日历", "calendar"] },
    { id: "reminders", label: "提醒事项", names: ["提醒事项", "reminders", "待办"] },
    { id: "text", label: "文本编辑", names: ["文本编辑", "textedit", "记事本"] },
    { id: "preview", label: "预览", names: ["预览", "preview"] },
    { id: "music", label: "音乐", names: ["apple music", "音乐", "music", "电台", "广播"] },
    { id: "contacts", label: "通讯录", names: ["通讯录", "contacts", "联系人"] },
    { id: "shortcuts", label: "快捷指令", names: ["快捷指令", "shortcuts"] },
    { id: "phone", label: "iPhone 镜像", names: ["iphone 镜像", "手机镜像", "iphone"] },
    { id: "class", label: "Mac 课堂", names: ["mac 课堂", "课堂", "教程"] },
    { id: "clock", label: "随行时钟", names: ["随行时钟", "时钟", "clock"] },
    { id: "units", label: "随行换算", names: ["随行换算", "单位换算"] },
    { id: "sketch", label: "随行画板", names: ["随行画板", "画板"] },
    { id: "sounds", label: "随行节拍器", names: ["随行节拍器", "节拍器"] }
  ];

  const SAFE_AI_APPS = new Set(APP_ALIASES.map(a => a.id));
  const SAFE_AI_TILES = new Set(["left", "right", "top", "bottom", "fill", "center", "reset", "full"]);
  const SAFE_AI_SETTINGS = new Set([
    "wifi", "bluetooth", "live", "siri", "general", "appearance", "access",
    "control", "dock", "display", "wall", "notifications", "sound", "focus",
    "battery", "privacy", "keyboard", "pad", "about", "storage", "update",
    "backup", "continuity", "loginItems"
  ]);

  const SETTINGS_PAGE_LABELS = {
    wifi: "无线局域网",
    bluetooth: "蓝牙",
    live: "实时联网与硬件",
    siri: "Apple 智能与 Siri",
    general: "通用",
    appearance: "外观",
    access: "辅助功能",
    control: "菜单栏",
    dock: "桌面与程序坞",
    display: "显示器",
    wall: "墙纸",
    notifications: "通知",
    sound: "声音",
    focus: "专注模式",
    battery: "电池",
    privacy: "隐私与安全性",
    keyboard: "键盘",
    pad: "触控板",
    about: "关于本机",
    storage: "储存空间",
    update: "软件更新",
    backup: "时间机器",
    continuity: "隔空投送与接力",
    loginItems: "登录项与扩展"
  };

  // Mirrors weather.js built-in city directory for instant offline/online Siri lookup
  const WEATHER_CITIES = [
    { id: "beijing", name: "北京", lat: 39.9042, lon: 116.4074, aliases: ["beijing", "bj", "peking"], base: 17, amp: 6, code: 1, hum: 42 },
    { id: "shanghai", name: "上海", lat: 31.2304, lon: 121.4737, aliases: ["shanghai", "sh"], base: 20, amp: 5, code: 2, hum: 64 },
    { id: "shenzhen", name: "深圳", lat: 22.5431, lon: 114.0579, aliases: ["shenzhen", "sz"], base: 26, amp: 4, code: 1, hum: 72 },
    { id: "tokyo", name: "东京", lat: 35.6762, lon: 139.6503, aliases: ["tokyo", "tyo"], base: 19, amp: 5, code: 0, hum: 54 },
    { id: "sf", name: "旧金山", lat: 37.7749, lon: -122.4194, aliases: ["san francisco", "sf"], base: 15, amp: 4, code: 2, hum: 68 },
    { id: "guangzhou", name: "广州", lat: 23.1291, lon: 113.2644, aliases: ["guangzhou", "gz"], base: 26, amp: 5, code: 2, hum: 74 },
    { id: "hangzhou", name: "杭州", lat: 30.2741, lon: 120.1551, aliases: ["hangzhou", "hz"], base: 20, amp: 6, code: 1, hum: 66 },
    { id: "chengdu", name: "成都", lat: 30.5728, lon: 104.0668, aliases: ["chengdu", "cd"], base: 19, amp: 5, code: 3, hum: 76 },
    { id: "chongqing", name: "重庆", lat: 29.563, lon: 106.5516, aliases: ["chongqing", "cq"], base: 21, amp: 5, code: 61, hum: 79 },
    { id: "wuhan", name: "武汉", lat: 30.5928, lon: 114.3055, aliases: ["wuhan", "wh"], base: 20, amp: 6, code: 2, hum: 68 },
    { id: "nanjing", name: "南京", lat: 32.0603, lon: 118.7969, aliases: ["nanjing", "nj"], base: 19, amp: 6, code: 1, hum: 60 },
    { id: "xian", name: "西安", lat: 34.3416, lon: 108.9398, aliases: ["xian", "xi'an"], base: 18, amp: 7, code: 1, hum: 48 },
    { id: "suzhou", name: "苏州", lat: 31.299, lon: 120.5853, aliases: ["suzhou"], base: 20, amp: 5, code: 2, hum: 65 },
    { id: "tianjin", name: "天津", lat: 39.3434, lon: 117.3616, aliases: ["tianjin"], base: 17, amp: 6, code: 0, hum: 46 },
    { id: "qingdao", name: "青岛", lat: 36.0671, lon: 120.3826, aliases: ["qingdao"], base: 16, amp: 4, code: 1, hum: 63 },
    { id: "xiamen", name: "厦门", lat: 24.4798, lon: 118.0894, aliases: ["xiamen"], base: 24, amp: 4, code: 0, hum: 70 },
    { id: "sanya", name: "三亚", lat: 18.2528, lon: 109.5119, aliases: ["sanya"], base: 29, amp: 3, code: 0, hum: 75 },
    { id: "harbin", name: "哈尔滨", lat: 45.8038, lon: 126.5349, aliases: ["harbin"], base: 5, amp: 7, code: 71, hum: 58 },
    { id: "hongkong", name: "香港", lat: 22.3193, lon: 114.1694, aliases: ["hong kong", "hk"], base: 26, amp: 4, code: 2, hum: 74 },
    { id: "taipei", name: "台北", lat: 25.033, lon: 121.5654, aliases: ["taipei"], base: 24, amp: 4, code: 61, hum: 78 },
    { id: "newyork", name: "纽约", lat: 40.7128, lon: -74.006, aliases: ["new york", "nyc"], base: 16, amp: 5, code: 1, hum: 56 },
    { id: "london", name: "伦敦", lat: 51.5072, lon: -0.1276, aliases: ["london"], base: 13, amp: 4, code: 61, hum: 78 },
    { id: "paris", name: "巴黎", lat: 48.8566, lon: 2.3522, aliases: ["paris"], base: 15, amp: 5, code: 2, hum: 64 },
    { id: "sydney", name: "悉尼", lat: -33.8688, lon: 151.2093, aliases: ["sydney"], base: 21, amp: 4, code: 0, hum: 60 },
    { id: "singapore", name: "新加坡", lat: 1.3521, lon: 103.8198, aliases: ["singapore"], base: 30, amp: 3, code: 95, hum: 82 },
    { id: "seoul", name: "首尔", lat: 37.5665, lon: 126.978, aliases: ["seoul"], base: 16, amp: 6, code: 1, hum: 52 },
    { id: "la", name: "洛杉矶", lat: 34.0522, lon: -118.2437, aliases: ["los angeles"], base: 22, amp: 5, code: 0, hum: 50 },
    { id: "zurich", name: "苏黎世", lat: 47.3769, lon: 8.5417, aliases: ["zurich"], base: 11, amp: 5, code: 71, hum: 69 }
  ];

  const WMO_LABELS = {
    0: "晴朗", 1: "大部晴朗", 2: "多云", 3: "阴天", 45: "有雾", 48: "冻雾",
    51: "小毛毛雨", 53: "毛毛雨", 55: "浓毛毛雨", 61: "小雨", 63: "中雨", 65: "大雨",
    71: "小雪", 73: "中雪", 75: "大雪", 80: "阵雨", 81: "强阵雨", 82: "暴雨",
    95: "雷阵雨", 96: "雷暴伴冰雹", 99: "强雷暴"
  };

  const WT_SAMPLE_TEXT =
    "大家好,这周末我们打算去湖边露营,麻烦帮我看一下行程安排合不合适。其实我觉得早上9点30分在东码头集合挺好的，大概需要准备相机,充电器,雨伞和三明治。如果以经确定参加的话，请尽快回复我，谢谢！";

  // Runtime state (persisted in memory for the session; API key strictly in localStorage)
  let siriOpen = false;
  let promptDraft = "";
  let busy = false;
  let msgSeq = 0;
  let orbSeq = 0;
  let messages = [];
  let topicsRegistered = false;
  let wtState = null;
  let wtRunSeq = 0;

  const aiTestState = {
    status: "idle", // idle | testing | ok | offline | classroom | error
    latencyMs: 0,
    detail: "",
    model: ""
  };

  // ==================== Safe Environment Helpers ====================

  function safeEsc(s) {
    if (typeof esc === "function") return esc(s);
    return String(s ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function safeIcon(name, size = 18) {
    if (typeof icon === "function") return icon(name, size);
    return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${name}"/></svg>`;
  }

  function safeButton(action, label, glyph = "", text = "", cls = "tool") {
    if (typeof button === "function") return button(action, label, glyph, text, cls);
    return `<button class="${cls}" data-do="${safeEsc(action)}" title="${safeEsc(label)}" aria-label="${safeEsc(label)}">${glyph ? safeIcon(glyph) : ""}${text}</button>`;
  }

  function safeSignal(name, a, b) {
    if (typeof signal === "function") signal(name, a, b);
  }

  function safeToast(msg) {
    if (typeof toast === "function") toast(msg);
  }

  function safeSave() {
    if (typeof save === "function") save();
  }

  function isClassroom() {
    if (typeof training !== "undefined" && training) return true;
    if (typeof challengeActive === "function" && challengeActive()) return true;
    return false;
  }

  function isLiveAllowed() {
    if (isClassroom()) return false;
    return typeof liveAllowed === "function" && !!liveAllowed();
  }

  function ensurePrefs() {
    if (typeof data === "undefined" || !data) return { ...siriDefaultPrefs };
    data.prefs ??= {};
    for (const [k, v] of Object.entries(siriDefaultPrefs)) {
      if (data.prefs[k] === undefined) data.prefs[k] = v;
    }
    // Gracefully migrate removed/unknown legacy provider IDs (e.g. from v14.1.0) without losing saved endpoints
    if (!VALID_PROVIDER_IDS.has(data.prefs.aiProvider)) {
      const savedUrl = String(data.prefs.aiBaseUrl || "").trim();
      const matched = savedUrl && AI_PROVIDERS.find(item => item.url && item.url === savedUrl);
      if (matched) {
        data.prefs.aiProvider = matched.id;
      } else if (savedUrl) {
        data.prefs.aiProvider = "custom";
      } else {
        data.prefs.aiProvider = siriDefaultPrefs.aiProvider;
        data.prefs.aiBaseUrl = siriDefaultPrefs.aiBaseUrl;
        if (!String(data.prefs.aiModel || "").trim()) data.prefs.aiModel = siriDefaultPrefs.aiModel;
      }
    }
    // Defensive scrub: never allow secret keys inside data.prefs
    if (Object.hasOwn(data.prefs, "aiApiKey")) delete data.prefs.aiApiKey;
    if (Object.hasOwn(data.prefs, "apiKey")) delete data.prefs.apiKey;
    return data.prefs;
  }

  function getApiKey() {
    try {
      if (typeof localStorage !== "undefined") {
        return String(localStorage.getItem(API_KEY_STORAGE) || "").replace(/[\r\n]/g, "").trim();
      }
    } catch {}
    return "";
  }

  function setApiKey(raw) {
    const clean = String(raw ?? "").replace(/[\r\n]/g, "").trim();
    try {
      if (typeof localStorage !== "undefined") {
        if (clean) localStorage.setItem(API_KEY_STORAGE, clean);
        else localStorage.removeItem(API_KEY_STORAGE);
      }
    } catch {}
    return clean;
  }

  function isLocalOllamaUrl(url) {
    const s = String(url || "").trim().toLowerCase();
    return /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(s);
  }

  function isValidAiUrl(url) {
    const s = String(url || "").trim();
    if (!s || s.length > 2048 || /[\s\r\n]/.test(s)) return false;
    if (/^https:\/\/[^/\s]+/i.test(s)) return true;
    return isLocalOllamaUrl(s);
  }

  function canUseAi() {
    const p = ensurePrefs();
    if (!p.aiEnabled) return false;
    if (!isLiveAllowed()) return false;
    if (!isValidAiUrl(p.aiBaseUrl)) return false;
    if (!String(p.aiModel || "").trim()) return false;
    if (!isLocalOllamaUrl(p.aiBaseUrl) && !getApiKey()) return false;
    return typeof liveRequest === "function";
  }

  function shortModelLabel(model) {
    const m = String(model || "").trim();
    if (!m) return "AI";
    return m.length > 18 ? m.slice(0, 17) + "…" : m;
  }

  function copyToClipboard(text) {
    const str = String(text ?? "");
    if (!str) return false;
    if (typeof recordClip === "function") {
      try { recordClip({ text: str }); } catch {}
    }
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(str).catch(() => {});
      }
    } catch {}
    return true;
  }

  function refreshSettingsViews() {
    if (typeof refreshSettings === "function") {
      refreshSettings();
      return;
    }
    if (typeof wins !== "undefined" && wins && typeof draw === "function") {
      for (const w of wins.values()) {
        if (w.app === "settings") draw(w);
      }
    }
  }

  function setPref(key, value) {
    const p = ensurePrefs();
    if (typeof updatePrefs === "function" && ["theme", "reduce", "iconMode", "volume", "muted", "focus", "lowPower", "liveNetwork", "night", "brightness"].includes(key)) {
      updatePrefs(key, value);
    } else {
      p[key] = value;
      safeSave();
    }
  }

  // ==================== Inline Tahoe Siri Orb SVG ====================

  function siriOrbSvg(size = 24) {
    const id = ++orbSeq;
    return `<svg class="siri-orb-svg" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">
      <defs>
        <radialGradient id="siriOrbBase_${id}" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stop-color="#8bf3ff"/>
          <stop offset="38%" stop-color="#6b8cff"/>
          <stop offset="72%" stop-color="#c85bff"/>
          <stop offset="100%" stop-color="#ff6b9d"/>
        </radialGradient>
        <radialGradient id="siriOrbGlow_${id}" cx="72%" cy="74%" r="64%">
          <stop offset="0%" stop-color="#ffad5c" stop-opacity=".92"/>
          <stop offset="55%" stop-color="#e356d8" stop-opacity=".35"/>
          <stop offset="100%" stop-color="#39d0ff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="14.5" fill="url(#siriOrbBase_${id})"/>
      <circle cx="16" cy="16" r="14.5" fill="url(#siriOrbGlow_${id})"/>
      <ellipse cx="13" cy="11.5" rx="7.5" ry="4.5" fill="#ffffff" fill-opacity=".36" transform="rotate(-24 13 11.5)"/>
      <path d="M8.5 17.5C11.5 11.5 20.5 11.5 23.5 17.5C20.5 22 11.5 22 8.5 17.5Z" fill="#ffffff" fill-opacity=".22"/>
    </svg>`;
  }

  // ==================== Safe Recursive-Descent Math Evaluator ====================

  function tokenizeMath(expr) {
    const tokens = [];
    let i = 0;
    const n = expr.length;
    while (i < n) {
      const ch = expr[i];
      if (ch === " " || ch === "\t") {
        i++;
        continue;
      }
      if ((ch >= "0" && ch <= "9") || ch === ".") {
        let start = i;
        let dotCount = 0;
        while (i < n && ((expr[i] >= "0" && expr[i] <= "9") || expr[i] === ".")) {
          if (expr[i] === ".") dotCount++;
          if (dotCount > 1) return null;
          i++;
        }
        const raw = expr.slice(start, i);
        if (raw === ".") return null;
        const val = Number(raw);
        if (!Number.isFinite(val)) return null;
        tokens.push({ type: "num", value: val });
        continue;
      }
      if ("+-*/^()%".includes(ch)) {
        tokens.push({ type: "op", value: ch });
        i++;
        continue;
      }
      return null;
    }
    return tokens;
  }

  function evaluateSafeMath(rawInput) {
    let cleaned = String(rawInput || "")
      .replace(/^(?:请|帮我)?\s*(?:计算|算一下|算一算|求值|算出|calculate|calc|compute|what(?:'s|\s+is))\s*[:：]?\s*/i, "")
      .replace(/\s*(?:等于多少|是多少|等于几|等于|\?+|？+|=+)\s*$/g, "")
      .replace(/[×xX·]/g, "*")
      .replace(/[÷]/g, "/")
      .replace(/[−–—]/g, "-")
      .replace(/[（]/g, "(")
      .replace(/[）]/g, ")")
      .replace(/\*\*/g, "^")
      .replace(/,/g, "")
      .trim();

    if (!cleaned || cleaned.length > 120) return null;
    // Must contain at least one digit and one operator (avoid treating bare numbers like "16" as math)
    if (!/\d/.test(cleaned) || !/[+\-*/^%]/.test(cleaned)) return null;
    if (!/^[\d.+\-*/^()%\s]+$/.test(cleaned)) return null;

    const tokens = tokenizeMath(cleaned);
    if (!tokens || !tokens.length) return null;

    let pos = 0;
    let divZero = false;
    let depth = 0;

    function peek() {
      return tokens[pos] || null;
    }
    function consume() {
      return tokens[pos++] || null;
    }

    function parseExpr() {
      let left = parseTerm();
      if (left === null) return null;
      while (peek() && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const right = parseTerm();
        if (right === null) return null;
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseTerm() {
      let left = parseUnary();
      if (left === null) return null;
      while (peek() && (peek().value === "*" || peek().value === "/")) {
        const op = consume().value;
        const right = parseUnary();
        if (right === null) return null;
        if (op === "/") {
          if (right === 0) {
            divZero = true;
            return null;
          }
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek() && (peek().value === "+" || peek().value === "-")) {
        const op = consume().value;
        const val = parseUnary();
        if (val === null) return null;
        return op === "-" ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (base === null) return null;
      if (peek() && peek().value === "^") {
        consume();
        const exp = parseUnary();
        if (exp === null) return null;
        if (Math.abs(exp) > 1000) return null;
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      if (val === null) return null;
      while (peek() && peek().value === "%") {
        consume();
        val = val / 100;
      }
      return val;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) return null;
      if (tok.type === "num") {
        consume();
        return tok.value;
      }
      if (tok.type === "op" && tok.value === "(") {
        if (++depth > 32) return null;
        consume();
        const inner = parseExpr();
        depth--;
        if (inner === null || !peek() || peek().value !== ")") return null;
        consume();
        return inner;
      }
      return null;
    }

    const result = parseExpr();
    if (divZero) return { expression: cleaned, error: "除数不能为 0。" };
    if (result === null || pos !== tokens.length || !Number.isFinite(result)) return null;

    const cleanVal = Math.abs(result) < 1e-14 ? 0 : Number(result.toPrecision(12));
    return { expression: cleaned, value: cleanVal, formatted: String(cleanVal) };
  }

  // ==================== Weather Helper (Reads Weather State / Cache) ====================

  function findWeatherCity(text) {
    const low = text.toLowerCase();
    const userCities = Array.isArray(data?.weatherCities) ? data.weatherCities : [];
    for (const c of userCities) {
      if (c.name && text.includes(c.name)) return c;
    }
    for (const c of WEATHER_CITIES) {
      if (text.includes(c.name)) return c;
      if (c.aliases.some(a => low.includes(a))) return c;
    }
    const selId = data?.weatherSelected || userCities[0]?.id || "beijing";
    return userCities.find(c => c.id === selId)
      || WEATHER_CITIES.find(c => c.id === selId)
      || WEATHER_CITIES[0];
  }

  function readCityWeatherSnapshot(city) {
    const unit = data?.prefs?.tempUnit === "F" ? "F" : "C";
    const fmt = c => `${unit === "F" ? Math.round(c * 9 / 5 + 32) : Math.round(c)}°${unit}`;
    const key = `${Number(city.lat).toFixed(2)},${Number(city.lon).toFixed(2)}`;
    const cached = data?.liveCache?.weather?.[key];
    if (isLiveAllowed() && cached?.weather?.current) {
      const w = cached.weather;
      return {
        cityName: city.name,
        cityId: city.id,
        temp: fmt(w.current.temp),
        high: fmt(w.high ?? w.current.temp + 3),
        low: fmt(w.low ?? w.current.temp - 3),
        condition: WMO_LABELS[w.current.code] || "晴朗",
        humidity: w.current.humidity ?? 50,
        live: true
      };
    }
    const dir = WEATHER_CITIES.find(c => c.id === city.id || c.name === city.name) || WEATHER_CITIES[0];
    const now = new Date();
    const hemi = dir.lat >= 0 ? 1 : -1;
    const seasonShift = Math.round(Math.sin((now.getMonth() - 3) / 12 * Math.PI * 2) * 5 * hemi);
    const hour = now.getHours();
    const diurnal = Math.round(Math.sin((hour - 9) / 24 * Math.PI * 2) * dir.amp);
    const cur = dir.base + seasonShift + diurnal;
    const hi = Math.max(cur, dir.base + seasonShift + dir.amp);
    const lo = Math.min(cur, dir.base + seasonShift - dir.amp);
    return {
      cityName: city.name,
      cityId: city.id,
      temp: fmt(cur),
      high: fmt(hi),
      low: fmt(lo),
      condition: WMO_LABELS[dir.code] || "大部晴朗",
      humidity: dir.hum,
      live: false
    };
  }

  function openWeatherForCity(city) {
    if (typeof launch !== "function") return;
    if (typeof appInfo !== "undefined" && !appInfo.weather) return;
    const w = launch("weather");
    if (typeof weatherCommand === "function" && city?.id) {
      const exists = Array.isArray(data?.weatherCities) && data.weatherCities.some(c => c.id === city.id);
      if (exists) weatherCommand("weatherSelectCity", city.id, w);
      else weatherCommand("weatherAddCity", "dir@" + city.id, w);
    }
  }

  // ==================== Shortcut & Windows Guide Search ====================

  const SHORTCUT_SYNONYMS = [
    ["截图", ["截屏", "截全屏", "screenshot", "capture", "snip"]],
    ["截屏", ["截图", "截全屏", "screenshot"]],
    ["改名", ["重命名", "重新命名", "rename", "f2"]],
    ["剪切", ["移动文件", "ctrl+x", "搬家"]],
    ["复制", ["拷贝", "copy", "ctrl+c"]],
    ["删除", ["废纸篓", "回收站", "delete"]],
    ["退出", ["关闭应用", "alt+f4", "强制退出"]],
    ["强制退出", ["任务管理器", "卡住", "无响应", "ctrl+shift+esc"]],
    ["切换", ["alt+tab", "切换应用", "切换窗口"]],
    ["搜索", ["聚焦", "spotlight", "查找", "win+s"]],
    ["分屏", ["平铺", "左右", "贴靠", "win+z"]],
    ["预览", ["快速查看", "空格", "quicklook"]],
    ["剪贴板", ["win+v", "复制记录", "剪贴板历史"]],
    ["打印", ["pdf", "ctrl+p"]],
    ["隐藏", ["最小化", "显示桌面"]]
  ];

  function searchShortcutsAndGuide(query) {
    const raw = String(query || "").trim();
    const compact = raw
      .toLowerCase()
      .replace(/^(?:请问|帮我查|查一下|查询|怎么|如何|mac\s*上?|macos\s*上?|在\s*mac\s*上?)\s*/gi, "")
      .replace(/[？?！!。，,、\s]+/g, " ")
      .trim();

    const tokens = new Set();
    for (const part of compact.split(" ").filter(Boolean)) {
      const clean = part
        .replace(/^(?:怎么|如何|怎样|快捷键|按键|怎么按|按什么|是什么|在哪|在哪里|how|to|shortcut|key|mac|on)$/g, "")
        .replace(/(?:快捷键|怎么按|怎么用|怎么做|怎么弄|是什么|在哪|在哪里|吗|呢)$/g, "");
      if (clean.length >= 2) tokens.add(clean);
      else if (part.length >= 2) tokens.add(part);
    }
    // Extract Chinese 2+ char topic chunks if sentence has no spaces
    const zhChunks = compact.match(/[\u4e00-\u9fff]{2,}|[a-z0-9+]+/g) || [];
    for (const c of zhChunks) {
      const stripped = c
        .replace(/^(?:请问|帮我查|查一下|怎么|如何|怎样|在mac上|在mac|mac怎么)/g, "")
        .replace(/(?:的快捷键|快捷键|怎么按|怎么做|怎么用|是什么|方法|操作)$/g, "");
      if (stripped.length >= 2) tokens.add(stripped);
      // Also check embedded known roots
      for (const [root] of SHORTCUT_SYNONYMS) {
        if (c.includes(root)) tokens.add(root);
      }
    }

    // Expand synonyms
    const expanded = new Set(tokens);
    for (const tok of tokens) {
      for (const [k, syns] of SHORTCUT_SYNONYMS) {
        if (tok.includes(k) || syns.some(s => tok.includes(s))) {
          expanded.add(k);
          for (const s of syns) expanded.add(s);
        }
      }
    }

    const terms = [...expanded].filter(t => t.length >= 2 && !["mac", "macos", "windows", "怎么", "如何", "什么", "快捷键"].includes(t));
    const guideHits = [];
    const shortcutHits = [];

    if (typeof windowsGuide !== "undefined" && Array.isArray(windowsGuide)) {
      for (const item of windowsGuide) {
        const hay = `${item.task} ${item.keywords || ""} ${item.windows} ${item.mac} ${item.here} ${item.why || ""}`.toLowerCase();
        let score = 0;
        for (const t of terms) {
          if (item.task.toLowerCase().includes(t)) score += 5;
          else if ((item.keywords || "").toLowerCase().includes(t)) score += 4;
          else if (hay.includes(t)) score += 2;
        }
        if (score > 0) {
          guideHits.push({
            score,
            task: item.task,
            mac: item.mac,
            here: item.here,
            windows: item.windows,
            why: item.why,
            lesson: item.lesson // 1-based lesson number
          });
        }
      }
      guideHits.sort((a, b) => b.score - a.score);
    }

    if (typeof shortcuts !== "undefined" && Array.isArray(shortcuts)) {
      for (const row of shortcuts) {
        const [action, mac, win] = row;
        const hay = `${action} ${mac} ${win}`.toLowerCase();
        let score = 0;
        for (const t of terms) {
          if (String(action).toLowerCase().includes(t)) score += 4;
          else if (hay.includes(t)) score += 2;
        }
        if (score > 0) {
          shortcutHits.push({ score, action, mac, win });
        }
      }
      shortcutHits.sort((a, b) => b.score - a.score);
    }

    return {
      guideHits: guideHits.slice(0, 2),
      shortcutHits: shortcutHits.slice(0, 3)
    };
  }

  // ==================== App Detection Helpers ====================

  function findMentionedApps(text) {
    const low = text.toLowerCase();
    const found = [];
    for (const entry of APP_ALIASES) {
      let bestPos = Infinity;
      let matchedAlias = "";
      for (const alias of entry.names) {
        const idx = low.indexOf(alias);
        if (idx >= 0 && idx < bestPos) {
          bestPos = idx;
          matchedAlias = alias;
        }
      }
      if (bestPos < Infinity) {
        found.push({ id: entry.id, label: entry.label, pos: bestPos, alias: matchedAlias });
      }
    }
    found.sort((a, b) => a.pos - b.pos);
    // Deduplicate by app id
    const seen = new Set();
    return found.filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }

  function safeLaunchApp(appId, params = {}) {
    if (typeof launch !== "function") return null;
    if (typeof appInfo !== "undefined" && !appInfo[appId]) return null;
    return launch(appId, params);
  }

  function splitTwoApps(appA, appB) {
    const wA = safeLaunchApp(appA);
    const wB = safeLaunchApp(appB);
    if (!wA || !wB) return false;
    if (typeof layout === "function") {
      wA.mode = "";
      wB.mode = "";
      layout("left", wA);
      layout("right", wB);
    } else {
      wA.mode = "left";
      wB.mode = "right";
      if (typeof arrange === "function") arrange();
      safeSave();
    }
    return true;
  }

  function openSettingsTarget(page) {
    if (typeof openSettingsPage === "function") {
      const existing = typeof recent === "function" ? recent("settings") : null;
      openSettingsPage(existing, page);
      return true;
    }
    if (typeof launch === "function") {
      launch("settings", { page });
      return true;
    }
    return false;
  }

  // ==================== Engine 1: Local Intent Router ====================

  function parseAndRunLocalIntent(rawText) {
    const text = String(rawText || "").trim();
    const low = text.toLowerCase();

    // 1. Writing Tools intent
    if (/(?:润色|校对|改写|写作工具|帮我写|摘要这段|提取要点|总结这段|writing\s*tools|proofread|rewrite|polish)/i.test(text)) {
      const colonMatch = text.match(/(?:润色|校对|改写|摘要|总结|提取要点|proofread|rewrite|polish)[^：:]*[：:]\s*([\s\S]+)$/i);
      const inlineText = colonMatch?.[1]?.trim() || "";
      const activeCtx = detectActiveEditorContext();
      const targetText = inlineText || activeCtx.text || WT_SAMPLE_TEXT;
      const sourceLabel = inlineText ? "Siri" : activeCtx.text ? activeCtx.source : "Siri 示例";
      const onApply = inlineText ? null : activeCtx.onApply;
      openWritingTools(sourceLabel, targetText, onApply);
      safeSignal("siriIntent", "writing-tools", sourceLabel);
      return {
        matched: true,
        intent: "writing-tools",
        text: `已打开 Apple Intelligence「写作工具」（来源：${sourceLabel}），可一键校对、改写、生成摘要或提取要点。`,
        pills: ["已打开写作工具"],
        actions: [{ do: "siriOpenWritingTools", label: "再次打开写作工具", glyph: "pen-line" }]
      };
    }

    // 2. Direct Lesson Jump (e.g. "打开第 16 课" / "lesson 12")
    const lessonMatch = text.match(/(?:打开|进入|开始|学习|跳到|去)?\s*第\s*(\d{1,3})\s*课|(?:open|start)?\s*lesson\s*#?\s*(\d{1,3})\b/i);
    if (lessonMatch) {
      const num = Number(lessonMatch[1] || lessonMatch[2]);
      const total = typeof lessons !== "undefined" && Array.isArray(lessons) ? lessons.length : 168;
      if (num >= 1 && num <= total) {
        const idx = num - 1;
        const lessonTitle = typeof lessons !== "undefined" && lessons[idx] ? lessons[idx][1] : `第 ${num} 课`;
        if (typeof classAction === "function") classAction("lesson", String(idx));
        else if (typeof beginLesson === "function") beginLesson(idx);
        safeSignal("siriIntent", "lesson", num);
        return {
          matched: true,
          intent: "lesson",
          text: `正在进入第 ${num} 课「${lessonTitle}」。`,
          pills: [`已打开第 ${num} 课`],
          actions: [{ do: `siriLesson:${idx}`, label: `重新进入第 ${num} 课`, glyph: "graduation-cap" }]
        };
      }
      return {
        matched: true,
        intent: "lesson-invalid",
        text: `Mac 课堂共有 ${total} 节互动课程，请输入 1 到 ${total} 之间的课程序号。`,
        actions: [{ do: "learn:catalog", label: "打开课程目录", glyph: "book-open" }]
      };
    }

    // 3. Split screen & Window management
    if (/(?:分屏|并排|左右分屏|split\s+screen|side\s*by\s*side|\bsplit\b)/i.test(text)) {
      const apps = findMentionedApps(text);
      if (apps.length >= 2) {
        const ok = splitTwoApps(apps[0].id, apps[1].id);
        safeSignal("siriIntent", "split", `${apps[0].id}+${apps[1].id}`);
        return {
          matched: true,
          intent: "split",
          text: ok
            ? `已将「${apps[0].label}」放在左半屏，「${apps[1].label}」放在右半屏。`
            : `暂时无法分屏打开「${apps[0].label}」与「${apps[1].label}」（请确认这两个应用已安装）。`,
          pills: ok ? [`左右分屏：${apps[0].label} ｜ ${apps[1].label}`] : []
        };
      }
      if (apps.length === 1) {
        const w = safeLaunchApp(apps[0].id);
        if (w && typeof layout === "function") layout("left", w);
        safeSignal("siriIntent", "tile", "left");
        return {
          matched: true,
          intent: "tile",
          text: `已将「${apps[0].label}」移到左半屏。你可以再说一个应用名称来拼贴右侧。`,
          pills: [`左半屏：${apps[0].label}`]
        };
      }
      if (typeof front !== "undefined" && front && typeof layout === "function") {
        layout("left", front);
        safeSignal("siriIntent", "tile", "left");
        return {
          matched: true,
          intent: "tile",
          text: "已将当前窗口平铺到左半屏。",
          pills: ["窗口已移至左半屏"]
        };
      }
    }

    if (/(?:左半屏|右半屏|填充屏幕|窗口填充|居中窗口|窗口居中)/i.test(text)) {
      const mode = /右半屏/.test(text) ? "right" : /左半屏/.test(text) ? "left" : /居中/.test(text) ? "center" : "fill";
      const label = { left: "左半屏", right: "右半屏", center: "居中", fill: "填充屏幕" }[mode];
      const apps = findMentionedApps(text);
      const targetWin = apps.length ? safeLaunchApp(apps[0].id) : (typeof front !== "undefined" ? front : null);
      if (targetWin && typeof layout === "function") {
        layout(mode, targetWin);
        safeSignal("siriIntent", "tile", mode);
        return { matched: true, intent: "tile", text: `已将窗口调整为「${label}」。`, pills: [`窗口布局：${label}`] };
      }
      return { matched: true, intent: "tile", text: "当前没有可调整的活动窗口，先打开一个应用再试吧。" };
    }

    if (/(?:显示桌面|回到桌面|peek|show\s*desktop)/i.test(text)) {
      if (typeof toggleDesktop === "function") toggleDesktop();
      else if (typeof route === "function") route("desktop");
      safeSignal("siriIntent", "desktop");
      return {
        matched: true,
        intent: "desktop",
        text: "已切换显示桌面。",
        pills: ["显示桌面"]
      };
    }

    if (/(?:最小化全部|全部最小化|收起所有窗口|minimize\s*all)/i.test(text)) {
      let count = 0;
      if (typeof wins !== "undefined" && wins && typeof minWin === "function") {
        const list = [...wins.values()].filter(w => !w.min && !w.hidden);
        for (const w of list) {
          minWin(w);
          count++;
        }
      } else if (typeof route === "function") {
        route("minAll");
      }
      safeSignal("siriIntent", "minimize-all", count);
      return {
        matched: true,
        intent: "minimize-all",
        text: count > 0 ? `已将 ${count} 个窗口全部最小化到程序坞。` : "当前没有需要最小化的窗口。",
        pills: [count > 0 ? `已最小化 ${count} 个窗口` : "桌面已整洁"]
      };
    }

    // 4. Safe Math Evaluation (check before generic queries!)
    const mathRes = evaluateSafeMath(text);
    if (mathRes) {
      safeSignal("siriIntent", "math", mathRes.formatted || "error");
      if (mathRes.error) {
        return {
          matched: true,
          intent: "math",
          text: `算式「${mathRes.expression}」无法计算：${mathRes.error}`
        };
      }
      return {
        matched: true,
        intent: "math",
        text: "已为你算出结果：",
        card: {
          kind: "math",
          expression: mathRes.expression,
          result: mathRes.formatted
        },
        copyText: mathRes.formatted
      };
    }

    // 5. Appearance (Theme, Reduce Motion, Icon Tone)
    if (/(?:深色图标|暗色图标|dark\s*icons?)/i.test(text)) {
      setPref("iconMode", "dark");
      safeSignal("siriIntent", "iconMode", "dark");
      return { matched: true, intent: "appearance", text: "已将桌面与应用图标切换为「深色」外观。", pills: ["图标外观：深色"] };
    }
    if (/(?:透明图标|液态玻璃图标|清透图标|clear\s*icons?|glass\s*icons?)/i.test(text)) {
      setPref("iconMode", "clear");
      safeSignal("siriIntent", "iconMode", "clear");
      return { matched: true, intent: "appearance", text: "已切换为 macOS Tahoe「透明」液态玻璃图标。", pills: ["图标外观：透明"] };
    }
    if (/(?:默认图标|恢复图标|default\s*icons?)/i.test(text)) {
      setPref("iconMode", "default");
      safeSignal("siriIntent", "iconMode", "default");
      return { matched: true, intent: "appearance", text: "已恢复默认应用图标外观。", pills: ["图标外观：默认"] };
    }
    if (/(?:色调图标|tinted\s*icons?)/i.test(text)) {
      setPref("iconMode", "tint");
      safeSignal("siriIntent", "iconMode", "tint");
      return { matched: true, intent: "appearance", text: "已切换为「色调」应用图标。", pills: ["图标外观：色调"] };
    }
    if (/(?:减弱动态效果|减弱动效|关闭动画|reduce\s*motion)/i.test(text)) {
      const turnOff = /(?:关闭|取消|禁用|恢复|disable|off)/.test(low) && !/关闭动画/.test(text);
      const next = turnOff ? false : /(?:开启|打开|启用|enable|on|关闭动画)/.test(low) ? true : !data?.prefs?.reduce;
      setPref("reduce", next);
      safeSignal("siriIntent", "reduce", next);
      return {
        matched: true,
        intent: "appearance",
        text: next ? "已开启「减弱动态效果」，界面动效与边缘光晕将保持静态。" : "已关闭「减弱动态效果」，恢复流畅液态玻璃动效。",
        pills: [`减弱动态效果：${next ? "已开启" : "已关闭"}`]
      };
    }
    if (/(?:深色模式|暗黑模式|夜间模式|深色外观|dark\s*mode|dark\s*theme)/i.test(text)) {
      const turnOff = /(?:关闭|退出|取消|disable|off)/.test(low);
      const mode = turnOff ? "light" : "dark";
      setPref("theme", mode);
      safeSignal("siriIntent", "theme", mode);
      return {
        matched: true,
        intent: "appearance",
        text: mode === "dark" ? "已切换至深色模式。" : "已退出深色模式，切回浅色外观。",
        pills: [`外观：${mode === "dark" ? "深色模式" : "浅色模式"}`]
      };
    }
    if (/(?:浅色模式|亮色模式|日间模式|浅色外观|light\s*mode|light\s*theme)/i.test(text)) {
      setPref("theme", "light");
      safeSignal("siriIntent", "theme", "light");
      return { matched: true, intent: "appearance", text: "已切换至浅色模式。", pills: ["外观：浅色模式"] };
    }
    if (/(?:自动模式|自动外观|跟随系统|auto\s*mode|auto\s*theme)/i.test(text)) {
      setPref("theme", "auto");
      safeSignal("siriIntent", "theme", "auto");
      return { matched: true, intent: "appearance", text: "已将外观设为「自动」，将随系统深浅主题切换。", pills: ["外观：自动"] };
    }

    // 6. System & Prefs (Volume/Mute, DND/Focus, Night Shift, Low Power, Live Network, Settings pages)
    if (/(?:取消静音|解除静音|恢复声音|unmute)/i.test(text)) {
      setPref("muted", false);
      safeSignal("siriIntent", "mute", false);
      return { matched: true, intent: "system", text: `已取消静音，当前音量 ${data?.prefs?.volume ?? 60}%。`, pills: ["已取消静音"] };
    }
    if (/(?:静音|\bmute\b)/i.test(text)) {
      setPref("muted", true);
      safeSignal("siriIntent", "mute", true);
      return { matched: true, intent: "system", text: "已将系统声音静音。", pills: ["已静音"] };
    }
    if (/(?:音量|声音|volume)/i.test(text)) {
      const numMatch = text.match(/(\d{1,3})\s*%?/);
      const cur = Number(data?.prefs?.volume ?? 60);
      let next = cur;
      if (numMatch) {
        next = Math.max(0, Math.min(100, Number(numMatch[1])));
      } else if (/(?:大|高|加|增|提高|调大|最大|up|louder|max)/i.test(text)) {
        next = /(?:最大|拉满|max)/i.test(text) ? 100 : Math.min(100, cur + 15);
      } else if (/(?:小|低|减|降|调小|最小|down|quieter|min)/i.test(text)) {
        next = /(?:最小|min)/i.test(text) ? 0 : Math.max(0, cur - 15);
      }
      setPref("volume", next);
      safeSignal("siriIntent", "volume", next);
      return { matched: true, intent: "system", text: `已将输出音量调整为 ${next}%。`, pills: [`音量：${next}%`] };
    }

    if (/(?:勿扰模式|勿扰|免打扰|专注模式|do\s*not\s*disturb|\bdnd\b)/i.test(text)) {
      const wantOff = /(?:关闭|取消|结束|退出|disable|off)/i.test(text);
      const wantOn = /(?:开启|打开|启用|进入|enable|on)/i.test(text);
      const next = wantOff ? false : wantOn ? true : !data?.prefs?.focus;
      if (next) {
        if (typeof switchFocus === "function") {
          if (!data?.prefs?.focus || data?.prefs?.focusMode !== "quiet") switchFocus("quiet", "toggle");
        } else {
          setPref("focus", true);
        }
      } else {
        setPref("focus", false);
      }
      safeSignal("siriIntent", "focus", next);
      return {
        matched: true,
        intent: "system",
        text: next ? "已开启「勿扰模式」，通知横幅将暂时静音。" : "已关闭专注模式，恢复正常通知提醒。",
        pills: [`勿扰模式：${next ? "已开启" : "已关闭"}`]
      };
    }

    if (/(?:夜览|护眼模式|night\s*shift)/i.test(text)) {
      const p = ensurePrefs();
      const wantOff = /(?:关闭|取消|disable|off)/i.test(text);
      const wantOn = /(?:开启|打开|启用|enable|on)/i.test(text);
      const next = wantOff ? false : wantOn ? true : !p.night;
      const until = typeof nextNightChange === "function" ? nextNightChange(p, new Date()) : Date.now() + 12 * 3600000;
      p.nightOverride = { on: next, until };
      p.night = next;
      if (typeof applyDisplay === "function") applyDisplay();
      refreshSettingsViews();
      safeSave();
      safeSignal("nightChanged", next);
      safeSignal("siriIntent", "night", next);
      return {
        matched: true,
        intent: "system",
        text: next ? "已开启「夜览」，屏幕色温已调暖以减少蓝光。" : "已关闭「夜览」，屏幕色温恢复正常。",
        pills: [`夜览：${next ? "已开启" : "已关闭"}`]
      };
    }

    if (/(?:低电量模式|省电模式|节能模式|low\s*power)/i.test(text)) {
      const wantOff = /(?:关闭|取消|disable|off)/i.test(text);
      const next = wantOff ? "never" : "always";
      setPref("lowPower", next);
      safeSignal("siriIntent", "lowPower", next);
      return {
        matched: true,
        intent: "system",
        text: next === "always" ? "已开启「低电量模式」，屏幕亮度已略微降低以延长续航。" : "已关闭「低电量模式」。",
        pills: [`低电量模式：${next === "always" ? "已开启" : "已关闭"}`]
      };
    }

    if (/(?:实时联网|联网仿真|联网模式|在线模式|live\s*network)/i.test(text)) {
      if (isClassroom()) {
        return {
          matched: true,
          intent: "system",
          text: "当前处于课堂练习或实战沙盒，为确保 100% 离线确定性，无法开启实时联网。",
          pills: ["课堂沙盒保护中"]
        };
      }
      const wantOff = /(?:关闭|断开|禁用|disable|off)/i.test(text);
      const wantOn = /(?:开启|打开|启用|enable|on)/i.test(text);
      const next = wantOff ? false : wantOn ? true : !data?.prefs?.liveNetwork;
      setPref("liveNetwork", next);
      if (typeof syncHostBridge === "function") syncHostBridge();
      refreshSettingsViews();
      safeSignal("siriIntent", "liveNetwork", next);
      return {
        matched: true,
        intent: "system",
        text: next ? "已开启「实时联网仿真」，Safari、天气、终端网络工具与 AI 引擎现可访问网络。" : "已关闭「实时联网仿真」，切回纯离线模式。",
        pills: [`实时联网：${next ? "已开启" : "已关闭"}`],
        actions: [{ do: "siriGoSettings:live", label: "打开实时联网设置", glyph: "globe" }]
      };
    }

    // Specific Settings sub-pages
    if (/(?:隐私与安全性|隐私设置|安全性设置|gatekeeper|防火墙|privacy)/i.test(text)) {
      openSettingsTarget("privacy");
      safeSignal("siriIntent", "settings", "privacy");
      return { matched: true, intent: "settings", text: "已打开「系统设置 → 隐私与安全性」。", pills: ["隐私与安全性"] };
    }
    if (/(?:储存空间|存储空间|磁盘空间|清理空间|storage)/i.test(text)) {
      openSettingsTarget("storage");
      safeSignal("siriIntent", "settings", "storage");
      return { matched: true, intent: "settings", text: "已打开「系统设置 → 通用 → 储存空间」。", pills: ["储存空间"] };
    }
    if (/(?:登录项|开机启动|自启动|login\s*items)/i.test(text)) {
      openSettingsTarget("loginItems");
      safeSignal("siriIntent", "settings", "loginItems");
      return { matched: true, intent: "settings", text: "已打开「系统设置 → 通用 → 登录项与扩展」。", pills: ["登录项与扩展"] };
    }
    if (/(?:软件更新|检查更新|系统更新|software\s*update)/i.test(text)) {
      openSettingsTarget("update");
      safeSignal("siriIntent", "settings", "update");
      return { matched: true, intent: "settings", text: "已打开「系统设置 → 通用 → 软件更新」。", pills: ["软件更新"] };
    }
    if (/(?:时间机器|time\s*machine)/i.test(text)) {
      if (/(?:浏览|打开|进入)/.test(text) && typeof launch === "function") {
        launch("time");
      } else {
        openSettingsTarget("backup");
      }
      safeSignal("siriIntent", "settings", "backup");
      return { matched: true, intent: "settings", text: "已打开「时间机器」。", pills: ["时间机器"] };
    }
    if (/(?:siri\s*设置|apple\s*智能设置|ai\s*设置|配置\s*ai|配置模型)/i.test(text)) {
      openSettingsTarget("siri");
      safeSignal("siriIntent", "settings", "siri");
      return { matched: true, intent: "settings", text: "已打开「系统设置 → Apple 智能与 Siri」。", pills: ["Apple 智能与 Siri"] };
    }

    // 7. Weather query (read city weather + open Weather app)
    if (/(?:天气|气温|温度|下雨|下雪|weather|forecast)/i.test(text)) {
      const city = findWeatherCity(text);
      const snap = readCityWeatherSnapshot(city);
      openWeatherForCity(city);
      safeSignal("siriIntent", "weather", snap.cityName);
      return {
        matched: true,
        intent: "weather",
        text: `${snap.cityName}当前${snap.condition}，气温 ${snap.temp}（最高 ${snap.high} / 最低 ${snap.low}），已同步打开天气应用。`,
        card: { kind: "weather", ...snap }
      };
    }

    // 8. Current time & date
    if (/(?:现在几点|当前时间|几点了|今天几号|今天星期几|今天周几|what\s*time|current\s*time|today'?s?\s*date)/i.test(text)) {
      const now = new Date();
      const dNames = typeof dayNames === "string" ? dayNames : "日一二三四五六";
      const timeStr = now.toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: !!data?.prefs?.clock12
      });
      const dateStr = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 星期${dNames[now.getDay()]}`;
      safeSignal("siriIntent", "time");
      return {
        matched: true,
        intent: "time",
        text: `现在是 ${dateStr} ${timeStr}。`,
        card: { kind: "time", time: timeStr, date: dateStr }
      };
    }

    // 9. Specialized Calculator Modes (科学计算器 / 编程计算器 / 数学笔记)
    if (/(?:科学计算器|scientific\s*calc)/i.test(text)) {
      const w = safeLaunchApp("calculator");
      if (w && typeof calculatorProCommand === "function") calculatorProCommand("calcMode", "scientific", w);
      safeSignal("siriIntent", "calcMode", "scientific");
      return { matched: true, intent: "launch", text: "已打开计算器并切换至「科学」模式（⌘2）。", pills: ["科学计算器"] };
    }
    if (/(?:编程计算器|程序员计算器|programmer\s*calc)/i.test(text)) {
      const w = safeLaunchApp("calculator");
      if (w && typeof calculatorProCommand === "function") calculatorProCommand("calcMode", "programmer", w);
      safeSignal("siriIntent", "calcMode", "programmer");
      return { matched: true, intent: "launch", text: "已打开计算器并切换至「编程器」模式（⌘3）。", pills: ["编程器计算器"] };
    }
    if (/(?:数学笔记|math\s*notes)/i.test(text)) {
      const w = safeLaunchApp("calculator");
      if (w && typeof calculatorProCommand === "function") calculatorProCommand("calcMode", "notes", w);
      safeSignal("siriIntent", "calcMode", "notes");
      return { matched: true, intent: "launch", text: "已打开计算器并切换至「数学笔记」模式（⌘4）。", pills: ["数学笔记"] };
    }

    // 10. Shortcut & Windows Guide Q&A (check before generic launch when phrasing is a question!)
    const isQuestion = /(?:怎么|如何|怎样|快捷键|按什么|按哪|对照|相当于|区别|教学|教程|how\s+to|shortcut|hotkey|\?|？)/i.test(text);
    if (isQuestion) {
      const { guideHits, shortcutHits } = searchShortcutsAndGuide(text);
      if (guideHits.length || shortcutHits.length) {
        safeSignal("siriIntent", "shortcut", text.slice(0, 24));
        const top = guideHits[0];
        const summaryText = top
          ? `在 Mac 上「${top.task}」使用 ${top.mac}（在 MacDeck 练习室按 ${top.here}）。${top.why || ""}`
          : `为你找到 ${shortcutHits.length} 条相关 Mac 快捷键：`;
        return {
          matched: true,
          intent: "shortcut",
          text: summaryText,
          card: {
            kind: "shortcuts",
            guideHits,
            shortcutHits
          }
        };
      }
    }

    // 11. Generic App Launch (e.g. "打开 Safari", "启动终端", "open notes")
    if (/(?:打开|启动|运行|进入|切换到|帮我开|open|launch|start)/i.test(text)) {
      const apps = findMentionedApps(text);
      if (apps.length) {
        const target = apps[0];
        const win = safeLaunchApp(target.id);
        safeSignal("siriIntent", "launch", target.id);
        if (win || (typeof appInfo !== "undefined" && appInfo[target.id])) {
          return {
            matched: true,
            intent: "launch",
            text: `已为你打开「${target.label}」。`,
            pills: [`已打开：${target.label}`]
          };
        }
        return {
          matched: true,
          intent: "launch",
          text: `「${target.label}」当前尚未启用或未安装。`
        };
      }
    }

    // 12. Secondary Shortcut Search (even without explicit "怎么/快捷键" phrasing, e.g. "Alt+Tab", "截屏", "强制退出")
    const fallbackShortcuts = searchShortcutsAndGuide(text);
    if (fallbackShortcuts.guideHits.length && fallbackShortcuts.guideHits[0].score >= 4) {
      const top = fallbackShortcuts.guideHits[0];
      safeSignal("siriIntent", "shortcut", top.task);
      return {
        matched: true,
        intent: "shortcut",
        text: `「${top.task}」：Mac 上按 ${top.mac}（练习室按 ${top.here}）。${top.why || ""}`,
        card: {
          kind: "shortcuts",
          guideHits: fallbackShortcuts.guideHits,
          shortcutHits: fallbackShortcuts.shortcutHits
        }
      };
    }

    return { matched: false };
  }

  // ==================== Engine 2: Optional OpenAI-Compatible AI Engine ====================

  function buildSiriSystemPrompt() {
    const p = ensurePrefs();
    const allow = !!p.aiAllowActions;
    const base = [
      "你是运行在 MacDeck（Windows 上的 macOS Tahoe 桌面模拟器）中的 Siri & Apple Intelligence 助手。",
      "请用简洁、自然、准确的中文回答（如果用户使用英文则用英文回答）。不要输出冗长客套话。"
    ];
    if (allow) {
      base.push(
        "当用户请求执行桌面操作时，你可以在回复末尾单独一行附加一个或多个受控指令标签（仅允许以下白名单格式）：",
        "- [MACDECK_ACTION: theme:dark] 或 theme:light 或 theme:auto",
        "- [MACDECK_ACTION: launch:<appId>]（可选 appId：finder, safari, notes, mail, terminal, activity, calculator, weather, maps, news, store, settings, messages, photos, calendar, reminders, text, preview, music, contacts, shortcuts, phone, class）",
        "- [MACDECK_ACTION: split:<app1>,<app2>]（左右分屏打开两个应用）",
        "- [MACDECK_ACTION: tile:<left|right|fill|center|reset|full>]",
        "- [MACDECK_ACTION: settings:<page>]（可选 page：appearance, dock, display, sound, focus, battery, privacy, storage, update, backup, loginItems, live, siri, wifi, bluetooth, keyboard）",
        "- [MACDECK_ACTION: focus:<on|off|quiet|work|personal>]",
        "仅在用户明确要求改变界面、打开应用或调整设置时才输出 [MACDECK_ACTION: ...]，普通问答无需输出。"
      );
    }
    return base.join("\n");
  }

  function buildAiRequestPayload(chatMessages, options = {}) {
    const p = ensurePrefs();
    const url = String(options.url ?? p.aiBaseUrl ?? "").trim();
    const model = String(options.model ?? p.aiModel ?? "").trim();
    const apiKey = options.apiKey !== undefined ? String(options.apiKey) : getApiKey();
    const body = {
      model,
      messages: chatMessages,
      temperature: options.temperature ?? 0.5,
      max_tokens: options.maxTokens ?? 700
    };
    return {
      url,
      apiKey,
      body,
      allowLocalOllama: true
    };
  }

  function extractAiContent(res) {
    if (!res || res.ok === false) {
      return { ok: false, error: res?.error || "AI 请求失败。", offline: !!res?.offline, classroom: !!res?.classroom };
    }
    const box = res.data && typeof res.data === "object" ? res.data : res;
    const status = Number(box.status ?? res.status ?? 200);
    const rawBody = typeof box.body === "string" ? box.body : (typeof res.body === "string" ? res.body : "");
    let parsed = null;
    if (rawBody) {
      try {
        parsed = JSON.parse(rawBody);
      } catch {
        parsed = null;
      }
    } else if (box.choices) {
      parsed = box;
    }

    if (status < 200 || status >= 300) {
      const apiErr = parsed?.error?.message || parsed?.message || box.statusText || `HTTP ${status}`;
      return { ok: false, status, error: `AI 接口返回错误（${status}）：${String(apiErr).slice(0, 140)}` };
    }

    const choice = parsed?.choices?.[0];
    let content = choice?.message?.content ?? choice?.text ?? "";
    if (Array.isArray(content)) {
      content = content.map(part => (typeof part === "string" ? part : part?.text || "")).join("");
    }
    content = String(content || "").trim();
    if (!content) {
      return { ok: false, status, error: "AI 接口返回内容为空，请检查模型名称与接口地址。" };
    }
    return {
      ok: true,
      status,
      content,
      ms: Number(box.ms ?? res.ms ?? 0),
      model: String(parsed?.model || ensurePrefs().aiModel || "")
    };
  }

  async function requestAiCompletion(chatMessages, options = {}) {
    if (!isLiveAllowed()) {
      return {
        ok: false,
        offline: true,
        classroom: isClassroom(),
        error: isClassroom()
          ? "当前处于课堂沙盒保护模式，AI 联网请求已暂停。"
          : "实时联网仿真尚未开启。"
      };
    }
    if (typeof liveRequest !== "function") {
      return { ok: false, offline: true, error: "当前环境不支持原生联网桥接。" };
    }
    const payload = buildAiRequestPayload(chatMessages, options);
    if (!isValidAiUrl(payload.url)) {
      return { ok: false, error: "AI 接口地址无效（外部服务必须使用 https://，本机仅支持 127.0.0.1 / localhost）。" };
    }
    if (!payload.body.model) {
      return { ok: false, error: "请先填写模型名称（Model）。" };
    }
    if (!isLocalOllamaUrl(payload.url) && !payload.apiKey) {
      return { ok: false, error: "未配置 API 密钥。" };
    }
    try {
      const res = await liveRequest("ai", JSON.stringify(payload), options.timeoutMs || 45000);
      return extractAiContent(res);
    } catch {
      return { ok: false, error: "发起 AI 请求时发生异常。" };
    }
  }

  function executeSafeAiAction(rawCmd) {
    const cmd = String(rawCmd || "").trim();
    const colon = cmd.indexOf(":");
    if (colon <= 0) return null;
    const kind = cmd.slice(0, colon).trim().toLowerCase();
    const arg = cmd.slice(colon + 1).trim();

    if (kind === "theme" && ["light", "dark", "auto"].includes(arg)) {
      setPref("theme", arg);
      safeSignal("siriAiAction", `theme:${arg}`);
      return `外观已切换为${{ light: "浅色", dark: "深色", auto: "自动" }[arg]}模式`;
    }
    if (kind === "launch" && SAFE_AI_APPS.has(arg)) {
      const w = safeLaunchApp(arg);
      if (!w && typeof appInfo !== "undefined" && !appInfo[arg]) return null;
      safeSignal("siriAiAction", `launch:${arg}`);
      const label = APP_ALIASES.find(a => a.id === arg)?.label || arg;
      return `已打开 ${label}`;
    }
    if (kind === "split") {
      const parts = arg.split(",").map(s => s.trim().toLowerCase()).filter(Boolean);
      if (parts.length === 2 && SAFE_AI_APPS.has(parts[0]) && SAFE_AI_APPS.has(parts[1])) {
        if (splitTwoApps(parts[0], parts[1])) {
          safeSignal("siriAiAction", `split:${parts[0]},${parts[1]}`);
          const lA = APP_ALIASES.find(a => a.id === parts[0])?.label || parts[0];
          const lB = APP_ALIASES.find(a => a.id === parts[1])?.label || parts[1];
          return `已分屏打开 ${lA} ｜ ${lB}`;
        }
      }
      return null;
    }
    if (kind === "tile" && SAFE_AI_TILES.has(arg)) {
      if (typeof front !== "undefined" && front && typeof layout === "function") {
        layout(arg === "reset" ? "" : arg, front);
        safeSignal("siriAiAction", `tile:${arg}`);
        return `窗口布局：${arg}`;
      }
      return null;
    }
    if (kind === "settings" && SAFE_AI_SETTINGS.has(arg)) {
      if (openSettingsTarget(arg)) {
        safeSignal("siriAiAction", `settings:${arg}`);
        return `已打开设置：${SETTINGS_PAGE_LABELS[arg] || arg}`;
      }
      return null;
    }
    if (kind === "focus") {
      if (arg === "off") {
        setPref("focus", false);
        safeSignal("siriAiAction", "focus:off");
        return "已关闭专注模式";
      }
      const mode = ["quiet", "work", "personal"].includes(arg) ? arg : "quiet";
      if (arg === "on" || ["quiet", "work", "personal"].includes(arg)) {
        if (typeof switchFocus === "function") {
          if (!data?.prefs?.focus || data?.prefs?.focusMode !== mode) switchFocus(mode, "toggle");
        } else {
          setPref("focus", true);
        }
        safeSignal("siriAiAction", `focus:${mode}`);
        return `已开启专注模式（${{ quiet: "勿扰模式", work: "工作", personal: "个人" }[mode]}）`;
      }
    }
    return null;
  }

  function processAiActions(rawContent) {
    const p = ensurePrefs();
    const pills = [];
    const cleaned = String(rawContent || "").replace(/\[MACDECK_ACTION:\s*([a-zA-Z0-9_:,\-\s]+?)\s*\]/g, (_, inner) => {
      if (p.aiAllowActions) {
        const doneLabel = executeSafeAiAction(inner);
        if (doneLabel) pills.push(doneLabel);
      }
      return "";
    }).replace(/\n{3,}/g, "\n\n").trim();
    return { text: cleaned, pills };
  }

  // ==================== Dual-Engine Query Orchestrator ====================

  function pushMessage(msg) {
    const entry = { id: ++msgSeq, ts: Date.now(), ...msg };
    messages.push(entry);
    if (messages.length > MAX_HISTORY_MSGS) {
      messages.splice(0, messages.length - MAX_HISTORY_MSGS);
    }
    return entry;
  }

  async function submitSiriPrompt(overrideText) {
    const inp = getPanelEl()?.querySelector?.('[data-input="siriPrompt"]');
    const raw = String(overrideText !== undefined ? overrideText : (promptDraft || inp?.value || "")).trim();
    if (!raw || busy) return null;

    promptDraft = "";
    if (inp) inp.value = "";

    pushMessage({ role: "user", text: raw });

    // Decide engine: AI Engine when configured & allowed; otherwise Engine 1 Local Intent Router
    if (!canUseAi()) {
      const localRes = parseAndRunLocalIntent(raw);
      if (localRes.matched) {
        const reply = pushMessage({
          role: "assistant",
          engine: "local",
          text: localRes.text,
          pills: localRes.pills || [],
          card: localRes.card || null,
          actions: localRes.actions || [],
          copyText: localRes.copyText || ""
        });
        safeSignal("siriQuery", "local", localRes.intent);
        renderSiriPanel();
        return reply;
      }

      const fallbackReply = pushMessage({
        role: "assistant",
        engine: "local",
        text: "本地智能引擎暂未识别到具体桌面指令。你可以让我切换深色模式、左右分屏、查天气、算数学表达式、查 Mac 快捷键、直达第 N 课或润色文案；若需开放式 AI 对话，可在「系统设置 → Apple 智能与 Siri」中开启 AI 增强引擎。",
        actions: [
          { do: "siriOpenSettings", label: "配置 AI 增强引擎", glyph: "settings" },
          { do: "learn:keys", label: "快捷键速查", glyph: "keyboard" }
        ]
      });
      safeSignal("siriQuery", "local", "help");
      renderSiriPanel();
      return fallbackReply;
    }

    // Engine 2: OpenAI-compatible AI request with graceful local fallback
    busy = true;
    const pendingMsg = pushMessage({ role: "assistant", engine: "ai", loading: true, text: "" });
    renderSiriPanel();

    const recentHistory = messages
      .filter(m => !m.loading && m.id !== pendingMsg.id && m.text)
      .slice(-AI_CONTEXT_MSGS)
      .map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));

    const chatPayload = [{ role: "system", content: buildSiriSystemPrompt() }, ...recentHistory];
    const aiRes = await requestAiCompletion(chatPayload, { timeoutMs: 45000 });
    busy = false;

    const idx = messages.findIndex(m => m.id === pendingMsg.id);
    if (idx < 0) {
      // Conversation was cleared mid-flight
      renderSiriPanel();
      return null;
    }

    if (aiRes.ok) {
      const processed = processAiActions(aiRes.content);
      messages[idx] = {
        ...pendingMsg,
        loading: false,
        engine: "ai",
        model: aiRes.model || ensurePrefs().aiModel,
        text: processed.text || "已完成操作。",
        pills: processed.pills
      };
      safeSignal("siriQuery", "ai", processed.pills.length ? "action" : "chat");
      renderSiriPanel();
      return messages[idx];
    }

    // Graceful fallback to Local Engine on AI failure!
    const localFallback = parseAndRunLocalIntent(raw);
    if (localFallback.matched) {
      messages[idx] = {
        ...pendingMsg,
        loading: false,
        engine: "fallback",
        text: localFallback.text,
        note: `AI 暂不可用（${aiRes.error}），已由本地智能引擎完成。`,
        pills: localFallback.pills || [],
        card: localFallback.card || null,
        actions: localFallback.actions || [],
        copyText: localFallback.copyText || ""
      };
      safeSignal("siriQuery", "fallback", localFallback.intent);
    } else {
      messages[idx] = {
        ...pendingMsg,
        loading: false,
        engine: "fallback",
        text: `AI 引擎请求未成功：${aiRes.error}`,
        note: "你可以检查接口地址、模型名称与 API 密钥，或继续使用本地指令（如深色模式、分屏、天气、算式、快捷键查询）。",
        actions: [{ do: "siriOpenSettings", label: "检查 AI 设置", glyph: "settings" }]
      };
      safeSignal("siriQuery", "fallback", "error");
    }
    renderSiriPanel();
    return messages[idx];
  }

  // ==================== Apple Intelligence Writing Tools ====================

  function runLocalWritingTool(sourceText, mode = "proofread", tone = "formal") {
    const raw = String(sourceText ?? "");
    const trimmed = raw.trim();
    if (!trimmed) {
      return { text: "", summary: "请输入或粘贴需要处理的文本。", changes: 0 };
    }

    const hasCjk = /[\u4e00-\u9fff]/.test(trimmed);

    function proofreadText(input) {
      let out = input.replace(/\r\n/g, "\n");
      let changes = 0;
      const track = (next) => {
        if (next !== out) {
          changes++;
          out = next;
        }
      };

      // Trim trailing whitespace per line and collapse excessive blank lines
      track(out.split("\n").map(line => line.replace(/[ \t]+$/g, "").replace(/[ \t]{2,}/g, " ")).join("\n"));
      track(out.replace(/\n{3,}/g, "\n\n"));

      // Protect URLs during punctuation fixes
      const urls = [];
      out = out.replace(/https?:\/\/[^\s]+/gi, m => {
        urls.push(m);
        return `__URL_${urls.length - 1}__`;
      });

      if (hasCjk) {
        // Replace half-width punctuation adjacent to CJK characters (preserve hh:mm and decimals)
        track(out.replace(/([\u4e00-\u9fff])\s*,\s*/g, "$1，"));
        track(out.replace(/([\u4e00-\u9fff])\s*;\s*/g, "$1；"));
        track(out.replace(/([\u4e00-\u9fff])\s*\?\s*/g, "$1？"));
        track(out.replace(/([\u4e00-\u9fff])\s*!\s*/g, "$1！"));
        track(out.replace(/([\u4e00-\u9fff])\s*:\s*(?!\/\/)/g, "$1："));
        // Deduplicate repeated Chinese punctuation
        track(out.replace(/([，。！？；：、])\1+/g, "$1"));
        // Clean CJK-Latin/number spacing
        track(out.replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, "$1 $2"));
        track(out.replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, "$1 $2"));
        // Common Chinese typos / duplicate particles
        const zhFixes = [
          [/的的/g, "的"],
          [/在在/g, "在"],
          [/以经/g, "已经"],
          [/因该/g, "应该"],
          [/即然/g, "既然"],
          [/做为/g, "作为"],
          [/帐号/g, "账号"],
          [/登陆账号/g, "登录账号"],
          [/帐单/g, "账单"],
          [/按装/g, "安装"],
          [/象素/g, "像素"]
        ];
        for (const [re, rep] of zhFixes) track(out.replace(re, rep));
      } else {
        // English proofreading rules
        const enFixes = [
          [/\bteh\b/gi, "the"],
          [/\brecieve\b/gi, "receive"],
          [/\bseperate\b/gi, "separate"],
          [/\boccured\b/gi, "occurred"],
          [/\bdefinately\b/gi, "definitely"],
          [/\buntill\b/gi, "until"],
          [/\bi\b/g, "I"],
          [/\s+([,.;!?])/g, "$1"],
          [/([,.;!?])([A-Za-z])/g, "$1 $2"]
        ];
        for (const [re, rep] of enFixes) track(out.replace(re, rep));
        // Capitalize start of sentences
        track(out.replace(/(^|[.!?]\s+|\n)([a-z])/g, (_, pre, ch) => pre + ch.toUpperCase()));
      }

      // Restore URLs
      out = out.replace(/__URL_(\d+)__/g, (_, i) => urls[Number(i)] || "");

      // Ensure ending punctuation on single prose block if missing
      if (out.length > 8 && !/[。！？.!?…：:；;）)\]"'」】]$/.test(out)) {
        track(out + (hasCjk ? "。" : "."));
      }

      return {
        text: out.trim(),
        changes,
        summary: changes > 0 ? `已完成校对，优化 ${changes} 处标点、空格或用词细节。` : "文本已很规范，未发现明显错别字或格式问题。"
      };
    }

    if (mode === "proofread") {
      return proofreadText(trimmed);
    }

    const base = proofreadText(trimmed).text;

    if (mode === "rewrite") {
      let out = base;
      if (tone === "formal") {
        if (hasCjk) {
          const rules = [
            [/大家好[，,]?/g, "各位好："],
            [/你好呀[！!]?/g, "您好："],
            [/你好[！!]?/g, "您好，"],
            [/麻烦帮我看一下/g, "烦请审阅"],
            [/帮我看一下/g, "烦请审阅"],
            [/打算/g, "计划"],
            [/其实我觉得/g, "建议"],
            [/我觉得/g, "建议"],
            [/挺好的/g, "较为合适"],
            [/搞定/g, "完成"],
            [/大概需要/g, "预计需"],
            [/大概/g, "约"],
            [/的话[，,]?/g, "，"],
            [/尽快回复我/g, "于方便时尽早回复确认"],
            [/能不能/g, "可否"],
            [/谢谢[！!]?/g, "感谢您的支持与配合。"]
          ];
          for (const [re, rep] of rules) out = out.replace(re, rep);
          out = out.replace(/！/g, "。").replace(/([，。！？；：])\1+/g, "$1");
        } else {
          const rules = [
            [/\bhey\b|\bhi\b/gi, "Hello"],
            [/\bcan't\b/gi, "cannot"],
            [/\bwon't\b/gi, "will not"],
            [/\bdon't\b/gi, "do not"],
            [/\bASAP\b/gi, "at your earliest convenience"],
            [/\bthanks\b/gi, "Thank you"],
            [/\bgonna\b/gi, "going to"],
            [/\bkinda\b/gi, "somewhat"]
          ];
          for (const [re, rep] of rules) out = out.replace(re, rep);
        }
        return { text: out, summary: "已按「专业」语气润色，表达更严谨清晰。", changes: 1 };
      }

      if (tone === "friendly") {
        if (hasCjk) {
          const rules = [
            [/各位好[：:]?/g, "大家好呀！"],
            [/您好[：:，,]?/g, "你好呀，"],
            [/烦请审阅/g, "方便的话帮忙看看"],
            [/预计需/g, "大概需要"],
            [/必须/g, "建议尽量"],
            [/请立即/g, "方便的话可以尽快"],
            [/感谢您的支持与配合[。.]?/g, "非常感谢大家！"]
          ];
          for (const [re, rep] of rules) out = out.replace(re, rep);
          if (!/你好|大家好|嗨/.test(out.slice(0, 8))) out = "你好呀！" + out;
          if (!/谢谢|感谢|随时告诉我|开心/.test(out.slice(-16))) out = out.replace(/[。.]$/, "") + "，有任何想法随时告诉我哦！";
        } else {
          out = out
            .replace(/^Hello[,:]?\s*/i, "Hi there! ")
            .replace(/\bat your earliest convenience\b/gi, "whenever you get a chance");
          if (!/^(?:hi|hey|hello)/i.test(out)) out = "Hi there! " + out;
          if (!/thanks|let me know|cheers/i.test(out.slice(-30))) out += " Feel free to let me know what you think!";
        }
        return { text: out, summary: "已按「友好」语气改写，读起来更亲切自然。", changes: 1 };
      }

      // concise
      if (hasCjk) {
        const rules = [
          [/其实(?:我)?(?:觉得|认为)?/g, ""],
          [/事实上[，,]?/g, ""],
          [/基本上来说[，,]?/g, ""],
          [/麻烦帮我看一下/g, "请确认"],
          [/进行一个/g, ""],
          [/的话[，,]?/g, "，"],
          [/我们打算/g, "计划"],
          [/大概需要/g, "需"],
          [/非常非常/g, "很"],
          [/如果已经确定参加[，,]?/g, "确认参加"],
          [/请尽快回复我[，,]?谢谢[！!。]?/g, "请尽快回复。"]
        ];
        for (const [re, rep] of rules) out = out.replace(re, rep);
        out = out.replace(/^[，、；]+/, "").replace(/([，。！？；：])\1+/g, "$1").trim();
      } else {
        const rules = [
          [/\bin order to\b/gi, "to"],
          [/\bdue to the fact that\b/gi, "because"],
          [/\b(?:basically|actually|really|just|very)\s+/gi, ""],
          [/\s{2,}/g, " "]
        ];
        for (const [re, rep] of rules) out = out.replace(re, rep);
        out = out.trim();
      }
      return {
        text: out,
        summary: `已按「简洁」风格精简（${[...trimmed].length} 字 → ${[...out].length} 字）。`,
        changes: 1
      };
    }

    // Sentence segmentation for summarize & keypoints (Chinese needs no trailing space after 。！？; English requires whitespace after .!? to preserve v14.1 / decimals)
    const rawSentences = base
      .split(/(?<=[。！？])\s*|(?<=[.!?])\s+|\n+/)
      .map(s => s.trim())
      .filter(Boolean);

    if (mode === "summarize") {
      if (rawSentences.length <= 1) {
        const single = base.length > 90 ? base.slice(0, 86).replace(/[，,；;、\s]+$/, "") + "…" : base;
        return { text: `摘要：${single}`, summary: "已提炼核心摘要。", changes: 1 };
      }
      const scored = rawSentences.map((s, idx) => {
        let score = 0;
        if (idx === 0) score += 3.2;
        if (idx === rawSentences.length - 1) score += 1.4;
        if (/\d/.test(s)) score += 2.0;
        if (/(?:计划|打算|安排|集合|需要|准备|建议|决定|目标|总结|确认|时间|地点|plan|schedule|need|goal|summary)/i.test(s)) score += 2.4;
        score += Math.min(2, s.length / 28);
        return { s, idx, score };
      });
      const takeCount = rawSentences.length >= 5 ? 3 : rawSentences.length >= 3 ? 2 : 1;
      const picked = scored
        .sort((a, b) => b.score - a.score)
        .slice(0, takeCount)
        .sort((a, b) => a.idx - b.idx)
        .map(item => item.s);
      const out = picked.join(hasCjk ? "" : " ");
      return {
        text: out,
        summary: `已从 ${rawSentences.length} 句中提炼 ${picked.length} 句核心摘要（${[...trimmed].length} 字 → ${[...out].length} 字）。`,
        changes: 1
      };
    }

    // keypoints
    const items = [];
    const seen = new Set();
    const candidates = rawSentences.length >= 2
      ? rawSentences
      : base.split(/[；;，,]/).map(s => s.trim()).filter(s => s.length >= 4);

    for (const seg of candidates) {
      const clean = seg
        .replace(/^(?:[-•*·\d]+[.)、\s]*|首先[，,]?|其次[，,]?|另外[，,]?|此外[，,]?|最后[，,]?|其实[，,]?|大家好[，,：:]?|各位好[，,：:]?)/, "")
        .replace(/[。！!；;，,]+$/, "")
        .trim();
      if (clean.length < 3) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      items.push("• " + clean);
      if (items.length >= 6) break;
    }
    const out = items.length ? items.join("\n") : "• " + base;
    return {
      text: out,
      summary: `已提取 ${items.length || 1} 条结构化要点。`,
      changes: 1
    };
  }

  function buildWritingToolsPrompt(mode, tone) {
    if (mode === "proofread") {
      return "你是 Apple Intelligence 写作工具。请校对用户提供的文本，修正错别字、语法、标点与中英文排版空格，保持原意不变。仅输出校对后的最终文本，不要添加任何解释或前缀。";
    }
    if (mode === "rewrite") {
      const toneDesc = {
        formal: "专业、正式、得体且条理清晰",
        friendly: "友好、温暖、自然且有亲和力",
        concise: "高度简洁、去除冗余但完整保留所有关键信息"
      }[tone] || "专业清晰";
      return `你是 Apple Intelligence 写作工具。请将用户文本改写为「${toneDesc}」风格。保持原语言与核心信息，仅输出改写后的文本，不要添加说明。`;
    }
    if (mode === "summarize") {
      return "你是 Apple Intelligence 写作工具。请将用户文本提炼为一段精炼准确的摘要（1-3 句话）。仅输出摘要正文，不要添加标题或解释。";
    }
    return "你是 Apple Intelligence 写作工具。请将用户文本整理为 3-6 条清晰的结构化要点，每行以「• 」开头。仅输出要点列表，不要添加多余说明。";
  }

  function detectActiveEditorContext(preferredApp) {
    const targetWin = (() => {
      if (preferredApp && typeof wins !== "undefined" && wins) {
        if (typeof front !== "undefined" && front?.app === preferredApp) return front;
        if (typeof recent === "function") return recent(preferredApp);
      }
      if (typeof front !== "undefined" && front && ["notes", "mail", "text"].includes(front.app)) return front;
      return null;
    })();

    if (!targetWin) return { source: "写作工具", text: "", onApply: null };

    if (targetWin.app === "notes") {
      const note = Array.isArray(data?.notes) ? data.notes.find(n => n.id === targetWin.state?.note) : null;
      if (!note || note.deleted) return { source: "备忘录", text: "", onApply: null };
      const editor = targetWin.el?.querySelector?.(".editor");
      let selected = "";
      let selStart = 0;
      let selEnd = 0;
      let hasSelection = false;
      if (editor && editor.tagName === "TEXTAREA" && editor.selectionStart !== editor.selectionEnd) {
        selStart = editor.selectionStart;
        selEnd = editor.selectionEnd;
        selected = editor.value.slice(selStart, selEnd);
        hasSelection = !!selected.trim();
      }
      const initial = hasSelection ? selected : note.body;
      return {
        source: "备忘录",
        text: initial,
        onApply(newText) {
          if (hasSelection) {
            note.body = note.body.slice(0, selStart) + newText + note.body.slice(selEnd);
          } else {
            note.body = newText;
          }
          delete note.rich;
          note.time = Date.now();
          if (typeof draw === "function") draw(targetWin);
          if (typeof drawWidgets === "function") drawWidgets();
          safeSave();
          safeSignal("write", "notes", note.id);
        }
      };
    }

    if (targetWin.app === "mail" && targetWin.state?.compose) {
      const area = targetWin.el?.querySelector?.(".compose textarea");
      if (!area) return { source: "邮件", text: "", onApply: null };
      const hasSelection = area.selectionStart !== area.selectionEnd && !!area.value.slice(area.selectionStart, area.selectionEnd).trim();
      const selStart = area.selectionStart;
      const selEnd = area.selectionEnd;
      const initial = hasSelection ? area.value.slice(selStart, selEnd) : area.value;
      return {
        source: "邮件",
        text: initial,
        onApply(newText) {
          area.value = hasSelection
            ? area.value.slice(0, selStart) + newText + area.value.slice(selEnd)
            : newText;
          if (typeof storeMailDraft === "function") storeMailDraft(targetWin);
          safeSave();
        }
      };
    }

    if (targetWin.app === "text") {
      const file = data?.files?.[targetWin.state?.file];
      const locked = !!file?.locked;
      const editor = targetWin.el?.querySelector?.(".editor");
      const currentBody = targetWin.state?.body ?? file?.text ?? "";
      let hasSelection = false;
      let selStart = 0;
      let selEnd = 0;
      let initial = currentBody;
      if (editor && editor.tagName === "TEXTAREA" && editor.selectionStart !== editor.selectionEnd) {
        selStart = editor.selectionStart;
        selEnd = editor.selectionEnd;
        const sel = editor.value.slice(selStart, selEnd);
        if (sel.trim()) {
          hasSelection = true;
          initial = sel;
        }
      }
      return {
        source: "文本编辑",
        text: initial,
        onApply: locked
          ? null
          : function applyToText(newText) {
              const updated = hasSelection
                ? currentBody.slice(0, selStart) + newText + currentBody.slice(selEnd)
                : newText;
              targetWin.state.body = updated;
              delete targetWin.state.rich;
              if (file) {
                file.text = updated;
                delete file.rich;
                file.date = Date.now();
              }
              if (typeof draw === "function") draw(targetWin);
              safeSave();
              safeSignal("write", "text");
            }
      };
    }

    return { source: "写作工具", text: "", onApply: null };
  }

  function normalizeSourceLabel(source) {
    if (!source) return "写作工具";
    if (typeof source === "object") {
      const app = source.app || "";
      if (source.label) return String(source.label);
      return ({ notes: "备忘录", mail: "邮件", text: "文本编辑", siri: "Siri" })[app] || "写作工具";
    }
    const key = String(source).trim();
    return ({ notes: "备忘录", mail: "邮件", text: "文本编辑", siri: "Siri" })[key.toLowerCase()] || key;
  }

  async function runWritingToolsTransform() {
    if (!wtState) return null;
    const seq = ++wtRunSeq;
    const text = String(wtState.sourceText || "");
    const { mode, tone } = wtState;

    if (!text.trim()) {
      wtState.loading = false;
      wtState.result = "";
      wtState.engine = "local";
      wtState.summary = "请在左侧输入或粘贴文本，再选择校对、改写、摘要或提取要点。";
      patchWritingToolsResultUI();
      return wtState.result;
    }

    if (canUseAi()) {
      wtState.loading = true;
      wtState.engine = "ai";
      wtState.summary = `正在使用 ${ensurePrefs().aiModel} 处理文本…`;
      patchWritingToolsResultUI();

      const aiRes = await requestAiCompletion(
        [
          { role: "system", content: buildWritingToolsPrompt(mode, tone) },
          { role: "user", content: text }
        ],
        { temperature: mode === "proofread" ? 0.2 : 0.6, maxTokens: 900, timeoutMs: 45000 }
      );
      if (!wtState || seq !== wtRunSeq) return null;

      if (aiRes.ok) {
        wtState.loading = false;
        wtState.result = aiRes.content;
        wtState.engine = "ai";
        wtState.summary = `已由 AI 增强（${aiRes.model || ensurePrefs().aiModel}）生成结果。`;
        safeSignal("writingToolsRun", mode, "ai");
        patchWritingToolsResultUI();
        return wtState.result;
      }

      // Graceful fallback to local text engine
      const localRes = runLocalWritingTool(text, mode, tone);
      wtState.loading = false;
      wtState.result = localRes.text;
      wtState.engine = "fallback";
      wtState.summary = `AI 暂不可用，已切换本地智能引擎：${localRes.summary}`;
      safeSignal("writingToolsRun", mode, "fallback");
      patchWritingToolsResultUI();
      return wtState.result;
    }

    const localRes = runLocalWritingTool(text, mode, tone);
    wtState.loading = false;
    wtState.result = localRes.text;
    wtState.engine = "local";
    wtState.summary = localRes.summary;
    safeSignal("writingToolsRun", mode, "local");
    patchWritingToolsResultUI();
    return wtState.result;
  }

  function renderWritingToolsResultInner() {
    if (!wtState) return "";
    if (wtState.loading) {
      return `<div class="wt-loading">
        <span class="siri-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span>${safeEsc(wtState.summary || "Apple Intelligence 正在处理…")}</span>
      </div>`;
    }
    if (!wtState.result) {
      return `<div class="wt-empty">${safeIcon("pen-line", 24)}<span>${safeEsc(wtState.summary || "输入文本即可预览结果")}</span></div>`;
    }
    return `<div class="wt-output-text">${safeEsc(wtState.result).replace(/\n/g, "<br>")}</div>`;
  }

  function patchWritingToolsResultUI() {
    if (typeof shade === "undefined" || !shade || !wtState) return;
    if (typeof modalType !== "undefined" && modalType !== "writing-tools") return;
    const outBox = shade.querySelector?.("[data-wt-result]");
    if (outBox) outBox.innerHTML = renderWritingToolsResultInner();
    const sumEl = shade.querySelector?.("[data-wt-summary]");
    if (sumEl) sumEl.textContent = wtState.summary || "";
    const countEl = shade.querySelector?.("[data-wt-out-count]");
    if (countEl) countEl.textContent = `${[...(wtState.result || "")].length} 字`;
    const applyBtn = shade.querySelector?.('[data-do="wtApply"]');
    if (applyBtn) applyBtn.disabled = wtState.loading || !wtState.result;
    const copyBtn = shade.querySelector?.('[data-do="wtCopy"]');
    if (copyBtn) copyBtn.disabled = wtState.loading || !wtState.result;
  }

  function renderWritingToolsModal() {
    if (!wtState || typeof overlay !== "function") return;
    const s = wtState;
    const modes = [
      ["proofread", "校对", "check"],
      ["rewrite", "改写", "pen-line"],
      ["summarize", "摘要", "text"],
      ["keypoints", "提取要点", "list"]
    ];
    const tones = [
      ["formal", "专业"],
      ["friendly", "友好"],
      ["concise", "简洁"]
    ];
    const aiReady = canUseAi();
    const html = `<section class="wt-sheet glass" role="dialog" aria-modal="true" aria-label="Apple Intelligence 写作工具">
      <header class="wt-header">
        <div class="wt-brand">
          ${siriOrbSvg(24)}
          <div>
            <h3>写作工具</h3>
            <small>来源：${safeEsc(s.sourceLabel)} · ${aiReady ? "AI 增强 · " + safeEsc(shortModelLabel(ensurePrefs().aiModel)) : "本地智能引擎"}</small>
          </div>
        </div>
        <span class="grow"></span>
        ${safeButton("wtClose", "关闭写作工具", "x", "", "tool wt-close")}
      </header>

      <div class="wt-toolbar">
        <div class="wt-tabs" role="tablist" aria-label="写作工具模式">
          ${modes.map(([id, label, glyph]) =>
            `<button type="button" role="tab" aria-selected="${s.mode === id}" class="wt-tab ${s.mode === id ? "active" : ""}" data-do="wtTab:${id}">${safeIcon(glyph, 14)}<span>${label}</span></button>`
          ).join("")}
        </div>
        ${s.mode === "rewrite" ? `<div class="wt-tones" aria-label="改写风格">
          ${tones.map(([id, label]) =>
            `<button type="button" class="wt-tone ${s.tone === id ? "active" : ""}" aria-pressed="${s.tone === id}" data-do="wtTone:${id}">${label}</button>`
          ).join("")}
        </div>` : ""}
      </div>

      <div class="wt-compare">
        <div class="wt-pane">
          <div class="wt-pane-head">
            <b>原文</b>
            <small data-wt-src-count>${[...(s.sourceText || "")].length} 字</small>
          </div>
          <textarea class="wt-textarea" data-input="wtSource" spellcheck="false" aria-label="原文内容" placeholder="在此输入或粘贴要校对、改写或摘要的文字…">${safeEsc(s.sourceText)}</textarea>
        </div>
        <div class="wt-pane wt-pane-out">
          <div class="wt-pane-head">
            <b>智能结果</b>
            <small data-wt-out-count>${[...(s.result || "")].length} 字</small>
          </div>
          <div class="wt-result-box scroll" data-wt-result>${renderWritingToolsResultInner()}</div>
        </div>
      </div>

      <div class="wt-summary-bar">
        ${safeIcon("lightbulb", 14)}
        <span data-wt-summary>${safeEsc(s.summary || "")}</span>
      </div>

      <footer class="wt-footer">
        ${safeButton("wtRun", "重新生成", "rotate-cw", "重新生成", "soft")}
        <span class="grow"></span>
        ${safeButton("wtCopy", "拷贝结果", "copy", "拷贝结果", "soft")}
        ${safeButton("wtApply", s.onApply ? "替换原文" : "应用并拷贝", "replace", s.onApply ? "替换原文" : "应用并拷贝", "primary")}
      </footer>
    </section>`;
    overlay("writing-tools", html);
    patchWritingToolsResultUI();
  }

  function openWritingTools(source = "写作工具", text = "", onApply = null) {
    let resolvedText = typeof text === "string" ? text : "";
    let resolvedApply = typeof onApply === "function" ? onApply : null;
    let resolvedLabel = normalizeSourceLabel(source);

    if (!resolvedText && !resolvedApply && typeof source === "string" && ["notes", "mail", "text"].includes(source.toLowerCase())) {
      const ctx = detectActiveEditorContext(source.toLowerCase());
      resolvedText = ctx.text;
      resolvedApply = ctx.onApply;
      resolvedLabel = ctx.source;
    }

    wtState = {
      sourceLabel: resolvedLabel,
      sourceText: resolvedText,
      mode: "proofread",
      tone: "formal",
      result: "",
      summary: "",
      engine: canUseAi() ? "ai" : "local",
      loading: false,
      onApply: resolvedApply
    };

    renderWritingToolsModal();
    safeSignal("writingToolsOpen", resolvedLabel, wtState.mode);
    runWritingToolsTransform();
    return wtState;
  }

  // ==================== Floating Tahoe Siri Panel + Iridescent Edge Glow ====================

  function getGlowEl() {
    if (typeof document === "undefined" || !document.body) return null;
    let el = document.getElementById("siri-glow");
    if (!el) {
      el = document.createElement("div");
      el.id = "siri-glow";
      el.setAttribute("aria-hidden", "true");
      el.hidden = true;
      document.body.append(el);
    }
    return el;
  }

  function getPanelEl() {
    if (typeof document === "undefined" || !document.body) return null;
    let el = document.getElementById("siri-panel");
    if (!el) {
      el = document.createElement("aside");
      el.id = "siri-panel";
      el.className = "glass";
      el.setAttribute("role", "complementary");
      el.setAttribute("aria-label", "Siri 与 Apple 智能");
      el.hidden = true;
      el.innerHTML = buildPanelShellMarkup();
      el.addEventListener("submit", e => {
        if (e.target?.matches?.(".siri-form")) {
          e.preventDefault();
          submitSiriPrompt();
        }
      });
      document.body.append(el);
    }
    return el;
  }

  function buildPanelShellMarkup() {
    return `<header class="siri-head">
        <div class="siri-title">
          ${siriOrbSvg(26)}
          <div class="siri-title-meta">
            <b>Siri</b>
            <button type="button" class="siri-mode-badge" data-do="siriOpenSettings" data-siri-badge title="打开 Apple 智能与 Siri 设置"></button>
          </div>
        </div>
        <div class="siri-head-actions">
          ${safeButton("siriOpenSettings", "Apple 智能与 Siri 设置", "settings")}
          ${safeButton("siriClear", "清空对话", "trash-2")}
          ${safeButton("siriClose", "关闭 Siri (Esc)", "x")}
        </div>
      </header>
      <div class="siri-thread scroll" data-siri-thread aria-live="polite"></div>
      <div class="siri-chips" data-siri-chips aria-label="快捷指令建议">
        ${QUICK_CHIPS.map((label, i) => `<button type="button" class="siri-chip" data-do="siriChip:${i}">${safeEsc(label)}</button>`).join("")}
      </div>
      <form class="siri-form" autocomplete="off">
        <input type="text" class="siri-input" data-input="siriPrompt" aria-label="向 Siri 提问" placeholder="问 Siri，或输入桌面指令…" maxlength="500">
        <button type="button" class="siri-send primary" data-do="siriSend" aria-label="发送" title="发送 (Enter)">${safeIcon("arrow-up", 15)}</button>
      </form>
      <footer class="siri-foot">
        <span data-siri-foot-note></span>
        <button type="button" class="siri-foot-link" data-do="siriOpenSettings">Apple 智能设置 ${safeIcon("chevron-right", 12)}</button>
      </footer>`;
  }

  function formatSafeReplyText(raw) {
    return safeEsc(raw || "")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br>");
  }

  function renderMessageCard(m) {
    const c = m.card;
    if (!c) return "";
    if (c.kind === "weather") {
      return `<div class="siri-card siri-card-weather">
        <div class="siri-wx-main">
          <div>
            <b>${safeEsc(c.cityName)}</b>
            <small>${safeEsc(c.condition)} · 湿度 ${c.humidity}%${c.live ? " · 实时" : " · 演示"}</small>
          </div>
          <strong>${safeEsc(c.temp)}</strong>
        </div>
        <div class="siri-wx-foot">
          <small>最高 ${safeEsc(c.high)} · 最低 ${safeEsc(c.low)}</small>
          <button type="button" class="siri-mini-btn" data-do="siriWeatherCity:${safeEsc(c.cityId)}">${safeIcon("cloud", 13)}打开天气</button>
        </div>
      </div>`;
    }
    if (c.kind === "math") {
      return `<div class="siri-card siri-card-math">
        <small>${safeEsc(c.expression)} =</small>
        <strong>${safeEsc(c.result)}</strong>
        <div class="siri-card-actions">
          <button type="button" class="siri-mini-btn" data-do="siriCopy:${m.id}">${safeIcon("copy", 13)}拷贝结果</button>
          <button type="button" class="siri-mini-btn" data-do="siriCalcMode:scientific">${safeIcon("calculator", 13)}科学计算器</button>
        </div>
      </div>`;
    }
    if (c.kind === "time") {
      return `<div class="siri-card siri-card-time">
        ${safeIcon("clock", 18)}
        <div><strong>${safeEsc(c.time)}</strong><small>${safeEsc(c.date)}</small></div>
      </div>`;
    }
    if (c.kind === "shortcuts") {
      const guides = (c.guideHits || []).map(g => `<div class="siri-sc-row">
        <div class="siri-sc-top">
          <b>${safeEsc(g.task)}</b>
          <kbd>${safeEsc(g.mac)}</kbd>
        </div>
        <small>练习室：${safeEsc(g.here)} · Windows：${safeEsc(g.windows)}</small>
        ${g.lesson ? `<button type="button" class="siri-mini-btn accent" data-do="siriLesson:${g.lesson - 1}">${safeIcon("graduation-cap", 13)}练习第 ${g.lesson} 课</button>` : ""}
      </div>`).join("");
      const keys = (c.shortcutHits || []).map(k => `<div class="siri-sc-kv">
        <span>${safeEsc(k.action)}</span>
        <kbd>${safeEsc(k.mac)}</kbd>
      </div>`).join("");
      return `<div class="siri-card siri-card-shortcuts">${guides}${keys}</div>`;
    }
    return "";
  }

  function renderThreadMarkup() {
    if (!messages.length) {
      return `<div class="siri-welcome">
        <div class="siri-welcome-orb">${siriOrbSvg(42)}</div>
        <strong>你好，有什么可以帮你？</strong>
        <p>直接输入桌面指令（切换外观、分屏、调音量、查天气、算式、快捷键），或点击下方快捷建议立即体验。</p>
      </div>`;
    }
    return messages.map(m => {
      if (m.role === "user") {
        return `<div class="siri-msg user"><div class="siri-bubble">${safeEsc(m.text)}</div></div>`;
      }
      if (m.loading) {
        return `<div class="siri-msg assistant">
          <div class="siri-bubble loading">
            <span class="siri-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <small>Siri 正在思考…</small>
          </div>
        </div>`;
      }
      const tag = m.engine === "ai"
        ? `AI 增强 · ${shortModelLabel(m.model || ensurePrefs().aiModel)}`
        : m.engine === "fallback"
        ? "本地回退"
        : "本地智能引擎";
      const pills = (m.pills || []).length
        ? `<div class="siri-pills">${m.pills.map(p => `<span class="siri-pill">${safeIcon("check", 12)}${safeEsc(p)}</span>`).join("")}</div>`
        : "";
      const actions = (m.actions || []).length
        ? `<div class="siri-card-actions">${m.actions.map(a => `<button type="button" class="siri-mini-btn" data-do="${safeEsc(a.do)}">${a.glyph ? safeIcon(a.glyph, 13) : ""}${safeEsc(a.label)}</button>`).join("")}</div>`
        : "";
      return `<div class="siri-msg assistant">
        <div class="siri-bubble">
          <div class="siri-engine-tag ${m.engine === "ai" ? "ai" : ""}">${safeEsc(tag)}</div>
          <div class="siri-reply-text">${formatSafeReplyText(m.text)}</div>
          ${m.note ? `<small class="siri-reply-note">${safeEsc(m.note)}</small>` : ""}
          ${pills}
          ${renderMessageCard(m)}
          ${actions}
        </div>
      </div>`;
    }).join("");
  }

  function renderSiriPanel() {
    const panel = getPanelEl();
    const glow = getGlowEl();
    if (!panel || !glow) return;

    panel.hidden = !siriOpen;
    glow.hidden = !siriOpen;
    glow.classList.toggle("active", siriOpen);
    glow.classList.toggle("busy", siriOpen && busy);
    panel.classList.toggle("open", siriOpen);
    if (!siriOpen) return;

    const p = ensurePrefs();
    const aiReady = canUseAi();

    const badge = panel.querySelector("[data-siri-badge]");
    if (badge) {
      badge.className = "siri-mode-badge " + (aiReady ? "ai" : "local");
      badge.textContent = aiReady ? `AI 增强 · ${shortModelLabel(p.aiModel)}` : "本地智能引擎";
    }

    const thread = panel.querySelector("[data-siri-thread]");
    if (thread) {
      thread.innerHTML = renderThreadMarkup();
      thread.scrollTop = thread.scrollHeight;
    }

    const clearBtn = panel.querySelector('[data-do="siriClear"]');
    if (clearBtn) clearBtn.disabled = !messages.length && !busy;

    const sendBtn = panel.querySelector('[data-do="siriSend"]');
    if (sendBtn) sendBtn.disabled = busy;

    const footNote = panel.querySelector("[data-siri-foot-note]");
    if (footNote) {
      if (isClassroom()) footNote.textContent = "课堂沙盒 · 本地离线引擎";
      else if (aiReady) footNote.textContent = `已连接 ${p.aiProvider.toUpperCase()} · 支持桌面指令`;
      else footNote.textContent = "零配置本地引擎 · 离线可用";
    }
  }

  function openSiri(prefill) {
    if (typeof closePop === "function") closePop();
    siriOpen = true;
    if (typeof prefill === "string" && prefill.trim()) {
      promptDraft = prefill;
    }
    renderSiriPanel();
    const inp = getPanelEl()?.querySelector?.('[data-input="siriPrompt"]');
    if (inp) {
      if (typeof prefill === "string") inp.value = prefill;
      try { inp.focus(); } catch {}
    }
    safeSignal("siriOpen");
    return true;
  }

  function closeSiri() {
    if (!siriOpen) return false;
    siriOpen = false;
    renderSiriPanel();
    safeSignal("siriClose");
    return true;
  }

  function toggleSiri() {
    return siriOpen ? closeSiri() : openSiri();
  }

  // ==================== Settings Page: Apple 智能与 Siri ====================

  function renderAiTestResult() {
    const s = aiTestState;
    if (s.status === "idle") return "";
    if (s.status === "testing") {
      return `<span class="siri-test-pill checking">${safeIcon("rotate-cw", 13)}正在测试 AI 接口连通性…</span>`;
    }
    if (s.status === "ok") {
      return `<span class="siri-test-pill ok">${safeIcon("circle-check", 13)}连接成功 · ${s.latencyMs} ms${s.model ? " · " + safeEsc(s.model) : ""}</span>`;
    }
    if (s.status === "classroom") {
      return `<span class="siri-test-pill warn">${safeIcon("lock", 13)}课堂沙盒模式下已暂停外部 AI 连接</span>`;
    }
    if (s.status === "offline") {
      return `<span class="siri-test-pill warn">${safeIcon("info", 13)}${safeEsc(s.detail || "请先开启实时联网仿真")}</span>`;
    }
    return `<span class="siri-test-pill err">${safeIcon("octagon-x", 13)}${safeEsc(s.detail || "AI 接口连接失败")}</span>`;
  }

  function patchAiTestUI() {
    if (typeof wins === "undefined" || !wins) return;
    for (const w of wins.values()) {
      if (w.app !== "settings" || w.state?.page !== "siri" || !w.el) continue;
      const box = w.el.querySelector("[data-siri-test-box]");
      if (box) box.innerHTML = renderAiTestResult();
      const btn = w.el.querySelector('[data-do="siriTestAi"]');
      if (btn) btn.disabled = aiTestState.status === "testing" || isClassroom();
    }
  }

  function patchKeyStatusUI() {
    if (typeof wins === "undefined" || !wins) return;
    const hasKey = !!getApiKey();
    for (const w of wins.values()) {
      if (w.app !== "settings" || w.state?.page !== "siri" || !w.el) continue;
      const el = w.el.querySelector("[data-siri-key-status]");
      if (el) {
        el.textContent = hasKey ? "已保存在本机 localStorage（未写入练习快照）" : "未配置密钥";
        el.className = "siri-key-state " + (hasKey ? "saved" : "empty");
      }
      const clr = w.el.querySelector('[data-do="siriClearKey"]');
      if (clr) clr.disabled = !hasKey;
    }
    if (siriOpen) renderSiriPanel();
  }

  function siriSettingsView() {
    const p = ensurePrefs();
    const inClass = isClassroom();
    const liveOn = isLiveAllowed();
    const aiReady = canUseAi();
    const apiKey = getApiKey();
    const activeProvider = AI_PROVIDERS.find(item => item.id === p.aiProvider) || AI_PROVIDERS[0];

    let pillCls = "local";
    let pillGlyph = "audio-lines";
    let pillText = "本地智能引擎";
    if (inClass) {
      pillCls = "classroom";
      pillGlyph = "lock";
      pillText = "课堂沙盒保护中";
    } else if (aiReady) {
      pillCls = "ok";
      pillGlyph = "circle-check";
      pillText = `AI 增强已就绪 · ${shortModelLabel(p.aiModel)}`;
    } else if (p.aiEnabled && !liveOn) {
      pillCls = "warn";
      pillGlyph = "info";
      pillText = "需先开启实时联网";
    }

    return `
      <div class="siri-hero">
        <div class="siri-hero-head">
          <div class="siri-hero-orb">${siriOrbSvg(38)}</div>
          <div class="siri-hero-meta">
            <div class="siri-hero-title">
              <h3>Apple 智能与 Siri</h3>
              <span class="siri-status-pill ${pillCls}">${safeIcon(pillGlyph, 13)}${safeEsc(pillText)}</span>
            </div>
            <small>零配置本地智能引擎可离线完成外观切换、分屏、天气、算式、快捷键查询与写作工具；配置兼容 OpenAI 的模型接口后可解锁完整 AI 增强对话。</small>
          </div>
        </div>
        <div class="siri-hero-actions">
          ${safeButton("siriOpen", "立即唤醒 Siri", "audio-lines", "立即唤醒 Siri", "primary")}
          ${safeButton("siriDemoWriting", "打开写作工具", "pen-line", "体验写作工具", "soft")}
        </div>
        <div class="siri-privacy-strip">
          ${safeIcon("lock-keyhole", 13)}
          <span>隐私保护：API 密钥仅保存在本机 <code>localStorage["macdeck-ai-key"]</code>，绝不写入 <code>data</code> 快照，导出或同步工作区时零泄露风险。</span>
        </div>
      </div>

      <h3>引擎与权限</h3>
      <div class="siri-group">
        <button type="button" class="setting-line siri-switch-row" data-do="siriToggle:aiEnabled" role="switch" aria-checked="${!!p.aiEnabled}"${inClass ? " disabled" : ""}>
          <span class="siri-row-label">
            <i class="siri-row-badge" style="background:#9b59ff">${safeIcon("audio-lines", 15)}</i>
            <span>
              <b>启用 AI 增强引擎（可选）</b>
              <small>开启后 Siri 与写作工具将优先调用下方 OpenAI 兼容接口；离线、未配置或课堂模式自动回退本地引擎。</small>
            </span>
          </span>
          <i class="switch"></i>
        </button>
        <button type="button" class="setting-line siri-switch-row" data-do="siriToggle:aiAllowActions" role="switch" aria-checked="${!!p.aiAllowActions}">
          <span class="siri-row-label">
            <i class="siri-row-badge" style="background:#087df5">${safeIcon("sliders-horizontal", 15)}</i>
            <span>
              <b>允许 AI 执行桌面指令</b>
              <small>仅允许白名单安全动作（切换外观、打开应用、分屏平铺、打开设置页、切换专注模式）。</small>
            </span>
          </span>
          <i class="switch"></i>
        </button>
      </div>

      ${p.aiEnabled && !liveOn && !inClass ? `<div class="siri-inline-hint">
        ${safeIcon("info", 14)}
        <span>外部与本机桥接 AI 请求需要先开启「实时联网仿真」。</span>
        ${safeButton("siriGoSettings:live", "前往实时联网设置", "globe", "去开启", "soft")}
      </div>` : ""}

      <h3>服务商预设</h3>
      <div class="siri-presets" role="group" aria-label="AI 服务商预设">
        ${AI_PROVIDERS.map(item => `
          <button type="button" class="siri-preset ${p.aiProvider === item.id ? "picked" : ""}" data-do="siriPreset:${item.id}" aria-pressed="${p.aiProvider === item.id}">
            <b>${safeEsc(item.label)}</b>
            <small>${safeEsc(item.model || "自定义模型")}</small>
          </button>`).join("")}
      </div>
      <p class="siri-preset-note">${safeIcon("info", 13)}<span>${safeEsc(activeProvider.note)}</span></p>

      <h3>接口与密钥配置</h3>
      <div class="siri-group siri-form-group">
        <label class="siri-field">
          <span><b>API 接口地址 (Base URL)</b><small>外部接口须为 https://；本地 Ollama 使用 http://127.0.0.1:11434/v1/chat/completions</small></span>
          <input type="url" data-input="siriBaseUrl" value="${safeEsc(p.aiBaseUrl)}" placeholder="https://api.openai.com/v1/chat/completions" spellcheck="false" autocomplete="off">
        </label>
        <label class="siri-field">
          <span><b>模型名称 (Model)</b><small>例如 gpt-4o-mini、deepseek-chat、qwen2.5:7b</small></span>
          <input type="text" data-input="siriModel" value="${safeEsc(p.aiModel)}" placeholder="gpt-4o-mini" spellcheck="false" autocomplete="off">
        </label>
        <div class="siri-field">
          <span><b>API 密钥 (API Key)</b><small class="siri-key-state ${apiKey ? "saved" : "empty"}" data-siri-key-status>${apiKey ? "已保存在本机 localStorage（未写入练习快照）" : "未配置密钥"}</small></span>
          <div class="siri-key-row">
            <input type="password" data-input="siriApiKey" value="${safeEsc(apiKey)}" placeholder="${p.aiProvider === "ollama" ? "本地 Ollama 通常无需密钥" : "sk-..."}" autocomplete="off" spellcheck="false" aria-label="API 密钥">
            ${safeButton("siriClearKey", "清除本地密钥", "trash-2", "清除", "soft")}
          </div>
        </div>
      </div>

      <div class="siri-test-card">
        <div class="siri-test-actions">
          ${safeButton("siriTestAi", "测试 AI 连接", "globe", "测试 AI 连接", "primary")}
          ${safeButton("siriOpen", "立即唤醒 Siri", "audio-lines", "立即唤醒 Siri", "soft")}
        </div>
        <div class="siri-test-out" data-siri-test-box>${renderAiTestResult()}</div>
      </div>`;
  }

  async function runAiConnectionTest() {
    if (isClassroom()) {
      Object.assign(aiTestState, { status: "classroom", latencyMs: 0, detail: "", model: "" });
      patchAiTestUI();
      safeSignal("siriTestAi", "classroom");
      return;
    }
    if (!isLiveAllowed()) {
      Object.assign(aiTestState, {
        status: "offline",
        latencyMs: 0,
        detail: "请先在「系统设置 → 实时联网与硬件」中开启实时联网仿真。",
        model: ""
      });
      patchAiTestUI();
      safeSignal("siriTestAi", "offline");
      return;
    }
    if (aiTestState.status === "testing") return;
    Object.assign(aiTestState, { status: "testing", latencyMs: 0, detail: "", model: "" });
    patchAiTestUI();

    const started = Date.now();
    const res = await requestAiCompletion(
      [
        { role: "system", content: "Reply with OK only." },
        { role: "user", content: "ping" }
      ],
      { maxTokens: 12, temperature: 0, timeoutMs: 25000 }
    );
    const elapsed = Math.max(1, Math.round(res.ms || Date.now() - started));

    if (res.ok) {
      Object.assign(aiTestState, {
        status: "ok",
        latencyMs: elapsed,
        detail: res.content.slice(0, 40),
        model: res.model || ensurePrefs().aiModel
      });
      safeSignal("siriTestAi", "ok", elapsed);
    } else {
      Object.assign(aiTestState, {
        status: "error",
        latencyMs: elapsed,
        detail: res.error || "连接测试失败。",
        model: ""
      });
      safeSignal("siriTestAi", "error");
    }
    patchAiTestUI();
  }

  // ==================== Command / Input / Key Handlers ====================

  function siriCommand(action, arg, w, el) {
    switch (action) {
      case "siriToggle": {
        if (arg === "aiEnabled" || arg === "aiAllowActions") {
          if (arg === "aiEnabled" && isClassroom()) {
            safeToast("当前处于课堂练习或实战沙盒，AI 联网引擎已暂停。");
            return true;
          }
          const p = ensurePrefs();
          p[arg] = !p[arg];
          safeSave();
          refreshSettingsViews();
          if (siriOpen) renderSiriPanel();
          safeSignal("siriPref", arg, p[arg]);
          return true;
        }
        toggleSiri();
        return true;
      }

      case "siriOpen": {
        let prefill;
        if (arg) {
          try { prefill = decodeURIComponent(arg); } catch { prefill = String(arg); }
        }
        openSiri(prefill);
        return true;
      }

      case "siriClose":
        closeSiri();
        return true;

      case "siriSend":
        submitSiriPrompt();
        return true;

      case "siriClear":
        messages = [];
        busy = false;
        renderSiriPanel();
        safeSignal("siriClear");
        return true;

      case "siriChip": {
        const text = QUICK_CHIPS[Number(arg)];
        if (text) submitSiriPrompt(text);
        return true;
      }

      case "siriOpenSettings":
        openSettingsTarget("siri");
        return true;

      case "siriGoSettings":
        if (SAFE_AI_SETTINGS.has(arg)) openSettingsTarget(arg);
        return true;

      case "siriOpenWritingTools": {
        const ctx = detectActiveEditorContext();
        openWritingTools(ctx.text ? ctx.source : "Siri 示例", ctx.text || WT_SAMPLE_TEXT, ctx.text ? ctx.onApply : null);
        return true;
      }

      case "siriDemoWriting":
        openWritingTools("写作工具示例", WT_SAMPLE_TEXT, null);
        return true;

      case "siriLesson": {
        const idx = Number(arg);
        if (Number.isInteger(idx) && idx >= 0) {
          closeSiri();
          if (typeof classAction === "function") classAction("lesson", String(idx));
          else if (typeof beginLesson === "function") beginLesson(idx);
        }
        return true;
      }

      case "siriCopy": {
        const item = messages.find(m => m.id === Number(arg));
        const txt = item?.copyText || item?.text || "";
        if (txt && copyToClipboard(txt)) safeToast("已拷贝到剪贴板");
        return true;
      }

      case "siriWeatherCity": {
        const city = WEATHER_CITIES.find(c => c.id === arg) || findWeatherCity(arg || "");
        openWeatherForCity(city);
        return true;
      }

      case "siriCalcMode": {
        const win = safeLaunchApp("calculator");
        if (win && typeof calculatorProCommand === "function" && ["basic", "scientific", "programmer", "notes"].includes(arg)) {
          calculatorProCommand("calcMode", arg, win);
        }
        return true;
      }

      case "siriPreset": {
        const preset = AI_PROVIDERS.find(item => item.id === arg);
        if (!preset) return true;
        const p = ensurePrefs();
        p.aiProvider = preset.id;
        if (preset.url) p.aiBaseUrl = preset.url;
        if (preset.model) p.aiModel = preset.model;
        aiTestState.status = "idle";
        safeSave();
        refreshSettingsViews();
        if (siriOpen) renderSiriPanel();
        safeSignal("siriPref", "aiProvider", preset.id);
        return true;
      }

      case "siriClearKey": {
        setApiKey("");
        if (typeof wins !== "undefined" && wins) {
          for (const win of wins.values()) {
            if (win.app === "settings" && win.state?.page === "siri" && win.el) {
              const inp = win.el.querySelector('[data-input="siriApiKey"]');
              if (inp) inp.value = "";
            }
          }
        }
        patchKeyStatusUI();
        safeToast("已清除本机保存的 API 密钥");
        safeSignal("siriPref", "apiKeyCleared", true);
        return true;
      }

      case "siriTestAi":
        runAiConnectionTest();
        return true;

      // Writing Tools commands
      case "wtOpen": {
        const ctx = detectActiveEditorContext(arg || undefined);
        openWritingTools(ctx.source, ctx.text, ctx.onApply);
        return true;
      }

      case "wtClose":
        wtState = null;
        if (typeof closeModal === "function") closeModal();
        return true;

      case "wtTab": {
        if (!wtState || !["proofread", "rewrite", "summarize", "keypoints"].includes(arg)) return true;
        wtState.mode = arg;
        renderWritingToolsModal();
        runWritingToolsTransform();
        return true;
      }

      case "wtTone": {
        if (!wtState || !["formal", "friendly", "concise"].includes(arg)) return true;
        wtState.tone = arg;
        renderWritingToolsModal();
        runWritingToolsTransform();
        return true;
      }

      case "wtRun":
        runWritingToolsTransform();
        return true;

      case "wtCopy":
        if (wtState?.result && copyToClipboard(wtState.result)) {
          safeToast("已拷贝写作工具结果");
          safeSignal("writingToolsCopy", wtState.mode);
        }
        return true;

      case "wtApply": {
        if (!wtState || !wtState.result) return true;
        const { result, onApply, sourceLabel, mode } = wtState;
        wtState = null;
        if (typeof closeModal === "function") closeModal();
        if (typeof onApply === "function") {
          onApply(result);
          safeToast("已替换原文");
        } else {
          copyToClipboard(result);
          safeToast("已拷贝结果到剪贴板，按 Ctrl + V 粘贴");
        }
        safeSignal("writingToolsApply", sourceLabel, mode);
        return true;
      }

      default:
        return false;
    }
  }

  function siriInput(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input || "";
    const val = value !== undefined ? String(value) : String(field?.value ?? "");

    if (key === "siriPrompt") {
      promptDraft = val;
      return true;
    }
    if (key === "siriBaseUrl") {
      const p = ensurePrefs();
      p.aiBaseUrl = val.trim();
      const matched = AI_PROVIDERS.find(item => item.url && item.url === p.aiBaseUrl);
      if (matched) p.aiProvider = matched.id;
      else if (p.aiBaseUrl) p.aiProvider = "custom";
      safeSave();
      if (siriOpen) renderSiriPanel();
      return true;
    }
    if (key === "siriModel") {
      const p = ensurePrefs();
      p.aiModel = val.trim();
      safeSave();
      if (siriOpen) renderSiriPanel();
      return true;
    }
    if (key === "siriApiKey") {
      // STRICT: API key stored ONLY in localStorage["macdeck-ai-key"], NEVER in data / data.prefs!
      setApiKey(val);
      patchKeyStatusUI();
      return true;
    }
    if (key === "wtSource") {
      if (!wtState) return true;
      wtState.sourceText = val;
      if (typeof shade !== "undefined" && shade) {
        const cnt = shade.querySelector?.("[data-wt-src-count]");
        if (cnt) cnt.textContent = `${[...val].length} 字`;
      }
      return true;
    }
    return false;
  }

  function siriKey(event, key, cmd) {
    const k = String(key || event?.key || "").toLowerCase();
    const activeModal = typeof modalType !== "undefined" ? modalType : "";

    if (activeModal === "writing-tools") {
      if (k === "escape") {
        event?.preventDefault?.();
        wtState = null;
        if (typeof closeModal === "function") closeModal();
        return true;
      }
      if (cmd && k === "enter") {
        event?.preventDefault?.();
        runWritingToolsTransform();
        return true;
      }
      return false;
    }

    if (!siriOpen) return false;

    if (k === "escape" && !activeModal) {
      event?.preventDefault?.();
      closeSiri();
      return true;
    }

    if (k === "enter" && !event?.shiftKey && event?.target?.dataset?.input === "siriPrompt") {
      event?.preventDefault?.();
      promptDraft = event.target.value;
      submitSiriPrompt();
      return true;
    }

    return false;
  }

  // ==================== Searchable Settings Topics ====================

  function registerSiriTopics() {
    if (topicsRegistered || typeof settingTopics === "undefined") return;
    topicsRegistered = true;
    // Deliberately avoids legacy rank-sensitive keywords (e.g. 任务管理器, 备份, 声音, 网络, 外观).
    settingTopics.push(
      ["siri", "Apple 智能与 Siri", "siri apple intelligence 语音助手 智能助手", "siriOpen"],
      ["siri", "AI 模型与 API 密钥", "openai deepseek ollama custom llm 大模型 apikey", "siriBaseUrl"],
      ["siri", "写作工具", "writing tools 润色 校对 改写 摘要 要点", "siriDemoWriting"],
      ["siri", "允许 AI 执行桌面指令", "ai 桌面指令 自动化 macdeck action", "siriToggle:aiAllowActions"]
    );
  }

  // Self-wire local input listener for #siri-panel and #shade writing-tools in case host input switch doesn't forward
  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("input", e => {
      const k = e.target?.dataset?.input;
      if (k === "siriPrompt" || k === "wtSource") {
        siriInput(k, e.target.value);
      }
    });
  }

  return {
    toggleSiri,
    openSiri,
    closeSiri,
    siriSettingsView,
    siriCommand,
    siriInput,
    siriKey,
    openWritingTools,
    registerSiriTopics,
    // Internal test helpers accessible strictly via _siriPro for verification
    _debug: {
      evaluateSafeMath,
      parseAndRunLocalIntent,
      buildAiRequestPayload,
      extractAiContent,
      processAiActions,
      runLocalWritingTool,
      submitSiriPrompt,
      runWritingToolsTransform,
      getState: () => ({ siriOpen, busy, messages: messages.slice(), wtState: wtState ? { ...wtState } : null })
    }
  };
})();

function toggleSiri() { return _siriPro.toggleSiri(); }
function openSiri(prefill) { return _siriPro.openSiri(prefill); }
function closeSiri() { return _siriPro.closeSiri(); }
function siriSettingsView() { return _siriPro.siriSettingsView(); }
function siriCommand(action, arg, w, el) { return _siriPro.siriCommand(action, arg, w, el); }
function siriInput(field, value, w) { return _siriPro.siriInput(field, value, w); }
function siriKey(event, key, cmd) { return _siriPro.siriKey(event, key, cmd); }
function openWritingTools(source, text, onApply) { return _siriPro.openWritingTools(source, text, onApply); }
function registerSiriTopics() { return _siriPro.registerSiriTopics(); }

if (typeof settingTopics !== "undefined") registerSiriTopics();
