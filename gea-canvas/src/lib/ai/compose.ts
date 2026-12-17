/**
 * Magic Compose y "Variar frase": Gemini decide la pieza (escena de la foto, formato de sticker,
 * frase y copy) y acá se arma en el canvas, dentro de la zona segura de Instagram.
 */
import type { AccentKey } from '@/brand/tokens';
import { kindSpec } from '@/data/library';
import { uid } from '@/lib/id';
import { fitIntoSafe, safeRect } from '@/lib/canvas/safe';
import { renderSticker } from '@/lib/canvas/stickers';
import type { CopyPiece, FormatKey, InfoItem, Layer, PillarKey, StickerKind, StickerProps, StickerStyle } from '@/lib/types';
import { FORMATS } from '@/lib/types';
import { client, friendly, systemInstruction } from './copyAI';
import { useAi } from './settings';

const KINDS_AI = ['stamp', 'ticket', 'sash', 'tag', 'pill', 'vip', 'tab', 'text', 'rates', 'menu'] as const;
const STYLES: StickerStyle[] = ['neon', 'glass', 'solid', 'paper'];
const ACCENTS: AccentKey[] = ['pink', 'magenta', 'cyan', 'amber', 'white'];
const PILLARS: PillarKey[] = ['experiencia', 'complicidad', 'calidad', 'claridad'];

const PLAN_SCHEMA = {
  type: 'object',
  properties: {
    pilar: { type: 'string', enum: PILLARS },
    escenaFoto: {
      type: 'string',
      description: 'Descripción concreta de la foto de fondo (ambiente, objetos, luz, encuadre). Sin personas. 1 o 2 oraciones.',
    },
    sticker: {
      type: 'object',
      properties: {
        formato: { type: 'string', enum: KINDS_AI },
        frase: { type: 'string', description: 'Texto principal del sticker. En placas de turnos o carta, es el título.' },
        subtexto: { type: 'string', description: 'Opcional: fecha del ticket ("21 SEP"), medios de pago de la placa, promo de la carta.' },
        encabezado: { type: 'string', description: 'Opcional: encabezado chico en mayúsculas.' },
        estilo: { type: 'string', enum: STYLES },
        acento: { type: 'string', enum: ACCENTS },
        filas: {
          type: 'array',
          description: 'Solo para placa de turnos (rates) o carta (menu): de 2 a 5 filas.',
          items: {
            type: 'object',
            properties: { label: { type: 'string' }, detail: { type: 'string' }, price: { type: 'string' } },
            required: ['label'],
          },
          maxItems: 6,
        },
      },
      required: ['formato', 'frase', 'estilo', 'acento'],
      propertyOrdering: ['formato', 'frase', 'subtexto', 'encabezado', 'estilo', 'acento', 'filas'],
    },
    ctaCorto: { type: 'string', description: 'Llamado a la acción para una píldora, máximo 6 palabras.' },
    copy: {
      type: 'object',
      properties: {
        objetivo: { type: 'string' },
        ideaVisual: { type: 'string' },
        gancho: { type: 'string' },
        cuerpo: { type: 'string' },
        cta: { type: 'string' },
      },
      required: ['objetivo', 'ideaVisual', 'gancho', 'cuerpo', 'cta'],
      propertyOrdering: ['objetivo', 'ideaVisual', 'gancho', 'cuerpo', 'cta'],
    },
    hashtags: { type: 'array', items: { type: 'string' }, minItems: 5, maxItems: 8 },
  },
  required: ['pilar', 'escenaFoto', 'sticker', 'ctaCorto', 'copy', 'hashtags'],
  propertyOrdering: ['pilar', 'escenaFoto', 'sticker', 'ctaCorto', 'copy', 'hashtags'],
};

export interface PiecePlan {
  pilar: PillarKey;
  escenaFoto: string;
  sticker: {
    formato: (typeof KINDS_AI)[number];
    frase: string;
    subtexto?: string;
    encabezado?: string;
    estilo: StickerStyle;
    acento: AccentKey;
    filas?: InfoItem[];
  };
  ctaCorto: string;
  copy: { objetivo: string; ideaVisual: string; gancho: string; cuerpo: string; cta: string };
  hashtags: string[];
}

