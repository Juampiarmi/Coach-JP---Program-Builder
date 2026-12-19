#!/usr/bin/env python3
"""
Fondos de branding puro y tomas de detalle para piezas GEA (estándar "variedad de fondos", ver CLAUDE.md).

  python3 scripts/fondos-marca.py            # genera todo en public/fondos/

Salidas (todas con dither/micro-grano horneado para que los degradés oscuros no hagan escalones):
  fondos/marmol-negro.png      mármol negro mate #09090B con vetas grafito apenas visibles (1200×2140)
  fondos/marmol-borgona.png    mismo mármol con un acento borgoña oscuro (#140910 → #2A0F1E) en las vetas y una nube baja
  fondos/detalle-cerveza.jpg   cuadro del clip de cervezas tratado a noche: fondo blanco hundido a vino, ámbar conservado
  fondos/detalle-espumante.jpg recorte cerrado de la copa/espumante del room service, misma luz nocturna
  fondos/detalle-mesa-de-luz.jpg las dos cervezas en la mesa de luz junto a la cama, misma luz nocturna
"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public', 'fondos')
os.makedirs(OUT, exist_ok=True)
W, H = 1200, 2140


def value_noise(rng, w, h, cell):
    gw, gh = w // cell + 2, h // cell + 2
    g = rng.random((gh, gw))
    y = np.arange(h) / cell
    x = np.arange(w) / cell
    yi, xi = y.astype(int), x.astype(int)
    yf, xf = y - yi, x - xi
    yf = yf * yf * (3 - 2 * yf); xf = xf * xf * (3 - 2 * xf)
    a = g[yi][:, xi]; b = g[yi][:, xi + 1]; c = g[yi + 1][:, xi]; d = g[yi + 1][:, xi + 1]
    top = a + (b - a) * xf; bot = c + (d - c) * xf
    return top + (bot - top) * yf[:, None]


def fbm(rng, cells, weights):
    return sum(w * value_noise(rng, W, H, c) for c, w in zip(cells, weights)) / sum(weights)


def marmol(seed, vein_c, wash=None):
    rng = np.random.default_rng(seed)
    base = fbm(rng, [600, 300, 150, 70], [1, 0.6, 0.35, 0.2])
    warp = fbm(rng, [340, 170, 80], [1, 0.5, 0.25])
    yy, xx = np.mgrid[0:H, 0:W]
    v1 = (1 - np.abs(np.sin((xx * 0.62 + yy * 0.78) / 260 + warp * 2.2))) ** 30
    v2 = (1 - np.abs(np.sin((xx * -0.45 + yy * 0.9) / 170 + warp * 1.6 + 2.1))) ** 46 * 0.55
    v3 = (1 - np.abs(np.sin((xx * 0.7 + yy * 0.7) / 95 + warp * 3.0))) ** 70 * 0.3   # capilares
    grit = fbm(rng, [10, 5], [1, 0.6])
    c0 = np.array([9, 9, 11], float)
    c1 = np.array([15, 12, 15], float)
    t = np.clip((base - 0.32) / 0.4, 0, 1)[..., None]
    img = c0 + (c1 - c0) * t
    if wash is not None:   # nube borgoña baja, muy contenida
        g = np.clip(1 - np.hypot((xx - W * 0.35) / (W * 0.9), (yy - H * 0.82) / (H * 0.5)), 0, 1) ** 1.6
        img += (np.array(wash, float) - img) * (g * 0.55 * (0.7 + 0.3 * base))[..., None]
    veins = np.clip(v1 + v2 + v3, 0, 1)
    img += (np.array(vein_c, float) - img) * (veins * 0.5)[..., None]
    img += ((grit - 0.5) * 3.5)[..., None]
    img += rng.normal(0, 0.9, img.shape)
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))


def frame(src, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', src, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    import io
    return Image.open(io.BytesIO(raw)).convert('RGB')


def nocturna(im, center, radius=0.55, ambient=0.22):
    """Lleva la toma a la noche de la marca sin recortes: baja la exposición de todo el cuadro, tiñe las sombras
    hacia el vino #140910 y deja un haz de luz suave sobre la bebida (center = x, y relativos)."""
    a = np.asarray(im).astype(float) / 255
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.hypot((xx / w - center[0]) / radius, (yy / h - center[1]) / (radius * w / h * 1.15))
    spot = (ambient + (1 - ambient) * np.clip(1 - d, 0, 1) ** 1.8)[..., None]
    mx, mn = a.max(2), a.min(2)
    sat = (np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0))[..., None]
    graded = a ** (1.55 - 0.35 * sat)                  # lo saturado (líquido, etiqueta roja) cae menos que la pared
    graded = graded * spot
    wine = np.array([20, 9, 16]) / 255
    out = wine * (1 - graded) ** 3 + graded * np.array([1.0, 0.93, 0.95])
    out = out * 255 + np.random.default_rng(7).normal(0, 0.9, out.shape)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


if __name__ == '__main__':
    only = sys.argv[1:] or ['marmol', 'detalle']
    if 'marmol' in only:
        marmol(345, (40, 36, 42)).save(os.path.join(OUT, 'marmol-negro.png'), optimize=True)
        marmol(1712, (58, 22, 40), wash=(42, 14, 30)).save(os.path.join(OUT, 'marmol-borgona.png'), optimize=True)
        print('✓ mármol negro / borgoña')
    if 'detalle' in only:
        media = os.path.join(ROOT, 'public', 'media')
        cerveza = frame(os.path.join(media, 'gea-cervezas-corona.mp4'), 1.5)
        nocturna(cerveza, (0.42, 0.55), 0.6).save(os.path.join(OUT, 'detalle-cerveza.jpg'), quality=94)
        esp = Image.open(os.path.join(media, 'gea-room-service-espumante.jpg')).convert('RGB')
        nocturna(esp, (0.6, 0.6), 0.55, 0.3).save(os.path.join(OUT, 'detalle-espumante.jpg'), quality=94)
        coronas = Image.open(os.path.join(media, 'gea-suite-cama-coronas.jpg')).convert('RGB')
        nocturna(coronas, (0.2, 0.6), 0.5, 0.26).save(os.path.join(OUT, 'detalle-mesa-de-luz.jpg'), quality=94)
        print('✓ detalles de bebida')
