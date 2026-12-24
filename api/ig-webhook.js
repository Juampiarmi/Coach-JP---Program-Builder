/* Coach JP · chat de Instagram DM con la API oficial de Meta (webhook).
 *
 *   GET  /api/ig-webhook  → verificación de Meta: devuelve hub.challenge
 *   GET  /api/ig-webhook?diagnostico=IG_VERIFY_TOKEN
 *                         → qué variables faltan y qué dice Meta del token (no muestra claves)
 *   POST /api/ig-webhook  → mensajes entrantes: responde 200 y contesta el DM
 *
 * Cada paso queda en Vercel → Logs con el prefijo [ig-webhook].
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   GEMINI_API_KEY   obligatoria (la misma de la landing)
 *   IG_VERIFY_TOKEN  obligatoria: texto inventado, igual al que se carga en Meta
 *   IG_ACCESS_TOKEN  obligatoria: token de la cuenta de Instagram, de su página de Facebook
 *                    o de un usuario que administre esa página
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
const log = (...args) => console.log('[ig-webhook]', ...args);
const logError = (...args) => console.error('[ig-webhook] ERROR:', ...args);
// Tolera errores típicos al pegar el token en Vercel: comillas o el prefijo "Bearer".
const accessToken = () => env('IG_ACCESS_TOKEN').replace(/^["']|["']$/g, '').replace(/^Bearer\s+/i, '').trim();
// Los tokens de Facebook Login (usuario o página) empiezan con EAA; los de Instagram Login, con IG.
const isFacebookToken = (token) => token.startsWith('EAA');
const graphHost = (token) => (isFacebookToken(token) ? 'graph.facebook.com' : 'graph.instagram.com');
const graphUrl = (token, path, host = graphHost(token)) => `https://${host}/${GRAPH_VERSION}/${path}`;
const text = (body, status) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

function isEqual(a, b) {
  const hash = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

function hasValidSignature(rawBody, header) {
  const secrets = env('META_APP_SECRET').split(',').map((s) => s.trim()).filter(Boolean);
  if (!secrets.length) {
    console.warn('[ig-webhook] Falta META_APP_SECRET: no se valida que el pedido venga de Meta.');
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

/* Motivo para no contestar un evento, o null si es un texto escrito por un usuario. */
function skipReason(event, accountId) {
  const message = event?.message;
  if (!message) return `no es un mensaje (${Object.keys(event || {}).join(', ') || 'vacío'})`;
  if (message.is_echo) return 'eco: lo mandó la propia cuenta';
  if (message.is_deleted) return 'mensaje eliminado';
  if (!event.sender?.id) return 'no trae remitente';
  if (event.sender.id === accountId) return 'lo mandó la propia cuenta';
  if (typeof message.text !== 'string' || !message.text.trim()) return 'no trae texto (foto, audio, sticker, etc.)';
  if (isDuplicate(message.mid)) return 'reenvío de un mensaje ya contestado';
  if (isOverLimit(event.sender.id)) return `límite de ${SENDER_LIMIT} respuestas por persona cada 10 minutos`;
  return null;
}

