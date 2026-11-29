/**
 * DeepSeek Prism — Starry Cosmic Pill Reasoning Effort Slider (Standalone)
 * Zero dependencies · Zero innerHTML · Works via <script> global or CommonJS require().
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DeepSeekPrismEffortSlider = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  var KNOB_RADIUS = 14;
  var PARTICLE_COUNT = 22;
  var SF_MEAN = 1.5;
  var SF_SPR = 0.08;
  var STARFIELD_MIN = 0.5;
  var GOLDEN_RATIO = 0.6180339887498949;
  var MAX_SPEED_FACTOR = 2;
  var RM_SLOW = 2.6;

  var MOTION_FAST = Object.freeze({ accel: 46, decel: 60, maxSpeed: 6.2, snapEps: 0.002, velEps: 0.025 });
  var MOTION_FULL = Object.freeze({ accel: 28, decel: 38, maxSpeed: 4.4, snapEps: 0.0018, velEps: 0.02 });

  var TONE_PAL = Object.freeze({
    mono: ['#71717a', '#a1a1aa', '#d4d4d8', ''],
    amber: ['#b45309', '#d97706', '#f59e0b', '#f59e0b'],
    iris: ['#6d28d9', '#8b5cf6', '#a855f7', '#a78bfa'],
    cobalt: ['#1d4ed8', '#2563eb', '#0284c7', '#38bdf8'],
  });

  var DEFAULT_EFFORT_LEVELS = Object.freeze([
    Object.freeze({ id: 'off', label: 'Off' }),
    Object.freeze({ id: 'low', label: 'Low' }),
    Object.freeze({ id: 'medium', label: 'Medium' }),
    Object.freeze({ id: 'high', label: 'High' }),
    Object.freeze({ id: 'r1-max', label: 'Extra' }),
  ]);

  function clamp01(v) {
    var n = Number(v);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return n >= 1 ? 1 : n;
  }

  function clampAbs(v, limit) {
    var m = Math.max(0, Number(limit) || 0);
    var n = Number(v) || 0;
    return n > m ? m : n < -m ? -m : n;
  }

  function starHash01(index, salt) {
    var value = ((index + 1) * (salt || 1) * 2654435761) % 4294967296;
    return ((value >>> 8) % 1000) / 1000;
  }

  function parseHexRgb(hex) {
    var n = parseInt(String(hex || '').replace(/^#/, ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mixHex(hexA, hexB, t) {
    var k = clamp01(t);
    var a = parseHexRgb(hexA);
    var b = parseHexRgb(hexB);
    var m = function (i) { return Math.round(a[i] + (b[i] - a[i]) * k); };
    return '#' + ((1 << 24) | (m(0) << 16) | (m(1) << 8) | m(2)).toString(16).slice(1);
  }

  // 22 deterministic golden-ratio starfield particles sweeping right-to-left
  var EFFORT_STAR_PARTICLES = (function () {
    var count = PARTICLE_COUNT;
    var out = [];
    var byPhase = [];
    var i;
    for (i = 0; i < count; i += 1) {
      var b = STARFIELD_MIN + (1 - STARFIELD_MIN) * starHash01(i, 61);
      out.push({
        id: i,
        y: 0,
        phase: ((i + 1) * GOLDEN_RATIO) % 1,
        threshold: i / count,
        brightness: Math.round(b * 1000) / 1000,
      });
      byPhase.push(i);
    }
    byPhase.sort(function (a, b) { return out[a].phase - out[b].phase; });
    var slots = [10, 21, 1, 8, 19, 6, 17, 4, 15, 2, 13, 20, 0, 11, 18, 9, 16, 7, 14, 5, 12, 3];
    for (var r = 0; r < count; r += 1) {
      out[byPhase[r]].y = Math.round((8 + (slots[r] / (count - 1)) * 84) * 100) / 100;
    }
    for (i = 0; i < count; i += 1) Object.freeze(out[i]);
    return Object.freeze(out);
  })();

  function normalizeLevels(raw) {
    if (!Array.isArray(raw) || raw.length < 2) return DEFAULT_EFFORT_LEVELS.slice();
    return raw.map(function (item, idx) {
      if (typeof item === 'string') return { id: item, label: item };
      if (item && typeof item === 'object') {
        var id = String(item.id != null ? item.id : idx);
        var label = String(item.label != null ? item.label : id);
        return { id: id, label: label };
      }
      return { id: String(idx), label: String(idx) };
    });
  }

  function isOffLevel(level) {
    var raw = typeof level === 'object' && level ? (level.id || level.label || '') : String(level || '');
    return /^(?:off|none|disabled|0|关闭|关|不推理|无)$/.test(raw.trim().toLowerCase());
  }

  function pctFromIndex(idx, count) {
    var n = Number(count) || 0;
    return n <= 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round(Number(idx) || 0))) / (n - 1);
  }

  function indexFromPct(pct, count) {
    var n = Number(count) || 0;
    return n <= 1 ? 0 : Math.max(0, Math.min(n - 1, Math.round(clamp01(pct) * (n - 1))));
  }

  function detentTargetIndex(currentIndex, ptrPct, count) {
    var n = Number(count) || 0;
    var p = clamp01(ptrPct);
    if (n <= 1) return 0;
    if (typeof currentIndex !== 'number' || currentIndex < 0 || currentIndex >= n) {
      return indexFromPct(p, n);
    }
    var step = 1 / (n - 1);
    var idx = currentIndex;
    if (p >= idx * step) {
      while (idx < n - 1 && p >= (idx + 1 / 3) * step - 1e-9) idx += 1;
    } else {
      while (idx > 0 && p <= (idx - 1 / 3) * step + 1e-9) idx -= 1;
    }
    return idx;
  }

  function knobOffsetOf(pct, radiusPx) {
    var p = clamp01(pct);
    var r = typeof radiusPx === 'number' && Number.isFinite(radiusPx) ? radiusPx : KNOB_RADIUS;
    return 'calc(' + r + 'px + (100% - ' + (r * 2) + 'px) * ' + p + ')';
  }

  function energyStopsFor(levels) {
    var n = Array.isArray(levels) ? levels.length : 0;
    if (n <= 1) return { start: 0, end: 0.5, hasOffFirst: false };
    var hasOffFirst = isOffLevel(levels[0]);
    var start = hasOffFirst ? 1 / (n - 1) : 0;
    var end = (start + 1) / 2;
    return { start: start, end: end, hasOffFirst: hasOffFirst };
  }

  function energyForPct(pct, startOverride) {
    var p = clamp01(pct);
    var start = typeof startOverride === 'number' && Number.isFinite(startOverride) ? clamp01(startOverride) : 0.25;
    if (p <= start || start >= 1) return 0;
    return clamp01((p - start) / (1 - start));
  }

  function speedFor(pct, startOverride) {
    var e = energyForPct(pct, startOverride);
    return Math.min(MAX_SPEED_FACTOR, Math.max(0.35, 2 * e));
  }

  function starDurationFor(idx, speedFactor) {
    var speed = Math.min(
      MAX_SPEED_FACTOR,
      Math.max(0.35, typeof speedFactor === 'number' && Number.isFinite(speedFactor) ? speedFactor : MAX_SPEED_FACTOR)
    );
    return ((SF_MEAN * MAX_SPEED_FACTOR) / speed) * (1 - SF_SPR + 2 * SF_SPR * starHash01(idx, 29));
  }

  function starDelayFor(idx, duration) {
    var p = EFFORT_STAR_PARTICLES[idx];
    var ph = p && typeof p.phase === 'number' ? p.phase : 0;
    var dur = typeof duration === 'number' && duration > 0 ? duration : starDurationFor(idx, MAX_SPEED_FACTOR);
    return -((ph + starHash01(idx, 53) * 0.03) % 1) * dur;
  }

  function starLayerOpacityFor(energy) {
    var e = clamp01(energy);
    return e <= 0 ? 0 : Math.round((0.6 + 0.4 * e) * 1000) / 1000;
  }

  function resolveTone(accentTone) {
    if (accentTone === 'mono' || accentTone === 'amber' || accentTone === 'iris' || accentTone === 'cobalt') {
      return accentTone;
    }
    return 'follow';
  }

  function fillColorFor(pct, start, end, accentTone) {
    var p = clamp01(pct);
    var tone = resolveTone(accentTone);
    var tp = TONE_PAL[tone] || ['#4d93f8', '#9333ea', '#4c1d95'];
    if (p <= start + 1e-6) return tp[0];
    if (p <= end + 1e-6) return mixHex(tp[0], tp[1], (p - start) / Math.max(1e-6, end - start));
    return mixHex(tp[1], tp[2], (p - end) / Math.max(1e-6, 1 - end));
  }

  function fillBackgroundFor(pct, start, end, accentTone) {
    var p = clamp01(pct);
    var tone = resolveTone(accentTone);
    if (tone === 'mono') {
      return p <= 0.05
        ? 'rgba(161, 161, 170, 0.22)'
        : 'linear-gradient(90deg, rgba(113, 113, 122, 0.45) 0%, ' + fillColorFor(p, start, end, 'mono') + ' 100%)';
    }
    if (TONE_PAL[tone]) {
      return 'linear-gradient(90deg, ' + TONE_PAL[tone][0] + ' 0%, ' + fillColorFor(p, start, end, tone) + ' 100%)';
    }
    if (p <= start + 1e-6) return '#4d93f8';
    var ec = fillColorFor(p, start, end, 'follow');
    var sb = start > 0 ? Math.round((start / p) * 100) : 0;
    var pre = 'linear-gradient(90deg, #4d93f8 0%,' + (sb > 0 ? ' #4d93f8 ' + sb + '%,' : '');
    return p <= end + 1e-6
      ? pre + ' ' + ec + ' 100%)'
      : pre + ' #9333ea ' + Math.round((end / p) * 100) + '%, ' + ec + ' 100%)';
  }

  function valueColorFor(level, idx, count, isMax, hasOffFirst, accentTone) {
    if (isOffLevel(level) || count <= 1) return '';
    var tone = resolveTone(accentTone);
    if (tone === 'mono') return '';
    var tp = TONE_PAL[tone];
    var lo = tp ? tp[1] : '#4d93f8';
    var hi = tp ? tp[3] : '#8b5cf6';
    if (isMax || idx === count - 1) return hi;
    var first = hasOffFirst ? 1 : 0;
    if (!tp && idx <= first) return lo;
    return mixHex(lo, hi, clamp01((idx - first) / Math.max(1, count - 1 - first)));
  }

  function motionSettled(state, cfg) {
    return Math.abs(state.target - state.x) <= cfg.snapEps && Math.abs(state.v) <= cfg.velEps;
  }

  function motionStep(state, dtSeconds, cfg) {
    var dt = Number(dtSeconds);
    if (!Number.isFinite(dt) || dt <= 0) return;
    if (dt > 0.05) dt = 0.05;
    var target = clamp01(state.target);
    var x = clamp01(state.x);
    var v = Number(state.v) || 0;
    var diff = target - x;
    var dist = Math.abs(diff);
    if (dist <= cfg.snapEps && Math.abs(v) <= cfg.velEps) {
      state.x = target;
      state.v = 0;
      state.a = 0;
      return;
    }
    var dir = diff >= 0 ? 1 : -1;
    var a = v * dir >= 0 && (v * v) / (2 * cfg.decel) >= dist ? -dir * cfg.decel : dir * cfg.accel;
    var nextV = clampAbs(v + a * dt, cfg.maxSpeed);
    var nextX = x + nextV * dt;
    if ((target - x) * (target - nextX) <= 0 && Math.abs(nextV) <= cfg.maxSpeed) {
      state.x = target;
      state.v = 0;
      state.a = 0;
      return;
    }
    state.a = a;
    if (nextX <= 0) {
      state.x = 0;
      state.v = Math.max(0, nextV);
    } else if (nextX >= 1) {
      state.x = 1;
      state.v = Math.min(0, nextV);
    } else {
      state.x = nextX;
      state.v = nextV;
    }
  }

  function computeEffortSliderOptics(pct, accentTone, levels) {
    var list = normalizeLevels(levels);
    var stops = energyStopsFor(list);
    var p = clamp01(pct);
    var energy = energyForPct(p, stops.start);
    return {
      pct: p,
      energy: Math.round(energy * 1000) / 1000,
      starOpacity: starLayerOpacityFor(energy),
      visibleStars: Math.round(energy * EFFORT_STAR_PARTICLES.length),
      speedFactor: speedFor(p, stops.start),
      fillCss: knobOffsetOf(p, KNOB_RADIUS),
      fillBg: fillBackgroundFor(p, stops.start, stops.end, accentTone || 'follow'),
      energyStart: stops.start,
      energyEnd: stops.end,
      hasOffFirst: stops.hasOffFirst,
    };
  }

  function mountEffortSlider(container, options) {
    if (!container || typeof document === 'undefined') {
      throw new Error('mountEffortSlider requires a mounted DOM container element.');
    }
    var opts = options && typeof options === 'object' ? options : {};
    var levels = normalizeLevels(opts.levels);
    var count = levels.length;
    var stops = energyStopsFor(levels);

    var state = {
      title: typeof opts.title === 'string' && opts.title ? opts.title : '推理等级',
      theme: opts.theme === 'light' ? 'light' : 'dark',
      accentTone: resolveTone(opts.accentTone || 'follow'),
      motion: opts.motion === 'off' || opts.motion === 'full' || opts.motion === 'subtle' ? opts.motion : 'fast',
      index: count - 1,
    };

    function resolveLevelIndex(val) {
      if (typeof val === 'number' && Number.isFinite(val)) {
        return Math.max(0, Math.min(count - 1, Math.round(val)));
      }
      var s = String(val == null ? '' : val).trim().toLowerCase();
      for (var i = 0; i < count; i += 1) {
        if (levels[i].id.toLowerCase() === s || levels[i].label.toLowerCase() === s) return i;
      }
      return -1;
    }

    if (opts.value !== undefined) {
      var initIdx = resolveLevelIndex(opts.value);
      if (initIdx >= 0) state.index = initIdx;
    }

    var card = document.createElement('div');
    card.className = 'dp-effort-card';
    card.setAttribute('data-ces-effort-row', 'true');
    card.setAttribute('data-theme', state.theme);
    if (typeof opts.width === 'string' && opts.width) {
      card.style.width = opts.width;
    }

    var head = document.createElement('div');
    head.className = 'dp-effort-head';
    var titleEl = document.createElement('span');
    titleEl.className = 'dp-effort-title';
    var valueEl = document.createElement('span');
    valueEl.className = 'dp-effort-value';
    head.appendChild(titleEl);
    head.appendChild(valueEl);

    var rootEl = document.createElement('div');
    rootEl.className = 'dp-effort-root';
    rootEl.setAttribute('role', 'slider');
    rootEl.setAttribute('aria-valuemin', '0');
    rootEl.setAttribute('aria-valuemax', String(count - 1));
    rootEl.tabIndex = 0;

    var track = document.createElement('div');
    track.className = 'dp-effort-track';

    var fillEl = document.createElement('div');
    fillEl.className = 'dp-effort-fill';

    var energyEl = document.createElement('div');
    energyEl.className = 'dp-effort-energy';
    var sweepEl = document.createElement('div');
    sweepEl.className = 'dp-effort-energy-sweep';
    energyEl.appendChild(sweepEl);

    var starsEl = document.createElement('div');
    starsEl.className = 'dp-effort-stars';
    var starNodes = EFFORT_STAR_PARTICLES.map(function (pt) {
      var row = document.createElement('div');
      row.className = 'dp-effort-star';
      row.style.top = pt.y + '%';
      var dot = document.createElement('span');
      dot.className = 'dp-effort-star-dot';
      dot.style.setProperty('--dp-ces-b', String(pt.brightness));
      row.appendChild(dot);
      starsEl.appendChild(row);
      return { el: row, particle: pt };
    });

    var ticksEl = document.createElement('div');
    ticksEl.className = 'dp-effort-ticks';
    var tickNodes = levels.map(function (_, i) {
      var tick = document.createElement('span');
      tick.className = 'dp-effort-tick';
      var tp = pctFromIndex(i, count);
      tick.style.left = knobOffsetOf(tp, KNOB_RADIUS);
      ticksEl.appendChild(tick);
      return { el: tick, pct: tp };
    });

    var knobEl = document.createElement('div');
    knobEl.className = 'dp-effort-knob';

    track.appendChild(fillEl);
    track.appendChild(energyEl);
    track.appendChild(starsEl);
    track.appendChild(ticksEl);
    track.appendChild(knobEl);
    rootEl.appendChild(track);
    card.appendChild(head);
    card.appendChild(rootEl);
    container.appendChild(card);

    var disposed = false;
    var dragging = false;
    var detentIndex = state.index;
    var lastLabel = '';
    var lastEnergy = -1;
    var lastSlowdown = -1;
    var lastFillCss = '';
    var lastFillBg = '';
    var knobTransformActive = false;
    var dragTrackRect = null;
    var rafId = 0;
    var lastFrameMs = 0;
    var riseTimer = 0;
    var riseRaf = 0;
    var glowTimer = 0;
    var glowRaf = 0;

    var initPct = pctFromIndex(state.index, count);
    var motion = { x: initPct, v: 0, a: 0, target: initPct };

    function nowMs() {
      return typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
    }

    function clearAnimTimers() {
      if (riseTimer) { clearTimeout(riseTimer); riseTimer = 0; }
      if (riseRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(riseRaf); riseRaf = 0; }
      if (glowTimer) { clearTimeout(glowTimer); glowTimer = 0; }
      if (glowRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(glowRaf); glowRaf = 0; }
    }

    function triggerValueRise() {
      if (disposed || state.motion === 'off') return;
      if (riseTimer) { clearTimeout(riseTimer); riseTimer = 0; }
      if (riseRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(riseRaf); riseRaf = 0; }
      var had = valueEl.classList.contains('dp-ces-text-rise');
      valueEl.classList.remove('dp-ces-text-rise');
      var run = function () {
        riseRaf = 0;
        if (disposed) return;
        valueEl.classList.add('dp-ces-text-rise');
        riseTimer = setTimeout(function () {
          riseTimer = 0;
          valueEl.classList.remove('dp-ces-text-rise');
        }, 260);
      };
      if (had && typeof requestAnimationFrame === 'function') riseRaf = requestAnimationFrame(run);
      else run();
    }

    function triggerMaxGlow() {
      if (disposed || state.motion === 'off') return;
      if (glowTimer) { clearTimeout(glowTimer); glowTimer = 0; }
      if (glowRaf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(glowRaf); glowRaf = 0; }
      var had = valueEl.classList.contains('is-glowing');
      valueEl.classList.remove('is-glowing');
      valueEl.style.setProperty('--dp-ces-glow-color', 'rgba(168, 85, 247, 0.9)');
      var run = function () {
        glowRaf = 0;
        if (disposed) return;
        valueEl.classList.add('is-glowing');
        glowTimer = setTimeout(function () {
          glowTimer = 0;
          valueEl.classList.remove('is-glowing');
        }, 450);
      };
      if (had && typeof requestAnimationFrame === 'function') glowRaf = requestAnimationFrame(run);
      else run();
    }

    function applyVisual(effectivePct, showIdx) {
      var clampedPct = clamp01(effectivePct);
      var safeIdx = Math.max(0, Math.min(count - 1, showIdx));
      var item = levels[safeIdx];
      var isMax = safeIdx === count - 1 && !isOffLevel(item);
      var motionOff = state.motion === 'off';

      card.setAttribute('data-theme', state.theme);
      titleEl.textContent = state.title;
      rootEl.setAttribute('aria-label', state.title);
      rootEl.setAttribute('aria-valuenow', String(safeIdx));
      rootEl.setAttribute('aria-valuetext', item.label);

      if (isMax) card.setAttribute('data-ces-max', 'true');
      else card.removeAttribute('data-ces-max');

      if (item.label !== lastLabel) {
        var hadPrev = Boolean(lastLabel);
        lastLabel = item.label;
        valueEl.textContent = item.label;
        if (hadPrev) triggerValueRise();
      }
      var vColor = valueColorFor(item, safeIdx, count, isMax, stops.hasOffFirst, state.accentTone);
      if (valueEl.style.color !== vColor) valueEl.style.color = vColor;

      var optics = computeEffortSliderOptics(clampedPct, state.accentTone, levels);
      if (optics.fillCss !== lastFillCss) {
        lastFillCss = optics.fillCss;
        track.style.setProperty('--dp-ces-fill', optics.fillCss);
        fillEl.style.setProperty('--dp-ces-fill', optics.fillCss);
        energyEl.style.setProperty('--dp-ces-fill', optics.fillCss);
        starsEl.style.setProperty('--dp-ces-fill', optics.fillCss);
        knobEl.style.setProperty('--dp-ces-fill', optics.fillCss);
      }
      if (optics.fillBg !== lastFillBg) {
        lastFillBg = optics.fillBg;
        track.style.setProperty('--dp-ces-fill-bg', optics.fillBg);
      }

      var kW = dragging ? (track.clientWidth || (dragTrackRect && dragTrackRect.width) || 0) : 0;
      if (kW > 0) {
        if (!knobTransformActive) {
          knobEl.style.left = '0px';
          knobTransformActive = true;
        }
        knobEl.style.transform = 'translate3d(' + (KNOB_RADIUS + (kW - KNOB_RADIUS * 2) * clampedPct).toFixed(1) + 'px, 0, 0)';
      } else if (knobTransformActive) {
        knobEl.style.left = '';
        knobEl.style.transform = '';
        knobTransformActive = false;
      }

      var energy = optics.energy;
      var slowdown = state.motion === 'subtle' ? RM_SLOW : 1;
      rootEl.setAttribute('data-motion-paused', motionOff ? '1' : '0');
      if (Math.abs(energy - lastEnergy) > 1e-5 || slowdown !== lastSlowdown) {
        lastEnergy = energy;
        lastSlowdown = slowdown;
        rootEl.setAttribute('data-energy', energy > 0 ? '1' : '0');
        var eStr = String(energy);
        rootEl.style.setProperty('--dp-ces-energy', eStr);
        track.style.setProperty('--dp-ces-energy', eStr);
        energyEl.style.setProperty('--dp-ces-energy', eStr);

        var slo = String(optics.starOpacity);
        track.style.setProperty('--dp-ces-star-opacity', slo);
        starsEl.style.setProperty('--dp-ces-star-opacity', slo);
        starsEl.style.opacity = slo;
        starsEl.setAttribute('data-count', String(optics.visibleStars));

        for (var i = 0; i < starNodes.length; i += 1) {
          var st = starNodes[i].el.style;
          var dur = starDurationFor(i, optics.speedFactor) * slowdown;
          st.display = i < optics.visibleStars ? '' : 'none';
          st.animationDuration = dur.toFixed(3) + 's';
          st.animationDelay = starDelayFor(i, dur).toFixed(3) + 's';
        }
      }

      for (var j = 0; j < tickNodes.length; j += 1) {
        var node = tickNodes[j];
        var nextCls = clampedPct + 1e-4 >= node.pct ? 'dp-effort-tick is-on' : 'dp-effort-tick';
        if (node.el.className !== nextCls) node.el.className = nextCls;
      }
    }

    function stopFrames() {
      if (rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      rafId = 0;
      lastFrameMs = 0;
    }

    function getMotionCfg() {
      return state.motion === 'full' ? MOTION_FULL : MOTION_FAST;
    }

    function stepFrame(ts) {
      rafId = 0;
      if (disposed || dragging) return;
      var cfg = getMotionCfg();
      var now = typeof ts === 'number' && ts > 0 ? ts : nowMs();
      var dt = lastFrameMs > 0 ? (now - lastFrameMs) / 1000 : 1 / 60;
      lastFrameMs = now;
      motionStep(motion, dt, cfg);
      applyVisual(motion.x, state.index);
      if (!motionSettled(motion, cfg) && typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(stepFrame);
      } else {
        motion.x = clamp01(motion.target);
        motion.v = 0;
        motion.a = 0;
        applyVisual(motion.x, state.index);
      }
    }

    function settleToIndex(targetIdx, immediate) {
      var tgt = pctFromIndex(targetIdx, count);
      motion.target = tgt;
      if (immediate || state.motion === 'off' || typeof requestAnimationFrame !== 'function') {
        stopFrames();
        motion.x = tgt;
        motion.v = 0;
        motion.a = 0;
        applyVisual(tgt, targetIdx);
        return;
      }
      applyVisual(motion.x, targetIdx);
      if (!rafId) {
        lastFrameMs = 0;
        rafId = requestAnimationFrame(stepFrame);
      }
    }

    function commitIndex(targetIdx, silent) {
      var safeIdx = Math.max(0, Math.min(count - 1, targetIdx));
      var prevIdx = state.index;
      var becameMax = safeIdx === count - 1 && prevIdx !== count - 1 && !isOffLevel(levels[safeIdx]);
      state.index = safeIdx;
      detentIndex = safeIdx;
      if (becameMax) triggerMaxGlow();
      if (!silent && safeIdx !== prevIdx && typeof opts.onChange === 'function') {
        opts.onChange(levels[safeIdx], safeIdx);
      }
    }

    function pctAtClientX(clientX) {
      var rect = dragTrackRect && dragTrackRect.width > 0 ? dragTrackRect : track.getBoundingClientRect();
      if (!rect || rect.width <= 0) return pctFromIndex(state.index, count);
      return clamp01((clientX - rect.left - KNOB_RADIUS) / Math.max(1, rect.width - KNOB_RADIUS * 2));
    }

    function onDown(ev) {
      if (ev.button && ev.button !== 0) return;
      ev.preventDefault();
      ev.stopPropagation();
      dragging = true;
      stopFrames();
      dragTrackRect = track.getBoundingClientRect();
      detentIndex = state.index;
      if (track.setPointerCapture) {
        try { track.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      var ptrPct = pctAtClientX(ev.clientX);
      var nextIdx = indexFromPct(ptrPct, count);
      detentIndex = nextIdx;
      motion.x = ptrPct;
      motion.target = ptrPct;
      motion.v = 0;
      motion.a = 0;
      applyVisual(ptrPct, nextIdx);
      if (typeof opts.onPreview === 'function') opts.onPreview(levels[nextIdx], nextIdx);
    }

    function onMove(ev) {
      if (!dragging) return;
      ev.stopPropagation();
      var ptrPct = pctAtClientX(ev.clientX);
      var nextIdx = detentTargetIndex(detentIndex, ptrPct, count);
      if (nextIdx !== detentIndex) {
        detentIndex = nextIdx;
        if (nextIdx === count - 1 && !isOffLevel(levels[nextIdx])) triggerMaxGlow();
        if (typeof opts.onPreview === 'function') opts.onPreview(levels[nextIdx], nextIdx);
      }
      motion.x = ptrPct;
      motion.target = ptrPct;
      motion.v = 0;
      motion.a = 0;
      applyVisual(ptrPct, nextIdx);
    }

    function onUp(ev) {
      if (!dragging) return;
      ev.stopPropagation();
      var finalPct = typeof ev.clientX === 'number' ? pctAtClientX(ev.clientX) : motion.x;
      var finalIdx = detentTargetIndex(detentIndex, finalPct, count);
      dragging = false;
      dragTrackRect = null;
      if (track.releasePointerCapture) {
        try { track.releasePointerCapture(ev.pointerId); } catch (e) {}
      }
      motion.x = finalPct;
      motion.v = 0;
      motion.a = 0;
      commitIndex(finalIdx, false);
      settleToIndex(finalIdx, false);
    }

    function onKeyDown(ev) {
      var nextIdx = null;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp') nextIdx = Math.min(count - 1, state.index + 1);
      else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown') nextIdx = Math.max(0, state.index - 1);
      else if (ev.key === 'Home') nextIdx = 0;
      else if (ev.key === 'End') nextIdx = count - 1;
      else return;
      ev.preventDefault();
      ev.stopPropagation();
      commitIndex(nextIdx, false);
      settleToIndex(nextIdx, false);
    }

    track.addEventListener('pointerdown', onDown);
    track.addEventListener('pointermove', onMove);
    track.addEventListener('pointerup', onUp);
    track.addEventListener('pointercancel', onUp);
    rootEl.addEventListener('keydown', onKeyDown);

    applyVisual(initPct, state.index);

    return {
      el: card,
      getValue: function () {
        return { index: state.index, id: levels[state.index].id, label: levels[state.index].label };
      },
      setValue: function (val, silent) {
        var idx = resolveLevelIndex(val);
        if (idx < 0) return;
        commitIndex(idx, Boolean(silent));
        settleToIndex(idx, false);
      },
      setTheme: function (theme) {
        state.theme = theme === 'light' ? 'light' : 'dark';
        applyVisual(motion.x, state.index);
      },
      setAccentTone: function (tone) {
        state.accentTone = resolveTone(tone);
        lastFillBg = '';
        applyVisual(motion.x, state.index);
      },
      setMotion: function (mode) {
        state.motion = mode === 'off' || mode === 'full' || mode === 'subtle' ? mode : 'fast';
        lastSlowdown = -1;
        applyVisual(motion.x, state.index);
      },
      setTitle: function (text) {
        if (typeof text === 'string' && text) {
          state.title = text;
          applyVisual(motion.x, state.index);
        }
      },
      dispose: function () {
        disposed = true;
        stopFrames();
        clearAnimTimers();
        track.removeEventListener('pointerdown', onDown);
        track.removeEventListener('pointermove', onMove);
        track.removeEventListener('pointerup', onUp);
        track.removeEventListener('pointercancel', onUp);
        rootEl.removeEventListener('keydown', onKeyDown);
        if (card.parentNode) card.parentNode.removeChild(card);
      },
    };
  }

  return {
    DEFAULT_EFFORT_LEVELS: DEFAULT_EFFORT_LEVELS,
    EFFORT_STAR_PARTICLES: EFFORT_STAR_PARTICLES,
    computeEffortSliderOptics: computeEffortSliderOptics,
    mountEffortSlider: mountEffortSlider,
  };
});
