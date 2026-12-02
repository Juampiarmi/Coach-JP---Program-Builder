/**
 * Fondos con IA: fotografía hiperrealista de estética boutique para Hotel GEA.
 * Imagen (generateImages, con bloqueo de personas) o Gemini con salida de imagen (generateContent).
 */
import type { FormatKey } from '@/lib/types';
import { client, friendly } from './copyAI';
import { IMAGE_MODELS, useAi } from './settings';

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

/** Genera la foto y la devuelve como Blob listo para guardar en IndexedDB. */
export async function generateBackground(scene: string, format: FormatKey): Promise<Blob> {
  const { imageModel } = useAi.getState();
  const spec = IMAGE_MODELS.find((m) => m.id === imageModel) ?? IMAGE_MODELS[0];
  const ai = await client(undefined, { vertexai: spec.api === 'imagen' });
  const prompt = artDirection(scene, format);
  try {
    if (spec.api === 'imagen') {
      const { PersonGeneration } = await import('@google/genai');
      const res = await ai.models.generateImages({
        model: spec.id,
        prompt,
        config: {
          numberOfImages: 1,
          aspectRatio: ASPECT_IMAGEN[format],
          personGeneration: PersonGeneration.DONT_ALLOW,
          outputMimeType: 'image/jpeg',
          includeRaiReason: true,
        },
      });
      const img = res.generatedImages?.[0];
      if (!img?.image?.imageBytes)
        throw new Error(
          img?.raiFilteredReason
            ? 'Google bloqueó la foto por sus filtros de seguridad. Probá describir la escena con otras palabras (ambiente, luz, objetos).'
            : 'Google no devolvió ninguna imagen. Probá de nuevo o con otra descripción.',
        );
      return b64ToBlob(img.image.imageBytes, img.image.mimeType ?? 'image/jpeg');
    }
    const res = await ai.models.generateContent({
      model: spec.id,
      contents: prompt,
      config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ASPECT[format] } },
    });
    const finish = res.candidates?.[0]?.finishReason;
    const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part?.inlineData?.data)
      throw new Error(
        res.promptFeedback?.blockReason || (finish && finish !== 'STOP')
          ? 'Google bloqueó la foto por sus filtros de seguridad. Probá describir la escena con otras palabras.'
          : 'Google no devolvió ninguna imagen. Probá de nuevo.',
      );
    return b64ToBlob(part.inlineData.data, part.inlineData.mimeType ?? 'image/png');
  } catch (e) {
    const err = await friendly(e, spec.id);
    if (spec.api === 'imagen' && /permiso|no es válida|no está disponible/.test(err.message))
      err.message = `${spec.name} necesita una API key de Vertex AI. Con la key de Gemini elegí “Gemini 2.5 Flash Image” en ⚙️ Configuración.`;
    else if (/no está disponible/.test(err.message)) err.message += ' Elegí otro modelo de imagen en ⚙️ Configuración.';
    throw err;
  }
}