const COMPOSE_RULES = `
ARMADO DE LA PIEZA
Elegí UN formato de sticker según la idea:
- stamp (sello neón circular): atmósfera, frases de impacto. Frase de hasta 9 palabras.
- rates (placa de turnos): modalidades, pernocte, horarios o medios de pago. "frase" es el título (ej. "Pernocte"). "filas": cada modalidad con su horario o duración en "detail". "subtexto": medios de pago separados por " · ".
- menu (carta): tragos, snacks o promos de la carta. "frase" es el título, "filas" los ítems con una descripción corta en "detail". "subtexto": la promo, solo si la idea habla de una.
- ticket (entrada con fecha): días especiales. "subtexto" es la fecha corta ("21 SEP", "VIE 23H").
- tag (etiqueta de regalo): aniversarios, regalos. Hasta 8 palabras.
- vip (tarjeta de socio): clientes que vuelven. Hasta 9 palabras.
- sash (cinta diagonal) o pill (píldora): anuncios cortos. Hasta 7 palabras.
- tab (pestaña lateral) o text (titular): frases cortas.
NUNCA inventes precios: dejá "price" vacío salvo que la idea traiga el valor exacto. Si la idea menciona una promo sin detalles, escribila sin números (ej. "Preguntá por la promo de la noche").
Estilo: neon o glass sobre fotos oscuras; solid o paper para anuncios. Acento: pink por defecto, amber para tragos, cyan para información.
La "escenaFoto" describe la foto de fondo en castellano: ambiente, objetos, materiales, luz y encuadre. Sin personas.
"ctaCorto": invitación breve para una píldora (ej. "Sin reservas. Llegás y listo").`;

