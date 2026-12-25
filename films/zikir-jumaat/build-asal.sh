#!/bin/sh
# Versi bacaan asal. Letak bunyi video asal di out/asal.wav (48 kHz), kemudian: sh build-asal.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; O=$HERE/out; M=$O/film; mkdir -p "$M/out"
cp -r "$HERE/index.html" "$HERE/main.js" "$HERE/mix.py" "$HERE/fonts" "$M/"; cp "$HERE/data-asal.json" "$M/data.json"; cp "$O/asal.wav" "$M/out/"; cd "$LIB"
[ -n "$STILL" ] && exec node core/render/still.mjs "$M" $STILL --size 1080x1920
.venv/bin/python "$M/mix.py"
node core/render/video.mjs "$M" --size 1080x1920 --fps 30 --workers "${WORKERS:-4}" --out "$O/video-asal.mp4"
sh core/render/mux.sh "$O/video-asal.mp4" "$M/out/mix.wav" "$O/penuh-asal.mp4" 30 0
ffmpeg -v error -y -i "$O/penuh-asal.mp4" -c:v libx264 -crf 22 -preset fast -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/zikir-jumaat-suara-asal.mp4"
