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

  const PROMPT_THEMES = {
    default:      { name: "Default",      label: "Default（经典 macOS Zsh）" },
    p10k:         { name: "Powerlevel10k", label: "Powerlevel10k（分段徽章）" },
    starship:     { name: "Starship",     label: "Starship（极简星舰）" },
    robbyrussell: { name: "Oh My Zsh",    label: "Oh My Zsh（robbyrussell）" }
  };

  const MAX_LINES = 500;

  const SYSTEM_DIR_ID = "__system";
  const SYSTEM_CHILDREN = [
    ["__sys_apps", { kind: "folder", name: "Applications", virtualSystem: true }],
    ["__sys_lib",  { kind: "folder", name: "Library",      virtualSystem: true }],
    ["__sys_vol",  { kind: "folder", name: "Volumes",      virtualSystem: true }]
  ];

  const BUILTINS = new Set([
    "cd", "pwd", "echo", "printf", "export", "env", "printenv", "unset",
    "alias", "unalias", "history", "clear", "exit", "help", "true", "false"
  ]);

  const BIN_COMMANDS = new Set([
    "ls", "cat", "mkdir", "touch", "cp", "mv", "rm", "rmdir",
    "open", "find", "grep", "head", "tail", "wc", "sort", "uniq",
    "tree", "stat", "file", "du", "df", "sw_vers", "uname", "whoami",
    "hostname", "date", "cal", "uptime", "sleep", "which", "man",
    "pbcopy", "pbpaste", "defaults", "ps", "killall", "zip", "unzip", "seq"
  ]);

  const EDITOR_COMMANDS = new Set(["vim", "vi", "nano"]);
  const AGENT_COMMANDS = ["claude", "codex", "gemini", "aider"];

  const ALL_COMMANDS = [...BUILTINS, ...BIN_COMMANDS, ...EDITOR_COMMANDS].sort();

  const FILE_GLOB_COMMANDS = new Set([
    "ls", "cat", "rm", "cp", "mv", "head", "tail", "wc", "sort", "uniq",
    "stat", "file", "zip", "unzip", "open", "echo", "touch", "vim", "vi", "nano",
    "chmod", "xattr", "diff", "git", "aider"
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
    exit: ["exit", "关闭当前分屏或终端标签页（仅剩一个标签页时关闭窗口）", "示例：exit"],
    seq: ["seq [起始] 结束", "生成连续整数序列，便于练习管道与重定向", "示例：seq 1 5 | sort -r"],
    printf: ["printf 格式 [参数...]", "按格式字符串输出文本（支持 %s、%d、%f、\\n、\\t）", "示例：printf \"用户: %s\\n目录: %s\\n\" \"$USER\" \"$PWD\""],
    uptime: ["uptime", "显示系统运行时长、在线用户数与平均负载", "示例：uptime"],
    sleep: ["sleep 秒数", "等待指定秒数（在终端仿真中立即返回成功状态，便于脚本串联）", "示例：sleep 1 && echo done"],
    vim: ["vim [文件路径]", "终端模态代码编辑器（NORMAL / INSERT / COMMAND 模式）", "  i / a / o    进入插入模式（INSERT）编辑代码\n  Esc          返回普通模式（NORMAL）\n  dd / u       删除当前行 / 撤销修改\n  :w / :q / :wq / :q!  保存 / 退出 / 保存并退出 / 强制退出\n提示：顶部状态栏提供一键「插入」「保存 :wq」「退出 :q!」按钮，新手零门槛。"],
    vi: ["vi [文件路径]", "同 vim，启动终端模态编辑器", "示例：vi src/utils.js"],
    nano: ["nano [文件路径]", "直观易用的终端文本编辑器", "  ^O / ^S  保存文件\n  ^X       退出编辑器\n底部快捷键栏可直接鼠标点击。"],
    claude: ["claude [-p 提示词 | mcp list|add|remove | doctor]", "Anthropic Claude Code 终端 AI 编程智能体", "  claude              进入交互式 TUI（支持 /init /plan /diff /mcp /compact /test）\n  claude -p \"...\"     无头模式执行单次任务或配合管道：git diff | claude -p \"审查\"\n  claude mcp list     查看已注册 MCP 服务器"],
    codex: ["codex [exec \"提示词\" | --approval-mode suggest|auto-edit|full-auto]", "OpenAI Codex CLI 沙箱编程智能体", "  codex               启动交互式 Codex 沙箱终端\n  codex exec \"...\"    非交互执行自动化检查与补丁"],
    gemini: ["gemini [-p \"提示词\"]", "Google Gemini CLI 终端编程智能体", "  gemini              启动交互式 Gemini CLI（支持 GEMINI.md / /tools / /mcp）\n  git diff | gemini -p \"审查改动\"  Unix 管道代码审查"],
    aider: ["aider [文件...] [--message \"提示词\"]", "Aider Git 结对编程智能体（自动编辑并生成规范 Commit）", "  aider               启动交互式 Git 结对会话\n  aider app/main.py --message \"修复逻辑\""]
  };

  function getProfile() {
    const p = data?.prefs?.terminalProfile;
    return Object.hasOwn(PROFILES, p) ? p : "basic";
  }

  function getPromptTheme() {
    const th = data?.prefs?.terminalPromptTheme;
    return Object.hasOwn(PROMPT_THEMES, th) ? th : "default";
  }

  function autoSuggestEnabled() {
    return data?.prefs?.terminalAutoSuggest !== false;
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

  function isDevCwd(cwd) {
    if (typeof cwd !== "string" || !cwd) return false;
    if (typeof devIsPosixCwd === "function" && devIsPosixCwd(cwd)) return true;
    return cwd.startsWith("/");
  }

  function isValidDir(id) {
    if (!id) return false;
    if (isDevCwd(id)) {
      if (typeof devStat === "function") {
        const st = devStat(id);
        return !!(st && (st.kind === "dir" || st.kind === "folder"));
      }
      return false;
    }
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
      tui: null,
      _proInit: true
    };
  }

  function ensurePane(p) {
    if (!p || typeof p !== "object") return makeSession("home");
    if (typeof ensureDevEnv === "function" && isDevCwd(p.cwd)) {
      try { ensureDevEnv(); } catch { /* ignore */ }
    }
    if (!isValidDir(p.cwd)) p.cwd = "home";
    if (!p.prevCwd || !isValidDir(p.prevCwd)) p.prevCwd = p.cwd;
    if (!Array.isArray(p.lines)) p.lines = [];
    if (!Array.isArray(p.history)) p.history = [];
    if (!p._proInit) {
      if (!p.history.length && Array.isArray(data?.shellHistory) && data.shellHistory.length) {
        p.history = [...data.shellHistory];
        p.cursor = p.history.length;
      }
      p._proInit = true;
    }
    if (typeof p.cursor !== "number" || p.cursor < 0 || p.cursor > p.history.length) {
      p.cursor = p.history.length;
    }
    if (typeof p.draft !== "string") p.draft = "";
    if (typeof p.savedDraft !== "string") p.savedDraft = "";
    if (!p.env || typeof p.env !== "object") p.env = {};
    if (typeof p.lastStatus !== "number") p.lastStatus = 0;
    p.searching = !!p.searching;
    if (typeof p.searchQuery !== "string") p.searchQuery = "";
    if (typeof p.searchIndex !== "number") p.searchIndex = 0;
    if (p.tui && typeof p.tui !== "object") p.tui = null;
    return p;
  }

  function isSplitTab(tab) {
    return !!(tab && Array.isArray(tab.panes) && tab.panes.length > 1);
  }

  function getActivePane(tab) {
    if (!tab) return makeSession("home");
    if (isSplitTab(tab)) {
      const idx = clamp(Number(tab.activePane) || 0, 0, tab.panes.length - 1);
      tab.activePane = idx;
      return tab.panes[idx];
    }
    return tab;
  }

  function syncTabMirror(tab) {
    if (!isSplitTab(tab)) return;
    const active = getActivePane(tab);
    tab.cwd = active.cwd;
  }

  function ensureSession(t) {
    if (!t || typeof t !== "object") return makeSession("home");
    if (isSplitTab(t)) {
      t.panes = t.panes.slice(0, 2).map(ensurePane);
      t.splitDir = t.splitDir === "col" ? "col" : "row";
      t.activePane = clamp(Number(t.activePane) || 0, 0, t.panes.length - 1);
      syncTabMirror(t);
      return t;
    }
    return ensurePane(t);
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
    if (isDevCwd(id)) return id;
    if (id === SYSTEM_DIR_ID) return "/System";
    if (id === "__sys_apps") return "/System/Applications";
    if (id === "__sys_lib") return "/System/Library";
    if (id === "__sys_vol") return "/System/Volumes";
    if (id === "clockDisk") return "/Volumes/随行时钟";
    return posixPath(id);
  }

  function displayPathOf(cwd) {
    if (isDevCwd(cwd)) {
      if (typeof devDisplayPath === "function") return devDisplayPath(cwd);
      return cwd === "/Users/guest" ? "~" : cwd.replace(/^\/Users\/guest(?=\/|$)/, "~");
    }
    const p = fullPathOf(cwd);
    if (p === "/Users/guest") return "~";
    return p.replace(/^\/Users\/guest(?=\/|$)/, "~");
  }

  function shortDirName(cwd) {
    if (isDevCwd(cwd)) {
      if (cwd === "/Users/guest") return "~";
      if (cwd === "/") return "/";
      const clean = cwd.replace(/\/+$/, "");
      const idx = clean.lastIndexOf("/");
      return idx >= 0 ? clean.slice(idx + 1) || "/" : clean;
    }
    if (cwd === "home") return "~";
    if (cwd === "drive") return "/";
    if (cwd === SYSTEM_DIR_ID) return "System";
    return directoryNames[cwd] || placeName(cwd);
  }

  function windowTitleDir(cwd) {
    if (isDevCwd(cwd)) return displayPathOf(cwd);
    return placeName(cwd);
  }

  function getPromptCtx(cwd) {
    if (typeof devPromptContext !== "function") return null;
    try { return devPromptContext(cwd) || null; } catch { return null; }
  }

  function promptPlain(cwd) {
    return `练习账户@MacDeck ${shortDirName(cwd)} % `;
  }

  function detectRuntimeInfo(cwd, ctx) {
    const venv = ctx?.pyVenv || ctx?.venv || "";
    const nodeVer = ctx?.nodeVer || ctx?.node || "";
    const isPyProj = !!(venv ||
      (typeof cwd === "string" && (cwd.includes("/py-api") || cwd.endsWith("/py-api"))) ||
      (isDevCwd(cwd) && typeof devStat === "function" && devStat(cwd.replace(/\/+$/, "") + "/pyproject.toml")));
    if (isPyProj) {
      return {
        kind: "python",
        label: venv ? `Python 3.12 (${venv})` : "Python 3.12",
        shortLabel: venv ? `py3.12 (${venv})` : "py3.12",
        venv
      };
    }
    if (nodeVer && ctx?.inProject) {
      return {
        kind: "node",
        label: `Node ${nodeVer}`,
        shortLabel: nodeVer,
        venv: ""
      };
    }
    return null;
  }

  function promptTopP10k(pane) {
    const cwd = pane?.cwd || "home";
    const lastStatus = pane?.lastStatus || 0;
    const ctx = getPromptCtx(cwd);
    const branch = ctx?.gitBranch || ctx?.branch || "";
    const dirty = !!(ctx?.gitDirty ?? ctx?.dirty);
    const dispDir = displayPathOf(cwd);
    const rt = detectRuntimeInfo(cwd, ctx);

    const segs = [
      `<span class="term-seg term-seg-dir">${icon("folder", 11)}<span class="term-seg-text">${esc(dispDir)}</span></span>`
    ];
    if (branch) {
      segs.push(`<span class="term-seg term-seg-git${dirty ? " dirty" : ""}">⎇ ${esc(branch)}${dirty ? "*" : ""}</span>`);
    }
    if (rt?.kind === "python") {
      segs.push(`<span class="term-seg term-seg-venv">${esc(rt.label)}</span>`);
    } else if (rt?.kind === "node") {
      segs.push(`<span class="term-seg term-seg-node">● ${esc(rt.shortLabel)}</span>`);
    }
    if (lastStatus) {
      segs.push(`<span class="term-seg-err">✘ ${lastStatus}</span>`);
    }
    return segs.join("");
  }

  function promptMarkup(paneOrCwd) {
    const isObj = paneOrCwd && typeof paneOrCwd === "object";
    const cwd = isObj ? paneOrCwd.cwd : paneOrCwd;
    const lastStatus = isObj ? (paneOrCwd.lastStatus || 0) : 0;
    const theme = getPromptTheme();
    const ctx = getPromptCtx(cwd);
    const branch = ctx?.gitBranch || ctx?.branch || "";
    const dirty = !!(ctx?.gitDirty ?? ctx?.dirty);
    const venv = ctx?.pyVenv || ctx?.venv || "";
    const rt = detectRuntimeInfo(cwd, ctx);
    const shortDir = shortDirName(cwd);
    const dispDir = displayPathOf(cwd);

    if (theme === "p10k") {
      return `${promptTopP10k(isObj ? paneOrCwd : { cwd, lastStatus })} <span class="${lastStatus ? "term-prompt-err" : "t-exec t-bold"}">❯</span> `;
    }

    if (theme === "starship") {
      let out = "";
      if (venv) out += `<span class="term-venv-pill">(${esc(venv)})</span> `;
      out += `<span class="term-p-dir">${esc(dispDir)}</span>`;
      if (branch) {
        out += ` <span class="t-dim">on</span> <span class="term-p-git">⎇ ${esc(branch)}${dirty ? "*" : ""}</span>`;
      }
      if (rt?.kind === "python" && !venv) {
        out += ` <span class="t-dim">via</span> <span class="term-venv-pill">${esc(rt.label)}</span>`;
      } else if (rt?.kind === "node") {
        out += ` <span class="t-dim">via</span> <span class="term-node-pill">● ${esc(rt.shortLabel)}</span>`;
      }
      if (lastStatus) {
        out += ` <span class="term-prompt-err">[${lastStatus}]</span>`;
      }
      return `${out} <span class="${lastStatus ? "term-prompt-err" : "term-p-caret"}">❯</span> `;
    }

    if (theme === "robbyrussell") {
      let out = `<span class="term-p-arrow${lastStatus ? " err" : ""}">→</span> `;
      if (venv) out += `<span class="term-venv-pill">(${esc(venv)})</span> `;
      out += `<span class="term-p-dir">${esc(shortDir)}</span>`;
      if (branch) {
        out += ` <span class="term-p-git">git:(</span><span class="t-err">${esc(branch)}</span><span class="term-p-git">)</span>${dirty ? ` <span class="t-warn">✗</span>` : ""}`;
      }
      return out + " ";
    }

    // Default macOS Tahoe zsh (clean on Finder, subtle git/venv badge in Dev repos)
    let prefix = "";
    if (venv) prefix += `<span class="term-venv-pill">(${esc(venv)})</span> `;
    let gitTag = "";
    if (branch) {
      gitTag = ` <span class="term-git-pill${dirty ? " dirty" : ""}">⎇ ${esc(branch)}${dirty ? "*" : ""}</span>`;
    }
    return `${prefix}<span class="t-user">练习账户@MacDeck</span> <span class="t-dir">${esc(shortDir)}</span>${gitTag} <span class="t-sym">%</span> `;
  }

  function promptSpans(cwd, cmd, pane) {
    const ctx = getPromptCtx(cwd);
    const branch = ctx?.gitBranch || ctx?.branch || "";
    const dirty = !!(ctx?.gitDirty ?? ctx?.dirty);
    const venv = ctx?.pyVenv || ctx?.venv || "";
    const theme = getPromptTheme();
    const s = [];
    if (venv) s.push(["t-info", `(${venv}) `]);
    if (theme === "p10k") {
      s.push(["t-dir", displayPathOf(cwd)]);
      if (branch) s.push(["", " "], [dirty ? "t-warn" : "t-exec", `⎇ ${branch}${dirty ? "*" : ""}`]);
      s.push([pane?.lastStatus ? "t-err" : "t-exec", " ❯ "]);
    } else if (theme === "starship") {
      s.push(["t-dir", displayPathOf(cwd)]);
      if (branch) s.push(["t-dim", " on "], ["t-arch", `⎇ ${branch}${dirty ? "*" : ""}`]);
      s.push([pane?.lastStatus ? "t-err" : "t-exec", " ❯ "]);
    } else if (theme === "robbyrussell") {
      s.push([pane?.lastStatus ? "t-err" : "t-exec", "→ "], ["t-info t-bold", shortDirName(cwd)]);
      if (branch) s.push(["t-dir", " git:("], ["t-err", branch], ["t-dir", ")"], ...(dirty ? [["t-warn", " ✗"]] : []));
      s.push(["", " "]);
    } else {
      s.push(["t-user", "练习账户@MacDeck"], ["", " "], ["t-dir", shortDirName(cwd)]);
      if (branch) s.push(["", " "], [dirty ? "t-warn" : "t-arch", `(${branch}${dirty ? "*" : ""})`]);
      s.push(["t-sym", " % "]);
    }
    s.push(["t-cmd", cmd]);
    return { k: "spans", s };
  }

  function pushLines(t, items) {
    for (const item of items) t.lines.push(item);
    if (t.lines.length > MAX_LINES) t.lines = t.lines.slice(-MAX_LINES);
  }

  // --- Safe ANSI Color Renderer (HTML-escaped FIRST -> zero XSS) ---
  const ANSI_SGR_RE = /\x1b\[([0-9;]*)m/g;
  const ANSI_OTHER_RE = /\x1b\[[0-9;?]*[A-Za-ln-z]/g;

  function stripAnsi(text) {
    return String(text ?? "").replace(ANSI_SGR_RE, "").replace(ANSI_OTHER_RE, "");
  }

  function renderAnsiHtml(rawText) {
    const clean = String(rawText ?? "").replace(ANSI_OTHER_RE, "");
    if (!clean.includes("\x1b[")) return esc(clean);
    let out = "";
    let last = 0;
    const st = { bold: false, dim: false, italic: false, underline: false, fg: "", bg: "" };
    const activeClasses = () => {
      const cls = [];
      if (st.bold) cls.push("ansi-bold");
      if (st.dim) cls.push("ansi-dim");
      if (st.italic) cls.push("ansi-italic");
      if (st.underline) cls.push("ansi-underline");
      if (st.fg) cls.push(st.fg);
      if (st.bg) cls.push(st.bg);
      return cls;
    };
    const emit = chunk => {
      if (!chunk) return;
      const safe = esc(chunk);
      const cls = activeClasses();
      out += cls.length ? `<span class="${cls.join(" ")}">${safe}</span>` : safe;
    };
    ANSI_SGR_RE.lastIndex = 0;
    let m;
    while ((m = ANSI_SGR_RE.exec(clean)) !== null) {
      if (m.index > last) emit(clean.slice(last, m.index));
      const codes = m[1] ? m[1].split(";").map(n => Number(n) || 0) : [0];
      for (const c of codes) {
        if (c === 0) { st.bold = st.dim = st.italic = st.underline = false; st.fg = ""; st.bg = ""; }
        else if (c === 1) st.bold = true;
        else if (c === 2) st.dim = true;
        else if (c === 3) st.italic = true;
        else if (c === 4) st.underline = true;
        else if (c === 22) { st.bold = false; st.dim = false; }
        else if (c === 23) st.italic = false;
        else if (c === 24) st.underline = false;
        else if (c === 30 || c === 90) st.fg = "ansi-gray";
        else if (c === 31 || c === 91) st.fg = "ansi-red";
        else if (c === 32 || c === 92) st.fg = "ansi-green";
        else if (c === 33 || c === 93) st.fg = "ansi-yellow";
        else if (c === 34 || c === 94) st.fg = "ansi-blue";
        else if (c === 35 || c === 95) st.fg = "ansi-magenta";
        else if (c === 36 || c === 96) st.fg = "ansi-cyan";
        else if (c === 37 || c === 97) st.fg = "";
        else if (c === 39) st.fg = "";
        else if (c === 41 || c === 101) st.bg = "ansi-bg-red";
        else if (c === 42 || c === 102) st.bg = "ansi-bg-green";
        else if (c === 43 || c === 103) st.bg = "ansi-bg-yellow";
        else if (c === 44 || c === 104) st.bg = "ansi-bg-blue";
        else if (c === 49) st.bg = "";
      }
      last = m.index + m[0].length;
    }
    if (last < clean.length) emit(clean.slice(last));
    return out;
  }

  function renderTranscript(lines) {
    if (!lines.length) return "";
    return lines.map(entry => {
      if (typeof entry === "string") return renderAnsiHtml(entry);
      if (entry && entry.k === "spans" && Array.isArray(entry.s)) {
        return entry.s.map(([cls, txt]) => cls ? `<span class="${cls}">${renderAnsiHtml(txt)}</span>` : renderAnsiHtml(txt)).join("");
      }
      if (entry && entry.k === "line") {
        return entry.c ? `<span class="${entry.c}">${renderAnsiHtml(entry.t || "")}</span>` : renderAnsiHtml(entry.t || "");
      }
      return renderAnsiHtml(String(entry ?? ""));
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

  // --- Unified Finder + Dev POSIX VFS Adapter ---
  const FINDER_HOME_DIRS = {
    desktop: "desktop",
    documents: "documents",
    downloads: "downloads",
    pictures: "pictures",
    movies: "movies",
    music: "musicFiles",
    public: "publicFiles",
    library: "library",
    ".trash": "trash"
  };

  function isDevPathPrefix(raw) {
    const s = String(raw || "").trim();
    return /^(?:~|\/Users\/guest)\/(?:projects|\.[^/]+)(?:\/|$)/.test(s) ||
      /^\/(?:tmp|etc|opt\/homebrew)(?:\/|$)/.test(s);
  }

  function resolveUnified(raw, cwd) {
    const s = raw == null ? "." : String(raw).trim();
    if (!s || s === ".") {
      return isDevCwd(cwd) ? { kind: "dev", path: cwd } : { kind: "finder", id: cwd };
    }
    if (s === "~" || s === "/Users/guest" || s === "/Users/guest/") {
      return { kind: "finder", id: "home" };
    }
    if (s === "/") return { kind: "finder", id: "drive" };

    if (typeof devResolvePath === "function") {
      try {
        const res = devResolvePath(s, cwd);
        if (res && res.kind === "dev" && res.path) {
          const clean = res.path.length > 1 ? res.path.replace(/\/+$/, "") : res.path;
          if (clean === "/Users/guest") return { kind: "finder", id: "home" };
          // Guard against Finder root aliases returning as dev paths
          const m = clean.match(/^\/Users\/guest\/([^/]+)$/);
          if (m && Object.hasOwn(FINDER_HOME_DIRS, m[1].toLowerCase())) {
            const fid = FINDER_HOME_DIRS[m[1].toLowerCase()];
            if (virtualEntry(fid)) return { kind: "finder", id: fid };
          }
          return { kind: "dev", path: clean };
        }
        if (res && res.kind === "finder" && res.id) {
          if (virtualEntry(res.id)) return { kind: "finder", id: res.id };
        }
      } catch { /* fall back */ }
    }

    if (!isDevCwd(cwd)) {
      const fid = resolvePath(s, cwd);
      if (fid) return { kind: "finder", id: fid };
    } else if (s.startsWith("/") || s.startsWith("~")) {
      const fid = resolvePath(s, "home");
      if (fid) return { kind: "finder", id: fid };
    }
    return null;
  }

  function normalizeDevPath(raw, cwd) {
    if (typeof devNormalizePath === "function") {
      try { return devNormalizePath(raw, cwd); } catch { /* fall back */ }
    }
    const base = isDevCwd(cwd) ? cwd : fullPathOf(cwd);
    let s = String(raw || "").trim();
    if (s === "~") return "/Users/guest";
    if (s.startsWith("~/")) s = "/Users/guest/" + s.slice(2);
    const joined = s.startsWith("/") ? s : (base === "/" ? "/" + s : base + "/" + s);
    const parts = [];
    for (const seg of joined.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    return "/" + parts.join("/");
  }

  function resolveUnifiedParentAndName(raw, cwd) {
    const clean = String(raw || "").trim().replace(/\/+$/, "");
    if (!clean) return { kind: "none", name: "" };
    const slash = clean.lastIndexOf("/");
    const dirStr = slash < 0 ? "." : (clean.slice(0, slash) || "/");
    const base = slash < 0 ? clean : clean.slice(slash + 1);
    const parent = resolveUnified(dirStr, cwd);
    if (parent?.kind === "dev") {
      const full = (parent.path === "/" ? "" : parent.path) + "/" + base;
      return { kind: "dev", parentPath: parent.path, path: full, name: base };
    }
    if (parent?.kind === "finder") {
      if (parent.id === "home" && (base.startsWith(".") || base === "projects") && typeof devWriteFile === "function") {
        return { kind: "dev", parentPath: "/Users/guest", path: "/Users/guest/" + base, name: base };
      }
      return { kind: "finder", parentId: parent.id, name: base };
    }
    if (isDevCwd(cwd) || isDevPathPrefix(clean)) {
      const full = normalizeDevPath(clean, cwd);
      const idx = full.lastIndexOf("/");
      return { kind: "dev", parentPath: full.slice(0, idx) || "/", path: full, name: base };
    }
    return { kind: "finder", parentId: null, name: base };
  }

  function formatModeBits(mode, isDir, xattrs) {
    const hasXattr = xattrs && (Array.isArray(xattrs) ? xattrs.length > 0 : Object.keys(xattrs).length > 0);
    const suffix = hasXattr ? "@" : "";
    if (typeof mode === "string" && /^[d-][rwx-]{9}/.test(mode)) {
      return mode.slice(0, 10) + (mode.length > 10 ? mode.slice(10) : suffix);
    }
    let oct = isDir ? 0o755 : 0o644;
    if (typeof mode === "number" && Number.isFinite(mode)) {
      oct = mode & 0o777;
    } else if (typeof mode === "string" && /^[0-7]{3,4}$/.test(mode.trim())) {
      oct = parseInt(mode.trim(), 8) & 0o777;
    }
    const tri = n => ((n & 4) ? "r" : "-") + ((n & 2) ? "w" : "-") + ((n & 1) ? "x" : "-");
    return (isDir ? "d" : "-") + tri((oct >> 6) & 7) + tri((oct >> 3) & 7) + tri(oct & 7) + suffix;
  }

  function devItemColorClass(entry) {
    if (!entry) return "";
    if (entry.kind === "dir" || entry.kind === "folder") return "t-dir";
    const modeStr = formatModeBits(entry.mode, false, null);
    if (modeStr.includes("x")) return "t-exec";
    if (/\.(?:zip|tar|gz|tgz|dmg)$/i.test(entry.name || "")) return "t-arch";
    return "";
  }

  function listHomeDevOverlay(includeHidden) {
    if (typeof devListDir !== "function") return [];
    try {
      const rows = devListDir("/Users/guest", includeHidden, "/Users/guest");
      if (!Array.isArray(rows)) return [];
      return rows.filter(e => e && e.name && !Object.hasOwn(FINDER_HOME_DIRS, e.name.toLowerCase()));
    } catch { return []; }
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
    const dirTarget = dirPart ? resolveUnified(dirPart.replace(/\/$/, "") || "/", cwd) : resolveUnified(".", cwd);
    if (!dirTarget) return [raw];
    const includeHidden = pat.startsWith(".");
    const re = globToRegex(pat, false);
    let names = [];
    if (dirTarget.kind === "dev") {
      const rows = typeof devListDir === "function" ? (devListDir(dirTarget.path, includeHidden, cwd) || []) : [];
      names = rows.map(e => e.name).filter(n => re.test(n));
    } else {
      names = dirEntries(dirTarget.id, includeHidden)
        .map(([k, f]) => directoryNames[k] || f.name)
        .filter(n => re.test(n));
      if (dirTarget.id === "home") {
        const extra = listHomeDevOverlay(includeHidden).map(e => e.name).filter(n => re.test(n));
        names = [...new Set([...names, ...extra])];
      }
    }
    names.sort((a, b) => a.localeCompare(b, "zh-CN"));
    return names.length ? names.map(n => dirPart + n) : [raw];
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
      if (parts === null && input.slice(i, i + 4) === "2>&1" && (i + 4 >= len || /[\s;|&>]/.test(input[i + 4]))) {
        tokens.push({ op: "2>&1" });
        i += 4;
        continue;
      }
      if (parts === null && input.slice(i, i + 3) === "2>>") {
        tokens.push({ op: "2>>" });
        i += 3;
        continue;
      }
      if (parts === null && input.slice(i, i + 2) === "2>") {
        tokens.push({ op: "2>" });
        i += 2;
        continue;
      }
      if (ch === "&" && input[i + 1] === "&") {
        flushWord();
        tokens.push({ op: "&&" });
        i += 2;
        continue;
      }
      if (ch === "&") {
        flushWord();
        tokens.push({ op: "&" });
        i++;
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
      if (ch === "$" && input[i + 1] === "(") {
        let j = i + 2;
        let depth = 1;
        let q = "";
        while (j < len && depth > 0) {
          const c = input[j];
          if (q) {
            if (c === "\\" && q === '"' && j + 1 < len) { j += 2; continue; }
            if (c === q) q = "";
            j++;
            continue;
          }
          if (c === "'" || c === '"') { q = c; j++; continue; }
          if (c === "\\" && j + 1 < len) { j += 2; continue; }
          if (c === "$" && input[j + 1] === "(") { depth++; j += 2; continue; }
          if (c === "(") { depth++; j++; continue; }
          if (c === ")") { depth--; j++; continue; }
          j++;
        }
        if (depth !== 0) return { error: "zsh: 语法错误：命令替换 $(...) 缺少结束括号。" };
        pushPart(input.slice(i, j), "");
        i = j;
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
    // Splits tokens into [{ connector: null|"&&"|"||"|";", background: bool, stages: [{ words, redirect, errRedirect, mergeErr }] }]
    const sequences = [];
    let currentSeq = { connector: null, background: false, stages: [] };
    let currentStage = { words: [], redirect: null, errRedirect: null, mergeErr: false };

    const pushStage = () => {
      if (!currentStage.words.length && !currentStage.redirect && !currentStage.errRedirect) return false;
      if (!currentStage.words.length && (currentStage.redirect || currentStage.errRedirect)) return "MISSING_CMD";
      currentSeq.stages.push(currentStage);
      currentStage = { words: [], redirect: null, errRedirect: null, mergeErr: false };
      return true;
    };

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok.op === "2>&1") {
        currentStage.mergeErr = true;
        continue;
      }
      if (tok.op === "2>" || tok.op === "2>>") {
        const next = tokens[i + 1];
        if (!next || !next.word) return { error: `zsh: 语法错误：${tok.op} 后面缺少目标文件名。` };
        currentStage.errRedirect = { append: tok.op === "2>>", targetToken: next };
        i++;
        continue;
      }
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
      if (tok.op === "&") {
        const ok = pushStage();
        if (ok === "MISSING_CMD") return { error: "zsh: 语法错误：重定向缺少命令。" };
        if (currentSeq.stages.length) {
          currentSeq.background = true;
          sequences.push(currentSeq);
          currentSeq = { connector: ";", background: false, stages: [] };
        } else {
          return { error: "zsh: 语法错误：意外的运算符 &。" };
        }
        continue;
      }
      if (tok.op === ";" || tok.op === "&&" || tok.op === "||") {
        const ok = pushStage();
        if (ok === "MISSING_CMD") return { error: "zsh: 语法错误：重定向缺少命令。" };
        if (currentSeq.stages.length) {
          sequences.push(currentSeq);
          currentSeq = { connector: tok.op, background: false, stages: [] };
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

  function expandCommandSubstitutions(str, t, extraEnv, w, subDepth) {
    if (subDepth >= 2 || !str || !str.includes("$(")) return str;
    let out = "";
    let i = 0;
    const len = str.length;
    while (i < len) {
      if (str[i] === "$" && str[i + 1] === "(") {
        let j = i + 2;
        let depth = 1;
        let q = "";
        while (j < len && depth > 0) {
          const c = str[j];
          if (q) {
            if (c === "\\" && q === '"' && j + 1 < len) { j += 2; continue; }
            if (c === q) q = "";
            j++;
            continue;
          }
          if (c === "'" || c === '"') { q = c; j++; continue; }
          if (c === "\\" && j + 1 < len) { j += 2; continue; }
          if (c === "(") { depth++; j++; continue; }
          if (c === ")") { depth--; j++; continue; }
          j++;
        }
        if (depth === 0) {
          const innerCmd = str.slice(i + 2, j - 1).trim();
          let subOut = "";
          if (innerCmd) {
            const subPane = {
              ...t,
              env: { ...(t.env || {}), ...(extraEnv || {}) },
              lines: [],
              tui: null
            };
            const res = executeLine(subPane, w, innerCmd, subDepth + 1, true);
            subOut = stripAnsi(String(res?.captured || "")).replace(/\n+$/, "");
          }
          out += subOut;
          i = j;
          continue;
        }
      }
      out += str[i++];
    }
    return out;
  }

  function expandWord(token, t, extraEnv, w = null, subDepth = 0) {
    let out = "";
    let unquotedGlob = false;
    let isQuoted = false;
    const firstPart = token.parts[0];
    const leadTilde = firstPart && firstPart.quoted === "" && (
      (firstPart.text === "~" && token.parts.length === 1) ||
      firstPart.text.startsWith("~/") ||
      (firstPart.text === "~" && token.parts[1]?.text?.startsWith?.("/"))
    );
    for (let pi = 0; pi < token.parts.length; pi++) {
      const part = token.parts[pi];
      if (part.quoted === "'") {
        isQuoted = true;
        out += part.text;
      } else if (part.quoted === "\\") {
        isQuoted = true;
        out += part.text;
      } else {
        if (part.quoted === '"') isQuoted = true;
        let seg = part.text;
        if (pi === 0 && leadTilde) {
          const homeDir = getEnv(t, "HOME", extraEnv) || "/Users/guest";
          seg = homeDir + seg.slice(1);
        }
        if (seg.includes("$(") && subDepth < 2) {
          seg = expandCommandSubstitutions(seg, t, extraEnv, w, subDepth);
        }
        const expanded = seg.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*|\?)\}|\$([A-Za-z_][A-Za-z0-9_]*|\?)/g, (_, a, b) => {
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
        atCmdPos = tok.op === ";" || tok.op === "&&" || tok.op === "||" || tok.op === "|" || tok.op === "&";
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

  function writeUnifiedFile(targetRaw, cwd, content, append) {
    if (String(targetRaw || "").trim() === "/dev/null") return { id: "/dev/null", created: false };
    const resolved = resolveUnified(targetRaw, cwd);
    if (resolved?.kind === "dev") {
      if (typeof devWriteFile !== "function") return { error: `zsh: 无法写入 ${targetRaw}` };
      const r = devWriteFile(resolved.path, cwd, content, !!append);
      if (r && r.error) return { error: String(r.error) };
      return { id: r?.path || resolved.path, created: !!r?.created };
    }
    if (!resolved) {
      const parent = resolveUnifiedParentAndName(targetRaw, cwd);
      if (parent.kind === "dev") {
        if (typeof devWriteFile !== "function") return { error: `zsh: 无法写入 ${targetRaw}` };
        const r = devWriteFile(parent.path, cwd, content, !!append);
        if (r && r.error) return { error: String(r.error) };
        return { id: r?.path || parent.path, created: r?.created !== false };
      }
    }
    return writeTextToVfs(targetRaw, cwd, content, append);
  }

  function readInputSources(t, files, stdin) {
    if (!files.length) {
      if (stdin != null) return { sources: [{ label: "", text: stdin }], errors: [] };
      return { sources: [], errors: ["缺少文件参数（也可以通过管道 | 传入文本）。"] };
    }
    const sources = [];
    const errors = [];
    for (const raw of files) {
      const target = resolveUnified(raw, t.cwd);
      if (target?.kind === "dev") {
        const st = typeof devStat === "function" ? devStat(target.path, t.cwd) : null;
        if (!st) { errors.push(`${raw}: No such file or directory（找不到文件或目录）`); continue; }
        if (st.kind === "dir" || st.kind === "folder") { errors.push(`${raw}: 是一个目录`); continue; }
        const text = typeof devReadFile === "function" ? devReadFile(target.path, t.cwd) : null;
        if (text == null) { errors.push(`${raw}: 无法读取文件`); continue; }
        sources.push({ path: target.path, label: raw, text: String(text) });
        continue;
      }
      const id = target?.kind === "finder" ? target.id : null;
      const tcc = checkFullDisk(raw, id);
      if (tcc) { errors.push(tcc); continue; }
      const f = virtualEntry(id);
      if (!f) { errors.push(`${raw}: No such file or directory（找不到文件或目录）`); continue; }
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
        const devSections = [];
        let hasAgentRow = false;
        if (typeof devHelpSections === "function") {
          try {
            const secs = devHelpSections();
            if (Array.isArray(secs)) {
              for (const sec of secs) {
                if (sec && sec.k === "spans" && Array.isArray(sec.s)) {
                  devSections.push(sec);
                  if (sec.s.some(([, txt]) => String(txt).includes("claude"))) hasAgentRow = true;
                } else if (Array.isArray(sec) && sec.length >= 2) {
                  devSections.push({ k: "spans", s: [["t-info", String(sec[0]).padEnd(10) + "  "], ["", String(sec[1])]] });
                } else if (sec && typeof sec === "object") {
                  const lbl = sec.label || sec.title || "开发工具";
                  const txt = Array.isArray(sec.commands) ? sec.commands.join("  ") : String(sec.text || sec.items || "");
                  if (txt) devSections.push({ k: "spans", s: [["t-info", lbl.padEnd(10) + "  "], ["", txt]] });
                }
              }
            }
          } catch { /* ignore */ }
        }
        const rows = [
          { k: "spans", s: [["t-info t-bold", "MacDeck Terminal Pro — macOS Tahoe Apple Silicon Zsh 命令速查"]] },
          { k: "spans", s: [["t-dim", "─────────────────────────────────────────────────────────────────"]] },
          { k: "spans", s: [["t-dir", "目录与文件  "], ["", "pwd  ls [-alh]  cd [~|-|..]  tree  find  stat  file  du  df"]] },
          { k: "spans", s: [["t-dir", "增删与整理  "], ["", "mkdir [-p]  touch  cp [-r]  mv  rm [-rf]  rmdir  zip  unzip"]] },
          { k: "spans", s: [["t-dir", "文本与管道  "], ["", "cat [-n]  echo  printf  grep [-inr]  head  tail  wc  sort  uniq  seq"]] },
          { k: "spans", s: [["t-dir", "终端编辑器  "], ["", "vim  vi  nano  （内置完整模态/快捷键编辑，直接写入虚拟文件系统）"]] },
          { k: "spans", s: [["t-exec", "macOS 专属  "], ["", "open [-a App|-R|URL]  pbcopy  pbpaste  defaults  sw_vers  uptime  ps  killall"]] },
          ...devSections,
          ...(!hasAgentRow ? [{ k: "spans", s: [["t-arch", "AI 智能体   "], ["", "claude  codex  gemini  aider  （支持交互 TUI、-p/exec 管道与 MCP）"]] }] : []),
          ...(typeof terminalLiveHelp === "function" ? [{ k: "spans", s: [["t-info", "实时联网    "], ["", Object.keys(terminalLiveHelp()).join("  ")]] }] : []),
          { k: "spans", s: [["t-warn", "Shell 环境  "], ["", "alias  unalias  export  env  unset  history  which  man  cal  date  clear"]] },
          { k: "spans", s: [["t-dim", "语法与热键  "], ["", "支持管道 | 、重定向 > / >> / 2>&1 、串联 && / || / ; 、后台 & 、变量 $PWD"]] },
          { k: "spans", s: [["t-dim", "            "], ["", "Tab 补全弹窗 · → 采纳建议 · ↑↓ 历史 · ⌃R 搜索 · ⌘D/⇧⌘D 分屏 · ⌃C 取消"]] },
          { k: "spans", s: [["t-dim", "试试："], ["t-cmd", "cd ~/projects/macdeck-web && npm test"], ["t-dim", "  或  "], ["t-cmd", "claude"]] }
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
          "MacDeck:\t\t15.0 (Tahoe)"
        ];
        const rich = [
          { k: "spans", s: [["t-dim", "ProductName:     "], ["t-bold", "macOS"]] },
          { k: "spans", s: [["t-dim", "ProductVersion:  "], ["t-info", "26.0"]] },
          { k: "spans", s: [["t-dim", "BuildVersion:    "], ["", "26A340"]] },
          { k: "spans", s: [["t-dim", "MacDeck:         "], ["t-exec", "15.0 (Tahoe)"]] }
        ];
        return ok(lines.join("\n"), rich);
      }

      case "uptime": {
        const d = new Date();
        const pad = n => String(n).padStart(2, "0");
        const nowStr = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
        const devProcs = typeof devActiveProcesses === "function" ? devActiveProcesses().length : 0;
        const load1 = (1.18 + devProcs * 0.24).toFixed(2);
        const load5 = (1.12 + devProcs * 0.14).toFixed(2);
        const load15 = (1.05 + devProcs * 0.08).toFixed(2);
        return ok(`${nowStr}  up 3 days,  4:18, 2 users, load averages: ${load1} ${load5} ${load15}`);
      }

      case "sleep": {
        const sec = Number(args[0]);
        if (args.length && (!Number.isFinite(sec) || sec < 0)) {
          return fail(`sleep: 无效的时间间隔：${args[0]}`);
        }
        return ok("");
      }

      case "printf": {
        if (!args.length) return fail("printf: 用法：printf 格式 [参数...]");
        let fmt = String(args[0] || "")
          .replace(/\\n/g, "\n")
          .replace(/\\t/g, "\t")
          .replace(/\\r/g, "\r")
          .replace(/\\\\/g, "\\");
        let ai = 1;
        const out = fmt.replace(/%(-?\d*(?:\.\d+)?)?([sdf%])/g, (_, widthSpec, spec) => {
          if (spec === "%") return "%";
          const val = args[ai++] ?? "";
          if (spec === "d") return String(parseInt(val, 10) || 0);
          if (spec === "f") {
            const precM = (widthSpec || "").match(/\.(\d+)/);
            const prec = precM ? Number(precM[1]) : 6;
            return (Number(val) || 0).toFixed(prec);
          }
          return String(val);
        });
        return ok(out.replace(/\n$/, ""));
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
        const devCmds = new Set(typeof devAllCommands === "function" ? devAllCommands() : []);
        const brewTools = new Set(["brew", "node", "npm", "npx", "pnpm", "uv", "python3", "python", "pip", "pip3", "pytest", "vitest", "jq", "gh", "tmux", "docker", "ollama", "rg", "fd", "fzf", "claude", "codex", "gemini", "aider"]);
        const out = [];
        let missing = false;
        for (const cmd of targets) {
          if (Object.hasOwn(map, cmd)) {
            out.push(`${cmd}: aliased to ${map[cmd]}`);
          } else if (BUILTINS.has(cmd) || cmd === "source" || cmd === ".") {
            out.push(`${cmd}: shell built-in command`);
          } else if (brewTools.has(cmd) || (typeof agentMatchCommand === "function" && agentMatchCommand(cmd))) {
            out.push("/opt/homebrew/bin/" + cmd);
          } else if (EDITOR_COMMANDS.has(cmd) || devCmds.has(cmd)) {
            out.push("/usr/bin/" + cmd);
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
        if (!target) return fail("man: 请指定命令名，例如 man grep、man git 或 man claude。");
        const page = MAN_PAGES[target] ||
          (typeof agentManPage === "function" ? agentManPage(target) : null) ||
          (typeof devManPage === "function" ? devManPage(target) : null) ||
          (typeof terminalLiveHelp === "function" ? terminalLiveHelp()[target] : null);
        if (!page) return fail(`No manual entry for ${target}\n提示：输入 help 查看所有内置命令。`);
        const [syn, desc, body] = Array.isArray(page) ? page : [page.synopsis || target, page.desc || "", page.body || ""];
        const rich = [
          { k: "spans", s: [["t-info t-bold", `${target.toUpperCase()}(1)`], ["t-dim", "  —  MacDeck macOS 手册"]] },
          { k: "spans", s: [["t-warn", "用法  "], ["t-cmd", syn]] },
          { k: "spans", s: [["t-warn", "说明  "], ["", desc]] },
          ...String(body || "").split("\n").map(line => ({ k: "line", t: line, c: "" }))
        ];
        const plain = `${target.toUpperCase()}(1)\n用法：${syn}\n说明：${desc}\n${body || ""}`;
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
        const resolved = resolveUnified(targetRaw, t.cwd);
        if (resolved?.kind === "dev") {
          const st = typeof devStat === "function" ? devStat(resolved.path, t.cwd) : null;
          if (!st) return fail(`cd: 找不到文件或目录：${targetRaw}`);
          if (st.kind !== "dir" && st.kind !== "folder") return fail(`cd: 目标不是文件夹：${targetRaw}`);
          t.prevCwd = t.cwd;
          t.cwd = resolved.path;
          signal("cd", resolved.path);
          return ok("");
        }
        const id = resolved?.kind === "finder" ? resolved.id : null;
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

        const renderDevListRows = (entriesList) => {
          const rows = entriesList.slice();
          if (bySize) rows.sort((a, b) => (b.size || 0) - (a.size || 0));
          else if (byTime) rows.sort((a, b) => (b.mtime || 0) - (a.mtime || 0));
          else rows.sort((a, b) => String(a.name).localeCompare(String(b.name), "zh-CN"));
          if (rev) rows.reverse();
          if (longFmt) {
            for (const item of rows) {
              const isDir = item.kind === "dir" || item.kind === "folder";
              const perms = formatModeBits(item.mode, isDir, item.xattrs);
              const rawBytes = isDir ? 128 : (item.size ?? 0);
              const sz = human ? formatBytesHuman(rawBytes) : String(rawBytes);
              const dt = formatUnixDate(item.mtime);
              const meta = `${perms}  guest  staff  ${sz.padStart(7)}  ${dt}  `;
              plainAll.push(meta + item.name);
              richAll.push({ k: "spans", s: [["t-dim", meta], [devItemColorClass(item), item.name]] });
            }
          } else if (isPiped || onePerLine) {
            for (const item of rows) {
              plainAll.push(item.name);
              richAll.push({ k: "line", t: item.name, c: devItemColorClass(item) });
            }
          } else if (rows.length) {
            const spans = [];
            const names = [];
            rows.forEach((item, idx) => {
              names.push(item.name);
              if (idx > 0) spans.push(["", "    "]);
              spans.push([devItemColorClass(item), item.name]);
            });
            plainAll.push(names.join("    "));
            richAll.push({ k: "spans", s: spans });
          }
        };

        // POSIX ls: partition file targets vs directory targets (never print file headers like "src/app.js:")
        const fileItems = [];
        const dirTargets = [];

        for (const raw of targets) {
          const resolved = resolveUnified(raw, t.cwd);
          if (resolved?.kind === "dev") {
            const st = typeof devStat === "function" ? devStat(resolved.path, t.cwd) : null;
            if (!st) { errs.push(`ls: ${raw}: No such file or directory（找不到文件或目录）`); continue; }
            if (st.kind !== "dir" && st.kind !== "folder") {
              fileItems.push({
                isDev: true,
                devEntry: { ...st, name: raw },
                name: raw,
                size: st.size ?? 0,
                mtime: st.mtime || 0
              });
            } else {
              dirTargets.push({ kind: "dev", raw, path: resolved.path });
            }
            continue;
          }
          const id = resolved?.kind === "finder" ? resolved.id : null;
          const tcc = checkFullDisk(raw, id);
          if (tcc) { errs.push(`ls: ${tcc}`); continue; }
          const f = virtualEntry(id);
          if (!f) { errs.push(`ls: ${raw}: No such file or directory（找不到文件或目录）`); continue; }
          if (f.kind !== "folder") {
            const dispName = targets.length > 1 || raw.includes("/") ? raw : (directoryNames[id] || f.name);
            fileItems.push({
              isDev: false,
              k: id,
              item: f,
              name: dispName,
              size: fileBytes(f) ?? 0,
              mtime: f.date || 0
            });
          } else {
            dirTargets.push({ kind: "finder", raw, id });
          }
        }

        const renderMixedRows = rowsList => {
          const rows = rowsList.slice();
          if (bySize) rows.sort((a, b) => b.size - a.size);
          else if (byTime) rows.sort((a, b) => b.mtime - a.mtime);
          else rows.sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
          if (rev) rows.reverse();
          if (longFmt) {
            for (const r of rows) {
              const perms = r.isDev
                ? formatModeBits(r.devEntry.mode, r.devEntry.kind === "dir" || r.devEntry.kind === "folder", r.devEntry.xattrs)
                : (r.item.kind === "folder" ? "drwxr-xr-x" : r.item.kind === "app" ? "drwxr-xr-x" : r.item.locked ? "-r--r--r--" : "-rw-r--r--");
              const sz = human ? formatBytesHuman(r.size) : String(r.size);
              const dt = formatUnixDate(r.mtime);
              const meta = `${perms}  guest  staff  ${sz.padStart(7)}  ${dt}  `;
              const cls = r.isDev ? devItemColorClass(r.devEntry) : itemColorClass(r.item);
              plainAll.push(meta + r.name);
              richAll.push({ k: "spans", s: [["t-dim", meta], [cls, r.name]] });
            }
          } else if (isPiped || onePerLine) {
            for (const r of rows) {
              const cls = r.isDev ? devItemColorClass(r.devEntry) : itemColorClass(r.item);
              plainAll.push(r.name);
              richAll.push({ k: "line", t: r.name, c: cls });
            }
          } else if (rows.length) {
            const spans = [];
            const names = [];
            rows.forEach((r, idx) => {
              const cls = r.isDev ? devItemColorClass(r.devEntry) : itemColorClass(r.item);
              names.push(r.name);
              if (idx > 0) spans.push(["", "    "]);
              spans.push([cls, r.name]);
            });
            plainAll.push(names.join("    "));
            richAll.push({ k: "spans", s: spans });
          }
        };

        if (fileItems.length) {
          renderMixedRows(fileItems);
        }

        const showDirHeader = targets.length > 1;
        for (let di = 0; di < dirTargets.length; di++) {
          const dt = dirTargets[di];
          if (showDirHeader) {
            if (fileItems.length || di > 0) { plainAll.push(""); richAll.push(""); }
            plainAll.push(`${dt.raw}:`);
            richAll.push({ k: "spans", s: [["t-info", `${dt.raw}:`]] });
          }
          if (dt.kind === "dev") {
            signal("ls", dt.path);
            const list = typeof devListDir === "function" ? (devListDir(dt.path, showAll || !!data.prefs.showHidden, t.cwd) || []) : [];
            renderDevListRows(list);
          } else {
            const id = dt.id;
            signal("ls", id);
            const includeHid = showAll || !!data.prefs.showHidden;
            let rows = dirEntries(id, includeHid).map(([k, item]) => ({
              isDev: false,
              k,
              item,
              name: directoryNames[k] || item.name,
              size: item.kind === "folder" ? dirEntries(k, false).length * 64 : (fileBytes(item) ?? 0),
              mtime: item.date || 0
            }));
            if (id === "home") {
              const existingNames = new Set(rows.map(r => r.name.toLowerCase()));
              for (const d of listHomeDevOverlay(includeHid)) {
                if (!existingNames.has(d.name.toLowerCase())) {
                  rows.push({
                    isDev: true,
                    devEntry: d,
                    name: d.name,
                    size: d.kind === "dir" ? 128 : (d.size ?? 0),
                    mtime: d.mtime || 0
                  });
                }
              }
            }
            renderMixedRows(rows);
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
          const up = resolveUnifiedParentAndName(clean, t.cwd);
          if (up.kind === "dev" && typeof devMkdir === "function") {
            const r = devMkdir(up.path, recursive, t.cwd);
            if (r && r.error) return fail(`mkdir: ${r.error}`);
            signal("shellCreate", "folder", r?.path || up.path);
            continue;
          }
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
          const existingU = resolveUnified(raw, t.cwd);
          if (existingU?.kind === "dev") {
            const st = typeof devStat === "function" ? devStat(existingU.path, t.cwd) : null;
            if (st && st.kind !== "dir" && typeof devReadFile === "function" && typeof devWriteFile === "function") {
              devWriteFile(existingU.path, t.cwd, devReadFile(existingU.path, t.cwd) || "", false);
            }
            continue;
          }
          const up = !existingU ? resolveUnifiedParentAndName(raw, t.cwd) : null;
          if (up?.kind === "dev" && typeof devWriteFile === "function") {
            const r = devWriteFile(up.path, t.cwd, "", false);
            if (r && r.error) return fail(`touch: ${r.error}`);
            signal("shellCreate", "text", r?.path || up.path);
            continue;
          }
          const existingId = existingU?.kind === "finder" ? existingU.id : resolvePath(raw, t.cwd);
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

        const destU = resolveUnified(destRaw, t.cwd);
        const destParentU = !destU ? resolveUnifiedParentAndName(destRaw, t.cwd) : null;
        const involvesDev = isDevCwd(t.cwd) ||
          destU?.kind === "dev" ||
          destParentU?.kind === "dev" ||
          srcRaws.some(sr => resolveUnified(sr, t.cwd)?.kind === "dev");

        if (involvesDev && typeof devWriteFile === "function") {
          const destSt = destU?.kind === "dev" ? (typeof devStat === "function" ? devStat(destU.path, t.cwd) : null) : null;
          const destIsDir = destU?.kind === "dev"
            ? !!(destSt && (destSt.kind === "dir" || destSt.kind === "folder"))
            : !!(destU?.kind === "finder" && virtualEntry(destU.id)?.kind === "folder");

          if (srcRaws.length > 1 && !destIsDir) {
            return fail(`${command}: 多个源文件时，目标必须是已存在的文件夹。`);
          }

          const copyDevTree = (srcPath, dstPath) => {
            const st = devStat(srcPath, t.cwd);
            if (!st) return `${command}: 找不到文件或目录：${srcPath}`;
            if (st.kind === "dir" || st.kind === "folder") {
              if (command === "cp" && !recursive) return "cp: 复制整个目录请加 -r 或 -R。";
              const mk = devMkdir(dstPath, true, t.cwd);
              if (mk?.error) return `${command}: ${mk.error}`;
              const kids = devListDir(srcPath, true, t.cwd) || [];
              for (const k of kids) {
                const err = copyDevTree(k.path, dstPath.replace(/\/+$/, "") + "/" + k.name);
                if (err) return err;
              }
              return null;
            }
            const txt = devReadFile(srcPath, t.cwd) ?? "";
            const wr = devWriteFile(dstPath, t.cwd, txt, false);
            return wr?.error ? `${command}: ${wr.error}` : null;
          };

          for (const srcRaw of srcRaws) {
            const srcU = resolveUnified(srcRaw, t.cwd);
            if (!srcU) return fail(`${command}: 找不到文件或目录：${srcRaw}`);
            const srcName = srcU.kind === "dev"
              ? (srcU.path.split("/").filter(Boolean).pop() || "file")
              : (data.files[srcU.id]?.name || virtualEntry(srcU.id)?.name || "file");

            // Destination is Dev VFS
            if (destU?.kind === "dev" || destParentU?.kind === "dev") {
              const targetPath = destIsDir
                ? destU.path.replace(/\/+$/, "") + "/" + srcName
                : (destU?.kind === "dev" ? destU.path : destParentU.path);
              if (srcU.kind === "dev") {
                const err = copyDevTree(srcU.path, targetPath);
                if (err) return fail(err);
                if (command === "mv" && srcU.path !== targetPath && typeof devRemove === "function") {
                  devRemove(srcU.path, true, t.cwd);
                }
              } else {
                const sf = data.files[srcU.id];
                if (!sf) return fail(`${command}: 找不到文件：${srcRaw}`);
                if (sf.kind !== "text") return fail(`${command}: 仅支持将纯文本文件复制到开发工作区。`);
                const wr = devWriteFile(targetPath, t.cwd, sf.text || "", false);
                if (wr?.error) return fail(`${command}: ${wr.error}`);
                if (command === "mv") {
                  checkpoint();
                  sf.origin = sf.parent;
                  sf.parent = "trash";
                  sf.name = uniqueName(sf.name, "trash", srcU.id);
                  syncFiles();
                }
              }
              continue;
            }

            // Source is Dev VFS, Destination is Finder
            if (srcU.kind === "dev") {
              const st = devStat(srcU.path, t.cwd);
              if (!st) return fail(`${command}: 找不到文件或目录：${srcRaw}`);
              if (st.kind === "dir" || st.kind === "folder") return fail(`${command}: 暂不支持将开发目录直接拷贝到访达。`);
              const txt = devReadFile(srcU.path, t.cwd) ?? "";
              let parentId, outName;
              if (destIsDir && destU?.kind === "finder") {
                parentId = destU.id;
                outName = srcName;
              } else {
                const p = resolveParentAndName(destRaw, "home");
                parentId = p.parentId;
                outName = p.name;
              }
              if (!parentId || !targetFolder(parentId)) return fail(`${command}: 请指定一个已存在的普通目标文件夹。`);
              const created = addFile(parentId, uniqueName(outName, parentId), "text", { text: txt });
              signal("shellCreate", "text", created);
              if (command === "mv" && typeof devRemove === "function") devRemove(srcU.path, false, t.cwd);
              continue;
            }
          }
          return ok("");
        }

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
          const u = resolveUnified(raw, t.cwd);
          if (u?.kind === "dev") {
            const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
            if (!st) { if (!force) errs.push(`rm: ${raw}: 找不到文件或目录`); continue; }
            if ((st.kind === "dir" || st.kind === "folder") && !recursive) {
              errs.push(`rm: ${raw}: 是一个目录（删除目录请加 -r）`);
              continue;
            }
            if (typeof devRemove === "function") {
              const r = devRemove(u.path, recursive, t.cwd);
              if (r && r.error && !force) errs.push(`rm: ${r.error}`);
            }
            continue;
          }
          const id = u?.kind === "finder" ? u.id : resolvePath(raw, t.cwd);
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
          const u = resolveUnified(raw, t.cwd);
          if (u?.kind === "dev") {
            const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
            if (!st) { errs.push(`rmdir: ${raw}: 找不到目录`); continue; }
            if (st.kind !== "dir" && st.kind !== "folder") { errs.push(`rmdir: ${raw}: 不是目录`); continue; }
            const kids = typeof devListDir === "function" ? (devListDir(u.path, true, t.cwd) || []) : [];
            if (kids.length > 0) { errs.push(`rmdir: ${raw}: 目录非空`); continue; }
            if (typeof devRemove === "function") {
              const r = devRemove(u.path, false, t.cwd);
              if (r && r.error) errs.push(`rmdir: ${r.error}`);
            }
            continue;
          }
          const id = u?.kind === "finder" ? u.id : resolvePath(raw, t.cwd);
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
        const openUrlInSafari = urlStr => {
          const sw = recent("safari") || launch("safari");
          if (sw) {
            focusWin(sw);
            if (typeof browse === "function") browse(sw, urlStr);
          }
          signal("shellOpen", urlStr);
          return ok(`已在 Safari 浏览器中打开 ${urlStr}`);
        };
        if (appName) {
          const appKey = resolveAppKey(appName);
          if (!appKey || !appInfo[appKey]) return fail(`open: 找不到应用程序「${appName}」`);
          if (!isInstalled(appKey)) return fail(`open: 应用「${nameOf(appKey)}」尚未安装`);
          if (targets.length) {
            if (appKey === "safari" && /^https?:\/\//i.test(targets[0])) {
              return openUrlInSafari(targets[0]);
            }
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
        if (/^https?:\/\//i.test(raw)) {
          return openUrlInSafari(raw);
        }
        const u = resolveUnified(raw, t.cwd);
        if (u?.kind === "dev") {
          const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
          if (!st) return fail(`open: 找不到文件或目录：${raw}`);
          if (w && w.state) {
            w.state.inspector = true;
            signal("devTerm", "inspector");
          }
          signal("shellOpen", u.path);
          return ok(`已在开发者面板中打开 ${displayPathOf(u.path)}`);
        }
        const id = u?.kind === "finder" ? u.id : resolvePath(raw, t.cwd);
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
        const u = resolveUnified(dirRaw, t.cwd);
        const re = namePat ? globToRegex(namePat, nameCI) : null;
        const prefix = dirRaw.replace(/\/+$/, "");
        const results = [];

        const walkDev = (devPath, dispPath, depth) => {
          const st = typeof devStat === "function" ? devStat(devPath, t.cwd) : null;
          if (!st) return;
          const isDir = st.kind === "dir" || st.kind === "folder";
          const base = st.name || devPath.split("/").filter(Boolean).pop() || "/";
          const typeOk = !typeFilter || (typeFilter === "d" && isDir) || (typeFilter === "f" && !isDir);
          const nameOk = !re || re.test(base);
          if (typeOk && nameOk) results.push(dispPath);
          if (!isDir || depth >= maxDepth) return;
          const kids = typeof devListDir === "function" ? (devListDir(devPath, false, t.cwd) || []) : [];
          for (const k of kids) {
            walkDev(k.path, (dispPath === "/" ? "" : dispPath) + "/" + k.name, depth + 1);
          }
        };

        if (u?.kind === "dev") {
          const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
          if (!st) return fail(`find: 找不到文件或目录：${dirRaw}`);
          signal("shellFind", u.path);
          walkDev(u.path, prefix || ".", 0);
          return ok(results.join("\n"));
        }

        const dirId = u?.kind === "finder" ? u.id : resolvePath(dirRaw, t.cwd);
        const tcc = checkFullDisk(dirRaw, dirId);
        if (tcc) return fail(`find: ${tcc}`);
        const rootEntry = virtualEntry(dirId);
        if (!rootEntry) return fail(`find: 找不到文件或目录：${dirRaw}`);
        signal("shellFind", dirId);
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
          if (id === "home") {
            for (const d of listHomeDevOverlay(false)) {
              walkDev(d.path, (displayPath === "/" ? "" : displayPath) + "/" + d.name, depth + 1);
            }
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
        const collectDevDir = (devPath, rel) => {
          const kids = typeof devListDir === "function" ? (devListDir(devPath, false, t.cwd) || []) : [];
          for (const k of kids) {
            const p = rel ? rel + "/" + k.name : k.name;
            if (k.kind === "dir" || k.kind === "folder") collectDevDir(k.path, p);
            else {
              const txt = typeof devReadFile === "function" ? devReadFile(k.path, t.cwd) : null;
              if (txt != null) targets.push({ label: p, text: String(txt) });
            }
          }
        };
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
          else if (recursive) {
            if (isDevCwd(t.cwd)) collectDevDir(t.cwd, ".");
            else collectDir(t.cwd, ".");
          } else return fail("grep: 请指定文件或通过管道传入输入。");
        } else {
          for (const raw of fileArgs) {
            const u = resolveUnified(raw, t.cwd);
            if (u?.kind === "dev") {
              const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
              if (!st) { errs.push(`grep: ${raw}: 找不到文件或目录`); continue; }
              if (st.kind === "dir" || st.kind === "folder") {
                if (recursive) collectDevDir(u.path, raw.replace(/\/+$/, ""));
                else errs.push(`grep: ${raw}: 是一个目录（递归搜索请加 -r）`);
              } else {
                const txt = typeof devReadFile === "function" ? devReadFile(u.path, t.cwd) : null;
                if (txt != null) targets.push({ label: raw, text: String(txt) });
              }
              continue;
            }
            const id = u?.kind === "finder" ? u.id : resolvePath(raw, t.cwd);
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
        const u = resolveUnified(dirRaw, t.cwd);
        let dirCount = 0, fileCount = 0;
        const plain = [dirRaw];
        const rich = [{ k: "line", t: dirRaw, c: "t-dir" }];

        const walkDev = (devPath, prefix, depth) => {
          if (depth > maxDepth) return;
          const rows = (typeof devListDir === "function" ? (devListDir(devPath, showAll, t.cwd) || []) : [])
            .slice().sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
          rows.forEach((item, idx) => {
            const last = idx === rows.length - 1;
            const branch = last ? "└── " : "├── ";
            plain.push(prefix + branch + item.name);
            rich.push({ k: "spans", s: [["t-dim", prefix + branch], [devItemColorClass(item), item.name]] });
            if (item.kind === "dir" || item.kind === "folder") {
              dirCount++;
              walkDev(item.path, prefix + (last ? "    " : "│   "), depth + 1);
            } else fileCount++;
          });
        };

        if (u?.kind === "dev") {
          const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
          if (!st) return fail(`tree: 找不到文件或目录：${dirRaw}`);
          if (st.kind !== "dir" && st.kind !== "folder") return ok(st.name);
          walkDev(u.path, "", 1);
          plain.push(`\n${dirCount} directories, ${fileCount} files`);
          rich.push({ k: "line", t: "", c: "" });
          rich.push({ k: "line", t: `${dirCount} directories, ${fileCount} files`, c: "t-dim" });
          return ok(plain.join("\n"), rich);
        }

        const dirId = u?.kind === "finder" ? u.id : resolvePath(dirRaw, t.cwd);
        const tcc = checkFullDisk(dirRaw, dirId);
        if (tcc) return fail(`tree: ${tcc}`);
        const root = virtualEntry(dirId);
        if (!root) return fail(`tree: 找不到文件或目录：${dirRaw}`);
        if (root.kind !== "folder") return ok(root.name);

        const visited = new Set([dirId]);

        const walk = (id, prefix, depth) => {
          if (depth > maxDepth) return;
          const rows = dirEntries(id, showAll).sort(([ka, a], [kb, b]) =>
            (directoryNames[ka] || a.name).localeCompare(directoryNames[kb] || b.name, "zh-CN")
          );
          const devExtras = id === "home" ? listHomeDevOverlay(showAll) : [];
          const totalLen = rows.length + devExtras.length;
          rows.forEach(([cid, cf], idx) => {
            const last = idx === totalLen - 1;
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
          devExtras.forEach((d, di) => {
            const last = (rows.length + di) === totalLen - 1;
            const branch = last ? "└── " : "├── ";
            plain.push(prefix + branch + d.name);
            rich.push({ k: "spans", s: [["t-dim", prefix + branch], [devItemColorClass(d), d.name]] });
            if (d.kind === "dir" || d.kind === "folder") {
              dirCount++;
              walkDev(d.path, prefix + (last ? "    " : "│   "), depth + 1);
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
          const u = resolveUnified(raw, t.cwd);
          if (u?.kind === "dev") {
            const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
            if (!st) { errs.push(`stat: ${raw}: 找不到文件或目录`); continue; }
            const isDir = st.kind === "dir" || st.kind === "folder";
            const bytes = st.size ?? 0;
            const xattrList = st.xattrs && typeof st.xattrs === "object"
              ? (Array.isArray(st.xattrs) ? st.xattrs : Object.keys(st.xattrs))
              : [];
            const rows = [
              ["路径", st.path || u.path],
              ["类型", isDir ? "目录 (directory)" : "常规文件 (regular file)"],
              ["权限", `${formatModeBits(st.mode, isDir, st.xattrs)}`],
              ["大小", `${bytes} 字节 (${formatBytesHuman(bytes)})`],
              ...(xattrList.length ? [["扩展属性", xattrList.join(", ")]] : []),
              ["修改", new Date(st.mtime || Date.now()).toLocaleString("zh-CN")]
            ];
            for (const [k, v] of rows) {
              plain.push(`${k}: ${v}`);
              rich.push({ k: "spans", s: [["t-dim", `${k}: `], ["", v]] });
            }
            if (targets.length > 1) { plain.push(""); rich.push(""); }
            continue;
          }
          const id = u?.kind === "finder" ? u.id : resolvePath(raw, t.cwd);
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
          const u = resolveUnified(raw, t.cwd);
          if (u?.kind === "dev") {
            const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
            if (!st) { errs.push(`${raw}: cannot open (找不到文件或目录)`); continue; }
            if (st.kind === "dir" || st.kind === "folder") { out.push(`${raw}: directory`); continue; }
            const name = (st.name || raw).toLowerCase();
            let desc = "UTF-8 Unicode text";
            if (/\.(?:js|mjs|cjs|ts|tsx|jsx)$/.test(name)) desc = "JavaScript/TypeScript source, UTF-8 text";
            else if (/\.py$/.test(name)) desc = "Python script, UTF-8 text";
            else if (/\.json$/.test(name)) desc = "JSON text data";
            else if (/\.html?$/.test(name)) desc = "HTML document, UTF-8 text";
            else if (/\.css$/.test(name)) desc = "CSS stylesheet, UTF-8 text";
            else if (/\.md$/.test(name)) desc = "Markdown document, UTF-8 text";
            else if (/\.pub$/.test(name)) desc = "OpenSSH ED25519 public key";
            else if (/id_ed25519$|id_rsa$/.test(name)) desc = "OpenSSH private key";
            else if (/\.(?:sh|zsh|zshrc|zprofile)$/.test(name)) desc = "Zsh shell script, UTF-8 text";
            else if (/\.(?:toml|ya?ml|ini|cfg|conf)$/.test(name)) desc = "Configuration text, UTF-8";
            out.push(`${raw}: ${desc} (${st.size ?? 0} bytes)`);
            continue;
          }
          const id = u?.kind === "finder" ? u.id : resolvePath(raw, t.cwd);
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
        const calcDevBytes = devPath => {
          const st = typeof devStat === "function" ? devStat(devPath, t.cwd) : null;
          if (!st) return 0;
          if (st.kind !== "dir" && st.kind !== "folder") return st.size || 0;
          const kids = typeof devListDir === "function" ? (devListDir(devPath, true, t.cwd) || []) : [];
          return kids.reduce((sum, k) => sum + calcDevBytes(k.path), 0);
        };
        for (const raw of targets) {
          const fmt = b => human ? formatBytesHuman(b).padStart(7) : String(Math.ceil(b / 512)).padStart(7);
          const u = resolveUnified(raw, t.cwd);
          if (u?.kind === "dev") {
            const st = typeof devStat === "function" ? devStat(u.path, t.cwd) : null;
            if (!st) { errs.push(`du: ${raw}: 找不到文件或目录`); continue; }
            const walkDevDu = (curPath, label, depth) => {
              const bytes = calcDevBytes(curPath);
              const curSt = devStat(curPath, t.cwd);
              if (!summary && depth < maxDepth && curSt && (curSt.kind === "dir" || curSt.kind === "folder")) {
                for (const k of (devListDir(curPath, false, t.cwd) || [])) {
                  if (k.kind === "dir" || k.kind === "folder") {
                    walkDevDu(k.path, (label === "." ? "." : label.replace(/\/+$/, "")) + "/" + k.name, depth + 1);
                  }
                }
              }
              out.push(`${fmt(bytes)}\t${label}`);
            };
            walkDevDu(u.path, raw, 0);
            continue;
          }
          const id = u?.kind === "finder" ? u.id : resolvePath(raw, t.cwd);
          const tcc = checkFullDisk(raw, id);
          if (tcc) { errs.push(`du: ${tcc}`); continue; }
          const f = virtualEntry(id);
          if (!f) { errs.push(`du: ${raw}: 找不到文件或目录`); continue; }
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
        if (typeof devActiveProcesses === "function") {
          for (const p of devActiveProcesses()) {
            const portBadge = p.port ? ` [:${p.port}]` : "";
            addRow(p.pid || 1200, "ttys000", "S+", `${p.cmdline || p.name}${portBadge}`, "t-info");
          }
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

      default: {
        const hint = suggestClosestCommand(command);
        const hintLine = hint ? `\n提示：您是不是想输入 ${hint}？（或输入 help 查看全部命令）` : "\n提示：输入 help 查看所有支持命令，或输入 man <命令> 查看说明。";
        return fail(`zsh: command not found: ${command}${hintLine}`, 127);
      }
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

  // --- Smart Command Suggestion ("did you mean") ---
  function levenshtein(a, b) {
    if (a === b) return 0;
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    const prev = Array.from({ length: n + 1 }, (_, i) => i);
    const cur = new Array(n + 1);
    for (let i = 1; i <= m; i++) {
      cur[0] = i;
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= n; j++) prev[j] = cur[j];
    }
    return prev[n];
  }

  function allKnownCommandNames() {
    const devCmds = typeof devAllCommands === "function" ? devAllCommands() : [];
    const liveCmds = typeof terminalLiveHelp === "function" ? Object.keys(terminalLiveHelp()) : [];
    return [...new Set([...ALL_COMMANDS, ...AGENT_COMMANDS, ...devCmds, ...liveCmds, ...Object.keys(aliasesMap())])].sort();
  }

  function suggestClosestCommand(cmd) {
    const low = String(cmd || "").toLowerCase();
    if (!low || low.length > 24) return "";
    const maxDist = low.length <= 3 ? 1 : 2;
    let best = "";
    let bestD = maxDist + 1;
    for (const cand of allKnownCommandNames()) {
      const cl = cand.toLowerCase();
      if (Math.abs(cl.length - low.length) > maxDist) continue;
      const d = levenshtein(low, cl);
      if (d < bestD) { bestD = d; best = cand; }
    }
    return best;
  }

  // --- Built-in vim & nano TUI Editors ---
  function openEditorTui(pane, w, kind, args) {
    const fileArg = args.find(a => !a.startsWith("-")) || "";
    let content = "";
    let isNew = true;
    let displayPath = fileArg || "[No Name]";
    let saveTarget = fileArg || "untitled.txt";

    if (fileArg) {
      const u = resolveUnified(fileArg, pane.cwd);
      if (u?.kind === "dev") {
        const st = typeof devStat === "function" ? devStat(u.path, pane.cwd) : null;
        if (st && (st.kind === "dir" || st.kind === "folder")) {
          return fail(`${kind}: ${fileArg}: 是一个目录`);
        }
        if (st && typeof devReadFile === "function") {
          content = devReadFile(u.path, pane.cwd) ?? "";
          isNew = false;
        }
        displayPath = displayPathOf(u.path);
        saveTarget = u.path;
      } else if (u?.kind === "finder") {
        const tcc = checkFullDisk(fileArg, u.id);
        if (tcc) return fail(`${kind}: ${tcc}`);
        const f = virtualEntry(u.id);
        if (f?.kind === "folder") return fail(`${kind}: ${fileArg}: 是一个目录`);
        if (f && f.kind !== "text") return fail(`${kind}: ${fileArg}: 暂不支持编辑二进制文件`);
        if (f) {
          content = f.text || "";
          isNew = false;
          displayPath = displayPathOf(u.id);
        }
      } else {
        const up = resolveUnifiedParentAndName(fileArg, pane.cwd);
        if (up.kind === "dev") {
          displayPath = displayPathOf(up.path);
          saveTarget = up.path;
        }
      }
    }

    const lineCount = content === "" ? 0 : content.split("\n").length;
    const bytes = new Blob([content]).size;
    const statusMsg = kind === "nano"
      ? (isNew ? "[ New File ]" : `[ Read ${lineCount} lines ]`)
      : (isNew ? `"${displayPath}" [New]` : `"${displayPath}" ${lineCount}L, ${bytes}B`);

    pane.tui = {
      kind,
      fileArg: saveTarget,
      displayPath,
      content,
      savedContent: content,
      undoStack: [],
      mode: kind === "vim" ? "NORMAL" : "INSERT",
      cmdBuf: "",
      pendingKey: "",
      statusMsg,
      dirty: false
    };
    signal("devEditor", kind === "nano" ? "nano-open" : "vim-open");
    return ok("");
  }

  function syncEditorContentFromDom(w, pane) {
    if (!w?.el || !pane?.tui) return;
    const area = $(".term-pane.active .dev-editor-area", w.el) || $(".dev-editor-area", w.el);
    if (area) {
      if (area.value !== pane.tui.content) {
        pane.tui.content = area.value;
        pane.tui.dirty = pane.tui.content !== pane.tui.savedContent;
      }
    }
    const cmdInp = $(".term-pane.active .dev-vim-cmd", w.el) || $(".dev-vim-cmd", w.el);
    if (cmdInp && pane.tui.mode === "COMMAND") {
      pane.tui.cmdBuf = cmdInp.value;
    }
  }

  function saveEditorTui(w, pane, andQuit = false) {
    const tui = pane?.tui;
    if (!tui || (tui.kind !== "vim" && tui.kind !== "nano")) return false;
    syncEditorContentFromDom(w, pane);
    const wr = writeUnifiedFile(tui.fileArg, pane.cwd, tui.content, false);
    if (wr && wr.error) {
      tui.statusMsg = (tui.kind === "vim" ? "E212: " : "保存失败: ") + wr.error;
      draw(w);
      return false;
    }
    tui.savedContent = tui.content;
    tui.dirty = false;
    const lineCount = tui.content === "" ? 0 : tui.content.split("\n").length;
    const bytes = new Blob([tui.content]).size;
    tui.statusMsg = tui.kind === "nano"
      ? `[ Wrote ${lineCount} lines ]`
      : `"${tui.displayPath}" ${lineCount}L, ${bytes}B written`;
    signal("devEditor", tui.kind === "nano" ? "nano-save" : "vim-save");
    if (andQuit) {
      pane.tui = null;
      pushLines(pane, [{ k: "line", t: `✓ 已保存 ${tui.displayPath}（${lineCount} 行，${bytes} 字节）`, c: "t-exec" }]);
    }
    draw(w);
    return true;
  }

  function quitEditorTui(w, pane, force = false) {
    const tui = pane?.tui;
    if (!tui || (tui.kind !== "vim" && tui.kind !== "nano")) return false;
    syncEditorContentFromDom(w, pane);
    if (tui.dirty && !force && tui.kind === "vim") {
      tui.mode = "NORMAL";
      tui.cmdBuf = "";
      tui.statusMsg = "E37: 有未保存更改（输入 :q! 放弃修改，或输入 :wq 保存退出）";
      draw(w);
      return false;
    }
    pane.tui = null;
    draw(w);
    return true;
  }

  function execVimCommand(w, pane, rawCmd) {
    const tui = pane?.tui;
    if (!tui || tui.kind !== "vim") return;
    const cmd = String(rawCmd || "").trim();
    tui.mode = "NORMAL";
    tui.cmdBuf = "";
    if (!cmd) { draw(w); return; }
    if (cmd === "w" || cmd === "w!") {
      saveEditorTui(w, pane, false);
      return;
    }
    if (cmd === "wq" || cmd === "wq!" || cmd === "x" || cmd === "x!") {
      saveEditorTui(w, pane, true);
      return;
    }
    if (cmd === "q") {
      quitEditorTui(w, pane, false);
      return;
    }
    if (cmd === "q!" || cmd === "qa!") {
      quitEditorTui(w, pane, true);
      return;
    }
    if (/^\d+$/.test(cmd)) {
      const targetLine = Math.max(1, Number(cmd));
      tui.statusMsg = `跳转到第 ${targetLine} 行`;
      draw(w);
      return;
    }
    tui.statusMsg = `E492: 未知编辑器命令：${cmd}（支持 :w / :q / :wq / :q! / :x）`;
    draw(w);
  }

  function buildGutterHtml(content, kind = "vim") {
    const count = Math.max(1, String(content || "").split("\n").length);
    const out = [];
    for (let i = 1; i <= count; i++) out.push(String(i));
    if (kind === "vim") {
      const padTildes = Math.max(4, 18 - count);
      for (let i = 0; i < padTildes; i++) out.push(`<span class="dev-vim-tilde">~</span>`);
    }
    return out.join("\n");
  }

  function calcCursorLineCol(text, pos) {
    const safePos = clamp(Number(pos) || 0, 0, String(text || "").length);
    const before = String(text || "").slice(0, safePos);
    const lines = before.split("\n");
    return { ln: lines.length, col: lines[lines.length - 1].length + 1 };
  }

  function updateEditorPosInPlace(rootEl, area, tui) {
    if (!rootEl || !area || !tui) return;
    const posEl = $(".dev-editor-pos", rootEl);
    if (!posEl) return;
    const { ln, col } = calcCursorLineCol(area.value, area.selectionStart ?? 0);
    const lineCount = area.value === "" ? 1 : area.value.split("\n").length;
    tui.cursorLn = ln;
    tui.cursorCol = col;
    posEl.textContent = tui.kind === "nano"
      ? `Ln ${ln}, Col ${col} · ${lineCount} 行`
      : `Ln ${ln}, Col ${col} · ${lineCount}L · ${tui.dirty ? "[+]" : "已保存"}`;
  }

  function renderEditorTui(pane, paneIdx) {
    const tui = pane.tui;
    const lineCount = tui.content === "" ? 1 : tui.content.split("\n").length;
    const gutter = buildGutterHtml(tui.content, tui.kind);
    const ln = tui.cursorLn || 1;
    const col = tui.cursorCol || 1;

    if (tui.kind === "nano") {
      return `<div class="dev-editor-tui dev-editor-nano" data-pane-idx="${paneIdx}">
        <div class="dev-editor-head dev-nano-head">
          <span class="dev-nano-brand">GNU nano 7.2</span>
          <span class="dev-nano-file">${esc(tui.displayPath)}</span>
          <span class="dev-nano-state">${tui.dirty ? "Modified" : ""}</span>
        </div>
        <div class="dev-editor-body">
          <div class="dev-editor-gutter" aria-hidden="true">${gutter}</div>
          <textarea class="dev-editor-area" aria-label="Nano 编辑器内容" spellcheck="false" autocomplete="off">${esc(tui.content)}</textarea>
        </div>
        <div class="dev-editor-status"><span>${esc(tui.statusMsg)}</span><span class="dev-editor-pos t-dim">Ln ${ln}, Col ${col} · ${lineCount} 行</span></div>
        <div class="dev-nano-keys">
          <button type="button" class="dev-nano-key" data-do="nanoSave"><b>^O</b> 写入保存</button>
          <button type="button" class="dev-nano-key" data-do="nanoQuit"><b>^X</b> 离开退出</button>
          <button type="button" class="dev-nano-key" data-do="nanoCutLine"><b>^K</b> 剪切当前行</button>
          <button type="button" class="dev-nano-key" data-do="nanoUndo"><b>^U</b> 撤销修改</button>
        </div>
      </div>`;
    }

    const modeLow = tui.mode.toLowerCase();
    const footHtml = tui.mode === "COMMAND"
      ? `<div class="dev-editor-cmd">
          <span class="dev-editor-mode command">:</span>
          <input class="dev-vim-cmd" aria-label="Vim 命令输入" value="${esc(tui.cmdBuf)}" placeholder="wq / w / q / q!" spellcheck="false" autocomplete="off">
          <span class="t-dim">回车执行 · Esc 返回</span>
        </div>`
      : `<div class="dev-editor-status">
          <span class="dev-editor-mode ${modeLow}">-- ${tui.mode} --</span>
          <span class="dev-editor-msg">${esc(tui.statusMsg)}</span>
          <span class="dev-editor-pos t-dim">Ln ${ln}, Col ${col} · ${lineCount}L · ${tui.dirty ? "[+]" : "已保存"}</span>
        </div>`;

    return `<div class="dev-editor-tui dev-editor-vim" data-pane-idx="${paneIdx}">
      <div class="dev-editor-head">
        <span class="dev-editor-title"><span class="dev-editor-mode ${modeLow}">VIM</span> ${esc(tui.displayPath)}${tui.dirty ? " <em class=\"t-warn\">[+]</em>" : ""}</span>
        <span class="dev-editor-actions">
          ${tui.mode === "INSERT"
            ? `<button type="button" data-do="vimMode:NORMAL">普通模式 Esc</button>`
            : `<button type="button" data-do="vimMode:INSERT">插入模式 i</button>`}
          <button type="button" class="save" data-do="vimSave:quit">保存 :wq</button>
          <button type="button" data-do="vimQuit:force">退出 :q!</button>
        </span>
      </div>
      <div class="dev-editor-body">
        <div class="dev-editor-gutter" aria-hidden="true">${gutter}</div>
        <textarea class="dev-editor-area" aria-label="Vim 编辑器内容" ${tui.mode !== "INSERT" ? "readonly" : ""} spellcheck="false" autocomplete="off">${esc(tui.content)}</textarea>
      </div>
      ${footHtml}
    </div>`;
  }

  function deleteCurrentLineInTextarea(area, tui) {
    const val = area.value;
    const pos = area.selectionStart ?? 0;
    const lineStart = val.lastIndexOf("\n", pos - 1) + 1;
    let lineEnd = val.indexOf("\n", pos);
    if (lineEnd < 0) lineEnd = val.length;
    else lineEnd += 1;
    tui.undoStack.push(val);
    if (tui.undoStack.length > 40) tui.undoStack.shift();
    const next = val.slice(0, lineStart) + val.slice(lineEnd);
    area.value = tui.content = next;
    tui.dirty = tui.content !== tui.savedContent;
    const nextPos = Math.min(lineStart, next.length);
    area.setSelectionRange(nextPos, nextPos);
  }

  function prepareEditorTui(w, pane, rootEl) {
    const tui = pane?.tui;
    if (!tui || !rootEl) return;
    const area = $(".dev-editor-area", rootEl);
    const gutter = $(".dev-editor-gutter", rootEl);
    const cmdInp = $(".dev-vim-cmd", rootEl);

    if (area) {
      area.onscroll = () => {
        if (gutter) gutter.scrollTop = area.scrollTop;
      };
      area.oninput = () => {
        if (tui.undoStack.length === 0 || tui.undoStack[tui.undoStack.length - 1] !== tui.content) {
          tui.undoStack.push(tui.content);
          if (tui.undoStack.length > 40) tui.undoStack.shift();
        }
        tui.content = area.value;
        tui.dirty = tui.content !== tui.savedContent;
        if (gutter) gutter.innerHTML = buildGutterHtml(tui.content, tui.kind);
        updateEditorPosInPlace(rootEl, area, tui);
      };
      area.onclick = () => updateEditorPosInPlace(rootEl, area, tui);
      area.onkeyup = () => updateEditorPosInPlace(rootEl, area, tui);
    }

    if (cmdInp) {
      cmdInp.oninput = () => { tui.cmdBuf = cmdInp.value; };
      if (front === w) {
        cmdInp.focus();
        cmdInp.setSelectionRange(cmdInp.value.length, cmdInp.value.length);
      }
    } else if (area && front === w) {
      area.focus();
      updateEditorPosInPlace(rootEl, area, tui);
    }
  }

  function handleEditorKey(event, low, cmd, w, pane) {
    const tui = pane?.tui;
    if (!tui || (tui.kind !== "vim" && tui.kind !== "nano")) return false;
    const rootEl = $(".term-pane.active .dev-editor-tui", w.el) || $(".dev-editor-tui", w.el);
    const area = rootEl ? $(".dev-editor-area", rootEl) : null;
    const gutter = rootEl ? $(".dev-editor-gutter", rootEl) : null;

    if (tui.kind === "nano") {
      if (cmd && (low === "o" || low === "s")) {
        event.preventDefault();
        saveEditorTui(w, pane, false);
        return true;
      }
      if (cmd && (low === "x" || low === "d")) {
        event.preventDefault();
        quitEditorTui(w, pane, true);
        return true;
      }
      if (cmd && low === "k" && area) {
        event.preventDefault();
        deleteCurrentLineInTextarea(area, tui);
        if (gutter) gutter.innerHTML = buildGutterHtml(tui.content, tui.kind);
        updateEditorPosInPlace(rootEl, area, tui);
        return true;
      }
      if (cmd && low === "u" && area && tui.undoStack.length) {
        event.preventDefault();
        area.value = tui.content = tui.undoStack.pop();
        tui.dirty = tui.content !== tui.savedContent;
        if (gutter) gutter.innerHTML = buildGutterHtml(tui.content, tui.kind);
        updateEditorPosInPlace(rootEl, area, tui);
        return true;
      }
      return false;
    }

    // Vim modes
    if (tui.mode === "COMMAND") {
      const cmdInp = rootEl ? $(".dev-vim-cmd", rootEl) : null;
      if (low === "escape" || (cmd && low === "c")) {
        event.preventDefault();
        tui.mode = "NORMAL";
        tui.cmdBuf = "";
        draw(w);
        return true;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        execVimCommand(w, pane, cmdInp ? cmdInp.value : tui.cmdBuf);
        return true;
      }
      return false;
    }

    if (tui.mode === "INSERT") {
      if (low === "escape" || (cmd && low === "[")) {
        event.preventDefault();
        syncEditorContentFromDom(w, pane);
        tui.mode = "NORMAL";
        tui.statusMsg = "";
        draw(w);
        return true;
      }
      if (cmd && low === "s") {
        event.preventDefault();
        saveEditorTui(w, pane, false);
        return true;
      }
      return false;
    }

    // Vim NORMAL mode
    if (cmd && low === "s") {
      event.preventDefault();
      saveEditorTui(w, pane, false);
      return true;
    }
    if (cmd && low === "d") {
      event.preventDefault();
      quitEditorTui(w, pane, false);
      return true;
    }
    if (cmd) return false;

    const k = event.key;
    if (k === "i" || k === "a") {
      event.preventDefault();
      tui.mode = "INSERT";
      tui.pendingKey = "";
      tui.statusMsg = "输入代码，按 Esc 返回普通模式";
      draw(w);
      return true;
    }
    if (k === "o" || k === "O") {
      event.preventDefault();
      if (area) {
        const val = area.value;
        const pos = area.selectionStart ?? val.length;
        const lineEnd = val.indexOf("\n", pos);
        const insAt = k === "o" ? (lineEnd < 0 ? val.length : lineEnd) : (val.lastIndexOf("\n", pos - 1) + 1);
        tui.undoStack.push(val);
        tui.content = val.slice(0, insAt) + "\n" + val.slice(insAt);
        tui.dirty = tui.content !== tui.savedContent;
      }
      tui.mode = "INSERT";
      tui.pendingKey = "";
      tui.statusMsg = "输入代码，按 Esc 返回普通模式";
      draw(w);
      return true;
    }
    if (k === ":") {
      event.preventDefault();
      tui.mode = "COMMAND";
      tui.cmdBuf = "";
      tui.pendingKey = "";
      draw(w);
      return true;
    }
    if (k === "d") {
      event.preventDefault();
      if (tui.pendingKey === "d" && area) {
        tui.pendingKey = "";
        deleteCurrentLineInTextarea(area, tui);
        if (gutter) gutter.innerHTML = buildGutterHtml(tui.content, tui.kind);
        tui.statusMsg = "已删除当前行（按 u 撤销）";
        const msgEl = rootEl ? $(".dev-editor-msg", rootEl) : null;
        if (msgEl) msgEl.textContent = tui.statusMsg;
        updateEditorPosInPlace(rootEl, area, tui);
      } else {
        tui.pendingKey = "d";
      }
      return true;
    }
    if (k === "u") {
      event.preventDefault();
      tui.pendingKey = "";
      if (area && tui.undoStack.length) {
        area.value = tui.content = tui.undoStack.pop();
        tui.dirty = tui.content !== tui.savedContent;
        if (gutter) gutter.innerHTML = buildGutterHtml(tui.content, tui.kind);
        tui.statusMsg = "已撤销一步修改";
        const msgEl = rootEl ? $(".dev-editor-msg", rootEl) : null;
        if (msgEl) msgEl.textContent = tui.statusMsg;
        updateEditorPosInPlace(rootEl, area, tui);
      }
      return true;
    }
    if (k === "G" && area) {
      event.preventDefault();
      tui.pendingKey = "";
      area.setSelectionRange(area.value.length, area.value.length);
      area.scrollTop = area.scrollHeight;
      updateEditorPosInPlace(rootEl, area, tui);
      return true;
    }
    if (k === "g") {
      event.preventDefault();
      if (tui.pendingKey === "g" && area) {
        tui.pendingKey = "";
        area.setSelectionRange(0, 0);
        area.scrollTop = 0;
        updateEditorPosInPlace(rootEl, area, tui);
      } else {
        tui.pendingKey = "g";
      }
      return true;
    }
    if (["h", "j", "k", "l", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k)) {
      tui.pendingKey = "";
      if (["j", "k", "h", "l"].includes(k) && area) {
        event.preventDefault();
        const pos = area.selectionStart ?? 0;
        const val = area.value;
        let next = pos;
        if (k === "h") next = Math.max(0, pos - 1);
        else if (k === "l") next = Math.min(val.length, pos + 1);
        else if (k === "j") {
          const nl = val.indexOf("\n", pos);
          next = nl < 0 ? val.length : Math.min(val.length, nl + 1);
        } else if (k === "k") {
          const prevEnd = val.lastIndexOf("\n", Math.max(0, pos - 1));
          next = prevEnd < 0 ? 0 : val.lastIndexOf("\n", Math.max(0, prevEnd - 1)) + 1;
        }
        area.setSelectionRange(next, next);
        updateEditorPosInPlace(rootEl, area, tui);
      }
      return true;
    }
    if (k.length === 1) {
      event.preventDefault();
      tui.pendingKey = "";
      return true;
    }
    return false;
  }

  // --- Full Line Execution (Chains + Pipes + Redirects + Aliases + Dev/Agent Dispatch) ---
  function refreshPaneOutputInPlace(w, pane) {
    if (!w?.el) return;
    const pre = $(".term-pane.active .term-output", w.el) || $(".term-output", w.el);
    const screen = $(".term-pane.active .terminal-screen", w.el) || $(".terminal-screen", w.el);
    if (pre) {
      pre.innerHTML = renderTranscript(pane.lines || []);
      if (screen) screen.scrollTop = screen.scrollHeight;
    }
  }

  function dispatchStage(t, w, cmd, finalArgs, stdin, stagePiped, ctx) {
    // 1. Shell builtins & Finder/Dev unified file commands
    if (BUILTINS.has(cmd) || BIN_COMMANDS.has(cmd)) {
      return runCommand(t, w, cmd, finalArgs, stdin, stagePiped);
    }
    // 2. Built-in vim / vi / nano TUI editor
    if (EDITOR_COMMANDS.has(cmd)) {
      return openEditorTui(t, w, cmd === "nano" ? "nano" : "vim", finalArgs);
    }
    // 3. AI Coding Agents CLI (claude / codex / gemini / aider)
    if (typeof agentMatchCommand === "function" && agentMatchCommand(cmd) && typeof agentRunCommand === "function") {
      const res = agentRunCommand(t, w, cmd, finalArgs, stdin, stagePiped, ctx);
      if (res && res.tui) t.tui = res.tui;
      return res || ok("");
    }
    // 4. Developer Environment Toolchain (git, brew, nvm, node, npm, uv, python3, pytest, lsof, kill, jq, localhost curl, ...)
    if (typeof devMatchCommand === "function" && devMatchCommand(cmd, finalArgs) && typeof devRunCommand === "function") {
      const res = devRunCommand(t, w, cmd, finalArgs, stdin, stagePiped, ctx);
      if (res && res.tui) t.tui = res.tui;
      return res || ok("");
    }
    // 6. Unknown command fallback (step 5 live network handled async in executeLine)
    return runCommand(t, w, cmd, finalArgs, stdin, stagePiped);
  }

  function executeLine(t, w, raw, subDepth = 0, captureOnly = false) {
    const lexed = lex(raw);
    if (lexed.error) {
      t.lastStatus = 2;
      return captureOnly ? { captured: "" } : [{ k: "line", t: lexed.error, c: "t-err" }];
    }
    if (!lexed.tokens.length) return captureOnly ? { captured: "" } : [];

    const expandedStream = expandTokenAliases(lexed.tokens);
    const parsed = parseSequences(expandedStream);
    if (parsed.error) {
      t.lastStatus = 2;
      return captureOnly ? { captured: "" } : [{ k: "line", t: parsed.error, c: "t-err" }];
    }

    const outputLines = [];
    const capturedChunks = [];
    let closedWindow = false;
    const activeTab = w?.state?.sessions?.[w.state.current];

    for (const seq of parsed.sequences) {
      if (seq.connector === "&&" && t.lastStatus !== 0) continue;
      if (seq.connector === "||" && t.lastStatus === 0) continue;

      const stageCount = seq.stages.length;
      const isPipeline = stageCount > 1;
      if (isPipeline && !captureOnly) signal("shellPipe", stageCount);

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
            const full = expandWord(tok, t, tempEnv, w, subDepth).value;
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

        const cmdTok = expandWord(expandedTokens[idx], t, tempEnv, w, subDepth);
        const cmd = cmdTok.value;
        if (cmd === "exit") {
          if (captureOnly) return { captured: capturedChunks.join("\n") };
          closeActivePaneOrTab(w);
          closedWindow = true;
          return null;
        }

        const rawArgObjs = expandedTokens.slice(idx + 1).map(tok => expandWord(tok, t, tempEnv, w, subDepth));
        const finalArgs = [];
        for (const a of rawArgObjs) {
          if (a.unquotedGlob && FILE_GLOB_COMMANDS.has(cmd)) {
            finalArgs.push(...expandGlob(a.value, t.cwd));
          } else {
            finalArgs.push(a.value);
          }
        }

        const stagePiped = captureOnly || si < stageCount - 1 || !!stage.redirect;
        const stageCtx = {
          background: !!seq.background,
          isPiped: stagePiped,
          env: buildEnv(t),
          cwd: t.cwd,
          pane: t,
          win: w,
          redraw: () => { if (!captureOnly) draw(w); },
          writeFile: (targetName, content, append) => writeUnifiedFile(targetName, t.cwd, content, append),
          pushLines: items => { if (!captureOnly) { pushLines(t, items); refreshPaneOutputInPlace(w, t); } }
        };

        // Check dispatch order: builtins (1) / editors (2) / agents (3) / dev-env (4) BEFORE live network (5)!
        const handledBeforeLive =
          BUILTINS.has(cmd) ||
          BIN_COMMANDS.has(cmd) ||
          EDITOR_COMMANDS.has(cmd) ||
          (typeof agentMatchCommand === "function" && agentMatchCommand(cmd)) ||
          (typeof devMatchCommand === "function" && devMatchCommand(cmd, finalArgs));

        // 5. Delegate public-internet live network commands (curl to public URL, ping, nslookup, dig, whois, myip, speedtest)
        if (!captureOnly && !handledBeforeLive && typeof terminalLiveMatch === "function" && terminalLiveMatch(cmd) && typeof terminalRunLive === "function") {
          if (outputLines.length) {
            pushLines(t, outputLines);
            outputLines.length = 0;
          }
          const restStages = seq.stages.slice(si + 1).map(st => {
            const words = st.words.map(tok => expandWord(tok, t, tempEnv, w, subDepth).value);
            return { cmd: words[0] || "", args: words.slice(1) };
          }).filter(st => st.cmd);
          const finalStage = seq.stages[stageCount - 1];
          const redir = finalStage?.redirect
            ? { target: expandWord(finalStage.redirect.targetToken, t, tempEnv, w, subDepth).value, append: finalStage.redirect.append }
            : null;
          const runPipe = restStages.length
            ? initialText => {
                let pipeIn = stripAnsi(String(initialText ?? ""));
                let pipeRes = ok(pipeIn);
                for (let pi = 0; pi < restStages.length; pi++) {
                  const pStage = restStages[pi];
                  const pipedNext = pi < restStages.length - 1 || !!redir;
                  pipeRes = dispatchStage(t, w, pStage.cmd, pStage.args, pipeIn, pipedNext, stageCtx);
                  pipeIn = stripAnsi(pipeRes.stdout || "");
                }
                return pipeRes;
              }
            : null;
          const livePromise = terminalRunLive(cmd, finalArgs, {
            t,
            w,
            writeFile: (targetName, content, append) => writeUnifiedFile(targetName, t.cwd, content, append),
            pipeRest: restStages.length ? restStages : null,
            runPipe,
            redirect: redir,
            redraw: () => draw(w)
          });
          if (livePromise && typeof livePromise.finally === "function" && isSplitTab(activeTab)) {
            livePromise.finally(() => { if (w && wins.has(w.id)) draw(w); });
          }
          return [];
        }

        // Apply temporary inline env during execution
        const savedEnv = { ...t.env };
        Object.assign(t.env, tempEnv);
        if (captureOnly && EDITOR_COMMANDS.has(cmd)) {
          lastRes = ok("");
        } else {
          lastRes = dispatchStage(t, w, cmd, finalArgs, stdin, stagePiped, stageCtx);
        }
        if (!lastRes || typeof lastRes !== "object") lastRes = ok("");
        // Keep persistent env mutations for export/unset, restore only inline overrides for other cmds
        if (cmd !== "export" && cmd !== "unset") {
          for (const k of Object.keys(tempEnv)) {
            if (Object.hasOwn(savedEnv, k)) t.env[k] = savedEnv[k];
            else delete t.env[k];
          }
        }
        if (!captureOnly) syncTabMirror(activeTab);

        t.lastStatus = Number(lastRes.status || 0);

        if (stage.mergeErr && lastRes.stderr) {
          lastRes = {
            ...lastRes,
            stdout: [lastRes.stdout, lastRes.stderr].filter(Boolean).join("\n"),
            stderr: ""
          };
        }

        if (stage.errRedirect && lastRes.stderr) {
          const errTarget = expandWord(stage.errRedirect.targetToken, t, tempEnv, w, subDepth).value;
          const ewr = writeUnifiedFile(errTarget, t.cwd, stripAnsi(lastRes.stderr), stage.errRedirect.append);
          if (ewr.error && !captureOnly) {
            outputLines.push({ k: "line", t: ewr.error, c: "t-err" });
          }
          lastRes = { ...lastRes, stderr: "" };
        }

        if (lastRes.stderr && !captureOnly) {
          for (const errLine of String(lastRes.stderr).split("\n")) {
            outputLines.push({ k: "line", t: errLine, c: "t-err" });
          }
        }

        if (stage.redirect) {
          const targetName = expandWord(stage.redirect.targetToken, t, tempEnv, w, subDepth).value;
          const wr = writeUnifiedFile(targetName, t.cwd, stripAnsi(lastRes.stdout || ""), stage.redirect.append);
          if (wr.error) {
            t.lastStatus = 1;
            if (!captureOnly) outputLines.push({ k: "line", t: wr.error, c: "t-err" });
          } else if (!captureOnly) {
            signal("shellRedirect", stage.redirect.append ? ">>" : ">", wr.id);
            if (wr.created) signal("shellCreate", "text", wr.id);
          }
          stdin = "";
          lastRes = ok("");
        } else if (si < stageCount - 1) {
          stdin = stripAnsi(lastRes.stdout || "");
        }

        if (t.tui) break;
      }

      if (captureOnly) {
        if (lastRes.stdout) capturedChunks.push(stripAnsi(String(lastRes.stdout)));
      } else if (!closedWindow) {
        if (lastRes.rich && lastRes.rich.length) {
          outputLines.push(...lastRes.rich);
        } else if (lastRes.stdout) {
          const clipped = String(lastRes.stdout).slice(0, 18000);
          outputLines.push(...clipped.split("\n"));
        }
      }
      if (t.tui) break;
    }

    return captureOnly ? { captured: capturedChunks.join("\n") } : outputLines;
  }

  // --- Inline Ghost Autosuggestions (In-place 60fps updates, ZERO draw(w) on typing!) ---
  const CURATED_SUGGESTIONS = [
    "cd ~/projects/macdeck-web",
    "cd ~/projects/py-api",
    "npm test",
    "npm run dev &",
    "open http://localhost:5173",
    "git status",
    "git switch -c feat/fix-discount",
    "git diff",
    "git diff | claude -p \"审查本次改动\"",
    "git diff | gemini -p \"审查本次改动\"",
    "git add .",
    "git commit -m \"fix: calculateDiscount\"",
    "git log --oneline",
    "git worktree add ../macdeck-feat -b feat/agent-lab",
    "brew doctor",
    "brew install jq",
    "xcode-select -p",
    "nvm ls",
    "nvm use 22",
    "uv venv",
    "source .venv/bin/activate",
    "pip list",
    "pytest",
    "ssh-keygen -t ed25519",
    "chmod 600 ~/.ssh/id_ed25519",
    "cat ~/.ssh/id_ed25519.pub | pbcopy",
    "lsof -i :5173",
    "curl -s http://localhost:5173/api/health | jq",
    "claude",
    "claude mcp list",
    "claude mcp add github",
    "codex",
    "codex exec \"检查 src/utils.js 折扣计算逻辑\"",
    "gemini",
    "aider app/main.py --message \"修复接口逻辑\"",
    "vim src/utils.js",
    "nano src/utils.js",
    "docker ps",
    "docker compose up -d",
    "ollama list",
    "tmux new -s dev",
    "source ~/.zshrc"
  ];

  function computeGhostFull(pane, draft) {
    if (!autoSuggestEnabled() || !draft || draft.length < 1 || pane?._ac) return "";
    const low = draft.toLowerCase();
    // 1. Session history + persistent history (most recent first)
    const hist = [...(data?.shellHistory || []), ...(pane?.history || [])];
    for (let i = hist.length - 1; i >= 0; i--) {
      const h = hist[i];
      if (h && h.length > draft.length && h.startsWith(draft)) return h;
    }
    for (let i = hist.length - 1; i >= 0; i--) {
      const h = hist[i];
      if (h && h.length > draft.length && h.toLowerCase().startsWith(low)) {
        return draft + h.slice(draft.length);
      }
    }
    // 2. Curated dev commands
    for (const s of CURATED_SUGGESTIONS) {
      if (s.length > draft.length && s.toLowerCase().startsWith(low)) {
        return draft + s.slice(draft.length);
      }
    }
    // 3. devComplete fallback for single-token prefixes
    if (!draft.includes(" ") && typeof devComplete === "function") {
      try {
        const res = devComplete(draft, "", pane?.cwd || "home");
        if (Array.isArray(res) && res.length) {
          const first = typeof res[0] === "string" ? res[0] : (res[0]?.value || res[0]?.label || "");
          if (first && first.length > draft.length && first.toLowerCase().startsWith(low)) {
            return draft + first.slice(draft.length);
          }
        }
      } catch { /* ignore */ }
    }
    return "";
  }

  function renderGhostInnerHtml(pane, draft) {
    const full = computeGhostFull(pane, draft);
    if (!full || full.length <= draft.length) return "";
    const rest = full.slice(draft.length);
    return `<span class="term-ghost-prefix">${esc(draft)}</span><span class="term-ghost-rest">${esc(rest)}</span>`;
  }

  function updateGhostInPlace(field, pane) {
    if (!field) return;
    const wrap = field.closest(".term-input-wrap");
    const ghost = wrap ? $(".term-ghost", wrap) : null;
    if (!ghost) return;
    if (field.scrollLeft > 0 || !field.value) {
      ghost.innerHTML = "";
      return;
    }
    ghost.innerHTML = renderGhostInnerHtml(pane, field.value);
  }

  // --- Interactive Tab Completion Popup (.term-ac-pop, ZERO <input>/<pre>) ---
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

  function dismissAcPopup(w, pane) {
    if (pane) pane._ac = null;
    if (w?.el) {
      for (const el of $$(".term-ac-pop", w.el)) el.remove();
    }
  }

  function mountAcPopup(w, pane, field) {
    if (!w?.el || !pane?._ac || !field) return;
    const screen = field.closest(".terminal-screen");
    if (!screen) return;
    const ac = pane._ac;
    let popEl = $(".term-ac-pop", screen);
    if (!popEl) {
      popEl = document.createElement("div");
      popEl.className = "term-ac-pop";
      popEl.setAttribute("role", "listbox");
      popEl.setAttribute("aria-label", "命令与路径补全候选");
      screen.appendChild(popEl);
    }
    const visible = ac.items.slice(0, 12);
    popEl.innerHTML = visible.map((item, idx) => {
      const on = idx === ac.index ? " on" : "";
      const kindBadge = item.isDir ? "dir" : (item.kind || "");
      return `<button type="button" class="term-ac-item${on}" role="option" aria-selected="${idx === ac.index}" data-do="termAcPick:${idx}">
        <span class="term-ac-name${item.isDir ? " t-dir" : ""}">${esc(item.label || item.value)}${item.isDir ? "/" : ""}</span>
        ${item.desc ? `<span class="term-ac-desc">${esc(item.desc)}</span>` : (kindBadge ? `<span class="term-ac-kind">${esc(kindBadge)}</span>` : "")}
      </button>`;
    }).join("") + (ac.items.length > 12 ? `<div class="term-ac-more">共 ${ac.items.length} 项 · ↑↓/Tab 切换 · Enter 选定 · Esc 关闭</div>` : `<div class="term-ac-more">↑↓/Tab 切换 · Enter 选定 · Esc 关闭</div>`);
    const activeItem = $(".term-ac-item.on", popEl);
    activeItem?.scrollIntoView({ block: "nearest" });
    screen.scrollTop = screen.scrollHeight;
  }

  function formatAcReplacement(ac, item) {
    const rawVal = String(item.value || "");
    const isDir = !!(item.isDir || rawVal.endsWith("/"));
    const val = isDir ? rawVal.replace(/\/+$/, "") : rawVal;
    if (isDir) {
      const base = (ac.isPathMode ? ac.dirPrefix : "") + val;
      const quoted = ac.inQuote ? ac.quoteChar + base : base.replace(/([\s'"\\])/g, "\\$1");
      return quoted + "/";
    }
    if (ac.isPathMode) {
      const base = ac.dirPrefix + val;
      const quoted = ac.inQuote ? ac.quoteChar + base : base.replace(/([\s'"\\])/g, "\\$1");
      return quoted + (ac.inQuote ? ac.quoteChar + " " : " ");
    }
    return (ac.inQuote ? ac.quoteChar + val + ac.quoteChar : val) + " ";
  }

  function acceptAcItem(w, pane, field, idx) {
    const ac = pane?._ac;
    if (!ac || !ac.items.length) return;
    const item = ac.items[clamp(idx, 0, ac.items.length - 1)];
    const replaced = formatAcReplacement(ac, item);
    const nextVal = ac.prefixBeforeToken + replaced + ac.after;
    pane.draft = nextVal;
    dismissAcPopup(w, pane);
    if (field) {
      field.value = nextVal;
      const caret = ac.prefixBeforeToken.length + replaced.length;
      field.focus();
      field.setSelectionRange(caret, caret);
      updateGhostInPlace(field, pane);
    }
    signal("devTerm", "complete");
  }

  function handleTabCompletion(w, pane, field) {
    // If completion popup is already open, cycle to next item
    if (pane._ac && pane._ac.items.length) {
      pane._ac.index = (pane._ac.index + 1) % Math.min(pane._ac.items.length, 12);
      mountAcPopup(w, pane, field);
      return;
    }

    const pos = field.selectionStart ?? field.value.length;
    const before = field.value.slice(0, pos);
    const after = field.value.slice(pos);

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

    let items = [];
    let isPathMode = false;
    let dirPrefix = "";

    if (isCommandPos && !unescaped.includes("/")) {
      const candidates = allKnownCommandNames();
      items = candidates
        .filter(c => c.toLowerCase().startsWith(unescaped.toLowerCase()))
        .map(c => ({ value: c, label: c, isDir: false, kind: AGENT_COMMANDS.includes(c) ? "agent" : "" }));
    } else if (isAppPos) {
      const apps = [...new Set([...availableApps().map(a => nameOf(a)), ...Object.keys(APP_ALIASES).filter(k => /^[a-z ]+$/.test(k))])];
      items = apps
        .filter(a => a.toLowerCase().startsWith(unescaped.toLowerCase()))
        .sort()
        .map(a => ({ value: a, label: a, isDir: false, kind: "app" }));
    } else {
      // Check dev subcommand completions first when token has no slash
      const devHits = [];
      if (!unescaped.includes("/") && typeof devComplete === "function") {
        try {
          const dc = devComplete(unescaped, before, pane.cwd);
          if (Array.isArray(dc)) {
            for (const entry of dc) {
              if (typeof entry === "string") {
                if (entry.toLowerCase().startsWith(unescaped.toLowerCase())) {
                  const isDir = entry.endsWith("/");
                  const clean = isDir ? entry.slice(0, -1) : entry;
                  devHits.push({ value: clean, label: clean, isDir, kind: isDir ? "dir" : "subcmd" });
                }
              } else if (entry && entry.value) {
                const rawVal = String(entry.value);
                if (rawVal.toLowerCase().startsWith(unescaped.toLowerCase())) {
                  const isDir = !!(entry.isDir || rawVal.endsWith("/"));
                  const clean = isDir ? rawVal.replace(/\/+$/, "") : rawVal;
                  const cleanLbl = String(entry.label || clean).replace(/\/+$/, "");
                  devHits.push({ value: clean, label: cleanLbl, desc: entry.desc || "", isDir, kind: entry.kind || (isDir ? "dir" : "") });
                }
              }
            }
          }
        } catch { /* ignore */ }
      }

      if (devHits.length) {
        items = devHits;
      } else {
        isPathMode = true;
        const slash = unescaped.lastIndexOf("/");
        dirPrefix = slash >= 0 ? unescaped.slice(0, slash + 1) : "";
        const namePart = slash >= 0 ? unescaped.slice(slash + 1) : unescaped;
        const baseDirStr = dirPrefix ? (dirPrefix === "/" ? "/" : dirPrefix.replace(/\/+$/, "")) : ".";
        const baseU = resolveUnified(baseDirStr, pane.cwd);
        const includeHid = namePart.startsWith(".") || !!data.prefs.showHidden;

        if (baseU?.kind === "dev") {
          const rows = typeof devListDir === "function" ? (devListDir(baseU.path, includeHid, pane.cwd) || []) : [];
          for (const r of rows) {
            if (r.name.toLowerCase().startsWith(namePart.toLowerCase())) {
              items.push({ value: r.name, label: r.name, isDir: r.kind === "dir" || r.kind === "folder" });
            }
          }
        } else if (baseU?.kind === "finder" && !checkFullDisk(dirPrefix, baseU.id)) {
          const rows = dirEntries(baseU.id, includeHid);
          const seen = new Set();
          for (const [k, f] of rows) {
            const label = directoryNames[k] || f.name;
            if (label.toLowerCase().startsWith(namePart.toLowerCase())) {
              seen.add(label.toLowerCase());
              items.push({ value: label, label, isDir: f.kind === "folder" });
            }
          }
          if (baseU.id === "home") {
            for (const d of listHomeDevOverlay(includeHid)) {
              if (!seen.has(d.name.toLowerCase()) && d.name.toLowerCase().startsWith(namePart.toLowerCase())) {
                items.push({ value: d.name, label: d.name, isDir: d.kind === "dir" || d.kind === "folder" });
              }
            }
          }
        }
        items.sort((a, b) => a.label.localeCompare(b.label, "zh-CN"));
      }
    }

    if (!items.length) return;

    const ac = { items, index: 0, prefixBeforeToken, after, dirPrefix, inQuote, quoteChar, isPathMode };
    if (items.length === 1) {
      pane._ac = ac;
      acceptAcItem(w, pane, field, 0);
      return;
    }

    // Multiple matches: expand LCP inline if helpful, and show interactive floating popup!
    const lcp = longestCommonPrefix(items.map(i => i.value));
    const currentLeaf = isPathMode ? (unescaped.includes("/") ? unescaped.slice(unescaped.lastIndexOf("/") + 1) : unescaped) : unescaped;
    if (lcp.length > currentLeaf.length) {
      const partial = isPathMode
        ? (inQuote ? quoteChar + dirPrefix + lcp : (dirPrefix + lcp).replace(/([\s'"\\])/g, "\\$1"))
        : (inQuote ? quoteChar + lcp : lcp);
      field.value = pane.draft = prefixBeforeToken + partial + after;
      const caret = prefixBeforeToken.length + partial.length;
      field.setSelectionRange(caret, caret);
    }
    pane._ac = ac;
    updateGhostInPlace(field, pane);
    mountAcPopup(w, pane, field);
    signal("devTerm", "complete");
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

  function highlightSearchMatch(cmd, query) {
    if (!cmd) return `<span class="t-dim">无匹配历史命令</span>`;
    const q = String(query || "").trim();
    if (!q) return `<code>${esc(cmd)}</code>`;
    const idx = cmd.toLowerCase().indexOf(q.toLowerCase());
    if (idx < 0) return `<code>${esc(cmd)}</code>`;
    return `<code>${esc(cmd.slice(0, idx))}<mark class="t-match">${esc(cmd.slice(idx, idx + q.length))}</mark>${esc(cmd.slice(idx + q.length))}</code>`;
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
      preview.innerHTML = highlightSearchMatch(hit, t.searchQuery);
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
      signal("devTerm", "reverse-search");
    }
    if (runNow && hit) {
      runDraftLine(w, t, hit);
    } else {
      draw(w);
    }
  }

  function expandHistoryDesignators(raw, pane) {
    if (!raw || !raw.includes("!")) return { text: raw, expanded: false };
    const hist = pane.history || [];
    let out = "";
    let i = 0;
    let expanded = false;
    let inSingle = false;
    const len = raw.length;
    while (i < len) {
      const ch = raw[i];
      if (ch === "\\" && !inSingle && i + 1 < len) {
        out += raw.slice(i, i + 2);
        i += 2;
        continue;
      }
      if (ch === "'") {
        inSingle = !inSingle;
        out += ch;
        i++;
        continue;
      }
      if (!inSingle && ch === "!") {
        if (raw[i + 1] === "!") {
          if (!hist.length) return { error: "zsh: event not found: !!" };
          out += hist[hist.length - 1];
          expanded = true;
          i += 2;
          continue;
        }
        const m = raw.slice(i + 1).match(/^(-?\d+)/);
        if (m) {
          const num = Number(m[1]);
          const idx = num > 0 ? num - 1 : hist.length + num;
          if (!hist.length || idx < 0 || idx >= hist.length) {
            return { error: `zsh: event not found: !${m[1]}` };
          }
          out += hist[idx];
          expanded = true;
          i += 1 + m[1].length;
          continue;
        }
      }
      out += ch;
      i++;
    }
    return { text: out, expanded };
  }

  function runDraftLine(w, pane, rawInput) {
    dismissAcPopup(w, pane);
    let raw = rawInput.trim();
    if (raw === "exit") {
      closeActivePaneOrTab(w);
      return;
    }
    const cwdBefore = pane.cwd;
    pane.draft = "";
    pane.savedDraft = "";
    const inp = $(".term-pane.active .prompt-input", w.el) || $(".prompt-input", w.el);
    if (inp) inp.value = "";
    pushLines(pane, [promptSpans(cwdBefore, raw, pane)]);
    if (raw) {
      const histExp = expandHistoryDesignators(raw, pane);
      if (histExp.error) {
        pane.lastStatus = 1;
        pushLines(pane, [{ k: "line", t: histExp.error, c: "t-err" }]);
        draw(w);
        return;
      }
      if (histExp.expanded) {
        raw = histExp.text;
        pushLines(pane, [{ k: "line", t: raw, c: "t-dim" }]);
        if (raw.trim() === "exit") {
          closeActivePaneOrTab(w);
          return;
        }
      }
      pane.history.push(raw);
      if (pane.history.length > 200) pane.history = pane.history.slice(-200);
      pane.cursor = pane.history.length;
      const persist = persistentHistory();
      persist.push(raw);
      if (persist.length > 200) data.shellHistory = persist.slice(-200);
      save();

      const out = executeLine(pane, w, raw);
      if (out === null) return; // pane/tab/window closed via exit
      if (out.length) pushLines(pane, out);
    }
    draw(w);
  }

  // --- Split Pane Operations ---
  function cloneToPane(tab) {
    return {
      cwd: tab.cwd,
      prevCwd: tab.prevCwd || tab.cwd,
      lines: Array.isArray(tab.lines) ? tab.lines : [],
      history: Array.isArray(tab.history) ? tab.history : [],
      cursor: tab.cursor ?? 0,
      draft: tab.draft || "",
      savedDraft: tab.savedDraft || "",
      env: tab.env || {},
      lastStatus: tab.lastStatus || 0,
      searching: !!tab.searching,
      searchQuery: tab.searchQuery || "",
      searchIndex: tab.searchIndex || 0,
      tui: tab.tui || null,
      _proInit: true
    };
  }

  function splitTab(w, dir = "row") {
    const tab = ensureWindow(w);
    if (isSplitTab(tab)) {
      if (tab.splitDir === dir) {
        closePane(w, tab.activePane);
        return;
      }
      tab.splitDir = dir;
      signal("devTerm", "split");
      draw(w);
      return;
    }
    const p0 = cloneToPane(tab);
    const p1 = makeSession(p0.cwd);
    tab.panes = [p0, p1];
    tab.splitDir = dir;
    tab.activePane = 1;
    syncTabMirror(tab);
    signal("devTerm", "split");
    draw(w);
  }

  function refreshActivityAfterDetach() {
    if (typeof wins === "undefined" || !wins) return;
    for (const win of wins.values()) {
      if (win.app === "activity" && typeof draw === "function") draw(win);
    }
  }

  function cleanupPaneTui(pane) {
    if (!pane || pane.tui?.kind !== "agent") return false;
    if (typeof agentDetachTui === "function") {
      try { agentDetachTui(pane.tui); } catch { /* ignore */ }
      return true;
    }
    return false;
  }

  function cleanupTabTui(tab) {
    if (!tab) return false;
    let detached = false;
    if (Array.isArray(tab.panes)) {
      for (const p of tab.panes) {
        if (cleanupPaneTui(p)) detached = true;
      }
    }
    if (cleanupPaneTui(tab)) detached = true;
    return detached;
  }

  function cleanupWindow(w) {
    if (!w || w.app !== "terminal" || !Array.isArray(w.state?.sessions)) return;
    let detached = false;
    for (const tab of w.state.sessions) {
      if (cleanupTabTui(tab)) detached = true;
    }
    if (detached) refreshActivityAfterDetach();
  }

  function closePane(w, paneIdx) {
    const tab = ensureWindow(w);
    if (!isSplitTab(tab)) return false;
    const idx = clamp(paneIdx == null ? tab.activePane : Number(paneIdx), 0, tab.panes.length - 1);
    const closing = tab.panes[idx];
    const detached = cleanupPaneTui(closing);
    const survivor = tab.panes[idx === 0 ? 1 : 0] || makeSession("home");
    delete tab.panes;
    delete tab.splitDir;
    delete tab.activePane;
    Object.assign(tab, ensurePane(survivor));
    draw(w);
    if (detached) refreshActivityAfterDetach();
    return true;
  }

  function closeActivePaneOrTab(w) {
    const tab = ensureWindow(w);
    if (isSplitTab(tab)) {
      closePane(w, tab.activePane);
      return;
    }
    const detached = cleanupTabTui(tab);
    closeTab(w);
    if (detached) refreshActivityAfterDetach();
  }

  // --- View Rendering ---
  function renderPaneScreen(w, pane, paneIdx, isSplit) {
    const theme = getPromptTheme();
    if (pane.tui?.kind === "agent") {
      const agentHtml = typeof agentRenderTui === "function"
        ? agentRenderTui(w, pane)
        : `<div class="t-dim" style="padding:12px">AI Agent TUI 尚未加载。</div>`;
      return `<div class="terminal-screen term-tui-mode" data-pane-screen="${paneIdx}">${agentHtml}</div>`;
    }
    if (pane.tui?.kind === "vim" || pane.tui?.kind === "nano") {
      return `<div class="terminal-screen term-tui-mode" data-pane-screen="${paneIdx}">${renderEditorTui(pane, paneIdx)}</div>`;
    }
    const transcript = renderTranscript(pane.lines);
    const ghostHtml = renderGhostInnerHtml(pane, pane.draft);
    const dataAttr = isSplit ? ` data-pane-screen="${paneIdx}"` : "";
    if (theme === "p10k") {
      const caretCls = pane.lastStatus ? "term-prompt-err" : "t-exec t-bold";
      return `<div class="terminal-screen"${dataAttr}><pre class="term-output">${transcript}</pre><label class="term-prompt-row is-p10k"><span class="term-p10k-bar">${promptTopP10k(pane)}</span><b class="term-prompt term-prompt-p10k term-p10k-caret"><span class="${caretCls}">❯</span></b><span class="term-input-wrap"><span class="term-ghost" aria-hidden="true">${ghostHtml}</span><input class="prompt-input" aria-label="模拟终端命令" value="${esc(pane.draft)}" spellcheck="false" autocomplete="off"></span></label></div>`;
    }
    const promptCls = theme === "robbyrussell" ? " term-prompt-robby"
      : (theme === "default" ? "" : ` term-prompt-${theme}`);
    return `<div class="terminal-screen"${dataAttr}><pre class="term-output">${transcript}</pre><label class="term-prompt-row"><b class="term-prompt${promptCls}">${promptMarkup(pane)}</b><span class="term-input-wrap"><span class="term-ghost" aria-hidden="true">${ghostHtml}</span><input class="prompt-input" aria-label="模拟终端命令" value="${esc(pane.draft)}" spellcheck="false" autocomplete="off"></span></label></div>`;
  }

  function view(w) {
    const tab = ensureWindow(w);
    const pane = getActivePane(tab);
    const s = w.state;
    const profile = getProfile();
    const profileInfo = PROFILES[profile];
    const promptTheme = getPromptTheme();
    const fontSize = getFontSize();
    const split = isSplitTab(tab);
    const inspectorOn = !!s.inspector;

    w.el.dataset.profile = profile;
    w.el.dataset.promptTheme = promptTheme;
    w.el.style.setProperty("--term-size", fontSize + "px");

    const titleTools = `<div class="term-title-tools">
      <button class="tool term-profile-btn" data-do="termProfileMenu" title="切换终端外观方案" aria-label="切换终端外观方案">
        <span class="term-profile-dot" style="background:${profileInfo.dot}"></span>
        <span class="term-profile-label">${esc(profileInfo.name)}</span>
      </button>
      ${button("termThemeMenu", "切换 Zsh 提示符主题", "code", "", "tool" + (promptTheme !== "default" ? " picked" : ""))}
      ${button("termSplitV", split ? "关闭分屏  ⌘W" : "垂直分屏  ⌘D", "split", "", "tool" + (split ? " picked" : ""))}
      ${button("termInspectorToggle", "开发者检查器 (Git / 端口 / MCP)  ⌃⌥I", "panel-right", "", "tool" + (inspectorOn ? " picked" : ""))}
      ${button("termSearch", "搜索历史命令  ⌃R", "search", "", "tool" + (pane.searching ? " picked" : ""))}
      ${button("clearShell", "清除屏幕  ⌘K", "trash-2")}
    </div>`;

    const tabItems = s.sessions.map((session, i) => {
      const activeTab = s.current === i;
      const p = getActivePane(session);
      const splitBadge = isSplitTab(session) ? `<span class="term-tab-split" aria-hidden="true">${icon("columns", 11)}</span>` : "";
      const tuiTag = p.tui?.kind === "agent" ? ` (${p.tui.cli || "agent"})`
        : (p.tui?.kind ? ` (${p.tui.kind})` : "");
      const label = shortDirName(p.cwd) + " — zsh" + tuiTag;
      return `<button draggable="true" data-tab="${i}" data-do="promptTab:${i}" class="${activeTab ? "here" : ""}" title="${esc(fullPathOf(p.cwd))}">
        <span class="term-tab-close" data-do="termCloseTab:${i}" title="关闭标签页" aria-label="关闭标签页">×</span>
        <b class="term-tab-label">${esc(label)}</b>${splitBadge}
      </button>`;
    }).join("");
    const tabbar = `<nav class="tabs term-tabs" aria-label="终端标签页">${tabItems}${button("terminalTab", "新建标签页  ⌘T", "plus")}</nav>`;

    let searchBar = "";
    if (pane.searching) {
      const matches = searchMatches(pane);
      const idx = matches.length ? ((pane.searchIndex % matches.length) + matches.length) % matches.length : 0;
      const hit = matches[idx] || "";
      searchBar = `<div class="term-search-bar" role="search">
        <span class="term-search-tag">bck-i-search:</span>
        <input class="term-search-input" aria-label="搜索历史命令" value="${esc(pane.searchQuery)}" placeholder="输入关键词…" spellcheck="false" autocomplete="off">
        <span class="term-search-preview">${highlightSearchMatch(hit, pane.searchQuery)}</span>
        <span class="term-search-count">${matches.length ? `${idx + 1}/${matches.length}` : "0/0"}</span>
        ${button("termSearchStep:1", "更早的匹配  ⌃R", "chevron-up")}
        ${button("termSearchStep:-1", "较新的匹配", "chevron-down")}
        ${button("termSearchAccept", "填入命令  Tab", "check")}
        ${button("termSearchClose", "关闭搜索  Esc", "x")}
      </div>`;
    }

    let mainArea = "";
    if (split) {
      const panesHtml = tab.panes.map((p, pi) => {
        const isAct = pi === tab.activePane;
        const pCtx = getPromptCtx(p.cwd);
        const branchPill = pCtx?.gitBranch ? ` <span class="term-pane-git">⎇ ${esc(pCtx.gitBranch)}</span>` : "";
        return `<div class="term-pane${isAct ? " active" : ""}" data-pane="${pi}">
          <div class="term-pane-head" data-do="termFocusPane:${pi}">
            <span class="term-pane-title">${esc(displayPathOf(p.cwd))}${branchPill}</span>
            <button type="button" class="term-pane-close" data-do="termClosePane:${pi}" title="关闭此分屏" aria-label="关闭此分屏">×</button>
          </div>
          ${renderPaneScreen(w, p, pi, true)}
        </div>`;
      }).join("");
      mainArea = `<div class="term-panes ${tab.splitDir === "col" ? "col" : "row"}">${panesHtml}</div>`;
    } else {
      mainArea = renderPaneScreen(w, pane, 0, false);
    }

    let inspectorHtml = "";
    if (inspectorOn) {
      const inner = typeof devInspectorMarkup === "function"
        ? String(devInspectorMarkup(w, pane) || "")
        : "";
      inspectorHtml = inner.trim().startsWith("<aside")
        ? inner
        : `<aside class="dev-inspector" aria-label="开发者检查器">${inner || `<div class="dev-insp-empty">开发者检查器模块尚未加载。</div>`}</aside>`;
    }

    const bodyHtml = inspectorOn
      ? `<div class="term-body has-inspector">${mainArea}${inspectorHtml}</div>`
      : mainArea;

    const titleText = `${windowTitleDir(pane.cwd)} — zsh`;
    const ctx = getPromptCtx(pane.cwd);
    const rt = detectRuntimeInfo(pane.cwd, ctx);
    const statusParts = [profileInfo.name, "zsh"];
    if (ctx?.gitBranch) statusParts.push(`⎇ ${ctx.gitBranch}${ctx.gitDirty ? "*" : ""}`);
    if (rt) statusParts.push(rt.label);
    statusParts.push("Tab 补全 · → 建议 · ⌘D 分屏 · ⌃R 搜索");

    // Hide redundant Zsh footer during any TUI mode (vim / nano / claude / codex / gemini / aider)
    const footerHtml = pane.tui
      ? ""
      : `<footer class="status term-status">
        <span class="term-status-hint">${esc(statusParts.join(" · "))}</span>
        <span class="term-status-right">
          <span class="term-zoom-pill">
            <button data-do="termZoomOut" title="缩小字号  ⌘-" aria-label="缩小字号">−</button>
            <span class="term-size-label">${fontSize}px</span>
            <button data-do="termZoomIn" title="放大字号  ⌘+" aria-label="放大字号">+</button>
          </span>
        </span>
      </footer>`;

    return titlebar(titleText, titleTools) +
      tabbar +
      searchBar +
      bodyHtml +
      footerHtml;
  }

  function preparePaneDom(w, tab, pane, paneEl, isActive) {
    if (!paneEl) return;
    if (pane.tui?.kind === "agent") {
      if (isActive && typeof agentPrepareTui === "function") {
        try { agentPrepareTui(w, pane); } catch { /* ignore */ }
      }
      return;
    }
    if (pane.tui?.kind === "vim" || pane.tui?.kind === "nano") {
      if (isActive) prepareEditorTui(w, pane, paneEl);
      return;
    }

    const screen = paneEl.matches?.(".terminal-screen") ? paneEl : $(".terminal-screen", paneEl);
    const field = $(".prompt-input", paneEl);
    if (field) {
      field.oninput = () => {
        pane.draft = field.value;
        if (pane._ac) dismissAcPopup(w, pane);
        updateGhostInPlace(field, pane);
      };
      field.onscroll = () => updateGhostInPlace(field, pane);
    }
    if (screen) {
      screen.onclick = e => {
        if (e.target.closest("button,a")) return;
        const sel = getSelection();
        if (sel && !sel.isCollapsed) return;
        if (isSplitTab(tab)) {
          const pIdx = Number(screen.dataset.paneScreen);
          if (Number.isFinite(pIdx) && pIdx !== tab.activePane) {
            tab.activePane = pIdx;
            syncTabMirror(tab);
            for (const el of $$(".term-pane", w.el)) {
              el.classList.toggle("active", Number(el.dataset.pane) === pIdx);
            }
          }
        }
        if (!pane.searching && field) field.focus();
      };
      screen.scrollTop = screen.scrollHeight;
    }
    if (isActive && field && !pane.searching && front === w) {
      field.focus();
      field.setSelectionRange(field.value.length, field.value.length);
    }
  }

  function prepare(w) {
    if (!w || w.app !== "terminal") return;
    const tab = ensureWindow(w);
    const activePane = getActivePane(tab);
    w.el.dataset.profile = getProfile();
    w.el.dataset.promptTheme = getPromptTheme();
    w.el.style.setProperty("--term-size", getFontSize() + "px");

    $(".term-tabs .here", w.el)?.scrollIntoView({ block: "nearest", inline: "nearest" });

    if (isSplitTab(tab)) {
      const paneEls = $$(".term-pane", w.el);
      tab.panes.forEach((p, pi) => {
        preparePaneDom(w, tab, p, paneEls[pi], pi === tab.activePane);
      });
    } else {
      preparePaneDom(w, tab, activePane, $(".terminal-screen", w.el), true);
    }

    const searchInput = $(".term-search-input", w.el);
    if (searchInput) {
      searchInput.oninput = () => {
        activePane.searchQuery = searchInput.value;
        activePane.searchIndex = 0;
        refreshSearchUi(w, activePane);
      };
      searchInput.onkeydown = e => {
        if (e.isComposing || e.keyCode === 229) return;
        const k = e.key.toLowerCase();
        const isCmd = e.ctrlKey || e.metaKey;
        if (k === "escape" || (isCmd && (k === "c" || k === "g"))) {
          e.preventDefault(); e.stopPropagation();
          activePane.searching = false;
          draw(w);
          return;
        }
        if (isCmd && k === "r") {
          e.preventDefault(); e.stopPropagation();
          activePane.searchIndex++;
          refreshSearchUi(w, activePane);
          return;
        }
        if (k === "arrowup" || k === "arrowdown") {
          e.preventDefault(); e.stopPropagation();
          activePane.searchIndex += (k === "arrowup" ? 1 : -1);
          refreshSearchUi(w, activePane);
          return;
        }
        if (k === "tab" || k === "arrowright") {
          if (k === "arrowright" && searchInput.selectionStart < searchInput.value.length) return;
          e.preventDefault(); e.stopPropagation();
          acceptSearch(w, activePane, false);
          return;
        }
        if (k === "enter") {
          e.preventDefault(); e.stopPropagation();
          acceptSearch(w, activePane, true);
          return;
        }
      };
      if (front === w) {
        searchInput.focus();
        searchInput.setSelectionRange(searchInput.value.length, searchInput.value.length);
      }
    }
  }

  function drop(w, ids) {
    if (!w || w.app !== "terminal") return;
    const tab = ensureWindow(w);
    const pane = getActivePane(tab);
    if (pane.searching) { pane.searching = false; draw(w); }
    const field = $(".term-pane.active .prompt-input", w.el) || $(".prompt-input", w.el);
    if (!field) return;
    const paths = ids.map(id => fullPathOf(id).replace(/([\s'"\\])/g, "\\$1"));
    focusWin(w);
    field.focus();
    field.setRangeText(paths.join(" ") + " ", field.selectionStart, field.selectionEnd, "end");
    pane.draft = field.value;
    updateGhostInPlace(field, pane);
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

  function setPromptTheme(themeId) {
    if (!Object.hasOwn(PROMPT_THEMES, themeId)) return;
    data.prefs.terminalPromptTheme = themeId;
    save();
    redrawAllTerminals();
    signal("devTerm", "theme");
  }

  function command(action, arg, w, el) {
    switch (action) {
      case "closeTab": {
        if (!w || w.app !== "terminal") return false;
        const tab = ensureWindow(w);
        if (isSplitTab(tab)) {
          closePane(w, tab.activePane);
          return true;
        }
        if (cleanupTabTui(tab)) refreshActivityAfterDetach();
        return false; // Let standard closeTab handle single-pane tabs & window close
      }
      case "terminalTab": {
        if (!w || w.app !== "terminal") { launch("terminal"); return true; }
        const cur = getActivePane(ensureWindow(w));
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
        if (s.sessions.length <= 1) {
          cleanupWindow(w);
          closeWin(w);
          return true;
        }
        const idx = arg != null && arg !== "" ? clamp(Number(arg), 0, s.sessions.length - 1) : s.current;
        const detached = cleanupTabTui(s.sessions[idx]);
        s.sessions.splice(idx, 1);
        s.current = clamp(s.current - (idx < s.current ? 1 : 0), 0, s.sessions.length - 1);
        draw(w);
        if (detached) refreshActivityAfterDetach();
        return true;
      }
      case "termSplitV": {
        if (!w || w.app !== "terminal") return true;
        splitTab(w, "row");
        return true;
      }
      case "termSplitH": {
        if (!w || w.app !== "terminal") return true;
        splitTab(w, "col");
        return true;
      }
      case "termClosePane": {
        if (!w || w.app !== "terminal") return true;
        closePane(w, arg === "" || arg == null ? null : Number(arg));
        return true;
      }
      case "termFocusPane": {
        if (!w || w.app !== "terminal") return true;
        const tab = ensureWindow(w);
        if (isSplitTab(tab)) {
          tab.activePane = clamp(Number(arg) || 0, 0, tab.panes.length - 1);
          syncTabMirror(tab);
          draw(w);
        }
        return true;
      }
      case "termInspectorToggle": {
        if (!w || w.app !== "terminal") return true;
        w.state.inspector = !w.state.inspector;
        signal("devTerm", "inspector");
        draw(w);
        return true;
      }
      case "termThemeMenu": {
        const cur = getPromptTheme();
        const items = Object.entries(PROMPT_THEMES).map(([id, info]) => [
          "termTheme:" + id,
          (cur === id ? "✓　" : "") + info.label
        ]);
        if (el) menuFor(el, items, "menu", true);
        return true;
      }
      case "termTheme": {
        setPromptTheme(arg);
        return true;
      }
      case "devTerm": {
        if (!w || w.app !== "terminal") return true;
        if (arg === "split") { splitTab(w, "row"); return true; }
        if (arg === "splitH") { splitTab(w, "col"); return true; }
        if (arg === "inspector") {
          w.state.inspector = !w.state.inspector;
          signal("devTerm", "inspector");
          draw(w);
          return true;
        }
        if (arg === "theme" && el) { return command("termThemeMenu", "", w, el); }
        if (Object.hasOwn(PROMPT_THEMES, arg)) { setPromptTheme(arg); return true; }
        if (arg === "reverse-search") { return command("termSearch", "", w, el); }
        return true;
      }
      case "termAcPick": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        const field = $(".term-pane.active .prompt-input", w.el) || $(".prompt-input", w.el);
        acceptAcItem(w, pane, field, Number(arg) || 0);
        return true;
      }
      case "vimMode": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        if (pane.tui?.kind === "vim") {
          syncEditorContentFromDom(w, pane);
          pane.tui.mode = arg === "INSERT" ? "INSERT" : arg === "COMMAND" ? "COMMAND" : "NORMAL";
          pane.tui.pendingKey = "";
          draw(w);
        }
        return true;
      }
      case "vimSave": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        saveEditorTui(w, pane, arg === "quit");
        return true;
      }
      case "vimQuit": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        quitEditorTui(w, pane, arg === "force");
        return true;
      }
      case "nanoSave": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        saveEditorTui(w, pane, false);
        return true;
      }
      case "nanoQuit": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        quitEditorTui(w, pane, true);
        return true;
      }
      case "nanoCutLine": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        const area = $(".term-pane.active .dev-editor-area", w.el) || $(".dev-editor-area", w.el);
        if (pane.tui?.kind === "nano" && area) {
          deleteCurrentLineInTextarea(area, pane.tui);
          draw(w);
        }
        return true;
      }
      case "nanoUndo": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        if (pane.tui?.kind === "nano" && pane.tui.undoStack.length) {
          pane.tui.content = pane.tui.undoStack.pop();
          pane.tui.dirty = pane.tui.content !== pane.tui.savedContent;
          draw(w);
        }
        return true;
      }
      case "clearShell": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        pane.lines = [];
        draw(w);
        return true;
      }
      case "termReset": {
        if (!w || w.app !== "terminal") return true;
        const idx = w.state.current || 0;
        const detached = cleanupTabTui(w.state.sessions[idx]);
        w.state.sessions[idx] = makeSession("home");
        draw(w);
        if (detached) refreshActivityAfterDetach();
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
        const pane = getActivePane(ensureWindow(w));
        pane.searching = !pane.searching;
        pane.searchIndex = 0;
        if (pane.searching) {
          signal("shellSearch", pane.searchQuery);
          signal("devTerm", "reverse-search");
        }
        draw(w);
        return true;
      }
      case "termSearchStep": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        pane.searchIndex += Number(arg) || 1;
        refreshSearchUi(w, pane);
        return true;
      }
      case "termSearchAccept": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        acceptSearch(w, pane, false);
        return true;
      }
      case "termSearchClose": {
        if (!w || w.app !== "terminal") return true;
        const pane = getActivePane(ensureWindow(w));
        pane.searching = false;
        draw(w);
        return true;
      }
      default:
        return false;
    }
  }

  function escapeHandler(event, w) {
    if (!w || w.app !== "terminal") return false;
    const tab = ensureWindow(w);
    const pane = getActivePane(tab);

    if (pane._ac) {
      event.preventDefault();
      dismissAcPopup(w, pane);
      const field = $(".term-pane.active .prompt-input", w.el) || $(".prompt-input", w.el);
      field?.focus();
      return true;
    }
    if (pane.searching) {
      event.preventDefault();
      pane.searching = false;
      draw(w);
      return true;
    }
    if (pane.tui?.kind === "vim") {
      event.preventDefault();
      if (pane.tui.mode !== "NORMAL") {
        syncEditorContentFromDom(w, pane);
        pane.tui.mode = "NORMAL";
        pane.tui.cmdBuf = "";
        pane.tui.pendingKey = "";
        pane.tui.statusMsg = "";
        draw(w);
      }
      return true;
    }
    if (pane.tui?.kind === "nano") {
      event.preventDefault();
      return true;
    }
    if (pane.tui?.kind === "agent" && typeof agentKey === "function") {
      if (agentKey(event, "escape", false, w, pane)) return true;
    }
    return false;
  }

  function key(event, k, cmd, w) {
    if (!w || w.app !== "terminal") return false;
    const tab = ensureWindow(w);
    const pane = getActivePane(tab);
    const low = (k || event.key || "").toLowerCase();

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
    }

    // Toggle Dev Inspector: Ctrl+Alt+I
    if (cmd && event.altKey && !event.shiftKey && low === "i") {
      event.preventDefault();
      w.state.inspector = !w.state.inspector;
      signal("devTerm", "inspector");
      draw(w);
      return true;
    }

    // Cmd+W: close active split pane first before falling through to closeTab
    if (cmd && !event.shiftKey && !event.altKey && low === "w" && isSplitTab(tab)) {
      event.preventDefault();
      closePane(w, tab.activePane);
      return true;
    }

    // Active TUI delegation (Agent / vim / nano)
    if (pane.tui?.kind === "agent") {
      if (typeof agentKey === "function" && agentKey(event, low, cmd, w, pane)) return true;
      return false;
    }
    if (pane.tui?.kind === "vim" || pane.tui?.kind === "nano") {
      return handleEditorKey(event, low, cmd, w, pane);
    }

    // Split Panes: ⌘D vertical, ⇧⌘D horizontal
    if (cmd && !event.altKey && low === "d") {
      event.preventDefault();
      splitTab(w, event.shiftKey ? "col" : "row");
      return true;
    }

    const field = event.target?.matches?.(".prompt-input")
      ? event.target
      : ($(".term-pane.active .prompt-input", w.el) || $(".prompt-input", w.el));

    // Clear screen & Reverse search
    if (cmd && !event.altKey) {
      if (low === "l") {
        event.preventDefault();
        pane.lines = [];
        draw(w);
        return true;
      }
      if (low === "k") {
        // Real readline Ctrl+K kill-to-end when caret is before end of text; otherwise clear screen (⌘K)
        if (field && event.target === field && !event.metaKey && field.selectionStart < field.value.length) {
          event.preventDefault();
          const cut = field.selectionStart ?? field.value.length;
          field.value = pane.draft = field.value.slice(0, cut);
          updateGhostInPlace(field, pane);
          return true;
        }
        event.preventDefault();
        pane.lines = [];
        draw(w);
        return true;
      }
      if (low === "r" && !event.shiftKey) {
        event.preventDefault();
        if (!pane.searching) {
          pane.searching = true;
          pane.searchQuery = "";
          pane.searchIndex = 0;
          signal("shellSearch", "");
          signal("devTerm", "reverse-search");
          draw(w);
        } else {
          pane.searchIndex++;
          refreshSearchUi(w, pane);
        }
        return true;
      }
    }

    // If reverse search input is active, let its own handler or handle Escape here
    if (pane.searching && event.target.matches(".term-search-input")) {
      if (low === "escape") {
        event.preventDefault();
        pane.searching = false;
        draw(w);
        return true;
      }
      return false;
    }

    if (!event.target.matches(".prompt-input")) return false;

    // Interactive Tab completion popup keyboard navigation
    if (pane._ac && pane._ac.items.length) {
      const cap = Math.min(pane._ac.items.length, 12);
      if (event.key === "ArrowDown" || (event.key === "Tab" && !event.shiftKey && !cmd)) {
        event.preventDefault();
        pane._ac.index = (pane._ac.index + 1) % cap;
        mountAcPopup(w, pane, field);
        return true;
      }
      if (event.key === "ArrowUp" || (event.key === "Tab" && event.shiftKey && !cmd)) {
        event.preventDefault();
        pane._ac.index = (pane._ac.index - 1 + cap) % cap;
        mountAcPopup(w, pane, field);
        return true;
      }
      if (event.key === "Enter" && !cmd) {
        event.preventDefault();
        acceptAcItem(w, pane, field, pane._ac.index);
        return true;
      }
      if (low === "escape") {
        event.preventDefault();
        dismissAcPopup(w, pane);
        updateGhostInPlace(field, pane);
        return true;
      }
    }

    // Ctrl+C: cancel current line (only when no text selection is active)
    if (cmd && low === "c" && !event.shiftKey && !event.altKey) {
      const sel = getSelection();
      const inputHasSel = field && field.selectionStart !== field.selectionEnd;
      const pageHasSel = sel && !sel.isCollapsed && w.el.contains(sel.anchorNode);
      if (!inputHasSel && !pageHasSel) {
        event.preventDefault();
        dismissAcPopup(w, pane);
        pushLines(pane, [promptSpans(pane.cwd, (field?.value || pane.draft) + "^C", pane)]);
        pane.draft = "";
        pane.savedDraft = "";
        pane.cursor = pane.history.length;
        draw(w);
        return true;
      }
      return false;
    }

    // Readline keys: Ctrl+A / Ctrl+E / Ctrl+U / Alt+Backspace (backward-kill-word)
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
        field.value = pane.draft = field.value.slice(cut);
        field.setSelectionRange(0, 0);
        updateGhostInPlace(field, pane);
        return true;
      }
    }
    if (event.altKey && (event.key === "Backspace" || (cmd && low === "w"))) {
      event.preventDefault();
      const pos = field.selectionStart ?? field.value.length;
      const left = field.value.slice(0, pos).replace(/\s*\S+\s*$/, "");
      field.value = pane.draft = left + field.value.slice(pos);
      field.setSelectionRange(left.length, left.length);
      updateGhostInPlace(field, pane);
      return true;
    }

    // Accept inline ghost autosuggestion with ArrowRight at end of line
    if (event.key === "ArrowRight" && !cmd && !event.shiftKey && !event.altKey) {
      if (field.selectionStart === field.value.length && field.selectionEnd === field.value.length && field.value.length > 0) {
        const full = computeGhostFull(pane, field.value);
        if (full && full.length > field.value.length) {
          event.preventDefault();
          field.value = pane.draft = full;
          field.setSelectionRange(full.length, full.length);
          updateGhostInPlace(field, pane);
          signal("devTerm", "autosuggest");
          return true;
        }
      }
    }

    // History navigation
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      if (event.key === "ArrowUp" && pane.cursor === pane.history.length) {
        pane.savedDraft = field.value;
      }
      pane.cursor = clamp(pane.cursor + (event.key === "ArrowUp" ? -1 : 1), 0, pane.history.length);
      const nextVal = pane.cursor === pane.history.length ? (pane.savedDraft || "") : (pane.history[pane.cursor] || "");
      field.value = pane.draft = nextVal;
      field.setSelectionRange(field.value.length, field.value.length);
      updateGhostInPlace(field, pane);
      return true;
    }

    // Tab completion
    if (event.key === "Tab" && !event.shiftKey && !cmd) {
      event.preventDefault();
      handleTabCompletion(w, pane, field);
      return true;
    }

    // Execute line on Enter
    if (event.key === "Enter" && !cmd) {
      event.preventDefault();
      runDraftLine(w, pane, field.value);
      return true;
    }

    return false;
  }

  function menus(type, w) {
    const cur = getProfile();
    const curTheme = getPromptTheme();
    const inspOn = !!w?.state?.inspector;
    const isSplit = w?.app === "terminal" && isSplitTab(w.state.sessions?.[w.state.current]);
    switch (type) {
      case "terminalWindow":
        return [
          ["newwin", "新建窗口", "⌘N"],
          ["terminalTab", "新建标签页", "⌘T"],
          ["termSplitV", "垂直分屏", "⌘D", !w],
          ["termSplitH", "水平分屏", "⇧⌘D", !w],
          ...(isSplit ? [["termClosePane", "关闭当前分屏", "⌘W", !w]] : []),
          ["termCloseTab", "关闭标签页", "⌘W", !w],
          null,
          ["termInspectorToggle", (inspOn ? "✓　" : "") + "开发者检查器（Git / 端口 / MCP）", "⌃⌥I", !w],
          ["termSearch", "搜索历史命令…", "⌃R", !w],
          ["clearShell", "清除屏幕", "⌘K", !w],
          ["termReset", "重置会话", "", !w],
          null,
          ...Object.entries(PROMPT_THEMES).map(([id, info]) => [
            "termTheme:" + id,
            (curTheme === id ? "✓　" : "") + "提示符：" + info.label
          ]),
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
          ["termSplitV", "垂直分屏", "⌘D", !w],
          ["termSplitH", "水平分屏", "⇧⌘D", !w],
          ["termInspectorToggle", (inspOn ? "✓　" : "") + "开发者检查器", "⌃⌥I", !w],
          null,
          ...Object.entries(PROMPT_THEMES).map(([id, info]) => [
            "termTheme:" + id,
            (curTheme === id ? "✓　" : "") + "提示符：" + info.label
          ]),
          null,
          ...Object.entries(PROFILES).map(([id, info]) => [
            "termProfile:" + id,
            (cur === id ? "✓　" : "") + "外观：" + info.label
          ])
        ];
      case "file":
        return [
          ["terminalTab", "新建标签页", "⌘T"],
          ["termSplitV", "垂直分屏", "⌘D", !w],
          ["termCloseTab", "关闭标签页", "⌘W", !w]
        ];
      default:
        return [];
    }
  }

  function openEditorExternal(w, absPath, kind = "vim") {
    const win = (w && w.app === "terminal") ? w : (recent("terminal") || launch("terminal"));
    if (!win) return false;
    const tab = ensureWindow(win);
    const pane = getActivePane(tab);
    const res = openEditorTui(pane, win, kind === "nano" ? "nano" : "vim", [String(absPath || "")]);
    if (res && res.status !== 0 && res.stderr) {
      if (typeof toast === "function") toast(res.stderr);
      return false;
    }
    focusWin(win);
    draw(win);
    return true;
  }

  return { view, command, key, escape: escapeHandler, prepare, drop, menus, openEditor: openEditorExternal, cleanupWindow };
})();

function terminalProView(w) { return _termPro.view(w); }
function terminalProCommand(action, arg, w, el) { return _termPro.command(action, arg, w, el); }
function terminalProKey(event, key, cmd, w) { return _termPro.key(event, key, cmd, w); }
function terminalProEscape(event, w) { return _termPro.escape(event, w); }
function prepareTerminalPro(w) { return _termPro.prepare(w); }
function terminalProDrop(w, ids) { return _termPro.drop(w, ids); }
function terminalProMenus(type, w) { return _termPro.menus(type, w); }
function terminalOpenEditor(w, absPath, kind = "vim") { return _termPro.openEditor(w, absPath, kind); }
function cleanupTerminalWindow(w) { return _termPro.cleanupWindow(w); }
