/**
 * DeepSeek Harness 智能体自主创作工具组 V1.4beta — Host entry.
 *
 * Responsibilities:
 *  - HTTP API under /creative-studio/api (used by the sidebar workbench UI)
 *  - Agent tool `creative_studio` (same operations as the UI)
 *  - Local app orchestration + professional scheduling plan (`/plan`), Resolve bridge control, uploads
 *  - Quick access to the outputs (D:\作品集) and assets (D:\素材库) folders
 *  - In-panel agent run: the workbench drives a DSH session without opening a new chat
 *  - Workbench session is pinned to Creator mode (`cordis`) with full access (`danger-full-access`)
 *  - Web Search Assistant (WSA): research the task online and gather references before creation
 *  - Creation job baseline + post-creation cleanup prompt (keep or delete used assets/works)
 *  - Local deployment port (loopback by default; optional LAN/team share mode with access code)
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn, execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const name = 'dsh-creative-studio';

const VERSION = '1.4beta';
const TITLE = 'DeepSeek Harness 智能体自主创作工具组 V1.4beta';
const ANNOUNCEMENT = {
  version: VERSION,
  date: '2026-12-19',
  title: 'V1.4beta 更新公告',
  summary: '企业级创作控制台改版：真实模型目录自由选择 + 思考强度自由切换 + 选择记忆；保留 WSA 联网检索、参考文献、反向提问、自动清理会话与本地部署端口。',
  items: [
    '企业级界面 V1.4beta：深色大厂级创作控制台——顶部品牌横幅与运行状态/本地端口/更新公告胶囊、能力矩阵、右侧创作软件矩阵、内嵌 AI 控制台与底部版本/扩展能力卡片，打造高密度专业工作台。',
    '模型自由选择：工作台通过 DSH 真实模型目录（modelDirectories）读取当前会话可用模型，按提供商分组下拉选择；直接切换当前工作台会话模型并即时生效，可自由选择 DeepSeek 等全部已接入模型。',
    '思考强度自由选择：按模型真实 reasoning.efforts 生成「默认 / 低 / 中 / 高 / 最高」等选项；与模型联动，切换模型自动匹配可用强度，随选随用。',
    '模型与强度记忆：本地记住上次选择（localStorage），新建工作台会话自动恢复；刷新/重开页面后自动同步当前会话真实模型与强度。',
    '会话自愈修复：工作台复用会话前自动恢复被归档的工作台会话，避免 DSH archived-session gate 导致的 blocked；若仍被阻止，界面会显示明确错误与重试指引，而不是只显示运行结束。',
    '保留 V1.4beta 全部能力：WSA 联网检索、参考文献摘录、反向提问、完成后自动移除会话、更新日志、创造模式 + 完全权限、素材库/作品集快捷打开、清理弹窗、Resolve 桥接与 22 个 creative_studio 动作。',
    '版本升级至 V1.4beta：creative_studio 描述、更新公告、locale、README、CHANGELOG 与本地控制台同步更新；模型选择使用 DSH 官方 ModelDirectory 服务。',
  ],
};

const WORKBENCH_AGENT_PRESET = 'cordis';
const WORKBENCH_AGENT_PRESET_LABEL = '创造模式';
const FULL_ACCESS_PRESET = 'danger-full-access';
const FULL_ACCESS_PRESET_LABEL = '完全权限';

/** Host services captured in apply(); the module-level route handler reads them lazily. */
const workbenchServices = {
  sessions: null,
  permissionPresets: null,
  web: null,
};

const HOME = os.homedir();
const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url));
const RUNTIME = process.env.CS_RUNTIME || 'D:\\DeepSeekCreativeStudio\\runtime';
const CSB = path.join(RUNTIME, 'csb.py');
const PY = process.env.CS_PYTHON || path.join(HOME, '.dsh', 'dsh-runtimes', 'dsh-primary-runtime', 'dependencies', 'python', 'python.exe');
const ASSETS = process.env.CS_ASSETS || 'D:\\素材库';
const OUTPUTS = process.env.CS_OUTPUTS || 'D:\\作品集';
const START_BRIDGE = path.join(PLUGIN_DIR, 'tools', 'start_bridge.py');
const JOB_FILE = path.join(RUNTIME, 'job.json');
const CLEANUP_FILE = path.join(RUNTIME, 'cleanup.json');

/* ------------------------------------------------------------------ *
 * Local deployment port (default 127.0.0.1:17891; optional shared mode
 * via runtime/local-deploy.json or DSH_CREATIVE_STUDIO_HOST=0.0.0.0)
 * ------------------------------------------------------------------ */
const LOCAL_PORT_BASE = 17891;
const LOCAL_CONFIG_FILE = path.join(RUNTIME, 'local-deploy.json');
const LOCAL_CODE_FILE = path.join(RUNTIME, 'local-deploy.code');
const LOCAL_SHARE_FILE = path.join(RUNTIME, 'local-deploy.share.txt');
let LOCAL_PORT_ENV = '';
let LOCAL_HOST = '127.0.0.1';
let LOCAL_TOKEN = '';
let LOCAL_PUBLIC_URL = '';
let LOCAL_ALLOW_ORIGINS = [];

