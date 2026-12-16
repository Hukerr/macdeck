"use strict";

const _devAgents = (() => {
  const API_KEY_STORAGE = "macdeck-ai-key";
  const MAX_TURNS = 40;
  const MAX_PROMPT_HIST = 50;

  const CLI_META = {
    claude: {
      id: "claude",
      name: "Claude Code",
      bannerTitle: "Claude Code",
      version: "2.1.42",
      versionOut: "2.1.42 (Claude Code)",
      emblem: "✻",
      accentLabel: "Anthropic",
      defaultModel: "claude-sonnet-4-5",
      models: ["claude-sonnet-4-5", "claude-opus-4-1", "claude-haiku-4-5"],
      docFile: "CLAUDE.md",
      contextMax: 200000,
      priceInPerM: 3.0,
      priceOutPerM: 15.0,
      promptGlyph: "❯",
      modes: [
        { id: "plan",        short: "⏸ plan mode",    desc: "只读分析与规划，不修改文件" },
        { id: "default",     short: "▸ default",       desc: "修改文件与执行命令前请求确认" },
        { id: "acceptEdits", short: "⏵⏵ accept edits", desc: "本会话自动批准文件编辑" }
      ]
    },
    codex: {
      id: "codex",
      name: "OpenAI Codex CLI",
      bannerTitle: "OpenAI Codex",
      version: "0.42.0",
      versionOut: "codex-cli 0.42.0",
      emblem: ">_",
      accentLabel: "OpenAI Sandbox",
      defaultModel: "o4-mini",
      models: ["o4-mini", "gpt-5-codex", "gpt-4.1", "o3"],
      docFile: "AGENTS.md",
      contextMax: 192000,
      priceInPerM: 1.5,
      priceOutPerM: 6.0,
      promptGlyph: "›",
      modes: [
        { id: "plan",        short: "⏸ read-only", desc: "sandbox: read-only（仅只读分析）" },
        { id: "default",     short: "▸ suggest",   desc: "approval: on-request · workspace-write" },
        { id: "acceptEdits", short: "⏵⏵ auto-edit", desc: "approval: auto-edit · workspace-write" }
      ]
    },
    gemini: {
      id: "gemini",
      name: "Gemini CLI",
      bannerTitle: "Gemini CLI",
      version: "0.8.2",
      versionOut: "0.8.2",
      emblem: "✦",
      accentLabel: "Google AI",
      defaultModel: "gemini-2.5-pro",
      models: ["gemini-2.5-pro", "gemini-2.5-flash"],
      docFile: "GEMINI.md",
      contextMax: 1000000,
      priceInPerM: 1.25,
      priceOutPerM: 10.0,
      promptGlyph: "✦",
      modes: [
        { id: "plan",        short: "⏸ plan",    desc: "只读规划模式，不写入磁盘" },
        { id: "default",     short: "▸ confirm", desc: "写入与工具调用前逐项确认" },
        { id: "acceptEdits", short: "⏵⏵ yolo",   desc: "自动批准编辑与安全命令" }
      ]
    },
    aider: {
      id: "aider",
      name: "Aider",
      bannerTitle: "Aider Git Pair",
      version: "0.82.3",
      versionOut: "aider 0.82.3",
      emblem: "◈",
      accentLabel: "Git Auto-Commit",
      defaultModel: "claude-sonnet-4-5",
      models: ["claude-sonnet-4-5", "gpt-4.1", "deepseek-r1", "ollama/qwen2.5-coder:7b"],
      docFile: "CONVENTIONS.md",
      contextMax: 128000,
      priceInPerM: 2.5,
      priceOutPerM: 10.0,
      promptGlyph: ">",
      modes: [
        { id: "plan",        short: "⏸ /ask",        desc: "仅讨论代码，不写入或提交" },
        { id: "default",     short: "▸ review-edit", desc: "展示 Diff 确认后写入并自动提交" },
        { id: "acceptEdits", short: "◈ auto-commit", desc: "自动应用修改并生成 Git Commit" }
      ]
    }
  };

  const MCP_PRESETS = {
    filesystem: {
      name: "filesystem",
      command: "npx -y @modelcontextprotocol/server-filesystem ~/projects",
      transport: "stdio",
      enabled: true,
      status: "connected",
      tools: ["read_file", "list_directory", "search_files", "get_file_info"]
    },
    git: {
      name: "git",
      command: "uvx mcp-server-git --repository ~/projects/macdeck-web",
      transport: "stdio",
      enabled: true,
      status: "connected",
      tools: ["git_status", "git_diff", "git_log", "git_show"]
    },
    github: {
      name: "github",
      command: "npx -y @modelcontextprotocol/server-github",
      transport: "stdio",
      enabled: true,
      status: "connected",
      tools: ["list_pull_requests", "get_issue", "search_code", "create_pull_request"]
    },
    playwright: {
      name: "playwright",
      command: "npx -y @playwright/mcp@latest",
      transport: "stdio",
      enabled: true,
      status: "connected",
      tools: ["browser_navigate", "browser_snapshot", "browser_click", "browser_console_messages"]
    },
    postgres: {
      name: "postgres",
      command: "npx -y @modelcontextprotocol/server-postgres postgresql://localhost/app",
      transport: "stdio",
      enabled: true,
      status: "connected",
      tools: ["query_readonly", "list_tables", "describe_table"]
    },
    context7: {
      name: "context7",
      command: "npx -y @upstash/context7-mcp",
      transport: "stdio",
      enabled: true,
      status: "connected",
      tools: ["resolve_library_id", "get_library_docs"]
    }
  };

  const SLASH_COMMANDS = [
    { cmd: "/help",        desc: "查看命令列表与快捷键说明" },
    { cmd: "/init",        desc: "扫描仓库并生成项目规范文档（CLAUDE.md / AGENTS.md / GEMINI.md）" },
    { cmd: "/status",      desc: "查看当前模型、分支、工作目录与引擎状态" },
    { cmd: "/model",       desc: "切换或查看当前会话模型" },
    { cmd: "/compact",     desc: "压缩早期对话上下文，显著释放 Token 窗口" },
    { cmd: "/clear",       desc: "清空当前会话记录" },
    { cmd: "/cost",        desc: "查看本次会话的 Token 消耗与预估费用" },
    { cmd: "/mcp",         desc: "查看已挂载 MCP 服务器并调用外部工具" },
    { cmd: "/diff",        desc: "查看当前工作区真实 Git Diff" },
    { cmd: "/permissions", desc: "切换权限策略（plan / default / acceptEdits）" },
    { cmd: "/tools",       desc: "列出内置工具与已注册 MCP 工具" },
    { cmd: "/memory",      desc: "查看当前加载的项目记忆文档" },
    { cmd: "/test",        desc: "直接运行当前项目测试（npm test / pytest）" },
    { cmd: "/undo",        desc: "撤销上一次由 Agent 写入的文件更改" },
    { cmd: "/exit",        desc: "退出 Agent TUI 并返回 Zsh 提示符" }
  ];

  // Runtime-only state (NEVER persisted in data)
  let seqCounter = 0;
  const activeStreams = new Map(); // tuiId -> { timer, cancelled, pid }
  const activeProcIds = new Set();

  // ==================== Safe Helpers & Environment Bridge ====================

  function safeEsc(s) {
    if (typeof esc === "function") return esc(s);
    return String(s ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function safeIcon(name, size = 14) {
    if (typeof icon === "function") return icon(name, size);
    return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${name}"/></svg>`;
  }

  function emitSignal(name, a, b) {
    if (typeof signal === "function") {
      try { signal(name, a, b); } catch { /* ignore */ }
    }
  }

  function notifyToast(msg) {
    if (typeof toast === "function") {
      try { toast(msg); } catch { /* ignore */ }
    }
  }

  function safeSave() {
    if (typeof save === "function") {
      try { save(); } catch { /* ignore */ }
    }
  }

  function safeDraw(w) {
    if (w && typeof draw === "function") {
      try { draw(w); } catch { /* ignore */ }
    }
  }

  function isClassroomMode() {
    if (typeof training !== "undefined" && training) return true;
    if (typeof challengeActive === "function" && challengeActive()) return true;
    return false;
  }

  function readStorageApiKey() {
    try {
      if (typeof localStorage !== "undefined") {
        return String(localStorage.getItem(API_KEY_STORAGE) || "").replace(/[\r\n]/g, "").trim();
      }
    } catch { /* ignore */ }
    return "";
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

  function canUseLiveAgentAi() {
    if (isClassroomMode()) return false;
    if (typeof liveAllowed !== "function" || !liveAllowed()) return false;
    if (typeof liveRequest !== "function") return false;
    const prefs = typeof data !== "undefined" && data?.prefs ? data.prefs : {};
    if (!prefs.aiEnabled) return false;
    const url = String(prefs.aiBaseUrl || "").trim();
    const model = String(prefs.aiModel || "").trim();
    if (!isValidAiUrl(url) || !model) return false;
    if (!isLocalOllamaUrl(url) && !readStorageApiKey()) return false;
    return true;
  }

  function ensureEnv() {
    let env = null;
    if (typeof ensureDevEnv === "function") {
      try { env = ensureDevEnv(); } catch { env = null; }
    }
    if (!env) {
      if (typeof data !== "undefined" && data) {
        data.devEnv ??= {};
        env = data.devEnv;
      } else {
        env = {};
      }
    }
    env.mcp ??= {};
    if (!env.mcp.servers || typeof env.mcp.servers !== "object" || Array.isArray(env.mcp.servers)) {
      env.mcp.servers = {
        filesystem: { ...MCP_PRESETS.filesystem, tools: [...MCP_PRESETS.filesystem.tools] },
        git: { ...MCP_PRESETS.git, tools: [...MCP_PRESETS.git.tools] }
      };
    }
    env.agents ??= {};
    env.agents.permissionMode ??= "default";
    env.agents.lastModel ??= {
      claude: CLI_META.claude.defaultModel,
      codex: CLI_META.codex.defaultModel,
      gemini: CLI_META.gemini.defaultModel,
      aider: CLI_META.aider.defaultModel
    };
    env.agents.stats ??= { turns: 0, inputTokens: 0, outputTokens: 0, costUsd: 0 };
    return env;
  }

  function getMcpServersMap() {
    const env = ensureEnv();
    return env.mcp.servers;
  }

  function listMcpServers() {
    const map = getMcpServersMap();
    return Object.entries(map).map(([key, srv]) => {
      const base = MCP_PRESETS[key] || {};
      const item = srv && typeof srv === "object" ? srv : {};
      const rawTools = Array.isArray(item.tools) && item.tools.length
        ? item.tools.map(t => (typeof t === "string" ? t : (t?.name || String(t || "")))).filter(Boolean)
        : (base.tools ? [...base.tools] : [`${key}_query`, `${key}_list`, `${key}_inspect`]);
      const enabled = item.enabled !== false && item.active !== false;
      return {
        name: item.name || key,
        key,
        command: item.command || item.cmd || base.command || `npx -y @modelcontextprotocol/server-${key}`,
        transport: item.transport || base.transport || "stdio",
        enabled,
        status: !enabled ? "disabled" : (item.status || "connected"),
        tools: rawTools
      };
    });
  }

  function cwdToPosix(cwd) {
    if (typeof cwd === "string" && cwd.startsWith("/")) return cwd.replace(/\/+$/, "") || "/";
    if (typeof devNormalizePath === "function") {
      try {
        const norm = devNormalizePath(".", cwd);
        if (norm && norm.startsWith("/")) return norm.replace(/\/+$/, "") || "/";
      } catch { /* ignore */ }
    }
    if (cwd === "home" || !cwd) return "/Users/guest";
    if (typeof posixPath === "function") {
      try {
        const p = posixPath(cwd);
        if (p) return p.replace(/\/+$/, "") || "/";
      } catch { /* ignore */ }
    }
    return "/Users/guest";
  }

  function fmtPath(posix) {
    if (typeof devDisplayPath === "function") {
      try { return devDisplayPath(posix); } catch { /* ignore */ }
    }
    return String(posix || "/Users/guest").replace(/^\/Users\/guest(?=\/|$)/, "~") || "~";
  }

  function joinPosix(base, rel) {
    const raw = String(rel || "").trim();
    if (!raw) return base;
    if (raw.startsWith("~/")) return "/Users/guest/" + raw.slice(2);
    if (raw === "~") return "/Users/guest";
    const full = raw.startsWith("/") ? raw : `${base.replace(/\/+$/, "")}/${raw}`;
    const parts = [];
    for (const seg of full.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") parts.pop();
      else parts.push(seg);
    }
    return "/" + parts.join("/");
  }

  function detectProject(cwdPosix) {
    const norm = String(cwdPosix || "/Users/guest").replace(/\/+$/, "");
    if (norm === "/Users/guest/projects/macdeck-web" || norm.startsWith("/Users/guest/projects/macdeck-web/")) {
      return { kind: "macdeck-web", name: "macdeck-web", root: "/Users/guest/projects/macdeck-web", testCmd: ["npm", ["test"]], lang: "js" };
    }
    if (norm === "/Users/guest/projects/py-api" || norm.startsWith("/Users/guest/projects/py-api/")) {
      return { kind: "py-api", name: "py-api", root: "/Users/guest/projects/py-api", testCmd: ["pytest", []], lang: "py" };
    }
    // Check if current directory has package.json or pyproject.toml
    if (readVfsFile(joinPosix(norm, "package.json"), norm) != null) {
      const base = norm.split("/").pop() || "workspace";
      return { kind: "node", name: base, root: norm, testCmd: ["npm", ["test"]], lang: "js" };
    }
    if (readVfsFile(joinPosix(norm, "pyproject.toml"), norm) != null) {
      const base = norm.split("/").pop() || "workspace";
      return { kind: "python", name: base, root: norm, testCmd: ["pytest", []], lang: "py" };
    }
    // Check if macdeck-web exists as default reference when user starts at ~
    return { kind: "general", name: norm.split("/").pop() || "guest", root: norm, testCmd: null, lang: "general" };
  }

  function readVfsFile(pathOrRel, cwd) {
    const basePosix = cwdToPosix(cwd);
    const abs = joinPosix(basePosix, pathOrRel);
    if (typeof devReadFile === "function") {
      try {
        const direct = devReadFile(pathOrRel, cwd);
        if (typeof direct === "string") return direct;
        if (direct && typeof direct === "object" && typeof direct.content === "string") return direct.content;
        const byAbs = devReadFile(abs, basePosix);
        if (typeof byAbs === "string") return byAbs;
        if (byAbs && typeof byAbs === "object" && typeof byAbs.content === "string") return byAbs.content;
      } catch { /* ignore */ }
    }
    const fsMap = ensureEnv().fs;
    if (fsMap && Object.hasOwn(fsMap, abs)) {
      const entry = fsMap[abs];
      if (typeof entry === "string") return entry;
      if (entry && typeof entry.content === "string") return entry.content;
    }
    return null;
  }

  function writeVfsFile(pathOrRel, cwd, content) {
    const basePosix = cwdToPosix(cwd);
    const abs = joinPosix(basePosix, pathOrRel);
    if (typeof devWriteFile === "function") {
      try {
        const res = devWriteFile(abs, basePosix, content, false);
        if (res && res.ok !== false && !res.error) return { ok: true, path: res.path || abs };
      } catch { /* ignore */ }
    }
    const env = ensureEnv();
    env.fs ??= {};
    env.fs[abs] = { kind: "file", content: String(content), mode: "644", mtime: Date.now() };
    safeSave();
    return { ok: true, path: abs };
  }

  function listVfsDir(dirPath, includeHidden = false) {
    const abs = joinPosix("/Users/guest", dirPath);
    if (typeof devListDir === "function") {
      try {
        const items = devListDir(abs, includeHidden, abs);
        if (Array.isArray(items)) {
          return items.map(it => (typeof it === "string"
            ? { name: it, path: joinPosix(abs, it), kind: "file" }
            : { name: it.name, path: it.path || joinPosix(abs, it.name), kind: it.kind || "file" }));
        }
      } catch { /* ignore */ }
    }
    const fsMap = ensureEnv().fs || {};
    const prefix = abs === "/" ? "/" : abs + "/";
    const seen = new Map();
    for (const key of Object.keys(fsMap)) {
      if (!key.startsWith(prefix)) continue;
      const rest = key.slice(prefix.length);
      if (!rest) continue;
      const seg = rest.split("/")[0];
      if (!includeHidden && seg.startsWith(".")) continue;
      if (!seen.has(seg)) {
        seen.set(seg, {
          name: seg,
          path: prefix + seg,
          kind: rest.includes("/") || fsMap[prefix + seg]?.kind === "dir" ? "dir" : "file"
        });
      }
    }
    return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
  }

  function listProjectFilesRecursive(rootPosix, maxDepth = 3) {
    const results = [];
    const walk = (dir, relBase, depth) => {
      if (depth > maxDepth || results.length > 40) return;
      const entries = listVfsDir(dir, false);
      for (const e of entries) {
        if (e.name === "node_modules" || e.name === ".git" || e.name === ".venv" || e.name === "__pycache__") continue;
        const rel = relBase ? `${relBase}/${e.name}` : e.name;
        if (e.kind === "dir") {
          walk(e.path, rel, depth + 1);
        } else {
          results.push(rel);
        }
      }
    };
    walk(rootPosix, "", 0);
    return results;
  }

  function getPromptCtx(cwd) {
    if (typeof devPromptContext === "function") {
      try { return devPromptContext(cwd) || {}; } catch { /* ignore */ }
    }
    return { gitBranch: "main", gitDirty: false, nodeVer: "22.14.0", pyVenv: "" };
  }

  function stripAnsi(s) {
    return String(s || "").replace(/\x1b\[[0-9;]*m/g, "");
  }

  function runDevCmd(t, w, cmd, args, cwdOverride) {
    if (typeof devRunCommand !== "function") {
      return { ok: false, stdout: "", stderr: `${cmd}: dev-env 未就绪`, status: 1, plain: "" };
    }
    const origCwd = t?.cwd;
    const mockT = t ? { ...t, cwd: cwdOverride || t.cwd } : { cwd: cwdOverride || "/Users/guest", env: {}, lines: [] };
    try {
      const res = devRunCommand(mockT, w, cmd, args || [], "", false, { fromAgent: true });
      const rawOut = res?.stdout || (Array.isArray(res?.rich) ? res.rich.map(r => typeof r === "string" ? r : r?.t || (r?.s ? r.s.map(x => x[1]).join("") : "")).join("\n") : "");
      const rawErr = res?.stderr || "";
      const plain = stripAnsi([rawOut, rawErr].filter(Boolean).join("\n")).trim();
      return {
        ok: (res?.status ?? 0) === 0,
        status: res?.status ?? 0,
        stdout: stripAnsi(rawOut),
        stderr: stripAnsi(rawErr),
        rawStdout: rawOut,
        plain
      };
    } catch {
      if (t && origCwd !== undefined) t.cwd = origCwd;
      return { ok: false, stdout: "", stderr: `${cmd}: 执行异常`, status: 1, plain: "" };
    }
  }

  function registerAgentProc(cli, cwdPosix, model) {
    if (typeof devRegisterProcess !== "function") return null;
    try {
      const meta = CLI_META[cli] || CLI_META.claude;
      const res = devRegisterProcess({
        name: cli,
        cmdline: `${cli} --model ${model}`,
        glyph: "code",
        tone: cli === "claude" ? "orange" : cli === "codex" ? "green" : cli === "gemini" ? "blue" : "teal",
        cwd: cwdPosix,
        cpu: 1.8,
        mem: 142,
        threads: 6,
        openFiles: [cwdPosix, `/Users/guest/.${cli}/session.log`]
      });
      const pid = typeof res === "number" ? res : (res?.pid || res?.id || null);
      if (pid != null) activeProcIds.add(pid);
      return pid;
    } catch {
      return null;
    }
  }

  function unregisterAgentProc(pid) {
    if (pid == null) return;
    activeProcIds.delete(pid);
    if (typeof devUnregisterProcess === "function") {
      try { devUnregisterProcess(pid); } catch { /* ignore */ }
    }
  }

  // ==================== Real LCS Unified Diff Engine ====================

  function computeUnifiedDiff(oldText, newText, filePath) {
    const oldLines = String(oldText ?? "").replace(/\r\n/g, "\n").split("\n");
    const newLines = String(newText ?? "").replace(/\r\n/g, "\n").split("\n");
    const m = oldLines.length;
    const n = newLines.length;

    // Trim common prefix & suffix to keep DP tiny and instantaneous
    let prefix = 0;
    while (prefix < m && prefix < n && oldLines[prefix] === newLines[prefix]) prefix++;
    let suffix = 0;
    while (suffix < (m - prefix) && suffix < (n - prefix) && oldLines[m - 1 - suffix] === newLines[n - 1 - suffix]) suffix++;

    const a = oldLines.slice(prefix, m - suffix);
    const b = newLines.slice(prefix, n - suffix);
    const al = a.length;
    const bl = b.length;

    const ops = [];
    for (let i = 0; i < prefix; i++) {
      ops.push({ type: "ctx", oldLn: i + 1, newLn: i + 1, text: oldLines[i] });
    }

    if (al * bl <= 25000) {
      const dp = Array.from({ length: al + 1 }, () => new Uint16Array(bl + 1));
      for (let i = al - 1; i >= 0; i--) {
        for (let j = bl - 1; j >= 0; j--) {
          if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
          else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
      let i = 0;
      let j = 0;
      while (i < al || j < bl) {
        if (i < al && j < bl && a[i] === b[j]) {
          ops.push({ type: "ctx", oldLn: prefix + i + 1, newLn: prefix + j + 1, text: a[i] });
          i++; j++;
        } else if (i < al && (j === bl || dp[i + 1][j] >= dp[i][j + 1])) {
          ops.push({ type: "del", oldLn: prefix + i + 1, newLn: null, text: a[i] });
          i++;
        } else {
          ops.push({ type: "add", oldLn: null, newLn: prefix + j + 1, text: b[j] });
          j++;
        }
      }
    } else {
      for (let i = 0; i < al; i++) ops.push({ type: "del", oldLn: prefix + i + 1, newLn: null, text: a[i] });
      for (let j = 0; j < bl; j++) ops.push({ type: "add", oldLn: null, newLn: prefix + j + 1, text: b[j] });
    }

    for (let k = 0; k < suffix; k++) {
      const oi = m - suffix + k;
      const ni = n - suffix + k;
      ops.push({ type: "ctx", oldLn: oi + 1, newLn: ni + 1, text: oldLines[oi] });
    }

    // Group into hunks with 2 context lines
    const CTX = 2;
    const changeIndices = [];
    for (let idx = 0; idx < ops.length; idx++) {
      if (ops[idx].type !== "ctx") changeIndices.push(idx);
    }

    let added = 0;
    let removed = 0;
    for (const op of ops) {
      if (op.type === "add") added++;
      if (op.type === "del") removed++;
    }

    const hunks = [];
    if (changeIndices.length) {
      let start = Math.max(0, changeIndices[0] - CTX);
      let end = Math.min(ops.length - 1, changeIndices[0] + CTX);
      for (let k = 1; k < changeIndices.length; k++) {
        const nextStart = Math.max(0, changeIndices[k] - CTX);
        const nextEnd = Math.min(ops.length - 1, changeIndices[k] + CTX);
        if (nextStart <= end + 1) {
          end = Math.max(end, nextEnd);
        } else {
          hunks.push(buildHunk(ops.slice(start, end + 1)));
          start = nextStart;
          end = nextEnd;
        }
      }
      hunks.push(buildHunk(ops.slice(start, end + 1)));
    }

    const cleanFile = String(filePath || "file").replace(/^\/Users\/guest\/projects\/[^/]+\//, "");
    const rawLines = [`--- a/${cleanFile}`, `+++ b/${cleanFile}`];
    for (const h of hunks) {
      rawLines.push(h.header);
      for (const l of h.lines) {
        const sign = l.type === "add" ? "+" : l.type === "del" ? "-" : " ";
        rawLines.push(sign + l.text);
      }
    }

    return {
      file: cleanFile,
      added,
      removed,
      hunks,
      raw: rawLines.join("\n"),
      hasChanges: added > 0 || removed > 0
    };
  }

  function buildHunk(slice) {
    let oldStart = null;
    let newStart = null;
    let oldCount = 0;
    let newCount = 0;
    for (const l of slice) {
      if (l.oldLn != null) {
        if (oldStart == null) oldStart = l.oldLn;
        oldCount++;
      }
      if (l.newLn != null) {
        if (newStart == null) newStart = l.newLn;
        newCount++;
      }
    }
    oldStart = oldStart ?? 1;
    newStart = newStart ?? 1;
    return {
      header: `@@ -${oldStart},${oldCount} +${newStart},${newCount} @@`,
      lines: slice
    };
  }

  function colorizeDiffAnsi(diffObj) {
    if (!diffObj || !diffObj.hasChanges) return "\x1b[2m(工作区无文件差异)\x1b[0m";
    const out = [
      `\x1b[1m--- a/${diffObj.file}\x1b[0m`,
      `\x1b[1m+++ b/${diffObj.file}\x1b[0m`
    ];
    for (const h of diffObj.hunks) {
      out.push(`\x1b[36m${h.header}\x1b[0m`);
      for (const l of h.lines) {
        if (l.type === "add") out.push(`\x1b[32m+${l.text}\x1b[0m`);
        else if (l.type === "del") out.push(`\x1b[31m-${l.text}\x1b[0m`);
        else out.push(` ${l.text}`);
      }
    }
    return out.join("\n");
  }

  function parseUnifiedDiffText(rawText) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    const diffs = [];
    let cur = null;
    let curHunk = null;
    let oldLn = 1;
    let newLn = 1;

    const flushCur = () => {
      if (cur && cur.hunks.length) {
        cur.raw = cur._raw.join("\n");
        delete cur._raw;
        diffs.push(cur);
      }
      cur = null;
      curHunk = null;
    };

    for (const line of lines) {
      if (line.startsWith("diff --git ")) {
        flushCur();
        const m = line.match(/b\/(.+)$/);
        cur = { file: m ? m[1] : "changes", added: 0, removed: 0, hunks: [], hasChanges: false, _raw: [line] };
        continue;
      }
      if (line.startsWith("--- ")) {
        if (!cur) cur = { file: line.slice(4).replace(/^a\//, ""), added: 0, removed: 0, hunks: [], hasChanges: false, _raw: [] };
        cur._raw.push(line);
        continue;
      }
      if (line.startsWith("+++ ")) {
        const fname = line.slice(4).replace(/^b\//, "");
        if (!cur) cur = { file: fname, added: 0, removed: 0, hunks: [], hasChanges: false, _raw: [] };
        else if (fname && fname !== "/dev/null") cur.file = fname;
        cur._raw.push(line);
        continue;
      }
      const hm = line.match(/^@@\s+-(\d+)(?:,\d+)?\s+\+(\d+)(?:,\d+)?\s+@@/);
      if (hm) {
        if (!cur) cur = { file: "workspace.diff", added: 0, removed: 0, hunks: [], hasChanges: false, _raw: [] };
        oldLn = Number(hm[1]) || 1;
        newLn = Number(hm[2]) || 1;
        curHunk = { header: line, lines: [] };
        cur.hunks.push(curHunk);
        cur._raw.push(line);
        continue;
      }
      if (cur && curHunk) {
        if (line.startsWith("+")) {
          curHunk.lines.push({ type: "add", oldLn: null, newLn: newLn++, text: line.slice(1) });
          cur.added++;
          cur.hasChanges = true;
          cur._raw.push(line);
        } else if (line.startsWith("-")) {
          curHunk.lines.push({ type: "del", oldLn: oldLn++, newLn: null, text: line.slice(1) });
          cur.removed++;
          cur.hasChanges = true;
          cur._raw.push(line);
        } else if (line.startsWith(" ")) {
          curHunk.lines.push({ type: "ctx", oldLn: oldLn++, newLn: newLn++, text: line.slice(1) });
          cur._raw.push(line);
        }
      }
    }
    flushCur();
    return diffs;
  }

  function buildUnitTestPatch(text, proj, cwdPosix) {
    const wantsPy = proj.kind === "py-api" || /normalize_tag|compute_rate_limit|get_health|test_main|pytest|py-api/i.test(text);
    const root = wantsPy ? "/Users/guest/projects/py-api" : (proj.kind === "macdeck-web" ? proj.root : "/Users/guest/projects/macdeck-web");
    const testRel = wantsPy ? "tests/test_main.py" : "tests/app.test.js";
    const srcRel = wantsPy ? "app/main.py" : "src/utils.js";
    const testAbs = joinPosix(root, testRel);
    const srcAbs = joinPosix(root, srcRel);
    const oldTest = readVfsFile(testAbs, root);
    const srcCode = readVfsFile(srcAbs, root);
    if (oldTest == null) return null;

    if (wantsPy) {
      const targetFn = /compute_rate_limit|限流|rate/i.test(text) ? "compute_rate_limit"
        : /get_health|health/i.test(text) ? "get_health"
          : "normalize_tag";
      const snippet = targetFn === "compute_rate_limit"
        ? `\n\ndef test_rate_limit_exact_boundary():\n    res = compute_rate_limit(10, 10)\n    assert res["remaining"] == 0\n    assert res["allowed"] is True\n`
        : targetFn === "get_health"
          ? `\n\ndef test_health_version_field():\n    h = get_health()\n    assert h["version"] == "0.2.0"\n`
          : `\n\ndef test_normalize_tag_mixed_case():\n    assert normalize_tag("  Apple Silicon  ") == "apple-silicon"\n`;
      if (oldTest.includes(snippet.trim().split("\n")[0])) {
        return {
          alreadyExists: true,
          targetFn,
          root,
          testRel,
          testAbs,
          srcRel,
          srcCode,
          oldTest,
          newTest: oldTest,
          testCmd: ["pytest", []],
          commitMsg: ""
        };
      }
      return {
        alreadyExists: false,
        targetFn,
        root,
        testRel,
        testAbs,
        srcRel,
        srcCode,
        oldTest,
        newTest: oldTest.replace(/\s*$/, "\n") + snippet.replace(/^\n/, "\n"),
        testCmd: ["pytest", []],
        commitMsg: `test(api): add unit test coverage for ${targetFn}`
      };
    }

    const targetFn = /slugify|slug/i.test(text) ? "slugify"
      : /calculateDiscount|discount|折扣/i.test(text) ? "calculateDiscount"
        : "formatPrice";
    const caseBlock = targetFn === "slugify"
      ? `\n  it("trims extra spaces and punctuation in slugify", () => {\n    expect(slugify("  Apple Silicon M4! ")).toBe("apple-silicon-m4");\n  });\n`
      : targetFn === "calculateDiscount"
        ? `\n  it("handles 50% discount accurately", () => {\n    expect(calculateDiscount(120, 50)).toBe(60);\n  });\n`
        : `\n  it("formats zero and decimal prices with two decimals", () => {\n    expect(formatPrice(0)).toBe("¥0.00");\n    expect(formatPrice(89.5)).toBe("¥89.50");\n  });\n`;

    const marker = caseBlock.trim().split("\n")[0];
    if (oldTest.includes(marker)) {
      return {
        alreadyExists: true,
        targetFn,
        root,
        testRel,
        testAbs,
        srcRel,
        srcCode,
        oldTest,
        newTest: oldTest,
        testCmd: ["npm", ["test"]],
        commitMsg: ""
      };
    }

    const closeIdx = oldTest.lastIndexOf("});");
    const newTest = closeIdx >= 0
      ? oldTest.slice(0, closeIdx) + caseBlock + oldTest.slice(closeIdx)
      : oldTest.replace(/\s*$/, "\n") + caseBlock;
    return {
      alreadyExists: false,
      targetFn,
      root,
      testRel,
      testAbs,
      srcRel,
      srcCode,
      oldTest,
      newTest,
      testCmd: ["npm", ["test"]],
      commitMsg: `test(utils): add edge-case unit test for ${targetFn}`
    };
  }

  function buildProjectStructurePlan(proj, cwdPosix) {
    const inspectRoot = proj.kind === "general" && readVfsFile("/Users/guest/projects/macdeck-web/package.json", cwdPosix) != null
      ? "/Users/guest/projects/macdeck-web"
      : proj.root;
    const files = listProjectFilesRecursive(inspectRoot, 3);
    const tools = [{
      name: "Glob",
      target: `${fmtPath(inspectRoot)}/**/*`,
      status: "ok",
      summary: `扫描到 ${files.length} 个项目文件`,
      detail: files.join("\n") || "(空目录)",
      open: false
    }];

    const pkgRaw = readVfsFile(joinPosix(inspectRoot, "package.json"), inspectRoot);
    const pyRaw = readVfsFile(joinPosix(inspectRoot, "pyproject.toml"), inspectRoot);
    const lines = [];

    if (pkgRaw != null) {
      tools.push({
        name: "Read",
        target: "package.json",
        status: "ok",
        summary: `读取 ${pkgRaw.split("\n").length} 行`,
        detail: pkgRaw,
        open: false
      });
      let pkg = null;
      try { pkg = JSON.parse(pkgRaw); } catch { pkg = null; }
      const scripts = pkg?.scripts ? Object.entries(pkg.scripts).map(([k, v]) => `\`npm run ${k}\` (\`${v}\`)`).join(" · ") : "`npm test` / `npm run dev`";
      lines.push(`**项目架构概览 — \`${pkg?.name || fmtPath(inspectRoot)}\`**（Vite + ES Modules 前端工程）`);
      lines.push("");
      lines.push("**核心目录与入口**");
      for (const f of files.slice(0, 12)) {
        const role = f === "src/utils.js" ? "核心业务纯函数（`calculateDiscount` / `formatPrice` / `slugify`）"
          : f === "src/app.js" ? "商品清单装配与页面渲染入口"
            : f === "tests/app.test.js" ? "Vitest 单元测试套件"
              : f === "index.html" ? "Vite 开发服首页模板（Safari `:5173` 实时预览）"
                : f === "package.json" ? "依赖与脚本清单"
                  : f === "scripts/deploy.sh" ? "Zsh 构建发布脚本"
                    : f.endsWith(".md") ? "项目文档 / Agent 记忆规范"
                      : "项目配置 / 源码文件";
        lines.push(`- \`${f}\` — ${role}`);
      }
      lines.push("");
      lines.push(`**可用脚本**：${scripts}`);
    } else if (pyRaw != null) {
      tools.push({
        name: "Read",
        target: "pyproject.toml",
        status: "ok",
        summary: `读取 ${pyRaw.split("\n").length} 行`,
        detail: pyRaw,
        open: false
      });
      lines.push(`**项目架构概览 — \`py-api\`**（Python 3.12 + FastAPI 风格微服务）`);
      lines.push("");
      lines.push("**核心目录与入口**");
      for (const f of files.slice(0, 12)) {
        const role = f === "app/main.py" ? "限流配额、标签规范化与 `/api/health`、`/api/items` 接口实现"
          : f === "tests/test_main.py" ? "pytest 单元测试用例"
            : f === "pyproject.toml" ? "项目依赖与开发工具定义（uv / pip / pytest）"
              : f.endsWith(".md") ? "项目说明 / Agent 记忆规范"
                : "模块文件";
        lines.push(`- \`${f}\` — ${role}`);
      }
      lines.push("");
      lines.push("**常用命令**：`uv venv && source .venv/bin/activate` · `pytest -v` · `python3 -m http.server 8000 &`");
    } else {
      lines.push(`**工作目录概览 — \`${fmtPath(inspectRoot)}\`**（共 ${files.length} 个文件）`);
      lines.push(files.length ? files.slice(0, 12).map(f => `- \`${f}\``).join("\n") : "- 当前目录下暂无源码文件，可 `cd ~/projects/macdeck-web` 或 `cd ~/projects/py-api`。");
    }
    return { tools, body: lines.join("\n") };
  }

  function buildPortDiagnosticsPlan(t, w, proj) {
    const lsofRes = runDevCmd(t, w, "lsof", ["-i", "-P", "-n"], proj.root);
    const procs = typeof devActiveProcesses === "function" ? (devActiveProcesses() || []) : [];
    const listening = procs.filter(p => p.port || (Array.isArray(p.ports) && p.ports.length));
    const tools = [{
      name: "Bash",
      target: "lsof -i -P -n",
      status: lsofRes.ok ? "ok" : "err",
      summary: listening.length ? `发现 ${listening.length} 个监听端口进程` : "当前无占用端口的服务进程",
      detail: lsofRes.plain || "(当前无 TCP 监听端口)",
      open: true
    }];

    const lines = [];
    if (listening.length) {
      lines.push(`**实时端口占用排查报告**（共检测到 **${listening.length}** 个监听进程）：`);
      lines.push("");
      for (const p of listening) {
        const portLabel = p.port ? `:${p.port}` : (p.ports?.[0] || "LISTEN");
        lines.push(`- **\`${p.name}\`** · PID \`${p.pid}\` · 监听 **\`${portLabel}\`**（目录：\`${fmtPath(p.cwd || "/Users/guest")}\`）`);
      }
      lines.push("");
      const first = listening[0];
      lines.push(`**处理建议**：如需释放 \`${first.port ? ":" + first.port : "端口"}\`，请在终端运行 \`kill ${first.pid}\`（或强制 \`kill -9 ${first.pid}\`），也可在「活动监视器」或右侧 Dev 检查器「端口」面板一键终止。`);
    } else {
      lines.push("**实时端口排查结果**：当前本机没有正在监听的开发服务器端口（`:5173` / `:8000` / `:6379` 均空闲）。");
      lines.push("- 如需定位特定端口，可使用 `lsof -i :5173` 检查；如需启动本地服务，可运行 `npm run dev &` 或 `python3 -m http.server 8000 &`。");
    }
    return { tools, body: lines.join("\n") };
  }

  function buildCodeReviewPlan(t, w, proj, primary, readTools) {
    const tools = [...readTools];
    const target = primary || (() => {
      const isPy = proj.kind === "py-api";
      const root = isPy ? "/Users/guest/projects/py-api" : "/Users/guest/projects/macdeck-web";
      const rel = isPy ? "app/main.py" : "src/utils.js";
      const abs = joinPosix(root, rel);
      const content = readVfsFile(abs, root);
      return content != null ? { rel, abs, root, content } : null;
    })();

    if (target && !tools.some(x => x.target === target.rel)) {
      tools.push({
        name: "Read",
        target: target.rel,
        status: "ok",
        summary: `审阅 ${target.content.split("\n").length} 行`,
        detail: target.content,
        open: false
      });
    }

    const diffRoot = target?.root || proj.root;
    const diffRes = runDevCmd(t, w, "git", ["diff"], diffRoot);
    const parsedDiffs = parseUnifiedDiffText(diffRes.stdout || "");
    tools.push({
      name: "Bash",
      target: "git diff",
      status: "ok",
      summary: parsedDiffs.length ? `包含 ${parsedDiffs.length} 个文件的未提交改动` : "当前工作区无未提交改动",
      detail: diffRes.plain || "(clean working tree)",
      open: false
    });

    const lines = [`**代码审查报告（\`${target ? target.rel : fmtPath(proj.root)}\`）**`, ""];
    if (target && target.rel.endsWith(".js")) {
      const check = analyzeAndPatchJsUtils(target.content);
      if (check?.foundBug) {
        lines.push(`1. **逻辑正确性 [高危 Bug]**：${check.diagnosis}`);
      } else {
        lines.push("1. **逻辑正确性 [通过]**：`calculateDiscount` 已按百分比比例正确折算并保留两位小数，`formatPrice` 与 `slugify` 实现简洁无副作用。");
      }
      lines.push("2. **边界防御建议**：`formatPrice(amount)` 可补充 `Number.isFinite(Number(amount))` 校验，避免传入 `NaN` 输出 `¥NaN`。");
      lines.push("3. **测试覆盖**：建议为 `formatPrice`（`0` 与小数金额）及 `slugify`（多空格/符号输入）补充边界单测；可直接说「帮我给 formatPrice 加个测试用例」。");
      lines.push("4. **安全性**：全模块为纯函数，无动态代码执行、无 DOM 注入风险。");
    } else if (target && target.rel.endsWith(".py")) {
      const testPy = readVfsFile(joinPosix(target.root, "tests/test_main.py"), target.root) || "";
      const check = analyzeAndPatchPyMain(target.content, testPy);
      if (check?.foundBug) {
        lines.push(`1. **逻辑正确性 [高危 Bug]**：${check.diagnosis}`);
      } else {
        lines.push("1. **逻辑正确性 [通过]**：`compute_rate_limit` 剩余配额下限已用 `max(0, ...)` 收口且放行条件正确。");
      }
      lines.push("2. **边界防御建议**：`normalize_tag` 可用 `\"-\".join(tag.strip().lower().split())` 处理连续多空格；`compute_rate_limit` 建议限制 `limit >= 0`。");
      lines.push("3. **测试覆盖**：建议补充 `requests == limit` 精确阈值边界测试；可直接说「帮我给 compute_rate_limit 加个测试用例」。");
      lines.push("4. **安全性**：无外部命令拼接与反序列化风险，数据结构清晰。");
    } else {
      lines.push("1. **结构检查**：当前目录未发现待审阅的源码改动，可通过 `@src/utils.js` 或 `@app/main.py` 指定目标文件。");
    }

    return {
      tools,
      diff: parsedDiffs[0] || null,
      diffStatus: parsedDiffs[0] ? "workspace" : null,
      body: lines.join("\n")
    };
  }

  // ==================== Smart Dynamic Bug Analyzer & Patch Builder ====================

  function analyzeAndPatchJsUtils(oldCode) {
    const lines = String(oldCode || "").replace(/\r\n/g, "\n").split("\n");
    let fnStart = -1;
    let fnEnd = -1;
    let braceDepth = 0;
    let seenBrace = false;

    for (let i = 0; i < lines.length; i++) {
      if (fnStart < 0 && /function\s+calculateDiscount\s*\(|const\s+calculateDiscount\s*=/.test(lines[i])) {
        fnStart = i;
      }
      if (fnStart >= 0) {
        for (const ch of lines[i]) {
          if (ch === "{") { braceDepth++; seenBrace = true; }
          else if (ch === "}") { braceDepth--; }
        }
        if (seenBrace && braceDepth <= 0) {
          fnEnd = i;
          break;
        }
      }
    }

    if (fnStart >= 0 && fnEnd >= fnStart) {
      const sig = lines[fnStart];
      const paramMatch = sig.match(/\(([^)]*)\)/);
      const params = (paramMatch?.[1] || "price, percent").split(",").map(s => s.trim().split("=")[0].trim()).filter(Boolean);
      const p0 = params[0] || "price";
      const p1 = params[1] || "percent";
      const bodySlice = lines.slice(fnStart, fnEnd + 1).join("\n");
      const alreadyFixed = new RegExp(`1\\s*-\\s*${p1}\\s*/\\s*100`).test(bodySlice)
        || new RegExp(`\\(100\\s*-\\s*${p1}\\)\\s*/\\s*100`).test(bodySlice)
        || new RegExp(`${p0}\\s*-\\s*${p0}\\s*\\*\\s*\\(?\\s*${p1}\\s*/\\s*100`).test(bodySlice);

      if (!alreadyFixed) {
        const nextLines = lines.slice();
        let replaced = false;
        for (let i = fnStart; i <= fnEnd; i++) {
          if (/\breturn\b/.test(nextLines[i])) {
            const indent = (nextLines[i].match(/^(\s*)/) || ["", "  "])[1];
            nextLines[i] = `${indent}return Math.round(${p0} * (1 - ${p1} / 100) * 100) / 100;`;
            replaced = true;
            break;
          }
        }
        if (!replaced && fnEnd > fnStart) {
          nextLines.splice(fnEnd, 0, `  return Math.round(${p0} * (1 - ${p1} / 100) * 100) / 100;`);
        }
        const nextCode = nextLines.join("\n");
        if (nextCode !== oldCode) {
          return {
            foundBug: true,
            bugName: "calculateDiscount 百分比折扣计算错误",
            diagnosis: `定位到 \`calculateDiscount(${p0}, ${p1})\` 将百分比 \`${p1}\` 当作固定金额直接相减（导致 200 元打 85 折 / 减 15% 返回 185 而非 170）。正确公式应按比例 \`${p0} * (1 - ${p1} / 100)\` 计算并保留两位小数。`,
            newCode: nextCode,
            commitMsg: "fix(utils): compute percentage discount accurately in calculateDiscount"
          };
        }
      }
      return {
        foundBug: false,
        bugName: "calculateDiscount 已正确实现",
        diagnosis: "`calculateDiscount` 当前已经按百分比 `(1 - percent / 100)` 正确计算，未发现回归问题。",
        newCode: oldCode,
        commitMsg: ""
      };
    }

    return null;
  }

  function analyzeAndPatchPyMain(oldCode, testCode) {
    const src = String(oldCode || "").replace(/\r\n/g, "\n");
    const tests = String(testCode || "");
    let patched = src;
    const fixes = [];

    // Pattern 1: compute_rate_limit(requests, limit) or similar rate-limit function
    if (/def\s+compute_rate_limit\s*\(/.test(patched)) {
      const fnRegex = /(def\s+compute_rate_limit\s*\(([^)]*)\)\s*(?:->[^:]+)?:\n)((?:[ \t]+.*\n?)*)/;
      const m = patched.match(fnRegex);
      if (m) {
        const header = m[1];
        const paramsRaw = m[2] || "requests, limit";
        const body = m[3] || "";
        const params = paramsRaw.split(",").map(s => s.trim().split(":")[0].split("=")[0].trim()).filter(Boolean);
        const reqP = params[0] || "requests";
        const limP = params[1] || "limit";

        let nextBody = body;
        // Fix common bugs: limit + requests -> max(0, limit - requests), requests > limit -> requests <= limit
        const hasPlusBug = new RegExp(`${limP}\\s*\\+\\s*${reqP}|${reqP}\\s*\\+\\s*${limP}`).test(nextBody);
        const hasUnclampedMinus = /remaining\s*=\s*[a-z_]+\s*-\s*[a-z_]+/.test(nextBody) && !/max\s*\(\s*0/.test(nextBody);
        const hasInvertedAllowed = new RegExp(`["']?allowed["']?\\s*[:=]\\s*${reqP}\\s*(>|>=)\\s*${limP}`).test(nextBody);
        const returnsSimpleInt = /\breturn\s+[^\n{]+$/m.test(nextBody) && !/return\s*\{/.test(nextBody);

        if (hasPlusBug) {
          nextBody = nextBody.replace(
            new RegExp(`(${limP}\\s*\\+\\s*${reqP}|${reqP}\\s*\\+\\s*${limP})`, "g"),
            `max(0, ${limP} - ${reqP})`
          );
        }
        if (hasUnclampedMinus) {
          nextBody = nextBody.replace(
            new RegExp(`remaining\\s*=\\s*${limP}\\s*-\\s*${reqP}`),
            `remaining = max(0, ${limP} - ${reqP})`
          );
        }
        if (hasInvertedAllowed) {
          nextBody = nextBody.replace(
            new RegExp(`(["']?allowed["']?\\s*[:=]\\s*)${reqP}\\s*(?:>|>=)\\s*${limP}`),
            `$1${reqP} <= ${limP}`
          );
        }
        // If still identical and looks wrong (e.g. `return limit + requests` or `return requests - limit`)
        if (nextBody === body && returnsSimpleInt) {
          const badRet = new RegExp(`return\\s+(?:${reqP}\\s*-\\s*${limP}|${limP}\\s*\\+\\s*${reqP}|${limP}\\s*-\\s*${reqP})(?!.*max)`).test(body);
          if (badRet) {
            nextBody = body.replace(
              /return\s+.+/,
              `return max(0, ${limP} - ${reqP})`
            );
          }
        }
        if (nextBody !== body) {
          patched = patched.replace(m[0], header + nextBody);
          fixes.push("修复 `compute_rate_limit` 剩余配额计算与允许条件边界（使用 `max(0, limit - requests)` 防止负值）");
        }
      }
    }

    // Pattern 2: normalize_tag(tag)
    if (/def\s+normalize_tag\s*\(/.test(patched)) {
      const fnRegex = /(def\s+normalize_tag\s*\(([^)]*)\)\s*(?:->[^:]+)?:\n)((?:[ \t]+.*\n?)*)/;
      const m = patched.match(fnRegex);
      if (m) {
        const header = m[1];
        const p0 = (m[2] || "tag").split(",")[0].split(":")[0].split("=")[0].trim() || "tag";
        const body = m[3] || "";
        const wantsUnderscore = /normalize_tag\([^)]*\)\s*==\s*["'][^"']*[_][^"']*["']/.test(tests);
        const sep = wantsUnderscore ? "_" : "-";
        const alreadyOk = new RegExp(`"${sep}"\\.join\\(${p0}\\.strip\\(\\)\\.lower\\(\\)\\.split\\(\\)\\)`).test(body)
          || new RegExp(`${p0}\\.strip\\(\\)\\.lower\\(\\)\\.replace\\(["'] ["'],\\s*["']${sep}["']\\)`).test(body);
        if (!alreadyOk) {
          const indent = (body.match(/^([ \t]+)/m) || ["    ", "    "])[1];
          const fixedBody = `${indent}return "${sep}".join(${p0}.strip().lower().split())\n`;
          patched = patched.replace(m[0], header + fixedBody);
          fixes.push(`修复 \`normalize_tag\`：先去除首尾空格、转小写并折叠空白为 \`${sep}\``);
        }
      }
    }

    // Pattern 3: calculate_discount(price, percent) in Python if present
    if (/def\s+calculate_discount\s*\(/.test(patched) && !/1\s*-\s*percent\s*\/\s*100/.test(patched)) {
      const before = patched;
      patched = patched.replace(
        /(def\s+calculate_discount\s*\([^)]*\)\s*(?:->[^:]+)?:\n)([ \t]+)return\s+.+/,
        "$1$2return round(price * (1 - percent / 100), 2)"
      );
      if (patched !== before) {
        fixes.push("修复 `calculate_discount` 百分比折扣公式为 `round(price * (1 - percent / 100), 2)`");
      }
    }

    if (fixes.length && patched !== src) {
      return {
        foundBug: true,
        bugName: "app/main.py 业务逻辑边界错误",
        diagnosis: fixes.join("；") + "。",
        newCode: patched,
        commitMsg: "fix(api): correct business logic and boundary handling in app/main.py"
      };
    }

    if (/def\s+(compute_rate_limit|normalize_tag|calculate_discount)\s*\(/.test(src)) {
      return {
        foundBug: false,
        bugName: "app/main.py 核心函数已正常",
        diagnosis: "`app/main.py` 中的限流/标签处理逻辑已符合测试断言，无需重复修补。",
        newCode: src,
        commitMsg: ""
      };
    }

    return null;
  }

  function buildContextDocContent(cli, proj, cwdPosix) {
    const meta = CLI_META[cli] || CLI_META.claude;
    const files = listProjectFilesRecursive(proj.root, 2);
    const ctx = getPromptCtx(cwdPosix);
    const fileList = files.length ? files.slice(0, 12).map(f => `- \`${f}\``).join("\n") : "- （当前目录暂未检测到源码文件）";

    const nodeVer = String(ctx.nodeVer || "22.14.0").replace(/^v/i, "");
    if (proj.kind === "macdeck-web") {
      return `# ${meta.docFile} — ${proj.name}

## 项目概览
- 项目类型：Vite + Vanilla JavaScript Web 应用（运行于 macOS Apple Silicon）
- 默认分支：\`${ctx.gitBranch || "main"}\` · Node.js \`v${nodeVer}\`

## 常用开发与验证命令
- 安装依赖：\`npm install\`
- 启动开发服：\`npm run dev\`（监听 \`http://localhost:5173\`）
- 运行自动化测试：\`npm test\`（Vitest）
- 构建生产包：\`npm run build\`

## 关键文件结构
${fileList}

## AI Agent 协作约定
1. 修改 \`src/utils.js\` 或业务模块前，先使用 \`Read\` 检查当前实现与 \`tests/app.test.js\` 用例。
2. 金额与折扣计算必须使用百分比比例并保留两位小数精度，避免直接相减。
3. 每次代码改动完成后必须运行 \`npm test\` 确保全部用例绿灯通过。
`;
    }

    if (proj.kind === "py-api") {
      return `# ${meta.docFile} — ${proj.name}

## 项目概览
- 项目类型：Python 3.12 + FastAPI 风格微服务（uv / .venv 虚拟环境）
- 默认分支：\`${ctx.gitBranch || "main"}\`

## 常用开发与验证命令
- 创建与激活环境：\`uv venv && source .venv/bin/activate\`
- 运行测试套件：\`pytest\`
- 启动本地 API 服务：\`python3 -m http.server 8000\` 或 \`uvicorn app.main:app --port 8000\`

## 关键文件结构
${fileList}

## AI Agent 协作约定
1. 保持函数纯逻辑与边界防御（如限流配额下限 clamp 至 \`0\`、标签标准化折叠空白）。
2. 所有修改完成后运行 \`pytest\` 验证接口与单元测试全绿。
`;
    }

    return `# ${meta.docFile} — ${proj.name}

## 工作区信息
- 工作目录：\`${fmtPath(cwdPosix)}\`
- Git 分支：\`${ctx.gitBranch || "main"}\`

## 目录文件
${fileList}

## Agent 工作规范
1. 修改前优先读取上下文文件并向开发者展示 Unified Diff。
2. 避免引入不安全的动态执行代码；变更后运行对应测试套件核验。
`;
  }

  // ==================== MCP Tool Call Simulation (Real VFS + Realistic Payloads) ====================

  function executeMcpToolCall(serverKey, cwdPosix, userQuery) {
    const servers = listMcpServers();
    const target = servers.find(s => s.key === serverKey || s.name === serverKey)
      || servers.find(s => s.enabled)
      || servers[0];

    if (!target) {
      return {
        ok: false,
        server: serverKey || "mcp",
        tool: "list_servers",
        summary: "当前未配置任何 MCP 服务器，可使用 `claude mcp add <name>` 添加。",
        payload: { servers: [] }
      };
    }

    emitSignal("agentMcp", "call");

    if (target.key === "filesystem") {
      const entries = listVfsDir(cwdPosix, false).slice(0, 10);
      return {
        ok: true,
        server: target.name,
        tool: "list_directory",
        summary: `MCP(${target.name}.list_directory) 读取 ${fmtPath(cwdPosix)}：共 ${entries.length} 项`,
        payload: {
          path: fmtPath(cwdPosix),
          entries: entries.map(e => ({ name: e.name, type: e.kind }))
        }
      };
    }

    if (target.key === "git") {
      const ctx = getPromptCtx(cwdPosix);
      return {
        ok: true,
        server: target.name,
        tool: "git_status",
        summary: `MCP(${target.name}.git_status) 分支 ${ctx.gitBranch || "main"} · ${ctx.gitDirty ? "存在未提交修改" : "工作区干净"}`,
        payload: {
          branch: ctx.gitBranch || "main",
          dirty: !!ctx.gitDirty,
          ahead: ctx.gitAhead || 0,
          repo: fmtPath(cwdPosix)
        }
      };
    }

    if (target.key === "github") {
      return {
        ok: true,
        server: target.name,
        tool: "list_pull_requests",
        summary: `MCP(${target.name}.list_pull_requests) 返回 2 个开放中的 PR`,
        payload: {
          repository: "macdeck-lab/macdeck-web",
          open_prs: [
            { number: 42, title: "fix: percentage discount calculation in utils", state: "open", checks: "pending" },
            { number: 39, title: "feat: add Vite health endpoint for local diagnostics", state: "open", checks: "passing" }
          ]
        }
      };
    }

    if (target.key === "playwright") {
      return {
        ok: true,
        server: target.name,
        tool: "browser_snapshot",
        summary: `MCP(${target.name}.browser_snapshot) 已捕获 http://localhost:5173 页面可访问性树`,
        payload: {
          url: "http://localhost:5173",
          title: "MacDeck Web Dev Preview",
          consoleErrors: 0,
          interactiveElements: 6
        }
      };
    }

    if (target.key === "postgres") {
      return {
        ok: true,
        server: target.name,
        tool: "list_tables",
        summary: `MCP(${target.name}.list_tables) 查询到 3 张只读表`,
        payload: { schema: "public", tables: ["products", "discounts", "audit_logs"], readOnly: true }
      };
    }

    return {
      ok: true,
      server: target.name,
      tool: target.tools[0] || "inspect",
      summary: `MCP(${target.name}.${target.tools[0] || "inspect"}) 调用成功`,
      payload: {
        server: target.name,
        query: userQuery || "status",
        status: "ok",
        latencyMs: 38
      }
    };
  }

  // ==================== Optional Live LLM Bridge (Free Desktop ONLY) ====================

  async function requestLiveAgentReply(cli, promptText, contextSnippet) {
    if (!canUseLiveAgentAi()) return { ok: false, offline: true };
    const prefs = data.prefs || {};
    const meta = CLI_META[cli] || CLI_META.claude;
    const url = String(prefs.aiBaseUrl || "").trim();
    const model = String(prefs.aiModel || "").trim();
    const apiKey = readStorageApiKey();

    const sysPrompt = [
      `你是运行在 macOS 终端中的 ${meta.name} (${meta.defaultModel}) AI 编程智能体。`,
      "请使用简洁、专业的中文回答开发问题；给出具体文件与代码建议，不要输出冗长客套话。",
      contextSnippet ? `\n当前工作区上下文：\n${contextSnippet}` : ""
    ].join("\n");

    const payload = {
      url,
      apiKey,
      allowLocalOllama: true,
      body: {
        model,
        temperature: 0.3,
        max_tokens: 700,
        messages: [
          { role: "system", content: sysPrompt },
          { role: "user", content: promptText }
        ]
      }
    };

    try {
      const res = await liveRequest("ai", JSON.stringify(payload), 45000);
      if (!res || res.ok === false) return { ok: false, error: res?.error || "AI 请求失败" };
      const box = res.data && typeof res.data === "object" ? res.data : res;
      const status = Number(box.status ?? res.status ?? 200);
      let parsed = null;
      const rawBody = typeof box.body === "string" ? box.body : (typeof res.body === "string" ? res.body : "");
      if (rawBody) {
        try { parsed = JSON.parse(rawBody); } catch { parsed = null; }
      } else if (box.choices) {
        parsed = box;
      }
      if (status < 200 || status >= 300) return { ok: false, error: `HTTP ${status}` };
      let content = parsed?.choices?.[0]?.message?.content ?? parsed?.choices?.[0]?.text ?? "";
      if (Array.isArray(content)) content = content.map(p => (typeof p === "string" ? p : p?.text || "")).join("");
      content = String(content || "").trim();
      if (!content) return { ok: false, error: "模型返回为空" };
      return { ok: true, content, model: String(parsed?.model || model) };
    } catch {
      return { ok: false, error: "请求异常" };
    }
  }

  // ==================== Argument Parsing & Subcommand Handling ====================

  function parseFlags(args) {
    const out = {
      flags: new Set(),
      kv: {},
      positional: []
    };
    const valueFlags = new Set([
      "-p", "--print", "--prompt", "-m", "--message", "--model",
      "--permission-mode", "--approval-mode", "-a", "--output-format", "--add"
    ]);
    for (let i = 0; i < args.length; i++) {
      const tok = String(args[i] ?? "");
      if (tok.startsWith("--") && tok.includes("=")) {
        const eq = tok.indexOf("=");
        const k = tok.slice(0, eq);
        const v = tok.slice(eq + 1);
        out.flags.add(k);
        out.kv[k] = v;
        continue;
      }
      if (valueFlags.has(tok) && i + 1 < args.length) {
        out.flags.add(tok);
        out.kv[tok] = String(args[++i] ?? "");
        continue;
      }
      if (tok.startsWith("-")) {
        out.flags.add(tok);
      } else {
        out.positional.push(tok);
      }
    }
    return out;
  }

  function okResult(stdout = "", extra = {}) {
    return { stdout, stderr: "", status: 0, ...extra };
  }

  function failResult(stderr = "", status = 1, stdout = "") {
    return { stdout, stderr, status };
  }

  function handleClaudeMcpSubcmd(args) {
    const sub = String(args[1] || "list").toLowerCase();
    const servers = getMcpServersMap();

    if (sub === "list" || sub === "ls") {
      emitSignal("agentMcp", "list");
      const list = listMcpServers();
      if (!list.length) {
        return okResult("\x1b[33m当前未配置任何 MCP 服务器。\x1b[0m\n提示：运行 `claude mcp add github` 添加示例 MCP 服务器。");
      }
      const lines = [
        "\x1b[1mChecking MCP server health…\x1b[0m",
        ""
      ];
      for (const s of list) {
        const badge = s.enabled ? "\x1b[32m✓ Connected\x1b[0m" : "\x1b[2m○ Disabled\x1b[0m";
        lines.push(`  \x1b[1m${s.name}\x1b[0m: ${s.command}  —  ${badge}  \x1b[2m(${s.tools.length} tools)\x1b[0m`);
      }
      lines.push("", "\x1b[2m提示：使用 `claude mcp add <name>` 添加服务器，或在 `claude` 内输入 `/mcp` 调用工具。\x1b[0m");
      return okResult(lines.join("\n"));
    }

    if (sub === "add") {
      const rawName = String(args[2] || "").trim().replace(/[^a-zA-Z0-9._-]/g, "");
      if (!rawName) {
        return failResult("用法：claude mcp add <name> [command...]  （示例：claude mcp add github）");
      }
      const key = rawName.toLowerCase();
      const preset = MCP_PRESETS[key];
      const cmdArgs = args.slice(3).filter(x => x !== "--");
      const command = cmdArgs.length
        ? cmdArgs.join(" ")
        : (preset?.command || `npx -y @modelcontextprotocol/server-${key}`);
      const tools = preset?.tools ? [...preset.tools] : [`${key}_query`, `${key}_list`, `${key}_inspect`];
      servers[key] = {
        name: rawName,
        command,
        transport: "stdio",
        enabled: true,
        status: "connected",
        tools
      };
      safeSave();
      emitSignal("agentMcp", "add");
      return okResult(
        `\x1b[32m✓\x1b[0m Added stdio MCP server \x1b[1m${rawName}\x1b[0m to local config (~/.claude.json)\n` +
        `  Command: \x1b[36m${command}\x1b[0m\n` +
        `  Tools:   \x1b[2m${tools.join(", ")}\x1b[0m`
      );
    }

    if (sub === "remove" || sub === "rm" || sub === "delete") {
      const rawName = String(args[2] || "").trim();
      if (!rawName) return failResult("用法：claude mcp remove <name>");
      const key = Object.keys(servers).find(k => k.toLowerCase() === rawName.toLowerCase());
      if (!key) return failResult(`未找到名为 "${rawName}" 的 MCP 服务器。`);
      delete servers[key];
      safeSave();
      emitSignal("agentMcp", "remove");
      return okResult(`\x1b[32m✓\x1b[0m Removed MCP server \x1b[1m${rawName}\x1b[0m from config.`);
    }

    if (sub === "get" || sub === "inspect") {
      const rawName = String(args[2] || "").trim();
      if (!rawName) return failResult("用法：claude mcp get <name>");
      const item = listMcpServers().find(s => s.key === rawName.toLowerCase() || s.name.toLowerCase() === rawName.toLowerCase());
      if (!item) return failResult(`未找到名为 "${rawName}" 的 MCP 服务器。`);
      emitSignal("agentMcp", "list");
      return okResult(
        `\x1b[1m${item.name}\x1b[0m (\x1b[${item.enabled ? "32" : "33"}m${item.status}\x1b[0m)\n` +
        `  Scope:     local (~/.claude.json)\n` +
        `  Transport: ${item.transport}\n` +
        `  Command:   ${item.command}\n` +
        `  Tools:     ${item.tools.join(", ")}`
      );
    }

    return failResult(`未知子命令：claude mcp ${sub}\n支持：list | add <name> [cmd] | remove <name> | get <name>`);
  }

  function handleClaudeDoctor(cwdPosix) {
    const servers = listMcpServers();
    const ctx = getPromptCtx(cwdPosix);
    const hasClaudeMd = readVfsFile(joinPosix(cwdPosix, "CLAUDE.md"), cwdPosix) != null;
    const liveReady = canUseLiveAgentAi();
    const nodeVer = String(ctx.nodeVer || "22.14.0").replace(/^v/i, "");
    return okResult([
      "\x1b[1mClaude Code Diagnostics (macOS Tahoe · arm64)\x1b[0m",
      "\x1b[2m─────────────────────────────────────────────────\x1b[0m",
      `  \x1b[32m✓\x1b[0m Installation    Claude Code v${CLI_META.claude.version} (/opt/homebrew/bin/claude)`,
      `  \x1b[32m✓\x1b[0m Runtime         Node.js v${nodeVer} · Apple Silicon arm64`,
      `  \x1b[32m✓\x1b[0m Git & Search    git 2.48.1 · ripgrep (rg) 14.1.1`,
      `  \x1b[32m✓\x1b[0m MCP Servers     ${servers.filter(s => s.enabled).length}/${servers.length} connected (${servers.map(s => s.name).join(", ") || "none"})`,
      `  ${hasClaudeMd ? "\x1b[32m✓\x1b[0m" : "\x1b[33m!\x1b[0m"} Project Memory  ${hasClaudeMd ? "CLAUDE.md loaded" : "未检测到 CLAUDE.md（可在交互模式运行 /init 生成）"}`,
      `  \x1b[32m✓\x1b[0m Engine Mode     ${isClassroomMode() ? "课堂确定性离线沙盒（隔离外网）" : liveReady ? "自由桌面 · 实网模型就绪" : "本地确定性 Agent 引擎"}`
    ].join("\n"));
  }

  function buildCliHelp(cli) {
    if (cli === "claude") {
      return [
        `\x1b[1mClaude Code v${CLI_META.claude.version}\x1b[0m — Anthropic Terminal Coding Agent`,
        "",
        "用法：",
        "  claude                              启动交互式终端 Agent TUI",
        "  claude -p \"<提示词>\"                非交互单次执行（支持管道 stdin）",
        "  claude --permission-mode plan       以只读规划模式启动",
        "  claude mcp list|add|remove|get      管理 MCP 外部工具服务器",
        "  claude doctor                       检查本地开发环境与 MCP 健康状态",
        "  claude --version                    查看版本号",
        "",
        "示例：",
        "  git diff | claude -p \"审查本次改动\"",
        "  claude mcp add github"
      ].join("\n");
    }
    if (cli === "codex") {
      return [
        `\x1b[1mOpenAI Codex CLI v${CLI_META.codex.version}\x1b[0m — Sandboxed Coding Agent`,
        "",
        "用法：",
        "  codex                               启动交互式 Codex TUI",
        "  codex exec \"<任务>\"                 非交互自动化执行任务",
        "  codex --approval-mode <mode> [任务]  指定审批策略（suggest | auto-edit | full-auto）",
        "  codex --version                     查看版本号"
      ].join("\n");
    }
    if (cli === "gemini") {
      return [
        `\x1b[1mGoogle Gemini CLI v${CLI_META.gemini.version}\x1b[0m — Multi-file AI Terminal Agent`,
        "",
        "用法：",
        "  gemini                              启动交互式 Gemini TUI",
        "  gemini -p \"<提示词>\"                单次执行或管道代码审查",
        "  gemini --version                    查看版本号",
        "",
        "示例：",
        "  git diff | gemini -p \"审查本次改动\""
      ].join("\n");
    }
    return [
      `\x1b[1mAider v${CLI_META.aider.version}\x1b[0m — AI Pair Programming in Your Terminal`,
      "",
      "用法：",
      "  aider [文件...]                     启动 Git 结对编程 TUI",
      "  aider [文件...] --message \"<指令>\"  直接应用修改并自动创建 Git Commit",
      "  aider --version                     查看版本号"
    ].join("\n");
  }

  // ==================== Headless / Pipe / One-Shot Mode ====================

  function runHeadlessAgent(t, w, cli, promptText, stdinText, opts = {}) {
    const cwdPosix = cwdToPosix(t?.cwd);
    const proj = detectProject(cwdPosix);
    const meta = CLI_META[cli] || CLI_META.claude;
    const model = opts.model || ensureEnv().agents.lastModel[cli] || meta.defaultModel;
    const approvalMode = opts.approvalMode || "default";
    const watchedFiles = opts.watchedFiles || [];

    emitSignal("agentStart", cli);

    const trimmedPrompt = String(promptText || "").trim() || (stdinText ? "分析并审查以上输入内容" : "检查当前项目状态");
    const hasStdin = Boolean(stdinText && String(stdinText).trim());
    const out = [];

    // Header line
    out.push(`\x1b[1m${meta.emblem} ${meta.name}\x1b[0m \x1b[2m(${model} · ${fmtPath(cwdPosix)})\x1b[0m`);

    // Case 1: Piped stdin (e.g., `git diff | gemini -p "审查本次改动"` or `git diff | claude -p "..."`)
    if (hasStdin) {
      const snippetLines = String(stdinText).replace(/\r\n/g, "\n").split("\n");
      const adds = snippetLines.filter(l => l.startsWith("+") && !l.startsWith("+++")).length;
      const dels = snippetLines.filter(l => l.startsWith("-") && !l.startsWith("---")).length;
      const looksLikeDiff = snippetLines.some(l => l.startsWith("diff --git") || l.startsWith("@@ ") || l.startsWith("+++ "));

      out.push(`\x1b[36m▸ 管道输入\x1b[0m ${snippetLines.length} 行${looksLikeDiff ? `（Diff 统计：\x1b[32m+${adds}\x1b[0m \x1b[31m-${dels}\x1b[0m）` : ""}`);
      out.push("");
      if (looksLikeDiff) {
        const mentionsDiscount = /calculateDiscount|percent/i.test(stdinText);
        const mentionsRate = /compute_rate_limit|normalize_tag/i.test(stdinText);
        out.push("\x1b[1m代码审查结论：\x1b[0m");
        if (mentionsDiscount) {
          out.push("  \x1b[32m✓\x1b[0m \x1b[1m逻辑正确性\x1b[0m：折扣计算已改为百分比比例，避免了固定金额扣减 Bug。");
          out.push("  \x1b[36m•\x1b[0m \x1b[1m边界建议\x1b[0m：建议对 `percent < 0` 或 `percent > 100` 增加防御校验，确保返回值不为负。");
        } else if (mentionsRate) {
          out.push("  \x1b[32m✓\x1b[0m \x1b[1m边界安全性\x1b[0m：配额/标签逻辑已收口，无明显回归风险。");
          out.push("  \x1b[36m•\x1b[0m \x1b[1m测试覆盖\x1b[0m：建议补充 `requests == limit` 与空字符串输入用例。");
        } else {
          out.push("  \x1b[32m✓\x1b[0m 变更范围集中清晰，未发现硬编码密钥或危险动态执行调用。");
          out.push("  \x1b[36m•\x1b[0m 建议在合并前执行本地测试套件并确认文档同步更新。");
        }
      } else {
        out.push("\x1b[1m分析摘要：\x1b[0m");
        out.push(`  • 已读取标准输入共 ${snippetLines.length} 行，围绕指令「${trimmedPrompt}」完成审阅。`);
        out.push("  • 关键摘录：" + snippetLines.slice(0, 2).join(" / ").slice(0, 110));
        out.push("  • 建议：可结合项目内测试命令进一步核验行为一致性。");
      }
      out.push("", `\x1b[2mTokens: 640 in / 218 out · Mode: pipe-headless\x1b[0m`);
      return okResult(out.join("\n"));
    }

    // Case 2: Aider --message (auto-edits real VFS + auto-commits via git + runs test!)
    if (cli === "aider") {
      const targetRel = watchedFiles[0]
        || (proj.kind === "py-api" ? "app/main.py" : proj.kind === "macdeck-web" ? "src/utils.js" : "src/utils.js");
      const targetAbs = joinPosix(proj.root, targetRel);
      const oldContent = readVfsFile(targetAbs, proj.root);

      if (oldContent != null) {
        let patchInfo = null;
        if (targetRel.endsWith(".py")) {
          const testPy = readVfsFile(joinPosix(proj.root, "tests/test_main.py"), proj.root) || "";
          patchInfo = analyzeAndPatchPyMain(oldContent, testPy);
        } else if (targetRel.endsWith(".js")) {
          patchInfo = analyzeAndPatchJsUtils(oldContent);
        }

        if (patchInfo && patchInfo.foundBug && patchInfo.newCode !== oldContent) {
          const diffObj = computeUnifiedDiff(oldContent, patchInfo.newCode, targetRel);
          writeVfsFile(targetAbs, proj.root, patchInfo.newCode);
          emitSignal("agentEdit", "diff-shown");
          emitSignal("agentEdit", "approved");
          emitSignal("agentEdit", "aider");

          out.push(`\x1b[36mRepo-map\x1b[0m: watching \x1b[1m${targetRel}\x1b[0m`);
          out.push(`诊断：${patchInfo.diagnosis}`);
          out.push("");
          out.push(colorizeDiffAnsi(diffObj));
          out.push("");
          out.push(`\x1b[32mApplied edit to ${targetRel}\x1b[0m`);

          // Auto-commit via real git in dev-env
          runDevCmd(t, w, "git", ["add", targetRel], proj.root);
          const commitRes = runDevCmd(t, w, "git", ["commit", "-m", patchInfo.commitMsg], proj.root);
          const hashMatch = commitRes.plain.match(/\b([0-9a-f]{7})\b/i);
          const shortHash = hashMatch ? hashMatch[1] : "a7c3f19";
          out.push(`\x1b[32mCommit ${shortHash}\x1b[0m ${patchInfo.commitMsg}`);

          // Run real project test suite
          if (proj.testCmd) {
            const testRes = runDevCmd(t, w, proj.testCmd[0], proj.testCmd[1], proj.root);
            out.push("");
            out.push(testRes.ok
              ? `\x1b[32m✓ ${proj.testCmd[0]} ${proj.testCmd[1].join(" ")} passed!\x1b[0m`
              : `\x1b[33m! 测试输出：\x1b[0m${testRes.plain.split("\n")[0] || ""}`);
          }
          return okResult(out.join("\n"));
        }

        // Already fixed or general edit on watched file
        const noteLine = targetRel.endsWith(".py")
          ? `# Note: reviewed by aider (${trimmedPrompt.slice(0, 40)})\n`
          : `// Reviewed by aider: ${trimmedPrompt.slice(0, 40)}\n`;
        const updated = oldContent.includes("Reviewed by aider") || oldContent.includes("reviewed by aider")
          ? oldContent
          : noteLine + oldContent;
        if (updated !== oldContent) {
          const diffObj = computeUnifiedDiff(oldContent, updated, targetRel);
          writeVfsFile(targetAbs, proj.root, updated);
          emitSignal("agentEdit", "diff-shown");
          emitSignal("agentEdit", "approved");
          emitSignal("agentEdit", "aider");
          runDevCmd(t, w, "git", ["add", targetRel], proj.root);
          runDevCmd(t, w, "git", ["commit", "-m", `chore: update ${targetRel} via aider`], proj.root);
          out.push(colorizeDiffAnsi(diffObj));
          out.push(`\x1b[32mApplied edit to ${targetRel} & auto-committed.\x1b[0m`);
          return okResult(out.join("\n"));
        }
      }
      out.push(`已检查工作区 ${fmtPath(cwdPosix)}（文件 ${targetRel} 当前状态干净，所有核心逻辑已就绪）。`);
      return okResult(out.join("\n"));
    }

    // Case 3: Codex exec / Claude -p / Gemini -p on project workspace
    const wantsFix = /(?:修复|修正|解决|改一下|修改|fix|patch|refactor|优化|实现)/i.test(trimmedPrompt);
    const wantsAutoApply = approvalMode === "auto-edit" || approvalMode === "full-auto" || approvalMode === "acceptEdits";
    const targetRel = proj.kind === "py-api"
      ? "app/main.py"
      : (proj.kind === "macdeck-web" || readVfsFile("/Users/guest/projects/macdeck-web/src/utils.js", cwdPosix) != null)
        ? "src/utils.js"
        : null;
    const inspectRoot = proj.kind === "general" && readVfsFile("/Users/guest/projects/macdeck-web/src/utils.js", cwdPosix) != null
      ? "/Users/guest/projects/macdeck-web"
      : proj.root;
    const fileContent = targetRel ? readVfsFile(joinPosix(inspectRoot, targetRel), inspectRoot) : null;

    if (fileContent != null && targetRel) {
      out.push(`\x1b[36m▸ Tool Read(${targetRel})\x1b[0m \x1b[2m(${fileContent.split("\n").length} lines)\x1b[0m`);
      const patchInfo = targetRel.endsWith(".py")
        ? analyzeAndPatchPyMain(fileContent, readVfsFile(joinPosix(inspectRoot, "tests/test_main.py"), inspectRoot) || "")
        : analyzeAndPatchJsUtils(fileContent);

      if (patchInfo && patchInfo.foundBug) {
        const diffObj = computeUnifiedDiff(fileContent, patchInfo.newCode, targetRel);
        emitSignal("agentEdit", "diff-shown");
        out.push("");
        out.push(`\x1b[1m诊断结果：\x1b[0m${patchInfo.diagnosis}`);
        out.push("");
        out.push(colorizeDiffAnsi(diffObj));

        if (wantsFix && (wantsAutoApply || cli === "codex" && opts.isExec && wantsAutoApply)) {
          writeVfsFile(joinPosix(inspectRoot, targetRel), inspectRoot, patchInfo.newCode);
          emitSignal("agentEdit", "approved");
          emitSignal("agentEdit", cli);
          out.push("", `\x1b[32m✓ 已自动应用修改至 ${targetRel}（${approvalMode}）\x1b[0m`);
          const testCmd = targetRel.endsWith(".py") ? ["pytest", []] : ["npm", ["test"]];
          const testRes = runDevCmd(t, w, testCmd[0], testCmd[1], inspectRoot);
          if (testRes.ok) out.push(`\x1b[32m✓ ${testCmd[0]} ${testCmd[1].join(" ")} 全部通过！\x1b[0m`);
        } else {
          out.push("", `\x1b[33m提示：\x1b[0m当前为非交互审查模式，尚未直接写入磁盘。启动 \`${cli}\` 交互界面可一键审批应用并自动运行测试。`);
        }
        out.push(`\x1b[2mTokens: 1,120 in / 340 out · Sandbox: workspace-write\x1b[0m`);
        return okResult(out.join("\n"));
      }
      out.push("");
      out.push(`已审阅 \`${targetRel}\`：${patchInfo ? patchInfo.diagnosis : "代码结构清晰，未发现阻断性 Bug。"}`);
      out.push(`\x1b[2mTokens: 780 in / 190 out\x1b[0m`);
      return okResult(out.join("\n"));
    }

    out.push("", `针对「${trimmedPrompt}」的分析建议：`);
    out.push("  1. 使用 `cd ~/projects/macdeck-web` 或 `cd ~/projects/py-api` 进入示例工程目录。");
    out.push(`  2. 直接运行 \`${cli}\` 进入交互 TUI，使用 \`/init\` 生成上下文规范并通过 \`@文件\` 精准排查问题。`);
    return okResult(out.join("\n"));
  }

  // ==================== Interactive TUI State Creation ====================

  function createTuiState(cli, t, opts = {}) {
    const meta = CLI_META[cli] || CLI_META.claude;
    const env = ensureEnv();
    const cwdPosix = cwdToPosix(t?.cwd);
    const proj = detectProject(cwdPosix);
    const model = opts.model || env.agents.lastModel[cli] || meta.defaultModel;
    const defaultPerm = cli === "aider" ? "acceptEdits" : (env.agents.permissionMode || "default");
    const permissionMode = opts.permissionMode || defaultPerm;

    const watchedFiles = [];
    if (opts.watchedFiles && opts.watchedFiles.length) {
      watchedFiles.push(...opts.watchedFiles);
    } else if (cli === "aider") {
      if (proj.kind === "py-api") watchedFiles.push("app/main.py", "tests/test_main.py");
      else if (proj.kind === "macdeck-web") watchedFiles.push("src/utils.js", "tests/app.test.js");
    }

    const tuiId = "ag_" + (++seqCounter);
    const pid = registerAgentProc(cli, cwdPosix, model);

    const tui = {
      kind: "agent",
      id: tuiId,
      cli,
      pid,
      model,
      permissionMode,
      cwdPosix,
      watchedFiles,
      draft: "",
      promptHistory: [],
      histCursor: 0,
      turns: [],
      pendingApproval: null,
      undoStack: [],
      streaming: false,
      acItems: [],
      acIndex: 0,
      inputTokens: 420,
      outputTokens: 0,
      cacheReadTokens: 1200,
      contextTokens: 2800,
      costUsd: 0.002,
      startedAt: Date.now()
    };

    // CLI-specific authentic welcome card
    const docExists = readVfsFile(joinPosix(proj.root, meta.docFile), proj.root) != null;
    const mcpCount = listMcpServers().filter(s => s.enabled).length;
    const ctx = getPromptCtx(cwdPosix);
    const welcomeByCli = {
      claude:
        `✻ **Welcome to Claude Code v${meta.version}** — \`${model}\` · \`${fmtPath(cwdPosix)}\`\n` +
        `- 项目记忆：${docExists ? `已自动加载 \`${meta.docFile}\`` : `未检测到 \`${meta.docFile}\`，运行 \`/init\` 一键扫描生成`} · MCP：已连接 **${mcpCount}** 个服务器\n` +
        `- 常用操作：输入 **\`/\`** 呼出命令面板 · 输入 **\`@\`** 注入文件 · **Shift+Tab** 切换权限 · 输入 **\`exit\`** 退出`,
      codex:
        `>_ **OpenAI Codex CLI v${meta.version}** — Sandbox ready (\`${tui.permissionMode === "plan" ? "read-only" : "workspace-write"}\`)\n` +
        `- Model \`${model}\` · Approval \`${modeInfo("codex", permissionMode).short.replace(/^[^\s]+\s+/, "")}\` · Instructions ${docExists ? `\`${meta.docFile}\` loaded` : `run \`/init\` to generate \`${meta.docFile}\``}\n` +
        `- 直接输入代码任务，或使用 \`/permissions\`、\`/diff\`、\`/test\`、\`exit\`。`,
      gemini:
        `✦ **Gemini CLI v${meta.version}** — \`${model}\` · **1M Context Window**\n` +
        `- Using: ${docExists ? `\`${meta.docFile}\`` : `no \`${meta.docFile}\` (run \`/init\`)`} · **${mcpCount}** MCP servers · Branch \`${ctx.gitBranch || "main"}\`\n` +
        `- 支持 \`/tools\`、\`/mcp\`、\`@文件\` 多文件审查与 \`Shift+Tab\` 模式切换。`,
      aider:
        `◈ **Aider v${meta.version}** — Repo-map: \`1,024 tokens\` · \`auto-commits: on\` · Branch \`${ctx.gitBranch || "main"}\`\n` +
        `- 正在关注：${watchedFiles.length ? watchedFiles.map(f => `\`${f}\``).join(", ") : "（尚未添加文件，可用 `/add <文件>` 添加）"}\n` +
        `- 描述你的修改需求，Aider 将生成 Unified Diff、自动写入并创建规范 Git Commit。`
    };
    tui.turns.push({
      id: "t_" + (++seqCounter),
      role: "system",
      body: welcomeByCli[cli] || welcomeByCli.claude
    });

    return tui;
  }

  function nextMode(cli, currentMode) {
    const modes = (CLI_META[cli] || CLI_META.claude).modes;
    const idx = modes.findIndex(m => m.id === currentMode);
    return modes[(idx + 1) % modes.length].id;
  }

  function modeInfo(cli, modeId) {
    const modes = (CLI_META[cli] || CLI_META.claude).modes;
    return modes.find(m => m.id === modeId) || modes[1] || modes[0];
  }

  function addUsage(tui, inTok, outTok) {
    const meta = CLI_META[tui.cli] || CLI_META.claude;
    tui.inputTokens += inTok;
    tui.outputTokens += outTok;
    tui.contextTokens = Math.min(meta.contextMax, tui.contextTokens + inTok + outTok);
    const deltaUsd = (inTok * meta.priceInPerM + outTok * meta.priceOutPerM) / 1e6;
    tui.costUsd = Number((tui.costUsd + deltaUsd).toFixed(4));
    const stats = ensureEnv().agents.stats;
    stats.turns = (stats.turns || 0) + 1;
    stats.inputTokens = (stats.inputTokens || 0) + inTok;
    stats.outputTokens = (stats.outputTokens || 0) + outTok;
    stats.costUsd = Number(((stats.costUsd || 0) + deltaUsd).toFixed(4));
  }

  // ==================== Slash Command Execution Inside TUI ====================

  function handleSlashCommand(w, t, tui, rawInput) {
    const parts = rawInput.trim().split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const argStr = parts.slice(1).join(" ").trim();
    const cwdPosix = cwdToPosix(t.cwd);
    const proj = detectProject(cwdPosix);
    const meta = CLI_META[tui.cli] || CLI_META.claude;

    // Record user slash turn
    tui.turns.push({ id: "t_" + (++seqCounter), role: "user", text: rawInput });

    if (cmd === "/exit" || cmd === "/quit") {
      emitSignal("agentSlash", "/exit");
      exitTui(w, t, tui);
      return;
    }

    if (cmd === "/clear") {
      emitSignal("agentSlash", "/clear");
      cancelStream(tui.id);
      tui.turns = [{
        id: "t_" + (++seqCounter),
        role: "system",
        body: "已清空会话记录并重置临时上下文。继续输入需求或 `/help`。"
      }];
      tui.pendingApproval = null;
      tui.contextTokens = 1800;
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/help") {
      emitSignal("agentSlash", "/help");
      const list = SLASH_COMMANDS.map(c => `- \`${c.cmd}\` — ${c.desc}`).join("\n");
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        body: `**${meta.name} 可用命令与快捷键**\n\n${list}\n\n快捷键：**Shift+Tab** 切换权限模式 · **Tab** 补全命令/文件 · **↑/↓** 历史输入 · **Ctrl+C** 中断流式输出 · **Ctrl+D** 退出`
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/init") {
      emitSignal("agentSlash", "/init");
      const files = listProjectFilesRecursive(proj.root, 2);
      const docRel = meta.docFile;
      const docAbs = joinPosix(proj.root, docRel);
      const prev = readVfsFile(docAbs, proj.root);
      const content = buildContextDocContent(tui.cli, proj, cwdPosix);
      writeVfsFile(docAbs, proj.root, content);
      const lineCount = content.split("\n").length;
      addUsage(tui, 920, 410);

      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        tools: [
          {
            name: "Glob",
            target: `${fmtPath(proj.root)}/**/*`,
            status: "ok",
            summary: `发现 ${files.length} 个项目文件`,
            detail: files.slice(0, 14).join("\n") || "(空目录)",
            open: false
          },
          {
            name: "Write",
            target: docRel,
            status: "ok",
            summary: `${prev ? "已更新" : "已生成"} ${docRel}（${lineCount} 行）`,
            detail: content,
            open: true
          }
        ],
        body: `已完成仓库结构扫描，并将项目构建、测试与协作规范写入 **\`${docRel}\`**。后续对话将自动携带该记忆上下文。`
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/status") {
      emitSignal("agentSlash", "/status");
      const ctx = getPromptCtx(cwdPosix);
      const docExists = readVfsFile(joinPosix(proj.root, meta.docFile), proj.root) != null;
      const mcpActive = listMcpServers().filter(s => s.enabled).length;
      const mInfo = modeInfo(tui.cli, tui.permissionMode);
      const pct = Math.max(1, Math.round((tui.contextTokens / meta.contextMax) * 100));
      const engine = isClassroomMode()
        ? "课堂确定性离线沙盒（自动隔离外网）"
        : canUseLiveAgentAi()
          ? `实网模型就绪（${data.prefs.aiModel}）`
          : "本地确定性 Agent 引擎";
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        body: [
          `**${meta.name} v${meta.version} 会话状态**`,
          `- **模型**：\`${tui.model}\``,
          `- **工作目录**：\`${fmtPath(cwdPosix)}\`（分支 \`${ctx.gitBranch || "main"}\`${ctx.gitDirty ? " · 有未提交修改" : " · 干净"}）`,
          `- **权限模式**：\`${mInfo.short}\` — ${mInfo.desc}`,
          `- **项目规范**：${docExists ? `\`${meta.docFile}\` 已加载` : `未检测到 \`${meta.docFile}\`（运行 \`/init\` 生成）`}`,
          `- **MCP 连接**：${mcpActive} 个已启用服务器`,
          `- **上下文窗口**：${tui.contextTokens.toLocaleString()} / ${meta.contextMax.toLocaleString()} tokens (${pct}%)`,
          `- **推理引擎**：${engine}`
        ].join("\n")
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/model") {
      emitSignal("agentSlash", "/model");
      const available = meta.models;
      let nextModel = argStr;
      if (!nextModel) {
        const idx = available.indexOf(tui.model);
        nextModel = available[(idx + 1) % available.length];
      }
      tui.model = nextModel;
      ensureEnv().agents.lastModel[tui.cli] = nextModel;
      safeSave();
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        body: `已切换模型为 **\`${nextModel}\`**。\n可选模型：${available.map(m => m === nextModel ? `**\`${m}\`**` : `\`${m}\``).join(" · ")}`
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/compact") {
      emitSignal("agentSlash", "/compact");
      const before = Math.max(tui.contextTokens, 6840);
      const after = Math.max(1420, Math.round(before * 0.24));
      const savedPct = Math.round(((before - after) / before) * 100);
      tui.contextTokens = after;
      const keptSummary = `已将历史 ${Math.max(1, tui.turns.length - 1)} 条上下文折叠为紧凑摘要：**${before.toLocaleString()} → ${after.toLocaleString()} tokens（释放 ${savedPct}% 上下文窗口）**。关键文件状态与未完成任务已保留。`;
      tui.turns = [
        { id: "t_" + (++seqCounter), role: "system", body: keptSummary }
      ];
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/cost") {
      emitSignal("agentSlash", "/cost");
      const elapsedSec = Math.max(1, Math.round((Date.now() - tui.startedAt) / 1000));
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        body: [
          "**本次会话 Token 与费用统计**",
          `- 输入 Tokens：\`${tui.inputTokens.toLocaleString()}\`（Prompt Cache 命中：\`${tui.cacheReadTokens.toLocaleString()}\`）`,
          `- 输出 Tokens：\`${tui.outputTokens.toLocaleString()}\``,
          `- 估算费用：**\`$${tui.costUsd.toFixed(4)}\`**（模型 \`${tui.model}\`）`,
          `- 会话时长：${elapsedSec}s`
        ].join("\n")
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/mcp") {
      emitSignal("agentSlash", "/mcp");
      const servers = listMcpServers();
      if (argStr) {
        const subToks = argStr.split(/\s+/);
        const targetKey = subToks[0] === "call" ? (subToks[1] || "filesystem") : subToks[0];
        const callRes = executeMcpToolCall(targetKey.toLowerCase(), cwdPosix, argStr);
        addUsage(tui, 480, 180);
        tui.turns.push({
          id: "t_" + (++seqCounter),
          role: "assistant",
          tools: [{
            name: "MCP",
            target: `${callRes.server}.${callRes.tool}`,
            status: callRes.ok ? "ok" : "err",
            summary: callRes.summary,
            detail: JSON.stringify(callRes.payload, null, 2),
            open: true
          }],
          body: callRes.summary
        });
        patchOrRedrawTui(w, t, tui);
        return;
      }

      const lines = servers.map(s =>
        `- **${s.name}**（${s.enabled ? "已连接" : "已停用"}）· 工具：${s.tools.map(x => `\`${x}\``).join(", ")}`
      );
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        mcpPanel: servers,
        body: `**已注册 MCP 服务器（${servers.length}）**\n\n${lines.join("\n") || "暂无服务器，可在终端运行 `claude mcp add github` 添加。"}\n\n点击下方按钮或输入 \`/mcp <名称>\` 立即调用测试：`
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/diff") {
      emitSignal("agentSlash", "/diff");
      const diffRes = runDevCmd(t, w, "git", ["diff"], proj.root);
      const rawDiff = diffRes.stdout.trim();
      const parsedDiffs = parseUnifiedDiffText(rawDiff);
      if (!rawDiff || /工作区干净|无差异|no changes/i.test(rawDiff) || !parsedDiffs.length) {
        tui.turns.push({
          id: "t_" + (++seqCounter),
          role: "assistant",
          tools: [{ name: "Bash", target: "git diff", status: "ok", summary: "工作区干净，暂无未暂存差异", detail: "(clean working tree)", open: false }],
          body: "当前 Git 工作区没有未提交的文件差异。"
        });
      } else {
        const primaryDiff = parsedDiffs[0];
        tui.turns.push({
          id: "t_" + (++seqCounter),
          role: "assistant",
          tools: [{
            name: "Bash",
            target: "git diff",
            status: "ok",
            summary: `${parsedDiffs.length} 个文件变更 (+${primaryDiff.added} -${primaryDiff.removed})`,
            detail: rawDiff,
            open: false
          }],
          diff: primaryDiff,
          diffStatus: "workspace",
          body: `已拉取当前工作区的真实 \`git diff\`（共 **${parsedDiffs.length}** 个文件有未提交变更）：`
        });
      }
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/permissions" || cmd === "/mode") {
      emitSignal("agentSlash", "/permissions");
      const targetMode = ["plan", "default", "acceptEdits"].includes(argStr)
        ? argStr
        : argStr === "read-only" ? "plan"
          : (argStr === "auto-edit" || argStr === "full-auto" || argStr === "yolo") ? "acceptEdits"
            : argStr === "suggest" ? "default"
              : nextMode(tui.cli, tui.permissionMode);
      tui.permissionMode = targetMode;
      ensureEnv().agents.permissionMode = targetMode;
      if (targetMode === "plan") emitSignal("agentPlan", "plan-mode");
      const mInfo = modeInfo(tui.cli, targetMode);
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        body: `权限模式已切换为 **\`${mInfo.short}\`**（${mInfo.desc}）。按 **Shift+Tab** 也可随时循环切换。`
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/tools") {
      emitSignal("agentSlash", "/tools");
      const mcpTools = listMcpServers()
        .filter(s => s.enabled)
        .flatMap(s => s.tools.map(tn => `\`mcp__${s.name}__${tn}\``));
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        body: [
          "**内置开发工具（Built-in Tools）**",
          "- `Read` / `Glob` / `Grep` — 只读文件与代码检索（自动放行）",
          "- `Edit` / `Write` — 生成 Unified Diff 并写入工作区（受权限策略控制）",
          "- `Bash` — 执行测试、构建与 Git 命令（如 `npm test` / `pytest` / `git diff`）",
          "",
          `**已挂载 MCP 外部工具（${mcpTools.length}）**`,
          mcpTools.length ? mcpTools.join(" · ") : "（暂无已启用的 MCP 工具）"
        ].join("\n")
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/memory") {
      emitSignal("agentSlash", "/memory");
      const docRel = meta.docFile;
      const content = readVfsFile(joinPosix(proj.root, docRel), proj.root);
      if (content != null) {
        tui.turns.push({
          id: "t_" + (++seqCounter),
          role: "assistant",
          tools: [{ name: "Read", target: docRel, status: "ok", summary: `已加载 ${content.split("\n").length} 行记忆规范`, detail: content, open: true }],
          body: `当前生效的项目记忆文件为 **\`${docRel}\`**。`
        });
      } else {
        tui.turns.push({
          id: "t_" + (++seqCounter),
          role: "assistant",
          body: `当前目录尚未创建 \`${docRel}\`。输入 \`/init\` 即可自动扫描仓库并生成。`
        });
      }
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/test") {
      emitSignal("agentSlash", "/test");
      const testSpec = proj.testCmd || ["npm", ["test"]];
      const testRoot = proj.testCmd ? proj.root : "/Users/guest/projects/macdeck-web";
      const res = runDevCmd(t, w, testSpec[0], testSpec[1], testRoot);
      const label = [testSpec[0], ...testSpec[1]].join(" ");
      tui.turns.push({
        id: "t_" + (++seqCounter),
        role: "assistant",
        tools: [{
          name: "Bash",
          target: label,
          status: res.ok ? "ok" : "err",
          summary: res.ok ? `exit 0 · 全部测试通过` : `exit ${res.status} · 存在失败用例`,
          detail: res.plain || "(无输出)",
          open: true
        }],
        testBanner: {
          ok: res.ok,
          label: res.ok ? `${label} 全部通过` : `${label} 存在失败用例`
        },
        body: res.ok
          ? `测试命令 \`${label}\` 全部绿灯通过！`
          : `测试命令 \`${label}\` 发现失败用例，可直接让我排查并修复对应源码。`
      });
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/undo") {
      emitSignal("agentSlash", "/undo");
      const last = tui.undoStack.pop();
      if (!last) {
        tui.turns.push({
          id: "t_" + (++seqCounter),
          role: "assistant",
          body: "当前会话暂无可撤销的 Agent 文件改动。"
        });
      } else {
        writeVfsFile(last.absPath, last.root, last.prevContent);
        tui.turns.push({
          id: "t_" + (++seqCounter),
          role: "assistant",
          tools: [{
            name: "Edit",
            target: last.relPath,
            status: "ok",
            summary: `已回滚 ${last.relPath} 至修改前版本`,
            detail: `Restored ${last.relPath} (${last.prevContent.split("\n").length} lines)`,
            open: false
          }],
          body: `已将 **\`${last.relPath}\`** 恢复至修改前内容。`
        });
      }
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/add" && tui.cli === "aider") {
      emitSignal("agentSlash", "/add");
      if (!argStr) {
        tui.turns.push({ id: "t_" + (++seqCounter), role: "assistant", body: "用法：`/add <文件路径>`（例如 `/add app/main.py`）" });
      } else {
        if (!tui.watchedFiles.includes(argStr)) tui.watchedFiles.push(argStr);
        tui.turns.push({ id: "t_" + (++seqCounter), role: "assistant", body: `已将 \`${argStr}\` 加入 Aider 结对上下文（当前共 ${tui.watchedFiles.length} 个文件）。` });
      }
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (cmd === "/drop" && tui.cli === "aider") {
      emitSignal("agentSlash", "/drop");
      if (!argStr) {
        tui.turns.push({ id: "t_" + (++seqCounter), role: "assistant", body: "用法：`/drop <文件路径>`（或直接点击顶部文件标签旁的 `×` 移除）" });
      } else {
        tui.watchedFiles = tui.watchedFiles.filter(f => f !== argStr);
        tui.turns.push({ id: "t_" + (++seqCounter), role: "assistant", body: `已从 Aider 结对上下文移除 \`${argStr}\`（剩余 ${tui.watchedFiles.length} 个文件）。` });
      }
      patchOrRedrawTui(w, t, tui);
      return;
    }

    // Unknown slash command
    tui.turns.push({
      id: "t_" + (++seqCounter),
      role: "assistant",
      body: `未识别命令 \`${cmd}\`。输入 \`/help\` 查看所有支持的 Slash 命令。`
    });
    patchOrRedrawTui(w, t, tui);
  }

  // ==================== Interactive Prompt Execution & Bounded Streaming ====================

  function cancelStream(tuiId) {
    const entry = activeStreams.get(tuiId);
    if (entry) {
      entry.cancelled = true;
      if (entry.timer) clearTimeout(entry.timer);
      activeStreams.delete(tuiId);
    }
  }

  function startStreamedTurn(w, t, tui, plan) {
    cancelStream(tui.id);
    tui.streaming = true;

    const turn = {
      id: "t_" + (++seqCounter),
      role: "assistant",
      thinking: plan.thinking || "分析工作区上下文与代码逻辑…",
      tools: [],
      body: "",
      diff: null,
      diffStatus: null,
      testBanner: null,
      commitBadge: null,
      liveTag: plan.liveTag || "",
      streaming: true
    };
    tui.turns.push(turn);
    if (tui.turns.length > MAX_TURNS) tui.turns = tui.turns.slice(-MAX_TURNS);

    // Build bounded incremental steps (~55ms each, max ~6 steps so total < 450ms)
    const steps = [];
    for (const tool of (plan.tools || [])) {
      steps.push(() => { turn.tools.push(tool); });
    }
    const bodyText = String(plan.body || "");
    const chunks = [];
    if (bodyText.length <= 80) {
      chunks.push(bodyText);
    } else {
      const partSize = Math.ceil(bodyText.length / 3);
      for (let i = 0; i < bodyText.length; i += partSize) {
        chunks.push(bodyText.slice(i, i + partSize));
      }
    }
    for (const ch of chunks) {
      steps.push(() => { turn.body += ch; });
    }
    steps.push(() => {
      turn.streaming = false;
      turn.thinking = plan.thinkingDone || "";
      if (plan.diff) {
        turn.diff = plan.diff;
        turn.diffStatus = plan.diffStatus || "pending";
      }
      if (plan.testBanner) turn.testBanner = plan.testBanner;
      if (plan.commitBadge) turn.commitBadge = plan.commitBadge;
      if (plan.pendingApproval) {
        tui.pendingApproval = { ...plan.pendingApproval, turnId: turn.id };
      }
      tui.streaming = false;
      addUsage(tui, plan.inTok || 860, plan.outTok || 310);
      if (typeof plan.onComplete === "function") plan.onComplete(turn);
    });

    const streamState = { timer: null, cancelled: false };
    activeStreams.set(tui.id, streamState);

    // Initial render of turn shell
    patchOrRedrawTui(w, t, tui);

    let stepIdx = 0;
    const tick = () => {
      if (streamState.cancelled || t.tui !== tui) {
        activeStreams.delete(tui.id);
        return;
      }
      const fn = steps[stepIdx++];
      if (fn) fn();

      const isFinal = stepIdx >= steps.length;
      if (isFinal) {
        activeStreams.delete(tui.id);
        patchOrRedrawTui(w, t, tui);
      } else {
        patchStreamOnly(w, tui, turn);
        streamState.timer = setTimeout(tick, 55);
      }
    };
    streamState.timer = setTimeout(tick, 45);
  }

  function applyPendingPatch(w, t, tui, mode) {
    const req = tui.pendingApproval;
    if (!req) return;
    tui.pendingApproval = null;

    const turn = tui.turns.find(x => x.id === req.turnId);

    if (mode === "deny") {
      if (turn) {
        turn.diffStatus = "denied";
        turn.body += `\n\n已拒绝写入 \`${req.relPath}\`，工作区文件保持不变。`;
      }
      patchOrRedrawTui(w, t, tui);
      return;
    }

    if (mode === "session") {
      tui.permissionMode = "acceptEdits";
      ensureEnv().agents.permissionMode = "acceptEdits";
    }

    // Save undo snapshot & write real VFS file!
    tui.undoStack.push({
      absPath: req.absPath,
      relPath: req.relPath,
      root: req.root,
      prevContent: req.oldContent
    });
    if (tui.undoStack.length > 10) tui.undoStack.shift();

    writeVfsFile(req.absPath, req.root, req.newContent);
    emitSignal("agentEdit", "approved");
    emitSignal("agentEdit", tui.cli);

    if (turn) {
      turn.diffStatus = "applied";
      turn.tools.push({
        name: "Edit",
        target: req.relPath,
        status: "ok",
        summary: `已写入 ${req.relPath} (+${req.diff.added} -${req.diff.removed})`,
        detail: req.diff.raw,
        open: false
      });
    }

    // Run real project test suite to close the loop!
    if (req.testCmd) {
      const testRes = runDevCmd(t, w, req.testCmd[0], req.testCmd[1], req.root);
      const label = [req.testCmd[0], ...req.testCmd[1]].join(" ");
      if (turn) {
        turn.tools.push({
          name: "Bash",
          target: label,
          status: testRes.ok ? "ok" : "err",
          summary: testRes.ok ? "exit 0 · 全部测试通过" : `exit ${testRes.status}`,
          detail: testRes.plain || "(无输出)",
          open: true
        });
        turn.testBanner = {
          ok: testRes.ok,
          label: testRes.ok ? `${label} 全部绿灯通过！` : `${label} 仍存在未通过用例`
        };
      }
    }

    // Auto-commit for Aider!
    if (tui.cli === "aider" && req.commitMsg) {
      runDevCmd(t, w, "git", ["add", req.relPath], req.root);
      const commitRes = runDevCmd(t, w, "git", ["commit", "-m", req.commitMsg], req.root);
      const hashMatch = commitRes.plain.match(/\b([0-9a-f]{7})\b/i);
      const shortHash = hashMatch ? hashMatch[1] : "c4e91b2";
      if (turn) {
        turn.commitBadge = `Applied edit & committed ${shortHash} — ${req.commitMsg}`;
      }
    }

    patchOrRedrawTui(w, t, tui);
  }

  function clearStaleApproval(tui) {
    if (!tui?.pendingApproval) return;
    const prevTurn = tui.turns.find(x => x.id === tui.pendingApproval.turnId);
    if (prevTurn && prevTurn.diffStatus === "pending") {
      prevTurn.diffStatus = "superseded";
    }
    tui.pendingApproval = null;
  }

  function submitAgentPrompt(w, t, tui, rawText) {
    const text = String(rawText ?? tui.draft ?? "").trim();
    if (!text) return;

    // Clear input draft & autocomplete
    tui.draft = "";
    tui.acItems = [];
    tui.acIndex = 0;

    // Plain exit / quit works identically to /exit
    if (/^(?:exit|quit)$/i.test(text)) {
      emitSignal("agentSlash", "/exit");
      exitTui(w, t, tui);
      return;
    }

    // Push prompt history
    if (tui.promptHistory[tui.promptHistory.length - 1] !== text) {
      tui.promptHistory.push(text);
      if (tui.promptHistory.length > MAX_PROMPT_HIST) tui.promptHistory.shift();
    }
    tui.histCursor = tui.promptHistory.length;

    // If waiting on approval and user typed y / a / n / 1 / 2 / 3
    if (tui.pendingApproval) {
      const low = text.toLowerCase();
      if (low === "y" || low === "yes" || low === "1") { applyPendingPatch(w, t, tui, "once"); return; }
      if (low === "a" || low === "always" || low === "2") { applyPendingPatch(w, t, tui, "session"); return; }
      if (low === "n" || low === "no" || low === "3") { applyPendingPatch(w, t, tui, "deny"); return; }
      // Any other prompt supersedes the old approval bar so it never gets stuck!
      clearStaleApproval(tui);
    }

    // Slash commands
    if (text.startsWith("/")) {
      handleSlashCommand(w, t, tui, text);
      return;
    }

    if (tui.streaming) {
      notifyToast("Agent 正在生成回复，按 Ctrl+C 可随时中断。");
      return;
    }

    // Record user turn
    tui.turns.push({ id: "t_" + (++seqCounter), role: "user", text });

    const cwdPosix = cwdToPosix(t.cwd);
    const proj = detectProject(cwdPosix);

    // 1. Detect @filepath context mentions
    const mentions = [];
    const mentionRegex = /@([A-Za-z0-9_./-]+)/g;
    let mm;
    while ((mm = mentionRegex.exec(text)) !== null) {
      mentions.push(mm[1]);
    }
    const readTools = [];
    const readSnippets = [];
    for (const rel of mentions) {
      const tryPaths = [
        { root: proj.root, rel, abs: joinPosix(proj.root, rel) },
        { root: "/Users/guest/projects/macdeck-web", rel, abs: joinPosix("/Users/guest/projects/macdeck-web", rel) },
        { root: "/Users/guest/projects/py-api", rel, abs: joinPosix("/Users/guest/projects/py-api", rel) }
      ];
      for (const cand of tryPaths) {
        const content = readVfsFile(cand.abs, cand.root);
        if (content != null) {
          emitSignal("agentPlan", "context-file");
          readTools.push({
            name: "Read",
            target: rel,
            status: "ok",
            summary: `读取 ${content.split("\n").length} 行`,
            detail: content,
            open: false
          });
          readSnippets.push({ rel, abs: cand.abs, root: cand.root, content });
          break;
        }
      }
    }

    // 2. Detect MCP tool query intent
    const wantsMcp = /\b(?:mcp|github\s*pr|pull\s*request|拉取请求|pr\s*列表|工具服务器)\b/i.test(text)
      || /(?:调用|使用|查一下|列出).*(?:mcp|github|filesystem|playwright|postgres)/i.test(text);
    if (wantsMcp) {
      const targetSrv = /github|pr|pull/i.test(text) ? "github"
        : /playwright|浏览器|网页/i.test(text) ? "playwright"
          : /postgres|数据库|sql/i.test(text) ? "postgres"
            : /git(?!hub)/i.test(text) ? "git"
              : "filesystem";
      const mcpRes = executeMcpToolCall(targetSrv, cwdPosix, text);
      startStreamedTurn(w, t, tui, {
        thinking: `路由至 MCP 服务器 ${mcpRes.server}…`,
        thinkingDone: `MCP 工具调用完成 · 38ms`,
        tools: [
          ...readTools,
          {
            name: "MCP",
            target: `${mcpRes.server}.${mcpRes.tool}`,
            status: mcpRes.ok ? "ok" : "err",
            summary: mcpRes.summary,
            detail: JSON.stringify(mcpRes.payload, null, 2),
            open: true
          }
        ],
        body: `已通过 MCP 协议调用 **\`${mcpRes.server}.${mcpRes.tool}\`**。\n\n${mcpRes.summary}，完整 JSON 结果见上方工具卡片。`,
        inTok: 690,
        outTok: 210
      });
      return;
    }

    // 3. Determine primary inspectable code file (from @mention or active project)
    let primary = readSnippets[0] || null;
    if (!primary) {
      const wantsPy = proj.kind === "py-api" || /py-api|main\.py|pytest|rate.?limit|normalize_tag|python/i.test(text);
      const wantsJs = proj.kind === "macdeck-web" || /utils\.js|discount|折扣|formatPrice|slugify|npm\s*test|vitest|macdeck-web/i.test(text);
      if (wantsPy) {
        const abs = "/Users/guest/projects/py-api/app/main.py";
        const content = readVfsFile(abs, "/Users/guest/projects/py-api");
        if (content != null) primary = { rel: "app/main.py", abs, root: "/Users/guest/projects/py-api", content };
      } else if (wantsJs) {
        const abs = "/Users/guest/projects/macdeck-web/src/utils.js";
        const content = readVfsFile(abs, "/Users/guest/projects/macdeck-web");
        if (content != null) primary = { rel: "src/utils.js", abs, root: "/Users/guest/projects/macdeck-web", content };
      }
    }

    // 4a. Freeform Intent: Add Unit Test (BEFORE bugfix so formatPrice/slugify tests are never hijacked!)
    const wantsAddUnitTest = /(?:测试用例|加个测试|加一个测试|补.*测试|写.*测试|新增测试|单元测试|单测|add\s+(?:a\s+)?(?:unit\s+)?test|unit\s+test|write\s+(?:a\s+)?test)/i.test(text)
      && !/(?:修复|fix|bug)/i.test(text);
    if (wantsAddUnitTest) {
      const planTest = buildUnitTestPatch(text, proj, cwdPosix);
      if (planTest) {
        const tools = [...readTools];
        if (planTest.srcCode != null && !tools.some(x => x.target === planTest.srcRel)) {
          tools.push({ name: "Read", target: planTest.srcRel, status: "ok", summary: `检查 ${planTest.targetFn} 签名`, detail: planTest.srcCode, open: false });
        }
        tools.push({ name: "Read", target: planTest.testRel, status: "ok", summary: `读取现有测试 (${planTest.oldTest.split("\n").length} 行)`, detail: planTest.oldTest, open: false });

        if (tui.permissionMode === "plan") {
          startStreamedTurn(w, t, tui, {
            thinking: `Plan 模式规划 ${planTest.targetFn} 单元测试…`,
            thinkingDone: "测试规划完成（0 次磁盘写入）",
            tools,
            body: `**[Plan 模式 · 单元测试方案]**\n\n1. 在 **\`${planTest.testRel}\`** 中为 **\`${planTest.targetFn}\`** 新增边界条件断言。\n2. 写入后自动执行 \`${planTest.testCmd.flat().join(" ")}\` 验证。\n\n按 **Shift+Tab** 切回编辑模式即可生成 Diff 并写入。`,
            inTok: 860,
            outTok: 290,
            onComplete: () => emitSignal("agentPlan", "plan-reply")
          });
          return;
        }

        if (planTest.alreadyExists) {
          startStreamedTurn(w, t, tui, {
            thinking: `检查 ${planTest.testRel} 已有覆盖…`,
            thinkingDone: "检查完成",
            tools,
            body: `\`${planTest.testRel}\` 中已经包含针对 **\`${planTest.targetFn}\`** 的边界测试用例，无需重复添加。输入 \`/test\` 可立即运行验证。`,
            inTok: 640,
            outTok: 180
          });
          return;
        }

        const diffObj = computeUnifiedDiff(planTest.oldTest, planTest.newTest, planTest.testRel);
        if (tui.permissionMode === "acceptEdits") {
          startStreamedTurn(w, t, tui, {
            thinking: `为 ${planTest.targetFn} 编写单元测试并运行验证…`,
            thinkingDone: "测试已写入并执行",
            tools,
            diff: diffObj,
            diffStatus: "applied",
            body: `已为 **\`${planTest.targetFn}\`** 在 **\`${planTest.testRel}\`** 中追加边界单元测试并执行验证：`,
            inTok: 980,
            outTok: 340,
            onComplete: (doneTurn) => {
              emitSignal("agentEdit", "diff-shown");
              tui.undoStack.push({ absPath: planTest.testAbs, relPath: planTest.testRel, root: planTest.root, prevContent: planTest.oldTest });
              writeVfsFile(planTest.testAbs, planTest.root, planTest.newTest);
              emitSignal("agentEdit", "approved");
              emitSignal("agentEdit", tui.cli);
              const tRes = runDevCmd(t, w, planTest.testCmd[0], planTest.testCmd[1], planTest.root);
              const cmdLabel = [planTest.testCmd[0], ...planTest.testCmd[1]].join(" ");
              doneTurn.tools.push({ name: "Bash", target: cmdLabel, status: tRes.ok ? "ok" : "err", summary: tRes.ok ? "exit 0 · 全部通过" : `exit ${tRes.status}`, detail: tRes.plain || "(无输出)", open: true });
              doneTurn.testBanner = { ok: tRes.ok, label: tRes.ok ? `${cmdLabel} 全部绿灯通过！` : `${cmdLabel} 存在失败用例（其他函数仍有未修复 Bug）` };
            }
          });
        } else {
          startStreamedTurn(w, t, tui, {
            thinking: `为 ${planTest.targetFn} 构造边界单元测试 Diff…`,
            thinkingDone: "已生成 Unified Diff，等待权限审批",
            tools,
            diff: diffObj,
            diffStatus: "pending",
            pendingApproval: {
              absPath: planTest.testAbs,
              relPath: planTest.testRel,
              root: planTest.root,
              oldContent: planTest.oldTest,
              newContent: planTest.newTest,
              diff: diffObj,
              testCmd: planTest.testCmd,
              commitMsg: planTest.commitMsg
            },
            body: `已检查 **\`${planTest.srcRel}\`** 中的 **\`${planTest.targetFn}\`** 签名，并为你生成追加到 **\`${planTest.testRel}\`** 的新测试用例 Diff。请确认是否写入并运行 \`${planTest.testCmd.flat().join(" ")}\`：`,
            inTok: 940,
            outTok: 330,
            onComplete: () => emitSignal("agentEdit", "diff-shown")
          });
        }
        return;
      }
    }

    // 4b. Freeform Intent: Port Conflict / Process Diagnostics
    const wantsPortDiag = /(?:端口|port|占用|EADDRINUSE|被占|监听|lsof|杀掉进程|释放端口)/i.test(text)
      && !/(?:修复.*bug|calculateDiscount|compute_rate_limit)/i.test(text);
    if (wantsPortDiag) {
      const diag = buildPortDiagnosticsPlan(t, w, proj);
      startStreamedTurn(w, t, tui, {
        thinking: "执行 lsof 排查本机监听端口与进程…",
        thinkingDone: "端口诊断完成",
        tools: [...readTools, ...diag.tools],
        body: diag.body,
        inTok: 720,
        outTok: 260,
        onComplete: () => { if (tui.permissionMode === "plan") emitSignal("agentPlan", "plan-reply"); }
      });
      return;
    }

    // 4c. Freeform Intent: Project Structure / Architecture Explanation
    const wantsStructure = /(?:项目结构|目录结构|文件结构|有哪些文件|项目介绍|介绍.*项目|解释.*项目|讲一下.*项目|架构|overview|explain.*(?:project|repo|codebase|structure)|directory\s+structure)/i.test(text);
    if (wantsStructure) {
      const arch = buildProjectStructurePlan(proj, cwdPosix);
      startStreamedTurn(w, t, tui, {
        thinking: "扫描仓库目录树与项目配置文件…",
        thinkingDone: "项目结构分析完成",
        tools: [...readTools, ...arch.tools],
        body: arch.body,
        inTok: 790,
        outTok: 320,
        onComplete: () => { if (tui.permissionMode === "plan") emitSignal("agentPlan", "plan-reply"); }
      });
      return;
    }

    // 4d. Freeform Intent: Code Review
    const wantsReview = /(?:code\s*review|\breview\b|代码审查|审查.*代码|评审|检查代码|有什么问题|audit)/i.test(text)
      && !/(?:修复|修正|fix\s|patch)/i.test(text);
    if (wantsReview) {
      const rev = buildCodeReviewPlan(t, w, proj, primary, readTools);
      startStreamedTurn(w, t, tui, {
        thinking: "读取源码与 Git 差异进行多维度代码审查…",
        thinkingDone: "代码审查完成",
        tools: rev.tools,
        diff: rev.diff,
        diffStatus: rev.diffStatus,
        body: rev.body,
        inTok: 890,
        outTok: 350,
        onComplete: () => { if (tui.permissionMode === "plan") emitSignal("agentPlan", "plan-reply"); }
      });
      return;
    }

    // 4. Plan Mode (read-only analysis & implementation plan — NEVER edits files!)
    if (tui.permissionMode === "plan") {
      const tools = [...readTools];
      let planBody = "";
      if (primary) {
        if (!readTools.some(x => x.target === primary.rel)) {
          tools.push({
            name: "Read",
            target: primary.rel,
            status: "ok",
            summary: `只读检查 ${primary.content.split("\n").length} 行`,
            detail: primary.content,
            open: false
          });
        }
        const testRel = primary.rel.endsWith(".py") ? "tests/test_main.py" : "tests/app.test.js";
        const testContent = readVfsFile(joinPosix(primary.root, testRel), primary.root);
        if (testContent != null) {
          tools.push({
            name: "Read",
            target: testRel,
            status: "ok",
            summary: `核对测试期望 (${testContent.split("\n").length} 行)`,
            detail: testContent,
            open: false
          });
        }
        const patchInfo = primary.rel.endsWith(".py")
          ? analyzeAndPatchPyMain(primary.content, testContent || "")
          : analyzeAndPatchJsUtils(primary.content);

        planBody = [
          `**[Plan 模式 · 只读实现方案]**（当前不会写入任何文件）`,
          "",
          `1. **问题定位**：${patchInfo ? patchInfo.diagnosis : `已读取 \`${primary.rel}\`，确认接口与边界行为。`}`,
          `2. **拟修改文件**：\`${primary.rel}\`（最小改动原则，不破坏外部导出签名）。`,
          `3. **验证计划**：写入后立即运行 \`${primary.rel.endsWith(".py") ? "pytest" : "npm test"}\` 核验所有断言从 FAIL 转为 PASS。`,
          "",
          "按 **Shift+Tab** 切回编辑模式（`default` / `acceptEdits`），即可让我生成 Unified Diff 并执行修复。"
        ].join("\n");
      } else {
        planBody = [
          `**[Plan 模式 · 只读分析方案]**`,
          "",
          `针对「${text}」的建议步骤：`,
          "1. 使用 `@src/utils.js` 或 `@app/main.py` 注入目标源码文件。",
          "2. 审阅现有测试用例并定位失败原因。",
          "3. 按 **Shift+Tab** 切出 Plan 模式后执行最小补丁并验证测试。"
        ].join("\n");
      }
      startStreamedTurn(w, t, tui, {
        thinking: "Plan 模式只读分析中…",
        thinkingDone: "规划完成（0 次磁盘写入）",
        tools,
        body: planBody,
        inTok: 940,
        outTok: 360,
        onComplete: () => emitSignal("agentPlan", "plan-reply")
      });
      return;
    }

    // 5. Real Bugfix / Edit Workflow (macdeck-web or py-api)
    const wantsEditOrBug = /(?:修复|修正|修一下|解决|改一下|修改|bug|折扣|discount|rate|限流|tag|测试|fail|报错|通过|fix|patch|refactor|优化)/i.test(text);
    if (primary && wantsEditOrBug) {
      const testRel = primary.rel.endsWith(".py") ? "tests/test_main.py" : "tests/app.test.js";
      const testContent = readVfsFile(joinPosix(primary.root, testRel), primary.root) || "";
      const patchInfo = primary.rel.endsWith(".py")
        ? analyzeAndPatchPyMain(primary.content, testContent)
        : analyzeAndPatchJsUtils(primary.content);

      const tools = [...readTools];
      if (!tools.some(x => x.target === primary.rel)) {
        tools.push({
          name: "Read",
          target: primary.rel,
          status: "ok",
          summary: `读取 ${primary.content.split("\n").length} 行`,
          detail: primary.content,
          open: false
        });
      }
      if (testContent) {
        tools.push({
          name: "Read",
          target: testRel,
          status: "ok",
          summary: `检查测试断言 (${testContent.split("\n").length} 行)`,
          detail: testContent,
          open: false
        });
      }

      if (patchInfo && patchInfo.foundBug && patchInfo.newCode !== primary.content) {
        const diffObj = computeUnifiedDiff(primary.content, patchInfo.newCode, primary.rel);
        const testCmd = primary.rel.endsWith(".py") ? ["pytest", []] : ["npm", ["test"]];
        const autoApprove = tui.permissionMode === "acceptEdits";

        if (autoApprove) {
          startStreamedTurn(w, t, tui, {
            thinking: `定位 ${primary.rel} 缺陷并自动应用补丁…`,
            thinkingDone: "补丁已生成并自动验证",
            tools,
            diff: diffObj,
            diffStatus: "applied",
            body: `**根因定位**：${patchInfo.diagnosis}\n\n当前处于自动批准模式，已写入 **\`${primary.rel}\`** 并立即运行测试验证：`,
            inTok: 1240,
            outTok: 460,
            onComplete: (doneTurn) => {
              emitSignal("agentEdit", "diff-shown");
              tui.undoStack.push({
                absPath: primary.abs,
                relPath: primary.rel,
                root: primary.root,
                prevContent: primary.content
              });
              writeVfsFile(primary.abs, primary.root, patchInfo.newCode);
              emitSignal("agentEdit", "approved");
              emitSignal("agentEdit", tui.cli);

              const testRes = runDevCmd(t, w, testCmd[0], testCmd[1], primary.root);
              const cmdLabel = [testCmd[0], ...testCmd[1]].join(" ");
              doneTurn.tools.push({
                name: "Bash",
                target: cmdLabel,
                status: testRes.ok ? "ok" : "err",
                summary: testRes.ok ? "exit 0 · 全部测试通过" : `exit ${testRes.status}`,
                detail: testRes.plain || "(无输出)",
                open: true
              });
              doneTurn.testBanner = {
                ok: testRes.ok,
                label: testRes.ok ? `${cmdLabel} 全部绿灯通过！` : `${cmdLabel} 存在失败用例`
              };
              if (tui.cli === "aider" && patchInfo.commitMsg) {
                runDevCmd(t, w, "git", ["add", primary.rel], primary.root);
                const cRes = runDevCmd(t, w, "git", ["commit", "-m", patchInfo.commitMsg], primary.root);
                const hm = cRes.plain.match(/\b([0-9a-f]{7})\b/i);
                doneTurn.commitBadge = `Applied edit & committed ${hm ? hm[1] : "b8d21e4"} — ${patchInfo.commitMsg}`;
              }
            }
          });
        } else {
          startStreamedTurn(w, t, tui, {
            thinking: `检查 ${primary.rel} 与 ${testRel}，生成最小修复补丁…`,
            thinkingDone: "已生成 Unified Diff，等待权限审批",
            tools,
            diff: diffObj,
            diffStatus: "pending",
            pendingApproval: {
              absPath: primary.abs,
              relPath: primary.rel,
              root: primary.root,
              oldContent: primary.content,
              newContent: patchInfo.newCode,
              diff: diffObj,
              testCmd,
              commitMsg: patchInfo.commitMsg
            },
            body: `**根因定位**：${patchInfo.diagnosis}\n\n已为你生成 **\`${primary.rel}\`** 的 Unified Diff 预览。请核对下方变更并选择是否允许写入工作区（写入后将自动执行 \`${testCmd[0]} ${testCmd[1].join(" ")}\` 验证）。`,
            inTok: 1180,
            outTok: 420,
            onComplete: () => emitSignal("agentEdit", "diff-shown")
          });
        }
        return;
      }

      if (patchInfo && !patchInfo.foundBug) {
        const testCmd = primary.rel.endsWith(".py") ? ["pytest", []] : ["npm", ["test"]];
        const testRes = runDevCmd(t, w, testCmd[0], testCmd[1], primary.root);
        const cmdLabel = [testCmd[0], ...testCmd[1]].join(" ");
        tools.push({
          name: "Bash",
          target: cmdLabel,
          status: testRes.ok ? "ok" : "err",
          summary: testRes.ok ? "exit 0 · 全部通过" : `exit ${testRes.status}`,
          detail: testRes.plain || "(无输出)",
          open: true
        });
        startStreamedTurn(w, t, tui, {
          thinking: `验证 ${primary.rel} 当前实现与测试结果…`,
          thinkingDone: "检查完成",
          tools,
          testBanner: { ok: testRes.ok, label: testRes.ok ? `${cmdLabel} 全部通过` : `${cmdLabel} 存在失败` },
          body: `${patchInfo.diagnosis}\n已执行 \`${cmdLabel}\` 复核，当前全部测试状态为 **${testRes.ok ? "PASS" : "FAIL"}**。`,
          inTok: 780,
          outTok: 220
        });
        return;
      }
    }

    // 6. Optional Live LLM in Free Desktop (strictly disabled in Classroom/Challenge!)
    if (canUseLiveAgentAi()) {
      const ctxSnippet = [
        `cwd: ${fmtPath(cwdPosix)}`,
        primary ? `file ${primary.rel}:\n${primary.content.slice(0, 1200)}` : ""
      ].filter(Boolean).join("\n");

      tui.streaming = true;
      const pendingTurn = {
        id: "t_" + (++seqCounter),
        role: "assistant",
        thinking: `连接实网模型 ${data.prefs.aiModel}…`,
        tools: [...readTools],
        body: "",
        liveTag: `实网 · ${data.prefs.aiModel}`,
        streaming: true
      };
      tui.turns.push(pendingTurn);
      patchOrRedrawTui(w, t, tui);

      requestLiveAgentReply(tui.cli, text, ctxSnippet).then(res => {
        if (t.tui !== tui) return;
        tui.streaming = false;
        pendingTurn.streaming = false;
        if (res.ok) {
          pendingTurn.thinking = `实网模型响应完成 (${res.model})`;
          pendingTurn.body = res.content;
          addUsage(tui, 950, Math.max(120, Math.round(res.content.length / 2)));
        } else {
          pendingTurn.liveTag = "离线回退";
          pendingTurn.thinking = "实网暂不可用，已切换本地确定性引擎";
          pendingTurn.body = buildFallbackAdvice(text, proj, primary, res.error);
          addUsage(tui, 520, 180);
        }
        patchOrRedrawTui(w, t, tui);
      });
      return;
    }

    // 7. Deterministic Local Assistant Reply (explaining files, architecture, tests, etc.)
    const tools = [...readTools];
    if (!tools.length && primary) {
      tools.push({
        name: "Read",
        target: primary.rel,
        status: "ok",
        summary: `检查 ${primary.content.split("\n").length} 行`,
        detail: primary.content,
        open: false
      });
    }
    startStreamedTurn(w, t, tui, {
      thinking: "检索工作区文件并生成建议…",
      thinkingDone: "分析完成",
      tools,
      body: buildFallbackAdvice(text, proj, primary, ""),
      inTok: 620,
      outTok: 240
    });
  }

  function buildFallbackAdvice(text, proj, primary, errNote) {
    const lines = [];
    if (errNote) lines.push(`> 实网桥接提示：${errNote}（已自动回退至本地确定性引擎）\n`);
    if (primary) {
      lines.push(`已读取当前上下文文件 **\`${primary.rel}\`**（共 ${primary.content.split("\n").length} 行）。`);
      if (primary.rel.endsWith("utils.js")) {
        lines.push("- 该模块包含 `calculateDiscount`、`formatPrice` 等纯函数工具；你可以直接对我说 **「修复 calculateDiscount 的折扣计算 Bug」**，我会生成红绿 Unified Diff 并在你批准后自动运行 `npm test`。");
      } else if (primary.rel.endsWith("main.py")) {
        lines.push("- 该模块属于 Python FastAPI 示例服务；你可以直接对我说 **「修复 app/main.py 中的接口逻辑 Bug」**，我会自动修复并执行 `pytest` 核验。");
      } else {
        lines.push(`- 围绕「${text}」，你可以进一步指定需要修改的函数，或使用 \`/diff\`、\`/test\`、\`/mcp\` 等斜杠命令协作。`);
      }
    } else {
      lines.push(`已收到你的指令：**「${text}」**（当前目录：\`${fmtPath(proj.root)}\`）。`);
      lines.push("- 你可以输入 **`/init`** 生成项目规范文档，输入 **`@src/utils.js`** 附带源码上下文，或输入 **`修复折扣计算 Bug`** 体验完整的「读代码 → 看 Diff → 权限审批 → 写入文件 → 跑测试全绿」闭环。");
      lines.push("- 想在自由桌面接入 OpenAI / DeepSeek / 本地 Ollama 实网模型？前往「系统设置 → Apple 智能与 Siri」开启即可。");
    }
    return lines.join("\n");
  }

  function agentDetachTui(tui) {
    if (!tui || tui.kind !== "agent") return;
    if (tui.id) cancelStream(tui.id);
    tui.streaming = false;
    if (tui.pid) {
      unregisterAgentProc(tui.pid);
      tui.pid = 0;
    }
  }

  function exitTui(w, t, tui) {
    agentDetachTui(tui);
    t.tui = null;
    const meta = CLI_META[tui.cli] || CLI_META.claude;
    const summaryLine = {
      k: "spans",
      s: [
        ["t-dim", `${meta.emblem} ${meta.name} 会话已结束 · 模型 `],
        ["t-info", tui.model],
        ["t-dim", ` · Tokens ${(tui.inputTokens + tui.outputTokens).toLocaleString()} · $${tui.costUsd.toFixed(4)}`]
      ]
    };
    if (Array.isArray(t.lines)) {
      t.lines.push(summaryLine);
      if (t.lines.length > 500) t.lines = t.lines.slice(-500);
    }
    safeDraw(w);
  }

  // ==================== Safe Markdown-Lite & Diff HTML Rendering ====================

  function renderInlineMd(raw) {
    let s = safeEsc(raw);
    s = s.replace(/`([^`\n]+)`/g, (_, code) => `<code class="agent-inline-code">${code}</code>`);
    s = s.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    return s;
  }

  function renderRichBody(text) {
    const str = String(text || "").replace(/\r\n/g, "\n");
    if (!str) return "";
    const blocks = str.split(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g);
    let html = "";
    for (let i = 0; i < blocks.length; i++) {
      if (i % 3 === 0) {
        const lines = blocks[i].split("\n");
        let inList = false;
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) {
            if (inList) { html += "</ul>"; inList = false; }
            continue;
          }
          if (/^[-•]\s+/.test(trimmed)) {
            if (!inList) { html += '<ul class="agent-list">'; inList = true; }
            html += `<li>${renderInlineMd(trimmed.replace(/^[-•]\s+/, ""))}</li>`;
          } else if (/^\d+\.\s+/.test(trimmed)) {
            if (inList) { html += "</ul>"; inList = false; }
            html += `<p class="agent-p agent-num-line">${renderInlineMd(trimmed)}</p>`;
          } else if (trimmed.startsWith("> ")) {
            if (inList) { html += "</ul>"; inList = false; }
            html += `<div class="agent-quote">${renderInlineMd(trimmed.slice(2))}</div>`;
          } else {
            if (inList) { html += "</ul>"; inList = false; }
            html += `<p class="agent-p">${renderInlineMd(trimmed)}</p>`;
          }
        }
        if (inList) html += "</ul>";
      } else if (i % 3 === 2) {
        const lang = blocks[i - 1] || "";
        html += `<div class="agent-code-block">${lang ? `<div class="agent-code-lang">${safeEsc(lang)}</div>` : ""}<code>${safeEsc(blocks[i].replace(/\n$/, ""))}</code></div>`;
      }
    }
    return html;
  }

  function renderUserText(text) {
    return safeEsc(text)
      .replace(/(@[A-Za-z0-9_./-]+)/g, '<span class="agent-mention-chip">$1</span>')
      .replace(/^(\/[a-zA-Z0-9_-]+)/, '<span class="agent-slash-chip">$1</span>');
  }

  function renderToolCard(turnId, tool, idx, cli) {
    const iconName = tool.name === "Read" ? "file"
      : tool.name === "Write" || tool.name === "Edit" ? "pen-line"
        : tool.name === "Bash" ? "terminal"
          : tool.name === "MCP" ? "layers"
            : "search";
    const statusCls = tool.status === "err" ? "err" : "ok";
    const openCls = tool.open ? " open" : "";
    if (cli === "claude") {
      return `<div class="agent-tool-card claude-tree${openCls}">
        <button type="button" class="agent-tool-head" data-do="agentToggleTool:${safeEsc(turnId)}@${idx}" aria-expanded="${!!tool.open}">
          <span class="agent-tool-dot ${statusCls}">●</span>
          <span class="agent-tool-name">${safeEsc(tool.name)}</span>
          <code class="agent-tool-target">(${safeEsc(tool.target || "")})</code>
          <span class="agent-tool-chevron">${safeIcon(tool.open ? "chevron-down" : "chevron-right", 11)}</span>
        </button>
        <div class="agent-tool-branch ${statusCls}"><span class="agent-branch-elbow">└</span><span>${safeEsc(tool.summary || "")}</span></div>
        ${tool.open ? `<div class="agent-tool-body"><code>${safeEsc(String(tool.detail || "").slice(0, 2600))}</code></div>` : ""}
      </div>`;
    }
    return `<div class="agent-tool-card${openCls}">
      <button type="button" class="agent-tool-head" data-do="agentToggleTool:${safeEsc(turnId)}@${idx}" aria-expanded="${!!tool.open}">
        <span class="agent-tool-chevron">${safeIcon(tool.open ? "chevron-down" : "chevron-right", 12)}</span>
        <span class="agent-tool-ic">${safeIcon(iconName, 13)}</span>
        <span class="agent-tool-name">${safeEsc(tool.name)}</span>
        <code class="agent-tool-target">${safeEsc(tool.target || "")}</code>
        <span class="agent-tool-sum ${statusCls}">${safeEsc(tool.summary || "")}</span>
      </button>
      ${tool.open ? `<div class="agent-tool-body"><code>${safeEsc(String(tool.detail || "").slice(0, 2600))}</code></div>` : ""}
    </div>`;
  }

  function renderDiffCard(turnId, diff, status, collapsed = false) {
    if (!diff || !diff.hunks || !diff.hunks.length) return "";
    const statusMap = {
      pending:    { cls: "pending",    label: "待审批" },
      applied:    { cls: "applied",    label: "已写入" },
      denied:     { cls: "denied",     label: "已拒绝" },
      superseded: { cls: "superseded", label: "已忽略" },
      workspace:  { cls: "workspace",  label: "工作区变更" }
    };
    const st = statusMap[status] || statusMap.pending;
    const rows = [];
    if (!collapsed) {
      for (const hunk of diff.hunks) {
        rows.push(`<div class="agent-diff-hunk">${safeEsc(hunk.header)}</div>`);
        for (const l of hunk.lines) {
          const cls = l.type === "add" ? "agent-diff-add" : l.type === "del" ? "agent-diff-del" : "agent-diff-ctx";
          const sign = l.type === "add" ? "+" : l.type === "del" ? "-" : " ";
          rows.push(
            `<div class="agent-diff-line ${cls}">` +
            `<span class="agent-diff-ln">${l.oldLn ?? ""}</span>` +
            `<span class="agent-diff-ln">${l.newLn ?? ""}</span>` +
            `<span class="agent-diff-sign">${sign}</span>` +
            `<span class="agent-diff-code">${safeEsc(l.text)}</span>` +
            `</div>`
          );
        }
      }
    }
    return `<div class="agent-diff${collapsed ? " collapsed" : ""}" data-diff-turn="${safeEsc(turnId)}">
      <div class="agent-diff-head">
        <span class="agent-diff-file">${safeIcon("code", 13)}<code>${safeEsc(diff.file)}</code></span>
        <span class="agent-diff-stats"><em class="add">+${diff.added}</em> <em class="del">-${diff.removed}</em></span>
        <span class="agent-diff-pill ${st.cls}">${st.label}</span>
        <span class="agent-diff-head-actions">
          <button type="button" class="agent-mini-btn" data-do="agentToggleDiff:${safeEsc(turnId)}" title="${collapsed ? "展开 Diff" : "收起 Diff"}">${safeIcon(collapsed ? "chevron-right" : "chevron-down", 11)}${collapsed ? "展开 Diff" : "收起 Diff"}</button>
          <button type="button" class="agent-mini-btn" data-do="agentCopyDiff:${safeEsc(turnId)}" title="复制 Diff">${safeIcon("copy", 12)}复制</button>
        </span>
      </div>
      ${collapsed ? "" : `<div class="agent-diff-body">${rows.join("")}</div>`}
    </div>`;
  }

  function renderTurnHtml(turn, cli) {
    if (turn.role === "system") {
      return `<div class="agent-turn agent-system-msg">${renderRichBody(turn.body)}</div>`;
    }
    if (turn.role === "user") {
      return `<div class="agent-turn agent-user-msg"><span class="agent-user-caret">❯</span><span class="agent-user-text">${renderUserText(turn.text)}</span></div>`;
    }
    const toolsHtml = (turn.tools || []).map((tl, idx) => renderToolCard(turn.id, tl, idx, cli)).join("");
    const diffHtml = turn.diff ? renderDiffCard(turn.id, turn.diff, turn.diffStatus, !!turn.diffCollapsed) : "";
    const mcpBtns = Array.isArray(turn.mcpPanel) && turn.mcpPanel.length
      ? `<div class="agent-mcp-actions">${turn.mcpPanel.map(s =>
          `<button type="button" class="agent-chip" data-do="agentMcpCall:${safeEsc(s.key)}">${safeIcon("play", 12)}调用 ${safeEsc(s.name)}</button>`
        ).join("")}</div>`
      : "";
    const testHtml = turn.testBanner
      ? `<div class="agent-test-banner ${turn.testBanner.ok ? "pass" : "fail"}">${safeIcon(turn.testBanner.ok ? "circle-check" : "circle-x", 14)}<span>${safeEsc(turn.testBanner.label)}</span></div>`
      : "";
    const commitHtml = turn.commitBadge
      ? `<div class="agent-commit-banner">${safeIcon("check", 13)}<span>${safeEsc(turn.commitBadge)}</span></div>`
      : "";
    const thinkHtml = turn.thinking
      ? `<div class="agent-think${turn.streaming ? " live" : ""}">${safeIcon(turn.streaming ? "clock" : "lightbulb", 12)}<span>${safeEsc(turn.thinking)}</span>${turn.liveTag ? `<em class="agent-live-tag">${safeEsc(turn.liveTag)}</em>` : ""}</div>`
      : "";

    return `<div class="agent-turn agent-assistant-msg" data-turn-id="${safeEsc(turn.id)}">
      ${thinkHtml}
      <div class="agent-tools-wrap"${toolsHtml ? "" : " hidden"}>${toolsHtml}</div>
      <div class="agent-msg-body${turn.streaming ? " agent-stream" : ""}">${renderRichBody(turn.body)}${turn.streaming ? '<span class="agent-stream-cursor">▍</span>' : ""}</div>
      ${mcpBtns}
      ${diffHtml}
      ${testHtml}
      ${commitHtml}
    </div>`;
  }

  function renderHeaderInner(tui, cwdPosix) {
    const meta = CLI_META[tui.cli] || CLI_META.claude;
    const proj = detectProject(cwdPosix);
    const ctx = getPromptCtx(cwdPosix);
    const docExists = readVfsFile(joinPosix(proj.root, meta.docFile), proj.root) != null;
    const mcpEnabled = listMcpServers().filter(s => s.enabled).length;
    const liveReady = canUseLiveAgentAi();

    const engineBadge = isClassroomMode()
      ? `<span class="agent-badge offline" title="课堂模式自动隔离外部网络，确保 100% 确定性">${safeIcon("lock", 11)}离线沙盒</span>`
      : liveReady
        ? `<span class="agent-badge live" title="自由桌面已配置可用实网模型">${safeIcon("globe", 11)}实网模型就绪</span>`
        : `<button type="button" class="agent-badge config" data-do="agentOpenAiSettings" title="前往「系统设置 → Apple 智能与 Siri」接入 OpenAI / DeepSeek / 本地 Ollama">${safeIcon("sliders-horizontal", 11)}本地引擎 · 配置实网</button>`;

    const topRow = `<div class="agent-header-top">
      <div class="agent-brand">
        <span class="agent-emblem">${safeEsc(meta.emblem)}</span>
        <strong class="agent-title">${tui.cli === "gemini" ? "GEMINI" : safeEsc(meta.bannerTitle)}</strong>
        <span class="agent-ver">v${safeEsc(meta.version)}</span>
        ${tui.cli === "gemini" ? `<span class="agent-ctx-pill">1M context</span>` : ""}
      </div>
      <div class="agent-header-right">
        ${engineBadge}
        <button type="button" class="agent-exit-btn" data-do="agentExit" title="退出并返回 Zsh (/exit 或 exit)">${safeIcon("x", 13)}<span>/exit</span></button>
      </div>
    </div>`;

    if (tui.cli === "codex") {
      const mShort = modeInfo("codex", tui.permissionMode).short.replace(/^[^\s]+\s+/, "");
      const sandboxVal = tui.permissionMode === "plan" ? "read-only" : "workspace-write";
      return `${topRow}
      <div class="agent-codex-grid">
        <button type="button" class="agent-kv-item" data-do="agentCycleModel" title="点击切换模型"><em>model</em><code>${safeEsc(tui.model)}</code></button>
        <span class="agent-kv-item" title="${safeEsc(cwdPosix)}"><em>directory</em><code>${safeEsc(fmtPath(cwdPosix))}</code></span>
        <button type="button" class="agent-kv-item" data-do="agentCycleMode" title="点击切换审批模式"><em>approval</em><code>${safeEsc(mShort)}</code></button>
        <span class="agent-kv-item"><em>sandbox</em><code>${sandboxVal}</code></span>
        <button type="button" class="agent-kv-item ${docExists ? "ok" : "miss"}" data-do="agentSlash:/init"><em>instructions</em><code>${safeEsc(meta.docFile)} ${docExists ? "✓" : "· /init"}</code></button>
        <button type="button" class="agent-kv-item" data-do="agentSlash:/mcp"><em>mcp</em><code>${mcpEnabled} connected</code></button>
      </div>`;
    }

    if (tui.cli === "gemini") {
      return `${topRow}
      <div class="agent-gemini-strip">
        <span>Using:</span>
        <button type="button" class="agent-strip-link ${docExists ? "ok" : "miss"}" data-do="agentSlash:/init">${safeIcon("file", 11)}${safeEsc(meta.docFile)} ${docExists ? "✓" : "(未创建 · /init)"}</button>
        <span class="agent-strip-sep">·</span>
        <button type="button" class="agent-strip-link" data-do="agentSlash:/mcp">${safeIcon("layers", 11)}${mcpEnabled} MCP servers</button>
        <span class="agent-strip-sep">·</span>
        <button type="button" class="agent-strip-link" data-do="agentCycleModel">${safeEsc(tui.model)}</button>
        <span class="agent-strip-sep">·</span>
        <span class="agent-strip-dir">${safeEsc(fmtPath(cwdPosix))}</span>
      </div>`;
    }

    if (tui.cli === "aider") {
      const chips = tui.watchedFiles.map(f =>
        `<span class="agent-watch-chip"><code>${safeEsc(f)}</code><button type="button" class="agent-watch-drop" data-do="agentDropFile:${safeEsc(f)}" title="移除关注文件" aria-label="移除 ${safeEsc(f)}">×</button></span>`
      ).join("");
      return `${topRow}
      <div class="agent-aider-meta">
        <button type="button" class="agent-badge model" data-do="agentCycleModel">${safeIcon("sliders-horizontal", 11)}${safeEsc(tui.model)}</button>
        <span class="agent-badge git">${safeIcon("folder", 11)}${safeEsc(fmtPath(cwdPosix))} (${safeEsc(ctx.gitBranch || "main")})</span>
        <span class="agent-badge">Repo-map: 1k tok · auto-commits: ${tui.permissionMode === "plan" ? "off" : "on"}</span>
      </div>
      <div class="agent-watch-bar">
        <span class="agent-watch-label">${safeIcon("files", 11)}已跟踪：</span>
        ${chips || `<span class="agent-watch-empty">暂无文件</span>`}
        <button type="button" class="agent-watch-add" data-do="agentAddFilePrompt">+ /add</button>
      </div>`;
    }

    // Claude Code iconic warm terracotta box header
    return `${topRow}
    <div class="agent-meta">
      <button type="button" class="agent-badge model" data-do="agentCycleModel" title="点击切换模型">${safeIcon("sliders-horizontal", 11)}${safeEsc(tui.model)}</button>
      <span class="agent-badge dir" title="${safeEsc(cwdPosix)}">${safeIcon("folder", 11)}${safeEsc(fmtPath(cwdPosix))}</span>
      <button type="button" class="agent-badge doc ${docExists ? "ok" : "miss"}" data-do="agentSlash:/init" title="点击运行 /init 生成或更新 ${safeEsc(meta.docFile)}">${safeIcon("file", 11)}${safeEsc(meta.docFile)} ${docExists ? "✓" : "· /init"}</button>
      <button type="button" class="agent-badge mcp" data-do="agentSlash:/mcp" title="查看并调用 MCP 工具">${safeIcon("layers", 11)}MCP ${mcpEnabled}</button>
    </div>`;
  }

  function renderApproveInner(tui) {
    const req = tui.pendingApproval;
    if (!req) return "";
    return `<div class="agent-approve-bar" role="region" aria-label="文件编辑权限审批">
      <div class="agent-approve-info">
        ${safeIcon("edit", 13)}
        <span>允许写入 <code>${safeEsc(req.relPath)}</code>（<b class="add">+${req.diff.added}</b> <b class="del">-${req.diff.removed}</b>）并验证？</span>
      </div>
      <div class="agent-approve-btns">
        <button type="button" class="agent-approve-btn yes" data-do="agentApprove:once">[1] 允许本次 (y)</button>
        <button type="button" class="agent-approve-btn always" data-do="agentApprove:session">[2] 自动允许编辑 (a)</button>
        <button type="button" class="agent-approve-btn no" data-do="agentApprove:deny">[3] 拒绝 (n)</button>
      </div>
    </div>`;
  }

  function renderQuickChips(tui, cwdPosix) {
    const proj = detectProject(cwdPosix);
    const chips = [
      { do: "agentSlash:/init", label: "/init" },
      { do: "agentSlash:/status", label: "/status" },
      { do: "agentSlash:/mcp", label: "/mcp" },
      { do: "agentSlash:/diff", label: "/diff" },
      { do: "agentSlash:/test", label: "/test" },
      { do: "agentSlash:/compact", label: "/compact" }
    ];
    if (proj.kind === "py-api") {
      chips.push({ do: "agentPrompt:修复 @app/main.py 接口逻辑 Bug 并运行 pytest", label: "修复 py-api Bug" });
    } else {
      chips.push({ do: "agentPrompt:@src/utils.js 修复 calculateDiscount 折扣计算 Bug", label: "修复折扣 Bug" });
    }
    return chips.map(c =>
      `<button type="button" class="agent-chip" data-do="${safeEsc(c.do)}">${safeEsc(c.label)}</button>`
    ).join("");
  }

  function renderAcPopup(tui) {
    if (!Array.isArray(tui.acItems) || !tui.acItems.length) return "";
    return `<div class="agent-ac-pop" role="listbox">${tui.acItems.map((it, idx) =>
      `<button type="button" class="agent-ac-item${idx === tui.acIndex ? " on" : ""}" data-do="agentAcPick:${idx}">
        <code>${safeEsc(it.insert)}</code>
        <span>${safeEsc(it.desc || "")}</span>
      </button>`
    ).join("")}</div>`;
  }

  function renderStatusInner(tui) {
    const meta = CLI_META[tui.cli] || CLI_META.claude;
    const mInfo = modeInfo(tui.cli, tui.permissionMode);
    const pct = Math.min(100, Math.max(1, Math.round((tui.contextTokens / meta.contextMax) * 100)));
    const totalTok = tui.inputTokens + tui.outputTokens;
    const tokLabel = totalTok >= 1000 ? (totalTok / 1000).toFixed(1) + "k" : String(totalTok);
    const warnCls = pct >= 70 ? " warn" : "";
    return `<button type="button" class="agent-mode-btn mode-${safeEsc(tui.permissionMode)}" data-do="agentCycleMode" title="按 Shift+Tab 或点击切换权限模式">
      <span>${safeEsc(mInfo.short)}</span>
      <em class="agent-mode-kbd">Shift+Tab</em>
    </button>
    <div class="agent-ctx-meter${warnCls}" title="上下文窗口使用率（运行 /compact 可压缩释放）">
      <span>上下文 ${pct}%</span>
      <span class="agent-ctx-bar"><i class="agent-ctx-fill" style="width:${pct}%"></i></span>
    </div>
    <div class="agent-status-meta">
      <span>${tokLabel} tok · $${tui.costUsd.toFixed(3)}</span>
      <span class="agent-status-keys">⌃C 中断 · /exit 退出</span>
    </div>`;
  }

  function agentRenderTui(w, t) {
    if (!t || !t.tui || t.tui.kind !== "agent") return "";
    const tui = t.tui;
    const cli = tui.cli || "claude";
    const meta = CLI_META[cli] || CLI_META.claude;
    const cwdPosix = cwdToPosix(t.cwd);
    tui.cwdPosix = cwdPosix;

    return `<div class="agent-tui agent-cli-${safeEsc(cli)}${tui.pendingApproval ? " has-approval" : ""}" data-agent-tui="${safeEsc(tui.id)}">
      <header class="agent-header" data-agent-header>${renderHeaderInner(tui, cwdPosix)}</header>
      <div class="agent-transcript" data-agent-transcript>${tui.turns.map(tr => renderTurnHtml(tr, cli)).join("")}</div>
      <div class="agent-approve-slot" data-agent-approve>${renderApproveInner(tui)}</div>
      <div class="agent-chips" data-agent-chips${tui.pendingApproval ? " hidden" : ""}>${renderQuickChips(tui, cwdPosix)}</div>
      <div class="agent-input-area">
        <div class="agent-ac-slot" data-agent-ac>${renderAcPopup(tui)}</div>
        <div class="agent-input-row">
          <span class="agent-input-caret">${meta.promptGlyph}</span>
          <input class="agent-input" aria-label="${safeEsc(meta.name)} 指令输入" value="${safeEsc(tui.draft || "")}" placeholder="${tui.pendingApproval ? "按 y/1 允许 · a/2 自动允许 · n/3 拒绝，或继续输入…" : "输入需求、@文件路径 或 /slash 命令…"}" spellcheck="false" autocomplete="off">
          <button type="button" class="agent-send-btn" data-do="agentSubmit" title="发送 (Enter)">${safeIcon("send", 13)}</button>
        </div>
      </div>
      <footer class="agent-status-bar" data-agent-status>${renderStatusInner(tui)}</footer>
    </div>`;
  }

  // ==================== Incremental DOM Patching (60fps Discipline) ====================

  function findTuiRoot(w, tui) {
    if (!w?.el || !tui) return null;
    return w.el.querySelector(`[data-agent-tui="${tui.id}"]`) || w.el.querySelector(".agent-tui");
  }

  function scrollTranscriptBottom(scroller) {
    if (!scroller) return;
    scroller.scrollTop = scroller.scrollHeight;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        if (scroller.isConnected) scroller.scrollTop = scroller.scrollHeight;
      });
    }
  }

  function patchStreamOnly(w, tui, turn) {
    const root = findTuiRoot(w, tui);
    if (!root) return;
    const scroller = root.querySelector("[data-agent-transcript]");
    const turnEl = root.querySelector(`[data-turn-id="${turn.id}"]`);
    if (turnEl) {
      const thinkSpan = turnEl.querySelector(".agent-think > span");
      if (thinkSpan && turn.thinking && thinkSpan.textContent !== turn.thinking) {
        thinkSpan.textContent = turn.thinking;
      }
      const toolsWrap = turnEl.querySelector(".agent-tools-wrap");
      if (toolsWrap && Array.isArray(turn.tools)) {
        const existingCount = toolsWrap.children.length;
        if (turn.tools.length > existingCount) {
          toolsWrap.hidden = false;
          for (let i = existingCount; i < turn.tools.length; i++) {
            toolsWrap.insertAdjacentHTML("beforeend", renderToolCard(turn.id, turn.tools[i], i, tui.cli));
          }
        }
      }
      const bodyEl = turnEl.querySelector(".agent-msg-body");
      if (bodyEl) {
        bodyEl.innerHTML = renderRichBody(turn.body) + (turn.streaming ? '<span class="agent-stream-cursor">▍</span>' : "");
      }
    } else if (scroller) {
      scroller.insertAdjacentHTML("beforeend", renderTurnHtml(turn, tui.cli));
    }
    if (scroller) scroller.scrollTop = scroller.scrollHeight;
  }

  function patchOrRedrawTui(w, t, tui) {
    const root = findTuiRoot(w, tui);
    if (!root) {
      safeDraw(w);
      return;
    }
    const cwdPosix = cwdToPosix(t.cwd);
    const header = root.querySelector("[data-agent-header]");
    const transcript = root.querySelector("[data-agent-transcript]");
    const approve = root.querySelector("[data-agent-approve]");
    const chips = root.querySelector("[data-agent-chips]");
    const ac = root.querySelector("[data-agent-ac]");
    const status = root.querySelector("[data-agent-status]");
    const input = root.querySelector(".agent-input");

    root.classList.toggle("has-approval", !!tui.pendingApproval);
    if (header) header.innerHTML = renderHeaderInner(tui, cwdPosix);
    if (approve) approve.innerHTML = renderApproveInner(tui);
    if (chips) chips.hidden = !!tui.pendingApproval;
    if (ac) ac.innerHTML = renderAcPopup(tui);
    if (status) status.innerHTML = renderStatusInner(tui);
    if (transcript) {
      transcript.innerHTML = tui.turns.map(tr => renderTurnHtml(tr, tui.cli)).join("");
      scrollTranscriptBottom(transcript);
    }
    if (input) {
      if (input.value !== (tui.draft || "")) input.value = tui.draft || "";
      input.placeholder = tui.pendingApproval
        ? "按 y/1 允许 · a/2 自动允许 · n/3 拒绝，或继续输入…"
        : "输入需求、@文件路径 或 /slash 命令…";
      if (typeof front !== "undefined" && front === w && document.activeElement !== input) {
        input.focus();
      }
    }
  }

  // ==================== Autocomplete & Keyboard / Event Handlers ====================

  function computeAgentCompletions(tui, cwdPosix, rawVal) {
    const val = String(rawVal || "");
    if (val.startsWith("/")) {
      const q = val.toLowerCase();
      return SLASH_COMMANDS
        .filter(c => c.cmd.startsWith(q))
        .slice(0, 8)
        .map(c => ({ insert: c.cmd, desc: c.desc, replaceAll: true }));
    }
    const atMatch = val.match(/(^|\s)@([A-Za-z0-9_./-]*)$/);
    if (atMatch) {
      const prefix = atMatch[2].toLowerCase();
      const proj = detectProject(cwdPosix);
      const files = listProjectFilesRecursive(proj.root, 3);
      return files
        .filter(f => f.toLowerCase().includes(prefix))
        .slice(0, 8)
        .map(f => ({
          insert: "@" + f,
          desc: "注入文件上下文",
          replaceTail: "@" + atMatch[2]
        }));
    }
    return [];
  }

  function applyAgentCompletion(w, t, tui, item, input) {
    if (!item) return;
    const cur = input ? input.value : (tui.draft || "");
    let next = cur;
    if (item.replaceAll) {
      next = item.insert + " ";
    } else if (item.replaceTail && cur.endsWith(item.replaceTail)) {
      next = cur.slice(0, cur.length - item.replaceTail.length) + item.insert + " ";
    } else {
      next = cur + item.insert + " ";
    }
    tui.draft = next;
    tui.acItems = [];
    tui.acIndex = 0;
    if (input) {
      input.value = next;
      input.focus();
      input.setSelectionRange(next.length, next.length);
    }
    const root = findTuiRoot(w, tui);
    const ac = root?.querySelector("[data-agent-ac]");
    if (ac) ac.innerHTML = "";
  }

  function agentPrepareTui(w, t) {
    if (!w?.el || !t?.tui || t.tui.kind !== "agent") return;
    const tui = t.tui;
    const root = findTuiRoot(w, tui);
    if (!root) return;
    const input = root.querySelector(".agent-input");
    const transcript = root.querySelector("[data-agent-transcript]");
    if (transcript) scrollTranscriptBottom(transcript);

    if (input) {
      input.oninput = () => {
        const val = input.value;
        tui.draft = val;
        const shouldAutoComplete = (val.startsWith("/") && !val.includes(" "))
          || /(^|\s)@[A-Za-z0-9_./-]*$/.test(val);
        if (shouldAutoComplete) {
          tui.acItems = computeAgentCompletions(tui, cwdToPosix(t.cwd), val);
          tui.acIndex = 0;
          const ac = root.querySelector("[data-agent-ac]");
          if (ac) ac.innerHTML = renderAcPopup(tui);
        } else if (tui.acItems.length) {
          tui.acItems = [];
          tui.acIndex = 0;
          const ac = root.querySelector("[data-agent-ac]");
          if (ac) ac.innerHTML = "";
        }
      };
      root.onclick = e => {
        if (e.target.closest("button,a,input,code")) return;
        const sel = typeof getSelection === "function" ? getSelection() : null;
        if (sel && !sel.isCollapsed) return;
        input.focus();
      };
      if (typeof front !== "undefined" && front === w) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  }

  function agentKey(e, k, cmd, w, t) {
    if (!t || !t.tui || t.tui.kind !== "agent") return false;
    const tui = t.tui;
    const low = String(k || e.key || "").toLowerCase();
    const root = findTuiRoot(w, tui);
    const input = root?.querySelector(".agent-input");

    // Shift+Tab: Cycle Permission Mode (Plan -> Default -> AcceptEdits)
    if (e.key === "Tab" && e.shiftKey && !cmd) {
      e.preventDefault();
      tui.permissionMode = nextMode(tui.cli, tui.permissionMode);
      ensureEnv().agents.permissionMode = tui.permissionMode;
      if (tui.permissionMode === "plan") emitSignal("agentPlan", "plan-mode");
      emitSignal("agentSlash", "/permissions");
      patchOrRedrawTui(w, t, tui);
      return true;
    }

    // Escape: close autocomplete popup or cancel stream
    if (low === "escape") {
      if (tui.acItems.length) {
        e.preventDefault();
        tui.acItems = [];
        tui.acIndex = 0;
        const ac = root?.querySelector("[data-agent-ac]");
        if (ac) ac.innerHTML = "";
        return true;
      }
      if (tui.streaming) {
        e.preventDefault();
        cancelStream(tui.id);
        tui.streaming = false;
        const lastTurn = tui.turns[tui.turns.length - 1];
        if (lastTurn && lastTurn.streaming) {
          lastTurn.streaming = false;
          lastTurn.thinking = "已取消 (Esc)";
        }
        patchOrRedrawTui(w, t, tui);
        return true;
      }
      return false;
    }

    // Ctrl+C: abort stream or clear current prompt
    if (cmd && low === "c" && !e.shiftKey && !e.altKey) {
      const sel = typeof getSelection === "function" ? getSelection() : null;
      const hasSel = sel && !sel.isCollapsed && root?.contains(sel.anchorNode);
      if (hasSel) return false;
      e.preventDefault();
      if (tui.streaming) {
        cancelStream(tui.id);
        tui.streaming = false;
        const lastTurn = tui.turns[tui.turns.length - 1];
        if (lastTurn && lastTurn.streaming) {
          lastTurn.streaming = false;
          lastTurn.thinking = "已中断 (^C)";
          lastTurn.body += "\n\n`^C 已中断当前生成`";
        }
        patchOrRedrawTui(w, t, tui);
      } else if (input && input.value) {
        tui.draft = "";
        input.value = "";
      } else if (tui.pendingApproval) {
        applyPendingPatch(w, t, tui, "deny");
      }
      return true;
    }

    // Ctrl+D: exit TUI cleanly
    if (cmd && low === "d" && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      emitSignal("agentSlash", "/exit");
      exitTui(w, t, tui);
      return true;
    }

    // Quick approval keys (y/a/n/1/2/3) when approval bar is active and input is empty
    if (!cmd && !e.altKey && tui.pendingApproval && (!input || input.value === "")) {
      if (low === "y" || low === "1") {
        e.preventDefault();
        applyPendingPatch(w, t, tui, "once");
        return true;
      }
      if (low === "a" || low === "2") {
        e.preventDefault();
        applyPendingPatch(w, t, tui, "session");
        return true;
      }
      if (low === "n" || low === "3") {
        e.preventDefault();
        applyPendingPatch(w, t, tui, "deny");
        return true;
      }
    }

    // Tab: Slash or @file completion
    if (e.key === "Tab" && !e.shiftKey && !cmd && input) {
      e.preventDefault();
      if (tui.acItems.length) {
        applyAgentCompletion(w, t, tui, tui.acItems[tui.acIndex] || tui.acItems[0], input);
        return true;
      }
      const items = computeAgentCompletions(tui, cwdToPosix(t.cwd), input.value);
      if (items.length === 1) {
        applyAgentCompletion(w, t, tui, items[0], input);
      } else if (items.length > 1) {
        tui.acItems = items;
        tui.acIndex = 0;
        const ac = root?.querySelector("[data-agent-ac]");
        if (ac) ac.innerHTML = renderAcPopup(tui);
      }
      return true;
    }

    // ArrowUp / ArrowDown: navigate autocomplete OR prompt history
    if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !cmd && input) {
      e.preventDefault();
      if (tui.acItems.length) {
        const delta = e.key === "ArrowDown" ? 1 : -1;
        tui.acIndex = (tui.acIndex + delta + tui.acItems.length) % tui.acItems.length;
        const ac = root?.querySelector("[data-agent-ac]");
        if (ac) ac.innerHTML = renderAcPopup(tui);
        return true;
      }
      if (!tui.promptHistory.length) return true;
      const nextIdx = Math.max(0, Math.min(tui.promptHistory.length, tui.histCursor + (e.key === "ArrowUp" ? -1 : 1)));
      tui.histCursor = nextIdx;
      const val = nextIdx === tui.promptHistory.length ? "" : tui.promptHistory[nextIdx];
      tui.draft = val;
      input.value = val;
      input.setSelectionRange(val.length, val.length);
      return true;
    }

    // Enter: accept partial autocomplete OR submit immediately if input is already complete
    if (e.key === "Enter" && !cmd) {
      e.preventDefault();
      const val = (input ? input.value : tui.draft) || "";
      const trimmed = val.trim();
      const picked = tui.acItems[tui.acIndex] || tui.acItems[0];
      const exactSlash = SLASH_COMMANDS.some(c => c.cmd === trimmed.toLowerCase())
        || /^\/(?:add|drop|quit|mode)\b/i.test(trimmed);
      const exactInsert = picked && (trimmed === picked.insert || trimmed.endsWith(picked.insert));
      if (tui.acItems.length && picked && !exactSlash && !exactInsert) {
        applyAgentCompletion(w, t, tui, picked, input);
        return true;
      }
      tui.acItems = [];
      tui.acIndex = 0;
      const ac = root?.querySelector("[data-agent-ac]");
      if (ac) ac.innerHTML = "";
      submitAgentPrompt(w, t, tui, val);
      return true;
    }

    return false;
  }

  // ==================== Command Router (data-do="agent...") ====================

  function resolveSessionAndWindow(w, el) {
    let win = w && w.app === "terminal" ? w : null;
    if (!win && typeof front !== "undefined" && front?.app === "terminal") win = front;
    if (!win && typeof wins !== "undefined" && wins) {
      for (const cand of wins.values()) {
        if (cand.app === "terminal") { win = cand; break; }
      }
    }
    if (!win) return { win: null, session: null };
    const tab = win.state?.sessions?.[win.state.current || 0];
    if (!tab) return { win, session: null };

    if (Array.isArray(tab.panes) && tab.panes.length) {
      const paneEl = el?.closest?.("[data-pane]");
      if (paneEl && paneEl.dataset.pane != null) {
        const idx = Number(paneEl.dataset.pane);
        if (tab.panes[idx]) return { win, session: tab.panes[idx] };
      }
      const activeP = tab.panes[tab.activePane || 0];
      if (activeP?.tui?.kind === "agent") return { win, session: activeP };
      const found = tab.panes.find(p => p?.tui?.kind === "agent");
      if (found) return { win, session: found };
      return { win, session: activeP || tab.panes[0] };
    }
    return { win, session: tab };
  }

  function agentCommand(action, arg, w, el) {
    if (!String(action || "").startsWith("agent")) return false;
    const { win, session } = resolveSessionAndWindow(w, el);
    const tui = session?.tui?.kind === "agent" ? session.tui : null;
    if (!win || !session || !tui) return true;

    switch (action) {
      case "agentSubmit": {
        const root = findTuiRoot(win, tui);
        const inp = root?.querySelector(".agent-input");
        submitAgentPrompt(win, session, tui, inp ? inp.value : tui.draft);
        return true;
      }
      case "agentSlash": {
        if (arg) handleSlashCommand(win, session, tui, arg);
        return true;
      }
      case "agentPrompt": {
        if (arg) submitAgentPrompt(win, session, tui, arg);
        return true;
      }
      case "agentApprove": {
        applyPendingPatch(win, session, tui, arg || "once");
        return true;
      }
      case "agentCycleMode": {
        tui.permissionMode = nextMode(tui.cli, tui.permissionMode);
        ensureEnv().agents.permissionMode = tui.permissionMode;
        if (tui.permissionMode === "plan") emitSignal("agentPlan", "plan-mode");
        emitSignal("agentSlash", "/permissions");
        patchOrRedrawTui(win, session, tui);
        return true;
      }
      case "agentCycleModel": {
        handleSlashCommand(win, session, tui, "/model");
        return true;
      }
      case "agentToggleTool": {
        const [turnId, idxStr] = String(arg || "").split("@");
        const turn = tui.turns.find(x => x.id === turnId);
        const tl = turn?.tools?.[Number(idxStr)];
        if (tl) {
          tl.open = !tl.open;
          patchOrRedrawTui(win, session, tui);
        }
        return true;
      }
      case "agentMcpCall": {
        handleSlashCommand(win, session, tui, `/mcp ${arg || "filesystem"}`);
        return true;
      }
      case "agentToggleDiff": {
        const turn = tui.turns.find(x => x.id === arg);
        if (turn && turn.diff) {
          turn.diffCollapsed = !turn.diffCollapsed;
          patchOrRedrawTui(win, session, tui);
        }
        return true;
      }
      case "agentCopyDiff": {
        const turn = tui.turns.find(x => x.id === arg);
        const raw = turn?.diff?.raw || "";
        if (raw) {
          if (typeof recordClip === "function") {
            try { recordClip({ text: raw }); } catch { /* ignore */ }
          }
          try { navigator.clipboard?.writeText?.(raw).catch(() => {}); } catch { /* ignore */ }
          notifyToast("已复制 Unified Diff 到剪贴板");
        }
        return true;
      }
      case "agentOpenAiSettings": {
        if (typeof openSettingsPage === "function") {
          const existing = typeof recent === "function" ? recent("settings") : null;
          openSettingsPage(existing, "siri");
        } else if (typeof launch === "function") {
          launch("settings", { page: "siri" });
        }
        return true;
      }
      case "agentDropFile": {
        if (arg && Array.isArray(tui.watchedFiles)) {
          tui.watchedFiles = tui.watchedFiles.filter(f => f !== arg);
          patchOrRedrawTui(win, session, tui);
        }
        return true;
      }
      case "agentAddFilePrompt": {
        const root = findTuiRoot(win, tui);
        const inp = root?.querySelector(".agent-input");
        const nextVal = "/add ";
        tui.draft = nextVal;
        if (inp) {
          inp.value = nextVal;
          inp.focus();
          inp.setSelectionRange(nextVal.length, nextVal.length);
        }
        return true;
      }
      case "agentAcPick": {
        const root = findTuiRoot(win, tui);
        const inp = root?.querySelector(".agent-input");
        const item = tui.acItems?.[Number(arg)];
        if (item) applyAgentCompletion(win, session, tui, item, inp);
        return true;
      }
      case "agentExit": {
        emitSignal("agentSlash", "/exit");
        exitTui(win, session, tui);
        return true;
      }
      default:
        return false;
    }
  }

  // ==================== Public Command Entry & Cleanup ====================

  function agentMatchCommand(cmd) {
    const low = String(cmd || "").trim().toLowerCase();
    return low === "claude" || low === "codex" || low === "gemini" || low === "aider";
  }

  function agentRunCommand(t, w, cmd, args, stdin, isPiped, ctx) {
    const cli = String(cmd || "").trim().toLowerCase();
    if (!Object.hasOwn(CLI_META, cli)) return failResult(`zsh: command not found: ${cmd}`, 127);

    ensureEnv();
    const meta = CLI_META[cli];
    const argv = Array.isArray(args) ? args : [];
    const cwdPosix = cwdToPosix(t?.cwd);
    const parsed = parseFlags(argv);

    // 1. Version & Help
    if (parsed.flags.has("--version") || parsed.flags.has("-v") || parsed.flags.has("-V")) {
      return okResult(meta.versionOut);
    }
    if (parsed.flags.has("--help") || parsed.flags.has("-h")) {
      return okResult(buildCliHelp(cli));
    }

    // 2. Claude subcommands: doctor / mcp
    if (cli === "claude") {
      const firstPos = String(argv[0] || "").toLowerCase();
      if (firstPos === "doctor") return handleClaudeDoctor(cwdPosix);
      if (firstPos === "mcp") return handleClaudeMcpSubcmd(argv);
    }

    const modelOpt = parsed.kv["--model"] || "";
    const permOpt = parsed.kv["--permission-mode"] || parsed.kv["--approval-mode"] || parsed.kv["-a"] || "";
    const normPerm = permOpt === "read-only" ? "plan"
      : (permOpt === "auto-edit" || permOpt === "full-auto" || permOpt === "yolo") ? "acceptEdits"
        : permOpt === "suggest" ? "default"
          : (["plan", "default", "acceptEdits"].includes(permOpt) ? permOpt : "");

    // 3. Headless / Pipe / One-shot modes
    if (cli === "claude" && (parsed.flags.has("-p") || parsed.flags.has("--print"))) {
      const prompt = parsed.kv["-p"] || parsed.kv["--print"] || parsed.positional.join(" ");
      return runHeadlessAgent(t, w, "claude", prompt, stdin, { model: modelOpt, approvalMode: normPerm || "default" });
    }
    if (cli === "gemini" && (parsed.flags.has("-p") || parsed.flags.has("--prompt"))) {
      const prompt = parsed.kv["-p"] || parsed.kv["--prompt"] || parsed.positional.join(" ");
      return runHeadlessAgent(t, w, "gemini", prompt, stdin, { model: modelOpt, approvalMode: normPerm || "default" });
    }
    if (cli === "codex" && (parsed.positional[0] === "exec" || (parsed.positional.length > 0 && (parsed.flags.has("--approval-mode") || parsed.flags.has("-a"))))) {
      const isExec = parsed.positional[0] === "exec";
      const prompt = (isExec ? parsed.positional.slice(1) : parsed.positional).join(" ");
      return runHeadlessAgent(t, w, "codex", prompt, stdin, {
        model: modelOpt,
        approvalMode: permOpt || "suggest",
        isExec
      });
    }
    if (cli === "aider" && (parsed.flags.has("--message") || parsed.flags.has("-m"))) {
      const prompt = parsed.kv["--message"] || parsed.kv["-m"] || "";
      return runHeadlessAgent(t, w, "aider", prompt, stdin, {
        model: modelOpt,
        approvalMode: "acceptEdits",
        watchedFiles: parsed.positional
      });
    }
    // If piped directly into CLI without flags (e.g. `git diff | claude`)
    if (isPiped && stdin && String(stdin).trim()) {
      return runHeadlessAgent(t, w, cli, parsed.positional.join(" "), stdin, { model: modelOpt, approvalMode: normPerm || "default" });
    }

    // 4. Interactive TUI Mode!
    const tui = createTuiState(cli, t, {
      model: modelOpt || undefined,
      permissionMode: normPerm || undefined,
      watchedFiles: cli === "aider" ? parsed.positional : []
    });
    if (t) t.tui = tui;
    emitSignal("agentStart", cli);
    if (normPerm === "plan") emitSignal("agentPlan", "plan-mode");

    return okResult("", { tui });
  }

  function agentCleanup() {
    for (const [id, entry] of activeStreams.entries()) {
      entry.cancelled = true;
      if (entry.timer) clearTimeout(entry.timer);
      activeStreams.delete(id);
    }
    for (const pid of [...activeProcIds]) {
      unregisterAgentProc(pid);
    }
    activeProcIds.clear();
  }

  function agentHelpSections() {
    return [
      {
        title: "AI 编程 Agent",
        cls: "t-info",
        commands: "claude [-p|mcp|doctor]  codex [exec]  gemini [-p]  aider [--message]"
      }
    ];
  }

  function agentManPage(cmd) {
    const low = String(cmd || "").toLowerCase();
    if (!Object.hasOwn(CLI_META, low)) return null;
    const meta = CLI_META[low];
    return [
      `${low} [选项] [参数]`,
      `${meta.name} v${meta.version} — macOS 终端 AI 编程智能体`,
      buildCliHelp(low).replace(/\x1b\[[0-9;]*m/g, "")
    ];
  }

  function agentAllCommands() {
    return ["claude", "codex", "gemini", "aider"];
  }

  return {
    agentMatchCommand,
    agentRunCommand,
    agentRenderTui,
    agentPrepareTui,
    agentKey,
    agentCommand,
    agentDetachTui,
    agentCleanup,
    agentHelpSections,
    agentManPage,
    agentAllCommands
  };
})();

function agentMatchCommand(cmd) { return _devAgents.agentMatchCommand(cmd); }
function agentRunCommand(t, w, cmd, args, stdin, isPiped, ctx) { return _devAgents.agentRunCommand(t, w, cmd, args, stdin, isPiped, ctx); }
function agentRenderTui(w, t) { return _devAgents.agentRenderTui(w, t); }
function agentPrepareTui(w, t) { return _devAgents.agentPrepareTui(w, t); }
function agentKey(e, k, cmd, w, t) { return _devAgents.agentKey(e, k, cmd, w, t); }
function agentCommand(action, arg, w, el) { return _devAgents.agentCommand(action, arg, w, el); }
function devAgentCommand(action, arg, w, el) { return _devAgents.agentCommand(action, arg, w, el); }
function agentDetachTui(tui) { return _devAgents.agentDetachTui(tui); }
function agentCleanup() { return _devAgents.agentCleanup(); }
function agentHelpSections() { return _devAgents.agentHelpSections(); }
function agentManPage(cmd) { return _devAgents.agentManPage(cmd); }
function agentAllCommands() { return _devAgents.agentAllCommands(); }
