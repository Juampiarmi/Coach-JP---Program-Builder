// Pruebas del webhook de Instagram, con Gemini y Meta simulados (no gasta cuota ni manda DM).
// Correr con:  node --test tests/chat/ig-webhook.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const { GET, POST } = require('../../api/ig-webhook.js');
const webHandler = require('../../api/chat.js');

const URL_BASE = 'https://ejemplo.vercel.app/api/ig-webhook';
const FICHA = 'https://juampiarmi.github.io/Coach-JP---Program-Builder/onboarding.html';
const CONTEXT = Symbol.for('@vercel/request-context');
let n = 0;

const dm = (message = {}, sender = `user-${++n}`) => ({
  object: 'instagram',
  entry: [{ id: 'cuenta-jp', messaging: [{ sender: { id: sender }, recipient: { id: 'cuenta-jp' }, message: { mid: `mid-${++n}`, text: 'hola', ...message } }] }],
});
const sign = (raw, secret) => 'sha256=' + createHmac('sha256', secret).update(raw).digest('hex');

function post(payload, { secret = 'app-secret', signature } = {}) {
  const raw = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const headers = { 'x-hub-signature-256': signature ?? sign(raw, secret) };
  return POST(new Request(URL_BASE, { method: 'POST', body: raw, headers }));
}

const gemini = [];
const sent = [];
const logs = [];
function mock(...replies) {
  gemini.length = sent.length = 0;
  global.fetch = async (url, init) => {
    if (!init.body) return Response.json({ error: { message: 'no es un usuario', code: 100 } }, { status: 400 });
    const body = JSON.parse(init.body);
    if (!url.includes('generativelanguage')) {
      sent.push({ url, auth: init.headers.Authorization, body });
      return Response.json({ message_id: 'x' });
    }
    gemini.push({ url, body });
    const r = replies[Math.min(gemini.length, replies.length) - 1];
    return typeof r === 'number'
      ? new Response('error', { status: r })
      : Response.json({ candidates: [{ content: { parts: [{ text: r }] } }] });
  };
}

test.beforeEach(() => {
  Object.assign(process.env, { GEMINI_API_KEY: 'g', IG_VERIFY_TOKEN: 'verif', IG_ACCESS_TOKEN: 'IGtoken', META_APP_SECRET: 'app-secret' });
  delete process.env.GEMINI_MODEL;
  delete globalThis[CONTEXT];
  logs.length = 0;
  console.log = console.error = console.warn = (...args) => logs.push(args.join(' '));
  mock('Hola');
});

test('GET: devuelve el challenge exacto solo con el token correcto', async () => {
  const verify = async (q) => GET(new Request(`${URL_BASE}?${new URLSearchParams(q)}`));
  const good = { 'hub.mode': 'subscribe', 'hub.verify_token': 'verif', 'hub.challenge': '1158201444' };
  const ok = await verify(good);
  assert.equal(ok.status, 200);
  assert.match(ok.headers.get('content-type'), /^text\/plain/);
  assert.equal(await ok.text(), '1158201444');
  assert.equal((await verify({ ...good, 'hub.verify_token': 'otro' })).status, 403);
  assert.equal((await verify({ ...good, 'hub.mode': 'otro' })).status, 403);
  assert.equal((await verify({})).status, 403);
  delete process.env.IG_VERIFY_TOKEN;
  assert.equal((await verify({ ...good, 'hub.verify_token': '' })).status, 403);
});

test('POST: responde el DM al remitente con el token en el header', async () => {
  mock('**Dale**, completá la [ficha](https://x.com/a).\n[[FICHA]]');
  const res = await post(dm({}, 'ana'));
  assert.equal(res.status, 200);
  assert.deepEqual(sent, [{
    url: 'https://graph.instagram.com/v27.0/me/messages',
    auth: 'Bearer IGtoken',
    body: { recipient: { id: 'ana' }, message: { text: `Dale, completá la ficha: https://x.com/a.\n\n${FICHA}` } },
  }]);
  process.env.IG_ACCESS_TOKEN = 'EAAtoken';
  await post(dm({}, 'ana'));
  assert.equal(sent[1].url, 'https://graph.facebook.com/v27.0/me/messages');
  assert.equal(sent[1].body.messaging_type, 'RESPONSE');
  assert.deepEqual(sent[1].body.recipient, { id: 'ana' });
});

