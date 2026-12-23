#!/bin/sh
# Versi suara sendiri: letak rakaman di out/rakaman.wav, jalankan build.sh sekali untuk gambar, kemudian sh build-suara.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH LIB; O=$HERE/out; cd "$LIB"
.venv/bin/python "$HERE/suara.py"; SUARA=sendiri .venv/bin/python "$HERE/mix.py"
# audio dilaraskan ke -14 LUFS di atas gambar kosong kecil, kemudian digabung dengan gambar siap tanpa render semula
ffmpeg -v error -y -f lavfi -i color=black:s=64x64:r=30:d=74 -c:v libx264 "$O/kosong.mp4"
sh core/render/mux.sh "$O/kosong.mp4" "$O/mix-sendiri.wav" "$O/bunyi.mp4" 30 0
ffmpeg -v error -y -i "$HERE/doa-tenang.mp4" -i "$O/bunyi.mp4" -map 0:v -map 1:a -c copy -movflags +faststart "$HERE/doa-tenang-suara-sendiri.mp4"
