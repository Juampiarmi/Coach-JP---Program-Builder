/**
 * AVISO · Corte de tránsito por obras de la SAT · Reel/Story 1080×1920 (15–20 s con la voz de Ceci).
 * Bloque 1 "por obras…": la cámara va al corte (marcador rojo/ámbar pulsante + placa OBRA SAT).
 * Bloque 2 "Pero quedate tranquilo…": píldora verde ABIERTO 24 HS + realce del pin de Hotel GEA.
 * Bloque 3 "Mirá el mapa…": recorrido alternativo dibujándose con flechas que avanzan hasta la cochera.
 * Cierre "Te esperamos…": el mapa se apaga y entra el isotipo GEA con la dirección.
 */
import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { FONT, GEA, LAYOUTS } from './brand';
import { atF, buildCues, FPS, musicVolumeFn, VozTiming } from './timing';
import { BLOQUES_SAT, SUBTITULOS_SAT } from './guion/corteSat';
import { Cam, MapaCorte, POI, SCREEN, toScreen } from './components/MapaCorte';
import { AnchoredLogo, enter, fadeOut, NeonLogo, OpenPill } from './components/Stickers';
import { Grain } from './components/Shot';
import { GuideStamp, Subtitles } from './components/Subtitles';
import { FontGate } from './components/FontGate';

export type CorteSatProps = { timing: VozTiming | null; musicVolume: number; duckTo: number };

export const VOZ_SAT = 'voz-ceci-corte-sat.mp3';

const L = LAYOUTS.reel;
const OVERVIEW: Cam = { fx: 330, fy: 318, k: 1.55 };
const CAM_CORTE: Cam = { fx: 390, fy: 400, k: 2.5 };
const CAM_HOTEL: Cam = { fx: 405, fy: 350, k: 2.3 };
const CAM_CIERRE: Cam = { fx: 330, fy: 318, k: 1.42 };
const MOVE = 30; // frames de cada movimiento de cámara

