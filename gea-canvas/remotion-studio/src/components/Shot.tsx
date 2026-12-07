import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { FPS } from '../timing';
import { GEA } from '../brand';

export type ShotSpec = {
  src: string; // archivo en public/media (video .mp4 o foto .jpg/.png)
  from: number; // frame de inicio en la composición
  to: number; // frame de fin
  inSec?: number; // video: punto de entrada
  outSec?: number; // video: punto de salida (se ralentiza para cubrir la toma, nunca menos de 0.5×)
  zoom?: [number, number]; // Ken Burns sutil
  pan?: [number, number]; // desplazamiento X en %
  tilt?: [number, number]; // desplazamiento Y en %
  position?: string; // object-position (encuadre)
  origin?: string; // transform-origin del zoom (para reencuadrar un detalle)
  blur?: number; // fondo detrás de placas
  dim?: number; // oscurecido extra 0–1
  tone?: string; // filtro extra (ej. bajar el cielo de día)
};

const XFADE = 9; // 300 ms de fundido cruzado

const isImage = (src: string) => /\.(jpe?g|png|webp)$/i.test(src);

/** Toma (video o foto) con filtro nocturno GEA, Ken Burns y fundido cruzado de entrada. */
export const Shot: React.FC<{ s: ShotSpec; first?: boolean }> = ({ s, first }) => {
  const dur = s.to - s.from + XFADE;
  let rate = 1;
  if (!isImage(s.src)) {
    const srcLen = (s.outSec ?? 0) - (s.inSec ?? 0);
    rate = Math.max(0.5, Math.min(1, srcLen / (dur / FPS)));
    if (srcLen / rate < dur / FPS - 0.05) {
      console.warn(`[GEA] La toma ${s.src} (${srcLen.toFixed(1)} s) no alcanza a cubrir ${(dur / FPS).toFixed(1)} s: partila en dos.`);
    }
  }
  return (
    <Sequence from={Math.max(0, s.from - (first ? 0 : XFADE))} durationInFrames={dur} layout="none">
      <ShotInner s={s} dur={dur} rate={rate} first={first} />
    </Sequence>
  );
};

const ShotInner: React.FC<{ s: ShotSpec; dur: number; rate: number; first?: boolean }> = ({ s, dur, rate, first }) => {
  const f = useCurrentFrame();
  const t = f / dur;
  const opacity = first ? 1 : interpolate(f, [0, XFADE], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const [z0, z1] = s.zoom ?? [1.03, 1.1];
  const [p0, p1] = s.pan ?? [0, 0];
  const [y0, y1] = s.tilt ?? [0, 0];
  const ease = { easing: Easing.inOut(Easing.sin) };
  const scale = interpolate(t, [0, 1], [z0, z1], ease);
  const tx = interpolate(t, [0, 1], [p0, p1], ease);
  const ty = interpolate(t, [0, 1], [y0, y1], ease);
  const style: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: s.position ?? 'center',
    filter: `brightness(${0.86 - (s.dim ?? 0) * 0.45}) contrast(1.12) saturate(0.8) ${s.tone ?? ''} ${s.blur ? `blur(${s.blur}px)` : ''}`,
  };
  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', backgroundColor: GEA.night }}>
      <AbsoluteFill style={{ transform: `translate(${tx}%, ${ty}%) scale(${scale})`, transformOrigin: s.origin ?? 'center' }}>
        {isImage(s.src) ? (
          <Img src={staticFile(`media/${s.src}`)} style={style} />
        ) : (
          <OffthreadVideo src={staticFile(`media/${s.src}`)} trimBefore={Math.round((s.inSec ?? 0) * FPS)} playbackRate={rate} muted style={style} />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Capa de color nocturno: tinte vino, viñeta y velos oscuros arriba/abajo para lectura. */
export const NightGrade: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: GEA.wine, mixBlendMode: 'multiply', opacity: 0.32 }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(9,9,11,0.66) 100%)' }} />
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, rgba(9,9,11,0.72) 0%, rgba(9,9,11,0.18) 26%, rgba(9,9,11,0) 40%, rgba(9,9,11,0) 60%, rgba(9,9,11,0.8) 100%)',
      }}
    />
  </>
);

/**
 * Micro-grano anti-banding: un ruido monocromo fino que se mueve cada cuadro.
 * Rompe los degradés oscuros para que la recompresión de Instagram no los convierta en escalones.
 */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.075 }) => {
  const f = useCurrentFrame();
  const x = (f * 73) % 256;
  const y = (f * 151) % 256;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile('grano.png')})`,
        backgroundSize: '256px 256px',
        backgroundPosition: `${x}px ${y}px`,
        mixBlendMode: 'overlay',
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
};

/** Barrido de luz suave en los cambios de escena (corto, sin halos grandes). */
export const NeonSweep: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  if (f < -2 || f > 14) return null;
  const x = interpolate(f, [-2, 14], [-30, 130]);
  const o = interpolate(f, [-2, 3, 14], [0, 0.6, 0]);
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background: `linear-gradient(100deg, transparent ${x - 10}%, rgba(255,46,147,0.28) ${x - 3}%, rgba(255,255,255,0.4) ${x}%, rgba(255,46,147,0.28) ${x + 3}%, transparent ${x + 10}%)`,
        mixBlendMode: 'screen',
      }}
    />
  );
};
