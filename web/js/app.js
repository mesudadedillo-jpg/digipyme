/* DigiPyme · interacciones del sitio (sin librerías) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // ---------- Configuración: cambia aquí tu número de WhatsApp ----------
  var WHATSAPP = '527753602078';
  function wa(text) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); }

  // ---------- Datos por giro ----------
  var GIROS = [
    { id: 'restaurantes', tab: 'Restaurantes y fondas', title: 'Restaurantes, fondas y cafeterías',
      pain: 'Que tus clientes vean tu menú antes de llegar y pidan más fácil.',
      list: ['Menú impreso y digital con tus platillos y precios', 'Menú QR para tus mesas, sin reimprimir', 'Página con ubicación, horarios y pedidos por WhatsApp'],
      tags: ['Menú QR', 'Diseño de menú', 'Página web'] },
    { id: 'barberias', tab: 'Barberías y consultorios', title: 'Barberías, salones y consultorios',
      pain: 'Deja de perder citas y de contestar el teléfono todo el día.',
      list: ['Agenda en línea: tus clientes reservan solos', 'Recordatorios automáticos por WhatsApp', 'Tus horarios, servicios y precios siempre a la vista'],
      tags: ['Agenda en línea', 'App', 'Página web'] },
    { id: 'comercios', tab: 'Tiendas y comercios', title: 'Tiendas y comercios',
      pain: 'Que tus promociones se vean y lleguen a más gente.',
      list: ['Videos cortos para Reels, TikTok y estados', 'Catálogo o tienda en línea', 'Publicaciones con tu marca'],
      tags: ['Spots', 'Tienda en línea', 'Redes'] },
    { id: 'abarrotes', tab: 'Abarrotes y papelerías', title: 'Abarrotes, papelerías y ferreterías',
      pain: '¿Llevas todo en libreta o en Excel? Hay una forma más fácil.',
      list: ['Inventario y ventas al día', 'Avisos de productos por agotarse', 'Reportes sin hacer cuentas, desde tu celular o compu'],
      tags: ['Sistema', 'Punto de venta', 'Inventario'] },
    { id: 'gimnasios', tab: 'Gimnasios', title: 'Gimnasios y entrenadores',
      pain: 'Ten a tus socios al día con su membresía, rutinas y avances.',
      list: ['Membresías con entrada por QR', 'Rutinas y asistencias en el celular', 'Cobros y avisos automáticos'],
      tags: ['App', 'Membresías', 'Sistema'] },
    { id: 'escuelas', tab: 'Escuelas y cursos', title: 'Escuelas, academias y maestros',
      pain: 'Lleva tus clases a internet y llega a más alumnos.',
      list: ['Plataforma con videos y lecciones', 'Exámenes y avance de cada alumno', 'Certificados al terminar'],
      tags: ['Plataforma de cursos', 'Página web'] },
    { id: 'talleres', tab: 'Talleres', title: 'Talleres y servicios técnicos',
      pain: 'Menos llamadas de “¿ya está?” y clientes más tranquilos.',
      list: ['Órdenes de servicio con su estado', 'Aviso por WhatsApp cuando el trabajo está listo', 'Historial de cada cliente y equipo'],
      tags: ['Sistema', 'Seguimiento'] },
    { id: 'inmobiliarias', tab: 'Inmobiliarias', title: 'Inmobiliarias y bienes raíces',
      pain: 'Muestra tus propiedades como se merecen.',
      list: ['Página con fotos, precios y filtros', 'Ubicación de cada propiedad en el mapa', 'Botón para agendar visita por WhatsApp'],
      tags: ['Página web', 'Catálogo'] },
    { id: 'eventos', tab: 'Eventos', title: 'Bodas, XV años y eventos',
      pain: 'Invitaciones que se comparten solas por WhatsApp.',
      list: ['Invitación digital con cuenta regresiva', 'Confirmación de invitados', 'Ubicación y mesa de regalos'],
      tags: ['Invitación digital', 'Diseño'] },
    { id: 'reparto', tab: 'Reparto a domicilio', title: 'Agua, gas, comida y reparto',
      pain: 'Organiza tus pedidos y rutas en un solo lugar.',
      list: ['Pedidos de tus clientes en una lista', 'Rutas de entrega más rápidas', 'Clientes informados de su pedido'],
      tags: ['Sistema', 'App', 'Pedidos'] },
    { id: 'emprendedores', tab: 'Emprendedores', title: 'Si vas empezando tu negocio',
      pain: 'Dale una imagen profesional desde el primer día.',
      list: ['Logo y colores de tu marca', 'Tarjetas y perfil de redes', 'Una página sencilla para que te encuentren'],
      tags: ['Logo', 'Diseño', 'Redes'] }
  ];

  // ---------- Enlaces de WhatsApp con mensaje listo ----------
  document.querySelectorAll('[data-wa]').forEach(function (a) {
    a.href = wa(a.getAttribute('data-wa'));
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // ---------- Encabezado y menú móvil ----------
  var topbar = document.querySelector('.topbar');
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  function closeMenu() { menu.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Abrir menú'); }
  burger.addEventListener('click', function () {
    var open = menu.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  var fab = document.querySelector('.fab');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    topbar.classList.toggle('is-scrolled', y > 10);
    fab.classList.toggle('is-visible', y > 500);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // ---------- Resaltar la sección actual en el menú ----------
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['servicios', 'demos', 'negocios', 'estilos', 'proceso', 'preguntas', 'contacto'].forEach(function (id) {
      var el = document.getElementById(id); if (el) spy.observe(el);
    });
  }

  // ---------- Buscador rápido: resalta el servicio elegido ----------
  document.querySelectorAll('.finder .chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var target = document.querySelector(chip.getAttribute('href'));
      if (!target) return;
      target.classList.add('is-in');
      target.classList.remove('is-flash'); void target.offsetWidth; target.classList.add('is-flash');
    });
  });

  // ---------- Filtro de ejemplos por servicio ----------
  var demoBox = document.querySelector('.js-demo-filter');
  if (demoBox) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('.demo[data-tipo]'));
    var types = [];
    cards.forEach(function (c) { var t = c.dataset.tipo, l = c.querySelector('.demo__type'); if (!types.some(function (x) { return x[0] === t; })) types.push([t, l ? l.textContent : t]); });
    [['*', 'Todos']].concat(types).forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.dataset.t = t[0]; b.textContent = t[1]; b.setAttribute('aria-pressed', String(i === 0));
      demoBox.appendChild(b);
    });
    demoBox.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      demoBox.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      cards.forEach(function (c) { c.hidden = b.dataset.t !== '*' && c.dataset.tipo !== b.dataset.t; if (!c.hidden) c.classList.add('is-in'); });
    });
  }

  // ---------- Aparecer al hacer scroll ----------
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---------- Para tu negocio (pestañas) ----------
  var tabs = document.querySelector('.biz__tabs');
  var panel = document.querySelector('.biz__panel');
  var video = document.querySelector('.biz__video');
  var title = document.querySelector('.biz__title');
  var pain = document.querySelector('.biz__pain');
  var list = document.querySelector('.biz__list');
  var btags = document.querySelector('.biz__tags');
  var cta = document.querySelector('.biz__cta');
  var giroSelect = document.getElementById('f-giro');
  var current = null;

  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function render(g) {
    title.textContent = g.title;
    pain.textContent = g.pain;
    list.innerHTML = g.list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    btags.innerHTML = g.tags.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    cta.href = wa('Hola, tengo un negocio de ' + g.tab.toLowerCase() + ' y me interesa algo como lo que vi en tu página.');
    cta.target = '_blank'; cta.rel = 'noopener';
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.controls = false;
    if (playBtn) playBtn.hidden = false;
    video.poster = 'assets/video/' + g.id + '.webp';
    video.setAttribute('aria-label', 'Video de ejemplo: ' + g.title);
    video.dataset.src = 'assets/video/' + g.id + '.mp4';
  }

  function select(id, focus) {
    var g = GIROS.filter(function (x) { return x.id === id; })[0];
    if (!g || g === current) return;
    current = g;
    tabs.querySelectorAll('.biz__tab').forEach(function (b) {
      var on = b.dataset.id === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) { b.focus(); }
      if (on) { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
    });
    panel.classList.add('is-swapping');
    setTimeout(function () { render(g); panel.classList.remove('is-swapping'); }, 180);
  }

  // El video se descarga solo cuando la persona le da play
  var playBtn = document.querySelector('.play');
  playBtn.addEventListener('click', function () {
    video.src = video.dataset.src;
    video.controls = true;
    playBtn.hidden = true;
    video.play().catch(function () {});
  });

  GIROS.forEach(function (g, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'biz__tab'; b.role = 'tab'; b.dataset.id = g.id;
    b.setAttribute('role', 'tab');
    b.textContent = g.tab;
    b.addEventListener('click', function () { select(g.id); });
    tabs.appendChild(b);
    var o = document.createElement('option'); o.value = g.tab; o.textContent = g.tab; giroSelect.appendChild(o);
  });
  var other = document.createElement('option'); other.value = 'Otro'; other.textContent = 'Otro'; giroSelect.appendChild(other);

  tabs.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var i = GIROS.indexOf(current) + (e.key === 'ArrowRight' ? 1 : -1);
    i = (i + GIROS.length) % GIROS.length;
    select(GIROS[i].id, true);
  });
  current = GIROS[0];
  render(GIROS[0]);
  tabs.firstChild.setAttribute('aria-selected', 'true');
  tabs.querySelectorAll('.biz__tab').forEach(function (b, i) { if (i) { b.setAttribute('aria-selected', 'false'); b.tabIndex = -1; } });

  // ---------- Video del inicio: se carga después de que la página ya cargó ----------
  var hero = document.querySelector('.hero__video');
  var saveData = navigator.connection && navigator.connection.saveData;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (hero && !saveData && !reduced) {
    window.addEventListener('load', function () {
      var start = function () { hero.src = hero.dataset.src; hero.play().catch(function () {}); };
      if ('requestIdleCallback' in window) requestIdleCallback(start, { timeout: 2500 }); else setTimeout(start, 1200);
    });
  }

  // ---------- Formulario → WhatsApp ----------
  var form = document.getElementById('form');
  var err = form.querySelector('.form__error');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.nombre.value.trim();
    if (!name) { err.hidden = false; form.nombre.focus(); return; }
    err.hidden = true;
    var needs = Array.prototype.slice.call(form.querySelectorAll('input[name="necesita"]:checked')).map(function (c) { return c.value; });
    var msg = 'Hola, soy ' + name + '.';
    if (form.giro.value) msg += ' Tengo un negocio de: ' + form.giro.value + '.';
    if (needs.length) msg += ' Me interesa: ' + needs.join(', ') + '.';
    if (form.mensaje.value.trim()) msg += ' ' + form.mensaje.value.trim();
    window.open(wa(msg), '_blank', 'noopener');
  });

  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
