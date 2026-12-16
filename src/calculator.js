"use strict";

const _calcPro = (() => {
  const MODES = {
    basic: { label: "基本", icon: "calculator", width: 276, height: 468, convExtra: 66 },
    scientific: { label: "科学", icon: "scale", width: 536, height: 472, convExtra: 66 },
    programmer: { label: "编程器", icon: "code", width: 548, height: 536, convExtra: 0 },
    notes: { label: "数学笔记", icon: "notebook-pen", width: 476, height: 480, convExtra: 0 }
  };
  const HISTORY_WIDTH = 196;
  const MAX_HISTORY = 50;

  const CONV_CATS = {
    currency: {
      label: "货币",
      defaultFrom: "USD",
      defaultTo: "CNY",
      units: {
        CNY: { name: "人民币 (CNY)", factor: 1 },
        USD: { name: "美元 (USD)", factor: 7.24 },
        EUR: { name: "欧元 (EUR)", factor: 7.86 },
        JPY: { name: "日元 (JPY)", factor: 0.0478 },
        GBP: { name: "英镑 (GBP)", factor: 9.18 },
        HKD: { name: "港币 (HKD)", factor: 0.93 },
        KRW: { name: "韩元 (KRW)", factor: 0.00525 }
      }
    },
    length: {
      label: "长度",
      defaultFrom: "km",
      defaultTo: "mi",
      units: {
        m: { name: "米 (m)", factor: 1 },
        km: { name: "千米 (km)", factor: 1000 },
        cm: { name: "厘米 (cm)", factor: 0.01 },
        mm: { name: "毫米 (mm)", factor: 0.001 },
        mi: { name: "英里 (mi)", factor: 1609.344 },
        yd: { name: "码 (yd)", factor: 0.9144 },
        ft: { name: "英尺 (ft)", factor: 0.3048 },
        in: { name: "英寸 (in)", factor: 0.0254 }
      }
    },
    weight: {
      label: "重量",
      defaultFrom: "kg",
      defaultTo: "lb",
      units: {
        kg: { name: "千克 (kg)", factor: 1 },
        g: { name: "克 (g)", factor: 0.001 },
        lb: { name: "磅 (lb)", factor: 0.45359237 },
        oz: { name: "盎司 (oz)", factor: 0.028349523125 },
        jin: { name: "斤", factor: 0.5 },
        t: { name: "吨 (t)", factor: 1000 }
      }
    },
    temperature: {
      label: "温度",
      defaultFrom: "C",
      defaultTo: "F",
      units: {
        C: { name: "摄氏度 (°C)" },
        F: { name: "华氏度 (°F)" },
        K: { name: "开尔文 (K)" }
      },
      convert(val, from, to) {
        if (from === to) return val;
        const c = from === "C" ? val : from === "F" ? (val - 32) / 1.8 : val - 273.15;
        return to === "C" ? c : to === "F" ? c * 1.8 + 32 : c + 273.15;
      }
    },
    area: {
      label: "面积",
      defaultFrom: "m2",
      defaultTo: "ft2",
      units: {
        m2: { name: "平方米 (m²)", factor: 1 },
        km2: { name: "平方千米 (km²)", factor: 1e6 },
        ft2: { name: "平方英尺 (ft²)", factor: 0.09290304 },
        ha: { name: "公顷 (ha)", factor: 10000 },
        acre: { name: "英亩 (acre)", factor: 4046.8564224 },
        mu: { name: "亩", factor: 666.6666666667 }
      }
    },
    speed: {
      label: "速度",
      defaultFrom: "kmh",
      defaultTo: "mph",
      units: {
        kmh: { name: "千米/时 (km/h)", factor: 1 / 3.6 },
        mph: { name: "英里/时 (mph)", factor: 0.44704 },
        ms: { name: "米/秒 (m/s)", factor: 1 },
        kn: { name: "节 (kn)", factor: 0.5144444444 }
      }
    },
    data: {
      label: "数据存储",
      defaultFrom: "GB",
      defaultTo: "MB",
      units: {
        B: { name: "字节 (B)", factor: 1 },
        KB: { name: "KB (10³ B)", factor: 1e3 },
        MB: { name: "MB (10⁶ B)", factor: 1e6 },
        GB: { name: "GB (10⁹ B)", factor: 1e9 },
        TB: { name: "TB (10¹² B)", factor: 1e12 },
        MiB: { name: "MiB (2²⁰ B)", factor: 1048576 },
        GiB: { name: "GiB (2³⁰ B)", factor: 1073741824 }
      }
    }
  };

  const MATH_PRESETS = {
    trip: {
      label: "旅行预算",
      text: [
        "# 周末湖边旅行预算",
        "船票 = 84",
        "人数 = 2",
        "住宿 = 360",
        "餐饮 = 120 * 人数",
        "总计 = 船票 * 人数 + 住宿 + 餐饮 =",
        "人均 = round(总计 / 人数, 2) ="
      ].join("\n")
    },
    discount: {
      label: "购物折扣",
      text: [
        "# 满减与折扣计算",
        "原价 = 1299",
        "折扣 = 15%",
        "折后价 = 原价 * (1 - 折扣) =",
        "满减 = 100",
        "实付 = round(折后价 - 满减, 2) ="
      ].join("\n")
    },
    storage: {
      label: "存储估算",
      text: [
        "# 照片与视频容量估算",
        "照片数 = 240",
        "单张MB = 4.5",
        "视频GB = 3.2",
        "总容量GB = round(照片数 * 单张MB / 1024 + 视频GB, 2) =",
        "剩余比例 = round((256 - 总容量GB) / 256 * 100, 1) ="
      ].join("\n")
    }
  };

  const OP_GLYPHS = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
    "^": "^",
    "pow": "^",
    "rpow": "^",
    "yroot": "√",
    "logy": "log",
    "AND": "AND",
    "OR": "OR",
    "XOR": "XOR",
    "NOR": "NOR",
    "MOD": "mod",
    "<<": "<<",
    ">>": ">>"
  };

  const ASCII_CTRL = [
    "NUL", "SOH", "STX", "ETX", "EOT", "ENQ", "ACK", "BEL",
    "BS", "TAB", "LF", "VT", "FF", "CR", "SO", "SI",
    "DLE", "DC1", "DC2", "DC3", "DC4", "NAK", "SYN", "ETB",
    "CAN", "EM", "SUB", "ESC", "FS", "GS", "RS", "US", "SPC"
  ];

  // ---------- Formatting & Math Helpers ----------

  function cleanZero(n) {
    return Object.is(n, -0) || Math.abs(n) < 1e-15 && n === 0 ? 0 : n;
  }

  function formatNumber(n) {
    if (!Number.isFinite(n)) return "错误";
    if (Math.abs(n) < 1e-15 && n !== 0) {
      // Preserve tiny genuine nonzero values like 1e-20, but snap trig near-zeros handled elsewhere
      return cleanExp(n.toExponential(8));
    }
    const val = cleanZero(Number(n.toPrecision(12)));
    if (val === 0) return "0";
    const abs = Math.abs(val);
    if (abs >= 1e12 || (abs > 0 && abs < 1e-7)) {
      return cleanExp(val.toExponential(8));
    }
    return String(val);
  }

  function cleanExp(str) {
    return str.replace(/(\.\d*?[1-9])0+(e)/i, "$1$2").replace(/\.0+(e)/i, "$1");
  }

  function factorial(n) {
    if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n) || n > 170) return NaN;
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }

  function nthRoot(y, x) {
    if (!Number.isFinite(y) || !Number.isFinite(x) || y === 0) return NaN;
    if (x < 0) {
      if (Number.isInteger(y) && Math.abs(y) % 2 === 1) return -Math.pow(-x, 1 / y);
      return NaN;
    }
    return Math.pow(x, 1 / y);
  }

  function trigSnap(n) {
    if (!Number.isFinite(n)) return NaN;
    return Math.abs(n) < 1e-14 ? 0 : n;
  }

  function trigSin(x, deg) {
    if (deg) {
      const m = ((x % 360) + 360) % 360;
      if (m === 0 || m === 180) return 0;
      if (m === 90) return 1;
      if (m === 270) return -1;
      return trigSnap(Math.sin(x * Math.PI / 180));
    }
    return trigSnap(Math.sin(x));
  }

  function trigCos(x, deg) {
    if (deg) {
      const m = ((x % 360) + 360) % 360;
      if (m === 90 || m === 270) return 0;
      if (m === 0) return 1;
      if (m === 180) return -1;
      return trigSnap(Math.cos(x * Math.PI / 180));
    }
    return trigSnap(Math.cos(x));
  }

  function trigTan(x, deg) {
    if (deg) {
      const m = ((x % 180) + 180) % 180;
      if (m === 90) return NaN;
      if (m === 0) return 0;
      if (m === 45) return 1;
      if (m === 135) return -1;
      return trigSnap(Math.tan(x * Math.PI / 180));
    }
    const c = Math.cos(x);
    if (Math.abs(c) < 1e-15) return NaN;
    return trigSnap(Math.tan(x));
  }

  // ---------- Safe Recursive-Descent Math Parser (Strict CSP-Safe) ----------

  const BUILTIN_FUNCS = {
    sin: (a, o) => a.length === 1 ? trigSin(a[0], o.deg) : NaN,
    cos: (a, o) => a.length === 1 ? trigCos(a[0], o.deg) : NaN,
    tan: (a, o) => a.length === 1 ? trigTan(a[0], o.deg) : NaN,
    asin: (a, o) => a.length === 1 ? (o.deg ? Math.asin(a[0]) * 180 / Math.PI : Math.asin(a[0])) : NaN,
    acos: (a, o) => a.length === 1 ? (o.deg ? Math.acos(a[0]) * 180 / Math.PI : Math.acos(a[0])) : NaN,
    atan: (a, o) => a.length === 1 ? (o.deg ? Math.atan(a[0]) * 180 / Math.PI : Math.atan(a[0])) : NaN,
    sinh: a => a.length === 1 ? Math.sinh(a[0]) : NaN,
    cosh: a => a.length === 1 ? Math.cosh(a[0]) : NaN,
    tanh: a => a.length === 1 ? Math.tanh(a[0]) : NaN,
    asinh: a => a.length === 1 ? Math.asinh(a[0]) : NaN,
    acosh: a => a.length === 1 ? Math.acosh(a[0]) : NaN,
    atanh: a => a.length === 1 ? Math.atanh(a[0]) : NaN,
    sqrt: a => a.length === 1 ? Math.sqrt(a[0]) : NaN,
    cbrt: a => a.length === 1 ? Math.cbrt(a[0]) : NaN,
    nthroot: a => a.length === 2 ? nthRoot(a[0], a[1]) : NaN,
    ln: a => a.length === 1 ? Math.log(a[0]) : NaN,
    log: a => a.length === 1 ? Math.log10(a[0]) : a.length === 2 ? Math.log(a[0]) / Math.log(a[1]) : NaN,
    log10: a => a.length === 1 ? Math.log10(a[0]) : NaN,
    log2: a => a.length === 1 ? Math.log2(a[0]) : NaN,
    logy: a => a.length === 2 ? Math.log(a[0]) / Math.log(a[1]) : NaN,
    exp: a => a.length === 1 ? Math.exp(a[0]) : NaN,
    pow: a => a.length === 2 ? Math.pow(a[0], a[1]) : NaN,
    abs: a => a.length === 1 ? Math.abs(a[0]) : NaN,
    floor: a => a.length === 1 ? Math.floor(a[0]) : NaN,
    ceil: a => a.length === 1 ? Math.ceil(a[0]) : NaN,
    round: a => {
      if (a.length === 1) return Math.round(a[0]);
      if (a.length === 2) {
        const p = Math.pow(10, clamp(Math.trunc(a[1]), 0, 10));
        return Math.round(a[0] * p) / p;
      }
      return NaN;
    },
    min: a => a.length ? Math.min(...a) : NaN,
    max: a => a.length ? Math.max(...a) : NaN,
    sum: a => a.length ? a.reduce((s, x) => s + x, 0) : NaN,
    avg: a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN,
    mean: a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : NaN,
    mod: a => a.length === 2 && a[1] !== 0 ? a[0] % a[1] : NaN,
    fact: a => a.length === 1 ? factorial(a[0]) : NaN,
    deg: a => a.length === 1 ? a[0] * 180 / Math.PI : NaN,
    rad: a => a.length === 1 ? a[0] * Math.PI / 180 : NaN,
    rand: a => a.length === 0 ? Math.random() : NaN
  };

  const BUILTIN_CONSTS = {
    pi: Math.PI,
    PI: Math.PI,
    "π": Math.PI,
    e: Math.E,
    E: Math.E,
    tau: Math.PI * 2,
    "τ": Math.PI * 2
  };

  function normalizeMathText(raw) {
    return String(raw || "")
      .replace(/[×·∗]/g, "*")
      .replace(/[÷⁄]/g, "/")
      .replace(/[−–—]/g, "-")
      .replace(/（/g, "(")
      .replace(/）/g, ")")
      .replace(/，/g, ",")
      .replace(/＝/g, "=")
      .replace(/\*\*/g, "^")
      .replace(/²/g, "^2")
      .replace(/³/g, "^3")
      .replace(/√\s*\(/g, "sqrt(")
      .replace(/√\s*(\d+(?:\.\d+)?)/g, "sqrt($1)")
      .replace(/√\s*([\p{L}_$][\p{L}\p{N}_$]*)/gu, "sqrt($1)");
  }

  function tokenizeMath(input) {
    const s = normalizeMathText(input);
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if ((ch >= "0" && ch <= "9") || (ch === "." && i + 1 < s.length && s[i + 1] >= "0" && s[i + 1] <= "9")) {
        let start = i;
        while (i < s.length && ((s[i] >= "0" && s[i] <= "9") || s[i] === "_")) i++;
        if (i < s.length && s[i] === ".") {
          i++;
          while (i < s.length && ((s[i] >= "0" && s[i] <= "9") || s[i] === "_")) i++;
        }
        if (i < s.length && (s[i] === "e" || s[i] === "E")) {
          const saveIdx = i;
          i++;
          if (i < s.length && (s[i] === "+" || s[i] === "-")) i++;
          const expStart = i;
          while (i < s.length && s[i] >= "0" && s[i] <= "9") i++;
          if (i === expStart) i = saveIdx;
        }
        const rawNum = s.slice(start, i).replaceAll("_", "");
        const num = Number(rawNum);
        if (!Number.isFinite(num)) return null;
        tokens.push({ type: "num", value: num });
        continue;
      }
      if (/^[\p{L}_$]/u.test(ch)) {
        let start = i;
        i++;
        while (i < s.length && /^[\p{L}\p{N}_$]/u.test(s[i])) i++;
        tokens.push({ type: "id", value: s.slice(start, i) });
        continue;
      }
      if ("+-*/%^!(),".includes(ch)) {
        tokens.push({ type: "op", value: ch });
        i++;
        continue;
      }
      return null;
    }
    return tokens;
  }

  function evaluateMathExpr(input, env = Object.create(null), opts = { deg: true }) {
    const tokens = tokenizeMath(input);
    if (!tokens || !tokens.length) return { ok: false, error: "empty" };
    let pos = 0;

    const peek = (offset = 0) => tokens[pos + offset];
    const next = () => tokens[pos++];

    function isKnownFunc(name) {
      return Object.hasOwn(BUILTIN_FUNCS, name.toLowerCase());
    }

    function canStartImplicitPrimary(tok) {
      if (!tok) return false;
      return tok.type === "num" || tok.type === "id" || (tok.type === "op" && tok.value === "(");
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
        const op = next().value;
        const right = parseMulDiv();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (true) {
        const tok = peek();
        if (tok?.type === "op" && (tok.value === "*" || tok.value === "/")) {
          next();
          const right = parseUnary();
          left = tok.value === "*" ? left * right : (right === 0 ? NaN : left / right);
        } else if (tok?.type === "op" && tok.value === "%" && canStartImplicitPrimary(peek(1))) {
          next();
          const right = parseUnary();
          left = right === 0 ? NaN : left % right;
        } else if (canStartImplicitPrimary(tok)) {
          // Implicit multiplication: 2π, 2(3+4), (2+3)(4+5), 3sin(30)
          const right = parseUnary();
          left = left * right;
        } else {
          break;
        }
      }
      return left;
    }

    function parseUnary() {
      const tok = peek();
      if (tok?.type === "op" && (tok.value === "+" || tok.value === "-")) {
        next();
        const val = parseUnary();
        return tok.value === "-" ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek()?.type === "op" && peek().value === "^") {
        next();
        const exp = parseUnary();
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (true) {
        const tok = peek();
        if (tok?.type === "op" && tok.value === "!") {
          next();
          val = factorial(val);
        } else if (tok?.type === "op" && tok.value === "%" && !canStartImplicitPrimary(peek(1))) {
          next();
          val = val / 100;
        } else {
          break;
        }
      }
      return val;
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) return NaN;
      if (tok.type === "num") {
        next();
        return tok.value;
      }
      if (tok.type === "op" && tok.value === "(") {
        next();
        const val = parseAddSub();
        if (peek()?.type === "op" && peek().value === ")") next();
        else return NaN;
        return val;
      }
      if (tok.type === "id") {
        next();
        const name = tok.value;
        const lower = name.toLowerCase();
        if (peek()?.type === "op" && peek().value === "(" && isKnownFunc(name)) {
          next(); // consume '('
          const args = [];
          if (!(peek()?.type === "op" && peek().value === ")")) {
            args.push(parseAddSub());
            while (peek()?.type === "op" && peek().value === ",") {
              next();
              args.push(parseAddSub());
            }
          }
          if (peek()?.type === "op" && peek().value === ")") next();
          else return NaN;
          return BUILTIN_FUNCS[lower](args, opts);
        }
        if (Object.hasOwn(env, name)) return env[name];
        if (Object.hasOwn(env, lower)) return env[lower];
        if (Object.hasOwn(BUILTIN_CONSTS, name)) return BUILTIN_CONSTS[name];
        if (Object.hasOwn(BUILTIN_CONSTS, lower)) return BUILTIN_CONSTS[lower];
        return NaN;
      }
      return NaN;
    }

    const result = parseAddSub();
    if (pos !== tokens.length || !Number.isFinite(result)) {
      return { ok: false, error: "eval" };
    }
    return { ok: true, value: cleanZero(result) };
  }

  // ---------- Scientific / Basic Token Buffer Evaluator ----------

  function evalCalcTokens(tokens, deg) {
    // Support special binary ops: "pow" (^), "rpow" (b^a), "yroot" (nthroot(b, a)), "logy" (log(a)/log(b))
    // Convert special ops cleanly into recursive-descent expression string.
    const arr = [];
    for (let i = 0; i < tokens.length; i++) {
      arr.push(tokens[i]);
    }
    // Auto-close unmatched parentheses
    let open = 0;
    for (const t of arr) {
      if (t === "(") open++;
      else if (t === ")") open = Math.max(0, open - 1);
    }
    for (let i = 0; i < open; i++) arr.push(")");

    // Rewrite special binary ops (rpow, yroot, logy) with same precedence as ^ (between unary and mul/div)
    // Because rpow/yroot/logy only join adjacent operands (number or parenthesized group), fold them right-to-left or inline:
    const flat = foldSpecialOps(arr);
    const expr = flat.map((t, idx) => {
      if (t === "pow") return "^";
      if (/^-\d/.test(t) && flat[idx + 1] === "pow") return `(${t})`;
      return t;
    }).join(" ");
    return evaluateMathExpr(expr, Object.create(null), { deg });
  }

  function extractOperandLeft(out) {
    if (!out.length) return "0";
    const last = out.pop();
    if (last !== ")") return last;
    const grp = [")"];
    let depth = 1;
    while (out.length && depth > 0) {
      const t = out.pop();
      grp.push(t);
      if (t === ")") depth++;
      else if (t === "(") depth--;
    }
    return grp.reverse().join(" ");
  }

  function extractOperandRight(src, idx) {
    if (idx >= src.length) return { text: "0", next: idx };
    if (src[idx] !== "(") return { text: src[idx], next: idx + 1 };
    const grp = ["("];
    let depth = 1;
    let j = idx + 1;
    while (j < src.length && depth > 0) {
      const t = src[j++];
      grp.push(t);
      if (t === "(") depth++;
      else if (t === ")") depth--;
    }
    return { text: grp.join(" "), next: j };
  }

  function foldSpecialOps(tokens) {
    const out = [];
    let i = 0;
    while (i < tokens.length) {
      const t = tokens[i];
      if (t === "rpow" || t === "yroot" || t === "logy") {
        const left = extractOperandLeft(out);
        const right = extractOperandRight(tokens, i + 1);
        i = right.next;
        if (t === "rpow") out.push(`pow(${right.text}, ${left})`);
        else if (t === "yroot") out.push(`nthroot(${right.text}, ${left})`);
        else out.push(`logy(${left}, ${right.text})`);
      } else {
        out.push(t);
        i++;
      }
    }
    return out;
  }

  function prettyTokens(tokens) {
    const out = [];
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (t === "pow") out.push("^");
      else if (t === "rpow") out.push("yˣ");
      else if (t === "yroot") out.push("ʸ√");
      else if (t === "logy") out.push("logᵧ");
      else if (OP_GLYPHS[t]) out.push(OP_GLYPHS[t]);
      else out.push(t);
    }
    return out.join(" ").replace(/\(\s+/g, "(").replace(/\s+\)/g, ")");
  }

  // ---------- State Initialization & Window Sizing ----------

  function ensureState(w) {
    const s = w.state;
    s.calcMode ??= "basic";
    if (!MODES[s.calcMode]) s.calcMode = "basic";
    s.value ??= "0";
    s.tokens ??= [];
    if (s.entry === undefined) s.entry = s.value;
    s.lastExpr ??= "";
    s.justEvaluated ??= false;
    s.lastRepeat ??= null;
    s.deg ??= true;
    s.second ??= false;
    s.memory ??= 0;
    s.calcConvert ??= false;
    s.calcConvCat ??= "currency";
    if (!CONV_CATS[s.calcConvCat]) s.calcConvCat = "currency";
    const cat = CONV_CATS[s.calcConvCat];
    if (!s.calcConvFrom || !cat.units[s.calcConvFrom]) s.calcConvFrom = cat.defaultFrom;
    if (!s.calcConvTo || !cat.units[s.calcConvTo]) s.calcConvTo = cat.defaultTo;
    s.calcHistoryOpen ??= false;

    // Programmer state (BigInt stored strictly as decimal strings for JSON serialization)
    s.progVal ??= "0";
    s.progBits ??= 64;
    s.progRadix ??= 10;
    s.progSigned ??= false;
    s.progOp ??= "";
    s.progPrev ??= "0";
    s.progNext ??= false;
    s.progExpr ??= "";
    s.progShowBits ??= true;
    s.progError ??= false;

    // Persistent collections on `data`
    data.calcHistory ??= [];
    if (data.mathNotes === undefined) data.mathNotes = MATH_PRESETS.trip.text;
    return s;
  }

  function syncWinSize(w) {
    if (!w || !w.el || w.mode) return;
    const s = ensureState(w);
    const spec = MODES[s.calcMode] || MODES.basic;
    const convOpen = s.calcConvert && (s.calcMode === "basic" || s.calcMode === "scientific");
    const targetW = spec.width + (s.calcHistoryOpen ? HISTORY_WIDTH : 0);
    const targetH = spec.height + (convOpen ? spec.convExtra : 0);
    w.rect.width = Math.min(targetW, Math.max(248, innerWidth - 24));
    w.rect.height = Math.min(targetH, Math.max(360, innerHeight - 90));
    if (w.el.isConnected) fit(w);
  }

  function pushHistory(expr, result, mode) {
    if (!expr || !result || result === "错误") return;
    data.calcHistory ??= [];
    data.calcHistory.unshift({ expr, result, mode, time: Date.now() });
    if (data.calcHistory.length > MAX_HISTORY) data.calcHistory.length = MAX_HISTORY;
    save();
  }

  // ---------- Basic & Scientific Logic ----------

  const BINARY_OPS = new Set(["+", "-", "*", "/", "pow", "rpow", "yroot", "logy"]);

  function isBinaryOp(t) {
    return BINARY_OPS.has(t);
  }

  function currentNumeric(s) {
    if (s.value === "错误") return NaN;
    if (s.entry !== null && s.entry !== "") {
      const cleaned = s.entry.endsWith("e") || s.entry.endsWith("e+") || s.entry.endsWith("e-")
        ? s.entry.replace(/e[+-]?$/i, "")
        : s.entry;
      return Number(cleaned);
    }
    return Number(s.value);
  }

  function liveExprText(s) {
    if (s.justEvaluated && s.lastExpr) return s.lastExpr;
    if (s.unaryExpr && !s.tokens.length) return s.unaryExpr;
    const parts = [...s.tokens];
    if (s.entry !== null && s.entry !== "" && (parts.length > 0 || s.unaryExpr)) {
      parts.push(s.unaryExpr || s.entry);
    }
    return prettyTokens(parts);
  }

  function resetCalcState(s) {
    s.value = "0";
    s.tokens = [];
    s.entry = "0";
    s.lastExpr = "";
    s.unaryExpr = "";
    s.justEvaluated = false;
    s.replaceEntry = false;
    s.lastRepeat = null;
  }

  function patchCalcDisplay(w, historyChanged = false) {
    const s = ensureState(w);
    if (!w?.el || (s.calcMode !== "basic" && s.calcMode !== "scientific")) {
      draw(w);
      return;
    }
    const outEl = $(".calc-output", w.el);
    const exprEl = $(".calc-expr", w.el);
    if (!outEl || !exprEl) {
      draw(w);
      return;
    }
    const valStr = String(s.value);
    if (outEl.textContent !== valStr) outEl.textContent = valStr;
    const expr = liveExprText(s);
    if (exprEl.textContent !== expr) exprEl.textContent = expr;

    const clr = clearKeyInfo(s);
    const clrBtn = $("[data-calc-clear]", w.el);
    if (clrBtn) {
      const wantDo = "calc:" + clr.key;
      if (clrBtn.dataset.do !== wantDo) {
        clrBtn.dataset.do = wantDo;
        if (s.calcMode === "basic") clrBtn.title = clr.key === "AC" ? "全部清除" : "清除当前输入";
        const lbl = $(".calc-lbl", clrBtn) || clrBtn;
        lbl.textContent = clr.label;
      }
    }

    const activeOp = activeBinaryOp(s);
    const wantOpDo = activeOp ? "calc:" + activeOp : "";
    for (const b of $$(".calc-btn.op-active", w.el)) {
      if (b.dataset.do !== wantOpDo) b.classList.remove("op-active");
    }
    if (wantOpDo) {
      const opBtn = $(`.calc-btn[data-do="${wantOpDo}"]`, w.el);
      if (opBtn && !opBtn.classList.contains("op-active")) opBtn.classList.add("op-active");
    }

    if (s.calcConvert) {
      const convEl = $(".calc-conv-val", w.el);
      if (convEl) {
        const converted = computeConversion(s);
        if (convEl.textContent !== converted) convEl.textContent = converted;
      }
    }

    if (historyChanged && s.calcHistoryOpen) {
      const listEl = $(".calc-hist-list", w.el);
      if (listEl) {
        const items = data.calcHistory || [];
        listEl.innerHTML = items.length
          ? items.map((item, i) => `
              <button type="button" class="calc-hist-item" data-do="calcHistPick:${i}" title="点按回填 ${esc(item.result)}">
                <span class="calc-hist-expr">${esc(item.expr)}</span>
                <strong class="calc-hist-res">${esc(item.result)}</strong>
              </button>`).join("")
          : `<div class="calc-hist-empty">${icon("history", 26)}<b>暂无历史记录</b><small>按等号后的计算会保存在这里</small></div>`;
        const clrHist = $(".calc-hist-clear", w.el);
        if (clrHist) clrHist.disabled = !items.length;
      }
    }
  }

  function handleBasicSciKey(w, k) {
    const s = ensureState(w);
    if (k === "AC") {
      resetCalcState(s);
      patchCalcDisplay(w);
      return;
    }
    if (k === "C") {
      if (s.value === "错误" || s.justEvaluated || (!s.entry || s.entry === "0") && !s.unaryExpr) {
        resetCalcState(s);
      } else {
        s.entry = "0";
        s.value = "0";
        s.unaryExpr = "";
      }
      patchCalcDisplay(w);
      return;
    }
    if (s.value === "错误") {
      resetCalcState(s);
    }

    // Memory keys
    if (k === "mc") {
      s.memory = 0;
      draw(w);
      return;
    }
    if (k === "m+" || k === "m-") {
      const v = currentNumeric(s);
      if (Number.isFinite(v)) s.memory = cleanZero((s.memory || 0) + (k === "m+" ? v : -v));
      s.justEvaluated = true;
      draw(w);
      return;
    }
    if (k === "mr") {
      const m = formatNumber(s.memory || 0);
      if (s.justEvaluated) {
        s.tokens = [];
        s.lastExpr = "";
        s.justEvaluated = false;
      }
      s.entry = m;
      s.value = m;
      s.unaryExpr = "";
      s.replaceEntry = true;
      draw(w);
      return;
    }

    // Mode toggles inside scientific
    if (k === "2nd") {
      s.second = !s.second;
      draw(w);
      return;
    }
    if (k === "deg") {
      s.deg = !s.deg;
      draw(w);
      return;
    }

    // Backspace
    if (k === "Backspace") {
      if (s.justEvaluated) {
        resetCalcState(s);
        patchCalcDisplay(w);
        return;
      }
      if (s.entry !== null && s.entry !== "") {
        s.unaryExpr = "";
        let next = s.entry.slice(0, -1);
        if (!next || next === "-" || next === "-0") next = "0";
        s.entry = next;
        s.value = next;
      } else if (s.tokens.length) {
        const popped = s.tokens.pop();
        if (!isBinaryOp(popped) && popped !== "(" && popped !== ")") {
          s.entry = popped.slice(0, -1) || "0";
          s.value = s.entry;
        }
      }
      patchCalcDisplay(w);
      return;
    }

    // Digits and decimal point
    if (/^[0-9.]$/.test(k)) {
      if (s.justEvaluated) {
        s.tokens = [];
        s.entry = null;
        s.lastExpr = "";
        s.unaryExpr = "";
        s.justEvaluated = false;
        s.lastRepeat = null;
      }
      if (s.tokens.at(-1) === ")") {
        s.tokens.push("*");
      }
      if (s.replaceEntry) {
        s.entry = null;
        s.replaceEntry = false;
      }
      s.unaryExpr = "";
      let cur = s.entry === null ? "0" : s.entry;
      if (k === ".") {
        if (cur.includes(".") || cur.includes("e")) return;
        cur += ".";
      } else {
        if (cur.length >= 16) return;
        cur = cur === "0" ? k : cur === "-0" ? "-" + k : cur + k;
      }
      s.entry = cur;
      s.value = cur;
      patchCalcDisplay(w);
      return;
    }

    // EE scientific notation input
    if (k === "ee") {
      if (s.justEvaluated) {
        s.tokens = [];
        s.lastExpr = "";
        s.justEvaluated = false;
      }
      let cur = s.entry === null ? s.value : s.entry;
      if (!cur.includes("e")) {
        s.entry = cur + "e";
        s.value = s.entry;
      }
      patchCalcDisplay(w);
      return;
    }

    // Sign toggle (±)
    if (k === "±") {
      if (s.entry !== null && /e([+-]?)\d*$/.test(s.entry)) {
        s.entry = s.entry.replace(/e([+-]?)(\d*)$/, (_, sign, digits) => "e" + (sign === "-" ? "+" : "-") + digits);
        s.value = s.entry;
        patchCalcDisplay(w);
        return;
      }
      const v = currentNumeric(s);
      if (Number.isFinite(v)) {
        const flipped = formatNumber(-v);
        if (s.justEvaluated) {
          s.tokens = [];
          s.lastExpr = "";
          s.justEvaluated = false;
        }
        s.entry = flipped;
        s.value = flipped;
        s.unaryExpr = "";
      }
      patchCalcDisplay(w);
      return;
    }

    // Percent (%)
    if (k === "%") {
      const v = currentNumeric(s);
      if (!Number.isFinite(v)) return;
      let pct = v * 0.01;
      // Authentic macOS Calculator: when pending + or - (e.g. 200 + 10 %), 10% applies to left-hand base!
      const lastOp = s.tokens.at(-1);
      if (!s.justEvaluated && (lastOp === "+" || lastOp === "-") && s.tokens.length >= 2) {
        const leftEval = evalCalcTokens(s.tokens.slice(0, -1), s.deg);
        if (leftEval.ok) pct = leftEval.value * (v * 0.01);
      }
      const formatted = formatNumber(pct);
      if (s.justEvaluated) {
        s.tokens = [];
        s.lastExpr = "";
        s.justEvaluated = false;
      }
      s.entry = formatted;
      s.value = formatted;
      s.unaryExpr = "";
      patchCalcDisplay(w);
      return;
    }

    // Constants: pi, e, rand
    if (k === "pi" || k === "e" || k === "rand") {
      const v = k === "pi" ? Math.PI : k === "e" ? Math.E : Math.random();
      const formatted = formatNumber(v);
      if (s.justEvaluated) {
        s.tokens = [];
        s.lastExpr = "";
        s.justEvaluated = false;
      }
      if (s.tokens.at(-1) === ")") s.tokens.push("*");
      s.entry = formatted;
      s.value = formatted;
      s.unaryExpr = k === "pi" ? "π" : k === "e" ? "e" : "";
      s.replaceEntry = true;
      patchCalcDisplay(w);
      return;
    }

    // Parentheses
    if (k === "(") {
      if (s.justEvaluated) {
        s.tokens = [];
        s.entry = null;
        s.lastExpr = "";
        s.justEvaluated = false;
      }
      if (s.entry !== null && s.entry !== "" && !(s.tokens.length === 0 && s.entry === "0")) {
        s.tokens.push(s.entry, "*");
      } else if (s.tokens.at(-1) === ")") {
        s.tokens.push("*");
      }
      s.tokens.push("(");
      s.entry = null;
      s.unaryExpr = "";
      patchCalcDisplay(w);
      return;
    }

    if (k === ")") {
      const openCount = s.tokens.filter(t => t === "(").length;
      const closeCount = s.tokens.filter(t => t === ")").length;
      if (openCount <= closeCount) return;
      if (s.entry !== null && s.entry !== "") {
        s.tokens.push(s.entry);
        s.entry = null;
      } else if (s.tokens.at(-1) === "(") {
        s.tokens.push("0");
      } else if (isBinaryOp(s.tokens.at(-1))) {
        s.tokens.pop();
      }
      s.tokens.push(")");
      s.unaryExpr = "";
      // Preview evaluated inner or full expression if balanced
      const preview = evalCalcTokens(s.tokens, s.deg);
      if (preview.ok) s.value = formatNumber(preview.value);
      patchCalcDisplay(w);
      return;
    }

    // Immediate unary scientific functions
    const unaryMap = {
      sq: [x => x * x, x => `(${x})²`],
      cube: [x => x * x * x, x => `(${x})³`],
      exp: [x => Math.exp(x), x => `e^(${x})`],
      pow10: [x => Math.pow(10, x), x => `10^(${x})`],
      pow2: [x => Math.pow(2, x), x => `2^(${x})`],
      inv: [x => x === 0 ? NaN : 1 / x, x => `1/(${x})`],
      sqrt: [x => Math.sqrt(x), x => `√(${x})`],
      cbrt: [x => Math.cbrt(x), x => `∛(${x})`],
      ln: [x => Math.log(x), x => `ln(${x})`],
      log10: [x => Math.log10(x), x => `log₁₀(${x})`],
      log2: [x => Math.log2(x), x => `log₂(${x})`],
      fact: [x => factorial(x), x => `(${x})!`],
      sin: [x => trigSin(x, s.deg), x => `sin(${x})`],
      cos: [x => trigCos(x, s.deg), x => `cos(${x})`],
      tan: [x => trigTan(x, s.deg), x => `tan(${x})`],
      asin: [x => s.deg ? Math.asin(x) * 180 / Math.PI : Math.asin(x), x => `sin⁻¹(${x})`],
      acos: [x => s.deg ? Math.acos(x) * 180 / Math.PI : Math.acos(x), x => `cos⁻¹(${x})`],
      atan: [x => s.deg ? Math.atan(x) * 180 / Math.PI : Math.atan(x), x => `tan⁻¹(${x})`],
      sinh: [x => Math.sinh(x), x => `sinh(${x})`],
      cosh: [x => Math.cosh(x), x => `cosh(${x})`],
      tanh: [x => Math.tanh(x), x => `tanh(${x})`],
      asinh: [x => Math.asinh(x), x => `sinh⁻¹(${x})`],
      acosh: [x => Math.acosh(x), x => `cosh⁻¹(${x})`],
      atanh: [x => Math.atanh(x), x => `tanh⁻¹(${x})`]
    };

    if (Object.hasOwn(unaryMap, k)) {
      const [fn, labelFn] = unaryMap[k];
      const v = currentNumeric(s);
      const rawLabel = s.unaryExpr || formatNumber(v);
      const res = fn(v);
      const formatted = formatNumber(res);
      if (s.justEvaluated) {
        s.tokens = [];
        s.lastExpr = "";
        s.justEvaluated = false;
      }
      if (s.tokens.at(-1) === ")") {
        // Apply unary to the whole parenthesized expression
        s.tokens = [];
      }
      s.entry = formatted === "错误" ? null : formatted;
      s.value = formatted;
      s.unaryExpr = formatted === "错误" ? "" : labelFn(rawLabel);
      s.replaceEntry = formatted !== "错误";
      patchCalcDisplay(w);
      return;
    }

    // Binary operators (+, -, *, /, pow, rpow, yroot, logy)
    if (isBinaryOp(k)) {
      s.replaceEntry = false;
      if (s.justEvaluated) {
        s.tokens = [s.value, k];
        s.entry = null;
        s.lastExpr = "";
        s.unaryExpr = "";
        s.justEvaluated = false;
        s.lastRepeat = null;
        patchCalcDisplay(w);
        return;
      }
      if (s.entry !== null && s.entry !== "") {
        const cleanEntry = s.entry.replace(/e[+-]?$/i, "").replace(/\.$/, "");
        s.tokens.push(cleanEntry || "0", k);
        s.entry = null;
        s.unaryExpr = "";
      } else if (s.tokens.length && isBinaryOp(s.tokens.at(-1))) {
        s.tokens[s.tokens.length - 1] = k;
      } else if (s.tokens.at(-1) === "(") {
        if (k === "-") {
          s.entry = "-";
          s.value = "-";
        }
      } else if (s.tokens.length) {
        s.tokens.push(k);
      } else {
        s.tokens.push(s.value || "0", k);
      }
      patchCalcDisplay(w);
      return;
    }

    // Evaluate (=)
    if (k === "=") {
      let evalTokens;
      let exprLabel;
      if (s.justEvaluated && s.lastRepeat) {
        evalTokens = [s.value, s.lastRepeat.op, s.lastRepeat.rhs];
        exprLabel = prettyTokens(evalTokens);
      } else {
        evalTokens = [...s.tokens];
        if (s.entry !== null && s.entry !== "") {
          const cleanEntry = s.entry.replace(/e[+-]?$/i, "").replace(/\.$/, "");
          evalTokens.push(cleanEntry || "0");
        } else if (evalTokens.length && isBinaryOp(evalTokens.at(-1))) {
          // Pressing = right after operator uses current display value as rhs (e.g. 5 + = -> 10)
          evalTokens.push(s.value || "0");
        }
        if (!evalTokens.length) evalTokens = [s.value || "0"];
        // Remember trailing binary op for repeated =
        if (evalTokens.length >= 3 && isBinaryOp(evalTokens.at(-2)) && evalTokens.at(-1) !== ")") {
          s.lastRepeat = { op: evalTokens.at(-2), rhs: evalTokens.at(-1) };
        } else {
          s.lastRepeat = null;
        }
        exprLabel = s.unaryExpr && !s.tokens.length ? s.unaryExpr : prettyTokens(evalTokens);
      }

      const out = evalCalcTokens(evalTokens, s.deg);
      const result = out.ok ? formatNumber(out.value) : "错误";
      s.value = result;
      s.tokens = [];
      s.entry = result === "错误" ? null : result;
      s.lastExpr = exprLabel + " =";
      s.unaryExpr = "";
      s.justEvaluated = true;

      let historyPushed = false;
      if (result !== "错误" && (evalTokens.length > 1 || exprLabel !== result)) {
        pushHistory(exprLabel, result, s.calcMode);
        historyPushed = true;
      }
      patchCalcDisplay(w, historyPushed);
      signal("calculate", String(s.value));
    }
  }

  // ---------- Programmer (BigInt 64/32/16/8-bit) Logic ----------

  function progMask(bits) {
    return (1n << BigInt(bits)) - 1n;
  }

  function progBig(str, bits) {
    try {
      return BigInt(str || "0") & progMask(bits);
    } catch {
      return 0n;
    }
  }

  function progToSigned(val, bits) {
    const signBit = 1n << BigInt(bits - 1);
    return val >= signBit ? val - (1n << BigInt(bits)) : val;
  }

  function formatGrouped(str, group, sep = " ") {
    if (!str) return "0";
    const neg = str.startsWith("-");
    const body = neg ? str.slice(1) : str;
    const parts = [];
    for (let i = body.length; i > 0; i -= group) {
      parts.push(body.slice(Math.max(0, i - group), i));
    }
    return (neg ? "-" : "") + parts.reverse().join(sep);
  }

  function progFormatRadix(val, radix, bits, signed, grouped = false) {
    if (radix === 10) {
      const n = signed ? progToSigned(val, bits) : val;
      return n.toString(10);
    }
    const raw = val.toString(radix).toUpperCase();
    if (!grouped) return raw;
    if (radix === 16) return formatGrouped(raw, 4);
    if (radix === 8) return formatGrouped(raw, 3);
    if (radix === 2) {
      const padLen = Math.max(4, Math.ceil(raw.length / 4) * 4);
      return formatGrouped(raw.padStart(padLen, "0"), 4);
    }
    return raw;
  }

  function progAscii(val, bits) {
    if (val === 0n) return "NUL (0x00)";
    const bytes = [];
    const maxBytes = bits / 8;
    let tmp = val;
    for (let i = 0; i < maxBytes && tmp > 0n; i++) {
      bytes.unshift(Number(tmp & 0xffn));
      tmp >>= 8n;
    }
    if (bytes.length === 1) {
      const b = bytes[0];
      if (b <= 32) return `${ASCII_CTRL[b]} (0x${b.toString(16).toUpperCase().padStart(2, "0")})`;
      if (b === 127) return "DEL (0x7F)";
      if (b < 127) return `'${String.fromCharCode(b)}' (0x${b.toString(16).toUpperCase()})`;
      return `U+${b.toString(16).toUpperCase().padStart(4, "0")}`;
    }
    const printable = bytes.every(b => b >= 32 && b <= 126);
    if (printable) return `"${bytes.map(b => String.fromCharCode(b)).join("")}"`;
    if (val <= 0x10ffffn && val >= 0x20n) {
      const cp = Number(val);
      const ch = (cp >= 0x20 && cp <= 0x7e) || (cp >= 0x4e00 && cp <= 0x9fff) ? ` '${String.fromCodePoint(cp)}'` : "";
      return `U+${cp.toString(16).toUpperCase().padStart(4, "0")}${ch}`;
    }
    return bytes.map(b => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
  }

  function syncProgOutput(s) {
    if (s.progError) {
      s.value = "错误";
      return;
    }
    const v = progBig(s.progVal, s.progBits);
    s.progVal = v.toString(10);
    s.value = progFormatRadix(v, s.progRadix, s.progBits, s.progSigned, false);
  }

  function computeProgBinary(a, b, op, bits, signed) {
    const mask = progMask(bits);
    const sa = signed ? progToSigned(a, bits) : a;
    const sb = signed ? progToSigned(b, bits) : b;
    switch (op) {
      case "+": return { ok: true, val: (a + b) & mask };
      case "-": return { ok: true, val: (a - b) & mask };
      case "*": return { ok: true, val: (a * b) & mask };
      case "/":
        if (sb === 0n) return { ok: false };
        return { ok: true, val: (sa / sb) & mask };
      case "AND": return { ok: true, val: (a & b) & mask };
      case "OR": return { ok: true, val: (a | b) & mask };
      case "XOR": return { ok: true, val: (a ^ b) & mask };
      case "NOR": return { ok: true, val: (~(a | b)) & mask };
      case "MOD":
        if (sb === 0n) return { ok: false };
        return { ok: true, val: (sa % sb) & mask };
      case "<<": {
        if (b >= BigInt(bits)) return { ok: true, val: 0n };
        return { ok: true, val: (a << b) & mask };
      }
      case ">>": {
        if (b >= BigInt(bits)) return { ok: true, val: signed && sa < 0n ? mask : 0n };
        return { ok: true, val: ((signed ? sa : a) >> b) & mask };
      }
      default: return { ok: true, val: b & mask };
    }
  }

  function handleProgKey(w, k) {
    const s = ensureState(w);
    const bits = s.progBits;
    const mask = progMask(bits);
    const radix = s.progRadix;

    if (k === "AC" || k === "CLEAR" || (k === "C" && radix < 16)) {
      s.progVal = "0";
      s.progPrev = "0";
      s.progOp = "";
      s.progNext = false;
      s.progExpr = "";
      s.progError = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (s.progError) {
      s.progVal = "0";
      s.progPrev = "0";
      s.progOp = "";
      s.progNext = false;
      s.progExpr = "";
      s.progError = false;
    }

    let cur = progBig(s.progVal, bits);

    if (k === "Backspace") {
      if (s.progNext) {
        cur = 0n;
        s.progNext = false;
      } else {
        cur = cur / BigInt(radix);
      }
      s.progVal = cur.toString(10);
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "±") {
      cur = (-cur) & mask;
      s.progVal = cur.toString(10);
      s.progNext = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "NOT") {
      cur = (~cur) & mask;
      s.progVal = cur.toString(10);
      s.progNext = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "SHL1") {
      cur = (cur << 1n) & mask;
      s.progVal = cur.toString(10);
      s.progNext = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "SHR1") {
      cur = (cur >> 1n) & mask;
      s.progVal = cur.toString(10);
      s.progNext = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "RoL") {
      const msb = (cur >> BigInt(bits - 1)) & 1n;
      cur = ((cur << 1n) | msb) & mask;
      s.progVal = cur.toString(10);
      s.progNext = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "RoR") {
      const lsb = cur & 1n;
      cur = ((cur >> 1n) | (lsb << BigInt(bits - 1))) & mask;
      s.progVal = cur.toString(10);
      s.progNext = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "00") {
      if (s.progNext) {
        cur = 0n;
        s.progNext = false;
      }
      const nextVal = cur * BigInt(radix) * BigInt(radix);
      if (nextVal <= mask) {
        s.progVal = nextVal.toString(10);
        syncProgOutput(s);
        draw(w);
      }
      return;
    }

    // Hex / Dec / Oct / Bin digit input
    if (/^[0-9A-Fa-f]$/.test(k)) {
      const digit = parseInt(k, 16);
      if (Number.isNaN(digit) || digit >= radix) return;
      if (s.progNext) {
        cur = 0n;
        s.progNext = false;
        if (!s.progOp) s.progExpr = "";
      }
      const nextVal = cur * BigInt(radix) + BigInt(digit);
      if (nextVal > mask) return;
      s.progVal = nextVal.toString(10);
      syncProgOutput(s);
      draw(w);
      return;
    }

    // Binary programmer operators
    const PROG_OPS = new Set(["+", "-", "*", "/", "AND", "OR", "XOR", "NOR", "MOD", "<<", ">>"]);
    if (PROG_OPS.has(k)) {
      if (s.progOp && !s.progNext) {
        const res = computeProgBinary(progBig(s.progPrev, bits), cur, s.progOp, bits, s.progSigned);
        if (!res.ok) {
          s.progError = true;
          s.progOp = "";
          syncProgOutput(s);
          draw(w);
          return;
        }
        cur = res.val;
        s.progVal = cur.toString(10);
      }
      s.progPrev = cur.toString(10);
      s.progOp = k;
      s.progNext = true;
      s.progExpr = `${progFormatRadix(cur, radix, bits, s.progSigned, false)} ${OP_GLYPHS[k] || k}`;
      syncProgOutput(s);
      draw(w);
      return;
    }

    if (k === "=") {
      if (s.progOp) {
        const prev = progBig(s.progPrev, bits);
        const res = computeProgBinary(prev, cur, s.progOp, bits, s.progSigned);
        const exprText = `${progFormatRadix(prev, radix, bits, s.progSigned, false)} ${OP_GLYPHS[s.progOp] || s.progOp} ${progFormatRadix(cur, radix, bits, s.progSigned, false)}`;
        if (!res.ok) {
          s.progError = true;
          s.progOp = "";
          s.progExpr = exprText + " =";
          syncProgOutput(s);
          draw(w);
          signal("calculate", String(s.value));
          return;
        }
        s.progVal = res.val.toString(10);
        s.progPrev = s.progVal;
        s.progOp = "";
        s.progNext = true;
        s.progExpr = exprText + " =";
        syncProgOutput(s);
        pushHistory(exprText, s.value, "programmer");
      } else {
        syncProgOutput(s);
      }
      draw(w);
      signal("calculate", String(s.value));
    }
  }

  // ---------- Math Notes Evaluation Engine ----------

  function evaluateMathNotes(text, deg = true) {
    const lines = String(text ?? "").split("\n");
    const env = Object.create(null);
    const rows = [];
    let lastValue = null;
    let evalCount = 0;

    for (const rawLine of lines) {
      const stripped = rawLine.replace(/\s*(?:#|\/\/).*$/, "").trim();
      if (!stripped) {
        rows.push({ kind: "empty", text: "" });
        continue;
      }

      const norm = stripped.replace(/＝/g, "=");
      const trailingEq = norm.endsWith("=");
      const body = trailingEq ? norm.slice(0, -1).trim() : norm;

      // Check variable assignment: `ident = expr`
      const assignMatch = body.match(/^([\p{L}_$][\p{L}\p{N}_$]*)\s*=\s*(.+)$/u);
      if (assignMatch) {
        const varName = assignMatch[1];
        const exprStr = assignMatch[2].trim();
        const res = evaluateMathExpr(exprStr, env, { deg });
        if (res.ok) {
          env[varName] = res.value;
          env.ans = res.value;
          lastValue = res.value;
          evalCount++;
          const formatted = formatNumber(res.value);
          rows.push({
            kind: trailingEq ? "answer" : "assign",
            text: trailingEq ? "= " + formatted : formatted,
            value: formatted
          });
        } else {
          rows.push({ kind: "error", text: "错误" });
        }
        continue;
      }

      // Plain expression with trailing `=`
      if (trailingEq && body) {
        const res = evaluateMathExpr(body, env, { deg });
        if (res.ok) {
          env.ans = res.value;
          lastValue = res.value;
          evalCount++;
          const formatted = formatNumber(res.value);
          rows.push({ kind: "answer", text: "= " + formatted, value: formatted });
        } else {
          rows.push({ kind: "error", text: "错误" });
        }
        continue;
      }

      // Plain line without `=`: evaluate only if it contains math ops/parens/known vars/funcs
      const looksMath = /[+\-*/×÷−^%!()]/.test(body) || Object.hasOwn(env, body);
      if (looksMath) {
        const res = evaluateMathExpr(body, env, { deg });
        if (res.ok) {
          env.ans = res.value;
          lastValue = res.value;
          evalCount++;
          const formatted = formatNumber(res.value);
          rows.push({ kind: "inline", text: formatted, value: formatted });
        } else {
          rows.push({ kind: "empty", text: "" });
        }
      } else {
        rows.push({ kind: "empty", text: "" });
      }
    }

    return {
      rows,
      lastValue: lastValue !== null ? formatNumber(lastValue) : "0",
      evalCount,
      varCount: Object.keys(env).filter(k => k !== "ans").length
    };
  }

  function notesGutterMarkup(rows) {
    return rows.map((row, idx) => {
      if (row.kind === "empty") return `<div class="calc-note-row empty"></div>`;
      if (row.kind === "error") return `<div class="calc-note-row error"><span>${esc(row.text)}</span></div>`;
      return `<div class="calc-note-row ${row.kind}"><button type="button" data-do="calcNoteCopy:${idx}" title="点击拷贝结果">${esc(row.text)}</button></div>`;
    }).join("");
  }

  // ---------- Unit Converter Computation ----------

  function computeConversion(s) {
    const cat = CONV_CATS[s.calcConvCat] || CONV_CATS.currency;
    const raw = currentNumeric(s);
    if (!Number.isFinite(raw)) return "—";
    const from = cat.units[s.calcConvFrom] ? s.calcConvFrom : cat.defaultFrom;
    const to = cat.units[s.calcConvTo] ? s.calcConvTo : cat.defaultTo;
    let out;
    if (cat.convert) {
      out = cat.convert(raw, from, to);
    } else if (s.calcConvCat === "currency" && typeof weatherLiveRates === "function") {
      const lr = weatherLiveRates();
      out = lr?.live && lr.rates?.[from] > 0 && lr.rates?.[to] > 0
        ? raw * (lr.rates[to] / lr.rates[from])
        : raw * cat.units[from].factor / cat.units[to].factor;
    } else {
      out = raw * cat.units[from].factor / cat.units[to].factor;
    }
    return formatNumber(out);
  }

  // ---------- Clipboard Helpers ----------

  function copyTextToClipboard(text) {
    if (!text || text === "错误") return;
    if (typeof rememberClip === "function") rememberClip(text);
    else if (typeof recordClip === "function") recordClip({ text, selected: true });
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    toast("已拷贝结果：" + text);
  }

  function pasteFromClipboard(w) {
    const s = ensureState(w);
    const clipEntry = typeof clipboardHistory !== "undefined"
      ? clipboardHistory.find(item => item?.text && !item.ids && !item.attachment)
      : null;
    const raw = clipEntry?.text?.trim() || "";
    if (!raw) {
      toast("剪贴板中没有可粘贴的数值。");
      return;
    }

    if (s.calcMode === "programmer") {
      const cleaned = raw.replace(/[\s,_]/g, "");
      let parsed = null;
      try {
        if (/^0x[0-9a-f]+$/i.test(cleaned)) parsed = BigInt(cleaned);
        else if (/^0b[01]+$/i.test(cleaned)) parsed = BigInt(cleaned);
        else if (/^0o[0-7]+$/i.test(cleaned)) parsed = BigInt(cleaned);
        else {
          const re = { 16: /^[0-9a-f]+$/i, 10: /^-?\d+$/, 8: /^[0-7]+$/, 2: /^[01]+$/ }[s.progRadix];
          if (re.test(cleaned)) {
            if (s.progRadix === 10) parsed = BigInt(cleaned);
            else parsed = BigInt(({ 16: "0x", 8: "0o", 2: "0b" })[s.progRadix] + cleaned);
          }
        }
      } catch {
        parsed = null;
      }
      if (parsed === null) {
        toast("剪贴板内容不是当前进制的有效整数。");
        return;
      }
      s.progVal = (parsed & progMask(s.progBits)).toString(10);
      s.progNext = false;
      s.progError = false;
      syncProgOutput(s);
      draw(w);
      return;
    }

    const stripped = raw.replace(/[,_\s¥$€£]/g, "");
    let num = Number(stripped);
    if (!Number.isFinite(num)) {
      const evaled = evaluateMathExpr(raw, Object.create(null), { deg: s.deg });
      if (evaled.ok) num = evaled.value;
    }
    if (!Number.isFinite(num)) {
      toast("剪贴板中没有可粘贴的数值。");
      return;
    }
    const formatted = formatNumber(num);
    if (s.justEvaluated) {
      s.tokens = [];
      s.lastExpr = "";
      s.justEvaluated = false;
    }
    s.entry = formatted;
    s.value = formatted;
    s.unaryExpr = "";
    draw(w);
  }

  // ---------- Rendering Views ----------

  function historySidebarMarkup(w) {
    const s = w.state;
    if (!s.calcHistoryOpen) return "";
    const items = data.calcHistory || [];
    const list = items.length
      ? items.map((item, i) => `
          <button type="button" class="calc-hist-item" data-do="calcHistPick:${i}" title="点按回填 ${esc(item.result)}">
            <span class="calc-hist-expr">${esc(item.expr)}</span>
            <strong class="calc-hist-res">${esc(item.result)}</strong>
          </button>`).join("")
      : `<div class="calc-hist-empty">${icon("history", 26)}<b>暂无历史记录</b><small>按等号后的计算会保存在这里</small></div>`;
    return `
      <aside class="calc-history" aria-label="计算历史记录">
        <div class="calc-hist-head">
          <span>历史记录</span>
          <button type="button" class="calc-hist-clear" data-do="calcHistoryClear" title="清除历史记录" ${items.length ? "" : "disabled"}>
            ${icon("trash-2", 13)}清除
          </button>
        </div>
        <div class="calc-hist-list scroll">${list}</div>
      </aside>`;
  }

  const FX_TIME_FMT = new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit" });

  function convertPanelMarkup(s) {
    if (!s.calcConvert || (s.calcMode !== "basic" && s.calcMode !== "scientific")) return "";
    const cat = CONV_CATS[s.calcConvCat] || CONV_CATS.currency;
    const catOpts = Object.entries(CONV_CATS)
      .map(([id, c]) => `<option value="${id}" ${id === s.calcConvCat ? "selected" : ""}>${esc(c.label)}</option>`)
      .join("");
    const unitOpts = selected => Object.entries(cat.units)
      .map(([id, u]) => `<option value="${id}" ${id === selected ? "selected" : ""}>${esc(u.name)}</option>`)
      .join("");
    const converted = computeConversion(s);
    const fx = s.calcConvCat === "currency" && typeof weatherLiveRates === "function" ? weatherLiveRates() : null;
    const fxTag = fx?.live
      ? ` · 实时汇率${fx.updatedAt ? " " + FX_TIME_FMT.format(new Date(fx.updatedAt)) : ""}`
      : "";
    return `
      <div class="calc-conv-bar" aria-label="单位换算">
        <div class="calc-conv-top">
          <select class="calc-conv-select" data-input="calcConvCat" aria-label="换算类别">${catOpts}</select>
          <select class="calc-conv-select" data-input="calcConvFrom" aria-label="源单位">${unitOpts(s.calcConvFrom)}</select>
          <button type="button" class="calc-conv-swap" data-do="calcConvSwap" title="交换单位" aria-label="交换单位">${icon("arrow-down-up", 13)}</button>
          <select class="calc-conv-select" data-input="calcConvTo" aria-label="目标单位">${unitOpts(s.calcConvTo)}</select>
        </div>
        <div class="calc-conv-out">
          <small>${esc((cat.units[s.calcConvTo]?.name || "") + fxTag)}</small>
          <button type="button" class="calc-conv-val" data-do="calcConvCopy" title="点击拷贝换算结果">${esc(converted)}</button>
        </div>
      </div>`;
  }

  function calcTitlebarMarkup(s) {
    const spec = MODES[s.calcMode];
    const canConvert = s.calcMode === "basic" || s.calcMode === "scientific";
    const histBtn = `<button type="button" class="tool calc-tb-btn ${s.calcHistoryOpen ? "active" : ""}" data-do="calcHistoryToggle" title="历史记录  ⌥⌘S" aria-label="历史记录" aria-pressed="${s.calcHistoryOpen}">${icon("history", 15)}</button>`;
    const convBtn = canConvert
      ? `<button type="button" class="tool calc-tb-btn ${s.calcConvert ? "active" : ""}" data-do="calcConvertToggle" title="单位换算  ⌥⌘C" aria-label="换算" aria-pressed="${s.calcConvert}">${icon("arrow-left-right", 14)}</button>`
      : "";
    const modePill = `<button type="button" class="tool calc-mode-pill" data-do="calcModeMenu" title="切换计算器模式 (⌘1–⌘4)" aria-label="计算器模式：${esc(spec.label)}">${icon(spec.icon, 14)}<span>${esc(spec.label)}</span>${icon("chevron-down", 12)}</button>`;
    return `<header class="titlebar calc-titlebar">${traffic()}${histBtn}<span class="grow"></span>${convBtn}${modePill}</header>`;
  }

  function activeBinaryOp(s) {
    if (s.entry !== null || s.justEvaluated) return "";
    const last = s.tokens.at(-1);
    return isBinaryOp(last) ? last : "";
  }

  function clearKeyInfo(s) {
    const canClearEntry = !s.justEvaluated && s.value !== "错误" && ((s.entry !== null && s.entry !== "0" && s.entry !== "") || !!s.unaryExpr);
    return canClearEntry ? { key: "C", label: "C" } : { key: "AC", label: "AC" };
  }

  function basicKeysMarkup(s) {
    const activeOp = activeBinaryOp(s);
    const clr = clearKeyInfo(s);
    const keys = [
      { k: "Backspace", label: "⌫", cls: "fn", title: "退格" },
      { k: clr.key, label: clr.label, cls: "fn", title: clr.key === "AC" ? "全部清除" : "清除当前输入", clear: true },
      { k: "%", label: "%", cls: "fn" },
      { k: "/", label: "÷", cls: "op" + (activeOp === "/" ? " op-active" : "") },
      { k: "7", label: "7", cls: "num" },
      { k: "8", label: "8", cls: "num" },
      { k: "9", label: "9", cls: "num" },
      { k: "*", label: "×", cls: "op" + (activeOp === "*" ? " op-active" : "") },
      { k: "4", label: "4", cls: "num" },
      { k: "5", label: "5", cls: "num" },
      { k: "6", label: "6", cls: "num" },
      { k: "-", label: "−", cls: "op" + (activeOp === "-" ? " op-active" : "") },
      { k: "1", label: "1", cls: "num" },
      { k: "2", label: "2", cls: "num" },
      { k: "3", label: "3", cls: "num" },
      { k: "+", label: "+", cls: "op" + (activeOp === "+" ? " op-active" : "") },
      { k: "±", label: "±", cls: "num" },
      { k: "0", label: "0", cls: "num" },
      { k: ".", label: ".", cls: "num" },
      { k: "=", label: "=", cls: "op eq" }
    ];
    return `<div class="calc-grid calc-basic-grid">${keys.map(b =>
      `<button type="button" class="calc-btn ${b.cls}" data-do="calc:${b.k}"${b.clear ? ' data-calc-clear="1"' : ""}${b.title ? ` title="${esc(b.title)}"` : ""}>${b.label}</button>`
    ).join("")}</div>`;
  }

  function scientificKeysMarkup(s) {
    const activeOp = activeBinaryOp(s);
    const clr = clearKeyInfo(s);
    const sec = !!s.second;
    const memOn = !!(s.memory && s.memory !== 0);
    const rows = [
      // Row 1
      { k: "(", label: "(", cls: "sci" },
      { k: ")", label: ")", cls: "sci" },
      { k: "mc", label: "mc", cls: "sci" },
      { k: "m+", label: "m+", cls: "sci" },
      { k: "m-", label: "m−", cls: "sci" },
      { k: "mr", label: "mr", cls: "sci" + (memOn ? " sci-lit" : "") },
      { k: "Backspace", label: "⌫", cls: "fn", title: "退格" },
      { k: clr.key, label: clr.label, cls: "fn", clear: true },
      { k: "%", label: "%", cls: "fn" },
      { k: "/", label: "÷", cls: "op" + (activeOp === "/" ? " op-active" : "") },
      // Row 2
      { k: "2nd", label: "2<sup>nd</sup>", cls: "sci" + (sec ? " sci-lit" : "") },
      { k: "sq", label: "x<sup>2</sup>", cls: "sci" },
      { k: "cube", label: "x<sup>3</sup>", cls: "sci" },
      { k: "pow", label: "x<sup>y</sup>", cls: "sci" + (activeOp === "pow" ? " op-active" : "") },
      sec ? { k: "rpow", label: "y<sup>x</sup>", cls: "sci" + (activeOp === "rpow" ? " op-active" : "") } : { k: "exp", label: "e<sup>x</sup>", cls: "sci" },
      sec ? { k: "pow2", label: "2<sup>x</sup>", cls: "sci" } : { k: "pow10", label: "10<sup>x</sup>", cls: "sci" },
      { k: "7", label: "7", cls: "num" },
      { k: "8", label: "8", cls: "num" },
      { k: "9", label: "9", cls: "num" },
      { k: "*", label: "×", cls: "op" + (activeOp === "*" ? " op-active" : "") },
      // Row 3
      { k: "inv", label: "1/x", cls: "sci" },
      { k: "sqrt", label: "<sup>2</sup>√x", cls: "sci" },
      { k: "cbrt", label: "<sup>3</sup>√x", cls: "sci" },
      { k: "yroot", label: "<sup>y</sup>√x", cls: "sci" + (activeOp === "yroot" ? " op-active" : "") },
      sec ? { k: "logy", label: "log<sub>y</sub>", cls: "sci" + (activeOp === "logy" ? " op-active" : "") } : { k: "ln", label: "ln", cls: "sci" },
      sec ? { k: "log2", label: "log<sub>2</sub>", cls: "sci" } : { k: "log10", label: "log<sub>10</sub>", cls: "sci" },
      { k: "4", label: "4", cls: "num" },
      { k: "5", label: "5", cls: "num" },
      { k: "6", label: "6", cls: "num" },
      { k: "-", label: "−", cls: "op" + (activeOp === "-" ? " op-active" : "") },
      // Row 4
      { k: "fact", label: "x!", cls: "sci" },
      sec ? { k: "asin", label: "sin<sup>−1</sup>", cls: "sci" } : { k: "sin", label: "sin", cls: "sci" },
      sec ? { k: "acos", label: "cos<sup>−1</sup>", cls: "sci" } : { k: "cos", label: "cos", cls: "sci" },
      sec ? { k: "atan", label: "tan<sup>−1</sup>", cls: "sci" } : { k: "tan", label: "tan", cls: "sci" },
      { k: "e", label: "e", cls: "sci" },
      { k: "ee", label: "EE", cls: "sci" },
      { k: "1", label: "1", cls: "num" },
      { k: "2", label: "2", cls: "num" },
      { k: "3", label: "3", cls: "num" },
      { k: "+", label: "+", cls: "op" + (activeOp === "+" ? " op-active" : "") },
      // Row 5
      { k: "rand", label: "Rand", cls: "sci" },
      sec ? { k: "asinh", label: "sinh<sup>−1</sup>", cls: "sci" } : { k: "sinh", label: "sinh", cls: "sci" },
      sec ? { k: "acosh", label: "cosh<sup>−1</sup>", cls: "sci" } : { k: "cosh", label: "cosh", cls: "sci" },
      sec ? { k: "atanh", label: "tanh<sup>−1</sup>", cls: "sci" } : { k: "tanh", label: "tanh", cls: "sci" },
      { k: "pi", label: "π", cls: "sci" },
      { k: "deg", label: s.deg ? "Rad" : "Deg", cls: "sci" + (!s.deg ? " sci-lit" : ""), title: s.deg ? "切换到弧度 (Rad)" : "切换到角度 (Deg)" },
      { k: "±", label: "±", cls: "num" },
      { k: "0", label: "0", cls: "num" },
      { k: ".", label: ".", cls: "num" },
      { k: "=", label: "=", cls: "op eq" }
    ];
    return `<div class="calc-grid calc-sci-grid">${rows.map(b =>
      `<button type="button" class="calc-btn ${b.cls}" data-do="calc:${b.k}"${b.clear ? ' data-calc-clear="1"' : ""}${b.title ? ` title="${esc(b.title)}"` : ""}><span class="calc-lbl">${b.label}</span></button>`
    ).join("")}</div>`;
  }

  function programmerBodyMarkup(s) {
    const bits = s.progBits;
    const radix = s.progRadix;
    const val = progBig(s.progVal, bits);
    const activeOp = s.progNext ? s.progOp : "";

    const radices = [
      { base: 16, tag: "HEX", text: s.progError ? "错误" : progFormatRadix(val, 16, bits, false, true) },
      { base: 10, tag: "DEC", text: s.progError ? "错误" : progFormatRadix(val, 10, bits, s.progSigned, false) },
      { base: 8, tag: "OCT", text: s.progError ? "错误" : progFormatRadix(val, 8, bits, false, true) },
      { base: 2, tag: "BIN", text: s.progError ? "错误" : progFormatRadix(val, 2, bits, false, true) }
    ];

    const radixRows = radices.map(r => `
      <button type="button" class="calc-radix-row ${radix === r.base ? "active" : ""}" data-do="calcRadix:${r.base}">
        <span class="calc-radix-tag">${r.tag}</span>
        <span class="calc-radix-val">${esc(r.text)}</span>
      </button>`).join("");

    const wordSizes = [64, 32, 16, 8].map(b =>
      `<button type="button" class="calc-chip ${bits === b ? "active" : ""}" data-do="calcWordSize:${b}">${b}位</button>`
    ).join("");

    // Binary bit-toggle grid (rows of 16 bits, or 8 bits for 8-bit mode)
    const rowWidth = bits === 8 ? 8 : 16;
    const bitRows = [];
    for (let high = bits - 1; high >= 0; high -= rowWidth) {
      const low = Math.max(0, high - rowWidth + 1);
      const nibbles = [];
      for (let nibHigh = high; nibHigh >= low; nibHigh -= 4) {
        const nibLow = Math.max(low, nibHigh - 3);
        let cells = "";
        for (let b = nibHigh; b >= nibLow; b--) {
          const on = ((val >> BigInt(b)) & 1n) === 1n;
          cells += `<button type="button" class="calc-bit ${on ? "on" : ""}" data-do="calcBit:${b}" title="第 ${b} 位 (${on ? "1" : "0"})">${on ? "1" : "0"}</button>`;
        }
        nibbles.push(`<div class="calc-nibble"><div class="calc-nibble-bits">${cells}</div><span class="calc-nibble-idx">${nibHigh}</span></div>`);
      }
      bitRows.push(`<div class="calc-bit-row">${nibbles.join("")}</div>`);
    }

    const bitGrid = s.progShowBits
      ? `<div class="calc-bits-wrap" aria-label="二进制位切换器">${bitRows.join("")}</div>`
      : "";

    const hexDis = radix < 16 ? " disabled" : "";
    const octDis = radix < 10 ? " disabled" : "";
    const binDis = radix < 8 ? " disabled" : "";

    const keys = [
      // 8 cols × 5 rows = 40 cells (right 4 cols mirror standard keypad)
      { k: "AND", label: "AND", cls: "sci" + (activeOp === "AND" ? " op-active" : "") },
      { k: "OR", label: "OR", cls: "sci" + (activeOp === "OR" ? " op-active" : "") },
      { k: "XOR", label: "XOR", cls: "sci" + (activeOp === "XOR" ? " op-active" : "") },
      { k: "NOT", label: "NOT", cls: "sci" },
      { k: "Backspace", label: "⌫", cls: "fn", title: "退格" },
      { k: "AC", label: "AC", cls: "fn", title: "全部清除" },
      { k: "±", label: "±", cls: "fn", title: "补码取反" },
      { k: "/", label: "÷", cls: "op" + (activeOp === "/" ? " op-active" : "") },

      { k: "A", label: "A", cls: "hex", dis: hexDis },
      { k: "B", label: "B", cls: "hex", dis: hexDis },
      { k: "<<", label: "&lt;&lt;", cls: "sci" + (activeOp === "<<" ? " op-active" : ""), title: "按位左移" },
      { k: ">>", label: "&gt;&gt;", cls: "sci" + (activeOp === ">>" ? " op-active" : ""), title: "按位右移" },
      { k: "7", label: "7", cls: "num", dis: binDis },
      { k: "8", label: "8", cls: "num", dis: octDis },
      { k: "9", label: "9", cls: "num", dis: octDis },
      { k: "*", label: "×", cls: "op" + (activeOp === "*" ? " op-active" : "") },

      { k: "C", label: "C", cls: "hex", dis: hexDis, act: "calcProgHex:C" },
      { k: "D", label: "D", cls: "hex", dis: hexDis },
      { k: "RoL", label: "RoL", cls: "sci", title: "循环左移 1 位" },
      { k: "RoR", label: "RoR", cls: "sci", title: "循环右移 1 位" },
      { k: "4", label: "4", cls: "num", dis: binDis },
      { k: "5", label: "5", cls: "num", dis: binDis },
      { k: "6", label: "6", cls: "num", dis: binDis },
      { k: "-", label: "−", cls: "op" + (activeOp === "-" ? " op-active" : "") },

      { k: "E", label: "E", cls: "hex", dis: hexDis },
      { k: "F", label: "F", cls: "hex", dis: hexDis },
      { k: "FF", label: "FF", cls: "sci", dis: hexDis, act: "calcProgFF", title: "输入十六进制 FF" },
      { k: "00", label: "00", cls: "sci", title: "左移两位" },
      { k: "1", label: "1", cls: "num" },
      { k: "2", label: "2", cls: "num", dis: binDis },
      { k: "3", label: "3", cls: "num", dis: binDis },
      { k: "+", label: "+", cls: "op" + (activeOp === "+" ? " op-active" : "") },

      { k: "SHL1", label: "&lt;&lt;1", cls: "sci", title: "立即左移 1 位" },
      { k: "SHR1", label: "&gt;&gt;1", cls: "sci", title: "立即右移 1 位" },
      { k: "NOR", label: "NOR", cls: "sci" + (activeOp === "NOR" ? " op-active" : ""), title: "按位或非" },
      { k: "MOD", label: "MOD", cls: "sci" + (activeOp === "MOD" ? " op-active" : ""), title: "取余" },
      { k: "0", label: "0", cls: "num calc-prog-zero" },
      { k: "=", label: "=", cls: "op eq" }
    ];

    return `
      <div class="calc-prog-display">
        <div class="calc-prog-top">
          <div class="calc-expr">${esc(s.progExpr || "")}</div>
          <output class="calc-prog-out">${esc(s.value)}</output>
        </div>
        <div class="calc-prog-meta">
          <div class="calc-chips">${wordSizes}</div>
          <button type="button" class="calc-chip ${s.progSigned ? "active" : ""}" data-do="calcProgSigned" title="切换有符号/无符号十进制">${s.progSigned ? "有符号" : "无符号"}</button>
          <button type="button" class="calc-chip ${s.progShowBits ? "active" : ""}" data-do="calcProgBitsToggle">二进制位</button>
          <span class="calc-ascii" title="ASCII / Unicode 解码">ASCII ${esc(progAscii(val, bits))}</span>
        </div>
        <div class="calc-radices">${radixRows}</div>
        ${bitGrid}
      </div>
      <div class="calc-grid calc-prog-grid">
        ${keys.map(b => `<button type="button" class="calc-btn ${b.cls}" data-do="${b.act || ("calc:" + b.k)}"${b.dis || ""}${b.title ? ` title="${esc(b.title)}"` : ""}>${b.label}</button>`).join("")}
      </div>`;
  }

  function mathNotesBodyMarkup(s) {
    const text = data.mathNotes ?? MATH_PRESETS.trip.text;
    const evaled = evaluateMathNotes(text, s.deg);
    s.value = evaled.lastValue;
    const presetButtons = Object.entries(MATH_PRESETS).map(([id, p]) =>
      `<button type="button" class="calc-chip" data-do="calcMathPreset:${id}">${esc(p.label)}</button>`
    ).join("");
    return `
      <div class="calc-notes-bar">
        <div class="calc-notes-presets">
          ${icon("book-open", 13)}
          <span>模板</span>
          ${presetButtons}
        </div>
        <div class="calc-notes-actions">
          <button type="button" class="calc-chip" data-do="calcCopy" title="拷贝最新结果  ⌘C">${icon("copy", 12)}拷贝</button>
          <button type="button" class="calc-chip" data-do="calcMathClear" title="清空笔记">${icon("trash-2", 12)}</button>
        </div>
      </div>
      <div class="calc-notes-sheet">
        <textarea class="calc-notes-editor" data-input="calcMath" wrap="off" spellcheck="false" autocomplete="off" aria-label="数学笔记编辑区" placeholder="输入变量与公式，例如：&#10;船票 = 84&#10;人数 = 2&#10;总计 = 船票 * 人数 =">${esc(text)}</textarea>
        <div class="calc-notes-gutter" aria-label="实时计算结果">${notesGutterMarkup(evaled.rows)}</div>
      </div>
      <footer class="calc-notes-foot">
        <span class="calc-notes-summary">变量 <b>${evaled.varCount}</b> · 已求值 <b>${evaled.evalCount}</b> 行 · 支持中文变量、%、^、sqrt()、round()</span>
        <output class="calc-notes-out">${esc(evaled.lastValue)}</output>
      </footer>`;
  }

  function view(w) {
    const s = ensureState(w);
    if (!s.calcSized && !w.positioned) {
      s.calcSized = true;
      syncWinSize(w);
    }

    const mode = s.calcMode;
    let body;
    if (mode === "programmer") {
      body = programmerBodyMarkup(s);
    } else if (mode === "notes") {
      body = mathNotesBodyMarkup(s);
    } else {
      const expr = liveExprText(s);
      const badges = mode === "scientific"
        ? `<div class="calc-badges"><span class="calc-badge ${!s.deg ? "lit" : ""}">${s.deg ? "DEG" : "RAD"}</span>${s.memory ? `<span class="calc-badge lit">M</span>` : ""}${s.second ? `<span class="calc-badge lit">2ⁿᵈ</span>` : ""}</div>`
        : "";
      body = `
        <div class="calc-display">
          <div class="calc-display-top">${badges}<div class="calc-expr">${esc(expr)}</div></div>
          <output class="calc-output" data-do="calcCopy" title="点击拷贝结果 (⌘C)">${esc(s.value)}</output>
          ${convertPanelMarkup(s)}
        </div>
        ${mode === "scientific" ? scientificKeysMarkup(s) : basicKeysMarkup(s)}`;
    }

    return `${calcTitlebarMarkup(s)}
      <div class="calc-shell mode-${mode}${s.calcHistoryOpen ? " has-history" : ""}${s.calcConvert && (mode === "basic" || mode === "scientific") ? " has-convert" : ""}">
        ${historySidebarMarkup(w)}
        <div class="calc-main">${body}</div>
      </div>`;
  }

  // ---------- Command Dispatcher ----------

  function switchMode(w, mode) {
    if (!MODES[mode]) return;
    const s = ensureState(w);
    const prev = s.calcMode;
    s.calcMode = mode;
    if (mode === "programmer") {
      syncProgOutput(s);
    } else if (mode === "notes") {
      const evaled = evaluateMathNotes(data.mathNotes ?? MATH_PRESETS.trip.text, s.deg);
      s.value = evaled.lastValue;
    } else if (prev === "programmer" || prev === "notes") {
      const n = Number(s.value);
      s.value = Number.isFinite(n) ? formatNumber(n) : "0";
      s.entry = s.value;
      s.tokens = [];
      s.lastExpr = "";
      s.justEvaluated = false;
    }
    syncWinSize(w);
    draw(w);
    if (mode === "notes") {
      $("[data-input=calcMath]", w.el)?.focus({ preventScroll: true });
    }
    signal("calcMode", mode);
  }

  function ensureCalcWin(w) {
    if (w?.app === "calculator") return w;
    if (active === "calculator") return launch("calculator");
    return null;
  }

  function command(action, arg, w, el) {
    if (action === "calc") {
      const win = ensureCalcWin(w);
      if (!win) return false;
      const s = ensureState(win);
      if (s.calcMode === "programmer") handleProgKey(win, arg);
      else if (s.calcMode !== "notes") handleBasicSciKey(win, arg);
      return true;
    }

    switch (action) {
      case "calcModeMenu": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        const tick = on => on ? "✓　" : "";
        const canConv = s.calcMode === "basic" || s.calcMode === "scientific";
        const items = [
          ["calcMode:basic", tick(s.calcMode === "basic") + "基本", "⌘1"],
          ["calcMode:scientific", tick(s.calcMode === "scientific") + "科学", "⌘2"],
          ["calcMode:programmer", tick(s.calcMode === "programmer") + "编程器", "⌘3"],
          ["calcMode:notes", tick(s.calcMode === "notes") + "数学笔记", "⌘4"],
          null,
          ["calcConvertToggle", tick(s.calcConvert && canConv) + "换算", "⌥⌘C", !canConv],
          ["calcHistoryToggle", (s.calcHistoryOpen ? "隐藏历史记录" : "显示历史记录"), "⌥⌘S"]
        ];
        if (el) menuFor(el, items, "menu", true);
        return true;
      }
      case "calcMode": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        switchMode(win, arg);
        return true;
      }
      case "calcConvertToggle": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        if (s.calcMode === "programmer" || s.calcMode === "notes") {
          s.calcMode = "basic";
        }
        s.calcConvert = !s.calcConvert;
        if (s.calcConvert && s.calcConvCat === "currency" && typeof refreshLiveRates === "function") refreshLiveRates(false);
        syncWinSize(win);
        draw(win);
        signal("calcConvert", s.calcConvert ? s.calcConvCat : "off");
        return true;
      }
      case "calcConvPick": {
        const win = ensureCalcWin(w);
        if (!win || !CONV_CATS[arg]) return false;
        const s = ensureState(win);
        if (s.calcMode === "programmer" || s.calcMode === "notes") s.calcMode = "basic";
        s.calcConvert = true;
        s.calcConvCat = arg;
        s.calcConvFrom = CONV_CATS[arg].defaultFrom;
        s.calcConvTo = CONV_CATS[arg].defaultTo;
        if (arg === "currency" && typeof refreshLiveRates === "function") refreshLiveRates(false);
        syncWinSize(win);
        draw(win);
        signal("calcConvert", arg);
        return true;
      }
      case "calcConvSwap": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        [s.calcConvFrom, s.calcConvTo] = [s.calcConvTo, s.calcConvFrom];
        draw(win);
        signal("calcConvert", s.calcConvCat);
        return true;
      }
      case "calcConvCopy": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const val = computeConversion(ensureState(win));
        if (val && val !== "—" && val !== "错误") copyTextToClipboard(val);
        return true;
      }
      case "calcHistoryToggle": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        s.calcHistoryOpen = !s.calcHistoryOpen;
        syncWinSize(win);
        draw(win);
        signal("calcHistory", s.calcHistoryOpen ? "open" : "close");
        return true;
      }
      case "calcHistoryClear": {
        const win = ensureCalcWin(w);
        data.calcHistory = [];
        save();
        if (win) draw(win);
        signal("calcHistory", "clear");
        return true;
      }
      case "calcHistPick": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const item = (data.calcHistory || [])[Number(arg)];
        if (!item) return true;
        const s = ensureState(win);
        if (s.calcMode === "programmer") {
          const raw = item.result.replace(/\s+/g, "");
          let parsed = null;
          try {
            if (/^[0-9]+$/.test(raw)) parsed = BigInt(raw);
            else if (/^[0-9A-F]+$/i.test(raw)) parsed = BigInt("0x" + raw);
          } catch {
            parsed = null;
          }
          if (parsed !== null) {
            s.progVal = (parsed & progMask(s.progBits)).toString(10);
            s.progNext = false;
            s.progError = false;
            syncProgOutput(s);
          }
        } else if (s.calcMode === "notes") {
          copyTextToClipboard(item.result);
        } else {
          if (s.justEvaluated) {
            s.tokens = [];
            s.lastExpr = "";
            s.justEvaluated = false;
          }
          s.entry = item.result;
          s.value = item.result;
          s.unaryExpr = "";
        }
        draw(win);
        signal("calcHistory", "recall");
        return true;
      }
      case "calcRadix": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        const r = Number(arg);
        if (![16, 10, 8, 2].includes(r)) return true;
        s.progRadix = r;
        syncProgOutput(s);
        draw(win);
        return true;
      }
      case "calcWordSize": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        const bits = Number(arg);
        if (![64, 32, 16, 8].includes(bits)) return true;
        s.progBits = bits;
        s.progVal = progBig(s.progVal, bits).toString(10);
        s.progPrev = progBig(s.progPrev, bits).toString(10);
        syncProgOutput(s);
        draw(win);
        return true;
      }
      case "calcProgSigned": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        s.progSigned = !s.progSigned;
        syncProgOutput(s);
        draw(win);
        return true;
      }
      case "calcProgBitsToggle": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        s.progShowBits = !s.progShowBits;
        draw(win);
        return true;
      }
      case "calcProgHex": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        handleProgKey(win, arg || "C");
        return true;
      }
      case "calcProgFF": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        if (s.progRadix !== 16) return true;
        handleProgKey(win, "F");
        handleProgKey(win, "F");
        return true;
      }
      case "calcBit": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        const bit = Number(arg);
        if (!Number.isInteger(bit) || bit < 0 || bit >= s.progBits) return true;
        const mask = progMask(s.progBits);
        const cur = progBig(s.progVal, s.progBits);
        s.progVal = ((cur ^ (1n << BigInt(bit))) & mask).toString(10);
        s.progNext = false;
        s.progError = false;
        syncProgOutput(s);
        draw(win);
        signal("calcBitFlip", String(bit));
        return true;
      }
      case "calcMathPreset": {
        const win = ensureCalcWin(w);
        if (!win || !MATH_PRESETS[arg]) return false;
        const s = ensureState(win);
        data.mathNotes = MATH_PRESETS[arg].text;
        save();
        const evaled = evaluateMathNotes(data.mathNotes, s.deg);
        s.value = evaled.lastValue;
        draw(win);
        signal("calcMathNote", evaled.lastValue);
        return true;
      }
      case "calcMathClear": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        data.mathNotes = "";
        s.value = "0";
        save();
        draw(win);
        $("[data-input=calcMath]", win.el)?.focus({ preventScroll: true });
        return true;
      }
      case "calcNoteCopy": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        const evaled = evaluateMathNotes(data.mathNotes ?? "", s.deg);
        const row = evaled.rows[Number(arg)];
        if (row?.value) copyTextToClipboard(row.value);
        return true;
      }
      case "calcCopy": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        const s = ensureState(win);
        copyTextToClipboard(String(s.value ?? "0"));
        return true;
      }
      case "calcPaste": {
        const win = ensureCalcWin(w);
        if (!win) return false;
        pasteFromClipboard(win);
        return true;
      }
      case "copy": {
        if (w?.app === "calculator" && !document.activeElement?.matches?.("textarea,input")) {
          return command("calcCopy", "", w);
        }
        return false;
      }
      case "paste": {
        if (w?.app === "calculator" && !document.activeElement?.matches?.("textarea,input")) {
          return command("calcPaste", "", w);
        }
        return false;
      }
      default:
        return false;
    }
  }

  // ---------- Input Handler ----------

  function input(field, value, w) {
    const key = typeof field === "string" ? field : field?.dataset?.input;
    if (!key || !key.startsWith("calc")) return false;
    const win = w || (field instanceof Element ? getWin(field) : front);
    if (!win || win.app !== "calculator") return false;
    const s = ensureState(win);
    const val = value !== undefined ? value : field?.value ?? "";

    switch (key) {
      case "calcMath": {
        data.mathNotes = val;
        save();
        const evaled = evaluateMathNotes(val, s.deg);
        s.value = evaled.lastValue;
        const gutter = $(".calc-notes-gutter", win.el);
        if (gutter) gutter.innerHTML = notesGutterMarkup(evaled.rows);
        const summary = $(".calc-notes-summary", win.el);
        if (summary) summary.innerHTML = `变量 <b>${evaled.varCount}</b> · 已求值 <b>${evaled.evalCount}</b> 行 · 支持中文变量、%、^、sqrt()、round()`;
        const out = $(".calc-notes-out", win.el);
        if (out) out.textContent = evaled.lastValue;
        if (evaled.evalCount > 0) signal("calcMathNote", evaled.lastValue);
        return true;
      }
      case "calcConvCat": {
        if (!CONV_CATS[val]) return true;
        s.calcConvCat = val;
        s.calcConvFrom = CONV_CATS[val].defaultFrom;
        s.calcConvTo = CONV_CATS[val].defaultTo;
        if (val === "currency" && typeof refreshLiveRates === "function") refreshLiveRates(false);
        draw(win);
        signal("calcConvert", val);
        return true;
      }
      case "calcConvFrom": {
        if (CONV_CATS[s.calcConvCat]?.units[val]) {
          s.calcConvFrom = val;
          draw(win);
          signal("calcConvert", s.calcConvCat);
        }
        return true;
      }
      case "calcConvTo": {
        if (CONV_CATS[s.calcConvCat]?.units[val]) {
          s.calcConvTo = val;
          draw(win);
          signal("calcConvert", s.calcConvCat);
        }
        return true;
      }
      default:
        return false;
    }
  }

  // Sync Math Notes textarea scroll with live result gutter
  document.addEventListener("scroll", e => {
    const target = e.target;
    if (!target || target.dataset?.input !== "calcMath") return;
    const gutter = target.parentElement?.querySelector(".calc-notes-gutter");
    if (gutter) gutter.scrollTop = target.scrollTop;
  }, true);

  // ---------- Keyboard Handler ----------

  function key(event, k, cmd, w) {
    if (!w || w.app !== "calculator") return false;
    const s = ensureState(w);
    const inField = event.target?.matches?.("textarea, input, select");

    // Mode switching: ⌘1–⌘4
    if (cmd && !event.altKey && !event.shiftKey && ["1", "2", "3", "4"].includes(k)) {
      const modeList = ["basic", "scientific", "programmer", "notes"];
      event.preventDefault();
      switchMode(w, modeList[Number(k) - 1]);
      return true;
    }

    // ⌥⌘C toggle Convert
    if (cmd && event.altKey && !event.shiftKey && k === "c") {
      event.preventDefault();
      command("calcConvertToggle", "", w);
      return true;
    }

    // ⌥⌘S toggle History
    if (cmd && event.altKey && !event.shiftKey && k === "s") {
      event.preventDefault();
      command("calcHistoryToggle", "", w);
      return true;
    }

    // Copy & Paste (only intercept when NOT actively editing text inside Math Notes textarea)
    if (cmd && !event.altKey && !event.shiftKey && !inField) {
      if (k === "c") {
        event.preventDefault();
        command("calcCopy", "", w);
        return true;
      }
      if (k === "v") {
        event.preventDefault();
        command("calcPaste", "", w);
        return true;
      }
    }

    // Do not swallow system shortcuts or typing inside Math Notes / dropdowns
    if (cmd || event.altKey || inField || s.calcMode === "notes") return false;

    // Escape clears calculator unless immersed in fullscreen
    if (k === "escape") {
      if (typeof immersed === "function" && immersed(w)) return false;
      event.preventDefault();
      command("calc", "AC", w);
      return true;
    }

    if (k === "delete") {
      event.preventDefault();
      command("calc", s.calcMode === "programmer" ? "CLEAR" : "C", w);
      return true;
    }

    if (k === "backspace") {
      event.preventDefault();
      command("calc", "Backspace", w);
      return true;
    }

    if (k === "enter" || event.key === "=") {
      // Allow keyboard-focused toolbar buttons (mode pill / history / convert) to activate on Enter
      if (k === "enter" && event.target?.matches?.(".calc-titlebar button:focus-visible")) return false;
      event.preventDefault();
      command("calc", "=", w);
      return true;
    }

    if (s.calcMode === "programmer") {
      if (/^[0-9a-fA-F]$/.test(event.key)) {
        const up = event.key.toUpperCase();
        const digit = parseInt(up, 16);
        if (digit < s.progRadix) {
          event.preventDefault();
          handleProgKey(w, up);
          return true;
        }
        return false;
      }
      const progMap = { "+": "+", "-": "-", "*": "*", "/": "/", "&": "AND", "|": "OR", "^": "XOR", "~": "NOT", "<": "<<", ">": ">>" };
      if (Object.hasOwn(progMap, event.key)) {
        event.preventDefault();
        handleProgKey(w, progMap[event.key]);
        return true;
      }
      return false;
    }

    // Basic & Scientific direct typing
    if (/^[0-9.%+\-*/]$/.test(event.key)) {
      event.preventDefault();
      handleBasicSciKey(w, event.key);
      return true;
    }
    if (event.key === "(" || event.key === ")") {
      event.preventDefault();
      handleBasicSciKey(w, event.key);
      return true;
    }
    if (event.key === "^") {
      event.preventDefault();
      handleBasicSciKey(w, "pow");
      return true;
    }

    return false;
  }

  // ---------- Menu Bar Provider ----------

  function menus(type, w) {
    const mode = w?.state?.calcMode || "basic";
    const tick = on => on ? "✓　" : "";
    const canConv = mode === "basic" || mode === "scientific";
    if (type === "view") {
      return [
        ["calcMode:basic", tick(mode === "basic") + "基本", "⌘1"],
        ["calcMode:scientific", tick(mode === "scientific") + "科学", "⌘2"],
        ["calcMode:programmer", tick(mode === "programmer") + "编程器", "⌘3"],
        ["calcMode:notes", tick(mode === "notes") + "数学笔记", "⌘4"],
        null,
        ["calcConvertToggle", tick(!!w?.state?.calcConvert && canConv) + "换算", "⌥⌘C", !canConv],
        ["calcHistoryToggle", w?.state?.calcHistoryOpen ? "隐藏历史记录" : "显示历史记录", "⌥⌘S"],
        ["calcHistoryClear", "清除历史记录", "", !(data.calcHistory?.length)],
        null
      ];
    }
    if (type === "edit") {
      return [
        ["calcCopy", "拷贝结果", "⌘C", !w],
        ["calcPaste", "粘贴数值", "⌘V", !w],
        null,
        ["calc:AC", "全部清除", "Esc", !w || mode === "notes"],
        null
      ];
    }
    if (type === "convert" || type === "calcConvert") {
      return Object.entries(CONV_CATS).map(([id, cat]) => [
        "calcConvPick:" + id,
        tick(!!w?.state?.calcConvert && (w?.state?.calcConvCat || "currency") === id) + cat.label
      ]);
    }
    return [];
  }

  return { view, command, input, key, menus };
})();

function calculatorProView(w) { return _calcPro.view(w); }
function calculatorProCommand(action, arg, w, el) { return _calcPro.command(action, arg, w, el); }
function calculatorProInput(field, value, w) { return _calcPro.input(field, value, w); }
function calculatorProKey(event, key, cmd, w) { return _calcPro.key(event, key, cmd, w); }
function calculatorProMenus(type, w) { return _calcPro.menus(type, w); }
