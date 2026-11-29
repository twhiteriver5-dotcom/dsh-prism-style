// DeepSeek Prism (dsh-prism-style v1.0.0) — Self-Contained Host Half
import crypto from 'node:crypto';
import dns from 'node:dns';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

// ---- src/shared/config.mjs ----
// Single source of truth for DeepSeek Prism preferences, presets, and i18n copy.

export const PACKAGE_NAME = 'dsh-prism-style';
export const PLUGIN_VERSION = '1.0.0';
export const ROUTE_PREFIX = '/api/dsh-prism-style';
export const STORAGE_KEY = 'dsh-prism-style.prefs.v1';
// Replaced at build time by scripts/build.mjs with an inline data URI of assets/prism-mark.svg
export const PRISM_ICON_DATA_URI = '__PRISM_ICON_DATA_URI__';

export const PALETTES = Object.freeze(['obsidian', 'warm', 'crystal', 'alabaster']);
export const THEME_MODES = Object.freeze(['auto', 'dark', 'light']);
export const ACCENT_TONES = Object.freeze(['deepseek', 'cobalt', 'iris', 'amber', 'mono']);
export const CORNER_STYLES = Object.freeze(['sharp', 'balanced', 'soft']);
export const AMBIENT_LEVELS = Object.freeze(['0', '35', '70', '100']);
export const MOTION_LEVELS = Object.freeze(['off', 'subtle', 'standard', 'ultra']);
export const MASCOT_MODES = Object.freeze([
  'quad-minis',
  'quad',
  'minis',
  'crab',
  'dual',
  'trio',
  'whale',
  'whale-cat',
  'whale-crab',
  'off',
]);
export const EFFORT_LEVELS = Object.freeze(['off', 'low', 'medium', 'high', 'r1-max']);
export const THOUGHT_MODES = Object.freeze(['off', 'immersive', 'bilingual']);
export const THOUGHT_ENGINES = Object.freeze(['local', 'machine', 'openai']);
export const LANGUAGES = Object.freeze(['auto', 'zh-CN', 'en']);

export const DEFAULT_PREFS = Object.freeze({
  language: 'auto',
  palette: 'obsidian',       // obsidian | warm | crystal | alabaster
  themeMode: 'auto',         // auto (follow palette/host) | dark | light
  accentTone: 'deepseek',    // deepseek | cobalt | iris | amber | mono
  cornerStyle: 'balanced',   // sharp | balanced | soft
  ambientIntensity: '100',   // 0 | 35 | 70 | 100
  motionLevel: 'ultra',      // off | subtle | standard | ultra
  horizonAura: true,
  contextVial: true,
  contextLimitK: 128,        // 128 (DeepSeek V3/R1) or 512
  effortSlider: true,
  effortLevel: 'high',       // off | low | medium | high | r1-max
  mascotMode: 'quad-minis',  // quad-minis | quad | minis | crab | trio | whale | whale-cat | whale-crab | off | r:...
  mascotAutoSleep: true,
  codeFoldLines: 18,
  stickyCodeHeader: true,
  outlineRail: true,
  streamInkFade: true,
  thoughtTranslate: 'bilingual', // off | immersive | bilingual
  thoughtEngine: 'local',    // local | machine | openai
  thoughtApiBase: '',
  thoughtApiModel: 'deepseek-chat',
});

export const SCENE_PRESETS = Object.freeze({
  full: Object.freeze({
    id: 'full',
    patch: {
      motionLevel: 'ultra',
      ambientIntensity: '100',
      horizonAura: true,
      contextVial: true,
      effortSlider: true,
      mascotMode: 'quad-minis',
      streamInkFade: true,
      outlineRail: true,
    },
  }),
  focus: Object.freeze({
    id: 'focus',
    patch: {
      motionLevel: 'subtle',
      ambientIntensity: '35',
      horizonAura: true,
      contextVial: true,
      effortSlider: true,
      mascotMode: 'whale',
      streamInkFade: true,
      outlineRail: true,
    },
  }),
  eco: Object.freeze({
    id: 'eco',
    patch: {
      motionLevel: 'off',
      ambientIntensity: '0',
      horizonAura: false,
      contextVial: true,
      effortSlider: true,
      mascotMode: 'off',
      streamInkFade: false,
      outlineRail: true,
    },
  }),
});

function pickEnum(val, allowed, fallback) {
  return typeof val === 'string' && allowed.includes(val) ? val : fallback;
}

