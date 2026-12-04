/** Guionista de Reels: Gemini escribe una locución breve (10–20 s) para la voz de Ceci. */
import { client, systemInstruction } from './copyAI';
import { explain } from './errors';
import { useAi } from './settings';

const SCHEMA = {
  type: 'object',
  properties: {
    titulo: { type: 'string', description: 'Título interno del Reel, 2 a 5 palabras.' },
    guion: {
      type: 'string',
      description: 'Locución de 25 a 45 palabras (10 a 20 segundos), con pausas naturales marcadas con "..." entre frases. Sin emojis, sin hashtags, sin indicaciones de escena.',
    },
  },
  required: ['titulo', 'guion'],
  propertyOrdering: ['titulo', 'guion'],
};

const RULES = `
LOCUCIÓN PARA REEL
- La lee Ceci, la voz de Hotel GEA, en primera persona del plural o hablándole a la pareja ("te esperamos", "vení").
- 25 a 45 palabras: entre 10 y 20 segundos leídos con calma. Frases cortas, ritmo de susurro elegante.
- Marcá las pausas naturales con "..." (tres puntos) entre frases; no más de 5 pausas.
- Cerrá con una invitación discreta: sin reservas previas, consultas por mensaje directo, abierto las 24 horas.
- Nada de lenguaje explícito, dobles sentidos burdos ni clichés. Nada de precios. Nada de emojis ni hashtags.`;

export interface ReelScript {
  titulo: string;
  guion: string;
}

export async function generateReelScript(idea: string): Promise<ReelScript> {
  const { geminiModel } = useAi.getState();
  const ai = await client();
  try {
    const res = await ai.models.generateContent({
      model: geminiModel,
      contents: `Idea del Reel: ${idea.trim() || 'Una noche distinta en Hotel GEA, para escaparse de la rutina.'}`,
      config: { systemInstruction: systemInstruction() + '\n' + RULES, responseMimeType: 'application/json', responseJsonSchema: SCHEMA, temperature: 0.9 },
    });
    if (res.promptFeedback?.blockReason) throw new Error('Gemini bloqueó la idea por sus filtros de seguridad. Probá contarla con otras palabras.');
    const out = JSON.parse(res.text ?? '{}') as ReelScript;
    const guion = (out.guion ?? '').replace(/[#][\wáéíóúñ]+/gi, '').replace(/\s+/g, ' ').trim();
    if (!guion) throw new Error('Gemini no devolvió el guion. Probá de nuevo.');
    return { titulo: out.titulo?.trim() || 'Reel GEA', guion };
  } catch (e) {
    throw explain(e, geminiModel);
  }
}
