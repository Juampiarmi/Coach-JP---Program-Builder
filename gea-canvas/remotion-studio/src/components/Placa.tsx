import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEA } from '../brand';
import { Grain, NightGrade } from './Shot';
import { LogoMark } from './Stickers';

/**
 * Placa estática GEA (feed 1080×1350 / historia 1080×1920) para campañas cortas.
 * Una sola familia tipográfica (Manrope) en dos pesos: 500 y 800. `**palabra**` = 800 en rosa #FF2E93.
 * Superficie ahumada sin backdrop-filter, borde definido de 1.5 px, micro-grano encima de todo.
 */
export type PlacaSpec = {
  format: 'feed' | 'story';
  bg: { kind: 'photo'; src: string; blur?: number; dim?: number; position?: string } | { kind: 'slate' };
  title: string;
  lines?: { label: string; value: string }[];
  body?: string;
  note?: string;
  page?: string;
  open?: string; // píldora verde: solo para "abierto"
  logo?: 'top' | 'hero';
  place?: 'center' | 'bottom';
};

export const SAFE = {
  feed: { top: 80, bottom: 80, left: 80, right: 80 },
  story: { top: 220, bottom: 320, left: 80, right: 120 },
} as const;

const W500 = { fontFamily: "'Manrope', sans-serif", fontWeight: 500 } as const;
const W800 = { fontFamily: "'Manrope', sans-serif", fontWeight: 800 } as const;

/** `**x**` → rosa en 800; el resto hereda. */
export const Rich: React.FC<{ text: string; accent?: string }> = ({ text, accent = GEA.neon }) => (
  <>
    {text.split(/(\*\*[^*]+\*\*)/g).map((p, i) =>
      p.startsWith('**') ? (
        <span key={i} style={{ ...W800, color: accent }}>
          {p.slice(2, -2)}
        </span>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      ),
    )}
  </>
);

export const Placa: React.FC<{ spec: PlacaSpec }> = ({ spec }) => {
  const S = SAFE[spec.format];
  const story = spec.format === 'story';
  const hero = spec.logo === 'hero';
  return (
    <AbsoluteFill style={{ backgroundColor: GEA.night }}>
      {spec.bg.kind === 'photo' ? (
        <>
          <AbsoluteFill style={{ overflow: 'hidden' }}>
            <Img
              src={staticFile(`media/${spec.bg.src}`)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: spec.bg.position ?? 'center',
                transform: spec.bg.blur ? 'scale(1.08)' : undefined,
                filter: `brightness(${0.86 - (spec.bg.dim ?? 0) * 0.45}) contrast(1.1) saturate(0.82) ${spec.bg.blur ? `blur(${spec.bg.blur}px)` : ''}`,
              }}
            />
          </AbsoluteFill>
          <NightGrade />
        </>
      ) : (
        <>
          <AbsoluteFill style={{ overflow: 'hidden' }}>
            <Img src={staticFile('fondo-gea-pizarra.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </AbsoluteFill>
          <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(20,9,16,0.35), rgba(9,9,11,0.55))` }} />
        </>
      )}

      {/* isotipo fijo arriba (o grande, como protagonista) y contador del carrusel */}
      {!hero && (
        <div style={{ position: 'absolute', top: S.top, left: S.left, right: S.right, display: 'flex', justifyContent: 'center' }}>
          <LogoMark width={story ? 150 : 132} />
        </div>
      )}
      {spec.page && (
        <div style={{ position: 'absolute', top: S.top - 4, right: S.right, ...W800, fontSize: 32, color: '#fff', padding: '8px 20px', borderRadius: 99, background: 'rgba(12,8,12,0.78)', border: '1.5px solid rgba(255,46,147,0.7)' }}>
          {spec.page}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: S.left,
          right: S.right,
          top: S.top + (hero ? 0 : 120),
          bottom: S.bottom,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: spec.place === 'bottom' ? 'flex-end' : 'center',
          gap: hero ? 64 : 0,
        }}
      >
        {hero && <LogoMark width={story ? 520 : 460} />}
        <div
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: story ? '58px 56px 60px' : '52px 56px 56px',
            borderRadius: 36,
            background: 'linear-gradient(160deg, rgba(28,12,22,0.84), rgba(10,8,10,0.84))',
            border: `1.5px solid ${GEA.glassLine}`,
            boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
            color: '#fff',
          }}
        >
          <div style={{ width: 120, height: 3, background: GEA.neon, marginBottom: 30 }} />
          <div style={{ ...W800, fontSize: story ? 66 : 62, lineHeight: 1.1, letterSpacing: '-0.01em', whiteSpace: 'pre-line' }}>
            <Rich text={spec.title} />
          </div>
          {spec.body && (
            <div style={{ ...W500, fontSize: story ? 44 : 42, lineHeight: 1.3, marginTop: 26, color: 'rgba(255,255,255,0.9)' }}>
              <Rich text={spec.body} />
            </div>
          )}
          {spec.lines && (
            <div style={{ marginTop: 34, display: 'flex', flexDirection: 'column', gap: story ? 34 : 26 }}>
              {spec.lines.map((l, i) => (
                <div key={i} style={{ paddingTop: i ? (story ? 34 : 26) : 0, borderTop: i ? '2px solid rgba(255,255,255,0.12)' : 'none' }}>
                  <div style={{ ...W500, fontSize: 34, color: 'rgba(255,255,255,0.72)', lineHeight: 1.25 }}>{l.label}</div>
                  <div style={{ ...W800, fontSize: story ? 48 : 44, lineHeight: 1.2, marginTop: 6 }}>
                    <Rich text={l.value} />
                  </div>
                </div>
              ))}
            </div>
          )}
          {spec.note && (
            <div style={{ ...W500, fontSize: 38, lineHeight: 1.3, marginTop: 34, color: 'rgba(255,255,255,0.85)' }}>
              <Rich text={spec.note} />
            </div>
          )}
          {spec.open && (
            <div style={{ marginTop: 34, display: 'inline-flex', alignItems: 'center', gap: 14, padding: '16px 26px', borderRadius: 99, border: '2px solid rgba(16,185,129,0.65)', background: 'rgba(12,10,12,0.6)', ...W800, fontSize: 32 }}>
              <span style={{ width: 16, height: 16, borderRadius: 99, background: GEA.ok, boxShadow: `0 0 8px ${GEA.okGlow}` }} />
              {spec.open}
            </div>
          )}
        </div>
      </div>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};
