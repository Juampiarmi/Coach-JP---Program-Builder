import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS, MUSICA } from './brand';
import { FullShot, Media } from './components/Editorial';
import { Grain, NightGrade } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { Rich } from './components/Placa';
import { FontGate } from './components/FontGate';
import { FondoMarca, FondoMarcaSpec } from './components/FondoMarca';
import { Identificador } from './components/Identificador';

/**
 * Día 4 · Nochebuena V2 (14.2 s, sin voz): explica los tres momentos del 24 y el 25.
 *   gancho → 01 · 24/12 hasta las 19:00 → 02 · madrugada del 25, 03:30 a 10:00 → 03 · 25/12 desde las 17:00, 24 hs → cierre.
 * Cortes en los golpes de musica-lounge-rnb (80 BPM, compás = 90 frames; golpes en 0 · 22.5 · 39.4 · 56.25 · 67.5 de cada compás):
 * 68 (bombo 2.5) · 180 (bombo, compás 3) · 293 (snare, compás 4) · 383 (snare, compás 5).
 * Fondos: marca (mármol negro) → espumante real → cervezas en el baño (clip real) → marca (mármol borgoña) hasta el cierre.
 * Una sola familia: Manrope 800 (titulares, mayúsculas) y 500 (bajadas), `**x**` en rosa.
 */
export const NOCHEBUENA_V2 = { duration: 426, cuts: { b1: 68, b2: 180, b3: 293, cierre: 383 } } as const;
const C = NOCHEBUENA_V2.cuts;

type Bloque = {
  from: number;
  to: number;
  step?: string; // "01", "02", "03"
  kicker: string;
  title: string[]; // una fila por línea, `**x**` en rosa
  sub?: string;
  abierto?: boolean; // cuadrado verde 6×6 antes del kicker (solo cuando el bloque dice que está abierto)
};

const BLOQUES: Bloque[] = [
  { from: 4, to: C.b1 - 2, kicker: 'Especial Fiestas', title: ['Nochebuena', 'en **GEA**'], sub: 'Cómo abrimos el 24 y el 25.' },
  { from: C.b1 + 4, to: C.b2 - 2, step: '01', kicker: '24 de diciembre', title: ['Abierto hasta', 'las **19:00**'], sub: 'Último ingreso antes del brindis.', abierto: true },
  { from: C.b2 + 4, to: C.b3 - 2, step: '02', kicker: 'After Navidad · 25/12', title: ['**03:30** a', '**10:00** hs'], sub: 'Después de brindar, te esperamos.', abierto: true },
  { from: C.b3 + 4, to: C.cierre - 2, step: '03', kicker: '25/12 desde las 17:00', title: ['Volvemos', '**24 hs**'], abierto: true },
];

type Fondo = { from: number; to: number; m?: Media; marca?: FondoMarcaSpec };
const FONDOS: Fondo[] = [
  { from: 0, to: C.b1, marca: { textura: 'marmol', lineas: 'marco', iso: { x: 0.3, y: 0.58, width: 620, rotate: -6 } } },
  { from: C.b1, to: C.b2, m: { src: 'gea-chandon-frapera-madera.jpg', move: { kind: 'dolly', from: 1.04, to: 1.16, origin: '30% 55%' } } },
  { from: C.b2, to: C.b3, m: { src: 'gea-cervezas-bano-toallas.mp4', move: { kind: 'dolly', from: 1.08, to: 1.16, origin: '70% 80%' }, inSec: 0, outSec: 2.1, tone: 'brightness(0.62) contrast(1.08) saturate(0.85)' } },
  { from: C.b3, to: NOCHEBUENA_V2.duration, marca: { textura: 'borgona', lineas: 'arco', iso: false } },
];

const FAM = "'Manrope', sans-serif";

