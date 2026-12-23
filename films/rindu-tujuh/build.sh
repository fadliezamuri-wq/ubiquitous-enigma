#!/bin/sh
# Versi tujuh beradik bagi ../rindu-pasir: kod, fon dan muzik dikongsi; data.json memilih watak dan ayat. Jalankan: sh build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; O=$HERE/out; M=$O/film; A=$HERE/../rindu-pasir; mkdir -p "$M/out"
cp -r "$A/index.html" "$A/main.js" "$A/mix.py" "$A/fonts" "$M/"; cp "$HERE/${DATA:-data.json}" "$M/data.json"; cd "$LIB"
[ -n "$STILL" ] && exec node core/render/still.mjs "$M" $STILL --size 1080x1920
.venv/bin/python "$M/mix.py"
node core/render/video.mjs "$M" --size 1080x1920 --fps 24 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$M/out/mix.wav" "$O/penuh.mp4" 24 0
ffmpeg -v error -y -i "$O/penuh.mp4" -c:v libx264 -crf 28 -maxrate 9M -bufsize 18M -preset fast -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/${NAMA:-rindu-tujuh}.mp4"
ffmpeg -v error -y -ss 2.2 -i "$HERE/${NAMA:-rindu-tujuh}.mp4" -frames:v 1 -q:v 3 "$HERE/${POSTER:-poster}.jpg"
