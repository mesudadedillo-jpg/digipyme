/* Diseñador de menús · ejemplo del servicio de diseño de menús */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$;
  var TPLS = [{ id: 'noche', n: 'Noche' }, { id: 'pizarra', n: 'Pizarra' }, { id: 'fresco', n: 'Fresco' }, { id: 'mexicano', n: 'Mexicano' }];
  var it = function (n, p, d) { return { id: DP.uid(), nombre: n, precio: p, desc: d || '' }; };

  var S = DP.store('menus', function (s) {
    s.set('menu', {
      negocio: 'La Cocina de Doña Mary', eslogan: 'Comida casera desde 1998', pie: 'Pregunta por el guisado del día · Aceptamos tarjeta',
      whatsapp: '527750000000', plantilla: 'noche', dos: true, qr: true,
      secciones: [
        { id: DP.uid(), nombre: 'Tacos', items: [it('Pastor', 18, 'Con piña y cilantro'), it('Suadero', 20), it('Campechano', 22), it('Orden de 5', 85)] },
        { id: DP.uid(), nombre: 'Antojitos', items: [it('Gringa', 45, 'Harina, pastor y queso'), it('Quesadilla', 35), it('Sope', 30), it('Pambazo', 42)] },
        { id: DP.uid(), nombre: 'Platos fuertes', items: [it('Enchiladas verdes', 95, 'Tres piezas con pollo'), it('Pozole rojo', 110, 'Con tostadas'), it('Milanesa con papas', 115)] },
        { id: DP.uid(), nombre: 'Bebidas', items: [it('Agua de jamaica', 25), it('Horchata', 25), it('Café de olla', 20), it('Refresco', 28)] },
        { id: DP.uid(), nombre: 'Postres', items: [it('Flan napolitano', 35), it('Arroz con leche', 30)] }
      ]
    });
  });
  var M = function () { return S.get('menu'); };
  function save(fn) { var m = M(); fn(m); S.set('menu', m); }

  /* ---------- editor ---------- */
  function renderEditor() {
    var m = M();
    DP.html($('.js-tpls'), h`${TPLS.map(function (t) { return h`<div class="col"><input type="radio" class="btn-check" name="tpl" id="${'tpl-' + t.id}" value="${t.id}" data-tplr ${DP.raw(m.plantilla === t.id ? 'checked' : '')}><label class="${'tpl-card tpl--' + t.id}" for="${'tpl-' + t.id}"><i></i><span>${t.n}</span></label></div>`; })}`);
    $('.js-cols').checked = !!m.dos; $('.js-qr').checked = !!m.qr;
    $$('[data-k]').forEach(function (el) { if (document.activeElement !== el) el.value = m[el.dataset.k] || ''; });
    DP.html($('.js-secs'), h`${m.secciones.map(function (s, si) {
      return h`<div class="card sec-card" data-sec="${s.id}">
        <div class="card-header"><input class="form-control" data-sname value="${s.nombre}" aria-label="Nombre de la sección">
          <button type="button" class="btn btn-sm btn-outline-secondary" data-up="${s.id}" aria-label="Subir sección" ${DP.raw(si === 0 ? 'disabled' : '')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 15l6-6 6 6"/></svg></button>
          <button type="button" class="btn btn-sm btn-outline-danger" data-delsec="${s.id}" aria-label="${'Eliminar sección ' + s.nombre}">${DP.icon('trash')}</button></div>
        <div class="card-body py-1 px-2">${s.items.map(function (x) {
          return h`<div class="item-ed" data-item="${x.id}"><input class="form-control" data-f="nombre" value="${x.nombre}" aria-label="Platillo">
            <div class="input-group"><span class="input-group-text">$</span><input class="form-control num" data-f="precio" type="number" min="0" step="0.5" value="${x.precio}" aria-label="${'Precio de ' + x.nombre}"></div>
            <button type="button" class="btn btn-sm btn-outline-danger" data-delitem="${x.id}" aria-label="${'Quitar ' + x.nombre}">${DP.icon('x')}</button>
            <input class="form-control in--desc" data-f="desc" value="${x.desc}" placeholder="Descripción (opcional)" aria-label="${'Descripción de ' + x.nombre}"></div>`;
        })}
        <button type="button" class="btn btn-sm btn-link text-decoration-none px-0" data-additem="${s.id}">+ Platillo</button></div></div>`;
    })}`);
  }

  /* ---------- vista previa ---------- */
  var qrCache = {};
  function renderSheet() {
    var m = M(), sheet = $('.js-sheet');
    sheet.className = 'sheet js-sheet t-' + m.plantilla + (sheet.classList.contains('is-swap') ? ' is-swap' : '');
    var waLink = DP.wa(m.whatsapp || '', 'Hola, vi su menú y quiero hacer un pedido.');
    DP.html(sheet, h`<div class="m"><header class="m__head"><h2 class="m__name">${m.negocio || 'Tu negocio'}</h2>${m.eslogan ? h`<p class="m__slogan">${m.eslogan}</p>` : ''}</header>
      <div class="m__body ${m.dos ? 'is-2' : ''}">${m.secciones.map(function (s) {
        return h`<section class="m__sec"><h3>${s.nombre}</h3>${s.items.filter(function (x) { return x.nombre; }).map(function (x) {
          return h`<div class="m__item"><div class="m__line"><b>${x.nombre}</b><span class="dots"></span><span class="p">${x.precio === '' ? '' : '$' + (+x.precio % 1 ? (+x.precio).toFixed(2) : +x.precio)}</span></div>${x.desc ? h`<p class="m__desc">${x.desc}</p>` : ''}</div>`;
        })}</section>`;
      })}</div>
      <footer class="m__foot"><span>${m.pie || ''}</span>${m.qr ? h`<span class="m__qr js-mqr" role="img" aria-label="Código QR para pedir por WhatsApp"></span>` : ''}</footer></div>`);
    if (m.qr) {
      var put = function (svg) { var el = $('.js-mqr'); if (el) el.innerHTML = svg; };
      if (qrCache[waLink]) put(qrCache[waLink]); else DP.qr(waLink, 96).then(function (svg) { qrCache[waLink] = svg; put(svg); });
    }
    fit();
  }
  function fit() {
    var box = $('.js-fit'), sheet = $('.js-sheet'); if (!box.clientWidth) return;
    var k = Math.min(1, box.clientWidth / 816);
    sheet.style.transform = 'scale(' + k + ')'; box.style.height = (1056 * k) + 'px';
  }
  new ResizeObserver(fit).observe($('.js-fit'));

  /* ---------- eventos ---------- */
  var pending = false;
  function soon() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; renderSheet(); }); }
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.dataset.k) { save(function (m) { m[t.dataset.k] = t.value; }); return soon(); }
    var secEl = t.closest('[data-sec]'); if (!secEl) return;
    var sid = secEl.dataset.sec;
    if (t.hasAttribute('data-sname')) save(function (m) { m.secciones.forEach(function (s) { if (s.id === sid) s.nombre = t.value; }); });
    else if (t.dataset.f) {
      var iid = t.closest('[data-item]').dataset.item;
      save(function (m) { m.secciones.forEach(function (s) { s.items.forEach(function (x) { if (x.id === iid) x[t.dataset.f] = t.dataset.f === 'precio' ? (t.value === '' ? '' : +t.value) : t.value; }); }); });
    }
    soon();
  });
  document.addEventListener('change', function (e) {
    if (e.target.classList.contains('js-cols')) { save(function (m) { m.dos = e.target.checked; }); renderSheet(); }
    if (e.target.classList.contains('js-qr')) { save(function (m) { m.qr = e.target.checked; }); renderSheet(); }
    if (e.target.hasAttribute('data-tplr')) { save(function (m) { m.plantilla = e.target.value; }); renderSheet(); var sh = $('.js-sheet'); sh.classList.remove('is-swap'); void sh.offsetWidth; sh.classList.add('is-swap'); }
  });
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-additem]'))) {
      var sid = t.dataset.additem, nid = DP.uid();
      save(function (m) { m.secciones.forEach(function (s) { if (s.id === sid) s.items.push({ id: nid, nombre: '', precio: '', desc: '' }); }); });
      renderEditor(); renderSheet(); var f = $('[data-item="' + nid + '"] input'); if (f) f.focus();
    }
    else if ((t = e.target.closest('[data-delitem]'))) { var iid = t.dataset.delitem; save(function (m) { m.secciones.forEach(function (s) { s.items = s.items.filter(function (x) { return x.id !== iid; }); }); }); renderEditor(); renderSheet(); }
    else if ((t = e.target.closest('[data-delsec]'))) {
      var did = t.dataset.delsec;
      DP.confirm('¿Eliminar esta sección y sus platillos?', 'Eliminar').then(function (ok) { if (ok) { save(function (m) { m.secciones = m.secciones.filter(function (s) { return s.id !== did; }); }); renderEditor(); renderSheet(); } });
    }
    else if ((t = e.target.closest('[data-up]'))) {
      var uid = t.dataset.up;
      save(function (m) { var i = m.secciones.findIndex(function (s) { return s.id === uid; }); if (i > 0) { var x = m.secciones.splice(i, 1)[0]; m.secciones.splice(i - 1, 0, x); } });
      renderEditor(); renderSheet();
    }
    else if (e.target.closest('.js-add-sec')) {
      var ns = DP.uid(); save(function (m) { m.secciones.push({ id: ns, nombre: 'Nueva sección', items: [{ id: DP.uid(), nombre: '', precio: '', desc: '' }] }); });
      renderEditor(); renderSheet(); var fs = $('[data-sec="' + ns + '"] [data-sname]'); if (fs) { fs.focus(); fs.select(); }
    }
    else if ((t = e.target.closest('.mob-tabs [data-pane]'))) {
      $$('.mob-tabs button').forEach(function (b) { b.setAttribute('aria-selected', String(b === t)); b.classList.toggle('active', b === t); });
      $('.studio').dataset.pane = t.dataset.pane; fit(); window.scrollTo(0, 0);
    }
    else if (e.target.closest('.js-print')) { window.print(); }
    else if (e.target.closest('.js-wa-share')) {
      var m = M();
      var txt = '*' + m.negocio + '*\n' + (m.eslogan ? m.eslogan + '\n' : '') + m.secciones.map(function (s) {
        return '\n*' + s.nombre + '*\n' + s.items.filter(function (x) { return x.nombre; }).map(function (x) { return '• ' + x.nombre + (x.precio !== '' ? ' — $' + x.precio : ''); }).join('\n');
      }).join('\n') + (m.pie ? '\n\n' + m.pie : '');
      window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    }
  });
  S.on('menu', function () { /* cambios desde otra pestaña */ if (!document.activeElement || !document.activeElement.closest('.editor')) { renderEditor(); renderSheet(); } });

  DP.demoBar({ label: 'Diseño de menús de ejemplo', store: S, back: '../../#demos', onReset: function () { renderEditor(); renderSheet(); } });
  renderEditor(); renderSheet();
  document.body.classList.remove('boot');
})();
