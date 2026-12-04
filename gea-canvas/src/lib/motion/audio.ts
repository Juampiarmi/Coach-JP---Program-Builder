/**
 * Motor de audio del Reel (Web Audio API): música sintetizada en el navegador, decodificación de la voz,
 * detección de frases para el auto-ducking y el mezclador que se usa igual en la vista previa y al exportar.
 */
import type { MusicKey } from '@/lib/types';

let ctxSingleton: AudioContext | null = null;
/** Un solo AudioContext para toda la app (los navegadores limitan cuántos se pueden abrir). */
export function audioCtx() {
  if (!ctxSingleton) ctxSingleton = new AudioContext({ latencyHint: 'playback' });
  return ctxSingleton;
}

export async function decodeBlob(blob: Blob): Promise<AudioBuffer> {
  const buf = await blob.arrayBuffer();
  return audioCtx().decodeAudioData(buf);
}

/* ───────── música sintetizada ───────── */

const SR = 44100;
const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

function noiseBuffer(ctx: BaseAudioContext, seconds: number) {
  const b = ctx.createBuffer(1, Math.ceil(seconds * ctx.sampleRate), ctx.sampleRate);
  const d = b.getChannelData(0);
  let seed = 1337;
  for (let i = 0; i < d.length; i++) {
    seed = (seed * 16807) % 2147483647;
    d[i] = (seed / 2147483647) * 2 - 1;
  }
  return b;
}

/** Acorde de pad: osciladores levemente desafinados con ataque y release largos. */
function pad(ctx: OfflineAudioContext, out: AudioNode, notes: number[], t: number, dur: number, gain: number, type: OscillatorType = 'sawtooth') {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + Math.min(1.6, dur * 0.4));
  g.gain.setValueAtTime(gain, t + dur - 1.2);
  g.gain.linearRampToValueAtTime(0, t + dur + 0.6);
  g.connect(out);
  for (const n of notes)
    for (const det of [-7, 6]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = midi(n);
      o.detune.value = det;
      o.connect(g);
      o.start(t);
      o.stop(t + dur + 0.7);
    }
}

function pluck(ctx: OfflineAudioContext, out: AudioNode, note: number, t: number, gain: number, decay = 1.2) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  g.connect(out);
  for (const [type, mul, lvl] of [['sine', 1, 1], ['triangle', 2, 0.25]] as const) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = midi(note) * mul;
    const og = ctx.createGain();
    og.gain.value = lvl;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + decay + 0.05);
  }
}

function kick(ctx: OfflineAudioContext, out: AudioNode, t: number, gain: number) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + 0.4);
}

function hat(ctx: OfflineAudioContext, out: AudioNode, noise: AudioBuffer, t: number, gain: number, len = 0.05) {
  const s = ctx.createBufferSource();
  s.buffer = noise;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 7000;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(hp).connect(g).connect(out);
  s.start(t, (t * 7.3) % 1, len + 0.02);
}

