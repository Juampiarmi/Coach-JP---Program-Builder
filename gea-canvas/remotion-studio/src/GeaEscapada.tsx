import React from 'react';
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS } from './brand';
import { Grain } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { FontGate } from './components/FontGate';
import { FondoMarca } from './components/FondoMarca';
import { Identificador } from './components/Identificador';
import { FAM, Frase, Velo } from './GeaModoHot';
import { ESCAPADA } from './guion/escapada';

/**
 * Reel "Escapada" (19.6 s, mudo). Clips reales con grading hot, cortes secos y zoom lento; frases grandes abajo
 * a la izquierda con toda la info (a minutos del centro, ingreso privado, Jacuzzi y aire, room service 24 hs) y
 * cierre en mármol borgoña con la dirección (Asunción 345) y el identificador editorial.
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

export const GeaEscapada: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const C = ESCAPADA.cierre;
  const logoOut = interpolate(frame, [C - 6, C], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p = enter(frame - C - 6, fps, 22);
  const q = enter(frame - C - 18, fps, 20);
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {ESCAPADA.tomas.map((t) => (
          <Sequence key={t.from} from={t.from} durationInFrames={t.to - t.from} layout="none">
            <Clip clip={t.clip} from={t.from} to={t.to} rate={t.rate} trim={t.trim} z={t.z} origin={t.origin} />
          </Sequence>
        ))}
        <Sequence from={C} durationInFrames={F - C} layout="none">
          <FondoMarca spec={{ textura: 'borgona', lineas: 'arco', iso: false }} />
        </Sequence>
        <Velo />
        {logoOut > 0 && (
          <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center', opacity: logoOut }}>
            <LogoMark width={140} />
          </div>
        )}
        {ESCAPADA.frases.map((f) => (
          <div key={f.from} style={{ position: 'absolute', left: L.left, right: L.right, bottom: L.bottom + 110 }}>
            <Frase lines={f.lines} from={f.from} to={f.to} size={f.size} />
          </div>
        ))}
        {p > 0 && (
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 40, paddingRight: 40 }}>
            <div style={{ opacity: p, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 16)}px, 0)` }}>
              <LogoMark width={340} />
            </div>
            <div style={{ height: 70 }} />
            <div style={{ opacity: q, transform: q >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - q) * 16)}px, 0)`, textAlign: 'center' }}>
              <div style={{ fontFamily: FAM, fontWeight: 800, fontSize: 88, lineHeight: 1, letterSpacing: '-0.01em', color: '#fff' }}>Asunción 345</div>
              <div style={{ marginTop: 22, fontFamily: FAM, fontWeight: 500, fontSize: 36, color: 'rgba(255,255,255,0.74)' }}>A minutos del centro · Tucumán</div>
            </div>
            <div style={{ height: 60 }} />
            <Identificador rows={[[{ text: 'Abierto 24 hs', at: C + 32 }, { text: '365 días', at: C + 38 }]]} align="center" />
          </AbsoluteFill>
        )}
        <Grain />
      </AbsoluteFill>
    </FontGate>
  );
};