function isLoopbackHost(host) {
  return ['127.0.0.1', 'localhost', '::1', '[::1]'].includes(String(host || '').trim().toLowerCase());
}
function readLocalConfig() {
  let cfg = {};
  try { cfg = JSON.parse(fs.readFileSync(LOCAL_CONFIG_FILE, 'utf8')) || {}; } catch { cfg = {}; }
  const shareFlag = ['1', 'true', 'yes', 'on'].includes(String(cfg.share ?? '').toLowerCase());
  LOCAL_PORT_ENV = String(process.env.DSH_CREATIVE_STUDIO_PORT || cfg.port || '').trim();
  LOCAL_HOST = String(process.env.DSH_CREATIVE_STUDIO_HOST || cfg.host || (shareFlag ? '0.0.0.0' : '127.0.0.1')).trim() || '127.0.0.1';
  LOCAL_TOKEN = String(process.env.DSH_CREATIVE_STUDIO_TOKEN || cfg.token || '');
  LOCAL_PUBLIC_URL = String(process.env.DSH_CREATIVE_STUDIO_PUBLIC_URL || cfg.publicUrl || '').trim().replace(/\/+$/, '');
  LOCAL_ALLOW_ORIGINS = String(process.env.DSH_CREATIVE_STUDIO_ALLOW_ORIGINS || (Array.isArray(cfg.allowOrigins) ? cfg.allowOrigins.join(',') : cfg.allowOrigins) || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
}
readLocalConfig();
let localServer = null;
const localDeployState = {
  running: false,
  host: LOCAL_HOST,
  port: 0,
  url: '',
  apiBase: '',
  defaultPort: LOCAL_PORT_BASE,
  startedAt: 0,
  error: '',
  tokenRequired: !!LOCAL_TOKEN,
  shareMode: false,
  accessCode: '',
  lanUrls: [],
  shareLinks: [],
  publicUrl: LOCAL_PUBLIC_URL,
  codeFile: '',
};

function localAuthLabel() {
  return LOCAL_TOKEN ? 'x-api-token / Authorization: Bearer / ?token=' : 'none (loopback only)';
}
function localDeployInfo() {
  return {
    ...localDeployState,
    defaultHost: '127.0.0.1',
    tokenRequired: !!LOCAL_TOKEN,
    accessCode: LOCAL_TOKEN || '',
    auth: localAuthLabel(),
  };
}

function localShareRequested() {
  return !isLoopbackHost(LOCAL_HOST) || !!LOCAL_PUBLIC_URL;
}

function localLanAddresses() {
  const out = [];
  try {
    for (const list of Object.values(os.networkInterfaces())) {
      for (const it of list || []) {
        if (it && it.family === 'IPv4' && !it.internal && it.address && !out.includes(it.address)) out.push(it.address);
      }
    }
  } catch { /* ignore */ }
  return out;
}

function localShareBases(port) {
  const addrs = [];
  if (LOCAL_HOST === '0.0.0.0' || LOCAL_HOST === '::') {
    for (const ip of localLanAddresses()) addrs.push(`http://${ip}:${port}`);
  } else if (!isLoopbackHost(LOCAL_HOST)) {
    const h = LOCAL_HOST.includes(':') ? `[${LOCAL_HOST}]` : LOCAL_HOST;
    addrs.push(`http://${h}:${port}`);
  }
  if (LOCAL_PUBLIC_URL) addrs.unshift(LOCAL_PUBLIC_URL);
  return addrs;
}

function ensureLocalToken() {
  if (LOCAL_TOKEN || !localShareRequested()) return;
  try {
    const existing = fs.readFileSync(LOCAL_CODE_FILE, 'utf8').trim();
    if (existing && existing.length >= 8) { LOCAL_TOKEN = existing; return; }
  } catch { /* generate below */ }
  LOCAL_TOKEN = crypto.randomBytes(12).toString('base64url');
  try {
    fs.mkdirSync(RUNTIME, { recursive: true });
    fs.writeFileSync(LOCAL_CODE_FILE, LOCAL_TOKEN + '\n', { encoding: 'utf8', mode: 0o600 });
  } catch { /* best effort */ }
}

function writeLocalShareFile() {
  try {
    fs.mkdirSync(RUNTIME, { recursive: true });
    const lines = [
      `${TITLE} — 本地部署端口分享信息`,
      `生成时间：${new Date().toLocaleString('zh-CN', { hour12: false })}`,
      `本机控制台：${localDeployState.url}/`,
      `API 基址：${localDeployState.apiBase}`,
      `健康检查：${localDeployState.url}/health`,
    ];
    if (localDeployState.shareMode) {
      lines.push('', `共享模式：${localDeployState.host === '0.0.0.0' || localDeployState.host === '::' ? '局域网（所有网卡）' : localDeployState.host}`);
      lines.push(`访问码（请只发给信任的人）：${LOCAL_TOKEN}`);
      for (const link of localDeployState.shareLinks) lines.push(`分享链接：${link}`);
      lines.push('', '安全提示：本端口可启动/关闭本机软件并执行 Resolve Lua；仅限信任的局域网使用，不要暴露到公网。');
    } else if (LOCAL_TOKEN) {
      lines.push(`访问码：${LOCAL_TOKEN}`);
      lines.push(`带码链接：${localDeployState.url}/?token=${encodeURIComponent(LOCAL_TOKEN)}`);
    } else {
      lines.push('当前为仅本机模式（127.0.0.1）；如需局域网共享，编辑 local-deploy.json: {"share":true,"host":"0.0.0.0"} 并重载插件。');
    }
    fs.writeFileSync(LOCAL_SHARE_FILE, lines.join('\r\n') + '\r\n', 'utf8');
  } catch { /* best effort */ }
}

function localPortCandidates() {
  if (LOCAL_PORT_ENV) {
    const n = Number(LOCAL_PORT_ENV);
    if (!Number.isInteger(n) || n < 1024 || n > 65535) throw new Error(`DSH_CREATIVE_STUDIO_PORT 无效: ${LOCAL_PORT_ENV}`);
    return [n];
  }
  return Array.from({ length: 10 }, (_, i) => LOCAL_PORT_BASE + i);
}

const APP_DEFS = [
  {
    id: 'resolve', name: 'DaVinci Resolve', kind: 'heavy', exe: 'D:\\Resolve.exe', args: [],
    role: '剪辑 / 调色 / Fusion 合成 / Fairlight 音频 / 渲染交付',
    keywords: ['达芬奇', 'resolve', '调色', '时间线', '特效', '合成', '渲染', '动画', '成片', '电影', '短片', 'fairlight', '剪辑', '视频', '字幕'],
    match: (p) => base(p.name) === 'resolve.exe' && !isPg(p),
  },
  {
    id: 'capcut', name: '剪映专业版', kind: 'heavy', exe: path.join(HOME, 'AppData', 'Local', 'JianyingPro', 'Apps', 'JianyingPro.exe'), args: [],
    role: '短视频快速剪辑 / 口播 / 字幕 / 模板',
    keywords: ['剪映', '短视频', '口播', '卡点', '抖音', 'vlog', '模板'],
    match: (p) => base(p.name) === 'jianyingpro.exe',
  },
  {
    id: 'cakewalk', name: 'Cakewalk Next', kind: 'heavy', exe: 'C:\\Program Files\\Cakewalk\\Next\\Next.exe', args: [],
    role: '音乐创作 / 编曲 / 录音 / 混音',
    keywords: ['音乐', '编曲', '作曲', '混音', '录音', '配乐', '歌曲', '音效', 'cakewalk', '母带'],
    match: (p) => base(p.name) === 'next.exe',
  },
  {
    id: 'proxy', name: 'Blackmagic Proxy Generator Lite', kind: 'medium', exe: 'D:\\Resolve.exe', args: ['-pg'],
    role: '素材代理生成（Proxy）',
    keywords: ['代理', 'proxy', 'proxy generator', '生成代理'],
    match: (p) => base(p.name) === 'resolve.exe' && isPg(p),
  },
  {
    id: 'remote_monitor', name: 'Blackmagic Remote Monitor', kind: 'medium', exe: 'D:\\Blackmagic Remote Monitor.exe', args: [],
    role: '远程监看',
    keywords: ['监看', '监视', '远程监看', 'remote monitor', 'remote'],
    match: (p) => base(p.name) === 'blackmagic remote monitor.exe',
  },
  {
    id: 'raw_player', name: 'Blackmagic RAW Player', kind: 'medium',
    exe: 'C:\\Program Files (x86)\\Blackmagic Design\\Blackmagic RAW\\Blackmagic RAW Player\\BlackmagicRAWPlayer.exe', args: [],
    role: 'RAW / BRAW 素材预览',
    keywords: ['raw 播放', 'raw播放', 'raw 预览', 'raw预览', 'raw player', 'braw', 'raw'],
    match: (p) => base(p.name) === 'blackmagicrawplayer.exe',
  },
  {
    id: 'raw_speed', name: 'Blackmagic RAW Speed Test', kind: 'medium',
    exe: 'C:\\Program Files (x86)\\Blackmagic Design\\Blackmagic RAW\\Blackmagic RAW Speed Test\\BlackmagicRAWSpeedTest.exe', args: [],
    role: '磁盘 / RAW 读写性能测速',
    keywords: ['测速', '速度测试', '性能测试', 'speed test', '磁盘测试', 'raw speed'],
    match: (p) => base(p.name) === 'blackmagicrawspeedtest.exe',
  },
  {
    id: 'control_panels', name: 'DaVinci Control Panels', kind: 'light',
    exe: 'C:\\Program Files (x86)\\Blackmagic Design\\DaVinci Control Panels\\Setup Utility\\DaVinci Control Panels Setup.exe', args: [],
    role: '调色台 / 控制面板设置',
    keywords: ['调色台', '控制面板', '控制台', 'control panel', 'panels'],
    match: (p) => base(p.name) === 'davinci control panels setup.exe',
  },
  {
    id: 'fairlight_utility', name: 'Fairlight Studio Utility', kind: 'light',
    exe: 'C:\\Program Files (x86)\\Blackmagic Design\\DaVinci Control Panels\\Fairlight Studio Utility\\Fairlight Studio Utility.exe', args: [],
    role: 'Fairlight 音频硬件设置',
    keywords: ['fairlight 设置', 'fairlight utility', 'fairlight setup', '音频硬件', '声卡'],
    match: (p) => base(p.name) === 'fairlight studio utility.exe',
  },
  {
    id: 'product_center', name: 'Cakewalk Product Center', kind: 'light',
    exe: 'C:\\Program Files\\Cakewalk\\Product Center\\ProductCenter.exe', args: [],
    role: 'Cakewalk 产品安装与更新',
    keywords: ['产品中心', 'product center', '安装', '更新'],
    match: (p) => base(p.name) === 'productcenter.exe',
  },
  {
    id: 'deepseek', name: 'DeepSeek Harness', kind: 'self', exe: 'E:\\deepseek harness\\DeepSeek Harness.exe', args: [],
    role: '智能体 / 模型对话 / 任务规划（本工具组宿主）',
    keywords: ['deepseek', 'harness', '智能体', '模型', '思考', '对话', '助手'],
    match: (p) => base(p.name) === 'deepseek harness.exe',
  },
];

const APP_BY_ID = new Map(APP_DEFS.map((a) => [a.id, a]));
const APP_NAMES = APP_DEFS.map((a) => a.name);
const APP_IDS = APP_DEFS.map((a) => a.id);

function base(s) {
  return String(s || '').toLowerCase();
}

function isPg(p) {
  const cmd = String(p.commandLine || '');
  return /(?:^|\s)-pg(?:\s|$)/i.test(cmd);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensureDirs() {
  for (const dir of [RUNTIME, path.join(RUNTIME, 'rpc'), ASSETS, OUTPUTS]) {
    try { fs.mkdirSync(dir, { recursive: true }); } catch { /* ignore */ }
  }
}

function normalizeFolderKind(kind) {
  const k = String(kind || '').trim().toLowerCase();
  if (['outputs', 'output', '作品集', 'works', 'result', 'results'].includes(k)) return 'outputs';
  if (['assets', 'asset', '素材库', 'input', 'inputs'].includes(k)) return 'assets';
  return '';
}

async function openFolder(kind) {
  const k = normalizeFolderKind(kind);
  if (!k) throw new Error('folder 需要 outputs（作品集）或 assets（素材库）');
  const dir = k === 'outputs' ? OUTPUTS : ASSETS;
  ensureDirs();
  try {
    const child = spawn('explorer.exe', [dir], {
      detached: true,
      stdio: 'ignore',
      windowsHide: false,
    });
    child.unref();
  } catch (error) {
    throw new Error(`打开文件夹失败：${error.message || error}`);
  }
  await sleep(350);
  return {
    ok: true,
    kind: k,
    dir,
    message: `已在资源管理器中打开${k === 'outputs' ? '作品集' : '素材库'}：${dir}`,
  };
}

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, {
      windowsHide: true,
      maxBuffer: 32 * 1024 * 1024,
      encoding: 'utf8',
      ...opts,
    }, (error, stdout, stderr) => {
      if (error) {
        error.stdout = stdout;
        error.stderr = stderr;
        reject(error);
      } else {
        resolve({ stdout: String(stdout || ''), stderr: String(stderr || '') });
      }
    });
  });
}

function parseJsonLoose(text) {
  const raw = String(text || '').trim().replace(/^\uFEFF/, '');
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { /* continue */ }
  const first = raw.indexOf('{');
  const last = raw.lastIndexOf('}');
  if (first >= 0 && last > first) {
    try { return JSON.parse(raw.slice(first, last + 1)); } catch { /* ignore */ }
  }
  return null;
}

async function csb(args, timeout = 120000) {
  let out;
  try {
    out = await run(PY, [CSB, ...args], { cwd: RUNTIME, timeout });
  } catch (error) {
    const stderr = String(error.stderr || '').trim();
    const stdout = String(error.stdout || '').trim();
    throw new Error(stderr || stdout || error.message || 'csb.py failed');
  }
  const text = out.stdout.trim();
  const parsed = parseJsonLoose(text);
  if (parsed === null) return text;
  return parsed;
}

async function bridgeInfo(timeout = 5000) {
  return csb(['info'], timeout);
}

async function bridgePing(timeout = 3000) {
  return csb(['ping'], timeout);
}

let procCache = { at: 0, data: [] };

async function listProcesses(force = false) {
  if (!force && Date.now() - procCache.at < 2500) return procCache.data;
  let list = [];
  try {
    const names = [...new Set(APP_DEFS.map((a) => path.basename(a.exe)))];
    const ps = `$names=@(${names.map((n) => `'${n.replace(/'/g, "''")}'`).join(',')}); Get-CimInstance Win32_Process | Where-Object { $names -contains $_.Name } | Select-Object ProcessId,Name,CommandLine | ConvertTo-Json -Compress`;
    const { stdout } = await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { timeout: 8000 });
    const parsed = parseJsonLoose(stdout);
    if (Array.isArray(parsed)) list = parsed;
    else if (parsed && typeof parsed === 'object') list = [parsed];
  } catch {
    try {
      const { stdout } = await run('tasklist.exe', ['/FO', 'CSV', '/NH'], { timeout: 6000 });
      list = stdout.split(/\r?\n/).map((line) => {
        const parts = line.split('","').map((s) => s.replace(/^"|"$/g, ''));
        if (parts.length < 2) return null;
        return { ProcessId: Number(parts[1]), Name: parts[0], CommandLine: '' };
      }).filter(Boolean);
    } catch { /* ignore */ }
  }
  const wanted = new Set(APP_DEFS.map((a) => path.basename(a.exe).toLowerCase()));
  list = list
    .filter((p) => p && p.Name && wanted.has(String(p.Name).toLowerCase()))
    .map((p) => ({
      pid: Number(p.ProcessId ?? p.pid ?? 0),
      name: String(p.Name ?? p.name ?? ''),
      commandLine: String(p.CommandLine ?? p.commandLine ?? ''),
    }));
  procCache = { at: Date.now(), data: list };
  return list;
}

function inferApps(procs) {
  return APP_DEFS.map((app) => {
    const hits = procs.filter((p) => {
      try { return app.match(p); } catch { return false; }
    });
    return {
      id: app.id,
      name: app.name,
      role: app.role,
      kind: app.kind,
      exe: app.exe,
      running: hits.length > 0,
      pids: hits.map((p) => p.pid),
      keywords: app.keywords,
    };
  });
}

async function appStates(force = false) {
  const procs = await listProcesses(force);
  return inferApps(procs);
}

async function perf() {
  const total = os.totalmem();
  const free = os.freemem();
  const cpus = os.cpus();
  return {
    totalGB: +(total / 1e9).toFixed(2),
    freeGB: +(free / 1e9).toFixed(2),
    usedGB: +((total - free) / 1e9).toFixed(2),
    cpus: cpus.length,
    cpuModel: cpus[0]?.model || '',
    load1: +(os.loadavg?.()[0] || 0).toFixed(2),
  };
}

function listDir(dir, limit = 40) {
  try {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const rows = [];
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const full = path.join(dir, entry.name);
      let stat = null;
      try { stat = fs.statSync(full); } catch { continue; }
      rows.push({
        name: entry.name,
        dir: entry.isDirectory(),
        size: entry.isDirectory() ? 0 : stat.size,
        mtime: stat.mtimeMs,
      });
    }
    rows.sort((a, b) => b.mtime - a.mtime);
    return rows.slice(0, limit);
  } catch {
    return [];
  }
}

function readJsonStore(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').trim();
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJsonStore(file, data) {
  try {
    if (data === null || data === undefined) {
      try { fs.unlinkSync(file); } catch { /* ignore */ }
      return;
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
  } catch { /* ignore */ }
}

function listNames(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name);
  } catch {
    return [];
  }
}

