"use strict";

const securityDefaultPrefs = {
  autoEmptyTrash: false,
  gatekeeper: "identified",
  fileVault: false,
  firewall: true
};

const _secPro = (() => {
  const DISK_TOTAL = 256e9;
  const MACOS_BYTES = 18.4e9;
  const SYSDATA_BYTES = 11.2e9;
  const QUARANTINED_APP = "QuickBench.app";

  // Realistic simulated app bundle sizes (bytes) for built-in & installable apps
  const APP_BUNDLE_BYTES = {
    safari: 218e6, photos: 192e6, music: 165e6, finder: 146e6, mail: 134e6,
    class: 124e6, store: 118e6, messages: 112e6, settings: 96e6, preview: 94e6,
    calendar: 88e6, phone: 86e6, shortcuts: 82e6, notes: 76e6, reminders: 64e6,
    sketch: 58e6, sounds: 48e6, terminal: 44e6, contacts: 42e6, activity: 38e6,
    clock: 36e6, text: 34e6, units: 32e6, calculator: 28e6, weather: 54e6, shot: 22e6, time: 26e6
  };

  const STORAGE_CATS = [
    { id: "apps", label: "应用程序", glyph: "app-window", color: "#ef4444" },
    { id: "documents", label: "文稿", glyph: "files", color: "#2589ec" },
    { id: "photos", label: "照片", glyph: "images", color: "#f5b700" },
    { id: "media", label: "PDF 与媒体", glyph: "clapperboard", color: "#9b51e0" },
    { id: "archives", label: "归档与安装包", glyph: "archive", color: "#f28524" },
    { id: "backups", label: "时间机器快照", glyph: "history", color: "#22ae62" },
    { id: "trash", label: "废纸篓", glyph: "trash-2", color: "#6e7787" }
  ];

  const TCC_SCOPES = [
    {
      id: "fullDisk",
      label: "完全磁盘访问权限",
      glyph: "hard-drive",
      color: "#6366f1",
      desc: "允许以下应用程序访问系统资源库、受保护目录与时间机器数据。",
      apps: ["terminal", "finder"]
    },
    {
      id: "screenRecording",
      label: "屏幕录制与系统录音",
      glyph: "scan",
      color: "#ec4899",
      desc: "允许以下应用程序捕获屏幕画面与录制窗口内容。",
      apps: ["shot"]
    },
    {
      id: "filesFolders",
      label: "文件和文件夹",
      glyph: "folder",
      color: "#0ea5e9",
      desc: "允许以下应用程序读取和保存桌面、文稿与下载文件夹中的项目。",
      apps: ["finder", "text", "preview"]
    },
    {
      id: "photos",
      label: "照片",
      glyph: "images",
      color: "#f59e0b",
      desc: "允许以下应用程序访问练习室照片图库。",
      apps: ["photos", "notes", "mail"]
    },
    {
      id: "microphone",
      label: "麦克风",
      glyph: "audio-lines",
      color: "#ef4444",
      desc: "允许以下应用程序访问内建或蓝牙麦克风进行录音与语音输入。",
      apps: ["notes", "safari", "messages"]
    }
  ];

  const HELPER_DEFS = [
    {
      id: "updater",
      name: "MacDeck 更新助手",
      process: "MacDeckUpdateAgent",
      vendor: "MacDeck",
      desc: "检查组件完整性与本地版本发布信息",
      glyph: "cloud-download",
      color: "#2589ec",
      pid: 412,
      cpu: 0.3,
      memMB: 28.4,
      threads: 3,
      user: "练习账户",
      defaultOn: true
    },
    {
      id: "timemachine",
      name: "时间机器同步服务",
      process: "TimeMachineHelper",
      vendor: "Apple 模拟服务",
      desc: "维护本地快照索引并在空闲时整理历史版本",
      glyph: "history",
      color: "#22ae62",
      pid: 438,
      cpu: 0.6,
      memMB: 46.2,
      threads: 4,
      user: "root",
      defaultOn: true
    },
    {
      id: "cloudsync",
      name: "云盘同步扩展",
      process: "CloudSyncExtension",
      vendor: "iCloud 模拟扩展",
      desc: "同步访达 iCloud 云盘目录与文稿变更状态",
      glyph: "cloud",
      color: "#0ea5e9",
      pid: 465,
      cpu: 0.4,
      memMB: 52.8,
      threads: 5,
      user: "练习账户",
      defaultOn: true
    },
    {
      id: "audiobridge",
      name: "音频虚拟桥接",
      process: "CoreAudioBridgeAgent",
      vendor: "音频扩展",
      desc: "提供虚拟音频路由与低延迟混音通道",
      glyph: "audio-lines",
      color: "#9333ea",
      pid: 491,
      cpu: 0.8,
      memMB: 34.6,
      threads: 3,
      user: "_coreaudiod",
      defaultOn: false
    }
  ];

  let activeSheetCat = null;
  let activeSheetSelected = null;
  let topicsRegistered = false;

  function ensureState() {
    if (typeof data === "undefined" || !data) return null;
    data.prefs ??= {};
    for (const [k, v] of Object.entries(securityDefaultPrefs)) {
      if (data.prefs[k] === undefined) data.prefs[k] = v;
    }
    const sec = (data.security ??= {});
    sec.approvedApps ??= [];
    sec.recoveryKey ??= "M4DK-9F2X-7Q8L-3VN6-R5CP-8T2H";
    sec.permissions ??= {};
    for (const scope of TCC_SCOPES) {
      sec.permissions[scope.id] ??= {};
      for (const app of scope.apps) {
        if (sec.permissions[scope.id][app] === undefined) {
          sec.permissions[scope.id][app] = true;
        }
      }
    }
    sec.loginItems ??= ["notes"];
    sec.helpers ??= {};
    for (const h of HELPER_DEFS) {
      if (sec.helpers[h.id] === undefined) sec.helpers[h.id] = h.defaultOn;
    }
    return sec;
  }

  function fmtBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 字节";
    if (bytes < 1000) return Math.round(bytes) + " 字节";
    if (bytes < 1e6) return (bytes / 1e3).toFixed(1) + " KB";
    if (bytes < 1e9) return (bytes / 1e6).toFixed(1) + " MB";
    return (bytes / 1e9).toFixed(2) + " GB";
  }

  function itemBytes(f) {
    if (!f) return 0;
    const raw = typeof fileBytes === "function" ? fileBytes(f) : undefined;
    if (Number.isFinite(raw) && raw >= 0) {
      if (raw > 0 || f.kind === "text") return raw;
    }
    if (f.kind === "zip") {
      if (Array.isArray(f.packed) && f.packed.length) {
        const sum = f.packed.reduce((acc, [, child]) => acc + itemBytes(child), 0);
        return Math.max(4096, Math.round(sum * 0.72));
      }
      return 24000;
    }
    if (f.kind === "dmg") return 18.4e6;
    if (f.kind === "app") return APP_BUNDLE_BYTES[f.app] || 42e6;
    if (f.kind === "pdf") return 420e3;
    if (f.kind === "movie") return 14.5e6;
    if (f.kind === "alias") return 1024;
    return 0;
  }

  function pathLabel(parentId) {
    if (!parentId) return "Macintosh HD";
    const trail = parents(parentId).map(placeName);
    return trail.length ? trail.join(" › ") : placeName(parentId);
  }

  function folderByteTotal(folderId) {
    let total = 0;
    for (const [id, f] of entries()) {
      if (id === folderId || f.kind === "folder") continue;
      if (parents(f.parent).includes(folderId)) total += itemBytes(f);
    }
    return total;
  }

  function buildStorageSnapshot() {
    const buckets = {
      apps: [],
      documents: [],
      photos: [],
      media: [],
      archives: [],
      backups: [],
      trash: []
    };

    // Installed apps (built-in + removable installed apps in data.files)
    const fileAppMap = new Map();
    for (const [id, f] of entries()) {
      if (f.kind === "app" && !trashed(id)) fileAppMap.set(f.app, id);
    }
    for (const app of availableApps()) {
      const fileId = fileAppMap.get(app) || null;
      buckets.apps.push({
        id: fileId || "app-" + app,
        app,
        fileId,
        name: nameOf(app) + ".app",
        location: utilities.includes(app) ? "应用程序 › 实用工具" : "应用程序",
        bytes: APP_BUNDLE_BYTES[app] || 42e6,
        removable: !!fileId
      });
    }

    // Files in VFS
    for (const [id, f] of entries()) {
      if (trashed(id)) {
        if (f.parent === "trash" || f.kind !== "folder") {
          const bytes = f.kind === "folder" ? folderByteTotal(id) : itemBytes(f);
          // Avoid duplicating children already accounted for inside top-level trashed folder in total sum:
          // We list top-level trash items + non-folder items directly in trash for clean drill-down.
          if (f.parent === "trash") {
            buckets.trash.push({
              id,
              file: f,
              name: f.name,
              location: f.origin ? "原位置：" + pathLabel(f.origin) : "废纸篓",
              bytes,
              isTrash: true
            });
          }
        }
        continue;
      }
      if (f.kind === "folder" || f.kind === "app") continue;
      const bytes = itemBytes(f);
      const row = { id, file: f, name: f.name, location: pathLabel(f.parent), bytes, isTrash: false };
      if (f.kind === "image") buckets.photos.push(row);
      else if (f.kind === "pdf" || f.kind === "movie") buckets.media.push(row);
      else if (f.kind === "zip" || f.kind === "dmg") buckets.archives.push(row);
      else buckets.documents.push(row);
    }

    // Time Machine backup snapshots
    const backups = data.backups || [];
    backups.forEach((snap, idx) => {
      const snapFiles = Object.values(snap.files || {});
      const contentBytes = snapFiles.reduce((acc, f) => acc + (f.kind === "folder" ? 0 : itemBytes(f)), 0);
      buckets.backups.push({
        id: "backup-" + idx,
        index: idx,
        name: "快照 · " + new Date(snap.time).toLocaleString("zh-CN"),
        location: snapFiles.length + " 个练习项目",
        bytes: contentBytes + 512e3
      });
    });

    for (const list of Object.values(buckets)) {
      list.sort((a, b) => b.bytes - a.bytes || a.name.localeCompare(b.name, "zh-CN"));
    }

    const totals = {};
    for (const [k, list] of Object.entries(buckets)) {
      totals[k] = list.reduce((acc, item) => acc + item.bytes, 0);
    }
    const userUsed = Object.values(totals).reduce((a, b) => a + b, 0);
    const totalUsed = Math.min(DISK_TOTAL, userUsed + MACOS_BYTES + SYSDATA_BYTES);
    const available = Math.max(0, DISK_TOTAL - totalUsed);

    return { buckets, totals, userUsed, totalUsed, available };
  }

  function refreshUI() {
    if (typeof refreshSettings === "function") refreshSettings();
    else {
      for (const w of wins.values()) {
        if (w.app === "settings") draw(w);
      }
    }
  }

  function generateRecoveryKey() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const segs = [];
    for (let s = 0; s < 6; s++) {
      let part = "";
      for (let i = 0; i < 4; i++) {
        part += chars[Math.floor(Math.random() * chars.length)];
      }
      segs.push(part);
    }
    return segs.join("-");
  }

  function renderStorage() {
    ensureState();
    const snap = buildStorageSnapshot();
    const trashCount = snap.buckets.trash.length;
    const trashBytes = snap.totals.trash;
    const backupCount = snap.buckets.backups.length;
    const backupBytes = snap.totals.backups;

    const segments = [
      ...STORAGE_CATS.map(c => ({ ...c, bytes: snap.totals[c.id], interactive: true })),
      { id: "macos", label: "macOS 26", glyph: "layers", color: "#8b93a1", bytes: MACOS_BYTES, interactive: false },
      { id: "sysdata", label: "系统数据", glyph: "settings-2", color: "#b9c0cc", bytes: SYSDATA_BYTES, interactive: false }
    ];

    const visibleSegs = segments.filter(seg => seg.bytes > 0);
    const barMarkup = visibleSegs.map(seg => {
      const pct = Math.max(0.45, (seg.bytes / DISK_TOTAL) * 100);
      const tip = `${seg.label} · ${fmtBytes(seg.bytes)}`;
      if (seg.interactive) {
        return `<button type="button" class="sec-bar-seg" data-do="secStorageCat:${seg.id}" data-cat="${seg.id}" style="flex:${pct.toFixed(4)} 1 6px;background:${seg.color}" title="${esc(tip)}" aria-label="${esc(tip)}"></button>`;
      }
      return `<span class="sec-bar-seg static" data-cat="${seg.id}" style="flex:${pct.toFixed(4)} 1 6px;background:${seg.color}" title="${esc(tip)}"></span>`;
    }).join("");
    const freePct = Math.max(8, (snap.available / DISK_TOTAL) * 100);

    const legendMarkup = visibleSegs.map(seg => `
      <span class="sec-legend-item" title="${esc(seg.label + " · " + fmtBytes(seg.bytes))}">
        <i style="background:${seg.color}"></i><span>${esc(seg.label)}</span>
      </span>`).join("");

    const catRows = STORAGE_CATS.map(cat => {
      const list = snap.buckets[cat.id];
      const size = snap.totals[cat.id];
      const countText = cat.id === "backups"
        ? (list.length ? list.length + " 份快照" : "尚未备份")
        : (list.length + " 个项目");
      return `<div class="device-row sec-cat-row" data-storage-cat="${cat.id}">
        <i class="sec-badge" style="background:${cat.color}">${icon(cat.glyph, 16)}</i>
        <button type="button" class="sec-cat-main" data-do="secStorageCat:${cat.id}">
          <span>${esc(cat.label)}<small>${esc(countText)}</small></span>
        </button>
        <strong class="sec-size">${esc(fmtBytes(size))}</strong>
        ${button("secStorageCat:" + cat.id, "查看" + cat.label + "详情", "info", "", "tool sec-info-btn")}
      </div>`;
    }).join("");

    const systemRows = `
      <div class="device-row sec-cat-row muted">
        <i class="sec-badge" style="background:#8b93a1">${icon("layers", 16)}</i>
        <span>macOS 26<small>macOS Tahoe 26.0 · 系统宗卷</small></span>
        <strong class="sec-size">${esc(fmtBytes(MACOS_BYTES))}</strong>
      </div>
      <div class="device-row sec-cat-row muted">
        <i class="sec-badge" style="background:#9ca3af">${icon("settings-2", 16)}</i>
        <span>系统数据<small>缓存、日志、字体与模拟系统资源</small></span>
        <strong class="sec-size">${esc(fmtBytes(SYSDATA_BYTES))}</strong>
      </div>`;

    return `
      <section class="sec-storage-hero">
        <div class="sec-storage-head">
          <div class="sec-drive-title">
            <i class="sec-drive-icon">${icon("hard-drive", 20)}</i>
            <div><b>Macintosh HD</b><small>APFS 宗卷 · 可用 ${esc(fmtBytes(snap.available))}</small></div>
          </div>
          <span class="sec-capacity-num">已用 ${esc(fmtBytes(snap.totalUsed))} / 共 256 GB</span>
        </div>
        <div class="sec-capacity-bar" role="img" aria-label="Macintosh HD 储存空间使用分布">
          ${barMarkup}
          <span class="sec-bar-free" style="flex:${freePct.toFixed(4)} 1 24px" title="可用空间 · ${esc(fmtBytes(snap.available))}"></span>
        </div>
        <div class="sec-legend">${legendMarkup}</div>
      </section>

      <h3>建议</h3>
      <div class="device-group sec-card">
        <div class="device-row sec-rec-row">
          <i class="sec-badge" style="background:#6e7787">${icon("trash-2", 16)}</i>
          <span>清空废纸篓<small>${trashCount ? `废纸篓中有 ${trashCount} 个项目（${fmtBytes(trashBytes)}）` : "废纸篓已是空的"}</small></span>
          <button type="button" class="device-button" data-do="secEmptyTrash" ${trashCount ? "" : "disabled"}>清空废纸篓…</button>
        </div>
        ${switcher("autoEmptyTrash", "30 天后自动移除废纸篓项目", "在废纸篓中保留超过 30 天的练习项目将自动清除。")}
        <div class="device-row sec-rec-row">
          <i class="sec-badge" style="background:#22ae62">${icon("history", 16)}</i>
          <span>管理时间机器备份<small>${backupCount ? `已保存 ${backupCount} 份模拟快照（${fmtBytes(backupBytes)}）` : "尚未创建本地时间机器快照"}</small></span>
          ${button("page:backup", "管理时间机器备份", "history", "时间机器…", "device-button")}
        </div>
      </div>

      <h3>储存类别</h3>
      <div class="device-group sec-card">
        ${catRows}
        ${systemRows}
      </div>

      <div class="sec-storage-footer">
        ${button("bin", "打开废纸篓", "trash-2", "废纸篓　" + childrenOf("trash").length + " 项", "side")}
      </div>
      ${typeof storageHostDiskCard === "function" ? storageHostDiskCard() : ""}`;
  }

  function openStorageSheet(catId) {
    ensureState();
    const cat = STORAGE_CATS.find(c => c.id === catId);
    if (!cat) return;
    activeSheetCat = catId;
    const snap = buildStorageSnapshot();
    const items = snap.buckets[catId] || [];
    const total = snap.totals[catId] || 0;
    if (!items.some(it => it.id === activeSheetSelected)) {
      activeSheetSelected = items[0]?.id || null;
    }

    let listHtml = "";
    if (!items.length) {
      listHtml = blank(cat.glyph, "暂无" + cat.label, catId === "trash" ? "移到废纸篓的文件会显示在这里。" : "此类别目前没有占用空间的项目。");
    } else if (catId === "apps") {
      listHtml = items.map(item => `
        <div class="sec-sheet-row ${activeSheetSelected === item.id ? "selected" : ""}" data-sheet-id="${esc(item.id)}">
          <button type="button" class="sec-sheet-pick" data-do="secSheetSelect:${esc(item.id)}">
            ${art(item.app, 28)}
            <span><b>${esc(item.name)}</b><small>${esc(item.location)}${item.removable ? " · 可卸载" : " · 系统内置"}</small></span>
          </button>
          <strong class="sec-size">${esc(fmtBytes(item.bytes))}</strong>
          <div class="sec-row-actions">
            ${button("secOpenApp:" + item.app, "打开 " + nameOf(item.app), "play", "", "tool")}
            ${item.removable ? button("secTrashFile:" + item.fileId, "移到废纸篓", "trash-2", "", "tool sec-danger-tool") : ""}
          </div>
        </div>`).join("");
    } else if (catId === "backups") {
      listHtml = items.map(item => `
        <div class="sec-sheet-row">
          <div class="sec-sheet-pick static">
            <i class="sec-badge" style="background:#22ae62">${icon("database-backup", 16)}</i>
            <span><b>${esc(item.name)}</b><small>${esc(item.location)}</small></span>
          </div>
          <strong class="sec-size">${esc(fmtBytes(item.bytes))}</strong>
        </div>`).join("");
    } else {
      listHtml = items.map(item => `
        <div class="sec-sheet-row ${activeSheetSelected === item.id ? "selected" : ""}" data-sheet-id="${esc(item.id)}">
          <button type="button" class="sec-sheet-pick" data-do="secSheetSelect:${esc(item.id)}">
            ${fileArt(item.id, item.file, 28)}
            <span><b>${esc(item.name)}</b><small>${esc(item.location)}</small></span>
          </button>
          <strong class="sec-size">${esc(fmtBytes(item.bytes))}</strong>
          <div class="sec-row-actions">
            ${button("secQuickLook:" + item.id, "快速查看（空格）", "eye", "", "tool")}
            ${!item.isTrash ? button("secReveal:" + item.id, "在访达中显示", "folder-open", "", "tool") : ""}
            ${item.isTrash
              ? button("secPutBack:" + item.id, "放回原处", "archive-restore", "", "tool") +
                button("secDeleteFile:" + item.id, "彻底删除", "octagon-x", "", "tool sec-danger-tool")
              : button("secTrashFile:" + item.id, "移到废纸篓", "trash-2", "", "tool") +
                button("secDeleteFile:" + item.id, "彻底删除", "octagon-x", "", "tool sec-danger-tool")}
          </div>
        </div>`).join("");
    }

    const extraFooter = catId === "trash"
      ? `<button type="button" class="danger" data-do="secEmptyTrash" ${items.length ? "" : "disabled"}>清空废纸篓…</button>`
      : catId === "backups"
        ? `${button("secBackupNow", "立即备份", "database-backup", "立即备份", "soft")}${button("browseBackup", "浏览时间机器", "history", "浏览时间机器", "soft")}`
        : `<small class="sec-sheet-tip">选中文件后按空格可快速查看，按大小降序排列</small>`;

    overlay("sec-storage-sheet", `
      <section class="glass sec-sheet" role="dialog" aria-label="${esc(cat.label)}储存详情" data-sec-cat="${esc(cat.id)}">
        <header>
          <i class="sec-badge" style="background:${cat.color}">${icon(cat.glyph, 16)}</i>
          <div class="sec-sheet-title"><b>${esc(cat.label)}</b><small>${items.length} 项 · 共 ${esc(fmtBytes(total))}</small></div>
          <span class="grow"></span>
          ${button("dismiss", "关闭", "x")}
        </header>
        <div class="sec-sheet-list scroll">${listHtml}</div>
        <footer>
          ${extraFooter}
          <span class="grow"></span>
          ${button("dismiss", "完成", "", "完成", "primary")}
        </footer>
      </section>`);
  }

  function renderPrivacy(w) {
    const sec = ensureState();
    const p = data.prefs;
    const expanded = w?.state?.secScope || null;
    const approved = sec.approvedApps.includes(QUARANTINED_APP);
    const gatekeeper = p.gatekeeper === "store" ? "store" : "identified";

    const permRows = TCC_SCOPES.map(scope => {
      const isOpen = expanded === scope.id;
      const allowedCount = scope.apps.filter(app => sec.permissions[scope.id]?.[app] !== false).length;
      const appItems = isOpen ? `
        <div class="sec-perm-body">
          <p class="sec-perm-desc">${esc(scope.desc)}</p>
          ${scope.apps.map(app => {
            const on = sec.permissions[scope.id]?.[app] !== false;
            const hint = scope.id === "fullDisk" && app === "terminal"
              ? (on ? "已允许 · 可访问系统资源库与全部目录" : "已拒绝 · 终端访问 /Library 或 /System 时将提示 Operation not permitted")
              : (on ? "已允许访问" : "已关闭访问权限");
            return `<button type="button" class="setting-line sec-perm-app" data-do="secPerm:${scope.id}@${app}" role="switch" aria-checked="${on}">
              <span class="sec-app-label">${art(app, 26)}<span><b>${esc(nameOf(app))}</b><small>${esc(hint)}</small></span></span>
              <i class="switch"></i>
            </button>`;
          }).join("")}
        </div>` : "";

      return `<div class="sec-perm-item ${isOpen ? "open" : ""}">
        <button type="button" class="device-row sec-perm-head" data-do="secPermScope:${scope.id}" aria-expanded="${isOpen}">
          <i class="sec-badge" style="background:${scope.color}">${icon(scope.glyph, 16)}</i>
          <span>${esc(scope.label)}<small>${allowedCount} / ${scope.apps.length} 个应用已允许</small></span>
          ${icon(isOpen ? "chevron-down" : "chevron-right", 16)}
        </button>
        ${appItems}
      </div>`;
    }).join("");

    const quarantineCard = approved
      ? `<div class="sec-quarantine approved">
          <div class="sec-quarantine-info">
            <i class="sec-q-icon ok">${icon("circle-check", 18)}</i>
            <div>
              <b>已允许“${QUARANTINED_APP}”打开</b>
              <small>已手动添加 Gatekeeper 例外并移除隔离标记。</small>
            </div>
          </div>
          ${button("secGatekeeperReset", "重新测试隔离拦截", "rotate-ccw", "重新模拟拦截", "device-button")}
        </div>`
      : `<div class="sec-quarantine blocked">
          <div class="sec-quarantine-info">
            <i class="sec-q-icon warn">${icon("octagon-x", 18)}</i>
            <div>
              <b>已阻止“${QUARANTINED_APP}”打开，因为 Apple 无法验证它是否包含恶意软件。</b>
              <small>来自未知开发者的下载项目已被 Gatekeeper 拦截。</small>
            </div>
          </div>
          ${button("secGatekeeperAllow:" + QUARANTINED_APP, "仍要打开 " + QUARANTINED_APP, "", "仍要打开", "device-button sec-allow-btn")}
        </div>`;

    return `
      <h3>隐私权</h3>
      <div class="device-group sec-card sec-perm-group">${permRows}</div>

      <h3>安全性</h3>
      <div class="device-group sec-card">
        <div class="sec-subhead">允许从以下位置下载的应用程序</div>
        <button type="button" class="device-row sec-radio-row" data-do="secGatekeeper:store" role="radio" aria-checked="${gatekeeper === "store"}">
          <i class="sec-radio-dot"></i>
          <span>App Store<small>仅允许来自官方 App Store 的应用程序。</small></span>
        </button>
        <button type="button" class="device-row sec-radio-row" data-do="secGatekeeper:identified" role="radio" aria-checked="${gatekeeper === "identified"}">
          <i class="sec-radio-dot"></i>
          <span>App Store 和已知开发者<small>允许来自 App Store 以及通过公证的已知开发者应用。</small></span>
        </button>
        <div class="sec-quarantine-wrap">${quarantineCard}</div>
      </div>

      <h3>磁盘与网络防护</h3>
      <div class="device-group sec-card">
        <div class="sec-shield-block">
          <button type="button" class="setting-line sec-shield-row" data-do="secFileVault" role="switch" aria-checked="${!!p.fileVault}">
            <span class="sec-app-label">
              <i class="sec-badge" style="background:#2380f5">${icon(p.fileVault ? "lock-keyhole" : "lock-keyhole-open", 16)}</i>
              <span>
                <b>文件保险箱 <em class="sec-pill ${p.fileVault ? "on" : "off"}">${p.fileVault ? "已开启" : "已关闭"}</em></b>
                <small>${p.fileVault ? "Macintosh HD 已启用模拟全盘加密保护。" : "加密启动磁盘上的所有文件，防止未经授权的访问。"}</small>
              </span>
            </span>
            <i class="switch"></i>
          </button>
          <div class="sec-shield-sub">
            <small>${p.fileVault ? "恢复密钥已生成并保存在本地模拟保险库中" : "开启后可查看个人恢复密钥"}</small>
            ${button("secRecoveryKey", "查看恢复密钥", "key-round", "恢复密钥…", "device-button")}
          </div>
        </div>

        <div class="sec-shield-block">
          <button type="button" class="setting-line sec-shield-row" data-do="secFirewall" role="switch" aria-checked="${!!p.firewall}">
            <span class="sec-app-label">
              <i class="sec-badge" style="background:#22ae62">${icon("globe", 16)}</i>
              <span>
                <b>防火墙 <em class="sec-pill ${p.firewall ? "on" : "off"}">${p.firewall ? "已开启" : "已关闭"}</em></b>
                <small>${p.firewall ? "正在阻止未经授权的传入网络连接与端口扫描。" : "当前未过滤传入网络连接，建议在公共网络下开启。"}</small>
              </span>
            </span>
            <i class="switch"></i>
          </button>
        </div>
      </div>`;
  }

  function renderLoginItems() {
    const sec = ensureState();
    const items = (sec.loginItems || []).filter(app => appInfo[app] && isInstalled(app) && !["apps", "shot", "time"].includes(app));

    const loginRows = items.length
      ? items.map(app => `
        <div class="device-row sec-login-row">
          ${art(app, 28)}
          <span>${esc(nameOf(app))}<small>应用程序 · 登录时自动打开</small></span>
          ${button("secLoginRemove:" + app, "移除 " + nameOf(app), "minus", "", "tool sec-remove-btn")}
        </div>`).join("")
      : `<div class="sec-empty-row">暂无登录时打开的应用程序</div>`;

    const helperRows = HELPER_DEFS.map(h => {
      const on = !!sec.helpers[h.id];
      return `<button type="button" class="setting-line sec-helper-row" data-do="secHelper:${h.id}" role="switch" aria-checked="${on}">
        <span class="sec-app-label">
          <i class="sec-badge" style="background:${h.color}">${icon(h.glyph, 16)}</i>
          <span>
            <b>${esc(h.name)}</b>
            <small>${esc(h.vendor)} · ${esc(h.desc)}</small>
          </span>
        </span>
        <i class="switch"></i>
      </button>`;
    }).join("");

    return `
      <h3>登录时打开</h3>
      <p class="sec-intro">这些应用程序会在重新启动或退出登录并再次进入模拟桌面时自动打开。</p>
      <div class="device-group sec-card">
        ${loginRows}
        <div class="sec-login-bar">
          ${button("secLoginAdd", "添加登录项", "plus", "添加应用…", "device-button")}
          <small>${items.length} 个登录项</small>
        </div>
      </div>

      <h3>允许在后台</h3>
      <p class="sec-intro">开启的后台项目可在未打开主应用时执行辅助任务，并会实时显示在「活动监视器」的进程列表中。</p>
      <div class="device-group sec-card">${helperRows}</div>`;
  }

  function openLoginPicker() {
    const sec = ensureState();
    const existing = new Set(sec.loginItems || []);
    const candidates = availableApps().filter(app => !["apps", "shot", "time"].includes(app) && !existing.has(app));

    const rows = candidates.length
      ? candidates.map(app => `
        <button type="button" class="device-row sec-picker-row" data-do="secLoginPick:${app}">
          ${art(app, 28)}
          <span>${esc(nameOf(app))}<small>添加到登录项</small></span>
          ${icon("plus", 16)}
        </button>`).join("")
      : blank("circle-check", "所有已安装应用都已添加", "可以先从列表中移除不需要自启动的应用。");

    overlay("sec-login-picker", `
      <section class="glass sec-sheet sec-picker-sheet" role="dialog" aria-label="添加登录项">
        <header>
          <i class="sec-badge" style="background:#2589ec">${icon("plus", 16)}</i>
          <div class="sec-sheet-title"><b>选择登录时打开的应用</b><small>点按任意应用即可加入列表</small></div>
          <span class="grow"></span>
          ${button("dismiss", "关闭", "x")}
        </header>
        <div class="sec-sheet-list scroll"><div class="device-group sec-card">${rows}</div></div>
        <footer>
          <span class="grow"></span>
          ${button("dismiss", "取消", "", "取消", "soft")}
        </footer>
      </section>`);
  }

  function openGatekeeperConfirm(appName) {
    overlay("sec-gatekeeper-sheet", `
      <section class="glass device-sheet sec-confirm-sheet" role="dialog" aria-label="确认打开应用">
        <i class="sec-modal-badge warn">${icon("lock-keyhole", 24)}</i>
        <h3>仍要打开“${esc(appName)}”？</h3>
        <p>macOS 无法验证“${esc(appName)}”的开发者。批准后，练习室将移除该应用的模拟隔离标记并将其加入已信任例外列表。</p>
        <footer>
          ${button("dismiss", "取消", "", "取消", "soft")}
          ${button("secGatekeeperConfirm:" + appName, "仍要打开", "", "仍要打开", "primary")}
        </footer>
      </section>`);
    $(".primary", shade)?.focus();
  }

  function openRecoveryKeySheet() {
    const sec = ensureState();
    const on = !!data.prefs.fileVault;
    overlay("sec-recovery-sheet", `
      <section class="glass device-sheet sec-recovery-sheet" role="dialog" aria-label="文件保险箱恢复密钥">
        <i class="sec-modal-badge ok">${icon("key-round", 24)}</i>
        <h3>文件保险箱恢复密钥</h3>
        <p>${on ? "文件保险箱已开启。如果忘记登录密码，可使用下方模拟个人恢复密钥解锁 Macintosh HD。" : "当前文件保险箱尚未开启。启用后，此模拟个人恢复密钥可用于紧急解锁启动磁盘。"}</p>
        <div class="sec-key-box"><code>${esc(sec.recoveryKey)}</code></div>
        <footer>
          ${button("secCopyRecoveryKey", "拷贝恢复密钥", "copy", "拷贝", "soft")}
          ${button("secRotateRecoveryKey", "生成新密钥", "rotate-cw", "刷新密钥", "soft")}
          <span class="grow"></span>
          ${button("dismiss", "完成", "", "完成", "primary")}
        </footer>
      </section>`);
  }

  function doTrashFile(id, returnCat) {
    const f = data.files[id];
    if (!f || trashed(id)) return;
    if (f.kind === "app" && running.has(f.app)) {
      return toast("请先退出应用，再移到废纸篓。");
    }
    const execute = () => {
      const cur = data.files[id];
      if (!cur || trashed(id)) return;
      checkpoint();
      cur.origin = cur.parent;
      cur.parent = "trash";
      cur.date = Date.now();
      syncFiles();
      refreshUI();
      toast("已将「" + cur.name + "」移到废纸篓");
      signal("storageClean", "trash", id);
      if (returnCat) openStorageSheet(returnCat);
    };
    if (typeof warnLockedTrash === "function" && warnLockedTrash([id], execute)) return;
    execute();
  }

  function doDeleteFile(id, returnCat) {
    const f = data.files[id];
    if (!f) return;
    if (f.kind === "app" && running.has(f.app)) {
      return toast("请先退出应用，再彻底删除。");
    }
    const name = f.name;
    dialog("彻底删除「" + name + "」？", "此项目将被永久删除，无法从废纸篓放回。", "彻底删除", () => {
      if (!data.files[id]) return;
      const toDelete = entries().filter(([k]) => k === id || parents(k).includes(id));
      for (const [k] of toDelete) delete data.files[k];
      resetSelection();
      syncFiles();
      pruneShots();
      refreshUI();
      toast("已彻底删除「" + name + "」");
      signal("storageClean", "delete", id);
      if (returnCat) openStorageSheet(returnCat);
    }, null, "settings");
  }

  function doPutBackFile(id, returnCat) {
    const f = data.files[id];
    if (!f || f.parent !== "trash") return;
    checkpoint();
    const dir = f.kind === "app" ? "apps" : targetFolder(f.origin) ? f.origin : "desktop";
    f.name = uniqueName(f.name, dir);
    f.parent = dir;
    delete f.origin;
    syncFiles();
    refreshUI();
    toast("已将「" + f.name + "」放回" + placeName(dir));
    signal("putback", id);
    if (returnCat) openStorageSheet(returnCat);
  }

  function doEmptyTrash() {
    const trashedEntries = entries().filter(([k]) => trashed(k));
    if (!trashedEntries.length) return toast("废纸篓已经是空的。");
    const returnCat = modalType === "sec-storage-sheet" ? activeSheetCat : null;
    const snap = buildStorageSnapshot();
    const count = snap.buckets.trash.length || trashedEntries.length;
    const bytes = snap.totals.trash;
    dialog("清倒废纸篓？", `将永久删除废纸篓中的 ${count} 个项目（预计释放 ${fmtBytes(bytes)}）。`, "清倒", () => {
      const list = entries().filter(([k]) => trashed(k));
      for (const [k] of list) delete data.files[k];
      resetSelection();
      syncFiles();
      pruneShots();
      refreshUI();
      toast("已清空废纸篓，释放 " + fmtBytes(bytes));
      signal("empty");
      signal("storageClean", "emptyTrash");
      if (returnCat) openStorageSheet(returnCat);
    }, null, "settings");
  }

  function command(action, arg, w) {
    const sec = ensureState();
    if (!sec) return false;
    switch (action) {
      case "secStorageCat":
        openStorageSheet(arg);
        signal("storageCategory", arg);
        return true;

      case "secSheetSelect":
        activeSheetSelected = arg;
        for (const row of $$(".sec-sheet-row", shade)) {
          row.classList.toggle("selected", row.dataset.sheetId === arg);
        }
        return true;

      case "secQuickLook":
        if (data.files[arg]) {
          closeModal();
          quickLook(arg);
        }
        return true;

      case "secReveal":
        if (data.files[arg]) {
          closeModal();
          reveal(arg);
        }
        return true;

      case "secOpenApp":
        if (appInfo[arg]) {
          closeModal();
          launch(arg);
        }
        return true;

      case "secTrashFile":
        doTrashFile(arg, modalType === "sec-storage-sheet" ? activeSheetCat : null);
        return true;

      case "secDeleteFile":
        doDeleteFile(arg, modalType === "sec-storage-sheet" ? activeSheetCat : null);
        return true;

      case "secPutBack":
        doPutBackFile(arg, modalType === "sec-storage-sheet" ? activeSheetCat : null);
        return true;

      case "secEmptyTrash":
        doEmptyTrash();
        return true;

      case "secBackupNow":
        if (typeof backupNow === "function") backupNow();
        refreshUI();
        if (modalType === "sec-storage-sheet" && activeSheetCat === "backups") openStorageSheet("backups");
        return true;

      case "secGatekeeper":
        if (arg === "store" || arg === "identified") {
          data.prefs.gatekeeper = arg;
          save();
          refreshUI();
          signal("gatekeeper", arg);
        }
        return true;

      case "secGatekeeperAllow":
        openGatekeeperConfirm(arg || QUARANTINED_APP);
        return true;

      case "secGatekeeperConfirm": {
        const appName = arg || QUARANTINED_APP;
        if (!sec.approvedApps.includes(appName)) sec.approvedApps.push(appName);
        closeModal();
        save();
        refreshUI();
        toast("已批准“" + appName + "”打开并移除隔离标记。");
        signal("gatekeeperAllow", appName);
        return true;
      }

      case "secGatekeeperReset":
        sec.approvedApps = sec.approvedApps.filter(name => name !== QUARANTINED_APP);
        save();
        refreshUI();
        toast("已恢复“" + QUARANTINED_APP + "”的隔离拦截演示。");
        return true;

      case "secPermScope": {
        const win = w?.app === "settings" ? w : recent("settings");
        if (win) {
          win.state.secScope = win.state.secScope === arg ? null : arg;
          redrawSettings(win);
        }
        return true;
      }

      case "secPerm": {
        const [scopeId, app] = (arg || "").split("@");
        if (!scopeId || !app) return true;
        sec.permissions[scopeId] ??= {};
        const next = !(sec.permissions[scopeId][app] !== false);
        sec.permissions[scopeId][app] = next;
        save();
        refreshUI();
        signal("privacyPermission", scopeId + ":" + app, next);
        return true;
      }

      case "secFileVault": {
        const next = !data.prefs.fileVault;
        data.prefs.fileVault = next;
        save();
        refreshUI();
        toast(next ? "文件保险箱已开启（模拟加密）" : "文件保险箱已关闭");
        signal("fileVault", next);
        return true;
      }

      case "secRecoveryKey":
        openRecoveryKeySheet();
        return true;

      case "secCopyRecoveryKey":
        if (typeof recordClip === "function") recordClip({ text: sec.recoveryKey });
        navigator.clipboard?.writeText?.(sec.recoveryKey).catch(() => {});
        toast("已拷贝模拟恢复密钥");
        return true;

      case "secRotateRecoveryKey":
        sec.recoveryKey = generateRecoveryKey();
        save();
        openRecoveryKeySheet();
        toast("已生成新的模拟恢复密钥");
        return true;

      case "secFirewall": {
        const next = !data.prefs.firewall;
        data.prefs.firewall = next;
        save();
        refreshUI();
        toast(next ? "防火墙已开启" : "防火墙已关闭");
        signal("firewall", next);
        return true;
      }

      case "secLoginAdd":
        openLoginPicker();
        return true;

      case "secLoginPick":
        if (appInfo[arg] && isInstalled(arg) && !["apps", "shot", "time"].includes(arg)) {
          if (!sec.loginItems.includes(arg)) sec.loginItems.push(arg);
          closeModal();
          save();
          refreshUI();
          toast("已将「" + nameOf(arg) + "」添加到登录项");
          signal("loginItemAdd", arg);
        }
        return true;

      case "secLoginRemove":
        sec.loginItems = (sec.loginItems || []).filter(item => item !== arg);
        save();
        refreshUI();
        toast("已从登录项中移除「" + nameOf(arg) + "」");
        signal("loginItemRemove", arg);
        return true;

      case "secHelper": {
        const def = HELPER_DEFS.find(h => h.id === arg);
        if (!def) return true;
        const next = !sec.helpers[arg];
        sec.helpers[arg] = next;
        save();
        refreshUI();
        if (typeof refreshActivity === "function") refreshActivity();
        if (typeof prepareActivityPro === "function") prepareActivityPro();
        signal("backgroundHelper", arg, next);
        return true;
      }

      default:
        return false;
    }
  }

  function permissionAllowed(scope, app) {
    const sec = ensureState();
    if (!sec) return true;
    const bucket = sec.permissions?.[scope];
    if (!bucket || !Object.hasOwn(bucket, app)) return true;
    return !!bucket[app];
  }

  function backgroundHelpers() {
    const sec = ensureState();
    if (!sec) return [];
    return HELPER_DEFS
      .filter(h => !!sec.helpers[h.id])
      .map(h => ({
        id: h.id,
        name: h.name,
        process: h.process,
        label: h.name,
        vendor: h.vendor,
        desc: h.desc,
        glyph: h.glyph,
        pid: h.pid,
        cpu: h.cpu,
        mem: h.memMB,
        memMB: h.memMB,
        memory: h.memMB,
        threads: h.threads,
        user: h.user,
        enabled: true,
        daemon: true,
        helper: true
      }));
  }

  function runLoginItems() {
    const sec = ensureState();
    if (!sec || (typeof training !== "undefined" && training)) return [];
    const launched = [];
    const seen = new Set();
    for (const app of sec.loginItems || []) {
      if (seen.has(app) || !appInfo[app] || !isInstalled(app)) continue;
      if (["apps", "shot", "time"].includes(app)) continue;
      seen.add(app);
      if (!running.has(app) && ![...wins.values()].some(w => w.app === app)) {
        launch(app);
        launched.push(app);
      }
    }
    return launched;
  }

  function registerTopics() {
    if (topicsRegistered || typeof settingTopics === "undefined") return;
    topicsRegistered = true;
    // Note: intentionally excludes restricted legacy search test terms.
    settingTopics.push(
      ["privacy", "隐私与安全性", "隐私 安全 权限 保护 privacy security", "secPermScope:fullDisk"],
      ["privacy", "安全性与 Gatekeeper", "gatekeeper 开发者 应用程序 下载 仍要打开 App Store 隔离", "secGatekeeper:identified"],
      ["privacy", "全盘访问权限", "完全磁盘访问权限 隐私权 磁盘 访问 终端 full disk access tcc", "secPermScope:fullDisk"],
      ["privacy", "录屏与捕获权限", "截屏 录屏 屏幕录制 系统录音 隐私权 screen recording", "secPermScope:screenRecording"],
      ["privacy", "文件和文件夹权限", "访达 文稿 隐私权 files folders", "secPermScope:filesFolders"],
      ["privacy", "照片与设备权限", "相册 麦克风 录音 隐私权 photos microphone", "secPermScope:photos"],
      ["privacy", "文件保险箱", "FileVault 加密 磁盘加密 恢复密钥 保护", "secFileVault"],
      ["privacy", "防火墙", "firewall 网络 防护 入站连接 安全", "secFirewall"],
      ["loginItems", "登录项与扩展", "开机 启动 自启动 登录时打开 后台 扩展 login items startup", "secLoginAdd"],
      ["loginItems", "允许在后台", "后台项目 后台进程 辅助程序 扩展 background helpers", "secHelper:updater"],
      ["storage", "清空废纸篓与储存建议", "垃圾桶 废纸篓 自动移除 30天 释放空间 优化储存", "toggle:autoEmptyTrash"],
      ["storage", "查看大文件与分类占用", "应用程序 文稿 照片 媒体 归档 占用 磁盘空间", "secStorageCat:apps"]
    );
  }

  // Space-bar Quick Look support inside Storage category drill-down sheet
  document.addEventListener("keydown", e => {
    if (typeof modalType === "undefined" || modalType !== "sec-storage-sheet") return;
    if (e.key !== " " || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target?.matches?.("input,textarea,select")) return;
    if (!activeSheetSelected || !data?.files?.[activeSheetSelected]) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    closeModal();
    quickLook(activeSheetSelected);
  }, true);

  return {
    renderStorage,
    renderPrivacy,
    renderLoginItems,
    command,
    permissionAllowed,
    backgroundHelpers,
    runLoginItems,
    registerTopics
  };
})();

function storageProSettings() {
  return _secPro.renderStorage();
}
function privacySettings(w) {
  return _secPro.renderPrivacy(w);
}
function loginItemsSettings() {
  return _secPro.renderLoginItems();
}
function securitySettingsCommand(action, arg, w, el) {
  return _secPro.command(action, arg, w, el);
}
function secPermissionAllowed(scope, app) {
  return _secPro.permissionAllowed(scope, app);
}
function secBackgroundHelpers() {
  return _secPro.backgroundHelpers();
}
function secRunLoginItems() {
  return _secPro.runLoginItems();
}
function registerSecurityTopics() {
  return _secPro.registerTopics();
}

if (typeof settingTopics !== "undefined") registerSecurityTopics();
