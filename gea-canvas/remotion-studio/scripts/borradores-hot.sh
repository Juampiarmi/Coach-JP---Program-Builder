#!/usr/bin/env bash
# Modo hot: genera TODOS los borradores en ../borradores-modo-hot/ (Reel SOLO en 540p, estáticas a su medida).
#   npm run borradores:hot
set -euo pipefail
cd "$(dirname "$0")/.."
D=../borradores-modo-hot
mkdir -p "$D"/{1-reel,2-carrusel,3-historias,_laminas}
python3 scripts/grading-hot.py
still() { npx remotion still src/index.ts "$1" "$D/$2" --image-format=png --log=error; echo "✓ $2"; }
for i in 1 2 3 4; do still "Hot-Carrusel-$i" "2-carrusel/carrusel-$i-1080x1350.png"; done
for i in 1 2; do still "Hot-Historia-$i" "3-historias/historia-$i-1080x1920.png"; done
npx remotion render GeaModoHot "$D/1-reel/modo-hot-borrador-540p.mp4" --scale=0.5 --crf=28 --image-format=png --log=error
python3 scripts/laminas-hot.py
echo listo
