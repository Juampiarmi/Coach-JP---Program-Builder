import React from 'react';
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, Easing } from 'remotion';
import { FPS } from '../timing';
import { GEA } from '../brand';

export type ShotSpec = {
  src: string; // archivo en public/media
  from: number; // frame de inicio en la composición
  to: number; // frame de fin
  inSec: number; // punto de entrada en el clip
  outSec: number; // punto de salida en el clip (se ralentiza para cubrir la toma, nunca menos de 0.5×)
  zoom?: [number, number]; // Ken Burns
  pan?: [number, number]; // desplazamiento X en %
  position?: string; // object-position
  blur?: number; // para placas de fondo
  dim?: number; // oscurecido extra 0–1
};

const XFADE = 9;

/** Toma de video con filtro nocturno GEA, Ken Burns y fundido cruzado de entrada. */
export const Shot: React.FC<{ s: ShotSpec; first?: boolean }> = ({ s, first }) => {
  const dur = s.to - s.from + XFADE;
  const srcLen = s.outSec - s.inSec;
  const rate = Math.max(0.5, Math.min(1, srcLen / (dur / FPS)));
  if (srcLen / rate < dur / FPS - 0.05) {
    console.warn(`[GEA] La toma ${s.src} (${srcLen.toFixed(1)} s) no alcanza a cubrir ${(dur / FPS).toFixed(1)} s: partila en dos.`);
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
  const opacity = first ? 1 : interpolate(f, [0, XFADE], [0, 1], { extrapolateRight: 'clamp' });
  const [z0, z1] = s.zoom ?? [1.06, 1.16];
  const [p0, p1] = s.pan ?? [0, 0];
  const scale = interpolate(t, [0, 1], [z0, z1], { easing: Easing.inOut(Easing.sin) });
  const tx = interpolate(t, [0, 1], [p0, p1]);
  return (
    <AbsoluteFill style={{ opacity, overflow: 'hidden', backgroundColor: GEA.night }}>
      <AbsoluteFill style={{ transform: `scale(${scale}) translateX(${tx}%)` }}>
        <OffthreadVideo
          src={staticFile(`media/${s.src}`)}
          trimBefore={Math.round(s.inSec * FPS)}
          playbackRate={rate}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: s.position ?? 'center',
            filter: `brightness(${0.86 - (s.dim ?? 0) * 0.45}) contrast(1.14) saturate(0.78) ${s.blur ? `blur(${s.blur}px)` : ''}`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Capa de color nocturno: tinte vino, viñeta y degradés para legibilidad arriba/abajo. */
export const NightGrade: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: GEA.wine, mixBlendMode: 'multiply', opacity: 0.32 }} />
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse at 70% 20%, rgba(255,46,147,0.22), transparent 55%)',
        mixBlendMode: 'screen',
      }}
    />
    <AbsoluteFill
      style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(9,9,11,0.7) 100%)' }}
    />
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, rgba(9,9,11,0.7) 0%, rgba(9,9,11,0) 22%, rgba(9,9,11,0) 62%, rgba(9,9,11,0.82) 100%)',
      }}
    />
  </>
);

/** Destello neón horizontal en los cambios de escena. */
export const NeonSweep: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame() - at;
  if (f < -2 || f > 14) return null;
  const x = interpolate(f, [-2, 14], [-30, 130]);
  const o = interpolate(f, [-2, 3, 14], [0, 0.9, 0]);
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background: `linear-gradient(100deg, transparent ${x - 18}%, rgba(255,46,147,0.35) ${x - 4}%, rgba(255,255,255,0.55) ${x}%, rgba(255,46,147,0.35) ${x + 4}%, transparent ${x + 18}%)`,
        mixBlendMode: 'screen',
      }}
    />
  );
};
