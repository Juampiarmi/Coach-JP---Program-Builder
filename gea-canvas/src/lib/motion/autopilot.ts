'use client';
/**
 * Director IA · Reel completo en 1 clic.
 * 1) Gemini 2.5 Flash escribe la locución (15–25 s) y los textos de pantalla.
 * 2) ElevenLabs la dice con la voz de Ceci → Pista 1.
 * 3) Diseño en el canvas: foto/video (el actual o uno de la Galería GEA), filtro nocturno + sombras,
 *    isotipo, titular, badges con los diferenciales, subtítulos y animaciones escalonadas.
 * 4) Música ambiental con auto-ducking y duración = voz + 1,5 s. Después arranca la vista previa.
 */
import type { AccentKey } from '@/brand/tokens';
import { client, systemInstruction } from '@/lib/ai/copyAI';
import { textToSpeech } from '@/lib/ai/eleven';
import { explain } from '@/lib/ai/errors';
import { templateLayers, type TItem } from '@/data/templatePack';
import { saveMedia } from '@/lib/media';
import type { FilterKey, Layer, MusicKey } from '@/lib/types';
import { ASSET_CATEGORIES, newProject, newPage, useStudio, type AssetCategory } from '@/store/studio';
import { decodeBlob } from './audio';
import { exitPreview, play, refreshDuration } from './player';

export type AutoFormat = 'reel' | 'feed45';
export type AutoStep = 'guion' | 'voz' | 'diseno' | 'musica' | 'listo';
export const AUTO_STEPS: { key: Exclude<AutoStep, 'listo'>; label: string }[] = [
  { key: 'guion', label: 'Guion y escenas' },
  { key: 'voz', label: 'Voz de Ceci' },
  { key: 'diseno', label: 'Diseño y branding' },
  { key: 'musica', label: 'Música y duración' },
];

const VOICE_START = 0.4;

const MODEL = 'gemini-2.5-flash';
const ACCENTS: AccentKey[] = ['pink', 'magenta', 'cyan', 'amber'];
const MUSICS = ['night', 'lounge', 'beat'] as const;

export interface DirectorPlan {
  titulo: string;
  guion: string;
  titular: string;
  badges: string[];
  cta: string;
  escena: AssetCategory | 'ninguna';
  acento: AccentKey;
  musica: (typeof MUSICS)[number];
  filtro: 'neon' | 'cine' | 'warm';
}

const SCHEMA = {
  type: 'object',
  properties: {
    titulo: { type: 'string', description: 'Nombre interno del Reel, 2 a 5 palabras.' },
    guion: {
      type: 'string',
      description:
        'Locución de 40 a 60 palabras (15 a 25 segundos leída con calma). Frases cortas separadas por "..." en las pausas. Sin emojis, hashtags, precios ni indicaciones de escena.',
    },
    titular: { type: 'string', description: 'Titular grande de pantalla, 2 a 5 palabras, con gancho (ej.: "El verano se vive adentro").' },
    badges: {
      type: 'array',
      description: '2 o 3 diferenciales concretos de la consigna, en MAYÚSCULAS, de 1 a 3 palabras (ej.: "COCHERA PRIVADA", "24 HS", "JACUZZI").',
      items: { type: 'string' },
      minItems: 2,
      maxItems: 3,
    },
    cta: { type: 'string', description: 'Llamado a la acción corto para el cierre, máximo 5 palabras (ej.: "Vení cuando quieras").' },
    escena: { type: 'string', enum: [...Object.keys(ASSET_CATEGORIES), 'ninguna'], description: 'Qué tipo de foto de la galería acompaña mejor la idea.' },
    acento: { type: 'string', enum: ACCENTS, description: 'Color neón de acento (pink = marca).' },
    musica: { type: 'string', enum: MUSICS, description: 'night = ambiente nocturno lento; lounge = chill elegante; beat = pulso sutil, más enérgico.' },
    filtro: { type: 'string', enum: ['neon', 'cine', 'warm'], description: 'Look nocturno de la foto: neon (rosa), cine (oscuro, frío), warm (cálido íntimo).' },
  },
  required: ['titulo', 'guion', 'titular', 'badges', 'cta', 'escena', 'acento', 'musica', 'filtro'],
  propertyOrdering: ['titulo', 'guion', 'titular', 'badges', 'cta', 'escena', 'acento', 'musica', 'filtro'],
};

