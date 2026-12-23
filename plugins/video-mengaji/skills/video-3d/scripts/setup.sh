#!/usr/bin/env bash
# usage: setup.sh <workdir>   -> <workdir>/r3d ready to render (Remotion + Three.js, fonts, node_modules)
set -euo pipefail
W=${1:?workdir}; K=$(cd "$(dirname "$0")/.." && pwd); P=$W/r3d
mkdir -p "$P/public"; cp -r "$K/project/." "$P/"
cd "$P" && npm i --silent >/dev/null
command -v fc-list >/dev/null || true
[ -f /usr/share/fonts/opentype/inter/Inter-Bold.otf ] || (apt-get install -y -qq fonts-inter >/dev/null)
cp /usr/share/fonts/opentype/inter/Inter-Bold.otf /usr/share/fonts/opentype/inter/Inter-BoldItalic.otf public/
if [ ! -f public/amiri.woff2 ]; then
  T=$(mktemp -d); (cd "$T" && npm pack -s @fontsource/amiri-quran@5.3.0 >/dev/null && tar xzf fontsource-amiri-quran-5.3.0.tgz)
  cp "$T/package/files/amiri-quran-arabic-400-normal.woff2" public/amiri.woff2
fi
[ -f public/insaf.json ] || cp "$K/example_insaf.json" public/insaf.json   # Root imports it; replace for a real Insaf video
echo "ready: $P"
