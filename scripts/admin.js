// Administración de la beta desde la terminal (usa Wrangler y la base de datos D1).
//
//   npm run invitar -- @usuario            crea una invitación y te da el mensaje listo para pegar en TikTok
//   npm run invitar -- @usuario --usos 8   invitación válida para 8 móviles (por defecto 5)
//   npm run invitaciones                   lista las invitaciones y cuántas veces se han usado
//   npm run revocar -- SORIA-XXXX          anula una invitación
//   npm run lista-espera                   cuenta los apuntados y exporta un CSV en exports/
//   npm run beta                           resumen de partidas de la beta
//
// Añade --local para trabajar contra la base de datos local de `wrangler dev`.
import { spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

const DB = 'soria-nacion';
// Dirección pública del juego. Cámbiala si usas un dominio propio.
const SITE_URL = process.env.SITE_URL || 'https://soria-nacion.leo2231999.workers.dev';

const args = process.argv.slice(2);
const cmd = args.shift();
const local = args.includes('--local');
const opt = name => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--usos')));
const site = local ? 'http://localhost:8787' : SITE_URL;

/** Ejecuta SQL en D1 y devuelve las filas. El SQL solo lleva valores ya saneados. */
function sql(query) {
  const line = `wrangler d1 execute ${DB} ${local ? '--local' : '--remote'} --json --command "${query.replace(/"/g, '')}"`;
  const r = spawnSync(line, { shell: true, encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  const start = out.indexOf('[');
  if (r.status !== 0 || start < 0) { console.error(out.trim()); process.exit(1); }
  const res = JSON.parse(out.slice(start, out.lastIndexOf(']') + 1));
  return res.flatMap(x => x.results || []);
}
const clean = s => String(s || '').replace(/[^\w@.\-]/g, '').slice(0, 40);
const ALPHA = 'ACDEFGHJKMNPQRTUVWXY34679'; // sin 0/O, 1/I/L, 2/Z, 5/S ni 8/B: no se confunden al teclearlos
const newCode = () => 'SORIA-' + Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join('');

switch (cmd) {
  case 'invitar': {
    const label = clean(positional[0]);
    if (!label) { console.log('Uso: npm run invitar -- @usuario [--usos 5]'); process.exit(1); }
    const uses = Math.max(1, Math.min(20, Number(opt('--usos')) || 5));
    const code = newCode();
    sql(`INSERT INTO invites (code, label, max_uses) VALUES ('${code}', '${label}', ${uses})`);
    const link = `${site}/jugar/?code=${code}`;
    console.log(`\nInvitación creada para ${label}: ${code} (vale para ${uses} móviles)\n`);
    console.log('Mensaje para pegar:\n');
    console.log(`¡Tienes invitación a la beta de Soria Nación! 🗳️🍻\nEntra aquí: ${link}\nTu código: ${code} (sirve para ${uses} móviles de tu mesa).\nSolo +18. Bebed con cabeza y contadnos qué tal.\n`);
    break;
  }
  case 'invitaciones': {
    const rows = sql('SELECT code, label, uses, max_uses, revoked, created_at, last_used_at FROM invites ORDER BY created_at');
    const used = rows.filter(r => r.uses > 0).length;
    console.table(rows.map(r => ({ código: r.code, para: r.label, usos: `${r.uses}/${r.max_uses}`, estado: r.revoked ? 'anulada' : r.uses ? 'usada' : 'sin usar', último_uso: r.last_used_at || '' })));
    console.log(`${rows.length} invitaciones, ${used} ya usadas.`);
    break;
  }
  case 'revocar': {
    const code = clean(positional[0]).toUpperCase();
    if (!code) { console.log('Uso: npm run revocar -- SORIA-XXXX'); process.exit(1); }
    sql(`UPDATE invites SET revoked = 1 WHERE code = '${code}'`);
    console.log(`Invitación ${code} anulada.`);
    break;
  }
  case 'lista-espera': {
    const rows = sql('SELECT email, size, source, created_at FROM waitlist ORDER BY created_at');
    mkdirSync('exports', { recursive: true });
    const file = `exports/lista-espera-${new Date().toISOString().slice(0, 10)}.csv`;
    const csv = ['email,grupo,origen,fecha', ...rows.map(r => [r.email, r.size ?? '', r.source ?? '', r.created_at].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))].join('\n');
    writeFileSync(file, csv + '\n');
    const bySource = {}; rows.forEach(r => { bySource[r.source || 'desconocido'] = (bySource[r.source || 'desconocido'] || 0) + 1; });
    console.log(`${rows.length} personas en la lista de espera. Por origen:`, bySource);
    console.log(`CSV exportado en ${file} (no se sube a git).`);
    break;
  }
  case 'beta': {
    const starts = sql("SELECT count(*) AS n, count(DISTINCT code) AS mesas FROM events WHERE t = 'start'")[0];
    const ends = sql("SELECT count(*) AS n, avg(json_extract(data, '$.mins')) AS mins FROM events WHERE t = 'end'")[0];
    const winners = sql("SELECT json_extract(data, '$.winner') AS partido, count(*) AS victorias FROM events WHERE t = 'end' GROUP BY 1 ORDER BY 2 DESC");
    const repeat = sql("SELECT count(*) AS n FROM (SELECT code FROM events WHERE t = 'start' AND code IS NOT NULL GROUP BY code HAVING count(*) > 1)")[0];
    console.log(`Partidas empezadas: ${starts.n} (en ${starts.mesas} mesas)`);
    console.log(`Partidas terminadas: ${ends.n} (${starts.n ? Math.round(100 * ends.n / starts.n) : 0} %), duración media ${ends.mins ? Math.round(ends.mins) : '-'} min`);
    console.log(`Mesas que han repetido: ${repeat.n}`);
    if (winners.length) console.table(winners);
    break;
  }
  default:
    console.log('Comandos: invitar, invitaciones, revocar, lista-espera, beta. Mira la cabecera de scripts/admin.js.');
}
