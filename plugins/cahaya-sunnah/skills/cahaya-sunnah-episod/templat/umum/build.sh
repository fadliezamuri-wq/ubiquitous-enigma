#!/bin/sh
# Bina semula filem dari awal: sh build.sh
# Perlu: pustaka Lemo-Opuscar (core deps dipasang), node, ffmpeg, python venv pustaka.
LIB=/root/lemo-opuscar
POSTER_T=${POSTER_T:-86}   # saat bingkai poster
set -e
P=$(cd "$(dirname "$0")" && pwd)
PY="$LIB/.venv/bin/python"
cd "$LIB"
[ -f "$P/tools/pre.sh" ] && sh "$P/tools/pre.sh" "$LIB" "$P"        # aset statik gaya (cth. kertas cat air), jika ada
"$PY" "$P/tools/timeline.py" "$P"                            # potong VO, susun baris, tulis timeline.js
node core/render/events.mjs "$P" --size 1080x1920               # peristiwa bunyi → events.json
"$PY" "$P/tools/mix.py" "$P" "$LIB"                            # campuran → out/mix.wav (tiada muzik)
node core/render/video.mjs "$P" --fps 30 --size 1080x1920 --out "$P/out/video.mp4"
node "$P/tools/cues.mjs" "$P" "$LIB" "$P/out/cues.json"
"$PY" core/render/srt.py "$P/out/cues.json" "$P/subtitles_ms.srt"
if ffmpeg -version | head -1 | grep -qE 'version n?[7-9]|version n?[1-9][0-9]'; then
  sh core/render/mux.sh "$P/out/video.mp4" "$P/out/mix.wav" "$P/__FILM__.mp4" 30 2
else
  sh "$P/tools/mux6.sh" "$P/out/video.mp4" "$P/out/mix.wav" "$P/__FILM__.mp4"
fi
node core/render/still.mjs "$P" $POSTER_T --size 1080x1920 --out "$P/out/poster"
cp "$P/out/poster/t_$POSTER_T.jpg" "$P/poster.jpg"
echo "siap: $P/__FILM__.mp4"
