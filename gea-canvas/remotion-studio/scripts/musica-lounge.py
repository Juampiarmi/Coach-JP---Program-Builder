#!/usr/bin/env python3
"""
Hotel GEA · música de fondo estándar: R&B instrumental oscuro / lounge nocturno sensual (original, sintetizada,
sin derechos de terceros). 80 BPM, Fa menor, ~60 s, estéreo 48 kHz.

  · Rhodes FM cálido con trémolo estéreo, acordes neo-soul: Fm9 · Dbmaj9 · Bbm9 · C7(b9 b13)
  · Sub-bajo redondo con saturación suave y glissando corto entre notas
  · Batería lenta y envolvente: bombo profundo, snare/clap suave con reverb, hi-hats con swing de semicorcheas
  · Colchón atmosférico (pad filtrado) + aire de vinilo casi imperceptible
  · Bombeo suave (sidechain) del Rhodes y el pad contra el bombo, reverb de sala por convolución

  python3 scripts/musica-lounge.py public/musica-lounge-rnb.wav [segundos]
Requiere numpy y scipy. Después: npm run musica (normaliza a -19 LUFS y exporta mp3).
"""
import sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

out = sys.argv[1] if len(sys.argv) > 1 else 'public/musica-lounge-rnb.wav'
LEN = float(sys.argv[2]) if len(sys.argv) > 2 else 60.0
SR, BPM = 48000, 80
BEAT = 60 / BPM
BAR = 4 * BEAT
N = int(LEN * SR)
rng = np.random.default_rng(345)
L = {k: np.zeros(N) for k in ('keys', 'bass', 'kick', 'snare', 'hats', 'pad', 'fx')}
R = {k: np.zeros(N) for k in L}

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)

def put(bus, sig, t0, gain=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i >= N or i + len(sig) <= 0: return
    a = max(0, -i); i = max(0, i)
    j = min(N, i + len(sig) - a)
    s = sig[a:a + (j - i)] * gain
    L[bus][i:j] += s * np.sqrt(0.5 * (1 - pan)) * 1.414
    R[bus][i:j] += s * np.sqrt(0.5 * (1 + pan)) * 1.414

# ─────────── Armonía (un acorde por compás) ───────────
CHORDS = [  # voicings sin fundamental (la fundamental la toca el bajo)
    ([56, 60, 63, 67], 29),   # Fm9      : Ab C Eb G   · bajo F1
    ([53, 56, 60, 63], 37),   # Dbmaj9   : F Ab C Eb   · bajo Db2
    ([56, 60, 61, 65], 34),   # Bbm9     : Ab C Db F   · bajo Bb1
    ([52, 56, 58, 61], 36),   # C7b9b13  : E Ab Bb Db  · bajo C2
]
SCALE = [53, 56, 58, 60, 63, 65, 68, 70, 72]  # Fa menor pentatónica (fills)

# ─────────── Instrumentos ───────────
def rhodes(m, dur, vel=1.0):
    n = int((dur + 1.6) * SR); t = np.arange(n) / SR; f = hz(m)
    idx = (1.6 + 1.2 * vel) * np.exp(-t * 3.2)            # brillo que se apaga (FM)
    mod = np.sin(2 * np.pi * f * t) * idx
    tine = 0.06 * vel * np.sin(2 * np.pi * f * 14.0 * t) * np.exp(-t * 28)  # "campanita" del tine
    car = np.sin(2 * np.pi * f * t + mod) + 0.35 * np.sin(2 * np.pi * 2 * f * t + 0.5 * mod) * np.exp(-t * 2)
    env = np.minimum(1, t / 0.004) * np.exp(-t * 0.9)
    rel = np.clip(1 - (t - dur) / 0.35, 0, 1)                # apagador al soltar
    return np.tanh(1.3 * (car * env * rel + tine)) * vel

def sub(m, dur, glide_from=None):
    n = int((dur + 0.12) * SR); t = np.arange(n) / SR
    f = np.full(n, hz(m))
    if glide_from is not None:
        g = np.exp(-t / 0.045); f = hz(m) + (hz(glide_from) - hz(m)) * g
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.38 * np.sin(2 * ph) + 0.16 * np.sin(3 * ph)  # armónicos: el bajo se oye en el celular
    env = np.minimum(1, t / 0.012) * np.clip(1 - (t - dur) / 0.1, 0, 1) * (0.82 + 0.18 * np.exp(-t * 2.5))
    return np.tanh(1.6 * x * env) / np.tanh(1.6)

def kick(vel=1.0):
    n = int(0.55 * SR); t = np.arange(n) / SR
    f = 44 + 70 * np.exp(-t * 32)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5)
    knock = np.sin(2 * np.pi * 120 * t) * np.exp(-t * 30) * 0.35  # golpe audible en parlantes chicos
    body = body + knock
    click = lp(rng.standard_normal(n), 2500) * np.exp(-t * 300) * 0.12
    return np.tanh(1.8 * (body + click)) * vel

