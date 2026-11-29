#!/usr/bin/env node
// One-command DeepSeek Harness (dsh) installer / uninstaller for dsh-prism-style.
// Usage:
//   node scripts/install-dsh.mjs                  # pack .tgz and install into --profile web
//   node scripts/install-dsh.mjs --profile web    # target a specific DSH profile
//   node scripts/install-dsh.mjs --link           # link local directory (dev mode)
//   node scripts/install-dsh.mjs --npx            # run via `npx @deepseek-ai/dsh`
//   node scripts/install-dsh.mjs --uninstall      # remove from target DSH profile
//   node scripts/install-dsh.mjs --dry-run        # show commands without executing

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

function parseArgs(argv) {
  const opts = {
    profile: 'web',
    link: false,
    uninstall: false,
    useNpx: false,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--profile' && argv[i + 1]) {
      opts.profile = argv[++i];
    } else if (a.startsWith('--profile=')) {
      opts.profile = a.slice('--profile='.length);
    } else if (a === '--link') {
      opts.link = true;
    } else if (a === '--uninstall' || a === '--remove') {
      opts.uninstall = true;
    } else if (a === '--npx') {
      opts.useNpx = true;
    } else if (a === '--dry-run') {
      opts.dryRun = true;
    }
  }
  return opts;
}

function findDshBinary() {
  const probe = process.platform === 'win32'
    ? spawnSync('where', ['dsh'], { encoding: 'utf8' })
    : spawnSync('which', ['dsh'], { encoding: 'utf8' });
  if (probe.status === 0 && probe.stdout) {
    const first = probe.stdout.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
    if (first) return first;
  }
  return null;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const tgzPath = path.join(ROOT, 'dist', `${PKG.name}-${PKG.version}.tgz`);

  if (!opts.uninstall && !opts.link) {
    const packRes = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'pack-plugin.mjs')], {
      cwd: ROOT,
      stdio: 'inherit',
    });
    if (packRes.status !== 0) process.exit(packRes.status || 1);
  }

  const targetSpec = opts.link ? `link:${ROOT}` : tgzPath;
  const subArgs = opts.uninstall
    ? ['plugin', '--profile', opts.profile, 'remove', PKG.name]
    : ['plugin', '--profile', opts.profile, 'add', targetSpec];

  const dshBin = opts.useNpx ? null : findDshBinary();
  const dshHome = process.env.DSH_HOME && process.env.DSH_HOME.trim()
    ? path.resolve(process.env.DSH_HOME.trim())
    : path.join(os.homedir(), '.dsh');
  const profileDir = path.join(dshHome, 'profiles', opts.profile);

  if (opts.dryRun) {
    const runner = dshBin || (opts.useNpx ? 'npx @deepseek-ai/dsh' : 'dsh');
    console.log(`[dry-run] Profile dir : ${profileDir} (${fs.existsSync(profileDir) ? 'exists' : 'not yet initialized'})`);
    console.log(`[dry-run] Command     : ${runner} ${subArgs.map((s) => (/\s/.test(s) ? `"${s}"` : s)).join(' ')}`);
    return;
  }

  if (dshBin || opts.useNpx) {
    const cmd = dshBin || (process.platform === 'win32' ? 'npx.cmd' : 'npx');
    const args = dshBin ? subArgs : ['--yes', '@deepseek-ai/dsh', ...subArgs];
    const isWinCmd = process.platform === 'win32' && /\.(?:cmd|bat)$/i.test(cmd);
    const actualCmd = isWinCmd ? (process.env.ComSpec || 'cmd.exe') : cmd;
    const actualArgs = isWinCmd ? ['/d', '/s', '/c', cmd, ...args] : args;
    console.log(`\n[dsh-prism-style install] Running: ${cmd} ${args.join(' ')}`);
    const run = spawnSync(actualCmd, actualArgs, {
      cwd: ROOT,
      stdio: 'inherit',
      shell: false,
    });
    if (run.status !== 0) process.exit(run.status || 1);
    console.log(`\n[dsh-prism-style install] Done! Restart DeepSeek Harness (e.g. \`dsh web\`) to activate ${PKG.name}.`);
    return;
  }

  console.log('\n[dsh-prism-style install] `dsh` CLI was not found on PATH.');
  console.log(`  Plugin package : ${tgzPath}`);
  console.log(`  DSH profile    : ${profileDir}`);
  console.log('\nRun once DeepSeek Harness is installed:');
  if (opts.uninstall) {
    console.log(`  dsh plugin --profile ${opts.profile} remove ${PKG.name}`);
  } else {
    console.log(`  dsh plugin --profile ${opts.profile} add "${tgzPath}"`);
    console.log(`  # or via npx: npx @deepseek-ai/dsh plugin --profile ${opts.profile} add "${tgzPath}"`);
  }
}

main();
