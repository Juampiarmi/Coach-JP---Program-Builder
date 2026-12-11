import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, staticFile, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS, MUSICA } from './brand';
import { atF, buildCues, FPS, musicVolumeFn, VozTiming } from './timing';
import { PILDORA_RUTINA, SUBTITULOS_RUTINA } from './guion/salirRutina';
import { Grain, NightGrade } from './components/Shot';
import { AnchoredLogo } from './components/Stickers';
import { EditorialTitle, FullShot, Media, SplitShot, TopVeil } from './components/Editorial';
import { GuideStamp, Subtitles } from './components/Subtitles';
import { FontGate } from './components/FontGate';
import { CrispLogo, EndVeil, OpenPill24, SalirRutinaProps, VOZ_RUTINA } from './GeaSalirRutina';

/**
 * "Salir de la rutina" · versión EDITORIAL (segundo Reel, lenguaje distinto al primero):
 * dolly-in, paneos opuestos, whip-pan con motion blur y cortes secos en el bombo/snare de la música,
 * pantallas divididas de 2 paneles y titulares editoriales con revelado por máscara. Ninguna toma se repite.
 */
const DIA = 'brightness(0.78) saturate(0.9) hue-rotate(-6deg)';

/** Golpes de musica-lounge-rnb.mp3 (80 BPM, compás de 3 s): bombo en 0, 1.75 y 2.5 tiempos; snare en 1 y 3. */
const HITS = (() => {
  const beat = 0.75;
  const out: number[] = [];
  for (let b = 0; b < 20; b++) for (const k of [0, 1, 1.75, 2.5, 3]) out.push(Math.round((b * 4 + k) * beat * FPS));
  return out;
})();
/** El corte cae en el golpe más cercano a la palabra (hasta 10 frames antes o 6 después); si no hay, en la palabra. */
const onBeat = (f: number) => {
  let best = f;
  let d = Infinity;
  for (const h of HITS) {
    const dd = h - f;
    if (dd >= -10 && dd <= 6 && Math.abs(dd) < d) {
      d = Math.abs(dd);
      best = h;
    }
  }
  return best;
};

export const GeaSalirRutinaEditorial: React.FC<SalirRutinaProps> = (props) =>
  props.timing ? <Editorial {...props} tm={props.timing} /> : <AbsoluteFill style={{ background: GEA.night }} />;

