# Plan de trabajo · DigiPyme

La tarea programada toma **lo primero sin marcar**, de arriba hacia abajo. Al terminar algo, se marca `[x]` y se anota en `BITACORA.md`. Si una ejecución alcanza a terminar más de una cosa, sigue con la siguiente.

## Fase 0 · Base (hecho)
- [x] Sitio principal rediseñado en `web/` (contenido de la página actual + nueva marca, Lighthouse 100 en celular y PC)
- [x] Base compartida de apps `web/apps/_base` (estilos, utilidades, QR)
- [x] Videos promocionales en `material videos/` y scripts en `herramientas/videos/`
- [x] Herramientas de prueba en `herramientas/pruebas/`

## Fase 1 · Un ejemplo funcional por cada servicio (prioridad)
El sitio tiene 12 servicios y cada uno debe tener su botón **Ver ejemplo**. Primero se completan los que faltan, en este orden:

| Servicio (tarjeta en el sitio) | Ejemplo | Estado |
|---|---|---|
| Páginas web de negocio (`srv-web`) | `sitio-barberia` · Blade & Co | hecho |
| Landing pages (`srv-landing`) | `landing-gym` · Gym Titán | hecho |
| Menús QR y pedidos (`srv-qr`) | `restaurante` · El Fogón | hecho |
| Diseño de menús (`srv-menus`) | `menus` · Diseñador de menús | hecho |
| Rediseño y mantenimiento (`srv-rediseno`) | `rediseno` · Antes y después | hecho |
| Redes sociales y videos (`srv-redes`) | sección de videos del sitio (`#negocios`) | hecho |
| Apps móviles (`srv-movil`) | `barberia` · Blade & Co App | hecho |
| Apps de escritorio (`srv-escritorio`) | `punto-de-venta` · Abarrotes Lupita | hecho |
| Tiendas en línea (`srv-tienda`) | `tienda` · Nova Boutique | hecho |
| Apps web (`srv-webapp`) | `cotizador` · Obras Ramírez | hecho |
| Sistemas y bases de datos (`srv-sistema`) | `taller` · Taller Hernández | hecho |
| Logo, marca y UI/UX (`srv-marca`) | `constructor` · Constructor Visual | hecho |

- [x] `restaurante` · **El Fogón**: menú QR por mesa, carrito, pedidos a cocina en tiempo real, pantalla de cocina, ventas del día, productos, QR imprimibles
- [x] `sitio-barberia` · **Blade & Co** (página web): abierto/cerrado en vivo, arma tu visita → WhatsApp, equipo, galería con vista ampliada, horario, mapa, preguntas
- [x] `landing-gym` · **Gym Titán** (landing): cuenta regresiva, planes con periodo, registro validado, panel de prospectos con estados y CSV
- [x] `menus` · **Diseñador de menús**: 4 estilos, edición de secciones y platillos, QR, tamaño carta, imprimir/PDF, compartir
- [x] `rediseno` · **Antes y después**: comparador arrastrable en computadora y celular, tabla de mejoras
- [x] `barberia` · **Blade & Co App** (app móvil, instalable como PWA con manifest y service worker): reserva de cita (servicio → barbero → día y hora libres), mis citas, tarjeta de puntos; panel del barbero con agenda del día/semana, clientes, servicios y bloqueo de horarios. Que el sitio `sitio-barberia` enlace su botón “Reservar” a esta app. Se presenta dentro de un marco de celular en PC.
- [x] `punto-de-venta` · **Abarrotes Lupita** (app de escritorio): interfaz de escritorio (ventana, barra lateral, atajos de teclado F1–F12), venta rápida con buscador y código de barras, cobro con cambio, ticket imprimible, inventario con alertas, compras a proveedor, corte de caja, reportes; instalable como PWA de escritorio y funciona sin internet. README con cómo empaquetarla con Electron.
- [x] `tienda` · **Nova Boutique**: catálogo con filtros (categoría, talla, color, precio), ficha con galería y tallas, carrito, pedido por WhatsApp; panel de inventario por talla, pedidos y estados
- [x] `cotizador` · **Cotizador de servicios** (Obras Ramírez) (app web): arma cotizaciones con conceptos e IVA, folio, PDF imprimible, envío por WhatsApp, historial y estado (enviada/aceptada/rechazada), catálogo de conceptos
- [x] `taller` · **Taller Hernández** (sistema con base de datos): clientes, equipos/vehículos, órdenes de servicio con estados, refacciones usadas (inventario), seguimiento público por folio, fotos (imagen local), aviso por WhatsApp, reportes del mes; README con el esquema de tablas para Supabase
- [x] `constructor` · **Constructor Visual** (marca y UI/UX): el cliente elige colores, tipografía, logo (texto o imagen local), secciones y estilo de botones; vista previa en vivo celular/PC; plantillas por giro; envía el resumen por WhatsApp y descarga el HTML
- [ ] `consultorio` · **Consultorio Dr. García**: agenda por especialidad, ficha del paciente con historial, receta imprimible, recordatorios
- [ ] `gimnasio` · **Gym Titán App**: socios, membresías y vencimientos, entrada con código/QR, pagos, rutinas, vista del socio
- [ ] `cursos` · **Academia Digital**: cursos y lecciones, avance, exámenes, certificado imprimible, panel del maestro
- [ ] `inmobiliaria` · **Altavista**: propiedades con filtros, ficha con galería y mapa (SVG), favoritos, agendar visita, panel de prospectos
- [ ] `invitaciones` · **Sofía & Daniel**: invitación con cuenta regresiva, confirmación con acompañantes, enlace por invitado, panel de invitados y mesas
- [ ] `reparto` · **Agua Clara**: pedidos de garrafones, clientes frecuentes, ruta del repartidor, estados, cobranza
- [ ] `hotel` · **Cabañas El Bosque**: calendario de disponibilidad, reservas, anticipo, check-in/out
- [ ] `veterinaria` · **Patitas Vet**: mascotas y dueños, vacunas con próximas fechas, consultas, recordatorios
- [ ] `lavanderia` · **Lava Express**: notas por kilo o prenda, estados, cobro, ticket
- [ ] `escuela` · **Control escolar**: grupos, asistencia, calificaciones y boletas
- [ ] `crm` · **Seguimiento de clientes**: tablero por etapas (arrastrar), notas, recordatorios
- [ ] `encuestas` · **Encuesta QR**: encuesta de satisfacción por QR y panel de resultados
- [ ] Segundo ejemplo por servicio donde convenga (otra página web de otro giro, otra landing, otro estilo de menú), para que cada servicio tenga variedad

