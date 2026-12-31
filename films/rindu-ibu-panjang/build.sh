#!/bin/sh
# Versi panjang bagi ../rindu-ibu: enjin pasir dan fon dari ../rindu-pasir, babak tambahan dari babak.js. Jalankan: sh build.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; O=$HERE/out; M=$O/film; A=$HERE/../rindu-pasir; mkdir -p "$M/out"
cp -r "$A/index.html" "$A/fonts" "$HERE/data.json" "$HERE/mix.py" "$M/"
python3 - "$A/main.js" "$HERE/babak.js" "$M/main.js" <<'P'
import sys
s, b = open(sys.argv[1]).read(), open(sys.argv[2]).read()
m = '// cahaya melalui pasir'; assert s.count(m) == 1; s = s.replace(m, b + m)
i = s.index("R('a', (D.t1"); j = s.index('window.TEXTS'); s = s[:i] + "for (const [id, x, a, z] of D.teks) R(id, x, id === 'z' ? 700 : 1400, id === 'z' ? 1000 : 1620, a, z); }; " + s[j:]
open(sys.argv[3], 'w').write(s)
P
cd "$LIB"
[ -n "$STILL" ] && exec node core/render/still.mjs "$M" $STILL --size 1080x1920
.venv/bin/python "$M/mix.py"
node core/render/video.mjs "$M" --size 1080x1920 --fps 24 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$M/out/mix.wav" "$O/penuh.mp4" 24 0
ffmpeg -v error -y -i "$O/penuh.mp4" -c:v libx264 -crf 28 -maxrate 4500k -bufsize 9M -preset fast -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/rindu-ibu-panjang.mp4"
ffmpeg -v error -y -ss 2.2 -i "$HERE/rindu-ibu-panjang.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
