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
    $$('.js-device button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
    $('.js-stage').dataset.d = b.dataset.d; scaleOld();
  });

  /* pequeña animación inicial para que se entienda que se puede arrastrar */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) {
    var t0 = null;
    var anim = function (t) { if (!t0) t0 = t; var p = (t - t0) / 1600; if (p > 1) { setPos(50); range.value = 50; return; } var v = 50 + Math.sin(p * Math.PI * 2) * 22; setPos(v); requestAnimationFrame(anim); };
    setTimeout(function () { requestAnimationFrame(anim); }, 500);
  }

  $$('.js-wa').forEach(function (a) { a.href = DP.wa('527753602078', 'Hola, quiero que revisen mi página web. Este es el enlace: '); a.target = '_blank'; a.rel = 'noopener'; });
  $$('.after a[href="#comparar"]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); }); a.tabIndex = -1; });
  DP.demoBar({ label: 'Ejemplo de rediseño', back: '../../#demos' });
  setPos(50);
})();
