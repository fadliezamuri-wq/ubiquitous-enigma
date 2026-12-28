#!/usr/bin/env bash
# Clean the creator's spoken intro and match its loudness to the recitation part.
# Usage: intro.sh <recording.m4a> <part voice.wav> <out.wav>
set -euo pipefail
IN=$1; REF=$2; OUT=$3
I=$(ffmpeg -i "$REF" -af ebur128 -f null - 2>&1 | grep -A1 "Integrated loudness" | grep -o "I: *-[0-9.]*" | tail -1 | grep -o "\-[0-9.]*")
ffmpeg -v error -y -i "$IN" -af "highpass=f=80,afftdn=nf=-25,silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse,afade=t=in:d=0.08,acompressor=threshold=-24dB:ratio=3:attack=10:release=150,loudnorm=I=$I:TP=-1.5:LRA=7" -ar 44100 -ac 2 "$OUT"
echo "$OUT $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$OUT")s (target loudness $I LUFS)"