function snapshotDir(dir) {
  const map = {};
  for (const name of listNames(dir)) {
    try {
      const st = fs.statSync(path.join(dir, name));
      map[name] = { mtimeMs: Math.round(st.mtimeMs), size: st.size };
    } catch { /* skip */ }
  }
  return map;
}

function readCleanup() {
  const data = readJsonStore(CLEANUP_FILE);
  return data && data.id ? data : null;
}

function normalizeArtifacts(value, dir) {
  const raw = Array.isArray(value)
    ? value
    : (typeof value === 'string' ? value.split(/[\n,;]+/) : []);
  const out = [];
  const seen = new Set();
  for (const ref of raw) {
    try {
      const name = path.basename(String(ref || '').trim().replace(/^["']|["']$/g, '').replace(/\\/g, '/'));
      if (!name || name.startsWith('.') || seen.has(name)) continue;
      const full = path.join(dir, name);
      const stat = fs.statSync(full);
      if (!stat.isFile()) continue;
      seen.add(name);
      out.push({ name, size: stat.size, path: full });
    } catch { /* skip missing */ }
  }
  return out;
}

function dedupeArtifacts(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (!item || !item.name || seen.has(item.name)) return false;
    seen.add(item.name);
    return true;
  });
}

function jobStart() {
  ensureDirs();
  const startedAt = Date.now();
  const assets = snapshotDir(ASSETS);
  const outputs = snapshotDir(OUTPUTS);
  const job = { startedAt, assets, outputs };
  writeJsonStore(JOB_FILE, job);
  return {
    ok: true,
    startedAt,
    baseline: { assets: Object.keys(assets).length, outputs: Object.keys(outputs).length },
    message: '已记录创作前基线；完成创作后请调用 finish_creation。',
  };
}

function addedSince(dir, before) {
  const beforeMap = before && !Array.isArray(before) && typeof before === 'object' ? before : null;
  if (!beforeMap) {
    // 兼容旧基线（仅文件名数组）：只识别新文件名
    const old = new Set(Array.isArray(before) ? before : []);
    return listNames(dir).filter((n) => !old.has(n));
  }
  const changed = [];
  for (const name of listNames(dir)) {
    try {
      const st = fs.statSync(path.join(dir, name));
      const b = beforeMap[name];
      if (!b || b.mtimeMs !== Math.round(st.mtimeMs) || b.size !== st.size) changed.push(name);
    } catch { /* skip */ }
  }
  return changed;
}

function requestCleanup(input = {}) {
  ensureDirs();
  let assets = normalizeArtifacts(input.assets, ASSETS);
  let outputs = normalizeArtifacts(input.outputs, OUTPUTS);
  // 显式传了某一类列表就完全信任调用方；只有没传的那一类才用创作基线自动补全。
  // 这样 finish_creation 明确列出本次素材/作品时，不会把目录里旧文件或无关文件带进清理提示。
  const autoAssets = input.assets === undefined || input.assets === null;
  const autoOutputs = input.outputs === undefined || input.outputs === null;
  const job = (autoAssets || autoOutputs) ? readJsonStore(JOB_FILE) : null;
  if (job && job.startedAt) {
    if (autoAssets) {
      const addedAssets = addedSince(ASSETS, job.assets)
        .map((n) => normalizeArtifacts([n], ASSETS)[0]).filter(Boolean);
      assets = dedupeArtifacts([...assets, ...addedAssets]);
    }
    if (autoOutputs) {
      const addedOutputs = addedSince(OUTPUTS, job.outputs)
        .map((n) => normalizeArtifacts([n], OUTPUTS)[0]).filter(Boolean);
      outputs = dedupeArtifacts([...outputs, ...addedOutputs]);
    }
  }
  if (!assets.length && !outputs.length) {
    return {
      ok: true,
      pending: false,
      message: '没有检测到本次新增或明确指定的素材/作品；未创建清理提示。',
    };
  }
  const pending = {
    id: `cleanup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    title: String(input.title || '创作完成 · 素材与作品处理'),
    note: String(input.note || ''),
    assets: assets.map(({ name, size }) => ({ name, size })),
    outputs: outputs.map(({ name, size }) => ({ name, size })),
  };
  writeJsonStore(CLEANUP_FILE, pending);
  return {
    ok: true,
    pending: true,
    cleanup: pending,
    message: `已生成清理提示：素材 ${pending.assets.length} 个，作品 ${pending.outputs.length} 个；等待用户在界面选择保留或删除。`,
  };
}

async function recycleFile(file) {
  try { fs.chmodSync(file, 0o666); } catch { /* ignore */ }
  const ps = `Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile('${file.replace(/'/g, "''")}', 'OnlyErrorDialogs', 'SendToRecycleBin')`;
  try {
    await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { timeout: 12000 });
    return { ok: true, mode: 'recycle' };
  } catch {
    try {
      fs.unlinkSync(file);
      return { ok: true, mode: 'delete' };
    } catch (error) {
      return { ok: false, error: String(error?.message || error) };
    }
  }
}

async function resolveCleanup(input = {}) {
  const pending = readCleanup();
  if (!pending) {
    return { ok: true, kept: false, deleted: [], failed: [], message: '当前没有待处理的清理提示。' };
  }
  const id = String(input.id || '');
  if (id && id !== pending.id) {
    return { ok: false, error: '清理提示已更新，请刷新界面后重试。' };
  }
  const deleteAssets = Boolean(input.deleteAssets);
  const deleteOutputs = Boolean(input.deleteOutputs);
  const targets = [];
  if (deleteAssets) {
    for (const item of pending.assets || []) targets.push({ ...item, dir: ASSETS, kind: 'asset' });
  }
  if (deleteOutputs) {
    for (const item of pending.outputs || []) targets.push({ ...item, dir: OUTPUTS, kind: 'output' });
  }
  const deleted = [];
  const failed = [];
  for (const item of targets) {
    const full = path.join(item.dir, path.basename(String(item.name || '')));
    const rel = path.relative(path.resolve(item.dir), path.resolve(full));
    if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
      failed.push({ name: item.name, error: '路径不合法' });
      continue;
    }
    if (!fs.existsSync(full)) {
      failed.push({ name: item.name, error: '文件已不存在' });
      continue;
    }
    const result = await recycleFile(full);
    if (result.ok) deleted.push({ name: item.name, kind: item.kind, mode: result.mode });
    else failed.push({ name: item.name, error: result.error });
  }
  writeJsonStore(CLEANUP_FILE, null);
  const kept = !deleteAssets && !deleteOutputs;
  let message;
  if (kept) message = '已保留全部素材与作品。';
  else if (deleted.length && !failed.length) message = `已将 ${deleted.length} 个文件移入回收站，可从回收站恢复。`;
  else if (deleted.length) message = `已将 ${deleted.length} 个文件移入回收站；${failed.length} 个未能处理，请手动检查。`;
  else message = '没有文件被删除，请检查文件是否仍存在后重试。';
  return { ok: true, kept, deleted, failed, message, cleanupId: pending.id };
}

async function statusPayload() {
  ensureDirs();
  const [apps, p, bridge] = await Promise.all([
    appStates(),
    perf(),
    (async () => {
      try {
        const info = await bridgeInfo(5000);
        return { ok: true, info };
      } catch (error) {
        return { ok: false, error: String(error.message || error) };
      }
    })(),
  ]);
  return {
    ok: true,
    version: VERSION,
    title: TITLE,
    announcement: ANNOUNCEMENT,
    bridge,
    perf: p,
    apps,
    dirs: { outputs: OUTPUTS, assets: ASSETS, runtime: RUNTIME },
    cwd: process.cwd(),
    workbench: {
      agentPreset: WORKBENCH_AGENT_PRESET,
      agentPresetLabel: WORKBENCH_AGENT_PRESET_LABEL,
      permission: FULL_ACCESS_PRESET,
      permissionLabel: FULL_ACCESS_PRESET_LABEL,
    },
    research: {
      webAvailable: !!(workbenchServices.web && typeof workbenchServices.web.search === 'function'),
      provider: 'DSH web.search / web.fetch',
    },
    localDeploy: localDeployInfo(),
    cleanup: readCleanup(),
    outputs: listDir(OUTPUTS),
    assets: listDir(ASSETS),
    limits: { uploadMB: 512 },
  };
}

function appDto(app, running) {
  return {
    id: app.id,
    name: app.name,
    role: app.role,
    kind: app.kind,
    exe: app.exe,
    running,
  };
}

async function launchApp(id) {
  const app = APP_BY_ID.get(id);
  if (!app) throw new Error(`未知工具 id: ${id}`);
  const states = await appStates(true);
  const state = states.find((s) => s.id === id);
  if (state?.running) {
    return { ok: true, id, name: app.name, already: true, pids: state.pids, message: '已在运行' };
  }
  if (!fs.existsSync(app.exe)) {
    throw new Error(`找不到程序：${app.exe}`);
  }
  const child = spawn(app.exe, app.args || [], {
    detached: true,
    stdio: 'ignore',
    cwd: path.dirname(app.exe),
    windowsHide: false,
  });
  child.unref();
  await sleep(700);
  return { ok: true, id, name: app.name, pid: child.pid, message: '已启动' };
}

async function closeApp(id) {
  const app = APP_BY_ID.get(id);
  if (!app) throw new Error(`未知工具 id: ${id}`);
  if (id === 'deepseek') throw new Error('不允许关闭 DeepSeek Harness 自身');
  const states = await appStates(true);
  const state = states.find((s) => s.id === id);
  if (!state?.running) return { ok: true, id, name: app.name, closed: 0, message: '未在运行' };
  let closed = 0;
  for (const pid of state.pids) {
    try {
      await run('taskkill.exe', ['/PID', String(pid), '/T', '/F'], { timeout: 8000 });
      closed += 1;
    } catch { /* ignore */ }
  }
  procCache.at = 0;
  await sleep(500);
  return { ok: true, id, name: app.name, closed, message: closed ? '已关闭' : '关闭失败' };
}

