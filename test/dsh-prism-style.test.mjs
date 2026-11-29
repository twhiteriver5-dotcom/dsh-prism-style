import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');

test('DSH plugin manifest, cordis.patch.yml, skin.json, locales, and runtime files align', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.name, 'dsh-prism-style');
  assert.equal(pkg.dsh?.client?.platform, 'web');
  assert.equal(pkg.dsh?.client?.immediately, true);
  assert.equal(pkg.dsh?.bundle?.patch, './cordis.patch.yml');
  assert.equal(pkg.exports['.'], './lib/host/index.js');
  assert.equal(pkg.exports['./client'], './lib/client.js');
  assert.equal(pkg.exports['./icon'], './lib/prism-mark.svg');
  assert.equal(pkg.exports['./cordis.patch.yml'], './cordis.patch.yml');
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json');

  const patchYml = fs.readFileSync(path.join(ROOT, 'cordis.patch.yml'), 'utf8');
  assert.ok(patchYml.includes('ui-skin-prism-style'));
  assert.ok(patchYml.includes('dsh-prism-style'));

  const skin = JSON.parse(fs.readFileSync(path.join(ROOT, 'skin.json'), 'utf8'));
  assert.equal(skin.package, 'dsh-prism-style');
  assert.equal(skin.bodyAttr, 'data-dsh-prism-style');

  for (const rel of [
    'lib/client.js',
    'lib/host/index.js',
    'lib/prism-mark.svg',
    'locale/zh.json',
    'locale/en.json',
    'locale/zh-CN.yml',
    'locale/en-US.yml',
    'docs/DETAIL.md',
    'README.md',
    'LICENSE',
    'THIRD_PARTY_NOTICES.md',
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT, rel)), true, `Missing required file: ${rel}`);
  }
});

test('Compiled lib/client.js loads cleanly via DeepSeek Harness window.__ModuleLoader__ and includes all upgraded modules', () => {
  const clientSrc = fs.readFileSync(path.join(ROOT, 'lib', 'client.js'), 'utf8');
  let registered = null;
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(entry) {
          registered = entry;
        },
      },
    },
    console,
  };
  sandbox.globalThis = sandbox.window;
  vm.runInNewContext(clientSrc, sandbox, { filename: 'lib/client.js' });

  assert.ok(registered, 'Client bundle must invoke window.__ModuleLoader__.load');
  assert.equal(registered.id, 'dsh-prism-style');
  assert.equal(typeof registered.factory, 'function');

  const mod = registered.factory(() => ({}));
  assert.equal(mod.name, 'dsh-prism-style');
  assert.equal(typeof mod.apply, 'function');

  for (const marker of [
    'src/client/modules/composer-aura.js',
    'src/client/modules/stop-aura.mjs',
    'src/client/modules/history-menu.mjs',
    'src/client/modules/ink-fade.mjs',
    'src/client/modules/deepseek-boot-intro.js',
    'src/client/modules/brand-mark.mjs',
    'src/client/modules/host-bridge.mjs',
    'src/client/modules/effort-slider.mjs',
    'src/client/modules/dual-mascot-rig.mjs',
    'src/client/modules/ripple-core.mjs',
    'boot safety',
  ]) {
    assert.ok(clientSrc.includes(marker), `lib/client.js must contain ${marker}`);
  }
});

