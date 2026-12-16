"use strict";

// Chapter 20 (index 19) & Chapter 21 (index 20): Mac Developer Environment & AI Coding Agents
const devChapters = [
  "Mac 编程开发环境搭建与工程实战",
  "AI 编程 Agent 与终端智能体实战"
];

const devLessons = [
  // ==================== Chapter 20 (index 19): #177 .. #184 ====================
  [19, "Homebrew、Xcode 命令行工具与 Apple Silicon 架构", "terminal",
    "新拿到 Apple Silicon Mac，第一步不是四处找安装包，而是备齐命令行工具、确认 arm64 架构，并用 Homebrew 装好趁手的开发工具。", [
      ["open:terminal", "按 F4 打开聚焦，搜索「终端」并回车打开。", "spot"],
      ["devCmd:xcode-select", "输入 xcode-select -p 并回车，检查 Xcode Command Line Tools 路径（真机首次可运行 xcode-select --install）。", ".prompt-input", "macOS 上的 git、clang、make 等基础编译工具都依赖 Xcode Command Line Tools。"],
      ["devCmd:arch", "输入 arch 并回车，确认当前终端运行在 Apple Silicon 原生 arm64 架构。", ".prompt-input", "M 系列芯片原生终端返回 arm64；仅在兼容旧 Intel 二进制时才需通过 arch -x86_64 切换 Rosetta。"],
      ["devCmd:brew-doctor", "输入 brew doctor 并回车，给 Homebrew 包管理器做一次环境自检。", ".prompt-input"],
      ["devCmd:brew-install", "输入 brew install fzf 并回车（也可安装 tree 或 jq），体验一行命令安装开源开发工具。", ".prompt-input", "Apple Silicon Mac 上 Homebrew 统一安装到 /opt/homebrew，与系统自带目录干净隔离。"],
      ["devCmd:brew-list", "输入 brew list 并回车，核对本机通过 Homebrew 管理的命令行工具清单。", ".prompt-input"],
      ["devCmd:source-rc", "输入 source ~/.zshrc 并回车，立即重载 PATH 与 Zsh 配置（可顺手敲 which jq 查看 /opt/homebrew/bin 优先级）。", ".prompt-input", "在 ~/.zshrc 中把 /opt/homebrew/bin 排在 $PATH 最前面，才能优先调用 Homebrew 新版工具。"]
    ],
    "Xcode 命令行工具提供基础编译器，arch 确认原生 arm64 架构，Homebrew 把开发包整洁装在 /opt/homebrew，再由 ~/.zshrc 的 PATH 统一调度。"],

  [19, "Node.js / nvm、Vite 本地开发服与 Safari 实时预览", "safari",
    "多项目切换 Node 版本、跑单测复现 Bug、拉起 Vite 本地开发服并在浏览器实时预览，是前端与全栈开发的日常闭环。", [
      ["open:terminal", "按 F4 打开聚焦，搜索「终端」并回车打开。", "spot"],
      ["cd", "输入 cd ~/projects/macdeck-web 并回车，进入预置的 Vite 前端工程目录。", ".prompt-input", "波浪号 ~ 代表个人主目录 /Users/guest，输入 ~/proj 后按 Tab 可自动补全路径。"],
      ["devCmd:nvm-list", "输入 nvm ls 并回车，查看本机通过 nvm 管理的所有 Node.js 版本。", ".prompt-input"],
      ["devCmd:nvm-use", "输入 nvm use 20 并回车（或切回 22），体验按项目快速切换 Node 运行时。", ".prompt-input", "团队项目常用根目录 .nvmrc 锁定版本号，配合 nvm use 一键对齐开发与构建环境。"],
      ["devCmd:npm-test", "输入 npm test 并回车，运行测试套件并观察 calculateDiscount 的红灯失败报告。", ".prompt-input", "工程排障的第一原则是先让测试稳定复现红灯，再定位修改，最后以全绿验收。"],
      ["devCmd:npm-dev", "输入 npm run dev & 并回车，在后台启动监听 :5173 端口的 Vite 本地开发服务器。", ".prompt-input", "命令末尾的 & 表示后台运行，终端会立刻归还提示符以便继续执行后续命令。"],
      ["devLocalhost:5173", "输入 open http://localhost:5173 并回车（或在 Safari 地址栏输入 localhost:5173），实时预览本地开发页面。", ".prompt-input", "open 是 macOS 专属利器，传入网址即可直接唤起默认浏览器访问本地开发服务。"]
    ],
    "nvm 解决多项目 Node 版本冲突，npm test 帮助精准复现问题，npm run dev & 配合 open http://localhost:5173 打通了终端到 Safari 的实时联调闭环。"],

  [19, "Python uv / venv 虚拟环境与 pytest 自动化测试", "terminal",
    "切忌往 macOS 系统自带 Python 直接装全局包。用现代工具 uv 创建项目隔离环境，再用 pytest 读懂失败测试报告。", [
      ["open:terminal", "按 F4 打开聚焦，搜索「终端」并回车打开。", "spot"],
      ["cd", "输入 cd ~/projects/py-api 并回车，进入预置的 Python 微服务仓库。", ".prompt-input"],
      ["devCmd:uv-venv", "输入 uv venv 并回车（或 python3 -m venv .venv），在项目目录内创建独立的 .venv 虚拟环境。", ".prompt-input", "uv 是 Rust 编写的超快 Python 环境与包管理工具，毫秒级即可创建隔离环境。"],
      ["devCmd:venv-activate", "输入 source .venv/bin/activate 并回车，激活虚拟环境并留意提示符出现 (.venv) 标识。", ".prompt-input", "macOS / Linux 激活路径为 .venv/bin/activate，与 Windows 的 .venv\\Scripts\\activate 不同。"],
      ["devCmd:pip-list", "输入 pip list 并回车，检查当前隔离环境中已安装的依赖包与版本。", ".prompt-input"],
      ["devCmd:pytest-run", "输入 pytest 并回车，运行自动化测试并查看失败用例的期望值与实际值。", ".prompt-input", "先记下失败断言细节，后面的 AI Agent 实战课会用终端智能体自动修复并跑绿它。"]
    ],
    "在 Mac 上写 Python 始终坚持「一项目一隔离环境」：uv venv 建环境、source .venv/bin/activate 激活、pytest 跑验证，退出时输入 deactivate 即可。"],

  [19, "Git 工程分支流与终端 vim 真实改代码", "text",
    "定位到折扣算法 Bug 后，先从 main 切出独立特性分支，直接在终端用 vim 改码，再完成 diff 复核与规范提交。", [
      ["devGit:status", "终端已为你进入 ~/projects/macdeck-web。先输入 git status 并回车，确认当前在 main 分支且工作区干净。", ".prompt-input"],
      ["devGit:switch", "输入 git switch -c feat/fix-discount 并回车，新建并切换到特性分支再动手改代码。", ".prompt-input", "现代 Git 推荐用 git switch -c 替代旧式 git checkout -b，语义更清晰不易误操作。"],
      ["devEditor", "输入 vim src/utils.js 并回车（也可用 nano src/utils.js），在终端编辑器里打开源码。", ".prompt-input"],
      ["devEditor", "按 i 进入插入模式，将 return price - percent; 改为 return Math.round(price * (1 - percent / 100) * 100) / 100;，再按 Esc 输 :wq 回车保存（或点底栏「保存 :wq」）。", ".dev-editor-tui", "不用怕困在 vim 里：按 Esc 回 NORMAL 模式，输 :wq 保存退出，输 :q! 放弃修改退出。"],
      ["devGit:diff", "输入 git diff 并回车，以红绿对照逐行检查刚修改的代码差异。", ".prompt-input"],
      ["devGit:add", "输入 git add . 并回车，将确认无误的改动加入暂存区。", ".prompt-input"],
      ["devGit:commit", "输入 git commit -m \"fix: 修复折扣计算逻辑\" 并回车，写下清晰的提交信息。", ".prompt-input"],
      ["devGit:log", "输入 git log --oneline 并回车，核对新提交已落在特性分支提交历史的顶部。", ".prompt-input"]
    ],
    "从 git switch -c 建分支、终端 vim 改码、git diff 自查，到 add / commit / log 留痕，你已走通完整的终端 Git 工程流。"],

  [19, "SSH 密钥配置、执行权限 chmod 与隔离属性 xattr", "settings",
    "推代码免输密码、收紧私钥权限、放行浏览器下载的命令行二进制，以及用 gh 直连 GitHub，都在这一课一次掌握。", [
      ["open:terminal", "按 F4 打开聚焦，搜索「终端」并回车打开。", "spot"],
      ["devCmd:ssh-keygen", "输入 ssh-keygen -t ed25519 并回车，生成高强度 Ed25519 现代 SSH 密钥对。", ".prompt-input", "Ed25519 密钥短小安全且验证极快，是 GitHub / GitLab 官方首选算法。"],
      ["shellPbcopy", "输入 cat ~/.ssh/id_ed25519.pub | pbcopy 并回车，把公钥内容一键拷贝进系统剪贴板。", ".prompt-input", "用管道交给 pbcopy 比鼠标拖选更准确，不会误带多余空格或折行。"],
      ["devCmd:chmod", "输入 chmod 600 ~/.ssh/id_ed25519 并回车，将私钥权限收紧为仅本人可读写。", ".prompt-input", "OpenSSH 会严格检查私钥权限，权限过宽（如 644）会直接报错拒绝建立连接。"],
      ["devCmd:xattr", "输入 xattr -d com.apple.quarantine ~/projects/macdeck-web/scripts/deploy.sh 并回车（可先用 xattr -l 查看隔离标记），解除下载脚本的隔离拦截。", ".prompt-input", "从网页下载的命令行工具或脚本常带有 com.apple.quarantine 标记，确认来源可信后可用 xattr -d 清除。"],
      ["devCmd:gh", "输入 gh pr status 并回车（或 gh auth status），体验 GitHub CLI 在终端查看 Pull Request 状态。", ".prompt-input"]
    ],
    "Ed25519 + pbcopy 配公钥、chmod 600 守私钥权限、xattr 处理下载隔离、gh 管理仓库与 PR，这是 Mac 远程开发的必备组合拳。"],

  [19, "端口排查 lsof、curl + jq 接口联调与活动监视器联控", "activity",
    "本地服务报端口被占用，或者想快速验证 JSON 接口返回？用 lsof、curl | jq 与活动监视器把端口与进程彻底摸透。", [
      ["devCmd:npm-dev", "终端已定位到 ~/projects/macdeck-web。先输入 npm run dev & 并回车，拉起监听 :5173 的本地服务。", ".prompt-input"],
      ["devCmd:lsof", "输入 lsof -i :5173 并回车，查出占用 5173 端口的进程名称与 PID。", ".prompt-input", "遇到 EADDRINUSE 端口冲突时，macOS 上最快查占用进程的方法就是 lsof -i :端口号。"],
      ["devCmd:jq", "输入 curl -s http://localhost:5173/api/health | jq 并回车，通过管道用 jq 高亮解析接口 JSON。", ".prompt-input", "curl 发起本地接口请求，管道 | 将 JSON 直接交给 jq 格式化或按字段提取。"],
      ["open:activity", "按 F4 打开聚焦，搜索「活动监视器」并回车打开。", "spot"],
      ["process", "在活动监视器的进程列表里找到并点选监听 :5173 的 node / vite 开发进程。", ".act-row[data-proc^='dev']", "留意开发进程旁显示的监听端口标签，点选即可查看它的内存、线程与端口详情。"],
      ["devCmd:kill", "点击工具栏停止图标退出该开发进程（或切回终端输入 kill 对应PID），立即释放 :5173 端口。", "stopApp", "既可以在活动监视器图形化结束，也可以在终端执行 kill <PID> 释放端口。"],
      ["devCmd:lsof", "切回终端再次运行 lsof -i :5173，确认端口已干净释放、无残留监听。", ".prompt-input"]
    ],
    "lsof -i :端口 查元凶，curl | jq 联调接口，再结合 kill 或活动监视器精准收尾，从此不再被残留端口卡住开发节奏。"],

  [19, "Zsh 开发者生产力：Prompt 主题、分屏、Ctrl+R 与 Dev 面板", "terminal",
    "把终端打造成趁手的工程驾驶舱：换上带 Git 状态的 Prompt 主题、善用补全与分屏，再拉开右侧 Dev 面板随时掌控上下文。", [
      ["devTerm:theme", "终端已打开 ~/projects/macdeck-web。点标题栏的 Prompt 主题按钮，切换到 Powerlevel10k（或 Starship）主题，观察 Git 分支与 Node 胶囊。", "termThemeMenu", "现代 Zsh 提示符把当前目录、Git 分支、脏状态和运行时版本直接呈现在命令行左侧。"],
      ["devTerm", "在命令行输入 git st 后按 Tab 触发交互补全列表（或敲 npm 后按 → 接受灰色幽灵历史建议）。", ".prompt-input", "Tab 负责命令与文件路径补全，→ 方向键可一键采纳光标后的幽灵建议。"],
      ["devTerm:split", "按 Ctrl + D（真机 ⌘D）或点标题栏分屏按钮，把当前终端垂直拆分为左右双窗格。", "termSplitV", "左边跑开发服看实时日志，右边敲 git / curl，不用在多个窗口间来回切换。"],
      ["devTerm:reverse-search", "按 Ctrl + R 唤出历史命令反向搜索栏，输入 git 检索历史命令后按回车或 Esc。", "termSearch", "记不清之前敲过的长命令时，Ctrl + R 模糊检索比反复按 ↑ 箭头高效得多。"],
      ["devTerm:inspector", "点终端标题栏右侧的 Dev 面板按钮（或按 Ctrl + Alt + I），展开 Git / Ports / MCP / Context 工程侧栏。", "termInspectorToggle"],
      ["devGit:status", "在终端里运行 git status 并回车，对照右侧 Dev 面板中的分支与文件改动状态。", ".prompt-input"]
    ],
    "Prompt 主题提供即时状态感知，Tab 与幽灵建议减少敲键，⌘D 分屏与 Ctrl + R 历史检索让终端操作行云流水，Dev 面板则汇总全部工程上下文。"],

  [19, "tmux 持久会话、Docker 容器与 Ollama 本地模型环境", "terminal",
    "跑长任务怕关窗中断？需要本地数据库容器或离线跑开源编程模型？一次上手 tmux、Docker Compose 与 Ollama。", [
      ["devCmd:tmux", "终端已进入 ~/projects/macdeck-web。先输入 tmux new -s dev 并回车，创建一个名为 dev 的持久后台终端会话。", ".prompt-input", "tmux 让你关闭窗口或断开远程连接后任务依旧运行，随时用 tmux attach -t dev 接回。"],
      ["devCmd:tmux", "输入 tmux ls 并回车，确认名为 dev 的会话已经在后台列表中就绪。", ".prompt-input"],
      ["devCmd:docker-ps", "输入 docker ps -a 并回车，查看本机全部 Docker 容器（含尚未启动的 postgres:16-alpine）。", ".prompt-input", "Mac 开发常用 OrbStack 或 Docker Desktop 运行轻量 Linux 容器。"],
      ["devCmd:docker-up", "输入 docker compose up -d 并回车，在后台一键拉起项目依赖的本地服务栈。", ".prompt-input", "-d 表示后台守护运行（detached），不会占住当前终端输出窗口。"],
      ["devCmd:docker-ps", "再次输入 docker ps 并回车，确认容器状态已经切换为 Up 运行中。", ".prompt-input"],
      ["devCmd:ollama-list", "输入 ollama list 并回车，查看 Apple Silicon 统一内存上已就绪的本地开源编程模型。", ".prompt-input", "Apple Silicon 的大带宽统一内存非常适合本地流畅运行 7B–14B 开源代码模型。"],
      ["devCmd:ollama-run", "输入 ollama run qwen2.5-coder:7b \"解释 git rebase 与 merge 的区别\" 并回车，体验本机离线模型推理。", ".prompt-input"]
    ],
    "tmux 守护持久任务，Docker Compose 一键编排依赖服务，Ollama 则把开源编程模型搬上 Apple Silicon 统一内存，离线也能随时辅助编码。"],

  // ==================== Chapter 21 (index 20): #185 .. #192 ====================
  [20, "初识 Claude Code：启动终端 Agent、/init 与 /status", "shortcuts",
    "告别来回复制粘贴代码到网页聊天框。在仓库根目录启动 Claude Code，用 /init 生成项目记忆，并掌握常用会话指令。", [
      ["agentStart:claude", "终端已位于 ~/projects/macdeck-web。输入 claude 并回车，启动 Claude Code 终端交互界面。", ".prompt-input", "建议始终在 Git 仓库根目录启动 claude，让 Agent 能完整理解目录结构与构建脚本。"],
      ["agentSlash:/init", "在 Claude Code 输入框输入 /init 并回车（也可点快捷胶囊 /init），自动扫描项目生成 CLAUDE.md。", ".agent-input", "CLAUDE.md 是写给 AI 的工程入职手册，记录架构约定、测试命令与代码风格。"],
      ["agentSlash:/status", "输入 /status 并回车，检查当前模型、工作目录、权限模式与上下文窗口状态。", ".agent-input"],
      ["agentSlash:/cost", "输入 /cost 并回车（也可试 /help），查看本轮会话的 Token 消耗与缓存统计。", ".agent-input", "关注 /cost 能帮你判断何时需要 /compact 或 /clear，避免无谓消耗长上下文 Token。"],
      ["agentSlash:/exit", "输入 /exit 并回车（也可直接输入 exit 或点右上角 /exit 按钮），安全退出会话返回 Zsh 终端。", ".agent-input", "除 /exit 外，直接输入普通 exit 或点击输入框上方快捷胶囊也能快速执行常用指令。"],
      ["devGit:status", "回到 Zsh 后输入 git status 并回车，确认刚才 /init 生成的 CLAUDE.md 已真实写入工作区。", ".prompt-input"]
    ],
    "在项目根目录启动 claude，用 /init 沉淀 CLAUDE.md 团队记忆，借 /status 与 /cost 掌握状态与成本，这就是终端 AI 编程的第一步。"],

  [20, "Plan 模式与 @file 精准上下文：先思考再改码", "shortcuts",
    "让 AI 直接大改陌生代码容易跑偏。先按 Shift + Tab 进入只读 Plan 模式，再用 @file 精准喂入源码，先审方案再动手。", [
      ["agentStart:claude", "终端已定位到 ~/projects/macdeck-web。输入 claude 并回车进入 Claude Code。", ".prompt-input"],
      ["agentPlan:plan-mode", "按 Shift + Tab（或点击左下角权限模式按钮），切换到只读的 Plan 规划模式。", "agentCycleMode", "Plan 模式下 Agent 只允许读文件与分析根因，绝不会擅自改动任何源码。"],
      ["agentPlan:context-file", "输入 @src/utils.js 分析 calculateDiscount 的折扣计算 Bug 并回车，用 @file 精准指定目标文件。", ".agent-input", "用 @文件路径 显式提供上下文，能让 Agent 直奔主题，大幅节省检索轮次与 Token。"],
      ["agentSlash:/permissions", "阅读完只读工具调用与修复计划后，输入 /permissions 并回车（或按 Shift + Tab），熟悉 default 与 acceptEdits 权限策略。", ".agent-input"],
      ["agentSlash:/diff", "输入 /diff 并回车，确认处于 Plan 规划阶段时工作区代码依然一字未改。", ".agent-input"],
      ["agentSlash:/exit", "输入 /exit 并回车退出会话（也可直接输入 exit 或点右上角 /exit），准备在下一课正式审批补丁并跑通测试。", ".agent-input", "平时也可随时点击输入框上方的快捷胶囊快速运行 /diff、/status 等斜杠命令。"]
    ],
    "「Plan 模式 + @file 精准上下文」是高质量 AI 编程的核心习惯：先对齐修改思路与边界，再放开写权限，返工率直线下降。"],

  [20, "审阅 Unified Diff、权限审批与 npm test 闭环验证", "shortcuts",
    "这一次走通真正的 AI 闭环改码：先看红灯测试，再审阅红绿 Unified Diff 并亲自审批写入，最后用 npm test 验证全绿。", [
      ["devCmd:npm-test", "终端已位于 ~/projects/macdeck-web。先输入 npm test 并回车，确认 calculateDiscount 测试当前处于红灯失败状态。", ".prompt-input"],
      ["agentStart:claude", "输入 claude 并回车启动 Claude Code（保持默认 default 逐次审批模式）。", ".prompt-input"],
      ["agentEdit:diff-shown", "输入 修复 src/utils.js 中的 calculateDiscount 折扣计算 Bug 并回车（也可点「修复折扣 Bug」快捷胶囊），等待展示红绿 Unified Diff 与审批栏。", ".agent-input", "也可直接点击输入框上方「修复折扣 Bug」快捷胶囊发起修复；高阶开发者都会仔细核对红删绿增的 Unified Diff。"],
      ["agentEdit:approved", "确认公式已改为百分比折扣后，按 y（或点审批栏「允许本次」）批准写入真实文件。", ".agent-approve-btn.yes", "按 y/1 仅允许本次，按 a/2 本会话自动允许编辑，按 n/3 拒绝本次修改。"],
      ["agentSlash:/exit", "看到补丁应用与验证结果后，输入 /exit（或直接输入 exit）回到 Zsh 终端。", ".agent-input", "输入 /exit、普通 exit 或点击右上角 /exit 按钮都可安全退出回到 Zsh 提示符。"],
      ["agentTestPass:macdeck-web", "在 Zsh 终端再次运行 npm test 并回车，亲眼确认全部用例从 FAIL 真正变成 PASS！", ".prompt-input"],
      ["devGit:diff", "输入 git diff 并回车，在原生 Git 工具里做最后一次改动复核。", ".prompt-input"]
    ],
    "红灯复现 → Agent 分析 → 审阅 Unified Diff → 审批落盘 → 绿灯验收，人机协同的工程闭环既高效又安全可控。"],

  [20, "MCP 服务器生态：claude mcp 注册与外部工具调用", "store",
    "除了读写本地文件，AI Agent 还能通过 MCP 开放协议连接 GitHub、浏览器、数据库等外部工具。来亲手注册并调用一次 MCP。", [
      ["agentMcp:list", "终端已就位。先输入 claude mcp list 并回车，查看已预置的 MCP 服务器（filesystem、git）。", ".prompt-input", "MCP（Model Context Protocol）把外部服务抽象为标准工具接口，一套服务可复用于多个 Agent。"],
      ["agentMcp:add", "输入 claude mcp add github 并回车，为 Claude Code 挂载 GitHub MCP 服务器。", ".prompt-input"],
      ["agentStart:claude", "输入 claude 并回车进入交互界面，加载刚注册的 MCP 工具。", ".prompt-input"],
      ["agentSlash:/mcp", "输入 /mcp 并回车，检查当前已连接的 MCP 服务器清单与可用外部工具。", ".agent-input"],
      ["agentMcp:call", "点击 MCP 面板里的调用按钮，或输入「用 github MCP 查看仓库 PR 列表」并回车，观察结构化返回卡片。", ".agent-input", "每次 MCP 工具调用都会清晰记录参数与返回结果，方便随时审计。"],
      ["agentSlash:/exit", "输入 /exit 并回车退出会话（也可在终端右侧 Dev 面板的 MCP 标签快速开关服务器）。", ".agent-input"]
    ],
    "通过 claude mcp list / add 管理生态扩展，在会话中用 /mcp 核对并调用外部工具，让终端 Agent 的能力无缝延伸到整个研发链条。"],

  [20, "OpenAI Codex CLI：阅读 AGENTS.md、审批模式与 codex exec", "terminal",
    "认识 OpenAI 官方终端智能体 Codex CLI：既能用 codex exec 嵌入自动化脚本，也能在隔离沙箱里读 AGENTS.md 并安全改码。", [
      ["agentStart:codex", "终端已进入 ~/projects/macdeck-web。先输入 codex exec \"检查 src/utils.js 折扣计算逻辑\" 并回车，体验非交互式自动化执行。", ".prompt-input", "codex exec 跑完即退出并输出结构化结果，非常适合接入 CI/CD 与定时巡检脚本。"],
      ["agentStart:codex", "接着输入 codex 并回车，启动 OpenAI Codex CLI 交互式沙箱终端。", ".prompt-input"],
      ["agentSlash:/init", "输入 /init 并回车，自动扫描项目生成 Codex 约定的 AGENTS.md 工程规范文件。", ".agent-input", "AGENTS.md 为 Codex 提供目录结构、测试命令与代码约束，类似 Claude 的 CLAUDE.md。"],
      ["agentSlash:/permissions", "输入 /permissions suggest 并回车，确认 Codex 处于逐次审批（suggest）模式与 workspace-write 沙箱（也可用 Shift + Tab 观察三档策略后切回 suggest）。", ".agent-input", "Codex 提供只读、suggest（逐次审批）与 auto-edit 三级策略；保持 suggest 模式才能在下一步审阅 Diff 后再放行写入。"],
      ["agentEdit:diff-shown", "输入 修复 src/utils.js 的 calculateDiscount 折扣计算 并回车，查看 Codex 生成的代码补丁预览。", ".agent-input", "若刚才把策略切到了只读或 auto-edit，请先输入 /permissions suggest 切回逐次审批再发送指令。"],
      ["agentEdit:approved", "核对补丁后按 y（或点击审批按钮）批准应用修改，观察真实文件更新与测试反馈。", ".agent-approve-btn.yes"],
      ["agentSlash:/exit", "输入 /exit 并回车退出 Codex CLI。", ".agent-input"]
    ],
    "Codex CLI 兼顾无头自动化（codex exec）与交互沙箱（codex），用 AGENTS.md 统一工程上下文、用审批策略守住写入边界。"],

  [20, "Google Gemini CLI 与管道代码审查", "terminal",
    "把 Unix 管道哲学与 AI 结合起来：用 git diff | gemini -p 做实时无头代码审查，再进入交互模式熟悉 GEMINI.md 与 /tools。", [
      ["devGit:diff", "终端已进入 ~/projects/macdeck-web（已为你准备一处待审查改动）。先运行 git diff 并回车，看看本次代码差异。", ".prompt-input"],
      ["agentStart:gemini", "输入 git diff | gemini -p \"审查本次改动\" 并回车，用 Unix 管道把实时 Diff 喂给 Gemini CLI 做无头代码审查。", ".prompt-input", "标准输入管道 | 搭配无头参数 -p，可以把 AI 审查直接写进 Git pre-push Hook 或快捷别名。"],
      ["agentStart:gemini", "接着输入 gemini 并回车，启动 Google Gemini CLI 交互式界面。", ".prompt-input"],
      ["agentSlash:/init", "输入 /init 并回车，在项目根目录生成 GEMINI.md 工程上下文文档。", ".agent-input", "CLAUDE.md、AGENTS.md、GEMINI.md 分别对应三大主流终端 Agent，团队可放在仓库根目录协同维护。"],
      ["agentSlash:/tools", "输入 /tools 并回车（也可顺手运行 /mcp），查看 Gemini CLI 当前启用的内置与外部工具。", ".agent-input"],
      ["agentSlash:/exit", "输入 /exit 并回车退出 Gemini CLI。", ".agent-input"]
    ],
    "git diff | gemini -p 把 AI 变成标准的 Unix 过滤器，交互模式下再用 GEMINI.md 与 /tools 管理上下文和扩展能力。"],

  [20, "Aider Git 结对编程与自动提交", "terminal",
    "喜欢小步快跑、每改一步都自动留一条干净 Git 提交？在 Python 项目里体验经典开源结对工具 Aider。", [
      ["devCmd:pytest-run", "终端已位于 ~/projects/py-api。先输入 pytest 并回车，复现 Python 接口逻辑的失败测试。", ".prompt-input"],
      ["agentStart:aider", "输入 aider app/main.py --message \"修复接口逻辑与测试 Bug\" 并回车，让 Aider 结对改码并自动生成规范提交。", ".prompt-input", "Aider 专注「Git 原生结对」：每次应用补丁都会自动生成语义化提交，出错可随时 git revert。"],
      ["devGit:log", "输入 git log --oneline 并回车，检查 Aider 刚自动创建的提交记录与短哈希。", ".prompt-input"],
      ["agentTestPass:py-api", "输入 pytest 并回车，验证 Aider 修改 app/main.py 后全部 Python 测试已通过变绿！", ".prompt-input"],
      ["devGit:status", "输入 git status 并回车，确认自动提交后工作区保持整洁无未追踪脏改动。", ".prompt-input"],
      ["devGit:diff", "输入 git diff HEAD~1 并回车（或 git diff），复核上一次自动提交的具体行级改动。", ".prompt-input"]
    ],
    "Aider 把 AI 修改与 Git 自动提交合二为一，配合 pytest 回归与 git log / diff 复核，每一步都清晰可追溯、随时可回滚。"],

  [20, "多 Agent 工程最佳实践：/compact、git worktree 与模型配置", "settings",
    "同时指挥多个 Agent 并行开发如何避免文件打架？长会话上下文爆了怎么办？最后了解如何在自由桌面接入实网与本地模型。", [
      ["devGit:worktree", "终端已位于 ~/projects/macdeck-web。输入 git worktree add ../macdeck-feat -b feat/agent-lab 并回车，建一棵独立工作树隔离并行开发。", ".prompt-input", "git worktree 共享同一仓库历史但各自独立目录，多个 Agent 并行改码互不覆盖。"],
      ["agentStart:claude", "输入 claude 并回车启动 Claude Code，演练长上下文治理。", ".prompt-input"],
      ["agentSlash:/compact", "输入 /compact 并回车，压缩历史上下文并观察底栏上下文占用百分比明显下降。", ".agent-input", "上下文过长会导致响应变慢、注意力分散；阶段性任务结束后及时 /compact 效果立竿见影。"],
      ["agentSlash:/exit", "输入 /exit 并回车退出 Claude Code。", ".agent-input"],
      ["open:settings", "点程序坞里的灰色齿轮，打开「系统设置」，查看如何配置自由桌面的 AI 模型服务商。", "dock:settings"],
      ["page:siri", "在左侧栏点击「Apple 智能与 Siri」，浏览服务商预设与 API 密钥本地隔离说明。", "page:siri"],
      ["siriPref:aiProvider", "点「本地 Ollama」（或 OpenAI / DeepSeek 预设）了解配置方式；课堂模式始终离线沙箱隔离，回自由桌面开启实时联网即可实网增强。", "siriPreset:ollama", "API 密钥仅存在本机浏览器存储中，绝不写入任何课程或工作区快照。"]
    ],
    "用 git worktree 隔离多 Agent 并行工作区，用 /compact 保持上下文清爽，在自由桌面按需接入本地 Ollama 或云端模型——你已完整掌握现代 Mac AI 工程工作流！"]
];

