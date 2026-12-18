// La API contra una base de datos SQLite en memoria con las migraciones reales.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.js';

const dir = new URL('../migrations/', import.meta.url);
const setup = () => {
  const db = new DatabaseSync(':memory:');
  readdirSync(dir).sort().forEach(f => db.exec(readFileSync(new URL(f, dir), 'utf8')));
  db.exec("INSERT INTO invites (code, max_uses) VALUES ('SORIA-BUENA', 2), ('SORIA-OTRA', 2)");
  db.exec("INSERT INTO invites (code, revoked) VALUES ('SORIA-ANULADA', 1)");
  // node:sqlite trata ?1 como parámetro con nombre: se pasa a :p1.
  const exec = (how, q, args) => (/\?\d/.test(q) ? db.prepare(q.replace(/\?(\d)/g, ':p$1'))[how](Object.fromEntries(args.map((v, i) => ['p' + (i + 1), v]))) : db.prepare(q)[how](...args));
  const stmt = (q, args = []) => ({ bind: (...a) => stmt(q, a), run: async () => exec('run', q, args), first: async () => exec('get', q, args) ?? null });
  const sent = [], waits = [];
  const env = { DB: { prepare: q => stmt(q) }, AVISOS_TO: 'yo@correo.com', AVISOS: { send: async m => { if (env.failMail) throw Object.assign(new Error('caído'), { code: 'E_X' }); sent.push(m); return { messageId: 'x' }; } } };
  const ctx = { waitUntil: p => waits.push(p) };
  const settle = () => Promise.all(waits.splice(0));
  const call = async (path, body, headers = {}) => {
    const r = await worker.fetch(new Request('https://soria.test/api/' + path, { method: 'POST', duplex: 'half',
      headers: { 'content-type': 'application/json', ...headers }, body: typeof body === 'object' && !(body instanceof ReadableStream) ? JSON.stringify(body) : body }), env, ctx);
    return { status: r.status, ...(await r.json()) };
  };
  return { db, env, call, sent, settle, all: q => db.prepare(q).all() };
};
const alta = (email, extra) => ({ email, consent: true, adult: true, ...extra });
const encuesta = code => ({ code, rating: 5, again: 'si', pay: 'si' });

test('la lista guarda el alta con la versión del consentimiento', async () => {
  const { call, all } = setup();
  assert.equal((await call('waitlist', alta('Ana.Perez+beta@correo.com', { size: 5, source: 'tiktok' }))).status, 200);
  const [r] = all('SELECT * FROM waitlist');
  assert.deepEqual([r.email, r.size, r.source, r.news, r.news_at, !!r.consent], ['ana.perez+beta@correo.com', 5, 'tiktok', 0, null, true]);
  assert.equal((await call('waitlist', { email: 'b@correo.com', adult: true })).status, 400);
});

test('no entran correos que una terminal o una hoja de cálculo puedan ejecutar', async () => {
  const { call, all } = setup();
  for (const e of ['x$(calc)@x.co', 'x`calc`@x.co', '"x;calc"@x.co', "a'b@x.co", '=1+1@x.co', '-x@x.co', 'x&calc@x.co', 'x|y@x.co', 'x@x$(y).co', 'ana@correo'])
    assert.equal((await call('waitlist', alta(e))).status, 400, e);
  assert.equal(all('SELECT * FROM waitlist').length, 0);
});

test('apuntar otra vez un correo no pisa lo que ya había', async () => {
  const { call, all } = setup();
  await call('waitlist', alta('ana@correo.com', { size: 3, source: 'tiktok' }));
  await call('waitlist', alta('ana@correo.com', { size: 10, source: '=HYPERLINK(1)', news: true }));
  const rows = all('SELECT * FROM waitlist');
  assert.equal(rows.length, 1);
  assert.deepEqual([rows[0].size, rows[0].source, rows[0].news, !!rows[0].news_at], [3, 'tiktok', 1, true]);
});

test('la invitación vale para sus usos y no más', async () => {
  const { call } = setup();
  const r = []; for (let i = 0; i < 3; i++) r.push((await call('invite', { code: 'soria-buena' })).status);
  assert.deepEqual(r, [200, 200, 403]);
  assert.equal((await call('invite', { code: 'SORIA-ANULADA' })).status, 403);
  assert.equal((await call('invite', { code: 'SORIA-NOEXISTE' })).status, 404);
});

test('los eventos son solo de mesas invitadas, con los campos previstos', async () => {
  const { call, all } = setup();
  await call('event', { t: 'end', code: 'SORIA-BUENA', data: { players: 4, mins: 40, winner: 'luna', chars: ['leo'], nombre: 'Ana', x: 'y'.repeat(2000) } });
  await call('event', { t: 'start', code: 'SORIA-NOEXISTE' });
  await call('event', { t: 'start', code: 'SORIA-ANULADA' });
  await call('event', { t: 'start' });
  assert.deepEqual(all('SELECT code, data FROM events').map(r => [r.code, r.data]), [['SORIA-BUENA', '{"players":4,"mins":40,"winner":"luna"}']]);
});

