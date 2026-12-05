/* DigiPyme · sitio (Bootstrap 5 + efectos propios, sin más librerías) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  // ---------- WhatsApp: cambia aquí el número ----------
  var WHATSAPP = '527753602078';
  function wa(text) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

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

  $$('[data-wa]').forEach(function (a) { a.href = wa(a.getAttribute('data-wa')); a.target = '_blank'; a.rel = 'noopener'; });

  function toast(msg) {
    var t = $('.js-toast'); if (!t || !window.bootstrap) return;
    $('.js-toast-body').textContent = msg;
    bootstrap.Toast.getOrCreateInstance(t).show();
  }

  // ---------- Navegación ----------
  var nav = $('.nav-glass'), fab = $('.fab'), top = $('.to-top'), bar = $('.scroll-progress'), ticking = false;
  function onScroll() {
    var y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('is-scrolled', y > 10);
    fab.classList.toggle('is-visible', y > 500);
    top.classList.toggle('is-visible', y > 1200);
    bar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }); });
  // cerrar el menú lateral al elegir una sección
  var menu = $('#menu');
  menu.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || !window.bootstrap) return;
    var oc = bootstrap.Offcanvas.getInstance(menu); if (oc) oc.hide();
  });

  // ---------- Buscador rápido: resalta el servicio ----------
  $$('.finder .chip-neo').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var t = $(chip.getAttribute('href')); if (!t) return;
      t.classList.add('is-in'); t.classList.remove('is-flash'); void t.offsetWidth; t.classList.add('is-flash');
    });
  });

  // ---------- Filtro de demos ----------
  var box = $('.js-demo-filter');
  if (box) {
    var cards = $$('.demo[data-tipo]'), types = [];
    cards.forEach(function (c) { var t = c.dataset.tipo, l = $('.demo__type', c); if (!types.some(function (x) { return x[0] === t; })) types.push([t, l ? l.textContent : t]); });
    [['*', 'Todos']].concat(types).forEach(function (t, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-sm btn-outline-light'; b.dataset.t = t[0]; b.textContent = t[1]; b.setAttribute('aria-pressed', String(i === 0));
      box.appendChild(b);
    });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]'); if (!b) return;
      $$('button', box).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      cards.forEach(function (c) { c.hidden = b.dataset.t !== '*' && c.dataset.tipo !== b.dataset.t; if (!c.hidden) c.classList.add('is-in'); });
    });
  }

  // ---------- Probar una demo aquí mismo ----------
  var pendingTry = null;
  var modalEl = $('#demoModal'), frame = $('.js-dm-frame'), stage = $('.js-dm-stage'), curSrc = '';
  function setDev(dev) {
    stage.classList.toggle('is-cel', dev === 'cel');
    $$('.js-dm-dev').forEach(function (b) { var on = b.dataset.dev === dev; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.js-try'); if (!b) return;
    e.preventDefault();
    if (!window.bootstrap) { pendingTry = b; return; }
    curSrc = b.dataset.src;
    var name = b.dataset.name || 'Demo';
    $('.js-dm-name').textContent = name;
    $('.js-dm-open').href = curSrc;
    $('.js-dm-wa').href = wa('Hola, probé la demo "' + name.replace(/&amp;/g, '&') + '" en tu página y quiero algo así para mi negocio.');
    stage.classList.remove('is-ready');
    setDev(innerWidth >= 768 && /barberia\/$/.test(curSrc) ? 'cel' : 'pc');
    frame.title = 'Demo en vivo: ' + name;
    frame.src = curSrc;
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  });
  frame.addEventListener('load', function () { if (frame.getAttribute('src')) stage.classList.add('is-ready'); });
  $$('.js-dm-dev').forEach(function (b) { b.addEventListener('click', function () { setDev(b.dataset.dev); }); });
  modalEl.addEventListener('hidden.bs.modal', function () { frame.removeAttribute('src'); stage.classList.remove('is-ready'); });

  // ---------- Para tu negocio (pestañas) ----------
  var tabs = $('.biz__tabs'), panel = $('.biz__panel'), video = $('.biz__video'), playBtn = $('.play');
  var title = $('.biz__title'), pain = $('.biz__pain'), list = $('.biz__list'), btags = $('.biz__tags'), cta = $('.biz__cta'), giroSelect = $('#f-giro'), current = null;
  function render(g) {
    title.textContent = g.title; pain.textContent = g.pain;
    list.innerHTML = g.list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    btags.innerHTML = g.tags.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    cta.href = wa('Hola, tengo un negocio de ' + g.tab.toLowerCase() + ' y me interesa algo como lo que vi en tu página.'); cta.target = '_blank'; cta.rel = 'noopener';
    video.pause(); video.removeAttribute('src'); video.load(); video.controls = false; playBtn.hidden = false;
    video.poster = 'assets/video/' + g.id + '.webp';
    video.setAttribute('aria-label', 'Video de ejemplo: ' + g.title);
    video.dataset.src = 'assets/video/' + g.id + '.mp4';
  }
  function select(id, focus) {
    var g = GIROS.filter(function (x) { return x.id === id; })[0];
    if (!g || g === current) return;
    current = g;
    $$('.nav-link', tabs).forEach(function (b) {
      var on = b.dataset.id === id;
      b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
      if (on) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    panel.classList.add('is-swapping');
    setTimeout(function () { render(g); panel.classList.remove('is-swapping'); }, 180);
  }
  playBtn.addEventListener('click', function () { video.src = video.dataset.src; video.controls = true; playBtn.hidden = true; video.play().catch(function () {}); });
  GIROS.forEach(function (g, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'nav-link' + (i ? '' : ' active'); b.dataset.id = g.id; b.textContent = g.tab;
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(!i)); b.tabIndex = i ? -1 : 0;
    b.addEventListener('click', function () { select(g.id); });
    tabs.appendChild(b);
    var o = document.createElement('option'); o.value = g.tab; o.textContent = g.tab; giroSelect.appendChild(o);
  });
  var other = document.createElement('option'); other.value = 'Otro'; other.textContent = 'Otro'; giroSelect.appendChild(other);
  tabs.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var i = (GIROS.indexOf(current) + (e.key === 'ArrowRight' ? 1 : -1) + GIROS.length) % GIROS.length;
    select(GIROS[i].id, true);
  });
  current = GIROS[0]; render(GIROS[0]);

  // ---------- Formulario → WhatsApp ----------
  var form = $('#form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.nombre.value = form.nombre.value.trim();
    if (!form.checkValidity()) { form.classList.add('was-validated'); form.nombre.focus(); return; }
    form.classList.remove('was-validated');
    var needs = $$('input[name="necesita"]:checked', form).map(function (c) { return c.value; });
    var msg = 'Hola, soy ' + form.nombre.value + '.';
    if (form.giro.value) msg += ' Tengo un negocio de: ' + form.giro.value + '.';
    if (needs.length) msg += ' Me interesa: ' + needs.join(', ') + '.';
    if (form.mensaje.value.trim()) msg += ' ' + form.mensaje.value.trim();
    window.open(wa(msg), '_blank', 'noopener');
    toast('¡Listo, ' + form.nombre.value + '! Se abrió WhatsApp con tu mensaje.');
  });

  // ---------- Aparecer al hacer scroll (escalonado) ----------
  var reveals = $$('[data-reveal]');
  reveals.forEach(function (el) {
    var sib = Array.prototype.filter.call(el.parentNode.children, function (x) { return x.hasAttribute('data-reveal'); });
    var i = sib.indexOf(el); if (i > 0) el.style.setProperty('--d', Math.min(i % 4, 3) * 0.09 + 's');
  });
  $$('.section-head').forEach(function (h) { if (!h.hasAttribute('data-reveal')) h.setAttribute('data-reveal', 'up'); });
  if ('IntersectionObserver' in window && motion) {
    var ro = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('is-in'); ro.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('[data-reveal]').forEach(function (el) { ro.observe(el); });
  } else $$('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });

  // superficies con luz y neón
  $$('.bento__item, .demo__card, .style, .stat').forEach(function (el) { el.classList.add('fx'); });
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.fx'); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  // línea del proceso
  var tl = $('.tl');
  if (tl && 'IntersectionObserver' in window) { var so = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { tl.classList.add('is-on'); so.disconnect(); } }, { threshold: .35 }); so.observe(tl); } else if (tl) tl.classList.add('is-on');

  // cinta de demos sin cortes (la copia no se lee ni se enfoca)
  var track = $('.ticker__track');
  if (track) { var copy = track.firstElementChild.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); $$('button', copy).forEach(function (a) { a.tabIndex = -1; }); track.appendChild(copy); }

  // contadores
  if (motion && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return; co.unobserve(x.target);
        var el = x.target, to = +el.dataset.count, suf = el.dataset.suf || '', t0 = performance.now();
        (function step(t) { var k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf; if (k < 1) requestAnimationFrame(step); })(t0);
      });
    }, { threshold: .6 });
    $$('[data-count]').forEach(function (c) { co.observe(c); });
  }

  // texto que se decodifica con cada servicio
  var scr = $('.js-scramble');
  if (scr && motion) {
    var words = ['páginas web', 'tiendas en línea', 'apps móviles', 'menús QR', 'puntos de venta', 'sistemas a la medida', 'tu logo y marca', 'videos para redes'], glyphs = '01<>/{}[]#$%&*+=?_', wi = 0;
    var scramble = function (to) {
      var from = scr.textContent, len = Math.max(from.length, to.length), frame = 0, q = [];
      for (var i = 0; i < len; i++) { var st = Math.floor(Math.random() * 14); q.push([from[i] || '', to[i] || '', st, st + 8 + Math.floor(Math.random() * 14)]); }
      (function tick() {
        var out = '', done = 0;
        for (var j = 0; j < q.length; j++) { if (frame >= q[j][3]) { done++; out += q[j][1]; } else if (frame >= q[j][2]) out += glyphs[Math.floor(Math.random() * glyphs.length)]; else out += q[j][0]; }
        scr.textContent = out; if (done < q.length) { frame++; requestAnimationFrame(tick); }
      })();
    };
    var scrOn = false, scrGo = function () { if (scrOn) return; scrOn = true; setInterval(function () { if (!document.hidden) { wi = (wi + 1) % words.length; scramble(words[wi]); } }, 2600); };
    ['pointermove', 'touchstart', 'scroll', 'keydown'].forEach(function (ev) { window.addEventListener(ev, scrGo, { once: true, passive: true }); });
  }

  // ventana del inicio: inclinación 3D con el mouse
  var hero = $('.hero'), win = $('.hero-win');
  if (hero && win && motion && finePointer) {
    hero.addEventListener('pointermove', function (e) {
      var x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      win.style.setProperty('--ry', (-8 + x * 16).toFixed(2) + 'deg'); win.style.setProperty('--rx', (4 - y * 10).toFixed(2) + 'deg');
    }, { passive: true });
  }

  // botones magnéticos
  if (motion && finePointer) {
    $$('.magnetic').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px)'; });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  // luz que acompaña al cursor
  if (motion && finePointer) {
    var glow = document.createElement('div'); glow.className = 'cursor-glow'; glow.setAttribute('aria-hidden', 'true'); document.body.appendChild(glow);
    var gx = innerWidth / 2, gy = innerHeight / 3, tx = gx, ty = gy, gRun = false;
    var gLoop = function () { gx += (tx - gx) * .14; gy += (ty - gy) * .14; glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)'; if (Math.abs(tx - gx) + Math.abs(ty - gy) > .5) requestAnimationFrame(gLoop); else gRun = false; };
    document.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; glow.classList.add('is-on'); if (!gRun) { gRun = true; requestAnimationFrame(gLoop); } }, { passive: true });
    document.addEventListener('pointerleave', function () { glow.classList.remove('is-on'); });
  }

  // red de partículas del inicio (se pausa cuando no se ve)
  var cv = $('.hero__fx');
  if (cv && motion && cv.getContext) {
    var ctx = cv.getContext('2d'), pts = [], W = 0, H = 0, dpr = Math.min(1.5, window.devicePixelRatio || 1), mouse = { x: -999, y: -999 }, run = false, visible = true;
    var size = function () {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, Math.max(26, W * H / 16000))); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 });
    };
    var draw = function () {
      if (!visible || document.hidden) { run = false; return; }
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        var dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = dxm * dxm + dym * dym;
        if (dm < 16000) { p.x += dxm * .012; p.y += dym * .012; }
        for (var j = i + 1; j < pts.length; j++) { var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy; if (d < 13000) { ctx.strokeStyle = 'rgba(34,211,238,' + (.22 * (1 - d / 13000)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
        ctx.fillStyle = dm < 16000 ? 'rgba(165,243,252,.95)' : 'rgba(125,200,255,.6)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    var start = function () { if (!run && visible) { run = true; requestAnimationFrame(draw); } };
    window.addEventListener('load', function () {
      var started = false, go2 = function () { if (started) return; started = true; size(); start(); };
      ['pointermove', 'touchstart', 'scroll', 'keydown'].forEach(function (ev) { window.addEventListener(ev, go2, { once: true, passive: true }); });
      window.addEventListener('resize', size, { passive: true });
      hero.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
      hero.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; start(); }).observe(hero);
      document.addEventListener('visibilitychange', start);
    });
  }

  // video del inicio: se carga cuando la página ya cargó
  var hv = $('.hero__video'), saveData = navigator.connection && navigator.connection.saveData;
  if (hv && !saveData && motion) window.addEventListener('load', function () { var go = function () { hv.src = hv.dataset.src; hv.play().catch(function () {}); }; if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 1200); });

  // ---------- Bootstrap: se carga cuando la página ya se mostró ----------
  function bootBS() {
    var sc = document.createElement('script');
    sc.src = 'vendor/bootstrap/bootstrap.bundle.min.js?v=1';
    sc.onload = function () {
      new bootstrap.ScrollSpy(document.body, { target: '#nav-principal', rootMargin: '0px 0px -55%' });
      var car = $('#heroCarousel');
      if (car) { var c = new bootstrap.Carousel(car, { interval: 3200, pause: 'hover', ride: motion ? 'carousel' : false }); if (motion) c.cycle(); }
      if (pendingTry) { pendingTry.click(); pendingTry = null; }
    };
    document.body.appendChild(sc);
  }
  if (document.readyState === 'complete') setTimeout(bootBS, 50); else window.addEventListener('load', function () { setTimeout(bootBS, 50); });

  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