function pickMascotMode(val, fallback) {
  if (typeof val !== 'string') return fallback;
  if (MASCOT_MODES.includes(val)) return val;
  if (val.startsWith('r:') && val.length > 2) {
    const m = /^r:(?:([ckdw][0-4](?:,[ckdw][0-4])*)?(\+m)?)$/.exec(val);
    if (m) {
      const seen = new Set();
      let valid = true;
      if (m[1]) {
        for (const tok of m[1].split(',')) {
          const sp = tok[0];
          const cnt = Number(tok.slice(1));
          if (seen.has(sp) || !Number.isInteger(cnt) || cnt < 0 || cnt > 4) {
            valid = false;
            break;
          }
          seen.add(sp);
        }
      }
      if (valid) return val;
    }
  }
  return fallback;
}

function pickBool(val, fallback) {
  if (typeof val === 'boolean') return val;
  if (val === 'true' || val === 'on' || val === '1') return true;
  if (val === 'false' || val === 'off' || val === '0') return false;
  return fallback;
}

function pickInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function pickStr(val, maxLen, fallback) {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed.length <= maxLen ? trimmed : trimmed.slice(0, maxLen);
}

export function clampPrefs(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    language: pickEnum(src.language, LANGUAGES, DEFAULT_PREFS.language),
    palette: pickEnum(src.palette, PALETTES, DEFAULT_PREFS.palette),
    themeMode: pickEnum(src.themeMode, THEME_MODES, DEFAULT_PREFS.themeMode),
    accentTone: pickEnum(src.accentTone, ACCENT_TONES, DEFAULT_PREFS.accentTone),
    cornerStyle: pickEnum(src.cornerStyle, CORNER_STYLES, DEFAULT_PREFS.cornerStyle),
    ambientIntensity: pickEnum(String(src.ambientIntensity ?? ''), AMBIENT_LEVELS, DEFAULT_PREFS.ambientIntensity),
    motionLevel: pickEnum(src.motionLevel, MOTION_LEVELS, DEFAULT_PREFS.motionLevel),
    horizonAura: pickBool(src.horizonAura, DEFAULT_PREFS.horizonAura),
    contextVial: pickBool(src.contextVial, DEFAULT_PREFS.contextVial),
    contextLimitK: pickInt(src.contextLimitK, 32, 1024, DEFAULT_PREFS.contextLimitK),
    effortSlider: pickBool(src.effortSlider, DEFAULT_PREFS.effortSlider),
    effortLevel: pickEnum(src.effortLevel, EFFORT_LEVELS, DEFAULT_PREFS.effortLevel),
    mascotMode: pickMascotMode(src.mascotMode, DEFAULT_PREFS.mascotMode),
    mascotAutoSleep: pickBool(src.mascotAutoSleep, DEFAULT_PREFS.mascotAutoSleep),
    codeFoldLines: pickInt(src.codeFoldLines, 8, 200, DEFAULT_PREFS.codeFoldLines),
    stickyCodeHeader: pickBool(src.stickyCodeHeader, DEFAULT_PREFS.stickyCodeHeader),
    outlineRail: pickBool(src.outlineRail, DEFAULT_PREFS.outlineRail),
    streamInkFade: pickBool(src.streamInkFade, DEFAULT_PREFS.streamInkFade),
    thoughtTranslate: pickEnum(src.thoughtTranslate, THOUGHT_MODES, DEFAULT_PREFS.thoughtTranslate),
    thoughtEngine: pickEnum(src.thoughtEngine, THOUGHT_ENGINES, DEFAULT_PREFS.thoughtEngine),
    thoughtApiBase: pickStr(src.thoughtApiBase, 256, DEFAULT_PREFS.thoughtApiBase),
    thoughtApiModel: pickStr(src.thoughtApiModel, 96, DEFAULT_PREFS.thoughtApiModel),
  };
}

export function resolveEffectiveTheme(prefs, hostIsDark = true) {
  if (prefs.themeMode === 'dark') return 'dark';
  if (prefs.themeMode === 'light') return 'light';
  if (prefs.palette === 'crystal' || prefs.palette === 'alabaster') return 'light';
  if (prefs.palette === 'obsidian' || prefs.palette === 'warm') return 'dark';
  return hostIsDark ? 'dark' : 'light';
}