// Challenges 19..21 (appended to challenges[18..20]; lesson field is 0-based index)
const devChallenges = [
  {
    title: "搭建全栈开发环境并打通本地预览",
    app: "terminal",
    lesson: 177,
    brief: "为一台全新 Apple Silicon Mac 完成全栈开发初始化：装齐 Homebrew 工具、生成 SSH 密钥，并打通 Vite 本地服到 Safari 的实时预览。",
    goals: [
      ["用 Homebrew 安装至少一个新工具（如 fzf 或 tree），并生成 ~/.ssh/id_ed25519 密钥对。", "打开终端运行 brew install fzf（或 tree），再运行 ssh-keygen -t ed25519。"],
      ["在 ~/projects/macdeck-web 后台启动监听 :5173 的本地开发服务。", "在终端运行 cd ~/projects/macdeck-web，再运行 npm run dev & 后台启动开发服。"],
      ["在 Safari 中打开 http://localhost:5173 预览运行中的开发页面。", "在终端直接运行 open http://localhost:5173，或在 Safari 地址栏访问 localhost:5173。"]
    ],
    check() {
      const env = data?.devEnv;
      const baseBrew = ["git", "zsh", "jq", "curl", "node", "ripgrep", "fd", "gh"];
      const installed = env?.brew?.installed || [];
      const brewAdded = installed.some(pkg => !baseBrew.includes(pkg));
      const hasSsh = !!(typeof devReadFile === "function"
        ? (devReadFile("/Users/guest/.ssh/id_ed25519.pub") || devReadFile("/Users/guest/.ssh/id_ed25519"))
        : (env?.fs?.["/Users/guest/.ssh/id_ed25519.pub"] || env?.fs?.["/Users/guest/.ssh/id_ed25519"]));
      const procs = typeof devActiveProcesses === "function" ? devActiveProcesses() : [];
      const port5173 = procs.some(p => Number(p.port) === 5173);
      const sigs = training?.targets?.devSignals || {};
      const safariLocal = [...wins.values()].some(w => {
        if (w.app !== "safari" || w.hidden || w.min) return false;
        const cur = typeof safariPage === "function" ? String(safariPage(w.state) || "") : "";
        if (cur.startsWith("local~5173")) return true;
        return Array.isArray(w.state?.tabs) && w.state.tabs.some(tb => {
          const site = typeof tabSite === "function" ? String(tabSite(tb) || "") : String(tb?.site || "");
          return site.startsWith("local~5173");
        });
      });
      return [
        brewAdded && hasSsh,
        port5173,
        port5173 && (safariLocal || !!sigs["devLocalhost:5173"])
      ];
    },
    end: "你的 Mac 全栈开发环境已一次性就绪：Homebrew 工具链、Ed25519 SSH 密钥与 Vite ↔ Safari 实时预览闭环全部跑通。"
  },
  {
    title: "AI 驱动修复折扣 Bug 并分支提交",
    app: "shortcuts",
    lesson: 186,
    brief: "macdeck-web 的折扣测试正在亮红灯！在特性分支里借助 Claude Code（或终端编辑器）生成项目记忆、修复源码并规范提交。",
    goals: [
      ["在 ~/projects/macdeck-web 切出非 main 特性分支，并生成 CLAUDE.md（或 AGENTS.md）。", "在 ~/projects/macdeck-web 运行 git switch -c feat/fix-discount，再启动 claude 运行 /init 生成 CLAUDE.md。"],
      ["修复 src/utils.js 中的 calculateDiscount 逻辑，并运行 npm test 让测试全绿通过。", "在 claude 输入「修复 src/utils.js 的 calculateDiscount Bug」并按 y 批准，或用 vim 修改后在终端执行 npm test。"],
      ["将改动提交到当前特性分支。", "确认测试通过后，在终端运行 git add . 与 git commit -m \"fix: 修复折扣计算\"。"]
    ],
    check() {
      const repo = data?.devEnv?.git?.repos?.["/Users/guest/projects/macdeck-web"];
      const onFeatureBranch = !!(repo?.branch && repo.branch !== "main" && repo.branch !== "master");
      const read = p => (typeof devReadFile === "function" ? devReadFile(p) : data?.devEnv?.fs?.[p]?.content ?? data?.devEnv?.fs?.[p]);
      const hasDoc = !!(read("/Users/guest/projects/macdeck-web/CLAUDE.md")
        || read("/Users/guest/projects/macdeck-web/AGENTS.md")
        || read("/Users/guest/projects/macdeck-web/GEMINI.md"));
      const src = String(read("/Users/guest/projects/macdeck-web/src/utils.js") || "");
      const sigs = training?.targets?.devSignals || {};
      const codeFixed = _devLessons.isMacdeckDiscountFixed(src);
      const testsPassed = !!sigs["agentTestPass:macdeck-web"] && codeFixed;
      const commitCount = Array.isArray(repo?.commits) ? repo.commits.length : Object.keys(repo?.commits || {}).length;
      const committed = onFeatureBranch && (commitCount >= 3 || !!sigs["devGit:commit"]);
      return [
        onFeatureBranch && hasDoc,
        testsPassed,
        committed && codeFixed
      ];
    },
    end: "特性分支隔离、CLAUDE.md 记忆沉淀、AI Diff 审批修绿单测与规范 Git 提交一气呵成，这就是现代终端 AI 工程的标准工作流。"
  },
  {
    title: "MCP 扩展、Python 排障与端口冲突清理",
    app: "activity",
    lesson: 187,
    brief: "模拟上线前综合救急：挂载新的 MCP 服务器、修复 py-api 的自动化测试，再把预置占用 :5173 的残留进程干净清理。",
    goals: [
      ["为 Claude Code 注册一个新的 MCP 服务器（如 github 或 playwright）。", "在终端运行 claude mcp add github，再用 claude mcp list 核对已注册列表。"],
      ["在 ~/projects/py-api 创建 .venv 虚拟环境，并修复 app/main.py 让 pytest 全部通过。", "在 ~/projects/py-api 运行 uv venv，再用 aider app/main.py --message \"修复接口逻辑\"（或用 claude / vim 修复）后运行 pytest 验证。"],
      ["查出并终止预置占用 :5173 的开发进程，释放端口。", "运行 lsof -i :5173 找到 PID 并执行 kill <PID>，或打开活动监视器选中监听 :5173 的开发进程点击停止。"]
    ],
    check() {
      const env = data?.devEnv;
      const servers = env?.mcp?.servers || {};
      const mcpAdded = Object.keys(servers).some(k => !["filesystem", "git"].includes(k));
      const pyRoot = "/Users/guest/projects/py-api";
      const hasVenv = !!(env?.python?.venvs?.[pyRoot]
        || env?.python?.venvs?.[pyRoot + "/.venv"]
        || (typeof devStat === "function" && devStat(pyRoot + "/.venv"))
        || env?.fs?.[pyRoot + "/.venv"]);
      const sigs = training?.targets?.devSignals || {};
      const pyPass = !!sigs["agentTestPass:py-api"] || _devLessons.isPyApiFixed();
      const procs = typeof devActiveProcesses === "function" ? devActiveProcesses() : [];
      const portFree = !procs.some(p => Number(p.port) === 5173);
      return [
        mcpAdded,
        hasVenv && pyPass,
        portFree
      ];
    },
    end: "MCP 工具扩展、Python 虚拟环境排障与端口冲突清理全部一次过关！你已经可以自信驾驭 Mac 全栈与 AI 智能体开发环境。"
  }
];

