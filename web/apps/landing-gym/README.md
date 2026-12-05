# Gym Titán · landing page (ejemplo)

Ejemplo del servicio **Landing pages**: una promoción de gimnasio ("Diciembre sin inscripción").

- Cuenta regresiva al 31 de diciembre, planes con cambio mensual/trimestral/anual (calcula el ahorro), clases de la semana, preguntas y botón fijo en celular.
- **Registro de interesados** con validación; al enviar muestra confirmación y botón de WhatsApp con mensaje armado.
- **Panel de prospectos** en `#prospectos`: KPIs (prospectos, por contactar, inscritos, conversión), filtro por estado, cambio de estado, botón de WhatsApp por prospecto y exportar CSV.

Datos: localStorage `dp:landing-gym:leads`. Para un cliente real: guardar los registros en Supabase (tabla `prospectos`) o en Google Sheets.

**Diseño (diciembre 2026):** rehecha con Bootstrap 5 como póster deportivo claro (blanco, negro y verde lima, tipografía condensada): reloj de la promoción en bloques, portada con franjas animadas y subrayado lima, formulario con etiquetas flotantes y objetivo con botones, banda de datos, planes en tarjetas con selector Mensual/Trimestral/Anual y “el más elegido”, horario de clases con colores, preguntas en acordeón y llamado final. Panel de prospectos oscuro: KPIs, embudo apilado por estado, filtros con conteo, tabla con cambio de estado y WhatsApp, CSV.
