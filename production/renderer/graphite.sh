#!/usr/bin/env bash
# Re-render the 120-frame Graphite loop on an AVX-512 Linux host with Embree 4.
set -euo pipefail
cd "$(dirname "$0")"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p final
g++ -std=c++20 -Ofast -march=native -fopenmp graphite.cpp -o "$tmp/graphite" -l:libembree4.so.4
ffmpeg -loglevel error -i ../happy-wan/references/graphite.png -f rawvideo -pix_fmt rgb24 - | \
  OMP_NUM_THREADS=8 "$tmp/graphite" | \
  ffmpeg -loglevel error -y -f rawvideo -s 1600x900 -pix_fmt rgb24 -framerate 24 -i - -an -pix_fmt yuv420p -threads 5 -c:v libx264 -crf 15 -preset fast -movflags +faststart "$tmp/01-graphite.mp4"
mv "$tmp/01-graphite.mp4" final/