def snare(vel=1.0):
    n = int(0.5 * SR); t = np.arange(n) / SR
    noise = bp(rng.standard_normal(n), 900, 7000) * np.exp(-t * 16)
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 22) * 0.6
    clap = np.zeros(n)
    for k, d in enumerate((0.0, 0.011, 0.022)):           # clap suave en capas
        i = int(d * SR); m = n - i
        clap[i:] += bp(rng.standard_normal(m), 1100, 4200) * np.exp(-np.arange(m) / SR * (60 if k < 2 else 14)) * 0.5
    return (noise * 0.55 + tone + clap) * vel

def hat(vel=1.0, open_=False):
    n = int((0.32 if open_ else 0.07) * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 7000, 4)
    return x * np.exp(-t * (11 if open_ else 70)) * vel

def pad(notes, dur):
    n = int((dur + 1.0) * SR); t = np.arange(n) / SR
    x = np.zeros(n)
    for m in notes:
        for det in (-0.07, 0.0, 0.07):                     # coro suave
            f = hz(m - 12) * 2 ** (det / 12)
            x += np.sin(2 * np.pi * f * t + rng.random() * 6.28) + 0.25 * np.sin(4 * np.pi * f * t)
    env = np.minimum(1, t / 0.9) * np.clip(1 - (t - dur) / 1.0, 0, 1)
    return lp(x * env, 1400) / (len(notes) * 3)

# ─────────── Arreglo ───────────
bars = int(np.ceil(LEN / BAR))
prev_bass = None
for b in range(bars):
    t0 = b * BAR
    notes, root = CHORDS[b % 4]
    sect = 0 if b < 1 else 1                                  # intro de 1 compás (sin hats ni snare): en Reels cortos el groove entra a los 3 s
    # Rhodes: acorde al 1 (rasgueado humano) y re-ataque suave en el "y" del 3
    for k, m in enumerate(notes):
        jit = rng.normal(0, 0.006)
        put('keys', rhodes(m, BAR * 0.55, 0.85 - 0.06 * k), t0 + k * 0.012 + jit, 0.5, pan=-0.25 + 0.17 * k)
        put('keys', rhodes(m, BAR * 0.32, 0.55), t0 + 2.5 * BEAT + k * 0.01 + jit, 0.3, pan=-0.25 + 0.17 * k)
    # fill de Rhodes cada 2 compases (notas de la pentatónica, al final del compás)
    if b % 2 == 1:
        for i, s in enumerate(rng.choice(SCALE[3:], 3, replace=False)):
            put('keys', rhodes(int(s) + 12, 0.25, 0.5), t0 + (3.0 + 0.33 * i) * BEAT, 0.24, pan=0.35)
    put('pad', pad(notes, BAR), t0, 0.75)
    # Bajo: fundamental larga + pickup en la octava antes del próximo acorde
    put('bass', sub(root, 2.6 * BEAT, prev_bass), t0, 0.26)
    put('bass', sub(root + 12, 0.45 * BEAT), t0 + 2.75 * BEAT, 0.15)
    put('bass', sub(root + 7, 0.5 * BEAT), t0 + 3.4 * BEAT, 0.14)
    prev_bass = root + 7
    # Batería
    put('kick', kick(1.0), t0, 0.36)
    put('kick', kick(0.7), t0 + 1.75 * BEAT, 0.26)
    put('kick', kick(0.85), t0 + 2.5 * BEAT, 0.3)
    if sect:
        for bt in (1, 3):
            put('snare', snare(1.0), t0 + bt * BEAT + 0.012, 0.5, pan=0.05)  # un pelo atrás: groove relajado
        for s16 in range(16):
            sw = 0.62 if s16 % 2 else 0.0                       # swing de semicorcheas
            tt = t0 + (s16 * 0.25 + (0.25 * (sw - 0.5) if s16 % 2 else 0)) * BEAT
            v = (0.55 if s16 % 4 == 0 else 0.38 if s16 % 2 == 0 else 0.26) * (0.85 + 0.3 * rng.random())
            open_ = s16 == 14 and b % 2 == 1
            put('hats', hat(v, open_), tt, 0.45, pan=0.3)

