import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS } from './brand';
import { atF, buildCues, FPS, speechSpans, VozTiming } from './timing';
import { AMENITIES, ESCENAS, PILDORA, ROOM_SERVICE, SUBTITULOS } from './guion/verano';
import { NeonSweep, NightGrade, Shot, ShotSpec } from './components/Shot';
import { AmenityRow, NeonBadge, NeonLogo, OpenPill, RoomServicePlate } from './components/Stickers';
import { GuideStamp, Subtitles } from './components/Subtitles';
import { FontGate } from './components/FontGate';

export type VeranoProps = { format: 'reel' | 'feed'; timing: VozTiming | null; musicVolume: number; duckTo: number };

const VOZ = 'voz-ceci-verano.mp3';
const MUSICA = 'musica-chill.mp3';

export const GeaVerano: React.FC<VeranoProps> = (props) =>
  props.timing ? <Verano {...props} tm={props.timing} /> : <AbsoluteFill style={{ background: GEA.night }} />;

const Verano: React.FC<VeranoProps & { tm: VozTiming }> = ({ format, tm, musicVolume, duckTo }) => {
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS[format];

  const plan = useMemo(() => {
    const s2 = atF(tm, ESCENAS.suite);
    const s3 = atF(tm, ESCENAS.gastro);
    const s4 = atF(tm, ESCENAS.cierre);
    const jac = atF(tm, 'yacusi');
    const tv = atF(tm, 'esmart');
    const dos = atF(tm, 'en una suite');
    const logo = atF(tm, 'Privacidad');
    const cafe = atF(tm, 'café');
    const paso = atF(tm, 'sin dar un paso');
    const pagas = atF(tm, 'y pagás');
    const shots: ShotSpec[] = [
      // Escena 1 · gancho y acceso: puerta con el isotipo → la suite se revela
      { src: 'gea-ingreso-puerta-cama.mp4', from: 0, to: s2, inSec: 0, outSec: 6.0, zoom: [1.04, 1.14] },
      // Escena 2 · suite & confort
      { src: 'gea-suite-cama-bano.mp4', from: s2, to: jac, inSec: 0, outSec: 3.0, zoom: [1.12, 1.22], pan: [2, -2] },
      { src: 'gea-jacuzzi-sillon.mp4', from: jac, to: tv, inSec: 2.0, outSec: 6.0, zoom: [1.06, 1.16] },
      { src: 'gea-ingreso-puerta-cama.mp4', from: tv, to: dos, inSec: 4.0, outSec: 6.0, zoom: [1.1, 1.24] },
      { src: 'gea-jacuzzi-sillon.mp4', from: dos, to: s3, inSec: 6.0, outSec: 10.0, zoom: [1.04, 1.14], pan: [-2, 2] },
      // Escena 3 · gastronomía 24 hs (fondo suave detrás de la placa)
      { src: 'gea-suite-cama-bano.mp4', from: s3, to: cafe, inSec: 3.5, outSec: 8.4, zoom: [1.1, 1.2], blur: 7, dim: 0.35 },
      { src: 'gea-jacuzzi-sillon.mp4', from: cafe, to: paso, inSec: 0, outSec: 4.5, zoom: [1.12, 1.2], blur: 7, dim: 0.35 },
      { src: 'gea-ingreso-puerta-cama.mp4', from: paso, to: s4, inSec: 3.4, outSec: 6.0, zoom: [1.1, 1.22], blur: 6, dim: 0.35 },
      // Escena 4 · pagos y cierre
      { src: 'gea-ingreso-puerta-cama.mp4', from: s4, to: pagas, inSec: 0, outSec: 2.7, zoom: [1.15, 1.3], blur: 3, dim: 0.3 },
      { src: 'gea-jacuzzi-sillon.mp4', from: pagas, to: logo, inSec: 5.5, outSec: 10.0, zoom: [1.1, 1.2], blur: 4, dim: 0.35 },
    ];
    return {
      s2, s3, s4, logo, shots,
      amen: AMENITIES.map((a) => ({ icon: a.icon, label: a.label, at: atF(tm, a.anchor) })),
      rs: ROOM_SERVICE.map((r) => ({ label: r.label, at: atF(tm, r.anchor, tm.text.indexOf(ESCENAS.gastro)) })),
      rsStart: atF(tm, 'Servicio a la habitación'),
      pill: PILDORA.map((p) => ({ text: p.text, at: atF(tm, p.anchor) })),
      cues: buildCues(tm, SUBTITULOS),
    };
  }, [tm]);

  // Auto-ducking: la música baja mientras habla Ceci y sube en las pausas
  const musicVol = useMemo(() => {
    const spans = speechSpans(tm);
    const pre = 0.18;
    const post = 0.3;
    const ramp = 0.22;
    return (f: number) => {
      const t = f / FPS;
      let duck = 0;
      for (const [s, e] of spans) {
        const a = s - pre;
        const b = e + post;
        const d = t < a ? (a - t) / ramp : t > b ? (t - b) / ramp : 0;
        duck = Math.max(duck, 1 - Math.min(1, d));
        if (duck >= 1) break;
      }
      const base = interpolate(f, [0, FPS, F - 1.4 * FPS, F - 1], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return base * musicVolume * (1 - duck * (1 - duckTo));
    };
  }, [tm, F, musicVolume, duckTo]);

  const top = L.top;
  const center: React.CSSProperties = { position: 'absolute', left: 0, right: 0, display: 'flex', justifyContent: 'center' };

  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {plan.shots.map((s, i) => (
          <Shot key={i} s={s} first={i === 0} />
        ))}
        <EndBackdrop from={plan.logo} />
        <NightGrade />
        {[plan.s2, plan.s3, plan.s4].map((f) => (
          <NeonSweep key={f} at={f} />
        ))}

        {/* Escena 1 */}
        <div style={{ ...center, top }}>
          <NeonBadge start={12} end={plan.s2} text="COCHERA PRIVADA · SIN RESERVAS" scale={L.kind === 'reel' ? 0.92 : 0.84} />
        </div>

        {/* Escena 2 */}
        <div style={{ ...center, top: top + (L.kind === 'reel' ? 10 : 0) }}>
          <AmenityRow items={plan.amen} end={plan.s3} scale={L.scale} compact={L.kind === 'feed'} />
        </div>

        {/* Escena 3 */}
        <div style={{ ...center, top: L.kind === 'reel' ? 470 : 190 }}>
          <RoomServicePlate start={plan.rsStart - 6} end={plan.s4} items={plan.rs} scale={L.scale} />
        </div>

        {/* Escena 4 */}
        <div style={{ ...center, top }}>
          <OpenPill parts={plan.pill} end={F} scale={L.kind === 'reel' ? 0.84 : 0.86} />
        </div>
        <div style={{ ...center, top: L.kind === 'reel' ? 700 : 430 }}>
          <NeonLogo start={plan.logo} width={L.kind === 'reel' ? 560 : 480} tagline="HOTEL · SAN MIGUEL DE TUCUMÁN" />
        </div>

        <Subtitles cues={plan.cues} tm={tm} layout={L} />
        <GuideStamp tm={tm} />

        <Audio src={staticFile(VOZ)} />
        <Audio src={staticFile(MUSICA)} volume={musicVol} />
      </AbsoluteFill>
    </FontGate>
  );
};

/** Fondo del cierre: la imagen se apaga y queda la noche con un halo rosa. */
const EndBackdrop: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from - 4, from + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (o <= 0) return null;
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background: `radial-gradient(ellipse at 50% 42%, rgba(255,46,147,0.16), ${GEA.wine} 45%, ${GEA.night} 85%)`,
      }}
    />
  );
};
