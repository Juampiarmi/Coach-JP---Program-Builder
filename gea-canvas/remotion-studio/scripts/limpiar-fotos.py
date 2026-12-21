#!/usr/bin/env python3
"""
Limpieza de fotos con textos/diseños viejos encima (inpainting con OpenCV).

Cada receta define zonas (x0, y0, x1, y1) donde hay texto:
  - modo 'trazo': solo se borran los píxeles que se despegan del fondo (letras finas sobre fondo liso)
  - modo 'bloque': se reconstruye toda la zona (chips, placas, fondos desenfocados)
  - modo 'vertical': interpola cada columna entre el borde de arriba y el de abajo (texto horizontal que
    cruza columnas, marcos o paredes con degradé vertical: conserva las aristas rectas)
Lee media-raw/originales/<foto> y escribe la versión limpia en media-raw/<salida>.

  python3 scripts/limpiar-fotos.py
"""
import os, cv2, numpy as np

RAW = os.path.join(os.path.dirname(__file__), '..', '..', 'media-raw')

RECETAS = {
    'gea-cochera-privada-con-texto.jpg': ('gea-cochera-privada.jpg', [
        ((80, 170, 440, 352), 'vertical'),       # logo GEA SUITES
        ((110, 1028, 1110, 1230), 'vertical'),   # HABITACIONES CON / COCHERA PRIVADA
        ((420, 1243, 790, 1274), 'vertical'),    # filete
        ((330, 1300, 880, 1378), 'vertical'),    # Tu auto seguro | Privacidad total
    ]),
    'gea-fachada-cocheras-con-texto.jpg': ('gea-fachada-cocheras.jpg', [
        ((360, 1115, 715, 1180), 'trazo'),   # Podés venir en
        ((65, 1190, 1005, 1275), 'bloque'),  # chips AUTO / MOTO / CAMINANDO
        ((85, 1290, 990, 1495), 'trazo'),    # pensamos en tu comodidad siempre
        ((455, 1585, 625, 1665), 'trazo'),   # isotipo
    ]),
}

for src, (dst, zonas) in RECETAS.items():
    img = cv2.imread(os.path.join(RAW, 'originales', src))
    mask = np.zeros(img.shape[:2], np.uint8)
    rng = np.random.default_rng(3)
    for (x0, y0, x1, y1), modo in zonas:
        if modo == 'vertical':
            a = img[y0 - 3:y0].astype(np.float32).mean(axis=0)  # fila de arriba (promedio de 3)
            b = img[y1:y1 + 3].astype(np.float32).mean(axis=0)
            w = np.linspace(0, 1, y1 - y0, dtype=np.float32)[:, None, None]
            fill = a[None] * (1 - w) + b[None] * w
            fill += rng.normal(0, 2.2, fill.shape).astype(np.float32)  # grano para que no quede plástico
            img[y0:y1, x0:x1] = np.clip(fill[:, x0:x1], 0, 255).astype(np.uint8)
            continue
        if modo == 'bloque':
            mask[y0:y1, x0:x1] = 255
            continue
        roi = img[y0:y1, x0:x1]
        fondo = cv2.medianBlur(roi, 31)
        diff = cv2.absdiff(roi, fondo).max(axis=2)
        m = (diff > 28).astype(np.uint8) * 255
        m = cv2.dilate(m, np.ones((7, 7), np.uint8), iterations=2)
        mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], m)
    out = cv2.inpaint(img, mask, 11, cv2.INPAINT_TELEA)
    # segunda pasada suave sobre lo reconstruido para disimular la textura
    soft = cv2.GaussianBlur(out, (0, 0), 3)
    mk = cv2.GaussianBlur(mask, (0, 0), 6).astype(np.float32)[..., None] / 255
    out = (out * (1 - mk) + soft * mk).astype(np.uint8)
    cv2.imwrite(os.path.join(RAW, dst), out, [cv2.IMWRITE_JPEG_QUALITY, 95])
    cv2.imwrite(os.path.join(RAW, 'originales', dst.replace('.jpg', '.mask.png')), mask)
    print('limpia →', dst)