const RULES = `
DIRECTOR DE REEL (pieza audiovisual completa)
- La locución la dice Ceci, la voz de Hotel GEA: cómplice, sofisticada, en voz baja, hablándole a la pareja ("vení", "te esperamos").
- 40 a 60 palabras (15–25 s). Frases cortas, pausas con "...". Cerrá con una invitación discreta: sin reserva previa, consultas por DM, abierto 24 hs.
- Nombrá los diferenciales de la consigna con naturalidad, sin enumerarlos como lista.
- Prohibido: lenguaje explícito, dobles sentidos burdos, clichés ("noche inolvidable", "momentos mágicos", "tu lugar en el mundo"), precios, emojis, hashtags.
- Los badges repiten en pantalla los diferenciales clave, cortos y en mayúsculas.`;

/** Paso 1: guion + textos de pantalla. */
export async function planReel(idea: string): Promise<DirectorPlan> {
  const ai = await client();
  try {
    const res = await ai.models.generateContent({
      model: MODEL,
      contents: `Consigna del Reel: ${idea.trim() || 'Una noche distinta en Hotel GEA para escaparse de la rutina.'}`,
      config: { systemInstruction: systemInstruction() + '\n' + RULES, responseMimeType: 'application/json', responseJsonSchema: SCHEMA, temperature: 0.85 },
    });
    if (res.promptFeedback?.blockReason) throw new Error('Gemini bloqueó la consigna por sus filtros de seguridad. Probá contarla con otras palabras.');
    const o = JSON.parse(res.text ?? '{}') as Partial<DirectorPlan>;
    const guion = (o.guion ?? '').replace(/#[\wáéíóúñ]+/gi, '').replace(/\s+/g, ' ').trim();
    if (!guion) throw new Error('Gemini no devolvió el guion. Probá de nuevo.');
    const badges = (o.badges ?? [])
      .map((b) => b.replace(/\s+/g, ' ').trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 3);
    return {
      titulo: o.titulo?.trim() || 'Reel GEA',
      guion,
      titular: o.titular?.trim() || 'Hotel GEA',
      badges: badges.length ? badges : ['24 HS', 'COCHERA PRIVADA'],
      cta: o.cta?.trim() || 'Vení cuando quieras',
      escena: o.escena && (o.escena === 'ninguna' || o.escena in ASSET_CATEGORIES) ? o.escena : 'ninguna',
      acento: ACCENTS.includes(o.acento as AccentKey) ? (o.acento as AccentKey) : 'pink',
      musica: MUSICS.includes(o.musica as (typeof MUSICS)[number]) ? (o.musica as (typeof MUSICS)[number]) : 'night',
      filtro: (['neon', 'cine', 'warm'] as const).includes(o.filtro as 'neon') ? (o.filtro as DirectorPlan['filtro']) : 'neon',
    };
  } catch (e) {
    throw explain(e, MODEL);
  }
}

/**
 * Capas de la pieza en la zona segura. Las entradas se escalonan a lo largo de la voz:
 * isotipo → titular → badges mientras habla Ceci → CTA en el cierre. Los subtítulos van abajo.
 */
export function directorLayers(plan: DirectorPlan, format: AutoFormat, voiceDur: number): Layer[] {
  const tFmt = format === 'reel' ? 'story' : 'feed45';
  const story = tFmt === 'story';
  const n = plan.badges.length;
  const badgeStart = VOICE_START + Math.min(2.2, voiceDur * 0.15);
  const badgeSpan = Math.max(1.5, voiceDur * 0.55);
  const ctaAt = Math.max(badgeStart + 1, VOICE_START + voiceDur - 1.2);
  const items: TItem[] = [
    { kind: 'logo', props: { style: 'neon', sub: 'SUITES' }, fx: 0.5, fy: story ? 0.05 : 0.06, scale: story ? 0.34 : 0.28, place: { anim: 'fade', animDelay: 0.1 } },
    {
      kind: 'text',
      props: { text: plan.titular, style: 'neon', font: 'body', boxW: 920 },
      fx: 0.5,
      fy: story ? 0.2 : 0.2,
      scale: story ? 0.9 : 0.8,
      place: { anim: 'neon', animDelay: 0.5 },
    },
    ...plan.badges.map<TItem>((b, i) => ({
      kind: 'badge',
      props: { icon: 'rounded', text: b, style: i % 2 ? 'solid' : 'neon' },
      // en zigzag suave para que no parezca una lista
      fx: n === 1 ? 0.5 : [0.36, 0.64, 0.42][i],
      fy: (story ? 0.44 : 0.42) + i * (story ? 0.11 : 0.13),
      scale: story ? 0.8 : 0.7,
      rotation: [-5, 4, -3][i],
      place: { anim: 'slideUp', animDelay: Math.round((badgeStart + (i * badgeSpan) / Math.max(1, n)) * 10) / 10 },
    })),
    { kind: 'pill', props: { text: plan.cta, style: 'glass' }, fx: 0.5, fy: story ? 0.8 : 0.79, scale: story ? 0.9 : 0.8, place: { anim: 'zoom', animDelay: Math.round(ctaAt * 10) / 10 } },
  ];
  return templateLayers({ story: items, feed: items, accent: plan.acento }, format);
}

export interface AutoResult {
  plan: DirectorPlan;
  duration: number;
  usedMedia: 'actual' | 'galeria' | 'marca';
}

/** Orquesta los 4 pasos. onStep avisa el paso en curso (para la barra de progreso). */
export async function runAutopilot(idea: string, format: AutoFormat, onStep: (s: AutoStep, detail?: string) => void): Promise<AutoResult> {
  exitPreview();
  // 1 · guion + escenas
  onStep('guion');
  const plan = await planReel(idea);

  // 2 · voz de Ceci
  onStep('voz', plan.titulo);
  const blob = await textToSpeech(plan.guion);
  const voiceDur = (await decodeBlob(blob)).duration;
  const voiceId = await saveMedia(blob);

  // 3 · diseño y branding
  onStep('diseno');
  const st = useStudio.getState();
  const cur = st.current();
  const curBg = st.page().background;
  let usedMedia: AutoResult['usedMedia'] = 'marca';
  if (curBg.kind !== 'none' && curBg.mediaId) {
    // conserva la foto o el video que ya estaba cargado (y adapta el formato si hace falta)
    usedMedia = 'actual';
    if (cur.format !== format) st.setFormat(format);
  } else {
    const p = newProject(format, plan.titulo);
    p.pages = [newPage(1)];
    st.addProjects([p]);
    st.openProject(p.id);
    const pool = st.assets.filter((a) => plan.escena !== 'ninguna' && a.category === plan.escena);
    const pick = (pool.length ? pool : st.assets)[Math.floor(Math.random() * Math.max(1, (pool.length ? pool : st.assets).length))];
    if (pick) {
      usedMedia = 'galeria';
      useStudio.getState().setBackground({ kind: pick.kind, mediaId: pick.mediaId, mediaName: pick.name, zoom: 1, offsetX: 0, offsetY: 0 }, { history: false });
    }
  }
  const s2 = useStudio.getState();
  s2.mutate((pr) => {
    pr.name = plan.titulo;
    pr.pillar = pr.pillar ?? 'experiencia';
  });
  const isVideo = s2.page().background.kind === 'video';
  const filter: FilterKey = usedMedia === 'marca' ? 'magenta' : plan.filtro;
  s2.setBackground({
    filter,
    intensity: usedMedia === 'marca' ? 0.45 : 0.7,
    scrimTop: 0.55,
    scrimBottom: 0.75,
    camera: isVideo ? 'none' : 'zoomIn',
    // con locución, el sonido original del video queda de ambiente, bajito
    ...(isVideo ? { videoVolume: 0.2, videoMuted: false } : {}),
    ...(usedMedia === 'marca' ? { solid: '#160C16' } : {}),
  });
  s2.mutatePage((pg) => (pg.layers = directorLayers(plan, format, voiceDur)));

  // 4 · música y duración (voz + 1,5 s de cierre)
  onStep('musica');
  const music: MusicKey = plan.musica;
  s2.setAudio({
    voice: { mediaId: voiceId, name: `Voz IA · ${plan.titulo}`, duration: voiceDur },
    script: plan.guion,
    voiceOffset: VOICE_START,
    voiceVolume: 1,
    subtitles: true,
    cues: undefined,
    subStyle: 'glass',
    subY: 1,
    music,
    musicVolume: 0.5,
    ducking: true,
  });
  const duration = refreshDuration();
  onStep('listo');
  // vista previa automática: el lienzo necesita un instante para registrar el video/foto nuevo
  setTimeout(() => {
    refreshDuration();
    play();
  }, 450);
  return { plan, duration, usedMedia };
}
