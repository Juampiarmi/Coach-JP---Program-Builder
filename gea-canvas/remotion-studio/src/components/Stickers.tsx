import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, GEA, LOGO_PATHS, LOGO_VIEWBOX, neonBox, neonText, SPRING, STAGGER } from '../brand';

/**
 * Entrada física suave (0 → 1), sin rebote. El resorte se acerca a 1 de forma asintótica y su cola dura segundos:
 * pasado el 99.5 % se fija en 1 exacto, para que nada quede vibrando por debajo del píxel ni alterne recortes.
 */
export const enter = (f: number, fps: number, durationInFrames = 18) => {
  if (f <= 0) return 0;
  const v = spring({ frame: f, fps, config: SPRING, durationInFrames });
  return v >= 0.995 ? 1 : v;
};

/** Encendido neón suave (ease-out cúbico, sin parpadeos bruscos). */
export const glowOn = (f: number, n = 14) =>
  interpolate(f, [0, n], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });

/** Salida: 1 → 0 en los últimos `n` frames antes de `end`. */
export const fadeOut = (f: number, end: number, n = 9) =>
  interpolate(f, [end - n, end], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });

const GlassSurface: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(36,14,28,0.66), rgba(12,8,12,0.62))',
  border: `1.5px solid ${GEA.glassLine}`,
  backdropFilter: 'blur(22px) saturate(1.15)',
  boxShadow: '0 24px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
};

