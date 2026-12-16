"use strict";

const devDefaultPrefs = {
  terminalPromptTheme: "default",
  terminalAutoSuggest: true
};

const _devEnv = (() => {
  const HOME_POSIX = "/Users/guest";
  const DEV_COMMANDS = new Set([
    "git", "brew", "nvm", "node", "npm", "npx", "pnpm",
    "uv", "python3", "python", "pip", "pip3", "pytest", "vitest",
    "source", ".", "deactivate", "ssh-keygen", "ssh", "lsof", "kill",
    "jq", "chmod", "xattr", "xcode-select", "arch", "tmux", "docker",
    "gh", "ollama", "sed", "awk", "diff", "code"
  ]);

  const OLLAMA_META = {
    "qwen2.5-coder:7b": { id: "2b0496514337", size: "4.7 GB", modified: "3 days ago" },
    "deepseek-r1:8b":   { id: "28f8fd6cdc67", size: "4.9 GB", modified: "1 week ago" },
    "llama3.2:3b":      { id: "a80c4f17acd5", size: "2.0 GB", modified: "just now" },
    "codellama:7b":     { id: "8fdf8f752f6e", size: "3.8 GB", modified: "just now" },
    "gemma3:4b":        { id: "c0494fe00251", size: "3.3 GB", modified: "just now" }
  };

  const BREW_CATALOG = {
    git:       { ver: "2.48.1", desc: "Distributed revision control system", deps: ["gettext", "pcre2"] },
    zsh:       { ver: "5.9", desc: "UNIX shell (command interpreter)", deps: ["ncurses", "pcre"] },
    jq:        { ver: "1.7.1", desc: "Lightweight and flexible command-line JSON processor", deps: ["oniguruma"] },
    curl:      { ver: "8.12.1", desc: "Get a file from an HTTP, HTTPS or FTP server", deps: ["openssl@3"] },
    node:      { ver: "22.14.0", desc: "Platform built on V8 to build network applications", deps: ["icu4c", "openssl@3"] },
    ripgrep:   { ver: "14.1.1", desc: "Search tool like grep and The Silver Searcher", deps: ["pcre2"] },
    fd:        { ver: "10.2.0", desc: "Simple, fast and user-friendly alternative to find", deps: [] },
    gh:        { ver: "2.67.0", desc: "GitHub command-line tool", deps: [] },
    tree:      { ver: "2.2.1", desc: "Display directories as trees (with optional color/HTML output)", deps: [] },
    fzf:       { ver: "0.60.2", desc: "Command-line fuzzy finder written in Go", deps: [] },
    bat:       { ver: "0.25.0", desc: "Clone of cat(1) with syntax highlighting and Git integration", deps: ["oniguruma"] },
    starship:  { ver: "1.22.1", desc: "Cross-shell prompt for astronauts", deps: [] },
    tmux:      { ver: "3.5a", desc: "Terminal multiplexer", deps: ["libevent", "ncurses"] },
    uv:        { ver: "0.6.4", desc: "Extremely fast Python package installer and resolver, written in Rust", deps: [] },
    "postgresql@16": { ver: "16.8", desc: "Object-relational database system", deps: ["icu4c", "openssl@3"], service: true, port: 5432 },
    redis:     { ver: "7.4.2", desc: "Persistent key-value database, with built-in net interface", deps: ["openssl@3"], service: true, port: 6379 },
    httpie:    { ver: "3.2.4", desc: "User-friendly cURL replacement (command-line HTTP client)", deps: ["python@3.12"] },
    wget:      { ver: "1.25.0", desc: "Internet file retriever", deps: ["openssl@3"] },
    neovim:    { ver: "0.10.4", desc: "Ambitious Vim-fork focused on extensibility and agility", deps: ["luajit", "tree-sitter"] }
  };

  const BREW_CASKS = {
    "visual-studio-code": { ver: "1.98.0", desc: "Open-source code editor" },
    iterm2:               { ver: "3.5.11", desc: "Terminal emulator as alternative to Apple's Terminal app" },
    docker:               { ver: "4.38.0", desc: "App to build and share containerised applications" },
    cursor:               { ver: "0.46.8", desc: "Write, edit, and chat about your code with AI" },
    raycast:              { ver: "1.93.0", desc: "Control your tools with a few keystrokes" },
    orbstack:             { ver: "1.10.1", desc: "Fast, light, simple Docker containers and Linux machines" }
  };

  const DEV_MAN_PAGES = {
    git: ["git <子命令> [参数]", "分布式版本控制系统（支持真实分支、暂存、Diff 与 Worktree）", "常用子命令：\n  git status [-s]              查看工作区与暂存区状态\n  git branch [-a|-d] [分支]    列出、新建或删除分支\n  git switch [-c] <分支>       切换或创建分支\n  git diff [--staged]          查看逐行红绿差异\n  git add <路径|.>             暂存更改\n  git commit -m \"说明\"         提交到本地仓库\n  git log [--oneline] [-n N]   查看提交历史\n  git stash [pop|list]         暂存或恢复未提交更改\n  git merge <分支>             合并指定分支\n  git worktree add <目录> -b <分支>  创建并行隔离工作树"],
    brew: ["brew <子命令> [软件包]", "macOS 开发者必备包管理器（Apple Silicon 位于 /opt/homebrew）", "  brew doctor                  检查开发环境健康度\n  brew install <包名>          安装命令行工具（如 jq、tree、fzf）\n  brew install --cask <应用>   安装桌面图形应用\n  brew list / search / info    查看已安装与可搜索软件\n  brew services list|start|stop 管理后台数据库/缓存服务"],
    nvm: ["nvm ls | use <版本> | install <版本>", "Node.js 多版本管理工具", "示例：nvm ls\n      nvm use 20.18.1"],
    node: ["node [-v] [-e 代码] [脚本.js]", "JavaScript 运行时（沙盒安全求值器）", "示例：node -v\n      node -e \"console.log(200 * 0.85)\""],
    npm: ["npm test | run dev | run build | install", "Node.js 包管理与项目脚本执行器", "示例：npm test\n      npm run dev &"],
    npx: ["npx <命令> [参数]", "直接运行项目本地或临时 CLI 工具", "示例：npx vitest run"],
    pnpm: ["pnpm test | dev | build | install", "高性能 Node.js 包管理器", "示例：pnpm test"],
    vitest: ["vitest [run]", "基于 Vite 的极速前端单元测试运行器", "示例：vitest run"],
    uv: ["uv venv | pip list | run pytest | --version", "Rust 编写的新一代极速 Python 工具链", "示例：uv venv\n      source .venv/bin/activate"],
    python3: ["python3 [-V] [-m venv|.http.server|pytest] [-c 代码] [脚本.py]", "Python 3.12 解释器与标准库工具", "示例：python3 -m venv .venv\n      python3 -m http.server 8000 &\n      python3 -c \"print(2 ** 10)\""],
    python: ["python [参数]", "Python 解释器（指向 python3）", "示例：python -V"],
    pip: ["pip list | install <包> | show <包>", "Python 软件包管理器", "示例：pip list"],
    pip3: ["pip3 list | install <包>", "Python 3 软件包管理器", "示例：pip3 list"],
    pytest: ["pytest [-v] [测试文件]", "Python 自动化测试框架", "示例：pytest -v"],
    source: ["source <脚本路径>", "在当前 Shell 会话中加载配置或激活 Python 虚拟环境", "示例：source ~/.zshrc\n      source .venv/bin/activate"],
    ".": [". <脚本路径>", "source 的 POSIX 简写", "示例：. ~/.zshrc"],
    "ssh-keygen": ["ssh-keygen -t ed25519 [-C 备注] [-f 路径]", "生成 SSH 密钥对用于 GitHub/服务器免密认证", "示例：ssh-keygen -t ed25519 -C \"guest@macdeck.local\""],
    ssh: ["ssh [-T] <主机>", "安全外壳连接与 GitHub 密钥连通性测试", "示例：ssh -T git@github.com"],
    lsof: ["lsof -i [:端口] [-P] [-n]", "列出当前打开的网络端口与占用进程 PID", "示例：lsof -i :5173\n      lsof -i -P -n"],
    kill: ["kill [-9] <PID>", "向指定 PID 发送信号并结束开发服务器或后台进程", "示例：kill 4101\n      kill -9 4101"],
    jq: ["jq [-r] [过滤器] [文件]", "命令行 JSON 解析与彩色格式化工具", "支持 .、.key、.a.b、.[0]、keys、length\n示例：curl -s http://localhost:5173/api/health | jq .status"],
    chmod: ["chmod <权限> <文件>", "修改 POSIX 文件权限位（如 +x、600、755）", "示例：chmod 600 ~/.ssh/id_ed25519\n      chmod +x scripts/deploy.sh"],
    xattr: ["xattr [-l|-d 属性|-w 属性 值|-c] <文件>", "macOS 专属：查看或移除扩展属性（如 com.apple.quarantine 隔离标记）", "示例：xattr -l scripts/deploy.sh\n      xattr -d com.apple.quarantine scripts/deploy.sh"],
    "xcode-select": ["xcode-select -p | --install", "macOS 专属：检查或安装 Apple Command Line Tools", "示例：xcode-select -p"],
    arch: ["arch [-arm64|-x86_64 命令]", "macOS Apple Silicon：查看当前 CPU 架构或以 Rosetta 2 运行命令", "示例：arch\n      arch -x86_64 uname -m"],
    tmux: ["tmux new -s <名> | ls | split-window | kill-session -t <名>", "终端多路复用器与会话管理", "示例：tmux new -s dev\n      tmux ls"],
    docker: ["docker ps [-a] | images | compose up -d | compose down | logs <名>", "容器与 Docker Compose 管理工具", "示例：docker ps -a\n      docker compose up -d"],
    gh: ["gh auth status | repo view | pr list | pr status | pr create", "GitHub 官方命令行客户端", "示例：gh pr status\n      gh pr list"],
    ollama: ["ollama list | pull <模型> | run <模型> [提问] | serve", "Apple Silicon 本地大模型推理引擎（Metal GPU 加速）", "示例：ollama list\n      ollama run qwen2.5-coder:7b \"解释 git rebase\""],
    sed: ["sed [-i ''] 's/旧/新/[g]' [文件]", "流编辑器（支持 macOS BSD sed -i '' 原地替换与管道过滤）", "示例：sed -i '' 's/price - percent/price * (1 - percent \\/ 100)/' src/utils.js"],
    awk: ["awk [-F 分隔符] '{print $1}' [文件]", "按列提取与文本处理引擎", "示例：ls -l | awk '{print $1, $NF}'"],
    diff: ["diff [-u] <文件A> <文件B>", "比较两个文件的逐行差异", "示例：diff -u a.js b.js"],
    code: ["code [路径]", "在编辑器/Dev 面板中打开当前项目或文件", "示例：code ."],
    vim: ["vim <文件>", "终端模态代码编辑器（i 插入，Esc 返回普通模式，:wq 保存退出）", "示例：vim src/utils.js"],
    nano: ["nano <文件>", "易上手终端文本编辑器（⌃O 保存，⌃X 退出）", "示例：nano ~/.zshrc"],
    claude: ["claude [-p 提示词] [mcp list|add|remove]", "Anthropic Claude Code 终端编程智能体", "示例：claude\n      claude -p \"检查 src/utils.js 的折扣计算逻辑\"\n      claude mcp list"],
    codex: ["codex [exec 提示词] [--approval-mode 模式]", "OpenAI Codex CLI 沙盒编程智能体", "示例：codex\n      codex exec \"修复折扣计算 Bug\""],
    gemini: ["gemini [-p 提示词]", "Google Gemini CLI 终端智能体（支持管道审查）", "示例：gemini\n      git diff | gemini -p \"审查改动\""],
    aider: ["aider [文件...] [--message 指令]", "Git 结对编程智能体（自动提交规范 Commit）", "示例：aider app/main.py --message \"修复限流计算\""]
  };

  // Runtime-only process table, HMR status & HTTP request logs (NEVER persisted into data)
  const _devProcs = new Map();
  const _devHmr = {};
  const _devHttpLogs = [];
  const _devPlayground = { price: 200, discount: 15 };
  let lastPageLogKey = "";
  let lastPageLogAt = 0;
  let nextDevPid = 4101;
  let runtimeTimers = new Set();

  function recordHttpHit(port, path, status = 200, ms = 3) {
    const now = Date.now();
    const d = new Date(now);
    const pad = n => String(n).padStart(2, "0");
    const time = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    const entry = { method: "GET", path: path || "/", port: Number(port), status, ms, time };
    _devHttpLogs.unshift(entry);
    if (_devHttpLogs.length > 12) _devHttpLogs.length = 12;
    const proc = findProcByPort(port);
    if (proc && Array.isArray(proc.logs)) {
      proc.logs.push(`[${time}] GET ${entry.path} ${status} ${ms}ms`);
      if (proc.logs.length > 30) proc.logs = proc.logs.slice(-30);
    }
    return entry;
  }

  function triggerHmrIfApplicable(normPath, contentLen) {
    const webPrefix = "/Users/guest/projects/macdeck-web/";
    const pyPrefix = "/Users/guest/projects/py-api/";
    let port = null;
    let rel = "";
    if (normPath.startsWith(webPrefix)) {
      if (findProcByPort(5173)) { port = 5173; rel = normPath.slice(webPrefix.length); }
    } else if (normPath.startsWith(pyPrefix)) {
      if (findProcByPort(8000)) { port = 8000; rel = normPath.slice(pyPrefix.length); }
    }
    if (!port || !rel) return false;
    const ms = 9 + (Number(contentLen || 0) % 10);
    _devHmr[port] = { file: rel, ms, at: Date.now() };
    const proc = findProcByPort(port);
    if (proc && Array.isArray(proc.logs)) {
      proc.logs.push(`[hmr] updated ${rel} (${ms}ms)`);
      if (proc.logs.length > 30) proc.logs = proc.logs.slice(-30);
    }
    return true;
  }

  // --- Safe Host Helpers ---
  function safeEsc(s) {
    if (typeof esc === "function") return esc(s);
    return String(s ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function safeIcon(name, size = 16) {
    if (typeof icon === "function") return icon(name, size);
    return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${name}"/></svg>`;
  }

  function safeSave() {
    if (typeof save === "function") {
      try { save(); } catch { /* ignore */ }
    }
  }

  function emitSignal(event, value) {
    if (typeof signal === "function") {
      try { signal(event, value); } catch { /* ignore */ }
    }
  }

  function refreshAllApps(opts = {}) {
    if (typeof wins === "undefined" || !wins || typeof draw !== "function") return;
    for (const w of wins.values()) {
      if (opts.terminal && w.app === "terminal") draw(w);
      if (opts.safari && w.app === "safari") draw(w);
    }
    if (opts.activity && typeof prepareActivityPro === "function") {
      for (const w of wins.values()) {
        if (w.app === "activity") { prepareActivityPro(); break; }
      }
    }
  }

  // --- ANSI & Rich Line Utilities ---
  const ANSI = {
    reset: "\x1b[0m",
    bold: "\x1b[1m",
    dim: "\x1b[2m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    magenta: "\x1b[35m",
    cyan: "\x1b[36m",
    gray: "\x1b[90m"
  };

  function stripAnsi(str) {
    return String(str ?? "").replace(/\x1b\[[0-9;]*m/g, "");
  }

  function ansiCodeToClasses(codes) {
    const cls = [];
    for (const c of codes) {
      if (c === 1) cls.push("t-bold", "ansi-bold");
      else if (c === 2) cls.push("t-dim", "ansi-dim");
      else if (c === 31 || c === 91) cls.push("t-err", "ansi-red");
      else if (c === 32 || c === 92) cls.push("t-exec", "ansi-green");
      else if (c === 33 || c === 93) cls.push("t-warn", "ansi-yellow");
      else if (c === 34 || c === 94) cls.push("t-dir", "ansi-blue");
      else if (c === 35 || c === 95) cls.push("t-arch", "ansi-magenta");
      else if (c === 36 || c === 96) cls.push("t-info", "ansi-cyan");
      else if (c === 90) cls.push("t-dim", "ansi-gray");
    }
    return [...new Set(cls)].join(" ");
  }

  function ansiToRich(text) {
    const rawLines = String(text ?? "").split("\n");
    const out = [];
    const re = /\x1b\[([0-9;]*)m/g;
    for (const line of rawLines) {
      if (!line.includes("\x1b[")) {
        out.push(line);
        continue;
      }
      const spans = [];
      let activeCodes = [];
      let lastIdx = 0;
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(line)) !== null) {
        if (m.index > lastIdx) {
          spans.push([ansiCodeToClasses(activeCodes), line.slice(lastIdx, m.index)]);
        }
        const nums = m[1] ? m[1].split(";").map(Number) : [0];
        if (nums.includes(0)) activeCodes = [];
        else activeCodes = [...activeCodes, ...nums];
        lastIdx = re.lastIndex;
      }
      if (lastIdx < line.length) {
        spans.push([ansiCodeToClasses(activeCodes), line.slice(lastIdx)]);
      }
      out.push(spans.length ? { k: "spans", s: spans } : "");
    }
    return out;
  }

  function cmdOk(ansiOrPlain, isPiped = false) {
    const str = String(ansiOrPlain ?? "");
    const plain = stripAnsi(str);
    if (isPiped) return { stdout: plain, stderr: "", status: 0, plain };
    const hasAnsi = str.includes("\x1b[");
    return {
      stdout: str,
      stderr: "",
      status: 0,
      plain,
      rich: hasAnsi ? ansiToRich(str) : null
    };
  }

  function cmdFail(stderr, status = 1, ansiOrPlain = "", isPiped = false) {
    const outStr = String(ansiOrPlain ?? "");
    const plain = stripAnsi(outStr);
    const errPlain = stripAnsi(stderr ?? "");
    if (isPiped) return { stdout: plain, stderr: errPlain, status, plain };
    const hasAnsi = outStr.includes("\x1b[");
    return {
      stdout: outStr,
      stderr: errPlain,
      status,
      plain,
      rich: hasAnsi ? ansiToRich(outStr) : null
    };
  }

  // --- Seeded Project & Dotfile Builders ---
  function seededMacdeckWebFiles(now) {
    const root = "/Users/guest/projects/macdeck-web";
    return {
      [root]: { kind: "dir", mode: 0o755, mtime: now - 3600000 },
      [root + "/src"]: { kind: "dir", mode: 0o755, mtime: now - 3500000 },
      [root + "/tests"]: { kind: "dir", mode: 0o755, mtime: now - 3400000 },
      [root + "/scripts"]: { kind: "dir", mode: 0o755, mtime: now - 3300000 },
      [root + "/package.json"]: {
        kind: "file", mode: 0o644, mtime: now - 3600000,
        content: JSON.stringify({
          name: "macdeck-web",
          version: "1.0.0",
          private: true,
          type: "module",
          scripts: {
            dev: "vite --port 5173",
            test: "vitest run",
            build: "vite build"
          },
          dependencies: {
            "lucide-static": "^0.468.0"
          },
          devDependencies: {
            vite: "^6.2.0",
            vitest: "^3.0.7"
          }
        }, null, 2) + "\n"
      },
      [root + "/index.html"]: {
        kind: "file", mode: 0o644, mtime: now - 3500000,
        content: `<!doctype html>\n<html lang="zh-CN">\n<head>\n  <meta charset="utf-8" />\n  <title>MacDeck 开发者商店 — Vite 本地预览</title>\n</head>\n<body>\n  <main id="app">\n    <h1>MacDeck 开发者商店</h1>\n    <p>使用 Apple Silicon + Vite + Vitest 构建的现代 Web 工程示例</p>\n  </main>\n  <script type="module" src="/src/app.js"></script>\n</body>\n</html>\n`
      },
      [root + "/src/utils.js"]: {
        kind: "file", mode: 0o644, mtime: now - 3400000,
        content: `// 商品折扣与价格格式化工具函数\n\nexport function calculateDiscount(price, percent) {\n  if (price < 0 || percent < 0 || percent > 100) {\n    throw new Error("Invalid price or discount percent");\n  }\n  // BUG: 直接减去了百分比数字，而不是按百分比比例折算\n  return price - percent;\n}\n\nexport function formatPrice(amount) {\n  return "¥" + Number(amount).toFixed(2);\n}\n\nexport function slugify(text) {\n  return String(text || "")\n    .trim()\n    .toLowerCase()\n    .replace(/[^a-z0-9\\u4e00-\\u9fa5]+/g, "-")\n    .replace(/^-+|-+$/g, "");\n}\n`
      },
      [root + "/src/app.js"]: {
        kind: "file", mode: 0o644, mtime: now - 3400000,
        content: `import { calculateDiscount, formatPrice, slugify } from "./utils.js";\n\nexport const catalog = [\n  { id: 1, name: "MacBook Pro 铝合金支架", price: 200, discount: 15 },\n  { id: 2, name: "Thunderbolt 4 扩展坞", price: 100, discount: 20 },\n  { id: 3, name: "静音矮轴机械键盘", price: 99, discount: 0 }\n];\n\nexport function renderSummary() {\n  return catalog.map(item => ({\n    slug: slugify(item.name),\n    finalPrice: formatPrice(calculateDiscount(item.price, item.discount))\n  }));\n}\n`
      },
      [root + "/tests/app.test.js"]: {
        kind: "file", mode: 0o644, mtime: now - 3400000,
        content: `import { describe, it, expect } from "vitest";\nimport { calculateDiscount, formatPrice, slugify } from "../src/utils.js";\n\ndescribe("pricing utils", () => {\n  it("applies 15% discount to 200", () => {\n    expect(calculateDiscount(200, 15)).toBe(170);\n  });\n\n  it("applies 20% discount to 100", () => {\n    expect(calculateDiscount(100, 20)).toBe(80);\n  });\n\n  it("handles 0% discount without changing price", () => {\n    expect(calculateDiscount(99, 0)).toBe(99);\n  });\n\n  it("formats price with RMB symbol", () => {\n    expect(formatPrice(170)).toBe("¥170.00");\n  });\n\n  it("creates clean URL slugs", () => {\n    expect(slugify("MacDeck Pro 15")).toBe("macdeck-pro-15");\n  });\n});\n`
      },
      [root + "/scripts/deploy.sh"]: {
        kind: "file", mode: 0o644, mtime: now - 3200000,
        xattrs: {
          "com.apple.quarantine": "0083;6760b2a1;Safari;5F1E9C2A-8B4D-4E12-A3D1-09A8F1C2E344"
        },
        content: `#!/usr/bin/env zsh\nset -euo pipefail\necho "Building macdeck-web production bundle..."\nnpm run build\necho "Done: dist/ ready"\n`
      },
      [root + "/README.md"]: {
        kind: "file", mode: 0o644, mtime: now - 3600000,
        content: `# macdeck-web\n\nMacDeck 本地前端工程练习项目（Vite + Vitest）。\n\n## 快速开始\n- \`npm test\` — 运行 Vitest 单元测试\n- \`npm run dev\` — 启动本地开发服 (\`http://localhost:5173\`)\n- \`npm run build\` — 生产构建\n`
      },
      [root + "/.gitignore"]: {
        kind: "file", mode: 0o644, mtime: now - 3600000,
        content: `node_modules/\ndist/\n.DS_Store\n.env.local\n`
      }
    };
  }

  function seededPyApiFiles(now) {
    const root = "/Users/guest/projects/py-api";
    return {
      [root]: { kind: "dir", mode: 0o755, mtime: now - 4200000 },
      [root + "/app"]: { kind: "dir", mode: 0o755, mtime: now - 4100000 },
      [root + "/tests"]: { kind: "dir", mode: 0o755, mtime: now - 4000000 },
      [root + "/pyproject.toml"]: {
        kind: "file", mode: 0o644, mtime: now - 4200000,
        content: `[project]\nname = "py-api"\nversion = "0.2.0"\ndescription = "MacDeck FastAPI microservice practice project"\nrequires-python = ">=3.12"\ndependencies = [\n  "fastapi>=0.115.0",\n  "uvicorn>=0.34.0",\n  "pydantic>=2.10.0",\n]\n\n[project.optional-dependencies]\ndev = ["pytest>=8.3.0", "httpx>=0.28.0"]\n`
      },
      [root + "/app/__init__.py"]: {
        kind: "file", mode: 0o644, mtime: now - 4100000,
        content: ""
      },
      [root + "/app/main.py"]: {
        kind: "file", mode: 0o644, mtime: now - 4000000,
        content: `"""MacDeck FastAPI 示例微服务"""\n\nAPP_VERSION = "0.2.0"\n\n\ndef compute_rate_limit(requests: int, limit: int) -> dict:\n    """计算接口限流配额：返回剩余次数与是否允许放行。"""\n    # BUG: 误用了加法且 allowed 条件反向\n    remaining = limit + requests\n    allowed = requests > limit\n    return {"remaining": remaining, "allowed": allowed, "limit": limit}\n\n\ndef normalize_tag(tag: str) -> str:\n    """规范化标签：去首尾空白、转小写并将空格替换为短横线。"""\n    return tag.strip().lower().replace(" ", "-")\n\n\ndef get_health() -> dict:\n    return {"status": "ok", "service": "py-api", "version": APP_VERSION}\n\n\ndef get_items() -> list:\n    return [\n        {"id": 1, "name": "Apple Silicon M4", "tag": normalize_tag("Mac Hardware")},\n        {"id": 2, "name": "FastAPI Worker", "tag": normalize_tag("Python API")},\n    ]\n`
      },
      [root + "/tests/test_main.py"]: {
        kind: "file", mode: 0o644, mtime: now - 4000000,
        content: `from app.main import compute_rate_limit, normalize_tag, get_health\n\n\ndef test_rate_limit_under_quota():\n    res = compute_rate_limit(3, 10)\n    assert res["remaining"] == 7\n    assert res["allowed"] is True\n\n\ndef test_rate_limit_exceeded():\n    res = compute_rate_limit(12, 10)\n    assert res["remaining"] == 0\n    assert res["allowed"] is False\n\n\ndef test_normalize_tag():\n    assert normalize_tag("  Mac OS Dev ") == "mac-os-dev"\n\n\ndef test_health_endpoint():\n    h = get_health()\n    assert h["status"] == "ok"\n    assert h["service"] == "py-api"\n`
      },
      [root + "/README.md"]: {
        kind: "file", mode: 0o644, mtime: now - 4200000,
        content: `# py-api\n\nMacDeck Python + FastAPI 练习项目（uv / venv / pytest）。\n\n## 常用命令\n- \`uv venv && source .venv/bin/activate\`\n- \`pytest -v\`\n- \`python3 -m http.server 8000 &\`\n`
      },
      [root + "/.gitignore"]: {
        kind: "file", mode: 0o644, mtime: now - 4200000,
        content: `.venv/\n__pycache__/\n.pytest_cache/\n.DS_Store\n`
      }
    };
  }

  function extractRepoTree(fsMap, root) {
    const prefix = root + "/";
    const tree = {};
    for (const [p, node] of Object.entries(fsMap)) {
      if (node.kind !== "file") continue;
      if (!p.startsWith(prefix)) continue;
      const rel = p.slice(prefix.length);
      if (/^(?:\.git|node_modules|\.venv|__pycache__|dist)(?:\/|$)/.test(rel)) continue;
      tree[rel] = node.content || "";
    }
    return tree;
  }

  function makeSeededRepo(root, fsMap, initMsg, secondMsg, remoteName, now) {
    const fullTree = extractRepoTree(fsMap, root);
    const firstTree = {};
    for (const [k, v] of Object.entries(fullTree)) {
      if (k === "README.md" || k === ".gitignore" || k === "package.json" || k === "pyproject.toml") {
        firstTree[k] = v;
      }
    }
    const c1 = shortHash(root + ":c1");
    const c2 = shortHash(root + ":c2");
    return {
      root,
      branch: "main",
      head: c2,
      branches: { main: c2 },
      commits: {
        [c1]: { hash: c1, parent: null, message: initMsg, author: "Guest Developer", email: "guest@macdeck.local", date: now - 86400000 * 2, tree: firstTree },
        [c2]: { hash: c2, parent: c1, message: secondMsg, author: "Guest Developer", email: "guest@macdeck.local", date: now - 3600000, tree: fullTree }
      },
      staged: {},
      stashes: [],
      remotes: { origin: `git@github.com:guest-dev/${remoteName}.git` },
      worktrees: [{ path: root, branch: "main", head: c2 }]
    };
  }

  function shortHash(seed) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16).padStart(7, "0").slice(0, 7);
  }

  function createInitialDevEnv() {
    const now = Date.now();
    const webFiles = seededMacdeckWebFiles(now);
    const pyFiles = seededPyApiFiles(now);

    const fs = {
      "/Users/guest/projects": { kind: "dir", mode: 0o755, mtime: now - 7200000 },
      "/Users/guest/.zshrc": {
        kind: "file", mode: 0o644, mtime: now - 86400000,
        content: `# MacDeck macOS Tahoe Zsh 配置文件 (~/.zshrc)\n# Apple Silicon Homebrew 路径优先\nexport PATH="/opt/homebrew/bin:/opt/homebrew/sbin:$PATH"\nexport EDITOR="vim"\nexport LANG="zh_CN.UTF-8"\n\n# Node 版本管理 (nvm)\nexport NVM_DIR="$HOME/.nvm"\n\n# 常用开发者别名\nalias ll="ls -lah"\nalias gs="git status -s"\nalias gp="git log --oneline -n 10"\n\n# 提示符主题：可在终端标题栏切换 default / p10k / starship / robbyrussell\n# Oh My Zsh / Starship 配置位于 ~/.config/starship.toml\n`
      },
      "/Users/guest/.zprofile": {
        kind: "file", mode: 0o644, mtime: now - 86400000,
        content: `# Apple Silicon Homebrew login shell PATH\nexport HOMEBREW_PREFIX="/opt/homebrew"\nexport PATH="/opt/homebrew/bin:/opt/homebrew/sbin:$PATH"\n`
      },
      "/Users/guest/.gitconfig": {
        kind: "file", mode: 0o644, mtime: now - 86400000,
        content: `[user]\n\tname = Guest Developer\n\temail = guest@macdeck.local\n[init]\n\tdefaultBranch = main\n[core]\n\teditor = vim\n\tautocrlf = input\n[pull]\n\trebase = false\n`
      },
      "/Users/guest/.ssh": { kind: "dir", mode: 0o700, mtime: now - 86400000 },
      "/Users/guest/.ssh/config": {
        kind: "file", mode: 0o600, mtime: now - 86400000,
        content: `Host github.com\n  HostName github.com\n  User git\n  AddKeysToAgent yes\n  UseKeychain yes\n  IdentityFile ~/.ssh/id_ed25519\n`
      },
      "/Users/guest/.claude": { kind: "dir", mode: 0o755, mtime: now - 86400000 },
      "/Users/guest/.claude/settings.json": {
        kind: "file", mode: 0o644, mtime: now - 86400000,
        content: JSON.stringify({
          permissions: {
            defaultMode: "default",
            allow: ["Read", "Glob", "Grep", "Bash(npm test)", "Bash(pytest)", "Bash(git status)"]
          },
          mcpServers: ["filesystem", "git"]
        }, null, 2) + "\n"
      },
      "/Users/guest/.codex": { kind: "dir", mode: 0o755, mtime: now - 86400000 },
      "/Users/guest/.codex/config.toml": {
        kind: "file", mode: 0o644, mtime: now - 86400000,
        content: `model = "o4-mini"\napproval_policy = "on-request"\nsandbox_mode = "workspace-write"\n`
      },
      "/Users/guest/.gemini": { kind: "dir", mode: 0o755, mtime: now - 86400000 },
      "/Users/guest/.gemini/settings.json": {
        kind: "file", mode: 0o644, mtime: now - 86400000,
        content: JSON.stringify({ model: "gemini-2.5-pro", theme: "Default", mcpServers: ["filesystem", "git"] }, null, 2) + "\n"
      },
      "/Users/guest/.config": { kind: "dir", mode: 0o755, mtime: now - 86400000 },
      "/Users/guest/.config/starship.toml": {
        kind: "file", mode: 0o644, mtime: now - 86400000,
        content: `add_newline = false\n[git_branch]\nsymbol = "git:"\n[nodejs]\nsymbol = "node "\n`
      },
      "/etc": { kind: "dir", mode: 0o755, mtime: now - 86400000 * 30 },
      "/etc/hosts": {
        kind: "file", mode: 0o644, mtime: now - 86400000 * 30,
        content: `##\n# Host Database\n# localhost is used to configure the loopback interface\n##\n127.0.0.1\tlocalhost\n255.255.255.255\tbroadcasthost\n::1             localhost\n`
      },
      "/opt": { kind: "dir", mode: 0o755, mtime: now - 86400000 * 10 },
      "/opt/homebrew": { kind: "dir", mode: 0o755, mtime: now - 86400000 * 10 },
      "/opt/homebrew/bin": { kind: "dir", mode: 0o755, mtime: now - 86400000 * 10 },
      "/tmp": { kind: "dir", mode: 0o777, mtime: now },
      ...webFiles,
      ...pyFiles
    };

    for (const bin of ["brew", "git", "zsh", "jq", "curl", "node", "rg", "fd", "gh", "uv", "ollama", "claude", "codex", "gemini", "aider"]) {
      fs["/opt/homebrew/bin/" + bin] = {
        kind: "file", mode: 0o755, mtime: now - 86400000 * 5,
        content: `#!/bin/sh\n# Apple Silicon arm64 Mach-O binary stub (${bin})\n`
      };
    }

    const webRepo = makeSeededRepo(
      "/Users/guest/projects/macdeck-web",
      webFiles,
      "chore: initialize Vite + Vitest workspace",
      "feat: add pricing utilities and unit tests",
      "macdeck-web",
      now
    );
    const pyRepo = makeSeededRepo(
      "/Users/guest/projects/py-api",
      pyFiles,
      "chore: bootstrap FastAPI + pytest service",
      "feat: add rate limit helper and health endpoint",
      "py-api",
      now
    );

    return {
      version: 1,
      fs,
      finderXattrs: {
        sampleApp: {
          "com.apple.quarantine": "0083;6760b2a1;Safari;9A4C2E11-7B0F-41D2-9C8E-112233445566"
        }
      },
      brew: {
        installed: ["git", "zsh", "jq", "curl", "node", "ripgrep", "fd", "gh"],
        casks: ["visual-studio-code", "iterm2"],
        tapped: ["homebrew/core", "homebrew/cask"],
        services: {
          "postgresql@16": { status: "stopped", port: 5432, plist: "~/Library/LaunchAgents/homebrew.mxcl.postgresql@16.plist" },
          redis: { status: "stopped", port: 6379, plist: "~/Library/LaunchAgents/homebrew.mxcl.redis.plist" }
        }
      },
      nvm: {
        versions: ["20.18.1", "22.14.0"],
        current: "22.14.0"
      },
      python: {
        version: "3.12.8",
        uvVersion: "0.6.4",
        activeVenv: null,
        venvs: {},
        globalPackages: { pip: "24.3.1", uv: "0.6.4", pytest: "8.3.4" }
      },
      git: {
        repos: {
          "/Users/guest/projects/macdeck-web": webRepo,
          "/Users/guest/projects/py-api": pyRepo
        }
      },
      mcp: {
        servers: {
          filesystem: {
            name: "filesystem",
            command: "npx",
            args: ["-y", "@modelcontextprotocol/server-filesystem", "/Users/guest/projects"],
            transport: "stdio",
            enabled: true,
            status: "connected",
            tools: ["read_file", "write_file", "list_directory", "search_files"],
            description: "读写 ~/projects 工作区文件"
          },
          git: {
            name: "git",
            command: "uvx",
            args: ["mcp-server-git", "--repository", "/Users/guest/projects/macdeck-web"],
            transport: "stdio",
            enabled: true,
            status: "connected",
            tools: ["git_status", "git_diff", "git_log", "git_commit"],
            description: "检查 Git 仓库状态、Diff 与提交历史"
          }
        },
        catalog: {
          github: { command: "npx", args: ["-y", "@modelcontextprotocol/server-github"], tools: ["list_pull_requests", "get_issue", "create_pull_request"], description: "连接 GitHub 仓库、PR 与 Issue" },
          playwright: { command: "npx", args: ["-y", "@playwright/mcp@latest"], tools: ["browser_navigate", "browser_snapshot", "browser_click"], description: "浏览器自动化与页面可视化调试" },
          postgres: { command: "npx", args: ["-y", "@modelcontextprotocol/server-postgres", "postgresql://localhost:5432/macdeck"], tools: ["query", "list_tables", "describe_table"], description: "查询本地 PostgreSQL 数据库" },
          context7: { command: "npx", args: ["-y", "@upstash/context7-mcp"], tools: ["resolve_library_id", "get_library_docs"], description: "拉取最新框架与库官方文档" }
        }
      },
      agents: {
        permissionMode: "default",
        lastModel: { claude: "claude-sonnet-4-5", codex: "o4-mini", gemini: "gemini-2.5-pro", aider: "claude-sonnet-4-5" },
        sessions: {},
        stats: { turns: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 }
      },
      docker: {
        images: [
          { repo: "postgres", tag: "16-alpine", id: "8a91c34f21b0", created: "2 weeks ago", size: "242MB" },
          { repo: "redis", tag: "7-alpine", id: "5c2d9081ef3a", created: "3 weeks ago", size: "41.2MB" }
        ],
        containers: [
          {
            id: "c9f4a21b8e03",
            name: "macdeck-postgres",
            image: "postgres:16-alpine",
            status: "Exited (0) 2 hours ago",
            running: false,
            ports: "5432/tcp",
            portNum: 5432,
            logs: [
              "PostgreSQL init process complete; ready for start up.",
              "LOG:  starting PostgreSQL 16.8 on aarch64-unknown-linux-musl",
              "LOG:  database system is ready to accept connections"
            ]
          }
        ]
      },
      ollama: {
        models: ["qwen2.5-coder:7b", "deepseek-r1:8b"],
        running: false
      },
      tmux: {
        sessions: {}
      },
      xcodeInstalled: true,
      ghAuth: { loggedIn: true, user: "guest-dev", host: "github.com", protocol: "ssh" },
      prs: [
        { number: 12, title: "feat(web): add Vite pricing preview card", state: "OPEN", branch: "feat/pricing-card", author: "guest-dev", checks: "passing" },
        { number: 11, title: "chore(ci): configure vitest and pytest workflow", state: "MERGED", branch: "chore/ci-setup", author: "guest-dev", checks: "passing" }
      ],
      envRc: {}
    };
  }

  function ensureDevEnv() {
    if (typeof data === "undefined" || !data) return createInitialDevEnv();
    if (!data.devEnv || typeof data.devEnv !== "object" || !data.devEnv.fs) {
      data.devEnv = createInitialDevEnv();
    }
    const d = data.devEnv;
    if (!d.brew) d.brew = createInitialDevEnv().brew;
    if (!d.nvm) d.nvm = createInitialDevEnv().nvm;
    if (!d.python) d.python = createInitialDevEnv().python;
    if (!d.git || !d.git.repos) d.git = createInitialDevEnv().git;
    if (!d.mcp || !d.mcp.servers) d.mcp = createInitialDevEnv().mcp;
    if (!d.agents) d.agents = createInitialDevEnv().agents;
    if (!d.docker) d.docker = createInitialDevEnv().docker;
    if (!d.ollama) d.ollama = createInitialDevEnv().ollama;
    if (!d.tmux) d.tmux = createInitialDevEnv().tmux;
    if (!d.finderXattrs) d.finderXattrs = {};
    if (!d.prs) d.prs = createInitialDevEnv().prs;
    if (!d.envRc) d.envRc = {};
    return d;
  }

  function resetProject(name) {
    const d = ensureDevEnv();
    const now = Date.now();
    const target = name === "py-api" ? "py-api" : "macdeck-web";
    const root = "/Users/guest/projects/" + target;
    for (const k of Object.keys(d.fs)) {
      if (k === root || k.startsWith(root + "/")) delete d.fs[k];
    }
    const seeded = target === "py-api" ? seededPyApiFiles(now) : seededMacdeckWebFiles(now);
    Object.assign(d.fs, seeded);
    d.git.repos[root] = target === "py-api"
      ? makeSeededRepo(root, seeded, "chore: bootstrap FastAPI + pytest service", "feat: add rate limit helper and health endpoint", "py-api", now)
      : makeSeededRepo(root, seeded, "chore: initialize Vite + Vitest workspace", "feat: add pricing utilities and unit tests", "macdeck-web", now);
    safeSave();
    return root;
  }

  // --- Unified POSIX VFS Adapter ---
  function isPosixCwd(cwd) {
    return typeof cwd === "string" && cwd.startsWith("/");
  }

  function cwdToPosix(cwd) {
    if (!cwd || cwd === "home") return HOME_POSIX;
    if (isPosixCwd(cwd)) return cwd;
    if (cwd === "drive") return "/";
    if (cwd === "__system") return "/System";
    if (cwd === "clockDisk") return "/Volumes/随行时钟";
    if (typeof posixPath === "function") {
      const p = posixPath(cwd);
      if (p) return p;
    }
    return HOME_POSIX;
  }

  function normalizePath(raw, cwd = "home") {
    const base = cwdToPosix(cwd);
    let s = String(raw ?? "").trim();
    if (!s || s === ".") s = base;
    else if (s === "~") s = HOME_POSIX;
    else if (s.startsWith("~/")) s = HOME_POSIX + "/" + s.slice(2);
    else if (!s.startsWith("/")) s = (base === "/" ? "" : base) + "/" + s;

    const parts = s.split("/");
    const stack = [];
    for (const part of parts) {
      if (!part || part === ".") continue;
      if (part === "..") {
        if (stack.length) stack.pop();
      } else {
        stack.push(part);
      }
    }
    return "/" + stack.join("/");
  }

  function displayPath(cwd) {
    const p = cwdToPosix(cwd);
    if (p === HOME_POSIX) return "~";
    if (p.startsWith(HOME_POSIX + "/")) return "~" + p.slice(HOME_POSIX.length);
    return p;
  }

  function isDevOwnedNamespace(norm) {
    if (!norm) return false;
    if (norm === "/Users/guest/projects" || norm.startsWith("/Users/guest/projects/")) return true;
    if (norm === "/opt" || norm === "/opt/homebrew" || norm.startsWith("/opt/homebrew/")) return true;
    if (norm === "/tmp" || norm.startsWith("/tmp/")) return true;
    if (norm === "/etc" || norm.startsWith("/etc/")) return true;
    if (norm.startsWith(HOME_POSIX + "/.")) {
      const top = norm.slice(HOME_POSIX.length + 1).split("/")[0];
      if (top === ".Trash") return false; // Finder owns ~/.Trash
      return true;
    }
    return false;
  }

  function resolveFinderPosix(norm) {
    if (typeof data === "undefined" || !data?.files) return null;
    if (norm === HOME_POSIX) return "home";
    if (norm === "/") return "drive";
    if (norm === "/System") return "__system";
    if (norm === "/System/Applications") return "__sys_apps";
    if (norm === "/System/Library") return "__sys_lib";
    if (norm === "/System/Volumes") return "__sys_vol";
    if (norm === "/Applications") return "apps";
    if (norm === "/Applications/Utilities") return "utilities";
    if (norm === "/Library") return "library";
    if (data.shareMounted && (norm === "/Volumes/Shared" || norm.startsWith("/Volumes/Shared/"))) {
      return walkFinder("workshare", norm.slice("/Volumes/Shared".length));
    }
    if (data.mounted && (norm === "/Volumes/随行时钟" || norm.startsWith("/Volumes/随行时钟/"))) {
      return walkFinder("clockDisk", norm.slice("/Volumes/随行时钟".length));
    }
    if (norm.startsWith(HOME_POSIX + "/")) {
      return walkFinder("home", norm.slice(HOME_POSIX.length + 1));
    }
    if (norm.startsWith("/Applications/")) {
      return walkFinder("apps", norm.slice("/Applications/".length));
    }
    if (norm.startsWith("/Library/")) {
      return walkFinder("library", norm.slice("/Library/".length));
    }
    return null;
  }

  function walkFinder(startId, rel) {
    let id = startId;
    const parts = String(rel || "").split("/").filter(Boolean);
    const dirMap = typeof directoryNames === "object" && directoryNames ? directoryNames : {};
    const placeMap = typeof places === "object" && places ? places : {};
    const libKids = typeof libraryChildren !== "undefined" && Array.isArray(libraryChildren) ? libraryChildren : [];

    for (const part of parts) {
      if (part === ".") continue;
      if (part === "..") {
        id = typeof enclosingFolder === "function" ? enclosingFolder(id) : "home";
        continue;
      }
      const lower = part.toLowerCase();
      let rows = [];
      if (id === "home" && typeof folderItems === "function") {
        rows = folderItems("home");
        if (typeof virtualItem === "function") {
          if (!rows.some(([k]) => k === "library")) rows.push(["library", virtualItem("library")]);
          if (!rows.some(([k]) => k === "trash")) rows.push(["trash", virtualItem("trash")]);
        }
      } else if (typeof folderItems === "function") {
        rows = folderItems(id);
      }
      const exact = rows.find(([k, f]) => f && (f.name === part || dirMap[k] === part));
      if (exact) { id = exact[0]; continue; }
      const ci = rows.find(([k, f]) =>
        f && (f.name.toLowerCase() === lower || (dirMap[k] && dirMap[k].toLowerCase() === lower) || (placeMap[k] && placeMap[k][0] === part))
      );
      if (ci) { id = ci[0]; continue; }
      const key = Object.keys(dirMap).find(k => dirMap[k].toLowerCase() === lower || placeMap[k]?.[0] === part);
      if (key && (id === "home" || (key === "utilities" && id === "apps") || (libKids.includes(key) && id === "library"))) {
        id = key;
        continue;
      }
      return null;
    }
    return id;
  }

  function resolvePath(raw, cwd = "home") {
    const d = ensureDevEnv();
    if (raw == null || raw === "" || raw === ".") {
      if (isPosixCwd(cwd)) {
        return d.fs[cwd] ? { kind: "dev", path: cwd } : (cwd === HOME_POSIX ? { kind: "finder", id: "home" } : null);
      }
      return { kind: "finder", id: cwd || "home" };
    }
    const rawStr = String(raw).trim();
    // Direct Finder file id shortcut when no slashes and not in dev VFS
    if (!rawStr.includes("/") && !rawStr.startsWith("~") && !rawStr.startsWith(".") && !isPosixCwd(cwd)) {
      if (typeof data !== "undefined" && data?.files?.[rawStr]) {
        // Only treat as raw ID if not matching a sibling by name first
        const normTry = normalizePath(rawStr, cwd);
        if (d.fs[normTry]) return { kind: "dev", path: normTry };
        const finderByName = resolveFinderPosix(normTry);
        if (finderByName) return { kind: "finder", id: finderByName };
        return { kind: "finder", id: rawStr };
      }
    }

    const norm = normalizePath(rawStr, cwd);
    if (norm === HOME_POSIX) return { kind: "finder", id: "home" };
    if (norm === "/") return { kind: "finder", id: "drive" };
    if (d.fs[norm]) return { kind: "dev", path: norm };

    const finderId = resolveFinderPosix(norm);
    if (finderId) return { kind: "finder", id: finderId };
    return null;
  }

  function parentDirOf(norm) {
    if (!norm || norm === "/") return "/";
    const idx = norm.lastIndexOf("/");
    return idx <= 0 ? "/" : norm.slice(0, idx);
  }

  function baseNameOf(norm) {
    if (!norm || norm === "/") return "/";
    const idx = norm.lastIndexOf("/");
    return idx < 0 ? norm : norm.slice(idx + 1);
  }

  function ensureDevParents(d, normPath) {
    const parts = normPath.split("/").filter(Boolean);
    let cur = "";
    for (let i = 0; i < parts.length - 1; i++) {
      cur += "/" + parts[i];
      if (cur === "/Users" || cur === HOME_POSIX) continue;
      if (!d.fs[cur]) {
        d.fs[cur] = { kind: "dir", mode: 0o755, mtime: Date.now() };
      }
    }
  }

  function readFile(pathOrId, cwd = "home") {
    const d = ensureDevEnv();
    if (!pathOrId) return null;
    const str = String(pathOrId);
    if (d.fs[str]?.kind === "file") return d.fs[str].content ?? "";
    const resolved = resolvePath(str, cwd);
    if (!resolved) {
      if (typeof data !== "undefined" && data?.files?.[str]?.kind === "text") {
        return data.files[str].text ?? "";
      }
      return null;
    }
    if (resolved.kind === "dev") {
      const node = d.fs[resolved.path];
      return node?.kind === "file" ? (node.content ?? "") : null;
    }
    const f = typeof virtualItem === "function" ? virtualItem(resolved.id) : data?.files?.[resolved.id];
    if (!f || f.kind !== "text") return null;
    return f.text ?? "";
  }

  function writeFile(pathOrId, cwd = "home", content, append = false) {
    // Support ergonomic 2-arg call: devWriteFile(absPath, content)
    if (arguments.length === 2 && typeof cwd === "string" && content === undefined) {
      content = cwd;
      cwd = "home";
      append = false;
    }
    const d = ensureDevEnv();
    const norm = normalizePath(pathOrId, cwd);
    const strContent = String(content ?? "");

    if (d.fs[norm] || isDevOwnedNamespace(norm) || isPosixCwd(cwd) && !resolveFinderPosix(parentDirOf(norm))) {
      const existing = d.fs[norm];
      if (existing && existing.kind === "dir") {
        return { ok: false, error: `${pathOrId}: 是一个目录` };
      }
      ensureDevParents(d, norm);
      const created = !existing;
      const prev = existing?.content || "";
      const next = append
        ? (prev && !prev.endsWith("\n") && strContent ? prev + "\n" + strContent : prev + strContent)
        : strContent;
      d.fs[norm] = {
        kind: "file",
        mode: existing?.mode ?? 0o644,
        mtime: Date.now(),
        ...(existing?.xattrs ? { xattrs: existing.xattrs } : {}),
        content: next
      };
      safeSave();
      const hmrHit = triggerHmrIfApplicable(norm, next.length);
      refreshAllApps({ safari: hmrHit || norm.includes("/projects/"), terminal: hmrHit });
      return { ok: true, kind: "dev", path: norm, created };
    }

    // Delegate to Finder VFS
    const parentNorm = parentDirOf(norm);
    const name = baseNameOf(norm);
    const parentId = resolveFinderPosix(parentNorm);
    if (!parentId || (typeof targetFolder === "function" && !targetFolder(parentId))) {
      return { ok: false, error: `无法写入「${pathOrId}」：目标目录不可写或不存在。` };
    }
    const kids = typeof childrenOf === "function" ? childrenOf(parentId) : [];
    const hit = kids.find(([, f]) => f.name.toLowerCase() === name.toLowerCase());
    if (hit) {
      const [id, f] = hit;
      if (f.kind === "folder") return { ok: false, error: `${pathOrId}: 是一个目录` };
      if (f.kind !== "text") return { ok: false, error: `${pathOrId}: 不是文本文件` };
      if (f.locked) return { ok: false, error: `${pathOrId}: 文件已锁定` };
      const prev = f.text || "";
      f.text = append ? (prev && !prev.endsWith("\n") && strContent ? prev + "\n" + strContent : prev + strContent) : strContent;
      f.date = Date.now();
      delete f.rich;
      if (typeof syncFiles === "function") syncFiles();
      return { ok: true, kind: "finder", id, path: norm, created: false };
    }
    if (typeof addFile === "function") {
      const id = addFile(parentId, name, "text", { text: strContent });
      return { ok: true, kind: "finder", id, path: norm, created: true };
    }
    return { ok: false, error: `无法创建文件：${pathOrId}` };
  }

  function listDir(pathOrId, includeHidden = false, cwd = "home") {
    const d = ensureDevEnv();
    const isHomeTarget = pathOrId === "home" || pathOrId === "~" || pathOrId === HOME_POSIX;
    const targetNorm = isHomeTarget ? HOME_POSIX : normalizePath(pathOrId, cwd);

    // Collect direct children from dev.fs
    const prefix = targetNorm === "/" ? "/" : targetNorm + "/";
    const seen = new Set();
    const rows = [];

    const hasDevDir = isHomeTarget || targetNorm === "/" || d.fs[targetNorm]?.kind === "dir";
    if (!hasDevDir) {
      // Fallback: Finder folder listing
      const res = resolvePath(pathOrId, cwd);
      if (res?.kind === "finder" && typeof folderItems === "function") {
        const dirMap = typeof directoryNames === "object" ? directoryNames : {};
        return folderItems(res.id).map(([id, f]) => {
          const name = dirMap[id] || f.name;
          return {
            name,
            path: (targetNorm === "/" ? "" : targetNorm) + "/" + name,
            kind: f.kind === "folder" ? "dir" : "file",
            size: typeof fileBytes === "function" ? (fileBytes(f) || 0) : (f.text?.length || 0),
            mode: f.kind === "folder" ? 0o755 : 0o644,
            mtime: f.date || Date.now(),
            id
          };
        });
      }
      return null;
    }

    for (const [p, node] of Object.entries(d.fs)) {
      if (!p.startsWith(prefix)) continue;
      const rest = p.slice(prefix.length);
      if (!rest || rest.includes("/")) continue;
      if (!includeHidden && rest.startsWith(".")) continue;
      if (seen.has(rest)) continue;
      seen.add(rest);
      rows.push({
        name: rest,
        path: p,
        kind: node.kind === "dir" ? "dir" : "file",
        size: node.kind === "dir" ? 64 : byteLen(node.content || ""),
        mode: node.mode ?? (node.kind === "dir" ? 0o755 : 0o644),
        mtime: node.mtime || Date.now(),
        xattrs: node.xattrs ? { ...node.xattrs } : {}
      });
    }

    rows.sort((a, b) => a.name.localeCompare(b.name));
    return rows;
  }

  function byteLen(str) {
    const s = String(str ?? "");
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(s).length;
    return s.length;
  }

  function statPath(pathOrId, cwd = "home") {
    const d = ensureDevEnv();
    const res = resolvePath(pathOrId, cwd);
    if (!res) return null;
    if (res.kind === "dev") {
      const node = d.fs[res.path];
      if (!node) return null;
      return {
        exists: true,
        isDev: true,
        kind: node.kind === "dir" ? "dir" : "file",
        name: baseNameOf(res.path),
        path: res.path,
        size: node.kind === "dir" ? 64 : byteLen(node.content || ""),
        mode: node.mode ?? (node.kind === "dir" ? 0o755 : 0o644),
        mtime: node.mtime || Date.now(),
        xattrs: node.xattrs ? { ...node.xattrs } : {}
      };
    }
    const f = typeof virtualItem === "function" ? virtualItem(res.id) : data?.files?.[res.id];
    if (!f) return null;
    const p = cwdToPosix(res.id);
    return {
      exists: true,
      isDev: false,
      id: res.id,
      kind: f.kind === "folder" || f.kind === "volume" ? "dir" : "file",
      name: f.name,
      path: p,
      size: typeof fileBytes === "function" ? (fileBytes(f) || 0) : (f.text?.length || 0),
      mode: f.mode ?? (f.kind === "folder" ? 0o755 : 0o644),
      mtime: f.date || Date.now(),
      xattrs: d.finderXattrs?.[res.id] ? { ...d.finderXattrs[res.id] } : {}
    };
  }

  function mkdirPath(raw, recursive = false, cwd = "home") {
    if (typeof recursive === "string") {
      const tmp = cwd;
      cwd = recursive;
      recursive = !!tmp;
    }
    const d = ensureDevEnv();
    const norm = normalizePath(raw, cwd);
    if (d.fs[norm]) {
      return recursive && d.fs[norm].kind === "dir"
        ? { ok: true, path: norm }
        : { ok: false, error: `mkdir: ${raw}: File exists` };
    }
    const parent = parentDirOf(norm);
    if (isDevOwnedNamespace(norm) || d.fs[parent]) {
      if (!recursive && parent !== HOME_POSIX && parent !== "/" && !d.fs[parent]) {
        return { ok: false, error: `mkdir: ${raw}: No such file or directory` };
      }
      ensureDevParents(d, norm);
      d.fs[norm] = { kind: "dir", mode: 0o755, mtime: Date.now() };
      safeSave();
      return { ok: true, path: norm };
    }
    return { ok: false, error: `mkdir: ${raw}: 不在开发者 POSIX 路径中` };
  }

  function removePath(raw, recursive = false, cwd = "home") {
    if (typeof recursive === "string") {
      const tmp = cwd;
      cwd = recursive;
      recursive = !!tmp;
    }
    const d = ensureDevEnv();
    const norm = normalizePath(raw, cwd);
    const node = d.fs[norm];
    if (!node) return { ok: false, error: `rm: ${raw}: No such file or directory` };
    if (node.kind === "dir") {
      const prefix = norm + "/";
      const children = Object.keys(d.fs).filter(k => k.startsWith(prefix));
      if (children.length > 0 && !recursive) {
        return { ok: false, error: `rm: ${raw}: is a directory` };
      }
      for (const k of children) delete d.fs[k];
    }
    delete d.fs[norm];
    safeSave();
    return { ok: true, path: norm };
  }

  function parseModeBits(spec, currentMode = 0o644) {
    const s = String(spec || "").trim();
    if (/^[0-7]{3,4}$/.test(s)) {
      return parseInt(s, 8) & 0o777;
    }
    let m = currentMode & 0o777;
    const clauses = s.split(",");
    for (const c of clauses) {
      const match = c.match(/^([ugoa]*)([+\-=])([rwx]+)$/);
      if (!match) return null;
      const who = match[1] || "a";
      const op = match[2];
      const perms = match[3];
      let bits = 0;
      if (perms.includes("r")) bits |= 4;
      if (perms.includes("w")) bits |= 2;
      if (perms.includes("x")) bits |= 1;
      let mask = 0;
      if (who.includes("a") || who.includes("u")) mask |= bits << 6;
      if (who.includes("a") || who.includes("g")) mask |= bits << 3;
      if (who.includes("a") || who.includes("o")) mask |= bits;
      if (op === "+") m |= mask;
      else if (op === "-") m &= ~mask;
      else if (op === "=") {
        let clear = 0;
        if (who.includes("a") || who.includes("u")) clear |= 0o700;
        if (who.includes("a") || who.includes("g")) clear |= 0o070;
        if (who.includes("a") || who.includes("o")) clear |= 0o007;
        m = (m & ~clear) | mask;
      }
    }
    return m;
  }

  function formatModeString(mode, isDir = false) {
    const m = (mode ?? (isDir ? 0o755 : 0o644)) & 0o777;
    const tri = shift => {
      const b = (m >> shift) & 7;
      return (b & 4 ? "r" : "-") + (b & 2 ? "w" : "-") + (b & 1 ? "x" : "-");
    };
    return (isDir ? "d" : "-") + tri(6) + tri(3) + tri(0);
  }

  function chmodPath(raw, modeSpec, cwd = "home") {
    const d = ensureDevEnv();
    const res = resolvePath(raw, cwd);
    if (!res) return { ok: false, error: `chmod: ${raw}: No such file or directory` };
    if (res.kind === "dev") {
      const node = d.fs[res.path];
      const next = parseModeBits(modeSpec, node.mode ?? (node.kind === "dir" ? 0o755 : 0o644));
      if (next == null) return { ok: false, error: `chmod: Invalid file mode: ${modeSpec}` };
      node.mode = next;
      node.mtime = Date.now();
      safeSave();
      return { ok: true, path: res.path, mode: next };
    }
    const f = data?.files?.[res.id];
    if (!f) return { ok: false, error: `chmod: ${raw}: Operation not permitted` };
    const next = parseModeBits(modeSpec, f.mode ?? 0o644);
    if (next == null) return { ok: false, error: `chmod: Invalid file mode: ${modeSpec}` };
    f.mode = next;
    safeSave();
    return { ok: true, path: cwdToPosix(res.id), mode: next };
  }

  function xattrPath(raw, op = "list", attr = "", val = "", cwd = "home") {
    const d = ensureDevEnv();
    const res = resolvePath(raw, cwd);
    if (!res) return { ok: false, error: `xattr: No such file: ${raw}` };
    let attrs;
    let outPath;
    if (res.kind === "dev") {
      const node = d.fs[res.path];
      node.xattrs ||= {};
      attrs = node.xattrs;
      outPath = res.path;
    } else {
      d.finderXattrs ||= {};
      d.finderXattrs[res.id] ||= {};
      attrs = d.finderXattrs[res.id];
      outPath = cwdToPosix(res.id);
    }

    if (op === "list") return { ok: true, path: outPath, attrs: { ...attrs } };
    if (op === "get") {
      if (!Object.hasOwn(attrs, attr)) return { ok: false, error: `xattr: ${raw}: No such xattr: ${attr}` };
      return { ok: true, path: outPath, value: attrs[attr], attrs: { ...attrs } };
    }
    if (op === "set") {
      attrs[attr] = String(val ?? "");
      safeSave();
      return { ok: true, path: outPath, attrs: { ...attrs } };
    }
    if (op === "delete") {
      if (!Object.hasOwn(attrs, attr)) return { ok: false, error: `xattr: ${raw}: No such xattr: ${attr}` };
      delete attrs[attr];
      safeSave();
      return { ok: true, path: outPath, attrs: { ...attrs } };
    }
    if (op === "clear") {
      for (const k of Object.keys(attrs)) delete attrs[k];
      safeSave();
      return { ok: true, path: outPath, attrs: {} };
    }
    return { ok: false, error: `xattr: 不支持的操作 ${op}` };
  }

  // --- LCS Unified Diff Engine ---
  function unifiedDiff(oldText, newText, labelA = "a/file", labelB = "b/file") {
    const a = String(oldText ?? "").replace(/\r\n/g, "\n").split("\n");
    const b = String(newText ?? "").replace(/\r\n/g, "\n").split("\n");
    if (a.length === 1 && a[0] === "") a.length = 0;
    if (b.length === 1 && b[0] === "") b.length = 0;
    if (a.length === b.length && a.every((v, i) => v === b[i])) return "";

    const m = a.length, n = b.length;
    // DP LCS table (safe for typical source files < 400 lines)
    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const ops = [];
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        ops.push({ t: " ", l: a[i], ai: i + 1, bi: j + 1 });
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        ops.push({ t: "-", l: a[i], ai: i + 1, bi: j });
        i++;
      } else {
        ops.push({ t: "+", l: b[j], ai: i, bi: j + 1 });
        j++;
      }
    }
    while (i < m) { ops.push({ t: "-", l: a[i], ai: i + 1, bi: j }); i++; }
    while (j < n) { ops.push({ t: "+", l: b[j], ai: i, bi: j + 1 }); j++; }

    // Group into hunks with 3 context lines
    const changedIdxs = [];
    ops.forEach((op, idx) => { if (op.t !== " ") changedIdxs.push(idx); });
    if (!changedIdxs.length) return "";

    const hunks = [];
    let start = Math.max(0, changedIdxs[0] - 3);
    let end = Math.min(ops.length - 1, changedIdxs[0] + 3);
    for (let k = 1; k < changedIdxs.length; k++) {
      const nextStart = Math.max(0, changedIdxs[k] - 3);
      const nextEnd = Math.min(ops.length - 1, changedIdxs[k] + 3);
      if (nextStart <= end + 1) {
        end = Math.max(end, nextEnd);
      } else {
        hunks.push([start, end]);
        start = nextStart;
        end = nextEnd;
      }
    }
    hunks.push([start, end]);

    const lines = [`--- ${labelA}`, `+++ ${labelB}`];
    for (const [hs, he] of hunks) {
      const slice = ops.slice(hs, he + 1);
      const oldCount = slice.filter(x => x.t !== "+").length;
      const newCount = slice.filter(x => x.t !== "-").length;
      const firstOld = slice.find(x => x.t !== "+")?.ai || 1;
      const firstNew = slice.find(x => x.t !== "-")?.bi || 1;
      lines.push(`@@ -${firstOld},${oldCount} +${firstNew},${newCount} @@`);
      for (const item of slice) lines.push(item.t + item.l);
    }
    return lines.join("\n");
  }

  function colorizeDiff(diffText) {
    if (!diffText) return "";
    return diffText.split("\n").map(line => {
      if (line.startsWith("diff --git") || line.startsWith("index ") || line.startsWith("--- ") || line.startsWith("+++ ")) {
        return ANSI.bold + line + ANSI.reset;
      }
      if (line.startsWith("@@ ")) return ANSI.cyan + line + ANSI.reset;
      if (line.startsWith("+")) return ANSI.green + line + ANSI.reset;
      if (line.startsWith("-")) return ANSI.red + line + ANSI.reset;
      return line;
    }).join("\n");
  }

  // =========================================================================
  // CSP-SAFE ZERO-EVAL SANDBOXED JAVASCRIPT INTERPRETER
  // =========================================================================
  const JS_KEYWORDS = new Set([
    "export", "import", "from", "function", "return", "const", "let", "var",
    "if", "else", "for", "while", "true", "false", "null", "undefined",
    "throw", "new", "typeof", "of", "in", "break", "continue"
  ]);

  function tokenizeJs(src) {
    const tokens = [];
    let i = 0;
    const len = src.length;
    const canRegexAfter = () => {
      const prev = tokens[tokens.length - 1];
      if (!prev) return true;
      if (prev.type === "punc" && ["(", "[", "{", ",", ";", ":", "?"].includes(prev.val)) return true;
      if (prev.type === "op") return true;
      if (prev.type === "kw" && ["return", "throw", "typeof", "in", "of"].includes(prev.val)) return true;
      return false;
    };

    while (i < len) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === "/" && src[i + 1] === "/") {
        while (i < len && src[i] !== "\n") i++;
        continue;
      }
      if (ch === "/" && src[i + 1] === "*") {
        i += 2;
        while (i < len && !(src[i] === "*" && src[i + 1] === "/")) i++;
        i += 2;
        continue;
      }
      // Regex literal
      if (ch === "/" && canRegexAfter()) {
        let j = i + 1, inClass = false, closed = false;
        let pat = "";
        while (j < len && src[j] !== "\n") {
          const c = src[j];
          if (c === "\\" && j + 1 < len) { pat += c + src[j + 1]; j += 2; continue; }
          if (c === "[") inClass = true;
          else if (c === "]") inClass = false;
          else if (c === "/" && !inClass) { closed = true; j++; break; }
          pat += c; j++;
        }
        if (closed) {
          let flags = "";
          while (j < len && /[gimsuy]/.test(src[j])) flags += src[j++];
          tokens.push({ type: "regex", val: { pat, flags } });
          i = j;
          continue;
        }
      }
      // String literals
      if (ch === '"' || ch === "'" || ch === "`") {
        const q = ch;
        i++;
        let s = "";
        while (i < len && src[i] !== q) {
          if (src[i] === "\\" && i + 1 < len) {
            const n = src[i + 1];
            if (n === "n") s += "\n";
            else if (n === "t") s += "\t";
            else if (n === "r") s += "\r";
            else s += n;
            i += 2;
          } else {
            s += src[i++];
          }
        }
        if (src[i] === q) i++;
        tokens.push({ type: q === "`" ? "tpl" : "str", val: s });
        continue;
      }
      // Number
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] || ""))) {
        let num = "";
        while (i < len && /[0-9._eExXa-fA-F]/.test(src[i])) num += src[i++];
        tokens.push({ type: "num", val: Number(num.replaceAll("_", "")) });
        continue;
      }
      // Identifier / keyword
      if (/[A-Za-z_$]/.test(ch)) {
        let id = "";
        while (i < len && /[A-Za-z0-9_$]/.test(src[i])) id += src[i++];
        tokens.push({ type: JS_KEYWORDS.has(id) ? "kw" : "id", val: id });
        continue;
      }
      // Multi-char operators
      const three = src.slice(i, i + 3);
      if (["===", "!==", "..."].includes(three)) {
        tokens.push({ type: three === "..." ? "punc" : "op", val: three });
        i += 3;
        continue;
      }
      const two = src.slice(i, i + 2);
      if (["==", "!=", "<=", ">=", "&&", "||", "??", "**", "=>", "+=", "-=", "*=", "/=", "++", "--"].includes(two)) {
        tokens.push({ type: two === "=>" ? "punc" : "op", val: two });
        i += 2;
        continue;
      }
      if ("+-*/%<>=!&|".includes(ch)) {
        tokens.push({ type: "op", val: ch });
        i++;
        continue;
      }
      if ("()[]{},;.:?".includes(ch)) {
        tokens.push({ type: "punc", val: ch });
        i++;
        continue;
      }
      i++;
    }
    return tokens;
  }

  function parseJsProgram(src) {
    const tokens = tokenizeJs(src);
    let pos = 0;
    const peek = (o = 0) => tokens[pos + o];
    const eat = (type, val) => {
      const t = tokens[pos];
      if (!t || (type && t.type !== type) || (val !== undefined && t.val !== val)) return null;
      pos++;
      return t;
    };
    const expectTok = (type, val) => {
      const t = eat(type, val);
      if (!t) throw new Error(`SyntaxError: expected ${val || type} near '${peek()?.val ?? "EOF"}'`);
      return t;
    };

    function parseStmt() {
      const t = peek();
      if (!t) return null;
      if (eat("punc", ";")) return { k: "empty" };
      if (t.type === "kw" && t.val === "import") {
        pos++;
        const names = [];
        if (eat("punc", "{")) {
          while (peek() && !(peek().type === "punc" && peek().val === "}")) {
            const n = expectTok("id").val;
            names.push(n);
            eat("punc", ",");
          }
          expectTok("punc", "}");
          eat("kw", "from");
        }
        const mod = eat("str")?.val || "";
        eat("punc", ";");
        return { k: "import", names, mod };
      }
      if (t.type === "kw" && t.val === "export") {
        pos++;
        const inner = parseStmt();
        return { k: "export", stmt: inner };
      }
      if (t.type === "kw" && t.val === "function") {
        return parseFnDecl();
      }
      if (t.type === "kw" && ["const", "let", "var"].includes(t.val)) {
        pos++;
        const name = expectTok("id").val;
        let init = null;
        if (eat("op", "=")) init = parseExpr();
        eat("punc", ";");
        return { k: "var", name, init };
      }
      if (t.type === "kw" && t.val === "return") {
        pos++;
        let expr = null;
        if (peek() && !(peek().type === "punc" && (peek().val === ";" || peek().val === "}"))) {
          expr = parseExpr();
        }
        eat("punc", ";");
        return { k: "return", expr };
      }
      if (t.type === "kw" && t.val === "throw") {
        pos++;
        const expr = parseExpr();
        eat("punc", ";");
        return { k: "throw", expr };
      }
      if (t.type === "kw" && t.val === "if") {
        pos++;
        expectTok("punc", "(");
        const test = parseExpr();
        expectTok("punc", ")");
        const cons = parseBlockOrStmt();
        let alt = null;
        if (eat("kw", "else")) alt = parseBlockOrStmt();
        return { k: "if", test, cons, alt };
      }
      if (t.type === "kw" && t.val === "for") {
        pos++;
        expectTok("punc", "(");
        const init = peek()?.val === ";" ? (pos++, null) : parseStmt();
        const test = peek()?.val === ";" ? null : parseExpr();
        eat("punc", ";");
        const update = peek()?.val === ")" ? null : parseExpr();
        expectTok("punc", ")");
        const body = parseBlockOrStmt();
        return { k: "for", init, test, update, body };
      }
      if (t.type === "kw" && t.val === "while") {
        pos++;
        expectTok("punc", "(");
        const test = parseExpr();
        expectTok("punc", ")");
        const body = parseBlockOrStmt();
        return { k: "while", test, body };
      }
      if (t.type === "punc" && t.val === "{") {
        return parseBlock();
      }
      const expr = parseExpr();
      eat("punc", ";");
      return { k: "expr", expr };
    }

    function parseBlockOrStmt() {
      return peek()?.type === "punc" && peek().val === "{" ? parseBlock() : parseStmt();
    }

    function parseBlock() {
      expectTok("punc", "{");
      const body = [];
      while (peek() && !(peek().type === "punc" && peek().val === "}")) {
        const s = parseStmt();
        if (s) body.push(s);
      }
      expectTok("punc", "}");
      return { k: "block", body };
    }

    function parseFnDecl() {
      expectTok("kw", "function");
      const name = eat("id")?.val || "";
      expectTok("punc", "(");
      const params = [];
      while (peek() && !(peek().type === "punc" && peek().val === ")")) {
        const pn = expectTok("id").val;
        let def = null;
        if (eat("op", "=")) def = parseExpr();
        params.push({ name: pn, def });
        eat("punc", ",");
      }
      expectTok("punc", ")");
      const body = parseBlock();
      return { k: "fn", name, params, body };
    }

    function isArrowLookahead() {
      if (peek()?.type === "id" && peek(1)?.type === "punc" && peek(1).val === "=>") return true;
      if (peek()?.type === "punc" && peek().val === "(") {
        let depth = 0, k = 0;
        while (peek(k)) {
          if (peek(k).type === "punc" && peek(k).val === "(") depth++;
          else if (peek(k).type === "punc" && peek(k).val === ")") {
            depth--;
            if (depth === 0) return peek(k + 1)?.type === "punc" && peek(k + 1).val === "=>";
          }
          k++;
        }
      }
      return false;
    }

    function parseExpr() {
      if (isArrowLookahead()) {
        const params = [];
        if (eat("punc", "(")) {
          while (peek() && !(peek().type === "punc" && peek().val === ")")) {
            const pn = expectTok("id").val;
            let def = null;
            if (eat("op", "=")) def = parseExpr();
            params.push({ name: pn, def });
            eat("punc", ",");
          }
          expectTok("punc", ")");
        } else {
          params.push({ name: expectTok("id").val, def: null });
        }
        expectTok("punc", "=>");
        const body = peek()?.type === "punc" && peek().val === "{"
          ? parseBlock()
          : { k: "block", body: [{ k: "return", expr: parseExpr() }] };
        return { k: "fn", name: "", params, body };
      }
      return parseAssign();
    }

    function parseAssign() {
      const left = parseTernary();
      const op = peek();
      if (op && op.type === "op" && ["=", "+=", "-=", "*=", "/="].includes(op.val)) {
        pos++;
        const right = parseExpr();
        return { k: "assign", op: op.val, left, right };
      }
      return left;
    }

    function parseTernary() {
      const cond = parseOr();
      if (eat("punc", "?")) {
        const a = parseExpr();
        expectTok("punc", ":");
        const b = parseExpr();
        return { k: "ternary", cond, a, b };
      }
      return cond;
    }

    function parseBin(nextFn, ops) {
      let left = nextFn();
      while (peek() && peek().type === "op" && ops.includes(peek().val)) {
        const op = tokens[pos++].val;
        const right = nextFn();
        left = { k: "bin", op, left, right };
      }
      return left;
    }

    const parseOr = () => parseBin(parseAnd, ["||", "??"]);
    const parseAnd = () => parseBin(parseEq, ["&&"]);
    const parseEq = () => parseBin(parseRel, ["===", "!==", "==", "!="]);
    const parseRel = () => parseBin(parseAdd, ["<", "<=", ">", ">="]);
    const parseAdd = () => parseBin(parseMul, ["+", "-"]);
    const parseMul = () => parseBin(parsePow, ["*", "/", "%"]);
    const parsePow = () => parseBin(parseUnary, ["**"]);

    function parseUnary() {
      const t = peek();
      if (t && ((t.type === "op" && ["!", "-", "+"].includes(t.val)) || (t.type === "kw" && t.val === "typeof"))) {
        pos++;
        return { k: "unary", op: t.val, arg: parseUnary() };
      }
      if (t && t.type === "kw" && t.val === "new") {
        pos++;
        const callee = parsePrimary();
        const args = [];
        if (eat("punc", "(")) {
          while (peek() && !(peek().type === "punc" && peek().val === ")")) {
            args.push(parseExpr());
            eat("punc", ",");
          }
          expectTok("punc", ")");
        }
        return { k: "new", callee, args };
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let expr = parsePrimary();
      while (peek()) {
        if (eat("punc", ".")) {
          const prop = tokens[pos++];
          if (!prop) throw new Error("SyntaxError: unexpected end after '.'");
          expr = { k: "member", obj: expr, prop: prop.val, computed: false };
        } else if (eat("punc", "[")) {
          const idx = parseExpr();
          expectTok("punc", "]");
          expr = { k: "member", obj: expr, prop: idx, computed: true };
        } else if (eat("punc", "(")) {
          const args = [];
          while (peek() && !(peek().type === "punc" && peek().val === ")")) {
            args.push(parseExpr());
            eat("punc", ",");
          }
          expectTok("punc", ")");
          expr = { k: "call", callee: expr, args };
        } else if (peek().type === "op" && (peek().val === "++" || peek().val === "--")) {
          const op = tokens[pos++].val;
          expr = { k: "update", op, arg: expr };
        } else break;
      }
      return expr;
    }

    function parsePrimary() {
      const t = peek();
      if (!t) throw new Error("SyntaxError: unexpected end of input");
      if (t.type === "num" || t.type === "str") { pos++; return { k: "lit", val: t.val }; }
      if (t.type === "tpl") { pos++; return { k: "tpl", val: t.val }; }
      if (t.type === "regex") { pos++; return { k: "regex", val: t.val }; }
      if (t.type === "kw") {
        if (t.val === "true") { pos++; return { k: "lit", val: true }; }
        if (t.val === "false") { pos++; return { k: "lit", val: false }; }
        if (t.val === "null") { pos++; return { k: "lit", val: null }; }
        if (t.val === "undefined") { pos++; return { k: "lit", val: undefined }; }
        if (t.val === "function") return parseFnDecl();
      }
      if (t.type === "id") { pos++; return { k: "id", name: t.val }; }
      if (eat("punc", "(")) {
        const e = parseExpr();
        expectTok("punc", ")");
        return e;
      }
      if (eat("punc", "[")) {
        const items = [];
        while (peek() && !(peek().type === "punc" && peek().val === "]")) {
          items.push(parseExpr());
          eat("punc", ",");
        }
        expectTok("punc", "]");
        return { k: "arr", items };
      }
      if (eat("punc", "{")) {
        const props = [];
        while (peek() && !(peek().type === "punc" && peek().val === "}")) {
          const keyTok = tokens[pos++];
          const key = keyTok.val;
          let val;
          if (eat("punc", ":")) val = parseExpr();
          else val = { k: "id", name: key };
          props.push({ key, val });
          eat("punc", ",");
        }
        expectTok("punc", "}");
        return { k: "obj", props };
      }
      throw new Error(`SyntaxError: unexpected token '${t.val}'`);
    }

    const body = [];
    while (pos < tokens.length) {
      const s = parseStmt();
      if (s) body.push(s);
    }
    return { k: "block", body };
  }

  function runSandboxedJs(src, extraEnv = {}, moduleResolver = null) {
    const ast = parseJsProgram(src);
    const logs = [];
    const exportsObj = {};
    let steps = 0;
    const MAX_STEPS = 8000;
    const tick = () => { if (++steps > MAX_STEPS) throw new Error("RangeError: execution step limit exceeded"); };

    const d = ensureDevEnv();
    const rootScope = {
      parent: null,
      vars: {
        Math,
        Number,
        String,
        Boolean,
        Array,
        Object,
        JSON,
        parseInt,
        parseFloat,
        isNaN,
        Error: msg => new Error(String(msg ?? "")),
        console: {
          log: (...a) => logs.push(a.map(fmtJsVal).join(" ")),
          warn: (...a) => logs.push(a.map(fmtJsVal).join(" ")),
          error: (...a) => logs.push(a.map(fmtJsVal).join(" "))
        },
        process: {
          version: "v" + (d.nvm?.current || "22.14.0"),
          platform: "darwin",
          arch: "arm64",
          env: { NODE_ENV: "development", USER: "guest" }
        },
        ...extraEnv
      }
    };

    function fmtJsVal(v) {
      if (typeof v === "string") return v;
      if (v === undefined) return "undefined";
      if (v === null) return "null";
      if (typeof v === "object") {
        try { return JSON.stringify(v); } catch { return String(v); }
      }
      return String(v);
    }

    function lookup(scope, name) {
      let s = scope;
      while (s) {
        if (Object.hasOwn(s.vars, name)) return s.vars[name];
        s = s.parent;
      }
      return undefined;
    }

    function assignVar(scope, name, val) {
      let s = scope;
      while (s) {
        if (Object.hasOwn(s.vars, name)) { s.vars[name] = val; return val; }
        s = s.parent;
      }
      scope.vars[name] = val;
      return val;
    }

    function makeClosure(node, closureScope) {
      return function (...args) {
        tick();
        const fnScope = { parent: closureScope, vars: {} };
        for (let i = 0; i < node.params.length; i++) {
          const p = node.params[i];
          fnScope.vars[p.name] = args[i] !== undefined ? args[i] : (p.def ? evalExpr(p.def, fnScope) : undefined);
        }
        const sig = evalStmt(node.body, fnScope);
        if (sig && sig.ret) return sig.val;
        return undefined;
      };
    }

    function evalStmt(node, scope) {
      tick();
      if (!node || node.k === "empty") return null;
      if (node.k === "block") {
        const sub = { parent: scope, vars: {} };
        // Hoist function declarations inside block
        for (const st of node.body) {
          const target = st.k === "export" ? st.stmt : st;
          if (target?.k === "fn" && target.name) {
            const fn = makeClosure(target, sub);
            sub.vars[target.name] = fn;
            if (st.k === "export") exportsObj[target.name] = fn;
          }
        }
        for (const st of node.body) {
          const res = evalStmt(st, sub);
          if (res?.ret) return res;
        }
        return null;
      }
      if (node.k === "import") {
        if (typeof moduleResolver === "function") {
          const modExports = moduleResolver(node.mod) || {};
          for (const n of node.names) {
            if (Object.hasOwn(modExports, n)) scope.vars[n] = modExports[n];
          }
        }
        return null;
      }
      if (node.k === "export") {
        const inner = node.stmt;
        if (inner?.k === "fn" && inner.name) {
          const fn = scope.vars[inner.name] || makeClosure(inner, scope);
          scope.vars[inner.name] = fn;
          exportsObj[inner.name] = fn;
          return null;
        }
        if (inner?.k === "var") {
          const v = inner.init ? evalExpr(inner.init, scope) : undefined;
          scope.vars[inner.name] = v;
          exportsObj[inner.name] = v;
          return null;
        }
        return evalStmt(inner, scope);
      }
      if (node.k === "fn") {
        const fn = scope.vars[node.name] || makeClosure(node, scope);
        if (node.name) scope.vars[node.name] = fn;
        return null;
      }
      if (node.k === "var") {
        scope.vars[node.name] = node.init ? evalExpr(node.init, scope) : undefined;
        return null;
      }
      if (node.k === "return") {
        return { ret: true, val: node.expr ? evalExpr(node.expr, scope) : undefined };
      }
      if (node.k === "throw") {
        const err = evalExpr(node.expr, scope);
        throw err instanceof Error ? err : new Error(String(err));
      }
      if (node.k === "if") {
        if (evalExpr(node.test, scope)) return evalStmt(node.cons, scope);
        if (node.alt) return evalStmt(node.alt, scope);
        return null;
      }
      if (node.k === "for") {
        const loopScope = { parent: scope, vars: {} };
        if (node.init) evalStmt(node.init, loopScope);
        while (!node.test || evalExpr(node.test, loopScope)) {
          tick();
          const res = evalStmt(node.body, loopScope);
          if (res?.ret) return res;
          if (node.update) evalExpr(node.update, loopScope);
        }
        return null;
      }
      if (node.k === "while") {
        while (evalExpr(node.test, scope)) {
          tick();
          const res = evalStmt(node.body, scope);
          if (res?.ret) return res;
        }
        return null;
      }
      if (node.k === "expr") {
        const val = evalExpr(node.expr, scope);
        return { exprVal: val };
      }
      return null;
    }

    function evalExpr(node, scope) {
      tick();
      if (!node) return undefined;
      switch (node.k) {
        case "lit": return node.val;
        case "tpl":
          return node.val.replace(/\$\{([^}]+)\}/g, (_, inner) => {
            try {
              const innerAst = parseJsProgram(inner);
              const last = innerAst.body[0];
              return fmtJsVal(last?.k === "expr" ? evalExpr(last.expr, scope) : "");
            } catch { return ""; }
          });
        case "regex": return new RegExp(node.val.pat, node.val.flags);
        case "id": return lookup(scope, node.name);
        case "fn": return makeClosure(node, scope);
        case "arr": return node.items.map(it => evalExpr(it, scope));
        case "obj": {
          const o = {};
          for (const p of node.props) o[p.key] = evalExpr(p.val, scope);
          return o;
        }
        case "unary": {
          const v = evalExpr(node.arg, scope);
          if (node.op === "!") return !v;
          if (node.op === "-") return -v;
          if (node.op === "+") return +v;
          if (node.op === "typeof") return typeof v;
          return v;
        }
        case "bin": {
          if (node.op === "&&") return evalExpr(node.left, scope) && evalExpr(node.right, scope);
          if (node.op === "||") return evalExpr(node.left, scope) || evalExpr(node.right, scope);
          if (node.op === "??") {
            const l = evalExpr(node.left, scope);
            return l !== null && l !== undefined ? l : evalExpr(node.right, scope);
          }
          const a = evalExpr(node.left, scope);
          const b = evalExpr(node.right, scope);
          switch (node.op) {
            case "+": return a + b;
            case "-": return a - b;
            case "*": return a * b;
            case "/": return a / b;
            case "%": return a % b;
            case "**": return a ** b;
            case "===": return a === b;
            case "!==": return a !== b;
            case "==": return a == b;
            case "!=": return a != b;
            case "<": return a < b;
            case "<=": return a <= b;
            case ">": return a > b;
            case ">=": return a >= b;
          }
          return undefined;
        }
        case "ternary":
          return evalExpr(node.cond, scope) ? evalExpr(node.a, scope) : evalExpr(node.b, scope);
        case "assign": {
          const rhs = evalExpr(node.right, scope);
          if (node.left.k === "id") {
            const cur = lookup(scope, node.left.name);
            const val = node.op === "=" ? rhs : node.op === "+=" ? cur + rhs : node.op === "-=" ? cur - rhs : node.op === "*=" ? cur * rhs : cur / rhs;
            return assignVar(scope, node.left.name, val);
          }
          if (node.left.k === "member") {
            const obj = evalExpr(node.left.obj, scope);
            const key = node.left.computed ? evalExpr(node.left.prop, scope) : node.left.prop;
            if (obj != null && key !== "__proto__" && key !== "constructor" && key !== "prototype") {
              obj[key] = rhs;
            }
            return rhs;
          }
          return rhs;
        }
        case "update": {
          if (node.arg.k === "id") {
            const cur = Number(lookup(scope, node.arg.name)) || 0;
            assignVar(scope, node.arg.name, node.op === "++" ? cur + 1 : cur - 1);
            return cur;
          }
          return 0;
        }
        case "member": {
          const obj = evalExpr(node.obj, scope);
          const key = node.computed ? evalExpr(node.prop, scope) : node.prop;
          if (obj == null) throw new TypeError(`Cannot read properties of ${obj} (reading '${key}')`);
          if (key === "__proto__" || key === "constructor" || key === "prototype") return undefined;
          return obj[key];
        }
        case "new": {
          const args = node.args.map(a => evalExpr(a, scope));
          if (node.callee.k === "id" && node.callee.name === "Error") return new Error(String(args[0] ?? ""));
          const fn = evalExpr(node.callee, scope);
          return typeof fn === "function" ? fn(...args) : {};
        }
        case "call": {
          const args = node.args.map(a => evalExpr(a, scope));
          if (node.callee.k === "member") {
            const obj = evalExpr(node.callee.obj, scope);
            const key = node.callee.computed ? evalExpr(node.callee.prop, scope) : node.callee.prop;
            if (obj == null || key === "__proto__" || key === "constructor" || key === "prototype") {
              throw new TypeError(`Cannot call method '${key}' on ${obj}`);
            }
            const fn = obj[key];
            if (typeof fn !== "function") throw new TypeError(`${String(key)} is not a function`);
            return fn.apply(obj, args);
          }
          const fn = evalExpr(node.callee, scope);
          if (typeof fn !== "function") throw new TypeError("Target is not a function");
          return fn(...args);
        }
      }
      return undefined;
    }

    let lastVal;
    for (const st of ast.body) {
      const target = st.k === "export" ? st.stmt : st;
      if (target?.k === "fn" && target.name) {
        const fn = makeClosure(target, rootScope);
        rootScope.vars[target.name] = fn;
        if (st.k === "export") exportsObj[target.name] = fn;
      }
    }
    for (const st of ast.body) {
      const r = evalStmt(st, rootScope);
      if (r && Object.hasOwn(r, "exprVal")) lastVal = r.exprVal;
    }
    return { logs, exports: exportsObj, lastVal };
  }

  // =========================================================================
  // CSP-SAFE ZERO-EVAL SANDBOXED PYTHON INTERPRETER
  // =========================================================================
  class PyFloat {
    constructor(v) { this.v = Number(v); }
    valueOf() { return this.v; }
    toJSON() { return this.v; }
    toString() { return Number.isInteger(this.v) ? this.v.toFixed(1) : String(this.v); }
  }

  function isPyFloat(v) { return v instanceof PyFloat; }
  function unwrapPy(v) { return v instanceof PyFloat ? v.v : v; }

  function pyJsonDumps(val, indent = null) {
    const clean = v => {
      if (v instanceof PyFloat) return v.v;
      if (Array.isArray(v)) return v.map(clean);
      if (v && typeof v === "object") {
        const o = {};
        for (const [k, x] of Object.entries(v)) o[k] = clean(x);
        return o;
      }
      return v;
    };
    const obj = clean(val);
    if (indent != null && indent !== false) {
      return JSON.stringify(obj, null, Number(indent) || 2);
    }
    const fmt = x => {
      if (x === null || x === undefined) return "null";
      if (typeof x === "boolean" || typeof x === "number") return String(x);
      if (typeof x === "string") return JSON.stringify(x);
      if (Array.isArray(x)) return "[" + x.map(fmt).join(", ") + "]";
      if (typeof x === "object") {
        return "{" + Object.entries(x).map(([k, v]) => `${JSON.stringify(k)}: ${fmt(v)}`).join(", ") + "}";
      }
      return JSON.stringify(x);
    };
    return fmt(obj);
  }

  function fmtPyVal(v, nested = false) {
    if (v === true) return "True";
    if (v === false) return "False";
    if (v === null || v === undefined) return "None";
    if (v instanceof PyFloat) return v.toString();
    if (typeof v === "string") {
      if (!nested) return v;
      return "'" + v.replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
    }
    if (Array.isArray(v)) {
      return "[" + v.map(x => fmtPyVal(x, true)).join(", ") + "]";
    }
    if (typeof v === "object") {
      return "{" + Object.entries(v).map(([k, x]) => `${fmtPyVal(k, true)}: ${fmtPyVal(x, true)}`).join(", ") + "}";
    }
    return String(v);
  }

  function splitPySemicolons(line) {
    const out = [];
    let cur = "";
    let depth = 0;
    let q = "";
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        cur += ch;
        if (ch === "\\" && i + 1 < line.length) { cur += line[++i]; continue; }
        if (ch === q) q = "";
        continue;
      }
      if (ch === "#") break;
      if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
      if ("([{".includes(ch)) { depth++; cur += ch; continue; }
      if (")]}".includes(ch)) { depth = Math.max(0, depth - 1); cur += ch; continue; }
      if (ch === ";" && depth === 0) {
        if (cur.trim()) out.push(cur.trim());
        cur = "";
        continue;
      }
      cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function tokenizePyExpr(src) {
    const tokens = [];
    let i = 0;
    const len = src.length;
    const PY_KW = new Set(["True", "False", "None", "and", "or", "not", "is", "in", "if", "else", "for"]);
    while (i < len) {
      const ch = src[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === "#") break;
      if ((ch === "f" || ch === "F") && (src[i + 1] === '"' || src[i + 1] === "'")) {
        const q = src[i + 1];
        i += 2;
        let s = "";
        while (i < len && src[i] !== q) {
          if (src[i] === "\\" && i + 1 < len) { s += src[i + 1] === "n" ? "\n" : src[i + 1]; i += 2; }
          else s += src[i++];
        }
        if (src[i] === q) i++;
        tokens.push({ type: "fstr", val: s });
        continue;
      }
      if (ch === '"' || ch === "'") {
        const q = ch;
        i++;
        let s = "";
        while (i < len && src[i] !== q) {
          if (src[i] === "\\" && i + 1 < len) { s += src[i + 1] === "n" ? "\n" : src[i + 1]; i += 2; }
          else s += src[i++];
        }
        if (src[i] === q) i++;
        tokens.push({ type: "str", val: s });
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let num = "";
        while (i < len && /[0-9._]/.test(src[i])) num += src[i++];
        const clean = num.replaceAll("_", "");
        tokens.push({ type: "num", val: clean.includes(".") ? new PyFloat(Number(clean)) : Number(clean) });
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let id = "";
        while (i < len && /[A-Za-z0-9_]/.test(src[i])) id += src[i++];
        tokens.push({ type: PY_KW.has(id) ? "kw" : "id", val: id });
        continue;
      }
      const two = src.slice(i, i + 2);
      if (["==", "!=", "<=", ">=", "//", "**"].includes(two)) {
        tokens.push({ type: "op", val: two });
        i += 2;
        continue;
      }
      if ("+-*/%<>=".includes(ch)) { tokens.push({ type: "op", val: ch }); i++; continue; }
      if ("()[]{},:.".includes(ch)) { tokens.push({ type: "punc", val: ch }); i++; continue; }
      i++;
    }
    return tokens;
  }

  function evalPyTokens(tokens, scope, callHelper) {
    let pos = 0;
    const peek = (o = 0) => tokens[pos + o];
    const eat = (type, val) => {
      const t = tokens[pos];
      if (!t || (type && t.type !== type) || (val !== undefined && t.val !== val)) return null;
      pos++;
      return t;
    };

    function parseTernary() {
      const val = parseOr();
      if (eat("kw", "if")) {
        const cond = parseOr();
        eat("kw", "else");
        const alt = parseTernary();
        return pyTruthy(cond) ? val : alt;
      }
      return val;
    }
    function parseOr() {
      let left = parseAnd();
      while (eat("kw", "or")) {
        const right = parseAnd();
        left = pyTruthy(left) ? left : right;
      }
      return left;
    }
    function parseAnd() {
      let left = parseNot();
      while (eat("kw", "and")) {
        const right = parseNot();
        left = pyTruthy(left) ? right : left;
      }
      return left;
    }
    function parseNot() {
      if (eat("kw", "not")) return !pyTruthy(parseNot());
      return parseCmp();
    }
    function parseCmp() {
      let left = parseAdd();
      while (peek()) {
        if (peek().type === "op" && ["==", "!=", "<", "<=", ">", ">="].includes(peek().val)) {
          const op = tokens[pos++].val;
          const right = parseAdd();
          if (op === "==") left = pyEqual(left, right);
          else if (op === "!=") left = !pyEqual(left, right);
          else if (op === "<") left = unwrapPy(left) < unwrapPy(right);
          else if (op === "<=") left = unwrapPy(left) <= unwrapPy(right);
          else if (op === ">") left = unwrapPy(left) > unwrapPy(right);
          else if (op === ">=") left = unwrapPy(left) >= unwrapPy(right);
        } else if (peek().type === "kw" && peek().val === "is") {
          pos++;
          const neg = !!eat("kw", "not");
          const right = parseAdd();
          left = neg ? unwrapPy(left) !== unwrapPy(right) : unwrapPy(left) === unwrapPy(right);
        } else if (peek().type === "kw" && peek().val === "in") {
          pos++;
          const right = parseAdd();
          const lv = unwrapPy(left);
          left = Array.isArray(right) || typeof right === "string" ? right.includes(lv) : (right && typeof right === "object" ? Object.hasOwn(right, lv) : false);
        } else if (peek().type === "kw" && peek().val === "not" && peek(1)?.val === "in") {
          pos += 2;
          const right = parseAdd();
          const lv = unwrapPy(left);
          left = !(Array.isArray(right) || typeof right === "string" ? right.includes(lv) : (right && typeof right === "object" ? Object.hasOwn(right, lv) : false));
        } else break;
      }
      return left;
    }
    function parseAdd() {
      let left = parseMul();
      while (peek()?.type === "op" && (peek().val === "+" || peek().val === "-")) {
        const op = tokens[pos++].val;
        const right = parseMul();
        const fl = isPyFloat(left) || isPyFloat(right);
        if (op === "+") {
          if (Array.isArray(left) && Array.isArray(right)) left = [...left, ...right];
          else if (typeof left === "string" || typeof right === "string") left = String(left) + String(right);
          else { const r = unwrapPy(left) + unwrapPy(right); left = fl ? new PyFloat(r) : r; }
        } else {
          const r = unwrapPy(left) - unwrapPy(right);
          left = fl ? new PyFloat(r) : r;
        }
      }
      return left;
    }
    function parseMul() {
      let left = parseUnary();
      while (peek()?.type === "op" && ["*", "/", "//", "%"].includes(peek().val)) {
        const op = tokens[pos++].val;
        const right = parseUnary();
        const fl = isPyFloat(left) || isPyFloat(right);
        if (op === "*") {
          if (typeof left === "string") left = left.repeat(Math.max(0, Math.min(200, unwrapPy(right))));
          else { const r = unwrapPy(left) * unwrapPy(right); left = fl ? new PyFloat(r) : r; }
        } else if (op === "/") {
          left = new PyFloat(unwrapPy(left) / unwrapPy(right));
        } else if (op === "//") {
          const r = Math.floor(unwrapPy(left) / unwrapPy(right));
          left = fl ? new PyFloat(r) : r;
        } else {
          const r = unwrapPy(left) % unwrapPy(right);
          left = fl ? new PyFloat(r) : r;
        }
      }
      return left;
    }
    function parseUnary() {
      if (eat("op", "-")) {
        const v = parseUnary();
        return isPyFloat(v) ? new PyFloat(-v.v) : -v;
      }
      if (eat("op", "+")) {
        const v = parseUnary();
        return isPyFloat(v) ? new PyFloat(+v.v) : +v;
      }
      let base = parsePostfix();
      if (eat("op", "**")) {
        const exp = parseUnary();
        const fl = isPyFloat(base) || isPyFloat(exp);
        const r = unwrapPy(base) ** unwrapPy(exp);
        base = fl ? new PyFloat(r) : r;
      }
      return base;
    }
    function parsePostfix() {
      let val = parseAtom();
      while (peek()) {
        if (eat("punc", ".")) {
          const prop = tokens[pos++]?.val;
          if (eat("punc", "(")) {
            const args = [];
            while (peek() && !(peek().type === "punc" && peek().val === ")")) {
              if (peek().type === "id" && peek(1)?.type === "op" && peek(1).val === "=") {
                pos += 2;
                args.push(parseTernary());
              } else {
                args.push(parseTernary());
              }
              eat("punc", ",");
            }
            eat("punc", ")");
            if (val && typeof val === "object" && typeof val[prop] === "function" && Object.hasOwn(val, prop)) {
              val = val[prop](...args);
            } else {
              val = callPyMethod(val, prop, args);
            }
          } else {
            val = val != null ? val[prop] : undefined;
          }
        } else if (eat("punc", "[")) {
          const idx = unwrapPy(parseTernary());
          eat("punc", "]");
          if (Array.isArray(val) && typeof idx === "number" && idx < 0) val = val[val.length + idx];
          else if (typeof val === "string" && typeof idx === "number" && idx < 0) val = val[val.length + idx];
          else val = val != null ? val[idx] : undefined;
        } else if (eat("punc", "(")) {
          const args = [];
          while (peek() && !(peek().type === "punc" && peek().val === ")")) {
            if (peek().type === "id" && peek(1)?.type === "op" && peek(1).val === "=") {
              pos += 2;
              args.push(parseTernary());
            } else {
              args.push(parseTernary());
            }
            eat("punc", ",");
          }
          eat("punc", ")");
          val = callHelper(val, args);
        } else break;
      }
      return val;
    }
    function parseAtom() {
      const t = peek();
      if (!t) return undefined;
      if (t.type === "num" || t.type === "str") { pos++; return t.val; }
      if (t.type === "fstr") {
        pos++;
        return t.val.replace(/\{([^}]+)\}/g, (_, inner) => fmtPyVal(evalPyExpr(inner, scope, callHelper), false));
      }
      if (t.type === "kw") {
        pos++;
        if (t.val === "True") return true;
        if (t.val === "False") return false;
        if (t.val === "None") return null;
      }
      if (t.type === "id") {
        pos++;
        return lookupPy(scope, t.val);
      }
      if (eat("punc", "(")) {
        if (eat("punc", ")")) return [];
        const first = parseTernary();
        if (eat("punc", ",")) {
          const tup = [first];
          while (peek() && !(peek().type === "punc" && peek().val === ")")) {
            tup.push(parseTernary());
            eat("punc", ",");
          }
          eat("punc", ")");
          return tup;
        }
        eat("punc", ")");
        return first;
      }
      if (eat("punc", "[")) {
        if (eat("punc", "]")) return [];
        // Scan ahead at bracket depth 0 to detect Python list comprehension: [expr for var in iter (if cond)?]
        let depth = 0, scan = pos, forIdx = -1, closeIdx = -1;
        while (scan < tokens.length) {
          const tk = tokens[scan];
          if (tk.type === "punc" && ["(", "[", "{"].includes(tk.val)) depth++;
          else if (tk.type === "punc" && [")", "]", "}"].includes(tk.val)) {
            if (depth === 0 && tk.val === "]") { closeIdx = scan; break; }
            depth--;
          } else if (depth === 0 && tk.type === "kw" && tk.val === "for" && forIdx < 0) {
            forIdx = scan;
          }
          scan++;
        }
        if (forIdx > pos && closeIdx > forIdx) {
          const exprTokens = tokens.slice(pos, forIdx);
          // Parse target variable(s) between `for` and `in`
          let k = forIdx + 1;
          const varNames = [];
          while (k < closeIdx && !(tokens[k].type === "kw" && tokens[k].val === "in")) {
            if (tokens[k].type === "id") varNames.push(tokens[k].val);
            k++;
          }
          if (k < closeIdx && tokens[k].type === "kw" && tokens[k].val === "in") k++;
          // Split iterable and optional top-level `if` clause
          let ifIdx = -1, d2 = 0;
          for (let j = k; j < closeIdx; j++) {
            const tk = tokens[j];
            if (tk.type === "punc" && ["(", "[", "{"].includes(tk.val)) d2++;
            else if (tk.type === "punc" && [")", "]", "}"].includes(tk.val)) d2--;
            else if (d2 === 0 && tk.type === "kw" && tk.val === "if") { ifIdx = j; break; }
          }
          const iterTokens = tokens.slice(k, ifIdx >= 0 ? ifIdx : closeIdx);
          const condTokens = ifIdx >= 0 ? tokens.slice(ifIdx + 1, closeIdx) : null;
          pos = closeIdx + 1;

          const iterVal = evalPyTokens(iterTokens, scope, callHelper);
          const items = Array.isArray(iterVal)
            ? iterVal
            : typeof iterVal === "string"
              ? [...iterVal]
              : (iterVal && typeof iterVal === "object" ? Object.keys(iterVal) : []);
          const out = [];
          for (let idx = 0; idx < items.length && idx < 1000; idx++) {
            const item = items[idx];
            const childVars = {};
            if (varNames.length > 1 && Array.isArray(item)) {
              varNames.forEach((vn, vi) => { childVars[vn] = item[vi]; });
            } else if (varNames.length) {
              childVars[varNames[0]] = item;
            }
            const childScope = { parent: scope, vars: childVars };
            if (condTokens && !pyTruthy(evalPyTokens(condTokens, childScope, callHelper))) continue;
            out.push(evalPyTokens(exprTokens, childScope, callHelper));
          }
          return out;
        }
        const arr = [];
        while (peek() && !(peek().type === "punc" && peek().val === "]")) {
          arr.push(parseTernary());
          eat("punc", ",");
        }
        eat("punc", "]");
        return arr;
      }
      if (eat("punc", "{")) {
        const obj = {};
        while (peek() && !(peek().type === "punc" && peek().val === "}")) {
          const k = unwrapPy(parseTernary());
          eat("punc", ":");
          const v = parseTernary();
          obj[k] = v;
          eat("punc", ",");
        }
        eat("punc", "}");
        return obj;
      }
      pos++;
      return undefined;
    }

    return parseTernary();
  }

  function evalPyExpr(src, scope, callHelper) {
    return evalPyTokens(tokenizePyExpr(src), scope, callHelper);
  }

  function pyTruthy(v) {
    if (v instanceof PyFloat) return v.v !== 0;
    if (v == null || v === false || v === 0 || v === "") return false;
    if (Array.isArray(v)) return v.length > 0;
    if (typeof v === "object") return Object.keys(v).length > 0;
    return true;
  }

  function pyEqual(a, b) {
    const ua = unwrapPy(a);
    const ub = unwrapPy(b);
    if (ua === ub) return true;
    if (typeof ua === "object" && typeof ub === "object" && ua && ub) {
      return pyJsonDumps(ua) === pyJsonDumps(ub);
    }
    return false;
  }

  function lookupPy(scope, name) {
    let s = scope;
    while (s) {
      if (Object.hasOwn(s.vars, name)) return s.vars[name];
      s = s.parent;
    }
    return undefined;
  }

  function callPyMethod(obj, prop, args) {
    if (typeof obj === "string") {
      if (prop === "strip") return obj.trim();
      if (prop === "lstrip") return obj.trimStart();
      if (prop === "rstrip") return obj.trimEnd();
      if (prop === "lower") return obj.toLowerCase();
      if (prop === "upper") return obj.toUpperCase();
      if (prop === "title") return obj.replace(/\b\w/g, c => c.toUpperCase());
      if (prop === "replace") return obj.replaceAll(String(args[0] ?? ""), String(args[1] ?? ""));
      if (prop === "split") return args.length ? obj.split(String(args[0])) : obj.trim().split(/\s+/).filter(Boolean);
      if (prop === "join") return (Array.isArray(args[0]) ? args[0] : []).map(x => fmtPyVal(x, false)).join(obj);
      if (prop === "startswith") return obj.startsWith(String(args[0] ?? ""));
      if (prop === "endswith") return obj.endsWith(String(args[0] ?? ""));
      if (prop === "count") return obj.split(String(args[0] ?? "")).length - 1;
    }
    if (Array.isArray(obj)) {
      if (prop === "append") { obj.push(args[0]); return null; }
      if (prop === "extend") { if (Array.isArray(args[0])) obj.push(...args[0]); return null; }
      if (prop === "pop") return obj.pop();
      if (prop === "copy") return [...obj];
      if (prop === "reverse") { obj.reverse(); return null; }
    }
    if (obj && typeof obj === "object" && !(obj instanceof PyFloat)) {
      if (prop === "get") return Object.hasOwn(obj, args[0]) ? obj[args[0]] : (args[1] ?? null);
      if (prop === "keys") return Object.keys(obj);
      if (prop === "values") return Object.values(obj);
      if (prop === "items") return Object.entries(obj);
      if (prop === "update" && args[0] && typeof args[0] === "object") { Object.assign(obj, args[0]); return null; }
      if (prop === "copy") return { ...obj };
    }
    throw new TypeError(`AttributeError: object has no attribute '${prop}'`);
  }

  function buildPyStdModules(cwdPosix) {
    const d = ensureDevEnv();
    return {
      math: {
        pi: new PyFloat(Math.PI),
        e: new PyFloat(Math.E),
        tau: new PyFloat(Math.PI * 2),
        inf: new PyFloat(Infinity),
        sqrt: x => new PyFloat(Math.sqrt(unwrapPy(x))),
        floor: x => Math.floor(unwrapPy(x)),
        ceil: x => Math.ceil(unwrapPy(x)),
        fabs: x => new PyFloat(Math.abs(unwrapPy(x))),
        pow: (a, b) => new PyFloat(Math.pow(unwrapPy(a), unwrapPy(b))),
        sin: x => new PyFloat(Math.sin(unwrapPy(x))),
        cos: x => new PyFloat(Math.cos(unwrapPy(x))),
        tan: x => new PyFloat(Math.tan(unwrapPy(x))),
        log: (x, b) => new PyFloat(b !== undefined ? Math.log(unwrapPy(x)) / Math.log(unwrapPy(b)) : Math.log(unwrapPy(x))),
        log10: x => new PyFloat(Math.log10(unwrapPy(x))),
        gcd: (a, b) => { a = Math.abs(unwrapPy(a)); b = Math.abs(unwrapPy(b)); while (b) { [a, b] = [b, a % b]; } return a; },
        factorial: n => { let r = 1; for (let k = 2; k <= Math.min(20, unwrapPy(n)); k++) r *= k; return r; }
      },
      json: {
        dumps: (v, indent) => pyJsonDumps(v, indent),
        loads: s => JSON.parse(String(s))
      },
      os: {
        name: "posix",
        sep: "/",
        getcwd: () => cwdPosix || HOME_POSIX,
        listdir: p => (listDir(p || cwdPosix || HOME_POSIX, false, cwdPosix || HOME_POSIX) || []).map(x => x.name),
        environ: { HOME: HOME_POSIX, USER: "guest", SHELL: "/bin/zsh", PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin" },
        path: {
          join: (...a) => a.map(String).join("/").replace(/\/+/g, "/"),
          basename: p => baseNameOf(String(p)),
          dirname: p => parentDirOf(String(p)),
          exists: p => !!resolvePath(String(p), cwdPosix || HOME_POSIX)
        }
      },
      sys: {
        version: `${d.python.version} (main, MacDeck arm64)`,
        platform: "darwin",
        executable: d.python.activeVenv ? `${d.python.activeVenv}/bin/python3` : "/opt/homebrew/bin/python3",
        argv: ["-c"],
        path: [cwdPosix || HOME_POSIX, "/opt/homebrew/lib/python3.12/site-packages"]
      }
    };
  }

  function runSandboxedPy(src, extraVars = {}, moduleResolver = null, cwdPosix = HOME_POSIX) {
    const logs = [];
    const lines = String(src ?? "").replace(/\r\n/g, "\n").split("\n");
    const stdMods = buildPyStdModules(cwdPosix);
    // Merge multiline bracketed expressions, strip docstrings/comments, & split inline `;` statements
    const stmts = [];
    let i = 0;
    while (i < lines.length) {
      let raw = lines[i];
      const trimmed = raw.trim();
      if (!trimmed || trimmed.startsWith("#")) { i++; continue; }
      if (trimmed.startsWith('"""') || trimmed.startsWith("'''")) {
        const q3 = trimmed.slice(0, 3);
        if (trimmed.length >= 6 && trimmed.endsWith(q3)) { i++; continue; }
        i++;
        while (i < lines.length && !lines[i].includes(q3)) i++;
        i++;
        continue;
      }
      const indent = raw.match(/^\s*/)[0].length;
      let text = trimmed;
      let balance = bracketBalance(text);
      while (balance > 0 && i + 1 < lines.length) {
        i++;
        const nextLine = lines[i].trim();
        if (nextLine && !nextLine.startsWith("#")) text += " " + nextLine;
        balance = bracketBalance(text);
      }
      const pieces = splitPySemicolons(text);
      for (const piece of pieces) {
        stmts.push({ indent, text: piece, lineNo: i + 1 });
      }
      i++;
    }

    function bracketBalance(s) {
      let b = 0, q = "";
      for (let k = 0; k < s.length; k++) {
        const c = s[k];
        if (q) { if (c === q && s[k - 1] !== "\\") q = ""; continue; }
        if (c === '"' || c === "'") { q = c; continue; }
        if (c === "#") break;
        if ("([{".includes(c)) b++;
        else if (")]}".includes(c)) b--;
      }
      return b;
    }

    const pyBuiltins = {
      print: (...a) => { logs.push(a.map(x => fmtPyVal(x, false)).join(" ")); return null; },
      max: (...a) => {
        const arr = a.length === 1 && Array.isArray(a[0]) ? a[0] : a;
        const fl = arr.some(isPyFloat);
        const r = Math.max(...arr.map(unwrapPy));
        return fl ? new PyFloat(r) : r;
      },
      min: (...a) => {
        const arr = a.length === 1 && Array.isArray(a[0]) ? a[0] : a;
        const fl = arr.some(isPyFloat);
        const r = Math.min(...arr.map(unwrapPy));
        return fl ? new PyFloat(r) : r;
      },
      abs: x => isPyFloat(x) ? new PyFloat(Math.abs(x.v)) : Math.abs(unwrapPy(x)),
      round: (x, ndigits) => {
        const num = unwrapPy(x);
        if (ndigits === undefined) return Math.round(num);
        const r = Number(num.toFixed(unwrapPy(ndigits)));
        return isPyFloat(x) || !Number.isInteger(num) ? new PyFloat(r) : r;
      },
      len: x => (x == null ? 0 : Array.isArray(x) || typeof x === "string" ? x.length : Object.keys(x).length),
      int: x => parseInt(unwrapPy(x), 10),
      float: x => new PyFloat(Number(unwrapPy(x))),
      str: x => fmtPyVal(x, false),
      bool: x => pyTruthy(x),
      list: x => {
        if (x === undefined) return [];
        if (Array.isArray(x)) return [...x];
        if (typeof x === "string") return [...x];
        if (x && typeof x === "object") return Object.keys(x);
        return [x];
      },
      dict: x => {
        if (x === undefined) return {};
        if (Array.isArray(x)) return Object.fromEntries(x);
        if (x && typeof x === "object") return { ...x };
        return {};
      },
      tuple: x => (x === undefined ? [] : Array.isArray(x) ? [...x] : typeof x === "string" ? [...x] : Object.keys(x || {})),
      set: x => [...new Set(Array.isArray(x) ? x : typeof x === "string" ? [...x] : Object.keys(x || {}))],
      sum: arr => {
        if (!Array.isArray(arr)) return 0;
        const fl = arr.some(isPyFloat);
        const r = arr.reduce((a, b) => unwrapPy(a) + unwrapPy(b), 0);
        return fl ? new PyFloat(r) : r;
      },
      range: (a, b, step = 1) => {
        const start = b === undefined ? 0 : unwrapPy(a);
        const end = b === undefined ? unwrapPy(a) : unwrapPy(b);
        const stp = unwrapPy(step) || 1;
        const out = [];
        for (let k = start; stp > 0 ? k < end : k > end; k += stp) {
          out.push(k);
          if (out.length >= 1000) break;
        }
        return out;
      },
      sorted: (arr, rev = false) => {
        const copy = Array.isArray(arr) ? [...arr] : (typeof arr === "string" ? [...arr] : Object.keys(arr || {}));
        copy.sort((a, b) => {
          const ua = unwrapPy(a), ub = unwrapPy(b);
          return ua < ub ? -1 : ua > ub ? 1 : 0;
        });
        if (rev) copy.reverse();
        return copy;
      },
      reversed: arr => (Array.isArray(arr) ? [...arr].reverse() : [...String(arr ?? "")].reverse()),
      enumerate: (arr, start = 0) => (Array.isArray(arr) ? arr : [...String(arr ?? "")]).map((v, idx) => [unwrapPy(start) + idx, v]),
      zip: (a, b) => {
        const aa = Array.isArray(a) ? a : [];
        const bb = Array.isArray(b) ? b : [];
        const n = Math.min(aa.length, bb.length);
        const out = [];
        for (let k = 0; k < n; k++) out.push([aa[k], bb[k]]);
        return out;
      },
      any: arr => (Array.isArray(arr) ? arr.some(pyTruthy) : false),
      all: arr => (Array.isArray(arr) ? arr.every(pyTruthy) : true),
      type: x => {
        if (x === null) return "<class 'NoneType'>";
        if (typeof x === "boolean") return "<class 'bool'>";
        if (isPyFloat(x)) return "<class 'float'>";
        if (typeof x === "number") return Number.isInteger(x) ? "<class 'int'>" : "<class 'float'>";
        if (typeof x === "string") return "<class 'str'>";
        if (Array.isArray(x)) return "<class 'list'>";
        return "<class 'dict'>";
      }
    };

    const rootScope = { parent: null, vars: { ...pyBuiltins, ...extraVars } };
    let steps = 0;

    function callPyFn(fn, args) {
      if (typeof fn === "function") return fn(...args);
      throw new TypeError("TypeError: object is not callable");
    }

    function execBlock(block, scope) {
      let idx = 0;
      while (idx < block.length) {
        if (++steps > 5000) throw new Error("RuntimeError: execution limit exceeded");
        const st = block[idx];
        const txt = st.text;

        // from mod import a, b
        const impMatch = txt.match(/^from\s+([\w.]+)\s+import\s+(.+)$/);
        if (impMatch) {
          const modName = impMatch[1];
          const mod = (typeof moduleResolver === "function" ? moduleResolver(modName) : null) || stdMods[modName] || {};
          for (const item of impMatch[2].split(",")) {
            const parts = item.trim().split(/\s+as\s+/);
            const name = parts[0];
            const alias = parts[1] || name;
            if (Object.hasOwn(mod, name)) scope.vars[alias] = mod[name];
          }
          idx++;
          continue;
        }
        // import math, json as j, os, sys
        if (txt.startsWith("import ")) {
          const mods = txt.slice(7).split(",");
          for (const entry of mods) {
            const parts = entry.trim().split(/\s+as\s+/);
            const modName = parts[0];
            const alias = parts[1] || modName;
            if (Object.hasOwn(stdMods, modName)) {
              scope.vars[alias] = stdMods[modName];
            } else if (typeof moduleResolver === "function") {
              const resolved = moduleResolver(modName);
              if (resolved) scope.vars[alias] = resolved;
            }
          }
          idx++;
          continue;
        }

        // def name(params) -> ret:
        const defMatch = txt.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(?:->\s*[^:]+)?:\s*$/);
        if (defMatch) {
          const fnName = defMatch[1];
          const params = defMatch[2].split(",").map(p => p.trim()).filter(Boolean).map(p => {
            const [lhs, defVal] = p.split("=");
            const pname = lhs.split(":")[0].trim();
            return { name: pname, defExpr: defVal ? defVal.trim() : null };
          });
          const body = [];
          idx++;
          while (idx < block.length && block[idx].indent > st.indent) body.push(block[idx++]);
          scope.vars[fnName] = function (...args) {
            const fnScope = { parent: scope, vars: {} };
            for (let pi = 0; pi < params.length; pi++) {
              fnScope.vars[params[pi].name] = args[pi] !== undefined
                ? args[pi]
                : (params[pi].defExpr ? evalPyExpr(params[pi].defExpr, fnScope, callPyFn) : undefined);
            }
            const res = execBlock(body, fnScope);
            return res?.ret ? res.val : null;
          };
          continue;
        }

        // for var in iter:
        const forMatch = txt.match(/^for\s+([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s+in\s+(.+):$/);
        if (forMatch) {
          const vnames = forMatch[1].split(",").map(s => s.trim());
          const iterExpr = forMatch[2];
          const body = [];
          idx++;
          while (idx < block.length && block[idx].indent > st.indent) body.push(block[idx++]);
          const iterVal = evalPyExpr(iterExpr, scope, callPyFn);
          const arr = Array.isArray(iterVal) ? iterVal : typeof iterVal === "string" ? [...iterVal] : Object.keys(iterVal || {});
          for (let k = 0; k < arr.length && k < 1000; k++) {
            const item = arr[k];
            if (vnames.length > 1 && Array.isArray(item)) vnames.forEach((vn, vi) => { scope.vars[vn] = item[vi]; });
            else scope.vars[vnames[0]] = item;
            const r = execBlock(body, scope);
            if (r?.ret) return r;
          }
          continue;
        }

        // if / elif / else
        const ifMatch = txt.match(/^if\s+(.+):$/);
        if (ifMatch) {
          const branches = [];
          const cond = ifMatch[1];
          const body = [];
          idx++;
          while (idx < block.length && block[idx].indent > st.indent) body.push(block[idx++]);
          branches.push({ cond, body });
          while (idx < block.length && block[idx].indent === st.indent && /^(?:elif\s+.+|else):$/.test(block[idx].text)) {
            const h = block[idx].text;
            const c = h === "else:" ? null : h.slice(5, -1).trim();
            const b = [];
            idx++;
            while (idx < block.length && block[idx].indent > st.indent) b.push(block[idx++]);
            branches.push({ cond: c, body: b });
          }
          for (const br of branches) {
            if (br.cond === null || pyTruthy(evalPyExpr(br.cond, scope, callPyFn))) {
              const r = execBlock(br.body, scope);
              if (r?.ret) return r;
              break;
            }
          }
          continue;
        }

        // return
        if (txt === "return" || txt.startsWith("return ")) {
          const expr = txt.slice(6).trim();
          return { ret: true, val: expr ? evalPyExpr(expr, scope, callPyFn) : null };
        }

        // assert
        if (txt.startsWith("assert ")) {
          const expr = txt.slice(7).trim();
          const okVal = evalPyExpr(expr, scope, callPyFn);
          if (!pyTruthy(okVal)) {
            const cmpM = expr.match(/^(.+?)\s*(==|!=|is|<=|>=|<|>)\s*(.+)$/);
            if (cmpM) {
              const lv = evalPyExpr(cmpM[1], scope, callPyFn);
              const rv = evalPyExpr(cmpM[3], scope, callPyFn);
              throw new Error(`AssertionError: assert ${fmtPyVal(lv, true)} ${cmpM[2]} ${fmtPyVal(rv, true)}`);
            }
            throw new Error(`AssertionError: assert ${expr}`);
          }
          idx++;
          continue;
        }

        // assignment: name [: type] = expr
        const assignM = txt.match(/^([A-Za-z_]\w*)(?:\s*:\s*[^=]+)?\s*=\s*(.+)$/);
        if (assignM && !txt.startsWith("==") && !/^[A-Za-z_]\w*\s*==/.test(txt)) {
          scope.vars[assignM[1]] = evalPyExpr(assignM[2], scope, callPyFn);
          idx++;
          continue;
        }

        // expression statement
        evalPyExpr(txt, scope, callPyFn);
        idx++;
      }
      return null;
    }

    execBlock(stmts, rootScope);
    return { logs, vars: rootScope.vars };
  }

  // =========================================================================
  // REAL PROJECT TEST SUITES (Vitest / Pytest)
  // =========================================================================
  function evaluateMacdeckWebExports() {
    const utilsSrc = readFile("/Users/guest/projects/macdeck-web/src/utils.js");
    if (utilsSrc == null) return { error: "Cannot find /Users/guest/projects/macdeck-web/src/utils.js" };
    try {
      const res = runSandboxedJs(utilsSrc);
      return { exports: res.exports };
    } catch (e) {
      return { error: e.message || String(e) };
    }
  }

  function runVitestSuite(isPiped = false) {
    const t0 = Date.now();
    const utilsRes = evaluateMacdeckWebExports();
    const testSrc = readFile("/Users/guest/projects/macdeck-web/tests/app.test.js");
    if (utilsRes.error) {
      return cmdFail(`FAIL  tests/app.test.js\n  ${utilsRes.error}`, 1, "", isPiped);
    }
    if (testSrc == null) {
      return cmdFail("No test files found matching tests/*.test.js", 1, "", isPiped);
    }

    const results = [];
    let currentSuite = "tests/app.test.js";
    const describe = (name, fn) => {
      currentSuite = name;
      fn();
    };
    const it = (name, fn) => {
      try {
        fn();
        results.push({ suite: currentSuite, name, ok: true });
      } catch (e) {
        results.push({ suite: currentSuite, name, ok: false, error: e.message || String(e), expected: e.expected, received: e.received });
      }
    };
    const expect = actual => ({
      toBe: expected => {
        if (actual !== expected) {
          const err = new Error(`expected ${JSON.stringify(actual)} to be ${JSON.stringify(expected)}`);
          err.expected = expected;
          err.received = actual;
          throw err;
        }
      },
      toEqual: expected => {
        if (JSON.stringify(actual) !== JSON.stringify(expected)) {
          const err = new Error(`expected ${JSON.stringify(actual)} to equal ${JSON.stringify(expected)}`);
          err.expected = expected;
          err.received = actual;
          throw err;
        }
      },
      toBeCloseTo: (expected, prec = 2) => {
        if (Math.abs(actual - expected) >= Math.pow(10, -prec) / 2) {
          const err = new Error(`expected ${actual} to be close to ${expected}`);
          err.expected = expected;
          err.received = actual;
          throw err;
        }
      }
    });

    try {
      runSandboxedJs(testSrc, { describe, it, test: it, expect }, mod => {
        if (mod.includes("utils")) return utilsRes.exports;
        return { describe, it, test: it, expect };
      });
    } catch (e) {
      return cmdFail(`FAIL  tests/app.test.js\n  Syntax/Runtime Error: ${e.message}`, 1, "", isPiped);
    }

    const passed = results.filter(r => r.ok).length;
    const failed = results.filter(r => !r.ok);
    const ms = Math.max(12, Date.now() - t0 + 38);

    const lines = [];
    lines.push(`${ANSI.cyan}${ANSI.bold} RUN ${ANSI.reset} ${ANSI.dim}v3.0.7 /Users/guest/projects/macdeck-web${ANSI.reset}`);
    lines.push("");
    if (failed.length === 0) {
      lines.push(` ${ANSI.green}✓${ANSI.reset} tests/app.test.js ${ANSI.dim}(${results.length} tests) ${ms}ms${ANSI.reset}`);
      for (const r of results) {
        lines.push(`   ${ANSI.green}✓${ANSI.reset} ${r.suite} > ${r.name}`);
      }
      lines.push("");
      lines.push(` Test Files  ${ANSI.green}${ANSI.bold}1 passed${ANSI.reset} (1)`);
      lines.push(`      Tests  ${ANSI.green}${ANSI.bold}${passed} passed${ANSI.reset} (${results.length})`);
      lines.push(`   Duration  ${ANSI.dim}${ms}ms${ANSI.reset}`);
      emitSignal("agentTestPass", "macdeck-web");
      return cmdOk(lines.join("\n"), isPiped);
    }

    lines.push(` ${ANSI.red}>${ANSI.reset} tests/app.test.js ${ANSI.dim}(${results.length} tests | ${failed.length} failed)${ANSI.reset}`);
    for (const r of results) {
      if (r.ok) lines.push(`   ${ANSI.green}✓${ANSI.reset} ${r.suite} > ${r.name}`);
      else lines.push(`   ${ANSI.red}×${ANSI.reset} ${r.suite} > ${r.name}`);
    }
    lines.push("");
    lines.push(`${ANSI.red}${ANSI.bold}─── Failed Tests ${failed.length} ───${ANSI.reset}`);
    for (const f of failed) {
      lines.push(`${ANSI.red}FAIL${ANSI.reset}  tests/app.test.js > ${f.suite} > ${f.name}`);
      lines.push(`${ANSI.red}AssertionError: ${f.error}${ANSI.reset}`);
      if (f.expected !== undefined) {
        lines.push(`  ${ANSI.green}- Expected: ${JSON.stringify(f.expected)}${ANSI.reset}`);
        lines.push(`  ${ANSI.red}+ Received: ${JSON.stringify(f.received)}${ANSI.reset}`);
      }
      lines.push("");
    }
    lines.push(` Test Files  ${ANSI.red}${ANSI.bold}1 failed${ANSI.reset} (1)`);
    lines.push(`      Tests  ${ANSI.red}${ANSI.bold}${failed.length} failed${ANSI.reset} | ${ANSI.green}${passed} passed${ANSI.reset} (${results.length})`);
    lines.push(`   Duration  ${ANSI.dim}${ms}ms${ANSI.reset}`);
    return cmdFail("", 1, lines.join("\n"), isPiped);
  }

  function evaluatePyApiModule() {
    const mainSrc = readFile("/Users/guest/projects/py-api/app/main.py");
    if (mainSrc == null) return { error: "Cannot find /Users/guest/projects/py-api/app/main.py" };
    try {
      const res = runSandboxedPy(mainSrc);
      return { vars: res.vars };
    } catch (e) {
      return { error: e.message || String(e) };
    }
  }

  function runPytestSuite(verbose = false, isPiped = false) {
    const d = ensureDevEnv();
    const mainRes = evaluatePyApiModule();
    const testSrc = readFile("/Users/guest/projects/py-api/tests/test_main.py");
    if (mainRes.error) {
      return cmdFail(`ERROR collecting tests/test_main.py\n${mainRes.error}`, 1, "", isPiped);
    }
    if (testSrc == null) {
      return cmdFail("ERROR: file or directory not found: tests/test_main.py", 1, "", isPiped);
    }

    let testMod;
    try {
      testMod = runSandboxedPy(testSrc, {}, mod => {
        if (mod.includes("main")) return mainRes.vars;
        return {};
      });
    } catch (e) {
      return cmdFail(`ERROR collecting tests/test_main.py\n${e.message}`, 1, "", isPiped);
    }

    const testNames = Object.keys(testMod.vars).filter(k => k.startsWith("test_") && typeof testMod.vars[k] === "function");
    const results = [];
    for (const name of testNames) {
      try {
        testMod.vars[name]();
        results.push({ name, ok: true });
      } catch (e) {
        results.push({ name, ok: false, error: e.message || String(e) });
      }
    }

    const passed = results.filter(r => r.ok).length;
    const failed = results.filter(r => !r.ok);
    const lines = [];
    lines.push(`${ANSI.bold}============================= test session starts ==============================${ANSI.reset}`);
    lines.push(`platform darwin -- Python ${d.python.version}, pytest-8.3.4, pluggy-1.5.0`);
    lines.push(`rootdir: /Users/guest/projects/py-api`);
    lines.push(`collected ${results.length} items`);
    lines.push("");

    if (verbose) {
      for (const r of results) {
        const badge = r.ok ? `${ANSI.green}PASSED${ANSI.reset}` : `${ANSI.red}FAILED${ANSI.reset}`;
        lines.push(`tests/test_main.py::${r.name} ${badge}`);
      }
    } else {
      const dots = results.map(r => r.ok ? `${ANSI.green}.${ANSI.reset}` : `${ANSI.red}F${ANSI.reset}`).join("");
      lines.push(`tests/test_main.py ${dots}                                              [100%]`);
    }

    if (failed.length) {
      lines.push("");
      lines.push(`${ANSI.red}${ANSI.bold}=================================== FAILURES ===================================${ANSI.reset}`);
      for (const f of failed) {
        lines.push(`${ANSI.red}_______________________________ ${f.name} _______________________________${ANSI.reset}`);
        lines.push(`E   ${ANSI.red}${f.error}${ANSI.reset}`);
        lines.push("");
      }
      lines.push(`${ANSI.red}${ANSI.bold}========================= ${failed.length} failed, ${passed} passed in 0.07s =========================${ANSI.reset}`);
      return cmdFail("", 1, lines.join("\n"), isPiped);
    }

    lines.push("");
    lines.push(`${ANSI.green}${ANSI.bold}============================== ${passed} passed in 0.05s ===============================${ANSI.reset}`);
    emitSignal("agentTestPass", "py-api");
    return cmdOk(lines.join("\n"), isPiped);
  }

  // =========================================================================
  // STATEFUL GIT ENGINE
  // =========================================================================
  function findRepoRoot(cwd) {
    const d = ensureDevEnv();
    let cur = cwdToPosix(cwd);
    while (cur && cur !== "/") {
      if (d.git.repos[cur]) return cur;
      cur = parentDirOf(cur);
    }
    return null;
  }

  function computeRepoStatus(repo) {
    const d = ensureDevEnv();
    const headCommit = repo.commits[repo.branches[repo.branch]] || null;
    const headTree = headCommit?.tree || {};
    const working = extractRepoTree(d.fs, repo.root);
    const indexTree = { ...headTree };
    for (const [p, v] of Object.entries(repo.staged || {})) {
      if (v === null) delete indexTree[p];
      else indexTree[p] = v;
    }

    const stagedChanges = [];
    const allIndexKeys = new Set([...Object.keys(headTree), ...Object.keys(indexTree)]);
    for (const k of [...allIndexKeys].sort()) {
      const inH = Object.hasOwn(headTree, k);
      const inI = Object.hasOwn(indexTree, k);
      if (!inH && inI) stagedChanges.push({ status: "A", path: k });
      else if (inH && !inI) stagedChanges.push({ status: "D", path: k });
      else if (headTree[k] !== indexTree[k]) stagedChanges.push({ status: "M", path: k });
    }

    const unstagedChanges = [];
    const untracked = [];
    const allWorkKeys = new Set([...Object.keys(indexTree), ...Object.keys(working)]);
    for (const k of [...allWorkKeys].sort()) {
      const inI = Object.hasOwn(indexTree, k);
      const inW = Object.hasOwn(working, k);
      if (!inI && inW) untracked.push(k);
      else if (inI && !inW) unstagedChanges.push({ status: "D", path: k });
      else if (indexTree[k] !== working[k]) unstagedChanges.push({ status: "M", path: k });
    }

    return {
      headTree,
      indexTree,
      working,
      stagedChanges,
      unstagedChanges,
      untracked,
      dirty: stagedChanges.length > 0 || unstagedChanges.length > 0 || untracked.length > 0
    };
  }

  function runGit(t, args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0];
    if (!sub || sub === "--version" || sub === "-v") {
      return cmdOk("git version 2.48.1 (Apple Git-154)", isPiped);
    }

    if (sub === "init") {
      const curPosix = cwdToPosix(t.cwd);
      if (!isDevOwnedNamespace(curPosix)) {
        return cmdFail("git init: 请先进入 ~/projects 下的项目目录或新建项目文件夹。");
      }
      if (!d.git.repos[curPosix]) {
        d.git.repos[curPosix] = {
          root: curPosix,
          branch: "main",
          head: null,
          branches: { main: null },
          commits: {},
          staged: {},
          stashes: [],
          remotes: {},
          worktrees: [{ path: curPosix, branch: "main", head: null }]
        };
        safeSave();
      }
      emitSignal("devGit", "init");
      return cmdOk(`Initialized empty Git repository in ${curPosix}/.git/`, isPiped);
    }

    if (sub === "config") {
      if (args.includes("--list") || args.includes("-l")) {
        return cmdOk("user.name=Guest Developer\nuser.email=guest@macdeck.local\ninit.defaultbranch=main\ncore.editor=vim", isPiped);
      }
      if (args[1] === "user.name") return cmdOk("Guest Developer", isPiped);
      if (args[1] === "user.email") return cmdOk("guest@macdeck.local", isPiped);
      return cmdOk("", isPiped);
    }

    const repoRoot = findRepoRoot(t.cwd);
    if (!repoRoot) {
      return cmdFail("fatal: not a git repository (or any of the parent directories): .git\n提示：先 cd ~/projects/macdeck-web 或 cd ~/projects/py-api", 128);
    }
    const repo = d.git.repos[repoRoot];

    switch (sub) {
      case "status": {
        emitSignal("devGit", "status");
        const st = computeRepoStatus(repo);
        if (args.includes("-s") || args.includes("--short")) {
          const rows = [];
          const stagedMap = new Map(st.stagedChanges.map(x => [x.path, x.status]));
          const unstagedMap = new Map(st.unstagedChanges.map(x => [x.path, x.status]));
          const all = new Set([...stagedMap.keys(), ...unstagedMap.keys()]);
          for (const p of [...all].sort()) {
            const x = stagedMap.get(p) || " ";
            const y = unstagedMap.get(p) || " ";
            rows.push(`${ANSI.green}${x}${ANSI.reset}${ANSI.red}${y}${ANSI.reset} ${p}`);
          }
          for (const u of st.untracked) rows.push(`${ANSI.red}??${ANSI.reset} ${u}`);
          return cmdOk(rows.join("\n"), isPiped);
        }
        const lines = [`On branch ${ANSI.cyan}${ANSI.bold}${repo.branch}${ANSI.reset}`];
        if (!st.dirty) {
          lines.push("nothing to commit, working tree clean");
          return cmdOk(lines.join("\n"), isPiped);
        }
        if (st.stagedChanges.length) {
          lines.push("Changes to be committed:");
          lines.push(`  ${ANSI.dim}(use "git restore --staged <file>..." to unstage)${ANSI.reset}`);
          for (const c of st.stagedChanges) {
            const label = c.status === "A" ? "new file:" : c.status === "D" ? "deleted: " : "modified:";
            lines.push(`\t${ANSI.green}${label}   ${c.path}${ANSI.reset}`);
          }
          lines.push("");
        }
        if (st.unstagedChanges.length) {
          lines.push("Changes not staged for commit:");
          lines.push(`  ${ANSI.dim}(use "git add <file>..." to update what will be committed)${ANSI.reset}`);
          for (const c of st.unstagedChanges) {
            const label = c.status === "D" ? "deleted: " : "modified:";
            lines.push(`\t${ANSI.red}${label}   ${c.path}${ANSI.reset}`);
          }
          lines.push("");
        }
        if (st.untracked.length) {
          lines.push("Untracked files:");
          lines.push(`  ${ANSI.dim}(use "git add <file>..." to include in what will be committed)${ANSI.reset}`);
          for (const u of st.untracked) {
            lines.push(`\t${ANSI.red}${u}${ANSI.reset}`);
          }
        }
        return cmdOk(lines.join("\n"), isPiped);
      }

      case "branch": {
        emitSignal("devGit", "branch");
        const delIdx = args.findIndex(a => a === "-d" || a === "-D");
        if (delIdx > 0 && args[delIdx + 1]) {
          const target = args[delIdx + 1];
          if (target === repo.branch) return cmdFail(`error: Cannot delete branch '${target}' checked out at '${repo.root}'`);
          if (!Object.hasOwn(repo.branches, target)) return cmdFail(`error: branch '${target}' not found.`);
          const hash = repo.branches[target];
          delete repo.branches[target];
          safeSave();
          return cmdOk(`Deleted branch ${target} (was ${hash || "0000000"}).`, isPiped);
        }
        const pos = args.slice(1).filter(a => !a.startsWith("-"));
        if (pos.length) {
          const name = pos[0];
          if (Object.hasOwn(repo.branches, name)) return cmdFail(`fatal: a branch named '${name}' already exists`);
          repo.branches[name] = repo.branches[repo.branch] || null;
          safeSave();
          return cmdOk("", isPiped);
        }
        const rows = Object.keys(repo.branches).sort().map(b =>
          b === repo.branch ? `* ${ANSI.green}${b}${ANSI.reset}` : `  ${b}`
        );
        if (args.includes("-a") || args.includes("--all")) {
          rows.push(`  ${ANSI.red}remotes/origin/main${ANSI.reset}`);
        }
        return cmdOk(rows.join("\n"), isPiped);
      }

      case "switch":
      case "checkout": {
        if (sub === "checkout" && args[1] === "--" && args[2]) {
          const st = computeRepoStatus(repo);
          const rel = args[2].replace(/^\.\//, "");
          if (Object.hasOwn(st.indexTree, rel)) {
            writeFile(repo.root + "/" + rel, "home", st.indexTree[rel], false);
            return cmdOk("", isPiped);
          }
          return cmdFail(`error: pathspec '${args[2]}' did not match any file(s) known to git`);
        }
        const createFlag = args.includes("-c") || args.includes("-b");
        const target = args.slice(1).find(a => !a.startsWith("-"));
        if (!target) return cmdFail(`usage: git ${sub} [-c|-b] <branch>`);
        if (createFlag) {
          if (Object.hasOwn(repo.branches, target)) {
            return cmdFail(`fatal: a branch named '${target}' already exists`);
          }
          repo.branches[target] = repo.branches[repo.branch] || null;
          repo.branch = target;
          safeSave();
          emitSignal("devGit", "switch");
          refreshAllApps({ terminal: true });
          return cmdOk(`Switched to a new branch '${target}'`, isPiped);
        }
        if (!Object.hasOwn(repo.branches, target)) {
          return cmdFail(`error: pathspec '${target}' did not match any branch known to git\n提示：新建分支请用 git switch -c ${target}`);
        }
        if (target !== repo.branch) {
          const st = computeRepoStatus(repo);
          const targetHash = repo.branches[target];
          const targetTree = targetHash ? repo.commits[targetHash]?.tree : null;
          if (!st.dirty && targetTree) {
            // Clean switch: sync working tree to target branch
            for (const rel of Object.keys(st.working)) {
              if (!Object.hasOwn(targetTree, rel)) delete d.fs[repo.root + "/" + rel];
            }
            for (const [rel, content] of Object.entries(targetTree)) {
              writeFile(repo.root + "/" + rel, "home", content, false);
            }
          }
          repo.branch = target;
          repo.head = targetHash;
          safeSave();
        }
        emitSignal("devGit", "switch");
        refreshAllApps({ terminal: true });
        return cmdOk(`Switched to branch '${target}'`, isPiped);
      }

      case "diff": {
        emitSignal("devGit", "diff");
        const stagedOnly = args.includes("--staged") || args.includes("--cached");
        const statOnly = args.includes("--stat");
        const fileFilter = args.slice(1).find(a => !a.startsWith("-"));
        const st = computeRepoStatus(repo);
        const leftTree = stagedOnly ? st.headTree : st.indexTree;
        const rightTree = stagedOnly ? st.indexTree : st.working;

        const allKeys = [...new Set([...Object.keys(leftTree), ...Object.keys(rightTree)])].sort();
        const chunks = [];
        const stats = [];
        for (const rel of allKeys) {
          if (fileFilter && rel !== fileFilter.replace(/^\.\//, "") && !rel.endsWith("/" + fileFilter)) continue;
          const a = leftTree[rel] ?? "";
          const b = rightTree[rel] ?? "";
          if (a === b) continue;
          const u = unifiedDiff(a, b, `a/${rel}`, `b/${rel}`);
          if (!u) continue;
          if (statOnly) {
            const adds = u.split("\n").filter(l => l.startsWith("+") && !l.startsWith("+++")).length;
            const dels = u.split("\n").filter(l => l.startsWith("-") && !l.startsWith("---")).length;
            stats.push(` ${rel.padEnd(28)} | ${adds + dels} ${ANSI.green}${"+".repeat(Math.min(20, adds))}${ANSI.reset}${ANSI.red}${"-".repeat(Math.min(20, dels))}${ANSI.reset}`);
          } else {
            chunks.push(`diff --git a/${rel} b/${rel}\n${u}`);
          }
        }
        if (statOnly) return cmdOk(stats.join("\n"), isPiped);
        const joined = chunks.join("\n");
        return cmdOk(isPiped ? joined : colorizeDiff(joined), isPiped);
      }

      case "add": {
        const targets = args.slice(1).filter(a => !a.startsWith("-"));
        const allFlag = args.includes("-A") || args.includes("--all") || targets.includes(".");
        if (!allFlag && !targets.length) {
          return cmdFail("Nothing specified, nothing added.\n提示：试试 git add . 或 git add src/utils.js");
        }
        const st = computeRepoStatus(repo);
        if (allFlag) {
          for (const [rel, content] of Object.entries(st.working)) {
            if (st.headTree[rel] !== content) repo.staged[rel] = content;
            else delete repo.staged[rel];
          }
          for (const rel of Object.keys(st.headTree)) {
            if (!Object.hasOwn(st.working, rel)) repo.staged[rel] = null;
          }
        } else {
          for (const raw of targets) {
            const abs = normalizePath(raw, t.cwd);
            const prefix = repo.root + "/";
            if (!abs.startsWith(prefix) && abs !== repo.root) {
              return cmdFail(`fatal: '${raw}' is outside repository at '${repo.root}'`);
            }
            if (abs === repo.root) {
              for (const [rel, content] of Object.entries(st.working)) {
                if (st.headTree[rel] !== content) repo.staged[rel] = content;
              }
            } else {
              const rel = abs.slice(prefix.length);
              if (Object.hasOwn(st.working, rel)) {
                repo.staged[rel] = st.working[rel];
              } else if (Object.hasOwn(st.headTree, rel)) {
                repo.staged[rel] = null;
              } else {
                return cmdFail(`fatal: pathspec '${raw}' did not match any files`);
              }
            }
          }
        }
        safeSave();
        emitSignal("devGit", "add");
        return cmdOk("", isPiped);
      }

      case "commit": {
        const autoStage = args.includes("-am") || (args.includes("-a") && args.includes("-m"));
        let msg = "";
        for (let k = 1; k < args.length; k++) {
          if (args[k] === "-m" || args[k] === "-am") { msg = args[k + 1] || ""; break; }
          if (args[k].startsWith("-m") && args[k].length > 2) { msg = args[k].slice(2); break; }
        }
        if (!msg) return cmdFail("error: 请使用 -m \"提交说明\" 指定提交消息。");
        if (autoStage) {
          const stPre = computeRepoStatus(repo);
          for (const c of stPre.unstagedChanges) {
            repo.staged[c.path] = c.status === "D" ? null : stPre.working[c.path];
          }
        }
        const st = computeRepoStatus(repo);
        if (!st.stagedChanges.length) {
          return cmdFail(`On branch ${repo.branch}\nnothing to commit (use "git add ." first)`);
        }
        const parentHash = repo.branches[repo.branch] || null;
        const hash = shortHash(repo.root + ":" + Date.now() + ":" + msg + ":" + Math.random());
        repo.commits[hash] = {
          hash,
          parent: parentHash,
          message: msg,
          author: "Guest Developer",
          email: "guest@macdeck.local",
          date: Date.now(),
          tree: { ...st.indexTree }
        };
        repo.branches[repo.branch] = hash;
        repo.head = hash;
        repo.staged = {};
        safeSave();
        emitSignal("devGit", "commit");
        const count = st.stagedChanges.length;
        return cmdOk(`[${repo.branch} ${ANSI.yellow}${hash}${ANSI.reset}] ${msg}\n ${count} file${count > 1 ? "s" : ""} changed`, isPiped);
      }

      case "log": {
        emitSignal("devGit", "log");
        const oneline = args.includes("--oneline");
        const graph = args.includes("--graph");
        let limit = 20;
        const nIdx = args.indexOf("-n");
        if (nIdx > 0 && /^\d+$/.test(args[nIdx + 1] || "")) limit = Number(args[nIdx + 1]);
        const dashNum = args.find(a => /^-\d+$/.test(a));
        if (dashNum) limit = Number(dashNum.slice(1));

        const chain = [];
        let cur = repo.branches[repo.branch];
        while (cur && repo.commits[cur] && chain.length < limit) {
          chain.push(repo.commits[cur]);
          cur = repo.commits[cur].parent;
        }
        if (!chain.length) return cmdFail("fatal: your current branch does not have any commits yet");

        const headHash = repo.branches[repo.branch];
        const branchLabels = h => {
          const names = Object.entries(repo.branches).filter(([, v]) => v === h).map(([k]) => k);
          if (!names.length) return "";
          const decorated = names.map(n => n === repo.branch ? `${ANSI.cyan}HEAD -> ${ANSI.green}${n}${ANSI.reset}` : `${ANSI.green}${n}${ANSI.reset}`);
          return ` (${decorated.join(", ")})`;
        };

        if (oneline) {
          const rows = chain.map(c => `${graph ? "* " : ""}${ANSI.yellow}${c.hash}${ANSI.reset}${c.hash === headHash ? branchLabels(c.hash) : ""} ${c.message}`);
          return cmdOk(rows.join("\n"), isPiped);
        }
        const blocks = chain.map(c => {
          const dt = new Date(c.date).toUTCString();
          return `${ANSI.yellow}commit ${c.hash}${ANSI.reset}${branchLabels(c.hash)}\nAuthor: ${c.author} <${c.email}>\nDate:   ${dt}\n\n    ${c.message}\n`;
        });
        return cmdOk(blocks.join("\n"), isPiped);
      }

      case "show": {
        const ref = args[1] && !args[1].startsWith("-") ? args[1] : "HEAD";
        const hash = ref === "HEAD" ? repo.branches[repo.branch] : (repo.branches[ref] || ref);
        const c = repo.commits[hash];
        if (!c) return cmdFail(`fatal: bad object ${ref}`);
        const parentTree = c.parent && repo.commits[c.parent] ? repo.commits[c.parent].tree : {};
        const diffs = [];
        for (const k of [...new Set([...Object.keys(parentTree), ...Object.keys(c.tree)])].sort()) {
          if (parentTree[k] !== c.tree[k]) {
            diffs.push(`diff --git a/${k} b/${k}\n` + unifiedDiff(parentTree[k] || "", c.tree[k] || "", `a/${k}`, `b/${k}`));
          }
        }
        const header = `${ANSI.yellow}commit ${c.hash}${ANSI.reset}\nAuthor: ${c.author} <${c.email}>\n\n    ${c.message}\n\n`;
        return cmdOk(header + (isPiped ? diffs.join("\n") : colorizeDiff(diffs.join("\n"))), isPiped);
      }

      case "stash": {
        emitSignal("devGit", "stash");
        const act = args[1] || "push";
        if (act === "list") {
          if (!repo.stashes.length) return cmdOk("", isPiped);
          return cmdOk(repo.stashes.map((s, idx) => `stash@{${idx}}: WIP on ${s.branch}: ${s.message}`).join("\n"), isPiped);
        }
        if (act === "pop" || act === "apply") {
          if (!repo.stashes.length) return cmdFail("error: No stash entries found.");
          const item = act === "pop" ? repo.stashes.shift() : repo.stashes[0];
          for (const [rel, content] of Object.entries(item.files)) {
            writeFile(repo.root + "/" + rel, "home", content, false);
          }
          safeSave();
          return cmdOk(`On branch ${repo.branch}\nRestored ${Object.keys(item.files).length} modified file(s)${act === "pop" ? "\nDropped refs/stash@{0}" : ""}`, isPiped);
        }
        const st = computeRepoStatus(repo);
        if (!st.dirty) return cmdOk("No local changes to save", isPiped);
        const saved = {};
        for (const c of [...st.unstagedChanges, ...st.stagedChanges]) {
          if (Object.hasOwn(st.working, c.path)) saved[c.path] = st.working[c.path];
          if (Object.hasOwn(st.headTree, c.path)) {
            writeFile(repo.root + "/" + c.path, "home", st.headTree[c.path], false);
          }
        }
        repo.staged = {};
        const headMsg = repo.commits[repo.branches[repo.branch]]?.message || "initial";
        repo.stashes.unshift({ branch: repo.branch, message: headMsg, files: saved });
        safeSave();
        return cmdOk(`Saved working directory and index state WIP on ${repo.branch}: ${headMsg}`, isPiped);
      }

      case "merge": {
        const target = args[1];
        if (!target) return cmdFail("usage: git merge <branch>");
        if (!Object.hasOwn(repo.branches, target)) return cmdFail(`merge: ${target} - not something we can merge`);
        if (target === repo.branch) return cmdOk("Already up to date.", isPiped);
        const targetHash = repo.branches[target];
        const curHash = repo.branches[repo.branch];
        if (targetHash === curHash) return cmdOk("Already up to date.", isPiped);
        const targetCommit = repo.commits[targetHash];
        if (targetCommit) {
          for (const [rel, content] of Object.entries(targetCommit.tree)) {
            writeFile(repo.root + "/" + rel, "home", content, false);
          }
          repo.branches[repo.branch] = targetHash;
          repo.head = targetHash;
          safeSave();
        }
        emitSignal("devGit", "merge");
        return cmdOk(`Updating ${curHash || "0000000"}..${targetHash}\nFast-forward\nMerged branch '${target}' into '${repo.branch}'.`, isPiped);
      }

      case "worktree": {
        emitSignal("devGit", "worktree");
        const act = args[1] || "list";
        repo.worktrees ||= [{ path: repo.root, branch: repo.branch, head: repo.branches[repo.branch] }];
        if (act === "list") {
          const rows = repo.worktrees.map(wt => `${wt.path.padEnd(40)} ${wt.head || "0000000"} [${wt.branch}]`);
          return cmdOk(rows.join("\n"), isPiped);
        }
        if (act === "add") {
          let newBranch = "";
          let targetRaw = "";
          for (let k = 2; k < args.length; k++) {
            if (args[k] === "-b" && args[k + 1]) { newBranch = args[++k]; }
            else if (!args[k].startsWith("-") && !targetRaw) { targetRaw = args[k]; }
            else if (!args[k].startsWith("-") && !newBranch) { newBranch = args[k]; }
          }
          if (!targetRaw) return cmdFail("usage: git worktree add <path> [-b <branch>]");
          const wtPath = normalizePath(targetRaw, t.cwd);
          const br = newBranch || baseNameOf(wtPath);
          const headHash = repo.branches[repo.branch];
          if (!Object.hasOwn(repo.branches, br)) repo.branches[br] = headHash;
          // Copy current repo tree into new worktree path
          const tree = headHash && repo.commits[headHash] ? repo.commits[headHash].tree : extractRepoTree(d.fs, repo.root);
          mkdirPath(wtPath, true, "home");
          for (const [rel, content] of Object.entries(tree)) {
            writeFile(wtPath + "/" + rel, "home", content, false);
          }
          // Register worktree as a real git repo sharing commits
          d.git.repos[wtPath] = {
            root: wtPath,
            branch: br,
            head: headHash,
            branches: { ...repo.branches },
            commits: { ...repo.commits },
            staged: {},
            stashes: [],
            remotes: { ...repo.remotes },
            worktrees: repo.worktrees
          };
          repo.worktrees.push({ path: wtPath, branch: br, head: headHash });
          safeSave();
          return cmdOk(`Preparing worktree (new branch '${br}')\nHEAD is now at ${headHash || "0000000"} ${repo.commits[headHash]?.message || ""}\n工作树路径：${displayPath(wtPath)}`, isPiped);
        }
        if (act === "remove") {
          const targetRaw = args.slice(2).find(a => !a.startsWith("-"));
          if (!targetRaw) return cmdFail("usage: git worktree remove <path>");
          const wtPath = normalizePath(targetRaw, t.cwd);
          repo.worktrees = repo.worktrees.filter(w => w.path !== wtPath);
          delete d.git.repos[wtPath];
          removePath(wtPath, true, "home");
          safeSave();
          return cmdOk(`Removed worktree ${displayPath(wtPath)}`, isPiped);
        }
        return cmdFail(`git worktree: 未知子命令 ${act}`);
      }

      case "remote": {
        const rows = Object.entries(repo.remotes || {}).flatMap(([name, url]) => [
          `${name}\t${url} (fetch)`,
          `${name}\t${url} (push)`
        ]);
        return cmdOk(rows.join("\n"), isPiped);
      }

      case "rev-parse": {
        if (args.includes("--abbrev-ref")) return cmdOk(repo.branch, isPiped);
        if (args.includes("--show-toplevel")) return cmdOk(repo.root, isPiped);
        return cmdOk(repo.branches[repo.branch] || "0000000", isPiped);
      }

      case "restore": {
        const stagedFlag = args.includes("--staged");
        const target = args.slice(1).find(a => !a.startsWith("-"));
        if (!target) return cmdFail("usage: git restore [--staged] <file>");
        const rel = target.replace(/^\.\//, "");
        if (stagedFlag) {
          delete repo.staged[rel];
          safeSave();
          return cmdOk("", isPiped);
        }
        const st = computeRepoStatus(repo);
        if (Object.hasOwn(st.indexTree, rel)) {
          writeFile(repo.root + "/" + rel, "home", st.indexTree[rel], false);
          return cmdOk("", isPiped);
        }
        return cmdFail(`error: pathspec '${target}' did not match any file(s) known to git`);
      }

      default:
        return cmdFail(`git: '${sub}' is not a git command. See 'man git'.`);
    }
  }

  // =========================================================================
  // PROCESS TABLE & LOCALHOST SERVERS
  // =========================================================================
  function registerProcess(spec) {
    const pid = spec.pid || nextDevPid++;
    const proc = {
      id: spec.id || ("dev-" + pid),
      pid,
      ppid: spec.ppid ?? 528,
      name: spec.name || "dev-worker",
      shortName: spec.shortName || spec.name || "node",
      cmdline: spec.cmdline || spec.name || "node",
      kind: "dev",
      serviceKind: spec.serviceKind || "custom",
      project: spec.project || "",
      glyph: spec.glyph || "code",
      tone: spec.tone || "#646cff",
      user: spec.user || "练习账户",
      runState: spec.runState || (spec.port ? `监听 :${spec.port}` : "运行中"),
      baseCpu: spec.cpu ?? 1.2,
      baseMem: spec.mem ?? 84.0,
      threads: spec.threads ?? 9,
      ports: spec.ports ?? 48,
      port: spec.port ?? null,
      cwd: spec.cwd || HOME_POSIX,
      openFiles: Array.isArray(spec.openFiles) ? spec.openFiles : [],
      logs: Array.isArray(spec.logs) ? spec.logs : [],
      startedAt: Date.now()
    };
    _devProcs.set(pid, proc);
    refreshAllApps({ activity: true, safari: !!proc.port, terminal: true });
    return proc;
  }

  function unregisterProcess(pidOrId) {
    return killProcess(pidOrId, false);
  }

  function findProcByPort(port) {
    const pNum = Number(port);
    for (const p of _devProcs.values()) {
      if (p.port === pNum) return p;
    }
    return null;
  }

  function startViteServer(port = 5173, project = "macdeck-web") {
    const existing = findProcByPort(port);
    if (existing) {
      if (existing.serviceKind === "vite") return { ok: true, already: true, proc: existing };
      return { ok: false, error: `Error: Port ${port} is already in use by PID ${existing.pid} (${existing.name})` };
    }
    const cwd = "/Users/guest/projects/" + project;
    const proc = registerProcess({
      id: `dev-vite-${port}`,
      name: `node (vite :${port})`,
      shortName: "node",
      cmdline: `node ${cwd}/node_modules/.bin/vite --port ${port}`,
      serviceKind: "vite",
      project,
      glyph: "code",
      tone: "#646cff",
      runState: `监听 :${port}`,
      cpu: 1.6,
      mem: 98.4,
      threads: 12,
      ports: 72,
      port,
      cwd,
      openFiles: [
        `${cwd}/index.html`,
        `${cwd}/src/utils.js`,
        `${cwd}/src/app.js`,
        `TCP 127.0.0.1:${port} (LISTEN)`
      ],
      logs: [
        `  VITE v6.2.0  ready in 142 ms`,
        `  →  Local:   http://localhost:${port}/`,
        `  →  API:     http://localhost:${port}/api/health`
      ]
    });
    return { ok: true, already: false, proc };
  }

  function startPythonServer(port = 8000, cwd = "/Users/guest/projects/py-api") {
    const existing = findProcByPort(port);
    if (existing) {
      if (existing.serviceKind === "python") return { ok: true, already: true, proc: existing };
      return { ok: false, error: `OSError: [Errno 48] Address already in use (port ${port}, PID ${existing.pid})` };
    }
    const proc = registerProcess({
      id: `dev-py-${port}`,
      name: `python3 (py-api :${port})`,
      shortName: "python3",
      cmdline: `python3 -m http.server ${port}`,
      serviceKind: "python",
      project: "py-api",
      glyph: "code",
      tone: "#12a57a",
      runState: `监听 :${port}`,
      cpu: 0.9,
      mem: 54.2,
      threads: 6,
      ports: 38,
      port,
      cwd,
      openFiles: [
        `${cwd}/app/main.py`,
        `${cwd}/pyproject.toml`,
        `TCP 127.0.0.1:${port} (LISTEN)`
      ],
      logs: [
        `Serving HTTP on :: port ${port} (http://localhost:${port}/) ...`
      ]
    });
    return { ok: true, already: false, proc };
  }

  function startOllamaServer() {
    const d = ensureDevEnv();
    d.ollama.running = true;
    const existing = findProcByPort(11434);
    if (existing) return existing;
    return registerProcess({
      id: "dev-ollama-11434",
      name: "ollama serve (:11434)",
      shortName: "ollama",
      cmdline: "/opt/homebrew/bin/ollama serve",
      serviceKind: "ollama",
      glyph: "layers",
      tone: "#8b5cf6",
      runState: "监听 :11434",
      cpu: 2.1,
      mem: 412.0,
      threads: 14,
      ports: 54,
      port: 11434,
      cwd: HOME_POSIX,
      openFiles: [
        "/Users/guest/.ollama/models",
        "TCP 127.0.0.1:11434 (LISTEN)"
      ]
    });
  }

  function activeProcesses() {
    const now = Date.now();
    const list = [];
    for (const p of _devProcs.values()) {
      const elapsedSec = Math.max(0.5, (now - p.startedAt) / 1000);
      const jitter = Math.sin(now / 1700 + p.pid) * 0.3;
      const cpu = Math.max(0.1, Number((p.baseCpu + jitter).toFixed(1)));
      const mem = Number((p.baseMem + Math.cos(now / 2900 + p.pid) * 1.4).toFixed(1));
      const energy = Number((cpu * 1.15).toFixed(1));
      list.push({
        id: p.id,
        app: null,
        pid: p.pid,
        ppid: p.ppid,
        name: p.name,
        cmdline: p.cmdline,
        kind: "dev",
        glyph: p.glyph,
        tone: p.tone,
        user: p.user,
        runState: p.runState,
        cpu,
        cpuTime: Number((elapsedSec * (cpu / 100) + 0.4).toFixed(2)),
        mem,
        threads: p.threads,
        ports: p.ports,
        port: p.port,
        energy,
        power12h: Number((energy * 1.6).toFixed(1)),
        appNap: false,
        preventSleep: false,
        diskRead: Math.round(elapsedSec * 4096),
        diskWrite: Math.round(elapsedSec * 1024),
        netSent: p.port ? Math.round(elapsedSec * 2048) : 0,
        netRecv: p.port ? Math.round(elapsedSec * 3072) : 0,
        packets: p.port ? Math.round(elapsedSec * 6) : 0,
        ctxSwitches: Math.round(elapsedSec * 120),
        bundle: p.cmdline,
        cwd: p.cwd,
        openFiles: p.openFiles,
        respawn: false,
        critical: false
      });
    }
    return list;
  }

  function killProcess(pidOrId, forced = false) {
    const d = ensureDevEnv();
    let target = null;
    const asNum = Number(pidOrId);
    if (Number.isInteger(asNum) && _devProcs.has(asNum)) {
      target = _devProcs.get(asNum);
    } else {
      for (const p of _devProcs.values()) {
        if (p.id === String(pidOrId) || String(p.pid) === String(pidOrId)) {
          target = p;
          break;
        }
      }
    }
    if (!target) return { ok: false, forced };
    _devProcs.delete(target.pid);

    if (target.serviceKind === "ollama") d.ollama.running = false;
    if (target.serviceKind === "brew-service" && d.brew.services[target.project]) {
      d.brew.services[target.project].status = "stopped";
    }
    if (target.serviceKind === "docker") {
      const c = d.docker.containers.find(x => x.name === target.project);
      if (c) { c.running = false; c.status = "Exited (137) just now"; }
    }
    safeSave();
    refreshAllApps({ activity: true, safari: !!target.port, terminal: true });
    return { ok: true, proc: target, forced };
  }

  function cleanupRuntime() {
    _devProcs.clear();
    for (const k of Object.keys(_devHmr)) delete _devHmr[k];
    _devHttpLogs.length = 0;
    lastPageLogKey = "";
    lastPageLogAt = 0;
    for (const id of runtimeTimers) clearTimeout(id);
    runtimeTimers.clear();
  }

  // --- Localhost HTTP Simulator (used by curl & Safari) ---
  function handleLocalHttp(port, path = "/") {
    const proc = findProcByPort(port);
    if (!proc) return null;
    const cleanPath = path.startsWith("/") ? path : "/" + path;
    const uptimeSec = Math.max(1, Math.round((Date.now() - proc.startedAt) / 1000));
    const finish = res => {
      const ms = 2 + ((cleanPath.length + port) % 7);
      recordHttpHit(port, cleanPath, res.status || 200, ms);
      return res;
    };

    if (proc.serviceKind === "vite" || port === 5173) {
      const webExp = evaluateMacdeckWebExports();
      let disc200 = null;
      let testsPassing = false;
      try {
        if (webExp.exports?.calculateDiscount) {
          disc200 = webExp.exports.calculateDiscount(200, 15);
          testsPassing = disc200 === 170 && webExp.exports.calculateDiscount(100, 20) === 80;
        }
      } catch { /* ignore */ }

      if (cleanPath === "/api/health") {
        return finish({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            status: "ok",
            app: "macdeck-web",
            runtime: "node v" + ensureDevEnv().nvm.current,
            port,
            uptimeSec,
            testsPassing
          }, null, 2)
        });
      }
      if (cleanPath === "/api/catalog") {
        const items = [
          { id: 1, name: "MacBook Pro 铝合金支架", price: 200, discount: 15 },
          { id: 2, name: "Thunderbolt 4 扩展坞", price: 100, discount: 20 },
          { id: 3, name: "静音矮轴机械键盘", price: 99, discount: 0 }
        ].map(it => {
          let finalVal = it.price;
          try { finalVal = webExp.exports.calculateDiscount(it.price, it.discount); } catch { /* ignore */ }
          return { ...it, finalPrice: finalVal };
        });
        return finish({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ items, testsPassing }, null, 2)
        });
      }
      const html = readFile("/Users/guest/projects/macdeck-web/index.html") || "<h1>macdeck-web</h1>";
      return finish({ status: 200, contentType: "text/html; charset=utf-8", body: html });
    }

    if (proc.serviceKind === "python" || port === 8000) {
      const pyMod = evaluatePyApiModule();
      if (cleanPath === "/api/health" || cleanPath === "/health") {
        let payload = { status: "ok", service: "py-api", version: "0.2.0" };
        try { if (pyMod.vars?.get_health) payload = pyMod.vars.get_health(); } catch { /* ignore */ }
        return finish({ status: 200, contentType: "application/json", body: JSON.stringify(payload, null, 2) });
      }
      if (cleanPath === "/api/items") {
        let items = [];
        try { if (pyMod.vars?.get_items) items = pyMod.vars.get_items(); } catch { /* ignore */ }
        return finish({ status: 200, contentType: "application/json", body: JSON.stringify({ items }, null, 2) });
      }
      if (cleanPath === "/api/rate-limit") {
        let rl = { remaining: 0, allowed: false, limit: 10 };
        try { if (pyMod.vars?.compute_rate_limit) rl = pyMod.vars.compute_rate_limit(3, 10); } catch { /* ignore */ }
        return finish({ status: 200, contentType: "application/json", body: JSON.stringify(rl, null, 2) });
      }
      return finish({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ service: "py-api", endpoints: ["/api/health", "/api/items", "/api/rate-limit"], uptimeSec }, null, 2)
      });
    }

    if (proc.serviceKind === "ollama" || port === 11434) {
      const d = ensureDevEnv();
      return finish({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          models: d.ollama.models.map(name => ({ name, size: OLLAMA_META[name]?.size || "4.2 GB" }))
        }, null, 2)
      });
    }

    return finish({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ status: "ok", service: proc.name, port, uptimeSec }, null, 2)
    });
  }

  // =========================================================================
  // JQ FILTER ENGINE (CSP-SAFE)
  // =========================================================================
  function evalJqFilter(val, expr) {
    const stages = expr.split("|").map(s => s.trim()).filter(Boolean);
    let cur = val;
    for (const st of stages) {
      if (st === ".") continue;
      if (st === "keys") {
        cur = Array.isArray(cur) ? cur.map((_, i) => i) : (cur && typeof cur === "object" ? Object.keys(cur).sort() : []);
        continue;
      }
      if (st === "length") {
        cur = cur == null ? 0 : (Array.isArray(cur) || typeof cur === "string" ? cur.length : Object.keys(cur).length);
        continue;
      }
      if (st === "type") {
        cur = cur === null ? "null" : Array.isArray(cur) ? "array" : typeof cur;
        continue;
      }
      if (st.startsWith(".")) {
        const pathParts = st.slice(1).match(/\[(?:\d+|"[^"]*"|'[^']*')?\]|[^.[\]]+/g) || [];
        for (const p of pathParts) {
          if (cur == null) { cur = null; break; }
          if (p === "[]") {
            if (Array.isArray(cur)) cur = cur;
            else if (typeof cur === "object") cur = Object.values(cur);
          } else if (p.startsWith("[")) {
            const inner = p.slice(1, -1).replace(/^["']|["']$/g, "");
            const idx = /^\d+$/.test(inner) ? Number(inner) : inner;
            cur = cur[idx] ?? null;
          } else {
            cur = Object.hasOwn(cur, p) ? cur[p] : null;
          }
        }
      }
    }
    return cur;
  }

  function colorizeJson(val, indent = 0) {
    const pad = "  ".repeat(indent);
    const padIn = "  ".repeat(indent + 1);
    if (val === null) return `${ANSI.gray}null${ANSI.reset}`;
    if (typeof val === "boolean") return `${ANSI.yellow}${val}${ANSI.reset}`;
    if (typeof val === "number") return `${ANSI.cyan}${val}${ANSI.reset}`;
    if (typeof val === "string") return `${ANSI.green}${JSON.stringify(val)}${ANSI.reset}`;
    if (Array.isArray(val)) {
      if (!val.length) return "[]";
      return "[\n" + val.map(v => padIn + colorizeJson(v, indent + 1)).join(",\n") + "\n" + pad + "]";
    }
    const entries = Object.entries(val);
    if (!entries.length) return "{}";
    return "{\n" + entries.map(([k, v]) => `${padIn}${ANSI.blue}${ANSI.bold}${JSON.stringify(k)}${ANSI.reset}: ${colorizeJson(v, indent + 1)}`).join(",\n") + "\n" + pad + "}";
  }

  // =========================================================================
  // FULL DEVELOPER COMMAND DISPATCHER
  // =========================================================================
  function isLocalCurlArgs(args) {
    if (!Array.isArray(args)) return false;
    return args.some(a => /(?:^|\/\/)(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/|$)/i.test(String(a || "")));
  }

  function matchCommand(cmd, args) {
    if (!cmd) return false;
    if (cmd === "curl") return isLocalCurlArgs(args);
    return DEV_COMMANDS.has(cmd);
  }

  function runCommand(t, w, cmd, args = [], stdin = null, isPiped = false, ctx = {}) {
    const d = ensureDevEnv();

    switch (cmd) {
      case "git":
        return runGit(t, args, isPiped);

      case "xcode-select": {
        emitSignal("devCmd", "xcode-select");
        if (args.includes("-p") || args.includes("--print-path")) {
          return cmdOk("/Library/Developer/CommandLineTools", isPiped);
        }
        if (args.includes("--install")) {
          d.xcodeInstalled = true;
          safeSave();
          return cmdOk(
            `${ANSI.cyan}xcode-select:${ANSI.reset} Command Line Tools 已就绪 (${ANSI.green}/Library/Developer/CommandLineTools${ANSI.reset})\n包含 clang 16.0、git 2.48、make、lldb 与 macOS SDK 26.0`,
            isPiped
          );
        }
        if (args.includes("-v") || args.includes("--version")) {
          return cmdOk("xcode-select version 2410.", isPiped);
        }
        return cmdOk("/Library/Developer/CommandLineTools", isPiped);
      }

      case "arch": {
        emitSignal("devCmd", "arch");
        if (!args.length) return cmdOk("arm64", isPiped);
        const flag = args[0];
        if (flag === "-x86_64" || flag === "-arm64") {
          const mode = flag.slice(1);
          const subCmd = args[1];
          if (!subCmd) return cmdOk(mode, isPiped);
          if (subCmd === "uname") {
            if (args.includes("-m")) return cmdOk(mode, isPiped);
            return cmdOk(`Darwin MacDeck.local 25.0.0 ${mode}`, isPiped);
          }
          if (subCmd === "zsh" || subCmd === "bash") {
            return cmdOk(`已在 ${mode === "x86_64" ? "Rosetta 2 (x86_64)" : "原生 Apple Silicon (arm64)"} 模式下执行`, isPiped);
          }
          return cmdOk(`[${mode}] ${args.slice(1).join(" ")}`, isPiped);
        }
        return cmdOk("arm64", isPiped);
      }

      case "brew":
        return runBrew(args, isPiped);

      case "nvm":
        return runNvm(args, isPiped);

      case "node":
        return runNode(t, args, isPiped);

      case "npm":
      case "pnpm":
        return runNpm(t, args, isPiped, cmd, ctx);

      case "npx": {
        if (!args.length) return cmdFail("npx: 请指定要运行的包命令，例如 npx vitest run");
        const tool = args[0];
        if (tool === "vitest") {
          emitSignal("devCmd", "npm-test");
          return runVitestSuite(isPiped);
        }
        if (tool === "vite") {
          return runNpm(t, ["run", "dev", ...args.slice(1)], isPiped, "npx", ctx);
        }
        return cmdOk(`${ANSI.cyan}npx${ANSI.reset}: 已运行 ${args.join(" ")}`, isPiped);
      }

      case "vitest":
        emitSignal("devCmd", "npm-test");
        return runVitestSuite(isPiped);

      case "uv":
        return runUv(t, args, isPiped);

      case "python3":
      case "python":
        return runPython(t, args, isPiped);

      case "pip":
      case "pip3":
        return runPip(args, isPiped);

      case "pytest": {
        emitSignal("devCmd", "pytest-run");
        const verbose = args.includes("-v") || args.includes("-vv");
        return runPytestSuite(verbose, isPiped);
      }

      case "source":
      case ".":
        return runSource(t, args, isPiped);

      case "deactivate": {
        if (!d.python.activeVenv) return cmdOk("当前未激活 Python 虚拟环境。", isPiped);
        const old = d.python.activeVenv;
        d.python.activeVenv = null;
        safeSave();
        emitSignal("devCmd", "venv-activate");
        refreshAllApps({ terminal: true });
        return cmdOk(`已退出虚拟环境 ${displayPath(old)}`, isPiped);
      }

      case "ssh-keygen":
        return runSshKeygen(args, isPiped);

      case "ssh":
        return runSsh(args, isPiped);

      case "chmod":
        return runChmod(t, args, isPiped);

      case "xattr":
        return runXattr(t, args, isPiped);

      case "gh":
        return runGh(t, args, isPiped);

      case "lsof":
        return runLsof(args, isPiped);

      case "kill":
        return runKill(args, isPiped);

      case "curl":
        return runLocalCurl(args, isPiped);

      case "jq":
        return runJq(t, args, stdin, isPiped);

      case "sed":
        return runSed(t, args, stdin, isPiped);

      case "awk":
        return runAwk(t, args, stdin, isPiped);

      case "diff":
        return runDiff(t, args, isPiped);

      case "tmux":
        return runTmux(args, isPiped);

      case "docker":
        return runDocker(args, isPiped);

      case "ollama":
        return runOllama(args, isPiped);

      case "code": {
        emitSignal("devCmd", "code");
        const target = args[0] ? normalizePath(args[0], t.cwd) : cwdToPosix(t.cwd);
        if (w && w.app === "terminal") {
          w.state.inspector = true;
          w.state.inspectorTab = "context";
        }
        return cmdOk(`${ANSI.cyan}VS Code CLI${ANSI.reset}: 已在右侧 Dev 面板中聚焦工作区 ${displayPath(target)}（也可使用 vim / nano 直接编辑）`, isPiped);
      }

      default:
        return cmdFail(`zsh: command not found: ${cmd}`, 127);
    }
  }

  function runBrew(args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0];
    if (!sub || sub === "--version" || sub === "-v") {
      return cmdOk("Homebrew 4.4.22\nHomebrew/homebrew-core (arm64_tahoe)", isPiped);
    }
    if (sub === "shellenv") {
      return cmdOk(`export HOMEBREW_PREFIX="/opt/homebrew";\nexport HOMEBREW_CELLAR="/opt/homebrew/Cellar";\nexport HOMEBREW_REPOSITORY="/opt/homebrew";\nexport PATH="/opt/homebrew/bin:/opt/homebrew/sbin\${PATH+:\$PATH}";`, isPiped);
    }
    if (sub === "doctor") {
      emitSignal("devCmd", "brew-doctor");
      return cmdOk(
        `${ANSI.green}${ANSI.bold}Your system is ready to brew.${ANSI.reset}\n${ANSI.dim}Prefix: /opt/homebrew (Apple Silicon arm64) · Xcode CLT: 已安装${ANSI.reset}`,
        isPiped
      );
    }
    if (sub === "update") {
      return cmdOk(`${ANSI.green}==>${ANSI.reset} Updating Homebrew...\nAlready up-to-date.`, isPiped);
    }
    if (sub === "list" || sub === "ls") {
      emitSignal("devCmd", "brew-list");
      const caskOnly = args.includes("--cask");
      if (caskOnly) return cmdOk((d.brew.casks || []).sort().join("\n"), isPiped);
      const formulae = [...new Set(d.brew.installed)].sort();
      const casks = [...new Set(d.brew.casks || [])].sort();
      const lines = [
        `${ANSI.cyan}${ANSI.bold}==> Formulae${ANSI.reset}`,
        formulae.join("  "),
        "",
        `${ANSI.cyan}${ANSI.bold}==> Casks${ANSI.reset}`,
        casks.join("  ")
      ];
      return cmdOk(lines.join("\n"), isPiped);
    }
    if (sub === "search") {
      const q = (args[1] || "").toLowerCase();
      const fHits = Object.keys(BREW_CATALOG).filter(k => k.includes(q) || BREW_CATALOG[k].desc.toLowerCase().includes(q));
      const cHits = Object.keys(BREW_CASKS).filter(k => k.includes(q) || BREW_CASKS[k].desc.toLowerCase().includes(q));
      const out = [`${ANSI.cyan}==> Formulae${ANSI.reset}`, fHits.join("  ") || "(无匹配)"];
      if (cHits.length) out.push("", `${ANSI.cyan}==> Casks${ANSI.reset}`, cHits.join("  "));
      return cmdOk(out.join("\n"), isPiped);
    }
    if (sub === "info") {
      const pkg = args[1];
      if (!pkg) return cmdFail("brew info: 请指定包名，例如 brew info jq");
      const meta = BREW_CATALOG[pkg] || BREW_CASKS[pkg];
      const installed = d.brew.installed.includes(pkg) || (d.brew.casks || []).includes(pkg);
      const ver = meta?.ver || "1.0.0";
      const desc = meta?.desc || `macOS developer package (${pkg})`;
      return cmdOk(
        `${ANSI.cyan}==>${ANSI.reset} ${ANSI.bold}${pkg}${ANSI.reset}: stable ${ver} (bottled)\n${desc}\n/opt/homebrew/Cellar/${pkg}/${ver} (${installed ? `${ANSI.green}已安装${ANSI.reset}` : "未安装"})`,
        isPiped
      );
    }
    if (sub === "install") {
      const isCask = args.includes("--cask");
      const pkgs = args.slice(1).filter(a => !a.startsWith("-"));
      if (!pkgs.length) return cmdFail("brew install: 请指定软件包名，例如 brew install jq");
      const lines = [];
      for (const pkg of pkgs) {
        if (isCask) {
          const meta = BREW_CASKS[pkg] || { ver: "1.0.0" };
          d.brew.casks ||= [];
          if (!d.brew.casks.includes(pkg)) d.brew.casks.push(pkg);
          lines.push(`${ANSI.cyan}==>${ANSI.reset} Downloading https://formulae.brew.sh/cask/${pkg}-${meta.ver}-arm64.dmg`);
          lines.push(`${ANSI.cyan}==>${ANSI.reset} Installing Cask ${ANSI.bold}${pkg}${ANSI.reset}`);
          lines.push(`${ANSI.green}✓ ${pkg} was successfully installed!${ANSI.reset}`);
        } else {
          const meta = BREW_CATALOG[pkg] || { ver: "1.4.0" };
          if (!d.brew.installed.includes(pkg)) d.brew.installed.push(pkg);
          const binPath = "/opt/homebrew/bin/" + pkg;
          if (!d.fs[binPath]) {
            d.fs[binPath] = { kind: "file", mode: 0o755, mtime: Date.now(), content: `#!/bin/sh\n# arm64 bottle (${pkg} ${meta.ver})\n` };
          }
          if (meta.service && !d.brew.services[pkg]) {
            d.brew.services[pkg] = { status: "stopped", port: meta.port || 5432, plist: `~/Library/LaunchAgents/homebrew.mxcl.${pkg}.plist` };
          }
          lines.push(`${ANSI.cyan}==>${ANSI.reset} Fetching ${ANSI.bold}${pkg}${ANSI.reset}`);
          lines.push(`${ANSI.cyan}==>${ANSI.reset} Pouring ${pkg}--${meta.ver}.arm64_tahoe.bottle.tar.gz`);
          lines.push(`${ANSI.green}✓ /opt/homebrew/Cellar/${pkg}/${meta.ver}: 18 files, 3.2MB${ANSI.reset}`);
        }
      }
      safeSave();
      emitSignal("devCmd", "brew-install");
      return cmdOk(lines.join("\n"), isPiped);
    }
    if (sub === "uninstall" || sub === "remove") {
      const pkgs = args.slice(1).filter(a => !a.startsWith("-"));
      if (!pkgs.length) return cmdFail("brew uninstall: 请指定软件包名");
      for (const pkg of pkgs) {
        d.brew.installed = d.brew.installed.filter(x => x !== pkg);
        d.brew.casks = (d.brew.casks || []).filter(x => x !== pkg);
      }
      safeSave();
      return cmdOk(`Uninstalling ${pkgs.join(", ")}... 完成。`, isPiped);
    }
    if (sub === "services") {
      emitSignal("devCmd", "brew-services");
      const act = args[1] || "list";
      const svcName = args[2];
      if (act === "list" || act === "ls") {
        const hdr = `${ANSI.bold}${"Name".padEnd(18)} ${"Status".padEnd(10)} ${"User".padEnd(10)} File${ANSI.reset}`;
        const rows = Object.entries(d.brew.services).map(([name, info]) => {
          const st = info.status === "started" ? `${ANSI.green}started${ANSI.reset}   ` : `${ANSI.dim}none${ANSI.reset}      `;
          return `${name.padEnd(18)} ${st} ${"guest".padEnd(10)} ${info.plist}`;
        });
        return cmdOk([hdr, ...rows].join("\n"), isPiped);
      }
      if (!svcName || !d.brew.services[svcName]) {
        return cmdFail(`Error: Service '${svcName || ""}' not found. 可用服务：${Object.keys(d.brew.services).join(", ")}`);
      }
      const svc = d.brew.services[svcName];
      if (act === "start" || act === "restart") {
        svc.status = "started";
        const existing = findProcByPort(svc.port);
        if (!existing) {
          registerProcess({
            id: `dev-brew-${svcName}`,
            name: `${svcName} (:${svc.port})`,
            shortName: svcName,
            cmdline: `/opt/homebrew/opt/${svcName}/bin/${svcName.split("@")[0]}`,
            serviceKind: "brew-service",
            project: svcName,
            glyph: "hard-drive",
            tone: "#0ea5e9",
            runState: `监听 :${svc.port}`,
            cpu: 0.6,
            mem: 68.0,
            port: svc.port,
            openFiles: [`TCP 127.0.0.1:${svc.port} (LISTEN)`]
          });
        }
        safeSave();
        return cmdOk(`${ANSI.green}==>${ANSI.reset} Successfully ${act === "restart" ? "restarted" : "started"} \`${svcName}\` (监听端口 :${svc.port})`, isPiped);
      }
      if (act === "stop") {
        svc.status = "stopped";
        killProcess(`dev-brew-${svcName}`, false);
        safeSave();
        return cmdOk(`${ANSI.yellow}==>${ANSI.reset} Successfully stopped \`${svcName}\``, isPiped);
      }
    }
    return cmdFail(`Error: Unknown brew command '${sub}'. 试试 brew doctor / brew list / brew install <pkg>`);
  }

  function runNvm(args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0] || "ls";
    if (sub === "--version" || sub === "-v") return cmdOk("0.40.1", isPiped);
    if (sub === "current") return cmdOk("v" + d.nvm.current, isPiped);
    if (sub === "ls" || sub === "list") {
      emitSignal("devCmd", "nvm-list");
      const rows = d.nvm.versions.map(v =>
        v === d.nvm.current ? `${ANSI.green}->     v${v}${ANSI.reset}` : `       v${v}`
      );
      rows.push(`default -> v${d.nvm.current}`);
      rows.push(`lts/* -> v22.14.0`);
      return cmdOk(rows.join("\n"), isPiped);
    }
    if (sub === "use") {
      const target = String(args[1] || "").replace(/^v/, "");
      if (!target) return cmdFail("nvm use: 请指定版本号，例如 nvm use 20 或 nvm use 22.14.0");
      const hit = d.nvm.versions.find(v => v === target || v.startsWith(target + "."));
      if (!hit) return cmdFail(`N/A: version "${target}" is not yet installed.\n请先运行 nvm install ${target}`);
      d.nvm.current = hit;
      safeSave();
      emitSignal("devCmd", "nvm-use");
      refreshAllApps({ terminal: true });
      return cmdOk(`Now using node ${ANSI.green}v${hit}${ANSI.reset} (npm v10.9.2)`, isPiped);
    }
    if (sub === "install" || sub === "i") {
      let target = String(args[1] || "22.14.0").replace(/^v/, "");
      if (target === "--lts" || target === "lts") target = "22.14.0";
      if (/^\d+$/.test(target)) target = target + ".0.0";
      if (!d.nvm.versions.includes(target)) d.nvm.versions.push(target);
      d.nvm.current = target;
      safeSave();
      emitSignal("devCmd", "nvm-use");
      refreshAllApps({ terminal: true });
      return cmdOk(`Downloading and installing node v${target} (arm64)...\nNow using node ${ANSI.green}v${target}${ANSI.reset}`, isPiped);
    }
    return cmdFail(`nvm: 未知子命令 '${sub}'（支持 ls / use / install / current）`);
  }

  function runNode(t, args, isPiped) {
    const d = ensureDevEnv();
    if (!args.length || args.includes("-v") || args.includes("--version")) {
      emitSignal("devCmd", "node-run");
      return cmdOk("v" + d.nvm.current, isPiped);
    }
    const evalIdx = args.findIndex(a => a === "-e" || a === "-p");
    if (evalIdx >= 0) {
      const code = args[evalIdx + 1] || "";
      emitSignal("devCmd", "node-run");
      try {
        const res = runSandboxedJs(code);
        if (args[evalIdx] === "-p" && res.lastVal !== undefined) {
          res.logs.push(typeof res.lastVal === "string" ? res.lastVal : JSON.stringify(res.lastVal));
        }
        return cmdOk(res.logs.join("\n"), isPiped);
      } catch (e) {
        return cmdFail(`Uncaught ${e.message || e}`, 1);
      }
    }
    const fileArg = args.find(a => !a.startsWith("-"));
    if (fileArg) {
      const code = readFile(fileArg, t.cwd);
      if (code == null) return cmdFail(`node: Cannot find module '${fileArg}'`, 1);
      emitSignal("devCmd", "node-run");
      const baseDir = parentDirOf(normalizePath(fileArg, t.cwd));
      try {
        const res = runSandboxedJs(code, {}, mod => {
          const target = normalizePath(mod, baseDir);
          const mSrc = readFile(target) || readFile(target + ".js");
          return mSrc ? runSandboxedJs(mSrc).exports : {};
        });
        const output = res.logs.length ? res.logs.join("\n") : (res.exports?.renderSummary ? JSON.stringify(res.exports.renderSummary(), null, 2) : "");
        return cmdOk(output, isPiped);
      } catch (e) {
        return cmdFail(`Uncaught ${e.message || e}`, 1);
      }
    }
    return cmdOk("v" + d.nvm.current, isPiped);
  }

  function runNpm(t, args, isPiped, toolName = "npm", ctx = {}) {
    const sub = args[0];
    if (!sub || sub === "-v" || sub === "--version") {
      return cmdOk(toolName === "pnpm" ? "10.6.1" : "10.9.2", isPiped);
    }
    if (sub === "test" || sub === "t" || (sub === "run" && args[1] === "test")) {
      emitSignal("devCmd", "npm-test");
      return runVitestSuite(isPiped);
    }
    if (sub === "dev" || (sub === "run" && args[1] === "dev")) {
      let port = 5173;
      const pIdx = args.indexOf("--port");
      if (pIdx > 0 && /^\d+$/.test(args[pIdx + 1] || "")) port = Number(args[pIdx + 1]);
      const started = startViteServer(port, "macdeck-web");
      if (!started.ok) return cmdFail(started.error, 1);
      emitSignal("devCmd", "npm-dev");
      const p = started.proc;
      const bgTag = ctx.background ? `[1] ${p.pid}\n` : "";
      const lines = [
        `${bgTag}${ANSI.dim}> macdeck-web@1.0.0 dev\n> vite --port ${port}${ANSI.reset}`,
        "",
        `  ${ANSI.green}${ANSI.bold}VITE v6.2.0${ANSI.reset}  ${ANSI.dim}ready in ${started.already ? "running" : "142 ms"}${ANSI.reset}`,
        "",
        `  ${ANSI.green}→${ANSI.reset}  ${ANSI.bold}Local:${ANSI.reset}   ${ANSI.cyan}http://localhost:${port}/${ANSI.reset}`,
        `  ${ANSI.green}→${ANSI.reset}  ${ANSI.bold}API:${ANSI.reset}     ${ANSI.cyan}http://localhost:${port}/api/health${ANSI.reset}`,
        `  ${ANSI.dim}PID ${p.pid} 已在后台监听 · 试试 open http://localhost:${port} 或 lsof -i :${port}${ANSI.reset}`
      ];
      return cmdOk(lines.join("\n"), isPiped);
    }
    if (sub === "build" || (sub === "run" && args[1] === "build")) {
      return cmdOk(
        `${ANSI.cyan}vite v6.2.0${ANSI.reset} ${ANSI.green}building for production...${ANSI.reset}\n✓ 12 modules transformed.\ndist/index.html                0.48 kB │ gzip: 0.31 kB\ndist/assets/app-C8f2kA1.js     1.94 kB │ gzip: 0.92 kB\n${ANSI.green}✓ built in 284ms${ANSI.reset}`,
        isPiped
      );
    }
    if (sub === "install" || sub === "i" || sub === "add") {
      const pkgs = args.slice(1).filter(a => !a.startsWith("-"));
      const pkgTxt = pkgs.length ? `added ${pkgs.length} package(s) (${pkgs.join(", ")})` : "up to date, audited 64 packages";
      return cmdOk(`${pkgTxt} in 620ms\n${ANSI.green}found 0 vulnerabilities${ANSI.reset}`, isPiped);
    }
    if (sub === "list" || sub === "ls") {
      return cmdOk(`macdeck-web@1.0.0 /Users/guest/projects/macdeck-web\n├── lucide-static@0.468.0\n├── vite@6.2.0\n└── vitest@3.0.7`, isPiped);
    }
    return cmdFail(`${toolName}: 未知命令 '${sub}'（试试 ${toolName} test / ${toolName} run dev / ${toolName} run build）`);
  }

  function runUv(t, args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0];
    if (!sub || sub === "--version" || sub === "-V") {
      return cmdOk(`uv ${d.python.uvVersion} (Homebrew arm64)`, isPiped);
    }
    if (sub === "venv") {
      const rel = args[1] && !args[1].startsWith("-") ? args[1] : ".venv";
      const venvPath = normalizePath(rel, t.cwd);
      mkdirPath(venvPath + "/bin", true, "home");
      writeFile(venvPath + "/bin/activate", "home", `# Virtual environment activate script for ${venvPath}\nexport VIRTUAL_ENV="${venvPath}"\n`, false);
      d.python.venvs[venvPath] = {
        python: d.python.version,
        packages: { fastapi: "0.115.6", uvicorn: "0.34.0", pydantic: "2.10.4", pytest: "8.3.4", httpx: "0.28.1" }
      };
      safeSave();
      emitSignal("devCmd", "uv-venv");
      return cmdOk(
        `Using CPython ${d.python.version}\nCreating virtual environment at: ${ANSI.cyan}${rel}${ANSI.reset}\nActivate with: ${ANSI.green}source ${rel}/bin/activate${ANSI.reset}`,
        isPiped
      );
    }
    if (sub === "pip") return runPip(args.slice(1), isPiped);
    if (sub === "run") {
      const target = args[1];
      if (target === "pytest") {
        emitSignal("devCmd", "pytest-run");
        return runPytestSuite(args.includes("-v"), isPiped);
      }
      if (target === "python" || target === "python3") {
        return runPython(t, args.slice(2), isPiped);
      }
      return cmdOk(`uv run: 已执行 ${args.slice(1).join(" ")}`, isPiped);
    }
    if (sub === "sync") {
      return cmdOk(`Resolved 12 packages in 24ms\n${ANSI.green}Audited 12 packages in 4ms${ANSI.reset}`, isPiped);
    }
    return cmdFail(`uv: 未知子命令 '${sub}'（试试 uv venv / uv pip list / uv run pytest）`);
  }

  function runPython(t, args, isPiped) {
    const d = ensureDevEnv();
    if (!args.length || args.includes("-V") || args.includes("--version")) {
      return cmdOk(`Python ${d.python.version}`, isPiped);
    }
    if (args[0] === "-m") {
      const mod = args[1];
      if (mod === "venv") {
        const dir = args[2] || ".venv";
        return runUv(t, ["venv", dir], isPiped);
      }
      if (mod === "pytest") {
        emitSignal("devCmd", "pytest-run");
        return runPytestSuite(args.includes("-v"), isPiped);
      }
      if (mod === "pip") return runPip(args.slice(2), isPiped);
      if (mod === "http.server") {
        const port = /^\d+$/.test(args[2] || "") ? Number(args[2]) : 8000;
        const started = startPythonServer(port, cwdToPosix(t.cwd));
        if (!started.ok) return cmdFail(started.error, 1);
        emitSignal("devCmd", "npm-dev");
        return cmdOk(
          `${ANSI.green}Serving HTTP on :: port ${port}${ANSI.reset} (${ANSI.cyan}http://localhost:${port}/${ANSI.reset}) ...\n${ANSI.dim}PID ${started.proc.pid} 已在后台运行 · 试试 curl -s http://localhost:${port}/api/health | jq${ANSI.reset}`,
          isPiped
        );
      }
      return cmdFail(`python3: No module named ${mod}`);
    }
    const cIdx = args.indexOf("-c");
    if (cIdx >= 0) {
      const code = args[cIdx + 1] || "";
      try {
        const res = runSandboxedPy(code, {}, null, cwdToPosix(t.cwd));
        return cmdOk(res.logs.join("\n"), isPiped);
      } catch (e) {
        return cmdFail(`Traceback (most recent call last):\n  ${e.message || e}`, 1);
      }
    }
    const fileArg = args.find(a => !a.startsWith("-"));
    if (fileArg) {
      const code = readFile(fileArg, t.cwd);
      if (code == null) return cmdFail(`python3: can't open file '${fileArg}': [Errno 2] No such file or directory`, 2);
      try {
        const res = runSandboxedPy(code, {}, null, cwdToPosix(t.cwd));
        return cmdOk(res.logs.join("\n"), isPiped);
      } catch (e) {
        return cmdFail(`Traceback (most recent call last):\n  ${e.message || e}`, 1);
      }
    }
    return cmdOk(`Python ${d.python.version}`, isPiped);
  }

  function runPip(args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0] || "list";
    const activeVenv = d.python.activeVenv && d.python.venvs[d.python.activeVenv];
    const pkgs = activeVenv ? activeVenv.packages : {
      fastapi: "0.115.6", uvicorn: "0.34.0", pydantic: "2.10.4", pytest: "8.3.4", httpx: "0.28.1", pip: "24.3.1", uv: d.python.uvVersion
    };
    if (sub === "--version" || sub === "-V") {
      return cmdOk(`pip 24.3.1 from ${d.python.activeVenv || "/opt/homebrew/lib"}/python3.12/site-packages/pip`, isPiped);
    }
    if (sub === "list" || sub === "freeze") {
      emitSignal("devCmd", "pip-list");
      const entries = Object.entries(pkgs).sort(([a], [b]) => a.localeCompare(b));
      if (sub === "freeze") return cmdOk(entries.map(([k, v]) => `${k}==${v}`).join("\n"), isPiped);
      const lines = [
        `${ANSI.bold}${"Package".padEnd(18)} Version${ANSI.reset}`,
        "------------------ -------",
        ...entries.map(([k, v]) => `${k.padEnd(18)} ${v}`)
      ];
      return cmdOk(lines.join("\n"), isPiped);
    }
    if (sub === "install") {
      const names = args.slice(1).filter(a => !a.startsWith("-"));
      if (!names.length) return cmdFail("pip install: 请指定包名");
      for (const n of names) {
        const clean = n.split(/[=<>]/)[0];
        pkgs[clean] = "1.2.0";
      }
      safeSave();
      emitSignal("devCmd", "pip-list");
      return cmdOk(`Collecting ${names.join(", ")}\n${ANSI.green}Successfully installed ${names.map(n => n.split(/[=<>]/)[0] + "-1.2.0").join(" ")}${ANSI.reset}`, isPiped);
    }
    return cmdFail(`pip: 未知子命令 '${sub}'`);
  }

  function runSource(t, args, isPiped) {
    const d = ensureDevEnv();
    const target = args[0];
    if (!target) return cmdFail("source: 缺少脚本文件路径，例如 source ~/.zshrc 或 source .venv/bin/activate");
    const norm = normalizePath(target, t.cwd);
    if (norm.endsWith("/bin/activate")) {
      const venvRoot = parentDirOf(parentDirOf(norm));
      if (!d.python.venvs[venvRoot] && !d.fs[norm]) {
        return cmdFail(`source: no such file or directory: ${target}\n提示：请先运行 uv venv 或 python3 -m venv .venv`);
      }
      d.python.activeVenv = venvRoot;
      if (!d.python.venvs[venvRoot]) {
        d.python.venvs[venvRoot] = { python: d.python.version, packages: { fastapi: "0.115.6", uvicorn: "0.34.0", pytest: "8.3.4", httpx: "0.28.1" } };
      }
      safeSave();
      emitSignal("devCmd", "venv-activate");
      refreshAllApps({ terminal: true });
      return cmdOk(`${ANSI.green}已激活 Python 虚拟环境 (${baseNameOf(venvRoot)})${ANSI.reset} → Python ${d.python.version}`, isPiped);
    }

    const text = readFile(target, t.cwd);
    if (text == null) return cmdFail(`source: no such file or directory: ${target}`);
    // Parse export KEY=VAL and alias k=v lines cleanly
    let loadedExports = 0;
    let loadedAliases = 0;
    for (const rawLine of text.split("\n")) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const expM = line.match(/^export\s+([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (expM) {
        const val = expM[2].trim().replace(/^["']|["']$/g, "");
        if (t.env) t.env[expM[1]] = val.replace(/\$HOME/g, HOME_POSIX).replace(/\$PATH/g, "/usr/local/bin:/usr/bin:/bin");
        d.envRc[expM[1]] = val;
        loadedExports++;
      }
      const aliM = line.match(/^alias\s+([A-Za-z0-9_.-]+)=(.*)$/);
      if (aliM && typeof data !== "undefined" && data) {
        data.shellAliases ||= {};
        data.shellAliases[aliM[1]] = aliM[2].trim().replace(/^["']|["']$/g, "");
        loadedAliases++;
      }
    }
    safeSave();
    emitSignal("devCmd", "source-rc");
    return cmdOk(`${ANSI.green}✓${ANSI.reset} 已重新加载 ${displayPath(norm)}（生效 ${loadedExports} 项环境变量，${loadedAliases} 条别名）`, isPiped);
  }

  function runSshKeygen(args, isPiped) {
    let keyType = "ed25519";
    let comment = "guest@macdeck.local";
    let outPath = "/Users/guest/.ssh/id_ed25519";
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "-t" && args[i + 1]) keyType = args[++i];
      else if (args[i] === "-C" && args[i + 1]) comment = args[++i];
      else if (args[i] === "-f" && args[i + 1]) outPath = normalizePath(args[++i], "home");
    }
    if (keyType === "rsa" && !args.includes("-f")) outPath = "/Users/guest/.ssh/id_rsa";

    const d = ensureDevEnv();
    ensureDevParents(d, outPath);
    const seed = shortHash(outPath + comment + Date.now());
    const priv = `-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW\nQyNTUxOQAAACBMacDeck${seed}SimulatedPrivateKeyMaterialDoNotUseInProd==\n-----END OPENSSH PRIVATE KEY-----\n`;
    const pub = `ssh-${keyType} AAAAC3NzaC1lZDI1NTE5AAAAIMacDeck${seed}AppleSiliconTahoeKey ${comment}\n`;
    d.fs[outPath] = { kind: "file", mode: 0o600, mtime: Date.now(), content: priv };
    d.fs[outPath + ".pub"] = { kind: "file", mode: 0o644, mtime: Date.now(), content: pub };
    safeSave();
    emitSignal("devCmd", "ssh-keygen");

    const lines = [
      `Generating public/private ${keyType} key pair.`,
      `Your identification has been saved in ${ANSI.cyan}${displayPath(outPath)}${ANSI.reset}`,
      `Your public key has been saved in ${ANSI.cyan}${displayPath(outPath + ".pub")}${ANSI.reset}`,
      `The key fingerprint is:`,
      `SHA256:MacDeck${seed}aB9kL2pQ8rT5vX ${comment}`,
      `+--[ED25519 256]--+`,
      `|    .o+=+*o      |`,
      `|   . o+oB.o      |`,
      `|    + .=*O .     |`,
      `|   . E .+=+      |`,
      `|    .   S+.      |`,
      `+----[SHA256]-----+`
    ];
    return cmdOk(lines.join("\n"), isPiped);
  }

  function runSsh(args, isPiped) {
    const d = ensureDevEnv();
    const target = args.find(a => !a.startsWith("-")) || "";
    const hasKey = !!d.fs["/Users/guest/.ssh/id_ed25519"] || !!d.fs["/Users/guest/.ssh/id_rsa"];
    emitSignal("devCmd", "ssh");
    if (target.includes("github.com")) {
      if (!hasKey) {
        return cmdFail("git@github.com: Permission denied (publickey).\n提示：先运行 ssh-keygen -t ed25519 生成密钥对！", 255);
      }
      return cmdOk(`${ANSI.green}Hi guest-dev!${ANSI.reset} You've successfully authenticated, but GitHub does not provide shell access.`, isPiped);
    }
    if (!target) return cmdFail("usage: ssh [-T] user@hostname");
    return cmdOk(`ssh: 练习室已验证目标 ${target} 的配置（密钥状态：${hasKey ? "已就绪" : "未生成"}）`, isPiped);
  }

  function runChmod(t, args, isPiped) {
    const clean = args.filter(a => a !== "-v" && a !== "-R");
    if (clean.length < 2) return cmdFail("usage: chmod <mode> <file...>\n示例：chmod +x scripts/deploy.sh 或 chmod 600 ~/.ssh/id_ed25519");
    const modeSpec = clean[0];
    const files = clean.slice(1);
    const out = [];
    for (const f of files) {
      const r = chmodPath(f, modeSpec, t.cwd);
      if (!r.ok) return cmdFail(r.error, 1);
      if (args.includes("-v")) {
        out.push(`${displayPath(r.path)}: mode -> ${formatModeString(r.mode, false)} (${r.mode.toString(8).padStart(3, "0")})`);
      }
    }
    emitSignal("devCmd", "chmod");
    return cmdOk(out.join("\n"), isPiped);
  }

  function runXattr(t, args, isPiped) {
    if (!args.length) return cmdFail("usage: xattr [-l|-d attr|-w attr val|-c] <file>");
    let op = "list", longFmt = false, attrName = "", attrVal = "";
    const files = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === "-l" || a === "-lr" || a === "-rl") longFmt = true;
      else if (a === "-r") continue;
      else if (a === "-d" && args[i + 1]) { op = "delete"; attrName = args[++i]; }
      else if (a === "-p" && args[i + 1]) { op = "get"; attrName = args[++i]; }
      else if (a === "-w" && args[i + 2]) { op = "set"; attrName = args[++i]; attrVal = args[++i]; }
      else if (a === "-c") { op = "clear"; }
      else if (!a.startsWith("-")) files.push(a);
    }
    if (!files.length) return cmdFail("xattr: 请指定目标文件，例如 xattr -l scripts/deploy.sh");
    const out = [];
    for (const f of files) {
      const r = xattrPath(f, op, attrName, attrVal, t.cwd);
      if (!r.ok) return cmdFail(r.error, 1);
      if (op === "list") {
        for (const [k, v] of Object.entries(r.attrs)) {
          out.push(longFmt ? `${ANSI.yellow}${k}${ANSI.reset}: ${v}` : k);
        }
      } else if (op === "get") {
        out.push(r.value);
      }
    }
    emitSignal("devCmd", "xattr");
    return cmdOk(out.join("\n"), isPiped);
  }

  function runGh(t, args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0];
    emitSignal("devCmd", "gh");
    if (!sub || sub === "--version") return cmdOk("gh version 2.67.0 (2026-02-18)\nhttps://github.com/cli/cli/releases/tag/v2.67.0", isPiped);
    if (sub === "auth") {
      return cmdOk(
        `github.com\n  ${ANSI.green}✓${ANSI.reset} Logged in to github.com account ${ANSI.bold}${d.ghAuth.user}${ANSI.reset} (keyring)\n  - Active account: true\n  - Git operations protocol: ${d.ghAuth.protocol}\n  - Token scopes: 'gist', 'read:org', 'repo'`,
        isPiped
      );
    }
    if (sub === "repo") {
      const repoRoot = findRepoRoot(t.cwd);
      const name = repoRoot ? baseNameOf(repoRoot) : "macdeck-web";
      return cmdOk(`${ANSI.bold}guest-dev/${name}${ANSI.reset}\nMacDeck local engineering practice repository (Apple Silicon Tahoe)\nDefault branch: main · Visibility: PRIVATE`, isPiped);
    }
    if (sub === "pr") {
      const act = args[1] || "status";
      if (act === "list") {
        const rows = d.prs.map(pr => `#${pr.number}\t${pr.title}\t${ANSI.cyan}${pr.branch}${ANSI.reset}\t${pr.state === "OPEN" ? ANSI.green + "OPEN" + ANSI.reset : ANSI.magenta + pr.state + ANSI.reset}`);
        return cmdOk(rows.join("\n"), isPiped);
      }
      if (act === "status") {
        const repoRoot = findRepoRoot(t.cwd);
        const curBranch = repoRoot ? d.git.repos[repoRoot]?.branch : "main";
        const openPrs = d.prs.filter(p => p.state === "OPEN");
        const lines = [
          `Relevant pull requests in ${ANSI.bold}guest-dev/${repoRoot ? baseNameOf(repoRoot) : "macdeck-web"}${ANSI.reset}`,
          "",
          `Current branch (${ANSI.cyan}${curBranch}${ANSI.reset}):`,
          `  There is no pull request associated with [${curBranch}]`,
          "",
          `Created by you:`,
          ...openPrs.map(p => `  #${p.number}  ${p.title} [${p.branch}]  ${ANSI.green}✓ Checks passing${ANSI.reset}`)
        ];
        return cmdOk(lines.join("\n"), isPiped);
      }
      if (act === "create") {
        let title = "";
        const tIdx = args.indexOf("--title");
        if (tIdx > 0 && args[tIdx + 1]) title = args[tIdx + 1];
        const tShort = args.indexOf("-t");
        if (!title && tShort > 0 && args[tShort + 1]) title = args[tShort + 1];
        const repoRoot = findRepoRoot(t.cwd);
        const br = repoRoot ? d.git.repos[repoRoot]?.branch : "feat/update";
        const num = (d.prs[0]?.number || 12) + 1;
        title ||= `feat: changes from ${br}`;
        d.prs.unshift({ number: num, title, state: "OPEN", branch: br, author: "guest-dev", checks: "passing" });
        safeSave();
        return cmdOk(`${ANSI.green}✓${ANSI.reset} Created pull request #${num}: ${title}\nhttps://github.com/guest-dev/macdeck-web/pull/${num}`, isPiped);
      }
    }
    return cmdOk(`gh ${args.join(" ")}: 已完成`, isPiped);
  }

  function runLsof(args, isPiped) {
    emitSignal("devCmd", "lsof");
    let filterPort = null;
    for (let i = 0; i < args.length; i++) {
      const m = args[i].match(/:(\d+)$/);
      if (m) filterPort = Number(m[1]);
      else if (args[i] === "-i" && args[i + 1]) {
        const m2 = args[i + 1].match(/:(\d+)$/);
        if (m2) filterPort = Number(m2[1]);
      }
    }
    const procs = [..._devProcs.values()].filter(p => p.port && (filterPort == null || p.port === filterPort));
    if (!procs.length) {
      return cmdOk("", isPiped);
    }
    const header = `${ANSI.bold}${"COMMAND".padEnd(11)} ${"PID".padEnd(6)} ${"USER".padEnd(8)} ${"FD".padEnd(5)} ${"TYPE".padEnd(6)} ${"NODE".padEnd(5)} NAME${ANSI.reset}`;
    const rows = procs.map(p =>
      `${p.shortName.slice(0, 10).padEnd(11)} ${ANSI.yellow}${String(p.pid).padEnd(6)}${ANSI.reset} ${"guest".padEnd(8)} ${"22u".padEnd(5)} ${"IPv4".padEnd(6)} ${"TCP".padEnd(5)} ${ANSI.cyan}127.0.0.1:${p.port}${ANSI.reset} (LISTEN)`
    );
    return cmdOk([header, ...rows].join("\n"), isPiped);
  }

  function runKill(args, isPiped) {
    if (args.includes("-l")) return cmdOk("HUP INT QUIT ILL TRAP ABRT EMT FPE KILL BUS SEGV SYS PIPE ALRM TERM", isPiped);
    const forced = args.includes("-9") || args.includes("-KILL") || args.includes("-SIGKILL");
    const pids = args.filter(a => /^\d+$/.test(a)).map(Number);
    if (!pids.length) return cmdFail("usage: kill [-9] <pid>\n提示：先运行 lsof -i :5173 查看端口占用 PID");
    const out = [];
    for (const pid of pids) {
      const res = killProcess(pid, forced);
      if (!res.ok) return cmdFail(`kill: kill ${pid} failed: no such process`, 1);
      out.push(`${ANSI.yellow}已终止进程${ANSI.reset} PID ${pid} (${res.proc.name})${res.proc.port ? `，端口 :${res.proc.port} 已释放` : ""}`);
    }
    emitSignal("devCmd", "kill");
    return cmdOk(out.join("\n"), isPiped);
  }

  function runLocalCurl(args, isPiped) {
    const urlArg = args.find(a => /(?:^|\/\/)(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])/i.test(a));
    if (!urlArg) return cmdFail("curl: 缺少 URL 参数", 2);
    const normalized = /^https?:\/\//i.test(urlArg) ? urlArg : "http://" + urlArg;
    let parsed;
    try { parsed = new URL(normalized); } catch { return cmdFail(`curl: (3) URL rejected: ${urlArg}`, 3); }
    const port = Number(parsed.port) || 80;
    const reqPath = parsed.pathname + parsed.search;

    emitSignal("devCmd", "curl-local");
    const res = handleLocalHttp(port, reqPath);
    if (!res) {
      return cmdFail(
        `curl: (7) Failed to connect to ${parsed.hostname} port ${port}: Connection refused\n提示：请先启动本地服务（例如 npm run dev & 或 python3 -m http.server ${port} &）`,
        7
      );
    }
    const headOnly = args.includes("-I") || args.includes("--head");
    const includeHeaders = args.includes("-i") || headOnly;
    const hdr = `HTTP/1.1 ${res.status} OK\nContent-Type: ${res.contentType}\nX-Powered-By: MacDeck-LocalDev\nContent-Length: ${byteLen(res.body)}`;
    if (headOnly) return cmdOk(hdr, isPiped);
    if (includeHeaders) return cmdOk(hdr + "\n\n" + res.body, isPiped);
    return cmdOk(res.body, isPiped);
  }

  function runJq(t, args, stdin, isPiped) {
    let rawMode = false;
    let compact = false;
    const pos = [];
    for (const a of args) {
      if (a === "-r" || a === "--raw-output") rawMode = true;
      else if (a === "-c" || a === "--compact-output") compact = true;
      else if (!a.startsWith("-")) pos.push(a);
    }
    let filter = ".";
    let fileArg = null;
    if (pos.length === 1) {
      if (pos[0].startsWith(".") || ["keys", "length", "type"].includes(pos[0])) filter = pos[0];
      else fileArg = pos[0];
    } else if (pos.length >= 2) {
      filter = pos[0];
      fileArg = pos[1];
    }

    const rawText = fileArg ? readFile(fileArg, t.cwd) : stdin;
    if (rawText == null) return cmdFail(fileArg ? `jq: error: Could not open file ${fileArg}` : "jq: 缺少 JSON 输入（可通过管道 | jq 或指定文件）", 2);
    let dataObj;
    try { dataObj = JSON.parse(stripAnsi(rawText)); } catch (e) { return cmdFail(`jq: parse error: ${e.message}`, 4); }

    emitSignal("devCmd", "jq");
    const outVal = evalJqFilter(dataObj, filter);
    if (rawMode && typeof outVal === "string") return cmdOk(outVal, isPiped);
    if (compact || isPiped) return cmdOk(JSON.stringify(outVal, null, compact ? 0 : 2), isPiped);
    return cmdOk(colorizeJson(outVal, 0), isPiped);
  }

  function runSed(t, args, stdin, isPiped) {
    let inPlace = false;
    let expr = "";
    const files = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === "-i") {
        inPlace = true;
        // BSD macOS sed: -i '' has empty backup extension argument
        if (args[i + 1] === "" || args[i + 1] === ".bak") i++;
      } else if (a === "-e" && args[i + 1]) {
        expr = args[++i];
      } else if (!a.startsWith("-") && !expr) {
        expr = a;
      } else if (!a.startsWith("-")) {
        files.push(a);
      }
    }
    if (!expr) return cmdFail("usage: sed [-i ''] 's/old/new/[g]' [file]");
    const subM = expr.match(/^s(.)((?:\\.|[^])*?)\1((?:\\.|[^])*?)\1([gi]*)$/);
    if (!subM) return cmdFail(`sed: 仅支持标准替换表达式 s/原文本/新文本/[g]，收到：${expr}`);
    const delim = subM[1];
    const patRaw = subM[2].replaceAll("\\" + delim, delim);
    const repRaw = subM[3].replaceAll("\\" + delim, delim);
    const flags = subM[4] || "";
    let re;
    try { re = new RegExp(patRaw, flags); } catch (e) { return cmdFail(`sed: 正则表达式错误: ${e.message}`); }

    emitSignal("devCmd", "sed");
    if (files.length) {
      const outputs = [];
      for (const f of files) {
        const content = readFile(f, t.cwd);
        if (content == null) return cmdFail(`sed: ${f}: No such file or directory`, 1);
        const transformed = content.split("\n").map(line => line.replace(re, repRaw)).join("\n");
        if (inPlace) {
          const wr = writeFile(f, t.cwd, transformed, false);
          if (!wr.ok) return cmdFail(`sed: ${wr.error}`, 1);
        } else {
          outputs.push(transformed);
        }
      }
      return cmdOk(outputs.join("\n"), isPiped);
    }
    if (stdin != null) {
      const transformed = String(stdin).split("\n").map(line => line.replace(re, repRaw)).join("\n");
      return cmdOk(transformed, isPiped);
    }
    return cmdFail("sed: 缺少输入文件或管道内容");
  }

  function runAwk(t, args, stdin, isPiped) {
    let sep = null;
    let prog = "";
    const files = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === "-F" && args[i + 1]) sep = args[++i];
      else if (a.startsWith("-F") && a.length > 2) sep = a.slice(2);
      else if (!a.startsWith("-") && !prog) prog = a;
      else if (!a.startsWith("-")) files.push(a);
    }
    if (!prog) return cmdFail("usage: awk [-F sep] '{print $1}' [file]");
    const text = files.length ? files.map(f => readFile(f, t.cwd) ?? "").join("\n") : (stdin ?? "");
    const lines = stripAnsi(text).split("\n");
    const patM = prog.match(/^\s*\/([^/]+)\/\s*\{([\s\S]*)\}\s*$/);
    const filterRe = patM ? new RegExp(patM[1]) : null;
    const body = (patM ? patM[2] : prog.replace(/^\s*\{|\}\s*$/g, "")).trim();
    const printM = body.match(/^print\s*(.*)$/);
    const out = [];
    lines.forEach((line, idx) => {
      if (filterRe && !filterRe.test(line)) return;
      const fields = sep ? line.split(sep) : line.trim().split(/\s+/).filter(Boolean);
      if (!printM || !printM[1]) { out.push(line); return; }
      const parts = printM[1].split(",").map(tok => {
        const s = tok.trim();
        if (s === "$0") return line;
        if (s === "NR") return String(idx + 1);
        if (s === "NF") return String(fields.length);
        if (s === "$NF") return fields[fields.length - 1] || "";
        const numM = s.match(/^\$(\d+)$/);
        if (numM) return fields[Number(numM[1]) - 1] || "";
        return s.replace(/^["']|["']$/g, "");
      });
      out.push(parts.join(" "));
    });
    emitSignal("devCmd", "awk");
    return cmdOk(out.join("\n"), isPiped);
  }

  function runDiff(t, args, isPiped) {
    const pos = args.filter(a => !a.startsWith("-"));
    if (pos.length < 2) return cmdFail("usage: diff [-u] <file1> <file2>");
    const a = readFile(pos[0], t.cwd);
    const b = readFile(pos[1], t.cwd);
    if (a == null) return cmdFail(`diff: ${pos[0]}: No such file or directory`, 2);
    if (b == null) return cmdFail(`diff: ${pos[1]}: No such file or directory`, 2);
    emitSignal("devCmd", "diff");
    const u = unifiedDiff(a, b, pos[0], pos[1]);
    if (!u) return cmdOk("", isPiped);
    return cmdFail("", 1, isPiped ? u : colorizeDiff(u), isPiped);
  }

  function runTmux(args, isPiped) {
    const d = ensureDevEnv();
    emitSignal("devCmd", "tmux");
    const sub = args[0] || "ls";
    if (sub === "-V") return cmdOk("tmux 3.5a", isPiped);
    if (sub === "ls" || sub === "list-sessions") {
      const entries = Object.values(d.tmux.sessions);
      if (!entries.length) return cmdFail("no server running on /private/tmp/tmux-501/default", 1);
      const rows = entries.map(s => `${ANSI.cyan}${s.name}${ANSI.reset}: ${s.windows} windows (created ${new Date(s.created).toLocaleTimeString("zh-CN")}) [${s.panes} pane(s)]`);
      return cmdOk(rows.join("\n"), isPiped);
    }
    if (sub === "new" || sub === "new-session") {
      const sIdx = args.indexOf("-s");
      const name = (sIdx > 0 && args[sIdx + 1]) ? args[sIdx + 1] : `session-${Object.keys(d.tmux.sessions).length}`;
      d.tmux.sessions[name] = { name, windows: 1, panes: 1, created: Date.now() };
      safeSave();
      return cmdOk(`${ANSI.green}✓${ANSI.reset} 已创建 tmux 会话 ${ANSI.cyan}[${name}]${ANSI.reset}（1 window · 1 pane · 提示：终端内按 ⌘D 可直接原生分屏）`, isPiped);
    }
    if (sub === "split-window" || sub === "splitw") {
      const first = Object.values(d.tmux.sessions)[0];
      if (first) { first.panes++; safeSave(); }
      return cmdOk(`${ANSI.green}✓${ANSI.reset} tmux 已拆分窗格（当前窗格数：${first ? first.panes : 2}）`, isPiped);
    }
    if (sub === "kill-session") {
      const tIdx = args.indexOf("-t");
      const name = tIdx > 0 ? args[tIdx + 1] : Object.keys(d.tmux.sessions)[0];
      if (!name || !d.tmux.sessions[name]) return cmdFail(`can't find session: ${name || ""}`);
      delete d.tmux.sessions[name];
      safeSave();
      return cmdOk(`已结束 tmux 会话 [${name}]`, isPiped);
    }
    if (sub === "attach" || sub === "a") {
      const tIdx = args.indexOf("-t");
      const name = (tIdx > 0 && args[tIdx + 1]) ? args[tIdx + 1] : Object.keys(d.tmux.sessions)[0];
      if (!name || !d.tmux.sessions[name]) return cmdFail("no sessions to attach");
      return cmdOk(`[attached to tmux session ${ANSI.cyan}${name}${ANSI.reset}]`, isPiped);
    }
    return cmdFail(`tmux: 未知命令 '${sub}'（支持 new -s <名> / ls / split-window / kill-session -t <名>）`);
  }

  function runDocker(args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0];
    if (!sub || sub === "--version" || sub === "-v") return cmdOk("Docker version 28.0.1, build 068a01e (Apple Silicon arm64)", isPiped);
    if (sub === "ps") {
      emitSignal("devCmd", "docker-ps");
      const all = args.includes("-a") || args.includes("--all");
      const list = d.docker.containers.filter(c => all || c.running);
      const hdr = `${ANSI.bold}${"CONTAINER ID".padEnd(14)} ${"IMAGE".padEnd(19)} ${"STATUS".padEnd(24)} ${"PORTS".padEnd(20)} NAMES${ANSI.reset}`;
      const rows = list.map(c => `${c.id.padEnd(14)} ${c.image.padEnd(19)} ${(c.running ? ANSI.green : ANSI.dim)}${c.status.padEnd(24)}${ANSI.reset} ${c.ports.padEnd(20)} ${c.name}`);
      return cmdOk([hdr, ...rows].join("\n"), isPiped);
    }
    if (sub === "images") {
      emitSignal("devCmd", "docker-ps");
      const hdr = `${ANSI.bold}${"REPOSITORY".padEnd(16)} ${"TAG".padEnd(12)} ${"IMAGE ID".padEnd(14)} ${"CREATED".padEnd(15)} SIZE${ANSI.reset}`;
      const rows = d.docker.images.map(im => `${im.repo.padEnd(16)} ${im.tag.padEnd(12)} ${im.id.padEnd(14)} ${im.created.padEnd(15)} ${im.size}`);
      return cmdOk([hdr, ...rows].join("\n"), isPiped);
    }
    if (sub === "compose") {
      const act = args[1];
      if (act === "up") {
        emitSignal("devCmd", "docker-up");
        const c = d.docker.containers[0];
        if (c) {
          c.running = true;
          c.status = "Up Less than a second";
          c.ports = "0.0.0.0:5432->5432/tcp";
          if (!findProcByPort(5432)) {
            registerProcess({
              id: "dev-docker-pg",
              name: "docker (postgres :5432)",
              shortName: "com.docker",
              cmdline: "docker-compose up postgres:16-alpine",
              serviceKind: "docker",
              project: c.name,
              glyph: "hard-drive",
              tone: "#2496ed",
              runState: "监听 :5432",
              cpu: 1.1,
              mem: 142.0,
              port: 5432,
              openFiles: ["TCP 127.0.0.1:5432 (LISTEN)"]
            });
          }
        }
        safeSave();
        return cmdOk(`[+] Running 2/2\n ${ANSI.green}✔${ANSI.reset} Network macdeck_default     Created\n ${ANSI.green}✔${ANSI.reset} Container macdeck-postgres  Started`, isPiped);
      }
      if (act === "down") {
        emitSignal("devCmd", "docker-ps");
        for (const c of d.docker.containers) {
          c.running = false;
          c.status = "Exited (0) just now";
          c.ports = "5432/tcp";
        }
        killProcess("dev-docker-pg", false);
        safeSave();
        return cmdOk(`[+] Running 2/2\n ${ANSI.green}✔${ANSI.reset} Container macdeck-postgres  Stopped\n ${ANSI.green}✔${ANSI.reset} Network macdeck_default     Removed`, isPiped);
      }
    }
    if (sub === "logs") {
      const target = args[1];
      const c = d.docker.containers.find(x => x.name === target || x.id.startsWith(target || "")) || d.docker.containers[0];
      if (!c) return cmdFail(`Error: No such container: ${target}`);
      return cmdOk((c.logs || []).join("\n"), isPiped);
    }
    if (sub === "start" || sub === "stop") {
      const target = args[1];
      const c = d.docker.containers.find(x => x.name === target || x.id.startsWith(target || ""));
      if (!c) return cmdFail(`Error: No such container: ${target}`);
      c.running = sub === "start";
      c.status = c.running ? "Up Less than a second" : "Exited (0) just now";
      if (!c.running) killProcess("dev-docker-pg", false);
      safeSave();
      emitSignal("devCmd", sub === "start" ? "docker-up" : "docker-ps");
      return cmdOk(c.name, isPiped);
    }
    return cmdFail(`docker: '${sub}' is not a docker command. 试试 docker ps -a / docker images / docker compose up -d`);
  }

  function runOllama(args, isPiped) {
    const d = ensureDevEnv();
    const sub = args[0] || "list";
    if (sub === "--version" || sub === "-v") return cmdOk("ollama version is 0.6.2 (Apple Silicon Metal)", isPiped);
    if (sub === "list" || sub === "ls") {
      emitSignal("devCmd", "ollama-list");
      const hdr = `${ANSI.bold}${"NAME".padEnd(24)} ${"ID".padEnd(14)} ${"SIZE".padEnd(10)} MODIFIED${ANSI.reset}`;
      const rows = d.ollama.models.map(name => {
        const m = OLLAMA_META[name] || { id: shortHash(name) + "9a3b0", size: "4.1 GB", modified: "just now" };
        return `${ANSI.cyan}${name.padEnd(24)}${ANSI.reset} ${m.id.padEnd(14)} ${m.size.padEnd(10)} ${m.modified}`;
      });
      return cmdOk([hdr, ...rows].join("\n"), isPiped);
    }
    if (sub === "pull") {
      const model = args[1];
      if (!model) return cmdFail("usage: ollama pull <model>");
      if (!d.ollama.models.includes(model)) d.ollama.models.push(model);
      safeSave();
      emitSignal("devCmd", "ollama-list");
      return cmdOk(`pulling manifest\npulling ${model} 100% ████████████████████ 4.1 GB\nverifying sha256 digest\n${ANSI.green}success${ANSI.reset}`, isPiped);
    }
    if (sub === "serve") {
      const proc = startOllamaServer();
      emitSignal("devCmd", "ollama-list");
      return cmdOk(`${ANSI.green}Ollama server listening on http://127.0.0.1:11434${ANSI.reset} (Apple Silicon Metal GPU · PID ${proc.pid})`, isPiped);
    }
    if (sub === "ps") {
      emitSignal("devCmd", "ollama-list");
      if (!d.ollama.running) return cmdOk("NAME    ID    SIZE    PROCESSOR    UNTIL", isPiped);
      return cmdOk(`NAME                  ID            SIZE      PROCESSOR    UNTIL\nqwen2.5-coder:7b      2b0496514337  5.1 GB    100% GPU     4 minutes from now`, isPiped);
    }
    if (sub === "run") {
      const model = args[1];
      if (!model) return cmdFail("usage: ollama run <model> [prompt]");
      const prompt = args.slice(2).join(" ").trim();
      if (!d.ollama.models.includes(model)) d.ollama.models.push(model);
      startOllamaServer();
      safeSave();
      emitSignal("devCmd", "ollama-run");
      const reply = prompt
        ? `本地模型 ${model}（Metal GPU 68 tok/s）回复：\n针对「${prompt}」：在 Apple Silicon Mac 上，推荐使用原生 arm64 工具链（/opt/homebrew）配合隔离虚拟环境（nvm / uv）与 Git 分支工作流，既安全又高效。`
        : `已加载本地模型 ${model}（Apple Silicon Unified Memory · 100% Metal GPU）。\n提示：可直接附带提问，例如：ollama run ${model} "解释 macOS 端口排查 lsof"`;
      return cmdOk(`${ANSI.magenta}▸ ${model}${ANSI.reset}\n${reply}`, isPiped);
    }
    return cmdFail(`ollama: unknown command '${sub}'（试试 ollama list / ollama run qwen2.5-coder:7b "你好" / ollama serve）`);
  }

  // =========================================================================
  // SAFARI LOCALHOST LIVE PREVIEW BRIDGE
  // =========================================================================
  function localSiteKey(rawUrl) {
    const s = String(rawUrl || "").trim();
    if (!s) return "";
    if (s.startsWith("local~")) return s;
    const m = s.match(/^(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::(\d+))(\/.*)?$/i);
    if (!m) return "";
    const port = Number(m[1]);
    if (!port || port > 65535) return "";
    const path = m[2] || "/";
    return `local~${port}${path}`;
  }

  function parseLocalKey(siteKey) {
    if (!siteKey || !siteKey.startsWith("local~")) return null;
    const rest = siteKey.slice(6);
    const slash = rest.indexOf("/");
    const port = Number(slash >= 0 ? rest.slice(0, slash) : rest);
    const path = slash >= 0 ? rest.slice(slash) : "/";
    return { port, path };
  }

  function localDisplayUrl(siteKey) {
    const info = parseLocalKey(siteKey);
    if (!info) return String(siteKey || "");
    return `http://localhost:${info.port}${info.path === "/" ? "" : info.path}`;
  }

  function localSiteDetails(siteKey) {
    const info = parseLocalKey(siteKey);
    if (!info) return null;
    const proc = findProcByPort(info.port);
    const title = info.port === 5173
      ? "MacDeck 开发者商店 (localhost:5173)"
      : info.port === 8000
        ? "py-api 接口文档 (localhost:8000)"
        : `localhost:${info.port}`;
    return {
      title,
      sub: proc ? `运行中 · PID ${proc.pid}` : `localhost:${info.port}`,
      glyph: "code",
      color: info.port === 8000 ? "#12a57a" : "#646cff",
      localDev: true,
      port: info.port,
      path: info.path
    };
  }

  function renderLocalhost(siteKey, w) {
    const info = parseLocalKey(siteKey);
    if (!info) return "";
    const { port, path } = info;
    const proc = findProcByPort(port);

    if (!proc) {
      const startHint = port === 8000
        ? "cd ~/projects/py-api && python3 -m http.server 8000 &"
        : `cd ~/projects/macdeck-web && npm run dev &`;
      return `<div class="dev-local-page dev-local-offline">
        <div class="dev-local-card">
          <div class="dev-local-icon">${safeIcon("wifi-off", 34)}</div>
          <h2>Safari 浏览器无法连接到本地服务器</h2>
          <p class="dev-local-url">http://localhost:${port}${safeEsc(path)}</p>
          <p class="dev-local-desc">本机回环端口 <code>:${port}</code> 当前没有正在监听的进程。请先在终端启动开发服务器，或直接点击下方快捷按钮启动。</p>
          <div class="dev-local-cmd"><code>${safeEsc(startHint)}</code></div>
          <div class="dev-local-actions">
            <button type="button" class="primary" data-do="devLocalStart:${port}">${safeIcon("play", 14)} 启动 :${port} 开发服</button>
            <button type="button" class="soft" data-do="devLocalOpenTerm:${port}">${safeIcon("terminal", 14)} 打开终端</button>
            <button type="button" class="soft" data-do="devLocalReload">${safeIcon("rotate-cw", 14)} 重新载入</button>
          </div>
        </div>
      </div>`;
    }

    emitSignal("devLocalhost", String(port));

    // Record deduped page render hit for Ports request log
    const pageKey = `${port}:${path}`;
    const nowMs = Date.now();
    if (!path.startsWith("/api/") && (pageKey !== lastPageLogKey || nowMs - lastPageLogAt > 400)) {
      lastPageLogKey = pageKey;
      lastPageLogAt = nowMs;
      recordHttpHit(port, path || "/", 200, 8);
    }

    const hmr = _devHmr[port];
    const hmrBanner = hmr
      ? `<div class="dev-local-result pass dev-local-hmr" role="status" style="margin-bottom:12px;display:flex;align-items:center;gap:6px">${safeIcon("circle-check", 14)} <b>${port === 8000 ? "Uvicorn Reload" : "Vite HMR"}</b> updated <code>${safeEsc(hmr.file)}</code> <span>(${hmr.ms}ms)</span></div>`
      : "";

    // JSON / API route view
    if (path.startsWith("/api/") || port === 11434) {
      const resp = handleLocalHttp(port, path);
      return `<div class="dev-local-page">
        ${hmrBanner}
        <div class="dev-local-hero">
          <div>
            <span class="dev-local-badge ok">${safeIcon("circle-check", 13)} HTTP ${resp?.status || 200} OK · PID ${proc.pid}</span>
            <h2>localhost:${port}${safeEsc(path)}</h2>
            <p>${safeEsc(resp?.contentType || "application/json")} · 实时回环响应</p>
          </div>
          <div class="dev-local-actions">
            <button type="button" class="soft" data-do="devLocalApi:${port}|/">${safeIcon("globe", 14)} 返回主页</button>
            <button type="button" class="soft" data-do="devLocalReload">${safeIcon("rotate-cw", 14)} 刷新</button>
            <button type="button" class="soft" data-do="devLocalOpenTerm:${port}">${safeIcon("terminal", 14)} 终端</button>
          </div>
        </div>
        <div class="dev-local-card">
          <div class="dev-local-json"><code>${safeEsc(resp?.body || "{}")}</code></div>
        </div>
      </div>`;
    }

    // Live interactive Vite macdeck-web preview
    if (port === 5173 || proc.serviceKind === "vite") {
      const htmlSrc = readFile("/Users/guest/projects/macdeck-web/index.html") || "";
      const h1Match = htmlSrc.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
      const pMatch = htmlSrc.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
      const heading = h1Match ? h1Match[1].trim() : "MacDeck 开发者商店";
      const subline = pMatch ? pMatch[1].trim() : "Vite + Vitest 本地实时热更新预览";

      const exp = evaluateMacdeckWebExports();
      const catalog = [
        { name: "MacBook Pro 铝合金支架", price: 200, discount: 15, expected: 170 },
        { name: "Thunderbolt 4 扩展坞", price: 100, discount: 20, expected: 80 },
        { name: "静音矮轴机械键盘", price: 99, discount: 0, expected: 99 }
      ];
      let allHealthy = !exp.error;
      const cards = catalog.map(item => {
        let computed = item.price;
        let formatted = `¥${item.price.toFixed(2)}`;
        let okItem = false;
        if (!exp.error && typeof exp.exports?.calculateDiscount === "function") {
          try {
            computed = exp.exports.calculateDiscount(item.price, item.discount);
            formatted = typeof exp.exports.formatPrice === "function" ? exp.exports.formatPrice(computed) : `¥${Number(computed).toFixed(2)}`;
            okItem = computed === item.expected;
          } catch {
            formatted = "计算错误";
          }
        }
        if (!okItem) allHealthy = false;
        return `<div class="dev-local-item ${okItem ? "ok" : "bug"}">
          <div class="dev-local-item-top">
            <b>${safeEsc(item.name)}</b>
            <span class="dev-local-tag">${item.discount ? `立减 ${item.discount}%` : "原价"}</span>
          </div>
          <div class="dev-local-price-row">
            <span class="dev-local-orig">原价 ¥${item.price.toFixed(2)}</span>
            <strong class="dev-local-final">${safeEsc(formatted)}</strong>
          </div>
          ${okItem
            ? `<small class="dev-local-note ok">${safeIcon("check", 12)} 价格与单元测试预期一致 (¥${item.expected.toFixed(2)})</small>`
            : `<small class="dev-local-note bug">${safeIcon("circle-x", 12)} 实时检测到 Bug：当前算得 ${safeEsc(formatted)}，预期 ¥${item.expected.toFixed(2)}</small>`}
        </div>`;
      }).join("");

      // Live Interactive Price Playground ("试算折扣")
      const presets = [
        [200, 15],
        [499, 20],
        [999, 30]
      ];
      const pgPrice = _devPlayground.price;
      const pgDisc = _devPlayground.discount;
      const pgExpected = Math.round(pgPrice * (1 - pgDisc / 100) * 100) / 100;
      let pgResult = pgPrice;
      let pgFormatted = `¥${pgPrice.toFixed(2)}`;
      let pgOk = false;
      if (!exp.error && typeof exp.exports?.calculateDiscount === "function") {
        try {
          pgResult = exp.exports.calculateDiscount(pgPrice, pgDisc);
          pgFormatted = typeof exp.exports.formatPrice === "function" ? exp.exports.formatPrice(pgResult) : `¥${Number(pgResult).toFixed(2)}`;
          pgOk = Math.abs(pgResult - pgExpected) < 0.005;
        } catch {
          pgFormatted = "计算异常";
        }
      }
      const presetBtns = presets.map(([pr, dc]) => {
        const active = pr === pgPrice && dc === pgDisc;
        return `<button type="button" class="dev-local-btn dev-local-preset${active ? " primary" : ""}" data-do="devLocalCalc:${pr}|${dc}">¥${pr} / ${dc}%</button>`;
      }).join("");
      const playground = `<div class="dev-local-card dev-local-playground" style="margin-top:12px">
        <div class="dev-local-item-top" style="flex-wrap:wrap;gap:8px">
          <b>${safeIcon("sliders-horizontal", 13)} 试算折扣（实时调用 <code>calculateDiscount</code>）</b>
          <div class="dev-local-actions" style="margin-top:0">${presetBtns}</div>
        </div>
        <div class="dev-local-result ${pgOk ? "pass" : "fail"}" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
          <span>calculateDiscount(${pgPrice}, ${pgDisc}) → <strong>${safeEsc(pgFormatted)}</strong></span>
          <span>${pgOk ? `✓ 与预期 ¥${pgExpected.toFixed(2)} 一致` : `× 预期 ¥${pgExpected.toFixed(2)}（公式异常）`}</span>
        </div>
      </div>`;

      return `<div class="dev-local-page">
        ${hmrBanner}
        <div class="dev-local-hero">
          <div>
            <span class="dev-local-badge ${allHealthy ? "ok" : "warn"}">
              ${safeIcon(allHealthy ? "circle-check" : "info", 13)}
              ${allHealthy ? "Vite HMR 就绪 · 折扣逻辑正常" : "Vite HMR 运行中 · 检测到 src/utils.js 折扣 Bug"}
            </span>
            <h2>${safeEsc(heading)}</h2>
            <p>${safeEsc(subline)}</p>
          </div>
          <div class="dev-local-actions">
            <button type="button" class="soft" data-do="devLocalReload">${safeIcon("rotate-cw", 14)} 刷新预览</button>
            <button type="button" class="soft" data-do="devLocalApi:5173|/api/health">${safeIcon("code", 14)} /api/health</button>
            <button type="button" class="soft" data-do="devLocalOpenTerm:5173">${safeIcon("terminal", 14)} 打开终端</button>
          </div>
        </div>
        <div class="dev-local-grid">${cards}</div>
        ${playground}
        <div class="dev-local-foot">
          <span>数据源：<code>~/projects/macdeck-web/src/utils.js</code>（保存修改自动触发 Vite HMR 热更新）</span>
          <span>PID ${proc.pid} · Node v${safeEsc(ensureDevEnv().nvm.current)}</span>
        </div>
      </div>`;
    }

    // Live Python FastAPI preview (:8000)
    const pyMod = evaluatePyApiModule();
    let health = { status: "ok", service: "py-api", version: "0.2.0" };
    let rl = { remaining: 13, allowed: false, limit: 10 };
    try { if (pyMod.vars?.get_health) health = pyMod.vars.get_health(); } catch { /* ignore */ }
    try { if (pyMod.vars?.compute_rate_limit) rl = pyMod.vars.compute_rate_limit(3, 10); } catch { /* ignore */ }
    const pyHealthy = rl.remaining === 7 && rl.allowed === true;

    return `<div class="dev-local-page">
      ${hmrBanner}
      <div class="dev-local-hero">
        <div>
          <span class="dev-local-badge ${pyHealthy ? "ok" : "warn"}">
            ${safeIcon(pyHealthy ? "circle-check" : "info", 13)}
            ${pyHealthy ? "py-api 运行中 · pytest 逻辑正常" : "py-api 运行中 · compute_rate_limit 存在 Bug"}
          </span>
          <h2>py-api 本地接口调试台 (:${port})</h2>
          <p>实时求值 <code>~/projects/py-api/app/main.py</code> · Python ${safeEsc(ensureDevEnv().python.version)}</p>
        </div>
        <div class="dev-local-actions">
          <button type="button" class="soft" data-do="devLocalApi:${port}|/api/health">${safeIcon("code", 14)} /api/health</button>
          <button type="button" class="soft" data-do="devLocalApi:${port}|/api/items">${safeIcon("list", 14)} /api/items</button>
          <button type="button" class="soft" data-do="devLocalReload">${safeIcon("rotate-cw", 14)} 刷新</button>
        </div>
      </div>
      <div class="dev-local-card">
        <div class="dev-local-item-top"><b>GET /api/rate-limit (requests=3, limit=10)</b><span class="dev-local-tag">${pyHealthy ? "PASS" : "BUG"}</span></div>
        <div class="dev-local-json"><code>${safeEsc(JSON.stringify(rl, null, 2))}</code></div>
        <small class="dev-local-note ${pyHealthy ? "ok" : "bug"}">${pyHealthy ? "✓ 配额计算正常（剩余 7 次，允许放行）" : "× 当前返回 remaining=" + rl.remaining + "，预期 remaining=7, allowed=true"}</small>
      </div>
      <div class="dev-local-card">
        <div class="dev-local-item-top"><b>GET /api/health</b><span class="dev-local-tag">200 OK</span></div>
        <div class="dev-local-json"><code>${safeEsc(JSON.stringify(health, null, 2))}</code></div>
      </div>
    </div>`;
  }

  // =========================================================================
  // DEV INSPECTOR SIDEBAR (ZERO <input> AND ZERO <pre>!)
  // =========================================================================
  function inspectorMarkup(w, t) {
    const d = ensureDevEnv();
    const tab = w?.state?.inspectorTab || "git";
    const tabs = [
      ["git", "Git", "merge"],
      ["ports", "端口", "radio"],
      ["mcp", "MCP", "wrench"],
      ["context", "上下文", "files"]
    ];

    const nav = `<div class="dev-insp-tabs" role="tablist">${tabs.map(([id, label, glyph]) =>
      `<button type="button" role="tab" aria-selected="${tab === id}" class="dev-insp-tab${tab === id ? " on" : ""}" data-do="devInspTab:${id}">${safeIcon(glyph, 13)}<span>${label}</span></button>`
    ).join("")}</div>`;

    let body = "";
    if (tab === "git") {
      const repoRoot = findRepoRoot(t?.cwd || "/Users/guest/projects/macdeck-web") || "/Users/guest/projects/macdeck-web";
      const repo = d.git.repos[repoRoot];
      const st = repo ? computeRepoStatus(repo) : null;
      const changes = st ? [
        ...st.stagedChanges.map(c => ({ badge: "S " + c.status, cls: "add", path: c.path })),
        ...st.unstagedChanges.map(c => ({ badge: "M " + c.status, cls: "mod", path: c.path })),
        ...st.untracked.map(u => ({ badge: "??", cls: "mod", path: u }))
      ] : [];
      const commits = [];
      if (repo) {
        let cur = repo.branches[repo.branch];
        while (cur && repo.commits[cur] && commits.length < 4) {
          commits.push(repo.commits[cur]);
          cur = repo.commits[cur].parent;
        }
      }
      body = `<div class="dev-insp-sec">
        <div class="dev-insp-head"><b>${safeEsc(baseNameOf(repoRoot))}</b><span class="dev-pill">${safeEsc(repo?.branch || "main")}${st?.dirty ? " *" : ""}</span></div>
        <div class="dev-insp-actions">
          <button type="button" class="dev-btn" data-do="devGitStage:${safeEsc(repoRoot)}">${safeIcon("plus", 12)} 暂存全部</button>
          <button type="button" class="dev-btn" data-do="devGitCommit:${safeEsc(repoRoot)}">${safeIcon("check", 12)} 快速提交</button>
        </div>
        <div class="dev-insp-label">变更文件 (${changes.length})</div>
        ${changes.length
          ? `<div class="dev-insp-list">${changes.map(c => `<div class="dev-insp-row"><span class="dev-badge ${c.cls}">${safeEsc(c.badge)}</span><code>${safeEsc(c.path)}</code></div>`).join("")}</div>`
          : `<div class="dev-insp-empty">工作区干净，无未提交修改</div>`}
        <div class="dev-insp-label">最近提交</div>
        <div class="dev-insp-list">${commits.map(c => `<div class="dev-insp-row"><code class="dev-git-hash" style="flex:none">${safeEsc(c.hash)}</code><span class="dev-git-msg">${safeEsc(c.message)}</span></div>`).join("")}</div>
      </div>`;
    } else if (tab === "ports") {
      const procs = [..._devProcs.values()];
      const recentHits = _devHttpLogs.slice(0, 6);
      body = `<div class="dev-insp-sec">
        <div class="dev-insp-head"><b>本地服务与端口</b><span class="dev-pill">${procs.length} 运行中</span></div>
        ${procs.length
          ? `<div class="dev-insp-list">${procs.map(p => `<div class="dev-insp-card">
              <div class="dev-insp-row"><b>${safeEsc(p.name)}</b><span class="dev-pill">PID ${p.pid}</span></div>
              <div class="dev-insp-actions">
                ${p.port ? `<button type="button" class="dev-btn" data-do="devOpenPort:${p.port}">${safeIcon("globe", 12)} 在 Safari 打开</button>` : ""}
                <button type="button" class="dev-btn danger" data-do="devKillPort:${p.pid}">${safeIcon("octagon-x", 12)} 结束</button>
              </div>
            </div>`).join("")}</div>`
          : `<div class="dev-insp-empty">暂无监听中的开发服务</div>
            <div class="dev-insp-actions">
              <button type="button" class="dev-btn" data-do="devLocalStart:5173">${safeIcon("play", 12)} 启动 :5173</button>
              <button type="button" class="dev-btn" data-do="devLocalStart:8000">${safeIcon("play", 12)} 启动 :8000</button>
            </div>`}
        ${recentHits.length ? `<div class="dev-insp-label">最近请求日志</div>
        <div class="dev-insp-list">${recentHits.map(h => `<div class="dev-insp-row dev-http-row">
          <span class="dev-badge ${h.status < 400 ? "add" : "mod"}">${h.status}</span>
          <code>${safeEsc(h.method)} ${safeEsc(h.path)}</code>
          <small>:${h.port} · ${h.ms}ms</small>
        </div>`).join("")}</div>` : ""}
      </div>`;
    } else if (tab === "mcp") {
      const servers = Object.values(d.mcp.servers || {});
      const availableCatalog = Object.keys(d.mcp.catalog || {}).filter(k => !d.mcp.servers[k]);
      body = `<div class="dev-insp-sec">
        <div class="dev-insp-head"><b>MCP 服务器</b><span class="dev-pill">${servers.filter(s => s.enabled).length} 已启用</span></div>
        <div class="dev-insp-list">${servers.map(s => `<div class="dev-insp-card">
          <div class="dev-insp-row"><b>${safeEsc(s.name)}</b><span class="dev-pill ${s.enabled ? "ok" : ""}">${s.enabled ? "已连接" : "已停用"}</span></div>
          <small>${safeEsc(s.description || (s.tools || []).join(", "))}</small>
          <div class="dev-insp-actions">
            <button type="button" class="dev-btn" data-do="devMcpToggle:${safeEsc(s.name)}">${s.enabled ? "停用" : "启用"}</button>
            <button type="button" class="dev-btn" data-do="devMcpTest:${safeEsc(s.name)}">${safeIcon("circle-play", 12)} 测试</button>
          </div>
        </div>`).join("")}</div>
        ${availableCatalog.length ? `<div class="dev-insp-label">推荐生态</div>
        <div class="dev-insp-actions">${availableCatalog.slice(0, 3).map(k =>
          `<button type="button" class="dev-btn" data-do="devMcpAdd:${safeEsc(k)}">${safeIcon("plus", 12)} ${safeEsc(k)}</button>`
        ).join("")}</div>` : ""}
      </div>`;
    } else {
      const repoRoot = findRepoRoot(t?.cwd || "/Users/guest/projects/macdeck-web") || "/Users/guest/projects/macdeck-web";
      const isPyRepo = repoRoot.includes("py-api") || (!!statPath(repoRoot + "/pyproject.toml") && !statPath(repoRoot + "/package.json"));
      const ctxFiles = [
        [repoRoot + "/CLAUDE.md", "CLAUDE.md"],
        [repoRoot + "/AGENTS.md", "AGENTS.md"],
        [repoRoot + "/GEMINI.md", "GEMINI.md"],
        ...(isPyRepo
          ? [[repoRoot + "/pyproject.toml", "pyproject.toml"], [repoRoot + "/app/main.py", "app/main.py"]]
          : [[repoRoot + "/package.json", "package.json"], [repoRoot + "/src/utils.js", "src/utils.js"]]),
        ["/Users/guest/.zshrc", "~/.zshrc"]
      ];
      body = `<div class="dev-insp-sec">
        <div class="dev-insp-head"><b>Agent 与 Shell 上下文</b><span class="dev-pill">${safeEsc(baseNameOf(repoRoot))}</span></div>
        <div class="dev-insp-list">${ctxFiles.map(([p, label]) => {
          const st = statPath(p);
          return `<button type="button" class="dev-insp-row dev-insp-row-btn" style="width:100%;background:transparent;padding:3px 4px;border-radius:5px;text-align:left;cursor:pointer" data-do="devOpenFile:${safeEsc(p)}" title="点击用 vim 打开 ${safeEsc(label)}">
            <code>${safeEsc(label)}</code>
            <span class="dev-pill ${st ? "ok" : ""}">${st ? `${st.size} B` : "未创建"}</span>
          </button>`;
        }).join("")}</div>
        <div class="dev-insp-actions">
          <button type="button" class="dev-btn" data-do="devEditClaudeMd:${safeEsc(repoRoot)}">${safeIcon("pen-line", 12)} 生成/更新 CLAUDE.md</button>
        </div>
      </div>`;
    }

    return `<aside class="dev-inspector" aria-label="开发者检查器">
      <div class="dev-insp-title">
        <span>${safeIcon("code", 14)} Dev 检查器</span>
        <button type="button" class="dev-insp-close" data-do="termInspectorToggle" title="收起面板" aria-label="收起面板">${safeIcon("x", 13)}</button>
      </div>
      ${nav}
      <div class="dev-insp-body">${body}</div>
    </aside>`;
  }

  // =========================================================================
  // UI ACTION COMMAND HANDLER (Inspector + Localhost Preview)
  // =========================================================================
  function envCommand(action, arg, w, el) {
    const d = ensureDevEnv();
    switch (action) {
      case "devInspTab": {
        if (!w || w.app !== "terminal") return true;
        w.state.inspector = true;
        w.state.inspectorTab = arg || "git";
        if (typeof draw === "function") draw(w);
        return true;
      }
      case "devGitStage": {
        const root = arg || "/Users/guest/projects/macdeck-web";
        const res = runGit({ cwd: root }, ["add", "."], false);
        if (typeof toast === "function") toast(res.status === 0 ? "已暂存当前仓库全部改动 (git add .)" : res.stderr);
        if (w && typeof draw === "function") draw(w);
        return true;
      }
      case "devGitCommit": {
        const root = arg || "/Users/guest/projects/macdeck-web";
        runGit({ cwd: root }, ["add", "."], false);
        const res = runGit({ cwd: root }, ["commit", "-m", "chore: snapshot from Dev Inspector"], false);
        if (typeof toast === "function") toast(res.status === 0 ? "提交成功！" : "工作区暂无可提交修改");
        if (w && typeof draw === "function") draw(w);
        return true;
      }
      case "devOpenPort": {
        const port = Number(arg) || 5173;
        const url = `http://localhost:${port}/`;
        if (typeof launch === "function") {
          const sw = launch("safari");
          if (sw && typeof browse === "function") browse(sw, url);
        }
        return true;
      }
      case "devKillPort": {
        const res = killProcess(arg, true);
        if (res.ok) {
          emitSignal("devCmd", "kill");
          if (typeof toast === "function") toast(`已结束 ${res.proc.name}`);
        }
        if (w && typeof draw === "function") draw(w);
        return true;
      }
      case "devMcpToggle": {
        const s = d.mcp.servers[arg];
        if (!s) return true;
        s.enabled = !s.enabled;
        s.status = s.enabled ? "connected" : "disabled";
        safeSave();
        emitSignal("agentMcp", "list");
        if (w && typeof draw === "function") draw(w);
        return true;
      }
      case "devMcpTest": {
        const s = d.mcp.servers[arg];
        if (!s) return true;
        emitSignal("agentMcp", "call");
        if (typeof toast === "function") toast(`MCP「${s.name}」连通正常 · 可用工具 ${(s.tools || []).length} 个`);
        return true;
      }
      case "devMcpAdd": {
        const meta = d.mcp.catalog?.[arg];
        if (!meta) return true;
        d.mcp.servers[arg] = { name: arg, ...meta, transport: "stdio", enabled: true, status: "connected" };
        safeSave();
        emitSignal("agentMcp", "add");
        if (typeof toast === "function") toast(`已挂载 MCP 服务器：${arg}`);
        if (w && typeof draw === "function") draw(w);
        return true;
      }
      case "devEditClaudeMd": {
        const root = arg || "/Users/guest/projects/macdeck-web";
        const content = `# ${baseNameOf(root)} 项目指令 (CLAUDE.md)\n\n## 构建与测试\n- 测试命令：\`${root.includes("py-api") ? "pytest -v" : "npm test"}\`\n- 启动开发服：\`${root.includes("py-api") ? "python3 -m http.server 8000 &" : "npm run dev &"}\`\n\n## 工程规范\n- 修改逻辑前先检查对应单元测试并运行验证。\n- 保持改动最小化并提交清晰 Commit Message。\n`;
        writeFile(root + "/CLAUDE.md", "home", content, false);
        emitSignal("agentSlash", "/init");
        if (typeof toast === "function") toast(`已写入 ${displayPath(root)}/CLAUDE.md`);
        if (w && typeof draw === "function") draw(w);
        return true;
      }
      case "devLocalStart": {
        const port = Number(arg) || 5173;
        if (port === 8000) startPythonServer(8000, "/Users/guest/projects/py-api");
        else if (port === 11434) startOllamaServer();
        else startViteServer(port, "macdeck-web");
        emitSignal("devCmd", "npm-dev");
        refreshAllApps({ safari: true, activity: true, terminal: true });
        return true;
      }
      case "devLocalReload": {
        if (w && typeof draw === "function") draw(w);
        return true;
      }
      case "devLocalApi": {
        const [pStr, pathStr] = String(arg || "").split("|");
        const url = `http://localhost:${Number(pStr) || 5173}${pathStr || "/"}`;
        if (w && w.app === "safari" && typeof browse === "function") browse(w, url);
        return true;
      }
      case "devOpenFile": {
        const target = String(arg || "").trim();
        if (!target) return true;
        let termWin = w?.app === "terminal" ? w : null;
        if (!termWin && typeof wins !== "undefined" && wins) {
          for (const candidate of wins.values()) {
            if (candidate.app === "terminal") { termWin = candidate; break; }
          }
        }
        if (!termWin && typeof launch === "function") termWin = launch("terminal");
        if (termWin && typeof terminalOpenEditor === "function") {
          terminalOpenEditor(termWin, target, "vim");
        } else if (typeof toast === "function") {
          toast(`可在终端运行：vim ${displayPath(target)}`);
        }
        return true;
      }
      case "devLocalCalc": {
        const [pStr, dStr] = String(arg || "").split("|");
        const pr = Number(pStr);
        const dc = Number(dStr);
        if (Number.isFinite(pr) && Number.isFinite(dc)) {
          _devPlayground.price = pr;
          _devPlayground.discount = dc;
          recordHttpHit(5173, `/api/calc?price=${pr}&discount=${dc}`, 200, 2);
          refreshAllApps({ safari: true, terminal: true });
        }
        return true;
      }
      case "devLocalOpenTerm": {
        if (typeof launch === "function") launch("terminal");
        return true;
      }
      default:
        return false;
    }
  }

  // =========================================================================
  // PROMPT CONTEXT, COMPLETION & HELP METADATA
  // =========================================================================
  function promptContext(cwd) {
    const d = ensureDevEnv();
    const repoRoot = findRepoRoot(cwd);
    let gitBranch = "";
    let gitDirty = false;
    if (repoRoot && d.git.repos[repoRoot]) {
      const repo = d.git.repos[repoRoot];
      gitBranch = repo.branch || "main";
      gitDirty = computeRepoStatus(repo).dirty;
    }
    const pos = cwdToPosix(cwd);
    const inProject = pos.startsWith("/Users/guest/projects/");
    const projectName = inProject ? pos.slice("/Users/guest/projects/".length).split("/")[0] : "";
    return {
      gitBranch,
      gitDirty,
      gitAhead: 0,
      nodeVer: "v" + (d.nvm?.current || "22.14.0"),
      pyVenv: d.python?.activeVenv ? baseNameOf(d.python.activeVenv) : "",
      inProject,
      projectName
    };
  }

  function allCommands() {
    return [...DEV_COMMANDS, "vim", "nano", "claude", "codex", "gemini", "aider"].filter(c => c !== ".").sort();
  }

  function complete(prefix = "", lineBefore = "", cwd = "home") {
    const d = ensureDevEnv();
    const rawBefore = String(lineBefore || "");
    const seg = rawBefore.split(/(?:&&|\|\||[;|])/).pop() || "";
    const trimmed = seg.trim();
    const lowPref = String(prefix || "").toLowerCase();
    const parts = trimmed.split(/\s+/).filter(Boolean);

    // Determine tokens strictly preceding the current word being completed:
    // - terminal.js passes trimmedLead (already stripped of current prefix, e.g. "git" with prefix "st")
    // - direct callers may pass full line (e.g. "git st" with prefix "st")
    let leadParts = parts;
    if (parts.length && prefix && !seg.endsWith(" ") && parts[parts.length - 1] === prefix) {
      leadParts = parts.slice(0, -1);
    }

    // Command name completion
    if (!leadParts.length) {
      return allCommands().filter(c => c.toLowerCase().startsWith(lowPref));
    }

    const cmd = leadParts[0];
    const argIndex = leadParts.length;
    let pool = [];

    if (cmd === "git") {
      if (argIndex === 1) {
        pool = ["status", "branch", "switch", "checkout", "diff", "add", "commit", "log", "show", "stash", "merge", "worktree", "init", "restore", "remote", "rev-parse"];
      } else if (["switch", "checkout", "merge", "branch"].includes(leadParts[1])) {
        const rr = findRepoRoot(cwd);
        if (rr && d.git.repos[rr]) pool = Object.keys(d.git.repos[rr].branches);
      }
    } else if (cmd === "brew" && argIndex === 1) {
      pool = ["doctor", "install", "uninstall", "list", "search", "info", "services", "update", "shellenv"];
    } else if (cmd === "brew" && leadParts[1] === "install") {
      pool = Object.keys(BREW_CATALOG);
    } else if (cmd === "brew" && leadParts[1] === "services" && argIndex === 2) {
      pool = ["list", "start", "stop", "restart"];
    } else if ((cmd === "npm" || cmd === "pnpm") && argIndex === 1) {
      pool = ["test", "run", "install", "list", "build"];
    } else if ((cmd === "npm" || cmd === "pnpm") && leadParts[1] === "run") {
      pool = ["dev", "test", "build"];
    } else if (cmd === "nvm") {
      pool = argIndex === 1 ? ["ls", "use", "install", "current"] : (d.nvm.versions || []);
    } else if (cmd === "uv" && argIndex === 1) {
      pool = ["venv", "pip", "run", "sync", "--version"];
    } else if (cmd === "docker" && argIndex === 1) {
      pool = ["ps", "images", "compose", "start", "stop", "logs"];
    } else if (cmd === "ollama") {
      pool = argIndex === 1 ? ["list", "pull", "run", "serve", "ps"] : (d.ollama.models || []);
    } else if (cmd === "tmux" && argIndex === 1) {
      pool = ["new", "ls", "attach", "split-window", "kill-session"];
    } else if (cmd === "gh" && argIndex === 1) {
      pool = ["auth", "repo", "pr"];
    } else if (cmd === "claude") {
      pool = argIndex === 1 ? ["mcp", "doctor", "-p", "--version", "--permission-mode"]
        : leadParts[1] === "mcp" ? ["list", "add", "remove", "get"] : [];
    } else if (cmd === "codex" && argIndex === 1) {
      pool = ["exec", "--approval-mode", "--version"];
    } else if (cmd === "gemini" && argIndex === 1) {
      pool = ["-p", "--version"];
    } else if (cmd === "aider" && argIndex === 1) {
      pool = ["--message", "--version", "src/utils.js", "app/main.py"];
    }

    // Also include Dev VFS path matches if pool is empty
    if (!pool.length) {
      const slash = prefix.lastIndexOf("/");
      const dirPart = slash >= 0 ? prefix.slice(0, slash + 1) : "";
      const leaf = slash >= 0 ? prefix.slice(slash + 1) : prefix;
      const baseDir = dirPart ? normalizePath(dirPart, cwd) : cwdToPosix(cwd);
      const entries = listDir(baseDir, leaf.startsWith("."), cwd);
      if (entries) {
        return entries
          .filter(e => e.name.toLowerCase().startsWith(leaf.toLowerCase()))
          .map(e => dirPart + e.name + (e.kind === "dir" ? "/" : ""));
      }
    }

    return [...new Set(pool)].filter(c => c.toLowerCase().startsWith(lowPref)).sort();
  }

  function helpSections() {
    return [
      { k: "spans", s: [["t-exec", "开发工具链  "], ["", "brew  xcode-select  arch  nvm  node  npm  uv  python3  pip  pytest"]] },
      { k: "spans", s: [["t-dir", "Git 与编辑  "], ["", "git [status|switch|diff|add|commit|log|worktree]  vim  nano  diff"]] },
      { k: "spans", s: [["t-warn", "系统与调试  "], ["", "ssh-keygen  chmod  xattr  lsof  kill  curl localhost  jq  sed  awk  gh"]] },
      { k: "spans", s: [["t-arch", "容器与本地  "], ["", "tmux  docker  ollama  source  code"]] },
      { k: "spans", s: [["t-info", "AI 智能体   "], ["", "claude  codex  gemini  aider（支持交互 TUI / -p / MCP / Diff 审批）"]] }
    ];
  }

  function manPage(cmd) {
    return Object.hasOwn(DEV_MAN_PAGES, cmd) ? DEV_MAN_PAGES[cmd] : null;
  }

  return {
    ensureDevEnv,
    resetProject,
    isPosixCwd,
    normalizePath,
    displayPath,
    resolvePath,
    readFile,
    writeFile,
    listDir,
    statPath,
    mkdirPath,
    removePath,
    chmodPath,
    xattrPath,
    unifiedDiff,
    matchCommand,
    runCommand,
    promptContext,
    complete,
    helpSections,
    manPage,
    allCommands,
    activeProcesses,
    killProcess,
    registerProcess,
    unregisterProcess,
    localSiteKey,
    localDisplayUrl,
    localSiteDetails,
    renderLocalhost,
    inspectorMarkup,
    envCommand,
    emitSignal,
    cleanupRuntime
  };
})();