test('Zero unsafe DOM/eval APIs across client bundle, promotional animation, and standalone components', () => {
  const unsafeRe = /\.(?:innerHTML|outerHTML)\s*=|insertAdjacentHTML|\beval\s*\(|new\s+Function\s*\(/;
  const targets = [
    'lib/client.js',
    'promo/promo.js',
    'components/effort-slider/effort-slider.js',
    'components/boot-intro/boot-intro.js',
  ];
  for (const rel of targets) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.equal(unsafeRe.test(src), false, `Unsafe DOM/eval pattern found in ${rel}`);
    new vm.Script(src, { filename: rel });
  }
});

test('3D official DeepSeek Harness SVG icon is valid and inlined in lib/client.js', () => {
  const svg = fs.readFileSync(path.join(ROOT, 'lib', 'prism-mark.svg'), 'utf8');
  assert.ok(svg.includes('M48.8354 10.0479'), 'Icon must preserve official DeepSeek whale silhouette path');
  assert.ok(svg.includes('fill-rule="nonzero"'));
  assert.ok(svg.includes('tilePlinth') && svg.includes('whaleCrownGlow'));

  const clientSrc = fs.readFileSync(path.join(ROOT, 'lib', 'client.js'), 'utf8');
  assert.ok(clientSrc.includes('data:image/svg+xml;charset=utf-8,'));
});

test('Cordis host half exports apply(ctx), registers prefix route, enforces CSRF/SSRF, and persists config', async () => {
  const hostMod = await import(pathToFileURL(path.join(ROOT, 'lib', 'host', 'index.js')).href);
  assert.equal(hostMod.name, 'dsh-prism-style');
  assert.equal(typeof hostMod.apply, 'function');

  const registeredRoutes = [];
  let settingsConfigured = null;
  hostMod.apply({
    fiber: { id: 'test-fiber' },
    inject(deps, cb) {
      if (deps.includes('webServer')) {
        cb({
          webServer: {
            register: (route) => {
              registeredRoutes.push(route);
              return () => {};
            },
          },
          effect: (fn) => fn(),
        });
      }
      if (deps.includes('settings')) {
        cb({
          settings: { configure: (opts) => { settingsConfigured = opts; return () => {}; } },
          effect: (fn) => fn(),
        });
      }
    },
  });
  assert.equal(registeredRoutes.length, 1);
  assert.equal(registeredRoutes[0].kind, 'prefix');
  assert.equal(registeredRoutes[0].path, '/api/dsh-prism-style');
  assert.deepEqual(settingsConfigured, { auto: false });

  await assert.rejects(() => hostMod.verifyOutboundUrl('http://169.254.169.254/latest/meta-data', { skipDns: true }));
  await assert.rejects(() => hostMod.verifyOutboundUrl('https://10.0.0.1/v1', { skipDns: true }));
  const okLocal = await hostMod.verifyOutboundUrl('http://127.0.0.1:11434/v1', { skipDns: true });
  assert.equal(okLocal.ok, true);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-prism-style-test-'));
  try {
    const callApi = async (method, url, headers = {}, body = null) => {
      let status = 0;
      let payload = '';
      await hostMod.handleApiRequest(
        { method, url, headers: { host: '127.0.0.1:4173', ...headers }, body },
        { writeHead(s) { status = s; }, end(b) { payload = b; } },
        { dataDir: tmpDir }
      );
      return { status, data: JSON.parse(payload) };
    };

    assert.equal((await callApi('GET', '/api/dsh-prism-style/health')).status, 200);
    assert.equal((await callApi('GET', '/api/dsh-prism-style/config', { 'sec-fetch-site': 'cross-site' })).status, 403);
    assert.equal(
      (await callApi('GET', '/api/dsh-prism-style/health', { 'sec-fetch-site': 'cross-site', origin: 'dsh-app://app' })).status,
      200
    );

    const saved = await callApi('POST', '/api/dsh-prism-style/config', {}, { prefs: { palette: 'crystal', mascotMode: 'whale' } });
    assert.equal(saved.status, 200);
    assert.equal(saved.data.prefs.palette, 'crystal');
    assert.equal((await callApi('GET', '/api/dsh-prism-style/config')).data.prefs.palette, 'crystal');

    // /translate route and translation proxy were removed; verify it returns 404
    const removedTranslate = await callApi('POST', '/api/dsh-prism-style/translate', {}, { text: 'hello', engine: 'machine' });
    assert.equal(removedTranslate.status, 404);
    assert.equal(removedTranslate.data.error, 'NOT_FOUND');

    const hostSrc = fs.readFileSync(path.join(ROOT, 'lib', 'host', 'index.js'), 'utf8');
    assert.equal(hostSrc.includes('translateViaMachine'), false);
    assert.equal(hostSrc.includes("'/translate'"), false);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('Standalone Starry Effort Slider component exposes 22 golden-ratio particles and optics API', () => {
  const js = fs.readFileSync(path.join(ROOT, 'components', 'effort-slider', 'effort-slider.js'), 'utf8');
  const sb = { window: {} };
  vm.runInNewContext(js, sb);
  const api = sb.window.DeepSeekPrismEffortSlider;
  assert.equal(api.EFFORT_STAR_PARTICLES.length, 22);
  assert.equal(api.computeEffortSliderOptics(1).visibleStars, 22);
  assert.equal(api.computeEffortSliderOptics(0).visibleStars, 0);
});

test('Plugin packager produces a clean runtime-only .tgz tarball without dev/promo/screenshot leakage', () => {
  const pack = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'pack-plugin.mjs')], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  assert.equal(pack.status, 0, pack.stderr || pack.stdout);

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const tgzPath = path.join(ROOT, 'dist', `${pkg.name}-${pkg.version}.tgz`);
  assert.equal(fs.existsSync(tgzPath), true);

  const listing = spawnSync('tar', ['-tzf', tgzPath], { encoding: 'utf8' });
  assert.equal(listing.status, 0, listing.stderr);
  const files = listing.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  assert.ok(files.includes('package/lib/client.js'));
  assert.ok(files.includes('package/lib/host/index.js'));
  assert.ok(files.includes('package/docs/DETAIL.md'));
  assert.ok(files.includes('package/THIRD_PARTY_NOTICES.md'));
  for (const forbidden of ['package/promo/', 'package/preview/', 'package/components/', 'package/docs/images/', 'package/test/', 'package/.github/']) {
    assert.equal(files.some((f) => f.startsWith(forbidden)), false, `Tarball must not include ${forbidden}`);
  }
});
