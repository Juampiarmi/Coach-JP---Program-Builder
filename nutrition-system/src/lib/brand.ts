import { NUTRIRCE_LOGO } from './nutrirceLogo';
/** Isotipo Coach JP: escudo táctico oro con rayo negro (viewBox 0 0 100 120). */
export const SHIELD_OUTER =
  'M50 3 L91 16 Q95 17.5 95 22 L95 57 C95 86 75 105 50 117 C25 105 5 86 5 57 L5 22 Q5 17.5 9 16 Z';
export const SHIELD_INNER =
  'M50 12 L85 23 L85 57 C85 80 69 96 50 106 C31 96 15 80 15 57 L15 23 Z';
export const SHIELD_BOLT = 'M57 25 L31 66 L47 66 L41 97 L70 51 L53 51 L61 25 Z';

export const BRAND = {
  handle: '@coachjp.training',
  name: 'COACH JP',
  system: 'HIGH PERFORMANCE SYSTEM',
  colors: {
    carbon: '#0B0F17',
    carbon2: '#0E1420',
    panel: '#131B2A',
    line: 'rgba(255,255,255,0.08)',
    cyan: '#38BDF8',
    fire: '#F97316',
    fireHot: '#FF5E1E',
    gold: '#FFD600',
    ink: '#FFFFFF',
    steel: '#94A3B8',
    mute: '#64748B',
    danger: '#EF4444',
  },
};

// ---------- ISOTIPO NUTRITION · "PRISMA BIOENERGÉTICO" (distinto del rayo de Training) ----------
// Hexágono #0B0F17 con doble filete cian (80 % exterior / 30 % interior), llama geométrica facetada
// naranja y monograma "JP" integrado en la base. viewBox 0 0 100 100.
export const HEX_OUTER = 'M50 4 L89.8 27 L89.8 73 L50 96 L10.2 73 L10.2 27 Z';
export const HEX_INNER = 'M50 10.5 L84.2 30.25 L84.2 69.75 L50 89.5 L15.8 69.75 L15.8 30.25 Z';

/** Facetas de la llama alrededor del núcleo (50,54): de claro (luz arriba) a oscuro (base). */
const FC: [number, number] = [50, 54];
const RIM: [number, number][] = [
  [50, 17], [60.5, 33], [66.5, 47.5], [64.5, 62], [57, 72.5], [43, 72.5], [35.5, 62], [33.5, 49.5], [40, 39.5], [44, 46], [46, 31],
];
const FACET_FILLS = ['#FB923C', '#F97316', '#EA580C', '#C2410C', '#9A3412', '#C2410C', '#EA580C', '#F97316', '#FB923C', '#FDBA74', '#FDBA74'];
export const FLAME_FACETS: { pts: [number, number][]; fill: string }[] = RIM.map((a, i) => ({
  pts: [a, RIM[(i + 1) % RIM.length], FC],
  fill: FACET_FILLS[i],
}));
/** Núcleo metabólico (rombo de alta temperatura). */
export const FLAME_CORE: [number, number][] = [[50, 43], [54.5, 54], [50, 63], [45.5, 54]];

const pts = (p: [number, number][]) => p.map(([x, y]) => `${x},${y}`).join(' ');

