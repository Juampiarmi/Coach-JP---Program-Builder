/**
 * Sincronía con la locución: tiempos por carácter (ElevenLabs /with-timestamps o la voz guía).
 * Todo lo que aparece en pantalla se ancla a una palabra del guion, no a segundos fijos:
 * si se vuelve a locutar con otra toma, cortes, íconos y subtítulos se reacomodan solos.
 */
export type VozTiming = {
  source: 'elevenlabs' | 'guia-espeak' | string;
  text: string;
  duration: number;
  alignment: { chars: string[]; starts: number[]; ends: number[] };
};

export const FPS = 30;
export const TAIL_SECONDS = 1.5;

export const durationFrames = (tm: VozTiming) => Math.ceil((tm.duration + TAIL_SECONDS) * FPS);

/** Índice del ancla dentro del texto locutado (a partir de `from`). */
export function indexOf(tm: VozTiming, anchor: string, from = 0): number {
  const i = tm.text.indexOf(anchor, from);
  if (i < 0) throw new Error(`Ancla no encontrada en la locución: "${anchor}"`);
  return i;
}

/** Segundo en que empieza a decirse el ancla. */
export const at = (tm: VozTiming, anchor: string, from = 0) => tm.alignment.starts[indexOf(tm, anchor, from)];
/** Frame en que empieza a decirse el ancla. */
export const atF = (tm: VozTiming, anchor: string, from = 0) => Math.round(at(tm, anchor, from) * FPS);

export type Cue = { show: string; start: number; end: number; i0: number; i1: number };

/** Ubica los subtítulos en orden: cada `tts` se busca después del anterior. */
export function buildCues(tm: VozTiming, chunks: { tts: string; show: string }[]): Cue[] {
  let cursor = 0;
  const raw = chunks.map((c) => {
    const i0 = indexOf(tm, c.tts, cursor);
    const i1 = i0 + c.tts.length - 1;
    cursor = i1 + 1;
    return { show: c.show, i0, i1, start: tm.alignment.starts[i0], end: tm.alignment.ends[i1] };
  });
  // cada subtítulo se queda hasta el siguiente, salvo pausas largas (se va 0.35 s después de terminar)
  return raw.map((c, k) => {
    const next = raw[k + 1];
    const end = next ? Math.min(next.start, next.start - c.end > 0.6 ? c.end + 0.35 : next.start) : c.end + 0.6;
    return { ...c, end };
  });
}

/** Tramos con voz (para el auto-ducking de la música). */
export function speechSpans(tm: VozTiming, mergeGap = 0.32): [number, number][] {
  const out: [number, number][] = [];
  const { chars, starts, ends } = tm.alignment;
  for (let i = 0; i < chars.length; i++) {
    if (!/[\p{L}\p{N}]/u.test(chars[i])) continue;
    const s = starts[i];
    const e = ends[i];
    const last = out[out.length - 1];
    if (last && s - last[1] <= mergeGap) last[1] = Math.max(last[1], e);
    else out.push([s, e]);
  }
  return out;
}

/**
 * Volumen de la música con auto-ducking: baja a `duckTo` mientras habla Ceci (desde 0.18 s antes de cada
 * frase hasta 0.3 s después, rampas de 0.22 s) y hace fundido de entrada (1 s) y de salida (1.4 s).
 */
export function musicVolumeFn(tm: VozTiming, totalFrames: number, volume: number, duckTo: number) {
  const spans = speechSpans(tm);
  const pre = 0.18;
  const post = 0.3;
  const ramp = 0.22;
  return (f: number) => {
    const t = f / FPS;
    let duck = 0;
    for (const [s, e] of spans) {
      const a = s - pre;
      const b = e + post;
      const d = t < a ? (a - t) / ramp : t > b ? (t - b) / ramp : 0;
      duck = Math.max(duck, 1 - Math.min(1, d));
      if (duck >= 1) break;
    }
    const fadeIn = Math.min(1, f / FPS);
    const fadeOut = Math.min(1, Math.max(0, (totalFrames - 1 - f) / (1.4 * FPS)));
    return Math.min(fadeIn, fadeOut) * volume * (1 - duck * (1 - duckTo));
  };
}
