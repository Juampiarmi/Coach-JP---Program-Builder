// Pruebas del backend del chat, con Gemini simulado (no gasta cuota).
// Correr con:  node --test tests/chat/chat-api.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../../api/chat.js');

const SITE = 'https://juampiarmi.github.io';
const hola = { messages: [{ role: 'user', content: 'hola' }] };
let ip = 0;

async function call({ method = 'POST', origin = SITE, body = hola, from = `10.0.0.${++ip}` } = {}) {
  const out = { headers: {} };
  const res = {
    setHeader: (k, v) => { out.headers[k.toLowerCase()] = v; },
    status(code) { out.status = code; return this; },
    json(data) { out.body = data; return this; },
    end() { return this; },
  };
  await handler({ method, headers: { origin, 'x-forwarded-for': from }, body }, res);
  return out;
}

const calls = [];
function mockGemini(...responses) {
  calls.length = 0;
  global.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    const r = responses[Math.min(calls.length, responses.length) - 1];
    if (r instanceof Error) throw r;
    return typeof r === 'number'
      ? new Response('error', { status: r })
      : Response.json({ candidates: r === null ? [] : [{ content: { parts: [{ text: r }] } }] });
  };
}

test.beforeEach(() => {
  process.env.GEMINI_API_KEY = 'clave-de-prueba';
  delete process.env.GEMINI_MODEL;
  console.error = () => {};
  mockGemini('Hola');
});

test('CORS: acepta el sitio y localhost, rechaza el resto', async () => {
  for (const origin of [SITE, 'http://localhost:8080', 'http://127.0.0.1:5500']) {
    const r = await call({ method: 'OPTIONS', origin });
    assert.equal(r.status, 204);
    assert.equal(r.headers['access-control-allow-origin'], origin);
  }
  for (const origin of ['https://otro.com', 'http://localhost.otro.com', `${SITE}.otro.com`, '']) {
    const r = await call({ origin });
    assert.equal(r.status, 403);
    assert.equal(r.headers['access-control-allow-origin'], undefined);
  }
  assert.equal(calls.length, 0);
});

test('separa las marcas de derivación y limpia el markdown', async () => {
  mockGemini('**Dale**, completá la ficha.\n[[FICHA]]');
  const r = await call();
  assert.deepEqual(r.body, { reply: 'Dale, completá la ficha.', actions: ['ficha'] });
});

test('manda historial, instrucciones y clave por header (nunca en la URL)', async () => {
  await call({ body: { messages: [
    { role: 'assistant', content: 'saludo' },
    { role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'c' },
  ] } });
  const { url, init, body } = calls[0];
  assert.deepEqual(body.contents.map((c) => c.role), ['user', 'model', 'user']);
  assert.match(body.systemInstruction.parts[0].text, /Nutrirce/);
  assert.equal(init.headers['x-goog-api-key'], 'clave-de-prueba');
  assert.doesNotMatch(url, /clave-de-prueba/);
});

test('rechaza mensajes inválidos sin llamar a Gemini', async () => {
  const bad = [undefined, {}, { messages: [] }, { messages: [{ role: 'system', content: 'x' }] },
    { messages: [null] }, { messages: [{ role: 'user', content: 'x'.repeat(601) }] },
    { messages: [{ role: 'assistant', content: 'x' }] }];
  for (const body of bad) assert.equal((await call({ body: body ?? null })).status, 400);
  assert.equal(calls.length, 0);
});

test('modelo: usa GEMINI_MODEL y pasa al de respaldo si falla', async () => {
  process.env.GEMINI_MODEL = 'modelo-x';
  mockGemini(404, 'ok');
  assert.equal((await call()).body.reply, 'ok');
  assert.match(calls[0].url, /modelo-x:generateContent/);
  assert.equal(calls.length, 2);
});

test('reintenta el modelo principal si se demora o tiene una caída', async () => {
  const timeout = new DOMException('The operation was aborted due to timeout', 'TimeoutError');
  for (const failure of [timeout, 503]) {
    mockGemini(failure, 'ok');
    assert.equal((await call()).body.reply, 'ok');
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, calls[1].url);
  }
  mockGemini(timeout, timeout, 'respaldo');
  assert.equal((await call()).body.reply, 'respaldo');
  assert.notEqual(calls[2].url, calls[0].url);
  mockGemini(timeout);
  assert.equal((await call()).status, 502);
  assert.equal(calls.length, 3);
});

test('errores: cuota, clave inválida, sin clave y respuesta vacía', async () => {
  mockGemini(429);
  assert.equal((await call()).status, 429);
  assert.equal(calls.length, 2); // sin cuota no se insiste con el mismo modelo
  mockGemini(403);
  assert.equal((await call()).status, 502);
  assert.equal(calls.length, 1);
  mockGemini(null);
  assert.deepEqual((await call()).body.actions, ['whatsapp']);
  delete process.env.GEMINI_API_KEY;
  assert.equal((await call()).status, 500);
  assert.equal((await call({ method: 'GET' })).body.ok, false);
});

test('GET de diagnóstico no filtra la clave', async () => {
  const r = await call({ method: 'GET', origin: '' });
  assert.equal(r.body.ok, true);
  assert.doesNotMatch(JSON.stringify(r.body), /clave-de-prueba/);
});

test('limita la cantidad de mensajes por IP', async () => {
  const codes = [];
  for (let i = 0; i < 13; i++) codes.push((await call({ from: '9.9.9.9' })).status);
  assert.equal(codes.filter((c) => c === 200).length, 12);
  assert.equal(codes.at(-1), 429);
});