## Rediseño total (pedido de Joshua, 5 dic 2026: “rehaz todo, absolutamente todo”) · PRIORIDAD
- [x] Sitio principal rehecho desde cero con Bootstrap 5 a la medida, futurista oscuro, demos que se prueban dentro del sitio
- [x] Base común de las apps v2 (`_base`): barra de demo futurista, transiciones de vista, aparición escalonada, botones con onda, ventanas con resorte/hoja, avisos con ícono y tiempo, pestañas de vidrio
- [x] Base Bootstrap para apps: `vendor/bootstrap/bootstrap-apps.min.css` + `_base/bs.css` (marca de cada app conectada a Bootstrap, barra de demo, navegación con pestañas abajo en celular, ventanas y avisos renombrados `dp-modal`/`dp-toast`)
- Rehacer CADA app desde cero con Bootstrap (Joshua pidió algo distinto, no retoques): nuevo concepto visual, componentes de Bootstrap (navbar, cards, list-group, tablas, offcanvas, nav-tabs, progress, form-switch, input-group), mismas funciones y datos. Cada una: recorrido Playwright completo, Lighthouse ≥ 95, nueva `preview.webp`, README.
  - [x] `restaurante` · El Fogón (tema oscuro “brasas”)
  - [ ] `barberia` · Blade & Co App
  - [ ] `punto-de-venta` · Abarrotes Lupita
  - [ ] `tienda` · Nova Boutique
  - [ ] `cotizador` · Obras Ramírez
  - [ ] `taller` · Taller Hernández
  - [ ] `constructor` · Constructor Visual
  - [x] `sitio-barberia` · Blade & Co (página, “barbería de autor”)
  - [x] `landing-gym` · Gym Titán (póster deportivo lima)
  - [x] `menus` · Diseñador de menús (estudio gráfico)
  - [x] `rediseno` · Antes y después (futurista DigiPyme)

## Fase 2 · Refinamiento (cuando la Fase 1 esté completa)
- [ ] Revisar cada app a 360 px y con teclado; corregir lo que se vea apretado o confuso
- [ ] Lighthouse 100 en las cuatro categorías para todas las apps (celular y PC)
- [ ] Exportar/importar datos (JSON) en cada panel
- [ ] Guía `web/apps/_base/SUPABASE.md` con el adaptador para pasar de localStorage a una base real
- [ ] Revisar textos: claros, sin tecnicismos, en español de México

## Fase 3 · Videos con evidencia (cuando la Fase 2 esté completa)
- [ ] Script `herramientas/videos/demo_real.py`: graba con Playwright un recorrido real de una app en vista de celular y lo monta en un video vertical con gancho, marco de teléfono, textos y cierre DigiPyme con efectos de sonido
- [ ] Un video de demo real por cada app → `material videos/demos-reales/`
- [ ] Capturas limpias de cada app (celular y PC) → `material videos/capturas/`
- [ ] Versión horizontal 16:9 de los videos principales para Facebook y YouTube
- [ ] Carrusel de imágenes (1080×1350) por app para Instagram

## Fase 4 · Seguir creando
Al terminar todo lo anterior: agregar nuevas apps a la Fase 1 (ideas: renta de mobiliario para eventos, florería, papelería con impresiones, despacho contable, control de obra, agenda de clases de música, catálogo de mayoreo) y repetir el ciclo.
