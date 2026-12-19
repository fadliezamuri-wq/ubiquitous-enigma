#!/bin/sh
# Sediakan folder filem untuk episod baru: sh episod_baru.sh <folder-episod> <nama-fail-filem> [LIB]
# cth: sh episod_baru.sh cahaya-sunnah/episod/EP002-senyum ep002-senyum
set -e
D="$1"; N="$2"; LIB="${3:-/root/lemo-opuscar}"
[ -n "$D" ] && [ -n "$N" ] || { echo "guna: sh episod_baru.sh <folder-episod> <nama-filem> [LIB]"; exit 2; }
SK=$(cd "$(dirname "$0")/.." && pwd); F="$D/filem-cat-air"
[ -e "$F" ] && { echo "sudah wujud: $F"; exit 1; }
mkdir -p "$F/audio" "$F/out"
cp -R "$SK/templat/." "$F/"
sed -i "s#__FILM__#$N#g; s#^LIB=.*#LIB=$LIB#" "$F/build.sh"
printf 'out/\n' > "$F/.gitignore"
"$LIB/.venv/bin/python" "$F/tools/paper.py" "$F/paper.jpg"
echo "siap: $F  (tulis film.js, isi episode.json, letak audio/vo.wav + dialog)"
