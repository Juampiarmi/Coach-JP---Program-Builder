import React from 'react';
import { AbsoluteFill, Easing, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { GEA, LOGO_PATHS, LOGO_VIEWBOX } from '../brand';
import { enter } from './Stickers';

/**
 * Fondo de branding puro / arquitectónico (estándar "variedad de fondos", ver CLAUDE.md):
 *  1. textura de marca: pizarra, mármol negro mate o mármol con acento borgoña (`npm run fondos`);
 *  2. líneas geométricas limpias de 2 px (arco, marco o retícula), con un solo tramo en rosa;
 *  3. isotipo GEA en relieve sutil (bajorrelieve: luz arriba-izquierda, sombra abajo-derecha).
 * En video las tres capas derivan en paralaje lento y las líneas se dibujan al entrar; en una placa quedan quietas.
 * El micro-grano va encima, desde la composición.
 */
export type Textura = 'pizarra' | 'marmol' | 'borgona';
export type Lineas = 'arco' | 'marco' | 'reticula' | 'horizontales' | 'ninguna';
export type FondoMarcaSpec = {
  textura: Textura;
  lineas: Lineas;
  /** dónde apoya el isotipo en relieve (fracciones del cuadro) y su ancho */
  iso?: { x: number; y: number; width: number; rotate?: number } | false;
};

const TEX: Record<Textura, string> = {
  pizarra: 'fondo-gea-pizarra.png',
  marmol: 'fondos/marmol-negro.png',
  borgona: 'fondos/marmol-borgona.png',
};

const LINE = 'rgba(255,255,255,0.13)';
const ACCENT = 'rgba(255,46,147,0.55)';

/** Trazados de 2 px en un lienzo de 1080 × h. */
const trazos = (kind: Lineas, h: number): { d: string; accent?: boolean }[] => {
  const m = h * 0.5;
  switch (kind) {
    case 'arco':
      return [
        { d: `M150 0V${h}M930 0V${h}` },
        { d: `M250 ${h}V${m - 120}a290 290 0 0 1 580 0V${h}` },
        { d: `M286 ${h}V${m - 114}a254 254 0 0 1 508 0V${h}` },
        { d: `M0 ${h - 170}H1080` },
        { d: `M540 ${m - 410}v-150`, accent: true },
      ];
    case 'marco':
      return [
        { d: `M60 200V60H200M880 60H1020V200M1020 ${h - 200}V${h - 60}H880M200 ${h - 60}H60V${h - 200}` },
        { d: `M110 110H970V${h - 110}H110Z` },
        { d: `M110 ${Math.round(h * 0.62)}H970` },
        { d: `M110 ${Math.round(h * 0.62)}H330`, accent: true },
      ];
    case 'ninguna':
      return [];
    case 'horizontales':
      return [
        { d: `M0 ${Math.round(h * 0.14)}H1080M0 ${Math.round(h * 0.6)}H1080` },
      ];
    case 'reticula':
      return [
        { d: `M360 0V${h}M720 0V${h}` },
        { d: `M0 ${Math.round(h * 0.3)}H1080M0 ${Math.round(h * 0.7)}H1080` },
        { d: `M360 ${Math.round(h * 0.3)}L720 ${Math.round(h * 0.7)}` },
        { d: `M720 ${Math.round(h * 0.3)}V${Math.round(h * 0.3) - 160}`, accent: true },
      ];
  }
};

export const IsoRelieve: React.FC<{ width: number }> = ({ width }) => {
  const h = (width * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;
  return (
    <svg
      width={width}
      height={h}
      viewBox={`${LOGO_VIEWBOX.x} ${LOGO_VIEWBOX.y} ${LOGO_VIEWBOX.w} ${LOGO_VIEWBOX.h}`}
      style={{
        overflow: 'visible',
        // bajorrelieve: canto iluminado arriba-izquierda y sombra corta abajo-derecha (radios chicos, sin halo)
        filter: 'drop-shadow(-2px -2px 0 rgba(255,255,255,0.07)) drop-shadow(3px 3px 2px rgba(0,0,0,0.85))',
      }}
    >
      {LOGO_PATHS.map((p, i) => (
        <path key={i} d={p.d} fillRule={p.rule} fill="rgba(30,22,28,0.9)" />
      ))}
    </svg>
  );
};

export const FondoMarca: React.FC<{ spec: FondoMarcaSpec; still?: boolean; drawFrom?: number }> = ({ spec, still, drawFrom = 0 }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, height } = useVideoConfig();
  const k = still ? 0 : Easing.inOut(Easing.sin)(frame / Math.max(1, durationInFrames - 1));
  const draw = (d: number) =>
    still ? {} : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - enter(frame - drawFrom - d, fps, 34) };
  const iso = spec.iso === undefined ? { x: 0.08, y: 0.5, width: 980, rotate: -6 } : spec.iso;
  return (
    <AbsoluteFill style={{ background: GEA.night, overflow: 'hidden' }}>
      <Img
        src={staticFile(TEX[spec.textura])}
        style={{ position: 'absolute', left: -60 - 30 * k, top: -110 - 80 * k, width: 1200, height: 2140, objectFit: 'cover' }}
      />
      <svg
        width={1080}
        height={height + 120}
        viewBox={`0 0 1080 ${height + 120}`}
        style={{ position: 'absolute', left: 0, top: -60 - 60 * k }}
        fill="none"
        strokeWidth={2}
      >
        {trazos(spec.lineas, height + 120).map((t, i) => (
          <path key={i} d={t.d} stroke={t.accent ? ACCENT : LINE} {...draw(i * 4)} />
        ))}
      </svg>
      {iso && (
        <div
          style={{
            position: 'absolute',
            left: iso.x * 1080 + 26 * k,
            top: iso.y * height + 120 * k,
            transform: `rotate(${iso.rotate ?? 0}deg)`,
          }}
        >
          <IsoRelieve width={iso.width} />
        </div>
      )}
    </AbsoluteFill>
  );
};
