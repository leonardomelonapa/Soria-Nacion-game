// Worker de Soria Nación: sirve la web estática (public/) y una API mínima en /api/*.
//   POST /api/waitlist  { email, consent, adult, size?, news?, source?, web? }  -> pide invitación / lista de espera (y te avisa por correo)
//   POST /api/invite    { code }                                      -> valida una invitación de la beta
//   POST /api/event     { t, code, data? }                            -> evento de juego, sin nombres
//   POST /api/feedback  { code, rating, again, amount|null, laugh?, slow?, confusing? }  -> encuesta del final
// Los datos viven en D1 (binding DB). Ver migrations/.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });

// Estricto a propósito: los correos acaban en la terminal (npm run invitar) y en un CSV, así que no se
// admiten símbolos que una terminal o una hoja de cálculo puedan ejecutar. Igual que MAIL en scripts/admin.js.
const EMAIL = /^[\w][\w.+-]*@[\w-]+(\.[\w-]+)*\.[a-z]{2,}$/;
const CONSENT = '2026-12'; // versión de los textos que se aceptan; cámbiala si cambian
const MAX_BODY = 4096;
const MAX_EVENTS = 200; // por invitación
const CODE = /^[A-Z0-9-]{4,24}$/;
const EVENT_TYPES = new Set(['start', 'end']);
const SLOW = new Set(['nunca', 'principio', 'mitad', 'final']);
const AGAIN = new Set(['si', 'quiza', 'no']);
const PAY = new Set(['si', 'menos', 'no']); // respuestas antiguas, cuando se preguntaba por 5,99 €
const MAX_AMOUNT = 500; // euros: más que eso es una broma
/** Cuánto pagarían: número de euros (0–500, con céntimos) o null si no lo saben. */
const amountOf = v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= MAX_AMOUNT ? Math.round(v * 100) : undefined);
const text = (v, max) => (typeof v === 'string' && v.trim().slice(0, max)) || null;

async function readJson(request) {
  // Se cuenta lo que llega de verdad: content-length puede faltar o mentir.
  if (!request.body) return null;
  const chunks = []; let size = 0;
  for await (const chunk of request.body) {
    size += chunk.byteLength;
    if (size > MAX_BODY) return null;
    chunks.push(chunk);
  }
  try {
    const b = JSON.parse(await new Blob(chunks).text());
    return b && typeof b === 'object' && !Array.isArray(b) ? b : null;
  } catch { return null; }
}

/**
 * Verificación anti-bots (Cloudflare Turnstile). Solo se exige si hay secreto (TURNSTILE_SECRET):
 * el código debe ser válido, de una de las acciones esperadas y emitido en uno de nuestros dominios.
 * Si Cloudflare no responde, se rechaza (mejor perder una solicitud que dejar pasar bots).
 */
const TS_ACTIONS = new Set(['invitacion', 'novedades']);
async function humanOk(env, request, token) {
  if (!env.TURNSTILE_SECRET) return true;
  const hosts = new Set(String(env.TURNSTILE_HOSTNAMES || '').split(',').map(h => h.trim()).filter(Boolean));
  if (typeof token !== 'string' || !token || token.length > 2048 || !hosts.size) return false;
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: request.headers.get('cf-connecting-ip') || '' }),
    });
    if (!r.ok) return false;
    const v = await r.json();
    return v.success === true && TS_ACTIONS.has(v.action) && hosts.has(v.hostname);
  } catch { return false; }
}

