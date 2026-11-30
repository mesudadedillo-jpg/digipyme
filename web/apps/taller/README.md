# Taller Hernández · sistema de órdenes de servicio

Sistema para un taller mecánico de Tulancingo: recepción de vehículos, órdenes de servicio con estados, mano de obra y refacciones que descuentan inventario, fotos, pagos, aviso por WhatsApp en cada etapa, orden imprimible, portal del cliente por folio (con autorización del presupuesto en línea) y reportes. Sirve igual para talleres de motos, de electrónica, de celulares o de reparación de equipos.

**Vistas**
- `#ordenes` (inicio): en el taller, listos para entregar, por autorizar y cobrado del mes; filtros por estado con conteos (en el taller, recibidos, diagnóstico, por autorizar, en reparación, listos, entregados, cancelados), búsqueda por folio, placas, cliente o modelo, tarjetas con avance, fecha prometida y aviso de atrasadas; CSV.
- `#nueva`: recibir vehículo. Busca por placas/cliente/modelo o captura cliente y vehículo nuevos (valida WhatsApp de 10 dígitos y placas repetidas); kilometraje, gasolina, entrega prometida, falla reportada y observaciones al recibir (golpes, faltantes). Abre la orden con folio y avisa por WhatsApp con el enlace de seguimiento.
- `#orden/<id>`: avance por etapas (recibido → diagnóstico → espera autorización → reparación → listo → entregado), regresar estado, cancelar (regresa refacciones) o reabrir; falla, diagnóstico, fecha prometida y observaciones (se guardan solas); mano de obra con precios sugeridos; refacciones del inventario (descuentan existencias y regresan al quitarlas); hasta 8 fotos (se reducen a 640 px); pagos y saldo con validación; utilidad estimada; historial con fecha y hora; mensaje de WhatsApp según la etapa; orden de servicio imprimible con firmas y garantía. No deja enviar presupuesto sin diagnóstico ni entregar con saldo sin cobrarlo.
- `#inventario`: refacciones con código, precio, costo y existencia; mínimo para surtir con alerta (también en la pestaña), entradas de mercancía, alta, edición, borrado, filtro “por surtir”, valor del inventario y CSV.
- `#clientes`: clientes con sus vehículos, gasto y servicios; ficha con historial, agregar/quitar vehículos, recibir un vehículo directo, WhatsApp, borrar (protegido si hay órdenes abiertas) y CSV.
- `#reportes`: este mes, mes pasado, 30 o 90 días: cobrado, entregados, ticket promedio, días promedio en el taller, mano de obra contra refacciones, utilidad, trabajos más hechos, cobro por forma de pago, estado actual del taller y tabla de entregas; imprimible.
- `#seguimiento` y `#seguimiento/<id>`: portal del cliente. Busca con folio + últimos 4 dígitos del WhatsApp; ve la etapa con fechas, entrega estimada, diagnóstico, presupuesto, fotos y saldo; **autoriza la reparación** con un toque (el sistema avisa al taller en vivo) o escribe por WhatsApp.

**Datos** (localStorage, prefijo `dp:taller:`): `ordenes`, `clientes`, `vehiculos`, `refacciones`, `folio`, `ajustes`. Se sincronizan entre pestañas.

**Esquema para Supabase**
```sql
create table clientes (id uuid primary key default gen_random_uuid(), nombre text not null, telefono text not null, colonia text, notas text, creado timestamptz default now());
create table vehiculos (id uuid primary key default gen_random_uuid(), cliente_id uuid references clientes on delete cascade, marca text, modelo text, anio int, placas text unique, color text, km int);
create table refacciones (id uuid primary key default gen_random_uuid(), codigo text, nombre text not null, precio numeric(10,2), costo numeric(10,2), existencia int default 0, minimo int default 0);
create table ordenes (id uuid primary key default gen_random_uuid(), folio text unique not null, cliente_id uuid references clientes, vehiculo_id uuid references vehiculos,
  km int, gasolina smallint, falla text, diagnostico text, observaciones text, estado text not null default 'recibido', promesa timestamptz, creado timestamptz default now());
create table orden_trabajos (id uuid primary key default gen_random_uuid(), orden_id uuid references ordenes on delete cascade, descripcion text, precio numeric(10,2));
create table orden_refacciones (id uuid primary key default gen_random_uuid(), orden_id uuid references ordenes on delete cascade, refaccion_id uuid references refacciones, nombre text, cantidad int, precio numeric(10,2), costo numeric(10,2));
create table orden_estados (id bigserial primary key, orden_id uuid references ordenes on delete cascade, estado text, nota text, creado timestamptz default now());
create table orden_fotos (id uuid primary key default gen_random_uuid(), orden_id uuid references ordenes on delete cascade, ruta text, nota text, creado timestamptz default now());
create table pagos (id uuid primary key default gen_random_uuid(), orden_id uuid references ordenes on delete cascade, monto numeric(10,2), forma text, creado timestamptz default now());
```
- Las fotos van a Supabase Storage (`ruta`), no a la base.
- Agregar/quitar refacciones a una orden se hace con una función (`rpc`) que mueve la existencia en la misma transacción; el folio sale de una secuencia.
- El portal usa una función `seguimiento(folio, tel4)` con `security definer` que devuelve solo esa orden sin costos ni datos de otros clientes, y `autorizar(orden_id, tel4)` que solo pasa de “autorizacion” a “reparacion”. RLS cerrado para el público; el personal del taller entra con Supabase Auth.
- El panel escucha `postgres_changes` en `ordenes` y `orden_estados` para avisar cuando un cliente autoriza.
