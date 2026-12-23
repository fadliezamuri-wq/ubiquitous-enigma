#!/bin/sh
# Bina semula: sh build.sh   (LIB dicetak oleh setup.sh skill sitinazeerah)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; O=$HERE/out; mkdir -p "$O"; cd "$LIB"
.venv/bin/python "$HERE/mix.py"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$O/mix.wav" "$O/penuh.mp4" 24 0
ffmpeg -v error -y -i "$O/penuh.mp4" -c:v libx264 -crf 28 -maxrate 9M -bufsize 18M -preset fast -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/rindu.mp4"
ffmpeg -v error -y -ss 2.2 -i "$HERE/rindu.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
