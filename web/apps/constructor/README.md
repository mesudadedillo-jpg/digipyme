# Constructor Visual · marca y UI/UX

Herramienta para que un cliente arme la imagen de su negocio y se la mande a DigiPyme. Sirve como demo del servicio **Logo, marca y UI/UX** y también como captador de clientes real.

**Vistas**
- `#inicio`: 10 plantillas por giro (barbería, cafetería, consultorio, florería, taller, estética, abarrotes, gimnasio, panadería, veterinaria) y “desde cero”; “Mis diseños” con editar, hoja de marca, duplicar, renombrar y borrar.
- `#editor/<id>`: pestañas **Logo** (nombre, eslogan, 17 símbolos o iniciales, 6 formas, o subir logo propio que se reduce a 320 px y del que se sacan sus colores), **Colores** (12 paletas, 4 colores con selector y HEX validado, invertir claro/oscuro, “sorpréndeme”, revisión de contraste AA con botón “Arreglar contraste”), **Letras** (7 estilos con fuentes del sistema), **Botones** (recto/suave/píldora, sólido/contorno/degradado, sombra), **Secciones** (activar, apagar, reordenar, ir a la sección) y **Textos** (portada, servicios con precio, razones, horario, ubicación y WhatsApp). Vista previa en vivo en celular o PC (iframe aislado con `sandbox`), abrir en pestaña, deshacer/rehacer (Ctrl+Z / Ctrl+Y), guardado automático. En celular se alterna Editar / Vista previa.
- `#kit/<id>`: hoja de marca imprimible: logo en claro, oscuro, a una tinta y perfil para redes (descarga SVG, PNG y PNG blanco), colores con HEX, RGB, uso y contraste, letras, botones, tarjeta de presentación 9 × 5 cm (frente y vuelta), descarga de la página HTML.
- **Enviar a DigiPyme**: nombre, WhatsApp validado, qué necesita y comentario → folio `CV-###`, solicitud en el panel y WhatsApp a 775 360 2078 con el resumen armado (colores, letra, secciones, necesidades).
- `#estudio` (panel de DigiPyme): nuevas, en proceso, entregadas, lo más pedido; filtros por estado, búsqueda, CSV. `#solicitud/<id>`: vista previa del diseño, estado (nueva, en diseño, en revisión, entregada, descartada), datos del cliente, lo que eligió, notas internas, WhatsApp al cliente con mensaje según el estado, abrir copia en el editor y descargar HTML.

La página generada es un HTML de un solo archivo, accesible (contraste corregido automáticamente, encabezados en orden, etiquetas), con botón de WhatsApp, mapa de referencia y enlace a Google Maps.

**Datos** (localStorage, prefijo `dp:constructor:`): `disenos`, `solicitudes`, `folio`, `contacto`, `ultimo`. Se sincroniza entre pestañas: con el estudio abierto en otra pestaña, la solicitud aparece al momento con aviso.

**Pasar a una base real (Supabase)**
- Tablas: `disenos` (id, cliente_id, nombre, datos jsonb, creado, editado) y `solicitudes` (id, folio único por secuencia, contacto, telefono, negocio, giro, necesita text[], comentario, estado, diseno jsonb, creada) y `notas` (solicitud_id, texto, creada).
- Los logos subidos van a Storage (`logos/<id>.png`) en lugar de guardarse en base64.
- El envío público usa una función `rpc` que solo inserta solicitudes; con RLS el cliente no puede leer las de otros. El panel escucha `postgres_changes` en `solicitudes` para avisar al momento.