export function resolveEffectiveLang(lang) {
  if (lang === 'zh-CN' || lang === 'en') return lang;
  const docLang = typeof document !== 'undefined' ? String(document.documentElement?.lang || '') : '';
  if (docLang) return /^zh/i.test(docLang) ? 'zh-CN' : 'en';
  const nav = typeof navigator !== 'undefined' ? String(navigator.language || '') : 'zh-CN';
  return /^zh/i.test(nav) ? 'zh-CN' : 'en';
}

export const I18N = Object.freeze({
  'zh-CN': {
    brandTitle: 'DeepSeek Prism · 黑曜棱镜',
    brandSubtitle: 'DeepSeek Harness 光学界面与蓝鲸像素伙伴套件',
    openSettings: '黑曜棱镜设置',
    tabs: {
      appearance: '外观配色',
      optics: '光学与组件',
      mascot: '像素伙伴',
      workbench: '工作台与翻译',
      backup: '预设与备份',
    },
    presetsTitle: '一键场景预设',
    presetFull: '完整光效',
    presetFocus: '专注编码',
    presetEco: '静默省电',
    paletteLabel: '四套光学配色',
    palettes: {
      obsidian: { name: '深空黑曜', desc: '冷调深灰 · DeepSeek 鲸蓝折射' },
      warm: { name: '暖炭玄岩', desc: '低蓝光暖炭 · 夜间长时编码' },
      crystal: { name: '白昼冷晶', desc: '通透浅灰蓝 · 高明度日间画布' },
      alabaster: { name: '暖白画册', desc: '温和纸白 · 柔和阅读对比度' },
    },
    accentLabel: '光学强调色',
    accents: {
      deepseek: 'DeepSeek 鲸蓝',
      cobalt: '钴蓝棱镜',
      iris: '鸢尾紫光',
      amber: '琥珀暖金',
      mono: '纯银钛灰',
    },
    cornerLabel: '全局圆角切面',
    corners: { sharp: '锐利', balanced: '均衡', soft: '柔润' },
    ambientLabel: '环境光浓度',
    motionLabel: '弹簧动效档位',
    motions: { off: '关闭', subtle: '克制', standard: '标准', ultra: '灵动' },
    languageLabel: '界面语言',
    languages: { auto: '跟随系统', 'zh-CN': '简体中文', en: 'English' },
    horizonAuraLabel: '底部呼吸地平线极光',
    horizonAuraDesc: 'WebGL2 棱镜光晕随思考/输出状态呼吸，空闲自动 0fps 休眠',
    contextVialLabel: '上下文液面试管',
    contextVialDesc: '实时显示 128K/512K 上下文水位、切片拆分与 Cache 命中率',
    effortSliderLabel: '推理等级光学滑块',
    effortSliderDesc: '连续拖拽切换档位；DeepSeek R1 Max 激活切工水晶条',
    mascotModeLabel: '像素伙伴编队与快捷预设',
    mascotModes: {
      'quad-minis': '四宠+三蟹（全员）',
      quad: '四宠同台',
      trio: '三宠（鲸+猫+蟹）',
      minis: '双宠+三蟹',
      crab: '经典双宠（蟹+猫）',
      dual: '经典双宠（蟹+猫）',
      whale: '仅 DeepSeek 蓝鲸',
      'whale-cat': '蓝鲸 + 猫',
      'whale-crab': '蓝鲸 + 蟹',
      off: '全员休息',
    },
    mascotStageTitle: '桌宠选角舞台',
    mascotStageHint: '点击酒馆舞台中的像素伙伴或下方名牌开关聚光灯（Claude 蟹 / Gemini 猫 / GPT 白龙 / 三只迷你蟹与 Obsidian Prism 一致，DeepSeek 蓝鲸保留本仓原创形态）',
    mascotStageActiveOn: '在场中',
    mascotStageActiveOff: '休息中',
    mascotSpecies: {
      c: 'Claude 蟹',
      k: 'Gemini 猫',
      d: 'GPT 白龙',
      w: 'DeepSeek 蓝鲸',
      m: '迷你小蟹角',
    },
    mascotDemoLabel: '互动彩蛋与微剧场预览',
    mascotDemos: {
      rainbow: '✨ 彩虹极光 & 棱彩猫',
      theater: '🎭 随机微剧场',
      stack: '🗼 叠叠乐',
      toss: '🚀 弹跳抛掷',
      feedDonut: '🍩 投喂甜甜圈',
      feedCoffee: '☕ 投喂热咖啡',
    },
    mascotTip: '交互提示：左键连戳触发 5 段趣味反应（连点蓝鲸 5 次触发彩虹喷水）；长按轻抚；拖拽任意伙伴抛掷或叠成 7 层高塔；右键喂甜甜圈、Alt+左键喂热咖啡；叠塔状态连点小紫猫 4 次解锁全息棱彩猫！',
    mascotSleepLabel: '无操作自动打盹休眠 (45s / 深夜 30s)',
    workbenchCodeFold: '长代码块折叠阈值（行）',
    workbenchSticky: '代码块顶栏吸顶 + 一键复制',
    workbenchOutline: '侧边会话大纲导轨 (Alt+↑/↓ 跳轮)',
    workbenchInkFade: '流式吐字水墨淡入',
    thoughtModeLabel: '思考过程显示模式',
    thoughtModes: { off: '仅原文', immersive: '沉浸中文', bilingual: '中英双语对照' },
    thoughtEngineLabel: '转译引擎',
    thoughtEngines: {
      local: '本地瞬时词典（离线演示 / 零流量）',
      machine: '宿主免配置机翻代理',
      openai: 'OpenAI / DeepSeek 兼容接口',
    },
    exportBackup: '导出脱敏配置 JSON',
    importBackup: '导入配置 JSON',
    resetDefaults: '恢复默认设置',
    vialTitle: '上下文容量与缓存拆分',
    vialUsed: '当前占用',
    vialCache: 'KV Cache 命中',
    vialRemaining: '预计还可对话',
    vialTurns: '轮',
    vialSegments: {
      system: '系统与工具定义',
      history: '对话上下文',
      tools: '文件与工具结果',
      reasoning: 'R1 思考链',
    },
    effortTitle: '推理强度',
    effortNames: {
      off: '极速直答',
      low: '轻量思考',
      medium: '标准推理',
      high: '深度思考',
      'r1-max': 'R1 水晶满血',
    },
    codeCopy: '复制',
    codeCopied: '已复制',
    codeFold: '收起',
    codeExpand: '展开全部',
    codeLines: '行',
    outlineTitle: '会话大纲',
    outlineSearch: '筛选提问轮次...',
    outlineEmpty: '暂无对话轮次',
    thoughtHeader: '深度思考过程',
    thoughtBilingual: '双语',
    thoughtImmersive: '中文',
    thoughtOriginal: '原文',
    whaleStates: {
      idle: '鲸宝待机中',
      thinking: '鲸宝深度思考中...',
      typing: '鲸宝喷水编码中',
      tool: '鲸宝调用工具中',
      happy: '任务完成 · 喷水庆祝！',
      sleeping: '鲸宝打盹中 (0fps)',
      rainbow: '彩虹极光形态已解锁！',
    },
  },
  en: {
    brandTitle: 'DeepSeek Prism',
    brandSubtitle: 'Optical UI & DeepSeek Pixel Whale Companion Suite for DeepSeek Harness',
    openSettings: 'Prism Settings',
    tabs: {
      appearance: 'Appearance',
      optics: 'Optics & HUD',
      mascot: 'Pixel Companions',
      workbench: 'Workbench & CoT',
      backup: 'Presets & Backup',
    },
    presetsTitle: 'Quick Scene Presets',
    presetFull: 'Full Optics',
    presetFocus: 'Focused Coding',
    presetEco: 'Silent Eco',
    paletteLabel: 'Four Optical Palettes',
    palettes: {
      obsidian: { name: 'Deep Obsidian', desc: 'Cool slate · DeepSeek whale refraction' },
      warm: { name: 'Warm Charcoal', desc: 'Low blue light · Late-night coding' },
      crystal: { name: 'Daylight Crystal', desc: 'Crisp icy blue · Bright daytime canvas' },
      alabaster: { name: 'Warm Alabaster', desc: 'Soft paper ivory · Gentle contrast' },
    },
    accentLabel: 'Optical Accent',
    accents: {
      deepseek: 'DeepSeek Blue',
      cobalt: 'Cobalt Prism',
      iris: 'Iris Violet',
      amber: 'Warm Amber',
      mono: 'Titanium Mono',
    },
    cornerLabel: 'Corner Facets',
    corners: { sharp: 'Sharp', balanced: 'Balanced', soft: 'Soft' },
    ambientLabel: 'Ambient Glow Intensity',
    motionLabel: 'Spring Motion Tier',
    motions: { off: 'Off', subtle: 'Subtle', standard: 'Standard', ultra: 'Ultra' },
    languageLabel: 'Interface Language',
    languages: { auto: 'System Auto', 'zh-CN': '简体中文', en: 'English' },
    horizonAuraLabel: 'Breathing Horizon Aurora',
    horizonAuraDesc: 'WebGL2 refractive glow reactive to agent states, 0fps idle sleep',
    contextVialLabel: 'Context Liquid Vial',
    contextVialDesc: 'Live 128K/512K liquid gauge with token slices & KV Cache hit rate',
    effortSliderLabel: 'Reasoning Effort Crystal Slider',
    effortSliderDesc: 'Continuous snap slider; R1 Max activates cut-crystal refraction',
    mascotModeLabel: 'Pixel Companion Presets',
    mascotModes: {
      'quad-minis': 'Quad + 3 Mini Crabs',
      quad: 'All Four',
      trio: 'Trio (Whale + Cat + Crab)',
      minis: 'Dual + 3 Mini Crabs',
      crab: 'Classic Dual (Crab + Cat)',
      dual: 'Classic Dual (Crab + Cat)',
      whale: 'DeepSeek Whale Only',
      'whale-cat': 'Whale + Cat',
      'whale-crab': 'Whale + Crab',
      off: 'All Resting',
    },
    mascotStageTitle: 'Mascot Casting Stage',
    mascotStageHint: 'Click mascots in the pixel tavern or badges below to toggle spotlights (Claude Crab, Gemini Cat, GPT Dragon & 3 Mini Crabs match Obsidian Prism; DeepSeek Whale keeps its custom sprite).',
    mascotStageActiveOn: 'On Stage',
    mascotStageActiveOff: 'Resting',
    mascotSpecies: {
      c: 'Claude Crab',
      k: 'Gemini Cat',
      d: 'GPT Dragon',
      w: 'DeepSeek Whale',
      m: 'Mini Crabs',
    },
    mascotDemoLabel: 'Interactive Demos & Easter Eggs',
    mascotDemos: {
      rainbow: '✨ Rainbow Aurora & Chroma Cat',
      theater: '🎭 Daily Theater',
      stack: '🗼 Stack Tower',
      toss: '🚀 Toss Bounce',
      feedDonut: '🍩 Feed Donut',
      feedCoffee: '☕ Feed Coffee',
    },
    mascotTip: 'Tip: Click any pet for 5-stage poke reactions (click Whale 5x for Rainbow Spout); hold to pet; drag to toss or stack up to 7 tiers; right-click for donut, Alt+click for hot coffee; tap stacked Cat 4x for Prismatic Chroma Coat!',
    mascotSleepLabel: 'Auto Doze & Sleep When Idle (45s / 30s night)',
    workbenchCodeFold: 'Long Code Fold Threshold (lines)',
    workbenchSticky: 'Sticky Code Header & 1-Click Copy',
    workbenchOutline: 'Conversation Outline Rail (Alt+↑/↓)',
    workbenchInkFade: 'Streaming Ink-Fade Choreography',
    thoughtModeLabel: 'Reasoning Translation Mode',
    thoughtModes: { off: 'Original Only', immersive: 'Immersive ZH', bilingual: 'Bilingual' },
    thoughtEngineLabel: 'Translation Engine',
    thoughtEngines: {
      local: 'Local Instant Glossary (Offline / 0 Network)',
      machine: 'Host Zero-Config Machine Proxy',
      openai: 'OpenAI / DeepSeek Compatible API',
    },
    exportBackup: 'Export Config JSON',
    importBackup: 'Import Config JSON',
    resetDefaults: 'Reset Defaults',
    vialTitle: 'Context Window & Cache Breakdown',
    vialUsed: 'Used',
    vialCache: 'KV Cache Hit',
    vialRemaining: 'Est. Remaining',
    vialTurns: 'turns',
    vialSegments: {
      system: 'System & Tools',
      history: 'Conversation',
      tools: 'Files & Tool Outputs',
      reasoning: 'R1 Reasoning',
    },
    effortTitle: 'Reasoning Effort',
    effortNames: {
      off: 'Direct',
      low: 'Light',
      medium: 'Balanced',
      high: 'Deep',
      'r1-max': 'R1 Crystal Max',
    },
    codeCopy: 'Copy',
    codeCopied: 'Copied',
    codeFold: 'Collapse',
    codeExpand: 'Expand all',
    codeLines: 'lines',
    outlineTitle: 'Turn Outline',
    outlineSearch: 'Filter prompts...',
    outlineEmpty: 'No turns yet',
    thoughtHeader: 'Chain of Thought',
    thoughtBilingual: 'Bilingual',
    thoughtImmersive: 'ZH',
    thoughtOriginal: 'Raw',
    whaleStates: {
      idle: 'Deepy idling',
      thinking: 'Deepy deep-diving...',
      typing: 'Deepy coding & spouting',
      tool: 'Deepy running tools',
      happy: 'Done · Water spout!',
      sleeping: 'Deepy snoozing (0fps)',
      rainbow: 'Rainbow Aurora unlocked!',
    },
  },
});