/* Meta puede mandar los mensajes en entry.messaging o en entry.changes, según la app. */
function getUserMessages(payload) {
  if (payload?.object !== 'instagram') {
    logError(`el evento es de "${payload?.object}", no de "instagram". Si dice "page", en Meta está suscripto`
      + ' Messenger (la página) y falta suscribir el campo messages del objeto Instagram.');
    return [];
  }
  const messages = [];
  for (const entry of Array.isArray(payload.entry) ? payload.entry : []) {
    const changes = (entry?.changes || []).filter((c) => c?.field === 'messages').map((c) => c.value);
    const events = [...(entry?.messaging || []), ...changes];
    if (!events.length) log('Entrada ignorada: no trae mensajes. Campos:', Object.keys(entry || {}).join(', '));
    for (const event of events) {
      const reason = skipReason(event, entry.id);
      if (reason) log('Evento ignorado:', reason);
      else messages.push({ senderId: event.sender.id, accountId: entry.id, text: event.message.text.trim().slice(0, MAX_CHARS) });
    }
  }
  return messages;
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

/* Consulta de solo lectura a Meta. Devuelve los datos o { status, error, code }. */
async function askMeta(token, path, { host, timeoutMs = SEND_TIMEOUT_MS } = {}) {
  try {
    const res = await fetch(graphUrl(token, path, host), {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const data = await res.json();
    return res.ok ? data : { status: res.status, error: data.error?.message, code: data.error?.code };
  } catch (err) {
    return { error: err.message };
  }
}

const PAGES_PATH = 'me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=100';
let pageTokenCache = {};

/* Los DM se mandan con el token de la página. Si se cargó uno de usuario, se busca el de la
   página vinculada a la cuenta de Instagram que recibió el mensaje. */
async function getSendToken(accountId) {
  const token = accessToken();
  if (!isFacebookToken(token)) return token;
  const key = `${accountId}:${token}`;
  if (!pageTokenCache[key]) {
    const pages = await askMeta(token, PAGES_PATH);
    const page = pages.data?.find((p) => p.instagram_business_account?.id === accountId && p.access_token);
    if (!page) {
      // Con un token de página esta consulta falla siempre: es lo esperado y se usa tal cual.
      log('Se usa IG_ACCESS_TOKEN tal cual:', pages.error || `ninguna página del token tiene vinculada la cuenta ${accountId}`);
      return token;
    }
    log(`IG_ACCESS_TOKEN es de usuario: se usa el token de la página "${page.name}"`);
    pageTokenCache = { [key]: page.access_token };
  }
  return pageTokenCache[key];
}

/* Envía el DM y devuelve { ok, status, data }. No tira error si Meta lo rechaza. */
async function postMessage(token, recipientId, reply) {
  const body = { recipient: { id: recipientId }, message: { text: reply } };
  // Lo pide la API de páginas; la de Instagram Login no lo usa.
  if (isFacebookToken(token)) body.messaging_type = 'RESPONSE';
  const res = await fetch(graphUrl(token, 'me/messages'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

const summarizeError = (error = {}) => ({
  mensaje: error.message, codigo: error.code, subcodigo: error.error_subcode, tipo: error.type, detalle: error.error_user_msg, fbtrace: error.fbtrace_id,
});
let lastSend = 'ninguno desde que arrancó esta instancia';

async function sendMessage(senderId, accountId, reply) {
  const token = await getSendToken(accountId);
  log(`Enviando DM a ${senderId} por ${graphHost(token)}`);
  const { ok, status, data } = await postMessage(token, senderId, reply);
  lastSend = { hora: new Date().toISOString(), ok, status, ...(ok ? {} : { error: summarizeError(data.error) }) };
  if (ok) return log(`DM enviado (${status}). message_id:`, data.message_id);
  // Una línea por dato: la vista previa de Vercel corta las líneas largas.
  logError(`Meta rechazó el envío (${status})`);
  for (const [name, value] of Object.entries(summarizeError(data.error))) {
    if (value !== undefined) logError(`${name}: ${value}`);
  }
}

async function answer({ senderId, accountId, text: message }) {
  try {
    log(`Texto recibido de ${senderId}:`, message);
    const result = await generateReply(env('GEMINI_API_KEY'), [{ role: 'user', parts: [{ text: message }] }]);
    if (result.reply) log('Respuesta de Gemini:', result.reply, result.actions);
    else logError(`Gemini no respondió (${result.errorStatus || 'demora o red'}). Se manda el aviso con WhatsApp.`);
    await sendMessage(senderId, accountId, result.reply ? toDirectMessage(result) : UNAVAILABLE);
  } catch (err) {
    logError(err.message);
  }
}

/* Qué objetos y campos manda Meta a este webhook. Solo se puede consultar con el secreto de la app. */
async function getAppSubscriptions(appId) {
  const [secret] = env('META_APP_SECRET').split(',').map((s) => s.trim()).filter(Boolean);
  if (!appId || !secret) return 'cargar META_APP_SECRET para poder consultarlo';
  const result = await askMeta(`${appId}|${secret}`, `${appId}/subscriptions`, { host: 'graph.facebook.com' });
  if (!result.data) return result;
  return result.data.map((s) => ({ objeto: s.object, activo: s.active, url: s.callback_url, campos: (s.fields || []).map((f) => f.name) }));
}

/* Dice qué variables faltan, de quién es el token, qué permisos tiene y qué está suscripto. */
async function diagnose() {
  const token = accessToken();
  const result = {
    variables: Object.fromEntries(['GEMINI_API_KEY', 'IG_ACCESS_TOKEN', 'META_APP_SECRET'].map((n) => [n, Boolean(env(n))])),
  };
  if (!token) return result;

  if (!isFacebookToken(token)) {
    result.tipoDeToken = token.startsWith('IG') ? 'Instagram' : 'desconocido';
    [result.cuenta, result.suscripciones] = await Promise.all([
      askMeta(token, 'me?fields=user_id,username,account_type'),
      askMeta(token, 'me/subscribed_apps'),
    ]);
    return result;
  }

  const [info, pages] = await Promise.all([
    askMeta(token, `debug_token?input_token=${encodeURIComponent(token)}`),
    askMeta(token, PAGES_PATH),
  ]);
  const date = (seconds) => (seconds ? new Date(seconds * 1000).toISOString() : 'no vence');
  result.token = info.data
    ? { tipo: info.data.type, app: info.data.application, valido: info.data.is_valid, vence: date(info.data.expires_at), permisos: info.data.scopes }
    : info;
  // Se copian los campos uno por uno para no devolver nunca el access_token de la página.
  const describe = async (page, pageToken) => {
    const summary = { nombre: page.name, instagram: page.instagram_business_account || 'sin cuenta de Instagram vinculada' };
    if (!pageToken) return { ...summary, acceso: 'el token no da acceso a la página' };
    const [subscriptions, chats] = await Promise.all([
      askMeta(pageToken, `${page.id}/subscribed_apps`),
      askMeta(pageToken, `${page.id}/conversations?platform=instagram&fields=updated_time&limit=1`, { timeoutMs: 40000 }),
    ]);
    return {
      ...summary,
      suscripciones: subscriptions,
      // Solo la fecha: alcanza para saber si la app ve los DM, sin mostrar con quién ni qué dicen.
      accesoALosDM: chats.data ? { ok: true, ultimaActividad: chats.data[0]?.updated_time || 'sin conversaciones' } : chats,
    };
  };
  if (pages.data) {
    result.paginas = await Promise.all(pages.data.map((page) => describe(page, page.access_token)));
  } else {
    const page = await askMeta(token, 'me?fields=id,name,instagram_business_account{id,username}');
    result.paginas = page.id ? [await describe(page, token)] : page;
  }
  // Destinatario inexistente: no le llega a nadie, pero Meta valida formato, token y permisos.
  const probe = async (type) => {
    const res = await fetch(graphUrl(token, 'me/messages'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ recipient: { id: '12334' }, message: { text: 'prueba' }, ...type }),
    });
    return summarizeError((await res.json()).error);
  };
  result.ultimoEnvio = lastSend;
  [result.pruebaConTipo, result.pruebaSinTipo] = await Promise.all([probe({ messaging_type: 'RESPONSE' }), probe({})]);
  result.webhooksDeLaApp = await getAppSubscriptions(info.data?.app_id);
  return result;
}

/* Vercel deja seguir trabajando después de responder con waitUntil. Es lo mismo que hace
   el paquete @vercel/functions, sin sumar una dependencia. Si no está disponible, se
   espera a terminar antes de contestarle a Meta. */
async function runInBackground(work) {
  const context = globalThis[Symbol.for('@vercel/request-context')]?.get?.();
  if (typeof context?.waitUntil === 'function') context.waitUntil(work);
  else await work;
}

exports.GET = async function GET(request) {
  const query = new URL(request.url).searchParams;
  const expected = env('IG_VERIFY_TOKEN');
  if (!expected) logError('falta IG_VERIFY_TOKEN en las variables de entorno de Vercel.');
  const isToken = (value) => Boolean(expected) && isEqual(value || '', expected);

  if (query.has('diagnostico')) {
    // Al copiar el link desde un chat suele quedar algo pegado al final: "token](https://...", "token)".
    const value = query.get('diagnostico');
    const allowed = isToken(value) || isToken(value.trim().split(/[\s\])}>"'`]/)[0]);
    log('Diagnóstico:', allowed ? 'autorizado' : 'rechazado, el valor no coincide con IG_VERIFY_TOKEN');
    if (!allowed) return text('El valor de ?diagnostico= no coincide con IG_VERIFY_TOKEN. Tiene que ser exactamente el mismo, sin nada agregado.', 403);
    return text(JSON.stringify(await diagnose(), null, 2), 200);
  }
  const valid = query.get('hub.mode') === 'subscribe' && isToken(query.get('hub.verify_token'));
  log('Verificación de Meta:', valid ? 'correcta' : 'rechazada');
  return valid ? text(query.get('hub.challenge') || '', 200) : text('Forbidden', 403);
};

exports.POST = async function POST(request) {
  const rawBody = Buffer.from(await request.arrayBuffer());
  const signature = request.headers.get('x-hub-signature-256');
  log(`POST recibido: ${rawBody.length} bytes, ${signature ? 'con' : 'sin'} firma`);
  if (!hasValidSignature(rawBody, signature)) {
    logError('firma inválida. Revisar META_APP_SECRET.');
    return text('Invalid signature', 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString());
  } catch {
    logError('el body no es un JSON válido.');
    return text('Invalid JSON', 400);
  }

  const missing = ['GEMINI_API_KEY', 'IG_ACCESS_TOKEN'].filter((name) => !env(name));
  if (missing.length) {
    logError(`falta ${missing.join(' y ')} en las variables de entorno de Vercel.`);
    return text('EVENT_RECEIVED', 200);
  }

  const messages = getUserMessages(payload);
  if (messages.length) await runInBackground(Promise.all(messages.map(answer)));
  return text('EVENT_RECEIVED', 200);
};
