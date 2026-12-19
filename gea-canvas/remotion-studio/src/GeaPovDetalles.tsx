import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS, MUSICA } from './brand';
import { FullShot, Media } from './components/Editorial';
import { Grain, NightGrade } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { Rich } from './components/Placa';
import { FontGate } from './components/FontGate';
import { FondoMarca } from './components/FondoMarca';
import { Identificador } from './components/Identificador';

/**
 * Tanda creativa · "POV: llegaste primero" (13.5 s, sin voz). Cortes secos en los golpes (un compás = 90 frames,
 * dos tiempos = 45) sobre detalles reales que no se quemaron en lo último publicado, con una sola frase mínima
 * por toma, chica y abajo a la izquierda (mucho aire arriba). Cierra sobre mármol negro con "Ahora sí." y el identificador.
 */
export const POV = { duration: 405 } as const;

const NOCHE = 'brightness(0.74) saturate(0.86)';
type Toma = { m: Media; from: number; to: number; text?: string };
const TOMAS: Toma[] = [
  { m: { src: 'gea-ingreso-puerta-cama.mp4', move: { kind: 'dolly', from: 1.0, to: 1.08 }, inSec: 0, outSec: 3.6, tone: NOCHE }, from: 0, to: 90, text: '**POV:** llegaste primero.' },
  { m: { src: 'gea-control-luces-suite.mp4', move: { kind: 'dolly', from: 1.04, to: 1.1 }, tone: NOCHE }, from: 90, to: 135, text: 'Bajás las luces.' },
  { m: { src: 'gea-jacuzzi-llenandose.mp4', move: { kind: 'dolly', from: 1.06, to: 1.14 }, tone: NOCHE }, from: 135, to: 180, text: 'Llenás el Jacuzzi.' },
  { m: { src: 'gea-corona-jacuzzi-luces.jpg', move: { kind: 'dolly', from: 1.1, to: 1.2, origin: '20% 45%' }, tone: NOCHE }, from: 180, to: 225, text: 'Pedís algo frío.' },
  { m: { src: 'gea-toalla-bordada-gea.jpg', move: { kind: 'dolly', from: 1.25, to: 1.34, origin: '62% 62%' }, tone: NOCHE }, from: 225, to: 248 },
  { m: { src: 'gea-suite-sillon-cama.jpg', move: { kind: 'pan', dir: 1, amount: 3, zoom: 1.12 }, position: '60% 55%', tone: NOCHE }, from: 248, to: 315, text: 'Le mandás la ubicación.' },
];
const CIERRE = 315;
const FAM = "'Manrope', sans-serif";

export const GeaPovDetalles: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const logoOut = interpolate(frame, [CIERRE - 6, CIERRE], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {TOMAS.map((t, i) => (
          <FullShot key={i} id={`pov-${i}`} m={t.m} from={t.from} to={t.to} />
        ))}
        <Sequence from={CIERRE} durationInFrames={F - CIERRE} layout="none">
          <FondoMarca spec={{ textura: 'marmol', lineas: 'marco', iso: false }} />
        </Sequence>
        <NightGrade />
        {/* velo inferior: la frase vive abajo, sobre la zona segura */}
        <AbsoluteFill style={{ background: 'linear-gradient(0deg, rgba(9,9,11,0.7) 0%, rgba(9,9,11,0.45) 30%, rgba(9,9,11,0) 52%)' }} />

        {logoOut > 0 && (
          <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center', opacity: logoOut }}>
            <LogoMark width={140} />
          </div>
        )}

        {TOMAS.filter((t) => t.text).map((t) => (
          <div key={t.from} style={{ position: 'absolute', left: L.left, right: L.right, bottom: L.bottom + 120 }}>
            <Frase text={t.text!} from={t.from + 3} to={t.to - 2} />
          </div>
        ))}

        <Cierre start={CIERRE} />
        <Grain />
        <Audio src={staticFile(MUSICA)} volume={(f) => Math.min(1, f / 10, (F - 1 - f) / 24)} />
      </AbsoluteFill>
    </FontGate>
  );
};

const Frase: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame > to) return null;
  const p = enter(frame - from, fps, 14);
  const out = interpolate(frame, [to - 5, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const y = Math.round((1 - p + out) * 110);
  const w = interpolate(frame - from, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) * (1 - out);
  return (
    <div>
      <div style={{ width: 64, height: 3, background: GEA.neon, marginBottom: 20, transformOrigin: 'left center', transform: w >= 1 ? 'none' : `scaleX(${w.toFixed(4)})` }} />
      <div style={{ overflow: 'hidden', padding: '8px 10px', margin: '-8px -10px' }}>
        <div style={{ transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)`, fontFamily: FAM, fontWeight: 800, fontSize: 60, lineHeight: 1.1, color: '#fff', textShadow: '0 2px 18px rgba(0,0,0,0.8)', whiteSpace: 'nowrap' }}>
          <Rich text={text} />
        </div>
      </div>
    </div>
  );
};

const Cierre: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - start - 4, fps, 20);
  const q = enter(frame - start - 10, fps);
  if (p <= 0) return null;
  const y = Math.round((1 - q) * 110);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 100, paddingRight: 40 }}>
      <div style={{ opacity: p, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 16)}px, 0)` }}>
        <LogoMark width={360} />
      </div>
      <div style={{ height: 56 }} />
      <div style={{ overflow: 'hidden', padding: '8px 12px', margin: '-8px -12px' }}>
        <div style={{ transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)`, fontFamily: FAM, fontWeight: 800, fontSize: 84, color: '#fff' }}>
          Ahora <span style={{ color: GEA.neon }}>sí.</span>
        </div>
      </div>
      <div style={{ height: 52 }} />
      <Identificador rows={[[{ text: 'Abierto 24 hs', at: start + 18 }, { text: '365 días', at: start + 23 }]]} align="center" />
    </AbsoluteFill>
  );
};
