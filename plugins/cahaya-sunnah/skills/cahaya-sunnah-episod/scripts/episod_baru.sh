#!/bin/sh
# Sediakan folder filem untuk episod baru:
#   sh episod_baru.sh <folder-episod> <nama-filem> <gaya> [LIB]
# <gaya> = slug gaya Lemo-Opuscar (ls $LIB/styles), cth. watercolor, ink-wash, gilded-illumination.
#   watercolor  → templat cat-air lengkap (enjin + rig watak EP001), terus boleh tulis film.js.
#   gaya lain   → alat umum sahaja (garis masa, campuran, sarikata, mux); halaman, enjin dan fon gaya
#                 diambil daripada $LIB/styles/<gaya>/demo mengikut STYLE.md gaya itu.
set -e
D="$1"; N="$2"; G="$3"; LIB="${4:-/root/lemo-opuscar}"
[ -n "$D" ] && [ -n "$N" ] && [ -n "$G" ] || { echo "guna: sh episod_baru.sh <folder-episod> <nama-filem> <gaya> [LIB]"; exit 2; }
[ -d "$LIB/styles/$G" ] || { echo "gaya tiada: $LIB/styles/$G"; exit 1; }
SK=$(cd "$(dirname "$0")/.." && pwd); F="$D/filem-$G"
[ -e "$F" ] && { echo "sudah wujud: $F"; exit 1; }
mkdir -p "$F/audio" "$F/out"
cp -R "$SK/templat/umum/." "$F/"
[ "$G" = watercolor ] && cp -R "$SK/templat/cat-air/." "$F/"
sed -i "s#__FILM__#$N#g; s#^LIB=.*#LIB=$LIB#" "$F/build.sh"
printf 'out/\n' > "$F/.gitignore"
echo "$G" > "$F/GAYA"
[ -f "$F/tools/pre.sh" ] && sh "$F/tools/pre.sh" "$LIB" "$F"
echo "siap: $F (gaya: $G)"
[ "$G" = watercolor ] || echo "seterusnya: baca $LIB/styles/$G/STYLE.md dan demo/, bina index.html + enjin 1080x1920 di $F"
