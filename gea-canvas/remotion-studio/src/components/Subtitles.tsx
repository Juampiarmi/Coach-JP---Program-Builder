import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, GEA, Layout } from '../brand';
import { Cue, FPS, VozTiming } from '../timing';

/**
 * Subtítulos en zona segura. Las palabras se van "encendiendo" a medida que Ceci las dice
 * (el avance sale de los tiempos por carácter de la locución, mapeados al texto corregido).
 */
export const Subtitles: React.FC<{ cues: Cue[]; tm: VozTiming; layout: Layout; solid?: boolean }> = ({ cues, tm, layout, solid }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const cue = cues.find((c) => t >= c.start - 0.05 && t < c.end);
  if (!cue) return null;

  // fracción del fragmento ya locutada
  let said = 0;
  for (let i = cue.i0; i <= cue.i1; i++) if (tm.alignment.starts[i] <= t) said++;
  const frac = said / (cue.i1 - cue.i0 + 1);

  const words = cue.show.split(' ');
  const total = cue.show.length;
  let acc = 0;
  const f0 = Math.round(cue.start * FPS);
  const p0 = spring({ frame: frame - f0, fps, config: { damping: 16, mass: 0.5 } });
  const p = p0 >= 0.995 ? 1 : p0; // la cola del resorte no deja la banda vibrando por debajo del píxel

  return (
    <div
      style={{
        position: 'absolute',
        left: layout.left,
        right: layout.right,
        bottom: layout.bottom,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 18)}px, 0)`,
          opacity: p,
          maxWidth: '100%',
          padding: '18px 30px 20px',
          borderRadius: 24,
          // `solid`: banda ahumada sin backdrop-filter (queda quieta sobre fotos en movimiento)
          background: solid ? 'rgba(9,9,11,0.78)' : 'rgba(9,9,11,0.55)',
          backdropFilter: solid ? undefined : 'blur(14px)',
          border: `1px solid ${GEA.glassLine}`,
          borderBottom: `3px solid ${GEA.neon}`,
          boxShadow: `0 12px 40px rgba(0,0,0,0.45), 0 6px 22px -10px ${GEA.neonGlow}`,
          textAlign: 'center',
          textWrap: 'balance',
          fontFamily: FONT.body,
          fontWeight: 800,
          fontSize: layout.subSize,
          lineHeight: 1.22,
          letterSpacing: '-0.005em',
          color: '#fff',
        }}
      >
        {words.map((w, k) => {
          const start = acc / total;
          acc += w.length + 1;
          const lit = start <= frac + 0.02;
          return (
            <span key={k} style={{ opacity: lit ? 1 : 0.42, textShadow: lit ? '0 2px 12px rgba(0,0,0,0.6)' : 'none' }}>
              {w}
              {k < words.length - 1 ? ' ' : ''}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Sello visible mientras la locución sea la voz guía (para no publicar un borrador por error). */
export const GuideStamp: React.FC<{ tm: VozTiming }> = ({ tm }) => {
  if (tm.source.startsWith('elevenlabs')) return null;
  return (
    <div
      style={{
        position: 'absolute',
        top: 34,
        left: 34,
        padding: '10px 18px',
        borderRadius: 10,
        background: 'rgba(255,181,71,0.92)',
        color: '#140910',
        fontFamily: FONT.tech,
        fontSize: 18,
        letterSpacing: '0.12em',
      }}
    >
      BORRADOR · VOZ GUÍA (NO ES CECI)
    </div>
  );
};
