// Servidor estático mínimo para desarrollo rápido y para el arnés de pruebas (test/e2e).
// Sirve public/ y, para las pruebas y los carruseles, /test/ y /marketing/. Nada más del repo (exports/ tiene correos).
// Solo se ve desde este ordenador; para probar en el móvil por la wifi: npm start -- --red. No tiene API:
// para probar invitaciones y lista de espera usa `npm run dev` (Wrangler, con base de datos local).
// Uso: npm start  ->  http://localhost:8080   (PORT=8137 npm start si el puerto está ocupado)
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const HOST = process.argv.includes('--red') ? '0.0.0.0' : '127.0.0.1';
const EXTRA = /^\/(test|marketing)\//; // carpetas del repo que también se sirven
const PORT = Number(process.env.PORT) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };

async function find(url) {
  for (const [base, top] of [['public', ''], ['', (EXTRA.exec(url) || [])[1]]]) {
    if (top === undefined) continue;
    const root = join(REPO, base, top) + (top ? sep : '');
    let path = normalize(join(REPO, base, url));
    if (!path.startsWith(root.endsWith(sep) ? root : root + sep) && path !== root) continue;
    try { if ((await stat(path)).isDirectory()) path = join(path, 'index.html'); return { path, body: await readFile(path) }; } catch {}
  }
  return null;
}

http.createServer(async (req, res) => {
  let url;
  try { url = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  const hit = await find(url);
  if (!hit) { res.writeHead(404).end('No encontrado'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(hit.path)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(hit.body);
}).listen(PORT, HOST, () => console.log('Soria Nación en http://localhost:' + PORT));
