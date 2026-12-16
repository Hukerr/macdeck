"use strict";

const terminalProDefaultPrefs = { terminalProfile: "basic", terminalFontSize: 13 };

const _termPro = (() => {
  const PROFILES = {
    basic:    { name: "Basic",    label: "Basic（基本浅色）",     dot: "#ffffff" },
    pro:      { name: "Pro",      label: "Pro（深黑透明）",       dot: "#181920" },
    homebrew: { name: "Homebrew", label: "Homebrew（黑底绿字）",  dot: "#16c949" },
    ocean:    { name: "Ocean",    label: "Ocean（深海蓝）",       dot: "#1c4a82" },
    grass:    { name: "Grass",    label: "Grass（复古绿）",       dot: "#156235" }
  };

  const SYSTEM_DIR_ID = "__system";
  const SYSTEM_CHILDREN = [
    ["__sys_apps", { kind: "folder", name: "Applications", virtualSystem: true }],
    ["__sys_lib",  { kind: "folder", name: "Library",      virtualSystem: true }],
    ["__sys_vol",  { kind: "folder", name: "Volumes",      virtualSystem: true }]
  ];

  const BUILTINS = new Set([
    "cd", "pwd", "echo", "export", "env", "printenv", "unset",
    "alias", "unalias", "history", "clear", "exit", "help", "true", "false"
  ]);

  const BIN_COMMANDS = new Set([
    "ls", "cat", "mkdir", "touch", "cp", "mv", "rm", "rmdir",
    "open", "find", "grep", "head", "tail", "wc", "sort", "uniq",
    "tree", "stat", "file", "du", "df", "sw_vers", "uname", "whoami",
    "hostname", "date", "cal", "which", "man", "pbcopy", "pbpaste",
    "defaults", "ps", "killall", "zip", "unzip", "seq"
  ]);

  const ALL_COMMANDS = [...BUILTINS, ...BIN_COMMANDS].sort();

  const FILE_GLOB_COMMANDS = new Set([
    "ls", "cat", "rm", "cp", "mv", "head", "tail", "wc", "sort", "uniq", "stat", "file", "zip", "unzip", "open"
  ]);

  const APP_ALIASES = {
    finder: "finder", "访达": "finder",
    safari: "safari", "safari浏览器": "safari", "浏览器": "safari",
    notes: "notes", "备忘录": "notes",
    textedit: "text", text: "text", "文本编辑": "text",
    calculator: "calculator", calc: "calculator", "计算器": "calculator",
    preview: "preview", "预览": "preview",
    photos: "photos", "照片": "photos",
    mail: "mail", "邮件": "mail",
    calendar: "calendar", "日历": "calendar",
    reminders: "reminders", "提醒事项": "reminders",
    messages: "messages", "信息": "messages",
    music: "music", "音乐": "music",
    contacts: "contacts", "通讯录": "contacts",
    shortcuts: "shortcuts", "快捷指令": "shortcuts",
    terminal: "terminal", "终端": "terminal",
    "activity monitor": "activity", activity: "activity", activitymonitor: "activity", "活动监视器": "activity",
    "system settings": "settings", settings: "settings", systemsettings: "settings", "系统设置": "settings",
    "app store": "store", store: "store", appstore: "store",
    "iphone mirroring": "phone", phone: "phone", "iphone镜像": "phone",
    clock: "clock", "随行时钟": "clock",
    sketch: "sketch", "随行画板": "sketch",
    units: "units", "随行换算": "units",
    sounds: "sounds", "随行节拍器": "sounds",
    weather: "weather", "天气": "weather",
    class: "class", "mac课堂": "class", "mac 课堂": "class"
  };

  const MAN_PAGES = {
    ls: ["ls [-aAlhrSt1] [路径...]", "列出目录内容", "  -a, -A   显示隐藏项目（如 Library、.Trash）\n  -l       长格式显示权限、大小、修改日期与名称\n  -h       与 -l 搭配，以易读单位（KB/MB）显示大小\n  -S / -t  按文件大小 / 修改时间排序\n  -r       反转排序顺序\n示例：ls -lh ~/Downloads"],
    cd: ["cd [目录 | ~ | - | ..]", "切换当前工作目录", "  cd ~            回到主目录 /Users/guest\n  cd ..           返回上一级目录\n  cd -            切换回上一次所在目录\n  cd ~/Downloads  进入「下载」文件夹"],
    pwd: ["pwd", "打印当前工作目录的完整 POSIX 路径", "示例：pwd  →  /Users/guest"],
    cat: ["cat [-n] [文件...]", "读取并输出纯文本文稿内容，或透传管道标准输入", "  -n  显示行号\n示例：cat ~/Desktop/写给你的信.txt\n      cat -n 周末出游.txt | head -n 5"],
    echo: ["echo [-n] [-e] [文本...]", "输出文本或环境变量", "  -n  不附加末尾换行\n  -e  解析 \\n、\\t 转义序列\n示例：echo \"当前目录：$PWD\"\n      echo \"待办事项\" > todo.txt"],
    mkdir: ["mkdir [-p] 目录...", "创建新文件夹", "  -p  按需自动创建多层父目录，已存在时不报错\n示例：mkdir -p ~/Documents/2026/旅行笔记"],
    touch: ["touch 文件...", "创建空白纯文本文稿，或更新已有文件的修改时间", "示例：touch notes.txt"],
    cp: ["cp [-r|-R] 源... 目标", "拷贝文件或文件夹", "  -r, -R  递归拷贝整个文件夹\n示例：cp 周末出游.txt 备份.txt\n      cp -r 练习文件 ~/Documents"],
    mv: ["mv 源... 目标", "移动文件/文件夹到目标目录，或重命名", "示例：mv 旧名.txt 新名.txt\n      mv 笔记.txt ~/Documents"],
    rm: ["rm [-r|-R] [-f] 路径...", "删除文件或目录（安全移入废纸篓；已在废纸篓中则彻底移除）", "  -r, -R  递归删除文件夹\n  -f      强制忽略不存在的项目与文件锁定提示\n示例：rm 临时.txt\n      rm -rf 旧文件夹"],
    rmdir: ["rmdir 目录...", "仅删除空的文件夹", "示例：rmdir 空目录"],
    open: ["open [-a 应用名] [-R] [文件或目录]", "macOS 专属：使用访达或指定应用程序打开项目", "  open .               在访达中打开当前目录\n  open -R 文件         在访达中定位并高亮该文件\n  open -a Notes        启动指定应用（支持中英文名称）"],
    find: ["find [目录] [-name 模板] [-iname 模板] [-type f|d] [-maxdepth N]", "递归搜索目录树中的文件与文件夹", "  -name / -iname  按通配符（*、?）匹配名称（-iname 忽略大小写）\n  -type f | d     仅匹配文件（f）或目录（d）\n  -maxdepth N     限制搜索深度\n示例：find ~ -name \"*.txt\" -type f"],
    grep: ["grep [-invclr] 模式 [文件...]", "在文件或管道输入中按文本/正则筛选匹配行", "  -i  忽略大小写      -n  显示行号\n  -v  反向筛选        -c  仅输出匹配行数\n  -l  仅输出文件名    -r  递归搜索目录中的文本文件\n示例：grep -in \"湖边\" ~/Documents/旅行手记.txt\n      cat 写给你的信.txt | grep Mac"],
    head: ["head [-n 行数] [文件...]", "查看文件或标准输入的前 N 行（默认 10 行）", "示例：head -n 3 写给你的信.txt"],
    tail: ["tail [-n 行数] [文件...]", "查看文件或标准输入的后 N 行（默认 10 行）", "示例：tail -n 5 写给你的信.txt"],
    wc: ["wc [-l] [-w] [-c] [文件...]", "统计行数、词数与字节数", "  -l  行数    -w  词数    -c  字节数\n示例：cat 写给你的信.txt | wc -l"],
    sort: ["sort [-r] [-n] [-u] [-f] [文件...]", "对行进行排序", "  -r  降序    -n  按数值排序    -u  去重    -f  忽略大小写\n示例：ls | sort -r"],
    uniq: ["uniq [-c] [-d] [-i] [文件...]", "过滤或统计相邻重复行（常与 sort 搭配）", "  -c  统计每行重复次数    -d  仅输出重复行    -i  忽略大小写\n示例：sort list.txt | uniq -c"],
    tree: ["tree [-L 深度] [-a] [目录]", "以树状结构直观展示目录层级", "  -L N  最大展开深度    -a  包含隐藏目录\n示例：tree -L 2 ~"],
    stat: ["stat 路径...", "查看文件详细元数据（类型、字节大小、尺寸、锁定状态、修改时间）", "示例：stat ~/Desktop/海边日落.jpg"],
    file: ["file 路径...", "识别并输出文件格式与基本特征", "示例：file ~/Downloads/周末出游.txt"],
    du: ["du [-h] [-s] [-d 深度] [目录]", "统计目录和文件的磁盘占用空间", "  -h  易读单位    -s  仅汇总总计    -d N  限制层级\n示例：du -sh ~/Pictures"],
    df: ["df [-h]", "查看已挂载磁盘卷的容量与可用空间", "  -h  以 GB/MB 易读单位显示\n示例：df -h"],
    sw_vers: ["sw_vers [-productName|-productVersion|-buildVersion]", "macOS 专属：查看操作系统产品名、版本号与内部版本号", "示例：sw_vers"],
    uname: ["uname [-a|-s|-n|-r|-m]", "显示系统内核与架构信息", "  -a  输出全部信息（Darwin / MacDeck.local / arm64）"],
    whoami: ["whoami", "显示当前登录用户名（guest）", "示例：whoami"],
    hostname: ["hostname", "显示当前主机名（MacDeck.local）", "示例：hostname"],
    date: ["date [+格式]", "显示当前日期与时间", "支持 %Y %m %d %H %M %S %s\n示例：date \"+%Y-%m-%d %H:%M\""],
    cal: ["cal [月] [年]", "显示月历并标记今天", "示例：cal\n      cal 12 2026"],
    which: ["which [-a] 命令...", "查看命令路径、Shell 内建命令或别名定义", "示例：which ls grep defaults"],
    man: ["man 命令", "显示指定命令的简明中文/Unix 手册页", "示例：man grep"],
    pbcopy: ["命令 | pbcopy", "macOS 专属：将标准输入写入模拟系统剪贴板（同步聚焦剪贴板历史）", "示例：echo \"你好 macOS\" | pbcopy"],
    pbpaste: ["pbpaste", "macOS 专属：输出模拟系统剪贴板中的最新文本", "示例：pbpaste | wc -c"],
    defaults: ["defaults read|write|delete <域> [键] [类型 值]", "macOS 专属：读取或修改系统与应用的偏好设置并立即生效", "常用域与键：\n  defaults write com.apple.dock autohide -bool true\n  defaults write com.apple.finder AppleShowAllFiles -bool true\n  defaults write com.apple.finder AppleShowAllExtensions -bool true\n  defaults write NSGlobalDomain AppleInterfaceStyle Dark\n  defaults read com.apple.dock\n  defaults domains"],
    ps: ["ps [aux|-e|-ef]", "查看当前正在运行的练习应用、系统守护进程与终端 Shell", "示例：ps aux | grep Safari"],
    killall: ["killall [-9] 进程名", "按名称结束运行中的应用，或重启 Finder / Dock", "示例：killall Finder\n      killall Dock\n      killall Notes"],
    zip: ["zip [-r] 归档.zip 文件或目录...", "将练习文件打包为访达兼容的 ZIP 归档", "  -r  递归压缩文件夹\n示例：zip -r album.zip ~/Pictures/旅行相册"],
    unzip: ["unzip [-l] [-d 目标目录] 归档.zip", "查看或解压 ZIP 归档文件", "  -l       仅列出压缩包内文件清单\n  -d 目录  解压到指定文件夹\n示例：unzip -l archive.zip"],
    alias: ["alias [名称='命令']", "定义或查看持久化命令别名（保存在 data.shellAliases）", "示例：alias ll='ls -la'\n      alias"],
    unalias: ["unalias [-a] 名称...", "移除已保存的命令别名（-a 清空全部）", "示例：unalias ll"],
    export: ["export [变量名=值]", "设置或查看当前会话的环境变量", "示例：export GREET=\"Hello Tahoe\" && echo $GREET"],
    env: ["env", "列出当前会话所有环境变量", "示例：env | grep HOME"],
    unset: ["unset 变量名...", "删除当前会话中的自定义环境变量", "示例：unset GREET"],
    history: ["history [-c] [N]", "查看或清空命令历史（-c 清空，N 显示最近 N 条）", "提示：按 ⌃R 可交互式反向搜索历史命令"],
    clear: ["clear", "清空当前终端屏幕（快捷键 ⌃L 或 ⌘K）", "示例：clear"],
    exit: ["exit", "关闭当前终端标签页（仅剩一个标签页时关闭窗口）", "示例：exit"],
    seq: ["seq [起始] 结束", "生成连续整数序列，便于练习管道与重定向", "示例：seq 1 5 | sort -r"]
  };

  function getProfile() {
    const p = data?.prefs?.terminalProfile;
    return Object.hasOwn(PROFILES, p) ? p : "basic";
  }

  function getFontSize() {
    const n = Number(data?.prefs?.terminalFontSize);
    return Number.isFinite(n) ? clamp(Math.round(n), 11, 20) : 13;
  }

  function persistentHistory() {
    if (!Array.isArray(data.shellHistory)) data.shellHistory = [];
    return data.shellHistory;
  }

  function aliasesMap() {
    if (!data.shellAliases || typeof data.shellAliases !== "object") data.shellAliases = {};
    return data.shellAliases;
  }

  function isValidDir(id) {
    if (!id) return false;
    if (id === SYSTEM_DIR_ID) return true;
    if (isUtilityFolder(id)) return true;
    return data.files[id]?.kind === "folder" && !disconnectedFile(id);
  }

  function makeSession(cwd = "home") {
    const hist = Array.isArray(data?.shellHistory) ? [...data.shellHistory] : [];
    const safeCwd = isValidDir(cwd) ? cwd : "home";
    return {
      cwd: safeCwd,
      prevCwd: safeCwd,
      lines: [],
      history: hist,
      cursor: hist.length,
      draft: "",
      savedDraft: "",
      env: {},
      lastStatus: 0,
      searching: false,
      searchQuery: "",
      searchIndex: 0,
      _proInit: true
    };
  }

  function ensureSession(t) {
    if (!t || typeof t !== "object") return makeSession("home");
    if (!isValidDir(t.cwd)) t.cwd = "home";
    if (!t.prevCwd || !isValidDir(t.prevCwd)) t.prevCwd = t.cwd;
    if (!Array.isArray(t.lines)) t.lines = [];
    if (!Array.isArray(t.history)) t.history = [];
    if (!t._proInit) {
      if (!t.history.length && Array.isArray(data?.shellHistory) && data.shellHistory.length) {
        t.history = [...data.shellHistory];
        t.cursor = t.history.length;
      }
      t._proInit = true;
    }
    if (typeof t.cursor !== "number" || t.cursor < 0 || t.cursor > t.history.length) {
      t.cursor = t.history.length;
    }
    if (typeof t.draft !== "string") t.draft = "";
    if (typeof t.savedDraft !== "string") t.savedDraft = "";
    if (!t.env || typeof t.env !== "object") t.env = {};
    if (typeof t.lastStatus !== "number") t.lastStatus = 0;
    t.searching = !!t.searching;
    if (typeof t.searchQuery !== "string") t.searchQuery = "";
    if (typeof t.searchIndex !== "number") t.searchIndex = 0;
    return t;
  }

  function ensureWindow(w) {
    const s = w.state;
    if (!Array.isArray(s.sessions) || !s.sessions.length) {
      s.sessions = [makeSession("home")];
      s.current = 0;
    }
    if (typeof s.current !== "number" || s.current < 0 || s.current >= s.sessions.length) {
      s.current = clamp(Number(s.current) || 0, 0, s.sessions.length - 1);
    }
    s.sessions = s.sessions.map(ensureSession);
    return s.sessions[s.current];
  }

  function fullPathOf(id) {
    if (id === SYSTEM_DIR_ID) return "/System";
    if (id === "__sys_apps") return "/System/Applications";
    if (id === "__sys_lib") return "/System/Library";
    if (id === "__sys_vol") return "/System/Volumes";
    if (id === "clockDisk") return "/Volumes/随行时钟";
    return posixPath(id);
  }

  function shortDirName(cwd) {
    if (cwd === "home") return "~";
    if (cwd === "drive") return "/";
    if (cwd === SYSTEM_DIR_ID) return "System";
    return directoryNames[cwd] || placeName(cwd);
  }

  function promptPlain(cwd) {
    return `练习账户@MacDeck ${shortDirName(cwd)} % `;
  }

  function promptMarkup(cwd) {
    return `<span class="t-user">练习账户@MacDeck</span> <span class="t-dir">${esc(shortDirName(cwd))}</span> <span class="t-sym">%</span> `;
  }

  function promptSpans(cwd, cmd) {
    return {
      k: "spans",
      s: [
        ["t-user", "练习账户@MacDeck"],
        ["", " "],
        ["t-dir", shortDirName(cwd)],
        ["t-sym", " % "],
        ["t-cmd", cmd]
      ]
    };
  }

  function pushLines(t, items) {
    for (const item of items) t.lines.push(item);
    if (t.lines.length > 240) t.lines = t.lines.slice(-240);
  }

  function renderTranscript(lines) {
    if (!lines.length) return "";
    return lines.map(entry => {
      if (typeof entry === "string") return esc(entry);
      if (entry && entry.k === "spans" && Array.isArray(entry.s)) {
        return entry.s.map(([cls, txt]) => cls ? `<span class="${cls}">${esc(txt)}</span>` : esc(txt)).join("");
      }
      if (entry && entry.k === "line") {
        return entry.c ? `<span class="${entry.c}">${esc(entry.t || "")}</span>` : esc(entry.t || "");
      }
      return esc(String(entry ?? ""));
    }).join("\n");
  }

  // --- Environment ---
  function buildEnv(t) {
    return {
      HOME: "/Users/guest",
      USER: "guest",
      LOGNAME: "guest",
      SHELL: "/bin/zsh",
      PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin",
      TERM: "xterm-256color",
      LANG: "zh_CN.UTF-8",
      HOSTNAME: "MacDeck.local",
      TERM_PROGRAM: "Apple_Terminal",
      ...(t.env || {}),
      PWD: fullPathOf(t.cwd),
      OLDPWD: fullPathOf(t.prevCwd || t.cwd),
      "?": String(t.lastStatus || 0)
    };
  }

  function getEnv(t, key, extraEnv) {
    if (extraEnv && Object.hasOwn(extraEnv, key)) return extraEnv[key];
    const env = buildEnv(t);
    return Object.hasOwn(env, key) ? env[key] : "";
  }

  // --- TCC Full Disk Access Guard ---
  function isProtectedPath(raw, resolvedId) {
    const clean = (raw || "").trim();
    if (/^\/System(?:\/|$)/i.test(clean) || /^\/Library(?:\/|$)/i.test(clean)) return true;
    if (/^(?:~|\/Users\/guest)\/Library(?:\/|$)/i.test(clean)) return true;
    if (!resolvedId) return false;
    if (resolvedId === SYSTEM_DIR_ID || resolvedId.startsWith("__sys_")) return true;
    if (resolvedId === "library" || libraryChildren.includes(resolvedId)) return true;
    if (parents(resolvedId).includes("library")) return true;
    return false;
  }

  function checkFullDisk(raw, resolvedId) {
    if (!isProtectedPath(raw, resolvedId)) return null;
    if (typeof secPermissionAllowed === "function" && !secPermissionAllowed("fullDisk", "terminal")) {
      const display = raw || fullPathOf(resolvedId) || "/Library";
      return `Operation not permitted: ${display}\n提示：终端暂无「完全磁盘访问权限」，请前往「系统设置 → 隐私与安全性 → 完全磁盘访问权限」为「终端」开启。`;
    }
    return null;
  }

  // --- Path Resolution & VFS ---
  function virtualEntry(id) {
    if (id === SYSTEM_DIR_ID) return { kind: "folder", name: "System", virtualSystem: true };
    const sys = SYSTEM_CHILDREN.find(([k]) => k === id);
    if (sys) return sys[1];
    return virtualItem(id || "");
  }

  function dirEntries(id, includeHidden = false) {
    if (id === SYSTEM_DIR_ID) return SYSTEM_CHILDREN.slice();
    if (id.startsWith("__sys_")) return [];
    if (id === "drive") {
      const base = [["home", virtualItem("home")], ["apps", virtualItem("apps")], ["library", virtualItem("library")], [SYSTEM_DIR_ID, virtualEntry(SYSTEM_DIR_ID)]];
      return base;
    }
    if (id === "home") {
      const rows = folderItems("home").filter(([k]) => k !== "trash" && k !== "library");
      if (includeHidden) {
        rows.push(["library", virtualItem("library")], ["trash", virtualItem("trash")]);
      }
      return rows;
    }
    return folderItems(id);
  }

  function resolvePath(raw, cwd) {
    if (!raw || raw === ".") return cwd;
    let name = String(raw).trim();
    if (name === "~") return "home";
    if (name === "/") return "drive";
    let id = cwd;
    if (data.shareMounted && /^\/Volumes\/Shared(?:\/|$)/.test(name)) {
      id = "workshare";
      name = name.slice("/Volumes/Shared".length);
    } else if (data.mounted && /^\/Volumes\/随行时钟(?:\/|$)/.test(name)) {
      id = "clockDisk";
      name = name.slice("/Volumes/随行时钟".length);
    } else if (/^\/System(?:\/|$)/i.test(name)) {
      id = SYSTEM_DIR_ID;
      name = name.replace(/^\/System\/?/i, "");
    } else if (/^\/Library(?:\/|$)/i.test(name)) {
      id = "library";
      name = name.replace(/^\/Library\/?/i, "");
    } else if (/^\/Applications\/Utilities(?:\/|$)/i.test(name)) {
      id = "utilities";
      name = name.replace(/^\/Applications\/Utilities\/?/i, "");
    } else if (/^\/Applications(?:\/|$)/i.test(name)) {
      id = "apps";
      name = name.replace(/^\/Applications\/?/i, "");
    } else if (/^(?:~|\/Users\/guest)(?:\/|$)/.test(name)) {
      id = "home";
      name = name.replace(/^(?:~|\/Users\/guest)\/?/, "");
    } else if (name.startsWith("/")) {
      const rest = name.slice(1);
      // Support both POSIX root (/Users/guest/..., /Applications) and legacy utilities.js fallback (/Downloads)
      if (/^Users(?:\/|$)/.test(rest)) {
        const sub = rest.replace(/^Users\/?/, "");
        if (!sub) return "drive";
        if (/^guest(?:\/|$)/.test(sub)) {
          id = "home";
          name = sub.replace(/^guest\/?/, "");
        } else return null;
      } else {
        id = "home";
        name = rest;
      }
    }

    const parts = name.split("/").filter(Boolean);
    for (const part of parts) {
      if (part === ".") continue;
      if (part === "..") {
        if (id === SYSTEM_DIR_ID) id = "drive";
        else if (id.startsWith("__sys_")) id = SYSTEM_DIR_ID;
        else id = enclosingFolder(id);
        continue;
      }
      const lower = part.toLowerCase();
      if (id === SYSTEM_DIR_ID) {
        const hit = SYSTEM_CHILDREN.find(([, f]) => f.name.toLowerCase() === lower);
        if (hit) { id = hit[0]; continue; }
        return null;
      }
      if (id === "drive") {
        if (lower === "system") { id = SYSTEM_DIR_ID; continue; }
        if (lower === "library" || part === "资源库") { id = "library"; continue; }
        if (lower === "applications" || part === "应用程序") { id = "apps"; continue; }
        if (lower === "users") { id = "home"; continue; }
      }
      const rows = dirEntries(id, true);
      const exact = rows.find(([k, entry]) => entry.name === part || directoryNames[k] === part);
      if (exact) { id = exact[0]; continue; }
      const ci = rows.find(([k, entry]) =>
        entry.name.toLowerCase() === lower ||
        (directoryNames[k] && directoryNames[k].toLowerCase() === lower) ||
        (places[k] && places[k][0] === part)
      );
      if (ci) { id = ci[0]; continue; }
      const key = Object.keys(directoryNames).find(k =>
        directoryNames[k].toLowerCase() === lower || places[k]?.[0] === part
      );
      if (key && (id === "home" || (key === "utilities" && id === "apps") || (libraryChildren.includes(key) && id === "library"))) {
        id = key;
        continue;
      }
      return null;
    }
    return id;
  }

  function resolveParentAndName(raw, cwd) {
    const clean = String(raw || "").replace(/\/+$/, "");
    if (!clean) return { parentId: null, name: "" };
    const slash = clean.lastIndexOf("/");
    if (slash < 0) return { parentId: cwd, name: clean };
    const dirStr = clean.slice(0, slash) || "/";
    const base = clean.slice(slash + 1);
    return { parentId: resolvePath(dirStr, cwd), name: base };
  }

  function globToRegex(pattern, caseInsensitive = false) {
    const escaped = String(pattern).replace(/[.+^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, ".*")
      .replace(/\?/g, ".");
    return new RegExp("^" + escaped + "$", caseInsensitive ? "i" : "");
  }

  function expandGlob(raw, cwd) {
    const slash = raw.lastIndexOf("/");
    const dirPart = slash >= 0 ? raw.slice(0, slash + 1) : "";
    const pat = slash >= 0 ? raw.slice(slash + 1) : raw;
    if (!/[*?]/.test(pat)) return [raw];
    const dirId = dirPart ? resolvePath(dirPart.replace(/\/$/, "") || "/", cwd) : cwd;
    if (!dirId) return [raw];
    const includeHidden = pat.startsWith(".");
    const re = globToRegex(pat, false);
    const matches = dirEntries(dirId, includeHidden)
      .map(([k, f]) => directoryNames[k] || f.name)
      .filter(n => re.test(n))
      .sort((a, b) => a.localeCompare(b, "zh-CN"));
    return matches.length ? matches.map(n => dirPart + n) : [raw];
  }

  // --- Shell Lexer & Parser ---
  function lex(input) {
    const tokens = [];
    let i = 0;
    const len = input.length;
    let parts = null;

    const pushPart = (text, quoted) => {
      if (!parts) parts = [];
      const last = parts[parts.length - 1];
      if (last && last.quoted === quoted) last.text += text;
      else parts.push({ text, quoted });
    };
    const flushWord = () => {
      if (parts !== null) {
        tokens.push({ word: true, parts });
        parts = null;
      }
    };

    while (i < len) {
      const ch = input[i];
      if (/\s/.test(ch)) {
        flushWord();
        i++;
        continue;
      }
      if (ch === "#" && parts === null) {
        break;
      }
      if (ch === "&" && input[i + 1] === "&") {
        flushWord();
        tokens.push({ op: "&&" });
        i += 2;
        continue;
      }
      if (ch === "|" && input[i + 1] === "|") {
        flushWord();
        tokens.push({ op: "||" });
        i += 2;
        continue;
      }
      if (ch === ">" && input[i + 1] === ">") {
        flushWord();
        tokens.push({ op: ">>" });
        i += 2;
        continue;
      }
      if (ch === ";" || ch === "|" || ch === ">") {
        flushWord();
        tokens.push({ op: ch });
        i++;
        continue;
      }
      if (ch === "'") {
        i++;
        let buf = "";
        let closed = false;
        while (i < len) {
          if (input[i] === "'") { closed = true; i++; break; }
          buf += input[i++];
        }
        if (!closed) return { error: "zsh: 语法错误：缺少结束单引号。" };
        pushPart(buf, "'");
        continue;
      }
      if (ch === '"') {
        i++;
        let buf = "";
        let closed = false;
        while (i < len) {
          if (input[i] === '"') { closed = true; i++; break; }
          if (input[i] === "\\" && i + 1 < len && ['"', "\\", "$", "`"].includes(input[i + 1])) {
            buf += input[i + 1];
            i += 2;
            continue;
          }
          buf += input[i++];
        }
        if (!closed) return { error: "zsh: 语法错误：缺少结束双引号。" };
        pushPart(buf, '"');
        continue;
      }
      if (ch === "\\") {
        if (i + 1 >= len) return { error: "zsh: 语法错误：末尾存在未完成的转义字符。" };
        pushPart(input[i + 1], "\\");
        i += 2;
        continue;
      }
      pushPart(ch, "");
      i++;
    }
    flushWord();
    return { tokens };
  }

  function parseSequences(tokens) {
    // Splits tokens into [{ connector: null|"&&"|"||"|";", stages: [{ words, redirect }] }]
    const sequences = [];
    let currentSeq = { connector: null, stages: [] };
    let currentStage = { words: [], redirect: null };

    const pushStage = () => {
      if (!currentStage.words.length && !currentStage.redirect) return false;
      if (!currentStage.words.length && currentStage.redirect) return "MISSING_CMD";
      currentSeq.stages.push(currentStage);
      currentStage = { words: [], redirect: null };
      return true;
    };

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.op === ">" || tok.op === ">>") {
        const next = tokens[i + 1];
        if (!next || !next.word) return { error: `zsh: 语法错误：${tok.op} 后面缺少目标文件名。` };
        currentStage.redirect = { append: tok.op === ">>", targetToken: next };
        i++;
        continue;
      }
      if (tok.op === "|") {
        const ok = pushStage();
        if (ok !== true) return { error: "zsh: 语法错误：管道符 | 附近缺少命令。" };
        continue;
      }
      if (tok.op === ";" || tok.op === "&&" || tok.op === "||") {
        const ok = pushStage();
        if (ok === "MISSING_CMD") return { error: "zsh: 语法错误：重定向缺少命令。" };
        if (currentSeq.stages.length) {
          sequences.push(currentSeq);
          currentSeq = { connector: tok.op, stages: [] };
        } else if (tok.op !== ";") {
          return { error: `zsh: 语法错误：意外的运算符 ${tok.op}。` };
        }
        continue;
      }
      currentStage.words.push(tok);
    }

    const ok = pushStage();
    if (ok === "MISSING_CMD") return { error: "zsh: 语法错误：重定向缺少命令。" };
    if (currentSeq.stages.length) sequences.push(currentSeq);
    else if (currentSeq.connector === "&&" || currentSeq.connector === "||") {
      return { error: `zsh: 语法错误：${currentSeq.connector} 后面缺少后续命令。` };
    }
    return { sequences };
  }

  function expandWord(token, t, extraEnv) {
    let out = "";
    let unquotedGlob = false;
    let isQuoted = false;
    for (const part of token.parts) {
      if (part.quoted === "'") {
        isQuoted = true;
        out += part.text;
      } else if (part.quoted === "\\") {
        isQuoted = true;
        out += part.text;
      } else {
        if (part.quoted === '"') isQuoted = true;
        const expanded = part.text.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*|\?)\}|\$([A-Za-z_][A-Za-z0-9_]*|\?)/g, (_, a, b) => {
          return getEnv(t, a || b, extraEnv);
        });
        if (part.quoted === "" && /[*?]/.test(expanded)) unquotedGlob = true;
        out += expanded;
      }
    }
    return { value: out, unquotedGlob, isQuoted };
  }

  function expandTokenAliases(tokens, depth = 0, usedAtPos = new Set()) {
    if (depth > 8 || !tokens.length) return tokens;
    const map = aliasesMap();
    const out = [];
    let atCmdPos = true;

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.op) {
        out.push(tok);
        atCmdPos = tok.op === ";" || tok.op === "&&" || tok.op === "||" || tok.op === "|";
        continue;
      }
      if (atCmdPos && tok.word && tok.parts.every(p => p.quoted === "")) {
        const name = tok.parts.map(p => p.text).join("");
        // Skip inline env assignments (FOO=bar) so following word stays at command position
        if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(name)) {
          out.push(tok);
          continue;
        }
        if (Object.hasOwn(map, name) && !usedAtPos.has(name)) {
          const lexed = lex(map[name]);
          if (!lexed.error && lexed.tokens.length) {
            const nextUsed = new Set(usedAtPos);
            nextUsed.add(name);
            const expanded = expandTokenAliases(lexed.tokens, depth + 1, nextUsed);
            out.push(...expanded);
            atCmdPos = false;
            continue;
          }
        }
      }
      out.push(tok);
      atCmdPos = false;
    }
    return out;
  }

  function formatBytesHuman(bytes) {
    if (bytes == null || Number.isNaN(bytes)) return "0B";
    if (bytes < 1024) return bytes + "B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + "K";
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + "M";
    return (bytes / (1024 * 1024 * 1024)).toFixed(1) + "G";
  }

  function formatUnixDate(ts) {
    const d = new Date(ts || Date.now());
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const mon = months[d.getMonth()];
    const day = String(d.getDate()).padStart(2, " ");
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${mon} ${day} ${hh}:${mm}`;
  }

  function itemColorClass(f) {
    if (!f) return "";
    if (f.kind === "folder" || f.kind === "volume") return "t-dir";
    if (f.kind === "app") return "t-exec";
    if (f.kind === "zip" || f.kind === "dmg") return "t-arch";
    return "";
  }

  function calcDirBytes(id, visited = new Set()) {
    if (!id || visited.has(id)) return 0;
    visited.add(id);
    const f = virtualEntry(id);
    if (!f) return 0;
    if (f.kind !== "folder") return fileBytes(f) || 0;
    let sum = 0;
    for (const [cid] of dirEntries(id, false)) {
      sum += calcDirBytes(cid, visited);
    }
    return sum;
  }

  function resolveAppKey(input) {
    if (!input) return null;
    const raw = String(input).trim().replace(/\.app$/i, "");
    const lower = raw.toLowerCase();
    if (APP_ALIASES[lower]) return APP_ALIASES[lower];
    const compact = lower.replace(/\s+/g, "");
    if (APP_ALIASES[compact]) return APP_ALIASES[compact];
    for (const key of Object.keys(appInfo)) {
      if (key.toLowerCase() === lower || nameOf(key).toLowerCase() === lower) return key;
    }
    return null;
  }

  function writeTextToVfs(targetRaw, cwd, content, append) {
    const { parentId, name } = resolveParentAndName(targetRaw, cwd);
    const tcc = checkFullDisk(targetRaw, parentId);
    if (tcc) return { error: tcc };
    if (!parentId || !targetFolder(parentId)) {
      return { error: `zsh: 无法写入「${targetRaw}」：请在桌面、下载、文稿、图片或自定义子目录中写入文件。` };
    }
    if (!name || name === "." || name === ".." || name.includes(":")) {
      return { error: `zsh: 无效的文件名：${name || targetRaw}` };
    }
    const existing = childrenOf(parentId).find(([, f]) => f.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      const [id, f] = existing;
      if (f.kind === "folder") return { error: `zsh: ${targetRaw}: 是一个目录` };
      if (f.kind !== "text") return { error: `zsh: ${targetRaw}: 无法重定向写入非文本文件` };
      if (f.locked) return { error: `zsh: ${targetRaw}: 文件已锁定，无法写入` };
      checkpoint();
      const prev = f.text || "";
      const next = append ? (prev && !prev.endsWith("\n") && content ? prev + "\n" + content : prev + content) : content;
      f.text = next;
      f.date = Date.now();
      delete f.rich;
      syncFiles();
      return { id, created: false };
    }
    const created = addFile(parentId, name, "text", { text: content });
    return { id: created, created: true };
  }

  function readInputSources(t, files, stdin) {
    if (!files.length) {
      if (stdin != null) return { sources: [{ label: "", text: stdin }], errors: [] };
      return { sources: [], errors: ["缺少文件参数（也可以通过管道 | 传入文本）。"] };
    }
    const sources = [];
    const errors = [];
    for (const raw of files) {
      const id = resolvePath(raw, t.cwd);
      const tcc = checkFullDisk(raw, id);
      if (tcc) { errors.push(tcc); continue; }
      const f = virtualEntry(id);
      if (!f) { errors.push(`${raw}: 找不到文件或目录`); continue; }
      if (f.kind === "folder") { errors.push(`${raw}: 是一个目录`); continue; }
      if (f.kind !== "text") { errors.push(`${raw}: 请选择纯文本文稿。`); continue; }
      signal("readText", id);
      sources.push({ id, label: raw, text: f.text || "" });
    }
    return { sources, errors };
  }

  // --- Builtin & Utility Command Executors ---
  function ok(stdout = "", rich = null) {
    return { stdout, stderr: "", status: 0, rich };
  }
  function fail(stderr, status = 1, stdout = "", rich = null) {
    return { stdout, stderr, status, rich };
  }

  function runCommand(t, w, command, args, stdin, isPiped) {
    switch (command) {
      case "true": return ok("");
      case "false": return fail("", 1);

      case "help": {
        const rows = [
          { k: "spans", s: [["t-info t-bold", "MacDeck Terminal Pro — macOS Tahoe zsh 常用命令速查"]] },
          { k: "spans", s: [["t-dim", "─────────────────────────────────────────────────────────"]] },
          { k: "spans", s: [["t-dir", "目录与文件  "], ["", "pwd  ls [-alh]  cd [~|-|..]  tree  find  stat  file  du  df"]] },
          { k: "spans", s: [["t-dir", "增删与整理  "], ["", "mkdir [-p]  touch  cp [-r]  mv  rm [-rf]  rmdir  zip  unzip"]] },
          { k: "spans", s: [["t-dir", "文本与管道  "], ["", "cat [-n]  echo  grep [-inr]  head  tail  wc  sort  uniq  seq"]] },
          { k: "spans", s: [["t-exec", "macOS 专属  "], ["", "open [-a App|-R]  pbcopy  pbpaste  defaults  sw_vers  ps  killall"]] },
          ...(typeof terminalLiveHelp === "function" ? [{ k: "spans", s: [["t-info", "实时联网    "], ["", Object.keys(terminalLiveHelp()).join("  ")]] }] : []),
          { k: "spans", s: [["t-warn", "Shell 环境  "], ["", "alias  unalias  export  env  unset  history  which  man  cal  date  clear"]] },
          { k: "spans", s: [["t-dim", "语法与热键  "], ["", "支持管道 | 、重定向 > / >> 、串联 && / ; 、变量 $PWD"]] },
          { k: "spans", s: [["t-dim", "            "], ["", "Tab 补全 · ↑↓ 历史 · ⌃R 搜索历史 · ⌃C 取消 · ⌃L 清屏 · ⌘+/⌘- 缩放"]] },
          { k: "spans", s: [["t-dim", "试试："], ["t-cmd", "cd ~/Downloads && ls -lh"], ["t-dim", "  或  "], ["t-cmd", "cat ~/Desktop/写给你的信.txt | grep Mac | wc -l"]] }
        ];
        const plain = rows.map(r => r.s.map(x => x[1]).join("")).join("\n");
        return ok(plain, rows);
      }

      case "pwd": {
        signal("pwd", t.cwd);
        return ok(fullPathOf(t.cwd));
      }

      case "whoami": return ok("guest");
      case "hostname": return ok("MacDeck.local");

      case "uname": {
        const all = args.includes("-a");
        if (all) return ok("Darwin MacDeck.local 25.0.0 Darwin Kernel Version 25.0.0: macOS Tahoe 26.0 arm64");
        const parts = [];
        if (!args.length || args.includes("-s")) parts.push("Darwin");
        if (args.includes("-n")) parts.push("MacDeck.local");
        if (args.includes("-r")) parts.push("25.0.0");
        if (args.includes("-v")) parts.push("Darwin Kernel Version 25.0.0: macOS Tahoe 26.0");
        if (args.includes("-m")) parts.push("arm64");
        if (args.includes("-p")) parts.push("arm");
        return ok(parts.join(" ") || "Darwin");
      }

      case "sw_vers": {
        if (args.includes("-productName")) return ok("macOS");
        if (args.includes("-productVersion")) return ok("26.0");
        if (args.includes("-buildVersion")) return ok("26A340");
        const lines = [
          "ProductName:\t\tmacOS",
          "ProductVersion:\t\t26.0",
          "BuildVersion:\t\t26A340",
          "MacDeck:\t\t14.0 (Tahoe)"
        ];
        const rich = [
          { k: "spans", s: [["t-dim", "ProductName:     "], ["t-bold", "macOS"]] },
          { k: "spans", s: [["t-dim", "ProductVersion:  "], ["t-info", "26.0"]] },
          { k: "spans", s: [["t-dim", "BuildVersion:    "], ["", "26A340"]] },
          { k: "spans", s: [["t-dim", "MacDeck:         "], ["t-exec", "14.0 (Tahoe)"]] }
        ];
        return ok(lines.join("\n"), rich);
      }

      case "date": {
        const d = new Date();
        const fmt = args.find(a => a.startsWith("+"));
        if (fmt) {
          const pad = n => String(n).padStart(2, "0");
          const out = fmt.slice(1)
            .replaceAll("%Y", String(d.getFullYear()))
            .replaceAll("%m", pad(d.getMonth() + 1))
            .replaceAll("%d", pad(d.getDate()))
            .replaceAll("%H", pad(d.getHours()))
            .replaceAll("%M", pad(d.getMinutes()))
            .replaceAll("%S", pad(d.getSeconds()))
            .replaceAll("%s", String(Math.floor(d.getTime() / 1000)));
          return ok(out);
        }
        const pad = n => String(n).padStart(2, "0");
        return ok(`${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${dayNames[d.getDay()]} ${pad(d.getHours())}时${pad(d.getMinutes())}分${pad(d.getSeconds())}秒 CST`);
      }

      case "cal": {
        const now = new Date();
        let month = now.getMonth() + 1;
        let year = now.getFullYear();
        const nums = args.filter(a => /^\d+$/.test(a)).map(Number);
        if (nums.length === 1) {
          if (nums[0] >= 1 && nums[0] <= 12) month = nums[0];
          else if (nums[0] >= 1900 && nums[0] <= 2999) year = nums[0];
        } else if (nums.length >= 2) {
          month = clamp(nums[0], 1, 12);
          year = clamp(nums[1], 1900, 2999);
        }
        const firstDay = new Date(year, month - 1, 1).getDay();
        const totalDays = new Date(year, month, 0).getDate();
        const title = `${year}年 ${month}月`;
        const padTitle = " ".repeat(Math.max(0, Math.floor((20 - title.length) / 2))) + title;
        const header = "日 一 二 三 四 五 六";
        const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;
        const todayDate = now.getDate();
        const plainRows = [padTitle, header];
        const richRows = [
          { k: "spans", s: [["t-info t-bold", padTitle]] },
          { k: "spans", s: [["t-dim", header]] }
        ];
        let weekPlain = "   ".repeat(firstDay);
        let weekSpans = firstDay ? [["", "   ".repeat(firstDay)]] : [];
        let col = firstDay;
        for (let day = 1; day <= totalDays; day++) {
          const cell = String(day).padStart(2, " ");
          const sep = col < 6 ? " " : "";
          weekPlain += cell + sep;
          if (isCurrentMonth && day === todayDate) {
            weekSpans.push(["t-match", cell]);
            if (sep) weekSpans.push(["", sep]);
          } else {
            weekSpans.push(["", cell + sep]);
          }
          col++;
          if (col === 7 || day === totalDays) {
            plainRows.push(weekPlain.trimEnd());
            richRows.push({ k: "spans", s: weekSpans });
            weekPlain = "";
            weekSpans = [];
            col = 0;
          }
        }
        return ok(plainRows.join("\n"), richRows);
      }

      case "echo": {
        let idx = 0;
        let interpret = false;
        while (idx < args.length && /^-[neE]+$/.test(args[idx])) {
          if (args[idx].includes("e")) interpret = true;
          idx++;
        }
        let text = args.slice(idx).join(" ");
        if (interpret) {
          text = text.replace(/\\n/g, "\n").replace(/\\t/g, "\t").replace(/\\\\/g, "\\");
        }
        return ok(text);
      }

      case "seq": {
        const nums = args.map(Number).filter(n => !Number.isNaN(n));
        if (!nums.length) return fail("seq: 用法：seq [起始] 结束");
        const start = nums.length >= 2 ? nums[0] : 1;
        const end = nums.length >= 2 ? nums[1] : nums[0];
        const step = start <= end ? 1 : -1;
        const out = [];
        for (let n = start; step > 0 ? n <= end : n >= end; n += step) {
          out.push(String(n));
          if (out.length >= 200) break;
        }
        return ok(out.join("\n"));
      }

      case "clear": {
        t.lines = [];
        return ok("");
      }

      case "history": {
        if (args.includes("-c")) {
          t.history = [];
          t.cursor = 0;
          data.shellHistory = [];
          save();
          return ok("");
        }
        const nArg = args.find(a => /^\d+$/.test(a));
        const list = t.history;
        const start = nArg ? Math.max(0, list.length - Number(nArg)) : 0;
        const out = list.slice(start).map((cmd, idx) => `${String(start + idx + 1).padStart(4, " ")}  ${cmd}`);
        return ok(out.join("\n"));
      }

      case "env":
      case "printenv": {
        const env = buildEnv(t);
        if (args.length && command === "printenv") {
          const val = env[args[0]];
          return val !== undefined ? ok(val) : fail("", 1);
        }
        const out = Object.entries(env)
          .filter(([k]) => k !== "?")
          .map(([k, v]) => `${k}=${v}`);
        return ok(out.join("\n"));
      }

      case "export": {
        if (!args.length) {
          const env = buildEnv(t);
          return ok(Object.entries(env).filter(([k]) => k !== "?").map(([k, v]) => `${k}=${v}`).join("\n"));
        }
        for (const item of args) {
          const eq = item.indexOf("=");
          if (eq > 0) {
            const k = item.slice(0, eq);
            const v = item.slice(eq + 1);
            if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(k)) return fail(`export: 无效的变量名：${k}`);
            t.env[k] = v;
          }
        }
        return ok("");
      }

      case "unset": {
        for (const k of args) delete t.env[k];
        return ok("");
      }

      case "alias": {
        const map = aliasesMap();
        if (!args.length) {
          const rows = Object.entries(map).sort(([a], [b]) => a.localeCompare(b))
            .map(([k, v]) => `${k}='${v}'`);
          return ok(rows.join("\n"));
        }
        const out = [];
        for (const arg of args) {
          const eq = arg.indexOf("=");
          if (eq > 0) {
            const name = arg.slice(0, eq).trim();
            const val = arg.slice(eq + 1);
            if (!/^[A-Za-z0-9_.-]+$/.test(name)) return fail(`alias: 无效的别名：${name}`);
            map[name] = val;
            save();
            signal("shellAlias", name);
          } else {
            if (Object.hasOwn(map, arg)) out.push(`${arg}='${map[arg]}'`);
            else return fail(`alias: ${arg}: 未找到该别名`);
          }
        }
        return ok(out.join("\n"));
      }

      case "unalias": {
        const map = aliasesMap();
        if (!args.length) return fail("unalias: 用法：unalias [-a] 名称...");
        if (args.includes("-a")) {
          data.shellAliases = {};
          save();
          signal("shellAlias", "unalias");
          return ok("");
        }
        for (const name of args) {
          if (!Object.hasOwn(map, name)) return fail(`unalias: ${name}: 未找到该别名`);
          delete map[name];
        }
        save();
        signal("shellAlias", "unalias");
        return ok("");
      }

      case "which": {
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return fail("which: 请指定要查询的命令名称。");
        const map = aliasesMap();
        const out = [];
        let missing = false;
        for (const cmd of targets) {
          if (Object.hasOwn(map, cmd)) {
            out.push(`${cmd}: aliased to ${map[cmd]}`);
          } else if (BUILTINS.has(cmd)) {
            out.push(`${cmd}: shell built-in command`);
          } else if (BIN_COMMANDS.has(cmd) || (typeof terminalLiveMatch === "function" && terminalLiveMatch(cmd))) {
            const prefix = ["ls", "cat", "cp", "mv", "rm", "mkdir", "rmdir", "ps", "date", "hostname"].includes(cmd) ? "/bin/" : "/usr/bin/";
            out.push(prefix + cmd);
          } else {
            out.push(`${cmd} not found`);
            missing = true;
          }
        }
        return missing ? fail(out.join("\n"), 1) : ok(out.join("\n"));
      }

      case "man": {
        const target = args.find(a => !a.startsWith("-"));
        if (!target) return fail("man: 请指定命令名，例如 man grep 或 man defaults。");
        const page = MAN_PAGES[target] || (typeof terminalLiveHelp === "function" ? terminalLiveHelp()[target] : null);
        if (!page) return fail(`No manual entry for ${target}\n提示：输入 help 查看所有内置命令。`);
        const [syn, desc, body] = page;
        const rich = [
          { k: "spans", s: [["t-info t-bold", `${target.toUpperCase()}(1)`], ["t-dim", "  —  MacDeck macOS 手册"]] },
          { k: "spans", s: [["t-warn", "用法  "], ["t-cmd", syn]] },
          { k: "spans", s: [["t-warn", "说明  "], ["", desc]] },
          ...body.split("\n").map(line => ({ k: "line", t: line, c: "" }))
        ];
        const plain = `${target.toUpperCase()}(1)\n用法：${syn}\n说明：${desc}\n${body}`;
        return ok(plain, rich);
      }

      case "cd": {
        const targetRaw = args[0] || "~";
        if (targetRaw === "-") {
          const prev = t.prevCwd && isValidDir(t.prevCwd) ? t.prevCwd : t.cwd;
          t.prevCwd = t.cwd;
          t.cwd = prev;
          signal("cd", t.cwd);
          return ok(fullPathOf(t.cwd));
        }
        const id = resolvePath(targetRaw, t.cwd);
        const tcc = checkFullDisk(targetRaw, id);
        if (tcc) return fail(`cd: ${tcc}`);
        const f = virtualEntry(id);
        if (!f) return fail(`cd: 找不到文件或目录：${targetRaw}`);
        if (f.kind !== "folder") return fail(`cd: 目标不是文件夹：${targetRaw}`);
        t.prevCwd = t.cwd;
        t.cwd = id;
        signal("cd", id);
        return ok("");
      }

      case "ls": {
        let showAll = false, longFmt = false, human = false, onePerLine = false, rev = false, bySize = false, byTime = false;
        const targets = [];
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (/[aA]/.test(a)) showAll = true;
            if (a.includes("l")) longFmt = true;
            if (a.includes("h")) human = true;
            if (a.includes("1")) onePerLine = true;
            if (a.includes("r")) rev = true;
            if (a.includes("S")) bySize = true;
            if (a.includes("t")) byTime = true;
          } else targets.push(a);
        }
        if (!targets.length) targets.push(".");
        const plainAll = [];
        const richAll = [];
        const errs = [];

        for (let ti = 0; ti < targets.length; ti++) {
          const raw = targets[ti];
          const id = resolvePath(raw, t.cwd);
          const tcc = checkFullDisk(raw, id);
          if (tcc) { errs.push(`ls: ${tcc}`); continue; }
          const f = virtualEntry(id);
          if (!f) { errs.push(`ls: 找不到文件或目录：${raw}`); continue; }
          if (targets.length > 1) {
            if (ti > 0) { plainAll.push(""); richAll.push(""); }
            plainAll.push(`${raw}:`);
            richAll.push({ k: "spans", s: [["t-info", `${raw}:`]] });
          }
          if (f.kind !== "folder") {
            const name = directoryNames[id] || f.name;
            if (longFmt) {
              const sz = human ? formatBytesHuman(fileBytes(f) || 0) : String(fileBytes(f) ?? 0);
              const line = `-rw-r--r--  guest  staff  ${sz.padStart(7)}  ${formatUnixDate(f.date)}  ${name}`;
              plainAll.push(line);
              richAll.push({ k: "spans", s: [["t-dim", `-rw-r--r--  guest  staff  ${sz.padStart(7)}  ${formatUnixDate(f.date)}  `], [itemColorClass(f), name]] });
            } else {
              plainAll.push(name);
              richAll.push({ k: "line", t: name, c: itemColorClass(f) });
            }
            continue;
          }
          signal("ls", id);
          let rows = dirEntries(id, showAll || !!data.prefs.showHidden);
          if (bySize) rows.sort(([, a], [, b]) => (fileBytes(b) || 0) - (fileBytes(a) || 0));
          else if (byTime) rows.sort(([, a], [, b]) => (b.date || 0) - (a.date || 0));
          else rows.sort(([ka, a], [kb, b]) => (directoryNames[ka] || a.name).localeCompare(directoryNames[kb] || b.name, "zh-CN"));
          if (rev) rows.reverse();

          if (longFmt) {
            for (const [k, item] of rows) {
              const name = directoryNames[k] || item.name;
              const perms = item.kind === "folder" ? "drwxr-xr-x" : item.kind === "app" ? "drwxr-xr-x" : item.locked ? "-r--r--r--" : "-rw-r--r--";
              const rawBytes = item.kind === "folder" ? dirEntries(k, false).length * 64 : (fileBytes(item) ?? 0);
              const sz = human ? formatBytesHuman(rawBytes) : String(rawBytes);
              const dt = formatUnixDate(item.date);
              const meta = `${perms}  guest  staff  ${sz.padStart(7)}  ${dt}  `;
              plainAll.push(meta + name);
              richAll.push({ k: "spans", s: [["t-dim", meta], [itemColorClass(item), name]] });
            }
          } else if (isPiped || onePerLine) {
            for (const [k, item] of rows) {
              const name = directoryNames[k] || item.name;
              plainAll.push(name);
              richAll.push({ k: "line", t: name, c: itemColorClass(item) });
            }
          } else if (rows.length) {
            const spans = [];
            const names = [];
            rows.forEach(([k, item], idx) => {
              const name = directoryNames[k] || item.name;
              names.push(name);
              if (idx > 0) spans.push(["", "    "]);
              spans.push([itemColorClass(item), name]);
            });
            plainAll.push(names.join("    "));
            richAll.push({ k: "spans", s: spans });
          }
        }
        if (errs.length) return fail(errs.join("\n"), 1, plainAll.join("\n"), richAll.length ? richAll : null);
        return ok(plainAll.join("\n"), richAll);
      }

      case "cat": {
        const numbered = args.includes("-n");
        const files = args.filter(a => !a.startsWith("-"));
        const { sources, errors } = readInputSources(t, files, stdin);
        if (errors.length && !sources.length) return fail(errors.map(e => "cat: " + e).join("\n"));
        let lineNo = 1;
        const out = [];
        for (const src of sources) {
          if (!numbered) out.push(src.text);
          else {
            const lines = src.text.split("\n");
            for (const l of lines) out.push(`${String(lineNo++).padStart(5, " ")}\t${l}`);
          }
        }
        const text = out.join("\n");
        return errors.length ? fail(errors.map(e => "cat: " + e).join("\n"), 1, text) : ok(text);
      }

      case "mkdir": {
        const recursive = args.includes("-p");
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return fail("mkdir: 请指定要新建的文件夹名称。");
        for (const raw of targets) {
          const clean = raw.replace(/\/+$/, "");
          if (!clean) continue;
          const tcc = checkFullDisk(clean, resolvePath(clean, t.cwd));
          if (tcc) return fail(`mkdir: ${tcc}`);
          if (recursive) {
            let baseId = t.cwd;
            let rest = clean;
            if (/^(?:~|\/Users\/guest)(?:\/|$)/.test(rest)) {
              baseId = "home";
              rest = rest.replace(/^(?:~|\/Users\/guest)\/?/, "");
            } else if (rest.startsWith("/")) {
              baseId = "home";
              rest = rest.slice(1);
            }
            const segs = rest.split("/").filter(Boolean);
            let cur = baseId;
            let lastCreated = null;
            for (const seg of segs) {
              if (seg === ".") continue;
              if (seg === "..") { cur = enclosingFolder(cur); continue; }
              const next = resolvePath(seg, cur);
              if (next) {
                const f = virtualEntry(next);
                if (f?.kind !== "folder") return fail(`mkdir: ${seg}: 已存在同名非文件夹项目`);
                cur = next;
                continue;
              }
              if (!targetFolder(cur)) return fail("mkdir: 请在桌面、下载、文稿、图片或子目录中创建文件夹。");
              if (!seg || [".", ".."].includes(seg) || seg.includes(":")) return fail(`mkdir: 请指定有效的名称：${seg}`);
              cur = addFile(cur, seg, "folder", {});
              lastCreated = cur;
            }
            if (lastCreated) signal("shellCreate", "folder", lastCreated);
          } else {
            const { parentId, name } = resolveParentAndName(clean, t.cwd);
            if (!parentId || !targetFolder(parentId)) return fail("mkdir: 在桌面、下载或文稿目录里试试。");
            if (!name || [".", ".."].includes(name) || name.includes(":")) return fail("mkdir: 请指定有效的名称。");
            if (uniqueName(name, parentId) !== name) return fail(`mkdir: ${name}: 已经有同名项目。`);
            const created = addFile(parentId, name, "folder", {});
            signal("shellCreate", "folder", created);
          }
        }
        return ok("");
      }

      case "touch": {
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return fail("touch: 请指定文件名。");
        for (const raw of targets) {
          const existingId = resolvePath(raw, t.cwd);
          const tcc = checkFullDisk(raw, existingId);
          if (tcc) return fail(`touch: ${tcc}`);
          if (existingId && data.files[existingId]) {
            data.files[existingId].date = Date.now();
            syncFiles();
            continue;
          }
          const { parentId, name } = resolveParentAndName(raw, t.cwd);
          if (!parentId || !targetFolder(parentId)) return fail("touch: 在桌面、下载或文稿目录里试试。");
          if (!name || [".", ".."].includes(name) || name.includes(":")) return fail("touch: 请指定有效的名称。");
          if (uniqueName(name, parentId) !== name) return fail(`touch: ${name}: 已经有同名项目。`);
          const created = addFile(parentId, name, "text", { text: "" });
          signal("shellCreate", "text", created);
        }
        return ok("");
      }

      case "cp":
      case "mv": {
        const recursive = args.some(a => a === "-r" || a === "-R" || /^-[a-zA-Z]*[rR]/.test(a));
        const names = args.filter(a => !a.startsWith("-"));
        if (names.length < 2) return fail(`${command}: 用法：${command} ${command === "cp" ? "[-r] " : ""}源路径 目标路径`);
        const destRaw = names[names.length - 1];
        const srcRaws = names.slice(0, -1);
        const destId = resolvePath(destRaw, t.cwd);
        const destEntry = virtualEntry(destId);
        const destIsDir = destEntry?.kind === "folder";

        if (srcRaws.length > 1 && (!destId || !destIsDir)) {
          return fail(`${command}: 多个源文件时，目标必须是已存在的文件夹。`);
        }

        for (const srcRaw of srcRaws) {
          const srcId = resolvePath(srcRaw, t.cwd);
          const tcc = checkFullDisk(srcRaw, srcId);
          if (tcc) return fail(`${command}: ${tcc}`);
          const srcFile = data.files[srcId];
          if (!srcFile) return fail(`${command}: 找不到文件或目录：${srcRaw}`);

          if (destIsDir) {
            if (!targetFolder(destId) || parents(destId).includes(srcId)) {
              return fail(`${command}: 请指定一个已存在的普通目标文件夹。`);
            }
            if (srcFile.kind === "folder" && command === "cp" && !recursive) {
              return fail("cp: 复制整个目录请加 -r 或 -R。");
            }
            if (command === "mv" && srcFile.locked) {
              return fail(`mv: ${srcFile.name}: 文件已锁定。`);
            }
            transfer([srcId], destId, command === "cp");
          } else {
            // Rename or copy to new file name
            const { parentId, name } = resolveParentAndName(destRaw, t.cwd);
            const tccDest = checkFullDisk(destRaw, parentId);
            if (tccDest) return fail(`${command}: ${tccDest}`);
            if (!parentId || !targetFolder(parentId)) {
              return fail(`${command}: 请指定一个已存在的目标文件夹。`);
            }
            if (!name || [".", ".."].includes(name) || name.includes(":")) {
              return fail(`${command}: 目标名称无效：${destRaw}`);
            }
            if (srcFile.kind === "folder" && command === "cp" && !recursive) {
              return fail("cp: 复制整个目录请加 -r 或 -R。");
            }
            if (command === "mv") {
              if (srcFile.locked) return fail(`mv: ${srcFile.name}: 文件已锁定。`);
              if (parents(parentId).includes(srcId)) return fail("mv: 文件夹不能移进它自己。");
              if (uniqueName(name, parentId, srcId) !== name) return fail(`mv: ${name}: 目标已存在同名项目。`);
              checkpoint();
              srcFile.parent = parentId;
              srcFile.name = name;
              srcFile.date = Date.now();
              syncFiles();
              signal("rename", srcId);
            } else {
              if (uniqueName(name, parentId) !== name) return fail(`cp: ${name}: 目标已存在同名项目。`);
              checkpoint();
              const copyId = cloneFile(srcId, parentId);
              data.files[copyId].name = name;
              data.files[copyId].date = Date.now();
              syncFiles();
              signal("shellCreate", srcFile.kind, copyId);
            }
          }
        }
        return ok("");
      }

      case "rm": {
        let recursive = false, force = false;
        const targets = [];
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (/[rR]/.test(a)) recursive = true;
            if (a.includes("f")) force = true;
          } else targets.push(a);
        }
        if (!targets.length) return fail("rm: 请指定要删除的文件或目录。");
        const errs = [];
        let changed = false;

        const hasLockedDescendant = id => {
          if (data.files[id]?.locked) return true;
          return entries().some(([k, f]) => f.locked && parents(k).includes(id));
        };

        for (const raw of targets) {
          const id = resolvePath(raw, t.cwd);
          const tcc = checkFullDisk(raw, id);
          if (tcc) { errs.push(`rm: ${tcc}`); continue; }
          if (!id || (!data.files[id] && !virtualEntry(id))) {
            if (!force) errs.push(`rm: ${raw}: 找不到文件或目录`);
            continue;
          }
          if (!data.files[id]) {
            errs.push(`rm: ${raw}: 无法删除系统内置目录`);
            continue;
          }
          const f = data.files[id];
          if (f.kind === "folder" && !recursive) {
            errs.push(`rm: ${raw}: 是一个目录（删除目录请加 -r）`);
            continue;
          }
          if (!force && hasLockedDescendant(id)) {
            errs.push(`rm: ${raw}: 文件已锁定，请先在访达简介中解锁或加 -f`);
            continue;
          }
          if (!changed) { checkpoint(); changed = true; }
          if (trashed(id)) {
            const subIds = entries().filter(([k]) => parents(k).includes(id)).map(([k]) => k);
            for (const k of subIds) delete data.files[k];
            delete data.files[id];
          } else {
            f.origin = f.parent;
            f.parent = "trash";
            f.name = uniqueName(f.name, "trash", id);
            f.date = Date.now();
          }
        }
        if (changed) {
          resetSelection();
          syncFiles();
          if (typeof pruneShots === "function") pruneShots();
        }
        return errs.length ? fail(errs.join("\n")) : ok("");
      }

      case "rmdir": {
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return fail("rmdir: 请指定要删除的空目录。");
        const errs = [];
        let changed = false;
        for (const raw of targets) {
          const id = resolvePath(raw, t.cwd);
          const f = data.files[id];
          if (!f) { errs.push(`rmdir: ${raw}: 找不到用户目录`); continue; }
          if (f.kind !== "folder") { errs.push(`rmdir: ${raw}: 不是目录`); continue; }
          if (childrenOf(id).length > 0) { errs.push(`rmdir: ${raw}: 目录非空`); continue; }
          if (f.locked) { errs.push(`rmdir: ${raw}: 目录已锁定`); continue; }
          if (!changed) { checkpoint(); changed = true; }
          f.origin = f.parent;
          f.parent = "trash";
          f.name = uniqueName(f.name, "trash", id);
        }
        if (changed) { resetSelection(); syncFiles(); }
        return errs.length ? fail(errs.join("\n")) : ok("");
      }

      case "open": {
        let appName = null;
        let revealFlag = false;
        const targets = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === "-a" && args[i + 1]) { appName = args[++i]; }
          else if (args[i] === "-R") { revealFlag = true; }
          else if (!args[i].startsWith("-")) targets.push(args[i]);
        }
        if (appName) {
          const appKey = resolveAppKey(appName);
          if (!appKey || !appInfo[appKey]) return fail(`open: 找不到应用程序「${appName}」`);
          if (!isInstalled(appKey)) return fail(`open: 应用「${nameOf(appKey)}」尚未安装`);
          if (targets.length) {
            const fileId = resolvePath(targets[0], t.cwd);
            if (!fileId || !virtualEntry(fileId)) return fail(`open: 找不到文件或目录：${targets[0]}`);
            if (appKey === "finder") go(null, virtualEntry(fileId).kind === "folder" ? fileId : (data.files[fileId]?.parent || "home"));
            else if (["text", "preview"].includes(appKey) && data.files[fileId]) launch(appKey, { file: fileId, another: true });
            else launch(appKey);
          } else {
            launch(appKey);
          }
          signal("shellOpen", appKey);
          return ok("");
        }
        const raw = targets[0] || ".";
        const id = resolvePath(raw, t.cwd);
        const tcc = checkFullDisk(raw, id);
        if (tcc) return fail(`open: ${tcc}`);
        const f = virtualEntry(id);
        if (!f) return fail(`open: 找不到文件或目录：${raw}`);
        if (f.virtualSystem) return fail("open: /System 为受保护的系统只读目录，无法在练习访达中打开。");
        if (revealFlag && data.files[id]) reveal(id);
        else openItem(id, null);
        signal("shellOpen", id);
        return ok("");
      }

      case "find": {
        let dirRaw = ".";
        let i = 0;
        if (args[0] && !args[0].startsWith("-")) { dirRaw = args[0]; i = 1; }
        let namePat = null, nameCI = false, typeFilter = null, maxDepth = 12;
        for (; i < args.length; i++) {
          if (args[i] === "-name" && args[i + 1]) { namePat = args[++i]; nameCI = false; }
          else if (args[i] === "-iname" && args[i + 1]) { namePat = args[++i]; nameCI = true; }
          else if (args[i] === "-type" && args[i + 1]) { typeFilter = args[++i]; }
          else if (args[i] === "-maxdepth" && args[i + 1]) { maxDepth = Math.max(0, Number(args[++i]) || 0); }
        }
        const dirId = resolvePath(dirRaw, t.cwd);
        const tcc = checkFullDisk(dirRaw, dirId);
        if (tcc) return fail(`find: ${tcc}`);
        const rootEntry = virtualEntry(dirId);
        if (!rootEntry) return fail(`find: 找不到文件或目录：${dirRaw}`);
        signal("shellFind", dirId);
        const re = namePat ? globToRegex(namePat, nameCI) : null;
        const prefix = dirRaw.replace(/\/+$/, "");
        const results = [];
        const visited = new Set();

        const walk = (id, displayPath, depth) => {
          if (visited.has(id)) return;
          visited.add(id);
          const f = virtualEntry(id);
          if (!f) return;
          const isDir = f.kind === "folder";
          const base = directoryNames[id] || f.name;
          const typeOk = !typeFilter || (typeFilter === "d" && isDir) || (typeFilter === "f" && !isDir);
          const nameOk = !re || re.test(base) || re.test(f.name);
          if (typeOk && nameOk) results.push(displayPath);
          if (!isDir || depth >= maxDepth) return;
          for (const [cid, cf] of dirEntries(id, false)) {
            const cname = directoryNames[cid] || cf.name;
            walk(cid, (displayPath === "/" ? "" : displayPath) + "/" + cname, depth + 1);
          }
        };
        walk(dirId, prefix || ".", 0);
        return ok(results.join("\n"));
      }

      case "grep": {
        let ignoreCase = false, lineNum = false, invert = false, countOnly = false, filesOnly = false, recursive = false;
        const pos = [];
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1 && !pos.length) {
            if (a.includes("i")) ignoreCase = true;
            if (a.includes("n")) lineNum = true;
            if (a.includes("v")) invert = true;
            if (a.includes("c")) countOnly = true;
            if (a.includes("l")) filesOnly = true;
            if (/[rR]/.test(a)) recursive = true;
          } else pos.push(a);
        }
        if (!pos.length) return fail("grep: 用法：grep [-invclr] 模式 [文件...]");
        const pattern = pos[0];
        const fileArgs = pos.slice(1);
        signal("shellGrep", pattern);

        let re;
        try { re = new RegExp(pattern, ignoreCase ? "gi" : "g"); }
        catch { re = new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ignoreCase ? "gi" : "g"); }

        const targets = [];
        const errs = [];
        const collectDir = (id, rel) => {
          for (const [cid, cf] of dirEntries(id, false)) {
            const cname = directoryNames[cid] || cf.name;
            const p = rel ? rel + "/" + cname : cname;
            if (cf.kind === "folder") collectDir(cid, p);
            else if (cf.kind === "text") targets.push({ label: p, text: cf.text || "" });
          }
        };

        if (!fileArgs.length) {
          if (stdin != null) targets.push({ label: "", text: stdin });
          else if (recursive) collectDir(t.cwd, ".");
          else return fail("grep: 请指定文件或通过管道传入输入。");
        } else {
          for (const raw of fileArgs) {
            const id = resolvePath(raw, t.cwd);
            const tcc = checkFullDisk(raw, id);
            if (tcc) { errs.push(`grep: ${tcc}`); continue; }
            const f = virtualEntry(id);
            if (!f) { errs.push(`grep: ${raw}: 找不到文件或目录`); continue; }
            if (f.kind === "folder") {
              if (recursive) collectDir(id, raw.replace(/\/+$/, ""));
              else errs.push(`grep: ${raw}: 是一个目录（递归搜索请加 -r）`);
            } else if (f.kind === "text") {
              signal("readText", id);
              targets.push({ label: raw, text: f.text || "" });
            }
          }
        }

        const multi = targets.length > 1 || recursive;
        const plainOut = [];
        const richOut = [];

        for (const src of targets) {
          const lines = src.text.split("\n");
          let matches = 0;
          for (let li = 0; li < lines.length; li++) {
            const line = lines[li];
            re.lastIndex = 0;
            const hit = re.test(line);
            const keep = invert ? !hit : hit;
            if (!keep) continue;
            matches++;
            if (countOnly || filesOnly) continue;
            const prefixPlain = (multi && src.label ? src.label + ":" : "") + (lineNum ? (li + 1) + ":" : "");
            plainOut.push(prefixPlain + line);

            if (!isPiped) {
              const spans = [];
              if (multi && src.label) spans.push(["t-arch", src.label], ["t-dim", ":"]);
              if (lineNum) spans.push(["t-exec", String(li + 1)], ["t-dim", ":"]);
              if (invert) {
                spans.push(["", line]);
              } else {
                re.lastIndex = 0;
                let lastIdx = 0;
                let m;
                while ((m = re.exec(line)) !== null) {
                  if (m.index > lastIdx) spans.push(["", line.slice(lastIdx, m.index)]);
                  spans.push(["t-match", m[0]]);
                  lastIdx = m.index + m[0].length;
                  if (m[0].length === 0) { re.lastIndex++; break; }
                }
                if (lastIdx < line.length) spans.push(["", line.slice(lastIdx)]);
              }
              richOut.push({ k: "spans", s: spans });
            }
          }
          if (countOnly) {
            const line = (multi && src.label ? src.label + ":" : "") + matches;
            plainOut.push(line);
            richOut.push({ k: "line", t: line, c: "" });
          } else if (filesOnly && matches > 0 && src.label) {
            plainOut.push(src.label);
            richOut.push({ k: "line", t: src.label, c: "t-arch" });
          }
        }

        const status = errs.length ? 2 : (plainOut.length ? 0 : 1);
        if (errs.length) return fail(errs.join("\n"), status, plainOut.join("\n"), richOut.length ? richOut : null);
        return { stdout: plainOut.join("\n"), stderr: "", status, rich: !isPiped && richOut.length ? richOut : null };
      }

      case "head":
      case "tail": {
        let count = 10;
        const files = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === "-n" && args[i + 1]) { count = Math.max(0, Number(args[++i]) || 0); }
          else if (/^-\d+$/.test(args[i])) { count = Number(args[i].slice(1)); }
          else if (!args[i].startsWith("-")) files.push(args[i]);
        }
        const { sources, errors } = readInputSources(t, files, stdin);
        if (errors.length && !sources.length) return fail(errors.map(e => `${command}: ${e}`).join("\n"));
        const chunks = [];
        for (const src of sources) {
          const lines = src.text.split("\n");
          const slice = command === "head" ? lines.slice(0, count) : lines.slice(-count);
          const body = slice.join("\n");
          chunks.push(sources.length > 1 ? `==> ${src.label} <==\n${body}` : body);
        }
        const out = chunks.join("\n\n");
        return errors.length ? fail(errors.map(e => `${command}: ${e}`).join("\n"), 1, out) : ok(out);
      }

      case "wc": {
        let fL = false, fW = false, fC = false;
        const files = [];
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (a.includes("l")) fL = true;
            if (a.includes("w")) fW = true;
            if (a.includes("c") || a.includes("m")) fC = true;
          } else files.push(a);
        }
        if (!fL && !fW && !fC) fL = fW = fC = true;
        const { sources, errors } = readInputSources(t, files, stdin);
        if (errors.length && !sources.length) return fail(errors.map(e => "wc: " + e).join("\n"));
        const countOf = text => {
          const lines = text === "" ? 0 : text.split("\n").length;
          const words = text.trim() ? text.trim().split(/\s+/).length : 0;
          const bytes = new Blob([text]).size;
          return { lines, words, bytes };
        };
        const fmtRow = (c, label) => {
          const cols = [];
          if (fL) cols.push(String(c.lines).padStart(7));
          if (fW) cols.push(String(c.words).padStart(7));
          if (fC) cols.push(String(c.bytes).padStart(7));
          return cols.join(" ") + (label ? " " + label : "");
        };
        const rows = [];
        const total = { lines: 0, words: 0, bytes: 0 };
        for (const src of sources) {
          const c = countOf(src.text);
          total.lines += c.lines; total.words += c.words; total.bytes += c.bytes;
          rows.push(fmtRow(c, src.label));
        }
        if (sources.length > 1) rows.push(fmtRow(total, "total"));
        const out = rows.join("\n");
        return errors.length ? fail(errors.map(e => "wc: " + e).join("\n"), 1, out) : ok(out);
      }

      case "sort": {
        let rev = false, num = false, uniq = false, fold = false;
        const files = [];
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (a.includes("r")) rev = true;
            if (a.includes("n")) num = true;
            if (a.includes("u")) uniq = true;
            if (a.includes("f")) fold = true;
          } else files.push(a);
        }
        const { sources, errors } = readInputSources(t, files, stdin);
        if (errors.length && !sources.length) return fail(errors.map(e => "sort: " + e).join("\n"));
        let lines = sources.flatMap(s => s.text.split("\n"));
        lines.sort((a, b) => {
          if (num) return (parseFloat(a) || 0) - (parseFloat(b) || 0);
          return fold ? a.toLowerCase().localeCompare(b.toLowerCase(), "zh-CN") : a.localeCompare(b, "zh-CN");
        });
        if (rev) lines.reverse();
        if (uniq) {
          const seen = new Set();
          lines = lines.filter(l => {
            const k = fold ? l.toLowerCase() : l;
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          });
        }
        const out = lines.join("\n");
        return errors.length ? fail(errors.map(e => "sort: " + e).join("\n"), 1, out) : ok(out);
      }

      case "uniq": {
        let showCount = false, onlyDup = false, ignoreCase = false;
        const files = [];
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (a.includes("c")) showCount = true;
            if (a.includes("d")) onlyDup = true;
            if (a.includes("i")) ignoreCase = true;
          } else files.push(a);
        }
        const { sources, errors } = readInputSources(t, files, stdin);
        if (errors.length && !sources.length) return fail(errors.map(e => "uniq: " + e).join("\n"));
        const lines = sources.flatMap(s => s.text.split("\n"));
        const groups = [];
        for (const l of lines) {
          const k = ignoreCase ? l.toLowerCase() : l;
          const prev = groups[groups.length - 1];
          if (prev && prev.k === k) prev.n++;
          else groups.push({ k, line: l, n: 1 });
        }
        const out = groups
          .filter(g => !onlyDup || g.n > 1)
          .map(g => showCount ? `${String(g.n).padStart(4)} ${g.line}` : g.line)
          .join("\n");
        return errors.length ? fail(errors.map(e => "uniq: " + e).join("\n"), 1, out) : ok(out);
      }

      case "tree": {
        let maxDepth = 5, showAll = false, dirRaw = ".";
        for (let i = 0; i < args.length; i++) {
          if (args[i] === "-L" && args[i + 1]) maxDepth = Math.max(1, Number(args[++i]) || 1);
          else if (args[i] === "-a") showAll = true;
          else if (!args[i].startsWith("-")) dirRaw = args[i];
        }
        const dirId = resolvePath(dirRaw, t.cwd);
        const tcc = checkFullDisk(dirRaw, dirId);
        if (tcc) return fail(`tree: ${tcc}`);
        const root = virtualEntry(dirId);
        if (!root) return fail(`tree: 找不到文件或目录：${dirRaw}`);
        if (root.kind !== "folder") return ok(root.name);

        let dirCount = 0, fileCount = 0;
        const plain = [dirRaw];
        const rich = [{ k: "line", t: dirRaw, c: "t-dir" }];
        const visited = new Set([dirId]);

        const walk = (id, prefix, depth) => {
          if (depth > maxDepth) return;
          const rows = dirEntries(id, showAll).sort(([ka, a], [kb, b]) =>
            (directoryNames[ka] || a.name).localeCompare(directoryNames[kb] || b.name, "zh-CN")
          );
          rows.forEach(([cid, cf], idx) => {
            const last = idx === rows.length - 1;
            const branch = last ? "└── " : "├── ";
            const cname = directoryNames[cid] || cf.name;
            plain.push(prefix + branch + cname);
            rich.push({ k: "spans", s: [["t-dim", prefix + branch], [itemColorClass(cf), cname]] });
            if (cf.kind === "folder") {
              dirCount++;
              if (checkFullDisk("", cid)) {
                const subPrefix = prefix + (last ? "    " : "│   ");
                plain.push(subPrefix + "└── [Operation not permitted]");
                rich.push({ k: "spans", s: [["t-dim", subPrefix + "└── "], ["t-err", "[Operation not permitted]"]] });
              } else if (!visited.has(cid)) {
                visited.add(cid);
                walk(cid, prefix + (last ? "    " : "│   "), depth + 1);
              }
            } else fileCount++;
          });
        };
        walk(dirId, "", 1);
        const summary = `\n${dirCount} directories, ${fileCount} files`;
        plain.push(summary);
        rich.push({ k: "line", t: "", c: "" });
        rich.push({ k: "line", t: `${dirCount} directories, ${fileCount} files`, c: "t-dim" });
        return ok(plain.join("\n"), rich);
      }

      case "stat": {
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return fail("stat: 请指定文件或目录。");
        const plain = [];
        const rich = [];
        const errs = [];
        for (const raw of targets) {
          const id = resolvePath(raw, t.cwd);
          const tcc = checkFullDisk(raw, id);
          if (tcc) { errs.push(`stat: ${tcc}`); continue; }
          const f = virtualEntry(id);
          if (!f) { errs.push(`stat: ${raw}: 找不到文件或目录`); continue; }
          const bytes = f.kind === "folder" ? calcDirBytes(id) : (fileBytes(f) ?? 0);
          const dims = f.kind === "image" ? dimensions(f) : "";
          const tags = f.tags?.length ? f.tags.map(tagName).filter(Boolean).join("、") : "无";
          const rows = [
            ["路径", fullPathOf(id)],
            ["类型", fileType(f) || f.kind],
            ["大小", `${bytes} 字节 (${formatBytesHuman(bytes)})`],
            ...(dims ? [["像素", dims]] : []),
            ...(f.kind === "pdf" && typeof pdfCount === "function" ? [["页数", pdfCount(f) + " 页"]] : []),
            ["状态", f.locked ? "已锁定 (uchg)" : "可读写"],
            ["标签", tags],
            ["修改", new Date(f.date || Date.now()).toLocaleString("zh-CN")]
          ];
          for (const [k, v] of rows) {
            plain.push(`${k}: ${v}`);
            rich.push({ k: "spans", s: [["t-dim", `${k}: `], ["", v]] });
          }
          if (targets.length > 1) { plain.push(""); rich.push(""); }
        }
        if (errs.length) return fail(errs.join("\n"), 1, plain.join("\n"), rich.length ? rich : null);
        return ok(plain.join("\n"), rich);
      }

      case "file": {
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return fail("file: 请指定文件或目录。");
        const out = [];
        const errs = [];
        for (const raw of targets) {
          const id = resolvePath(raw, t.cwd);
          const tcc = checkFullDisk(raw, id);
          if (tcc) { errs.push(`file: ${tcc}`); continue; }
          const f = virtualEntry(id);
          if (!f) { errs.push(`${raw}: cannot open (找不到文件或目录)`); continue; }
          let desc = fileType(f) || "data";
          if (f.kind === "folder") desc = "directory";
          else if (f.kind === "text") {
            const lineCnt = (f.text || "").split("\n").length;
            desc = `UTF-8 Unicode text, ${lineCnt} lines (${fileBytes(f) || 0} bytes)`;
          } else if (f.kind === "image") {
            const d = dimensions(f);
            desc = `JPEG/WebP image data${d ? ", " + d : ""}`;
          } else if (f.kind === "pdf") {
            desc = `PDF document${typeof pdfCount === "function" ? ", " + pdfCount(f) + " pages" : ""}`;
          } else if (f.kind === "zip") desc = `Zip archive data (${f.roots?.length || 1} root entries)`;
          else if (f.kind === "dmg") desc = "Apple Disk Image (UDIF)";
          else if (f.kind === "app") desc = "macOS application bundle (.app)";
          else if (f.kind === "movie") desc = "QuickTime / WebM video media";
          out.push(`${raw}: ${desc}`);
        }
        if (errs.length) return fail(errs.join("\n"), 1, out.join("\n"));
        return ok(out.join("\n"));
      }

      case "du": {
        let human = false, summary = false, maxDepth = 1;
        const targets = [];
        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === "-d" && args[i + 1]) { maxDepth = Math.max(0, Number(args[++i]) || 0); }
          else if (a.startsWith("-") && a.length > 1) {
            if (a.includes("h")) human = true;
            if (a.includes("s")) summary = true;
          } else targets.push(a);
        }
        if (!targets.length) targets.push(".");
        const out = [];
        const errs = [];
        for (const raw of targets) {
          const id = resolvePath(raw, t.cwd);
          const tcc = checkFullDisk(raw, id);
          if (tcc) { errs.push(`du: ${tcc}`); continue; }
          const f = virtualEntry(id);
          if (!f) { errs.push(`du: ${raw}: 找不到文件或目录`); continue; }
          const fmt = b => human ? formatBytesHuman(b).padStart(7) : String(Math.ceil(b / 512)).padStart(7);
          const walk = (curId, label, depth) => {
            const bytes = calcDirBytes(curId);
            if (!summary && depth < maxDepth && virtualEntry(curId)?.kind === "folder") {
              for (const [cid, cf] of dirEntries(curId, false)) {
                if (cf.kind === "folder") {
                  const cname = directoryNames[cid] || cf.name;
                  walk(cid, (label === "." ? "." : label.replace(/\/+$/, "")) + "/" + cname, depth + 1);
                }
              }
            }
            out.push(`${fmt(bytes)}\t${label}`);
          };
          walk(id, raw, 0);
        }
        if (errs.length) return fail(errs.join("\n"), 1, out.join("\n"));
        return ok(out.join("\n"));
      }

      case "df": {
        const human = args.includes("-h");
        const totalBytes = 256 * 1024 * 1024 * 1024;
        const userBytes = entries().reduce((sum, [, f]) => sum + (fileBytes(f) || 0), 0);
        const backupBytes = (data.backups || []).reduce((sum, b) =>
          sum + Object.values(b.files || {}).reduce((s, f) => s + (fileBytes(f) || 0), 0), 0);
        const sysBase = Math.round(29.6 * 1024 * 1024 * 1024);
        const used = sysBase + userBytes + backupBytes;
        const avail = Math.max(0, totalBytes - used);
        const pct = Math.max(1, Math.round((used / totalBytes) * 100));
        const fmt = b => human ? formatBytesHuman(b).padStart(7) : String(Math.round(b / 512)).padStart(10);
        const header = human
          ? "Filesystem        Size    Used   Avail Capacity  Mounted on"
          : "Filesystem     512-blocks       Used      Avail Capacity  Mounted on";
        const rows = [
          header,
          `${"/dev/disk3s1s1".padEnd(14)} ${fmt(totalBytes)} ${fmt(used)} ${fmt(avail)}     ${String(pct).padStart(2)}%  /`
        ];
        if (data.shareMounted) {
          rows.push(`${"//guest@studio".padEnd(14)} ${fmt(64 * 1024 ** 3)} ${fmt(12 * 1024 ** 3)} ${fmt(52 * 1024 ** 3)}     19%  /Volumes/Shared`);
        }
        if (data.mounted) {
          rows.push(`${"/dev/disk4s1".padEnd(14)} ${fmt(48 * 1024 ** 2)} ${fmt(42 * 1024 ** 2)} ${fmt(6 * 1024 ** 2)}     88%  /Volumes/随行时钟`);
        }
        const rich = [
          { k: "line", t: rows[0], c: "t-dim" },
          ...rows.slice(1).map(r => ({ k: "line", t: r, c: "" }))
        ];
        return ok(rows.join("\n"), rich);
      }

      case "pbcopy": {
        const text = stdin != null ? stdin : args.join(" ");
        if (!text && stdin == null) return fail("pbcopy: 请通过管道传入文本，例如 echo \"你好\" | pbcopy");
        recordClip({ text });
        try { navigator.clipboard?.writeText?.(text)?.catch?.(() => {}); } catch { /* ignore */ }
        signal("shellPbcopy", text);
        return ok("");
      }

      case "pbpaste": {
        const text = clipboardHistory[0]?.text || "";
        return ok(text);
      }

      case "defaults": {
        return runDefaults(args);
      }

      case "ps": {
        const showAll = args.some(a => /a|e|x|u/.test(a));
        const header = "  PID TTY       STAT  APP / COMMAND";
        const rows = [];
        const rich = [{ k: "line", t: header, c: "t-dim" }];
        const addRow = (pid, tty, stat, cmdText, cls = "") => {
          const prefix = `${String(pid).padStart(5)} ${tty.padEnd(9)} ${stat.padEnd(5)} `;
          rows.push(prefix + cmdText);
          rich.push({ k: "spans", s: [["t-dim", prefix], [cls, cmdText]] });
        };

        if (showAll) {
          addRow(0, "??", "Rs", "kernel_task", "t-dim");
          addRow(1, "??", "Ss", "/sbin/launchd", "t-dim");
          addRow(148, "??", "Ss", "/System/Library/PrivateFrameworks/SkyLight.framework/WindowServer", "t-dim");
          addRow(312, "??", "S", "/System/Library/CoreServices/Dock.app/Contents/MacOS/Dock", "t-info");
          addRow(328, "??", "S", "/System/Library/Frameworks/CoreServices.framework/mds_stores", "t-dim");
          addRow(401, "??", "S", "/usr/sbin/coreaudiod", "t-dim");
          if (typeof secBackgroundHelpers === "function") {
            secBackgroundHelpers().forEach((h, idx) => {
              addRow(450 + idx * 7, "??", "S", h.name || String(h), "t-dim");
            });
          }
        }
        let pidBase = 610;
        for (const app of running) {
          const winCount = [...wins.values()].filter(win => win.app === app).length;
          const label = `/Applications/${nameOf(app)}.app (${app}) [${winCount} 窗口]`;
          addRow(pidBase, "??", "S", label, app === "terminal" ? "t-exec" : "");
          pidBase += 13;
        }
        const termSessions = [...wins.values()].filter(win => win.app === "terminal")
          .reduce((n, win) => n + (win.state.sessions?.length || 1), 0);
        for (let i = 0; i < Math.max(1, termSessions); i++) {
          addRow(900 + i, `ttys00${i}`, "S+", "-zsh", "t-exec");
        }
        return ok([header, ...rows].join("\n"), rich);
      }

      case "killall": {
        const targets = args.filter(a => !a.startsWith("-"));
        if (!targets.length) return fail("killall: 用法：killall [-9] 应用或进程名");
        const out = [];
        const errs = [];
        for (const target of targets) {
          const low = target.toLowerCase();
          if (low === "dock" || target === "程序坞") {
            applySettings();
            drawDock();
            out.push("已重新启动程序坞（Dock）。");
            continue;
          }
          const appKey = resolveAppKey(target);
          if (appKey === "finder") {
            route("kill:finder");
            out.push("已重新启动访达（Finder）。");
            continue;
          }
          if (!appKey || !running.has(appKey)) {
            errs.push(`No matching processes belonging to you were found: ${target}`);
            continue;
          }
          quitApp(appKey, true);
          signal("stopped", appKey);
          out.push(`已终止进程：${nameOf(appKey)} (${appKey})`);
        }
        if (errs.length) return fail(errs.join("\n"), 1, out.join("\n"));
        return ok(out.join("\n"));
      }

      case "zip": {
        const recursive = args.some(a => a === "-r" || a === "-R");
        const pos = args.filter(a => !a.startsWith("-"));
        if (pos.length < 2) return fail("zip: 用法：zip [-r] 归档名.zip 文件或目录...");
        let archiveRaw = pos[0];
        if (!/\.zip$/i.test(archiveRaw)) archiveRaw += ".zip";
        const { parentId, name } = resolveParentAndName(archiveRaw, t.cwd);
        const tcc = checkFullDisk(archiveRaw, parentId);
        if (tcc) return fail(`zip: ${tcc}`);
        if (!parentId || !targetFolder(parentId)) return fail("zip: 请在桌面、下载或文稿目录中创建压缩包。");
        if (!name || name.includes(":")) return fail(`zip: 无效的归档名：${archiveRaw}`);

        const roots = [];
        for (const srcRaw of pos.slice(1)) {
          const sid = resolvePath(srcRaw, t.cwd);
          const srcTcc = checkFullDisk(srcRaw, sid);
          if (srcTcc) return fail(`zip: ${srcTcc}`);
          const sf = data.files[sid];
          if (!sf) return fail(`zip: 找不到文件或目录：${srcRaw}`);
          if (sf.kind === "folder" && !recursive) return fail(`zip: 压缩目录「${srcRaw}」请加 -r`);
          if (sf.kind === "zip") return fail(`zip: 「${srcRaw}」已经是 ZIP 归档`);
          roots.push(sid);
        }
        const rootIds = rootsOf(roots);
        const packed = entries().filter(([id]) => parents(id).some(key => rootIds.includes(key)));
        const totalRaw = packed.reduce((s, [, f]) => s + (fileBytes(f) || 64), 0);
        const approxBytes = Math.max(128, Math.round(totalRaw * 0.65));
        addFile(parentId, name, "zip", { packed: structuredClone(packed), roots: rootIds, bytes: approxBytes });
        signal("zip", rootIds.length);
        const log = packed.map(([, f]) => `  adding: ${f.name} (deflated 35%)`);
        return ok(log.join("\n"));
      }

      case "unzip": {
        let listOnly = false, destRaw = null;
        const pos = [];
        for (let i = 0; i < args.length; i++) {
          if (args[i] === "-l") listOnly = true;
          else if (args[i] === "-d" && args[i + 1]) destRaw = args[++i];
          else if (!args[i].startsWith("-")) pos.push(args[i]);
        }
        if (!pos.length) return fail("unzip: 用法：unzip [-l] [-d 目标目录] 归档.zip");
        const zipRaw = pos[0];
        const zipId = resolvePath(zipRaw, t.cwd);
        const tcc = checkFullDisk(zipRaw, zipId);
        if (tcc) return fail(`unzip: ${tcc}`);
        const f = data.files[zipId];
        if (!f) return fail(`unzip: 找不到文件：${zipRaw}`);
        if (f.kind !== "zip") return fail(`unzip: ${zipRaw}: 不是 ZIP 归档文件`);

        if (listOnly) {
          if (!Array.isArray(f.packed) || !f.packed.length) {
            return ok(`Archive:  ${f.name}\n  (Windows 导入的二进制归档，直接运行 unzip ${zipRaw} 展开)`);
          }
          const lines = [`Archive:  ${f.name}`, "  Length      Date        Name", "---------  ----------  ----"];
          let sum = 0;
          for (const [, entry] of f.packed) {
            const b = fileBytes(entry) || 0;
            sum += b;
            lines.push(`${String(b).padStart(9)}  ${today(new Date(entry.date || Date.now()))}  ${entry.name}${entry.kind === "folder" ? "/" : ""}`);
          }
          lines.push("---------              -------");
          lines.push(`${String(sum).padStart(9)}              ${f.packed.length} files`);
          return ok(lines.join("\n"));
        }

        if (f.shot && typeof unpackZip === "function") {
          unpackZip(zipId, null);
          return ok(`Archive:  ${f.name}\n  正在解压到访达…`);
        }
        if (!Array.isArray(f.packed) || !f.packed.length) {
          return fail(`unzip: ${f.name}: 归档内容为空或无法读取。`);
        }

        let destId = destRaw ? resolvePath(destRaw, t.cwd) : (targetFolder(t.cwd) ? t.cwd : f.parent);
        if (!destId || !targetFolder(destId)) return fail("unzip: 请指定一个普通目标文件夹（例如 -d ~/Downloads）。");
        checkpoint();
        const multi = (f.roots?.length || 0) > 1;
        let container = destId;
        if (multi) {
          const base = f.name.replace(/\.zip$/i, "");
          container = uid();
          data.files[container] = { parent: destId, name: uniqueName(base, destId), kind: "folder", date: Date.now() };
        }
        const keys = new Map(f.packed.map(([key]) => [key, uid()]));
        const log = [`Archive:  ${f.name}`];
        for (const [key, old] of f.packed) {
          const parent = keys.get(old.parent) || container;
          const finalName = uniqueName(old.name, parent);
          data.files[keys.get(key)] = { ...structuredClone(old), parent, name: finalName, date: Date.now() };
          log.push(`  ${old.kind === "folder" ? "creating" : "inflating"}: ${finalName}`);
        }
        syncFiles();
        signal("unzip", f.roots?.length || 1, zipId);
        return ok(log.join("\n"));
      }

      default:
        return fail(`zsh: command not found: ${command}\n提示：输入 help 查看所有支持命令，或输入 man <命令> 查看说明。`, 127);
    }
  }

  function parseBoolVal(raw) {
    const low = String(raw || "").toLowerCase();
    if (["1", "true", "yes", "on"].includes(low)) return true;
    if (["0", "false", "no", "off"].includes(low)) return false;
    return null;
  }

  function normalizeDomain(dom) {
    const low = String(dom || "").toLowerCase();
    if (low === "-g" || low === "nsglobaldomain" || low === "apple global domain") return "NSGlobalDomain";
    if (low === "com.apple.dock") return "com.apple.dock";
    if (low === "com.apple.finder") return "com.apple.finder";
    if (low === "com.apple.screencapture") return "com.apple.screencapture";
    if (low === "com.apple.terminal") return "com.apple.Terminal";
    return dom;
  }

  function readDomainDict(dom) {
    const p = data.prefs;
    const viewCode = { icons: "icnv", list: "Nlsv", columns: "clmv", gallery: "glyv" };
    switch (dom) {
      case "com.apple.dock":
        return {
          autohide: p.autoDock ? 1 : 0,
          tilesize: p.size,
          magnification: p.zoom ? 1 : 0,
          orientation: p.dockSide,
          mineffect: p.dockEffect,
          "show-recents": p.showRecent ? 1 : 0
        };
      case "com.apple.finder":
        return {
          AppleShowAllFiles: p.showHidden ? 1 : 0,
          AppleShowAllExtensions: p.showExtensions ? 1 : 0,
          FXPreferredViewStyle: viewCode[data.view || "icons"] || "icnv"
        };
      case "NSGlobalDomain":
        return {
          AppleInterfaceStyle: p.theme === "dark" ? "Dark" : "Light",
          AppleShowAllExtensions: p.showExtensions ? 1 : 0,
          "com.apple.swipescrolldirection": p.natural ? 1 : 0
        };
      case "com.apple.screencapture":
        return {
          location: fullPathOf(p.shotTarget || "desktop"),
          "show-thumbnail": p.shotPreview ? 1 : 0
        };
      case "com.apple.Terminal":
        return {
          "Default Window Settings": PROFILES[getProfile()].name,
          FontSize: getFontSize()
        };
      default:
        return null;
    }
  }

  function runDefaults(args) {
    const sub = args[0];
    if (!sub) {
      return fail("defaults: 用法：defaults read|write|delete <域> [键] [类型 值]  或  defaults domains");
    }
    if (sub === "domains") {
      return ok("com.apple.dock, com.apple.finder, NSGlobalDomain, com.apple.screencapture, com.apple.Terminal");
    }
    if (!["read", "write", "delete"].includes(sub)) {
      return fail(`defaults: 不支持的子命令「${sub}」（支持 read / write / delete / domains）。`);
    }
    const domain = normalizeDomain(args[1]);
    if (!domain) return fail(`defaults ${sub}: 请指定偏好域，例如 com.apple.dock 或 com.apple.finder。`);
    const dict = readDomainDict(domain);
    if (!dict) return fail(`Domain ${args[1]} does not exist\n支持的域：com.apple.dock、com.apple.finder、NSGlobalDomain、com.apple.screencapture、com.apple.Terminal`);

    const key = args[2];
    if (sub === "read") {
      if (!key) {
        signal("shellDefaults", domain);
        const body = Object.entries(dict).map(([k, v]) => `    "${k}" = ${typeof v === "string" ? `"${v}"` : v};`).join("\n");
        return ok(`{\n${body}\n}`);
      }
      const matchedKey = Object.keys(dict).find(k => k.toLowerCase() === key.toLowerCase());
      if (!matchedKey) return fail(`The domain/default pair of (${domain}, ${key}) does not exist`);
      signal("shellDefaults", `${domain}:${matchedKey}`);
      return ok(String(dict[matchedKey]));
    }

    if (!key) return fail(`defaults ${sub}: 请指定键名。`);
    const keyLow = key.toLowerCase();

    // Parse optional type flag (-bool, -int, -string, -float)
    let rawVal = args[3];
    if (sub === "write" && /^-(?:bool|boolean|int|integer|string|float)$/i.test(rawVal || "")) {
      rawVal = args[4];
    }
    if (sub === "write" && rawVal === undefined) {
      return fail(`defaults write: 缺少键值，例如 defaults write ${domain} ${key} -bool true`);
    }

    const syncSettingsAndFiles = (syncFinder = false) => {
      applySettings();
      if (syncFinder) syncFiles();
      else save();
      for (const win of wins.values()) {
        if (win.app === "settings" && typeof redrawSettings === "function") redrawSettings(win);
        if (win.app === "terminal") draw(win);
      }
    };

    if (domain === "com.apple.dock") {
      if (keyLow === "autohide") {
        const b = sub === "delete" ? false : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: autohide 需要布尔值（true/false/YES/NO/1/0）。");
        data.prefs.autoDock = b;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.dock:autohide");
        return ok("");
      }
      if (keyLow === "tilesize") {
        const n = sub === "delete" ? 51 : clamp(Number(rawVal), 37, 68);
        if (Number.isNaN(n)) return fail("defaults: tilesize 需要数字（37–68）。");
        data.prefs.size = n;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.dock:tilesize");
        return ok("");
      }
      if (keyLow === "magnification") {
        const b = sub === "delete" ? true : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: magnification 需要布尔值。");
        data.prefs.zoom = b;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.dock:magnification");
        return ok("");
      }
      if (keyLow === "orientation") {
        const v = sub === "delete" ? "bottom" : String(rawVal).toLowerCase();
        if (!["left", "bottom", "right"].includes(v)) return fail("defaults: orientation 支持 left / bottom / right。");
        data.prefs.dockSide = v;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.dock:orientation");
        return ok("");
      }
      if (keyLow === "mineffect") {
        const v = sub === "delete" ? "genie" : String(rawVal).toLowerCase();
        if (!["genie", "scale"].includes(v)) return fail("defaults: mineffect 支持 genie / scale。");
        data.prefs.dockEffect = v;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.dock:mineffect");
        return ok("");
      }
      if (keyLow === "show-recents") {
        const b = sub === "delete" ? true : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: show-recents 需要布尔值。");
        data.prefs.showRecent = b;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.dock:show-recents");
        return ok("");
      }
    }

    if (domain === "com.apple.finder") {
      if (keyLow === "appleshowallfiles") {
        const b = sub === "delete" ? false : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: AppleShowAllFiles 需要布尔值（true/false）。");
        data.prefs.showHidden = b;
        syncSettingsAndFiles(true);
        signal("shellDefaults", "com.apple.finder:AppleShowAllFiles");
        return ok("");
      }
      if (keyLow === "appleshowallextensions") {
        const b = sub === "delete" ? true : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: AppleShowAllExtensions 需要布尔值（true/false）。");
        data.prefs.showExtensions = b;
        syncSettingsAndFiles(true);
        signal("shellDefaults", "com.apple.finder:AppleShowAllExtensions");
        return ok("");
      }
      if (keyLow === "fxpreferredviewstyle") {
        const map = { icnv: "icons", nlsv: "list", clmv: "columns", glyv: "gallery", icons: "icons", list: "list", columns: "columns", gallery: "gallery" };
        const v = sub === "delete" ? "icons" : map[String(rawVal).toLowerCase()];
        if (!v) return fail("defaults: FXPreferredViewStyle 支持 icnv / Nlsv / clmv / glyv。");
        data.view = v;
        syncSettingsAndFiles(true);
        signal("shellDefaults", "com.apple.finder:FXPreferredViewStyle");
        return ok("");
      }
    }

    if (domain === "NSGlobalDomain") {
      if (keyLow === "appleinterfacestyle") {
        const v = sub === "delete" ? "light" : (String(rawVal).toLowerCase() === "dark" ? "dark" : "light");
        data.prefs.theme = v;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "NSGlobalDomain:AppleInterfaceStyle");
        return ok("");
      }
      if (keyLow === "appleshowallextensions") {
        const b = sub === "delete" ? true : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: AppleShowAllExtensions 需要布尔值。");
        data.prefs.showExtensions = b;
        syncSettingsAndFiles(true);
        signal("shellDefaults", "NSGlobalDomain:AppleShowAllExtensions");
        return ok("");
      }
      if (keyLow === "com.apple.swipescrolldirection") {
        const b = sub === "delete" ? true : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: com.apple.swipescrolldirection 需要布尔值。");
        data.prefs.natural = b;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "NSGlobalDomain:com.apple.swipescrolldirection");
        return ok("");
      }
    }

    if (domain === "com.apple.screencapture") {
      if (keyLow === "location") {
        const id = sub === "delete" ? "desktop" : resolvePath(rawVal, "home");
        if (!["desktop", "documents", "downloads"].includes(id)) return fail("defaults: location 支持 ~/Desktop、~/Documents 或 ~/Downloads。");
        data.prefs.shotTarget = id;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.screencapture:location");
        return ok("");
      }
      if (keyLow === "show-thumbnail") {
        const b = sub === "delete" ? true : parseBoolVal(rawVal);
        if (b === null) return fail("defaults: show-thumbnail 需要布尔值。");
        data.prefs.shotPreview = b;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.screencapture:show-thumbnail");
        return ok("");
      }
    }

    if (domain === "com.apple.Terminal") {
      if (keyLow === "default window settings") {
        const p = sub === "delete" ? "basic" : String(rawVal).toLowerCase();
        if (!Object.hasOwn(PROFILES, p)) return fail("defaults: 可用外观为 Basic / Pro / Homebrew / Ocean / Grass。");
        data.prefs.terminalProfile = p;
        syncSettingsAndFiles(false);
        signal("shellProfile", p);
        signal("shellDefaults", "com.apple.Terminal:Default Window Settings");
        return ok("");
      }
      if (keyLow === "fontsize") {
        const n = sub === "delete" ? 13 : clamp(Number(rawVal), 11, 20);
        if (Number.isNaN(n)) return fail("defaults: FontSize 需要 11–20 的数字。");
        data.prefs.terminalFontSize = n;
        syncSettingsAndFiles(false);
        signal("shellDefaults", "com.apple.Terminal:FontSize");
        return ok("");
      }
    }

    return fail(`defaults: 域 ${domain} 不支持修改键「${key}」。可先运行 defaults read ${domain} 查看支持的键。`);
  }

  // --- Full Line Execution (Chains + Pipes + Redirects + Aliases) ---
  function executeLine(t, w, raw) {
    const lexed = lex(raw);
    if (lexed.error) {
      t.lastStatus = 2;
      return [{ k: "line", t: lexed.error, c: "t-err" }];
    }
    if (!lexed.tokens.length) return [];

    const expandedStream = expandTokenAliases(lexed.tokens);
    const parsed = parseSequences(expandedStream);
    if (parsed.error) {
      t.lastStatus = 2;
      return [{ k: "line", t: parsed.error, c: "t-err" }];
    }

    const outputLines = [];
    let closedWindow = false;

    for (const seq of parsed.sequences) {
      if (seq.connector === "&&" && t.lastStatus !== 0) continue;
      if (seq.connector === "||" && t.lastStatus === 0) continue;

      const stageCount = seq.stages.length;
      const isPipeline = stageCount > 1;
      if (isPipeline) signal("shellPipe", stageCount);

      let stdin = null;
      let lastRes = ok("");

      for (let si = 0; si < stageCount; si++) {
        const stage = seq.stages[si];
        const expandedTokens = stage.words;

        // Handle leading inline assignments (KEY=VAL [cmd ...])
        const tempEnv = {};
        let idx = 0;
        while (idx < expandedTokens.length) {
          const tok = expandedTokens[idx];
          const firstUnquoted = tok.parts[0]?.quoted === "" ? tok.parts[0].text : "";
          const eqPos = firstUnquoted.indexOf("=");
          if (eqPos > 0 && /^[A-Za-z_][A-Za-z0-9_]*$/.test(firstUnquoted.slice(0, eqPos))) {
            const full = expandWord(tok, t, tempEnv).value;
            const eq = full.indexOf("=");
            tempEnv[full.slice(0, eq)] = full.slice(eq + 1);
            idx++;
          } else break;
        }

        if (idx >= expandedTokens.length) {
          Object.assign(t.env, tempEnv);
          lastRes = ok("");
          t.lastStatus = 0;
          stdin = "";
          continue;
        }

        const cmdTok = expandWord(expandedTokens[idx], t, tempEnv);
        const cmd = cmdTok.value;
        if (cmd === "exit") {
          closeTab(w);
          closedWindow = true;
          return null;
        }

        const rawArgObjs = expandedTokens.slice(idx + 1).map(tok => expandWord(tok, t, tempEnv));
        const finalArgs = [];
        for (const a of rawArgObjs) {
          if (a.unquotedGlob && FILE_GLOB_COMMANDS.has(cmd)) {
            finalArgs.push(...expandGlob(a.value, t.cwd));
          } else {
            finalArgs.push(a.value);
          }
        }

        // Delegate live network commands (curl, ping, nslookup, dig, whois, myip, speedtest)
        if (typeof terminalLiveMatch === "function" && terminalLiveMatch(cmd) && typeof terminalRunLive === "function") {
          if (outputLines.length) {
            pushLines(t, outputLines);
            outputLines.length = 0;
          }
          const restStages = seq.stages.slice(si + 1).map(st => {
            const words = st.words.map(tok => expandWord(tok, t, tempEnv).value);
            return { cmd: words[0] || "", args: words.slice(1) };
          }).filter(st => st.cmd);
          const finalStage = seq.stages[stageCount - 1];
          const redir = finalStage?.redirect
            ? { target: expandWord(finalStage.redirect.targetToken, t, tempEnv).value, append: finalStage.redirect.append }
            : null;
          const runPipe = restStages.length
            ? initialText => {
                let pipeIn = String(initialText ?? "");
                let pipeRes = ok(pipeIn);
                for (let pi = 0; pi < restStages.length; pi++) {
                  const pStage = restStages[pi];
                  const pipedNext = pi < restStages.length - 1 || !!redir;
                  pipeRes = runCommand(t, w, pStage.cmd, pStage.args, pipeIn, pipedNext);
                  pipeIn = pipeRes.stdout || "";
                }
                return pipeRes;
              }
            : null;
          terminalRunLive(cmd, finalArgs, {
            t,
            w,
            writeFile: (targetName, content, append) => writeTextToVfs(targetName, t.cwd, content, append),
            pipeRest: restStages.length ? restStages : null,
            runPipe,
            redirect: redir,
            redraw: () => draw(w)
          });
          return [];
        }

        // Apply temporary inline env during execution
        const savedEnv = { ...t.env };
        Object.assign(t.env, tempEnv);
        const stagePiped = si < stageCount - 1 || !!stage.redirect;
        lastRes = runCommand(t, w, cmd, finalArgs, stdin, stagePiped);
        // Keep persistent env mutations for export/unset, restore only inline overrides for other cmds
        if (cmd !== "export" && cmd !== "unset") {
          for (const k of Object.keys(tempEnv)) {
            if (Object.hasOwn(savedEnv, k)) t.env[k] = savedEnv[k];
            else delete t.env[k];
          }
        }

        t.lastStatus = lastRes.status;

        if (lastRes.stderr) {
          for (const errLine of lastRes.stderr.split("\n")) {
            outputLines.push({ k: "line", t: errLine, c: "t-err" });
          }
        }

        if (stage.redirect) {
          const targetName = expandWord(stage.redirect.targetToken, t, tempEnv).value;
          const wr = writeTextToVfs(targetName, t.cwd, lastRes.stdout || "", stage.redirect.append);
          if (wr.error) {
            t.lastStatus = 1;
            outputLines.push({ k: "line", t: wr.error, c: "t-err" });
          } else {
            signal("shellRedirect", stage.redirect.append ? ">>" : ">", wr.id);
            if (wr.created) signal("shellCreate", "text", wr.id);
          }
          stdin = "";
          lastRes = ok("");
        } else if (si < stageCount - 1) {
          stdin = lastRes.stdout || "";
        }
      }

      if (!closedWindow) {
        if (lastRes.rich && lastRes.rich.length) {
          outputLines.push(...lastRes.rich);
        } else if (lastRes.stdout) {
          const clipped = lastRes.stdout.slice(0, 18000);
          outputLines.push(...clipped.split("\n"));
        }
      }
    }

    return outputLines;
  }

  // --- Tab Completion (Command + App + Nested Path + LCP + Ambiguity Listing) ---
  function longestCommonPrefix(list) {
    if (!list.length) return "";
    let prefix = list[0];
    for (let i = 1; i < list.length; i++) {
      let j = 0;
      while (j < prefix.length && j < list[i].length && prefix[j].toLowerCase() === list[i][j].toLowerCase()) j++;
      prefix = prefix.slice(0, j);
      if (!prefix) break;
    }
    return prefix;
  }

  function handleTabCompletion(w, t, field) {
    const pos = field.selectionStart ?? field.value.length;
    const before = field.value.slice(0, pos);
    const after = field.value.slice(pos);

    // Find start of current token (respecting escaped spaces '\ ')
    let start = before.length;
    while (start > 0) {
      const ch = before[start - 1];
      if (/\s/.test(ch)) {
        if (start >= 2 && before[start - 2] === "\\") { start -= 2; continue; }
        break;
      }
      if (["|", ";", "&", ">"].includes(ch)) break;
      start--;
    }
    const tokenRaw = before.slice(start);
    const prefixBeforeToken = before.slice(0, start);
    const trimmedLead = prefixBeforeToken.trimEnd();
    const inQuote = tokenRaw.startsWith('"') || tokenRaw.startsWith("'");
    const quoteChar = inQuote ? tokenRaw[0] : "";
    const unescaped = (inQuote ? tokenRaw.slice(1) : tokenRaw).replace(/\\(.)/g, "$1");

    const isCommandPos = !trimmedLead || /[|;&]$/.test(trimmedLead) || /(?:^|[\s|;&])(?:man|which)$/.test(trimmedLead);
    const isAppPos = /(?:^|[\s|;&])(?:open\s+-a|killall(?:\s+-9)?)$/.test(trimmedLead);

    let matches = [];
    let isPathMode = false;
    let dirPrefix = "";
    let isFolderMap = new Map();

    if (isCommandPos && !unescaped.includes("/")) {
      const liveCmds = typeof terminalLiveHelp === "function" ? Object.keys(terminalLiveHelp()) : [];
      const candidates = [...new Set([...ALL_COMMANDS, ...liveCmds, ...Object.keys(aliasesMap())])].sort();
      matches = candidates.filter(c => c.toLowerCase().startsWith(unescaped.toLowerCase()));
    } else if (isAppPos) {
      const apps = [...new Set([...availableApps().map(a => nameOf(a)), ...Object.keys(APP_ALIASES).filter(k => /^[a-z ]+$/.test(k))])];
      matches = apps.filter(a => a.toLowerCase().startsWith(unescaped.toLowerCase())).sort();
    } else {
      isPathMode = true;
      const slash = unescaped.lastIndexOf("/");
      dirPrefix = slash >= 0 ? unescaped.slice(0, slash + 1) : "";
      const namePart = slash >= 0 ? unescaped.slice(slash + 1) : unescaped;
      const baseDirStr = dirPrefix ? (dirPrefix === "/" ? "/" : dirPrefix.replace(/\/+$/, "")) : ".";
      const baseId = resolvePath(baseDirStr, t.cwd);
      if (baseId && !checkFullDisk(dirPrefix, baseId)) {
        const rows = dirEntries(baseId, namePart.startsWith(".") || !!data.prefs.showHidden);
        for (const [k, f] of rows) {
          const label = directoryNames[k] || f.name;
          if (label.toLowerCase().startsWith(namePart.toLowerCase())) {
            matches.push(label);
            isFolderMap.set(label, f.kind === "folder");
          }
        }
        matches.sort((a, b) => a.localeCompare(b, "zh-CN"));
      }
    }

    if (!matches.length) return;

    const formatReplacement = text => {
      if (inQuote) return quoteChar + dirPrefix + text;
      return (dirPrefix + text).replace(/([\s'"\\])/g, "\\$1");
    };

    if (matches.length === 1) {
      const single = matches[0];
      const suffix = isPathMode && isFolderMap.get(single) ? "/" : (inQuote ? quoteChar + " " : " ");
      const replaced = formatReplacement(single) + suffix;
      field.value = t.draft = prefixBeforeToken + replaced + after;
      const caret = prefixBeforeToken.length + replaced.length;
      field.setSelectionRange(caret, caret);
      return;
    }

    // Multiple matches: expand LCP if helpful, and display candidate list
    const lcp = longestCommonPrefix(matches);
    const currentLeaf = isPathMode ? (unescaped.includes("/") ? unescaped.slice(unescaped.lastIndexOf("/") + 1) : unescaped) : unescaped;
    if (lcp.length > currentLeaf.length) {
      const replaced = formatReplacement(lcp);
      t.draft = prefixBeforeToken + replaced + after;
    }
    const spans = [];
    matches.forEach((m, idx) => {
      if (idx > 0) spans.push(["", "  "]);
      spans.push([isFolderMap.get(m) ? "t-dir" : "", m + (isFolderMap.get(m) ? "/" : "")]);
    });
    pushLines(t, [{ k: "spans", s: spans }]);
    draw(w);
  }

  // --- Interactive Reverse History Search (Ctrl+R) ---
  function searchMatches(t) {
    const combined = [...(t.history || []), ...(data.shellHistory || [])];
    const seen = new Set();
    const uniqueRecent = [];
    for (let i = combined.length - 1; i >= 0; i--) {
      const cmd = combined[i];
      if (!cmd || seen.has(cmd)) continue;
      seen.add(cmd);
      uniqueRecent.push(cmd);
    }
    const q = (t.searchQuery || "").trim().toLowerCase();
    return q ? uniqueRecent.filter(cmd => cmd.toLowerCase().includes(q)) : uniqueRecent;
  }

  function refreshSearchUi(w, t) {
    const bar = $(".term-search-bar", w.el);
    if (!bar) return;
    const matches = searchMatches(t);
    if (!matches.length) t.searchIndex = 0;
    else t.searchIndex = ((t.searchIndex % matches.length) + matches.length) % matches.length;
    const hit = matches[t.searchIndex] || "";
    const preview = $(".term-search-preview", bar);
    const count = $(".term-search-count", bar);
    if (preview) {
      preview.innerHTML = hit ? `<code>${esc(hit)}</code>` : `<span class="t-dim">无匹配历史命令</span>`;
    }
    if (count) {
      count.textContent = matches.length ? `${t.searchIndex + 1}/${matches.length}` : "0/0";
    }
  }

  function acceptSearch(w, t, runNow = false) {
    const matches = searchMatches(t);
    const hit = matches[t.searchIndex] || "";
    t.searching = false;
    t.searchQuery = "";
    t.searchIndex = 0;
    if (hit) {
      t.draft = hit;
      signal("shellSearch", hit);
    }
    if (runNow && hit) {
      runDraftLine(w, t, hit);
    } else {
      draw(w);
    }
  }

  function runDraftLine(w, t, rawInput) {
    const raw = rawInput.trim();
    if (raw === "exit") {
      closeTab(w);
      return;
    }
    const cwdBefore = t.cwd;
    t.draft = "";
    t.savedDraft = "";
    const inp = $(".prompt-input", w.el);
    if (inp) inp.value = "";
    pushLines(t, [promptSpans(cwdBefore, raw)]);
    if (raw) {
      t.history.push(raw);
      if (t.history.length > 200) t.history = t.history.slice(-200);
      t.cursor = t.history.length;
      const persist = persistentHistory();
      persist.push(raw);
      if (persist.length > 200) data.shellHistory = persist.slice(-200);
      save();

      const out = executeLine(t, w, raw);
      if (out === null) return; // window/tab closed via exit
      if (out.length) pushLines(t, out);
    }
    draw(w);
  }

  // --- View Rendering ---
  function view(w) {
    const t = ensureWindow(w);
    const s = w.state;
    const profile = getProfile();
    const profileInfo = PROFILES[profile];
    const fontSize = getFontSize();

    w.el.dataset.profile = profile;
    w.el.style.setProperty("--term-size", fontSize + "px");

    const titleTools = `<div class="term-title-tools">
      <button class="tool term-profile-btn" data-do="termProfileMenu" title="切换终端外观方案" aria-label="切换终端外观方案">
        <span class="term-profile-dot" style="background:${profileInfo.dot}"></span>
        <span class="term-profile-label">${esc(profileInfo.name)}</span>
      </button>
      ${button("termSearch", "搜索历史命令  ⌃R", "search", "", "tool" + (t.searching ? " picked" : ""))}
      ${button("clearShell", "清除屏幕  ⌘K", "trash-2")}
    </div>`;

    const tabItems = s.sessions.map((session, i) => {
      const activeTab = s.current === i;
      const label = shortDirName(session.cwd) + " — zsh";
      return `<button draggable="true" data-tab="${i}" data-do="promptTab:${i}" class="${activeTab ? "here" : ""}" title="${esc(fullPathOf(session.cwd))}">
        <span class="term-tab-close" data-do="termCloseTab:${i}" title="关闭标签页" aria-label="关闭标签页">×</span>
        <b class="term-tab-label">${esc(label)}</b>
      </button>`;
    }).join("");
    const tabbar = `<nav class="tabs term-tabs" aria-label="终端标签页">${tabItems}${button("terminalTab", "新建标签页  ⌘T", "plus")}</nav>`;

    let searchBar = "";
    if (t.searching) {
      const matches = searchMatches(t);
      const idx = matches.length ? ((t.searchIndex % matches.length) + matches.length) % matches.length : 0;
      const hit = matches[idx] || "";
      searchBar = `<div class="term-search-bar" role="search">
        <span class="term-search-tag">bck-i-search:</span>
        <input class="term-search-input" aria-label="搜索历史命令" value="${esc(t.searchQuery)}" placeholder="输入关键词…" spellcheck="false" autocomplete="off">
        <span class="term-search-preview">${hit ? `<code>${esc(hit)}</code>` : `<span class="t-dim">无匹配历史命令</span>`}</span>
        <span class="term-search-count">${matches.length ? `${idx + 1}/${matches.length}` : "0/0"}</span>
        ${button("termSearchStep:1", "更早的匹配  ⌃R", "chevron-up")}
        ${button("termSearchStep:-1", "较新的匹配", "chevron-down")}
        ${button("termSearchAccept", "填入命令  Tab", "check")}
        ${button("termSearchClose", "关闭搜索  Esc", "x")}
      </div>`;
    }

    const transcript = renderTranscript(t.lines);
    const titleText = `${placeName(t.cwd)} — zsh`;

    return titlebar(titleText, titleTools) +
      tabbar +
      searchBar +
      `<div class="terminal-screen"><pre class="term-output">${transcript}</pre><label class="term-prompt-row"><b class="term-prompt">${promptMarkup(t.cwd)}</b><input class="prompt-input" aria-label="模拟终端命令" value="${esc(t.draft)}" spellcheck="false" autocomplete="off"></label></div>` +
      `<footer class="status term-status">
        <span class="term-status-hint">${esc(profileInfo.name)} · zsh · Tab 补全 · ⌃R 历史搜索 · 输入 help 查看全部命令</span>
        <span class="term-status-right">
          <span class="term-zoom-pill">
            <button data-do="termZoomOut" title="缩小字号  ⌘-" aria-label="缩小字号">−</button>
            <span class="term-size-label">${fontSize}px</span>
            <button data-do="termZoomIn" title="放大字号  ⌘+" aria-label="放大字号">+</button>
          </span>
        </span>
      </footer>`;
  }

  function prepare(w) {
    if (!w || w.app !== "terminal") return;
    const t = ensureWindow(w);
    w.el.dataset.profile = getProfile();
    w.el.style.setProperty("--term-size", getFontSize() + "px");

    const screen = $(".terminal-screen", w.el);
    const field = $(".prompt-input", w.el);
    const searchInput = $(".term-search-input", w.el);

    $(".term-tabs .here", w.el)?.scrollIntoView({ block: "nearest", inline: "nearest" });

    if (field) {
      field.oninput = () => {
        t.draft = field.value;
      };
    }

    if (screen && field) {
      screen.onclick = e => {
        if (e.target.closest("button,a")) return;
        const sel = getSelection();
        if (sel && !sel.isCollapsed) return;
        if (!t.searching) field.focus();
      };
    }

    if (searchInput) {
      searchInput.oninput = () => {
        t.searchQuery = searchInput.value;
        t.searchIndex = 0;
        refreshSearchUi(w, t);
      };
      searchInput.onkeydown = e => {
        if (e.isComposing || e.keyCode === 229) return;
        const k = e.key.toLowerCase();
        const isCmd = e.ctrlKey || e.metaKey;
        if (k === "escape" || (isCmd && (k === "c" || k === "g"))) {
          e.preventDefault(); e.stopPropagation();
          t.searching = false;
          draw(w);
          return;
        }
        if (isCmd && k === "r") {
          e.preventDefault(); e.stopPropagation();
          t.searchIndex++;
          refreshSearchUi(w, t);
          return;
        }
        if (k === "arrowup" || k === "arrowdown") {
          e.preventDefault(); e.stopPropagation();
          t.searchIndex += (k === "arrowup" ? 1 : -1);
          refreshSearchUi(w, t);
          return;
        }
        if (k === "tab" || k === "arrowright") {
          if (k === "arrowright" && searchInput.selectionStart < searchInput.value.length) return;
          e.preventDefault(); e.stopPropagation();
          acceptSearch(w, t, false);
          return;
        }
        if (k === "enter") {
          e.preventDefault(); e.stopPropagation();
          acceptSearch(w, t, true);
          return;
        }
      };
      if (front === w) {
        searchInput.focus();
        searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
      }
    } else if (field && front === w) {
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    }

    if (screen) screen.scrollTop = screen.scrollHeight;
  }

  function drop(w, ids) {
    if (!w || w.app !== "terminal") return;
    const t = ensureWindow(w);
    if (t.searching) { t.searching = false; draw(w); }
    const field = $(".prompt-input", w.el);
    if (!field) return;
    const paths = ids.map(id => fullPathOf(id).replace(/([\s'"\\])/g, "\\$1"));
    focusWin(w);
    field.focus();
    field.setRangeText(paths.join(" ") + " ", field.selectionStart, field.selectionEnd, "end");
    t.draft = field.value;
  }

  function redrawAllTerminals() {
    for (const win of wins.values()) {
      if (win.app === "terminal") draw(win);
    }
  }

  function setFontSize(size) {
    const next = clamp(Math.round(size), 11, 20);
    data.prefs.terminalFontSize = next;
    save();
    redrawAllTerminals();
  }

  function command(action, arg, w, el) {
    switch (action) {
      case "terminalTab": {
        if (!w || w.app !== "terminal") { launch("terminal"); return true; }
        const cur = ensureWindow(w);
        w.state.sessions.push(makeSession(cur.cwd));
        w.state.current = w.state.sessions.length - 1;
        draw(w);
        return true;
      }
      case "promptTab": {
        if (!w || w.app !== "terminal") return true;
        ensureWindow(w);
        w.state.current = clamp(Number(arg) || 0, 0, w.state.sessions.length - 1);
        draw(w);
        return true;
      }
      case "termCloseTab": {
        if (!w || w.app !== "terminal") return true;
        ensureWindow(w);
        const s = w.state;
        if (s.sessions.length <= 1) { closeWin(w); return true; }
        const idx = arg != null && arg !== "" ? clamp(Number(arg), 0, s.sessions.length - 1) : s.current;
        s.sessions.splice(idx, 1);
        s.current = clamp(s.current - (idx < s.current ? 1 : 0), 0, s.sessions.length - 1);
        draw(w);
        return true;
      }
      case "clearShell": {
        if (!w || w.app !== "terminal") return true;
        const t = ensureWindow(w);
        t.lines = [];
        draw(w);
        return true;
      }
      case "termReset": {
        if (!w || w.app !== "terminal") return true;
        const idx = w.state.current || 0;
        w.state.sessions[idx] = makeSession("home");
        draw(w);
        return true;
      }
      case "termProfile": {
        if (!Object.hasOwn(PROFILES, arg)) return true;
        data.prefs.terminalProfile = arg;
        save();
        redrawAllTerminals();
        signal("shellProfile", arg);
        return true;
      }
      case "termProfileMenu": {
        const cur = getProfile();
        const items = Object.entries(PROFILES).map(([id, info]) => [
          "termProfile:" + id,
          (cur === id ? "✓　" : "") + info.label
        ]);
        if (el) menuFor(el, items, "menu", true);
        return true;
      }
      case "termZoomIn": {
        setFontSize(getFontSize() + 1);
        return true;
      }
      case "termZoomOut": {
        setFontSize(getFontSize() - 1);
        return true;
      }
      case "termZoomReset": {
        setFontSize(13);
        return true;
      }
      case "termSearch": {
        if (!w || w.app !== "terminal") return true;
        const t = ensureWindow(w);
        t.searching = !t.searching;
        t.searchIndex = 0;
        if (t.searching) signal("shellSearch", t.searchQuery);
        draw(w);
        return true;
      }
      case "termSearchStep": {
        if (!w || w.app !== "terminal") return true;
        const t = ensureWindow(w);
        t.searchIndex += Number(arg) || 1;
        refreshSearchUi(w, t);
        return true;
      }
      case "termSearchAccept": {
        if (!w || w.app !== "terminal") return true;
        const t = ensureWindow(w);
        acceptSearch(w, t, false);
        return true;
      }
      case "termSearchClose": {
        if (!w || w.app !== "terminal") return true;
        const t = ensureWindow(w);
        t.searching = false;
        draw(w);
        return true;
      }
      default:
        return false;
    }
  }

  function key(event, k, cmd, w) {
    if (!w || w.app !== "terminal") return false;
    const t = ensureWindow(w);
    const low = (k || event.key || "").toLowerCase();
    const field = $(".prompt-input", w.el);

    // Zoom shortcuts: ⌘+ / ⌘- / ⌘0
    if (cmd && !event.altKey) {
      if (event.code === "Equal" || event.code === "NumpadAdd" || event.key === "+" || event.key === "=") {
        event.preventDefault();
        setFontSize(getFontSize() + 1);
        return true;
      }
      if (event.code === "Minus" || event.code === "NumpadSubtract" || event.key === "-") {
        event.preventDefault();
        setFontSize(getFontSize() - 1);
        return true;
      }
      if (!event.shiftKey && (event.code === "Digit0" || event.code === "Numpad0" || low === "0")) {
        event.preventDefault();
        setFontSize(13);
        return true;
      }
      if (low === "l" || low === "k") {
        event.preventDefault();
        t.lines = [];
        draw(w);
        return true;
      }
      if (low === "r" && !event.shiftKey) {
        event.preventDefault();
        if (!t.searching) {
          t.searching = true;
          t.searchQuery = "";
          t.searchIndex = 0;
          signal("shellSearch", "");
          draw(w);
        } else {
          t.searchIndex++;
          refreshSearchUi(w, t);
        }
        return true;
      }
    }

    // If reverse search input is active, let its own handler or handle Escape here
    if (t.searching && event.target.matches(".term-search-input")) {
      if (low === "escape") {
        event.preventDefault();
        t.searching = false;
        draw(w);
        return true;
      }
      return false;
    }

    if (!event.target.matches(".prompt-input")) return false;

    // Ctrl+C: cancel current line (only when no text selection is active)
    if (cmd && low === "c" && !event.shiftKey && !event.altKey) {
      const sel = getSelection();
      const inputHasSel = field && field.selectionStart !== field.selectionEnd;
      const pageHasSel = sel && !sel.isCollapsed && w.el.contains(sel.anchorNode);
      if (!inputHasSel && !pageHasSel) {
        event.preventDefault();
        pushLines(t, [promptSpans(t.cwd, (field?.value || t.draft) + "^C")]);
        t.draft = "";
        t.savedDraft = "";
        t.cursor = t.history.length;
        draw(w);
        return true;
      }
      return false;
    }

    // Ctrl+A / Ctrl+E / Ctrl+U (zsh line editing)
    if (cmd && !event.shiftKey && !event.altKey) {
      if (low === "a") {
        event.preventDefault();
        field.setSelectionRange(0, 0);
        return true;
      }
      if (low === "e") {
        event.preventDefault();
        field.setSelectionRange(field.value.length, field.value.length);
        return true;
      }
      if (low === "u") {
        event.preventDefault();
        const cut = field.selectionStart ?? field.value.length;
        field.value = t.draft = field.value.slice(cut);
        field.setSelectionRange(0, 0);
        return true;
      }
    }

    // History navigation
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (event.key === "ArrowUp" && t.cursor === t.history.length) {
        t.savedDraft = field.value;
      }
      t.cursor = clamp(t.cursor + (event.key === "ArrowUp" ? -1 : 1), 0, t.history.length);
      const nextVal = t.cursor === t.history.length ? (t.savedDraft || "") : (t.history[t.cursor] || "");
      field.value = t.draft = nextVal;
      field.setSelectionRange(field.value.length, field.value.length);
      return true;
    }

    // Tab completion
    if (event.key === "Tab" && !event.shiftKey && !cmd) {
      event.preventDefault();
      handleTabCompletion(w, t, field);
      return true;
    }

    // Execute line on Enter
    if (event.key === "Enter" && !cmd) {
      event.preventDefault();
      runDraftLine(w, t, field.value);
      return true;
    }

    return false;
  }

  function menus(type, w) {
    const cur = getProfile();
    switch (type) {
      case "terminalWindow":
        return [
          ["newwin", "新建窗口", "⌘N"],
          ["terminalTab", "新建标签页", "⌘T"],
          ["termCloseTab", "关闭标签页", "⌘W", !w],
          null,
          ["termSearch", "搜索历史命令…", "⌃R", !w],
          ["clearShell", "清除屏幕", "⌘K", !w],
          ["termReset", "重置会话", "", !w],
          null,
          ...Object.entries(PROFILES).map(([id, info]) => [
            "termProfile:" + id,
            (cur === id ? "✓　" : "") + "外观：" + info.label
          ])
        ];
      case "view":
        return [
          ["termZoomIn", "放大文字", "⌘+", !w],
          ["termZoomOut", "缩小文字", "⌘-", !w],
          ["termZoomReset", "实际大小", "⌘0", !w],
          null,
          ...Object.entries(PROFILES).map(([id, info]) => [
            "termProfile:" + id,
            (cur === id ? "✓　" : "") + "外观：" + info.label
          ])
        ];
      case "file":
        return [
          ["terminalTab", "新建标签页", "⌘T"],
          ["termCloseTab", "关闭标签页", "⌘W", !w]
        ];
      default:
        return [];
    }
  }

  return { view, command, key, prepare, drop, menus };
})();

function terminalProView(w) { return _termPro.view(w); }
function terminalProCommand(action, arg, w, el) { return _termPro.command(action, arg, w, el); }
function terminalProKey(event, key, cmd, w) { return _termPro.key(event, key, cmd, w); }
function prepareTerminalPro(w) { return _termPro.prepare(w); }
function terminalProDrop(w, ids) { return _termPro.drop(w, ids); }
function terminalProMenus(type, w) { return _termPro.menus(type, w); }
