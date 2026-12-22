#!/bin/sh
# Bina semula iklan: sh build.sh   (LIB dicetak oleh .claude/skills/sitinazeerah/scripts/setup.sh; perlu `deps voice`)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "tetapkan LIB kepada folder pustaka"; exit 1; }
PATH="$LIB/.alat:$PATH"; export PATH; PY=$LIB/.venv/bin/python; cd "$LIB"; mkdir -p "$HERE/out"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"
"$PY" core/tts/tts_zh.py "$HERE/voice/lines.json" "$HERE/out/voice" --voice ms-MY-YasminNeural
node core/render/events.mjs "$HERE"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers "${WORKERS:-3}" --out "$HERE/out/video.mp4" & V=$!
"$PY" "$HERE/mix.py" || { kill $V; exit 1; }; wait $V
"$PY" core/render/srt.py "$HERE/out/cues.json" "$HERE/subtitles_ms.srt"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/mug-sma.mp4" 24 1
# salinan kecil untuk WhatsApp, TikTok dan Shopee
ffmpeg -v error -y -i "$HERE/mug-sma.mp4" -c:v libx264 -crf 25 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/out/kecil.mp4" && mv "$HERE/out/kecil.mp4" "$HERE/mug-sma.mp4"
ffmpeg -v error -y -ss 25 -i "$HERE/mug-sma.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
node core/render/readcheck.mjs "$HERE" --size 1080x1920
