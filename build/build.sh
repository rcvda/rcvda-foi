#!/usr/bin/env bash
# Refresh the plugin's bundled data (figures JSON + per-year request indexes) from the
# data repo, then repackage the plugin zip.
#   1. RCVDA_SKIP_FETCH=1  -> keep the existing bundled copies
#   2. a sibling checkout  -> ../tees-valley-foi/data/<file>
#   3. jsDelivr            -> the public data repo over the network
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUG="$ROOT/plugin/rcvda-foi"
DATA_REF="${RCVDA_DATA_REF:-main}"
SIB="$ROOT/../tees-valley-foi/data"
CDN="https://cdn.jsdelivr.net/gh/rcvda/tees-valley-foi@${DATA_REF}/data"

copy_file() { # <relative-path> <validator-grep>
  local f="$1" pat="$2" dst="$PLUG/assets/data/$1"
  mkdir -p "$(dirname "$dst")"
  if [ "${RCVDA_SKIP_FETCH:-}" = "1" ]; then echo "skip $f (RCVDA_SKIP_FETCH)"; return; fi
  if [ -f "$SIB/$f" ] && grep -q "$pat" "$SIB/$f"; then cp "$SIB/$f" "$dst"; echo "$f from sibling"; return; fi
  if command -v curl >/dev/null 2>&1 && curl -fsSL "$CDN/$f" -o "$dst.tmp" && grep -q "$pat" "$dst.tmp"; then mv "$dst.tmp" "$dst"; echo "$f from CDN"; return; fi
  rm -f "$dst.tmp" 2>/dev/null || true; echo "WARNING: could not refresh $f — keeping bundled copy."
}

copy_file "foi-data.json" '"volumes"'

if [ "${RCVDA_SKIP_FETCH:-}" != "1" ]; then
  if [ -d "$SIB/requests" ]; then
    rm -f "$PLUG/assets/data/requests/"*.json 2>/dev/null || true
    cp "$SIB/requests/"*.json "$PLUG/assets/data/requests/" && echo "requests from sibling"
  else
    echo "requests: keeping bundled copies (no sibling checkout; per-year files are fetched live from the CDN at runtime)"
  fi
fi

mkdir -p "$ROOT/dist"
( cd "$ROOT/plugin" && rm -f "$ROOT/dist/rcvda-foi.zip" && zip -rq "$ROOT/dist/rcvda-foi.zip" rcvda-foi )
echo "Build complete: dist/rcvda-foi.zip"
