/**
 * Visual Overlay Engine · stickers vectoriales dibujados en Canvas 2D.
 * Cada sticker se "maqueta" (mide textos y define su caja w×h) y luego se pinta en un canvas
 * transparente a k× de resolución. El mismo bitmap sirve para la pizarra, la exportación del post
 * y la descarga del sticker recortado (PNG con canal alfa).
 */
import { ACCENTS, BRAND } from '@/brand/tokens';
import { drawLogo, logoHeight } from '@/brand/logo';
import type { InfoItem, LineColor, Look, StickerProps, TextFont } from '@/lib/types';
import { BG_COLORS, BOX_KINDS, DOT_COLORS } from '@/lib/types';
import { FONTS } from '@/brand/tokens';
import { acquireMedia, peekMedia } from '@/lib/mediaEls';
import { mediaUrl } from '@/lib/media';
import { glowFactor, setActiveLook } from './look';
import { arcText, drawBlock, fillSpaced, fit, font, measureSpaced, wrap } from './text';
import { dropShadow, glass, grain, neonGlow, neonStroke, rgba, rr, softGlow, tint } from './paint';

/** Margen alrededor de la caja para que el glow no se corte. */
export const PAD = 70;

export interface Laid {
  w: number;
  h: number;
  draw: (ctx: CanvasRenderingContext2D, k: number) => void;
}

type Layout = (ctx: CanvasRenderingContext2D, p: StickerProps) => Laid;

const acc = (p: StickerProps) => ACCENTS[p.accent];
/** Color de la "tinta" principal según estilo. */
const inkOn = (p: StickerProps) => (p.style === 'paper' ? BRAND.ink : '#FFFFFF');

/* ───────────────────────── 1 · SELLO CIRCULAR NEÓN ───────────────────────── */
const stamp: Layout = (ctx, p) => {
  const D = 540;
  const c = D / 2;
  const a = acc(p);
  const R = 238;
  const inner = 196;
  const phrase = fit(ctx, p.text, {
    family: 'body',
    weight: 800,
    maxW: 300,
    maxH: 190,
    maxLines: 5,
    max: 46,
    min: 18,
    lineHeight: 1.08,
    spacingEm: 0.02,
    upper: true,
  });
  return {
    w: D,
    h: D,
    draw(ctx, k) {
      const ring = new Path2D();
      ring.arc(c, c, R, 0, Math.PI * 2);
      const disc = new Path2D();
      disc.arc(c, c, R + 4, 0, Math.PI * 2);
      // cuerpo
      if (p.style === 'glass') glass(ctx, disc, c - R, c - R, R * 2, R * 2, a.hex);
      else if (p.style === 'paper') {
        dropShadow(ctx, k, () => {
          ctx.fillStyle = BRAND.bone;
          ctx.fill(disc);
        });
        grain(ctx, disc, 0, 0, D, D);
      } else if (p.style === 'solid') {
        dropShadow(ctx, k, () => {
          ctx.fillStyle = a.hex;
          ctx.fill(disc);
        });
      } else {
        const g = ctx.createRadialGradient(c, c, 40, c, c, R);
        g.addColorStop(0, 'rgba(18,18,18,0.78)');
        g.addColorStop(1, 'rgba(18,18,18,0.55)');
        ctx.fillStyle = g;
        ctx.fill(disc);
      }
      const line = p.style === 'paper' ? BRAND.ink : p.style === 'solid' ? '#FFFFFF' : a.hex;
      // anillo exterior
      if (p.style === 'neon') neonStroke(ctx, ring, a.hex, 9, k);
      else {
        ctx.strokeStyle = line;
        ctx.lineWidth = 6;
        ctx.stroke(ring);
      }
      // anillo interior fino + puntos cardinales
      const ring2 = new Path2D();
      ring2.arc(c, c, inner, 0, Math.PI * 2);
      ctx.strokeStyle = p.style === 'neon' ? rgba(a.hex, 0.7) : line;
      ctx.lineWidth = 2;
      ctx.stroke(ring2);
      ctx.fillStyle = p.style === 'neon' ? a.hex : line;
      for (const ang of [Math.PI, 0]) {
        ctx.beginPath();
        ctx.arc(c + Math.cos(ang) * ((R + inner) / 2), c, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      // textos arqueados
      const arcColor = p.style === 'paper' ? BRAND.ink : '#FFFFFF';
      ctx.font = font('display', 24, 700);
      ctx.fillStyle = arcColor;
      const mid = (R + inner) / 2;
      const top = (p.meta || 'HOTEL GEA').toUpperCase();
      const bottom = (p.sub || 'SUITES').toUpperCase();
      if (p.style === 'neon') {
        softGlow(ctx, a.hex, k, () => arcText(ctx, top, c, c, mid, 7, true));
        neonGlow(ctx, a.hex, k, () => arcText(ctx, bottom, c, c, mid, 12, false), 0.6, 0.55);
      } else {
        arcText(ctx, top, c, c, mid, 7, true);
        arcText(ctx, bottom, c, c, mid, 12, false);
      }
      // isotipo
      const logoW = 110;
      const ink = inkOn(p);
      if (p.style === 'neon') softGlow(ctx, a.hex, k, () => drawLogo(ctx, c, c - 128, logoW, '#FFFFFF'));
      else drawLogo(ctx, c, c - 128, logoW, ink);
      // separador
      ctx.fillStyle = p.style === 'neon' ? a.hex : ink;
      ctx.fillRect(c - 22, c - 92, 44, 3);
      // frase central
      const cy = c + 18;
      if (p.style === 'neon') softGlow(ctx, a.hex, k, () => drawBlock(ctx, phrase, 'body', 800, c, cy));
      else {
        ctx.fillStyle = ink;
        drawBlock(ctx, phrase, 'body', 800, c, cy);
      }
    },
  };
};

/* ───────────────────────── 2 · TICKET IMPRESO ───────────────────────── */
const ticket: Layout = (ctx, p) => {
  const W = 780;
  const H = 310;
  const stubX = 560;
  const a = acc(p);
  const phrase = fit(ctx, p.text, { family: 'body', weight: 800, maxW: 470, maxH: 150, maxLines: 3, max: 50, min: 20, lineHeight: 1.06 });
  const [day, ...rest] = (p.sub || '21 SEP').trim().split(/\s+/);
  const month = rest.join(' ').toUpperCase();
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      // silueta con muescas
      const r = 22;
      const n = 20;
      const shape = new Path2D();
      shape.moveTo(r, 0);
      shape.lineTo(stubX - n, 0);
      shape.arc(stubX, 0, n, Math.PI, 0, true);
      shape.lineTo(W - r, 0);
      shape.arcTo(W, 0, W, r, r);
      shape.lineTo(W, H - r);
      shape.arcTo(W, H, W - r, H, r);
      shape.lineTo(stubX + n, H);
      shape.arc(stubX, H, n, 0, Math.PI, true);
      shape.lineTo(r, H);
      shape.arcTo(0, H, 0, H - r, r);
      shape.lineTo(0, r);
      shape.arcTo(0, 0, r, 0, r);
      shape.closePath();

      const paper = p.style === 'paper';
      const ink = paper ? BRAND.ink : '#FFFFFF';
      if (paper) {
        dropShadow(ctx, k, () => {
          ctx.fillStyle = BRAND.bone;
          ctx.fill(shape);
        });
        grain(ctx, shape, 0, 0, W, H, 0.06);
        ctx.fillStyle = a.hex === '#FFFFFF' ? BRAND.ink : a.hex;
        ctx.fillRect(0, 0, 14, H);
      } else if (p.style === 'glass') glass(ctx, shape, 0, 0, W, H, a.hex);
      else if (p.style === 'solid') {
        dropShadow(ctx, k, () => {
          ctx.fillStyle = BRAND.ink;
          ctx.fill(shape);
        });
      } else {
        ctx.fillStyle = 'rgba(14,14,14,0.78)';
        ctx.fill(shape);
        neonStroke(ctx, shape, a.hex, 5, k, 0.8);
      }
      // perforación
      ctx.save();
      ctx.setLineDash([8, 9]);
      ctx.strokeStyle = paper ? rgba(BRAND.ink, 0.45) : rgba('#FFFFFF', 0.45);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(stubX, n + 6);
      ctx.lineTo(stubX, H - n - 6);
      ctx.stroke();
      ctx.restore();
      // encabezado
      ctx.textBaseline = 'alphabetic';
      ctx.font = font('tech', 17);
      ctx.fillStyle = paper ? rgba(BRAND.ink, 0.7) : rgba('#FFFFFF', 0.72);
      fillSpaced(ctx, (p.meta || 'ADMIT TWO · HOTEL GEA').toUpperCase(), 44, 52, 3);
      ctx.fillStyle = paper ? BRAND.ink : a.hex;
      ctx.fillRect(44, 66, 60, 3);
      // frase
      ctx.fillStyle = ink;
      if (p.style === 'neon') softGlow(ctx, a.hex, k, () => drawBlock(ctx, phrase, 'body', 800, 44, 148, 'left'));
      else drawBlock(ctx, phrase, 'body', 800, 44, 148, 'left');
      // código de barras
      let bx = 44;
      let s = 3;
      ctx.fillStyle = paper ? BRAND.ink : rgba('#FFFFFF', 0.85);
      while (bx < 300) {
        s = (s * 7 + 3) % 11;
        const bw = 2 + (s % 4);
        ctx.fillRect(bx, 238, bw, 40);
        bx += bw + 3 + (s % 3);
      }
      ctx.font = font('tech', 14);
      ctx.fillStyle = paper ? rgba(BRAND.ink, 0.6) : rgba('#FFFFFF', 0.6);
      fillSpaced(ctx, 'Nº 0021 · 24 HS', 320, 272, 2);
      // talón: fecha
      const cx = stubX + (W - stubX) / 2;
      ctx.textBaseline = 'middle';
      ctx.font = font('display', 92, 700);
      const dayColor = paper ? (a.hex === '#FFFFFF' ? BRAND.ink : a.deep) : a.hex;
      if (p.style === 'neon') neonGlow(ctx, a.hex, k, () => fillSpaced(ctx, day || '21', cx, 140, 0, 'center'), 0.8, 0.5);
      else {
        ctx.fillStyle = dayColor;
        fillSpaced(ctx, day || '21', cx, 140, 0, 'center');
      }
      ctx.font = font('display', 26, 700);
      ctx.fillStyle = ink;
      fillSpaced(ctx, month || 'SEP', cx, 214, 8, 'center');
      drawLogo(ctx, cx, 262, 70, paper ? BRAND.ink : '#FFFFFF');
    },
  };
};

/* ───────────────────────── 3 · CINTA DIAGONAL (SASH) ───────────────────────── */
const sash: Layout = (ctx, p) => {
  const H = 124;
  const tail = 46;
  const t = fit(ctx, p.text, { family: 'body', weight: 800, maxW: 980, maxH: 60, maxLines: 1, max: 50, min: 22, spacingEm: 0.08, upper: true });
  ctx.font = font('body', t.size, 800);
  const textW = measureSpaced(ctx, t.lines[0] ?? '', t.spacing);
  const W = Math.max(560, textW + 220);
  const a = acc(p);
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const band = new Path2D();
      band.moveTo(0, 0);
      band.lineTo(W, 0);
      band.lineTo(W - tail, H / 2);
      band.lineTo(W, H);
      band.lineTo(0, H);
      band.lineTo(tail, H / 2);
      band.closePath();
      const paper = p.style === 'paper';
      if (p.style === 'neon') {
        ctx.fillStyle = 'rgba(14,14,14,0.72)';
        ctx.fill(band);
        neonStroke(ctx, band, a.hex, 5, k);
      } else if (p.style === 'glass') glass(ctx, band, 0, 0, W, H, a.hex);
      else {
        dropShadow(ctx, k, () => {
          const g = ctx.createLinearGradient(0, 0, 0, H);
          const base = paper ? BRAND.bone : a.hex;
          g.addColorStop(0, tint(base, 0.12));
          g.addColorStop(1, base);
          ctx.fillStyle = g;
          ctx.fill(band);
        });
        // costuras
        ctx.save();
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = paper ? rgba(BRAND.ink, 0.35) : 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tail + 8, 12);
        ctx.lineTo(W - tail - 8, 12);
        ctx.moveTo(tail + 8, H - 12);
        ctx.lineTo(W - tail - 8, H - 12);
        ctx.stroke();
        ctx.restore();
      }
      const ink = paper ? BRAND.ink : p.style === 'solid' && p.accent === 'white' ? BRAND.ink : '#FFFFFF';
      // rombos
      ctx.fillStyle = p.style === 'neon' ? a.hex : ink;
      for (const dx of [tail + 40, W - tail - 40]) {
        ctx.beginPath();
        ctx.moveTo(dx, H / 2 - 9);
        ctx.lineTo(dx + 9, H / 2);
        ctx.lineTo(dx, H / 2 + 9);
        ctx.lineTo(dx - 9, H / 2);
        ctx.fill();
      }
      ctx.fillStyle = ink;
      if (p.style === 'neon') softGlow(ctx, a.hex, k, () => drawBlock(ctx, t, 'body', 800, W / 2, H / 2 + 2));
      else drawBlock(ctx, t, 'body', 800, W / 2, H / 2 + 2);
    },
  };
};