async function activateApp(id) {
  const app = APP_BY_ID.get(id);
  if (!app) throw new Error(`未知工具 id: ${id}`);
  const states = await appStates(true);
  const state = states.find((s) => s.id === id);
  if (!state?.running) {
    return { ok: false, id, name: app.name, error: '程序尚未运行，请先启动' };
  }
  if (id === 'deepseek') {
    return { ok: true, id, name: app.name, message: 'DeepSeek Harness 当前正在使用' };
  }
  const pid = state.pids[0];
  try {
    const ps = `$ws=New-Object -ComObject WScript.Shell; [void]$ws.AppActivate(${Number(pid)})`;
    await run('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps], { timeout: 6000 });
  } catch { /* ignore */ }
  return { ok: true, id, name: app.name, pid, message: '已聚焦' };
}

function detectIds(text) {
  const raw = String(text || '').trim();
  const t = raw.toLowerCase();
  const has = (word) => t.includes(String(word).toLowerCase());
  const ids = [];
  const add = (id) => { if (!ids.includes(id)) ids.push(id); };
  const full = /全部|所有|全流程|全链路|整套|全套|协同|一起|同时/.test(raw);

  if (full) {
    for (const id of ['resolve', 'capcut', 'cakewalk', 'proxy', 'remote_monitor', 'raw_player', 'raw_speed', 'control_panels', 'fairlight_utility', 'product_center', 'deepseek']) add(id);
    return { ids, full, note: '识别为全流程协同' };
  }

  const capcutHit = ['剪映', '短视频', '口播', '卡点', '抖音', 'vlog', '模板'].some(has);
  if (capcutHit) add('capcut');
  const resolveExplicit = ['达芬奇', 'resolve', '调色', '时间线', '特效', '合成', '渲染', '动画', '成片', '电影', '短片', 'fairlight'].some(has);
  const resolveGeneral = ['剪辑', '视频', '字幕'].some(has);
  if (resolveExplicit || (resolveGeneral && !capcutHit)) add('resolve');
  if (['音乐', '编曲', '作曲', '混音', '录音', '配乐', '歌曲', '音效', 'cakewalk', '母带'].some(has)) add('cakewalk');
  if (['代理', 'proxy', '生成代理'].some(has)) add('proxy');
  if (['监看', '监视', 'remote monitor'].some(has)) add('remote_monitor');
  if (['raw 播放', 'raw播放', 'raw 预览', 'raw预览', 'raw player', 'braw'].some(has) || /\braw\b/.test(t)) add('raw_player');
  if (['测速', '速度测试', '性能测试', 'speed test', '磁盘测试'].some(has)) add('raw_speed');
  if (['调色台', '控制面板', '控制台', 'control panel', 'panels'].some(has)) add('control_panels');
  if (['音频硬件', '声卡', 'fairlight utility', 'fairlight 设置'].some(has)) add('fairlight_utility');
  if (['产品中心', 'product center', '安装', '更新'].some(has)) add('product_center');
  if (['deepseek', 'harness', '智能体', '模型', '思考', '对话', '助手'].some(has)) add('deepseek');

  return { ids, full, note: '' };
}

async function buildPlan(text) {
  const raw = String(text || '').trim();
  const t = raw.toLowerCase();
  const has = (word) => t.includes(String(word).toLowerCase());
  const { ids } = detectIds(raw);
  const wantsVideo = ['动画', '视频', '成片', '短片', '电影', '剪辑', '调色', '字幕', '特效', '合成', '转场', '片头', '片尾', 'vlog', 'mv', '故事'].some(has) || ids.includes('resolve') || ids.includes('capcut');
  const wantsMusic = ['配乐', '音乐', '编曲', '作曲', '混音', '音效', '歌曲', '母带', '录音', '伴奏'].some(has) || ids.includes('cakewalk');
  const wantsRaw = ['raw', 'braw', '测速', '速度测试', '性能测试', '磁盘测试'].some(has) || ids.includes('raw_speed') || ids.includes('raw_player');
  const full = ['全流程', '全链路', '全套', '全部', '所有', '协同', '一起', '同时'].some(has);
  const steps = [];
  const add = (appId, action, deliverable) => {
    if (appId !== 'finish_creation' && !APP_BY_ID.get(appId)) return;
    if (steps.some((s) => s.appId === appId && s.action === action)) return;
    steps.push({ order: steps.length + 1, appId, appName: appId === 'finish_creation' ? '创作收尾' : APP_BY_ID.get(appId).name, action, deliverable });
  };
  let intent = '工具调度与准备';
  if (full) {
    intent = '全流程协同创作';
    add('cakewalk', '创作配乐/音效，导出 WAV 到 D:\\素材库', '原创配乐 WAV');
    add('resolve', '导入素材，搭建时间线并完成 Fusion/剪辑/调色，导出成片到 D:\\作品集', '成片 MP4');
    add('finish_creation', '调用 finish_creation 汇总本次素材与作品，弹出保留/删除选择', '用户确认清理');
  } else {
    if (wantsVideo) {
      intent = wantsMusic ? '视频 + 配乐（协同创作）' : '视频/动画创作';
      if (ids.includes('capcut') && !ids.includes('resolve')) add('capcut', '导入素材、完成剪辑与字幕，导出到 D:\\作品集', '成片 MP4');
      else add('resolve', '导入素材，搭建时间线并完成剪辑/Fusion/调色，导出到 D:\\作品集', '成片 MP4');
    }
    if (wantsMusic) {
      if (!wantsVideo) intent = '音乐/配乐创作';
      add('cakewalk', wantsVideo ? '创作/导入配乐并导出 WAV 到 D:\\素材库' : '编曲/混音并导出音频成品到 D:\\作品集', wantsVideo ? '配乐 WAV' : '音频成品');
    }
    if (wantsRaw) {
      if (!wantsVideo && !wantsMusic) intent = 'RAW 预览与性能测试';
      add(ids.includes('raw_speed') ? 'raw_speed' : 'raw_player', '打开 RAW 素材/运行磁盘与 RAW 读写测速，记录结果', '测速/预览结果');
    }
    if (ids.includes('proxy')) add('proxy', '为素材生成代理文件，供 Resolve 使用', '代理文件');
    if (ids.includes('remote_monitor')) add('remote_monitor', '打开远程监看，连接当前工程画面', '监看连接');
    if (ids.includes('control_panels')) add('control_panels', '检查/配置调色台与控制面板', '控制面板就绪');
    if (ids.includes('fairlight_utility')) add('fairlight_utility', '检查 Fairlight 音频硬件与驱动设置', '音频硬件就绪');
    if (ids.includes('product_center')) add('product_center', '检查 Cakewalk 产品更新/安装', '产品中心已打开');
    if (!steps.length) add('resolve', '打开 DaVinci Resolve 并准备创作环境', '准备就绪');
    add('finish_creation', '调用 finish_creation 汇总本次素材与作品，弹出保留/删除选择', '用户确认清理');
  }
  const [p, states] = await Promise.all([perf(), appStates(true)]);
  const heavyRunning = states.filter((s) => s.kind === 'heavy' && s.running).length;
  const heavyBudget = p.freeGB >= 6 ? 3 : p.freeGB >= 3.5 ? 2 : 1;
  const recommended = [...new Set(steps.filter((s) => s.appId !== 'finish_creation').map((s) => s.appId))];
  return {
    ok: true, version: VERSION, text: raw, intent, steps, recommended,
    perf: { freeGB: p.freeGB, totalGB: p.totalGB, heavyBudget, heavyRunning },
    notes: [
      `内存预算：当前可用 ${p.freeGB} GB；重载软件按预算串行启动（上限 ${heavyBudget} 个并发），轻载工具可并行。`,
      '素材统一放入 D:\\素材库，作品统一放入 D:\\作品集；画面与配乐可并行准备，最终由 Resolve 统一合成导出。',
      '创作必须由本地工具真实完成；智能体需调用 creative_studio 的 resolve_* / launch_app / orchestrate / finish_creation，不得只启动软件或只给方案。',
    ],
  };
}

async function orchestrate(text) {
  ensureDirs();
  const { ids, full, note } = detectIds(text);
  const plan = ids.length ? ids : ['deepseek'];
  const [states, p] = await Promise.all([appStates(true), perf()]);
  const stateById = new Map(states.map((s) => [s.id, s]));
  const heavyBudget = p.freeGB >= 6 ? 3 : p.freeGB >= 3.5 ? 2 : 1;
  let heavyRunning = states.filter((s) => s.kind === 'heavy' && s.running).length;
  const launched = [];
  const already = [];
  const deferred = [];
  const errors = [];

  for (const id of plan) {
    const app = APP_BY_ID.get(id);
    if (!app) continue;
    const state = stateById.get(id);
    if (state?.running) {
      already.push({ id, name: app.name, pids: state.pids });
      if (id !== 'deepseek') {
        try { await activateApp(id); } catch { /* ignore */ }
      }
      continue;
    }
    if (app.kind === 'heavy') {
      if (heavyRunning >= heavyBudget) {
        deferred.push({ id, name: app.name, reason: `可用内存 ${p.freeGB}GB，重载工具并发上限 ${heavyBudget}` });
        continue;
      }
      heavyRunning += 1;
    }
    try {
      const result = await launchApp(id);
      launched.push({ id, name: app.name, pid: result.pid, kind: app.kind });
      await sleep(app.kind === 'heavy' ? 800 : 250);
    } catch (error) {
      errors.push({ id, name: app.name, error: String(error.message || error) });
    }
  }

  return {
    ok: true,
    text: String(text || ''),
    plan: plan.map((id) => ({ id, name: APP_BY_ID.get(id)?.name || id })),
    launched,
    already,
    deferred,
    errors,
    full,
    note,
    perf: { freeGB: p.freeGB, totalGB: p.totalGB, heavyBudget },
    message: plan.length
      ? `已解析 ${plan.length} 个工具：启动 ${launched.length}，已运行 ${already.length}，延后 ${deferred.length}，失败 ${errors.length}`
      : '未识别到具体工具',
  };
}

async function startBridge() {
  try {
    const info = await bridgeInfo(3500);
    return { ok: true, started: false, detail: info, message: '桥接已在运行' };
  } catch { /* not running */ }
  let out;
  try {
    out = await run(PY, [START_BRIDGE], { cwd: RUNTIME, timeout: 70000 });
  } catch (error) {
    const msg = String(error.stderr || error.stdout || error.message || error).trim();
    return { ok: false, error: msg || '启动桥接脚本失败', hint: '请在 Resolve 中执行 Workspace > Scripts > CreativeStudioBridge' };
  }
  const parsed = parseJsonLoose(out.stdout);
  if (parsed && parsed.ok) {
    let info = null;
    try { info = await bridgeInfo(3000); } catch { /* ignore */ }
    return { ok: true, started: true, detail: info || parsed.detail, message: '桥接已启动' };
  }
  return {
    ok: false,
    error: parsed?.error || out.stderr?.trim() || '桥接未响应',
    hint: '请在 Resolve 中执行 Workspace > Scripts > CreativeStudioBridge（或检查项目是否已打开）',
  };
}

async function stopBridge() {
  const stopFile = path.join(RUNTIME, 'rpc', 'stop.json');
  fs.writeFileSync(stopFile, '{}', 'utf8');
  try {
    const result = await csb(['opfile', 'stop', stopFile], 8000);
    return { ok: true, result, message: '桥接已停止' };
  } catch (error) {
    return { ok: false, error: String(error.message || error) };
  } finally {
    try { fs.unlinkSync(stopFile); } catch { /* ignore */ }
  }
}

async function resolveEval(code, timeout = 60000) {
  const id = `eval-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const file = path.join(RUNTIME, 'rpc', `${id}.lua`);
  fs.writeFileSync(file, String(code || ''), 'utf8');
  try {
    return await csb(['evalfile', file], timeout);
  } finally {
    try { fs.unlinkSync(file); } catch { /* ignore */ }
  }
}

async function resolveOp(op, args = {}, timeout = 120000) {
  const id = `op-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
  const file = path.join(RUNTIME, 'rpc', `${id}.json`);
  fs.writeFileSync(file, JSON.stringify(args || {}), 'utf8');
  try {
    return await csb(['opfile', String(op), file], timeout);
  } finally {
    try { fs.unlinkSync(file); } catch { /* ignore */ }
  }
}

function sanitizeFileName(raw) {
  let name = String(raw || '').trim();
  try { name = decodeURIComponent(name); } catch { /* ignore */ }
  name = name.replace(/[\\/]/g, '_');
  name = name.replace(/[<>:"|?*\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '');
  if (!name) name = `upload-${Date.now()}.bin`;
  if (name.length > 160) {
    const ext = path.extname(name);
    name = name.slice(0, 160 - ext.length) + ext;
  }
  return name;
}

function uniquePath(dir, name) {
  let target = path.join(dir, name);
  if (!fs.existsSync(target)) return target;
  const ext = path.extname(name);
  const stem = name.slice(0, name.length - ext.length);
  for (let i = 1; i < 5000; i += 1) {
    const candidate = path.join(dir, `${stem}-${i}${ext}`);
    if (!fs.existsSync(candidate)) return candidate;
  }
  return path.join(dir, `${stem}-${Date.now()}${ext}`);
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  try {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'content-length': Buffer.byteLength(body),
    });
    res.end(body);
  } catch { /* connection closed */ }
}

async function readJsonBody(req, limit = 8 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('请求体过大');
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) return {};
  try { return JSON.parse(text); } catch { throw new Error('无效的 JSON 请求体'); }
}