// 8 Windows-to-Mac developer comparisons (pushed to windowsGuide[40..47], total 48)
// Hard guardrails verified: zero forbidden terms, verified assets/*.png only, concise for 816x550 zero overflow.
const devWindowsGuide = [
  {
    task: "安装开发包与命令行工具",
    keywords: "winget choco scoop 包管理 brew homebrew xcode arm64",
    windows: "winget / Chocolatey",
    mac: "Homebrew（brew install）",
    here: "终端运行 brew install fzf",
    app: "terminal",
    lesson: 177,
    story: "在 Apple Silicon Mac 上用 Homebrew 安装开源命令行工具，默认会安装到哪个目录以与系统文件隔离？",
    choices: ["/opt/homebrew", "C:\\Program Files", "~/Desktop"],
    correct: 0,
    why: "Apple Silicon Mac 上 Homebrew 统一安装到 /opt/homebrew，在 ~/.zshrc 将 /opt/homebrew/bin 排在 PATH 前面即可优先调用。"
  },
  {
    task: "管理 Node 版本与本地预览",
    keywords: "nvm-windows nodejs vite localhost 浏览器 预览",
    windows: "nvm-windows、start 网址",
    mac: "nvm + open http://localhost",
    here: "npm run dev & 后 open 网址",
    app: "safari",
    lesson: 178,
    story: "后台启动监听 :5173 的 Vite 本地服务后，想从终端直接唤起默认浏览器预览页面，Mac 专属命令是？",
    choices: ["open http://localhost:5173", "mkdir localhost", "cat localhost:5173"],
    correct: 0,
    why: "open 是 macOS 实用命令，传入本地网址即可直接用默认浏览器打开，传入点号 open . 则在访达打开当前目录。"
  },
  {
    task: "激活 Python 虚拟环境",
    keywords: "python venv Scripts activate uv pip pytest 隔离环境",
    windows: ".venv\\Scripts\\activate",
    mac: "source .venv/bin/activate",
    here: "uv venv 后 source 激活",
    app: "terminal",
    lesson: 179,
    story: "在 Mac 项目里用 uv venv 建好 .venv 后，应该运行哪条命令激活这个虚拟环境？",
    choices: [".venv\\Scripts\\activate", "source .venv/bin/activate", "brew doctor"],
    correct: 1,
    why: "macOS 遵循 Unix 目录结构，虚拟环境激活脚本位于 .venv/bin/activate，需通过 source 在当前 Zsh 会话里生效。"
  },
  {
    task: "终端内快速改代码并保存",
    keywords: "notepad vim nano 编辑器 保存 退出 wq git",
    windows: "notepad / PowerShell 编辑器",
    mac: "vim / nano（内置终端编辑器）",
    here: "vim 改完按 Esc 输 :wq",
    app: "text",
    lesson: 180,
    story: "在终端用 vim 改完 src/utils.js 的代码，想保存修改并安全退出回到命令行，应该怎么做？",
    choices: ["按 Esc，再输入 :wq 并回车", "直接输入 :q!", "连续敲三次空格"],
    correct: 0,
    why: "Esc 从插入模式回到普通模式，:wq 表示写入文件并退出；若放弃本次改动直接退出，则输入 :q!。"
  },
  {
    task: "SSH 私钥权限与解除隔离",
    keywords: "ssh-keygen icacls 解除锁定 chmod xattr quarantine 公钥",
    windows: "文件属性解除锁定 / icacls",
    mac: "chmod 600、xattr -d",
    here: "终端运行 chmod 与 xattr",
    app: "settings",
    lesson: 181,
    story: "生成 ~/.ssh/id_ed25519 私钥后，为防止 OpenSSH 因权限过宽报错拒绝连接，应设为哪组权限？",
    choices: ["chmod 777", "chmod 600", "chmod 000"],
    correct: 1,
    why: "600 表示仅当前用户可读写、其他用户无权访问；从网上下载的命令行工具则可用 xattr -d com.apple.quarantine 解除隔离。"
  },
  {
    task: "排查端口占用与结束进程",
    keywords: "netstat taskkill 端口冲突 lsof kill 活动监视器 PID",
    windows: "netstat -ano + taskkill",
    mac: "lsof -i :端口 + kill PID",
    here: "终端 lsof / kill 或活动监视器",
    app: "activity",
    lesson: 182,
    story: "启动本地服务提示 5173 端口已被占用，在 Mac 终端最快找出占用进程 PID 的命令是？",
    choices: ["lsof -i :5173", "pwd :5173", "arch 5173"],
    correct: 0,
    why: "lsof -i :端口号 会直接列出占用进程名与 PID，随后用 kill <PID> 或在活动监视器点停止即可释放端口。"
  },
  {
    task: "终端 AI 编程与只读规划",
    keywords: "claude code codex gemini aider ai 编程 agent diff plan",
    windows: "IDE 侧栏问答 / Copilot",
    mac: "Claude Code / Codex / Gemini CLI",
    here: "终端输入 claude 后 Shift+Tab",
    app: "shortcuts",
    lesson: 186,
    story: "在 Claude Code 里想先让 AI 只读分析代码、列出修复方案而不改任何文件，应该先切到哪种模式？",
    choices: ["Plan 只读规划模式", "直接清空仓库", "关闭终端窗口"],
    correct: 0,
    why: "按 Shift + Tab 切到 Plan 模式，再用 @文件路径 精准注入上下文，确认方案无误后再切回审批模式修改代码最稳妥。"
  },
  {
    task: "MCP 扩展与多 Agent 并行",
    keywords: "mcp server worktree 多分支 compact 上下文 ollama",
    windows: "手动复制多份仓库目录",
    mac: "claude mcp + git worktree",
    here: "claude mcp add / git worktree",
    app: "store",
    lesson: 188,
    story: "同时运行两个终端 Agent 在同一仓库开发不同特性，为避免互相覆盖未提交改动，推荐使用哪条 Git 命令？",
    choices: ["git worktree add", "rm -rf .git", "git status"],
    correct: 0,
    why: "git worktree 为新分支创建独立工作目录并共享仓库对象库，每个 Agent 各占一棵工作树，开发提交互不干扰。"
  }
];