/* ───────────────────────── 4 · TAG COLGANTE DE REGALO ───────────────────────── */
const tag: Layout = (ctx, p) => {
  const W = 360;
  const bodyH = 520;
  const top = 170; // espacio para el hilo
  const H = top + bodyH;
  const a = acc(p);
  const phrase = fit(ctx, p.text, { family: 'body', weight: 800, maxW: 270, maxH: 250, maxLines: 6, max: 44, min: 18, lineHeight: 1.1 });
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const ch = 70; // chaflán
      const shape = new Path2D();
      shape.moveTo(ch, top);
      shape.lineTo(W - ch, top);
      shape.lineTo(W, top + ch);
      shape.lineTo(W, H - 24);
      shape.arcTo(W, H, W - 24, H, 24);
      shape.lineTo(24, H);
      shape.arcTo(0, H, 0, H - 24, 24);
      shape.lineTo(0, top + ch);
      shape.closePath();
      const holeY = top + 62;
      const paper = p.style === 'paper';
      const ink = paper ? BRAND.ink : '#FFFFFF';

      // hilo
      ctx.save();
      ctx.strokeStyle = paper ? '#B9A27A' : p.style === 'neon' ? a.hex : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      const string = new Path2D();
      string.moveTo(W / 2, holeY);
      string.bezierCurveTo(W / 2 - 70, holeY - 110, W / 2 + 90, 60, W / 2 + 20, 6);
      string.moveTo(W / 2, holeY);
      string.bezierCurveTo(W / 2 + 60, holeY - 90, W / 2 + 140, 90, W / 2 + 150, 28);
      if (p.style === 'neon') neonStroke(ctx, string, a.hex, 3, k, 0.6);
      else ctx.stroke(string);
      ctx.restore();

      // cuerpo
      if (p.style === 'neon') {
        ctx.fillStyle = 'rgba(14,14,14,0.78)';
        ctx.fill(shape);
        neonStroke(ctx, shape, a.hex, 5, k);
      } else if (p.style === 'glass') glass(ctx, shape, 0, top, W, bodyH, a.hex);
      else {
        dropShadow(ctx, k, () => {
          ctx.fillStyle = paper ? BRAND.bone : p.accent === 'white' ? BRAND.ink : a.hex;
          ctx.fill(shape);
        });
        if (paper) grain(ctx, shape, 0, top, W, bodyH, 0.06);
      }
      // ojal (perforado)
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(W / 2, holeY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = paper ? '#C9B48C' : p.style === 'neon' ? a.hex : 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(W / 2, holeY, 19, 0, Math.PI * 2);
      ctx.stroke();

      // encabezado
      ctx.textBaseline = 'middle';
      ctx.font = font('display', 18, 700);
      ctx.fillStyle = p.style === 'neon' ? a.hex : paper ? a.hex === '#FFFFFF' ? BRAND.ink : a.deep : ink;
      fillSpaced(ctx, (p.meta || 'PARA VOS').toUpperCase(), W / 2, top + 122, 6, 'center');
      ctx.fillStyle = paper ? rgba(BRAND.ink, 0.25) : 'rgba(255,255,255,0.3)';
      ctx.fillRect(W / 2 - 40, top + 146, 80, 2);
      // frase
      ctx.fillStyle = ink;
      const cy = top + 300;
      if (p.style === 'neon') softGlow(ctx, a.hex, k, () => drawBlock(ctx, phrase, 'body', 800, W / 2, cy));
      else drawBlock(ctx, phrase, 'body', 800, W / 2, cy);
      drawLogo(ctx, W / 2, H - 58, 96, ink);
    },
  };
};

/* ───────────────────────── 5 · PÍLDORA MINIMALISTA ───────────────────────── */
const pill: Layout = (ctx, p) => {
  // con ancho de caja fijo el texto puede ocupar 2 líneas; sin él, la píldora se ajusta a una línea
  const boxed = !!p.boxW;
  const maxW = boxed ? Math.max(60, p.boxW! - 150) : 860;
  const t = fit(ctx, p.text, { family: 'body', weight: 700, maxW, maxH: boxed ? 96 : 50, maxLines: boxed ? 2 : 1, max: 40, min: 18, spacingEm: 0.01, lineHeight: 1.12 });
  ctx.font = font('body', t.size, 700);
  const textW = Math.max(...t.lines.map((l) => measureSpaced(ctx, l, t.spacing)));
  const W = boxed ? p.boxW! : textW + 150;
  const H = 104 + (t.lines.length - 1) * t.lineH;
  const a = acc(p);
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const shape = rr(0, 0, W, H, Math.min(H / 2, 52));
      const paper = p.style === 'paper';
      if (p.style === 'glass') glass(ctx, shape, 0, 0, W, H, a.hex);
      else if (p.style === 'neon') {
        ctx.fillStyle = 'rgba(14,14,14,0.7)';
        ctx.fill(shape);
        neonStroke(ctx, shape, a.hex, 4, k, 0.8);
      } else
        dropShadow(ctx, k, () => {
          ctx.fillStyle = paper ? BRAND.bone : p.accent === 'white' ? '#FFFFFF' : a.hex;
          ctx.fill(shape);
        }, 0.35);
      // punto "en vivo"
      const dotC = p.style === 'solid' ? (p.accent === 'white' ? a.deep : '#FFFFFF') : paper ? (p.accent === 'white' ? BRAND.ink : a.hex) : a.hex;
      ctx.save();
      ctx.fillStyle = dotC;
      ctx.shadowColor = dotC;
      ctx.shadowBlur = p.style === 'solid' || paper ? 0 : 16 * k;
      ctx.beginPath();
      ctx.arc(58, H / 2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = paper || (p.style === 'solid' && p.accent === 'white') ? BRAND.ink : '#FFFFFF';
      drawBlock(ctx, t, 'body', 700, 92, H / 2 + 1, 'left');
    },
  };
};

/* ───────────────────────── 6 · TARJETA VIP / CLUB ───────────────────────── */
const vip: Layout = (ctx, p) => {
  const W = 680;
  const H = 428;
  const a = acc(p);
  const phrase = fit(ctx, p.text, { family: 'body', weight: 700, maxW: 560, maxH: 96, maxLines: 2, max: 38, min: 18, lineHeight: 1.12 });
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const shape = rr(0, 0, W, H, 34);
      const paper = p.style === 'paper';
      const ink = paper ? BRAND.ink : '#FFFFFF';
      if (p.style === 'glass' || p.style === 'neon') {
        glass(ctx, shape, 0, 0, W, H, a.hex);
        if (p.style === 'neon') neonStroke(ctx, shape, a.hex, 3.5, k, 0.7);
      } else
        dropShadow(ctx, k, () => {
          const g = ctx.createLinearGradient(0, 0, W, H);
          if (paper) {
            g.addColorStop(0, '#FFFFFF');
            g.addColorStop(1, BRAND.bone);
          } else {
            g.addColorStop(0, '#2C2C2C');
            g.addColorStop(0.55, BRAND.ink);
            g.addColorStop(1, '#0E0E0E');
          }
          ctx.fillStyle = g;
          ctx.fill(shape);
        });
      // guilloché: arcos finos de seguridad
      ctx.save();
      ctx.clip(shape);
      ctx.strokeStyle = paper ? rgba(BRAND.ink, 0.07) : rgba(a.hex, 0.16);
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 16; i++) {
        ctx.beginPath();
        ctx.arc(W + 40, H + 60, 120 + i * 26, Math.PI, Math.PI * 1.5);
        ctx.stroke();
      }
      ctx.restore();
      drawLogo(ctx, 48 + 80, 70, 160, ink);
      ctx.textBaseline = 'middle';
      ctx.font = font('tech', 18);
      ctx.fillStyle = p.style === 'solid' || p.style === 'neon' || p.style === 'glass' ? a.hex : p.accent === 'white' ? BRAND.ink : a.deep;
      fillSpaced(ctx, (p.meta || 'CLUB GEA').toUpperCase(), W - 46, 70, 4, 'right');
      // chip
      const chip = rr(48, 140, 78, 58, 10);
      const cg = ctx.createLinearGradient(48, 140, 126, 198);
      cg.addColorStop(0, '#F6E2A8');
      cg.addColorStop(1, '#B8913F');
      ctx.fillStyle = cg;
      ctx.fill(chip);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(48, 169);
      ctx.lineTo(126, 169);
      ctx.moveTo(87, 140);
      ctx.lineTo(87, 198);
      ctx.moveTo(48, 155);
      ctx.lineTo(74, 155);
      ctx.moveTo(100, 183);
      ctx.lineTo(126, 183);
      ctx.stroke();
      // contactless
      ctx.strokeStyle = rgba(ink === '#FFFFFF' ? '#FFFFFF' : BRAND.ink, 0.6);
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(150, 169, 10 + i * 9, -0.6, 0.6);
        ctx.stroke();
      }
      // frase
      ctx.fillStyle = ink;
      drawBlock(ctx, phrase, 'body', 700, 48, 280, 'left');
      // pie
      ctx.font = font('tech', 17);
      ctx.fillStyle = paper ? rgba(BRAND.ink, 0.65) : 'rgba(255,255,255,0.7)';
      fillSpaced(ctx, (p.sub || 'MIEMBRO · Nº 0021').toUpperCase(), 48, 378, 3, 'left');
      ctx.font = font('display', 30, 700);
      if (p.style === 'neon' || p.style === 'glass') neonGlow(ctx, a.hex, k, () => fillSpaced(ctx, 'VIP', W - 46, 376, 6, 'right'), 0.6, 0.45);
      else {
        ctx.fillStyle = paper ? BRAND.ink : a.hex;
        fillSpaced(ctx, 'VIP', W - 46, 376, 6, 'right');
      }
    },
  };
};

/* ───────────────────────── 7 · PESTAÑA LATERAL (TAB) ───────────────────────── */
const tab: Layout = (ctx, p) => {
  const W = 176;
  const H = 760;
  const a = acc(p);
  // el texto corre vertical: su ancho disponible es la altura de la pestaña
  const t = fit(ctx, p.text, { family: 'body', weight: 800, maxW: 560, maxH: 112, maxLines: 2, max: 44, min: 20, lineHeight: 1.08, spacingEm: 0.04, upper: true });
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const right = (p.side ?? 'right') === 'right';
      const R = 40;
      const shape = right ? rr(0, 0, W, H, [R, 0, 0, R]) : rr(0, 0, W, H, [0, R, R, 0]);
      const paper = p.style === 'paper';
      const ink = paper || (p.style === 'solid' && p.accent === 'white') ? BRAND.ink : '#FFFFFF';
      if (p.style === 'glass') glass(ctx, shape, 0, 0, W, H, a.hex);
      else if (p.style === 'neon') {
        ctx.fillStyle = 'rgba(14,14,14,0.78)';
        ctx.fill(shape);
        neonStroke(ctx, shape, a.hex, 4, k, 0.8);
      } else
        dropShadow(ctx, k, () => {
          ctx.fillStyle = paper ? BRAND.bone : a.hex;
          ctx.fill(shape);
        });
      // filo de acento del lado interno
      ctx.fillStyle = p.style === 'solid' ? 'rgba(255,255,255,0.6)' : paper ? (p.accent === 'white' ? BRAND.ink : a.hex) : a.hex;
      ctx.fillRect(right ? 18 : W - 24, 120, 6, H - 240);
      // texto vertical
      ctx.save();
      ctx.translate(W / 2 + (right ? 8 : -8), H / 2 - 30);
      ctx.rotate(right ? -Math.PI / 2 : Math.PI / 2);
      ctx.fillStyle = ink;
      if (p.style === 'neon') softGlow(ctx, a.hex, k, () => drawBlock(ctx, t, 'body', 800, 0, 0));
      else drawBlock(ctx, t, 'body', 800, 0, 0);
      ctx.restore();
      // logo al pie
      ctx.save();
      ctx.translate(W / 2 + (right ? 8 : -8), H - 74);
      ctx.rotate(right ? -Math.PI / 2 : Math.PI / 2);
      drawLogo(ctx, 0, 0, 82, ink);
      ctx.restore();
    },
  };
};

/* ───────────────────────── 8 · ISOTIPO (generador desde el logo) ───────────────────────── */
const logo: Layout = (ctx, p) => {
  const lw = 420;
  const lh = logoHeight(lw);
  const sub = (p.sub ?? 'SUITES').toUpperCase();
  const hasSub = sub.trim().length > 0;
  const plate = p.style === 'glass' || p.style === 'solid' || p.style === 'paper';
  const padX = plate ? 70 : 20;
  const padY = plate ? 64 : 20;
  const W = lw + padX * 2;
  const H = lh + padY * 2 + (hasSub ? 74 : 0);
  const a = acc(p);
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const shape = rr(0, 0, W, H, 30);
      const paper = p.style === 'paper';
      if (p.style === 'glass') glass(ctx, shape, 0, 0, W, H, a.hex);
      else if (p.style === 'solid')
        dropShadow(ctx, k, () => {
          ctx.fillStyle = BRAND.ink; // placa oficial
          ctx.fill(shape);
        });
      else if (paper)
        dropShadow(ctx, k, () => {
          ctx.fillStyle = BRAND.bone;
          ctx.fill(shape);
        });
      const ink = paper ? BRAND.ink : '#FFFFFF';
      const cy = padY + lh / 2;
      if (p.style === 'neon') neonGlow(ctx, a.hex, k, () => drawLogo(ctx, W / 2, cy, lw, a.hex), 1, 0.85);
      else drawLogo(ctx, W / 2, cy, lw, ink);
      if (hasSub) {
        ctx.textBaseline = 'middle';
        ctx.font = font('display', 26, 700);
        const y = padY + lh + 50;
        if (p.style === 'neon') neonGlow(ctx, a.hex, k, () => fillSpaced(ctx, sub, W / 2, y, 22, 'center'), 0.6, 0.7);
        else {
          ctx.fillStyle = p.style === 'solid' && p.accent !== 'white' ? a.hex : ink;
          fillSpaced(ctx, sub, W / 2, y, 22, 'center');
        }
      }
    },
  };
};