export function nutritionSvg(size = 40, idSuffix = 'n') {
  const facets = FLAME_FACETS.map((f) => `<polygon points="${pts(f.pts)}" fill="${f.fill}" stroke="${f.fill}" stroke-width=".4" stroke-linejoin="round"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100" data-id="${idSuffix}"><path d="${HEX_OUTER}" fill="#0B0F17" stroke="#38BDF8" stroke-opacity=".8" stroke-width="2.6" stroke-linejoin="round"/><path d="${HEX_INNER}" fill="none" stroke="#38BDF8" stroke-opacity=".3" stroke-width="1.4" stroke-linejoin="round"/>${facets}<polygon points="${pts(FLAME_CORE)}" fill="#FFEDD5" fill-opacity=".92"/><text x="50" y="71" text-anchor="middle" font-family="JetBrains Mono,ui-monospace,monospace" font-weight="800" font-size="6.4" letter-spacing=".6" fill="#0B0F17" fill-opacity=".72">JP</text></svg>`;
}

/** Dibuja el isotipo Nutrition en un canvas cuadrado (iconos PWA embebidos en el index.html del atleta). */
export function drawNutritionIcon(ctx: CanvasRenderingContext2D, size: number, maskable: boolean) {
  ctx.clearRect(0, 0, size, size);
  if (maskable) {
    ctx.fillStyle = '#0B0F17';
    ctx.fillRect(0, 0, size, size);
  }
  // Maskable: el hexágono entra en la zona segura (círculo del 80 %).
  const scale = (size / 100) * (maskable ? 0.74 : 1);
  const off = (size - 100 * scale) / 2;
  ctx.save();
  ctx.translate(off, off);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.fillStyle = '#0B0F17';
  ctx.fill(new Path2D(HEX_OUTER));
  ctx.strokeStyle = 'rgba(56,189,248,.8)';
  ctx.lineWidth = 2.6;
  ctx.stroke(new Path2D(HEX_OUTER));
  ctx.strokeStyle = 'rgba(56,189,248,.3)';
  ctx.lineWidth = 1.4;
  ctx.stroke(new Path2D(HEX_INNER));
  const poly = (p: [number, number][]) => {
    ctx.beginPath();
    p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };
  ctx.lineWidth = 0.4;
  for (const f of FLAME_FACETS) {
    poly(f.pts);
    ctx.fillStyle = ctx.strokeStyle = f.fill;
    ctx.fill();
    ctx.stroke();
  }
  poly(FLAME_CORE);
  ctx.fillStyle = 'rgba(255,237,213,.92)';
  ctx.fill();
  ctx.fillStyle = 'rgba(11,15,23,.72)';
  ctx.font = '800 6.4px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('JP', 50, 71);
  ctx.restore();
}

export function shieldSvg(size = 48) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${Math.round(size * 1.2)}" viewBox="0 0 100 120"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE45C"/><stop offset="1" stop-color="#F2C200"/></linearGradient></defs><path d="${SHIELD_OUTER}" fill="url(#g)" stroke="#FFF3A6" stroke-opacity=".55" stroke-width="1.5"/><path d="${SHIELD_INNER}" fill="none" stroke="#7A6500" stroke-opacity=".55" stroke-width="2.5"/><path d="${SHIELD_BOLT}" fill="#0B0B0B"/></svg>`;
}

/** Dibuja el escudo sobre un canvas (icono PWA, Story Card). */
export function drawShield(ctx: CanvasRenderingContext2D, x: number, y: number, height: number, glow = true) {
  const s = height / 120;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const grad = ctx.createLinearGradient(0, 0, 0, 120);
  grad.addColorStop(0, '#FFE45C');
  grad.addColorStop(1, '#F2C200');
  if (glow) {
    ctx.shadowColor = 'rgba(255,214,0,.45)';
    ctx.shadowBlur = 30 / s;
  }
  ctx.fillStyle = grad;
  ctx.fill(new Path2D(SHIELD_OUTER));
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(122,101,0,.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke(new Path2D(SHIELD_INNER));
  ctx.fillStyle = '#0B0B0B';
  ctx.fill(new Path2D(SHIELD_BOLT));
  ctx.restore();
}

/** Icono PNG cuadrado (isotipo Nutrition) para manifest / apple-touch-icon. */
export function renderIconPng(size: number, maskable = false): string {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  drawNutritionIcon(c.getContext('2d')!, size, maskable);
  return c.toDataURL('image/png');
}

// ---------- CO-BRANDING 50/50 · NUTRIRCE & COACH JP ----------
// NutrirCe: «Nutrir» verde esmeralda + «Ce» naranja energético, isotipo de una mano (palma arriba) sosteniendo un
// tenedor, con buen contraste sobre el carbono táctico. viewBox 0 0 100 100.
export const NC = { name: 'NutrirCe', green: '#22C55E', green2: '#16A34A', orange: '#F97316' };
export const NC_FORK = 'M50 8h4.5v19h3.2V8h4.6v19h3.2V8H70v21c0 5.4-3.3 8.8-7 9.8V63h-6V38.8c-3.7-1-7-4.4-7-9.8Z';
export const NC_HAND =
  'M10 70.5 L20 66.5 C26 64.5 28.5 57 32.5 52.5 C35.5 49.2 40.5 50 40.5 54.5 C40.5 58 38.6 60.5 39.5 63.5 L85 61 C91.5 60.6 93.5 67 89 70.5 C80 77.5 63 81.5 45 81.5 L23 81.5 L10 85.5 C7 86.3 5 84.5 5 81.5 L5 75 C5 72.6 7.2 71.2 10 70.5 Z';
export const NC_CREASE = 'M45 72.5 L76 70.5';

/** Isotipo NutrirCe (SVG inline). */
export function nutrirceSvg(size: number) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true" class="nc-mark"><path d="${NC_FORK}" fill="${NC.orange}"/><path d="${NC_HAND}" fill="${NC.green}"/><path d="${NC_CREASE}" stroke="#0B0F17" stroke-width="2.2" stroke-linecap="round" opacity=".5" fill="none"/></svg>`;
}

