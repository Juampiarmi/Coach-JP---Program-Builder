import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GEA } from './brand';
import { FontGate } from './components/FontGate';
import { FondoMarca } from './components/FondoMarca';
import { Identificador } from './components/Identificador';
import { Rich, SAFE } from './components/Placa';
import { Grain, NightGrade } from './components/Shot';
import { LogoMark } from './components/Stickers';
import { DICCIONARIO } from './guion/tandaCreativa';

/**
 * Historia "Diccionario GEA" (1080×1920): una entrada tipo diccionario, sin tarjeta, apoyada directo sobre el fondo.
 * Palabra en 800 grande, fonética y categoría en 500 gris, divisoria de 2 px, definición en 500 con el remate en rosa.
 */
export const GeaDiccionario: React.FC<{ id: string }> = ({ id }) => {
  const e = DICCIONARIO[id];
  const S = SAFE.story;
  const W500 = { fontFamily: "'Manrope', sans-serif", fontWeight: 500 } as const;
  const W800 = { fontFamily: "'Manrope', sans-serif", fontWeight: 800 } as const;
  const shadow = '0 2px 18px rgba(0,0,0,0.7)';
  return (
    <FontGate>
      <AbsoluteFill style={{ backgroundColor: GEA.night }}>
        {e.bg.kind === 'marca' ? (
          <FondoMarca spec={e.bg.spec} still />
        ) : (
          <>
            <Img src={staticFile(e.bg.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: e.bg.position ?? 'center', transform: e.bg.zoom ? `scale(${e.bg.zoom})` : undefined, transformOrigin: '30% 0%' }} />
            <NightGrade />
          </>
        )}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(9,9,11,0.35), rgba(9,9,11,0) 35%, rgba(9,9,11,0) 55%, rgba(9,9,11,0.6))' }} />

        <div style={{ position: 'absolute', top: S.top, left: S.left, right: S.right, display: 'flex', justifyContent: 'center' }}>
          <LogoMark width={150} />
        </div>

        <div style={{ position: 'absolute', left: S.left, right: S.right, top: 440, color: '#fff', textShadow: shadow }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, ...W800, fontSize: 34, letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            <span style={{ width: 36, height: 2, background: GEA.neon }} />
            Diccionario GEA
          </div>
          <div style={{ ...W800, fontSize: 150, lineHeight: 1, letterSpacing: '-0.025em', marginTop: 48 }}>{e.palabra}</div>
          <div style={{ ...W500, fontSize: 38, color: 'rgba(255,255,255,0.66)', marginTop: 22 }}>
            {e.fonetica}&nbsp;&nbsp;·&nbsp;&nbsp;<i>{e.tipo}</i>
          </div>
          <div style={{ height: 2, background: 'rgba(255,255,255,0.32)', margin: '44px 0 40px' }} />
          <div style={{ ...W500, fontSize: 56, lineHeight: 1.25 }}>
            <Rich text={e.definicion} />
          </div>
          {e.ejemplo && <div style={{ ...W500, fontSize: 40, lineHeight: 1.3, color: 'rgba(255,255,255,0.7)', marginTop: 36, fontStyle: 'italic' }}>{e.ejemplo}</div>}
        </div>

        {e.abierto && (
          <div style={{ position: 'absolute', left: S.left, right: S.right, bottom: S.bottom + 40 }}>
            <Identificador rows={[[{ text: 'Abierto 24 hs' }, { text: '365 días' }]]} />
          </div>
        )}
        <Grain opacity={0.08} />
      </AbsoluteFill>
    </FontGate>
  );
};
