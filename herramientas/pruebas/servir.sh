#!/usr/bin/env bash
# Sirve la carpeta web/ en http://localhost:8766 (en segundo plano)
cd "$(dirname "$0")/../../web" && (python3 -m http.server 8766 >/dev/null 2>&1 &) && sleep 1 && echo "Sirviendo web/ en http://localhost:8766"
