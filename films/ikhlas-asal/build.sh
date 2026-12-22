#!/bin/sh
# Versi suara asal. Letak video asal di out/sumber.mp4, kemudian: sh build.sh   (lukisan dikongsi dengan ../ikhlas)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; export LIB; PATH="$LIB/.alat:$PATH"; export PATH; PY=$LIB/.venv/bin/python; O=$HERE/out; A=$HERE/../ikhlas
[ -f "$O/sumber.mp4" ] || { echo "tiada out/sumber.mp4"; exit 1; }
mkdir -p "$O/film"; cp -r "$A/index.html" "$A"/main.js "$A"/toon.js "$A"/cast.js "$A"/props.js "$A/fonts" "$HERE/timeline.json" "$O/film/"; cd "$LIB"
"$PY" "$HERE/bunyi.py"; "$PY" core/render/srt.py "$O/cues.json" "$HERE/subtitles_ms.srt"
node core/render/video.mjs "$O/film" --size 1080x1920 --fps 24 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$O/mix.wav" "$HERE/ikhlas-asal.mp4" 24 0
