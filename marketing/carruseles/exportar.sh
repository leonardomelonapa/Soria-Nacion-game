#!/usr/bin/env bash
# Exporta los carruseles a PNG 1080×1920 con Chrome sin ventana.
# Requisitos: `PORT=8137 npm start` en marcha.
# Uso: bash marketing/carruseles/exportar.sh             (todos)
#      bash marketing/carruseles/exportar.sh navidad 7   (solo uno, con su número de diapositivas)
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
if [ -n "$1" ]; then export_set "$1" "$2"; exit; fi
export_set como 6
export_set etiqueta 6
export_set casillas 7
export_set momentos 7
export_set provocador 6
export_set opuesto 6
export_set navidad 7
export_set secretos 7
export_set tablero 7
export_set carta 7
