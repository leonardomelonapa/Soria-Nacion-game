#!/usr/bin/env bash
# Exporta foto de perfil, banner y mosaico. Requisitos: `PORT=8137 npm start` en marcha.
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
BASE="${BASE:-http://localhost:8137}"
OUT="$(cd "$(dirname "$0")" && pwd)/png"
PROFILE="$(mktemp -d)"
mkdir -p "$OUT"
win () { if command -v cygpath >/dev/null; then cygpath -w "$1"; else echo "$1"; fi; }
shot () { # archivo ancho,alto escala consulta
  "$CHROME" --headless=new --disable-gpu --user-data-dir="$(win "$PROFILE")" --hide-scrollbars --window-size="$2" --force-device-scale-factor="$3" \
    --virtual-time-budget=20000 --screenshot="$(win "$OUT/$1.png")" "$BASE/marketing/perfil/perfil.html?$4" 2>/dev/null
  echo "$OUT/$1.png"
}
shot foto-perfil 1080,1080 1 "p=foto"
shot banner 1500,500 2 "p=banner"
for s in 1 2 3; do shot "mosaico-$s" 1080,1920 1 "p=mosaico&s=$s"; done
