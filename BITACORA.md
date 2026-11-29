# Bitácora

## 2026-11-29 · Arranque
- Se organizó el repositorio: sitio en `web/`, apps en `web/apps/`, videos en `material videos/`, herramientas en `herramientas/`.
- Sitio principal: contenido de la página publicada (servicios, demos, proceso, contacto, indicadores) con la nueva marca, sección por giro con videos, buscador rápido, formulario a WhatsApp. Sin el dominio actual.
- Base compartida de apps (`_base`): componentes, almacenamiento con sincronía entre pestañas, modales, avisos, enrutador, QR.
- App **El Fogón** (restaurante): menú QR por mesa, carrito, pedidos a cocina con seguimiento en vivo, pantalla de cocina, resumen de ventas, productos, QR imprimibles, ajustes.
- Videos: 12 promocionales con efectos de sonido y 7 clips por servicio.
- Lighthouse (celular / PC):
  - Sitio: 100/100/100/100 · 100/100/100/100
  - El Fogón: 99/100/100/100 · 100/100/100/100

## 2026-11-29 · Ejemplos por servicio
- Sitio: 12 servicios (se separaron **Apps móviles**, **Apps de escritorio** y **Apps web**; se agregaron **Diseño de menús** y **Rediseño y mantenimiento**). Cada servicio con ejemplo tiene botón **Ver ejemplo**. La sección de demos tiene filtro por servicio. Se quitó la tarjeta de “demo personalizada”.
- Nuevos ejemplos funcionales: **Blade & Co** (página web), **Gym Titán** (landing + panel de prospectos), **Diseñador de menús** (4 estilos, imprimir/PDF), **Antes y después** (rediseño, computadora/celular).
- Base: la barra de demo ahora es fija con espacio reservado (CLS 0 en todas las apps); opción `label` y sin botón de reinicio en páginas sin datos.
- Lighthouse (celular · PC), todas 100/100/100/100 en ambas: sitio, restaurante, sitio-barberia, landing-gym, menus, rediseno.
- Siguiente: ejemplos faltantes en este orden: app móvil (barberia), escritorio (punto-de-venta), tienda, app web (cotizador), sistema (taller), marca (constructor).

## 2026-11-29 · App móvil Blade & Co (`barberia`)
- Nueva app **Blade & Co App** (PWA instalable con manifest, íconos y service worker; abre sin internet). En PC se muestra dentro de un marco de celular con QR para abrirla en el teléfono.
- Cliente: reserva en 4 pasos con horarios libres reales (por barbero o “el que esté libre”, anticipación mínima, días de descanso y bloqueos), confirmación con folio, .ics y WhatsApp; mis citas (cambiar hora, cancelar, repetir); tarjeta de sellos con premio y QR de cliente.
- Barbero: agenda por día y semana, huecos libres, cita de mostrador, bloqueos, cobro con forma de pago y canje de premio (suma/resta sellos), no vino, recordatorio por WhatsApp; clientes con filtros, ficha, historial y CSV; negocio con resumen 7/30 días, servicios, equipo, horario y ajustes.
- La página `sitio-barberia` ahora enlaza “Reservar” a la app y pasa los servicios elegidos (`#reservar/corte+barba`). `/ejemplos/barberia.html` redirige a la app. Servicio “Apps móviles” del sitio con botón “Ver ejemplo” y tarjeta en demos.
- Pruebas: recorrido.py sin errores ni desbordes; recorrido Playwright propio (reserva con validación, cambio de hora, cobro +1 sello, cita de mostrador, bloqueo, semana, clientes, alta de servicio, sincronía entre pestañas, preselección, service worker) sin errores de consola.
- Lighthouse (celular · PC): barberia 99/100/100/100 · 100/100/100/100; sitio 100 · 100; sitio-barberia 100 · 100.

## 2026-11-29 · Punto de venta Abarrotes Lupita (`punto-de-venta`)
- Nueva app de escritorio: ventana con barra de título, barra lateral con atajos F1–F12 y barra de estado (cajero, turno, reloj, en línea / sin internet). PWA instalable (`display_override` con controles de ventana) y service worker para abrir sin internet. En celular se adapta con menú desplazable arriba y total fijo abajo.
- Venta: escáner/buscador (código + Enter, `3*código`, nombre con flechas), granel por kilos o por importe, botones rápidos, + / −, apartar y retomar ventas, cobro en efectivo (billetes rápidos y cambio), tarjeta, transferencia o fiado con límite, ticket 58 mm imprimible y reimpresión; alta inmediata de códigos desconocidos.
- Inventario con margen, valor, filtros por surtir/agotados, ajustes y CSV; compras con pedido sugerido por proveedor (WhatsApp) y registro de llegada; caja con entradas/salidas, conteo por denominación, diferencia y corte imprimible; reportes de hoy/7/30 días con cancelación de tickets; fiado con abonos y recordatorio; ajustes con respaldo/restauración JSON. README con empaquetado en Electron.
- Pruebas: recorrido.py sin errores ni desbordes; recorrido Playwright propio (escaneo, búsqueda, granel, cobro con cambio y descuento de existencia, alta desde venta, apartar/retomar, fiado, inventario, compra sugerida, salida de caja, corte, cancelación de ticket, abono, ajustes, sincronía entre pestañas y arranque sin internet) sin errores de consola. Se corrigió una carrera del foco con F2 que perdía el `*` del lector.
- Lighthouse (celular · PC): punto-de-venta 98/100/100/100 · 100/100/100/100; sitio 100 · 100.
- Siguiente: `tienda` (Nova Boutique).
