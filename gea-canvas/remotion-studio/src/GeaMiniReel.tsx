import React from 'react';
import { AbsoluteFill, Audio, Sequence, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS, MUSICA } from './brand';
import { FullShot, Media } from './components/Editorial';
import { Grain, NightGrade } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { Rich } from './components/Placa';
import { FontGate } from './components/FontGate';
import { FondoMarca, FondoMarcaSpec } from './components/FondoMarca';
import { Identificador, IdentificadorProps } from './components/Identificador';

/**
 * Mini-Reels sin voz (7–10 s) de la semana de Fiestas: tomas con dolly/paneo y cortes en el beat
 * (80 BPM → 22.5 frames por tiempo), una línea de texto por mitad revelada por máscara y la música estándar.
 * Una sola familia (Manrope 800 / 500).
 */
/** Una toma es foto/clip real (`m`) o fondo de branding puro (`marca`), según la mezcla de fondos de CLAUDE.md. */
type Shot = { m?: Media; marca?: FondoMarcaSpec; from: number; to: number; placeholder?: string };
type MiniReel = {
  duration: number;
  shots: Shot[];
  texts: { text: string; sub?: string; from: number; to: number }[];
  /** identificador editorial del cierre (sin píldora), apoyado sobre la zona segura inferior */
  cierre?: Pick<IdentificadorProps, 'rows' | 'abierto'>;
};

const DIA = 'brightness(0.78) saturate(0.9) hue-rotate(-6deg)';

export const MINI_REELS: Record<string, MiniReel> = {
  // Día 4 · Nochebuena (7.5 s)
  Nochebuena: {
    duration: 225,
    shots: [
      { m: { src: 'gea-chandon-frapera-madera.jpg', move: { kind: 'dolly', from: 1.03, to: 1.16, origin: '30% 52%' } }, from: 0, to: 68 },
      { m: { src: 'gea-sillon-mesa-espumante.jpg', move: { kind: 'dolly', from: 1.02, to: 1.16, origin: '50% 46%' } }, from: 68, to: 135 },
      // cierre de branding puro: mármol con acento borgoña, portal en arco de 2 px e isotipo en relieve en deriva lenta
      { marca: { textura: 'borgona', lineas: 'arco', iso: { x: 0.25, y: 0.44, width: 540, rotate: 0 } }, from: 135, to: 225 },
    ],
    texts: [
      { text: 'Hoy abrimos hasta las **19:00.**', from: 10, to: 120 },
      { text: 'A las **03:30** volvemos a abrir.', from: 128, to: 216 },
    ],
    cierre: { rows: [[{ text: 'GEA Suites', at: 150 }, { text: 'Felices Fiestas', at: 156 }]], abierto: false },
  },
  // Día 6 · Motos sin cargo (9 s). Las dos primeras tomas son placeholder del clip de la moto.
  Motos: {
    duration: 270,
    shots: [
      { m: { src: 'gea-fachada-cocheras.jpg', move: { kind: 'pan', dir: 1, amount: 3, zoom: 1.12 }, tone: DIA }, from: 0, to: 90, placeholder: 'clip de la moto entrando' },
      { m: { src: 'gea-pasillo-cocheras.jpg', move: { kind: 'dolly', from: 1.03, to: 1.16, origin: '50% 70%' }, tone: DIA }, from: 90, to: 180, placeholder: 'rueda estacionando / casco' },
      { m: { src: 'gea-jacuzzi-sillon.mp4', move: { kind: 'dolly', from: 1.02, to: 1.1 }, inSec: 0.5, outSec: 3.5 }, from: 180, to: 270 },
    ],
    texts: [
      { text: '¿Venís en **moto?**', from: 10, to: 112 },
      { text: 'Lugar reservado.', sub: '**Sin cargo.**', from: 120, to: 262 },
    ],
  },
};

export type MiniReelProps = { id: string; clipMoto: string | null };