/* ───────────────────────── 9 · TEXTO NEÓN / TITULAR ───────────────────────── */
const text: Layout = (ctx, p) => {
  const family = p.font ?? 'body';
  const weight = family === 'body' ? 800 : family === 'display' ? 700 : 400;
  const upper = family !== 'body';
  const t = fit(ctx, p.text, {
    family,
    weight,
    // ancho de caja: con boxW el texto hace salto de línea dentro del ancho elegido
    maxW: p.boxW ? Math.max(80, p.boxW - 40) : 900,
    maxH: p.boxW ? 900 : 600,
    maxLines: p.boxW ? 10 : 6,
    max: family === 'display' ? 76 : 92,
    min: 24,
    lineHeight: family === 'body' ? 1.04 : 1.18,
    spacingEm: family === 'display' ? 0.04 : family === 'tech' ? 0.06 : -0.01,
    upper,
  });
  ctx.font = font(family, t.size, weight);
  const W = p.boxW ? p.boxW : Math.min(940, Math.max(...t.lines.map((l) => measureSpaced(ctx, l, t.spacing))) + 40);
  const subH = p.sub ? 60 : 0;
  const H = t.lines.length * t.lineH + 30 + subH;
  const a = acc(p);
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const cy = 15 + (t.lines.length * t.lineH) / 2;
      if (p.style === 'neon') neonGlow(ctx, a.hex, k, () => drawBlock(ctx, t, family, weight, W / 2, cy), 1, 0.78);
      else if (p.style === 'glass') {
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 24 * k;
        ctx.fillStyle = '#FFFFFF';
        drawBlock(ctx, t, family, weight, W / 2, cy);
        ctx.restore();
      } else {
        ctx.fillStyle = p.style === 'paper' ? BRAND.ink : p.accent === 'white' ? '#FFFFFF' : a.hex;
        drawBlock(ctx, t, family, weight, W / 2, cy);
      }
      if (p.sub) {
        ctx.font = font('tech', 22);
        ctx.textBaseline = 'middle';
        ctx.fillStyle = p.style === 'paper' ? rgba(BRAND.ink, 0.75) : 'rgba(255,255,255,0.8)';
        fillSpaced(ctx, p.sub.toUpperCase(), W / 2, H - subH / 2 - 4, 5, 'center');
      }
    },
  };
};

/* ───────────────────────── 10 · PLACAS INFORMATIVAS (turnos / carta) ───────────────────────── */

/** Cuerpo de placa según estilo. Devuelve los colores de texto a usar encima. */
function plate(ctx: CanvasRenderingContext2D, p: StickerProps, shape: Path2D, W: number, H: number, k: number) {
  const a = acc(p);
  const paper = p.style === 'paper';
  if (p.style === 'glass') glass(ctx, shape, 0, 0, W, H, a.hex);
  else if (p.style === 'neon') {
    ctx.fillStyle = 'rgba(14,14,14,0.82)';
    ctx.fill(shape);
    neonStroke(ctx, shape, a.hex, 4, k, 0.8);
  } else
    dropShadow(ctx, k, () => {
      ctx.fillStyle = paper ? BRAND.bone : BRAND.ink;
      ctx.fill(shape);
    });
  if (paper) grain(ctx, shape, 0, 0, W, H, 0.05);
  const ink = paper ? BRAND.ink : '#FFFFFF';
  return {
    ink,
    muted: paper ? rgba(BRAND.ink, 0.62) : 'rgba(255,255,255,0.66)',
    line: paper ? rgba(BRAND.ink, 0.16) : 'rgba(255,255,255,0.14)',
    accent: paper ? (p.accent === 'white' ? BRAND.ink : a.deep) : a.hex,
  };
}

/** Línea de medios de pago como chips ("Efectivo · Débito · QR"). Devuelve el alto usado. */
function chips(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, color: string, center = false) {
  const parts = text.split(/\s*[·|,]\s*/).filter(Boolean);
  ctx.font = font('body', 21, 700);
  const padX = 18;
  const h = 44;
  const gap = 10;
  const rows: { t: string; w: number }[][] = [[]];
  let rowW = 0;
  for (const t of parts) {
    const w = ctx.measureText(t).width + padX * 2;
    if (rowW + w > maxW && rows[rows.length - 1].length) {
      rows.push([]);
      rowW = 0;
    }
    rows[rows.length - 1].push({ t, w });
    rowW += w + gap;
  }
  ctx.textBaseline = 'middle';
  rows.forEach((row, r) => {
    const total = row.reduce((s, c) => s + c.w, 0) + gap * (row.length - 1);
    let cx = center ? x + (maxW - total) / 2 : x;
    const cy = y + r * (h + gap);
    for (const c of row) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke(rr(cx, cy, c.w, h, h / 2));
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.fillText(c.t, cx + c.w / 2, cy + h / 2 + 1);
      cx += c.w + gap;
    }
  });
  ctx.textAlign = 'left';
  return rows.length * h + (rows.length - 1) * gap;
}

const DEFAULT_RATES: InfoItem[] = [
  { label: 'Turno estándar', detail: '2 horas' },
  { label: 'Turno extendido', detail: '4 horas' },
  { label: 'Pernocte', detail: 'De 22 a 10 h' },
];

const rates: Layout = (ctx, p) => {
  const W = 780;
  const items = (p.items?.length ? p.items : DEFAULT_RATES).slice(0, 7);
  const ROW = 104;
  const HEAD = 186;
  const pay = p.sub ?? 'Efectivo · Débito · Crédito · QR';
  // altura del pie según cuántas filas de chips ocupe el pago
  ctx.font = font('body', 21, 700);
  const payW = pay.split(/\s*[·|,]\s*/).filter(Boolean).reduce((s, t) => s + ctx.measureText(t).width + 46, 0);
  const payRows = Math.max(1, Math.ceil(payW / (W - 96)));
  const FOOT = pay.trim() ? 92 + payRows * 54 : 40;
  const H = HEAD + items.length * ROW + FOOT;
  const title = fit(ctx, p.text || 'Modalidades', { family: 'display', weight: 700, maxW: W - 260, maxH: 96, maxLines: 2, max: 40, min: 22, lineHeight: 1.15, upper: true });
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const c = plate(ctx, p, rr(0, 0, W, H, 34), W, H, k);
      // encabezado
      ctx.textBaseline = 'middle';
      ctx.font = font('tech', 16);
      ctx.fillStyle = c.accent;
      fillSpaced(ctx, (p.meta || 'ABIERTO 24 HS · 365 DÍAS').toUpperCase(), 48, 56, 3);
      ctx.fillStyle = c.ink;
      drawBlock(ctx, title, 'display', 700, 48, 118, 'left');
      drawLogo(ctx, W - 48 - 60, 66, 120, c.ink);
      ctx.fillStyle = c.accent;
      ctx.fillRect(48, HEAD - 14, 64, 3);
      // filas
      items.forEach((it, i) => {
        const y = HEAD + i * ROW;
        if (i > 0) {
          ctx.fillStyle = c.line;
          ctx.fillRect(48, y, W - 96, 1.5);
        }
        const hasDetail = !!it.detail?.trim();
        const priceW = it.price?.trim() ? 220 : 0;
        const label = fit(ctx, it.label, { family: 'body', weight: 800, maxW: W - 96 - priceW - 40, maxH: 40, maxLines: 1, max: 32, min: 18, upper: true, spacingEm: 0.02 });
        ctx.fillStyle = c.ink;
        drawBlock(ctx, label, 'body', 800, 48 + 30, y + (hasDetail ? 38 : ROW / 2), 'left');
        // viñeta de acento
        ctx.fillStyle = c.accent;
        ctx.beginPath();
        ctx.arc(56, y + (hasDetail ? 38 : ROW / 2), 6, 0, Math.PI * 2);
        ctx.fill();
        if (hasDetail) {
          ctx.font = font('body', 22, 600);
          ctx.fillStyle = c.muted;
          ctx.textBaseline = 'middle';
          ctx.fillText(it.detail!, 48 + 30, y + 72);
        }
        if (priceW) {
          ctx.font = font('tech', 28);
          ctx.textBaseline = 'middle';
          if (p.style === 'neon') neonGlow(ctx, acc(p).hex, k, () => fillSpaced(ctx, it.price!, W - 48, y + ROW / 2, 1, 'right'), 0.5, 0.5);
          else {
            ctx.fillStyle = c.accent;
            fillSpaced(ctx, it.price!, W - 48, y + ROW / 2, 1, 'right');
          }
        }
      });
      // pie: medios de pago
      if (pay.trim()) {
        const fy = HEAD + items.length * ROW + 10;
        ctx.fillStyle = c.line;
        ctx.fillRect(48, fy, W - 96, 1.5);
        ctx.font = font('tech', 14);
        ctx.fillStyle = c.muted;
        ctx.textBaseline = 'middle';
        fillSpaced(ctx, 'MEDIOS DE PAGO', 48, fy + 34, 3);
        chips(ctx, pay, 48, fy + 58, W - 96, c.ink);
      }
    },
  };
};

const DEFAULT_MENU: InfoItem[] = [
  { label: 'Gin tonic de autor', detail: 'Gin, tónica premium, pepino y pimienta rosa' },
  { label: 'Negroni', detail: 'Gin, vermut rosso y Campari, twist de naranja' },
  { label: 'Espumante para dos', detail: 'Botella fría con dos copas' },
  { label: 'Tabla para compartir', detail: 'Quesos, fiambres, frutos secos y pan tostado' },
];

const menu: Layout = (ctx, p) => {
  const W = 720;
  const items = (p.items?.length ? p.items : DEFAULT_MENU).slice(0, 8);
  const inner = W - 120;
  const title = fit(ctx, p.text || 'Carta de coctelería', { family: 'display', weight: 700, maxW: inner, maxH: 104, maxLines: 2, max: 40, min: 22, lineHeight: 1.18, upper: true, spacingEm: 0.04 });
  const titleH = title.lines.length * title.lineH;
  ctx.font = font('body', 21, 500);
  const blocks = items.map((it) => {
    const desc = it.detail?.trim() ? wrap(ctx, it.detail, inner, 0).slice(0, 2) : [];
    return { it, desc, h: 52 + desc.length * 28 + 26 };
  });
  const promo = p.sub?.trim() ?? '';
  const promoLines = promo ? (ctx.font = font('body', 22, 700), wrap(ctx, promo, inner - 150, 0).slice(0, 2)) : [];
  const TOP = 92 + titleH + 64;
  const PROMO = promo ? 40 + promoLines.length * 30 + 40 : 0;
  const H = TOP + blocks.reduce((s, b) => s + b.h, 0) + PROMO + 110;
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const c = plate(ctx, p, rr(0, 0, W, H, 30), W, H, k);
      // filete interior (carta impresa)
      ctx.strokeStyle = c.line;
      ctx.lineWidth = 1.5;
      ctx.stroke(rr(18, 18, W - 36, H - 36, 20));
      ctx.textBaseline = 'middle';
      ctx.font = font('tech', 15);
      ctx.fillStyle = c.accent;
      fillSpaced(ctx, (p.meta || 'SERVICIO A LA HABITACIÓN · 24 HS').toUpperCase(), W / 2, 64, 3, 'center');
      const ty = 92 + titleH / 2;
      if (p.style === 'neon') softGlow(ctx, acc(p).hex, k, () => drawBlock(ctx, title, 'display', 700, W / 2, ty));
      else {
        ctx.fillStyle = c.ink;
        drawBlock(ctx, title, 'display', 700, W / 2, ty);
      }
      // ornamento: línea — rombo — línea
      const oy = 92 + titleH + 30;
      ctx.fillStyle = c.accent;
      ctx.fillRect(W / 2 - 120, oy - 1, 96, 2);
      ctx.fillRect(W / 2 + 24, oy - 1, 96, 2);
      ctx.beginPath();
      ctx.moveTo(W / 2, oy - 8);
      ctx.lineTo(W / 2 + 8, oy);
      ctx.lineTo(W / 2, oy + 8);
      ctx.lineTo(W / 2 - 8, oy);
      ctx.fill();
      // ítems
      let y = TOP;
      for (const b of blocks) {
        const ny = y + 24;
        const priceTxt = b.it.price?.trim() ?? '';
        ctx.font = font('tech', 24);
        const pw = priceTxt ? ctx.measureText(priceTxt).width + 6 : 0;
        const name = fit(ctx, b.it.label, { family: 'body', weight: 800, maxW: inner - pw - 40, maxH: 36, maxLines: 1, max: 28, min: 17, upper: true, spacingEm: 0.03 });
        ctx.fillStyle = c.ink;
        drawBlock(ctx, name, 'body', 800, 60, ny, 'left');
        if (priceTxt) {
          ctx.font = font('body', name.size, 800);
          const nameW = measureSpaced(ctx, name.lines[0] ?? '', name.spacing);
          // puntos guía hasta el precio
          ctx.fillStyle = c.muted;
          for (let dx = 60 + nameW + 14; dx < W - 60 - pw - 12; dx += 10) ctx.fillRect(dx, ny + 8, 2.5, 2.5);
          ctx.font = font('tech', 24);
          ctx.fillStyle = c.accent;
          ctx.textAlign = 'right';
          ctx.fillText(priceTxt, W - 60, ny + 2);
          ctx.textAlign = 'left';
        }
        ctx.font = font('body', 21, 500);
        ctx.fillStyle = c.muted;
        b.desc.forEach((l, i) => ctx.fillText(l, 60, ny + 38 + i * 28));
        y += b.h;
      }
      // promo destacada
      if (promo) {
        const py = y + 14;
        const ph = PROMO - 28;
        const box = rr(48, py, W - 96, ph, 18);
        if (p.style === 'neon') neonStroke(ctx, box, acc(p).hex, 3, k, 0.6);
        else {
          ctx.fillStyle = p.style === 'paper' ? rgba(BRAND.ink, 0.06) : rgba(acc(p).hex, 0.16);
          ctx.fill(box);
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 2;
          ctx.stroke(box);
        }
        ctx.font = font('display', 17, 700);
        ctx.fillStyle = c.accent;
        fillSpaced(ctx, 'PROMO', 76, py + ph / 2, 4);
        ctx.font = font('body', 22, 700);
        ctx.fillStyle = c.ink;
        const top = py + ph / 2 - ((promoLines.length - 1) * 30) / 2;
        promoLines.forEach((l, i) => ctx.fillText(l, 196, top + i * 30));
      }
      drawLogo(ctx, W / 2, H - 58, 104, c.ink);
    },
  };
};

