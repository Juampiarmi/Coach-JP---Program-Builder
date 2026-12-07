#!/usr/bin/env bash
# Fase 2 · masterización de audio del render final (no toca el video):
# AAC-LC estéreo 48 kHz 320 kbps, normalizado a -14 LUFS integrados. El loudnorm apunta a -2.0 dBTP porque
# la codificación AAC sube el pico ~0.4 dB: así el archivo final queda por debajo de -1.5 dBFS.
#   bash scripts/masterizar-audio.sh out/gea-verano-reel.mp4  →  out/gea-verano-reel-master.mp4
set -euo pipefail
in="$1"; out="${in%.mp4}-master.mp4"
stats=$(ffmpeg -hide_banner -nostats -i "$in" -af loudnorm=I=-14:TP=-2.0:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
get() { echo "$stats" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "$in" -c:v copy \
  -af "loudnorm=I=-14:TP=-2.0:LRA=11:measured_I=$(get input_i):measured_TP=$(get input_tp):measured_LRA=$(get input_lra):measured_thresh=$(get input_thresh):offset=$(get target_offset):linear=true,aresample=48000" \
  -c:a aac -profile:a aac_low -ac 2 -ar 48000 -b:a 320k -movflags +faststart "$out"
ffmpeg -hide_banner -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
echo "✔ $out"