async function waitlist(request, env, ctx) {
  const b = await readJson(request);
  if (!b) return json({ ok: false, error: 'Petición no válida' }, 400);
  if (b.web) return json({ ok: true }); // trampa anti-bots: campo oculto relleno
  const email = String(b.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ ok: false, error: 'Ese correo no parece válido' }, 400);
  if (b.consent !== true || b.adult !== true) return json({ ok: false, error: 'Necesitamos tu consentimiento y que confirmes que tienes 18 años o más' }, 400);
  if (!(await humanOk(env, request, b.turnstile))) return json({ ok: false, error: 'No hemos podido comprobar que no eres un robot. Recarga la página y vuelve a probar.' }, 403);
  const size = Number.isInteger(b.size) && b.size > 0 && b.size <= 30 ? b.size : null;
  const source = typeof b.source === 'string' ? b.source.replace(/[^\w-]/g, '').slice(0, 40) || null : null;
  const news = b.news === true ? 1 : 0;
  const isNew = !(await env.DB.prepare('SELECT 1 FROM waitlist WHERE email = ?').bind(email).first());
  await env.DB.prepare(
    // Si el correo ya estaba, no se pisa lo guardado: cualquiera podría escribir el correo de otra persona.
    `INSERT INTO waitlist (email, size, source, news, consent, news_at) VALUES (?1, ?2, ?3, ?4, ?5, CASE WHEN ?4 = 1 THEN datetime('now') END)
     ON CONFLICT (email) DO UPDATE SET size = COALESCE(size, excluded.size), news = MAX(news, excluded.news),
       news_at = COALESCE(news_at, excluded.news_at), consent = COALESCE(consent, excluded.consent),
       source = CASE WHEN source = 'encuesta' THEN excluded.source ELSE source END`
  ).bind(email, size, source, news, CONSENT).run();
  // Aviso al fundador solo con solicitudes nuevas; se envía después de responder para no hacer esperar.
  if (isNew && ctx) ctx.waitUntil(notifyRequest(env, { email, size, source, news }));
  return json({ ok: true }); // misma respuesta si ya estaba apuntado: no revelamos qué correos existen
}

/**
 * Correo de aviso por cada solicitud nueva (binding AVISOS, que solo puede escribir a la dirección
 * fijada en wrangler.jsonc). Si falla, la solicitud ya está guardada: solo se apunta el error.
 */
async function notifyRequest(env, { email, size, source, news }) {
  if (!env.AVISOS) return;
  try {
    const total = (await env.DB.prepare('SELECT count(*) AS n FROM waitlist').first())?.n ?? '?';
    const pending = (await env.DB.prepare(
      "SELECT count(*) AS n FROM waitlist w WHERE COALESCE(source, '') <> 'encuesta' AND NOT EXISTS (SELECT 1 FROM invites i WHERE i.email = w.email COLLATE NOCASE)"
    ).first())?.n ?? '?';
    const lines = [
      'Alguien ha pedido invitación en sorianacion.com.',
      '',
      'Correo: ' + email,
      'Grupo: ' + (size ? 'unas ' + size + ' personas' : 'sin indicar'),
      'Viene de: ' + (source || 'la web'),
      'Quiere novedades: ' + (news ? 'sí' : 'no'),
      '',
      'Apuntados en total: ' + total + ' · sin invitación todavía: ' + pending,
      '',
      'Para invitar, en la terminal del proyecto:',
      '  npm run solicitudes',
      '  npm run invitar -- ' + email,
    ];
    await env.AVISOS.send({
      from: { email: 'avisos@sorianacion.com', name: 'Soria Nación' },
      to: env.AVISOS_TO,
      subject: 'Nueva solicitud de invitación: ' + email,
      text: lines.join('\n'),
    });
  } catch (err) {
    console.error('aviso no enviado', err && err.code, err && err.message);
  }
}

async function invite(request, env) {
  const b = await readJson(request);
  const code = String((b && b.code) || '').trim().toUpperCase();
  if (!CODE.test(code)) return json({ ok: false, error: 'Ese código no existe' }, 400);
  const row = await env.DB.prepare(
    "UPDATE invites SET uses = uses + 1, last_used_at = datetime('now') WHERE code = ? AND revoked = 0 AND uses < max_uses RETURNING code"
  ).bind(code).first();
  if (row) return json({ ok: true, code });
  const exists = await env.DB.prepare('SELECT revoked FROM invites WHERE code = ?').bind(code).first();
  if (!exists) return json({ ok: false, error: 'Ese código no existe' }, 404);
  return json({ ok: false, error: exists.revoked ? 'Esta invitación ya no es válida' : 'Esta invitación ya se ha usado en todos sus móviles' }, 403);
}

