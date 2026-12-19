#!/usr/bin/env bash
# Copia los clips de gea-canvas/media-raw/ a public/media/ listos para Remotion:
# H.264 yuv420p, sin audio, keyframe cada 12 cuadros (scrubbing fluido en el Studio).
# Las fotos (.jpg/.png/.webp) se copian tal cual.
set -euo pipefail
cd "$(dirname "$0")/.."
RAW=../media-raw
mkdir -p public/media
shopt -s nullglob nocaseglob
for f in "$RAW"/*.{mp4,mov,m4v,webm}; do
  out="public/media/$(basename "${f%.*}").mp4"
  [[ -f "$out" && "$out" -nt "$f" ]] && continue
  echo "→ $out"
  ffmpeg -v error -y -i "$f" -an -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 -g 12 -movflags +faststart "$out"
done
for f in "$RAW"/*.{jpg,jpeg,png,webp}; do cp -u "$f" public/media/; done
ls -1 public/media
