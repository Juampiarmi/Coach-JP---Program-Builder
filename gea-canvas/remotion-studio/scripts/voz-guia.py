#!/usr/bin/env python3
"""
VOZ GUÍA TEMPORAL (espeak-ng) — solo para revisar ritmo y cortes mientras no esté la voz de Ceci.
Genera el mismo formato que scripts/voz-ceci.mjs (mp3 + json con tiempos por carácter), así la
composición funciona igual. La composición muestra un sello "VOZ GUÍA" mientras source != elevenlabs.

  python3 scripts/voz-guia.py [guion/promo-verano.txt] [public/voz-ceci-verano]
"""
import json, re, subprocess, sys, tempfile, wave, os
import numpy as np

src = sys.argv[1] if len(sys.argv) > 1 else 'guion/promo-verano.txt'
out = sys.argv[2] if len(sys.argv) > 2 else 'public/voz-ceci-verano'
text = open(src, encoding='utf8').read().strip()
SR = 22050

# Segmentos: cortamos después de "...", ".", "?", ":" y saltos de párrafo (cada uno con su pausa).
pieces = re.findall(r'.+?(?:\.\.\.|[.?:](?=\s)|\n\n|$)', text, flags=re.S)
PAUSE = {'...': 0.42, '.': 0.5, '?': 0.45, ':': 0.3}

audio, chars, starts, ends = [], [], [], []
t = 0.0
tmp = tempfile.mkdtemp()
for i, seg in enumerate(pieces):
    spoken = seg.strip()
    if not spoken:
        for c in seg:
            chars.append(c); starts.append(t); ends.append(t)
        continue
    wav = os.path.join(tmp, f'{i}.wav')
    subprocess.run(['espeak-ng', '-v', 'es-419+f3', '-s', os.environ.get('GUIA_SPEED', '150'), '-p', '42', '-w', wav, spoken], check=True)
    with wave.open(wav) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        sr = w.getframerate()
    # recorte de silencios al inicio y al final
    nz = np.where(np.abs(x) > 0.01)[0]
    x = x[nz[0]:nz[-1] + 1] if len(nz) else x
    if sr != SR:
        x = np.interp(np.linspace(0, len(x), int(len(x) * SR / sr), endpoint=False), np.arange(len(x)), x)
    dur = len(x) / SR
    lead = seg[: len(seg) - len(seg.lstrip())]
    for c in lead:
        chars.append(c); starts.append(t); ends.append(t)
    body = seg.lstrip()
    n = max(len(body), 1)
    for k, c in enumerate(body):
        chars.append(c); starts.append(t + dur * k / n); ends.append(t + dur * (k + 1) / n)
    audio.append(x)
    t += dur
    tail = spoken[-3:] if spoken.endswith('...') else spoken[-1]
    p = PAUSE.get(tail, 0.12) + (0.35 if seg.endswith('\n\n') else 0)
    audio.append(np.zeros(int(p * SR), dtype=np.float32))
    t += p

y = np.concatenate(audio)
y = (y / max(1e-6, np.abs(y).max()) * 0.85 * 32767).astype(np.int16)
wav_out = os.path.join(tmp, 'all.wav')
with wave.open(wav_out, 'w') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav_out, '-ar', '44100', '-b:a', '128k', out + '.mp3'], check=True)
duration = len(y) / SR
json.dump({'source': 'guia-espeak', 'text': ''.join(chars), 'duration': duration,
           'alignment': {'chars': chars, 'starts': starts, 'ends': ends}}, open(out + '.json', 'w'), ensure_ascii=False)
print(f'voz guía: {duration:.2f} s')
