// Administración de la beta desde la terminal (usa Wrangler y la base de datos D1).
//
//   npm run solicitudes                    quién ha pedido invitación en la web y aún no la tiene
//   npm run invitar -- 12                  crea la invitación de la solicitud número 12 (el nº sale en «solicitudes»)
//   npm run invitar -- ana@correo.com      crea la invitación y abre Gmail con el correo ya escrito (tú pulsas Enviar)
//   npm run invitar -- @usuario            lo mismo, con un mensaje para pegar en TikTok
//       --usos 8                           válida para 8 móviles (por defecto 5)
//       --no-abrir                         no abre Gmail, solo muestra el correo
//   npm run encuestas                      respuestas de la encuesta del final de la partida
//   npm run invitaciones                   quién ha entrado, quién ha jugado y quién ha respondido al test
//   npm run revocar -- SORIA-XXXX          anula una invitación
//   npm run lista-espera                   cuenta los apuntados y exporta un CSV en exports/
//   npm run borrar -- ana@correo.com       enseña todo lo guardado de esa persona; con --si lo borra
//   npm run beta                           resumen de partidas de la beta
//
// Añade --local para trabajar contra la base de datos local de `wrangler dev`.
import { spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SITE } from '../public/js/site-config.js';
import { SUBJECT, invitationText, sendPage } from './invitacion.js';

const DB = 'soria-nacion';
// Dirección pública del juego. Cámbiala si usas un dominio propio.
const SITE_URL = process.env.SITE_URL || 'https://sorianacion.com';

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
const MAIL = /^[\w][\w.+-]*@[\w-]+(\.[\w-]+)*\.[a-z]{2,}$/i; // igual que EMAIL en worker/index.js
// Una página por invitación: si se preparan varias seguidas, cada pestaña enseña la suya.
const JUMP = code => join(tmpdir(), `soria-invitacion-${code}.html`);
/** Texto escrito por desconocidos: sin caracteres de control, que pueden falsear lo que enseña la terminal. */
const safe = s => String(s ?? '').replace(/[\p{Cc}\p{Cf}]+/gu, ' ');
/** Celda de CSV: con un apóstrofo delante, la hoja de cálculo no la ejecuta como fórmula. */
const cell = v => `"${safe(v).replace(/^(?=[\s]*[=+\-@])/, "'").replace(/"/g, '""')}"`;
const FIN = { si: 'sí', quiza: 'quizá', menos: 'si costara menos', no: 'no', nunca: 'nunca', principio: 'al principio', mitad: 'a mitad', final: 'al final' };
const count = (rows, key) => rows.reduce((o, r) => { const k = FIN[r[key]] || r[key] || 'sin responder'; o[k] = (o[k] || 0) + 1; return o; }, {});

/** Muestra el correo de invitación y abre Gmail con el borrador relleno. No envía nada. */
function mailInvite(email, code, uses) {
  // Gmail con destinatario y asunto; el cuerpo (con diseño) se pega desde la página local.
  const gmailUrl = 'https://mail.google.com/mail/?' + Object.entries({ authuser: SITE.contacto, view: 'cm', fs: '1', to: email, su: SUBJECT })
    .map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  console.log(`\nPara: ${email}\nAsunto: ${SUBJECT}\n\n${invitationText({ site, code, uses })}\n`);
  if (args.includes('--no-abrir')) return;
  const file = JUMP(code);
  writeFileSync(file, sendPage({ site, code, uses, email, gmailUrl }));
  const page = pathToFileURL(file).href;
  const open = { win32: ['rundll32', ['url.dll,FileProtocolHandler', page]], darwin: ['open', [page]] }[process.platform] || ['xdg-open', [page]];
  const r = spawnSync(open[0], open[1]);
  console.log(r.error ? `No he podido abrir el navegador. Abre este archivo: ${file}`
    : 'Se ha abierto la invitación. Pulsa «Copiar y abrir Gmail», pega en el cuerpo del mensaje (Ctrl+V) y envía.');
}
const newCode = () => 'SORIA-' + Array.from({ length: 8 }, () => ALPHA[randomInt(ALPHA.length)]).join('');