test('con un token de usuario usa el de la página vinculada a esa cuenta', async () => {
  process.env.IG_ACCESS_TOKEN = 'EAAusuario';
  const mocked = global.fetch;
  let lookups = 0;
  global.fetch = async (url, init) => {
    if (!url.includes('/me/accounts')) return mocked(url, init);
    lookups++;
    return Response.json({ data: [
      { id: '1', name: 'Otra', access_token: 'EAAotra', instagram_business_account: { id: 'otra-cuenta' } },
      { id: '2', name: 'Coach JP', access_token: 'EAApagina', instagram_business_account: { id: 'cuenta-jp' } },
    ] });
  };
  await post(dm());
  await post(dm());
  assert.deepEqual(sent.map((m) => m.auth), ['Bearer EAApagina', 'Bearer EAApagina']);
  assert.equal(lookups, 1);
  const res = await GET(new Request(`${URL_BASE}?diagnostico=verif`));
  const body = await res.text();
  assert.match(body, /Coach JP/);
  assert.doesNotMatch(body + logs.join(), /EAA/);
});

test('ignora ecos, borrados, adjuntos, lecturas y otros objetos', async () => {
  const read = dm();
  read.entry[0].messaging[0] = { sender: { id: 'ana' }, read: { mid: 'x' } };
  const events = [dm({ is_echo: true }), dm({ is_deleted: true }), dm({ text: undefined, attachments: [{}] }),
    dm({ text: '  ' }), dm({}, 'cuenta-jp'), read, { ...dm(), object: 'page' }, {}, { object: 'instagram', entry: [null] }];
  for (const event of events) assert.equal((await post(event)).status, 200);
  assert.equal(gemini.length + sent.length, 0);
});

test('acepta también el formato entry.changes', async () => {
  const value = dm({}, 'ana').entry[0].messaging[0];
  await post({ object: 'instagram', entry: [{ id: 'cuenta-jp', changes: [{ field: 'messages', value }, { field: 'comments', value }] }] });
  assert.equal(sent.length, 1);
});

test('firma: rechaza lo que no viene de Meta y acepta varios secretos', async () => {
  assert.equal((await post(dm(), { secret: 'otro' })).status, 401);
  assert.equal((await post(dm(), { signature: '' })).status, 401);
  assert.equal(gemini.length, 0);
  process.env.META_APP_SECRET = 'uno, dos';
  assert.equal((await post(dm(), { secret: 'dos' })).status, 200);
  // Meta escapa los acentos: la firma tiene que salir del body crudo
  const escaped = JSON.stringify(dm({ text: 'sesión' })).replace('ó', '\\u00f3');
  assert.equal((await post(escaped, { secret: 'uno' })).status, 200);
  delete process.env.META_APP_SECRET;
  assert.equal((await post(dm(), { signature: '' })).status, 200);
  assert.equal(sent.length, 3);
  assert.equal((await post('{roto')).status, 400);
});

test('no contesta dos veces un reenvío y frena bucles por persona', async () => {
  const repeated = dm();
  await post(repeated);
  await post(repeated);
  assert.equal(sent.length, 1);
  sent.length = 0;
  for (let i = 0; i < 14; i++) await post(dm({}, 'otro-bot'));
  assert.equal(sent.length, 10);
});

test('en Vercel contesta el 200 sin esperar a Gemini', async () => {
  const pending = [];
  globalThis[CONTEXT] = { get: () => ({ waitUntil: (p) => pending.push(p) }) };
  let release;
  const mocked = global.fetch;
  global.fetch = async (...args) => { await new Promise((r) => { release = r; }); global.fetch = mocked; return mocked(...args); };
  assert.equal((await post(dm())).status, 200);
  assert.equal(sent.length, 0);
  release();
  await Promise.all(pending);
  assert.equal(sent.length, 1);
});

test('reintentos: mismo modelo, respaldo y aviso final', async () => {
  mock(503, 'ok');
  await post(dm());
  assert.equal(sent[0].body.message.text, 'ok');
  assert.equal(gemini[0].url, gemini[1].url);
  mock(503);
  await post(dm());
  assert.equal(gemini.length, 3);
  assert.match(sent[0].body.message.text, /wa\.me/);
});

test('no supera los 1000 bytes de Instagram', async () => {
  mock('acción ñandú 💪 '.repeat(120) + '[[FICHA]][[WHATSAPP]]');
  await post(dm());
  const reply = sent[0].body.message.text;
  assert.ok(Buffer.byteLength(reply) <= 1000);
  assert.doesNotMatch(reply, /\uFFFD/);
  assert.ok(reply.includes(FICHA));
});

test('usa las mismas instrucciones y el mismo modelo que la landing', async () => {
  await post(dm());
  const res = { setHeader() {}, status() { return this; }, json() { return this; } };
  await webHandler({ method: 'POST', headers: { origin: 'https://juampiarmi.github.io' }, body: { messages: [{ role: 'user', content: 'hola' }] } }, res);
  assert.deepEqual(gemini[0], gemini[1]);
});

test('sin token o clave: 200 a Meta, sin gastar cuota; un error de Instagram no rompe', async () => {
  delete process.env.IG_ACCESS_TOKEN;
  assert.equal((await post(dm())).status, 200);
  assert.equal(gemini.length, 0);
  process.env.IG_ACCESS_TOKEN = 'IGvencido';
  const mocked = global.fetch;
  global.fetch = async (url, init) => (url.includes('instagram') ? new Response('expired', { status: 400 }) : mocked(url, init));
  assert.equal((await post(dm())).status, 200);
});

