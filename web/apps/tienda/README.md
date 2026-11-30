# Nova Boutique · demo de tienda en línea

Tienda de ropa para mujer en Tulancingo: catálogo con filtros, ficha con galería y tallas, bolsa de compras, pedido por WhatsApp y panel del negocio con pedidos, inventario por talla y color, cupones y ajustes. Sin fotos: cada prenda se dibuja en SVG y cambia de color al elegir otro.

**Vistas**
- `#tienda` — catálogo con buscador, filtros por categoría, talla (solo muestra lo que hay en esa talla), color, rango de precio, ofertas y favoritos; orden por destacados, novedades, más vendidos o precio. En celular los filtros se abren en una hoja; arriba quedan los filtros activos para quitarlos de uno en uno.
- `#producto/<id>` — galería (frente, espalda, detalle), colores con agotados tachados, tallas deshabilitadas sin existencia, aviso de “quedan 2”, cantidad limitada a la existencia, guía de tallas, apartar o “avísame cuando llegue” por WhatsApp, compartir, favoritos y prendas relacionadas.
- `#bolsa` — piezas con color y talla, cantidades, cupón (`NOVA10`, `BIENVENIDA`), entrega (recoger gratis, envío en Tulancingo con envío gratis desde cierto monto y barra de avance, o paquetería), datos validados (WhatsApp de 10 dígitos, dirección y colonia cuando hay envío) y forma de pago. Al pedir: folio, descuenta existencias y arma el mensaje de WhatsApp con todo el pedido. Recuerda los datos de la clienta para la siguiente compra.
- `#compras` — pedidos de la clienta con línea de tiempo (recibido → pagado → en camino / listo para recoger → entregado), preguntar por WhatsApp, cancelar mientras es nuevo (regresa existencias), volver a pedir; y sus favoritos.
- `#panel` — `resumen` (ventas hoy/7/30 días, ticket promedio, piezas, por atender, por surtir, ventas por día, lo más vendido, forma de entrega), `pedidos` (filtros por estado con conteos, búsqueda, detalle con avance de estado, mensaje de WhatsApp para la clienta según el estado, nota imprimible de 72 mm, cancelación con devolución a inventario, CSV), `inventario` (existencia por talla, por surtir, alta/edición con matriz color × talla y vista previa del dibujo, ocultar/mostrar, borrar, CSV por variante) y `ajustes` (datos, costos de envío, envío gratis, mostrar agotados, cupones, respaldo y restauración JSON).

**Datos** (localStorage, prefijo `dp:tienda:`): `productos` (con `stock` por `"Color|Talla"`), `pedidos`, `folio`, `ajustes`, `carrito`, `favs`, `misPedidos`. Se sincronizan entre pestañas: abre la tienda y el panel lado a lado y haz un pedido.

**Pasar a una base real (Supabase)**
- `productos` (id, nombre, categoria, forma, precio, precio_antes, descripcion, material, cuidado, nuevo, destacado, activo) y `variantes` (producto_id, color, talla, existencia) en lugar del objeto `stock`.
- `pedidos` (folio, cliente, telefono, direccion, colonia, entrega, pago, subtotal, descuento, envio, total, estado, cupon, nota, creado) y `pedido_items` (pedido_id, variante_id, cantidad, precio); `pedido_estados` para el historial.
- El descuento de existencias al pedir y su devolución al cancelar van en una función de base de datos (`rpc`) para que dos clientas no compren la misma última pieza. El panel escucha `postgres_changes` en `pedidos`. Las imágenes reales se suben a Supabase Storage y reemplazan al dibujo SVG.
