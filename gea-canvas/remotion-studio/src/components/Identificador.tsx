import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA } from '../brand';
import { enter, fadeOut } from './Stickers';

/**
 * Identificador editorial de hotel boutique (reemplaza la píldora ovalada "● Abierto 24 hs"; ver CLAUDE.md):
 *   ■ ABIERTO 24 HS · 365 DÍAS
 *   ───────────────────────────  (divisoria de 2 px)
 * Manrope en mayúsculas con tracking 0.14em: la primera parte en 800, el resto en 500.
 * Lleva un cuadrado de 6×6 px en verde #10B981 SOLO si dice "abierto"; si es una firma, un guion de 2 px.
 * Sin cápsula ni bordes redondeados. Variante `sello` (rectángulo con radio 3 px) solo sobre fondos muy cargados.
 *
 * `rows`: filas de partes. En video, cada parte entra con su `at` (frame) subiendo desde su máscara;
 * la divisoria se dibuja con la primera. Asentado = sin transform (anti-temblequeo).
 */
export type IdentificadorProps = {
  rows: { text: string; at?: number }[][];
  abierto?: boolean;
  variant?: 'linea' | 'sello';
  align?: 'left' | 'center';
  size?: number;
  end?: number;
};

const FAM = "'Manrope', sans-serif";

export const Identificador: React.FC<IdentificadorProps> = ({ rows, abierto = true, variant = 'linea', align = 'left', size = 32, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const first = rows[0][0].at;
  const p0 = first === undefined ? 1 : enter(frame - first, fps);
  if (p0 <= 0) return null;
  const out = end === undefined ? 1 : fadeOut(frame, end + 9, 9);
  const sello = variant === 'sello';
  const lead = abierto ? (
    <span style={{ width: 6, height: 6, background: GEA.ok, flex: 'none' }} />
  ) : (
    <span style={{ width: 36, height: 2, background: GEA.neon, flex: 'none' }} />
  );
  let k = 0;
  return (
    <div
      style={{
        opacity: out,
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: align === 'center' ? 'center' : 'flex-start',
        gap: 14,
        ...(sello
          ? { padding: '20px 26px', borderRadius: 3, border: '1.5px solid rgba(255,255,255,0.42)', background: 'rgba(9,9,11,0.74)' }
          : {}),
      }}
    >
      {rows.map((row, r) => (
        <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {r === 0 && lead}
          {row.map((pt, i) => {
            const idx = k++;
            const q = pt.at === undefined ? 1 : enter(frame - pt.at, fps);
            // la parte que todavía no entró ocupa su lugar (oculta bajo la máscara): el ancho del bloque no cambia
            const y = Math.round((1 - q) * 110);
            return (
              <React.Fragment key={pt.text}>
                {i > 0 && <span style={{ fontFamily: FAM, fontWeight: 500, fontSize: size, color: 'rgba(255,255,255,0.5)', opacity: q }}>·</span>}
                {/* máscara con margen: el texto sube desde abajo sin que el recorte toque los bordes de las letras */}
                <span style={{ overflow: 'hidden', padding: '6px 4px', margin: '-6px -4px', display: 'inline-block' }}>
                  <span
                    style={{
                      display: 'inline-block',
                      transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)`,
                      fontFamily: FAM,
                      fontWeight: idx === 0 ? 800 : 500,
                      fontSize: size,
                      lineHeight: 1.15,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: '#fff',
                      whiteSpace: 'nowrap',
                      textShadow: sello ? undefined : '0 1px 10px rgba(0,0,0,0.7)',
                    }}
                  >
                    {pt.text}
                  </span>
                </span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
      {!sello && (
        <div
          style={{
            alignSelf: 'stretch',
            height: 2,
            marginTop: 4,
            background: 'rgba(255,255,255,0.32)',
            transformOrigin: align === 'center' ? 'center' : 'left center',
            transform: p0 >= 1 ? 'none' : `scaleX(${p0.toFixed(4)})`,
          }}
        />
      )}
    </div>
  );
};
