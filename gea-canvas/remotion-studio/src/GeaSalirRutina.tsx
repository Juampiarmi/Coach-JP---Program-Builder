import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, GEA, LAYOUTS, MUSICA } from './brand';
import { atF, buildCues, musicVolumeFn, VozTiming } from './timing';
import { ESCENAS_RUTINA, PILDORA_RUTINA, STICKERS_RUTINA, SUBTITULOS_RUTINA } from './guion/salirRutina';
import { Grain, NeonSweep, NightGrade, Shot, ShotSpec } from './components/Shot';
import { AnchoredLogo, enter, fadeOut, LogoMark } from './components/Stickers';
import { SceneSticker } from './components/SceneSticker';
import { GuideStamp, Subtitles } from './components/Subtitles';
import { FontGate } from './components/FontGate';

export type SalirRutinaProps = { timing: VozTiming | null; musicVolume: number; duckTo: number };

export const VOZ_RUTINA = 'voz-ceci-salir-rutina.mp3';

/** Fotos de día (fachada, cocheras): se bajan a la noche sin perder el naranja de la marca. */
const DIA = 'brightness(0.78) saturate(0.9) hue-rotate(-6deg)';

export const GeaSalirRutina: React.FC<SalirRutinaProps> = (props) =>
  props.timing ? <Rutina {...props} tm={props.timing} /> : <AbsoluteFill style={{ background: GEA.night }} />;

const Rutina: React.FC<SalirRutinaProps & { tm: VozTiming }> = ({ tm, musicVolume, duckTo }) => {
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;

  const plan = useMemo(() => {
    const A = (w: string, from = 0) => atF(tm, w, from);
    const E = Object.fromEntries(Object.entries(ESCENAS_RUTINA).map(([k, w]) => [k, A(w)])) as Record<keyof typeof ESCENAS_RUTINA, number>;
    const rs = tm.text.indexOf('Y room');
    // Una toma nueva cada 1.5–3 s, cortada en las pausas de la voz y anclada a la palabra que la nombra
    const shots: ShotSpec[] = [
      // 1 · gancho: "¿Ganas de salir de la rutina sin organizar nada?"
      { src: 'gea-suite-azul-luces.jpg', from: 0, to: E.ingreso, zoom: [1.04, 1.12], origin: '50% 62%', tilt: [0, -1.5] },
      // 2 · ingreso: "Venís directo, entrás con total discreción y te olvidás del ruido de afuera."
      { src: 'gea-fachada-suites-345.jpg', from: E.ingreso, to: A('entrás'), zoom: [1.1, 1.18], origin: '62% 42%', pan: [1.5, -1.5], tone: DIA },
      { src: 'gea-pasillo-cocheras.jpg', from: A('entrás'), to: A('y te olvidás'), zoom: [1.04, 1.12], origin: '50% 60%', tone: DIA },
      { src: 'gea-cochera-ingreso.jpg', from: A('y te olvidás'), to: E.suite, zoom: [1.06, 1.12], origin: '50% 55%', pan: [-1.5, 1.5], tone: DIA },
      // 3 · suite: "Suites amplias, luces bajas, sillón y jacuzzi listos para disfrutar sin apuro."
      { src: 'gea-suite-sillon-cama.jpg', from: E.suite, to: A('luces bajas'), zoom: [1.03, 1.1], origin: '50% 55%' },
      { src: 'gea-control-luces-suite.mp4', from: A('luces bajas'), to: A('yacusi'), inSec: 0, outSec: 1.43, zoom: [1.04, 1.08] },
      { src: 'gea-jacuzzi-cama-luces.jpg', from: A('yacusi'), to: E.confort, zoom: [1.05, 1.12], origin: '60% 70%', tilt: [1, -1] },
      // 4 · confort: "Confort impecable y cada detalle cuidado en todo momento."
      { src: 'gea-toalla-bordada-gea.jpg', from: E.confort, to: A('cada detalle'), zoom: [1.08, 1.14], origin: '30% 58%' },
      { src: 'gea-bano-ducha.jpg', from: A('cada detalle'), to: E.roomService, zoom: [1.2, 1.26], origin: '72% 26%', tilt: [1.5, 0] },
      // 5 · room service: "Y room service las 24 horas, con algo bien frío para brindar cuando ustedes quieran."
      { src: 'gea-espumante-frapera-cama.jpg', from: E.roomService, to: A('con algo', rs), zoom: [1.04, 1.1], origin: '30% 55%' },
      { src: 'gea-corona-jacuzzi-luces.jpg', from: A('con algo', rs), to: A('cuando', rs), zoom: [1.05, 1.12], origin: '25% 60%', pan: [1.5, 0] },
      { src: 'gea-suite-cama-coronas.jpg', from: A('cuando', rs), to: E.cierre, zoom: [1.12, 1.2], origin: '55% 62%' },
      // 6 · cierre: misma suite azul del gancho, con encuadre distinto (arriba, el aire y las luces) y apagada
      { src: 'gea-suite-azul-luces.jpg', from: E.cierre, to: F, zoom: [1.18, 1.26], origin: '60% 12%', dim: 0.35 },
    ];
    const stickers = STICKERS_RUTINA.map((s) => ({
      lines: s.lines,
      start: s.from ? E[s.from] + 2 : 8,
      end: E[s.to] - 1,
    }));
    return {
      E, shots, stickers,
      pill: PILDORA_RUTINA.map((p) => ({ text: p.text, at: A(p.anchor) })),
      cues: buildCues(tm, SUBTITULOS_RUTINA),
    };
  }, [tm, F]);

  const musicVol = useMemo(() => musicVolumeFn(tm, F, musicVolume, duckTo), [tm, F, musicVolume, duckTo]);
  const axis: React.CSSProperties = { position: 'absolute', left: L.left, right: L.right, display: 'flex', justifyContent: 'center' };
  const { E } = plan;

  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {plan.shots.map((s, i) => (
          <Shot key={i} s={s} first={i === 0} />
        ))}
        <NightGrade />
        <EndVeil from={E.logo} />
        {[E.ingreso, E.suite, E.confort, E.roomService].map((f) => (
          <NeonSweep key={f} at={f} />
        ))}

        {/* Isotipo fijo arriba hasta que entra el isotipo grande del cierre */}
        <div style={{ ...axis, top: L.top }}>
          <AnchoredLogo end={E.logo} width={150} />
        </div>

        {plan.stickers.map((s) => (
          <div key={s.lines.join()} style={{ ...axis, top: L.stickerTop }}>
            <SceneSticker lines={s.lines} start={s.start} end={s.end} />
          </div>
        ))}

        {/* Cierre: isotipo nítido y píldora verde */}
        <div style={{ ...axis, top: L.logoTop }}>
          <CrispLogo start={E.logo} width={500} />
        </div>
        <div style={{ ...axis, top: L.logoTop + 250 }}>
          <OpenPill24 parts={plan.pill} end={F} />
        </div>

        <Subtitles cues={plan.cues} tm={tm} layout={L} solid />
        <Grain />
        <GuideStamp tm={tm} />

        <Audio src={staticFile(VOZ_RUTINA)} />
        <Audio src={staticFile(MUSICA)} volume={musicVol} />
      </AbsoluteFill>
    </FontGate>
  );
};

