# 更新记录 / Changelog

## 公开发布 — 2026-12-20

- **GitHub 公开仓库**：<https://github.com/545648/dsh-creative-studio>（含 `dsh.bundle` 清单、`cordis.patch.yml`、MIT License、图标与截图；topic `dsh-plugin`）。
- **GitHub Release**：`v1.4.0-beta`，附带 `dsh-creative-studio-v1.4.0-beta.zip`、`dsh-creative-studio-1.4.0-beta.tgz` 与 `SHA256SUMS.txt`。
- **awesome-dsh-plugin 投稿**：[PR #24770](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/24770)，新增 `data/plugins/545648__dsh-creative-studio.yml`（category `ui`，`icon` 与 `tarball` 指向 GitHub）。
- 说明：awesome-dsh-plugin 要求仓库创建满 1 天；本仓库创建于 2026-12-20 01:21（Asia/Shanghai），满足门槛后可被收录。PR 工作流对首次贡献者需维护者批准后运行（当前 GitHub 显示 `action_required`）。

## V1.4beta — 2026-12-19

主题：**企业级创作控制台改版 + 真实模型目录自由选择 + 思考强度自由切换**

### 新增
- **企业级深色创作控制台 UI**：顶部品牌横幅（标题、V1.4beta 徽章、企业级副标题、创造模式/完全权限胶囊、本地端口胶囊、更新公告、更新日志、刷新）；内嵌 AI 控制台（模型 / 思考强度选择 + 任务输入 + WSA 开关）；右侧创作软件矩阵与底部版本/扩展能力卡片。
- **真实模型目录接入**：客户端注入 DSH `modelDirectories` 服务，使用 `directoryFor(sessionId)` 读取当前「创作工作台」会话的模型目录；按 `groups[].models[]` 按提供商分组渲染「模型」下拉。
- **思考强度选择**：读取当前模型 `reasoning.efforts` 与 `defaultEffort`，提供「默认」+ 该模型真实 effort 选项（低 / 中 / 高 / 最高等），与模型联动。
- **即时切换**：调用 `ModelDirectory.select({ provider, model, reasoningEffort })`；成功后刷新控制台胶囊/版本卡信息并 toast 提示；模型选择失败会明确报错，不静默降级。
- **选择记忆**：模型与思考强度保存到 `localStorage`（`creative-studio.workbench.model`）；新建工作台会话自动恢复上次有效选择，刷新后自动同步当前会话真实选择。
- **模型/目录加载状态**：加载中、失败、当前模型/来源、思考强度说明与「已记忆」提示。
- **会话自愈**：复用工作台会话前调用 `uiWorkspace.unarchiveSession(sid)` 恢复被归档会话，避免 archived-session gate 返回 `blocked`；运行失败时显示错误与重试指引，不再静默。

### 调整
- 界面版本号、徽章、副标题、公告、页脚、版本卡、工具描述、工具 schema 说明统一升级为 **V1.4beta**；`package.json` 版本 `1.4.0-beta`。
- 内嵌 AI 控制台块重写为更清晰的层级结构（解决构建期括号错误），保留原有 WSA / 调度计划 / 实时流 / 停止 / 清理功能。
- 保留 V1.3P 全部能力：WSA 联网识别与参考文献、反向提问、自动移除已完成会话、更新日志、本地部署端口与共享访问码、清理弹窗、文件夹快捷打开、Resolve 桥接、22 个 `creative_studio` 动作。
- 本轮不改变 30 秒动画成片与配乐文件；不重新执行自主创作测试。

### 说明
- 模型/强度列表完全来自 DSH 当前会话的真实模型目录与会话投影；未硬编码任何单一模型或供应商。
- 若 DSH 未提供 `modelDirectories`，工作台仍可用默认会话模型运行，并在界面提示原因。



## V1.3P WSA TMST — 2026-12-19

主题：**WSA 联网搜索 + 参考文献理解 + 反向提问 + 生成会话自动移除 + 往期更新日志 + 本地部署端口**

### 新增
- **本地部署端口（独立本机 HTTP 服务）**
  - 默认监听 `http://127.0.0.1:17891`（仅 loopback）；端口可用 `DSH_CREATIVE_STUDIO_PORT` 覆盖（1024–65535），未指定时在 `17891–17900` 依次尝试；`DSH_CREATIVE_STUDIO_HOST` 可覆盖绑定地址；可选的 `DSH_CREATIVE_STUDIO_TOKEN` 开启访问令牌。
  - **面向所有人 / 同网段共享（可选，安全访问码）**：在 `D:\DeepSeekCreativeStudio\runtime\local-deploy.json` 写入 `{"share":true,"host":"0.0.0.0"}`（或环境变量 `DSH_CREATIVE_STUDIO_SHARE=1` / `DSH_CREATIVE_STUDIO_HOST=0.0.0.0`）并重载插件，即监听本机所有网卡；共享模式**强制访问码**，未设置 token 时自动生成 16 位访问码并保存到 `runtime\local-deploy.code`，带码分享链接与说明保存到 `runtime\local-deploy.share.txt`。工作台「本地部署端口」卡片显示分享链接与访问码，可一键复制；控制台支持输入/记住访问码。同网段用户打开分享链接或输入访问码即可使用控制台及全部 `/api/*` 接口。`DSH_CREATIVE_STUDIO_PUBLIC_URL`（或配置 `publicUrl`）可写入公网/内网穿透后的访问地址并生成对应分享链接；`DSH_CREATIVE_STUDIO_ALLOW_ORIGINS` 可追加允许的跨域来源（同源 Host 与 loopback 默认放行）。
  - **安全提醒**：共享模式仅适合受信任的同网段设备或内网穿透；`/api/resolve/eval`、`/api/apps/launch` 等可操控本机软件，绝不能把无访问码的端口或分享链接公开到互联网。
  - 新增浏览器控制台 `GET /`；健康检查 `GET /health`（无需令牌，返回版本、PID、端口、运行时长）；接口索引 `GET /api`；统一工具入口 `POST /api/tool`（调用 `creative_studio` 任意 action，返回解析后的 JSON）。
  - `/api/*` 与 `/creative-studio/api/*` 共用同一套 `routeHandler`：`/api/status`、`/api/changelog`、`/api/plan`、`/api/research`、`/api/orchestrate`、`/api/apps/launch|close|activate`、`/api/folders/open`、`/api/resolve/op|eval`、`/api/upload`、`/api/workbench/prepare`、`/api/job/start`、`/api/cleanup/request|resolve` 等全部可用。
  - 本地 CORS 仅放行 `127.0.0.1` / `localhost` 来源（含 `Origin: null`），`OPTIONS` 预检返回 204，跨域来源返回 403；令牌通过 `x-api-token`、`Authorization: Bearer` 或 `?token=` 传递。
  - `GET /api/status` 的 `localDeploy` 返回实际运行状态（running/host/port/url/apiBase/auth/error）；工作台顶栏新增「本地端口 :端口」可点 pill，右侧新增「本地部署端口」卡片（控制台链接、API 基址、健康检查、复制 API 地址、快速端点）。
  - 仅暴露本机，请勿将端口转发到公网；`resolve_eval`、`apps/launch` 等接口具有本机执行能力，需自行保护本机访问权限。
- **WSA 联网搜索模式（Web Search Assistant）**
  - 新增 `POST /creative-studio/api/research` 与 `creative_studio` 的 `research` 动作（action 总数 21 → 22）。
  - 宿主注入 DSH `web` 服务，调用 `web.search` 生成 2 组检索词，去重筛选最多 6 个来源；再调用 `web.fetch` 抓取前 3 篇参考文献摘录（HTML 清洗、单篇 ≤ 1200 字符），整理为「联网识别 / 参考来源 / 参考文献摘录」创作依据（≤ 8000 字符）。
  - 创作前先把用户原话放到互联网中识别一遍，参考文献与专业调度计划一并发送给工作台会话；智能体须先理解资料再开始调度与真实创作，不得照抄。
  - 未取得有效参考或联网失败时，提示智能体使用内置 `web_search` / `web_fetch` 或向用户说明，仍可继续离线创作。
  - 界面新增「WSA 联网搜索模式」开关（默认开启，可关闭并记住选择），运行面板展示联网识别、参考来源、已抓取文献数量与离线降级原因。
- **反向提问**
  - 任务提示词要求：需求信息不足或有歧义时，先向用户提出最多 3 个关键问题（可同时给最小可行方案），不虚构关键事实。
  - 工作台检测到助手以问句/请求补充确认结尾时，将会话保留并提示用户补充，不自动移除。
- **生成会话完成后自动移除**
  - 本轮创作会话在 `turn/end` 完成后自动调用 `uiWorkspace.archiveSession(id, {stopActivity:true})` 并移出侧栏；清理本地会话键，下一轮运行创建新的「创作工作台」会话。
  - 会话保留在「已归档会话」中可找回；反向提问等待补充时不自动移除。
- **往期更新日志查看器**
  - 新增 `GET /creative-studio/api/changelog`，解析 `CHANGELOG.md`；界面顶部新增「更新日志」按钮，弹层左侧按版本切换。
  - **完整保留 V1.1.0 → V1.2.0 → V1.2 Pro → V1.2 PRO TMST → V1.3P WSA TMST 全部更新**，本期只追加不覆盖。
- **命名与版本**
  - 显示名统一升级为 **V1.3P WSA TMST**；`package.json` 版本 `1.3.0-p-wsa-tmst`。
  - 界面徽标、顶部状态、版本卡片、公告、页脚、中英文 locale、README 与 `CHANGELOG.md` 同步更新。

### 保留
- 创造模式（`agentPreset: 'cordis'`）+ 完全权限（`danger-full-access`，每次任务前自动校准）。
- 工作台内直接调度与创作、不跳转空白对话；专业调度计划、实时创作流、停止按钮、清理弹窗（`finish_creation`）、创作基线、素材库/作品集快捷打开。
- V1.1.0 起的更新公告与往期记录全部保留在界面「更新日志」中。

### 说明
- 按用户要求，本版不重复执行 30 秒动画等自主创作测试；只验证 WSA 检索链路、反向提问/自动移除逻辑、更新日志界面与往期记录完整性。
- **插件安装包**：提供 `dist/dsh-creative-studio-v1.3.0-p-wsa-tmst.zip`（含 `dsh-creative-studio/` 包目录、安装说明、文件 SHA256 清单）与 `dist/dsh-creative-studio-1.3.0-p-wsa-tmst.tgz`；包内不含缓存/测试脚本，声明 `engines.dsh: ^0.3.0-rc.4`，可通过 DSH「插件 → + 添加插件 → 本地目录路径」离线安装。

---

## V1.2 PRO TMST — 2026-12-19

主题：**创造模式（TMST）+ 完全权限：工作台会话强制固定为 Creator 模式与 Full Access**

### 新增 / 调整
- **创造模式（TMST）**
  - 工作台会话通过 `sessions.create({ agentPreset: 'cordis' })` 创建；不再沿用标准模式。
  - 首次升级自动迁移：检测旧「创作工作台」会话的 `agentPreset` 投影；若为旧模式则改名为「创作工作台（历史）」，保留历史，并创建新的创造模式「创作工作台」会话；`localStorage` 记住新会话。
  - 旧会话不删除、历史保留；模型与思考等级继续沿用当前 DSH 设置。
- **完全权限**
  - 新增 `POST /creative-studio/api/workbench/prepare`；宿主注入 `sessions` 与 `permissionPresets` 服务，发送任务前实时调用 `permissionPresets.set(session, 'danger-full-access')` 并校验 `current(session)`。
  - 在 Agent 首次创建/权限 pin 之前执行，确保 `pinInitialPermission` 保留 `danger-full-access`；无权限时明确报错，不静默降级。
  - 顶部显示「创造模式 · 完全权限」状态；版本卡片新增「会话模式 / 权限」；启动提示与任务 prompt 同步。
- **命名升级**
  - 显示名、界面徽标、公告、页脚、工具描述、中英文 locale 全部升级为 **V1.2 PRO TMST**；`package.json` 版本 `1.2.0-pro-tmst`。
  - `ANNOUNCEMENT` 新增 TMST 公告条目：创造模式、完全权限、旧会话迁移。
- **沿用**
  - 保留 V1.2 Pro 的工作台内调度 / 专业计划 / 实时创作流 / 停止按钮 / `finish_creation` 清理弹窗 / 素材库与作品集快捷入口；`creative_studio` 仍为 21 个 action。

### 说明
- 按用户要求不重复执行 30 秒动画等自主创作测试；只验证工作台内调度、创造模式与完全权限链路。

---

## V1.2 Pro — 2026-12-19

主题：**工作台内直接调度 + 自主创作：不跳转新对话，专业计划驱动**

### 新增 / 调整
- **协同运行留在工作台**
  - 「协同运行并创作」不再调用 `startSession` / `openSession`，不再跳转或新建空白对话。
  - 新增 `ensureWorkbenchSession`：在「默认工作区」复用/创建唯一的「创作工作台」会话（`sessions.create` + `sessions.retain`），面板内直接 `session.prompt` 驱动智能体。
  - 运行后在本面板实时显示：用户任务、调度计划、助手流式回复、工具调用（`creative_studio` 等）、错误与「停止」按钮。
- **专业调度计划**
  - 新增 `buildPlan(text)` 与 `POST /creative-studio/api/plan`：识别全流程创作 / 视频+配乐 / 视频动画 / 音乐配乐 / RAW / 代理 / 监看 / 控制面板 / 设备设置 / 产品更新等意图，生成有序步骤、所需软件、交付物与内存预算。
  - 创作任务自动携带计划、创作规范、目录约束和 `finish_creation` 收尾要求；强调必须真实调用工具并产出作品，不得只启动软件或只给方案。
- **专业创作适配**
  - 梳理 Resolve / Cakewalk / 剪映 / Proxy / RAW / Remote Monitor / Control Panels / Fairlight / Product Center 的流水线与职责；重载前检查可用内存与运行中重型工具。
- **版本**
  - 显示名与徽标升级为 **V1.2 Pro**；`package.json` 版本 `1.2.0-pro`；中英文 locale、README、更新公告同步升级。
- **沿用**
  - V1.2 的清理弹窗 / 创作基线 / `finish_creation`；V1.1 的素材库与作品集快捷打开、`open_folder`、更新公告全部保留。

### 说明
- 按用户要求，本版不重复执行 30 秒动画等自主创作测试；只验证工作台内调度链路与界面显示。

---

## V1.2.0 — 2026-12-19

主题：**协同运行直达新对话：自行调度 + 自行创作 + 完成后可选清理**

### 新增
- **协同运行 → 新对话**
  - 「协同运行并创作」直接创建并打开新会话，自动把任务发送给智能体；不再是“只启动软件”。
  - 自动附带创作模式指令：要求智能体用 `creative_studio` 调度所需工具并实际完成作品，作品存 `D:\作品集`、素材存 `D:\素材库`。
  - 自动发送失败时自动降级：保留新会话，任务预填 / 复制到剪贴板并提示手动发送；草稿不丢。
  - 「打开空白对话」以预填方式打开新对话（不自动发送）。
- **完成后的清理选择**
  - `creative_studio` 新增 `finish_creation` 动作（动作总数 20 → 21），登记本次使用的素材与完整作品。
  - 新增 `POST /job/start`（记录任务开始时的文件基线）、`POST /cleanup/request`（登记待选清单，缺省自动对比基线）、`POST /cleanup/resolve`（按选择移入回收站）。
  - 界面新增全局 `shell.overlay` 弹窗：任意页面轮询 `/status`，逐项列出素材和作品，支持「保留全部」「删除所选」；删除仅移入 Windows 回收站，并反馈成功/失败清单。
  - `finish_creation` 显式传入素材/作品列表时以列表为准；只有未传的那一类才用创作基线自动补全，避免把目录里的旧文件或无关文件带进清理选择。
- **界面与文档**
  - 徽标、页脚、版本卡片、主面板文案、更新公告升级为 V1.2。
  - `package.json` 版本升级为 `1.2.0`；中英文 locale、README、本文件同步更新。

### 说明
- 按用户要求，V1.2 不再自动执行 30 秒动画等自主创作测试；只验证新对话接入与清理弹窗链路。
- 保留 V1.1 的素材库/作品集快捷打开、`open_folder` 与桥接稳定性修复。

### 升级方式
- 覆盖安装插件包并刷新 DSH 页面即可；原有 HTTP 路由、Resolve 桥接协议、`D:\素材库` / `D:\作品集` 数据保持兼容。

---

## V1.1.0 — 2026-12-19

主题：**素材库 / 作品集快捷入口 + 更新公告**

### 新增
- **快捷打开文件夹**
  - 顶部统计卡片 `OUTPUTS / 作品集`、`ASSETS / 素材库` 各新增「打开文件夹」按钮。
  - 「素材库 / 作品集」卡片新增「打开素材库」「打开作品集」按钮。
  - 点击后直接调用 Windows 资源管理器，打开 `D:\素材库` 或 `D:\作品集` 并定位到对应目录。
- **智能体工具动作 `open_folder`**
  - `creative_studio` 新增 `open_folder` 动作；参数 `folder: "assets" | "outputs"`。
  - 动作总数 19 → 20；工具描述与 `help` 示例同步更新。
- **V1.1 更新公告**
  - 工作台顶部新增更新公告卡片，展示本版更新要点、版本号与日期，可「收起」。
  - 顶部操作区新增「更新公告」按钮，可随时重新打开公告。
  - 本文件 `CHANGELOG.md` 作为完整更新记录随插件分发。

### 优化 / 修复
- **Resolve 桥接稳定性**
  - 文件信箱锁增加 PID 存活检测与陈旧锁自动清理（`csb.py`）。
  - 桥接离线时利用 `owner.txt` 中的 Resolve PID 快速判定“Resolve 已退出”，避免等待文件锁超时。
  - 界面桥接状态刷新不再长时间停留在“正在连接”。
- **版本信息**
  - 插件 `package.json` 版本升级为 `1.1.0`。
  - 侧栏工作台徽标、页脚、版本卡片、中英文 locale 元数据、README 全部升级为 V1.1。
  - 版本卡片 action 数更新为 20（含 `open_folder`）。

### 升级方式
- 覆盖安装插件包并刷新 DSH 页面即可；原有 HTTP 路由、Resolve 桥接协议与 V1.0 数据目录保持兼容。

---

## V1.0.0 — 2026-12-19

首个版本：**DeepSeek Harness 智能体自主创作工具组**

### 新增
- 左侧栏「创作工具组」入口与独立工作台主面板（沿用 DSH 主题、图标与布局）。
- 统一智能体工具 `creative_studio`（19 个 action）：状态、应用启停/聚焦、自然语言协同编排、Resolve Lua/桥接操作、素材/作品列表。
- 本地创作软件矩阵：DaVinci Resolve、剪映专业版、Cakewalk Next、Blackmagic Proxy Generator Lite、RAW Player / Speed Test、Remote Monitor、Control Panels、Fairlight Studio Utility、Cakewalk Product Center、DeepSeek Harness 自身。
- 自然语言协同编排（`orchestrate`）：按关键词匹配工具，按可用内存限制重载工具并发，支持延后与失败报告。
- **Resolve 桥接**：免费版 Resolve 21.2.2.9 的 Lua 文件信箱桥接（`bridge.lua` + `csb.py`），支持 30+ 操作（项目/时间线/素材/标题/Fusion 合成/渲染/导出等）。
- 素材上传（点击 / 拖拽，单文件 ≤ 512MB，写入 `D:\素材库`）与作品归档（`D:\作品集`）。
- 「打开新对话」：调用 `uiWorkspace.startSession()`，沿用 DSH 新对话窗口、当前模型与思考等级，草稿自动复制到剪贴板。
- 保留扩展端口：HTTP 路由前缀、工具注册表 `APP_DEFS`、Resolve 操作表、可插拔 UI 卡片。
- 第一次协同测试：使用 Resolve 工具链制作 30 秒动画《DeepSeek智能体创作工具组_30秒动画》（6 个 Fusion 场景 + 原创配乐），成片输出到 `D:\作品集`。
