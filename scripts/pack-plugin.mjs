#!/usr/bin/env node
// Deterministic DeepSeek Harness (.tgz) Plugin Packager for dsh-prism-style.
// Verifies runtime outputs in lib/, runs `npm pack --pack-destination dist`, validates tarball entries,
// and prints SHA-256 & ready-to-paste `dsh plugin add` commands.

import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

const REQUIRED_ENTRIES = [
  'package/package.json',
  'package/cordis.patch.yml',
  'package/skin.json',
  'package/lib/client.js',
  'package/lib/host/index.js',
  'package/lib/prism-mark.svg',
  'package/locale/en.json',
  'package/locale/zh.json',
  'package/locale/zh-CN.yml',
  'package/locale/en-US.yml',
  'package/docs/DETAIL.md',
  'package/README.md',
  'package/LICENSE',
  'package/THIRD_PARTY_NOTICES.md',
];

const FORBIDDEN_PREFIXES = [
  'package/dist/',
  'package/preview/',
  'package/promo/',
  'package/components/',
  'package/test/',
  'package/scripts/',
  'package/docs/images/',
  'package/.github/',
];

function runStep(cmd, args, opts = {}) {
  const isWinCmd = process.platform === 'win32' && /\.(?:cmd|bat)$/i.test(cmd);
  const actualCmd = isWinCmd ? (process.env.ComSpec || 'cmd.exe') : cmd;
  const actualArgs = isWinCmd ? ['/d', '/s', '/c', cmd, ...args] : args;
  const res = spawnSync(actualCmd, actualArgs, {
    cwd: ROOT,
    encoding: 'utf8',
    shell: false,
    ...opts,
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    const detail = (res.stderr || res.stdout || '').trim();
    throw new Error(`${cmd} ${args.join(' ')} failed (exit ${res.status}): ${detail}`);
  }
  return (res.stdout || '').trim();
}

// 1. Validate prebuilt client bundle syntax before packing
const clientPath = path.join(ROOT, 'lib', 'client.js');
if (!fs.existsSync(clientPath)) {
  throw new Error('Missing lib/client.js');
}
new vm.Script(fs.readFileSync(clientPath, 'utf8'), { filename: 'lib/client.js' });

// 2. Clean previous tarballs and pack into dist/
fs.mkdirSync(DIST, { recursive: true });
for (const ent of fs.readdirSync(DIST)) {
  if (ent.startsWith(`${PKG.name}-`) && ent.endsWith('.tgz')) {
    fs.rmSync(path.join(DIST, ent), { force: true });
  }
}

const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const tmpCache = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-prism-npm-cache-'));
let packOut = '';
try {
  packOut = runStep(npmBin, ['pack', '--pack-destination', DIST], {
    env: { ...process.env, npm_config_cache: tmpCache },
  });
} finally {
  fs.rmSync(tmpCache, { recursive: true, force: true });
}
const tgzName = packOut.split(/\r?\n/).map((l) => l.trim()).filter((l) => l.endsWith('.tgz')).pop()
  || `${PKG.name}-${PKG.version}.tgz`;
const tgzPath = path.join(DIST, tgzName);
if (!fs.existsSync(tgzPath)) {
  throw new Error(`Expected packed tarball at ${tgzPath}, but it was not created.`);
}

// 3. Verify tarball entries via tar
const tarList = runStep('tar', ['-tzf', tgzPath])
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

const missing = REQUIRED_ENTRIES.filter((entry) => !tarList.includes(entry));
if (missing.length > 0) {
  throw new Error(`Tarball missing required DSH plugin files:\n  - ${missing.join('\n  - ')}`);
}
const leaked = tarList.filter((entry) => FORBIDDEN_PREFIXES.some((p) => entry.startsWith(p)));
if (leaked.length > 0) {
  throw new Error(`Tarball leaked non-runtime files:\n  - ${leaked.join('\n  - ')}`);
}

const buf = fs.readFileSync(tgzPath);
const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
const kb = (buf.length / 1024).toFixed(1);

console.log('');
console.log(`[dsh-prism-style pack] Ready: ${tgzPath}`);
console.log(`  Package : ${PKG.name}@${PKG.version}`);
console.log(`  Size    : ${kb} KB (${tarList.length} files)`);
console.log(`  SHA-256 : ${sha256}`);
console.log('');
console.log('Install directly into DeepSeek Harness:');
console.log(`  dsh plugin --profile web add "${tgzPath}"`);
console.log(`  # or via npx: npx @deepseek-ai/dsh plugin --profile web add "${tgzPath}"`);
console.log('  # then restart: dsh web (or restart DeepSeek Harness Desktop)');
