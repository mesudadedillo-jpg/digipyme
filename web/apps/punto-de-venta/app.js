/* Abarrotes Lupita · punto de venta de escritorio: venta con código de barras, cobro, ticket,
   inventario, compras, fiado, corte de caja y reportes. Funciona sin internet. */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$;
  var METODOS = ['Efectivo', 'Tarjeta', 'Transferencia', 'Fiado'];
  var MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var DIAS_C = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ean(base) { var s = 0; for (var i = 0; i < 12; i++) s += +base[i] * (i % 2 ? 3 : 1); return base + ((10 - s % 10) % 10); }
  function startOfDay(ts) { var d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function r2(n) { return Math.round(n * 100) / 100; }
  function fmtQ(q, u) { return u === 'kg' ? (Math.round(q * 1000) / 1000) + ' kg' : String(q); }
  function fmtDT(ts) { var d = new Date(ts); return d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + DP.time(ts); }
  function digits(s) { return String(s || '').replace(/\D/g, ''); }

  /* =====================================================
     DATOS DE EJEMPLO
     ===================================================== */
  var PROVS = [
    { n: 'Refrescos FEMSA', tel: '7750001101' }, { n: 'Sabritas', tel: '7750001102' }, { n: 'Bimbo', tel: '7750001103' },
    { n: 'Lala', tel: '7750001104' }, { n: 'Central de abasto', tel: '7750001105' }, { n: 'Distribuidora Hidalgo', tel: '7750001106' }
  ];
  function seed(s) {
    var rnd = mulberry(41);
    // [nombre, categoría, precio, costo, unidad, proveedor(índice), rápido]
    var P = [
      ['Coca-Cola 600 ml', 'Bebidas', 22, 16.5, 'pza', 0, 1], ['Coca-Cola 2.5 L', 'Bebidas', 48, 38, 'pza', 0], ['Agua natural 1 L', 'Bebidas', 14, 9, 'pza', 0], ['Sprite 600 ml', 'Bebidas', 20, 15, 'pza', 0],
      ['Jugo de mango 335 ml', 'Bebidas', 17, 12, 'pza', 5], ['Boing guayaba 500 ml', 'Bebidas', 15, 10.5, 'pza', 5], ['Electrolit 625 ml', 'Bebidas', 28, 21, 'pza', 5],
      ['Sabritas sal 45 g', 'Botanas', 21, 16, 'pza', 1, 1], ['Doritos nacho 58 g', 'Botanas', 22, 16.5, 'pza', 1], ['Cheetos 52 g', 'Botanas', 18, 13, 'pza', 1], ['Ruffles queso 50 g', 'Botanas', 22, 16.5, 'pza', 1], ['Cacahuates japoneses 70 g', 'Botanas', 15, 10, 'pza', 5],
      ['Pan blanco grande', 'Panadería', 52, 43, 'pza', 2], ['Gansito', 'Panadería', 18, 13.5, 'pza', 2, 1], ['Mantecadas 4 pzas', 'Panadería', 34, 26, 'pza', 2], ['Roles de canela', 'Panadería', 25, 19, 'pza', 2], ['Tortillinas 10 pzas', 'Panadería', 32, 25, 'pza', 2],
      ['Leche entera 1 L', 'Lácteos', 30, 25.5, 'pza', 3, 1], ['Yogurt para beber 250 g', 'Lácteos', 14, 10, 'pza', 3], ['Queso panela 400 g', 'Lácteos', 72, 58, 'pza', 3], ['Crema 450 ml', 'Lácteos', 38, 30, 'pza', 3], ['Mantequilla 90 g', 'Lácteos', 24, 18, 'pza', 3],
      ['Tortilla de maíz', 'Granel', 24, 18, 'kg', 4, 1], ['Huevo blanco', 'Granel', 48, 39, 'kg', 4, 1], ['Frijol negro', 'Granel', 38, 29, 'kg', 4], ['Arroz', 'Granel', 32, 24, 'kg', 4], ['Azúcar estándar', 'Granel', 32, 26, 'kg', 4],
      ['Jitomate', 'Frutas y verduras', 34, 24, 'kg', 4, 1], ['Cebolla', 'Frutas y verduras', 28, 19, 'kg', 4], ['Limón', 'Frutas y verduras', 40, 30, 'kg', 4], ['Chile serrano', 'Frutas y verduras', 45, 32, 'kg', 4],
      ['Aceite vegetal 850 ml', 'Abarrotes', 45, 37, 'pza', 5], ['Atún en agua 140 g', 'Abarrotes', 24, 18, 'pza', 5], ['Sopa instantánea camarón', 'Abarrotes', 16, 11.5, 'pza', 5, 1], ['Frijoles refritos 430 g', 'Abarrotes', 26, 20, 'pza', 5],
      ['Chiles jalapeños 220 g', 'Abarrotes', 18, 13, 'pza', 5], ['Mayonesa 390 g', 'Abarrotes', 48, 38, 'pza', 5], ['Café soluble 120 g', 'Abarrotes', 89, 72, 'pza', 5], ['Galletas Marías 170 g', 'Abarrotes', 22, 16, 'pza', 5],
      ['Avena 400 g', 'Abarrotes', 36, 28, 'pza', 5], ['Sal 1 kg', 'Abarrotes', 18, 12, 'pza', 5], ['Consomé de pollo 8 cubos', 'Abarrotes', 22, 16, 'pza', 5],
      ['Jabón en polvo 1 kg', 'Limpieza', 38, 30, 'pza', 5], ['Limpiador lavanda 1 L', 'Limpieza', 30, 23, 'pza', 5], ['Cloro 950 ml', 'Limpieza', 22, 16, 'pza', 5], ['Papel higiénico 4 rollos', 'Limpieza', 36, 28, 'pza', 5], ['Jabón de barra para ropa 400 g', 'Limpieza', 26, 20, 'pza', 5], ['Servilletas 125 pzas', 'Limpieza', 18, 13, 'pza', 5],
      ['Pasta dental 100 ml', 'Higiene', 32, 24, 'pza', 5], ['Shampoo 340 ml', 'Higiene', 52, 41, 'pza', 5], ['Jabón de tocador', 'Higiene', 18, 13, 'pza', 5], ['Toallas femeninas 10 pzas', 'Higiene', 34, 26, 'pza', 5],
      ['Mazapán', 'Dulces', 8, 5.5, 'pza', 5, 1], ['Paleta de malvavisco', 'Dulces', 16, 11.5, 'pza', 5], ['Chicles 5 pzas', 'Dulces', 14, 10, 'pza', 5], ['Dulce de tamarindo', 'Dulces', 6, 4, 'pza', 5], ['Chocolate relleno', 'Dulces', 12, 8.5, 'pza', 5],
      ['Hielo bolsa 5 kg', 'Bebidas', 30, 18, 'pza', 5]
    ];
    var prods = P.map(function (p, i) {
      var kg = p[4] === 'kg', st = kg ? Math.round((4 + rnd() * 26) * 10) / 10 : Math.floor(6 + rnd() * 40);
      return { id: 'p' + (i + 1), cb: kg ? String(20001 + i) : ean('750' + String(Math.floor(1e8 + rnd() * 9e8))), n: p[0], cat: p[1], precio: p[2], costo: p[3], u: p[4], prov: PROVS[p[5]].n, min: kg ? 5 : 6, stock: st, rapido: !!p[6] };
    });
    prods[0].cb = '7501055300075';
    [2, 12, 17, 23, 32, 44, 50].forEach(function (i) { prods[i].stock = prods[i].u === 'kg' ? 2.5 : Math.floor(rnd() * 5); });
    s.set('productos', prods);
    s.set('proveedores', PROVS);

    var fiado = [
      { id: 'f1', n: 'Doña Chela', tel: '7751234501', limite: 800 }, { id: 'f2', n: 'Don Beto (taller)', tel: '7751234502', limite: 1500 },
      { id: 'f3', n: 'Marisol Pérez', tel: '7751234503', limite: 500 }, { id: 'f4', n: 'Familia Islas', tel: '7751234504', limite: 1000 }, { id: 'f5', n: 'Juanito (obra)', tel: '7751234505', limite: 400 }
    ].map(function (c) { c.movs = []; return c; });

    var pool = []; prods.forEach(function (p) { for (var k = 0; k < (p.rapido ? 7 : 2); k++) pool.push(p); });
    var ventas = [], folio = 5000, now = Date.now(), today0 = startOfDay(now), cortes = [];
    for (var d = 29; d >= 0; d--) {
      var day0 = today0 - d * 864e5, dw = new Date(day0).getDay(), nT = Math.floor((dw === 0 ? 22 : 30) + rnd() * 16);
      var tk = [];
      for (var i = 0; i < nT; i++) {
        var hr = 7 + rnd() * 14.5; if (rnd() < .35) hr = 13 + rnd() * 3; if (rnd() < .25) hr = 18 + rnd() * 3;
        var ts = day0 + hr * 36e5; if (ts > now - 6e4) continue;
        var n = 1 + Math.floor(rnd() * 4.5), it = [];
        for (var j = 0; j < n; j++) {
          var p = pool[Math.floor(rnd() * pool.length)], q = p.u === 'kg' ? [0.25, 0.5, 0.5, 1, 1, 1.5, 2][Math.floor(rnd() * 7)] : 1 + Math.floor(rnd() * rnd() * 4);
          var ex = it.filter(function (x) { return x[0] === p.id; })[0];
          if (ex) ex[2] = r2(ex[2] + q); else it.push([p.id, p.n, q, p.precio, p.costo, p.u]);
        }
        var tot = r2(it.reduce(function (a, x) { return a + x[2] * x[3]; }, 0)), r = rnd();
        var m = r < .78 ? 'Efectivo' : r < .9 ? 'Tarjeta' : r < .95 ? 'Transferencia' : 'Fiado';
        var rec = m === 'Efectivo' ? [20, 50, 100, 200, 500].filter(function (b) { return b >= tot; })[Math.floor(rnd() * 2)] || Math.ceil(tot / 100) * 100 : tot;
        var v = { id: 'v' + (++folio), f: folio, ts: ts, it: it, t: tot, m: m, rec: rec, cam: r2(rec - tot), est: 'ok' };
        if (m === 'Fiado') { var fc = fiado[Math.floor(rnd() * fiado.length)]; v.cli = fc.id; fc.movs.push({ ts: ts, tipo: 'cargo', monto: tot, folio: folio }); }
        tk.push(v);
      }
      tk.sort(function (a, b) { return a.ts - b.ts; });
      tk.forEach(function (v, k) { v.f = folio - tk.length + k + 1; v.id = 'v' + v.f; });
      ventas = ventas.concat(tk);
      if (d > 0 && d <= 10) {
        var ef = tk.filter(function (v) { return v.m === 'Efectivo'; }).reduce(function (a, v) { return a + v.t; }, 0), dif = [0, 0, 0, -10, 0, 5, 0, 0, -20, 0][d - 1];
        cortes.push({ id: 'k' + d, inicio: day0 + 7 * 36e5, fin: day0 + 22 * 36e5, fondo: 500, ef: r2(ef), tar: r2(sumM(tk, 'Tarjeta')), tra: r2(sumM(tk, 'Transferencia')), fia: r2(sumM(tk, 'Fiado')), abonos: 0, ent: 0, sal: 350, esperado: r2(500 + ef - 350), contado: r2(500 + ef - 350 + dif), dif: dif, tickets: tk.length, total: r2(tk.reduce(function (a, v) { return a + v.t; }, 0)), cajero: d % 3 ? 'Lupita' : 'Toño' });
      }
    }
    // abonos de fiado en días pasados
    // abonos semanales: cada cliente queda debiendo entre 20% y 65% de su límite
    fiado.forEach(function (c, i) {
      var cargo = c.movs.reduce(function (a, m) { return a + m.monto; }, 0), meta = Math.round(c.limite * (.2 + .45 * rnd()) / 10) * 10, pagar = Math.max(0, cargo - meta);
      for (var w = 4; w >= 1 && pagar > 0; w--) { var m = w === 1 ? Math.round(pagar * 100) / 100 : Math.round(pagar / w / 10) * 10; if (m <= 0) continue; c.movs.push({ ts: today0 - (w * 7 - i) * 864e5 + 11 * 36e5, tipo: 'abono', monto: m, nota: 'Abono en efectivo' }); pagar = r2(pagar - m); }
    });
    s.set('fiado', fiado);
    s.set('ventas', ventas);
    s.set('folio', folio);
    s.set('cortes', cortes.reverse());
    var ini = Math.min(today0 + 7 * 36e5, now - 36e5);
    s.set('turno', { id: 't' + DP.uid(), inicio: ini, fondo: 500, movs: [{ ts: ini + 3 * 36e5, tipo: 'salida', monto: 280, motivo: 'Pago al de los refrescos' }] });
    s.set('compras', [
      { id: 'c1', ts: today0 - 2 * 864e5 + 9 * 36e5, prov: 'Bimbo', items: [['p13', 'Pan blanco grande', 8, 43], ['p14', 'Gansito', 24, 13.5]], total: 668 },
      { id: 'c2', ts: today0 - 864e5 + 8 * 36e5, prov: 'Central de abasto', items: [['p23', 'Tortilla de maíz', 15, 18], ['p24', 'Huevo blanco', 10, 39], ['p28', 'Jitomate', 8, 24]], total: 852 }
    ]);
    s.set('ticket', []);
    s.set('apartados', []);
    s.set('ajustes', { nombre: 'Abarrotes Lupita', direccion: 'Av. Juárez 412, col. Jaltepec, Tulancingo, Hgo.', tel: '775 000 0000', rfc: '', pie: '¡Gracias por su compra! Vuelva pronto.', fondo: 500, cajero: 'Lupita' });
  }
  function sumM(list, m) { return list.filter(function (v) { return v.m === m && v.est !== 'cancelada'; }).reduce(function (a, v) { return a + v.t; }, 0); }

  var S = DP.store('punto-de-venta', seed);
  var prods = function () { return S.get('productos', []); };
  var aj = function () { return S.get('ajustes', {}); };
  var ventas = function () { return S.get('ventas', []); };
  function prod(id) { return prods().filter(function (p) { return p.id === id; })[0]; }
  function byCode(cb) { return prods().filter(function (p) { return p.cb === cb; })[0]; }
  function patchProd(id, fn) { S.update('productos', function (l) { l.forEach(function (p) { if (p.id === id) fn(p); }); return l; }, []); }
  function saldo(c) { return r2(c.movs.reduce(function (a, m) { return a + (m.tipo === 'cargo' ? m.monto : -m.monto); }, 0)); }
  function isTyping(e) { var t = e.target; return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT'); }

  /* =====================================================
     VENTA
     ===================================================== */
  var scan = $('.js-scan'), res = $('.js-res'), hits = [], hi = 0, lastAdded = null;
  function lines() { return S.get('ticket', []).map(function (l) { var p = prod(l.pid); return p ? { p: p, q: l.q } : null; }).filter(Boolean); }
  function ticketTotal() { return r2(lines().reduce(function (a, l) { return a + l.q * l.p.precio; }, 0)); }
  function addProd(p, q) {
    if (!p) return;
    S.update('ticket', function (t) {
      var l = t.filter(function (x) { return x.pid === p.id; })[0];
      if (l) l.q = r2(l.q + q); else t.push({ pid: p.id, q: q });
      return t;
    }, []);
    lastAdded = p.id;
    var inT = S.get('ticket', []).filter(function (x) { return x.pid === p.id; })[0];
    if (inT && inT.q > p.stock) DP.toast('Ojo: solo hay ' + fmtQ(p.stock, p.u) + ' de ' + p.n + ' en inventario');
  }
  function askKg(p) {
    return DP.modal({ title: p.n + ' · ' + DP.money(p.precio) + '/kg', body: h`<div class="bills" style="grid-template-columns:repeat(4,1fr);margin:0 0 14px">${[.25, .5, .75, 1].map(function (k) { return h`<button type="button" data-kg="${k}">${k === .25 ? '¼' : k === .5 ? '½' : k === .75 ? '¾' : '1'} kg</button>`; })}</div>
      <div class="two-b"><label class="field"><span>Kilos</span><input class="in" name="kg" type="number" step="any" min="0" inputmode="decimal" value="1"></label>
      <label class="field"><span>o por importe ($)</span><input class="in" name="imp" type="number" step="1" min="0" inputmode="decimal" placeholder="Ej. 20"></label></div>
      <p class="muted js-kgtot"></p>`,
      onOpen: function (b) {
        var kg = $('[name="kg"]', b), imp = $('[name="imp"]', b), tot = $('.js-kgtot', b);
        function show() { tot.textContent = 'Importe: ' + DP.money(r2((+kg.value || 0) * p.precio)); }
        kg.addEventListener('input', function () { imp.value = ''; show(); });
        imp.addEventListener('input', function () { kg.value = imp.value ? Math.round(+imp.value / p.precio * 10000) / 10000 : ''; show(); });
        b.addEventListener('click', function (e) { var x = e.target.closest('[data-kg]'); if (x) { kg.value = x.dataset.kg; imp.value = ''; show(); kg.focus(); } });
        b.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); b.parentNode.querySelector('.dp-modal__foot .b--pri').click(); } });
        show(); setTimeout(function () { kg.select(); }, 40);
      },
      actions: [{ label: 'Cancelar', value: null }, { label: 'Agregar', kind: 'pri', value: function (b) { var v = +$('[name="kg"]', b).value; if (!(v > 0)) { DP.toast('Escribe los kilos', 'bad'); return false; } return v; } }] })
      .then(function (v) { if (v) addProd(p, Math.round(v * 10000) / 10000); scan.focus(); });
  }
  function pick(p, q) { if (p.u === 'kg' && !q) askKg(p); else addProd(p, q || 1); clearScan(); }
  function clearScan() { scan.value = ''; hits = []; showRes(); }
  function search(q) {
    q = DP.norm(q); if (!q) return [];
    return prods().filter(function (p) { return DP.norm(p.n + ' ' + p.cat).indexOf(q) >= 0 || p.cb.indexOf(q) === 0; }).slice(0, 8);
  }
  function showRes() {
    res.hidden = !hits.length; scan.setAttribute('aria-expanded', String(!!hits.length));
    DP.html(res, h`${hits.map(function (p, i) { return h`<li role="option" id="opt-${i}" data-pid="${p.id}" aria-selected="${String(i === hi)}"><span><b>${p.n}</b><br><small class="code">${p.cb}</small></span><small class="${p.stock <= 0 ? 'out' : ''}">${p.stock <= 0 ? 'Agotado' : fmtQ(p.stock, p.u)}</small><b class="num">${DP.money(p.precio)}${p.u === 'kg' ? '/kg' : ''}</b></li>`; })}`);
    if (hits.length) scan.setAttribute('aria-activedescendant', 'opt-' + hi); else scan.removeAttribute('aria-activedescendant');
  }
  scan.addEventListener('input', function () {
    var v = scan.value.trim(), m = v.match(/^\d+(?:\.\d+)?\*(.*)$/), q = m ? m[1] : v;
    hits = /^\d{6,}$/.test(q) ? [] : search(q); hi = 0; showRes();
  });
  scan.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' && hits.length) { e.preventDefault(); hi = (hi + 1) % hits.length; showRes(); }
    else if (e.key === 'ArrowUp' && hits.length) { e.preventDefault(); hi = (hi - 1 + hits.length) % hits.length; showRes(); }
    else if (e.key === 'Escape') { clearScan(); }
    else if ((e.key === '+' || e.key === '-') && !scan.value && lastAdded) { e.preventDefault(); changeQty(lastAdded, e.key === '+' ? 1 : -1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      var v = scan.value.trim(); if (!v) { if (lines().length) openPay(); return; }
      var m = v.match(/^(\d+(?:\.\d+)?)\*(.+)$/), q = m ? +m[1] : 0, code = (m ? m[2] : v).trim();
      if (/^\d{4,}$/.test(code)) {
        var p = byCode(code);
        if (p) pick(p, q);
        else { clearScan(); DP.confirm('El código ' + code + ' no está registrado. ¿Quieres darlo de alta ahora?', 'Dar de alta').then(function (ok) { if (ok) prodForm(null, code); else scan.focus(); }); }
      } else if (hits.length) pick(hits[hi], q);
      else DP.toast('No encontramos “' + code + '”', 'bad');
    }
  });
  res.addEventListener('mousedown', function (e) { var li = e.target.closest('[data-pid]'); if (li) { e.preventDefault(); pick(prod(li.dataset.pid)); scan.focus(); } });
  scan.addEventListener('blur', function () { setTimeout(function () { hits = []; showRes(); }, 150); });
  function changeQty(pid, delta, abs) {
    S.update('ticket', function (t) {
      t.forEach(function (l) { if (l.pid === pid) l.q = abs != null ? abs : r2(l.q + delta); });
      return t.filter(function (l) { return l.q > 0; });
    }, []);
  }
  function renderVenta() {
    var L = lines(), tot = ticketTotal(), n = L.reduce(function (a, l) { return a + (l.p.u === 'kg' ? 1 : l.q); }, 0);
    DP.html($('.js-lines'), L.length ? h`${L.map(function (l) {
      return h`<tr class="${l.p.id === lastAdded ? 'is-new' : ''}"><td><b>${l.p.n}</b><br><span class="code">${l.p.cb}</span>${l.q > l.p.stock ? h` <span class="badge badge--warn">Sin existencia suficiente</span>` : ''}</td>
        <td class="r"><span class="qty"><button type="button" data-dec="${l.p.id}" aria-label="Uno menos de ${l.p.n}">${DP.icon('minus')}</button><input type="number" inputmode="decimal" min="0" step="${l.p.u === 'kg' ? '0.005' : '1'}" value="${l.q}" data-q="${l.p.id}" aria-label="Cantidad de ${l.p.n}"><button type="button" data-inc="${l.p.id}" aria-label="Uno más de ${l.p.n}">${DP.icon('plus')}</button></span></td>
        <td class="r num">${DP.money(l.p.precio)}${l.p.u === 'kg' ? '/kg' : ''}</td><td class="r num"><b>${DP.money(r2(l.q * l.p.precio))}</b></td>
        <td class="r"><button type="button" class="b b--sm b--ghost b--icon b--bad" data-rm="${l.p.id}" aria-label="Quitar ${l.p.n}">${DP.icon('trash')}</button></td></tr>`;
    })}` : h`<tr><td colspan="5"><div class="empty-lines">${DP.icon('cart')}<p>Escanea un producto o búscalo por nombre.<br><kbd>F2</kbd> buscar · <kbd>Enter</kbd> agregar · <kbd>F9</kbd> cobrar</p></div></td></tr>`);
    $('.js-total').textContent = DP.money(tot);
    $('.js-count').textContent = n + (n === 1 ? ' artículo' : ' artículos');
    $('.js-pay').disabled = $('.js-clear').disabled = $('.js-hold').disabled = !L.length;
    DP.html($('.js-quick'), h`${prods().filter(function (p) { return p.rapido; }).map(function (p) { return h`<button type="button" data-quick="${p.id}">${p.n}<small>${DP.money(p.precio)}${p.u === 'kg' ? '/kg' : ''}</small></button>`; })}`);
    var ap = S.get('apartados', []);
    DP.html($('.js-held'), h`${ap.map(function (a) { return h`<button type="button" data-resume="${a.id}"><span>⏸ ${a.etq}</span><span class="num">${DP.money(a.total)}</span></button>`; })}`);
    renderToday();
  }
  function turnoVentas() { var t = S.get('turno', {}); return ventas().filter(function (v) { return v.ts >= t.inicio && v.est !== 'cancelada'; }); }
  function cajaEsperada() {
    var t = S.get('turno', {}), tv = turnoVentas(), ab = abonosTurno();
    var ent = (t.movs || []).filter(function (m) { return m.tipo === 'entrada'; }).reduce(function (a, m) { return a + m.monto; }, 0);
    var sal = (t.movs || []).filter(function (m) { return m.tipo === 'salida'; }).reduce(function (a, m) { return a + m.monto; }, 0);
    var ef = sumM(tv, 'Efectivo');
    return { fondo: t.fondo || 0, ef: r2(ef), tar: r2(sumM(tv, 'Tarjeta')), tra: r2(sumM(tv, 'Transferencia')), fia: r2(sumM(tv, 'Fiado')), abonos: ab, ent: ent, sal: sal, esperado: r2((t.fondo || 0) + ef + ab + ent - sal), tickets: tv.length, total: r2(tv.reduce(function (a, v) { return a + v.t; }, 0)) };
  }
  function abonosTurno() { var t = S.get('turno', {}); return r2(S.get('fiado', []).reduce(function (a, c) { return a + c.movs.filter(function (m) { return m.tipo === 'abono' && m.ts >= t.inicio; }).reduce(function (x, m) { return x + m.monto; }, 0); }, 0)); }
  function renderToday() {
    var c = cajaEsperada(), last = ventas()[ventas().length - 1];
    DP.html($('.js-today'), h`<dt>Ventas del turno</dt><dd class="num">${DP.money(c.total)}</dd><dt>Tickets</dt><dd>${c.tickets}</dd><dt>Efectivo en caja</dt><dd class="num">${DP.money(c.esperado)}</dd><dt>Último folio</dt><dd>${last ? last.f : '—'}</dd>`);
    $('.js-last').disabled = !last;
  }
  $('.js-lines').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.inc) changeQty(b.dataset.inc, prod(b.dataset.inc).u === 'kg' ? .25 : 1);
    if (b.dataset.dec) changeQty(b.dataset.dec, prod(b.dataset.dec).u === 'kg' ? -.25 : -1);
    if (b.dataset.rm) changeQty(b.dataset.rm, 0, 0);
  });
  $('.js-lines').addEventListener('change', function (e) { var i = e.target.closest('[data-q]'); if (i) changeQty(i.dataset.q, 0, Math.max(0, r2(+i.value || 0))); });
  $('.js-quick').addEventListener('click', function (e) { var b = e.target.closest('[data-quick]'); if (b) { pick(prod(b.dataset.quick)); } });
  $('.js-pay').addEventListener('click', function () { openPay(); });
  $('.js-clear').addEventListener('click', clearSale);
  $('.js-hold').addEventListener('click', holdSale);
  $('.js-held').addEventListener('click', function (e) {
    var b = e.target.closest('[data-resume]'); if (!b) return;
    var a = S.get('apartados', []).filter(function (x) { return x.id === b.dataset.resume; })[0];
    if (lines().length) { DP.toast('Termina o aparta la venta actual primero', 'bad'); return; }
    S.set('ticket', a.lines); S.update('apartados', function (l) { return l.filter(function (x) { return x.id !== a.id; }); }, []); scan.focus();
  });
  $('.js-last').addEventListener('click', function () { var v = ventas()[ventas().length - 1]; if (v) showTicket(v); });
  function clearSale() {
    if (!lines().length) return;
    DP.confirm('¿Cancelar esta venta? Se quitarán todos los productos.', 'Sí, cancelar').then(function (ok) { if (ok) { S.set('ticket', []); DP.toast('Venta cancelada'); } scan.focus(); });
  }
  function holdSale() {
    if (!lines().length) return;
    DP.modal({ title: 'Apartar venta', body: h`<p class="muted">Guarda esta venta para atender a otra persona y retómala después.</p><label class="field"><span>Nombre o seña</span><input class="in" name="etq" placeholder="Ej. Señora de rebozo azul"></label>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Apartar', kind: 'pri', value: function (b) { return DP.formData(b).etq || 'Venta apartada'; } }] })
      .then(function (etq) {
        if (!etq) return;
        S.update('apartados', function (l) { l.push({ id: DP.uid(), etq: etq, lines: S.get('ticket', []), total: ticketTotal(), ts: Date.now() }); return l; }, []);
        S.set('ticket', []); DP.toast('Venta apartada', 'ok'); scan.focus();
      });
  }

  /* ---------- cobro ---------- */
  var paying = false;
  function openPay() {
    if (paying || !lines().length) return;
    paying = true;
    var tot = ticketTotal(), st = { m: 'Efectivo' }, fiado = S.get('fiado', []);
    var body = h`<div class="pay-total">Total a cobrar<b class="num">${DP.money(tot)}</b></div>
      <div class="methods" role="group" aria-label="Forma de pago">${METODOS.map(function (m, i) { return h`<button type="button" data-m="${m}" aria-pressed="${String(i === 0)}">${m}</button>`; })}</div>
      <div class="js-ef"><label class="field"><span>Recibido</span><input class="in" name="rec" type="number" min="0" step="0.5" inputmode="decimal" style="font-size:1.4rem;font-weight:700"></label>
      <div class="bills">${[50, 100, 200, 500].map(function (b) { return h`<button type="button" data-bill="${b}">$${b}</button>`; })}<button type="button" data-bill="exacto">Exacto</button></div>
      <div class="change js-change"><span>Cambio</span><b class="num">$0.00</b></div></div>
      <div class="js-fi" hidden><label class="field"><span>Cliente</span><select class="in" name="cli"><option value="">Elige cliente…</option>${fiado.map(function (c) { return h`<option value="${c.id}">${c.n} · debe ${DP.money(saldo(c))}</option>`; })}</select></label><p class="small muted js-fiinfo"></p></div>
      <div class="js-ref" hidden><label class="field"><span>Referencia (opcional)</span><input class="in" name="ref" placeholder="Últimos 4 dígitos o folio"></label></div>`;
    DP.modal({ title: 'Cobrar', body: body, onOpen: function (b) {
      var rec = $('[name="rec"]', b);
      function upd() {
        $$('.methods button', b).forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.m === st.m)); });
        $('.js-ef', b).hidden = st.m !== 'Efectivo'; $('.js-fi', b).hidden = st.m !== 'Fiado'; $('.js-ref', b).hidden = st.m === 'Efectivo' || st.m === 'Fiado';
        var r = +rec.value || 0, ch = $('.js-change', b), dif = r2(r - tot);
        ch.className = 'change js-change' + (rec.value && dif < 0 ? ' bad' : '');
        DP.html(ch, h`<span>${rec.value && dif < 0 ? 'Faltan' : 'Cambio'}</span><b class="num">${DP.money(Math.abs(rec.value ? dif : 0))}</b>`);
        var cs = $('[name="cli"]', b).value, c = fiado.filter(function (x) { return x.id === cs; })[0];
        $('.js-fiinfo', b).textContent = c ? 'Quedará debiendo ' + DP.money(saldo(c) + tot) + ' de un límite de ' + DP.money(c.limite) + '.' : '';
      }
      b.addEventListener('click', function (e) {
        var x = e.target.closest('button'); if (!x) return;
        if (x.dataset.m) { st.m = x.dataset.m; upd(); var f = st.m === 'Efectivo' ? rec : $('[name="' + (st.m === 'Fiado' ? 'cli' : 'ref') + '"]', b); setTimeout(function () { f.focus(); }, 20); }
        if (x.dataset.bill) { rec.value = x.dataset.bill === 'exacto' ? tot : x.dataset.bill; upd(); rec.focus(); }
      });
      b.addEventListener('input', upd); b.addEventListener('change', upd);
      b.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); b.parentNode.querySelector('.dp-modal__foot .b--ok').click(); } });
      upd(); setTimeout(function () { rec.focus(); }, 40);
    }, actions: [{ label: 'Regresar', value: null }, { label: 'Cobrar e imprimir', kind: 'ok', value: function (b) {
      var d = DP.formData(b);
      if (st.m === 'Efectivo') { var r = d.rec === '' ? tot : +d.rec; if (r < tot) { DP.toast('El efectivo recibido no alcanza', 'bad'); return false; } return { m: st.m, rec: r }; }
      if (st.m === 'Fiado') {
        var c = fiado.filter(function (x) { return x.id === d.cli; })[0];
        if (!c) { DP.toast('Elige a quién se le fía', 'bad'); return false; }
        if (saldo(c) + tot > c.limite) { DP.toast(c.n + ' rebasaría su límite de ' + DP.money(c.limite), 'bad'); return false; }
        return { m: st.m, rec: tot, cli: c.id };
      }
      return { m: st.m, rec: tot, ref: d.ref };
    } }] }).then(function (p) {
      paying = false;
      if (!p) { scan.focus(); return; }
      var L = lines(), folio = S.update('folio', function (n) { return (n || 5000) + 1; }, 5000);
      var v = { id: 'v' + folio + DP.uid().slice(-3), f: folio, ts: Date.now(), it: L.map(function (l) { return [l.p.id, l.p.n, l.q, l.p.precio, l.p.costo, l.p.u]; }), t: tot, m: p.m, rec: p.rec, cam: r2(p.rec - tot), est: 'ok', cli: p.cli, ref: p.ref, caj: aj().cajero };
      S.update('productos', function (l) { l.forEach(function (x) { L.forEach(function (y) { if (y.p.id === x.id) x.stock = r2(x.stock - y.q); }); }); return l; }, []);
      if (p.cli) S.update('fiado', function (l) { l.forEach(function (c) { if (c.id === p.cli) c.movs.push({ ts: v.ts, tipo: 'cargo', monto: tot, folio: folio }); }); return l; }, []);
      S.update('ventas', function (l) { l.push(v); return l; }, []);
      S.set('ticket', []); lastAdded = null;
      showTicket(v, true);
    });
  }
  function ticketHTML(v) {
    var a = aj(), cli = v.cli && S.get('fiado', []).filter(function (c) { return c.id === v.cli; })[0];
    var n = v.it.reduce(function (x, i) { return x + (i[5] === 'kg' ? 1 : i[2]); }, 0);
    return h`<div class="ticket"><h3>${a.nombre}</h3><p>${a.direccion}</p><p>Tel. ${a.tel}${a.rfc ? ' · RFC ' + a.rfc : ''}</p><hr>
      <p style="text-align:left">Folio ${v.f} · ${fmtDT(v.ts)}<br>Atendió: ${v.caj || a.cajero}</p><hr>
      <table>${v.it.map(function (i) { return h`<tr><td colspan="2">${i[1]}</td></tr><tr><td>${fmtQ(i[2], i[5])} x ${DP.money(i[3])}</td><td class="r">${DP.money(r2(i[2] * i[3]))}</td></tr>`; })}
      <tr><td colspan="2"><hr></td></tr><tr class="tt"><td>TOTAL</td><td class="r">${DP.money(v.t)}</td></tr>
      <tr><td>${v.m}${v.ref ? ' (' + v.ref + ')' : ''}</td><td class="r">${DP.money(v.rec)}</td></tr>${v.m === 'Efectivo' ? h`<tr><td>Cambio</td><td class="r">${DP.money(v.cam)}</td></tr>` : ''}</table>
      ${cli ? h`<hr><p style="text-align:left">Fiado a: ${cli.n}<br>Saldo pendiente: ${DP.money(saldo(cli))}</p>` : ''}
      <hr><p>${n} artículo(s)</p><p>${v.est === 'cancelada' ? '*** VENTA CANCELADA ***' : a.pie}</p></div>`;
  }
  function printHTML(tpl) {
    var pa = $('.js-print'); DP.html(pa, tpl);
    document.body.classList.add('printing');
    var done = function () { document.body.classList.remove('printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    window.print(); setTimeout(done, 1500);
  }
  function showTicket(v, fresh) {
    DP.modal({ title: fresh ? 'Venta registrada' : 'Ticket ' + v.f, body: h`${fresh && v.m === 'Efectivo' ? h`<div class="change" style="margin-bottom:14px"><span>Cambio a entregar</span><b class="num">${DP.money(v.cam)}</b></div>` : ''}${ticketHTML(v)}`,
      onOpen: function (b) { b.parentNode.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); b.parentNode.querySelector('.dp-modal__foot .b--pri').click(); } }); },
      actions: [{ label: 'Imprimir', value: 'print' }, { label: fresh ? 'Nueva venta' : 'Cerrar', kind: 'pri', value: null }] })
      .then(function (r) { if (r === 'print') printHTML(ticketHTML(v)); if (fresh) DP.toast('Venta ' + v.f + ' cobrada', 'ok'); if (view === 'venta') scan.focus(); });
  }

  /* =====================================================
     INVENTARIO
     ===================================================== */
  var iq = '', icat = '', ifil = 'todos';
  function cats() { var c = []; prods().forEach(function (p) { if (c.indexOf(p.cat) < 0) c.push(p.cat); }); return c.sort(); }
  function lowList() { return prods().filter(function (p) { return p.stock <= p.min; }); }
  function renderInv() {
    var P = prods(), q = DP.norm(iq), low = lowList();
    $('.js-inv-sub').textContent = P.length + ' productos · valor del inventario ' + DP.money(P.reduce(function (a, p) { return a + Math.max(0, p.stock) * p.costo; }, 0)) + ' a costo';
    var sel = $('.js-icat'); DP.html(sel, h`<option value="">Todas las categorías</option>${cats().map(function (c) { return h`<option ${c === icat ? 'selected' : ''}>${c}</option>`; })}`);
    DP.html($('.js-ifil'), h`${[['todos', 'Todos'], ['bajo', 'Por surtir (' + low.length + ')'], ['agotado', 'Agotados']].map(function (f) { return h`<button type="button" class="chip" data-f="${f[0]}" aria-pressed="${String(ifil === f[0])}">${f[1]}</button>`; })}`);
    var L = P.filter(function (p) {
      if (q && DP.norm(p.n + ' ' + p.cb).indexOf(q) < 0) return false;
      if (icat && p.cat !== icat) return false;
      if (ifil === 'bajo') return p.stock <= p.min;
      if (ifil === 'agotado') return p.stock <= 0;
      return true;
    }).sort(function (a, b) { return a.n.localeCompare(b.n); });
    DP.html($('.js-inv'), L.length ? h`${L.map(function (p) {
      var mg = p.precio ? Math.round((p.precio - p.costo) / p.precio * 100) : 0, lo = p.stock <= p.min;
      return h`<tr><td data-l="Código"><span class="code">${p.cb}</span></td><td><b>${p.n}</b>${p.rapido ? h` <span class="badge badge--brand">Rápido</span>` : ''}</td><td data-l="Categoría">${p.cat}</td>
        <td class="r num" data-l="Costo">${DP.money(p.costo)}</td><td class="r num" data-l="Precio">${DP.money(p.precio)}${p.u === 'kg' ? '/kg' : ''}</td><td class="r" data-l="Margen">${mg}%</td>
        <td class="r" data-l="Existencia"><span class="stock ${lo ? 'low' : ''}">${fmtQ(p.stock, p.u)}</span>${lo ? h` <span class="badge badge--bad">${p.stock <= 0 ? 'Agotado' : 'Surtir'}</span>` : ''}</td>
        <td><div class="acts"><button type="button" class="b b--sm" data-adj="${p.id}">Ajustar</button><button type="button" class="b b--sm b--ghost b--icon" data-ed="${p.id}" aria-label="Editar ${p.n}">${DP.icon('edit')}</button><button type="button" class="b b--sm b--ghost b--icon b--bad" data-del="${p.id}" aria-label="Borrar ${p.n}">${DP.icon('trash')}</button></div></td></tr>`;
    })}` : h`<tr><td colspan="8"><div class="empty">${DP.icon('box')}<p>No hay productos con ese filtro.</p></div></td></tr>`);
  }
  function prodForm(p, code) {
    var isNew = !p, provs = S.get('proveedores', []);
    p = p || { cb: code || '', n: '', cat: icat || 'Abarrotes', u: 'pza', costo: '', precio: '', stock: 0, min: 5, prov: provs[0] ? provs[0].n : '', rapido: false };
    DP.modal({ title: isNew ? 'Nuevo producto' : 'Editar producto', body: h`
      <label class="field"><span>Código de barras</span><span class="row" style="flex-wrap:nowrap"><input class="in" name="cb" value="${p.cb}" inputmode="numeric" autocomplete="off"><button type="button" class="b js-gen">Generar</button></span></label>
      <label class="field"><span>Nombre</span><input class="in" name="n" value="${p.n}" autocomplete="off"></label>
      <div class="two-b"><label class="field"><span>Categoría</span><input class="in" name="cat" list="dl-cats" value="${p.cat}"><datalist id="dl-cats">${cats().map(function (c) { return h`<option value="${c}">`; })}</datalist></label>
      <label class="field"><span>Se vende por</span><select class="in" name="u"><option value="pza" ${p.u === 'pza' ? 'selected' : ''}>Pieza</option><option value="kg" ${p.u === 'kg' ? 'selected' : ''}>Kilo (granel)</option></select></label></div>
      <div class="two-b"><label class="field"><span>Costo</span><input class="in" name="costo" type="number" min="0" step="0.5" inputmode="decimal" value="${p.costo}"></label>
      <label class="field"><span>Precio de venta</span><input class="in" name="precio" type="number" min="0" step="0.5" inputmode="decimal" value="${p.precio}"></label></div>
      <p class="small muted js-mg"></p>
      <div class="two-b"><label class="field"><span>Existencia</span><input class="in" name="stock" type="number" step="any" inputmode="decimal" value="${p.stock}"></label>
      <label class="field"><span>Mínimo (avisar al llegar)</span><input class="in" name="min" type="number" min="0" step="any" inputmode="decimal" value="${p.min}"></label></div>
      <label class="field"><span>Proveedor</span><select class="in" name="prov">${provs.map(function (x) { return h`<option ${x.n === p.prov ? 'selected' : ''}>${x.n}</option>`; })}</select></label>
      <label class="row field"><span class="switch"><input type="checkbox" name="rapido" ${p.rapido ? 'checked' : ''}><span></span></span><span>Mostrar en botones rápidos de venta</span></label>`,
      onOpen: function (b) {
        var mg = $('.js-mg', b);
        function upd() { var c = +$('[name="costo"]', b).value, pr = +$('[name="precio"]', b).value; mg.textContent = pr ? 'Ganancia por ' + ($('[name="u"]', b).value === 'kg' ? 'kilo' : 'pieza') + ': ' + DP.money(pr - c) + ' (' + Math.round((pr - c) / pr * 100) + '%)' : ''; }
        b.addEventListener('input', upd); b.addEventListener('change', upd); upd();
        $('.js-gen', b).addEventListener('click', function () { $('[name="cb"]', b).value = ean('750' + String(Math.floor(1e8 + Math.random() * 9e8))); });
        if (code) setTimeout(function () { $('[name="n"]', b).focus(); }, 40);
      },
      actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) {
        var d = DP.formData(b);
        if (!/^\d{4,14}$/.test(d.cb)) { DP.toast('El código debe tener de 4 a 14 números', 'bad'); return false; }
        var dup = byCode(d.cb); if (dup && dup.id !== p.id) { DP.toast('Ese código ya es de ' + dup.n, 'bad'); return false; }
        if (d.n.length < 2) { DP.toast('Escribe el nombre', 'bad'); return false; }
        if (d.precio === '' || d.precio < 0 || d.costo === '' || d.costo < 0) { DP.toast('Revisa costo y precio', 'bad'); return false; }
        if (+d.precio < +d.costo) { DP.toast('El precio es menor que el costo: perderías dinero', 'bad'); return false; }
        return d;
      } }] }).then(function (d) {
        if (!d) { if (code) scan.focus(); return; }
        var data = { cb: d.cb, n: d.n, cat: d.cat || 'Otros', u: d.u, costo: +d.costo, precio: +d.precio, stock: +d.stock || 0, min: +d.min || 0, prov: d.prov, rapido: d.rapido };
        if (isNew) { data.id = 'p' + DP.uid(); S.update('productos', function (l) { l.push(data); return l; }, []); }
        else patchProd(p.id, function (x) { Object.assign(x, data); });
        DP.toast('Producto guardado', 'ok');
        if (code) { location.hash = '#venta'; addProd(byCode(d.cb), 1); scan.focus(); }
      });
  }
  function adjForm(p) {
    DP.modal({ title: 'Ajustar existencia', body: h`<p><b>${p.n}</b> · hay <b>${fmtQ(p.stock, p.u)}</b></p>
      <label class="field"><span>Tipo de ajuste</span><select class="in" name="t"><option value="conteo">Conteo físico (poner la cantidad real)</option><option value="entrada">Entrada (+)</option><option value="salida">Merma o salida (−)</option></select></label>
      <label class="field"><span>Cantidad</span><input class="in" name="q" type="number" step="any" min="0" inputmode="decimal"></label>
      <label class="field"><span>Motivo</span><input class="in" name="mot" placeholder="Ej. caducado, se rompió, conteo de fin de mes"></label>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Aplicar', kind: 'pri', value: function (b) { var d = DP.formData(b); if (d.q === '' || d.q < 0) { DP.toast('Escribe la cantidad', 'bad'); return false; } return d; } }] })
      .then(function (d) {
        if (!d) return;
        patchProd(p.id, function (x) { x.stock = d.t === 'conteo' ? +d.q : r2(x.stock + (d.t === 'entrada' ? +d.q : -d.q)); });
        S.update('ajustesInv', function (l) { l.push({ ts: Date.now(), pid: p.id, n: p.n, t: d.t, q: +d.q, mot: d.mot }); return l.slice(-200); }, []);
        DP.toast('Existencia actualizada', 'ok');
      });
  }
  $('.js-iq').addEventListener('input', function (e) { iq = e.target.value.trim(); renderInv(); });
  $('.js-icat').addEventListener('change', function (e) { icat = e.target.value; renderInv(); });
  $('.js-ifil').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { ifil = b.dataset.f; renderInv(); } });
  $('.js-inv-new').addEventListener('click', function () { prodForm(null); });
  $('.js-inv').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.adj) adjForm(prod(b.dataset.adj));
    if (b.dataset.ed) prodForm(prod(b.dataset.ed));
    if (b.dataset.del) { var p = prod(b.dataset.del); DP.confirm('¿Borrar “' + p.n + '”? Las ventas anteriores se conservan.', 'Borrar').then(function (ok) { if (ok) { S.update('productos', function (l) { return l.filter(function (x) { return x.id !== p.id; }); }, []); S.update('ticket', function (t) { return t.filter(function (x) { return x.pid !== p.id; }); }, []); DP.toast('Producto borrado'); } }); }
  });
  $('.js-inv-csv').addEventListener('click', function () {
    DP.csv('inventario-abarrotes-lupita.csv', [['Código', 'Producto', 'Categoría', 'Unidad', 'Costo', 'Precio', 'Existencia', 'Mínimo', 'Proveedor']].concat(prods().map(function (p) { return [p.cb, p.n, p.cat, p.u, p.costo, p.precio, p.stock, p.min, p.prov]; })));
  });

  /* =====================================================
     COMPRAS
     ===================================================== */
  function sugQty(p) { return p.u === 'kg' ? Math.max(5, Math.ceil(p.min * 2 - p.stock)) : Math.max(1, Math.ceil(p.min * 2 - p.stock)); }
  function renderCompras() {
    var low = lowList(), groups = {};
    low.forEach(function (p) { (groups[p.prov] = groups[p.prov] || []).push(p); });
    var provs = S.get('proveedores', []);
    DP.html($('.js-sug'), low.length ? h`${Object.keys(groups).map(function (g) {
      var pr = provs.filter(function (x) { return x.n === g; })[0] || {}, L = groups[g];
      var msg = 'Hola, soy de ' + aj().nombre + '. Quiero hacer este pedido:\n' + L.map(function (p) { return '• ' + fmtQ(sugQty(p), p.u) + ' ' + p.n; }).join('\n') + '\n¡Gracias!';
      return h`<div class="sug"><h3>${g}<span class="row" style="gap:6px">${pr.tel ? h`<a class="b b--sm b--wa" target="_blank" rel="noopener" href="${DP.wa('52' + pr.tel, msg)}">${DP.icon('wa')} Pedir</a>` : ''}<button type="button" class="b b--sm" data-arrive="${g}">Registrar llegada</button></span></h3>
        <ul>${L.map(function (p) { return h`<li><span>${p.n} <span class="small muted">(hay ${fmtQ(p.stock, p.u)})</span></span><b>${fmtQ(sugQty(p), p.u)}</b></li>`; })}</ul></div>`;
    })}` : h`<div class="empty">${DP.icon('check')}<p>Todo está surtido. 👌</p></div>`);
    var C = S.get('compras', []).slice().sort(function (a, b) { return b.ts - a.ts; }).slice(0, 12);
    DP.html($('.js-buys'), C.length ? h`<ul class="plain">${C.map(function (c) { return h`<li><span><b>${c.prov}</b><br><span class="small muted">${fmtDT(c.ts)} · ${c.items.map(function (i) { return fmtQ(i[2], prod(i[0]) ? prod(i[0]).u : 'pza') + ' ' + i[1]; }).join(', ')}</span></span><b class="num">${DP.money(c.total)}</b></li>`; })}</ul>` : h`<p class="muted">Aún no hay compras registradas.</p>`);
  }
  function buyForm(prov) {
    var provs = S.get('proveedores', []), P = prods().slice().sort(function (a, b) { return a.n.localeCompare(b.n); });
    var body = document.createElement('div'), rows = [];
    if (prov) lowList().filter(function (p) { return p.prov === prov; }).forEach(function (p) { rows.push({ pid: p.id, q: sugQty(p), c: p.costo }); });
    if (!rows.length) rows.push({ pid: '', q: 1, c: '' });
    function draw() {
      var tot = rows.reduce(function (a, r) { return a + (+r.q || 0) * (+r.c || 0); }, 0);
      DP.html(body, h`<label class="field"><span>Proveedor</span><select class="in" name="prov">${provs.map(function (x) { return h`<option ${x.n === prov ? 'selected' : ''}>${x.n}</option>`; })}</select></label>
        <div class="buy-line small muted" aria-hidden="true"><span>Producto</span><span>Cantidad</span><span>Costo c/u</span><span></span></div>
        <div class="buy-lines">${rows.map(function (r, i) { return h`<div class="buy-line">
          <label><span class="sr">Producto ${i + 1}</span><select class="in" data-r="${i}" data-k="pid"><option value="">Elige…</option>${P.map(function (p) { return h`<option value="${p.id}" ${p.id === r.pid ? 'selected' : ''}>${p.n}</option>`; })}</select></label>
          <label><span class="sr">Cantidad</span><input class="in" type="number" min="0" step="any" inputmode="decimal" data-r="${i}" data-k="q" value="${r.q}"></label>
          <label><span class="sr">Costo unitario</span><input class="in" type="number" min="0" step="0.5" inputmode="decimal" data-r="${i}" data-k="c" value="${r.c}"></label>
          <button type="button" class="b b--sm b--ghost b--icon b--bad" data-rmr="${i}" aria-label="Quitar renglón">${DP.icon('x')}</button></div>`; })}</div>
        <button type="button" class="b b--sm js-addr">+ Otro producto</button>
        <p style="margin-top:12px">Total de la compra: <b class="num js-btot">${DP.money(tot)}</b></p>`);
    }
    body.addEventListener('change', function (e) {
      var t = e.target; if (t.dataset.r == null) return;
      var r = rows[+t.dataset.r]; r[t.dataset.k] = t.value;
      if (t.dataset.k === 'pid' && prod(t.value)) { r.c = prod(t.value).costo; draw(); }
      else $('.js-btot', body).textContent = DP.money(rows.reduce(function (a, x) { return a + (+x.q || 0) * (+x.c || 0); }, 0));
    });
    body.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('js-addr')) { rows.push({ pid: '', q: 1, c: '' }); draw(); }
      if (b.dataset.rmr) { rows.splice(+b.dataset.rmr, 1); if (!rows.length) rows.push({ pid: '', q: 1, c: '' }); draw(); }
    });
    draw();
    DP.modal({ title: 'Registrar compra', body: body, actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar y sumar al inventario', kind: 'pri', value: function (b) {
      var ok = rows.filter(function (r) { return r.pid && +r.q > 0; });
      if (!ok.length) { DP.toast('Agrega al menos un producto con cantidad', 'bad'); return false; }
      if (ok.some(function (r) { return r.c === '' || +r.c < 0; })) { DP.toast('Escribe el costo de cada producto', 'bad'); return false; }
      return { prov: $('[name="prov"]', b).value, rows: ok };
    } }] }).then(function (d) {
      if (!d) return;
      var items = d.rows.map(function (r) { return [r.pid, prod(r.pid).n, +r.q, +r.c]; });
      S.update('productos', function (l) { l.forEach(function (p) { items.forEach(function (i) { if (i[0] === p.id) { p.stock = r2(p.stock + i[2]); p.costo = i[3]; } }); }); return l; }, []);
      S.update('compras', function (l) { l.push({ id: DP.uid(), ts: Date.now(), prov: d.prov, items: items, total: r2(items.reduce(function (a, i) { return a + i[2] * i[3]; }, 0)) }); return l; }, []);
      var under = items.filter(function (i) { var p = prod(i[0]); return p.precio < i[3]; });
      DP.toast(under.length ? 'Compra guardada. Revisa el precio de ' + under[0][1] + ': ahora cuesta más de lo que lo vendes.' : 'Compra guardada · inventario actualizado', under.length ? 'bad' : 'ok');
    });
  }
  $('.js-buy-new').addEventListener('click', function () { buyForm(null); });
  $('.js-sug').addEventListener('click', function (e) { var b = e.target.closest('[data-arrive]'); if (b) buyForm(b.dataset.arrive); });

  /* =====================================================
     CAJA Y CORTE
     ===================================================== */
  var DEN = [1000, 500, 200, 100, 50, 20, 10, 5, 2, 1, .5];
  function renderCorte() {
    var t = S.get('turno', {}), c = cajaEsperada();
    $('.js-turno-sub').textContent = 'Turno abierto desde ' + fmtDT(t.inicio) + ' · fondo ' + DP.money(t.fondo);
    var box = $('.js-corte'), keep = box.querySelector('[name="contado"]'), kv = keep ? keep.value : '', den = {};
    $$('[data-den]', box).forEach(function (i) { den[i.dataset.den] = i.value; });
    DP.html(box, h`<div class="card__title"><h2>Corte del turno</h2><span class="badge badge--brand">${c.tickets} tickets · ${DP.money(c.total)}</span></div>
      <dl class="cuenta">
        <dt>Fondo inicial</dt><dd class="num">${DP.money(c.fondo)}</dd>
        <dt>Ventas en efectivo</dt><dd class="num">+ ${DP.money(c.ef)}</dd>
        <dt>Abonos de fiado</dt><dd class="num">+ ${DP.money(c.abonos)}</dd>
        <dt>Entradas de caja</dt><dd class="num">+ ${DP.money(c.ent)}</dd>
        <dt>Salidas de caja</dt><dd class="num">− ${DP.money(c.sal)}</dd>
        <dt class="sum">Debe haber en caja</dt><dd class="sum num">${DP.money(c.esperado)}</dd>
      </dl>
      <dl class="cuenta small"><dt>Tarjeta</dt><dd class="num">${DP.money(c.tar)}</dd><dt>Transferencia</dt><dd class="num">${DP.money(c.tra)}</dd><dt>Fiado (no entra a caja)</dt><dd class="num">${DP.money(c.fia)}</dd></dl>
      <details ${Object.keys(den).some(function (k) { return den[k]; }) ? 'open' : ''}><summary class="b b--sm" style="margin-bottom:10px">Contar billetes y monedas</summary>
        <div class="den">${DEN.map(function (d) { return h`<label><span>$${d}</span><input class="in" type="number" min="0" step="1" inputmode="numeric" data-den="${d}" value="${den[d] || ''}" aria-label="Cantidad de ${d >= 20 ? 'billetes' : 'monedas'} de ${d} pesos"></label>`; })}</div></details>
      <label class="field"><span>Efectivo contado</span><input class="in" name="contado" type="number" min="0" step="0.5" inputmode="decimal" value="${kv}" style="font-size:1.2rem;font-weight:700"></label>
      <div class="diff js-diff" role="status"></div>
      <label class="field"><span>Fondo para el siguiente turno</span><input class="in" name="fondo2" type="number" min="0" step="50" value="${aj().fondo}"></label>
      <button type="button" class="b b--pri b--block js-docorte">Hacer corte y cerrar turno</button>`);
    showDiff();
    var mv = (t.movs || []).slice().reverse(), ab = [];
    S.get('fiado', []).forEach(function (f) { f.movs.forEach(function (m) { if (m.tipo === 'abono' && m.ts >= t.inicio) ab.push({ ts: m.ts, tipo: 'abono', monto: m.monto, motivo: 'Abono de ' + f.n }); }); });
    var all = mv.concat(ab).sort(function (a, b) { return b.ts - a.ts; });
    DP.html($('.js-movs'), all.length ? h`<ul class="plain">${all.map(function (m) { return h`<li><span>${DP.time(m.ts)} · ${m.motivo}</span><b class="num">${m.tipo === 'salida' ? '−' : '+'} ${DP.money(m.monto)}</b></li>`; })}</ul>` : h`<p class="muted">Sin entradas ni salidas.</p>`);
    var K = S.get('cortes', []).slice(0, 10);
    DP.html($('.js-cortes'), K.length ? h`<ul class="plain">${K.map(function (k) { return h`<li><span>${fmtDT(k.fin)} · ${k.cajero || ''}<br><span class="small muted">Ventas ${DP.money(k.total)} · ${k.tickets} tickets</span></span><span class="row" style="gap:6px;flex-wrap:nowrap"><span class="badge ${k.dif === 0 ? 'badge--ok' : k.dif > 0 ? 'badge--warn' : 'badge--bad'}">${k.dif === 0 ? 'Cuadró' : (k.dif > 0 ? 'Sobró ' : 'Faltó ') + DP.money(Math.abs(k.dif))}</span><button type="button" class="b b--sm b--ghost b--icon" data-kprint="${k.id}" aria-label="Imprimir corte">${DP.icon('print')}</button></span></li>`; })}</ul>` : h`<p class="muted">Aún no hay cortes.</p>`);
  }
  function showDiff() {
    var box = $('.js-corte'), inp = $('[name="contado"]', box), d = $('.js-diff', box); if (!inp) return;
    if (inp.value === '') { d.className = 'diff js-diff warn'; d.textContent = 'Cuenta el efectivo y escribe cuánto hay.'; return; }
    var dif = r2(+inp.value - cajaEsperada().esperado);
    d.className = 'diff js-diff ' + (dif === 0 ? 'ok' : dif > 0 ? 'warn' : 'bad');
    d.textContent = dif === 0 ? 'La caja cuadra exacto. ✔' : (dif > 0 ? 'Sobran ' : 'Faltan ') + DP.money(Math.abs(dif));
  }
  function corteHTML(k) {
    var a = aj();
    return h`<div class="ticket"><h3>${a.nombre}</h3><p>CORTE DE CAJA</p><hr><p style="text-align:left">Del ${fmtDT(k.inicio)}<br>al ${fmtDT(k.fin)}<br>Cajero: ${k.cajero || a.cajero}</p><hr>
      <table><tr><td>Tickets</td><td class="r">${k.tickets}</td></tr><tr><td>Ventas totales</td><td class="r">${DP.money(k.total)}</td></tr><tr><td colspan="2"><hr></td></tr>
      <tr><td>Fondo</td><td class="r">${DP.money(k.fondo)}</td></tr><tr><td>Efectivo</td><td class="r">${DP.money(k.ef)}</td></tr><tr><td>Abonos fiado</td><td class="r">${DP.money(k.abonos)}</td></tr><tr><td>Entradas</td><td class="r">${DP.money(k.ent)}</td></tr><tr><td>Salidas</td><td class="r">-${DP.money(k.sal)}</td></tr>
      <tr class="tt"><td>Esperado</td><td class="r">${DP.money(k.esperado)}</td></tr><tr><td>Contado</td><td class="r">${DP.money(k.contado)}</td></tr><tr class="tt"><td>Diferencia</td><td class="r">${DP.money(k.dif)}</td></tr><tr><td colspan="2"><hr></td></tr>
      <tr><td>Tarjeta</td><td class="r">${DP.money(k.tar)}</td></tr><tr><td>Transferencia</td><td class="r">${DP.money(k.tra)}</td></tr><tr><td>Fiado</td><td class="r">${DP.money(k.fia)}</td></tr></table><hr><p>Firma: ____________________</p></div>`;
  }
  function cashMov(tipo) {
    DP.modal({ title: tipo === 'entrada' ? 'Entrada de efectivo' : 'Salida de efectivo', body: h`<label class="field"><span>Monto</span><input class="in" name="monto" type="number" min="0" step="0.5" inputmode="decimal"></label><label class="field"><span>Motivo</span><input class="in" name="motivo" placeholder="${tipo === 'entrada' ? 'Ej. cambio de billetes, préstamo' : 'Ej. pago a proveedor, gas, comida'}"></label>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Registrar', kind: 'pri', value: function (b) { var d = DP.formData(b); if (!(+d.monto > 0)) { DP.toast('Escribe el monto', 'bad'); return false; } if (!d.motivo) { DP.toast('Escribe el motivo', 'bad'); return false; } return d; } }] })
      .then(function (d) {
        if (!d) return;
        if (tipo === 'salida' && +d.monto > cajaEsperada().esperado) DP.toast('Ojo: es más de lo que debería haber en caja', 'bad');
        S.update('turno', function (t) { t.movs = t.movs || []; t.movs.push({ ts: Date.now(), tipo: tipo, monto: +d.monto, motivo: d.motivo }); return t; }, {});
        DP.toast('Movimiento registrado', 'ok');
      });
  }
  $('.js-cash-in').addEventListener('click', function () { cashMov('entrada'); });
  $('.js-cash-out').addEventListener('click', function () { cashMov('salida'); });
  $('.js-corte').addEventListener('input', function (e) {
    if (e.target.dataset.den != null) {
      var sum = $$('[data-den]', $('.js-corte')).reduce(function (a, i) { return a + (+i.value || 0) * +i.dataset.den; }, 0);
      $('[name="contado"]', $('.js-corte')).value = r2(sum);
    }
    showDiff();
  });
  $('.js-corte').addEventListener('click', function (e) {
    if (!e.target.closest('.js-docorte')) return;
    var box = $('.js-corte'), inp = $('[name="contado"]', box);
    if (inp.value === '') { DP.toast('Primero escribe el efectivo contado', 'bad'); inp.focus(); return; }
    if (lines().length) { DP.toast('Hay una venta sin cobrar. Cóbrala o cancélala antes del corte.', 'bad'); return; }
    var c = cajaEsperada(), contado = +inp.value, f2 = +$('[name="fondo2"]', box).value || 0, t = S.get('turno', {});
    DP.confirm('Se cerrará el turno con ' + DP.money(contado) + ' contados (' + (contado === c.esperado ? 'cuadra' : 'diferencia de ' + DP.money(r2(contado - c.esperado))) + ') y se abrirá uno nuevo con fondo de ' + DP.money(f2) + '.', 'Hacer corte').then(function (ok) {
      if (!ok) return;
      var k = Object.assign({ id: 'k' + DP.uid(), inicio: t.inicio, fin: Date.now(), contado: contado, dif: r2(contado - c.esperado), cajero: aj().cajero }, c);
      S.update('cortes', function (l) { l.unshift(k); return l; }, []);
      S.set('turno', { id: 't' + DP.uid(), inicio: Date.now(), fondo: f2, movs: [] });
      DP.toast('Corte guardado. Nuevo turno abierto.', 'ok');
      printHTML(corteHTML(k));
    });
  });
  $('.js-cortes').addEventListener('click', function (e) { var b = e.target.closest('[data-kprint]'); if (b) printHTML(corteHTML(S.get('cortes', []).filter(function (k) { return k.id === b.dataset.kprint; })[0])); });

  /* =====================================================
     REPORTES
     ===================================================== */
  var per = 1, rLimit = 30;
  function renderReportes() {
    $$('.js-per button').forEach(function (b) { b.setAttribute('aria-selected', String(+b.dataset.p === per)); });
    var from = startOfDay(Date.now()) - (per - 1) * 864e5, all = ventas().filter(function (v) { return v.ts >= from; }), V = all.filter(function (v) { return v.est !== 'cancelada'; });
    var tot = V.reduce(function (a, v) { return a + v.t; }, 0), util = V.reduce(function (a, v) { return a + v.it.reduce(function (x, i) { return x + (i[3] - i[4]) * i[2]; }, 0); }, 0);
    DP.html($('.js-rkpi'), h`<div class="kpi"><div class="kpi__label">Ventas</div><div class="kpi__value num">${DP.money(tot)}</div></div>
      <div class="kpi"><div class="kpi__label">Ganancia estimada</div><div class="kpi__value num">${DP.money(util)}</div><div class="kpi__hint">${tot ? Math.round(util / tot * 100) : 0}% sobre ventas</div></div>
      <div class="kpi"><div class="kpi__label">Tickets</div><div class="kpi__value">${V.length}</div></div>
      <div class="kpi"><div class="kpi__label">Ticket promedio</div><div class="kpi__value num">${DP.money(V.length ? tot / V.length : 0)}</div></div>`);
    var cols = [], max = 1;
    if (per === 1) { $('.js-rchart-t').textContent = 'Ventas por hora'; for (var hr = 7; hr <= 21; hr++) { var s = V.filter(function (v) { return new Date(v.ts).getHours() === hr; }).reduce(function (a, v) { return a + v.t; }, 0); cols.push({ l: (hr % 12 || 12) + (hr < 12 ? 'a' : 'p'), v: s, t: hr + ':00' }); } }
    else { $('.js-rchart-t').textContent = 'Ventas por día'; for (var d = 0; d < per; d++) { var d0 = from + d * 864e5, dd = new Date(d0), s2 = V.filter(function (v) { return v.ts >= d0 && v.ts < d0 + 864e5; }).reduce(function (a, v) { return a + v.t; }, 0); cols.push({ l: per === 7 ? DIAS_C[dd.getDay()] : (d % 5 === 0 ? dd.getDate() : ''), v: s2, t: dd.getDate() + ' ' + MESES[dd.getMonth()] }); } }
    cols.forEach(function (c) { max = Math.max(max, c.v); });
    DP.html($('.js-rchart'), h`${cols.map(function (c) { return h`<div class="cols__c" title="${c.t}: ${DP.money(c.v)}"><div class="cols__b" style="height:${Math.round(c.v / max * 100)}%"></div><span>${c.l}</span></div>`; })}`);
    var top = {}, cat = {}, pay = {};
    V.forEach(function (v) { pay[v.m] = (pay[v.m] || 0) + v.t; v.it.forEach(function (i) { var k = top[i[1]] = top[i[1]] || { v: 0, q: 0, u: i[5] }; k.v += i[2] * i[3]; k.q += i[2]; var p = prod(i[0]), c = p ? p.cat : 'Otros'; cat[c] = (cat[c] || 0) + i[2] * i[3]; }); });
    function bars(map, fmt) { var arr = Object.keys(map).map(function (k) { return [k, map[k]]; }).sort(function (a, b) { return (b[1].v || b[1]) - (a[1].v || a[1]); }), mx = arr.length ? (arr[0][1].v || arr[0][1]) : 1; return h`${arr.slice(0, 8).map(function (x) { var val = x[1].v || x[1]; return h`<div class="bar"><span class="bar__name">${x[0]}</span><span class="bar__track"><span class="bar__fill" style="display:block;width:${Math.round(val / mx * 100)}%"></span></span><b class="num">${fmt(x[1])}</b></div>`; })}`; }
    DP.html($('.js-rtop'), V.length ? bars(top, function (x) { return fmtQ(r2(x.q), x.u); }) : h`<p class="muted">Sin ventas en este periodo.</p>`);
    DP.html($('.js-rcat'), bars(cat, function (x) { return DP.money(x); }));
    DP.html($('.js-rpay'), bars(pay, function (x) { return DP.money(x); }));
    var list = all.slice().sort(function (a, b) { return b.ts - a.ts; });
    DP.html($('.js-rtickets'), list.length ? h`${list.slice(0, rLimit).map(function (v) {
      return h`<tr class="${v.est === 'cancelada' ? 'is-cancel' : ''}"><td data-l="Folio"><b>${v.f}</b></td><td data-l="Fecha">${fmtDT(v.ts)}</td><td data-l="Artículos">${v.it.length} producto(s)</td><td data-l="Pago">${v.m}${v.est === 'cancelada' ? ' · cancelada' : ''}</td><td class="r num" data-l="Total"><b>${DP.money(v.t)}</b></td>
        <td><div class="acts"><button type="button" class="b b--sm" data-see="${v.id}">Ver</button>${v.est !== 'cancelada' ? h`<button type="button" class="b b--sm b--ghost b--bad" data-cancel="${v.id}">Cancelar</button>` : ''}</div></td></tr>`;
    })}` : h`<tr><td colspan="6"><div class="empty"><p>Sin tickets en este periodo.</p></div></td></tr>`);
    $('.js-rmore').hidden = list.length <= rLimit;
  }
  $('.js-per').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { per = +b.dataset.p; rLimit = 30; renderReportes(); } });
  $('.js-rmore').addEventListener('click', function () { rLimit += 30; renderReportes(); });
  $('.js-rtickets').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = ventas().filter(function (x) { return x.id === (b.dataset.see || b.dataset.cancel); })[0];
    if (b.dataset.see) showTicket(v);
    if (b.dataset.cancel) DP.confirm('¿Cancelar el ticket ' + v.f + ' por ' + DP.money(v.t) + '? Los productos regresan al inventario' + (v.m === 'Efectivo' ? ' y el dinero sale de la caja.' : '.'), 'Cancelar ticket').then(function (ok) {
      if (!ok) return;
      S.update('ventas', function (l) { l.forEach(function (x) { if (x.id === v.id) x.est = 'cancelada'; }); return l; }, []);
      S.update('productos', function (l) { l.forEach(function (p) { v.it.forEach(function (i) { if (i[0] === p.id) p.stock = r2(p.stock + i[2]); }); }); return l; }, []);
      if (v.cli) S.update('fiado', function (l) { l.forEach(function (c) { if (c.id === v.cli) c.movs.push({ ts: Date.now(), tipo: 'abono', monto: v.t, nota: 'Cancelación del ticket ' + v.f, cancel: true }); }); return l; }, []);
      if (v.m === 'Efectivo' && v.ts < S.get('turno', {}).inicio) S.update('turno', function (t) { t.movs.push({ ts: Date.now(), tipo: 'salida', monto: v.t, motivo: 'Devolución del ticket ' + v.f }); return t; }, {});
      DP.toast('Ticket ' + v.f + ' cancelado');
    });
  });
  $('.js-rcsv').addEventListener('click', function () {
    var from = startOfDay(Date.now()) - (per - 1) * 864e5;
    DP.csv('ventas-abarrotes-lupita.csv', [['Folio', 'Fecha', 'Hora', 'Productos', 'Forma de pago', 'Total', 'Estado']].concat(ventas().filter(function (v) { return v.ts >= from; }).map(function (v) { return [v.f, DP.dayKey(v.ts), DP.time(v.ts), v.it.map(function (i) { return fmtQ(i[2], i[5]) + ' ' + i[1]; }).join('; '), v.m, v.t, v.est]; })));
  });

  /* =====================================================
     FIADO
     ===================================================== */
  function renderFiado() {
    var F = S.get('fiado', []), tot = F.reduce(function (a, c) { return a + saldo(c); }, 0);
    $('.js-fsub').textContent = F.length + ' clientes · te deben ' + DP.money(tot);
    DP.html($('.js-flist'), F.length ? h`${F.slice().sort(function (a, b) { return saldo(b) - saldo(a); }).map(function (c) {
      var s = saldo(c), pct = Math.min(100, Math.round(s / (c.limite || 1) * 100)), last = c.movs[c.movs.length - 1];
      var msg = 'Hola ' + c.n.split(' ')[0] + ', le saluda ' + aj().nombre + '. Le compartimos que su cuenta va en ' + DP.money(s) + '. Puede pasar a abonar cuando guste. ¡Gracias por su confianza!';
      return h`<div class="card fcard"><div class="row row--between"><h3>${c.n}</h3>${s <= 0 ? h`<span class="badge badge--ok">Al corriente</span>` : ''}</div>
        <span class="saldo num ${pct >= 80 ? 'hi' : ''}">${DP.money(s)}</span>
        <div class="meter" role="img" aria-label="Usa ${pct}% de su límite"><i class="${pct >= 80 ? 'hi' : ''}" style="width:${pct}%"></i></div>
        <span class="small muted">Límite ${DP.money(c.limite)}${last ? ' · último movimiento ' + fmtDT(last.ts) : ''}</span>
        <div class="row" style="margin-top:6px"><button type="button" class="b b--sm b--pri" data-abono="${c.id}" ${s > 0 ? '' : 'disabled'}>Abonar</button><button type="button" class="b b--sm" data-hist="${c.id}">Movimientos</button>${s > 0 ? h`<a class="b b--sm b--wa" target="_blank" rel="noopener" href="${DP.wa('52' + digits(c.tel), msg)}" aria-label="Recordar saldo a ${c.n} por WhatsApp">${DP.icon('wa')}</a>` : ''}<button type="button" class="b b--sm b--ghost b--icon" data-fedit="${c.id}" aria-label="Editar ${c.n}">${DP.icon('edit')}</button></div></div>`;
    })}` : h`<div class="empty">${DP.icon('users')}<p>No hay clientes con fiado.</p></div>`);
  }
  function fCli(id) { return S.get('fiado', []).filter(function (c) { return c.id === id; })[0]; }
  $('.js-flist').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.abono) {
      var c = fCli(b.dataset.abono), s = saldo(c);
      DP.modal({ title: 'Abono de ' + c.n, body: h`<p>Debe <b>${DP.money(s)}</b>.</p><label class="field"><span>Monto del abono (efectivo)</span><input class="in" name="m" type="number" min="0" step="0.5" inputmode="decimal"></label><div class="bills" style="grid-template-columns:repeat(3,1fr)">${[100, 200].map(function (x) { return h`<button type="button" data-v="${x}">$${x}</button>`; })}<button type="button" data-v="${s}">Todo</button></div>`,
        onOpen: function (bd) { bd.addEventListener('click', function (ev) { var x = ev.target.closest('[data-v]'); if (x) $('[name="m"]', bd).value = x.dataset.v; }); },
        actions: [{ label: 'Cancelar', value: null }, { label: 'Registrar abono', kind: 'pri', value: function (bd) { var m = +$('[name="m"]', bd).value; if (!(m > 0)) { DP.toast('Escribe el monto', 'bad'); return false; } if (m > s + .001) { DP.toast('Es más de lo que debe', 'bad'); return false; } return m; } }] })
        .then(function (m) { if (!m) return; S.update('fiado', function (l) { l.forEach(function (x) { if (x.id === c.id) x.movs.push({ ts: Date.now(), tipo: 'abono', monto: m, nota: 'Abono en efectivo' }); }); return l; }, []); DP.toast('Abono registrado: entra a la caja', 'ok'); });
    }
    if (b.dataset.hist) {
      var k = fCli(b.dataset.hist), run = 0, rows = k.movs.slice().sort(function (a, x) { return a.ts - x.ts; }).map(function (m) { run += m.tipo === 'cargo' ? m.monto : -m.monto; return { m: m, s: r2(run) }; }).reverse();
      DP.modal({ title: k.n, body: h`<ul class="plain">${rows.map(function (r) { return h`<li><span>${fmtDT(r.m.ts)}<br><span class="small muted">${r.m.tipo === 'cargo' ? 'Compra, ticket ' + r.m.folio : r.m.nota}</span></span><span class="num" style="text-align:right">${r.m.tipo === 'cargo' ? '+' : '−'} ${DP.money(r.m.monto)}<br><span class="small muted">saldo ${DP.money(r.s)}</span></span></li>`; })}</ul>` });
    }
    if (b.dataset.fedit) fForm(fCli(b.dataset.fedit));
  });
  function fForm(c) {
    var isNew = !c; c = c || { n: '', tel: '', limite: 500, movs: [] };
    var acts = [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (b) { var d = DP.formData(b); if (d.n.length < 2) { DP.toast('Escribe el nombre', 'bad'); return false; } if (digits(d.tel).length && digits(d.tel).length !== 10) { DP.toast('El WhatsApp debe tener 10 dígitos', 'bad'); return false; } return d; } }];
    if (!isNew) acts.unshift({ label: 'Borrar', kind: 'bad', value: 'del' });
    DP.modal({ title: isNew ? 'Nuevo cliente de fiado' : 'Editar cliente', body: h`<label class="field"><span>Nombre</span><input class="in" name="n" value="${c.n}"></label><label class="field"><span>WhatsApp (10 dígitos)</span><input class="in" name="tel" type="tel" inputmode="numeric" value="${c.tel}"></label><label class="field"><span>Límite de crédito</span><input class="in" name="limite" type="number" min="0" step="50" value="${c.limite}"></label>`, actions: acts })
      .then(function (d) {
        if (!d) return;
        if (d === 'del') { if (saldo(c) > 0) { DP.toast('No se puede borrar: todavía debe ' + DP.money(saldo(c)), 'bad'); return; } S.update('fiado', function (l) { return l.filter(function (x) { return x.id !== c.id; }); }, []); DP.toast('Cliente borrado'); return; }
        if (isNew) S.update('fiado', function (l) { l.push({ id: 'f' + DP.uid(), n: d.n, tel: digits(d.tel), limite: +d.limite || 0, movs: [] }); return l; }, []);
        else S.update('fiado', function (l) { l.forEach(function (x) { if (x.id === c.id) { x.n = d.n; x.tel = digits(d.tel); x.limite = +d.limite || 0; } }); return l; }, []);
        DP.toast('Cliente guardado', 'ok');
      });
  }
  $('.js-fnew').addEventListener('click', function () { fForm(null); });

  /* =====================================================
     AJUSTES Y RESPALDO
     ===================================================== */
  function renderAjustes() {
    var a = aj();
    DP.html($('.js-ajform'), h`<label class="field"><span>Nombre de la tienda</span><input class="in" name="nombre" value="${a.nombre}"></label>
      <label class="field"><span>Dirección (sale en el ticket)</span><input class="in" name="direccion" value="${a.direccion}"></label>
      <div class="two-b"><label class="field"><span>Teléfono</span><input class="in" name="tel" value="${a.tel}"></label><label class="field"><span>RFC (opcional)</span><input class="in" name="rfc" value="${a.rfc}"></label></div>
      <label class="field"><span>Mensaje al pie del ticket</span><input class="in" name="pie" value="${a.pie}"></label>
      <div class="two-b"><label class="field"><span>Fondo de caja</span><input class="in" name="fondo" type="number" min="0" step="50" value="${a.fondo}"></label><label class="field"><span>Cajero en turno</span><input class="in" name="cajero" value="${a.cajero}"></label></div>
      <button type="submit" class="b b--pri">Guardar ajustes</button>`);
  }
  $('.js-ajform').addEventListener('submit', function (e) {
    e.preventDefault(); var d = DP.formData(e.target);
    if (!d.nombre) { DP.toast('Escribe el nombre de la tienda', 'bad'); return; }
    S.set('ajustes', Object.assign({}, aj(), d, { fondo: +d.fondo || 0 })); DP.toast('Ajustes guardados', 'ok');
  });
  var KEYS = ['productos', 'proveedores', 'ventas', 'folio', 'compras', 'turno', 'cortes', 'fiado', 'ajustes', 'apartados', 'ajustesInv'];
  $('.js-backup').addEventListener('click', function () {
    var o = { app: 'punto-de-venta', fecha: new Date().toISOString() }; KEYS.forEach(function (k) { o[k] = S.get(k); });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' }));
    a.download = 'respaldo-abarrotes-' + DP.dayKey() + '.json'; document.body.appendChild(a); a.click(); a.remove();
  });
  $('.js-restore').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return;
    f.text().then(function (txt) {
      var o = JSON.parse(txt); if (o.app !== 'punto-de-venta') throw new Error('archivo');
      return DP.confirm('Se reemplazará toda la información por la del respaldo del ' + DP.date(o.fecha) + '.', 'Cargar respaldo').then(function (ok) { if (ok) { KEYS.forEach(function (k) { if (o[k] !== undefined) S.set(k, o[k]); }); DP.toast('Respaldo cargado', 'ok'); } });
    }).catch(function () { DP.toast('Ese archivo no es un respaldo válido', 'bad'); }).then(function () { e.target.value = ''; });
  });

  /* =====================================================
     NAVEGACIÓN, ATAJOS, SINCRONÍA
     ===================================================== */
  var view = 'venta';
  var RENDER = { venta: renderVenta, inventario: renderInv, compras: renderCompras, corte: renderCorte, reportes: renderReportes, fiado: renderFiado, ajustes: renderAjustes };
  function renderChrome() {
    var a = aj(), low = lowList().length, t = S.get('turno', {});
    $$('.js-name').forEach(function (el) { el.textContent = a.nombre; });
    document.title = a.nombre + ' · Punto de venta | Demo DigiPyme';
    var n = $('.js-low'); n.hidden = !low; n.textContent = low; n.setAttribute('aria-label', low + ' productos por surtir');
    $('.js-cajero').textContent = a.cajero;
    $('.js-st-turno').textContent = 'Turno desde ' + DP.time(t.inicio);
  }
  function clock() { var d = new Date(); $('.js-clock').textContent = DP.date(d, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + DP.time(d); }
  function net() { var el = $('.js-net'), on = navigator.onLine; el.textContent = on ? '● En línea' : '● Sin internet · todo se guarda en esta computadora'; el.classList.toggle('off', !on); }
  window.addEventListener('online', net); window.addEventListener('offline', net);
  var pend = false;
  S.on('*', function () {
    if (pend) return; pend = true;
    requestAnimationFrame(function () {
      pend = false; renderChrome();
      if (view === 'ajustes' && document.activeElement && document.activeElement.closest('.js-ajform')) return;
      if (view === 'corte' && document.activeElement && document.activeElement.closest('.js-corte')) return;
      RENDER[view]();
    });
  });

  var FK = { F1: 'venta', F3: 'inventario', F4: 'compras', F5: 'corte', F6: 'reportes', F7: 'fiado', F8: 'ajustes' };
  function help() {
    DP.modal({ title: 'Atajos de teclado', body: h`<dl class="keys">
      <dt><kbd>F1</kbd></dt><dd>Venta</dd><dt><kbd>F2</kbd></dt><dd>Buscar o escanear producto</dd><dt><kbd>F3</kbd>–<kbd>F8</kbd></dt><dd>Inventario, Compras, Caja, Reportes, Fiado, Ajustes</dd>
      <dt><kbd>F9</kbd></dt><dd>Cobrar (o <kbd>Enter</kbd> con el buscador vacío)</dd><dt><kbd>F10</kbd></dt><dd>Cancelar la venta</dd><dt><kbd>F12</kbd></dt><dd>Reimprimir el último ticket</dd>
      <dt><kbd>3*código</kbd></dt><dd>Agrega 3 piezas de un jalón</dd><dt><kbd>+</kbd> / <kbd>−</kbd></dt><dd>Sube o baja la cantidad del último producto</dd><dt><kbd>↑</kbd> <kbd>↓</kbd></dt><dd>Moverse en los resultados</dd><dt><kbd>Esc</kbd></dt><dd>Cerrar ventana o búsqueda</dd></dl>` });
  }
  $('.js-help').addEventListener('click', help);
  document.addEventListener('keydown', function (e) {
    if (document.querySelector('dialog[open]')) return;
    var k = e.key;
    if (FK[k]) { e.preventDefault(); location.hash = '#' + FK[k]; return; }
    if (k === 'F2') { e.preventDefault(); if (view !== 'venta') { location.hash = '#venta'; setTimeout(function () { scan.focus(); }, 30); } else { scan.focus(); scan.select(); } return; }
    if (k === 'F9') { e.preventDefault(); if (view !== 'venta') location.hash = '#venta'; openPay(); return; }
    if (k === 'F10') { e.preventDefault(); clearSale(); return; }
    if (k === 'F12') { e.preventDefault(); var v = ventas()[ventas().length - 1]; if (v) showTicket(v); return; }
    if (k === '?' && !isTyping(e)) { e.preventDefault(); help(); return; }
    // un lector de código de barras "teclea" números: si no hay campo enfocado, mándalos al buscador
    if (view === 'venta' && !isTyping(e) && /^[0-9a-zA-Z*]$/.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) { scan.focus(); }
  });

  DP.demoBar({ store: S, label: 'Programa de escritorio de demostración', back: '../../#demos', onReset: function () { lastAdded = null; RENDER[view](); renderChrome(); } });
  DP.router({ home: 'venta', onChange: function (v) {
    view = v;
    $$('.side a').forEach(function (a) { if (a.getAttribute('href') === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    renderChrome(); RENDER[v]();
    var pane = $('.js-pane'); pane.scrollTop = 0;
    if (v === 'venta' && window.matchMedia('(min-width: 1000px)').matches) setTimeout(function () { scan.focus(); }, 30);
  } });
  clock(); setInterval(clock, 30e3); net();

  /* instalar (PWA de escritorio) y funcionar sin internet */
  var installEvt = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; $('.js-install').hidden = false; });
  $('.js-install').addEventListener('click', function () { if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.then(function () { installEvt = null; $('.js-install').hidden = true; }); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
})();
