'use client';
/** Acciones de IA sobre el estudio (las usan el Estudio Mágico, el Inspector y la Historia Express). */
import { guessCategory } from '@/data/prompts';
import { withReadingShades } from '@/lib/canvas/contrast';
import { uid } from '@/lib/id';
import { loadMediaElement, makeThumb, saveMedia } from '@/lib/media';
import type { CopyPiece, FormatKey } from '@/lib/types';
import { newPage, newProject, useStudio } from '@/store/studio';
import { layoutPlan, planPiece } from './compose';
import { generateBackground } from './imageAI';

/** Genera la foto, la guarda en la Galería GEA y devuelve su mediaId. */
export async function createAiBackground(scene: string, format: FormatKey) {
  const { blob, fallbackNote } = await generateBackground(scene, format);
  const mediaId = await saveMedia(blob);
  const name = `IA · ${scene.trim().slice(0, 42)}${scene.trim().length > 42 ? '…' : ''}`;
  useStudio.getState().addAsset({
    id: uid('as_'),
    mediaId,
    name,
    kind: 'image',
    category: guessCategory(scene),
    thumb: await makeThumb(blob, 'image'),
    createdAt: Date.now(),
  });
  return { mediaId, name, fallbackNote };
}

/** "Generar fondo con IA": crea la foto y la pone de fondo en la página abierta. */
export async function aiBackgroundOnCurrentPage(scene: string) {
  const st = useStudio.getState();
  const { mediaId, name, fallbackNote } = await createAiBackground(scene, st.current().format);
  // filtro suave: la foto ya trae la estética, solo se unifica el tono con la marca
  st.setBackground({ kind: 'image', mediaId, mediaName: name, zoom: 1, offsetX: 0, offsetY: 0, filter: 'magenta', intensity: 0.25 });
  return { fallbackNote };
}

export type ComposeStep = 'plan' | 'foto' | 'armado' | 'listo';

/**
 * "Crear pieza completa": Gemini arma el plan, se genera la foto y se crea un proyecto nuevo con el
 * sticker en la zona segura y el copy listo. Si la foto falla, la pieza se crea igual sin fondo.
 */
export async function magicCompose(idea: string, onStep?: (s: ComposeStep) => void) {
  const format: FormatKey = useStudio.getState().current().format;
  onStep?.('plan');
  const { plan, copy } = await planPiece(idea, format);
  onStep?.('foto');
  let bg: { mediaId: string; name: string; fallbackNote?: string } | null = null;
  let photoError: unknown = null;
  try {
    bg = await createAiBackground(plan.escenaFoto, format);
  } catch (e) {
    photoError = e;
  }
  onStep?.('armado');
  const page = newPage();
  page.background = bg
    ? { ...page.background, kind: 'image', mediaId: bg.mediaId, mediaName: bg.name, filter: 'magenta', intensity: 0.25 }
    : page.background;
  page.layers = layoutPlan(plan, format);
  // contraste de lectura automático sobre la foto generada
  const mainId = page.layers.find((l) => l.props.kind !== 'logo' && l.props.kind !== 'pill')?.id;
  if (bg && mainId) {
    const media = await loadMediaElement(page.background);
    page.layers = withReadingShades(page, format, media, [mainId]).layers;
  }
  const p = newProject(format, `IA · ${copy.hook.slice(0, 40)}`);
  p.pages = [page];
  p.copy = copy;
  p.pillar = plan.pilar;
  const st = useStudio.getState();
  st.addProjects([p]);
  st.openProject(p.id);
  onStep?.('listo');
  return { copy, plan, photoError, fallbackNote: bg?.fallbackNote };
}

/** "Ajustar contraste para lectura" en la página abierta (todos los stickers o los indicados). */
export async function fixContrast(onlyIds?: string[]) {
  const st = useStudio.getState();
  const page = st.page();
  const media = await loadMediaElement(page.background);
  const { layers, report } = withReadingShades(page, st.current().format, media, onlyIds);
  st.mutatePage((pg) => (pg.layers = layers));
  return report;
}

export const captionOf = (c: CopyPiece) => `${c.hook}\n\n${c.body}\n\n${c.cta}\n\n${c.hashtags.join(' ')}`;
