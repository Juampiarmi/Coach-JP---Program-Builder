#!/usr/bin/env python3
"""
Limpieza del lote "Salir de la rutina" (fotos reales nuevas). Dos retoques:

  1. Fachada: pintura saltada junto a la maceta → revoque naranja clonado de una franja limpia de la misma pared
     (acanalado vertical repetido en espejo) con la luz ajustada fila por fila contra la pared de la derecha. La
     máscara toma solo el revoque gris azulado: respeta la arista de la columna, el tronco y la maceta.
  2. Suite con cervezas: cartel negro sobre la cama → reconstrucción con estructura: madera / almohada / sábana
     separadas por sus líneas reales (borde superior subpíxel y línea de sombra), cada columna tomada de la
     almohada real a la derecha (espejada) y estirada en vertical; luz corregida con una membrana suave.
Requiere opencv-python(-headless) y scipy.

Lee media-raw/originales/<foto> y escribe media-raw/<salida> + la máscara usada en originales/.
  python3 scripts/limpiar-lote-noche.py
"""
import os
import cv2
import numpy as np

RAW = os.path.join(os.path.dirname(__file__), '..', '..', 'media-raw')
rng = np.random.default_rng(345)


def feather(mask, r):
    return cv2.GaussianBlur(mask.astype(np.float32), (0, 0), r)[..., None]


