/* El Fogón · demo funcional de restaurante (menú QR, pedidos, cocina y administración) */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$;

  var CATS = ['Tacos', 'Antojitos', 'Platos fuertes', 'Bebidas', 'Postres'];
  var CAT_COLOR = { 'Tacos': ['#f6c48b', '#b8410e'], 'Antojitos': ['#f3d9a4', '#8a5a14'], 'Platos fuertes': ['#e9b9a0', '#7a2a08'], 'Bebidas': ['#f4b6c2', '#a0153e'], 'Postres': ['#f7e2b5', '#a16207'] };
  var ESTADOS = ['nuevo', 'preparando', 'listo', 'entregado'];
  var ESTADO_TXT = { nuevo: 'Recibido', preparando: 'Preparando', listo: 'Listo', entregado: 'Entregado', cancelado: 'Cancelado' };

  /* ---------- datos de ejemplo ---------- */
  function seed(s) {
    var P = [
      ['Taco al pastor', 'Tacos', 20, 7, 'Con piña, cebolla y cilantro.', ['Popular']],
      ['Taco de suadero', 'Tacos', 22, 8, 'Suave y jugoso, en tortilla de maíz.', []],
      ['Taco de bistec', 'Tacos', 22, 9, 'Bistec a la plancha con cebollitas.', []],
      ['Taco campechano', 'Tacos', 24, 10, 'Bistec con longaniza.', []],
      ['Orden de 5 al pastor', 'Tacos', 90, 32, 'La orden completa para compartir.', ['Popular']],
      ['Gringa', 'Antojitos', 55, 20, 'Tortilla de harina, pastor y queso.', ['Popular']],
      ['Quesadilla', 'Antojitos', 40, 13, 'De queso Oaxaca, con guisado a elegir.', []],
      ['Sope', 'Antojitos', 35, 11, 'Frijoles, crema, queso y salsa.', []],
      ['Pambazo', 'Antojitos', 45, 15, 'Papa con chorizo, bañado en guajillo.', ['Picante']],
      ['Tlacoyo', 'Antojitos', 35, 10, 'De frijol, con nopales y queso.', []],
      ['Enchiladas verdes', 'Platos fuertes', 95, 32, 'Tres piezas de pollo con crema y queso.', []],
      ['Pozole rojo', 'Platos fuertes', 110, 38, 'Con tostadas y sus complementos.', ['Popular']],
      ['Milanesa con papas', 'Platos fuertes', 120, 45, 'Res empanizada, papas y ensalada.', []],
      ['Chile relleno', 'Platos fuertes', 115, 40, 'De queso, capeado, con arroz.', ['Picante']],
      ['Agua de jamaica', 'Bebidas', 25, 5, 'Vaso de 500 ml.', []],
      ['Horchata', 'Bebidas', 25, 6, 'Vaso de 500 ml.', []],
      ['Refresco', 'Bebidas', 28, 14, 'Lata de 355 ml.', []],
      ['Café de olla', 'Bebidas', 22, 5, 'Con canela y piloncillo.', []],
      ['Flan napolitano', 'Postres', 35, 10, 'Hecho en casa.', []],
      ['Arroz con leche', 'Postres', 30, 8, 'Con canela.', []],
      ['Churros (3)', 'Postres', 40, 12, 'Con azúcar y cajeta.', ['Nuevo']]
    ].map(function (p, i) { return { id: 'p' + (i + 1), nombre: p[0], cat: p[1], precio: p[2], costo: p[3], desc: p[4], tags: p[5], disponible: true }; });
    P[9].disponible = false;
    s.set('productos', P);
    s.set('ajustes', { nombre: 'El Fogón', whatsapp: '527750000000', horario: 'Cocina mexicana · Abierto de 1:00 a 11:00 pm', abierto: true, mesas: 12 });

    // ventas de hoy repartidas en las últimas horas
    var rnd = mulberry(7), orders = [], folio = 100, now = Date.now();
    for (var i = 0; i < 22; i++) {
      var n = 1 + Math.floor(rnd() * 4), items = [];
      for (var j = 0; j < n; j++) {
        var p = P[Math.floor(rnd() * P.length)];
        var ex = items.filter(function (x) { return x.pid === p.id; })[0];
        if (ex) ex.cant++; else items.push({ pid: p.id, nombre: p.nombre, precio: p.precio, costo: p.costo, cant: 1 + Math.floor(rnd() * 3) });
      }
      var ts = now - (8 * 3600e3) * (1 - i / 22) - rnd() * 600e3;
      var mesa = rnd() < .75 ? 1 + Math.floor(rnd() * 12) : null;
      orders.push(order(++folio, mesa, mesa ? '' : ['Laura', 'Carlos', 'Mari', 'Toño'][i % 4], items, '', 'entregado', ts));
    }
    orders.push(order(++folio, 3, '', [{ pid: 'p1', nombre: 'Taco al pastor', precio: 20, costo: 7, cant: 4 }, { pid: 'p15', nombre: 'Agua de jamaica', precio: 25, costo: 5, cant: 2 }], 'Sin cebolla dos de los tacos', 'preparando', now - 9 * 60e3));
    orders.push(order(++folio, 7, '', [{ pid: 'p12', nombre: 'Pozole rojo', precio: 110, costo: 38, cant: 2 }, { pid: 'p18', nombre: 'Café de olla', precio: 22, costo: 5, cant: 2 }], '', 'nuevo', now - 2 * 60e3));
    s.set('pedidos', orders);
    s.set('folio', folio);
    s.set('carrito', []);
    s.set('misPedidos', []);
  }
  function order(folio, mesa, cliente, items, nota, estado, ts) {
    return { id: DP.uid() + folio, folio: folio, mesa: mesa, cliente: cliente, items: items, nota: nota, estado: estado, ts: ts, upd: ts, total: items.reduce(function (a, x) { return a + x.precio * x.cant; }, 0) };
  }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  var S = DP.store('restaurante', seed);
  var prods = function () { return S.get('productos', []); };
  var settings = function () { return S.get('ajustes', {}); };
  var params = new URLSearchParams(location.search);
  var MESA = params.get('mesa') ? parseInt(params.get('mesa'), 10) : null;

  /* ---------- ilustración del platillo (SVG generado, sin fotos) ---------- */
  function dishArt(p) {
    var c = CAT_COLOR[p.cat] || ['#eee', '#999'], a = c[0], b = c[1], shape;
    switch (p.cat) {
      case 'Tacos': shape = '<path d="M14 62a34 34 0 0168 0z" fill="#f2cf8c"/><path d="M20 60c6-14 18-22 28-22s22 8 28 22" fill="' + b + '"/><circle cx="36" cy="46" r="4" fill="#3f8f3a"/><circle cx="52" cy="42" r="3.5" fill="#fff"/><circle cx="62" cy="50" r="4" fill="#f5b700"/>'; break;
      case 'Antojitos': shape = '<ellipse cx="48" cy="56" rx="32" ry="16" fill="#e8c27a"/><ellipse cx="48" cy="52" rx="26" ry="11" fill="' + b + '"/><circle cx="40" cy="49" r="4" fill="#fff"/><circle cx="56" cy="52" r="3.5" fill="#3f8f3a"/>'; break;
      case 'Platos fuertes': shape = '<ellipse cx="48" cy="58" rx="36" ry="18" fill="#fff"/><ellipse cx="48" cy="56" rx="26" ry="12" fill="' + b + '"/><ellipse cx="40" cy="53" rx="8" ry="4" fill="#f2cf8c"/><circle cx="58" cy="55" r="4" fill="#3f8f3a"/>'; break;
      case 'Bebidas': shape = '<path d="M34 24h28l-4 50H38z" fill="#fff" opacity=".7"/><path d="M36 40h24l-3 32H39z" fill="' + b + '"/><rect x="52" y="14" width="3" height="30" rx="1.5" fill="#fff" transform="rotate(14 53 30)"/>'; break;
      default: shape = '<ellipse cx="48" cy="66" rx="30" ry="8" fill="#fff"/><path d="M28 64l6-26h28l6 26z" fill="#f2c26b"/><path d="M34 38h28l-2-6H36z" fill="' + b + '"/>';
    }
    return DP.raw('<svg viewBox="0 0 96 96" role="img" aria-label="' + DP.esc(p.nombre) + '"><rect width="96" height="96" fill="' + a + '"/><circle cx="80" cy="14" r="22" fill="#fff" opacity=".25"/>' + shape + '</svg>');
  }

  /* =====================================================
     MENÚ CLIENTE
     ===================================================== */
  var catSel = 'Todo', query = '';
  function renderHeader() {
    var a = settings();
    $$('.js-name').forEach(function (el) { el.textContent = a.nombre; });
    $('.js-horario').textContent = a.horario;
    var open = $('.js-open'); open.textContent = a.abierto ? 'Abierto' : 'Cerrado por ahora'; open.className = 'js-open badge ' + (a.abierto ? 'badge--ok' : 'badge--bad');
    $('.js-mesa-badge').textContent = MESA ? 'Mesa ' + MESA : 'Pedido para llevar';
    document.title = a.nombre + ' · Menú QR, pedidos y cocina | Demo DigiPyme';
  }
  function renderCats() {
    DP.html($('.js-cats'), h`${['Todo'].concat(CATS).map(function (c) { return h`<button type="button" class="chip" aria-pressed="${String(c === catSel)}" data-cat="${c}">${c}</button>`; })}`);
  }
  function renderMenu() {
    var cart = S.get('carrito', []), q = DP.norm(query);
    var list = prods().filter(function (p) { return (catSel === 'Todo' || p.cat === catSel) && (!q || DP.norm(p.nombre + ' ' + p.desc).indexOf(q) >= 0); });
    if (!list.length) { DP.html($('.js-menu'), h`<div class="empty">${DP.icon('search')}<p>No encontramos “${query}”. Prueba con otra palabra.</p></div>`); return; }
    var html = CATS.filter(function (c) { return list.some(function (p) { return p.cat === c; }); }).map(function (c) {
      return h`<h2 class="menu-cat">${c}</h2><div class="dishes">${list.filter(function (p) { return p.cat === c; }).map(function (p) {
        var inCart = cart.filter(function (x) { return x.pid === p.id; })[0];
        var ctrl = !p.disponible ? h`<span class="badge">Agotado</span>`
          : inCart ? h`<div class="stepper" aria-label="Cantidad de ${p.nombre}"><button type="button" data-dec="${p.id}" aria-label="Quitar uno">${DP.icon('minus')}</button><output>${inCart.cant}</output><button type="button" data-inc="${p.id}" aria-label="Agregar uno">${DP.icon('plus')}</button></div>`
          : h`<button type="button" class="b b--pri b--sm" data-inc="${p.id}" aria-label="Agregar ${p.nombre}">${DP.icon('plus')} Agregar</button>`;
        return h`<article class="dish ${p.disponible ? '' : 'is-off'}"><div class="dish__img">${dishArt(p)}</div><div>
          <h3>${p.nombre} ${p.tags.map(function (t) { return h`<span class="badge ${t === 'Picante' ? 'badge--bad' : 'badge--brand'}">${t}</span>`; })}</h3>
          <p>${p.desc}</p><div class="dish__foot"><span class="dish__price num">${DP.money(p.precio)}</span>${ctrl}</div></div></article>`;
      })}</div>`;
    });
    DP.html($('.js-menu'), h`${html}`);
  }
  function addToCart(pid, delta) {
    if (!settings().abierto) { DP.toast('Por ahora no estamos recibiendo pedidos', 'bad'); return; }
    var p = prods().filter(function (x) { return x.id === pid; })[0]; if (!p) return;
    S.update('carrito', function (c) {
      var l = c.filter(function (x) { return x.pid === pid; })[0];
      if (!l && delta > 0) c.push({ pid: pid, cant: 1, nota: '' });
      else if (l) { l.cant += delta; if (l.cant <= 0) c = c.filter(function (x) { return x !== l; }); }
      return c;
    }, []);
  }
  function cartLines() {
    var P = prods();
    return S.get('carrito', []).map(function (l) { var p = P.filter(function (x) { return x.id === l.pid; })[0]; return p ? { p: p, cant: l.cant, nota: l.nota } : null; }).filter(Boolean);
  }
  function renderCartBar() {
    var lines = cartLines(), n = lines.reduce(function (a, l) { return a + l.cant; }, 0);
    var bar = $('.js-cartbar'); bar.hidden = !n || location.hash.replace('#', '') && location.hash !== '#menu';
    $('.js-cart-n').textContent = n;
    $('.js-cart-total').textContent = DP.money(lines.reduce(function (a, l) { return a + l.cant * l.p.precio; }, 0));
  }
  function openCart() {
    var body = document.createElement('div');
    function draw() {
      var lines = cartLines(); if (!lines.length) { DP.html(body, h`<div class="empty">${DP.icon('cart')}<p>Tu pedido está vacío.</p></div>`); return; }
      var total = lines.reduce(function (a, l) { return a + l.cant * l.p.precio; }, 0);
      DP.html(body, h`${lines.map(function (l) {
        return h`<div class="cart-line"><div><b>${l.p.nombre}</b><div class="muted small num">${DP.money(l.p.precio)} c/u</div></div>
          <div class="stepper"><button type="button" data-dec="${l.p.id}" aria-label="Quitar uno">${DP.icon('minus')}</button><output>${l.cant}</output><button type="button" data-inc="${l.p.id}" aria-label="Agregar uno">${DP.icon('plus')}</button></div>
          <input class="in" data-note="${l.p.id}" value="${l.nota}" placeholder="Indicaciones (ej. sin cebolla)" aria-label="Indicaciones para ${l.p.nombre}"></div>`;
      })}
      <div class="cart-total"><span>Total</span><span class="num">${DP.money(total)}</span></div>
      <hr style="border:0;border-top:1px solid var(--line);margin:16px 0">
      <div class="opt" role="radiogroup" aria-label="Tipo de pedido">
        <label><input type="radio" name="tipo" value="mesa" ${DP.raw(MESA ? 'checked' : '')}><span>En mesa</span></label>
        <label><input type="radio" name="tipo" value="llevar" ${DP.raw(MESA ? '' : 'checked')}><span>Para llevar</span></label>
      </div>
      <div class="js-tipo-mesa" style="margin-top:12px" ${DP.raw(MESA ? '' : 'hidden')}><label class="field"><span>Número de mesa</span><select class="in" name="mesa">${Array.from({ length: settings().mesas || 12 }, function (_, i) { return h`<option ${DP.raw(i + 1 === MESA ? 'selected' : '')}>${i + 1}</option>`; })}</select></label></div>
      <div class="js-tipo-llevar" style="margin-top:12px" ${DP.raw(MESA ? 'hidden' : '')}><label class="field"><span>Tu nombre</span><input class="in" name="cliente" autocomplete="name" placeholder="Para llamarte cuando esté listo"></label></div>
      <label class="field"><span>Comentario general (opcional)</span><input class="in" name="nota" placeholder="Ej. traer salsas aparte"></label>`);
    }
    draw();
    body.addEventListener('click', function (e) {
      var inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
      if (inc) { addToCart(inc.dataset.inc, 1); draw(); } else if (dec) { addToCart(dec.dataset.dec, -1); draw(); }
    });
    body.addEventListener('change', function (e) {
      if (e.target.name === 'tipo') { $('.js-tipo-mesa', body).hidden = e.target.value !== 'mesa'; $('.js-tipo-llevar', body).hidden = e.target.value !== 'llevar'; }
      if (e.target.dataset.note) S.update('carrito', function (c) { c.forEach(function (l) { if (l.pid === e.target.dataset.note) l.nota = e.target.value; }); return c; }, []);
    });
    function collect() {
      var lines = cartLines(); if (!lines.length) return false;
      var tipo = $('input[name="tipo"]:checked', body).value;
      var cliente = $('input[name="cliente"]', body).value.trim();
      if (tipo === 'llevar' && !cliente) { DP.toast('Escribe tu nombre para el pedido', 'bad'); $('input[name="cliente"]', body).focus(); return false; }
      return { tipo: tipo, mesa: tipo === 'mesa' ? +$('select[name="mesa"]', body).value : null, cliente: cliente, nota: $('input[name="nota"]', body).value.trim(), lines: lines };
    }
    DP.modal({
      title: 'Tu pedido', body: body,
      actions: [
        { label: 'Pedir por WhatsApp', kind: 'wa', value: function () { var d = collect(); return d ? { via: 'wa', d: d } : false; } },
        { label: 'Enviar a cocina', kind: 'pri', value: function () { var d = collect(); return d ? { via: 'app', d: d } : false; } }
      ]
    }).then(function (r) {
      if (!r) return;
      var d = r.d, items = d.lines.map(function (l) { return { pid: l.p.id, nombre: l.p.nombre, precio: l.p.precio, costo: l.p.costo, cant: l.cant, nota: l.nota }; });
      if (r.via === 'wa') {
        var txt = 'Hola, quiero pedir:\n' + items.map(function (i) { return '• ' + i.cant + ' × ' + i.nombre + (i.nota ? ' (' + i.nota + ')' : ''); }).join('\n') +
          '\nTotal: ' + DP.money(items.reduce(function (a, i) { return a + i.precio * i.cant; }, 0)) + (d.mesa ? '\nMesa ' + d.mesa : '\nPara llevar a nombre de ' + d.cliente) + (d.nota ? '\nNota: ' + d.nota : '');
        window.open(DP.wa(settings().whatsapp, txt), '_blank', 'noopener');
        return;
      }
      var folio = S.update('folio', function (f) { return (f || 100) + 1; });
      var o = order(folio, d.mesa, d.cliente, items, d.nota, 'nuevo', Date.now());
      S.update('pedidos', function (l) { l.push(o); return l; }, []);
      S.update('misPedidos', function (l) { l.push(o.id); return l.slice(-3); }, []);
      S.set('carrito', []);
      DP.toast('¡Pedido #' + folio + ' enviado a cocina!', 'ok');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  function renderTracking() {
    var mine = S.get('misPedidos', []), all = S.get('pedidos', []);
    var active = all.filter(function (o) { return mine.indexOf(o.id) >= 0 && o.estado !== 'entregado' && o.estado !== 'cancelado'; });
    DP.html($('.js-tracking'), h`${active.map(function (o) {
      var idx = ESTADOS.indexOf(o.estado);
      return h`<div class="track" role="status"><div class="row row--between"><b>Tu pedido #${o.folio}</b><span class="badge badge--ok">${ESTADO_TXT[o.estado]}</span></div>
        <div class="track__steps">${ESTADOS.map(function (s, i) { return h`<div class="track__step ${i < idx ? 'is-done' : i === idx ? 'is-done is-now' : ''}">${ESTADO_TXT[s]}</div>`; })}</div></div>`;
    })}`);
  }

  /* =====================================================
     COCINA
     ===================================================== */
  var lastNew = null;
  function renderKitchen() {
    var all = S.get('pedidos', []);
    var cols = { nuevo: [], preparando: [], listo: [] };
    all.forEach(function (o) { if (cols[o.estado]) cols[o.estado].push(o); });
    Object.keys(cols).forEach(function (k) { cols[k].sort(function (a, b) { return a.ts - b.ts; }); var c = $('.js-c-' + k); if (c) c.textContent = cols[k].length; });
    var kc = $('.js-kcount'); kc.hidden = !cols.nuevo.length; kc.textContent = cols.nuevo.length;
    var next = { nuevo: ['preparando', 'Empezar'], preparando: ['listo', 'Marcar listo'], listo: ['entregado', 'Entregado'] };
    var titles = { nuevo: 'Nuevos', preparando: 'Preparando', listo: 'Listos para entregar' };
    DP.html($('.js-kboard'), h`${Object.keys(cols).map(function (k) {
      return h`<div class="kcol" data-col="${k}"><h2>${titles[k]} <span class="badge">${cols[k].length}</span></h2>
        ${cols[k].length ? cols[k].map(function (o) {
          var min = (Date.now() - o.ts) / 60e3, cls = min > 25 ? 'age--bad' : min > 15 ? 'age--warn' : '';
          return h`<article class="ticket"><div class="ticket__head"><span class="ticket__folio">#${o.folio}</span><span class="small ${cls}">${DP.ago(o.ts)}</span></div>
            <div class="row small"><span class="badge badge--brand">${o.mesa ? 'Mesa ' + o.mesa : 'Para llevar · ' + o.cliente}</span></div>
            <ul>${o.items.map(function (i) { return h`<li><b>${i.cant}×</b> ${i.nombre}${i.nota ? h`<small>${i.nota}</small>` : ''}</li>`; })}</ul>
            ${o.nota ? h`<div class="ticket__note">${o.nota}</div>` : ''}
            <div class="row"><button type="button" class="b ${k === 'listo' ? 'b--ok' : 'b--pri'} b--sm" data-move="${o.id}" data-to="${next[k][0]}">${next[k][1]}</button>
            ${k === 'nuevo' ? h`<button type="button" class="b b--ghost b--sm b--bad" data-move="${o.id}" data-to="cancelado">Cancelar</button>` : ''}</div></article>`;
        }) : h`<p class="muted small" style="margin:6px">Sin pedidos</p>`}</div>`;
    })}`);
    var newest = cols.nuevo.length ? cols.nuevo[cols.nuevo.length - 1].id : null;
    if (lastNew !== null && newest && newest !== lastNew && location.hash === '#cocina') beep();
    lastNew = newest || '';
  }
  function beep() {
    if (!$('.js-sound').checked) return;
    try {
      var ctx = new (window.AudioContext || window.webkitAudioContext)(), o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.2, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .5);
      o.start(); o.stop(ctx.currentTime + .5);
    } catch (e) {}
  }
  function move(id, to) {
    S.update('pedidos', function (l) { l.forEach(function (o) { if (o.id === id) { o.estado = to; o.upd = Date.now(); } }); return l; }, []);
  }

  /* =====================================================
     ADMINISTRACIÓN
     ===================================================== */
  var aTab = 'resumen';
  function todays() { var k = DP.dayKey(); return S.get('pedidos', []).filter(function (o) { return DP.dayKey(o.ts) === k && o.estado !== 'cancelado'; }); }
  function renderSummary() {
    var t = todays(), sold = t.filter(function (o) { return o.estado === 'entregado'; });
    var venta = sold.reduce(function (a, o) { return a + o.total; }, 0);
    var costo = sold.reduce(function (a, o) { return a + o.items.reduce(function (b, i) { return b + (i.costo || 0) * i.cant; }, 0); }, 0);
    var kpi = function (l, v, hint) { return h`<div class="kpi"><div class="kpi__label">${l}</div><div class="kpi__value">${v}</div><div class="kpi__hint">${hint}</div></div>`; };
    DP.html($('.js-kpis'), h`${[
      kpi('Ventas de hoy', DP.money(venta), sold.length + ' pedidos cobrados'),
      kpi('Ticket promedio', DP.money(sold.length ? venta / sold.length : 0), 'por pedido'),
      kpi('Ganancia estimada', DP.money(venta - costo), venta ? Math.round((venta - costo) / venta * 100) + '% de margen' : '—'),
      kpi('En proceso', String(t.length - sold.length), 'pedidos en cocina')
    ]}`);
    var cnt = {};
    t.forEach(function (o) { o.items.forEach(function (i) { cnt[i.nombre] = (cnt[i.nombre] || 0) + i.cant; }); });
    var top = Object.keys(cnt).map(function (k) { return [k, cnt[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
    var max = top.length ? top[0][1] : 1;
    DP.html($('.js-top'), top.length ? h`${top.map(function (x) { return h`<div class="bar"><span class="bar__name">${x[0]}</span><span class="bar__track"><span class="bar__fill" style="width:${Math.round(x[1] / max * 100)}%"></span></span><b class="num">${x[1]}</b></div>`; })}` : h`<p class="muted">Aún no hay ventas hoy.</p>`);
    var hrs = {}; sold.forEach(function (o) { var hr = new Date(o.ts).getHours(); hrs[hr] = (hrs[hr] || 0) + o.total; });
    var keys = Object.keys(hrs).map(Number).sort(function (a, b) { return a - b; });
    var hmax = Math.max.apply(null, keys.map(function (k) { return hrs[k]; }).concat([1]));
    DP.html($('.js-hours'), keys.length ? h`${keys.map(function (k) { return h`<div class="cols__c" title="${DP.money(hrs[k])}"><div class="cols__b" style="height:${Math.round(hrs[k] / hmax * 100)}%"></div>${k}h</div>`; })}` : h`<p class="muted">Sin datos todavía.</p>`);
    DP.html($('.js-orders'), h`${t.slice().reverse().map(function (o) {
      var b = { nuevo: 'badge--brand', preparando: 'badge--warn', listo: 'badge--ok', entregado: '' }[o.estado];
      return h`<tr><td data-l="Folio"><b>#${o.folio}</b></td><td data-l="Hora" class="num">${DP.time(o.ts)}</td><td data-l="Cliente">${o.mesa ? 'Mesa ' + o.mesa : o.cliente}</td>
        <td data-l="Productos">${o.items.map(function (i) { return i.cant + '× ' + i.nombre; }).join(', ')}</td><td><span class="badge ${b}">${ESTADO_TXT[o.estado]}</span></td><td class="r num"><b>${DP.money(o.total)}</b></td></tr>`;
    })}`);
  }
  function renderProducts() {
    var q = DP.norm($('.js-pq').value);
    var list = prods().filter(function (p) { return !q || DP.norm(p.nombre + p.cat).indexOf(q) >= 0; });
    DP.html($('.js-prods'), h`${list.map(function (p) {
      var m = p.precio ? Math.round((p.precio - p.costo) / p.precio * 100) : 0;
      return h`<tr><td><div class="prod-cell">${dishArt(p)}<b>${p.nombre}</b></div></td><td data-l="Categoría">${p.cat}</td><td data-l="Precio" class="r num">${DP.money(p.precio)}</td><td data-l="Costo" class="r num">${DP.money(p.costo)}</td>
        <td data-l="Margen" class="r"><span class="badge ${m >= 60 ? 'badge--ok' : m >= 40 ? 'badge--warn' : 'badge--bad'}">${m}%</span></td>
        <td><label class="switch"><input type="checkbox" data-toggle="${p.id}" ${DP.raw(p.disponible ? 'checked' : '')} aria-label="Disponible: ${p.nombre}"><span></span></label></td>
        <td class="r"><div class="row" style="justify-content:flex-end"><button type="button" class="b b--sm b--icon" data-edit="${p.id}" aria-label="Editar ${p.nombre}">${DP.icon('edit')}</button><button type="button" class="b b--sm b--icon b--bad" data-del="${p.id}" aria-label="Eliminar ${p.nombre}">${DP.icon('trash')}</button></div></td></tr>`;
    })}`);
  }
  function editProduct(id) {
    var p = prods().filter(function (x) { return x.id === id; })[0] || { nombre: '', cat: CATS[0], precio: '', costo: '', desc: '', tags: [], disponible: true };
    var body = DP.h`<label class="field"><span>Nombre</span><input class="in" name="nombre" value="${p.nombre}" required></label>
      <label class="field"><span>Categoría</span><select class="in" name="cat">${CATS.map(function (c) { return h`<option ${DP.raw(c === p.cat ? 'selected' : '')}>${c}</option>`; })}</select></label>
      <div class="grid grid--2"><label class="field"><span>Precio de venta</span><input class="in" type="number" name="precio" min="0" step="0.5" value="${p.precio}" required></label>
      <label class="field"><span>Costo</span><input class="in" type="number" name="costo" min="0" step="0.5" value="${p.costo}"></label></div>
      <label class="field"><span>Descripción</span><input class="in" name="desc" value="${p.desc}"></label>
      <label class="field"><span>Etiquetas (separadas por coma)</span><input class="in" name="tags" value="${p.tags.join(', ')}" placeholder="Popular, Picante, Nuevo"></label>`;
    DP.modal({ title: id ? 'Editar producto' : 'Nuevo producto', body: body, actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) {
      var f = DP.formData(b);
      if (!f.nombre || f.precio === '' || f.precio < 0) { DP.toast('Completa el nombre y el precio', 'bad'); return false; }
      return f;
    } }] }).then(function (f) {
      if (!f) return;
      var data = { nombre: f.nombre, cat: f.cat, precio: +f.precio, costo: +f.costo || 0, desc: f.desc, tags: f.tags ? f.tags.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : [] };
      S.update('productos', function (l) {
        if (id) l.forEach(function (x) { if (x.id === id) Object.assign(x, data); });
        else l.push(Object.assign({ id: 'p' + DP.uid(), disponible: true }, data));
        return l;
      }, []);
      DP.toast(id ? 'Producto actualizado' : 'Producto agregado', 'ok');
    });
  }
  function renderQRs() {
    var n = settings().mesas || 12; $('.js-nmesas').value = n;
    var box = $('.js-qrs'), base = location.origin + location.pathname;
    DP.html(box, h`${Array.from({ length: n }, function (_, i) { return h`<div class="card qr-card"><h3>Mesa ${i + 1}</h3><div class="qr" data-qr="${base + '?mesa=' + (i + 1) + '#menu'}"></div><p class="small muted">Escanea para ver el menú y pedir</p><a class="small" href="${'?mesa=' + (i + 1) + '#menu'}">Probar mesa ${i + 1}</a></div>`; })}`);
    $$('[data-qr]', box).forEach(function (el) { DP.qr(el.dataset.qr, 160).then(function (svg) { el.innerHTML = svg; }); });
  }
  function renderSettings() {
    var a = settings(), f = $('.js-settings');
    f.nombre.value = a.nombre; f.whatsapp.value = a.whatsapp; f.horario.value = a.horario; f.abierto.checked = !!a.abierto;
  }
  function showATab(t) {
    aTab = t;
    $$('.js-aseg button').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === t)); });
    $$('[data-tab-panel]').forEach(function (p) { p.hidden = p.dataset.tabPanel !== t; });
    ({ resumen: renderSummary, productos: renderProducts, mesas: renderQRs, ajustes: renderSettings })[t]();
  }

  /* =====================================================
     EVENTOS
     ===================================================== */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('.js-cats [data-cat]'))) { catSel = t.dataset.cat; renderCats(); renderMenu(); }
    else if ((t = e.target.closest('.js-menu [data-inc]'))) addToCart(t.dataset.inc, 1);
    else if ((t = e.target.closest('.js-menu [data-dec]'))) addToCart(t.dataset.dec, -1);
    else if (e.target.closest('.js-cartbar')) openCart();
    else if ((t = e.target.closest('[data-move]'))) move(t.dataset.move, t.dataset.to);
    else if ((t = e.target.closest('.js-kseg [data-col]'))) { $$('.js-kseg button').forEach(function (b) { b.setAttribute('aria-selected', String(b === t)); }); $('.js-kboard').dataset.show = t.dataset.col; }
    else if ((t = e.target.closest('.js-aseg [data-tab]'))) showATab(t.dataset.tab);
    else if (e.target.closest('.js-new')) editProduct(null);
    else if ((t = e.target.closest('[data-edit]'))) editProduct(t.dataset.edit);
    else if ((t = e.target.closest('[data-del]'))) {
      var id = t.dataset.del;
      DP.confirm('¿Eliminar este producto del menú?', 'Eliminar').then(function (ok) { if (ok) { S.update('productos', function (l) { return l.filter(function (x) { return x.id !== id; }); }, []); DP.toast('Producto eliminado'); } });
    }
    else if (e.target.closest('.js-print')) window.print();
    else if (e.target.closest('.js-csv')) {
      DP.csv('pedidos-' + DP.dayKey() + '.csv', [['Folio', 'Hora', 'Mesa', 'Cliente', 'Productos', 'Estado', 'Total']].concat(todays().map(function (o) {
        return [o.folio, DP.time(o.ts), o.mesa || '', o.cliente || '', o.items.map(function (i) { return i.cant + 'x ' + i.nombre; }).join('; '), ESTADO_TXT[o.estado], o.total];
      })));
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.dataset.toggle) { var id = e.target.dataset.toggle, on = e.target.checked; S.update('productos', function (l) { l.forEach(function (x) { if (x.id === id) x.disponible = on; }); return l; }, []); DP.toast(on ? 'Disponible de nuevo' : 'Marcado como agotado'); }
    if (e.target.classList.contains('js-nmesas')) { var n = Math.max(1, Math.min(40, +e.target.value || 1)); S.update('ajustes', function (a) { a.mesas = n; return a; }, {}); renderQRs(); }
  });
  $('.js-q').addEventListener('input', function (e) { query = e.target.value; renderMenu(); });
  $('.js-pq').addEventListener('input', renderProducts);
  $('.js-settings').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    S.update('ajustes', function (a) { a.nombre = f.nombre.value.trim() || a.nombre; a.whatsapp = f.whatsapp.value.trim(); a.horario = f.horario.value.trim(); a.abierto = f.abierto.checked; return a; }, {});
    DP.toast('Ajustes guardados', 'ok');
  });

  // re-render cuando cambian los datos (también desde otra pestaña)
  S.on('carrito', function () { renderMenu(); renderCartBar(); });
  S.on('productos', function () { renderMenu(); renderCartBar(); if (aTab === 'productos') renderProducts(); });
  S.on('pedidos', function () { renderKitchen(); renderTracking(); if (aTab === 'resumen') renderSummary(); });
  S.on('misPedidos', renderTracking);
  S.on('ajustes', function () { renderHeader(); renderMenu(); });
  setInterval(renderKitchen, 30e3);

  DP.demoBar({ store: S, back: '../../#demos', onReset: function () { renderAll(); } });
  function renderAll() { renderHeader(); renderCats(); renderMenu(); renderCartBar(); renderTracking(); renderKitchen(); showATab(aTab); }
  renderAll();
  DP.router({ home: 'menu', onChange: function (v) { renderCartBar(); if (v === 'admin') showATab(aTab); } });
})();
