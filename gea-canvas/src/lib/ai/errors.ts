/**
 * Errores de Google Gemini, transparentes: se lee el cuerpo real de la respuesta (código HTTP, status y
 * `ErrorInfo.reason`) y se traduce a qué ajustar en Google Cloud / AI Studio, sin esconder el motivo técnico.
 */

export class AiError extends Error {
  /** Código HTTP (400, 403, 429…). */
  code?: number;
  /** Status de Google (INVALID_ARGUMENT, PERMISSION_DENIED…). */
  status?: string;
  /** Motivo exacto (API_KEY_INVALID, SERVICE_DISABLED…). */
  reason?: string;
  /** Línea técnica tal como la devuelve Google. */
  technical: string;
  /** Qué hacer para arreglarlo. */
  hint?: string;
  link?: { href: string; label: string };
  /** Con otro modelo podría funcionar (modelo no habilitado, cuota de ese modelo, no soportado). */
  retryOtherModel: boolean;

  constructor(message: string, o: Partial<Omit<AiError, 'message'>> & { technical?: string } = {}) {
    super(message);
    this.name = 'AiError';
    this.code = o.code;
    this.status = o.status;
    this.reason = o.reason;
    this.technical = o.technical ?? '';
    this.hint = o.hint;
    this.link = o.link;
    this.retryOtherModel = o.retryOtherModel ?? false;
  }
}

