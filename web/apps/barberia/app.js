/* Blade & Co App · app móvil de barbería: reservas, mis citas, sellos y panel del barbero */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$;

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var COLORES = ['#c99a52', '#d9c4a0', '#e3a29c', '#9fc2a8', '#a9c1de', '#e2c06b', '#c9a9d6'];
  var EST = { confirmada: ['Confirmada', 'brand'], completada: ['Atendida', 'ok'], 'no-asistio': ['No vino', 'warn'], cancelada: ['Cancelada', 'bad'] };
  var METODOS = ['Efectivo', 'Tarjeta', 'Transferencia'];

  /* ---------- fechas y horas ---------- */
  function keyDate(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(k, n) { var d = keyDate(k); d.setDate(d.getDate() + n); return DP.dayKey(d); }
  function today() { return DP.dayKey(new Date()); }
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function dow(k) { return keyDate(k).getDay(); }
  function fmtM(m) { var hh = Math.floor(m / 60), mm = m % 60; return ((hh % 12) || 12) + ':' + String(mm).padStart(2, '0') + ' ' + (hh >= 12 ? 'pm' : 'am'); }
  function fmtDay(k, largo) {
    var d = keyDate(k), t = today();
    var rel = k === t ? 'Hoy' : k === addDays(t, 1) ? 'Mañana' : k === addDays(t, -1) ? 'Ayer' : '';
    var base = DIAS[d.getDay()] + ' ' + d.getDate() + ' ' + MESES[d.getMonth()];
    if (largo) return (rel ? rel + ', ' : '') + base;
    return rel || base;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }
  function initials(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* =====================================================
     DATOS DE EJEMPLO
     ===================================================== */
  function seed(s) {
    var SV = [
      ['corte', 'Corte clásico', 'Tijera y máquina, lavado incluido', 150, 40],
      ['fade', 'Fade / degradado', 'Degradado a la piel o bajo', 180, 45],
      ['barba', 'Barba con toalla caliente', 'Perfilado, aceite y bálsamo', 120, 30],
      ['navaja', 'Afeitado a navaja', 'Ritual completo con espuma caliente', 140, 35],
      ['combo', 'Corte + barba', 'El favorito de la casa', 260, 70],
      ['nino', 'Corte infantil', 'Menores de 12 años', 110, 30],
      ['cejas', 'Diseño de cejas', 'Con navaja', 60, 10],
      ['mascarilla', 'Mascarilla negra', 'Limpieza de puntos negros', 90, 20]
    ].map(function (x) { return { id: x[0], n: x[1], d: x[2], p: x[3], m: x[4], activo: true }; });
    var BB = [
      { id: 'b1', n: 'Toño Ramírez', c: '#c99a52', esp: 'Fades y diseños con navaja', descansa: [1], activo: true },
      { id: 'b2', n: 'Memo Hernández', c: '#d9c4a0', esp: 'Clásicos, navaja y toalla caliente', descansa: [3], activo: true },
      { id: 'b3', n: 'Rafa Ortiz', c: '#e3a29c', esp: 'Cortes infantiles y barba', descansa: [0], activo: true }
    ];
    var HOR = [[600, 900], [600, 1200], [600, 1200], [600, 1200], [600, 1200], [600, 1260], [540, 1140]];
    var NOM = ['Daniel Ortega', 'Luis Fernando Islas', 'Jorge Cázares', 'Miguel Ángel Soto', 'Ricardo Lemus', 'Emiliano Vargas', 'Alejandro Téllez', 'Óscar Monroy', 'Hugo Castelán', 'Iván Pérez', 'Sebastián Lara', 'Arturo Meneses', 'Kevin Hernández', 'Raúl Badillo', 'Mateo Gómez', 'Fernando Cruz', 'Brandon Olvera', 'Pablo Ángeles', 'Eduardo Zúñiga', 'Santiago Ramos'];
    var NOTAS = { 1: 'Le gusta el fade bajo, número 1 a los lados', 4: 'Piel sensible, sin alcohol', 6: 'Trae a su hijo Mateo', 9: 'Siempre llega 10 min antes' };
    var rnd = mulberry(23), t = today();
    var CL = NOM.map(function (n, i) {
      return { id: 'c' + (i + 1), n: n, tel: '775' + String(1000000 + Math.floor(rnd() * 8999999)), nota: NOTAS[i] || '', sellos: 0, canjes: 0, alta: addDays(t, -40 - Math.floor(rnd() * 200)) };
    });
    CL[0].tel = '7751234567'; CL[0].alta = addDays(t, -120);
    CL[17].alta = addDays(t, -9); CL[18].alta = addDays(t, -4); CL[19].alta = addDays(t, -2);

    var citas = [], folio = 1000, peso = [6, 3, 3, 3, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
    var pool = []; peso.forEach(function (w, i) { if (i) for (var k = 0; k < w; k++) pool.push(i); });
    var combos = [['combo'], ['corte'], ['fade'], ['corte'], ['fade', 'barba'], ['barba'], ['navaja'], ['nino'], ['corte', 'cejas'], ['fade', 'cejas'], ['combo', 'mascarilla']];
    var svById = {}; SV.forEach(function (x) { svById[x.id] = x; });
    var nm = nowMin();
    for (var off = -28; off <= 7; off++) {
      var f = addDays(t, off), d = dow(f), hr = HOR[d];
      if (!hr) continue;
      BB.forEach(function (b) {
        if (b.descansa.indexOf(d) >= 0) return;
        var p = off < 0 ? .62 : off === 0 ? .6 : Math.max(.12, .45 - off * .05);
        var m = hr[0];
        while (m < hr[1] - 30) {
          if (rnd() < p) {
            var sv = combos[Math.floor(rnd() * combos.length)];
            var dur = sv.reduce(function (a, id) { return a + svById[id].m; }, 0);
            if (m + dur > hr[1]) break;
            var ci = CL[pool[Math.floor(rnd() * pool.length)]];
            if (b.id === 'b3' && rnd() < .3) sv = ['nino'];
            dur = sv.reduce(function (a, id) { return a + svById[id].m; }, 0);
            var total = sv.reduce(function (a, id) { return a + svById[id].p; }, 0);
            var past = off < 0 || (off === 0 && m + dur <= nm);
            var est = 'confirmada', r = rnd();
            if (past) est = r < .9 ? 'completada' : r < .96 ? 'no-asistio' : 'cancelada';
            var c = { id: 'a' + (++folio), folio: folio, clienteId: ci.id, nombre: ci.n, tel: ci.tel, servicios: sv, barberoId: b.id, fecha: f, hora: m, dur: dur, total: total, estado: est, origen: rnd() < .62 ? 'app' : 'mostrador', nota: '', ts: Date.now() - (30 - off) * 864e5 };
            if (est === 'completada') c.pago = { metodo: METODOS[r < .55 ? 0 : r < .8 ? 1 : 2], cobrado: total };
            citas.push(c);
            m += Math.ceil(dur / 15) * 15;
          } else m += 30;
        }
      });
    }
    // Daniel (el cliente de la demo): 6 visitas atendidas y una cita próxima
    var mias = citas.filter(function (c) { return c.estado === 'completada' && c.fecha < t; }).filter(function (c, i) { return i % 23 === 4; }).slice(0, 6);
    mias.forEach(function (c) { c.clienteId = 'c1'; c.nombre = CL[0].n; c.tel = CL[0].tel; });
    var fy = addDays(t, 2); while (!HOR[dow(fy)] || dow(fy) === 1) fy = addDays(fy, 1);
    var hy = Math.min(1020, HOR[dow(fy)][1] - 90);
    citas = citas.filter(function (c) { return !(c.barberoId === 'b1' && c.fecha === fy && c.hora < hy + 70 && hy < c.hora + c.dur); });
    citas.push({ id: 'a' + (++folio), folio: folio, clienteId: 'c1', nombre: CL[0].n, tel: CL[0].tel, servicios: ['combo'], barberoId: 'b1', fecha: fy, hora: hy, dur: 70, total: 260, estado: 'confirmada', origen: 'app', nota: '', ts: Date.now() - 864e5 });

    CL.forEach(function (cl) { var n = citas.filter(function (c) { return c.clienteId === cl.id && c.estado === 'completada'; }).length; cl.sellos = n % 8; cl.canjes = Math.floor(n / 8); });
    CL[0].sellos = 6; CL[3].sellos = 8; CL[8].sellos = 8;

    s.set('servicios', SV);
    s.set('barberos', BB);
    s.set('horario', HOR);
    s.set('clientes', CL);
    s.set('citas', citas);
    s.set('bloqueos', [{ id: 'k1', barberoId: 'b2', fecha: addDays(t, 1), desde: 840, hasta: 900, motivo: 'Comida familiar' }]);
    s.set('folio', folio);
    s.set('yo', { clienteId: 'c1' });
    s.set('ajustes', { nombre: 'Blade & Co', wa: '527750000000', meta: 8, premio: 'Corte clásico gratis', premioValor: 150, anticipo: 30, paso: 15, direccion: 'Calle 21 de Mayo 108, Centro, Tulancingo, Hgo.' });
  }

  var S = DP.store('barberia', seed);
  var aj = function () { return S.get('ajustes', {}); };
  var servicios = function () { return S.get('servicios', []); };
  var barberos = function () { return S.get('barberos', []); };
  var citas = function () { return S.get('citas', []); };
  var clientes = function () { return S.get('clientes', []); };
  var horario = function () { return S.get('horario', []); };
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function svc(id) { return byId(servicios(), id); }
  function barb(id) { return byId(barberos(), id); }
  function cli(id) { return byId(clientes(), id); }
  function yo() { var y = S.get('yo', null); return y && cli(y.clienteId); }
  function svNames(ids) { return ids.map(function (id) { var x = svc(id); return x ? x.n : id; }).join(' + '); }
  function barbShort(id) { var b = barb(id); return b ? b.n.split(' ')[0] : 'Sin asignar'; }
  function folioTxt(c) { return 'BC-' + c.folio; }
  function money(n) { return DP.money(n).replace('.00', ''); }
  function saveCita(c) { S.update('citas', function (l) { var i = l.findIndex(function (x) { return x.id === c.id; }); if (i >= 0) l[i] = c; else l.push(c); return l; }, []); }
  function patchCli(id, fn) { S.update('clientes', function (l) { l.forEach(function (c) { if (c.id === id) fn(c); }); return l; }, []); }

  /* ---------- disponibilidad ---------- */
  function hoursOf(k) { return horario()[dow(k)] || null; }
  function busyOf(fecha, bid, exceptId) {
    var out = [];
    citas().forEach(function (c) { if (c.fecha === fecha && c.barberoId === bid && c.id !== exceptId && (c.estado === 'confirmada' || c.estado === 'completada')) out.push([c.hora, c.hora + c.dur]); });
    S.get('bloqueos', []).forEach(function (k) { if (k.fecha === fecha && (!k.barberoId || k.barberoId === bid)) out.push([k.desde, k.hasta]); });
    return out;
  }
  function works(b, fecha) { return b && b.activo && b.descansa.indexOf(dow(fecha)) < 0 && !!hoursOf(fecha); }
  function freeSlots(fecha, bid, dur, exceptId, ignoreLead) {
    var b = barb(bid), hr = hoursOf(fecha), t = today();
    if (!works(b, fecha) || fecha < t) return [];
    var a = aj(), step = a.paso || 15, busy = busyOf(fecha, bid, exceptId), min = 0, out = [];
    if (fecha === t && !ignoreLead) min = Math.ceil((nowMin() + (+a.anticipo || 0)) / step) * step;
    for (var m = hr[0]; m + dur <= hr[1]; m += step) {
      if (m < min) continue;
      if (!busy.some(function (r) { return m < r[1] && r[0] < m + dur; })) out.push(m);
    }
    return out;
  }
  /* horarios libres con cualquier barbero: asigna al que tenga menos citas ese día */
  function anySlots(fecha, dur) {
    var map = {};
    barberos().filter(function (b) { return works(b, fecha); }).forEach(function (b) {
      var load = citas().filter(function (c) { return c.fecha === fecha && c.barberoId === b.id && c.estado === 'confirmada'; }).length;
      freeSlots(fecha, b.id, dur).forEach(function (m) { if (!map[m] || map[m].load > load) map[m] = { bid: b.id, load: load }; });
    });
    return Object.keys(map).map(Number).sort(function (a, b) { return a - b; }).map(function (m) { return { m: m, bid: map[m].bid }; });
  }
  function slotsFor(fecha, bid, dur) { return bid ? freeSlots(fecha, bid, dur).map(function (m) { return { m: m, bid: bid }; }) : anySlots(fecha, dur); }

  /* ---------- mensajes y archivos ---------- */
  function citaTxt(c) { return svNames(c.servicios) + ' con ' + barbShort(c.barberoId) + ' el ' + fmtDay(c.fecha, true).replace(/^(Hoy|Mañana), /, '') + ' a las ' + fmtM(c.hora); }
  function waNegocio(c) { return DP.wa(aj().wa, 'Hola, reservé en la app de ' + aj().nombre + ': ' + citaTxt(c) + '. Folio ' + folioTxt(c) + '. A nombre de ' + c.nombre + '.'); }
  function waRecordatorio(c) {
    var n = c.nombre.split(' ')[0];
    return DP.wa('52' + digits(c.tel).slice(-10), 'Hola ' + n + ', te esperamos ' + (c.fecha === addDays(today(), 1) ? 'mañana ' : c.fecha === today() ? 'hoy ' : 'el ') + fmtDay(c.fecha, true).replace(/^(Hoy|Mañana), /, '') + ' a las ' + fmtM(c.hora) + ' en ' + aj().nombre + ' para tu ' + svNames(c.servicios) + ' con ' + barbShort(c.barberoId) + '. Si no puedes venir, avísanos por aquí. ¡Gracias!');
  }
  function ics(c) {
    var p = function (k, m) { return k.replace(/-/g, '') + 'T' + String(Math.floor(m / 60)).padStart(2, '0') + String(m % 60).padStart(2, '0') + '00'; };
    var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DigiPyme//Blade y Co//ES', 'BEGIN:VEVENT', 'UID:' + c.id + '@bladeco.demo', 'DTSTAMP:' + p(today(), nowMin()),
      'DTSTART:' + p(c.fecha, c.hora), 'DTEND:' + p(c.fecha, c.hora + c.dur), 'SUMMARY:' + aj().nombre + ' · ' + svNames(c.servicios),
      'DESCRIPTION:Con ' + barbShort(c.barberoId) + '. Folio ' + folioTxt(c) + '.', 'LOCATION:' + (aj().direccion || '').replace(/,/g, '\\,'),
      'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', 'DESCRIPTION:Tu cita en ' + aj().nombre, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar' }));
    a.download = 'cita-' + folioTxt(c) + '.ics'; document.body.appendChild(a); a.click(); a.remove();
  }

  /* =====================================================
     CLIENTE · RESERVAR
     ===================================================== */
  var bk = { step: 1, sel: [], bid: '', fecha: null, hora: null, asign: null, done: null };
  var STEP_T = ['', '¿Qué te vas a hacer?', '¿Con quién?', '¿Qué día y a qué hora?', 'Tus datos'];
  function bkDur() { return bk.sel.reduce(function (a, id) { var x = svc(id); return a + (x ? x.m : 0); }, 0); }
  function bkTotal() { return bk.sel.reduce(function (a, id) { var x = svc(id); return a + (x ? x.p : 0); }, 0); }
  function stepOk(n) { return n === 1 ? bk.sel.length > 0 : n === 2 ? true : n === 3 ? bk.fecha && bk.hora != null : true; }

  function renderBook(keepScroll) {
    var box = $('.js-book'), strip = $('.days', box), sl = strip ? strip.scrollLeft : 0;
    if (bk.done) { renderDone(box); return; }
    var steps = h`<div class="steps" aria-hidden="true">${[1, 2, 3, 4].map(function (i) { return h`<i class="${i < bk.step ? 'on' : i === bk.step ? 'cur' : ''}"></i>`; })}</div>`;
    var body;
    if (bk.step === 1) {
      body = h`<ul class="pick">${servicios().filter(function (x) { return x.activo; }).map(function (x) {
        return h`<li><label><input type="checkbox" value="${x.id}" ${bk.sel.indexOf(x.id) >= 0 ? 'checked' : ''}><span class="tick">${DP.icon('check')}</span><b>${x.n}</b><span class="price num">${money(x.p)}</span><small>${x.d} · ${x.m} min</small></label></li>`;
      })}</ul>`;
    } else if (bk.step === 2) {
      var opts = [{ id: '', n: 'El que esté libre', esp: 'Te damos el primer horario disponible' }].concat(barberos().filter(function (b) { return b.activo; }));
      body = h`<ul class="pick pick--barber">${opts.map(function (b) {
        var rest = b.descansa && b.descansa.length ? 'Descansa: ' + b.descansa.map(function (d) { return DIAS[d]; }).join(', ') : '';
        return h`<li><label><input type="radio" name="bb" value="${b.id}" ${bk.bid === b.id ? 'checked' : ''}><span class="av ${b.id ? '' : 'av--any'}" style="--c:${b.c || ''}">${b.id ? initials(b.n) : DP.icon('users')}</span><b>${b.n}</b><small>${b.esp}${rest ? ' · ' + rest : ''}</small></label></li>`;
      })}</ul>`;
    } else if (bk.step === 3) {
      var t = today(), dur = bkDur(), days = [];
      for (var i = 0; i < 14; i++) {
        var k = addDays(t, i), n = slotsFor(k, bk.bid, dur).length, closed = !hoursOf(k);
        days.push({ k: k, n: n, why: closed ? 'Cerrado' : n ? n + ' libres' : 'Lleno' });
      }
      if (!bk.fecha || !days.some(function (d) { return d.k === bk.fecha && d.n; })) { var first = days.filter(function (d) { return d.n; })[0]; bk.fecha = first ? first.k : null; bk.hora = null; }
      var slots = bk.fecha ? slotsFor(bk.fecha, bk.bid, dur) : [];
      if (bk.hora != null && !slots.some(function (x) { return x.m === bk.hora; })) { bk.hora = null; }
      var groups = [['Mañana', 0, 720], ['Tarde', 720, 1080], ['Noche', 1080, 1440]].map(function (g) {
        var l = slots.filter(function (x) { return x.m >= g[1] && x.m < g[2]; });
        return l.length ? h`<p class="slot-group">${g[0]}</p><div class="slots">${l.map(function (x) { return h`<button type="button" class="slot" data-slot="${x.m}" data-bid="${x.bid}" aria-pressed="${String(bk.hora === x.m)}">${fmtM(x.m)}</button>`; })}</div>` : '';
      });
      body = h`<div class="days" role="toolbar" aria-label="Día de la cita">${days.map(function (d) {
          var dt = keyDate(d.k);
          return h`<button type="button" class="day" data-day="${d.k}" aria-pressed="${String(bk.fecha === d.k)}" ${d.n ? '' : 'disabled'} aria-label="${fmtDay(d.k, true)}, ${d.why}"><small>${d.k === t ? 'hoy' : DIAS_C[dt.getDay()]}</small><b>${dt.getDate()}</b><span class="day__n">${d.n ? d.n : '—'}</span></button>`;
        })}</div>
        ${bk.fecha ? h`<p class="small muted">${cap(fmtDay(bk.fecha, true))} · ${bk.bid ? 'con ' + barbShort(bk.bid) : 'con el barbero que esté libre'}</p>${groups}` : h`<div class="empty">${DP.icon('cal')}<p>No hay horarios libres en las próximas dos semanas con esta elección.</p><button type="button" class="b" data-goto="2">Elegir otro barbero</button></div>`}`;
    } else {
      var me = yo() || {};
      body = h`<form class="js-bkform" novalidate>
        <div class="summary"><dl>
          <dt>Servicio</dt><dd>${svNames(bk.sel)}</dd>
          <dt>Barbero</dt><dd>${barb(bk.asign) ? barb(bk.asign).n : ''}${bk.bid ? '' : ' (el que estaba libre)'}</dd>
          <dt>Cuándo</dt><dd>${cap(fmtDay(bk.fecha, true))}, ${fmtM(bk.hora)}</dd>
          <dt>Duración</dt><dd>${bkDur()} min</dd>
          <dt>Total</dt><dd>${money(bkTotal())} <span class="small muted">· pagas en la barbería</span></dd>
        </dl></div>
        <label class="field"><span>Tu nombre</span><input class="in" name="nombre" autocomplete="name" required minlength="2" value="${me.n || ''}"></label>
        <label class="field"><span>WhatsApp (10 dígitos)</span><input class="in" name="tel" type="tel" inputmode="numeric" autocomplete="tel-national" required value="${me.tel || ''}" placeholder="775 123 4567"></label>
        <label class="field"><span>¿Algo que debamos saber? (opcional)</span><textarea class="in" name="nota" rows="2" placeholder="Ej. fade bajo, número 2 arriba"></textarea></label>
        <p class="err js-bkerr" role="alert"></p>
      </form>`;
    }
    var installCard = bk.step === 1 && installEvt ? h`<div class="inline-check"><span>Instala la app en tu celular para reservar más rápido.</span><button type="button" class="b b--sm b--pri js-install" style="margin-left:auto">Instalar</button></div>` : '';
    DP.html(box, h`
      <div class="head"><p class="step-lbl">Paso ${bk.step} de 4</p><h1 id="r-title">${STEP_T[bk.step]}</h1>${steps}</div>
      ${installCard}${body}
      <div class="bookbar">
        <div class="bookbar__t"><b class="num">${money(bkTotal())}</b><small>${bk.sel.length ? bk.sel.length + (bk.sel.length === 1 ? ' servicio' : ' servicios') + ' · ' + bkDur() + ' min' : 'Elige al menos un servicio'}</small></div>
        ${bk.step > 1 ? h`<button type="button" class="b b--ghost js-back">Atrás</button>` : ''}
        <button type="button" class="b b--pri js-next" ${stepOk(bk.step) ? '' : 'disabled'}>${bk.step === 4 ? 'Confirmar cita' : 'Continuar'}</button>
      </div>`);
    var ns = $('.days', box);
    if (ns) {
      if (keepScroll) ns.scrollLeft = sl;
      else { var on = $('.day[aria-pressed="true"]', ns); if (on) ns.scrollLeft = Math.max(0, on.offsetLeft - ns.offsetLeft - 8); }
    }
  }
  function renderDone(box) {
    var c = byId(citas(), bk.done);
    if (!c) { bk.done = null; renderBook(); return; }
    DP.html(box, h`<div class="done">
      <div class="done__ok">${DP.icon('check')}</div>
      <h1 id="r-title">¡Listo, ${c.nombre.split(' ')[0]}!</h1>
      <p class="folio">Folio ${folioTxt(c)}</p>
      <p>${svNames(c.servicios)} con <b>${barb(c.barberoId) ? barb(c.barberoId).n : ''}</b><br>${cap(fmtDay(c.fecha, true))} a las <b>${fmtM(c.hora)}</b></p>
      <div class="stack">
        <button type="button" class="b b--block js-ics" data-id="${c.id}">${DP.icon('cal')} Agregar a mi calendario</button>
        <a class="b b--wa b--block" href="${waNegocio(c)}" target="_blank" rel="noopener">${DP.icon('wa')} Avisar por WhatsApp</a>
        <a class="b b--pri b--block" href="#citas">Ver mis citas</a>
        <button type="button" class="b b--ghost b--block js-again">Hacer otra reserva</button>
      </div></div>`);
  }
  function confirmBooking() {
    var f = $('.js-bkform'), d = DP.formData(f), err = $('.js-bkerr'), tel = digits(d.tel).slice(-10);
    if (d.nombre.length < 2) { err.textContent = 'Escribe tu nombre.'; f.nombre.focus(); return; }
    if (tel.length !== 10) { err.textContent = 'El WhatsApp debe tener 10 dígitos.'; f.tel.focus(); return; }
    var dur = bkDur();
    if (freeSlots(bk.fecha, bk.asign, dur).indexOf(bk.hora) < 0) {
      DP.toast('Ese horario se acaba de ocupar. Elige otro, por favor.', 'bad'); bk.step = 3; bk.hora = null; renderBook(); return;
    }
    var c0 = clientes().filter(function (x) { return digits(x.tel).slice(-10) === tel; })[0], cid;
    if (c0) { cid = c0.id; patchCli(cid, function (x) { x.n = d.nombre; }); }
    else { cid = 'c' + DP.uid(); S.update('clientes', function (l) { l.push({ id: cid, n: d.nombre, tel: tel, nota: '', sellos: 0, canjes: 0, alta: today() }); return l; }, []); }
    S.set('yo', { clienteId: cid });
    var folio = S.update('folio', function (n) { return (n || 1000) + 1; }, 1000);
    var c = { id: 'a' + DP.uid(), folio: folio, clienteId: cid, nombre: d.nombre, tel: tel, servicios: bk.sel.slice(), barberoId: bk.asign, fecha: bk.fecha, hora: bk.hora, dur: dur, total: bkTotal(), estado: 'confirmada', origen: 'app', nota: d.nota, ts: Date.now() };
    saveCita(c);
    bk = { step: 1, sel: [], bid: '', fecha: null, hora: null, asign: null, done: c.id };
    renderBook(); toTop();
    DP.toast('Cita confirmada', 'ok');
  }
  $('.js-book').addEventListener('change', function (e) {
    var t = e.target;
    if (t.type === 'checkbox' && bk.step === 1) { bk.sel = $$('.pick input:checked').map(function (x) { return x.value; }); bk.fecha = null; bk.hora = null; renderBook(); }
    if (t.name === 'bb') { bk.bid = t.value; bk.fecha = null; bk.hora = null; renderBook(); }
  });
  $('.js-book').addEventListener('click', function (e) {
    var t = e.target.closest('button,a'); if (!t) return;
    if (t.dataset.day) { bk.fecha = t.dataset.day; bk.hora = null; renderBook(true); }
    else if (t.dataset.slot) { bk.hora = +t.dataset.slot; bk.asign = t.dataset.bid; renderBook(true); var nx = $('.js-next'); if (nx) nx.focus({ preventScroll: true }); }
    else if (t.dataset.goto) { bk.step = +t.dataset.goto; renderBook(); }
    else if (t.classList.contains('js-back')) { bk.step--; renderBook(); toTop(); }
    else if (t.classList.contains('js-next')) {
      if (!stepOk(bk.step)) return;
      if (bk.step === 4) { confirmBooking(); return; }
      bk.step++; renderBook(); toTop();
    }
    else if (t.classList.contains('js-ics')) ics(byId(citas(), t.dataset.id));
    else if (t.classList.contains('js-again')) { bk.done = null; renderBook(); }
  });

  /* =====================================================
     CLIENTE · MIS CITAS
     ===================================================== */
  function isUpcoming(c) { var t = today(); return c.estado === 'confirmada' && (c.fecha > t || (c.fecha === t && c.hora + c.dur > nowMin())); }
  function renderMine() {
    var me = yo(), box = $('.js-mine');
    $('.js-hello').textContent = me ? 'Hola, ' + me.n.split(' ')[0] + '.' : '';
    if (!me) { DP.html(box, h`<div class="empty">${DP.icon('cal')}<p>Aún no tienes citas. Reserva la primera en un minuto.</p><a class="b b--pri" href="#reservar">Reservar cita</a></div>`); return; }
    var mine = citas().filter(function (c) { return c.clienteId === me.id; });
    var up = mine.filter(isUpcoming).sort(function (a, b) { return (a.fecha + a.hora / 1e4) > (b.fecha + b.hora / 1e4) ? 1 : -1; });
    var past = mine.filter(function (c) { return !isUpcoming(c); }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.hora - a.hora; }).slice(0, 10);
    DP.html(box, h`
      <h2 class="list-title">Próximas</h2>
      ${up.length ? up.map(function (c) {
        var b = barb(c.barberoId) || {};
        return h`<article class="appt" style="--c:${b.c || ''}"><div class="appt__time">${fmtM(c.hora)}<small>${fmtDay(c.fecha)}</small></div><div>
          <h3>${svNames(c.servicios)}</h3><p>Con ${b.n || ''} · ${c.dur} min · ${money(c.total)}</p><p class="small">Folio ${folioTxt(c)}</p>
          <div class="appt__acts">
            <button type="button" class="b b--sm" data-move="${c.id}">Cambiar hora</button>
            <button type="button" class="b b--sm" data-ics="${c.id}">${DP.icon('cal')} Calendario</button>
            <a class="b b--sm b--wa" href="${waNegocio(c)}" target="_blank" rel="noopener" aria-label="Escribir a la barbería por WhatsApp">${DP.icon('wa')} WhatsApp</a>
            <button type="button" class="b b--sm b--bad" data-cancel="${c.id}">Cancelar</button>
          </div></div></article>`;
      }) : h`<div class="empty">${DP.icon('cal')}<p>No tienes citas próximas.</p><a class="b b--pri" href="#reservar">Reservar cita</a></div>`}
      <h2 class="list-title">Historial</h2>
      ${past.length ? past.map(function (c) {
        var b = barb(c.barberoId) || {}, e = EST[c.estado] || EST.confirmada;
        return h`<article class="appt ${c.estado === 'cancelada' ? 'is-gone' : ''}" style="--c:${b.c || ''}"><div class="appt__time">${keyDate(c.fecha).getDate()} ${MESES[keyDate(c.fecha).getMonth()]}<small>${fmtM(c.hora)}</small></div><div>
          <h3>${svNames(c.servicios)}</h3><p>Con ${b.n || ''} · <span class="badge badge--${e[1]}">${e[0]}</span></p>
          <div class="appt__acts"><button type="button" class="b b--sm" data-repeat="${c.id}">Repetir</button></div></div></article>`;
      }) : h`<p class="muted">Todavía no hay visitas anteriores.</p>`}
      <p class="small muted" style="margin-top:16px">Reservas a nombre de <b>${me.n}</b> · ${me.tel}. <button type="button" class="b b--sm b--ghost js-me">Cambiar mis datos</button></p>`);
  }
  function moveCita(c, asBarber) {
    var body = document.createElement('div'), sel = { fecha: c.fecha < today() ? today() : c.fecha, hora: null };
    function draw() {
      var days = []; for (var i = 0; i < 14; i++) { var k = addDays(today(), i); days.push({ k: k, n: freeSlots(k, c.barberoId, c.dur, c.id, asBarber).length }); }
      var sl = freeSlots(sel.fecha, c.barberoId, c.dur, c.id, asBarber);
      DP.html(body, h`<p class="muted">${svNames(c.servicios)} con ${barbShort(c.barberoId)} · ${c.dur} min</p>
        <div class="days" role="toolbar" aria-label="Nuevo día">${days.map(function (d) { var dt = keyDate(d.k); return h`<button type="button" class="day" data-d="${d.k}" aria-pressed="${String(sel.fecha === d.k)}" ${d.n ? '' : 'disabled'} aria-label="${fmtDay(d.k, true)}"><small>${DIAS_C[dt.getDay()]}</small><b>${dt.getDate()}</b><span class="day__n">${d.n || '—'}</span></button>`; })}</div>
        ${sl.length ? h`<div class="slots">${sl.map(function (m) { return h`<button type="button" class="slot" data-m="${m}" aria-pressed="${String(sel.hora === m)}">${fmtM(m)}</button>`; })}</div>` : h`<p class="muted">Sin horarios libres ese día.</p>`}`);
    }
    body.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.d) { sel.fecha = b.dataset.d; sel.hora = null; var s = $('.days', body).scrollLeft; draw(); $('.days', body).scrollLeft = s; }
      if (b.dataset.m) { sel.hora = +b.dataset.m; $$('.slot', body).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }
    });
    draw();
    return DP.modal({ title: 'Cambiar día u hora', body: body, actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar cambio', kind: 'pri', value: function () { if (sel.hora == null) { DP.toast('Elige una hora', 'bad'); return false; } return true; } }] })
      .then(function (ok) {
        if (!ok) return;
        var cur = byId(citas(), c.id); cur.fecha = sel.fecha; cur.hora = sel.hora; saveCita(cur);
        DP.toast('Cita movida al ' + fmtDay(sel.fecha, true) + ', ' + fmtM(sel.hora), 'ok');
      });
  }
  function cancelCita(c) {
    return DP.confirm('¿Cancelar tu cita del ' + fmtDay(c.fecha, true) + ' a las ' + fmtM(c.hora) + '? El horario quedará libre para alguien más.', 'Sí, cancelar').then(function (ok) {
      if (!ok) return; var cur = byId(citas(), c.id); cur.estado = 'cancelada'; saveCita(cur); DP.toast('Cita cancelada');
    });
  }
  function editMe() {
    var me = yo() || {};
    DP.modal({ title: 'Mis datos', body: h`<label class="field"><span>Nombre</span><input class="in" name="n" value="${me.n || ''}" autocomplete="name"></label><label class="field"><span>WhatsApp (10 dígitos)</span><input class="in" name="tel" type="tel" inputmode="numeric" value="${me.tel || ''}"></label><p class="small muted">Si escribes el número de otro cliente, verás sus citas (así funciona entrar con tu teléfono).</p>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) { var d = DP.formData(b); if (d.n.length < 2 || digits(d.tel).length < 10) { DP.toast('Revisa nombre y teléfono', 'bad'); return false; } return d; } }] })
      .then(function (d) {
        if (!d) return; var tel = digits(d.tel).slice(-10);
        var other = clientes().filter(function (x) { return digits(x.tel).slice(-10) === tel; })[0];
        if (other) { S.set('yo', { clienteId: other.id }); if (other.id === me.id) patchCli(me.id, function (x) { x.n = d.n; }); }
        else if (me.id) patchCli(me.id, function (x) { x.n = d.n; x.tel = tel; });
        else { var id = 'c' + DP.uid(); S.update('clientes', function (l) { l.push({ id: id, n: d.n, tel: tel, nota: '', sellos: 0, canjes: 0, alta: today() }); return l; }, []); S.set('yo', { clienteId: id }); }
        DP.toast('Datos guardados', 'ok');
      });
  }
  $('.js-mine').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var c = byId(citas(), t.dataset.move || t.dataset.ics || t.dataset.cancel || t.dataset.repeat);
    if (t.dataset.move) moveCita(c);
    else if (t.dataset.ics) ics(c);
    else if (t.dataset.cancel) cancelCita(c);
    else if (t.dataset.repeat) {
      bk = { step: 3, sel: c.servicios.filter(function (id) { var x = svc(id); return x && x.activo; }), bid: barb(c.barberoId) && barb(c.barberoId).activo ? c.barberoId : '', fecha: null, hora: null, asign: null, done: null };
      if (!bk.sel.length) bk.step = 1;
      location.hash = '#reservar';
    } else if (t.classList.contains('js-me')) editMe();
  });

  /* =====================================================
     CLIENTE · TARJETA DE SELLOS
     ===================================================== */
  var cutIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 4l12 16M18 4L6 20"/><circle cx="6" cy="4" r="2"/><circle cx="18" cy="4" r="2"/></svg>';
  var giftIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13M12 8c-2-4-6-4-6-1s6 1 6 1zm0 0c2-4 6-4 6-1s-6 1-6 1z"/></svg>';
  function renderCard() {
    var me = yo(), box = $('.js-card'), a = aj(), meta = +a.meta || 8;
    if (!me) { DP.html(box, h`<div class="empty">${DP.icon('star')}<p>Tu tarjeta se activa con tu primera reserva.</p><a class="b b--pri" href="#reservar">Reservar cita</a></div>`); return; }
    var s = Math.min(me.sellos, meta), ready = me.sellos >= meta, code = 'BC-' + me.id.toUpperCase().slice(-6);
    var visits = citas().filter(function (c) { return c.clienteId === me.id && c.estado === 'completada'; }).sort(function (x, y) { return x.fecha < y.fecha ? 1 : -1; });
    var stamps = []; for (var i = 0; i < meta; i++) stamps.push(i < s ? DP.raw('<span class="stamp__s on">' + cutIcon + '</span>') : i === meta - 1 ? DP.raw('<span class="stamp__s gift">' + giftIcon + '</span>') : h`<span class="stamp__s">${i + 1}</span>`);
    var shareUrl = location.href.split('#')[0] + '#reservar';
    DP.html(box, h`
      <div class="stamp" role="img" aria-label="${s} de ${meta} sellos">
        <div class="row row--between"><h2>${a.nombre}</h2><span class="code">${code}</span></div>
        <p>${me.n}</p>
        <div class="stamp__grid">${stamps}</div>
        <div class="stamp__foot"><span><b>${s}</b> de ${meta} sellos</span><span>${ready ? '¡Premio listo!' : 'Te faltan ' + (meta - s)}</span></div>
      </div>
      ${ready ? h`<div class="reward"><b>🎉 Tienes: ${a.premio}</b><p class="small" style="margin:4px 0 0">Muestra tu código en caja en tu próxima visita.</p></div>` : h`<p class="muted" style="margin-top:12px">Al juntar ${meta} sellos te ganas: <b>${a.premio}</b>.</p>`}
      <div class="card card--flat" style="margin-top:14px"><div class="myqr"><div class="myqr__code js-myqr" aria-label="Código QR de cliente ${code}" role="img"></div><div><b>Tu código de cliente</b><p class="small muted" style="margin:4px 0 0">El barbero lo escanea al cobrar para sumar tu sello.</p><p class="code" style="margin:6px 0 0">${code}</p></div></div></div>
      <h2 class="list-title">Tus visitas</h2>
      ${visits.length ? h`<ul class="mini">${visits.slice(0, 6).map(function (c) { return h`<li><span>${keyDate(c.fecha).getDate()} ${MESES[keyDate(c.fecha).getMonth()]} · ${svNames(c.servicios)}</span><b>+1</b></li>`; })}</ul>` : h`<p class="muted">Aún no hay visitas atendidas.</p>`}
      <a class="b b--wa b--block" style="margin-top:16px" target="_blank" rel="noopener" href="${DP.wa('', 'Te recomiendo ' + a.nombre + ' en Tulancingo. Aparta tu cita desde aquí: ' + shareUrl)}">${DP.icon('wa')} Recomendar a un amigo</a>`);
    DP.qr(code, 112).then(function (svg) { var el = $('.js-myqr'); if (el) el.innerHTML = svg; }).catch(function () {});
  }

  /* =====================================================
     BARBERO · AGENDA
     ===================================================== */
  var ag = { fecha: today(), modo: 'dia', bid: '*', center: true };
  function dayCitas(fecha, bid) {
    return citas().filter(function (c) { return c.fecha === fecha && (bid === '*' || c.barberoId === bid); }).sort(function (a, b) { return a.hora - b.hora; });
  }
  function renderAgenda() {
    var strip = $('.js-adays'), sl = strip.scrollLeft, t = today();
    $$('.js-aseg button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.m === ag.modo)); });
    var days = []; for (var i = -7; i <= 21; i++) days.push(addDays(t, i));
    DP.html(strip, h`${days.map(function (k) {
      var dt = keyDate(k), n = dayCitas(k, ag.bid).filter(function (c) { return c.estado === 'confirmada' || c.estado === 'completada'; }).length;
      return h`<button type="button" class="day" data-day="${k}" aria-pressed="${String(k === ag.fecha)}" aria-label="${fmtDay(k, true)}, ${n} citas"><small>${k === t ? 'hoy' : DIAS_C[dt.getDay()]}</small><b>${dt.getDate()}</b><span class="day__n">${hoursOf(k) ? n : 'cerr.'}</span></button>`;
    })}`);
    var on = $('.day[aria-pressed="true"]', strip);
    if (ag.center && on) { strip.scrollLeft = Math.max(0, on.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + 31); ag.center = false; } else strip.scrollLeft = sl;
    DP.html($('.js-abarbers'), h`${[{ id: '*', n: 'Todos' }].concat(barberos().filter(function (b) { return b.activo; })).map(function (b) { return h`<button type="button" class="chip" data-bid="${b.id}" aria-pressed="${String(ag.bid === b.id)}">${b.id === '*' ? b.n : b.n.split(' ')[0]}</button>`; })}`);
    if (ag.modo === 'semana') return renderWeek();
    $('.js-agenda-sub').textContent = cap(fmtDay(ag.fecha, true));
    var list = dayCitas(ag.fecha, ag.bid), act = list.filter(function (c) { return c.estado === 'confirmada' || c.estado === 'completada'; });
    var bs = ag.bid === '*' ? barberos().filter(function (b) { return works(b, ag.fecha); }) : [barb(ag.bid)].filter(function (b) { return works(b, ag.fecha); });
    var hr = hoursOf(ag.fecha), freeMin = 0;
    if (hr) bs.forEach(function (b) { var busy = busyOf(ag.fecha, b.id).reduce(function (a, r) { return a + Math.max(0, Math.min(r[1], hr[1]) - Math.max(r[0], hr[0])); }, 0); freeMin += Math.max(0, hr[1] - hr[0] - busy); });
    DP.html($('.js-akpis'), h`
      <div class="kpi"><div class="kpi__label">Citas</div><div class="kpi__value">${act.length}</div></div>
      <div class="kpi"><div class="kpi__label">Atendidas</div><div class="kpi__value">${list.filter(function (c) { return c.estado === 'completada'; }).length}</div></div>
      <div class="kpi"><div class="kpi__label">Ingreso esperado</div><div class="kpi__value num">${money(act.reduce(function (a, c) { return a + (c.pago ? c.pago.cobrado : c.total); }, 0))}</div></div>
      <div class="kpi"><div class="kpi__label">Tiempo libre</div><div class="kpi__value">${Math.round(freeMin / 30) / 2} h</div></div>`);
    var box = $('.js-alist');
    if (!hr) { DP.html(box, h`<div class="empty">${DP.icon('clock')}<p>La barbería está cerrada este día.</p></div>`); return; }
    if (!bs.length) { DP.html(box, h`<div class="empty">${DP.icon('user')}<p>${barbShort(ag.bid)} descansa este día.</p></div>`); return; }
    var bloq = S.get('bloqueos', []).filter(function (k) { return k.fecha === ag.fecha && (ag.bid === '*' || !k.barberoId || k.barberoId === ag.bid); });
    var items = list.map(function (c) { return { t: c.hora, c: c }; }).concat(bloq.map(function (k) { return { t: k.desde, k: k }; }));
    if (ag.bid !== '*' && ag.fecha >= t) {
      // huecos libres de al menos 30 minutos para ese barbero
      var busy = busyOf(ag.fecha, ag.bid).sort(function (a, b) { return a[0] - b[0]; }), cur = hr[0];
      if (ag.fecha === t) cur = Math.max(cur, Math.ceil(nowMin() / 15) * 15);
      busy.concat([[hr[1], hr[1]]]).forEach(function (r) { if (r[0] - cur >= 30) items.push({ t: cur, free: [cur, r[0]] }); cur = Math.max(cur, r[1]); });
    }
    items.sort(function (a, b) { return a.t - b.t || (a.free ? 1 : -1); });
    var nm = nowMin();
    DP.html(box, h`${items.length ? items.map(function (it) {
      if (it.free) return h`<div class="free"><span>Libre ${fmtM(it.free[0])} – ${fmtM(it.free[1])}</span><button type="button" class="b b--sm" data-walk="${it.free[0]}">+ Cita</button></div>`;
      if (it.k) return h`<div class="blocked"><span><b>${fmtM(it.k.desde)} – ${fmtM(it.k.hasta)}</b> · Bloqueado${it.k.barberoId ? ' (' + barbShort(it.k.barberoId) + ')' : ' (todos)'}${it.k.motivo ? ': ' + it.k.motivo : ''}</span><button type="button" class="b b--sm b--ghost" data-unblock="${it.k.id}" aria-label="Quitar bloqueo">${DP.icon('trash')}</button></div>`;
      return apptCard(it.c, ag.fecha === t && it.c.hora <= nm && nm < it.c.hora + it.c.dur);
    }) : h`<div class="empty">${DP.icon('cal')}<p>No hay citas este día.</p></div>`}`);
  }
  function apptCard(c, now) {
    var b = barb(c.barberoId) || {}, e = EST[c.estado] || EST.confirmada, k = cli(c.clienteId);
    var acts;
    if (c.estado === 'confirmada') acts = h`<button type="button" class="b b--sm b--ok" data-pay="${c.id}">Cobrar</button><button type="button" class="b b--sm" data-noshow="${c.id}">No vino</button><a class="b b--sm b--wa" href="${waRecordatorio(c)}" target="_blank" rel="noopener" aria-label="Enviar recordatorio a ${c.nombre}">${DP.icon('wa')} Recordar</a><button type="button" class="b b--sm" data-edit="${c.id}" aria-label="Editar cita">${DP.icon('edit')}</button><button type="button" class="b b--sm b--bad" data-del="${c.id}" aria-label="Cancelar cita">${DP.icon('x')}</button>`;
    else acts = h`${c.pago ? h`<span class="small muted">${money(c.pago.cobrado)} · ${c.pago.metodo}${c.pago.premio ? ' · usó premio' : ''}</span>` : ''}<button type="button" class="b b--sm b--ghost" data-undo="${c.id}">Deshacer</button>`;
    return h`<article class="appt ${now ? 'is-now' : ''} ${c.estado === 'cancelada' ? 'is-gone' : ''}" style="--c:${b.c || ''}">
      <div class="appt__time">${fmtM(c.hora)}<small>${c.dur} min</small></div>
      <div><div class="row row--between"><h3>${c.nombre}</h3><span class="badge badge--${e[1]}">${now && c.estado === 'confirmada' ? 'En silla' : e[0]}</span></div>
      <p>${svNames(c.servicios)} · ${money(c.total)}</p>
      <p class="small">${b.n || ''} · ${c.origen === 'app' ? 'Reservó en la app' : 'En mostrador'}${k && k.sellos >= (+aj().meta || 8) ? ' · 🎁 tiene premio' : ''}</p>
      ${c.nota || (k && k.nota) ? h`<p class="small">📝 ${c.nota || k.nota}</p>` : ''}
      <div class="appt__acts">${acts}</div></div></article>`;
  }
  function renderWeek() {
    var d = keyDate(ag.fecha), monday = addDays(ag.fecha, -((d.getDay() + 6) % 7)), rows = [], tot = 0, n = 0, t = today();
    var bs = barberos().filter(function (b) { return b.activo && (ag.bid === '*' || b.id === ag.bid); });
    for (var i = 0; i < 7; i++) {
      var k = addDays(monday, i), hr = hoursOf(k), segs = [], cap0 = 0, booked = 0, cnt = 0, money0 = 0;
      bs.forEach(function (b) {
        if (!works(b, k)) return; cap0 += hr[1] - hr[0];
        var l = citas().filter(function (c) { return c.fecha === k && c.barberoId === b.id && (c.estado === 'confirmada' || c.estado === 'completada'); });
        var mins = l.reduce(function (a, c) { return a + c.dur; }, 0); booked += mins; cnt += l.length;
        money0 += l.reduce(function (a, c) { return a + (c.pago ? c.pago.cobrado : c.total); }, 0);
        segs.push({ c: b.c, m: mins });
      });
      tot += money0; n += cnt;
      rows.push({ k: k, hr: hr, segs: segs, cap: cap0, pct: cap0 ? Math.round(booked / cap0 * 100) : 0, cnt: cnt, money: money0 });
    }
    $('.js-agenda-sub').textContent = 'Semana del ' + keyDate(monday).getDate() + ' ' + MESES[keyDate(monday).getMonth()];
    DP.html($('.js-akpis'), h`<div class="kpi"><div class="kpi__label">Citas de la semana</div><div class="kpi__value">${n}</div></div><div class="kpi"><div class="kpi__label">Ingreso de la semana</div><div class="kpi__value num">${money(tot)}</div></div>`);
    DP.html($('.js-alist'), h`<div class="row row--between" style="margin-bottom:10px"><button type="button" class="b b--sm" data-week="-7">← Anterior</button><button type="button" class="b b--sm" data-week="7">Siguiente →</button></div>
      <div class="week">${rows.map(function (r) {
        return h`<button type="button" class="wday ${r.hr ? '' : 'is-closed'}" data-wday="${r.k}"><span><b>${DIAS_C[dow(r.k)]} ${keyDate(r.k).getDate()}</b><small>${r.k === t ? 'hoy' : r.hr ? r.pct + '% lleno' : 'cerrado'}</small></span>
          <span class="occ" aria-hidden="true">${r.segs.map(function (s) { return h`<i style="width:${r.cap ? (s.m / r.cap * 100).toFixed(1) : 0}%;background:${s.c}"></i>`; })}</span>
          <span class="num small">${r.cnt} · ${money(r.money)}</span></button>`;
      })}</div>`);
  }
  /* cobrar: método, premio de la tarjeta y sello */
  function payCita(c) {
    var k = cli(c.clienteId), a = aj(), meta = +a.meta || 8, canUse = k && k.sellos >= meta;
    var body = h`<p><b>${c.nombre}</b> · ${svNames(c.servicios)}</p>
      <label class="field"><span>Total a cobrar</span><input class="in" name="cobrado" type="number" min="0" step="10" value="${c.total}" inputmode="decimal"></label>
      <label class="field"><span>Forma de pago</span><select class="in" name="metodo">${METODOS.map(function (m) { return h`<option>${m}</option>`; })}</select></label>
      ${canUse ? h`<label class="inline-check"><input type="checkbox" name="premio"><span>Usar premio de la tarjeta: <b>${a.premio}</b> (−${money(a.premioValor || 0)})</span></label>` : k ? h`<p class="small muted">Con esta visita suma ${Math.min(meta, k.sellos + 1)} de ${meta} sellos.</p>` : ''}`;
    DP.modal({ title: 'Cobrar cita', body: body, onOpen: function (b) {
      var p = $('[name="premio"]', b), inp = $('[name="cobrado"]', b);
      if (p) p.addEventListener('change', function () { inp.value = Math.max(0, c.total - (p.checked ? +a.premioValor || 0 : 0)); });
    }, actions: [{ label: 'Cancelar', value: null }, { label: 'Cobrar y terminar', kind: 'ok', value: function (b) { var d = DP.formData(b); if (d.cobrado === '' || d.cobrado < 0) { DP.toast('Revisa el total', 'bad'); return false; } return d; } }] })
      .then(function (d) {
        if (!d) return;
        var cur = byId(citas(), c.id); cur.estado = 'completada'; cur.pago = { metodo: d.metodo, cobrado: +d.cobrado, premio: !!d.premio }; saveCita(cur);
        if (k) patchCli(k.id, function (x) { if (d.premio) { x.sellos -= meta; x.canjes = (x.canjes || 0) + 1; } else x.sellos += 1; });
        DP.toast(d.premio ? 'Cobrado · premio canjeado' : 'Cobrado · +1 sello para ' + c.nombre.split(' ')[0], 'ok');
      });
  }
  function undoCita(c) {
    var cur = byId(citas(), c.id), meta = +aj().meta || 8;
    if (cur.estado === 'completada' && cur.clienteId) patchCli(cur.clienteId, function (x) { if (cur.pago && cur.pago.premio) { x.sellos += meta; x.canjes = Math.max(0, (x.canjes || 0) - 1); } else x.sellos = Math.max(0, x.sellos - 1); });
    if (cur.estado === 'cancelada' && freeSlots(cur.fecha, cur.barberoId, cur.dur, cur.id, true).indexOf(cur.hora) < 0) { DP.toast('Ese horario ya está ocupado; mueve la cita con “Editar”.', 'bad'); }
    cur.estado = 'confirmada'; delete cur.pago; saveCita(cur); DP.toast('Cita regresada a confirmada');
  }
  /* alta o edición de cita desde el mostrador */
  function citaForm(c, preset) {
    var isNew = !c; preset = preset || {};
    c = c || { servicios: ['corte'], barberoId: ag.bid !== '*' ? ag.bid : (barberos().filter(function (b) { return b.activo && works(b, ag.fecha); })[0] || {}).id, fecha: ag.fecha < today() ? today() : ag.fecha, hora: preset.hora, nota: '' };
    var body = document.createElement('div');
    DP.html(body, h`
      ${isNew ? h`<label class="field"><span>Cliente</span><select class="in" name="cid"><option value="">— Cliente nuevo —</option>${clientes().slice().sort(function (a, b) { return a.n.localeCompare(b.n); }).map(function (k) { return h`<option value="${k.id}">${k.n} · ${k.tel}</option>`; })}</select></label>
      <div class="two js-newcli"><label class="field"><span>Nombre</span><input class="in" name="n" autocomplete="off"></label><label class="field"><span>WhatsApp</span><input class="in" name="tel" type="tel" inputmode="numeric"></label></div>` : h`<p><b>${c.nombre}</b> · ${c.tel}</p>`}
      <fieldset class="dows"><legend>Servicios</legend>${servicios().filter(function (x) { return x.activo || c.servicios.indexOf(x.id) >= 0; }).map(function (x) { return h`<label><input type="checkbox" name="sv_${x.id}" ${c.servicios.indexOf(x.id) >= 0 ? 'checked' : ''}>${x.n}</label>`; })}</fieldset>
      <div class="two"><label class="field"><span>Barbero</span><select class="in" name="bid">${barberos().filter(function (b) { return b.activo || b.id === c.barberoId; }).map(function (b) { return h`<option value="${b.id}" ${b.id === c.barberoId ? 'selected' : ''}>${b.n}</option>`; })}</select></label>
      <label class="field"><span>Día</span><input class="in" type="date" name="fecha" value="${c.fecha}" min="${today()}"></label></div>
      <label class="field"><span>Hora</span><select class="in" name="hora"></select></label>
      <p class="small muted js-cinfo"></p>
      <label class="field"><span>Nota (opcional)</span><input class="in" name="nota" value="${c.nota || ''}"></label>`);
    function sel() { return servicios().filter(function (x) { var el = body.querySelector('[name="sv_' + x.id + '"]'); return el && el.checked; }).map(function (x) { return x.id; }); }
    function upd() {
      var ids = sel(), dur = ids.reduce(function (a, id) { return a + svc(id).m; }, 0), tot = ids.reduce(function (a, id) { return a + svc(id).p; }, 0);
      var f = body.querySelector('[name="fecha"]').value, b = body.querySelector('[name="bid"]').value, hs = body.querySelector('[name="hora"]'), prev = hs.value ? +hs.value : c.hora;
      var sl = dur && f ? freeSlots(f, b, dur, c.id, true) : [];
      DP.html(hs, sl.length ? h`${sl.map(function (m) { return h`<option value="${m}" ${m === prev ? 'selected' : ''}>${fmtM(m)}</option>`; })}` : h`<option value="">Sin horarios libres</option>`);
      body.querySelector('.js-cinfo').textContent = ids.length ? dur + ' min · ' + money(tot) + (works(barb(b), f) ? '' : ' · ' + barbShort(b) + ' no trabaja ese día') : 'Elige al menos un servicio';
    }
    body.addEventListener('change', function (e) {
      if (e.target.name === 'cid') body.querySelector('.js-newcli').hidden = !!e.target.value;
      if (e.target.name !== 'hora' && e.target.name !== 'nota') upd();
    });
    upd();
    DP.modal({ title: isNew ? 'Nueva cita' : 'Editar cita', body: body, actions: [{ label: 'Cancelar', value: null }, { label: isNew ? 'Agendar' : 'Guardar', kind: 'pri', value: function (b) {
      var d = DP.formData(b), ids = sel();
      if (!ids.length) { DP.toast('Elige al menos un servicio', 'bad'); return false; }
      if (d.hora === '') { DP.toast('No hay hora libre con esa elección', 'bad'); return false; }
      if (isNew && !d.cid && (d.n.length < 2 || digits(d.tel).length < 10)) { DP.toast('Escribe nombre y WhatsApp de 10 dígitos', 'bad'); return false; }
      d.ids = ids; return d;
    } }] }).then(function (d) {
      if (!d) return;
      var dur = d.ids.reduce(function (a, id) { return a + svc(id).m; }, 0), tot = d.ids.reduce(function (a, id) { return a + svc(id).p; }, 0);
      if (isNew) {
        var cid = d.cid, k;
        if (!cid) {
          var tel = digits(d.tel).slice(-10); k = clientes().filter(function (x) { return digits(x.tel).slice(-10) === tel; })[0];
          if (k) cid = k.id; else { cid = 'c' + DP.uid(); k = { id: cid, n: d.n, tel: tel, nota: '', sellos: 0, canjes: 0, alta: today() }; S.update('clientes', function (l) { l.push(k); return l; }, []); }
        } else k = cli(cid);
        var folio = S.update('folio', function (n) { return (n || 1000) + 1; }, 1000);
        saveCita({ id: 'a' + DP.uid(), folio: folio, clienteId: cid, nombre: k.n, tel: k.tel, servicios: d.ids, barberoId: d.bid, fecha: d.fecha, hora: +d.hora, dur: dur, total: tot, estado: 'confirmada', origen: 'mostrador', nota: d.nota, ts: Date.now() });
        DP.toast('Cita agendada para ' + k.n.split(' ')[0], 'ok');
      } else {
        var cur = byId(citas(), c.id); cur.servicios = d.ids; cur.barberoId = d.bid; cur.fecha = d.fecha; cur.hora = +d.hora; cur.dur = dur; cur.total = tot; cur.nota = d.nota; saveCita(cur);
        DP.toast('Cita actualizada', 'ok');
      }
      if (d.fecha !== ag.fecha) { ag.fecha = d.fecha; ag.center = true; renderAgenda(); }
    });
  }
  function blockForm() {
    var body = document.createElement('div'), f0 = ag.fecha < today() ? today() : ag.fecha;
    DP.html(body, h`<label class="field"><span>¿Quién?</span><select class="in" name="bid"><option value="">Toda la barbería</option>${barberos().filter(function (b) { return b.activo; }).map(function (b) { return h`<option value="${b.id}" ${ag.bid === b.id ? 'selected' : ''}>${b.n}</option>`; })}</select></label>
      <label class="field"><span>Día</span><input class="in" type="date" name="fecha" value="${f0}" min="${today()}"></label>
      <div class="two"><label class="field"><span>Desde</span><select class="in" name="desde"></select></label><label class="field"><span>Hasta</span><select class="in" name="hasta"></select></label></div>
      <label class="field"><span>Motivo (opcional)</span><input class="in" name="motivo" placeholder="Comida, trámite, curso…"></label>`);
    function upd() {
      var hr = hoursOf(body.querySelector('[name="fecha"]').value) || [540, 1260], o = [];
      for (var m = hr[0]; m <= hr[1]; m += 30) o.push(m);
      DP.html(body.querySelector('[name="desde"]'), h`${o.slice(0, -1).map(function (m, i) { return h`<option value="${m}" ${i === 4 ? 'selected' : ''}>${fmtM(m)}</option>`; })}`);
      DP.html(body.querySelector('[name="hasta"]'), h`${o.slice(1).map(function (m, i) { return h`<option value="${m}" ${i === 5 ? 'selected' : ''}>${fmtM(m)}</option>`; })}`);
    }
    body.addEventListener('change', function (e) { if (e.target.name === 'fecha') upd(); });
    upd();
    DP.modal({ title: 'Bloquear horario', body: body, actions: [{ label: 'Cancelar', value: null }, { label: 'Bloquear', kind: 'pri', value: function (b) { var d = DP.formData(b); if (!d.fecha || +d.hasta <= +d.desde) { DP.toast('“Hasta” debe ser después de “Desde”', 'bad'); return false; } return d; } }] })
      .then(function (d) {
        if (!d) return;
        var choque = citas().filter(function (c) { return c.fecha === d.fecha && c.estado === 'confirmada' && (!d.bid || c.barberoId === d.bid) && c.hora < +d.hasta && +d.desde < c.hora + c.dur; }).length;
        S.update('bloqueos', function (l) { l.push({ id: 'k' + DP.uid(), barberoId: d.bid, fecha: d.fecha, desde: +d.desde, hasta: +d.hasta, motivo: d.motivo }); return l; }, []);
        DP.toast(choque ? 'Bloqueado. Ojo: hay ' + choque + ' cita(s) en ese horario.' : 'Horario bloqueado', choque ? 'bad' : 'ok');
        ag.fecha = d.fecha; ag.center = true; if (view === 'agenda') renderAgenda(); else if (view === 'negocio') renderNegocio();
      });
  }
  $('.js-aseg').addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) { ag.modo = b.dataset.m; renderAgenda(); } });
  $('.js-adays').addEventListener('click', function (e) { var b = e.target.closest('[data-day]'); if (b) { ag.fecha = b.dataset.day; if (ag.modo === 'semana') ag.modo = 'semana'; renderAgenda(); } });
  $('.js-abarbers').addEventListener('click', function (e) { var b = e.target.closest('[data-bid]'); if (b) { ag.bid = b.dataset.bid; renderAgenda(); } });
  $('.js-walkin').addEventListener('click', function () { citaForm(null); });
  $('.js-block').addEventListener('click', blockForm);
  $('.js-alist').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var id = t.dataset.pay || t.dataset.noshow || t.dataset.edit || t.dataset.del || t.dataset.undo, c = id && byId(citas(), id);
    if (t.dataset.pay) payCita(c);
    else if (t.dataset.noshow) { c.estado = 'no-asistio'; saveCita(c); DP.toast('Marcada como “no vino”'); }
    else if (t.dataset.edit) citaForm(c);
    else if (t.dataset.del) DP.confirm('¿Cancelar la cita de ' + c.nombre + ' a las ' + fmtM(c.hora) + '?', 'Cancelar cita').then(function (ok) { if (ok) { c = byId(citas(), id); c.estado = 'cancelada'; saveCita(c); DP.toast('Cita cancelada'); } });
    else if (t.dataset.undo) undoCita(c);
    else if (t.dataset.walk) citaForm(null, { hora: +t.dataset.walk });
    else if (t.dataset.unblock) DP.confirm('¿Quitar este bloqueo?', 'Quitar').then(function (ok) { if (ok) S.update('bloqueos', function (l) { return l.filter(function (k) { return k.id !== t.dataset.unblock; }); }, []); });
    else if (t.dataset.week) { ag.fecha = addDays(ag.fecha, +t.dataset.week); ag.center = true; renderAgenda(); }
    else if (t.dataset.wday) { ag.fecha = t.dataset.wday; ag.modo = 'dia'; ag.center = true; renderAgenda(); }
  });

  /* =====================================================
     BARBERO · CLIENTES
     ===================================================== */
  var kq = '', kf = 'todos';
  var KF = [['todos', 'Todos'], ['premio', 'Con premio'], ['frecuentes', 'Frecuentes'], ['ausentes', 'Hace tiempo'], ['nuevos', 'Nuevos']];
  function cliStats() {
    var st = {}, t = today();
    citas().forEach(function (c) {
      var s = st[c.clienteId] = st[c.clienteId] || { visitas: 0, ultima: null, gasto: 0, proxima: null };
      if (c.estado === 'completada') { s.visitas++; s.gasto += c.pago ? c.pago.cobrado : c.total; if (!s.ultima || c.fecha > s.ultima) s.ultima = c.fecha; }
      if (c.estado === 'confirmada' && c.fecha >= t && (!s.proxima || c.fecha < s.proxima.fecha)) s.proxima = c;
    });
    return st;
  }
  function renderClientes() {
    var st = cliStats(), meta = +aj().meta || 8, t = today(), q = DP.norm(kq);
    DP.html($('.js-kfilter'), h`${KF.map(function (f) { return h`<button type="button" class="chip" data-f="${f[0]}" aria-pressed="${String(kf === f[0])}">${f[1]}</button>`; })}`);
    var list = clientes().map(function (k) { return { k: k, s: st[k.id] || { visitas: 0, ultima: null, gasto: 0 } }; }).filter(function (x) {
      if (q && DP.norm(x.k.n + ' ' + x.k.tel).indexOf(q) < 0) return false;
      if (kf === 'premio') return x.k.sellos >= meta;
      if (kf === 'frecuentes') return x.s.visitas >= 4;
      if (kf === 'ausentes') return x.s.ultima && x.s.ultima < addDays(t, -21) && !x.s.proxima;
      if (kf === 'nuevos') return x.k.alta >= addDays(t, -30);
      return true;
    }).sort(function (a, b) { return (b.s.ultima || b.k.alta) > (a.s.ultima || a.k.alta) ? 1 : -1; });
    $('.js-kcount').textContent = clientes().length + ' clientes registrados';
    DP.html($('.js-klist'), list.length ? h`${list.map(function (x) {
      return h`<button type="button" class="cli" data-cli="${x.k.id}"><span class="av av--sm" style="--c:#e9dcc2">${initials(x.k.n)}</span><span style="min-width:0"><b>${x.k.n}</b><small>${x.s.visitas} visitas · ${x.s.ultima ? 'última ' + fmtDay(x.s.ultima) : 'sin visitas'}${x.s.proxima ? ' · próxima ' + fmtDay(x.s.proxima.fecha) : ''}</small></span><span class="badge ${x.k.sellos >= meta ? 'badge--ok' : ''}">${x.k.sellos >= meta ? '🎁 premio' : x.k.sellos + '/' + meta}</span></button>`;
    })}` : h`<div class="empty">${DP.icon('users')}<p>${kq ? 'Nadie coincide con “' + kq + '”.' : 'No hay clientes en este filtro.'}</p></div>`);
  }
  function cliModal(k) {
    var isNew = !k, st = k ? (cliStats()[k.id] || { visitas: 0, gasto: 0 }) : null, meta = +aj().meta || 8;
    k = k || { n: '', tel: '', nota: '', sellos: 0 };
    var hist = isNew ? [] : citas().filter(function (c) { return c.clienteId === k.id; }).sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; }).slice(0, 8);
    var body = h`<label class="field"><span>Nombre</span><input class="in" name="n" value="${k.n}" autocomplete="off"></label>
      <label class="field"><span>WhatsApp (10 dígitos)</span><input class="in" name="tel" type="tel" inputmode="numeric" value="${k.tel}"></label>
      <label class="field"><span>Notas (gustos, cuidados)</span><textarea class="in" name="nota" rows="2">${k.nota}</textarea></label>
      ${isNew ? '' : h`<div class="grid kpis" style="margin:0 0 14px"><div class="kpi"><div class="kpi__label">Visitas</div><div class="kpi__value">${st.visitas}</div></div><div class="kpi"><div class="kpi__label">Ha gastado</div><div class="kpi__value num">${money(st.gasto)}</div></div></div>
      <div class="inline-check" style="justify-content:space-between"><span>Sellos: <b class="js-sellos">${k.sellos}</b> de ${meta}</span><span class="row"><button type="button" class="b b--sm js-s-minus" aria-label="Quitar un sello">−1</button><button type="button" class="b b--sm js-s-plus" aria-label="Agregar un sello">+1</button></span></div>
      <div class="row" style="margin-bottom:14px"><a class="b b--wa b--sm" target="_blank" rel="noopener" href="${DP.wa('52' + digits(k.tel).slice(-10), 'Hola ' + k.n.split(' ')[0] + ', hace tiempo que no te vemos en ' + aj().nombre + '. ¿Te apartamos un lugar esta semana? Reserva aquí: ' + location.href.split('#')[0] + '#reservar')}">${DP.icon('wa')} Invitar a regresar</a><button type="button" class="b b--sm js-k-book">+ Agendar cita</button></div>
      <h3>Historial</h3>${hist.length ? h`<ul class="mini">${hist.map(function (c) { var e = EST[c.estado]; return h`<li><span>${keyDate(c.fecha).getDate()} ${MESES[keyDate(c.fecha).getMonth()]} · ${svNames(c.servicios)} · ${barbShort(c.barberoId)}</span><span class="badge badge--${e[1]}">${e[0]}</span></li>`; })}</ul>` : h`<p class="muted">Sin citas todavía.</p>`}`}`;
    var acts = [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) { var d = DP.formData(b); if (d.n.length < 2 || digits(d.tel).length < 10) { DP.toast('Nombre y WhatsApp de 10 dígitos', 'bad'); return false; } return d; } }];
    if (!isNew) acts.unshift({ label: 'Borrar', kind: 'bad', value: 'del' });
    DP.modal({ title: isNew ? 'Nuevo cliente' : k.n, body: body, actions: acts, onOpen: function (b, dlg) {
      var step = function (n) { patchCli(k.id, function (x) { x.sellos = Math.max(0, x.sellos + n); }); var el = $('.js-sellos', b); if (el) el.textContent = cli(k.id).sellos; };
      var m = $('.js-s-minus', b), p = $('.js-s-plus', b), kb = $('.js-k-book', b);
      if (m) m.addEventListener('click', function () { step(-1); });
      if (p) p.addEventListener('click', function () { step(1); });
      if (kb) kb.addEventListener('click', function () { dlg.close(); setTimeout(function () { citaForm(null); setTimeout(function () { var s = $('dialog.dp-modal [name="cid"]'); if (s) { s.value = k.id; s.dispatchEvent(new Event('change', { bubbles: true })); } }, 60); }, 30); });
    } }).then(function (d) {
      if (!d) return;
      if (d === 'del') {
        var fut = citas().filter(function (c) { return c.clienteId === k.id && isUpcoming(c); }).length;
        DP.confirm(fut ? k.n + ' tiene ' + fut + ' cita(s) próxima(s), que también se cancelarán. ¿Borrar?' : '¿Borrar a ' + k.n + '? Su historial se conserva en los reportes.', 'Borrar').then(function (ok) {
          if (!ok) return;
          if (fut) S.update('citas', function (l) { l.forEach(function (c) { if (c.clienteId === k.id && isUpcoming(c)) c.estado = 'cancelada'; }); return l; }, []);
          S.update('clientes', function (l) { return l.filter(function (x) { return x.id !== k.id; }); }, []);
          DP.toast('Cliente borrado');
        });
        return;
      }
      var tel = digits(d.tel).slice(-10), dup = clientes().filter(function (x) { return digits(x.tel).slice(-10) === tel && x.id !== k.id; })[0];
      if (dup) { DP.toast('Ese WhatsApp ya es de ' + dup.n, 'bad'); return; }
      if (isNew) S.update('clientes', function (l) { l.push({ id: 'c' + DP.uid(), n: d.n, tel: tel, nota: d.nota, sellos: 0, canjes: 0, alta: today() }); return l; }, []);
      else patchCli(k.id, function (x) { x.n = d.n; x.tel = tel; x.nota = d.nota; });
      DP.toast(isNew ? 'Cliente agregado' : 'Cambios guardados', 'ok');
    });
  }
  $('.js-kq').addEventListener('input', function (e) { kq = e.target.value.trim(); renderClientes(); });
  $('.js-kfilter').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { kf = b.dataset.f; renderClientes(); } });
  $('.js-klist').addEventListener('click', function (e) { var b = e.target.closest('[data-cli]'); if (b) cliModal(cli(b.dataset.cli)); });
  $('.js-knew').addEventListener('click', function () { cliModal(null); });
  $('.js-kcsv').addEventListener('click', function () {
    var st = cliStats();
    DP.csv('clientes-blade-co.csv', [['Nombre', 'WhatsApp', 'Visitas', 'Última visita', 'Gasto total', 'Sellos', 'Premios canjeados', 'Notas']].concat(clientes().map(function (k) { var s = st[k.id] || {}; return [k.n, k.tel, s.visitas || 0, s.ultima || '', s.gasto || 0, k.sellos, k.canjes || 0, k.nota]; })));
  });

  /* =====================================================
     BARBERO · NEGOCIO
     ===================================================== */
  var nt = 'resumen', per = 7;
  function renderNegocio() {
    $$('.js-nseg button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.t === nt)); });
    ({ resumen: nResumen, servicios: nServicios, equipo: nEquipo, horario: nHorario, ajustes: nAjustes })[nt]();
  }
  function nResumen() {
    var t = today(), from = addDays(t, -(per - 1));
    var l = citas().filter(function (c) { return c.fecha >= from && c.fecha <= t; });
    var done = l.filter(function (c) { return c.estado === 'completada'; }), noshow = l.filter(function (c) { return c.estado === 'no-asistio'; }).length;
    var ing = done.reduce(function (a, c) { return a + c.pago.cobrado; }, 0), app = l.filter(function (c) { return c.origen === 'app'; }).length;
    var byDay = [], max = 1;
    for (var i = 0; i < per; i++) { var k = addDays(from, i), v = done.filter(function (c) { return c.fecha === k; }).reduce(function (a, c) { return a + c.pago.cobrado; }, 0); byDay.push({ k: k, v: v }); max = Math.max(max, v); }
    function barsOf(map) { var arr = Object.keys(map).map(function (k) { return [k, map[k]]; }).sort(function (a, b) { return b[1] - a[1]; }), mx = arr.length ? arr[0][1] : 1; return arr.map(function (x) { return { n: x[0], v: x[1], w: Math.round(x[1] / mx * 100) }; }); }
    var bb = {}, sv = {}, mt = {};
    done.forEach(function (c) { bb[barbShort(c.barberoId)] = (bb[barbShort(c.barberoId)] || 0) + c.pago.cobrado; mt[c.pago.metodo] = (mt[c.pago.metodo] || 0) + 1; c.servicios.forEach(function (id) { var n = svc(id) ? svc(id).n : id; sv[n] = (sv[n] || 0) + 1; }); });
    DP.html($('.js-npanel'), h`
      <div class="seg" role="tablist" aria-label="Periodo" style="margin-bottom:12px">${[[7, '7 días'], [30, '30 días']].map(function (p) { return h`<button type="button" role="tab" data-per="${p[0]}" aria-selected="${String(per === p[0])}">${p[1]}</button>`; })}</div>
      <div class="grid kpis">
        <div class="kpi"><div class="kpi__label">Ingresos</div><div class="kpi__value num">${money(ing)}</div></div>
        <div class="kpi"><div class="kpi__label">Atendidos</div><div class="kpi__value">${done.length}</div></div>
        <div class="kpi"><div class="kpi__label">Ticket promedio</div><div class="kpi__value num">${money(done.length ? Math.round(ing / done.length) : 0)}</div></div>
        <div class="kpi"><div class="kpi__label">No vinieron</div><div class="kpi__value">${l.length ? Math.round(noshow / l.length * 100) : 0}%</div><div class="kpi__hint">${noshow} citas</div></div>
      </div>
      <div class="card" style="margin-top:12px"><div class="card__title"><h2>Ingresos por día</h2></div>
        <div class="cols">${byDay.map(function (d, i) { var dt = keyDate(d.k); return h`<div class="cols__c" title="${fmtDay(d.k, true)}: ${money(d.v)}"><div class="cols__b" style="height:${Math.round(d.v / max * 100)}%"></div><span>${per === 7 ? DIAS_C[dt.getDay()] : (i % 5 === 0 ? dt.getDate() : '')}</span></div>`; })}</div></div>
      <div class="card" style="margin-top:12px"><div class="card__title"><h2>Por barbero</h2></div><div class="bars">${barsOf(bb).map(function (x) { return h`<div class="bar"><span class="bar__name">${x.n}</span><span class="bar__track"><span class="bar__fill" style="display:block;width:${x.w}%"></span></span><b class="num">${money(x.v)}</b></div>`; })}</div></div>
      <div class="card" style="margin-top:12px"><div class="card__title"><h2>Servicios más pedidos</h2></div><div class="bars">${barsOf(sv).slice(0, 6).map(function (x) { return h`<div class="bar"><span class="bar__name">${x.n}</span><span class="bar__track"><span class="bar__fill" style="display:block;width:${x.w}%"></span></span><b class="num">${x.v}</b></div>`; })}</div></div>
      <div class="card" style="margin-top:12px"><div class="card__title"><h2>Cómo reservan y pagan</h2></div>
        <p><b>${l.length ? Math.round(app / l.length * 100) : 0}%</b> de las citas se hicieron desde la app, sin llamadas.</p>
        <div class="bars">${barsOf(mt).map(function (x) { return h`<div class="bar"><span class="bar__name">${x.n}</span><span class="bar__track"><span class="bar__fill" style="display:block;width:${x.w}%"></span></span><b class="num">${x.v}</b></div>`; })}</div></div>
      <button type="button" class="b b--block js-ncsv" style="margin-top:12px">Exportar citas (CSV)</button>`);
  }
  function nServicios() {
    DP.html($('.js-npanel'), h`<button type="button" class="b b--pri b--block js-svnew" style="margin-bottom:12px">+ Nuevo servicio</button>
      ${servicios().map(function (x) { return h`<div class="item ${x.activo ? '' : 'is-off'}"><b>${x.n}${x.activo ? '' : ' (oculto)'}</b><small>${money(x.p)} · ${x.m} min · ${x.d}</small>
        <span class="item__acts"><label class="switch" title="Visible para clientes"><input type="checkbox" data-svon="${x.id}" ${x.activo ? 'checked' : ''} aria-label="Mostrar ${x.n} a clientes"><span></span></label><button type="button" class="b b--sm b--ghost b--icon" data-svedit="${x.id}" aria-label="Editar ${x.n}">${DP.icon('edit')}</button></span></div>`; })}`);
  }
  function svForm(x) {
    var isNew = !x; x = x || { n: '', d: '', p: 150, m: 30, activo: true };
    var mins = []; for (var m = 10; m <= 120; m += 5) mins.push(m);
    var acts = [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) { var d = DP.formData(b); if (d.n.length < 2 || d.p === '' || d.p < 0) { DP.toast('Escribe nombre y precio', 'bad'); return false; } return d; } }];
    if (!isNew) acts.unshift({ label: 'Borrar', kind: 'bad', value: 'del' });
    DP.modal({ title: isNew ? 'Nuevo servicio' : 'Editar servicio', body: h`<label class="field"><span>Nombre</span><input class="in" name="n" value="${x.n}"></label>
      <label class="field"><span>Descripción corta</span><input class="in" name="d" value="${x.d}"></label>
      <div class="two"><label class="field"><span>Precio (MXN)</span><input class="in" name="p" type="number" min="0" step="10" value="${x.p}" inputmode="decimal"></label>
      <label class="field"><span>Duración</span><select class="in" name="m">${mins.map(function (m) { return h`<option value="${m}" ${m === x.m ? 'selected' : ''}>${m} min</option>`; })}</select></label></div>`, actions: acts })
      .then(function (d) {
        if (!d) return;
        if (d === 'del') {
          var used = citas().some(function (c) { return isUpcoming(c) && c.servicios.indexOf(x.id) >= 0; });
          if (used) { DP.toast('Hay citas próximas con este servicio. Mejor ocúltalo.', 'bad'); return; }
          DP.confirm('¿Borrar “' + x.n + '”?', 'Borrar').then(function (ok) { if (ok) { S.update('servicios', function (l) { return l.filter(function (y) { return y.id !== x.id; }); }, []); DP.toast('Servicio borrado'); } });
          return;
        }
        if (isNew) S.update('servicios', function (l) { l.push({ id: DP.slug(d.n) + '-' + DP.uid().slice(-3), n: d.n, d: d.d, p: +d.p, m: +d.m, activo: true }); return l; }, []);
        else S.update('servicios', function (l) { l.forEach(function (y) { if (y.id === x.id) { y.n = d.n; y.d = d.d; y.p = +d.p; y.m = +d.m; } }); return l; }, []);
        DP.toast('Servicio guardado', 'ok');
      });
  }
  function nEquipo() {
    DP.html($('.js-npanel'), h`<button type="button" class="b b--pri b--block js-bbnew" style="margin-bottom:12px">+ Agregar barbero</button>
      ${barberos().map(function (b) { return h`<div class="item ${b.activo ? '' : 'is-off'}" style="grid-template-columns:auto minmax(0,1fr) auto"><span class="av av--sm" style="--c:${b.c}">${initials(b.n)}</span><span style="min-width:0"><b>${b.n}${b.activo ? '' : ' (inactivo)'}</b><br><small>${b.esp}${b.descansa.length ? ' · descansa ' + b.descansa.map(function (d) { return DIAS[d]; }).join(', ') : ''}</small></span>
        <span class="row" style="flex-wrap:nowrap;gap:4px"><label class="switch"><input type="checkbox" data-bbon="${b.id}" ${b.activo ? 'checked' : ''} aria-label="${b.n} activo"><span></span></label><button type="button" class="b b--sm b--ghost b--icon" data-bbedit="${b.id}" aria-label="Editar ${b.n}">${DP.icon('edit')}</button></span></div>`; })}`);
  }
  function bbForm(b) {
    var isNew = !b; b = b || { n: '', esp: '', c: COLORES[barberos().length % COLORES.length], descansa: [0], activo: true };
    var acts = [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (bd) {
      var d = DP.formData(bd); if (d.n.length < 2) { DP.toast('Escribe el nombre', 'bad'); return false; }
      d.c = (bd.querySelector('[name="color"]:checked') || {}).value || b.c; d.descansa = [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return d['d' + i]; }); return d;
    } }];
    if (!isNew) acts.unshift({ label: 'Borrar', kind: 'bad', value: 'del' });
    DP.modal({ title: isNew ? 'Nuevo barbero' : 'Editar barbero', body: h`<label class="field"><span>Nombre</span><input class="in" name="n" value="${b.n}"></label>
      <label class="field"><span>Especialidad</span><input class="in" name="esp" value="${b.esp}" placeholder="Fades, barba, infantil…"></label>
      <fieldset class="dows"><legend>Color en la agenda</legend><span class="colors">${COLORES.map(function (c, i) { return h`<label style="--c:${c}"><input type="radio" name="color" value="${c}" ${c === b.c ? 'checked' : ''} aria-label="Color ${i + 1}"></label>`; })}</span></fieldset>
      <fieldset class="dows"><legend>Días de descanso</legend>${[1, 2, 3, 4, 5, 6, 0].map(function (d) { return h`<label><input type="checkbox" name="d${d}" ${b.descansa.indexOf(d) >= 0 ? 'checked' : ''}>${cap(DIAS[d])}</label>`; })}</fieldset>`, actions: acts })
      .then(function (d) {
        if (!d) return;
        if (d === 'del') {
          var fut = citas().filter(function (c) { return c.barberoId === b.id && isUpcoming(c); }).length;
          if (fut) { DP.toast(b.n.split(' ')[0] + ' tiene ' + fut + ' cita(s) próximas. Muévelas o márcalo inactivo.', 'bad'); return; }
          DP.confirm('¿Borrar a ' + b.n + ' del equipo?', 'Borrar').then(function (ok) { if (ok) { S.update('barberos', function (l) { return l.filter(function (x) { return x.id !== b.id; }); }, []); DP.toast('Barbero borrado'); } });
          return;
        }
        if (isNew) S.update('barberos', function (l) { l.push({ id: 'b' + DP.uid(), n: d.n, esp: d.esp, c: d.c, descansa: d.descansa, activo: true }); return l; }, []);
        else S.update('barberos', function (l) { l.forEach(function (x) { if (x.id === b.id) { x.n = d.n; x.esp = d.esp; x.c = d.c; x.descansa = d.descansa; } }); return l; }, []);
        DP.toast('Equipo actualizado', 'ok');
      });
  }
  function nHorario() {
    var H = horario(), opts = []; for (var m = 360; m <= 1380; m += 30) opts.push(m);
    var bl = S.get('bloqueos', []).filter(function (k) { return k.fecha >= today(); }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.desde - b.desde; });
    DP.html($('.js-npanel'), h`<form class="js-hform"><div class="hours">${[1, 2, 3, 4, 5, 6, 0].map(function (d) {
        var r = H[d];
        return h`<div class="hrow"><b>${cap(DIAS[d])}</b><label class="switch"><input type="checkbox" name="o${d}" ${r ? 'checked' : ''} aria-label="Abre el ${DIAS[d]}"><span></span></label>
          <label><span class="sr">Abre el ${DIAS[d]}</span><select class="in" name="a${d}">${opts.map(function (m) { return h`<option value="${m}" ${(r ? r[0] : 600) === m ? 'selected' : ''}>${fmtM(m)}</option>`; })}</select></label>
          <label><span class="sr">Cierra el ${DIAS[d]}</span><select class="in" name="c${d}">${opts.map(function (m) { return h`<option value="${m}" ${(r ? r[1] : 1200) === m ? 'selected' : ''}>${fmtM(m)}</option>`; })}</select></label></div>`;
      })}</div><button type="submit" class="b b--pri b--block" style="margin-top:12px">Guardar horario</button></form>
      <div class="row row--between" style="margin-top:20px"><h2 style="margin:0">Bloqueos próximos</h2><button type="button" class="b b--sm js-nblock">+ Bloquear</button></div>
      ${bl.length ? h`<ul class="mini" style="margin-top:10px">${bl.map(function (k) { return h`<li><span>${cap(fmtDay(k.fecha, true))} · ${fmtM(k.desde)}–${fmtM(k.hasta)} · ${k.barberoId ? barbShort(k.barberoId) : 'Todos'}${k.motivo ? ' · ' + k.motivo : ''}</span><button type="button" class="b b--sm b--ghost b--icon" data-kdel="${k.id}" aria-label="Quitar bloqueo">${DP.icon('trash')}</button></li>`; })}</ul>` : h`<p class="muted" style="margin-top:10px">No hay horarios bloqueados.</p>`}`);
  }
  function nAjustes() {
    var a = aj();
    DP.html($('.js-npanel'), h`<form class="js-ajform">
      <label class="field"><span>Nombre de la barbería</span><input class="in" name="nombre" value="${a.nombre}" required></label>
      <label class="field"><span>WhatsApp de la barbería</span><input class="in" name="wa" type="tel" inputmode="numeric" value="${a.wa}"></label>
      <label class="field"><span>Dirección</span><input class="in" name="direccion" value="${a.direccion}"></label>
      <div class="two"><label class="field"><span>Sellos para premio</span><input class="in" name="meta" type="number" min="3" max="20" value="${a.meta}"></label>
      <label class="field"><span>Valor del premio</span><input class="in" name="premioValor" type="number" min="0" step="10" value="${a.premioValor}"></label></div>
      <label class="field"><span>Premio</span><input class="in" name="premio" value="${a.premio}"></label>
      <div class="two"><label class="field"><span>Reservar con anticipación de</span><select class="in" name="anticipo">${[0, 15, 30, 60, 120].map(function (m) { return h`<option value="${m}" ${+a.anticipo === m ? 'selected' : ''}>${m ? m + ' min' : 'Sin mínimo'}</option>`; })}</select></label>
      <label class="field"><span>Horarios cada</span><select class="in" name="paso">${[15, 30].map(function (m) { return h`<option value="${m}" ${+a.paso === m ? 'selected' : ''}>${m} min</option>`; })}</select></label></div>
      <button type="submit" class="b b--pri b--block">Guardar ajustes</button></form>`);
  }
  $('.js-nseg').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { nt = b.dataset.t; renderNegocio(); } });
  $('.js-npanel').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.per) { per = +t.dataset.per; renderNegocio(); }
    else if (t.classList.contains('js-ncsv')) {
      var from = addDays(today(), -(per - 1));
      DP.csv('citas-blade-co.csv', [['Folio', 'Fecha', 'Hora', 'Cliente', 'WhatsApp', 'Servicios', 'Barbero', 'Estado', 'Origen', 'Total', 'Cobrado', 'Pago']].concat(citas().filter(function (c) { return c.fecha >= from && c.fecha <= today(); }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.hora - b.hora; }).map(function (c) {
        return [folioTxt(c), c.fecha, fmtM(c.hora), c.nombre, c.tel, svNames(c.servicios), barbShort(c.barberoId), EST[c.estado][0], c.origen, c.total, c.pago ? c.pago.cobrado : '', c.pago ? c.pago.metodo : ''];
      })));
    }
    else if (t.classList.contains('js-svnew')) svForm(null);
    else if (t.dataset.svedit) svForm(svc(t.dataset.svedit));
    else if (t.classList.contains('js-bbnew')) bbForm(null);
    else if (t.dataset.bbedit) bbForm(barb(t.dataset.bbedit));
    else if (t.classList.contains('js-nblock')) blockForm();
    else if (t.dataset.kdel) S.update('bloqueos', function (l) { return l.filter(function (k) { return k.id !== t.dataset.kdel; }); }, []);
  });
  $('.js-npanel').addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.svon) S.update('servicios', function (l) { l.forEach(function (x) { if (x.id === t.dataset.svon) x.activo = t.checked; }); return l; }, []);
    if (t.dataset.bbon) S.update('barberos', function (l) { l.forEach(function (x) { if (x.id === t.dataset.bbon) x.activo = t.checked; }); return l; }, []);
  });
  $('.js-npanel').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target, d = DP.formData(f);
    if (f.classList.contains('js-hform')) {
      var H = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return d['o' + i] ? [+d['a' + i], +d['c' + i]] : null; });
      if (H.some(function (r) { return r && r[1] <= r[0]; })) { DP.toast('La hora de cierre debe ser después de la de apertura', 'bad'); return; }
      S.set('horario', H); DP.toast('Horario guardado', 'ok');
    } else {
      if (!d.nombre) { DP.toast('Escribe el nombre', 'bad'); return; }
      S.set('ajustes', Object.assign({}, aj(), d, { meta: Math.max(3, +d.meta || 8), premioValor: +d.premioValor || 0, anticipo: +d.anticipo, paso: +d.paso }));
      DP.toast('Ajustes guardados', 'ok');
    }
  });

  /* =====================================================
     NAVEGACIÓN, SINCRONÍA E INSTALACIÓN
     ===================================================== */
  var CLIENT = ['reservar', 'citas', 'puntos'], view = 'reservar', screen = $('.js-screen');
  function toTop() { if (screen.scrollHeight > screen.clientHeight + 2 && getComputedStyle(screen).overflowY === 'auto') screen.scrollTop = 0; else window.scrollTo(0, 0); }
  function renderHeader() {
    var a = aj(), me = yo(), t = today();
    $$('.js-name').forEach(function (el) { el.textContent = a.nombre; });
    var up = me ? citas().filter(function (c) { return c.clienteId === me.id && isUpcoming(c); }).length : 0;
    var dot = $('.js-mine-n'); dot.hidden = !up; dot.textContent = up;
    var tn = citas().filter(function (c) { return c.fecha === t && c.estado === 'confirmada' && c.hora + c.dur > nowMin(); }).length;
    var d2 = $('.js-today-n'); d2.hidden = !tn; d2.textContent = tn;
  }
  function render(v) {
    renderHeader();
    if (v === 'reservar') renderBook(true);
    else if (v === 'citas') renderMine();
    else if (v === 'puntos') renderCard();
    else if (v === 'agenda') renderAgenda();
    else if (v === 'clientes') renderClientes();
    else if (v === 'negocio') renderNegocio();
  }
  var pend = false;
  S.on('*', function () {
    if (pend) return; pend = true;
    requestAnimationFrame(function () {
      pend = false;
      if (view === 'reservar' && bk.step === 4 && !bk.done) { renderHeader(); return; }
      if (view === 'negocio' && (nt === 'horario' || nt === 'ajustes') && document.activeElement && document.activeElement.closest('.js-npanel form')) { renderHeader(); return; }
      render(view);
    });
  });
  setInterval(function () { if (view === 'agenda' || view === 'citas') render(view); else renderHeader(); }, 60e3);

  // preselección desde la página web: #reservar/corte+barba
  function readPreset() {
    var m = location.hash.match(/^#reservar\/([\w+,-]+)/);
    if (!m) return;
    var ids = m[1].split(/[+,]/).filter(function (id) { var x = svc(id); return x && x.activo; });
    if (ids.length) { bk = { step: 2, sel: ids, bid: '', fecha: null, hora: null, asign: null, done: null }; }
    history.replaceState(null, '', '#reservar');
  }
  readPreset();

  DP.demoBar({ store: S, label: 'App móvil de demostración', back: '../../#demos', onReset: function () { bk = { step: 1, sel: [], bid: '', fecha: null, hora: null, asign: null, done: null }; ag = { fecha: today(), modo: 'dia', bid: '*', center: true }; render(view); } });
  DP.router({ home: 'reservar', onChange: function (v) {
    view = v;
    var isClient = CLIENT.indexOf(v) >= 0, mode = $('.js-mode');
    $$('.js-tabs a').forEach(function (a) { a.hidden = (a.dataset.side === 'cliente') !== isClient; });
    mode.textContent = isClient ? 'Soy barbero' : 'Ver como cliente'; mode.href = isClient ? '#agenda' : '#reservar';
    if (v === 'agenda') ag.center = true;
    render(v);
    setTimeout(toTop, 0);
  } });
  window.addEventListener('hashchange', function () { if (/^#reservar\//.test(location.hash)) { readPreset(); render('reservar'); } });

  /* instalar como app (PWA) */
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; $$('.js-install').forEach(function (b) { b.hidden = false; }); if (view === 'reservar' && bk.step === 1) renderBook(true); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.js-install') || !installEvt) return;
    installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; $$('.js-install').forEach(function (b) { b.hidden = true; }); if (view === 'reservar') renderBook(true); });
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });

  /* QR para abrir la demo en el celular (solo en pantallas grandes) */
  if (window.matchMedia('(min-width: 960px)').matches) setTimeout(function () {
    DP.qr(location.href.split('#')[0] + '#reservar', 104).then(function (svg) { $('.js-openqr').innerHTML = svg; }).catch(function () {});
  }, 1200);
})();
