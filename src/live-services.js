"use strict";

const liveDefaultPrefs = {
  liveNetwork: false,
  realTelemetry: false,
  realClipboard: false,
  liveSpotSearch: true,
  safariLiveDefault: true,
  searchEngine: "bing",
  tempUnit: "C"
};

const _liveCore = (() => {
  const SETUP_DONE_KEY = "macdeck-setup-done";
  const STORAGE_KEY = "mac-training-v1";
  const HISTORY_LIMIT = 40;
  const MAX_CLIP_LEN = 65536;

  const GREETINGS = [
    { word: "你好", lang: "zh-CN" },
    { word: "Hello", lang: "en" },
    { word: "こんにちは", lang: "ja" },
    { word: "Bonjour", lang: "fr" }
  ];

  const SEARCH_ENGINES = [
    ["bing", "必应 (Bing)"],
    ["duckduckgo", "DuckDuckGo"],
    ["baidu", "百度 (Baidu)"],
    ["google", "Google"]
  ];

  const VALID_ENGINES = new Set(SEARCH_ENGINES.map(([k]) => k));
  const TOGGLE_KEYS = new Set([
    "liveNetwork",
    "safariLiveDefault",
    "liveSpotSearch",
    "realTelemetry",
    "realClipboard"
  ]);

  let reqSeq = 0;
  const pendingRequests = new Map();
  let attachedNative = null;

  let bridgeTelemetryOn = false;
  let bridgeClipOn = false;
  let latestTelemetry = null;
  const telemetryHistory = [];
  let lastBatterySig = "";
  let lastHostClip = "";
  let topicsRegistered = false;

  const selfTestState = {
    status: "idle", // idle | testing | ok | preview | classroom | error
    latencyMs: 0,
    target: "",
    detail: "",
    checkedAt: 0
  };

  let wizardState = null;
  let greetingTimer = null;
  let shadeObserver = null;

  function getNative() {
    if (typeof native !== "undefined" && native) return native;
    if (typeof window !== "undefined" && window.chrome?.webview) return window.chrome.webview;
    return null;
  }

  function isNative() {
    const host = getNative();
    return !!(host && typeof host.addEventListener === "function");
  }

  function ensurePrefs() {
    if (typeof data === "undefined" || !data) return { ...liveDefaultPrefs };
    data.prefs ??= {};
    for (const [k, v] of Object.entries(liveDefaultPrefs)) {
      if (data.prefs[k] === undefined) data.prefs[k] = v;
    }
    return data.prefs;
  }

  function isClassroomOrChallenge() {
    if (typeof training !== "undefined" && training) return true;
    if (typeof challengeActive === "function" && challengeActive()) return true;
    return false;
  }

  function liveAllowed() {
    if (isClassroomOrChallenge()) return false;
    return !!ensurePrefs().liveNetwork;
  }

  function telemetryAllowed() {
    if (isClassroomOrChallenge()) return false;
    return !!ensurePrefs().realTelemetry;
  }

  function clipboardBridgeAllowed() {
    if (isClassroomOrChallenge()) return false;
    return !!ensurePrefs().realClipboard;
  }

  function clampNum(n, min, max) {
    const v = Number(n);
    if (!Number.isFinite(v)) return min;
    return Math.max(min, Math.min(max, v));
  }

  function isPlainObject(v) {
    return !!v && typeof v === "object" && !Array.isArray(v);
  }

  function fmtGB(bytes) {
    const n = Number(bytes);
    if (!Number.isFinite(n) || n <= 0) return "0.0";
    return (n / (1024 ** 3)).toFixed(1);
  }

  function fmtRate(bps) {
    const n = Number(bps);
    if (!Number.isFinite(n) || n <= 0) return "0 B/s";
    if (n < 1024) return Math.round(n) + " B/s";
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB/s";
    return (n / (1024 * 1024)).toFixed(2) + " MB/s";
  }

  function emitSignal(name, a, b) {
    if (typeof signal === "function") signal(name, a, b);
  }

  function notifyToast(msg) {
    if (typeof toast === "function") toast(msg);
  }

  function saveState() {
    if (typeof save === "function") save();
  }

  function refreshSettingsViews() {
    if (typeof refreshSettings === "function") {
      refreshSettings();
      return;
    }
    if (typeof wins !== "undefined" && typeof draw === "function") {
      for (const w of wins.values()) {
        if (w.app === "settings") draw(w);
      }
    }
  }

  function setOnlineWebIfAllowed() {
    if (liveAllowed() && typeof onlineWeb !== "undefined") {
      try {
        onlineWeb = true;
      } catch {}
    }
  }

  function cancelPendingRequests(reason) {
    for (const [id, entry] of pendingRequests) {
      clearTimeout(entry.timer);
      pendingRequests.delete(id);
      entry.resolve({ ok: false, offline: true, error: reason });
    }
  }

  function normalizeTelemetry(raw) {
    if (!isPlainObject(raw)) return null;
    const b = isPlainObject(raw.battery)
      ? {
          hasBattery: !!raw.battery.hasBattery,
          percent: Math.round(clampNum(raw.battery.percent, 0, 100)),
          charging: !!raw.battery.charging,
          acOnline: !!raw.battery.acOnline,
          lifeSeconds: Number.isFinite(Number(raw.battery.lifeSeconds))
            ? Math.round(Number(raw.battery.lifeSeconds))
            : -1
        }
      : null;

    const c = isPlainObject(raw.cpu)
      ? {
          percent: Number(clampNum(raw.cpu.percent, 0, 100).toFixed(1)),
          kernelPercent: Number(clampNum(raw.cpu.kernelPercent, 0, 100).toFixed(1)),
          userPercent: Number(clampNum(raw.cpu.userPercent, 0, 100).toFixed(1)),
          cores: Math.max(0, Math.round(Number(raw.cpu.cores) || 0))
        }
      : null;

    const m = isPlainObject(raw.memory)
      ? {
          totalBytes: Math.max(0, Number(raw.memory.totalBytes) || 0),
          usedBytes: Math.max(0, Number(raw.memory.usedBytes) || 0),
          availBytes: Math.max(0, Number(raw.memory.availBytes) || 0),
          loadPercent: Math.round(clampNum(raw.memory.loadPercent, 0, 100))
        }
      : null;

    const n = isPlainObject(raw.network)
      ? {
          rxBps: Math.max(0, Number(raw.network.rxBps) || 0),
          txBps: Math.max(0, Number(raw.network.txBps) || 0),
          rxTotal: Math.max(0, Number(raw.network.rxTotal) || 0),
          txTotal: Math.max(0, Number(raw.network.txTotal) || 0)
        }
      : null;

    const d = isPlainObject(raw.disk)
      ? {
          drive: String(raw.disk.drive || "C:"),
          totalBytes: Math.max(0, Number(raw.disk.totalBytes) || 0),
          usedBytes: Math.max(0, Number(raw.disk.usedBytes) || 0),
          freeBytes: Math.max(0, Number(raw.disk.freeBytes) || 0)
        }
      : null;

    return { battery: b, cpu: c, memory: m, network: n, disk: d, ts: Date.now() };
  }

  function patchLiveTelemetryUI() {
    if (typeof document === "undefined" || document.hidden || typeof wins === "undefined") return;
    for (const w of wins.values()) {
      if (w.app !== "settings" || w.state?.page !== "live" || !w.el || !w.el.isConnected || w.el.hidden) continue;
      if (typeof visible === "function" && !visible(w)) continue;
      const box = w.el.querySelector("[data-live-telemetry-box]");
      if (!box || box.hidden) continue;
      const html = renderTelemetryBody();
      if (box.innerHTML !== html) box.innerHTML = html;
    }
  }

  function patchSelfTestUI() {
    if (typeof document === "undefined" || typeof wins === "undefined") return;
    for (const w of wins.values()) {
      if (w.app !== "settings" || w.state?.page !== "live" || !w.el || !w.el.isConnected || w.el.hidden) continue;
      const box = w.el.querySelector("[data-live-selftest-box]");
      if (box && !box.hidden) {
        const html = renderSelfTestResult();
        if (box.innerHTML !== html) box.innerHTML = html;
      }
      const btn = w.el.querySelector('[data-do="liveSelfTest"]');
      if (btn) btn.disabled = selfTestState.status === "testing" || isClassroomOrChallenge();
    }
  }

  function handleTelemetrySample(jsonStr) {
    if (isClassroomOrChallenge()) return;
    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch {
      return;
    }
    const sample = normalizeTelemetry(parsed);
    if (!sample) return;
    latestTelemetry = sample;

    const diskPct =
      sample.disk && sample.disk.totalBytes > 0
        ? Math.round((sample.disk.usedBytes / sample.disk.totalBytes) * 100)
        : null;

    telemetryHistory.push({
      cpu: sample.cpu ? sample.cpu.percent : 0,
      cpuKernel: sample.cpu ? sample.cpu.kernelPercent : 0,
      cpuUser: sample.cpu ? sample.cpu.userPercent : 0,
      mem: sample.memory ? sample.memory.loadPercent : 0,
      netRx: sample.network ? sample.network.rxBps : 0,
      netTx: sample.network ? sample.network.txBps : 0,
      battery: sample.battery && sample.battery.hasBattery ? sample.battery.percent : null,
      disk: diskPct,
      ts: sample.ts
    });
    if (telemetryHistory.length > HISTORY_LIMIT) {
      telemetryHistory.splice(0, telemetryHistory.length - HISTORY_LIMIT);
    }

    patchLiveTelemetryUI();

    const bat = liveHostBattery();
    const batSig = bat ? `${bat.percent}|${bat.charging ? 1 : 0}` : "sim";
    if ((typeof document === "undefined" || !document.hidden) && batSig !== lastBatterySig) {
      lastBatterySig = batSig;
      if (typeof drawBar === "function") drawBar();
    }

    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      try {
        const Ev = typeof CustomEvent === "function" ? CustomEvent : null;
        if (Ev) window.dispatchEvent(new Ev("macdeck:telemetry", { detail: getHostTelemetry() }));
      } catch {}
    }
  }

  function handleHostClipboard(text) {
    if (!clipboardBridgeAllowed()) return;
    if (typeof text !== "string" || !text) return;
    const safeText = text.length > MAX_CLIP_LEN ? text.slice(0, MAX_CLIP_LEN) : text;
    if (safeText === lastHostClip) return;
    if (
      typeof clipboardHistory !== "undefined" &&
      Array.isArray(clipboardHistory) &&
      clipboardHistory[0]?.text === safeText
    ) {
      lastHostClip = safeText;
      return;
    }
    lastHostClip = safeText;
    if (typeof recordClip === "function") {
      recordClip({ text: safeText, fromHost: true });
    }
  }

  function handleLiveResponse(raw) {
    const p1 = raw.indexOf("|", 5);
    if (p1 < 0) return;
    const reqId = raw.slice(5, p1);
    const p2 = raw.indexOf("|", p1 + 1);
    if (p2 < 0) return;
    const status = raw.slice(p1 + 1, p2);
    const body = raw.slice(p2 + 1);

    const pending = pendingRequests.get(reqId);
    if (!pending) return;
    clearTimeout(pending.timer);
    pendingRequests.delete(reqId);

    if (status === "ok") {
      try {
        const parsed = body ? JSON.parse(body) : {};
        if (isPlainObject(parsed)) {
          pending.resolve({ ...parsed, ok: true, data: parsed });
        } else {
          pending.resolve({ ok: true, data: parsed });
        }
      } catch {
        pending.resolve({ ok: true, data: body, raw: body });
      }
    } else {
      pending.resolve({ ok: false, error: body || "实时联网请求失败。" });
    }
  }

  function handleNativeMessage(event) {
    const raw = typeof event === "string" ? event : event?.data;
    if (typeof raw !== "string") return;
    if (raw.startsWith("live|")) {
      handleLiveResponse(raw);
    } else if (raw.startsWith("telemetry|")) {
      handleTelemetrySample(raw.slice(10));
    } else if (raw.startsWith("clip|value|")) {
      handleHostClipboard(raw.slice(11));
    }
  }

  function ensureNativeListener() {
    const host = getNative();
    if (host && typeof host.addEventListener === "function" && attachedNative !== host) {
      host.addEventListener("message", handleNativeMessage);
      attachedNative = host;
    }
    return host;
  }

  function sendLiveFrame(op, payload = "", timeoutMs = 15000) {
    const host = ensureNativeListener();
    if (!host || typeof host.addEventListener !== "function" || typeof host.postMessage !== "function") {
      return Promise.resolve({
        ok: false,
        offline: true,
        error: "当前在浏览器预览模式下运行，真联网需使用 Windows 版 MacDeck.exe。"
      });
    }
    const reqId = "lr" + (++reqSeq) + "_" + Math.random().toString(36).slice(2, 7);
    const ms = Math.max(500, Math.min(Number(timeoutMs) || 15000, 60000));
    const payloadStr =
      payload == null
        ? ""
        : typeof payload === "string"
        ? payload
        : JSON.stringify(payload);

    return new Promise(resolve => {
      const timer = setTimeout(() => {
        if (!pendingRequests.has(reqId)) return;
        pendingRequests.delete(reqId);
        resolve({ ok: false, timeout: true, error: "网络请求超时，请检查本机网络连接后重试。" });
      }, ms);
      pendingRequests.set(reqId, { resolve, timer, op, startedAt: Date.now() });
      try {
        host.postMessage(`live|${reqId}|${op}|${payloadStr}`);
      } catch {
        clearTimeout(timer);
        pendingRequests.delete(reqId);
        resolve({ ok: false, error: "发送原生联网消息失败。" });
      }
    });
  }

  function liveRequest(op, payload = "", timeoutMs = 15000) {
    if (isClassroomOrChallenge()) {
      return Promise.resolve({
        ok: false,
        offline: true,
        classroom: true,
        error: "当前处于课堂练习或独立实战沙盒，实时联网已暂停。"
      });
    }
    if (op !== "selftest" && !liveAllowed()) {
      return Promise.resolve({
        ok: false,
        offline: true,
        error: "实时联网仿真尚未开启。请在「系统设置 → 实时联网与硬件」中开启。"
      });
    }
    return sendLiveFrame(op, payload, timeoutMs);
  }

  function getHostTelemetry() {
    const supported = isNative();
    if (isClassroomOrChallenge()) {
      return {
        active: false,
        connected: false,
        supported,
        latest: null,
        history: [],
        battery: null,
        cpu: null,
        memory: null,
        network: null,
        disk: null,
        ts: 0
      };
    }
    const latest = latestTelemetry ? { ...latestTelemetry } : null;
    return {
      active: telemetryAllowed(),
      connected: !!latest,
      supported,
      latest,
      history: telemetryHistory.slice(),
      battery: latest?.battery || null,
      cpu: latest?.cpu || null,
      memory: latest?.memory || null,
      network: latest?.network || null,
      disk: latest?.disk || null,
      ts: latest?.ts || 0
    };
  }

  function liveHostBattery() {
    if (!telemetryAllowed()) return null;
    const b = latestTelemetry?.battery;
    if (!b || !b.hasBattery) return null;
    return {
      percent: b.percent,
      charging: !!b.charging,
      hasBattery: true,
      acOnline: !!b.acOnline,
      lifeSeconds: b.lifeSeconds
    };
  }

  function pushHostClipboard(text) {
    if (!clipboardBridgeAllowed()) return false;
    if (typeof text !== "string" || !text) return false;
    const host = ensureNativeListener();
    if (!host || typeof host.postMessage !== "function") return false;
    const safeText = text.length > MAX_CLIP_LEN ? text.slice(0, MAX_CLIP_LEN) : text;
    lastHostClip = safeText;
    try {
      host.postMessage("clip|write|" + safeText);
      return true;
    } catch {
      return false;
    }
  }

  function syncHostBridge() {
    const host = ensureNativeListener();
    if (isClassroomOrChallenge() && pendingRequests.size > 0) {
      cancelPendingRequests("已进入课堂或实战沙盒，实时联网请求已取消。");
    }

    const canNative = !!(host && typeof host.postMessage === "function");
    const wantTelemetry = telemetryAllowed() && canNative;
    const wantClip = clipboardBridgeAllowed() && canNative;

    if (!canNative) {
      bridgeTelemetryOn = false;
      bridgeClipOn = false;
      return;
    }

    if (wantTelemetry !== bridgeTelemetryOn) {
      bridgeTelemetryOn = wantTelemetry;
      try {
        host.postMessage(wantTelemetry ? "telemetry|start" : "telemetry|stop");
        if (wantTelemetry && !latestTelemetry) host.postMessage("telemetry|poll");
      } catch {}
    }

    if (wantClip !== bridgeClipOn) {
      bridgeClipOn = wantClip;
      try {
        host.postMessage(wantClip ? "telemetry|clipOn" : "telemetry|clipOff");
      } catch {}
    }

    const bat = liveHostBattery();
    const batSig = bat ? `${bat.percent}|${bat.charging ? 1 : 0}` : "sim";
    if ((typeof document === "undefined" || !document.hidden) && batSig !== lastBatterySig) {
      lastBatterySig = batSig;
      if (typeof drawBar === "function") drawBar();
    }
  }

  // ==================== Setup Assistant (macOS Tahoe 4-Step Wizard) ====================

  function stopWizardTimers() {
    if (greetingTimer) {
      clearInterval(greetingTimer);
      greetingTimer = null;
    }
    if (shadeObserver) {
      shadeObserver.disconnect();
      shadeObserver = null;
    }
  }

  function watchShadeClose() {
    if (typeof MutationObserver === "undefined" || typeof shade === "undefined" || !shade) return;
    if (shadeObserver) shadeObserver.disconnect();
    shadeObserver = new MutationObserver(() => {
      if (shade.hidden || (typeof modalType !== "undefined" && modalType !== "setup-assistant")) {
        const uncommitted = wizardState && !wizardState.committed;
        stopWizardTimers();
        wizardState = null;
        if (uncommitted && typeof applySettings === "function") {
          applySettings();
        }
      }
    });
    shadeObserver.observe(shade, { attributes: true, attributeFilter: ["hidden", "class"] });
  }

  function startGreetingCycle() {
    if (greetingTimer) {
      clearInterval(greetingTimer);
      greetingTimer = null;
    }
    if (!wizardState || wizardState.step !== 1) return;
    if (typeof document === "undefined" || typeof shade === "undefined") return;
    greetingTimer = setInterval(() => {
      if (
        !wizardState ||
        wizardState.step !== 1 ||
        (typeof modalType !== "undefined" && modalType !== "setup-assistant")
      ) {
        clearInterval(greetingTimer);
        greetingTimer = null;
        return;
      }
      if (document.hidden) return;
      wizardState.greetIndex = (wizardState.greetIndex + 1) % GREETINGS.length;
      const el = shade?.querySelector?.("[data-setup-greeting]");
      if (!el) return;
      const next = GREETINGS[wizardState.greetIndex];
      el.classList.remove("anim");
      // Force reflow so keyframe replays smoothly
      void el.offsetWidth;
      el.textContent = next.word;
      el.setAttribute("lang", next.lang);
      el.classList.add("anim");
    }, 2400);
  }

  function previewWizardTheme(theme) {
    if (typeof document === "undefined" || !document.body) return;
    const isDark =
      theme === "dark" ||
      (theme === "auto" &&
        typeof matchMedia === "function" &&
        matchMedia("(prefers-color-scheme:dark)").matches);
    document.body.classList.toggle("dark", isDark);
  }

  function renderSetupDots(step) {
    return `<div class="setup-dots" aria-label="设置步骤 ${step} / 4">
      ${[1, 2, 3, 4]
        .map(n => `<i class="${n === step ? "active" : n < step ? "done" : ""}"></i>`)
        .join("")}
    </div>`;
  }

  function renderSetupStep(s) {
    const g = GREETINGS[s.greetIndex % GREETINGS.length];
    if (s.step === 1) {
      return `
        <div class="setup-stage setup-hello">
          <div class="setup-hello-word anim" data-setup-greeting lang="${g.lang}" aria-live="polite">${g.word}</div>
          <div class="setup-icon-halo">${art("class", 78)}</div>
          <h2 class="setup-title">欢迎来到 MacDeck</h2>
          <p class="setup-tagline">欢迎来到 MacDeck — 在 Windows 上体验完整的 macOS Tahoe</p>
          <p class="setup-sub">只需 30 秒选择你的体验方式与外观偏好。所有设置随时可在「系统设置 → 实时联网与硬件」中调整。</p>
          <div class="setup-pills">
            <span>${icon("globe", 14)}联网仿真与网页应用</span>
            <span>${icon("graduation-cap", 14)}168 节互动课堂</span>
            <span>${icon("activity", 14)}本机硬件只读映射</span>
          </div>
        </div>`;
    }

    if (s.step === 2) {
      const livePicked = s.mode === "live";
      return `
        <div class="setup-stage">
          <h2 class="setup-title">选择体验模式</h2>
          <p class="setup-sub">你可以像真 Mac 一样联网使用，或保持纯离线练习。进入「Mac 课堂」与「独立实战」时，系统会自动切回 100% 确定性的离线沙盒。</p>
          <div class="setup-mode-grid">
            <button type="button" class="setup-mode-card" data-do="setupMode:live" aria-pressed="${livePicked}">
              <span class="setup-rec-badge">推荐</span>
              <i class="setup-card-icon live">${icon("globe", 22)}</i>
              <strong>联网仿真体验</strong>
              <p>开启安全公网桥接，解锁完整日常使用体验</p>
              <ul class="setup-card-list">
                <li>${icon("check", 13)}Safari 默认直连真实网页与在线搜索</li>
                <li>${icon("check", 13)}Spotlight 实时网页建议、天气与实时汇率</li>
                <li>${icon("check", 13)}终端 curl / ping / dig / speedtest 与网页应用</li>
              </ul>
            </button>
            <button type="button" class="setup-mode-card" data-do="setupMode:offline" aria-pressed="${!livePicked}">
              <i class="setup-card-icon offline">${icon("lock-keyhole", 22)}</i>
              <strong>纯离线练习模式</strong>
              <p>零网络请求，专注纯净的本地 macOS 练习空间</p>
              <ul class="setup-card-list">
                <li>${icon("check", 13)}完全离线运行，不发起任何外部网络连接</li>
                <li>${icon("check", 13)}完整 168 节互动课程与 16 个独立实战</li>
                <li>${icon("check", 13)}随时可在系统设置中一键开启实时联网</li>
              </ul>
            </button>
          </div>
          ${!isNative() ? `<div class="setup-hint">${icon("info", 14)}<span>当前为浏览器预览模式；保存偏好后，真实公网能力将在 Windows 版 MacDeck.exe 中生效。</span></div>` : ""}
        </div>`;
    }

    if (s.step === 3) {
      const themes = [
        ["light", "浅色"],
        ["dark", "深色"],
        ["auto", "自动"]
      ];
      return `
        <div class="setup-stage">
          <h2 class="setup-title">外观与 Windows 本机协作</h2>
          <p class="setup-sub">挑选你喜欢的界面外观，并按需开启只读硬件映射或剪贴板同步。</p>
          <div class="choices setup-theme-choices">
            ${themes
              .map(
                ([k, label]) =>
                  `<button type="button" data-do="setupTheme:${k}" class="${s.theme === k ? "picked" : ""}"><i class="sample ${k}"></i>${label}</button>`
              )
              .join("")}
          </div>
          <div class="setup-switch-group">
            <button type="button" class="setting-line setup-switch-line" data-do="setupToggle:realTelemetry" role="switch" aria-checked="${s.realTelemetry}">
              <span class="live-row-label">
                <i class="live-row-badge" style="background:#22ae62">${icon("activity", 15)}</i>
                <span>
                  <b>只读映射本机真实硬件状态（电量 / CPU / 内存 / 网速）</b>
                  <small>仅读取 Windows 状态并展示在电池、活动监视器与储存空间中，不修改任何系统设置。</small>
                </span>
              </span>
              <i class="switch"></i>
            </button>
            <button type="button" class="setting-line setup-switch-line" data-do="setupToggle:realClipboard" role="switch" aria-checked="${s.realClipboard}">
              <span class="live-row-label">
                <i class="live-row-badge" style="background:#7967e7">${icon("clipboard", 15)}</i>
                <span>
                  <b>与 Windows 双向同步系统剪贴板</b>
                  <small>在终端 pbcopy、计算器或桌面拷贝文字时与 Windows 剪贴板实时互通。</small>
                </span>
              </span>
              <i class="switch"></i>
            </button>
          </div>
        </div>`;
    }

    const themeName = { light: "浅色", dark: "深色", auto: "自动" }[s.theme] || "浅色";
    return `
      <div class="setup-stage setup-ready">
        <div class="setup-ready-badge">${icon("circle-check", 38)}</div>
        <h2 class="setup-title">一切准备就绪</h2>
        <p class="setup-sub">以下是你选择的 MacDeck 配置，点击下方按钮立即进入桌面。</p>
        <div class="setup-summary-grid">
          <div class="setup-summary-item">
            <small>体验模式</small>
            <strong>${icon(s.mode === "live" ? "globe" : "lock-keyhole", 15)}${s.mode === "live" ? "联网仿真体验" : "纯离线练习模式"}</strong>
          </div>
          <div class="setup-summary-item">
            <small>界面外观</small>
            <strong>${icon(s.theme === "dark" ? "moon" : s.theme === "auto" ? "contrast" : "sun", 15)}${themeName}</strong>
          </div>
          <div class="setup-summary-item">
            <small>本机硬件状态映射</small>
            <strong>${icon("activity", 15)}${s.realTelemetry ? "已开启（只读）" : "未开启（模拟数据）"}</strong>
          </div>
          <div class="setup-summary-item">
            <small>Windows 双向剪贴板</small>
            <strong>${icon("clipboard", 15)}${s.realClipboard ? "已开启" : "未开启"}</strong>
          </div>
        </div>
        <div class="setup-hint">
          ${icon("lock", 14)}
          <span>课堂保护始终生效：进入互动课程或独立实战后，联网桥接、硬件遥测与剪贴板同步将自动暂停。</span>
        </div>
      </div>`;
  }

  function renderSetupFooter(s) {
    if (s.step === 1) {
      return `
        ${button("setupSkip", "跳过设置助理", "", "稍后设置", "soft")}
        <span class="grow"></span>
        ${button("setupNext", "开始设置", "arrow-right", "开始设置", "primary setup-cta")}`;
    }
    if (s.step === 4) {
      return `
        ${button("setupPrev", "返回上一步", "chevron-left", "返回", "soft")}
        <span class="grow"></span>
        ${button("setupFinish", "进入 MacDeck 桌面", "circle-check", "进入 MacDeck 桌面", "primary setup-cta")}`;
    }
    return `
      ${button("setupPrev", "返回上一步", "chevron-left", "返回", "soft")}
      <span class="grow"></span>
      ${button("setupNext", "继续下一步", "chevron-right", "继续", "primary setup-cta")}`;
  }

  function renderWizard(animateEntry = false) {
    if (!wizardState || typeof overlay !== "function") return;
    const s = wizardState;
    const html = `
      <section class="setup-wizard glass${animateEntry ? " setup-enter" : ""}" role="dialog" aria-modal="true" aria-label="MacDeck 设置助理" data-setup-step="${s.step}">
        <header class="setup-top">
          <span class="setup-top-spacer"></span>
          ${renderSetupDots(s.step)}
          ${button("setupSkip", "关闭设置助理", "x", "", "tool setup-close")}
        </header>
        <div class="setup-body">${renderSetupStep(s)}</div>
        <footer class="setup-footer">${renderSetupFooter(s)}</footer>
      </section>`;
    overlay("setup-assistant", html);
    watchShadeClose();
    if (s.step === 1) startGreetingCycle();
    else if (greetingTimer) {
      clearInterval(greetingTimer);
      greetingTimer = null;
    }
  }

  function openSetupAssistant() {
    if (isClassroomOrChallenge()) {
      notifyToast("退出当前课程或实战后，即可运行设置助理。");
      return false;
    }
    const p = ensurePrefs();
    let alreadySetup = false;
    try {
      alreadySetup = !!localStorage.getItem(SETUP_DONE_KEY);
    } catch {}
    wizardState = {
      step: 1,
      greetIndex: 0,
      mode: p.liveNetwork ? "live" : alreadySetup ? "offline" : "live",
      theme: p.theme || "light",
      realTelemetry: !!p.realTelemetry,
      realClipboard: !!p.realClipboard,
      committed: false
    };
    renderWizard(true);
    emitSignal("setupOpen");
    return true;
  }

  function maybeShowSetupAssistant() {
    if (isClassroomOrChallenge()) return false;
    if (!isNative()) return false;
    try {
      if (localStorage.getItem(SETUP_DONE_KEY)) return false;
      if (localStorage.getItem(STORAGE_KEY)) return false;
    } catch {
      return false;
    }
    return openSetupAssistant();
  }

  function finishSetupAssistant() {
    if (!wizardState) return;
    const s = wizardState;
    s.committed = true;
    const p = ensurePrefs();
    if (s.mode === "live") {
      p.liveNetwork = true;
      p.safariLiveDefault = true;
      p.liveSpotSearch = true;
    } else {
      p.liveNetwork = false;
    }
    p.theme = s.theme;
    p.realTelemetry = !!s.realTelemetry;
    p.realClipboard = !!s.realClipboard;

    try {
      localStorage.setItem(SETUP_DONE_KEY, "1");
    } catch {}

    stopWizardTimers();
    wizardState = null;

    setOnlineWebIfAllowed();
    if (typeof closeModal === "function") closeModal();
    if (typeof applySettings === "function") applySettings();
    syncHostBridge();
    saveState();
    refreshSettingsViews();
    emitSignal("setupComplete", s.mode);
    notifyToast(s.mode === "live" ? "已开启联网仿真体验，欢迎进入 MacDeck" : "已进入 MacDeck 纯离线练习桌面");
  }

  function skipSetupAssistant() {
    const hadWizard = !!wizardState;
    if (wizardState) wizardState.committed = true;
    stopWizardTimers();
    wizardState = null;
    try {
      localStorage.setItem(SETUP_DONE_KEY, "1");
    } catch {}
    if (typeof closeModal === "function") closeModal();
    if (hadWizard && typeof applySettings === "function") applySettings();
  }

  // ==================== Settings Page: 实时联网与硬件 ====================

  function renderTelemetryBody() {
    const p = ensurePrefs();
    const inClass = isClassroomOrChallenge();
    const supported = isNative();

    if (inClass) {
      return `<div class="live-telemetry-empty">
        ${icon("lock", 20)}
        <div>
          <b>课堂沙盒保护已暂停本机遥测</b>
          <small>退出互动课程或独立实战后，将自动恢复你选择的本机硬件状态映射。</small>
        </div>
      </div>`;
    }

    if (!p.realTelemetry) {
      return `<div class="live-telemetry-empty">
        ${icon("activity", 22)}
        <div>
          <b>本机硬件只读遥测未开启</b>
          <small>开启后可在菜单栏电池、活动监视器「本机真机」标签与储存空间中只读查看当前 Windows 电脑的 CPU、内存、电池、网速与 C: 盘容量。关闭时零后台轮询。</small>
        </div>
        ${button("liveToggle:realTelemetry", "开启本机只读遥测", "activity", "立即开启", "soft")}
      </div>`;
    }

    if (!supported) {
      return `<div class="live-telemetry-empty">
        ${icon("monitor", 22)}
        <div>
          <b>浏览器预览模式</b>
          <small>本机硬件只读遥测开关已打开。在 Windows 桌面版 MacDeck.exe 中运行时，这里将实时显示 CPU、内存、电池、网络吞吐与 C: 系统盘数据。</small>
        </div>
      </div>`;
    }

    if (!latestTelemetry) {
      return `<div class="live-telemetry-empty">
        ${icon("rotate-cw", 20)}
        <div>
          <b>正在读取 Windows 本机硬件数据…</b>
          <small>采样周期为 1.5 秒，仅使用只读系统接口。</small>
        </div>
        ${button("livePollTelemetry", "立即采样", "rotate-cw", "立即采样", "soft")}
      </div>`;
    }

    const { cpu, memory, battery, network, disk } = latestTelemetry;
    const cpuPct = cpu ? cpu.percent : 0;
    const memPct = memory ? memory.loadPercent : 0;
    const diskPct = disk && disk.totalBytes > 0 ? Math.round((disk.usedBytes / disk.totalBytes) * 100) : 0;

    const batText = battery?.hasBattery
      ? `${battery.percent}%`
      : "交流电源";
    const batSub = battery?.hasBattery
      ? battery.charging
        ? "充电中 · 电源适配器"
        : battery.acOnline
        ? "已充满 · 电源适配器"
        : "正在使用电池"
      : "台式机或未检测到电池";

    return `
      <div class="live-metric-grid">
        <div class="live-metric-tile">
          <div class="live-metric-top"><span>${icon("activity", 14)}CPU</span><strong>${cpu ? cpuPct.toFixed(1) + "%" : "—"}</strong></div>
          <div class="live-metric-bar"><i class="cpu" style="width:${clampNum(cpuPct, 0, 100)}%"></i></div>
          <small>${cpu ? `${cpu.cores || "—"} 逻辑核心 · 内核 ${cpu.kernelPercent.toFixed(1)}%` : "暂无数据"}</small>
        </div>
        <div class="live-metric-tile">
          <div class="live-metric-top"><span>${icon("layers", 14)}内存</span><strong>${memory ? memPct + "%" : "—"}</strong></div>
          <div class="live-metric-bar"><i class="mem" style="width:${clampNum(memPct, 0, 100)}%"></i></div>
          <small>${memory ? `${fmtGB(memory.usedBytes)} / ${fmtGB(memory.totalBytes)} GB` : "暂无数据"}</small>
        </div>
        <div class="live-metric-tile">
          <div class="live-metric-top"><span>${icon(battery?.hasBattery ? "battery-full" : "battery", 14)}电源</span><strong>${esc(batText)}</strong></div>
          <div class="live-metric-bar"><i class="bat" style="width:${battery?.hasBattery ? clampNum(battery.percent, 0, 100) : 100}%"></i></div>
          <small>${esc(batSub)}</small>
        </div>
        <div class="live-metric-tile">
          <div class="live-metric-top"><span>${icon("arrow-down-up", 14)}网络吞吐</span><strong>${network ? fmtRate(network.rxBps) : "—"}</strong></div>
          <small class="live-net-sub">${network ? `下载 ${fmtRate(network.rxBps)} · 上传 ${fmtRate(network.txBps)}` : "暂无活动网卡"}</small>
        </div>
        <div class="live-metric-tile">
          <div class="live-metric-top"><span>${icon("hard-drive", 14)}${esc(disk?.drive || "C:")} 系统盘</span><strong>${disk && disk.totalBytes > 0 ? diskPct + "%" : "—"}</strong></div>
          <div class="live-metric-bar"><i class="disk" style="width:${clampNum(diskPct, 0, 100)}%"></i></div>
          <small>${disk && disk.totalBytes > 0 ? `已用 ${fmtGB(disk.usedBytes)} / ${fmtGB(disk.totalBytes)} GB · 可用 ${fmtGB(disk.freeBytes)} GB` : "暂无数据"}</small>
        </div>
      </div>
      <div class="live-telemetry-foot">
        <small>只读采集 · 每 1.5 秒刷新</small>
        <div class="live-telemetry-btns">
          ${button("livePollTelemetry", "刷新硬件采样", "rotate-cw", "刷新", "device-button")}
          ${button("liveOpenActivity", "在活动监视器中查看", "activity", "活动监视器…", "device-button")}
        </div>
      </div>`;
  }

  function renderSelfTestResult() {
    const s = selfTestState;
    if (s.status === "idle") return "";
    if (s.status === "testing") {
      return `<span class="live-test-pill checking spin">${icon("rotate-cw", 13)}正在检测公网连通性…</span>`;
    }
    if (s.status === "ok") {
      return `<span class="live-test-pill ok">${icon("circle-check", 13)}公网连通正常 · ${s.latencyMs} ms${s.detail ? " · " + esc(s.detail) : ""}</span>`;
    }
    if (s.status === "preview") {
      return `<span class="live-test-pill warn">${icon("info", 13)}${esc(s.detail || "当前为浏览器预览模式")}</span>`;
    }
    if (s.status === "classroom") {
      return `<span class="live-test-pill warn">${icon("lock", 13)}课堂沙盒模式下已暂停联网检测</span>`;
    }
    return `<span class="live-test-pill err">${icon("octagon-x", 13)}${esc(s.detail || "连通性测试未通过")}</span>`;
  }

  function liveSwitchRow(key, glyph, color, title, desc, disabled = false) {
    const checked = !!ensurePrefs()[key];
    return `<button type="button" class="setting-line live-switch-row" data-do="liveToggle:${key}" role="switch" aria-checked="${checked}"${disabled ? " disabled" : ""}>
      <span class="live-row-label">
        <i class="live-row-badge" style="background:${color}">${icon(glyph, 15)}</i>
        <span><b>${esc(title)}</b><small>${esc(desc)}</small></span>
      </span>
      <i class="switch"></i>
    </button>`;
  }

  function liveSettingsView() {
    const p = ensurePrefs();
    const inClass = isClassroomOrChallenge();
    const supported = isNative();

    let stateCls = "offline";
    let stateGlyph = "wifi-off";
    let stateLabel = "纯离线沙盒";
    let stateDesc = "所有联网与宿主桥接均处于关闭状态，零外部网络请求。";

    if (inClass) {
      stateCls = "classroom";
      stateGlyph = "lock";
      stateLabel = "课堂沙盒保护中";
      stateDesc = "当前处于互动课程或独立实战，所有实时联网、硬件遥测与剪贴板同步已自动暂停。";
    } else if (!supported) {
      stateCls = "preview";
      stateGlyph = "monitor";
      stateLabel = "浏览器预览模式";
      stateDesc = "偏好开关可正常预览与保存；真实公网桥接与本机硬件读取需使用 Windows 版 MacDeck.exe。";
    } else if (p.liveNetwork) {
      stateCls = "ok";
      stateGlyph = "circle-check";
      stateLabel = "联网仿真已开启";
      stateDesc = "已启用安全公网桥接，可在 Safari、天气、计算器汇率、Spotlight 与终端中使用实时网络。";
    }

    const engineOptions =
      typeof optionsMarkup === "function"
        ? optionsMarkup(SEARCH_ENGINES, p.searchEngine || "bing")
        : SEARCH_ENGINES.map(
            ([id, label]) =>
              `<option value="${id}" ${(p.searchEngine || "bing") === id ? "selected" : ""}>${esc(label)}</option>`
          ).join("");

    const tempUnit = p.tempUnit === "F" ? "F" : "C";

    return `
      <div class="live-hero">
        <div class="live-hero-head">
          <i class="live-hero-icon">${icon("globe", 22)}</i>
          <div class="live-hero-meta">
            <div class="live-hero-title">
              <h3>实时联网与硬件</h3>
              <span class="live-status-pill ${stateCls}">${icon(stateGlyph, 13)}${esc(stateLabel)}</span>
            </div>
            <small>${esc(stateDesc)}</small>
          </div>
        </div>
        <div class="live-security-strip">
          ${icon("lock-keyhole", 13)}
          <span>内置 SSRF 保护（自动拒绝内网与回环地址）· 硬件遥测严格只读 · 进入课堂 100% 自动隔离</span>
        </div>
      </div>

      <h3>联网仿真开关</h3>
      <div class="live-group">
        ${liveSwitchRow(
          "liveNetwork",
          "globe",
          "#0c8ce9",
          "实时联网仿真",
          "总开关：允许自由桌面中的天气、汇率、终端网络工具与网页应用访问公网。",
          inClass
        )}
        ${liveSwitchRow(
          "safariLiveDefault",
          "compass",
          "#2589ec",
          "Safari 默认直连真实网页",
          "在地址栏输入常见域名或关键词时，自动识别网址或使用所选搜索引擎。",
          inClass
        )}
        ${liveSwitchRow(
          "liveSpotSearch",
          "search",
          "#5856d6",
          "Spotlight 实时网页建议",
          "在聚焦搜索中补充在线百科建议与一键 Safari 网页搜索入口。",
          inClass
        )}
      </div>

      <h3>搜索与区域偏好</h3>
      <div class="live-group">
        <label class="setting-line live-control-line">
          <span class="live-row-label">
            <i class="live-row-badge" style="background:#31a5cf">${icon("search", 15)}</i>
            <span><b>默认搜索引擎</b><small>用于 Safari 地址栏与 Spotlight 快速网页搜索</small></span>
          </span>
          <select data-input="liveSearchEngine" aria-label="默认搜索引擎">${engineOptions}</select>
        </label>
        <div class="setting-line live-control-line">
          <span class="live-row-label">
            <i class="live-row-badge" style="background:#f28524">${icon("sun", 15)}</i>
            <span><b>温度单位</b><small>应用于「天气」应用与桌面天气小组件</small></span>
          </span>
          <div class="segments">
            ${button("liveTempUnit:C", "摄氏度 °C", "", "°C", tempUnit === "C" ? "selected" : "")}
            ${button("liveTempUnit:F", "华氏度 °F", "", "°F", tempUnit === "F" ? "selected" : "")}
          </div>
        </div>
      </div>

      <h3>本机 Windows 协作（可选）</h3>
      <div class="live-group">
        ${liveSwitchRow(
          "realTelemetry",
          "activity",
          "#22ae62",
          "本机真实硬件只读遥测",
          "每 1.5 秒只读采集 CPU、内存、电池、网速与 C: 系统盘，不修改任何 Windows 设置。",
          inClass
        )}
        ${liveSwitchRow(
          "realClipboard",
          "clipboard",
          "#7967e7",
          "Windows 双向剪贴板同步",
          "在 MacDeck 与 Windows 之间同步纯文本剪贴板，支持 pbcopy 与快捷键拷贝。",
          inClass
        )}
      </div>

      <h3>本机硬件实时预览</h3>
      <div class="live-telemetry-card" data-live-telemetry-box>${renderTelemetryBody()}</div>

      <div class="live-actions-card">
        <div class="live-actions-row">
          ${button("liveSelfTest", "测试联网连通性", "wifi", "测试联网连通性", "primary")}
          ${button("openSetupAssistant", "重新运行设置助理", "sliders-horizontal", "重新运行设置助理", "soft")}
        </div>
        <div class="live-selftest-row" data-live-selftest-box>${renderSelfTestResult()}</div>
      </div>`;
  }

  async function runLiveSelfTest() {
    if (isClassroomOrChallenge()) {
      Object.assign(selfTestState, { status: "classroom", latencyMs: 0, detail: "", checkedAt: Date.now() });
      patchSelfTestUI();
      return;
    }
    if (!isNative()) {
      Object.assign(selfTestState, {
        status: "preview",
        latencyMs: 0,
        detail: "浏览器预览模式无法发起原生检测，请使用 Windows 版 MacDeck.exe",
        checkedAt: Date.now()
      });
      patchSelfTestUI();
      return;
    }
    if (selfTestState.status === "testing") return;
    Object.assign(selfTestState, { status: "testing", latencyMs: 0, detail: "", checkedAt: Date.now() });
    patchSelfTestUI();

    const started = Date.now();
    let res = await sendLiveFrame("fetch", "HEAD|https://www.bing.com", 9000);
    let targetLabel = "bing.com";
    if (!res.ok) {
      res = await sendLiveFrame("ping", "1.1.1.1|1", 6000);
      targetLabel = "1.1.1.1";
    }
    const elapsed = Math.max(1, Math.round(res.ms || res.avgMs || Date.now() - started));

    if (res.ok) {
      const detail = res.status ? `HTTP ${res.status} · ${targetLabel}` : `ICMP · ${targetLabel}`;
      Object.assign(selfTestState, {
        status: "ok",
        latencyMs: elapsed,
        target: targetLabel,
        detail,
        checkedAt: Date.now()
      });
      emitSignal("liveSelfTest", "ok", elapsed);
    } else {
      Object.assign(selfTestState, {
        status: "error",
        latencyMs: elapsed,
        target: targetLabel,
        detail: res.error || "无法连接公网，请检查网络连接。",
        checkedAt: Date.now()
      });
      emitSignal("liveSelfTest", "error");
    }
    patchSelfTestUI();
  }

  function applyLivePref(key, value) {
    const p = ensurePrefs();
    if (p[key] === value) return;
    if (typeof updatePrefs === "function") {
      updatePrefs(key, value);
    } else {
      p[key] = value;
      saveState();
    }
    if (key === "liveNetwork" && value) {
      setOnlineWebIfAllowed();
    }
    syncHostBridge();
    refreshSettingsViews();
    if (key === "tempUnit" && typeof wins !== "undefined" && typeof draw === "function") {
      for (const w of wins.values()) {
        if (w.app === "weather") draw(w);
      }
      if (typeof drawWidgets === "function") drawWidgets();
    }
    if (key === "liveNetwork" && typeof wins !== "undefined" && typeof draw === "function") {
      for (const w of wins.values()) {
        if (w.app === "safari" || w.app === "weather" || w.app === "store") draw(w);
      }
    }
    emitSignal("livePref", key, value);
  }

  function liveSettingsCommand(action, arg, w, el) {
    switch (action) {
      case "openSetupAssistant":
        openSetupAssistant();
        return true;

      case "setupStep": {
        if (!wizardState) return true;
        const step = Math.max(1, Math.min(4, Number(arg) || 1));
        wizardState.step = step;
        renderWizard(false);
        return true;
      }

      case "setupPrev":
        if (!wizardState) return true;
        wizardState.step = Math.max(1, wizardState.step - 1);
        renderWizard(false);
        return true;

      case "setupNext":
        if (!wizardState) return true;
        wizardState.step = Math.min(4, wizardState.step + 1);
        renderWizard(false);
        return true;

      case "setupMode":
        if (!wizardState) return true;
        if (arg === "live" || arg === "offline") {
          wizardState.mode = arg;
          renderWizard(false);
        }
        return true;

      case "setupTheme":
        if (!wizardState) return true;
        if (["light", "dark", "auto"].includes(arg)) {
          wizardState.theme = arg;
          previewWizardTheme(arg);
          renderWizard(false);
        }
        return true;

      case "setupToggle":
        if (!wizardState) return true;
        if (arg === "realTelemetry" || arg === "realClipboard") {
          wizardState[arg] = !wizardState[arg];
          renderWizard(false);
        }
        return true;

      case "setupFinish":
        finishSetupAssistant();
        return true;

      case "setupSkip":
        skipSetupAssistant();
        return true;

      case "liveToggle": {
        if (!TOGGLE_KEYS.has(arg)) return true;
        if (isClassroomOrChallenge()) {
          notifyToast("当前处于课堂练习或实战沙盒，无法修改实时联网选项。");
          return true;
        }
        const next = !ensurePrefs()[arg];
        applyLivePref(arg, next);
        return true;
      }

      case "liveTempUnit":
        if (arg === "C" || arg === "F") {
          applyLivePref("tempUnit", arg);
        }
        return true;

      case "liveSelfTest":
        runLiveSelfTest();
        return true;

      case "livePollTelemetry": {
        const host = ensureNativeListener();
        if (telemetryAllowed() && host && typeof host.postMessage === "function") {
          try {
            host.postMessage("telemetry|poll");
          } catch {}
        }
        return true;
      }

      case "liveOpenActivity":
        if (typeof launch === "function") launch("activity");
        return true;

      default:
        return false;
    }
  }

  function liveSettingsInput(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input || "";
    const val = value !== undefined ? value : field?.value;
    if (key === "liveSearchEngine" || key === "searchEngine") {
      if (VALID_ENGINES.has(val)) {
        applyLivePref("searchEngine", val);
      }
      return true;
    }
    if (key === "liveTempUnit" || key === "tempUnit") {
      if (val === "C" || val === "F") {
        applyLivePref("tempUnit", val);
      }
      return true;
    }
    return false;
  }

  function registerLiveTopics() {
    if (topicsRegistered || typeof settingTopics === "undefined") return;
    topicsRegistered = true;
    // Deliberately avoids legacy rank-sensitive search terms across existing Settings tests.
    settingTopics.push(
      ["live", "实时联网与硬件", "live 联网 仿真 在线 公网 桥接 online", "liveToggle:liveNetwork"],
      ["live", "Safari 直连与搜索引擎", "bing duckduckgo baidu google 必应 百度 谷歌 搜索引擎 网页", "liveSearchEngine"],
      ["live", "Spotlight 在线建议", "聚焦 实时网页 建议 维基百科 wikipedia", "liveToggle:liveSpotSearch"],
      ["live", "本机硬件遥测", "telemetry cpu 内存 网速 硬件 只读 宿主 windows", "liveToggle:realTelemetry"],
      ["live", "Windows 剪贴板同步", "clipboard 双向 剪贴板 互通 拷贝 粘贴", "liveToggle:realClipboard"],
      ["live", "温度单位", "摄氏度 华氏度 天气 weather celsius fahrenheit", "liveTempUnit:C"],
      ["live", "设置助理", "setup assistant 向导 引导 首次设置", "openSetupAssistant"],
      ["live", "联网连通性测试", "selftest ping 延迟 测速 连通性", "liveSelfTest"]
    );
  }

  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) return;
      if (latestTelemetry) {
        patchLiveTelemetryUI();
        const bat = liveHostBattery();
        const batSig = bat ? `${bat.percent}|${bat.charging ? 1 : 0}` : "sim";
        if (batSig !== lastBatterySig) {
          lastBatterySig = batSig;
          if (typeof drawBar === "function") drawBar();
        }
      }
    });

    document.addEventListener(
      "keydown",
      e => {
        if (typeof modalType === "undefined" || modalType !== "setup-assistant" || !wizardState) return;
        if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
          if (e.target?.matches?.("button,input,select,textarea")) return;
          e.preventDefault();
          if (wizardState.step < 4) {
            wizardState.step++;
            renderWizard(false);
          } else {
            finishSetupAssistant();
          }
        }
      },
      true
    );
  }

  ensureNativeListener();

  return {
    liveAllowed,
    telemetryAllowed,
    clipboardBridgeAllowed,
    liveRequest,
    getHostTelemetry,
    liveHostBattery,
    pushHostClipboard,
    syncHostBridge,
    maybeShowSetupAssistant,
    openSetupAssistant,
    liveSettingsView,
    liveSettingsCommand,
    liveSettingsInput,
    registerLiveTopics
  };
})();

