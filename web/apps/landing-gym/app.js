/* Gym Titán · landing page con registro y panel de prospectos */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$;
  var WA = '527750000000';
  var ESTADOS = ['Nuevo', 'Contactado', 'Clase agendada', 'Inscrito', 'No interesado'];
  var ESTADO_BADGE = { 'Nuevo': 'badge--brand', 'Contactado': 'badge--warn', 'Clase agendada': 'badge--warn', 'Inscrito': 'badge--ok', 'No interesado': '' };

  var S = DP.store('landing-gym', function (s) {
    var now = Date.now(), d = 3600e3;
    s.set('leads', [
      ['Andrea Morales', '7751234567', 'Trimestral', 'Bajar de peso', 'Inscrito', 52],
      ['Luis Fernando Soto', '7759876543', 'Anual', 'Ganar músculo', 'Clase agendada', 30],
      ['Karla Islas', '7712345678', 'Mensual', 'Salud y energía', 'Contactado', 20],
      ['Jorge Vargas', '7755551234', 'Trimestral', 'Ganar músculo', 'Nuevo', 5],
      ['Diana Cruz', '7753217654', 'Aún no sé', 'Bajar de peso', 'Nuevo', 2],
      ['Ricardo Téllez', '7756667788', 'Mensual', 'Salud y energía', 'No interesado', 70]
    ].map(function (r) { return { id: DP.uid(), nombre: r[0], tel: r[1], plan: r[2], objetivo: r[3], estado: r[4], ts: now - r[5] * d }; }));
  });

  /* ---------- cuenta regresiva al 31 de diciembre ---------- */
  function endDate() { var n = new Date(); var e = new Date(n.getFullYear(), 11, 31, 23, 59, 59); if (e < n) e = new Date(n.getFullYear() + 1, 11, 31, 23, 59, 59); return e; }
  var END = endDate();
  function tick() {
    var ms = Math.max(0, END - Date.now()), s = Math.floor(ms / 1000);
    var p = function (n) { return String(n).padStart(2, '0'); };
    $('.js-d').textContent = p(Math.floor(s / 86400)); $('.js-h').textContent = p(Math.floor(s % 86400 / 3600));
    $('.js-m').textContent = p(Math.floor(s % 3600 / 60)); $('.js-s').textContent = p(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- planes ---------- */
  var PLANES = [
    { n: 'Básico', m: 499, f: ['Pesas y cardio', 'Rutina inicial', 'Horario completo'] },
    { n: 'Completo', m: 649, best: true, f: ['Todo lo del Básico', 'Clases grupales ilimitadas', 'Seguimiento mensual con entrenador'] },
    { n: 'Pareja', m: 1099, f: ['Plan Completo para 2', 'Lockers fijos', '1 invitado al mes'] }
  ];
  var PER = { m: { meses: 1, desc: 0, t: 'al mes' }, t: { meses: 3, desc: .1, t: 'cada 3 meses' }, a: { meses: 12, desc: .2, t: 'al año' } };
  var per = 't';
  function renderPlans() {
    var P = PER[per];
    DP.html($('.js-plans'), h`${PLANES.map(function (p) {
      var total = Math.round(p.m * P.meses * (1 - P.desc)), ahorro = p.m * P.meses - total;
      return h`<article class="plan ${p.best ? 'is-best' : ''}"><h3>${p.n}</h3>
        <div class="plan__price num">${DP.money(total).replace('.00', '')} <small>${P.t}</small></div>
        <div class="plan__save">${ahorro ? 'Ahorras ' + DP.money(ahorro).replace('.00', '') : ''}</div>
        <ul>${p.f.map(function (f) { return h`<li>${f}</li>`; })}</ul>
        <a class="cta cta--block" href="#registro" data-plan="${per === 'm' ? 'Mensual' : per === 't' ? 'Trimestral' : 'Anual'}">Elegir ${p.n}</a></article>`;
    })}`);
  }
  $('.js-billing').addEventListener('click', function (e) {
    var b = e.target.closest('[data-p]'); if (!b) return;
    per = b.dataset.p; $$('.js-billing button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); }); renderPlans();
  });
  $('.js-plans').addEventListener('click', function (e) { var a = e.target.closest('[data-plan]'); if (a) $('.js-form select[name="plan"]').value = a.dataset.plan; });
  renderPlans();

  /* ---------- clases ---------- */
  var CL = { spin: 'Spinning', fun: 'Funcional', box: 'Box', yoga: 'Yoga' }, CS = { spin: 'Spin', fun: 'Func.', box: 'Box', yoga: 'Yoga' };
  var GRID = [['6:00', 'spin', 'fun', 'spin', 'fun', 'spin', 'fun'], ['8:00', 'yoga', '', 'yoga', '', 'yoga', 'spin'], ['18:00', 'fun', 'box', 'fun', 'box', 'fun', ''], ['19:30', 'box', 'spin', 'box', 'spin', 'box', '']];
  DP.html($('.js-classes'), h`${GRID.map(function (r) { return h`<tr><td>${r[0]}</td>${r.slice(1).map(function (c) { return c ? h`<td><span class="cls cls--${c}"><span class="cls__l">${CL[c]}</span><span class="cls__s" aria-hidden="true">${CS[c]}</span></span></td>` : h`<td><span class="sr">Sin clase</span></td>`; })}</tr>`; })}`);

  /* ---------- registro ---------- */
  var form = $('.js-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = DP.formData(form), err = $('.form__err', form), tel = String(f.tel).replace(/\D/g, '');
    f.objetivo = $('input[name="objetivo"]:checked', form).value;
    if (!f.nombre) { err.textContent = 'Escribe tu nombre.'; err.hidden = false; form.nombre.focus(); return; }
    if (tel.length < 10) { err.textContent = 'Escribe tu WhatsApp a 10 dígitos.'; err.hidden = false; form.tel.focus(); return; }
    err.hidden = true;
    S.update('leads', function (l) { l.unshift({ id: DP.uid(), nombre: f.nombre, tel: tel.slice(-10), plan: f.plan, objetivo: f.objetivo, estado: 'Nuevo', ts: Date.now() }); return l; }, []);
    var name = f.nombre.split(' ')[0];
    DP.html(form, h`<p class="big">¡Listo, ${name}!</p><h2>Tu lugar está apartado</h2><p class="form__sub">Te escribimos por WhatsApp para agendar tu clase de prueba. Si quieres, adelántate:</p>
      <a class="cta cta--block" target="_blank" rel="noopener" href="${DP.wa(WA, 'Hola, soy ' + f.nombre + '. Me registré en la promoción de diciembre (plan ' + f.plan + ', objetivo: ' + f.objetivo + '). ¿Qué día puedo ir a mi clase de prueba?')}">Escribir por WhatsApp</a>
      <p class="form__note">El dueño ya lo ve en su <a href="#prospectos">panel de prospectos</a>.</p>`);
    form.classList.add('is-done');
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ---------- panel de prospectos ---------- */
  var filtro = 'Todos';
  function renderPanel() {
    var L = S.get('leads', []);
    var ins = L.filter(function (l) { return l.estado === 'Inscrito'; }).length;
    var nuevos = L.filter(function (l) { return l.estado === 'Nuevo'; }).length;
    var kpi = function (a, b, c) { return h`<div class="kpi"><div class="kpi__label">${a}</div><div class="kpi__value">${b}</div><div class="kpi__hint">${c}</div></div>`; };
    DP.html($('.js-kpis'), h`${[kpi('Prospectos', String(L.length), 'desde la landing'), kpi('Por contactar', String(nuevos), 'estado Nuevo'), kpi('Inscritos', String(ins), 'ya pagaron'), kpi('Conversión', (L.length ? Math.round(ins / L.length * 100) : 0) + '%', 'inscritos / prospectos')]}`);
    DP.html($('.js-filter'), h`${['Todos'].concat(ESTADOS).map(function (e) { return h`<button type="button" class="chip" data-f="${e}" aria-pressed="${String(e === filtro)}">${e}</button>`; })}`);
    var list = L.filter(function (l) { return filtro === 'Todos' || l.estado === filtro; });
    DP.html($('.js-leads'), list.length ? h`${list.map(function (l) {
      return h`<tr><td><b>${l.nombre}</b></td><td data-l="WhatsApp" class="num">${l.tel}</td><td data-l="Plan">${l.plan}</td><td data-l="Objetivo">${l.objetivo}</td><td data-l="Registro">${DP.ago(l.ts)}</td>
        <td><label class="sr" for="st-${l.id}">Estado de ${l.nombre}</label><select class="in" id="st-${l.id}" data-st="${l.id}" style="min-height:36px;padding:4px 8px">${ESTADOS.map(function (e) { return h`<option ${DP.raw(e === l.estado ? 'selected' : '')}>${e}</option>`; })}</select></td>
        <td class="r"><a class="b b--wa b--sm" target="_blank" rel="noopener" href="${DP.wa('52' + l.tel, 'Hola ' + l.nombre.split(' ')[0] + ', te escribimos de Gym Titán por tu registro en la promoción de diciembre. ¿Qué día te acomoda tu clase de prueba?')}">WhatsApp</a></td></tr>`;
    })}` : h`<tr><td colspan="7"><div class="empty">No hay prospectos en este estado.</div></td></tr>`);
  }
  $('.js-filter').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; renderPanel(); } });
  $('.js-leads').addEventListener('change', function (e) {
    var id = e.target.dataset.st; if (!id) return;
    S.update('leads', function (l) { l.forEach(function (x) { if (x.id === id) x.estado = e.target.value; }); return l; }, []);
    DP.toast('Estado actualizado', 'ok');
  });
  $('.js-csv').addEventListener('click', function () {
    DP.csv('prospectos-gym-titan.csv', [['Nombre', 'WhatsApp', 'Plan', 'Objetivo', 'Estado', 'Fecha']].concat(S.get('leads', []).map(function (l) { return [l.nombre, l.tel, l.plan, l.objetivo, l.estado, DP.date(l.ts)]; })));
  });
  S.on('leads', function () { if (!$('.view-panel').hidden) renderPanel(); });

  /* ---------- vistas: landing o panel ---------- */
  function route() {
    var panel = location.hash === '#prospectos';
    $('.view-landing').hidden = panel; $('.view-panel').hidden = !panel;
    document.body.style.background = panel ? '#f3f4f6' : '#111317';
    if (panel) { renderPanel(); window.scrollTo(0, 0); }
  }
  window.addEventListener('hashchange', route); route();
  DP.demoBar({ label: 'Landing de ejemplo', store: S, back: '../../#demos', onReset: function () { if (!$('.view-panel').hidden) renderPanel(); } });
})();
