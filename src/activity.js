"use strict";

const _actPro = (() => {
  const TABS = [
    ["cpu", "CPU", "activity"],
    ["memory", "内存", "layers"],
    ["energy", "能耗", "battery-full"],
    ["disk", "磁盘", "hard-drive"],
    ["network", "网络", "wifi"]
  ];

  const SCOPES = [
    ["mine", "我的进程", "显示当前用户的应用与后台项"],
    ["all", "所有进程", "包含 macOS 系统守护进程"],
    ["windowed", "窗口进程", "仅显示当前打开了窗口的应用"]
  ];

  const COLUMNS = {
    cpu: [
      { key: "name", label: "进程名称", align: "left" },
      { key: "cpu", label: "% CPU", align: "right" },
      { key: "cpuTime", label: "CPU 时间", align: "right" },
      { key: "threads", label: "线程", align: "right" },
      { key: "pid", label: "PID", align: "right" },
      { key: "user", label: "用户", align: "left" }
    ],
    memory: [
      { key: "name", label: "进程名称", align: "left" },
      { key: "mem", label: "内存", align: "right" },
      { key: "threads", label: "线程", align: "right" },
      { key: "ports", label: "端口", align: "right" },
      { key: "pid", label: "PID", align: "right" },
      { key: "user", label: "用户", align: "left" }
    ],
    energy: [
      { key: "name", label: "进程名称", align: "left" },
      { key: "energy", label: "能耗影响", align: "right" },
      { key: "power12h", label: "12 小时功耗", align: "right" },
      { key: "appNap", label: "App 电能小憩", align: "center" },
      { key: "preventSleep", label: "阻止睡眠", align: "center" },
      { key: "pid", label: "PID", align: "right" }
    ],
    disk: [
      { key: "name", label: "进程名称", align: "left" },
      { key: "diskWrite", label: "写入字节", align: "right" },
      { key: "diskRead", label: "读取字节", align: "right" },
      { key: "pid", label: "PID", align: "right" },
      { key: "user", label: "用户", align: "left" }
    ],
    network: [
      { key: "name", label: "进程名称", align: "left" },
      { key: "netSent", label: "发送字节", align: "right" },
      { key: "netRecv", label: "接收字节", align: "right" },
      { key: "packets", label: "数据包", align: "right" },
      { key: "pid", label: "PID", align: "right" },
      { key: "user", label: "用户", align: "left" }
    ]
  };

  const DEFAULT_SORT = {
    cpu: { col: "cpu", dir: -1 },
    memory: { col: "mem", dir: -1 },
    energy: { col: "energy", dir: -1 },
    disk: { col: "diskWrite", dir: -1 },
    network: { col: "netRecv", dir: -1 }
  };

  // Verified symbols.svg glyphs allowed for helper badges
  const SAFE_GLYPHS = new Set([
    "activity", "audio-lines", "battery", "battery-full", "camera", "cloud",
    "cloud-download", "code", "database-backup", "dock", "file", "files",
    "folder", "globe", "hard-drive", "history", "info", "layers", "lock",
    "lock-keyhole", "monitor", "music", "radio", "search", "settings",
    "settings-2", "terminal", "volume-2", "wifi", "wrench"
  ]);

  // Baseline telemetry profiles for simulated macOS apps
  const APP_PROFILES = {
    finder: { pid: 342, cpu: 1.3, mem: 148, threads: 11, ports: 312, diskR: 48, diskW: 16, net: 2, bundle: "/System/Library/CoreServices/Finder.app/Contents/MacOS/Finder", respawn: true },
    safari: { pid: 486, cpu: 3.4, mem: 318, threads: 24, ports: 620, diskR: 62, diskW: 34, net: 86, bundle: "/System/Volumes/Preboot/Cryptexes/App/System/Applications/Safari.app/Contents/MacOS/Safari" },
    activity: { pid: 612, cpu: 2.6, mem: 114, threads: 10, ports: 245, diskR: 12, diskW: 4, net: 0, bundle: "/System/Applications/Utilities/Activity Monitor.app/Contents/MacOS/Activity Monitor" },
    terminal: { pid: 528, cpu: 0.9, mem: 74, threads: 7, ports: 142, diskR: 18, diskW: 9, net: 4, bundle: "/System/Applications/Utilities/Terminal.app/Contents/MacOS/Terminal" },
    notes: { pid: 415, cpu: 0.8, mem: 96, threads: 9, ports: 198, diskR: 14, diskW: 11, net: 6, bundle: "/System/Applications/Notes.app/Contents/MacOS/Notes" },
    mail: { pid: 428, cpu: 0.9, mem: 132, threads: 13, ports: 274, diskR: 26, diskW: 15, net: 28, bundle: "/System/Applications/Mail.app/Contents/MacOS/Mail" },
    messages: { pid: 441, cpu: 0.6, mem: 108, threads: 10, ports: 236, diskR: 14, diskW: 8, net: 18, bundle: "/System/Applications/Messages.app/Contents/MacOS/Messages" },
    photos: { pid: 462, cpu: 1.9, mem: 264, threads: 16, ports: 340, diskR: 92, diskW: 24, net: 14, bundle: "/System/Applications/Photos.app/Contents/MacOS/Photos" },
    preview: { pid: 473, cpu: 1.1, mem: 162, threads: 10, ports: 215, diskR: 54, diskW: 14, net: 0, bundle: "/System/Applications/Preview.app/Contents/MacOS/Preview" },
    text: { pid: 494, cpu: 0.7, mem: 82, threads: 7, ports: 168, diskR: 16, diskW: 12, net: 0, bundle: "/System/Applications/TextEdit.app/Contents/MacOS/TextEdit" },
    calendar: { pid: 451, cpu: 0.5, mem: 92, threads: 8, ports: 184, diskR: 11, diskW: 5, net: 7, bundle: "/System/Applications/Calendar.app/Contents/MacOS/Calendar" },
    reminders: { pid: 458, cpu: 0.4, mem: 78, threads: 7, ports: 166, diskR: 8, diskW: 4, net: 5, bundle: "/System/Applications/Reminders.app/Contents/MacOS/Reminders" },
    music: { pid: 506, cpu: 1.2, mem: 188, threads: 15, ports: 326, diskR: 44, diskW: 10, net: 22, bundle: "/System/Applications/Music.app/Contents/MacOS/Music" },
    settings: { pid: 519, cpu: 1.0, mem: 124, threads: 11, ports: 256, diskR: 22, diskW: 9, net: 3, bundle: "/System/Applications/System Settings.app/Contents/MacOS/System Settings" },
    calculator: { pid: 537, cpu: 0.4, mem: 54, threads: 5, ports: 112, diskR: 4, diskW: 1, net: 0, bundle: "/System/Applications/Calculator.app/Contents/MacOS/Calculator" },
    weather: { pid: 542, cpu: 0.7, mem: 94, threads: 8, ports: 164, diskR: 9, diskW: 4, net: 16, bundle: "/System/Applications/Weather.app/Contents/MacOS/Weather" },
    shortcuts: { pid: 548, cpu: 0.6, mem: 88, threads: 8, ports: 175, diskR: 12, diskW: 6, net: 4, bundle: "/System/Applications/Shortcuts.app/Contents/MacOS/Shortcuts" },
    contacts: { pid: 556, cpu: 0.3, mem: 68, threads: 6, ports: 148, diskR: 7, diskW: 3, net: 2, bundle: "/System/Applications/Contacts.app/Contents/MacOS/Contacts" },
    store: { pid: 569, cpu: 1.4, mem: 196, threads: 14, ports: 294, diskR: 34, diskW: 18, net: 42, bundle: "/System/Applications/App Store.app/Contents/MacOS/App Store" },
    phone: { pid: 577, cpu: 1.8, mem: 176, threads: 14, ports: 288, diskR: 18, diskW: 7, net: 36, bundle: "/System/Applications/iPhone Mirroring.app/Contents/MacOS/iPhone Mirroring" },
    class: { pid: 584, cpu: 0.9, mem: 118, threads: 9, ports: 212, diskR: 20, diskW: 6, net: 0, bundle: "/Applications/MacDeck.app/Contents/MacOS/MacDeck" },
    sounds: { pid: 634, cpu: 0.8, mem: 64, threads: 6, ports: 124, diskR: 5, diskW: 2, net: 0, bundle: "/Applications/随行节拍器.app/Contents/MacOS/TravelBeats" },
    sketch: { pid: 642, cpu: 1.5, mem: 136, threads: 8, ports: 158, diskR: 12, diskW: 14, net: 0, bundle: "/Applications/随行画板.app/Contents/MacOS/TravelArt" },
    units: { pid: 648, cpu: 0.3, mem: 48, threads: 4, ports: 96, diskR: 3, diskW: 1, net: 0, bundle: "/Applications/随行换算.app/Contents/MacOS/TravelUnits" },
    clock: { pid: 655, cpu: 0.4, mem: 52, threads: 5, ports: 108, diskR: 4, diskW: 1, net: 0, bundle: "/Applications/随行时钟.app/Contents/MacOS/TravelClock" }
  };

  // Authentic macOS Tahoe system daemons (shown in 「所有进程」)
  const SYSTEM_DAEMONS = [
    {
      id: "sys-kernel_task", name: "kernel_task", pid: 0, ppid: 0, user: "root",
      glyph: "hard-drive", tone: "#636874", baseCpu: 3.1, baseMem: 512, threads: 184, ports: 28,
      diskR: 320, diskW: 190, net: 18, appNap: false, preventSleep: true, critical: true,
      bundle: "/System/Library/Kernels/kernel"
    },
    {
      id: "sys-windowserver", name: "WindowServer", pid: 148, ppid: 1, user: "_windowserver",
      glyph: "layers", tone: "#2682f6", baseCpu: 4.4, baseMem: 320, threads: 22, ports: 940,
      diskR: 46, diskW: 22, net: 0, appNap: false, preventSleep: false, respawn: true,
      bundle: "/System/Library/PrivateFrameworks/SkyLight.framework/Resources/WindowServer"
    },
    {
      id: "sys-dock", name: "Dock", pid: 312, ppid: 1, user: "练习账户",
      glyph: "dock", tone: "#5378b4", baseCpu: 0.7, baseMem: 84, threads: 9, ports: 268,
      diskR: 18, diskW: 8, net: 0, appNap: false, preventSleep: false, respawn: true,
      bundle: "/System/Library/CoreServices/Dock.app/Contents/MacOS/Dock"
    },
    {
      id: "sys-mds_stores", name: "mds_stores", pid: 196, ppid: 1, user: "root",
      glyph: "search", tone: "#8664e4", baseCpu: 0.9, baseMem: 126, threads: 12, ports: 174,
      diskR: 145, diskW: 52, net: 0, appNap: false, preventSleep: false, respawn: true,
      bundle: "/System/Library/Frameworks/CoreServices.framework/Frameworks/Metadata.framework/Versions/A/Support/mds_stores"
    },
    {
      id: "sys-coreaudiod", name: "coreaudiod", pid: 214, ppid: 1, user: "_coreaudiod",
      glyph: "volume-2", tone: "#f0516e", baseCpu: 0.3, baseMem: 46, threads: 8, ports: 212,
      diskR: 12, diskW: 4, net: 0, appNap: false, preventSleep: false, respawn: true,
      bundle: "/usr/sbin/coreaudiod"
    },
    {
      id: "sys-backupd", name: "backupd", pid: 275, ppid: 1, user: "root",
      glyph: "history", tone: "#12a57a", baseCpu: 0.2, baseMem: 62, threads: 7, ports: 138,
      diskR: 84, diskW: 112, net: 0, appNap: false, preventSleep: false, respawn: true,
      bundle: "/System/Library/CoreServices/backupd.bundle/Contents/Resources/backupd"
    },
    {
      id: "sys-safari_web", name: "Safari 网页内容", pid: 518, ppid: 486, user: "练习账户",
      glyph: "globe", tone: "#1888f8", baseCpu: 1.8, baseMem: 214, threads: 16, ports: 310,
      diskR: 38, diskW: 20, net: 74, appNap: true, preventSleep: false,
      bundle: "/System/Volumes/Preboot/Cryptexes/OS/System/Library/Frameworks/WebKit.framework/Versions/A/XPCServices/com.apple.WebKit.WebContent.xpc"
    },
    {
      id: "sys-screencapture", name: "screencapture", pid: 592, ppid: 1, user: "练习账户",
      glyph: "camera", tone: "#ff8c24", baseCpu: 0.1, baseMem: 42, threads: 6, ports: 118,
      diskR: 14, diskW: 48, net: 0, appNap: true, preventSleep: false,
      bundle: "/usr/sbin/screencapture"
    }
  ];

  const HISTORY_LEN = 34;
  const TOTAL_MEM_GB = 16.0;

  let ticker = null;
  let tickCount = 0;
  let nextRespawnPid = 1104;
  let seeded = false;
  let lastPrepareMs = 0;
  let lastStructSig = "";
  const lastFooterHtml = new WeakMap();
  const winObservers = new WeakMap();
  const INT_FMT = new Intl.NumberFormat("zh-CN");

  // Persistent per-process telemetry accumulators during session
  const procState = new Map();
  const stoppedDaemons = new Set();
  const stoppedHelpers = new Set();
  const inspectorState = { id: null, tab: "memory", sampling: false, sampleText: "" };

  const history = {
    cpuSys: [],
    cpuUser: [],
    memPressure: [],
    energy: [],
    diskRead: [],
    diskWrite: [],
    netRecv: [],
    netSent: []
  };

  let latestSnapshot = null;

  function hashNum(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) / 4294967295;
  }

  function wave(id, speed = 0.7, amp = 1) {
    const phase = hashNum(id) * Math.PI * 2;
    return (Math.sin(tickCount * speed + phase) * 0.65 + Math.cos(tickCount * speed * 0.43 + phase * 1.7) * 0.35) * amp;
  }

  function isOnline() {
    return typeof practiceOnline === "function" ? !!practiceOnline() : !!data?.prefs?.wifi;
  }

  function isLowPower() {
    const p = data?.prefs || {};
    return p.lowPower === "always" || (p.lowPower === "battery" && !!p.unplugged);
  }

  function isAudioPlaying() {
    const musicOn = typeof player !== "undefined" && !!player;
    const beatOn = typeof beatTimers !== "undefined" && beatTimers && beatTimers.size > 0;
    return { musicOn, beatOn, any: musicOn || beatOn };
  }

  function isRecordingActive() {
    return typeof recording !== "undefined" && !!recording;
  }

  function recentBackupActive() {
    const last = data?.backups?.[0]?.time;
    return !!last && (Date.now() - last) < 25000;
  }

  function readBackgroundHelpers() {
    if (typeof secBackgroundHelpers !== "function") return [];
    try {
      const raw = secBackgroundHelpers();
      if (!Array.isArray(raw)) return [];
      const seenIds = new Set();
      const out = [];
      for (let i = 0; i < raw.length; i++) {
        const item = raw[i];
        if (!item) continue;
        if (typeof item === "string") {
          const id = "helper-" + i;
          seenIds.add(id);
          if (!stoppedHelpers.has(id)) {
            out.push({ id, name: item, desc: "允许在后台运行的扩展项", glyph: "settings-2", user: "练习账户" });
          }
          continue;
        }
        if (typeof item === "object") {
          if (item.enabled === false) continue;
          const slug = String(item.id || item.key || i).replace(/[^a-zA-Z0-9_-]/g, "_");
          const id = "helper-" + slug;
          seenIds.add(id);
          if (stoppedHelpers.has(id)) continue;
          const rawGlyph = String(item.glyph || item.icon || "settings-2");
          out.push({
            id,
            name: String(item.name || item.label || item.title || ("后台服务 " + (i + 1))),
            desc: String(item.desc || item.description || item.detail || "允许在后台运行的扩展项"),
            glyph: SAFE_GLYPHS.has(rawGlyph) ? rawGlyph : "settings-2",
            user: String(item.user || "练习账户")
          });
        }
      }
      for (const id of [...stoppedHelpers]) {
        if (!seenIds.has(id)) stoppedHelpers.delete(id);
      }
      return out;
    } catch {
      return [];
    }
  }

  function readDevProcesses() {
    if (typeof devActiveProcesses !== "function") return [];
    try {
      const raw = devActiveProcesses();
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch {
      return [];
    }
  }

  function devProcSig() {
    const list = readDevProcesses();
    return list.length ? list.map(d => `${d.id || d.pid}:${d.port || ""}:${d.runState || ""}`).join(",") : "0";
  }

  function ensureProcAcc(id, basePid, baseCpuTime, baseDiskR, baseDiskW, baseNetS, baseNetR) {
    let acc = procState.get(id);
    if (!acc) {
      acc = {
        pid: basePid,
        cpuSec: baseCpuTime,
        diskReadMB: baseDiskR,
        diskWriteMB: baseDiskW,
        netSentKB: baseNetS,
        netRecvKB: baseNetR,
        packets: Math.round((baseNetS + baseNetR) * 0.9),
        ctxSwitches: Math.round(1200 + hashNum(id) * 9500),
        startedAt: Date.now() - Math.round(baseCpuTime * 1000)
      };
      procState.set(id, acc);
    }
    return acc;
  }

  function respawnProcess(id) {
    const acc = procState.get(id);
    const pid = nextRespawnPid;
    nextRespawnPid += Math.floor(3 + hashNum(id + nextRespawnPid) * 19);
    if (acc) {
      acc.pid = pid;
      acc.cpuSec = 0.2;
      acc.ctxSwitches = 180;
      acc.startedAt = Date.now();
    } else {
      procState.set(id, {
        pid, cpuSec: 0.2, diskReadMB: 1.2, diskWriteMB: 0.4,
        netSentKB: 0, netRecvKB: 0, packets: 0, ctxSwitches: 180, startedAt: Date.now()
      });
    }
    return pid;
  }

  function appWindows(app) {
    return [...wins.values()].filter(win => win.app === app);
  }

  function buildTelemetrySnapshot(advance = true) {
    const online = isOnline();
    const lowPower = isLowPower();
    const powerFactor = lowPower ? 0.82 : 1;
    const audio = isAudioPlaying();
    const rec = isRecordingActive();
    const backingUp = recentBackupActive();
    const fileCount = Object.keys(data?.files || {}).length;
    const backupCount = data?.backups?.length || 0;
    const safariWins = appWindows("safari");
    const safariTabs = safariWins.reduce((sum, win) => sum + (win.state?.browser?.length || 1), 0);
    const liveWebCount = typeof webPages !== "undefined" && webPages ? webPages.size : 0;

    const items = [];

    // 1. Running user applications
    for (const app of running) {
      if (!appInfo[app]) continue;
      const prof = APP_PROFILES[app] || {
        pid: 700 + Math.round(hashNum(app) * 180),
        cpu: 0.7, mem: 85, threads: 7, ports: 160, diskR: 12, diskW: 6, net: 4,
        bundle: "/Applications/" + nameOf(app) + ".app/Contents/MacOS/" + app
      };
      const aw = appWindows(app);
      const winCount = aw.length;
      const isFrontApp = front?.app === app;
      const allHidden = winCount > 0 && aw.every(win => win.hidden);
      const allMin = winCount > 0 && aw.every(win => win.min);
      const runState = !winCount ? "无窗口" : allHidden ? "已隐藏" : allMin ? "已最小化" : "正在运行";

      let cpu = prof.cpu * (isFrontApp ? 1.45 : winCount ? 1.0 : 0.62);
      let mem = prof.mem + winCount * 22;
      let threads = prof.threads + winCount * 2;
      let ports = prof.ports + winCount * 18;
      let diskRateR = prof.diskR * 0.04;
      let diskRateW = prof.diskW * 0.03;
      let netRate = online ? prof.net * (isFrontApp ? 1.4 : 0.7) : 0;
      let preventSleep = false;

      if (app === "safari") {
        cpu += safariTabs * 0.85 + liveWebCount * 1.4;
        mem += safariTabs * 42 + liveWebCount * 68;
        threads += safariTabs * 3;
        netRate = online ? (prof.net + safariTabs * 26 + liveWebCount * 54) : 0;
      } else if (app === "music" && audio.musicOn) {
        cpu += 4.2;
        mem += 38;
        threads += 4;
        preventSleep = true;
      } else if (app === "sounds" && audio.beatOn) {
        cpu += 3.1;
        threads += 2;
        preventSleep = true;
      } else if (app === "finder") {
        mem += Math.min(80, fileCount * 1.4);
        diskRateR += 1.2;
      } else if (app === "notes") {
        mem += (data?.notes?.length || 0) * 2.5;
      } else if (app === "mail") {
        mem += (data?.mail?.length || 0) * 2.2;
      } else if (app === "terminal") {
        const tabs = aw.reduce((sum, win) => sum + (win.state?.sessions?.length || 1), 0);
        mem += tabs * 14;
        threads += tabs;
      } else if (app === "photos" || app === "preview") {
        const openFiles = aw.filter(win => win.state?.file).length;
        mem += openFiles * 44;
        cpu += openFiles * 0.6;
      } else if (app === "activity") {
        cpu += 1.1;
      }

      cpu = Math.max(0.1, Number(((cpu + wave(app, 0.8, Math.max(0.25, cpu * 0.22))) * powerFactor).toFixed(1)));
      mem = Math.max(24, Number((mem + wave(app + "m", 0.35, 4.5)).toFixed(1)));

      const acc = ensureProcAcc(
        app,
        prof.pid,
        12 + hashNum(app) * 95,
        prof.diskR + hashNum(app) * 18,
        prof.diskW + hashNum(app) * 10,
        online ? prof.net * 1.8 : 0,
        online ? prof.net * 4.5 : 0
      );

      if (advance) {
        acc.cpuSec += (cpu / 100) * 1.5;
        acc.diskReadMB += (diskRateR * (0.6 + Math.abs(wave(app + "dr", 0.6, 0.6)))) / 1024;
        acc.diskWriteMB += (diskRateW * (0.5 + Math.abs(wave(app + "dw", 0.5, 0.6)))) / 1024;
        if (online && netRate > 0) {
          const sentDelta = netRate * 0.28 * (0.5 + Math.abs(wave(app + "ns", 0.9, 0.8)));
          const recvDelta = netRate * 0.72 * (0.5 + Math.abs(wave(app + "nr", 0.8, 0.9)));
          acc.netSentKB += sentDelta;
          acc.netRecvKB += recvDelta;
          acc.packets += Math.max(1, Math.round((sentDelta + recvDelta) * 1.1));
        }
        acc.ctxSwitches += Math.round(cpu * 38 + threads * 4);
      }

      const appNap = !isFrontApp && !preventSleep && (allHidden || allMin || !winCount) && app !== "finder" && app !== "activity";
      const energy = Number((cpu * (appNap ? 0.45 : 1.18) + (preventSleep ? 6.5 : 0)).toFixed(1));
      const power12h = Number((energy * (1.6 + hashNum(app + "p") * 2.4)).toFixed(1));

      items.push({
        id: app,
        app,
        kind: "app",
        name: nameOf(app),
        pid: acc.pid,
        ppid: 1,
        user: "练习账户",
        winCount,
        runState,
        cpu,
        cpuTime: acc.cpuSec,
        mem,
        threads,
        ports,
        energy,
        power12h,
        appNap,
        preventSleep,
        diskRead: acc.diskReadMB * 1024 * 1024,
        diskWrite: acc.diskWriteMB * 1024 * 1024,
        diskReadRate: diskRateR * 1024,
        diskWriteRate: diskRateW * 1024,
        netSent: acc.netSentKB * 1024,
        netRecv: acc.netRecvKB * 1024,
        netSentRate: online ? netRate * 280 : 0,
        netRecvRate: online ? netRate * 760 : 0,
        packets: acc.packets,
        ctxSwitches: acc.ctxSwitches,
        bundle: prof.bundle,
        respawn: !!prof.respawn,
        critical: false
      });
    }

    // 2. Enabled background helpers from System Settings -> Login Items & Extensions
    const helpers = readBackgroundHelpers();
    for (let i = 0; i < helpers.length; i++) {
      const h = helpers[i];
      const basePid = 668 + i * 9;
      const cpu = Number((0.15 + Math.abs(wave(h.id, 0.55, 0.25)) * powerFactor).toFixed(1));
      const mem = Number((26 + (i % 4) * 9 + wave(h.id + "m", 0.3, 1.8)).toFixed(1));
      const acc = ensureProcAcc(h.id, basePid, 4 + i * 2.5, 6 + i * 3, 2 + i * 1.4, online ? 14 : 0, online ? 28 : 0);
      if (advance) {
        acc.cpuSec += (cpu / 100) * 1.5;
        acc.diskReadMB += 0.008;
        acc.diskWriteMB += 0.004;
        if (online) {
          acc.netSentKB += 0.35;
          acc.netRecvKB += 0.7;
          acc.packets += 1;
        }
        acc.ctxSwitches += Math.round(cpu * 25 + 12);
      }
      items.push({
        id: h.id,
        app: null,
        kind: "helper",
        name: h.name,
        desc: h.desc,
        glyph: h.glyph,
        tone: "#6c7689",
        pid: acc.pid,
        ppid: 1,
        user: h.user,
        winCount: 0,
        runState: "后台运行",
        cpu,
        cpuTime: acc.cpuSec,
        mem,
        threads: 4 + (i % 3),
        ports: 82 + i * 14,
        energy: Number((cpu * 0.9).toFixed(1)),
        power12h: Number((cpu * 2.1).toFixed(1)),
        appNap: true,
        preventSleep: false,
        diskRead: acc.diskReadMB * 1024 * 1024,
        diskWrite: acc.diskWriteMB * 1024 * 1024,
        diskReadRate: 6 * 1024,
        diskWriteRate: 3 * 1024,
        netSent: acc.netSentKB * 1024,
        netRecv: acc.netRecvKB * 1024,
        netSentRate: online ? 320 : 0,
        netRecvRate: online ? 640 : 0,
        packets: acc.packets,
        ctxSwitches: acc.ctxSwitches,
        bundle: "/Library/LaunchAgents/com.macdeck." + h.id + ".plist",
        respawn: false,
        critical: false
      });
    }

    // 2b. Live developer servers & AI coding agent processes from Terminal
    const devProcs = readDevProcesses();
    for (let i = 0; i < devProcs.length; i++) {
      const dp = devProcs[i];
      const id = String(dp.id || ("dev-" + (dp.pid || (1800 + i))));
      const basePid = Number(dp.pid) || (1800 + i * 17);
      const baseCpu = Number.isFinite(Number(dp.cpu)) ? Number(dp.cpu) : (dp.port ? 1.8 : 2.4);
      const baseMem = Number.isFinite(Number(dp.mem)) ? Number(dp.mem) : (dp.port ? 96 : 142);
      const cpu = Math.max(0.1, Number(((baseCpu + wave(id, 0.78, Math.max(0.2, baseCpu * 0.25))) * powerFactor).toFixed(1)));
      const mem = Math.max(16, Number((baseMem + wave(id + "m", 0.34, 3.2)).toFixed(1)));
      const threads = Number(dp.threads) || (dp.port ? 9 : 7);
      const ports = Number(dp.ports) || (dp.port ? 124 : 88);
      const acc = ensureProcAcc(id, basePid, 2 + i * 1.4, 14, 6, dp.port ? 24 : 8, dp.port ? 52 : 18);
      if (dp.pid && acc.pid !== Number(dp.pid)) acc.pid = Number(dp.pid);
      if (advance) {
        acc.cpuSec += (cpu / 100) * 1.5;
        acc.diskReadMB += 0.015;
        acc.diskWriteMB += 0.008;
        if (dp.port || online) {
          const sDelta = dp.port ? 0.55 : 0.25;
          const rDelta = dp.port ? 1.15 : 0.5;
          acc.netSentKB += sDelta;
          acc.netRecvKB += rDelta;
          acc.packets += Math.max(1, Math.round((sDelta + rDelta) * 1.2));
        }
        acc.ctxSwitches += Math.round(cpu * 42 + threads * 4);
      }
      const energy = Number((cpu * 1.12).toFixed(1));
      const power12h = Number((energy * 1.85).toFixed(1));
      const rawGlyph = String(dp.glyph || (dp.port ? "code" : "terminal"));
      const runState = dp.runState || (dp.port ? ("监听 :" + dp.port) : "开发进程");
      items.push({
        id,
        app: null,
        kind: "dev",
        name: String(dp.name || "dev"),
        cmdline: String(dp.cmdline || dp.name || ""),
        cwd: String(dp.cwd || "/Users/guest/projects"),
        port: dp.port ? Number(dp.port) : null,
        openFiles: Array.isArray(dp.openFiles) ? dp.openFiles : [],
        glyph: SAFE_GLYPHS.has(rawGlyph) ? rawGlyph : "code",
        tone: String(dp.tone || (dp.port ? "#646cff" : "#d97757")),
        pid: acc.pid,
        ppid: Number.isFinite(Number(dp.ppid)) ? Number(dp.ppid) : 528,
        user: String(dp.user || "练习账户"),
        winCount: 0,
        runState,
        cpu,
        cpuTime: acc.cpuSec,
        mem,
        threads,
        ports,
        energy,
        power12h,
        appNap: false,
        preventSleep: !!dp.preventSleep,
        diskRead: acc.diskReadMB * 1024 * 1024,
        diskWrite: acc.diskWriteMB * 1024 * 1024,
        diskReadRate: 14 * 1024,
        diskWriteRate: 7 * 1024,
        netSent: acc.netSentKB * 1024,
        netRecv: acc.netRecvKB * 1024,
        netSentRate: dp.port ? 480 : (online ? 240 : 0),
        netRecvRate: dp.port ? 1040 : (online ? 520 : 0),
        packets: acc.packets,
        ctxSwitches: acc.ctxSwitches,
        bundle: String(dp.bundle || dp.cmdline || ("/opt/homebrew/bin/" + (dp.name || "node"))),
        respawn: false,
        critical: false
      });
    }

    // 3. Realistic macOS Tahoe system daemons
    for (const d of SYSTEM_DAEMONS) {
      if (stoppedDaemons.has(d.id)) continue;
      let cpu = d.baseCpu;
      let mem = d.baseMem;
      let threads = d.threads;
      let ports = d.ports;
      let diskRateR = d.diskR * 0.04;
      let diskRateW = d.diskW * 0.03;
      let netRate = online ? d.net * 0.65 : 0;
      let preventSleep = d.preventSleep;
      let appNap = d.appNap;
      let runState = "系统守护";

      if (d.id === "sys-windowserver") {
        cpu += wins.size * 0.72 + (rec ? 3.8 : 0);
        mem += wins.size * 26;
        ports += wins.size * 34;
        runState = "图形合成";
      } else if (d.id === "sys-coreaudiod") {
        if (audio.any) {
          cpu = 5.4 + (audio.musicOn ? 1.8 : 0) + (audio.beatOn ? 1.1 : 0);
          mem += 28;
          threads += 4;
          preventSleep = true;
          runState = "音频输出中";
        } else {
          runState = "音频待机";
        }
      } else if (d.id === "sys-backupd") {
        if (backingUp) {
          cpu = 8.6;
          diskRateR = 640;
          diskRateW = 920;
          mem += 56;
          preventSleep = true;
          runState = "正在备份";
        } else {
          diskRateW = backupCount ? 8 : 1;
          runState = backupCount ? "已备份 " + backupCount + " 次" : "空闲";
        }
      } else if (d.id === "sys-mds_stores") {
        mem += Math.min(90, fileCount * 1.6);
        diskRateR += fileCount * 0.4;
        runState = "聚焦索引";
      } else if (d.id === "sys-safari_web") {
        if (running.has("safari")) {
          cpu = 1.4 + safariTabs * 1.1 + liveWebCount * 1.8;
          mem = 158 + safariTabs * 54 + liveWebCount * 72;
          netRate = online ? (45 + safariTabs * 34 + liveWebCount * 68) : 0;
          appNap = !safariWins.length;
          runState = safariTabs ? safariTabs + " 个标签页" : "渲染进程";
        } else {
          cpu = 0.1;
          mem = 44;
          netRate = 0;
          appNap = true;
          runState = "预热休眠";
        }
      } else if (d.id === "sys-screencapture") {
        if (rec) {
          cpu = 14.2;
          mem = 186;
          threads = 16;
          diskRateW = 1480;
          preventSleep = true;
          appNap = false;
          runState = "正在录屏";
        } else {
          cpu = 0.0;
          mem = 28;
          diskRateW = 0.2;
          runState = "待机";
        }
      } else if (d.id === "sys-dock") {
        runState = "程序坞与桌面";
      } else if (d.id === "sys-kernel_task") {
        cpu += wins.size * 0.2 + (rec ? 2.4 : 0) + (audio.any ? 0.8 : 0);
        runState = "内核核心";
      }

      cpu = Math.max(0, Number(((cpu + wave(d.id, 0.72, Math.max(0.12, cpu * 0.18))) * powerFactor).toFixed(1)));
      mem = Math.max(18, Number((mem + wave(d.id + "m", 0.32, 3.2)).toFixed(1)));

      const acc = ensureProcAcc(
        d.id,
        d.pid,
        d.id === "sys-kernel_task" ? 412 : 24 + hashNum(d.id) * 140,
        d.diskR + (d.id === "sys-backupd" ? backupCount * 38 : 0),
        d.diskW + (d.id === "sys-backupd" ? backupCount * 44 : 0),
        online ? d.net * 2 : 0,
        online ? d.net * 5 : 0
      );

      if (advance) {
        acc.cpuSec += (cpu / 100) * 1.5;
        acc.diskReadMB += (diskRateR * (0.6 + Math.abs(wave(d.id + "dr", 0.65, 0.5)))) / 1024;
        acc.diskWriteMB += (diskRateW * (0.5 + Math.abs(wave(d.id + "dw", 0.6, 0.6)))) / 1024;
        if (online && netRate > 0) {
          const sDelta = netRate * 0.24 * (0.5 + Math.abs(wave(d.id + "ns", 0.85, 0.7)));
          const rDelta = netRate * 0.76 * (0.5 + Math.abs(wave(d.id + "nr", 0.8, 0.85)));
          acc.netSentKB += sDelta;
          acc.netRecvKB += rDelta;
          acc.packets += Math.max(1, Math.round((sDelta + rDelta) * 1.05));
        }
        acc.ctxSwitches += Math.round(cpu * 45 + threads * 5);
      }

      const energy = Number((cpu * (appNap ? 0.35 : 1.08) + (preventSleep ? 4.2 : 0)).toFixed(1));
      const power12h = Number((energy * (1.8 + hashNum(d.id + "p") * 2.2)).toFixed(1));

      items.push({
        id: d.id,
        app: null,
        kind: "daemon",
        name: d.name,
        glyph: d.glyph,
        tone: d.tone,
        pid: acc.pid,
        ppid: d.ppid,
        user: d.user,
        winCount: 0,
        runState,
        cpu,
        cpuTime: acc.cpuSec,
        mem,
        threads,
        ports,
        energy,
        power12h,
        appNap,
        preventSleep,
        diskRead: acc.diskReadMB * 1024 * 1024,
        diskWrite: acc.diskWriteMB * 1024 * 1024,
        diskReadRate: diskRateR * 1024,
        diskWriteRate: diskRateW * 1024,
        netSent: acc.netSentKB * 1024,
        netRecv: acc.netRecvKB * 1024,
        netSentRate: online ? netRate * 240 : 0,
        netRecvRate: online ? netRate * 780 : 0,
        packets: acc.packets,
        ctxSwitches: acc.ctxSwitches,
        bundle: d.bundle,
        respawn: !!d.respawn,
        critical: !!d.critical,
        safariActive: d.id === "sys-safari_web" && running.has("safari"),
        recordingActive: d.id === "sys-screencapture" && rec
      });
    }

    // Aggregate system-wide telemetry (8-core Apple Silicon normalized to 100%)
    const coreScale = 4.2;
    const rawSys = items.filter(p => p.user === "root" || p.user.startsWith("_")).reduce((s, p) => s + p.cpu, 0);
    const rawUser = items.filter(p => p.user === "练习账户").reduce((s, p) => s + p.cpu, 0);
    const sysPct = clamp(Number((rawSys / coreScale).toFixed(1)), 1.2, 42);
    const userPct = clamp(Number((rawUser / coreScale).toFixed(1)), 1.5, 92 - sysPct);
    const idlePct = Number(Math.max(0, 100 - sysPct - userPct).toFixed(1));

    const totalThreads = items.reduce((s, p) => s + p.threads, 0);
    const totalMemMB = items.reduce((s, p) => s + p.mem, 0);
    const appMemGB = Number((items.filter(p => p.kind === "app" || p.kind === "helper" || p.kind === "dev").reduce((s, p) => s + p.mem, 0) / 1024 + 2.45).toFixed(2));
    const wiredGB = Number((2.18 + wins.size * 0.06 + (rec ? 0.35 : 0)).toFixed(2));
    const compressedGB = Number(Math.max(0.32, (totalMemMB / 1024 - 1.4) * 0.42).toFixed(2));
    const usedMemGB = Number(clamp(appMemGB + wiredGB + compressedGB, 4.2, TOTAL_MEM_GB - 0.6).toFixed(2));
    const cachedGB = Number(clamp(TOTAL_MEM_GB - usedMemGB - 1.4, 1.1, 6.2).toFixed(2));
    const swapMB = usedMemGB > 12.2 ? Math.round((usedMemGB - 12.2) * 320) : 0;
    const memPressure = Math.round(clamp((usedMemGB / TOTAL_MEM_GB) * 100 + (swapMB ? 14 : 0), 18, 94));

    const totalEnergy = Number(items.reduce((s, p) => s + p.energy, 0).toFixed(1));
    const avgEnergy = Number((totalEnergy * 0.76).toFixed(1));
    const diskReadRate = items.reduce((s, p) => s + p.diskReadRate, 0);
    const diskWriteRate = items.reduce((s, p) => s + p.diskWriteRate, 0);
    const diskReadTotal = items.reduce((s, p) => s + p.diskRead, 0);
    const diskWriteTotal = items.reduce((s, p) => s + p.diskWrite, 0);

    const netSentRate = online ? items.reduce((s, p) => s + p.netSentRate, 0) : 0;
    const netRecvRate = online ? items.reduce((s, p) => s + p.netRecvRate, 0) : 0;
    const netSentTotal = items.reduce((s, p) => s + p.netSent, 0);
    const netRecvTotal = items.reduce((s, p) => s + p.netRecv, 0);
    const totalPackets = items.reduce((s, p) => s + p.packets, 0);

    const topEnergyApp = items
      .filter(p => p.kind === "app" && p.energy >= 8)
      .sort((a, b) => b.energy - a.energy)[0];

    return {
      items,
      byId: new Map(items.map(p => [p.id, p])),
      online,
      lowPower,
      unplugged: !!data?.prefs?.unplugged,
      networkName: data?.prefs?.networkName || "未连接",
      backupCount,
      totals: {
        sysPct, userPct, idlePct,
        threads: totalThreads,
        processes: items.length,
        runningApps: running.size,
        openWins: wins.size,
        totalMemGB: TOTAL_MEM_GB,
        usedMemGB, appMemGB, wiredGB, compressedGB, cachedGB, swapMB, memPressure,
        totalEnergy, avgEnergy,
        topEnergyName: topEnergyApp ? topEnergyApp.name : "无",
        diskReadRate, diskWriteRate, diskReadTotal, diskWriteTotal,
        diskReadsSec: Math.max(1, Math.round(diskReadRate / 8192)),
        diskWritesSec: Math.max(0, Math.round(diskWriteRate / 8192)),
        netSentRate, netRecvRate, netSentTotal, netRecvTotal, totalPackets,
        netPacketsInSec: online ? Math.max(1, Math.round(netRecvRate / 1200)) : 0,
        netPacketsOutSec: online ? Math.max(1, Math.round(netSentRate / 900)) : 0
      }
    };
  }

  function pushHistory(snap) {
    const t = snap.totals;
    const push = (arr, val) => {
      arr.push(val);
      if (arr.length > HISTORY_LEN) arr.shift();
    };
    push(history.cpuSys, t.sysPct);
    push(history.cpuUser, t.userPct);
    push(history.memPressure, t.memPressure);
    push(history.energy, clamp(t.totalEnergy, 0, 100));
    push(history.diskRead, Math.min(100, Math.log10(1 + t.diskReadRate / 1024) * 28));
    push(history.diskWrite, Math.min(100, Math.log10(1 + t.diskWriteRate / 1024) * 28));
    push(history.netRecv, snap.online ? Math.min(100, Math.log10(1 + t.netRecvRate / 512) * 30) : 0);
    push(history.netSent, snap.online ? Math.min(100, Math.log10(1 + t.netSentRate / 512) * 30) : 0);
  }

  function ensureTelemetry(advance = false) {
    if (!seeded) {
      seeded = true;
      for (let i = 0; i < HISTORY_LEN; i++) {
        tickCount++;
        const s = buildTelemetrySnapshot(false);
        pushHistory(s);
        latestSnapshot = s;
      }
      return latestSnapshot;
    }
    if (advance || !latestSnapshot) {
      tickCount++;
      latestSnapshot = buildTelemetrySnapshot(advance);
      if (advance) pushHistory(latestSnapshot);
    }
    return latestSnapshot;
  }

  // Formatting utilities
  function fmtCpuTime(sec) {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 100);
    return `${mins}:${String(whole).padStart(2, "0")}.${String(tenths).padStart(2, "0")}`;
  }

  function fmtMemMB(mb) {
    if (mb >= 1024) return (mb / 1024).toFixed(2) + " GB";
    return mb.toFixed(1) + " MB";
  }

  function fmtBytes(bytes) {
    if (!bytes || bytes < 1) return "0 B";
    if (bytes < 1024) return Math.round(bytes) + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
  }

  function fmtRate(bps) {
    return fmtBytes(bps) + "/秒";
  }

  function fmtInt(n) {
    return INT_FMT.format(Math.round(n));
  }

  function initWindowState(w) {
    const s = w.state;
    if (!TABS.some(([id]) => id === s.tab)) s.tab = "cpu";
    if (!SCOPES.some(([id]) => id === s.scope)) s.scope = "mine";
    if (typeof s.filter !== "string") s.filter = "";
    if (!s.sort || typeof s.sort !== "object") s.sort = {};
    if (!s.sort[s.tab]) s.sort[s.tab] = { ...DEFAULT_SORT[s.tab] };
    return s;
  }

  function visibleProcesses(w, snap) {
    const s = initWindowState(w);
    const q = (s.filter || "").trim().toLowerCase();
    const list = snap.items.filter(p => {
      if (s.scope === "windowed") {
        if (p.kind !== "app" || p.winCount < 1) return false;
      } else if (s.scope === "mine") {
        // User apps + active background helpers (+ screencapture during live recording)
        if (p.kind === "daemon" && !p.recordingActive) return false;
      }
      if (!q) return true;
      const hay = `${p.name} ${p.id} ${p.user} ${p.pid} ${p.runState || ""} ${p.cmdline || ""} ${p.port ? ":" + p.port + " " + p.port : ""}`.toLowerCase();
      return hay.includes(q);
    });

    const { col, dir } = s.sort[s.tab] || DEFAULT_SORT[s.tab];
    list.sort((a, b) => {
      let cmp = 0;
      if (col === "name" || col === "user") {
        cmp = String(a[col] || "").localeCompare(String(b[col] || ""), "zh-CN");
      } else if (col === "appNap" || col === "preventSleep") {
        cmp = Number(!!a[col]) - Number(!!b[col]);
      } else {
        cmp = (Number(a[col]) || 0) - (Number(b[col]) || 0);
      }
      if (cmp !== 0) return cmp * dir;
      return a.pid - b.pid;
    });
    return list;
  }

  function cellValue(p, colKey) {
    switch (colKey) {
      case "cpu": return p.cpu.toFixed(1);
      case "cpuTime": return fmtCpuTime(p.cpuTime);
      case "threads": return String(p.threads);
      case "ports": return String(p.ports);
      case "pid": return String(p.pid);
      case "user": return p.user;
      case "mem": return fmtMemMB(p.mem);
      case "energy": return p.energy.toFixed(1);
      case "power12h": return p.power12h.toFixed(1);
      case "appNap": return p.appNap ? "是" : "否";
      case "preventSleep": return p.preventSleep ? "是" : "否";
      case "diskWrite": return fmtBytes(p.diskWrite);
      case "diskRead": return fmtBytes(p.diskRead);
      case "netSent": return fmtBytes(p.netSent);
      case "netRecv": return fmtBytes(p.netRecv);
      case "packets": return fmtInt(p.packets);
      default: return "";
    }
  }

  function procGlyphMarkup(p, size = 18) {
    if (p.kind === "app" && p.app) return art(p.app, size);
    const glyph = SAFE_GLYPHS.has(p.glyph) ? p.glyph : "settings-2";
    return `<span class="act-daemon-icon" style="--tone:${p.tone || "#6c7689"};--sz:${size}px">${icon(glyph, Math.max(11, Math.round(size * 0.62)))}</span>`;
  }

  function badgeTextFor(p) {
    if (p.kind === "app") {
      return `${p.winCount ? p.winCount + " 窗口" : "0 窗口"}${p.runState === "已最小化" ? " · 最小化" : p.runState === "已隐藏" ? " · 隐藏" : ""}`;
    }
    if (p.kind === "helper") return "后台";
    if (p.kind === "dev") {
      if (p.port && !String(p.runState || "").includes(String(p.port))) {
        return (p.runState ? p.runState + " · " : "") + "监听 :" + p.port;
      }
      return p.runState || "开发进程";
    }
    return p.runState;
  }

  function rowMarkup(p, tab, selectedId) {
    const cols = COLUMNS[tab];
    const current = selectedId === p.id ? " current" : "";
    const metaBadge = p.kind === "app"
      ? `<small class="act-badge">${esc(badgeTextFor(p))}</small>`
      : `<small class="act-badge act-badge-sys">${esc(badgeTextFor(p))}</small>`;
    const nameCell = `<span class="act-cell-name">${procGlyphMarkup(p, 19)}<span class="act-name-wrap"><b>${esc(p.name)}</b>${metaBadge}</span></span>`;
    const rest = cols.slice(1).map(c => {
      const val = cellValue(p, c.key);
      const hot = (c.key === "cpu" && p.cpu >= 8) || (c.key === "energy" && p.energy >= 10) || (c.key === "preventSleep" && p.preventSleep) ? " act-hot" : "";
      return `<span class="act-cell act-align-${c.align}${hot}" data-col="${c.key}">${esc(val)}</span>`;
    }).join("");
    return `<button type="button" class="act-row${current}" data-do="process:${esc(p.id)}" data-proc="${esc(p.id)}" aria-selected="${selectedId === p.id}">${nameCell}${rest}</button>`;
  }

  function columnHeaderMarkup(w) {
    const s = initWindowState(w);
    const cols = COLUMNS[s.tab];
    const sort = s.sort[s.tab] || DEFAULT_SORT[s.tab];
    return cols.map(c => {
      const active = sort.col === c.key;
      const arrow = active ? icon(sort.dir < 0 ? "chevron-down" : "chevron-up", 12) : "";
      return `<button type="button" class="act-col-btn act-align-${c.align}${active ? " sorted" : ""}" data-do="actSort:${c.key}" title="按${c.label}排序"><span>${esc(c.label)}</span>${arrow}</button>`;
    }).join("");
  }

  // SVG sparkline builders (pure inline SVG, NO .ic class / NO <use>)
  function svgAreaPoints(values, maxVal, w, h) {
    if (!values.length) return { line: "", area: "" };
    const step = w / Math.max(1, values.length - 1);
    const pts = values.map((v, i) => {
      const x = (i * step).toFixed(1);
      const ratio = clamp(v / maxVal, 0, 1);
      const y = (h - 2 - ratio * (h - 5)).toFixed(1);
      return `${x},${y}`;
    });
    const line = pts.join(" ");
    const area = `0,${h} ${line} ${w},${h}`;
    return { line, area };
  }

  function buildCpuGraph(snap) {
    const W = 188, H = 56;
    const stacked = history.cpuSys.map((v, i) => clamp(v + (history.cpuUser[i] || 0), 0, 100));
    const userP = svgAreaPoints(stacked, 100, W, H);
    const sysP = svgAreaPoints(history.cpuSys, 100, W, H);
    return `<svg class="act-graph" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="CPU 负载曲线">
      <line x1="0" y1="14" x2="${W}" y2="14" class="act-grid"/>
      <line x1="0" y1="28" x2="${W}" y2="28" class="act-grid"/>
      <line x1="0" y1="42" x2="${W}" y2="42" class="act-grid"/>
      <polygon points="${userP.area}" class="act-fill-blue"/>
      <polyline points="${userP.line}" class="act-stroke-blue"/>
      <polygon points="${sysP.area}" class="act-fill-red"/>
      <polyline points="${sysP.line}" class="act-stroke-red"/>
    </svg>`;
  }

  function buildMemoryPressureGraph(snap) {
    const W = 188, H = 56;
    const pressure = snap.totals.memPressure;
    const tone = pressure >= 80 ? "red" : pressure >= 62 ? "yellow" : "green";
    const p = svgAreaPoints(history.memPressure, 100, W, H);
    return `<svg class="act-graph act-pressure-${tone}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="内存压力曲线">
      <line x1="0" y1="18" x2="${W}" y2="18" class="act-grid"/>
      <line x1="0" y1="37" x2="${W}" y2="37" class="act-grid"/>
      <polygon points="${p.area}" class="act-fill-pressure"/>
      <polyline points="${p.line}" class="act-stroke-pressure"/>
    </svg>`;
  }

  function buildEnergyGraph() {
    const W = 188, H = 56;
    const p = svgAreaPoints(history.energy, 100, W, H);
    return `<svg class="act-graph" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="能耗影响曲线">
      <line x1="0" y1="18" x2="${W}" y2="18" class="act-grid"/>
      <line x1="0" y1="37" x2="${W}" y2="37" class="act-grid"/>
      <polygon points="${p.area}" class="act-fill-green"/>
      <polyline points="${p.line}" class="act-stroke-green"/>
    </svg>`;
  }

  function buildDualIoGraph(primaryArr, secondaryArr, label) {
    const W = 188, H = 56;
    const p1 = svgAreaPoints(primaryArr, 100, W, H);
    const p2 = svgAreaPoints(secondaryArr, 100, W, H);
    return `<svg class="act-graph" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="${esc(label)}">
      <line x1="0" y1="18" x2="${W}" y2="18" class="act-grid"/>
      <line x1="0" y1="37" x2="${W}" y2="37" class="act-grid"/>
      <polygon points="${p1.area}" class="act-fill-blue"/>
      <polyline points="${p1.line}" class="act-stroke-blue"/>
      <polygon points="${p2.area}" class="act-fill-red"/>
      <polyline points="${p2.line}" class="act-stroke-red"/>
    </svg>`;
  }

  function footerMarkup(tab, snap) {
    const t = snap.totals;
    if (tab === "cpu") {
      return `<div class="act-stat-col">
        <div><span><i class="act-dot dot-red"></i>系统：</span><b>${t.sysPct.toFixed(1)}%</b></div>
        <div><span><i class="act-dot dot-blue"></i>用户：</span><b>${t.userPct.toFixed(1)}%</b></div>
        <div><span><i class="act-dot dot-muted"></i>闲置：</span><b>${t.idlePct.toFixed(1)}%</b></div>
      </div>
      <div class="act-chart-box">
        <div class="act-chart-head"><span>CPU 负载</span><small>${(t.sysPct + t.userPct).toFixed(1)}%</small></div>
        ${buildCpuGraph(snap)}
      </div>
      <div class="act-stat-col">
        <div><span>线程：</span><b>${fmtInt(t.threads)}</b></div>
        <div><span>进程：</span><b>${t.processes}</b></div>
        <div><span>活跃应用 / 窗口：</span><b>${t.runningApps} / ${t.openWins}</b></div>
      </div>`;
    }
    if (tab === "memory") {
      const level = t.memPressure >= 80 ? ["紧张", "red"] : t.memPressure >= 62 ? ["偏高", "yellow"] : ["正常", "green"];
      return `<div class="act-stat-col">
        <div><span>物理内存：</span><b>${t.totalMemGB.toFixed(2)} GB</b></div>
        <div><span>已使用内存：</span><b>${t.usedMemGB.toFixed(2)} GB</b></div>
        <div><span>已缓存文件：</span><b>${t.cachedGB.toFixed(2)} GB</b></div>
        <div><span>交换空间：</span><b>${t.swapMB ? fmtMemMB(t.swapMB) : "0 字节"}</b></div>
      </div>
      <div class="act-chart-box">
        <div class="act-chart-head"><span>内存压力</span><small class="act-pill-${level[1]}">${level[0]} · ${t.memPressure}%</small></div>
        ${buildMemoryPressureGraph(snap)}
      </div>
      <div class="act-stat-col">
        <div><span>App 内存：</span><b>${t.appMemGB.toFixed(2)} GB</b></div>
        <div><span>联动内存：</span><b>${t.wiredGB.toFixed(2)} GB</b></div>
        <div><span>被压缩：</span><b>${t.compressedGB.toFixed(2)} GB</b></div>
      </div>`;
    }
    if (tab === "energy") {
      return `<div class="act-stat-col">
        <div><span>总能耗影响：</span><b>${t.totalEnergy.toFixed(1)}</b></div>
        <div><span>平均能耗：</span><b>${t.avgEnergy.toFixed(1)}</b></div>
        <div><span>显著能耗：</span><b>${esc(t.topEnergyName)}</b></div>
      </div>
      <div class="act-chart-box">
        <div class="act-chart-head"><span>能耗影响</span><small>${snap.lowPower ? "低电量模式" : "标准性能"}</small></div>
        ${buildEnergyGraph()}
      </div>
      <div class="act-stat-col">
        <div><span>电池电量：</span><b>100%</b></div>
        <div><span>电源：</span><b>${snap.unplugged ? "电池" : "电源适配器"}</b></div>
        <div><span>低电量模式：</span><b class="${snap.lowPower ? "act-pill-yellow" : ""}">${snap.lowPower ? "已开启" : "已关闭"}</b></div>
      </div>`;
    }
    if (tab === "disk") {
      return `<div class="act-stat-col">
        <div><span><i class="act-dot dot-blue"></i>读取/秒：</span><b>${fmtRate(t.diskReadRate)}</b></div>
        <div><span><i class="act-dot dot-red"></i>写入/秒：</span><b>${fmtRate(t.diskWriteRate)}</b></div>
        <div><span>读取/写入次数：</span><b>${t.diskReadsSec} / ${t.diskWritesSec}</b></div>
      </div>
      <div class="act-chart-box">
        <div class="act-chart-head"><span>磁盘活动</span><small>Macintosh HD</small></div>
        ${buildDualIoGraph(history.diskRead, history.diskWrite, "磁盘 I/O 曲线")}
      </div>
      <div class="act-stat-col">
        <div><span>已读取数据：</span><b>${fmtBytes(t.diskReadTotal)}</b></div>
        <div><span>已写入数据：</span><b>${fmtBytes(t.diskWriteTotal)}</b></div>
        <div><span>时间机器快照：</span><b>${snap.backupCount} 份</b></div>
      </div>`;
    }
    // network
    return `<div class="act-stat-col">
      <div><span><i class="act-dot dot-blue"></i>接收/秒：</span><b>${fmtRate(t.netRecvRate)}</b></div>
      <div><span><i class="act-dot dot-red"></i>发送/秒：</span><b>${fmtRate(t.netSentRate)}</b></div>
      <div><span>数据包/秒：</span><b>${t.netPacketsInSec} / ${t.netPacketsOutSec}</b></div>
    </div>
    <div class="act-chart-box">
      <div class="act-chart-head"><span>网络流量</span><small class="${snap.online ? "act-pill-green" : "act-pill-red"}">${snap.online ? "已连接" : "离线"}</small></div>
      ${buildDualIoGraph(history.netRecv, history.netSent, "网络流量曲线")}
    </div>
    <div class="act-stat-col">
      <div><span>当前网络：</span><b>${esc(snap.online ? snap.networkName : "未连接")}</b></div>
      <div><span>已接收数据：</span><b>${fmtBytes(t.netRecvTotal)}</b></div>
      <div><span>已发送数据：</span><b>${fmtBytes(t.netSentTotal)}</b></div>
    </div>`;
  }

  function scopeShortLabel(scope) {
    return ({ mine: "我的进程", all: "所有进程", windowed: "窗口进程" })[scope] || "我的进程";
  }

  function renderView(w) {
    const s = initWindowState(w);
    const inLesson = (typeof training !== "undefined" && !!training) || (typeof challengeActive === "function" && challengeActive());
    const hostToggle = typeof activityHostToggleBar === "function" ? activityHostToggleBar(w) : "";
    if (s.hostMode && !inLesson && typeof activityHostTelemetryView === "function") {
      return `<header class="titlebar act-titlebar">
          ${traffic()}
          ${hostToggle}
          <span class="grow"></span>
        </header>
        ${activityHostTelemetryView(w)}`;
    }
    const snap = ensureTelemetry(false);
    const rows = visibleProcesses(w, snap);
    if (s.selected && !snap.byId.has(s.selected)) s.selected = null;
    const sel = s.selected ? rows.find(p => p.id === s.selected) : null;

    const tabButtons = TABS.map(([id, label]) =>
      `<button type="button" data-do="actTab:${id}" class="${s.tab === id ? "selected" : ""}" aria-pressed="${s.tab === id}">${esc(label)}</button>`
    ).join("");

    const stopDisabled = !sel || sel.critical ? " disabled" : "";
    const infoDisabled = !sel ? " disabled" : "";

    const rowsHtml = rows.length
      ? rows.map(p => rowMarkup(p, s.tab, s.selected)).join("")
      : blank("search", "没有匹配的进程", s.filter ? "请尝试其他关键词或切换显示范围" : "当前范围下没有运行中的进程");

    const footHtml = footerMarkup(s.tab, snap);
    lastFooterHtml.set(w, footHtml);

    return `<header class="titlebar act-titlebar">
        ${traffic()}
        <div class="act-tools">
          <button type="button" class="tool" data-do="stopApp" title="退出或强制退出所选进程" aria-label="停止所选应用"${stopDisabled}>${icon("octagon-x")}</button>
          <button type="button" class="tool" data-do="detailsApp" title="检查所选进程  ⌘I" aria-label="查看应用信息"${infoDisabled}>${icon("info")}</button>
          <button type="button" class="tool act-scope-btn" data-do="actScopeMenu" title="切换显示范围" aria-label="显示范围：${esc(scopeShortLabel(s.scope))}">${icon("list-filter", 15)}<span>${esc(scopeShortLabel(s.scope))}</span>${icon("chevron-down", 13)}</button>
        </div>
        <nav class="segments act-tabs" role="tablist" aria-label="监视器标签">${tabButtons}</nav>
        ${hostToggle}
        <label class="searchbox act-search">${icon("search", 14)}<input placeholder="搜索" aria-label="搜索进程" data-input="appSearch" value="${esc(s.filter || "")}" autocomplete="off" spellcheck="false"></label>
      </header>
      <div class="act-head" data-tab="${s.tab}">${columnHeaderMarkup(w)}</div>
      <section class="act-list scroll" data-tab="${s.tab}" role="listbox" aria-label="进程列表">${rowsHtml}</section>
      <footer class="act-footer" data-tab="${s.tab}">${footHtml}</footer>`;
  }

  // Smooth live updater: preserves search focus, scroll position, and DOM buttons during clicks!
  function updateWindow(w, forceRebuild = false) {
    if (!w || w.app !== "activity") return;
    const listEl = $(".act-list", w.el);
    const footerEl = $(".act-footer", w.el);
    if (!listEl || !footerEl) return;

    const s = initWindowState(w);
    const snap = latestSnapshot || ensureTelemetry(false);
    const rows = visibleProcesses(w, snap);

    if (s.selected && !snap.byId.has(s.selected)) s.selected = null;
    const sel = s.selected ? rows.find(p => p.id === s.selected) : null;

    // Sync toolbar buttons & scope text without touching search input
    const stopBtn = $("[data-do=stopApp]", w.el);
    const infoBtn = $("[data-do=detailsApp]", w.el);
    if (stopBtn) stopBtn.disabled = !sel || sel.critical;
    if (infoBtn) infoBtn.disabled = !sel;

    const scopeLabel = $(".act-scope-btn span", w.el);
    if (scopeLabel && scopeLabel.textContent !== scopeShortLabel(s.scope)) {
      scopeLabel.textContent = scopeShortLabel(s.scope);
    }

    // Sync tab active classes & column headers if tab changed
    if (listEl.dataset.tab !== s.tab) {
      listEl.dataset.tab = s.tab;
      footerEl.dataset.tab = s.tab;
      const headEl = $(".act-head", w.el);
      if (headEl) {
        headEl.dataset.tab = s.tab;
        headEl.innerHTML = columnHeaderMarkup(w);
      }
      for (const b of $$(".act-tabs button", w.el)) {
        const isCurrent = b.dataset.do === "actTab:" + s.tab;
        b.classList.toggle("selected", isCurrent);
        b.setAttribute("aria-pressed", String(isCurrent));
      }
      forceRebuild = true;
    }

    // Check if existing DOM row sequence matches new process list (in-place cell update avoids detaching click targets!)
    const existingRows = $$(".act-row", listEl);
    const sameOrder = !forceRebuild && existingRows.length === rows.length && rows.length > 0 &&
      existingRows.every((el, idx) => el.dataset.proc === rows[idx].id);

    if (sameOrder) {
      const cols = COLUMNS[s.tab];
      for (let i = 0; i < rows.length; i++) {
        const p = rows[i];
        const rowEl = existingRows[i];
        const isSel = s.selected === p.id;
        rowEl.classList.toggle("current", isSel);
        rowEl.setAttribute("aria-selected", String(isSel));
        const badgeEl = $(".act-badge", rowEl);
        if (badgeEl) {
          const nextBadge = badgeTextFor(p);
          if (badgeEl.textContent !== nextBadge) badgeEl.textContent = nextBadge;
        }
        for (let c = 1; c < cols.length; c++) {
          const colKey = cols[c].key;
          const cell = $(`[data-col="${colKey}"]`, rowEl);
          if (!cell) continue;
          const nextText = cellValue(p, colKey);
          if (cell.textContent !== nextText) cell.textContent = nextText;
          const hot = (colKey === "cpu" && p.cpu >= 8) || (colKey === "energy" && p.energy >= 10) || (colKey === "preventSleep" && p.preventSleep);
          cell.classList.toggle("act-hot", hot);
        }
      }
    } else {
      const scrollTop = listEl.scrollTop;
      listEl.innerHTML = rows.length
        ? rows.map(p => rowMarkup(p, s.tab, s.selected)).join("")
        : blank("search", "没有匹配的进程", s.filter ? "请尝试其他关键词或切换显示范围" : "当前范围下没有运行中的进程");
      listEl.scrollTop = scrollTop;
    }

    const nextFooter = footerMarkup(s.tab, snap);
    if (lastFooterHtml.get(w) !== nextFooter || !footerEl.childElementCount) {
      lastFooterHtml.set(w, nextFooter);
      footerEl.innerHTML = nextFooter;
    }
  }

  function hasVisibleActivityWindow() {
    if (typeof document !== "undefined" && document.hidden) return false;
    for (const w of wins.values()) {
      if (w.app === "activity" && w.el?.isConnected && !w.el.hidden && (typeof visible !== "function" || visible(w))) {
        return true;
      }
    }
    return false;
  }

  function watchActivityWindow(w) {
    if (!w?.el || winObservers.has(w) || typeof MutationObserver !== "function") return;
    const obs = new MutationObserver(() => {
      if (!w.el.isConnected) {
        obs.disconnect();
        winObservers.delete(w);
        if (!hasVisibleActivityWindow()) stopTicker();
        return;
      }
      if (hasVisibleActivityWindow()) startTicker();
      else stopTicker();
    });
    obs.observe(w.el, { attributes: true, attributeFilter: ["hidden"] });
    winObservers.set(w, obs);
  }

  function refreshAll(forceRebuild = false) {
    latestSnapshot = buildTelemetrySnapshot(false);
    lastPrepareMs = performance.now();
    for (const w of wins.values()) {
      if (w.app === "activity" && w.el?.isConnected) updateWindow(w, forceRebuild);
    }
    if (modalType === "act-inspector" && inspectorState.id && !inspectorState.sampling) {
      renderInspectorSheet(inspectorState.id, inspectorState.tab, false);
    }
  }

  function onTick() {
    if (!hasVisibleActivityWindow()) {
      stopTicker();
      return;
    }
    ensureTelemetry(true);
    lastPrepareMs = performance.now();
    for (const w of wins.values()) {
      if (w.app === "activity" && w.el?.isConnected && !w.el.hidden && (typeof visible !== "function" || visible(w))) {
        updateWindow(w, false);
      }
    }
    if (modalType === "act-inspector" && inspectorState.id && !inspectorState.sampling) {
      updateInspectorLive(inspectorState.id);
    }
  }

  function startTicker() {
    if (!hasVisibleActivityWindow()) {
      stopTicker();
      return;
    }
    if (ticker) return;
    ticker = setInterval(onTick, 1500);
  }

  function stopTicker() {
    if (ticker) {
      clearInterval(ticker);
      ticker = null;
    }
  }

  // Dynamic Open Files & Ports collector (inspects REAL simulator wins, data.files, Safari URLs, Notes, etc.)
  function collectOpenFilesAndPorts(p) {
    const lines = [
      { kind: "file", path: p.bundle || "/Applications/MacDeck.app", note: "可执行文件" },
      { kind: "file", path: "/System/Library/Frameworks/AppKit.framework/Versions/C/AppKit", note: "共享框架" }
    ];

    if (p.kind === "app" && p.app) {
      const aw = appWindows(p.app);
      if (p.app === "finder") {
        for (const win of aw) {
          const tabs = win.state?.tabs || [];
          for (const t of tabs) {
            const dir = t.path?.[t.index];
            if (dir) {
              const path = typeof posixPath === "function" ? posixPath(dir) : ("/" + dir);
              lines.push({ kind: "folder", path, note: "访达标签页 · " + (typeof placeName === "function" ? placeName(dir) : dir) });
            }
          }
        }
        if (data?.shareMounted) lines.push({ kind: "folder", path: "/Volumes/Shared", note: "已装载网络共享" });
        if (data?.mounted) lines.push({ kind: "folder", path: "/Volumes/随行时钟", note: "已装载磁盘映像" });
      } else if (p.app === "safari") {
        for (const win of aw) {
          for (const tab of win.state?.browser || []) {
            const site = tab.history?.[tab.index];
            if (!site) continue;
            const det = typeof siteDetails === "function" ? siteDetails(site, tab) : null;
            const addr = det?.url || (site.startsWith("local~") ? (typeof devLocalDisplayUrl === "function" ? devLocalDisplayUrl(site) : "http://localhost:" + site.slice(6)) : (site === "home" ? "safari://startpage" : "https://" + site + ".mac/"));
            lines.push({ kind: "net", path: addr, note: det?.title || (site === "home" ? "起始页" : site) });
          }
        }
        if (isOnline()) {
          lines.push({ kind: "net", path: "TCP 192.0.2.12:51482 -> 192.0.2.1:443 (ESTABLISHED)", note: "HTTPS 套接字" });
        }
      } else if (p.app === "notes") {
        lines.push({ kind: "file", path: "/Users/guest/Library/Group Containers/group.com.apple.notes/NoteStore.sqlite", note: "备忘录数据库 (" + (data?.notes?.length || 0) + " 条)" });
        for (const win of aw) {
          const note = data?.notes?.find(n => n.id === win.state?.note);
          if (note) {
            const title = (note.body || "").split("\n")[0].trim() || "新建备忘录";
            lines.push({ kind: "file", path: "notes://local/" + note.id, note: "正在编辑 · " + title.slice(0, 28) });
          }
        }
      } else if (p.app === "text" || p.app === "preview" || p.app === "photos") {
        for (const win of aw) {
          const fid = win.state?.file;
          const f = fid && data?.files?.[fid];
          if (f) {
            const path = typeof posixPath === "function" ? posixPath(fid) : ("/Users/guest/" + f.name);
            const sz = typeof fileSize === "function" ? fileSize(f) : "";
            lines.push({ kind: "file", path, note: "已打开文稿" + (sz ? " · " + sz : "") });
          } else if (p.app === "text") {
            lines.push({ kind: "file", path: "/Users/guest/Documents/未命名草稿.txt", note: "内存草稿缓冲区" });
          }
        }
        if (p.app === "photos") {
          lines.push({ kind: "folder", path: "/Users/guest/Pictures/Photos Library.photoslibrary", note: "照片图库" });
        }
      } else if (p.app === "terminal") {
        let idx = 0;
        for (const win of aw) {
          for (const sess of win.state?.sessions || []) {
            const rawCwd = sess.cwd || "home";
            const cwdPath = typeof rawCwd === "string" && rawCwd.startsWith("/") ? rawCwd : (typeof posixPath === "function" ? posixPath(rawCwd) : "/Users/guest");
            lines.push({ kind: "folder", path: cwdPath, note: "工作目录 (zsh)" });
            lines.push({ kind: "port", path: "/dev/ttys00" + idx, note: "伪终端设备" });
            idx++;
          }
        }
        for (const dp of readDevProcesses()) {
          if (dp.port) {
            lines.push({ kind: "net", path: `TCP 127.0.0.1:${dp.port} (LISTEN)`, note: `${dp.name || "dev"} (PID ${dp.pid})` });
          } else {
            lines.push({ kind: "port", path: `pid:${dp.pid} ${dp.cmdline || dp.name || "dev"}`, note: dp.runState || "终端子进程" });
          }
        }
      } else if (p.app === "mail") {
        lines.push({ kind: "file", path: "/Users/guest/Library/Mail/V10/MailData/Envelope Index", note: "邮箱索引 (" + (data?.mail?.length || 0) + " 封)" });
        if (isOnline()) lines.push({ kind: "net", path: "TCP 192.0.2.12:52014 -> mail.mac.invalid:993 (ESTABLISHED)", note: "IMAPS 连接" });
      } else if (p.app === "calendar" || p.app === "reminders") {
        const count = p.app === "calendar" ? (data?.events?.length || 0) : (data?.reminders?.length || 0);
        lines.push({ kind: "file", path: "/Users/guest/Library/Calendars/Calendar.sqlitedb", note: count + " 条日程/事项记录" });
      } else if (p.app === "music" || p.app === "sounds") {
        const audio = isAudioPlaying();
        lines.push({ kind: "port", path: "/dev/coreaudio/output0", note: audio.any ? "音频流输出中 (48 kHz)" : "音频会话已就绪" });
      } else if (p.app === "activity") {
        lines.push({ kind: "port", path: "mach-port: com.apple.sysmond", note: "实时遥测采样通道" });
      }
    } else if (p.kind === "dev") {
      if (p.cwd) lines.push({ kind: "folder", path: p.cwd, note: "工作目录" });
      if (p.port) lines.push({ kind: "net", path: `TCP 127.0.0.1:${p.port} (LISTEN)`, note: `本地开发端口 · http://localhost:${p.port}` });
      if (p.cmdline) lines.push({ kind: "port", path: p.cmdline, note: "启动命令" });
      for (const entry of p.openFiles || []) {
        if (!entry) continue;
        if (typeof entry === "string") {
          const isTcp = /^(TCP|UDP)\s/i.test(entry);
          lines.push({ kind: isTcp ? "net" : "file", path: entry, note: isTcp ? "网络套接字" : "已打开文件" });
        } else if (typeof entry === "object") {
          lines.push({ kind: entry.kind || "file", path: String(entry.path || ""), note: String(entry.note || "已打开") });
        }
      }
    } else if (p.id === "sys-backupd") {
      lines.push({ kind: "folder", path: "/Volumes/Time Machine/Backups.backupdb", note: (data?.backups?.length || 0) + " 个本地时间机器快照" });
    } else if (p.id === "sys-mds_stores") {
      lines.push({ kind: "folder", path: "/System/Volumes/Data/.Spotlight-V100/Store-V2", note: "已索引 " + Object.keys(data?.files || {}).length + " 个文件" });
    } else if (p.id === "sys-safari_web") {
      for (const win of appWindows("safari")) {
        for (const tab of win.state?.browser || []) {
          const site = tab.history?.[tab.index];
          if (site && site !== "home") {
            const det = typeof siteDetails === "function" ? siteDetails(site, tab) : null;
            const addr = det?.url || (site.startsWith("local~") ? (typeof devLocalDisplayUrl === "function" ? devLocalDisplayUrl(site) : "http://localhost:" + site.slice(6)) : ("https://" + site + ".mac/"));
            lines.push({ kind: "net", path: addr, note: "WebKit 沙盒页面" });
          }
        }
      }
    } else if (p.id === "sys-coreaudiod") {
      lines.push({ kind: "port", path: "IOAudioEngine:/" + (data?.prefs?.outputDevice || "speakers"), note: "当前输出设备" });
    }

    lines.push(
      { kind: "port", path: "/private/var/run/syslog", note: "Unix 域日志套接字" },
      { kind: "port", path: "mach-port: com.apple.windowserver.active", note: "窗口服务 IPC 端口" }
    );
    return lines;
  }

  function generateSampleReport(p) {
    const now = new Date().toLocaleString("zh-CN");
    const appFrames = p.app === "safari" || p.id === "sys-safari_web"
      ? [
          "      + 1842 WebKit::WebProcess::runMainLoop()",
          "      +   1124 WebCore::Page::updateRendering()",
          "      +     718 WebCore::GraphicsLayerCA::commitLayerChanges()",
          "      +   718 CFRunLoopRunSpecific -> mach_msg2_trap"
        ]
      : p.app === "music" || p.id === "sys-coreaudiod"
      ? [
          "      + 1910 HALC_ProxyIOContext::IOWorkLoop()",
          "      +   1436 AudioConverterFillComplexBuffer",
          "      +     922 CoreAudio::RenderAudioFrames (48000 Hz)",
          "      +   474 mach_wait_until"
        ]
      : p.kind === "dev"
      ? [
          "      + 1960 uv_run (libuv / event loop)",
          "      +   1420 kqueue / kevent (listening on localhost socket)",
          "      +   540 v8::internal::Execution::Call / RuntimeDispatch"
        ]
      : p.app === "terminal"
      ? [
          "      + 1980 -[TTView keyDown:] / PTYReadDispatch",
          "      +   1612 select$DARWIN_EXTSN (waiting on /dev/ttys000)",
          "      +   368 CoreText::CTLineDraw"
        ]
      : p.app === "finder"
      ? [
          "      + 1945 TNodeSync::SynchronizeVolumeMetadata",
          "      +   1320 -[NSApplication nextEventMatchingMask:]",
          "      +   625 CFRunLoopRunSpecific -> mach_msg2_trap"
        ]
      : [
          "      + 1894 -[NSApplication(NSEventRouting) _nextEventMatchingEventMask:]",
          "      +   1520 ReceiveNextEventCommon (HIToolbox)",
          "      +     1498 CFRunLoopRunSpecific -> __CFRunLoopServiceMachPort",
          "      +       1498 mach_msg2_trap (libsystem_kernel.dylib)"
        ];

    return [
      `Sampling process ${p.pid} (${p.name}) for 3 seconds with 1 millisecond of run time between samples`,
      `Date/Time:       ${now}`,
      `OS Version:      macOS Tahoe 26.0 (26A340) · MacDeck`,
      `Process:         ${p.name} [${p.pid}]`,
      `Path:            ${p.bundle || "N/A"}`,
      `User:            ${p.user}    Parent Process: launchd [${p.ppid}]`,
      `CPU / Memory:    ${p.cpu.toFixed(1)}% CPU · ${fmtMemMB(p.mem)} · ${p.threads} threads`,
      ``,
      `Call graph:`,
      `  2000 Thread_0x${(p.pid * 37 + 4096).toString(16)} DispatchQueue_1: com.apple.main-thread (serial)`,
      `    + 2000 start (dyld) + 2476`,
      `    +   2000 main (${p.name}) + 164`,
      `    +     2000 NSApplicationMain (AppKit) + 880`,
      ...appFrames,
      ``,
      `  2000 Thread_0x${(p.pid * 41 + 8192).toString(16)}: com.apple.NSEventThread`,
      `    + 2000 _pthread_start -> _NSEventThread`,
      `    +   2000 CFRunLoopRunSpecific -> mach_msg2_trap`,
      ``,
      `Total number in stack (recursive counted multiple, when >=5):`,
      `  ${p.threads} threads active · 0 deadlocks detected · Sampling completed.`
    ].join("\n");
  }

  function inspectorTabBody(p, tab) {
    if (tab === "memory") {
      const realMem = p.mem;
      const virtMem = p.mem * 4.6 + 680;
      const sharedMem = p.mem * 0.24;
      const privateMem = p.mem * 0.76;
      const compMem = p.mem * 0.14;
      const pct = clamp((realMem / (TOTAL_MEM_GB * 1024)) * 100, 0.2, 100);
      return `<div class="act-inspect-grid">
        <div class="act-kv"><span>实际内存大小</span><b data-live="mem">${fmtMemMB(realMem)}</b></div>
        <div class="act-kv"><span>虚拟内存大小</span><b data-live="vmem">${fmtMemMB(virtMem)}</b></div>
        <div class="act-kv"><span>共享内存大小</span><b>${fmtMemMB(sharedMem)}</b></div>
        <div class="act-kv"><span>专用内存大小</span><b>${fmtMemMB(privateMem)}</b></div>
        <div class="act-kv"><span>压缩内存</span><b>${fmtMemMB(compMem)}</b></div>
        <div class="act-kv"><span>线程 / 端口</span><b data-live="tp">${p.threads} 线程 · ${p.ports} 端口</b></div>
      </div>
      <div class="act-mem-meter">
        <div><span>占 16.00 GB 物理内存比例</span><b>${pct.toFixed(2)}%</b></div>
        <div class="act-bar-track"><i style="width:${Math.max(2, pct).toFixed(1)}%"></i></div>
      </div>`;
    }
    if (tab === "stats") {
      const parentName = p.ppid === 0 ? "kernel_task (0)" : p.ppid === 486 ? "Safari 浏览器 (486)" : p.ppid === 528 ? "终端 (528)" : "launchd (1)";
      return `<div class="act-inspect-grid">
        <div class="act-kv"><span>进程标识符 (PID)</span><b>${p.pid}</b></div>
        <div class="act-kv"><span>父进程</span><b>${esc(parentName)}</b></div>
        <div class="act-kv"><span>用户</span><b>${esc(p.user)}</b></div>
        <div class="act-kv"><span>运行状态</span><b>${esc(p.runState)}${p.kind === "app" ? "（" + p.winCount + " 个窗口）" : ""}</b></div>
        <div class="act-kv"><span>% CPU / CPU 时间</span><b data-live="cpu">${p.cpu.toFixed(1)}% · ${fmtCpuTime(p.cpuTime)}</b></div>
        <div class="act-kv"><span>上下文切换</span><b data-live="ctx">${fmtInt(p.ctxSwitches)}</b></div>
        <div class="act-kv"><span>App 电能小憩</span><b>${p.appNap ? "是（已节能）" : "否"}</b></div>
        <div class="act-kv"><span>阻止睡眠</span><b>${p.preventSleep ? "是" : "否"}</b></div>
      </div>`;
    }
    // files
    const list = collectOpenFilesAndPorts(p);
    const rows = list.map(entry => {
      const glyph = entry.kind === "folder" ? "folder" : entry.kind === "net" ? "globe" : entry.kind === "port" ? "radio" : "file";
      return `<div class="act-file-row">${icon(glyph, 14)}<div><code>${esc(entry.path)}</code><small>${esc(entry.note)}</small></div></div>`;
    }).join("");
    return `<div class="act-files-box scroll">${rows}</div>`;
  }

  function renderInspectorSheet(id, tab = "memory", emit = true) {
    const snap = latestSnapshot || ensureTelemetry(false);
    const p = snap.byId.get(id);
    if (!p) return toast("所选进程已结束。");

    inspectorState.id = id;
    inspectorState.tab = tab;
    inspectorState.sampling = false;

    const tabsMarkup = [
      ["memory", "内存"],
      ["stats", "统计数据"],
      ["files", "打开的文件和端口"]
    ].map(([k, label]) =>
      `<button type="button" data-do="actInspectTab:${k}" class="${tab === k ? "selected" : ""}">${label}</button>`
    ).join("");

    const quitLabel = p.respawn ? "重新开启" : "退出";
    const forceLabel = p.respawn ? "强制重启" : "强制退出";
    const stopDisabled = p.critical ? " disabled" : "";

    overlay("act-inspector", `<section class="sheet glass act-inspect-sheet" role="dialog" aria-label="${esc(p.name)} 进程检查器">
      <header class="act-inspect-head">
        ${procGlyphMarkup(p, 34)}
        <div class="act-inspect-title">
          <h3>${esc(p.name)}</h3>
          <small>PID ${p.pid} · ${esc(p.user)} · ${esc(p.runState)}</small>
        </div>
        <button type="button" class="tool" data-do="dismiss" title="关闭" aria-label="关闭检查器">${icon("x", 16)}</button>
      </header>
      <nav class="segments act-inspect-tabs">${tabsMarkup}</nav>
      <div class="act-inspect-body">${inspectorTabBody(p, tab)}</div>
      <footer class="act-inspect-foot">
        <button type="button" class="soft" data-do="actSample:${esc(p.id)}">${icon("code", 14)}取样</button>
        <span class="grow"></span>
        <button type="button" class="soft" data-do="actQuit:${esc(p.id)}"${stopDisabled}>${quitLabel}</button>
        ${!p.critical ? `<button type="button" class="act-danger-btn" data-do="actForceAsk:${esc(p.id)}">${forceLabel}</button>` : ""}
        <button type="button" class="primary" data-do="dismiss">完成</button>
      </footer>
    </section>`);

    if (emit) signal("activityInspect", p.id);
  }

  function renderSampleView(id) {
    const snap = latestSnapshot || ensureTelemetry(false);
    const p = snap.byId.get(id);
    if (!p) return toast("所选进程已结束。");

    inspectorState.id = id;
    inspectorState.sampling = true;
    inspectorState.sampleText = generateSampleReport(p);

    overlay("act-inspector", `<section class="sheet glass act-inspect-sheet act-sample-sheet" role="dialog" aria-label="${esc(p.name)} 进程取样">
      <header class="act-inspect-head">
        ${procGlyphMarkup(p, 32)}
        <div class="act-inspect-title">
          <h3>${esc(p.name)} — 进程取样</h3>
          <small>PID ${p.pid} · 采样间隔 1 ms · 共 2000 帧</small>
        </div>
        <button type="button" class="tool" data-do="dismiss" title="关闭" aria-label="关闭取样">${icon("x", 16)}</button>
      </header>
      <pre class="act-sample-pre scroll">${esc(inspectorState.sampleText)}</pre>
      <footer class="act-inspect-foot">
        <button type="button" class="soft" data-do="actSampleBack">返回检查器</button>
        <button type="button" class="soft" data-do="actCopySample">${icon("copy", 14)}拷贝取样</button>
        <span class="grow"></span>
        <button type="button" class="primary" data-do="dismiss">完成</button>
      </footer>
    </section>`);

    signal("activitySample", p.id);
  }

  function updateInspectorLive(id) {
    const snap = latestSnapshot;
    const p = snap?.byId.get(id);
    if (!p || modalType !== "act-inspector") return;
    const memEl = $("[data-live=mem]", shade);
    if (memEl) memEl.textContent = fmtMemMB(p.mem);
    const vmemEl = $("[data-live=vmem]", shade);
    if (vmemEl) vmemEl.textContent = fmtMemMB(p.mem * 4.6 + 680);
    const tpEl = $("[data-live=tp]", shade);
    if (tpEl) tpEl.textContent = `${p.threads} 线程 · ${p.ports} 端口`;
    const cpuEl = $("[data-live=cpu]", shade);
    if (cpuEl) cpuEl.textContent = `${p.cpu.toFixed(1)}% · ${fmtCpuTime(p.cpuTime)}`;
    const ctxEl = $("[data-live=ctx]", shade);
    if (ctxEl) ctxEl.textContent = fmtInt(p.ctxSwitches);
  }

  // Execute termination or realistic respawn for user apps, daemons, and background helpers
  function terminateProcess(id, forced = false) {
    if (!id) return;
    const snap = latestSnapshot || ensureTelemetry(false);
    const p = snap.byId.get(id);

    // User app (standard MacDeck app id)
    if (appInfo[id]) {
      if (id === "finder") {
        const newPid = respawnProcess("finder");
        route("kill:finder");
        signal("stopped", "finder");
        toast("已重新开启「访达」（PID " + newPid + "）");
        refreshAll(true);
        return;
      }
      route("kill:" + id);
      signal("stopped", id);
      refreshAll(true);
      return;
    }

    if (!p) return;
    if (p.critical) {
      toast("无法退出系统核心进程 kernel_task（PID 0）。");
      return;
    }

    if (p.respawn) {
      const newPid = respawnProcess(id);
      if (id === "sys-dock" && typeof drawDock === "function") drawDock();
      signal("stopped", id);
      toast(`「${p.name}」已由 launchd 重新启动（新 PID ${newPid}）`);
      refreshAll(true);
      return;
    }

    if (p.kind === "dev") {
      if (typeof devKillProcess === "function") devKillProcess(p.pid, forced);
      signal("stopped", id);
      signal("devCmd", "kill");
      toast((forced ? "已强制终止" : "已停止") + "「" + p.name + "」（PID " + p.pid + "）");
      refreshAll(true);
      for (const win of wins.values()) {
        if (win.app === "safari" && safariPage(win.state)?.startsWith("local~")) draw(win);
        else if (win.app === "terminal" && win.state?.inspector) draw(win);
      }
      return;
    }

    if (p.kind === "helper") {
      stoppedHelpers.add(id);
      signal("stopped", id);
      toast("已停止后台项目「" + p.name + "」");
      refreshAll(true);
      return;
    }

    // Non-respawn daemon (e.g. Safari Web Content / screencapture)
    if (id === "sys-screencapture" && isRecordingActive() && typeof stopRecording === "function") {
      stopRecording(true);
      signal("stopped", id);
      toast("已停止屏幕录制进程 screencapture");
      refreshAll(true);
      return;
    }
    stoppedDaemons.add(id);
    signal("stopped", id);
    toast((forced ? "已强制退出" : "已退出") + "「" + p.name + "」");
    refreshAll(true);
  }

  function confirmStopProcess(id, forceDefault = false) {
    const snap = latestSnapshot || ensureTelemetry(false);
    const p = snap.byId.get(id);
    const isApp = !!appInfo[id];
    const label = isApp ? nameOf(id) : (p?.name || id);

    if (p?.critical) {
      toast("无法退出系统核心进程 kernel_task（PID 0）。");
      return;
    }

    const isRespawn = id === "finder" || !!p?.respawn;
    const title = isRespawn
      ? `重新开启「${label}」？`
      : forceDefault
        ? `强制退出「${label}」？`
        : `退出「${label}」？`;
    const detail = isRespawn
      ? `此系统组件会在退出后自动重新启动（分配新 PID）。操作仅针对练习桌面。`
      : forceDefault
        ? `将立即终止「${label}」且不保存未存储更改。操作仅针对练习桌面。`
        : `操作仅针对练习桌面中的应用。如果应用无响应，可选择强制退出。`;
    const acceptLabel = isRespawn ? "重新开启" : forceDefault ? "强制退出" : "退出";
    const iconApp = isApp ? id : (p?.kind === "dev" ? "terminal" : "activity");

    dialog(title, detail, acceptLabel, () => {
      terminateProcess(id, forceDefault);
    }, null, iconApp);

    if (!isRespawn && !forceDefault) {
      $("footer", shade)?.insertAdjacentHTML(
        "afterbegin",
        `<button type="button" class="act-danger-btn" data-do="forceProcess:${esc(id)}">强制退出</button>`
      );
    }
  }

  function findActivityWin(w) {
    if (w?.app === "activity") return w;
    if (front?.app === "activity") return front;
    return [...wins.values()].find(win => win.app === "activity") || null;
  }

  function handleCommand(action, arg, w, el) {
    const aw = findActivityWin(w);
    switch (action) {
      case "process": {
        if (!aw) return true;
        aw.state.selected = arg;
        updateWindow(aw, false);
        signal("process", arg);
        return true;
      }
      case "actTab": {
        if (!aw || !TABS.some(([id]) => id === arg)) return true;
        const s = initWindowState(aw);
        s.tab = arg;
        if (!s.sort[arg]) s.sort[arg] = { ...DEFAULT_SORT[arg] };
        updateWindow(aw, true);
        signal("activityTab", arg);
        return true;
      }
      case "actScopeMenu": {
        if (!aw) return true;
        const cur = initWindowState(aw).scope;
        const items = SCOPES.map(([id, label]) => [
          "actScope:" + id,
          (cur === id ? "✓　" : "") + label
        ]);
        if (el) menuFor(el, items, "menu", false);
        return true;
      }
      case "actScope": {
        if (!aw || !SCOPES.some(([id]) => id === arg)) return true;
        aw.state.scope = arg;
        updateWindow(aw, true);
        signal("activityScope", arg);
        return true;
      }
      case "actSort": {
        if (!aw) return true;
        const s = initWindowState(aw);
        const cur = s.sort[s.tab] || { ...DEFAULT_SORT[s.tab] };
        if (cur.col === arg) cur.dir = cur.dir < 0 ? 1 : -1;
        else { cur.col = arg; cur.dir = arg === "name" || arg === "user" ? 1 : -1; }
        s.sort[s.tab] = cur;
        const headEl = $(".act-head", aw.el);
        if (headEl) headEl.innerHTML = columnHeaderMarkup(aw);
        updateWindow(aw, true);
        signal("activitySort", arg, cur.dir);
        return true;
      }
      case "detailsApp": {
        const id = aw?.state.selected;
        if (!id) return true;
        renderInspectorSheet(id, "memory", true);
        return true;
      }
      case "actInspectTab": {
        if (inspectorState.id && ["memory", "stats", "files"].includes(arg)) {
          renderInspectorSheet(inspectorState.id, arg, false);
        }
        return true;
      }
      case "actSample": {
        const id = arg || aw?.state.selected || inspectorState.id;
        if (id) renderSampleView(id);
        return true;
      }
      case "actSampleSel": {
        const id = aw?.state.selected;
        if (id) renderSampleView(id);
        return true;
      }
      case "actSampleBack": {
        if (inspectorState.id) renderInspectorSheet(inspectorState.id, inspectorState.tab || "memory", false);
        return true;
      }
      case "actCopySample": {
        if (inspectorState.sampleText) {
          if (typeof rememberClip === "function") rememberClip(inspectorState.sampleText);
          navigator.clipboard?.writeText?.(inspectorState.sampleText).catch(() => {});
          toast("已将取样堆栈拷贝到剪贴板");
        }
        return true;
      }
      case "stopApp": {
        const id = aw?.state.selected;
        if (!id) return true;
        confirmStopProcess(id, false);
        return true;
      }
      case "actQuit": {
        if (arg) confirmStopProcess(arg, false);
        return true;
      }
      case "actForceAsk": {
        if (arg) confirmStopProcess(arg, true);
        return true;
      }
      case "forceProcess": {
        closeModal();
        terminateProcess(arg, true);
        return true;
      }
      case "actRefresh": {
        ensureTelemetry(true);
        for (const win of wins.values()) if (win.app === "activity") updateWindow(win, false);
        return true;
      }
      case "actFocusSearch": {
        if (aw) {
          const input = $("[data-input=appSearch]", aw.el);
          if (input) { input.focus(); input.select(); }
        }
        return true;
      }
      default:
        return false;
    }
  }

  function handleKey(event, key, cmd, w) {
    if (modalType === "act-inspector" && cmd && key === "i") {
      event.preventDefault();
      closeModal();
      return true;
    }
    if (!w || w.app !== "activity") return false;
    const typing = event.target?.matches("input,textarea,[contenteditable=true]");

    if (typing && event.target.dataset.input === "appSearch" && key === "escape" && event.target.value) {
      event.preventDefault();
      event.target.value = "";
      w.state.filter = "";
      updateWindow(w, true);
      return true;
    }

    if (cmd && !event.shiftKey) {
      if (!event.altKey && ["1", "2", "3", "4", "5"].includes(key)) {
        event.preventDefault();
        handleCommand("actTab", TABS[Number(key) - 1][0], w);
        return true;
      }
      if (!event.altKey && key === "i" && w.state.selected) {
        event.preventDefault();
        handleCommand("detailsApp", "", w);
        return true;
      }
      if (!event.altKey && key === "f") {
        event.preventDefault();
        handleCommand("actFocusSearch", "", w);
        return true;
      }
      if (!event.altKey && key === "r") {
        event.preventDefault();
        handleCommand("actRefresh", "", w);
        return true;
      }
      if (event.altKey && key === "s" && w.state.selected) {
        event.preventDefault();
        handleCommand("actSampleSel", "", w);
        return true;
      }
    }

    if (!cmd && !event.altKey && !typing) {
      if (key === "arrowdown" || key === "arrowup") {
        const rows = $$(".act-row", w.el);
        if (!rows.length) return false;
        event.preventDefault();
        const curIdx = rows.findIndex(r => r.dataset.proc === w.state.selected);
        const nextIdx = curIdx < 0
          ? (key === "arrowdown" ? 0 : rows.length - 1)
          : clamp(curIdx + (key === "arrowdown" ? 1 : -1), 0, rows.length - 1);
        const nextId = rows[nextIdx].dataset.proc;
        w.state.selected = nextId;
        updateWindow(w, false);
        rows[nextIdx].scrollIntoView({ block: "nearest" });
        signal("process", nextId);
        return true;
      }
      if (key === "enter" && w.state.selected) {
        event.preventDefault();
        handleCommand("detailsApp", "", w);
        return true;
      }
      if ((key === "backspace" || key === "delete") && w.state.selected) {
        event.preventDefault();
        handleCommand("stopApp", "", w);
        return true;
      }
    }
    return false;
  }

  function buildMenus(type, w) {
    const aw = findActivityWin(w);
    const s = aw ? initWindowState(aw) : { tab: "cpu", scope: "mine", selected: null };
    const hasSel = !!s.selected;
    const snap = latestSnapshot || ensureTelemetry(false);
    const sel = hasSel ? snap.byId.get(s.selected) : null;

    if (type === "view") {
      return [
        ["actScope:all", (s.scope === "all" ? "✓　" : "") + "所有进程"],
        ["actScope:mine", (s.scope === "mine" ? "✓　" : "") + "我的进程"],
        ["actScope:windowed", (s.scope === "windowed" ? "✓　" : "") + "窗口进程"],
        null,
        ...TABS.map(([id, label], i) => ["actTab:" + id, (s.tab === id ? "✓　" : "") + label, "⌘" + (i + 1)]),
        null,
        ["detailsApp", "检查进程…", "⌘I", !hasSel],
        ["actSampleSel", "对进程取样…", "⌥⌘S", !hasSel],
        ["stopApp", "退出进程…", "", !hasSel || !!sel?.critical],
        null,
        ["actRefresh", "立即更新", "⌘R"]
      ];
    }
    if (type === "file") {
      return [
        ["detailsApp", "检查进程…", "⌘I", !hasSel],
        ["actSampleSel", "对进程取样…", "⌥⌘S", !hasSel],
        ["stopApp", "退出进程…", "", !hasSel || !!sel?.critical]
      ];
    }
    if (type === "edit") {
      return [["actFocusSearch", "查找进程…", "⌘F"]];
    }
    return [];
  }

  function prepare(w) {
    if (w && w.app === "activity") {
      watchActivityWindow(w);
      ensureTelemetry(false);
      updateWindow(w, false);
      lastPrepareMs = performance.now();
      lastStructSig = `${running.size}|${wins.size}|${devProcSig()}`;
      if (hasVisibleActivityWindow()) startTicker();
      else stopTicker();
      return;
    }
    // Called without argument (e.g. from syncChrome) -> skip if no visible activity window or updated recently
    if (!hasVisibleActivityWindow()) {
      stopTicker();
      return;
    }
    const now = performance.now();
    const structSig = `${running.size}|${wins.size}|${devProcSig()}`;
    if (now - lastPrepareMs < 250 && structSig === lastStructSig) {
      startTicker();
      return;
    }
    lastPrepareMs = now;
    lastStructSig = structSig;
    ensureTelemetry(false);
    latestSnapshot = buildTelemetrySnapshot(false);
    for (const win of wins.values()) {
      if (win.app === "activity" && win.el?.isConnected && !win.el.hidden && (typeof visible !== "function" || visible(win))) {
        watchActivityWindow(win);
        updateWindow(win, false);
      }
    }
    startTicker();
  }

  function cleanup() {
    stopTicker();
    lastPrepareMs = 0;
    lastStructSig = "";
    stoppedDaemons.clear();
    stoppedHelpers.clear();
    inspectorState.id = null;
    inspectorState.sampling = false;
    inspectorState.sampleText = "";
    if (modalType === "act-inspector") closeModal();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopTicker();
    } else if (hasVisibleActivityWindow()) {
      startTicker();
    }
  });

  // Event listeners scoped strictly to Activity Monitor Pro
  document.addEventListener("input", e => {
    if (e.target.dataset.input === "appSearch") {
      const w = getWin(e.target);
      if (w?.app === "activity") {
        w.state.filter = e.target.value;
        updateWindow(w, true);
      }
    }
  });

  document.addEventListener("dblclick", e => {
    const row = e.target.closest(".win.activity .act-row[data-proc]");
    if (!row) return;
    const w = getWin(row);
    if (!w) return;
    w.state.selected = row.dataset.proc;
    updateWindow(w, false);
    renderInspectorSheet(row.dataset.proc, "memory", true);
  });

  return {
    view: renderView,
    command: handleCommand,
    key: handleKey,
    prepare,
    cleanup,
    menus: buildMenus
  };
})();

function activityProView(w) { return _actPro.view(w); }
function activityProCommand(action, arg, w, el) { return _actPro.command(action, arg, w, el); }
function activityProKey(event, key, cmd, w) { return _actPro.key(event, key, cmd, w); }
function prepareActivityPro(w) { return _actPro.prepare(w); }
function cleanupActivityPro() { return _actPro.cleanup(); }
function activityProMenus(type, w) { return _actPro.menus(type, w); }