export function getCopy(lang) {
  return I18N[resolveEffectiveLang(lang)] || I18N['zh-CN'];
}

// ---- src/shared/net-guard.mjs ----
// Outbound SSRF / DNS-rebinding / plaintext credential guard for optional host translation routes.


const BLOCKED_PORTS = new Set([
  21, 22, 23, 25, 53, 110, 135, 139, 143, 445, 1433, 3306, 3389, 5432, 6379, 11211, 27017,
]);

function parseIpv4(raw) {
  const parts = String(raw || '').split('.');
  if (parts.length !== 4) return null;
  const out = [];
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const n = Number(p);
    if (!Number.isInteger(n) || n < 0 || n > 255) return null;
    out.push(n);
  }
  return out;
}

export function isExplicitLoopback(hostRaw) {
  const h = String(hostRaw || '').trim().toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (h === 'localhost' || h.endsWith('.localhost') || h === '::1') return true;
  const v4 = parseIpv4(h);
  return Boolean(v4 && v4[0] === 127);
}

export function isPrivateOrMetadataIp(ipRaw) {
  const ip = String(ipRaw || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!ip) return true;
  const v4 = parseIpv4(ip);
  if (v4) {
    const [a, b, c, d] = v4;
    if (a === 0 || a === 10 || a === 127 || a >= 224) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 100 && b === 100 && c === 100 && d === 200) return true;
    return false;
  }
  if (ip === '::' || ip === '::1' || ip.startsWith('fe80:') || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('ff')) {
    return true;
  }
  return false;
}

