#!/bin/bash
# Refaz tudo que está em public/filme. Precisa de gcc, ffmpeg e Python com numpy e Pillow.
# Leva alguns minutos: são 300 quadros com milhões de raios.
set -euo pipefail
cd "$(dirname "$0")"
SITE="$(realpath ../../public/filme)"
mkdir -p obra && cd obra

gcc -O3 -march=native -ffast-math -o buraco ../buraco.c -lm -lpthread
python3 ../ruido.py

# Fotos: capa, visto de cima e de perfil.
./buraco 1440 1080 3 11 -19 22 24.6 2.7 11 0.5 0.5 10 30 0 1 1 > capa.rgb
./buraco 900 900 3 79 0 22 13.4 2.7 6.6 0.5 0.5 10 30 0 1 1.1 > cima.rgb
./buraco 2400 900 3 1.2 0 24 46 2.7 20 0.70 0.60 10 30 0 1 1.5 > horizonte.rgb
python3 ../imagens.py "$SITE"

# Filme: 10 segundos a 30 quadros por segundo, e o fim emenda no começo.
VIDEO="-hide_banner -loglevel error -y"
COR="-colorspace bt709 -color_primaries bt709 -color_trc bt709"
./buraco 1440 1080 2 11 -19 22 24.6 2.7 11 0.5 0.5 10 30 0 300 1 |
  ffmpeg $VIDEO -f rawvideo -pix_fmt rgb24 -s 1440x1080 -r 30 -i - \
    -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
    -c:v libx264 -preset ultrafast -crf 6 $COR mestre.mp4

av1()  { ffmpeg $VIDEO -i mestre.mp4 -vf "scale=$1:flags=lanczos" -c:v libsvtav1 -preset 4 -crf "$2" -pix_fmt yuv420p10le -g 300 -an -movflags +faststart "$SITE/$3"; }
h264() { ffmpeg $VIDEO -i mestre.mp4 -vf "scale=$1:flags=lanczos" -c:v libx264 -preset slow -crf "$2" -pix_fmt yuv420p -profile:v high -g 300 -an -movflags +faststart "$SITE/$3"; }
av1  1280:960 38 buraco-1280.av1.mp4
av1  720:540  40 buraco-720.av1.mp4
h264 1120:840 27 buraco-1120.h264.mp4
h264 720:540  28 buraco-720.h264.mp4
