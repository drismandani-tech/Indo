#!/usr/bin/env bash
# QC Bagian C: grid 1 frame/detik + strip 10 fps dari 3 detik close-up.
# Pakai: scripts/bulat-lidi/qc_grid.sh <video.mp4> <folder keluaran> <detik mulai close-up>
set -euo pipefail
v=$1; out=$2; cu=${3:-0}
mkdir -p "$out"
ffmpeg -loglevel error -y -i "$v" -vf "fps=1,scale=160:-1,tile=8x8:padding=4:color=white" -frames:v 1 "$out/grid-1detik.png"
ffmpeg -loglevel error -y -ss "$cu" -t 3 -i "$v" -vf "fps=10,scale=180:-1,tile=10x3:padding=4:color=white" -frames:v 1 "$out/strip-closeup-10fps.png"
echo "$out/grid-1detik.png $out/strip-closeup-10fps.png"
