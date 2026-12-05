/* Constructor Visual · marca y UI/UX
   El cliente arma su marca (logo, colores, letras, botones, secciones y textos) con vista previa
   en vivo celular/PC, revisa contraste, obtiene su hoja de marca (logo SVG/PNG, tarjeta, perfil),
   descarga la página en HTML y la envía a DigiPyme por WhatsApp. El estudio recibe las solicitudes
   en su panel con estados, notas y respuesta por WhatsApp. */
(function () {
  'use strict';
  var h = DP.h, $ = DP.$, $$ = DP.$$, raw = DP.raw, esc = DP.esc;
  var D = window.CV_DATOS;
  var WA_ESTUDIO = '527753602078';
  var DAY = 864e5;
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var digits = function (s) { return String(s || '').replace(/\D/g, ''); };
  var telTxt = function (s) { var d = digits(s); return d.length === 10 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : (s || ''); };

  /* =====================================================
     COLOR
     ===================================================== */
  function hx(c) {
    c = String(c || '').trim();
    if (/^#?[0-9a-f]{3}$/i.test(c)) { c = c.replace('#', ''); c = '#' + c[0] + c[0] + c[1] + c[1] + c[2] + c[2]; }
    if (/^[0-9a-f]{6}$/i.test(c)) c = '#' + c;
    return /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : null;
  }
  function rgb(c) { c = hx(c) || '#000000'; return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function toHex(a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); }
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return toHex(A.map(function (v, i) { return v + (B[i] - v) * t; })); }
  function lum(c) { var w = [0.2126, 0.7152, 0.0722]; return rgb(c).reduce(function (s, v, i) { v /= 255; return s + w[i] * (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function ink(bg) { return ratio('#ffffff', bg) >= ratio('#111111', bg) ? '#ffffff' : '#111111'; }
  function inkFor(bgs) { /* la tinta que mejor funciona sobre todos los fondos */
    var mw = Math.min.apply(null, bgs.map(function (b) { return ratio('#ffffff', b); }));
    var mb = Math.min.apply(null, bgs.map(function (b) { return ratio('#111111', b); }));
    return mw >= mb ? '#ffffff' : '#111111';
  }
  function legible(c, bg, min) {
    if (ratio(c, bg) >= min) return c;
    var tgt = lum(bg) > 0.35 ? '#000000' : '#ffffff';
    for (var t = 0.08; t < 1; t += 0.08) { var m = mix(c, tgt, t); if (ratio(m, bg) >= min) return m; }
    return tgt;
  }
  function rgbTxt(c) { return rgb(c).join(', '); }
  function alpha(c, a) { return 'rgba(' + rgbTxt(c) + ',' + a + ')'; }

  /* Tokens derivados de los 4 colores: lo que usa la página generada */
  function tokens(p) {
    var c = p.color, fondo = hx(c.fondo) || '#ffffff', tinta = hx(c.tinta) || '#111111', pri = hx(c.pri) || '#333333', acc = hx(c.acc) || '#999999';
    var dark = lum(fondo) < 0.2;
    var surf = dark ? mix(fondo, '#ffffff', 0.07) : mix(fondo, tinta, 0.035);
    tinta = legible(tinta, surf, 7);
    var muted = mix(tinta, fondo, 0.32);
    if (ratio(muted, surf) < 4.6 || ratio(muted, fondo) < 4.6) muted = legible(muted, dark ? surf : mix(surf, '#000', .02), 4.7);
    var grad2 = mix(pri, acc, 0.55);
    return {
      dark: dark, fondo: fondo, tinta: tinta, pri: pri, acc: acc, surf: surf, muted: muted,
      line: mix(fondo, tinta, dark ? 0.2 : 0.13),
      priT: legible(pri, dark ? surf : fondo, 4.6),
      onPri: ink(pri), onAcc: ink(acc), grad2: grad2, onGrad: inkFor([pri, grad2])
    };
  }

  /* =====================================================
     LOGO
     ===================================================== */
  var STOP = ['de', 'del', 'la', 'el', 'los', 'las', 'y', 'e', '&', 'co', 'cafe', 'café'];
  function iniciales(n) {
    var w = String(n || '').trim().split(/\s+/).filter(Boolean);
    var sig = w.filter(function (x) { return STOP.indexOf(x.toLowerCase()) < 0; });
    if (!sig.length) sig = w;
    return sig.slice(0, 2).map(function (x) { return x[0]; }).join('').toUpperCase() || 'MN';
  }
  var FORMA_SVG = {
    circulo: '<circle cx="24" cy="24" r="23"/>',
    cuadro: '<rect x="1" y="1" width="46" height="46" rx="12"/>',
    hexagono: '<path d="M24 1.5l19.5 11.25v22.5L24 46.5 4.5 35.25v-22.5z"/>',
    escudo: '<path d="M24 1.5L44.5 8v15c0 12.5-8.7 20.3-20.5 23.5C12.2 43.3 3.5 35.5 3.5 23V8z"/>',
    gota: '<path d="M24 1.5c12.4 0 22.5 10.1 22.5 22.5S36.4 46.5 24 46.5 1.5 36.4 1.5 24V1.5z"/>'
  };
  function imgOk(s) { return typeof s === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(s); }
  function letra(p) { return D.LETRAS[p.letra] || D.LETRAS.moderna; }
  /* Símbolo del logo en SVG (48×48). o.fill: color de la forma, o.ink: color del ícono */
  function markSVG(p, o) {
    o = o || {};
    var m = p.marca, t = tokens(p);
    if (m.logo === 'imagen' && imgOk(m.img)) {
      return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 48 48" role="img" aria-label="' + esc(m.nombre) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + '><image href="' + esc(m.img) + '" xlink:href="' + esc(m.img) + '" x="0" y="0" width="48" height="48" preserveAspectRatio="xMidYMid meet"/></svg>';
    }
    var forma = FORMA_SVG[m.forma] ? m.forma : 'ninguna';
    var fill = o.fill || t.pri, inkc = forma === 'ninguna' ? (o.fill || t.priT) : (o.ink || ink(fill));
    var L = letra(p), ic = D.ICONOS[m.icono] || D.ICONOS.iniciales, body;
    if (m.icono === 'iniciales' || !ic.p) {
      var ini = iniciales(m.nombre);
      body = '<text x="24" y="25" text-anchor="middle" dominant-baseline="central" font-family="' + esc(L.t) + '" font-weight="' + (L.w >= 700 ? 800 : 400) + '" font-size="' + (ini.length > 1 ? (forma === 'ninguna' ? 26 : 19) : 24) + '" fill="' + inkc + '">' + esc(ini) + '</text>';
    } else {
      body = forma === 'ninguna'
        ? '<g transform="translate(4 4) scale(1.667)" fill="none" stroke="' + inkc + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ic.p + '</g>'
        : '<g transform="translate(11 11) scale(1.083)" fill="none" stroke="' + inkc + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ic.p + '</g>';
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" role="img" aria-label="' + esc(m.nombre) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + '>' +
      (forma !== 'ninguna' ? '<g fill="' + fill + '">' + FORMA_SVG[forma] + '</g>' : '') + body + '</svg>';
  }
  /* Logo horizontal como SVG descargable (símbolo + nombre) */
  var measureCtx = null;
  function textWidth(txt, font) {
    measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
    measureCtx.font = font; return measureCtx.measureText(txt).width;
  }
  function logoSVG(p, o) {
    o = o || {};
    var t = tokens(p), L = letra(p), nombre = L.up ? p.marca.nombre.toUpperCase() : p.marca.nombre;
    var fs = 30, w = Math.ceil(textWidth(nombre, (L.w >= 700 ? 800 : 400) + ' ' + fs + 'px ' + L.t)) + 8;
    var color = o.txt || t.tinta, mark = markSVG(p, { fill: o.fill, ink: o.ink }).replace('<svg ', '<svg x="0" y="4" width="56" height="56" ');
    var W = 56 + 14 + w + (o.bg ? 32 : 0), pad = o.bg ? 16 : 0;
    return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ' + W + ' ' + (64 + pad * 2) + '" width="' + W + '" height="' + (64 + pad * 2) + '">' +
      (o.bg ? '<rect width="100%" height="100%" rx="12" fill="' + o.bg + '"/>' : '') +
      '<g transform="translate(' + pad + ' ' + pad + ')">' + mark +
      '<text x="70" y="33" dominant-baseline="central" font-family="' + esc(L.t) + '" font-weight="' + (L.w >= 700 ? 800 : 400) + '" font-size="' + fs + '" letter-spacing="' + (L.ls === '0' ? 0 : parseFloat(L.ls) * fs) + '" fill="' + color + '">' + esc(nombre) + '</text></g></svg>';
  }

  /* =====================================================
     PÁGINA GENERADA (vista previa y descarga)
     ===================================================== */
  var RAD = { recto: ['4px', '6px'], suave: ['12px', '18px'], pildora: ['999px', '26px'] };
  function waLink(p, msg) {
    var d = digits(p.textos.whatsapp);
    return d.length === 10 ? 'https://wa.me/52' + d + '?text=' + encodeURIComponent(msg || ('Hola ' + p.marca.nombre + ', vi su página y quiero información.')) : '#contacto';
  }
  function precio(v) {
    var s = String(v == null ? '' : v).trim();
    if (s === '') return '';
    var n = parseFloat(s.replace(/[$,\s]/g, ''));
    if (isFinite(n) && /^[$\d.,\s]+$/.test(s)) return n === 0 ? 'Sin costo' : '$' + new Intl.NumberFormat('es-MX').format(n);
    return s;
  }
  function siteHTML(p, o) {
    o = o || {};
    var t = tokens(p), L = letra(p), x = p.textos, m = p.marca, R = RAD[p.boton.forma] || RAD.suave;
    var on = p.secciones.filter(function (s) { return s.on && D.SECCIONES[s.k]; }).map(function (s) { return s.k; });
    var btnBg = t.pri, btnInk = t.onPri, btnBorder = 'transparent';
    if (p.boton.relleno === 'contorno') { btnBg = 'transparent'; btnInk = t.priT; btnBorder = t.priT; }
    if (p.boton.relleno === 'degradado') { btnBg = 'linear-gradient(135deg,' + t.pri + ',' + t.grad2 + ')'; btnInk = t.onGrad; }
    var shadow = p.boton.sombra && p.boton.relleno !== 'contorno' ? '0 12px 26px -14px ' + alpha(t.pri, 0.9) : 'none';
    var wa = waLink(p), ext = wa.charAt(0) === 'h' ? ' target="_blank" rel="noopener"' : '';
    var waIco = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.8A8 8 0 1112 20a8 8 0 01-4-1.1z"/></svg>';
    var dir = [x.direccion, x.colonia ? 'Col. ' + x.colonia : '', 'Tulancingo, Hgo.'].filter(Boolean).join(', ');
    var css = [
      ':root{--bg:' + t.fondo + ';--ink:' + t.tinta + ';--surf:' + t.surf + ';--muted:' + t.muted + ';--line:' + t.line + ';--pri:' + t.pri + ';--pri-t:' + t.priT + ';--on-pri:' + t.onPri + ';--acc:' + t.acc + ';--on-acc:' + t.onAcc + ';--r:' + R[0] + ';--rc:' + R[1] + ';--ft:' + L.t + ';--fb:' + L.b + '}',
      '*,*::before,*::after{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:76px;-webkit-text-size-adjust:100%}',
      'body{margin:0;font:17px/1.6 var(--fb);color:var(--ink);background:var(--bg)}img,svg{display:block;max-width:100%}',
      'h1,h2,h3{font-family:var(--ft);font-weight:' + L.w + ';letter-spacing:' + L.ls + ';line-height:1.12;margin:0 0 .45em;' + (L.up ? 'text-transform:uppercase;' : '') + '}',
      'p{margin:0 0 1em}a{color:var(--pri-t)}:focus-visible{outline:3px solid var(--pri-t);outline-offset:3px}',
      '.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
      '.wrap{width:min(1120px,100% - 40px);margin-inline:auto}',
      '.top{position:sticky;top:0;z-index:5;background:' + alpha(t.fondo, 0.92) + ';backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}',
      '.top .wrap{display:flex;align-items:center;gap:14px;min-height:68px}',
      '.logo{display:flex;align-items:center;gap:10px;min-width:0;text-decoration:none;color:var(--ink);font-family:var(--ft);font-weight:' + L.w + ';font-size:' + (L.n === 'Firma' ? '1.5rem' : '1.15rem') + ';letter-spacing:' + L.ls + ';' + (L.up ? 'text-transform:uppercase;' : '') + '}',
      '.logo span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.logo svg{flex:none;width:42px;height:42px}',
      '.menu{display:none;gap:2px;margin-left:auto}.menu a{color:var(--ink);text-decoration:none;padding:8px 12px;border-radius:var(--r);font-weight:600;font-size:.95rem}.menu a:hover{background:var(--surf)}',
      '.top .btn{margin-left:auto;flex:none}@media(min-width:900px){.menu{display:flex}.top .btn{margin-left:6px}}@media(max-width:420px){.top .btn .t{display:none}.top .btn{width:48px;padding:0}}',
      '.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:50px;padding:0 24px;border-radius:var(--r);font-weight:700;font-size:1rem;text-decoration:none;border:2px solid ' + btnBorder + ';background:' + btnBg + ';color:' + btnInk + ';box-shadow:' + shadow + ';transition:transform .15s}.btn:hover{transform:translateY(-2px)}',
      '.btn--sm{min-height:46px;padding:0 16px;font-size:.92rem}',
      '.btn2{display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:0 22px;border-radius:var(--r);font-weight:700;text-decoration:none;color:var(--ink);border:2px solid var(--line);background:transparent}',
      '.hero{position:relative;overflow:hidden;padding:56px 0 64px;background:radial-gradient(circle at 88% 12%,' + alpha(t.acc, t.dark ? 0.22 : 0.32) + ',transparent 42%),linear-gradient(180deg,var(--bg),var(--surf))}',
      '.hero .wrap{display:grid;gap:36px;align-items:center}@media(min-width:900px){.hero .wrap{grid-template-columns:1.25fr .75fr}.hero{padding:88px 0 96px}}',
      '.kicker{display:inline-block;color:var(--pri-t);font-weight:700;text-transform:uppercase;letter-spacing:.12em;font-size:.8rem;margin-bottom:14px}',
      '.hero h1{font-size:clamp(2.2rem,1.3rem + 3.4vw,4rem)}.lead{font-size:1.15rem;color:var(--muted);max-width:34em}',
      '.acts{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}',
      '.art{display:grid;place-items:center}.blob{width:min(300px,62vw);aspect-ratio:1;display:grid;place-items:center;border-radius:44% 56% 62% 38%/42% 40% 60% 58%;background:var(--acc);box-shadow:0 30px 60px -30px ' + alpha(t.pri, 0.7) + '}.blob svg{width:56%;height:auto}',
      'section.s{padding:64px 0}.s--alt{background:var(--surf)}.sh{max-width:40em;margin-bottom:28px}.sh h2{font-size:clamp(1.7rem,1.2rem + 1.8vw,2.6rem)}.sh p{color:var(--muted);margin:0}',
      '.cards{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}',
      '.card{display:flex;flex-direction:column;gap:4px;background:var(--surf);border:1px solid var(--line);border-radius:var(--rc);padding:22px}.s--alt .card{background:var(--bg)}',
      '.card h3{font-size:1.2rem;margin:0}.card p{color:var(--muted);margin:0}.price{margin-top:auto;padding-top:12px;font-family:var(--ft);font-weight:' + L.w + ';font-size:1.55rem;color:var(--pri-t)}',
      '.ic{width:46px;height:46px;border-radius:min(var(--r),14px);display:grid;place-items:center;background:var(--acc);color:var(--on-acc);margin-bottom:10px}.ic svg{width:24px;height:24px}',
      '.gal{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:900px){.gal{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '.tile{position:relative;aspect-ratio:4/3;border-radius:var(--rc);overflow:hidden;display:flex;align-items:flex-end;padding:12px}.tile svg{position:absolute;right:-8%;top:-10%;width:70%;height:auto;opacity:.22}',
      '.tile span{position:relative;background:var(--bg);color:var(--ink);font-weight:700;font-size:.85rem;padding:4px 10px;border-radius:var(--r);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.two{display:grid;gap:28px;align-items:start}@media(min-width:900px){.two{grid-template-columns:1fr 1fr}}',
      '.hor{list-style:none;padding:0;margin:0;border-top:1px solid var(--line)}.hor li{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-bottom:1px solid var(--line)}.hor b{font-weight:700}',
      '.map{border-radius:var(--rc);overflow:hidden;border:1px solid var(--line)}.map svg{width:100%;height:auto}',
      '.band{background:var(--pri);color:var(--on-pri);border-radius:var(--rc);padding:44px 24px;text-align:center}.band h2{font-size:clamp(1.7rem,1.2rem + 1.8vw,2.6rem)}.band p{opacity:.92;max-width:32em;margin:0 auto 22px}',
      '.band .btn{background:var(--on-pri);color:var(--pri);border-color:transparent;box-shadow:none}.band a.tel{display:block;margin-top:16px;color:var(--on-pri);font-weight:600}',
      'footer{padding:32px 0 40px;border-top:1px solid var(--line);color:var(--muted);font-size:.92rem}footer .wrap{display:flex;gap:10px 24px;flex-wrap:wrap;justify-content:space-between}',
      '@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.btn{transition:none}}'
    ].join('\n');

    var mk = markSVG(p);
    var nav = on.filter(function (k) { return k !== 'hero'; }).slice(0, 5).map(function (k) { return '<a href="#' + k + '">' + esc(NAV[k]) + '</a>'; }).join('');
    var parts = [];
    var alt = false;
    on.forEach(function (k) {
      var cls = 's' + (k !== 'hero' && k !== 'contacto' && (alt = !alt) ? ' s--alt' : '');
      if (k === 'hero') {
        parts.push('<section class="hero" id="inicio"><div class="wrap"><div><span class="kicker">' + esc(m.eslogan) + '</span><h1>' + esc(x.titulo) + '</h1><p class="lead">' + esc(x.texto) + '</p>' +
          '<div class="acts"><a class="btn" href="' + esc(wa) + '"' + ext + '>' + waIco + esc(x.cta || 'Escríbenos') + '</a>' + (on.indexOf('servicios') >= 0 ? '<a class="btn2" href="#servicios">Ver precios</a>' : '') + '</div></div>' +
          '<div class="art" aria-hidden="true"><div class="blob">' + markSVG(p, { fill: t.pri }).replace(/ role="img" aria-label="[^"]*"/, '') + '</div></div></div></section>');
      } else if (k === 'servicios') {
        parts.push('<section class="' + cls + '" id="servicios"><div class="wrap"><div class="sh"><h2>Servicios y precios</h2><p>Precios en pesos mexicanos. Pregunta por paquetes.</p></div><div class="cards">' +
          (x.servicios || []).filter(function (s) { return s.n; }).map(function (s) { var pr = precio(s.p); return '<article class="card"><h3>' + esc(s.n) + '</h3>' + (s.d ? '<p>' + esc(s.d) + '</p>' : '') + (pr ? '<div class="price">' + esc(pr) + '</div>' : '') + '</article>'; }).join('') + '</div></div></section>');
      } else if (k === 'beneficios') {
        var ics = ['<path d="M5 12l5 5L19 7"/>', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'];
        parts.push('<section class="' + cls + '" id="beneficios"><div class="wrap"><div class="sh"><h2>Por qué elegirnos</h2></div><div class="cards">' +
          (x.beneficios || []).filter(function (b) { return b.t; }).map(function (b, i) { return '<article class="card"><div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ics[i % 3] + '</svg></div><h3>' + esc(b.t) + '</h3>' + (b.d ? '<p>' + esc(b.d) + '</p>' : '') + '</article>'; }).join('') + '</div></div></section>');
      } else if (k === 'galeria') {
        var bgs = [t.pri, t.acc, mix(t.pri, t.fondo, 0.55), t.tinta, mix(t.acc, t.fondo, 0.4), mix(t.pri, t.acc, 0.5)];
        var caps = (x.servicios || []).map(function (s) { return s.n; }).filter(Boolean).concat(['Nuestro local', 'El equipo', 'Detalles']);
        var icoP = (D.ICONOS[m.icono] || {}).p || D.ICONOS.estrella.p;
        parts.push('<section class="' + cls + '" id="galeria"><div class="wrap"><div class="sh"><h2>Galería</h2><p>Aquí van las fotos de tus trabajos, productos y local.</p></div><div class="gal">' +
          bgs.map(function (b, i) { var pat = i % 2 ? 'repeating-linear-gradient(45deg,' + alpha(ink(b), .07) + ' 0 10px,transparent 10px 22px),' : 'radial-gradient(circle at 20% 80%,' + alpha(ink(b), .12) + ',transparent 50%),'; return '<figure class="tile" style="margin:0;background:' + pat + b + '"><svg viewBox="0 0 24 24" fill="none" stroke="' + ink(b) + '" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icoP + '</svg><span>' + esc(caps[i % caps.length]) + '</span></figure>'; }).join('') + '</div></div></section>');
      } else if (k === 'horario') {
        parts.push('<section class="' + cls + '" id="horario"><div class="wrap two"><div class="sh"><h2>Horario</h2><p>Si vas a venir de lejos, escríbenos antes para confirmar.</p></div><ul class="hor">' +
          (x.horario || []).filter(function (r) { return r.d; }).map(function (r) { return '<li><b>' + esc(r.d) + '</b><span>' + esc(r.h) + '</span></li>'; }).join('') + '</ul></div></section>');
      } else if (k === 'ubicacion') {
        var q = encodeURIComponent([x.direccion, x.colonia, 'Tulancingo, Hidalgo'].filter(Boolean).join(', '));
        parts.push('<section class="' + cls + '" id="ubicacion"><div class="wrap two"><div class="sh"><h2>Cómo llegar</h2><p><b>' + esc(dir) + '</b></p>' + (x.referencia ? '<p>' + esc(x.referencia) + '</p>' : '') +
          '<div class="acts"><a class="btn2" href="https://www.google.com/maps/search/?api=1&amp;query=' + q + '" target="_blank" rel="noopener">Abrir en Google Maps</a></div></div>' + mapaSVG(t) + '</div></section>');
      } else if (k === 'contacto') {
        parts.push('<section class="s" id="contacto"><div class="wrap"><div class="band"><h2>¿Platicamos?</h2><p>Escríbenos por WhatsApp y te respondemos en horario de atención.</p><a class="btn" href="' + esc(wa) + '"' + ext + '>' + waIco + esc(x.cta || 'Escríbenos') + '</a>' +
          (digits(x.whatsapp).length === 10 ? '<a class="tel" href="tel:+52' + digits(x.whatsapp) + '">Tel. ' + esc(telTxt(x.whatsapp)) + '</a>' : '') + '</div></div></section>');
      }
    });
    var preview = o.preview ? '<script>(function(){var y=' + (+o.y || 0) + ',ir=' + JSON.stringify(o.ir || '') + ';addEventListener("load",function(){var e=ir&&document.getElementById(ir);if(e)e.scrollIntoView();else scrollTo(0,y)});var tm;addEventListener("scroll",function(){clearTimeout(tm);tm=setTimeout(function(){parent.postMessage({cv:"y",y:scrollY},"*")},80)});document.addEventListener("click",function(ev){var a=ev.target.closest("a");if(!a)return;var hr=a.getAttribute("href")||"";if(hr.charAt(0)==="#"){ev.preventDefault();var el=document.getElementById(hr.slice(1));if(el)el.scrollIntoView({behavior:"smooth"});}});addEventListener("message",function(ev){if(ev.data&&ev.data.cv==="ir"){var el=document.getElementById(ev.data.id);if(el)el.scrollIntoView({behavior:"smooth"});}})})();<\/script>' : '';
    return '<!DOCTYPE html>\n<html lang="es-MX">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(m.nombre + (m.eslogan ? ' · ' + m.eslogan : '')) + '</title>\n<meta name="description" content="' + esc(x.texto) + '">\n<meta name="theme-color" content="' + t.pri + '">\n<meta name="generator" content="Constructor Visual de DigiPyme">\n' +
      '<link rel="icon" href="data:image/svg+xml,' + encodeURIComponent(markSVG(p)) + '">\n<style>\n' + css + '\n</style>\n</head>\n<body>\n' +
      '<header class="top"><div class="wrap"><a class="logo" href="#inicio" aria-label="' + esc(m.nombre) + ', inicio">' + mk.replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"') + '<span>' + esc(m.nombre) + '</span></a><nav class="menu" aria-label="Secciones">' + nav + '</nav>' +
      '<a class="btn btn--sm" href="' + esc(wa) + '"' + ext + ' aria-label="' + esc(x.cta || 'Escríbenos') + ' por WhatsApp">' + waIco + '<span class="t">WhatsApp</span></a></div></header>\n<main>\n' +
      (on.indexOf('hero') < 0 ? '<h1 class="sr">' + esc(m.nombre) + '</h1>' : '') + parts.join('\n') + '\n</main>\n' +
      '<footer><div class="wrap"><span><b>' + esc(m.nombre) + '</b> · ' + esc(dir) + '</span><span>© ' + new Date().getFullYear() + ' · Página hecha con DigiPyme</span></div></footer>\n' + preview + '\n</body>\n</html>\n';
  }
  var NAV = { servicios: 'Servicios', beneficios: 'Nosotros', galeria: 'Galería', horario: 'Horario', ubicacion: 'Ubicación', contacto: 'Contacto' };
  function mapaSVG(t) {
    var road = t.dark ? mix(t.surf, '#ffffff', 0.12) : '#ffffff', blk = t.dark ? mix(t.fondo, '#ffffff', 0.04) : mix(t.surf, t.tinta, 0.05);
    return '<div class="map"><svg viewBox="0 0 400 260" role="img" aria-label="Mapa de referencia de la ubicación"><rect width="400" height="260" fill="' + blk + '"/>' +
      '<g stroke="' + road + '" stroke-linecap="square"><path d="M0 70h400M0 170h400M90 0v260M230 0v260M330 0v260" stroke-width="16"/><path d="M-20 250L420 20" stroke-width="24"/></g>' +
      '<g fill="' + alpha(t.acc, 0.45) + '"><rect x="248" y="88" width="66" height="66" rx="8"/></g>' +
      '<g transform="translate(160 78)"><path d="M18 46S2 31 2 18a16 16 0 0132 0c0 13-16 28-16 28z" fill="' + t.pri + '" stroke="' + road + '" stroke-width="3"/><circle cx="18" cy="18" r="6" fill="' + t.onPri + '"/></g></svg></div>';
  }

  /* =====================================================
     DATOS
     ===================================================== */
  function nuevoDiseno(base, extra) {
    var p = clone(D.PLANTILLAS[base] || D.PLANTILLAS.blanco);
    p.id = DP.uid(); p.base = base; p.creado = p.editado = Date.now(); p.nombreDiseno = p.marca.nombre;
    return Object.assign(p, extra || {});
  }
  function seed(api) {
    var now = Date.now();
    var a = nuevoDiseno('cafeteria', { editado: now - 3 * 3600e3, creado: now - 2 * DAY });
    a.nombreDiseno = 'La Neblina · propuesta 2'; a.color.acc = '#d9a05b';
    var b = nuevoDiseno('floreria', { editado: now - 26 * 3600e3, creado: now - 3 * DAY });
    b.marca.nombre = 'Azahar Flores'; b.nombreDiseno = 'Azahar Flores'; b.boton.relleno = 'solido';
    api.set('disenos', [a, b]);
    var folio = 100;
    api.set('solicitudes', D.SOLICITUDES.map(function (s, i) {
      var d = nuevoDiseno(s.base);
      return { id: DP.uid(), folio: 'CV-' + (++folio), creada: now - s.dias * DAY, contacto: s.contacto, tel: s.tel, negocio: d.marca.nombre, giro: d.giro, necesita: s.necesita, comentario: s.comentario, estado: s.estado,
        notas: s.notas.map(function (n, j) { return { t: n, f: now - s.dias * DAY + (j + 1) * 3 * 3600e3 }; }), diseno: d, cambio: now - s.dias * DAY + i };
    }));
    api.set('folio', folio);
    api.set('ultimo', a.id);
  }
  var S = DP.store('constructor', seed);
  var disenos = function () { return S.get('disenos', []); };
  var solicitudes = function () { return S.get('solicitudes', []); };
  var getD = function (id) { return disenos().find(function (d) { return d.id === id; }); };
  function saveD(p) {
    S.update('disenos', function (arr) { var i = arr.findIndex(function (d) { return d.id === p.id; }); if (i < 0) arr.unshift(p); else arr[i] = p; return arr; }, []);
  }

  /* =====================================================
     MINIATURA
     ===================================================== */
  function mini(p) {
    var t = tokens(p), L = letra(p);
    var st = '--p:' + t.pri + ';--a:' + t.acc + ';--f:' + t.fondo + ';--t:' + t.tinta + ';--pt:' + t.priT + ';--op:' + t.onPri + ';--s:' + t.surf + ';--ft:' + L.t + ';--fw:' + L.w + ';--r:' + (RAD[p.boton.forma] || RAD.suave)[0] + (L.up ? ';--up:uppercase' : '');
    var bcls = 'mini__btn mini__btn--' + esc(p.boton.relleno);
    return raw('<div class="mini" style="' + esc(st) + '" aria-hidden="true"><div class="mini__top">' + markSVG(p) + '<b>' + esc(p.marca.nombre) + '</b></div>' +
      '<div class="mini__body"><span class="mini__k">' + esc(p.marca.eslogan) + '</span><b class="mini__h">' + esc(p.textos.titulo) + '</b><span class="' + bcls + '">' + esc(p.textos.cta || 'Escríbenos') + '</span></div>' +
      '<div class="mini__blob">' + markSVG(p, { fill: t.pri }) + '</div></div>');
  }
  function dots(p) { var c = p.color; return raw('<span class="dots" aria-hidden="true">' + [c.pri, c.acc, c.fondo, c.tinta].map(function (x) { return '<i style="background:' + esc(hx(x) || '#000') + '"></i>'; }).join('') + '</span>'); }

  /* =====================================================
     INICIO: plantillas y mis diseños
     ===================================================== */
  function renderInicio() {
    DP.html($('.js-tpls'), h`${D.PLANTILLA_ORDEN.map(function (k) {
      var p = D.PLANTILLAS[k];
      return h`<button type="button" class="tpl" data-tpl="${k}" aria-label="${'Usar plantilla de ' + p.giro + ': ' + p.marca.nombre}">${mini(p)}<span class="tpl__name"><b>${p.giro}</b><span class="muted small">${D.LETRAS[p.letra].n} · ${D.FORMAS[p.marca.forma]}</span></span></button>`;
    })}<button type="button" class="tpl tpl--blank" data-tpl="blanco"><span class="tpl__plus">${DP.icon('plus')}</span><span class="tpl__name"><b>Desde cero</b><span class="muted small">Empieza con lo básico</span></span></button>`);
    var list = disenos().slice().sort(function (a, b) { return b.editado - a.editado; });
    $('.js-ndis').textContent = list.length ? list.length + (list.length === 1 ? ' diseño guardado' : ' diseños guardados') : '';
    DP.html($('.js-mine'), list.length ? h`${list.map(function (p) {
      return h`<article class="dz">
        <a class="dz__shot" href="${'#editor/' + p.id}" aria-label="${'Abrir ' + p.nombreDiseno + ' en el editor'}">${mini(p)}</a>
        <div class="dz__info"><div class="row row--between"><h3>${p.nombreDiseno}</h3>${dots(p)}</div>
        <p class="muted small">${p.giro} · editado ${DP.ago(p.editado)}${p.enviado ? raw(' · <span class="badge badge--ok">Enviado ' + esc(p.enviado) + '</span>') : ''}</p>
        <div class="row dz__acts"><a class="b b--sm b--pri" href="${'#editor/' + p.id}">${DP.icon('edit')}Editar</a><a class="b b--sm" href="${'#kit/' + p.id}">Hoja de marca</a>
        <button type="button" class="b b--sm b--icon" data-dup="${p.id}" aria-label="${'Duplicar ' + p.nombreDiseno}" title="Duplicar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/></svg></button>
        <button type="button" class="b b--sm b--icon" data-ren="${p.id}" aria-label="${'Renombrar ' + p.nombreDiseno}" title="Renombrar">${DP.icon('edit')}</button>
        <button type="button" class="b b--sm b--icon b--bad" data-del="${p.id}" aria-label="${'Borrar ' + p.nombreDiseno}" title="Borrar">${DP.icon('trash')}</button></div></div>
      </article>`;
    })}` : h`<div class="empty card card--flat">${DP.icon('star')}<p><b>Aún no tienes diseños.</b><br>Elige una plantilla de arriba para empezar; se guarda sola.</p></div>`);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tpl]');
    if (b) { var p = nuevoDiseno(b.dataset.tpl); saveD(p); location.hash = '#editor/' + p.id; DP.toast('Plantilla lista: cámbiale lo que quieras', 'ok'); return; }
    b = e.target.closest('[data-dup]');
    if (b) { var o = getD(b.dataset.dup); if (!o) return; var c = clone(o); c.id = DP.uid(); c.creado = c.editado = Date.now(); c.nombreDiseno = o.nombreDiseno + ' (copia)'; delete c.enviado; saveD(c); DP.toast('Diseño duplicado', 'ok'); return; }
    b = e.target.closest('[data-ren]');
    if (b) { renombrar(b.dataset.ren); return; }
    b = e.target.closest('[data-del]');
    if (b) {
      var d = getD(b.dataset.del); if (!d) return;
      DP.confirm('¿Borrar el diseño “' + d.nombreDiseno + '”? No se puede deshacer.', 'Borrar').then(function (ok) {
        if (!ok) return; S.update('disenos', function (arr) { return arr.filter(function (x) { return x.id !== d.id; }); }, []); DP.toast('Diseño borrado');
      });
    }
  });
  function renombrar(id) {
    var d = getD(id); if (!d) return;
    DP.modal({ title: 'Nombre del diseño', body: h`<label class="field"><span>Nombre para identificarlo</span><input class="in" name="n" maxlength="60" value="${d.nombreDiseno}" required></label><p class="muted small">Solo lo ves tú; no cambia el nombre del negocio.</p>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Guardar', kind: 'pri', value: function (body) { var v = $('[name=n]', body).value.trim(); if (!v) { $('[name=n]', body).focus(); return false; } return v; } }]
    }).then(function (v) { if (!v) return; var x = getD(id); x.nombreDiseno = v; saveD(x); if (cur && cur.id === id) { cur.nombreDiseno = v; renderEdHead(); } DP.toast('Nombre guardado', 'ok'); });
  }

  /* =====================================================
     EDITOR
     ===================================================== */
  var cur = null, hist = [], hi = -1, tab = 'marca', dev = 'cel', lastY = 0, irA = '', mobileMode = 'editar', paletaLogo = null;
  var saveT, histT, prevT;
  function abrirEditor(id) {
    var p = id && getD(id);
    if (!p) { var last = getD(S.get('ultimo')) || disenos().sort(function (a, b) { return b.editado - a.editado; })[0]; if (last) { location.replace('#editor/' + last.id); return; } }
    if (!p) { DP.html($('.js-editor'), h`<div class="empty card">${DP.icon('edit')}<p><b>No hay ningún diseño abierto.</b></p><a class="b b--pri" href="#inicio">Elegir una plantilla</a></div>`); $('.js-edhead').innerHTML = ''; cur = null; return; }
    if (!cur || cur.id !== p.id) { cur = clone(p); hist = [JSON.stringify(cur)]; hi = 0; lastY = 0; paletaLogo = null; }
    S.set('ultimo', p.id);
    if (!$('.js-editor .ed')) buildEditor();
    renderEdHead(); renderPanel(); preview(true);
  }
  function buildEditor() {
    DP.html($('.js-editor'), h`<div class="ed ${'is-' + mobileMode}">
      <div class="ed__mode seg no-print" role="tablist" aria-label="Modo"><button type="button" role="tab" data-mode="editar">Editar</button><button type="button" role="tab" data-mode="ver">Vista previa</button></div>
      <div class="ed__panel card"><div class="ed__tabs chips" role="tablist" aria-label="Qué quieres cambiar">${[['marca', 'Logo'], ['color', 'Colores'], ['letra', 'Letras'], ['estilo', 'Botones'], ['secciones', 'Secciones'], ['contenido', 'Textos']].map(function (x) { return h`<button type="button" class="chip" role="tab" data-tab="${x[0]}">${x[1]}</button>`; })}</div><div class="ed__body js-panel" role="tabpanel"></div></div>
      <div class="ed__pv"><div class="pv__bar"><div class="seg" role="group" aria-label="Tamaño de la vista previa"><button type="button" data-dev="cel" aria-label="Vista de celular">${raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>')}Celular</button><button type="button" data-dev="pc" aria-label="Vista de computadora">${raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>')}PC</button></div>
        <button type="button" class="b b--sm js-open">Abrir en pestaña</button></div>
        <div class="pv js-pv"><iframe class="js-frame" title="Vista previa de la página" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" loading="lazy"></iframe></div></div>
    </div>`);
    new ResizeObserver(fitPv).observe($('.js-pv'));
  }
  function renderEdHead() {
    if (!cur) return;
    DP.html($('.js-edhead'), h`<div><p class="kicker">Editor · ${cur.giro}</p><h1 id="e-title" class="ed__title"><button type="button" class="linkish" data-ren="${cur.id}" title="Cambiar nombre">${cur.nombreDiseno}${DP.icon('edit')}</button></h1><p class="muted small js-saved" aria-live="polite">Se guarda solo</p></div>
      <div class="row ed__acts"><div class="row"><button type="button" class="b b--sm b--icon js-undo" aria-label="Deshacer" title="Deshacer (Ctrl+Z)" ${hi <= 0 ? raw('disabled') : ''}>${raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/></svg>')}</button><button type="button" class="b b--sm b--icon js-redo" aria-label="Rehacer" title="Rehacer (Ctrl+Y)" ${hi >= hist.length - 1 ? raw('disabled') : ''}>${raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 000 10h3"/></svg>')}</button></div>
      <button type="button" class="b b--sm js-dl">${raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>')}HTML</button><a class="b b--sm" href="${'#kit/' + cur.id}">Hoja de marca</a><button type="button" class="b b--sm b--pri js-send">${DP.icon('wa')}Enviar a DigiPyme</button></div>`);
  }
  function setTab(k) { tab = k; renderPanel(); }
  function field(label, path, val, o) {
    o = o || {};
    var id = 'f-' + path.replace(/\W/g, '-');
    if (o.area) return h`<label class="field" for="${id}"><span>${label}</span><textarea class="in" id="${id}" data-p="${path}" maxlength="${o.max || 240}" rows="${o.rows || 3}">${val}</textarea></label>`;
    return h`<label class="field" for="${id}"><span>${label}</span><input class="in" id="${id}" data-p="${path}" value="${val}" maxlength="${o.max || 80}" ${raw(o.attrs || '')} placeholder="${o.ph || ''}"></label>`;
  }
  function opt(name, val, cur, label, extra) {
    return h`<button type="button" class="opt ${extra || ''}" data-set="${name}" data-v="${val}" aria-pressed="${String(cur === val)}">${label}</button>`;
  }
  function renderPanel() {
    if (!cur) return;
    $$('.ed__tabs [data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); });
    var p = cur, m = p.marca, t = tokens(p), body;
    if (tab === 'marca') {
      body = h`${field('Nombre del negocio', 'marca.nombre', m.nombre, { max: 40, attrs: 'required autocomplete="organization"' })}
        ${field('Frase o eslogan', 'marca.eslogan', m.eslogan, { max: 60 })}
        <div class="field"><span>Tipo de logo</span><div class="seg" role="group" aria-label="Tipo de logo">${opt('marca.logo', 'texto', m.logo, 'Símbolo y nombre')}${opt('marca.logo', 'imagen', m.logo, 'Subir mi logo')}</div></div>
        ${m.logo === 'imagen' ? h`<div class="upl">
            <div class="upl__prev">${imgOk(m.img) ? raw('<img src="' + esc(m.img) + '" alt="Tu logo">') : DP.icon('plus')}</div>
            <div><label class="b b--sm upl__btn"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" class="js-file sr">${imgOk(m.img) ? 'Cambiar imagen' : 'Elegir imagen'}</label>
            <p class="muted small">PNG, JPG o SVG. Se queda en tu equipo; se reduce a 320 px.</p>${imgOk(m.img) ? h`<button type="button" class="b b--sm b--ghost b--bad js-noimg">Quitar imagen</button>` : ''}</div></div>
            ${paletaLogo ? h`<div class="card card--flat fromlogo"><p class="lbl">Colores de tu logo</p><div class="row">${paletaLogo.map(function (c) { return h`<span class="sw" style="${'background:' + c}" title="${c}"></span>`; })}</div><button type="button" class="b b--sm js-uselogo">Usar estos colores</button></div>` : ''}`
        : h`<div class="field"><span id="l-ico">Símbolo</span><div class="icos" role="group" aria-labelledby="l-ico">${Object.keys(D.ICONOS).map(function (k) {
              var tmp = clone(p); tmp.marca.icono = k;
              return h`<button type="button" class="ico" data-set="marca.icono" data-v="${k}" aria-pressed="${String(m.icono === k)}" title="${D.ICONOS[k].n}">${raw(markSVG(tmp))}<span class="sr">${D.ICONOS[k].n}</span></button>`;
            })}</div></div>
            <div class="field"><span id="l-forma">Forma</span><div class="opts" role="group" aria-labelledby="l-forma">${Object.keys(D.FORMAS).map(function (k) { return opt('marca.forma', k, m.forma, D.FORMAS[k]); })}</div></div>`}
        <div class="field"><span>Giro</span><select class="in" data-p="giro" aria-label="Giro del negocio">${D.GIROS.map(function (g) { return h`<option ${g === p.giro ? raw('selected') : ''}>${g}</option>`; })}</select></div>
        <div class="logo-prev">${raw(logoSVG(p))}</div>`;
    } else if (tab === 'color') {
      var checks = [['Texto sobre fondo', ratio(p.color.tinta, p.color.fondo), 4.5], ['Letras del botón', ratio(t.onPri, t.pri), 4.5], ['Color principal sobre fondo', ratio(t.pri, t.fondo), 3]];
      var malos = checks.filter(function (c) { return c[1] < c[2]; }).length;
      body = h`<p class="lbl">Paletas sugeridas</p><div class="pals">${D.PALETAS.map(function (pl, i) {
          var act = pl.slice(1).join() === [p.color.pri, p.color.acc, p.color.fondo, p.color.tinta].join();
          return h`<button type="button" class="pal" data-pal="${i}" aria-pressed="${String(act)}"><span class="pal__sw">${pl.slice(1).map(function (c) { return h`<i style="${'background:' + c}"></i>`; })}</span><span>${pl[0]}</span></button>`;
        })}</div>
        <p class="lbl">Tus colores</p>
        <div class="cols4">${[['pri', 'Principal', 'Botones y detalles'], ['acc', 'Acento', 'Fondos de íconos y adornos'], ['fondo', 'Fondo', 'Fondo de la página'], ['tinta', 'Texto', 'Letras principales']].map(function (c) {
          return h`<div class="colf"><label class="colf__sw" style="${'background:' + p.color[c[0]]}"><input type="color" data-p="${'color.' + c[0]}" value="${p.color[c[0]]}" aria-label="${'Elegir color ' + c[1]}"></label>
            <label class="colf__txt"><b>${c[1]}</b><input class="in in--hex" data-hex="${c[0]}" value="${p.color[c[0]]}" maxlength="7" spellcheck="false" aria-label="${'Código HEX del color ' + c[1]}"><span class="muted small">${c[2]}</span></label></div>`;
        })}</div>
        <div class="row"><button type="button" class="b b--sm js-swap">Invertir claro / oscuro</button><button type="button" class="b b--sm js-rand">Sorpréndeme</button></div>
        <div class="checks card card--flat ${malos ? 'is-bad' : 'is-ok'}"><p class="lbl">Contraste (que se lea bien)</p>
          ${checks.map(function (c) { var ok = c[1] >= c[2]; return h`<div class="chk"><span>${c[0]}</span><span class="num">${c[1].toFixed(1)}:1</span><span class="${'badge ' + (ok ? 'badge--ok' : 'badge--bad')}">${ok ? 'Se lee bien' : 'Bajo'}</span></div>`; })}
          ${malos ? h`<button type="button" class="b b--sm b--pri js-fix">Arreglar contraste</button>` : h`<p class="muted small">Cumple con la norma de accesibilidad AA.</p>`}</div>`;
    } else if (tab === 'letra') {
      body = h`<div class="fonts">${Object.keys(D.LETRAS).map(function (k) {
        var L = D.LETRAS[k];
        return h`<button type="button" class="font" data-set="letra" data-v="${k}" aria-pressed="${String(p.letra === k)}"><span class="font__s" style="${'font-family:' + L.t + ';font-weight:' + L.w + ';letter-spacing:' + L.ls + (L.up ? ';text-transform:uppercase' : '')}">${m.nombre || 'Aa'}</span><span class="font__n"><b>${L.n}</b> <span class="muted small">${L.d}</span></span></button>`;
      })}</div><p class="muted small">Se usan letras que ya vienen en celulares y computadoras: la página carga rápido y se ve igual en todos lados.</p>`;
    } else if (tab === 'estilo') {
      body = h`<div class="field"><span id="b-forma">Forma de botones y tarjetas</span><div class="opts" role="group" aria-labelledby="b-forma">${opt('boton.forma', 'recto', p.boton.forma, raw('<i class="shp shp--recto"></i>Recto'))}${opt('boton.forma', 'suave', p.boton.forma, raw('<i class="shp shp--suave"></i>Suave'))}${opt('boton.forma', 'pildora', p.boton.forma, raw('<i class="shp shp--pildora"></i>Píldora'))}</div></div>
        <div class="field"><span id="b-rell">Relleno</span><div class="opts" role="group" aria-labelledby="b-rell">${opt('boton.relleno', 'solido', p.boton.relleno, 'Sólido')}${opt('boton.relleno', 'contorno', p.boton.relleno, 'Contorno')}${opt('boton.relleno', 'degradado', p.boton.relleno, 'Degradado')}</div></div>
        <label class="row field sw-row"><span class="switch"><input type="checkbox" class="js-sombra" ${p.boton.sombra ? raw('checked') : ''}><span></span></span><span>Sombra en botones</span></label>
        <p class="lbl">Así se ven</p><div class="btnprev">${raw(btnSample(p))}</div>`;
    } else if (tab === 'secciones') {
      body = h`<p class="muted small">Activa, apaga y ordena las partes de tu página. Toca una para verla en la vista previa.</p><ol class="secs">${p.secciones.map(function (s, i) {
        var info = D.SECCIONES[s.k];
        return h`<li class="${'sec' + (s.on ? '' : ' is-off')}"><label class="switch" title="${s.on ? 'Ocultar' : 'Mostrar'}"><input type="checkbox" data-sec="${i}" ${s.on ? raw('checked') : ''} aria-label="${'Mostrar ' + info.n}"><span></span></label>
          <button type="button" class="sec__n linkish" data-ir="${s.k}"><b>${info.n}</b><span class="muted small">${info.d}</span></button>
          <span class="sec__mv"><button type="button" class="b b--sm b--icon b--ghost" data-mv="${i}" data-d="-1" aria-label="${'Subir ' + info.n}" ${i === 0 ? raw('disabled') : ''}>${raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>')}</button><button type="button" class="b b--sm b--icon b--ghost" data-mv="${i}" data-d="1" aria-label="${'Bajar ' + info.n}" ${i === p.secciones.length - 1 ? raw('disabled') : ''}>${raw('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>')}</button></span></li>`;
      })}</ol>`;
    } else {
      var x = p.textos;
      body = h`<details class="grp" open><summary>Portada</summary>${field('Título principal', 'textos.titulo', x.titulo, { max: 90 })}${field('Texto de apoyo', 'textos.texto', x.texto, { area: 1, max: 220 })}${field('Texto del botón', 'textos.cta', x.cta, { max: 30 })}</details>
        <details class="grp" data-g="servicios"><summary>Servicios y precios <span class="muted small">(${x.servicios.length})</span></summary>
          ${x.servicios.map(function (s, i) { return h`<fieldset class="item"><legend>Servicio ${i + 1}</legend>${field('Nombre', 'textos.servicios.' + i + '.n', s.n, { max: 40 })}${field('Descripción', 'textos.servicios.' + i + '.d', s.d, { max: 70 })}<div class="item__row">${field('Precio (MXN)', 'textos.servicios.' + i + '.p', s.p, { max: 12, attrs: 'inputmode="decimal"', ph: 'Vacío = sin precio' })}<button type="button" class="b b--sm b--ghost b--bad" data-rm="servicios" data-i="${i}" aria-label="${'Quitar servicio ' + (s.n || i + 1)}">${DP.icon('trash')}Quitar</button></div></fieldset>`; })}
          ${x.servicios.length < 8 ? h`<button type="button" class="b b--sm" data-add="servicios">${DP.icon('plus')}Agregar servicio</button>` : ''}</details>
        <details class="grp" data-g="beneficios"><summary>Por qué elegirnos</summary>
          ${x.beneficios.map(function (b, i) { return h`<fieldset class="item"><legend>Razón ${i + 1}</legend>${field('Título', 'textos.beneficios.' + i + '.t', b.t, { max: 40 })}${field('Detalle', 'textos.beneficios.' + i + '.d', b.d, { max: 80 })}${x.beneficios.length > 1 ? h`<button type="button" class="b b--sm b--ghost b--bad" data-rm="beneficios" data-i="${i}">${DP.icon('trash')}Quitar</button>` : ''}</fieldset>`; })}
          ${x.beneficios.length < 6 ? h`<button type="button" class="b b--sm" data-add="beneficios">${DP.icon('plus')}Agregar razón</button>` : ''}</details>
        <details class="grp" data-g="horario"><summary>Horario</summary>
          ${x.horario.map(function (r, i) { return h`<div class="item__row">${field('Días', 'textos.horario.' + i + '.d', r.d, { max: 30 })}${field('Horas', 'textos.horario.' + i + '.h', r.h, { max: 30 })}<button type="button" class="b b--sm b--icon b--ghost b--bad" data-rm="horario" data-i="${i}" aria-label="${'Quitar ' + (r.d || 'renglón')}">${DP.icon('trash')}</button></div>`; })}
          ${x.horario.length < 7 ? h`<button type="button" class="b b--sm" data-add="horario">${DP.icon('plus')}Agregar renglón</button>` : ''}</details>
        <details class="grp" data-g="ubicacion"><summary>Ubicación y contacto</summary>${field('Calle y número', 'textos.direccion', x.direccion, { max: 70, attrs: 'autocomplete="street-address"' })}${field('Colonia', 'textos.colonia', x.colonia, { max: 40 })}${field('Referencia', 'textos.referencia', x.referencia, { max: 80, ph: 'Ej. frente al mercado' })}
          ${field('WhatsApp del negocio (10 dígitos)', 'textos.whatsapp', x.whatsapp, { max: 14, attrs: 'inputmode="tel" autocomplete="tel-national"', ph: '775 123 4567' })}<p class="muted small js-wahint">${digits(x.whatsapp).length === 10 ? 'Los botones abrirán WhatsApp con este número.' : 'Sin número válido, los botones llevan a la sección de contacto.'}</p></details>`;
    }
    DP.html($('.js-panel'), body);
  }
  function btnSample(p) {
    var t = tokens(p), R = RAD[p.boton.forma] || RAD.suave, st = 'border-radius:' + R[0] + ';';
    if (p.boton.relleno === 'contorno') st += 'background:transparent;color:' + t.priT + ';border:2px solid ' + t.priT + ';';
    else if (p.boton.relleno === 'degradado') st += 'background:linear-gradient(135deg,' + t.pri + ',' + t.grad2 + ');color:' + t.onGrad + ';border:2px solid transparent;';
    else st += 'background:' + t.pri + ';color:' + t.onPri + ';border:2px solid transparent;';
    if (p.boton.sombra && p.boton.relleno !== 'contorno') st += 'box-shadow:0 12px 26px -14px ' + alpha(t.pri, .9) + ';';
    var L = letra(p);
    return '<div class="bp" style="background:' + t.fondo + ';color:' + t.tinta + '"><span class="bp__btn" style="' + st + '">' + esc(p.textos.cta || 'Escríbenos') + '</span><span class="bp__btn2" style="border-radius:' + R[0] + ';color:' + t.tinta + ';border:2px solid ' + t.line + '">Ver precios</span>' +
      '<div class="bp__card" style="border-radius:' + R[1] + ';background:' + t.surf + ';border:1px solid ' + t.line + '"><b style="font-family:' + esc(L.t) + ';font-weight:' + L.w + (L.up ? ';text-transform:uppercase' : '') + '">' + esc((p.textos.servicios[0] || {}).n || 'Servicio') + '</b><span style="color:' + t.priT + ';font-family:' + esc(L.t) + ';font-weight:' + L.w + '">' + esc(precio((p.textos.servicios[0] || {}).p) || '$100') + '</span></div></div>';
  }

  /* --- cambios --- */
  function setPath(o, path, v) { var k = path.split('.'); var last = k.pop(); k.forEach(function (x) { o = o[x]; }); o[last] = v; }
  function getPath(o, path) { return path.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function changed(o) {
    o = o || {};
    cur.editado = Date.now();
    clearTimeout(saveT); saveT = setTimeout(function () { saveD(clone(cur)); var s = $('.js-saved'); if (s) s.textContent = 'Guardado ' + DP.time(Date.now()); }, o.now ? 0 : 300);
    clearTimeout(histT); histT = setTimeout(pushHist, o.now ? 0 : 600);
    clearTimeout(prevT); prevT = setTimeout(function () { preview(); }, o.now ? 0 : 160);
    if (o.panel) renderPanel();
  }
  function pushHist() {
    var s = JSON.stringify(cur);
    if (hist[hi] === s) return;
    hist = hist.slice(0, hi + 1); hist.push(s); if (hist.length > 80) hist.shift(); hi = hist.length - 1;
    updUndo();
  }
  function updUndo() { var u = $('.js-undo'), r = $('.js-redo'); if (u) u.disabled = hi <= 0; if (r) r.disabled = hi >= hist.length - 1; }
  function undo(d) {
    clearTimeout(histT); pushHist();
    var n = hi + d; if (n < 0 || n >= hist.length) return;
    hi = n; cur = JSON.parse(hist[hi]); cur.editado = Date.now(); hist[hi] = JSON.stringify(cur); saveD(clone(cur));
    renderEdHead(); renderPanel(); preview(); DP.toast(d < 0 ? 'Cambio deshecho' : 'Cambio rehecho');
  }

  document.addEventListener('input', function (e) {
    if (!cur || !e.target.closest('.js-editor')) return;
    var el = e.target;
    if (el.dataset.p) {
      var v = el.value;
      setPath(cur, el.dataset.p, v);
      if (el.type === 'color') { var hexIn = $('[data-hex="' + el.dataset.p.split('.')[1] + '"]'); if (hexIn) hexIn.value = v; el.parentNode.style.background = v; clearTimeout(cT); cT = setTimeout(function () { if (tab === 'color') refreshChecks(); }, 250); }
      if (el.dataset.p === 'marca.nombre' && tab === 'marca') { var lp = $('.logo-prev'); if (lp) lp.innerHTML = logoSVG(cur); if (cur.marca.icono === 'iniciales') { clearTimeout(cT); cT = setTimeout(renderIcons, 300); } }
      if (el.dataset.p === 'textos.whatsapp') { var wh = $('.js-wahint'); if (wh) wh.textContent = digits(v).length === 10 ? 'Los botones abrirán WhatsApp con este número.' : 'Sin número válido, los botones llevan a la sección de contacto.'; }
      var g = el.closest('[data-g]'); irA = g ? g.dataset.g : (el.dataset.p.indexOf('textos.titulo') === 0 || el.dataset.p.indexOf('textos.texto') === 0 || el.dataset.p.indexOf('textos.cta') === 0 ? 'inicio' : '');
      changed();
    } else if (el.dataset.hex) {
      var c = hx(el.value);
      el.setAttribute('aria-invalid', String(!c));
      if (c) { cur.color[el.dataset.hex] = c; var ci = $('[data-p="color.' + el.dataset.hex + '"]'); if (ci) { ci.value = c; ci.parentNode.style.background = c; } clearTimeout(cT); cT = setTimeout(refreshChecks, 250); changed(); }
    }
  });
  var cT;
  function renderIcons() { if (tab === 'marca' && cur.marca.logo !== 'imagen') { var f = document.activeElement; var id = f && f.id; renderPanel(); if (id) { var n = document.getElementById(id); if (n) { n.focus(); var l = n.value.length; try { n.setSelectionRange(l, l); } catch (e) {} } } } }
  function refreshChecks() {
    /* re-pinta el panel de color conservando el foco */
    var f = document.activeElement, sel = f && (f.dataset.hex ? '[data-hex="' + f.dataset.hex + '"]' : f.dataset.p ? '[data-p="' + f.dataset.p + '"]' : null);
    if (f && f.type === 'color') return; /* el selector nativo sigue abierto */
    renderPanel(); if (sel) { var n = $(sel); if (n) { n.focus(); if (n.setSelectionRange && n.type === 'text') { var l = n.value.length; n.setSelectionRange(l, l); } } }
  }
  document.addEventListener('change', function (e) {
    if (!cur || !e.target.closest('.js-editor')) return;
    var el = e.target;
    if (el.type === 'color') { refreshChecks(); changed({ now: true }); }
    else if (el.dataset.hex) { if (!hx(el.value)) { el.value = cur.color[el.dataset.hex]; el.removeAttribute('aria-invalid'); } }
    else if (el.dataset.sec != null) { cur.secciones[+el.dataset.sec].on = el.checked; irA = cur.secciones[+el.dataset.sec].k; changed({ now: true, panel: true }); }
    else if (el.classList.contains('js-sombra')) { cur.boton.sombra = el.checked; changed({ now: true, panel: true }); }
    else if (el.classList.contains('js-file')) subirLogo(el.files[0]);
    else if (el.dataset.p === 'giro') changed({ now: true });
  });
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-mode]'))) { mobileMode = b.dataset.mode; syncMode(); if (mobileMode === 'ver') preview(true); return; }
    if (!cur || !e.target.closest('.js-editor, .js-edhead')) return;
    if ((b = e.target.closest('[data-tab]'))) { setTab(b.dataset.tab); return; }
    if ((b = e.target.closest('[data-dev]'))) { dev = b.dataset.dev; syncDev(); fitPv(); return; }
    if ((b = e.target.closest('[data-set]'))) {
      setPath(cur, b.dataset.set, b.dataset.v);
      if (b.dataset.set === 'boton.relleno' || b.dataset.set === 'boton.forma') irA = 'inicio';
      changed({ now: true, panel: true }); return;
    }
    if ((b = e.target.closest('[data-pal]'))) { var pl = D.PALETAS[+b.dataset.pal]; cur.color = { pri: pl[1], acc: pl[2], fondo: pl[3], tinta: pl[4] }; changed({ now: true, panel: true }); return; }
    if ((b = e.target.closest('[data-mv]'))) {
      var i = +b.dataset.mv, j = i + +b.dataset.d, a = cur.secciones; if (j < 0 || j >= a.length) return;
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp; irA = tmp.k; changed({ now: true, panel: true });
      var nb = $('[data-mv="' + j + '"][data-d="' + b.dataset.d + '"]') || $('[data-mv="' + j + '"]'); if (nb) nb.focus();
      return;
    }
    if ((b = e.target.closest('[data-ir]'))) { var s = cur.secciones.find(function (x) { return x.k === b.dataset.ir; }); if (s && !s.on) { DP.toast('Esa sección está apagada'); return; } postIr(b.dataset.ir === 'hero' ? 'inicio' : b.dataset.ir); if (mobileMode === 'editar' && innerWidth < 900) { mobileMode = 'ver'; syncMode(); } return; }
    if ((b = e.target.closest('[data-add]'))) {
      var k = b.dataset.add, arr = cur.textos[k];
      arr.push(k === 'servicios' ? { n: 'Nuevo servicio', d: '', p: '' } : k === 'beneficios' ? { t: 'Nueva razón', d: '' } : { d: 'Día', h: '9:00 – 18:00' });
      irA = k; changed({ now: true, panel: true }); var dg = $('[data-g="' + k + '"]'); if (dg) { dg.open = true; var ins = $$('input', dg); var tg = ins[ins.length - (k === 'servicios' ? 3 : 2)]; if (tg) { tg.focus(); tg.select(); } } return;
    }
    if ((b = e.target.closest('[data-rm]'))) {
      var k2 = b.dataset.rm; cur.textos[k2].splice(+b.dataset.i, 1); irA = k2; changed({ now: true, panel: true }); var dg2 = $('[data-g="' + k2 + '"]'); if (dg2) dg2.open = true; return;
    }
    if (e.target.closest('.js-undo')) return undo(-1);
    if (e.target.closest('.js-redo')) return undo(1);
    if (e.target.closest('.js-fix')) { arreglarContraste(); return; }
    if (e.target.closest('.js-swap')) { var c = cur.color, f = c.fondo; c.fondo = c.tinta; c.tinta = f; if (ratio(c.tinta, c.fondo) < 4.5) c.tinta = lum(c.fondo) < .3 ? '#f5f5f5' : '#151515'; changed({ now: true, panel: true }); return; }
    if (e.target.closest('.js-rand')) { sorpresa(); return; }
    if (e.target.closest('.js-noimg')) { cur.marca.img = ''; paletaLogo = null; changed({ now: true, panel: true }); return; }
    if (e.target.closest('.js-uselogo') && paletaLogo) { cur.color.pri = paletaLogo[0]; if (paletaLogo[1]) cur.color.acc = paletaLogo[1]; arreglarContraste(true); DP.toast('Colores tomados de tu logo', 'ok'); return; }
    if (e.target.closest('.js-dl')) { descargarHTML(cur); return; }
    if (e.target.closest('.js-open')) { var u = URL.createObjectURL(new Blob([siteHTML(cur)], { type: 'text/html' })); window.open(u, '_blank', 'noopener'); setTimeout(function () { URL.revokeObjectURL(u); }, 6e4); return; }
    if (e.target.closest('.js-send')) { enviar(cur); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (!cur || location.hash.indexOf('#editor') !== 0) return;
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'color';
    if ((e.ctrlKey || e.metaKey) && !typing) {
      var k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(-1); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); undo(1); }
    }
  });
  function arreglarContraste(silent) {
    var c = cur.color;
    if (ratio(c.tinta, c.fondo) < 4.5) c.tinta = legible(c.tinta, c.fondo, 7);
    var tgt = ratio('#ffffff', c.pri) >= ratio('#111111', c.pri) ? '#000000' : '#ffffff';
    var k = 0; while (ratio(ink(c.pri), c.pri) < 4.5 && k++ < 14) c.pri = mix(c.pri, tgt, 0.08);
    if (ratio(c.pri, c.fondo) < 3) { var t2 = lum(c.fondo) > .35 ? '#000000' : '#ffffff'; k = 0; while (ratio(c.pri, c.fondo) < 3 && k++ < 14) c.pri = mix(c.pri, t2, 0.08); }
    changed({ now: true, panel: true });
    if (!silent) DP.toast('Contraste ajustado: todo se lee bien', 'ok');
  }
  function sorpresa() {
    var hue = Math.random() * 360, hsl = function (h, s, l) { s /= 100; l /= 100; var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l), f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); }; return toHex([f(0) * 255, f(8) * 255, f(4) * 255]); };
    var darkBg = Math.random() < .2;
    cur.color = { pri: hsl(hue, 55 + Math.random() * 25, darkBg ? 62 : 34), acc: hsl((hue + 140 + Math.random() * 80) % 360, 70, 62), fondo: darkBg ? hsl(hue, 18, 8) : hsl(hue, 35, 97), tinta: darkBg ? hsl(hue, 10, 94) : hsl(hue, 30, 12) };
    arreglarContraste(true);
  }
  function syncMode() { var ed = $('.ed'); if (!ed) return; ed.className = 'ed is-' + mobileMode; $$('[data-mode]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.mode === mobileMode)); }); }
  function syncDev() { $$('[data-dev]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.dev === dev)); }); var pv = $('.js-pv'); if (pv) pv.className = 'pv js-pv pv--' + dev; }
  function fitPv() {
    var pv = $('.js-pv'), fr = $('.js-frame'); if (!pv || !fr) return;
    if (dev === 'pc') { var s = Math.min(1, pv.clientWidth / 1280); fr.style.transform = 'scale(' + s + ')'; pv.style.height = Math.round(800 * s) + 'px'; }
    else { fr.style.transform = ''; pv.style.height = ''; }
  }
  function preview(force) {
    var fr = $('.js-frame'); if (!fr || !cur) return;
    if (!force && $('.ed') && innerWidth < 900 && mobileMode === 'editar') { pend = true; return; }
    pend = false;
    var y = irA === 'inicio' ? 0 : lastY;
    fr.srcdoc = siteHTML(cur, { preview: true, y: y, ir: irA === 'inicio' ? '' : irA });
    if (irA === 'inicio') lastY = 0;
    irA = '';
    syncDev(); syncMode(); fitPv();
  }
  var pend = false;
  window.addEventListener('message', function (e) { var fr = $('.js-frame'); if (fr && e.source === fr.contentWindow && e.data && e.data.cv === 'y') lastY = e.data.y; });
  function postIr(id) { var fr = $('.js-frame'); if (fr && fr.contentWindow) fr.contentWindow.postMessage({ cv: 'ir', id: id }, '*'); if (pend) { irA = id; preview(true); } }

  /* --- logo propio: reducir y sacar colores --- */
  function subirLogo(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { DP.toast('Ese archivo no es una imagen', 'bad'); return; }
    if (file.size > 8e6) { DP.toast('La imagen pesa más de 8 MB', 'bad'); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var mx = 320, sc = Math.min(1, mx / Math.max(img.width || mx, img.height || mx)), w = Math.max(1, Math.round((img.width || mx) * sc)), hh = Math.max(1, Math.round((img.height || mx) * sc));
        var cv = document.createElement('canvas'); cv.width = w; cv.height = hh; var cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, w, hh);
        var url = cv.toDataURL('image/png'); if (url.length > 180000) url = cv.toDataURL('image/webp', 0.85);
        cur.marca.img = url; cur.marca.logo = 'imagen';
        try { paletaLogo = colores(cx.getImageData(0, 0, w, hh).data); } catch (e) { paletaLogo = null; }
        changed({ now: true, panel: true }); DP.toast('Logo cargado', 'ok');
      };
      img.onerror = function () { DP.toast('No se pudo leer la imagen', 'bad'); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function colores(px) {
    var bins = {};
    for (var i = 0; i < px.length; i += 16) {
      if (px[i + 3] < 128) continue;
      var r = px[i], g = px[i + 1], b = px[i + 2], mxv = Math.max(r, g, b), mnv = Math.min(r, g, b);
      if (mxv > 240 && mnv > 225) continue; /* casi blanco */
      var key = (r >> 4) + ',' + (g >> 4) + ',' + (b >> 4);
      var o = bins[key] || (bins[key] = { n: 0, r: 0, g: 0, b: 0 }); o.n++; o.r += r; o.g += g; o.b += b;
    }
    var list = Object.keys(bins).map(function (k) { var o = bins[k]; return { n: o.n, c: toHex([o.r / o.n, o.g / o.n, o.b / o.n]) }; }).sort(function (a, b) { return b.n - a.n; });
    var out = [];
    list.forEach(function (x) { if (out.length < 4 && out.every(function (y) { return dist(y, x.c) > 60; })) out.push(x.c); });
    out.sort(function (a, b) { return sat(b) * (1 - lum(b)) - sat(a) * (1 - lum(a)); });
    return out.length ? out : null;
  }
  function dist(a, b) { var A = rgb(a), B = rgb(b); return Math.sqrt(A.reduce(function (s, v, i) { return s + (v - B[i]) * (v - B[i]); }, 0)); }
  function sat(c) { var a = rgb(c), mx = Math.max.apply(null, a), mn = Math.min.apply(null, a); return mx ? (mx - mn) / mx : 0; }

  /* =====================================================
     DESCARGAS
     ===================================================== */
  function bajar(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  function descargarHTML(p) { bajar(new Blob([siteHTML(p)], { type: 'text/html;charset=utf-8' }), (DP.slug(p.marca.nombre) || 'mi-pagina') + '.html'); DP.toast('Página descargada: ábrela o súbela a tu hosting', 'ok'); }
  function descargarSVG(p, o, sufijo) { bajar(new Blob([logoSVG(p, o)], { type: 'image/svg+xml' }), (DP.slug(p.marca.nombre) || 'logo') + '-logo' + (sufijo || '') + '.svg'); }
  function descargarPNG(p, o, sufijo) {
    var svg = logoSVG(p, o), m = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/), W = +m[1], H = +m[2], sc = 1600 / W;
    var img = new Image();
    img.onload = function () { var cv = document.createElement('canvas'); cv.width = Math.round(W * sc); cv.height = Math.round(H * sc); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); cv.toBlob(function (b) { bajar(b, (DP.slug(p.marca.nombre) || 'logo') + '-logo' + (sufijo || '') + '.png'); }, 'image/png'); };
    img.onerror = function () { DP.toast('No se pudo crear el PNG', 'bad'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* =====================================================
     ENVIAR A DIGIPYME
     ===================================================== */
  function resumen(p, s) {
    var on = p.secciones.filter(function (x) { return x.on; }).map(function (x) { return D.SECCIONES[x.k].n; }).join(', ');
    var L = letra(p);
    return ['Hola DigiPyme, armé mi marca en el Constructor Visual.', '',
      'Folio: ' + s.folio, 'Negocio: ' + p.marca.nombre + ' (' + p.giro + ')', p.marca.eslogan ? 'Frase: ' + p.marca.eslogan : null,
      'Logo: ' + (p.marca.logo === 'imagen' ? 'tengo mi propio logo' : 'símbolo ' + D.ICONOS[p.marca.icono].n + ' en ' + D.FORMAS[p.marca.forma].toLowerCase()),
      'Colores: principal ' + p.color.pri + ', acento ' + p.color.acc + ', fondo ' + p.color.fondo + ', texto ' + p.color.tinta,
      'Letra: ' + L.n + ' · Botones: ' + p.boton.forma + ', ' + p.boton.relleno,
      'Secciones: ' + on, 'Necesito: ' + s.necesita.map(function (k) { return D.NECESIDADES[k]; }).join(', '),
      s.comentario ? 'Comentario: ' + s.comentario : null, '', 'Soy ' + s.contacto + ', mi WhatsApp es ' + telTxt(s.tel) + '.'].filter(function (l) { return l !== null; }).join('\n');
  }
  function enviar(p) {
    saveD(clone(p));
    var prev = S.get('contacto', {});
    DP.modal({
      title: 'Enviar mi diseño a DigiPyme',
      body: h`<p class="muted">Joshua revisa tu diseño y te escribe para afinarlo. Sin compromiso.</p>
        <label class="field"><span>Tu nombre</span><input class="in" name="contacto" autocomplete="name" maxlength="60" required value="${prev.contacto || ''}"></label>
        <label class="field"><span>Tu WhatsApp (10 dígitos)</span><input class="in" name="tel" inputmode="tel" autocomplete="tel-national" maxlength="14" required value="${prev.tel || digits(p.textos.whatsapp)}" placeholder="775 123 4567"></label>
        <fieldset class="field needs"><legend class="lbl">¿Qué necesitas?</legend>${Object.keys(D.NECESIDADES).map(function (k) { return h`<label class="ck"><input type="checkbox" name="${'n_' + k}" ${k === 'logo' || k === 'web' ? raw('checked') : ''}><span>${D.NECESIDADES[k]}</span></label>`; })}</fieldset>
        <label class="field"><span>Comentario (opcional)</span><textarea class="in" name="comentario" maxlength="400" rows="3" placeholder="Ej. quiero estrenar para diciembre"></textarea></label>
        <p class="err js-err" role="alert"></p>`,
      actions: [{ label: 'Cancelar', value: null }, { label: 'Enviar diseño', kind: 'pri', value: function (body) {
        var f = DP.formData(body), err = $('.js-err', body), nec = Object.keys(D.NECESIDADES).filter(function (k) { return f['n_' + k]; });
        $$('[aria-invalid]', body).forEach(function (n) { n.removeAttribute('aria-invalid'); });
        var bad = function (name, msg) { var n = $('[name=' + name + ']', body); if (n) { n.setAttribute('aria-invalid', 'true'); n.focus(); } err.textContent = msg; return false; };
        if (f.contacto.length < 3) return bad('contacto', 'Escribe tu nombre.');
        if (digits(f.tel).length !== 10) return bad('tel', 'El WhatsApp debe tener 10 dígitos.');
        if (!nec.length) { err.textContent = 'Marca al menos una opción de lo que necesitas.'; $('[name=n_logo]', body).focus(); return false; }
        return { contacto: f.contacto, tel: digits(f.tel), necesita: nec, comentario: f.comentario };
      } }]
    }).then(function (v) {
      if (!v) return;
      S.set('contacto', { contacto: v.contacto, tel: v.tel });
      var n = S.update('folio', function (x) { return (x || 100) + 1; }, 100);
      var s = { id: DP.uid(), folio: 'CV-' + n, creada: Date.now(), cambio: Date.now(), contacto: v.contacto, tel: v.tel, negocio: p.marca.nombre, giro: p.giro, necesita: v.necesita, comentario: v.comentario, estado: 'nueva', notas: [], diseno: clone(p), desde: p.id };
      S.update('solicitudes', function (a) { a.unshift(s); return a; }, []);
      var d = getD(p.id); if (d) { d.enviado = s.folio; saveD(d); } if (cur && cur.id === p.id) cur.enviado = s.folio;
      DP.modal({ title: '¡Diseño enviado!', body: h`<div class="sent"><div class="sent__ok">${DP.icon('check')}</div><p>Tu folio es <b class="num">${s.folio}</b>. Para que Joshua lo reciba al momento, ábrelo en WhatsApp y toca enviar:</p>
        <a class="b b--wa b--block" href="${DP.wa(WA_ESTUDIO, resumen(p, s))}" target="_blank" rel="noopener">${DP.icon('wa')}Abrir WhatsApp con mi resumen</a>
        <p class="muted small">También quedó en el panel del estudio (pestaña Estudio de esta demo).</p></div>`, actions: [{ label: 'Ver en el estudio', value: 'estudio' }, { label: 'Listo', kind: 'pri', value: null }] })
        .then(function (r) { if (r === 'estudio') location.hash = '#solicitud/' + s.id; });
    });
  }

  /* =====================================================
     HOJA DE MARCA
     ===================================================== */
  function renderKit(id) {
    var p = getD(id) || getD(S.get('ultimo')) || disenos()[0];
    var box = $('.js-kit');
    if (!p) { DP.html(box, h`<div class="empty card">${DP.icon('star')}<p><b>No hay diseños todavía.</b></p><a class="b b--pri" href="#inicio">Elegir una plantilla</a></div>`); return; }
    if (id !== p.id) { history.replaceState(null, '', '#kit/' + p.id); }
    var t = tokens(p), L = letra(p), x = p.textos;
    var sw = [['Principal', p.color.pri, 'Botones, enlaces y símbolo'], ['Acento', p.color.acc, 'Íconos, adornos y fondos'], ['Fondo', p.color.fondo, 'Fondo de página y papelería'], ['Texto', p.color.tinta, 'Títulos y párrafos']];
    var dir = [x.direccion, x.colonia ? 'Col. ' + x.colonia : ''].filter(Boolean).join(', ');
    DP.html(box, h`<div class="page-head no-print"><div><p class="kicker">Hoja de marca</p><h1 id="k-title">${p.marca.nombre}</h1><p>${p.giro} · ${p.marca.eslogan}</p></div>
      <div class="row"><label class="sr" for="k-sel">Cambiar de diseño</label><select class="in in--sm js-ksel" id="k-sel">${disenos().map(function (d) { return h`<option value="${d.id}" ${d.id === p.id ? raw('selected') : ''}>${d.nombreDiseno}</option>`; })}</select>
      <a class="b" href="${'#editor/' + p.id}">${DP.icon('edit')}Editar</a><button type="button" class="b js-kprint">${DP.icon('print')}Imprimir o PDF</button></div></div>
      <div class="kit" style="${'--kp:' + t.pri + ';--ka:' + t.acc + ';--kf:' + t.fondo + ';--kt:' + t.tinta + ';--kft:' + L.t + ';--kfw:' + L.w}">
        <header class="kit__head print-only"><b>Hoja de marca · ${p.marca.nombre}</b><span>Constructor Visual · DigiPyme</span></header>
        <section class="card kit__sec"><div class="card__title"><h2>Logo</h2><div class="row no-print"><button type="button" class="b b--sm js-ksvg">SVG</button><button type="button" class="b b--sm js-kpng">PNG</button><button type="button" class="b b--sm js-kpngw">PNG blanco</button></div></div>
          <div class="logos">
            <figure class="lg" style="${'background:' + t.fondo}">${raw(logoSVG(p))}<figcaption>Sobre fondo claro</figcaption></figure>
            <figure class="lg lg--dark" style="${'background:' + (t.dark ? t.surf : t.tinta)}">${raw(logoSVG(p, { txt: t.dark ? t.tinta : t.fondo, fill: t.pri }))}<figcaption>Sobre oscuro</figcaption></figure>
            <figure class="lg lg--dark" style="${'background:' + t.pri}">${raw(logoSVG(p, { txt: t.onPri, fill: t.onPri, ink: t.pri }))}<figcaption>A una tinta</figcaption></figure>
            <figure class="lg lg--sym" style="${'background:' + t.acc}"><div class="avatar" style="${'background:' + t.fondo}">${raw(markSVG(p))}</div><figcaption>Perfil para redes</figcaption></figure>
          </div>
          <p class="muted small">Deja libre alrededor del logo al menos la mitad del alto del símbolo. Tamaño mínimo: 24 px en pantalla, 1.5 cm impreso.</p></section>
        <section class="card kit__sec"><h2>Colores</h2><div class="swatches">${sw.map(function (s) {
          var ri = ratio(s[1], '#ffffff'), rn = ratio(s[1], '#111111');
          return h`<div class="swc"><div class="swc__c" style="${'background:' + s[1] + ';color:' + ink(s[1])}"><b>${s[0]}</b><span class="num">${s[1].toUpperCase()}</span></div>
            <dl class="swc__d"><dt>RGB</dt><dd class="num">${rgbTxt(s[1])}</dd><dt>Uso</dt><dd>${s[2]}</dd><dt>Contraste</dt><dd class="num">${'blanco ' + ri.toFixed(1) + ' · negro ' + rn.toFixed(1)}</dd></dl></div>`;
        })}</div></section>
        <section class="card kit__sec"><h2>Letras</h2><div class="type">
          <div class="type__aa" style="${'font-family:' + L.t + ';font-weight:' + L.w}">Aa</div>
          <div><p class="lbl">Títulos · ${L.n}</p><p class="type__t" style="${'font-family:' + L.t + ';font-weight:' + L.w + ';letter-spacing:' + L.ls + (L.up ? ';text-transform:uppercase' : '')}">${x.titulo}</p>
          <p class="lbl">Texto</p><p style="${'font-family:' + L.b}">${x.texto}</p><p class="muted small">Fuentes del sistema: ${L.t.split(',').slice(0, 2).join(', ').replace(/"/g, '')}…</p></div></div></section>
        <section class="card kit__sec"><h2>Botones y tarjetas</h2>${raw(btnSample(p))}</section>
        <section class="card kit__sec kit__cards"><h2>Tarjeta de presentación</h2><p class="muted small no-print">Tamaño 9 × 5 cm. Imprímela en papel opalina o cartulina.</p>
          <div class="bcards">
            <div class="bc" style="${'background:' + t.fondo + ';color:' + t.tinta}"><div class="bc__logo">${raw(logoSVG(p))}</div><p class="bc__s" style="${'color:' + t.muted}">${p.marca.eslogan}</p><i class="bc__bar" style="${'background:linear-gradient(90deg,' + t.pri + ' 0 70%,' + t.acc + ' 70%)'}"></i></div>
            <div class="bc bc--back" style="${'background:' + t.pri + ';color:' + t.onPri}"><b style="${'font-family:' + L.t + ';font-weight:' + L.w + (L.up ? ';text-transform:uppercase' : '')}">${p.marca.nombre}</b>
              <span>${DP.icon('wa')}${digits(x.whatsapp).length === 10 ? telTxt(x.whatsapp) : 'Tu WhatsApp'}</span><span>${DP.icon('pin')}${dir || 'Tu dirección'}</span><span>Tulancingo, Hgo.</span></div>
          </div></section>
        <section class="card kit__sec no-print"><h2>Lleva tu marca</h2><div class="row">
          <button type="button" class="b js-khtml">Descargar página HTML</button><a class="b" href="${'#editor/' + p.id}">Seguir editando</a><button type="button" class="b b--pri js-ksend">${DP.icon('wa')}Enviar a DigiPyme</button></div></section>
      </div>`);
    box.dataset.id = p.id;
  }
  document.addEventListener('click', function (e) {
    var box = e.target.closest('.js-kit'); if (!box) return;
    var p = getD(box.dataset.id); if (!p) return;
    var t = tokens(p);
    if (e.target.closest('.js-kprint')) window.print();
    else if (e.target.closest('.js-ksvg')) descargarSVG(p);
    else if (e.target.closest('.js-kpng')) descargarPNG(p);
    else if (e.target.closest('.js-kpngw')) descargarPNG(p, { txt: '#ffffff', fill: '#ffffff', ink: t.pri }, '-blanco');
    else if (e.target.closest('.js-khtml')) descargarHTML(p);
    else if (e.target.closest('.js-ksend')) enviar(p);
  });
  document.addEventListener('change', function (e) { if (e.target.classList.contains('js-ksel')) location.hash = '#kit/' + e.target.value; });

  /* =====================================================
     ESTUDIO (panel de DigiPyme)
     ===================================================== */
  var EST = { nueva: 'Nueva', diseno: 'En diseño', revision: 'En revisión', entregada: 'Entregada', descartada: 'Descartada' };
  var EST_B = { nueva: 'badge--brand', diseno: 'badge--warn', revision: 'badge--warn', entregada: 'badge--ok', descartada: '' };
  var F = { est: 'activas', q: '' };
  function renderEstudio() {
    var all = solicitudes(), now = Date.now();
    var act = all.filter(function (s) { return s.estado !== 'entregada' && s.estado !== 'descartada'; });
    DP.html($('.js-kpis'), h`<div class="kpi"><div class="kpi__label">Nuevas</div><div class="kpi__value">${all.filter(function (s) { return s.estado === 'nueva'; }).length}</div><div class="kpi__hint">por contestar</div></div>
      <div class="kpi"><div class="kpi__label">En proceso</div><div class="kpi__value">${all.filter(function (s) { return s.estado === 'diseno' || s.estado === 'revision'; }).length}</div><div class="kpi__hint">diseño o revisión</div></div>
      <div class="kpi"><div class="kpi__label">Entregadas · 30 días</div><div class="kpi__value">${all.filter(function (s) { return s.estado === 'entregada' && now - (s.cambio || s.creada) < 30 * DAY; }).length}</div><div class="kpi__hint">trabajos cerrados</div></div>
      <div class="kpi"><div class="kpi__label">Lo más pedido</div><div class="kpi__value kpi__value--sm">${topNec(all)}</div><div class="kpi__hint">${act.length} activas en total</div></div>`);
    var cnt = { activas: act.length, todas: all.length };
    Object.keys(EST).forEach(function (k) { cnt[k] = all.filter(function (s) { return s.estado === k; }).length; });
    DP.html($('.js-sfilter'), h`${[['activas', 'Activas']].concat(Object.keys(EST).map(function (k) { return [k, EST[k]]; })).concat([['todas', 'Todas']]).map(function (x) {
      return h`<button type="button" class="chip" data-f="${x[0]}" aria-pressed="${String(F.est === x[0])}">${x[1]} <span class="cnt">${cnt[x[0]]}</span></button>`;
    })}`);
    var q = DP.norm(F.q);
    var list = all.filter(function (s) { return F.est === 'todas' ? true : F.est === 'activas' ? s.estado !== 'entregada' && s.estado !== 'descartada' : s.estado === F.est; })
      .filter(function (s) { return !q || DP.norm([s.folio, s.negocio, s.contacto, s.giro, s.tel].join(' ')).indexOf(q) >= 0; })
      .sort(function (a, b) { return b.creada - a.creada; });
    $('.js-scount').textContent = list.length + (list.length === 1 ? ' solicitud' : ' solicitudes');
    DP.html($('.js-slist'), list.length ? h`${list.map(function (s) {
      return h`<a class="sol" href="${'#solicitud/' + s.id}"><span class="sol__shot">${mini(s.diseno)}</span>
        <span class="sol__info"><span class="row row--between"><b class="sol__n">${s.negocio}</b><span class="${'badge ' + EST_B[s.estado]}">${EST[s.estado]}</span></span>
        <span class="muted small"><span class="num">${s.folio}</span> · ${s.giro} · ${s.contacto}</span>
        <span class="tags">${s.necesita.map(function (k) { return h`<span>${D.NECESIDADES[k]}</span>`; })}</span>
        <span class="muted small">${DP.ago(s.creada)}${s.notas.length ? ' · ' + s.notas.length + (s.notas.length === 1 ? ' nota' : ' notas') : ''}</span></span></a>`;
    })}` : h`<div class="empty card card--flat">${DP.icon('search')}<p>No hay solicitudes con ese filtro.</p></div>`);
  }
  function topNec(all) { var c = {}; all.forEach(function (s) { s.necesita.forEach(function (k) { c[k] = (c[k] || 0) + 1; }); }); var k = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; })[0]; return k ? D.NECESIDADES[k] : '—'; }
  $('.js-sq').addEventListener('input', function (e) { F.q = e.target.value; renderEstudio(); });
  $('.js-sfilter').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { F.est = b.dataset.f; renderEstudio(); } });
  $('.js-scsv').addEventListener('click', function () {
    DP.csv('solicitudes-constructor.csv', [['Folio', 'Fecha', 'Negocio', 'Giro', 'Contacto', 'WhatsApp', 'Necesita', 'Estado', 'Principal', 'Acento', 'Fondo', 'Texto', 'Letra', 'Comentario']].concat(solicitudes().map(function (s) {
      var c = s.diseno.color; return [s.folio, DP.date(s.creada), s.negocio, s.giro, s.contacto, telTxt(s.tel), s.necesita.map(function (k) { return D.NECESIDADES[k]; }).join(' / '), EST[s.estado], c.pri, c.acc, c.fondo, c.tinta, letra(s.diseno).n, s.comentario];
    })));
  });

  var solDev = 'cel';
  function renderSolicitud(id) {
    var s = solicitudes().find(function (x) { return x.id === id; }), box = $('.js-sol');
    if (!s) { DP.html(box, h`<div class="empty card">${DP.icon('search')}<p><b>Esa solicitud ya no existe.</b></p><a class="b" href="#estudio">Volver al estudio</a></div>`); return; }
    var p = s.diseno, L = letra(p);
    var msgs = {
      nueva: 'Hola ' + s.contacto + ', soy Joshua de DigiPyme. Recibí tu diseño de ' + s.negocio + ' (folio ' + s.folio + '). ¿Te parece si lo platicamos para afinar los detalles?',
      diseno: 'Hola ' + s.contacto + ', ya estoy trabajando en la marca de ' + s.negocio + '. En cuanto tenga las propuestas te las mando por aquí.',
      revision: 'Hola ' + s.contacto + ', te mandé las propuestas de ' + s.negocio + '. ¿Qué te parecen? Dime qué le cambiamos.',
      entregada: 'Hola ' + s.contacto + ', ya tienes los archivos finales de ' + s.negocio + '. Cualquier ajuste aquí estoy. ¡Gracias por la confianza!',
      descartada: 'Hola ' + s.contacto + ', te escribo de DigiPyme por tu diseño de ' + s.negocio + '. Si más adelante lo retomas, con gusto te ayudo.'
    };
    DP.html(box, h`<div class="page-head"><div><p class="kicker"><a href="#estudio">← Estudio</a> · <span class="num">${s.folio}</span></p><h1 id="s-title">${s.negocio}</h1><p>${s.giro} · recibida ${DP.date(s.creada, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p></div>
      <div class="row"><a class="b b--wa" href="${DP.wa('52' + s.tel, msgs[s.estado])}" target="_blank" rel="noopener">${DP.icon('wa')}Escribir a ${s.contacto.split(' ')[0]}</a></div></div>
      <div class="sold">
        <div class="sold__pv"><div class="pv__bar"><div class="seg" role="group" aria-label="Tamaño de la vista previa"><button type="button" data-sdev="cel" aria-pressed="${String(solDev === 'cel')}">Celular</button><button type="button" data-sdev="pc" aria-pressed="${String(solDev === 'pc')}">PC</button></div></div>
          <div class="${'pv js-spv pv--' + solDev}"><iframe class="js-sframe" title="${'Vista previa del diseño de ' + s.negocio}" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"></iframe></div></div>
        <div class="sold__side">
          <div class="card"><h2>Estado</h2><div class="opts" role="group" aria-label="Estado de la solicitud">${Object.keys(EST).map(function (k) { return h`<button type="button" class="opt" data-est="${k}" aria-pressed="${String(s.estado === k)}">${EST[k]}</button>`; })}</div></div>
          <div class="card"><h2>Cliente</h2><dl class="dl"><dt>Nombre</dt><dd>${s.contacto}</dd><dt>WhatsApp</dt><dd class="num">${telTxt(s.tel)}</dd><dt>Necesita</dt><dd>${s.necesita.map(function (k) { return D.NECESIDADES[k]; }).join(', ')}</dd>${s.comentario ? h`<dt>Comentario</dt><dd>“${s.comentario}”</dd>` : ''}</dl></div>
          <div class="card"><h2>Lo que eligió</h2><div class="chosen"><div class="chosen__logo">${raw(logoSVG(p))}</div>${dots(p)}
            <dl class="dl"><dt>Colores</dt><dd class="num">${[p.color.pri, p.color.acc, p.color.fondo, p.color.tinta].join(' · ')}</dd><dt>Letra</dt><dd>${L.n}</dd><dt>Botones</dt><dd>${p.boton.forma} · ${p.boton.relleno}</dd><dt>Secciones</dt><dd>${p.secciones.filter(function (x) { return x.on; }).map(function (x) { return D.SECCIONES[x.k].n; }).join(', ')}</dd></dl></div>
            <div class="row"><button type="button" class="b b--sm js-sedit">${DP.icon('edit')}Abrir copia en el editor</button><button type="button" class="b b--sm js-shtml">Descargar HTML</button></div></div>
          <div class="card"><h2>Notas internas</h2><ul class="notes">${s.notas.length ? s.notas.map(function (n) { return h`<li><span>${n.t}</span><span class="muted small">${DP.ago(n.f)}</span></li>`; }) : h`<li class="muted small">Sin notas todavía.</li>`}</ul>
            <form class="note-f js-note"><label class="sr" for="note-in">Nueva nota</label><input class="in" id="note-in" name="t" maxlength="200" placeholder="Ej. Le mandé 3 propuestas" autocomplete="off"><button class="b b--pri">Agregar</button></form></div>
          <button type="button" class="b b--ghost b--bad js-sdel">${DP.icon('trash')}Borrar solicitud</button>
        </div></div>`);
    box.dataset.id = s.id;
    var fr = $('.js-sframe'); fr.srcdoc = siteHTML(p, { preview: true });
    var pv = $('.js-spv');
    var fit = function () { if (solDev === 'pc') { var sc = Math.min(1, pv.clientWidth / 1280); fr.style.transform = 'scale(' + sc + ')'; pv.style.height = Math.round(800 * sc) + 'px'; } else { fr.style.transform = ''; pv.style.height = ''; } };
    fit(); new ResizeObserver(fit).observe(pv);
  }
  function updSol(id, fn) { S.update('solicitudes', function (a) { var s = a.find(function (x) { return x.id === id; }); if (s) fn(s); return a; }, []); }
  document.addEventListener('click', function (e) {
    var box = e.target.closest('.js-sol'); if (!box) return;
    var id = box.dataset.id, b, s = solicitudes().find(function (x) { return x.id === id; }); if (!s) return;
    if ((b = e.target.closest('[data-est]'))) { var k = b.dataset.est; if (k === s.estado) return; updSol(id, function (x) { x.estado = k; x.cambio = Date.now(); x.notas.push({ t: 'Estado: ' + EST[k], f: Date.now() }); }); DP.toast('Ahora está: ' + EST[k], 'ok'); $('[data-est="' + k + '"]').focus(); }
    else if ((b = e.target.closest('[data-sdev]'))) { solDev = b.dataset.sdev; renderSolicitud(id); }
    else if (e.target.closest('.js-sedit')) { var c = clone(s.diseno); c.id = DP.uid(); c.creado = c.editado = Date.now(); c.nombreDiseno = s.negocio + ' · ' + s.folio; delete c.enviado; saveD(c); location.hash = '#editor/' + c.id; DP.toast('Copia lista para trabajar', 'ok'); }
    else if (e.target.closest('.js-shtml')) descargarHTML(s.diseno);
    else if (e.target.closest('.js-sdel')) DP.confirm('¿Borrar la solicitud ' + s.folio + ' de ' + s.negocio + '?', 'Borrar').then(function (ok) { if (!ok) return; S.update('solicitudes', function (a) { return a.filter(function (x) { return x.id !== id; }); }, []); location.hash = '#estudio'; DP.toast('Solicitud borrada'); });
  });
  document.addEventListener('submit', function (e) {
    if (!e.target.classList.contains('js-note')) return;
    e.preventDefault();
    var inp = e.target.t, v = inp.value.trim(), id = $('.js-sol').dataset.id; if (!v) { inp.focus(); return; }
    inp.value = '';
    updSol(id, function (x) { x.notas.push({ t: v, f: Date.now() }); }); DP.toast('Nota agregada', 'ok');
    var n = $('#note-in'); if (n) n.focus();
  });

  /* =====================================================
     NAVEGACIÓN Y SINCRONÍA
     ===================================================== */
  var view = 'inicio';
  function route() { return location.hash.slice(1).split('/'); }
  function renderView() {
    var r = route();
    if (view === 'inicio') renderInicio();
    else if (view === 'editor') abrirEditor(r[1]);
    else if (view === 'kit') renderKit(r[1]);
    else if (view === 'estudio') renderEstudio();
    else if (view === 'solicitud') renderSolicitud(r[1]);
    tabCount();
  }
  function tabCount() {
    var n = solicitudes().filter(function (s) { return s.estado === 'nueva'; }).length, tc = $('.js-tnew');
    tc.textContent = n ? String(n) : ''; tc.classList.toggle('is-zero', !n); tc.title = n ? n + ' nuevas' : '';
  }
  var known = solicitudes().map(function (s) { return s.id; });
  S.on('solicitudes', function (v) {
    var nuevas = (v || []).filter(function (s) { return known.indexOf(s.id) < 0; });
    known = (v || []).map(function (s) { return s.id; });
    if (nuevas.length && (view === 'estudio' || view === 'solicitud')) DP.toast('Nueva solicitud: ' + nuevas[0].negocio, 'ok');
    if (view === 'estudio' || view === 'solicitud') { if (view === 'solicitud' && document.activeElement && document.activeElement.id === 'note-in' && document.activeElement.value) { tabCount(); return; } renderView(); }
    else tabCount();
  });
  S.on('disenos', function () {
    if (view === 'inicio' || view === 'kit') renderView();
    else if (view === 'editor' && cur) {
      var d = getD(cur.id);
      if (!d) { cur = null; DP.toast('Ese diseño se borró en otra pestaña'); location.hash = '#inicio'; return; }
      if (d.editado > cur.editado + 50 && !(document.activeElement && document.activeElement.closest('.js-panel'))) { cur = clone(d); pushHist(); renderEdHead(); renderPanel(); preview(); }
    }
  });
  DP.demoBar({ store: S, label: 'Constructor de marca funcional', back: '../../#demos', onReset: function () { cur = null; known = solicitudes().map(function (s) { return s.id; }); renderView(); } });
  DP.router({ home: 'inicio', onChange: function (v) {
    view = v; document.body.dataset.view = v;
    if (v === 'solicitud') { var t = $('.app-tabs a[href="#estudio"]'); if (t) t.setAttribute('aria-current', 'page'); }
    renderView();
  } });
  window.addEventListener('resize', function () { if (pend && innerWidth >= 900) preview(true); });
  document.body.classList.remove('boot');
  window.CV = { siteHTML: siteHTML, tokens: tokens, ratio: ratio };
})();
