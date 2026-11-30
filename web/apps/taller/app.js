/* Taller Hernández · sistema de órdenes de servicio
   Clientes y vehículos, órdenes con estados e historial, mano de obra y refacciones
   (descuentan inventario), fotos, pagos, aviso por WhatsApp, orden imprimible,
   portal público por folio con autorización del presupuesto y reportes. */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$, raw = DP.raw, DAY = 864e5;
  var EST = ['recibido', 'diagnostico', 'autorizacion', 'reparacion', 'listo', 'entregado'];
  var EST_TXT = { recibido: 'Recibido', diagnostico: 'En diagnóstico', autorizacion: 'Espera autorización', reparacion: 'En reparación', listo: 'Listo para entregar', entregado: 'Entregado', cancelado: 'Cancelado' };
  var EST_CORTO = { recibido: 'Recibidos', diagnostico: 'Diagnóstico', autorizacion: 'Por autorizar', reparacion: 'En reparación', listo: 'Listos', entregado: 'Entregados', cancelado: 'Cancelados' };
  var EST_BADGE = { recibido: '', diagnostico: 'badge--brand', autorizacion: 'badge--warn', reparacion: 'badge--brand', listo: 'badge--ok', entregado: '', cancelado: 'badge--bad' };
  var GAS = ['Reserva', '1/4', '1/2', '3/4', 'Lleno'];
  var FORMAS = ['Efectivo', 'Transferencia', 'Tarjeta'];
  var MARCAS = ['Nissan', 'Chevrolet', 'Volkswagen', 'Ford', 'Toyota', 'Honda', 'Kia', 'Mazda', 'Hyundai', 'Dodge', 'Renault', 'Seat', 'Suzuki', 'Mitsubishi'];
  var TRABAJOS = [['Diagnóstico con escáner', 350], ['Cambio de aceite y filtro', 350], ['Afinación mayor', 850], ['Frenos delanteros (mano de obra)', 450], ['Frenos traseros (mano de obra)', 450], ['Rectificado de discos', 400], ['Alineación y balanceo', 420], ['Cambio de banda de distribución', 1200], ['Cambio de amortiguadores (par)', 700], ['Cambio de clutch', 2200], ['Revisión de sistema eléctrico', 500], ['Lavado de inyectores', 650], ['Servicio a sistema de enfriamiento', 550], ['Cambio de batería', 100]];
  var num = function (v) { var n = parseFloat(v); return isFinite(n) ? n : 0; };
  var digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  var waNum = function (s) { var d = digits(s); return d.length === 10 ? '52' + d : d; };
  var telTxt = function (s) { var d = digits(s); if (d.length === 12 && d.indexOf('52') === 0) d = d.slice(2); return d.length === 10 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : s || ''; };
  var fecha = function (ts) { return DP.date(ts, { day: 'numeric', month: 'short', year: 'numeric' }); };
  var fechaC = function (ts) { return DP.date(ts, { weekday: 'short', day: 'numeric', month: 'short' }); };
  var money0 = function (n) { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(Math.round(+n || 0)); };

  /* =====================================================
     DATOS DE EJEMPLO
     ===================================================== */
  var REFS = [
    ['Aceite sintético 5W-30 (litro)', 'ACE-530', 165, 98, 40, 12], ['Aceite multigrado 20W-50 (litro)', 'ACE-2050', 120, 70, 24, 10], ['Filtro de aceite', 'FIL-AC', 140, 75, 14, 6],
    ['Filtro de aire de motor', 'FIL-AI', 210, 115, 9, 4], ['Filtro de gasolina', 'FIL-GA', 190, 100, 6, 3], ['Bujía de iridio', 'BUJ-IR', 185, 110, 20, 8],
    ['Balatas delanteras (juego)', 'BAL-DEL', 690, 420, 5, 3], ['Balatas traseras (juego)', 'BAL-TRA', 590, 360, 2, 3], ['Disco de freno delantero', 'DIS-DEL', 820, 520, 4, 2],
    ['Líquido de frenos DOT 4', 'LIQ-FRE', 160, 85, 8, 4], ['Anticongelante (galón)', 'ANT-GAL', 260, 150, 7, 4], ['Banda de distribución (kit)', 'BAN-DIS', 1850, 1250, 2, 2],
    ['Banda de accesorios', 'BAN-ACC', 420, 240, 3, 2], ['Amortiguador delantero', 'AMO-DEL', 1150, 760, 4, 2], ['Batería 12 V LTH', 'BAT-12', 2450, 1850, 2, 2],
    ['Bomba de agua', 'BOM-AGU', 1350, 880, 1, 1], ['Termostato', 'TER-MOS', 380, 210, 3, 2], ['Kit de clutch', 'KIT-CLU', 3900, 2800, 1, 1],
    ['Foco H4', 'FOC-H4', 120, 55, 10, 4], ['Limpiador de inyectores', 'LIM-INY', 240, 130, 6, 3], ['Plumas limpiaparabrisas (par)', 'PLU-PAR', 280, 150, 0, 2], ['Rótula inferior', 'ROT-INF', 650, 400, 3, 2]
  ];
  var CLI = [['Jorge Mendoza Cruz', 'Centro'], ['Leticia Ramos', 'La Floresta'], ['Transportes del Valle', 'Jaltepec'], ['Óscar Islas Pérez', 'Jardines del Sur'], ['Claudia Vargas', 'Napateco'], ['Héctor Barrera', 'Rojo Gómez'], ['Martha Olvera', 'Medias Tierras'], ['Ricardo Lugo', 'Las Torres'], ['Daniela Fragoso', 'Vicente Guerrero'], ['Panadería La Espiga', 'Centro'], ['Iván Cortés', 'Cuautepec'], ['Sandra Licona', 'Huapalcalco']];
  var VEH = [[0, 'Nissan', 'Versa', 2018, 'Gris'], [1, 'Chevrolet', 'Aveo', 2016, 'Rojo'], [2, 'Nissan', 'NP300', 2019, 'Blanco'], [2, 'Toyota', 'Hilux', 2020, 'Blanco'], [3, 'Volkswagen', 'Jetta', 2015, 'Negro'], [4, 'Kia', 'Rio', 2021, 'Azul'], [5, 'Ford', 'Ranger', 2017, 'Plata'], [6, 'Honda', 'CR-V', 2014, 'Arena'], [7, 'Nissan', 'Tsuru', 2012, 'Blanco'], [8, 'Mazda', '3', 2019, 'Rojo'], [9, 'Chevrolet', 'Tornado', 2018, 'Blanco'], [10, 'Volkswagen', 'Vento', 2017, 'Gris'], [11, 'Chevrolet', 'Spark', 2020, 'Verde'], [0, 'Dodge', 'Attitude', 2016, 'Plata']];
  var FALLAS = [
    ['Servicio de los 60,000 km', 'Afinación mayor; bujías gastadas y filtro de aire sucio.', [[2, 850]], [[5, 4], [3, 1], [4, 1], [0, 4], [2, 1]]],
    ['Rechinan los frenos al detenerse', 'Balatas delanteras al 10% y discos rayados.', [[3, 450], [5, 400]], [[6, 1], [9, 1]]],
    ['Cambio de aceite', 'Sin observaciones; se revisan niveles y llantas.', [[1, 350]], [[0, 4], [2, 1]]],
    ['Se calienta en el tráfico', 'Termostato pegado y anticongelante degradado.', [[12, 550]], [[16, 1], [10, 2]]],
    ['Ruido en la suspensión delantera', 'Amortiguadores vencidos y rótula izquierda con juego.', [[8, 700]], [[13, 2], [21, 1]]],
    ['No arranca en las mañanas', 'Batería con 4 años, no retiene carga.', [[10, 500], [13, 100]], [[14, 1]]],
    ['Le toca banda de distribución', 'Kit de distribución y bomba de agua por kilometraje.', [[7, 1200]], [[11, 1], [15, 1], [10, 1]]],
    ['Se jalonea al acelerar', 'Inyectores sucios y bujías en mal estado.', [[0, 350], [11, 650]], [[19, 1], [5, 4]]],
    ['El clutch patina', 'Disco de clutch gastado.', [[9, 2200]], [[17, 1]]],
    ['Vibra el volante en carretera', 'Llantas desbalanceadas y alineación fuera.', [[6, 420]], []]
  ];
  var AJUSTES = { nombre: 'Taller Hernández', responsable: 'Rubén Hernández', whatsapp: '527750000000', direccion: 'Av. 21 de Marzo 702, La Morena, Tulancingo, Hgo.', horario: 'Lunes a viernes 8:30 a 18:30, sábado 8:30 a 14:00', garantia: '30 días o 1,000 km en mano de obra; refacciones según fabricante.', prefijo: 'TH-' };

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function placa(R) { var L = 'ABCDEFGHJKLMNPRSTUVWXYZ'; return 'H' + L[Math.floor(R() * L.length)] + L[Math.floor(R() * L.length)] + '-' + (100 + Math.floor(R() * 899)) + '-' + L[Math.floor(R() * L.length)]; }
  function seed(s) {
    var R = mulberry(41), now = Date.now();
    var refs = REFS.map(function (x, i) { return { id: 'r' + (i + 1), nombre: x[0], codigo: x[1], precio: x[2], costo: x[3], stock: x[4], min: x[5] }; });
    var cli = CLI.map(function (x, i) { return { id: 'c' + (i + 1), nombre: x[0], colonia: x[1], tel: '775' + String(1000000 + Math.floor(R() * 8999999)), notas: '', alta: now - (200 - i * 9) * DAY }; });
    var veh = VEH.map(function (x, i) { return { id: 'v' + (i + 1), clienteId: cli[x[0]].id, marca: x[1], modelo: x[2], anio: x[3], color: x[4], placas: placa(R), km: 40000 + Math.floor(R() * 110000) }; });
    var ords = [], folio = 300, N = 34;
    for (var i = 0; i < N; i++) {
      var v = veh[Math.floor(R() * veh.length)], f = FALLAS[Math.floor(R() * FALLAS.length)];
      var age = i < N - 8 ? 80 - i * 2.9 : (N - 1 - i) * .55 + .1, ts = now - age * DAY;
      var o = { id: 'o' + (i + 1), folio: AJUSTES.prefijo + String(++folio).padStart(4, '0'), ts: ts, clienteId: v.clienteId, vehiculoId: v.id, km: v.km - Math.round(age * 30), gas: Math.floor(R() * 5), falla: f[0], diag: f[1],
        trabajos: f[2].map(function (t) { return { id: DP.uid() + i, desc: TRABAJOS[t[0]][0], precio: t[1] }; }),
        refs: f[3].map(function (r) { var x = refs[r[0]]; return { id: DP.uid() + i, rid: x.id, nombre: x.nombre, cant: r[1], precio: x.precio, costo: x.costo }; }),
        promesa: ts + (1 + Math.floor(R() * 3)) * DAY, fotos: [], pagos: [], hist: [], estado: 'entregado', obs: ['Rayón en puerta trasera derecha', 'Sin tapón de gasolina', '', '', 'Tapete del copiloto roto', ''][i % 6] };
      var fin = i < N - 8 ? 'entregado' : ['autorizacion', 'diagnostico', 'reparacion', 'reparacion', 'listo', 'autorizacion', 'recibido', 'listo'][i - (N - 8)];
      if (i < N - 8 && R() < .06) fin = 'cancelado';
      var k = fin === 'cancelado' ? 1 : EST.indexOf(fin), step = Math.min(age, 3) / 6;
      for (var z = 0; z <= k; z++) o.hist.push({ e: EST[z], ts: ts + z * step * DAY, nota: z === 3 ? (R() < .5 ? 'Autorizado por el cliente en línea' : 'Autorizado por teléfono') : '' });
      if (fin === 'cancelado') o.hist.push({ e: 'cancelado', ts: ts + DAY, nota: 'El cliente decidió no reparar' });
      o.estado = fin;
      if (fin === 'cancelado' || fin === 'diagnostico' || fin === 'recibido') { o.trabajos = fin === 'cancelado' ? [{ id: DP.uid(), desc: 'Diagnóstico con escáner', precio: 350 }] : []; o.refs = []; if (fin !== 'cancelado') o.diag = ''; }
      var tot = total(o);
      if (fin === 'entregado') o.pagos.push({ id: DP.uid(), ts: o.hist[o.hist.length - 1].ts, monto: tot, forma: FORMAS[Math.floor(R() * 3)] });
      else if (fin === 'cancelado') o.pagos.push({ id: DP.uid(), ts: ts + DAY, monto: 350, forma: 'Efectivo' });
      else if ((fin === 'reparacion' || fin === 'listo') && R() < .6) o.pagos.push({ id: DP.uid(), ts: ts + .3 * DAY, monto: Math.round(tot / 2 / 100) * 100, forma: 'Transferencia' });
      if (fin === 'autorizacion') o.promesa = now + 2 * DAY;
      ords.unshift(o);
    }
    ords[0].promesa = now - .2 * DAY; // una orden atrasada
    s.set('refacciones', refs); s.set('clientes', cli); s.set('vehiculos', veh); s.set('ordenes', ords); s.set('folio', folio); s.set('ajustes', AJUSTES);
  }
  function total(o) { return o.trabajos.reduce(function (a, t) { return a + num(t.precio); }, 0) + o.refs.reduce(function (a, r) { return a + num(r.cant) * num(r.precio); }, 0); }

  var S = DP.store('taller', seed);
  var cfg = function () { return Object.assign({}, AJUSTES, S.get('ajustes', {})); };
  var ords = function () { return S.get('ordenes', []); };
  var clis = function () { return S.get('clientes', []); };
  var vehs = function () { return S.get('vehiculos', []); };
  var refs = function () { return S.get('refacciones', []); };
  var oById = function (id) { return ords().filter(function (o) { return o.id === id; })[0]; };
  var cById = function (id) { return clis().filter(function (c) { return c.id === id; })[0] || { nombre: 'Cliente borrado', tel: '' }; };
  var vById = function (id) { return vehs().filter(function (v) { return v.id === id; })[0] || { marca: '', modelo: 'Vehículo', anio: '', placas: '' }; };
  var rById = function (id) { return refs().filter(function (r) { return r.id === id; })[0]; };
  function saveO(o) { S.update('ordenes', function (l) { l = l || []; var i = l.findIndex(function (x) { return x.id === o.id; }); if (i >= 0) l[i] = o; else l.unshift(o); return l; }); }
  function calc(o) {
    var mo = o.trabajos.reduce(function (a, t) { return a + num(t.precio); }, 0), rf = 0, costo = 0;
    o.refs.forEach(function (r) { rf += num(r.cant) * num(r.precio); costo += num(r.cant) * num(r.costo); });
    var pag = o.pagos.reduce(function (a, p) { return a + num(p.monto); }, 0);
    return { mo: mo, rf: rf, total: mo + rf, pagado: pag, saldo: Math.max(0, mo + rf - pag), util: mo + rf - costo };
  }
  var vName = function (v) { return [v.marca, v.modelo, v.anio].filter(Boolean).join(' '); };
  var abierta = function (o) { return o.estado !== 'entregado' && o.estado !== 'cancelado'; };
  var atrasada = function (o) { return abierta(o) && o.estado !== 'listo' && o.promesa && Date.now() > o.promesa; };
  function badge(e) { return h`<span class="badge ${EST_BADGE[e]}">${EST_TXT[e]}</span>`; }
  function pubLink(o) { return location.href.split('#')[0] + '#seguimiento/' + o.id; }
  function openWA(phone, text) { window.open(DP.wa(phone ? waNum(phone) : '', text), '_blank', 'noopener'); }
  function setEstado(o, e, nota) { o.estado = e; o.hist.push({ e: e, ts: Date.now(), nota: nota || '' }); }
  var IC = {
    wrench: '<path d="M15.5 3.5a4.5 4.5 0 00-5.6 5.7L3.8 15.3a1.8 1.8 0 002.6 2.6l6.1-6.1a4.5 4.5 0 005.7-5.6l-2.7 2.7-2.4-.6-.6-2.4z"/>',
    car: '<path d="M5 17h14M6 17l1.5-5h9L18 17M7.5 12l1-3h7l1 3"/><circle cx="8" cy="18.5" r="1.5"/><circle cx="16" cy="18.5" r="1.5"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', back: '<path d="M15 6l-6 6 6 6"/>',
    money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>', link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>'
  };
  function ic(n, cls) { return IC[n] ? raw('<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>') : DP.icon(n, cls); }

  /* ---------- mensajes de WhatsApp por estado ---------- */
  function msg(o) {
    var c = cById(o.clienteId), v = vById(o.vehiculoId), t = calc(o), a = cfg(), n = c.nombre.split(' ')[0], veh = vName(v) + ' (' + v.placas + ')';
    var link = '\nSigue el avance aquí: ' + pubLink(o);
    return {
      recibido: 'Hola ' + n + ', recibimos tu ' + veh + ' con la orden ' + o.folio + '. En cuanto tengamos el diagnóstico te avisamos.' + link,
      diagnostico: 'Hola ' + n + ', ya estamos revisando tu ' + veh + '. Pronto te mandamos el diagnóstico y el presupuesto.' + link,
      autorizacion: 'Hola ' + n + ', este es el diagnóstico de tu ' + veh + ': ' + (o.diag || 'pendiente') + '\nPresupuesto: ' + DP.money(t.total) + '.\nPuedes autorizarlo aquí o respondiendo este mensaje: ' + pubLink(o),
      reparacion: 'Hola ' + n + ', ya estamos trabajando en tu ' + veh + '. Fecha estimada de entrega: ' + fechaC(o.promesa) + '.' + link,
      listo: 'Hola ' + n + ', ¡tu ' + veh + ' ya está listo! Total ' + DP.money(t.total) + (t.pagado ? ', pagado ' + DP.money(t.pagado) + ', saldo ' + DP.money(t.saldo) : '') + '. Horario: ' + a.horario + '.',
      entregado: 'Gracias por tu confianza, ' + n + '. Tu ' + veh + ' tiene garantía de ' + a.garantia + ' Cualquier detalle, escríbenos.',
      cancelado: 'Hola ' + n + ', tu ' + veh + ' está listo para recogerse sin reparación. Cualquier duda, aquí estamos.'
    }[o.estado];
  }

  /* =====================================================
     LISTA DE ÓRDENES
     ===================================================== */
  var F = { est: 'abiertas', q: '' };
  function renderOrdenes() {
    var all = ords(), now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    var open = all.filter(abierta), listos = all.filter(function (o) { return o.estado === 'listo'; });
    var cobrado = 0; all.forEach(function (o) { o.pagos.forEach(function (p) { if (p.ts >= m0) cobrado += num(p.monto); }); });
    var porCobrar = open.reduce(function (a, o) { return a + calc(o).saldo; }, 0), late = open.filter(atrasada);
    DP.html($('.js-kpis'), h`
      <div class="kpi"><div class="kpi__label">En el taller</div><div class="kpi__value">${open.length}</div><div class="kpi__hint">${late.length ? late.length + ' atrasada' + (late.length > 1 ? 's' : '') : 'Ninguna atrasada'}</div></div>
      <div class="kpi kpi--ok"><div class="kpi__label">Listos para entregar</div><div class="kpi__value">${listos.length}</div><div class="kpi__hint">Avisar al cliente</div></div>
      <div class="kpi kpi--warn"><div class="kpi__label">Por autorizar</div><div class="kpi__value">${all.filter(function (o) { return o.estado === 'autorizacion'; }).length}</div><div class="kpi__hint">Presupuesto enviado</div></div>
      <div class="kpi"><div class="kpi__label">Cobrado este mes</div><div class="kpi__value">${money0(cobrado)}</div><div class="kpi__hint">${money0(porCobrar)} por cobrar en taller</div></div>`);
    var counts = { abiertas: open.length, todas: all.length };
    all.forEach(function (o) { counts[o.estado] = (counts[o.estado] || 0) + 1; });
    var keys = ['abiertas'].concat(EST, ['cancelado', 'todas']);
    DP.html($('.js-ofilter'), h`${keys.map(function (k) { return h`<button type="button" class="chip" data-f="${k}" aria-pressed="${F.est === k}">${k === 'abiertas' ? 'En el taller' : k === 'todas' ? 'Todas' : EST_CORTO[k]} <span class="chip__n">${counts[k] || 0}</span></button>`; })}`);
    var qn = DP.norm(F.q).trim();
    var list = all.filter(function (o) {
      if (F.est === 'abiertas' ? !abierta(o) : F.est !== 'todas' && o.estado !== F.est) return false;
      if (!qn) return true;
      var v = vById(o.vehiculoId), c = cById(o.clienteId);
      return DP.norm([o.folio, v.placas, vName(v), c.nombre, c.tel, o.falla].join(' ')).indexOf(qn) >= 0;
    });
    if (F.est === 'abiertas') list.sort(function (a, b) { return EST.indexOf(b.estado) - EST.indexOf(a.estado) || a.promesa - b.promesa; });
    $('.js-ocount').textContent = list.length + (list.length === 1 ? ' orden' : ' órdenes');
    DP.html($('.js-olist'), list.length ? h`${list.map(function (o) {
      var v = vById(o.vehiculoId), c = cById(o.clienteId), t = calc(o), k = EST.indexOf(o.estado), late = atrasada(o);
      return h`<a class="ocard ocard--${o.estado}" href="${'#orden/' + o.id}">
        <span class="ocard__top"><span class="mono">${o.folio}</span>${badge(o.estado)}</span>
        <span class="ocard__veh"><b>${vName(v)}</b><span class="plate">${v.placas}</span></span>
        <span class="ocard__cli">${c.nombre} · ${o.falla}</span>
        ${o.estado === 'cancelado' ? '' : h`<span class="prog" aria-hidden="true">${EST.map(function (e, i) { return h`<i class="${i <= k ? 'on' : ''}"></i>`; })}</span>`}
        <span class="ocard__foot"><span class="${late ? 'late' : ''}">${abierta(o) ? (late ? ic('warn') : '') : ''}${abierta(o) ? (o.estado === 'listo' ? 'Listo desde ' + DP.ago(o.hist[o.hist.length - 1].ts) : 'Entrega ' + fechaC(o.promesa)) : fecha(o.hist[o.hist.length - 1].ts)}</span><b class="num">${DP.money(t.total)}${t.saldo && abierta(o) && t.pagado ? h` <small>saldo ${DP.money(t.saldo)}</small>` : ''}</b></span>
      </a>`; })}` : h`<div class="empty">${ic('car')}<p>${all.length ? 'No hay órdenes con ese filtro.' : 'Aún no hay órdenes.'}</p><a class="b b--pri" href="#nueva">Recibir vehículo</a></div>`);
  }
  function renderCounts() {
    var n = ords().filter(function (o) { return o.estado === 'listo' || atrasada(o); }).length, el = $('.js-tcount');
    el.classList.toggle('is-zero', !n); el.textContent = n || '';
    var low = refs().filter(function (r) { return r.stock <= r.min; }).length, il = $('.js-icount');
    il.classList.toggle('is-zero', !low); il.textContent = low || '';
  }
  $('.js-ofilter').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { F.est = b.dataset.f; renderOrdenes(); } });
  $('.js-oq').addEventListener('input', function (e) { F.q = e.target.value; renderOrdenes(); });
  $('.js-ocsv').addEventListener('click', function () {
    var rows = [['Folio', 'Recibido', 'Cliente', 'Teléfono', 'Vehículo', 'Placas', 'Km', 'Falla', 'Estado', 'Mano de obra', 'Refacciones', 'Total', 'Pagado', 'Saldo']];
    ords().forEach(function (o) { var v = vById(o.vehiculoId), c = cById(o.clienteId), t = calc(o); rows.push([o.folio, DP.dayKey(o.ts), c.nombre, c.tel, vName(v), v.placas, o.km, o.falla, EST_TXT[o.estado], t.mo, t.rf, t.total, t.pagado, t.saldo]); });
    DP.csv('ordenes-' + DP.dayKey() + '.csv', rows); DP.toast('CSV descargado', 'ok');
  });

  /* =====================================================
     DETALLE DE LA ORDEN
     ===================================================== */
  function routeId() { return (location.hash.split('/')[1] || '').split('?')[0]; }
  var curId = null, mute = false;
  function renderOrden() {
    var box = $('.js-orden'), o = oById(routeId()) || ords().filter(abierta)[0] || ords()[0];
    if (!o) { DP.html(box, h`<div class="empty"><p>No hay órdenes.</p><a class="b b--pri" href="#nueva">Recibir vehículo</a></div>`); return; }
    curId = o.id;
    var v = vById(o.vehiculoId), c = cById(o.clienteId), t = calc(o), k = EST.indexOf(o.estado), next = EST[k + 1], open = abierta(o);
    var nextTxt = { diagnostico: 'Iniciar diagnóstico', autorizacion: 'Enviar presupuesto', reparacion: 'Autorizado: reparar', listo: 'Marcar listo', entregado: 'Entregar vehículo' }[next];
    DP.html(box, h`
      <div class="vbar"><a class="b b--ghost" href="#ordenes">${ic('back')}Órdenes</a><span class="spacer"></span>
        <button type="button" class="b js-d-print">${DP.icon('print')}Imprimir orden</button>
        <a class="b" href="${'#seguimiento/' + o.id}">${ic('link')}Vista del cliente</a></div>
      <div class="ohead">
        <div><p class="kicker mono">${o.folio} · recibido ${fecha(o.ts)}</p><h1>${vName(v)} <span class="plate">${v.placas}</span></h1>
          <p class="muted">${c.nombre}${c.tel ? ' · ' + telTxt(c.tel) : ''} · ${DP.int(o.km)} km · gasolina ${GAS[o.gas]}</p></div>
        <div class="ohead__st">${badge(o.estado)}${atrasada(o) ? h`<span class="badge badge--bad">${ic('warn')}Atrasada</span>` : ''}</div>
      </div>
      ${o.estado === 'cancelado' ? '' : h`<ol class="stepper">${EST.map(function (e, i) { return h`<li class="${i < k ? 'done' : i === k ? 'cur' : ''}"><span>${i + 1}</span>${EST_TXT[e]}</li>`; })}</ol>`}
      <div class="row oacts">
        ${open && next ? h`<button type="button" class="b b--pri js-d-next">${DP.icon('arrow')}${nextTxt}</button>` : ''}
        <button type="button" class="b b--wa js-d-wa">${DP.icon('wa')}Avisar: ${EST_TXT[o.estado].toLowerCase()}</button>
        ${open && k > 0 ? h`<button type="button" class="b js-d-prev">Regresar estado</button>` : ''}
        ${open ? h`<button type="button" class="b b--bad js-d-cancel">Cancelar orden</button>` : ''}
        ${!open ? h`<button type="button" class="b js-d-reopen">Reabrir</button>` : ''}
      </div>
      <div class="odet">
        <div class="odet__main">
          <div class="card">
            <h2>Falla y diagnóstico</h2>
            <label class="field"><span>Lo que reporta el cliente</span><textarea class="in" rows="2" data-o="falla" maxlength="300">${o.falla}</textarea></label>
            <label class="field"><span>Diagnóstico del mecánico</span><textarea class="in" rows="3" data-o="diag" maxlength="600" placeholder="Qué se encontró y qué se recomienda">${o.diag}</textarea></label>
            <div class="grid grid--2 g2">
              <label class="field"><span>Entrega prometida</span><input class="in" type="date" data-o="promesa" value="${DP.dayKey(o.promesa)}"></label>
              <label class="field"><span>Observaciones al recibir</span><input class="in" data-o="obs" value="${o.obs || ''}" maxlength="160" placeholder="Golpes, faltantes, objetos"></label>
            </div>
          </div>
          <div class="card">
            <div class="card__title"><h2>Mano de obra</h2><b class="num">${DP.money(t.mo)}</b></div>
            ${o.trabajos.length ? h`<ul class="items">${o.trabajos.map(function (x) { return h`<li><span>${x.desc}</span><b class="num">${DP.money(x.precio)}</b><button type="button" class="b b--ghost b--icon b--sm b--bad" data-rmt="${x.id}" aria-label="${'Quitar ' + x.desc}">${DP.icon('trash')}</button></li>`; })}</ul>` : h`<p class="muted small">Sin trabajos todavía.</p>`}
            <form class="addt js-addt" novalidate>
              <label class="grow"><span class="sr">Trabajo</span><input class="in" name="desc" list="trabajos" placeholder="Trabajo, ej. Afinación mayor" maxlength="120" autocomplete="off"></label>
              <label class="addt__p"><span class="sr">Precio del trabajo</span><input class="in" name="precio" type="number" min="0" step="any" inputmode="decimal" placeholder="$"></label>
              <button class="b" type="submit">${DP.icon('plus')}Agregar</button>
            </form>
          </div>
          <div class="card">
            <div class="card__title"><h2>Refacciones</h2><b class="num">${DP.money(t.rf)}</b></div>
            ${o.refs.length ? h`<ul class="items">${o.refs.map(function (x) { return h`<li><span>${x.nombre}<small>${x.cant} × ${DP.money(x.precio)}</small></span><b class="num">${DP.money(x.cant * x.precio)}</b><button type="button" class="b b--ghost b--icon b--sm b--bad" data-rmr="${x.id}" aria-label="${'Quitar ' + x.nombre + ' y regresarla al inventario'}">${DP.icon('trash')}</button></li>`; })}</ul>` : h`<p class="muted small">Sin refacciones todavía.</p>`}
            <button type="button" class="b js-addr">${DP.icon('box')}Agregar del inventario</button>
          </div>
          <div class="card">
            <div class="card__title"><h2>Fotos</h2><span class="muted small">${o.fotos.length} de 8</span></div>
            <div class="fotos">${o.fotos.map(function (f) { return h`<figure><img src="${f.src}" alt="${'Foto: ' + (f.nota || 'evidencia de la orden')}" width="160" height="120" loading="lazy"><figcaption>${f.nota || fechaC(f.ts)}</figcaption><button type="button" class="b b--icon b--sm fotos__del" data-rmf="${f.id}" aria-label="Borrar foto">${DP.icon('x')}</button></figure>`; })}
              ${o.fotos.length < 8 ? h`<label class="fotos__add">${ic('cam')}<span>Agregar foto</span><input type="file" accept="image/*" capture="environment" class="sr js-foto"></label>` : ''}</div>
            <p class="small muted">Las fotos del daño o de la pieza cambiada se ven también en el portal del cliente.</p>
          </div>
        </div>
        <aside class="odet__side">
          <div class="card sumcard">
            <h2>Cuenta</h2>
            <dl class="sum"><div><dt>Mano de obra</dt><dd class="num">${DP.money(t.mo)}</dd></div><div><dt>Refacciones</dt><dd class="num">${DP.money(t.rf)}</dd></div>
              <div class="sum__total"><dt>Total</dt><dd class="num">${DP.money(t.total)}</dd></div>
              <div><dt>Pagado</dt><dd class="num">${DP.money(t.pagado)}</dd></div><div class="sum__saldo"><dt>Saldo</dt><dd class="num">${DP.money(t.saldo)}</dd></div></dl>
            ${o.pagos.length ? h`<ul class="pagos">${o.pagos.map(function (p) { return h`<li><span>${fechaC(p.ts)} · ${p.forma}</span><b class="num">${DP.money(p.monto)}</b><button type="button" class="b b--ghost b--icon b--sm" data-rmp="${p.id}" aria-label="${'Quitar pago de ' + DP.money(p.monto)}">${DP.icon('x')}</button></li>`; })}</ul>` : ''}
            <button type="button" class="b b--block js-pay" ${t.saldo > 0 ? '' : raw('disabled')}>${ic('money')}Registrar pago</button>
            <p class="small muted util">Utilidad estimada: <b class="num">${DP.money(t.util)}</b></p>
          </div>
          <div class="card">
            <h2>Historial</h2>
            <ol class="tl">${o.hist.slice().reverse().map(function (x) { return h`<li><span>${EST_TXT[x.e]}${x.nota ? ' · ' + x.nota : ''}</span><small>${fechaC(x.ts)} · ${DP.time(x.ts)}</small></li>`; })}</ol>
          </div>
          <button type="button" class="b b--ghost b--bad b--block js-d-del">${DP.icon('trash')}Borrar orden</button>
        </aside>
      </div>`);
  }
  var ob = $('.js-orden');
  function cur() { return oById(curId); }
  ob.addEventListener('change', function (e) {
    var f = e.target.dataset.o; if (!f) return;
    var o = cur(), val = e.target.value;
    if (f === 'promesa') { if (!val) return; var p = val.split('-'); o.promesa = new Date(+p[0], +p[1] - 1, +p[2], 18).getTime(); } else o[f] = val.trim();
    mute = true; saveO(o); mute = false; DP.toast('Guardado', 'ok');
  });
  ob.addEventListener('submit', function (e) {
    if (!e.target.classList.contains('js-addt')) return; e.preventDefault();
    var d = DP.formData(e.target), o = cur();
    if (!d.desc) { $('[name=desc]', e.target).setAttribute('aria-invalid', 'true'); $('[name=desc]', e.target).focus(); DP.toast('Escribe el trabajo', 'bad'); return; }
    if (d.precio === '' || d.precio < 0) { $('[name=precio]', e.target).setAttribute('aria-invalid', 'true'); $('[name=precio]', e.target).focus(); DP.toast('Escribe el precio', 'bad'); return; }
    o.trabajos.push({ id: DP.uid(), desc: d.desc, precio: num(d.precio) }); saveO(o); renderOrden();
    var n = $('.js-addt [name=desc]'); if (n) n.focus();
  });
  ob.addEventListener('input', function (e) {
    if (e.target.name === 'desc' && e.target.closest('.js-addt')) { var m = TRABAJOS.filter(function (t) { return t[0] === e.target.value; })[0]; var p = $('.js-addt [name=precio]'); if (m && !p.value) p.value = m[1]; }
    e.target.removeAttribute('aria-invalid');
  });
  ob.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var o = cur(), c = cById(o.clienteId);
    if (b.dataset.rmt) { o.trabajos = o.trabajos.filter(function (x) { return x.id !== b.dataset.rmt; }); saveO(o); renderOrden(); }
    else if (b.dataset.rmr) { var r = o.refs.filter(function (x) { return x.id === b.dataset.rmr; })[0]; o.refs = o.refs.filter(function (x) { return x !== r; }); stockMove(r.rid, r.cant); saveO(o); renderOrden(); DP.toast(r.nombre + ' regresó al inventario'); }
    else if (b.dataset.rmf) { o.fotos = o.fotos.filter(function (x) { return x.id !== b.dataset.rmf; }); saveO(o); renderOrden(); }
    else if (b.dataset.rmp) { o.pagos = o.pagos.filter(function (x) { return x.id !== b.dataset.rmp; }); saveO(o); renderOrden(); }
    else if (b.classList.contains('js-addr')) pickRef(o);
    else if (b.classList.contains('js-pay')) payFlow(o);
    else if (b.classList.contains('js-d-next')) advance(o);
    else if (b.classList.contains('js-d-prev')) { var k = EST.indexOf(o.estado); setEstado(o, EST[k - 1], 'Se regresó el estado'); saveO(o); renderOrden(); }
    else if (b.classList.contains('js-d-wa')) openWA(c.tel, msg(o));
    else if (b.classList.contains('js-d-print')) printOrden(o);
    else if (b.classList.contains('js-d-reopen')) { setEstado(o, 'reparacion', 'Orden reabierta'); saveO(o); renderOrden(); }
    else if (b.classList.contains('js-d-cancel')) DP.modal({ title: 'Cancelar orden', body: h`<p>Las refacciones de esta orden regresan al inventario.</p><label class="field"><span>Motivo</span><input class="in" name="motivo" value="El cliente decidió no reparar" maxlength="120"></label>`, actions: [{ label: 'Volver', value: null }, { label: 'Cancelar orden', kind: 'pri', value: function (bd) { return DP.formData(bd).motivo || 'Cancelada'; } }] }).then(function (m) {
      if (!m) return; o.refs.forEach(function (r) { stockMove(r.rid, r.cant); }); o.refs = []; setEstado(o, 'cancelado', m); saveO(o); renderOrden(); DP.toast(o.folio + ' cancelada');
    });
    else if (b.classList.contains('js-d-del')) DP.confirm('Se borrará la orden ' + o.folio + ' y sus refacciones regresarán al inventario.', 'Borrar orden').then(function (ok) {
      if (!ok) return; if (abierta(o)) o.refs.forEach(function (r) { stockMove(r.rid, r.cant); });
      S.update('ordenes', function (l) { return l.filter(function (x) { return x.id !== o.id; }); }); DP.toast('Orden borrada'); location.hash = '#ordenes';
    });
  });
  ob.addEventListener('change', function (e) {
    if (!e.target.classList.contains('js-foto')) return;
    var file = e.target.files[0]; if (!file) return;
    var o = cur(), img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var W = 640, sc = Math.min(1, W / Math.max(img.width, img.height)), cv = document.createElement('canvas');
      cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      DP.modal({ title: 'Nota de la foto', body: h`<img class="fprev" src="${cv.toDataURL('image/jpeg', .62)}" alt="Vista previa de la foto"><label class="field"><span>¿Qué muestra? (opcional)</span><input class="in" name="nota" maxlength="80" placeholder="Ej. balata gastada"></label>`, actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar foto', kind: 'pri', value: function (bd) { return DP.formData(bd); } }] }).then(function (d) {
        if (!d) return;
        o = cur(); o.fotos.push({ id: DP.uid(), src: cv.toDataURL('image/jpeg', .62), nota: d.nota, ts: Date.now() });
        try { saveO(o); DP.toast('Foto agregada', 'ok'); } catch (err) { DP.toast('No hay espacio para más fotos', 'bad'); }
        renderOrden();
      });
    };
    img.onerror = function () { DP.toast('No se pudo leer la imagen', 'bad'); };
    img.src = url; e.target.value = '';
  });
  function stockMove(rid, d) { S.update('refacciones', function (l) { return (l || []).map(function (r) { if (r.id === rid) r.stock = r.stock + d; return r; }); }); }
  function advance(o) {
    var next = EST[EST.indexOf(o.estado) + 1], t = calc(o);
    if (next === 'autorizacion' && (!o.diag || !o.trabajos.length)) { DP.toast('Escribe el diagnóstico y agrega al menos un trabajo para enviar el presupuesto', 'bad'); var d = $('[data-o="diag"]'); if (d && !o.diag) d.focus(); return; }
    if (next === 'entregado' && t.saldo > 0) {
      DP.confirm('Hay un saldo de ' + DP.money(t.saldo) + '. ¿Registrar el pago en efectivo y entregar?', 'Cobrar y entregar').then(function (ok) {
        if (!ok) return; o.pagos.push({ id: DP.uid(), ts: Date.now(), monto: t.saldo, forma: 'Efectivo' }); setEstado(o, 'entregado'); saveO(o); renderOrden(); DP.toast(o.folio + ' entregada', 'ok');
      }); return;
    }
    setEstado(o, next, next === 'reparacion' ? 'Autorizado en el taller' : ''); saveO(o); renderOrden();
    DP.toast(EST_TXT[next] + ' · avísale al cliente por WhatsApp', 'ok');
  }
  function pickRef(o) {
    var body = document.createElement('div'), st = { q: '' };
    DP.html(body, h`<label class="search"><span class="sr">Buscar refacción</span>${DP.icon('search')}<input class="in js-rq" type="search" placeholder="Nombre o código" autocomplete="off"></label><p class="small muted js-rmsg" aria-live="polite">Toca para agregar una pieza; se descuenta del inventario.</p><div class="plist js-rlist"></div>`);
    function draw() {
      var qn = DP.norm(st.q).trim(), l = refs().filter(function (r) { return !qn || DP.norm(r.nombre + ' ' + r.codigo).indexOf(qn) >= 0; });
      DP.html($('.js-rlist', body), l.length ? h`${l.map(function (r) { return h`<button type="button" class="pitem" data-r="${r.id}" ${r.stock > 0 ? '' : raw('disabled')}><span><b>${r.nombre}</b><small>${r.codigo} · ${r.stock > 0 ? 'quedan ' + r.stock : 'agotada'}</small></span><span class="num pitem__p">${DP.money(r.precio)}</span><span class="pitem__add" aria-hidden="true">${DP.icon('plus')}</span></button>`; })}` : h`<p class="muted">Sin resultados.</p>`);
    }
    body.addEventListener('input', function (e) { st.q = e.target.value; draw(); });
    body.addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]'); if (!b) return;
      var r = rById(b.dataset.r); if (!r || r.stock < 1) return;
      o = cur(); var ex = o.refs.filter(function (x) { return x.rid === r.id; })[0];
      if (ex) ex.cant++; else o.refs.push({ id: DP.uid(), rid: r.id, nombre: r.nombre, cant: 1, precio: r.precio, costo: r.costo });
      stockMove(r.id, -1); saveO(o); draw();
      $('.js-rmsg', body).textContent = 'Agregada: ' + r.nombre + (ex ? ' (' + ex.cant + ')' : '');
      var nb = $('[data-r="' + r.id + '"]', body); if (nb && !nb.disabled) nb.focus();
    });
    draw();
    DP.modal({ title: 'Agregar refacción', body: body, actions: [{ label: 'Listo', kind: 'pri', value: true }] }).then(renderOrden);
  }
  function payFlow(o) {
    var t = calc(o);
    DP.modal({ title: 'Registrar pago', body: h`<p>Saldo: <b class="num">${DP.money(t.saldo)}</b></p>
      <label class="field"><span>Monto</span><input class="in" name="monto" type="number" min="1" step="any" inputmode="decimal" value="${t.saldo}"></label>
      <label class="field"><span>Forma de pago</span><select class="in" name="forma">${FORMAS.map(function (f) { return h`<option>${f}</option>`; })}</select></label><p class="small bad js-perr" hidden role="alert"></p>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Registrar', kind: 'pri', value: function (b) {
        var d = DP.formData(b), err = $('.js-perr', b);
        if (!(d.monto > 0) || d.monto > t.saldo + .001) { err.textContent = 'El monto debe ser mayor a 0 y no más que el saldo.'; err.hidden = false; $('[name=monto]', b).focus(); return false; }
        return d;
      } }] }).then(function (d) { if (!d) return; o = cur(); o.pagos.push({ id: DP.uid(), ts: Date.now(), monto: num(d.monto), forma: d.forma }); saveO(o); renderOrden(); DP.toast('Pago registrado', 'ok'); });
  }
  function printOrden(o) {
    var v = vById(o.vehiculoId), c = cById(o.clienteId), t = calc(o), a = cfg();
    DP.html($('.js-print'), h`<article class="pdoc">
      <header><div><b>${a.nombre}</b><small>${a.direccion} · WhatsApp ${telTxt(a.whatsapp)}</small><small>${a.horario}</small></div><div class="r"><b>Orden de servicio</b><span class="mono">${o.folio}</span><small>Recibido ${fecha(o.ts)} · Entrega ${fecha(o.promesa)}</small></div></header>
      <div class="pdoc__g"><div><h3>Cliente</h3><p>${c.nombre}<br>Tel. ${telTxt(c.tel)}</p></div><div><h3>Vehículo</h3><p>${vName(v)} · ${v.color || ''}<br>Placas ${v.placas} · ${DP.int(o.km)} km · gasolina ${GAS[o.gas]}</p></div></div>
      <h3>Falla reportada</h3><p>${o.falla}</p>${o.diag ? h`<h3>Diagnóstico</h3><p>${o.diag}</p>` : ''}${o.obs ? h`<h3>Observaciones al recibir</h3><p>${o.obs}</p>` : ''}
      <table><thead><tr><th>Concepto</th><th class="r">Cant.</th><th class="r">Importe</th></tr></thead><tbody>
        ${o.trabajos.map(function (x) { return h`<tr><td>${x.desc}</td><td class="r">1</td><td class="r">${DP.money(x.precio)}</td></tr>`; })}
        ${o.refs.map(function (x) { return h`<tr><td>${x.nombre}</td><td class="r">${x.cant}</td><td class="r">${DP.money(x.cant * x.precio)}</td></tr>`; })}
      </tbody><tfoot><tr><th colspan="2">Total</th><td class="r">${DP.money(t.total)}</td></tr><tr><th colspan="2">Pagado</th><td class="r">${DP.money(t.pagado)}</td></tr><tr><th colspan="2">Saldo</th><td class="r">${DP.money(t.saldo)}</td></tr></tfoot></table>
      <p class="small">Garantía: ${a.garantia} El taller no se hace responsable por objetos de valor no reportados.</p>
      <div class="pdoc__sign"><span>Firma del cliente (recibe/entrega)</span><span>${a.responsable}</span></div>
      <p class="small">Consulta el avance con tu folio en el portal del taller.</p></article>`);
    document.body.classList.add('is-printing'); window.print();
    setTimeout(function () { document.body.classList.remove('is-printing'); }, 300);
  }

  /* =====================================================
     RECIBIR VEHÍCULO
     ===================================================== */
  var RV = { vid: null };
  function renderRecv() {
    var v = RV.vid && vehs().filter(function (x) { return x.id === RV.vid; })[0], c = v && cById(v.clienteId);
    DP.html($('.js-recv'), h`
      <div class="card">
        <div class="card__title"><h2><span class="step">1</span>Vehículo y cliente</h2>${v ? h`<span class="badge badge--ok">${DP.icon('check')}Ya es cliente</span>` : h`<span class="badge">Nuevo</span>`}</div>
        <div class="clisearch">
          <label class="search"><span class="sr">Buscar por placas, cliente o modelo</span>${DP.icon('search')}<input class="in js-vq" type="search" placeholder="Buscar por placas, cliente o modelo…" autocomplete="off" aria-controls="v-res"></label>
          <div class="clires js-vres" id="v-res" hidden></div>
        </div>
        ${v ? h`<div class="known"><span class="known__ic">${ic('car')}</span><div><b>${vName(v)} <span class="plate">${v.placas}</span></b><small>${c.nombre} · ${telTxt(c.tel)} · último km ${DP.int(v.km)}</small></div><button type="button" class="linkb js-vclear">Cambiar</button></div>` : h`
        <div class="grid grid--2 g2">
          <label class="field"><span>Nombre del cliente *</span><input class="in" name="nombre" maxlength="80" autocomplete="off"></label>
          <label class="field"><span>WhatsApp (10 dígitos) *</span><input class="in" name="tel" type="tel" inputmode="tel" maxlength="16" autocomplete="off"></label>
          <label class="field"><span>Marca *</span><input class="in" name="marca" list="marcas" maxlength="30" autocomplete="off"></label>
          <label class="field"><span>Modelo *</span><input class="in" name="modelo" maxlength="30" autocomplete="off"></label>
          <label class="field"><span>Año</span><input class="in" name="anio" type="number" min="1960" max="2030" inputmode="numeric"></label>
          <label class="field"><span>Placas *</span><input class="in" name="placas" maxlength="10" autocapitalize="characters" autocomplete="off"></label>
          <label class="field"><span>Color</span><input class="in" name="color" maxlength="20"></label>
          <label class="field"><span>Colonia</span><input class="in" name="colonia" maxlength="40"></label>
        </div>`}
      </div>
      <div class="card">
        <div class="card__title"><h2><span class="step">2</span>Recepción</h2></div>
        <div class="grid grid--3 g2">
          <label class="field"><span>Kilometraje *</span><input class="in" name="km" type="number" min="0" inputmode="numeric" value="${v ? v.km : ''}"></label>
          <label class="field"><span>Gasolina</span><select class="in" name="gas">${GAS.map(function (g, i) { return h`<option value="${i}" ${i === 2 ? raw('selected') : ''}>${g}</option>`; })}</select></label>
          <label class="field"><span>Entrega prometida</span><input class="in" name="promesa" type="date" value="${DP.dayKey(Date.now() + DAY)}" min="${DP.dayKey()}"></label>
        </div>
        <label class="field"><span>¿Qué le pasa? (lo que dice el cliente) *</span><textarea class="in" name="falla" rows="2" maxlength="300" placeholder="Ej. rechinan los frenos al detenerse"></textarea></label>
        <label class="field"><span>Observaciones al recibir</span><input class="in" name="obs" maxlength="160" placeholder="Golpes, rayones, faltantes, objetos de valor"></label>
        <div class="row"><button type="submit" class="b b--pri">${DP.icon('check')}Abrir orden</button><label class="row small"><input type="checkbox" name="avisar" checked class="chk"> Avisar al cliente por WhatsApp</label></div>
      </div>`);
  }
  var rv = $('.js-recv');
  rv.addEventListener('input', function (e) {
    e.target.removeAttribute('aria-invalid');
    if (!e.target.classList.contains('js-vq')) return;
    var qn = DP.norm(e.target.value).trim(), box = $('.js-vres');
    if (!qn) { box.hidden = true; return; }
    var l = vehs().filter(function (v) { var c = cById(v.clienteId); return DP.norm(v.placas + ' ' + vName(v) + ' ' + c.nombre + ' ' + c.tel).indexOf(qn) >= 0; }).slice(0, 6);
    DP.html(box, l.length ? h`${l.map(function (v) { return h`<button type="button" class="clires__i" data-v="${v.id}"><b>${vName(v)} · ${v.placas}</b><small>${cById(v.clienteId).nombre}</small></button>`; })}` : h`<p class="muted small clires__none">No está registrado. Captura sus datos abajo.</p>`);
    box.hidden = false;
  });
  rv.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (b) { RV.vid = b.dataset.v; renderRecv(); var km = $('[name=km]', rv); km.focus(); km.select(); return; }
    if (e.target.closest('.js-vclear')) { RV.vid = null; renderRecv(); $('.js-vq').focus(); }
  });
  rv.addEventListener('keydown', function (e) { if (e.target.classList.contains('js-vq') && e.key === 'Enter') { e.preventDefault(); var f = $('.js-vres [data-v]'); if (f) f.click(); } });
  rv.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = DP.formData(rv), bad = [];
    var need = RV.vid ? ['km', 'falla'] : ['nombre', 'tel', 'marca', 'modelo', 'placas', 'km', 'falla'];
    need.forEach(function (n) { if (d[n] === '' || d[n] == null) bad.push(n); });
    if (!RV.vid && d.tel && digits(d.tel).length !== 10) bad.push('tel');
    if (!RV.vid && d.placas && vehs().some(function (v) { return DP.norm(v.placas).replace(/\W/g, '') === DP.norm(d.placas).replace(/\W/g, ''); })) { DP.toast('Esas placas ya están registradas; búscalas arriba', 'bad'); bad.push('placas'); }
    if (bad.length) { bad.forEach(function (n) { $('[name="' + n + '"]', rv).setAttribute('aria-invalid', 'true'); }); $('[name="' + bad[0] + '"]', rv).focus(); if (bad[0] !== 'placas') DP.toast('Completa los campos marcados', 'bad'); return; }
    var v;
    if (RV.vid) { v = vehs().filter(function (x) { return x.id === RV.vid; })[0]; }
    else {
      var c = { id: 'c' + DP.uid(), nombre: d.nombre, tel: digits(d.tel), colonia: d.colonia, notas: '', alta: Date.now() };
      v = { id: 'v' + DP.uid(), clienteId: c.id, marca: d.marca, modelo: d.modelo, anio: d.anio || '', color: d.color, placas: d.placas.toUpperCase(), km: 0 };
      S.update('clientes', function (l) { return [c].concat(l || []); });
      S.update('vehiculos', function (l) { return [v].concat(l || []); });
    }
    S.update('vehiculos', function (l) { return l.map(function (x) { if (x.id === v.id) x.km = Math.max(num(x.km), num(d.km)); return x; }); });
    var n = S.update('folio', function (f) { return (f || 300) + 1; }), p = d.promesa.split('-');
    var o = { id: 'o' + DP.uid(), folio: (cfg().prefijo || 'TH-') + String(n).padStart(4, '0'), ts: Date.now(), clienteId: v.clienteId, vehiculoId: v.id, km: num(d.km), gas: +d.gas, falla: d.falla, diag: '', obs: d.obs,
      trabajos: [], refs: [], fotos: [], pagos: [], hist: [{ e: 'recibido', ts: Date.now(), nota: '' }], estado: 'recibido', promesa: p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2], 18).getTime() : Date.now() + DAY };
    saveO(o); RV.vid = null;
    if (d.avisar) openWA(cById(o.clienteId).tel, msg(o));
    DP.toast('Orden ' + o.folio + ' abierta', 'ok');
    location.hash = '#orden/' + o.id;
  });

  /* =====================================================
     REFACCIONES
     ===================================================== */
  var I = { q: '', low: false };
  function renderInv() {
    var all = refs(), qn = DP.norm(I.q).trim();
    var l = all.filter(function (r) { return (!I.low || r.stock <= r.min) && (!qn || DP.norm(r.nombre + ' ' + r.codigo).indexOf(qn) >= 0); });
    var val = all.reduce(function (a, r) { return a + r.stock * r.costo; }, 0), low = all.filter(function (r) { return r.stock <= r.min; }).length;
    $('.js-isum').textContent = l.length + ' refacciones · valor del inventario ' + DP.money(val) + ' · ' + low + ' por surtir';
    $('.js-ilow').setAttribute('aria-pressed', I.low);
    DP.html($('.js-ilist'), l.length ? h`${l.map(function (r) { var bajo = r.stock <= r.min; return h`<tr class="${bajo ? 'is-low' : ''}">
      <td class="iname"><b>${r.nombre}</b><small class="mono">${r.codigo}</small></td>
      <td data-l="Precio" class="r num">${DP.money(r.precio)}</td><td data-l="Costo" class="r num">${DP.money(r.costo)}</td>
      <td data-l="Existencia" class="r"><span class="badge ${r.stock === 0 ? 'badge--bad' : bajo ? 'badge--warn' : 'badge--ok'}">${r.stock} pzas</span> <small class="muted">mín. ${r.min}</small></td>
      <td class="iact"><button type="button" class="b b--sm" data-in="${r.id}">${DP.icon('plus')}Entrada</button><button type="button" class="b b--sm b--icon b--ghost" data-ied="${r.id}" aria-label="${'Editar ' + r.nombre}">${DP.icon('edit')}</button><button type="button" class="b b--sm b--icon b--ghost b--bad" data-idel="${r.id}" aria-label="${'Borrar ' + r.nombre}">${DP.icon('trash')}</button></td>
    </tr>`; })}` : h`<tr><td colspan="5"><div class="empty empty--sm"><p>No hay refacciones con ese filtro.</p></div></td></tr>`);
  }
  function editRef(r) {
    var isNew = !r; r = r || { nombre: '', codigo: '', precio: '', costo: '', stock: 0, min: 2 };
    DP.modal({ title: isNew ? 'Nueva refacción' : 'Editar refacción', body: h`
      <label class="field"><span>Nombre *</span><input class="in" name="nombre" value="${r.nombre}" maxlength="80"></label>
      <div class="grid grid--2 g2">
        <label class="field"><span>Código</span><input class="in" name="codigo" value="${r.codigo}" maxlength="20" autocapitalize="characters"></label>
        <label class="field"><span>Precio al cliente *</span><input class="in" name="precio" type="number" min="0" step="any" inputmode="decimal" value="${r.precio}"></label>
        <label class="field"><span>Costo</span><input class="in" name="costo" type="number" min="0" step="any" inputmode="decimal" value="${r.costo}"></label>
        <label class="field"><span>Existencia</span><input class="in" name="stock" type="number" min="0" step="1" inputmode="numeric" value="${r.stock}"></label>
        <label class="field"><span>Mínimo para surtir</span><input class="in" name="min" type="number" min="0" step="1" inputmode="numeric" value="${r.min}"></label>
      </div><p class="small bad js-rerr" role="alert" hidden></p>`,
      actions: [{ label: 'Cancelar', value: null }, { label: isNew ? 'Agregar' : 'Guardar', kind: 'pri', value: function (b) {
        var d = DP.formData(b), err = $('.js-rerr', b);
        var fail = function (m, n) { err.textContent = m; err.hidden = false; $('[name=' + n + ']', b).setAttribute('aria-invalid', 'true'); $('[name=' + n + ']', b).focus(); return false; };
        if (!d.nombre) return fail('Escribe el nombre.', 'nombre');
        if (d.precio === '' || d.precio < 0) return fail('Escribe un precio válido.', 'precio');
        if (d.stock === '' || d.stock < 0) return fail('La existencia no puede ser negativa.', 'stock');
        return d;
      } }] }).then(function (d) {
      if (!d) return;
      var it = { id: isNew ? 'r' + DP.uid() : r.id, nombre: d.nombre, codigo: (d.codigo || '').toUpperCase(), precio: num(d.precio), costo: num(d.costo), stock: Math.round(num(d.stock)), min: Math.round(num(d.min)) };
      S.update('refacciones', function (l) { return isNew ? [it].concat(l || []) : l.map(function (x) { return x.id === it.id ? it : x; }); });
      DP.toast(isNew ? 'Refacción agregada' : 'Refacción actualizada', 'ok');
    });
  }
  $('.js-iq').addEventListener('input', function (e) { I.q = e.target.value; renderInv(); });
  $('.js-ilow').addEventListener('click', function () { I.low = !I.low; renderInv(); });
  $('.js-inew').addEventListener('click', function () { editRef(null); });
  $('.js-ilist').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ied) editRef(rById(b.dataset.ied));
    else if (b.dataset.in) { var r = rById(b.dataset.in); DP.modal({ title: 'Entrada: ' + r.nombre, body: h`<p>Existencia actual: <b>${r.stock}</b></p><label class="field"><span>Piezas que llegaron</span><input class="in" name="n" type="number" min="1" step="1" inputmode="numeric" value="${Math.max(1, r.min * 2 - r.stock)}"></label>`, actions: [{ label: 'Cancelar', value: null }, { label: 'Sumar', kind: 'pri', value: function (bd) { var n = Math.round(DP.formData(bd).n); return n > 0 ? n : false; } }] }).then(function (n) { if (n) { stockMove(r.id, n); DP.toast('+' + n + ' ' + r.nombre, 'ok'); } }); }
    else if (b.dataset.idel) { var x = rById(b.dataset.idel); DP.confirm('Se borrará “' + x.nombre + '”. Las órdenes que la usaron no cambian.', 'Borrar').then(function (ok) { if (ok) { S.update('refacciones', function (l) { return l.filter(function (y) { return y.id !== x.id; }); }); DP.toast('Refacción borrada'); } }); }
  });
  $('.js-icsv').addEventListener('click', function () {
    var rows = [['Código', 'Refacción', 'Precio', 'Costo', 'Existencia', 'Mínimo', 'Por surtir']];
    refs().forEach(function (r) { rows.push([r.codigo, r.nombre, r.precio, r.costo, r.stock, r.min, r.stock <= r.min ? 'Sí' : '']); });
    DP.csv('refacciones-' + DP.dayKey() + '.csv', rows); DP.toast('CSV descargado', 'ok');
  });

  /* =====================================================
     CLIENTES Y VEHÍCULOS
     ===================================================== */
  var CQ = '';
  function renderClis() {
    var qn = DP.norm(CQ).trim(), V = vehs(), O = ords();
    var l = clis().filter(function (c) { var vs = V.filter(function (v) { return v.clienteId === c.id; }); return !qn || DP.norm(c.nombre + ' ' + c.tel + ' ' + vs.map(function (v) { return v.placas + ' ' + vName(v); }).join(' ')).indexOf(qn) >= 0; });
    $('.js-ccount').textContent = l.length + (l.length === 1 ? ' cliente' : ' clientes');
    DP.html($('.js-clist'), l.length ? h`${l.map(function (c) {
      var vs = V.filter(function (v) { return v.clienteId === c.id; }), os = O.filter(function (o) { return o.clienteId === c.id; });
      var gasto = os.reduce(function (a, o) { return a + (o.estado === 'entregado' ? calc(o).total : 0); }, 0), en = os.filter(abierta).length;
      return h`<button type="button" class="ccard" data-c="${c.id}"><span class="ccard__main"><b>${c.nombre}</b><small>${[c.colonia, telTxt(c.tel)].filter(Boolean).join(' · ')}</small></span>
        <span class="ccard__veh">${vs.map(function (v) { return h`<span>${ic('car')}${vName(v)} <span class="plate plate--sm">${v.placas}</span></span>`; })}</span>
        <span class="ccard__st"><span>${os.length} servicios${en ? ' · ' + en + ' en taller' : ''}</span><b class="num">${money0(gasto)}</b></span></button>`; })}` : h`<div class="empty"><p>No hay clientes con esa búsqueda.</p></div>`);
  }
  function editCli(c) {
    var isNew = !c; c = c || { nombre: '', tel: '', colonia: '', notas: '' };
    var vs = isNew ? [] : vehs().filter(function (v) { return v.clienteId === c.id; }), os = isNew ? [] : ords().filter(function (o) { return o.clienteId === c.id; }).sort(function (a, b) { return b.ts - a.ts; });
    var body = document.createElement('div');
    DP.html(body, h`<div class="grid grid--2 g2">
        <label class="field"><span>Nombre *</span><input class="in" name="nombre" value="${c.nombre}" maxlength="80"></label>
        <label class="field"><span>WhatsApp (10 dígitos) *</span><input class="in" name="tel" type="tel" inputmode="tel" value="${c.tel}" maxlength="16"></label>
        <label class="field"><span>Colonia</span><input class="in" name="colonia" value="${c.colonia || ''}" maxlength="40"></label>
        <label class="field"><span>Notas</span><input class="in" name="notas" value="${c.notas || ''}" maxlength="160"></label></div>
      <p class="small bad js-cerr" role="alert" hidden></p>
      ${isNew ? '' : h`<div class="chist"><h3>Vehículos</h3><ul>${vs.map(function (v) { return h`<li><span>${vName(v)} <span class="plate plate--sm">${v.placas}</span> <small class="muted">${v.color || ''} · ${DP.int(v.km)} km</small></span><button type="button" class="b b--sm b--ghost" data-recv="${v.id}">Recibir</button><button type="button" class="b b--sm b--icon b--ghost b--bad" data-vdel="${v.id}" aria-label="${'Quitar ' + vName(v)}">${DP.icon('trash')}</button></li>`; })}</ul>
        <button type="button" class="b b--sm js-vadd">${DP.icon('plus')}Agregar vehículo</button>
        <h3>Servicios (${os.length})</h3>${os.length ? h`<ul>${os.slice(0, 8).map(function (o) { return h`<li><a href="${'#orden/' + o.id}" data-closedlg><span class="mono">${o.folio}</span> ${fechaC(o.ts)} · ${o.falla}</a>${badge(o.estado)}</li>`; })}</ul>` : h`<p class="muted small">Sin servicios todavía.</p>`}
        <div class="row"><button type="button" class="b b--wa js-cwa">${DP.icon('wa')}WhatsApp</button><button type="button" class="b b--bad js-cdel">${DP.icon('trash')}Borrar cliente</button></div></div>`}`);
    body.addEventListener('click', function (e) {
      var dlg = body.closest('dialog'), b = e.target.closest('button,a'); if (!b) return;
      if (b.hasAttribute('data-closedlg')) dlg.close();
      else if (b.dataset.recv) { dlg.close(); RV.vid = b.dataset.recv; location.hash = '#nueva'; renderRecv(); }
      else if (b.dataset.vdel) { var v = vById(b.dataset.vdel); if (ords().some(function (o) { return o.vehiculoId === v.id && abierta(o); })) { DP.toast('Ese vehículo tiene una orden abierta', 'bad'); return; } S.update('vehiculos', function (l) { return l.filter(function (x) { return x.id !== v.id; }); }); b.closest('li').remove(); DP.toast('Vehículo quitado'); }
      else if (b.classList.contains('js-vadd')) { dlg.close(); addVeh(c); }
      else if (b.classList.contains('js-cwa')) openWA(c.tel, 'Hola ' + c.nombre.split(' ')[0] + ', te saluda ' + cfg().nombre + '. ');
      else if (b.classList.contains('js-cdel')) { dlg.close(); if (ords().some(function (o) { return o.clienteId === c.id && abierta(o); })) { DP.toast('Tiene una orden abierta; ciérrala primero', 'bad'); return; } DP.confirm('Se borrará a ' + c.nombre + ' y sus vehículos. Las órdenes pasadas se conservan.', 'Borrar').then(function (ok) { if (!ok) return; S.update('clientes', function (l) { return l.filter(function (x) { return x.id !== c.id; }); }); S.update('vehiculos', function (l) { return l.filter(function (x) { return x.clienteId !== c.id; }); }); DP.toast('Cliente borrado'); }); }
    });
    DP.modal({ title: isNew ? 'Nuevo cliente' : c.nombre, body: body, actions: [{ label: 'Cerrar', value: null }, { label: isNew ? 'Agregar' : 'Guardar', kind: 'pri', value: function (b) {
      var d = DP.formData(b), err = $('.js-cerr', b);
      if (!d.nombre || digits(d.tel).length !== 10) { err.textContent = !d.nombre ? 'Escribe el nombre.' : 'El WhatsApp debe tener 10 dígitos.'; err.hidden = false; var n = $(!d.nombre ? '[name=nombre]' : '[name=tel]', b); n.setAttribute('aria-invalid', 'true'); n.focus(); return false; }
      return d;
    } }] }).then(function (d) {
      if (!d) return;
      var it = Object.assign({}, c, d, { id: isNew ? 'c' + DP.uid() : c.id, tel: digits(d.tel), alta: c.alta || Date.now() });
      S.update('clientes', function (l) { return isNew ? [it].concat(l || []) : l.map(function (x) { return x.id === it.id ? it : x; }); });
      DP.toast(isNew ? 'Cliente agregado' : 'Cliente actualizado', 'ok');
      if (isNew) addVeh(it);
    });
  }
  function addVeh(c) {
    DP.modal({ title: 'Vehículo de ' + c.nombre, body: h`<div class="grid grid--2 g2">
      <label class="field"><span>Marca *</span><input class="in" name="marca" list="marcas" maxlength="30"></label><label class="field"><span>Modelo *</span><input class="in" name="modelo" maxlength="30"></label>
      <label class="field"><span>Año</span><input class="in" name="anio" type="number" min="1960" max="2030" inputmode="numeric"></label><label class="field"><span>Placas *</span><input class="in" name="placas" maxlength="10" autocapitalize="characters"></label>
      <label class="field"><span>Color</span><input class="in" name="color" maxlength="20"></label><label class="field"><span>Kilometraje</span><input class="in" name="km" type="number" min="0" inputmode="numeric"></label></div><p class="small bad js-verr" role="alert" hidden></p>`,
      actions: [{ label: 'Ahora no', value: null }, { label: 'Agregar vehículo', kind: 'pri', value: function (b) {
        var d = DP.formData(b), miss = ['marca', 'modelo', 'placas'].filter(function (n) { return !d[n]; });
        if (miss.length) { $('.js-verr', b).textContent = 'Completa marca, modelo y placas.'; $('.js-verr', b).hidden = false; $('[name=' + miss[0] + ']', b).focus(); return false; }
        return d;
      } }] }).then(function (d) {
      if (!d) return;
      S.update('vehiculos', function (l) { return [{ id: 'v' + DP.uid(), clienteId: c.id, marca: d.marca, modelo: d.modelo, anio: d.anio || '', placas: d.placas.toUpperCase(), color: d.color, km: num(d.km) }].concat(l || []); });
      DP.toast('Vehículo agregado', 'ok');
    });
  }
  $('.js-cq').addEventListener('input', function (e) { CQ = e.target.value; renderClis(); });
  $('.js-cnew').addEventListener('click', function () { editCli(null); });
  $('.js-clist').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (b) editCli(cById(b.dataset.c)); });
  $('.js-ccsv').addEventListener('click', function () {
    var rows = [['Cliente', 'WhatsApp', 'Colonia', 'Vehículo', 'Placas', 'Km']];
    clis().forEach(function (c) { var vs = vehs().filter(function (v) { return v.clienteId === c.id; }); (vs.length ? vs : [null]).forEach(function (v) { rows.push([c.nombre, c.tel, c.colonia, v ? vName(v) : '', v ? v.placas : '', v ? v.km : '']); }); });
    DP.csv('clientes-' + DP.dayKey() + '.csv', rows); DP.toast('CSV descargado', 'ok');
  });

  /* =====================================================
     REPORTES
     ===================================================== */
  function renderRep() {
    var per = $('.js-rper').value, now = new Date(), a, b = Date.now() + 1;
    if (per === 'mes') a = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    else if (per === 'ant') { a = new Date(now.getFullYear(), now.getMonth() - 1, 1).getTime(); b = new Date(now.getFullYear(), now.getMonth(), 1).getTime(); }
    else a = Date.now() - (+per) * DAY;
    var O = ords(), ent = O.filter(function (o) { if (o.estado !== 'entregado') return false; var t = o.hist[o.hist.length - 1].ts; return t >= a && t < b; });
    var recib = O.filter(function (o) { return o.ts >= a && o.ts < b; });
    var cobr = 0, formas = {}; O.forEach(function (o) { o.pagos.forEach(function (p) { if (p.ts >= a && p.ts < b) { cobr += num(p.monto); formas[p.forma] = (formas[p.forma] || 0) + num(p.monto); } }); });
    var mo = 0, rf = 0, util = 0, dias = 0, trab = {};
    ent.forEach(function (o) { var t = calc(o); mo += t.mo; rf += t.rf; util += t.util; dias += (o.hist[o.hist.length - 1].ts - o.ts) / DAY; o.trabajos.forEach(function (x) { trab[x.desc] = (trab[x.desc] || 0) + 1; }); });
    var top = Object.keys(trab).map(function (k) { return [k, trab[k]]; }).sort(function (x, y) { return y[1] - x[1]; }).slice(0, 6), tmax = top.length ? top[0][1] : 1;
    var est = {}; O.filter(abierta).forEach(function (o) { est[o.estado] = (est[o.estado] || 0) + 1; });
    var fmax = Math.max.apply(null, Object.keys(formas).map(function (k) { return formas[k]; }).concat([1]));
    DP.html($('.js-rep'), h`
      <div class="grid grid--4 kpis">
        <div class="kpi"><div class="kpi__label">Cobrado</div><div class="kpi__value">${money0(cobr)}</div><div class="kpi__hint">Pagos recibidos en el periodo</div></div>
        <div class="kpi kpi--ok"><div class="kpi__label">Vehículos entregados</div><div class="kpi__value">${ent.length}</div><div class="kpi__hint">${recib.length} recibidos</div></div>
        <div class="kpi"><div class="kpi__label">Ticket promedio</div><div class="kpi__value">${money0(ent.length ? (mo + rf) / ent.length : 0)}</div><div class="kpi__hint">Por vehículo entregado</div></div>
        <div class="kpi kpi--warn"><div class="kpi__label">Días en taller</div><div class="kpi__value">${ent.length ? (dias / ent.length).toFixed(1) : '0'}</div><div class="kpi__hint">Promedio de recibido a entregado</div></div>
      </div>
      <div class="grid grid--2 rgrid">
        <div class="card"><h2>Mano de obra vs. refacciones</h2>
          <div class="split" role="img" aria-label="${'Mano de obra ' + DP.money(mo) + ', refacciones ' + DP.money(rf)}"><span style="${'flex:' + (mo || 1)}" class="split__a"></span><span style="${'flex:' + (rf || 0)}" class="split__b"></span></div>
          <dl class="sum"><div><dt><i class="dot dot--a"></i>Mano de obra</dt><dd class="num">${DP.money(mo)}</dd></div><div><dt><i class="dot dot--b"></i>Refacciones</dt><dd class="num">${DP.money(rf)}</dd></div><div class="sum__total"><dt>Utilidad estimada</dt><dd class="num">${DP.money(util)}</dd></div></dl></div>
        <div class="card"><h2>Trabajos más hechos</h2>${top.length ? h`<div class="bars">${top.map(function (x) { return h`<div class="bar"><span class="bar__name">${x[0]}</span><span class="bar__track"><span class="bar__fill" style="${'width:' + Math.round(x[1] / tmax * 100) + '%'}"></span></span><b>${x[1]}</b></div>`; })}</div>` : h`<p class="muted">Sin entregas en el periodo.</p>`}</div>
        <div class="card"><h2>Cobrado por forma de pago</h2>${Object.keys(formas).length ? h`<div class="bars">${Object.keys(formas).map(function (k) { return h`<div class="bar"><span class="bar__name">${k}</span><span class="bar__track"><span class="bar__fill" style="${'width:' + Math.round(formas[k] / fmax * 100) + '%'}"></span></span><b class="num">${money0(formas[k])}</b></div>`; })}</div>` : h`<p class="muted">Sin pagos en el periodo.</p>`}</div>
        <div class="card"><h2>Hoy en el taller</h2><ul class="estl">${EST.slice(0, 5).map(function (e) { return h`<li><span>${EST_TXT[e]}</span><b>${est[e] || 0}</b></li>`; })}</ul></div>
      </div>
      <h2 class="sec-title">Entregados en el periodo</h2>
      ${ent.length ? h`<div class="table-wrap"><table class="tbl tbl--stack"><thead><tr><th>Folio</th><th>Vehículo</th><th>Cliente</th><th>Entregado</th><th class="r">Total</th></tr></thead><tbody>${ent.map(function (o) { var v = vById(o.vehiculoId); return h`<tr><td><a class="mono" href="${'#orden/' + o.id}">${o.folio}</a></td><td data-l="Vehículo">${vName(v)} · ${v.placas}</td><td data-l="Cliente">${cById(o.clienteId).nombre}</td><td data-l="Entregado">${fechaC(o.hist[o.hist.length - 1].ts)}</td><td data-l="Total" class="r num">${DP.money(calc(o).total)}</td></tr>`; })}</tbody></table></div>` : h`<div class="empty empty--sm"><p>No hay entregas en este periodo.</p></div>`}`);
  }
  $('.js-rper').addEventListener('change', renderRep);
  $('.js-rprint').addEventListener('click', function () { window.print(); });

  /* =====================================================
     PORTAL DEL CLIENTE (seguimiento por folio)
     ===================================================== */
  function renderPub() {
    var box = $('.js-pub'), id = routeId(), o = id && oById(id), a = cfg();
    var note = h`<p class="pubnote">${ic('link')}<span><b>Portal del cliente:</b> lo que ve tu cliente al abrir el enlace o buscar su folio.</span><a href="${o ? '#orden/' + o.id : '#ordenes'}">Volver al sistema</a></p>`;
    var head = h`<header class="pub__brand"><span class="pub__logo">${ic('wrench')}</span><div><b>${a.nombre}</b><small>${a.direccion}</small></div></header>`;
    if (!o) {
      DP.html(box, h`${note}<div class="pub">${head}<form class="pub__card js-find" novalidate><h1>¿Cómo va mi auto?</h1><p class="muted">Escribe el folio de tu orden y los últimos 4 dígitos de tu WhatsApp.</p>
        <div class="grid grid--2 g2"><label class="field"><span>Folio</span><input class="in" name="folio" placeholder="${a.prefijo + '0330'}" autocapitalize="characters" autocomplete="off"></label>
        <label class="field"><span>Últimos 4 dígitos</span><input class="in" name="tel4" inputmode="numeric" maxlength="4" autocomplete="off"></label></div>
        <p class="small bad js-ferr" role="alert" hidden>No encontramos esa orden. Revisa el folio y el teléfono.</p>
        <button class="b b--pri b--block" type="submit">Consultar</button>
        <p class="small muted hint">Para probar: ${raw(ords().filter(abierta).slice(0, 2).map(function (x) { return DP.esc(x.folio) + ' con ' + DP.esc(digits(cById(x.clienteId).tel).slice(-4)); }).join(' · '))}</p></form></div>`);
      return;
    }
    var v = vById(o.vehiculoId), c = cById(o.clienteId), t = calc(o), k = EST.indexOf(o.estado);
    DP.html(box, h`${note}<div class="pub">${head}
      <div class="pub__hero"><p class="kicker mono">Orden ${o.folio}</p><h1>${vName(v)}</h1><p><span class="plate">${v.placas}</span> · ${c.nombre.split(' ')[0]}</p>
        <p class="pub__st">${EST_TXT[o.estado]}</p>${abierta(o) && o.estado !== 'listo' ? h`<p class="pub__eta">${DP.icon('clock')}Entrega estimada: ${fechaC(o.promesa)}</p>` : ''}</div>
      ${o.estado !== 'cancelado' ? h`<ol class="pstep">${EST.map(function (e, i) { var hh = o.hist.filter(function (x) { return x.e === e; }).pop(); return h`<li class="${i < k ? 'done' : i === k ? 'cur' : ''}"><b>${EST_TXT[e]}</b>${hh && i <= k ? h`<small>${fechaC(hh.ts)} · ${DP.time(hh.ts)}</small>` : ''}</li>`; })}</ol>` : ''}
      ${o.estado === 'autorizacion' ? h`<div class="pub__auth" role="status"><b>${ic('warn')}Necesitamos tu autorización</b><p>Revisa el diagnóstico y el presupuesto. Si estás de acuerdo, autoriza y empezamos la reparación.</p>
        <div class="row"><button type="button" class="b b--ok b--lg js-p-auth">${DP.icon('check')}Autorizar ${DP.money(t.total)}</button><button type="button" class="b b--wa js-p-call">${DP.icon('wa')}Prefiero hablarlo</button></div></div>` : ''}
      ${o.estado === 'listo' ? h`<div class="pub__auth pub__auth--ok" role="status"><b>${DP.icon('check')}¡Tu vehículo está listo!</b><p>Pasa por él en nuestro horario: ${a.horario}.${t.saldo ? ' Saldo por pagar: ' + DP.money(t.saldo) + '.' : ''}</p></div>` : ''}
      ${o.diag ? h`<section class="pub__card"><h2>Diagnóstico</h2><p>${o.diag}</p></section>` : h`<section class="pub__card"><h2>Lo que nos reportaste</h2><p>${o.falla}</p><p class="small muted">Estamos revisando; en cuanto tengamos el diagnóstico te avisamos por WhatsApp.</p></section>`}
      ${o.trabajos.length || o.refs.length ? h`<section class="pub__card"><h2>Presupuesto</h2><ul class="items items--pub">${o.trabajos.map(function (x) { return h`<li><span>${x.desc}</span><b class="num">${DP.money(x.precio)}</b></li>`; })}${o.refs.map(function (x) { return h`<li><span>${x.nombre}<small>${x.cant} pza${x.cant > 1 ? 's' : ''}</small></span><b class="num">${DP.money(x.cant * x.precio)}</b></li>`; })}</ul>
        <dl class="sum"><div class="sum__total"><dt>Total</dt><dd class="num">${DP.money(t.total)}</dd></div>${t.pagado ? h`<div><dt>Pagado</dt><dd class="num">${DP.money(t.pagado)}</dd></div><div><dt>Saldo</dt><dd class="num">${DP.money(t.saldo)}</dd></div>` : ''}</dl></section>` : ''}
      ${o.fotos.length ? h`<section class="pub__card"><h2>Fotos</h2><div class="fotos">${o.fotos.map(function (f) { return h`<figure><img src="${f.src}" alt="${'Foto: ' + (f.nota || 'evidencia')}" width="160" height="120" loading="lazy"><figcaption>${f.nota}</figcaption></figure>`; })}</div></section>` : ''}
      <p class="small muted center">Garantía: ${a.garantia}</p>
      <div class="row center"><button type="button" class="b b--wa js-p-call">${DP.icon('wa')}Escribir al taller</button><a class="b" href="#seguimiento">Consultar otro folio</a></div>
    </div>`);
  }
  $('.js-pub').addEventListener('submit', function (e) {
    e.preventDefault(); var d = DP.formData(e.target), f = DP.norm(d.folio).replace(/\s/g, '');
    var o = ords().filter(function (x) { return DP.norm(x.folio) === f && digits(cById(x.clienteId).tel).slice(-4) === digits(d.tel4); })[0];
    if (!o) { $('.js-ferr').hidden = false; $('[name=folio]', e.target).focus(); return; }
    location.hash = '#seguimiento/' + o.id;
  });
  $('.js-pub').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var o = oById(routeId()); if (!o) return;
    if (b.classList.contains('js-p-call')) openWA(cfg().whatsapp, 'Hola, pregunto por mi orden ' + o.folio + ' (' + vName(vById(o.vehiculoId)) + '). ');
    if (b.classList.contains('js-p-auth')) DP.confirm('Autorizas la reparación por ' + DP.money(calc(o).total) + '. Te avisaremos cuando esté listo.', 'Autorizar').then(function (ok) {
      if (!ok) return; o = oById(o.id); setEstado(o, 'reparacion', 'Autorizado por el cliente en línea'); saveO(o); DP.toast('¡Gracias! Ya empezamos con tu vehículo', 'ok');
    });
  });

  /* =====================================================
     ARRANQUE
     ===================================================== */
  DP.html($('#marcas'), h`${MARCAS.map(function (m) { return h`<option value="${m}"></option>`; })}`);
  DP.html($('#trabajos'), h`${TRABAJOS.map(function (t) { return h`<option value="${t[0]}"></option>`; })}`);
  var current = '';
  function renderView() {
    ({ ordenes: renderOrdenes, orden: renderOrden, nueva: renderRecv, inventario: renderInv, clientes: renderClis, reportes: renderRep, seguimiento: renderPub }[current] || function () {})();
    renderCounts();
  }
  var tmr;
  function typing() { var ae = document.activeElement; return (current === 'nueva' || current === 'orden') && ae && ae.matches && ae.matches('input,textarea,select') && $('main').contains(ae); }
  function soon() {
    if (mute || typing()) { renderCounts(); return; }
    clearTimeout(tmr); tmr = setTimeout(function () { if (typing()) renderCounts(); else renderView(); }, 30);
  }
  var last = {};
  function snap() { ords().forEach(function (o) { last[o.id] = o.estado; }); }
  snap();
  S.on('ordenes', function (l) {
    (l || []).forEach(function (o) { if (last[o.id] === 'autorizacion' && o.estado === 'reparacion' && current !== 'seguimiento') { var hh = o.hist[o.hist.length - 1]; if (hh && /cliente/.test(hh.nota)) DP.toast(cById(o.clienteId).nombre + ' autorizó ' + o.folio, 'ok'); } });
    snap(); soon();
  });
  ['refacciones', 'clientes', 'vehiculos'].forEach(function (k) { S.on(k, soon); });
  DP.demoBar({ store: S, label: 'Sistema funcional', back: '../../#demos', onReset: function () { F.est = 'abiertas'; RV.vid = null; snap(); renderView(); } });
  DP.router({ home: 'ordenes', onChange: function (v) {
    current = v;
    document.body.classList.toggle('is-public', v === 'seguimiento');
    document.body.classList.toggle('has-tabs', v !== 'seguimiento');
    renderView();
  } });
  document.body.classList.remove('boot');
})();
