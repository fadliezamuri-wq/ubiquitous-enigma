#!/bin/sh
# sh build.sh   (letak video ceramah asal di out/sumber.mp4 dahulu; LIB dicetak oleh setup.sh skill sitinazeerah)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$HOME/.sitinazeerah/lemo-opuscar}; export LIB; PATH="$LIB/.alat:$PATH"; export PATH; PY=$LIB/.venv/bin/python; O=$HERE/out; cd "$LIB"
[ -f "$O/sumber.mp4" ] || { echo "tiada out/sumber.mp4"; exit 1; }
"$PY" "$HERE/tools.py"; "$PY" core/render/srt.py "$O/cues.json" "$HERE/subtitles_id.srt"; "$PY" "$HERE/bunyi.py"
node core/render/video.mjs "$HERE" --size 1080x1920 --fps 30 --workers "${WORKERS:-4}" --out "$O/grafik.mp4"
# tetingkap penceramah: potong daripada video asal, besarkan, sudut bulat, muncul 7.6 s dan pudar 66 s
ffmpeg -v error -y -i "$O/grafik.mp4" -i "$O/sumber.mp4" -loop 1 -framerate 30 -i "$O/topeng.png" -filter_complex "[1:v]trim=0:57.96,setpts=PTS-STARTPTS,fps=30,crop=366:274:105:306,scale=900:675:flags=lanczos,unsharp=5:5:0.5,tpad=start_mode=clone:start_duration=0.4:stop_mode=clone:stop_duration=0.6,setpts=PTS-STARTPTS+7.6/TB,format=yuva420p[s];[2:v]trim=0:59,setpts=PTS-STARTPTS+7.6/TB,format=gray[m];[s][m]alphamerge,fade=in:st=7.6:d=0.4:alpha=1,fade=out:st=66:d=0.45:alpha=1[w];[0:v][w]overlay=90:640:eof_action=pass,format=yuv420p[v]" -map "[v]" -c:v libx264 -crf 20 -preset fast "$O/video.mp4"
sh core/render/mux.sh "$O/video.mp4" "$O/mix.wav" "$HERE/sabar.mp4" 30 0
ffmpeg -v error -y -ss 6.8 -i "$HERE/sabar.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
