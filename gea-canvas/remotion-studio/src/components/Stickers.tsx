import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { FONT, GEA, LOGO_PATHS, LOGO_VIEWBOX, neonBox, neonText } from '../brand';

/** Parpadeo de tubo neón al encenderse (0 → 1 con dos titileos). */
export const flicker = (f: number) => {
  if (f < 0) return 0;
  const seq = [0, 0.8, 0.15, 0.9, 0.3, 1];
  const i = Math.floor(f / 2);
  return i < seq.length ? seq[i] : 1;
};

const pop = (f: number, fps: number, damping = 14) => spring({ frame: f, fps, config: { damping, mass: 0.6 } });

/** Salida suave: devuelve opacidad 1→0 en los últimos `n` frames antes de `end`. */
export const fadeOut = (f: number, end: number, n = 8) =>
  interpolate(f, [end - n, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

/* ─────────────── Escena 1 · Badge neón ─────────────── */
export const NeonBadge: React.FC<{ start: number; end: number; text: string; scale: number }> = ({
  start,
  end,
  text,
  scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0 || frame > end) return null;
  const on = flicker(f);
  const s = interpolate(pop(f, fps), [0, 1], [0.85, 1]);
  return (
    <div
      style={{
        transform: `scale(${s * scale})`,
        opacity: on * fadeOut(frame, end),
        display: 'inline-flex',
        alignItems: 'center',
        gap: 18,
        padding: '22px 38px',
        borderRadius: 999,
        border: `3px solid ${GEA.neon}`,
        boxShadow: neonBox(GEA.neon, on),
        background: 'rgba(9,9,11,0.45)',
        fontFamily: FONT.display,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: '0.14em',
        color: '#fff',
        textShadow: neonText(GEA.neon, 0.7 * on),
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/* ─────────────── Escena 2 · Íconos de confort ─────────────── */
const ICONS: Record<string, React.ReactNode> = {
  ac: (
    <g>
      <path d="M32 6v52M9.5 19l45 26M9.5 45l45-26" />
      <path d="M25 9l7 6 7-6M25 55l7-6 7 6M8 27l9 2 2-9M56 37l-9-2-2 9M8 37l9-2 2 9M56 27l-9 2-2-9" />
    </g>
  ),
  jacuzzi: (
    <g>
      <path d="M6 34h52v6a14 14 0 0 1-14 14H20A14 14 0 0 1 6 40z" />
      <path d="M14 54l-3 5M50 54l3 5M14 34V14a6 6 0 0 1 12 0" />
      <path d="M32 26c-2-3 2-5 0-8M41 26c-2-3 2-5 0-8M50 26c-2-3 2-5 0-8" />
    </g>
  ),
  tv: (
    <g>
      <rect x="6" y="12" width="52" height="34" rx="4" />
      <path d="M24 56h16M32 46v10" />
      <path d="M27 23l10 6-10 6z" />
    </g>
  ),
  wifi: (
    <g>
      <path d="M6 24a37 37 0 0 1 52 0M14 33a25 25 0 0 1 36 0M22 42a13 13 0 0 1 20 0" />
      <circle cx="32" cy="51" r="3" fill="currentColor" />
    </g>
  ),
};

export const AmenityRow: React.FC<{
  items: { icon: string; label: string; at: number }[];
  end: number;
  scale: number;
  compact?: boolean;
}> = ({ items, end, scale, compact }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < items[0].at - 2 || frame > end) return null;
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: compact ? 'repeat(4, 1fr)' : 'repeat(2, 1fr)',
        gap: 22,
        transform: `scale(${scale})`,
        opacity: fadeOut(frame, end),
      }}
    >
      {items.map((it) => {
        const f = frame - it.at;
        const p = f < 0 ? 0 : pop(f, fps, 12);
        const on = flicker(f);
        return (
          <div
            key={it.icon}
            style={{
              opacity: p,
              transform: `translateY(${(1 - p) * 40}px) scale(${0.8 + 0.2 * p})`,
              width: compact ? 210 : 330,
              padding: '26px 18px 22px',
              borderRadius: 28,
              background: GEA.glass,
              border: `1px solid ${GEA.glassLine}`,
              backdropFilter: 'blur(18px)',
              boxShadow: `0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <svg
              viewBox="0 0 64 64"
              width={compact ? 70 : 84}
              height={compact ? 70 : 84}
              fill="none"
              stroke="#fff"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ color: '#fff', filter: `drop-shadow(0 0 ${6 * on}px ${GEA.neon}) drop-shadow(0 0 ${16 * on}px ${GEA.neon})` }}
            >
              {ICONS[it.icon]}
            </svg>
            <div
              style={{
                fontFamily: FONT.tech,
                fontSize: compact ? 17 : 21,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#fff',
                textAlign: 'center',
              }}
            >
              {it.label}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ─────────────── Escena 3 · Placa glass Room Service ─────────────── */
export const RoomServicePlate: React.FC<{
  start: number;
  end: number;
  items: { label: string; at: number }[];
  scale: number;
}> = ({ start, end, items, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0 || frame > end) return null;
  const p = pop(f, fps, 16);
  const line = interpolate(f, [4, 22], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        width: 860,
        transform: `translateY(${(1 - p) * 60}px) scale(${scale})`,
        opacity: p * fadeOut(frame, end),
        padding: '54px 56px 50px',
        borderRadius: 40,
        background: 'linear-gradient(160deg, rgba(40,14,30,0.62), rgba(12,8,12,0.58))',
        border: `1px solid ${GEA.glassLine}`,
        backdropFilter: 'blur(26px) saturate(1.2)',
        boxShadow: '0 30px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.1)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: 4,
          width: `${line}%`,
          background: GEA.neon,
          boxShadow: `0 0 18px ${GEA.neon}`,
        }}
      />
      <div style={{ fontFamily: FONT.tech, fontSize: 20, letterSpacing: '0.3em', color: 'rgba(255,255,255,0.6)' }}>
        A TU HABITACIÓN · SIN SALIR
      </div>
      <div
        style={{
          marginTop: 14,
          fontFamily: FONT.display,
          fontWeight: 700,
          fontSize: 54,
          lineHeight: 1.1,
          letterSpacing: '0.06em',
          color: '#fff',
          textShadow: neonText(GEA.neon, 0.45),
        }}
      >
        ROOM SERVICE
        <br />
        <span style={{ color: GEA.neon }}>24 HS</span>
      </div>
      <div style={{ marginTop: 34, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
        {items.map((it) => {
          const g = frame - it.at;
          const q = g < 0 ? 0 : pop(g, fps, 13);
          return (
            <div
              key={it.label}
              style={{
                opacity: q,
                transform: `translateY(${(1 - q) * 24}px)`,
                padding: '14px 24px',
                borderRadius: 999,
                border: `1.5px solid ${q > 0.5 ? 'rgba(255,46,147,0.7)' : GEA.glassLine}`,
                background: 'rgba(255,255,255,0.06)',
                fontFamily: FONT.body,
                fontWeight: 700,
                fontSize: 30,
                color: '#fff',
              }}
            >
              {it.label}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ─────────────── Escena 4 · Píldora "Abierto" ─────────────── */
export const OpenPill: React.FC<{ parts: { text: string; at: number }[]; end: number; scale: number }> = ({
  parts,
  end,
  scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - parts[0].at;
  if (f < 0 || frame > end) return null;
  const p = pop(f, fps, 15);
  const pulse = 0.55 + 0.45 * Math.sin((frame / fps) * Math.PI * 2);
  return (
    <div
      style={{
        transform: `scale(${(0.9 + 0.1 * p) * scale})`,
        opacity: p * fadeOut(frame, end),
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        padding: '22px 34px',
        borderRadius: 999,
        background: 'rgba(9,9,11,0.62)',
        border: `1.5px solid rgba(16,185,129,0.55)`,
        boxShadow: `0 0 26px rgba(16,185,129,0.28), inset 0 0 18px rgba(16,185,129,0.12)`,
        backdropFilter: 'blur(16px)',
        fontFamily: FONT.body,
        fontWeight: 800,
        fontSize: 31,
        color: '#fff',
        whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: 99,
          background: GEA.ok,
          boxShadow: `0 0 ${8 + 14 * pulse}px ${GEA.okGlow}`,
          flex: 'none',
        }}
      />
      {parts.map((pt, k) => {
        const q = interpolate(frame - pt.at, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <span
            key={pt.text}
            style={{
              opacity: q,
              maxWidth: q * 600,
              overflow: 'hidden',
              display: 'inline-block',
              transition: 'none',
            }}
          >
            {k > 0 && <span style={{ color: 'rgba(255,255,255,0.45)', margin: '0 12px 0 2px' }}>·</span>}
            {pt.text}
          </span>
        );
      })}
    </div>
  );
};

/* ─────────────── Cierre · Isotipo GEA encendiéndose ─────────────── */
export const NeonLogo: React.FC<{ start: number; width: number; tagline?: string }> = ({ start, width, tagline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0) return null;
  const on = flicker(f);
  const breath = 0.85 + 0.15 * Math.sin((f / fps) * Math.PI * 1.2);
  const k = on * breath;
  const h = (width * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;
  const tag = interpolate(f, [14, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 46 }}>
      <svg
        width={width}
        height={h}
        viewBox={`${LOGO_VIEWBOX.x} ${LOGO_VIEWBOX.y} ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`}
        style={{
          overflow: 'visible',
          opacity: 0.15 + 0.85 * on,
          filter: `drop-shadow(0 0 ${2 * k}px #fff) drop-shadow(0 0 ${10 * k}px ${GEA.neon}) drop-shadow(0 0 ${28 * k}px ${GEA.neon}) drop-shadow(0 0 ${60 * k}px ${GEA.neon})`,
        }}
      >
        {LOGO_PATHS.map((p, i) => (
          <path key={i} d={p.d} fillRule={p.rule} fill="#fff" />
        ))}
      </svg>
      {tagline && (
        <div
          style={{
            opacity: tag,
            transform: `translateY(${(1 - tag) * 14}px)`,
            fontFamily: FONT.tech,
            fontSize: 22,
            letterSpacing: '0.42em',
            color: 'rgba(255,255,255,0.8)',
            textAlign: 'center',
          }}
        >
          {tagline}
        </div>
      )}
    </div>
  );
};
