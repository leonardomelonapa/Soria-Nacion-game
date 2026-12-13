#!/usr/bin/env bash
# Exporta los carruseles a PNG 1080×1920 con Chrome sin ventana.
# Requisitos: `PORT=8137 npm start` en marcha. Uso: bash marketing/carruseles/exportar.sh
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
BASE="${BASE:-http://localhost:8137}"
OUT="$(cd "$(dirname "$0")" && pwd)/png"
PROFILE="$(mktemp -d)"
mkdir -p "$OUT"
win () { if command -v cygpath >/dev/null; then cygpath -w "$1"; else echo "$1"; fi; } # Chrome de Windows no entiende rutas /c/...
export_set () { # nombre número_de_diapositivas
  for s in $(seq 1 "$2"); do
    "$CHROME" --headless=new --disable-gpu --user-data-dir="$(win "$PROFILE")" --hide-scrollbars --window-size=1080,1920 \
      --virtual-time-budget=200000 --screenshot="$(win "$OUT/$1-$s.png")" "$BASE/marketing/carruseles/carrusel.html?c=$1&s=$s" 2>/dev/null
    echo "$OUT/$1-$s.png"
  done
}
export_set como 6
export_set etiqueta 6