export const GeaNochebuenaV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const logoOut = interpolate(frame, [C.cierre - 8, C.cierre], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {FONDOS.map((s, i) =>
          s.marca ? (
            <Sequence key={i} from={s.from} durationInFrames={s.to - s.from} layout="none">
              <FondoMarca spec={s.marca} />
            </Sequence>
          ) : s.m ? (
            <FullShot key={i} id={`nbv2-${i}`} m={s.m} from={s.from} to={s.to} />
          ) : null,
        )}
        <NightGrade />
        {/* velo superior extra: el texto se apoya arriba sobre las fotos claras */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.62) 0%, rgba(9,9,11,0.4) 30%, rgba(9,9,11,0) 50%)' }} />

        {logoOut > 0 && (
          <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center', opacity: logoOut }}>
            <LogoMark width={150} />
          </div>
        )}

        {BLOQUES.map((b) => (
          <div key={b.kicker} style={{ position: 'absolute', top: 360, left: L.left, right: L.right }}>
            <BloqueTexto b={b} hook={!b.step} />
          </div>
        ))}

        <Cierre start={C.cierre} />

        <Grain />
        <Audio src={staticFile(MUSICA)} volume={(f) => Math.min(1, f / 12, (F - 1 - f) / 24)} />
      </AbsoluteFill>
    </FontGate>
  );
};

/** Fila recortada por su máscara (con margen) que sube al entrar y baja al salir; asentada, sin transform. */
const Row: React.FC<{ v: number; out: number; children: React.ReactNode }> = ({ v, out, children }) => {
  const y = Math.round((1 - v + out) * 110);
  return (
    <div style={{ overflow: 'hidden', padding: '10px 12px', margin: '-10px -12px' }}>
      <div style={{ transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)` }}>{children}</div>
    </div>
  );
};

const BloqueTexto: React.FC<{ b: Bloque; hook: boolean }> = ({ b, hook }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - b.from;
  if (f < 0 || frame > b.to) return null;
  const out = interpolate(frame, [b.to - 7, b.to], [0, 1], { easing: Easing.in(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const line = interpolate(f, [0, 10], [0, 1], { easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp' }) * (1 - out);
  const shadow = '0 2px 18px rgba(0,0,0,0.75)';
  const kicker: React.CSSProperties = { fontFamily: FAM, fontWeight: 800, fontSize: 36, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#fff', textShadow: shadow, whiteSpace: 'nowrap' };
  const title: React.CSSProperties = { fontFamily: FAM, fontWeight: 800, fontSize: hook ? 86 : 90, lineHeight: 1.04, letterSpacing: '-0.015em', textTransform: 'uppercase', color: '#fff', textShadow: shadow, whiteSpace: 'nowrap' };
  const sub: React.CSSProperties = { fontFamily: FAM, fontWeight: 500, fontSize: 44, lineHeight: 1.25, color: 'rgba(255,255,255,0.92)', textShadow: shadow };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <div style={{ width: 140, height: 3, background: GEA.neon, marginBottom: 26, transformOrigin: 'left center', transform: line >= 1 ? 'none' : `scaleX(${line.toFixed(4)})` }} />
      <Row v={enter(f - 2, fps)} out={out}>
        <div style={{ ...kicker, display: 'flex', alignItems: 'center', gap: 18 }}>
          {b.step && <span style={{ color: GEA.neon }}>{b.step}</span>}
          {b.step && <span style={{ width: 36, height: 2, background: 'rgba(255,255,255,0.5)' }} />}
          {b.abierto && <span style={{ width: 6, height: 6, background: GEA.ok, flex: 'none' }} />}
          <span>{b.kicker}</span>
        </div>
      </Row>
      <div style={{ height: 22 }} />
      {b.title.map((t, i) => (
        <Row key={t} v={enter(f - 5 - i * 3, fps)} out={out}>
          <div style={title}>
            <Rich text={t} />
          </div>
        </Row>
      ))}
      {b.sub && (
        <>
          <div style={{ height: 28 }} />
          <Row v={enter(f - 12, fps)} out={out}>
            <div style={sub}>{b.sub}</div>
          </Row>
        </>
      )}
    </div>
  );
};

/** Cierre: isotipo nítido grande (sin glow) y la firma editorial apoyada en su divisoria. */
const Cierre: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - start, fps, 22);
  if (p <= 0) return null;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 100, paddingRight: 40 }}>
      <div style={{ opacity: p, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 18)}px, 0)` }}>
        <LogoMark width={420} />
      </div>
      <div style={{ height: 64 }} />
      <Identificador rows={[[{ text: 'GEA Suites', at: start + 6 }, { text: 'Felices Fiestas', at: start + 10 }]]} abierto={false} align="center" />
    </AbsoluteFill>
  );
};
