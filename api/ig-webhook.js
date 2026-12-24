/* Coach JP · chat de Instagram DM con la API oficial de Meta (webhook).
 *
 *   GET  /api/ig-webhook  → verificación de Meta: devuelve hub.challenge
 *   POST /api/ig-webhook  → mensajes entrantes: responde 200 y contesta el DM
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   GEMINI_API_KEY   obligatoria (la misma de la landing)
 *   IG_VERIFY_TOKEN  obligatoria: texto inventado, igual al que se carga en Meta
 *   IG_ACCESS_TOKEN  obligatoria: token de la cuenta de Instagram
 *   META_APP_SECRET  recomendada: valida que el pedido venga de Meta.
 *                    Acepta varios secretos separados por coma.
 *
 * Usa la firma web de Vercel (exports GET/POST con Request) porque la firma de Meta
 * se calcula sobre el body crudo, sin parsear.
 */

const { createHash, createHmac, timingSafeEqual } = require('node:crypto');
const { generateReply } = require('./_gemini.js');

const GRAPH_VERSION = 'v27.0';
const LINKS = {
  ficha: 'https://juampiarmi.github.io/Coach-JP---Program-Builder/onboarding.html',
  whatsapp: 'https://wa.me/4915231631001',
};
const MAX_CHARS = 600;         // de un mensaje más largo se lee solo el comienzo
const MAX_TEXT_BYTES = 800;    // Instagram acepta 1000 bytes; queda lugar para los links
const SEND_TIMEOUT_MS = 10000;
const SENDER_LIMIT = 10;       // respuestas por persona cada 10 minutos (corta bucles con otros bots)
const SENDER_WINDOW_MS = 10 * 60000;

const UNAVAILABLE = `No pude responderte ahora. Probá de nuevo en un minuto o escribime por WhatsApp:\n${LINKS.whatsapp}`;

const env = (name) => (process.env[name] || '').trim();
const text = (body, status) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

function isEqual(a, b) {
  const hash = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function hasValidSignature(rawBody, header) {
  const secrets = env('META_APP_SECRET').split(',').map((s) => s.trim()).filter(Boolean);
  if (!secrets.length) {
    console.warn('ig-webhook: falta META_APP_SECRET, no se valida que el pedido venga de Meta.');
    return true;
  }
  return secrets.some((secret) =>
    isEqual(header || '', 'sha256=' + createHmac('sha256', secret).update(rawBody).digest('hex')));
}

/* Memoria de cada instancia: evita contestar dos veces si Meta reenvía un mensaje
   y limita cuánto se le responde a una misma persona. */
const seen = new Set();
const answered = new Map();

function isDuplicate(mid) {
  if (!mid) return false;
  if (seen.has(mid)) return true;
  if (seen.size > 5000) seen.clear();
  seen.add(mid);
  return false;
}

function isOverLimit(senderId, now = Date.now()) {
  if (answered.size > 5000) answered.clear();
  const recent = (answered.get(senderId) || []).filter((t) => now - t < SENDER_WINDOW_MS);
  if (recent.length >= SENDER_LIMIT) return true;
  recent.push(now);
  answered.set(senderId, recent);
  return false;
}

/* Deja solo los mensajes de texto escritos por un usuario. Meta puede mandarlos en
   entry.messaging o en entry.changes, según cómo esté configurada la app. */
function getUserMessages(payload) {
  if (payload?.object !== 'instagram' || !Array.isArray(payload.entry)) return [];
  return payload.entry.flatMap((entry) => {
    const changes = (entry?.changes || []).filter((c) => c?.field === 'messages').map((c) => c.value);
    return [...(entry?.messaging || []), ...changes]
      .filter((event) => {
        const message = event?.message;
        return event?.sender?.id && event.sender.id !== entry.id
          && typeof message?.text === 'string' && message.text.trim()
          && !message.is_echo && !message.is_deleted;
      })
      .map((event) => ({
        senderId: event.sender.id,
        mid: event.message.mid,
        text: event.message.text.trim().slice(0, MAX_CHARS),
      }));
  });
}

/* Texto plano para DM: sin restos de markdown y con las derivaciones como URL directa. */
function toDirectMessage({ reply, actions }) {
  let plain = reply
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1: $2')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[*-]\s+/gm, '')
    .replace(/\*/g, '');
  if (Buffer.byteLength(plain) > MAX_TEXT_BYTES) {
    plain = Buffer.from(plain).subarray(0, MAX_TEXT_BYTES).toString().replace(/\s+\S*$/, '') + '…';
  }
  return [plain, ...actions.map((name) => LINKS[name])].join('\n\n');
}

async function sendMessage(senderId, reply) {
  const token = env('IG_ACCESS_TOKEN');
  // Los tokens de Facebook Login empiezan con EAA; los de Instagram Login, con IG.
  const host = token.startsWith('EAA') ? 'graph.facebook.com' : 'graph.instagram.com';
  const res = await fetch(`https://${host}/${GRAPH_VERSION}/me/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ recipient: { id: senderId }, message: { text: reply } }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Instagram → ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function answer({ senderId, text: message }) {
  try {
    const result = await generateReply(env('GEMINI_API_KEY'), [{ role: 'user', parts: [{ text: message }] }]);
    await sendMessage(senderId, result.reply ? toDirectMessage(result) : UNAVAILABLE);
  } catch (err) {
    console.error('ig-webhook:', err.message);
  }
}

/* Vercel deja seguir trabajando después de responder con waitUntil. Es lo mismo que hace
   el paquete @vercel/functions, sin sumar una dependencia. Si no está disponible, se
   espera a terminar antes de contestarle a Meta. */
async function runInBackground(work) {
  const context = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
  if (typeof context?.waitUntil === 'function') context.waitUntil(work);
  else await work;
}

exports.GET = function GET(request) {
  const query = new URL(request.url).searchParams;
  const expected = env('IG_VERIFY_TOKEN');
  if (!expected) console.error('ig-webhook: falta IG_VERIFY_TOKEN en las variables de entorno de Vercel.');
  const valid = expected
    && query.get('hub.mode') === 'subscribe'
    && isEqual(query.get('hub.verify_token') || '', expected);
  return valid ? text(query.get('hub.challenge') || '', 200) : text('Forbidden', 403);
};

exports.POST = async function POST(request) {
  const rawBody = Buffer.from(await request.arrayBuffer());
  if (!hasValidSignature(rawBody, request.headers.get('x-hub-signature-256'))) {
    console.error('ig-webhook: firma inválida. Revisar META_APP_SECRET.');
    return text('Invalid signature', 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString());
  } catch {
    return text('Invalid JSON', 400);
  }

  const missing = ['GEMINI_API_KEY', 'IG_ACCESS_TOKEN'].filter((name) => !env(name));
  if (missing.length) {
    console.error(`ig-webhook: falta ${missing.join(' y ')} en las variables de entorno de Vercel.`);
    return text('EVENT_RECEIVED', 200);
  }

  const messages = getUserMessages(payload).filter((m) => !isDuplicate(m.mid) && !isOverLimit(m.senderId));
  if (messages.length) await runInBackground(Promise.all(messages.map(answer)));
  return text('EVENT_RECEIVED', 200);
};
