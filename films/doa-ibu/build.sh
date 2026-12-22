#!/bin/sh
# Letak video asal di out/sumber.mp4, kemudian: sh build.sh   (LIB dicetak oleh setup.sh skill sitinazeerah)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; PATH="$LIB/.alat:$PATH"; export PATH; O=$HERE/out; cd "$LIB"
[ -f "$O/sumber.mp4" ] || { echo "tiada out/sumber.mp4"; exit 1; }
# suara asal 0–89.6 s, tidak disunting; pudar pada senyap selepas ayat terakhir
ffmpeg -v error -y -i "$O/sumber.mp4" -vn -af "atrim=0:89.9,afade=in:d=0.05,afade=out:st=89.35:d=0.4" -ar 48000 -ac 2 "$O/mix.wav"
.venv/bin/python - "$HERE" <<'P'
import json, sys; H = sys.argv[1]; D = json.load(open(H + '/data.json'))
json.dump([dict(t0=a, t1=b, text=c.replace('*', '').replace('|', ' ')) for a, b, c in D['caps']] + [dict(t0=85.0, t1=89.6, text='Ya Allah, ampunkanlah dosa kami terhadap mereka itu, ya Allah')], open(H + '/out/cues.json', 'w'), ensure_ascii=False)
P
.venv/bin/python core/render/srt.py "$O/cues.json" "$HERE/subtitles_ms.srt"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers "${WORKERS:-4}" --out "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$O/mix.wav" "$HERE/doa-ibu.mp4" 30 0
ffmpeg -v error -y -ss 56 -i "$HERE/doa-ibu.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
# salinan lebih kecil untuk muat naik
ffmpeg -v error -y -i "$HERE/doa-ibu.mp4" -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart "$O/kecil.mp4" && mv "$O/kecil.mp4" "$HERE/doa-ibu.mp4"
