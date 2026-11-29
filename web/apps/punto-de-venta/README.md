# Abarrotes Lupita · demo de punto de venta (app de escritorio)

Programa de mostrador para tienda de abarrotes. Se ve y se maneja como app de escritorio (ventana, barra lateral, barra de estado y atajos F1–F12), se instala desde Chrome/Edge y abre sin internet. En celular se adapta con el menú arriba.

**Vistas**
- `#venta` (F1) — buscador/escáner (F2): código + Enter, `3*código` para varias piezas, nombre con flechas; granel por kilos o por importe (“$20 de tortilla”); botones rápidos; + / − al último producto; apartar venta y retomarla; cobro (F9) en efectivo con billetes rápidos y cambio, tarjeta, transferencia o fiado con límite; ticket de 58 mm imprimible; reimprimir (F12); cancelar (F10). Si un lector de código “teclea” sin foco, el texto va al buscador. Código desconocido → alta inmediata.
- `#inventario` (F3) — búsqueda, categorías, por surtir/agotados, margen, valor del inventario, alta/edición/borrado, ajustes (conteo, entrada, merma) y CSV.
- `#compras` (F4) — pedido sugerido por proveedor (lo que está bajo el mínimo) con mensaje de WhatsApp listo y registro de llegada que suma existencias y actualiza costos.
- `#corte` (F5) — turno: fondo, ventas por forma de pago, abonos de fiado, entradas/salidas, efectivo esperado, conteo por billetes y monedas, diferencia, corte imprimible e historial.
- `#reportes` (F6) — hoy, 7 y 30 días: ventas, ganancia, tickets, ticket promedio, ventas por hora/día, lo más vendido, categorías, formas de pago, tickets con cancelación (regresa inventario) y CSV.
- `#fiado` (F7) — clientes con saldo y límite, abonos (entran a caja), movimientos, recordatorio amable por WhatsApp.
- `#ajustes` (F8) — datos del ticket, fondo, cajero, instalar, respaldo y restauración en JSON.

**Datos** (localStorage, prefijo `dp:punto-de-venta:`): `productos`, `proveedores`, `ventas`, `folio`, `compras`, `turno`, `cortes`, `fiado`, `apartados`, `ticket`, `ajustesInv`, `ajustes`. Se sincronizan entre pestañas (dos cajas en la misma compu).

**Empaquetar como programa de Windows (Electron)**
```bash
mkdir lupita-pos && cd lupita-pos && npm init -y
npm i -D electron electron-builder
# copia web/apps/punto-de-venta y web/apps/_base dentro de app/ (respetando ../_base)
```
`main.js`:
```js
const { app, BrowserWindow } = require('electron');
app.whenReady().then(() => {
  const w = new BrowserWindow({ width: 1366, height: 860, autoHideMenuBar: true, title: 'Abarrotes Lupita' });
  w.loadFile('app/punto-de-venta/index.html');
});
```
En `package.json`: `"main": "main.js"` y `"build": { "appId": "mx.digipyme.lupita", "win": { "target": "nsis" } }`, luego `npx electron-builder --win`. Para impresoras de tickets térmicas se usa `webContents.print({ silent: true, deviceName })`.

**Pasar a una base real (Supabase):** tablas `productos` (código único), `ventas` + `venta_items`, `compras` + `compra_items`, `turnos`, `cortes`, `clientes_fiado` + `fiado_movs`. Descontar existencias con una función `registrar_venta()` en la base, y mantener localStorage como cola sin conexión que se sube al volver el internet.
