# Blade & Co App · demo de app móvil para barbería

App que el cliente instala en su celular (PWA) y que el barbero usa para su agenda. En computadora se muestra dentro de un marco de teléfono con un QR para abrirla en el celular.

**Vistas del cliente**
- `#reservar` — reserva en 4 pasos: servicios → barbero (o “el que esté libre”) → día y hora con horarios libres reales → datos y confirmación. Al terminar: folio, agregar al calendario (.ics) y aviso por WhatsApp. Acepta servicios preseleccionados desde la página web: `#reservar/corte+barba`.
- `#citas` — próximas citas (cambiar hora, cancelar, calendario, WhatsApp) e historial con “Repetir”.
- `#puntos` — tarjeta de sellos con premio, código QR del cliente, visitas y “Recomendar a un amigo”.

**Vistas del barbero**
- `#agenda` — día (por barbero o todos, huecos libres con “+ Cita”, bloqueos, cobrar con forma de pago y premio, no vino, recordatorio por WhatsApp, editar, cancelar, deshacer) y semana (ocupación por barbero e ingresos).
- `#clientes` — búsqueda, filtros (con premio, frecuentes, hace tiempo, nuevos), ficha con notas, historial, sellos, invitar a regresar y agendar; exportar CSV.
- `#negocio` — resumen de 7/30 días (ingresos, ticket promedio, no-shows, por barbero, servicios, % reservado en la app, formas de pago, CSV), servicios, equipo (color y días de descanso), horario semanal y bloqueos, ajustes (premio, anticipación, intervalo).

**Instalación y sin internet:** `manifest.webmanifest` + `sw.js` (red primero, copia local si no hay conexión).

**Datos** (localStorage, prefijo `dp:barberia:`): `servicios`, `barberos`, `horario` (minutos por día, `null` = cerrado), `citas`, `clientes`, `bloqueos`, `ajustes`, `folio`, `yo` (cliente de este aparato). Se sincronizan entre pestañas.

**Pasar a una base real (Supabase):** tablas `servicios`, `barberos`, `horario`, `clientes` (tel único), `citas` (servicios como `text[]`, `pago` como JSON, índice por `fecha, barbero_id`), `bloqueos`. Validar el empalme de horario con una función `reservar_cita()` en la base (evita dobles reservas), entrar con el teléfono vía OTP por WhatsApp/SMS y escuchar `citas` con `supabase.channel(...)` para que la agenda se actualice sola.
