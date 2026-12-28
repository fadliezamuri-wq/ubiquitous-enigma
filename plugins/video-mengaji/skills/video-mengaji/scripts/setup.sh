#!/usr/bin/env bash
# Prepare a work folder for render9.py / prep.py. Usage: setup.sh <workdir>
set -euo pipefail
W=${1:?usage: setup.sh <workdir>}; D=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$W/npm" "$W/jobs" "$W/v8"
cp "$D"/scripts/{render9.py,prep.py,stt.py} "$W/"
[ -f "$W/jobs/tr_ms.json" ] || cp "$D/data/tr_ms.json" "$W/jobs/"
python3 -c "import faster_whisper" 2>/dev/null || pip install -q faster-whisper
[ -f /usr/share/fonts/opentype/inter/Inter-Bold.otf ] || apt-get install -y -q fonts-inter
command -v ffmpeg >/dev/null || apt-get install -y -q ffmpeg
cd "$W/npm"
unpack() { [ -d "$2/package" ] || { mkdir -p "$2"; tar xzf "$(npm pack "$1" 2>/dev/null | tail -1)" -C "$2"; }; }
unpack quran-json@3.1.2 qj
unpack @fontsource/amiri-quran@5.3.0 font
if [ ! -f model/model.bin ]; then   # Whisper small (CTranslate2 int8), shipped as 4 npm parts
  for i in 0 1 2 3; do unpack @skillninja/shortmovie-telop-model-p$i@1.0.0 p$i; done
  mkdir -p model; cp p0/package/*.json model/
  cat p0/package/model.bin.part0 p1/package/model.bin.part1 p2/package/model.bin.part2 p3/package/model.bin.part3 > model/model.bin
  echo "$(cat p0/package/model.sha256)  model/model.bin" | sha256sum -c -
fi
echo "ready: $W"