test('cada paso queda en los logs, sin mostrar el token', async () => {
  await post(dm({ text: 'consulta X' }, 'ana'));
  const all = logs.join('\n');
  for (const step of [/POST recibido/, /Texto recibido de ana: consulta X/, /Respuesta de Gemini: Hola/, /DM enviado \(200\)/]) assert.match(all, step);
  logs.length = 0;
  await post({ ...dm(), object: 'page' });
  assert.match(logs.join('\n'), /ERROR: el evento es de "page"/);
  logs.length = 0;
  await post(dm({ is_echo: true }));
  assert.match(logs.join('\n'), /Evento ignorado: eco/);
  logs.length = 0;
  const mocked = global.fetch;
  global.fetch = async (url, init) => (url.includes('instagram') ? Response.json({ error: { message: '(#100) Param x', code: 100 } }, { status: 400 }) : mocked(url, init));
  await post(dm());
  assert.ok(logs.includes('[ig-webhook] ERROR: Meta rechazó el envío (400)'));
  assert.ok(logs.includes('[ig-webhook] ERROR: mensaje: (#100) Param x'));
  assert.ok(logs.includes('[ig-webhook] ERROR: codigo: 100'));
  assert.doesNotMatch(all + logs.join('\n'), /IGtoken|app-secret/);
});

test('tolera el token pegado con comillas o con "Bearer"', async () => {
  for (const pasted of ['"IGtoken"', 'Bearer IGtoken']) {
    process.env.IG_ACCESS_TOKEN = pasted;
    await post(dm());
    assert.equal(sent.at(-1).auth, 'Bearer IGtoken');
  }
});

test('diagnóstico: pide el verify token y no muestra claves', async () => {
  const asked = [];
  global.fetch = async (url) => { asked.push(url); return Response.json({ error: { message: 'vencido', code: 190 } }, { status: 400 }); };
  const diag = (t) => GET(new Request(`${URL_BASE}?diagnostico=${t}`));
  assert.equal((await diag('otro')).status, 403);
  assert.equal((await diag('')).status, 403);
  assert.equal(asked.length, 0);
  const body = await (await diag('verif')).text();
  assert.equal(JSON.parse(body).cuenta.code, 190);
  assert.doesNotMatch(body + asked, /IGtoken|app-secret/);
});

test('diagnóstico: informa los webhooks de la app sin mostrar el secreto ni los DM', async () => {
  process.env.IG_ACCESS_TOKEN = 'EAApagina';
  global.fetch = async (url) => {
    if (url.includes('debug_token')) return Response.json({ data: { type: 'PAGE', app_id: '99', is_valid: true } });
    if (url.includes('/99/subscriptions')) return Response.json({ data: [{ object: 'page', active: true, callback_url: 'u', fields: [{ name: 'messages' }] }] });
    if (url.includes('/conversations')) return Response.json({ data: [{ id: 'privado', updated_time: '2026-12-24' }] });
    if (url.includes('/me?')) return Response.json({ id: '2', name: 'Coach JP' });
    return Response.json({ error: { message: 'x', code: 100 } }, { status: 400 });
  };
  const body = await (await GET(new Request(`${URL_BASE}?diagnostico=verif`))).text();
  const data = JSON.parse(body);
  assert.deepEqual(data.webhooksDeLaApp, [{ objeto: 'page', activo: true, url: 'u', campos: ['messages'] }]);
  assert.deepEqual(data.paginas[0].accesoALosDM, { ok: true, ultimaActividad: '2026-12-24' });
  assert.doesNotMatch(body, /EAA|app-secret|privado/);
});

test('diagnóstico: tolera restos de un link mal copiado, pero exige el token completo', async () => {
  delete process.env.IG_ACCESS_TOKEN;
  const diag = async (value) => (await GET(new Request(`${URL_BASE}?diagnostico=${value}`))).status;
  for (const value of ['verif](https://ejemplo.vercel.app/api/ig-webhook?diagnostico=verif)', 'verif)', 'verif%20', 'verif%60']) assert.equal(await diag(value), 200);
  for (const value of ['veri', 'verifx', 'Verif', '](verif', '%20']) assert.equal(await diag(value), 403);
});

test('explica el rechazo cuando el evento es el de ejemplo de Meta', async () => {
  const mocked = global.fetch;
  global.fetch = async (url, init) => (url.includes('instagram')
    ? Response.json({ error: { message: '(#100) Parameter error: You cannot send messages to this id', code: 100 } }, { status: 400 })
    : mocked(url, init));
  await post(dm({ text: 'random_text' }, '12334'));
  assert.match(logs.join('\n'), /remitente de ejemplo/);
});