async function readRawBody(req, limit = 512 * 1024 * 1024) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Error('文件超过 512MB 上限');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function handleUpload(req) {
  ensureDirs();
  const size = Number(req.headers['content-length'] || 0);
  if (size > 512 * 1024 * 1024) throw new Error('文件超过 512MB 上限');
  const kind = String(req.headers['x-kind'] || 'asset').toLowerCase() === 'output' ? 'output' : 'asset';
  const dir = kind === 'output' ? OUTPUTS : ASSETS;
  const name = sanitizeFileName(req.headers['x-file-name'] || '');
  const body = await readRawBody(req);
  const target = uniquePath(dir, name);
  fs.writeFileSync(target, body);
  return { ok: true, kind, dir, name: path.basename(target), size: body.length };
}

/**
 * Pin a live workbench session to Creator mode's security posture: full access.
 * The session must be created with `agentPreset: "cordis"` by the client; this
 * host-side step runs BEFORE the first prompt so the agent's initial permission
 * pin sees `danger-full-access` instead of the default workspace-write preset.
 */
async function prepareWorkbench(raw) {
  const sessionId = String(raw?.sessionId || '').trim();
  if (!sessionId) throw new Error('缺少 sessionId');
  const sessions = workbenchServices.sessions;
  const permissionPresets = workbenchServices.permissionPresets;
  if (!sessions || typeof sessions.get !== 'function') {
    throw new Error('宿主 sessions 服务尚未就绪，请稍后重试');
  }
  if (!permissionPresets || typeof permissionPresets.set !== 'function' || typeof permissionPresets.current !== 'function') {
    throw new Error('宿主 permissionPresets 服务尚未就绪，无法授予完全权限');
  }
  let session = null;
  let lastError = null;
  for (let i = 0; i < 60 && !session; i += 1) {
    try { session = sessions.get(sessionId); } catch (error) { lastError = error; }
    if (!session) await sleep(50);
  }
  if (!session) {
    throw new Error('创作工作台会话尚未就绪' + (lastError ? '：' + String(lastError.message || lastError) : ''));
  }
  let before = '';
  try { before = String(permissionPresets.current(session) || ''); } catch { /* set below */ }
  if (before !== FULL_ACCESS_PRESET) {
    permissionPresets.set(session, FULL_ACCESS_PRESET);
  }
  const permission = String(permissionPresets.current(session) || '');
  if (permission !== FULL_ACCESS_PRESET) {
    throw new Error(`未能为创作工作台授予完全权限（当前：${permission || '未知'}）`);
  }
  return {
    ok: true,
    sessionId,
    permission,
    permissionLabel: FULL_ACCESS_PRESET_LABEL,
    agentPreset: WORKBENCH_AGENT_PRESET,
    agentPresetLabel: WORKBENCH_AGENT_PRESET_LABEL,
    message: '创作工作台已启用创造模式 + 完全权限',
  };
}

/* ------------------------------------------------------------------ *
 * V1.4beta — Web Search Assistant
 * Search the web, collect references, fetch a few excerpts and build a
 * compact research brief that the client prepends to the creation prompt.
 * ------------------------------------------------------------------ */
const RESEARCH_TIMEOUT_MS = 20000;

