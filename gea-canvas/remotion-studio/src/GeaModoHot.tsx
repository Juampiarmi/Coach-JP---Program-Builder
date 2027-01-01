import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LAYOUTS, MUSICA } from './brand';
import { Grain } from './components/Shot';
import { enter, LogoMark } from './components/Stickers';
import { Rich } from './components/Placa';
import { FontGate } from './components/FontGate';
import { Identificador } from './components/Identificador';
import { Foto, HOT_CARRUSEL, HOT_HISTORIAS, HOT_REEL } from './guion/modoHot';
import { HOT2_CARRUSEL, HOT2_HISTORIAS } from './guion/modoHot2';
import { PICARON } from './guion/carruselPicaron';
import { FondoMarca } from './components/FondoMarca';
import { FIN_HISTORIAS } from './guion/finDeAno';

const CARRUSELES = { ...HOT_CARRUSEL, ...HOT2_CARRUSEL, ...PICARON };
const HISTORIAS = { ...HOT_HISTORIAS, ...HOT2_HISTORIAS, ...FIN_HISTORIAS };

/**
 * Modo hot · Reel corto (12 s, sin voz). Fotos reales con grading nocturno pesado (`npm run grading:hot`),
 * cortes secos en los golpes y zoom lento sostenido en cada toma. Tres frases grandes, abajo a la izquierda.
 * Cierra sobre la cama azul apagándose, con el isotipo y el identificador.
 */
export const FAM = "'Manrope', sans-serif";

/** Foto tratada a pantalla completa. En video, zoom lento lineal de z[0] a z[1] (la foto puede moverse; el texto no). */
export const FotoHot: React.FC<{ foto: Foto; z?: readonly [number, number]; from?: number; to?: number; dim?: number }> = ({ foto, z, from = 0, to = 1, dim = 0 }) => {
  const frame = useCurrentFrame();
  const s = z ? interpolate(frame, [from, to], [z[0], z[1]], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : foto.zoom ?? 1;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img
        src={staticFile(`fondos/${foto.src}`)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: foto.position ?? '50% 50%', transform: `scale(${s.toFixed(5)})`, transformOrigin: foto.origin ?? 'center', filter: dim ? `brightness(${(1 - dim).toFixed(3)})` : undefined }}
      />
    </AbsoluteFill>
  );
};

