#!/usr/bin/env bash
# Fase 2 · masterización de audio del render final (no toca el video):
# AAC-LC estéreo 48 kHz 320 kbps, normalizado a -14 LUFS integrados con pico por debajo de -1.5 dBFS.
#  1. loudnorm de dos pasadas (apunta a -2.0 dBTP porque el AAC sube el pico ~0.4 dB) → WAV intermedio sin pérdida.
#  2. Corrección fina: si el intermedio quedó a más de 0.2 LU de -14 (pasa en piezas cortas o con SFX muy picudos,
#     donde loudnorm cae en modo dinámico), se aplica la ganancia exacta y un limitador de pico a -2 dB.
#  3. Una sola codificación AAC.
#   bash scripts/masterizar-audio.sh out/gea-verano-reel.mp4  →  out/gea-verano-reel-master.mp4
set -euo pipefail
in="$1"; out="${in%.mp4}-master.mp4"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
stats=$(ffmpeg -hide_banner -nostats -i "$in" -af loudnorm=I=-14:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$stats" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$in" -vn \
  -af "loudnorm=I=-14:TP=-2.0:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" \
  -ac 2 -ar 48000 -c:a pcm_f32le "$tmp/a.wav"
measI() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}'; }
src="$tmp/a.wav"
for pass in 1 2; do
  I=$(measI "$src")
  g=$(python3 -c "print(round(-14-($I),2))")
  if python3 -c "import sys;sys.exit(0 if abs($g)>0.2 else 1)"; then
    echo "   ajuste fino ${pass}: ${I} LUFS → ganancia ${g} dB + limitador"
    ffmpeg -v error -y -i "$src" -af "volume=${g}dB,alimiter=limit=0.79:attack=2:release=50:level=false:asc=true" -c:a pcm_f32le "$tmp/b$pass.wav"
    src="$tmp/b$pass.wav"
  fi
done
ffmpeg -v error -y -i "$in" -i "$src" -map 0:v -map 1:a -c:v copy \
  -c:a aac -profile:a aac_low -ac 2 -ar 48000 -b:a 320k -movflags +faststart "$out"
ffmpeg -hide_banner -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
echo "✔ $out"