/* ───────────────────────── 11 · SOMBRA DE LECTURA (auto-contraste) ───────────────────────── */
const shade: Layout = (_ctx, p) => {
  const { w: W, h: H, alpha } = p.shade ?? { w: 900, h: 600, alpha: 0.55 };
  return {
    w: W,
    h: H,
    draw(ctx) {
      // elipse de borde muy suave: oscurece detrás del texto sin que se note un recuadro
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(W / 2, H / 2);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(8,8,10,${alpha})`);
      g.addColorStop(0.45, `rgba(8,8,10,${alpha * 0.82})`);
      g.addColorStop(0.75, `rgba(8,8,10,${alpha * 0.4})`);
      g.addColorStop(1, 'rgba(8,8,10,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  };
};

/* ───────────────────────── 12 · PLACA DE BENEFICIOS (íconos minimalistas) ───────────────────────── */

/** Íconos de línea para la placa de beneficios. */
export const ICONS: Record<string, string> = {
  bed: 'Suite / cama',
  jacuzzi: 'Jacuzzi',
  drink: 'Tragos',
  snack: 'Snacks',
  car: 'Cochera',
  clock: '24 horas',
  lock: 'Discreción',
  card: 'Medios de pago',
  cash: 'Efectivo / transferencia',
  sparkle: 'Higiene',
  tv: 'TV / música',
  snow: 'Climatización',
  chat: 'Mensaje / DM',
  shield: 'Seguridad',
};

/** Dibuja un ícono de línea centrado en (cx, cy) dentro de un cuadrado de lado s. */
export function drawIcon(ctx: CanvasRenderingContext2D, key: string, cx: number, cy: number, s: number, color: string) {
  ctx.save();
  ctx.translate(cx - s / 2, cy - s / 2);
  ctx.scale(s / 24, s / 24);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const P = (d: string) => ctx.stroke(new Path2D(d));
  switch (key) {
    case 'bed':
      P('M3 18V8 M3 14h18v4 M21 14v-2a3 3 0 0 0-3-3h-7v5 M7 11.5a1.6 1.6 0 1 0 0.01 0');
      break;
    case 'jacuzzi':
      P('M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z M6 19l-1 2 M18 19l1 2 M8 9c0-1.5 1.5-1.5 1.5-3 M12 9c0-1.5 1.5-1.5 1.5-3 M16 9c0-1.5 1.5-1.5 1.5-3');
      break;
    case 'drink':
      P('M5 4h14l-7 8z M12 12v7 M8 20h8 M15 4l2-2');
      break;
    case 'snack':
      P('M4 13h16a8 6 0 0 1-16 0z M8 9.5c1-1 2.5-1 3.5 0 M13 8c1-1 2.5-1 3.5 0 M3 13h18');
      break;
    case 'car':
      P('M4 16v-3l2-5h12l2 5v3z M4 16v2 M20 16v2 M7.5 13h.01 M16.5 13h.01 M6 8l1-3h10l1 3');
      break;
    case 'clock':
      P('M12 3a9 9 0 1 0 .01 0 M12 7v5l3 2');
      break;
    case 'lock':
      P('M6 11h12v9H6z M8.5 11V8a3.5 3.5 0 0 1 7 0v3 M12 15v2');
      break;
    case 'card':
      P('M3 6h18v12H3z M3 10h18 M6 15h4');
      break;
    case 'cash':
      P('M3 7h18v10H3z M12 9.5a2.5 2.5 0 1 0 .01 0 M6 10v4 M18 10v4');
      break;
    case 'sparkle':
      P('M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z');
      break;
    case 'tv':
      P('M3 6h18v11H3z M8 21h8 M12 17v4');
      break;
    case 'snow':
      P('M12 2v20 M3.5 7l17 10 M3.5 17l17-10 M9 4l3 2 3-2 M9 20l3-2 3 2');
      break;
    case 'chat':
      P('M4 5h16v11H9l-5 4z M8 10h8 M8 13h5');
      break;
    case 'shield':
      P('M12 3l8 3v6c0 4.5-3.5 7.5-8 9-4.5-1.5-8-4.5-8-9V6z M8.5 12l2.5 2.5 4.5-5');
      break;
    default:
      P('M12 4a8 8 0 1 0 .01 0 M9 12l2 2 4-4');
  }
  ctx.restore();
}

const DEFAULT_FEATURES: InfoItem[] = [
  { label: 'Suite climatizada', detail: 'Frío o calor a tu gusto', icon: 'snow' },
  { label: 'Higiene impecable', detail: 'Sábanas y toallas recién lavadas', icon: 'sparkle' },
  { label: 'Carta de tragos 24 hs', detail: 'A la habitación', icon: 'drink' },
  { label: 'Cochera privada', detail: 'Ingreso discreto', icon: 'car' },
];

const features: Layout = (ctx, p) => {
  const W = 780;
  const grid = p.variant === 'grid';
  const items = (p.items?.length ? p.items : DEFAULT_FEATURES).slice(0, grid ? 6 : 7);
  const title = fit(ctx, p.text || 'Qué incluye tu estadía', { family: 'display', weight: 700, maxW: W - 260, maxH: 96, maxLines: 2, max: 38, min: 20, lineHeight: 1.15, upper: true });
  // con título en dos líneas, el cuerpo baja para que la barrita de acento no lo subraye
  const HEAD = 170 + (title.lines.length > 1 ? 34 : 0);
  const ROW = 104;
  const cols = 2;
  const TILE = 172;
  const bodyH = grid ? Math.ceil(items.length / cols) * (TILE + 16) - 16 : items.length * ROW;
  const pay = p.sub?.trim() ?? '';
  ctx.font = font('body', 21, 700);
  const payW = pay.split(/\s*[·|,]\s*/).filter(Boolean).reduce((s, t) => s + ctx.measureText(t).width + 46, 0);
  const payRows = pay ? Math.max(1, Math.ceil(payW / (W - 96))) : 0;
  const FOOT = pay ? 60 + payRows * 54 : 36;
  const H = HEAD + bodyH + FOOT + 10;
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const c = plate(ctx, p, rr(0, 0, W, H, 34), W, H, k);
      ctx.textBaseline = 'middle';
      ctx.font = font('tech', 16);
      ctx.fillStyle = c.accent;
      fillSpaced(ctx, (p.meta || 'HOTEL GEA · 24 HS').toUpperCase(), 48, 56, 3);
      ctx.fillStyle = c.ink;
      drawBlock(ctx, title, 'display', 700, 48, 112 + (title.lines.length > 1 ? 10 : 0), 'left');
      drawLogo(ctx, W - 48 - 60, 62, 120, c.ink);
      ctx.fillStyle = c.accent;
      ctx.fillRect(48, HEAD - 22, 64, 3);
      if (grid) {
        const tw = (W - 96 - 16) / cols;
        items.forEach((it, i) => {
          const x = 48 + (i % cols) * (tw + 16);
          const y = HEAD + Math.floor(i / cols) * (TILE + 16);
          const tile = rr(x, y, tw, TILE, 20);
          ctx.fillStyle = p.style === 'paper' ? rgba(BRAND.ink, 0.05) : 'rgba(255,255,255,0.06)';
          ctx.fill(tile);
          ctx.strokeStyle = c.line;
          ctx.lineWidth = 1.5;
          ctx.stroke(tile);
          if (p.style === 'neon') neonGlow(ctx, acc(p).hex, k, () => drawIcon(ctx, it.icon ?? '', x + tw / 2, y + 58, 52, acc(p).hex), 0.5, 0.3);
          else drawIcon(ctx, it.icon ?? '', x + tw / 2, y + 58, 52, c.accent);
          const lb = fit(ctx, it.label, { family: 'body', weight: 800, maxW: tw - 28, maxH: 60, maxLines: 2, max: 25, min: 15, upper: true, lineHeight: 1.1 });
          ctx.fillStyle = c.ink;
          drawBlock(ctx, lb, 'body', 800, x + tw / 2, y + 128, 'center');
        });
      } else {
        items.forEach((it, i) => {
          const y = HEAD + i * ROW;
          if (i > 0) {
            ctx.fillStyle = c.line;
            ctx.fillRect(132, y, W - 180, 1.5);
          }
          const cy = y + ROW / 2;
          ctx.strokeStyle = c.accent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(80, cy, 32, 0, Math.PI * 2);
          ctx.stroke();
          drawIcon(ctx, it.icon ?? '', 80, cy, 34, c.ink);
          const has = !!it.detail?.trim();
          const lb = fit(ctx, it.label, { family: 'body', weight: 800, maxW: W - 200, maxH: 40, maxLines: 1, max: 29, min: 17, upper: true, spacingEm: 0.02 });
          ctx.fillStyle = c.ink;
          drawBlock(ctx, lb, 'body', 800, 132, cy - (has ? 15 : 0), 'left');
          if (has) {
            ctx.font = font('body', 21, 600);
            ctx.fillStyle = c.muted;
            ctx.textBaseline = 'middle';
            ctx.fillText(it.detail!, 132, cy + 20);
          }
        });
      }
      if (pay) {
        const fy = HEAD + bodyH + 18;
        ctx.fillStyle = c.line;
        ctx.fillRect(48, fy, W - 96, 1.5);
        chips(ctx, pay, 48, fy + 20, W - 96, c.ink);
      }
    },
  };
};

/* ───────────────────────── 13 · CAJA DE TEXTO MODULAR (banner · titular · píldora con estilo Pro) ───────────────────────── */

const PADS: Record<NonNullable<Look['padding']>, [number, number]> = { compact: [22, 14], normal: [36, 24], wide: [58, 40] };

/** Estilo por defecto de cada caja: se combina con lo que se edite en el Inspector Pro. */
const BOX_DEFAULTS: Record<'banner' | 'pill' | 'text', Look> = {
  banner: { align: 'left', bg: 'carbon', bgOpacity: 0.92, padding: 'normal', radius: 0, borderWidth: 0, borderColor: 'accent', dot: false, logo: 'left', logoSize: 130, line: 'top', lineWidth: 6 },
  pill: { align: 'left', bg: 'glass', bgOpacity: 1, padding: 'normal', radius: 999, borderWidth: 0, borderColor: 'accent', dot: true, logo: 'hidden', line: 'none' },
  text: { align: 'center', bg: 'transparent', bgOpacity: 0, padding: 'normal', radius: 24, borderWidth: 0, borderColor: 'accent', dot: false, logo: 'hidden', line: 'none' },
};

const lineHex = (c: LineColor | undefined, accent: string) => (c === 'white' ? '#FFFFFF' : c === 'carbon' ? '#121212' : c === 'burgundy' ? '#6B1834' : c === 'green' ? '#2EE59D' : accent);

/** Rectángulo con esquinas biseladas (badge industrial / pase VIP). */
function bevelPath(x: number, y: number, w: number, h: number, c: number) {
  const p = new Path2D();
  p.moveTo(x + c, y);
  p.lineTo(x + w - c, y);
  p.lineTo(x + w, y + c);
  p.lineTo(x + w, y + h - c);
  p.lineTo(x + w - c, y + h);
  p.lineTo(x + c, y + h);
  p.lineTo(x, y + h - c);
  p.lineTo(x, y + c);
  p.closePath();
  return p;
}

/** Contorno del contenedor: redondeado o biselado. */
function boxPath(W: number, H: number, L: Look, defRadius = 0) {
  if (L.bevel) return bevelPath(0, 0, W, H, Math.min(30, H / 3, W / 6));
  return rr(0, 0, W, H, Math.min(L.radius ?? defRadius, H / 2, W / 2));
}

/** Fondo del contenedor según la paleta GEA y la opacidad elegida. */
function paintBg(ctx: CanvasRenderingContext2D, L: Look, shape: Path2D, W: number, H: number, accent: string) {
  const op = L.bgOpacity ?? 1;
  if (!L.bg || L.bg === 'transparent' || op <= 0) return;
  ctx.save();
  ctx.globalAlpha = op;
  if (L.bg === 'glass') glass(ctx, shape, 0, 0, W, H, accent);
  else if (L.bg === 'gradient') {
    // degradado boutique: borgoña profundo → negro, con brillo sutil arriba
    const g = ctx.createLinearGradient(0, 0, W * 0.35, H);
    g.addColorStop(0, '#5A1430');
    g.addColorStop(0.55, '#2A0A17');
    g.addColorStop(1, '#0B0B0D');
    ctx.fillStyle = g;
    ctx.fill(shape);
    const sh = ctx.createLinearGradient(0, 0, 0, H * 0.6);
    sh.addColorStop(0, 'rgba(255,255,255,0.12)');
    sh.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sh;
    ctx.fill(shape);
    const gl = ctx.createRadialGradient(W, H, 0, W, H, Math.max(W, H) * 0.8);
    gl.addColorStop(0, rgba(accent, 0.22));
    gl.addColorStop(1, rgba(accent, 0));
    ctx.fillStyle = gl;
    ctx.fill(shape);
  } else {
    ctx.fillStyle = BG_COLORS[L.bg].hex;
    ctx.fill(shape);
  }
  ctx.restore();
}

/** Borde y resplandor neón del contenedor. */
function paintBorder(ctx: CanvasRenderingContext2D, L: Look, shape: Path2D, accent: string, k: number) {
  const bw = L.borderWidth ?? 0;
  if (bw <= 0) return;
  const c = lineHex(L.borderColor, accent);
  ctx.save();
  if (L.dashed) ctx.setLineDash([bw * 4, bw * 2.5]);
  ctx.strokeStyle = c;
  ctx.lineWidth = bw;
  ctx.shadowColor = c;
  ctx.shadowBlur = 36 * (L.glow ?? 0.5) * k;
  ctx.stroke(shape);
  const inner = L.double ? innerOf.get(shape) : undefined;
  if (inner) {
    ctx.shadowBlur = 0;
    ctx.strokeStyle = tint(c, 0.7);
    ctx.lineWidth = Math.max(1, bw * 0.4);
    ctx.stroke(shape);
    // segundo tubo interior: neón doble
    ctx.strokeStyle = c;
    ctx.shadowColor = c;
    ctx.shadowBlur = 24 * (L.glow ?? 0.5) * k;
    ctx.lineWidth = Math.max(1, bw * 0.55);
    ctx.stroke(inner);
  }
  ctx.restore();
}

/** Contorno interior para el doble neón (se registra al crear el contenedor). */
const innerOf = new WeakMap<Path2D, Path2D>();

const boxText: Layout = (ctx, p) => {
  const kind = p.kind === 'banner' ? 'banner' : p.kind === 'pill' ? 'pill' : 'text';
  const L: Look = { ...BOX_DEFAULTS[kind], ...p.look };
  const a = acc(p);
  const [padX, padY] = PADS[L.padding ?? 'normal'];
  const family: TextFont = p.font ?? 'body';
  const weight = 800;
  const base = kind === 'banner' ? 46 : kind === 'pill' ? 40 : family === 'display' ? 76 : 88;
  const defUpper = kind === 'banner' || family === 'display' || family === 'tech';
  const logoOn = kind === 'banner' && (L.logo ?? 'left') !== 'hidden';
  const logoW = logoOn ? (L.logoSize ?? 130) : 0;
  const logoH = logoOn ? logoHeight(logoW) : 0;
  const logoSide = logoOn && (L.logo === 'left' || L.logo === 'right');
  const logoTop = logoOn && L.logo === 'top';
  const dotR = 11;
  const dotSpace = L.dot ? dotR * 2 + 18 : 0;
  const sideSpace = (logoSide ? logoW + 30 : 0) + dotSpace;
  const defaultW = kind === 'banner' ? 984 : kind === 'pill' ? 1010 : 940;
  const fixedW = p.boxW ?? null;
  const maxContent = Math.max(80, (fixedW ?? defaultW) - padX * 2 - sideSpace);
  const main = fit(ctx, p.text || ' ', { family, weight, maxW: maxContent, maxH: 900, maxLines: 8, max: base, min: 16, lineHeight: kind === 'text' ? 1.04 : 1.1, spacingEm: defUpper ? 0.04 : 0, upper: defUpper });
  ctx.font = font(family, main.size, weight);
  const mainW = Math.max(...main.lines.map((l) => measureSpaced(ctx, l, main.spacing)));
  const sub = p.sub?.trim()
    ? fit(ctx, p.sub, { family, weight: 600, maxW: maxContent, maxH: 300, maxLines: 3, max: Math.max(20, Math.round(base * (kind === 'text' ? 0.42 : 0.54))), min: 16, lineHeight: 1.2, spacingEm: 0.09, upper: true })
    : null;
  let subW = 0;
  if (sub) {
    ctx.font = font(family, sub.size, 600);
    subW = Math.max(...sub.lines.map((l) => measureSpaced(ctx, l, sub.spacing)));
  }
  const gap = sub ? Math.round(main.size * 0.32) + 8 : 0;
  const blockW = Math.max(mainW, subW);
  const blockH = main.lines.length * main.lineH + (sub ? gap + sub.lines.length * sub.lineH : 0);
  const contentW = fixedW ? maxContent : Math.min(maxContent, blockW);
  const innerH = Math.max(blockH, logoSide ? logoH : 0, L.dot ? dotR * 2 : 0);
  const W = fixedW ?? contentW + sideSpace + padX * 2;
  const H = Math.max(kind === 'pill' ? 104 : 0, innerH + padY * 2 + (logoTop ? logoH + 22 : 0));
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const shape = boxPath(W, H, L);
      if (L.double) innerOf.set(shape, L.bevel ? bevelPath(12, 12, W - 24, H - 24, Math.max(4, Math.min(30, H / 3, W / 6) - 6)) : rr(12, 12, W - 24, H - 24, Math.max(0, Math.min((L.radius ?? 0) - 10, (H - 24) / 2, (W - 24) / 2))));
      paintBg(ctx, L, shape, W, H, a.hex);
      // línea de acento neón
      const lw = L.lineWidth ?? 6;
      if (L.line && L.line !== 'none' && lw > 0) {
        ctx.save();
        ctx.fillStyle = a.hex;
        ctx.strokeStyle = a.hex;
        ctx.shadowColor = a.hex;
        ctx.shadowBlur = 30 * (L.glow ?? 0.5) * k;
        if (L.line === 'outline') {
          ctx.lineWidth = lw;
          ctx.stroke(shape);
        } else {
          ctx.clip(shape);
          if (L.line === 'top') ctx.fillRect(0, 0, W, lw);
          else if (L.line === 'bottom') ctx.fillRect(0, H - lw, W, lw);
          else ctx.fillRect(0, 0, lw, H);
        }
        ctx.restore();
      }
      paintBorder(ctx, L, shape, a.hex, k);
      const lightBg = L.bg === 'white' && (L.bgOpacity ?? 1) > 0.5;
      const ink = lightBg || (L.bg === 'transparent' && p.style === 'paper') ? BRAND.ink : kind === 'text' && p.style === 'solid' && p.accent !== 'white' && L.bg === 'transparent' ? a.hex : '#FFFFFF';
      const top = padY + (logoTop ? logoH + 22 : 0);
      const areaH = H - top - padY;
      let cx = padX;
      if (logoOn) {
        const lx = L.logo === 'left' ? padX + logoW / 2 : L.logo === 'right' ? W - padX - logoW / 2 : W / 2;
        const ly = logoTop ? padY + logoH / 2 : H / 2;
        drawLogo(ctx, lx, ly, logoW, lightBg ? BRAND.ink : '#FFFFFF');
        if (L.logo === 'left') cx += logoW + 30;
      }
      const blockTop = top + (areaH - blockH) / 2;
      if (L.dot) {
        const dc = DOT_COLORS[L.dotColor ?? 'pink'].hex;
        ctx.save();
        ctx.fillStyle = dc;
        ctx.shadowColor = dc;
        ctx.shadowBlur = 18 * (L.glow ?? 0.5) * 2 * k;
        ctx.beginPath();
        ctx.arc(cx + dotR, blockTop + main.lineH / 2, dotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        cx += dotSpace;
      }
      const areaW = W - cx - padX - (logoOn && L.logo === 'right' ? logoW + 30 : 0);
      const align = logoTop && !p.look?.align ? 'center' : (L.align ?? 'left');
      const ax = align === 'left' ? cx : align === 'right' ? cx + areaW : cx + areaW / 2;
      const mainCy = blockTop + (main.lines.length * main.lineH) / 2;
      ctx.fillStyle = ink;
      if (p.style === 'neon' && !lightBg) neonGlow(ctx, a.hex, k, () => drawBlock(ctx, main, family, weight, ax, mainCy, align), kind === 'text' ? 1 : 0.35, kind === 'text' ? 0.78 : 0.95);
      else drawBlock(ctx, main, family, weight, ax, mainCy, align);
      if (sub) {
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.fillStyle = ink;
        drawBlock(ctx, sub, family, 600, ax, blockTop + main.lines.length * main.lineH + gap + (sub.lines.length * sub.lineH) / 2, align);
        ctx.restore();
      }
    },
  };
};

/* ───────────────────────── 14 · ÍCONOS Y SEÑALÉTICA ───────────────────────── */

export const SIGNS: Record<string, string> = {
  pin: 'Pin de ubicación',
  location: 'Ubicación',
  arrow: 'Flecha recta',
  arrowCurve: 'Flecha curva 90°',
  arrowBoth: 'Doble sentido',
  alert: 'Alerta / obra',
  clock24: 'Reloj 24 hs',
  drink: 'Copa / trago',
  jacuzzi: 'Jacuzzi / vapor',
  car: 'Auto / cochera',
  check: 'Check',
  cross: 'Cruz',
  curveLeft: 'Curva suave izquierda',
  curveRight: 'Curva suave derecha',
  uturn: 'Retome / U',
  roundabout: 'Rotonda',
  trafficLight: 'Semáforo',
  barrier: 'Barrera / desvío',
  pinPulse: 'Pin con pulso',
  compass: 'Brújula / Norte',
  chatPhone: 'WhatsApp / mensaje',
  camera: 'Instagram / cámara',
  wifi: 'Wi-Fi',
  music: 'Música / ambiente',
  bed: 'Cama / suite',
  key: 'Llave',
  lock: 'Candado / privacidad',
  fire: 'Fuego / temperatura',
  cheers: 'Copas brindando',
};

/** Señales de trazo sin disco (flechas curvas, retome, pin con pulso). */
const STROKE_SIGNS: Record<string, string[]> = {
  curveRight: ['M5 21C5 12 9 7.5 17.5 7.5', 'M13.6 3.6l4 3.9-4 3.9'],
  curveLeft: ['M19 21C19 12 15 7.5 6.5 7.5', 'M10.4 3.6l-4 3.9 4 3.9'],
  uturn: ['M7 21.5V10a5 5 0 0 1 10 0v7.5', 'M13.2 14.2l3.8 3.8 3.8-3.8'],
  pinPulse: ['M5.5 20.2a6.5 2.2 0 1 0 13 0a6.5 2.2 0 1 0-13 0', 'M2.5 20.2a9.5 3.3 0 1 0 19 0a9.5 3.3 0 1 0-19 0'],
};

/** Glifos de trazo dentro del disco (24×24). Devuelve false si no es uno de estos. */
function extraGlyph(ctx: CanvasRenderingContext2D, key: string) {
  const P = (d: string) => ctx.stroke(new Path2D(d));
  const F = (d: string) => ctx.fill(new Path2D(d));
  const dot = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  switch (key) {
    case 'roundabout':
      P('M12 6.5a5.5 5.5 0 1 1-5.2 3.7');
      P('M4.4 7.6l2.4 2.6 3.1-1.4');
      P('M12 1.5v3 M12 19.5v3 M1.5 12h3 M19.5 12h3');
      dot(12, 12, 1.4);
      return true;
    case 'trafficLight':
      P('M10 2.5h4a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z M12 19.5v3');
      dot(12, 6.5, 1.7);
      ctx.save();
      ctx.globalAlpha = 0.45;
      dot(12, 11, 1.7);
      dot(12, 15.5, 1.7);
      ctx.restore();
      return true;
    case 'barrier':
      P('M2.5 8h19v6h-19z M5.5 14v7.5 M18.5 14v7.5 M3.5 21.5h4 M16.5 21.5h4');
      P('M7 8l-3 6 M12 8l-3 6 M17 8l-3 6 M21.5 9l-2.5 5');
      return true;
    case 'compass':
      P('M12 2.5a9.5 9.5 0 1 0 .01 0');
      F('M12 5l2.6 7h-5.2z');
      P('M9.4 12L12 19l2.6-7');
      return true;
    case 'chatPhone':
      P('M12 2.8a9.2 9.2 0 0 0-7.9 13.9L2.8 21.2l4.6-1.2A9.2 9.2 0 1 0 12 2.8z');
      F('M8.6 7.6c-.4.3-1 1-.9 2.1.2 2.6 3.6 6 6.4 6.4 1 .1 1.8-.5 2.1-.9l-.2-1.2-2.2-1-1 1c-1.3-.6-2.3-1.6-2.9-2.9l1-1-1-2.2z');
      return true;
    case 'camera':
      P('M8 3.5h8a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-4.5 4.5H8A4.5 4.5 0 0 1 3.5 16V8A4.5 4.5 0 0 1 8 3.5z');
      P('M12 8.2a3.8 3.8 0 1 0 .01 0');
      dot(16.8, 7.2, 1.1);
      return true;
    case 'wifi':
      P('M2.8 9.4a13 13 0 0 1 18.4 0 M5.9 12.7a8.6 8.6 0 0 1 12.2 0 M9 15.9a4.2 4.2 0 0 1 6 0');
      dot(12, 19, 1.5);
      return true;
    case 'music':
      P('M9 18V5.5l11-2.3v12.6');
      dot(6.5, 18, 2.6);
      dot(17.5, 15.8, 2.6);
      return true;
    case 'key':
      P('M7.5 8a4 4 0 1 0 .01 0 M11.5 12H21 M18.2 12v3.6 M15.2 12v2.6');
      return true;
    case 'fire':
      P('M12 21.5c-4 0-6.6-2.7-6.6-6.3 0-3.6 3-5.6 4-9.7 2.4 1.6 3.5 3.6 3.5 5.4 1-.8 1.6-2 1.6-3.3 2.4 2 4.1 4.4 4.1 7.6 0 3.6-2.6 6.3-6.6 6.3z');
      P('M12 21.5c-1.7 0-2.8-1.1-2.8-2.7 0-1.8 1.6-2.8 2.4-4.6 1.6 1.4 3.2 2.6 3.2 4.6 0 1.6-1.1 2.7-2.8 2.7z');
      return true;
    case 'cheers':
      P('M4.2 3.6l5.2 1.5-1.7 5.6a2.7 2.7 0 0 1-5.2-1.5z M5.4 11.5L3.9 17 M1.9 16.4l4 1.2');
      P('M19.8 3.6l-5.2 1.5 1.7 5.6a2.7 2.7 0 0 0 5.2-1.5z M18.6 11.5l1.5 5.5 M22.1 16.4l-4 1.2');
      P('M12 2v2.6 M10.4 5.6l-1-1 M13.6 5.6l1-1');
      return true;
  }
  return false;
}

/** Formas sin disco de fondo (se ven mejor como silueta). */
const SHAPE_SIGNS = ['pin', 'arrow', 'arrowCurve', 'arrowBoth'];

const SIGN_PATHS: Record<string, { fill?: string; stroke?: string; hole?: [number, number, number] }> = {
  pin: { fill: 'M12 22.5s7.2-7.3 7.2-12.7A7.2 7.2 0 0 0 4.8 9.8C4.8 15.2 12 22.5 12 22.5z', hole: [12, 9.8, 2.7] },
  arrow: { fill: 'M2.5 9.4h11.2V4.6L21.5 12l-7.8 7.4v-4.8H2.5z' },
  arrowCurve: { fill: 'M3.5 21v-7.2A6.8 6.8 0 0 1 10.3 7h5.2V2.6l6.2 6.2-6.2 6.2v-4.4h-5.2a2.9 2.9 0 0 0-2.9 2.9V21z' },
  arrowBoth: { fill: 'M1.5 12l5.6-5.6v3.4h9.8V6.4l5.6 5.6-5.6 5.6v-3.4H7.1v3.4z' },
};

const icon: Layout = (_ctx, p) => {
  const S = 300;
  const key = p.icon ?? 'pin';
  const strokeSign = STROKE_SIGNS[key];
  const shapeOnly = SHAPE_SIGNS.includes(key) || !!strokeSign;
  const a = acc(p);
  return {
    w: S,
    h: S,
    draw(ctx, k) {
      const neon = p.style === 'neon';
      const paper = p.style === 'paper';
      const solid = p.style === 'solid';
      // disco de fondo para los íconos de servicio / aviso
      if (!shapeOnly) {
        const disc = new Path2D();
        disc.arc(S / 2, S / 2, S / 2 - 6, 0, Math.PI * 2);
        if (p.style === 'glass') glass(ctx, disc, 0, 0, S, S, a.hex);
        else if (solid) dropShadow(ctx, k, () => ((ctx.fillStyle = p.accent === 'white' ? '#FFFFFF' : a.hex), ctx.fill(disc)), 0.35);
        else if (paper) dropShadow(ctx, k, () => ((ctx.fillStyle = BRAND.bone), ctx.fill(disc)), 0.35);
        else {
          ctx.fillStyle = 'rgba(14,14,14,0.72)';
          ctx.fill(disc);
          neonStroke(ctx, disc, a.hex, 5, k, 0.7);
        }
      }
      const glyph = solid ? (p.accent === 'white' ? BRAND.ink : '#FFFFFF') : paper ? BRAND.ink : neon ? tint(a.hex, 0.35) : '#FFFFFF';
      const sc = shapeOnly ? S / 24 : (S * 0.56) / 24;
      const off = shapeOnly ? 0 : S * 0.22;
      const sp = SIGN_PATHS[key];
      ctx.save();
      ctx.translate(off, off);
      ctx.scale(sc, sc);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const glowOn = neon || p.style === 'glass';
      if (strokeSign) {
        const paths = strokeSign.map((d) => new Path2D(d));
        const main = paper ? BRAND.ink : p.style === 'glass' ? '#FFFFFF' : p.accent === 'white' ? '#FFFFFF' : a.hex;
        if (key === 'pinPulse') {
          const pin = new Path2D('M12 17s4.8-4.9 4.8-8.5A4.8 4.8 0 0 0 7.2 8.5C7.2 12.1 12 17 12 17z');
          pin.arc(12, 8.5, 1.8, 0, Math.PI * 2, true);
          ctx.save();
          ctx.fillStyle = main;
          if (glowOn) {
            ctx.shadowColor = a.hex;
            ctx.shadowBlur = 22 * k * glowFactor();
          }
          ctx.fill(pin, 'evenodd');
          ctx.restore();
        }
        paths.forEach((path, i) => {
          if (paper) {
            ctx.strokeStyle = BRAND.bone;
            ctx.lineWidth = 4.2;
            ctx.stroke(path);
          }
          ctx.save();
          if (key === 'pinPulse') ctx.globalAlpha = i ? 0.45 : 0.85;
          if (glowOn) {
            ctx.shadowColor = a.hex;
            ctx.shadowBlur = 24 * k * glowFactor();
          } else if (!paper) {
            ctx.shadowColor = 'rgba(0,0,0,0.4)';
            ctx.shadowBlur = 10 * k;
          }
          ctx.strokeStyle = main;
          ctx.lineWidth = key === 'pinPulse' ? 1.1 : 2.6;
          ctx.stroke(path);
          if (neon) {
            ctx.shadowBlur = 0;
            ctx.strokeStyle = tint(a.hex, 0.7);
            ctx.lineWidth = key === 'pinPulse' ? 0.45 : 1;
            ctx.stroke(path);
          }
          ctx.restore();
        });
        ctx.restore();
        return;
      }
      if (sp) {
        const path = new Path2D(sp.fill);
        if (sp.hole) path.arc(sp.hole[0], sp.hole[1], sp.hole[2], 0, Math.PI * 2, true);
        if (neon) {
          ctx.shadowColor = a.hex;
          ctx.shadowBlur = 26 * k * glowFactor();
          ctx.fillStyle = rgba(a.hex, 0.22);
          ctx.fill(path, 'evenodd');
          ctx.strokeStyle = a.hex;
          ctx.lineWidth = 1.3;
          ctx.stroke(path);
          ctx.shadowBlur = 0;
          ctx.strokeStyle = tint(a.hex, 0.7);
          ctx.lineWidth = 0.55;
          ctx.stroke(path);
        } else if (p.style === 'glass') {
          ctx.fillStyle = 'rgba(20,20,24,0.62)';
          ctx.fill(path, 'evenodd');
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 0.9;
          ctx.stroke(path);
        } else {
          ctx.shadowColor = 'rgba(0,0,0,0.4)';
          ctx.shadowBlur = 14 * k;
          ctx.shadowOffsetY = 4 * k;
          ctx.fillStyle = paper ? BRAND.bone : p.accent === 'white' ? '#FFFFFF' : a.hex;
          ctx.fill(path, 'evenodd');
          if (paper) {
            ctx.shadowColor = 'transparent';
            ctx.strokeStyle = BRAND.ink;
            ctx.lineWidth = 1;
            ctx.stroke(path);
          }
        }
        ctx.restore();
        return;
      }
      if (glowOn) {
        ctx.shadowColor = a.hex;
        ctx.shadowBlur = 16 * k * glowFactor();
      }
      ctx.strokeStyle = glyph;
      ctx.fillStyle = glyph;
      ctx.lineWidth = 1.9;
      const P = (d: string) => ctx.stroke(new Path2D(d));
      switch (key) {
        case 'location':
          P('M12 3.5a8.5 8.5 0 1 0 .01 0 M12 1v4 M12 19v4 M1 12h4 M19 12h4');
          ctx.beginPath();
          ctx.arc(12, 12, 3, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'alert':
          P('M12 3.2L22 20.5H2z M12 9.5v5.2');
          ctx.beginPath();
          ctx.arc(12, 17.4, 1.2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'clock24':
          P('M12 2.5a9.5 9.5 0 1 0 .01 0');
          ctx.shadowBlur = 0;
          ctx.font = `800 7.4px ${FONTS.body}, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('24', 12, 11.2);
          ctx.font = `700 3.2px ${FONTS.body}, sans-serif`;
          ctx.fillText('HS', 12, 16.2);
          break;
        case 'check':
          ctx.lineWidth = 2.6;
          P('M5 12.5l4.5 4.6L19.2 7');
          break;
        case 'cross':
          ctx.lineWidth = 2.6;
          P('M6.2 6.2l11.6 11.6 M17.8 6.2L6.2 17.8');
          break;
        default:
          if (extraGlyph(ctx, key)) break;
          ctx.restore();
          ctx.save();
          if (glowOn) {
            ctx.shadowColor = a.hex;
            ctx.shadowBlur = 16 * k * glowFactor();
          }
          drawIcon(ctx, key, S / 2, S / 2, S * 0.56, glyph);
      }
      ctx.restore();
    },
  };
};

