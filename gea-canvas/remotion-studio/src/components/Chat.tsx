import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, GEA, LOGO_PATHS, LOGO_VIEWBOX } from '../brand';
import { enter } from './Stickers';

/** Paleta de la interfaz de chat (dark boutique). */
export const CHAT = {
  clientBg: '#18181B',
  clientLine: '#27272A',
  hotelBg: 'rgba(31,13,24,0.9)', // #1F0D18 glass
  hotelLine: 'rgba(255,46,147,0.55)',
  text: '#F4F4F5',
  size: 34,
};

const Iso: React.FC<{ width: number; color?: string; opacity?: number }> = ({ width, color = '#fff', opacity = 1 }) => (
  <svg
    width={width}
    height={(width * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w}
    viewBox={`${LOGO_VIEWBOX.x} ${LOGO_VIEWBOX.y} ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`}
    style={{ display: 'block', opacity }}
  >
    {LOGO_PATHS.map((p, i) => (
      <path key={i} d={p.d} fillRule={p.rule} fill={color} />
    ))}
  </svg>
);

/* ─────────────── Fondo de marca: pizarra + arquitectura 2 px + isotipo en marca de agua ─────────────── */
export const BrandBackdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const k = frame / Math.max(1, durationInFrames - 1); // 0 → 1 en toda la pieza
  const ease = Easing.inOut(Easing.sin)(k);
  const line = 'rgba(255,255,255,0.06)';
  const { fps } = useVideoConfig();
  const draw = (d: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - enter(frame - d, fps, 34) });
  return (
    <AbsoluteFill style={{ background: GEA.night, overflow: 'hidden' }}>
      {/* capa 1 · piedra (la más lenta) */}
      <Img
        src={staticFile('fondo-gea-pizarra.png')}
        style={{ position: 'absolute', left: -60 - 24 * ease, top: -110 - 70 * ease, width: 1200, height: 2140 }}
      />
      {/* capa 2 · arquitectura: portal en arco y columnas, trazo de 2 px */}
      <svg
        width={1080}
        height={2100}
        viewBox="0 0 1080 2100"
        style={{ position: 'absolute', left: 0, top: -40 - 120 * ease }}
        fill="none"
        stroke={line}
        strokeWidth={2}
      >
        <path d="M150 0V2100M930 0V2100" {...draw(0)} />
        <path d="M250 2100V820a290 290 0 0 1 580 0V2100" {...draw(4)} />
        <path d="M282 2100V826a258 258 0 0 1 516 0V2100" {...draw(8)} />
        <path d="M0 1880H1080M150 300H930" {...draw(6)} />
        <path d="M150 1880l780 0M540 530v-230" stroke="rgba(255,46,147,0.10)" {...draw(12)} />
      </svg>
      {/* capa 3 · isotipo GEA en marca de agua (la más rápida, en sentido contrario) */}
      <div style={{ position: 'absolute', left: 90 + 30 * ease, top: 1150 + 170 * ease, transform: 'rotate(-6deg)' }}>
        <Iso width={900} opacity={0.035} />
      </div>
      {/* velo para fijar el contraste del chat */}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.55) 0%, rgba(9,9,11,0) 26%, rgba(9,9,11,0) 70%, rgba(9,9,11,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

/* ─────────────── Encabezado del chat ─────────────── */
export const ChatHeader: React.FC<{ typing: boolean; opacity: number; start?: number; step?: number; steps?: number }> = ({ typing, opacity, start = 2, step = 0, steps = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - start, fps, 18);
  const pulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 1.6);
  if (frame < start) return null;
  return (
    <div
      style={{
        opacity: p * opacity,
        transform: `translateY(${(1 - p) * -20}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 26,
        padding: '20px 30px',
        borderRadius: 36,
        background: 'linear-gradient(160deg, rgba(36,14,28,0.7), rgba(14,10,14,0.72))',
        border: `1.5px solid ${GEA.glassLine}`,
        backdropFilter: 'blur(22px) saturate(1.15)',
        boxShadow: '0 18px 44px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
      }}
    >
      <div
        style={{
          width: 92,
          height: 92,
          borderRadius: 99,
          flex: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#140910',
          border: `2px solid ${GEA.neon}`,
        }}
      >
        <Iso width={60} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 36, color: '#fff', lineHeight: 1.1 }}>Hotel GEA · Tucumán</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONT.body, fontWeight: 700, fontSize: 32, color: GEA.ok, lineHeight: 1.1 }}>
          <span style={{ width: 16, height: 16, borderRadius: 99, background: GEA.ok, boxShadow: `0 0 ${3 + 4 * pulse}px ${GEA.okGlow}` }} />
          {typing ? 'escribiendo…' : 'En línea 24 hs'}
        </div>
      </div>
      {steps > 0 && step > 0 && <StepCounter step={step} steps={steps} />}
    </div>
  );
};

/** Contador de pregunta (1/3, 2/3, 3/3): el número nuevo sube suave al cambiar. */
const StepCounter: React.FC<{ step: number; steps: number }> = ({ step, steps }) => (
  <div
    style={{
      marginLeft: 'auto',
      flex: 'none',
      padding: '10px 22px',
      borderRadius: 999,
      border: `2px solid ${GEA.neon}`,
      background: 'rgba(255,46,147,0.10)',
      fontFamily: FONT.body,
      fontWeight: 800,
      fontSize: 32,
      color: '#fff',
      fontVariantNumeric: 'tabular-nums',
    }}
  >
    {step}
    <span style={{ color: 'rgba(255,255,255,0.55)' }}>/{steps}</span>
  </div>
);

/* ─────────────── Texto con **negritas** ─────────────── */
export const plain = (s: string) => s.replace(/\*\*/g, '');
const Rich: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split('**').map((part, i) =>
      i % 2 ? (
        <strong key={i} style={{ fontWeight: 800, color: '#fff' }}>
          {part}
        </strong>
      ) : (
        <span key={i}>{part}</span>
      ),
    )}
  </>
);

/**
 * Fila del chat: crece de 0 a su alto real (truco de grid 0fr → 1fr), así los mensajes anteriores
 * suben con un scroll suave en lugar de saltar.
 */
const Row: React.FC<{ p: number; side: 'left' | 'right'; children: React.ReactNode }> = ({ p, side, children }) => (
  <div style={{ display: 'grid', gridTemplateRows: p >= 1 ? 'auto' : `${p.toFixed(4)}fr`, flex: 'none' }}>
    <div style={{ minHeight: 0, overflow: p >= 1 ? 'visible' : 'hidden', display: 'flex', justifyContent: side === 'left' ? 'flex-start' : 'flex-end', paddingTop: 26 }}>
      {children}
    </div>
  </div>
);

const bubbleBase = (side: 'left' | 'right'): React.CSSProperties => ({
  maxWidth: 700,
  padding: '26px 32px',
  borderRadius: 36,
  [side === 'left' ? 'borderBottomLeftRadius' : 'borderBottomRightRadius']: 10,
  fontFamily: FONT.body,
  fontWeight: 500,
  fontSize: CHAT.size,
  lineHeight: 1.34,
  color: CHAT.text,
  textWrap: 'pretty',
  boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
});

export type ChatMsg = { kind: 'client' | 'hotel' | 'typing'; text?: string; at: number; until?: number };

export const ChatMessage: React.FC<{ m: ChatMsg }> = ({ m }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - m.at;
  if (f < 0) return null;
  const side = m.kind === 'client' ? 'left' : 'right';
  let row = enter(f, fps, 14);
  let vis = enter(f - 1, fps, 16);
  if (m.until !== undefined) {
    const out = interpolate(frame, [m.until - 1, m.until + 5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
    row *= out;
    vis *= out;
    if (frame > m.until + 5) return null;
  }
  // quieto = sin transformación; en movimiento, desplazamiento en píxeles enteros por GPU
  const t = vis >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - vis) * 22)}px, 0) scale(${(0.94 + 0.06 * vis).toFixed(4)})`;
  const origin = side === 'left' ? 'bottom left' : 'bottom right';

  if (m.kind === 'typing') {
    return (
      <Row p={row} side="right">
        <div style={{ ...bubbleBase('right'), background: CHAT.hotelBg, border: `1.5px solid ${CHAT.hotelLine}`, opacity: vis, transform: t, transformOrigin: origin, display: 'flex', gap: 12, padding: '30px 34px' }}>
          {[0, 1, 2].map((i) => {
            const ph = ((frame - m.at) / fps) * Math.PI * 2 * 1.6 - i * 0.9;
            const up = Math.max(0, Math.sin(ph));
            return <span key={i} style={{ width: 16, height: 16, borderRadius: 99, background: '#fff', opacity: 0.4 + 0.6 * up, transform: `translateY(${-7 * up}px)` }} />;
          })}
        </div>
      </Row>
    );
  }
  if (m.kind === 'client') {
    return (
      <Row p={row} side="left">
        <div style={{ ...bubbleBase('left'), background: CHAT.clientBg, border: `1.5px solid ${CHAT.clientLine}`, opacity: vis, transform: t, transformOrigin: origin }}>{m.text}</div>
      </Row>
    );
  }
  return (
    <Row p={row} side="right">
      <div
        style={{
          ...bubbleBase('right'),
          background: CHAT.hotelBg,
          border: `1.5px solid ${CHAT.hotelLine}`,
          // sin backdrop-filter: con el fondo al 86 % casi no se veía y creaba una capa con redondeo propio
          // que hacía titilar el borde inferior por subpíxel
          color: 'rgba(255,255,255,0.88)',
          opacity: vis,
          transform: t,
          transformOrigin: origin,
        }}
      >
        <div style={{ marginBottom: 12 }}>
          <Iso width={74} color={GEA.neon} />
        </div>
        <Rich text={m.text ?? ''} />
      </div>
    </Row>
  );
};

/* ─────────────── Píldora operativa del cierre (puede ir en dos líneas si no entra) ─────────────── */
export const ClosingPill: React.FC<{ parts: string[]; start: number }> = ({ parts, start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - start, fps, 18);
  const pulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 1.6);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 16,
        padding: '22px 34px',
        borderRadius: 999,
        background: 'rgba(12,10,12,0.8)',
        border: '2px solid rgba(16,185,129,0.6)',
        fontFamily: FONT.body,
        fontWeight: 800,
        fontSize: 32,
        color: '#fff',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 18, height: 18, borderRadius: 99, background: GEA.ok, boxShadow: `0 0 ${4 + 5 * pulse}px ${GEA.okGlow}`, flex: 'none' }} />
      {parts.map((pt, k) => {
        const q = enter(frame - start - 4 - k * 3, fps);
        return (
          <span key={pt} style={{ opacity: q }}>
            {k > 0 && <span style={{ color: 'rgba(255,255,255,0.45)', margin: '0 12px 0 0' }}>·</span>}
            {pt}
          </span>
        );
      })}
    </div>
  );
};