/** Isotipo NutrirCe en canvas (storycards). */
export function drawNutrirceIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 100, size / 100);
  ctx.fillStyle = NC.orange;
  ctx.fill(new Path2D(NC_FORK));
  ctx.fillStyle = NC.green;
  ctx.fill(new Path2D(NC_HAND));
  ctx.strokeStyle = 'rgba(11,15,23,.5)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D(NC_CREASE));
  ctx.restore();
}

// ---------- CONECTOR DEL CO-BRANDING «&» (NutrirCe & Coach JP) ----------
// Divisoria vertical: micro-línea dorada arriba y abajo (se desvanece hacia afuera) y, al centro, un «&» dorado en negrita
// dentro de un anillo fino naranja. Caja de 28 × 48 (escala 1); el mismo dibujo en SVG (web, app, offline) y en canvas
// (storycards exportadas a PNG).
export const AMP = {
  w: 28,
  h: 48,
  line: 9,
  r: 12.5,
  gold: '#E5C378',
  goldLine: 'rgba(229,195,120,0.45)',
  ring: 'rgba(249,115,22,0.45)',
  ringFill: 'rgba(249,115,22,0.08)',
  // Inter / Arial: un «&» clásico y legible (el de Chakra Petch, en chico, se lee como un 8).
  font: 'Inter, "Helvetica Neue", Arial, sans-serif',
  size: 15,
} as const;

/** Conector «&» en SVG inline. `id` distinto por instancia (degradados); `scale` 1 = 28 × 48 px. */
export function cobrandAmpSvg(scale = 1, id = 'cjpamp') {
  const { w, h, line, r, gold, goldLine, ring, ringFill, font, size } = AMP;
  const c = h / 2;
  return (
    `<svg class="cjp-amp" width="${+(w * scale).toFixed(1)}" height="${+(h * scale).toFixed(1)}" viewBox="0 0 ${w} ${h}" role="img" aria-label="y" data-cobrand-amp>` +
    `<defs><linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${goldLine}" stop-opacity="0"/><stop offset="1" stop-color="${goldLine}"/></linearGradient>` +
    `<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${goldLine}"/><stop offset="1" stop-color="${goldLine}" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="${w / 2 - 0.5}" y="0" width="1" height="${line}" fill="url(#${id}t)"/>` +
    `<circle cx="${w / 2}" cy="${c}" r="${r}" fill="${ringFill}" stroke="${ring}" stroke-width="1"/>` +
    `<text x="${w / 2}" y="${c + 0.5}" text-anchor="middle" dominant-baseline="central" fill="${gold}" font-family='${font}' font-weight="800" font-size="${size}">&amp;</text>` +
    `<rect x="${w / 2 - 0.5}" y="${h - line}" width="1" height="${line}" fill="url(#${id}b)"/></svg>`
  );
}

