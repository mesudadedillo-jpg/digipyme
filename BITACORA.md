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

## 2026-11-29 · Tienda en línea Nova Boutique (`tienda`)
- Nueva app **Nova Boutique** (ropa para mujer, identidad ciruela/crema con títulos con serifa y marcos en arco). Las prendas se dibujan en SVG (11 siluetas, 4 estampados) y cambian de color al elegir otro; vistas de frente, espalda y detalle.
- Clienta: catálogo con búsqueda, filtros por categoría, talla (con existencia real), color, precio, ofertas y favoritos; hoja de filtros en celular y chips de filtros activos; orden por destacados, novedades, más vendidos y precio. Ficha con galería, tallas agotadas deshabilitadas, “quedan 2”, guía de tallas, apartar o “avísame” por WhatsApp, compartir y relacionados. Bolsa con cupones, recoger/envío local con envío gratis y barra de avance/paquetería, validación y pedido con folio que descuenta existencias y arma el WhatsApp. Mis compras con línea de tiempo, cancelar (regresa existencias) y volver a pedir.
- Panel: resumen (hoy/7/30 días, por atender, por surtir, ventas por día, lo más vendido, entregas), pedidos con estados, mensajes de WhatsApp por estado, nota imprimible y CSV; inventario con matriz color × talla, alta/edición con vista previa, ocultar, borrar y CSV; ajustes con envíos, cupones y respaldo JSON.
- Base: los avisos (`DP.toast`) muestran como máximo 3 a la vez.
- Sitio: tarjeta en demos (filtro “Tienda en línea”) y botón “Ver ejemplo” en el servicio. `/ejemplos/ropa.html` y `/ejemplos/zapatos.html` redirigen a la tienda.
- Pruebas: recorrido.py sin errores ni desbordes (también 360 y 768 px en todas las vistas); recorrido Playwright propio (filtros, búsqueda, orden, favoritos, ficha con color/talla/cantidad y tope de existencia, cupón, validación, pedido con descuento de existencias, sincronía con el panel en otra pestaña, cancelación, avance de estados, nota, alta/edición/ocultar/borrar producto, cupón nuevo y ajustes) sin errores de consola. Se corrigió que el formulario de ajustes se reescribiera si llegaba un cambio mientras se editaba.
- Lighthouse (celular · PC): tienda 98/100/100/100 · 100/100/100/100 (también ficha, panel y mis compras con 100 de accesibilidad); sitio 100 · 100.
- Siguiente: `cotizador` (Cotizador de servicios, app web).

