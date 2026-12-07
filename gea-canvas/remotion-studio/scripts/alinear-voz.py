#!/usr/bin/env python3
"""
Alineación forzada liviana (sin modelos de IA): tiempos por carácter de una locución ya grabada.

1. Detecta las pausas del audio (ffmpeg silencedetect).
2. Empareja, con programación dinámica, cada corte del guion ("...", ".", "?", ":" y opcionalmente ",")
   con una pausa real, buscando que la velocidad del habla entre cortes sea pareja y que los cortes
   fuertes caigan en las pausas largas.
3. Dentro de cada tramo reparte las letras sobre el tiempo con voz (sin contar las pausas internas).

Salida: el mismo JSON que voz-ceci.mjs ({ source, text, duration, alignment }).

  python3 scripts/alinear-voz.py public/voz-ceci-verano.mp3 [guion/promo-verano.txt] [public/voz-ceci-verano.json]
"""
import json, math, re, subprocess, sys

audio = sys.argv[1] if len(sys.argv) > 1 else 'public/voz-ceci-verano.mp3'
src = sys.argv[2] if len(sys.argv) > 2 else 'guion/promo-verano.txt'
out = sys.argv[3] if len(sys.argv) > 3 else audio.rsplit('.', 1)[0] + '.json'
text = open(src, encoding='utf8').read().strip()

dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio]))
log = subprocess.run(['ffmpeg', '-v', 'info', '-i', audio, '-af', 'silencedetect=noise=-38dB:d=0.08', '-f', 'null', '-'],
                     capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]
en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = list(zip(st, en + [dur] * (len(st) - len(en))))

# Inicio y fin de la voz
v0 = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
v1 = sil[-1][0] if sil and sil[-1][1] >= dur - 0.05 else dur
inner = [(a, b) for a, b in sil if a > v0 + 0.05 and b < v1 - 0.05]

# Cortes del guion: índice del último carácter de puntuación
breaks = []
for m in re.finditer(r'\.\.\.|[.?:,]', text):
    strong = m.group() != ','
    breaks.append((m.end() - 1, strong))
breaks = [b for b in breaks if b[0] < len(text) - 1]  # el final ya es v1

weight = lambda s: sum(0.25 if not c.isalnum() else 1.0 for c in s)
total_w = weight(text)
speech_total = (v1 - v0) - sum(b - a for a, b in inner)
R = total_w / speech_total  # "letras" por segundo de voz

def speech_between(t0, t1):
    return (t1 - t0) - sum(max(0, min(b, t1) - max(a, t0)) for a, b in inner)

def seg_cost(c0, c1, t0, t1):
    w = weight(text[c0:c1 + 1])
    s = speech_between(t0, t1)
    if s <= 0.05:
        return 1e9
    return w * math.log((w / s) / R) ** 2

# Nodos: (índice de carácter, tiempo de fin de voz, tiempo de reanudación)
# DP sobre cortes; cada corte se asigna a una pausa o (si es coma) se omite.
INF = 1e18
nodes_t = [(v0, v0)] + inner  # posición 0 = arranque
best = {(-1, 0): (0.0, None)}  # (corte idx, pausa idx) -> costo, previo
order = [(-1, 0)]
for bi, (ci, strong) in enumerate(breaks):
    for pj in range(1, len(nodes_t)):
        a, b = nodes_t[pj]
        cand = None
        for (pbi, ppj), (cost, _) in list(best.items()):
            if pbi >= bi or ppj >= pj:
                continue
            # los cortes intermedios omitidos deben ser comas
            if any(breaks[k][1] for k in range(pbi + 1, bi)):
                continue
            c0 = breaks[pbi][0] + 1 if pbi >= 0 else 0
            t0 = nodes_t[ppj][1]
            # pausas largas que quedan sin corte asignado: penalización
            skipped = sum(max(0, (nodes_t[k][1] - nodes_t[k][0]) - 0.12) for k in range(ppj + 1, pj))
            c = cost + seg_cost(c0, ci, t0, a) + 40 * skipped
            c -= (12 if strong else 3) * min(0.45, b - a)  # cortes fuertes prefieren pausas largas
            if cand is None or c < cand[0]:
                cand = (c, (pbi, ppj))
        if cand:
            best[(bi, pj)] = cand

# cerrar con el final
final = None
for (pbi, ppj), (cost, _) in best.items():
    if any(breaks[k][1] for k in range(pbi + 1, len(breaks))):
        continue
    c0 = breaks[pbi][0] + 1 if pbi >= 0 else 0
    skipped = sum(max(0, (nodes_t[k][1] - nodes_t[k][0]) - 0.12) for k in range(ppj + 1, len(nodes_t)))
    c = cost + seg_cost(c0, len(text) - 1, nodes_t[ppj][1], v1) + 40 * skipped
    if final is None or c < final[0]:
        final = (c, (pbi, ppj))

anchors = [(len(text) - 1, v1, v1)]
key = final[1]
while key != (-1, 0):
    bi, pj = key
    anchors.append((breaks[bi][0], nodes_t[pj][0], nodes_t[pj][1]))
    key = best[key][1]
anchors.reverse()

starts = [0.0] * len(text)
ends = [0.0] * len(text)
c0, t0 = 0, v0
for ci, a, b in anchors:
    seg = text[c0:ci + 1]
    ws = [1.0 if ch.isalnum() else 0.25 for ch in seg]
    tot = sum(ws)
    sp = speech_between(t0, a)
    # mapa "tiempo de voz" -> tiempo real saltando las pausas internas
    holes = [(x, y) for x, y in inner if x >= t0 and y <= a]
    def real(s):
        t = t0
        for x, y in holes:
            if t + s <= x:
                break
            s -= (x - t)
            t = y
        return t + s
    acc = 0.0
    for k, ch in enumerate(seg):
        starts[c0 + k] = real(sp * acc / tot)
        acc += ws[k]
        ends[c0 + k] = real(sp * acc / tot)
    c0, t0 = ci + 1, b
    # espacios / saltos entre el corte y la próxima palabra
for k in range(c0, len(text)):
    starts[k] = ends[k] = v1

json.dump({'source': 'elevenlabs-archivo', 'text': text, 'duration': dur,
           'alignment': {'chars': list(text), 'starts': starts, 'ends': ends}},
          open(out, 'w'), ensure_ascii=False)
print(f'voz: {dur:.2f} s · habla {v0:.2f}–{v1:.2f} s · composición {dur + 1.5:.2f} s')
for ci, a, b in anchors:
    frag = text[max(0, ci - 22):ci + 1].replace('\n', ' ')
    print(f'  {a:6.2f} s  …{frag}')
