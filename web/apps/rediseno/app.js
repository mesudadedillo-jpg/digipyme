/* Rediseño · comparador antes / después */
(function () {
  'use strict';
  var $ = DP.$, $$ = DP.$$;
  var frame = $('.js-frame'), after = $('.js-after'), handle = $('.js-handle'), range = $('.js-range'), old = $('.js-old');

  function setPos(v) { after.style.clipPath = 'inset(0 0 0 ' + v + '%)'; handle.style.left = v + '%'; }
  range.addEventListener('input', function () { setPos(range.value); });

  /* la página vieja mide 1000 px fijos: en pantallas chicas se ve “alejada”, como en un celular real */
  function scaleOld() { var k = Math.min(1, frame.clientWidth / 1000); old.style.transform = 'scale(' + k + ')'; old.style.height = (frame.clientHeight / k) + 'px'; }
  new ResizeObserver(scaleOld).observe(frame);

  $('.js-device').addEventListener('click', function (e) {
    var b = e.target.closest('[data-d]'); if (!b) return;
    $$('.js-device button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); x.classList.toggle('active', x === b); });
    $('.js-stage').dataset.d = b.dataset.d; $('.js-url').textContent = b.dataset.d === 'pc' ? 'ferreteriaeltornillo.com' : 'eltornillo.mx'; scaleOld();
  });

  /* pequeña animación inicial para que se entienda que se puede arrastrar */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    var t0 = null;
    var anim = function (t) { if (!t0) t0 = t; var p = (t - t0) / 1600; if (p > 1) { setPos(50); range.value = 50; return; } var v = 50 + Math.sin(p * Math.PI * 2) * 22; setPos(v); requestAnimationFrame(anim); };
    setTimeout(function () { requestAnimationFrame(anim); }, 500);
  }

  /* revisar mi página → WhatsApp con el enlace */
  var form = $('.js-check');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var url = form.url.value.trim(), nom = form.nombre.value.trim();
    form.url.classList.toggle('is-invalid', !url); form.nombre.classList.toggle('is-invalid', !nom);
    if (!url) return form.url.focus(); if (!nom) return form.nombre.focus();
    var p = $$('input[name="p"]:checked', form).map(function (x) { return x.value; });
    window.open(DP.wa('527753602078', 'Hola, soy ' + nom + '. Quiero que revisen mi página: ' + url + (p.length ? '. Me preocupa que ' + p.join(', ') + '.' : '.')), '_blank', 'noopener');
    DP.toast('Se abrió WhatsApp con tu mensaje', 'ok');
  });
  form.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); });

  /* puntajes que suben al verlos */
  var done = false;
  var io = new IntersectionObserver(function (en) {
    if (!en[0].isIntersecting || done) return; done = true;
    $$('.score-card').forEach(function (c) {
      var v = $('.score-card__v', c), from = +v.textContent, to = +v.dataset.to, bar = $('.progress-bar', c), t0 = performance.now();
      if (reduce) { v.textContent = to; bar.style.width = to + '%'; c.classList.add('is-up'); return; }
      (function step(t) { var k = Math.min(1, (t - t0) / 1200), x = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); v.textContent = x; bar.style.width = x + '%'; if (k < 1) requestAnimationFrame(step); else c.classList.add('is-up'); })(t0);
    });
  }, { threshold: .4 });
  io.observe($('.js-scores'));
  $$('.after a[href="#comparar"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); a.tabIndex = -1; });
  DP.demoBar({ label: 'Ejemplo de rediseño', back: '../../#demos' });
  setPos(50);
})();
