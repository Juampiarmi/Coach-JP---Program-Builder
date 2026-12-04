/**
 * Fondos con IA: fotografía hiperrealista de estética boutique para Hotel GEA, con la API Key de Gemini.
 * Se prueba el modelo elegido y, si no está habilitado en la cuenta, los demás (fallback automático).
 */
import type { FormatKey } from '@/lib/types';
import { client } from './copyAI';
import { AiError, cleanKey, explain } from './errors';
import { IMAGE_MODELS, useAi, type ImageModel } from './settings';

/** Relación de aspecto por formato. Gemini acepta 4:5; Imagen no, así que ahí se usa 3:4 y el canvas recorta en "cover". */
export const ASPECT: Record<FormatKey, string> = { story: '9:16', reel: '9:16', feed45: '4:5', feed11: '1:1' };
const ASPECT_IMAGEN: Record<FormatKey, string> = { story: '9:16', reel: '9:16', feed45: '3:4', feed11: '1:1' };

/** Envuelve el pedido con la dirección de arte de GEA y las reglas de seguridad. */
export function artDirection(scene: string, format: FormatKey) {
  const vertical = format === 'story' || format === 'reel';
  return [
    `Fotografía editorial hiperrealista para el Instagram de un hotel boutique de alta gama para parejas: ${scene.trim()}.`,
    'Estética de interiorismo de lujo, iluminación nocturna cinematográfica con acentos de neón rosa o magenta, sombras profundas, paleta carbón, tonos cálidos y texturas nobles (mármol, lino, terciopelo, vidrio).',
    'Lente de 35 mm, profundidad de campo baja, grano fino, calidad de revista de arquitectura.',
    vertical
      ? 'Composición vertical con el centro despejado para colocar un sello de texto; nada importante en el 13 % superior ni en el 18 % inferior.'
      : 'Composición con espacio negativo en el centro para colocar texto.',
    'Sin personas, sin rostros, sin cuerpos, sin manos. Sin desnudez ni contenido sexual. Sin texto, letras, carteles legibles, logos ni marcas de agua. Elegante, sugerente y discreto.',
  ].join(' ');
}

function b64ToBlob(b64: string, mime = 'image/png') {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

const SAFETY = 'Google bloqueó la foto por sus filtros de seguridad. Probá describir la escena con otras palabras (ambiente, luz, objetos).';

/** Gemini 2.5 Flash Image: generateContent con salida de imagen. */
async function viaGemini(model: string, prompt: string, format: FormatKey) {
  const ai = await client();
  const res = await ai.models.generateContent({
    model,
    contents: prompt,
    config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ASPECT[format] } },
  });
  const finish = res.candidates?.[0]?.finishReason;
  const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
  if (part?.inlineData?.data) return b64ToBlob(part.inlineData.data, part.inlineData.mimeType ?? 'image/png');
  if (res.promptFeedback?.blockReason || (finish && finish !== 'STOP'))
    throw new AiError(SAFETY, { technical: `finishReason=${finish ?? '—'} blockReason=${res.promptFeedback?.blockReason ?? '—'}` });
  throw new AiError(`${model} no devolvió ninguna imagen.`, { technical: 'Respuesta sin inlineData', retryOtherModel: true });
}

/** Imagen 3 / 4 por el endpoint REST de la Gemini API (`:predict`), con bloqueo de personas. */
async function viaImagenRest(model: string, prompt: string, format: FormatKey) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': cleanKey(useAi.getState().geminiKey) },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: { sampleCount: 1, aspectRatio: ASPECT_IMAGEN[format], personGeneration: 'dont_allow', includeRaiReason: true },
    }),
  });
  const text = await res.text();
  // mismo formato de error que el SDK: status + cuerpo JSON, para que explain() lea el motivo exacto
  if (!res.ok) throw Object.assign(new Error(text), { status: res.status });
  const data = JSON.parse(text || '{}');
  const pred = data.predictions?.[0];
  if (pred?.bytesBase64Encoded) return b64ToBlob(pred.bytesBase64Encoded, pred.mimeType ?? 'image/png');
  if (pred?.raiFilteredReason || data.predictions?.length === 0 || !data.predictions)
    throw new AiError(SAFETY, { technical: pred?.raiFilteredReason ?? 'predictions vacío (filtro de seguridad)' });
  throw new AiError(`${model} no devolvió ninguna imagen.`, { technical: text.slice(0, 160), retryOtherModel: true });
}

export interface GeneratedImage {
  blob: Blob;
  model: ImageModel;
  /** Si hubo que usar otro modelo: cuáles fallaron y por qué. */
  fallbackNote?: string;
}

/** Genera la foto. Si el modelo elegido no está habilitado, prueba los otros y lo informa. */
export async function generateBackground(scene: string, format: FormatKey): Promise<GeneratedImage> {
  const chosen = useAi.getState().imageModel;
  const order = [chosen, ...IMAGE_MODELS.map((m) => m.id).filter((id) => id !== chosen)] as ImageModel[];
  const prompt = artDirection(scene, format);
  const failed: AiError[] = [];
  for (const id of order) {
    const spec = IMAGE_MODELS.find((m) => m.id === id)!;
    try {
      const blob = spec.api === 'gemini' ? await viaGemini(id, prompt, format) : await viaImagenRest(id, prompt, format);
      const fallbackNote = failed.length
        ? `Se usó ${spec.name} porque ${failed.map((f) => f.message.replace(/\.$/, '').replace(/^El /, 'el ').replace(/^La /, 'la ')).join(' y ')}.`
        : undefined;
      return { blob, model: id, fallbackNote };
    } catch (e) {
      const err = explain(e, spec.name);
      // key inválida, restricciones, red o filtro de seguridad: cambiar de modelo no lo arregla
      if (!err.retryOtherModel) throw err;
      failed.push(err);
    }
  }
  const last = failed[failed.length - 1];
  throw new AiError('Ningún modelo de imagen está disponible para esta key.', {
    technical: failed.map((f) => f.technical).join(' | '),
    hint: last?.hint ?? 'Revisá en Google Cloud que el proyecto tenga facturación activa y la Generative Language API habilitada.',
    link: last?.link,
    code: last?.code,
    status: last?.status,
    reason: last?.reason,
  });
}
