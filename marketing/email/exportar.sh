#!/usr/bin/env bash
# Genera las imágenes del correo de invitación en public/email/ (se sirven desde la web).
# Uso: bash marketing/email/exportar.sh   (abre los HTML como archivos locales, no necesita servidor)
set -e
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
DIR="$(cd "$(dirname "$0")" && pwd)"; OUT="$(cd "$DIR/../../public/email" && pwd)"
PROFILE="$(mktemp -d)"
win () { if command -v cygpath >/dev/null; then cygpath -w "$1"; else echo "$1"; fi; }
url () { if command -v cygpath >/dev/null; then echo "file:///$(cygpath -m "$1")"; else echo "file://$1"; fi; }
shot () { # archivo ancho alto
  "$CHROME" --headless=new --disable-gpu --allow-file-access-from-files --hide-scrollbars --user-data-dir="$(win "$PROFILE")" \
    --window-size="$2,$3" --virtual-time-budget=5000 --screenshot="$(win "$OUT/$1.png")" "$(url "$DIR/$1.html")" 2>/dev/null
  echo "$OUT/$1.png"
}
shot cabecera 1188 396
shot firma 600 110