/* ─────────────── Isotipo GEA fijo (ancla de la grilla) ─────────────── */
export const LogoMark: React.FC<{ width: number; color?: string; glow?: number }> = ({ width, color = '#fff', glow = 0 }) => {
  const h = (width * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;
  return (
    <svg
      width={width}
      height={h}
      viewBox={`${LOGO_VIEWBOX.x} ${LOGO_VIEWBOX.y} ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`}
      style={{
        overflow: 'visible',
        filter: glow > 0 ? `drop-shadow(0 0 ${2 * glow}px #fff) drop-shadow(0 0 ${7 * glow}px ${GEA.neon}) drop-shadow(0 0 ${14 * glow}px ${GEA.neon})` : 'drop-shadow(0 2px 8px rgba(0,0,0,0.55))',
      }}
    >
      {LOGO_PATHS.map((p, i) => (
        <path key={i} d={p.d} fillRule={p.rule} fill={color} />
      ))}
    </svg>
  );
};

export const AnchoredLogo: React.FC<{ end: number; width: number }> = ({ end, width }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [4, 20], [0, 0.92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * fadeOut(frame, end, 12);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <LogoMark width={width} />
    </div>
  );
};

/* ─────────────── Escena 1 · Badge neón ─────────────── */
export const NeonBadge: React.FC<{ start: number; end: number; text: string; scale: number }> = ({ start, end, text, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0 || frame > end) return null;
  const p = enter(f, fps);
  const g = glowOn(f - 4);
  return (
    <div
      style={{
        transform: `translateY(${(1 - p) * 26}px) scale(${scale})`,
        opacity: p * fadeOut(frame, end),
        display: 'inline-flex',
        alignItems: 'center',
        padding: '24px 40px',
        borderRadius: 999,
        border: `3px solid ${GEA.neon}`,
        boxShadow: neonBox(GEA.neon, g),
        background: 'rgba(14,8,12,0.72)',
        backdropFilter: 'blur(14px)',
        fontFamily: FONT.display,
        fontWeight: 700,
        fontSize: 30,
        letterSpacing: '0.14em',
        color: '#fff',
        textShadow: neonText(GEA.neon, 0.6 * g),
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/* ─────────────── Escena 2 · Íconos de confort (trazo uniforme 3 px) ─────────────── */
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
      <circle cx="32" cy="51" r="3" fill="#fff" stroke="none" />
    </g>
  ),
};

export const AmenityGrid: React.FC<{ items: { icon: string; label: string; at: number }[]; end: number; scale: number }> = ({
  items,
  end,
  scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < items[0].at - 2 || frame > end) return null;
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 360px)',
        gap: 24,
        transform: `scale(${scale})`,
        transformOrigin: 'top center',
        opacity: fadeOut(frame, end),
      }}
    >
      {items.map((it) => {
        const f = frame - it.at;
        const card = enter(f, fps);
        const label = enter(f - STAGGER, fps);
        const g = glowOn(f - 2);
        return (
          <div
            key={it.icon}
            style={{
              ...GlassSurface,
              opacity: card,
              transform: `translateY(${(1 - card) * 30}px)`,
              height: 204,
              padding: '30px 28px',
              borderRadius: 30,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
            }}
          >
            <svg
              viewBox="0 0 64 64"
              width={78}
              height={78}
              fill="none"
              stroke="#fff"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: `drop-shadow(0 0 ${3 * g}px ${GEA.neon}) drop-shadow(0 0 ${8 * g}px ${GEA.neon})` }}
            >
              {ICONS[it.icon]}
            </svg>
            <div
              style={{
                opacity: label,
                transform: `translateY(${(1 - label) * 10}px)`,
                fontFamily: FONT.body,
                fontWeight: 700,
                fontSize: 28,
                lineHeight: 1.1,
                color: '#fff',
                textAlign: 'center',
                whiteSpace: 'nowrap',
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
export const RoomServicePlate: React.FC<{ start: number; end: number; items: { label: string; at: number }[]; scale: number }> = ({
  start,
  end,
  items,
  scale,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0 || frame > end) return null;
  const p = enter(f, fps, 22);
  const kicker = enter(f - STAGGER, fps);
  const title = enter(f - 2 * STAGGER, fps);
  const line = interpolate(f, [6, 26], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        ...GlassSurface,
        width: 860,
        transform: `translateY(${(1 - p) * 40}px) scale(${scale})`,
        transformOrigin: 'top center',
        opacity: p * fadeOut(frame, end),
        padding: '52px 56px 56px',
        borderRadius: 40,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, height: 4, width: `${line}%`, background: GEA.neon }} />
      <div
        style={{
          opacity: kicker,
          fontFamily: FONT.body,
          fontWeight: 700,
          fontSize: 28,
          letterSpacing: '0.14em',
          color: 'rgba(255,255,255,0.72)',
        }}
      >
        A TU HABITACIÓN · SIN SALIR
      </div>
      <div
        style={{
          opacity: title,
          transform: `translateY(${(1 - title) * 12}px)`,
          marginTop: 16,
          fontFamily: FONT.display,
          fontWeight: 700,
          fontSize: 56,
          lineHeight: 1.12,
          letterSpacing: '0.05em',
          color: '#fff',
        }}
      >
        ROOM SERVICE
        <br />
        <span style={{ color: GEA.neon, textShadow: neonText(GEA.neon, 0.5) }}>24 HS</span>
      </div>
      <div style={{ marginTop: 34, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
        {items.map((it) => {
          const q = enter(frame - it.at, fps);
          return (
            <div
              key={it.label}
              style={{
                opacity: q,
                transform: `translateY(${(1 - q) * 16}px)`,
                padding: '14px 26px',
                borderRadius: 999,
                border: `1.5px solid rgba(255,46,147,${0.25 + 0.5 * q})`,
                background: 'rgba(255,255,255,0.07)',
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
export const OpenPill: React.FC<{ parts: { text: string; at: number }[]; end: number; scale: number }> = ({ parts, end, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - parts[0].at;
  if (f < 0 || frame > end) return null;
  const p = enter(f, fps);
  const pulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 1.6);
  return (
    <div
      style={{
        transform: `translateY(${(1 - p) * 20}px) scale(${scale})`,
        opacity: p * fadeOut(frame, end),
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        padding: '22px 34px',
        borderRadius: 999,
        background: 'rgba(12,10,12,0.74)',
        border: '2px solid rgba(16,185,129,0.6)',
        backdropFilter: 'blur(16px)',
        fontFamily: FONT.body,
        fontWeight: 800,
        fontSize: 31,
        color: '#fff',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 18, height: 18, borderRadius: 99, background: GEA.ok, boxShadow: `0 0 ${4 + 6 * pulse}px ${GEA.okGlow}`, flex: 'none' }} />
      {parts.map((pt, k) => {
        const q = enter(frame - pt.at, fps);
        return (
          <span key={pt.text} style={{ opacity: q, maxWidth: q * 620, overflow: 'hidden', display: 'inline-block' }}>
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
  const p = enter(f, fps, 24);
  const g = glowOn(f - 6, 20) * (0.9 + 0.1 * Math.sin((f / fps) * Math.PI));
  const tag = enter(f - 4 * STAGGER, fps);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
      <div style={{ opacity: p, transform: `scale(${0.94 + 0.06 * p})` }}>
        <LogoMark width={width} glow={g} />
      </div>
      {tagline && (
        <div
          style={{
            opacity: tag,
            transform: `translateY(${(1 - tag) * 12}px)`,
            fontFamily: FONT.body,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: '0.32em',
            color: 'rgba(255,255,255,0.85)',
            textAlign: 'center',
          }}
        >
          {tagline}
        </div>
      )}
    </div>
  );
};
