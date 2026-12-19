#!/usr/bin/env bash
# Semana de Fiestas (21–27 dic + 31 dic): genera TODOS los borradores en ../borradores-semana-fiestas/.
# Placas estáticas: PNG a su tamaño de publicación (1080×1350 / 1080×1920). Videos: SOLO borrador 540p.
#   bash scripts/borradores-semana.sh
set -euo pipefail
cd "$(dirname "$0")/.."
D=../borradores-semana-fiestas
still() { npx remotion still src/index.ts "Fiestas-$1" "$D/$2" --image-format=png --log=error; echo "✓ $2"; }
mkdir -p "$D"/{dia-1-reel-salir-rutina,dia-2-carrusel,dia-3-fiestas,dia-4-nochebuena,dia-5-volvimos,dia-6-motos,dia-7-reel-chat,dia-31-anio-nuevo}

for i in 1 2 3 4 5; do still "Dia2-P$i" "dia-2-carrusel/placa-$i.png"; done
still Dia3-Fiestas-feed  dia-3-fiestas/fiestas-feed-1080x1350.png
still Dia3-Fiestas-story dia-3-fiestas/fiestas-story-1080x1920.png
still Dia4-Nochebuena-feed dia-4-nochebuena/nochebuena-feed-1080x1350.png
still Dia5-Volvimos-feed  dia-5-volvimos/volvimos-feed-1080x1350.png
still Dia5-Volvimos-story dia-5-volvimos/volvimos-story-1080x1920.png
still Dia31-AnioNuevo-feed  dia-31-anio-nuevo/anio-nuevo-feed-1080x1350.png
still Dia31-AnioNuevo-story dia-31-anio-nuevo/anio-nuevo-story-1080x1920.png

npx remotion render Fiestas-Nochebuena "$D/dia-4-nochebuena/nochebuena-reel-borrador-540p.mp4" --scale=0.5 --crf=28 --image-format=png --log=error
npx remotion render Fiestas-Motos "$D/dia-6-motos/motos-reel-borrador-540p.mp4" --scale=0.5 --crf=28 --image-format=png --log=error
cp -u out/salir-rutina-editorial-preview.mp4 "$D/dia-1-reel-salir-rutina/salir-rutina-borrador-540p.mp4"

python3 scripts/laminas-semana.py
python3 scripts/preview-semana.py
echo listo
