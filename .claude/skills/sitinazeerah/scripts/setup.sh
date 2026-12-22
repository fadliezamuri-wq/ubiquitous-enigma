#!/bin/sh
# Muat turun pustaka Lemo-Opuscar pada commit yang ditetapkan, kemudian serah kepada setup.sh pustaka itu.
#   sh setup.sh                        sediakan pustaka, lapor alat yang tiada, cetak LIB=<path>
#   sh setup.sh deps [voice] [music]   pasang pakej
#   sh setup.sh demo <slug>            muat turun sumber demo satu gaya
# Untuk naik taraf: semak perubahan di upstream, kemudian tukar COMMIT.
# SITINAZEERAH_HOME = lokasi pustaka (lalai ~/.sitinazeerah/lemo-opuscar)
set -e
REPO=https://github.com/lemomo-ai/lemo-opuscar.git
COMMIT=439b98af08b04400f8fd8a8dd19cd773c0c96532
LIB=${SITINAZEERAH_HOME:-$HOME/.sitinazeerah/lemo-opuscar}
case "$LIB" in /*|[A-Za-z]:[/\\]*) ;; *) LIB=$(pwd)/$LIB ;; esac

command -v git >/dev/null || { echo "✗ git diperlukan"; exit 1; }
if [ ! -d "$LIB/.git" ]; then
  [ -z "$(ls -A "$LIB" 2>/dev/null)" ] || { echo "✗ $LIB sudah ada dan bukan pustaka ini. Tetapkan SITINAZEERAH_HOME ke folder lain."; exit 1; }
  mkdir -p "$LIB"
  git -C "$LIB" init --quiet
fi
cd "$LIB"
git remote get-url origin >/dev/null 2>&1 || git remote add origin "$REPO"
[ "$(git remote get-url origin)" = "$REPO" ] || { echo "✗ $LIB ialah repo lain. Tetapkan SITINAZEERAH_HOME ke folder lain."; exit 1; }
if [ "$(git rev-parse --verify --quiet HEAD || true)" != "$COMMIT" ]; then
  echo "↓ memuat turun pustaka gaya ke $LIB"
  # Tinggalkan sumber demo, galeri dan gambar README; `demo <slug>` menambahnya kemudian.
  git config remote.origin.promisor true
  git config remote.origin.partialclonefilter blob:none
  git sparse-checkout list >/dev/null 2>&1 || MSYS_NO_PATHCONV=1 git sparse-checkout set --no-cone \
    '/*' '!/styles/*/demo/' '!/styleboard/' '!/docs/readme/' '!/docs/cover.jpg' '!/styles/*/poster.jpg'
  git fetch --quiet --depth 1 --filter=blob:none origin "$COMMIT" || { echo "✗ muat turun gagal (tiada rangkaian?)"; exit 1; }
  git checkout --quiet --force --detach "$COMMIT"
fi
PATH="$LIB/.alat:$PATH"; export PATH
UPSTREAM=$LIB/plugin/skills/lemo-opuscar/scripts/setup.sh
LEMO_OPUSCAR_HOME=$LIB; export LEMO_OPUSCAR_HOME

ffmpeg_lama() {
  v=$(ffmpeg -version 2>/dev/null | sed -n '1s/^ffmpeg version n\{0,1\}\([0-9][0-9]*\)\..*/\1/p')
  [ -n "$v" ] && [ "$v" -lt 7 ]
}
if [ "$1" = deps ]; then
  sh "$UPSTREAM" "$@" >&2
  PY=$LIB/.venv/bin/python
  # Ubuntu 24.04 (termasuk Claude Code di web) ada ffmpeg 6, tetapi mux.sh perlukan 7+: ambil binari dari PyPI.
  if ffmpeg_lama; then
    if command -v uv >/dev/null; then uv pip install --quiet --python "$PY" imageio-ffmpeg
    else "$PY" -m pip install --quiet --disable-pip-version-check imageio-ffmpeg; fi
    mkdir -p "$LIB/.alat"
    ln -sf "$("$PY" -c 'import imageio_ffmpeg as i; print(i.get_ffmpeg_exe())')" "$LIB/.alat/ffmpeg"
  fi
  # edge-tts hanya baca sijil certifi; di belakang proksi, tambah CA yang mesin ini sudah percaya (venv ini sahaja).
  if [ -f "$SSL_CERT_FILE" ]; then
    "$PY" - "$SSL_CERT_FILE" <<'PYEOF'
import sys
try: import certifi
except ImportError: sys.exit()
ca, store = open(sys.argv[1]).read(), certifi.where()
if ca not in open(store).read(): open(store, 'a').write('\n' + ca)
PYEOF
  fi
  set --
fi
[ ! -x "$LIB/.alat/ffmpeg" ] || echo "PATH: jalankan export PATH=\"$LIB/.alat:\$PATH\" sebelum render (ffmpeg 7+)"
exec sh "$UPSTREAM" "$@"