test('encuestas: una por móvil invitado y ninguna con códigos anulados', async () => {
  const { call, all } = setup();
  const r = []; for (let i = 0; i < 3; i++) r.push((await call('feedback', encuesta('SORIA-BUENA'))).status);
  assert.deepEqual(r, [200, 200, 403]);
  assert.equal((await call('feedback', encuesta('SORIA-OTRA'))).status, 200);
  assert.equal((await call('feedback', encuesta('SORIA-ANULADA'))).status, 403);
  assert.equal(all('SELECT * FROM feedback').length, 3);
});

test('se rechazan otras webs, otros formatos y cuerpos enormes', async () => {
  const { call } = setup();
  const body = { code: 'SORIA-BUENA' };
  assert.equal((await call('invite', body, { origin: 'https://otra.web' })).status, 403);
  assert.equal((await call('invite', body, { origin: 'https://soria.test' })).status, 200);
  assert.equal((await call('invite', body, { 'content-type': 'text/plain' })).status, 403);
  const trozos = new ReadableStream({ pull(c) { c.enqueue(new Uint8Array(3000).fill(32)); } });
  assert.equal((await call('waitlist', trozos)).status, 400);
  assert.equal((await call('waitlist', '[1]')).status, 400);
});

test('el límite de peticiones devuelve 429', async () => {
  const { call, env } = setup();
  env.LIM_INVITE = { limit: async () => ({ success: false }) };
  assert.equal((await call('invite', { code: 'SORIA-BUENA' })).status, 429);
});

test('cada solicitud nueva te avisa por correo, una sola vez', async () => {
  const { env, call, sent, settle } = setup();
  await call('waitlist', alta('ana@correo.com', { size: 5, source: 'tiktok' }));
  await settle();
  assert.equal(sent.length, 1);
  assert.equal(sent[0].to, 'yo@correo.com');
  assert.match(sent[0].subject, /ana@correo\.com/);
  assert.match(sent[0].text, /unas 5 personas/);
  assert.match(sent[0].text, /sin invitación todavía: 1/);
  await call('waitlist', alta('ana@correo.com')); // repetida: sin aviso
  await settle();
  assert.equal(sent.length, 1);
  env.failMail = true; // si el correo falla, la solicitud se guarda igual
  assert.equal((await call('waitlist', alta('bea@correo.com'))).status, 200);
  await settle();
  assert.equal(sent.length, 1);
});

test('encuesta: cuánto pagarían, en euros o «no lo sé»; las páginas antiguas siguen valiendo', async () => {
  const { call, all } = setup();
  const base = { code: 'SORIA-BUENA', rating: 4, again: 'si' };
  assert.equal((await call('feedback', { ...base, amount: 4.5 })).status, 200);
  assert.equal((await call('feedback', { ...base, code: 'SORIA-OTRA', amount: null })).status, 200);
  assert.equal((await call('feedback', { ...base, code: 'SORIA-OTRA', pay: 'menos' })).status, 200);
  for (const bad of [{ amount: -1 }, { amount: 9999 }, { amount: '5' }, {}]) assert.equal((await call('feedback', { ...base, ...bad })).status, 400, JSON.stringify(bad));
  const rows = all('SELECT pay, amount_cents FROM feedback ORDER BY id').map(r => [r.pay, r.amount_cents]);
  assert.deepEqual(rows, [['cifra', 450], ['nose', null], ['menos', null]]);
});

test('con anti-bots activo, solo entran solicitudes verificadas por Cloudflare', async () => {
  const { env, call, all } = setup();
  env.TURNSTILE_SECRET = 'secreto'; env.TURNSTILE_HOSTNAMES = 'sorianacion.com';
  const real = globalThis.fetch; const sentTokens = [];
  globalThis.fetch = async (url, init) => {
    const tok = new URLSearchParams(init.body).get('response'); sentTokens.push(tok);
    const ok = { bueno: { success: true, action: 'invitacion', hostname: 'sorianacion.com' },
      otraweb: { success: true, action: 'invitacion', hostname: 'evil.example' },
      otraaccion: { success: true, action: 'login', hostname: 'sorianacion.com' } }[tok] || { success: false };
    return new Response(JSON.stringify(ok), { status: 200 });
  };
  try {
    assert.equal((await call('waitlist', alta('sin@correo.com'))).status, 403);
    for (const tok of ['malo', 'otraweb', 'otraaccion']) assert.equal((await call('waitlist', alta(tok + '@correo.com', { turnstile: tok }))).status, 403, tok);
    assert.equal((await call('waitlist', alta('ana@correo.com', { turnstile: 'bueno' }))).status, 200);
    globalThis.fetch = async () => { throw new Error('caído'); };
    assert.equal((await call('waitlist', alta('bea@correo.com', { turnstile: 'bueno' }))).status, 403, 'si Cloudflare no responde, no entra');
  } finally { globalThis.fetch = real; }
  assert.deepEqual(all('SELECT email FROM waitlist').map(r => r.email), ['ana@correo.com']);
});
