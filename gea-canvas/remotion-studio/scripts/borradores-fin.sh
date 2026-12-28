#!/usr/bin/env bash
# Fin de año: 4 historias 1080×1920 → ../borradores-fin-de-ano/
#   npm run borradores:fin
set -euo pipefail
cd "$(dirname "$0")/.."
D=../borradores-fin-de-ano
mkdir -p "$D"
python3 scripts/grading-hot.py fotos
n=(x lunes-28 martes-29 miercoles-30 jueves-31)
for i in 1 2 3 4; do npx remotion still src/index.ts "FinDeAno-$i" "$D/historia-$i-${n[$i]}-1080x1920.png" --image-format=png --log=error; echo "✓ historia $i"; done
