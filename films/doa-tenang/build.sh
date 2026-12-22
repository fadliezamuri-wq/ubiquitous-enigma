#!/bin/sh
# Bina semula: sh build.sh   (LIB dicetak oleh setup.sh skill sitinazeerah)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; O=$HERE/out; mkdir -p "$O"; cd "$LIB"
[ -f "$O/voice/d13.wav" ] || .venv/bin/python core/tts/tts_zh.py "$HERE/voice/lines.json" "$O/voice" --voice ms-MY-YasminNeural
.venv/bin/python "$HERE/mix.py"
.venv/bin/python core/render/srt.py "$O/cues.json" "$HERE/subtitles_ms.srt"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$O/mix.wav" "$O/penuh.mp4" 30 0
ffmpeg -v error -y -i "$O/penuh.mp4" -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/doa-tenang.mp4"
ffmpeg -v error -y -ss 22 -i "$HERE/doa-tenang.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
