#!/bin/sh
# Bina filem: sh build.sh  (perlu out/asal.wav dan out/depan.wav, audio asal 48 kHz)
set -e
F=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; export LIB; [ -d "$LIB/.alat" ] && PATH=$LIB/.alat:$PATH
"$LIB/.venv/bin/python" "$F/mix.py"; cd "$LIB"
node core/render/video.mjs "$F" --size 1080x1920 --fps 24 --workers 4 --out "$F/out/video.mp4"
sh core/render/mux.sh "$F/out/video.mp4" "$F/out/mix.wav" "$F/$(basename "$F")-suara-asal.mp4" 24 0
ffmpeg -y -loglevel error -i "$F/$(basename "$F")-suara-asal.mp4" -c:v libx264 -preset medium -crf 26 -tune animation -c:a copy -movflags +faststart "$F/out/kecil.mp4"; mv "$F/out/kecil.mp4" "$F/$(basename "$F")-suara-asal.mp4"
ffmpeg -y -loglevel error -ss "${POSTER:-57.5}" -i "$F/$(basename "$F")-suara-asal.mp4" -frames:v 1 -q:v 2 "$F/poster.jpg"