/* ─────────────── Gancho de portada (0 → 2.2 s) ─────────────── */
export const HookCard: React.FC<{ kicker: string; title: string; subtitle: string; exitAt: number }> = ({ kicker, title, subtitle, exitAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = enter(frame - 3, fps, 18);
  const k = enter(frame - 3 - STAGGER_HOOK, fps);
  const t = enter(frame - 3 - 2 * STAGGER_HOOK, fps);
  const sub = enter(frame - 3 - 3 * STAGGER_HOOK, fps);
  const line = interpolate(frame, [10, 34], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  // salida: se desplaza y se contrae hacia arriba
  const out = interpolate(frame, [exitAt, exitAt + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  if (out >= 1) return null;
  // el "3" (o cualquier número inicial) va en rosa
  const m = title.match(/^(\d+)(\s.*)$/);
  return (
    <div
      style={{
        width: 880,
        opacity: card * (1 - out),
        transform: `translateY(${(1 - card) * 40 - 300 * out}px) scale(${(0.96 + 0.04 * card) * (1 - 0.18 * out)})`,
        transformOrigin: 'top center',
        padding: '56px 56px 60px',
        borderRadius: 44,
        position: 'relative',
        overflow: 'hidden',
        background: 'linear-gradient(160deg, rgba(36,14,28,0.72), rgba(12,8,12,0.7))',
        border: `1.5px solid ${GEA.glassLine}`,
        backdropFilter: 'blur(22px) saturate(1.15)',
        boxShadow: '0 30px 70px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.1)',
      }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, height: 4, width: `${line}%`, background: GEA.neon }} />
      <div
        style={{
          opacity: k,
          transform: `translateY(${(1 - k) * 12}px)`,
          display: 'inline-flex',
          padding: '14px 26px',
          borderRadius: 999,
          border: `2px solid ${GEA.neon}`,
          background: 'rgba(255,46,147,0.10)',
          fontFamily: FONT.body,
          fontWeight: 800,
          fontSize: 32,
          letterSpacing: '0.12em',
          color: '#fff',
          whiteSpace: 'nowrap',
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          opacity: t,
          transform: `translateY(${(1 - t) * 16}px)`,
          marginTop: 34,
          fontFamily: FONT.body,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.1,
          letterSpacing: '-0.01em',
          color: '#fff',
          textWrap: 'balance',
        }}
      >
        {m ? (
          <>
            <span style={{ color: GEA.neon }}>{m[1]}</span>
            {m[2]}
          </>
        ) : (
          title
        )}
      </div>
      <div
        style={{
          opacity: sub,
          transform: `translateY(${(1 - sub) * 12}px)`,
          marginTop: 24,
          fontFamily: FONT.body,
          fontWeight: 500,
          fontSize: 32,
          lineHeight: 1.3,
          color: 'rgba(228,228,231,0.78)',
        }}
      >
        {subtitle}
      </div>
    </div>
  );
};
const STAGGER_HOOK = 3;

/* ─────────────── Progreso de la cápsula (tramos tipo historia) ─────────────── */
export const ProgressBar: React.FC<{ spans: [number, number][]; opacity: number }> = ({ spans, opacity }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 12, opacity }}>
      {spans.map(([a, b], i) => {
        const fill = interpolate(frame, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.14)', overflow: 'hidden' }}>
            <div style={{ width: `${fill * 100}%`, height: '100%', borderRadius: 99, background: GEA.neon }} />
          </div>
        );
      })}
    </div>
  );
};

export { Iso };