/* ───────────────────────── 15 · MARCO PARA FOTO O MAPA ───────────────────────── */

const frameImgs = new Map<string, HTMLImageElement | Promise<HTMLImageElement | null>>();

/** Carga (una vez) la imagen del marco; al terminar limpia la caché y avisa para redibujar. */
function loadFrameImage(id: string): Promise<HTMLImageElement | null> {
  const hit = frameImgs.get(id);
  if (hit instanceof HTMLImageElement) return Promise.resolve(hit);
  if (hit) return hit;
  const p = mediaUrl(id).then(
    (url) =>
      new Promise<HTMLImageElement | null>((res) => {
        if (!url) return res(null);
        const img = new Image();
        img.onload = () => {
          frameImgs.set(id, img);
          cache.clear();
          if (typeof window !== 'undefined') window.dispatchEvent(new Event('gea:sticker-asset'));
          res(img);
        };
        img.onerror = () => res(null);
        img.src = url;
      }),
  );
  frameImgs.set(id, p);
  return p;
}

/** Antes de exportar: asegura que las imágenes (y videos) de los marcos estén cargadas. */
export async function preloadStickerAssets(layers: { props: StickerProps }[]) {
  await Promise.all(
    layers
      .filter((l) => l.props.kind === 'frame' && l.props.mediaId)
      .map((l) => (l.props.mediaKind === 'video' ? acquireFrameVideo(l.props.mediaId!) : loadFrameImage(l.props.mediaId!))),
  );
}

