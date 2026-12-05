/* =========================================================
   DigiPyme · utilidades compartidas para las apps demo
   Sin dependencias. Expone window.DP
   ========================================================= */
(function () {
  'use strict';
  var DP = {};

  /* ---------- texto seguro ---------- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  DP.esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return ESC[c]; }); };
  function Raw(s) { this.s = s; }
  DP.raw = function (s) { return new Raw(s); };
  /* Plantilla que escapa todo lo interpolado salvo DP.raw() y arreglos de DP.raw */
  DP.h = function (strings) {
    var out = strings[0];
    for (var i = 1; i < arguments.length; i++) {
      var v = arguments[i];
      if (Array.isArray(v)) v = v.map(function (x) { return x instanceof Raw ? x.s : DP.esc(x); }).join('');
      else v = v instanceof Raw ? v.s : DP.esc(v);
      out += v + strings[i];
    }
    return new Raw(out);
  };
  DP.html = function (el, tpl) { el.innerHTML = tpl instanceof Raw ? tpl.s : DP.esc(tpl); return el; };
  DP.$ = function (sel, root) { return (root || document).querySelector(sel); };
  DP.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- formato ---------- */
  var money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2 });
  DP.money = function (n) { return money.format(+n || 0); };
  DP.int = function (n) { return new Intl.NumberFormat('es-MX').format(Math.round(+n || 0)); };
  DP.date = function (d, opts) { return new Date(d).toLocaleDateString('es-MX', opts || { day: 'numeric', month: 'short', year: 'numeric' }); };
  DP.time = function (d) { return new Date(d).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); };
  DP.dayKey = function (d) { var x = new Date(d || Date.now()); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  DP.ago = function (ts) {
    var s = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (s < 60) return 'hace ' + s + ' s';
    var m = Math.round(s / 60); if (m < 60) return 'hace ' + m + ' min';
    var h = Math.round(m / 60); if (h < 24) return 'hace ' + h + ' h';
    return DP.date(ts);
  };
  DP.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  DP.slug = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); };
  DP.norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };

  /* ---------- almacenamiento con sincronía entre pestañas ---------- */
  DP.store = function (ns, seedFn) {
    var mem = {}, listeners = {};
    var key = function (k) { return 'dp:' + ns + ':' + k; };
    function read(k) {
      try { var v = localStorage.getItem(key(k)); return v == null ? undefined : JSON.parse(v); }
      catch (e) { return mem[k]; }
    }
    function write(k, v) {
      mem[k] = v;
      try { localStorage.setItem(key(k), JSON.stringify(v)); } catch (e) { /* sin almacenamiento: solo memoria */ }
      emit(k, v);
    }
    function emit(k, v) { (listeners[k] || []).concat(listeners['*'] || []).forEach(function (fn) { fn(v, k); }); }
    var api = {
      get: function (k, def) { var v = read(k); return v === undefined ? def : v; },
      set: write,
      update: function (k, fn, def) { var v = fn(api.get(k, def)); write(k, v); return v; },
      on: function (k, fn) { (listeners[k] = listeners[k] || []).push(fn); },
      reset: function () {
        try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('dp:' + ns + ':') === 0) localStorage.removeItem(k); }); } catch (e) {}
        mem = {};
        if (seedFn) seedFn(api);
        Object.keys(listeners).forEach(function (k) { emit(k, api.get(k)); });
      }
    };
    window.addEventListener('storage', function (e) {
      if (!e.key || e.key.indexOf('dp:' + ns + ':') !== 0) return;
      var k = e.key.slice(('dp:' + ns + ':').length);
      emit(k, read(k));
    });
    if (seedFn && api.get('__seeded') !== true) { seedFn(api); api.set('__seeded', true); }
    return api;
  };

  /* ---------- avisos ---------- */
  DP.toast = function (msg, type) {
    var box = DP.$('.dp-toasts');
    if (!box) { box = document.createElement('div'); box.className = 'dp-toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    var t = document.createElement('div');
    t.className = 'dp-toast' + (type ? ' dp-toast--' + type : '');
    var ico = type === 'bad' ? '<path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/>' : type === 'ok' ? '<path d="M5 12l5 5L19 7"/>' : '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>';
    t.innerHTML = '<svg class="dp-toast__i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ico + '</svg><span></span><i class="dp-toast__bar" aria-hidden="true"></i>';
    t.querySelector('span').textContent = msg;
    box.appendChild(t);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    setTimeout(function () { t.classList.add('is-out'); setTimeout(function () { t.remove(); }, 260); }, 2800);
  };

  /* ---------- modal ----------
     DP.modal({ title, body: Raw|Node, actions: [{label, kind, value, close}] }) → Promise(valor) */
  DP.modal = function (o) {
    return new Promise(function (resolve) {
      var d = document.createElement('dialog');
      d.className = 'dp-modal';
      d.setAttribute('aria-label', o.title || 'Ventana');
      var acts = (o.actions || [{ label: 'Cerrar', value: null }]).map(function (a, i) {
        var bs = { pri: 'btn-primary', ok: 'btn-success', wa: 'btn-wa', bad: 'btn-outline-danger' }[a.kind] || 'btn-outline-secondary';
        return '<button type="button" class="b ' + (a.kind ? 'b--' + a.kind : '') + ' btn ' + bs + '" data-i="' + i + '">' + DP.esc(a.label) + '</button>';
      }).join('');
      d.innerHTML = '<form method="dialog" class="dp-modal__head"><h2>' + DP.esc(o.title || '') + '</h2>' +
        '<button class="b b--ghost b--icon b--sm btn-close-dp" value="" aria-label="Cerrar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button></form>' +
        '<div class="dp-modal__body"></div><div class="dp-modal__foot">' + acts + '</div>';
      var body = d.querySelector('.dp-modal__body');
      if (o.body instanceof Node) body.appendChild(o.body); else if (o.body) DP.html(body, o.body);
      document.body.appendChild(d);
      var result = null;
      d.querySelector('.dp-modal__foot').addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (!b) return;
        var a = o.actions[+b.dataset.i];
        var v = typeof a.value === 'function' ? a.value(body) : a.value;
        if (v === false) return; // validación falló: no cerrar
        result = v; d.close();
      });
      d.addEventListener('close', function () { d.remove(); resolve(result); });
      d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
      d.showModal();
      if (o.onOpen) o.onOpen(body, d);
      var f = body.querySelector('input,select,textarea'); if (f) setTimeout(function () { f.focus(); }, 30);
    });
  };
  DP.confirm = function (msg, okLabel) {
    return DP.modal({ title: 'Confirmar', body: DP.h`<p>${msg}</p>`, actions: [{ label: 'Cancelar', value: null },{ label: okLabel || 'Sí, continuar', kind: 'pri', value: true }] })
      .then(function (v) { return v === true; });
  };
  /* Lee los campos [name] de un contenedor */
  DP.formData = function (root) {
    var o = {};
    DP.$$('[name]', root).forEach(function (el) {
      if (el.type === 'checkbox') o[el.name] = el.checked;
      else if (el.type === 'number') o[el.name] = el.value === '' ? '' : +el.value;
      else o[el.name] = el.value.trim();
    });
    return o;
  };

  /* ---------- enrutador por hash ----------
     Muestra <section data-view="x"> y marca .app-tabs a[href="#x"] */
  DP.router = function (opts) {
    var views = DP.$$('[data-view]');
    function go() {
      var name = (location.hash || '#' + opts.home).slice(1).split('/')[0];
      if (!views.some(function (v) { return v.dataset.view === name; })) name = opts.home;
      views.forEach(function (v) {
        var show = v.dataset.view === name;
        if (show && v.hidden) { v.classList.remove('dp-enter'); void v.offsetWidth; v.classList.add('dp-enter'); clearTimeout(v._dpT); v._dpT = setTimeout(function () { v.classList.remove('dp-enter'); }, 700); }
        v.hidden = !show;
      });
      DP.$$('.app-tabs a, [data-dp-nav] a').forEach(function (a) {
        var on = a.getAttribute('href') === '#' + name;
        if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
        a.classList.toggle('active', on);
      });
      if (opts.onChange) opts.onChange(name);
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', go);
    go();
    return { go: go };
  };

  /* ---------- WhatsApp ---------- */
  DP.wa = function (phone, text) { return 'https://wa.me/' + String(phone).replace(/\D/g, '') + '?text=' + encodeURIComponent(text); };

  /* ---------- QR (carga la librería solo cuando se necesita) ---------- */
  var qrLoading = null;
  DP.qr = function (text, size) {
    if (!qrLoading) {
      qrLoading = new Promise(function (res, rej) {
        if (window.qrcode) return res();
        var s = document.createElement('script');
        s.src = (DP.base || '../_base/') + 'vendor/qrcode.js';
        s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    return qrLoading.then(function () {
      var q = window.qrcode(0, 'M'); q.addData(text); q.make();
      return q.createSvgTag({ cellSize: Math.max(2, Math.floor((size || 180) / q.getModuleCount())), margin: 2, scalable: true });
    });
  };

  /* ---------- barra de demo ---------- */
  DP.demoBar = function (opts) {
    var bar = document.createElement('div');
    bar.className = 'demo-bar no-print';
    bar.innerHTML = '<span class="demo-bar__live" aria-hidden="true"></span><span><span class="demo-bar__long">' + DP.esc(opts.label || 'Demo funcional') + ' hecha por </span><b>DigiPyme</b></span>' +
      (opts.store ? '<button type="button">Reiniciar datos</button>' : '') +
      '<a href="' + DP.esc(opts.back || '../../#demos') + '">Ver más demos</a>';
    if (opts.store) bar.querySelector('button').addEventListener('click', function () {
      DP.confirm('Se borrarán los cambios que hiciste y volverán los datos de ejemplo.', 'Reiniciar').then(function (ok) {
        if (ok) { opts.store.reset(); DP.toast('Datos de ejemplo restaurados', 'ok'); if (opts.onReset) opts.onReset(); }
      });
    });
    document.body.insertBefore(bar, document.body.firstChild);
  };

  /* ---------- íconos SVG de uso común ---------- */
  var P = {
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', check: '<path d="M5 12l5 5L19 7"/>',
    cart: '<path d="M3 4h2l2.4 11h11.2L21 8H7"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', box: '<path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5.5 7-5.5s6.2 2 7 5.5"/><circle cx="17" cy="9" r="3"/><path d="M17 14.5c2.7.3 4.4 2 5 4.5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', home: '<path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3-1-3 0-6 1-9z"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 110-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z"/>',
    print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M6 14h12v7H6z"/>', bell: '<path d="M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4"/>',
    wa: '<path d="M4 20l1.3-3.8A8 8 0 1112 20a8 8 0 01-4-1.1z"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
  };
  DP.icon = function (name, cls) {
    return DP.raw('<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || '') + '</svg>');
  };
  DP.icons = P;

  /* ---------- descarga CSV (exportar) ---------- */
  DP.csv = function (filename, rows) {
    var txt = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + txt], { type: 'text/csv;charset=utf-8' }));
    a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  };

  /* ---------- onda al tocar (botones, chips, pestañas) ---------- */
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    document.addEventListener('pointerdown', function (e) {
      var el = e.target.closest && e.target.closest('.b, .chip, .app-tabs a, .seg button');
      if (!el || el.disabled) return;
      var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, w = document.createElement('span');
      w.className = 'dp-ripple'; w.setAttribute('aria-hidden', 'true');
      w.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
      var box = document.createElement('span'); box.className = 'dp-ripple-box'; box.setAttribute('aria-hidden', 'true'); box.appendChild(w);
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.appendChild(box); setTimeout(function () { box.remove(); }, 600);
    }, { passive: true });
  }

  window.DP = DP;
})();
