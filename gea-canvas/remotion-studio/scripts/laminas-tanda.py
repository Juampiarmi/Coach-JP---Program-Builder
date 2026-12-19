#!/usr/bin/env python3
"""Láminas LIMPIAS de la tanda creativa (sin etiquetas sobre ni debajo de las imágenes) → ../borradores-tanda-creativa/_laminas/"""
import io, os, subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, '..', 'borradores-tanda-creativa')
OUT = os.path.join(D, '_laminas')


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


mn = os.path.join(D, '1-reel-modo-noche/modo-noche-borrador-540p.mp4')
pov = os.path.join(D, '2-reel-pov-detalles/pov-detalles-borrador-540p.mp4')
sheet([frame(mn, t) for t in (1.3, 4.6, 7.4, 9.0, 11.5)], 324, 5, 'lamina-modo-noche.jpg')
sheet([frame(pov, t) for t in (1.5, 3.7, 5.3, 6.8, 7.9, 9.6, 12.6)], 270, 7, 'lamina-pov-detalles.jpg')
sheet([Image.open(os.path.join(D, f'3-carrusel-elegi-el-plan/plan-{i}-1080x1350.png')).convert('RGB') for i in range(1, 6)], 360, 5, 'lamina-carrusel-elegi-el-plan.jpg')
sheet([Image.open(os.path.join(D, f'4-historias-diccionario/diccionario-{i}-1080x1920.png')).convert('RGB') for i in range(1, 4)], 400, 3, 'lamina-historias-diccionario.jpg')
