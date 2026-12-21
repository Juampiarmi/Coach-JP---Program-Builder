#!/usr/bin/env python3
"""
SFX originales de chat (sintetizados): 'enviado' (pop suave y grave, mensaje del cliente)
y 'recibido' (doble tono limpio tipo campanita, respuesta de Hotel GEA). WAV estéreo 48 kHz.

  python3 scripts/sfx-chat.py public
"""
import sys, wave
import numpy as np

outdir = sys.argv[1] if len(sys.argv) > 1 else 'public'
SR = 48000

def write(name, x):
    x = x / np.max(np.abs(x)) * 0.7
    st = np.stack([x, x], 1)
    with wave.open(f'{outdir}/{name}', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype('<i2').tobytes())

def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

# enviado: barrido corto descendente con cuerpo (pop de burbuja)
n = int(0.16 * SR); t = np.arange(n) / SR
f = 720 * np.exp(-t * 14) + 260
ph = 2 * np.pi * np.cumsum(f) / SR
write('sfx-enviado.wav', np.sin(ph) * env(n, 0.003, 0.035) + 0.25 * np.sin(2 * ph) * env(n, 0.002, 0.02))

# recibido: dos notas cristalinas (E6 → A6) con parciales suaves
def tone(fr, dur, d):
    m = int(dur * SR); tt = np.arange(m) / SR
    return (np.sin(2 * np.pi * fr * tt) + 0.3 * np.sin(2 * np.pi * 2 * fr * tt) + 0.12 * np.sin(2 * np.pi * 3.01 * fr * tt)) * env(m, 0.004, d)
a = tone(1318.5, 0.22, 0.06); b = tone(1760.0, 0.42, 0.11)
gap = int(0.085 * SR)
x = np.zeros(gap + len(b)); x[:len(a)] += a; x[gap:] += b
write('sfx-recibido.wav', x)
print('ok')
