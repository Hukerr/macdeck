"use strict";

const _liveTools = (() => {
  const LIVE_COMMANDS = new Set([
    "curl", "ping", "nslookup", "dig", "whois", "myip", "speedtest"
  ]);

  const LIVE_MAN_PAGES = {
    curl: [
      "curl [-I] [-s] [-L] [-o 文件] <URL>",
      "发起真实 HTTP/HTTPS 网络请求或保存响应到练习文件 (Transfer URL)",
      "  -I, --head       仅获取并显示 HTTP 响应状态与响应头（HEAD 请求）\n  -s, --silent     静默模式，隐藏附加元信息与传输进度表\n  -L, --location   跟随公网 HTTP 重定向（默认最多 5 跳，自动防护内网跳转）\n  -o <文件>        将响应正文保存到当前工作目录的练习文本文件\n支持后置管道：| grep、| head、| tail、| wc、| sort、| uniq\n示例：curl -I https://example.com\n      curl -s https://example.com | grep -i title\n      curl -o index.html https://example.com"
    ],
    ping: [
      "ping [-c 1..4] <主机名或公网IP>",
      "向公网主机发送 ICMP 回显探测并统计往返延迟 (ICMP Echo)",
      "  -c <次数>        发送探测包次数，范围 1–4（默认 4）\n安全说明：仅允许探测公网地址，自动阻止本机回环与内网 IP。\n示例：ping -c 3 1.1.1.1\n      ping example.com"
    ],
    nslookup: [
      "nslookup <域名> [A|AAAA|CNAME|MX|TXT|NS]",
      "查询公网域名的 DNS 解析记录 (DNS Lookup)",
      "  记录类型         默认 A；可选 A、AAAA、CNAME、MX、TXT、NS\n  -type=<类型>     也可使用标准 -type=MX 或 -q=TXT 语法\n示例：nslookup example.com\n      nslookup example.com MX"
    ],
    dig: [
      "dig [+short] <域名> [A|AAAA|CNAME|MX|TXT|NS]",
      "以详细 DNS 报文格式查询域名的解析记录与 TTL (Domain Information Groper)",
      "  +short           仅输出精简解析结果值\n  记录类型         默认 A；支持 A、AAAA、CNAME、MX、TXT、NS\n示例：dig example.com A\n      dig +short example.com AAAA"
    ],
    whois: [
      "whois <域名>",
      "查询公网域名的 WHOIS 注册机构与归属信息 (Domain WHOIS)",
      "通过 IANA WHOIS 自动追踪权威注册局服务器并展示精简注册信息。\n示例：whois example.com\n      whois github.com"
    ],
    myip: [
      "myip",
      "查询当前公网出口 IP 地址、地理位置与运营商 ASN (Public IP)",
      "优先查询 ipinfo.io，失败时自动回退至 api.ipify.org。\n示例：myip"
    ],
    speedtest: [
      "speedtest",
      "测量当前真实公网连接延迟与下载带宽 (Network Speed Test)",
      "向公网测速节点拉取样本并输出可视化进度条、延迟（ms）与下载速率（Mbps）。\n示例：speedtest"
    ]
  };

  const VALID_DNS_TYPES = new Set(["A", "AAAA", "CNAME", "MX", "TXT", "NS"]);
  const CURL_BODY_LIMIT = 6000;
  const WHOIS_TEXT_LIMIT = 4500;
  const MAX_TRANSCRIPT_LINES = 240;
  const HOST_HIST_LEN = 40;

  const SSRF_ERR_RE = /ssrf|loopback|private|local\s*host|localhost|\.local\b|\.internal\b|link-?local|cgnat|multicast|reserved|not\s+public|disallowed|forbidden\s+host|blocked.*(?:ip|host|addr|redirect)|127\.0\.|169\.254\.|10\.\d+\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|::1|fe80:|fc00:|回环|内网|私网|非公网|禁止访问本机|安全限制/i;

  const OFFLINE_NOTICE = "当前处于离线或课堂沙盒模式，联网命令已暂停。可在「系统设置 → 实时联网与硬件」开启「实时联网仿真」。";

  // Rolling 40-point real-host telemetry history for smooth scrolling SVG charts
  const hostHist = {
    cpuKernel: [],
    cpuUser: [],
    cpuTotal: [],
    memLoad: [],
    netRx: [],
    netTx: [],
    lastTs: 0,
    lastSample: null
  };

  // --- Environment & Safety Guards ---
  function inSandboxLesson() {
    const inTraining = typeof training !== "undefined" && !!training;
    const inChallenge = typeof challengeActive === "function" && !!challengeActive();
    return inTraining || inChallenge;
  }

  function isLiveAllowed() {
    if (typeof liveAllowed === "function") return !!liveAllowed();
    return false;
  }

  function isTelemetryAllowed() {
    if (typeof telemetryAllowed === "function") return !!telemetryAllowed();
    return false;
  }

  function hasNativeBridge() {
    return typeof native !== "undefined" && !!native?.postMessage;
  }

  function safeEsc(s) {
    if (typeof esc === "function") return esc(s);
    return String(s ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function safeClamp(v, min, max) {
    if (typeof clamp === "function") return clamp(v, min, max);
    return Math.max(min, Math.min(max, v));
  }

  function safeIcon(name, size = 18) {
    if (typeof icon === "function") return icon(name, size);
    return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${name}"/></svg>`;
  }

  function emitSignal(name, ...rest) {
    if (typeof signal === "function") {
      try { signal(name, ...rest); } catch { /* ignore */ }
    }
  }

  function utf8ByteLength(str) {
    const s = String(str ?? "");
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(s).length;
    if (typeof Blob !== "undefined") return new Blob([s]).size;
    return s.length;
  }

  // --- Formatting Helpers ---
  function fmtBytes(bytes) {
    const n = Number(bytes);
    if (!Number.isFinite(n) || n <= 0) return "0 B";
    if (n < 1024) return Math.round(n) + " B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
    if (n < 1024 * 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + " MB";
    return (n / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  }

  function fmtGB(bytes) {
    const n = Number(bytes);
    if (!Number.isFinite(n) || n <= 0) return "0.0 GB";
    const gb = n / (1024 * 1024 * 1024);
    return (gb >= 100 ? gb.toFixed(1) : gb.toFixed(2)) + " GB";
  }

  function fmtNetSpeed(bps) {
    const n = Number(bps);
    if (!Number.isFinite(n) || n <= 0) return "0.0 KB/s";
    if (n < 1024) return Math.round(n) + " B/s";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB/s";
    if (n < 1024 * 1024 * 1024) return (n / (1024 * 1024)).toFixed(2) + " MB/s";
    return (n / (1024 * 1024 * 1024)).toFixed(2) + " GB/s";
  }

  function fmtDurationSec(sec) {
    const n = Number(sec);
    if (!Number.isFinite(n) || n <= 0 || n > 86400 * 7) return "";
    const mins = Math.round(n / 60);
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h > 0 && m > 0) return `预计剩余 ${h} 小时 ${m} 分钟`;
    if (h > 0) return `预计剩余 ${h} 小时`;
    return `预计剩余 ${Math.max(1, m)} 分钟`;
  }

  function fmtClockShort(ts) {
    const d = new Date(ts || Date.now());
    const p = n => String(n).padStart(2, "0");
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }

  // --- Live Bridge Request Adapter ---
  async function callLive(op, payload = "", timeoutMs = 15000) {
    if (typeof liveRequest !== "function") {
      return { ok: false, offline: true, error: "实时联网桥接尚未加载。" };
    }
    try {
      const res = await liveRequest(op, payload, timeoutMs);
      if (res == null) return { ok: false, error: "未收到远端响应。" };
      if (res.ok === false) {
        return {
          ok: false,
          offline: !!res.offline,
          error: String(res.error || res.message || "网络请求失败")
        };
      }
      let payloadData = res.ok === true && res.data !== undefined ? res.data : res;
      if (typeof payloadData === "string") {
        try { payloadData = JSON.parse(payloadData); } catch { /* keep string */ }
      }
      return { ok: true, data: payloadData };
    } catch (err) {
      const msg = err && typeof err === "object" ? (err.error || err.message || String(err)) : String(err || "请求异常");
      const offline = !!(err && typeof err === "object" && err.offline);
      return { ok: false, offline, error: String(msg) };
    }
  }

  function isSsrfError(msg) {
    return SSRF_ERR_RE.test(String(msg || ""));
  }

  function formatLiveErrorLines(cmd, res, target = "") {
    const rawMsg = String(res?.error || "未知网络错误").trim();
    if (isSsrfError(rawMsg)) {
      const lines = [
        { k: "spans", s: [["t-err t-bold", "安全限制：已阻止访问本机回环或内网地址"]] }
      ];
      const detail = target ? `${cmd}: 目标「${target}」未通过公网地址安全校验（${rawMsg}）` : `${cmd}: ${rawMsg}`;
      lines.push({ k: "line", t: detail, c: "t-dim" });
      return {
        status: 1,
        plain: `安全限制：已阻止访问本机回环或内网地址\n${detail}`,
        rich: lines
      };
    }
    if (res?.offline) {
      const line = rawMsg || "当前在浏览器预览模式下运行，真联网命令需使用 Windows 版 MacDeck.exe。";
      return {
        status: 1,
        plain: line,
        rich: [{ k: "spans", s: [["t-warn", "⚠ "], ["t-warn", line]] }]
      };
    }
    const text = `${cmd}: ${rawMsg}`;
    return {
      status: 1,
      plain: text,
      rich: [{ k: "line", t: text, c: "t-err" }]
    };
  }

  // --- Terminal Transcript Helpers (Matches terminal.js schema 1:1) ---
  function renderLinesHtml(lines) {
    if (!Array.isArray(lines) || !lines.length) return "";
    return lines.map(entry => {
      if (typeof entry === "string") return safeEsc(entry);
      if (entry && entry.k === "spans" && Array.isArray(entry.s)) {
        return entry.s.map(([cls, txt]) => cls ? `<span class="${cls}">${safeEsc(txt)}</span>` : safeEsc(txt)).join("");
      }
      if (entry && entry.k === "line") {
        return entry.c ? `<span class="${entry.c}">${safeEsc(entry.t || "")}</span>` : safeEsc(entry.t || "");
      }
      return safeEsc(String(entry ?? ""));
    }).join("\n");
  }

  function plainLinesFromRich(rich, fallbackPlain) {
    if (typeof fallbackPlain === "string") return fallbackPlain;
    if (!Array.isArray(rich)) return "";
    return rich.map(entry => {
      if (typeof entry === "string") return entry;
      if (entry?.k === "spans" && Array.isArray(entry.s)) return entry.s.map(([, txt]) => txt).join("");
      if (entry?.k === "line") return entry.t || "";
      return String(entry ?? "");
    }).join("\n");
  }

  function refreshTerminalUI(w, t, ctx) {
    const activeTab = !w?.state?.sessions || w.state.sessions[w.state.current] === t;
    if (!activeTab) return;
    if (w?.el && typeof w.el.querySelector === "function") {
      const pre = w.el.querySelector(".term-output");
      const screen = w.el.querySelector(".terminal-screen");
      const field = w.el.querySelector(".prompt-input");
      if (pre) {
        if (field && t) t.draft = field.value;
        pre.innerHTML = renderLinesHtml(t?.lines || []);
        if (screen) screen.scrollTop = screen.scrollHeight;
        if (typeof ctx?.onUpdate === "function") ctx.onUpdate();
        return;
      }
    }
    if (typeof ctx?.redraw === "function") {
      ctx.redraw();
    } else if (w && typeof draw === "function") {
      draw(w);
    }
  }

  function commitSessionLines(t, placeholder, newLines, status) {
    if (!t || !Array.isArray(t.lines)) return;
    if (placeholder) {
      const idx = t.lines.indexOf(placeholder);
      if (idx >= 0) t.lines.splice(idx, 1, ...newLines);
      else t.lines.push(...newLines);
    } else {
      t.lines.push(...newLines);
    }
    if (t.lines.length > MAX_TRANSCRIPT_LINES) {
      t.lines = t.lines.slice(-MAX_TRANSCRIPT_LINES);
    }
    if (typeof status === "number") t.lastStatus = status;
  }

  // --- Post-Pipeline Processor (| grep / | head / | tail / | wc / | sort / | uniq) ---
  function splitPipeString(raw) {
    const stages = [];
    let cur = "";
    let quote = "";
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      if (quote) {
        if (ch === "\\" && quote === '"' && i + 1 < raw.length) {
          cur += ch + raw[++i];
        } else {
          if (ch === quote) quote = "";
          cur += ch;
        }
      } else if (ch === "'" || ch === '"') {
        quote = ch;
        cur += ch;
      } else if (ch === "|") {
        if (cur.trim()) stages.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    if (cur.trim()) stages.push(cur.trim());
    return stages.map(seg => {
      const words = [];
      let w = "";
      let q = "";
      for (let i = 0; i < seg.length; i++) {
        const ch = seg[i];
        if (q) {
          if (ch === "\\" && q === '"' && i + 1 < seg.length) {
            w += seg[++i];
          } else if (ch === q) {
            q = "";
          } else {
            w += ch;
          }
        } else if (ch === "'" || ch === '"') {
          q = ch;
        } else if (ch === "\\" && i + 1 < seg.length) {
          w += seg[++i];
        } else if (/\s/.test(ch)) {
          if (w !== "") { words.push(w); w = ""; }
        } else {
          w += ch;
        }
      }
      if (w !== "") words.push(w);
      return { cmd: words[0] || "", args: words.slice(1) };
    }).filter(s => s.cmd);
  }

  function normalizePipeStages(pipeRest) {
    if (!pipeRest) return [];
    if (typeof pipeRest === "string") return splitPipeString(pipeRest);
    if (Array.isArray(pipeRest)) {
      return pipeRest.map(st => {
        if (typeof st === "string") return splitPipeString(st)[0];
        if (st && typeof st === "object") {
          return {
            cmd: String(st.cmd || st.command || ""),
            args: Array.isArray(st.args) ? st.args.map(String) : []
          };
        }
        return null;
      }).filter(s => s && s.cmd);
    }
    return [];
  }

  function runPostPipeline(plainText, pipeRest, ctx) {
    if (typeof ctx?.runPipe === "function") {
      try {
        const r = ctx.runPipe(plainText);
        if (r && typeof r === "object") {
          const rich = Array.isArray(r.rich) && r.rich.length
            ? r.rich
            : (r.stdout ? String(r.stdout).split("\n") : []);
          if (r.stderr) rich.unshift(...String(r.stderr).split("\n").map(t => ({ k: "line", t, c: "t-err" })));
          return { status: Number(r.status || 0), plain: String(r.stdout || ""), rich };
        }
      } catch { /* fallback to built-in pipeline */ }
    }

    const stages = normalizePipeStages(pipeRest);
    if (!stages.length) return null;

    let current = String(plainText ?? "");
    let finalRich = null;
    let status = 0;

    for (let si = 0; si < stages.length; si++) {
      const { cmd, args } = stages[si];
      const isLast = si === stages.length - 1;
      finalRich = null;

      if (cmd === "grep") {
        let ignoreCase = false, lineNum = false, invert = false, countOnly = false;
        const pos = [];
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1 && !pos.length) {
            if (a.includes("i")) ignoreCase = true;
            if (a.includes("n")) lineNum = true;
            if (a.includes("v")) invert = true;
            if (a.includes("c")) countOnly = true;
          } else pos.push(a);
        }
        if (!pos.length) {
          const err = "grep: 用法：grep [-invc] 模式";
          return { status: 2, plain: "", rich: [{ k: "line", t: err, c: "t-err" }] };
        }
        let re;
        try { re = new RegExp(pos[0], ignoreCase ? "gi" : "g"); }
        catch { re = new RegExp(pos[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), ignoreCase ? "gi" : "g"); }

        const lines = current === "" ? [] : current.split("\n");
        const matchedPlain = [];
        const matchedRich = [];
        let matches = 0;

        for (let li = 0; li < lines.length; li++) {
          const line = lines[li];
          re.lastIndex = 0;
          const hit = re.test(line);
          const keep = invert ? !hit : hit;
          if (!keep) continue;
          matches++;
          if (countOnly) continue;
          matchedPlain.push((lineNum ? (li + 1) + ":" : "") + line);
          if (isLast) {
            const spans = [];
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
            matchedRich.push({ k: "spans", s: spans });
          }
        }
        if (countOnly) {
          current = String(matches);
          finalRich = [{ k: "line", t: current, c: "" }];
        } else {
          current = matchedPlain.join("\n");
          finalRich = isLast ? matchedRich : null;
        }
        status = matches > 0 ? 0 : 1;
      } else if (cmd === "head" || cmd === "tail") {
        let count = 10;
        for (let i = 0; i < args.length; i++) {
          if (args[i] === "-n" && args[i + 1] != null) count = Math.max(0, Number(args[++i]) || 0);
          else if (/^-\d+$/.test(args[i])) count = Number(args[i].slice(1));
        }
        const lines = current === "" ? [] : current.split("\n");
        const slice = cmd === "head" ? lines.slice(0, count) : (count === 0 ? [] : lines.slice(-count));
        current = slice.join("\n");
        status = 0;
      } else if (cmd === "wc") {
        let fL = false, fW = false, fC = false;
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (a.includes("l")) fL = true;
            if (a.includes("w")) fW = true;
            if (a.includes("c") || a.includes("m")) fC = true;
          }
        }
        if (!fL && !fW && !fC) fL = fW = fC = true;
        const lines = current === "" ? 0 : current.split("\n").length;
        const words = current.trim() ? current.trim().split(/\s+/).length : 0;
        const bytes = utf8ByteLength(current);
        const cols = [];
        if (fL) cols.push(String(lines).padStart(7));
        if (fW) cols.push(String(words).padStart(7));
        if (fC) cols.push(String(bytes).padStart(7));
        current = cols.join(" ");
        status = 0;
      } else if (cmd === "sort") {
        let rev = false, num = false, uniq = false, fold = false;
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (a.includes("r")) rev = true;
            if (a.includes("n")) num = true;
            if (a.includes("u")) uniq = true;
            if (a.includes("f")) fold = true;
          }
        }
        let lines = current === "" ? [] : current.split("\n");
        lines.sort((a, b) => num
          ? (parseFloat(a) || 0) - (parseFloat(b) || 0)
          : (fold ? a.toLowerCase().localeCompare(b.toLowerCase(), "zh-CN") : a.localeCompare(b, "zh-CN")));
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
        current = lines.join("\n");
        status = 0;
      } else if (cmd === "uniq") {
        let showCount = false, onlyDup = false, ignoreCase = false;
        for (const a of args) {
          if (a.startsWith("-") && a.length > 1) {
            if (a.includes("c")) showCount = true;
            if (a.includes("d")) onlyDup = true;
            if (a.includes("i")) ignoreCase = true;
          }
        }
        const lines = current === "" ? [] : current.split("\n");
        const groups = [];
        for (const l of lines) {
          const k = ignoreCase ? l.toLowerCase() : l;
          const prev = groups[groups.length - 1];
          if (prev && prev.k === k) prev.n++;
          else groups.push({ k, line: l, n: 1 });
        }
        current = groups
          .filter(g => !onlyDup || g.n > 1)
          .map(g => showCount ? `${String(g.n).padStart(4)} ${g.line}` : g.line)
          .join("\n");
        status = 0;
      } else if (cmd === "cat") {
        if (args.includes("-n")) {
          const lines = current === "" ? [] : current.split("\n");
          current = lines.map((l, idx) => `${String(idx + 1).padStart(5, " ")}\t${l}`).join("\n");
        }
        status = 0;
      } else if (cmd === "pbcopy") {
        if (typeof recordClip === "function") recordClip({ text: current });
        if (typeof pushHostClipboard === "function") pushHostClipboard(current);
        current = "";
        status = 0;
      } else {
        const err = `zsh: 联网命令后置管道暂不支持命令：${cmd}（支持 grep / head / tail / wc / sort / uniq / pbcopy）`;
        return { status: 127, plain: "", rich: [{ k: "line", t: err, c: "t-err" }] };
      }
    }

    const rich = finalRich || (current ? current.slice(0, CURL_BODY_LIMIT).split("\n") : []);
    if (!finalRich && current.length > CURL_BODY_LIMIT) {
      rich.push({
        k: "line",
        t: `…（管道输出共 ${current.length.toLocaleString("zh-CN")} 字符，已截断前 ${CURL_BODY_LIMIT.toLocaleString("zh-CN")} 字符）`,
        c: "t-warn"
      });
    }
    return { status, plain: current, rich };
  }

  function writeVfsOutput(targetPath, text, append, ctx) {
    if (typeof ctx?.writeFile === "function") {
      try {
        const res = ctx.writeFile(targetPath, text, !!append);
        if (res && res.error) return { error: String(res.error) };
        return res || { ok: true };
      } catch (err) {
        return { error: String(err?.message || err || "写入文件失败") };
      }
    }
    // Fallback if caller did not supply opts.writeFile
    if (typeof addFile === "function" && typeof data !== "undefined" && data?.files) {
      const cleanName = String(targetPath || "").split("/").filter(Boolean).pop();
      if (!cleanName || cleanName === "." || cleanName === "..") {
        return { error: `无法写入无效文件名：${targetPath}` };
      }
      const cwd = ctx?.session?.cwd || ctx?.t?.cwd || "downloads";
      const dir = typeof targetFolder === "function" && targetFolder(cwd) ? cwd : "downloads";
      const id = addFile(dir, cleanName, "text", { text: String(text ?? "") });
      return { id, created: true };
    }
    return { error: `无法写入练习文件「${targetPath}」：未提供文件系统写入接口。` };
  }

  // --- Command Formatters & Runners ---
  function normalizeUrl(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return { error: "curl: 请指定目标 URL，例如 curl https://example.com" };
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
      if (!/^https?:\/\//i.test(trimmed)) {
        return { error: `curl: 仅支持 http:// 或 https:// 协议（收到：${trimmed}）` };
      }
      return { url: trimmed };
    }
    if (/^(?:file|ftp|javascript|data|mailto):/i.test(trimmed)) {
      return { error: `curl: 不支持的协议：${trimmed}` };
    }
    return { url: "https://" + trimmed };
  }

  function sanitizeHost(raw) {
    let s = String(raw || "").trim();
    s = s.replace(/^https?:\/\//i, "");
    const slash = s.indexOf("/");
    if (slash >= 0) s = s.slice(0, slash);
    const q = s.indexOf("?");
    if (q >= 0) s = s.slice(0, q);
    // Strip port for IPv4/hostname (keep bare IPv6 intact)
    if (s.includes(":") && !s.includes("[") && s.indexOf(":") === s.lastIndexOf(":")) {
      s = s.slice(0, s.indexOf(":"));
    }
    return s.replace(/^\[|\]$/g, "").trim();
  }

  function parseCurlArgs(args) {
    let headOnly = false, silent = false, follow = false, outFile = null;
    const urls = [];
    for (let i = 0; i < args.length; i++) {
      const a = String(args[i] ?? "");
      if (a === "-I" || a === "--head") { headOnly = true; continue; }
      if (a === "-s" || a === "--silent") { silent = true; continue; }
      if (a === "-L" || a === "--location") { follow = true; continue; }
      if (a === "-o" || a === "--output") {
        if (i + 1 >= args.length) return { error: "curl: 选项 -o 缺少目标文件名。" };
        outFile = String(args[++i]);
        continue;
      }
      if (a.startsWith("-o") && a.length > 2) {
        outFile = a.slice(2);
        continue;
      }
      if (a.startsWith("--output=")) {
        outFile = a.slice("--output=".length);
        continue;
      }
      if (/^-[IsL]+$/.test(a)) {
        if (a.includes("I")) headOnly = true;
        if (a.includes("s")) silent = true;
        if (a.includes("L")) follow = true;
        continue;
      }
      if (/^-[IsL]*o$/.test(a)) {
        if (a.includes("I")) headOnly = true;
        if (a.includes("s")) silent = true;
        if (a.includes("L")) follow = true;
        if (i + 1 >= args.length) return { error: "curl: 选项 -o 缺少目标文件名。" };
        outFile = String(args[++i]);
        continue;
      }
      if (a.startsWith("-") && a.length > 1) {
        // Accept -k/-v/-f gracefully without crashing beginners
        if (["-f", "-k", "-v", "-S", "-fsSL", "-sS", "-sSL"].includes(a)) {
          if (a.includes("s")) silent = true;
          if (a.includes("L")) follow = true;
          continue;
        }
        return { error: `curl: 不支持的选项「${a}」（支持 -I、-s、-L、-o <文件>）` };
      }
      urls.push(a);
    }
    if (!urls.length) {
      return { error: "curl: 用法：curl [-I] [-s] [-L] [-o 文件] <URL>" };
    }
    const norm = normalizeUrl(urls[0]);
    if (norm.error) return { error: norm.error };
    return { headOnly, silent, follow, outFile, url: norm.url };
  }

  function formatCurlResult(parsed, resData, ctx) {
    const status = Number(resData.status ?? 200);
    const statusText = String(resData.statusText || (status >= 200 && status < 300 ? "OK" : ""));
    const headers = resData.headers && typeof resData.headers === "object" ? resData.headers : {};
    const body = String(resData.body ?? "");
    const bytes = Number.isFinite(Number(resData.bytes)) ? Number(resData.bytes) : utf8ByteLength(body);
    const ms = Number.isFinite(Number(resData.ms)) ? Math.round(Number(resData.ms)) : 0;
    const finalUrl = String(resData.finalUrl || parsed.url);
    const statusCls = status >= 200 && status < 300 ? "t-exec t-bold" : status >= 300 && status < 400 ? "t-warn t-bold" : "t-err t-bold";
    const hasPostPipe = !!(ctx?.pipeRest || typeof ctx?.runPipe === "function");

    if (parsed.headOnly) {
      const plainRows = [`HTTP/1.1 ${status} ${statusText}`.trim()];
      const richRows = [{ k: "line", t: plainRows[0], c: statusCls }];
      for (const [hk, hv] of Object.entries(headers)) {
        const line = `${hk}: ${hv}`;
        plainRows.push(line);
        richRows.push({ k: "spans", s: [["t-info", hk + ": "], ["", String(hv)]] });
      }
      if (!hasPostPipe && !ctx?.redirect) {
        if (finalUrl && finalUrl !== parsed.url) {
          richRows.push({ k: "line", t: `# 最终地址: ${finalUrl}`, c: "t-dim" });
        }
        if (!parsed.silent && ms > 0) {
          richRows.push({ k: "line", t: `# 耗时 ${ms} ms`, c: "t-dim" });
        }
      }
      return { status: 0, plain: plainRows.join("\n"), rich: richRows, bodyForPipe: plainRows.join("\n") };
    }

    if (parsed.outFile) {
      const wr = writeVfsOutput(parsed.outFile, body, false, ctx);
      if (wr.error) {
        return { status: 1, plain: wr.error, rich: [{ k: "line", t: wr.error, c: "t-err" }] };
      }
      emitSignal("shellCreate", "text", wr.id || parsed.outFile);
      const speedBps = ms > 0 ? Math.round((bytes * 1000) / ms) : bytes;
      const szStr = fmtBytes(bytes).replace(/\s+/g, "");
      const spdStr = fmtBytes(speedBps).replace(/\s+/g, "");
      const secStr = ms >= 1000 ? `0:00:${String(Math.round(ms / 1000)).padStart(2, "0")}` : "--:--:--";
      const richRows = [];
      const plainRows = [];
      if (!parsed.silent) {
        const h1 = "  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current";
        const h2 = "                                 Dload  Upload   Total   Spent    Left  Speed";
        const row = `100 ${szStr.padStart(7)}  100 ${szStr.padStart(7)}    0     0  ${spdStr.padStart(7)}      0 ${secStr} ${secStr} --:--:-- ${spdStr.padStart(7)}`;
        plainRows.push(h1, h2, row);
        richRows.push(
          { k: "line", t: h1, c: "t-dim" },
          { k: "line", t: h2, c: "t-dim" },
          { k: "line", t: row, c: "" }
        );
      }
      const doneMsg = `✓ 已保存至 ${parsed.outFile}（${fmtBytes(bytes)}，HTTP ${status}${ms ? `，${ms} ms` : ""}）`;
      plainRows.push(doneMsg);
      richRows.push({ k: "line", t: doneMsg, c: "t-exec" });
      return { status: 0, plain: plainRows.join("\n"), rich: richRows };
    }

    // Default GET output
    if (hasPostPipe || ctx?.redirect) {
      return { status: 0, plain: body, rich: body ? body.split("\n") : [], bodyForPipe: body };
    }

    const clipped = body.length > CURL_BODY_LIMIT ? body.slice(0, CURL_BODY_LIMIT) : body;
    const richRows = clipped ? clipped.split("\n") : [];
    const plainRows = clipped ? [clipped] : [];

    if (body.length > CURL_BODY_LIMIT) {
      const notice = `…（响应正文共 ${body.length.toLocaleString("zh-CN")} 字符，已截断前 ${CURL_BODY_LIMIT.toLocaleString("zh-CN")} 字符；可使用 -o <文件> 保存或搭配 | grep / | head 筛选）`;
      plainRows.push(notice);
      richRows.push({ k: "line", t: notice, c: "t-warn" });
    }
    if (resData.truncated) {
      const capNotice = "（底层响应超过 512 KB 安全上限，已截断）";
      plainRows.push(capNotice);
      richRows.push({ k: "line", t: capNotice, c: "t-dim" });
    }
    if (!parsed.silent) {
      const meta = `[HTTP ${status}${statusText ? " " + statusText : ""} · ${fmtBytes(bytes)}${ms ? " · " + ms + " ms" : ""}${finalUrl !== parsed.url ? " · -> " + finalUrl : ""}]`;
      plainRows.push(meta);
      richRows.push({ k: "line", t: meta, c: "t-dim" });
    }
    return { status: 0, plain: plainRows.join("\n"), rich: richRows };
  }

  function parsePingArgs(args) {
    let count = 4;
    const hosts = [];
    for (let i = 0; i < args.length; i++) {
      const a = String(args[i] ?? "");
      if (a === "-c") {
        if (i + 1 >= args.length) return { error: "ping: 选项 -c 缺少次数参数（1–4）。" };
        const n = Number(args[++i]);
        if (!Number.isFinite(n) || n < 1) return { error: "ping: -c 次数需为 1 到 4 的整数。" };
        count = safeClamp(Math.round(n), 1, 4);
        continue;
      }
      if (/^-c\d+$/.test(a)) {
        count = safeClamp(Number(a.slice(2)), 1, 4);
        continue;
      }
      if (a.startsWith("-")) {
        return { error: `ping: 不支持的选项「${a}」（用法：ping [-c 1..4] <主机>）` };
      }
      hosts.push(a);
    }
    if (!hosts.length) return { error: "ping: 用法：ping [-c 1..4] <主机名或公网IP>" };
    const host = sanitizeHost(hosts[0]);
    if (!host) return { error: "ping: 请提供有效的主机名或公网 IP。" };
    return { host, count };
  }

  function formatPingResult(host, resData) {
    const resolvedHost = String(resData.host || host);
    const ip = String(resData.ip || resolvedHost);
    const replies = Array.isArray(resData.replies) ? resData.replies : [];
    const sent = Number.isFinite(Number(resData.sent)) ? Number(resData.sent) : replies.length;
    const received = Number.isFinite(Number(resData.received))
      ? Number(resData.received)
      : replies.filter(r => r && r.ok).length;
    const lossPct = sent > 0 ? ((sent - received) / sent) * 100 : 100;

    const header = `PING ${resolvedHost} (${ip}): 56 data bytes`;
    const plain = [header];
    const rich = [{ k: "line", t: header, c: "t-info t-bold" }];

    const okRtts = [];
    for (let i = 0; i < replies.length; i++) {
      const r = replies[i] || {};
      const seq = r.seq != null ? r.seq : (i + 1);
      if (r.ok) {
        const rtt = Number(r.rttMs ?? 0);
        const ttl = r.ttl != null ? r.ttl : 56;
        okRtts.push(rtt);
        const rttText = rtt.toFixed(3);
        const rttCls = rtt < 80 ? "t-exec" : rtt < 200 ? "t-warn" : "t-err";
        const line = `64 bytes from ${ip}: icmp_seq=${seq} ttl=${ttl} time=${rttText} ms`;
        plain.push(line);
        rich.push({
          k: "spans",
          s: [
            ["", `64 bytes from ${ip}: `],
            ["t-dim", `icmp_seq=${seq} ttl=${ttl} `],
            [rttCls, `time=${rttText} ms`]
          ]
        });
      } else {
        const line = `Request timeout for icmp_seq ${seq}`;
        plain.push(line);
        rich.push({ k: "line", t: line, c: "t-warn" });
      }
    }

    const sep = `--- ${resolvedHost} ping statistics ---`;
    const statLine = `${sent} packets transmitted, ${received} packets received, ${lossPct.toFixed(1)}% packet loss`;
    plain.push("", sep, statLine);
    rich.push(
      { k: "line", t: "", c: "" },
      { k: "line", t: sep, c: "t-bold" },
      { k: "line", t: statLine, c: lossPct > 0 ? "t-warn" : "t-dim" }
    );

    if (received > 0) {
      const minMs = Number.isFinite(Number(resData.minMs)) ? Number(resData.minMs) : Math.min(...okRtts);
      const maxMs = Number.isFinite(Number(resData.maxMs)) ? Number(resData.maxMs) : Math.max(...okRtts);
      const avgMs = Number.isFinite(Number(resData.avgMs))
        ? Number(resData.avgMs)
        : (okRtts.reduce((a, b) => a + b, 0) / Math.max(1, okRtts.length));
      const variance = okRtts.length > 1
        ? okRtts.reduce((acc, v) => acc + (v - avgMs) ** 2, 0) / okRtts.length
        : 0;
      const stddev = Math.sqrt(variance);
      const rttLine = `round-trip min/avg/max/stddev = ${minMs.toFixed(3)}/${avgMs.toFixed(3)}/${maxMs.toFixed(3)}/${stddev.toFixed(3)} ms`;
      plain.push(rttLine);
      rich.push({ k: "line", t: rttLine, c: "t-exec" });
    }

    return { status: received > 0 ? 0 : 1, plain: plain.join("\n"), rich };
  }

  function parseDnsArgs(cmd, args) {
    let type = "A";
    let shortMode = false;
    const pos = [];
    for (const raw of args) {
      const a = String(raw ?? "");
      if (cmd === "dig" && a === "+short") { shortMode = true; continue; }
      if (cmd === "dig" && a.startsWith("@")) { continue; } // ignore custom server hint
      if (cmd === "dig" && a.startsWith("+")) { continue; }
      if (/^-(?:type|q|querytype)=([a-zA-Z]+)$/i.test(a)) {
        const t = a.split("=")[1].toUpperCase();
        if (!VALID_DNS_TYPES.has(t)) return { error: `${cmd}: 不支持的记录类型「${t}」（支持 A / AAAA / CNAME / MX / TXT / NS）` };
        type = t;
        continue;
      }
      if (a.startsWith("-")) continue;
      pos.push(a);
    }
    if (!pos.length) {
      return { error: `${cmd}: 用法：${cmd} <域名> [A|AAAA|CNAME|MX|TXT|NS]` };
    }
    let hostRaw = pos[0];
    if (pos.length >= 2) {
      const upperSecond = pos[1].toUpperCase();
      const upperFirst = pos[0].toUpperCase();
      if (VALID_DNS_TYPES.has(upperSecond)) {
        type = upperSecond;
      } else if (VALID_DNS_TYPES.has(upperFirst)) {
        type = upperFirst;
        hostRaw = pos[1];
      } else {
        return { error: `${cmd}: 不支持的记录类型「${pos[1]}」（支持 A / AAAA / CNAME / MX / TXT / NS）` };
      }
    }
    const host = sanitizeHost(hostRaw);
    if (!host) return { error: `${cmd}: 请提供有效的域名。` };
    return { host, type, shortMode };
  }

  function formatDnsResult(cmd, parsed, resData, elapsedMs) {
    const host = String(resData.host || parsed.host);
    const type = String(resData.type || parsed.type).toUpperCase();
    const records = Array.isArray(resData.records) ? resData.records : [];

    if (cmd === "dig") {
      if (parsed.shortMode) {
        const vals = records.map(r => String(r.value ?? "")).filter(Boolean);
        return {
          status: vals.length ? 0 : 1,
          plain: vals.join("\n"),
          rich: vals.length
            ? vals.map(v => ({ k: "line", t: v, c: "t-exec" }))
            : [{ k: "line", t: `; 无 ${type} 记录`, c: "t-warn" }]
        };
      }
      const qName = host.endsWith(".") ? host : host + ".";
      const queryId = Math.floor(10000 + Math.random() * 50000);
      const statusStr = records.length ? "NOERROR" : "NXDOMAIN";
      const plain = [
        `; <<>> DiG 9.10.6 (MacDeck) <<>> ${host} ${type}`,
        ";; global options: +cmd",
        ";; Got answer:",
        `;; ->>HEADER<<- opcode: QUERY, status: ${statusStr}, id: ${queryId}`,
        `;; flags: qr rd ra; QUERY: 1, ANSWER: ${records.length}, AUTHORITY: 0, ADDITIONAL: 0`,
        "",
        ";; QUESTION SECTION:",
        `;${qName.padEnd(28)} IN\t${type}`
      ];
      const rich = [
        { k: "line", t: plain[0], c: "t-dim" },
        { k: "line", t: plain[1], c: "t-dim" },
        { k: "line", t: plain[2], c: "t-dim" },
        { k: "spans", s: [["t-dim", ";; ->>HEADER<<- opcode: QUERY, status: "], [records.length ? "t-exec" : "t-warn", statusStr], ["t-dim", `, id: ${queryId}`]] },
        { k: "line", t: plain[4], c: "t-dim" },
        { k: "line", t: "", c: "" },
        { k: "line", t: ";; QUESTION SECTION:", c: "t-info" },
        { k: "line", t: plain[7], c: "t-dim" }
      ];

      if (records.length) {
        plain.push("", ";; ANSWER SECTION:");
        rich.push({ k: "line", t: "", c: "" }, { k: "line", t: ";; ANSWER SECTION:", c: "t-info" });
        for (const r of records) {
          const rName = String(r.name || host);
          const fqdn = rName.endsWith(".") ? rName : rName + ".";
          const ttl = String(r.ttl ?? 300).padStart(6);
          const rType = String(r.type || type).toUpperCase().padEnd(6);
          const val = String(r.value ?? "");
          const row = `${fqdn.padEnd(24)} ${ttl}  IN  ${rType} ${val}`;
          plain.push(row);
          rich.push({
            k: "spans",
            s: [
              ["t-dir", fqdn.padEnd(24) + " "],
              ["t-dim", `${ttl}  IN  `],
              ["t-warn", rType + " "],
              ["t-exec", val]
            ]
          });
        }
      } else {
        const emptyNote = `;; 未查询到 ${host} 的 ${type} 记录`;
        plain.push("", emptyNote);
        rich.push({ k: "line", t: "", c: "" }, { k: "line", t: emptyNote, c: "t-warn" });
      }

      const foot1 = `;; Query time: ${Math.max(1, Math.round(elapsedMs || 1))} msec`;
      const foot2 = ";; SERVER: System DNS (Windows Resolver)#53";
      const foot3 = `;; WHEN: ${new Date().toLocaleString("zh-CN")}`;
      plain.push("", foot1, foot2, foot3);
      rich.push(
        { k: "line", t: "", c: "" },
        { k: "line", t: foot1, c: "t-dim" },
        { k: "line", t: foot2, c: "t-dim" },
        { k: "line", t: foot3, c: "t-dim" }
      );
      return { status: records.length ? 0 : 1, plain: plain.join("\n"), rich };
    }

    // nslookup formatting
    const plain = [
      "Server:\t\tSystem DNS (macOS Resolver)",
      "Address:\tsystem#53",
      ""
    ];
    const rich = [
      { k: "spans", s: [["t-dim", "Server:\t\t"], ["", "System DNS (macOS Resolver)"]] },
      { k: "spans", s: [["t-dim", "Address:\t"], ["", "system#53"]] },
      { k: "line", t: "", c: "" }
    ];

    if (!records.length) {
      const msg = `** server can't find ${host}: 未返回 ${type} 记录`;
      plain.push(msg);
      rich.push({ k: "line", t: msg, c: "t-warn" });
      return { status: 1, plain: plain.join("\n"), rich };
    }

    plain.push("Non-authoritative answer:");
    rich.push({ k: "line", t: "Non-authoritative answer:", c: "t-info" });

    for (const r of records) {
      const rName = String(r.name || host);
      const rType = String(r.type || type).toUpperCase();
      const ttl = r.ttl != null ? ` (TTL ${r.ttl}s)` : "";
      const val = String(r.value ?? "");
      if (rType === "A" || rType === "AAAA") {
        plain.push(`Name:\t${rName}`, `Address: ${val}${ttl}`);
        rich.push(
          { k: "spans", s: [["t-dim", "Name:\t"], ["t-dir", rName]] },
          { k: "spans", s: [["t-dim", "Address: "], ["t-exec", val], ["t-dim", ttl]] }
        );
      } else {
        const label = ({
          CNAME: "canonical name =",
          MX: "mail exchanger =",
          TXT: "text =",
          NS: "nameserver ="
        })[rType] || `${rType} =`;
        const row = `${rName}\t${label} ${val}${ttl}`;
        plain.push(row);
        rich.push({
          k: "spans",
          s: [["t-dir", rName + "\t"], ["t-dim", label + " "], ["t-exec", val], ["t-dim", ttl]]
        });
      }
    }
    return { status: 0, plain: plain.join("\n"), rich };
  }

  function formatWhoisResult(domain, resData) {
    const dom = String(resData.domain || domain);
    const server = String(resData.server || "whois.iana.org");
    let rawText = String(resData.text || "").replace(/\r\n/g, "\n").trim();

    const header = `% WHOIS 查询：${dom}  (服务器：${server})`;
    const sep = "─────────────────────────────────────────────────────────";
    const plain = [header, sep];
    const rich = [
      { k: "line", t: header, c: "t-info t-bold" },
      { k: "line", t: sep, c: "t-dim" }
    ];

    if (!rawText) {
      const empty = `whois: 服务器 ${server} 未返回「${dom}」的注册记录。`;
      plain.push(empty);
      rich.push({ k: "line", t: empty, c: "t-warn" });
      return { status: 1, plain: plain.join("\n"), rich };
    }

    // Trim long WHOIS legal notices & excessive empty lines
    const rawLines = rawText.split("\n");
    const kept = [];
    let blankRun = 0;
    let totalChars = 0;
    let truncated = false;

    for (const line of rawLines) {
      const trimmed = line.trim();
      if (/^>>>\s*Last update of whois database/i.test(trimmed)) {
        kept.push(line);
        break;
      }
      if (/^NOTICE:|^TERMS OF USE:|^For more information on Whois status codes/i.test(trimmed)) {
        truncated = true;
        break;
      }
      if (!trimmed) {
        blankRun++;
        if (blankRun > 1) continue;
      } else {
        blankRun = 0;
      }
      if (kept.length >= 110 || totalChars + line.length > WHOIS_TEXT_LIMIT) {
        truncated = true;
        break;
      }
      kept.push(line);
      totalChars += line.length + 1;
    }

    const HIGHLIGHT_KEYS = /^(?:domain name|registrar|creation date|updated date|registry expiry date|registrar registration expiration date|name server|domain status|status|registrant organization|created|changed|expires)$/i;
    for (const line of kept) {
      plain.push(line);
      if (line.startsWith("%") || line.startsWith("#")) {
        rich.push({ k: "line", t: line, c: "t-dim" });
        continue;
      }
      const colon = line.indexOf(":");
      if (colon > 0 && colon < 38 && !line.includes("://")) {
        const key = line.slice(0, colon);
        const val = line.slice(colon + 1);
        const valCls = HIGHLIGHT_KEYS.test(key.trim()) ? "t-exec" : "";
        rich.push({ k: "spans", s: [["t-dim", key + ":"], [valCls, val]] });
      } else {
        rich.push({ k: "line", t: line, c: "" });
      }
    }

    if (truncated) {
      const note = "…（已自动精简 WHOIS 法律声明与尾部冗余内容；可配合 | grep 检索指定字段）";
      plain.push(note);
      rich.push({ k: "line", t: note, c: "t-dim" });
    }
    return { status: 0, plain: plain.join("\n"), rich };
  }

  function formatMyIpResult(info, sourceLabel, ms) {
    const ip = String(info.ip || "未知");
    const locParts = [info.city, info.region, info.country].filter(Boolean);
    const location = locParts.length ? locParts.join(", ") : "未知（基础接口仅返回 IP）";
    const org = String(info.org || "未知");
    const tz = String(info.timezone || "");
    const title = "公网出口网络信息 (Public IP)";
    const sep = "───────────────────────────────────────";
    const rows = [
      ["公网 IP     : ", ip, "t-exec t-bold"],
      ["地理位置    : ", location, ""],
      ["运营商/ASN  : ", org, "t-info"]
    ];
    if (tz) rows.push(["时区        : ", tz, ""]);
    if (info.loc) rows.push(["大致坐标    : ", String(info.loc), "t-dim"]);
    rows.push(["查询来源    : ", `${sourceLabel}${ms ? ` (${ms} ms)` : ""}`, "t-dim"]);

    const plain = [title, sep, ...rows.map(([k, v]) => k + v)];
    const rich = [
      { k: "line", t: title, c: "t-info t-bold" },
      { k: "line", t: sep, c: "t-dim" },
      ...rows.map(([k, v, cls]) => ({ k: "spans", s: [["t-dim", k], [cls, v]] }))
    ];
    return { status: 0, plain: plain.join("\n"), rich };
  }

  function formatSpeedtestResult(resData) {
    const bytes = Number(resData.bytes || 0);
    const ms = Math.max(1, Number(resData.ms || 1));
    const mbps = Number.isFinite(Number(resData.mbps))
      ? Number(resData.mbps)
      : (bytes * 8) / (ms * 1000);
    const mbPerSec = mbps / 8;
    const latencyMs = Number.isFinite(Number(resData.latencyMs)) ? Math.round(Number(resData.latencyMs)) : null;
    let host = "speed.cloudflare.com";
    try {
      if (resData.url) host = new URL(resData.url).hostname || host;
    } catch { /* keep default */ }

    const barWidth = 24;
    const transferBar = "█".repeat(barWidth);
    const gaugeFill = safeClamp(Math.round((Math.min(mbps, 120) / 120) * barWidth), 1, barWidth);
    const gaugeBar = "█".repeat(gaugeFill) + "░".repeat(barWidth - gaugeFill);

    const rating = mbps >= 50 ? ["极速畅通", "t-exec"]
      : mbps >= 15 ? ["流畅稳定", "t-exec"]
      : mbps >= 4 ? ["一般可用", "t-warn"]
      : ["网络偏慢", "t-err"];
    const latCls = latencyMs == null ? "t-dim" : latencyMs < 80 ? "t-exec" : latencyMs < 200 ? "t-warn" : "t-err";

    const title = "MacDeck 公网连接测速结果 (Speedtest)";
    const sep = "─────────────────────────────────────────────";
    const plain = [
      title,
      sep,
      `下载进度  [${transferBar}] 100%`,
      `带宽仪表  [${gaugeBar}] ${mbps.toFixed(2)} Mbps`,
      `下载速率  : ${mbps.toFixed(2)} Mbps (${mbPerSec.toFixed(2)} MB/s) · ${rating[0]}`,
      `传输数据  : ${fmtBytes(bytes)} · 耗时 ${Math.round(ms)} ms`,
      `首包延迟  : ${latencyMs != null ? latencyMs + " ms" : "—"}`,
      `测速节点  : ${host}`
    ];
    const rich = [
      { k: "line", t: title, c: "t-info t-bold" },
      { k: "line", t: sep, c: "t-dim" },
      { k: "spans", s: [["t-dim", "下载进度  ["], ["t-exec", transferBar], ["t-dim", "] "], ["t-exec t-bold", "100%"]] },
      { k: "spans", s: [["t-dim", "带宽仪表  ["], ["t-info", "█".repeat(gaugeFill)], ["t-dim", "░".repeat(barWidth - gaugeFill) + "] "], ["t-bold", `${mbps.toFixed(2)} Mbps`]] },
      { k: "spans", s: [["t-dim", "下载速率  : "], ["t-exec t-bold", `${mbps.toFixed(2)} Mbps`], ["t-dim", ` (${mbPerSec.toFixed(2)} MB/s) · `], [rating[1], rating[0]]] },
      { k: "spans", s: [["t-dim", "传输数据  : "], ["", `${fmtBytes(bytes)} · 耗时 ${Math.round(ms)} ms`]] },
      { k: "spans", s: [["t-dim", "首包延迟  : "], [latCls, latencyMs != null ? `${latencyMs} ms` : "—"]] },
      { k: "spans", s: [["t-dim", "测速节点  : "], ["t-dir", host]] }
    ];
    return { status: 0, plain: plain.join("\n"), rich, mbps };
  }

  // --- Exported Terminal API ---
  function terminalLiveMatch(cmd) {
    return LIVE_COMMANDS.has(String(cmd || ""));
  }

  function terminalLiveHelp() {
    const copy = {};
    for (const [k, v] of Object.entries(LIVE_MAN_PAGES)) {
      copy[k] = [...v];
    }
    return copy;
  }

  async function terminalRunLive(cmd, args = [], ctx = {}) {
    const command = String(cmd || "");
    const argList = Array.isArray(args) ? args.map(String) : [];
    const opts = ctx && typeof ctx === "object" ? ctx : {};
    const t = opts.session || opts.t || null;
    const w = opts.win || opts.w || null;
    const dataSnapshot = typeof data !== "undefined" ? data : null;

    if (!LIVE_COMMANDS.has(command)) {
      const msg = `zsh: command not found: ${command}`;
      const rich = [{ k: "line", t: msg, c: "t-err" }];
      commitSessionLines(t, null, rich, 127);
      refreshTerminalUI(w, t, opts);
      return { status: 127, plain: msg, rich, lines: rich };
    }

    // 1. Clean Offline / Classroom Guard
    if (!isLiveAllowed()) {
      const rich = [
        { k: "spans", s: [["t-warn", "⚠ "], ["t-warn", OFFLINE_NOTICE]] }
      ];
      if (!inSandboxLesson() && !hasNativeBridge() && typeof liveAllowed === "function") {
        rich.push({
          k: "line",
          t: "提示：若当前在浏览器预览模式下，真实联网需使用 Windows 版 MacDeck.exe。",
          c: "t-dim"
        });
      }
      commitSessionLines(t, null, rich, 1);
      refreshTerminalUI(w, t, opts);
      return { status: 1, offline: true, plain: OFFLINE_NOTICE, rich, lines: rich };
    }

    // 2. Synchronous Argument Validation before showing "正在连接…"
    let parsed = null;
    let statusMsg = "正在连接…";
    let targetLabel = "";

    if (command === "curl") {
      parsed = parseCurlArgs(argList);
      if (parsed.error) {
        const rich = [{ k: "line", t: parsed.error, c: "t-err" }];
        commitSessionLines(t, null, rich, 2);
        refreshTerminalUI(w, t, opts);
        return { status: 2, plain: parsed.error, rich, lines: rich };
      }
      targetLabel = parsed.url;
      statusMsg = parsed.outFile
        ? `正在连接 ${parsed.url} 并准备写入 ${parsed.outFile}…`
        : `正在连接 ${parsed.url}…`;
    } else if (command === "ping") {
      parsed = parsePingArgs(argList);
      if (parsed.error) {
        const rich = [{ k: "line", t: parsed.error, c: "t-err" }];
        commitSessionLines(t, null, rich, 2);
        refreshTerminalUI(w, t, opts);
        return { status: 2, plain: parsed.error, rich, lines: rich };
      }
      targetLabel = parsed.host;
      statusMsg = `正在连接并探测 ${parsed.host}（${parsed.count} 次）…`;
    } else if (command === "nslookup" || command === "dig") {
      parsed = parseDnsArgs(command, argList);
      if (parsed.error) {
        const rich = [{ k: "line", t: parsed.error, c: "t-err" }];
        commitSessionLines(t, null, rich, 2);
        refreshTerminalUI(w, t, opts);
        return { status: 2, plain: parsed.error, rich, lines: rich };
      }
      targetLabel = parsed.host;
      statusMsg = `正在连接 DNS 解析 ${parsed.host} (${parsed.type})…`;
    } else if (command === "whois") {
      const domArg = argList.find(a => !a.startsWith("-"));
      const dom = sanitizeHost(domArg);
      if (!dom || !/^[a-zA-Z0-9.-]+$/.test(dom) || !dom.includes(".")) {
        const err = domArg
          ? `whois: 无效域名「${domArg}」（请提供公网域名，例如 whois example.com）`
          : "whois: 用法：whois <域名>";
        const rich = [{ k: "line", t: err, c: "t-err" }];
        commitSessionLines(t, null, rich, 2);
        refreshTerminalUI(w, t, opts);
        return { status: 2, plain: err, rich, lines: rich };
      }
      parsed = { domain: dom };
      targetLabel = dom;
      statusMsg = `正在连接 WHOIS 查询 ${dom}…`;
    } else if (command === "myip") {
      targetLabel = "ipinfo.io";
      statusMsg = "正在连接查询当前公网 IP…";
    } else if (command === "speedtest") {
      targetLabel = "speedtest";
      statusMsg = "正在连接公网测速节点并测量下载带宽…";
    }

    // 3. Instant "正在连接…" feedback synchronously before awaiting network I/O
    const statusEntry = { k: "spans", s: [["t-info", "⟳ "], ["t-dim", statusMsg]] };
    commitSessionLines(t, null, [statusEntry]);
    refreshTerminalUI(w, t, opts);

    // 4. Execute Live Bridge Operation
    const t0 = Date.now();
    let result;

    if (command === "curl") {
      const method = parsed.headOnly ? "HEAD" : "GET";
      const res = await callLive("fetch", `${method}|${parsed.url}`, 15000);
      if (!res.ok) {
        result = formatLiveErrorLines("curl", res, targetLabel);
      } else {
        result = formatCurlResult(parsed, res.data || {}, opts);
        emitSignal("shellLive", "curl", parsed.url);
      }
    } else if (command === "ping") {
      const res = await callLive("ping", `${parsed.host}|${parsed.count}`, 16000);
      if (!res.ok) {
        result = formatLiveErrorLines("ping", res, targetLabel);
      } else {
        result = formatPingResult(parsed.host, res.data || {});
        emitSignal("shellLive", "ping", parsed.host);
      }
    } else if (command === "nslookup" || command === "dig") {
      const res = await callLive("dns", `${parsed.host}|${parsed.type}`, 12000);
      if (!res.ok) {
        result = formatLiveErrorLines(command, res, targetLabel);
      } else {
        result = formatDnsResult(command, parsed, res.data || {}, Date.now() - t0);
        emitSignal("shellLive", command, parsed.host);
      }
    } else if (command === "whois") {
      const res = await callLive("whois", parsed.domain, 15000);
      if (!res.ok) {
        result = formatLiveErrorLines("whois", res, targetLabel);
      } else {
        result = formatWhoisResult(parsed.domain, res.data || {});
        emitSignal("shellLive", "whois", parsed.domain);
      }
    } else if (command === "myip") {
      let sourceLabel = "ipinfo.io";
      let res = await callLive("fetch", "GET|https://ipinfo.io/json", 12000);
      let info = null;
      let ms = 0;

      if (res.ok && res.data) {
        ms = Number(res.data.ms || (Date.now() - t0));
        try {
          info = typeof res.data.body === "string" ? JSON.parse(res.data.body) : (res.data.ip ? res.data : null);
        } catch { info = null; }
      }
      if (!info || !info.ip) {
        // Only fallback if not blocked by SSRF or offline
        if (!res.ok && (res.offline || isSsrfError(res.error))) {
          result = formatLiveErrorLines("myip", res, "ipinfo.io");
        } else {
          sourceLabel = "api.ipify.org";
          const fb = await callLive("fetch", "GET|https://api.ipify.org?format=json", 12000);
          if (!fb.ok) {
            result = formatLiveErrorLines("myip", fb, "api.ipify.org");
          } else {
            ms = Number(fb.data?.ms || (Date.now() - t0));
            try {
              info = typeof fb.data?.body === "string" ? JSON.parse(fb.data.body) : (fb.data?.ip ? fb.data : null);
            } catch { info = null; }
            if (!info || !info.ip) {
              result = formatLiveErrorLines("myip", { error: "未能解析公网 IP 响应数据。" });
            } else {
              result = formatMyIpResult(info, sourceLabel, Math.round(ms));
              emitSignal("shellLive", "myip", info.ip);
            }
          }
        }
      } else {
        result = formatMyIpResult(info, sourceLabel, Math.round(ms));
        emitSignal("shellLive", "myip", info.ip);
      }
    } else if (command === "speedtest") {
      const res = await callLive("speedtest", "", 22000);
      if (!res.ok) {
        result = formatLiveErrorLines("speedtest", res, "speedtest");
      } else {
        result = formatSpeedtestResult(res.data || {});
        emitSignal("shellLive", "speedtest", String(result.mbps?.toFixed?.(2) || ""));
      }
    }

    // Abort DOM commit if user switched workspace/entered lesson while request was in flight
    if (dataSnapshot && typeof data !== "undefined" && data !== dataSnapshot) {
      return { status: result.status, plain: result.plain, rich: result.rich, lines: result.rich };
    }

    // 5. Optional Post-Pipeline (| grep / | head / | wc) & Redirection (> / >>)
    if (result.status === 0 && (opts.pipeRest || typeof opts.runPipe === "function")) {
      const pipeInput = result.bodyForPipe != null ? result.bodyForPipe : result.plain;
      const piped = runPostPipeline(pipeInput, opts.pipeRest, opts);
      if (piped) result = piped;
    }

    if (result.status === 0 && opts.redirect && opts.redirect.target) {
      const content = result.bodyForPipe != null ? result.bodyForPipe : result.plain;
      const wr = writeVfsOutput(opts.redirect.target, content, !!opts.redirect.append, opts);
      if (wr.error) {
        result = { status: 1, plain: wr.error, rich: [{ k: "line", t: wr.error, c: "t-err" }] };
      } else {
        emitSignal("shellRedirect", opts.redirect.append ? ">>" : ">", wr.id || opts.redirect.target);
        result = { status: 0, plain: "", rich: [] };
      }
    }

    const finalLines = Array.isArray(result.rich) ? result.rich : (result.plain ? result.plain.split("\n") : []);
    commitSessionLines(t, statusEntry, finalLines, result.status);
    refreshTerminalUI(w, t, opts);

    return {
      status: result.status,
      plain: plainLinesFromRich(finalLines, result.plain),
      rich: finalLines,
      lines: finalLines
    };
  }

  // =====================================================================
  // Part 2: Activity Monitor Pro — 本机真机遥测 (Real-Host Telemetry Mode)
  // =====================================================================

  function pushRing(arr, val) {
    arr.push(Number.isFinite(val) ? val : 0);
    if (arr.length > HOST_HIST_LEN) arr.splice(0, arr.length - HOST_HIST_LEN);
  }

  function extractNormalizedSample(raw) {
    if (!raw || typeof raw !== "object") return null;
    const src = raw.latest && typeof raw.latest === "object" ? raw.latest : raw;
    const cpu = src.cpu || null;
    const memory = src.memory || src.mem || null;
    const network = src.network || src.net || null;
    const battery = src.battery || null;
    const disk = src.disk || null;
    if (!cpu && !memory && !network && !battery && !disk) return null;

    const kernelPct = Number(cpu?.kernelPercent ?? cpu?.kernel ?? 0);
    const userPct = Number(cpu?.userPercent ?? cpu?.user ?? 0);
    const totalPct = Number.isFinite(Number(cpu?.percent))
      ? Number(cpu.percent)
      : safeClamp(kernelPct + userPct, 0, 100);
    const kClamped = safeClamp(kernelPct, 0, 100);
    const uClamped = Number.isFinite(Number(cpu?.userPercent))
      ? safeClamp(userPct, 0, Math.max(0, 100 - kClamped))
      : safeClamp(totalPct - kClamped, 0, 100);
    const idlePct = Math.max(0, 100 - safeClamp(kClamped + uClamped, 0, 100));

    const memTotal = Number(memory?.totalBytes || 0);
    const memAvail = Number(memory?.availBytes ?? Math.max(0, memTotal - Number(memory?.usedBytes || 0)));
    const memUsed = Number(memory?.usedBytes ?? Math.max(0, memTotal - memAvail));
    const memLoad = Number.isFinite(Number(memory?.loadPercent))
      ? safeClamp(Math.round(Number(memory.loadPercent)), 0, 100)
      : (memTotal > 0 ? safeClamp(Math.round((memUsed / memTotal) * 100), 0, 100) : 0);

    const diskTotal = Number(disk?.totalBytes || 0);
    const diskFree = Number(disk?.freeBytes ?? Math.max(0, diskTotal - Number(disk?.usedBytes || 0)));
    const diskUsed = Number(disk?.usedBytes ?? Math.max(0, diskTotal - diskFree));

    return {
      ts: Number(src.ts || raw.ts || Date.now()),
      cpu: {
        percent: safeClamp(totalPct, 0, 100),
        kernelPercent: kClamped,
        userPercent: uClamped,
        idlePercent: idlePct,
        cores: Math.max(1, Math.round(Number(cpu?.cores || 1)))
      },
      memory: {
        totalBytes: memTotal,
        usedBytes: memUsed,
        availBytes: memAvail,
        loadPercent: memLoad
      },
      network: {
        rxBps: Math.max(0, Number(network?.rxBps || 0)),
        txBps: Math.max(0, Number(network?.txBps || 0)),
        rxTotal: Math.max(0, Number(network?.rxTotal || 0)),
        txTotal: Math.max(0, Number(network?.txTotal || 0))
      },
      battery: {
        hasBattery: !!battery?.hasBattery,
        percent: safeClamp(Math.round(Number(battery?.percent ?? 100)), 0, 100),
        charging: !!battery?.charging,
        acOnline: battery?.acOnline !== undefined ? !!battery.acOnline : !battery?.hasBattery,
        lifeSeconds: Number(battery?.lifeSeconds ?? -1)
      },
      disk: {
        drive: String(disk?.drive || "C:"),
        totalBytes: diskTotal,
        usedBytes: diskUsed,
        freeBytes: diskFree
      },
      rawHistory: raw.history || null
    };
  }

  function syncHistoryFromSource(sample) {
    if (!sample) return;
    const rh = sample.rawHistory;
    if (rh && typeof rh === "object") {
      if (Array.isArray(rh) && rh.length) {
        const sliced = rh.slice(-HOST_HIST_LEN);
        hostHist.cpuKernel = sliced.map(p => safeClamp(Number(p?.cpuKernel ?? p?.cpu?.kernelPercent ?? (Number(p?.cpu?.percent ?? p?.cpu ?? 0) * 0.3)), 0, 100));
        hostHist.cpuUser = sliced.map(p => safeClamp(Number(p?.cpuUser ?? p?.cpu?.userPercent ?? (Number(p?.cpu?.percent ?? p?.cpu ?? 0) * 0.7)), 0, 100));
        hostHist.cpuTotal = sliced.map(p => safeClamp(Number(p?.cpu?.percent ?? p?.cpu ?? 0), 0, 100));
        hostHist.memLoad = sliced.map(p => safeClamp(Number(p?.memory?.loadPercent ?? p?.mem ?? 0), 0, 100));
        hostHist.netRx = sliced.map(p => Math.max(0, Number(p?.network?.rxBps ?? p?.netRx ?? 0)));
        hostHist.netTx = sliced.map(p => Math.max(0, Number(p?.network?.txBps ?? p?.netTx ?? 0)));
        hostHist.lastTs = sample.ts;
        hostHist.lastSample = sample;
        return;
      }
      if (Array.isArray(rh.cpu) && rh.cpu.length) {
        const len = Math.min(HOST_HIST_LEN, rh.cpu.length);
        const start = rh.cpu.length - len;
        hostHist.cpuTotal = rh.cpu.slice(start).map(v => safeClamp(Number(v?.percent ?? v ?? 0), 0, 100));
        if (Array.isArray(rh.cpuKernel) && rh.cpuKernel.length) {
          hostHist.cpuKernel = rh.cpuKernel.slice(-HOST_HIST_LEN).map(v => safeClamp(Number(v || 0), 0, 100));
          hostHist.cpuUser = (Array.isArray(rh.cpuUser) ? rh.cpuUser : []).slice(-HOST_HIST_LEN).map(v => safeClamp(Number(v || 0), 0, 100));
        } else {
          const ratio = sample.cpu.percent > 0 ? safeClamp(sample.cpu.kernelPercent / sample.cpu.percent, 0.1, 0.9) : 0.3;
          hostHist.cpuKernel = hostHist.cpuTotal.map(v => Number((v * ratio).toFixed(1)));
          hostHist.cpuUser = hostHist.cpuTotal.map((v, i) => Number(Math.max(0, v - hostHist.cpuKernel[i]).toFixed(1)));
        }
        if (Array.isArray(rh.mem)) hostHist.memLoad = rh.mem.slice(-HOST_HIST_LEN).map(v => safeClamp(Number(v || 0), 0, 100));
        if (Array.isArray(rh.netRx)) hostHist.netRx = rh.netRx.slice(-HOST_HIST_LEN).map(v => Math.max(0, Number(v || 0)));
        if (Array.isArray(rh.netTx)) hostHist.netTx = rh.netTx.slice(-HOST_HIST_LEN).map(v => Math.max(0, Number(v || 0)));
        hostHist.lastTs = sample.ts;
        hostHist.lastSample = sample;
        return;
      }
    }

    if (sample.ts !== hostHist.lastTs || !hostHist.cpuTotal.length) {
      hostHist.lastTs = sample.ts;
      hostHist.lastSample = sample;
      pushRing(hostHist.cpuKernel, sample.cpu.kernelPercent);
      pushRing(hostHist.cpuUser, sample.cpu.userPercent);
      pushRing(hostHist.cpuTotal, sample.cpu.percent);
      pushRing(hostHist.memLoad, sample.memory.loadPercent);
      pushRing(hostHist.netRx, sample.network.rxBps);
      pushRing(hostHist.netTx, sample.network.txBps);
    }
  }

  function readHostSample() {
    if (typeof getHostTelemetry === "function") {
      try {
        const raw = getHostTelemetry();
        const norm = extractNormalizedSample(raw);
        if (norm) {
          syncHistoryFromSource(norm);
          return norm;
        }
      } catch { /* ignore */ }
    }
    return hostHist.lastSample;
  }

  function padSeries40(arr) {
    const clean = Array.isArray(arr) ? arr.slice(-HOST_HIST_LEN) : [];
    if (clean.length >= HOST_HIST_LEN) return clean;
    const pad = new Array(HOST_HIST_LEN - clean.length).fill(0);
    return pad.concat(clean);
  }

  function buildSvgPoints(values, maxVal, w, h) {
    const series = padSeries40(values);
    const step = w / Math.max(1, series.length - 1);
    const ceil = Math.max(1, Number(maxVal) || 100);
    const pts = series.map((v, i) => {
      const x = (i * step).toFixed(1);
      const ratio = safeClamp((Number(v) || 0) / ceil, 0, 1);
      const y = (h - 2 - ratio * (h - 6)).toFixed(1);
      return `${x},${y}`;
    });
    const line = pts.join(" ");
    const area = `0,${h} ${line} ${w},${h}`;
    return { line, area };
  }

  function renderCpuSvg() {
    const W = 240, H = 68;
    const kArr = padSeries40(hostHist.cpuKernel);
    const uArr = padSeries40(hostHist.cpuUser);
    const stacked = kArr.map((k, i) => safeClamp(k + (uArr[i] || 0), 0, 100));
    const userP = buildSvgPoints(stacked, 100, W, H);
    const kernelP = buildSvgPoints(kArr, 100, W, H);
    return `<svg class="lt-graph" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="本机 CPU 40 点实时曲线">
      <line x1="0" y1="17" x2="${W}" y2="17" class="lt-grid"/>
      <line x1="0" y1="34" x2="${W}" y2="34" class="lt-grid"/>
      <line x1="0" y1="51" x2="${W}" y2="51" class="lt-grid"/>
      <polygon points="${userP.area}" class="lt-fill-blue"/>
      <polyline points="${userP.line}" class="lt-stroke-blue"/>
      <polygon points="${kernelP.area}" class="lt-fill-red"/>
      <polyline points="${kernelP.line}" class="lt-stroke-red"/>
    </svg>`;
  }

  function renderMemSvg(tone) {
    const W = 240, H = 62;
    const memP = buildSvgPoints(hostHist.memLoad, 100, W, H);
    return `<svg class="lt-graph lt-tone-${tone}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="本机内存压力 40 点实时曲线">
      <line x1="0" y1="16" x2="${W}" y2="16" class="lt-grid"/>
      <line x1="0" y1="31" x2="${W}" y2="31" class="lt-grid"/>
      <line x1="0" y1="46" x2="${W}" y2="46" class="lt-grid"/>
      <polygon points="${memP.area}" class="lt-fill-tone"/>
      <polyline points="${memP.line}" class="lt-stroke-tone"/>
    </svg>`;
  }

  function renderNetSvg() {
    const W = 240, H = 68;
    const rxArr = padSeries40(hostHist.netRx);
    const txArr = padSeries40(hostHist.netTx);
    const maxVal = Math.max(64 * 1024, ...rxArr, ...txArr);
    const rxP = buildSvgPoints(rxArr, maxVal, W, H);
    const txP = buildSvgPoints(txArr, maxVal, W, H);
    return `<svg class="lt-graph" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="本机网络吞吐 40 点实时曲线">
      <line x1="0" y1="22" x2="${W}" y2="22" class="lt-grid"/>
      <line x1="0" y1="45" x2="${W}" y2="45" class="lt-grid"/>
      <polygon points="${rxP.area}" class="lt-fill-blue"/>
      <polyline points="${rxP.line}" class="lt-stroke-blue"/>
      <polygon points="${txP.area}" class="lt-fill-red"/>
      <polyline points="${txP.line}" class="lt-stroke-red"/>
    </svg>`;
  }

  function renderDashboardInner(sample) {
    const cpu = sample.cpu;
    const mem = sample.memory;
    const net = sample.network;
    const bat = sample.battery;
    const disk = sample.disk;

    const memTone = mem.loadPercent >= 82 ? "red" : mem.loadPercent >= 65 ? "yellow" : "green";
    const memLevelLabel = memTone === "red" ? "紧张" : memTone === "yellow" ? "偏高" : "正常";

    const diskPct = disk.totalBytes > 0
      ? safeClamp((disk.usedBytes / disk.totalBytes) * 100, 0, 100)
      : 0;
    const diskTone = diskPct >= 92 ? "red" : diskPct >= 80 ? "yellow" : "blue";
    const driveDisplay = disk.drive.endsWith("\\") ? disk.drive : disk.drive + "\\";

    const batTone = bat.percent <= 20 ? "red" : bat.percent <= 40 ? "yellow" : "green";
    const batStatusText = bat.charging
      ? "正在充电"
      : bat.acOnline
        ? (bat.percent >= 99 ? "已充满 · 接通电源" : "电源适配器供电")
        : "使用电池供电";
    const batRemain = bat.hasBattery && !bat.acOnline ? fmtDurationSec(bat.lifeSeconds) : "";

    const powerCard = bat.hasBattery
      ? `<article class="lt-host-card lt-card-power">
          <div class="lt-card-head">
            <span class="lt-card-title">${safeIcon(bat.percent <= 25 ? "battery" : "battery-full", 15)}<b>电池与电源</b></span>
            <span class="lt-pill lt-pill-${bat.charging ? "green" : batTone}">${safeEsc(batStatusText)}</span>
          </div>
          <div class="lt-compact-metric">
            <strong class="lt-big-num">${bat.percent}%</strong>
            <small>${safeEsc(batRemain || (bat.acOnline ? "交流电源已连接" : "电池正常运行"))}</small>
          </div>
          <div class="lt-bar-track" aria-label="电池电量 ${bat.percent}%">
            <i class="lt-bar-fill lt-bar-${batTone}" style="width:${safeClamp(bat.percent, 2, 100)}%"></i>
          </div>
        </article>`
      : `<article class="lt-host-card lt-card-power">
          <div class="lt-card-head">
            <span class="lt-card-title">${safeIcon("power", 15)}<b>电源状态</b></span>
            <span class="lt-pill lt-pill-green">交流电源</span>
          </div>
          <div class="lt-desktop-ac">
            <i class="lt-ac-badge">${safeIcon("monitor", 16)}</i>
            <div>
              <b>台式机 · 交流电源供电</b>
              <small>未检测到内建电池，持续稳定供电中</small>
            </div>
          </div>
        </article>`;

    const diskCard = disk.totalBytes > 0
      ? `<article class="lt-host-card lt-card-disk">
          <div class="lt-card-head">
            <span class="lt-card-title">${safeIcon("hard-drive", 15)}<b>本机系统盘 (${safeEsc(driveDisplay)})</b></span>
            <span class="lt-pill lt-pill-muted">只读 · ${diskPct.toFixed(0)}%</span>
          </div>
          <div class="lt-compact-metric">
            <strong class="lt-med-num">${fmtGB(disk.usedBytes)} / ${fmtGB(disk.totalBytes)}</strong>
            <small>可用 ${fmtGB(disk.freeBytes)}</small>
          </div>
          <div class="lt-bar-track" aria-label="系统盘占用 ${diskPct.toFixed(1)}%">
            <i class="lt-bar-fill lt-bar-${diskTone}" style="width:${safeClamp(diskPct, 2, 100).toFixed(1)}%"></i>
          </div>
        </article>`
      : `<article class="lt-host-card lt-card-disk">
          <div class="lt-card-head">
            <span class="lt-card-title">${safeIcon("hard-drive", 15)}<b>本机系统盘 (C:\\)</b></span>
            <span class="lt-pill lt-pill-muted">只读</span>
          </div>
          <small class="lt-muted-note">等待系统盘容量采样…</small>
        </article>`;

    return `<div class="lt-host-banner">
        <span class="lt-live-tag"><i class="lt-pulse-dot"></i><b>本机真机遥测 · 只读</b><small>更新于 ${safeEsc(fmtClockShort(sample.ts))}</small></span>
        <span class="lt-banner-actions">
          <button type="button" class="tool lt-mini-btn" data-do="actLivePoll" title="立即刷新一次本机硬件采样">${safeIcon("rotate-cw", 13)}<span>刷新</span></button>
          <button type="button" class="tool lt-mini-btn" data-do="actLiveDisable" title="暂停本机只读遥测">${safeIcon("pause", 13)}<span>暂停</span></button>
        </span>
      </div>
      <div class="lt-host-grid">
        <article class="lt-host-card lt-card-cpu">
          <div class="lt-card-head">
            <span class="lt-card-title">${safeIcon("activity", 15)}<b>CPU 处理器</b></span>
            <span class="lt-pill lt-pill-muted">${cpu.cores} 逻辑核心</span>
          </div>
          <div class="lt-hero-row">
            <strong class="lt-big-num">${cpu.percent.toFixed(1)}%</strong>
            <div class="lt-legend-inline">
              <span><i class="lt-dot lt-dot-red"></i>内核 ${cpu.kernelPercent.toFixed(1)}%</span>
              <span><i class="lt-dot lt-dot-blue"></i>用户 ${cpu.userPercent.toFixed(1)}%</span>
              <span><i class="lt-dot lt-dot-muted"></i>闲置 ${cpu.idlePercent.toFixed(1)}%</span>
            </div>
          </div>
          <div class="lt-chart-wrap">${renderCpuSvg()}</div>
        </article>

        <article class="lt-host-card lt-card-mem">
          <div class="lt-card-head">
            <span class="lt-card-title">${safeIcon("layers", 15)}<b>物理内存</b></span>
            <span class="lt-pill lt-pill-${memTone}">压力${memLevelLabel} · ${mem.loadPercent}%</span>
          </div>
          <div class="lt-hero-row">
            <strong class="lt-med-num">${fmtGB(mem.usedBytes)} / ${fmtGB(mem.totalBytes)}</strong>
            <small class="lt-sub-stat">可用 ${fmtGB(mem.availBytes)}</small>
          </div>
          <div class="lt-bar-track lt-pressure-bar" aria-label="物理内存使用率 ${mem.loadPercent}%">
            <i class="lt-bar-fill lt-bar-${memTone}" style="width:${safeClamp(mem.loadPercent, 2, 100)}%"></i>
          </div>
          <div class="lt-chart-wrap">${renderMemSvg(memTone)}</div>
        </article>

        <article class="lt-host-card lt-card-net">
          <div class="lt-card-head">
            <span class="lt-card-title">${safeIcon("wifi", 15)}<b>网络吞吐</b></span>
            <span class="lt-pill lt-pill-muted">活跃网卡</span>
          </div>
          <div class="lt-net-rates">
            <div class="lt-net-kpi">
              <span><i class="lt-dot lt-dot-blue"></i>接收速率</span>
              <b>${safeEsc(fmtNetSpeed(net.rxBps))}</b>
              <small>累计 ${safeEsc(fmtBytes(net.rxTotal))}</small>
            </div>
            <div class="lt-net-kpi">
              <span><i class="lt-dot lt-dot-red"></i>发送速率</span>
              <b>${safeEsc(fmtNetSpeed(net.txBps))}</b>
              <small>累计 ${safeEsc(fmtBytes(net.txTotal))}</small>
            </div>
          </div>
          <div class="lt-chart-wrap">${renderNetSvg()}</div>
        </article>

        <div class="lt-host-pair">
          ${powerCard}
          ${diskCard}
        </div>
      </div>`;
  }

  function activityHostToggleBar(w) {
    if (inSandboxLesson()) return "";
    const isHost = !!w?.state?.hostMode;
    return `<div class="act-mode-pill" role="group" aria-label="活动监视器数据源">
      <button type="button" data-do="actLiveMode:sim" class="${!isHost ? "selected" : ""}" aria-pressed="${!isHost}">模拟进程</button>
      <button type="button" data-do="actLiveMode:host" class="${isHost ? "selected" : ""}" aria-pressed="${isHost}">本机真机</button>
    </div>`;
  }

  function activityHostTelemetryView(w) {
    if (inSandboxLesson()) {
      return `<section class="lt-host-wrap lt-host-center scroll" data-lt-host-root="sandbox">
        <div class="lt-optin-card">
          <i class="lt-optin-icon">${safeIcon("lock", 24)}</i>
          <h3>课堂沙盒模式已锁定模拟进程</h3>
          <p>Mac 课堂练习与独立实战均使用确定性的模拟进程数据，确保步骤判定稳定一致。离开课堂后即可查看本机真实硬件状态。</p>
          <div class="lt-optin-actions">
            <button type="button" class="primary" data-do="actLiveMode:sim">返回模拟进程</button>
          </div>
        </div>
      </section>`;
    }

    if (!isTelemetryAllowed()) {
      const previewHint = !hasNativeBridge()
        ? `<small class="lt-optin-note">${safeIcon("info", 13)}当前为浏览器预览环境；在 Windows 版 MacDeck.exe 中开启后即可读取真实本机硬件遥测。</small>`
        : "";
      return `<section class="lt-host-wrap lt-host-center scroll" data-lt-host-root="optin">
        <div class="lt-optin-card">
          <i class="lt-optin-icon">${safeIcon("activity", 24)}</i>
          <h3>开启本机真机只读遥测</h3>
          <p>实时映射当前 Windows 电脑的 CPU 内核/用户负载、物理内存压力、网络实时吞吐、电池状态与 C:\\ 磁盘空间。全程仅只读采集、数据不离开本机，进入课堂练习时自动暂停。</p>
          <div class="lt-optin-actions">
            <button type="button" class="primary" data-do="actLiveEnable">${safeIcon("play", 14)}开启本机只读遥测</button>
            <button type="button" class="soft" data-do="actLiveMode:sim">返回模拟进程</button>
          </div>
          ${previewHint}
        </div>
      </section>`;
    }

    const sample = readHostSample();
    if (!sample) {
      return `<section class="lt-host-wrap lt-host-center scroll" data-lt-host-root="waiting">
        <div class="lt-optin-card">
          <i class="lt-optin-icon">${safeIcon("activity", 24)}</i>
          <h3>${hasNativeBridge() ? "正在连接本机硬件遥测…" : "等待本机遥测数据"}</h3>
          <p>${hasNativeBridge()
            ? "已启动 Windows 只读硬件采样，首次采样通常在 1.5 秒内返回。"
            : "当前未检测到 Windows 宿主桥接（浏览器预览模式）。在 Windows 版 MacDeck.exe 中运行将自动显示本机实时硬件数据。"}</p>
          <div class="lt-optin-actions">
            <button type="button" class="soft" data-do="actLivePoll">${safeIcon("rotate-cw", 14)}立即采样</button>
            <button type="button" class="soft" data-do="actLiveMode:sim">返回模拟进程</button>
          </div>
        </div>
      </section>`;
    }

    return `<section class="lt-host-wrap lt-host-dash scroll" data-lt-host-root="live">${renderDashboardInner(sample)}</section>`;
  }

  function findActivityWin(w) {
    if (w?.app === "activity") return w;
    if (typeof front !== "undefined" && front?.app === "activity") return front;
    if (typeof wins !== "undefined" && wins) {
      for (const win of wins.values()) {
        if (win.app === "activity") return win;
      }
    }
    return null;
  }

  function redrawSettingsWindows() {
    if (typeof refreshSettings === "function") {
      try { refreshSettings(); return; } catch { /* ignore */ }
    }
    if (typeof wins !== "undefined" && wins && typeof draw === "function") {
      for (const win of wins.values()) {
        if (win.app === "settings") draw(win);
      }
    }
  }

  function redrawActivityWindows() {
    if (typeof wins !== "undefined" && wins && typeof draw === "function") {
      for (const win of wins.values()) {
        if (win.app === "activity") draw(win);
      }
    }
  }

  function updateHostTelemetryDom(incomingSample = null) {
    if (!isTelemetryAllowed()) return;
    const sample = incomingSample || readHostSample();
    if (!sample) return;

    if (typeof wins !== "undefined" && wins) {
      for (const win of wins.values()) {
        if (win.app === "activity" && win.state?.hostMode && win.el) {
          const root = win.el.querySelector("[data-lt-host-root]");
          if (root) {
            const prevScroll = root.scrollTop;
            if (root.dataset.ltHostRoot !== "live") {
              root.dataset.ltHostRoot = "live";
              root.className = "lt-host-wrap lt-host-dash scroll";
            }
            root.innerHTML = renderDashboardInner(sample);
            root.scrollTop = prevScroll;
          }
        } else if (win.app === "settings" && win.el) {
          const diskSlot = win.el.querySelector("[data-lt-host-disk]");
          if (diskSlot) {
            const fresh = storageHostDiskCard();
            if (fresh) diskSlot.outerHTML = fresh;
          }
        }
      }
    }
  }

  function activityLiveCommand(action, arg, w) {
    const aw = findActivityWin(w);
    switch (action) {
      case "actLiveMode": {
        if (arg === "host") {
          if (inSandboxLesson()) {
            if (typeof toast === "function") toast("课堂练习模式使用稳定模拟进程，暂不切换本机遥测。");
            return true;
          }
          if (aw) aw.state.hostMode = true;
          if (isTelemetryAllowed()) {
            if (typeof syncHostBridge === "function") syncHostBridge();
            if (hasNativeBridge()) native.postMessage("telemetry|poll");
          }
          if (aw && typeof draw === "function") draw(aw);
          emitSignal("activityHostMode", "host");
          return true;
        }
        if (arg === "sim") {
          if (aw) aw.state.hostMode = false;
          if (aw && typeof draw === "function") draw(aw);
          emitSignal("activityHostMode", "sim");
          return true;
        }
        return false;
      }

      case "actLiveEnable": {
        if (inSandboxLesson()) {
          if (typeof toast === "function") toast("课堂练习期间暂不支持开启本机遥测。");
          return true;
        }
        if (typeof data !== "undefined" && data?.prefs) {
          data.prefs.realTelemetry = true;
          if (typeof save === "function") save();
        }
        if (aw) aw.state.hostMode = true;
        if (typeof syncHostBridge === "function") {
          syncHostBridge();
        } else if (hasNativeBridge()) {
          native.postMessage("telemetry|start");
          native.postMessage("telemetry|poll");
        }
        redrawActivityWindows();
        redrawSettingsWindows();
        if (typeof toast === "function") toast("已开启本机只读硬件遥测");
        emitSignal("realTelemetry", true);
        return true;
      }

      case "actLiveDisable": {
        if (typeof data !== "undefined" && data?.prefs) {
          data.prefs.realTelemetry = false;
          if (typeof save === "function") save();
        }
        if (typeof syncHostBridge === "function") {
          syncHostBridge();
        } else if (hasNativeBridge()) {
          native.postMessage("telemetry|stop");
        }
        redrawActivityWindows();
        redrawSettingsWindows();
        if (typeof toast === "function") toast("已暂停本机只读硬件遥测");
        emitSignal("realTelemetry", false);
        return true;
      }

      case "actLivePoll": {
        if (isTelemetryAllowed() && hasNativeBridge()) {
          native.postMessage("telemetry|poll");
        }
        updateHostTelemetryDom();
        return true;
      }

      case "actLiveRefresh": {
        updateHostTelemetryDom();
        return true;
      }

      default:
        return false;
    }
  }

  // =====================================================================
  // Part 3: Storage Manager — 本机 Windows 磁盘总览 Card (Read-Only)
  // =====================================================================

  function storageHostDiskCard() {
    if (!isTelemetryAllowed()) return "";
    const sample = readHostSample();
    const disk = sample?.disk;
    if (!disk || !Number.isFinite(disk.totalBytes) || disk.totalBytes <= 0) return "";

    const driveLabel = disk.drive.endsWith("\\") ? disk.drive : disk.drive + "\\";
    const usedBytes = Math.max(0, disk.usedBytes);
    const freeBytes = Math.max(0, disk.freeBytes);
    const totalBytes = disk.totalBytes;
    const usedPct = safeClamp((usedBytes / totalBytes) * 100, 0, 100);
    const tone = usedPct >= 92 ? "red" : usedPct >= 80 ? "yellow" : "blue";

    return `<section class="lt-host-disk-card" data-lt-host-disk="1" aria-label="本机 Windows 磁盘总览">
      <div class="lt-disk-head">
        <div class="lt-disk-title">
          <i class="lt-disk-icon">${safeIcon("hard-drive", 18)}</i>
          <div>
            <b>本机 Windows 磁盘总览 (${safeEsc(driveLabel)}) <em class="lt-ro-badge">本机 Windows 系统盘 · 只读</em></b>
            <small>可用 ${safeEsc(fmtGB(freeBytes))} · 已占用 ${usedPct.toFixed(1)}%</small>
          </div>
        </div>
        <span class="lt-disk-cap">已用 ${safeEsc(fmtGB(usedBytes))} / 共 ${safeEsc(fmtGB(totalBytes))}</span>
      </div>
      <div class="lt-disk-bar" role="img" aria-label="Windows 系统盘 ${safeEsc(driveLabel)} 已用 ${usedPct.toFixed(1)}%">
        <i class="lt-disk-fill lt-bar-${tone}" style="width:${safeClamp(usedPct, 1.5, 100).toFixed(1)}%"></i>
      </div>
      <div class="lt-disk-foot">
        <span>已用：<b>${safeEsc(fmtGB(usedBytes))}</b></span>
        <span>可用：<b>${safeEsc(fmtGB(freeBytes))}</b></span>
        <span>总容量：<b>${safeEsc(fmtGB(totalBytes))}</b></span>
        <span class="lt-disk-ro-note">${safeIcon("circle-check", 12)}只读硬件映射，不写入本机磁盘</span>
      </div>
    </section>`;
  }

  // =====================================================================
  // Event Subscriptions (Live Updates Without Stealing Focus)
  // =====================================================================

  function onTelemetryEvent(ev) {
    let norm = null;
    if (ev?.detail && typeof ev.detail === "object") {
      norm = extractNormalizedSample(ev.detail);
      if (norm) syncHistoryFromSource(norm);
    }
    updateHostTelemetryDom(norm);
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("telemetry", onTelemetryEvent);
    window.addEventListener("macdeck:telemetry", onTelemetryEvent);
  }
  if (typeof native !== "undefined" && typeof native?.addEventListener === "function") {
    native.addEventListener("message", ev => {
      if (typeof getHostTelemetry === "function") return;
      const msg = ev?.data;
      if (typeof msg !== "string" || !msg.startsWith("telemetry|")) return;
      const rawJson = msg.slice("telemetry|".length);
      queueMicrotask(() => {
        try {
          const parsed = JSON.parse(rawJson);
          const norm = extractNormalizedSample(parsed);
          if (norm) syncHistoryFromSource(norm);
        } catch { /* ignore malformed payload */ }
        updateHostTelemetryDom();
      });
    });
  }

  return {
    terminalLiveMatch,
    terminalLiveHelp,
    terminalRunLive,
    activityHostToggleBar,
    activityHostTelemetryView,
    activityLiveCommand,
    storageHostDiskCard
  };
})();

function terminalLiveMatch(cmd) { return _liveTools.terminalLiveMatch(cmd); }
function terminalLiveHelp() { return _liveTools.terminalLiveHelp(); }
function terminalRunLive(cmd, args, ctx) { return _liveTools.terminalRunLive(cmd, args, ctx); }
function activityHostToggleBar(w) { return _liveTools.activityHostToggleBar(w); }
function activityHostTelemetryView(w) { return _liveTools.activityHostTelemetryView(w); }
function activityLiveCommand(action, arg, w) { return _liveTools.activityLiveCommand(action, arg, w); }
function storageHostDiskCard() { return _liveTools.storageHostDiskCard(); }