function stripHtml(input) {
  return String(input || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(p|div|li|h[1-6]|tr|br|section|article)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

function trimText(value, max = 1200) {
  const s = String(value || '').trim();
  return s.length > max ? s.slice(0, max).trimEnd() + '…' : s;
}

function buildResearchQueries(rawText) {
  const raw = String(rawText || '').trim().replace(/\s+/g, ' ');
  const queries = [raw.slice(0, 140)];
  let extra = '创作 设计 流程 参考 案例 教程';
  if (/动画|视频|成片|剪辑|短片|电影|特效|转场/i.test(raw)) extra = 'DaVinci Resolve Fusion 动画 制作流程 参考 教程';
  else if (/配乐|音乐|编曲|混音|音效|歌曲|母带/i.test(raw)) extra = '配乐 编曲 音效设计 制作流程 参考';
  else if (/raw|braw|测速|磁盘/i.test(raw)) extra = 'Blackmagic RAW 测速 工作流 参考';
  else if (/海报|图片|视觉|设计|插画/i.test(raw)) extra = '视觉设计 创作流程 参考 案例';
  queries.push(`${raw.slice(0, 80)} ${extra}`.slice(0, 180));
  return [...new Set(queries)].slice(0, 2);
}

/**
 * Research a user task online. Never throws for search failures: returns
 * `{ok:false,error,...}` so the workbench can still proceed in offline mode.
 */
async function webResearch(rawText) {
  const text = String(rawText || '').trim();
  if (!text) throw new Error('缺少需要联网识别的文本 text');
  const web = workbenchServices.web;
  const queries = buildResearchQueries(text);
  if (!web || typeof web.search !== 'function') {
    return {
      ok: false, enabled: false, text, queries, sources: [], fetched: [], brief: '',
      error: '宿主 web 服务尚未就绪，联网搜索暂不可用；可继续使用 DSH 内置 web_search / web_fetch 工具',
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RESEARCH_TIMEOUT_MS);
  const searchRuns = [];
  try {
    for (const query of queries) {
      try {
        const r = await web.search({ query, maxResults: 4 }, controller.signal);
        searchRuns.push({
          query,
          content: String(r?.content || '').trim(),
          sources: Array.isArray(r?.sources) ? r.sources : [],
        });
      } catch (error) {
        searchRuns.push({ query, content: '', sources: [], error: String(error?.message || error) });
      }
    }
    const sources = [];
    const seen = new Set();
    for (const run of searchRuns) {
      for (const s of run.sources) {
        const url = String(s?.url || '').trim();
        if (!url || seen.has(url)) continue;
        seen.add(url);
        sources.push({
          url,
          title: String(s?.title || '').trim(),
          snippet: trimText(s?.snippet || s?.summary || '', 300),
          publishedAt: s?.publishedAt ? String(s.publishedAt) : '',
        });
        if (sources.length >= 6) break;
      }
      if (sources.length >= 6) break;
    }
    let recognition = trimText(searchRuns.map((r) => r.content).filter(Boolean).join('\n').trim(), 1600);
    const errors = searchRuns.map((r) => r.error).filter(Boolean);
    if (!recognition && !sources.length) {
      return {
        ok: false, enabled: true, text, queries, sources: [], fetched: [], brief: '',
        error: errors[0] || '联网搜索未返回可用结果',
      };
    }
    if (!recognition && sources.length) {
      // Some search providers return only ranked sources, without a summary
      // answer. Still produce an explicit recognition section so the agent
      // (and the workbench UI) can see the online query context.
      recognition = `已将用户原话提交互联网检索（${queries.length} 组检索词），识别到 ${sources.length} 个相关来源：${sources.slice(0, 4).map((s) => s.title || s.url).join('；')}。请结合参考文献摘录理解任务，信息不足时先向用户反向提问。`;
    }
    const fetched = [];
    if (typeof web.fetch === 'function') {
      for (const src of sources.slice(0, 3)) {
        try {
          const r = await web.fetch({ url: src.url }, controller.signal);
          const body = r?.body || {};
          const content = body.kind === 'html' ? stripHtml(body.content) : String(body.content || '');
          fetched.push({
            url: src.url,
            title: src.title,
            statusCode: Number(r?.statusCode) || 0,
            excerpt: trimText(content, 1200),
          });
        } catch (error) {
          fetched.push({ url: src.url, title: src.title, statusCode: 0, excerpt: '', error: String(error?.message || error) });
        }
      }
    }
    const lines = [];
    lines.push('【联网识别】');
    lines.push(recognition || '（搜索引擎未返回摘要；请根据参考来源与已有知识识别需求，信息不足时先向用户反向提问。）');
    lines.push('', '【参考来源】');
    if (sources.length) {
      sources.forEach((s, i) => lines.push(`${i + 1}. ${s.title || '未命名来源'} — ${s.url}${s.publishedAt ? ` (${s.publishedAt})` : ''}`));
    } else {
      lines.push('暂无（联网搜索未返回参考来源；请先反向提问或基于常识继续）。');
    }
    if (fetched.some((f) => f.excerpt)) {
      lines.push('', '【参考文献摘录】');
      fetched.forEach((f, i) => {
        if (f.excerpt) lines.push(`(${i + 1}) ${f.title || f.url}\n${f.excerpt}`);
      });
    }
    return {
      ok: true,
      enabled: true,
      text,
      recognition,
      queries,
      sources,
      fetched,
      brief: lines.join('\n').slice(0, 8000),
      searchedAt: Date.now(),
      warnings: errors,
    };
  } catch (error) {
    return {
      ok: false, enabled: true, text, queries, sources: [], fetched: [], brief: '',
      error: String(error?.message || error),
    };
  } finally {
    clearTimeout(timer);
  }
}

function changelogPayload() {
  const file = path.join(PLUGIN_DIR, 'CHANGELOG.md');
  try {
    const text = fs.readFileSync(file, 'utf8');
    const versions = [];
    const re = /^##\s+(V[^\n]+?)\s+—\s+(\d{4}-\d{2}-\d{2})\s*$/gm;
    let m = null;
    while ((m = re.exec(text)) !== null) versions.push({ version: m[1].trim(), date: m[2] });
    return { ok: true, text, versions, file };
  } catch (error) {
    return { ok: false, error: `无法读取更新日志：${String(error?.message || error)}`, versions: [], text: '' };
  }
}

/* ------------------------------------------------------------------ *
 * Local deployment port — a loopback-only HTTP gateway that reuses the
 * same routeHandler as the DSH workbench, plus a small dashboard.
 * ------------------------------------------------------------------ */
function localApiIndex() {
  return {
    ok: true,
    service: 'dsh-creative-studio',
    version: VERSION,
    title: TITLE,
    base: localDeployState.url || '',
    apiBase: localDeployState.apiBase || '',
    auth: localAuthLabel(),
    endpoints: [
      { method: 'GET', path: '/', desc: '本地部署控制台（浏览器打开）' },
      { method: 'GET', path: '/health', desc: '健康检查（无需令牌）' },
      { method: 'GET', path: '/api', desc: '本接口索引' },
      { method: 'GET', path: '/api/status', desc: '完整状态（版本 / 软件 / WSA / Resolve 桥接 / 清理 / 本地端口）' },
      { method: 'GET', path: '/api/changelog', desc: '往期更新日志（V1.1.0 至今）' },
      { method: 'POST', path: '/api/plan', body: { text: '制作30秒动画并配乐' }, desc: '专业调度计划（意图 / 步骤 / 软件 / 交付物 / 内存预算）' },
      { method: 'POST', path: '/api/research', body: { text: '制作30秒深海主题动画' }, desc: 'WSA 联网识别 + 检索参考来源 + 抓取文献摘录' },
      { method: 'POST', path: '/api/tool', body: { action: 'help' }, desc: '调用 creative_studio 任意动作（22 个 action）' },
      { method: 'POST', path: '/api/orchestrate', body: { text: '打开产品中心' }, desc: '关键词编排并启动本地软件' },
      { method: 'POST', path: '/api/apps/launch', body: { id: 'resolve' }, desc: '启动软件（close / activate 同理）' },
      { method: 'POST', path: '/api/folders/open', body: { kind: 'outputs' }, desc: '打开作品集（或 assets=素材库）' },
      { method: 'POST', path: '/api/resolve/op', body: { op: 'get_info', args: {} }, desc: 'Resolve 桥接操作' },
      { method: 'POST', path: '/api/resolve/eval', body: { code: 'return resolve:GetVersionString()' }, desc: '在 Resolve 中执行 Lua' },
      { method: 'POST', path: '/api/upload', desc: '上传素材：raw body + x-file-name / x-kind 头' },
      { method: 'POST', path: '/api/workbench/prepare', body: { sessionId: '...' }, desc: '把工作台会话固定为创造模式 + 完全权限' },
      { method: 'POST', path: '/api/job/start', desc: '记录创作基线（用于 finish_creation 自动识别新文件）' },
      { method: 'POST', path: '/api/cleanup/request', desc: '生成保留/删除素材与作品的清理提示' },
      { method: 'POST', path: '/api/cleanup/resolve', desc: '用户选择保留或删除（删除=移入 Windows 回收站）' },
    ],
    notes: [
      '默认仅绑定本机 loopback（127.0.0.1:17891）。如需局域网共享，编辑 runtime/local-deploy.json 设置 {"share":true,"host":"0.0.0.0"}（或设 DSH_CREATIVE_STUDIO_SHARE=1），共享模式强制要求访问码。',
      '共享模式访问码自动生成并保存到 runtime/local-deploy.code；带码分享链接与说明写入 runtime/local-deploy.share.txt，界面「本地部署端口」卡片可复制。',
      '端口可用环境变量 DSH_CREATIVE_STUDIO_PORT 或 local-deploy.json 的 port 覆盖（1024–65535）；未指定时 17891–17900 依次尝试。',
      '访问令牌：环境变量 DSH_CREATIVE_STUDIO_TOKEN 或 local-deploy.json 的 token；请求需带 x-api-token、Authorization: Bearer 或 ?token=。',
      'CORS 放行 loopback、同源 Host 与 DSH_CREATIVE_STUDIO_ALLOW_ORIGINS 列出的来源；其它跨域来源 403。',
      '安全提示：本端口可启动/关闭本机软件并执行 Resolve Lua；共享模式仅限受信任的同网段设备，不要把端口暴露到公网。',
    ],
  };
}

function localCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return true;
  let allowed = origin === 'null' || /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(origin);
  try {
    const parsed = new URL(origin);
    const reqHost = String(req.headers.host || '').trim().toLowerCase();
    if (reqHost && parsed.host.toLowerCase() === reqHost) allowed = true; // same-origin page (e.g. LAN dashboard)
  } catch { /* ignore malformed origin */ }
  if (LOCAL_ALLOW_ORIGINS.includes(origin)) allowed = true;
  if (allowed) {
      res.setHeader('access-control-allow-origin', origin);
    res.setHeader('vary', 'Origin');
    res.setHeader('access-control-allow-methods', 'GET,POST,OPTIONS');
    res.setHeader('access-control-allow-headers', 'content-type,x-file-name,x-kind,x-api-token,authorization');
    res.setHeader('access-control-max-age', '600');
  }
  return allowed;
}

function localTokenValid(req, url) {
  if (!LOCAL_TOKEN) return true;
  if (url.pathname === '/health' || url.pathname === '/api/health') return true;
  const header = String(req.headers['x-api-token'] || '');
  const bearer = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  return header === LOCAL_TOKEN || bearer === LOCAL_TOKEN || url.searchParams.get('token') === LOCAL_TOKEN;
}

function sendHtml(res, status, html) {
  const body = String(html);
  try {
    res.writeHead(status, {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'content-length': Buffer.byteLength(body),
    });
    res.end(body);
  } catch { /* connection closed */ }
}

function localDashboardHtml(req) {
  const port = localDeployState.port || LOCAL_PORT_BASE;
  const reqHost = String(req?.headers?.host || '').replace(/[^a-zA-Z0-9.:\-\[\]]/g, '');
  const base = reqHost ? `http://${reqHost}` : (localDeployState.url || `http://127.0.0.1:${port}`);
  const shareMode = localDeployState.shareMode;
  const scopeText = shareMode ? '局域网共享 · 需要访问码' : '仅本机可访问';
  const tokenNote = !LOCAL_TOKEN
    ? ''
    : shareMode
      ? '<div class="note warn">🌐 局域网共享已开启：所有接口均需要访问码。请使用管理员提供的带 <code>?token=…</code> 的分享链接打开，或在下方按提示输入访问码；脚本调用请带 <code>x-api-token</code> 或 <code>Authorization: Bearer</code>。仅限受信任的同网段设备，切勿暴露到公网。</div>'
      : '<div class="note warn">已启用访问令牌：请从带 <code>?token=…</code> 的地址打开本页，脚本调用请带 <code>x-api-token</code> 或 <code>Authorization: Bearer</code>。</div>';
  return `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>创作工具组 · 本地部署端口 ${port}</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:radial-gradient(1200px 600px at 20% -10%,#0f3b55 0,#07131f 55%,#04090f 100%);color:#e8f4ff;font:14px/1.6 "Microsoft YaHei",system-ui,sans-serif;min-height:100vh}
.wrap{max-width:1120px;margin:0 auto;padding:36px 24px 56px}
header{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
.logo{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#20d3e8,#2563eb);display:grid;place-items:center;font-weight:800;font-size:20px;color:#03131c}
h1{font-size:24px;margin:0;letter-spacing:.3px}.sub{color:#93b4c9;margin:4px 0 24px}
.badge{background:rgba(32,211,232,.14);color:#7ee9f7;border:1px solid rgba(32,211,232,.45);border-radius:999px;padding:2px 10px;font-size:12px;margin-left:8px}
.card{background:rgba(10,27,42,.72);border:1px solid rgba(110,180,215,.22);border-radius:16px;padding:18px 20px;box-shadow:0 10px 30px rgba(0,0,0,.22);backdrop-filter:blur(6px)}
.hero{display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap;align-items:center;margin-bottom:18px}
.url{font:600 18px/1.4 Consolas,monospace;color:#7ee9f7;word-break:break-all}
.grid{display:grid;grid-template-columns:1.1fr .9fr;gap:16px}@media(max-width:860px){.grid{grid-template-columns:1fr}}
h2{font-size:15px;margin:0 0 10px;color:#bfe5f5;letter-spacing:.3px}
.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
button,a.btn{background:linear-gradient(135deg,#146a86,#174e9a);color:#eaf9ff;border:1px solid rgba(120,220,240,.38);border-radius:10px;padding:8px 14px;font:inherit;cursor:pointer;text-decoration:none;display:inline-flex;gap:6px;align-items:center}
button:hover,a.btn:hover{filter:brightness(1.15)}button.ghost{background:rgba(255,255,255,.04)}
pre{background:#050d15;border:1px solid rgba(110,180,215,.18);border-radius:10px;padding:12px;overflow:auto;max-height:330px;font:12px/1.55 Consolas,monospace;color:#bfe5f5;margin:0}
table{width:100%;border-collapse:collapse;font-size:13px}td,th{padding:7px 8px;border-bottom:1px solid rgba(110,180,215,.14);text-align:left;vertical-align:top}th{color:#8fb8ce;font-weight:500}
code{font:12px Consolas,monospace;color:#8debff;background:rgba(32,211,232,.08);padding:1px 5px;border-radius:5px}
.note{margin-top:12px;padding:9px 12px;border-radius:10px;background:rgba(32,211,232,.08);border:1px solid rgba(32,211,232,.22);color:#a8dbea;font-size:12px}.note.warn{background:rgba(255,180,60,.1);border-color:rgba(255,180,60,.3);color:#ffd9a1}
.foot{margin-top:20px;color:#68869a;font-size:12px}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22d3a7;margin-right:6px;box-shadow:0 0 8px #22d3a7}
</style></head><body><div class="wrap">
<header><div class="logo">✦</div><div><h1>DeepSeek Harness 智能体自主创作工具组 <span class="badge">V1.4beta</span></h1><div class="sub">本地部署端口 · 本机创作软件协同 / WSA 联网检索 / Resolve 桥接 / 素材与作品归档</div></div></header>
<div class="card hero"><div><div style="color:#93b4c9;font-size:12px;margin-bottom:4px">API 基址（${scopeText}）</div><div class="url">${base}</div><div style="color:#93b4c9;font-size:12px;margin-top:6px">控制台 <code>${base}/</code> · 健康检查 <code>/health</code> · 接口索引 <code>/api</code></div></div>
<div class="row"><button onclick="openFolder('outputs')">打开作品集</button><button onclick="openFolder('assets')">打开素材库</button><button class="ghost" onclick="load()">刷新状态</button></div></div>
${tokenNote}
<div class="grid">
<div class="card"><h2><span class="dot"></span>运行状态 <span id="live" style="font-size:12px;color:#7ea6ba;font-weight:400"></span></h2><pre id="status">正在读取状态…</pre></div>
<div class="card"><h2>快捷入口</h2><div class="row" style="margin-bottom:12px">
<a class="btn" href="/api/status" target="_blank">/api/status</a><a class="btn" href="/api" target="_blank">/api 索引</a><a class="btn" href="/api/changelog" target="_blank">更新日志</a></div>
<h2 style="margin-top:16px">示例（PowerShell）</h2>
<pre>Invoke-RestMethod "${base}/health"
Invoke-RestMethod -Method Post -Uri "${base}/api/plan" -ContentType "application/json" -Body '{"text":"制作30秒动画并配乐"}'
Invoke-RestMethod -Method Post -Uri "${base}/api/tool" -ContentType "application/json" -Body '{"action":"list_assets"}'
Invoke-RestMethod -Method Post -Uri "${base}/api/research" -ContentType "application/json" -Body '{"text":"深海主题动画"}'</pre>
<div class="note">所有接口与 DSH 工作台共用同一套实现；智能体工具 <code>creative_studio</code> 的 22 个 action 均可通过 <code>POST /api/tool</code> 调用。${shareMode ? '当前为局域网共享模式，访问码由管理员提供；请仅把分享链接发给信任的人，不要暴露到公网。' : '默认只绑定 <code>127.0.0.1</code>；如需让同网段的人使用，可在 local-deploy.json 开启共享模式（自动生成访问码）。'}</div></div>
</div>
<div class="card" style="margin-top:16px"><h2>接口一览</h2><table><thead><tr><th style="width:74px">方法</th><th style="width:260px">路径</th><th>说明</th></tr></thead><tbody>
<tr><td>GET</td><td><code>/</code></td><td>本控制台</td></tr>
<tr><td>GET</td><td><code>/health</code></td><td>健康检查（版本、PID、运行时长、端口；无需令牌）</td></tr>
<tr><td>GET</td><td><code>/api</code></td><td>接口索引与说明 JSON</td></tr>
<tr><td>GET</td><td><code>/api/status</code>、<code>/api/changelog</code></td><td>完整状态 / 往期更新日志</td></tr>
<tr><td>POST</td><td><code>/api/plan</code>、<code>/api/research</code></td><td>专业调度计划 / WSA 联网识别与文献摘录</td></tr>
<tr><td>POST</td><td><code>/api/tool</code></td><td>调用 creative_studio 任意 action（body 传 action 及其参数）</td></tr>
<tr><td>POST</td><td><code>/api/apps/launch</code>、<code>/api/apps/close</code>、<code>/api/apps/activate</code>、<code>/api/orchestrate</code></td><td>本地软件调度</td></tr>
<tr><td>POST</td><td><code>/api/folders/open</code></td><td>打开素材库 / 作品集（<code>{"kind":"assets|outputs"}</code>）</td></tr>
<tr><td>POST</td><td><code>/api/resolve/op</code>、<code>/api/resolve/eval</code></td><td>Resolve 桥接操作 / Lua 执行</td></tr>
<tr><td>POST</td><td><code>/api/upload</code>、<code>/api/cleanup/request</code>、<code>/api/cleanup/resolve</code></td><td>上传素材 / 清理提示 / 保留或移入回收站</td></tr>
</tbody></table></div>
<div class="foot">DeepSeek Harness 智能体自主创作工具组 V1.4beta · 本地部署端口 ${port} · 运行时目录 D:\\DeepSeekCreativeStudio\\runtime · 作品集 D:\\作品集 · 素材库 D:\\素材库</div>
</div>
<script>
const API = '/api';
let TOKEN = new URLSearchParams(location.search).get('token') || '';
try { if (!TOKEN) TOKEN = localStorage.getItem('cs-token') || ''; if (TOKEN) localStorage.setItem('cs-token', TOKEN); } catch (e) {}
const TOKEN_HEADERS = TOKEN ? { 'x-api-token': TOKEN } : {};
function withToken(path) { if (!TOKEN) return path; return path + (path.indexOf('?') >= 0 ? '&' : '?') + 'token=' + encodeURIComponent(TOKEN); }
async function load() {
  const pre = document.getElementById('status'); const live = document.getElementById('live');
  try {
    const r = await fetch(withToken(API + '/status'), { headers: TOKEN_HEADERS });
    if (r.status === 401) {
      const entered = prompt('该本地部署端口需要访问码。请输入管理员提供的访问码（或直接打开带 ?token= 的分享链接）：');
      if (entered) { TOKEN = entered.trim(); TOKEN_HEADERS['x-api-token'] = TOKEN; try { localStorage.setItem('cs-token', TOKEN); } catch (e) {} return load(); }
      pre.textContent = '需要访问码：请使用管理员提供的分享链接（带 ?token=）。';
      return;
    }
    const s = await r.json();
    pre.textContent = JSON.stringify(s, null, 2);
    live.textContent = '· ' + new Date().toLocaleTimeString();
  } catch (e) { pre.textContent = '读取失败：' + String(e); }
}
async function openFolder(kind) {
  try {
    const r = await fetch(withToken(API + '/folders/open'), { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, TOKEN_HEADERS), body: JSON.stringify({ kind }) });
    if (r.status === 401) { alert('需要访问码：请使用管理员提供的带 ?token= 的分享链接重新打开本页。'); return; }
    const d = await r.json();
    alert(d.ok ? (d.message || '已打开') : (d.error || '打开失败'));
  } catch (e) { alert('调用失败：' + String(e)); }
}
load();
</script></body></html>`;
}

async function localDeployHandler(req, res) {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const pathname = url.pathname;
  const method = String(req.method || 'GET').toUpperCase();
  if (!localCors(req, res)) {
    sendJson(res, 403, { ok: false, error: '仅允许本机（127.0.0.1 / localhost）、同源页面或 DSH_CREATIVE_STUDIO_ALLOW_ORIGINS 授权的跨域请求' });
    return;
  }
  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    sendHtml(res, 200, localDashboardHtml(req));
    return;
  }
  if (method === 'GET' && (pathname === '/health' || pathname === '/api/health')) {
    sendJson(res, 200, {
      ok: true,
      service: 'dsh-creative-studio',
      version: VERSION,
      title: TITLE,
      pid: process.pid,
      port: localDeployState.port,
      host: localDeployState.host,
      uptimeSec: localDeployState.startedAt ? Math.floor((Date.now() - localDeployState.startedAt) / 1000) : 0,
      tokenRequired: !!LOCAL_TOKEN,
      shareMode: !!localDeployState.shareMode,
    });
    return;
  }
  if (pathname === '/favicon.ico') {
    res.writeHead(204);
    res.end();
    return;
  }
  if (!localTokenValid(req, url)) {
    sendJson(res, 401, { ok: false, error: '缺少或错误的本地部署访问令牌（x-api-token / Authorization: Bearer / ?token=）' });
    return;
  }
  if (method === 'GET' && (pathname === '/api' || pathname === '/api/')) {
    sendJson(res, 200, localApiIndex());
    return;
  }
  try {
    if (method === 'POST' && pathname === '/api/tool') {
      const body = await readJsonBody(req);
      const action = String(body?.action || '');
      if (!action) {
        sendJson(res, 400, { ok: false, error: '缺少 action' });
        return;
      }
      const raw = await CREATIVE_TOOL.execute(body);
      let result = raw;
      try { result = JSON.parse(raw); } catch { /* keep string */ }
      sendJson(res, 200, { ok: true, action, result });
      return;
    }
    if (pathname.startsWith('/api/')) {
      req.url = '/creative-studio/api' + pathname.slice(4) + (url.search || '');
      await routeHandler(req, res);
      return;
    }
    if (pathname === '/creative-studio/api' || pathname.startsWith('/creative-studio/api/')) {
      await routeHandler(req, res);
      return;
    }
    sendJson(res, 404, { ok: false, error: `未知本地部署路径: ${method} ${pathname}（接口索引见 GET /api）` });
  } catch (error) {
    sendJson(res, 500, { ok: false, error: String(error?.message || error) });
  }
}

function listenLocal(server, port, host) {
  return new Promise((resolve) => {
    let settled = false;
    const onError = (error) => {
      if (settled) return;
      settled = true;
      server.removeListener('listening', onListening);
      resolve({ ok: false, error });
    };
    const onListening = () => {
      if (settled) return;
      settled = true;
      server.removeListener('error', onError);
      resolve({ ok: true });
    };
    server.once('error', onError);
    server.once('listening', onListening);
    try { server.listen(port, host); } catch (error) { onError(error); }
  });
}

async function startLocalDeploy() {
  if (localServer) return localDeployInfo();
  readLocalConfig();
  ensureLocalToken();
  let candidates;
  try { candidates = localPortCandidates(); } catch (error) {
    localDeployState.error = String(error?.message || error);
    return localDeployInfo();
  }
  let lastError = null;
  for (const port of candidates) {
    const server = http.createServer((req, res) => { localDeployHandler(req, res).catch((error) => {
      try { sendJson(res, 500, { ok: false, error: String(error?.message || error) }); } catch { /* ignore */ }
    }); });
    const result = await listenLocal(server, port, LOCAL_HOST);
    if (result.ok) {
      localServer = server;
      const hostForUrl = (LOCAL_HOST === '0.0.0.0' || LOCAL_HOST === '::') ? '127.0.0.1' : LOCAL_HOST;
      const hostPart = hostForUrl.includes(':') ? `[${hostForUrl}]` : hostForUrl;
      localDeployState.running = true;
      localDeployState.host = LOCAL_HOST;
      localDeployState.port = port;
      localDeployState.url = `http://${hostPart}:${port}`;
      localDeployState.apiBase = `http://${hostPart}:${port}/api`;
      localDeployState.startedAt = Date.now();
      localDeployState.error = '';
      const shareBases = localShareBases(port);
      const tokenQuery = LOCAL_TOKEN ? `?token=${encodeURIComponent(LOCAL_TOKEN)}` : '';
      localDeployState.tokenRequired = !!LOCAL_TOKEN;
      localDeployState.accessCode = LOCAL_TOKEN || '';
      localDeployState.lanUrls = shareBases;
      localDeployState.shareLinks = shareBases.map((b) => `${b}/${tokenQuery}`);
      localDeployState.publicUrl = LOCAL_PUBLIC_URL;
      localDeployState.shareMode = shareBases.length > 0;
      localDeployState.codeFile = fs.existsSync(LOCAL_CODE_FILE) ? LOCAL_CODE_FILE : '';
      writeLocalShareFile();
      try { console.log(`[creative-studio] local deploy port ready: ${localDeployState.url}`); } catch { /* ignore */ }
      if (localDeployState.shareMode) {
        try { console.log(`[creative-studio] share mode: ${localDeployState.shareLinks.join(' | ')}`); } catch { /* ignore */ }
      }
      return localDeployInfo();
    }
    lastError = result.error;
    try { server.close(); } catch { /* ignore */ }
    if (result.error && result.error.code && result.error.code !== 'EADDRINUSE') break;
  }
  localDeployState.running = false;
  localDeployState.error = `本地部署端口启动失败：${String(lastError?.message || lastError || '未知错误')}`;
  try { console.error('[creative-studio] ' + localDeployState.error); } catch { /* ignore */ }
  return localDeployInfo();
}

function stopLocalDeploy() {
  const server = localServer;
  localServer = null;
  localDeployState.running = false;
  localDeployState.startedAt = 0;
  localDeployState.shareMode = false;
  localDeployState.shareLinks = [];
  localDeployState.lanUrls = [];
  if (server) {
    try { server.closeAllConnections?.(); } catch { /* ignore */ }
    try { server.close(); } catch { /* ignore */ }
  }
}

async function routeHandler(req, res) {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  const pathname = url.pathname.replace(/^\/creative-studio\/api/, '') || '/';
  const method = String(req.method || 'GET').toUpperCase();
  try {
    if (method === 'GET' && pathname === '/status') {
      sendJson(res, 200, await statusPayload());
      return;
    }
    if (method === 'GET' && pathname === '/changelog') {
      sendJson(res, 200, changelogPayload());
      return;
    }
    if (method === 'POST' && pathname === '/bridge/start') {
      sendJson(res, 200, await startBridge());
      return;
    }
    if (method === 'POST' && pathname === '/bridge/stop') {
      sendJson(res, 200, await stopBridge());
      return;
    }
    if (method === 'POST' && pathname === '/apps/launch') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await launchApp(String(body.id || '')));
      return;
    }
    if (method === 'POST' && pathname === '/apps/close') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await closeApp(String(body.id || '')));
      return;
    }
    if (method === 'POST' && pathname === '/apps/activate') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await activateApp(String(body.id || '')));
      return;
    }
    if (method === 'POST' && pathname === '/orchestrate') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await orchestrate(String(body.text || '')));
      return;
    }
    if (method === 'POST' && pathname === '/plan') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await buildPlan(String(body.text || '')));
      return;
    }
    if (method === 'POST' && pathname === '/research') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await webResearch(String(body.text || '')));
      return;
    }
    if (method === 'POST' && pathname === '/workbench/prepare') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await prepareWorkbench(body));
      return;
    }
    if (method === 'POST' && pathname === '/job/start') {
      await readJsonBody(req);
      sendJson(res, 200, jobStart());
      return;
    }
    if (method === 'POST' && pathname === '/cleanup/request') {
      const body = await readJsonBody(req);
      sendJson(res, 200, requestCleanup(body));
      return;
    }
    if (method === 'POST' && pathname === '/cleanup/resolve') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await resolveCleanup(body));
      return;
    }
    if (method === 'POST' && pathname === '/upload') {
      sendJson(res, 200, await handleUpload(req));
      return;
    }
    if (method === 'POST' && pathname === '/folders/open') {
      const body = await readJsonBody(req);
      sendJson(res, 200, await openFolder(String(body.kind || body.folder || '')));
      return;
    }
    if (method === 'POST' && pathname === '/resolve/eval') {
      const body = await readJsonBody(req);
      sendJson(res, 200, { ok: true, result: await resolveEval(String(body.code || '')) });
      return;
    }
    if (method === 'POST' && pathname === '/resolve/op') {
      const body = await readJsonBody(req);
      sendJson(res, 200, { ok: true, result: await resolveOp(String(body.op || ''), body.args || {}) });
      return;
    }
    sendJson(res, 404, { ok: false, error: `未知接口: ${method} ${pathname}` });
  } catch (error) {
    sendJson(res, 500, { ok: false, error: String(error?.message || error) });
  }
}