if (typeof windowsGuide !== "undefined") windowsGuide.push(...devWindowsGuide);

// 10 developer & AI Agent shortcuts (appended to shortcuts[158..167], total 168)
const devShortcuts = [
  ["终端 · 垂直分屏 / 水平分屏", "⌘ D / ⇧ ⌘ D", "Ctrl + D / Ctrl + Shift + D（终端）"],
  ["终端 · 展开或收起 Dev 工程面板", "⌥ ⌘ I", "Ctrl + Alt + I（终端）"],
  ["终端 · 接受幽灵建议 / 触发补全", "→ / Tab", "→ / Tab（终端）"],
  ["终端 · 中断命令或流式输出", "⌃ C", "Ctrl + C（终端 / Agent）"],
  ["终端 · 跳到行首 / 行尾", "⌃ A / ⌃ E", "Ctrl + A / Ctrl + E（终端）"],
  ["终端 · 清除行首 / 清屏", "⌃ U / ⌃ L", "Ctrl + U / Ctrl + L（终端）"],
  ["vim · 返回普通模式 / 保存退出", "Esc 后 :wq", "Esc 后输入 :wq 回车（vim）"],
  ["nano · 保存文件 / 退出编辑器", "⌃ O / ⌃ X", "Ctrl + O / Ctrl + X（nano）"],
  ["AI Agent · 切换 Plan / 审批模式", "⇧ Tab", "Shift + Tab（Claude / Codex）"],
  ["AI Agent · 快速批准或拒绝 Diff", "y / a / n", "y 允许一次 / a 自动允许 / n 拒绝"]
];