/** Cámara: tramos suaves (ease in-out cúbico) entre encuadres; el zoom interpola en escala logarítmica. */
function camAt(f: number, keys: { at: number; cam: Cam }[]): Cam {
  let cam = keys[0].cam;
  for (let i = 1; i < keys.length; i++) {
    const { at, cam: next } = keys[i];
    if (f < at) break;
    const t = interpolate(f, [at, at + MOVE], [0, 1], { extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
    cam = {
      fx: cam.fx + (next.fx - cam.fx) * t,
      fy: cam.fy + (next.fy - cam.fy) * t,
      k: Math.exp(Math.log(cam.k) + (Math.log(next.k) - Math.log(cam.k)) * t),
    };
  }
  return cam;
}

const clampX = (x: number, w: number) => Math.max(L.left + w / 2, Math.min(SCREEN.w - L.right - w / 2, x));

const glass: React.CSSProperties = {
  background: 'linear-gradient(160deg, rgba(36,14,28,0.78), rgba(12,8,12,0.76))',
  border: `1.5px solid ${GEA.glassLine}`,
  backdropFilter: 'blur(18px)',
  boxShadow: '0 18px 44px rgba(0,0,0,0.55)',
  color: '#fff',
};

const Barrier: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 40 32" style={{ flex: 'none' }}>
    <rect x="2" y="6" width="36" height="12" rx="2" fill="#F59E0B" />
    <path d="M8 6 L14 6 L8 18 L2 18 Z M20 6 L26 6 L20 18 L14 18 Z M32 6 L38 6 L32 18 L26 18 Z" fill="#09090B" />
    <path d="M7 18 V30 M33 18 V30" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="7" cy="4" r="3" fill="#EF4444" />
    <circle cx="33" cy="4" r="3" fill="#EF4444" />
  </svg>
);

export const GeaCorteSat: React.FC<CorteSatProps> = (props) =>
  props.timing ? <CorteSat {...props} tm={props.timing} /> : <AbsoluteFill style={{ background: GEA.night }} />;

const CorteSat: React.FC<CorteSatProps & { tm: VozTiming }> = ({ tm, musicVolume, duckTo }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: F } = useVideoConfig();

  const plan = useMemo(() => {
    const A = (w: string) => atF(tm, w);
    const corte = A(BLOQUES_SAT.corte);
    const abierto = A(BLOQUES_SAT.abierto);
    const ruta = A(BLOQUES_SAT.ruta);
    const cierre = A(BLOQUES_SAT.cierre);
    const rutaFin = Math.max(ruta + 45, Math.min(cierre - 30, A('camino alternativo') + 30));
    return {
      corte, abierto, ruta, cierre, rutaFin,
      sat: A('SAT'),
      hotelAt: A('Hotel Gea'),
      cues: buildCues(tm, SUBTITULOS_SAT),
      keys: [
        { at: 0, cam: OVERVIEW },
        { at: corte - 6, cam: CAM_CORTE },
        { at: abierto - 6, cam: CAM_HOTEL },
        { at: ruta - 6, cam: OVERVIEW },
        { at: cierre - 4, cam: CAM_CIERRE },
      ],
    };
  }, [tm]);

  const musicVol = useMemo(() => musicVolumeFn(tm, F, musicVolume, duckTo), [tm, F, musicVolume, duckTo]);

  const cam = camAt(frame, plan.keys);
  const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  const cut = interpolate(frame, [plan.sat - 4, plan.sat + 10], [0, 1], clamp);
  const hotel = interpolate(frame, [plan.hotelAt - 4, plan.hotelAt + 12], [0, 1], clamp);
  const route = interpolate(frame, [plan.ruta + 6, plan.rutaFin], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const contra = interpolate(frame, [plan.rutaFin, plan.rutaFin + 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dim = interpolate(frame, [plan.cierre - 2, plan.cierre + 18], [0, 0.74], clamp);

  // Placa OBRA SAT: debajo del corte, siguiendo a la cámara
  const cutS = toScreen(cam, POI.corte.x, POI.corte.y);
  const cutW = 560;
  const cutP = enter(frame - plan.sat - 4, fps);
  // Etiqueta del hotel: a la derecha del pin
  const hotS = toScreen(cam, POI.hotel.x, POI.hotel.y);
  const hotP = enter(frame - plan.hotelAt - 2, fps);
  const legendP = enter(frame - plan.ruta - 10, fps);

  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        <MapaCorte cam={cam} frame={frame} cut={cut} hotel={hotel} route={route} contra={contra} />

        {/* velos para la UI de Instagram y la banda de subtítulos */}
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(9,9,11,0.88) 0%, rgba(9,9,11,0.35) 17%, rgba(9,9,11,0) 26%, rgba(9,9,11,0) 70%, rgba(9,9,11,0.82) 82%, rgba(9,9,11,0.95) 100%)',
          }}
        />
        <AbsoluteFill style={{ background: GEA.night, opacity: dim }} />

        {/* Isotipo fijo */}
        <div style={{ position: 'absolute', left: L.left, right: L.right, top: L.top, display: 'flex', justifyContent: 'center' }}>
          <AnchoredLogo end={plan.cierre} width={150} />
        </div>

        {/* Arranque: aviso */}
        {frame < plan.abierto && (
          <div style={{ position: 'absolute', left: L.left, right: L.right, top: L.stickerTop, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                ...glass,
                opacity: enter(frame - 8, fps) * fadeOut(frame, plan.abierto),
                transform: `translateY(${(1 - enter(frame - 8, fps)) * 20}px)`,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                padding: '20px 34px',
                borderRadius: 999,
                border: '2px solid rgba(245,158,11,0.65)',
                fontFamily: FONT.display,
                fontWeight: 700,
                fontSize: 28,
                letterSpacing: '0.14em',
              }}
            >
              <span style={{ width: 16, height: 16, borderRadius: 99, background: '#F59E0B' }} />
              AVISO DE TRÁNSITO
            </div>
          </div>
        )}

        {/* Bloque 2 en adelante: abierto */}
        <div style={{ position: 'absolute', left: L.left, right: L.right, top: L.stickerTop, display: 'flex', justifyContent: 'center' }}>
          <OpenPill
            parts={[
              { text: 'ABIERTO 24 HS', at: plan.abierto },
              { text: 'FUNCIONANDO CON NORMALIDAD', at: plan.abierto + 8 },
            ]}
            end={F}
            scale={0.86}
          />
        </div>

        {/* Leyenda del recorrido */}
        {frame >= plan.ruta && frame < plan.cierre + 10 && (
          <div style={{ position: 'absolute', left: L.left, right: L.right, top: L.stickerTop + 108, display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                ...glass,
                opacity: legendP * fadeOut(frame, plan.cierre + 10),
                transform: `translateY(${(1 - legendP) * 16}px)`,
                padding: '20px 30px',
                borderRadius: 26,
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                fontFamily: FONT.body,
                fontWeight: 700,
                fontSize: 28,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ width: 46, height: 8, borderRadius: 4, background: GEA.ok }} />
                Camino alternativo
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: interpolate(contra, [0, 0.4], [0.35, 1], clamp) }}>
                <span style={{ width: 46, height: 8, borderRadius: 4, background: 'repeating-linear-gradient(90deg, #F59E0B 0 12px, transparent 12px 20px)' }} />
                Ingreso en contramano · con precaución
              </div>
            </div>
          </div>
        )}

        {/* Placa OBRA SAT sobre el corte */}
        {frame >= plan.sat && frame < plan.cierre + 10 && (
          <div
            style={{
              ...glass,
              position: 'absolute',
              width: cutW,
              left: clampX(cutS.x, cutW) - cutW / 2,
              top: cutS.y + 120,
              opacity: cutP * fadeOut(frame, plan.cierre + 10),
              transform: `translateY(${(1 - cutP) * 18}px)`,
              border: '2px solid rgba(239,68,68,0.75)',
              borderRadius: 24,
              padding: '18px 26px',
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <Barrier size={58} />
            <div>
              <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 28, letterSpacing: '0.1em', color: '#F59E0B' }}>OBRA SAT</div>
              <div style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 30 }}>Calle cortada temporalmente</div>
            </div>
          </div>
        )}

        {/* Etiqueta del hotel */}
        {frame >= plan.hotelAt && frame < plan.cierre + 10 && (
          <div
            style={{
              ...glass,
              position: 'absolute',
              left: Math.min(hotS.x + 34, SCREEN.w - L.right - 230),
              top: hotS.y - 150,
              opacity: hotP * fadeOut(frame, plan.cierre + 10),
              transform: `translateY(${(1 - hotP) * 14}px)`,
              border: `2px solid rgba(255,46,147,0.7)`,
              borderRadius: 22,
              padding: '14px 20px',
            }}
          >
            <div style={{ fontFamily: FONT.display, fontWeight: 700, fontSize: 28, letterSpacing: '0.06em' }}>HOTEL GEA</div>
            <div style={{ fontFamily: FONT.body, fontWeight: 700, fontSize: 28, color: 'rgba(255,255,255,0.8)' }}>Asunción 345</div>
          </div>
        )}

        {/* Cierre */}
        <div style={{ position: 'absolute', left: L.left, right: L.right, top: 690, display: 'flex', justifyContent: 'center' }}>
          <NeonLogo start={plan.cierre + 4} width={500} tagline="ASUNCIÓN 345 · TUCUMÁN" />
        </div>

        <Subtitles cues={plan.cues} tm={tm} layout={L} />
        <Grain />
        <GuideStamp tm={tm} />

        <Audio src={staticFile(VOZ_SAT)} />
        <Audio src={staticFile('musica-chill.mp3')} volume={musicVol} />
      </AbsoluteFill>
    </FontGate>
  );
};

export { FPS };