export async function verifyOutboundUrl(urlStr, { allowLoopbackHttp = true, skipDns = false } = {}) {
  let u;
  try {
    u = new URL(String(urlStr || ''));
  } catch {
    throw new Error('Invalid outbound URL');
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') {
    throw new Error(`Unsupported protocol: ${u.protocol}`);
  }
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
  const port = u.port ? Number(u.port) : u.protocol === 'https:' ? 443 : 80;
  if (!host || BLOCKED_PORTS.has(port)) {
    throw new Error(`Blocked host or port: ${host}:${port}`);
  }
  if (host === 'metadata.google.internal' || host === 'metadata.goog' || host === 'instance-data') {
    throw new Error('Blocked cloud metadata host');
  }
  const loopback = isExplicitLoopback(host);
  if (u.protocol === 'http:' && !(allowLoopbackHttp && loopback)) {
    throw new Error('Refusing insecure HTTP for non-loopback endpoint');
  }
  if (loopback) return { ok: true, host, loopback: true };
  if (net.isIP(host) !== 0) {
    if (isPrivateOrMetadataIp(host)) throw new Error('Blocked private/reserved IP');
    return { ok: true, host };
  }
  if (skipDns) return { ok: true, host };
  const addrs = await dns.promises.lookup(host, { all: true });
  for (const rec of addrs) {
    if (isPrivateOrMetadataIp(rec.address)) {
      throw new Error(`Blocked DNS-resolved private IP for ${host}`);
    }
  }
  return { ok: true, host };
}