// Brand-new search terms merged into windowsTerms (0-based lesson indices 176..191; zero overlap with legacy keys)
const devWindowsTerms = {
  "homebrew": [176], "brew": [176], "winget": [176], "chocolatey": [176], "xcode": [176], "arm64": [176], "zsh": [176, 182],
  "node": [177], "nodejs": [177], "nvm": [177], "npm": [177, 186], "vite": [177], "localhost": [177, 181],
  "python": [178, 190], "venv": [178], "uv": [178], "pip": [178], "pytest": [178, 190],
  "git": [179, 190, 191], "vim": [179], "nano": [179], "分支": [179, 191], "worktree": [191],
  "ssh": [180], "chmod": [180], "xattr": [180], "密钥": [180],
  "lsof": [181], "netstat": [181], "taskkill": [181], "端口": [181], "curl": [181], "jq": [181],
  "p10k": [182], "starship": [182], "终端分屏": [182],
  "tmux": [183], "docker": [183], "容器": [183], "本地模型": [183, 191],
  "claude": [184, 185, 186, 187, 191], "claudecode": [184, 185, 186, 187, 191],
  "agent": [184, 185, 186, 187, 188, 189, 190, 191],
  "plan模式": [185], "diff": [179, 186, 188, 189],
  "mcp": [187, 189], "codex": [188], "agents.md": [188],
  "gemini": [189], "代码审查": [189], "aider": [190], "结对编程": [190],
  "compact": [191], "上下文": [185, 191]
};