## 2026-11-30 · Cotizador de servicios Obras Ramírez (`cotizador`)
- Nueva app web **Obras Ramírez · Cotizador** (construcción, impermeabilización y mantenimiento; identidad grafito y naranja de obra, franja de seguridad, papel cuadriculado, títulos condensados y folio en monoespaciada).
- Panel: cotizado/aceptado del mes, tasa de aceptación, anticipos por cobrar; “Para hoy” con respuestas recientes y seguimiento por WhatsApp a las enviadas sin respuesta; gráfica de 6 meses cotizado vs. aceptado; lista con búsqueda, filtros por estado (incluye vencidas automáticas), orden y CSV; ficha con historial (creada, enviada, abierta, respuesta, anticipo) y acciones (editar, duplicar, enviar, renovar, aceptar/rechazar con motivo, anticipo recibido, borrar).
- Editor: cliente guardado o nuevo (se da de alta solo), conceptos del catálogo o libres, reordenar, descuento, IVA, anticipo, vigencia, condiciones, utilidad estimada privada, validaciones y borrador que sobrevive a recargas. Documento carta imprimible/PDF con QR y sello de estado.
- Vista del cliente (`#cliente/<id>`): la abre desde WhatsApp, ve total, vigencia y conceptos, acepta con nombre y conformidad, pregunta por WhatsApp, descarga PDF o rechaza con motivo; el panel registra “la abrió hace…” y avisa en vivo cuando responde.
- Catálogo (29 conceptos con costo y margen, CRUD, CSV), clientes (14, ficha con historial, CRUD, CSV) y ajustes (datos, IVA, vigencia, anticipo, folio, condiciones, respaldo JSON).
- Sitio: tarjeta en demos (filtro “App web”) y botón “Ver ejemplo” en el servicio Apps web.
- Pruebas: recorrido.py sin errores ni desbordes (también 360 y 768 px); recorrido Playwright propio en celular y PC (validaciones, cliente nuevo, catálogo, concepto libre con HTML escapado, totales con descuento e IVA, reordenar, borrador tras recarga, envío por WhatsApp, PDF con QR, aceptación desde otra pestaña con aviso en el panel, anticipo, filtros, rechazo, duplicar, borrar, CRUD de catálogo y clientes, buscador de clientes, ajustes, impresión y reinicio) sin errores de consola. Se corrigió un salto de diseño (CLS) al cargar el panel y un desborde de botones en la vista del cliente a 360 px.
- Lighthouse (celular · PC): sitio 100 · 100; cotizador 98/100/100/100 · 100/100/100/100 (también #nueva, #ver, #catalogo y #clientes con 100 de accesibilidad; #cliente 97 · 100 en rendimiento).
- Siguiente: `taller` (Taller Hernández, sistema con base de datos).

## 2026-11-30 · Sistema Taller Hernández (`taller`)
- Nuevo sistema **Taller Hernández** (mecánica automotriz; identidad azul marino de overol, amarillo de taller y placas tipo matrícula).
- Órdenes: tablero con en el taller / listos / por autorizar / cobrado del mes, filtros por estado, búsqueda por placas, tarjetas con avance y atrasadas, CSV. Detalle con 6 etapas, diagnóstico, mano de obra con precios sugeridos, refacciones que descuentan y regresan inventario, fotos (reducidas a 640 px), pagos y saldo, utilidad, historial, WhatsApp por etapa, orden imprimible, cancelar/reabrir/borrar. Reglas: no hay presupuesto sin diagnóstico ni entrega con saldo sin cobrar.
- Recepción con búsqueda por placas o alta de cliente+vehículo (valida teléfono y placas repetidas). Refacciones con mínimos, alertas, entradas y CSV. Clientes con vehículos, historial y CSV. Reportes por periodo (cobrado, entregados, ticket, días en taller, mano de obra vs refacciones, trabajos top, formas de pago).
- Portal del cliente (`#seguimiento`): consulta con folio + últimos 4 del WhatsApp; etapas con fecha, diagnóstico, presupuesto, fotos, saldo y **autorización en línea** que avisa al taller en vivo.
- README con esquema SQL para Supabase (tablas, Storage para fotos, `rpc` de inventario y de seguimiento con RLS).
- Base: `.bar__fill` ahora es `display:block` (las barras de los reportes se veían vacías cuando el relleno era un `span`); se volvieron a revisar barberia, restaurante, tienda, punto-de-venta y cotizador sin problemas.
- Pruebas: recorrido.py sin errores ni desbordes (también 360 y 768 px); recorrido Playwright propio en celular y PC (recepción con validación y WhatsApp, escape de HTML, flujo completo de 6 etapas, bloqueo sin diagnóstico, refacción descuenta inventario, foto, autorización desde el portal en otra pestaña con aviso, pago con validación, cobro y entrega, impresión, cancelación que regresa piezas, búsqueda, recibir vehículo existente, CRUD de refacciones con entradas, cliente + vehículo, reportes y reinicio) sin errores de consola. Se corrigió que guardar un campo de la orden repintara la vista y borrara lo que se empezaba a escribir en otro.
- Lighthouse (celular · PC): taller 99/100/100/100 · 100/100/100/100 (orden, recibir, refacciones 100, clientes, reportes y portal: todas 99–100 en celular y 100 en PC, accesibilidad 100).
- Siguiente: `constructor` (Constructor Visual, marca y UI/UX).

## 2026-12-05 · Constructor Visual (`constructor`)
- Nueva app **Constructor Visual** (marca y UI/UX; identidad de estudio de diseño: papel con retícula, tinta, violeta y coral, muestras de color como firma). Con ella **los 12 servicios del sitio ya tienen su ejemplo**.
- Cliente: 10 plantillas por giro + desde cero; editor con logo (17 símbolos/iniciales, 6 formas o logo propio con extracción de colores), 12 paletas y colores libres con revisión de contraste AA y “Arreglar contraste”, 7 estilos de letra del sistema, botones (forma, relleno, sombra), secciones (activar/ordenar) y textos (servicios con precio, razones, horario, ubicación, WhatsApp). Vista previa en vivo celular/PC en iframe aislado, deshacer/rehacer, guardado automático, descarga de la página en HTML de un archivo.
- Hoja de marca imprimible: logo en 4 versiones (SVG, PNG, PNG blanco), colores con HEX/RGB/contraste, letras, botones, tarjeta de presentación 9 × 5 cm frente y vuelta.
- Envío a DigiPyme con validación → folio CV-###, WhatsApp a 775 360 2078 con el resumen armado; panel **Estudio** con KPIs, filtros, búsqueda, CSV, detalle con vista previa, estados, notas internas, WhatsApp al cliente según estado y “abrir copia en el editor”.
- Sitio: tarjeta en demos (filtro “Logo y marca”) y “Ver ejemplo” en el servicio Logo, marca y UI/UX; `/ejemplos/constructor.html` redirige a la app.
- Pruebas: recorrido.py sin errores ni desbordes; recorrido Playwright propio en celular y PC (plantilla, escape de HTML, símbolo, paletas, HEX inválido, contraste bajo y arreglo, letras, botones, secciones, servicios/razones, deshacer/rehacer, recarga, vista PC escalada, logo propio con colores, descargas HTML/SVG/PNG, envío con validaciones, aviso en vivo en el estudio en otra pestaña, estados, notas, CSV, copia al editor, duplicar/renombrar/borrar, reinicio) sin errores de consola. Se corrigió que rehacer se perdiera tras deshacer.
- Lighthouse (celular · PC): inicio 97/100/100/100 · 100/100/100/100; editor 98 · 100; hoja de marca 99 · 100; estudio 98 · 100 (accesibilidad 100 en todas).
- Siguiente: rediseño futurista del sitio principal (pedido de Joshua), luego `consultorio`.

## 2026-12-05 · Rediseño futurista del sitio principal (pedido de Joshua)
- Joshua pidió un sitio más futurista y con animaciones acordes a lo que se promociona. Se rehízo la capa visual sin cambiar el contenido:
  - Inicio: aurora de luz animada, retícula de neón en perspectiva que avanza, red de partículas conectadas que reacciona al cursor (se pausa fuera de pantalla), título con degradado en movimiento, terminal que “decodifica” los servicios (páginas web, tiendas, apps, menús QR, puntos de venta…), teléfono con inclinación 3D, halo giratorio y órbita de íconos de servicios, contadores que suben.
  - Cinta “demos en vivo” que corre con enlaces a las 10 apps (se pausa al pasar el mouse o con el teclado).
  - Encabezado en cápsula de vidrio, subrayado de neón en el menú, barra de progreso de lectura.
  - Tarjetas de vidrio con luz que sigue al cursor y borde de neón giratorio, servicios numerados (01 // … 12 //) con íconos en tres tonos, demos con barrido de escáner y etiqueta “Pruébalo en vivo”, títulos con destello al aparecer, apariciones con desenfoque escalonado, línea del proceso que se llena y enciende cada paso, formulario con borde de neón vivo, botones con brillo.
  - Todo se desactiva con “reducir movimiento”; la luz del cursor y la inclinación solo con mouse.
- Pruebas: sin errores de consola ni desbordes a 360, 390, 768 y 1366 px; menú móvil revisado.
- Lighthouse del sitio (celular · PC): 100/100/100/100 · 100/100/100/100.
- Siguiente: `consultorio` (Consultorio Dr. García).

## 2026-12-05 · Sitio principal rehecho con Bootstrap 5 (pedido de Joshua: “rehaz todo”)
- Se rehízo el sitio desde cero sobre **Bootstrap 5.3 compilado a la medida** (`web/vendor/bootstrap/`, script `herramientas/bootstrap/compilar.sh`; solo componentes y utilidades usados, 125 KB sin comprimir / ~20 KB con gzip). Archivos nuevos: `css/site.css` y `js/site.js` (se quitaron `styles.css` y `app.js`).
- Diseño futurista oscuro con los colores de la marca:
  - Inicio con aurora, retícula de neón en perspectiva, partículas que reaccionan al cursor, terminal que decodifica los servicios y una ventana de navegador 3D con **carrusel de las demos reales** (cada una con botón “Probar”), teléfono con el video, chips flotantes y contadores.
  - Servicios en **mosaico tipo bento** con capturas de sus demos, numeración técnica y botón “Probar ejemplo”.
  - **“Probar aquí”**: cualquier demo se abre dentro del sitio en una ventana (modal de Bootstrap) con vista computadora/celular, “Abrir aparte” y WhatsApp con el nombre de la demo.
  - Filtro de demos, pestañas por giro con video, estilos, línea de tiempo que se llena, preguntas en acordeón de Bootstrap, formulario con validación de Bootstrap y aviso (toast), menú lateral (offcanvas) en celular, scrollspy, botón de volver arriba.
  - Luz que sigue al cursor en tarjetas, borde de neón giratorio, botones magnéticos y con brillo, apariciones escalonadas. Los efectos pesados arrancan con la primera interacción y todo se desactiva con “reducir movimiento”.
- Pruebas: recorrido.py sin errores; recorrido Playwright propio a 360, 390, 768 y 1366 px (sin desbordes, menú lateral, demo en ventana con cambio a celular y cierre, filtro, pestañas y video, acordeón, validación y mensaje de WhatsApp, buscador rápido, cinta de demos) sin errores de consola.
- Lighthouse (celular · PC): 97/100/100/100 · 100/100/100/100.
- Siguiente: base común de las apps sobre Bootstrap con el mismo lenguaje futurista y luego cada app.

## 2026-12-05 · Base común de apps v2
- `_base` con nuevo lenguaje visual y de movimiento para las 11 apps (cada una conserva su paleta de giro): barra de demo DigiPyme futurista con punto en vivo y línea de escaneo; transición al cambiar de vista con contenido escalonado (solo al entrar, no al repintar listas); botones con degradado, elevación y onda al tocar; foco de campos con resplandor de la marca; chips, segmentos y pestañas con indicador animado y vidrio en celular; ventanas con resorte en PC y hoja que sube con agarradera en celular; avisos con ícono, salida suave y barra de tiempo; KPIs con franja de color; barras de reportes que crecen; estados vacíos que flotan. Todo respeta “reducir movimiento”.
- Se evaluó cargar Bootstrap dentro de las apps: sus clases `.card`, `.row`, `.modal` y `.toast` chocan con las de `_base` y rompen ventanas y acomodos, así que las apps siguen con `_base` (mismo lenguaje que el sitio) y Bootstrap queda para el sitio.
- Pruebas: recorrido.py de las 11 apps sin errores ni desbordes; recorrido completo del Constructor en celular y PC sin errores.
- Lighthouse celular · PC: restaurante 100 · 100, barberia 99 · 100, punto-de-venta 99 · 100, tienda 98 · 100, cotizador 99 · 100, taller 99 · 100, constructor 98 · 100, landing-gym 100 · 100, menus 100 · 100, rediseno 100 · 100, sitio-barberia 100 · 100 (accesibilidad, buenas prácticas y SEO 100 en todas).
- Siguiente: rediseño pantalla por pantalla de cada app (ver PLAN.md, “Rediseño total”), empezando por `restaurante`.

## 2026-12-05 · Apps con Bootstrap: base nueva y El Fogón rehecho
- Joshua aclaró que quería las apps **rehechas por completo con Bootstrap**, no retocadas. Se armó la base: `vendor/bootstrap/bootstrap-apps.min.css` (compilado a la medida, `herramientas/bootstrap/apps.scss`) + `_base/bs.css` que conecta el color de cada app (`--brand`, `--brand-rgb`, `--brand-ink`, `--brand-text`) con botones, pills, formularios, progreso y listas de Bootstrap; navegación `.app-nav` con pestañas abajo en celular; barra de demo, ventanas y avisos. En `_base` se renombraron `.modal`/`.toast` a `.dp-modal`/`.dp-toast` para no chocar con Bootstrap (las apps viejas siguen funcionando igual).
- **El Fogón** rehecho desde cero: tema oscuro “brasas” (carbón, naranja fuego y ámbar, títulos con serifa tipo slab), portada con chispas animadas y “lo más pedido hoy”, buscador y categorías fijos, menú en tarjetas de Bootstrap, carrito en panel lateral (offcanvas) con cantidades, indicaciones, mesa o para llevar con validación, seguimiento con barra de progreso animada, cocina en tablero de tres columnas con tiempos por color, administración con pestañas, KPIs con ícono, más vendidos con barras, ventas por hora con barras de fuego, tabla de pedidos, productos con interruptores, QR por mesa y ajustes.
- Correcciones de base encontradas en las pruebas: la barra inferior quedaba arriba por el `backdrop-filter` del encabezado; el espacio inferior lo anulaba `py-3`; la barra de demo tapaba el panel lateral.
- Pruebas: recorrido.py sin errores; recorrido Playwright propio en celular y PC (filtros, búsqueda con HTML escapado, agregar/quitar, agotado, carrito con nota escapada, validación de nombre, envío a cocina, cocina en otra pestaña con avance de estados reflejado en el seguimiento, WhatsApp, CSV, alta/edición/disponible/borrado de producto con validación, QR por mesa, ajustes, mesa por QR, cerrado y reinicio) sin errores; las otras 10 apps siguen sin errores ni desbordes y el Constructor pasa su recorrido.
- Lighthouse El Fogón (celular · PC): 97/100/100/100 · 100/100/100/100 (#admin 96–97 · 100).
- Siguiente: rehacer `barberia` con Bootstrap.

## 2026-12-05 · Blade & Co (página) rehecha con Bootstrap
- Concepto “barbería de autor”: negro carbón, latón y crema con títulos tipo Didot. Navbar con menú lateral en celular, portada con estado abierto/cerrado en vivo y carrusel de trabajos en marco de arco con poste de barbería animado, cinta de servicios, servicios como lista con casillas y resumen de visita fijo (barbero, día, total, duración, enlace a la app con los servicios elegidos y WhatsApp), equipo en tarjetas, galería en mosaico con vista ampliada, horario y ubicación en tarjetas de papel, preguntas en acordeón de Bootstrap.
- Base: se volvieron a incluir acordeón y carrusel en el Bootstrap de apps; regla en `bs.css` que quita el `backdrop-filter` de una navbar con offcanvas en celular (si no, el menú lateral se desborda).
- Pruebas: recorrido.py sin errores ni desbordes; recorrido Playwright a 360, 390 y 1366 px (menú lateral, cotizador de visita con total y duración, enlace a la app, mensaje de WhatsApp, galería con “Lo quiero”, acordeón, carrusel, horario de hoy) sin errores.
- Lighthouse (celular · PC): 97/100/100/100 · 100/100/100/100.

## 2026-12-05 · Gym Titán rehecha con Bootstrap
- Concepto “póster deportivo” claro: blanco, negro y verde lima eléctrico con tipografía condensada gigante. Reloj de la promoción en bloques, franjas animadas, formulario con etiquetas flotantes (form-floating) y objetivo con btn-check, validación de Bootstrap, confirmación con WhatsApp armado; planes en tarjetas con selector de periodo (btn-group) y plan destacado; horario de clases con leyenda de colores; acordeón; botón fijo en celular.
- Panel de prospectos oscuro: KPIs, embudo apilado por estado (progress-stacked), filtros con conteo, tabla con selector de estado y WhatsApp, CSV.
- Base: los SVG dentro de botones, insignias y pestañas tienen tamaño por defecto; `.table-responsive` es contenedor posicionado (los textos solo para lectores dentro de tablas ensanchaban la página en celular).
- Pruebas: recorrido.py sin errores ni desbordes; Playwright en celular y PC (reloj, periodo de planes, plan elegido en el formulario, validaciones, registro con HTML escapado, WhatsApp, aparición en el panel abierto en otra pestaña, filtros, cambio de estado, CSV, acordeón) sin errores.
- Lighthouse (celular · PC): landing 98/100/100/100 · 100/100/100/100; panel 96/100/100/100 · 100/100/100/100.

## 2026-12-05 · Diseñador de menús rehecho con Bootstrap
- Concepto “estudio gráfico”: papel cálido, tinta y rojo jitomate. Navbar oscura, editor en acordeón de 3 pasos (tarjetas de plantilla con btn-check, interruptores, datos del negocio, secciones como tarjetas con platillos y precio en input-group), hoja carta sobre mesa de corte con animación al cambiar de estilo; en celular pestañas Editar/Ver y barra inferior de acciones. Se conservaron los 4 estilos del menú.
- Se ocultó el estudio hasta el primer render (clase `boot`) porque el llenado del editor provocaba un salto de diseño (CLS 0.75).
- Pruebas: recorrido.py sin errores ni desbordes; Playwright en celular y PC (plantilla, columnas, QR, nombre con HTML escapado, agregar/editar/quitar platillo con precio decimal, nueva sección, subir y borrar sección, compartir por WhatsApp, vista en celular, persistencia tras recarga) sin errores.
- Lighthouse (celular · PC): 98/100/100/100 · 100/100/100/100.

## 2026-12-05 · Antes y después rehecha con Bootstrap
- Con el lenguaje futurista de DigiPyme: comparador en marco de navegador/teléfono con manija de neón y barra de dirección, selector de dispositivo (btn-group), puntajes que suben con barras animadas al hacer scroll, tabla de cambios y nuevo formulario “Revisar mi página” (validación de Bootstrap, preocupaciones con btn-check, WhatsApp armado). Las dos páginas de ejemplo (2011 y rediseño) se conservan.
- Pruebas: recorrido.py sin errores ni desbordes; Playwright en celular y PC (comparador, cambio a celular, puntajes animados, validación y mensaje de WhatsApp) sin errores.
- Lighthouse (celular · PC): 98/100/100/100 · 100/100/100/100.

## 2026-12-05 · Vercel
- El proyecto nuevo de Vercel daba 404 porque buscaba el sitio en la raíz del repositorio. Se agregó `vercel.json` (sin compilación, publica `web/`, mismas redirecciones y cabeceras que Netlify).
