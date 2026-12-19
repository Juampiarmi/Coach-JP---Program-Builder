#!/usr/bin/env python3
"""
Láminas de revisión de la semana de Fiestas (../borradores-semana-fiestas/_laminas/):
  lamina-feed.jpg     todas las placas 1080×1350, en orden de publicación
  lamina-stories.jpg  todas las historias 1080×1920
  lamina-reels.jpg    cuadros clave de los Reels en borrador (540p): uno por toma + el cierre
Cada miniatura lleva debajo su día y su tipo de fondo (real / detalle / marca), para revisar la mezcla de un vistazo.
  python3 scripts/laminas-semana.py
"""
import io, os, subprocess
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, '..', 'borradores-semana-fiestas')
OUT = os.path.join(D, '_laminas')
os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = ImageFont.truetype(FONT, 22) if os.path.exists(FONT) else ImageFont.load_default()

FEED = [
    ('dia-2-carrusel/placa-1.png', 'D2 · 1/5 · real'), ('dia-2-carrusel/placa-2.png', 'D2 · 2/5 · detalle'),
    ('dia-2-carrusel/placa-3.png', 'D2 · 3/5 · real'), ('dia-2-carrusel/placa-4.png', 'D2 · 4/5 · marca'),
    ('dia-2-carrusel/placa-5.png', 'D2 · 5/5 · marca'), ('dia-3-fiestas/fiestas-feed-1080x1350.png', 'D3 · Fiestas · marca'),
    ('dia-4-nochebuena/nochebuena-feed-1080x1350.png', 'D4 · Nochebuena · marca'), ('dia-5-volvimos/volvimos-feed-1080x1350.png', 'D5 · Volvimos · real'),
    ('dia-31-anio-nuevo/anio-nuevo-feed-1080x1350.png', '31 · Año Nuevo · detalle'),
]
STORIES = [
    ('dia-3-fiestas/fiestas-story-1080x1920.png', 'D3 · Fiestas · marca'), ('dia-5-volvimos/volvimos-story-1080x1920.png', 'D5 · Volvimos · real'),
    ('dia-31-anio-nuevo/anio-nuevo-story-1080x1920.png', '31 · Año Nuevo · detalle'),
]
REELS = [
    ('dia-1-reel-salir-rutina/salir-rutina-borrador-540p.mp4', [(1.5, 'D1 · fachada'), (31.6, 'D1 · cierre')]),
    ('dia-4-nochebuena/nochebuena-reel-borrador-540p.mp4', [(1.8, 'D4 · real/detalle'), (3.4, 'D4 · real'), (5.6, 'D4 · marca'), (7.0, 'D4 · cierre')]),
    ('dia-6-motos/motos-reel-borrador-540p.mp4', [(2.0, 'D6 · placeholder'), (7.5, 'D6 · cierre')]),
]


def frame(path, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'],
                         capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB')


def sheet(items, w, cols, name):
    thumbs = []
    for im, label in items:
        im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
        cell = Image.new('RGB', (w, im.height + 40), (24, 22, 26))
        cell.paste(im, (0, 0))
        ImageDraw.Draw(cell).text((10, im.height + 8), label, fill=(235, 235, 235), font=font)
        thumbs.append(cell)
    ch = max(t.height for t in thumbs)
    rows = (len(thumbs) + cols - 1) // cols
    g = 16
    s = Image.new('RGB', (cols * w + (cols + 1) * g, rows * ch + (rows + 1) * g), (40, 38, 42))
    for k, t in enumerate(thumbs):
        s.paste(t, (g + (k % cols) * (w + g), g + (k // cols) * (ch + g)))
    s.save(os.path.join(OUT, name), quality=90)
    print('✓', name)


sheet([(Image.open(os.path.join(D, p)).convert('RGB'), l) for p, l in FEED], 360, 5, 'lamina-feed.jpg')
sheet([(Image.open(os.path.join(D, p)).convert('RGB'), l) for p, l in STORIES], 360, 3, 'lamina-stories.jpg')
sheet([(frame(os.path.join(D, p), t), l) for p, ts in REELS for t, l in ts], 300, 4, 'lamina-reels.jpg')
