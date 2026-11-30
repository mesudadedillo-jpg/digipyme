/* Blade & Co · página web de negocio (ejemplo funcional) */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$;
  var WA = '527750000000';

  var SERVICIOS = [
    { id: 'corte', n: 'Corte clásico', d: 'Tijera y máquina, lavado incluido', p: 150, m: 40 },
    { id: 'fade', n: 'Fade / degradado', d: 'Degradado a la piel o bajo', p: 180, m: 45 },
    { id: 'barba', n: 'Barba con toalla caliente', d: 'Perfilado, aceite y bálsamo', p: 120, m: 30 },
    { id: 'navaja', n: 'Afeitado a navaja', d: 'Ritual completo con espuma caliente', p: 140, m: 35 },
    { id: 'combo', n: 'Corte + barba', d: 'El favorito de la casa', p: 260, m: 70 },
    { id: 'nino', n: 'Corte infantil', d: 'Menores de 12 años', p: 110, m: 30 },
    { id: 'cejas', n: 'Diseño de cejas', d: 'Con navaja', p: 60, m: 10 },
    { id: 'mascarilla', n: 'Mascarilla negra', d: 'Limpieza de puntos negros', p: 90, m: 20 }
  ];
  var BARBEROS = [
    { n: 'Toño Ramírez', c: '#c99a52', d: 'El rey del fade. Le encantan los diseños con navaja.', t: ['Fades', 'Diseños', 'Cejas'] },
    { n: 'Memo Hernández', c: '#d9c4a0', d: 'Escuela clásica: tijera, navaja y toalla caliente.', t: ['Clásicos', 'Afeitado', 'Barba'] },
    { n: 'Rafa Ortiz', c: '#a3302a', fg: '#fff', d: 'Paciencia de sobra para los más pequeños.', t: ['Infantil', 'Barba', 'Mascarilla'] }
  ];
  // 0 = domingo
  var HORARIO = { 0: [10, 15], 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 21], 6: [9, 19] };
  var DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  var fmtH = function (x) { var hh = Math.floor(x), ap = hh >= 12 ? 'pm' : 'am'; return ((hh % 12) || 12) + ':00 ' + ap; };

  /* enlaces de WhatsApp */
  $$('.js-wa').forEach(function (a) { a.href = DP.wa(WA, a.dataset.msg); a.target = '_blank'; a.rel = 'noopener'; });

  /* menú móvil */
  var burger = $('.nav__burger'), links = $('#nav-links');
  burger.addEventListener('click', function () { var o = links.classList.toggle('is-open'); burger.setAttribute('aria-expanded', String(o)); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) { links.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); } });

  /* abierto ahora */
  function status() {
    var now = new Date(), d = now.getDay(), hr = now.getHours() + now.getMinutes() / 60, r = HORARIO[d];
    var el = $('.js-status'), txt;
    if (r && hr >= r[0] && hr < r[1]) { el.className = 'status js-status is-open'; txt = 'Abierto ahora · cierra a las ' + fmtH(r[1]); }
    else {
      el.className = 'status js-status is-closed';
      var nd = d, nr = r, k = 0;
      if (!(r && hr < r[0])) { do { nd = (nd + 1) % 7; nr = HORARIO[nd]; k++; } while (!nr && k < 7); }
      txt = 'Cerrado · abrimos ' + (nd === d ? 'hoy' : k === 1 ? 'mañana' : 'el ' + DIAS[nd].toLowerCase()) + ' a las ' + fmtH(nr[0]);
    }
    $('.js-status-txt').textContent = txt;
  }
  status(); setInterval(status, 60e3);

  /* horario */
  var today = new Date().getDay();
  DP.html($('.js-hours'), h`${[1, 2, 3, 4, 5, 6, 0].map(function (d) {
    var r = HORARIO[d];
    return h`<tr class="${d === today ? 'is-today' : ''}"><td>${DIAS[d]}${d === today ? ' (hoy)' : ''}</td><td>${r ? fmtH(r[0]) + ' – ' + fmtH(r[1]) : 'Cerrado'}</td></tr>`;
  })}`);

  /* servicios y cotizador de visita */
  DP.html($('.js-services'), h`${SERVICIOS.map(function (s) {
    return h`<li class="svc"><label><input type="checkbox" value="${s.id}"><b>${s.n}</b><span class="price num">${DP.money(s.p).replace('.00', '')}</span><small>${s.d} · ${s.m} min</small></label></li>`;
  })}`);
  DP.html($('.js-barber'), h`<option value="">Cualquiera disponible</option>${BARBEROS.map(function (b) { return h`<option>${b.n}</option>`; })}`);
  var days = []; for (var i = 0; i < 7; i++) { var dt = new Date(); dt.setDate(dt.getDate() + i); if (HORARIO[dt.getDay()]) days.push(dt); }
  DP.html($('.js-day'), h`${days.map(function (dt, i) {
    var lbl = i === 0 && dt.toDateString() === new Date().toDateString() ? 'Hoy' : DP.date(dt, { weekday: 'long', day: 'numeric', month: 'short' });
    return h`<option>${lbl.charAt(0).toUpperCase() + lbl.slice(1)}</option>`;
  })}`);
  function calc() {
    var sel = SERVICIOS.filter(function (s) { return $('.js-services input[value="' + s.id + '"]').checked; });
    var total = sel.reduce(function (a, s) { return a + s.p; }, 0), mins = sel.reduce(function (a, s) { return a + s.m; }, 0);
    DP.html($('.js-sel'), sel.length ? h`<ul>${sel.map(function (s) { return h`<li><span>${s.n}</span><span class="num">${DP.money(s.p)}</span></li>`; })}</ul>` : h`<p class="muted">Aún no eliges servicios.</p>`);
    $('.js-total').textContent = DP.money(total);
    $('.js-dur').textContent = 'Duración aproximada: ' + (mins >= 60 ? Math.floor(mins / 60) + ' h ' + (mins % 60 ? mins % 60 + ' min' : '') : mins + ' min');
    $('.js-send').disabled = !sel.length;
    $('.js-app').href = '../barberia/#reservar' + (sel.length ? '/' + sel.map(function (s) { return s.id; }).join('+') : '');
    return { sel: sel, total: total, mins: mins };
  }
  $('.js-services').addEventListener('change', calc);
  $('.js-send').addEventListener('click', function () {
    var c = calc(); if (!c.sel.length) return;
    var b = $('.js-barber').value || 'cualquier barbero';
    var msg = 'Hola, quiero apartar una cita en Blade & Co.\n' + c.sel.map(function (s) { return '• ' + s.n; }).join('\n') +
      '\nDía: ' + $('.js-day').value + '\nCon: ' + b + '\nTotal aprox.: ' + DP.money(c.total) + ' (' + c.mins + ' min)';
    window.open(DP.wa(WA, msg), '_blank', 'noopener');
  });
  calc();

  /* equipo */
  DP.html($('.js-team'), h`${BARBEROS.map(function (b) {
    var ini = b.n.split(' ').map(function (x) { return x[0]; }).join('');
    return h`<article class="member"><div class="member__face" style="background:${b.c};color:${b.fg || '#16130f'}">${ini}</div><h3>${b.n}</h3><p>${b.d}</p><div class="tags">${b.t.map(function (t) { return h`<span>${t}</span>`; })}</div></article>`;
  })}`);

  /* galería (ilustraciones generadas) */
  var STY = [
    { t: 'Fade alto con línea', bg: '#2a241c', hair: '#16130f', fade: true, line: true },
    { t: 'Clásico con raya', bg: '#d9c4a0', hair: '#3a2a1d', part: true },
    { t: 'Barba completa perfilada', bg: '#a3302a', hair: '#2a1d14', beard: true },
    { t: 'Texturizado', bg: '#c99a52', hair: '#3a2a1d', curls: true },
    { t: 'Buzz cut', bg: '#5a3f2a', hair: '#1c1510', buzz: true },
    { t: 'Pompadour', bg: '#e9dcc2', hair: '#2a1d14', pomp: true },
    { t: 'Fade con barba', bg: '#1f4e8c', hair: '#16130f', fade: true, beard: true }
  ];
  function art(s) {
    var hair = '';
    if (s.buzz) hair = '<path d="M62 92c0-34 22-52 48-52s48 18 48 52" fill="' + s.hair + '" opacity=".75"/>';
    else if (s.pomp) hair = '<path d="M58 96c-4-44 20-70 58-68 34 2 50 24 46 64-8-18-24-26-52-26-24 0-40 10-52 30z" fill="' + s.hair + '"/>';
    else if (s.curls) hair = [70, 88, 106, 124, 142].map(function (x, i) { return '<circle cx="' + x + '" cy="' + (52 + (i % 2) * 8) + '" r="16" fill="' + s.hair + '"/>'; }).join('') + '<path d="M60 92c0-30 20-44 50-44s50 14 50 44" fill="' + s.hair + '"/>';
    else hair = '<path d="M60 96c-2-40 20-58 50-58s52 18 50 58c-10-14-28-22-50-22s-40 8-50 22z" fill="' + s.hair + '"/>';
    var extra = '';
    if (s.fade) extra += '<path d="M60 96c-1 10 0 18 3 24 4-14 6-22 8-28zM160 96c1 10 0 18-3 24-4-14-6-22-8-28z" fill="' + s.hair + '" opacity=".45"/>';
    if (s.line) extra += '<path d="M70 92q40-12 80 0" stroke="#e9dcc2" stroke-width="2" fill="none"/>';
    if (s.part) extra += '<path d="M92 44l-6 34" stroke="#d9c4a0" stroke-width="3"/>';
    if (s.beard) extra += '<path d="M66 120c4 44 22 66 44 66s40-22 44-66c-10 12-24 18-44 18s-34-6-44-18z" fill="' + s.hair + '"/>';
    return DP.raw('<svg viewBox="0 0 220 275" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + DP.esc(s.t) + '"><defs><linearGradient id="f' + s.t.length + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s.hair + '"/><stop offset="1" stop-color="#e2b98f" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="220" height="275" fill="' + s.bg + '"/><rect x="88" y="168" width="44" height="50" fill="#d9a77a"/><path d="M30 275c8-50 40-70 80-70s72 20 80 70z" fill="#efe6d6"/>' +
      '<ellipse cx="110" cy="110" rx="50" ry="64" fill="#e2b98f"/>' + hair + extra +
      '<rect x="0" y="241" width="220" height="34" fill="rgba(0,0,0,.45)"/><text x="12" y="263" font-family="Georgia,serif" font-size="14" fill="#fff">' + DP.esc(s.t) + '</text></svg>');
  }
  DP.html($('.js-gallery'), h`${STY.map(function (s, i) { return h`<button type="button" data-i="${i}" aria-label="Ver foto: ${s.t}">${art(s)}</button>`; })}`);
  $('.js-gallery').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var s = STY[+b.dataset.i];
    var box = document.createElement('div'); box.className = 'lightbox'; DP.html(box, art(s));
    DP.modal({ title: s.t, body: box, actions: [{ label: 'Lo quiero', kind: 'pri', value: function () { window.open(DP.wa(WA, 'Hola, me gustó el estilo "' + s.t + '" de su galería. ¿Me lo pueden hacer?'), '_blank', 'noopener'); return true; } }] });
  });

  DP.demoBar({ label: 'Página web de ejemplo', back: '../../#demos' });
})();
