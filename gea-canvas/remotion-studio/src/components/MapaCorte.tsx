/**
 * Mapa vectorial de la zona del hotel (redibujado del croquis original, sin textos sucios de captura).
 * Coordenadas "de mapa" = píxeles del croquis original (622×621). La cámara convierte a pantalla.
 *
 * Calles (sentido de circulación del croquis):
 *   San Juan → este · Don Bosco → oeste · Asunción ↑ norte · San Miguel ↓ sur
 *   Paso de los Andes ↑ norte · Lucas Córdoba ↓ sur
 * Corte SAT: esquina Asunción y Don Bosco. Hotel GEA: Asunción 345 (vereda este).
 * Camino alternativo: Don Bosco al oeste → Paso de los Andes al norte → San Juan al este →
 * Asunción al sur (ingreso en contramano, con precaución) hasta la cochera.
 */
import React from 'react';
import { GEA, FONT, LOGO_PATHS, LOGO_VIEWBOX } from '../brand';

export type Cam = { fx: number; fy: number; k: number };
export const SCREEN = { w: 1080, h: 1920, cx: 540, cy: 900 };

export const toScreen = (cam: Cam, x: number, y: number) => ({
  x: (x - cam.fx) * cam.k + SCREEN.cx,
  y: (y - cam.fy) * cam.k + SCREEN.cy,
});

type Street = { at: number; name?: string; dir?: 1 | -1; main?: boolean };
// dir: +1 = hacia x/y crecientes (este / sur), -1 = decrecientes (oeste / norte)
const VERT: Street[] = [
  { at: -120 },
  { at: 58, name: 'PASO DE LOS ANDES', dir: -1, main: true },
  { at: 245, name: 'SAN MIGUEL', dir: 1 },
  { at: 397, name: 'ASUNCIÓN', dir: -1, main: true },
  { at: 570, name: 'LUCAS CÓRDOBA', dir: 1 },
  { at: 745 },
];
const HORIZ: Street[] = [
  { at: -380 },
  { at: -190 },
  { at: 30 },
  { at: 192, name: 'SAN JUAN', dir: 1, main: true },
  { at: 411, name: 'DON BOSCO', dir: -1, main: true },
  { at: 609 },
  { at: 800 },
  { at: 1000 },
];
const SW = 30; // ancho de calle en unidades de mapa
const X0 = -400;
const X1 = 1000;
const Y0 = -600;
const Y1 = 1300;

export const POI = {
  corte: { x: 397, y: 411 },
  hotel: { x: 434, y: 318 },
  inicio: { x: 372, y: 411 },
};

/** Recorrido alternativo (tramo verde) y tramo final en contramano (ámbar punteado). */
export const RUTA: [number, number][] = [
  [372, 411],
  [58, 411],
  [58, 192],
  [397, 192],
  [397, 252],
];
export const CONTRA: [number, number][] = [
  [397, 252],
  [397, 318],
  [418, 318],
];

const segLen = (pts: [number, number][]) => {
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  return { lens, total: lens.reduce((a, b) => a + b, 0) };
};

/** Punto y ángulo a una distancia `d` sobre la polilínea. */
export const pointAt = (pts: [number, number][], d: number) => {
  const { lens } = segLen(pts);
  let rest = d;
  for (let i = 0; i < lens.length; i++) {
    if (rest <= lens[i] || i === lens.length - 1) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const t = Math.max(0, Math.min(1, rest / lens[i]));
      return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, ang: (Math.atan2(by - ay, bx - ax) * 180) / Math.PI };
    }
    rest -= lens[i];
  }
  return { x: pts[0][0], y: pts[0][1], ang: 0 };
};

/** Sub-polilínea desde el inicio hasta la distancia `d`. */
const partial = (pts: [number, number][], d: number): [number, number][] => {
  const { lens } = segLen(pts);
  const out: [number, number][] = [pts[0]];
  let rest = d;
  for (let i = 0; i < lens.length; i++) {
    if (rest >= lens[i]) {
      out.push(pts[i + 1]);
      rest -= lens[i];
    } else {
      const p = pointAt(pts, d);
      out.push([p.x, p.y]);
      break;
    }
  }
  return out;
};