/* video dentro del marco: un <video> compartido en loop, sin sonido */
const frameVids = new Set<string>();
function acquireFrameVideo(id: string) {
  if (frameVids.has(id)) return Promise.resolve(peekMedia(id, 'video'));
  frameVids.add(id);
  return acquireMedia(id, 'video').then((v) => {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('gea:sticker-asset'));
    return v;
  });
}

/** Video cargado de un marco (o null mientras carga: lo pide la primera vez). */
export function frameVideo(p: StickerProps): HTMLVideoElement | null {
  if (p.kind !== 'frame' || p.mediaKind !== 'video' || !p.mediaId) return null;
  const v = peekMedia(p.mediaId, 'video');
  if (!v) acquireFrameVideo(p.mediaId);
  return v instanceof HTMLVideoElement ? v : null;
}

/** Geometría de la ventana del marco (donde va la foto o el video), en coordenadas del sticker. */
export function frameWindow(p: StickerProps) {
  const W = p.boxW ?? 860;
  const H = p.frameH ?? 860;
  const shape = p.frameShape ?? 'rounded';
  const polaroid = shape === 'polaroid';
  const capH = polaroid ? Math.max(110, Math.min(220, H * 0.2)) : 0;
  const side = polaroid ? Math.max(22, W * 0.035) : 0;
  const R = p.look?.radius ?? 32;
  const inset = polaroid ? side : p.style === 'paper' ? 26 : 0;
  const ix = inset;
  const iy = inset;
  const iw = W - inset * 2;
  const ih = H - inset * 2 - capH + (polaroid ? side * 0.2 : 0);
  const path = polaroid ? rr(ix, iy, iw, ih, 4) : frameOutline(shape, ix, iy, iw, ih, Math.max(0, R - inset / 2));
  return { W, H, ix, iy, iw, ih, path, capH, side, R, shape, polaroid };
}

/** Dibuja una foto o video "cover" dentro de la ventana, con el zoom y encuadre del marco. */
export function drawCover(ctx: CanvasRenderingContext2D, src: CanvasImageSource, sw: number, sh: number, p: StickerProps, win: { ix: number; iy: number; iw: number; ih: number }) {
  if (!sw || !sh) return;
  const { ix, iy, iw, ih } = win;
  const s = Math.max(iw / sw, ih / sh) * Math.max(1, p.imgZoom ?? 1);
  const dw = sw * s;
  const dh = sh * s;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, ix - (dw - iw) / 2 - ((p.imgX ?? 0) * (dw - iw)) / 2, iy - (dh - ih) / 2 - ((p.imgY ?? 0) * (dh - ih)) / 2, dw, dh);
}

export const FRAME_SHAPES: Record<NonNullable<StickerProps['frameShape']>, string> = {
  rounded: 'Rectángulo redondeado',
  arch: 'Arco boutique',
  circle: 'Círculo',
  polaroid: 'Polaroid oscura',
};

/** Contorno de una silueta de marco dentro de x,y,w,h. */
function frameOutline(shape: NonNullable<StickerProps['frameShape']>, x: number, y: number, w: number, h: number, R: number) {
  if (shape === 'circle') {
    const p = new Path2D();
    p.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    return p;
  }
  if (shape === 'arch') {
    // arco de medio punto arriba, base apenas redondeada
    // en marcos apaisados el arco se achata (elíptico) para no salirse de la caja
    const r = Math.min(w / 2, h * 0.6);
    const br = Math.min(R, 24, w / 4);
    const p = new Path2D();
    p.moveTo(x, y + r);
    p.ellipse(x + w / 2, y + r, w / 2, r, 0, Math.PI, 0);
    p.lineTo(x + w, y + h - br);
    p.arcTo(x + w, y + h, x + w - br, y + h, br);
    p.lineTo(x + br, y + h);
    p.arcTo(x, y + h, x, y + h - br, br);
    p.closePath();
    return p;
  }
  return rr(x, y, w, h, Math.max(0, Math.min(R, w / 2, h / 2)));
}

const frame: Layout = (ctx, p) => {
  const W = p.boxW ?? 860;
  const H = p.frameH ?? 860;
  const a = acc(p);
  const shape = p.frameShape ?? 'rounded';
  const isVideo = p.mediaKind === 'video' && !!p.mediaId;
  const img = p.mediaId && !isVideo ? frameImgs.get(p.mediaId) : undefined;
  if (p.mediaId && !isVideo && !img) loadFrameImage(p.mediaId);
  const win = frameWindow(p);
  const { polaroid, capH, side } = win;
  const caption = polaroid && p.text?.trim() ? fit(ctx, p.text, { family: p.font ?? 'serif', weight: 700, maxW: W - side * 2 - 20, maxH: capH - 30, maxLines: 2, max: 46, min: 16, lineHeight: 1.1 }) : null;
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const R = p.look?.radius ?? 32;
      const paper = p.style === 'paper';
      const outer = polaroid ? rr(0, 0, W, H, Math.min(10, R)) : frameOutline(shape, 0, 0, W, H, R);
      // cuerpo del marco: papel / polaroid oscura
      if (polaroid) {
        dropShadow(ctx, k, () => {
          const g = ctx.createLinearGradient(0, 0, W, H);
          g.addColorStop(0, paper ? '#F4EFE6' : '#1E1E22');
          g.addColorStop(1, paper ? '#E4DCCD' : '#0E0E10');
          ctx.fillStyle = g;
          ctx.fill(outer);
        }, 0.5);
      } else if (paper) dropShadow(ctx, k, () => ((ctx.fillStyle = BRAND.bone), ctx.fill(outer)));
      const { ix, iy, iw, ih } = win;
      const inner = win.path;
      ctx.save();
      ctx.clip(inner);
      if (isVideo) {
        // ventana transparente: el video se dibuja por debajo en cada cuadro (drawLayer) y el borde queda encima
        ctx.clearRect(ix - 2, iy - 2, iw + 4, ih + 4);
      } else if (img instanceof HTMLImageElement) {
        drawCover(ctx, img, img.naturalWidth, img.naturalHeight, p, win);
      } else {
        // lugar reservado: se ve en la pizarra para saber dónde va la foto o el mapa
        ctx.fillStyle = 'rgba(18,18,22,0.78)';
        ctx.fillRect(0, 0, W, H);
        ctx.setLineDash([14, 12]);
        ctx.strokeStyle = 'rgba(255,255,255,0.32)';
        ctx.lineWidth = 3;
        ctx.stroke(polaroid ? rr(ix + 22, iy + 22, iw - 44, ih - 44, 4) : frameOutline(shape, ix + 26, iy + 26, iw - 52, ih - 52, Math.max(0, R - 20)));
        ctx.setLineDash([]);
        const cy = iy + ih / 2 + (shape === 'arch' ? ih * 0.08 : 0);
        const small = Math.min(iw, ih) < 420;
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.font = font('body', small ? 28 : 40, 800);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FOTO O MAPA', ix + iw / 2, cy + 50);
        ctx.font = font('body', small ? 18 : 24, 600);
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillText('Tocá dos veces para elegir la imagen', ix + iw / 2, cy + (small ? 88 : 98));
        ctx.save();
        ctx.translate(ix + iw / 2 - 50, cy - 120);
        ctx.scale(100 / 24, 100 / 24);
        ctx.fillStyle = rgba(a.hex, 0.85);
        const pin = new Path2D(SIGN_PATHS.pin.fill);
        pin.arc(12, 9.8, 2.7, 0, Math.PI * 2, true);
        ctx.fill(pin, 'evenodd');
        ctx.restore();
      }
      ctx.restore();
      // epígrafe de la polaroid
      if (polaroid) {
        const capY = iy + ih + (H - iy - ih) / 2;
        if (caption) {
          ctx.fillStyle = paper ? BRAND.ink : '#F2F2F2';
          drawBlock(ctx, caption, p.font ?? 'serif', 700, W / 2, capY);
        } else {
          ctx.fillStyle = paper ? rgba(BRAND.ink, 0.35) : 'rgba(255,255,255,0.28)';
          ctx.font = font('body', 22, 600);
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('Epígrafe (escribilo en el Inspector)', W / 2, capY);
        }
      }
      // borde según estilo (o el del Inspector Pro)
      const L = p.look;
      const edge = polaroid ? inner : outer;
      if (L?.borderWidth) paintBorder(ctx, L, outer, a.hex, k);
      else if (p.style === 'neon') neonStroke(ctx, polaroid ? outer : edge, a.hex, polaroid ? 4 : 6, k);
      else if (p.style === 'glass') {
        ctx.save();
        ctx.lineWidth = 4;
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, 'rgba(255,255,255,0.75)');
        g.addColorStop(1, rgba(a.hex, 0.7));
        ctx.strokeStyle = g;
        ctx.stroke(outer);
        ctx.restore();
      } else if (p.style === 'solid' && !polaroid) {
        ctx.save();
        ctx.lineWidth = 12;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke(outer);
        ctx.restore();
      }
    },
  };
};

