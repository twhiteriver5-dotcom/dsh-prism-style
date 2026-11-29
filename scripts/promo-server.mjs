#!/usr/bin/env node
// Loopback-only (127.0.0.1) preview server for the 6-act DeepSeek Prism promotional animation.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const PROMO_DIR = path.join(ROOT, 'promo');
const PORT = Number(process.env.PORT || 4175);
const HOST = '127.0.0.1';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
};

http.createServer((req, res) => {
  const urlPath = new URL(req.url || '/', `http://${HOST}`).pathname;
  const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const full = path.resolve(PROMO_DIR, rel);
  if (!full.startsWith(PROMO_DIR) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  res.end(fs.readFileSync(full));
}).listen(PORT, HOST, () => {
  console.log(`[dsh-prism-style promo] http://${HOST}:${PORT}/`);
});
