import React from 'react';
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS } from './brand';
import { Grain } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { Rich } from './components/Placa';
import { FontGate } from './components/FontGate';
import { FondoMarca } from './components/FondoMarca';
import { Identificador } from './components/Identificador';
import { FAM, Frase, Velo } from './GeaModoHot';
import { FELIZ_2027 } from './guion/feliz2027';

/**
 * Reel "Feliz 2027" (17.2 s, mudo). Sillón tántrico → Jacuzzi blanco → bacha en luz baja con "S×XO" gigante en rosa,
 * y cierre en mármol borgoña: "Nosotros ponemos la suite.", dirección e identificador editorial.
 */
const Clip: React.FC<{ clip: string; from: number; to: number; rate: number; trim: number; z: readonly [number, number]; origin: string }> = ({ clip, from, to, rate, trim, z, origin }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [from, to], [z[0], z[1]], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <OffthreadVideo src={staticFile(`media/${clip}`)} playbackRate={rate} trimBefore={trim || undefined} muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.toFixed(5)})`, transformOrigin: origin }} />
    </AbsoluteFill>
  );
};

const Sub: React.FC<{ text: string; at: number; to: number }> = ({ text, at, to }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - at, fps, 18);
  const out = interpolate(frame, [to - 5, to], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (frame > to || p <= 0) return null;
  return (
    <div style={{ marginTop: 24, opacity: p * out, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 14)}px, 0)`, fontFamily: FAM, fontWeight: 500, fontSize: 38, color: 'rgba(255,255,255,0.78)', textShadow: '0 2px 16px rgba(0,0,0,0.85)' }}>
      {text}
    </div>
  );
};

export const GeaFeliz2027: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const C = FELIZ_2027.cierre;
  const logoOut = interpolate(frame, [C - 6, C], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p = enter(frame - C - 6, fps, 22);
  const q = enter(frame - C - 18, fps, 20);
  const r = enter(frame - C - 30, fps, 20);
  const arriba = frame < FELIZ_2027.tomas[1].from;
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {FELIZ_2027.tomas.map((t) => (
          <Sequence key={t.from} from={t.from} durationInFrames={t.to - t.from} layout="none">
            <Clip clip={t.clip} from={t.from} to={t.to} rate={t.rate} trim={t.trim} z={t.z} origin={t.origin} />
          </Sequence>
        ))}
        <Sequence from={C} durationInFrames={F - C} layout="none">
          <FondoMarca spec={{ textura: 'borgona', lineas: 'ninguna', iso: false }} />
        </Sequence>
        {arriba ? <Velo top={0.85} bottom={0.35} /> : <Velo />}
        {logoOut > 0 && (
          <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center', opacity: logoOut }}>
            <LogoMark width={140} />
          </div>
        )}
        {FELIZ_2027.frases.map((f) => (
          <div key={f.from} style={'place' in f ? { position: 'absolute', left: L.left, right: L.right, top: L.top + 130 } : { position: 'absolute', left: L.left, right: L.right, bottom: L.bottom + 110 }}>
            <Frase lines={f.lines} from={f.from} to={f.to} size={f.size} />
            {'sub' in f && <Sub text={f.sub} at={f.from + 20} to={f.to} />}
          </div>
        ))}
        {p > 0 && (
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 40, paddingRight: 40 }}>
            <div style={{ opacity: p, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 16)}px, 0)` }}>
              <LogoMark width={320} />
            </div>
            <div style={{ height: 70 }} />
            <div style={{ opacity: q, transform: q >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - q) * 16)}px, 0)`, textAlign: 'center', fontFamily: FAM, fontWeight: 800, fontSize: 80, lineHeight: 1.06, letterSpacing: '-0.01em', color: '#fff' }}>
              <div>Nosotros ponemos</div>
              <div><Rich text="**la suite.**" /></div>
            </div>
            <div style={{ height: 34 }} />
            <div style={{ opacity: r, fontFamily: FAM, fontWeight: 500, fontSize: 36, color: 'rgba(255,255,255,0.74)' }}>Asunción 345 · San Miguel de Tucumán</div>
            <div style={{ height: 56 }} />
            <Identificador rows={[[{ text: 'Abierto 24 hs', at: C + 40 }, { text: '365 días', at: C + 46 }]]} align="center" />
          </AbsoluteFill>
        )}
        <Grain />
      </AbsoluteFill>
    </FontGate>
  );
};