/** Velo del cierre: la suite se apaga a noche/vino para que el isotipo quede limpio. */
export const EndVeil: React.FC<{ from: number }> = ({ from }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from - 6, from + 12], [0, 0.82], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, background: `radial-gradient(ellipse at 50% 45%, ${GEA.wine} 0%, ${GEA.night} 80%)` }} />;
};

/** Isotipo grande, nítido (sin glow): entra con el resorte y queda quieto, sin transform. */
export const CrispLogo: React.FC<{ start: number; width: number }> = ({ start, width }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - start, fps, 22);
  if (p <= 0) return null;
  return (
    <div style={{ opacity: p, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 18)}px, 0)` }}>
      <LogoMark width={width} />
    </div>
  );
};

/** Píldora verde "● Abierto 24 hs · 365 días · Privacidad total": cada parte entra con la palabra de la voz. */
export const OpenPill24: React.FC<{ parts: { text: string; at: number }[]; end: number }> = ({ parts, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - parts[0].at, fps);
  if (p <= 0) return null;
  const pulse = 0.6 + 0.4 * Math.sin((frame / fps) * Math.PI * 1.6);
  return (
    <div
      style={{
        opacity: p * fadeOut(frame, end + 9, 9),
        transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 20)}px, 0)`,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '22px 30px',
        borderRadius: 999,
        background: 'rgba(12,10,12,0.84)',
        border: '2px solid rgba(16,185,129,0.65)',
        fontFamily: FONT.body,
        fontWeight: 800,
        fontSize: 32,
        color: '#fff',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 18, height: 18, borderRadius: 99, background: GEA.ok, boxShadow: `0 0 ${4 + 5 * pulse}px ${GEA.okGlow}`, flex: 'none' }} />
      {parts.map((pt, k) => {
        const q = enter(frame - pt.at, fps);
        return (
          // cada parte abre su lugar mientras entra; asentada, sin recorte ni ancho animado
          <span
            key={pt.text}
            style={q >= 1 ? undefined : { opacity: q, maxWidth: Math.round(q * 360), overflow: 'hidden', display: 'inline-block', whiteSpace: 'nowrap', verticalAlign: 'bottom' }}
          >
            {k > 0 && <span style={{ color: 'rgba(255,255,255,0.45)', margin: '0 10px 0 0' }}>·</span>}
            {pt.text}
          </span>
        );
      })}
    </div>
  );
};
