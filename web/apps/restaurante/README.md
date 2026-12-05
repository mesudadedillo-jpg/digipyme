# El Fogón · demo de restaurante

Menú digital con QR por mesa, pedidos en tiempo real y panel del restaurante.

**Vistas**
- `#menu` — lo que ve el cliente: buscador, categorías, carrito con indicaciones por platillo, pedido en mesa o para llevar, envío a cocina o por WhatsApp y seguimiento en vivo de su pedido. Con `?mesa=4` el pedido queda ligado a la mesa 4.
- `#cocina` — pantalla de cocina: pedidos nuevos, en preparación y listos, con tiempo de espera y aviso sonoro.
- `#admin` — resumen del día (ventas, ticket promedio, ganancia, lo más vendido, ventas por hora, exportar CSV), productos (alta, edición, disponible/agotado, margen), mesas y QR imprimibles, ajustes.

**Datos** (localStorage, prefijo `dp:restaurante:`): `productos`, `pedidos`, `ajustes`, `folio`, `carrito`, `misPedidos`. Se sincronizan entre pestañas: abre el menú y la cocina lado a lado.

**Pasar a una base real:** las tablas equivalen a `productos` y `pedidos` (con `items` como JSON). Reemplazar `S.get/S.set` por consultas a Supabase y escuchar cambios con `supabase.channel(...).on('postgres_changes', ...)` para la cocina.

**Diseño (diciembre 2026):** rehecha con Bootstrap 5 (`../../vendor/bootstrap/bootstrap-apps.min.css` + `../_base/bs.css`), tema oscuro “brasas”: portada con chispas y lo más pedido, menú en tarjetas con buscador y categorías fijas, carrito en panel lateral (offcanvas) con cantidades, indicaciones, mesa o para llevar, seguimiento del pedido con barra de progreso, cocina en tablero de tres columnas con tiempos por color, y administración con pestañas, KPIs, más vendidos con barras, ventas por hora, tabla de pedidos, productos con interruptor de disponible, QR por mesa y ajustes.
