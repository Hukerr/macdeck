"use strict";

const _radioPro = (() => {
  const BAR_COUNT = 24;
  const DIR_CACHE_TTL_MS = 10 * 60 * 1000;
  const DIR_CACHE_MAX = 24;
  const MAX_FAVORITES = 40;
  const RB_BASES = [
    "https://de1.api.radio-browser.info",
    "https://nl1.api.radio-browser.info"
  ];

  const CURATED_STATIONS = [
    {
      id: "lofi",
      name: "Lo-Fi 专注电台",
      subtitle: "温暖电钢和弦 + 轻柔律动",
      desc: "温暖电钢和弦与柔和低保真律动，陪伴学习与编码专注时光。",
      genre: "Lo-Fi",
      tag: "lofi",
      badge: "78 BPM · 专注",
      glyph: "focus",
      gradient: "linear-gradient(135deg, #3c226d 0%, #8f4391 52%, #ef8460 100%)",
      accent: "#f08460",
      accent2: "#b45cf5"
    },
    {
      id: "jazz",
      name: "深夜爵士电台",
      subtitle: "舒缓七和弦 Rhodes + 轻拨贝斯",
      desc: "柔和午夜 Rhodes 七和弦搭配轻拨低音贝斯，营造微醺爵士氛围。",
      genre: "Jazz",
      tag: "jazz",
      badge: "66 BPM · 爵士",
      glyph: "moon",
      gradient: "linear-gradient(135deg, #131f42 0%, #273c75 54%, #c2803c 100%)",
      accent: "#e2a254",
      accent2: "#5e86f7"
    },
    {
      id: "classical",
      name: "晨光钢琴电台",
      subtitle: "柔和分解和弦旋律",
      desc: "温和澄澈的毛毡钢琴分解和弦旋律，适合晨间阅读与思绪沉淀。",
      genre: "Classical",
      tag: "classical",
      badge: "72 BPM · 钢琴",
      glyph: "sun",
      gradient: "linear-gradient(135deg, #c9684c 0%, #e5a365 52%, #689ed4 100%)",
      accent: "#f3b06b",
      accent2: "#7ab4f5"
    },
    {
      id: "rain",
      name: "雨夜白噪音",
      subtitle: "立体声滤波细雨声，学习专注",
      desc: "独立双声道粉红滤波细雨与微弱滴答声，自然遮蔽环境干扰。",
      genre: "Ambient",
      tag: "ambient",
      badge: "立体声 · 细雨",
      glyph: "cloud",
      gradient: "linear-gradient(135deg, #19283e 0%, #2f4e6d 52%, #57849c 100%)",
      accent: "#6ec5e9",
      accent2: "#4d7ef0"
    },
    {
      id: "ocean",
      name: "海岸浪声",
      subtitle: "周期性呼吸感潮汐声",
      desc: "约 9 秒周期的呼吸感潮汐拍岸与轻柔浪花退潮声景，深度放松。",
      genre: "Chill",
      tag: "chill",
      badge: "潮汐 · 放松",
      glyph: "compass",
      gradient: "linear-gradient(135deg, #094563 0%, #147e98 52%, #54bbc9 100%)",
      accent: "#48d6de",
      accent2: "#2e90fa"
    },
    {
      id: "cafe",
      name: "咖啡馆氛围",
      subtitle: "温和环境底噪 + 轻缓氛围音垫",
      desc: "温暖咖啡馆环境室噪搭配缓慢呼吸的氛围音垫，轻松写作办公。",
      genre: "Ambient",
      tag: "ambient",
      badge: "室噪 · 氛围",
      glyph: "clock",
      gradient: "linear-gradient(135deg, #3a2117 0%, #75462d 55%, #c58852 100%)",
      accent: "#e2a76f",
      accent2: "#e86a7c"
    }
  ];

  const CURATED_MAP = Object.fromEntries(CURATED_STATIONS.map(s => [s.id, s]));

  const GENRE_PILLS = [
    { id: "lofi", label: "Lo-Fi", queryTag: "lofi" },
    { id: "jazz", label: "Jazz", queryTag: "jazz" },
    { id: "classical", label: "Classical", queryTag: "classical" },
    { id: "ambient", label: "Ambient", queryTag: "ambient" },
    { id: "news", label: "News", queryTag: "news" },
    { id: "chill", label: "Chill", queryTag: "chill" }
  ];

  const radioState = {
    playing: false,
    activeId: "curated~lofi",
    source: "curated", // "curated" | "directory"
    profileId: "lofi",
    title: CURATED_STATIONS[0].name,
    subtitle: CURATED_STATIONS[0].subtitle,
    country: "MacDeck 精选",
    badge: CURATED_STATIONS[0].badge,
    glyph: CURATED_STATIONS[0].glyph,
    gradient: CURATED_STATIONS[0].gradient,
    accent: CURATED_STATIONS[0].accent,
    accent2: CURATED_STATIONS[0].accent2,
    streamUrl: "",
    homepage: "",
    activeGenre: "lofi",
    query: ""
  };

  const dirState = {
    status: "idle", // "idle" | "loading" | "ready" | "error"
    mode: "tag",    // "tag" | "search"
    term: "lofi",
    items: [],
    error: "",
    fetchedAt: 0
  };

  const dirCache = new Map();
  let fetchSeq = 0;
  let searchTimer = null;

  // Web Audio & Visualizer resources
  let audioCtx = null;
  let masterGain = null;
  let panner = null;
  let analyser = null;
  let freqData = null;
  let engineSession = 0;
  const activeNodes = new Set();
  const synthTimers = new Set();
  let rafId = 0;
  let lastVizTs = 0;
  const vizEntries = new Map();
  const winVisObservers = new WeakMap();
  const barLevels = new Float32Array(BAR_COUNT);
  const barPeaks = new Float32Array(BAR_COUNT);

  // ---------- Safe Host Helpers ----------

  function safeEsc(s = "") {
    if (typeof esc === "function") return esc(s);
    return String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function safeIcon(name, size = 18) {
    if (typeof icon === "function") return icon(name, size);
    return `<svg class="ic" aria-hidden="true" width="${size}" height="${size}"><use href="symbols.svg#${name}"/></svg>`;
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

  function isClassroomOrChallenge() {
    if (typeof training !== "undefined" && training) return true;
    if (typeof challengeActive === "function" && challengeActive()) return true;
    return false;
  }

  function isLiveAllowed() {
    if (isClassroomOrChallenge()) return false;
    return typeof liveAllowed === "function" && !!liveAllowed();
  }

  function getSoundLevel() {
    if (typeof soundLevel === "function") {
      const lv = Number(soundLevel());
      if (Number.isFinite(lv)) return Math.max(0, Math.min(100, lv));
    }
    const p = typeof data !== "undefined" && data?.prefs ? data.prefs : null;
    if (!p) return 60;
    if (p.muted) return 0;
    const v = Number(p.volume);
    return Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 60;
  }

  function getBalance() {
    const b = Number(typeof data !== "undefined" ? data?.prefs?.balance : 0);
    if (!Number.isFinite(b)) return 0;
    return Math.max(-1, Math.min(1, b / 100));
  }

  function getVolumeGlyph() {
    if (typeof volumeGlyph === "function") return volumeGlyph();
    const lv = getSoundLevel();
    return lv === 0 ? "volume" : lv < 50 ? "volume-1" : "volume-2";
  }

  function getOutputDeviceName() {
    try {
      if (typeof audioRoute === "function" && typeof deviceName === "function") {
        const routeId = audioRoute("output");
        return deviceName(routeId) || "MacBook 扬声器";
      }
    } catch {}
    return "MacBook 扬声器";
  }

  function isReducedMotion() {
    if (typeof data !== "undefined" && data?.prefs?.reduce) return true;
    if (typeof document !== "undefined" && document.body?.classList?.contains("reduce")) return true;
    return false;
  }

  function getMusicWindows() {
    if (typeof wins === "undefined" || !wins) return [];
    const list = [];
    for (const w of wins.values()) {
      if (w && w.app === "music") list.push(w);
    }
    return list;
  }

  function resolveMusicWin(w) {
    if (w && w.app === "music") return w;
    if (typeof recent === "function") {
      const r = recent("music");
      if (r) return r;
    }
    return getMusicWindows()[0] || null;
  }

  function refreshControlCenter() {
    if (
      typeof pop !== "undefined" &&
      pop &&
      !pop.hidden &&
      typeof popupType !== "undefined" &&
      popupType === "control" &&
      typeof controls === "function"
    ) {
      controls();
    }
  }

  // ---------- Favorites Persistence ----------

  function ensureFavorites() {
    if (typeof data === "undefined" || !data) return [];
    if (!Array.isArray(data.radioFavorites)) data.radioFavorites = [];
    return data.radioFavorites;
  }

  function curatedFavId(stationId) {
    return "curated~" + stationId;
  }

  function dirFavId(uuid) {
    return "rb~" + uuid;
  }

  function isFavorited(favId) {
    return ensureFavorites().some(item => item && item.id === favId);
  }

  function buildFavoriteRecordFromCurated(st) {
    return {
      id: curatedFavId(st.id),
      source: "curated",
      stationId: st.id,
      profileId: st.id,
      name: st.name,
      subtitle: st.subtitle,
      country: "MacDeck 精选",
      countrycode: "MD",
      codec: "SYNTH",
      bitrate: 0,
      tags: [st.genre],
      homepage: "",
      streamUrl: "",
      addedAt: Date.now()
    };
  }

  function buildFavoriteRecordFromDir(st) {
    return {
      id: dirFavId(st.uuid),
      source: "directory",
      stationId: st.uuid,
      profileId: st.ambientId,
      name: st.name,
      subtitle: `${st.country || "全球"}${st.codec ? " · " + st.codec : ""}${st.bitrate ? " " + st.bitrate + " kbps" : ""}`,
      country: st.country || "全球",
      countrycode: st.countrycode || "",
      codec: st.codec || "STREAM",
      bitrate: st.bitrate || 0,
      tags: Array.isArray(st.tags) ? st.tags.slice(0, 4) : [],
      homepage: st.homepage || "",
      streamUrl: st.urlResolved || st.url || "",
      addedAt: Date.now()
    };
  }

  function toggleFavoriteRecord(record) {
    if (!record || !record.id) return false;
    const favs = ensureFavorites();
    const idx = favs.findIndex(item => item && item.id === record.id);
    let added = false;
    if (idx >= 0) {
      favs.splice(idx, 1);
      safeToast(`已取消收藏「${record.name}」`);
    } else {
      favs.unshift(record);
      if (favs.length > MAX_FAVORITES) favs.length = MAX_FAVORITES;
      added = true;
      safeToast(`已收藏电台「${record.name}」`);
    }
    safeSave();
    safeSignal("radioFavorite", record.id, added);
    return added;
  }

  // ---------- URL Validation & Radio Browser Parser ----------

  function isPrivateHostname(host) {
    const h = String(host || "").trim().toLowerCase().replace(/^\[|\]$/g, "");
    if (!h || h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") || h === "mac-practice.invalid") {
      return true;
    }
    if (/^127\./.test(h) || /^10\./.test(h) || /^0\./.test(h) || /^169\.254\./.test(h)) return true;
    if (/^192\.168\./.test(h)) return true;
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
    if (h === "::1" || h.startsWith("fe80:") || h.startsWith("fc") || h.startsWith("fd")) return true;
    return false;
  }

  function sanitizeWebUrl(raw, requireHttps = false, allowUpgrade = false) {
    const text = String(raw || "").trim();
    if (!text || text.length > 2048 || /[\r\n\t\s\\]/.test(text)) return "";
    try {
      const parsed = new URL(text);
      if (parsed.username || parsed.password) return "";
      if (isPrivateHostname(parsed.hostname)) return "";
      if (parsed.protocol === "https:") return parsed.href;
      if (parsed.protocol === "http:") {
        if (!requireHttps) return parsed.href;
        if (allowUpgrade) {
          parsed.protocol = "https:";
          return parsed.href;
        }
      }
      return "";
    } catch {
      return "";
    }
  }

  function pickSafariUrl(item) {
    if (!item) return "";
    const candidates = [item.homepage, item.urlResolved, item.streamUrl, item.url];
    for (const c of candidates) {
      const exactHttps = sanitizeWebUrl(c, true, false);
      if (exactHttps) return exactHttps;
    }
    for (const c of candidates) {
      const upgraded = sanitizeWebUrl(c, true, true);
      if (upgraded) return upgraded;
    }
    return "";
  }

  function inferAmbientProfile(name, tags) {
    const haystack = (String(name || "") + " " + (Array.isArray(tags) ? tags.join(" ") : String(tags || ""))).toLowerCase();
    if (/\b(jazz|blues|swing|bossa|bebop|smooth jazz|sax|soul)\b/.test(haystack)) return "jazz";
    if (/\b(classic|classical|piano|symphon|orchestra|opera|mozart|bach|baroque|violin|cello)\b/.test(haystack)) return "classical";
    if (/\b(rain|storm|thunder|sleep|nature|forest|white noise|brown noise|pink noise)\b/.test(haystack)) return "rain";
    if (/\b(ocean|sea|wave|surf|chill|chillout|relax|meditat|spa|zen|downtempo|lounge)\b/.test(haystack)) return "ocean";
    if (/\b(news|talk|bbc|npr|info|radio|cafe|coffee|indie|acoustic|folk|pop|public)\b/.test(haystack)) return "cafe";
    return "lofi";
  }

  function normalizeDirectoryStation(raw, fallbackIdx = 0) {
    if (!raw || typeof raw !== "object") return null;
    const rawName = String(raw.name || "").replace(/\s+/g, " ").trim();
    if (!rawName) return null;
    const name = rawName.length > 72 ? rawName.slice(0, 71) + "…" : rawName;
    const rawUuid = String(raw.stationuuid || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
    const uuid = rawUuid || ("st_" + fallbackIdx + "_" + name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14));
    const country = String(raw.country || "").replace(/\s+/g, " ").trim() || String(raw.countrycode || "").trim().toUpperCase() || "全球";
    const countrycode = String(raw.countrycode || "").trim().toUpperCase().slice(0, 4);
    const codec = String(raw.codec || "").trim().toUpperCase().slice(0, 12) || "STREAM";
    const brNum = Number(raw.bitrate);
    const bitrate = Number.isFinite(brNum) && brNum > 0 && brNum <= 2000 ? Math.round(brNum) : 0;
    const rawTags = Array.isArray(raw.tags)
      ? raw.tags
      : String(raw.tags || "").split(",");
    const tags = [];
    const seenTags = new Set();
    for (const t of rawTags) {
      const clean = String(t || "").replace(/\s+/g, " ").trim();
      if (!clean || clean.length > 24) continue;
      const key = clean.toLowerCase();
      if (seenTags.has(key)) continue;
      seenTags.add(key);
      tags.push(clean);
      if (tags.length >= 4) break;
    }
    const homepage = sanitizeWebUrl(raw.homepage, false, false);
    const urlResolved = sanitizeWebUrl(raw.url_resolved || raw.url, false, false);
    const url = sanitizeWebUrl(raw.url, false, false);
    const clicks = Number.isFinite(Number(raw.clickcount)) ? Math.max(0, Math.round(Number(raw.clickcount))) : 0;
    const ambientId = inferAmbientProfile(name, tags);

    return {
      uuid,
      name,
      country,
      countrycode,
      codec,
      bitrate,
      tags,
      homepage,
      urlResolved,
      url,
      clicks,
      ambientId
    };
  }

  function parseRadioBrowserResponse(res) {
    if (!res) return { ok: false, items: [], error: "未收到电台目录响应。" };
    if (res.ok === false) {
      return { ok: false, items: [], error: String(res.error || "连接全球电台目录失败。") };
    }
    let list = null;
    if (Array.isArray(res)) {
      list = res;
    } else if (Array.isArray(res.data)) {
      list = res.data;
    } else {
      const box = res.data && typeof res.data === "object" ? res.data : res;
      if (typeof box.status === "number" && (box.status < 200 || box.status >= 400)) {
        return { ok: false, items: [], error: `电台目录服务返回 HTTP ${box.status}。` };
      }
      const rawBody = typeof box.body === "string"
        ? box.body
        : (typeof res.body === "string" ? res.body : null);
      if (rawBody !== null) {
        try {
          const parsed = JSON.parse(rawBody);
          if (Array.isArray(parsed)) list = parsed;
        } catch {
          return { ok: false, items: [], error: "电台目录 JSON 解析失败。" };
        }
      }
    }

    if (!Array.isArray(list)) {
      return { ok: false, items: [], error: "电台目录响应格式无效。" };
    }

    const items = [];
    const seen = new Set();
    for (let i = 0; i < list.length && items.length < 8; i++) {
      const norm = normalizeDirectoryStation(list[i], i);
      if (!norm) continue;
      const dedupeKey = norm.uuid || norm.name.toLowerCase();
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      items.push(norm);
    }
    return { ok: true, items, error: "" };
  }

  function buildDirectoryUrl(base, mode, term) {
    const qs = "limit=8&hidebroken=true&order=clickcount&reverse=true";
    const param = mode === "search" ? "name" : "tag";
    return `${base}/json/stations/search?${qs}&${param}=${encodeURIComponent(term)}`;
  }

  function setDirCache(key, items) {
    if (dirCache.size >= DIR_CACHE_MAX) {
      const oldest = dirCache.keys().next().value;
      if (oldest !== undefined) dirCache.delete(oldest);
    }
    dirCache.set(key, { at: Date.now(), items });
  }

  async function fetchDirectory(mode, term, force = false) {
    const cleanTerm = String(term || "").trim() || "lofi";
    const cleanMode = mode === "search" ? "search" : "tag";
    dirState.mode = cleanMode;
    dirState.term = cleanTerm;

    if (!isLiveAllowed() || typeof liveRequest !== "function") {
      dirState.status = "idle";
      dirState.error = "";
      patchAllRadioViews();
      return { ok: false, offline: true, items: [] };
    }

    const cacheKey = `${cleanMode}:${cleanTerm.toLowerCase()}`;
    if (!force) {
      const cached = dirCache.get(cacheKey);
      if (cached && Date.now() - cached.at < DIR_CACHE_TTL_MS) {
        dirState.status = "ready";
        dirState.items = cached.items;
        dirState.error = "";
        dirState.fetchedAt = cached.at;
        patchAllRadioViews();
        return { ok: true, items: cached.items, cached: true };
      }
    }

    const seq = ++fetchSeq;
    dirState.status = "loading";
    dirState.error = "";
    patchAllRadioViews();

    let lastError = "连接 Radio Browser 目录失败。";
    for (const base of RB_BASES) {
      const url = buildDirectoryUrl(base, cleanMode, cleanTerm);
      let res;
      try {
        res = await liveRequest("fetch", "GET|" + url, 12000);
      } catch {
        res = { ok: false, error: "请求全球电台目录异常。" };
      }
      if (seq !== fetchSeq || !isLiveAllowed()) {
        return { ok: false, cancelled: true, items: [] };
      }
      const parsed = parseRadioBrowserResponse(res);
      if (parsed.ok) {
        setDirCache(cacheKey, parsed.items);
        dirState.status = "ready";
        dirState.items = parsed.items;
        dirState.error = "";
        dirState.fetchedAt = Date.now();
        patchAllRadioViews();
        return parsed;
      }
      lastError = parsed.error || lastError;
      if (res?.offline || res?.classroom) break;
    }

    if (seq !== fetchSeq) return { ok: false, cancelled: true, items: [] };
    dirState.status = "error";
    dirState.error = lastError;
    patchAllRadioViews();
    return { ok: false, items: [], error: lastError };
  }

  // ---------- Web Audio API Multi-Style Ambient Synth Engine ----------

  function trackNode(node) {
    if (!node) return node;
    activeNodes.add(node);
    if ("onended" in node) {
      node.onended = () => {
        activeNodes.delete(node);
        try { node.disconnect(); } catch {}
      };
    }
    return node;
  }

  function scheduleStep(fn, ms, session) {
    const id = setTimeout(() => {
      synthTimers.delete(id);
      if (session !== engineSession || !radioState.playing || !audioCtx) return;
      // Defensive: if local Music library player started externally, stop radio to avoid overlap
      if (typeof player !== "undefined" && player && player !== audioCtx) {
        stopAudio(true);
        patchAllRadioViews();
        return;
      }
      syncAudioGain(false);
      fn();
    }, ms);
    synthTimers.add(id);
    return id;
  }

  function syncAudioGain(immediate = false) {
    if (!audioCtx || !masterGain) return;
    const level = getSoundLevel();
    const targetGain = level <= 0 ? 0 : Math.pow(level / 100, 1.35) * 0.34;
    const targetPan = getBalance();
    const now = audioCtx.currentTime || 0;
    try {
      if (immediate || typeof masterGain.gain.setTargetAtTime !== "function") {
        masterGain.gain.value = targetGain;
      } else {
        masterGain.gain.setTargetAtTime(targetGain, now, 0.04);
      }
    } catch {}
    if (panner && panner.pan) {
      try {
        if (immediate || typeof panner.pan.setTargetAtTime !== "function") {
          panner.pan.value = targetPan;
        } else {
          panner.pan.setTargetAtTime(targetPan, now, 0.04);
        }
      } catch {}
    }
  }

  function createNoiseBuffer(ctx, seconds, kind) {
    const rate = ctx.sampleRate || 44100;
    const len = Math.max(1024, Math.floor(rate * seconds));
    const buf = ctx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      if (kind === "brown") {
        let last = 0;
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.024 * white) / 1.024;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.950 * b2 + white * 0.048;
          const pink = (b0 + b1 + b2 + white * 0.03) * 0.45;
          out[i] = Math.max(-1, Math.min(1, last * 2.6 + pink * 0.35));
        }
      } else {
        // Paul Kellet 7-stage stereo pink noise
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
          out[i] = Math.max(-1, Math.min(1, pink));
        }
      }
    }
    return buf;
  }

  function playTone(ctx, dest, {
    freq,
    startTime,
    duration = 1.2,
    gain = 0.12,
    type = "sine",
    detune = 0,
    attack = 0.03,
    filterFreq = 0,
    harmonic2 = 0
  }) {
    const t0 = Math.max(ctx.currentTime || 0, startTime);
    const osc = trackNode(ctx.createOscillator());
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    if (detune && osc.detune) osc.detune.value = detune;

    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(attack + 0.06, duration));

    let outNode = env;
    if (filterFreq > 0 && typeof ctx.createBiquadFilter === "function") {
      const filt = ctx.createBiquadFilter();
      filt.type = "lowpass";
      filt.frequency.value = filterFreq;
      osc.connect(filt);
      filt.connect(env);
    } else {
      osc.connect(env);
    }
    outNode.connect(dest);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);

    if (harmonic2 > 0) {
      const over = trackNode(ctx.createOscillator());
      const overGain = ctx.createGain();
      over.type = "sine";
      over.frequency.value = freq * 2;
      overGain.gain.setValueAtTime(0.0001, t0);
      overGain.gain.linearRampToValueAtTime(Math.max(0.0002, gain * harmonic2), t0 + attack * 0.7);
      overGain.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.max(0.18, duration * 0.45));
      over.connect(overGain).connect(dest);
      over.start(t0);
      over.stop(t0 + duration * 0.5 + 0.04);
    }
  }

  function playPerc(ctx, dest, kind, time, noiseBuf) {
    const t0 = Math.max(ctx.currentTime || 0, time);
    if (kind === "kick") {
      const osc = trackNode(ctx.createOscillator());
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(118, t0);
      osc.frequency.exponentialRampToValueAtTime(42, t0 + 0.14);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.26, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);
      osc.connect(g).connect(dest);
      osc.start(t0);
      osc.stop(t0 + 0.27);
      return;
    }
    if (!noiseBuf || typeof ctx.createBufferSource !== "function") return;
    const src = trackNode(ctx.createBufferSource());
    src.buffer = noiseBuf;
    const g = ctx.createGain();
    const filt = typeof ctx.createBiquadFilter === "function" ? ctx.createBiquadFilter() : null;
    const isSnare = kind === "snare";
    const dur = isSnare ? 0.14 : 0.055;
    const peak = isSnare ? 0.085 : 0.036;
    if (filt) {
      filt.type = isSnare ? "bandpass" : "highpass";
      filt.frequency.value = isSnare ? 1750 : 6200;
      if (isSnare && filt.Q) filt.Q.value = 0.9;
      src.connect(filt).connect(g);
    } else {
      src.connect(g);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(dest);
    const offset = Math.random() * Math.max(0.1, (noiseBuf.duration || 1) - 0.3);
    src.start(t0, offset, dur + 0.02);
  }

  function startLofiEngine(ctx, dest, session) {
    const pinkBuf = createNoiseBuffer(ctx, 3, "pink");
    // Subtle warm vinyl crackle / air bed
    const vinyl = trackNode(ctx.createBufferSource());
    vinyl.buffer = pinkBuf;
    vinyl.loop = true;
    const vinylFilt = ctx.createBiquadFilter();
    vinylFilt.type = "bandpass";
    vinylFilt.frequency.value = 1850;
    vinylFilt.Q.value = 0.8;
    const vinylGain = ctx.createGain();
    vinylGain.gain.value = 0.038;
    vinyl.connect(vinylFilt).connect(vinylGain).connect(dest);
    vinyl.start();

    // Warm Lo-Fi chord progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7
    const chords = [
      [174.61, 220.00, 261.63, 329.63],
      [164.81, 196.00, 246.94, 293.66],
      [146.83, 174.61, 220.00, 261.63],
      [130.81, 164.81, 196.00, 246.94]
    ];
    const bells = [523.25, 587.33, 659.25, 783.99, 880.00];
    const stepMs = 385; // ~78 BPM eighth-note swing feel
    let step = 0;

    function tick() {
      const now = (ctx.currentTime || 0) + 0.03;
      const barStep = step % 8;
      const chord = chords[Math.floor(step / 8) % chords.length];

      if (barStep === 0) {
        chord.forEach((f, idx) => {
          playTone(ctx, dest, {
            freq: f,
            startTime: now + idx * 0.028,
            duration: 2.9,
            gain: idx === 0 ? 0.11 : 0.085,
            type: "triangle",
            detune: (idx % 2 === 0 ? -4 : 5),
            attack: 0.045,
            filterFreq: 1120,
            harmonic2: 0.22
          });
        });
      }
      if (barStep === 0 || barStep === 5) playPerc(ctx, dest, "kick", now, pinkBuf);
      if (barStep === 2 || barStep === 6) playPerc(ctx, dest, "snare", now, pinkBuf);
      playPerc(ctx, dest, "hat", now + (barStep % 2 === 1 ? 0.025 : 0), pinkBuf);

      if (barStep === 3 || barStep === 7) {
        const note = bells[(step * 3) % bells.length];
        playTone(ctx, dest, {
          freq: note,
          startTime: now + 0.015,
          duration: 0.95,
          gain: 0.042,
          type: "sine",
          attack: 0.02,
          filterFreq: 1650
        });
      }
      step++;
      scheduleStep(tick, stepMs, session);
    }
    tick();
  }

  function startJazzEngine(ctx, dest, session) {
    const pinkBuf = createNoiseBuffer(ctx, 2.5, "pink");
    // Midnight jazz turnaround: Dm9 -> G13 -> Cmaj9 -> A7b9
    const chords = [
      { bass: [73.42, 87.31, 98.00, 110.00], keys: [220.00, 261.63, 329.63, 349.23] },
      { bass: [98.00, 110.00, 123.47, 116.54], keys: [246.94, 293.66, 329.63, 349.23] },
      { bass: [65.41, 82.41, 98.00, 110.00], keys: [196.00, 246.94, 293.66, 329.63] },
      { bass: [110.00, 98.00, 87.31, 82.41], keys: [207.65, 246.94, 293.66, 349.23] }
    ];
    const stepMs = 455; // ~66 BPM laid-back quarter groove
    let step = 0;

    function tick() {
      const now = (ctx.currentTime || 0) + 0.03;
      const chord = chords[Math.floor(step / 4) % chords.length];
      const beat = step % 4;

      // Walking upright bass pluck
      playTone(ctx, dest, {
        freq: chord.bass[beat],
        startTime: now,
        duration: 0.44,
        gain: 0.17,
        type: "triangle",
        attack: 0.012,
        filterFreq: 420
      });

      // Soft Rhodes chord comping on beats 0 and 2.5
      if (beat === 0 || beat === 2) {
        const offset = beat === 2 ? 0.14 : 0;
        chord.keys.forEach((f, idx) => {
          playTone(ctx, dest, {
            freq: f,
            startTime: now + offset + idx * 0.022,
            duration: beat === 0 ? 1.55 : 0.95,
            gain: 0.072,
            type: "sine",
            detune: idx % 2 ? 3 : -3,
            attack: 0.03,
            filterFreq: 1300,
            harmonic2: 0.3
          });
        });
      }

      // Brushed jazz ride pattern
      playPerc(ctx, dest, "hat", now, pinkBuf);
      if (beat === 1 || beat === 3) {
        playPerc(ctx, dest, "hat", now + 0.29, pinkBuf);
      }
      step++;
      scheduleStep(tick, stepMs, session);
    }
    tick();
  }

  function startClassicalEngine(ctx, dest, session) {
    // Expressive morning felt-piano arpeggio cycle
    const phrases = [
      { bass: 130.81, arp: [261.63, 329.63, 392.00, 523.25, 587.33, 523.25, 392.00, 329.63] }, // Cadd9
      { bass: 123.47, arp: [246.94, 293.66, 392.00, 493.88, 587.33, 493.88, 392.00, 293.66] }, // G/B
      { bass: 110.00, arp: [220.00, 261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 261.63] }, // Am7
      { bass: 87.31,  arp: [174.61, 220.00, 261.63, 329.63, 440.00, 329.63, 261.63, 220.00] }  // Fmaj7
    ];
    const stepMs = 415; // ~72 BPM flowing 8th arpeggios
    let step = 0;

    function tick() {
      const now = (ctx.currentTime || 0) + 0.03;
      const phrase = phrases[Math.floor(step / 8) % phrases.length];
      const idx = step % 8;

      if (idx === 0) {
        playTone(ctx, dest, {
          freq: phrase.bass,
          startTime: now,
          duration: 3.1,
          gain: 0.13,
          type: "sine",
          attack: 0.04,
          filterFreq: 850,
          harmonic2: 0.15
        });
      }

      const velocity = 0.08 + 0.032 * Math.sin((idx / 7) * Math.PI);
      playTone(ctx, dest, {
        freq: phrase.arp[idx],
        startTime: now,
        duration: 1.75,
        gain: velocity,
        type: "triangle",
        attack: 0.022,
        filterFreq: 2100,
        harmonic2: 0.18
      });

      step++;
      scheduleStep(tick, stepMs, session);
    }
    tick();
  }

  function startRainEngine(ctx, dest, session) {
    const pinkBuf = createNoiseBuffer(ctx, 4, "pink");

    // Main steady rain curtain
    const rainA = trackNode(ctx.createBufferSource());
    rainA.buffer = pinkBuf;
    rainA.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 840;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.38;

    // Gentle LFO modulating rain density
    const lfo = trackNode(ctx.createOscillator());
    const lfoDepth = ctx.createGain();
    lfo.type = "sine";
    lfo.frequency.value = 0.09;
    lfoDepth.gain.value = 0.08;
    lfo.connect(lfoDepth).connect(rainGain.gain);

    rainA.connect(lp).connect(rainGain).connect(dest);
    rainA.start();
    lfo.start();

    // Fine stereo mist layer
    const rainB = trackNode(ctx.createBufferSource());
    rainB.buffer = pinkBuf;
    rainB.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2500;
    bp.Q.value = 0.7;
    const mistGain = ctx.createGain();
    mistGain.gain.value = 0.14;
    rainB.connect(bp).connect(mistGain).connect(dest);
    rainB.start(0, 1.3);

    // Subtle soft raindrop resonance ticks
    const dropNotes = [1046.5, 1174.66, 1318.5, 1567.98, 1760.0];
    function dropTick() {
      const now = (ctx.currentTime || 0) + 0.02;
      const f = dropNotes[Math.floor(Math.random() * dropNotes.length)];
      playTone(ctx, dest, {
        freq: f,
        startTime: now,
        duration: 0.22,
        gain: 0.018 + Math.random() * 0.012,
        type: "sine",
        attack: 0.008,
        filterFreq: 2400
      });
      scheduleStep(dropTick, 1400 + Math.floor(Math.random() * 2100), session);
    }
    scheduleStep(dropTick, 900, session);
  }

  function startOceanEngine(ctx, dest, session) {
    const surfBuf = createNoiseBuffer(ctx, 4, "brown");
    const pinkBuf = createNoiseBuffer(ctx, 4, "pink");

    // Primary rolling tide wave
    const surf = trackNode(ctx.createBufferSource());
    surf.buffer = surfBuf;
    surf.loop = true;
    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = "lowpass";
    surfFilter.frequency.value = 540;
    surfFilter.Q.value = 0.65;
    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.42;

    // Breathing tidal LFO (~9s cycle)
    const waveLfo = trackNode(ctx.createOscillator());
    waveLfo.type = "sine";
    waveLfo.frequency.value = 0.11;
    const filterMod = ctx.createGain();
    filterMod.gain.value = 340;
    const ampMod = ctx.createGain();
    ampMod.gain.value = 0.24;
    waveLfo.connect(filterMod).connect(surfFilter.frequency);
    waveLfo.connect(ampMod).connect(surfGain.gain);

    surf.connect(surfFilter).connect(surfGain).connect(dest);
    surf.start();
    waveLfo.start();

    // Receding foam wash shimmer
    const foam = trackNode(ctx.createBufferSource());
    foam.buffer = pinkBuf;
    foam.loop = true;
    const foamFilt = ctx.createBiquadFilter();
    foamFilt.type = "bandpass";
    foamFilt.frequency.value = 1550;
    foamFilt.Q.value = 0.85;
    const foamGain = ctx.createGain();
    foamGain.gain.value = 0.075;
    const foamMod = ctx.createGain();
    foamMod.gain.value = 0.05;
    waveLfo.connect(foamMod).connect(foamGain.gain);
    foam.connect(foamFilt).connect(foamGain).connect(dest);
    foam.start(0, 0.9);

    // Subtle deep coastal horizon drone
    const drone = trackNode(ctx.createOscillator());
    const droneGain = ctx.createGain();
    drone.type = "sine";
    drone.frequency.value = 110;
    droneGain.gain.value = 0.026;
    drone.connect(droneGain).connect(dest);
    drone.start();

    // Periodic gain sync heartbeat while ocean plays
    function heartbeat() {
      scheduleStep(heartbeat, 1500, session);
    }
    scheduleStep(heartbeat, 1500, session);
  }

  function startCafeEngine(ctx, dest, session) {
    const roomBuf = createNoiseBuffer(ctx, 4, "brown");
    const pinkBuf = createNoiseBuffer(ctx, 4, "pink");

    // Warm muffled café room ambience
    const room = trackNode(ctx.createBufferSource());
    room.buffer = roomBuf;
    room.loop = true;
    const roomLp = ctx.createBiquadFilter();
    roomLp.type = "lowpass";
    roomLp.frequency.value = 540;
    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.25;
    room.connect(roomLp).connect(roomGain).connect(dest);
    room.start();

    // Soft mid-band warmth (distant chatter murmur contour)
    const murmur = trackNode(ctx.createBufferSource());
    murmur.buffer = pinkBuf;
    murmur.loop = true;
    const murmurBp = ctx.createBiquadFilter();
    murmurBp.type = "bandpass";
    murmurBp.frequency.value = 420;
    murmurBp.Q.value = 1.1;
    const murmurGain = ctx.createGain();
    murmurGain.gain.value = 0.11;
    const murmurLfo = trackNode(ctx.createOscillator());
    murmurLfo.type = "sine";
    murmurLfo.frequency.value = 0.22;
    const murmurMod = ctx.createGain();
    murmurMod.gain.value = 0.035;
    murmurLfo.connect(murmurMod).connect(murmurGain.gain);
    murmur.connect(murmurBp).connect(murmurGain).connect(dest);
    murmur.start(0, 0.7);
    murmurLfo.start();

    // Slow warm ambient pad chords
    const pads = [
      [196.00, 246.94, 293.66, 369.99], // Gmaj7
      [164.81, 246.94, 293.66, 392.00], // Em7
      [130.81, 196.00, 246.94, 329.63], // Cmaj7
      [146.83, 220.00, 293.66, 369.99]  // D6
    ];
    let padIdx = 0;

    function padTick() {
      const now = (ctx.currentTime || 0) + 0.04;
      const chord = pads[padIdx % pads.length];
      chord.forEach((f, i) => {
        playTone(ctx, dest, {
          freq: f,
          startTime: now + i * 0.08,
          duration: 5.2,
          gain: 0.044,
          type: "sine",
          detune: i % 2 ? 4 : -4,
          attack: 0.9,
          filterFreq: 760
        });
      });
      // Delicate acoustic pluck accent
      playTone(ctx, dest, {
        freq: chord[chord.length - 1] * 2,
        startTime: now + 2.1,
        duration: 0.85,
        gain: 0.024,
        type: "triangle",
        attack: 0.02,
        filterFreq: 1600
      });
      padIdx++;
      scheduleStep(padTick, 4600, session);
    }
    padTick();
  }

  function stopAudio(silent = false) {
    engineSession++;
    for (const id of synthTimers) clearTimeout(id);
    synthTimers.clear();

    for (const node of activeNodes) {
      try { node.onended = null; } catch {}
      try { if (typeof node.stop === "function") node.stop(); } catch {}
      try { if (typeof node.disconnect === "function") node.disconnect(); } catch {}
    }
    activeNodes.clear();

    try { masterGain?.disconnect?.(); } catch {}
    try { panner?.disconnect?.(); } catch {}
    try { analyser?.disconnect?.(); } catch {}

    const prevCtx = audioCtx;
    audioCtx = null;
    masterGain = null;
    panner = null;
    analyser = null;
    freqData = null;

    if (prevCtx) {
      try {
        const closed = prevCtx.close?.();
        if (closed && typeof closed.catch === "function") closed.catch(() => {});
      } catch {}
    }

    radioState.playing = false;
    stopVisualizerLoop();
    drawIdleVisualizers();
    if (!silent) refreshControlCenter();
  }

  function startStationAudio(profileId) {
    const style = CURATED_MAP[profileId] ? profileId : "lofi";
    stopAudio(true);

    // Prevent simultaneous playback with built-in local Music library
    if (typeof player !== "undefined" && player && typeof stopMusic === "function") {
      try { stopMusic(); } catch {}
    }

    const Ctx = (typeof window !== "undefined" && (window.AudioContext || window.webkitAudioContext))
      || (typeof AudioContext !== "undefined" ? AudioContext : null);

    radioState.playing = true;
    const session = ++engineSession;

    if (typeof Ctx === "function") {
      try {
        const ctx = new Ctx();
        audioCtx = ctx;
        masterGain = ctx.createGain();
        panner = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
        analyser = typeof ctx.createAnalyser === "function" ? ctx.createAnalyser() : null;

        if (analyser) {
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.82;
          freqData = new Uint8Array(analyser.frequencyBinCount || 64);
        }

        let tail = masterGain;
        if (panner) {
          tail.connect(panner);
          tail = panner;
        }
        if (analyser) {
          tail.connect(analyser);
          tail = analyser;
        }
        tail.connect(ctx.destination);

        syncAudioGain(true);
        if (typeof ctx.resume === "function") {
          const resumed = ctx.resume();
          if (resumed && typeof resumed.catch === "function") resumed.catch(() => {});
        }

        switch (style) {
          case "jazz": startJazzEngine(ctx, masterGain, session); break;
          case "classical": startClassicalEngine(ctx, masterGain, session); break;
          case "rain": startRainEngine(ctx, masterGain, session); break;
          case "ocean": startOceanEngine(ctx, masterGain, session); break;
          case "cafe": startCafeEngine(ctx, masterGain, session); break;
          case "lofi":
          default: startLofiEngine(ctx, masterGain, session); break;
        }
      } catch {
        // Fallback: keep playing state active with animated visualizer if AudioContext is restricted
      }
    }

    startVisualizerLoop();
    refreshControlCenter();
  }

  // ---------- 24-Bar Live Canvas Frequency Visualizer ----------

  const VIZ_FRAME_INTERVAL_MS = 32; // ~30fps crisp visualizer pacing

  function isMusicWindowVisible(w) {
    if (!w || !w.el || !w.el.isConnected || w.el.hidden) return false;
    if (w.min || w.hidden) return false;
    if (typeof visible === "function" && !visible(w)) return false;
    return true;
  }

  function dropVizEntry(canvas) {
    const entry = vizEntries.get(canvas);
    if (!entry) return;
    try { entry.observer?.disconnect?.(); } catch {}
    vizEntries.delete(canvas);
  }

  function clearAllVizEntries() {
    for (const canvas of [...vizEntries.keys()]) dropVizEntry(canvas);
  }

  function hasVisibleRadioCanvas() {
    if (typeof document !== "undefined" && document.hidden) return false;
    for (const entry of vizEntries.values()) {
      if (entry.canvas.isConnected && isMusicWindowVisible(entry.win)) return true;
    }
    return false;
  }

  function watchMusicWindow(w) {
    if (!w?.el || winVisObservers.has(w.el) || typeof MutationObserver !== "function") return;
    const winEl = w.el;
    const obs = new MutationObserver(() => {
      if (!winEl.isConnected) {
        obs.disconnect();
        winVisObservers.delete(winEl);
        syncVizCanvases();
        if (!hasVisibleRadioCanvas()) stopVisualizerLoop();
        return;
      }
      if (!winEl.hidden && radioState.playing) {
        syncVizCanvases();
        if (hasVisibleRadioCanvas() && !rafId) startVisualizerLoop();
      } else if (winEl.hidden && !hasVisibleRadioCanvas()) {
        stopVisualizerLoop();
      }
    });
    obs.observe(winEl, { attributes: true, attributeFilter: ["hidden"] });
    winVisObservers.set(winEl, obs);
  }

  function syncVizCanvases() {
    for (const [canvas, entry] of vizEntries) {
      if (!canvas.isConnected || !entry.win?.el?.isConnected) {
        dropVizEntry(canvas);
      }
    }
    if (typeof document === "undefined") return;
    for (const w of getMusicWindows()) {
      if (!w?.el || !w.el.isConnected) continue;
      watchMusicWindow(w);
      const canvas = w.el.querySelector("canvas.radio-viz");
      if (!canvas || !canvas.isConnected) continue;
      let entry = vizEntries.get(canvas);
      if (!entry) {
        const ctx = typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
        const rect = typeof canvas.getBoundingClientRect === "function" ? canvas.getBoundingClientRect() : null;
        const cssW = Math.max(120, Math.round(rect?.width || canvas.clientWidth || 320));
        const cssH = Math.max(44, Math.round(rect?.height || canvas.clientHeight || 68));
        entry = { win: w, canvas, ctx, cssW, cssH, grad: null, gradKey: "", observer: null };
        if (typeof ResizeObserver === "function") {
          const ro = new ResizeObserver(entries => {
            const last = entries[entries.length - 1];
            if (!last?.contentRect) return;
            const nw = Math.max(120, Math.round(last.contentRect.width || 320));
            const nh = Math.max(44, Math.round(last.contentRect.height || 68));
            if (nw !== entry.cssW || nh !== entry.cssH) {
              entry.cssW = nw;
              entry.cssH = nh;
              entry.grad = null;
              entry.gradKey = "";
              if (!radioState.playing && isMusicWindowVisible(entry.win)) {
                drawIdleVisualizers();
              }
            }
          });
          ro.observe(canvas);
          entry.observer = ro;
        }
        vizEntries.set(canvas, entry);
      } else {
        entry.win = w;
      }
    }
  }

  function stopVisualizerLoop() {
    if (rafId && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafId);
    }
    rafId = 0;
    lastVizTs = 0;
  }

  function drawRoundedBar(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
    ctx.fill();
  }

  function paintEntry(entry, levels, peaks, isLive) {
    const { canvas } = entry;
    const ctx = entry.ctx || (typeof canvas.getContext === "function" ? (entry.ctx = canvas.getContext("2d")) : null);
    if (!ctx) return;

    const dpr = Math.min(typeof window !== "undefined" ? (window.devicePixelRatio || 1) : 1, 2);
    const cssW = entry.cssW || 320;
    const cssH = entry.cssH || 68;
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      entry.grad = null;
      entry.gradKey = "";
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssW, cssH);

    const padX = 6;
    const padY = 6;
    const innerW = cssW - padX * 2;
    const innerH = cssH - padY * 2;
    const gap = Math.max(2.5, Math.min(5, innerW * 0.015));
    const barW = Math.max(2.5, (innerW - gap * (BAR_COUNT - 1)) / BAR_COUNT);
    const radius = Math.min(4, barW / 2);

    const gKey = isLive
      ? `1|${cssH}|${radioState.accent2 || "#fa355c"}|${radioState.accent || "#ff7b54"}`
      : `0|${cssH}`;
    if (entry.gradKey !== gKey || !entry.grad) {
      const grad = ctx.createLinearGradient(0, cssH - padY, 0, padY);
      if (isLive) {
        grad.addColorStop(0, radioState.accent2 || "#fa355c");
        grad.addColorStop(0.55, radioState.accent || "#ff7b54");
        grad.addColorStop(1, "#ffffff");
      } else {
        grad.addColorStop(0, "rgba(255,255,255,0.22)");
        grad.addColorStop(1, "rgba(255,255,255,0.42)");
      }
      entry.grad = grad;
      entry.gradKey = gKey;
    }

    ctx.fillStyle = entry.grad;
    for (let i = 0; i < BAR_COUNT; i++) {
      const lv = Math.max(0.06, Math.min(1, levels[i]));
      const h = Math.max(4, lv * innerH);
      const x = padX + i * (barW + gap);
      const y = cssH - padY - h;
      drawRoundedBar(ctx, x, y, barW, h, radius);
    }

    if (isLive) {
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      for (let i = 0; i < BAR_COUNT; i++) {
        const lv = Math.max(0.06, Math.min(1, levels[i]));
        const pk = Math.max(lv, Math.min(1, peaks[i]));
        const py = cssH - padY - pk * innerH - 2.5;
        if (py >= padY - 1 && pk > 0.14) {
          const x = padX + i * (barW + gap);
          drawRoundedBar(ctx, x, py, barW, 2, 1);
        }
      }
    }
    ctx.restore();
  }

  function drawIdleVisualizers() {
    syncVizCanvases();
    const idle = new Float32Array(BAR_COUNT);
    for (let i = 0; i < BAR_COUNT; i++) {
      const arch = Math.sin(((i + 0.5) / BAR_COUNT) * Math.PI);
      idle[i] = 0.09 + arch * 0.14;
      barLevels[i] = idle[i];
      barPeaks[i] = idle[i];
    }
    for (const entry of vizEntries.values()) {
      if (isMusicWindowVisible(entry.win)) {
        paintEntry(entry, idle, idle, false);
      }
    }
  }

  function renderVizFrame(ts) {
    rafId = 0;
    if (typeof document !== "undefined" && document.hidden) return;
    if (!radioState.playing) {
      drawIdleVisualizers();
      return;
    }

    // Collect currently visible cached canvas entries (zero DOM queries / layout reads!)
    const activeEntries = [];
    for (const [canvas, entry] of vizEntries) {
      if (!canvas.isConnected || !entry.win?.el?.isConnected) {
        dropVizEntry(canvas);
        continue;
      }
      if (isMusicWindowVisible(entry.win)) {
        activeEntries.push(entry);
      }
    }
    if (!activeEntries.length) return;

    const reduced = isReducedMotion();
    const nowTs = typeof ts === "number" ? ts : (typeof performance !== "undefined" ? performance.now() : Date.now());
    if (!reduced && lastVizTs && (nowTs - lastVizTs) < VIZ_FRAME_INTERVAL_MS) {
      if (typeof requestAnimationFrame === "function") {
        rafId = requestAnimationFrame(renderVizFrame);
      }
      return;
    }
    lastVizTs = nowTs;

    syncAudioGain(false);
    const volScale = getSoundLevel() > 0 ? Math.max(0.35, getSoundLevel() / 100) : 0.08;
    const t = nowTs * 0.001;

    let hasFftSignal = false;
    if (analyser && freqData && typeof analyser.getByteFrequencyData === "function") {
      try {
        analyser.getByteFrequencyData(freqData);
        for (let i = 0; i < freqData.length; i++) {
          if (freqData[i] > 2) { hasFftSignal = true; break; }
        }
      } catch {}
    }

    const bins = freqData ? freqData.length : 0;
    for (let i = 0; i < BAR_COUNT; i++) {
      let target;
      if (reduced) {
        const arch = Math.sin(((i + 0.5) / BAR_COUNT) * Math.PI);
        target = (0.18 + arch * 0.42) * volScale;
      } else if (hasFftSignal && bins > 0) {
        // Log-biased frequency bin mapping across the 24 bars
        const norm = i / (BAR_COUNT - 1);
        const idx0 = Math.min(bins - 1, Math.floor(Math.pow(norm, 1.35) * (bins * 0.72)));
        const idx1 = Math.min(bins - 1, idx0 + 1);
        const raw = ((freqData[idx0] || 0) * 0.65 + (freqData[idx1] || 0) * 0.35) / 255;
        // Boost delicate ambient / piano energy perceptually so bars remain lively
        const shaped = Math.pow(Math.min(1, raw * 1.85), 0.78);
        const subtleMotion = 0.06 + 0.05 * Math.sin(t * 2.4 + i * 0.45);
        target = Math.min(1, Math.max(subtleMotion * volScale, shaped));
      } else {
        // Smooth organic fallback wave when muted or audio context unavailable
        const wave = 0.5 + 0.32 * Math.sin(t * 2.8 + i * 0.42) + 0.18 * Math.cos(t * 4.3 - i * 0.27);
        const arch = 0.45 + 0.55 * Math.sin(((i + 0.5) / BAR_COUNT) * Math.PI);
        target = Math.max(0.08, Math.min(0.92, wave * arch * volScale));
      }

      const prev = barLevels[i];
      const next = target > prev ? prev + (target - prev) * 0.42 : prev + (target - prev) * 0.14;
      barLevels[i] = next;
      if (next >= barPeaks[i]) barPeaks[i] = next;
      else barPeaks[i] = Math.max(next, barPeaks[i] - 0.018);
    }

    for (const entry of activeEntries) {
      paintEntry(entry, barLevels, barPeaks, true);
    }

    if (!reduced && typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(renderVizFrame);
    }
  }

  function startVisualizerLoop() {
    stopVisualizerLoop();
    syncVizCanvases();
    if (!radioState.playing) {
      drawIdleVisualizers();
      return;
    }
    if (!hasVisibleRadioCanvas()) return;
    if (typeof requestAnimationFrame === "function") {
      rafId = requestAnimationFrame(renderVizFrame);
    } else {
      renderVizFrame(Date.now());
    }
  }

  // ---------- Playback Selection Helpers ----------

  function selectAndPlayCurated(stationId) {
    const st = CURATED_MAP[stationId];
    if (!st) return false;
    const id = curatedFavId(st.id);
    if (radioState.playing && radioState.activeId === id) {
      stopAudio(false);
      safeSignal("radioStop", st.id);
      patchAllRadioViews();
      return true;
    }
    Object.assign(radioState, {
      activeId: id,
      source: "curated",
      profileId: st.id,
      title: st.name,
      subtitle: st.subtitle,
      country: "MacDeck 精选",
      badge: st.badge,
      glyph: st.glyph,
      gradient: st.gradient,
      accent: st.accent,
      accent2: st.accent2,
      streamUrl: "",
      homepage: ""
    });
    startStationAudio(st.id);
    safeSignal("radioPlay", st.id, st.name);
    patchAllRadioViews();
    return true;
  }

  function selectAndPlayDirectoryStation(st) {
    if (!st) return false;
    const id = dirFavId(st.uuid);
    if (radioState.playing && radioState.activeId === id) {
      stopAudio(false);
      safeSignal("radioStop", id);
      patchAllRadioViews();
      return true;
    }
    const profile = CURATED_MAP[st.ambientId] || CURATED_STATIONS[0];
    const meta = [st.country || "全球", st.codec || "", st.bitrate ? `${st.bitrate} kbps` : ""]
      .filter(Boolean)
      .join(" · ");
    Object.assign(radioState, {
      activeId: id,
      source: "directory",
      profileId: profile.id,
      title: st.name,
      subtitle: `${meta || "全球电台"} · 氛围模拟音景 (${profile.genre})`,
      country: st.country || "全球",
      badge: `${profile.genre} 音景`,
      glyph: "radio",
      gradient: profile.gradient,
      accent: profile.accent,
      accent2: profile.accent2,
      streamUrl: st.urlResolved || st.url || "",
      homepage: st.homepage || ""
    });
    startStationAudio(profile.id);
    safeSignal("radioPlay", id, st.name);
    patchAllRadioViews();
    return true;
  }

  function selectAndPlayFavorite(fav) {
    if (!fav) return false;
    if (fav.source === "curated" && CURATED_MAP[fav.stationId]) {
      return selectAndPlayCurated(fav.stationId);
    }
    return selectAndPlayDirectoryStation({
      uuid: fav.stationId || fav.id.replace(/^rb~/, ""),
      name: fav.name,
      country: fav.country || "全球",
      countrycode: fav.countrycode || "",
      codec: fav.codec || "STREAM",
      bitrate: fav.bitrate || 0,
      tags: fav.tags || [],
      homepage: fav.homepage || "",
      urlResolved: fav.streamUrl || "",
      url: fav.streamUrl || "",
      ambientId: fav.profileId || inferAmbientProfile(fav.name, fav.tags)
    });
  }

  function openStationInSafari(targetItem) {
    if (!isLiveAllowed()) {
      safeToast(
        isClassroomOrChallenge()
          ? "当前处于课堂练习或实战沙盒，无法打开外部电台直播页。"
          : "请先在「系统设置 → 实时联网与硬件」开启实时联网仿真。"
      );
      return true;
    }
    const url = pickSafariUrl(targetItem);
    if (!url) {
      safeToast("该电台暂未提供可用的 HTTPS 官网或直播地址。");
      return true;
    }
    if (radioState.playing) {
      stopAudio(false);
      safeSignal("radioStop", radioState.activeId);
    }
    if (typeof onlineWeb !== "undefined") {
      try { onlineWeb = true; } catch {}
    }
    if (typeof launch === "function" && typeof browse === "function") {
      browse(launch("safari"), url);
      safeToast(`已在 Safari 打开「${targetItem.name || "在线电台"}」`);
    } else {
      safeToast("Safari 浏览器暂不可用。");
    }
    patchAllRadioViews();
    return true;
  }

  // ---------- View Rendering ----------

  function matchesLocalQuery(text, query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return true;
    return String(text || "").toLowerCase().includes(q);
  }

  function renderHeroMarkup() {
    const playing = radioState.playing;
    const isFav = isFavorited(radioState.activeId);
    const activeSafariUrl = radioState.source === "directory"
      ? pickSafariUrl({ homepage: radioState.homepage, streamUrl: radioState.streamUrl })
      : "";

    return `
      <section class="radio-hero" style="--radio-bg:${radioState.gradient};--radio-accent:${radioState.accent};--radio-accent2:${radioState.accent2}">
        <div class="radio-hero-main">
          <div class="radio-hero-art${playing ? " is-playing" : ""}">
            ${safeIcon(radioState.glyph || "radio", 32)}
            <span class="radio-live-dot" aria-hidden="true"></span>
          </div>
          <div class="radio-hero-info">
            <div class="radio-hero-badges">
              <span class="radio-pill-live${playing ? " on" : ""}">
                <i></i>${playing ? "正在直播" : "广播待机"}
              </span>
              <span class="radio-pill-meta">${safeEsc(radioState.badge || "Web Audio 实时合成")}</span>
              ${radioState.country ? `<span class="radio-pill-meta">${safeEsc(radioState.country)}</span>` : ""}
            </div>
            <h2>${safeEsc(radioState.title)}</h2>
            <p>${safeEsc(radioState.subtitle)}</p>
            <div class="radio-hero-actions">
              <button type="button" class="radio-btn-primary" data-do="radioToggle" aria-label="${playing ? "暂停广播" : "播放广播"}">
                ${safeIcon(playing ? "pause" : "play", 15)}<span>${playing ? "暂停收听" : "开始收听"}</span>
              </button>
              <button type="button" class="radio-btn-glass" data-do="radioStop" aria-label="停止广播" ${playing ? "" : "disabled"}>
                ${safeIcon("square", 14)}<span>停止</span>
              </button>
              <button type="button" class="radio-btn-glass radio-fav-btn${isFav ? " liked" : ""}" data-do="radioFavorite:active" aria-label="${isFav ? "取消收藏当前电台" : "收藏当前电台"}" aria-pressed="${isFav}">
                ${safeIcon("heart", 15)}<span>${isFav ? "已收藏" : "收藏"}</span>
              </button>
              ${activeSafariUrl ? `<button type="button" class="radio-btn-glass" data-do="radioOpenStream:active" aria-label="在 Safari 直播收听">${safeIcon("move-up-right", 14)}<span>Safari 直播</span></button>` : ""}
            </div>
          </div>
        </div>
        <div class="radio-viz-bay" aria-label="24 段实时频率可视化">
          <div class="radio-viz-head">
            <span>${safeIcon("audio-lines", 13)}实时声谱 · 24-Band</span>
            <small>${playing ? "Web Audio API 实时渲染" : "点击任意电台开始播放"}</small>
          </div>
          <canvas class="radio-viz" width="320" height="68" aria-label="实时音频频谱"></canvas>
        </div>
      </section>`;
  }

  function renderCuratedGridMarkup(query) {
    const filtered = CURATED_STATIONS.filter(st =>
      matchesLocalQuery(`${st.name} ${st.subtitle} ${st.genre} ${st.badge} ${st.id}`, query)
    );
    if (!filtered.length) {
      return `<div class="radio-empty-inline">${safeIcon("search", 16)}<span>没有匹配「${safeEsc(query)}」的精选频道</span></div>`;
    }
    return filtered.map(st => {
      const fid = curatedFavId(st.id);
      const isCurrent = radioState.activeId === fid;
      const isPlaying = isCurrent && radioState.playing;
      const fav = isFavorited(fid);
      return `
        <article class="radio-card${isCurrent ? " active" : ""}${isPlaying ? " playing" : ""}" data-station="${st.id}">
          <div class="radio-card-art" style="background:${st.gradient}">
            <button type="button" class="radio-card-cover-hit" data-do="radioPlay:${st.id}" aria-label="${isPlaying ? "暂停" : "播放"} ${safeEsc(st.name)}">
              <span class="radio-card-glyph">${safeIcon(st.glyph, 24)}</span>
              <span class="radio-card-playpill">${safeIcon(isPlaying ? "pause" : "play", 14)}</span>
            </button>
            <span class="radio-card-badge">${safeEsc(st.badge)}</span>
            ${isPlaying ? `<span class="radio-card-eq" aria-label="正在播放">${safeIcon("audio-lines", 13)}直播中</span>` : ""}
            <button type="button" class="radio-card-heart${fav ? " liked" : ""}" data-do="radioFavorite:curated~${st.id}" title="${fav ? "取消收藏" : "收藏电台"}" aria-label="${fav ? "取消收藏" : "收藏"} ${safeEsc(st.name)}" aria-pressed="${fav}">
              ${safeIcon("heart", 14)}
            </button>
          </div>
          <button type="button" class="radio-card-body" data-do="radioPlay:${st.id}">
            <strong>${safeEsc(st.name)}</strong>
            <small>${safeEsc(st.subtitle)}</small>
          </button>
        </article>`;
    }).join("");
  }

  function renderFavoritesSectionMarkup() {
    const favs = ensureFavorites();
    if (!favs.length) return "";
    const rows = favs.map((fav, idx) => {
      const isCurrent = radioState.activeId === fav.id;
      const isPlaying = isCurrent && radioState.playing;
      const profile = CURATED_MAP[fav.profileId] || CURATED_STATIONS[0];
      const hasSafari = fav.source === "directory" && !!pickSafariUrl(fav);
      return `
        <div class="radio-fav-chip${isPlaying ? " playing" : ""}">
          <button type="button" class="radio-fav-play" data-do="radioPlay:fav~${idx}" aria-label="${isPlaying ? "暂停" : "播放"}收藏电台 ${safeEsc(fav.name)}">
            <i class="radio-fav-dot" style="background:${profile.gradient}">${safeIcon(isPlaying ? "audio-lines" : "radio", 13)}</i>
            <span><b>${safeEsc(fav.name)}</b><small>${safeEsc(fav.country || profile.genre)}</small></span>
          </button>
          ${hasSafari ? `<button type="button" class="radio-chip-act" data-do="radioOpenStream:fav~${idx}" title="在 Safari 直播收听" aria-label="在 Safari 直播收听 ${safeEsc(fav.name)}">${safeIcon("move-up-right", 13)}</button>` : ""}
          <button type="button" class="radio-chip-act liked" data-do="radioFavorite:fav~${idx}" title="取消收藏" aria-label="取消收藏 ${safeEsc(fav.name)}">${safeIcon("heart", 13)}</button>
        </div>`;
    }).join("");

    return `
      <section class="radio-section radio-favs-section" data-radio-favs>
        <header class="radio-sec-head">
          <h3>${safeIcon("heart", 15)}我的收藏电台</h3>
          <small>${favs.length} 个已收藏</small>
        </header>
        <div class="radio-fav-list">${rows}</div>
      </section>`;
  }

  function renderDirectoryBodyMarkup() {
    if (!isLiveAllowed()) {
      const classroom = isClassroomOrChallenge();
      return `
        <div class="radio-notice">
          <div class="radio-notice-icon">${safeIcon(classroom ? "lock-keyhole" : "globe", 22)}</div>
          <div class="radio-notice-copy">
            <strong>${classroom ? "课堂沙盒模式 · 全球电台目录已暂停" : "开启实时联网，探索全球在线电台"}</strong>
            <p>${classroom
              ? "当前处于互动课程或独立实战中，外部网络目录自动暂停；上方 6 个内置精选无损电台仍可随时流畅收听。"
              : "开启「实时联网仿真」后，可按流派或关键词实时检索 Radio Browser 全球公开电台目录，一键收藏、体验氛围音景或在 Safari 中直播收听。"
            }</p>
          </div>
          ${classroom ? "" : `<button type="button" class="soft radio-notice-cta" data-do="spotSettings:live">${safeIcon("settings", 14)}<span>开启实时联网…</span></button>`}
        </div>`;
    }

    if (dirState.status === "loading") {
      return `
        <div class="radio-dir-loading" role="status" aria-live="polite">
          <div class="radio-skel-grid">
            ${"<div class=\"radio-skel-card\"><i></i><div><b></b><span></span></div></div>".repeat(4)}
          </div>
          <small>正在查询 Radio Browser 全球电台目录（${safeEsc(dirState.term)}）…</small>
        </div>`;
    }

    if (dirState.status === "error") {
      return `
        <div class="radio-notice is-error">
          <div class="radio-notice-icon">${safeIcon("wifi-off", 21)}</div>
          <div class="radio-notice-copy">
            <strong>暂时无法连接全球电台目录</strong>
            <p>${safeEsc(dirState.error || "请检查网络连接后重试；内置 6 个精选电台不受影响。")}</p>
          </div>
          <button type="button" class="soft radio-notice-cta" data-do="radioRefresh">${safeIcon("rotate-cw", 14)}<span>重试</span></button>
        </div>`;
    }

    if (!dirState.items.length) {
      return `
        <div class="radio-notice">
          <div class="radio-notice-icon">${safeIcon("radio", 21)}</div>
          <div class="radio-notice-copy">
            <strong>未找到匹配的全球电台</strong>
            <p>尝试切换其他音乐流派标签，或输入更简短的英文关键词（如 Jazz、Lo-Fi、Tokyo、BBC）。</p>
          </div>
          <button type="button" class="soft radio-notice-cta" data-do="radioGenre:lofi">${safeIcon("rotate-cw", 14)}<span>查看 Lo-Fi 热门</span></button>
        </div>`;
    }

    const cards = dirState.items.map((st, idx) => {
      const fid = dirFavId(st.uuid);
      const fav = isFavorited(fid);
      const isCurrent = radioState.activeId === fid;
      const isPlaying = isCurrent && radioState.playing;
      const profile = CURATED_MAP[st.ambientId] || CURATED_STATIONS[0];
      const hasSafari = !!pickSafariUrl(st);
      const formatLabel = st.bitrate > 0 ? `${st.codec} · ${st.bitrate} kbps` : st.codec;
      const tagHtml = st.tags.slice(0, 3).map(t => `<span class="radio-tag-chip">${safeEsc(t)}</span>`).join("");

      return `
        <article class="radio-dir-card${isCurrent ? " active" : ""}${isPlaying ? " playing" : ""}">
          <div class="radio-dir-top">
            <div class="radio-dir-emblem" style="background:${profile.gradient}">
              ${safeIcon(isPlaying ? "audio-lines" : "radio", 17)}
            </div>
            <div class="radio-dir-meta">
              <strong title="${safeEsc(st.name)}">${safeEsc(st.name)}</strong>
              <div class="radio-dir-sub">
                <span class="radio-country">${safeEsc(st.country)}</span>
                <span class="radio-codec">${safeEsc(formatLabel)}</span>
              </div>
            </div>
            <button type="button" class="radio-dir-heart${fav ? " liked" : ""}" data-do="radioFavorite:dir~${idx}" title="${fav ? "取消收藏" : "收藏电台"}" aria-label="${fav ? "取消收藏" : "收藏"} ${safeEsc(st.name)}" aria-pressed="${fav}">
              ${safeIcon("heart", 15)}
            </button>
          </div>
          ${tagHtml ? `<div class="radio-dir-tags">${tagHtml}</div>` : ""}
          <div class="radio-dir-actions">
            <button type="button" class="radio-dir-btn${isPlaying ? " is-active" : ""}" data-do="radioPlay:dir~${idx}" aria-label="收听 ${safeEsc(st.name)} 氛围模拟音景">
              ${safeIcon(isPlaying ? "pause" : "play", 13)}<span>${isPlaying ? "暂停音景" : "氛围音景"}</span>
            </button>
            <button type="button" class="radio-dir-btn safari" data-do="radioOpenStream:dir~${idx}" ${hasSafari ? "" : "disabled"} title="${hasSafari ? "在 Safari WebView2 打开电台主页或直播流" : "无可用 HTTPS 链接"}" aria-label="在 Safari 直播收听 ${safeEsc(st.name)}">
              ${safeIcon("move-up-right", 13)}<span>Safari 直播</span>
            </button>
          </div>
        </article>`;
    }).join("");

    return `<div class="radio-dir-grid">${cards}</div>`;
  }

  function renderFooterMarkup() {
    const playing = radioState.playing;
    const vol = getSoundLevel();
    const muted = typeof data !== "undefined" && !!data?.prefs?.muted;
    const displayPercent = typeof data !== "undefined" && data?.prefs ? (data.prefs.volume ?? vol) : vol;
    const routeName = getOutputDeviceName();
    return `
      <footer class="radio-footer" data-radio-footer>
        <div class="radio-footer-left">
          <button type="button" class="radio-foot-play" data-do="radioToggle" aria-label="${playing ? "暂停广播" : "播放广播"}">
            ${safeIcon(playing ? "pause" : "play", 15)}
          </button>
          <button type="button" class="radio-foot-stop" data-do="radioStop" aria-label="停止广播" ${playing ? "" : "disabled"}>
            ${safeIcon("square", 13)}
          </button>
          <span class="radio-foot-art" style="background:${radioState.gradient}">${safeIcon(playing ? "audio-lines" : (radioState.glyph || "radio"), 14)}</span>
          <div class="radio-foot-track">
            <strong>${safeEsc(radioState.title)}</strong>
            <small>${safeEsc(playing ? "正在广播 · " + radioState.subtitle : "已暂停 · " + radioState.subtitle)}</small>
          </div>
        </div>
        <div class="radio-footer-right">
          <div class="radio-vol-wrap">
            <button type="button" class="radio-vol-btn" data-do="radioMute" data-volume-icon aria-label="${muted ? "取消静音" : "静音"}">
              ${safeIcon(getVolumeGlyph(), 16)}
            </button>
            <input type="range" class="radio-vol-slider" min="0" max="100" value="${displayPercent}" data-input="volume" aria-label="输出音量">
            <small class="radio-vol-pct" data-audio-percent>${displayPercent}%</small>
          </div>
          <button type="button" class="radio-route-pill" data-do="radioSoundSettings" title="打开声音输出设置" aria-label="音频输出设备 ${safeEsc(routeName)}">
            ${safeIcon("audio-lines", 13)}<span>${safeEsc(routeName)}</span>
          </button>
        </div>
      </footer>`;
  }

  function sectionView(w) {
    const stateObj = w?.state || {};
    const query = typeof stateObj.radioQuery === "string" ? stateObj.radioQuery : radioState.query;
    const activeGenre = stateObj.radioGenre || radioState.activeGenre || "lofi";
    const live = isLiveAllowed();

    const pills = GENRE_PILLS.map(g => {
      const selected = dirState.mode === "tag" && activeGenre === g.id && !query.trim();
      return `<button type="button" class="radio-genre-pill${selected ? " active" : ""}" data-do="radioGenre:${g.id}" aria-pressed="${selected}">${safeEsc(g.label)}</button>`;
    }).join("");

    return `
      <div class="radio-view" data-radio-playing="${radioState.playing ? "true" : "false"}">
        <div class="radio-scroll scroll">
          <div data-radio-hero>${renderHeroMarkup()}</div>

          <section class="radio-section">
            <header class="radio-sec-head">
              <h3>${safeIcon("radio", 15)}精选 MacDeck 广播电台</h3>
              <small>6 个内置 Web Audio 声景 · 零断流</small>
            </header>
            <div class="radio-grid" data-radio-curated>${renderCuratedGridMarkup(query)}</div>
          </section>

          <div data-radio-favs-wrap>${renderFavoritesSectionMarkup()}</div>

          <section class="radio-section radio-dir-section">
            <header class="radio-sec-head">
              <h3>${safeIcon("globe", 15)}全球在线电台目录</h3>
              <div class="radio-dir-head-right">
                <span class="radio-net-pill${live ? " online" : ""}">${safeIcon(live ? "wifi" : "wifi-off", 12)}${live ? "Radio Browser 实时" : (isClassroomOrChallenge() ? "课堂沙盒" : "离线模式")}</span>
                ${live ? `<button type="button" class="tool radio-refresh-btn" data-do="radioRefresh" title="刷新全球电台目录" aria-label="刷新全球电台目录">${safeIcon("rotate-cw", 14)}</button>` : ""}
              </div>
            </header>

            <div class="radio-controls">
              <label class="radio-searchbox">
                ${safeIcon("search", 14)}
                <input type="search" data-input="radioSearch" value="${safeEsc(query)}" maxlength="64" placeholder="${live ? "搜索全球电台名称，或筛选精选频道…" : "筛选内置精选与收藏电台…"}" aria-label="搜索电台">
                <button type="button" class="radio-search-clear" data-do="radioClearSearch" aria-label="清空搜索" ${query ? "" : "hidden"}>${safeIcon("x", 13)}</button>
              </label>
              <div class="radio-genres" role="group" aria-label="电台流派">${pills}</div>
            </div>

            <div class="radio-dir-body" data-radio-dir>${renderDirectoryBodyMarkup()}</div>
          </section>
        </div>

        <div data-radio-footer-wrap>${renderFooterMarkup()}</div>
      </div>`;
  }

  // ---------- Targeted In-Place DOM Patching (preserves input focus & scroll!) ----------

  function patchRadioWindow(w) {
    if (!w?.el || !w.el.isConnected) return;
    const root = w.el.querySelector(".radio-view");
    if (!root) return;

    root.dataset.radioPlaying = radioState.playing ? "true" : "false";
    const query = typeof w.state?.radioQuery === "string" ? w.state.radioQuery : radioState.query;

    const heroBox = root.querySelector("[data-radio-hero]");
    if (heroBox) heroBox.innerHTML = renderHeroMarkup();

    const curatedBox = root.querySelector("[data-radio-curated]");
    if (curatedBox) curatedBox.innerHTML = renderCuratedGridMarkup(query);

    const favBox = root.querySelector("[data-radio-favs-wrap]");
    if (favBox) favBox.innerHTML = renderFavoritesSectionMarkup();

    const dirBox = root.querySelector("[data-radio-dir]");
    if (dirBox) dirBox.innerHTML = renderDirectoryBodyMarkup();

    const footerBox = root.querySelector("[data-radio-footer-wrap]");
    if (footerBox) footerBox.innerHTML = renderFooterMarkup();

    const clearBtn = root.querySelector(".radio-search-clear");
    if (clearBtn) clearBtn.hidden = !query;

    const activeGenre = w.state?.radioGenre || radioState.activeGenre || "lofi";
    for (const pill of root.querySelectorAll(".radio-genre-pill")) {
      const gid = (pill.dataset.do || "").split(":")[1] || "";
      const sel = dirState.mode === "tag" && activeGenre === gid && !query.trim();
      pill.classList.toggle("active", sel);
      pill.setAttribute("aria-pressed", String(sel));
    }

    if (radioState.playing) startVisualizerLoop();
    else drawIdleVisualizers();
  }

  function patchAllRadioViews() {
    for (const w of getMusicWindows()) {
      patchRadioWindow(w);
    }
  }

  function patchFooterOnly() {
    for (const w of getMusicWindows()) {
      if (!w?.el || !w.el.isConnected) continue;
      const footerBox = w.el.querySelector("[data-radio-footer-wrap]");
      if (footerBox) footerBox.innerHTML = renderFooterMarkup();
    }
  }

  // ---------- Command, Input, Lifecycle, Status Exports ----------

  function splitTargetArg(arg) {
    const raw = String(arg || "").trim();
    if (!raw) return { kind: "", id: "" };
    const sep = raw.includes("~") ? "~" : (raw.includes(":") ? ":" : "");
    if (!sep) return { kind: "curated", id: raw };
    const i = raw.indexOf(sep);
    return { kind: raw.slice(0, i), id: raw.slice(i + 1) };
  }

  function findDirectoryByRef(ref) {
    if (/^\d+$/.test(ref)) return dirState.items[Number(ref)] || null;
    return dirState.items.find(s => s.uuid === ref) || null;
  }

  function findFavoriteByRef(ref) {
    const favs = ensureFavorites();
    if (/^\d+$/.test(ref)) return favs[Number(ref)] || null;
    return favs.find(f => f.id === ref || f.stationId === ref) || null;
  }

  function command(action, arg, w, el) {
    const win = resolveMusicWin(w);
    switch (action) {
      case "radioTab": {
        const tab = arg === "radio" ? "radio" : "library";
        if (win) {
          win.state.musicTab = tab;
          win.state.radioTab = tab;
          if (typeof draw === "function") draw(win);
        }
        safeSignal("radioTab", tab);
        return true;
      }

      case "radioToggle": {
        if (radioState.playing) {
          stopAudio(false);
          safeSignal("radioStop", radioState.activeId);
          patchAllRadioViews();
          return true;
        }
        startStationAudio(radioState.profileId || "lofi");
        safeSignal("radioPlay", radioState.activeId, radioState.title);
        patchAllRadioViews();
        return true;
      }

      case "radioStop": {
        const prevId = radioState.activeId;
        stopAudio(false);
        safeSignal("radioStop", prevId);
        patchAllRadioViews();
        return true;
      }

      case "radioPlay": {
        const raw = String(arg || "").trim();
        if (!raw) {
          return command("radioToggle", "", win, el);
        }
        const { kind, id } = splitTargetArg(raw);
        if (kind === "dir") {
          const st = findDirectoryByRef(id);
          if (st) return selectAndPlayDirectoryStation(st);
          return true;
        }
        if (kind === "fav") {
          const fav = findFavoriteByRef(id);
          if (fav) return selectAndPlayFavorite(fav);
          return true;
        }
        if (kind === "curated" && CURATED_MAP[id]) {
          return selectAndPlayCurated(id);
        }
        if (CURATED_MAP[raw]) {
          return selectAndPlayCurated(raw);
        }
        // Fallback: try favorite or directory by id
        const fav = findFavoriteByRef(raw);
        if (fav) return selectAndPlayFavorite(fav);
        const dirSt = findDirectoryByRef(raw);
        if (dirSt) return selectAndPlayDirectoryStation(dirSt);
        return selectAndPlayCurated("lofi");
      }

      case "radioFavorite": {
        const raw = String(arg || "").trim();
        if (raw === "active") {
          if (radioState.source === "curated") {
            const st = CURATED_MAP[radioState.profileId] || CURATED_STATIONS[0];
            toggleFavoriteRecord(buildFavoriteRecordFromCurated(st));
          } else {
            const existing = ensureFavorites().find(f => f.id === radioState.activeId);
            if (existing) {
              toggleFavoriteRecord(existing);
            } else {
              const uuid = radioState.activeId.replace(/^rb~/, "");
              const st = dirState.items.find(s => s.uuid === uuid) || {
                uuid,
                name: radioState.title,
                country: radioState.country,
                countrycode: "",
                codec: "STREAM",
                bitrate: 0,
                tags: [],
                homepage: radioState.homepage,
                urlResolved: radioState.streamUrl,
                ambientId: radioState.profileId
              };
              toggleFavoriteRecord(buildFavoriteRecordFromDir(st));
            }
          }
          patchAllRadioViews();
          return true;
        }
        const { kind, id } = splitTargetArg(raw);
        if (kind === "dir") {
          const st = findDirectoryByRef(id);
          if (st) toggleFavoriteRecord(buildFavoriteRecordFromDir(st));
        } else if (kind === "fav") {
          const fav = findFavoriteByRef(id);
          if (fav) toggleFavoriteRecord(fav);
        } else if (kind === "curated" && CURATED_MAP[id]) {
          toggleFavoriteRecord(buildFavoriteRecordFromCurated(CURATED_MAP[id]));
        } else if (CURATED_MAP[raw]) {
          toggleFavoriteRecord(buildFavoriteRecordFromCurated(CURATED_MAP[raw]));
        }
        patchAllRadioViews();
        return true;
      }

      case "radioGenre": {
        const genre = GENRE_PILLS.find(g => g.id === String(arg || "").toLowerCase()) || GENRE_PILLS[0];
        radioState.activeGenre = genre.id;
        radioState.query = "";
        if (win) {
          win.state.radioGenre = genre.id;
          win.state.radioQuery = "";
          const inp = win.el?.querySelector('[data-input="radioSearch"]');
          if (inp) inp.value = "";
        }
        clearTimeout(searchTimer);
        searchTimer = null;
        safeSignal("radioSearch", genre.queryTag);
        if (isLiveAllowed()) {
          fetchDirectory("tag", genre.queryTag, false);
        } else {
          dirState.mode = "tag";
          dirState.term = genre.queryTag;
          patchAllRadioViews();
        }
        return true;
      }

      case "radioRefresh": {
        const q = (win?.state?.radioQuery ?? radioState.query ?? "").trim();
        if (q) fetchDirectory("search", q, true);
        else fetchDirectory("tag", win?.state?.radioGenre || radioState.activeGenre || "lofi", true);
        return true;
      }

      case "radioClearSearch": {
        radioState.query = "";
        if (win) {
          win.state.radioQuery = "";
          const inp = win.el?.querySelector('[data-input="radioSearch"]');
          if (inp) {
            inp.value = "";
            inp.focus?.();
          }
        }
        clearTimeout(searchTimer);
        searchTimer = null;
        const g = win?.state?.radioGenre || radioState.activeGenre || "lofi";
        if (isLiveAllowed()) fetchDirectory("tag", g, false);
        else patchAllRadioViews();
        return true;
      }

      case "radioOpenStream": {
        const raw = String(arg || "").trim();
        if (raw === "active") {
          return openStationInSafari({
            name: radioState.title,
            homepage: radioState.homepage,
            streamUrl: radioState.streamUrl
          });
        }
        const { kind, id } = splitTargetArg(raw);
        if (kind === "dir") {
          const st = findDirectoryByRef(id);
          if (st) return openStationInSafari(st);
          return true;
        }
        if (kind === "fav") {
          const fav = findFavoriteByRef(id);
          if (fav) return openStationInSafari(fav);
          return true;
        }
        let decoded = raw;
        try { decoded = decodeURIComponent(raw); } catch {}
        return openStationInSafari({ name: "在线电台", homepage: decoded, streamUrl: decoded });
      }

      case "radioMute": {
        const nextMuted = !(typeof data !== "undefined" && data?.prefs?.muted);
        if (typeof updatePrefs === "function") updatePrefs("muted", nextMuted);
        else if (typeof data !== "undefined" && data?.prefs) data.prefs.muted = nextMuted;
        syncAudioGain(true);
        patchFooterOnly();
        return true;
      }

      case "radioSoundSettings": {
        if (typeof launch === "function") launch("settings", { page: "sound" });
        return true;
      }

      default:
        return false;
    }
  }

  function input(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input;
    if (key !== "radioSearch") return false;

    const win = resolveMusicWin(
      w || (typeof getWin === "function" && typeof Element !== "undefined" && field instanceof Element ? getWin(field) : null)
    );
    const rawVal = value !== undefined ? String(value) : String(field?.value ?? "");
    radioState.query = rawVal;
    if (win) win.state.radioQuery = rawVal;

    const trimmed = rawVal.trim();
    // Immediately update curated grid filter & clear button without disturbing search focus
    if (win?.el) {
      const curatedBox = win.el.querySelector("[data-radio-curated]");
      if (curatedBox) curatedBox.innerHTML = renderCuratedGridMarkup(rawVal);
      const clearBtn = win.el.querySelector(".radio-search-clear");
      if (clearBtn) clearBtn.hidden = !rawVal;
    }

    clearTimeout(searchTimer);
    searchTimer = null;

    if (!trimmed) {
      const g = win?.state?.radioGenre || radioState.activeGenre || "lofi";
      if (isLiveAllowed()) {
        fetchDirectory("tag", g, false);
      } else {
        patchAllRadioViews();
      }
      return true;
    }

    safeSignal("radioSearch", trimmed);
    if (isLiveAllowed()) {
      searchTimer = setTimeout(() => {
        searchTimer = null;
        fetchDirectory("search", trimmed, false);
      }, 400);
    }
    return true;
  }

  function prepare(w) {
    const win = resolveMusicWin(w);
    if (!win?.el) return;
    const root = win.el.querySelector(".radio-view");
    if (!root) {
      // Not on the radio tab right now: pause visualizer rAF to avoid idle CPU usage
      syncVizCanvases();
      if (!hasVisibleRadioCanvas()) stopVisualizerLoop();
      return;
    }

    syncAudioGain(true);
    if (radioState.playing) startVisualizerLoop();
    else drawIdleVisualizers();

    if (isLiveAllowed() && dirState.status === "idle") {
      const q = (win.state?.radioQuery ?? radioState.query ?? "").trim();
      if (q) fetchDirectory("search", q, false);
      else fetchDirectory("tag", win.state?.radioGenre || radioState.activeGenre || "lofi", false);
    }
  }

  function cleanup() {
    clearTimeout(searchTimer);
    searchTimer = null;
    fetchSeq++;
    stopAudio(false);
    clearAllVizEntries();
    if (dirState.status === "loading") {
      dirState.status = "idle";
    }
  }

  function nowPlaying() {
    if (!radioState.playing) {
      return { playing: false, title: "", subtitle: "" };
    }
    return {
      playing: true,
      title: radioState.title,
      subtitle: radioState.subtitle
    };
  }

  // ---------- Reactive Host Sync (Volume / Balance / Mute / Audio Route / Enter) ----------

  if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopVisualizerLoop();
      } else if (radioState.playing) {
        syncVizCanvases();
        if (hasVisibleRadioCanvas()) startVisualizerLoop();
      }
    });

    document.addEventListener("input", e => {
      const el = e.target;
      const key = el?.dataset?.input;
      if (key === "volume" || key === "balance" || el?.matches?.("[data-audio-mute]")) {
        syncAudioGain(false);
        // Volume/balance inputs already patch shared percent/icon/slider controls via updateSoundLevel()
        if (key !== "volume" && key !== "balance" && !el.closest?.(".radio-footer")) {
          patchFooterOnly();
        }
      }
    });

    document.addEventListener("click", e => {
      const btn = e.target?.closest?.("[data-do]");
      if (!btn) return;
      const cmd = btn.dataset.do || "";
      if (cmd === "muteSound" || cmd.startsWith("audioOut:") || cmd.startsWith("deviceConnect:")) {
        setTimeout(() => {
          syncAudioGain(false);
          patchFooterOnly();
        }, 0);
      }
    });

    document.addEventListener("keydown", e => {
      if (e.isComposing || e.keyCode === 229) return;
      if (e.key === "Enter" && e.target?.dataset?.input === "radioSearch") {
        e.preventDefault();
        clearTimeout(searchTimer);
        searchTimer = null;
        const q = String(e.target.value || "").trim();
        radioState.query = q;
        const win = typeof getWin === "function" ? getWin(e.target) : resolveMusicWin(null);
        if (win) win.state.radioQuery = q;
        if (q) {
          safeSignal("radioSearch", q);
          if (isLiveAllowed()) fetchDirectory("search", q, false);
        } else {
          const g = win?.state?.radioGenre || radioState.activeGenre || "lofi";
          if (isLiveAllowed()) fetchDirectory("tag", g, false);
        }
      }
    });
  }

  return {
    sectionView,
    command,
    input,
    prepare,
    cleanup,
    nowPlaying,
    // Internal helper exposed on _radioPro for unit/VM verification
    _parseRadioBrowserResponse: parseRadioBrowserResponse,
    _curatedStations: CURATED_STATIONS,
    _getResourceCounts: () => ({
      activeNodes: activeNodes.size,
      synthTimers: synthTimers.size,
      hasAudioCtx: !!audioCtx,
      rafId
    })
  };
})();

function radioSectionView(w) { return _radioPro.sectionView(w); }
function radioCommand(action, arg, w, el) { return _radioPro.command(action, arg, w, el); }
function radioInput(field, value, w) { return _radioPro.input(field, value, w); }
function prepareRadio(w) { return _radioPro.prepare(w); }
function cleanupRadio() { return _radioPro.cleanup(); }
function radioNowPlaying() { return _radioPro.nowPlaying(); }
