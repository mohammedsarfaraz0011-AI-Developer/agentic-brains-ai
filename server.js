// server.js: local preview only. Without Supabase keys, enquiries go to data/leads.json.
import http from 'node:http'; import fs from 'node:fs/promises'; import path from 'node:path'; import handler from './api/lead.js'; import { saveLead } from './lib/leads.js';
try { process.loadEnvFile('.env'); } catch {}
const root = path.resolve('public'), port = process.env.PORT || 3000;
const type = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp4': 'video/mp4' };
const toFile = async l => { await fs.mkdir('data', { recursive: true }); const f = 'data/leads.json', a = JSON.parse(await fs.readFile(f, 'utf8').catch(() => '[]')); a.push({ created_at: new Date().toISOString(), ...l }); await fs.writeFile(f, JSON.stringify(a, null, 2)); };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/lead') {
    let raw = ''; for await (const c of req) { raw += c; if (raw.length > 20000) { res.writeHead(413).end(); return; } }
    try { req.body = JSON.parse(raw || '{}'); } catch { req.body = {}; }
    res.status = c => { res.statusCode = c; return res; }; res.json = o => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(o)); };
    return handler(req, res, process.env.SUPABASE_URL ? saveLead : toFile);
  }
  const file = path.join(root, decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try { const b = await fs.readFile(file); res.writeHead(200, { 'Content-Type': type[path.extname(file)] || 'application/octet-stream' }).end(b); } catch { res.writeHead(404).end('Not found'); }
}).listen(port, () => console.log(`Agentic Brains AI: http://localhost:${port}`));