// ---- src/host/index.mjs ----
// DeepSeek Harness (dsh) Host Half for dsh-prism-style.
// Defensive Cordis plugin: exports `name`, optional `Config` (via @deepseek-ai/schemastery),
// and `apply(ctx, config)` registering local config persistence & optional thought-translation routes.







export const name = PACKAGE_NAME;

async function resolveSchemastery() {
  try {
    const anchor = typeof process.argv[1] === 'string' && process.argv[1] ? process.argv[1] : process.execPath;
    const mod = createRequire(anchor)('@deepseek-ai/schemastery');
    const factory = mod?.default ?? mod?.Schema ?? mod;
    if (factory && typeof factory.object === 'function') return factory;
  } catch {}
  try {
    const specifier = '@deepseek-ai/schemastery';
    const mod = await import(specifier);
    const factory = mod?.default ?? mod?.Schema ?? null;
    if (factory && typeof factory.object === 'function') return factory;
  } catch {}
  return null;
}

const Schema = await resolveSchemastery();

function buildConfigSchema(factory) {
  if (!factory) return undefined;
  const fields = {};
  for (const [key, def] of Object.entries(DEFAULT_PREFS)) {
    let field = factory.union([factory.string(), factory.boolean(), factory.number()]).default(def);
    if (typeof field?.volatile === 'function') field = field.volatile();
    fields[key] = field;
  }
  return factory.object(fields);
}