const _devLessons = (() => {
  const WEB_ROOT = "/Users/guest/projects/macdeck-web";
  const PY_ROOT = "/Users/guest/projects/py-api";
  const DIRTY_UTILS_PATCH = [
    "export function calculateDiscount(price, percent) {",
    "  if (price < 0 || percent < 0 || percent > 100) {",
    "    throw new RangeError(\"Invalid price or discount percent\");",
    "  }",
    "  return Math.round(price * (1 - percent / 100) * 100) / 100;",
    "}",
    "",
    "export function formatPrice(amount) {",
    "  return `¥${Number(amount).toFixed(2)}`;",
    "}",
    "",
    "export function slugify(text) {",
    "  return String(text || \"\").trim().toLowerCase().replace(/[^a-z0-9]+/g, \"-\").replace(/^-|-$/g, \"\");",
    "}",
    ""
  ].join("\n");

  function safeEnsureEnv() {
    if (typeof ensureDevEnv === "function") return ensureDevEnv();
    return data?.devEnv || null;
  }

  function safeResetProject(name) {
    if (typeof devResetProject === "function") {
      try { devResetProject(name); } catch { /* ignore */ }
    }
  }

  function killPort(port) {
    if (typeof devActiveProcesses !== "function" || typeof devKillProcess !== "function") return;
    for (const p of devActiveProcesses()) {
      if (Number(p.port) === Number(port)) {
        try { devKillProcess(p.pid, true); } catch { /* ignore */ }
      }
    }
  }

  function removeDevFile(absPath) {
    if (typeof devRemove === "function") {
      try { devRemove(absPath, true); } catch { /* ignore */ }
    }
    const fsMap = data?.devEnv?.fs;
    if (fsMap && Object.prototype.hasOwnProperty.call(fsMap, absPath)) {
      delete fsMap[absPath];
    }
  }

  function openTerminalAt(cwd) {
    if (typeof launch !== "function") return null;
    const hist = Array.isArray(data?.shellHistory) ? [...data.shellHistory] : [];
    const session = {
      cwd,
      prevCwd: cwd,
      lines: [],
      history: hist,
      cursor: hist.length,
      draft: "",
      savedDraft: "",
      env: {},
      lastStatus: 0,
      searching: false,
      searchQuery: "",
      searchIndex: 0,
      _proInit: true
    };
    const w = launch("terminal", { sessions: [session], current: 0 });
    if (w && typeof readyPrompt === "function") {
      setTimeout(() => {
        if (front === w && w.el?.isConnected) readyPrompt(w);
      }, 0);
    }
    return w;
  }

  function startPortServer(port, cwd) {
    const procs = typeof devActiveProcesses === "function" ? devActiveProcesses() : [];
    if (procs.some(p => Number(p.port) === Number(port))) return;
    if (typeof devRunCommand === "function") {
      const dummy = { cwd: cwd || WEB_ROOT, lines: [], env: {}, lastStatus: 0 };
      try {
        if (Number(port) === 5173) {
          devRunCommand(dummy, null, "npm", ["run", "dev"], "", false, { background: true });
          return;
        }
        if (Number(port) === 8000) {
          devRunCommand(dummy, null, "python3", ["-m", "http.server", "8000"], "", false, { background: true });
          return;
        }
      } catch { /* fall through */ }
    }
    if (typeof devRegisterProcess === "function") {
      devRegisterProcess({
        id: `dev-vite-${port}`,
        name: Number(port) === 5173 ? "node (vite)" : "python3 (http.server)",
        cmdline: Number(port) === 5173 ? "node ./node_modules/.bin/vite --port 5173" : `python3 -m http.server ${port}`,
        port: Number(port),
        cwd: cwd || WEB_ROOT,
        glyph: "code",
        tone: "#646cff"
      });
    }
  }

  function lastShellCmd() {
    const hist = data?.shellHistory;
    return Array.isArray(hist) && hist.length ? String(hist[hist.length - 1] || "").trim() : "";
  }

  function activeTerminalPane(w) {
    if (!w || w.app !== "terminal") return null;
    const t = w.state?.sessions?.[w.state.current];
    if (!t) return null;
    if (Array.isArray(t.panes) && t.panes.length) {
      return t.panes[t.activePane || 0] || t.panes[0];
    }
    return t;
  }

  function isMacdeckDiscountFixed(src) {
    if (!src) return false;
    const fnMatch = src.match(/function\s+calculateDiscount[\s\S]*?\n\}/);
    const body = fnMatch ? fnMatch[0] : src;
    if (/return\s+price\s*-\s*percent\s*;/.test(body)) return false;
    return body.includes("100") && (body.includes("*") || body.includes("/"));
  }

  function isPyApiFixed() {
    const src = typeof devReadFile === "function"
      ? devReadFile(PY_ROOT + "/app/main.py")
      : (data?.devEnv?.fs?.[PY_ROOT + "/app/main.py"]?.content ?? data?.devEnv?.fs?.[PY_ROOT + "/app/main.py"]);
    if (!src) return false;
    const text = String(src);
    // Initial seeded py-api bug uses `limit + requests` and `requests > limit`
    return !text.includes("limit + requests") && !text.includes("requests > limit") && text.includes("limit - requests");
  }

  function prepareForChallenge(challengeIndex) {
    const env = safeEnsureEnv();
    if (challengeIndex === 18) {
      // Challenge 19: Full-stack init + localhost:5173 preview
      safeResetProject("macdeck-web");
      killPort(5173);
      removeDevFile("/Users/guest/.ssh/id_ed25519");
      removeDevFile("/Users/guest/.ssh/id_ed25519.pub");
      if (Array.isArray(env?.brew?.installed)) {
        env.brew.installed = env.brew.installed.filter(p => p !== "fzf" && p !== "tree");
      }
      return;
    }
    if (challengeIndex === 19) {
      // Challenge 20: Claude Code bugfix + test pass + feature branch commit
      safeResetProject("macdeck-web");
      removeDevFile(WEB_ROOT + "/CLAUDE.md");
      removeDevFile(WEB_ROOT + "/AGENTS.md");
      if (env?.agents) env.agents.permissionMode = "default";
      openTerminalAt(WEB_ROOT);
      return;
    }
    if (challengeIndex === 20) {
      // Challenge 21: MCP add + Python venv/pytest fix + kill pre-started :5173 conflict
      safeResetProject("py-api");
      if (env?.mcp?.servers?.github) delete env.mcp.servers.github;
      if (env?.python) {
        env.python.activeVenv = null;
        if (env.python.venvs) {
          delete env.python.venvs[PY_ROOT];
          delete env.python.venvs[PY_ROOT + "/.venv"];
        }
      }
      removeDevFile(PY_ROOT + "/.venv");
      startPortServer(5173, WEB_ROOT);
      openTerminalAt(PY_ROOT);
    }
  }

  function prepareForLesson(index) {
    const lesson = lessons[index];
    if (!lesson || (lesson[0] !== 19 && lesson[0] !== 20)) return;
    const prevRestoring = training ? training.restoring : false;
    if (training) training.restoring = true;
    try {
      const env = safeEnsureEnv();
      if (typeof challengeActive === "function" && challengeActive()) {
        prepareForChallenge(training.challenge);
        return;
      }
      const title = lesson[1];
      switch (title) {
        case "Homebrew、Xcode 命令行工具与 Apple Silicon 架构":
          if (Array.isArray(env?.brew?.installed)) {
            env.brew.installed = env.brew.installed.filter(p => p !== "fzf" && p !== "tree");
          }
          break;
        case "Node.js / nvm、Vite 本地开发服与 Safari 实时预览":
          safeResetProject("macdeck-web");
          killPort(5173);
          break;
        case "Python uv / venv 虚拟环境与 pytest 自动化测试":
          safeResetProject("py-api");
          if (env?.python) {
            env.python.activeVenv = null;
            if (env.python.venvs) {
              delete env.python.venvs[PY_ROOT];
              delete env.python.venvs[PY_ROOT + "/.venv"];
            }
          }
          removeDevFile(PY_ROOT + "/.venv");
          break;
        case "Git 工程分支流与终端 vim 真实改代码":
          safeResetProject("macdeck-web");
          openTerminalAt(WEB_ROOT);
          break;
        case "SSH 密钥配置、执行权限 chmod 与隔离属性 xattr":
          removeDevFile("/Users/guest/.ssh/id_ed25519");
          removeDevFile("/Users/guest/.ssh/id_ed25519.pub");
          break;
        case "端口排查 lsof、curl + jq 接口联调与活动监视器联控":
          safeResetProject("macdeck-web");
          killPort(5173);
          openTerminalAt(WEB_ROOT);
          break;
        case "Zsh 开发者生产力：Prompt 主题、分屏、Ctrl+R 与 Dev 面板":
          safeResetProject("macdeck-web");
          if (data?.prefs) data.prefs.terminalPromptTheme = "default";
          data.shellHistory = ["git status", "npm run dev &", "lsof -i :5173"];
          openTerminalAt(WEB_ROOT);
          break;
        case "tmux 持久会话、Docker 容器与 Ollama 本地模型环境":
          if (env?.tmux?.sessions?.dev) delete env.tmux.sessions.dev;
          if (Array.isArray(env?.docker?.containers)) {
            for (const c of env.docker.containers) {
              if (c.status && String(c.status).startsWith("Up")) c.status = "Exited (0) 2 hours ago";
            }
          }
          openTerminalAt(WEB_ROOT);
          break;
        case "初识 Claude Code：启动终端 Agent、/init 与 /status":
          safeResetProject("macdeck-web");
          removeDevFile(WEB_ROOT + "/CLAUDE.md");
          if (env?.agents) env.agents.permissionMode = "default";
          openTerminalAt(WEB_ROOT);
          break;
        case "Plan 模式与 @file 精准上下文：先思考再改码":
          safeResetProject("macdeck-web");
          if (env?.agents) env.agents.permissionMode = "default";
          openTerminalAt(WEB_ROOT);
          break;
        case "审阅 Unified Diff、权限审批与 npm test 闭环验证":
          safeResetProject("macdeck-web");
          if (env?.agents) env.agents.permissionMode = "default";
          openTerminalAt(WEB_ROOT);
          break;
        case "MCP 服务器生态：claude mcp 注册与外部工具调用":
          safeResetProject("macdeck-web");
          if (env?.mcp?.servers?.github) delete env.mcp.servers.github;
          openTerminalAt(WEB_ROOT);
          break;
        case "OpenAI Codex CLI：阅读 AGENTS.md、审批模式与 codex exec":
          safeResetProject("macdeck-web");
          removeDevFile(WEB_ROOT + "/AGENTS.md");
          if (env?.agents) env.agents.permissionMode = "default";
          openTerminalAt(WEB_ROOT);
          break;
        case "Google Gemini CLI 与管道代码审查":
          safeResetProject("macdeck-web");
          removeDevFile(WEB_ROOT + "/GEMINI.md");
          if (typeof devWriteFile === "function") {
            devWriteFile(WEB_ROOT + "/src/utils.js", WEB_ROOT, DIRTY_UTILS_PATCH, false);
          }
          openTerminalAt(WEB_ROOT);
          break;
        case "Aider Git 结对编程与自动提交":
          safeResetProject("py-api");
          openTerminalAt(PY_ROOT);
          break;
        case "多 Agent 工程最佳实践：/compact、git worktree 与模型配置":
          safeResetProject("macdeck-web");
          if (env?.agents) env.agents.permissionMode = "default";
          openTerminalAt(WEB_ROOT);
          break;
        default:
          break;
      }
    } finally {
      if (training) training.restoring = prevRestoring;
    }
  }

  return {
    WEB_ROOT,
    PY_ROOT,
    safeEnsureEnv,
    startPortServer,
    lastShellCmd,
    activeTerminalPane,
    isMacdeckDiscountFixed,
    isPyApiFixed,
    prepareForLesson
  };
})();

