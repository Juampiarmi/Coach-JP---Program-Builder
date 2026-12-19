#!/usr/bin/env bash
# Tanda creativa: genera TODOS los borradores en ../borradores-tanda-creativa/ (Reels SOLO en 540p, estáticas a su medida).
#   npm run borradores:tanda
set -euo pipefail
cd "$(dirname "$0")/.."
D=../borradores-tanda-creativa
mkdir -p "$D"/{1-reel-modo-noche,2-reel-pov-detalles,3-carrusel-elegi-el-plan,4-historias-diccionario,_laminas}
still() { npx remotion still src/index.ts "$1" "$D/$2" --image-format=png --log=error; echo "✓ $2"; }
for i in 1 2 3 4 5; do still "Tanda-Plan-$i" "3-carrusel-elegi-el-plan/plan-$i-1080x1350.png"; done
for i in 1 2 3; do still "Tanda-Dicc-$i" "4-historias-diccionario/diccionario-$i-1080x1920.png"; done
npx remotion render GeaModoNoche "$D/1-reel-modo-noche/modo-noche-borrador-540p.mp4" --scale=0.5 --crf=28 --image-format=png --log=error
npx remotion render GeaPovDetalles "$D/2-reel-pov-detalles/pov-detalles-borrador-540p.mp4" --scale=0.5 --crf=28 --image-format=png --log=error
python3 scripts/laminas-tanda.py
echo listo
