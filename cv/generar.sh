#!/usr/bin/env bash
# Regenera los PDF del CV (public/CV_Josue_Vera*.pdf) desde cv-es.html y cv-en.html con Chrome headless.
# Uso (Git Bash): bash cv/generar.sh
set -euo pipefail
cd "$(dirname "$0")"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
DIR="$(pwd -W 2>/dev/null || pwd)"
for par in "es:CV_Josue_Vera.pdf" "en:CV_Josue_Vera_EN.pdf"; do
  lang="${par%%:*}"; out="${par#*:}"
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer \
    --print-to-pdf="$DIR/../public/$out" "file:///$DIR/cv-$lang.html" 2>/dev/null
  echo "public/$out"
done
