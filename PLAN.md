# Plan de trabajo · DigiPyme

La tarea programada toma **lo primero sin marcar**, de arriba hacia abajo. Al terminar algo, se marca `[x]` y se anota en `BITACORA.md`. Si una ejecución alcanza a terminar más de una cosa, sigue con la siguiente.

## Fase 0 · Base (hecho)
- [x] Sitio principal rediseñado en `web/` (contenido de la página actual + nueva marca, Lighthouse 100 en celular y PC)
- [x] Base compartida de apps `web/apps/_base` (estilos, utilidades, QR)
- [x] Videos promocionales en `material videos/` y scripts en `herramientas/videos/`
- [x] Herramientas de prueba en `herramientas/pruebas/`

## Fase 1 · Apps demo funcionales
Cada una: vista del cliente + panel del negocio, datos de ejemplo, Lighthouse ≥ 95, tarjeta en la sección Demos del sitio.

- [x] `restaurante` · **El Fogón**: menú QR por mesa, carrito, pedidos a cocina en tiempo real, pantalla de cocina, ventas del día, productos, QR imprimibles
- [ ] `barberia` · **Blade & Co**: reserva de cita (servicio → barbero → día y hora libres), confirmación por WhatsApp, agenda del día/semana por barbero, clientes frecuentes, servicios y precios, bloqueo de horarios
- [ ] `constructor` · **Constructor Visual**: el cliente arma su página eligiendo colores, tipografía, logo (texto o imagen local), secciones y estilo de botones; vista previa en vivo celular/PC; plantillas por giro; envía el resumen por WhatsApp y descarga el HTML
- [ ] `tienda` · **Nova Boutique**: catálogo con filtros (categoría, talla, color, precio), ficha con galería y tallas, carrito, pedido por WhatsApp; panel de inventario por talla, pedidos y estados
- [ ] `punto-de-venta` · **Abarrotes Lupita**: venta rápida con buscador y código de barras (teclado), cobro con cambio, ticket imprimible, inventario con alertas de mínimo, compras a proveedor, corte de caja, reportes
- [ ] `consultorio` · **Consultorio Dr. García**: agenda de citas por especialidad, ficha del paciente con historial de consultas, receta imprimible, recordatorios por WhatsApp, horarios
- [ ] `gimnasio` · **Gym Titán**: socios, membresías y vencimientos, entrada con código/QR, pagos, rutinas asignadas, vista del socio con su avance
- [ ] `taller` · **Taller Hernández**: órdenes de servicio, estados, seguimiento público por folio, fotos del trabajo (imagen local), aviso por WhatsApp, historial por cliente y equipo
- [ ] `cursos` · **Academia Digital**: cursos y lecciones, avance del alumno, exámenes con calificación, certificado imprimible, panel del maestro
- [ ] `inmobiliaria` · **Altavista**: propiedades con filtros, ficha con galería y mapa (SVG), favoritos, agendar visita, panel de propiedades y prospectos
- [ ] `invitaciones` · **Sofía & Daniel**: invitación con cuenta regresiva, confirmación con acompañantes, enlace personalizado por invitado, panel de invitados y mesas
- [ ] `reparto` · **Agua Clara**: pedidos de garrafones, clientes frecuentes, ruta del repartidor, estados de entrega, cobranza del día
- [ ] `cotizador` · **Cotizador de servicios**: arma cotizaciones con conceptos e IVA, folio, PDF imprimible, envío por WhatsApp, historial y estado (enviada/aceptada)
- [ ] `hotel` · **Cabañas El Bosque**: calendario de disponibilidad, reservas, anticipo, check-in/check-out
- [ ] `veterinaria` · **Patitas Vet**: mascotas y dueños, vacunas con próximas fechas, consultas, recordatorios
- [ ] `lavanderia` · **Lava Express**: notas por kilo o prenda, estados, cobro, ticket
- [ ] `escuela` · **Control escolar**: grupos, asistencia, calificaciones y boletas imprimibles
- [ ] `crm` · **Seguimiento de clientes**: prospectos en tablero por etapas (arrastrar), notas, recordatorios
- [ ] `encuestas` · **Encuesta QR**: encuesta de satisfacción por QR y panel de resultados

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
