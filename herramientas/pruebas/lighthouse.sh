#!/usr/bin/env bash
# Mide Lighthouse (celular y PC) de una o varias rutas del sitio.
# Uso:  herramientas/pruebas/lighthouse.sh apps/restaurante/ [otra/ruta/]
# Requiere que web/ esté servido en http://localhost:8766  (ver servir.sh)
set -e
TOOLS=/tmp/dp-tools
if [ ! -d "$TOOLS/node_modules/lighthouse" ]; then mkdir -p $TOOLS && (cd $TOOLS && npm init -y >/dev/null && npm i --silent lighthouse >/dev/null 2>&1); fi
export CHROME_PATH=${CHROME_PATH:-$(command -v google-chrome || command -v chromium || echo /usr/bin/google-chrome)}
for ruta in "${@:-/}"; do
  for modo in mobile desktop; do
    extra=""; [ "$modo" = desktop ] && extra="--preset=desktop"
    "$TOOLS/node_modules/.bin/lighthouse" "http://localhost:8766/${ruta#/}" $extra --quiet \
      --chrome-flags="--headless=new --no-sandbox" --output=json --output-path=/tmp/lh.json >/dev/null 2>&1 || true
    python3 - "$ruta" "$modo" <<'PY'
import json, sys
r = json.load(open('/tmp/lh.json'))
cats = {k: round(v['score']*100) for k, v in r['categories'].items() if k in ('performance','accessibility','best-practices','seo')}
print(f"{sys.argv[1]:<28} {sys.argv[2]:<8} {cats}  LCP {r['audits']['largest-contentful-paint']['displayValue']}")
a = r['audits']
for cat in r['categories'].values():
    for ref in cat['auditRefs']:
        au = a[ref['id']]
        if au['score'] is not None and au['score'] < 0.9 and ref['weight'] > 0:
            items = (au.get('details') or {}).get('items', [])[:3]
            print('    FALLA', cat['id'], ref['id'], au.get('displayValue', ''), [((i.get('node') or {}).get('snippet') or '')[:80] for i in items])
PY
  done
done
