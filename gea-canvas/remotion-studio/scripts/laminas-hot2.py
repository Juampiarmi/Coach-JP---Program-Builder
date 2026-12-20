#!/usr/bin/env python3
"""Láminas LIMPIAS del modo hot · paquete 2 (sin etiquetas) → ../borradores-modo-hot-2/_laminas/"""
import io, os, subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, '..', 'borradores-modo-hot-2')
OUT = os.path.join(D, '_laminas')
os.makedirs(OUT, exist_ok=True)


def frame(path, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', path, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB')


def sheet(ims, w, cols, name, g=18):
    ims = [i.resize((w, round(w * i.height / i.width)), Image.LANCZOS) for i in ims]
    h = max(i.height for i in ims)
    rows = (len(ims) + cols - 1) // cols
    s = Image.new('RGB', (cols * w + (cols + 1) * g, rows * h + (rows + 1) * g), (24, 22, 26))
    for k, im in enumerate(ims):
        s.paste(im, (g + (k % cols) * (w + g), g + (k // cols) * (h + g)))
    s.save(os.path.join(OUT, name), quality=92)
    print('✓', name)


reel = os.path.join(D, '1-reel/reglas-de-la-suite-borrador-540p.mp4')
sheet([frame(reel, t) for t in (1.5, 4.2, 7.5, 10.2, 13.2)], 324, 5, 'lamina-reel.jpg')
sheet([Image.open(os.path.join(D, f'2-carrusel/carrusel-{i}-1080x1350.png')).convert('RGB') for i in range(1, 5)], 400, 4, 'lamina-carrusel.jpg')
sheet([Image.open(os.path.join(D, f'3-historias/historia-{i}-1080x1920.png')).convert('RGB') for i in range(1, 3)], 480, 2, 'lamina-historias.jpg')
