#!/usr/bin/env node
// Loopback-only (127.0.0.1) interactive preview server for dsh-prism-style + /promo/ showcase.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const PORT = Number(process.env.PORT || 4173);
const HOST = '127.0.0.1';

const hostMod = await import(pathToFileURL(path.join(ROOT, 'lib', 'host', 'index.js')).href);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
};

function serveFile(res, absPath) {
  if (!fs.existsSync(absPath) || fs.statSync(absPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }
  const ext = path.extname(absPath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  res.end(fs.readFileSync(absPath));
}

const server = http.createServer((req, res) => {
  const parsed = new URL(req.url || '/', `http://${HOST}`);
  if (parsed.pathname.startsWith('/api/dsh-prism-style')) {
    void hostMod.handleApiRequest(req, res);
    return;
  }
  if (parsed.pathname === '/' || parsed.pathname === '/index.html') {
    serveFile(res, path.join(ROOT, 'preview', 'index.html'));
    return;
  }
  if (parsed.pathname === '/lib/client.js' || parsed.pathname === '/lib/prism-mark.svg') {
    serveFile(res, path.join(ROOT, parsed.pathname.slice(1)));
    return;
  }
  if (parsed.pathname === '/promo' || parsed.pathname === '/promo/') {
    serveFile(res, path.join(ROOT, 'promo', 'index.html'));
    return;
  }
  if (parsed.pathname.startsWith('/promo/')) {
    const rel = parsed.pathname.slice('/promo/'.length);
    const full = path.resolve(ROOT, 'promo', rel);
    if (full.startsWith(path.resolve(ROOT, 'promo'))) {
      serveFile(res, full);
      return;
    }
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not Found');
});

server.listen(PORT, HOST, () => {
  console.log(`[dsh-prism-style preview] Plugin UI : http://${HOST}:${PORT}/`);
  console.log(`[dsh-prism-style preview] Promo Reel: http://${HOST}:${PORT}/promo/`);
});
