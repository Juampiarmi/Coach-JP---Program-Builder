import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS, MUSICA } from './brand';
import { Grain } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { Rich } from './components/Placa';
import { FontGate } from './components/FontGate';
import { FondoMarca } from './components/FondoMarca';
import { Identificador } from './components/Identificador';

/**
 * Tanda creativa · "Modo noche" (12 s, sin voz, 100 % branding): reemplazo del Día 1 (lunes 21).
 * Un checklist que se tilda en los golpes de musica-lounge-rnb (80 BPM: tiempo = 22.5 frames).
 * Cada ítem entra en un tiempo y se tilda en el siguiente; el remate y el identificador cierran sobre el mismo mármol.
 */
export const MODO_NOCHE = { duration: 360 } as const;

const ITEMS = [
  { text: 'Avisar que llegás tarde.', at: 56 },
  { text: 'Elegir la playlist.', at: 101 },
  { text: 'Pedir algo frío al llegar.', at: 146 },
  { text: 'Dos horas, como mínimo.', at: 191 },
];
const BEAT = 22.5;
const REMATE = 248;
const FIRMA = 292;
const FAM = "'Manrope', sans-serif";

export const GeaModoNoche: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const head = enter(frame - 4, fps);
  const headY = Math.round((1 - head) * 110);
  const line = interpolate(frame, [2, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const shadow = '0 2px 16px rgba(0,0,0,0.6)';
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        <FondoMarca spec={{ textura: 'marmol', lineas: 'reticula', iso: { x: 0.34, y: 0.62, width: 760, rotate: 8 } }} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.5), rgba(9,9,11,0.15) 40%, rgba(9,9,11,0.55))' }} />

        <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center' }}>
          <LogoMark width={150} />
        </div>

        <div style={{ position: 'absolute', top: 470, left: L.left, right: L.right }}>
          <div style={{ width: 140, height: 3, background: GEA.neon, marginBottom: 26, transformOrigin: 'left center', transform: line >= 1 ? 'none' : `scaleX(${line.toFixed(4)})` }} />
          <div style={{ overflow: 'hidden', padding: '8px 10px', margin: '-8px -10px' }}>
            <div style={{ transform: headY === 0 ? 'none' : `translate3d(0, ${headY}%, 0)`, fontFamily: FAM, fontWeight: 800, fontSize: 36, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#fff', textShadow: shadow }}>
              <span style={{ color: GEA.neon }}>Lunes 21</span> · Modo noche
            </div>
          </div>
          <div style={{ height: 18 }} />
          <div style={{ overflow: 'hidden', padding: '8px 10px', margin: '-8px -10px' }}>
            <div style={{ transform: headY === 0 ? 'none' : `translate3d(0, ${Math.round((1 - enter(frame - 8, fps)) * 110)}%, 0)`, fontFamily: FAM, fontWeight: 800, fontSize: 96, lineHeight: 1.02, letterSpacing: '-0.015em', color: '#fff', textShadow: shadow }}>
              Antes de salir:
            </div>
          </div>

          <div style={{ marginTop: 70, display: 'flex', flexDirection: 'column', gap: 44 }}>
            {ITEMS.map((it) => (
              <Item key={it.text} text={it.text} at={it.at} check={Math.round(it.at + BEAT)} />
            ))}
          </div>

          <Remate start={REMATE} />
        </div>

        <div style={{ position: 'absolute', left: L.left, right: L.right, bottom: L.bottom + 40, display: 'flex', justifyContent: 'center' }}>
          <Identificador rows={[[{ text: 'Abierto 24 hs', at: FIRMA }, { text: '365 días', at: FIRMA + 5 }]]} align="center" />
        </div>

        <Grain />
        <Audio src={staticFile(MUSICA)} volume={(f) => Math.min(1, f / 12, (F - 1 - f) / 24)} />
      </AbsoluteFill>
    </FontGate>
  );
};

/** Fila del checklist: casilla cuadrada de 2 px (sin redondeo) que se llena de rosa y dibuja el tilde en el golpe. */
const Item: React.FC<{ text: string; at: number; check: number }> = ({ text, at, check }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - at, fps);
  const c = enter(frame - check, fps, 12);
  const y = Math.round((1 - p) * 110);
  const tick = interpolate(frame, [check, check + 8], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ overflow: 'hidden', padding: '8px 10px', margin: '-8px -10px' }}>
      <div style={{ transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)`, display: 'flex', alignItems: 'center', gap: 28 }}>
        <svg width={48} height={48} viewBox="0 0 48 48" style={{ flex: 'none' }}>
          <rect x={2} y={2} width={44} height={44} fill={c > 0 ? GEA.neon : 'rgba(9,9,11,0.55)'} fillOpacity={c > 0 ? c : 1} stroke={c > 0.5 ? GEA.neon : '#fff'} strokeWidth={2.5} />
          {frame >= check && (
            <path d="M12 25l8 8 16-17" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={tick} />
          )}
        </svg>
        <div style={{ fontFamily: FAM, fontWeight: c >= 1 ? 800 : 500, fontSize: 58, lineHeight: 1.15, color: c >= 1 ? '#fff' : 'rgba(255,255,255,0.82)', textShadow: '0 2px 16px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>
          {text}
        </div>
      </div>
    </div>
  );
};

const Remate: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - start, fps);
  if (p <= 0) return null;
  const y = Math.round((1 - p) * 110);
  return (
    <div style={{ marginTop: 96 }}>
      <div style={{ overflow: 'hidden', padding: '8px 10px', margin: '-8px -10px' }}>
        <div style={{ transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)`, fontFamily: FAM, fontWeight: 800, fontSize: 64, lineHeight: 1.1, color: '#fff', textShadow: '0 2px 16px rgba(0,0,0,0.6)' }}>
          <Rich text="Del resto nos ocupamos **nosotros.**" />
        </div>
      </div>
    </div>
  );
};
