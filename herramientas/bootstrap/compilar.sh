#!/usr/bin/env bash
# Compila Bootstrap a la medida para DigiPyme → web/vendor/bootstrap/
set -e
T=/tmp/dp-bs
[ -d $T/node_modules/bootstrap ] || (mkdir -p $T && cd $T && npm init -y >/dev/null && npm i --silent bootstrap@5.3.3 sass@1.77.8)
R="$(cd "$(dirname "$0")/../.." && pwd)"
$T/node_modules/.bin/sass --style=compressed --no-source-map --quiet-deps --load-path=$T/node_modules "$R/herramientas/bootstrap/digipyme.scss" "$R/web/vendor/bootstrap/bootstrap.min.css"
$T/node_modules/.bin/sass --style=compressed --no-source-map --quiet-deps --load-path=$T/node_modules "$R/herramientas/bootstrap/apps.scss" "$R/web/vendor/bootstrap/bootstrap-apps.min.css"
cp $T/node_modules/bootstrap/dist/js/bootstrap.bundle.min.js "$R/web/vendor/bootstrap/"
cp $T/node_modules/bootstrap/LICENSE "$R/web/vendor/bootstrap/LICENSE"
ls -la "$R/web/vendor/bootstrap"
