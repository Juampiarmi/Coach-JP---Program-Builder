/**
 * Subtítulos automáticos desde el audio real del video: el navegador extrae el tramo recortado en WAV liviano
 * (16 kHz mono) y Gemini 2.5 Flash lo transcribe en frases cortas con marcas de tiempo (Structured Outputs).
 */
import type { SubCue } from '@/lib/types';
import { client } from './copyAI';
import { explain } from './errors';

const MODEL = 'gemini-2.5-flash';

const SCHEMA = {
  type: 'object',
  properties: {
    hayHabla: { type: 'boolean', description: 'false si en el audio no se habla (solo música, ruido o silencio).' },
    subtitulos: {
      type: 'array',
      description: 'Frases en el orden en que se dicen.',
      items: {
        type: 'object',
        properties: {
          startSec: { type: 'number', description: 'Segundo exacto en que empieza la frase, desde el inicio del audio.' },
          endSec: { type: 'number', description: 'Segundo exacto en que termina la frase.' },
          text: { type: 'string', description: 'Lo que se dice, textual, de 1 a 7 palabras.' },
        },
        required: ['startSec', 'endSec', 'text'],
        propertyOrdering: ['startSec', 'endSec', 'text'],
      },
    },
  },
  required: ['hayHabla', 'subtitulos'],
  propertyOrdering: ['hayHabla', 'subtitulos'],
};

const PROMPT = `Transcribí fielmente lo que se habla en este audio, grabado en un hotel boutique de Tucumán (Argentina), para usarlo como subtítulos de un Reel de Instagram.
REGLAS
- Español rioplatense tal como se dice (voseo: "vení", "tenés"). No corrijas ni resumas: textual. No inventes nada que no se escuche.
- Segmentá en frases cortas de 5 a 7 palabras como máximo (ideal para leer rápido en un Reel); cortá en pausas naturales.
- startSec y endSec en segundos con un decimal, medidos desde el inicio de ESTE audio. Que no se superpongan y vayan en orden.
- Puntuación mínima (comas y signos de pregunta/exclamación si corresponden). Sin emojis, sin hashtags, sin indicaciones como [música] o [risas].
- Si no se habla (solo música, ambiente o silencio), devolvé hayHabla=false y la lista vacía.`;

/**
 * Transcribe un WAV y devuelve los subtítulos en segundos del archivo original (offset = inicio del recorte),
 * así siguen bien aunque después se cambie el recorte o la velocidad.
 */
export async function transcribeVideoAudio(wav: Blob, offset: number, length: number, apiKey?: string): Promise<SubCue[]> {
  const ai = await client(apiKey);
  const b64 = await new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1] ?? '');
    r.onerror = () => rej(r.error);
    r.readAsDataURL(wav);
  });
  try {
    const res = await ai.models.generateContent({
      model: MODEL,
      contents: [{ role: 'user', parts: [{ inlineData: { mimeType: 'audio/wav', data: b64 } }, { text: PROMPT }] }],
      config: { responseMimeType: 'application/json', responseJsonSchema: SCHEMA, temperature: 0.1 },
    });
    if (res.promptFeedback?.blockReason) throw new Error('Gemini bloqueó el audio por sus filtros de seguridad.');
    const out = JSON.parse(res.text ?? '{}') as { hayHabla?: boolean; subtitulos?: { startSec: number; endSec: number; text: string }[] };
    const list = (out.subtitulos ?? [])
      .map((c) => ({ start: Number(c.startSec), end: Number(c.endSec), text: String(c.text ?? '').replace(/\s+/g, ' ').trim() }))
      .filter((c) => c.text && Number.isFinite(c.start) && Number.isFinite(c.end))
      .sort((a, b) => a.start - b.start);
    if (!list.length) {
      if (out.hayHabla === false) throw new Error('No se detectó habla en el audio del video (solo música, ambiente o silencio).');
      throw new Error('Gemini no devolvió subtítulos. Probá de nuevo.');
    }
    // saneo: dentro del tramo, sin superposiciones y con un mínimo legible
    const cues: SubCue[] = [];
    for (const c of list) {
      const prev = cues[cues.length - 1];
      let s = Math.max(0, Math.min(length, c.start));
      const e = Math.max(s + 0.35, Math.min(length + 0.2, c.end));
      if (prev && s < prev.end - offset) s = prev.end - offset;
      if (e - s < 0.25) continue;
      cues.push({ start: +(offset + s).toFixed(2), end: +(offset + e).toFixed(2), text: c.text });
    }
    return cues;
  } catch (e) {
    throw explain(e, MODEL);
  }
}