/* ───────────────────────── 16 · FORMAS, LÍNEAS, DIVISORIAS Y LUZ ───────────────────────── */

export const SHAPES: Record<string, { name: string; w: number; h: number; line?: boolean }> = {
  rect: { name: 'Rectángulo', w: 640, h: 420 },
  circle: { name: 'Círculo / óvalo', w: 480, h: 480 },
  capsule: { name: 'Cápsula', w: 720, h: 200 },
  triangle: { name: 'Triángulo', w: 500, h: 440 },
  diamond: { name: 'Rombo', w: 440, h: 440 },
  star4: { name: 'Destello 4 puntas', w: 380, h: 380 },
  star5: { name: 'Estrella', w: 380, h: 380 },
  stars5: { name: '5 estrellas', w: 760, h: 150 },
  arc: { name: 'Arco', w: 640, h: 320 },
  semicircle: { name: 'Semicírculo', w: 640, h: 320 },
  line: { name: 'Línea sólida', w: 820, h: 40, line: true },
  lineDashed: { name: 'Línea punteada', w: 820, h: 40, line: true },
  lineDots: { name: 'Línea con puntos', w: 820, h: 50, line: true },
  lineArrow: { name: 'Línea con flecha', w: 820, h: 80, line: true },
  divider: { name: 'Divisoria ornamental', w: 820, h: 80, line: true },
  divider2: { name: 'Divisoria destello', w: 820, h: 90, line: true },
  corners: { name: 'Marco esquinero (visor)', w: 720, h: 720 },
  orb: { name: 'Halo de luz', w: 760, h: 760 },
};

function star5Path(cx: number, cy: number, r: number) {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const x = cx + Math.cos(ang) * rad;
    const y = cy + Math.sin(ang) * rad * 1.02;
    if (i) p.lineTo(x, y);
    else p.moveTo(x, y);
  }
  p.closePath();
  return p;
}

function star4Path(cx: number, cy: number, rx: number, ry: number) {
  const p = new Path2D();
  const ix = rx * 0.2;
  const iy = ry * 0.2;
  p.moveTo(cx, cy - ry);
  p.quadraticCurveTo(cx + ix * 0.4, cy - iy * 0.4, cx + rx, cy);
  p.quadraticCurveTo(cx + ix * 0.4, cy + iy * 0.4, cx, cy + ry);
  p.quadraticCurveTo(cx - ix * 0.4, cy + iy * 0.4, cx - rx, cy);
  p.quadraticCurveTo(cx - ix * 0.4, cy - iy * 0.4, cx, cy - ry);
  p.closePath();
  return p;
}

/** Pinta un trazo/relleno según el estilo del sticker (neón, vidrio, sólido, papel). */
function paintShape(ctx: CanvasRenderingContext2D, p: StickerProps, path: Path2D, k: number, o: { closed: boolean; sw: number; dash?: number[]; W: number; H: number }) {
  const a = acc(p);
  const L = p.look ?? {};
  const hex = p.accent === 'white' ? '#FFFFFF' : a.hex;
  const fillOp = L.bgOpacity;
  ctx.save();
  if (o.dash) ctx.setLineDash(o.dash);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (p.style === 'neon') {
    if (o.closed) {
      ctx.fillStyle = rgba(a.hex, fillOp ?? 0.1);
      ctx.fill(path);
    }
    neonStroke(ctx, path, a.hex, o.sw, k);
    if (L.double && o.closed) {
      ctx.save();
      ctx.translate(o.W / 2, o.H / 2);
      ctx.scale(0.9, 0.9);
      ctx.translate(-o.W / 2, -o.H / 2);
      neonStroke(ctx, path, a.hex, o.sw * 0.6, k, 0.6);
      ctx.restore();
    }
  } else if (p.style === 'glass') {
    if (o.closed) {
      ctx.globalAlpha = fillOp ?? 1;
      glass(ctx, path, 0, 0, o.W, o.H, a.hex);
      ctx.globalAlpha = 1;
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.shadowColor = rgba(a.hex, 0.8);
      ctx.shadowBlur = 14 * k * glowFactor();
      ctx.lineWidth = o.sw;
      ctx.stroke(path);
    }
  } else if (p.style === 'solid') {
    if (o.closed) {
      dropShadow(ctx, k, () => {
        ctx.globalAlpha = fillOp ?? 1;
        ctx.fillStyle = hex;
        ctx.fill(path);
      }, 0.35);
    } else {
      ctx.strokeStyle = hex;
      ctx.lineWidth = o.sw;
      ctx.stroke(path);
    }
  } else {
    if (o.closed) {
      dropShadow(ctx, k, () => {
        ctx.globalAlpha = fillOp ?? 1;
        ctx.fillStyle = BRAND.bone;
        ctx.fill(path);
      }, 0.3);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = BRAND.ink;
    ctx.lineWidth = Math.max(2, o.sw * 0.6);
    ctx.stroke(path);
  }
  ctx.restore();
}

const shape: Layout = (ctx, p) => {
  const key = p.icon && SHAPES[p.icon] ? p.icon : 'rect';
  const def = SHAPES[key];
  const W = p.boxW ?? def.w;
  const H = p.frameH ?? def.h;
  const a = acc(p);
  const L = p.look ?? {};
  const sw = L.lineWidth ?? (def.line ? 6 : 6);
  const label = p.text?.trim()
    ? fit(ctx, p.text, { family: p.font ?? 'body', weight: 800, maxW: Math.max(60, W * 0.8), maxH: Math.max(30, H * 0.7), maxLines: 4, max: 64, min: 14, lineHeight: 1.1, upper: true, spacingEm: 0.04 })
    : null;
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const i = sw / 2 + 2;
      const cx = W / 2;
      const cy = H / 2;
      const P = new Path2D();
      let closed = true;
      let dash: number[] | undefined = L.dashed ? [sw * 3, sw * 2.2] : undefined;
      switch (key) {
        case 'rect':
          P.addPath(L.bevel ? bevelPath(i, i, W - i * 2, H - i * 2, Math.min(48, W / 5, H / 5)) : rr(i, i, W - i * 2, H - i * 2, Math.min(L.radius ?? 18, (W - i * 2) / 2, (H - i * 2) / 2)));
          break;
        case 'circle':
          P.ellipse(cx, cy, W / 2 - i, H / 2 - i, 0, 0, Math.PI * 2);
          break;
        case 'capsule':
          P.addPath(rr(i, i, W - i * 2, H - i * 2, Math.min(W, H) / 2 - i));
          break;
        case 'triangle':
          P.moveTo(cx, i);
          P.lineTo(W - i, H - i);
          P.lineTo(i, H - i);
          P.closePath();
          break;
        case 'diamond':
          P.moveTo(cx, i);
          P.lineTo(W - i, cy);
          P.lineTo(cx, H - i);
          P.lineTo(i, cy);
          P.closePath();
          break;
        case 'star4':
          P.addPath(star4Path(cx, cy, W / 2 - i, H / 2 - i));
          break;
        case 'star5':
          P.addPath(star5Path(cx, cy + Math.min(W, H) * 0.04, Math.min(W, H) / 2 - i));
          break;
        case 'stars5': {
          const r = Math.min(H / 2 - i, (W - i * 2) / 10.6);
          const gap = (W - i * 2 - r * 10) / 4;
          for (let n = 0; n < 5; n++) P.addPath(star5Path(i + r + n * (r * 2 + gap), cy + r * 0.04, r));
          break;
        }
        case 'arc':
          closed = false;
          P.ellipse(cx, H - i, W / 2 - i, H - i * 2, 0, Math.PI, Math.PI * 2);
          break;
        case 'semicircle':
          P.ellipse(cx, H - i, W / 2 - i, H - i * 2, 0, Math.PI, Math.PI * 2);
          P.closePath();
          break;
        case 'line':
        case 'lineDashed':
        case 'lineDots':
        case 'lineArrow': {
          closed = false;
          const x0 = key === 'lineDots' ? 18 + sw : i;
          const x1 = key === 'lineArrow' ? W - i - 4 : key === 'lineDots' ? W - 18 - sw : W - i;
          P.moveTo(x0, cy);
          P.lineTo(x1, cy);
          if (key === 'lineDashed') dash = [sw * 3, sw * 2.4];
          if (key === 'lineArrow') {
            const ah = Math.min(H / 2 - 4, 26 + sw * 2);
            P.moveTo(W - i - ah * 1.1, cy - ah);
            P.lineTo(W - i - 4, cy);
            P.lineTo(W - i - ah * 1.1, cy + ah);
          }
          break;
        }
        case 'divider':
        case 'divider2': {
          closed = false;
          const g = key === 'divider' ? 34 : 46;
          P.moveTo(i, cy);
          P.lineTo(cx - g - 16, cy);
          P.moveTo(cx + g + 16, cy);
          P.lineTo(W - i, cy);
          break;
        }
        case 'corners': {
          closed = false;
          const len = Math.min(W, H) * 0.2;
          const r = 16;
          const c4: [number, number, number, number][] = [
            [i, i, 1, 1],
            [W - i, i, -1, 1],
            [W - i, H - i, -1, -1],
            [i, H - i, 1, -1],
          ];
          for (const [x, y, dx, dy] of c4) {
            P.moveTo(x, y + dy * len);
            P.lineTo(x, y + dy * r);
            P.quadraticCurveTo(x, y, x + dx * r, y);
            P.lineTo(x + dx * len, y);
          }
          break;
        }
        case 'orb': {
          // halo de luz difuminado (ideal con fusión "Trama")
          const op = L.bgOpacity ?? 0.85;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(W / Math.max(W, H), H / Math.max(W, H));
          const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(W, H) / 2);
          g2.addColorStop(0, rgba(tint(a.hex, 0.25), op));
          g2.addColorStop(0.3, rgba(a.hex, op * 0.5));
          g2.addColorStop(0.65, rgba(a.hex, op * 0.14));
          g2.addColorStop(1, rgba(a.hex, 0));
          ctx.fillStyle = g2;
          ctx.fillRect(-Math.max(W, H) / 2, -Math.max(W, H) / 2, Math.max(W, H), Math.max(W, H));
          ctx.restore();
          return;
        }
      }
      paintShape(ctx, p, P, k, { closed, sw, dash, W, H });
      // adornos de las líneas y divisorias
      const hex = p.style === 'paper' ? BRAND.ink : p.style === 'glass' ? '#FFFFFF' : p.accent === 'white' ? '#FFFFFF' : a.hex;
      const dotFill = (x: number, y: number, r: number) => {
        ctx.save();
        ctx.fillStyle = hex;
        if (p.style === 'neon') {
          ctx.shadowColor = a.hex;
          ctx.shadowBlur = 18 * k * glowFactor();
        }
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      if (key === 'lineDots') {
        dotFill(14 + sw, cy, 8 + sw * 0.6);
        dotFill(W - 14 - sw, cy, 8 + sw * 0.6);
      } else if (key === 'divider') {
        const d = new Path2D();
        d.moveTo(cx, cy - 20);
        d.lineTo(cx + 20, cy);
        d.lineTo(cx, cy + 20);
        d.lineTo(cx - 20, cy);
        d.closePath();
        paintShape(ctx, p, d, k, { closed: true, sw: Math.max(2, sw * 0.6), W, H });
        dotFill(cx - 42, cy, 4);
        dotFill(cx + 42, cy, 4);
      } else if (key === 'divider2') {
        const st = star4Path(cx, cy, 30, 36);
        ctx.save();
        ctx.fillStyle = hex;
        if (p.style === 'neon') {
          ctx.shadowColor = a.hex;
          ctx.shadowBlur = 22 * k * glowFactor();
        }
        ctx.fill(st);
        ctx.restore();
        dotFill(cx - 56, cy, 5);
        dotFill(cx + 56, cy, 5);
      }
      if (label) {
        const ink = p.style === 'paper' || (p.style === 'solid' && p.accent === 'white') ? BRAND.ink : '#FFFFFF';
        ctx.fillStyle = ink;
        if (p.style === 'neon') softGlow(ctx, a.hex, k, () => drawBlock(ctx, label, p.font ?? 'body', 800, cx, key === 'triangle' ? cy + H * 0.14 : cy));
        else drawBlock(ctx, label, p.font ?? 'body', 800, cx, key === 'triangle' ? cy + H * 0.14 : cy);
      }
    },
  };
};

