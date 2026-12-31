#!/bin/sh
# Gambar muka depan (cover.jpg). Jalankan: sh kulit.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; T=$(mktemp -d); mkdir -p "$T/f/k"; cp -r "$HERE/../rindu-pasir" "$T/f/"; cp "$HERE/build.sh" "$HERE/babak.js" "$HERE/mix.py" "$T/f/k/"
echo '{"siapa":"ibu","kulit":1,"dur":20,"cut":[0],"teks":[]}' > "$T/f/k/data.json"
STILL="6.5" sh "$T/f/k/build.sh"; cp "$T/f/k/out/film/stills/t_6.5.jpg" "$HERE/cover.jpg"
