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
