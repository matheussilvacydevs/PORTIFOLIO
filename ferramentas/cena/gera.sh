#!/usr/bin/env bash
# Refaz todas as fotos das máquinas, do desenho até public/fliperama.
#
# Precisa de Node.js 24 com o Playwright e de Python com bpy, NumPy e Pillow (pip install bpy numpy pillow).
#   PY       o Python que tem o bpy                         (padrão: python3)
#   FIOS     quantos núcleos usar                           (padrão: 4)
#   ESCALA   tamanho em %, para uma prova rápida            (padrão: 100)
#   RUIDO    amostras por ponto, no lugar das de cada foto
set -euo pipefail
cd "$(dirname "$0")"
PY=${PY:-python3} FIOS=${FIOS:-4} ESCALA=${ESCALA:-100}
mkdir -p saida/foto

foto() { # foto largura amostras faixas [estado]
  local nome=saida/foto/$1${5:+-$5}
  FAIXAS=$4 "$PY" foto.py "$1" "$nome.png" $(($2 * ESCALA / 100)) "${RUIDO:-$3}" "$FIOS" ${5:+"$5"}
  if [ "$4" -gt 1 ]; then "$PY" costura.py "$nome"; fi
}

node desenhos.cjs
foto heroi 2400 36 4
foto heroi_cel 1500 32 4
foto jogar 2400 32 4
foto jogar_cel 1500 32 5
for controle in esq dir a b s; do
  foto jogar 2400 32 1 "$controle"
  foto jogar_cel 1500 32 1 "$controle"
done
for projeto in onibus zapdesk silver rf celestia society; do foto maq 640 48 1 "$projeto"; done
"$PY" exporta.py