export const Velo: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.75 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(9,9,11,${top}) 0%, rgba(9,9,11,0) 26%, rgba(9,9,11,0) 46%, rgba(9,9,11,${bottom * 0.7}) 72%, rgba(9,9,11,${bottom}) 100%)`,
    }}
  />
);

export const GeaModoHot: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const C = HOT_REEL.cierre;
  const apaga = interpolate(frame, [C, C + 24], [0, 0.62], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const logoOut = interpolate(frame, [C - 6, C], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {HOT_REEL.tomas.map((t) => (
          <Sequence key={t.from} from={t.from} durationInFrames={t.to - t.from} layout="none">
            <FotoHot foto={t.foto} z={t.z} from={t.from} to={t.to} dim={t.to === F ? apaga : 0} />
          </Sequence>
        ))}
        <Velo />
        {logoOut > 0 && (
          <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right, display: 'flex', justifyContent: 'center', opacity: logoOut }}>
            <LogoMark width={140} />
          </div>
        )}
        {HOT_REEL.frases.map((f) => (
          <div key={f.from} style={{ position: 'absolute', left: L.left, right: L.right, bottom: L.bottom + 110 }}>
            <Frase lines={f.lines} from={f.from} to={f.to} />
          </div>
        ))}
        <Cierre start={C} />
        <Grain />
        <Audio src={staticFile(MUSICA)} volume={(f) => Math.min(1, f / 8, (F - 1 - f) / 24)} />
      </AbsoluteFill>
    </FontGate>
  );
};

export const Frase: React.FC<{ lines: readonly { t: string; at: number; size?: number }[]; from: number; to: number; num?: string; size?: number }> = ({ lines, from, to, num, size = 80 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame > to) return null;
  const out = interpolate(frame, [to - 5, to], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const w = interpolate(frame - from, [0, 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }) * (1 - out);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 26 }}>
        <div style={{ width: 72, height: 3, background: GEA.neon, transformOrigin: 'left center', transform: w >= 1 ? 'none' : `scaleX(${w.toFixed(4)})` }} />
        {num && <div style={{ opacity: w, fontFamily: FAM, fontWeight: 800, fontSize: 40, letterSpacing: '0.14em', color: GEA.neon }}>{num}</div>}
      </div>
      {lines.map((l) => {
        const p = enter(frame - l.at, fps, 14);
        const y = Math.round((1 - p + out) * 112);
        return (
          <div key={l.t} style={{ overflow: 'hidden', padding: '6px 12px', margin: '-6px -12px' }}>
            <div style={{ visibility: p > 0 ? 'visible' : 'hidden', transform: y === 0 ? 'none' : `translate3d(0, ${y}%, 0)`, fontFamily: FAM, fontWeight: 800, fontSize: l.size ?? size, lineHeight: 1.08, letterSpacing: '-0.01em', color: '#fff', textShadow: '0 2px 22px rgba(0,0,0,0.85)', whiteSpace: 'nowrap' }}>
              <Rich text={l.t} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Cierre: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enter(frame - start - 6, fps, 20);
  if (p <= 0) return null;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', paddingBottom: 60, paddingRight: 40 }}>
      <div style={{ opacity: p, transform: p >= 1 ? 'none' : `translate3d(0, ${Math.round((1 - p) * 16)}px, 0)` }}>
        <LogoMark width={380} />
      </div>
      <div style={{ height: 64 }} />
      <Identificador rows={[[{ text: 'Abierto 24 hs', at: start + 16 }, { text: '365 días', at: start + 21 }]]} align="center" />
    </AbsoluteFill>
  );
};

/* ───────────────────────── estáticas: carrusel 1080×1350 e historias 1080×1920 ───────────────────────── */

const Titulo: React.FC<{ text: string; size: number }> = ({ text, size }) => (
  <div style={{ fontFamily: FAM, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.01em', color: '#fff', textShadow: '0 2px 22px rgba(0,0,0,0.8)' }}>
    {text.split('\n').map((l, i) => (
      <div key={i}>
        <Rich text={l} />
      </div>
    ))}
  </div>
);

const Barra = () => <div style={{ width: 72, height: 3, background: GEA.neon, marginBottom: 28 }} />;

export const GeaHotPlaca: React.FC<{ id: string }> = ({ id }) => {
  const s = CARRUSELES[id];
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {s.marca ? <FondoMarca spec={s.marca} still /> : s.foto && <FotoHot foto={s.foto} />}
        {!s.marca && (s.place === 'arriba' ? <Velo top={0.9} bottom={0.3} /> : <Velo top={s.logo ? 0.5 : 0.2} bottom={0.88} />)}
        {s.logo === 'hero' && (
          <div style={{ position: 'absolute', top: 260, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
            <LogoMark width={340} />
          </div>
        )}
        {s.logo === true && (
          <div style={{ position: 'absolute', top: 80, left: 80 }}>
            <LogoMark width={130} />
          </div>
        )}
        <div style={s.place === 'arriba' ? { position: 'absolute', left: 80, right: 80, top: 80 } : { position: 'absolute', left: 80, right: 80, bottom: 80 }}>
          <Barra />
          <Titulo text={s.title} size={s.size ?? 82} />
          {s.body && <div style={{ marginTop: 26, whiteSpace: 'pre-line', fontFamily: FAM, fontWeight: 500, fontSize: 36, lineHeight: 1.35, color: 'rgba(255,255,255,0.74)' }}>{s.body}</div>}
          {s.open && (
            <div style={{ marginTop: 40 }}>
              <Identificador rows={[[{ text: 'Abierto 24 hs' }, { text: s.dias ?? '365 días' }], ...(s.extra ? [[{ text: s.extra }]] : [])]} />
            </div>
          )}
        </div>
        <Grain />
      </AbsoluteFill>
    </FontGate>
  );
};

export const GeaHotHistoria: React.FC<{ id: string }> = ({ id }) => {
  const s = HISTORIAS[id];
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        <FotoHot foto={s.foto} />
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.82) 0%, rgba(9,9,11,0.55) 30%, rgba(9,9,11,0) 46%, rgba(9,9,11,0) 70%, rgba(9,9,11,0.7) 100%)' }} />
        {s.place === 'abajo' && (
          <div style={{ position: 'absolute', top: 220, left: 80 }}>
            <LogoMark width={120} />
          </div>
        )}
        <div style={s.place === 'abajo' ? { position: 'absolute', bottom: 430, left: 80, right: 120 } : { position: 'absolute', top: 220, left: 80, right: 120 }}>
          {s.place !== 'abajo' && (
            <>
              <LogoMark width={120} />
              <div style={{ height: 56 }} />
            </>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: FAM, fontWeight: 800, fontSize: 32, letterSpacing: '0.14em', textTransform: 'uppercase', color: GEA.neon, marginBottom: 26 }}>
            {s.kicker}
          </div>
          <Titulo text={s.title} size={96} />
          {s.body && <div style={{ marginTop: 26, fontFamily: FAM, fontWeight: 500, fontSize: 38, lineHeight: 1.35, color: 'rgba(255,255,255,0.76)' }}>{s.body}</div>}
          {s.horarios && (
            <div style={{ marginTop: 44 }}>
              {s.horarios.map((h, i) => (
                <div key={h.label} style={{ padding: '22px 0', borderTop: i === 0 ? '2px solid rgba(255,255,255,0.32)' : 'none', borderBottom: '2px solid rgba(255,255,255,0.32)' }}>
                  <div style={{ fontFamily: FAM, fontWeight: 800, fontSize: 32, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)' }}>{h.label}</div>
                  <div style={{ marginTop: 6, fontFamily: FAM, fontWeight: 800, fontSize: 56, lineHeight: 1.1, color: '#fff', textShadow: '0 2px 18px rgba(0,0,0,0.8)' }}>
                    <Rich text={h.value} />
                  </div>
                </div>
              ))}
            </div>
          )}
          {s.open === 'arriba' && (
            <div style={{ marginTop: 40 }}>
              <Identificador rows={[[{ text: 'Abierto 24 hs' }, { text: '365 días' }]]} />
            </div>
          )}
        </div>
        {(s.open === undefined || s.open === 'abajo' || s.firma) && (
          <div style={{ position: 'absolute', left: 80, bottom: 320 }}>
            {s.firma ? (
              <Identificador rows={[s.firma.split(' · ').map((text) => ({ text }))]} abierto={false} />
            ) : (
              <Identificador rows={[[{ text: 'Abierto 24 hs' }, { text: '365 días' }]]} />
            )}
          </div>
        )}
        <Grain />
      </AbsoluteFill>
    </FontGate>
  );
};
