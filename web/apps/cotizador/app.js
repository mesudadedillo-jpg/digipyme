/* Obras Ramírez · Cotizador de servicios (app web)
   Editor con catálogo, IVA, descuento y anticipo; folio; documento imprimible con QR;
   envío por WhatsApp; vista del cliente para aceptar o rechazar; historial con estados,
   seguimiento y reporte; catálogo de conceptos, clientes y ajustes. */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$, raw = DP.raw;
  var DAY = 864e5;
  var UNIDADES = ['m²', 'ml', 'm³', 'pza', 'servicio', 'hora', 'día', 'viaje', 'lote', 'kg'];
  var CATS = ['Impermeabilización', 'Pintura', 'Albañilería', 'Pisos y azulejo', 'Herrería', 'Electricidad', 'Plomería', 'Servicios'];
  var EST_TXT = { borrador: 'Borrador', enviada: 'Enviada', vencida: 'Vencida', aceptada: 'Aceptada', rechazada: 'Rechazada' };
  var EST_BADGE = { borrador: '', enviada: 'badge--brand', vencida: 'badge--warn', aceptada: 'badge--ok', rechazada: 'badge--bad' };
  var MOTIVOS = ['El precio', 'El tiempo de entrega', 'Elegí otra opción', 'Ya no lo necesito', 'Otro motivo'];
  var COLONIAS = ['Centro', 'La Floresta', 'Jardines del Sur', 'Rojo Gómez', 'Napateco', 'Vicente Guerrero', 'Medias Tierras', 'Las Torres', 'Jaltepec', 'Santa Ana Hueytlalpan', 'Huapalcalco', 'Cuautepec', 'La Morena', 'Paxtepec'];
  var r2 = function (n) { return Math.round((+n || 0) * 100) / 100; };
  var num = function (v) { var n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
  var fmtQty = function (n) { return new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 }).format(+n || 0); };
  var digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  var waNum = function (s) { var d = digits(s); return d.length === 10 ? '52' + d : d; };
  var telTxt = function (s) { var d = digits(s); if (d.length === 12 && d.indexOf('52') === 0) d = d.slice(2); return d.length === 10 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : s || ''; };
  var money0 = function (n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(Math.round(+n || 0)); };
  var fecha = function (ts) { return DP.date(ts, { day: 'numeric', month: 'short', year: 'numeric' }); };
  var fechaC = function (ts) { return DP.date(ts, { day: 'numeric', month: 'short' }); };

  /* =====================================================
     DATOS DE EJEMPLO
     ===================================================== */
  var CATALOGO = [
    ['Limpieza y preparación de azotea', 'Impermeabilización', 'm²', 18, 6, 'Barrido, retiro de impermeabilizante suelto y lavado.'],
    ['Sellado de grietas con cemento plástico', 'Impermeabilización', 'ml', 35, 12, 'Abrir, limpiar y sellar grietas y juntas.'],
    ['Impermeabilizante acrílico 5 años', 'Impermeabilización', 'm²', 95, 48, 'Sellador y dos manos, con malla en puntos críticos.'],
    ['Impermeabilizante acrílico 10 años', 'Impermeabilización', 'm²', 135, 72, 'Sistema reforzado con membrana de poliéster.'],
    ['Manto asfáltico prefabricado', 'Impermeabilización', 'm²', 210, 125, 'Rollo de 3.5 mm termofusionado con acabado gravilla.'],
    ['Resanado de muros', 'Pintura', 'm²', 28, 9, 'Resane de fisuras y desprendimientos con pasta.'],
    ['Pintura vinílica interior (2 manos)', 'Pintura', 'm²', 48, 19, 'Incluye sellador y pintura de buena marca.'],
    ['Pintura vinílica exterior (2 manos)', 'Pintura', 'm²', 62, 26, 'Pintura para exterior resistente al sol y la lluvia.'],
    ['Esmalte para herrería', 'Pintura', 'm²', 85, 34, 'Lijado, anticorrosivo y esmalte.'],
    ['Renta de andamio', 'Servicios', 'día', 180, 90, 'Por sección de andamio, incluye armado.'],
    ['Muro de block de 15 cm', 'Albañilería', 'm²', 420, 250, 'Block, mortero y mano de obra.'],
    ['Castillo de concreto 15 × 15', 'Albañilería', 'ml', 260, 150, 'Armex, cimbra y concreto.'],
    ['Aplanado de mezcla', 'Albañilería', 'm²', 165, 80, 'Aplanado fino con mortero cemento-arena.'],
    ['Cimentación corrida de piedra', 'Albañilería', 'ml', 690, 410, 'Excavación, piedra braza y mortero.'],
    ['Firme de concreto de 8 cm', 'Albañilería', 'm²', 245, 150, 'Concreto hecho en obra con malla.'],
    ['Retiro de piso existente', 'Pisos y azulejo', 'm²', 55, 15, 'Incluye acarreo de escombro al contenedor.'],
    ['Colocación de piso cerámico', 'Pisos y azulejo', 'm²', 145, 60, 'Mano de obra y adhesivo; el piso lo elige el cliente.'],
    ['Zoclo cerámico', 'Pisos y azulejo', 'ml', 48, 18, 'Corte y colocación con boquilla.'],
    ['Protección de herrería para ventana', 'Herrería', 'm²', 1150, 700, 'Tubular de 1", diseño sencillo, con pintura.'],
    ['Portón de herrería', 'Herrería', 'm²', 1850, 1150, 'Perfil tubular y lámina, con chapa.'],
    ['Barandal de herrería', 'Herrería', 'ml', 980, 600, 'Para escalera o balcón, con pintura.'],
    ['Salida eléctrica (contacto o apagador)', 'Electricidad', 'pza', 380, 160, 'Ranurado, poliducto, cable calibre 12 y placa.'],
    ['Centro de carga de 4 circuitos', 'Electricidad', 'pza', 1650, 980, 'Con pastillas termomagnéticas e instalación.'],
    ['Luminaria LED de techo', 'Electricidad', 'pza', 290, 150, 'Suministro e instalación.'],
    ['Cambio de tinaco de 1,100 L', 'Plomería', 'pza', 3250, 2400, 'Tinaco, flotador, conexiones y retiro del anterior.'],
    ['Tubería hidráulica CPVC de ½"', 'Plomería', 'ml', 95, 40, 'Suministro, conexiones e instalación.'],
    ['Desazolve de drenaje', 'Plomería', 'servicio', 850, 300, 'Con equipo de sondeo hasta 15 m.'],
    ['Visita y diagnóstico', 'Servicios', 'servicio', 250, 50, 'Se descuenta si se contrata el trabajo.'],
    ['Retiro de escombro', 'Servicios', 'viaje', 950, 600, 'Camión de 6 m³ al tiradero autorizado.']
  ];
  var TRABAJOS = [
    ['Impermeabilización de azotea', [[0, 60, 140], [1, 8, 25], [2, 60, 140]]],
    ['Impermeabilización 10 años con sellado', [[0, 40, 90], [1, 5, 15], [3, 40, 90]]],
    ['Pintura de fachada', [[5, 20, 50], [7, 70, 160], [9, 2, 6]]],
    ['Pintura interior de casa', [[5, 15, 40], [6, 120, 320]]],
    ['Barda perimetral', [[13, 12, 30], [10, 25, 70], [11, 12, 30], [12, 25, 70]]],
    ['Cambio de piso en sala y comedor', [[15, 25, 45], [16, 25, 45], [17, 18, 30], [28, 1, 2]]],
    ['Protecciones para ventanas', [[18, 3, 8], [27, 1, 1]]],
    ['Portón de cochera', [[19, 6, 10]]],
    ['Instalación eléctrica de cocina', [[21, 4, 9], [22, 1, 1], [23, 2, 5]]],
    ['Cambio de tinaco y tubería', [[24, 1, 1], [25, 8, 20]]],
    ['Desazolve y revisión de drenaje', [[26, 1, 2], [27, 1, 1]]],
    ['Barandal de escalera', [[20, 4, 9], [8, 4, 9]]]
  ];
  var CLIENTES = [
    ['Roberto Islas Cruz', 'Centro', 'Calle Hidalgo 214', ''],
    ['María Elena Juárez', 'La Floresta', 'Av. de las Flores 37', ''],
    ['Farmacia San Miguel', 'Jaltepec', 'Carr. México-Tuxpan km 3', 'FSM090312AB1'],
    ['José Luis Hernández', 'Jardines del Sur', 'Priv. Gardenias 12', ''],
    ['Colegio Valle de Tulancingo', 'Rojo Gómez', 'Calle 5 de Mayo 501', 'CVT150820KJ3'],
    ['Gabriela Téllez Ortiz', 'Napateco', 'Calle Allende 88', ''],
    ['Arturo Vargas Peña', 'Medias Tierras', 'Calle Pino 19', ''],
    ['Hotel Plaza del Valle', 'Centro', 'Av. Juárez 120', 'HPV101105QW7'],
    ['Silvia Mendoza Lara', 'Las Torres', 'Calle Olmo 7', ''],
    ['Fernando Aguilar', 'Vicente Guerrero', 'Calle Morelos 63', ''],
    ['Patricia Soto Ríos', 'Huapalcalco', 'Camino a Huapalcalco 45', ''],
    ['Raúl Escamilla', 'Santa Ana Hueytlalpan', 'Calle Reforma 9', ''],
    ['Laura Pérez Gómez', 'Cuautepec', 'Calle Guerrero 31', ''],
    ['Taller Mecánico El Güero', 'La Morena', 'Av. 21 de Marzo 400', '']
  ];
  var AJUSTES = {
    nombre: 'Obras Ramírez', lema: 'Construcción, impermeabilización y mantenimiento', responsable: 'Ing. Martín Ramírez',
    whatsapp: '527750000000', email: '', direccion: 'Calle Morelos 315, Centro, Tulancingo, Hgo.', rfc: '',
    ivaPct: 16, vigencia: 15, anticipo: 50, prefijo: 'COT-', entrega: '5 días hábiles después del anticipo',
    condiciones: 'Precios en pesos mexicanos.\nEl material se compra al recibir el anticipo; el resto se paga al terminar.\nTrabajos no incluidos aquí se cotizan aparte.\nGarantía por escrito según el tipo de trabajo.',
    datosPago: 'Transferencia, depósito o efectivo. Te enviamos los datos de la cuenta por WhatsApp.'
  };

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seed(s) {
    var R = mulberry(77), now = Date.now();
    var cat = CATALOGO.map(function (x, i) { return { id: 'k' + (i + 1), nombre: x[0], cat: x[1], unidad: x[2], precio: x[3], costo: x[4], det: x[5] }; });
    var cli = CLIENTES.map(function (x, i) {
      return { id: 'c' + (i + 1), nombre: x[0], colonia: x[1], dir: x[2], rfc: x[3], tel: '775' + String(1000000 + Math.floor(R() * 8999999)), email: x[3] ? 'compras' + (i + 1) + '@correo.mx' : '', notas: '', alta: now - (120 - i * 5) * DAY };
    });
    var qs = [], folio = 100, N = 40;
    for (var i = 0; i < N; i++) {
      var c = cli[Math.floor(R() * cli.length)], job = TRABAJOS[Math.floor(R() * TRABAJOS.length)], areas = {};
      var lineas = job[1].map(function (j) {
        var k = cat[j[0]], key = j[1] + '-' + j[2];
        var q = areas[key] || (areas[key] = j[1] === j[2] ? j[1] : Math.round(j[1] + R() * (j[2] - j[1])));
        return { id: DP.uid() + i, cid: k.id, desc: k.nombre, det: k.det, unidad: k.unidad, cant: q, precio: k.precio, costo: k.costo };
      });
      var age = i < N - 4 ? (172 - i * 4.65) : (5 - (i - N + 4) * 1.4), ts = now - age * DAY - R() * 5 * 36e5;
      var q = { id: 'q' + (i + 1), folio: AJUSTES.prefijo + String(++folio).padStart(4, '0'), ts: ts, upd: ts, clienteId: c.id,
        cliente: { nombre: c.nombre, tel: c.tel, email: c.email, colonia: c.colonia, dir: c.dir },
        titulo: job[0], lineas: lineas, descPct: [0, 0, 0, 5, 10][Math.floor(R() * 5)], iva: R() < .72, ivaPct: 16,
        anticipo: [50, 50, 40, 60][Math.floor(R() * 4)], vigencia: 15, entrega: AJUSTES.entrega, notas: AJUSTES.condiciones, estado: 'borrador' };
      if (i < N - 2) { q.estado = 'enviada'; q.enviada = ts + 2 * 36e5; }
      if (age > 14) {
        var r = R();
        if (r < .5) { q.estado = 'aceptada'; q.respuesta = { ts: q.enviada + (1 + R() * 3) * DAY, nombre: c.nombre, via: R() < .6 ? 'cliente' : 'panel', comentario: '' }; if (age > 24) q.anticipoPagado = q.respuesta.ts + DAY; }
        else if (r < .72) { q.estado = 'rechazada'; q.respuesta = { ts: q.enviada + (2 + R() * 4) * DAY, nombre: c.nombre, via: 'cliente', motivo: MOTIVOS[Math.floor(R() * 4)], comentario: '' }; }
        q.vista = q.enviada + (2 + R() * 20) * 36e5;
      } else if (q.estado === 'enviada') {
        if (R() < .6) q.vista = q.enviada + (1 + R() * 10) * 36e5;
      }
      qs.unshift(q);
    }
    // una recién aceptada desde el celular del cliente y una abierta hace poco
    qs[3].estado = 'aceptada'; qs[3].vista = now - 5 * 36e5; qs[3].respuesta = { ts: now - 3 * 36e5, nombre: qs[3].cliente.nombre, via: 'cliente', comentario: '¿Pueden empezar el lunes?' };
    s.set('catalogo', cat);
    s.set('clientes', cli);
    s.set('cotizaciones', qs);
    s.set('folio', folio);
    s.set('ajustes', AJUSTES);
    s.set('editor', null);
  }

  var S = DP.store('cotizador', seed);
  var cfg = function () { return Object.assign({}, AJUSTES, S.get('ajustes', {})); };
  var quotes = function () { return S.get('cotizaciones', []); };
  var clients = function () { return S.get('clientes', []); };
  var catalog = function () { return S.get('catalogo', []); };
  var qById = function (id) { return quotes().filter(function (q) { return q.id === id; })[0]; };
  var cById = function (id) { return clients().filter(function (c) { return c.id === id; })[0]; };
  function saveQuote(q) { S.update('cotizaciones', function (l) { l = l || []; var i = l.findIndex(function (x) { return x.id === q.id; }); if (i >= 0) l[i] = q; else l.unshift(q); return l; }); }

  /* ---------- cálculos ---------- */
  function calc(q) {
    var sub = 0, costo = 0;
    (q.lineas || []).forEach(function (l) { sub += num(l.cant) * num(l.precio); costo += num(l.cant) * num(l.costo); });
    sub = r2(sub);
    var desc = r2(sub * num(q.descPct) / 100), base = r2(sub - desc), iva = q.iva ? r2(base * num(q.ivaPct || 16) / 100) : 0, total = r2(base + iva);
    return { sub: sub, desc: desc, base: base, iva: iva, total: total, anticipo: r2(total * num(q.anticipo) / 100), costo: r2(costo), util: r2(base - costo) };
  }
  function venceTs(q) { var d = new Date((q.enviada || q.ts) + (num(q.vigencia) || 15) * DAY); d.setHours(23, 59, 59, 0); return d.getTime(); }
  function estado(q) { return q.estado === 'enviada' && Date.now() > venceTs(q) ? 'vencida' : q.estado; }
  function diasRest(q) { return Math.ceil((venceTs(q) - Date.now()) / DAY); }
  function needsFollow(q) { return estado(q) === 'enviada' && Date.now() - q.enviada > 2 * DAY; }
  function pubLink(q) { return location.href.split('#')[0] + '#cliente/' + q.id; }
  function badge(q) { var e = estado(q); return h`<span class="badge ${EST_BADGE[e]}">${EST_TXT[e]}</span>`; }

  /* ---------- íconos propios ---------- */
  var IC = {
    doc: '<path d="M14 3H6a1 1 0 00-1 1v16a1 1 0 001 1h12a1 1 0 001-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', back: '<path d="M15 6l-6 6 6 6"/>',
    money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 10v4M18 10v4"/>',
    thumb: '<path d="M7 10v11H3V10zM7 10l4-7a2 2 0 012 2v4h6a2 2 0 012 2.3l-1.4 7A2 2 0 0117.6 20H7"/>',
    xcirc: '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>', send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    pdf: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z"/>', hard: '<path d="M3 18h18M5 18v-3a7 7 0 0114 0v3M10 8V5h4v3"/>'
  };
  function ic(n, cls) { return IC[n] ? raw('<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>') : DP.icon(n, cls); }
  var LOGO = raw('<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 15L16 6l11 9" fill="none" stroke="#f97316" stroke-width="3.2" stroke-linejoin="round"/><path d="M10 26V15h7.5a3.6 3.6 0 010 7.2H13m3.5 0L21 26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  function openWA(phone, text) { window.open(DP.wa(phone ? waNum(phone) : '', text), '_blank', 'noopener'); }

  /* =====================================================
     MENSAJES DE WHATSAPP
     ===================================================== */
  function msgEnvio(q) {
    var t = calc(q), c = cfg(), L = q.lineas.slice(0, 6).map(function (l) { return '• ' + fmtQty(l.cant) + ' ' + l.unidad + ' · ' + l.desc; });
    if (q.lineas.length > 6) L.push('• y ' + (q.lineas.length - 6) + ' concepto(s) más');
    return 'Hola ' + q.cliente.nombre.split(' ')[0] + ', le comparto la cotización *' + q.folio + '* de ' + c.nombre + ' para: ' + q.titulo + '.\n\n' + L.join('\n') +
      '\n\n*Total: ' + DP.money(t.total) + '* ' + (q.iva ? '(IVA incluido)' : '(sin IVA)') +
      (num(q.anticipo) ? '\nAnticipo de ' + q.anticipo + '%: ' + DP.money(t.anticipo) : '') +
      '\nVálida hasta el ' + fecha(venceTs(q)) + '.\n\nPuede verla completa y aceptarla aquí:\n' + pubLink(q) + '\n\nQuedo a sus órdenes para cualquier duda.';
  }
  function msgSeguimiento(q) {
    return 'Hola ' + q.cliente.nombre.split(' ')[0] + ', ¿pudo revisar la cotización ' + q.folio + ' (' + q.titulo + ')? Con gusto resuelvo dudas o la ajustamos a lo que necesite.\n' + pubLink(q);
  }
  function msgAceptada(q) {
    var t = calc(q), c = cfg();
    return 'Hola ' + q.cliente.nombre.split(' ')[0] + ', gracias por aceptar la cotización ' + q.folio + '. ' +
      (num(q.anticipo) ? 'Para apartar fecha e ir por el material, el anticipo es de ' + DP.money(t.anticipo) + '. ' + c.datosPago : 'Le confirmo la fecha de inicio por aquí.');
  }

  /* =====================================================
     HISTORIAL Y PANEL
     ===================================================== */
  var F = { est: 'todas', q: '', sort: 'recientes' };
  function renderList() {
    var all = quotes(), now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    var mes = all.filter(function (q) { return q.ts >= m0 && q.estado !== 'borrador'; });
    var mesAcc = all.filter(function (q) { return q.estado === 'aceptada' && (q.respuesta ? q.respuesta.ts : q.ts) >= m0; });
    var d90 = all.filter(function (q) { return q.ts > Date.now() - 90 * DAY; });
    var resueltas = d90.filter(function (q) { var e = estado(q); return e === 'aceptada' || e === 'rechazada' || e === 'vencida'; });
    var tasa = resueltas.length ? Math.round(d90.filter(function (q) { return q.estado === 'aceptada'; }).length / resueltas.length * 100) : 0;
    var esperando = all.filter(function (q) { return estado(q) === 'enviada'; });
    var porCobrar = all.filter(function (q) { return q.estado === 'aceptada' && !q.anticipoPagado && num(q.anticipo) > 0; });
    var sum = function (l, f) { return l.reduce(function (a, q) { return a + calc(q)[f || 'total']; }, 0); };
    DP.html($('.js-kpis'), h`
      <div class="kpi"><div class="kpi__label">Cotizado este mes</div><div class="kpi__value">${money0(sum(mes))}</div><div class="kpi__hint">${mes.length} cotizaciones enviadas</div></div>
      <div class="kpi kpi--ok"><div class="kpi__label">Aceptado este mes</div><div class="kpi__value">${money0(sum(mesAcc))}</div><div class="kpi__hint">${mesAcc.length} trabajos ganados</div></div>
      <div class="kpi"><div class="kpi__label">Tasa de aceptación</div><div class="kpi__value">${tasa}%</div><div class="kpi__hint">Últimos 90 días</div></div>
      <div class="kpi kpi--warn"><div class="kpi__label">Anticipos por cobrar</div><div class="kpi__value">${money0(sum(porCobrar, 'anticipo'))}</div><div class="kpi__hint">${porCobrar.length} aceptadas · ${esperando.length} esperan respuesta</div></div>`);

    // seguimiento
    var fol = all.filter(needsFollow).sort(function (a, b) { return a.enviada - b.enviada; });
    var nuevas = all.filter(function (q) { return q.respuesta && q.respuesta.via === 'cliente' && Date.now() - q.respuesta.ts < 2 * DAY; });
    DP.html($('.js-follow'), h`
      <div class="card__title"><h2>Para hoy</h2><span class="badge ${fol.length ? 'badge--warn' : 'badge--ok'}">${fol.length ? fol.length + ' por seguir' : 'Todo al día'}</span></div>
      ${nuevas.length ? h`<ul class="flist">${nuevas.map(function (q) { return h`<li class="fitem fitem--${q.estado}">
          <button type="button" class="fitem__main" data-open="${q.id}"><b>${q.cliente.nombre}</b> ${q.estado === 'aceptada' ? 'aceptó' : 'rechazó'} <span class="mono">${q.folio}</span><small>${DP.ago(q.respuesta.ts)}${q.respuesta.comentario ? ' · “' + q.respuesta.comentario + '”' : ''}${q.respuesta.motivo ? ' · ' + q.respuesta.motivo : ''}</small></button>
          ${q.estado === 'aceptada' ? h`<button type="button" class="b b--sm b--wa" data-wa-acc="${q.id}">${DP.icon('wa')}Confirmar</button>` : ''}</li>`; })}</ul>` : ''}
      ${fol.length ? h`<ul class="flist">${fol.slice(0, 5).map(function (q) { var d = Math.floor((Date.now() - q.enviada) / DAY); return h`<li class="fitem">
          <button type="button" class="fitem__main" data-open="${q.id}"><b>${q.cliente.nombre}</b> · ${q.titulo}<small><span class="mono">${q.folio}</span> · enviada hace ${d} días · ${q.vista ? 'la abrió ' + DP.ago(q.vista) : 'aún no la abre'} · vence en ${diasRest(q)} días</small></button>
          <button type="button" class="b b--sm b--wa" data-wa-fol="${q.id}">${DP.icon('wa')}Seguimiento</button></li>`; })}</ul>`
        : (nuevas.length ? '' : h`<p class="muted">No hay cotizaciones esperando respuesta por más de 2 días.</p>`)}`);

    // gráfica de 6 meses
    var months = [];
    for (var i = 5; i >= 0; i--) { var a = new Date(now.getFullYear(), now.getMonth() - i, 1), b = new Date(now.getFullYear(), now.getMonth() - i + 1, 1); months.push([a, b]); }
    var data = months.map(function (m) {
      var inM = all.filter(function (q) { return q.estado !== 'borrador' && q.ts >= m[0].getTime() && q.ts < m[1].getTime(); });
      return { lbl: m[0].toLocaleDateString('es-MX', { month: 'short' }).replace('.', ''), cot: sum(inM), acc: sum(inM.filter(function (q) { return q.estado === 'aceptada'; })) };
    });
    var max = Math.max.apply(null, data.map(function (d) { return d.cot; }).concat([1]));
    DP.html($('.js-chart'), h`
      <div class="card__title"><h2>Cotizado vs. aceptado</h2><span class="legend"><i class="lg-a"></i>Cotizado <i class="lg-b"></i>Aceptado</span></div>
      <div class="mchart" role="img" aria-label="${'Últimos 6 meses: ' + data.map(function (d) { return d.lbl + ' cotizado ' + DP.money(d.cot) + ', aceptado ' + DP.money(d.acc); }).join('; ')}">
        ${data.map(function (d) { return h`<div class="mchart__c"><div class="mchart__bars"><span class="mchart__a" style="${'height:' + Math.round(d.cot / max * 100) + '%'}"></span><span class="mchart__b" style="${'height:' + Math.round(d.acc / max * 100) + '%'}"></span></div><span class="mchart__l">${d.lbl}</span></div>`; })}
      </div>`);

    // filtros
    var counts = { todas: all.length };
    all.forEach(function (q) { var e = estado(q); counts[e] = (counts[e] || 0) + 1; });
    DP.html($('.js-qfilter'), h`${['todas', 'borrador', 'enviada', 'vencida', 'aceptada', 'rechazada'].map(function (k) {
      return h`<button type="button" class="chip" data-f="${k}" aria-pressed="${F.est === k}">${k === 'todas' ? 'Todas' : EST_TXT[k] + (k === 'borrador' ? 'es' : 's')} <span class="chip__n">${counts[k] || 0}</span></button>`; })}`);

    var qn = DP.norm(F.q).trim();
    var list = all.filter(function (q) {
      if (F.est !== 'todas' && estado(q) !== F.est) return false;
      return !qn || DP.norm(q.folio + ' ' + q.cliente.nombre + ' ' + q.titulo + ' ' + (q.cliente.colonia || '')).indexOf(qn) >= 0;
    });
    var sorters = {
      recientes: function (a, b) { return b.ts - a.ts; }, mayor: function (a, b) { return calc(b).total - calc(a).total; },
      menor: function (a, b) { return calc(a).total - calc(b).total; },
      vence: function (a, b) { var x = estado(a) === 'enviada', y = estado(b) === 'enviada'; return x !== y ? (x ? -1 : 1) : venceTs(a) - venceTs(b); }
    };
    list.sort(sorters[F.sort]);
    $('.js-qcount').textContent = list.length + (list.length === 1 ? ' cotización' : ' cotizaciones') + ' · ' + DP.money(sum(list));
    if (!list.length) { DP.html($('.js-qlist'), h`<div class="empty">${ic('doc')}<p>${all.length ? 'No hay cotizaciones con ese filtro.' : 'Aún no tienes cotizaciones.'}</p><a class="b b--pri" href="#nueva">Hacer una cotización</a></div>`); }
    else DP.html($('.js-qlist'), h`${list.map(function (q) {
      var t = calc(q), e = estado(q);
      var sig = e === 'enviada' ? (q.vista ? 'La abrió ' + DP.ago(q.vista) : 'Sin abrir') + ' · vence en ' + diasRest(q) + ' d'
        : e === 'aceptada' ? (q.anticipoPagado ? 'Anticipo recibido' : 'Anticipo pendiente')
        : e === 'rechazada' ? (q.respuesta && q.respuesta.motivo ? q.respuesta.motivo : 'Rechazada')
        : e === 'vencida' ? 'Venció el ' + fechaC(venceTs(q)) : 'Sin enviar';
      return h`<button type="button" class="qrow qrow--${e}" data-open="${q.id}">
        <span class="qrow__folio mono">${q.folio}</span>
        <span class="qrow__main"><b>${q.cliente.nombre}</b><span>${q.titulo}</span></span>
        <span class="qrow__date">${fechaC(q.ts)}</span>
        <span class="qrow__sig">${e === 'enviada' && q.vista ? ic('eye') : ''}${sig}</span>
        <span class="qrow__tot num">${DP.money(t.total)}</span>
        <span class="qrow__st">${badge(q)}</span>
      </button>`; })}`);
    renderTabCount();
  }
  function renderTabCount() {
    var n = quotes().filter(needsFollow).length, el = $('.js-tcount');
    el.hidden = false; el.classList.toggle('is-zero', !n); el.textContent = n || ''; el.setAttribute('aria-label', n + ' por dar seguimiento');
  }
  $('.js-qfilter').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { F.est = b.dataset.f; renderList(); } });
  $('.js-qq').addEventListener('input', function (e) { F.q = e.target.value; renderList(); });
  $('.js-qsort').addEventListener('change', function (e) { F.sort = e.target.value; renderList(); });
  $('.js-qcsv').addEventListener('click', function () {
    var rows = [['Folio', 'Fecha', 'Cliente', 'Teléfono', 'Colonia', 'Trabajo', 'Subtotal', 'Descuento', 'IVA', 'Total', 'Anticipo', 'Estado', 'Enviada', 'Vence', 'Respuesta', 'Motivo']];
    quotes().forEach(function (q) { var t = calc(q); rows.push([q.folio, DP.dayKey(q.ts), q.cliente.nombre, q.cliente.tel, q.cliente.colonia, q.titulo, t.sub, t.desc, t.iva, t.total, t.anticipo, EST_TXT[estado(q)], q.enviada ? DP.dayKey(q.enviada) : '', q.enviada ? DP.dayKey(venceTs(q)) : '', q.respuesta ? DP.dayKey(q.respuesta.ts) : '', (q.respuesta && q.respuesta.motivo) || '']); });
    DP.csv('cotizaciones-' + DP.dayKey() + '.csv', rows); DP.toast('CSV descargado', 'ok');
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open]'); if (b) { openQuote(b.dataset.open); return; }
    b = e.target.closest('[data-wa-fol]'); if (b) { var q = qById(b.dataset.waFol); openWA(q.cliente.tel, msgSeguimiento(q)); q.seguimiento = Date.now(); saveQuote(q); DP.toast('Mensaje de seguimiento listo en WhatsApp'); return; }
    b = e.target.closest('[data-wa-acc]'); if (b) { var q2 = qById(b.dataset.waAcc); openWA(q2.cliente.tel, msgAceptada(q2)); }
  });

  /* ---------- ficha rápida de una cotización ---------- */
  function openQuote(id) {
    var q = qById(id); if (!q) return;
    var t = calc(q), e = estado(q), body = document.createElement('div');
    var hist = [['Creada', q.ts]];
    if (q.enviada) hist.push(['Enviada por WhatsApp', q.enviada]);
    if (q.vista) hist.push(['El cliente la abrió', q.vista]);
    if (q.respuesta) hist.push([(q.estado === 'aceptada' ? 'Aceptada' : 'Rechazada') + (q.respuesta.via === 'cliente' ? ' por el cliente en línea' : ' (registrada en el panel)'), q.respuesta.ts]);
    if (q.anticipoPagado) hist.push(['Anticipo recibido', q.anticipoPagado]);
    if (e === 'vencida') hist.push(['Venció', venceTs(q)]);
    var locked = q.estado === 'aceptada' || q.estado === 'rechazada';
    DP.html(body, h`
      <div class="qsum">
        <div><p class="muted small">${q.cliente.nombre}${q.cliente.tel ? ' · ' + telTxt(q.cliente.tel) : ''}</p><p class="qsum__t">${q.titulo}</p></div>
        <div class="qsum__r"><b class="num">${DP.money(t.total)}</b>${badge(q)}</div>
      </div>
      ${q.respuesta && (q.respuesta.comentario || q.respuesta.motivo) ? h`<p class="quote-note">“${q.respuesta.motivo ? q.respuesta.motivo + (q.respuesta.comentario ? '. ' : '') : ''}${q.respuesta.comentario || ''}” <small>— ${q.respuesta.nombre}</small></p>` : ''}
      <ol class="tl">${hist.map(function (x) { return h`<li><span>${x[0]}</span><small>${fecha(x[1])} · ${DP.time(x[1])}</small></li>`; })}</ol>
      <div class="acts">
        <a class="b" href="${'#ver/' + q.id}" data-close>${ic('pdf')}Ver e imprimir</a>
        <a class="b" href="${'#cliente/' + q.id}" data-close>${ic('eye')}Vista del cliente</a>
        ${locked ? '' : h`<button type="button" class="b" data-act="edit">${DP.icon('edit')}Editar</button>`}
        <button type="button" class="b" data-act="dup">${ic('copy')}Duplicar</button>
        ${e === 'borrador' ? h`<button type="button" class="b b--wa" data-act="send">${DP.icon('wa')}Enviar por WhatsApp</button>` : ''}
        ${e === 'enviada' ? h`<button type="button" class="b b--wa" data-act="follow">${DP.icon('wa')}Dar seguimiento</button>` : ''}
        ${e === 'vencida' ? h`<button type="button" class="b b--wa" data-act="renew">${DP.icon('wa')}Renovar y reenviar</button>` : ''}
        ${e === 'aceptada' ? h`<button type="button" class="b b--wa" data-act="accmsg">${DP.icon('wa')}Mensaje de anticipo</button>` : ''}
        ${e === 'enviada' || e === 'vencida' ? h`<button type="button" class="b b--okl" data-act="acc">${ic('thumb')}Marcar aceptada</button><button type="button" class="b b--bad" data-act="rej">${ic('xcirc')}Marcar rechazada</button>` : ''}
        ${e === 'aceptada' && num(q.anticipo) > 0 ? h`<button type="button" class="b ${q.anticipoPagado ? '' : 'b--okl'}" data-act="paid">${ic('money')}${q.anticipoPagado ? 'Quitar anticipo recibido' : 'Anticipo recibido · ' + DP.money(t.anticipo)}</button>` : ''}
        ${locked ? h`<button type="button" class="b" data-act="reopen">Regresar a enviada</button>` : ''}
        <button type="button" class="b b--bad" data-act="del">${DP.icon('trash')}Borrar</button>
      </div>`);
    body.addEventListener('click', function (ev) {
      var a = ev.target.closest('[data-act],[data-close]'); if (!a) return;
      var dlg = body.closest('dialog'), act = a.dataset.act;
      if (a.hasAttribute('data-close')) { dlg.close(); return; }
      dlg.close();
      quoteAction(q.id, act);
    });
    DP.modal({ title: q.folio + ' · ' + EST_TXT[e], body: body, actions: [{ label: 'Cerrar', value: null }] });
  }
  function quoteAction(id, act) {
    var q = qById(id); if (!q) return;
    if (act === 'edit') { S.set('editor', JSON.parse(JSON.stringify(q))); location.hash = '#nueva'; renderEditor(); }
    else if (act === 'dup') { var d = dupEditor(q); S.set('editor', d); location.hash = '#nueva'; renderEditor(); DP.toast('Copia lista: ajusta y guarda como nueva'); }
    else if (act === 'send' || act === 'renew') { q.estado = 'enviada'; q.enviada = Date.now(); delete q.vista; saveQuote(q); openWA(q.cliente.tel, msgEnvio(q)); DP.toast(act === 'renew' ? 'Vigencia renovada; mensaje listo en WhatsApp' : 'Marcada como enviada; mensaje listo en WhatsApp', 'ok'); }
    else if (act === 'follow') { q.seguimiento = Date.now(); saveQuote(q); openWA(q.cliente.tel, msgSeguimiento(q)); }
    else if (act === 'accmsg') openWA(q.cliente.tel, msgAceptada(q));
    else if (act === 'acc') { q.estado = 'aceptada'; q.respuesta = { ts: Date.now(), nombre: q.cliente.nombre, via: 'panel', comentario: '' }; saveQuote(q); DP.toast(q.folio + ' marcada como aceptada', 'ok'); }
    else if (act === 'rej') askReject(q.cliente.nombre).then(function (r) { if (!r) return; q.estado = 'rechazada'; q.respuesta = Object.assign({ ts: Date.now(), via: 'panel' }, r); saveQuote(q); DP.toast(q.folio + ' marcada como rechazada'); });
    else if (act === 'paid') { q.anticipoPagado = q.anticipoPagado ? null : Date.now(); saveQuote(q); DP.toast(q.anticipoPagado ? 'Anticipo registrado' : 'Anticipo quitado', 'ok'); }
    else if (act === 'reopen') { q.estado = 'enviada'; delete q.respuesta; delete q.anticipoPagado; if (!q.enviada) q.enviada = Date.now(); saveQuote(q); DP.toast(q.folio + ' regresó a enviada'); }
    else if (act === 'del') DP.confirm('Se borrará la cotización ' + q.folio + ' de ' + q.cliente.nombre + '. No se puede deshacer.', 'Borrar').then(function (ok) {
      if (!ok) return; S.update('cotizaciones', function (l) { return l.filter(function (x) { return x.id !== q.id; }); });
      var ed = S.get('editor'); if (ed && ed.id === q.id) S.set('editor', null);
      DP.toast('Cotización borrada'); if (/^#(ver|cliente)\//.test(location.hash)) location.hash = '#cotizaciones';
    });
  }
  function askReject(nombre) {
    return DP.modal({ title: 'Motivo del rechazo', body: h`
      <label class="field"><span>¿Por qué no se aceptó?</span><select class="in" name="motivo">${MOTIVOS.map(function (m) { return h`<option>${m}</option>`; })}</select></label>
      <label class="field"><span>Comentario (opcional)</span><textarea class="in" name="comentario" rows="2" maxlength="240"></textarea></label>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) { var d = DP.formData(b); return { motivo: d.motivo, comentario: d.comentario, nombre: nombre }; } }] });
  }

  /* =====================================================
     EDITOR DE COTIZACIONES
     ===================================================== */
  var E;
  function blank(cli) {
    var c = cfg();
    return { id: null, clienteId: cli ? cli.id : null, cliente: cli ? { nombre: cli.nombre, tel: cli.tel, email: cli.email, colonia: cli.colonia, dir: cli.dir } : { nombre: '', tel: '', email: '', colonia: '', dir: '' },
      titulo: '', lineas: [], descPct: 0, iva: true, ivaPct: num(c.ivaPct), anticipo: num(c.anticipo), vigencia: num(c.vigencia) || 15, entrega: c.entrega, notas: c.condiciones };
  }
  function dupEditor(q) {
    var d = JSON.parse(JSON.stringify(q)), c = cfg();
    ['id', 'folio', 'ts', 'upd', 'estado', 'enviada', 'vista', 'respuesta', 'anticipoPagado', 'seguimiento'].forEach(function (k) { delete d[k]; });
    d.id = null; d.ivaPct = num(c.ivaPct); d.lineas.forEach(function (l) { l.id = DP.uid(); });
    return d;
  }
  var edTimer;
  function persist() { clearTimeout(edTimer); edTimer = setTimeout(function () { S.set('editor', E); }, 250); }
  function persistNow() { clearTimeout(edTimer); S.set('editor', E); }

  function renderEditor() {
    E = S.get('editor') || blank();
    var orig = E.id && qById(E.id);
    $('.js-ed-kicker').textContent = orig ? 'Editando ' + orig.folio : 'Nueva cotización';
    renderCliente(); renderLines(); renderCond(); renderSum();
  }
  function renderCliente() {
    var c = E.cliente, saved = E.clienteId && cById(E.clienteId);
    DP.html($('.js-ed-cliente'), h`
      <div class="card__title"><h2><span class="step">1</span>Cliente y trabajo</h2>${saved ? h`<span class="badge badge--ok">${DP.icon('check')}Cliente guardado</span>` : h`<span class="badge">Cliente nuevo</span>`}</div>
      <div class="clisearch">
        <label class="search"><span class="sr">Buscar cliente guardado</span>${DP.icon('search')}<input class="in js-cq" type="search" placeholder="Buscar cliente guardado…" autocomplete="off" aria-controls="cli-res"></label>
        <div class="clires js-cres" id="cli-res" hidden></div>
      </div>
      <div class="grid grid--2 g2">
        <label class="field"><span>Nombre o empresa *</span><input class="in" name="nombre" data-c value="${c.nombre}" maxlength="80" autocomplete="off" required></label>
        <label class="field"><span>WhatsApp (10 dígitos)</span><input class="in" name="tel" data-c value="${c.tel}" type="tel" inputmode="tel" maxlength="16" autocomplete="off"></label>
        <label class="field"><span>Correo (opcional)</span><input class="in" name="email" data-c value="${c.email}" type="email" autocomplete="off"></label>
        <label class="field"><span>Colonia</span><input class="in" name="colonia" data-c value="${c.colonia}" list="colonias" autocomplete="off"></label>
      </div>
      <label class="field"><span>Dirección de la obra</span><input class="in" name="dir" data-c value="${c.dir}" maxlength="120" autocomplete="off"></label>
      <label class="field field--last"><span>Trabajo a cotizar *</span><input class="in" name="titulo" data-q value="${E.titulo}" maxlength="90" placeholder="Ej. Impermeabilización de azotea" required></label>
      ${saved ? h`<button type="button" class="linkb js-cunlink">Usar otro cliente</button>` : ''}`);
  }
  function unitOpts(sel) { var u = UNIDADES.slice(); if (sel && u.indexOf(sel) < 0) u.push(sel); return u.map(function (x) { return h`<option ${x === sel ? raw('selected') : ''}>${x}</option>`; }); }
  function renderLines() {
    var box = $('.js-lines');
    $('.js-ed-n').textContent = E.lineas.length ? E.lineas.length + (E.lineas.length === 1 ? ' concepto' : ' conceptos') : '';
    if (!E.lineas.length) { DP.html(box, h`<div class="empty empty--sm js-noline">${ic('hard')}<p>Aún no hay conceptos. Agrégalos del catálogo o escribe uno libre.</p></div>`); return; }
    DP.html(box, h`<div class="lhead" aria-hidden="true"><span>Concepto</span><span>Cantidad</span><span>Unidad</span><span>Precio unitario</span><span class="r">Importe</span><span></span></div>
      <ol class="lines">${E.lineas.map(function (l, i) { return h`<li class="line" data-i="${i}">
        <div class="line__desc">
          <label><span class="sr">Concepto ${i + 1}</span><input class="in" data-l="${i}" data-f="desc" value="${l.desc}" maxlength="120" placeholder="Descripción del concepto"></label>
          <label><span class="sr">Detalle del concepto ${i + 1}</span><input class="in in--det" data-l="${i}" data-f="det" value="${l.det || ''}" maxlength="160" placeholder="Detalle (opcional)"></label>
        </div>
        <label class="line__cant"><span class="lbl-m">Cantidad</span><input class="in num" type="number" inputmode="decimal" min="0" step="any" data-l="${i}" data-f="cant" value="${l.cant}"></label>
        <label class="line__uni"><span class="lbl-m">Unidad</span><select class="in" data-l="${i}" data-f="unidad">${unitOpts(l.unidad)}</select></label>
        <label class="line__precio"><span class="lbl-m">Precio unitario</span><span class="pfx"><span aria-hidden="true">$</span><input class="in num" type="number" inputmode="decimal" min="0" step="any" data-l="${i}" data-f="precio" value="${l.precio}"></span></label>
        <div class="line__imp"><span class="lbl-m" aria-hidden="true">Importe</span><b class="num js-imp" data-imp="${i}">${DP.money(num(l.cant) * num(l.precio))}</b></div>
        <div class="line__act">
          <button type="button" class="b b--ghost b--icon b--sm" data-mv="-1" data-i="${i}" aria-label="${'Subir ' + (l.desc || 'concepto ' + (i + 1))}" ${i === 0 ? raw('disabled') : ''}>${ic('up')}</button>
          <button type="button" class="b b--ghost b--icon b--sm" data-mv="1" data-i="${i}" aria-label="${'Bajar ' + (l.desc || 'concepto ' + (i + 1))}" ${i === E.lineas.length - 1 ? raw('disabled') : ''}>${ic('down')}</button>
          <button type="button" class="b b--ghost b--icon b--sm b--bad" data-rm="${i}" aria-label="${'Quitar ' + (l.desc || 'concepto ' + (i + 1))}">${DP.icon('trash')}</button>
        </div>
      </li>`; })}</ol>`);
  }
  function renderCond() {
    DP.html($('.js-ed-cond'), h`
      <div class="card__title"><h2><span class="step">3</span>Condiciones</h2></div>
      <div class="grid grid--2 g2">
        <label class="field"><span>Vigencia (días)</span><input class="in" type="number" min="1" max="120" inputmode="numeric" name="vigencia" data-q value="${E.vigencia}"></label>
        <label class="field"><span>Tiempo de entrega</span><input class="in" name="entrega" data-q value="${E.entrega}" maxlength="80"></label>
      </div>
      <label class="field field--last"><span>Notas y condiciones (una por renglón)</span><textarea class="in" name="notas" data-q rows="4" maxlength="900">${E.notas}</textarea></label>`);
  }
  function renderSum() {
    DP.html($('.js-ed-sum'), h`
      <h2>Resumen</h2>
      <dl class="sum">
        <div><dt>Subtotal</dt><dd class="num js-s-sub"></dd></div>
        <div><dt><label class="inl">Descuento <input class="in in--xs" type="number" min="0" max="100" step="any" inputmode="decimal" name="descPct" data-q value="${E.descPct}" aria-label="Descuento en porcentaje"> %</label></dt><dd class="num js-s-desc"></dd></div>
        <div><dt><label class="inl"><span class="switch"><input type="checkbox" name="iva" data-q ${E.iva ? raw('checked') : ''}><span></span></span>IVA ${E.ivaPct}%</label></dt><dd class="num js-s-iva"></dd></div>
        <div class="sum__total"><dt>Total</dt><dd class="num js-s-total"></dd></div>
        <div><dt><label class="inl">Anticipo <input class="in in--xs" type="number" min="0" max="100" step="1" inputmode="numeric" name="anticipo" data-q value="${E.anticipo}" aria-label="Anticipo en porcentaje"> %</label></dt><dd class="num js-s-ant"></dd></div>
      </dl>
      <p class="util js-s-util"></p>
      <div class="sumbtns">
        <button type="button" class="b b--wa b--block js-ed-send">${DP.icon('wa')}Guardar y enviar por WhatsApp</button>
        <button type="button" class="b b--pri b--block js-ed-save">${DP.icon('check')}Guardar</button>
        <button type="button" class="b b--block js-ed-pdf">${ic('pdf')}Guardar y ver PDF</button>
      </div>
      <p class="muted small js-s-vence"></p>`);
    updateSum();
  }
  function updateSum() {
    var t = calc(E);
    $('.js-s-sub').textContent = DP.money(t.sub);
    $('.js-s-desc').textContent = t.desc ? '−' + DP.money(t.desc) : DP.money(0);
    $('.js-s-iva').textContent = DP.money(t.iva);
    $('.js-s-total').textContent = DP.money(t.total);
    $('.js-s-ant').textContent = DP.money(t.anticipo);
    var pct = t.base ? Math.round(t.util / t.base * 100) : 0;
    DP.html($('.js-s-util'), t.costo ? h`<span>Utilidad estimada <b class="num">${DP.money(t.util)}</b> (${pct}%)</span><small>Solo tú la ves; no sale en la cotización.</small>` : h`<small>Agrega conceptos con costo para ver tu utilidad estimada.</small>`);
    $('.js-s-vence').textContent = 'Si la envías hoy, vale hasta el ' + fecha(Date.now() + (num(E.vigencia) || 15) * DAY) + '.';
    E.lineas.forEach(function (l, i) { var el = $('[data-imp="' + i + '"]'); if (el) el.textContent = DP.money(num(l.cant) * num(l.precio)); });
  }

  var ed = $('.js-editor');
  ed.addEventListener('input', function (e) {
    var t = e.target;
    if (t.classList.contains('js-cq')) { cliResults(t.value); return; }
    if (t.hasAttribute('data-c')) { E.cliente[t.name] = t.value; t.removeAttribute('aria-invalid'); }
    else if (t.hasAttribute('data-q')) { E[t.name] = t.type === 'checkbox' ? t.checked : (t.type === 'number' ? num(t.value) : t.value); t.removeAttribute('aria-invalid'); }
    else if (t.hasAttribute('data-l')) { var l = E.lineas[+t.dataset.l]; if (!l) return; l[t.dataset.f] = t.type === 'number' ? num(t.value) : t.value; t.removeAttribute('aria-invalid'); }
    else return;
    updateSum(); persist();
  });
  ed.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'iva' && t.hasAttribute('data-q')) { E.iva = t.checked; updateSum(); persist(); }
    if (t.dataset.f === 'unidad') { E.lineas[+t.dataset.l].unidad = t.value; persist(); }
  });
  ed.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mv) { var i = +b.dataset.i, j = i + +b.dataset.mv, x = E.lineas[i]; E.lineas[i] = E.lineas[j]; E.lineas[j] = x; renderLines(); persistNow(); var nb = $('[data-mv="' + b.dataset.mv + '"][data-i="' + j + '"]'); if (nb && !nb.disabled) nb.focus(); }
    else if (b.dataset.rm != null) { var rm = E.lineas.splice(+b.dataset.rm, 1)[0]; renderLines(); updateSum(); persistNow(); DP.toast('Quitaste: ' + (rm.desc || 'concepto')); }
    else if (b.classList.contains('js-add-cat')) pickCatalog();
    else if (b.classList.contains('js-add-free')) { E.lineas.push({ id: DP.uid(), cid: null, desc: '', det: '', unidad: 'servicio', cant: 1, precio: 0, costo: 0 }); renderLines(); updateSum(); persistNow(); var inp = $('[data-l="' + (E.lineas.length - 1) + '"][data-f="desc"]'); if (inp) inp.focus(); }
    else if (b.dataset.pick) { var c = cById(b.dataset.pick); E.clienteId = c.id; E.cliente = { nombre: c.nombre, tel: c.tel, email: c.email, colonia: c.colonia, dir: c.dir }; renderCliente(); persistNow(); var ti = $('[name="titulo"][data-q]'); if (ti) ti.focus(); }
    else if (b.classList.contains('js-cunlink')) { E.clienteId = null; E.cliente = { nombre: '', tel: '', email: '', colonia: '', dir: '' }; renderCliente(); persistNow(); $('.js-cq').focus(); }
    else if (b.classList.contains('js-ed-save')) finish('save');
    else if (b.classList.contains('js-ed-send')) finish('send');
    else if (b.classList.contains('js-ed-pdf')) finish('pdf');
  });
  ed.addEventListener('keydown', function (e) {
    if (e.target.classList.contains('js-cq') && e.key === 'Enter') { e.preventDefault(); var f = $('.js-cres [data-pick]'); if (f) f.click(); }
    if (e.target.classList.contains('js-cq') && e.key === 'Escape') { $('.js-cres').hidden = true; }
  });
  function cliResults(v) {
    var box = $('.js-cres'), qn = DP.norm(v).trim();
    if (!qn) { box.hidden = true; return; }
    var l = clients().filter(function (c) { return DP.norm(c.nombre + ' ' + c.tel + ' ' + c.colonia).indexOf(qn) >= 0; }).slice(0, 6);
    DP.html(box, l.length ? h`${l.map(function (c) { return h`<button type="button" class="clires__i" data-pick="${c.id}"><b>${c.nombre}</b><small>${c.colonia}${c.tel ? ' · ' + telTxt(c.tel) : ''}</small></button>`; })}`
      : h`<p class="muted small clires__none">Sin coincidencias. Escribe sus datos abajo y se guardará como cliente nuevo.</p>`);
    box.hidden = false;
  }
  $('.js-ed-reset').addEventListener('click', function () {
    var dirty = E && (E.lineas.length || E.cliente.nombre || E.titulo);
    (dirty ? DP.confirm('Se descartará lo que llevas en esta cotización (lo ya guardado no se pierde).', 'Empezar de nuevo') : Promise.resolve(true)).then(function (ok) {
      if (!ok) return; S.set('editor', null); renderEditor(); DP.toast('Cotización en blanco');
    });
  });

  function pickCatalog() {
    var body = document.createElement('div'), st = { q: '', cat: '' }, added = 0;
    DP.html(body, h`
      <label class="search"><span class="sr">Buscar en el catálogo</span>${DP.icon('search')}<input class="in js-pq" type="search" placeholder="Buscar concepto" autocomplete="off"></label>
      <div class="chips js-pcats" role="toolbar" aria-label="Categoría"></div>
      <p class="small muted js-padded" aria-live="polite">Toca un concepto para agregarlo. Puedes agregar varios.</p>
      <div class="plist js-plist"></div>`);
    function draw() {
      var cats = [''].concat(CATS.filter(function (c) { return catalog().some(function (k) { return k.cat === c; }); }));
      DP.html($('.js-pcats', body), h`${cats.map(function (c) { return h`<button type="button" class="chip" data-c="${c}" aria-pressed="${st.cat === c}">${c || 'Todo'}</button>`; })}`);
      var qn = DP.norm(st.q).trim();
      var l = catalog().filter(function (k) { return (!st.cat || k.cat === st.cat) && (!qn || DP.norm(k.nombre + ' ' + k.det + ' ' + k.cat).indexOf(qn) >= 0); });
      DP.html($('.js-plist', body), l.length ? h`${l.map(function (k) {
        var n = E.lineas.filter(function (x) { return x.cid === k.id; }).length;
        return h`<button type="button" class="pitem" data-k="${k.id}"><span><b>${k.nombre}</b><small>${k.cat} · ${k.det}</small></span><span class="pitem__p num">${DP.money(k.precio)}<small>/${k.unidad}</small></span><span class="pitem__add" aria-hidden="true">${n ? DP.icon('check') : DP.icon('plus')}</span>${n ? h`<span class="sr">(ya agregado)</span>` : ''}</button>`; })}`
        : h`<div class="empty empty--sm"><p>No hay conceptos con esa búsqueda.</p><a class="b b--sm" href="#catalogo" data-closeall>Ir al catálogo</a></div>`);
    }
    body.addEventListener('input', function (e) { if (e.target.classList.contains('js-pq')) { st.q = e.target.value; draw(); } });
    body.addEventListener('click', function (e) {
      var c = e.target.closest('[data-c]'); if (c) { st.cat = c.dataset.c; draw(); return; }
      if (e.target.closest('[data-closeall]')) { body.closest('dialog').close(); return; }
      var b = e.target.closest('[data-k]'); if (!b) return;
      var k = catalog().filter(function (x) { return x.id === b.dataset.k; })[0];
      E.lineas.push({ id: DP.uid(), cid: k.id, desc: k.nombre, det: k.det, unidad: k.unidad, cant: 1, precio: k.precio, costo: k.costo });
      added++; persistNow(); draw();
      $('.js-padded', body).textContent = added + (added === 1 ? ' concepto agregado' : ' conceptos agregados') + '. Ajusta las cantidades al cerrar.';
      var nb = $('[data-k="' + k.id + '"]', body); if (nb) nb.focus();
    });
    draw();
    DP.modal({ title: 'Agregar del catálogo', body: body, actions: [{ label: 'Listo', kind: 'pri', value: true }] }).then(function () {
      renderLines(); updateSum();
      if (added) { var inp = $('[data-l="' + (E.lineas.length - added) + '"][data-f="cant"]'); if (inp) { inp.focus(); inp.select(); } }
    });
  }

  function validate() {
    var bad = [];
    var mark = function (el) { if (el) { el.setAttribute('aria-invalid', 'true'); bad.push(el); } };
    if (!E.cliente.nombre.trim()) mark($('[name="nombre"][data-c]'));
    var d = digits(E.cliente.tel);
    if (E.cliente.tel && !(d.length === 10 || (d.length === 12 && d.indexOf('52') === 0))) mark($('[name="tel"][data-c]'));
    if (E.cliente.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(E.cliente.email)) mark($('[name="email"][data-c]'));
    if (!E.titulo.trim()) mark($('[name="titulo"][data-q]'));
    E.lineas.forEach(function (l, i) {
      if (!String(l.desc).trim()) mark($('[data-l="' + i + '"][data-f="desc"]'));
      if (!(num(l.cant) > 0)) mark($('[data-l="' + i + '"][data-f="cant"]'));
      if (num(l.precio) < 0) mark($('[data-l="' + i + '"][data-f="precio"]'));
    });
    if (!(num(E.vigencia) >= 1)) mark($('[name="vigencia"][data-q]'));
    if (num(E.descPct) < 0 || num(E.descPct) > 100) mark($('[name="descPct"][data-q]'));
    if (num(E.anticipo) < 0 || num(E.anticipo) > 100) mark($('[name="anticipo"][data-q]'));
    if (!E.lineas.length) { DP.toast('Agrega al menos un concepto', 'bad'); if (!bad.length) { $('.js-add-cat').focus(); return false; } }
    if (bad.length) {
      var msgs = { nombre: 'Escribe el nombre del cliente', tel: 'El WhatsApp debe tener 10 dígitos', email: 'Revisa el correo', titulo: 'Escribe qué trabajo se cotiza', desc: 'Falta la descripción de un concepto', cant: 'La cantidad debe ser mayor a 0' };
      DP.toast(msgs[bad[0].name] || msgs[bad[0].dataset.f] || 'Revisa los campos marcados', 'bad');
      bad[0].focus(); return false;
    }
    return E.lineas.length > 0;
  }
  function upsertClient() {
    var c = E.cliente, list = clients(), cl = E.clienteId && cById(E.clienteId);
    if (!cl) cl = list.filter(function (x) { return DP.norm(x.nombre) === DP.norm(c.nombre) || (c.tel && digits(x.tel) === digits(c.tel)); })[0];
    if (cl) {
      ['tel', 'email', 'colonia', 'dir'].forEach(function (k) { if (c[k] && !cl[k]) cl[k] = c[k]; });
      S.set('clientes', list.map(function (x) { return x.id === cl.id ? cl : x; }));
    } else {
      cl = { id: 'c' + DP.uid(), nombre: c.nombre.trim(), tel: c.tel, email: c.email, colonia: c.colonia, dir: c.dir, rfc: '', notas: '', alta: Date.now() };
      S.set('clientes', [cl].concat(list));
    }
    return cl;
  }
  function finish(mode) {
    if (!validate()) return;
    var cl = upsertClient(), now = Date.now(), q = E.id && qById(E.id), nuevo = !q;
    var data = JSON.parse(JSON.stringify(E));
    data.titulo = data.titulo.trim(); data.cliente.nombre = data.cliente.nombre.trim(); data.clienteId = cl.id;
    if (q) { q = Object.assign(q, data, { upd: now }); }
    else { var n = S.update('folio', function (f) { return (f || 100) + 1; }); q = Object.assign(data, { id: 'q' + DP.uid(), folio: (cfg().prefijo || 'COT-') + String(n).padStart(4, '0'), ts: now, upd: now, estado: 'borrador' }); }
    if (mode === 'send') { if (q.estado === 'borrador' || estado(q) === 'vencida') { q.estado = 'enviada'; q.enviada = now; } }
    saveQuote(q);
    S.set('editor', null);
    if (mode === 'send') { openWA(q.cliente.tel, msgEnvio(q)); DP.toast(q.folio + ' guardada y lista para enviar en WhatsApp', 'ok'); }
    else DP.toast(q.folio + (nuevo ? ' guardada' : ' actualizada'), 'ok');
    location.hash = mode === 'pdf' || mode === 'send' ? '#ver/' + q.id : '#cotizaciones';
  }

  /* =====================================================
     DOCUMENTO (pantalla e impresión)
     ===================================================== */
  function docHTML(q) {
    var t = calc(q), c = cfg(), e = estado(q);
    var notas = String(q.notas || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    return h`<article class="doc">
      ${e === 'aceptada' || e === 'rechazada' || e === 'vencida' ? h`<span class="doc__stamp doc__stamp--${e}" aria-hidden="true">${EST_TXT[e]}</span>` : ''}
      <header class="doc__head">
        <div class="doc__brand"><span class="doc__logo">${LOGO}</span><div><b>${c.nombre}</b><small>${c.lema}</small><small>${c.direccion}</small><small>${[telTxt(c.whatsapp) ? 'WhatsApp ' + telTxt(c.whatsapp) : '', c.email, c.rfc ? 'RFC ' + c.rfc : ''].filter(Boolean).join(' · ')}</small></div></div>
        <div class="doc__meta"><p class="doc__kind">Cotización</p><p class="doc__folio mono">${q.folio}</p>
          <dl><div><dt>Fecha</dt><dd>${fecha(q.enviada || q.ts)}</dd></div><div><dt>Válida hasta</dt><dd>${fecha(venceTs(q))}</dd></div></dl></div>
      </header>
      <div class="doc__parties">
        <div><h3>Cliente</h3><p><b>${q.cliente.nombre}</b>${q.cliente.tel ? h`<br>Tel. ${telTxt(q.cliente.tel)}` : ''}${q.cliente.email ? h`<br>${q.cliente.email}` : ''}${q.cliente.dir || q.cliente.colonia ? h`<br>${[q.cliente.dir, q.cliente.colonia].filter(Boolean).join(', ')}` : ''}</p></div>
        <div><h3>Trabajo</h3><p><b>${q.titulo}</b>${q.entrega ? h`<br>Entrega: ${q.entrega}` : ''}<br>Atiende: ${c.responsable}</p></div>
      </div>
      <table class="doc__tbl">
        <thead><tr><th class="c-n">#</th><th>Concepto</th><th class="r">Cantidad</th><th class="r c-pu">P. unitario</th><th class="r">Importe</th></tr></thead>
        <tbody>${q.lineas.map(function (l, i) { return h`<tr><td class="c-n">${i + 1}</td><td><b>${l.desc}</b>${l.det ? h`<small>${l.det}</small>` : ''}<small class="pu-m">${DP.money(l.precio)} por ${l.unidad}</small></td><td class="r num">${fmtQty(l.cant)} ${l.unidad}</td><td class="r num c-pu">${DP.money(l.precio)}</td><td class="r num">${DP.money(num(l.cant) * num(l.precio))}</td></tr>`; })}</tbody>
      </table>
      <div class="doc__foot">
        <div class="doc__terms">
          <h3>Condiciones</h3>
          <ul>${notas.map(function (n) { return h`<li>${n}</li>`; })}${num(q.anticipo) ? h`<li><b>Anticipo del ${q.anticipo}%: ${DP.money(t.anticipo)}</b>; resto ${DP.money(t.total - t.anticipo)} al terminar.</li>` : ''}${c.datosPago ? h`<li>${c.datosPago}</li>` : ''}</ul>
        </div>
        <table class="doc__totals"><tbody>
          <tr><th>Subtotal</th><td class="num">${DP.money(t.sub)}</td></tr>
          ${t.desc ? h`<tr><th>Descuento ${q.descPct}%</th><td class="num">−${DP.money(t.desc)}</td></tr>` : ''}
          ${q.iva ? h`<tr><th>IVA ${q.ivaPct}%</th><td class="num">${DP.money(t.iva)}</td></tr>` : ''}
          <tr class="doc__total"><th>Total${q.iva ? '' : ' (sin IVA)'}</th><td class="num">${DP.money(t.total)}</td></tr>
        </tbody></table>
      </div>
      <div class="doc__sign">
        <div class="doc__qr"><span class="js-docqr" aria-hidden="true"></span><small>Escanea para verla y aceptarla en línea</small></div>
        <div class="doc__line">${q.respuesta && q.estado === 'aceptada' ? h`<b class="doc__signed">${q.respuesta.nombre}</b><small>Aceptada ${q.respuesta.via === 'cliente' ? 'en línea' : ''} el ${fecha(q.respuesta.ts)}</small>` : h`<span></span><small>Nombre y firma de aceptación</small>`}</div>
        <div class="doc__line"><span class="doc__signed doc__signed--us">${c.responsable}</span><small>${c.nombre}</small></div>
      </div>
    </article>`;
  }
  function fillQR(root, q) { DP.qr(pubLink(q), 120).then(function (svg) { var el = $('.js-docqr', root); if (el) el.innerHTML = svg; }).catch(function () {}); }
  function printDoc(q) {
    var pa = $('.js-print');
    DP.html(pa, docHTML(q));
    DP.qr(pubLink(q), 120).then(function (svg) { $('.js-docqr', pa).innerHTML = svg; }).catch(function () {}).then(function () {
      document.body.classList.add('is-printing');
      var t0 = document.title; document.title = q.folio + ' ' + q.cliente.nombre;
      window.print();
      setTimeout(function () { document.body.classList.remove('is-printing'); document.title = t0; }, 300);
    });
  }

  function routeId() { return (location.hash.split('/')[1] || '').split('?')[0]; }
  function renderVer() {
    var all = quotes(), q = qById(routeId()) || all.slice().sort(function (a, b) { return b.ts - a.ts; })[0], box = $('.js-ver');
    if (!q) { DP.html(box, h`<div class="empty">${ic('doc')}<p>No hay cotizaciones todavía.</p><a class="b b--pri" href="#nueva">Hacer una</a></div>`); return; }
    var e = estado(q), locked = q.estado === 'aceptada' || q.estado === 'rechazada';
    DP.html(box, h`
      <div class="vbar no-print">
        <a class="b b--ghost" href="#cotizaciones">${ic('back')}Cotizaciones</a>
        <span class="vbar__st">${badge(q)}</span>
        <span class="spacer"></span>
        <button type="button" class="b b--pri js-v-print">${ic('pdf')}Imprimir o guardar PDF</button>
        ${e === 'borrador' || e === 'vencida' ? h`<button type="button" class="b b--wa js-v-send">${DP.icon('wa')}${e === 'vencida' ? 'Renovar y enviar' : 'Enviar por WhatsApp'}</button>` : h`<button type="button" class="b b--wa js-v-resend">${DP.icon('wa')}Reenviar</button>`}
        <a class="b" href="${'#cliente/' + q.id}">${ic('eye')}Vista del cliente</a>
        ${locked ? '' : h`<button type="button" class="b js-v-edit">${DP.icon('edit')}Editar</button>`}
        <button type="button" class="b js-v-more" aria-label="Más acciones">${DP.icon('menu')}Más</button>
      </div>
      <div class="paper">${docHTML(q)}</div>`);
    fillQR(box, q);
    $('.js-v-print', box).addEventListener('click', function () { printDoc(q); });
    var s = $('.js-v-send', box); if (s) s.addEventListener('click', function () { quoteAction(q.id, e === 'vencida' ? 'renew' : 'send'); });
    var rs = $('.js-v-resend', box); if (rs) rs.addEventListener('click', function () { openWA(q.cliente.tel, msgEnvio(q)); });
    var ed2 = $('.js-v-edit', box); if (ed2) ed2.addEventListener('click', function () { quoteAction(q.id, 'edit'); });
    $('.js-v-more', box).addEventListener('click', function () { openQuote(q.id); });
  }

  /* =====================================================
     VISTA DEL CLIENTE (lo que abre desde WhatsApp)
     ===================================================== */
  function renderPub() {
    var box = $('.js-pub'), all = quotes();
    var q = qById(routeId()) || all.filter(function (x) { return estado(x) === 'enviada'; }).sort(function (a, b) { return b.enviada - a.enviada; })[0] || all[0];
    if (!q) { DP.html(box, h`<div class="empty"><p>Esta cotización ya no está disponible.</p></div>`); return; }
    if (q.estado === 'enviada' && !q.vista) { q.vista = Date.now(); saveQuote(q); }
    var t = calc(q), c = cfg(), e = estado(q), dr = diasRest(q);
    var notas = String(q.notas || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    DP.html(box, h`
      <p class="pubnote no-print">${ic('eye')}<span><b>Vista del cliente:</b> así abre ${q.cliente.nombre.split(' ')[0]} su cotización desde WhatsApp.</span><a href="${'#ver/' + q.id}">Volver al panel</a></p>
      <div class="pub">
        <header class="pub__brand"><span class="doc__logo">${LOGO}</span><div><b>${c.nombre}</b><small>${c.lema}</small></div></header>
        <div class="pub__hero">
          <p class="kicker">Cotización <span class="mono">${q.folio}</span></p>
          <h1>${q.titulo}</h1>
          <p class="pub__for">Para ${q.cliente.nombre} · ${fecha(q.enviada || q.ts)}</p>
          <p class="pub__total num">${DP.money(t.total)}<small>${q.iva ? 'IVA incluido' : 'Sin IVA'}</small></p>
          ${num(q.anticipo) ? h`<p class="pub__ant">Anticipo para iniciar: <b class="num">${DP.money(t.anticipo)}</b> (${q.anticipo}%)</p>` : ''}
          ${e === 'enviada' ? h`<p class="pub__valid ${dr <= 3 ? 'is-soon' : ''}">${DP.icon('clock')}Válida hasta el ${fecha(venceTs(q))} · ${dr === 1 ? 'queda 1 día' : 'quedan ' + dr + ' días'}</p>` : ''}
        </div>
        ${e === 'aceptada' ? h`<div class="pub__state pub__state--ok" role="status"><b>${DP.icon('check')}¡Cotización aceptada!</b><p>${q.respuesta ? q.respuesta.nombre + ' la aceptó el ' + fecha(q.respuesta.ts) + '. ' : ''}${num(q.anticipo) ? 'Para apartar la fecha, el anticipo es de ' + DP.money(t.anticipo) + '. ' + c.datosPago : 'Te confirmamos la fecha de inicio por WhatsApp.'}</p><button type="button" class="b b--wa js-p-tellacc">${DP.icon('wa')}Avisar por WhatsApp</button></div>` : ''}
        ${e === 'rechazada' ? h`<div class="pub__state" role="status"><b>Gracias por avisarnos.</b><p>Si cambias de opinión o quieres ajustar algo, escríbenos y la actualizamos.</p><button type="button" class="b b--wa js-p-ask">${DP.icon('wa')}Escribir por WhatsApp</button></div>` : ''}
        ${e === 'vencida' ? h`<div class="pub__state pub__state--warn" role="status"><b>Esta cotización venció el ${fecha(venceTs(q))}.</b><p>Los precios pueden haber cambiado. Pide una actualización y te la mandamos.</p><button type="button" class="b b--wa js-p-renew">${DP.icon('wa')}Pedir actualización</button></div>` : ''}
        ${e === 'borrador' ? h`<div class="pub__state pub__state--warn" role="status"><b>Todavía es borrador.</b><p>Envíala desde el panel para que tu cliente pueda aceptarla.</p></div>` : ''}

        <section class="pub__card" aria-labelledby="pub-inc"><h2 id="pub-inc">Qué incluye</h2>
          <ul class="pub__lines">${q.lineas.map(function (l) { return h`<li><span><b>${l.desc}</b>${l.det ? h`<small>${l.det}</small>` : ''}<small class="num">${fmtQty(l.cant)} ${l.unidad} × ${DP.money(l.precio)}</small></span><b class="num">${DP.money(num(l.cant) * num(l.precio))}</b></li>`; })}</ul>
          <dl class="sum sum--pub">
            <div><dt>Subtotal</dt><dd class="num">${DP.money(t.sub)}</dd></div>
            ${t.desc ? h`<div><dt>Descuento ${q.descPct}%</dt><dd class="num">−${DP.money(t.desc)}</dd></div>` : ''}
            ${q.iva ? h`<div><dt>IVA ${q.ivaPct}%</dt><dd class="num">${DP.money(t.iva)}</dd></div>` : ''}
            <div class="sum__total"><dt>Total</dt><dd class="num">${DP.money(t.total)}</dd></div>
          </dl>
        </section>
        <section class="pub__card" aria-labelledby="pub-cond"><h2 id="pub-cond">Condiciones</h2>
          <ul class="pub__terms">${q.entrega ? h`<li><b>Entrega:</b> ${q.entrega}</li>` : ''}${notas.map(function (n) { return h`<li>${n}</li>`; })}</ul>
          <p class="small muted">Atiende: ${c.responsable} · ${c.direccion}</p>
        </section>
        <div class="pub__actions no-print">
          ${e === 'enviada' ? h`<button type="button" class="b b--ok b--lg js-p-acc">${ic('thumb')}Aceptar cotización</button>` : ''}
          <button type="button" class="b b--wa js-p-ask">${DP.icon('wa')}Tengo una duda</button>
          <button type="button" class="b js-p-pdf">${ic('pdf')}Descargar PDF</button>
        </div>
        ${e === 'enviada' ? h`<button type="button" class="b b--ghost b--bad js-p-rej no-print pub__rej">No me interesa</button>` : ''}
      </div>`);
    box.onclick = function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.classList.contains('js-p-acc')) acceptFlow(q);
      else if (b.classList.contains('js-p-rej')) askReject(q.cliente.nombre).then(function (r) {
        if (!r) return; var cur = qById(q.id); cur.estado = 'rechazada'; cur.respuesta = Object.assign({ ts: Date.now(), via: 'cliente' }, r); saveQuote(cur); DP.toast('Gracias, avisamos a ' + c.nombre);
      });
      else if (b.classList.contains('js-p-ask')) openWA(c.whatsapp, 'Hola, tengo una duda sobre la cotización ' + q.folio + ' (' + q.titulo + '): ');
      else if (b.classList.contains('js-p-renew')) openWA(c.whatsapp, 'Hola, la cotización ' + q.folio + ' (' + q.titulo + ') ya venció. ¿Me pueden mandar una actualizada?');
      else if (b.classList.contains('js-p-tellacc')) openWA(c.whatsapp, 'Hola, acabo de aceptar la cotización ' + q.folio + ' (' + q.titulo + '). ¿Cuándo podemos empezar?');
      else if (b.classList.contains('js-p-pdf')) printDoc(qById(q.id) || q);
    };
  }
  function acceptFlow(q) {
    var t = calc(q);
    DP.modal({ title: 'Aceptar cotización', body: h`
      <p>Vas a aceptar <b>${q.titulo}</b> por <b class="num">${DP.money(t.total)}</b>${num(q.anticipo) ? h`, con anticipo de <b class="num">${DP.money(t.anticipo)}</b>` : ''}.</p>
      <label class="field"><span>Tu nombre</span><input class="in" name="nombre" value="${q.cliente.nombre}" maxlength="80" autocomplete="name" required></label>
      <label class="field"><span>¿Cuándo te gustaría empezar? (opcional)</span><textarea class="in" name="comentario" rows="2" maxlength="240" placeholder="Ej. a partir del lunes por la mañana"></textarea></label>
      <label class="row check"><input type="checkbox" name="ok"><span>Estoy de acuerdo con los conceptos, el precio y las condiciones.</span></label>
      <p class="small bad js-acc-err" hidden role="alert">Escribe tu nombre y marca la casilla para aceptar.</p>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Aceptar cotización', kind: 'ok', value: function (b) {
        var d = DP.formData(b);
        if (!d.nombre || !d.ok) { $('.js-acc-err', b).hidden = false; (d.nombre ? $('[name="ok"]', b) : $('[name="nombre"]', b)).focus(); return false; }
        return d;
      } }] }).then(function (d) {
      if (!d) return;
      var cur = qById(q.id); cur.estado = 'aceptada'; cur.respuesta = { ts: Date.now(), nombre: d.nombre, comentario: d.comentario, via: 'cliente' }; saveQuote(cur);
      DP.toast('¡Gracias! Tu aceptación quedó registrada', 'ok');
    });
  }

  /* =====================================================
     CATÁLOGO
     ===================================================== */
  var K = { q: '', cat: '' };
  function usage() { var m = {}; quotes().forEach(function (q) { q.lineas.forEach(function (l) { if (l.cid) m[l.cid] = (m[l.cid] || 0) + 1; }); }); return m; }
  function renderCatalog() {
    var all = catalog(), used = usage();
    var cats = [''].concat(CATS.concat(all.map(function (k) { return k.cat; })).filter(function (c, i, a) { return a.indexOf(c) === i && all.some(function (k) { return k.cat === c; }); }));
    DP.html($('.js-kcats'), h`${cats.map(function (c) { return h`<button type="button" class="chip" data-c="${c}" aria-pressed="${K.cat === c}">${c || 'Todo'} <span class="chip__n">${c ? all.filter(function (k) { return k.cat === c; }).length : all.length}</span></button>`; })}`);
    var qn = DP.norm(K.q).trim();
    var l = all.filter(function (k) { return (!K.cat || k.cat === K.cat) && (!qn || DP.norm(k.nombre + ' ' + k.det + ' ' + k.cat).indexOf(qn) >= 0); });
    $('.js-kcount').textContent = l.length + (l.length === 1 ? ' concepto' : ' conceptos');
    DP.html($('.js-klist'), l.length ? h`${l.map(function (k) {
      var m = k.precio ? Math.round((k.precio - k.costo) / k.precio * 100) : 0;
      return h`<tr>
        <td class="kname"><b>${k.nombre}</b><small>${k.cat}${k.det ? ' · ' + k.det : ''}</small></td>
        <td data-l="Unidad">${k.unidad}</td>
        <td data-l="Precio" class="r num"><b>${DP.money(k.precio)}</b></td>
        <td data-l="Costo" class="r num">${k.costo ? DP.money(k.costo) : '—'}</td>
        <td data-l="Margen" class="r"><span class="badge ${m >= 40 ? 'badge--ok' : m >= 25 ? '' : 'badge--warn'}">${k.costo ? m + '%' : '—'}</span></td>
        <td data-l="Usado" class="r num">${used[k.id] || 0}</td>
        <td class="kact"><button type="button" class="b b--sm b--icon b--ghost" data-kedit="${k.id}" aria-label="${'Editar ' + k.nombre}">${DP.icon('edit')}</button><button type="button" class="b b--sm b--icon b--ghost b--bad" data-kdel="${k.id}" aria-label="${'Borrar ' + k.nombre}">${DP.icon('trash')}</button></td>
      </tr>`; })}` : h`<tr><td colspan="7"><div class="empty empty--sm"><p>No hay conceptos con esa búsqueda.</p></div></td></tr>`);
  }
  function editConcept(k) {
    var isNew = !k; k = k || { nombre: '', cat: K.cat || CATS[0], unidad: 'm²', precio: '', costo: '', det: '' };
    var cats = CATS.concat(catalog().map(function (x) { return x.cat; })).filter(function (c, i, a) { return a.indexOf(c) === i; });
    DP.modal({ title: isNew ? 'Nuevo concepto' : 'Editar concepto', body: h`
      <label class="field"><span>Nombre del concepto *</span><input class="in" name="nombre" value="${k.nombre}" maxlength="120" required></label>
      <div class="grid grid--2 g2">
        <label class="field"><span>Categoría</span><input class="in" name="cat" value="${k.cat}" list="kcats" maxlength="40"><datalist id="kcats">${cats.map(function (c) { return h`<option value="${c}"></option>`; })}</datalist></label>
        <label class="field"><span>Unidad</span><select class="in" name="unidad">${unitOpts(k.unidad)}</select></label>
        <label class="field"><span>Precio al cliente *</span><input class="in" name="precio" type="number" min="0" step="any" inputmode="decimal" value="${k.precio}" required></label>
        <label class="field"><span>Tu costo (opcional)</span><input class="in" name="costo" type="number" min="0" step="any" inputmode="decimal" value="${k.costo}"></label>
      </div>
      <label class="field"><span>Qué incluye</span><textarea class="in" name="det" rows="2" maxlength="160">${k.det}</textarea></label>
      <p class="small bad js-kerr" role="alert" hidden></p>`,
      actions: [{ label: 'Cancelar', value: null }, { label: isNew ? 'Agregar' : 'Guardar', kind: 'pri', value: function (b) {
        var d = DP.formData(b), err = $('.js-kerr', b);
        var fail = function (msg, n) { err.textContent = msg; err.hidden = false; var el = $('[name="' + n + '"]', b); el.setAttribute('aria-invalid', 'true'); el.focus(); return false; };
        if (!d.nombre) return fail('Escribe el nombre del concepto.', 'nombre');
        if (d.precio === '' || d.precio < 0) return fail('Escribe un precio válido.', 'precio');
        if (d.costo !== '' && d.costo < 0) return fail('El costo no puede ser negativo.', 'costo');
        return d;
      } }] }).then(function (d) {
      if (!d) return;
      var item = { id: isNew ? 'k' + DP.uid() : k.id, nombre: d.nombre, cat: d.cat || 'Servicios', unidad: d.unidad, precio: r2(d.precio), costo: r2(d.costo || 0), det: d.det };
      S.update('catalogo', function (l) { l = l || []; if (isNew) return [item].concat(l); return l.map(function (x) { return x.id === item.id ? item : x; }); });
      DP.toast(isNew ? 'Concepto agregado' : 'Concepto actualizado', 'ok');
    });
  }
  $('.js-kcats').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) { K.cat = b.dataset.c; renderCatalog(); } });
  $('.js-kq').addEventListener('input', function (e) { K.q = e.target.value; renderCatalog(); });
  $('.js-knew').addEventListener('click', function () { editConcept(null); });
  $('.js-klist').addEventListener('click', function (e) {
    var b = e.target.closest('[data-kedit]'); if (b) { editConcept(catalog().filter(function (k) { return k.id === b.dataset.kedit; })[0]); return; }
    b = e.target.closest('[data-kdel]'); if (!b) return;
    var k = catalog().filter(function (x) { return x.id === b.dataset.kdel; })[0];
    DP.confirm('Se borrará “' + k.nombre + '” del catálogo. Las cotizaciones que ya lo usan no cambian.', 'Borrar').then(function (ok) {
      if (ok) { S.update('catalogo', function (l) { return l.filter(function (x) { return x.id !== k.id; }); }); DP.toast('Concepto borrado'); }
    });
  });
  $('.js-kcsv').addEventListener('click', function () {
    var rows = [['Concepto', 'Categoría', 'Unidad', 'Precio', 'Costo', 'Incluye']];
    catalog().forEach(function (k) { rows.push([k.nombre, k.cat, k.unidad, k.precio, k.costo, k.det]); });
    DP.csv('catalogo-' + DP.dayKey() + '.csv', rows); DP.toast('CSV descargado', 'ok');
  });

  /* =====================================================
     CLIENTES
     ===================================================== */
  var L = { q: '', sort: 'reciente' };
  function cliStats(c) {
    var qs = quotes().filter(function (q) { return q.clienteId === c.id; });
    return { qs: qs, n: qs.length, acc: qs.filter(function (q) { return q.estado === 'aceptada'; }).reduce(function (a, q) { return a + calc(q).total; }, 0), last: qs.reduce(function (a, q) { return Math.max(a, q.ts); }, c.alta || 0) };
  }
  function renderClients() {
    var qn = DP.norm(L.q).trim();
    var l = clients().filter(function (c) { return !qn || DP.norm(c.nombre + ' ' + c.tel + ' ' + c.colonia + ' ' + (c.email || '')).indexOf(qn) >= 0; })
      .map(function (c) { return { c: c, s: cliStats(c) }; });
    l.sort({ reciente: function (a, b) { return b.s.last - a.s.last; }, nombre: function (a, b) { return a.c.nombre.localeCompare(b.c.nombre, 'es'); }, monto: function (a, b) { return b.s.acc - a.s.acc; } }[L.sort]);
    $('.js-lcount').textContent = l.length + (l.length === 1 ? ' cliente' : ' clientes');
    DP.html($('.js-llist'), l.length ? h`${l.map(function (x) {
      var c = x.c, s = x.s, ini = c.nombre.split(' ').slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase();
      return h`<button type="button" class="ccard" data-cli="${c.id}">
        <span class="ccard__av" aria-hidden="true">${ini}</span>
        <span class="ccard__main"><b>${c.nombre}</b><small>${[c.colonia, telTxt(c.tel)].filter(Boolean).join(' · ')}</small></span>
        <span class="ccard__st"><span>${s.n} ${s.n === 1 ? 'cotización' : 'cotizaciones'}</span><b class="num">${s.acc ? DP.money(s.acc) + ' contratado' : 'Sin contratar aún'}</b></span>
      </button>`; })}` : h`<div class="empty">${DP.icon('users')}<p>${clients().length ? 'No hay clientes con esa búsqueda.' : 'Aún no tienes clientes. Se guardan solos al hacer una cotización.'}</p></div>`);
  }
  function editClient(c) {
    var isNew = !c; c = c || { nombre: '', tel: '', email: '', colonia: '', dir: '', rfc: '', notas: '' };
    var s = isNew ? null : cliStats(c);
    var body = document.createElement('div');
    DP.html(body, h`
      <div class="grid grid--2 g2">
        <label class="field"><span>Nombre o empresa *</span><input class="in" name="nombre" value="${c.nombre}" maxlength="80" required></label>
        <label class="field"><span>WhatsApp (10 dígitos)</span><input class="in" name="tel" type="tel" inputmode="tel" value="${c.tel}" maxlength="16"></label>
        <label class="field"><span>Correo</span><input class="in" name="email" type="email" value="${c.email || ''}"></label>
        <label class="field"><span>Colonia</span><input class="in" name="colonia" value="${c.colonia || ''}" list="colonias"></label>
        <label class="field"><span>Dirección</span><input class="in" name="dir" value="${c.dir || ''}" maxlength="120"></label>
        <label class="field"><span>RFC</span><input class="in" name="rfc" value="${c.rfc || ''}" maxlength="13" autocapitalize="characters"></label>
      </div>
      <label class="field"><span>Notas</span><textarea class="in" name="notas" rows="2" maxlength="300" placeholder="Ej. prefiere que le llamen por la tarde">${c.notas || ''}</textarea></label>
      <p class="small bad js-cerr" role="alert" hidden></p>
      ${s ? h`<div class="chist"><h3>Cotizaciones (${s.n})</h3>${s.n ? h`<ul>${s.qs.sort(function (a, b) { return b.ts - a.ts; }).map(function (q) { return h`<li><a href="${'#ver/' + q.id}" data-closedlg><span class="mono">${q.folio}</span> ${q.titulo}</a><span class="num">${DP.money(calc(q).total)}</span>${badge(q)}</li>`; })}</ul>` : h`<p class="muted small">Todavía no tiene cotizaciones.</p>`}</div>
        <div class="row cacts"><button type="button" class="b b--pri js-c-new">${DP.icon('plus')}Nueva cotización</button>${c.tel ? h`<button type="button" class="b b--wa js-c-wa">${DP.icon('wa')}WhatsApp</button>` : ''}<button type="button" class="b b--bad js-c-del">${DP.icon('trash')}Borrar cliente</button></div>` : ''}`);
    body.addEventListener('click', function (e) {
      var dlg = body.closest('dialog');
      if (e.target.closest('[data-closedlg]')) { dlg.close(); return; }
      if (e.target.closest('.js-c-new')) { dlg.close(); S.set('editor', blank(c)); location.hash = '#nueva'; renderEditor(); }
      if (e.target.closest('.js-c-wa')) openWA(c.tel, 'Hola ' + c.nombre.split(' ')[0] + ', le saluda ' + cfg().responsable + ' de ' + cfg().nombre + '. ');
      if (e.target.closest('.js-c-del')) { dlg.close(); DP.confirm('Se borrará a ' + c.nombre + ' del directorio. Sus cotizaciones se conservan.', 'Borrar').then(function (ok) { if (ok) { S.update('clientes', function (l) { return l.filter(function (x) { return x.id !== c.id; }); }); DP.toast('Cliente borrado'); } }); }
    });
    DP.modal({ title: isNew ? 'Nuevo cliente' : c.nombre, body: body, actions: [{ label: 'Cancelar', value: null }, { label: isNew ? 'Agregar' : 'Guardar', kind: 'pri', value: function (b) {
      var d = DP.formData(b), err = $('.js-cerr', b), dg = digits(d.tel);
      var fail = function (msg, n) { err.textContent = msg; err.hidden = false; var el = $('[name="' + n + '"]', b); el.setAttribute('aria-invalid', 'true'); el.focus(); return false; };
      if (!d.nombre) return fail('Escribe el nombre.', 'nombre');
      if (d.tel && !(dg.length === 10 || (dg.length === 12 && dg.indexOf('52') === 0))) return fail('El WhatsApp debe tener 10 dígitos.', 'tel');
      if (d.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) return fail('Revisa el correo.', 'email');
      return d;
    } }] }).then(function (d) {
      if (!d) return;
      var item = Object.assign({}, c, d, { id: isNew ? 'c' + DP.uid() : c.id, alta: c.alta || Date.now(), rfc: (d.rfc || '').toUpperCase() });
      S.update('clientes', function (l) { l = l || []; return isNew ? [item].concat(l) : l.map(function (x) { return x.id === item.id ? item : x; }); });
      DP.toast(isNew ? 'Cliente agregado' : 'Cliente actualizado', 'ok');
    });
  }
  $('.js-lq').addEventListener('input', function (e) { L.q = e.target.value; renderClients(); });
  $('.js-lsort').addEventListener('change', function (e) { L.sort = e.target.value; renderClients(); });
  $('.js-lnew').addEventListener('click', function () { editClient(null); });
  $('.js-llist').addEventListener('click', function (e) { var b = e.target.closest('[data-cli]'); if (b) editClient(cById(b.dataset.cli)); });
  $('.js-lcsv').addEventListener('click', function () {
    var rows = [['Nombre', 'WhatsApp', 'Correo', 'Colonia', 'Dirección', 'RFC', 'Cotizaciones', 'Contratado', 'Notas']];
    clients().forEach(function (c) { var s = cliStats(c); rows.push([c.nombre, c.tel, c.email, c.colonia, c.dir, c.rfc, s.n, s.acc, c.notas]); });
    DP.csv('clientes-' + DP.dayKey() + '.csv', rows); DP.toast('CSV descargado', 'ok');
  });

  /* =====================================================
     AJUSTES Y RESPALDO
     ===================================================== */
  var setForm = $('.js-settings');
  function fillSettings() {
    var c = cfg();
    $$('[name]', setForm).forEach(function (el) { el.value = c[el.name] == null ? '' : c[el.name]; el.removeAttribute('aria-invalid'); });
  }
  setForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = DP.formData(setForm), bad = null;
    if (!d.nombre) bad = 'nombre';
    else if (d.whatsapp && digits(d.whatsapp).length < 10) bad = 'whatsapp';
    else if (d.ivaPct === '' || d.ivaPct < 0 || d.ivaPct > 30) bad = 'ivaPct';
    else if (!(d.vigencia >= 1)) bad = 'vigencia';
    else if (d.anticipo === '' || d.anticipo < 0 || d.anticipo > 100) bad = 'anticipo';
    if (bad) { var el = $('[name="' + bad + '"]', setForm); el.setAttribute('aria-invalid', 'true'); el.focus(); DP.toast('Revisa el campo marcado', 'bad'); return; }
    d.whatsapp = waNum(d.whatsapp); d.rfc = (d.rfc || '').toUpperCase();
    S.set('ajustes', Object.assign(cfg(), d));
    DP.toast('Ajustes guardados', 'ok');
  });
  setForm.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
  var KEYS = ['catalogo', 'clientes', 'cotizaciones', 'folio', 'ajustes'];
  $('.js-backup').addEventListener('click', function () {
    var o = { app: 'cotizador', fecha: new Date().toISOString() }; KEYS.forEach(function (k) { o[k] = S.get(k); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 1)], { type: 'application/json' }));
    a.download = 'respaldo-cotizador-' + DP.dayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove(); DP.toast('Respaldo descargado', 'ok');
  });
  $('.js-restore').addEventListener('click', function () { $('.js-restore-file').click(); });
  $('.js-restore-file').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result);
        if (o.app !== 'cotizador' || !Array.isArray(o.cotizaciones)) throw new Error('x');
        DP.confirm('Se reemplazarán cotizaciones, clientes, catálogo y ajustes con los del respaldo.', 'Restaurar').then(function (ok) {
          if (!ok) return; KEYS.forEach(function (k) { if (o[k] !== undefined) S.set(k, o[k]); }); fillSettings(); DP.toast('Respaldo restaurado', 'ok');
        });
      } catch (err) { DP.toast('Ese archivo no es un respaldo válido', 'bad'); }
      e.target.value = '';
    };
    r.readAsText(f);
  });

  /* =====================================================
     ARRANQUE
     ===================================================== */
  DP.html($('#colonias'), h`${COLONIAS.map(function (c) { return h`<option value="${c}"></option>`; })}`);
  function renderHeader() { $$('.js-name').forEach(function (el) { el.textContent = cfg().nombre; }); }
  var current = '';
  function renderView() {
    if (current === 'cotizaciones') renderList();
    else if (current === 'nueva') renderEditor();
    else if (current === 'ver') renderVer();
    else if (current === 'cliente') renderPub();
    else if (current === 'catalogo') renderCatalog();
    else if (current === 'clientes') renderClients();
    else if (current === 'ajustes') fillSettings();
    renderTabCount();
  }
  var tmr;
  function soon(k) {
    // el editor y los ajustes no se reescriben mientras se escribe en ellos
    if ((current === 'nueva' || current === 'ajustes') && k !== '__reset') { renderTabCount(); return; }
    clearTimeout(tmr); tmr = setTimeout(renderView, 30);
  }
  // aviso cuando un cliente responde desde otra pestaña o dispositivo
  var lastStates = {};
  function snapStates() { quotes().forEach(function (q) { lastStates[q.id] = q.estado; }); }
  snapStates();
  S.on('cotizaciones', function (v) {
    (v || []).forEach(function (q) {
      var prev = lastStates[q.id];
      if (prev && prev !== q.estado && q.respuesta && q.respuesta.via === 'cliente' && current !== 'cliente') DP.toast(q.cliente.nombre + (q.estado === 'aceptada' ? ' aceptó ' : ' rechazó ') + q.folio, q.estado === 'aceptada' ? 'ok' : '');
    });
    snapStates(); soon('cotizaciones');
  });
  ['clientes', 'catalogo'].forEach(function (k) { S.on(k, function () { soon(k); }); });
  S.on('ajustes', function () { renderHeader(); if (current !== 'ajustes') soon('ajustes'); });

  renderHeader();
  DP.demoBar({ store: S, label: 'App web funcional', back: '../../#demos', onReset: function () { F.est = 'todas'; snapStates(); renderHeader(); renderView(); } });
  DP.router({ home: 'cotizaciones', onChange: function (v) {
    current = v;
    document.body.classList.toggle('is-public', v === 'cliente');
    document.body.classList.toggle('has-tabs', v !== 'cliente');
    renderView();
  } });
  document.body.classList.remove('boot');
})();
