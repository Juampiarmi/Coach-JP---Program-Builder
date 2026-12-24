/* Coach JP · backend del chat de landing.html (Vercel Serverless Function).
 *
 *   GET  /api/chat  → diagnóstico: dice si la clave está cargada (nunca la muestra)
 *   POST /api/chat  → { messages: [{ role: 'user' | 'assistant', content: '...' }] }
 *                     responde { reply: '...', actions: ['ficha' | 'whatsapp'] }
 *
 * Variables de entorno (Vercel → Settings → Environment Variables):
 *   GEMINI_API_KEY  obligatoria
 *   GEMINI_MODEL    opcional: cambia el modelo sin tocar código
 *
 * Las reglas de Coach JP, los modelos y los reintentos están en _gemini.js.
 */

const { generateReply, MAX_REPLY_CHARS } = require('./_gemini.js');

const ALLOWED_ORIGINS = ['https://juampiarmi.github.io'];
const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const MAX_MESSAGES = 12;        // cuánto historial se le manda al modelo
const MAX_CHARS = 600;          // largo máximo de cada mensaje del visitante
const RATE_LIMIT = 12;          // mensajes por minuto y por IP

/* Freno básico contra abuso. Vive en la memoria de cada instancia: corta ráfagas,
   no reemplaza a los límites de cuota de Google. */
const hits = new Map();
function isRateLimited(ip, now = Date.now()) {
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= RATE_LIMIT) return true;
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

function isAllowedOrigin(origin) {
  return ALLOWED_ORIGINS.includes(origin) || LOCALHOST.test(origin);
}

/* Valida el historial y lo pasa al formato de Gemini. Devuelve null si no sirve. */
function toContents(messages) {
  if (!Array.isArray(messages) || !messages.length) return null;
  const contents = [];
  for (const m of messages.slice(-MAX_MESSAGES)) {
    const isUser = m?.role === 'user';
    if (!isUser && m?.role !== 'assistant') return null;
    if (typeof m.content !== 'string' || !m.content.trim()) return null;
    if (m.content.length > (isUser ? MAX_CHARS : MAX_REPLY_CHARS)) return null;
    contents.push({ role: isUser ? 'user' : 'model', parts: [{ text: m.content.trim() }] });
  }
  while (contents.length && contents[0].role !== 'user') contents.shift();
  return contents.at(-1)?.role === 'user' ? contents : null;
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || '';
  const allowed = isAllowedOrigin(origin);

  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: Boolean(apiKey),
      mensaje: apiKey
        ? 'Función activa y GEMINI_API_KEY cargada. Ya podés pegar esta URL en landing.html.'
        : 'Función activa, pero falta GEMINI_API_KEY. Cargala en Vercel y hacé Redeploy.',
    });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  if (!allowed) return res.status(403).json({ error: 'origin_not_allowed' });
  if (!apiKey) {
    console.error('Falta GEMINI_API_KEY en las variables de entorno de Vercel.');
    return res.status(500).json({ error: 'not_configured' });
  }

  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (isRateLimited(ip)) return res.status(429).json({ error: 'rate_limited' });

  let contents = null;
  try {
    // Vercel parsea req.body al leerlo y tira error si el JSON es inválido.
    contents = toContents(req.body?.messages);
  } catch { /* cae en el 400 */ }
  if (!contents) return res.status(400).json({ error: 'invalid_messages' });

  const result = await generateReply(apiKey, contents);
  if (result.reply) return res.status(200).json(result);
  const quota = result.errorStatus === 429;
  return res.status(quota ? 429 : 502).json({ error: quota ? 'quota_exceeded' : 'ai_unavailable' });
};
