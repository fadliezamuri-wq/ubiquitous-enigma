#!/bin/sh
# Gaya cat air: jana kertas 1080x1920. Dipanggil oleh build.sh: sh tools/pre.sh <LIB> <projek>
"$1/.venv/bin/python" "$2/tools/paper.py" "$2/paper.jpg"