# ─────────── Aire de vinilo (casi imperceptible) ───────────
crackle = np.zeros(N)
pops = rng.integers(0, N, int(LEN * 7))
crackle[pops] = rng.standard_normal(len(pops)) * 0.6
crackle = bp(crackle, 1500, 9000) + lp(rng.standard_normal(N), 1800) * 0.004
L['fx'] += crackle * 0.05; R['fx'] += np.roll(crackle, 900) * 0.05

# ─────────── Sidechain suave contra el bombo ───────────
duck = np.ones(N)
for b in range(bars):
    for bt in (0, 1.75, 2.5):
        i = int((b * BAR + bt * BEAT) * SR)
        m = min(N - i, int(0.32 * SR))
        if m > 0:
            tt = np.arange(m) / SR
            duck[i:i + m] = np.minimum(duck[i:i + m], 1 - 0.32 * np.exp(-tt / 0.11))
for bus in ('keys', 'pad'):
    L[bus] *= duck; R[bus] *= duck

# ─────────── Reverb de sala (convolución, IR estéreo decorrelada) ───────────
def ir(sec, seed):
    g = np.random.default_rng(seed); n = int(sec * SR); t = np.arange(n) / SR
    x = g.standard_normal(n) * np.exp(-t * 6.9 / sec)
    x = lp(x, 6500); x[: int(0.018 * SR)] = 0                 # pre-delay 18 ms
    return x / np.sqrt(np.sum(x ** 2))
IRL, IRR = ir(2.4, 1), ir(2.4, 2)
send = {'keys': 0.42, 'pad': 0.35, 'snare': 0.5, 'hats': 0.12, 'bass': 0.0, 'kick': 0.03, 'fx': 0.0}
mixL = np.zeros(N); mixR = np.zeros(N); revL = np.zeros(N); revR = np.zeros(N)
for bus in L:
    mixL += L[bus]; mixR += R[bus]
    revL += L[bus] * send[bus]; revR += R[bus] * send[bus]
wetL = fftconvolve(hp(revL, 220), IRL)[:N]; wetR = fftconvolve(hp(revR, 220), IRR)[:N]
mixL += wetL * 0.55; mixR += wetR * 0.55

# ─────────── Bus: tono cálido, glue suave, fundidos ───────────
def glue(x, thr=0.35, ratio=2.2):
    env = lp(np.abs(x), 8)
    gain = np.where(env > thr, (thr + (env - thr) / ratio) / np.maximum(env, 1e-9), 1.0)
    return x * gain
mixL = lp(mixL, 11000); mixR = lp(mixR, 11000)
mono = 0.5 * (mixL + mixR)
g = glue(mono) / np.maximum(np.abs(mono), 1e-9)
g = np.where(np.abs(mono) > 1e-6, np.clip(g, 0, 1), 1)
mixL *= lp(g, 20); mixR *= lp(g, 20)
t = np.arange(N) / SR
fade = np.minimum(1, t / 0.6) * np.clip((LEN - t) / 3.0, 0, 1)
st = np.stack([mixL * fade, mixR * fade], 1)
st = np.tanh(st / np.max(np.abs(st)) * 1.1) * 0.89
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print(out, f'{LEN:.0f} s · {BPM} BPM · Fa menor')
