/* Nova Boutique · demo funcional de tienda en línea
   Catálogo con filtros, ficha con galería y tallas, carrito, pedido por WhatsApp,
   mis compras; panel con pedidos y estados, inventario por talla y color, ajustes. */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$, raw = DP.raw;
  // precios sin centavos cuando son cerrados ($449 en lugar de $449.00)
  var MXN = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  DP.money = function (n) { return MXN.format(+n || 0); };

  /* ---------- catálogo base ---------- */
  var COLORES = { Negro: '#1f1b1e', Blanco: '#f6f3ee', Beige: '#d8c2a3', Rosa: '#e7a5b2', Vino: '#7a1f3a', Azul: '#3d5d8f', Verde: '#4e6b4b', 'Café': '#7a5237', Gris: '#8e9096', Mostaza: '#c99a2e' };
  var TALLAS = ['CH', 'M', 'G', 'XG', 'Única'];
  var CATS = ['Blusas', 'Vestidos', 'Pantalones', 'Faldas', 'Suéteres', 'Chamarras y abrigos', 'Básicos', 'Bolsas'];
  var FORMAS = { blusa: 'Blusa', playera: 'Playera', sueter: 'Suéter', chamarra: 'Chamarra', abrigo: 'Abrigo', vestido: 'Vestido', pantalon: 'Pantalón recto', palazzo: 'Pantalón amplio', falda: 'Falda', bolsa: 'Bolsa de mano', tote: 'Bolsa tote' };
  var PATRONES = { liso: 'Liso', flores: 'Floral', rayas: 'Rayas', tejido: 'Tejido' };
  var RANGOS = [['', 'Cualquier precio', 0, 1e9], ['a', 'Hasta $400', 0, 400], ['b', '$400 a $800', 400, 800], ['c', '$800 a $1,200', 800, 1200], ['d', 'Más de $1,200', 1200, 1e9]];
  var ORDEN = [['dest', 'Destacados'], ['nuevo', 'Lo más nuevo'], ['vendidos', 'Más vendidos'], ['asc', 'Precio: menor a mayor'], ['desc', 'Precio: mayor a menor']];
  var EST = ['nuevo', 'pagado', 'enviado', 'entregado'];
  var ENTREGAS = { recoger: 'Recoger en tienda', local: 'Envío en Tulancingo', paqueteria: 'Paquetería nacional' };
  var PAGOS = { transferencia: 'Transferencia', efectivo: 'Efectivo al recibir', tarjeta: 'Tarjeta en tienda' };
  var COLONIAS = ['Centro', 'La Floresta', 'Jardines del Sur', 'Rojo Gómez', 'Napateco', 'Vicente Guerrero', 'Medias Tierras', 'Las Torres', 'Jaltepec', 'Santa Ana Hueytlalpan', 'Huapalcalco', 'Cuautepec'];
  function estTxt(e, entrega) {
    if (e === 'enviado') return entrega === 'recoger' ? 'Listo para recoger' : 'En camino';
    return { nuevo: 'Recibido', pagado: 'Pagado', entregado: 'Entregado', cancelado: 'Cancelado' }[e] || e;
  }
  var EST_BADGE = { nuevo: 'badge--warn', pagado: 'badge--brand', enviado: 'badge--brand', entregado: 'badge--ok', cancelado: 'badge--bad' };

  /* ---------- datos de ejemplo ---------- */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seed(s) {
    var R = mulberry(23), ROPA = ['CH', 'M', 'G', 'XG'];
    var L = [
      ['Blusa satinada cuello V', 'Blusas', 'blusa', 449, 549, ['Vino', 'Negro', 'Beige'], ROPA, 'liso', true, true, 'Caída suave y brillo discreto. Va igual con jeans que con falda.', 'Satín de poliéster', 'Lavar a mano en agua fría. Planchar al revés.'],
      ['Blusa de lino manga globo', 'Blusas', 'blusa', 389, 0, ['Blanco', 'Rosa', 'Mostaza'], ROPA, 'liso', false, false, 'Fresca, con mangas amplias y botones al frente.', 'Lino y algodón', 'Lavar en ciclo delicado.'],
      ['Vestido midi floral', 'Vestidos', 'vestido', 799, 0, ['Azul', 'Vino'], ROPA, 'flores', true, true, 'Estampado de flores, cintura marcada y falda con vuelo.', 'Crepé ligero', 'Lavar a mano. No usar secadora.'],
      ['Vestido de punto ajustado', 'Vestidos', 'vestido', 690, 0, ['Negro', 'Café'], ROPA, 'tejido', false, false, 'Tejido elástico que abraza la figura sin apretar.', 'Punto de viscosa', 'Lavar en frío, secar en plano.'],
      ['Vestido de noche satinado', 'Vestidos', 'vestido', 1290, 1490, ['Vino', 'Negro', 'Verde'], ROPA, 'liso', true, true, 'Para bodas y graduaciones: largo midi con tirantes finos.', 'Satín grueso', 'Tintorería recomendada.'],
      ['Pantalón palazzo', 'Pantalones', 'palazzo', 549, 0, ['Beige', 'Negro'], ROPA, 'liso', false, true, 'Pierna amplia, tiro alto y pretina con resorte atrás.', 'Lino sintético', 'Lavar en frío.'],
      ['Jeans mom fit', 'Pantalones', 'pantalon', 629, 0, ['Azul', 'Gris', 'Negro'], ROPA, 'liso', false, false, 'Tiro alto, pierna recta y mezclilla con un toque de elasticidad.', 'Mezclilla 98% algodón', 'Lavar al revés con colores similares.'],
      ['Pants jogger afelpado', 'Básicos', 'pantalon', 469, 0, ['Gris', 'Rosa'], ROPA, 'liso', true, false, 'Suave por dentro, con puños y cordón ajustable.', 'Algodón afelpado', 'Lavar en frío.'],
      ['Falda plisada midi', 'Faldas', 'falda', 499, 0, ['Rosa', 'Verde', 'Negro'], ROPA, 'rayas', false, true, 'Plisado permanente que se mueve al caminar.', 'Gasa plisada', 'Lavar a mano, colgar para secar.'],
      ['Falda de mezclilla corta', 'Faldas', 'falda', 399, 459, ['Azul'], ROPA, 'liso', false, false, 'Corte A con botones al frente.', 'Mezclilla', 'Lavar al revés.'],
      ['Suéter tejido cuello alto', 'Suéteres', 'sueter', 590, 0, ['Beige', 'Vino', 'Verde'], ROPA, 'tejido', true, true, 'Tejido grueso que abriga en las mañanas frías de Tulancingo.', 'Acrílico y lana', 'Lavar a mano, secar en plano.'],
      ['Cárdigan oversize', 'Suéteres', 'chamarra', 649, 0, ['Gris', 'Rosa'], ROPA, 'tejido', false, false, 'Holgado, con bolsas al frente y botones de concha.', 'Acrílico suave', 'Lavar a mano.'],
      ['Chamarra de mezclilla', 'Chamarras y abrigos', 'chamarra', 899, 1099, ['Azul', 'Negro'], ROPA, 'liso', false, true, 'Clásica, con bolsas de parche y botones metálicos.', 'Mezclilla gruesa', 'Lavar al revés en frío.'],
      ['Abrigo largo de paño', 'Chamarras y abrigos', 'abrigo', 1590, 0, ['Café', 'Gris', 'Negro'], ROPA, 'liso', true, true, 'Largo a la rodilla, con cinturón y forro completo.', 'Paño de lana', 'Tintorería.'],
      ['Playera básica de algodón', 'Básicos', 'playera', 199, 0, ['Blanco', 'Negro', 'Rosa', 'Verde'], ROPA, 'liso', false, false, 'La que siempre hace falta: cuello redondo y algodón peinado.', '100% algodón', 'Lavar en frío.'],
      ['Playera de rayas marinera', 'Básicos', 'playera', 259, 0, ['Azul', 'Negro'], ROPA, 'rayas', false, false, 'Rayas horizontales y manga corta.', 'Algodón', 'Lavar en frío.'],
      ['Bolsa de mano', 'Bolsas', 'bolsa', 749, 0, ['Negro', 'Café', 'Vino'], ['Única'], 'liso', false, true, 'Con solapa, broche dorado y correa larga desmontable.', 'Piel sintética', 'Limpiar con paño húmedo.'],
      ['Bolsa tote de lona', 'Bolsas', 'tote', 459, 0, ['Beige', 'Negro'], ['Única'], 'rayas', true, false, 'Amplia para el día a día, con bolsa interior y cierre.', 'Lona de algodón', 'Lavar a mano.']
    ];
    var P = L.map(function (x, i) {
      var stock = {};
      x[5].forEach(function (c) { x[6].forEach(function (t) { var r = R(); stock[c + '|' + t] = 2 + Math.floor(r * 6); }); });
      return { id: 'n' + (i + 1), nombre: x[0], cat: x[1], forma: x[2], precio: x[3], antes: x[4], colores: x[5], tallas: x[6], patron: x[7], nuevo: x[8], destacado: x[9], desc: x[10], material: x[11], cuidado: x[12], stock: stock, activo: true, alta: Date.now() - (L.length - i) * 864e5 * 2 };
    });
    // existencias bajas puntuales para que el panel muestre qué surtir
    [[0, 'Beige|XG', 1], [2, 'Vino|CH', 0], [5, 'Negro|G', 1], [10, 'Verde|M', 0], [13, 'Gris|XG', 1], [16, 'Vino|Única', 1]].forEach(function (x) { P[x[0]].stock[x[1]] = x[2]; });
    // un producto agotado por completo
    Object.keys(P[9].stock).forEach(function (k) { P[9].stock[k] = 0; });
    s.set('productos', P);
    s.set('ajustes', { nombre: 'Nova Boutique', whatsapp: '527750000000', direccion: 'Calle 21 de Mayo 108, Centro, Tulancingo, Hgo.', horario: 'Lunes a sábado de 10:00 a 20:00', envioLocal: 50, envioPaq: 160, gratisDesde: 1200, mostrarAgotados: true, cupones: [{ code: 'NOVA10', pct: 10, activo: true }, { code: 'BIENVENIDA', pct: 15, activo: true }] });

    var CL = [['Mariana López', 'La Floresta'], ['Fernanda Cruz', 'Centro'], ['Daniela Ortiz', 'Jardines del Sur'], ['Karla Hernández', 'Napateco'], ['Ana Sofía Ramírez', 'Rojo Gómez'], ['Lucía Islas', 'Medias Tierras'], ['Paola Téllez', 'Las Torres'], ['Guadalupe Vargas', 'Jaltepec'], ['Ximena Aguilar', 'Vicente Guerrero'], ['Rosa María Pérez', 'Huapalcalco'], ['Itzel Mendoza', 'Centro'], ['Brenda Soto', 'Cuautepec']];
    var orders = [], folio = 1040, now = Date.now();
    for (var i = 0; i < 30; i++) {
      var c = CL[Math.floor(R() * CL.length)], items = [], n = 1 + Math.floor(R() * 3);
      for (var j = 0; j < n; j++) {
        var p = P[Math.floor(R() * P.length)];
        items.push({ pid: p.id, nombre: p.nombre, color: p.colores[Math.floor(R() * p.colores.length)], talla: p.tallas[Math.floor(R() * p.tallas.length)], cant: R() < .85 ? 1 : 2, precio: p.precio });
      }
      var age = i < 25 ? (29 - i * 1.15) * 864e5 + R() * 6 * 36e5 : (5 - (i - 25)) * 36e5 * 3 + R() * 36e5;
      var ts = now - age, ent = ['recoger', 'local', 'local', 'paqueteria'][Math.floor(R() * 4)];
      var est = i < 25 ? (R() < .1 ? 'cancelado' : 'entregado') : ['enviado', 'pagado', 'pagado', 'nuevo', 'nuevo'][i - 25];
      var o = makeOrder(++folio, { nombre: c[0], tel: '775' + String(1000000 + Math.floor(R() * 8999999)), colonia: c[1], direccion: ent === 'paqueteria' ? 'Av. Juárez 45, Pachuca, Hgo.' : (ent === 'local' ? 'Calle ' + ['Hidalgo', 'Morelos', 'Allende', 'Guerrero', 'Ocampo'][i % 5] + ' ' + (10 + i * 7) : '') }, items, ent, ['transferencia', 'efectivo', 'tarjeta'][i % 3], 0, ent === 'recoger' ? 0 : ent === 'local' ? 50 : 160, '', ts);
      o.estado = est;
      o.hist = [{ e: 'nuevo', ts: ts }];
      if (est !== 'nuevo' && est !== 'cancelado') { var k = EST.indexOf(est); for (var z = 1; z <= k; z++) o.hist.push({ e: EST[z], ts: ts + z * 5 * 36e5 }); }
      if (est === 'cancelado') o.hist.push({ e: 'cancelado', ts: ts + 36e5 });
      orders.push(o);
    }
    s.set('pedidos', orders);
    s.set('folio', folio);
    s.set('carrito', []);
    s.set('favs', ['n3', 'n14']);
    s.set('misPedidos', [orders[28].id]);
  }
  function makeOrder(folio, cliente, items, entrega, pago, desc, envio, nota, ts) {
    var sub = items.reduce(function (a, x) { return a + x.precio * x.cant; }, 0);
    return { id: 'o' + folio + DP.uid().slice(-4), folio: 'NB-' + folio, ts: ts, cliente: cliente, items: items, entrega: entrega, pago: pago, subtotal: sub, desc: desc, envio: envio, total: sub - desc + envio, nota: nota, estado: 'nuevo', hist: [{ e: 'nuevo', ts: ts }], cupon: '' };
  }

  var S = DP.store('tienda', seed);
  var prods = function () { return S.get('productos', []); };
  var cfg = function () { return S.get('ajustes', {}); };
  var orders = function () { return S.get('pedidos', []); };
  var byId = function (id) { return prods().filter(function (p) { return p.id === id; })[0]; };
  var stockOf = function (p, c, t) { return (p.stock || {})[c + '|' + t] || 0; };
  var totalStock = function (p) { return Object.keys(p.stock || {}).reduce(function (a, k) { return a + (p.colores.indexOf(k.split('|')[0]) >= 0 && p.tallas.indexOf(k.split('|')[1]) >= 0 ? p.stock[k] : 0); }, 0); };
  var lowVariants = function (p) { var o = []; p.colores.forEach(function (c) { p.tallas.forEach(function (t) { if (stockOf(p, c, t) <= 1) o.push([c, t, stockOf(p, c, t)]); }); }); return o; };
  var oferta = function (p) { return p.antes && p.antes > p.precio ? Math.round((1 - p.precio / p.antes) * 100) : 0; };
  function soldMap() { var m = {}; orders().forEach(function (o) { if (o.estado !== 'cancelado') o.items.forEach(function (i) { m[i.pid] = (m[i.pid] || 0) + i.cant; }); }); return m; }

  /* ---------- íconos propios ---------- */
  var IC = {
    bag: '<path d="M5 8h14l-1.2 12.2a1 1 0 01-1 .8H7.2a1 1 0 01-1-.8z"/><path d="M9 10V6a3 3 0 016 0v4"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.2a4.3 4.3 0 017.5 2.6C19.5 15.4 12 20 12 20z"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', truck: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
    ruler: '<path d="M3 16L16 3l5 5L8 21z"/><path d="M7 12l2 2M10 9l2 2M13 6l2 2"/>', share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    back: '<path d="M15 6l-6 6 6 6"/>', tag: '<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="7.5" r="1.4"/>', down: '<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>', up: '<path d="M12 20V8M6 13l6-6 6 6M5 4h14"/>'
  };
  function ic(n, cls) { return IC[n] ? raw('<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>') : DP.icon(n, cls); }

  /* =====================================================
     ILUSTRACIÓN DE PRENDAS (SVG generado, cambia con el color)
     ===================================================== */
  function mix(hex, to, t) {
    var a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
    var r = Math.round((a >> 16) * (1 - t) + (b >> 16) * t), g = Math.round((a >> 8 & 255) * (1 - t) + (b >> 8 & 255) * t), bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function shape(forma, f, d, l, back) {
    var o = { d: '', x: '' };
    switch (forma) {
      case 'blusa':
        o.d = 'M104 74L132 60Q150 80 168 60L196 74L250 132L226 154L202 128L204 270Q150 282 96 270L98 128L74 154L50 132Z';
        o.x = (back ? '<path d="M132 60Q150 70 168 60" fill="none" stroke="' + d + '" stroke-width="4"/>' : '<path d="M132 60L150 104L168 60Z" fill="' + d + '" opacity=".55"/>') +
          '<path d="M74 154L98 128M226 154L202 128" stroke="' + d + '" stroke-width="3" opacity=".5"/><path d="M98 132Q100 210 96 270Q108 274 120 275L118 130Z" fill="#000" opacity=".08"/>';
        break;
      case 'playera':
        o.d = 'M104 74L132 60Q150 78 168 60L196 74L238 106L218 134L202 122L204 276Q150 286 96 276L98 122L82 134L62 106Z';
        o.x = '<path d="M132 60Q150 ' + (back ? 68 : 84) + ' 168 60" fill="none" stroke="' + d + '" stroke-width="6"/><path d="M98 126Q100 210 96 276Q108 280 120 281L118 124Z" fill="#000" opacity=".08"/>';
        break;
      case 'sueter':
        o.d = 'M106 72L132 62Q150 70 168 62L194 72Q228 86 236 150L250 268L224 274L206 160L204 278Q150 290 96 278L94 160L76 274L50 268L64 150Q72 86 106 72Z';
        o.x = '<rect x="126" y="38" width="48" height="30" rx="8" fill="' + d + '"/><path d="M96 262Q150 274 204 262M50 254L76 260M224 260L250 254" stroke="' + d + '" stroke-width="6" fill="none" opacity=".7"/><path d="M94 160Q98 220 96 278Q108 283 120 284L118 120Z" fill="#000" opacity=".08"/>';
        break;
      case 'chamarra':
      case 'abrigo':
        var hem = forma === 'abrigo' ? 328 : 262, hw = forma === 'abrigo' ? 14 : 0;
        o.d = 'M106 72L132 60L150 66L168 60L194 72Q228 86 236 150L250 ' + (hem - 6) + 'L224 ' + hem + 'L206 160L' + (204 + hw) + ' ' + hem + 'L' + (96 - hw) + ' ' + hem + 'L94 160L76 ' + hem + 'L50 ' + (hem - 6) + 'L64 150Q72 86 106 72Z';
        o.x = back ? '<path d="M128 62Q150 80 172 62" fill="none" stroke="' + d + '" stroke-width="7"/><path d="M150 90V' + hem + '" stroke="' + d + '" stroke-width="2" opacity=".35"/>' :
          '<path d="M132 60L150 118L168 60L184 66L156 136H144L116 66Z" fill="' + d + '" opacity=".6"/><path d="M150 118V' + hem + '" stroke="' + d + '" stroke-width="3"/>' +
          [150, 190, 230].concat(forma === 'abrigo' ? [270] : []).map(function (y) { return '<circle cx="160" cy="' + y + '" r="5" fill="' + l + '" stroke="' + d + '" stroke-width="1.5"/>'; }).join('') +
          '<rect x="108" y="' + (hem - 80) + '" width="30" height="30" rx="4" fill="none" stroke="' + d + '" stroke-width="3"/><rect x="164" y="' + (hem - 80) + '" width="30" height="30" rx="4" fill="none" stroke="' + d + '" stroke-width="3"/>' +
          (forma === 'abrigo' ? '<rect x="94" y="186" width="112" height="14" rx="3" fill="' + d + '"/>' : '');
        o.x += '<path d="M94 160Q98 220 96 ' + hem + 'Q108 ' + (hem + 2) + ' 120 ' + (hem + 2) + 'L118 120Z" fill="#000" opacity=".08"/>';
        break;
      case 'vestido':
        o.d = 'M122 62L136 56Q150 72 164 56L178 62L186 124Q180 150 176 166L240 322Q150 340 60 322L124 166Q120 150 114 124Z';
        o.x = '<path d="M124 166Q150 174 176 166" fill="none" stroke="' + d + '" stroke-width="4"/>' + (back ? '<path d="M136 56Q150 64 164 56" fill="none" stroke="' + d + '" stroke-width="3"/>' : '<path d="M136 56Q150 86 164 56" fill="none" stroke="' + d + '" stroke-width="3"/>') +
          '<path d="M140 172L118 326M160 172L182 326M150 174V330" stroke="' + d + '" stroke-width="2" opacity=".35"/><path d="M124 166L60 322Q80 327 100 330L134 170Z" fill="#000" opacity=".08"/>';
        break;
      case 'pantalon':
      case 'palazzo':
        var w = forma === 'palazzo';
        o.d = w ? 'M100 64H200L234 330H158L150 160L142 330H66Z' : 'M100 64H200L214 330H162L150 150L138 330H86Z';
        o.x = '<rect x="98" y="44" width="104" height="22" rx="4" fill="' + d + '"/>' + (back ? '<path d="M112 92h26v24h-26zM162 92h26v24h-26z" fill="none" stroke="' + d + '" stroke-width="3"/>' : '<path d="M150 66V130" stroke="' + d + '" stroke-width="3"/><path d="M104 70Q120 96 132 70M196 70Q180 96 168 70" fill="none" stroke="' + d + '" stroke-width="3"/>') +
          '<path d="M' + (w ? 66 : 86) + ' 330L100 64L112 64L' + (w ? 92 : 104) + ' 330Z" fill="#000" opacity=".08"/>';
        break;
      case 'falda':
        o.d = 'M104 86H196L238 300Q150 318 62 300Z';
        o.x = '<rect x="102" y="66" width="96" height="22" rx="4" fill="' + d + '"/>' + [118, 134, 150, 166, 182].map(function (x) { return '<path d="M' + x + ' 88L' + (150 + (x - 150) * 1.95) + ' 308" stroke="' + d + '" stroke-width="2" opacity=".35"/>'; }).join('') + '<path d="M104 86L62 300Q74 304 88 306L118 88Z" fill="#000" opacity=".08"/>';
        break;
      case 'bolsa':
        o.d = 'M78 140H222Q236 140 236 154V270Q236 288 218 288H82Q64 288 64 270V154Q64 140 78 140Z';
        o.x = '<path d="M108 142Q108 74 150 74Q192 74 192 142" fill="none" stroke="' + d + '" stroke-width="12" stroke-linecap="round"/>' + (back ? '' : '<path d="M64 154Q64 140 78 140H222Q236 140 236 154V196Q150 230 64 196Z" fill="' + d + '" opacity=".55"/><rect x="138" y="196" width="24" height="20" rx="4" fill="#d6b25e" stroke="#9c7a2b" stroke-width="2"/>') + '<path d="M64 160V270Q64 288 82 288H96V140H78Q64 140 64 160Z" fill="#000" opacity=".08"/>';
        break;
      case 'tote':
        o.d = 'M74 130H226L238 300H62Z';
        o.x = '<path d="M112 132Q112 52 150 52Q188 52 188 132" fill="none" stroke="' + d + '" stroke-width="10"/>' + (back ? '' : '<rect x="120" y="176" width="60" height="40" rx="6" fill="' + l + '" opacity=".7"/>') + '<path d="M74 130L62 300H86L94 130Z" fill="#000" opacity=".08"/>';
        break;
    }
    return o;
  }
  var artN = 0;
  function art(p, color, view, cls) {
    var f = COLORES[color] || COLORES[p.colores[0]] || '#999', d = mix(f, '#000000', .3), l = mix(f, '#ffffff', .35);
    var bg = mix(f, '#f7f1ea', view === 'detalle' ? .9 : .84), id = 'pt' + (++artN), s = shape(p.forma, f, d, l, view === 'espalda');
    var pat = '';
    if (p.patron === 'flores') pat = '<pattern id="' + id + '" width="34" height="34" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="4" fill="' + l + '"/><circle cx="8" cy="8" r="1.6" fill="#f4d27a"/><circle cx="26" cy="24" r="3" fill="#f4c6d0"/><circle cx="20" cy="6" r="1.4" fill="' + l + '"/></pattern>';
    else if (p.patron === 'rayas') pat = '<pattern id="' + id + '" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="7" fill="' + (color === 'Blanco' || color === 'Beige' ? d : l) + '" opacity=".55"/></pattern>';
    else if (p.patron === 'tejido') pat = '<pattern id="' + id + '" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 4l7 6 7-6" fill="none" stroke="' + d + '" stroke-width="1.6" opacity=".45"/></pattern>';
    var body = '<path d="' + s.d + '" fill="' + f + '" stroke="' + d + '" stroke-opacity=".35" stroke-width="2"/>' + (pat ? '<path d="' + s.d + '" fill="url(#' + id + ')"/>' : '') + s.x;
    var g = view === 'detalle' ? '<g transform="translate(-150 -70) scale(2)">' + body + '</g>' : '<ellipse cx="150" cy="342" rx="86" ry="8" fill="#000" opacity=".07"/>' + body;
    return raw('<svg class="art ' + (cls || '') + '" viewBox="0 0 300 360" role="img" aria-label="' + DP.esc(p.nombre + ', color ' + color + (view && view !== 'frente' ? ', vista de ' + view : '')) + '">' +
      (pat ? '<defs>' + pat + '</defs>' : '') + '<rect width="300" height="360" fill="' + bg + '"/><circle cx="250" cy="44" r="70" fill="#fff" opacity=".35"/>' + g + '</svg>');
  }
  function swatch(c, small) { return h`<span class="sw ${small ? 'sw--sm' : ''}" style="--c:${COLORES[c] || '#999'}" title="${c}"></span>`; }

  /* =====================================================
     TIENDA (catálogo con filtros)
     ===================================================== */
  var F = { q: '', cat: '', tallas: [], colores: [], rango: '', orden: 'dest', fav: false, oferta: false };
  function favs() { return S.get('favs', []); }
  function filtered() {
    var q = DP.norm(F.q), r = RANGOS.filter(function (x) { return x[0] === F.rango; })[0], fv = favs(), sold = soldMap(), showOut = cfg().mostrarAgotados !== false;
    var L = prods().filter(function (p) {
      if (!p.activo) return false;
      if (!showOut && !totalStock(p)) return false;
      if (F.cat && p.cat !== F.cat) return false;
      if (F.fav && fv.indexOf(p.id) < 0) return false;
      if (F.oferta && !oferta(p)) return false;
      if (q && DP.norm(p.nombre + ' ' + p.cat + ' ' + p.desc + ' ' + p.colores.join(' ')).indexOf(q) < 0) return false;
      if (r && (p.precio < r[2] || p.precio > r[3])) return false;
      if (F.colores.length && !p.colores.some(function (c) { return F.colores.indexOf(c) >= 0; })) return false;
      if (F.tallas.length && !F.tallas.some(function (t) {
        return p.tallas.indexOf(t) >= 0 && p.colores.some(function (c) { return (!F.colores.length || F.colores.indexOf(c) >= 0) && stockOf(p, c, t) > 0; });
      })) return false;
      return true;
    });
    var cmp = {
      dest: function (a, b) { return (b.destacado - a.destacado) || (b.nuevo - a.nuevo) || (!!totalStock(b) - !!totalStock(a)); },
      nuevo: function (a, b) { return (b.nuevo - a.nuevo) || (b.alta - a.alta); },
      vendidos: function (a, b) { return (sold[b.id] || 0) - (sold[a.id] || 0); },
      asc: function (a, b) { return a.precio - b.precio; }, desc: function (a, b) { return b.precio - a.precio; }
    }[F.orden];
    return L.sort(cmp);
  }
  function filterCount() { return (F.cat ? 1 : 0) + F.tallas.length + F.colores.length + (F.rango ? 1 : 0) + (F.oferta ? 1 : 0) + (F.fav ? 1 : 0); }

  function filtersTpl() {
    var all = prods().filter(function (p) { return p.activo; });
    var cats = CATS.filter(function (c) { return all.some(function (p) { return p.cat === c; }); });
    var cols = Object.keys(COLORES).filter(function (c) { return all.some(function (p) { return p.colores.indexOf(c) >= 0; }); });
    return h`
      <fieldset class="fgroup"><legend>Categoría</legend><div class="fchips">
        ${[['', 'Todo']].concat(cats.map(function (c) { return [c, c]; })).map(function (c) { return h`<button type="button" class="chip" data-f="cat" data-v="${c[0]}" aria-pressed="${String(F.cat === c[0])}">${c[1]}</button>`; })}
      </div></fieldset>
      <fieldset class="fgroup"><legend>Talla</legend><div class="fchips">
        ${TALLAS.map(function (t) { return h`<button type="button" class="chip chip--talla" data-f="tallas" data-v="${t}" aria-pressed="${String(F.tallas.indexOf(t) >= 0)}">${t}</button>`; })}
      </div></fieldset>
      <fieldset class="fgroup"><legend>Color</legend><div class="fchips">
        ${cols.map(function (c) { return h`<button type="button" class="chip chip--color" data-f="colores" data-v="${c}" aria-pressed="${String(F.colores.indexOf(c) >= 0)}">${swatch(c, true)}${c}</button>`; })}
      </div></fieldset>
      <fieldset class="fgroup"><legend>Precio</legend><div class="fchips">
        ${RANGOS.map(function (r) { return h`<button type="button" class="chip" data-f="rango" data-v="${r[0]}" aria-pressed="${String(F.rango === r[0])}">${r[1]}</button>`; })}
      </div></fieldset>
      <fieldset class="fgroup"><legend>Mostrar solo</legend><div class="fchips">
        <button type="button" class="chip" data-f="oferta" aria-pressed="${String(F.oferta)}">En oferta</button>
        <button type="button" class="chip" data-f="fav" aria-pressed="${String(F.fav)}">${ic('heart')} Mis favoritos (${favs().length})</button>
      </div></fieldset>`;
  }
  function applyFilter(btn) {
    var k = btn.dataset.f, v = btn.dataset.v;
    if (k === 'cat' || k === 'rango') F[k] = F[k] === v && v ? '' : v;
    else if (k === 'oferta' || k === 'fav') F[k] = !F[k];
    else { var i = F[k].indexOf(v); if (i >= 0) F[k].splice(i, 1); else F[k].push(v); }
  }
  function keepFocus(root, fn) {
    var a = document.activeElement, key = a && root.contains(a) && a.dataset.f ? '[data-f="' + a.dataset.f + '"]' + (a.dataset.v != null ? '[data-v="' + a.dataset.v + '"]' : '') : null;
    fn();
    if (key) { var b = root.querySelector(key); if (b) b.focus(); }
  }
  function renderFilters() {
    var box = $('.js-filters');
    keepFocus(box, function () { DP.html(box, filtersTpl()); });
    var n = filterCount(), fb = $('.js-fbtn-n'); fb.textContent = n ? n : ''; fb.hidden = !n;
  }
  function productCard(p, sold) {
    var stock = totalStock(p), off = oferta(p), fav = favs().indexOf(p.id) >= 0, c0 = p.colores.filter(function (c) { return F.colores.indexOf(c) >= 0; })[0] || p.colores[0];
    var tag = !stock ? h`<span class="ptag ptag--out">Agotado</span>` : off ? h`<span class="ptag ptag--off">−${off}%</span>` : p.nuevo ? h`<span class="ptag">Nuevo</span>` : '';
    return h`<article class="pcard ${stock ? '' : 'is-out'}">
      <a class="pcard__img" href="#producto/${p.id}" tabindex="-1" aria-hidden="true">${art(p, c0, 'frente')}</a>${tag}
      <button type="button" class="fav" data-fav="${p.id}" aria-pressed="${String(fav)}" aria-label="${fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}: ${p.nombre}">${ic('heart')}</button>
      <div class="pcard__body">
        <h3><a href="#producto/${p.id}">${p.nombre}</a></h3>
        <p class="price"><b class="num">${DP.money(p.precio)}</b>${off ? h` <s class="num">${DP.money(p.antes)}</s>` : ''}</p>
        <p class="pcard__meta"><span class="sws" aria-label="Colores: ${p.colores.join(', ')}">${p.colores.map(function (c) { return swatch(c, true); })}</span>${stock && stock <= 4 ? h`<span class="low">Últimas piezas</span>` : ''}</p>
      </div></article>`;
  }
  function renderShop() {
    renderFilters();
    var L = filtered(), sold = soldMap();
    $('.js-count').textContent = L.length + (L.length === 1 ? ' prenda' : ' prendas');
    var act = [];
    if (F.cat) act.push(['cat', F.cat, F.cat]);
    F.tallas.forEach(function (t) { act.push(['tallas', t, 'Talla ' + t]); });
    F.colores.forEach(function (c) { act.push(['colores', c, c]); });
    if (F.rango) act.push(['rango', F.rango, RANGOS.filter(function (r) { return r[0] === F.rango; })[0][1]]);
    if (F.oferta) act.push(['oferta', '', 'En oferta']);
    if (F.fav) act.push(['fav', '', 'Favoritos']);
    DP.html($('.js-active'), act.length ? h`${act.map(function (a) { return h`<button type="button" class="achip" data-f="${a[0]}" data-v="${a[1]}" aria-label="Quitar filtro ${a[2]}">${a[2]} ${DP.icon('x')}</button>`; })}<button type="button" class="b b--ghost b--sm js-clear">Limpiar todo</button>` : '');
    DP.html($('.js-grid'), L.length ? h`${L.map(function (p) { return productCard(p, sold); })}` :
      h`<div class="empty empty--wide">${ic(F.fav ? 'heart' : 'search')}<p>${F.fav && !favs().length ? 'Aún no guardas favoritos. Toca el corazón de una prenda para verla aquí.' : 'No hay prendas con esos filtros.'}</p><button type="button" class="b js-clear">Ver todo el catálogo</button></div>`);
  }
  function toggleFav(id) {
    var on;
    S.update('favs', function (f) { var i = f.indexOf(id); on = i < 0; if (on) f.push(id); else f.splice(i, 1); return f; }, []);
    DP.toast(on ? 'Guardado en favoritos' : 'Quitado de favoritos');
  }
  function openFiltersSheet() {
    var body = document.createElement('div'); body.className = 'filters filters--sheet';
    function draw() { keepFocus(body, function () { DP.html(body, filtersTpl()); }); }
    draw();
    body.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; applyFilter(b); draw(); renderShop(); });
    DP.modal({ title: 'Filtrar prendas', body: body, actions: [{ label: 'Limpiar', value: function () { clearFilters(); draw(); return false; } }, { label: 'Ver resultados', kind: 'pri', value: true }] });
  }
  function clearFilters() { F.cat = ''; F.tallas = []; F.colores = []; F.rango = ''; F.oferta = false; F.fav = false; F.q = ''; $('.js-q').value = ''; renderShop(); }

  /* =====================================================
     FICHA DE PRODUCTO
     ===================================================== */
  var D = { id: null, color: null, talla: null, cant: 1, view: 'frente' };
  function renderDetail() {
    var id = location.hash.split('/')[1], p = byId(id), box = $('.js-detail');
    if (!p || !p.activo) { DP.html(box, h`<div class="empty">${ic('tag')}<p>Esta prenda ya no está disponible.</p><a class="b" href="#tienda">Volver a la tienda</a></div>`); return; }
    if (D.id !== id) { D = { id: id, color: p.colores.filter(function (c) { return p.tallas.some(function (t) { return stockOf(p, c, t) > 0; }); })[0] || p.colores[0], talla: p.tallas.length === 1 ? p.tallas[0] : null, cant: 1, view: 'frente' }; }
    if (p.colores.indexOf(D.color) < 0) D.color = p.colores[0];
    var st = D.talla ? stockOf(p, D.color, D.talla) : 0;
    if (D.talla && !st) D.talla = p.tallas.length === 1 ? D.talla : null;
    if (D.cant > Math.max(1, st)) D.cant = Math.max(1, st);
    var off = oferta(p), fav = favs().indexOf(p.id) >= 0, totalSt = totalStock(p);
    var rel = prods().filter(function (x) { return x.activo && x.id !== p.id && x.cat === p.cat; }).concat(prods().filter(function (x) { return x.activo && x.id !== p.id && x.cat !== p.cat && x.destacado; })).slice(0, 4);
    document.title = p.nombre + ' · ' + cfg().nombre + ' | Demo DigiPyme';
    keepFocus(box, function () {
      DP.html(box, h`
      <nav class="crumbs" aria-label="Ruta"><a href="#tienda">${ic('back')} Tienda</a><span aria-hidden="true">/</span><span>${p.cat}</span></nav>
      <div class="pd">
        <div class="pd__gallery">
          <div class="pd__main">${art(p, D.color, D.view)}${off ? h`<span class="ptag ptag--off">−${off}%</span>` : p.nuevo ? h`<span class="ptag">Nuevo</span>` : ''}</div>
          <div class="pd__thumbs" role="group" aria-label="Vistas de la prenda">
            ${['frente', 'espalda', 'detalle'].map(function (v) { return h`<button type="button" class="thumb" data-f="view" data-v="${v}" aria-pressed="${String(D.view === v)}" aria-label="Ver ${v}">${art(p, D.color, v)}</button>`; })}
          </div>
        </div>
        <div class="pd__info">
          <p class="pd__cat">${p.cat}${p.nuevo ? ' · Nueva colección' : ''}</p>
          <h1>${p.nombre}</h1>
          <p class="price price--lg"><b class="num">${DP.money(p.precio)}</b>${off ? h` <s class="num">${DP.money(p.antes)}</s> <span class="badge badge--bad">Ahorras ${DP.money(p.antes - p.precio)}</span>` : ''}</p>
          <p class="pd__desc">${p.desc}</p>

          <fieldset class="opts"><legend>Color: <b>${D.color}</b></legend>
            <div class="row">${p.colores.map(function (c) {
              var has = p.tallas.some(function (t) { return stockOf(p, c, t) > 0; });
              return h`<button type="button" class="swb ${has ? '' : 'is-out'}" data-f="color" data-v="${c}" aria-pressed="${String(D.color === c)}" aria-label="${c}${has ? '' : ' (agotado)'}">${swatch(c)}</button>`;
            })}</div>
          </fieldset>
          <fieldset class="opts"><legend class="row row--between" style="width:100%"><span>Talla${D.talla ? h`: <b>${D.talla}</b>` : ''}</span>${p.tallas[0] !== 'Única' ? h`<button type="button" class="linkb js-guide">${ic('ruler')} Guía de tallas</button>` : ''}</legend>
            <div class="row">${p.tallas.map(function (t) {
              var n = stockOf(p, D.color, t);
              return h`<button type="button" class="tb" data-f="talla" data-v="${t}" aria-pressed="${String(D.talla === t)}" ${n ? '' : raw('disabled')} aria-label="Talla ${t}${n ? '' : ', agotada en ' + D.color}">${t}</button>`;
            })}</div>
            <p class="stock-note js-stock-note" aria-live="polite">${!totalSt ? 'Agotada por ahora. Escríbenos y te avisamos cuando llegue.' : !D.talla ? 'Elige tu talla para ver cuántas quedan.' : st <= 2 ? '¡Quedan ' + st + ' en ' + D.color + ' talla ' + D.talla + '!' : 'Disponible: ' + st + ' piezas.'}</p>
          </fieldset>

          <div class="pd__buy">
            <div class="stepper" role="group" aria-label="Cantidad"><button type="button" data-f="menos" aria-label="Una menos">${DP.icon('minus')}</button><output aria-live="polite">${D.cant}</output><button type="button" data-f="mas" aria-label="Una más">${DP.icon('plus')}</button></div>
            <button type="button" class="b b--pri b--lg js-add" ${totalSt ? '' : raw('disabled')}>${ic('bag')} Agregar a mi bolsa</button>
            <button type="button" class="b b--icon fav fav--inline" data-fav="${p.id}" aria-pressed="${String(fav)}" aria-label="${fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}">${ic('heart')}</button>
          </div>
          <div class="row">
            <a class="b b--wa" target="_blank" rel="noopener" href="${DP.wa(cfg().whatsapp, 'Hola ' + cfg().nombre + ', me interesa: ' + p.nombre + ' (' + D.color + (D.talla ? ', talla ' + D.talla : '') + ') de ' + DP.money(p.precio) + '. ¿Me la apartan?')}">${DP.icon('wa')} ${totalSt ? 'Apartar por WhatsApp' : 'Avísame cuando llegue'}</a>
            <a class="b" target="_blank" rel="noopener" href="${DP.wa('', 'Mira esta prenda de ' + cfg().nombre + ': ' + p.nombre + ' por ' + DP.money(p.precio) + ' ' + location.href)}">${ic('share')} Compartir</a>
          </div>
          <ul class="pd__perks">
            <li>${ic('truck')} Envío en Tulancingo ${DP.money(cfg().envioLocal)} · gratis desde ${DP.money(cfg().gratisDesde)}</li>
            <li>${DP.icon('home')} Recoge gratis en tienda: ${cfg().direccion}</li>
            <li>${DP.icon('check')} Cambios de talla en 7 días con tu nota</li>
          </ul>
          <details class="pd__more"><summary>Material y cuidados</summary><p><b>Material:</b> ${p.material || '—'}</p><p><b>Cuidado:</b> ${p.cuidado || '—'}</p></details>
        </div>
      </div>
      ${rel.length ? h`<h2 class="sec-title">También te puede gustar</h2><div class="pgrid pgrid--4">${rel.map(function (x) { return productCard(x); })}</div>` : ''}`);
    });
  }
  function sizeGuide() {
    DP.modal({ title: 'Guía de tallas', body: h`<p class="muted">Medidas del cuerpo en centímetros. Si estás entre dos tallas, elige la mayor.</p>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Talla</th><th class="r">Busto</th><th class="r">Cintura</th><th class="r">Cadera</th></tr></thead><tbody>
      ${[['CH', '82–86', '64–68', '90–94'], ['M', '87–91', '69–73', '95–99'], ['G', '92–97', '74–79', '100–105'], ['XG', '98–104', '80–86', '106–112']].map(function (r) { return h`<tr><td><b>${r[0]}</b></td><td class="r">${r[1]}</td><td class="r">${r[2]}</td><td class="r">${r[3]}</td></tr>`; })}
      </tbody></table></div><p class="small muted" style="margin-top:12px">¿Dudas? Escríbenos por WhatsApp y te ayudamos a elegir.</p>`, actions: [{ label: 'Entendido', kind: 'pri', value: true }] });
  }
  function addToCart() {
    var p = byId(D.id); if (!p) return;
    if (!D.talla) { DP.toast('Elige tu talla primero', 'bad'); var b = $('.js-detail .tb:not([disabled])'); if (b) b.focus(); return; }
    var st = stockOf(p, D.color, D.talla), cart = S.get('carrito', []);
    var line = cart.filter(function (l) { return l.pid === p.id && l.color === D.color && l.talla === D.talla; })[0];
    var already = line ? line.cant : 0;
    if (already + D.cant > st) { DP.toast(already ? 'Ya tienes ' + already + ' en tu bolsa; solo quedan ' + st : 'Solo quedan ' + st, 'bad'); return; }
    if (line) line.cant += D.cant; else cart.push({ pid: p.id, color: D.color, talla: D.talla, cant: D.cant });
    S.set('carrito', cart);
    DP.toast('Agregado a tu bolsa: ' + p.nombre + ' (' + D.talla + ')', 'ok');
    D.cant = 1; renderDetail();
  }

  /* =====================================================
     BOLSA (carrito) Y PEDIDO
     ===================================================== */
  function cartLines() {
    return S.get('carrito', []).map(function (l) { var p = byId(l.pid); return p && p.activo ? { l: l, p: p, st: stockOf(p, l.color, l.talla) } : null; }).filter(Boolean);
  }
  var cupon = null; // {code, pct}
  function totals(entrega) {
    var a = cfg(), L = cartLines(), sub = L.reduce(function (s, x) { return s + x.p.precio * x.l.cant; }, 0);
    var desc = cupon ? Math.round(sub * cupon.pct / 100) : 0, net = sub - desc;
    var envio = entrega === 'local' ? (net >= a.gratisDesde ? 0 : a.envioLocal) : entrega === 'paqueteria' ? a.envioPaq : 0;
    return { sub: sub, desc: desc, envio: envio, total: net + envio, n: L.reduce(function (s, x) { return s + x.l.cant; }, 0), falta: Math.max(0, a.gratisDesde - net) };
  }
  function entregaSel() { var r = $('.js-checkout [name="entrega"]:checked'); return r ? r.value : 'recoger'; }
  function renderCart() {
    var L = cartLines(), t = totals(entregaSel()), empty = !L.length;
    $('.js-cart-wrap').hidden = empty; $('.js-cart-empty').hidden = !empty;
    $('.js-cart-n-title').textContent = t.n ? '(' + t.n + (t.n === 1 ? ' pieza)' : ' piezas)') : '';
    if (empty) return;
    DP.html($('.js-lines'), h`${L.map(function (x, i) {
      var over = x.l.cant > x.st;
      return h`<article class="line ${over ? 'is-over' : ''}">
        <a class="line__img" href="#producto/${x.p.id}" tabindex="-1" aria-hidden="true">${art(x.p, x.l.color, 'frente')}</a>
        <div class="line__info"><h3><a href="#producto/${x.p.id}">${x.p.nombre}</a></h3>
          <p class="muted small">${swatch(x.l.color, true)} ${x.l.color} · Talla ${x.l.talla}</p>
          ${over ? h`<p class="small bad">${x.st ? 'Solo quedan ' + x.st + '. Ajusta la cantidad.' : 'Se agotó esta talla. Quítala de tu bolsa.'}</p>` : ''}
          <div class="row"><div class="stepper stepper--sm" role="group" aria-label="Cantidad de ${x.p.nombre}"><button type="button" data-line="${i}" data-d="-1" aria-label="Una menos">${DP.icon('minus')}</button><output>${x.l.cant}</output><button type="button" data-line="${i}" data-d="1" aria-label="Una más" ${x.l.cant >= x.st ? raw('disabled') : ''}>${DP.icon('plus')}</button></div>
          <button type="button" class="b b--ghost b--sm b--bad" data-rm="${i}">${DP.icon('trash')} Quitar</button></div>
        </div>
        <b class="num line__price">${DP.money(x.p.precio * x.l.cant)}</b>
      </article>`;
    })}`);
    var a = cfg(), ent = entregaSel();
    DP.html($('.js-sum'), h`
      <div class="sumrow"><span>Subtotal</span><b class="num">${DP.money(t.sub)}</b></div>
      ${t.desc ? h`<div class="sumrow ok"><span>Cupón ${cupon.code} (−${cupon.pct}%)</span><b class="num">−${DP.money(t.desc)}</b></div>` : ''}
      <div class="sumrow"><span>${ENTREGAS[ent]}</span><b class="num">${t.envio ? DP.money(t.envio) : 'Gratis'}</b></div>
      ${ent === 'local' && t.falta > 0 ? h`<p class="freebar"><span style="--p:${Math.min(100, Math.round((1 - t.falta / a.gratisDesde) * 100))}%"></span>Te faltan <b>${DP.money(t.falta)}</b> para envío gratis</p>` : ''}
      <div class="sumrow sumrow--total"><span>Total</span><b class="num">${DP.money(t.total)}</b></div>`);
    $('.js-ship-local').textContent = DP.money(a.envioLocal) + ' · gratis desde ' + DP.money(a.gratisDesde);
    $('.js-ship-paq').textContent = DP.money(a.envioPaq) + ' · 3 a 5 días';
    $('.js-ship-rec').textContent = 'Gratis · ' + a.direccion;
    $('.js-addr').hidden = ent === 'recoger';
    $$('.js-addr [name]').forEach(function (el) { el.required = ent !== 'recoger'; });
    $('.js-cup-state').textContent = cupon ? 'Cupón ' + cupon.code + ' aplicado' : '';
  }
  function applyCoupon() {
    var code = $('.js-cup').value.trim().toUpperCase();
    if (!code) { cupon = null; renderCart(); return; }
    var c = (cfg().cupones || []).filter(function (x) { return x.activo && x.code.toUpperCase() === code; })[0];
    if (!c) { DP.toast('Ese cupón no existe o ya no está vigente', 'bad'); return; }
    cupon = { code: c.code, pct: c.pct }; DP.toast('Cupón aplicado: −' + c.pct + '%', 'ok'); renderCart();
  }
  function waOrderText(o) {
    var a = cfg();
    return 'Hola ' + a.nombre + ', acabo de hacer el pedido ' + o.folio + ':\n' + o.items.map(function (i) { return '• ' + i.cant + ' × ' + i.nombre + ' (' + i.color + ', ' + i.talla + ') ' + DP.money(i.precio * i.cant); }).join('\n') +
      (o.desc ? '\nDescuento ' + o.cupon + ': −' + DP.money(o.desc) : '') + '\n' + ENTREGAS[o.entrega] + ': ' + (o.envio ? DP.money(o.envio) : 'gratis') + '\nTotal: ' + DP.money(o.total) + '\nPago: ' + PAGOS[o.pago] +
      '\nA nombre de: ' + o.cliente.nombre + (o.entrega !== 'recoger' ? '\nDirección: ' + o.cliente.direccion + ', ' + o.cliente.colonia : '') + (o.nota ? '\nNota: ' + o.nota : '');
  }
  function checkout(e) {
    e.preventDefault();
    var form = $('.js-checkout'), d = DP.formData(form), L = cartLines();
    d.entrega = entregaSel();
    if (!L.length) return;
    var tel = d.tel.replace(/\D/g, '');
    var bad = !d.nombre ? ['nombre', 'Escribe tu nombre'] : tel.length !== 10 ? ['tel', 'El WhatsApp debe tener 10 dígitos'] : d.entrega !== 'recoger' && !d.direccion ? ['direccion', 'Escribe la dirección de entrega'] : d.entrega === 'local' && !d.colonia ? ['colonia', 'Elige tu colonia'] : null;
    if (bad) { DP.toast(bad[1], 'bad'); var el = form.querySelector('[name="' + bad[0] + '"]'); el.setAttribute('aria-invalid', 'true'); el.focus(); return; }
    var over = L.filter(function (x) { return x.l.cant > x.st; });
    if (over.length) { DP.toast('Algunas piezas ya no tienen existencia. Revisa tu bolsa.', 'bad'); renderCart(); return; }
    var t = totals(d.entrega), folio = S.update('folio', function (f) { return f + 1; }, 1040);
    var o = makeOrder(folio, { nombre: d.nombre, tel: tel, colonia: d.entrega === 'recoger' ? '' : d.colonia, direccion: d.entrega === 'recoger' ? '' : d.direccion },
      L.map(function (x) { return { pid: x.p.id, nombre: x.p.nombre, color: x.l.color, talla: x.l.talla, cant: x.l.cant, precio: x.p.precio }; }), d.entrega, d.pago, t.desc, t.envio, d.nota, Date.now());
    o.cupon = cupon ? cupon.code : '';
    // descuenta existencias
    S.update('productos', function (P) { o.items.forEach(function (i) { var p = P.filter(function (x) { return x.id === i.pid; })[0]; if (p) p.stock[i.color + '|' + i.talla] = Math.max(0, stockOf(p, i.color, i.talla) - i.cant); }); return P; }, []);
    S.update('pedidos', function (O) { O.push(o); return O; }, []);
    S.update('misPedidos', function (m) { m.push(o.id); return m; }, []);
    try { localStorage.setItem('dp:tienda:yo', JSON.stringify({ nombre: d.nombre, tel: tel, colonia: d.colonia, direccion: d.direccion })); } catch (er) {}
    S.set('carrito', []); cupon = null; $('.js-cup').value = '';
    DP.modal({ title: '¡Pedido recibido!', body: h`<div class="done">${DP.icon('check')}<p>Tu folio es <b>${o.folio}</b> por <b>${DP.money(o.total)}</b>.</p>
      <p class="muted">Envíanos el pedido por WhatsApp para confirmarlo${o.pago === 'transferencia' ? ' y te pasamos los datos para la transferencia' : ''}. Puedes ver su avance en “Mis compras”.</p>
      <a class="b b--wa b--block" target="_blank" rel="noopener" href="${DP.wa(cfg().whatsapp, waOrderText(o))}">${DP.icon('wa')} Enviar pedido por WhatsApp</a></div>`,
      actions: [{ label: 'Seguir comprando', value: 'tienda' }, { label: 'Ver mis compras', kind: 'pri', value: 'compras' }] }).then(function (v) { location.hash = v === 'compras' ? '#compras' : '#tienda'; });
  }
  function prefillCheckout() {
    var me; try { me = JSON.parse(localStorage.getItem('dp:tienda:yo') || 'null'); } catch (e) { me = null; }
    if (!me) return; var f = $('.js-checkout');
    ['nombre', 'tel', 'colonia', 'direccion'].forEach(function (k) { var el = f.querySelector('[name="' + k + '"]'); if (el && !el.value && me[k]) el.value = me[k]; });
  }

  /* =====================================================
     MIS COMPRAS (seguimiento) Y FAVORITOS
     ===================================================== */
  function timeline(o) {
    if (o.estado === 'cancelado') return h`<p class="badge badge--bad">Pedido cancelado</p>`;
    var k = EST.indexOf(o.estado);
    return h`<ol class="tl">${EST.map(function (e, i) {
      var hit = o.hist.filter(function (x) { return x.e === e; })[0];
      return h`<li class="${i <= k ? 'is-done' : ''} ${i === k ? 'is-now' : ''}"><span>${estTxt(e, o.entrega)}</span>${hit ? h`<small>${DP.date(hit.ts, { day: 'numeric', month: 'short' })} ${DP.time(hit.ts)}</small>` : ''}</li>`;
    })}</ol>`;
  }
  function renderMine() {
    var mine = S.get('misPedidos', []), O = orders().filter(function (o) { return mine.indexOf(o.id) >= 0; }).sort(function (a, b) { return b.ts - a.ts; });
    DP.html($('.js-mine'), O.length ? h`${O.map(function (o) {
      return h`<article class="card order">
        <div class="row row--between"><div><h2 class="order__title">Pedido ${o.folio}</h2><p class="muted small">${DP.date(o.ts)} · ${ENTREGAS[o.entrega]} · ${PAGOS[o.pago]}</p></div><b class="num order__total">${DP.money(o.total)}</b></div>
        ${timeline(o)}
        <ul class="order__items">${o.items.map(function (i) { var p = byId(i.pid); return h`<li>${p ? art(p, i.color, 'frente', 'mini') : ''}<span>${i.cant} × ${i.nombre}<small class="muted">${i.color} · ${i.talla}</small></span><b class="num">${DP.money(i.precio * i.cant)}</b></li>`; })}</ul>
        <div class="row"><a class="b b--wa b--sm" target="_blank" rel="noopener" href="${DP.wa(cfg().whatsapp, 'Hola, quiero saber cómo va mi pedido ' + o.folio + '.')}">${DP.icon('wa')} Preguntar por mi pedido</a>
        ${o.estado === 'nuevo' ? h`<button type="button" class="b b--sm b--bad" data-cancel="${o.id}">Cancelar pedido</button>` : ''}
        ${o.estado === 'entregado' ? h`<button type="button" class="b b--sm" data-again="${o.id}">Volver a pedir</button>` : ''}</div>
      </article>`;
    })}` : h`<div class="empty">${ic('bag')}<p>Aquí verás tus pedidos y en qué va cada uno.</p><a class="b b--pri" href="#tienda">Ir a la tienda</a></div>`);
    var fv = favs().map(byId).filter(function (p) { return p && p.activo; });
    $('.js-favn').textContent = fv.length ? '(' + fv.length + ')' : '';
    DP.html($('.js-favs'), fv.length ? h`${fv.map(function (p) { return productCard(p); })}` : h`<div class="empty empty--wide">${ic('heart')}<p>Toca el corazón de una prenda para guardarla aquí.</p></div>`);
  }
  function cancelOrder(id, byShop) {
    var o = orders().filter(function (x) { return x.id === id; })[0]; if (!o) return Promise.resolve(false);
    return DP.confirm('¿Cancelar el pedido ' + o.folio + '? Las piezas regresan al inventario.', 'Cancelar pedido').then(function (ok) {
      if (!ok) return false;
      setState(id, 'cancelado');
      DP.toast('Pedido ' + o.folio + ' cancelado', 'ok');
      return true;
    });
  }
  function setState(id, est) {
    var restore = null;
    S.update('pedidos', function (O) { O.forEach(function (o) { if (o.id === id && o.estado !== est) { if (est === 'cancelado' && o.estado !== 'cancelado') restore = o.items; o.estado = est; o.hist.push({ e: est, ts: Date.now() }); } }); return O; }, []);
    if (restore) S.update('productos', function (P) { restore.forEach(function (i) { var p = P.filter(function (x) { return x.id === i.pid; })[0]; if (p) p.stock[i.color + '|' + i.talla] = stockOf(p, i.color, i.talla) + i.cant; }); return P; }, []);
  }
  function buyAgain(id) {
    var o = orders().filter(function (x) { return x.id === id; })[0], added = 0;
    S.update('carrito', function (c) { o.items.forEach(function (i) { var p = byId(i.pid); if (p && p.activo && stockOf(p, i.color, i.talla) >= i.cant) { c.push({ pid: i.pid, color: i.color, talla: i.talla, cant: i.cant }); added++; } }); return c; }, []);
    DP.toast(added ? 'Listo, lo pusimos en tu bolsa' : 'Esas piezas ya no tienen existencia', added ? 'ok' : 'bad');
    if (added) location.hash = '#bolsa';
  }

  /* =====================================================
     PANEL DE LA TIENDA
     ===================================================== */
  var ptab = 'resumen', period = 7, ofilter = 'activos', oq = '', iq = '', icat = '', ilow = false;
  function showPTab(t, fresh) {
    ptab = t;
    $$('.js-pseg [data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === t)); });
    $$('[data-ptab]').forEach(function (p) { p.hidden = p.dataset.ptab !== t; });
    ({ resumen: renderSummary, pedidos: renderOrders, inventario: renderInventory, ajustes: renderSettings })[t](fresh);
  }
  function renderPanelBadge() {
    var n = orders().filter(function (o) { return o.estado === 'nuevo'; }).length, b = $('.js-pcount');
    b.textContent = n; b.hidden = !n;
    var bn = $('.js-bag-n'), c = S.get('carrito', []).reduce(function (a, l) { return a + l.cant; }, 0); bn.textContent = c; bn.hidden = !c;
  }
  function renderSummary() {
    var from = Date.now() - period * 864e5, O = orders().filter(function (o) { return o.ts >= from && o.estado !== 'cancelado'; });
    var total = O.reduce(function (a, o) { return a + o.total; }, 0), pzs = O.reduce(function (a, o) { return a + o.items.reduce(function (s, i) { return s + i.cant; }, 0); }, 0);
    var pend = orders().filter(function (o) { return o.estado === 'nuevo' || o.estado === 'pagado'; }), canc = orders().filter(function (o) { return o.ts >= from && o.estado === 'cancelado'; }).length;
    var low = prods().filter(function (p) { return p.activo && lowVariants(p).length; });
    DP.html($('.js-kpis'), h`
      <div class="kpi"><div class="kpi__label">Ventas (${period === 1 ? 'hoy' : period + ' días'})</div><div class="kpi__value">${DP.money(total)}</div><div class="kpi__hint">${O.length} pedidos · ${canc} cancelados</div></div>
      <div class="kpi"><div class="kpi__label">Ticket promedio</div><div class="kpi__value">${DP.money(O.length ? total / O.length : 0)}</div><div class="kpi__hint">${pzs} piezas vendidas</div></div>
      <div class="kpi kpi--alert"><div class="kpi__label">Por atender</div><div class="kpi__value">${pend.length}</div><div class="kpi__hint"><a href="#panel/pedidos" class="js-goto" data-tab="pedidos">Ver pedidos →</a></div></div>
      <div class="kpi"><div class="kpi__label">Prendas por surtir</div><div class="kpi__value">${low.length}</div><div class="kpi__hint"><a href="#panel/inventario" class="js-goto" data-tab="inventario" data-low="1">Ver inventario →</a></div></div>`);
    var m = {}; O.forEach(function (o) { o.items.forEach(function (i) { m[i.nombre] = (m[i.nombre] || 0) + i.cant; }); });
    var top = Object.keys(m).map(function (k) { return [k, m[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6), max = top.length ? top[0][1] : 1;
    DP.html($('.js-top'), top.length ? h`${top.map(function (t) { return h`<div class="bar"><span class="bar__name">${t[0]}</span><span class="bar__track"><span class="bar__fill" style="width:${Math.round(t[1] / max * 100)}%"></span></span><b class="num">${t[1]}</b></div>`; })}` : h`<p class="muted">Sin ventas en este periodo.</p>`);
    var days = Math.max(7, Math.min(period, 14)), cols = [];
    for (var i = days - 1; i >= 0; i--) {
      var k = DP.dayKey(Date.now() - i * 864e5), v = orders().filter(function (o) { return o.estado !== 'cancelado' && DP.dayKey(o.ts) === k; }).reduce(function (a, o) { return a + o.total; }, 0);
      cols.push([k, v]);
    }
    var mx = Math.max.apply(null, cols.map(function (c) { return c[1]; }).concat([1]));
    DP.html($('.js-days'), h`${cols.map(function (c) { var d = new Date(c[0] + 'T12:00'); return h`<div class="cols__c" title="${DP.date(d)}: ${DP.money(c[1])}"><div class="cols__b" style="height:${Math.round(c[1] / mx * 100)}%"></div><span>${d.getDate()}</span></div>`; })}`);
    var byCh = {}; O.forEach(function (o) { byCh[o.entrega] = (byCh[o.entrega] || 0) + 1; });
    DP.html($('.js-chan'), h`${Object.keys(ENTREGAS).map(function (k) { var n = byCh[k] || 0; return h`<div class="bar"><span class="bar__name">${ENTREGAS[k]}</span><span class="bar__track"><span class="bar__fill" style="width:${O.length ? Math.round(n / O.length * 100) : 0}%"></span></span><b class="num">${n}</b></div>`; })}`);
    DP.html($('.js-lowlist'), low.length ? h`<ul class="lowlist">${low.slice(0, 6).map(function (p) { var v = lowVariants(p); return h`<li><button type="button" class="linkb" data-edit="${p.id}">${p.nombre}</button><span class="muted small">${v.slice(0, 3).map(function (x) { return x[0] + ' ' + x[1] + ': ' + x[2]; }).join(' · ')}${v.length > 3 ? ' · +' + (v.length - 3) : ''}</span></li>`; })}</ul>` : h`<p class="muted">Todo con buena existencia.</p>`);
  }
  function orderMatches(o) {
    if (ofilter === 'activos' && !(o.estado === 'nuevo' || o.estado === 'pagado' || o.estado === 'enviado')) return false;
    if (ofilter !== 'activos' && ofilter !== 'todos' && o.estado !== ofilter) return false;
    var q = DP.norm(oq); return !q || DP.norm(o.folio + ' ' + o.cliente.nombre + ' ' + o.cliente.tel + ' ' + o.cliente.colonia).indexOf(q) >= 0;
  }
  function renderOrders() {
    var all = orders(), cnt = function (e) { return all.filter(function (o) { return e === 'todos' || (e === 'activos' ? ['nuevo', 'pagado', 'enviado'].indexOf(o.estado) >= 0 : o.estado === e); }).length; };
    var F2 = [['activos', 'Por atender'], ['nuevo', 'Nuevos'], ['pagado', 'Pagados'], ['enviado', 'Enviados'], ['entregado', 'Entregados'], ['cancelado', 'Cancelados'], ['todos', 'Todos']];
    var box = $('.js-ofilter');
    keepFocus(box, function () { DP.html(box, h`${F2.map(function (f) { return h`<button type="button" class="chip" data-f="of" data-v="${f[0]}" aria-pressed="${String(ofilter === f[0])}">${f[1]} <b>${cnt(f[0])}</b></button>`; })}`); });
    var L = all.filter(orderMatches).sort(function (a, b) { return b.ts - a.ts; });
    DP.html($('.js-olist'), L.length ? h`${L.map(function (o) {
      var n = o.items.reduce(function (a, i) { return a + i.cant; }, 0);
      return h`<tr class="${o.estado === 'nuevo' ? 'is-new' : ''}"><td data-l="Folio"><button type="button" class="linkb" data-open="${o.id}"><b>${o.folio}</b></button></td><td data-l="Fecha">${DP.date(o.ts, { day: 'numeric', month: 'short' })} ${DP.time(o.ts)}</td>
        <td data-l="Cliente">${o.cliente.nombre}<br><small class="muted">${o.cliente.colonia || 'Recoge en tienda'}</small></td><td data-l="Entrega">${ENTREGAS[o.entrega]}</td><td data-l="Piezas" class="r">${n}</td>
        <td data-l="Estado"><span class="badge ${EST_BADGE[o.estado]}">${estTxt(o.estado, o.entrega)}</span></td><td class="r num" data-l="Total"><b>${DP.money(o.total)}</b></td>
        <td><button type="button" class="b b--sm" data-open="${o.id}">Ver</button></td></tr>`;
    })}` : h`<tr><td colspan="8"><div class="empty">${DP.icon('box')}<p>${oq ? 'Sin pedidos que coincidan con “' + oq + '”.' : 'No hay pedidos en este estado.'}</p></div></td></tr>`);
  }
  function waClientText(o, est) {
    var n = o.cliente.nombre.split(' ')[0], a = cfg();
    return {
      nuevo: 'Hola ' + n + ', recibimos tu pedido ' + o.folio + ' por ' + DP.money(o.total) + '. ' + (o.pago === 'transferencia' ? 'Para confirmarlo, te paso los datos de transferencia: BBVA · CLABE 0121 8000 1234 5678 90 · a nombre de ' + a.nombre + '.' : 'En un momento lo confirmamos.'),
      pagado: 'Hola ' + n + ', ¡gracias! Ya quedó pagado tu pedido ' + o.folio + '. Lo estamos preparando con mucho cuidado.',
      enviado: o.entrega === 'recoger' ? 'Hola ' + n + ', tu pedido ' + o.folio + ' ya está listo para recoger en ' + a.direccion + ' (' + a.horario + ').' : 'Hola ' + n + ', tu pedido ' + o.folio + ' ya va en camino a ' + (o.cliente.direccion || '') + '. ¡Que lo disfrutes!',
      entregado: 'Hola ' + n + ', gracias por tu compra en ' + a.nombre + '. Si necesitas cambio de talla tienes 7 días. ¡Nos encantará verte de nuevo!',
      cancelado: 'Hola ' + n + ', tu pedido ' + o.folio + ' quedó cancelado. Si quieres retomarlo, aquí estamos.'
    }[est];
  }
  function openOrder(id) {
    var body = document.createElement('div');
    function draw() {
      var o = orders().filter(function (x) { return x.id === id; })[0]; if (!o) return;
      var k = EST.indexOf(o.estado), next = o.estado !== 'cancelado' && k < EST.length - 1 ? EST[k + 1] : null;
      DP.html(body, h`
        <div class="row row--between"><span class="badge ${EST_BADGE[o.estado]}">${estTxt(o.estado, o.entrega)}</span><span class="muted small">${DP.date(o.ts)} ${DP.time(o.ts)}</span></div>
        ${timeline(o)}
        <div class="table-wrap"><table class="tbl"><tbody>${o.items.map(function (i) { return h`<tr><td>${i.cant} × ${i.nombre}<br><small class="muted">${i.color} · Talla ${i.talla}</small></td><td class="r num">${DP.money(i.precio * i.cant)}</td></tr>`; })}
          <tr><td>Subtotal</td><td class="r num">${DP.money(o.subtotal)}</td></tr>${o.desc ? h`<tr><td>Cupón ${o.cupon}</td><td class="r num">−${DP.money(o.desc)}</td></tr>` : ''}
          <tr><td>${ENTREGAS[o.entrega]}</td><td class="r num">${o.envio ? DP.money(o.envio) : 'Gratis'}</td></tr><tr><td><b>Total</b> · ${PAGOS[o.pago]}</td><td class="r num"><b>${DP.money(o.total)}</b></td></tr></tbody></table></div>
        <div class="client"><p><b>${o.cliente.nombre}</b> · <a href="tel:${o.cliente.tel}">${o.cliente.tel}</a></p>${o.entrega !== 'recoger' ? h`<p>${o.cliente.direccion}${o.cliente.colonia ? ', ' + o.cliente.colonia : ''}</p>` : ''}${o.nota ? h`<p class="note">“${o.nota}”</p>` : ''}</div>
        <div class="row">
          ${next ? h`<button type="button" class="b b--pri" data-st="${next}">Marcar como ${estTxt(next, o.entrega).toLowerCase()}</button>` : ''}
          <a class="b b--wa" target="_blank" rel="noopener" href="${DP.wa('52' + o.cliente.tel, waClientText(o, o.estado))}">${DP.icon('wa')} Avisar a la clienta</a>
          <button type="button" class="b" data-print="${o.id}">${DP.icon('print')} Nota</button>
          ${o.estado !== 'cancelado' && o.estado !== 'entregado' ? h`<button type="button" class="b b--ghost b--bad" data-ocancel="${o.id}">Cancelar</button>` : ''}
        </div>`);
    }
    draw();
    body.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-st]'))) { setState(id, b.dataset.st); DP.toast('Pedido actualizado. Avísale a la clienta por WhatsApp.', 'ok'); draw(); }
      else if ((b = e.target.closest('[data-print]'))) printNote(id);
      else if ((b = e.target.closest('[data-ocancel]'))) { var dlg = body.closest('dialog'); dlg.close(); cancelOrder(id, true); }
    });
    var unsub = function () { if (body.isConnected) draw(); };
    S.on('pedidos', unsub);
    var o = orders().filter(function (x) { return x.id === id; })[0];
    DP.modal({ title: 'Pedido ' + o.folio, body: body, actions: [{ label: 'Cerrar', value: null }] });
  }
  function printNote(id) {
    var o = orders().filter(function (x) { return x.id === id; })[0], a = cfg(), box = $('.js-print');
    DP.html(box, h`<div class="nota"><h2>${a.nombre}</h2><p>${a.direccion}<br>WhatsApp ${a.whatsapp.replace(/^52/, '')}</p><hr>
      <p><b>Pedido ${o.folio}</b><br>${DP.date(o.ts)} ${DP.time(o.ts)}<br>${o.cliente.nombre} · ${o.cliente.tel}<br>${ENTREGAS[o.entrega]}${o.entrega !== 'recoger' ? ': ' + o.cliente.direccion + ', ' + o.cliente.colonia : ''}</p><hr>
      <table>${o.items.map(function (i) { return h`<tr><td>${i.cant} ${i.nombre}<br><small>${i.color} · ${i.talla}</small></td><td class="r">${DP.money(i.precio * i.cant)}</td></tr>`; })}
      ${o.desc ? h`<tr><td>Descuento ${o.cupon}</td><td class="r">−${DP.money(o.desc)}</td></tr>` : ''}<tr><td>Envío</td><td class="r">${DP.money(o.envio)}</td></tr><tr class="t"><td>TOTAL</td><td class="r">${DP.money(o.total)}</td></tr></table>
      <p>Pago: ${PAGOS[o.pago]} · ${estTxt(o.estado, o.entrega)}</p>${o.nota ? h`<p>Nota: ${o.nota}</p>` : ''}<hr><p class="c">Cambios de talla en 7 días con esta nota.<br>¡Gracias por tu compra!</p></div>`);
    document.body.classList.add('is-printing');
    setTimeout(function () { window.print(); document.body.classList.remove('is-printing'); }, 60);
  }
  function exportOrders() {
    var rows = [['Folio', 'Fecha', 'Cliente', 'Teléfono', 'Colonia', 'Entrega', 'Pago', 'Estado', 'Piezas', 'Subtotal', 'Descuento', 'Envío', 'Total']];
    orders().filter(orderMatches).forEach(function (o) { rows.push([o.folio, DP.date(o.ts) + ' ' + DP.time(o.ts), o.cliente.nombre, o.cliente.tel, o.cliente.colonia, ENTREGAS[o.entrega], PAGOS[o.pago], estTxt(o.estado, o.entrega), o.items.reduce(function (a, i) { return a + i.cant; }, 0), o.subtotal, o.desc, o.envio, o.total]); });
    DP.csv('pedidos-nova-boutique.csv', rows); DP.toast('Archivo CSV descargado', 'ok');
  }

  /* ---------- inventario ---------- */
  function renderInventory() {
    var sel = $('.js-icat');
    if (!sel.options.length) DP.html(sel, h`<option value="">Todas las categorías</option>${CATS.map(function (c) { return h`<option>${c}</option>`; })}`);
    sel.value = icat; $('.js-ilow').setAttribute('aria-pressed', String(ilow));
    var q = DP.norm(iq), L = prods().filter(function (p) { return (!icat || p.cat === icat) && (!q || DP.norm(p.nombre + ' ' + p.cat).indexOf(q) >= 0) && (!ilow || lowVariants(p).length); });
    var all = prods(), pz = all.reduce(function (a, p) { return a + totalStock(p); }, 0), val = all.reduce(function (a, p) { return a + totalStock(p) * p.precio; }, 0);
    $('.js-isum').textContent = all.length + ' productos · ' + DP.int(pz) + ' piezas · ' + DP.money(val) + ' a precio de venta';
    DP.html($('.js-ilist'), L.length ? h`${L.map(function (p) {
      var st = totalStock(p), low = lowVariants(p);
      return h`<tr class="${p.activo ? '' : 'is-off'}"><td><div class="iprod">${art(p, p.colores[0], 'frente', 'mini')}<div><b>${p.nombre}</b><br><small class="muted">${p.cat} · ${p.colores.join(', ')}</small></div></div></td>
        <td class="r num" data-l="Precio">${DP.money(p.precio)}${oferta(p) ? h`<br><small class="muted"><s>${DP.money(p.antes)}</s></small>` : ''}</td>
        <td data-l="Existencia"><div class="mini-matrix">${p.tallas.map(function (t) { var n = p.colores.reduce(function (a, c) { return a + stockOf(p, c, t); }, 0); return h`<span class="${n <= 1 ? 'is-low' : ''}" title="Talla ${t}: ${n}">${t} <b>${n}</b></span>`; })}</div></td>
        <td data-l="Total" class="r"><span class="badge ${!st ? 'badge--bad' : low.length ? 'badge--warn' : 'badge--ok'}">${!st ? 'Agotado' : st + ' pzs'}</span></td>
        <td data-l="En tienda"><label class="switch"><input type="checkbox" data-act="${p.id}" ${p.activo ? raw('checked') : ''} aria-label="Mostrar ${p.nombre} en la tienda"><span></span></label></td>
        <td class="acts"><button type="button" class="b b--sm" data-edit="${p.id}">${DP.icon('edit')} Editar</button><button type="button" class="b b--sm b--icon b--ghost b--bad" data-del="${p.id}" aria-label="Borrar ${p.nombre}">${DP.icon('trash')}</button></td></tr>`;
    })}` : h`<tr><td colspan="6"><div class="empty">${DP.icon('box')}<p>${ilow ? 'Nada por surtir. ¡Todo con buena existencia!' : 'Sin productos que coincidan.'}</p></div></td></tr>`);
  }
  function editProduct(id) {
    var src = id ? byId(id) : null;
    var p = src ? JSON.parse(JSON.stringify(src)) : { id: 'n' + DP.uid(), nombre: '', cat: 'Blusas', forma: 'blusa', precio: '', antes: 0, colores: ['Negro'], tallas: ['CH', 'M', 'G'], patron: 'liso', nuevo: true, destacado: false, desc: '', material: '', cuidado: '', stock: {}, activo: true, alta: Date.now() };
    var body = document.createElement('div'); body.className = 'pform';
    function matrix() {
      var M = body.querySelector('.js-matrix');
      if (!p.colores.length || !p.tallas.length) { DP.html(M, h`<p class="muted small">Elige al menos un color y una talla.</p>`); return; }
      DP.html(M, h`<div class="table-wrap"><table class="tbl matrix"><thead><tr><th>Color \\ Talla</th>${p.tallas.map(function (t) { return h`<th class="r">${t}</th>`; })}</tr></thead><tbody>
        ${p.colores.map(function (c) { return h`<tr><th scope="row">${swatch(c, true)} ${c}</th>${p.tallas.map(function (t) { return h`<td><input class="in in--num" type="number" min="0" max="999" inputmode="numeric" data-k="${c}|${t}" value="${stockOf(p, c, t)}" aria-label="Existencia ${c} talla ${t}"></td>`; })}</tr>`; })}
      </tbody></table></div>`);
    }
    function preview() { DP.html(body.querySelector('.js-pprev'), art(p, p.colores[0] || 'Negro', 'frente')); }
    DP.html(body, h`
      <div class="pform__top"><div class="pform__prev js-pprev"></div><div>
        <label class="field"><span>Nombre</span><input class="in" name="nombre" value="${p.nombre}" required maxlength="60" placeholder="Ej. Blusa de encaje"></label>
        <div class="grid grid--2 g2"><label class="field"><span>Categoría</span><select class="in" name="cat">${CATS.map(function (c) { return h`<option ${c === p.cat ? raw('selected') : ''}>${c}</option>`; })}</select></label>
        <label class="field"><span>Dibujo de la prenda</span><select class="in" name="forma">${Object.keys(FORMAS).map(function (k) { return h`<option value="${k}" ${k === p.forma ? raw('selected') : ''}>${FORMAS[k]}</option>`; })}</select></label></div>
      </div></div>
      <div class="grid grid--3 g2"><label class="field"><span>Precio (MXN)</span><input class="in" name="precio" type="number" min="1" step="1" value="${p.precio}" required inputmode="decimal"></label>
        <label class="field"><span>Precio antes (oferta)</span><input class="in" name="antes" type="number" min="0" step="1" value="${p.antes || ''}" placeholder="Opcional" inputmode="decimal"></label>
        <label class="field"><span>Estampado</span><select class="in" name="patron">${Object.keys(PATRONES).map(function (k) { return h`<option value="${k}" ${k === p.patron ? raw('selected') : ''}>${PATRONES[k]}</option>`; })}</select></label></div>
      <label class="field"><span>Descripción</span><textarea class="in" name="desc" maxlength="240">${p.desc}</textarea></label>
      <div class="grid grid--2 g2"><label class="field"><span>Material</span><input class="in" name="material" value="${p.material}"></label><label class="field"><span>Cuidados</span><input class="in" name="cuidado" value="${p.cuidado}"></label></div>
      <fieldset class="fgroup"><legend>Colores</legend><div class="fchips">${Object.keys(COLORES).map(function (c) { return h`<label class="chk"><input type="checkbox" data-col="${c}" ${p.colores.indexOf(c) >= 0 ? raw('checked') : ''}><span>${swatch(c, true)} ${c}</span></label>`; })}</div></fieldset>
      <fieldset class="fgroup"><legend>Tallas</legend><div class="fchips">${TALLAS.map(function (t) { return h`<label class="chk"><input type="checkbox" data-tal="${t}" ${p.tallas.indexOf(t) >= 0 ? raw('checked') : ''}><span>${t}</span></label>`; })}</div></fieldset>
      <fieldset class="fgroup"><legend>Existencia por color y talla</legend><div class="js-matrix"></div></fieldset>
      <div class="row"><label class="row small"><span class="switch"><input type="checkbox" name="nuevo" ${p.nuevo ? raw('checked') : ''}><span></span></span> Marcar como nuevo</label>
      <label class="row small"><span class="switch"><input type="checkbox" name="destacado" ${p.destacado ? raw('checked') : ''}><span></span></span> Destacado</label>
      <label class="row small"><span class="switch"><input type="checkbox" name="activo" ${p.activo ? raw('checked') : ''}><span></span></span> Visible en la tienda</label></div>`);
    matrix(); preview();
    body.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.col) { var c = t.dataset.col; if (t.checked) p.colores.push(c); else p.colores = p.colores.filter(function (x) { return x !== c; }); p.colores.sort(function (a, b) { return Object.keys(COLORES).indexOf(a) - Object.keys(COLORES).indexOf(b); }); matrix(); preview(); }
      else if (t.dataset.tal) { var tl = t.dataset.tal; if (t.checked) p.tallas.push(tl); else p.tallas = p.tallas.filter(function (x) { return x !== tl; }); p.tallas.sort(function (a, b) { return TALLAS.indexOf(a) - TALLAS.indexOf(b); }); matrix(); }
      else if (t.name === 'forma' || t.name === 'patron') { p[t.name] = t.value; preview(); }
    });
    body.addEventListener('input', function (e) { if (e.target.dataset.k) p.stock[e.target.dataset.k] = Math.max(0, parseInt(e.target.value, 10) || 0); });
    DP.modal({ title: src ? 'Editar producto' : 'Nuevo producto', body: body, actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) {
      var d = DP.formData(b);
      if (!d.nombre) { DP.toast('Escribe el nombre del producto', 'bad'); b.querySelector('[name="nombre"]').focus(); return false; }
      if (!(d.precio > 0)) { DP.toast('Escribe un precio válido', 'bad'); b.querySelector('[name="precio"]').focus(); return false; }
      if (!p.colores.length || !p.tallas.length) { DP.toast('Elige al menos un color y una talla', 'bad'); return false; }
      if (d.antes && d.antes <= d.precio) { DP.toast('El precio de antes debe ser mayor al actual (o déjalo vacío)', 'bad'); b.querySelector('[name="antes"]').focus(); return false; }
      ['nombre', 'cat', 'forma', 'patron', 'desc', 'material', 'cuidado', 'nuevo', 'destacado', 'activo'].forEach(function (k) { p[k] = d[k]; });
      p.precio = +d.precio; p.antes = +d.antes || 0;
      return p;
    } }] }).then(function (res) {
      if (!res) return;
      S.update('productos', function (P) { var i = P.map(function (x) { return x.id; }).indexOf(res.id); if (i >= 0) P[i] = res; else P.unshift(res); return P; }, []);
      DP.toast(src ? 'Producto actualizado' : 'Producto agregado a la tienda', 'ok');
    });
  }
  function exportInventory() {
    var rows = [['Producto', 'Categoría', 'Color', 'Talla', 'Existencia', 'Precio']];
    prods().forEach(function (p) { p.colores.forEach(function (c) { p.tallas.forEach(function (t) { rows.push([p.nombre, p.cat, c, t, stockOf(p, c, t), p.precio]); }); }); });
    DP.csv('inventario-nova-boutique.csv', rows); DP.toast('Inventario descargado en CSV', 'ok');
  }

  /* ---------- ajustes ---------- */
  var setDirty = false;
  function renderSettings(fill) {
    var a = cfg(), f = $('.js-settings');
    if (fill === true) setDirty = false;
    if (!setDirty) ['nombre', 'whatsapp', 'direccion', 'horario', 'envioLocal', 'envioPaq', 'gratisDesde'].forEach(function (k) { f.elements[k].value = a[k] == null ? '' : a[k]; });
    if (!setDirty) f.elements.mostrarAgotados.checked = a.mostrarAgotados !== false;
    DP.html($('.js-cupones'), (a.cupones || []).length ? h`${a.cupones.map(function (c, i) {
      return h`<li><code>${c.code}</code><span>−${c.pct}%</span><label class="switch"><input type="checkbox" data-cup="${i}" ${c.activo ? raw('checked') : ''} aria-label="Cupón ${c.code} vigente"><span></span></label><button type="button" class="b b--sm b--icon b--ghost b--bad" data-cupdel="${i}" aria-label="Borrar cupón ${c.code}">${DP.icon('trash')}</button></li>`;
    })}` : h`<li class="muted">Sin cupones.</li>`);
  }
  function saveSettings(e) {
    e.preventDefault();
    var d = DP.formData($('.js-settings')), tel = String(d.whatsapp).replace(/\D/g, '');
    if (!d.nombre) { DP.toast('Escribe el nombre de la tienda', 'bad'); return; }
    if (tel.length < 10) { DP.toast('El WhatsApp debe tener al menos 10 dígitos', 'bad'); return; }
    if (tel.length === 10) tel = '52' + tel;
    S.update('ajustes', function (a) { a.nombre = d.nombre; a.whatsapp = tel; a.direccion = d.direccion; a.horario = d.horario; a.envioLocal = +d.envioLocal || 0; a.envioPaq = +d.envioPaq || 0; a.gratisDesde = +d.gratisDesde || 0; a.mostrarAgotados = d.mostrarAgotados; return a; }, {});
    setDirty = false; DP.toast('Ajustes guardados', 'ok');
  }
  function addCoupon() {
    var code = $('.js-ncode').value.trim().toUpperCase().replace(/\s+/g, ''), pct = parseInt($('.js-npct').value, 10);
    if (!/^[A-Z0-9]{3,16}$/.test(code)) { DP.toast('El código debe tener de 3 a 16 letras o números', 'bad'); $('.js-ncode').focus(); return; }
    if (!(pct >= 1 && pct <= 80)) { DP.toast('El descuento debe ser de 1 a 80%', 'bad'); $('.js-npct').focus(); return; }
    if ((cfg().cupones || []).some(function (c) { return c.code === code; })) { DP.toast('Ya existe ese cupón', 'bad'); return; }
    S.update('ajustes', function (a) { a.cupones = (a.cupones || []).concat([{ code: code, pct: pct, activo: true }]); return a; }, {});
    $('.js-ncode').value = ''; $('.js-npct').value = ''; DP.toast('Cupón ' + code + ' creado', 'ok');
  }
  function backup() {
    var data = { productos: prods(), pedidos: orders(), ajustes: cfg(), folio: S.get('folio') };
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    a.download = 'respaldo-nova-boutique-' + DP.dayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove(); DP.toast('Respaldo descargado', 'ok');
  }
  function restore(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        if (!Array.isArray(d.productos) || !Array.isArray(d.pedidos)) throw new Error('formato');
        DP.confirm('Se reemplazarán productos, pedidos y ajustes con los del respaldo.', 'Restaurar').then(function (ok) {
          if (!ok) return; S.set('productos', d.productos); S.set('pedidos', d.pedidos); if (d.ajustes) S.set('ajustes', d.ajustes); if (d.folio) S.set('folio', d.folio); DP.toast('Respaldo restaurado', 'ok');
        });
      } catch (e) { DP.toast('Ese archivo no es un respaldo válido', 'bad'); }
    };
    r.readAsText(file);
  }

  /* =====================================================
     ENCABEZADO, EVENTOS Y ARRANQUE
     ===================================================== */
  function renderHeader() {
    var a = cfg();
    $$('.js-name').forEach(function (el) { el.textContent = a.nombre; });
    $('.js-strip-free').textContent = 'Envío gratis en Tulancingo desde ' + DP.money(a.gratisDesde);
  }
  var current = 'tienda';
  function renderView(fresh) {
    fresh = fresh === true;
    renderPanelBadge();
    if (current === 'tienda') renderShop();
    else if (current === 'producto') renderDetail();
    else if (current === 'bolsa') renderCart();
    else if (current === 'compras') renderMine();
    else if (current === 'panel') showPTab(ptab, fresh);
  }
  var raf = 0;
  function soon() { cancelAnimationFrame(raf); raf = requestAnimationFrame(renderView); }

  document.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-fav]'))) { toggleFav(b.dataset.fav); return; }
    if ((b = t.closest('.js-filters [data-f], .js-active [data-f]'))) { applyFilter(b); renderShop(); if (b.closest('.js-active')) { var fb = $('.js-fbtn'); if (getComputedStyle($('.js-filters')).display === 'none') fb.focus(); } return; }
    if (t.closest('.js-clear')) { clearFilters(); return; }
    if (t.closest('.js-tocat') || t.closest('.js-ofertas')) { if (t.closest('.js-ofertas')) { F.oferta = true; renderShop(); } $('#catalogo').scrollIntoView({ behavior: 'smooth' }); return; }
    if (t.closest('.js-fbtn')) { openFiltersSheet(); return; }
    if ((b = t.closest('.js-detail [data-f]'))) {
      var f = b.dataset.f;
      if (f === 'color') { D.color = b.dataset.v; D.view = D.view === 'detalle' ? 'frente' : D.view; }
      else if (f === 'talla') D.talla = b.dataset.v;
      else if (f === 'view') D.view = b.dataset.v;
      else if (f === 'mas') { var p = byId(D.id), st = D.talla ? stockOf(p, D.color, D.talla) : 99; if (D.cant < st) D.cant++; else DP.toast('Solo hay ' + st + ' en esta talla'); }
      else if (f === 'menos') D.cant = Math.max(1, D.cant - 1);
      renderDetail(); return;
    }
    if (t.closest('.js-guide')) { sizeGuide(); return; }
    if (t.closest('.js-add')) { addToCart(); return; }
    if ((b = t.closest('[data-line]'))) {
      var i = +b.dataset.line, dd = +b.dataset.d;
      S.update('carrito', function (c) { if (c[i]) { c[i].cant += dd; if (c[i].cant <= 0) c.splice(i, 1); } return c; }, []); return;
    }
    if ((b = t.closest('[data-rm]'))) { S.update('carrito', function (c) { c.splice(+b.dataset.rm, 1); return c; }, []); DP.toast('Quitado de tu bolsa'); return; }
    if (t.closest('.js-cup-apply')) { applyCoupon(); return; }
    if ((b = t.closest('[data-cancel]'))) { cancelOrder(b.dataset.cancel); return; }
    if ((b = t.closest('[data-again]'))) { buyAgain(b.dataset.again); return; }
    // panel
    if ((b = t.closest('.js-pseg [data-tab]'))) { history.replaceState(null, '', '#panel/' + b.dataset.tab); showPTab(b.dataset.tab, true); return; }
    if ((b = t.closest('.js-goto'))) { e.preventDefault(); if (b.dataset.low) { ilow = true; } history.replaceState(null, '', '#panel/' + b.dataset.tab); showPTab(b.dataset.tab); return; }
    if ((b = t.closest('.js-period [data-p]'))) { period = +b.dataset.p; $$('.js-period button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); renderSummary(); return; }
    if ((b = t.closest('.js-ofilter [data-f]'))) { ofilter = b.dataset.v; renderOrders(); return; }
    if ((b = t.closest('[data-open]'))) { openOrder(b.dataset.open); return; }
    if (t.closest('.js-ocsv')) { exportOrders(); return; }
    if (t.closest('.js-icsv')) { exportInventory(); return; }
    if (t.closest('.js-ilow')) { ilow = !ilow; renderInventory(); return; }
    if (t.closest('.js-inew')) { editProduct(null); return; }
    if ((b = t.closest('[data-edit]'))) { editProduct(b.dataset.edit); return; }
    if ((b = t.closest('[data-del]'))) {
      var pd = byId(b.dataset.del);
      DP.confirm('¿Borrar “' + pd.nombre + '” de la tienda? Si solo quieres ocultarlo, usa el interruptor “En tienda”.', 'Borrar').then(function (ok) {
        if (ok) { S.update('productos', function (P) { return P.filter(function (x) { return x.id !== pd.id; }); }, []); S.update('carrito', function (c) { return c.filter(function (l) { return l.pid !== pd.id; }); }, []); DP.toast('Producto borrado', 'ok'); }
      }); return;
    }
    if (t.closest('.js-cupadd')) { addCoupon(); return; }
    if ((b = t.closest('[data-cupdel]'))) { var ix = +b.dataset.cupdel; S.update('ajustes', function (a) { a.cupones.splice(ix, 1); return a; }, {}); DP.toast('Cupón borrado'); return; }
    if (t.closest('.js-backup')) { backup(); return; }
    if (t.closest('.js-restore')) { $('.js-restore-file').click(); return; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.act) { var id = t.dataset.act, on = t.checked; S.update('productos', function (P) { P.forEach(function (p) { if (p.id === id) p.activo = on; }); return P; }, []); DP.toast(on ? 'Visible en la tienda' : 'Oculto de la tienda'); }
    else if (t.dataset.cup) { var i = +t.dataset.cup, on2 = t.checked; S.update('ajustes', function (a) { a.cupones[i].activo = on2; return a; }, {}); }
    else if (t.classList.contains('js-sort')) { F.orden = t.value; renderShop(); }
    else if (t.classList.contains('js-icat')) { icat = t.value; renderInventory(); }
    else if (t.name === 'entrega' && t.closest('.js-checkout')) renderCart();
    else if (t.classList.contains('js-restore-file') && t.files[0]) { restore(t.files[0]); t.value = ''; }
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.classList.contains('js-q')) { F.q = t.value; renderShop(); }
    else if (t.classList.contains('js-oq')) { oq = t.value; renderOrders(); }
    else if (t.classList.contains('js-iq')) { iq = t.value; renderInventory(); }
    else if (t.getAttribute('aria-invalid')) t.removeAttribute('aria-invalid');
    if (t.closest('.js-settings')) setDirty = true;
  });
  $('.js-cup').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyCoupon(); } });
  $('.js-checkout').addEventListener('submit', checkout);
  $('.js-settings').addEventListener('submit', saveSettings);
  DP.html($('.js-sort'), h`${ORDEN.map(function (o) { return h`<option value="${o[0]}">${o[1]}</option>`; })}`);
  DP.html($('.js-colonia'), h`<option value="">Elige tu colonia</option>${COLONIAS.map(function (c) { return h`<option>${c}</option>`; })}<option>Otra (escríbela en la dirección)</option>`);

  ['productos', 'pedidos', 'carrito', 'favs', 'misPedidos'].forEach(function (k) { S.on(k, soon); });
  S.on('ajustes', function () { renderHeader(); soon(); });

  DP.demoBar({ store: S, label: 'Tienda en línea funcional', back: '../../#demos', onReset: function () { cupon = null; D.id = null; renderHeader(); renderView(); } });
  renderHeader(); prefillCheckout();
  DP.router({ home: 'tienda', onChange: function (v) {
    current = v;
    if (v === 'panel') { var sub = location.hash.split('/')[1]; if (sub && ['resumen', 'pedidos', 'inventario', 'ajustes'].indexOf(sub) >= 0) ptab = sub; }
    if (v !== 'producto') document.title = cfg().nombre + ' · Tienda en línea | Demo DigiPyme';
    renderView(true);
  } });
})();
