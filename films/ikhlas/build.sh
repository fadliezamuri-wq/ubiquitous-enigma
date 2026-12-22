#!/bin/sh
# Bina semula: sh build.sh   (LIB dicetak oleh setup.sh skill sitinazeerah; perlu `deps voice`)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; export LIB; PATH="$LIB/.alat:$PATH"; export PATH; PY=$LIB/.venv/bin/python; O=$HERE/out; mkdir -p "$O"; cd "$LIB"
"$PY" core/tts/tts_zh.py "$HERE/voice/lines.json" "$O/voice" --voice ms-MY-OsmanNeural; "$PY" "$HERE/lips.py"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"; "$PY" "$HERE/mix.py"; "$PY" core/render/srt.py "$O/cues.json" "$HERE/subtitles_ms.srt"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 24 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$O/mix.wav" "$HERE/ikhlas.mp4" 24 0
ffmpeg -v error -y -ss 52.5 -i "$HERE/ikhlas.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