const poly = (pts: [number, number][]) => pts.map((p) => p.join(',')).join(' ');

export const MapaCorte: React.FC<{
  cam: Cam;
  frame: number;
  cut: number; // 0–1 aparición del corte
  hotel: number; // 0–1 realce del hotel
  route: number; // 0–1 dibujo del recorrido verde
  contra: number; // 0–1 dibujo del tramo en contramano
}> = ({ cam, frame, cut, hotel, route, contra }) => {
  const vw = SCREEN.w / cam.k;
  const vh = SCREEN.h / cam.k;
  const vx = cam.fx - SCREEN.cx / cam.k;
  const vy = cam.fy - SCREEN.cy / cam.k;

  // manzanas = celdas entre calles
  const xs = [X0, ...VERT.map((v) => v.at), X1];
  const ys = [Y0, ...HORIZ.map((h) => h.at), Y1];
  const blocks: React.ReactNode[] = [];
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ys.length - 1; j++) {
      const x = xs[i] + SW / 2;
      const y = ys[j] + SW / 2;
      const w = xs[i + 1] - xs[i] - SW;
      const h = ys[j + 1] - ys[j] - SW;
      blocks.push(<rect key={`${i}-${j}`} x={x} y={y} width={w} height={h} rx={7} fill="#121218" />);
    }

  // flechas de sentido de circulación (marcas tenues sobre la calzada)
  const chevrons: React.ReactNode[] = [];
  VERT.filter((v) => v.dir).forEach((v) => {
    for (let y = -150; y < 900; y += 120) {
      const yy = y + 60;
      chevrons.push(
        <path key={`v${v.at}-${y}`} d={`M ${v.at - 5} ${yy - 4 * v.dir!} L ${v.at} ${yy + 4 * v.dir!} L ${v.at + 5} ${yy - 4 * v.dir!}`} />,
      );
    }
  });
  HORIZ.filter((h) => h.dir).forEach((h) => {
    for (let x = -100; x < 800; x += 120) {
      const xx = x + 30;
      chevrons.push(
        <path key={`h${h.at}-${x}`} d={`M ${xx - 4 * h.dir!} ${h.at - 5} L ${xx + 4 * h.dir!} ${h.at} L ${xx - 4 * h.dir!} ${h.at + 5}`} />,
      );
    }
  });

  const { total } = segLen(RUTA);
  const drawn = route * total;
  const routePts = partial(RUTA, Math.max(0.01, drawn));
  const { total: totalC } = segLen(CONTRA);
  const contraPts = partial(CONTRA, Math.max(0.01, contra * totalC));

  // flechas verdes que avanzan sobre el tramo ya dibujado
  const arrows: React.ReactNode[] = [];
  if (route > 0.02) {
    const phase = (frame * 2.2) % 46;
    for (let d = phase; d < drawn - 8; d += 46) {
      const p = pointAt(RUTA, d);
      arrows.push(
        <path key={d} d="M -5 -5 L 4 0 L -5 5" transform={`translate(${p.x} ${p.y}) rotate(${p.ang})`} stroke="#0B3B2C" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />,
      );
    }
  }

  const label = (text: string, x: number, y: number, rot = 0, strong = false) => (
    <text
      x={x}
      y={y}
      transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}
      textAnchor="middle"
      dominantBaseline="middle"
      style={{ fontFamily: FONT.body, fontWeight: 800, fontSize: 17.5, letterSpacing: 2.2 }}
      fill={strong ? 'rgba(255,255,255,0.82)' : 'rgba(255,255,255,0.5)'}
    >
      {text}
    </text>
  );

  const pulse = (frame % 36) / 36;
  const logoW = 15;
  const logoH = (logoW * LOGO_VIEWBOX.h) / LOGO_VIEWBOX.w;

  return (
    <svg width={SCREEN.w} height={SCREEN.h} viewBox={`${vx} ${vy} ${vw} ${vh}`} style={{ position: 'absolute', inset: 0 }}>
      {/* calzada */}
      <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#24242E" />
      {/* arterias principales con más contraste */}
      {VERT.filter((v) => v.main).map((v) => (
        <rect key={v.at} x={v.at - SW / 2} y={Y0} width={SW} height={Y1 - Y0} fill="#383846" />
      ))}
      {HORIZ.filter((h) => h.main).map((h) => (
        <rect key={h.at} x={X0} y={h.at - SW / 2} width={X1 - X0} height={SW} fill="#383846" />
      ))}
      {blocks}
      <g stroke="rgba(255,255,255,0.28)" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {chevrons}
      </g>

      {/* nombres de calles (al costado de la calzada, para no chocar con el recorrido) */}
      {label('SAN JUAN', 150, 192 - 28, 0, true)}
      {label('SAN JUAN', 484, 192 - 28, 0, true)}
      {label('DON BOSCO', 484, 411 + 30, 0, true)}
      {label('ASUNCIÓN', 397 - 30, 262, -90, true)}
      {label('SAN MIGUEL', 245 - 28, 300, -90)}
      {label('PASO DE LOS ANDES', 58 - 30, 515, -90, true)}
      {label('LUCAS CÓRDOBA', 570 + 30, 300, 90)}

      {/* corte SAT */}
      {cut > 0 && (
        <g opacity={cut}>
          <rect x={397 - SW / 2} y={411 - SW / 2} width={SW} height={SW} fill="rgba(239,68,68,0.28)" />
          {[0, 0.5].map((o) => {
            const ph = (pulse + o) % 1;
            return <circle key={o} cx={397} cy={411} r={12 + ph * 34} fill="none" stroke="#EF4444" strokeWidth={3} opacity={(1 - ph) * 0.8} />;
          })}
          <g stroke="#EF4444" strokeWidth={6} strokeLinecap="round">
            <path d="M 386 400 L 408 422 M 408 400 L 386 422" />
          </g>
        </g>
      )}

      {/* recorrido alternativo */}
      {route > 0 && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={poly(routePts)} stroke="#09090B" strokeWidth={17} />
          <polyline points={poly(routePts)} stroke={GEA.ok} strokeWidth={11} />
          {arrows}
          <circle cx={RUTA[0][0]} cy={RUTA[0][1]} r={8} fill={GEA.ok} stroke="#09090B" strokeWidth={3} />
        </g>
      )}
      {contra > 0 && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={poly(contraPts)} stroke="#09090B" strokeWidth={15} />
          <polyline points={poly(contraPts)} stroke="#F59E0B" strokeWidth={8} strokeDasharray="12 10" strokeDashoffset={-frame * 0.8} />
        </g>
      )}

      {/* pin Hotel GEA */}
      <g transform={`translate(${POI.hotel.x} ${POI.hotel.y})`}>
        {hotel > 0 &&
          [0, 0.5].map((o) => {
            const ph = (pulse + o) % 1;
            return <circle key={o} r={12 + ph * 30} fill="none" stroke={GEA.neon} strokeWidth={3} opacity={(1 - ph) * 0.7 * hotel} />;
          })}
        <g transform={`scale(${1 + 0.25 * hotel})`}>
          <path d="M 0 0 C -4 -10 -16 -16 -16 -29 A 16 16 0 1 1 16 -29 C 16 -16 4 -10 0 0 Z" fill={GEA.neon} stroke="#09090B" strokeWidth={3} />
          <g transform={`translate(${-logoW / 2} ${-29 - logoH / 2}) scale(${logoW / LOGO_VIEWBOX.w}) translate(${-LOGO_VIEWBOX.x} ${-LOGO_VIEWBOX.y})`}>
            {LOGO_PATHS.map((p, i) => (
              <path key={i} d={p.d} fillRule={p.rule} fill="#fff" />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
};
