#!/usr/bin/env bash
# usage: render.sh <r3d dir> <Kapal|Sujud> <out.mp4> [frame]   (frame -> still png instead of video)
set -euo pipefail
P=$1; C=$2; OUT=$3; B=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1 || true)
ARGS=(--gl=swangle); [ -n "$B" ] && ARGS+=(--browser-executable="$B")
cd "$P"
if [ -n "${4:-}" ]; then npx remotion still src/index.ts "$C" "$OUT" --frame="$4" "${ARGS[@]}" 2>&1 | grep -iE "error" || true
else npx remotion render src/index.ts "$C" "$OUT" --concurrency=4 --crf=19 "${ARGS[@]}" 2>&1 | grep -viE "memory|docker" | tail -2; fi
