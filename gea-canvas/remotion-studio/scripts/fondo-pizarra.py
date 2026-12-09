#!/usr/bin/env python3
"""
Fondo de marca GEA: pizarra / mármol negro mate (#09090B ↔ #110C10) con vetas muy suaves.
Sale más grande que el cuadro (1200×2140) para poder moverlo en paralaje sin ver los bordes.
Lleva el ruido fino horneado (dither) para que los degradés oscuros no hagan escalones.

  python3 scripts/fondo-pizarra.py public/fondo-gea-pizarra.png
"""
import sys
import numpy as np
from PIL import Image

out = sys.argv[1] if len(sys.argv) > 1 else 'public/fondo-gea-pizarra.png'
W, H = 1200, 2140
rng = np.random.default_rng(345)

def value_noise(w, h, cell):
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

def fbm(cells, weights):
    acc = sum(w * value_noise(W, H, c) for c, w in zip(cells, weights))
    return acc / sum(weights)

base = fbm([520, 260, 130, 64], [1, 0.6, 0.35, 0.2])          # nubes suaves de la piedra
warp = fbm([300, 150, 70], [1, 0.5, 0.25])
yy, xx = np.mgrid[0:H, 0:W]
# vetas diagonales finas, deformadas por el ruido (mármol)
v = np.abs(np.sin((xx * 0.55 + yy * 0.85) / 210 + warp * 7.5))
veins = (1 - v) ** 18
v2 = np.abs(np.sin((xx * -0.4 + yy * 0.9) / 150 + warp * 5.0 + 1.3))
veins2 = (1 - v2) ** 28 * 0.55
grit = fbm([12, 6], [1, 0.6])                                   # poro de pizarra

c0 = np.array([9, 9, 11], float)       # #09090B
c1 = np.array([17, 12, 16], float)     # #110C10
vein_c = np.array([44, 34, 42], float)
t = np.clip((base - 0.3) / 0.45, 0, 1)[..., None]
img = c0 + (c1 - c0) * t
img += (vein_c - img) * (np.clip(veins + veins2, 0, 1) * 0.42)[..., None]
img += ((grit - 0.5) * 4.0)[..., None]
img += rng.normal(0, 0.9, img.shape)  # dither
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(out, optimize=True)
print(out, W, H)