const TOOL_ACTIONS = [
  'status', 'bridge_start', 'bridge_stop', 'help',
  'resolve_eval', 'resolve_op', 'resolve_import', 'resolve_append',
  'resolve_render', 'resolve_render_status', 'resolve_list_timelines', 'resolve_open_page',
  'apps', 'launch_app', 'close_app', 'activate_app', 'orchestrate',
  'research', 'list_outputs', 'list_assets', 'open_folder', 'finish_creation',
];

const CREATIVE_TOOL = {
  name: 'creative_studio',
  description: [
    'DeepSeek Harness 智能体自主创作工具组 V1.4beta 的统一入口（创作工作台内直接调度与创作，不跳转新对话；WSA 联网搜索模式）。',
    '工作台会话固定使用「创造模式」（agentPreset = cordis）并授予「完全权限」（danger-full-access）；你可以启动本机软件、执行命令与操控电脑，必须自行调度工具并真正完成作品。',
    'WSA 联网搜索：创作前先用 research 动作或内置 web_search / web_fetch 把用户需求放到互联网中识别一遍，查找参考文献、抓取摘录并理解，再开始调度与创作；信息不足时先通过反向提问向用户确认，不要凭空猜测。',
    '能力：查看/启动/关闭/聚焦本机创作软件（DaVinci Resolve、剪映专业版、Cakewalk Next、Proxy Generator、RAW Player/Speed Test、Remote Monitor、Control Panels、Fairlight Studio Utility、Cakewalk Product Center）；',
    '按用户自然语言协同编排并启动软件（orchestrate）；工作台会用 /plan 生成专业调度计划：视频/配乐/RAW/代理/监看/控制面板/全流程等意图对应的有序步骤、所需软件、交付物与内存预算；',
    '通过文件信箱桥接驱动 DaVinci Resolve：查询项目/时间线、执行任意 Lua、导入素材、追加片段、切换页面、启动渲染；',
    '列出 D:\\作品集（作品输出）与 D:\\素材库（素材）目录，并可一键在资源管理器中打开这两个文件夹（open_folder）；',
    '完成创作后必须调用 finish_creation（assets 传本次使用的素材文件名/路径，outputs 传本次生成的作品文件名/路径），客户端会弹出清理提示让用户自由选择保留或删除；不要把删除当成默认动作，也不要在用户选择前自行删除。',
    '用户说“用工具做视频/动画/剪辑/配乐/测速/全流程协同”或“打开作品集/素材库文件夹”时优先调用本工具；在创作工作台的「协同运行并创作」中，你必须自行调度工具并实际完成创作（不得只启动软件或只给方案），成片必须由这些本地工具真实产出；按计划顺序启动/复用软件，涉及 Resolve 时用 resolve_* 操作真实搭建时间线/合成/渲染，最后调用 finish_creation 收尾。不要声称能直接生成视频或音频。',
    '参数：action 必填；id 为工具 id；text 为自然语言任务；code 为 Resolve Lua；op/args 为 Resolve 桥接操作；paths/clip_names/page/folder 用于常用操作；assets/outputs/note 用于 finish_creation。',
    'research 动作参数：text 为需要联网识别与检索的用户需求。',
  ].join(''),
  parameters: {
    type: 'object',
    additionalProperties: false,
    properties: {
      action: { type: 'string', enum: TOOL_ACTIONS, description: '要执行的操作' },
      id: { type: 'string', enum: APP_IDS, description: '工具 id（launch_app/close_app/activate_app 使用）' },
      text: { type: 'string', description: '自然语言任务文本（orchestrate 使用），例如：制作30秒动画、剪辑短视频、配乐并混音、RAW测速' },
      code: { type: 'string', description: '在 Resolve 中执行的 Lua 代码（resolve_eval 使用）；可用 resolve、fusion、bmd 等全局对象' },
      op: { type: 'string', description: 'Resolve 桥接操作名（resolve_op 使用），如 get_info、create_timeline、import_media、append_clips、start_render、get_render_status、open_page、export_frame' },
      args: { type: 'object', description: 'Resolve 操作参数（resolve_op 使用）' },
      paths: { type: 'array', items: { type: 'string' }, description: '导入 Resolve 媒体池的文件路径列表（resolve_import 使用）' },
      clip_names: { type: 'array', items: { type: 'string' }, description: '要追加到当前时间线的素材名称列表（resolve_append 使用）' },
      page: { type: 'string', enum: ['media', 'cut', 'edit', 'fusion', 'color', 'fairlight', 'deliver'], description: 'Resolve 页面（resolve_open_page 使用）' },
      folder: { type: 'string', enum: ['assets', 'outputs'], description: '要打开的文件夹（open_folder 使用）：assets = D:\\素材库，outputs = D:\\作品集' },
      assets: { type: 'array', items: { type: 'string' }, description: '本次创作使用的素材文件名或路径列表（finish_creation 使用）；可省略，后端会用创作基线自动识别本次新增素材' },
      outputs: { type: 'array', items: { type: 'string' }, description: '本次创作生成的作品文件名或路径列表（finish_creation 使用）；可省略，后端会用创作基线自动识别本次新增作品' },
      note: { type: 'string', description: '给用户的简短说明，例如作品名、用途或清理提醒（finish_creation 使用）' },
    },
    required: ['action'],
  },
  output: {
    schema: { type: 'string' },
    render(_args, value) {
      return [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }];
    },
  },
  async execute(args) {
    const action = String(args?.action || '');
    switch (action) {
      case 'status':
        return JSON.stringify(await statusPayload(), null, 2);
      case 'bridge_start':
        return JSON.stringify(await startBridge(), null, 2);
      case 'bridge_stop': {
        const stopFile = path.join(RUNTIME, 'rpc', 'stop.json');
        fs.writeFileSync(stopFile, '{}', 'utf8');
        try {
          const result = await csb(['opfile', 'stop', stopFile], 8000);
          return JSON.stringify({ ok: true, result }, null, 2);
        } catch (error) {
          return JSON.stringify({ ok: false, error: String(error.message || error) }, null, 2);
        } finally {
          try { fs.unlinkSync(stopFile); } catch { /* ignore */ }
        }
      }
      case 'help':
        return 'creative_studio actions:\n' + TOOL_ACTIONS.map((a) => `- ${a}`).join('\n') + '\n\n示例：\n{"action":"research","text":"制作30秒深海主题动画并配乐"}\n{"action":"orchestrate","text":"制作30秒动画并配乐"}\n{"action":"resolve_eval","code":"return resolve:GetVersionString()"}\n{"action":"resolve_import","paths":["D:/素材库/a.mp4"]}\n{"action":"resolve_open_page","page":"edit"}\n{"action":"open_folder","folder":"outputs"}\n{"action":"finish_creation","assets":["deepsea_pulse_30s.wav"],"outputs":["DeepSeek智能体创作工具组_30秒动画.mp4"],"note":"创作完成，请选择保留或删除本次素材与作品"}';
      case 'resolve_eval':
        return JSON.stringify(await resolveEval(String(args?.code || '')), null, 2);
      case 'resolve_op':
        return JSON.stringify(await resolveOp(String(args?.op || ''), args?.args || {}), null, 2);
      case 'resolve_import': {
        const paths = Array.isArray(args?.paths) ? args.paths : (args?.path ? [args.path] : []);
        if (!paths.length) throw new Error('resolve_import 需要 paths 数组');
        return JSON.stringify(await resolveOp('import_media', { paths }), null, 2);
      }
      case 'resolve_append': {
        const clipNames = Array.isArray(args?.clip_names) ? args.clip_names : [];
        if (!clipNames.length) throw new Error('resolve_append 需要 clip_names 数组');
        return JSON.stringify(await resolveOp('append_clips', { clip_names: clipNames }), null, 2);
      }
      case 'resolve_render':
        return JSON.stringify(await resolveOp('start_render', {}), null, 2);
      case 'resolve_render_status':
        return JSON.stringify(await resolveOp('get_render_status', {}), null, 2);
      case 'resolve_list_timelines':
        return JSON.stringify(await resolveOp('list_timelines', {}), null, 2);
      case 'resolve_open_page': {
        const page = String(args?.page || 'edit');
        return JSON.stringify(await resolveOp('open_page', { page }), null, 2);
      }
      case 'apps': {
        const states = await appStates(true);
        return JSON.stringify(states.map((s) => ({ id: s.id, name: s.name, kind: s.kind, running: s.running, pids: s.pids, role: s.role })), null, 2);
      }
      case 'launch_app':
        if (!args?.id) throw new Error('launch_app 需要 id');
        return JSON.stringify(await launchApp(String(args.id)), null, 2);
      case 'close_app':
        if (!args?.id) throw new Error('close_app 需要 id');
        return JSON.stringify(await closeApp(String(args.id)), null, 2);
      case 'activate_app':
        if (!args?.id) throw new Error('activate_app 需要 id');
        return JSON.stringify(await activateApp(String(args.id)), null, 2);
      case 'orchestrate':
        return JSON.stringify(await orchestrate(String(args?.text || '')), null, 2);
      case 'research':
        return JSON.stringify(await webResearch(String(args?.text || '')), null, 2);
      case 'list_outputs':
        return JSON.stringify({ dir: OUTPUTS, files: listDir(OUTPUTS, 80) }, null, 2);
      case 'list_assets':
        return JSON.stringify({ dir: ASSETS, files: listDir(ASSETS, 80) }, null, 2);
      case 'open_folder':
        return JSON.stringify(await openFolder(String(args?.folder || args?.kind || '')), null, 2);
      case 'finish_creation':
        return JSON.stringify(requestCleanup({
          assets: args?.assets,
          outputs: args?.outputs,
          note: args?.note,
          title: args?.title,
        }), null, 2);
      default:
        throw new Error(`未知 action: ${action}`);
    }
  },
};

export function apply(ctx) {
  ensureDirs();
  ctx.inject(['sessions'], (scope) => {
    workbenchServices.sessions = scope.sessions;
  });
  ctx.inject(['permissionPresets'], (scope) => {
    workbenchServices.permissionPresets = scope.permissionPresets;
  });
  ctx.inject(['web'], (scope) => {
    workbenchServices.web = scope.web;
  });
  ctx.inject(['webServer'], (hostCtx) => {
    hostCtx.effect(
      () => hostCtx.webServer.register({ kind: 'prefix', path: '/creative-studio/api', handler: routeHandler }),
      'creative-studio: http api',
    );
  });
  ctx.inject(['tools'], (toolCtx) => {
    toolCtx.effect(
      () => toolCtx.tools.register(CREATIVE_TOOL, {}),
      'creative-studio: agent tool',
    );
  });
  ctx.effect(() => {
    startLocalDeploy().catch((error) => {
      localDeployState.error = String(error?.message || error);
    });
    return () => { stopLocalDeploy(); };
  }, 'creative-studio: local deploy port');
}
