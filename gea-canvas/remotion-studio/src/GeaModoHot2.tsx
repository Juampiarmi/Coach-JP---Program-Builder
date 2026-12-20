import React from 'react';
import { AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS, MUSICA } from './brand';
import { Grain } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { FontGate } from './components/FontGate';
import { FondoMarca } from './components/FondoMarca';
import { Identificador } from './components/Identificador';
import { Frase, Velo } from './GeaModoHot';
import { HOT2_REEL } from './guion/modoHot2';

/**
 * Modo hot · paquete 2 · Reel "Reglas de la suite" (14 s, sin voz). Clips reales en movimiento con el grading hot
 * aplicado cuadro por cuadro (`public/media/hot-v-*.mp4`), cortes secos en los golpes y zoom lento encima.
 * Gancho + tres reglas numeradas 01 · 02 · 03; cierra sobre mármol negro con el isotipo y el identificador.
 */
const ClipHot: React.FC<{ clip: string; from: number; to: number; rate: number; z: readonly [number, number]; origin: string }> = ({ clip, from, to, rate, z, origin }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [from, to], [z[0], z[1]], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <OffthreadVideo src={staticFile(`media/${clip}`)} playbackRate={rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.toFixed(5)})`, transformOrigin: origin }} />
    </AbsoluteFill>
  );
};

export const GeaModoHot2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const C = HOT2_REEL.cierre;
  const logoOut = interpolate(frame, [C - 6, C], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p = enter(frame - C - 6, fps, 20);
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {HOT2_REEL.tomas.map((t) => (
          <Sequence key={t.from} from={t.from} durationInFrames={t.to - t.from} layout="none">
            <ClipHot clip={t.clip} from={t.from} to={t.to} rate={t.rate} z={t.z} origin={t.origin} />
          </Sequence>
        ))}
        <Sequence from={C} durationInFrames={F - C} layout="none">
          <FondoMarca spec={{ textura: 'marmol', lineas: 'marco', iso: false }} />
        </Sequence>
        <Velo />
        {logoOut > 0 && (
          <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center', opacity: logoOut }}>
            <LogoMark width={140} />
          </div>
        )}
        {HOT2_REEL.frases.map((f) => (
          <div key={f.from} style={{ position: 'absolute', left: L.left, right: L.right, bottom: L.bottom + 110 }}>
            <Frase lines={f.lines} from={f.from} to={f.to} num={'num' in f ? f.num : undefined} size={'size' in f ? f.size : 80} />
          </div>
        ))}
        {p > 0 && (
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 60, paddingRight: 40 }}>
            <div style={{ opacity: p, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 16)}px, 0)` }}>
              <LogoMark width={380} />
            </div>
            <div style={{ height: 64 }} />
            <Identificador rows={[[{ text: 'Abierto 24 hs', at: C + 16 }, { text: '365 días', at: C + 21 }]]} align="center" />
          </AbsoluteFill>
        )}
        <Grain />
        <Audio src={staticFile(MUSICA)} volume={(f) => Math.min(1, f / 8, (F - 1 - f) / 24)} />
      </AbsoluteFill>
    </FontGate>
  );
};
