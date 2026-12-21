#!/usr/bin/env python3
"""
Música chill nocturna original (sintetizada, sin derechos de terceros) para los Reels de GEA.
Pads cálidos Am9 – Fmaj7 – Cmaj7 – Em7 a 76 BPM, bajo redondo, kick suave, hi-hat con swing y
un arpegio tipo Rhodes. ~60 s, estéreo, 44.1 kHz.

  python3 scripts/musica-chill.py public/musica-chill.wav [segundos]
"""
import sys, wave
import numpy as np

out = sys.argv[1] if len(sys.argv) > 1 else 'public/musica-chill.wav'
LEN = float(sys.argv[2]) if len(sys.argv) > 2 else 60.0
SR, BPM = 44100, 76
beat = 60 / BPM
bar = beat * 4
N = int(LEN * SR)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, a):  # filtro pasa bajos de un polo (a pequeño = más oscuro)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y

chords = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 64, 67], [52, 55, 59, 62, 66]]
roots = [45, 41, 36, 40]

def add(sig, start, pan=0.0):
    i = int(start * SR); j = min(N, i + len(sig))
    if i >= N: return
    s = sig[: j - i]
    L[i:j] += s * (1 - pan) ; R[i:j] += s * (1 + pan)

nbars = int(np.ceil(LEN / bar))
for b in range(nbars):
    ch, root, t0 = chords[b % 4], roots[b % 4], b * bar
    # pad: sierras desafinadas, envolvente lenta
    n = int(bar * 1.15 * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 0.9) * np.minimum(1, (bar * 1.15 - tt) / 0.5)
    pad = np.zeros(n)
    for m in ch:
        for d in (-0.08, 0.08):
            ph = 2 * np.pi * hz(m + d) * tt
            pad += np.sin(ph) * 0.6 + np.sin(2 * ph) * 0.15
    add(pad * env * 0.018, t0, pan=0.0)
    # bajo
    for k, off in enumerate((0, 2.5)):
        n = int(beat * 1.4 * SR); tt = np.arange(n) / SR
        e = np.exp(-tt * 2.2) * np.minimum(1, tt / 0.01)
        add(np.sin(2 * np.pi * hz(root - 12 + (7 if k else 0)) * tt) * e * 0.22, t0 + off * beat)
    # arpegio Rhodes (sinusoide + leve FM) con eco
    for k in range(8):
        if rng.random() < 0.35: continue
        m = ch[(k * 2) % len(ch)] + 12
        n = int(beat * 1.5 * SR); tt = np.arange(n) / SR
        e = np.exp(-tt * 3.5) * np.minimum(1, tt / 0.004)
        note = np.sin(2 * np.pi * hz(m) * tt + 0.8 * np.sin(2 * np.pi * hz(m) * 2 * tt) * np.exp(-tt * 6)) * e * 0.05
        st = t0 + k * beat / 2 + (0.06 if k % 2 else 0)
        pan = -0.4 if k % 2 else 0.4
        add(note, st, pan); add(note * 0.35, st + beat * 0.75, -pan)
    # batería suave desde el compás 2
    if b >= 1:
        for k in (0, 2.5):
            n = int(0.35 * SR); tt = np.arange(n) / SR
            f = 50 + 90 * np.exp(-tt * 25)
            add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9) * 0.32, t0 + k * beat)
        for k in (1, 3):  # rim/snap suave
            n = int(0.12 * SR); tt = np.arange(n) / SR
            add(lp(rng.standard_normal(n), 0.35) * np.exp(-tt * 40) * 0.06, t0 + k * beat, pan=0.1)
        for k in range(8):  # hi-hat con swing
            n = int(0.05 * SR); tt = np.arange(n) / SR
            hh = np.diff(rng.standard_normal(n + 1)) * np.exp(-tt * 90) * (0.022 if k % 2 else 0.032)
            add(hh, t0 + k * beat / 2 + (0.07 if k % 2 else 0), pan=-0.25)

# vinilo/ruido de ambiente muy bajo + fundido de entrada/salida
L += lp(rng.standard_normal(N), 0.05) * 0.004; R += lp(rng.standard_normal(N), 0.05) * 0.004
fade = np.minimum(1, t / 2.0) * np.minimum(1, (LEN - t) / 3.0)
st = np.stack([L * fade, R * fade], axis=1)
st = np.tanh(st * 1.6) / np.tanh(1.6)
st = st / np.abs(st).max() * 0.89
with wave.open(out, 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes())
print(f'música: {LEN:.0f} s → {out}')
