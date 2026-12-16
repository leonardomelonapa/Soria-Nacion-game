// Worker de Soria Nación: sirve la web estática (public/) y una API mínima en /api/*.
//   POST /api/waitlist  { email, consent, adult, size?, tiktok?, news?, source?, web? }  -> pide invitación / lista de espera
//   POST /api/invite    { code }                                      -> valida una invitación de la beta
//   POST /api/event     { t, code?, data? }                           -> evento de juego, sin nombres
//   POST /api/feedback  { code, rating, again, pay, laugh?, slow?, confusing? }  -> encuesta del final
// Los datos viven en D1 (binding DB). Ver migrations/.

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CODE = /^[A-Z0-9-]{4,24}$/;
const EVENT_TYPES = new Set(['start', 'end']);
const SLOW = new Set(['nunca', 'principio', 'mitad', 'final']);
const AGAIN = new Set(['si', 'quiza', 'no']);
const PAY = new Set(['si', 'menos', 'no']);
const text = (v, max) => (typeof v === 'string' && v.trim().slice(0, max)) || null;

async function readJson(request) {
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 4096) return null;
  try { return await request.json(); } catch { return null; }
}

async function waitlist(request, env) {
  const b = await readJson(request);
  if (!b) return json({ ok: false, error: 'Petición no válida' }, 400);
  if (b.web) return json({ ok: true }); // trampa anti-bots: campo oculto relleno
  const email = String(b.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ ok: false, error: 'Ese correo no parece válido' }, 400);
  if (b.consent !== true || b.adult !== true) return json({ ok: false, error: 'Necesitamos tu consentimiento y que confirmes que tienes 18 años o más' }, 400);
  const size = Number.isInteger(b.size) && b.size > 0 && b.size <= 30 ? b.size : null;
  const source = typeof b.source === 'string' ? b.source.slice(0, 40) : null;
  const tiktok = typeof b.tiktok === 'string' ? b.tiktok.replace(/[^\w.]/g, '').slice(0, 30) || null : null;
  const news = b.news === true ? 1 : 0;
  await env.DB.prepare(
    `INSERT INTO waitlist (email, size, source, tiktok, news) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (email) DO UPDATE SET size = COALESCE(excluded.size, size), tiktok = COALESCE(excluded.tiktok, tiktok), news = MAX(news, excluded.news),
       source = CASE WHEN source = 'encuesta' THEN excluded.source ELSE source END`
  ).bind(email, size, source, tiktok, news).run();
  return json({ ok: true }); // misma respuesta si ya estaba apuntado: no revelamos qué correos existen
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
  const code = typeof b.code === 'string' && CODE.test(b.code) ? b.code : null;
  const data = b.data ? JSON.stringify(b.data).slice(0, 1000) : null;
  await env.DB.prepare('INSERT INTO events (t, code, data) VALUES (?, ?, ?)').bind(b.t, code, data).run();
  return json({ ok: true });
}

async function feedback(request, env) {
  const b = await readJson(request);
  if (!b) return json({ ok: false, error: 'Petición no válida' }, 400);
  const code = typeof b.code === 'string' ? b.code.trim().toUpperCase() : '';
  if (!Number.isInteger(b.rating) || b.rating < 1 || b.rating > 5 || !AGAIN.has(b.again) || !PAY.has(b.pay)) {
    return json({ ok: false, error: 'Falta alguna respuesta' }, 400);
  }
  // Solo opinan mesas con invitación: así la encuesta no se llena de basura.
  const row = CODE.test(code) && await env.DB.prepare(
    `INSERT INTO feedback (code, rating, laugh, slow, confusing, again, pay)
     SELECT code, ?, ?, ?, ?, ?, ? FROM invites WHERE code = ? RETURNING id`
  ).bind(b.rating, text(b.laugh, 300), SLOW.has(b.slow) ? b.slow : null, text(b.confusing, 300), b.again, b.pay, code).first();
  if (!row) return json({ ok: false, error: 'No encontramos vuestra invitación. Abre el test desde el enlace del correo o desde el móvil con el que habéis jugado' }, 403);
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) {
      if (request.method !== 'POST') return json({ ok: false, error: 'Método no permitido' }, 405);
      try {
        if (url.pathname === '/api/waitlist') return await waitlist(request, env);
        if (url.pathname === '/api/invite') return await invite(request, env);
        if (url.pathname === '/api/event') return await event(request, env);
        if (url.pathname === '/api/feedback') return await feedback(request, env);
      } catch (err) {
        console.error(err);
        return json({ ok: false, error: 'Algo ha fallado. Inténtalo de nuevo.' }, 500);
      }
      return json({ ok: false, error: 'No encontrado' }, 404);
    }
    return env.ASSETS.fetch(request);
  },
};
