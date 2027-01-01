"""Grading "modo hot": fotos reales de las suites llevadas a catálogo nocturno.

Exposición del entorno muy baja, negros profundos hacia #09090B / #140910, viñeta suave y luz solo en los puntos
hot (la curva del sillón, el borde del Jacuzzi, el brillo de las copas, las luces azules/magenta). En el borde entre
luz y sombra entra un tinte rosa #FF2E93 muy leve. Sin halos: todas las transiciones son largas y con dither.

    python3 scripts/grading-hot.py          # → public/fondos/hot-*.jpg
"""
import io, os, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, '..', 'media-raw')
OUT = os.path.join(ROOT, 'public', 'fondos')
MEDIA = os.path.join(ROOT, 'public', 'media')

BLACK = np.array([9, 9, 11]) / 255
WINE = np.array([20, 9, 16]) / 255
PINK = np.array([255, 46, 147]) / 255


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def hot_arr(a, spots, ambient=0.10, lights=1.0, warm=0.0, rim=0.22, vignette=0.55, gain=1.0, gamma=1.25, bright=0.0, neutral=0.0, seed=3):
    """a: imagen RGB en float 0–1. spots: [(x, y, radio, intensidad)] relativos al cuadro; el radio se mide sobre el ancho."""
    h, w = a.shape[:2]
    if neutral:                                             # reflejos azules de luz de día: se llevan al gris cálido
        cool = (smooth(0.04, 0.25, a[..., 2] - a[..., 0]) * neutral)[..., None]
        g = (a * [0.2126, 0.7152, 0.0722]).sum(2, keepdims=True) * np.array([1.04, 1.0, 0.94])
        a = a * (1 - cool) + g * cool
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
    # fuentes de luz blancas/cálidas (tiras LED, apliques): muy brillantes aunque poco saturadas
    key = np.maximum(key, bright * smooth(0.90, 0.995, mx))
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
    return np.clip(out, 0, 255).astype(np.uint8)


def enderezar(im, desde, hasta):
    """Corrección de perspectiva: lleva 4 puntos de la foto (TL, TR, BR, BL) a 4 puntos destino (p. ej. las esquinas de
    un cuadro torcido a un rectángulo a nivel). Se aplica a toda la foto."""
    A, B = [], []
    for (x, y), (u, v) in zip(hasta, desde):               # PIL pide la transformación salida → entrada
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        B += [u, v]
    c = np.linalg.solve(np.array(A, float), np.array(B, float))
    return im.transform(im.size, Image.PERSPECTIVE, tuple(c), Image.BICUBIC)


def hot(src, spots, enderezo=None, **kw):
    im = Image.open(os.path.join(RAW, src)).convert('RGB')
    if enderezo:
        im = enderezar(im, *enderezo)
    a = np.asarray(im).astype(float) / 255
    return Image.fromarray(hot_arr(a, spots, **kw))