// Public Top-Level Exports (strictly dev* / ensureDevEnv / cleanupDevRuntime)
function ensureDevEnv() { return _devEnv.ensureDevEnv(); }
function devResetProject(name) { return _devEnv.resetProject(name); }
function devIsPosixCwd(cwd) { return _devEnv.isPosixCwd(cwd); }
function devNormalizePath(raw, cwd) { return _devEnv.normalizePath(raw, cwd); }
function devDisplayPath(cwd) { return _devEnv.displayPath(cwd); }
function devResolvePath(raw, cwd) { return _devEnv.resolvePath(raw, cwd); }
function devReadFile(pathOrId, cwd) { return _devEnv.readFile(pathOrId, cwd); }
function devWriteFile(pathOrId, cwd, content, append) {
  if (arguments.length === 2) return _devEnv.writeFile(pathOrId, cwd);
  return _devEnv.writeFile(pathOrId, cwd, content, append);
}
function devListDir(pathOrId, includeHidden, cwd) { return _devEnv.listDir(pathOrId, includeHidden, cwd); }
function devStat(pathOrId, cwd) { return _devEnv.statPath(pathOrId, cwd); }
function devMkdir(path, recursive, cwd) { return _devEnv.mkdirPath(path, recursive, cwd); }
function devRemove(path, recursive, cwd) { return _devEnv.removePath(path, recursive, cwd); }
function devChmod(path, mode, cwd) { return _devEnv.chmodPath(path, mode, cwd); }
function devXattr(path, op, attr, val, cwd) { return _devEnv.xattrPath(path, op, attr, val, cwd); }
function devUnifiedDiff(oldText, newText, labelA, labelB) { return _devEnv.unifiedDiff(oldText, newText, labelA, labelB); }
function devMatchCommand(cmd, args) { return _devEnv.matchCommand(cmd, args); }
function devRunCommand(t, w, cmd, args, stdin, isPiped, ctx) { return _devEnv.runCommand(t, w, cmd, args, stdin, isPiped, ctx); }
function devPromptContext(cwd) { return _devEnv.promptContext(cwd); }
function devComplete(prefix, lineBefore, cwd) { return _devEnv.complete(prefix, lineBefore, cwd); }
function devHelpSections() { return _devEnv.helpSections(); }
function devManPage(cmd) { return _devEnv.manPage(cmd); }
function devAllCommands() { return _devEnv.allCommands(); }
function devActiveProcesses() { return _devEnv.activeProcesses(); }
function devKillProcess(pidOrId, forced) { return _devEnv.killProcess(pidOrId, forced); }
function devRegisterProcess(spec) { return _devEnv.registerProcess(spec); }
function devUnregisterProcess(pidOrId) { return _devEnv.unregisterProcess(pidOrId); }
function devLocalSiteKey(rawUrl) { return _devEnv.localSiteKey(rawUrl); }
function devLocalDisplayUrl(siteKey) { return _devEnv.localDisplayUrl(siteKey); }
function devLocalSiteDetails(siteKey) { return _devEnv.localSiteDetails(siteKey); }
function devRenderLocalhost(siteKey, w) { return _devEnv.renderLocalhost(siteKey, w); }
function devInspectorMarkup(w, t) { return _devEnv.inspectorMarkup(w, t); }
function devEnvCommand(action, arg, w, el) { return _devEnv.envCommand(action, arg, w, el); }
function devSyncSignal(event, value) { return _devEnv.emitSignal(event, value); }
function cleanupDevRuntime() { return _devEnv.cleanupRuntime(); }
