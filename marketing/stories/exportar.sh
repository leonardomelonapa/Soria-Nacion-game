#!/usr/bin/env bash
# Exporta las stories de Instagram a PNG 1080×1920. Requisitos: `PORT=8137 npm start` en marcha.
# Uso: bash marketing/stories/exportar.sh
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
BASE="${BASE:-http://localhost:8137}"
OUT="$(cd "$(dirname "$0")" && pwd)/png"; PROFILE="$(mktemp -d)"; mkdir -p "$OUT"
win () { if command -v cygpath >/dev/null; then cygpath -w "$1"; else echo "$1"; fi; }
node "$(dirname "$0")/construir.js" >/dev/null
for s in invitacion; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$(win "$PROFILE")" --window-size=1080,1920 \
    --virtual-time-budget=8000 --screenshot="$(win "$OUT/$s.png")" "$BASE/marketing/stories/build/$s.html" 2>/dev/null
  echo "$OUT/$s.png"
done
