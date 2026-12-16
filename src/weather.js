"use strict";

const _weatherPro = (() => {
  const WEATHER_TTL_MS = 20 * 60 * 1000;
  const RATES_TTL_MS = 6 * 60 * 60 * 1000;
  const SPOT_CACHE_TTL_MS = 10 * 60 * 1000;
  const MAX_WEATHER_CACHE = 15;
  const MAX_SPOT_CACHE = 30;
  const RATE_CODES = ["USD", "CNY", "EUR", "JPY", "GBP", "HKD", "KRW", "TWD"];

  // Built-in offline USD-based FX rates (aligned with calculator.js built-in ratios)
  const FALLBACK_RATES = Object.freeze({
    USD: 1,
    CNY: 7.24,
    EUR: 0.9211,
    JPY: 151.46,
    GBP: 0.7887,
    HKD: 7.785,
    KRW: 1379.05,
    TWD: 32.45
  });

  const DEFAULT_CITIES = [
    { id: "beijing", name: "北京", admin: "北京市", country: "中国", lat: 39.9042, lon: 116.4074, tz: "Asia/Shanghai" },
    { id: "shanghai", name: "上海", admin: "上海市", country: "中国", lat: 31.2304, lon: 121.4737, tz: "Asia/Shanghai" },
    { id: "shenzhen", name: "深圳", admin: "广东省", country: "中国", lat: 22.5431, lon: 114.0579, tz: "Asia/Shanghai" },
    { id: "tokyo", name: "东京", admin: "东京都", country: "日本", lat: 35.6762, lon: 139.6503, tz: "Asia/Tokyo" },
    { id: "sf", name: "旧金山", admin: "加利福尼亚州", country: "美国", lat: 37.7749, lon: -122.4194, tz: "America/Los_Angeles" }
  ];

  // Built-in curated 28-city offline directory (China major cities + global hubs)
  const CITY_DIRECTORY = [
    { id: "beijing", name: "北京", admin: "北京市", country: "中国", lat: 39.9042, lon: 116.4074, tz: "Asia/Shanghai", aliases: "beijing bj peking", base: 17, amp: 6, code: 1, hum: 42, wind: 14, pres: 1018 },
    { id: "shanghai", name: "上海", admin: "上海市", country: "中国", lat: 31.2304, lon: 121.4737, tz: "Asia/Shanghai", aliases: "shanghai sh", base: 20, amp: 5, code: 2, hum: 64, wind: 16, pres: 1015 },
    { id: "shenzhen", name: "深圳", admin: "广东省", country: "中国", lat: 22.5431, lon: 114.0579, tz: "Asia/Shanghai", aliases: "shenzhen sz", base: 26, amp: 4, code: 1, hum: 72, wind: 15, pres: 1012 },
    { id: "tokyo", name: "东京", admin: "东京都", country: "日本", lat: 35.6762, lon: 139.6503, tz: "Asia/Tokyo", aliases: "tokyo tyo riben", base: 19, amp: 5, code: 0, hum: 54, wind: 13, pres: 1017 },
    { id: "sf", name: "旧金山", admin: "加利福尼亚州", country: "美国", lat: 37.7749, lon: -122.4194, tz: "America/Los_Angeles", aliases: "san francisco sf jiujinshan", base: 15, amp: 4, code: 2, hum: 68, wind: 19, pres: 1016 },
    { id: "guangzhou", name: "广州", admin: "广东省", country: "中国", lat: 23.1291, lon: 113.2644, tz: "Asia/Shanghai", aliases: "guangzhou gz canton", base: 26, amp: 5, code: 2, hum: 74, wind: 11, pres: 1012 },
    { id: "hangzhou", name: "杭州", admin: "浙江省", country: "中国", lat: 30.2741, lon: 120.1551, tz: "Asia/Shanghai", aliases: "hangzhou hz", base: 20, amp: 6, code: 1, hum: 66, wind: 12, pres: 1015 },
    { id: "chengdu", name: "成都", admin: "四川省", country: "中国", lat: 30.5728, lon: 104.0668, tz: "Asia/Shanghai", aliases: "chengdu cd", base: 19, amp: 5, code: 3, hum: 76, wind: 8, pres: 1014 },
    { id: "chongqing", name: "重庆", admin: "重庆市", country: "中国", lat: 29.563, lon: 106.5516, tz: "Asia/Shanghai", aliases: "chongqing cq", base: 21, amp: 5, code: 61, hum: 79, wind: 9, pres: 1011 },
    { id: "wuhan", name: "武汉", admin: "湖北省", country: "中国", lat: 30.5928, lon: 114.3055, tz: "Asia/Shanghai", aliases: "wuhan wh", base: 20, amp: 6, code: 2, hum: 68, wind: 11, pres: 1015 },
    { id: "nanjing", name: "南京", admin: "江苏省", country: "中国", lat: 32.0603, lon: 118.7969, tz: "Asia/Shanghai", aliases: "nanjing nj", base: 19, amp: 6, code: 1, hum: 60, wind: 13, pres: 1016 },
    { id: "xian", name: "西安", admin: "陕西省", country: "中国", lat: 34.3416, lon: 108.9398, tz: "Asia/Shanghai", aliases: "xian xa xi'an", base: 18, amp: 7, code: 1, hum: 48, wind: 10, pres: 1017 },
    { id: "suzhou", name: "苏州", admin: "江苏省", country: "中国", lat: 31.299, lon: 120.5853, tz: "Asia/Shanghai", aliases: "suzhou sz", base: 20, amp: 5, code: 2, hum: 65, wind: 12, pres: 1015 },
    { id: "tianjin", name: "天津", admin: "天津市", country: "中国", lat: 39.3434, lon: 117.3616, tz: "Asia/Shanghai", aliases: "tianjin tj", base: 17, amp: 6, code: 0, hum: 46, wind: 15, pres: 1018 },
    { id: "qingdao", name: "青岛", admin: "山东省", country: "中国", lat: 36.0671, lon: 120.3826, tz: "Asia/Shanghai", aliases: "qingdao qd", base: 16, amp: 4, code: 1, hum: 63, wind: 18, pres: 1017 },
    { id: "xiamen", name: "厦门", admin: "福建省", country: "中国", lat: 24.4798, lon: 118.0894, tz: "Asia/Shanghai", aliases: "xiamen xm amoy", base: 24, amp: 4, code: 0, hum: 70, wind: 16, pres: 1013 },
    { id: "sanya", name: "三亚", admin: "海南省", country: "中国", lat: 18.2528, lon: 109.5119, tz: "Asia/Shanghai", aliases: "sanya sy hainan", base: 29, amp: 3, code: 0, hum: 75, wind: 14, pres: 1010 },
    { id: "harbin", name: "哈尔滨", admin: "黑龙江省", country: "中国", lat: 45.8038, lon: 126.5349, tz: "Asia/Shanghai", aliases: "harbin haerbin heb", base: 5, amp: 7, code: 71, hum: 58, wind: 17, pres: 1022 },
    { id: "hongkong", name: "香港", admin: "香港特别行政区", country: "中国", lat: 22.3193, lon: 114.1694, tz: "Asia/Hong_Kong", aliases: "hong kong hk xianggang", base: 26, amp: 4, code: 2, hum: 74, wind: 17, pres: 1012 },
    { id: "taipei", name: "台北", admin: "台湾省", country: "中国", lat: 25.033, lon: 121.5654, tz: "Asia/Taipei", aliases: "taipei tp taibei", base: 24, amp: 4, code: 61, hum: 78, wind: 14, pres: 1013 },
    { id: "newyork", name: "纽约", admin: "纽约州", country: "美国", lat: 40.7128, lon: -74.006, tz: "America/New_York", aliases: "new york ny nyc niuyue", base: 16, amp: 5, code: 1, hum: 56, wind: 15, pres: 1017 },
    { id: "london", name: "伦敦", admin: "英格兰", country: "英国", lat: 51.5072, lon: -0.1276, tz: "Europe/London", aliases: "london ld uk lundun", base: 13, amp: 4, code: 61, hum: 78, wind: 19, pres: 1009 },
    { id: "paris", name: "巴黎", admin: "法兰西岛", country: "法国", lat: 48.8566, lon: 2.3522, tz: "Europe/Paris", aliases: "paris bali france", base: 15, amp: 5, code: 2, hum: 64, wind: 13, pres: 1015 },
    { id: "sydney", name: "悉尼", admin: "新南威尔士州", country: "澳大利亚", lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney", aliases: "sydney xini australia", base: 21, amp: 4, code: 0, hum: 60, wind: 16, pres: 1018 },
    { id: "singapore", name: "新加坡", admin: "新加坡", country: "新加坡", lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore", aliases: "singapore sg xinjiapo", base: 30, amp: 3, code: 95, hum: 82, wind: 12, pres: 1009 },
    { id: "seoul", name: "首尔", admin: "首尔特别市", country: "韩国", lat: 37.5665, lon: 126.978, tz: "Asia/Seoul", aliases: "seoul shouer korea", base: 16, amp: 6, code: 1, hum: 52, wind: 14, pres: 1018 },
    { id: "la", name: "洛杉矶", admin: "加利福尼亚州", country: "美国", lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles", aliases: "los angeles la luoshanji", base: 22, amp: 5, code: 0, hum: 50, wind: 12, pres: 1016 },
    { id: "zurich", name: "苏黎世", admin: "苏黎世州", country: "瑞士", lat: 47.3769, lon: 8.5417, tz: "Europe/Zurich", aliases: "zurich sulishi swiss", base: 11, amp: 5, code: 71, hum: 69, wind: 11, pres: 1019 }
  ];

  const WMO_INFO = {
    0: { label: "晴朗", kind: "clear" },
    1: { label: "大部晴朗", kind: "mainly-clear" },
    2: { label: "多云", kind: "partly-cloudy" },
    3: { label: "阴天", kind: "overcast" },
    45: { label: "有雾", kind: "fog" },
    48: { label: "冻雾", kind: "fog" },
    51: { label: "小毛毛雨", kind: "drizzle" },
    53: { label: "毛毛雨", kind: "drizzle" },
    55: { label: "浓毛毛雨", kind: "drizzle" },
    56: { label: "冻毛毛雨", kind: "drizzle" },
    57: { label: "强冻毛毛雨", kind: "drizzle" },
    61: { label: "小雨", kind: "rain" },
    63: { label: "中雨", kind: "rain" },
    65: { label: "大雨", kind: "rain" },
    66: { label: "冻雨", kind: "rain" },
    67: { label: "强冻雨", kind: "rain" },
    71: { label: "小雪", kind: "snow" },
    73: { label: "中雪", kind: "snow" },
    75: { label: "大雪", kind: "snow" },
    77: { label: "阵雪", kind: "snow" },
    80: { label: "阵雨", kind: "rain" },
    81: { label: "强阵雨", kind: "rain" },
    82: { label: "暴雨", kind: "rain" },
    85: { label: "小阵雪", kind: "snow" },
    86: { label: "大阵雪", kind: "snow" },
    95: { label: "雷阵雨", kind: "storm" },
    96: { label: "雷暴伴小冰雹", kind: "storm" },
    99: { label: "强雷暴", kind: "storm" }
  };

  const inFlightWeather = new Map();
  let ratesInFlight = null;
  let geoTimer = null;
  let geoSeq = 0;
  let lastGeoResults = [];
  let spotTimer = null;
  let spotSeq = 0;
  const spotSuggestCache = new Map();
  const tzFormatters = new Map();

  // ---------- Safe Environment Bridges ----------

  function isLiveAllowed() {
    return typeof liveAllowed === "function" && !!liveAllowed();
  }

  function safeSave() {
    if (typeof save === "function") save();
  }

  function safeSignal(...args) {
    if (typeof signal === "function") signal(...args);
  }

  function safeToast(msg) {
    if (typeof toast === "function") toast(msg);
  }

  function safeDraw(w) {
    if (w && typeof draw === "function") draw(w);
  }

  function safeDrawWidgets() {
    if (typeof drawWidgets === "function") drawWidgets();
  }

  function openWeatherWins() {
    if (typeof wins === "undefined" || !wins || typeof wins.values !== "function") return [];
    return [...wins.values()].filter(w => w && w.app === "weather");
  }

  function redrawAllWeather() {
    for (const w of openWeatherWins()) safeDraw(w);
    const hasWidget = (data?.widgets || []).includes("weather") || (data?.noticeWidgets || []).includes("weather");
    if (hasWidget) safeDrawWidgets();
  }

  function ensureLiveCache() {
    if (typeof data !== "object" || !data) return { weather: {}, rates: null };
    data.liveCache ??= {};
    data.liveCache.weather ??= {};
    return data.liveCache;
  }

  function ensureCities() {
    if (typeof data !== "object" || !data) return DEFAULT_CITIES.map(c => ({ ...c }));
    if (!Array.isArray(data.weatherCities) || !data.weatherCities.length) {
      data.weatherCities = DEFAULT_CITIES.map(c => ({ ...c }));
    }
    if (!data.weatherSelected || !data.weatherCities.some(c => c.id === data.weatherSelected)) {
      data.weatherSelected = data.weatherCities[0].id;
    }
    return data.weatherCities;
  }

  function tempUnit() {
    return data?.prefs?.tempUnit === "F" ? "F" : "C";
  }

  function fmtTemp(celsius, withUnit = false) {
    const n = Number(celsius);
    if (!Number.isFinite(n)) return "--°";
    const val = tempUnit() === "F" ? Math.round(n * 9 / 5 + 32) : Math.round(n);
    return withUnit ? `${val}°${tempUnit()}` : `${val}°`;
  }

  function cityCacheKey(city) {
    return `${Number(city.lat).toFixed(2)},${Number(city.lon).toFixed(2)}`;
  }

  function extractFetchJson(res) {
    if (!res || res.ok === false) return null;
    const box = res.data && typeof res.data === "object" ? res.data : res;
    if (typeof box.status === "number" && (box.status < 200 || box.status >= 400)) return null;
    const rawBody = typeof box.body === "string" ? box.body : (typeof res.body === "string" ? res.body : null);
    if (rawBody !== null) {
      try {
        return JSON.parse(rawBody);
      } catch {
        return null;
      }
    }
    if (typeof box === "object" && (box.current || box.results || box.rates || Array.isArray(box))) {
      return box;
    }
    return null;
  }

  async function liveFetchJson(url, timeoutMs = 12000) {
    if (!isLiveAllowed() || typeof liveRequest !== "function") return null;
    try {
      const res = await liveRequest("fetch", "GET|" + url, timeoutMs);
      return extractFetchJson(res);
    } catch {
      return null;
    }
  }

  // ---------- Timezone & Formatting Helpers ----------

  function cityLocalParts(city, date = new Date()) {
    const tz = city?.tz;
    if (tz) {
      try {
        if (!tzFormatters.has(tz)) {
          tzFormatters.set(tz, new Intl.DateTimeFormat("zh-CN", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone: tz
          }));
        }
        const parts = Object.fromEntries(tzFormatters.get(tz).formatToParts(date).map(p => [p.type, p.value]));
        const hour = Number(parts.hour);
        const minute = Number(parts.minute);
        if (Number.isFinite(hour) && Number.isFinite(minute)) {
          return { hour: hour % 24, minute, text: `${String(hour % 24).padStart(2, "0")}:${String(minute).padStart(2, "0")}` };
        }
      } catch {
        // Fallback to longitude-derived offset below
      }
    }
    const offsetHours = Math.round((Number(city?.lon) || 0) / 15);
    const utcMs = date.getTime() + date.getTimezoneOffset() * 60000;
    const shifted = new Date(utcMs + offsetHours * 3600000);
    const h = shifted.getHours();
    const m = shifted.getMinutes();
    return { hour: h, minute: m, text: `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}` };
  }

  function formatUpdatedTime(ts) {
    if (!ts) return "刚刚";
    const d = new Date(ts);
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function extractHHMM(isoStr, fallback) {
    if (typeof isoStr !== "string") return fallback;
    const m = isoStr.match(/T(\d{2}:\d{2})/);
    return m ? m[1] : fallback;
  }

  function dayLabelFromIso(isoDate, idx) {
    if (idx === 0) return "今天";
    const names = typeof dayNames === "string" ? dayNames : "日一二三四五六";
    const m = String(isoDate || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      if (!Number.isNaN(dt.getTime())) return "周" + names[dt.getDay()];
    }
    const d = new Date(Date.now() + idx * 86400000);
    return "周" + names[d.getDay()];
  }

  // ---------- WMO Mapping, Sky Themes & Custom Weather SVGs ----------

  function wmoInfo(code) {
    const c = Number(code);
    return WMO_INFO[c] || WMO_INFO[0];
  }

  function skyThemeFor(code, isDay, localHour) {
    const { kind } = wmoInfo(code);
    if (kind === "storm") return "sky-storm";
    if (kind === "rain" || kind === "drizzle") return isDay ? "sky-rain" : "sky-night-cloudy";
    if (kind === "snow") return isDay ? "sky-snow" : "sky-night-cloudy";
    if (!isDay) {
      return kind === "clear" || kind === "mainly-clear" ? "sky-night" : "sky-night-cloudy";
    }
    if ((kind === "clear" || kind === "mainly-clear" || kind === "partly-cloudy") && (localHour === 6 || localHour === 17 || localHour === 18)) {
      return "sky-sunset";
    }
    if (kind === "overcast" || kind === "fog") return "sky-cloudy-day";
    return "sky-clear-day";
  }

  function wxGlyph(code, isDay = true, size = 22) {
    const { kind } = wmoInfo(code);
    const s = Number(size) || 22;
    const open = `<svg class="wx-glyph" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">`;
    if (kind === "clear") {
      if (isDay) {
        return `${open}<circle cx="12" cy="12" r="5" fill="#ffd43b"/><g stroke="#ffd43b" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/></g></svg>`;
      }
      return `${open}<path fill="#f4e6a6" d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"/><circle cx="17.5" cy="6.2" r="1" fill="#fff8d6"/><circle cx="19.5" cy="9.5" r=".7" fill="#fff8d6"/></svg>`;
    }
    if (kind === "mainly-clear" || kind === "partly-cloudy") {
      if (isDay) {
        return `${open}<circle cx="9.2" cy="8.8" r="3.8" fill="#ffd43b"/><g stroke="#ffd43b" stroke-width="1.6" stroke-linecap="round"><path d="M9.2 2.4v1.5M3.2 8.8h1.5M4.8 4.4l1.1 1.1M13.6 4.4l-1.1 1.1"/></g><path fill="#f4f8ff" d="M18.2 19H8.6a4.2 4.2 0 1 1 .8-8.3 5.2 5.2 0 0 1 9.7 2.1A3.2 3.2 0 0 1 18.2 19Z"/></svg>`;
      }
      return `${open}<path fill="#e7d99c" d="M13.6 9.3a4.6 4.6 0 0 1-5.8-5.8 4.8 4.8 0 1 0 5.8 5.8Z"/><path fill="#dbe7f7" d="M18.4 19.2H8.8a4 4 0 1 1 .7-7.9 5 5 0 0 1 9.5 2A3.1 3.1 0 0 1 18.4 19.2Z"/></svg>`;
    }
    if (kind === "overcast" || kind === "fog") {
      return `${open}<path fill="#dce8f8" d="M18.2 15.6H7.2a4.4 4.4 0 1 1 .9-8.7 5.5 5.5 0 0 1 10.4 2.2 3.4 3.4 0 0 1-.3 6.5Z"/>${kind === "fog" ? '<g stroke="#dbeafe" stroke-width="1.8" stroke-linecap="round"><path d="M5 18.5h14M7 21.2h10"/></g>' : ""}</svg>`;
    }
    if (kind === "drizzle" || kind === "rain") {
      return `${open}<path fill="#dce8f8" d="M18 14.2H7.2a4.2 4.2 0 1 1 .8-8.3 5.2 5.2 0 0 1 9.9 2.1 3.2 3.2 0 0 1 .1 6.2Z"/><g stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"><path d="M8.5 17.2 7.4 20.4M13 17.2l-1.1 3.2M17.2 17.2l-1.1 3.2"/></g></svg>`;
    }
    if (kind === "snow") {
      return `${open}<path fill="#e7f0fb" d="M18 14.2H7.2a4.2 4.2 0 1 1 .8-8.3 5.2 5.2 0 0 1 9.9 2.1 3.2 3.2 0 0 1 .1 6.2Z"/><g fill="#e0f2fe"><circle cx="8.2" cy="18.2" r="1.4"/><circle cx="12.5" cy="19.6" r="1.4"/><circle cx="16.6" cy="18.1" r="1.4"/></g></svg>`;
    }
    // storm
    return `${open}<path fill="#cbd8eb" d="M18 13.8H7.2a4.1 4.1 0 1 1 .8-8.1 5.1 5.1 0 0 1 9.8 2 3.1 3.1 0 0 1 .2 6.1Z"/><path fill="#fbbf24" d="M13 14.2h-2.8l-1.5 4.4h2.4l-1.1 3.6 5.2-5.4h-2.5l.3-2.6Z"/></svg>`;
  }

  // ---------- Open-Meteo Parsing & Realistic Offline Simulation ----------

  function parseOpenMeteo(json, city) {
    if (!json || typeof json !== "object" || !json.current) return null;
    const cur = json.current;
    const temp = Number(cur.temperature_2m);
    if (!Number.isFinite(temp)) return null;

    const code = Number.isFinite(Number(cur.weather_code)) ? Number(cur.weather_code) : 0;
    const isDay = cur.is_day === undefined ? true : Number(cur.is_day) !== 0;
    const feelsLike = Number.isFinite(Number(cur.apparent_temperature)) ? Number(cur.apparent_temperature) : temp;
    const humidity = Number.isFinite(Number(cur.relative_humidity_2m)) ? Math.round(Number(cur.relative_humidity_2m)) : 55;
    const windSpeed = Number.isFinite(Number(cur.wind_speed_10m)) ? Math.round(Number(cur.wind_speed_10m)) : 12;
    const pressure = Number.isFinite(Number(cur.surface_pressure)) ? Math.round(Number(cur.surface_pressure)) : 1015;

    // Hourly 24h slice starting at current hour
    const hTimes = Array.isArray(json.hourly?.time) ? json.hourly.time : [];
    const hTemps = Array.isArray(json.hourly?.temperature_2m) ? json.hourly.temperature_2m : [];
    const hCodes = Array.isArray(json.hourly?.weather_code) ? json.hourly.weather_code : [];
    const hPops = Array.isArray(json.hourly?.precipitation_probability) ? json.hourly.precipitation_probability : [];

    let startIdx = 0;
    if (typeof cur.time === "string" && hTimes.length) {
      const hourPrefix = cur.time.slice(0, 13);
      const exact = hTimes.findIndex(t => typeof t === "string" && t.startsWith(hourPrefix));
      if (exact >= 0) startIdx = exact;
    }

    const hourly = [];
    for (let i = 0; i < 24; i++) {
      const idx = startIdx + i;
      if (idx >= hTimes.length) break;
      const tStr = String(hTimes[idx] || "");
      const m = tStr.match(/T(\d{2})/);
      const hh = m ? Number(m[1]) : (i % 24);
      const tVal = Number(hTemps[idx]);
      hourly.push({
        label: i === 0 ? "现在" : `${String(hh).padStart(2, "0")}时`,
        hour: hh,
        temp: Number.isFinite(tVal) ? Math.round(tVal) : Math.round(temp),
        code: Number.isFinite(Number(hCodes[idx])) ? Number(hCodes[idx]) : code,
        pop: Number.isFinite(Number(hPops[idx])) ? Math.round(Number(hPops[idx])) : 0,
        isDay: hh >= 6 && hh < 19
      });
    }

    // Daily 7-day forecast
    const dTimes = Array.isArray(json.daily?.time) ? json.daily.time : [];
    const dCodes = Array.isArray(json.daily?.weather_code) ? json.daily.weather_code : [];
    const dMax = Array.isArray(json.daily?.temperature_2m_max) ? json.daily.temperature_2m_max : [];
    const dMin = Array.isArray(json.daily?.temperature_2m_min) ? json.daily.temperature_2m_min : [];
    const dSunr = Array.isArray(json.daily?.sunrise) ? json.daily.sunrise : [];
    const dSuns = Array.isArray(json.daily?.sunset) ? json.daily.sunset : [];
    const dUv = Array.isArray(json.daily?.uv_index_max) ? json.daily.uv_index_max : [];

    const daily = [];
    const dayCount = Math.min(7, dTimes.length);
    for (let i = 0; i < dayCount; i++) {
      const hi = Number(dMax[i]);
      const lo = Number(dMin[i]);
      daily.push({
        date: String(dTimes[i] || ""),
        label: dayLabelFromIso(dTimes[i], i),
        code: Number.isFinite(Number(dCodes[i])) ? Number(dCodes[i]) : code,
        max: Number.isFinite(hi) ? Math.round(hi) : Math.round(temp + 4),
        min: Number.isFinite(lo) ? Math.round(lo) : Math.round(temp - 4),
        uvMax: Number.isFinite(Number(dUv[i])) ? Number(Number(dUv[i]).toFixed(1)) : 4,
        sunrise: extractHHMM(dSunr[i], "06:15"),
        sunset: extractHHMM(dSuns[i], "18:30")
      });
    }

    const fallbackSim = (!hourly.length || !daily.length) ? simulateWeather(city) : null;
    const finalHourly = hourly.length ? hourly : fallbackSim.hourly;
    const finalDaily = daily.length ? daily : fallbackSim.daily;
    const todayRec = finalDaily[0];
    const localHour = cityLocalParts(city).hour;

    return {
      current: {
        temp: Math.round(temp),
        feelsLike: Math.round(feelsLike),
        humidity: clamp(humidity, 0, 100),
        windSpeed: Math.max(0, windSpeed),
        pressure: pressure || 1015,
        code,
        isDay,
        localHour
      },
      high: todayRec.max,
      low: todayRec.min,
      uv: todayRec.uvMax,
      sunrise: todayRec.sunrise,
      sunset: todayRec.sunset,
      hourly: finalHourly,
      daily: finalDaily,
      live: true,
      source: "Open-Meteo",
      updatedAt: Date.now()
    };
  }

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function simulateWeather(city) {
    const dir = CITY_DIRECTORY.find(c => c.id === city?.id || c.name === city?.name);
    const lat = Number(city?.lat) || 35;
    const seed = hashSeed(`${city?.id || city?.name || "city"}:${lat.toFixed(1)}`);
    const now = new Date();
    const month = now.getMonth(); // 0..11
    // Gentle northern/southern seasonal swing
    const hemi = lat >= 0 ? 1 : -1;
    const seasonShift = Math.round(Math.sin((month - 3) / 12 * Math.PI * 2) * 5 * hemi);

    const base = dir ? dir.base : Math.round(28 - Math.abs(lat) * 0.42);
    const amp = dir ? dir.amp : 5;
    const baseCode = dir ? dir.code : [0, 1, 2, 3, 61][seed % 5];
    const local = cityLocalParts(city, now);
    const localHour = local.hour;
    const isDay = localHour >= 6 && localHour < 19;

    const diurnal = h => Math.round(Math.sin((h - 9) / 24 * Math.PI * 2) * amp);
    const curTemp = base + seasonShift + diurnal(localHour);
    const hum = clamp((dir ? dir.hum : 55 + (seed % 25)) + (isDay ? -4 : 6), 20, 96);
    const wind = Math.max(4, (dir ? dir.wind : 10 + (seed % 12)) + (localHour % 3));
    const pres = dir ? dir.pres : 1012 + (seed % 11);
    const feels = Math.round(curTemp + (hum > 72 && curTemp > 23 ? 2 : wind > 17 && curTemp < 16 ? -2 : 0));

    const codeCycle = [baseCode, baseCode, 1, 2, baseCode === 0 ? 1 : baseCode, 0, 2];
    const hourly = [];
    for (let i = 0; i < 24; i++) {
      const hh = (localHour + i) % 24;
      const hCode = i === 0 ? baseCode : codeCycle[(i + seed) % codeCycle.length];
      const hKind = wmoInfo(hCode).kind;
      const pop = hKind === "rain" || hKind === "storm" ? 60 + ((i * 7 + seed) % 30)
        : hKind === "drizzle" || hKind === "snow" ? 45 + ((i * 5 + seed) % 25)
        : hKind === "overcast" ? 20 : 0;
      hourly.push({
        label: i === 0 ? "现在" : `${String(hh).padStart(2, "0")}时`,
        hour: hh,
        temp: base + seasonShift + diurnal(hh),
        code: hCode,
        pop,
        isDay: hh >= 6 && hh < 19
      });
    }

    const daily = [];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(now.getTime() + i * 86400000);
      const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
      const drift = ((seed + i * 3) % 5) - 2;
      const dCode = i === 0 ? baseCode : codeCycle[(seed + i) % codeCycle.length];
      const hi = base + seasonShift + amp + drift;
      const lo = base + seasonShift - amp + drift;
      const uvBase = wmoInfo(dCode).kind === "clear" || wmoInfo(dCode).kind === "mainly-clear" ? 7 : 4;
      daily.push({
        date: iso,
        label: dayLabelFromIso(iso, i),
        code: dCode,
        max: hi,
        min: lo,
        uvMax: clamp(uvBase - Math.round(Math.abs(lat) / 22), 1, 11),
        sunrise: Math.abs(lat) > 40 ? "05:52" : "06:18",
        sunset: Math.abs(lat) > 40 ? "18:46" : "18:32"
      });
    }

    return {
      current: {
        temp: curTemp,
        feelsLike: feels,
        humidity: hum,
        windSpeed: wind,
        pressure: pres,
        code: baseCode,
        isDay,
        localHour
      },
      high: Math.max(daily[0].max, curTemp),
      low: Math.min(daily[0].min, curTemp),
      uv: isDay ? daily[0].uvMax : 0,
      sunrise: daily[0].sunrise,
      sunset: daily[0].sunset,
      hourly,
      daily,
      live: false,
      source: "offline",
      updatedAt: Date.now()
    };
  }

  function getCityWeather(city) {
    const cache = ensureLiveCache().weather;
    const entry = cache[cityCacheKey(city)];
    if (isLiveAllowed() && entry?.weather && entry.live && (Date.now() - entry.fetchedAt) < WEATHER_TTL_MS * 3) {
      return entry.weather;
    }
    return simulateWeather(city);
  }

  function isWeatherFresh(city) {
    const cache = ensureLiveCache().weather;
    const entry = cache[cityCacheKey(city)];
    return !!(entry?.weather && entry.live && (Date.now() - entry.fetchedAt) < WEATHER_TTL_MS);
  }

  function pruneWeatherCache() {
    const cache = ensureLiveCache().weather;
    const keys = Object.keys(cache);
    if (keys.length <= MAX_WEATHER_CACHE) return;
    keys.sort((a, b) => (cache[a]?.fetchedAt || 0) - (cache[b]?.fetchedAt || 0));
    for (const k of keys.slice(0, keys.length - MAX_WEATHER_CACHE)) {
      delete cache[k];
    }
  }

  async function fetchCityWeather(city, force = false) {
    if (!city || !isLiveAllowed()) return simulateWeather(city);
    const key = cityCacheKey(city);
    if (!force && isWeatherFresh(city)) {
      return ensureLiveCache().weather[key].weather;
    }
    if (inFlightWeather.has(key)) return inFlightWeather.get(key);

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(city.lat)}&longitude=${encodeURIComponent(city.lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max&timezone=auto`;

    const promise = (async () => {
      const json = await liveFetchJson(url, 12000);
      const parsed = parseOpenMeteo(json, city);
      if (parsed) {
        const cache = ensureLiveCache().weather;
        cache[key] = { fetchedAt: Date.now(), live: true, weather: parsed };
        pruneWeatherCache();
        safeSave();
        redrawAllWeather();
        return parsed;
      }
      return getCityWeather(city);
    })().finally(() => {
      inFlightWeather.delete(key);
    });

    inFlightWeather.set(key, promise);
    return promise;
  }

  // ---------- Weather Detail Helpers ----------

  function uvDescriptor(uv) {
    const v = Number(uv) || 0;
    if (v <= 2) return { level: "低", note: "无需特别防晒。" };
    if (v <= 5) return { level: "中等", note: "正午外出建议佩戴太阳镜。" };
    if (v <= 7) return { level: "高", note: "建议涂抹防晒霜并减少暴晒。" };
    if (v <= 10) return { level: "很高", note: "强紫外线，尽量避免正午直晒。" };
    return { level: "极高", note: "请采取全面防晒防护措施。" };
  }

  function windDescriptor(kmh) {
    const v = Number(kmh) || 0;
    if (v < 6) return "静风 · 空气平稳";
    if (v < 15) return "微风 · 拂面舒适";
    if (v < 26) return "和风 · 树叶轻摇";
    if (v < 40) return "清风 · 体感略凉";
    return "强风 · 出行注意防风";
  }

  function feelsNote(temp, feels) {
    const diff = Math.round(feels - temp);
    if (Math.abs(diff) <= 1) return "与实际温度相近。";
    if (diff > 1) return "湿度使体感偏闷热。";
    return "风寒使体感较实际偏凉。";
  }

  function pressureDescriptor(hpa) {
    const v = Number(hpa) || 1013;
    if (v < 1005) return "偏低 · 可能有降水";
    if (v > 1020) return "偏高 · 天气较稳定";
    return "标准 · 大气平稳";
  }

  function parseMinutes(hhmm, fallback) {
    const m = String(hhmm || "").match(/^(\d{2}):(\d{2})/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : fallback;
  }

  function daylightProgress(sunrise, sunset, local) {
    const sr = parseMinutes(sunrise, 375);
    const ss = parseMinutes(sunset, 1110);
    const nowM = (local?.hour ?? 12) * 60 + (local?.minute ?? 0);
    if (ss <= sr) return 50;
    return clamp(Math.round(((nowM - sr) / (ss - sr)) * 100), 0, 100);
  }

  // ---------- City Search (Offline 28-City Directory + Online Open-Meteo Geocoding) ----------

  function searchOfflineDirectory(rawQuery) {
    const q = String(rawQuery || "").trim().toLowerCase();
    if (!q) return [];
    const existing = ensureCities();
    return CITY_DIRECTORY
      .filter(c => `${c.name} ${c.admin} ${c.country} ${c.aliases || ""}`.toLowerCase().includes(q))
      .slice(0, 6)
      .map(c => ({
        key: "dir:" + c.id,
        city: c,
        added: existing.some(e => e.id === c.id || (Math.abs(e.lat - c.lat) < 0.08 && Math.abs(e.lon - c.lon) < 0.08))
      }));
  }

  function renderSearchResultsMarkup(query, geoItems = null, loading = false) {
    const q = String(query || "").trim();
    if (!q) return "";
    const existing = ensureCities();
    const rows = [];

    if (Array.isArray(geoItems) && geoItems.length) {
      geoItems.forEach((item, idx) => {
        const added = existing.some(e => Math.abs(e.lat - item.lat) < 0.08 && Math.abs(e.lon - item.lon) < 0.08);
        const sub = [item.admin, item.country].filter(Boolean).join(" · ");
        rows.push(`<button class="wx-sr-row" data-do="weatherAddCity:geo@${idx}">
          <span class="wx-sr-main"><b>${esc(item.name)}</b><small>${esc(sub || "全球城市")}</small></span>
          <span class="wx-sr-tag ${added ? "added" : ""}">${added ? icon("check", 12) + "已添加" : icon("plus", 12) + "添加"}</span>
        </button>`);
      });
    } else {
      const localMatches = searchOfflineDirectory(q);
      for (const m of localMatches) {
        const sub = [m.city.admin, m.city.country].filter(Boolean).join(" · ");
        rows.push(`<button class="wx-sr-row" data-do="weatherAddCity:dir@${esc(m.city.id)}">
          <span class="wx-sr-main"><b>${esc(m.city.name)}</b><small>${esc(sub)}</small></span>
          <span class="wx-sr-tag ${m.added ? "added" : ""}">${m.added ? icon("check", 12) + "已添加" : icon("plus", 12) + "添加"}</span>
        </button>`);
      }
    }

    if (loading) {
      rows.push(`<div class="wx-sr-hint">${icon("globe", 13)}<span>正在全球城市库中检索…</span></div>`);
    } else if (!rows.length) {
      rows.push(`<div class="wx-sr-hint">${icon("search", 13)}<span>未找到「${esc(q)}」${isLiveAllowed() ? "" : "（离线内置 28 个主要城市）"}</span></div>`);
    }
    return rows.join("");
  }

  function scheduleCityGeocode(query, w) {
    clearTimeout(geoTimer);
    const seq = ++geoSeq;
    const q = String(query || "").trim();
    if (!q || !isLiveAllowed()) return;

    geoTimer = setTimeout(async () => {
      if (seq !== geoSeq || !isLiveAllowed()) return;
      const box = $(".wx-search-results", w?.el);
      if (box) {
        box.hidden = false;
        box.innerHTML = renderSearchResultsMarkup(q, null, true);
      }
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=zh&format=json`;
      const json = await liveFetchJson(url, 10000);
      if (seq !== geoSeq) return;
      const list = Array.isArray(json?.results) ? json.results.slice(0, 6).map(r => ({
        id: "geo-" + (r.id || hashSeed(`${r.name}:${r.latitude}:${r.longitude}`)),
        name: String(r.name || q),
        admin: String(r.admin1 || ""),
        country: String(r.country || ""),
        lat: Number(r.latitude),
        lon: Number(r.longitude),
        tz: String(r.timezone || "")
      })).filter(r => Number.isFinite(r.lat) && Number.isFinite(r.lon)) : [];

      lastGeoResults = list;
      const curBox = $(".wx-search-results", w?.el);
      if (curBox && String(w?.state?.cityQuery || "").trim() === q) {
        curBox.hidden = false;
        curBox.innerHTML = renderSearchResultsMarkup(q, list.length ? list : null, false);
      }
    }, 280);
  }

  // ---------- Weather App View ----------

  function view(w) {
    const cities = ensureCities();
    const s = w.state || (w.state = {});
    if (!s.cityId || !cities.some(c => c.id === s.cityId)) {
      s.cityId = data.weatherSelected || cities[0].id;
    }
    data.weatherSelected = s.cityId;

    const selected = cities.find(c => c.id === s.cityId) || cities[0];
    const wx = getCityWeather(selected);
    const local = cityLocalParts(selected);
    const sky = skyThemeFor(wx.current.code, wx.current.isDay, local.hour);
    const unit = tempUnit();
    const loading = inFlightWeather.has(cityCacheKey(selected));
    const query = s.cityQuery || "";

    // Sidebar city cards
    const cityCards = cities.map(c => {
      const cw = getCityWeather(c);
      const cl = cityLocalParts(c);
      const cSky = skyThemeFor(cw.current.code, cw.current.isDay, cl.hour);
      const active = c.id === selected.id;
      const canRemove = cities.length > 1;
      return `<div class="wx-city-wrap ${active ? "current" : ""}">
        <button class="wx-city-card ${cSky} ${active ? "current" : ""}" data-do="weatherSelectCity:${esc(c.id)}" aria-current="${active ? "true" : "false"}">
          <div class="wx-city-top">
            <span class="wx-city-meta">
              <b>${esc(c.name)}</b>
              <small>${esc(cl.text)}</small>
            </span>
            <strong class="wx-city-temp">${fmtTemp(cw.current.temp)}</strong>
          </div>
          <div class="wx-city-bot">
            <span class="wx-city-cond">${wxGlyph(cw.current.code, cw.current.isDay, 15)}<span>${esc(wmoInfo(cw.current.code).label)}</span></span>
            <small>最高${fmtTemp(cw.high)} 最低${fmtTemp(cw.low)}</small>
          </div>
        </button>
        ${canRemove ? `<button class="wx-city-del" data-do="weatherRemoveCity:${esc(c.id)}" title="移除 ${esc(c.name)}" aria-label="移除 ${esc(c.name)}">${icon("trash-2", 12)}</button>` : ""}
      </div>`;
    }).join("");

    // Hourly 24h strip
    const hourlyHtml = (wx.hourly || []).slice(0, 24).map((h, i) => `
      <div class="wx-hour-item ${i === 0 ? "now" : ""}">
        <span class="wx-hour-t">${esc(h.label)}</span>
        <span class="wx-hour-ic">${wxGlyph(h.code, h.isDay, 24)}</span>
        <span class="wx-hour-pop">${h.pop >= 20 ? `${h.pop}%` : ""}</span>
        <b class="wx-hour-v">${fmtTemp(h.temp)}</b>
      </div>
    `).join("");

    // 7-day forecast with proportional blue->orange bars
    const days = (wx.daily || []).slice(0, 7);
    const weekMin = Math.min(...days.map(d => d.min), wx.low);
    const weekMax = Math.max(...days.map(d => d.max), wx.high);
    const span = Math.max(1, weekMax - weekMin);
    const curPos = clamp(((wx.current.temp - weekMin) / span) * 100, 2, 98);

    const dailyHtml = days.map((d, idx) => {
      const leftPct = clamp(((d.min - weekMin) / span) * 100, 0, 90);
      const widthPct = clamp(((d.max - d.min) / span) * 100, 10, 100 - leftPct);
      const dot = idx === 0 ? `<i class="wx-bar-dot" style="left:${curPos.toFixed(1)}%"></i>` : "";
      return `<div class="wx-day-row">
        <span class="wx-day-name">${esc(d.label)}</span>
        <span class="wx-day-ic">${wxGlyph(d.code, true, 22)}</span>
        <span class="wx-day-lo">${fmtTemp(d.min)}</span>
        <div class="wx-bar-track">
          <div class="wx-bar-fill" style="left:${leftPct.toFixed(1)}%;width:${widthPct.toFixed(1)}%"></div>
          ${dot}
        </div>
        <span class="wx-day-hi">${fmtTemp(d.max)}</span>
      </div>`;
    }).join("");

    // 2x3 detail tiles
    const uvInfo = uvDescriptor(wx.uv);
    const uvPct = clamp((Number(wx.uv || 0) / 11) * 100, 2, 98);
    const dewPoint = Math.round(wx.current.temp - (100 - wx.current.humidity) / 5);
    const presPct = clamp(((wx.current.pressure - 980) / 60) * 100, 4, 96);
    const sunPct = daylightProgress(wx.sunrise, wx.sunset, local);

    const tilesHtml = `
      <div class="wx-tile">
        <div class="wx-tile-hd">${icon("sun", 13)}<span>体感温度</span></div>
        <div class="wx-tile-val">${fmtTemp(wx.current.feelsLike)}</div>
        <p class="wx-tile-sub">${esc(feelsNote(wx.current.temp, wx.current.feelsLike))}</p>
      </div>
      <div class="wx-tile">
        <div class="wx-tile-hd">${icon("eye", 13)}<span>紫外线指数</span></div>
        <div class="wx-tile-val">${esc(String(Math.round(wx.uv || 0)))} <small>${esc(uvInfo.level)}</small></div>
        <div class="wx-uv-bar"><i style="left:${uvPct.toFixed(0)}%"></i></div>
        <p class="wx-tile-sub">${esc(uvInfo.note)}</p>
      </div>
      <div class="wx-tile">
        <div class="wx-tile-hd">${icon("cloud", 13)}<span>湿度</span></div>
        <div class="wx-tile-val">${wx.current.humidity}%</div>
        <p class="wx-tile-sub">当前露点温度约 ${fmtTemp(dewPoint)}。</p>
      </div>
      <div class="wx-tile">
        <div class="wx-tile-hd">${icon("compass", 13)}<span>风速</span></div>
        <div class="wx-tile-val">${wx.current.windSpeed} <small>km/h</small></div>
        <p class="wx-tile-sub">${esc(windDescriptor(wx.current.windSpeed))}</p>
      </div>
      <div class="wx-tile">
        <div class="wx-tile-hd">${icon("scale", 13)}<span>气压</span></div>
        <div class="wx-tile-val">${wx.current.pressure} <small>hPa</small></div>
        <div class="wx-pres-bar"><i style="left:${presPct.toFixed(0)}%"></i></div>
        <p class="wx-tile-sub">${esc(pressureDescriptor(wx.current.pressure))}</p>
      </div>
      <div class="wx-tile">
        <div class="wx-tile-hd">${icon("clock", 13)}<span>日出与日落</span></div>
        <div class="wx-tile-val wx-sun-val">${esc(wx.sunrise)}</div>
        <div class="wx-sun-bar"><span style="width:${sunPct}%"></span><i style="left:${sunPct}%"></i></div>
        <p class="wx-tile-sub">日落 ${esc(wx.sunset)} · 当地 ${esc(local.text)}</p>
      </div>
    `;

    const badgeText = wx.live ? "实时 · Open-Meteo" : "离线演示数据";
    const searchMarkup = renderSearchResultsMarkup(query, null, false);

    return `<div class="split wx-split ${s.hideSide ? "no-side" : ""}">
      <aside class="wx-aside">
        <header class="titlebar wx-side-bar">
          ${traffic()}
          <b>天气</b>
          <span class="grow"></span>
          <small class="wx-city-count">${cities.length} 城市</small>
        </header>
        <div class="wx-search-wrap">
          <label class="searchbox wx-searchbox">
            ${icon("search", 14)}
            <input data-input="weatherCitySearch" placeholder="${isLiveAllowed() ? "搜索全球城市…" : "搜索城市（28 城）"}" aria-label="搜索城市" value="${esc(query)}" autocomplete="off" spellcheck="false">
            <button type="button" class="wx-search-clear" data-do="weatherClearSearch" aria-label="清除搜索" ${query ? "" : "hidden"}>${icon("x", 12)}</button>
          </label>
          <div class="wx-search-results" ${query ? "" : "hidden"}>${searchMarkup}</div>
        </div>
        <div class="wx-city-list scroll">${cityCards}</div>
      </aside>
      <section class="wx-main ${sky}">
        <header class="titlebar wx-main-bar">
          ${traffic()}
          ${button("weatherSidebar", s.hideSide ? "显示城市列表" : "隐藏城市列表", "panel-left", "", "tool wx-tb-btn")}
          <span class="wx-source-pill ${wx.live ? "live" : "offline"}">
            <i class="wx-dot"></i>
            <span>${badgeText}</span>
          </span>
          <span class="grow"></span>
          <div class="wx-unit-seg" role="group" aria-label="温度单位">
            <button data-do="weatherUnit:C" class="${unit === "C" ? "on" : ""}" aria-pressed="${unit === "C"}">°C</button>
            <button data-do="weatherUnit:F" class="${unit === "F" ? "on" : ""}" aria-pressed="${unit === "F"}">°F</button>
          </div>
          ${button("weatherRefresh", "刷新天气", "rotate-cw", "", "tool wx-tb-btn" + (loading ? " spinning" : ""))}
        </header>
        <div class="wx-scroll scroll">
          <div class="wx-inner">
            <section class="wx-hero">
              <div class="wx-hero-loc">${icon("pin", 13)}<span>${esc(selected.name)}</span>${selected.country ? `<small>${esc(selected.country)}</small>` : ""}</div>
              <div class="wx-hero-temp">${fmtTemp(wx.current.temp)}</div>
              <div class="wx-hero-cond">${wxGlyph(wx.current.code, wx.current.isDay, 24)}<span>${esc(wmoInfo(wx.current.code).label)}</span></div>
              <div class="wx-hero-hl"><span>最高 ${fmtTemp(wx.high)}</span><span>最低 ${fmtTemp(wx.low)}</span></div>
            </section>

            <section class="wx-card wx-hourly-card">
              <header class="wx-card-hd">${icon("clock", 13)}<span>24 小时预报</span></header>
              <div class="wx-hourly-strip">${hourlyHtml}</div>
            </section>

            <section class="wx-card wx-daily-card">
              <header class="wx-card-hd">${icon("calendar", 13)}<span>7 日预报</span></header>
              <div class="wx-daily-list">${dailyHtml}</div>
            </section>

            <section class="wx-tiles-grid">${tilesHtml}</section>

            <footer class="wx-foot">
              <span>${wx.live ? `数据来源 Open-Meteo · 更新于 ${formatUpdatedTime(wx.updatedAt)}` : "离线演示天气 · 开启「实时联网仿真」即可获取 Open-Meteo 实时气象"}</span>
            </footer>
          </div>
        </div>
      </section>
    </div>`;
  }

  function prepare(w) {
    if (!w || w.app !== "weather") return;
    const cities = ensureCities();
    const selected = cities.find(c => c.id === (w.state?.cityId || data.weatherSelected)) || cities[0];

    // Wheel convenience for horizontal 24h strip
    const strip = $(".wx-hourly-strip", w.el);
    if (strip && !strip.dataset.wheelBound) {
      strip.dataset.wheelBound = "1";
      strip.addEventListener("wheel", e => {
        if (strip.scrollWidth <= strip.clientWidth) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          e.preventDefault();
          strip.scrollLeft += e.deltaY;
        }
      }, { passive: false });
    }

    if (isLiveAllowed()) {
      if (!isWeatherFresh(selected)) {
        fetchCityWeather(selected, false);
      }
      // Gently warm up at most 2 stale sidebar cities without saturating bridge concurrency
      let extra = 0;
      for (const c of cities) {
        if (c.id === selected.id || extra >= 2 || inFlightWeather.size >= 3) break;
        if (!isWeatherFresh(c)) {
          extra++;
          fetchCityWeather(c, false);
        }
      }
    }
  }

  // ---------- Weather Commands & Inputs ----------

  function buildSearchUrl(query) {
    if (typeof webAppSearchUrl === "function") return webAppSearchUrl(query);
    const q = encodeURIComponent(String(query || "").trim());
    const engine = data?.prefs?.searchEngine || "bing";
    const templates = {
      bing: `https://www.bing.com/search?q=${q}`,
      duckduckgo: `https://duckduckgo.com/?q=${q}`,
      baidu: `https://www.baidu.com/s?wd=${q}`,
      google: `https://www.google.com/search?q=${q}`
    };
    return templates[engine] || templates.bing;
  }

  function ensureWeatherWin(w) {
    if (w?.app === "weather") return w;
    return openWeatherWins()[0] || null;
  }

  function addOrSelectCity(cityObj, w) {
    if (!cityObj || !Number.isFinite(Number(cityObj.lat)) || !Number.isFinite(Number(cityObj.lon))) return;
    const cities = ensureCities();
    const existing = cities.find(c =>
      c.id === cityObj.id || (Math.abs(c.lat - cityObj.lat) < 0.08 && Math.abs(c.lon - cityObj.lon) < 0.08)
    );
    let target = existing;
    if (!target) {
      target = {
        id: cityObj.id || ("c-" + hashSeed(`${cityObj.name}:${cityObj.lat}:${cityObj.lon}`)),
        name: String(cityObj.name || "城市"),
        admin: String(cityObj.admin || ""),
        country: String(cityObj.country || ""),
        lat: Number(cityObj.lat),
        lon: Number(cityObj.lon),
        tz: String(cityObj.tz || "")
      };
      cities.push(target);
      safeToast(`已添加城市「${target.name}」`);
    }
    data.weatherSelected = target.id;
    const win = ensureWeatherWin(w);
    if (win) {
      win.state.cityId = target.id;
      win.state.cityQuery = "";
    }
    safeSave();
    redrawAllWeather();
    if (isLiveAllowed()) fetchCityWeather(target, false);
    safeSignal("weatherAddCity", target.name);
  }

  function command(action, arg, w) {
    switch (action) {
      case "weatherSelectCity": {
        const cities = ensureCities();
        const hit = cities.find(c => c.id === arg);
        if (!hit) return true;
        data.weatherSelected = hit.id;
        const win = ensureWeatherWin(w);
        if (win) {
          win.state.cityId = hit.id;
          win.state.cityQuery = "";
        }
        safeSave();
        redrawAllWeather();
        if (isLiveAllowed() && !isWeatherFresh(hit)) fetchCityWeather(hit, false);
        safeSignal("weatherCity", hit.name);
        return true;
      }
      case "weatherAddCity": {
        const [src, key] = String(arg || "").split("@");
        if (src === "dir") {
          const dirCity = CITY_DIRECTORY.find(c => c.id === key);
          if (dirCity) addOrSelectCity(dirCity, w);
        } else if (src === "geo") {
          const geoCity = lastGeoResults[Number(key)];
          if (geoCity) addOrSelectCity(geoCity, w);
        } else {
          const dirCity = CITY_DIRECTORY.find(c => c.id === arg);
          if (dirCity) addOrSelectCity(dirCity, w);
        }
        return true;
      }
      case "weatherRemoveCity": {
        const cities = ensureCities();
        if (cities.length <= 1) {
          safeToast("至少保留一个城市。");
          return true;
        }
        const idx = cities.findIndex(c => c.id === arg);
        if (idx < 0) return true;
        const [removed] = cities.splice(idx, 1);
        if (data.weatherSelected === removed.id) {
          data.weatherSelected = cities[Math.max(0, idx - 1)].id;
        }
        for (const win of openWeatherWins()) {
          if (win.state.cityId === removed.id) win.state.cityId = data.weatherSelected;
        }
        safeSave();
        redrawAllWeather();
        safeSignal("weatherRemoveCity", removed.name);
        return true;
      }
      case "weatherRefresh": {
        const cities = ensureCities();
        const win = ensureWeatherWin(w);
        const cur = cities.find(c => c.id === (win?.state?.cityId || data.weatherSelected)) || cities[0];
        if (!isLiveAllowed()) {
          safeToast("当前为离线模式，显示演示天气。可在「系统设置 → 实时联网与硬件」开启实时联网。");
          redrawAllWeather();
          safeSignal("weatherRefresh", "offline");
          return true;
        }
        fetchCityWeather(cur, true).then(res => {
          if (res?.live) safeToast(`${cur.name} 实时天气已更新`);
          safeSignal("weatherRefresh", cur.name);
        });
        redrawAllWeather();
        return true;
      }
      case "weatherUnit": {
        const next = arg === "F" ? "F" : "C";
        if (data?.prefs) data.prefs.tempUnit = next;
        safeSave();
        redrawAllWeather();
        safeSignal("weatherUnit", next);
        return true;
      }
      case "weatherToggleUnit": {
        return command("weatherUnit", tempUnit() === "C" ? "F" : "C", w);
      }
      case "weatherSidebar": {
        const win = ensureWeatherWin(w);
        if (!win) return true;
        win.state.hideSide = !win.state.hideSide;
        safeDraw(win);
        return true;
      }
      case "weatherClearSearch": {
        const win = ensureWeatherWin(w);
        if (!win) return true;
        win.state.cityQuery = "";
        clearTimeout(geoTimer);
        geoSeq++;
        const inp = $('[data-input="weatherCitySearch"]', win.el);
        if (inp) {
          inp.value = "";
          inp.focus();
        }
        const box = $(".wx-search-results", win.el);
        if (box) {
          box.innerHTML = "";
          box.hidden = true;
        }
        const clr = $(".wx-search-clear", win.el);
        if (clr) clr.hidden = true;
        return true;
      }
      case "spotWebSearch": {
        let q = "";
        try { q = decodeURIComponent(arg || ""); } catch { q = String(arg || ""); }
        q = q.trim();
        if (!q) return true;
        const url = buildSearchUrl(q);
        if (typeof launch === "function" && typeof browse === "function") {
          browse(launch("safari"), url);
        }
        safeSignal("spotWebSearch", q);
        return true;
      }
      case "spotWebUrl": {
        let url = "";
        try { url = decodeURIComponent(arg || ""); } catch { url = String(arg || ""); }
        url = url.trim();
        if (!/^https?:\/\/[^\s]+$/i.test(url)) return true;
        if (typeof launch === "function" && typeof browse === "function") {
          browse(launch("safari"), url);
        }
        safeSignal("spotWebUrl", url);
        return true;
      }
      default:
        return false;
    }
  }

  function input(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input;
    if (key !== "weatherCitySearch") return false;
    const win = ensureWeatherWin(w || (typeof getWin === "function" && field instanceof Element ? getWin(field) : null));
    if (!win) return false;
    const val = value !== undefined ? String(value) : String(field?.value ?? "");
    win.state.cityQuery = val;

    const trimmed = val.trim();
    const box = $(".wx-search-results", win.el);
    const clr = $(".wx-search-clear", win.el);
    if (clr) clr.hidden = !val;
    if (box) {
      box.hidden = !trimmed;
      box.innerHTML = trimmed ? renderSearchResultsMarkup(trimmed, null, false) : "";
    }
    if (trimmed && isLiveAllowed()) {
      scheduleCityGeocode(trimmed, win);
    } else {
      clearTimeout(geoTimer);
      geoSeq++;
    }
    return true;
  }

  // ---------- Desktop & Notification Center Widget ----------

  function widgetMarkup(size = "small") {
    const sz = size === "large" ? "large" : size === "medium" ? "medium" : "small";
    const cities = ensureCities();
    const primary = cities.find(c => c.id === data?.weatherSelected) || cities[0];
    const wx = getCityWeather(primary);
    const local = cityLocalParts(primary);
    const sky = skyThemeFor(wx.current.code, wx.current.isDay, local.hour);
    const cond = wmoInfo(wx.current.code).label;

    // Lazy background refresh if live is allowed and stale (deduped by inFlightWeather)
    if (isLiveAllowed() && !isWeatherFresh(primary) && !inFlightWeather.has(cityCacheKey(primary))) {
      fetchCityWeather(primary, false);
    }

    if (sz === "small") {
      return `<div class="wx-w wx-w-small ${sky}" data-do="dock:weather">
        <div class="wx-w-top">
          <span class="wx-w-city">${esc(primary.name)}${wx.live ? '<i class="wx-w-live" title="实时天气"></i>' : ""}</span>
          <strong class="wx-w-temp">${fmtTemp(wx.current.temp)}</strong>
        </div>
        <div class="wx-w-bot">
          <span class="wx-w-ic">${wxGlyph(wx.current.code, wx.current.isDay, 20)}</span>
          <span class="wx-w-cond">${esc(cond)}</span>
          <span class="wx-w-hl">最高${fmtTemp(wx.high)} 最低${fmtTemp(wx.low)}</span>
        </div>
      </div>`;
    }

    const header = `<div class="wx-w-head">
      <div class="wx-w-head-l">
        <span class="wx-w-city">${esc(primary.name)}${wx.live ? '<i class="wx-w-live" title="实时天气"></i>' : ""}</span>
        <strong class="wx-w-temp">${fmtTemp(wx.current.temp)}</strong>
      </div>
      <div class="wx-w-head-r">
        <span class="wx-w-ic">${wxGlyph(wx.current.code, wx.current.isDay, 22)}</span>
        <span class="wx-w-cond">${esc(cond)}</span>
        <span class="wx-w-hl">最高${fmtTemp(wx.high)} 最低${fmtTemp(wx.low)}</span>
      </div>
    </div>`;

    const hours = (wx.hourly || []).slice(0, 5).map(h => `
      <div class="wx-w-hr">
        <small>${esc(h.label)}</small>
        ${wxGlyph(h.code, h.isDay, 18)}
        <b>${fmtTemp(h.temp)}</b>
      </div>
    `).join("");

    if (sz === "medium") {
      return `<div class="wx-w wx-w-medium ${sky}" data-do="dock:weather">
        ${header}
        <div class="wx-w-hours">${hours}</div>
      </div>`;
    }

    // Large: header + 5-hour strip + 4-day forecast
    const days = (wx.daily || []).slice(0, 4);
    const minT = Math.min(...days.map(d => d.min), wx.low);
    const maxT = Math.max(...days.map(d => d.max), wx.high);
    const span = Math.max(1, maxT - minT);
    const dailyRows = days.map(d => {
      const l = clamp(((d.min - minT) / span) * 100, 0, 88);
      const wPct = clamp(((d.max - d.min) / span) * 100, 12, 100 - l);
      return `<div class="wx-w-day">
        <span class="wx-w-dname">${esc(d.label)}</span>
        ${wxGlyph(d.code, true, 16)}
        <small class="wx-w-dlo">${fmtTemp(d.min)}</small>
        <span class="wx-w-dbar"><i style="left:${l.toFixed(0)}%;width:${wPct.toFixed(0)}%"></i></span>
        <b class="wx-w-dhi">${fmtTemp(d.max)}</b>
      </div>`;
    }).join("");

    return `<div class="wx-w wx-w-large ${sky}" data-do="dock:weather">
      ${header}
      <div class="wx-w-hours">${hours}</div>
      <div class="wx-w-days">${dailyRows}</div>
    </div>`;
  }

  // Prevent accidental Weather launch when finishing a desktop widget drag
  let wxWidgetDown = null;
  if (typeof document !== "undefined" && document.addEventListener) {
    document.addEventListener("pointerdown", e => {
      if (e.target?.closest?.("#widgets .w-weather")) {
        wxWidgetDown = { x: e.clientX, y: e.clientY };
      } else {
        wxWidgetDown = null;
      }
    }, true);
    document.addEventListener("click", e => {
      if (!wxWidgetDown) return;
      const travel = Math.abs(e.clientX - wxWidgetDown.x) + Math.abs(e.clientY - wxWidgetDown.y);
      wxWidgetDown = null;
      if (travel > 5 && e.target?.closest?.("#widgets .w-weather")) {
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);
    document.addEventListener("keydown", e => {
      if (e.isComposing || e.target?.dataset?.input !== "weatherCitySearch") return;
      const win = typeof getWin === "function" ? getWin(e.target) : null;
      if (!win || win.app !== "weather") return;
      if (e.key === "Enter") {
        const first = $(".wx-search-results .wx-sr-row", win.el);
        if (first) {
          e.preventDefault();
          e.stopPropagation();
          first.click();
        }
      } else if (e.key === "Escape" && e.target.value) {
        e.preventDefault();
        e.stopPropagation();
        command("weatherClearSearch", "", win);
      }
    });
  }

  // ---------- Live Calculator FX Rates ----------

  function normalizeRatesMap(rawRates) {
    if (!rawRates || typeof rawRates !== "object") return null;
    const out = {};
    let validCount = 0;
    for (const code of RATE_CODES) {
      if (code === "USD") {
        out.USD = 1;
        validCount++;
        continue;
      }
      const v = Number(rawRates[code]);
      if (Number.isFinite(v) && v > 0) {
        out[code] = Number(v.toPrecision(7));
        validCount++;
      } else {
        out[code] = FALLBACK_RATES[code];
      }
    }
    return validCount >= 4 ? out : null;
  }

  function parseErApiJson(json) {
    if (!json || typeof json !== "object") return null;
    if (json.result && json.result !== "success") return null;
    const normalized = normalizeRatesMap(json.rates);
    if (!normalized) return null;
    return {
      rates: normalized,
      live: true,
      updatedAt: Date.now()
    };
  }

  function liveRates() {
    if (!isLiveAllowed()) {
      return { rates: { ...FALLBACK_RATES }, live: false, updatedAt: 0 };
    }
    const cache = ensureLiveCache();
    const cached = cache.rates;
    const hasCached = !!(cached && cached.live && cached.rates && cached.rates.CNY > 0);
    const fresh = hasCached && (Date.now() - (cached.updatedAt || 0)) < RATES_TTL_MS;

    if (!fresh && !ratesInFlight) {
      refreshRates(false);
    }
    if (hasCached) {
      return { rates: { ...FALLBACK_RATES, ...cached.rates, USD: 1 }, live: true, updatedAt: cached.updatedAt || Date.now() };
    }
    return { rates: { ...FALLBACK_RATES }, live: false, updatedAt: 0 };
  }

  async function refreshRates(force = false) {
    if (!isLiveAllowed()) {
      return { rates: { ...FALLBACK_RATES }, live: false, updatedAt: 0 };
    }
    const cache = ensureLiveCache();
    if (!force && cache.rates?.live && (Date.now() - (cache.rates.updatedAt || 0)) < RATES_TTL_MS) {
      return { rates: { ...FALLBACK_RATES, ...cache.rates.rates, USD: 1 }, live: true, updatedAt: cache.rates.updatedAt };
    }
    if (ratesInFlight) return ratesInFlight;

    ratesInFlight = (async () => {
      const json = await liveFetchJson("https://open.er-api.com/v6/latest/USD", 12000);
      const parsed = parseErApiJson(json);
      if (parsed) {
        cache.rates = parsed;
        safeSave();
        if (typeof wins !== "undefined" && wins && typeof wins.values === "function") {
          for (const w of wins.values()) {
            if (w && w.app === "calculator") safeDraw(w);
          }
        }
        safeSignal("liveRates", "updated");
        return { rates: { ...parsed.rates }, live: true, updatedAt: parsed.updatedAt };
      }
      if (cache.rates?.live && cache.rates.rates) {
        return { rates: { ...FALLBACK_RATES, ...cache.rates.rates, USD: 1 }, live: true, updatedAt: cache.rates.updatedAt || 0 };
      }
      return { rates: { ...FALLBACK_RATES }, live: false, updatedAt: 0 };
    })().finally(() => {
      ratesInFlight = null;
    });

    return ratesInFlight;
  }

  // ---------- Spotlight Live Web Suggestions ----------

  function isPureMathQuery(raw) {
    const compact = raw.replace(/\s+/g, "");
    if (!compact) return false;
    return /^[\d.,+\-*/×÷()^%]+$/.test(compact) && /[+\-*/×÷^%]/.test(compact);
  }

  function isFilterQuery(raw) {
    if (raw.startsWith("/")) return true;
    if (/^(?:kind|tag|name|folder|种类|标签|名称|位置):/i.test(raw)) return true;
    if (typeof documentQuery === "function") {
      try {
        const dq = documentQuery(raw.toLowerCase());
        if (dq && (dq.kind || dq.tag || dq.name)) return true;
      } catch {
        // Ignore parser edge cases
      }
    }
    return false;
  }

  function shouldOfferSpotLive(query) {
    if (!isLiveAllowed()) return false;
    if (!data?.prefs?.liveSpotSearch) return false;
    const raw = String(query || "").trim();
    if (!raw) return false;
    if (isFilterQuery(raw) || isPureMathQuery(raw)) return false;
    return true;
  }

  function extractDomainUrl(raw) {
    const s = String(raw || "").trim();
    if (!s || /\s/.test(s)) return "";
    if (/^https?:\/\//i.test(s)) {
      try {
        const u = new URL(s);
        const host = u.hostname.toLowerCase();
        if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".mac")) return "";
        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return "";
        return u.href;
      } catch {
        return "";
      }
    }
    if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}(?:\/[^\s]*)?$/i.test(s)) return "";
    const host = s.split("/")[0].toLowerCase();
    if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".mac")) return "";
    return "https://" + s;
  }

  function spotSection(query) {
    if (!shouldOfferSpotLive(query)) return "";
    const trimmed = String(query || "").trim();
    const domainUrl = extractDomainUrl(trimmed);
    const encQuery = encodeURIComponent(trimmed);
    const rows = [];

    if (domainUrl) {
      const displayDomain = trimmed.replace(/^https?:\/\//i, "");
      rows.push(`<button class="spot-live-direct" data-do="spotWebUrl:${encodeURIComponent(domainUrl)}">
        <span class="spot-live-ic">${icon("move-up-right", 17)}</span>
        <span>直接访问 ${esc(domainUrl.startsWith("http") ? domainUrl : "https://" + displayDomain)}</span>
        <small>直接访问</small>
      </button>`);
    }

    rows.push(`<button class="spot-live-search" data-do="spotWebSearch:${encQuery}">
      <span class="spot-live-ic">${icon("globe", 17)}</span>
      <span>在 Safari 中搜索「${esc(trimmed)}」</span>
      <small>网页搜索</small>
    </button>`);

    return `<div class="spot-live-section" data-spot-query="${esc(trimmed)}">
      <div class="spot-live-head">${icon("globe", 12)}<span>实时网页建议</span></div>
      ${rows.join("")}
      <div class="spot-live-box" data-spot-live-query="${esc(trimmed)}"></div>
    </div>`;
  }

  function renderWikiRows(items) {
    return items.map(item => {
      const validUrl = /^https?:\/\//i.test(item.url || "");
      const action = validUrl
        ? `spotWebUrl:${encodeURIComponent(item.url)}`
        : `spotWebSearch:${encodeURIComponent(item.title)}`;
      return `<button class="spot-live-wiki" data-do="${esc(action)}">
        <span class="spot-live-ic">${icon("search", 16)}</span>
        <span>${esc(item.title)}</span>
        <small>${esc(item.desc || "维基百科")}</small>
      </button>`;
    }).join("");
  }

  function injectSpotSuggestions(container, trimmed, items) {
    if (!container || container.isConnected === false) return;
    const box = container.querySelector?.(".spot-live-box");
    if (!box) return;
    if (box.dataset?.spotLiveQuery !== trimmed) return;
    if (!items.length) {
      box.innerHTML = "";
      return;
    }
    // Inject clickable suggestion buttons without disturbing current keyboard highlight
    box.innerHTML = renderWikiRows(items);
  }

  function scheduleSpotSuggest(query, container) {
    clearTimeout(spotTimer);
    const seq = ++spotSeq;
    if (!shouldOfferSpotLive(query) || !container) return;

    const trimmed = String(query || "").trim();
    const cacheKey = trimmed.toLowerCase();
    const cached = spotSuggestCache.get(cacheKey);
    if (cached && (Date.now() - cached.at) < SPOT_CACHE_TTL_MS) {
      injectSpotSuggestions(container, trimmed, cached.items);
      return;
    }

    spotTimer = setTimeout(async () => {
      if (seq !== spotSeq || !shouldOfferSpotLive(trimmed)) return;
      if (container.isConnected === false) return;
      const box = container.querySelector?.(".spot-live-box");
      if (!box || box.dataset?.spotLiveQuery !== trimmed) return;

      const url = `https://zh.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(trimmed)}&limit=4&format=json`;
      const json = await liveFetchJson(url, 8000);
      if (seq !== spotSeq || !shouldOfferSpotLive(trimmed)) return;
      if (!Array.isArray(json) || !Array.isArray(json[1])) return;

      const titles = json[1];
      const descs = Array.isArray(json[2]) ? json[2] : [];
      const urls = Array.isArray(json[3]) ? json[3] : [];
      const items = titles.slice(0, 4).map((t, i) => ({
        title: String(t || "").trim(),
        desc: String(descs[i] || "").trim().slice(0, 36),
        url: String(urls[i] || "").trim()
      })).filter(it => it.title);

      if (spotSuggestCache.size >= MAX_SPOT_CACHE) {
        const oldestKey = spotSuggestCache.keys().next().value;
        if (oldestKey !== undefined) spotSuggestCache.delete(oldestKey);
      }
      spotSuggestCache.set(cacheKey, { at: Date.now(), items });
      injectSpotSuggestions(container, trimmed, items);
    }, 320);
  }

  return {
    view,
    command,
    input,
    prepare,
    widgetMarkup,
    liveRates,
    refreshRates,
    spotSection,
    scheduleSpotSuggest
  };
})();

function weatherView(w) { return _weatherPro.view(w); }
function weatherCommand(action, arg, w, el) { return _weatherPro.command(action, arg, w, el); }
function weatherInput(field, value, w) { return _weatherPro.input(field, value, w); }
function prepareWeather(w) { return _weatherPro.prepare(w); }
function weatherWidgetMarkup(size) { return _weatherPro.widgetMarkup(size); }
function weatherLiveRates() { return _weatherPro.liveRates(); }
function refreshLiveRates(force) { return _weatherPro.refreshRates(force); }
function spotLiveWebSection(query) { return _weatherPro.spotSection(query); }
function scheduleSpotLiveSuggest(query, container) { return _weatherPro.scheduleSpotSuggest(query, container); }