function bass(ctx: OfflineAudioContext, out: AudioNode, note: number, t: number, dur: number, gain: number) {
  const o = ctx.createOscillator();
  o.type = 'sine';
  o.frequency.value = midi(note);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// progresión oscura y elegante: Am9 – Fmaj7 – Cmaj7 – Em7
const CHORDS = [
  [57, 60, 64, 67, 71],
  [53, 57, 60, 64],
  [48, 52, 55, 59],
  [52, 55, 59, 62],
];
const ROOTS = [45, 41, 36, 40];

const synthCache = new Map<string, Promise<AudioBuffer>>();

/** Pista de música generada en el navegador, del largo justo del Reel. */
export function synthMusic(kind: Exclude<MusicKey, 'none' | 'file'>, seconds: number): Promise<AudioBuffer> {
  const len = Math.ceil(seconds + 1);
  const key = `${kind}|${len}`;
  const hit = synthCache.get(key);
  if (hit) return hit;
  const p = (async () => {
    const ctx = new OfflineAudioContext(2, len * SR, SR);
    const master = ctx.createGain();
    master.gain.value = 0.55;
    // compresión suave para que la mezcla quede pareja
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    master.connect(comp).connect(ctx.destination);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = kind === 'night' ? 900 : 2400;
    lp.Q.value = 0.6;
    lp.connect(master);
    const noise = noiseBuffer(ctx, 2);
    if (kind === 'night') {
      // pad lento + lluvia/vinilo de fondo + LFO en el filtro
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 350;
      lfo.connect(lfoG).connect(lp.frequency);
      lfo.start(0);
      for (let t = 0, i = 0; t < len; t += 4, i++) pad(ctx, lp, CHORDS[i % 4], t, 4.4, 0.035);
      for (let t = 0, i = 0; t < len; t += 4, i++) bass(ctx, master, ROOTS[i % 4] - 12, t, 3.6, 0.18);
      const rain = ctx.createBufferSource();
      rain.buffer = noise;
      rain.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2500;
      bp.Q.value = 0.4;
      const rg = ctx.createGain();
      rg.gain.value = 0.025;
      rain.connect(bp).connect(rg).connect(master);
      rain.start(0);
    } else if (kind === 'lounge') {
      const beat = 60 / 84;
      for (let b = 0, bar = 0; b * beat < len; b++) {
        const t = b * beat;
        if (b % 4 === 0) {
          bar = Math.floor(b / 4);
          CHORDS[bar % 4].slice(0, 4).forEach((n, k) => pluck(ctx, lp, n, t + k * 0.012, 0.06, 2.6));
          bass(ctx, master, ROOTS[bar % 4] - 12, t, beat * 1.8, 0.22);
        }
        if (b % 4 === 2) bass(ctx, master, ROOTS[bar % 4] - 5, t, beat * 1.2, 0.14);
        if (b % 2 === 0) kick(ctx, master, t, 0.35);
        hat(ctx, master, noise, t + beat / 2, 0.06);
      }
      for (let t = 0, i = 0; t < len; t += 8 * beat, i++) pad(ctx, lp, CHORDS[i % 4].slice(1, 4), t, 8 * beat, 0.012, 'triangle');
    } else {
      // beat sutil: 4 en el piso suave, hats en corcheas, bajo pulsado
      const beat = 60 / 96;
      for (let b = 0; b * beat < len; b++) {
        const t = b * beat;
        const bar = Math.floor(b / 4);
        kick(ctx, master, t, 0.42);
        hat(ctx, master, noise, t + beat / 2, 0.05);
        if (b % 4 === 1 || b % 4 === 3) hat(ctx, master, noise, t, 0.09, 0.14);
        bass(ctx, master, ROOTS[bar % 4] - 12, t + beat / 2, beat * 0.45, 0.2);
      }
      for (let t = 0, i = 0; t < len; t += 8 * beat, i++) pad(ctx, lp, CHORDS[i % 4].slice(0, 3), t, 8 * beat, 0.016);
    }
    return ctx.startRendering();
  })();
  synthCache.set(key, p);
  return p;
}

/* ───────── auto-ducking ───────── */

/**
 * Tramos donde la voz suena (RMS por ventanas de 50 ms sobre un umbral relativo), uniendo silencios cortos.
 * Con esto la música baja solo mientras habla Ceci y vuelve a subir en las pausas.
 */
export function voiceSegments(buf: AudioBuffer, gapMerge = 0.35): { start: number; end: number }[] {
  const data = buf.getChannelData(0);
  const win = Math.floor(buf.sampleRate * 0.05);
  const rms: number[] = [];
  for (let i = 0; i < data.length; i += win) {
    let s = 0;
    const n = Math.min(win, data.length - i);
    for (let j = 0; j < n; j++) s += data[i + j] * data[i + j];
    rms.push(Math.sqrt(s / Math.max(1, n)));
  }
  const peak = Math.max(1e-6, ...rms);
  const th = Math.max(0.012, peak * 0.12);
  const segs: { start: number; end: number }[] = [];
  rms.forEach((v, i) => {
    const t = (i * win) / buf.sampleRate;
    if (v < th) return;
    const last = segs[segs.length - 1];
    if (last && t - last.end <= gapMerge) last.end = t + 0.05;
    else segs.push({ start: t, end: t + 0.05 });
  });
  return segs.filter((s) => s.end - s.start > 0.08);
}

export interface MixPlan {
  voice?: AudioBuffer;
  voiceSegs?: { start: number; end: number }[];
  music?: AudioBuffer;
  musicLoop: boolean;
  voiceVolume: number;
  voiceOffset: number;
  musicVolume: number;
  ducking: boolean;
  duration: number;
}

const DUCK = 0.25;

/**
 * Programa la mezcla en `ctx` desde el segundo `from` del Reel, arrancando en el tiempo de contexto `at`.
 * La salida va a `dest` (parlantes en la vista previa, MediaStream al exportar).
 */
export function scheduleMix(ctx: AudioContext, plan: MixPlan, at: number, from: number, dest: AudioNode) {
  const nodes: AudioScheduledSourceNode[] = [];
  const end = at + Math.max(0, plan.duration - from);
  // fade out final para que no corte en seco
  const master = ctx.createGain();
  master.gain.setValueAtTime(1, at);
  master.gain.setValueAtTime(1, Math.max(at, end - 0.6));
  master.gain.linearRampToValueAtTime(0, end);
  master.connect(dest);

  if (plan.music) {
    const src = ctx.createBufferSource();
    src.buffer = plan.music;
    src.loop = plan.musicLoop;
    const vol = ctx.createGain();
    vol.gain.value = plan.musicVolume;
    const duck = ctx.createGain();
    duck.gain.setValueAtTime(1, at);
    if (plan.ducking && plan.voiceSegs?.length) {
      for (const s of plan.voiceSegs) {
        const a = plan.voiceOffset + s.start - from;
        const b = plan.voiceOffset + s.end - from;
        if (b <= 0) continue;
        // baja suave al 25 % un instante antes de cada frase y sube despacio en la pausa
        duck.gain.setTargetAtTime(DUCK, at + Math.max(0, a - 0.12), 0.07);
        duck.gain.setTargetAtTime(1, at + Math.max(0, b + 0.15), 0.28);
      }
    }
    src.connect(vol).connect(duck).connect(master);
    const off = plan.musicLoop ? from % plan.music.duration : Math.min(from, plan.music.duration);
    src.start(at, off);
    src.stop(end + 0.05);
    nodes.push(src);
  }
  if (plan.voice) {
    const src = ctx.createBufferSource();
    src.buffer = plan.voice;
    const vol = ctx.createGain();
    vol.gain.value = plan.voiceVolume;
    src.connect(vol).connect(master);
    const delay = plan.voiceOffset - from;
    if (delay + plan.voice.duration > 0) {
      src.start(at + Math.max(0, delay), Math.max(0, -delay));
      src.stop(end + 0.05);
      nodes.push(src);
    }
  }
  return {
    stop() {
      for (const n of nodes)
        try {
          n.stop();
        } catch {
          /* ya detenido */
        }
      master.disconnect();
    },
  };
}