def hot_frame(src, t, spots, **kw):
    """Un cuadro de un clip de public/media, tratado."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', os.path.join(MEDIA, src), '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    a = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')).astype(float) / 255
    return Image.fromarray(hot_arr(a, spots, **kw))


def hot_video(src, dst, t0, t1, spots, **kw):
    """Trata un tramo de un clip cuadro por cuadro (la luz queda fija en los puntos hot) → public/media/hot-*.mp4."""
    path = os.path.join(MEDIA, src)
    w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path], capture_output=True, text=True, check=True).stdout.strip().split(','))
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(t1 - t0), '-i', path, '-an', '-r', '30', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(MEDIA, dst)], stdin=subprocess.PIPE)
    n = 0
    while True:
        buf = dec.stdout.read(w * h * 3)
        if len(buf) < w * h * 3:
            break
        a = np.frombuffer(buf, np.uint8).reshape(h, w, 3).astype(float) / 255
        enc.stdin.write(hot_arr(a, spots, seed=n, **kw).tobytes())
        n += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    return n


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
    # paquete 2: toalla bordada, mesa de luz con Coronas y Smart TV con espumante
    'hot-toalla-gea': ('gea-toalla-bordada-gea.jpg', [(0.38, 0.62, 0.36, 1.0)], dict(ambient=0.07, lights=0.0, gain=1.0)),
    'hot-mesa-coronas': ('gea-suite-cama-coronas.jpg', [(0.20, 0.53, 0.20, 1.0), (0.62, 0.62, 0.40, 0.45)], dict(ambient=0.07, lights=0.0, warm=0.5, gain=1.2)),
    'hot-tv-espumante': ('gea-smart-tv-mesa-espumante.jpg', [(0.47, 0.58, 0.20, 1.0), (0.48, 0.28, 0.30, 0.55)], dict(ambient=0.06, lights=0.0, warm=0.3)),
    # fin de año · lote nuevo de fotos (diciembre): cama con listones, mesa alta con LEDs, Jacuzzi de cemento, Jacuzzi con espejo
    # el cuadro está torcido en la foto (arriba cae 2.6°, abajo 1.6°): se endereza la perspectiva con sus 4 esquinas
    'hot-cama-listones': ('gea-cama-listones-cuadro.jpg', [(0.50, 0.45, 0.45, 0.55), (0.50, 0.84, 0.32, 0.9)], dict(ambient=0.08, lights=0.0, warm=0.3,
                          enderezo=([(289.5, 470), (685.6, 488.4), (676.2, 681.5), (287.4, 670.9)], [(285, 476), (681, 476), (681, 677), (285, 677)]))),
    'hot-mesa-leds': ('gea-mesa-alta-leds-tv.jpg', [(0.62, 0.56, 0.30, 0.8), (0.50, 0.28, 0.24, 0.5)], dict(ambient=0.07, lights=0.0, bright=1.0, warm=0.4)),
    'hot-jacuzzi-cemento': ('gea-jacuzzi-cemento-luces.jpg', [(0.50, 0.60, 0.34, 1.0), (0.40, 0.84, 0.14, 0.9), (0.68, 0.80, 0.10, 0.9)], dict(ambient=0.07, lights=0.0, bright=1.0, rim=0.30)),
    'hot-jacuzzi-espejo': ('gea-jacuzzi-espejo-plantas.jpg', [(0.64, 0.58, 0.34, 1.0), (0.70, 0.86, 0.22, 0.9)], dict(ambient=0.06, lights=0.0, rim=0.22, warm=0.6, neutral=1.0)),
    # carrusel picarón: recortes cerrados del lote nuevo (cama con cuadro azul, bordado GEA, Jacuzzi de cemento)
    'hot-cama-pliegue': ('gea-suite-cama-cuadro-azul.jpg', [(0.32, 0.72, 0.36, 1.0), (0.55, 0.52, 0.22, 0.5)], dict(ambient=0.06, lights=0.0, bright=1.0, rim=0.30)),
    'hot-bordado-gea': ('gea-cama-listones-cuadro.jpg', [(0.50, 0.85, 0.22, 1.0)], dict(ambient=0.05, lights=0.0, rim=0.30, gamma=1.1,
                        enderezo=([(289.5, 470), (685.6, 488.4), (676.2, 681.5), (287.4, 670.9)], [(285, 476), (681, 476), (681, 677), (285, 677)]))),
    'hot-jacuzzi-borde': ('gea-jacuzzi-cemento-luces.jpg', [(0.46, 0.58, 0.24, 1.0), (0.40, 0.83, 0.12, 1.0)], dict(ambient=0.05, lights=0.0, bright=1.0, rim=0.32)),
}

# fotogramas de clips (public/media) tratados como foto: nombre → (clip, segundo, puntos hot, ajustes)
FRAMES = {
    'hot-jacuzzi-sillon': ('gea-jacuzzi-sillon.mp4', 8.0, [(0.52, 0.62, 0.36, 1.0), (0.82, 0.80, 0.30, 0.8)], dict(ambient=0.07, lights=0.0, rim=0.30, gamma=0.85, gain=1.1)),
    'hot-jacuzzi-rincon': ('gea-suite-cama-bano.mp4', 7.6, [(0.72, 0.70, 0.34, 1.0)], dict(ambient=0.07, lights=0.0, rim=0.28)),
}

# tramos de clips tratados cuadro por cuadro: nombre → (clip, desde, hasta, puntos hot, ajustes)
ESC_SPOT = [(0.5, 0.50, 0.95, 0.8)]
ESC = dict(ambient=0.22, lights=0.0, rim=0.26, warm=0.5, gamma=1.35, gain=0.9, vignette=0.75, neutral=1.0)

VIDEOS = {
    'hot-v-coronas': ('gea-cervezas-corona.mp4', 0.0, 2.16, [(0.30, 0.58, 0.40, 1.0)], dict(ambient=0.06, lights=0.0, warm=0.5)),
    'hot-v-sillon': ('gea-suite-sillon-paneo.mp4', 0.0, 2.03, [(0.30, 0.78, 0.42, 1.0), (0.78, 0.62, 0.30, 0.5)], dict(ambient=0.08, lights=0.0, rim=0.30, gamma=0.8, gain=1.2)),
    'hot-v-jacuzzi': ('gea-jacuzzi-sillon.mp4', 5.0, 10.0, [(0.52, 0.62, 0.36, 1.0), (0.82, 0.80, 0.30, 0.8)], dict(ambient=0.07, lights=0.0, rim=0.30, gamma=0.85, gain=1.1)),
    'hot-v-cama': ('gea-suite-cama-bano.mp4', 0.0, 3.2, [(0.55, 0.75, 0.45, 1.0)], dict(ambient=0.08, lights=0.0, rim=0.28)),
    # Reel "Escapada" (clips de diciembre, ya enderezados y sin audio en media-raw). La cámara se mueve: en lugar de
    # spots chicos (quedaban halos fijos), un óvalo grande y suave al centro + entorno más alto (ESC).
    'hot-v-puerta7': ('gea-puerta-7-ingreso.mp4', 0.0, 4.97, ESC_SPOT, ESC),
    'hot-v-bordado': ('gea-bordado-cama-jacuzzi-cemento-paneo.mp4', 0.0, 3.2, ESC_SPOT, ESC),
    'hot-v-jacuzzi-cemento': ('gea-bordado-cama-jacuzzi-cemento-paneo.mp4', 6.6, 10.0, ESC_SPOT, dict(ESC, bright=1.0)),
    'hot-v-leds': ('gea-puerta-12-leds-tv.mp4', 5.0, 8.4, ESC_SPOT, dict(ESC, bright=1.0)),
    # Reel "Feliz 2027" (clip del baño, Jacuzzi blanco y sillón tántrico, reservado entero en la Escapada)
    # el sillón se estira a 0.72× con interpolación (minterpolate mci) → hot-v-f27-sillon-lento.mp4 (ver CLAUDE.md)
    'hot-v-f27-sillon': ('gea-suite-bano-jacuzzi-sillon-paneo.mp4', 10.5, 13.3, ESC_SPOT, dict(ESC, gamma=0.95, gain=1.1)),
    'hot-v-f27-jacuzzi': ('gea-suite-bano-jacuzzi-sillon-paneo.mp4', 5.4, 9.2, ESC_SPOT, ESC),
    'hot-v-f27-bacha': ('gea-suite-bano-jacuzzi-sillon-paneo.mp4', 0.0, 4.0, ESC_SPOT, dict(ESC, ambient=0.16)),
}

if __name__ == '__main__':
    only = sys.argv[1:] or ['fotos', 'videos']
    os.makedirs(OUT, exist_ok=True)
    if 'fotos' in only:
        for name, (src, spots, kw) in LOOKS.items():
            hot(src, spots, **kw).save(os.path.join(OUT, f'{name}.jpg'), quality=94)
            print('✓', name)
        for name, (src, t, spots, kw) in FRAMES.items():
            hot_frame(src, t, spots, **kw).save(os.path.join(OUT, f'{name}.jpg'), quality=94)
            print('✓', name)
    if 'videos' in only:                                   # public/media no se versiona: requiere `npm run media`
        pick = [a for a in sys.argv[2:]]
        for name, (src, t0, t1, spots, kw) in VIDEOS.items():
            if pick and name not in pick:
                continue
            print('✓', name, hot_video(src, f'{name}.mp4', t0, t1, spots, **kw), 'cuadros')
