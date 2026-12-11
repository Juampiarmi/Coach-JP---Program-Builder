import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, GEA, neonText } from '../brand';
import { FPS } from '../timing';
import { enter } from './Stickers';

/* ═══════════════ Lenguaje de cámara editorial (reemplaza al Ken Burns parejo) ═══════════════ */

export type Move =
  | { kind: 'dolly'; from?: number; to?: number; origin?: string } // acercamiento hacia el sujeto
  | { kind: 'pan'; dir: 1 | -1; amount?: number; zoom?: number } // paneo horizontal lento
  | { kind: 'tilt'; dir: 1 | -1; amount?: number; zoom?: number }; // paneo vertical

export type Media = {
  src: string;
  inSec?: number;
  outSec?: number;
  position?: string; // object-position (encuadre dentro del cuadro o del panel)
  origin?: string; // transform-origin de paneos y zoom (para dejar afuera una zona)
  move: Move;
  dim?: number;
  tone?: string;
};

const isImage = (src: string) => /\.(jpe?g|png|webp)$/i.test(src);
const sine = { easing: Easing.inOut(Easing.sin), extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

/** Foto o video con su movimiento de cámara, ocupando todo su contenedor. */
export const Cam: React.FC<{ m: Media; dur: number; blurX?: number; id: string }> = ({ m, dur, blurX = 0, id }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, f / Math.max(1, dur)));
  let transform = '';
  let origin = 'center';
  const mv = m.move;
  if (mv.kind === 'dolly') {
    const s = interpolate(t, [0, 1], [mv.from ?? 1.02, mv.to ?? 1.16], sine);
    transform = `scale(${s})`;
    origin = mv.origin ?? 'center';
  } else {
    const a = mv.amount ?? 4;
    const z = mv.zoom ?? 1.12;
    const d = interpolate(t, [0, 1], [-a * mv.dir, a * mv.dir], sine);
    origin = m.origin ?? 'center';
    transform = mv.kind === 'pan' ? `translate(${d}%, 0) scale(${z})` : `translate(0, ${d}%) scale(${z})`;
  }
  let rate = 1;
  if (!isImage(m.src)) {
    const len = (m.outSec ?? 0) - (m.inSec ?? 0);
    rate = Math.max(0.5, Math.min(1, len / (dur / FPS)));
  }
  const filter = `${blurX > 0.3 ? `url(#mb-${id}) ` : ''}brightness(${0.86 - (m.dim ?? 0) * 0.45}) contrast(1.12) saturate(0.8) ${m.tone ?? ''}`;
  const style: React.CSSProperties = { width: '100%', height: '100%', objectFit: 'cover', objectPosition: m.position ?? 'center' };
  return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: GEA.night }}>
      {blurX > 0.3 && (
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={`mb-${id}`} x="-20%" y="0" width="140%" height="100%">
            <feGaussianBlur stdDeviation={`${blurX.toFixed(1)} 0`} />
          </filter>
        </svg>
      )}
      <AbsoluteFill style={{ transform, transformOrigin: origin, filter }}>
        {isImage(m.src) ? (
          <Img src={staticFile(`media/${m.src}`)} style={style} />
        ) : (
          <OffthreadVideo src={staticFile(`media/${m.src}`)} trimBefore={Math.round((m.inSec ?? 0) * FPS)} playbackRate={rate} muted style={style} />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export type Cut = 'cut' | 'whip' | 'fade';
const WHIP = 6; // frames de cada mitad del whip-pan (200 ms)

/** Toma a pantalla completa. Entra con corte seco en el beat, whip-pan con motion blur o fundido. */
export const FullShot: React.FC<{ m: Media; from: number; to: number; enterBy?: Cut; exitBy?: Cut; id: string }> = ({ m, from, to, enterBy = 'cut', exitBy = 'cut', id }) => (
  <Sequence from={from - (enterBy === 'fade' ? 9 : 0)} durationInFrames={to - from + (enterBy === 'fade' ? 9 : 0)} layout="none">
    <FullInner m={m} dur={to - from} enterBy={enterBy} exitBy={exitBy} id={id} />
  </Sequence>
);

const FullInner: React.FC<{ m: Media; dur: number; enterBy: Cut; exitBy: Cut; id: string }> = ({ m, dur, enterBy, exitBy, id }) => {
  const f = useCurrentFrame() - (enterBy === 'fade' ? 9 : 0);
  let x = 0;
  let blur = 0;
  let opacity = 1;
  if (enterBy === 'whip' && f < WHIP) {
    const k = interpolate(f, [0, WHIP], [1, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    x = 38 * k;
    blur = 42 * k;
  }
  if (exitBy === 'whip' && f > dur - WHIP) {
    const k = interpolate(f, [dur - WHIP, dur], [0, 1], { easing: Easing.in(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    x = -38 * k;
    blur = 42 * k;
  }
  if (enterBy === 'fade') opacity = interpolate(f, [-9, 0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ opacity, transform: x ? `translate3d(${Math.round((x / 100) * 1080)}px,0,0)` : 'none' }}>
      <Cam m={m} dur={dur} blurX={blur} id={id} />
    </AbsoluteFill>
  );
};

/**
 * Pantalla dividida horizontal: dos paneles con una línea limpia de 2 px. Los paneles entran desde lados
 * opuestos y se mueven en direcciones opuestas mientras están en pantalla.
 */
export const SplitShot: React.FC<{ top: Media; bottom: Media; from: number; to: number; id: string }> = ({ top, bottom, from, to, id }) => (
  <Sequence from={from} durationInFrames={to - from} layout="none">
    <SplitInner top={top} bottom={bottom} dur={to - from} id={id} />
  </Sequence>
);

const SplitInner: React.FC<{ top: Media; bottom: Media; dur: number; id: string }> = ({ top, bottom, dur, id }) => {
  const f = useCurrentFrame();
  const { height: H } = useVideoConfig();
  const k = interpolate(f, [0, 10], [1, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const k2 = interpolate(f, [2, 12], [1, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const line = interpolate(f, [4, 16], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const half = Math.floor(H / 2) - 1;
  const panel = (m: Media, y: number, h: number, kk: number, dir: 1 | -1, key: string) => (
    <div style={{ position: 'absolute', left: 0, top: y, width: '100%', height: h, overflow: 'hidden', transform: kk > 0 ? `translate3d(${Math.round(dir * kk * 1080)}px,0,0)` : 'none' }}>
      <Cam m={m} dur={dur} blurX={kk * 36} id={`${id}-${key}`} />
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: GEA.night }}>
      {panel(top, 0, half, k, -1, 't')}
      {panel(bottom, half + 2, H - half - 2, k2, 1, 'b')}
      <div style={{ position: 'absolute', top: half, left: 0, height: 2, width: '100%', background: '#fff', opacity: 0.92, transform: line >= 1 ? 'none' : `scaleX(${line})` }} />
    </AbsoluteFill>
  );
};

/* ═══════════════ Tipografía editorial con revelado por máscara ═══════════════ */

/**
 * Titular editorial: la línea de acento (3 px) se dibuja primero y el texto sube desde ella, recortado por
 * su máscara. Palabra común en Manrope regular, palabra clave en Syncopate ExtraBold con neón sutil.
 * Salida: el texto vuelve a bajar detrás de la línea y la línea se recoge (ease-in cúbico).
 */
export const EditorialTitle: React.FC<{ lead: string; key_: string; start: number; end: number; accent?: 'neon' | 'white'; align?: 'left' | 'right' }> = ({
  lead,
  key_,
  start,
  end,
  accent = 'neon',
  align = 'left',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0 || frame > end) return null;
  const lineIn = interpolate(f, [0, 10], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' });
  const out = interpolate(frame, [end - 8, end], [0, 1], { easing: Easing.in(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const a = enter(f - 4, fps);
  const b = enter(f - 7, fps);
  const color = accent === 'neon' ? GEA.neon : '#fff';
  const row = (v: number, child: React.ReactNode, padTop: number) => {
    const y = Math.round((1 - v + out) * 110);
    return (
      // máscara con margen: ni la sombra ni los acentos tocan el borde del recorte
      <div style={{ overflow: 'hidden', paddingTop: padTop, paddingBottom: 6, marginBottom: -6, paddingLeft: 8, paddingRight: 8, marginLeft: -8, marginRight: -8 }}>
        <div style={{ transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)` }}>{child}</div>
      </div>
    );
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: align === 'left' ? 'flex-start' : 'flex-end' }}>
      {row(
        a,
        <div style={{ fontFamily: FONT.body, fontWeight: 500, fontSize: 54, lineHeight: 1.12, color: '#fff', textShadow: '0 2px 18px rgba(0,0,0,0.75)', whiteSpace: 'nowrap' }}>{lead}</div>,
        8,
      )}
      {row(
        b,
        <div
          style={{
            fontFamily: FONT.display,
            fontWeight: 700,
            fontSize: 58,
            lineHeight: 1.16,
            letterSpacing: '0.04em',
            color: '#fff',
            textShadow: accent === 'neon' ? `${neonText(GEA.neon, 0.55)}, 0 2px 18px rgba(0,0,0,0.7)` : '0 2px 18px rgba(0,0,0,0.75)',
            whiteSpace: 'nowrap',
          }}
        >
          {key_}
        </div>,
        4,
      )}
      <div
        style={{
          marginTop: 14,
          height: 3,
          width: 150,
          background: color,
          boxShadow: accent === 'neon' ? `0 0 8px ${GEA.neonGlow}` : 'none',
          transformOrigin: align === 'left' ? 'left center' : 'right center',
          transform: lineIn * (1 - out) >= 1 ? 'none' : `scaleX(${(lineIn * (1 - out)).toFixed(4)})`,
        }}
      />
    </div>
  );
};

/** Velo superior localizado: da aire oscuro detrás del titular sin cajas. */
export const TopVeil: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.55) 0%, rgba(9,9,11,0.35) 22%, rgba(9,9,11,0) 38%)', pointerEvents: 'none' }} />
);