export const Config = buildConfigSchema(Schema);

function getDataDir() {
  const dshHome = process.env.DSH_HOME && process.env.DSH_HOME.trim()
    ? path.resolve(process.env.DSH_HOME.trim())
    : path.join(os.homedir(), '.dsh');
  return path.join(dshHome, PACKAGE_NAME);
}

function assertNoSymlink(targetPath) {
  try {
    const st = fs.lstatSync(targetPath);
    if (st.isSymbolicLink()) throw new Error(`Refusing symlink: ${targetPath}`);
  } catch (err) {
    if (err && err.code !== 'ENOENT') throw err;
  }
}

function readPersistedPrefs(dataDir = getDataDir()) {
  const filePath = path.join(dataDir, 'config.json');
  try {
    assertNoSymlink(filePath);
    if (!fs.existsSync(filePath)) return clampPrefs({});
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return clampPrefs(raw);
  } catch {
    return clampPrefs({});
  }
}

function writePersistedPrefs(nextPrefs, dataDir = getDataDir()) {
  const clamped = clampPrefs(nextPrefs);
  assertNoSymlink(dataDir);
  fs.mkdirSync(dataDir, { recursive: true });
  const filePath = path.join(dataDir, 'config.json');
  assertNoSymlink(filePath);
  const tmpPath = `${filePath}.tmp.${process.pid}.${crypto.randomBytes(6).toString('hex')}`;
  fs.writeFileSync(tmpPath, JSON.stringify(clamped, null, 2) + '\n', { encoding: 'utf8', mode: 0o600, flag: 'wx' });
  fs.renameSync(tmpPath, filePath);
  return clamped;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  if (typeof res.writeHead === 'function') {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(body);
    return;
  }
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(status).json(payload);
  }
}

function readJsonBody(req, maxBytes = 65536) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') {
      resolve(req.body);
      return;
    }
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy?.();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8').trim();
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

function isSameOriginAllowed(req) {
  const origin = String(req.headers?.origin || '').toLowerCase();
  const isDshDesktopOrigin = origin === 'dsh-app://app' || origin.startsWith('dsh-app://');
  const site = String(req.headers?.['sec-fetch-site'] || '').toLowerCase();
  if (site && site !== 'same-origin' && site !== 'same-site' && site !== 'none' && !isDshDesktopOrigin) {
    return false;
  }
  const host = String(req.headers?.host || '').toLowerCase();
  if (host && !/^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host)) {
    return false;
  }
  return true;
}

