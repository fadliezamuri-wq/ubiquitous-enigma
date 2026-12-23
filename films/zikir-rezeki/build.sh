#!/bin/sh
# Letak bunyi video asal di out/asal.wav (48 kHz stereo), kemudian: sh build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; O=$HERE/out; cd "$LIB"
.venv/bin/python "$HERE/bunyi.py"; .venv/bin/python core/render/srt.py "$O/cues.json" "$HERE/subtitles.srt"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$O/mix.wav" "$O/penuh.mp4" 30 0
ffmpeg -v error -y -i "$O/penuh.mp4" -c:v libx264 -crf 22 -preset fast -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/zikir-rezeki.mp4"
ffmpeg -v error -y -ss 7.8 -i "$HERE/zikir-rezeki.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