function toCopy(p: PiecePlan, format: FormatKey | 'carousel'): CopyPiece {
  let tags = (p.hashtags ?? []).map((t) => '#' + String(t).replace(/^#+/, '').replace(/\s+/g, '')).filter((t) => t.length > 1);
  for (const must of ['#GEASuites', '#HotelGEA']) if (!tags.some((t) => t.toLowerCase() === must.toLowerCase())) tags.unshift(must);
  tags = [...new Set(tags)].slice(0, 8);
  const c = p.copy;
  return { objective: c.objetivo, visual: c.ideaVisual, hook: c.gancho, body: c.cuerpo, cta: c.cta, hashtags: tags, pillar: p.pilar, tone: 'complice', format };
}

/** Pide a Gemini el plan completo de la pieza a partir de una idea. */
export async function planPiece(idea: string, format: FormatKey) {
  const { geminiModel } = useAi.getState();
  const ai = await client();
  try {
    const res = await ai.models.generateContent({
      model: geminiModel,
      contents: `Idea para la pieza (${FORMATS[format].label}, ${FORMATS[format].w}×${FORMATS[format].h}): ${idea.trim()}`,
      config: {
        systemInstruction: systemInstruction() + '\n' + COMPOSE_RULES,
        responseMimeType: 'application/json',
        responseJsonSchema: PLAN_SCHEMA,
        temperature: 0.9,
      },
    });
    if (res.promptFeedback?.blockReason) throw new Error('Gemini bloqueó la idea por sus filtros de seguridad. Probá contarla con otras palabras.');
    const text = res.text;
    if (!text) throw new Error('Gemini no devolvió la pieza. Probá de nuevo.');
    const plan = JSON.parse(text) as PiecePlan;
    if (!plan?.sticker?.frase || !plan.escenaFoto) throw new Error('Gemini devolvió una pieza incompleta. Probá de nuevo.');
    if (!KINDS_AI.includes(plan.sticker.formato)) plan.sticker.formato = 'stamp';
    if (!STYLES.includes(plan.sticker.estilo)) plan.sticker.estilo = 'neon';
    if (!ACCENTS.includes(plan.sticker.acento)) plan.sticker.acento = 'pink';
    if (!PILLARS.includes(plan.pilar)) plan.pilar = 'experiencia';
    return { plan, copy: toCopy(plan, format) };
  } catch (e) {
    throw await friendly(e, geminiModel);
  }
}

function makeLayer(kind: StickerKind, props: Partial<StickerProps>): Layer {
  const spec = kindSpec(kind);
  return {
    id: uid('ly_'),
    props: { ...spec.defaults, kind, ...props } as StickerProps,
    x: 0,
    y: 0,
    scale: 1,
    rotation: kind === 'stamp' ? -6 : 0,
    opacity: 1,
  };
}

/**
 * Ubica la pieza dentro de la zona segura: isotipo arriba, sticker principal en la franja central
 * (achicado si hace falta para no pisar nada) y píldora de CTA abajo.
 */
export function layoutPlan(plan: PiecePlan, format: FormatKey, span = 1): Layer[] {
  const s = plan.sticker;
  const accent = s.acento;
  const r = safeRect(format, 0);
  const vertical = format === 'story' || format === 'reel';
  const main = makeLayer(s.formato, {
    text: s.frase,
    ...(s.subtexto ? { sub: s.subtexto } : {}),
    ...(s.encabezado ? { meta: s.encabezado } : {}),
    ...(s.filas?.length && (s.formato === 'rates' || s.formato === 'menu') ? { items: s.filas.slice(0, 6) } : {}),
    style: s.estilo,
    accent,
    ...(s.formato === 'text' ? { font: 'body' as const } : {}),
  });
  const out: Layer[] = [];
  let top = r.y;
  let bottom = r.y + r.h;
  if (vertical) {
    const logo = makeLayer('logo', { style: 'neon', sub: 'SUITES', accent });
    logo.scale = 0.42;
    const lr = renderSticker(logo.props);
    logo.x = r.x + r.w / 2;
    logo.y = r.y + (lr.h * logo.scale) / 2 + 10;
    top = logo.y + (lr.h * logo.scale) / 2 + 40;
    out.push(logo);
  }
  if (plan.ctaCorto?.trim() && s.formato !== 'pill') {
    const pill = makeLayer('pill', { text: plan.ctaCorto.trim(), style: 'glass', accent });
    pill.scale = 0.9;
    const pr = renderSticker(pill.props);
    pill.x = r.x + r.w / 2;
    pill.y = r.y + r.h - (pr.h * pill.scale) / 2 - 10;
    bottom = pill.y - (pr.h * pill.scale) / 2 - 36;
    out.push(pill);
  }
  // sticker principal: lo más grande que entre en la franja libre
  const mr = renderSticker(main.props);
  const rad = (Math.abs(main.rotation) * Math.PI) / 180;
  const bw = mr.w * Math.cos(rad) + mr.h * Math.sin(rad);
  const bh = mr.w * Math.sin(rad) + mr.h * Math.cos(rad);
  const maxScale = s.formato === 'stamp' ? 1.25 : s.formato === 'rates' || s.formato === 'menu' ? 1 : 1.15;
  main.scale = Math.max(0.3, Math.min(maxScale, (r.w * 0.94) / bw, (bottom - top) / bh));
  main.x = s.formato === 'tab' ? r.x + r.w - (mr.w * main.scale) / 2 : r.x + r.w / 2;
  main.y = (top + bottom) / 2;
  out.splice(vertical ? 1 : 0, 0, main);
  return out.map((l) => ({ ...l, ...fitIntoSafe(l, format, span) }));
}

/* ───────── Variar frase ───────── */

const VARY_SCHEMA = {
  type: 'object',
  properties: {
    variantes: {
      type: 'array',
      minItems: 3,
      maxItems: 3,
      items: {
        type: 'object',
        properties: { tono: { type: 'string', enum: ['seductora', 'discreta', 'picante'] }, frase: { type: 'string' } },
        required: ['tono', 'frase'],
        propertyOrdering: ['tono', 'frase'],
      },
    },
  },
  required: ['variantes'],
};

export interface Variant {
  tono: 'seductora' | 'discreta' | 'picante';
  frase: string;
}

/** 3 alternativas de una frase de sticker: más seductora, más discreta y más picante (sin vulgaridad). */
export async function varyPhrase(text: string, kind: StickerKind): Promise<Variant[]> {
  const { geminiModel } = useAi.getState();
  const ai = await client();
  const words = text.trim().split(/\s+/).length;
  try {
    const res = await ai.models.generateContent({
      model: geminiModel,
      contents: [
        `Frase actual del sticker (${kindSpec(kind).name}): "${text.trim()}"`,
        `Escribí 3 alternativas de largo parecido (entre ${Math.max(2, words - 3)} y ${words + 3} palabras): una más seductora, una más discreta y una más picante.`,
        'La picante insinúa con picardía y doble sentido elegante, nunca vulgar, explícita ni sexual directa. Mantené lo que informa la frase original (fechas, servicios, horarios) y no agregues precios.',
      ].join('\n'),
      config: { systemInstruction: systemInstruction(), responseMimeType: 'application/json', responseJsonSchema: VARY_SCHEMA, temperature: 1 },
    });
    if (res.promptFeedback?.blockReason) throw new Error('Gemini bloqueó el pedido por sus filtros de seguridad.');
    const out = (JSON.parse(res.text ?? '{}').variantes ?? []) as Variant[];
    const clean = out.filter((v) => v?.frase?.trim()).map((v) => ({ ...v, frase: v.frase.trim().replace(/^["“]|["”]$/g, '') }));
    if (!clean.length) throw new Error('Gemini no devolvió alternativas. Probá de nuevo.');
    return clean.slice(0, 3);
  } catch (e) {
    throw await friendly(e, geminiModel);
  }
}