async function translateViaMachine(text, targetLang = 'zh-CN') {
  const tl = targetLang === 'en' ? 'en' : 'zh-CN';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(text)}`;
  await verifyOutboundUrl(url);
  const res = await fetch(url, {
    headers: { 'User-Agent': 'DeepSeek-Prism-Translator/1.0' },
    signal: AbortSignal.timeout(12000),
    redirect: 'manual',
  });
  if (!res.ok) throw new Error(`HTTP_${res.status}`);
  const data = await res.json();
  const translated = Array.isArray(data?.[0]) ? data[0].map((seg) => seg?.[0] || '').join('') : '';
  return translated || text;
}

export async function handleApiRequest(req, res, { dataDir = getDataDir() } = {}) {
  if (!isSameOriginAllowed(req)) {
    sendJson(res, 403, { ok: false, error: 'FORBIDDEN_ORIGIN' });
    return;
  }
  const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
  const subPath = parsedUrl.pathname.startsWith(ROUTE_PREFIX)
    ? parsedUrl.pathname.slice(ROUTE_PREFIX.length) || '/'
    : parsedUrl.pathname;
  const method = String(req.method || 'GET').toUpperCase();

  if (subPath === '/health' && method === 'GET') {
    sendJson(res, 200, { ok: true, name: PACKAGE_NAME, version: PLUGIN_VERSION });
    return;
  }

  if (subPath === '/config' && method === 'GET') {
    sendJson(res, 200, { ok: true, prefs: readPersistedPrefs(dataDir) });
    return;
  }

  if (subPath === '/config' && method === 'POST') {
    try {
      const body = await readJsonBody(req, 32768);
      const current = readPersistedPrefs(dataDir);
      const saved = writePersistedPrefs({ ...current, ...(body?.prefs || body) }, dataDir);
      sendJson(res, 200, { ok: true, prefs: saved });
    } catch (err) {
      const code = err?.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
      sendJson(res, code, { ok: false, error: err?.message || 'BAD_REQUEST' });
    }
    return;
  }

  if (subPath === '/translate' && method === 'POST') {
    try {
      const body = await readJsonBody(req, 65536);
      const text = typeof body?.text === 'string' ? body.text.trim() : '';
      if (!text || text.length > 16000) {
        sendJson(res, 400, { ok: false, error: 'INVALID_TEXT' });
        return;
      }
      const mode = body?.engine === 'machine' ? 'machine' : 'local';
      if (mode === 'machine') {
        const translated = await translateViaMachine(text, body?.targetLang || 'zh-CN');
        sendJson(res, 200, { ok: true, translated });
        return;
      }
      sendJson(res, 200, { ok: true, translated: text, mode: 'passthrough' });
    } catch (err) {
      sendJson(res, 502, { ok: false, error: String(err?.message || 'TRANSLATE_FAILED') });
    }
    return;
  }

  sendJson(res, 404, { ok: false, error: 'NOT_FOUND' });
}

function registerRoutes(ctx, scope, initialConfig) {
  const webServer = scope?.webServer;
  if (!webServer) return;
  const dataDir = getDataDir();
  if (initialConfig && typeof initialConfig === 'object' && Object.keys(initialConfig).length > 0) {
    try {
      if (!fs.existsSync(path.join(dataDir, 'config.json'))) {
        writePersistedPrefs(initialConfig, dataDir);
      }
    } catch {}
  }

  const handler = (req, res) => {
    const rejection = scope?.connection?.requestRejection?.(req);
    if (rejection) {
      sendJson(res, rejection.status || 403, { ok: false, error: rejection.message || 'UNAUTHORIZED' });
      return;
    }
    void handleApiRequest(req, res, { dataDir });
  };

  const registerEffect = (cleanupFactory, label) => {
    if (typeof scope?.effect === 'function') {
      scope.effect(cleanupFactory, label);
      return;
    }
    const dispose = cleanupFactory();
    if (typeof dispose === 'function' && typeof ctx?.on === 'function') {
      ctx.on('dispose', dispose);
    }
  };

  try {
    // Official DeepSeek Harness @deepseek-ai/dsh-host-webserver contract:
    // ctx.webServer.register({ kind: 'prefix', path, handler }) -> () => void
    if (typeof webServer.register === 'function') {
      registerEffect(
        () => webServer.register({ kind: 'prefix', path: ROUTE_PREFIX, handler }),
        `${PACKAGE_NAME}: routes`
      );
    } else if (typeof webServer.registerPrefix === 'function') {
      registerEffect(() => webServer.registerPrefix(ROUTE_PREFIX, handler), `${PACKAGE_NAME}: routes`);
    } else if (typeof webServer.route === 'function') {
      for (const routePath of [`${ROUTE_PREFIX}/health`, `${ROUTE_PREFIX}/config`, `${ROUTE_PREFIX}/translate`]) {
        registerEffect(() => webServer.route(routePath, handler), `${PACKAGE_NAME}: ${routePath}`);
      }
    }
  } catch (err) {
    ctx.logger?.warn?.(`${PACKAGE_NAME}: route registration skipped: ${err?.message || err}`);
  }
}

function registerSettings(ctx) {
  if (typeof ctx?.inject !== 'function') return;
  ctx.inject(['settings'], (scope) => {
    if (typeof scope?.settings?.configure !== 'function') return;
    scope.effect?.(() => scope.settings.configure({ auto: false }, ctx.fiber), `${PACKAGE_NAME}: settings`);
  });
}

export function apply(ctx, config) {
  if (!ctx) return;
  if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], (scope) => {
      registerRoutes(ctx, scope, config);
    });
  } else {
    registerRoutes(ctx, ctx, config);
  }
  registerSettings(ctx);
}