function liveAllowed() {
  return _liveCore.liveAllowed();
}
function telemetryAllowed() {
  return _liveCore.telemetryAllowed();
}
function clipboardBridgeAllowed() {
  return _liveCore.clipboardBridgeAllowed();
}
function liveRequest(op, payload, timeoutMs) {
  return _liveCore.liveRequest(op, payload, timeoutMs);
}
function getHostTelemetry() {
  return _liveCore.getHostTelemetry();
}
function liveHostBattery() {
  return _liveCore.liveHostBattery();
}
function pushHostClipboard(text) {
  return _liveCore.pushHostClipboard(text);
}
function syncHostBridge() {
  return _liveCore.syncHostBridge();
}
function maybeShowSetupAssistant() {
  return _liveCore.maybeShowSetupAssistant();
}
function openSetupAssistant() {
  return _liveCore.openSetupAssistant();
}
function liveSettingsView() {
  return _liveCore.liveSettingsView();
}
function liveSettingsCommand(action, arg, w, el) {
  return _liveCore.liveSettingsCommand(action, arg, w, el);
}
function liveSettingsInput(field, value, w) {
  return _liveCore.liveSettingsInput(field, value, w);
}
function registerLiveTopics() {
  return _liveCore.registerLiveTopics();
}

if (typeof settingTopics !== "undefined") registerLiveTopics();
