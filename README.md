# DeepSeek Harness 智能体自主创作工具组 V1.4beta

左侧栏创作者的本地工作台，也是智能体的本地创作工具入口。  
它把 **DaVinci Resolve**（剪辑 / 调色 / Fusion / Fairlight / 渲染）、**剪映专业版**、**Cakewalk Next**、**Blackmagic Proxy Generator Lite**、**RAW Player / Speed Test**、**Remote Monitor**、**Control Panels**、**Fairlight Studio Utility**、**Cakewalk Product Center** 以及 **DeepSeek Harness 自身** 串成一套可协同的工具组。

> **公开仓库**：<https://github.com/545648/dsh-creative-studio>  
> 插件市场投稿：awesome-dsh-plugin [PR #24770](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/24770)（审核中；条目 `data/plugins/545648__dsh-creative-studio.yml`）  
> 版本徽章：V1.4beta · 发布包：GitHub Releases（`dsh-creative-studio-1.4.0-beta.tgz`）

![V1.4beta 创作工作台](docs/screenshot-workbench.png)

> 版本说明：V1.3P WSA TMST 为非最终版本。本版在 V1.2 PRO TMST 之上加入 **WSA 联网搜索模式**：创作前先把用户原话放到互联网中识别、检索并抓取参考文献，理解后再生成调度计划；支持**反向提问**完善需求；**本轮生成的会话在完成后自动归档移除**；界面新增**更新日志**，可查看 V1.1.0 至今的全部往期更新；并提供**独立本地部署端口**，方便本地脚本与其它软件直接调用创作工具组。

## V1.4beta 更新公告

> 当前版本：**V1.4beta**（`package.json` `1.4.0-beta`）。本版在 V1.3P WSA TMST 之上完成**大厂级创作控制台改版**，并加入**真实模型 / 思考强度自由选择**。

- **企业级深色 UI**：品牌横幅（标题、V1.4beta 徽章、版本副标题、运行状态胶囊、更新公告 / 更新日志 / 本地端口 / 刷新）、能力矩阵、右侧创作软件矩阵、内嵌 AI 控制台与底部版本/扩展能力卡片。
- **模型自由选择**：通过 DSH `modelDirectories` 读取当前工作台会话的**真实模型目录**，按提供商分组下拉选择；切换后立即作用于当前「创作工作台」会话。
- **思考强度自由选择**：按当前模型真实的 `reasoning.efforts` 生成选项（如 低 / 中 / 高 / 最高；默认），与模型联动；切换模型会自动匹配可用强度。
- **选择记忆**：上次选择的模型与强度保存在浏览器 `localStorage`，新工作台会话自动恢复；刷新或重开页面同步当前会话真实选择。
- **会话自愈**：每次复用「创作工作台」会话前自动恢复可能被归档的会话，避免 DSH archived-session gate 造成的 `blocked`；被阻止时会显示明确错误与重试指引。
- **完整保留 V1.3P**：WSA 联网检索与参考文献、先理解再创作、反向提问、完成后自动移除会话、更新日志查看器、本地部署端口（127.0.0.1:17891 / 可选带访问码共享）、创造模式 + 完全权限、素材库/作品集快捷打开、清理弹窗、Resolve 桥接与 22 个 `creative_studio` 动作。

### V1.4beta 使用方式

1. 打开左侧「创作工具组」→ 进入「创作工作台」。
2. 在内嵌 AI 控制台顶部「模型」下拉选择可用模型；在「思考强度」选择默认或该模型支持的 effort。
3. 输入任务，点击「协同运行并创作」（或 Ctrl+Enter）即可在面板内调度并自主创作。

## 安装与升级（插件安装包）

发行包位于 `dist/`：`dsh-creative-studio-v1.4.0-beta.zip`（推荐，含中文安装说明与 SHA256 校验清单）和 `dsh-creative-studio-1.4.0-beta.tgz`。旧版 V1.3P 的发行包也保留在同一目录，便于回退。

### 从 GitHub 安装（推荐）

1. 打开 DeepSeek Harness → 左侧「插件」→ 右上角「+ 添加插件」。
2. 输入仓库地址 `https://github.com/545648/dsh-creative-studio` 并安装；或在 [Releases](https://github.com/545648/dsh-creative-studio/releases) 下载 `dsh-creative-studio-1.4.0-beta.tgz`。
3. 安装后刷新 DSH，左侧栏出现「创作工具组」。本插件无第三方 npm 依赖，也不需要原生构建。

> 说明：DeepSeek Harness 当前对预发布插件版本可能要求显式版本号；如遇安装问题，请使用上面的离线 TGZ 或 ZIP 安装包。

### 推荐：从 ZIP 本地目录安装（DSH 插件页）

1. 将 ZIP 解压到本机固定目录，例如 `D:\DSH-CreativeStudio\`，得到 `dsh-creative-studio\` 文件夹（不要只复制 ZIP 文件本身，也不要放在临时目录）。
2. 打开 DeepSeek Harness → 左侧「插件」→ 右上角「+ 添加插件」。
3. 在「输入插件的包名、GitHub 仓库地址或本地目录路径」中填入/粘贴解压后的**包目录绝对路径**，例如 `D:\DSH-CreativeStudio\dsh-creative-studio`，点击「安装」。
4. 安装成功后在「插件」列表确认 **dsh-creative-studio** 处于启用状态；按提示刷新或重启 DSH。左侧栏应出现「创作工具组」。
5. 首次使用：打开「创作工具组」，按需启动 Resolve 并点击「启动 Resolve 桥接」；`D:\作品集` 与 `D:\素材库` 会自动创建。浏览器访问 `http://127.0.0.1:17891/` 验证本地部署端口。
6. 升级：先在「插件」里停用/卸载旧版，再解压新版并「+ 添加插件」选择新目录；`D:\DeepSeekCreativeStudio\runtime\` 下的配置、端口访问码、Resolve 桥接与创作备份不会随插件升级删除。

> 安装环境：Windows 10/11、DeepSeek Harness `0.3.0-rc.4` 或兼容的 `0.3.x`（`engines.dsh: "^0.3.0-rc.4"`）、Node.js 22+ 随 DSH 提供。安装包不包含 `node_modules`，本插件无第三方 npm 依赖，离线可安装。DaVinci Resolve 21（免费版即可，需先手动启动）与其它 Blackmagic/Cakewalk 软件为可选创作工具。

### 校验安装包

```powershell
Get-FileHash .\dsh-creative-studio-v1.4.0-beta.zip -Algorithm SHA256
Get-FileHash .\dsh-creative-studio-1.4.0-beta.tgz -Algorithm SHA256
```

结果应与同目录 `SHA256SUMS.txt` 一致；ZIP 内另有 `SHA256SUMS.txt` 可核对插件文件。`dsh-creative-studio-1.4.0-beta.tgz` 是 npm 风格的离线包，展开后顶层为 `package/`；如你的 DSH 版本支持 TGZ 安装规格，可在「添加插件」中直接填入该 `.tgz` 的绝对路径，否则使用 ZIP 解压目录安装。

### 默认路径与环境变量

| 用途 | 默认值 / 变量 |
| --- | --- |
| 创作作品输出 | `D:\作品集` |
| 素材库 | `D:\素材库` |
| 运行目录 | `D:\DeepSeekCreativeStudio\runtime`（可用 `DSH_CREATIVE_STUDIO_RUNTIME` 覆盖） |
| 本地部署端口 | `127.0.0.1:17891`（`DSH_CREATIVE_STUDIO_PORT` / `local-deploy.json`） |
| 局域网共享 | `local-deploy.json` 设 `share:true`（需访问码，默认关闭） |
| WSA 联网搜索 | 工作台开关，默认开启；依赖 DSH `web.search` / `web.fetch` |


## V1.3P WSA TMST 更新公告

- **WSA 联网搜索模式（默认开启，可关闭）**：新增 `POST /creative-studio/api/research`；调用 DSH `web.search` + `web.fetch`，先对用户任务做联网识别（2 组检索词），去重筛选最多 6 个参考来源，并抓取前 3 篇文献摘录，整理成「联网识别 / 参考来源 / 参考文献摘录」创作依据。
- **先理解、再创作**：研究依据与专业调度计划一并发送给工作台会话，明确要求智能体先理解联网识别结果与参考文献，再调度软件并真实完成作品；未取得有效参考时提示智能体使用内置 `web_search` / `web_fetch` 或向用户说明。
- **反向提问**：提示词要求智能体在需求有歧义时先向用户提出最多 3 个关键问题（可同时给最小可行方案）；工作台检测到反向提问时会保留会话并提示用户补充，不自动移除。
- **完成后自动移除生成会话**：本轮创作结束后，自动归档并移出侧栏；可在「已归档会话」中找回，下一轮点击运行会创建新的「创作工作台」会话。
- **往期更新日志**：新增 `GET /creative-studio/api/changelog` 与顶部「更新日志」按钮，界面内按版本切换查看 V1.1.0 → V1.2.0 → V1.2 Pro → V1.2 PRO TMST → V1.3P WSA TMST 的全部更新（读取 `CHANGELOG.md`）。
- **版本同步**：显示名升级为 **V1.3P WSA TMST**，`package.json` 版本 `1.3.0-p-wsa-tmst`；`creative_studio` 共 22 个 action（新增 `research`）；保留创造模式（cordis）+ 完全权限、调度计划、实时事件流、停止按钮、清理弹窗、快捷文件夹与更新公告。
- **本地部署端口**：新增独立 HTTP 服务 `http://127.0.0.1:17891`（默认仅 loopback，可用 `DSH_CREATIVE_STUDIO_PORT` 覆盖），提供浏览器控制台、`/health`、`/api` 索引、`/api/tool` 及全部 `/api/*` 接口；支持**面向所有人的局域网共享模式**（`local-deploy.json` 设 `share:true`，自动生成访问码与分享链接，强制访问码保护），工作台卡片可复制分享链接/访问码。详见下文「本地部署端口」。

## V1.2 PRO TMST 更新公告（历史）

- **创造模式（TMST）**：工作台会话通过 `sessions.create({ agentPreset: 'cordis' })` 创建，不再沿用标准模式；首次升级会自动建立新的「创作工作台」会话，旧会话改名为「创作工作台（历史）」保留，不丢历史。
- **完全权限**：新增 `POST /creative-studio/api/workbench/prepare`（宿主服务 `sessions` + `permissionPresets`）：每次发送任务前实时调用 `permissionPresets.set(session, 'danger-full-access')` 并校验；该步骤在 Agent 首次创建/权限 pin 之前执行，确保智能体能启动本机软件、调用工具并操控电脑。界面顶部和版本卡片同步显示「创造模式 · 完全权限」。
- **不再跳转新对话**：点击「协同运行并创作」后留在创作工作台；面板内复用/创建唯一的「创作工作台」会话并直接发送任务，不打开空白对话，不产生“只调度不创作”的空会话。
- **专业调度计划**：新增 `POST /creative-studio/api/plan` / `buildPlan`：按视频、配乐、RAW、代理、监看、控制面板、全流程等意图生成有序步骤、所需软件、交付物与内存预算；运行前在界面展示并写入智能体任务。
- **专业调度与创作适配**：细化 Resolve / Cakewalk / 剪映 / RAW / Proxy / Control Panels / Fairlight 的角色、流水线与收尾要求；智能体必须真实调用工具并产出成片，不得只启动软件或只给方案。
- **实时创作流**：工作台内展示用户任务、调度计划、助手回复、`creative_studio` 等工具调用（action / id / 摘要 / 结果）、错误与「停止」按钮；会话事件以 `assistant/live-chunk`、`tool/call`、`tool/result`、`turn/end` 等驱动。
- **创作完成弹窗**：保留 `finish_creation` 与全局选择弹窗；可「保留全部」或勾选「删除本次使用的素材」「删除完整作品」；删除仅移入 Windows 回收站。
- **版本同步**：插件版本 `1.2.0-pro-tmst`（显示名 V1.2 PRO TMST），界面徽标、页脚、版本卡片、中英文元数据、README 与 `CHANGELOG.md` 同步升级。
- **沿用 V1.1/V1.2**：素材库/作品集快捷打开、`open_folder`、更新公告、清理弹窗、创作基线、Resolve 桥接稳定性改进全部保留。

## 功能对照

| 需求 | 实现 |
| --- | --- |
| 1. 自己调用电脑工具并自主创作 | Host 注册工具 `creative_studio`；`apps` / `launch_app` / `close_app` / `activate_app` / `orchestrate` / `resolve_*` / `open_folder` / `finish_creation` 等 21 个 action；智能体可按任务自行组合调用。 |
| 2. 协同调用多个程序，考虑性能 | `POST /creative-studio/api/orchestrate` 与 `creative_studio.orchestrate`：按自然语言关键词解析工具、聚焦已运行程序、按可用内存限制重载工具并发；V1.3P WSA TMST 的 `/plan` 进一步生成有序步骤、所需软件、交付物和内存预算，工作台内由智能体按计划实际调度并创作。 |
| 3. 接入 DSH、消耗 Token、沿用新对话窗口、沿用模型/思考等级 | 左侧栏入口直接进入 DSH 主面板；「协同运行并创作」在面板内复用/创建唯一的「创作工作台」会话（`sessions.create({agentPreset:'cordis'})` + `sessions.retain` + `session.prompt`），不跳转空白对话；每次发送前通过 `/workbench/prepare` 授予完全权限（`danger-full-access`）；实时渲染事件流；模型与思考等级沿用当前 DSH 会话设置，Token 正常计入。 |
| 4. 上传图片与文件 | 素材库卡片支持点击 / 拖拽多文件上传到 `D:\素材库`（单文件 ≤ 512MB，自动去重）。 |
| 5. 接入互联网 | 智能体使用 DSH 内置联网搜索 / 抓取能力；本插件在工具描述中提示“理解需求与查资料优先用联网搜索”，不重复造轮子。 |
| 6. 作品放 `D:\作品集`，素材放 `D:\素材库` | 上传默认写入 `D:\素材库`；`POST /upload` 支持 `x-kind: output` 写入 `D:\作品集`；两目录在 UI、工具和状态接口中统一展示。**V1.1 新增快捷打开**：统计卡片 / 素材作品卡片 / 顶部按钮一键打开资源管理器，智能体可用 `open_folder`。 |
| 7. 命名 | 显示名：DeepSeek Harness 智能体自主创作工具组 V1.3P WSA TMST；包名 `dsh-creative-studio`；面板 id `creative-studio`。 |
| 8. 保留扩展端口 | HTTP 路由前缀化；工具注册表 `APP_DEFS`；Resolve 桥接 `ops.*` 可增量添加；UI 卡片独立；详见下文“扩展点”。 |
| 9. 第一次协同测试（30 秒动画，仅用工具） | 由子智能体 `animator` 使用 Resolve 桥接 / Lua 完成；作品输出在 `D:\作品集`；结果见最终汇报。 |

## 本地部署端口

插件启动时会在本机 loopback 启动一个独立 HTTP 服务（与 DSH 的 `/creative-studio/api/*` 共用同一套实现），默认地址：

```text
控制台：     http://127.0.0.1:17891/
健康检查：   http://127.0.0.1:17891/health
接口索引：   http://127.0.0.1:17891/api
API 基址：   http://127.0.0.1:17891/api
```

工作台顶部会显示 **「本地端口 :17891」** 可点状态；右侧「本地部署端口」卡片提供控制台链接、API 基址、健康检查、复制 API 地址和常用端点。`GET /api/status` 的 `localDeploy` 字段返回真实 `running/host/port/url/apiBase/error`，端口冲突时自动尝试 `17892–17900` 并在界面显示实际端口。

### 面向所有人：局域网共享模式（访问码）

默认只监听 `127.0.0.1`。如果希望同一局域网内的其他人也能使用，在本机创建或编辑 `D:\DeepSeekCreativeStudio\runtime\local-deploy.json`：

```json
{
  "share": true,
  "host": "0.0.0.0",
  "port": 17891
}
```

然后停用/启用一次插件（或重启 DSH）即可生效。共享模式会：

1. 监听本机所有网卡（`0.0.0.0:17891`）；
2. **强制要求访问码**：未配置 `token` 时自动生成 16 位访问码并保存到 `runtime\local-deploy.code`（重载后复用）；
3. 自动检测局域网 IPv4 地址，生成带访问码的分享链接并写入 `runtime\local-deploy.share.txt`，例如：
   `http://192.168.1.10:17891/?token=<访问码>`；
4. 在工作台右侧「本地部署端口」卡片显示**分享链接 + 访问码**，并可「复制分享链接」「复制访问码」；
5. 同网段的人打开分享链接即可使用控制台与全部 API（控制台会在浏览器中记住访问码；如只打开 `http://<IP>:17891/` 也会提示输入访问码）。

把「分享链接 + 访问码」发给对方即可。`local-deploy.json` 还支持可选的 `token`（自定义访问码）、`publicUrl`（内网穿透/公网地址）、`allowOrigins`（追加允许的跨域来源数组）。

> **安全提醒**：本端口具有本机软件控制能力（`/api/apps/launch`、`/api/resolve/eval` 等），共享模式仅适合受信任的同网段设备或你自己的内网穿透；请使用自动生成的访问码，不要把访问码或端口公开到互联网。Windows 防火墙可能拦截局域网入站，如其它设备无法访问，请为 TCP 17891 添加仅限「本地子网」的入站规则。

### 环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `DSH_CREATIVE_STUDIO_PORT` | `17891` | 本地部署端口（1024–65535）；指定后只用该端口 |
| `DSH_CREATIVE_STUDIO_HOST` | `127.0.0.1` | 绑定地址；默认仅本机，谨慎改为局域网地址 |
| `DSH_CREATIVE_STUDIO_TOKEN` | 空 | 可选访问令牌；设置后请求需带 `x-api-token`、`Authorization: Bearer` 或 `?token=`（`/health` 始终可访问） |
| `DSH_CREATIVE_STUDIO_SHARE` | 空 | 设为 `1` 开启局域网共享（等价于 host `0.0.0.0`），并要求访问码 |
| `DSH_CREATIVE_STUDIO_PUBLIC_URL` | 空 | 内网穿透/公网访问地址，写入分享链接与状态（需自行配置隧道/端口映射） |
| `DSH_CREATIVE_STUDIO_ALLOW_ORIGINS` | 空 | 额外允许的跨域来源，逗号分隔；同源 Host 与 loopback 默认放行 |

### 主要接口

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/` | 本地部署控制台（状态、快捷操作、API 一览、PowerShell 示例） |
| GET | `/health` | 健康检查（版本、PID、端口、运行时长） |
| GET | `/api` | 接口索引与说明 JSON |
| GET | `/api/status` | 完整状态（版本、软件、WSA、Resolve 桥接、清理、本地端口） |
| GET | `/api/changelog` | 往期更新日志（V1.1.0 至今） |
| POST | `/api/plan` | 专业调度计划：`{"text":"制作30秒动画并配乐"}` |
| POST | `/api/research` | WSA 联网识别 + 参考来源 + 文献摘录：`{"text":"..."}` |
| POST | `/api/tool` | 调用 `creative_studio` 任意动作：`{"action":"help"}` 或 `{"action":"list_assets"}` |
| POST | `/api/orchestrate` | 关键词编排并启动软件：`{"text":"打开产品中心"}` |
| POST | `/api/apps/launch`、`/api/apps/close`、`/api/apps/activate` | 软件控制：`{"id":"resolve"}` 等 |
| POST | `/api/folders/open` | 打开作品集/素材库：`{"kind":"outputs"}` 或 `{"kind":"assets"}` |
| POST | `/api/resolve/op`、`/api/resolve/eval` | Resolve 桥接操作 / Lua：`{"op":"get_info","args":{}}` |
| POST | `/api/upload` | 上传素材：raw body + `x-file-name`、`x-kind: asset|output` 请求头 |
| POST | `/api/workbench/prepare` | 把工作台会话固定为创造模式 + 完全权限：`{"sessionId":"..."}` |
| POST | `/api/cleanup/request`、`/api/cleanup/resolve` | 生成清理提示、保留或移入回收站 |

`/api/*` 与 `/creative-studio/api/*` 等价（后者为 DSH 同源路由）。所有接口默认只监听本机；可选的 `DSH_CREATIVE_STUDIO_TOKEN` 用于其它本地程序访问时加一道令牌校验。CORS 仅允许 `http://127.0.0.1:*`、`http://localhost:*`（以及 `Origin: null`），其它跨域来源返回 403。**不要把该端口暴露到公网**：`/api/resolve/eval`、`/api/apps/launch` 等具有本机软件控制能力。

### 调用示例（PowerShell）

```powershell
Invoke-RestMethod "http://127.0.0.1:17891/health"
Invoke-RestMethod "http://127.0.0.1:17891/api/status"
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:17891/api/plan" -ContentType "application/json" -Body '{"text":"制作30秒动画并配乐"}'
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:17891/api/tool" -ContentType "application/json" -Body '{"action":"list_assets"}'
Invoke-RestMethod -Method Post -Uri "http://127.0.0.1:17891/api/research" -ContentType "application/json" -Body '{"text":"深海主题动画"}'
# 启用令牌时：-Headers @{ "x-api-token" = "your-token" }
```

## 架构

```
Browser (DSH Web)
  └─ sidebar.panellist / main  "creative-studio"        client/client.js
        └─ fetch /creative-studio/api/*                 index.js (Host, Node)
              ├─ webServer.register(prefix)             DSH Host route channel
              ├─ tools.register(creative_studio)        DSH agent tool
              ├─ APP_DEFS / orchestrate                 spawn, taskkill, CIM, memory budget
              ├─ Python csb.py (file mailbox client)    D:\DeepSeekCreativeStudio\runtime\csb.py
              │     └─ rpc/request.lua → rpc/response.txt
              │           └─ bridge.lua inside Resolve (Lua loop, fu:OpenFile/WriteLine)
              └─ D:\素材库 / D:\作品集
```

### 为什么用文件信箱桥接 Resolve

本机是 **DaVinci Resolve 21.2.2.9 免费版**。免费版自 21.1 起关闭了外部 Python 脚本与 Preferences 中的 External scripting，`D:\ResolvePython\ResolvePython.exe` 调用 `fua.scriptapp("Resolve")` 返回 `None`。但 Resolve 内部的 **Workspace > Console（F6）** 与 **Workspace > Scripts** 仍可运行 Lua。

实测免费版 Lua 环境的限制：`dofile/loadfile/require/io` 为 `nil`，`os.execute` 为 `nil`，`fusion.SavePrefs` 为 `nil`，`bmd.readstring` 不可用作文件读取，`bmd.writestring` 不可用作文件写入。可用的是 `fu:OpenFile(path, mode)` 的 `userdata` 读写、`fu:RunScript(path)` 和 `bmd.wait(ms)`。

因此 `bridge.lua` 使用 `fu:OpenFile` 读 `request.lua`、`fu:WriteLine` 写 `response.txt`，以十六进制 UTF-8 JSON 回传；`python` 端的 `csb.py` 负责序列化、跨进程文件锁、超时与 JSON 输出。**不依赖 Studio、不依赖外部脚本 API、不依赖第三方插件。**

### 启动桥接

- 自动：UI「启动 Resolve 桥接」或工具 `bridge_start` 会调用 `tools/start_bridge.py`，自动点选 `Workspace > Scripts > CreativeStudioBridge`；若项目未打开会先双击项目卡片。
- 手动（推荐首次）：Resolve 中 `Workspace > Scripts > CreativeStudioBridge`，看到控制台无报错即运行。
- 停止：工具 `bridge_stop` 或 `POST /creative-studio/api/bridge/stop`。
- 运行日志：`D:\DeepSeekCreativeStudio\runtime\bridge.log`；信箱：`D:\DeepSeekCreativeStudio\runtime\rpc\`。

## 安装

```bash
# 在 DSH 会话中：
plugin_manager install_bundle { "target": "C:/path/to/creative-studio" }
# 或已安装时：
plugin_manager set_bundle { "target": "dsh-creative-studio", "enabled": true }
```

安装后刷新页面，左侧栏出现「创作工具组」。若开发期改动 `client/client.js`，需要重启 / 重新构建 Web 或重载插件（`immediately` 客户端 bundle 由宿主加载）。

## 使用

1. 左侧栏点击「创作工具组」。
2. 在「用一句话，让智能体开始创作」输入任务，例如：
   - `制作 30 秒动画`
   - `剪辑一条短视频`
   - `配乐并混音`
   - `RAW 素材测速`
   - `全流程协同`
3. 点击「协同运行并创作」（或 Ctrl+Enter）→ 留在当前工作台：先生成专业调度计划，再在面板内驱动「创作工作台」会话并把任务交给智能体；下方实时显示调度步骤、助手回复、工具调用与「停止」按钮。不再跳转新对话。
4. 智能体完成后会调用 `finish_creation`；界面会弹出清理选择：列出本次使用的素材与完整作品，可分别勾选「删除本次使用的素材」「删除完整作品」两类后「删除所选」，或勾选「保留全部」。删除仅移入回收站。
5. 工作台会话会复用同一个「创作工作台」，历史保留在该会话中（侧栏可见）；模型与思考强度在内嵌 AI 控制台顶部选择并自动记忆，Token 正常计入。
6. 在素材库卡片点击或拖入文件 → 上传到 `D:\素材库`；对视频/音频/图片可点「导入 Resolve」进入媒体池。
6. Resolve 桥接在线时，右侧工作台显示项目、页面、时间线、规格；「打开剪辑页」「导入素材库到 Resolve」「查看时间线」可直接操作。
7. 智能体可在任何对话中调用 `creative_studio` 工具完成上述操作和任意 Resolve Lua / 桥接操作。

## 智能体工具 `creative_studio`

| action | 说明 |
| --- | --- |
| `status` | 桥接、内存、工具运行状态、作品集/素材库列表 |
| `bridge_start` / `bridge_stop` | 启动 / 停止 Resolve 桥接 |
| `resolve_eval` | 在 Resolve 中执行 Lua（`code`），返回执行结果 |
| `resolve_op` | 执行桥接操作（`op` + `args`），如 `create_timeline` / `import_media` / `append_clips` / `start_render` / `export_frame` |
| `resolve_import` / `resolve_append` / `resolve_render` / `resolve_render_status` | 常用 Resolve 操作的快捷方式 |
| `resolve_list_timelines` / `resolve_open_page` | 查看时间线 / 切换页面（`media,cut,edit,fusion,color,fairlight,deliver`） |
| `apps` / `launch_app` / `close_app` / `activate_app` | 工具矩阵与启停/聚焦 |
| `orchestrate` | 自然语言协同编排（`text`） |
| `list_outputs` / `list_assets` | 列出 `D:\作品集` / `D:\素材库` |
| `open_folder` | 在资源管理器中打开文件夹；`folder: "assets"` = `D:\素材库`，`folder: "outputs"` = `D:\作品集` |
| `finish_creation` | **V1.2 新增**：创作收尾时调用，列出本次使用的素材（`assets`）与完整作品（`outputs`），触发界面「保留或删除」弹窗；`note` 可选。删除前不会自动删文件。 |
| `help` | 列出 action 与示例 |

Resolve 桥接现有操作：`ping, get_info, list_projects, get_current_project, create_project, open_project, save_project, import_media, list_media, create_timeline, list_timelines, set_current_timeline, delete_timeline, get_timeline_info, add_track, append_clips, append_clip_range, insert_title, insert_fusion_title, insert_generator, set_project_setting, get_project_setting, set_render_settings, get_render_formats, get_render_codecs, add_render_job, start_render, stop_render, get_render_status, open_page, export_timeline, export_frame, eval`（以及 `stop`）。

## HTTP API（供 UI 与未来端口）

同源挂载在 `webServer` 的 `/creative-studio/api` 前缀，不额外监听端口：

- `GET /status`
- `POST /bridge/start`, `POST /bridge/stop`
- `POST /apps/launch`, `POST /apps/close`, `POST /apps/activate` — body `{id}`
- `POST /orchestrate` — body `{text}`
- `POST /upload` — raw body；headers `x-file-name`（URL 编码）、`x-kind: asset|output`
- `POST /resolve/eval` — body `{code}`
- `POST /resolve/op` — body `{op,args}`
- `POST /folders/open` — body `{kind: "assets"|"outputs"}`，在资源管理器中打开 `D:\素材库` / `D:\作品集`（V1.1 新增）
- `POST /job/start` — body `{text}`，记录创作任务开始时的素材/作品基线（用于自动识别本次新增文件）（V1.2 新增）
- `POST /cleanup/request` — body `{assets?, outputs?, note?, title?}`，登记待用户选择清理的文件；不传列表时自动对比基线，返回 `{cleanup: pending|null}`（V1.2 新增）
- `POST /cleanup/resolve` — body `{id, deleteAssets?: boolean, deleteOutputs?: boolean}`，按用户选择把对应类别的文件移入回收站；两者皆 false 即保留全部；返回 `{ok, kept, deleted, failed, message}`（V1.2 新增）

新增端口：在 `index.js` 的 `routeHandler` 增加一条路由即可；`webServer.register` 返回 disposer，由 `hostCtx.effect` 管理生命周期。

## 扩展点

| 扩展 | 位置 |
| --- | --- |
| 新本地工具 | `index.js` → `APP_DEFS`（`id/name/exe/args/kind/keywords/match`）；在 `client.js` 的 `APP_ICON` 补图标；在 `detectIds` 加关键词规则。 |
| 新编排规则 | `index.js` → `detectIds` / `orchestrate`。 |
| 新 Resolve 能力 | `bridge.lua` → 增加 `function ops.xxx(a)` 并加入 `op` 分发表；Host 用 `resolve_op` 直接调用，无需改工具 schema。 |
| 新 HTTP 能力 | `index.js` → `routeHandler` + `routeHandler` 对应前端 `post()`。 |
| 新 UI 卡片 | `client/client.js` → `Workbench` 内新增 `cs-card`；样式集中在 `CSS`。 |
| 新路径/配置 | 环境变量 `CS_RUNTIME`、`CS_PYTHON`、`CS_ASSETS`、`CS_OUTPUTS`；默认见 `index.js` 顶部。 |

## 文件与运行目录

```
creative-studio/
  package.json          DSH bundle 清单（dsh.bundle / dsh.client）
  cordis.patch.yml      insert: { id: creative-studio, name: dsh-creative-studio }
  index.js              Host：HTTP 路由、工具、编排、桥接、上传
  client/client.js      Client：左侧栏入口 + 主面板工作台
  locale/{zh,en}.json   meta 标题/描述/详情
  icon.svg              左侧栏与插件市场图标
  tools/start_bridge.py 自动启动桥接（UI 自动化兜底）
  README.md
  CHANGELOG.md          V1.0 / V1.1 / V1.2 / V1.2 PRO TMST 更新记录

D:\DeepSeekCreativeStudio\runtime\
  bridge.lua            Resolve 内部 Lua 循环（文件信箱）
  csb.py                Python 客户端（锁、超时、序列化）
  rpc/                  信箱与临时请求
  bridge.log            桥接日志（如启用）

D:\素材库\               上传素材（默认）
D:\作品集\               最终作品输出
```

## 已知限制

- Resolve 免费版无外部脚本 API；桥接必须在 Resolve 内启动，且依赖 Resolve 的 Lua 沙箱（已按实测可用 API 实现）。
- `start_bridge.py` 为 UI 自动化兜底（点击坐标按 2560×1600 设计，按屏幕缩放），若 Resolve 开着模态框或特殊布局可能失败；此时请手动执行 `Workspace > Scripts > CreativeStudioBridge`。
- 自动编排按关键词匹配，未命中时只交给 DeepSeek Harness（`deepseek`），不会乱启动程序。
- 工作台内驱动依赖 DSH 客户端 `sessions` 服务（`create` / `retain` / `eventSource` / `prompt`）；若未来 DSH 版本调整接口，面板会显示明确错误并保留草稿，不会跳转到新空白对话。
- 清理弹窗默认在任意页面轮询 `/status`；删除即移入回收站，用户仍可从回收站恢复；`D:\素材库`、`D:\作品集` 内非本次任务的文件不会列入待删除清单。
- 上传为本地单用户接口，最大 512MB；不做病毒扫描 / 云端同步。
- 版本 1.2，非最终版本；接口与 UI 可能随后续版本演进。
