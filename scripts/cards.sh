#!/usr/bin/env bash
# Catalogue card media for the site: public/cards/<id>.webp (480×854 cover) and <id>.mp4 (a light,
# silent 480×854 loop of the opening). Source: the template's cinematic film when it has one
# (public/cinematic/<id>/), else its recorded preview (public/previews/<id>.mp4 and .jpg).
#
#   bash scripts/cards.sh [template…]   # default: every template with a source
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p public/cards
FIT='scale=480:854:force_original_aspect_ratio=increase,crop=480:854'

ids=("$@")
if [ ${#ids[@]} -eq 0 ]; then
  mapfile -t ids < <({ ls public/previews/*.mp4 2>/dev/null; ls -d public/cinematic/*/ 2>/dev/null; } | sed -E 's#/$##; s#.*/##; s#\.mp4$##' | sort -u)
fi

for id in "${ids[@]}"; do
  film="public/cinematic/$id"
  if [ -f "$film/opening.mp4" ]; then
    video="$film/opening.mp4"
    start=0
    cover="$film/end.webp"
  elif [ -f "public/previews/$id.mp4" ]; then
    video="public/previews/$id.mp4"
    start=1.6 # past the recorded gate, whose names are baked in
    cover="public/previews/$id.jpg"
  else
    echo "$id: no source, skipped" >&2
    continue
  fi
  case "$id" in
    # Its preview's default poster is the blank card; the card sliding out of the envelope reads better.
    old-money) ffmpeg -hide_banner -loglevel error -y -ss 4 -i "$video" -frames:v 1 -vf "$FIT" -c:v libwebp -quality 78 "public/cards/$id.webp" ;;
    *) ffmpeg -hide_banner -loglevel error -y -i "$cover" -vf "$FIT" -c:v libwebp -quality 78 "public/cards/$id.webp" ;;
  esac
  ffmpeg -hide_banner -loglevel error -y -ss "$start" -i "$video" -an -vf "$FIT,fps=24" -c:v libx264 -preset slow -crf 30 \
    -pix_fmt yuv420p -movflags +faststart "public/cards/$id.mp4"
  echo "$id: $(du -k "public/cards/$id.webp" | cut -f1) KB cover, $(du -k "public/cards/$id.mp4" | cut -f1) KB loop"
done
