<div align="center">

<img src="docs/logo.png" width="96" height="96" alt="MacDeck Icon" />

# MacDeck

**Master macOS on Windows before you ever buy a Mac.**  
在 Windows 上提前练熟 macOS 的 **9.66 MB** 单文件液态玻璃交互桌面与实战舱

[![Release](https://img.shields.io/badge/Release-v15.0.0-087df5?style=flat-square)](https://github.com/Hukerr/macdeck/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Windows%2010%2F11%20x64-0078d4?style=flat-square&logo=windows)](https://github.com/Hukerr/macdeck/releases/latest)
[![Size](https://img.shields.io/badge/Single%20EXE-9.66%20MB-22ae62?style=flat-square)](https://github.com/Hukerr/macdeck/releases/latest)
[![Curriculum](https://img.shields.io/badge/Curriculum-21%20Chapters%20·%20192%20Lessons%20·%201%2C422%20Steps-7c56d0?style=flat-square)](#21-章完整课程地图)
[![Challenges](https://img.shields.io/badge/Challenges-21%20Scenarios-f48420?style=flat-square)](#21-章完整课程地图)
[![Runtime](https://img.shields.io/badge/Engine-C%2B%2B17%20%2B%20WebView2-1f2937?style=flat-square)](#从源码编译)

<p align="center">
  <a href="https://github.com/Hukerr/macdeck/releases/latest"><strong>立即下载 v15.0.0</strong></a> ·
  <a href="#视觉一览">视觉一览</a> ·
  <a href="#核心能力">核心能力</a> ·
  <a href="#21-章完整课程地图">课程地图</a> ·
  <a href="#windows-键位映射">键位对照</a> ·
  <a href="#从源码编译">从源码编译</a>
</p>

<br />

<img src="docs/screenshots/hero-desktop.png" alt="MacDeck 液态玻璃桌面与控制中心" width="100%" />

</div>

---

## 为什么做 MacDeck？

从 Windows 换到 Mac，最卡手的往往不是性能，而是肌肉记忆：红点关窗应用还在、回车是改名而不是打开、文件搬家不是 `Ctrl+X`、菜单栏会跟着前景窗口变、空格键能直接偷看一切……

**MacDeck** 把一整套参考 **macOS Tahoe 26** 设计的液态玻璃桌面、**23 款仿真系统应用**、**192 节手把手实操互动课**、**高保真 Mac 编程开发环境与 4 大终端 AI 编程 Agent（Claude Code / Codex / Gemini CLI / Aider）** 以及 **内置一键软件更新** 塞进了一个 **9.66 MB 的绿色单文件 EXE**（`MacDeck.exe`）里——无需虚拟机、无需配置环境、双击即练，而且自带真实本地文件、Word（`.docx`）、离线 PDF 引擎、专业级终端/活动监视器/计算器、双引擎 Siri 与 Apple 智能写作工具、原生「天气 / 地图 / 资讯与 RSS」、Apple Music 广播电台与网页应用市场，以及按需开启的安全公网桥接与 Windows 本机只读硬件遥测。

| 特性 | 说明 |
|---|---|
| **极致轻量 · 单文件绿色版** | 纯 C++17 + WebView2 静态链接，228 个前端/课程/素材资源全量内嵌于单一 `9.66 MB` EXE，免安装、无后台常驻、不改系统设置 |
| **真动作判定的互动课堂** | 21 章 192 课 1,422 步 + 21 场不限顺序独立实战；每一步监听真实桌面事件、自动定位高亮气泡、支持暂停续学与错误纠正 |
| **高保真 Mac 开发舱与 AI Agent** | 还原 Apple Silicon `arm64` / Homebrew / `nvm` / Vite / `uv` / pytest / Git / `vim` / `docker` / `ollama` 全栈终端、`⌘D` 分屏与 Dev 检查器，内置 `claude` / `codex` / `gemini` / `aider` 终端智能体 + MCP，并与 Safari `localhost:5173` Auto-HMR 和活动监视器 PID 实时闭环 |
| **Windows 转岗肌肉记忆专训** | 48 道 Windows 对照、168 组快捷键速查、36 道交互式 Mac 键帽跟练、11 项触控板手势练习；支持用“控制面板”“Win+V”“WSL”等词反查课程 |
| **联网仿真 + 智能套件 + 真机遥测** | 通过 C++ 安全公网桥接（内置 SSRF 防护）按需解锁真实天气、实时汇率、网页应用市场、Safari 直连、Siri & Apple 智能、地图路径规划、音乐电台、资讯 RSS、终端 `curl/ping/dns/whois/speedtest` 与只读本机硬件遥测及双向剪贴板；进入课堂自动切回 100% 离线沙盒 |
| **不止是玩具 · 支持真实文档** | 自由桌面支持导入/导出电脑真实文件与真 ZIP，读写编辑 `.txt` / `.rtf` / `.docx` / `.html`，内置离线 PDF 引擎与打印另存可检索 PDF |
| **原生「软件更新」一键升级** | 在 **系统设置 → 通用 → 软件更新** 中按需检查 GitHub Releases（零后台联网），支持下载进度、SHA-256 校验、自动保存进度后原子替换并重启 |

---

## 视觉一览

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/course-hub.png" alt="Mac 课堂主界面" />
      <p align="center"><strong>Mac 课堂总览</strong> — 192 节互动课、21 场实战、Windows 对照与触控板手势一站入口</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/interactive-lesson.png" alt="互动课程实时气泡指引" />
      <p align="center"><strong>实时气泡定位教学</strong> — 悬浮教练卡同步进度，“指给我看”直指目标按钮，不卡关</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/window-tiling.png" alt="窗口平铺分屏" />
      <p align="center"><strong>窗口平铺与多应用协同</strong> — 悬停绿点或拖拽边缘一键左右/四角平铺，支持拖拽中线调宽</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/finder-quicklook.png" alt="访达与空格快速查看" />
      <p align="center"><strong>访达 + 空格键快速查看</strong> — 多视图、彩色自定义标签、嵌套搜索、智能文件夹与幻灯片预览</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/spotlight-search.png" alt="聚焦搜索" />
      <p align="center"><strong>Spotlight 聚焦搜索</strong> — 一键检索文件、PDF 内文页码、备忘录、邮件、系统设置与剪贴板历史</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/keyboard-drill.png" alt="交互式 Mac 键盘跟练" />
      <p align="center"><strong>36 题交互式键帽跟练</strong> — 可视化 Mac 键盘实时高亮 <code>⌘ ⌥ ⌃ ⇧</code>，直接用 Windows 键盘作答</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/pdf-documents.png" alt="离线 PDF 引擎与文稿工作坊" />
      <p align="center"><strong>离线 PDF 引擎与文稿工作坊</strong> — PDF 检索/旋转/删插页/合并与 Word 富文本编辑、打印另存 PDF</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/dark-notifications.png" alt="深色模式与系统设置" />
      <p align="center"><strong>深色模式 · 5 档真实缩放 · 通知中心</strong> — WebView2 真实界面缩放、夜览色温、专注模式与堆叠通知卡片</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/terminal-pro.png" alt="终端 Pro 多标签 zsh 与管道" />
      <p align="center"><strong>终端 Pro（zsh 进阶）</strong> — 多标签、配色方案、管道 <code>|</code> / 重定向 <code>&gt;</code>、<code>grep</code>/<code>find</code>/<code>defaults</code> 与 <code>^R</code> 历史搜索</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/activity-pro.png" alt="活动监视器 Pro 内存压力与系统进程" />
      <p align="center"><strong>活动监视器 Pro</strong> — 五大监测标签、系统守护进程、实时内存压力图与 <code>⌘I</code> 进程检查器/堆栈取样</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/settings-storage.png" alt="系统设置储存空间可视化管理" />
      <p align="center"><strong>储存空间 · 隐私安全 · 登录项</strong> — 彩色容量分段条与分类清理、TCC 权限与 Gatekeeper、登录项与后台扩展</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/calculator-pro.png" alt="计算器 Pro 编程器 64 位与数学笔记" />
      <p align="center"><strong>计算器 Pro（深色双窗）</strong> — 科学计算、64 位二进制位翻转编程器、实时变量数学笔记、实时汇率与历史纸带</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/setup-assistant.png" alt="MacDeck 首次启动设置助理" />
      <p align="center"><strong>macOS 设置助理（v14 新增）</strong> — 首次启动四步引导，一键在「联网仿真体验」与「纯离线练习模式」间自由选择</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/weather-app.png" alt="原生天气应用与桌面天气小组件" />
      <p align="center"><strong>天气应用与桌面小组件（v14 新增）</strong> — Open-Meteo 实时全球天气、动态天空渐变、24 小时/7 日预报与 S/M/L 桌面小组件</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/webapps-store.png" alt="App Store 网页应用市场" />
      <p align="center"><strong>网页应用市场（v14 新增）</strong> — 一键将 GitHub、Bilibili、Notion、ChatGPT 等真实 HTTPS 网站安装到程序坞独立运行</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/live-telemetry-term.png" alt="本机真机硬件遥测与终端实时公网命令" />
      <p align="center"><strong>本机真机只读遥测 + 终端公网命令（v14 新增）</strong> — 活动监视器实时监测 Windows 硬件状态，终端直连 <code>ping</code>/<code>curl</code>/<code>nslookup</code>/<code>dig</code>/<code>whois</code>/<code>speedtest</code></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/siri-writing.png" alt="Siri 虹彩边缘光晕与 Apple 智能写作工具" />
      <p align="center"><strong>Siri 与 Apple 智能写作工具（v14.1 新增）</strong> — 虹彩光晕面板、双引擎自然语言控桌面与备忘录/邮件/文本编辑全局校对改写摘要</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/maps-route.png" alt="Apple Maps 矢量地图与实时路径规划" />
      <p align="center"><strong>Apple Maps 矢量地图与路线（v14.1 新增）</strong> — 探索/驾车/深色卫星三视图、Nominatim 全球检索、OSRM 实时路径规划与地点收藏卡</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/music-radio.png" alt="Apple Music 广播电台与 24 柱实时频谱" />
      <p align="center"><strong>Apple Music 广播电台（v14.1 新增）</strong> — 6 套 Web Audio 实时合成声景、24 柱音频频谱、Radio Browser 全球电台与控制中心联动</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/news-rss.png" alt="Apple News 与 RSS 三栏杂志阅读器" />
      <p align="center"><strong>资讯与 RSS 杂志阅读器（v14.1 新增）</strong> — RSS 2.0 / Atom 1.0 订阅解析、XSS/CSP 净洗沙盒、字号调节与一键存入备忘录</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/dev-terminal-pro.png" alt="Mac 仿真开发终端双分屏与 Dev 检查器" />
      <p align="center"><strong>Mac 开发终端 Pro + Dev 检查器（v15.0 新增）</strong> — 双行 Powerlevel10k 分屏、Vite/Vitest/Git/<code>lsof</code>/<code>jq</code> 与 Git/端口/MCP/上下文侧栏</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/dev-ai-agents-hmr.png" alt="Claude Code 终端智能体与 Safari Auto-HMR 活动监视器闭环" />
      <p align="center"><strong>AI 编程 Agent + Auto-HMR 闭环（v15.0 新增）</strong> — Claude Code 彩色 Unified Diff 审批栏、Safari <code>localhost:5173</code> 热更新与活动监视器实时 PID 联控</p>
    </td>
  </tr>
</table>

---

## 核心能力

### 1. macOS Tahoe 26 桌面与窗口体系
- **动态顶部菜单栏**：随前景应用切换菜单与快捷键，含苹果菜单（强制退出、睡眠/重启/关机/锁屏/退出登录模拟）、“帮助”菜单全命令检索、状态栏自动隐藏，以及按住 `Ctrl` 拖拽重排/移出右侧图标。
- **程序坞与桌面**：大小、放大、左/底/右停靠、自动隐藏、神奇/缩放最小化动效、下载堆栈扇形展开、桌面文件叠放（Stacks）、自定义文件夹颜色/图标/表情、桌面与通知中心小组件。
- **多窗口与多空间**：红黄绿交通灯、绿点悬停与边缘拖拽平铺、台前调度（Stage Manager）、调度中心（`F3`）管理多桌面空间、`⌘Tab` 切应用、`⌘\`` 同应用切窗、`F11` 显示桌面、触发角、沉浸模式（`F10`）。
- **Spotlight 聚焦搜索（`F4` / `⌘空格`）**：支持应用、文件（含 PDF 文本索引）、备忘录、邮件、日程、通讯录、快捷指令、书签、系统设置直达、四则计算器、快速待办、剪贴板历史（文本/富文本/图片预览）与 `/种类`、`Tab` 范围过滤。

### 2. 控制中心与全套系统设置（v12.0 新增）
- **控制中心与二级面板**：液态玻璃面板、自定义增删与拖拽排序控制项、音乐磁贴（封面进音乐、曲名/按钮播停、上下曲切换）、亮度/音量滑块；Wi-Fi、蓝牙、声音、显示器、专注模式均支持展开详情并一键固定到菜单栏。
- **系统设置搜索与导航**：左侧搜索框（`⌘F`）直达具体设置项并蓝框高亮，`⌘[` / `⌘]` 前进后退。
  - **无线局域网 & 蓝牙**：密码加入、自动加入、低数据模式、TCP/IP & DNS 详情、忘记网络、模拟个人热点；设备配对/断开/改名/忽略。
  - **声音**：输入与输出独立路由、每个输出设备独立记忆音量/静音/左右平衡、Web Audio 实时试听与提示音、模拟麦克风输入电平条。
  - **显示器 & 电池**：**80%–125% 五档真实 WebView2 界面缩放**（含窄屏自动防裁切夹紧与课内外独立恢复）、亮度、原彩显示、跨午夜定时夜览与色温、低电量模式与模拟电池供电。
  - **专注模式 & 通知**：勿扰/工作/个人与自定义专注模式、1 小时/直到晚上/按星期跨午夜定时、按 App 允许通知；按 App 控制预览隐藏、消息分组、单条清除与临时/持续提醒横幅。

### 3. 23 款内置仿真应用与真实文档能力
- **访达（Finder）**：多标签页、多视图、侧边栏定制、空格快速查看与幻灯片、文件锁定、彩色自定义标签、批量改名、重名冲突合并、嵌套多条件高级搜索与智能文件夹、模拟 SMB 局域网共享；**自由桌面支持导入/导出本机真实文件、文件夹与真 ZIP 归档**。
- **文稿、PDF 与打印**：文本编辑（字体、标尺、段落、查找替换、链接、插图、版本复原、标准存储面板、Apple 智能写作工具）支持读写导出 **TXT / RTF / DOCX / HTML**；预览内置离线 PDF 引擎支持正文搜索、选字高亮、页面旋转/重排/删插/合并；全应用通用打印并另存为**可检索 PDF**。
- **Safari 浏览器**：本地练习站、阅读器、离线阅读列表、书签文件夹、标签页组、固定标签页、下载记录与程序坞 Web App；**自由桌面可选开启独立 WebView2 访问真实 HTTPS 网站**（含无痕窗口、页内查找、下载拦截与网站数据清除）。
- **日常效率与媒体套件**：天气（实时/离线预报与桌面小组件）、地图（Web Mercator 矢量画布、Nominatim 检索与 OSRM 路线）、资讯与 RSS（三栏杂志阅读器与自定义订阅）、备忘录（核对清单、表格、`#标签`、`>>` 笔记双链、附件与写作工具）、邮件、日历、提醒事项、信息、通讯录、照片（浏览/收藏/裁剪/快速操作）、截屏与录屏、音乐（资料库 + Web Audio 广播电台与 24 柱频谱）、计算器、快捷指令、终端、活动监视器、时间机器、iPhone 镜像与隔空投送模拟、内置拼音输入法、App Store（随行时钟/画板/换算/节拍器 + 网页应用市场）。

### 4. 原生「软件更新」（v12.1.0 新增）
- **macOS 风格入口**：支持通过 **系统设置 → 通用 → 软件更新**、**关于本机 → 软件更新…**、系统设置搜索（`⌘F`）或 **Spotlight**（`/设置 软件更新`）一键直达。
- **零后台联网 · 完整校验**：仅在用户手动点击「检查更新」时，由 C++ 原生 WinHTTP 查询 `Hukerr/macdeck` 的 GitHub Releases；优先直接下载新版 `MacDeck.exe`（同时兼容 `.zip`），实时显示进度并支持取消，强制校验 `SHA256SUMS.txt` 与 PE 文件头；确认安装前先安全保存所有练习进度，再原子替换单文件 EXE 并重启，同时保留「打开发布页」手动下载通道。

<p align="center">
  <img src="docs/screenshots/software-update.png" alt="MacDeck 系统设置软件更新界面" width="88%" />
</p>

### 5. 进阶工具与系统安全（v13.0.0 新增）
- **终端 Pro（zsh 多标签与命令行引擎）**：支持多标签页（`⌘T`/`⌘W`）、6 套配色方案与字号缩放、管道（`|`）、重定向（`>`/`>>`）、逻辑链（`&&`/`;`）、`grep`/`find`/`wc`/`head`/`tail`/`pbcopy`/`pbpaste`/`alias`/`defaults`/`sw_vers`/`killall`/`open -a`、环境变量、Tab 路径补全、`^R` 反向历史搜索与访达文件拖入路径，并受真实 TCC 权限联动约束。
- **活动监视器 Pro**：提供 **CPU / 内存 / 能耗 / 磁盘 / 网络** 五大标签与实时底部状态图（内存压力条、负载曲线、能量影响）、进程视图范围切换（我的进程 / 所有进程含 `kernel_task`/`WindowServer`/`mds_stores` 及登录项后台扩展）、全列排序、实时搜索，以及 `⌘I` 进程检查器（内存统计、打开的文件与端口、调用堆栈取样与退出/强制退出）。
- **储存空间 · 隐私与安全性 · 登录项与扩展**：
  - **储存空间**：macOS Tahoe 彩色容量分段条、30 天自动移除废纸篓与管理建议，按应用程序/文稿/照片/PDF 与媒体/归档与安装包分类钻取，实时反映终端重定向文件与大文件清理。
  - **隐私与安全性**：TCC 分项权限（完全磁盘访问权限、辅助功能、录屏、相机、麦克风等，关闭终端的完全磁盘访问权限会立即触发 `Operation not permitted`）、Gatekeeper 应用来源策略与未公证 App「仍要打开」放行、文件保险箱（FileVault）加密与防火墙开关。
  - **登录项与扩展**：自定义登录时自动打开的应用列表（模拟重启/退出登录解锁后自动启动）与后台允许扩展开关（实时同步至活动监视器进程表）。
- **计算器 Pro（四模式 + 换算 + 历史）**：内置 **基本 / 科学 / 编程器 / 数学笔记** 四大模式：科学模式含 `2ⁿᵈ` 切换、三角函数、对数幂根与角度/弧度；编程器模式支持 64/32/16/8 位 `BigInt` 有/无符号运算、HEX/DEC/OCT/BIN 同屏联动、ASCII/Unicode 与可点击 64 位二进制位翻转器；数学笔记支持中文变量赋值、内置预算/折扣/存储模板与实时行内求值；另配多类别单位与汇率换算（`⌥⌘C`）及可回填历史记录侧栏（`⌥⌘S`）。

### 6. 联网仿真、天气、网页应用与真机遥测（v14.0.0 新增）
- **C++ 原生异步公网桥接与 SSRF 防护（`host/live-bridge.h`）**：基于 WinHTTP、Winsock2、ICMP、WinDNS 的原生 C++17 异步通道（最多 6 并发、大小封顶与手动重定向核验），严格阻断本机回环（`127.0.0.0/8` / `::1`）、内网私网、链路本地与 CGNAT 等非公网地址及恶意跳转，确保所有联网请求仅面向安全公网。
- **macOS 风格「设置助理」与「实时联网与硬件」设置页**：首次启动展示四步 Setup Assistant（多语言欢迎、联网仿真 vs 纯离线模式选择、本机硬件遥测与双向剪贴板按需授权、确认就绪）；旧版用户升级静默继承数据不弹窗；所有联网、遥测与剪贴板开关均可在 **系统设置 → 实时联网与硬件** 中随时切换并执行公网连通性自检；进入「Mac 课堂」或「独立实战」时自动隔离回 100% 确定性离线沙盒。
- **原生「天气」应用与桌面小组件（S / M / L）**：参考 Apple Weather 打造的动态天空视觉与多城市侧栏，支持全球城市实时检索、Open-Meteo 实时天气（当前实况、24 小时逐时曲线、7 日温差色条、体感/湿度/风速/气压/能见度/紫外线六维卡片）与 °C/°F 切换；桌面与通知中心支持小/中/大三尺寸天气小组件，离线时平滑回退至内置 28 城模型。
- **实时汇率与 Spotlight 实时搜索建议**：计算器单位换算支持通过安全公网桥接自动同步 8 种主流货币最新汇率（带本地缓存与离线兜底）；Spotlight 聚焦搜索新增维基百科实时摘要与在线网页搜索建议，支持自定义必应 / DuckDuckGo / 百度 / Google 默认引擎。
- **App Store「网页应用市场」与 Safari 实时浏览增强**：在 App Store 中内置精选 12 款常用网页应用（GitHub、哔哩哔哩、Notion、ChatGPT、Gemini、YouTube、Figma、Excalidraw、MDN、维基百科等）并支持添加任意自定义 HTTPS 网址，一键安装为程序坞图标并以独立无框 WebView2 窗口运行；Safari 支持开启默认直连真实网页与在线搜索。
- **终端 Pro 实时公网诊断命令**：自由桌面开启实时联网后，终端可直接运行真实 `curl`（支持 `-I` / `-s` / `-L` / `-o` 保存练习文件及后置 `| grep` / `| head` / `| tail` / `| wc` / `| sort` / `| uniq` 管道）、`ping`（`-c 1..4` ICMP 延迟统计）、`nslookup` / `dig`（A/AAAA/CNAME/MX/TXT/NS）、`whois`、`myip` 与 `speedtest` 带宽测速。
- **Windows 本机只读硬件遥测与双向剪贴板（`host/telemetry.h`）**：默认关闭、零后台线程，由用户按需开启；开启后在活动监视器新增「本机真机」视图，以只读方式实时展示宿主机真实 CPU（内核/用户曲线）、物理内存与压力、活跃网卡吞吐曲线、电池电量/充电状态（同步至顶部菜单栏电池图标）与系统盘（`C:\`）只读容量（同步至「储存空间」卡片）；开启「双向剪贴板互通」后，Mac 桌面复制粘贴与 Windows 系统剪贴板实时双向同步。

### 7. Siri 与 Apple 智能、地图、音乐电台、资讯与第 19 章（v14.1.0 新增）
- **双引擎 Siri 与 Apple 智能 + 全局写作工具（`src/siri-ai.js`）**：顶部菜单栏常驻液态玻璃 Siri 光球（支持 `Alt+Space` / `F6` 随时唤醒）与全屏虹彩边缘光晕；内置零配置本地自然语言意图引擎（控制深浅外观、分屏应用、计算、查天气、查快捷键与直达课程），并可在 **系统设置 → Apple 智能与 Siri** 中按需接入 OpenAI / DeepSeek / 本地 Ollama 或自定义 OpenAI 兼容接口（API Key 仅独立存放于 `localStorage["macdeck-ai-key"]`，绝不混入桌面存档）；在备忘录、邮件与文本编辑中内置 **Apple 智能写作工具**，一键完成校对、专业/友好/简洁改写、摘要与提炼要点并替换原文。
- **原生「地图」（Apple Maps，`src/maps.js`）**：自绘高精度 Web Mercator 矢量画布，支持 **探索 / 驾车 / 深色卫星** 三套视图、缩放平移与内置地标；开启实时联网后通过安全桥接对接 **OpenStreetMap Nominatim** 全球地标检索与 **OSRM** 实时驾车/步行路线规划，提供发光路线绘制、分段导航列表、地点详情卡与收藏夹。
- **Apple Music 广播电台与 Web Audio 实时声谱（`src/radio.js`）**：音乐应用升级为「资料库 / 广播电台」双标签，内置 6 套纯前端 **Web Audio API** 实时合成氛围声景（Lo-Fi 专注、深夜爵士、晨光钢琴、雨夜白噪音、海岸浪声、咖啡馆氛围）与 **24 柱实时音频频谱可视化**，联网模式下支持检索收听全球 **Radio Browser** 公共流媒体电台，并与控制中心媒体磁贴实时联动。
- **原生「资讯与 RSS」三栏杂志阅读器（`src/news-rss.js`）**：内置精选中文/科技资讯源并支持自定义 HTTPS **RSS 2.0 / Atom 1.0** 订阅（全程受 C++ SSRF 防护与前端安全 HTML/XSS/CSP 净洗沙盒保护），支持关键词检索、收藏/稍后阅读、正文字号调节、一键存为备忘录以及在 Safari 中查看原文。
- **第 19 章课程与 2 场全新独立实战（`src/connected-lessons.js`）**：新增第 19 章「联网服务与 Apple 智能」（8 课 55 步，L169–L176）、第 17–18 场独立实战（「智能出行与资讯筹备」「打造你的专属智能工作台」）、4 道 Windows 对照与 8 组快捷键，课堂内全程 100% 确定性离线运行。

### 8. 极致流畅性能优化（v14.2.0 新增）
- **GPU `translate3d` 拖拽与液态玻璃重构**：窗口拖拽升级为 rAF 合并的 GPU `transform: translate3d` 合成路径（拖拽全程零重排、自动暂停背景模糊，松手一次提交）；全站毛玻璃模糊上限统一收紧至 `16px` 并仅作用于前景侧栏与单一控制中心容器，新增 41 处 CSS `contain` 与 6 处 `content-visibility: auto`，消除 Siri 滤镜重绘与图标级 `drop-shadow` 开销。
- **零空闲定时器风暴与就地 DOM 更新**：淘汰后台常驻 `100ms` / `115ms` 轮询，桌面空闲 5 秒定时器触发由 `105` 次骤降至 `10` 次（**-90.5%**）；时钟、麦克风电平、活动监视器与电台频谱在窗口最小化或切出时自动暂停；备忘录输入、计算器按键与控制中心滑块改为就地局部更新，输入到渲染延迟最高降低 **76%**。
- **C++17 原生宿主缓存与 WebView2 最小化挂起**：内嵌资源查找升级为 `O(1)` 哈希表与 `Cache-Control: public, max-age=31536000, immutable` 不可变强缓存（焦点切换资源请求减少 **98.4%**）；主窗口最小化自动调用 WebView2 `TrySuspend` 与 `LOW` 内存目标并挂起遥测线程；双向剪贴板改用 Windows 原生 `AddClipboardFormatListener` 零线程事件监听，公网桥接复用持久化 WinHTTP 会话。
- **实测 60fps 锁帧表现**：20 项端到端基准场景总掉帧（`>33.3ms`）由 `490` 降至 `51`（**-89.6%**），窗口拖拽、缩放、程序坞悬停放大、控制中心展开、备忘录/文本编辑打字与活动监视器滚动均稳锁 **60fps（0 掉帧）**。

### 9. Mac 仿真编程开发环境与 AI 编程 Agent（v15.0.0 新增）
- **高保真 macOS 全栈开发工具链与终端 Pro 升级（`src/dev-env.js` / `src/terminal.js`）**：完整仿真 Apple Silicon（`arm64`）工程日常——内置 `xcode-select`、`arch`、Homebrew（`/opt/homebrew`、`brew doctor/install/list`）、`nvm` / Node.js / `npm test`（Vitest）/ `npm run dev &`（Vite）、Python `uv venv` / `source .venv/bin/activate` / `pip` / `pytest` / `python3 -c`、真实 Git 仓库分支工作流（`git status/switch/diff/add/commit/log/worktree`）、`vim` / `nano` 终端模态代码编辑器、`ssh-keygen -t ed25519`、`chmod 600`、`xattr -d com.apple.quarantine`、`gh`、`lsof -i`、`curl | jq`、`tmux`、`docker compose` 与 `ollama` 本地模型；终端支持双行 **Powerlevel10k / Starship / Oh My Zsh** 提示符主题、`⌘D` 垂直分屏、Tab 路径/子命令补全、灰色幽灵历史建议、`!!` 与 `2>&1` POSIX 重定向，以及可随时拉开的 **Dev 检查器**（`Git / 端口 / MCP / 上下文` 四标签工程侧栏）。
- **四大终端 AI 编程 Agent + MCP 协议生态（`src/dev-agents.js`）**：在真实项目根目录直接启动 **`claude`（Claude Code）**、**`codex`（OpenAI Codex CLI）**、**`gemini`（Google Gemini CLI）** 与 **`aider`（Aider Git Pair）** 沉浸式 TUI；支持 `Shift+Tab` 切换只读 **Plan 模式**、`/init` 生成 `CLAUDE.md`、`@file` 与 `/slash` 自动补全菜单、红绿 **Unified Diff 审阅与权限审批栏**（允许本次 / 自动允许编辑 / 拒绝）、`claude mcp add/list` 外部工具注册，以及 `git diff | gemini -p` Unix 管道代码审查；课堂与实战内 100% 离线确定性本地引擎驱动，自由桌面可一键配置接入真实 OpenAI / DeepSeek / 本地 Ollama 等兼容接口。
- **代码 ↔ 测试 ↔ Safari `localhost:5173` Auto-HMR ↔ 活动监视器四端闭环**：在终端用 `npm run dev &` 拉起本地 Vite 开发服后，可在 Safari 访问 `http://localhost:5173` 实时联调并内置折扣验算互动面板；无论是用 `vim` 手改源码还是在 Claude Code 批准 Diff 写入，都会毫秒级触发 Safari **Vite Auto-HMR** 热更新并联动 Vitest 变绿，同时在 **活动监视器** 中实时映射 `node (vite :5173)` 与 `claude` 等真实 PID 进程（支持图形化一键停止释放端口，关闭分屏/标签页/终端窗口时自动发送 SIGHUP 零残留清理）。
- **第 20–21 章开发者与 AI 编程课程（`src/dev-lessons.js`）**：新增 **第 20 章「Mac 编程开发环境搭建与工程实战」**（8 课，L177–L184）与 **第 21 章「AI 编程 Agent 与终端智能体实战」**（8 课，L185–L192），共计 **16 课 105 步**、**3 场开发者独立实战**（#19–#21）、**8 道 Windows→Mac 开发环境对照** 与 **10 组终端/Agent 快捷键**，全程在 60fps 锁帧与零空闲定时器下流畅运行。

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/dev-terminal-pro.png" alt="Mac 开发终端 Pro 双分屏与 Dev 检查器" />
      <p align="center"><strong>Mac 开发终端 Pro + Dev 检查器</strong> — Powerlevel10k 双分屏、<code>npm run dev</code> / <code>lsof</code> / <code>jq</code> / Vitest 与 Git 检查器</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/dev-ai-agents-hmr.png" alt="Claude Code 审批栏、Safari Auto-HMR 与活动监视器闭环" />
      <p align="center"><strong>AI 编程 Agent + Auto-HMR 闭环</strong> — Claude Code Diff 审批栏、Safari <code>localhost:5173</code> 热更新与活动监视器实时 PID</p>
    </td>
  </tr>
</table>

---

## 21 章完整课程地图

<details>
<summary><strong>点击展开全部 21 章（192 节课 · 1,422 步）与 21 场独立实战清单</strong></summary>

### 互动实操课程（192 课）

| 章节 | 主题 | 课数 |
|---|---|---:|
| 01 | 先认路（红黄绿窗口、应用退出、菜单栏、聚焦） | 4 课 |
| 02 | 把文件放对地方（空格预览、回车改名、访达搬家、废纸篓） | 6 课 |
| 03 | 像在 Mac 上工作（备忘录、Safari、左右分屏、空间、截屏、日历） | 10 课 |
| 04 | 独立完成挑战（综合实操上手） | 2 课 |
| 05 | 进阶实操（商店安装、压缩包、程序坞定制、小组件） | 9 课 |
| 06 | 设备互联与文件管理（隔空投送、iPhone 镜像、时间机器、快捷键） | 9 课 |
| 07 | 日常排障与效率（强制退出、终端、活动监视器、快捷指令） | 8 课 |
| 08 | 中文输入与多窗口实战（拼音输入、台前调度、邮件草稿与附件） | 12 课 |
| 09 | 时间安排与待办（多日历、重复日程、提醒清单与横幅） | 5 课 |
| 10 | 定制自己的 Mac（墙纸、强调色、液态玻璃、触发角与菜单栏） | 3 课 |
| 11 | 照片与 PDF 工作坊（裁剪旋转、PDF 拆合、快速操作、打印） | 12 课 |
| 12 | 多窗口与文件整理（边缘平铺、叠放、合并文件夹、会话恢复） | 13 课 |
| 13 | 笔记、输入与剪贴板（核对清单、表格、文本替换、剪贴板历史、双链） | 10 课 |
| 14 | Safari 浏览与整理（标签页组、固定网页、离线阅读、无痕与下载） | 10 课 |
| 15 | 访达搜索与批量整理（多条件搜索、智能文件夹、批量改名、SMB 共享） | 15 课 |
| 16 | 文稿与键盘工作坊（DOCX/RTF、字体标尺、文件锁定、自定义系统快捷键） | 14 课 |
| 17 | 设置与控制中心（设置搜索、蓝牙耳机、独立音轨、Wi-Fi、缩放/夜览、电池、专注与通知） | 16 课 |
| 18 | 进阶工具与系统安全（终端管道与别名、活动监视器取样、储存空间、隐私与 Gatekeeper、登录项、计算器编程器与数学笔记） | 10 课 |
| 19 | 联网服务与 Apple 智能（天气、网页应用、Siri 控桌面、写作工具、地图路线、音乐电台、资讯与 RSS、AI 设置） | 8 课 |
| 20 | Mac 编程开发环境搭建与工程实战（Homebrew/arm64、nvm/Vite、uv/pytest、Git/vim、SSH/chmod/xattr、lsof/jq、p10k/分屏/Dev 面板、tmux/Docker/Ollama） | 8 课 |
| 21 | AI 编程 Agent 与终端智能体实战（Claude Code、Plan 模式与 @file、Diff 审批闭环、MCP 生态、Codex CLI、Gemini CLI 管道审查、Aider Git 结对、多 Agent 与 worktree） | 8 课 |

### 独立实战（21 场）

1. 两份车票，一份原件　2. 晚点通知　3. 把木屋带回家　4. 给日落做张封面  
5. 整理下载文件夹　6. 做一张出发看板　7. 给小满的迷你手册　8. 出发前的双窗口工作台  
9. 摄影师的出门清单　10. 没有信号的周末　11. 给照片挑两张主角　12. 交一份能改的行程单  
13. 登上安静车厢　14. 在咖啡店临时办公　15. 系统体检与空间清理　16. 命令行与全能计算工作流  
17. 智能出行与资讯筹备　18. 打造你的专属智能工作台　19. 搭建全栈开发环境并打通本地预览  
20. AI 驱动修复折扣 Bug 并分支提交　21. MCP 扩展、Python 排障与端口冲突清理

</details>

---

## Windows 键位映射

练习室自动将常用 Mac 修饰键映射为 Windows 顺手按键，同时在界面上标注真实 Mac 符号，帮你平滑建立跨平台肌肉记忆：

| Mac 快捷键 | 练习室（Windows 键盘） | 功能 |
|---|---|---|
| `⌘ Command` | `Ctrl` | 核心命令修饰键（`⌘C/V/W/Q/N/T/F/S/P/I/O`） |
| `⌥ Option` | `Alt` | 辅助修饰键（`⌥⌘V` 移动文件、`⌥⌘H` 隐藏其他） |
| `⌘ 空格` | `Ctrl + 空格` 或 `F4` | 打开聚焦搜索（输入法冲突时推荐 `F4`） |
| `Siri` | `Alt + 空格` 或 `F6` | 唤醒 Siri 与 Apple 智能面板 |
| `Control + ↑` | `F3` | 打开调度中心（Mission Control） |
| `⌘ F3` / 五指张开 | `F11` | 显示桌面 |
| `⌘ Delete` | `Ctrl + Backspace` | 将所选文件移到废纸篓 |
| `Return` | `Enter` | 访达中重命名所选文件（`Ctrl + O` 打开） |
| `Space` | `空格键` | 快速查看（Quick Look）预览或收起 |
| — | `F10` | 切换 Windows 宿主沉浸全屏模式 |

---

## 下载与快速开始

1. 前往 [**Releases 页面**](https://github.com/Hukerr/macdeck/releases/latest) 直接下载单文件 `MacDeck.exe`（约 `9.66 MB`，免解压、免安装，双击即可运行）。
2. 系统要求：**Windows 10 / 11（64 位 x64）** + **Microsoft Edge WebView2 运行时**（Win11 及大多数 Win10 已自带）。
3. 首次运行若 Windows SmartScreen 弹出“未知发布者”提示，点击 **更多信息 → 仍要运行** 即可（本地自编译，无商业签名证书）。
4. 后续升级可直接在程序内打开 **系统设置 → 通用 → 软件更新** 检查并一键更新，旧版练习进度与自由桌面自动延续。

```text
版本：v15.0.0 (Windows x64)
EXE 大小：10,128,896 bytes (9.66 MiB)
SHA-256：ACB165EECA5EF8AA3BEA8A9ED7438CBC8EDCDA0A4E038AB7E5265F62C41638D5
```

---

## 从源码编译

本项目无前端构建工具链、无 npm 打包依赖，直接由 Python 脚本将 `src/` 全量静态资源编译嵌入原生 C++17 WebView2 宿主：

### 环境要求
- Windows 10 / 11 x64
- Python 3.10+
- Visual Studio Build Tools（含 x64 C++ 工具链与 Windows 10/11 SDK）
- 首次构建会自动拉取并校验指定 SHA-256 的 `Microsoft.Web.WebView2 1.0.3537.50` SDK

### 一键编译

```powershell
python -B -X utf8 .\host\build.py
```

编译完成后会在项目根目录生成单文件 `MacDeck.exe`。

### 目录结构

```text
.
├── host/
│   ├── main.cpp           # Win32 + WebView2 原生宿主、资源映射、DPI 缩放、截屏
│   ├── live-bridge.h      # C++17 异步公网桥接（HTTP/ICMP/DNS/WHOIS/测速与 SSRF 防护）
│   ├── telemetry.h        # 按需开启的 Windows 本机只读硬件遥测与双向剪贴板桥接
│   ├── updater.h          # 原生 WinHTTP GitHub Releases 检查、SHA-256 校验与原子更新
│   ├── browser.h          # 独立 Profile 在线 WebView2 浏览标签页与键位转发
│   ├── web-downloads.h    # 在线浏览下载拦截与沙盒管理
│   ├── build.py           # 单文件静态链接与资源打包构建脚本
│   └── app.ico            # 应用程序图标
├── src/
│   ├── index.html         # 模拟桌面主入口（102 JS / 27 CSS / 素材共 228 文件）
│   ├── core.js / shell.js # 窗口管理、命令路由、快捷键与存储协同
│   ├── updater.js         # 「软件更新」前端状态机与系统设置界面
│   ├── dev-env.js / dev-agents.js / dev-lessons.js                     # v15.0 仿真全栈开发环境、4 大 AI 编程 Agent 与第 20-21 章课程
│   ├── siri-ai.js / maps.js / radio.js / news-rss.js                   # v14.1 Siri 与写作工具、地图、音乐电台与资讯 RSS
│   ├── live-services.js / weather.js / webapps.js / live-tools.js      # v14 实时联网、天气、网页应用与真机遥测
│   ├── terminal.js / activity.js / system-security.js / calculator.js  # v13 进阶工具与系统安全
│   ├── class.js / *-lessons.js / connected-lessons.js / challenges.js  # 192 节互动课与 21 场实战
│   ├── system-controls.js / devices.js / networks.js / display.js / focus-modes.js
│   ├── pdf-engine.js / word-documents.js / rtf.js / printing.js / archives.js
│   └── assets/            # 图标、壁纸、示例照片、示例 PDF、PDF.js 离线组件
└── docs/screenshots/      # README 高清展示截图
```

---

## 隐私说明与模拟边界

- **本地数据存储**：练习进度、自由桌面状态与导入媒体均保存在本机 `%LOCALAPPDATA%\MacPracticeRoom`（`localStorage` + `IndexedDB`），从旧版升级到 `MacDeck.exe` 自动无缝继承数据，不上传任何个人数据。
- **按需联网与 SSRF 防护**：实时联网仿真、本机硬件遥测、双向剪贴板同步均为显式按需授权（旧版升级默认保持关闭，软件更新绝不在后台自动联网）；所有 C++ 公网桥接请求严格阻止内网、回环及保留 IP 跳转；进入「Mac 课堂」与「独立实战」后自动暂停一切实时联网、遥测与剪贴板桥接。
- **沙盒安全边界**：蓝牙、Wi-Fi、个人热点、电源低电量、夜览/原彩、iPhone 镜像、隔空投送、邮件与信息等均作用于练习环境，不会修改你的真实 Windows 系统设置；本机硬件遥测严格为**只读**采集；音频试听使用本机扬声器，麦克风电平为程序模拟。
- **文档兼容性边界**：DOCX 支持常用文字格式、基础表格、部分内嵌 PNG/JPEG 与 HTTPS 链接；复杂版式、批注、嵌入对象以及 RTF 中的插图与链接在编辑后重新导出时可能丢失。

---

## 第三方素材与开源许可

练习照片、Lucide 图标、拼音词表、PDF.js（`pdfjs-dist`）离线渲染组件及 Microsoft WebView2 SDK 的完整许可声明已随程序内嵌，详见 [src/license.txt](src/license.txt)（或在程序内打开 **系统设置 → 关于本机 → 素材与许可** 查看）。