function prepareDevLesson(index) {
  _devLessons.prepareForLesson(index);
}

function validDevStep(event, value, context, steps) {
  if (!training || !lessons[training.index]) return true;
  const { index, step } = training;
  const title = lessons[index][1];
  const lastCmd = _devLessons.lastShellCmd();
  const lastLower = lastCmd.toLowerCase();

  // #178 & #179: verify cd enters the requested project directory
  if (event === "cd") {
    const targetPath = String(value || "");
    if (title.includes("Node.js") && !targetPath.includes("macdeck-web")) {
      toast("请输入 cd ~/projects/macdeck-web 并回车，进入前端示例项目。");
      return false;
    }
    if (title.includes("Python") && !targetPath.includes("py-api")) {
      toast("请输入 cd ~/projects/py-api 并回车，进入 Python 示例项目。");
      return false;
    }
  }

  // #180: vim/nano open vs save
  if (event === "devEditor") {
    if (step === 2) return value === "vim-open" || value === "nano-open";
    if (step === 3) return value === "vim-save" || value === "nano-save";
  }

  // #181: pbcopy should copy the generated SSH public key
  if (event === "shellPbcopy" && title.includes("SSH")) {
    const clipText = String(value || "");
    if (!clipText.includes("ssh-") && !lastLower.includes("id_ed25519")) {
      toast("请输入 cat ~/.ssh/id_ed25519.pub | pbcopy 并回车，把 SSH 公钥拷进剪贴板。");
      return false;
    }
  }

  // #182: lsof / curl+jq / Activity Monitor dev process / kill / verify port freed
  if (title.includes("lsof")) {
    if (event === "devCmd" && value === "jq" && lastLower && !lastLower.includes("curl") && !lastLower.includes("jq")) {
      toast("请运行 curl -s http://localhost:5173/api/health | jq 并回车。");
      return false;
    }
    if (event === "process") {
      const idStr = String(value || "").toLowerCase();
      const procs = typeof devActiveProcesses === "function" ? devActiveProcesses() : [];
      const isDevProc = idStr.startsWith("dev") || idStr.includes("vite") || idStr.includes("node") || idStr.includes("5173")
        || procs.some(p => String(p.id).toLowerCase() === idStr);
      if (!isDevProc) {
        toast("请在进程列表里点选监听 :5173 的 node / vite 开发进程。");
        return false;
      }
    }
    if (event === "devCmd" && value === "lsof" && step === 6) {
      const procs = typeof devActiveProcesses === "function" ? devActiveProcesses() : [];
      if (procs.some(p => Number(p.port) === 5173)) {
        toast(":5173 仍在监听中，请先结束对应开发进程再复查 lsof -i :5173。");
        return false;
      }
    }
  }

  // #183: step 2 accepts either Tab completion or ArrowRight ghost autosuggest
  if (event === "devTerm" && title.includes("Zsh") && step === 1) {
    return value === "complete" || value === "autosuggest";
  }

  // #184: tmux new vs tmux ls
  if (event === "devCmd" && value === "tmux" && title.includes("tmux")) {
    if (step === 0 && lastLower && !lastLower.includes("new")) {
      toast("先输入 tmux new -s dev 并回车，创建一个名为 dev 的持久会话。");
      return false;
    }
    if (step === 1 && lastLower && !lastLower.includes("ls") && !lastLower.includes("list")) {
      toast("请输入 tmux ls 并回车，查看正在运行的后台会话列表。");
      return false;
    }
  }

  // #189: Codex headless `codex exec` first, then interactive `codex`; Step 3 keeps Codex in `suggest` (default) mode
  if (title.includes("Codex")) {
    if (event === "agentStart" && value === "codex") {
      if (step === 0 && lastLower && !lastLower.includes("exec")) {
        toast("先输入 codex exec \"检查 src/utils.js 折扣计算逻辑\" 并回车，体验非交互自动化执行。");
        return false;
      }
      if (step === 1 && lastLower && lastLower.includes("exec")) {
        toast("请直接输入 codex 并回车，进入交互式沙箱界面。");
        return false;
      }
    }
    if (event === "agentSlash" && value === "/permissions" && step === 3) {
      const pane = _devLessons.activeTerminalPane(front);
      const tui = pane?.tui;
      const mode = tui?.permissionMode;
      const lastPrompt = Array.isArray(tui?.promptHistory) && tui.promptHistory.length
        ? String(tui.promptHistory[tui.promptHistory.length - 1] || "").trim()
        : "";
      const slashMatch = lastPrompt.match(/^\/(?:permissions|mode)(?:\s+(.*))?$/i);
      if (slashMatch) {
        const arg = (slashMatch[1] || "").trim().toLowerCase();
        if (arg === "suggest" || arg === "default") return true;
        toast("请直接输入 /permissions suggest 并回车，将 Codex 锁定为逐次审批（suggest）模式，方便下一步审阅 Diff。");
        return false;
      }
      if (mode && mode !== "default") {
        toast("继续按 Shift + Tab（或输入 /permissions suggest）切回逐次审批（suggest）模式，方便下一步审阅 Diff。");
        return false;
      }
    }
  }

  // #190: Gemini pipe `git diff | gemini -p ...` first, then interactive `gemini`
  if (event === "agentStart" && value === "gemini" && title.includes("Gemini")) {
    if (step === 1 && lastLower && !lastLower.includes("-p") && !lastLower.includes("|")) {
      toast("请用管道和无头参数运行：git diff | gemini -p \"审查本次改动\"");
      return false;
    }
    if (step === 2 && lastLower && (lastLower.includes("-p") || lastLower.includes("|"))) {
      toast("请直接输入 gemini 并回车，进入交互式界面。");
      return false;
    }
  }

  return true;
}

