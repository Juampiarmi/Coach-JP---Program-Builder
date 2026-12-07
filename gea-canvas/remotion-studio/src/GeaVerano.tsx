import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS } from './brand';
import { atF, buildCues, FPS, speechSpans, VozTiming } from './timing';
import { AMENITIES, ESCENAS, PILDORA, ROOM_SERVICE, SUBTITULOS } from './guion/verano';
import { Grain, NeonSweep, NightGrade, Shot, ShotSpec } from './components/Shot';
import { AmenityGrid, AnchoredLogo, NeonBadge, NeonLogo, OpenPill, RoomServicePlate } from './components/Stickers';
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
    const A = (w: string, from = 0) => atF(tm, w, from);
    const s2 = A(ESCENAS.suite);
    const s3 = A(ESCENAS.gastro);
    const s4 = A(ESCENAS.cierre);
    const logo = A('Vení');
    const g = tm.text.indexOf(ESCENAS.gastro);
    // 15 tomas reales, una por frase, cortadas en las pausas de Ceci, sin repetir planos
    const tvCut = A('esmart') + 10; // "yacusi" y "esmart TV" van pegados: la TV entra a mitad de la palabra
    const shots: ShotSpec[] = [
      // Escena 1 · gancho y acceso
      { src: 'gea-fachada-cocheras.jpg', from: 0, to: A('que preocupar'), zoom: [1.04, 1.12], tilt: [1.5, -1.5], origin: '50% 40%', tone: 'hue-rotate(-8deg)' },
      { src: 'gea-ingreso-puerta-cama.mp4', from: A('que preocupar'), to: A('Ingreso'), inSec: 0, outSec: 2.7, zoom: [1.04, 1.1] },
      { src: 'gea-cochera-privada.jpg', from: A('Ingreso'), to: s2, zoom: [1.03, 1.11], origin: '62% 35%' },
      // Escena 2 · suite & confort (los íconos van abajo para dejar ver aire y TV)
      { src: 'gea-suite-cama-aire-sillon.jpg', from: s2, to: A('yacusi'), zoom: [1.04, 1.12], origin: '0% 25%' },
      { src: 'gea-jacuzzi-sillon.mp4', from: A('yacusi'), to: tvCut, inSec: 0.5, outSec: 2.0, zoom: [1.06, 1.1] },
      { src: 'gea-smart-tv-mesa-espumante.jpg', from: tvCut, to: A('en una suite'), zoom: [1.12, 1.2], origin: '52% 30%' },
      { src: 'gea-suite-cama-bano.mp4', from: A('en una suite'), to: s3, inSec: 0, outSec: 3.0, zoom: [1.1, 1.18], pan: [1.5, -1.5] },
      // Escena 3 · gastronomía 24 hs (placa arriba, producto visible abajo)
      { src: 'gea-room-service-espumante.jpg', from: s3, to: A('Servicio'), zoom: [1.06, 1.14], origin: '62% 60%' },
      { src: 'gea-cervezas-bano-toallas.mp4', from: A('Servicio'), to: A('cervezas', g), inSec: 0, outSec: 2.85, zoom: [1.04, 1.1], dim: 0.1 },
      { src: 'gea-cervezas-corona.mp4', from: A('cervezas', g), to: A('café', g), inSec: 0, outSec: 2.18, zoom: [1.04, 1.12], dim: 0.1 },
      { src: 'gea-suite-cama-bano.mp4', from: A('café', g), to: A('sin dar'), inSec: 3.0, outSec: 5.6, zoom: [1.1, 1.16], dim: 0.15 },
      { src: 'gea-bano-secadores.jpg', from: A('sin dar'), to: s4, zoom: [1.04, 1.1], origin: '65% 35%', dim: 0.15 },
      // Escena 4 · pagos y cierre
      { src: 'gea-jacuzzi-sillon.mp4', from: s4, to: A('y pagás'), inSec: 5.5, outSec: 10, zoom: [1.04, 1.12], pan: [-1.5, 1.5], dim: 0.1 },
      { src: 'gea-suite-cama-bano.mp4', from: A('y pagás'), to: A('Privacidad'), inSec: 5.8, outSec: 8.4, zoom: [1.08, 1.14], dim: 0.1 },
      { src: 'gea-ingreso-puerta-cama.mp4', from: A('Privacidad'), to: logo + 12, inSec: 3.2, outSec: 6.0, zoom: [1.06, 1.14] },
    ];
    return {
      s2, s3, s4, logo, shots,
      amen: AMENITIES.map((a) => ({ icon: a.icon, label: a.label, at: A(a.anchor) })),
      rs: ROOM_SERVICE.map((r) => ({ label: r.label, at: A(r.anchor, g) })),
      rsStart: A('Servicio a la habitación'),
      pill: PILDORA.map((p) => ({ text: p.text, at: A(p.anchor) })),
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

  // Grilla: todo centrado en el eje de la zona segura (en Reel se descuenta la columna de botones)
  const axis: React.CSSProperties = { position: 'absolute', left: L.left, right: L.right, display: 'flex', justifyContent: 'center' };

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

        {/* Isotipo fijo: ancla superior de la grilla hasta que entra el logo grande */}
        <div style={{ ...axis, top: L.top }}>
          <AnchoredLogo end={plan.logo} width={L.kind === 'reel' ? 150 : 130} />
        </div>

        {/* Escena 1 */}
        <div style={{ ...axis, top: L.badgeTop }}>
          <NeonBadge start={15} end={plan.s2} text="COCHERA PRIVADA · SIN RESERVAS" scale={L.kind === 'reel' ? 0.92 : 0.86} />
        </div>

        {/* Escena 2 */}
        <div style={{ ...axis, top: L.gridTop }}>
          <AmenityGrid items={plan.amen} end={plan.s3} scale={L.scale} />
        </div>

        {/* Escena 3 */}
        <div style={{ ...axis, top: L.plateTop }}>
          <RoomServicePlate start={plan.rsStart - 6} end={plan.s4} items={plan.rs} scale={L.scale} />
        </div>

        {/* Escena 4 */}
        <div style={{ ...axis, top: L.stickerTop }}>
          <OpenPill parts={plan.pill} end={F} scale={L.kind === 'reel' ? 0.86 : 0.9} />
        </div>
        <div style={{ ...axis, top: L.logoTop }}>
          <NeonLogo start={plan.logo} width={L.kind === 'reel' ? 540 : 460} tagline="SAN MIGUEL DE TUCUMÁN" />
        </div>

        <Subtitles cues={plan.cues} tm={tm} layout={L} />
        <Grain />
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
        background: `radial-gradient(ellipse at 50% 42%, rgba(255,46,147,0.12), ${GEA.wine} 50%, ${GEA.night} 85%)`,
      }}
    />
  );
};
