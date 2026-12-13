// Servidor estático mínimo para desarrollo rápido y para el arnés de pruebas (test/e2e).
// Sirve public/ y, si no encuentra el archivo, la raíz del repo (para /test/...). No tiene API:
// para probar invitaciones y lista de espera usa `npm run dev` (Wrangler, con base de datos local).
// Uso: npm start  ->  http://localhost:8080   (PORT=8137 npm start si el puerto está ocupado)
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const ROOTS = [join(REPO, 'public'), REPO];
const PORT = Number(process.env.PORT) || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

async function find(url) {
  for (const root of ROOTS) {
    let path = normalize(join(root, url));
    if (!path.startsWith(root)) continue;
    try { if ((await stat(path)).isDirectory()) path = join(path, 'index.html'); return { path, body: await readFile(path) }; } catch {}
  }
  return null;
}

http.createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const hit = await find(url);
  if (!hit) { res.writeHead(404).end('No encontrado'); return; }
  res.writeHead(200, { 'Content-Type': TYPES[extname(hit.path)] || 'application/octet-stream', 'Cache-Control': 'no-store' }).end(hit.body);
}).listen(PORT, () => console.log('Soria Nación en http://localhost:' + PORT));
