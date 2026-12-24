// Pruebas del endpoint de Instagram, con Gemini simulado (no gasta cuota).
// Correr con:  node --test tests/chat/ig-chat-api.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../../api/ig-chat.js');
const webHandler = require('../../api/chat.js');

const FICHA = 'https://juampiarmi.github.io/Coach-JP---Program-Builder/onboarding.html';
const hola = { message: 'hola', secret: 's3creto' };

async function call({ method = 'POST', body = hola, headers = {}, using = handler, badJson = false } = {}) {
  const out = {};
  const res = {
    setHeader() {},
    status(code) { out.status = code; return this; },
    json(data) { out.body = data; return this; },
    end() { return this; },
  };
  const req = { method, headers };
  Object.defineProperty(req, 'body', { get() { if (badJson) throw new Error('Invalid JSON'); return body; } });
  await using(req, res);
  return out;
}

const calls = [];
function mockGemini(...responses) {
  calls.length = 0;
  global.fetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    const r = responses[Math.min(calls.length, responses.length) - 1];
    if (r === 'cuelga') {
      return new Promise((_, reject) => {
        const keepAlive = setTimeout(() => {}, 20000);
        init.signal.addEventListener('abort', () => { clearTimeout(keepAlive); reject(init.signal.reason); });
      });
    }
    return typeof r === 'number'
      ? new Response('error', { status: r })
      : Response.json({ candidates: [{ content: { parts: [{ text: r }] } }] });
  };
}

test.beforeEach(() => {
  process.env.GEMINI_API_KEY = 'clave-de-prueba';
  process.env.MANYCHAT_SECRET = 's3creto';
  delete process.env.GEMINI_MODEL;
  console.error = console.warn = () => {};
  mockGemini('Hola');
});

test('secreto: acepta body o header, rechaza el resto con 401', async () => {
  assert.equal((await call()).status, 200);
  assert.equal((await call({ body: { message: 'hola' }, headers: { 'x-ig-secret': 's3creto' } })).status, 200);
  calls.length = 0;
  for (const secret of [undefined, '', 'otro', 123, ['s3creto']]) {
    const r = await call({ body: { message: 'hola', secret } });
    assert.equal(r.status, 401);
    assert.deepEqual(Object.keys(r.body), ['reply']);
  }
  assert.equal((await call({ badJson: true })).status, 401);
  assert.equal(calls.length, 0);
  delete process.env.MANYCHAT_SECRET;
  assert.equal((await call({ body: { message: 'hola' } })).status, 200);
});

test('derivaciones: URL directa, sin marcas ni markdown', async () => {
  mockGemini('## Dale\n- **Completá** la [ficha](https://x.com/a).\n[[FICHA]]');
  assert.equal((await call()).body.reply, `Dale\nCompletá la ficha: https://x.com/a.\n\n${FICHA}`);
  mockGemini('Escribime. [[WHATSAPP]]');
  assert.equal((await call()).body.reply, 'Escribime.\n\nhttps://wa.me/4915231631001');
});

test('nunca supera el largo de un DM', async () => {
  mockGemini('palabra '.repeat(400) + '[[FICHA]][[WHATSAPP]]');
  const { reply } = (await call()).body;
  assert.ok(reply.length < 1000);
  assert.ok(reply.includes(FICHA));
});

test('mensajes sin texto o con JSON roto: responde sin llamar a Gemini', async () => {
  for (const message of [undefined, '', '  ', 5]) {
    const r = await call({ body: { message, secret: 's3creto' } });
    assert.equal(r.status, 200);
    assert.match(r.body.reply, /solo puedo leer texto/);
  }
  assert.equal((await call({ badJson: true, headers: { 'x-ig-secret': 's3creto' } })).status, 200);
  assert.equal(calls.length, 0);
});

test('usa las mismas instrucciones y el mismo modelo que la landing', async () => {
  await call();
  await call({ using: webHandler, headers: { origin: 'https://juampiarmi.github.io' }, body: { messages: [{ role: 'user', content: 'hola' }] } });
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], calls[1]);
});

test('reintenta y, si no hay caso, responde el aviso con 200', async () => {
  mockGemini(503, 'ok');
  assert.equal((await call()).body.reply, 'ok');
  assert.equal(calls[0].url, calls[1].url);
  mockGemini(429, 'respaldo');
  assert.equal((await call()).body.reply, 'respaldo');
  assert.notEqual(calls[0].url, calls[1].url);
  mockGemini(503);
  const r = await call();
  assert.equal(r.status, 200);
  assert.match(r.body.reply, /wa\.me/);
  assert.equal((await call({ method: 'GET' })).status, 405);
});

test('si Gemini se cuelga, contesta antes de los 10 s de ManyChat', async () => {
  mockGemini('cuelga');
  const start = Date.now();
  assert.match((await call()).body.reply, /wa\.me/);
  assert.ok(Date.now() - start < 9000);
});