const Editorial: React.FC<SalirRutinaProps & { tm: VozTiming }> = ({ tm, musicVolume, duckTo }) => {
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;

  const plan = useMemo(() => {
    const A = (w: string, from = 0) => atF(tm, w, from);
    const B = (w: string, from = 0) => onBeat(A(w, from));
    const rs = tm.text.indexOf('Y room');
    const c = {
      ingreso: B('Venís'),
      split1: B('y te olvidás'),
      suite: B('Suites'),
      luces: B('luces bajas'),
      jacuzzi: B('yacusi'),
      confort: B('Confort'),
      detalle: B('cada detalle'),
      room: B('Y room'),
      frio: B('con algo', rs),
      cuando: B('cuando', rs),
      cierre: B('Abierto'),
      logo: A('Te esperamos'),
    };
    const m = (src: string, move: Media['move'], extra: Partial<Media> = {}): Media => ({ src, move, ...extra });
    return {
      c,
      cues: buildCues(tm, SUBTITULOS_RUTINA),
      pill: PILDORA_RUTINA.map((p) => ({ text: p.text, at: A(p.anchor) })),
      titles: [
        { lead: 'Salir de la', key_: 'RUTINA', start: 10, end: c.ingreso - 2 },
        { lead: 'Sin reservas, ingreso', key_: 'DISCRETO', start: c.ingreso + 6, end: c.suite - 2 },
        { lead: 'Luces bajas y', key_: 'JACUZZI', start: c.suite + 6, end: c.confort - 2 },
        { lead: 'Confort en cada', key_: 'DETALLE', start: c.confort + 6, end: c.room - 2 },
        { lead: 'Room Service', key_: '24 HS', start: c.room + 6, end: c.cierre - 2 },
      ],
      // 1 · gancho: la fachada naranja con el cartel GEA, dolly-in lento hacia el cartel
      s1: m('gea-fachada-suites-345.jpg', { kind: 'dolly', from: 1.03, to: 1.16, origin: '62% 40%' }, { tone: DIA }),
      // 2 · ingreso: whip → la suite en movimiento (IMG_0760) → split pasillo / cochera
      suiteMov: m('gea-suite-sillon-paneo.mp4', { kind: 'dolly', from: 1.02, to: 1.08, origin: '50% 60%' }, { inSec: 0, outSec: 2.03, tone: 'brightness(1.45)' }),
      pasillo: m('gea-pasillo-cocheras.jpg', { kind: 'pan', dir: 1, amount: 4, zoom: 1.12 }, { position: '50% 62%', tone: DIA }),
      cochera: m('gea-cochera-ingreso.jpg', { kind: 'pan', dir: -1, amount: 4, zoom: 1.12 }, { position: '50% 60%', tone: DIA }),
      // 3 · suite: dolly-in al sillón → control de luces → split jacuzzi con luces / jacuzzi llenándose
      sillon: m('gea-suite-sillon-cama.jpg', { kind: 'dolly', from: 1.03, to: 1.2, origin: '40% 72%' }),
      luces: m('gea-control-luces-suite.mp4', { kind: 'pan', dir: -1, amount: 2, zoom: 1.08 }, { inSec: 0, outSec: 1.43 }),
      jacuzziLuces: m('gea-jacuzzi-cama-luces.jpg', { kind: 'pan', dir: 1, amount: 4, zoom: 1.12 }, { position: '50% 72%' }),
      jacuzziAgua: m('gea-jacuzzi-llenandose.mp4', { kind: 'pan', dir: -1, amount: 4, zoom: 1.12 }, { inSec: 0, outSec: 2.75, position: '50% 62%' }),
      // 4 · confort: dolly-in al bordado de la toalla → split bordado de la cama / ducha
      toalla: m('gea-toalla-bordada-gea.jpg', { kind: 'dolly', from: 1.05, to: 1.22, origin: '38% 56%' }),
      bordado: m('gea-cama-bordado-gea.jpg', { kind: 'pan', dir: 1, amount: 2, zoom: 1.8 }, { position: '35% 100%', origin: '38% 100%' }), // encuadre bajo: el cartel queda afuera
      ducha: m('gea-bano-ducha.jpg', { kind: 'pan', dir: -1, amount: 3, zoom: 1.14 }, { position: '62% 35%' }),
      // 5 · room service: dolly-in al Chandon → split Corona / suite con cervezas → dolly-in a las copas
      chandon: m('gea-chandon-frapera-madera.jpg', { kind: 'dolly', from: 1.03, to: 1.18, origin: '30% 52%' }),
      corona: m('gea-corona-jacuzzi-luces.jpg', { kind: 'pan', dir: 1, amount: 4, zoom: 1.12 }, { position: '30% 55%' }),
      coronas: m('gea-suite-cama-coronas.jpg', { kind: 'pan', dir: -1, amount: 4, zoom: 1.12 }, { position: '45% 55%' }),
      copas: m('gea-sillon-mesa-espumante.jpg', { kind: 'dolly', from: 1.02, to: 1.2, origin: '50% 46%' }),
      // 6 · cierre: espumante junto a la cama, apagado detrás del isotipo
      cierre: m('gea-espumante-frapera-cama.jpg', { kind: 'pan', dir: 1, amount: 2.5, zoom: 1.1 }, { dim: 0.3 }),
    };
  }, [tm]);

  const { c } = plan;
  const musicVol = useMemo(() => musicVolumeFn(tm, F, musicVolume, duckTo), [tm, F, musicVolume, duckTo]);

  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        <FullShot id="s1" m={plan.s1} from={0} to={c.ingreso} exitBy="whip" />
        <FullShot id="suiteMov" m={plan.suiteMov} from={c.ingreso} to={c.split1} enterBy="whip" />
        <SplitShot id="ingreso" top={plan.pasillo} bottom={plan.cochera} from={c.split1} to={c.suite} />
        <FullShot id="sillon" m={plan.sillon} from={c.suite} to={c.luces} />
        <FullShot id="luces" m={plan.luces} from={c.luces} to={c.jacuzzi} />
        <SplitShot id="jacuzzi" top={plan.jacuzziLuces} bottom={plan.jacuzziAgua} from={c.jacuzzi} to={c.confort} />
        <FullShot id="toalla" m={plan.toalla} from={c.confort} to={c.detalle} />
        <SplitShot id="detalle" top={plan.ducha} bottom={plan.bordado} from={c.detalle} to={c.room} />
        <FullShot id="chandon" m={plan.chandon} from={c.room} to={c.frio} enterBy="whip" />
        <SplitShot id="frio" top={plan.corona} bottom={plan.coronas} from={c.frio} to={c.cuando} />
        <FullShot id="copas" m={plan.copas} from={c.cuando} to={c.cierre} exitBy="whip" />
        <FullShot id="cierre" m={plan.cierre} from={c.cierre} to={F} enterBy="whip" />
        <NightGrade />
        <TopVeil />
        <EndVeil from={c.logo} />

        <div style={{ position: 'absolute', left: L.left, right: L.right, top: L.top, display: 'flex', justifyContent: 'center' }}>
          <AnchoredLogo end={c.logo} width={150} />
        </div>

        {/* Titulares editoriales: alineados a la izquierda, en el aire oscuro de arriba (no tapan camas, jacuzzi ni bebidas) */}
        {plan.titles.map((t) => (
          <div key={t.key_} style={{ position: 'absolute', left: L.left, top: 330 }}>
            <EditorialTitle lead={t.lead} key_={t.key_} start={t.start} end={t.end} />
          </div>
        ))}

        <div style={{ position: 'absolute', left: L.left, right: L.right, top: L.logoTop, display: 'flex', justifyContent: 'center' }}>
          <CrispLogo start={c.logo} width={500} />
        </div>
        <div style={{ position: 'absolute', left: L.left, right: L.right, top: L.logoTop + 250, display: 'flex', justifyContent: 'center' }}>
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