/** Conector «&» en canvas (storycards): centrado en (cx, cy), `scale` 1 = 28 × 48. Mismas medidas y colores que el SVG. */
export function drawCobrandAmp(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
  const { h, line, r, gold, goldLine, ring, ringFill, font, size } = AMP;
  const k = scale, top = cy - (h / 2) * k, lw = Math.max(1, k);
  ctx.save();
  const seg = (y0: number, y1: number, fadeUp: boolean) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, fadeUp ? 'rgba(229,195,120,0)' : goldLine);
    g.addColorStop(1, fadeUp ? goldLine : 'rgba(229,195,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - lw / 2, y0, lw, y1 - y0);
  };
  seg(top, top + line * k, true);
  seg(top + (h - line) * k, top + h * k, false);
  ctx.beginPath();
  ctx.arc(cx, cy, r * k, 0, Math.PI * 2);
  ctx.fillStyle = ringFill;
  ctx.fill();
  ctx.lineWidth = lw;
  ctx.strokeStyle = ring;
  ctx.stroke();
  ctx.font = `800 ${size * k}px ${font}`;
  ctx.fillStyle = gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('&', cx, cy + 0.5 * k);
  ctx.restore();
}

/** Logo de NutrirCe a usar: el que subió el coach o el oficial (PNG sin fondo, embebido). */
export const ncLogoSrc = (n?: { logo?: string } | null) => n?.logo || NUTRIRCE_LOGO;

/** Logo propio de NutrirCe subido por el coach (data URL de imagen; vacío = el isotipo de fábrica). */
export const safeLogo = (s: unknown) => (typeof s === 'string' && /^data:image\/(png|jpeg|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= 300_000 ? s : undefined);

// ---------- FIRMA PROFESIONAL · NUTRICIONISTA RESPONSABLE ----------
export const DEFAULT_NUTRITIONIST = { name: 'Lic. María Cecilia Rollán', specialty: 'Nutrición Deportiva y Recomposición Corporal', license: '', show: true };
type NutriLike = { name: string; specialty: string; license: string; show: boolean; logo?: string };
/** Nutricionista a mostrar (null si está oculta o sin nombre). Planes viejos sin el campo: la de fábrica. */
export function nutriOf(plan: { nutritionist?: NutriLike }): NutriLike | null {
  const n = plan.nutritionist ?? DEFAULT_NUTRITIONIST;
  return n.show && n.name.trim() ? n : null;
}
/** Especialidad corta para la firma editorial («Nutrición Deportiva y Recomposición Corporal» → «Nutrición Deportiva»). */
export const shortSpecialty = (s: string) => s.split(/\s+y\s+|\s*[·,—–-]\s*/)[0].trim();
/** Bajada de la cabecera de la app: «Entrenamiento & Nutrición · Lic. María Cecilia Rollán». */
export const cobrandHeader = (n: NutriLike) => `Entrenamiento & Nutrición · ${n.name.trim()}`;
/** Firma de la storycard (línea bajo los dos sellos): «LIC. MARÍA CECILIA ROLLÁN · NUTRICIÓN DEPORTIVA». */
export const storySignature = (n: NutriLike) => `${n.name.trim()}${n.specialty.trim() ? ` · ${shortSpecialty(n.specialty)}` : ''}`.toUpperCase();
/** Crédito del pie: «NutrirCe & Coach JP High Performance System — Lic. … (Nutrición Deportiva y Recomposición Corporal)». */
export const nutriCredit = (n: NutriLike) =>
  `${NC.name} & Coach JP High Performance System — ${n.name.trim()}${n.specialty.trim() ? ` (${n.specialty.trim()})` : ''}${n.license.trim() ? ` · ${n.license.trim()}` : ''}`;
