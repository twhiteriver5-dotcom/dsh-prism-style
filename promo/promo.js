/**
 * DeepSeek Prism (dsh-prism-style) — 6-Act Cinema Promotional Animation Engine
 * Pure time-driven choreography (29.0s) · Zero innerHTML · Zero external dependencies
 * Includes:
 *   - Real-time 2D Wave-Equation Code-Character Ripple Matrix
 *   - Breathing 32% Bottom Horizon Aurora + Perspective Halftone Dots
 *   - 22-Star Golden-Ratio Cosmic Reasoning Effort Slider Showcase
 *   - Pixel-for-Pixel 7-Entity Companion Tavern Stage (Whale Deepy + Clawd + Cat + Dragon + 3 Mini Crabs)
 *   - Procedural Web Audio API Optical Sound Synthesizer (opt-in / mute toggle)
 */
(function () {
  'use strict';

  const STAGE_W = 1280;
  const STAGE_H = 720;
  const DURATION = 29.0;

  const CHAPTERS = [
    { id: 1, t: 0.0, end: 4.5, tag: '01 / HORIZON AWAKENING', label: '01 启明' },
    { id: 2, t: 4.5, end: 9.6, tag: '02 / OPTICAL CANVAS', label: '02 光学场域' },
    { id: 3, t: 9.6, end: 15.2, tag: '03 / PRECISION HUD', label: '03 星尘能量' },
    { id: 4, t: 15.2, end: 21.0, tag: '04 / PIXEL COMPANIONS', label: '04 像素伙伴' },
    { id: 5, t: 21.0, end: 25.4, tag: '05 / FOUR PALETTES', label: '05 四套配色' },
    { id: 6, t: 25.4, end: 29.0, tag: '06 / DEEPSEEK PRISM', label: '06 终幕' },
  ];

  const PALETTE_DEFS = [
    {
      id: 'obsidian',
      name: '深空黑曜',
      light: false,
      stageBg: '#090a10',
      sidebar: '#09090b',
      canvas: '#0e0e12',
      surface: '#14151c',
      fg: '#f2f4fa',
      fg2: '#bec4d4',
      muted: '#7f879d',
      border: 'rgba(210, 224, 255, 0.13)',
      bubble: 'rgba(77, 107, 254, 0.14)',
      accent: '#4d6bfe',
      accentSoft: 'rgba(77, 107, 254, 0.18)',
      accentBorder: 'rgba(112, 152, 255, 0.34)',
      rippleInk: [146, 148, 156],
      rippleWave: [124, 226, 255],
      auroraCols: ['#4d6bfe', '#5cc6fc', '#9b72cb'],
    },
    {
      id: 'warm',
      name: '暖炭玄岩',
      light: false,
      stageBg: '#100f0e',
      sidebar: '#10100f',
      canvas: '#141413',
      surface: '#1b1a18',
      fg: '#f3efe8',
      fg2: '#cbc4b8',
      muted: '#938b7f',
      border: 'rgba(245, 238, 224, 0.13)',
      bubble: 'rgba(217, 119, 87, 0.16)',
      accent: '#d97757',
      accentSoft: 'rgba(217, 119, 87, 0.2)',
      accentBorder: 'rgba(242, 169, 132, 0.35)',
      rippleInk: [180, 174, 162],
      rippleWave: [242, 169, 132],
      auroraCols: ['#d97757', '#f2a984', '#e59a38'],
    },
    {
      id: 'crystal',
      name: '白昼冷晶',
      light: true,
      stageBg: '#eef3fa',
      sidebar: '#e8eef6',
      canvas: '#f4f7fb',
      surface: '#ffffff',
      fg: '#0f172a',
      fg2: '#334155',
      muted: '#5a6a82',
      border: 'rgba(15, 23, 42, 0.14)',
      bubble: '#e9f0ff',
      accent: '#315efb',
      accentSoft: 'rgba(49, 94, 251, 0.12)',
      accentBorder: 'rgba(37, 99, 235, 0.28)',
      rippleInk: [85, 102, 130],
      rippleWave: [49, 94, 251],
      auroraCols: ['#315efb', '#0284c7', '#7c3aed'],
    },
    {
      id: 'alabaster',
      name: '暖白画册',
      light: true,
      stageBg: '#f2eee6',
      sidebar: '#ebe6dc',
      canvas: '#f6f4ee',
      surface: '#ffffff',
      fg: '#1c1814',
      fg2: '#423a31',
      muted: '#6c6257',
      border: 'rgba(42, 32, 20, 0.15)',
      bubble: '#f0ebe0',
      accent: '#c25934',
      accentSoft: 'rgba(194, 89, 52, 0.13)',
      accentBorder: 'rgba(194, 89, 52, 0.28)',
      rippleInk: [102, 92, 78],
      rippleWave: [194, 89, 52],
      auroraCols: ['#c25934', '#d97757', '#d97706'],
    },
  ];

  /* ---- Math & Easing Helpers ---- */
  const clamp01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp01((v - a) / Math.max(1e-5, b - a));
  const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
  const easeOutQuint = (t) => 1 - Math.pow(1 - clamp01(t), 5);
  const easeInOutCubic = (t) => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeOutBack = (t) => {
    const x = clamp01(t);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  function actEnvelope(t, start, end, fadeIn = 0.42, fadeOut = 0.36) {
    if (t < start - 0.05 || t > end + 0.05) return 0;
    const a = invLerp(start, start + fadeIn, t);
    const b = 1 - invLerp(end - fadeOut, end, t);
    return clamp01(Math.min(a, b));
  }

  /* ==========================================================================
   * 1. Procedural Web Audio API Optical Chime Synthesizer (Zero external files)
   * ======================================================================== */
  const SoundEngine = (() => {
    let ctx = null;
    let enabled = false;
    let firedCues = new Set();

    function ensureCtx() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }

    function playTone(freq, dur, gainPeak, type = 'sine', delay = 0) {
      if (!enabled) return;
      const ac = ensureCtx();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    function cue(id, kind) {
      if (!enabled || firedCues.has(id)) return;
      firedCues.add(id);
      if (kind === 'horizon') {
        playTone(196, 1.3, 0.06, 'sine', 0);
        playTone(392, 1.1, 0.04, 'triangle', 0.08);
        playTone(587.3, 1.2, 0.032, 'sine', 0.16);
      } else if (kind === 'ripple') {
        playTone(523.25, 0.55, 0.035, 'sine', 0);
        playTone(783.99, 0.65, 0.028, 'sine', 0.09);
      } else if (kind === 'starBloom') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          playTone(f, 0.72, 0.028, 'sine', i * 0.065);
        });
      } else if (kind === 'mascot') {
        playTone(587.3, 0.22, 0.03, 'triangle', 0);
        playTone(880, 0.28, 0.032, 'triangle', 0.09);
        playTone(1174.6, 0.45, 0.026, 'sine', 0.18);
      } else if (kind === 'palette') {
        playTone(440, 0.35, 0.024, 'sine', 0);
        playTone(659.25, 0.4, 0.02, 'sine', 0.05);
      } else if (kind === 'finale') {
        [261.63, 392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
          playTone(f, 1.8, 0.032, 'sine', i * 0.07);
        });
      }
    }

    return {
      isEnabled: () => enabled,
      toggle() {
        enabled = !enabled;
        if (enabled) {
          ensureCtx();
          playTone(659.25, 0.35, 0.03, 'sine', 0);
        }
        return enabled;
      },
      resetCues() { firedCues.clear(); },
      cue,
    };
  })();

  /* ==========================================================================
   * 2. Real-Time Code-Character Ripple Matrix + 32% Breathing Horizon Aurora
   * ======================================================================== */
  const GLYPHS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';

  function createBackgroundEngines(rippleCanvas, auroraCanvas) {
    const rCtx = rippleCanvas.getContext('2d');
    const aCtx = auroraCanvas.getContext('2d');
    const cellW = 14;
    const cellH = 22;
    const cols = Math.ceil(STAGE_W / cellW);
    const rows = Math.ceil(STAGE_H / cellH);
    const total = cols * rows;
    const hCur = new Float32Array(total);
    const hPrev = new Float32Array(total);
    const glyphIdx = new Uint8Array(total);
    for (let i = 0; i < total; i += 1) {
      glyphIdx[i] = ((i * 2654435761) >>> 16) % GLYPHS.length;
    }

    let palette = PALETTE_DEFS[0];

    function disturb(nx, ny, strength = 1.65, radius = 3) {
      const cx = Math.floor(clamp01(nx) * (cols - 1));
      const cy = Math.floor(clamp01(ny) * (rows - 1));
      for (let dy = -radius; dy <= radius; dy += 1) {
        const y = cy + dy;
        if (y <= 0 || y >= rows - 1) continue;
        for (let dx = -radius; dx <= radius; dx += 1) {
          const x = cx + dx;
          if (x <= 0 || x >= cols - 1) continue;
          const d = Math.hypot(dx, dy);
          if (d <= radius) {
            hCur[y * cols + x] += strength * Math.cos((d / radius) * Math.PI * 0.5);
          }
        }
      }
    }

    function stepWaves() {
      const damping = 0.942;
      for (let y = 1; y < rows - 1; y += 1) {
        const rowOff = y * cols;
        for (let x = 1; x < cols - 1; x += 1) {
          const idx = rowOff + x;
          const avg = (hCur[idx - 1] + hCur[idx + 1] + hCur[idx - cols] + hCur[idx + cols]) * 0.5;
          const next = (avg - hPrev[idx]) * damping;
          hPrev[idx] = hCur[idx];
          hCur[idx] = next;
        }
      }
    }

    function render(wallSec, t, surgeBoost) {
      stepWaves();
      rCtx.clearRect(0, 0, STAGE_W, STAGE_H);
      rCtx.font = "11px 'JetBrains Mono', Consolas, ui-monospace, monospace";
      rCtx.textBaseline = 'top';

      const ink = palette.rippleInk;
      const wave = palette.rippleWave;
      const baseAlpha = palette.light ? 0.14 : 0.115;

      for (let y = 0; y < rows; y += 1) {
        const py = y * cellH;
        const rowOff = y * cols;
        for (let x = 0; x < cols; x += 1) {
          const idx = rowOff + x;
          const h = hCur[idx];
          const absH = Math.abs(h);
          const breath = 0.5 + 0.5 * Math.sin(wallSec * 0.75 + x * 0.16 + y * 0.22);
          const alpha = baseAlpha * (0.45 + 0.55 * breath) + Math.min(0.68, absH * 0.52);
          if (alpha < 0.03) continue;
          const mix = clamp01(absH * 1.15);
          const r = Math.round(lerp(ink[0], wave[0], mix));
          const g = Math.round(lerp(ink[1], wave[1], mix));
          const b = Math.round(lerp(ink[2], wave[2], mix));
          rCtx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          const shift = (glyphIdx[idx] + Math.floor(absH * 8)) % GLYPHS.length;
          rCtx.fillText(GLYPHS[shift], x * cellW + h * 1.6, py - h * 1.4);
        }
      }

      // 32% Bottom Breathing Horizon Aurora + Perspective Halftone Dots
      aCtx.clearRect(0, 0, STAGE_W, STAGE_H);
      const auraTop = STAGE_H * 0.64;
      const auraH = STAGE_H - auraTop;
      const colsHex = palette.auroraCols;
      const boost = 1 + surgeBoost * 0.65;

      aCtx.save();
      aCtx.globalCompositeOperation = palette.light ? 'source-over' : 'screen';
      const lobes = [
        { cx: 0.24 + Math.sin(wallSec * 0.42) * 0.07, rx: 420, ry: 175 * boost, col: colsHex[0], a: palette.light ? 0.22 : 0.34 },
        { cx: 0.52 + Math.cos(wallSec * 0.36 + 1.1) * 0.08, rx: 480, ry: 210 * boost, col: colsHex[1], a: palette.light ? 0.18 : 0.32 },
        { cx: 0.78 + Math.sin(wallSec * 0.48 + 2.3) * 0.06, rx: 410, ry: 185 * boost, col: colsHex[2], a: palette.light ? 0.2 : 0.36 },
      ];
      for (const l of lobes) {
        const cx = l.cx * STAGE_W;
        const cy = STAGE_H + 18;
        const g = aCtx.createRadialGradient(cx, cy, 12, cx, cy, l.rx);
        g.addColorStop(0, l.col);
        g.addColorStop(0.55, `${l.col}55`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        aCtx.globalAlpha = Math.min(0.85, l.a * boost);
        aCtx.save();
        aCtx.translate(cx, cy);
        aCtx.scale(1, l.ry / l.rx);
        aCtx.fillStyle = g;
        aCtx.beginPath();
        aCtx.arc(0, 0, l.rx, 0, Math.PI * 2);
        aCtx.fill();
        aCtx.restore();
      }

      // Perspective halftone star dots across the bottom 32% horizon band
      aCtx.globalAlpha = palette.light ? 0.22 : 0.38;
      for (let row = 0; row < 11; row += 1) {
        const v = row / 10;
        const persp = Math.pow(v, 1.55);
        const y = auraTop + 26 + persp * (auraH - 30);
        const spacing = lerp(42, 16, persp);
        const dotR = lerp(0.8, 2.2, persp);
        const count = Math.ceil(STAGE_W / spacing) + 1;
        for (let i = 0; i < count; i += 1) {
          const x = i * spacing + ((row % 2) * spacing * 0.5);
          const waveVis = 0.35 + 0.65 * Math.sin(wallSec * 1.4 + x * 0.012 - row * 0.55);
          if (waveVis < 0.2) continue;
          aCtx.fillStyle = palette.light
            ? `rgba(49, 94, 251, ${(0.12 + 0.32 * persp * waveVis).toFixed(3)})`
            : `rgba(180, 224, 255, ${(0.08 + 0.44 * persp * waveVis).toFixed(3)})`;
          aCtx.beginPath();
          aCtx.arc(x, y, dotR, 0, Math.PI * 2);
          aCtx.fill();
        }
      }
      aCtx.restore();
    }

    return {
      setPalette(pal) { palette = pal; },
      disturb,
      render,
    };
  }

  /* ==========================================================================
   * 3. Exact 22-Star Cosmic Effort Slider Builder & Animator (Act 3)
   * ======================================================================== */
  const GOLDEN_RATIO = 0.6180339887498949;
  function starHash01(index, salt) {
    const value = ((index + 1) * (salt || 1) * 2654435761) % 4294967296;
    return ((value >>> 8) % 1000) / 1000;
  }

  const STAR_PARTICLES = (() => {
    const count = 22;
    const out = [];
    const byPhase = [];
    for (let i = 0; i < count; i += 1) {
      const b = 0.5 + 0.5 * starHash01(i, 61);
      out.push({ id: i, y: 0, phase: ((i + 1) * GOLDEN_RATIO) % 1, brightness: Math.round(b * 1000) / 1000 });
      byPhase.push(i);
    }
    byPhase.sort((a, b) => out[a].phase - out[b].phase);
    const slots = [10, 21, 1, 8, 19, 6, 17, 4, 15, 2, 13, 20, 0, 11, 18, 9, 16, 7, 14, 5, 12, 3];
    for (let r = 0; r < count; r += 1) {
      out[byPhase[r]].y = Math.round((8 + (slots[r] / (count - 1)) * 84) * 100) / 100;
    }
    return out;
  })();

  function initPromoEffortSlider(starsContainer) {
    const nodes = [];
    for (let i = 0; i < STAR_PARTICLES.length; i += 1) {
      const pt = STAR_PARTICLES[i];
      const row = document.createElement('div');
      row.className = 'promo-effort-star';
      row.style.top = `${pt.y}%`;
      const dur = 1.5 * (0.92 + 0.16 * starHash01(i, 29));
      const delay = -((pt.phase + starHash01(i, 53) * 0.03) % 1) * dur;
      row.style.animationDuration = `${dur.toFixed(3)}s`;
      row.style.animationDelay = `${delay.toFixed(3)}s`;
      const dot = document.createElement('span');
      dot.className = 'promo-effort-star-dot';
      dot.style.opacity = String(pt.brightness);
      dot.style.transform = `scale(${pt.brightness})`;
      row.appendChild(dot);
      starsContainer.appendChild(row);
      nodes.push(row);
    }
    return nodes;
  }

  /* ==========================================================================
   * 4. Pixel-for-Pixel 7-Entity Companion Tavern Stage (Act 4)
   *    Exact sprites from dsh-prism-style (DeepSeek Whale + Obsidian Prism Rig)
   * ======================================================================== */
  const WHALE_BODY_A = [
    '......hhhhhh......',
    '....hh######hh....',
    '...############...',
    '..#############..#',
    '.###o###########s#',
    '.###o##########ss.',
    '.###############..',
    '..##uuuuuuuu###..#',
    '...#uuuuuuuu##..##',
    '....ssbbbbss......',
  ];
  const WHALE_HAPPY = [
    '......hhhhhh......',
    '....hh######hh...#',
    '...#############s#',
    '..####o########ss.',
    '.###o#o#########..',
    '.##c############.#',
    '.###############.#',
    '..##uuuuuuuu###...',
    '...#uuuuuuuu##....',
    '....ssbbbbss......',
  ];
  const WHALE_SPOUTS = [
    ['....a..a....', '.....ww.....', '.....aw.....', '.....ww.....'],
    ['..a..aa..a..', '.w.a.ww.a.w.', '...w.ww.w...', '.....ww.....'],
    ['a..a....a..a', '.a..w..w..a.', '..w..ww..w..', '.....aw.....'],
  ];
  const WHALE_PAL = {
    '#': '#4d6bfe', s: '#314cd4', h: '#80a1ff', u: '#e4f0ff',
    b: '#b4d0ff', o: '#0f1424', c: '#ff8da3', w: '#5cc6fc', a: '#d8f6ff',
  };

  const CLAWD_GRID = [
    '..############..',
    '..############..',
    '..##o######o##..',
    '..##o######o##..',
    '..############..',
    '################',
    '################',
    '..############..',
    '...#.#....#.#...',
    '...#.#....#.#...',
  ];
  const CAT_GRID = [
    '..#..........#..',
    '..##........##..',
    '..############..',
    '..##o######o##..',
    '..##o######o##..',
    '..############..',
    '..############..',
    '..############..',
    '..############..',
    '...#.#....#.#...',
    '...#.#....#.#...',
  ];
  const DRAGON_GRID = [
    '..T..........T..',
    '...XT......TX...',
    '..############..',
    '..##o######o##..',
    'X.##o######o##.X',
    'Xq###UUUUUU###qX',
    '.X###qqqqqq###X.',
    '..###UUUUUU###..',
    '...##......##...',
    '...##......##...',
  ];
  const MINI_COWBOY = [
    '.....HHHHHH.....',
    '...HHHHHHHHHH...',
    '..RRRRRRRRRRRR..',
    '..############..',
    '..##o######o##..',
    '################',
    '..############..',
    '...#.#....#.#...',
  ];
  const MINI_SHADES = [
    '..############..',
    '..GGGGg##gGGGG..',
    '..GGGGGGGGGGGG..',
    '################',
    '..############..',
    '...#.#....#.#...',
  ];
  const MINI_WIZARD = [
    '.......MM.......',
    '......MyMM......',
    '.....MMMMMM.....',
    '..MMMMMMMMMMMM..',
    '..############..',
    '..##o######o##..',
    '################',
    '..############..',
    '...#.#....#.#...',
  ];

  const ACTOR_PALS = {
    clawd: { '#': '#d97757', s: '#bf684c', o: '#141413' },
    cat: { '#': '#947fd6', s: '#735eb5', o: '#141413' },
    dragon: { '#': '#d7dfef', s: '#95a1c2', o: '#1e1936', U: '#edf1fc', q: '#bfbde6', T: '#a3a5d6', X: '#818ab2' },
    cowboy: { '#': '#d97757', o: '#141413', H: '#8b5e3c', R: '#a6744e' },
    shades: { '#': '#e0896b', G: '#141413', g: '#6d778a' },
    wizard: { '#': '#8a74cf', o: '#141413', M: '#5c4b9e', y: '#e8b64a' },
  };

  function paintPixelGrid(ctx, rows, pal, x0, y0, px, chromaHue = null) {
    for (let r = 0; r < rows.length; r += 1) {
      const row = rows[r];
      for (let c = 0; c < row.length; c += 1) {
        const ch = row[c];
        if (ch === '.' || ch === ' ') continue;
        let color = pal[ch];
        if (!color) continue;
        if (chromaHue !== null && (ch === '#' || ch === 'w' || ch === 'a')) {
          const hue = (chromaHue + c * 18 + r * 14) % 360;
          color = ch === 'a' ? `hsl(${hue}, 96%, 84%)` : `hsl(${hue}, 84%, 66%)`;
        }
        ctx.fillStyle = color;
        ctx.fillRect(Math.round(x0 + c * px), Math.round(y0 + r * px), px, px);
      }
    }
  }

  function renderMascotTheater(canvas, localT, wallSec) {
    const ctx = canvas.getContext('2d');
    const W = 980;
    const H = 344;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    const tick = Math.floor(wallSec * 7.5);

    // 1. Pixel Tavern Back Wall + Starry Arched Windows + Hearth
    const bg = ctx.createLinearGradient(0, 0, 0, 238);
    bg.addColorStop(0, '#070a14');
    bg.addColorStop(0.55, '#11172a');
    bg.addColorStop(1, '#1b2238');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, 238);

    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let y = 30; y < 230; y += 20) ctx.fillRect(0, y, W, 1);

    for (const wx of [186, 794]) {
      ctx.fillStyle = '#252e48';
      ctx.fillRect(wx - 44, 34, 88, 134);
      ctx.fillStyle = '#0f2252';
      ctx.fillRect(wx - 38, 42, 76, 120);
      ctx.fillStyle = '#e0f0ff';
      ctx.fillRect(wx - 14, 62, 10, 10);
      ctx.fillRect(wx + 16, 84, 3, 3);
      ctx.fillRect(wx - 20, 114, 3, 3);
      ctx.fillRect(wx + 8, 128, 3, 3);
    }

    // Center pixel fireplace
    const hx = W / 2;
    ctx.fillStyle = '#2b3046';
    ctx.fillRect(hx - 48, 146, 96, 92);
    ctx.fillStyle = '#171118';
    ctx.fillRect(hx - 32, 168, 64, 70);
    ctx.fillStyle = '#e85d22';
    ctx.fillRect(hx - 22, 206, 44, 30);
    ctx.fillStyle = '#ffbe42';
    ctx.fillRect(hx - 12, 194 + (tick % 2) * 3, 24, 34);

    // Top beam
    ctx.fillStyle = '#0d111e';
    ctx.fillRect(0, 0, W, 14);
    ctx.fillStyle = '#222b44';
    ctx.fillRect(0, 14, W, 3);

    // 2. Perspective Wood Stage Floor
    const fl = ctx.createLinearGradient(0, 236, 0, 326);
    fl.addColorStop(0, '#2a212d');
    fl.addColorStop(1, '#16131f');
    ctx.fillStyle = fl;
    ctx.fillRect(0, 236, W, 92);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(0, 236, W, 2);
    for (const py of [258, 282, 306]) ctx.fillRect(0, py, W, 1);
    ctx.fillStyle = '#332b42';
    ctx.fillRect(0, 326, W, 4);
    ctx.fillStyle = '#100d17';
    ctx.fillRect(0, 330, W, 14);

    // 3. Five Volumetric Spotlight Cones (sequential reveal 0..1.5s)
    const slots = [
      { cx: 145, rayA: '251,146,60', rayB: '245,158,11', delay: 0.05 },
      { cx: 315, rayA: '226,232,240', rayB: '45,212,191', delay: 0.25 },
      { cx: 490, rayA: '249,115,22', rayB: '251,146,60', delay: 0.45 },
      { cx: 665, rayA: '139,92,246', rayB: '56,189,248', delay: 0.65 },
      { cx: 835, rayA: '77,107,254', rayB: '124,226,255', delay: 0.85 },
    ];
    for (const sl of slots) {
      const lit = easeOutCubic(invLerp(sl.delay, sl.delay + 0.55, localT));
      ctx.fillStyle = '#283148';
      ctx.fillRect(sl.cx - 12, 14, 24, 6);
      ctx.fillStyle = lit > 0.05 ? `rgba(${sl.rayB}, ${(0.35 + lit * 0.65).toFixed(2)})` : '#1a2030';
      ctx.fillRect(sl.cx - 8, 20, 16, 4);
      if (lit > 0.04) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const rayG = ctx.createLinearGradient(sl.cx, 22, sl.cx, 294);
        rayG.addColorStop(0, `rgba(${sl.rayB}, ${(0.36 * lit).toFixed(3)})`);
        rayG.addColorStop(0.6, `rgba(${sl.rayA}, ${(0.14 * lit).toFixed(3)})`);
        rayG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rayG;
        ctx.beginPath();
        ctx.moveTo(sl.cx - 14, 22);
        ctx.lineTo(sl.cx + 14, 22);
        ctx.lineTo(sl.cx + 76, 294);
        ctx.lineTo(sl.cx - 76, 294);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Choreography phases inside Act 4 (localT: 0..5.8s)
    //    0.0–2.1s: Spotlight parade & individual animations (Chroma Cat + Whale Spout)
    //    2.1–3.4s: DeepSeek Whale Rainbow Aurora Spout burst!
    //    3.4–5.8s: 7-Tier Totem Stack celebration at center!
    const rainbowOn = localT >= 2.1;
    const stackP = easeInOutCubic(invLerp(3.35, 4.35, localT));
    const chromaHue = localT >= 1.2 ? (wallSec * 150) % 360 : null;
    const floorY = 286;
    const px = 4;
    const mPx = 3;

    // Interpolate positions between parade slots and center totem tower
    const towerX = 490;
    const actors = [
      { kind: 'clawd', x0: 490, y0: floorY - 40, tx: towerX, ty: floorY - 40, hop: 0 },
      { kind: 'cat', x0: 665, y0: floorY - 44, tx: towerX, ty: floorY - 78, hop: 1 },
      { kind: 'dragon', x0: 315, y0: floorY - 40, tx: towerX, ty: floorY - 114, hop: 2 },
      { kind: 'whale', x0: 835, y0: floorY - 40, tx: towerX, ty: floorY - 152, hop: 3 },
    ];

    for (const a of actors) {
      const x = lerp(a.x0, a.tx, stackP);
      const arc = Math.sin(stackP * Math.PI) * (a.kind === 'clawd' ? 0 : 34);
      const bob = Math.round(Math.abs(Math.sin(wallSec * 5.2 + a.hop * 1.1)) * (stackP > 0.8 ? 4 : 7));
      const y = lerp(a.y0, a.ty, stackP) - arc - bob;

      // Ground shadow (only when grounded)
      if (a.kind === 'clawd' || stackP < 0.35) {
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(x, floorY + 2, 34, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (a.kind === 'clawd') {
        paintPixelGrid(ctx, CLAWD_GRID, ACTOR_PALS.clawd, x - 32, y, px);
      } else if (a.kind === 'cat') {
        paintPixelGrid(ctx, CAT_GRID, ACTOR_PALS.cat, x - 32, y, px, chromaHue);
      } else if (a.kind === 'dragon') {
        paintPixelGrid(ctx, DRAGON_GRID, ACTOR_PALS.dragon, x - 32, y, px);
        // Puff dragon ember flame during parade
        if (stackP < 0.5 && (tick % 4) < 2) {
          ctx.fillStyle = '#f97316';
          ctx.fillRect(Math.round(x + 34), Math.round(y + 18), 8, 8);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(Math.round(x + 38), Math.round(y + 20), 6, 4);
        }
      } else if (a.kind === 'whale') {
        const wGrid = rainbowOn ? WHALE_HAPPY : WHALE_BODY_A;
        paintPixelGrid(ctx, wGrid, WHALE_PAL, x - 36, y, px);
        const spout = WHALE_SPOUTS[tick % WHALE_SPOUTS.length];
        paintPixelGrid(ctx, spout, WHALE_PAL, x - 24, y - 16, px, rainbowOn ? (wallSec * 220) % 360 : null);
      }
    }

    // 3 Mini Crabs (parade on left slot -> stack/cheer beside or atop tower!)
    const minis = [
      { grid: MINI_COWBOY, pal: ACTOR_PALS.cowboy, x0: 105, y0: floorY - 24, tx: towerX - 58, ty: floorY - 24, ph: 0 },
      { grid: MINI_SHADES, pal: ACTOR_PALS.shades, x0: 185, y0: floorY - 18, tx: towerX + 58, ty: floorY - 18, ph: 1 },
      { grid: MINI_WIZARD, pal: ACTOR_PALS.wizard, x0: 145, y0: floorY - 46, tx: towerX, ty: floorY - 184, ph: 2 },
    ];
    for (const m of minis) {
      const mx = lerp(m.x0, m.tx, stackP);
      const my = lerp(m.y0, m.ty, stackP) - Math.sin(stackP * Math.PI) * 28 - Math.round(Math.abs(Math.sin(wallSec * 6.4 + m.ph)) * 5);
      paintPixelGrid(ctx, m.grid, m.pal, mx - 24, my, mPx);
    }

    // Celebratory pixel sparkles & hearts during rainbow & totem stack
    if (rainbowOn) {
      for (let i = 0; i < 18; i += 1) {
        const ang = wallSec * 1.9 + i * 0.72;
        const rad = 54 + ((i * 23) % 90);
        const cx = lerp(835, towerX, stackP) + Math.cos(ang) * rad * 1.3;
        const cy = lerp(220, 175, stackP) + Math.sin(ang * 1.3) * 58;
        ctx.fillStyle = `hsl(${(wallSec * 180 + i * 28) % 360}, 92%, 72%)`;
        ctx.fillRect(Math.round(cx), Math.round(cy), 4, 4);
      }
    }
  }

  /* ==========================================================================
   * 5. Context Liquid Vial Mini Wave Canvas (Act 3)
   * ======================================================================== */
  function renderLiquidVial(canvas, ratio, wallSec) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const fillH = Math.max(6, Math.round(h * clamp01(ratio)));
    const topY = h - fillH;
    const grad = ctx.createLinearGradient(0, topY, 0, h);
    grad.addColorStop(0, '#5cc6fc');
    grad.addColorStop(1, '#4d6bfe');
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 2) {
      const y = topY + Math.sin(wallSec * 5.2 + x * 0.3) * 2.0;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    ctx.fillRect(4, 2, 3, h - 4);
  }

  /* ==========================================================================
   * 6. Main Cinema Controller & Pure Time-Driven Renderer
   * ======================================================================== */
  function bootPromo() {
    const shell = document.getElementById('cinema-shell');
    const viewport = document.getElementById('cinema-viewport');
    const bgRipple = document.getElementById('stage-bg-ripple');
    const bgAurora = document.getElementById('stage-bg-aurora');
    const topBar = document.getElementById('stage-top-bar');
    const actPill = document.getElementById('stage-act-pill');
    const prismFlash = document.getElementById('stage-prism-flash');

    const acts = [1, 2, 3, 4, 5, 6].map((n) => document.getElementById(`act-${n}`));

    // Act 1 refs
    const a1Aura = document.getElementById('a1-aura');
    const a1Beam = document.getElementById('a1-beam');
    const a1EmblemWrap = document.getElementById('a1-emblem-wrap');
    const a1Caustic = document.getElementById('a1-caustic');
    const a1Ring = document.getElementById('a1-ring');
    const a1Sheen = document.getElementById('a1-sheen');
    const a1Lockup = document.getElementById('a1-lockup');
    const a1Sub = document.getElementById('a1-subtitle');
    const a1FilBar = document.getElementById('a1-filament-bar');
    const a1Glyphs = Array.from(document.querySelectorAll('.a1-glyph'));

    // Act 2 refs
    const a2Copy = document.getElementById('a2-copy');
    const a2Window = document.getElementById('a2-window');
    const a2BrandRing = document.getElementById('a2-brand-ring');
    const a2Touch1 = document.getElementById('a2-touch-1');
    const a2Touch2 = document.getElementById('a2-touch-2');
    const a2CalloutBrand = document.getElementById('a2-callout-brand');
    const a2CalloutAura = document.getElementById('a2-callout-aura');

    // Act 3 refs
    const a3Header = document.getElementById('a3-header');
    const a3Composer = document.getElementById('a3-composer');
    const a3ActionBtn = document.getElementById('a3-action-btn');
    const a3EffortPop = document.getElementById('a3-effort-pop');
    const a3EffortCard = document.getElementById('promo-effort-card');
    const a3EffortVal = document.getElementById('promo-effort-value');
    const a3EffortTrack = document.getElementById('promo-effort-track');
    const a3EffortFill = document.getElementById('promo-effort-fill');
    const a3EffortEnergy = document.getElementById('promo-effort-energy');
    const a3EffortStars = document.getElementById('promo-effort-stars');
    const a3EffortKnob = document.getElementById('promo-effort-knob');
    const a3EffortChipLbl = document.getElementById('a3-effort-chip-lbl');
    const a3VialPop = document.getElementById('a3-vial-pop');
    const a3VialCanvas = document.getElementById('a3-vial-canvas');
    const a3VialReadout = document.getElementById('a3-vial-readout');
    const a3Stream1 = document.getElementById('a3-stream-1');
    const a3Stream2 = document.getElementById('a3-stream-2');
    const a3Cursor = document.getElementById('a3-cursor');
    const a3StarNodes = initPromoEffortSlider(a3EffortStars);

    // Act 4 refs
    const a4Header = document.getElementById('a4-header');
    const a4Canvas = document.getElementById('a4-canvas');
    const a4Toast = document.getElementById('a4-toast');
    const a4Roster = document.getElementById('a4-roster');

    // Act 5 refs
    const a5Header = document.getElementById('a5-header');
    const a5Frame = document.getElementById('a5-preview-frame');
    const a5PalName = document.getElementById('a5-pal-active-name');
    const a5HistoryPop = document.getElementById('a5-history-pop');
    const a5PalCards = Array.from(document.querySelectorAll('.a5-pal-card'));

    // Act 6 refs
    const a6Emblem = document.getElementById('a6-emblem');
    const a6Wordmark = document.getElementById('a6-wordmark');
    const a6Tagline = document.getElementById('a6-tagline');
    const a6Cmd = document.getElementById('a6-cmd');
    const a6CmdCopy = document.getElementById('a6-cmd-copy');
    const a6Actions = document.getElementById('a6-actions');

    // HUD refs
    const hud = document.getElementById('cinema-hud');
    const hudTimeline = document.getElementById('hud-timeline');
    const hudProgress = document.getElementById('hud-progress');
    const hudPlayBtn = document.getElementById('hud-play');
    const hudReplayBtn = document.getElementById('hud-replay');
    const hudLoopBtn = document.getElementById('hud-loop');
    const hudSoundBtn = document.getElementById('hud-sound');
    const hudFullBtn = document.getElementById('hud-full');
    const hudTime = document.getElementById('hud-time');
    const hudChapters = Array.from(document.querySelectorAll('[data-jump-act]'));

    const bgEngine = createBackgroundEngines(bgRipple, bgAurora);

    let playing = true;
    let loop = true;
    let currentT = 0;
    let lastPerf = performance.now();
    let wallSec = 0;
    let lastRippleCue = '';

    function resizeStage() {
      const vw = window.innerWidth || STAGE_W;
      const vh = window.innerHeight || STAGE_H;
      const pad = document.fullscreenElement ? 0 : 20;
      const scale = Math.min((vw - pad) / STAGE_W, (vh - pad) / STAGE_H);
      viewport.style.transform = `scale(${Math.max(0.25, scale).toFixed(4)})`;
      shell.classList.toggle('is-fullscreen', Boolean(document.fullscreenElement));
    }
    window.addEventListener('resize', resizeStage);
    document.addEventListener('fullscreenchange', resizeStage);
    resizeStage();

    function fireRippleOnce(key, nx, ny, str, rad, soundKind) {
      if (lastRippleCue === key) return;
      lastRippleCue = key;
      bgEngine.disturb(nx, ny, str, rad);
      if (soundKind) SoundEngine.cue(key, soundKind);
    }

    function applyPaletteToAct5(pal) {
      a5Frame.style.setProperty('--a5-sidebar', pal.sidebar);
      a5Frame.style.setProperty('--a5-canvas', pal.canvas);
      a5Frame.style.setProperty('--a5-surface', pal.surface);
      a5Frame.style.setProperty('--a5-fg', pal.fg);
      a5Frame.style.setProperty('--a5-fg-2', pal.fg2);
      a5Frame.style.setProperty('--a5-fg-muted', pal.muted);
      a5Frame.style.setProperty('--a5-border', pal.border);
      a5Frame.style.setProperty('--a5-bubble', pal.bubble);
      a5Frame.style.setProperty('--a5-accent', pal.accent);
      a5Frame.style.setProperty('--a5-accent-soft', pal.accentSoft);
      a5Frame.style.setProperty('--a5-accent-border', pal.accentBorder);
      a5PalName.textContent = pal.name;
      for (const card of a5PalCards) {
        card.classList.toggle('is-active', card.getAttribute('data-pal') === pal.id);
      }
    }

    function renderAt(t) {
      // Determine active chapter
      let ch = CHAPTERS[0];
      for (const c of CHAPTERS) {
        if (t >= c.t) ch = c;
      }

      // Active background palette (Act 5 morphs through all 4!)
      let activePal = PALETTE_DEFS[0];
      if (t >= 21.0 && t < 25.4) {
        const palIdx = Math.min(3, Math.floor((t - 21.0) / 1.1));
        activePal = PALETTE_DEFS[palIdx];
        fireRippleOnce(`pal-${palIdx}`, 0.5, 0.45, 1.35, 3, 'palette');
      }
      bgEngine.setPalette(activePal);
      viewport.style.backgroundColor = activePal.stageBg;
      viewport.setAttribute('data-stage-light', activePal.light ? '1' : '0');

      // Top bar visibility
      topBar.classList.toggle('is-visible', t >= 4.4 && t < 25.6);
      actPill.textContent = ch.tag;

      // Chromatic prism transition flash at major act seams
      const seamTimes = [4.45, 9.55, 15.15, 20.95, 25.35];
      let flashVal = 0;
      for (const st of seamTimes) {
        const d = Math.abs(t - st);
        if (d < 0.28) flashVal = Math.max(flashVal, 1 - d / 0.28);
      }
      prismFlash.style.opacity = (flashVal * 0.72).toFixed(3);

      // Compute horizon aurora surge
      let surge = 0;
      if (t < 4.5) surge = Math.sin(invLerp(0.3, 3.6, t) * Math.PI) * 0.7;
      else if (t >= 11.2 && t < 15.0) surge = invLerp(11.4, 13.8, t) * 0.85;
      else if (t >= 25.4) surge = easeOutCubic(invLerp(25.4, 27.6, t)) * 0.9;

      bgEngine.render(wallSec, t, surge);

      /* ---------- ACT 1: Horizon Awakening (0.0 – 4.5s) ---------- */
      const e1 = actEnvelope(t, 0.0, 4.5, 0.22, 0.45);
      acts[0].classList.toggle('is-active', e1 > 0.001);
      if (e1 > 0.001) {
        acts[0].style.opacity = e1.toFixed(3);
        const beamP = easeOutQuint(invLerp(0.2, 1.35, t));
        a1Beam.style.transform = `translate(-50%, -50%) scaleX(${beamP.toFixed(3)})`;
        a1Beam.style.opacity = (Math.min(1, beamP * 1.4) * (1 - invLerp(2.4, 4.0, t) * 0.75)).toFixed(3);
        if (t >= 0.35 && t < 1.0) fireRippleOnce('a1-beam', 0.5, 0.46, 2.4, 4, 'horizon');

        const auraP = easeOutCubic(invLerp(0.15, 1.4, t));
        a1Aura.style.opacity = (auraP * 0.85).toFixed(3);
        a1Aura.style.transform = `scale(${lerp(0.6, 1.12, auraP).toFixed(3)})`;

        const embP = easeOutBack(invLerp(0.6, 1.45, t));
        a1EmblemWrap.style.opacity = clamp01(invLerp(0.55, 1.1, t)).toFixed(3);
        a1EmblemWrap.style.transform = `translateY(${lerp(18, 0, easeOutCubic(invLerp(0.6, 1.35, t))).toFixed(1)}px) scale(${lerp(0.82, 1, clamp01(embP)).toFixed(3)})`;
        a1Caustic.style.opacity = (clamp01(invLerp(0.65, 1.5, t)) * 0.52).toFixed(3);
        a1Caustic.style.transform = `rotate(${(-40 + t * 52).toFixed(1)}deg)`;

        const ringP = invLerp(0.85, 2.2, t);
        a1Ring.style.opacity = (Math.sin(ringP * Math.PI) * 0.8).toFixed(3);
        a1Ring.style.transform = `scale(${lerp(0.76, 1.58, easeOutCubic(ringP)).toFixed(3)})`;

        const sheenP = invLerp(1.25, 2.15, t);
        a1Sheen.style.transform = `translateX(${lerp(-140, 150, easeInOutCubic(sheenP)).toFixed(1)}%) rotate(8deg)`;
        a1Sheen.style.opacity = (Math.sin(sheenP * Math.PI) * 0.95).toFixed(3);

        const lockP = easeOutCubic(invLerp(1.35, 2.15, t));
        a1Lockup.style.opacity = lockP.toFixed(3);
        a1Lockup.style.transform = `translateY(${lerp(24, 0, lockP).toFixed(1)}px)`;

        const subP = easeOutCubic(invLerp(1.85, 2.55, t));
        a1Sub.style.opacity = subP.toFixed(3);
        a1Sub.style.transform = `translateY(${lerp(10, 0, subP).toFixed(1)}px)`;

        const filP = easeOutCubic(invLerp(0.9, 3.1, t));
        a1FilBar.style.transform = `scaleX(${filP.toFixed(3)})`;

        a1Glyphs.forEach((g, idx) => {
          const gp = easeOutCubic(invLerp(0.25 + idx * 0.08, 1.2 + idx * 0.08, t));
          g.style.opacity = (gp * 0.36).toFixed(3);
          g.style.transform = `translateY(${lerp(10, -6, gp).toFixed(1)}px)`;
        });
      }

      /* ---------- ACT 2: Optical Canvas & Brand Craft (4.5 – 9.6s) ---------- */
      const e2 = actEnvelope(t, 4.5, 9.6, 0.45, 0.4);
      acts[1].classList.toggle('is-active', e2 > 0.001);
      if (e2 > 0.001) {
        const lt = t - 4.5;
        acts[1].style.opacity = e2.toFixed(3);
        const cp = easeOutCubic(invLerp(0.1, 0.95, lt));
        a2Copy.style.opacity = cp.toFixed(3);
        a2Copy.style.transform = `translateX(${lerp(-28, 0, cp).toFixed(1)}px)`;

        const wp = easeOutCubic(invLerp(0.15, 1.2, lt));
        const rotY = lerp(-12, -3.5, wp) + Math.sin(lt * 0.9) * 1.4;
        const rotX = lerp(9, 2.5, wp) + Math.cos(lt * 0.8) * 0.8;
        a2Window.style.opacity = wp.toFixed(3);
        a2Window.style.transform = `rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) translateY(${lerp(26, 0, wp).toFixed(1)}px)`;

        // Brand spotlight ring pulse (1.0s – 3.0s inside Act 2)
        const brP = Math.sin(invLerp(0.9, 3.2, lt) * Math.PI);
        a2BrandRing.style.opacity = clamp01(brP).toFixed(3);
        a2CalloutBrand.style.opacity = easeOutCubic(invLerp(0.85, 1.35, lt)).toFixed(3);
        a2CalloutAura.style.opacity = easeOutCubic(invLerp(2.1, 2.65, lt)).toFixed(3);

        // Two synthetic ripple touch bursts on the canvas
        const t1P = invLerp(1.5, 2.5, lt);
        a2Touch1.style.opacity = (Math.sin(t1P * Math.PI) * 0.9).toFixed(3);
        a2Touch1.style.transform = `scale(${lerp(0.3, 1.9, easeOutCubic(t1P)).toFixed(2)})`;
        if (lt >= 1.5 && lt < 1.8) fireRippleOnce('a2-touch-1', 0.68, 0.44, 2.1, 4, 'ripple');

        const t2P = invLerp(3.0, 4.0, lt);
        a2Touch2.style.opacity = (Math.sin(t2P * Math.PI) * 0.9).toFixed(3);
        a2Touch2.style.transform = `scale(${lerp(0.3, 2.0, easeOutCubic(t2P)).toFixed(2)})`;
        if (lt >= 3.0 && lt < 3.3) fireRippleOnce('a2-touch-2', 0.56, 0.58, 2.3, 4, 'ripple');
      }

      /* ---------- ACT 3: Precision HUD — Hover Aurora, Stop Ring & 22-Star Effort (9.6 – 15.2s) ---------- */
      const e3 = actEnvelope(t, 9.6, 15.2, 0.42, 0.4);
      acts[2].classList.toggle('is-active', e3 > 0.001);
      if (e3 > 0.001) {
        const lt = t - 9.6;
        acts[2].style.opacity = e3.toFixed(3);

        const hp = easeOutCubic(invLerp(0.05, 0.75, lt));
        a3Header.style.opacity = hp.toFixed(3);
        a3Header.style.transform = `translateY(${lerp(18, 0, hp).toFixed(1)}px)`;

        // Composer hover aura lights up as synthetic cursor glides within 72px (lt >= 0.6s)
        const auraHot = lt >= 0.65;
        a3Composer.classList.toggle('is-aura-hot', auraHot);

        // Stop button spinning aurora ring + ink-fade streaming lines (lt >= 1.1s)
        const stopOn = lt >= 1.15;
        a3ActionBtn.classList.toggle('is-stop', stopOn);
        a3ActionBtn.textContent = stopOn ? '■' : '↑';

        const s1p = easeOutCubic(invLerp(1.2, 1.75, lt));
        a3Stream1.style.opacity = s1p.toFixed(3);
        a3Stream1.style.transform = `translateY(${lerp(10, 0, s1p).toFixed(1)}px)`;
        a3Stream1.style.filter = `blur(${lerp(4, 0, s1p).toFixed(1)}px)`;

        const s2p = easeOutCubic(invLerp(2.1, 2.65, lt));
        a3Stream2.style.opacity = s2p.toFixed(3);
        a3Stream2.style.transform = `translateY(${lerp(10, 0, s2p).toFixed(1)}px)`;
        a3Stream2.style.filter = `blur(${lerp(4, 0, s2p).toFixed(1)}px)`;

        // Effort popover springs open at lt = 1.4s
        const popP = easeOutBack(invLerp(1.35, 1.85, lt));
        a3EffortPop.style.opacity = clamp01(invLerp(1.35, 1.65, lt)).toFixed(3);
        a3EffortPop.style.transform = `translateY(${lerp(16, 0, clamp01(popP)).toFixed(1)}px) scale(${lerp(0.92, 1, clamp01(popP)).toFixed(3)})`;

        // Sweep slider smoothly from Low (0.25) -> Extra (1.0) between lt=1.95s and 3.85s
        const sweepT = easeInOutCubic(invLerp(1.95, 3.85, lt));
        const pct = lerp(0.25, 1.0, sweepT);
        const energy = clamp01((pct - 0.25) / 0.75);
        const starOp = energy <= 0 ? 0 : 0.6 + 0.4 * energy;
        const visStars = Math.round(energy * 22);
        const fillCss = `calc(15px + (100% - 30px) * ${pct.toFixed(4)})`;

        const tierIdx = Math.round(pct * 4);
        const tierLabels = ['Off', 'Low', 'Medium', 'High', 'Extra'];
        const tierColors = ['#8a92a8', '#4d93f8', '#687cf7', '#7b68f7', '#a78bfa'];
        const isMax = pct >= 0.97;

        a3EffortCard.setAttribute('data-ces-max', isMax ? 'true' : 'false');
        a3EffortVal.textContent = tierLabels[tierIdx];
        a3EffortVal.style.color = tierColors[tierIdx];
        a3EffortVal.classList.toggle('is-bloom', isMax);
        a3EffortChipLbl.textContent = tierLabels[tierIdx];

        a3EffortTrack.setAttribute('data-energy', energy > 0.01 ? '1' : '0');
        a3EffortTrack.style.setProperty('--dp-ces-energy', energy.toFixed(3));
        a3EffortFill.style.setProperty('--dp-ces-fill', fillCss);
        a3EffortEnergy.style.setProperty('--dp-ces-fill', fillCss);
        a3EffortEnergy.style.setProperty('--dp-ces-energy', energy.toFixed(3));
        a3EffortStars.style.setProperty('--dp-ces-fill', fillCss);
        a3EffortStars.style.setProperty('--dp-ces-star-opacity', starOp.toFixed(3));
        a3EffortKnob.style.setProperty('--dp-ces-fill', fillCss);

        for (let i = 0; i < a3StarNodes.length; i += 1) {
          a3StarNodes[i].style.display = i < visStars ? '' : 'none';
        }
        if (isMax && lt < 4.2) fireRippleOnce('a3-extra-bloom', 0.36, 0.64, 2.2, 4, 'starBloom');

        // Liquid vial rises & opens breakdown popover at lt=2.5s (settles cleanly at 74.4K / 128K = 58%)
        const vialRatio = lerp(0.32, 0.58125, easeInOutCubic(invLerp(1.4, 3.8, lt)));
        renderLiquidVial(a3VialCanvas, vialRatio, wallSec);
        a3VialReadout.textContent = `${(vialRatio * 128).toFixed(1)}K / 128K`;
        const vpP = easeOutBack(invLerp(2.45, 2.95, lt));
        a3VialPop.style.opacity = clamp01(invLerp(2.45, 2.75, lt)).toFixed(3);
        a3VialPop.style.transform = `translateY(${lerp(16, 0, clamp01(vpP)).toFixed(1)}px) scale(${lerp(0.92, 1, clamp01(vpP)).toFixed(3)})`;

        // Synthetic luminous cursor path: glides toward composer -> drags knob from Low to Extra
        let curX = 220;
        let curY = 390;
        if (lt < 1.95) {
          const p0 = easeInOutCubic(invLerp(0.1, 1.9, lt));
          curX = lerp(680, 178, p0);
          curY = lerp(395, 224, p0);
        } else {
          curX = lerp(178, 392, sweepT);
          curY = 224;
        }
        a3Cursor.style.opacity = (clamp01(invLerp(0.15, 0.45, lt)) * (1 - invLerp(4.4, 5.0, lt))).toFixed(3);
        a3Cursor.style.transform = `translate(${curX.toFixed(1)}px, ${curY.toFixed(1)}px)`;
      }

      /* ---------- ACT 4: 7-Entity Pixel Companion Theater (15.2 – 21.0s) ---------- */
      const e4 = actEnvelope(t, 15.2, 21.0, 0.42, 0.4);
      acts[3].classList.toggle('is-active', e4 > 0.001);
      if (e4 > 0.001) {
        const lt = t - 15.2;
        acts[3].style.opacity = e4.toFixed(3);
        const hp = easeOutCubic(invLerp(0.05, 0.75, lt));
        a4Header.style.opacity = hp.toFixed(3);
        a4Header.style.transform = `translateY(${lerp(18, 0, hp).toFixed(1)}px)`;

        renderMascotTheater(a4Canvas, lt, wallSec);

        if (lt >= 2.1 && lt < 3.35) {
          a4Toast.textContent = '🌈 5 连点蓝鲸 · 彩虹喷水 & 全息棱彩猫已解锁！';
          a4Toast.style.opacity = easeOutCubic(invLerp(2.1, 2.45, lt)).toFixed(3);
          fireRippleOnce('a4-rainbow', 0.72, 0.52, 2.1, 4, 'mascot');
        } else if (lt >= 3.35) {
          a4Toast.textContent = '🗼 7 位伙伴叠叠乐高塔 · 物理碰撞 & 微剧场！';
          a4Toast.style.opacity = '1';
          if (lt < 3.7) fireRippleOnce('a4-stack', 0.5, 0.5, 2.0, 4, 'mascot');
        } else {
          a4Toast.style.opacity = '0';
        }

        const rp = easeOutCubic(invLerp(0.55, 1.25, lt));
        a4Roster.style.opacity = rp.toFixed(3);
        a4Roster.style.transform = `translateY(${lerp(14, 0, rp).toFixed(1)}px)`;
      }

      /* ---------- ACT 5: Four Optical Palettes & Header History (21.0 – 25.4s) ---------- */
      const e5 = actEnvelope(t, 21.0, 25.4, 0.42, 0.4);
      acts[4].classList.toggle('is-active', e5 > 0.001);
      if (e5 > 0.001) {
        const lt = t - 21.0;
        acts[4].style.opacity = e5.toFixed(3);
        const hp = easeOutCubic(invLerp(0.05, 0.7, lt));
        a5Header.style.opacity = hp.toFixed(3);
        a5Header.style.transform = `translateY(${lerp(16, 0, hp).toFixed(1)}px)`;

        applyPaletteToAct5(activePal);

        const histP = easeOutBack(invLerp(1.6, 2.15, lt));
        a5HistoryPop.style.opacity = clamp01(invLerp(1.6, 1.95, lt)).toFixed(3);
        a5HistoryPop.style.transform = `translateY(${lerp(-10, 0, clamp01(histP)).toFixed(1)}px) scale(${lerp(0.94, 1, clamp01(histP)).toFixed(3)})`;
      }

      /* ---------- ACT 6: Grand Finale Lockup (25.4 – 29.0s) ---------- */
      const e6 = actEnvelope(t, 25.4, 29.5, 0.48, 0.01);
      acts[5].classList.toggle('is-active', e6 > 0.001);
      if (e6 > 0.001) {
        const lt = t - 25.4;
        acts[5].style.opacity = e6.toFixed(3);
        if (lt >= 0.05 && lt < 0.4) fireRippleOnce('a6-finale', 0.5, 0.48, 2.8, 5, 'finale');

        const emP = easeOutBack(invLerp(0.05, 0.85, lt));
        a6Emblem.style.opacity = clamp01(invLerp(0.05, 0.5, lt)).toFixed(3);
        a6Emblem.style.transform = `translateY(${(lerp(22, 0, clamp01(emP)) + Math.sin(wallSec * 2.2) * 3.5).toFixed(1)}px) scale(${lerp(0.8, 1, clamp01(emP)).toFixed(3)})`;

        const wmP = easeOutCubic(invLerp(0.35, 1.05, lt));
        a6Wordmark.style.opacity = wmP.toFixed(3);
        a6Wordmark.style.transform = `translateY(${lerp(20, 0, wmP).toFixed(1)}px)`;

        const tgP = easeOutCubic(invLerp(0.75, 1.4, lt));
        a6Tagline.style.opacity = tgP.toFixed(3);
        a6Tagline.style.transform = `translateY(${lerp(14, 0, tgP).toFixed(1)}px)`;

        const cmP = easeOutCubic(invLerp(1.15, 1.75, lt));
        a6Cmd.style.opacity = cmP.toFixed(3);
        a6Cmd.style.transform = `translateY(${lerp(14, 0, cmP).toFixed(1)}px)`;

        const acP = easeOutCubic(invLerp(1.65, 2.25, lt));
        a6Actions.style.opacity = acP.toFixed(3);
        a6Actions.style.transform = `translateY(${lerp(10, 0, acP).toFixed(1)}px)`;
      }

      /* ---------- Sync HUD Progress & Chapter Buttons ---------- */
      hudProgress.style.width = `${((t / DURATION) * 100).toFixed(2)}%`;
      hudTime.textContent = `${t.toFixed(1)}s / ${DURATION.toFixed(1)}s`;
      for (const btn of hudChapters) {
        const id = Number(btn.getAttribute('data-jump-act'));
        btn.classList.toggle('is-on', id === ch.id);
      }
      hud.classList.toggle('is-quiet', playing && t > 1.2 && t < 26.8);
    }

    function seekTo(nextT) {
      currentT = Math.max(0, Math.min(DURATION, nextT));
      lastRippleCue = '';
      SoundEngine.resetCues();
      renderAt(currentT);
    }

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastPerf) / 1000));
      lastPerf = now;
      wallSec += dt;
      if (playing) {
        currentT += dt;
        if (currentT >= DURATION) {
          if (loop) {
            currentT = 0;
            lastRippleCue = '';
            SoundEngine.resetCues();
          } else {
            currentT = DURATION;
            playing = false;
            hudPlayBtn.textContent = '▶ 播放';
          }
        }
      }
      renderAt(currentT);
      requestAnimationFrame(tick);
    }

    // HUD Controls
    function togglePlay() {
      if (currentT >= DURATION - 0.05 && !playing) {
        seekTo(0);
        playing = true;
      } else {
        playing = !playing;
      }
      hudPlayBtn.textContent = playing ? '⏸ 暂停' : '▶ 播放';
    }

    hudPlayBtn.addEventListener('click', togglePlay);
    hudReplayBtn.addEventListener('click', () => {
      seekTo(0);
      playing = true;
      hudPlayBtn.textContent = '⏸ 暂停';
    });
    hudLoopBtn.addEventListener('click', () => {
      loop = !loop;
      hudLoopBtn.classList.toggle('is-on', loop);
      hudLoopBtn.textContent = loop ? '🔁 循环: 开' : '🔁 循环: 关';
    });
    hudSoundBtn.addEventListener('click', () => {
      const on = SoundEngine.toggle();
      hudSoundBtn.classList.toggle('is-on', on);
      hudSoundBtn.textContent = on ? '🔊 光学音效: 开' : '🔇 音效: 关';
    });
    hudFullBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        shell.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });

    hudChapters.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.getAttribute('data-jump-act'));
        const ch = CHAPTERS.find((c) => c.id === id);
        if (ch) seekTo(ch.t + 0.05);
      });
    });

    // Timeline scrubbing
    let scrubbing = false;
    function scrubFromClientX(clientX) {
      const rect = hudTimeline.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const ratio = clamp01((clientX - rect.left) / rect.width);
      seekTo(ratio * DURATION);
    }
    hudTimeline.addEventListener('pointerdown', (ev) => {
      scrubbing = true;
      hudTimeline.setPointerCapture?.(ev.pointerId);
      scrubFromClientX(ev.clientX);
    });
    hudTimeline.addEventListener('pointermove', (ev) => {
      if (!scrubbing) return;
      scrubFromClientX(ev.clientX);
    });
    hudTimeline.addEventListener('pointerup', (ev) => {
      if (!scrubbing) return;
      scrubbing = false;
      hudTimeline.releasePointerCapture?.(ev.pointerId);
    });

    // End-card interactive buttons
    document.getElementById('a6-replay').addEventListener('click', () => {
      seekTo(0);
      playing = true;
      hudPlayBtn.textContent = '⏸ 暂停';
    });
    a6Cmd.addEventListener('click', () => {
      const cmd = 'dsh plugin --profile web add dsh-prism-style';
      navigator.clipboard?.writeText?.(cmd).catch(() => {});
      a6CmdCopy.textContent = '✓ 已复制';
      setTimeout(() => { a6CmdCopy.textContent = '复制命令'; }, 1800);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (ev) => {
      if (ev.key === ' ') {
        ev.preventDefault();
        togglePlay();
      } else if (ev.key === 'r' || ev.key === 'R') {
        seekTo(0);
        playing = true;
        hudPlayBtn.textContent = '⏸ 暂停';
      } else if (ev.key === 'f' || ev.key === 'F') {
        hudFullBtn.click();
      } else if (ev.key === 'm' || ev.key === 'M') {
        hudSoundBtn.click();
      } else if (ev.key >= '1' && ev.key <= '6') {
        const ch = CHAPTERS[Number(ev.key) - 1];
        if (ch) seekTo(ch.t + 0.05);
      } else if (ev.key === 'ArrowRight') {
        seekTo(currentT + 1.5);
      } else if (ev.key === 'ArrowLeft') {
        seekTo(currentT - 1.5);
      }
    });

    // Expose programmatic test/seek API for verification & recording
    window.__dshPrismPromo = {
      DURATION,
      CHAPTERS,
      seek: (sec) => seekTo(Number(sec) || 0),
      pause: () => { playing = false; hudPlayBtn.textContent = '▶ 播放'; },
      play: () => { playing = true; hudPlayBtn.textContent = '⏸ 暂停'; },
      getTime: () => currentT,
      isPlaying: () => playing,
    };

    renderAt(0);
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPromo, { once: true });
  } else {
    bootPromo();
  }
})();