switch (cmd) {
  case 'solicitudes': {
    const rows = sql("SELECT id, email, tiktok, size, created_at FROM waitlist w WHERE COALESCE(source, '') <> 'encuesta' AND NOT EXISTS (SELECT 1 FROM invites i WHERE i.email = w.email COLLATE NOCASE) ORDER BY created_at");
    console.table(rows.map(r => ({ nº: r.id, correo: MAIL.test(r.email) ? r.email : '(correo raro, no lo uses)', tiktok: r.tiktok ? '@' + r.tiktok : '', grupo: r.size ?? '', fecha: r.created_at })));
    console.log(rows.length ? `${rows.length} sin invitar. Para invitar: npm run invitar -- ${rows[0].id}   (el nº de la solicitud)` : 'Nadie pendiente de invitación.');
    break;
  }
  case 'encuestas': {
    const rows = sql('SELECT f.*, i.label FROM feedback f LEFT JOIN invites i ON i.code = f.code ORDER BY f.created_at');
    if (!rows.length) { console.log('Aún no hay respuestas.'); break; }
    console.log(`${rows.length} respuestas. Nota media: ${(rows.reduce((n, r) => n + r.rating, 0) / rows.length).toFixed(1)} de 5`);
    console.log('¿Volverían a jugar?', count(rows, 'again'));
    const nuevas = rows.filter(r => r.pay === 'cifra' || r.pay === 'nose'), viejas = rows.filter(r => !nuevas.includes(r));
    const euros = nuevas.filter(r => r.pay === 'cifra').map(r => r.amount_cents / 100).sort((x, y) => x - y);
    if (nuevas.length) {
      const media = euros.length ? (euros.reduce((n, x) => n + x, 0) / euros.length).toFixed(2) : '-';
      const mediana = euros.length ? euros[Math.floor(euros.length / 2)].toFixed(2) : '-';
      const tramo = x => x === 0 ? '0 €' : x < 3 ? 'menos de 3 €' : x < 6 ? '3–6 €' : x < 10 ? '6–10 €' : '10 € o más';
      console.log(`¿Cuánto pagarían por la versión completa? ${euros.length} con cifra (media ${media} €, mediana ${mediana} €) y ${nuevas.length - euros.length} «no lo sé».`, count(euros.map(x => ({ t: tramo(x) })), 't'));
    }
    if (viejas.length) console.log('Respuestas antiguas, ¿pagarían 5,99 €?', count(viejas, 'pay'));
    console.log('¿Cuándo se hizo pesado?', count(rows, 'slow'));
    rows.forEach(r => console.log(`\n${r.created_at} · ${r.label || r.code} · ${r.rating}/5\n  Más risas: ${safe(r.laugh) || '-'}\n  No se entendió: ${safe(r.confusing) || '-'}`));
    break;
  }
  case 'invitar': {
    let who = String(positional[0] || '').trim().toLowerCase();
    if (/^\d+$/.test(who)) {
      const found = sql(`SELECT email FROM waitlist WHERE id = ${Number(who)}`)[0];
      if (!found) { console.log(`No hay ninguna solicitud con el nº ${who}. Míralas con npm run solicitudes.`); process.exit(1); }
      who = found.email.toLowerCase();
    }
    const email = /.@/.test(who) ? who : null;
    if (email && !MAIL.test(email)) { console.log(`«${safe(who)}» no parece un correo válido.`); process.exit(1); }
    if (email) {
      const prev = sql(`SELECT code, max_uses FROM invites WHERE email = '${email}' AND revoked = 0 LIMIT 1`)[0];
      if (prev) { console.log(`${email} ya tenía la invitación ${prev.code}: te la vuelvo a preparar.`); mailInvite(email, prev.code, prev.max_uses); break; }
    }
    const asked = email && sql(`SELECT tiktok FROM waitlist WHERE email = '${email}'`)[0];
    const label = email ? (asked && asked.tiktok ? '@' + clean(asked.tiktok) : email) : clean(positional[0]);
    if (!label) { console.log('Uso: npm run invitar -- correo@ejemplo.com [--usos 5]   (o @usuario de TikTok)'); process.exit(1); }
    const uses = Math.max(1, Math.min(20, Number(opt('--usos')) || 5));
    const code = newCode();
    sql(`INSERT INTO invites (code, label, max_uses, email) VALUES ('${code}', '${label}', ${uses}, ${email ? `'${email}'` : 'NULL'})`);
    const link = `${site}/jugar/?code=${code}`;
    console.log(`\nInvitación creada para ${label}: ${code} (vale para ${uses} móviles)\n`);
    if (email) { mailInvite(email, code, uses); break; }
    console.log('Mensaje para pegar:\n');
    console.log(`¡Tienes invitación a la beta de Soria Nación! 🗳️🍻\nEntra aquí: ${link}\nTu código: ${code} (sirve para ${uses} móviles de tu mesa).\nSolo +18. Bebed con cabeza.\nDespués de jugar, contadnos qué tal en un minuto: ${site}/encuesta/?code=${code}\n`);
    break;
  }
  case 'invitaciones': {
    const rows = sql("SELECT i.*, (SELECT count(*) FROM events e WHERE e.code = i.code AND e.t = 'end') AS games, (SELECT count(*) FROM feedback f WHERE f.code = i.code) AS answers FROM invites i ORDER BY created_at");
    const used = rows.filter(r => r.uses > 0).length;
    console.table(rows.map(r => ({ código: r.code, para: r.label, usos: `${r.uses}/${r.max_uses}`, estado: r.revoked ? 'anulada' : r.uses ? 'ha entrado' : 'sin abrir', partidas: r.games, test: r.answers ? 'sí' : r.games ? 'FALTA' : '', último_uso: r.last_used_at || '' })));
    console.log(`${rows.length} invitaciones, ${used} ya usadas. «FALTA» = han jugado y no han hecho el test: recuérdaselo respondiendo a su correo.`);
    break;
  }
  case 'revocar': {
    const code = clean(positional[0]).toUpperCase();
    if (!code) { console.log('Uso: npm run revocar -- SORIA-XXXX'); process.exit(1); }
    sql(`UPDATE invites SET revoked = 1 WHERE code = '${code}'`);
    console.log(`Invitación ${code} anulada.`);
    break;
  }
  case 'borrar': {
    const email = String(positional[0] || '').trim().toLowerCase();
    if (!MAIL.test(email)) { console.log('Uso: npm run borrar -- correo@ejemplo.com [--si]'); process.exit(1); }
    const person = sql(`SELECT tiktok FROM waitlist WHERE email = '${email}'`)[0];
    const tiktok = person && clean(person.tiktok);
    const codes = sql(`SELECT code FROM invites WHERE email = '${email}' COLLATE NOCASE OR label = '${email}' COLLATE NOCASE${tiktok ? ` OR label = '@${tiktok}' COLLATE NOCASE` : ''}`).map(r => clean(r.code));
    const list = codes.map(c => `'${c}'`).join(',') || 'NULL';
    const n = sql(`SELECT (SELECT count(*) FROM events WHERE code IN (${list})) AS partidas, (SELECT count(*) FROM feedback WHERE code IN (${list})) AS encuestas`)[0];
    const files = existsSync('exports') ? readdirSync('exports').filter(f => readFileSync(join('exports', f), 'utf8').toLowerCase().includes(email)) : [];
    console.log(`${email}: ${person ? 'está' : 'no está'} en la lista de espera · invitaciones: ${codes.join(', ') || 'ninguna'} · eventos de partida: ${n.partidas} · encuestas: ${n.encuestas}`);
    if (files.length) console.log(`También sale en estos archivos de tu ordenador (bórralos a mano): ${files.map(f => 'exports/' + f).join(', ')}`);
    if (!person && !codes.length) break;
    if (!args.includes('--si')) { console.log(`No se ha borrado nada. Para borrarlo todo, sin vuelta atrás: npm run borrar -- ${email} --si`); break; }
    sql(`DELETE FROM feedback WHERE code IN (${list}); DELETE FROM events WHERE code IN (${list}); DELETE FROM invites WHERE code IN (${list}); DELETE FROM waitlist WHERE email = '${email}'`);
    codes.forEach(c => rmSync(JUMP(c), { force: true }));
    console.log('Borrado de la base de datos. Borra también los correos que tengas con esa persona en Gmail.');
    break;
  }
  case 'lista-espera': {
    const rows = sql('SELECT email, size, source, tiktok, news, created_at FROM waitlist ORDER BY created_at');
    mkdirSync('exports', { recursive: true });
    const file = `exports/lista-espera-${new Date().toISOString().slice(0, 10)}.csv`;
    const csv = ['email,grupo,origen,tiktok,novedades,fecha', ...rows.map(r => [r.email, r.size ?? '', r.source ?? '', r.tiktok ?? '', r.news ? 'sí' : 'no', r.created_at].map(cell).join(','))].join('\n');
    writeFileSync(file, csv + '\n');
    const bySource = {}; rows.forEach(r => { bySource[r.source || 'desconocido'] = (bySource[r.source || 'desconocido'] || 0) + 1; });
    console.log(`${rows.length} personas en la lista de espera. Por origen:`, bySource);
    console.log(`CSV exportado en ${file} (no se sube a git).`);
    break;
  }
  case 'beta': {
    const starts = sql("SELECT count(*) AS n, count(DISTINCT code) AS mesas FROM events WHERE t = 'start'")[0];
    const ends = sql("SELECT count(*) AS n, avg(json_extract(data, '$.mins')) AS mins FROM events WHERE t = 'end' AND json_valid(data)")[0];
    const winners = sql("SELECT json_extract(data, '$.winner') AS partido, count(*) AS victorias FROM events WHERE t = 'end' AND json_valid(data) GROUP BY 1 ORDER BY 2 DESC");
    const repeat = sql("SELECT count(*) AS n FROM (SELECT code FROM events WHERE t = 'start' AND code IS NOT NULL GROUP BY code HAVING count(*) > 1)")[0];
    console.log(`Partidas empezadas: ${starts.n} (en ${starts.mesas} mesas)`);
    console.log(`Partidas terminadas: ${ends.n} (${starts.n ? Math.round(100 * ends.n / starts.n) : 0} %), duración media ${ends.mins ? Math.round(ends.mins) : '-'} min`);
    console.log(`Mesas que han repetido: ${repeat.n}`);
    if (winners.length) console.table(winners);
    break;
  }
  default:
    console.log('Comandos: solicitudes, invitar, invitaciones, encuestas, revocar, borrar, lista-espera, beta. Mira la cabecera de scripts/admin.js.');
}
