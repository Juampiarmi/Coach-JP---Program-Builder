/**
 * ElevenLabs: locución con la voz clonada de Ceci. Llamada directa desde el navegador con la key del usuario
 * (la app no tiene backend). Modelo eleven_multilingual_v2, stability 0.4, similarity_boost 0.75.
 */
import { AiError, cleanKey } from './errors';
import { useAi } from './settings';

export const ELEVEN_MODEL = 'eleven_multilingual_v2';

/** Traduce los errores de ElevenLabs (el cuerpo trae `detail.status` y `detail.message`). */
async function explainEleven(res: Response): Promise<AiError> {
  const raw = await res.text().catch(() => '');
  let status = '';
  let message = raw.slice(0, 200);
  try {
    const j = JSON.parse(raw);
    const d = j.detail ?? j;
    status = typeof d === 'object' ? (d.status ?? d.code ?? '') : '';
    message = typeof d === 'object' ? (d.message ?? JSON.stringify(d)) : String(d);
  } catch {
    /* cuerpo no JSON */
  }
  const technical = `${res.status}${status ? ` · ${status}` : ''} — ${message}`;
  const link = { href: 'https://elevenlabs.io/app/settings/api-keys', label: 'Abrir ElevenLabs · API keys' };
  if (res.status === 401 || /invalid_api_key|api_key/i.test(status))
    return new AiError('La API key de ElevenLabs no es válida.', { code: res.status, reason: status, technical, hint: 'Copiala de nuevo desde ElevenLabs › Settings › API Keys (sin espacios).', link });
  if (/missing_permissions/i.test(status))
    return new AiError('La API key de ElevenLabs no tiene permiso de “Text to Speech”.', { code: res.status, reason: status, technical, hint: 'Editá la key en ElevenLabs y habilitá el acceso a Text to Speech y Voices.', link });
  if (res.status === 404 || /voice_not_found/i.test(status))
    return new AiError('ElevenLabs no encuentra ese Voice ID.', {
      code: res.status,
      reason: status,
      technical,
      hint: 'Copiá el Voice ID de la voz clonada de Ceci desde ElevenLabs › Voices › (la voz) › ID. Tiene que ser de la misma cuenta que la key.',
      link: { href: 'https://elevenlabs.io/app/voice-lab', label: 'Abrir ElevenLabs · Voices' },
    });
  if (/quota_exceeded/i.test(status))
    return new AiError('Se terminaron los créditos de caracteres de ElevenLabs.', { code: res.status, reason: status, technical, hint: 'Revisá el plan o esperá a que se renueve el saldo.', link: { href: 'https://elevenlabs.io/app/subscription', label: 'Ver plan de ElevenLabs' } });
  if (res.status === 429)
    return new AiError('ElevenLabs está limitando los pedidos (demasiados a la vez).', { code: res.status, reason: status, technical, hint: 'Esperá unos segundos y probá de nuevo.' });
  if (res.status === 422 || res.status === 400) return new AiError('ElevenLabs rechazó el pedido.', { code: res.status, reason: status, technical, hint: 'Revisá que el texto no esté vacío ni sea demasiado largo.' });
  return new AiError(`ElevenLabs devolvió un error (${res.status}).`, { code: res.status, reason: status, technical, hint: res.status >= 500 ? 'Es temporal: probá en unos minutos.' : undefined });
}

/** Convierte texto en voz (mp3 en memoria). Lanza AiError con el motivo exacto si falla. */
export async function textToSpeech(text: string, opts: { key?: string; voiceId?: string } = {}): Promise<Blob> {
  const st = useAi.getState();
  const key = cleanKey(opts.key ?? st.elevenKey);
  const voiceId = cleanKey(opts.voiceId ?? st.voiceId);
  let res: Response;
  try {
    res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: ELEVEN_MODEL, voice_settings: { stability: 0.4, similarity_boost: 0.75 } }),
    });
  } catch (e) {
    throw new AiError('No hubo conexión con ElevenLabs.', {
      technical: `NETWORK — ${(e as Error).message}`,
      hint: 'Revisá la conexión. Un bloqueador de anuncios o una VPN pueden estar filtrando api.elevenlabs.io.',
    });
  }
  if (!res.ok) throw await explainEleven(res);
  const blob = await res.blob();
  if (!blob.size) throw new AiError('ElevenLabs devolvió un audio vacío.', { technical: `${res.status} — 0 bytes` });
  return blob.type ? blob : new Blob([blob], { type: 'audio/mpeg' });
}
