/**
 * DeepSeek Prism — "Refraction Awakening" Standalone Optical Boot Intro (~1.35s)
 * Zero dependencies, zero innerHTML, GPU-composited CSS animations.
 *
 * Usage (Browser <script>):
 *   window.DeepSeekPrismBootIntro.playBootIntro({
 *     iconSrc: './prism-mark.svg',
 *     title: 'DeepSeek Prism',
 *     subtitle: '黑曜棱镜 · DEEPSEEK HARNESS',
 *     palette: 'obsidian', // 'obsidian' | 'warm' | 'crystal' | 'alabaster'
 *     oncePerSession: true,
 *     onHandoff: () => {},
 *     onDone: () => {},
 *   });
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DeepSeekPrismBootIntro = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window, function () {
  'use strict';

  var BOOT_INTRO_DURATION_MS = 1360;
  var BOOT_INTRO_HANDOFF_MS = 920;
  var DEFAULT_SESSION_KEY = 'dsh-prism-boot-intro.seen.v1';

  var DEFAULT_GLYPHS = [
    { text: '0x4D', x: 18, y: 34, delay: 90 },
    { text: 'R1::', x: 78, y: 30, delay: 140 },
    { text: 'λ.ds', x: 24, y: 66, delay: 180 },
    { text: 'prism', x: 74, y: 68, delay: 120 },
    { text: '0110', x: 12, y: 50, delay: 200 },
    { text: '>>_', x: 85, y: 50, delay: 160 },
  ];

  function prefersReducedMotion() {
    try {
      return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;
    } catch (_) {
      return false;
    }
  }

  function resolveThemeForPalette(palette, explicitTheme) {
    if (explicitTheme === 'dark' || explicitTheme === 'light') return explicitTheme;
    return palette === 'crystal' || palette === 'alabaster' ? 'light' : 'dark';
  }

  function playBootIntro(options) {
    var opts = options && typeof options === 'object' ? options : {};
    var force = Boolean(opts.force);
    var slow = Boolean(opts.slow);
    var oncePerSession = opts.oncePerSession === true;
    var sessionKey = typeof opts.sessionKey === 'string' && opts.sessionKey ? opts.sessionKey : DEFAULT_SESSION_KEY;

    if (typeof document === 'undefined' || !document.body) {
      return { active: false, skip: function () {}, dispose: function () {} };
    }

    if (!force) {
      if (opts.respectReducedMotion !== false && prefersReducedMotion()) {
        return { active: false, skip: function () {}, dispose: function () {} };
      }
      if (oncePerSession) {
        try {
          if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(sessionKey) === '1') {
            return { active: false, skip: function () {}, dispose: function () {} };
          }
        } catch (_) {}
      }
    }

    if (oncePerSession) {
      try {
        if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(sessionKey, '1');
      } catch (_) {}
    }

    var palette = opts.palette || document.documentElement.getAttribute('data-dsh-prism-palette') || 'obsidian';
    var theme = resolveThemeForPalette(palette, opts.theme);
    document.documentElement.setAttribute('data-dsh-prism-palette', palette);
    document.documentElement.setAttribute('data-dsh-prism-theme', theme);

    var prevList = document.querySelectorAll('.dp-boot-veil');
    for (var i = 0; i < prevList.length; i += 1) prevList[i].remove();

    var veil = document.createElement('div');
    veil.className = slow ? 'dp-boot-veil is-slow' : 'dp-boot-veil';
    veil.setAttribute('data-dp-boot-intro', '1');
    veil.setAttribute('aria-hidden', 'true');

    var auraBackdrop = document.createElement('div');
    auraBackdrop.className = 'dp-boot-aura';

    var glyphLayer = document.createElement('div');
    glyphLayer.className = 'dp-boot-glyphs';
    var glyphs = Array.isArray(opts.glyphs) ? opts.glyphs : DEFAULT_GLYPHS;
    for (var j = 0; j < glyphs.length; j += 1) {
      var g = glyphs[j];
      var span = document.createElement('span');
      span.className = 'dp-boot-glyph';
      span.textContent = String(g.text || '');
      span.style.left = Number(g.x || 0) + '%';
      span.style.top = Number(g.y || 0) + '%';
      span.style.animationDelay = (slow ? Number(g.delay || 0) * 2.4 : Number(g.delay || 0)) + 'ms';
      glyphLayer.appendChild(span);
    }

    var beam = document.createElement('div');
    beam.className = 'dp-boot-beam';

    var stage = document.createElement('div');
    stage.className = 'dp-boot-stage';

    var emblemWrap = document.createElement('div');
    emblemWrap.className = 'dp-boot-emblem-wrap';

    var causticHalo = document.createElement('div');
    causticHalo.className = 'dp-boot-caustic';

    var ring = document.createElement('div');
    ring.className = 'dp-boot-ring';

    var emblemBox = document.createElement('div');
    emblemBox.className = 'dp-boot-emblem';

    var iconSrc = typeof opts.iconSrc === 'string' && opts.iconSrc ? opts.iconSrc : './prism-mark.svg';
    var img = document.createElement('img');
    img.className = 'dp-boot-icon-img';
    img.src = iconSrc;
    img.alt = '';
    emblemBox.appendChild(img);

    var sheen = document.createElement('div');
    sheen.className = 'dp-boot-sheen';
    emblemBox.appendChild(sheen);

    emblemWrap.append(causticHalo, ring, emblemBox);

    var titleMask = document.createElement('div');
    titleMask.className = 'dp-boot-title-mask';
    var titleEl = document.createElement('div');
    titleEl.className = 'dp-boot-title';
    titleEl.textContent = typeof opts.title === 'string' ? opts.title : 'DeepSeek Prism';
    titleMask.appendChild(titleEl);

    var subEl = document.createElement('div');
    subEl.className = 'dp-boot-sub';
    subEl.textContent = typeof opts.subtitle === 'string' ? opts.subtitle : '黑曜棱镜 · DEEPSEEK HARNESS';

    var filament = document.createElement('div');
    filament.className = 'dp-boot-filament';
    var filamentBar = document.createElement('div');
    filamentBar.className = 'dp-boot-filament-bar';
    filament.appendChild(filamentBar);

    stage.append(emblemWrap, titleMask, subEl, filament);
    veil.append(auraBackdrop, glyphLayer, beam, stage);
    document.body.appendChild(veil);

    var finished = false;
    var handedOff = false;
    var handoffTimer = 0;
    var exitTimer = 0;

    function fireHandoff() {
      if (handedOff) return;
      handedOff = true;
      if (typeof opts.onHandoff === 'function') {
        try { opts.onHandoff(); } catch (_) {}
      }
    }

    function cleanup() {
      if (finished) return;
      finished = true;
      clearTimeout(handoffTimer);
      clearTimeout(exitTimer);
      veil.removeEventListener('pointerdown', onSkip);
      window.removeEventListener('keydown', onKeySkip);
      veil.remove();
      if (typeof opts.onDone === 'function') {
        try { opts.onDone(); } catch (_) {}
      }
    }

    function beginExit(fast) {
      if (finished) return;
      clearTimeout(handoffTimer);
      clearTimeout(exitTimer);
      fireHandoff();
      veil.classList.add(fast ? 'is-fast-exit' : 'is-exiting');
      exitTimer = setTimeout(cleanup, fast ? 190 : 440);
    }

    function onSkip() {
      beginExit(true);
    }

    function onKeySkip(ev) {
      if (ev.key === 'Escape' || ev.key === ' ' || ev.key === 'Enter') {
        beginExit(true);
      }
    }

    veil.addEventListener('pointerdown', onSkip, { once: true });
    window.addEventListener('keydown', onKeySkip);

    var handoffMs = Number.isFinite(opts.handoffMs)
      ? Math.max(0, opts.handoffMs)
      : (slow ? 2450 : BOOT_INTRO_HANDOFF_MS);
    handoffTimer = setTimeout(function () { beginExit(false); }, handoffMs);

    return {
      get active() { return !finished; },
      skip: function () { beginExit(true); },
      dispose: cleanup,
    };
  }

  return {
    BOOT_INTRO_DURATION_MS: BOOT_INTRO_DURATION_MS,
    BOOT_INTRO_HANDOFF_MS: BOOT_INTRO_HANDOFF_MS,
    DEFAULT_GLYPHS: DEFAULT_GLYPHS,
    playBootIntro: playBootIntro,
  };
});
