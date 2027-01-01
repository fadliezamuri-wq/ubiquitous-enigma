#!/usr/bin/env bash
# suara.sh <folder with intro1..4.m4a> : trim, clean and level the creator's own recordings -> intro<N>_bersih.wav (never commit them)
set -euo pipefail; cd "$1"
c(){ ffmpeg -v error -y -ss $2 -to $3 -i intro$1.m4a -af "highpass=f=90,afftdn=nr=14:nf=-30:tn=1,acompressor=threshold=-24dB:ratio=2.5:attack=10:release=150,loudnorm=I=-16:TP=-1.5:LRA=7,afade=t=in:d=0.08,areverse,afade=t=in:d=0.2,areverse" -ar 44100 -ac 2 intro$1_bersih.wav; }
sha256sum -c --quiet - <<'X'
e46bcb3d18907e775426901332df36e4fd5b3bbd211d26c9c544e7ac7c00572a  intro1.m4a
9f3033219d821d3d8957efb8a28fbe38d4c987fdac6c90225657a78eb9ef4a01  intro2.m4a
0aaf5bb57264cb40887a7048e9123e16a48f5ce6788be419c668e4fbbcc18b74  intro3.m4a
1094ec7eaf9d800a32a7697b3963677a5114fe098ecad04ffe071132b55797f6  intro4.m4a
X
c 1 0.7 5.95; c 2 1.6 6.5; c 3 0.7 5.85; c 4 0 7.8; ls intro?_bersih.wav
