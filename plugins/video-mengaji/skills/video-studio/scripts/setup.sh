#!/usr/bin/env bash
# usage: setup.sh <workdir>  -> <workdir>/studio ready to render (three, esbuild, fonts, bundle)
set -euo pipefail
W=$(mkdir -p "${1:?workdir}" && cd "$1" && pwd); K=$(cd "$(dirname "$0")/.." && pwd); P=$W/studio
mkdir -p "$P/pub"; cp -r "$K/project/." "$P/"; cd "$P"
[ -f package.json ] || echo '{"private":true}' > package.json
npm i --silent three@0.170 esbuild >/dev/null
F=/usr/share/fonts/opentype/inter; [ -f $F/Inter-Black.otf ] || (apt-get install -y -qq fonts-inter >/dev/null)
cp $F/Inter-Bold.otf $F/Inter-Black.otf pub/
if [ ! -f pub/amiri.woff2 ]; then T=$(mktemp -d); (cd "$T" && npm pack -s @fontsource/amiri-quran@5.3.0 >/dev/null && tar xzf fontsource-amiri-quran-5.3.0.tgz); cp "$T/package/files/amiri-quran-arabic-400-normal.woff2" pub/amiri.woff2; fi
cat > build.sh <<'B'
#!/usr/bin/env bash
cd "$(dirname "$0")"; (cd src; for f in *.js; do case $f in kit.js|main.js|semua.js) ;; *) echo "export * from './$f';";; esac; done > semua.js)
npx esbuild src/main.js --bundle --outfile=bundle.js --log-level=warning
B
bash build.sh
echo "ready: $P"