# ─────────────── 1. Fachada ───────────────
def fachada():
    src = os.path.join(RAW, 'originales', 'gea-fachada-suites-345-con-mancha.jpg')
    img = cv2.imread(src).astype(np.float32)
    H, W = img.shape[:2]
    b, g, r = img[..., 0], img[..., 1], img[..., 2]
    bright = img.mean(2)
    Y0, Y1 = 1190, 1458                      # desde arriba de la mancha hasta la base negra
    BAND = (1128, 1190)                      # franja de revoque limpio (sin hojas) sobre la mancha
    # bordes reales medidos en la foto: arista de la columna, tronco de la palmera y maceta
    edge_x = lambda y: 143 - (y - 1150) * 0.042
    trunk_x = lambda y: np.where(y < 1300, 220.0, 219 - (y - 1300) * 0.12)
    pot_x = lambda y: np.maximum(176 - (y - 1394) * 0.6, 167 + (y - 1410) * 0.14)   # borde del labio y del cuerpo
    yy, xx = np.mgrid[0:H, 0:W]
    zone = (yy >= Y0) & (yy < Y1) & (xx >= np.floor(edge_x(yy)) - 4) & (xx < trunk_x(yy) - 1)
    zone &= ~((yy >= 1394) & (xx >= pot_x(yy) - 1))           # la maceta no se toca
    peel = zone & ((r - b) < 60) & (bright > 50)              # revoque gris, claro u oscuro (el naranja sano: R-B > 90)
    m = cv2.dilate(peel.astype(np.uint8), np.ones((5, 5), np.uint8))
    m = (m.astype(bool) & zone).astype(np.float32)
    # textura: franja limpia repetida en espejo hacia abajo (acanalado vertical continuo)
    band = img[BAND[0]:BAND[1]]
    bh = band.shape[0]
    out = img.copy()
    for y in range(Y0, Y1):
        cols = np.where(m[y] > 0)[0]
        if not len(cols):
            continue
        k = (y - Y0) % (2 * bh)
        by = k if k < bh else 2 * bh - 1 - k
        e = int(np.floor(edge_x(y)))
        k = (cols - e) % 124                                    # franja 150–212 repetida en espejo
        src_x = 150 + np.where(k < 62, k, 123 - k)
        fill = band[by, src_x].copy()
        yref = min(y, 1392)
        # solo el cambio vertical de luz, medido en la pared sana a la derecha del tronco
        ref = img[yref - 2:yref + 3, 245:300].mean((0, 1))
        refb = img[BAND[0] + by - 2:BAND[0] + by + 3, 245:300].mean((0, 1))
        fill *= (ref / np.maximum(refb, 1))[None]
        d = cols - e                                            # sombrita suave contra la arista
        fill *= (0.88 + 0.12 * np.clip(d / 6.0, 0, 1))[:, None]
        out[y, cols] = fill
    mk = np.clip(feather(m, 1.2) * 1.2, 0, 1) * zone[..., None]
    res = img * (1 - mk) + out * mk
    res += rng.normal(0, 1.2, res.shape).astype(np.float32) * mk
    cv2.imwrite(os.path.join(RAW, 'gea-fachada-suites-345.jpg'), np.clip(res, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
    cv2.imwrite(os.path.join(RAW, 'originales', 'gea-fachada-suites-345.mask.png'), (m * 255).astype(np.uint8))


# ─────────────── 2. Cama con cervezas: cartel ───────────────
def cama():
    src = os.path.join(RAW, 'originales', 'gea-suite-cama-coronas-con-cartel.jpg')
    img = cv2.imread(src)
    H, W = img.shape[:2]
    # cartel (con su borde plastificado y la sombra): zona oscura dentro de la caja aproximada
    x0, y0, x1, y1 = 572, 998, 812, 1150
    roi = img[y0:y1, x0:x1].astype(np.float32)
    dark = (roi.mean(2) < 150).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    cnts, _ = cv2.findContours(dark, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    hull = cv2.convexHull(max(cnts, key=cv2.contourArea))
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [hull + np.array([x0, y0])], 1)
    m = cv2.dilate(m, np.ones((13, 13), np.uint8))           # borde plastificado + sombra
    # reconstrucción con estructura: tres franjas (madera del respaldo / almohada / sábana) separadas
    # por sus líneas reales, interpoladas de un borde del cartel al otro. Cada columna toma una
    # columna real de la almohada a la derecha (espejada) y se estira en vertical para que su
    # borde superior y la línea de sombra coincidan con las del lugar. Después, fusión Poisson.
    ys, xs = np.nonzero(m)
    mx0, mx1, my0, my1 = xs.min(), xs.max(), ys.min(), ys.max()
    # la máscara sube hasta la madera limpia: el anillo de corrección cruza solo madera arriba
    m[978:1040, mx0:mx1 + 1] = 1
    my0 = 978
    f = img.astype(np.float32)

    def lines(x):
        col = f[960:1200, x]
        d = cv2.GaussianBlur((col[:, 2] - col[:, 0]).reshape(-1, 1), (1, 5), 0).ravel()
        i = int(np.argmax(d < 25))                   # cruce madera→tela con precisión subpíxel
        top = 960 + i - 1 + (d[i - 1] - 25) / max(d[i - 1] - d[i], 1e-3)
        bot = 960 + 120 + int(np.argmin(col[120:210].mean(1)))
        return top, bot

    lt, lb = np.median([lines(x) for x in range(mx0 - 8, mx0 - 2)], 0)
    rt, rb_ = np.median([lines(x) for x in range(mx1 + 3, mx1 + 9)], 0)
    from scipy.ndimage import median_filter, uniform_filter1d
    srcx = np.arange(mx1 + 1, 2 * (mx1 + 6) - (mx0 - 4) + 2)
    sl = np.array([lines(x) for x in srcx], np.float32)
    sl[:, 1] = uniform_filter1d(median_filter(sl[:, 1], size=15, mode='nearest'), 9, mode='nearest')
    SL = {int(x): sl[i] for i, x in enumerate(srcx)}
    syn = f.copy()
    yy = np.arange(H, dtype=np.float32)
    for x in range(mx0 - 4, mx1 + 5):
        u = (x - (mx0 - 5)) / ((mx1 + 6) - (mx0 - 5))
        tt, tb = lt + (rt - lt) * u, lb + (rb_ - lb) * u
        xs_ = 2 * (mx1 + 6) - x                      # columna espejada a la derecha del cartel
        st, sb = SL[xs_]
        rows = slice(my0 - 6, my1 + 7)
        y = yy[rows]
        wood_y = 2 * (my0 - 2) - y                                    # madera: espejo vertical (veta vertical)
        cloth_y = np.where(y < tb, st + 2 + (y - tt) * (sb - st - 2) / (tb - tt),  # almohada entre sus bordes
                           sb + (y - tb))                             # sábana: desplazada a la línea de sombra
        cloth_y = np.maximum(cloth_y, st + 2)                         # nunca toma madera de la fuente
        smp = lambda yy_: cv2.remap(img, np.full((len(yy_), 1), xs_, np.float32),
                                    yy_.reshape(-1, 1).astype(np.float32), cv2.INTER_LINEAR)[:, 0].astype(np.float32)
        a = np.clip((y - tt) / 1.6 + 0.5, 0, 1)[:, None]             # borde nítido y antialiasado sobre la línea
        syn[rows, x] = smp(wood_y) * (1 - a) + smp(cloth_y) * a
    # corrección de luz de baja frecuencia: la diferencia real−sintético en el anillo de afuera
    # se propaga hacia adentro (membrana suave), así los bordes empalman sin costura ni halo
    bx0, by0, bx1, by1 = mx0 - 24, my0 - 24, mx1 + 25, my1 + 25
    mm = m[by0:by1, bx0:bx1].astype(np.uint8)
    diff = (f - syn)[by0:by1, bx0:bx1]
    ring = cv2.dilate(mm, np.ones((9, 9), np.uint8)) - mm
    corr = np.zeros_like(diff)
    for c in range(3):
        d = np.where(ring > 0, diff[..., c], 0).astype(np.float32)
        w = ring.astype(np.float32)
        k = 31
        num = cv2.GaussianBlur(d, (0, 0), k); den = cv2.GaussianBlur(w, (0, 0), k)
        corr[..., c] = num / np.maximum(den, 1e-4)
    m0 = m.copy()
    ramp = np.clip((np.arange(H) - 978) / 14.0, 0, 1).astype(np.float32)   # la madera original se funde en 14 px
    m = m.astype(np.float32) * ramp[:, None]
    m[m0 > 0] = np.maximum(m[m0 > 0], (np.arange(H)[:, None].repeat(W, 1)[m0 > 0] > 1000).astype(np.float32))
    out = img.copy()
    out[by0:by1, bx0:bx1] = np.clip(syn[by0:by1, bx0:bx1] + corr, 0, 255).astype(np.uint8)
    print('líneas', lt, lb, rt, rb_)
    mk = np.clip(feather(m, 2.0) * 1.3, 0, 1)
    res = img.astype(np.float32) * (1 - mk) + out.astype(np.float32) * mk
    res += rng.normal(0, 1.3, res.shape).astype(np.float32) * mk
    cv2.imwrite(os.path.join(RAW, 'gea-suite-cama-coronas.jpg'), np.clip(res, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 95])
    cv2.imwrite(os.path.join(RAW, 'originales', 'gea-suite-cama-coronas.mask.png'), (m * 255).astype(np.uint8))


import sys
if 'cama' not in sys.argv:
    fachada()
cama()
print('ok')
