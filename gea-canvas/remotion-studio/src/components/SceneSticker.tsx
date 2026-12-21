import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, GEA, neonText, STAGGER } from '../brand';
import { enter, fadeOut } from './Stickers';

/**
 * Sticker de escena: placa ahumada con borde rosa definido y titular Syncopate en 1–2 líneas (34 px).
 * Sin backdrop-filter (queda quieta sobre fotos en movimiento) y sin transform cuando está asentada.
 * Entra la placa y, 3 frames después, cada línea; sale con ease-in cúbico.
 */
export const SceneSticker: React.FC<{ lines: string[]; start: number; end: number }> = ({ lines, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0 || frame > end) return null;
  const p = enter(f, fps);
  const out = fadeOut(frame, end, 8);
  const lift = (v: number, d: number) => (v >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - v) * d)}px, 0)`);
  return (
    <div
      style={{
        opacity: p * out,
        transform: lift(p, 24),
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        padding: '30px 46px 32px',
        borderRadius: 30,
        background: 'linear-gradient(160deg, rgba(36,14,28,0.86), rgba(12,8,12,0.82))',
        border: `1.5px solid rgba(255,46,147,0.75)`,
        boxShadow: `0 18px 44px rgba(0,0,0,0.5), 0 0 10px rgba(255,46,147,0.35)`,
      }}
    >
      {lines.map((l, k) => {
        const q = enter(f - (k + 1) * STAGGER, fps);
        return (
          <div
            key={l}
            style={{
              opacity: q,
              transform: lift(q, 12),
              fontFamily: FONT.display,
              fontWeight: 700,
              fontSize: 34,
              lineHeight: 1.18,
              letterSpacing: '0.08em',
              color: k === 0 ? '#fff' : GEA.white,
              textShadow: k === 0 ? neonText(GEA.neon, 0.45) : '0 2px 10px rgba(0,0,0,0.6)',
              whiteSpace: 'nowrap',
              textAlign: 'center',
            }}
          >
            {l}
          </div>
        );
      })}
    </div>
  );
};