export const GeaMiniReel: React.FC<MiniReelProps> = ({ id, clipMoto }) => {
  const r = MINI_REELS[id];
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  // cuando llegue el clip real: props {"clipMoto": "gea-moto-entrando.mp4"} reemplaza las dos tomas placeholder
  const shots: Shot[] = clipMoto
    ? [{ m: { src: clipMoto, move: { kind: 'dolly', from: 1.0, to: 1.06 }, inSec: 0, outSec: 6 }, from: 0, to: 180 }, ...r.shots.filter((s) => !s.placeholder)]
    : r.shots;
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {shots.map((s, i) =>
          s.marca ? (
            <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
              <FondoMarca spec={s.marca} />
            </Sequence>
          ) : s.m ? (
            <FullShot key={i} id={`${id}-${i}`} m={s.m} from={s.from} to={s.to} />
          ) : null,
        )}
        <NightGrade />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.5) 0%, rgba(9,9,11,0.3) 24%, rgba(9,9,11,0) 40%)' }} />
        <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center' }}>
          <LogoMark width={150} />
        </div>
        {r.texts.map((t) => (
          <div key={t.text} style={{ position: 'absolute', top: 340, left: L.left, right: L.right }}>
            <MaskText text={t.text} sub={t.sub} start={t.from} end={t.to} />
          </div>
        ))}
        {r.cierre && (
          <div style={{ position: 'absolute', left: L.left, right: L.right, bottom: L.bottom + 40, display: 'flex', justifyContent: 'center' }}>
            <Identificador {...r.cierre} align="center" end={F - 10} />
          </div>
        )}
        {shots.map((s) =>
          s.placeholder ? <PlaceholderStamp key={s.from} from={s.from} to={s.to} label={s.placeholder} /> : null,
        )}
        <Grain />
        <Audio
          src={staticFile(MUSICA)}
          volume={(f) => Math.min(1, f / 15, (F - 1 - f) / 30)}
        />
      </AbsoluteFill>
    </FontGate>
  );
};

/** Línea de acento rosa (3 px) que se dibuja y el texto que sube desde ella, recortado por su máscara. */
const MaskText: React.FC<{ text: string; sub?: string; start: number; end: number }> = ({ text, sub, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - start;
  if (f < 0 || frame > end) return null;
  const line = interpolate(f, [0, 10], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' });
  const out = interpolate(frame, [end - 8, end], [0, 1], { easing: Easing.in(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const row = (v: number, child: React.ReactNode) => {
    const y = Math.round((1 - v + out) * 110);
    return (
      <div style={{ overflow: 'hidden', padding: '8px 10px 8px', margin: '-8px -10px -8px' }}>
        <div style={{ transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)` }}>{child}</div>
      </div>
    );
  };
  const w = line * (1 - out);
  const style: React.CSSProperties = { fontFamily: "'Manrope', sans-serif", fontWeight: 800, fontSize: 66, lineHeight: 1.12, color: '#fff', letterSpacing: '-0.01em', textShadow: '0 2px 18px rgba(0,0,0,0.75)' };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <div style={{ width: 140, height: 3, background: GEA.neon, marginBottom: 22, transformOrigin: 'left center', transform: w >= 1 ? 'none' : `scaleX(${w.toFixed(4)})` }} />
      {row(enter(f - 4, fps), <div style={style}><Rich text={text} /></div>)}
      {sub && row(enter(f - 7, fps), <div style={style}><Rich text={sub} /></div>)}
    </div>
  );
};

/** Sello de borrador sobre las tomas que hay que reemplazar por el clip real. */
const PlaceholderStamp: React.FC<{ from: number; to: number; label: string }> = ({ from, to, label }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: 80, bottom: 360, padding: '12px 20px', borderRadius: 12, background: 'rgba(255,181,71,0.92)', color: '#140910', fontFamily: "'Manrope', sans-serif", fontWeight: 800, fontSize: 32 }}>
      PLACEHOLDER · {label}
    </div>
  );
};