function devPracticeSnapshot() {
  const procs = typeof devActiveProcesses === "function" ? devActiveProcesses() : [];
  const ports = procs
    .filter(p => Number(p.port) > 0)
    .map(p => ({ port: Number(p.port), cwd: p.cwd || _devLessons.WEB_ROOT, name: p.name || "" }));
  const state = { ports };
  const termWin = front?.app === "terminal" ? front : (typeof recent === "function" ? recent("terminal") : null);
  if (termWin) {
    state.inspector = !!termWin.state.inspector;
    if (termWin.state.inspectorTab) state.inspectorTab = termWin.state.inspectorTab;
    const pane = _devLessons.activeTerminalPane(termWin);
    if (pane?.tui?.kind === "agent") {
      state.agentCli = pane.tui.cli;
    }
  }
  if (front?.app === "settings") {
    state.scroll = $(".settings-page", front.el)?.scrollTop || 0;
    state.side = $(".pref-list", front.el)?.scrollTop || 0;
  }
  if (typeof popupType !== "undefined" && popupType === "menu" && typeof pop !== "undefined" && pop) {
    if ($("[data-do^='termTheme:']", pop)) state.menuKind = "termTheme";
  }
  return state;
}

function resumeDevPractice(snapshot, task) {
  const state = snapshot && Object.prototype.hasOwnProperty.call(snapshot, "devPractice")
    ? (snapshot.devPractice || {})
    : (snapshot || {});
  _devLessons.safeEnsureEnv();

  // Restore any active dev servers (ephemeral runtime procs wiped by clearWindows on reload)
  const ports = Array.isArray(state.ports) ? state.ports : [];
  for (const item of ports) {
    if (item && Number(item.port) > 0) {
      _devLessons.startPortServer(item.port, item.cwd);
    }
  }
  // Ensure :5173 is listening when resuming localhost preview or port-troubleshooting steps
  if (task === "devLocalhost:5173" || (training && lessons[training.index]?.[1]?.includes("lsof") && training.step >= 1 && training.step <= 5)) {
    _devLessons.startPortServer(5173, _devLessons.WEB_ROOT);
  }

  // Restore Settings scroll position if open
  if (front?.app === "settings") {
    const page = $(".settings-page", front.el);
    const side = $(".pref-list", front.el);
    if (page && state.scroll) page.scrollTop = state.scroll;
    if (side && state.side) side.scrollTop = state.side;
  }

  // Restore Terminal inspector / prompt theme menu / Agent TUI focus
  const termWin = front?.app === "terminal" ? front : (typeof recent === "function" ? recent("terminal") : null);
  if (termWin) {
    if (state.inspector) termWin.state.inspector = true;
    if (state.inspectorTab) termWin.state.inspectorTab = state.inspectorTab;
    const pane = _devLessons.activeTerminalPane(termWin);
    if (pane?.tui?.kind === "agent" && typeof agentPrepareTui === "function") {
      draw(termWin);
      agentPrepareTui(termWin, pane);
    } else if (front === termWin && typeof readyPrompt === "function") {
      readyPrompt(termWin);
    }
    if (state.menuKind === "termTheme" && typeof terminalProCommand === "function") {
      const btn = $("[data-do=termThemeMenu]", termWin.el);
      if (btn) terminalProCommand("termThemeMenu", "", termWin, btn);
    }
  }
}

function devHint(event, target) {
  if (!event) return target;
  if (event.startsWith("open:")) {
    const app = event.slice(5);
    return hintTarget("dock:" + app) || target || hintTarget("spot");
  }
  if (event === "devTerm:theme") {
    return hintTarget("[data-do^='termTheme:']") || target || hintTarget("termThemeMenu") || hintTarget("dock:terminal");
  }
  if (event === "devTerm:split") {
    return target || hintTarget("termSplitV") || hintTarget("termSplitH") || hintTarget("dock:terminal");
  }
  if (event === "devTerm:reverse-search") {
    return hintTarget(".term-search-input") || target || hintTarget("termSearch") || hintTarget(".prompt-input") || hintTarget("dock:terminal");
  }
  if (event === "devTerm:inspector") {
    return target || hintTarget("termInspectorToggle") || hintTarget("dock:terminal");
  }
  if (event === "devTerm" || event.startsWith("devTerm:")) {
    return hintTarget(".term-ac-pop") || target || hintTarget(".prompt-input") || hintTarget("dock:terminal");
  }
  if (event === "devEditor" || event.startsWith("devEditor:")) {
    return hintTarget(".dev-editor-tui") || target || hintTarget(".prompt-input") || hintTarget("dock:terminal");
  }
  if (event.startsWith("devLocalhost:")) {
    return target || hintTarget(".win.safari .address") || hintTarget(".prompt-input") || hintTarget("dock:safari");
  }
  if (event === "process") {
    return hintTarget(".act-row[data-proc^='dev']") || hintTarget("[data-proc^='dev']") || target || hintTarget("dock:activity");
  }
  if (event === "devCmd:kill") {
    if (front?.app === "terminal") return hintTarget(".prompt-input") || target || hintTarget("dock:terminal");
    return hintTarget("stopApp") || target || hintTarget("dock:activity") || hintTarget("dock:terminal");
  }
  if (event === "agentPlan:plan-mode") {
    return hintTarget("agentCycleMode") || hintTarget(".agent-status-bar") || target || hintTarget(".agent-input") || hintTarget(".prompt-input");
  }
  if (event === "agentEdit:approved") {
    return hintTarget(".agent-approve-btn.yes") || hintTarget("agentApprove:once") || hintTarget(".agent-approve-bar") || target || hintTarget(".agent-input") || hintTarget(".prompt-input");
  }
  if (event === "agentMcp:call") {
    return hintTarget("[data-do^='agentMcpCall:']") || hintTarget(".agent-input") || target || hintTarget(".prompt-input");
  }
  if (event.startsWith("agentSlash:")) {
    const slash = event.slice("agentSlash:".length);
    if (slash === "/exit") return hintTarget("agentExit") || hintTarget(".agent-input") || target || hintTarget(".prompt-input");
    return hintTarget("agentSlash:" + slash) || hintTarget(".agent-input") || target || hintTarget(".prompt-input");
  }
  if (event.startsWith("agentPlan:") || event.startsWith("agentEdit:")) {
    return hintTarget(".agent-input") || target || hintTarget(".prompt-input");
  }
  if (event.startsWith("agentStart:") || event.startsWith("agentMcp:") || event.startsWith("agentTestPass:")) {
    if (front?.app !== "terminal") return hintTarget("dock:terminal") || target;
    return target || hintTarget(".prompt-input") || hintTarget("dock:terminal");
  }
  if (event.startsWith("devCmd:") || event.startsWith("devGit:") || event === "cd" || event === "shellPbcopy") {
    if (front?.app !== "terminal") return hintTarget("dock:terminal") || target;
    return target || hintTarget(".prompt-input") || hintTarget("dock:terminal");
  }
  if (event === "page:siri") {
    return target || hintTarget("page:siri") || hintTarget("dock:settings");
  }
  if (event.startsWith("siriPref:")) {
    return target || hintTarget("siriPreset:ollama") || hintTarget("page:siri") || hintTarget("dock:settings");
  }
  return target;
}
