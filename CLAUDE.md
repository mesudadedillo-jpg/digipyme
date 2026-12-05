# DigiPyme · reglas del proyecto

Este repositorio es el material de trabajo de **DigiPyme** (Joshua, Tulancingo, Hidalgo): el sitio web, las **apps demo funcionales** que se muestran a clientes y los **videos promocionales**. Lo trabaja una tarea programada cada 6 horas: cada ejecución lee `PLAN.md`, toma lo siguiente pendiente, lo termina, lo prueba y lo sube.

## Estructura

```
web/                      ← lo que se publica (Netlify y Vercel publican esta carpeta: netlify.toml y vercel.json; si se agrega una redirección, ponerla en web/_redirects y en vercel.json)
  index.html, css/site.css, js/site.js, assets/   sitio principal de DigiPyme (Bootstrap 5 + capa propia)
  vendor/bootstrap/       Bootstrap 5.3 compilado a la medida (herramientas/bootstrap/compilar.sh); no editar a mano
  apps/_base/             base compartida de las apps (base.css, base.js, vendor/)
  apps/<slug>/            una app demo: index.html, app.css, app.js, preview.webp, README.md
material videos/          videos terminados (promocionales, clips, demos reales, capturas)
herramientas/videos/      scripts que generan los videos animados + efectos de sonido
herramientas/pruebas/     servir.sh, recorrido.py, lighthouse.sh, preview.py
PLAN.md                   lista de trabajo con casillas — fuente de verdad del avance
BITACORA.md               una entrada por ejecución: qué se hizo y resultados de Lighthouse
MI-Portafolio/            material anterior de Joshua: no modificar
```

## Cómo debe ser cada app demo

- **Funcional de verdad**, no maqueta: se pueden crear, editar y borrar datos; los cambios se guardan (localStorage vía `DP.store`) y se sincronizan entre pestañas. Trae datos de ejemplo realistas de México (nombres, precios en MXN, colonias de Tulancingo) y un botón para reiniciarlos (`DP.demoBar`).
- **Dos lados como mínimo:** lo que ve el cliente final (reservar, pedir, comprar, consultar) y el panel del negocio (administración, agenda, inventario, reportes). Navegación por hash (`DP.router`) con pestañas abajo en celular. Las páginas web y landings de ejemplo también llevan algo funcional (cotizador, registro con panel, estado abierto/cerrado).
- **La barra de demo** (`DP.demoBar`) es fija arriba y `base.css` ya le reserva espacio (`--demo-h`); elementos `sticky` deben usar `top: var(--demo-h)` (o sumarlo) para no quedar debajo.
- **Bootstrap 5 local** (`web/vendor/bootstrap/`, compilado con solo lo que se usa) + CSS y JS propios. Sin CDNs externos ni frameworks de JS. Si hace falta otra librería, se copia a `web/apps/_base/vendor/` con su licencia y se carga solo cuando se use. Funciona sin internet. Si una clase de utilidad de Bootstrap no existe en el compilado, agrégala en `herramientas/bootstrap/digipyme.scss` y recompila.
- **Identidad propia por giro:** paleta, tipografía (fuentes del sistema o una sola woff2 local) y detalles visuales del negocio. Nada de aspecto genérico. Usar componentes de `_base` (botones, tarjetas, tablas, modales, chips, KPIs) y extenderlos en `app.css`.
- **Celular primero:** probar a 360, 390, 768 y 1366 px; nada se desborda; botones de 44 px; formularios de 16 px.
- **Lighthouse ≥ 95 en las cuatro categorías, en celular y PC** (la meta es 100). Contraste AA, etiquetas en todos los campos, foco visible, sin errores de consola.
- **Seguridad:** todo dato que escribe el usuario se pinta con `DP.h` / `DP.esc` (nunca concatenar HTML sin escapar).
- **Extras útiles** cuando apliquen: exportar CSV, imprimir (ticket, receta, QR), enviar por WhatsApp con mensaje armado (`DP.wa`), búsqueda y filtros, estados vacíos.
- Cada app lleva `README.md` corto: qué hace, vistas, datos que guarda y cómo conectarla a una base de datos real (Supabase) después.

## Al terminar una app

1. `bash herramientas/pruebas/servir.sh`
2. `python3 herramientas/pruebas/recorrido.py apps/<slug>/` → sin errores ni desbordes. Revisar las capturas de `/tmp/capturas/` con la herramienta de lectura de imágenes.
3. Escribir y correr un recorrido con Playwright que use las funciones principales (crear, editar, completar un flujo de cliente).
4. `bash herramientas/pruebas/lighthouse.sh apps/<slug>/` → corregir hasta ≥ 95 en todo.
5. `python3 herramientas/pruebas/preview.py apps/<slug>/ "#vista"` → genera `preview.webp`.
6. En `web/index.html`:
   - Agregar su tarjeta entre `<!-- DEMOS:INICIO -->` y `<!-- DEMOS:FIN -->` (mismo formato que las existentes: `article.col.demo` con botones `.js-try` que abren la demo en la ventana “Probar aquí”), con `data-tipo` igual al servicio (`web`, `landing`, `tienda`, `movil`, `escritorio`, `webapp`, `sistema`, `qr`, `menus`, `rediseno`, `marca`, `redes`) y el nombre del servicio en `<span class="demo__type">`. El filtro de la sección se arma solo.
   - En la tarjeta del servicio (`id="srv-..."`, dentro de `.bento`) agregar o actualizar el botón `<button class="btn btn-sm btn-outline-info js-try" data-src="apps/<slug>/" data-name="...">Probar ejemplo</button>` dentro de `.svc__actions`. **Todo servicio debe terminar con su ejemplo.** Si la app es de las principales, agregarla también al carrusel del inicio y a la cinta `.ticker`.
   - Si existía una ruta vieja en `web/_redirects`, apuntarla a la app.
   - Subir la versión `?v=` de `css/site.css` o `js/site.js` si se modificaron.
7. Marcar la casilla en `PLAN.md`, agregar entrada en `BITACORA.md` (fecha, qué se hizo, puntajes de Lighthouse).
8. Commit con mensaje claro en español y push a la rama `digipyme-apps`.

## Videos

- Scripts en `herramientas/videos/` (Python + Pillow + ffmpeg + numpy/scipy). Ver su README.
- Marca: logo D de DigiPyme, azul marino `#030d22`, azul `#1e7bff`, cian `#22d3ee`, turquesa `#2ee6c5`. Formato vertical 1080×1920, 30 fps.
- Tono: invitar a escribir, sin urgencia ni presión. Cierre con WhatsApp **775 360 2078**.
- **Nunca** poner el dominio `digipyme.com.mx` (se va a perder) ni en videos ni en el sitio.
- Los efectos de sonido se sintetizan (sin música con derechos).
- Los videos con **evidencia** usan grabaciones reales de las apps (Playwright `record_video_dir` en vista de celular) dentro de un marco de teléfono, con textos y el cierre de marca.
- Salidas: `material videos/promocionales/`, `material videos/demos-reales/`, `material videos/capturas/`. Archivos de menos de 8 MB cada uno.

## Git

- Trabajar en la rama `digipyme-apps` (hay un PR abierto hacia `main`). No forzar push ni reescribir historia.
- Push con `git -c push.negotiate=true push origin digipyme-apps`.
- Commits pequeños y frecuentes: mejor subir una app terminada que tres a medias.
