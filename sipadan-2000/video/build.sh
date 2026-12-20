#!/bin/sh
# Bina video Sipadan 2000 dengan suara latar: sh build.sh   (dari folder ini)
# 1 suara.py: suara latar ms-MY (edge-tts, perlu speech.platform.bing.com) -> vo/*.wav   (baris sedia ada dilangkau)
# 2 masa.py : panjang babak + isyarat sari kata ikut suara -> timing.json, out/vo.wav
# 3 rakam.cjs: render halaman ../index.html (mod filem) 1920x1080 30 fps -> out/gambar.mp4
# 4 mux6.sh : gabung + kekuatan bunyi -14 LUFS -> out/sipadan-2000.mp4 ; srt.py -> out/sipadan-2000.srt
set -e; cd "$(dirname "$0")"
python3 tools/suara.py
python3 tools/masa.py
node tools/rakam.cjs 30 4
sh tools/mux6.sh out/gambar.mp4 out/vo.wav out/sipadan-2000.mp4
python3 tools/srt.py
