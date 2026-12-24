/* Coach JP · chat de Instagram DM vía ManyChat (External Request, servidor a servidor).
 *
 *   POST /api/ig-chat  → { message: '...', secret?: '...' }
 *                        responde siempre { reply: '...' } en texto plano
 *
 * El secreto va en el body (secret) o en el header x-ig-secret.
 * Variables de entorno: GEMINI_API_KEY, GEMINI_MODEL (opcional) y MANYCHAT_SECRET.
 */

const { createHash, timingSafeEqual } = require('node:crypto');
const { generateReply } = require('./_gemini.js');

const LINKS = {
  ficha: 'https://juampiarmi.github.io/Coach-JP---Program-Builder/onboarding.html',
  whatsapp: 'https://wa.me/4915231631001',
};
const MAX_CHARS = 600;        // de un mensaje más largo se lee solo el comienzo
const MAX_TEXT_CHARS = 800;   // Instagram corta en 1000; queda lugar para el link
// ManyChat corta a los 10 s: hay que responder antes, aunque sea con el aviso.
const TIME_LIMITS = { timeoutMs: 4000, totalMs: 8000 };

const NOT_TEXT = 'Por acá solo puedo leer texto. Contame tu consulta en un mensaje escrito y te respondo.';
const UNAVAILABLE = `No pude responderte ahora. Probá de nuevo en un minuto o escribime por WhatsApp:\n${LINKS.whatsapp}`;

function isSecret(value, expected) {
  const hash = (text) => createHash('sha256').update(text).digest();
  return typeof value === 'string' && timingSafeEqual(hash(value.trim()), hash(expected));
}

/* Texto plano para DM: sin restos de markdown y con las derivaciones como URL directa. */
function toDirectMessage({ reply, actions }) {
  let text = reply
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '$1: $2')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[*-]\s+/gm, '')
    .replace(/\*/g, '');
  if (text.length > MAX_TEXT_CHARS) text = text.slice(0, MAX_TEXT_CHARS).replace(/\s+\S*$/, '') + '…';
  return [text, ...actions.map((name) => LINKS[name])].join('\n\n');
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const send = (status, reply) => res.status(status).json({ reply });

  if (req.method !== 'POST') return send(405, 'Usá el método POST.');

  let body = {};
  try {
    // Vercel parsea req.body al leerlo y tira error si el JSON es inválido.
    body = req.body || {};
  } catch {
    console.error('ig-chat: el body no es un JSON válido. Revisar el External Request en ManyChat.');
  }

  const expected = (process.env.MANYCHAT_SECRET || '').trim();
  if (!expected) console.warn('ig-chat: falta MANYCHAT_SECRET, el endpoint está abierto a cualquiera.');
  else if (!isSecret(body.secret, expected) && !isSecret(req.headers['x-ig-secret'], expected)) {
    return send(401, 'No autorizado.');
  }

  // Desde acá se responde 200 aunque algo falle: ManyChat descarta el reply de los demás códigos.
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, MAX_CHARS) : '';
  if (!message) return send(200, NOT_TEXT);

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    console.error('Falta GEMINI_API_KEY en las variables de entorno de Vercel.');
    return send(200, UNAVAILABLE);
  }

  const result = await generateReply(apiKey, [{ role: 'user', parts: [{ text: message }] }], TIME_LIMITS);
  return send(200, result.reply ? toDirectMessage(result) : UNAVAILABLE);
};
