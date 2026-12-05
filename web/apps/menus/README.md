# Diseñador de menús (ejemplo)

Ejemplo del servicio **Diseño de menús**. Herramienta para armar un menú imprimible:

- 4 estilos: **Noche** (negro y dorado), **Pizarra**, **Fresco** (minimalista) y **Mexicano** (papel picado).
- Edita nombre, eslogan, pie y WhatsApp; secciones (agregar, renombrar, subir, borrar) y platillos con precio y descripción.
- Una o dos columnas, código QR opcional que abre WhatsApp para pedir.
- Vista previa tamaño carta en vivo; **Imprimir / Guardar PDF** con márgenes listos; **Compartir** el menú en texto por WhatsApp.

Datos: localStorage `dp:menus:menu`. En celular hay pestañas Editar / Ver menú.

**Diseño (diciembre 2026):** rehecho con Bootstrap 5 como estudio gráfico (papel cálido, tinta y rojo jitomate): editor en acordeón de tres pasos (estilo con tarjetas de plantilla, datos del negocio, platillos en tarjetas por sección con precio en input-group), interruptores para dos columnas y QR, hoja tamaño carta sobre una mesa de corte con animación al cambiar de estilo, pestañas Editar/Ver en celular y barra inferior con Compartir e Imprimir. Los cuatro estilos de menú (noche, pizarra, fresco, mexicano) se conservan.