/* ───────────────────────── 17 · SELLOS Y BADGES COMERCIALES ───────────────────────── */

export const BADGES: Record<string, string> = {
  rounded: 'Badge redondeado',
  ribbon: 'Cinta con cortes',
  tagPrice: 'Etiqueta de precio colgante',
  bubble: 'Burbuja neón',
  seal: 'Sello circular giratorio',
};

const badge: Layout = (ctx, p) => {
  const v = p.icon && BADGES[p.icon] ? p.icon : 'rounded';
  const a = acc(p);
  const neon = p.style === 'neon';
  const paper = p.style === 'paper';
  const solid = p.style === 'solid';
  const ink = paper || (solid && p.accent === 'white') ? BRAND.ink : '#FFFFFF';
  const fillBody = (ctx: CanvasRenderingContext2D, path: Path2D, W: number, H: number, k: number) => {
    if (p.style === 'glass') glass(ctx, path, 0, 0, W, H, a.hex);
    else if (solid) dropShadow(ctx, k, () => ((ctx.fillStyle = p.accent === 'white' ? '#FFFFFF' : a.hex), ctx.fill(path)), 0.35);
    else if (paper) {
      dropShadow(ctx, k, () => ((ctx.fillStyle = BRAND.bone), ctx.fill(path)), 0.35);
      grain(ctx, path, 0, 0, W, H);
    } else {
      ctx.fillStyle = 'rgba(14,14,16,0.78)';
      ctx.fill(path);
    }
  };
  const edge = (ctx: CanvasRenderingContext2D, path: Path2D, k: number, w = 5) => {
    if (neon) neonStroke(ctx, path, a.hex, w, k);
    else if (paper) {
      ctx.strokeStyle = BRAND.ink;
      ctx.lineWidth = 2.5;
      ctx.stroke(path);
    } else if (solid) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 2;
      ctx.stroke(path);
    }
  };
  const txt = (ctx: CanvasRenderingContext2D, k: number, draw: () => void) => {
    ctx.fillStyle = ink;
    if (neon) softGlow(ctx, a.hex, k, draw);
    else draw();
  };

  if (v === 'seal') {
    const D = 520;
    const c = D / 2;
    const ringText = ((p.text || 'ABIERTO 24 HS · DISCRECIÓN TOTAL').toUpperCase().trim() + ' · ').repeat(1);
    const center = fit(ctx, p.sub || '24', { family: 'display', weight: 700, maxW: 230, maxH: 150, maxLines: 2, max: 96, min: 24, lineHeight: 1, upper: true });
    return {
      w: D,
      h: D,
      draw(ctx, k) {
        const disc = new Path2D();
        disc.arc(c, c, c - 8, 0, Math.PI * 2);
        fillBody(ctx, disc, D, D, k);
        edge(ctx, disc, k, 6);
        const inner = new Path2D();
        inner.arc(c, c, c - 96, 0, Math.PI * 2);
        ctx.save();
        ctx.setLineDash([4, 10]);
        ctx.strokeStyle = neon ? rgba(a.hex, 0.85) : paper ? BRAND.ink : 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 3;
        ctx.stroke(inner);
        ctx.restore();
        // texto alrededor del círculo completo, repartido en 360°
        ctx.save();
        ctx.font = font('body', 34, 800);
        const chars = [...ringText];
        const R = c - 52;
        const total = chars.reduce((s, ch) => s + ctx.measureText(ch).width, 0);
        const spacing = Math.max(0, (Math.PI * 2 * R - total) / chars.length);
        const ang = -Math.PI / 2;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        txt(ctx, k, () => {
          let an = ang;
          for (const ch of chars) {
            const w = ctx.measureText(ch).width;
            an += (w / 2) / R;
            ctx.save();
            ctx.translate(c + Math.cos(an) * R, c + Math.sin(an) * R);
            ctx.rotate(an + Math.PI / 2);
            ctx.fillText(ch, 0, 0);
            ctx.restore();
            an += (w / 2 + spacing) / R;
          }
        });
        ctx.restore();
        txt(ctx, k, () => drawBlock(ctx, center, 'display', 700, c, c - 6));
        ctx.save();
        ctx.font = font('body', 22, 800);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = ink;
        ctx.fillText((p.meta || 'HOTEL GEA').toUpperCase(), c, c + center.lines.length * center.lineH * 0.5 + 26);
        ctx.restore();
      },
    };
  }

  const main = fit(ctx, p.text || 'PROMO NOCHE', { family: p.font ?? 'body', weight: 800, maxW: v === 'tagPrice' ? 440 : 640, maxH: 220, maxLines: 2, max: v === 'tagPrice' ? 64 : 58, min: 18, lineHeight: 1.05, upper: true, spacingEm: 0.05 });
  const sub = p.sub?.trim() ? fit(ctx, p.sub, { family: 'body', weight: 700, maxW: v === 'tagPrice' ? 330 : 600, maxH: 80, maxLines: 2, max: 26, min: 13, lineHeight: 1.15, upper: true, spacingEm: 0.14 }) : null;
  ctx.font = font(p.font ?? 'body', main.size, 800);
  const mw = Math.max(...main.lines.map((l) => measureSpaced(ctx, l, main.spacing)));
  let sw2 = 0;
  if (sub) {
    ctx.font = font('body', sub.size, 700);
    sw2 = Math.max(...sub.lines.map((l) => measureSpaced(ctx, l, sub.spacing)));
  }
  const tw = Math.max(mw, sw2);
  const th = main.lines.length * main.lineH + (sub ? 12 + sub.lines.length * sub.lineH : 0);
  const block = (ctx: CanvasRenderingContext2D, k: number, cx: number, cy: number) => {
    const top = cy - th / 2;
    txt(ctx, k, () => drawBlock(ctx, main, p.font ?? 'body', 800, cx, top + (main.lines.length * main.lineH) / 2));
    if (sub) {
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = ink;
      drawBlock(ctx, sub, 'body', 700, cx, top + main.lines.length * main.lineH + 12 + (sub.lines.length * sub.lineH) / 2);
      ctx.restore();
    }
  };

  if (v === 'tagPrice') {
    const W = Math.max(300, tw + 110);
    const bodyH = Math.max(200, th + 90);
    const H = bodyH + 120;
    return {
      w: W,
      h: H,
      draw(ctx, k) {
        // cordel
        ctx.save();
        ctx.strokeStyle = neon ? rgba(a.hex, 0.9) : paper ? '#8A6A4A' : 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 3;
        if (neon) {
          ctx.shadowColor = a.hex;
          ctx.shadowBlur = 12 * k;
        }
        ctx.beginPath();
        ctx.moveTo(W / 2 - 60, 0);
        ctx.quadraticCurveTo(W / 2 - 10, 40, W / 2, 96);
        ctx.moveTo(W / 2 + 70, 4);
        ctx.quadraticCurveTo(W / 2 + 14, 46, W / 2, 96);
        ctx.stroke();
        ctx.restore();
        const t = 120;
        const body = new Path2D();
        body.moveTo(W / 2, 70);
        body.lineTo(W - 10, t);
        body.lineTo(W - 10, H - 26);
        body.quadraticCurveTo(W - 10, H - 10, W - 26, H - 10);
        body.lineTo(26, H - 10);
        body.quadraticCurveTo(10, H - 10, 10, H - 26);
        body.lineTo(10, t);
        body.closePath();
        body.arc(W / 2, 112, 13, 0, Math.PI * 2, true);
        ctx.save();
        if (p.style === 'glass') glass(ctx, body, 0, 0, W, H, a.hex);
        else if (solid) dropShadow(ctx, k, () => ((ctx.fillStyle = p.accent === 'white' ? '#FFFFFF' : a.hex), ctx.fill(body, 'evenodd')), 0.35);
        else if (paper) dropShadow(ctx, k, () => ((ctx.fillStyle = BRAND.bone), ctx.fill(body, 'evenodd')), 0.35);
        else {
          ctx.fillStyle = 'rgba(14,14,16,0.8)';
          ctx.fill(body, 'evenodd');
        }
        ctx.restore();
        edge(ctx, body, k, 5);
        block(ctx, k, W / 2, t + (H - 10 - t) / 2 + 8);
      },
    };
  }

  if (v === 'bubble') {
    const W = tw + 120;
    const bh = th + 70;
    const H = bh + 54;
    return {
      w: W,
      h: H,
      draw(ctx, k) {
        const r = Math.min(bh / 2, 60);
        const b = new Path2D();
        b.moveTo(r + 6, 6);
        b.lineTo(W - 6 - r, 6);
        b.arcTo(W - 6, 6, W - 6, 6 + r, r);
        b.lineTo(W - 6, bh - r);
        b.arcTo(W - 6, bh, W - 6 - r, bh, r);
        b.lineTo(W * 0.34, bh);
        b.lineTo(W * 0.2, H - 8);
        b.lineTo(W * 0.22, bh);
        b.lineTo(6 + r, bh);
        b.arcTo(6, bh, 6, bh - r, r);
        b.lineTo(6, 6 + r);
        b.arcTo(6, 6, 6 + r, 6, r);
        b.closePath();
        fillBody(ctx, b, W, H, k);
        edge(ctx, b, k, 5);
        block(ctx, k, W / 2, (bh + 6) / 2);
      },
    };
  }

  // rounded / ribbon
  const W = tw + (v === 'ribbon' ? 170 : 110);
  const H = th + 64;
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      let body: Path2D;
      if (v === 'ribbon') {
        const n = 34;
        body = new Path2D();
        body.moveTo(4, 4);
        body.lineTo(W - 4, 4);
        body.lineTo(W - 4 - n, H / 2);
        body.lineTo(W - 4, H - 4);
        body.lineTo(4, H - 4);
        body.lineTo(4 + n, H / 2);
        body.closePath();
      } else body = rr(4, 4, W - 8, H - 8, 18);
      fillBody(ctx, body, W, H, k);
      edge(ctx, body, k, 5);
      if (v === 'rounded') {
        const innerB = rr(14, 14, W - 28, H - 28, 10);
        ctx.save();
        ctx.strokeStyle = neon ? rgba(a.hex, 0.6) : paper ? rgba(BRAND.ink, 0.6) : 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke(innerB);
        ctx.restore();
      }
      block(ctx, k, W / 2, H / 2);
    },
  };
};

/* ───────────────────────── placa de fondo Pro para cualquier sticker ───────────────────────── */

const hasPlate = (L?: Look) => !!L && ((!!L.bg && L.bg !== 'transparent' && (L.bgOpacity ?? 1) > 0) || (L.borderWidth ?? 0) > 0);

function withPlate(laid: Laid, p: StickerProps): Laid {
  const L = p.look!;
  const [px, py] = PADS[L.padding ?? 'normal'];
  const W = laid.w + px * 2;
  const H = laid.h + py * 2;
  const a = acc(p);
  return {
    w: W,
    h: H,
    draw(ctx, k) {
      const shape = boxPath(W, H, L, 24);
      if (L.double) innerOf.set(shape, rr(12, 12, W - 24, H - 24, Math.max(0, Math.min((L.radius ?? 24) - 10, (H - 24) / 2, (W - 24) / 2))));
      paintBg(ctx, L, shape, W, H, a.hex);
      paintBorder(ctx, L, shape, a.hex, k);
      ctx.save();
      ctx.translate(px, py);
      laid.draw(ctx, k);
      ctx.restore();
    },
  };
}

export const LAYOUTS: Record<StickerProps['kind'], Layout> = {
  stamp,
  ticket,
  sash,
  tag,
  // titular y píldora: con estilo Pro usan la caja modular; sin él, su diseño original
  pill: (ctx, p) => (p.look ? boxText(ctx, p) : pill(ctx, p)),
  vip,
  tab,
  logo,
  text: (ctx, p) => (p.look ? boxText(ctx, p) : text(ctx, p)),
  rates,
  menu,
  shade,
  features,
  banner: boxText,
  icon,
  frame,
  shape,
  badge,
};

/* ───────────────────────── render + caché ───────────────────────── */
export interface Rendered {
  canvas: HTMLCanvasElement;
  /** Caja lógica (sin margen de glow). */
  w: number;
  h: number;
  k: number;
}

const cache = new Map<string, Rendered>();
let measureCtx: CanvasRenderingContext2D | null = null;

export function renderSticker(p: StickerProps, k = 2): Rendered {
  // la sombra de lectura es un degradado: a 1/4 de resolución se ve igual y pesa 64 veces menos
  if (p.kind === 'shade') k = Math.min(k, 0.25);
  const key = `${k}|${JSON.stringify(p)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')!;
  // el estilo Pro queda activo mientras se maqueta y se pinta este sticker (texto, interlineado, brillo)
  setActiveLook(p.look);
  let laid: Laid;
  const canvas = document.createElement('canvas');
  try {
    laid = LAYOUTS[p.kind](measureCtx, p);
    if (!BOX_KINDS.includes(p.kind) && !['frame', 'shade', 'shape'].includes(p.kind) && hasPlate(p.look)) laid = withPlate(laid, p);
    canvas.width = Math.ceil((laid.w + PAD * 2) * k);
    canvas.height = Math.ceil((laid.h + PAD * 2) * k);
    const ctx = canvas.getContext('2d')!;
    ctx.scale(k, k);
    ctx.translate(PAD, PAD);
    laid.draw(ctx, k);
  } finally {
    setActiveLook(null);
  }
  const out = { canvas, w: laid.w, h: laid.h, k };
  if (cache.size > 120) cache.delete(cache.keys().next().value as string);
  cache.set(key, out);
  return out;
}

/** Vacía la caché (p. ej. cuando terminan de cargar las fuentes). */
export const clearStickerCache = () => cache.clear();