/** Quita espacios, saltos de línea y comillas que se cuelan al copiar y pegar la key. */
export const cleanKey = (k: string) => k.replace(/["'`\s]/g, '');

/** Las keys de la Gemini API (AI Studio / Google Cloud) empiezan con "AIza" y tienen 39 caracteres. */
export const looksLikeGeminiKey = (k: string) => /^AIza[0-9A-Za-z_-]{35}$/.test(cleanKey(k));

interface GoogleErrorBody {
  code?: number;
  status?: string;
  message?: string;
  details?: { '@type'?: string; reason?: string; metadata?: Record<string, string>; links?: { url: string; description?: string }[] }[];
}

/** El SDK pone el cuerpo JSON de la respuesta dentro de `message`; se extrae el objeto `error`. */
function parseBody(raw: string): GoogleErrorBody | null {
  const i = raw.indexOf('{');
  if (i < 0) return null;
  try {
    const j = JSON.parse(raw.slice(i));
    return (j.error ?? j) as GoogleErrorBody;
  } catch {
    return null;
  }
}

const AISTUDIO = { href: 'https://aistudio.google.com/app/apikey', label: 'Abrir AI Studio · API keys' };
const CREDENTIALS = { href: 'https://console.cloud.google.com/apis/credentials', label: 'Abrir Google Cloud · Credenciales' };
const API_LIBRARY = { href: 'https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com', label: 'Habilitar Generative Language API' };
const QUOTAS = { href: 'https://aistudio.google.com/app/usage', label: 'Ver uso y cuotas' };

const origin = () => (typeof window !== 'undefined' ? window.location.origin : 'https://juampiarmi.github.io');

/** Convierte cualquier error de una llamada a Gemini en un AiError claro. `model` = modelo que se estaba usando. */
export function explain(e: unknown, model: string): AiError {
  if (e instanceof AiError) return e;
  const status = (e as { status?: number })?.status;
  const raw = e instanceof Error ? e.message : String(e);

  // sin respuesta: red caída, bloqueador o firewall
  if (e instanceof TypeError || /Failed to fetch|NetworkError|Load failed/i.test(raw)) {
    return new AiError('No hubo conexión con Google.', {
      technical: `NETWORK — ${raw}`,
      hint: 'Revisá la conexión a internet. Un bloqueador de anuncios, una VPN o la red del lugar pueden estar filtrando generativelanguage.googleapis.com.',
    });
  }
  if (typeof status !== 'number') return e instanceof Error ? new AiError(e.message, { technical: raw }) : new AiError(raw, { technical: raw });

  const body = parseBody(raw);
  const info = body?.details?.find((d) => d.reason);
  const reason = info?.reason;
  const gStatus = body?.status;
  const gMsg = body?.message ?? raw;
  const technical = `${body?.code ?? status} ${gStatus ?? ''}${reason ? ` · ${reason}` : ''} — ${gMsg}`.replace(/\s+/g, ' ').trim();
  const base = { code: body?.code ?? status, status: gStatus, reason, technical };

  switch (reason) {
    case 'API_KEY_INVALID':
      return new AiError('La API key no es válida.', {
        ...base,
        hint: 'Puede estar incompleta, mal copiada o haber sido borrada. Copiala de nuevo desde AI Studio (o desde Credenciales en Google Cloud) y pegala acá.',
        link: AISTUDIO,
      });
    case 'API_KEY_HTTP_REFERRER_BLOCKED':
      return new AiError('Google rechazó el pedido por la restricción de sitios web (HTTP referrer) de la key.', {
        ...base,
        hint: `En Google Cloud › Credenciales › tu key › “Restricciones de aplicaciones”, agregá ${origin()}/* (y http://localhost:3100/* si la usás en tu compu). O dejala sin restricción de sitios.`,
        link: CREDENTIALS,
      });
    case 'API_KEY_SERVICE_BLOCKED':
      return new AiError('La key tiene “Restricciones de API” y no incluye la Generative Language API.', {
        ...base,
        hint: 'En Google Cloud › Credenciales › tu key › “Restricciones de API”, sumá “Generative Language API” a la lista (o quitá la restricción).',
        link: CREDENTIALS,
      });
    case 'API_KEY_IOS_APP_BLOCKED':
    case 'API_KEY_ANDROID_APP_BLOCKED':
    case 'API_KEY_IP_ADDRESS_BLOCKED':
      return new AiError('La key está restringida a apps o IPs específicas y este navegador no está permitido.', {
        ...base,
        hint: `Cambiá la restricción de aplicaciones a “Sitios web” con ${origin()}/*, o creá una key nueva para esta app.`,
        link: CREDENTIALS,
      });
    case 'SERVICE_DISABLED':
      return new AiError('La Generative Language API no está habilitada en el proyecto de Google Cloud de esta key.', {
        ...base,
        hint: 'Habilitala en el proyecto (un clic) y esperá 1–2 minutos antes de volver a probar.',
        link: info?.metadata?.activationUrl ? { href: info.metadata.activationUrl, label: 'Habilitar la API en ese proyecto' } : API_LIBRARY,
      });
    case 'BILLING_DISABLED':
      return new AiError('El proyecto de Google Cloud no tiene la facturación activa.', {
        ...base,
        hint: 'Vinculá una cuenta de facturación al proyecto de la key (Google Cloud › Facturación).',
        link: { href: 'https://console.cloud.google.com/billing', label: 'Abrir Facturación' },
      });
  }

  if (status === 429 || gStatus === 'RESOURCE_EXHAUSTED')
    return new AiError(`Se alcanzó la cuota de uso de ${model}.`, {
      ...base,
      hint: /free|gratuit/i.test(gMsg)
        ? 'Es el límite del nivel gratuito: activá la facturación del proyecto o esperá a que se renueve la cuota.'
        : 'Es un límite por minuto o por día. Esperá un minuto, o pedí más cuota en Google Cloud › Cuotas.',
      link: QUOTAS,
      retryOtherModel: true,
    });
  if (gStatus === 'FAILED_PRECONDITION' && /location/i.test(gMsg))
    return new AiError('La Gemini API no está disponible desde la ubicación de esta conexión.', { ...base, hint: 'Probá desde otra red, sin VPN.' });
  if (gStatus === 'FAILED_PRECONDITION' && /billing|paid|pago/i.test(gMsg))
    return new AiError(`${model} requiere un proyecto con facturación activa.`, {
      ...base,
      hint: 'Activá la facturación del proyecto de la key o elegí otro modelo.',
      link: { href: 'https://console.cloud.google.com/billing', label: 'Abrir Facturación' },
      retryOtherModel: true,
    });
  if (status === 404 || gStatus === 'NOT_FOUND')
    return new AiError(`El modelo ${model} no está disponible para esta key.`, { ...base, hint: 'Elegí otro modelo en ⚙️ Configuración.', retryOtherModel: true });
  if (status === 403 || gStatus === 'PERMISSION_DENIED')
    return new AiError(`La key no tiene permiso para usar ${model}.`, {
      ...base,
      hint: 'Revisá en Google Cloud que la Generative Language API esté habilitada y que la key no tenga restricciones que la bloqueen.',
      link: CREDENTIALS,
      retryOtherModel: true,
    });
  if (status === 401 || gStatus === 'UNAUTHENTICATED')
    return new AiError('Google no aceptó la key.', { ...base, hint: 'Verificá que sea una key de la Gemini API (empieza con “AIza”).', link: AISTUDIO });
  if (status === 400 && /api key/i.test(gMsg)) return new AiError('La API key no es válida.', { ...base, hint: 'Copiala de nuevo desde AI Studio.', link: AISTUDIO });
  if (status === 400 && /not supported|unsupported|modalit|only available|is not found/i.test(gMsg))
    return new AiError(`${model} no admite este pedido con esta key.`, { ...base, hint: 'Probá con otro modelo.', retryOtherModel: true });
  if (status >= 500) return new AiError('Los servidores de Google no respondieron.', { ...base, hint: 'Es temporal: probá de nuevo en unos minutos.', retryOtherModel: true });
  return new AiError(`Google devolvió un error (${status}).`, base);
}

/** Texto de una línea para lugares que solo muestran strings. */
export function describe(e: unknown) {
  if (e instanceof AiError) return [e.message, e.hint, e.technical && `[${e.technical}]`].filter(Boolean).join(' ');
  return e instanceof Error ? e.message : String(e);
}