async function event(request, env) {
  const b = await readJson(request);
  if (!b || !EVENT_TYPES.has(b.t)) return json({ ok: false }, 400);
  const code = typeof b.code === 'string' && CODE.test(b.code) ? b.code : '';
  // Solo se guardan los campos esperados, y solo de mesas con invitación.
  const d = b.data && typeof b.data === 'object' ? b.data : {};
  const num = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : undefined);
  const data = JSON.stringify({ players: num(d.players, 10), mins: num(d.mins, 100000),
    winner: typeof d.winner === 'string' && /^[a-z]{2,20}$/.test(d.winner) ? d.winner : undefined, rematch: d.rematch === true || undefined });
  await env.DB.prepare(
    `INSERT INTO events (t, code, data) SELECT ?1, code, ?2 FROM invites
     WHERE code = ?3 AND revoked = 0 AND (SELECT count(*) FROM events WHERE code = ?3) < ?4`
  ).bind(b.t, data, code, MAX_EVENTS).run();
  return json({ ok: true });
}

async function feedback(request, env) {
  const b = await readJson(request);
  if (!b) return json({ ok: false, error: 'Petición no válida' }, 400);
  const code = typeof b.code === 'string' ? b.code.trim().toUpperCase() : '';
  // Nueva pregunta: amount (euros o null = no lo sé). Se aceptan también páginas antiguas en caché con pay.
  const cents = b.amount === null ? null : amountOf(b.amount);
  const pay = 'amount' in b ? (cents === undefined ? undefined : cents === null ? 'nose' : 'cifra') : (PAY.has(b.pay) ? b.pay : undefined);
  if (!Number.isInteger(b.rating) || b.rating < 1 || b.rating > 5 || !AGAIN.has(b.again) || !pay) {
    return json({ ok: false, error: 'Falta alguna respuesta' }, 400);
  }
  // Solo opinan mesas con invitación: así la encuesta no se llena de basura.
  const row = CODE.test(code) && await env.DB.prepare(
    `INSERT INTO feedback (code, rating, laugh, slow, confusing, again, pay, amount_cents)
     SELECT code, ?1, ?2, ?3, ?4, ?5, ?6, ?8 FROM invites
     WHERE code = ?7 AND revoked = 0 AND (SELECT count(*) FROM feedback WHERE code = ?7) < max_uses RETURNING id`
  ).bind(b.rating, text(b.laugh, 300), SLOW.has(b.slow) ? b.slow : null, text(b.confusing, 300), b.again, pay, code, cents ?? null).first();
  if (!row && CODE.test(code) && await env.DB.prepare('SELECT 1 FROM invites WHERE code = ? AND revoked = 0').bind(code).first()) {
    return json({ ok: false, error: 'Ya tenemos todas las respuestas de vuestra mesa. ¡Gracias!' }, 403);
  }
  if (!row) return json({ ok: false, error: 'No encontramos vuestra invitación. Abre el test desde el enlace del correo o desde el móvil con el que habéis jugado' }, 403);
  return json({ ok: true });
}

const ROUTES = {
  '/api/waitlist': [waitlist, 'LIM_FORM'],
  '/api/invite': [invite, 'LIM_INVITE'],
  '/api/event': [event, 'LIM_EVENT'],
  '/api/feedback': [feedback, 'LIM_FORM'],
};

/** Solo nuestras páginas: un formulario o un script de otra web no puede usar la API. */
function ownPage(request) {
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return false;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === (request.headers.get('host') || new URL(request.url).host); } catch { return false; }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
      const route = Object.hasOwn(ROUTES, url.pathname) && ROUTES[url.pathname];
      if (!route) return json({ ok: false, error: 'No encontrado' }, 404);
      if (!ownPage(request)) return json({ ok: false, error: 'Petición no válida' }, 403);
      const [handler, limiter] = route;
      try {
        const ip = request.headers.get('cf-connecting-ip') || 'local';
        if (env[limiter] && !(await env[limiter].limit({ key: url.pathname + ' ' + ip })).success) {
          return json({ ok: false, error: 'Demasiados intentos seguidos. Espera un minuto y vuelve a probar.' }, 429);
        }
        return await handler(request, env, ctx);
      } catch (err) {
        console.error(err);
        return json({ ok: false, error: 'Algo ha fallado. Inténtalo de nuevo.' }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
