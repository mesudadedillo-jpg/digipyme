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
    return DP.raw('<svg viewBox="0 0 96 96" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + DP.esc(p.nombre) + '"><rect width="96" height="96" fill="' + a + '"/><circle cx="80" cy="14" r="22" fill="#fff" opacity=".25"/>' + shape + '</svg>');
  }

  /* =====================================================
     MENÚ CLIENTE
     ===================================================== */
  var catSel = 'Todo', query = '';
  var ICO = {
    plus: DP.raw('<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'),
    minus: DP.raw('<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>'),
    edit: DP.raw('<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>'),
    trash: DP.raw('<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'),
    clock: DP.raw('<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>')
  };
  function renderHeader() {
    var a = settings();
    $$('.js-name').forEach(function (el) { el.textContent = a.nombre; });
    $('.js-horario').textContent = a.horario;
    var open = $('.js-open'); open.textContent = a.abierto ? 'Abierto' : 'Cerrado por ahora'; open.className = 'badge rounded-pill js-open ' + (a.abierto ? 'text-bg-success' : 'text-bg-danger');
    $('.js-mesa-badge').textContent = MESA ? 'Mesa ' + MESA : 'Pedido para llevar';
    document.title = a.nombre + ' · Menú QR, pedidos y cocina | Demo DigiPyme';
  }
  function renderStars() {
    var cnt = {}; S.get('pedidos', []).forEach(function (o) { o.items.forEach(function (i) { cnt[i.pid] = (cnt[i.pid] || 0) + i.cant; }); });
    var top = prods().filter(function (p) { return p.disponible; }).sort(function (a, b) { return (cnt[b.id] || 0) - (cnt[a.id] || 0); }).slice(0, 3);
    DP.html($('.js-stars'), h`${top.map(function (p, i) {
      return h`<button type="button" class="star-dish" data-inc="${p.id}" aria-label="${'Agregar ' + p.nombre}"><span class="star-dish__n">${i + 1}</span><span class="star-dish__art">${dishArt(p)}</span><span class="flex-grow-1 text-start"><b>${p.nombre}</b><small class="d-block">${DP.money(p.precio)}</small></span><span class="star-dish__add">${ICO.plus}</span></button>`;
    })}`);
  }
  function renderCats() {
    DP.html($('.js-cats'), h`${['Todo'].concat(CATS).map(function (c) { return h`<button type="button" class="${'nav-link' + (c === catSel ? ' active' : '')}" aria-pressed="${String(c === catSel)}" data-cat="${c}">${c}</button>`; })}`);
  }
  function stepper(p, cant, size) {
    return h`<div class="${'btn-group stepper ' + (size || '')}" role="group" aria-label="${'Cantidad de ' + p.nombre}"><button type="button" class="btn btn-outline-primary" data-dec="${p.id}" aria-label="Quitar uno">${ICO.minus}</button><output class="btn btn-outline-primary disabled num" aria-live="polite">${cant}</output><button type="button" class="btn btn-primary" data-inc="${p.id}" aria-label="Agregar uno">${ICO.plus}</button></div>`;
  }
  function renderMenu() {
    var cart = S.get('carrito', []), q = DP.norm(query);
    var list = prods().filter(function (p) { return (catSel === 'Todo' || p.cat === catSel) && (!q || DP.norm(p.nombre + ' ' + p.desc).indexOf(q) >= 0); });
    if (!list.length) { DP.html($('.js-menu'), h`<div class="empty-state">${DP.icon('search')}<p>No encontramos “${query}”. Prueba con otra palabra.</p></div>`); return; }
    var html = CATS.filter(function (c) { return list.some(function (p) { return p.cat === c; }); }).map(function (c) {
      var items = list.filter(function (p) { return p.cat === c; });
      return h`<section class="menu-sec" aria-label="${c}"><div class="menu-sec__head"><h2>${c}</h2><span class="badge rounded-pill tag-fire">${items.length}</span></div>
        <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">${items.map(function (p) {
        var inCart = cart.filter(function (x) { return x.pid === p.id; })[0];
        var ctrl = !p.disponible ? h`<span class="badge badge-off">Agotado</span>`
          : inCart ? stepper(p, inCart.cant, 'btn-group-sm')
          : h`<button type="button" class="btn btn-primary btn-sm" data-inc="${p.id}" aria-label="${'Agregar ' + p.nombre}">${ICO.plus}Agregar</button>`;
        return h`<div class="col"><article class="${'card dish lift h-100' + (p.disponible ? '' : ' is-off') + (inCart ? ' in-cart' : '')}"><div class="dish__art">${dishArt(p)}</div>
          <div class="card-body d-flex flex-column"><h3 class="h6 dish__name">${p.nombre}</h3>
          <div class="d-flex flex-wrap gap-1 mb-1">${p.tags.map(function (t) { return h`<span class="${'badge rounded-pill ' + (t === 'Picante' ? 'text-bg-danger' : t === 'Nuevo' ? 'text-bg-warning' : 'tag-fire')}">${t}</span>`; })}</div>
          <p class="small text-body-secondary mb-2">${p.desc}</p>
          <div class="d-flex align-items-center justify-content-between gap-2 mt-auto"><span class="dish__price num">${DP.money(p.precio)}</span>${ctrl}</div></div></article></div>`;
      })}</div></section>`;
    });
    DP.html($('.js-menu'), h`${html}`);
  }
  function addToCart(pid, delta) {
    if (!settings().abierto) { DP.toast('Por ahora no estamos recibiendo pedidos', 'bad'); return; }
    var p = prods().filter(function (x) { return x.id === pid; })[0]; if (!p || !p.disponible) return;
    S.update('carrito', function (c) {
      var l = c.filter(function (x) { return x.pid === pid; })[0];
      if (!l && delta > 0) c.push({ pid: pid, cant: 1, nota: '' });
      else if (l) { l.cant += delta; if (l.cant <= 0) c = c.filter(function (x) { return x !== l; }); }
      return c;
    }, []);
    if (delta > 0) { var fab = $('.js-cartbar'); fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump'); }
  }
  function cartLines() {
    var P = prods();
    return S.get('carrito', []).map(function (l) { var p = P.filter(function (x) { return x.id === l.pid; })[0]; return p ? { p: p, cant: l.cant, nota: l.nota } : null; }).filter(Boolean);
  }
  function renderCartBar() {
    var lines = cartLines(), n = lines.reduce(function (a, l) { return a + l.cant; }, 0);
    var bar = $('.js-cartbar'); bar.hidden = !n || (location.hash && location.hash !== '#menu');
    $('.js-cart-n').textContent = n;
    $('.js-cart-total').textContent = DP.money(lines.reduce(function (a, l) { return a + l.cant * l.p.precio; }, 0));
  }
  var cartTipo = MESA ? 'mesa' : 'llevar';
  function renderCart() {
    var body = $('.js-cart-body'), foot = $('.js-cart-foot'), lines = cartLines();
    if (!lines.length) { DP.html(body, h`<div class="empty-state">${DP.icon('cart')}<p>Tu pedido está vacío.<br>Agrega algo del menú.</p></div>`); DP.html(foot, h``); return; }
    var focus = document.activeElement && document.activeElement.closest('.js-cart-body, .js-cart-foot') ? document.activeElement : null;
    var keep = focus && (focus.name || focus.dataset.note) ? { name: focus.name, note: focus.dataset.note, pos: focus.selectionStart } : null;
    var total = lines.reduce(function (a, l) { return a + l.cant * l.p.precio; }, 0);
    var oldF = { cliente: ($('[name=cliente]', foot) || {}).value || '', nota: ($('[name=nota]', foot) || {}).value || '', mesa: ($('[name=mesa]', foot) || {}).value || String(MESA || 1) };
    DP.html(body, h`<ul class="list-group list-group-flush cart-list">${lines.map(function (l) {
      return h`<li class="list-group-item px-0"><div class="d-flex gap-3 align-items-center"><span class="cart-art">${dishArt(l.p)}</span>
        <div class="flex-grow-1 min-w-0"><b class="d-block">${l.p.nombre}</b><span class="small text-body-secondary num">${DP.money(l.p.precio)} c/u · ${DP.money(l.p.precio * l.cant)}</span></div>${stepper(l.p, l.cant, 'btn-group-sm')}</div>
        <label class="visually-hidden" for="${'nt-' + l.p.id}">${'Indicaciones para ' + l.p.nombre}</label><input class="form-control form-control-sm mt-2" id="${'nt-' + l.p.id}" data-note="${l.p.id}" value="${l.nota}" placeholder="Indicaciones (ej. sin cebolla)"></li>`;
    })}</ul>`);
    DP.html(foot, h`<div class="d-flex justify-content-between align-items-baseline mb-3"><span class="text-body-secondary">Total</span><b class="cart-total num">${DP.money(total)}</b></div>
      <div class="btn-group w-100 mb-3" role="radiogroup" aria-label="Tipo de pedido">
        <input type="radio" class="btn-check" name="tipo" id="t-mesa" value="mesa" ${DP.raw(cartTipo === 'mesa' ? 'checked' : '')}><label class="btn btn-outline-primary" for="t-mesa">En mesa</label>
        <input type="radio" class="btn-check" name="tipo" id="t-llevar" value="llevar" ${DP.raw(cartTipo === 'llevar' ? 'checked' : '')}><label class="btn btn-outline-primary" for="t-llevar">Para llevar</label>
      </div>
      ${cartTipo === 'mesa' ? h`<div class="mb-2"><label class="form-label small" for="c-mesa">Número de mesa</label><select class="form-select" id="c-mesa" name="mesa">${Array.from({ length: settings().mesas || 12 }, function (_, i) { return h`<option ${DP.raw(String(i + 1) === oldF.mesa ? 'selected' : '')}>${i + 1}</option>`; })}</select></div>`
        : h`<div class="mb-2"><label class="form-label small" for="c-cli">Tu nombre</label><input class="form-control" id="c-cli" name="cliente" autocomplete="name" value="${oldF.cliente}" placeholder="Para llamarte cuando esté listo"><div class="invalid-feedback">Escribe tu nombre para el pedido.</div></div>`}
      <div class="mb-3"><label class="form-label small" for="c-nota">Comentario general (opcional)</label><input class="form-control" id="c-nota" name="nota" value="${oldF.nota}" placeholder="Ej. traer salsas aparte"></div>
      <div class="d-grid gap-2"><button type="button" class="btn btn-primary btn-lg" data-send="app">Enviar a cocina · ${DP.money(total)}</button><button type="button" class="btn btn-wa" data-send="wa">${DP.icon('wa')}Pedir por WhatsApp</button></div>`);
    if (keep) { var el = keep.note ? $('[data-note="' + keep.note + '"]') : $('.js-cart-foot [name="' + keep.name + '"]'); if (el) { el.focus(); try { el.setSelectionRange(keep.pos, keep.pos); } catch (e) {} } }
  }
  function sendOrder(via) {
    var lines = cartLines(); if (!lines.length) return;
    var foot = $('.js-cart-foot'), cli = $('[name=cliente]', foot);
    var d = { mesa: cartTipo === 'mesa' ? +$('[name=mesa]', foot).value : null, cliente: cli ? cli.value.trim() : '', nota: $('[name=nota]', foot).value.trim() };
    if (cartTipo === 'llevar' && !d.cliente) { cli.classList.add('is-invalid'); cli.focus(); return; }
    var items = lines.map(function (l) { return { pid: l.p.id, nombre: l.p.nombre, precio: l.p.precio, costo: l.p.costo, cant: l.cant, nota: l.nota }; });
    if (via === 'wa') {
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
    var oc = window.bootstrap && bootstrap.Offcanvas.getInstance($('#cart')); if (oc) oc.hide();
    DP.toast('¡Pedido #' + folio + ' enviado a cocina!', 'ok');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function renderTracking() {
    var mine = S.get('misPedidos', []), all = S.get('pedidos', []);
    var active = all.filter(function (o) { return mine.indexOf(o.id) >= 0 && o.estado !== 'entregado' && o.estado !== 'cancelado'; });
    DP.html($('.js-tracking'), h`${active.map(function (o) {
      var idx = ESTADOS.indexOf(o.estado), pct = [20, 55, 100][idx] || 100;
      return h`<div class="card track mb-4" role="status"><div class="card-body">
        <div class="d-flex justify-content-between align-items-center mb-2 gap-2"><b>Tu pedido #${o.folio}</b><span class="badge rounded-pill text-bg-success">${ESTADO_TXT[o.estado]}</span></div>
        <div class="progress mb-2" role="progressbar" aria-label="${'Avance del pedido ' + o.folio}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="${'progress-bar' + (o.estado !== 'listo' ? ' progress-bar-striped progress-bar-animated' : ' bg-success')}" style="${'width:' + pct + '%'}"></div></div>
        <div class="d-flex justify-content-between small track__steps">${ESTADOS.slice(0, 3).map(function (s, i) { return h`<span class="${i <= idx ? 'is-done' : ''}">${ESTADO_TXT[s]}</span>`; })}</div></div></div>`;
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
      return h`<div class="col-lg-4 kcol" data-col="${k}"><div class="${'kcol__in kcol--' + k}"><div class="kcol__head"><h2 class="h6 mb-0">${titles[k]}</h2><span class="badge rounded-pill">${cols[k].length}</span></div>
        <div class="kcol__list">${cols[k].length ? cols[k].map(function (o) {
          var min = (Date.now() - o.ts) / 60e3, cls = min > 25 ? 'text-bg-danger' : min > 15 ? 'text-bg-warning' : 'text-bg-secondary';
          return h`<article class="card ticket"><div class="card-body p-3">
            <div class="d-flex justify-content-between align-items-center mb-2"><span class="ticket__folio">#${o.folio}</span><span class="${'badge ' + cls}">${ICO.clock} ${DP.ago(o.ts)}</span></div>
            <span class="badge tag-fire mb-2">${o.mesa ? 'Mesa ' + o.mesa : 'Para llevar · ' + o.cliente}</span>
            <ul class="list-unstyled ticket__items mb-2">${o.items.map(function (i) { return h`<li><b>${i.cant}×</b> ${i.nombre}${i.nota ? h`<small class="d-block">↳ ${i.nota}</small>` : ''}</li>`; })}</ul>
            ${o.nota ? h`<div class="alert alert-warning py-2 px-3 small mb-2">${o.nota}</div>` : ''}
            <div class="d-flex gap-2"><button type="button" class="${'btn btn-sm flex-grow-1 ' + (k === 'listo' ? 'btn-success' : 'btn-primary')}" data-move="${o.id}" data-to="${next[k][0]}">${next[k][1]}</button>
            ${k === 'nuevo' ? h`<button type="button" class="btn btn-sm btn-outline-danger" data-move="${o.id}" data-to="cancelado">Cancelar</button>` : ''}</div></div></article>`;
        }) : h`<p class="text-body-secondary small text-center py-4 mb-0">Sin pedidos</p>`}</div></div></div>`;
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
  var BADGE = { nuevo: 'text-bg-primary', preparando: 'text-bg-warning', listo: 'text-bg-success', entregado: 'text-bg-secondary', cancelado: 'text-bg-danger' };
  function todays() { var k = DP.dayKey(); return S.get('pedidos', []).filter(function (o) { return DP.dayKey(o.ts) === k && o.estado !== 'cancelado'; }); }
  function renderSummary() {
    var t = todays(), sold = t.filter(function (o) { return o.estado === 'entregado'; });
    var venta = sold.reduce(function (a, o) { return a + o.total; }, 0);
    var costo = sold.reduce(function (a, o) { return a + o.items.reduce(function (b, i) { return b + (i.costo || 0) * i.cant; }, 0); }, 0);
    var ic = { v: '<path d="M12 3v18M17 7H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>', t: '<path d="M3 4h2l2.4 11h11.2L21 8H7"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>', g: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', p: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-9z"/>' };
    var kpi = function (k, l, v, hint) { return h`<div class="col"><div class="card kpi-fire h-100"><div class="card-body"><span class="kpi-fire__ic" aria-hidden="true">${DP.raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ic[k] + '</svg>')}</span><div class="small text-body-secondary">${l}</div><div class="kpi-fire__v num">${v}</div><div class="small text-body-secondary">${hint}</div></div></div></div>`; };
    DP.html($('.js-kpis'), h`${[
      kpi('v', 'Ventas de hoy', DP.money(venta), sold.length + ' pedidos cobrados'),
      kpi('t', 'Ticket promedio', DP.money(sold.length ? venta / sold.length : 0), 'por pedido'),
      kpi('g', 'Ganancia estimada', DP.money(venta - costo), venta ? Math.round((venta - costo) / venta * 100) + '% de margen' : '—'),
      kpi('p', 'En proceso', String(t.length - sold.length), 'pedidos en cocina')
    ]}`);
    var cnt = {};
    t.forEach(function (o) { o.items.forEach(function (i) { cnt[i.nombre] = (cnt[i.nombre] || 0) + i.cant; }); });
    var top = Object.keys(cnt).map(function (k) { return [k, cnt[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 6);
    var max = top.length ? top[0][1] : 1;
    DP.html($('.js-top'), top.length ? h`${top.map(function (x, i) { return h`<li class="list-group-item"><div class="d-flex justify-content-between mb-1"><span><b class="text-primary me-2">${i + 1}</b>${x[0]}</span><b class="num">${x[1]}</b></div><div class="progress" style="height:6px" role="progressbar" aria-label="${x[0]}" aria-valuenow="${x[1]}" aria-valuemin="0" aria-valuemax="${max}"><div class="progress-bar" style="${'width:' + Math.round(x[1] / max * 100) + '%'}"></div></div></li>`; })}` : h`<li class="list-group-item text-body-secondary">Aún no hay ventas hoy.</li>`);
    var hrs = {}; sold.forEach(function (o) { var hr = new Date(o.ts).getHours(); hrs[hr] = (hrs[hr] || 0) + o.total; });
    var keys = Object.keys(hrs).map(Number).sort(function (a, b) { return a - b; });
    var hmax = Math.max.apply(null, keys.map(function (k) { return hrs[k]; }).concat([1]));
    DP.html($('.js-hours'), keys.length ? h`${keys.map(function (k) { return h`<div class="hours__c" title="${DP.money(hrs[k])}"><span class="hours__v num">${'$' + Math.round(hrs[k])}</span><div class="hours__b" style="${'height:' + Math.max(4, Math.round(hrs[k] / hmax * 100)) + '%'}"></div><span>${k}h</span></div>`; })}` : h`<p class="text-body-secondary">Sin datos todavía.</p>`);
    DP.html($('.js-orders'), h`${t.slice().reverse().map(function (o) {
      return h`<tr><td><b>#${o.folio}</b></td><td class="num">${DP.time(o.ts)}</td><td>${o.mesa ? 'Mesa ' + o.mesa : o.cliente}</td>
        <td class="d-none d-md-table-cell small text-body-secondary">${o.items.map(function (i) { return i.cant + '× ' + i.nombre; }).join(', ')}</td><td><span class="${'badge ' + BADGE[o.estado]}">${ESTADO_TXT[o.estado]}</span></td><td class="text-end num"><b>${DP.money(o.total)}</b></td></tr>`;
    })}`);
  }
  function renderProducts() {
    var q = DP.norm($('.js-pq').value);
    var list = prods().filter(function (p) { return !q || DP.norm(p.nombre + p.cat).indexOf(q) >= 0; });
    DP.html($('.js-prods'), list.length ? h`${list.map(function (p) {
      var m = p.precio ? Math.round((p.precio - p.costo) / p.precio * 100) : 0;
      return h`<tr><td><div class="d-flex align-items-center gap-2"><span class="prod-art">${dishArt(p)}</span><b>${p.nombre}</b></div></td><td class="d-none d-md-table-cell text-body-secondary">${p.cat}</td><td class="text-end num">${DP.money(p.precio)}</td>
        <td class="text-end d-none d-sm-table-cell"><span class="${'badge ' + (m >= 60 ? 'text-bg-success' : m >= 40 ? 'text-bg-warning' : 'text-bg-danger')}">${m}%</span></td>
        <td><div class="form-check form-switch m-0"><input class="form-check-input" type="checkbox" role="switch" data-toggle="${p.id}" ${DP.raw(p.disponible ? 'checked' : '')} aria-label="${'Disponible: ' + p.nombre}"></div></td>
        <td class="text-end"><div class="btn-group btn-group-sm"><button type="button" class="btn btn-outline-secondary" data-edit="${p.id}" aria-label="${'Editar ' + p.nombre}">${ICO.edit}</button><button type="button" class="btn btn-outline-danger" data-del="${p.id}" aria-label="${'Eliminar ' + p.nombre}">${ICO.trash}</button></div></td></tr>`;
    })}` : h`<tr><td colspan="6" class="text-center text-body-secondary py-4">Sin productos con esa búsqueda.</td></tr>`);
  }
  function editProduct(id) {
    var p = prods().filter(function (x) { return x.id === id; })[0] || { nombre: '', cat: CATS[0], precio: '', costo: '', desc: '', tags: [], disponible: true };
    var body = DP.h`<div class="mb-3"><label class="form-label" for="e-n">Nombre</label><input class="form-control" id="e-n" name="nombre" value="${p.nombre}" required></div>
      <div class="mb-3"><label class="form-label" for="e-c">Categoría</label><select class="form-select" id="e-c" name="cat">${CATS.map(function (c) { return h`<option ${DP.raw(c === p.cat ? 'selected' : '')}>${c}</option>`; })}</select></div>
      <div class="row g-3 mb-3"><div class="col-6"><label class="form-label" for="e-p">Precio de venta</label><div class="input-group"><span class="input-group-text">$</span><input class="form-control" id="e-p" type="number" name="precio" min="0" step="0.5" value="${p.precio}" required></div></div>
      <div class="col-6"><label class="form-label" for="e-co">Costo</label><div class="input-group"><span class="input-group-text">$</span><input class="form-control" id="e-co" type="number" name="costo" min="0" step="0.5" value="${p.costo}"></div></div></div>
      <div class="mb-3"><label class="form-label" for="e-d">Descripción</label><input class="form-control" id="e-d" name="desc" value="${p.desc}"></div>
      <div class="mb-1"><label class="form-label" for="e-t">Etiquetas (separadas por coma)</label><input class="form-control" id="e-t" name="tags" value="${p.tags.join(', ')}" placeholder="Popular, Picante, Nuevo"></div>`;
    DP.modal({ title: id ? 'Editar producto' : 'Nuevo producto', body: body, actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) {
      var f = DP.formData(b);
      $$('.is-invalid', b).forEach(function (x) { x.classList.remove('is-invalid'); });
      if (!f.nombre) { $('[name=nombre]', b).classList.add('is-invalid'); $('[name=nombre]', b).focus(); return false; }
      if (f.precio === '' || f.precio < 0) { $('[name=precio]', b).classList.add('is-invalid'); $('[name=precio]', b).focus(); return false; }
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
    DP.html(box, h`${Array.from({ length: n }, function (_, i) { return h`<div class="col"><div class="card qr-card h-100 text-center"><div class="card-body"><h3 class="h6">Mesa ${i + 1}</h3><div class="qr" data-qr="${base + '?mesa=' + (i + 1) + '#menu'}"></div><p class="small text-body-secondary mb-1">Escanea para ver el menú y pedir</p><a class="small" href="${'?mesa=' + (i + 1) + '#menu'}">Probar mesa ${i + 1}</a></div></div></div>`; })}`);
    $$('[data-qr]', box).forEach(function (el) { DP.qr(el.dataset.qr, 160).then(function (svg) { el.innerHTML = svg; }); });
  }
  function renderSettings() {
    var a = settings(), f = $('.js-settings');
    f.nombre.value = a.nombre; f.whatsapp.value = a.whatsapp; f.horario.value = a.horario; f.abierto.checked = !!a.abierto;
  }
  function showATab(t) {
    aTab = t;
    $$('.js-aseg [data-tab]').forEach(function (b) { var on = b.dataset.tab === t; b.setAttribute('aria-selected', String(on)); b.classList.toggle('active', on); });
    $$('[data-tab-panel]').forEach(function (p) { p.hidden = p.dataset.tabPanel !== t; });
    ({ resumen: renderSummary, productos: renderProducts, mesas: renderQRs, ajustes: renderSettings })[t]();
  }

  /* =====================================================
     EVENTOS
     ===================================================== */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('.js-cats [data-cat]'))) { catSel = t.dataset.cat; renderCats(); renderMenu(); }
    else if ((t = e.target.closest('.js-menu [data-inc], .js-stars [data-inc], .js-cart-body [data-inc]'))) addToCart(t.dataset.inc, 1);
    else if ((t = e.target.closest('.js-menu [data-dec], .js-cart-body [data-dec]'))) addToCart(t.dataset.dec, -1);
    else if ((t = e.target.closest('[data-send]'))) sendOrder(t.dataset.send);
    else if ((t = e.target.closest('[data-move]'))) move(t.dataset.move, t.dataset.to);
    else if ((t = e.target.closest('.js-kseg [data-col]'))) { $$('.js-kseg [data-col]').forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', String(on)); b.classList.toggle('active', on); }); $('.js-kboard').dataset.show = t.dataset.col; }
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
    if (e.target.name === 'tipo') { cartTipo = e.target.value; renderCart(); }
    if (e.target.dataset.note) S.update('carrito', function (c) { c.forEach(function (l) { if (l.pid === e.target.dataset.note) l.nota = e.target.value; }); return c; }, []);
  });
  document.addEventListener('input', function (e) { if (e.target.name === 'cliente') e.target.classList.remove('is-invalid'); });
  $('.js-q').addEventListener('input', function (e) { query = e.target.value; renderMenu(); });
  $('.js-pq').addEventListener('input', renderProducts);
  $('.js-settings').addEventListener('submit', function (e) {
    e.preventDefault(); var f = e.target;
    S.update('ajustes', function (a) { a.nombre = f.nombre.value.trim() || a.nombre; a.whatsapp = f.whatsapp.value.trim(); a.horario = f.horario.value.trim(); a.abierto = f.abierto.checked; return a; }, {});
    DP.toast('Ajustes guardados', 'ok');
  });

  // re-render cuando cambian los datos (también desde otra pestaña)
  S.on('carrito', function () { renderMenu(); renderCartBar(); renderCart(); });
  S.on('productos', function () { renderMenu(); renderStars(); renderCartBar(); renderCart(); if (aTab === 'productos') renderProducts(); });
  S.on('pedidos', function () { renderKitchen(); renderTracking(); renderStars(); if (aTab === 'resumen') renderSummary(); });
  S.on('misPedidos', renderTracking);
  S.on('ajustes', function () { renderHeader(); renderMenu(); });
  setInterval(renderKitchen, 30e3);

  DP.demoBar({ store: S, back: '../../#demos', onReset: function () { renderAll(); } });
  function renderAll() { renderHeader(); renderStars(); renderCats(); renderMenu(); renderCartBar(); renderCart(); renderTracking(); renderKitchen(); showATab(aTab); }
  renderAll();
  DP.router({ home: 'menu', onChange: function (v) { renderCartBar(); if (v === 'admin') showATab(aTab); } });
})();
