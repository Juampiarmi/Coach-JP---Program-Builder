"""Grading "modo hot": fotos reales de las suites llevadas a catálogo nocturno.

Exposición del entorno muy baja, negros profundos hacia #09090B / #140910, viñeta suave y luz solo en los puntos
hot (la curva del sillón, el borde del Jacuzzi, el brillo de las copas, las luces azules/magenta). En el borde entre
luz y sombra entra un tinte rosa #FF2E93 muy leve. Sin halos: todas las transiciones son largas y con dither.

    python3 scripts/grading-hot.py          # → public/fondos/hot-*.jpg
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, '..', 'media-raw')
OUT = os.path.join(ROOT, 'public', 'fondos')

BLACK = np.array([9, 9, 11]) / 255
WINE = np.array([20, 9, 16]) / 255
PINK = np.array([255, 46, 147]) / 255


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def hot(src, spots, ambient=0.10, lights=1.0, warm=0.0, rim=0.22, vignette=0.55, gain=1.0, gamma=1.25, seed=3):
    """spots: [(x, y, radio, intensidad)] relativos al cuadro; el radio se mide sobre el ancho."""
    a = np.asarray(Image.open(os.path.join(RAW, src)).convert('RGB')).astype(float) / 255
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    u, v = xx / w, yy / w                                   # misma escala en los dos ejes

    # máscara de luz: elipses suaves sobre los puntos hot
    m = np.zeros((h, w))
    for (x, y, r, k) in spots:
        d = np.hypot(u - x, (v - y * h / w) * 0.85) / r
        m = np.maximum(m, k * smooth(0, 1, np.clip(1 - d, 0, 1)) ** 1.3)

    # luces de la suite (azul, magenta, puntos de colores): saturadas y brillantes, se conservan
    mx, mn = a.max(2), a.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    key = lights * smooth(0.35, 0.75, mx) * smooth(0.25, 0.6, sat)
    light = np.clip(np.maximum(m, key), 0, 1)

    # entorno: desaturado, exposición baja y negros aplastados; lo iluminado mantiene color y brillo
    lum = (a * [0.2126, 0.7152, 0.0722]).sum(2, keepdims=True)
    desat = lum + (a - lum) * 0.45
    env = np.clip((desat - 0.04) / 0.96, 0, 1) ** 1.5 * ambient
    lit = np.clip(np.clip((a - 0.03) / 0.97, 0, 1) ** gamma * gain, 0, 1)
    if warm:
        lit = lit * (1 + warm * np.array([0.10, 0.0, -0.08]))
    L = light[..., None]
    out = env * (1 - L) + lit * L

    # tinte rosa leve en el borde luz/sombra (sin halo: solo cambia el color de lo que ya está iluminado)
    band = (4 * light * (1 - light))[..., None]
    pinked = out * (0.55 + 0.9 * PINK)
    out = out * (1 - rim * band) + pinked * rim * band

    # viñeta suave
    cx, cy = 0.5, 0.5 * h / w
    vd = np.hypot((u - cx) / 0.75, (v - cy) / (0.75 * h / w))
    out = out * (1 - vignette * smooth(0.45, 1.25, vd)[..., None])

    # sombras hacia el negro de marca con un velo vino
    o = (out * [0.2126, 0.7152, 0.0722]).sum(2, keepdims=True)
    floor = BLACK * 0.6 + WINE * 0.4
    out = out + floor * (1 - smooth(0.0, 0.18, o)) * (1 - out)

    out = out * 255 + np.random.default_rng(seed).normal(0, 1.0, out.shape)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


# nombre → (foto real, puntos hot, ajustes)
LOOKS = {
    # sillón erótico: la curva del cuero y el borde blanco del Jacuzzi
    'hot-sillon-curva': ('gea-suite-sillon-cama.jpg', [(0.40, 0.74, 0.50, 1.0), (0.08, 0.90, 0.24, 0.6)], dict(ambient=0.07, lights=0.0, rim=0.30, gamma=0.8, gain=1.15)),
    'hot-sillon-espumante': ('gea-sillon-mesa-espumante.jpg', [(0.74, 0.72, 0.55, 1.0), (0.53, 0.42, 0.16, 0.8)], dict(ambient=0.10, rim=0.32, gain=1.9)),
    # Jacuzzi con luces de colores
    'hot-jacuzzi-luces': ('gea-jacuzzi-cama-luces.jpg', [(0.62, 0.88, 0.55, 0.8), (0.45, 0.58, 0.34, 0.35)], dict(ambient=0.10, lights=1.1)),
    'hot-jacuzzi-coronas': ('gea-corona-jacuzzi-luces.jpg', [(0.13, 0.64, 0.30, 1.0), (0.62, 0.84, 0.40, 0.32)], dict(ambient=0.06, lights=0.22, warm=0.5)),
    # cama con iluminación azul
    'hot-cama-azul': ('gea-suite-azul-luces.jpg', [(0.50, 0.64, 0.48, 0.9)], dict(ambient=0.22, lights=1.0, rim=0.30)),
    # copas y espumante
    'hot-copas-cama': ('gea-espumante-frapera-cama.jpg', [(0.20, 0.74, 0.36, 1.0), (0.12, 0.36, 0.24, 0.85)], dict(ambient=0.07, lights=0.0, warm=0.4, gain=1.7)),
    'hot-copas-room': ('gea-room-service-espumante.jpg', [(0.42, 0.72, 0.42, 1.0), (0.62, 0.52, 0.26, 1.0)], dict(ambient=0.12, lights=0.6)),
    'hot-frapera': ('gea-chandon-frapera-madera.jpg', [(0.50, 0.55, 0.34, 1.0), (0.84, 0.70, 0.14, 0.7)], dict(ambient=0.07, warm=0.5)),
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, (src, spots, kw) in LOOKS.items():
        hot(src, spots, **kw).save(os.path.join(OUT, f'{name}.jpg'), quality=94)
        print('✓', name)
