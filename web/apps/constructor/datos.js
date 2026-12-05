/* Constructor Visual · catálogos y plantillas por giro
   Expone window.CV_DATOS (íconos, formas, letras, paletas, plantillas, solicitudes de ejemplo) */
(function () {
  'use strict';

  /* Íconos del logo (trazo, caja 24×24) */
  var ICONOS = {
    iniciales: { n: 'Iniciales', p: '' },
    tijeras: { n: 'Tijeras', p: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>' },
    taza: { n: 'Taza', p: '<path d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 010 5H16M8 3c-.6 1 .6 2 0 3M12 3c-.6 1 .6 2 0 3"/>' },
    diente: { n: 'Diente', p: '<path d="M7 3c-2.5 0-4 2-4 4.5 0 3 1.5 4.5 2 7.5.4 2.6 1 6 2.6 6 1.5 0 1.6-4.5 4.4-4.5s2.9 4.5 4.4 4.5c1.6 0 2.2-3.4 2.6-6 .5-3 2-4.5 2-7.5C21 5 19.5 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/>' },
    flor: { n: 'Flor', p: '<circle cx="12" cy="9" r="2.4"/><path d="M12 6.6C12 4 13.5 2.5 15 3.5s.5 3.8-1.6 4.4M14.3 8.4c2.4-.9 4.4-.1 4.3 1.6s-3 2.3-4.4.8M13.4 11.2c1.5 2 1.4 4.2-.3 4.6s-3-2.2-1.6-3.9M10.5 11c-1.8 1.8-4 2-4.6.3S7.4 8 9.6 8.6M9.7 7.9C8.6 5.6 9.2 3.5 10.9 3.4M12 11.4V21M12 17c-2-2.5-4.5-2.5-5.5-2 .5 2 3 3 5.5 2zM12 19c1.8-2 4-2 5-1.5-.5 1.7-2.7 2.4-5 1.5z"/>' },
    llave: { n: 'Llave', p: '<path d="M14.7 6.3a4 4 0 015.3 5.3l-2.1-2.1-2.1.7-.7 2.1 2.1 2.1a4 4 0 01-5.3-5.3L4.6 16.4a2 2 0 002.9 2.9l7.3-7.3"/>' },
    hoja: { n: 'Hoja', p: '<path d="M5 19C4 11 9 4 20 4c0 11-7 16-15 15z"/><path d="M5 19l9-9"/>' },
    estrella: { n: 'Estrella', p: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>' },
    corazon: { n: 'Corazón', p: '<path d="M12 20s-8-4.6-8-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 018 2.5C20 15.4 12 20 12 20z"/>' },
    casa: { n: 'Casa', p: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>' },
    pesa: { n: 'Pesa', p: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>' },
    carrito: { n: 'Carrito', p: '<path d="M3 4h2l2.4 11h11.2L21 8H7"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/>' },
    chispa: { n: 'Brillo', p: '<path d="M12 3c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7zM19 15c.3 1.7.9 2.3 2.6 2.6-1.7.3-2.3.9-2.6 2.6-.3-1.7-.9-2.3-2.6-2.6 1.7-.3 2.3-.9 2.6-2.6z"/>' },
    corona: { n: 'Corona', p: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>' },
    pan: { n: 'Pan', p: '<path d="M4 13c0-4 3.6-7 8-7s8 3 8 7v5H4z"/><path d="M9 9.5l1 3M13 9l.5 3.5M16.5 10l-.5 3"/>' },
    huella: { n: 'Huella', p: '<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6" r="1.8"/><circle cx="15.5" cy="6.5" r="1.8"/><circle cx="18.5" cy="10.5" r="1.8"/><path d="M12 12c-3 0-6 4-6 6.3 0 1.6 1.3 2.2 2.6 1.8 1.2-.4 2.2-.9 3.4-.9s2.2.5 3.4.9c1.3.4 2.6-.2 2.6-1.8C18 16 15 12 12 12z"/>' },
    rayo: { n: 'Rayo', p: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>' }
  };

  var FORMAS = {
    circulo: 'Círculo', cuadro: 'Cuadro', hexagono: 'Hexágono', escudo: 'Escudo', gota: 'Gota', ninguna: 'Sin fondo'
  };

  /* Letras con fuentes del sistema: título y texto */
  var SYS = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  var LETRAS = {
    moderna: { n: 'Moderna', d: 'Limpia y directa', t: SYS, b: SYS, w: 800, ls: '-.02em', up: false },
    elegante: { n: 'Elegante', d: 'Serifa fina, de boutique', t: '"Didot", "Bodoni 72", "Bodoni MT", "Playfair Display", "Times New Roman", Georgia, serif', b: SYS, w: 700, ls: '0', up: false },
    clasica: { n: 'Clásica', d: 'Tradición y confianza', t: '"Palatino Linotype", "Book Antiqua", Palatino, "URW Palladio L", Georgia, serif', b: 'Georgia, "Times New Roman", serif', w: 700, ls: '0', up: false },
    redondeada: { n: 'Amigable', d: 'Redondeada y cercana', t: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Nunito", "Varela Round", ' + SYS, b: SYS, w: 800, ls: '0', up: false },
    fuerte: { n: 'Fuerte', d: 'Condensada, en mayúsculas', t: 'Impact, Haettenschweiler, "Arial Narrow Bold", "Franklin Gothic Bold", "Liberation Sans Narrow", sans-serif', b: SYS, w: 700, ls: '.03em', up: true },
    tecnica: { n: 'Técnica', d: 'De precisión, monoespaciada', t: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace', b: SYS, w: 700, ls: '-.01em', up: false },
    firma: { n: 'Firma', d: 'Manuscrita para el nombre', t: '"Segoe Script", "Brush Script MT", "Snell Roundhand", "URW Chancery L", cursive', b: SYS, w: 400, ls: '0', up: false }
  };

  /* Paletas sugeridas: [nombre, primario, acento, fondo, texto] */
  var PALETAS = [
    ['Marino y oro', '#1f2a44', '#c8a15a', '#f7f3ec', '#1b1b1f'],
    ['Café de olla', '#6b3e26', '#e0a458', '#fbf6ee', '#2a1d16'],
    ['Menta clínica', '#0e7490', '#5eead4', '#f4fbfc', '#0f2a33'],
    ['Rosa mexicano', '#b0306a', '#f2b5c8', '#fff7f9', '#3a1f2b'],
    ['Taller', '#c2410c', '#facc15', '#f5f5f4', '#1c1917'],
    ['Lavanda', '#6d28d9', '#f0abfc', '#faf7ff', '#2e1a47'],
    ['Mercado', '#15803d', '#f59e0b', '#fffbeb', '#1f2a1a'],
    ['Noche', '#f43f5e', '#facc15', '#0f1115', '#f3f4f6'],
    ['Terracota', '#9a3412', '#84a98c', '#fdf8f3', '#2b2118'],
    ['Cielo', '#1d4ed8', '#38bdf8', '#f5f9ff', '#0f1b33'],
    ['Grafito', '#18181b', '#a3e635', '#fafafa', '#18181b'],
    ['Olivo', '#4d5d2a', '#d4a373', '#fbfaf4', '#22261a']
  ];

  var GIROS = ['Barbería', 'Cafetería', 'Consultorio', 'Florería', 'Taller', 'Estética', 'Abarrotes', 'Gimnasio', 'Panadería', 'Veterinaria', 'Otro'];

  var SECCIONES = {
    hero: { n: 'Portada', d: 'Título grande, frase y botón principal' },
    servicios: { n: 'Servicios y precios', d: 'Lo que vendes con su precio' },
    beneficios: { n: 'Por qué elegirnos', d: 'Tres razones en tarjetas' },
    galeria: { n: 'Galería', d: 'Mosaico de trabajos o productos' },
    horario: { n: 'Horario', d: 'Días y horas, con “abierto ahora”' },
    ubicacion: { n: 'Ubicación', d: 'Dirección y mapa de referencia' },
    contacto: { n: 'Contacto', d: 'Botón grande de WhatsApp y teléfono' }
  };
  var ORDEN = ['hero', 'servicios', 'beneficios', 'galeria', 'horario', 'ubicacion', 'contacto'];
  var HORARIO_STD = [['Lunes a viernes', '9:00 – 19:00'], ['Sábado', '9:00 – 15:00'], ['Domingo', 'Cerrado']];

  function plantilla(o) {
    return {
      giro: o.giro,
      marca: { nombre: o.nombre, eslogan: o.eslogan, logo: 'texto', icono: o.icono, forma: o.forma, img: '' },
      color: { pri: o.c[0], acc: o.c[1], fondo: o.c[2], tinta: o.c[3] },
      letra: o.letra,
      boton: { forma: o.boton[0], relleno: o.boton[1], sombra: o.boton[2] !== false },
      secciones: (o.secciones || ORDEN).map(function (k) { return { k: k, on: !(o.off || []).includes(k) }; }),
      textos: {
        titulo: o.titulo, texto: o.texto, cta: o.cta || 'Escríbenos por WhatsApp',
        servicios: o.servicios.map(function (s) { return { n: s[0], d: s[1], p: s[2] }; }),
        beneficios: o.beneficios.map(function (b) { return { t: b[0], d: b[1] }; }),
        horario: (o.horario || HORARIO_STD).map(function (x) { return { d: x[0], h: x[1] }; }),
        direccion: o.direccion, colonia: o.colonia, whatsapp: o.whatsapp, referencia: o.referencia || ''
      }
    };
  }

  var PLANTILLAS = {
    barberia: plantilla({
      giro: 'Barbería', nombre: 'Navaja Norte', eslogan: 'Barbería clásica en Tulancingo', icono: 'tijeras', forma: 'escudo',
      c: ['#1f2a44', '#c8a15a', '#f7f3ec', '#1b1b1f'], letra: 'fuerte', boton: ['recto', 'solido'],
      titulo: 'Corte, barba y toalla caliente', texto: 'Llega con cita o pregunta si hay lugar. Te atendemos sin prisas y con navaja.', cta: 'Aparta tu lugar',
      servicios: [['Corte clásico', 'Tijera y máquina, lavado incluido', '150'], ['Arreglo de barba', 'Perfilado con navaja y toalla caliente', '120'], ['Corte + barba', 'El paquete completo', '240'], ['Corte infantil', 'Menores de 12 años', '110']],
      beneficios: [['Navaja desechable', 'Una nueva por cliente, siempre.'], ['Sin esperas', 'Con cita te atendemos a tu hora.'], ['Estacionamiento', 'Frente al local, sin costo.']],
      horario: [['Martes a sábado', '10:00 – 20:00'], ['Domingo', '10:00 – 15:00'], ['Lunes', 'Cerrado']],
      direccion: 'Av. 21 de Marzo 214', colonia: 'Centro', whatsapp: '7751428830', referencia: 'A media cuadra del jardín La Floresta'
    }),
    cafeteria: plantilla({
      giro: 'Cafetería', nombre: 'Café La Neblina', eslogan: 'Café de altura y pan del día', icono: 'taza', forma: 'circulo',
      c: ['#6b3e26', '#e0a458', '#fbf6ee', '#2a1d16'], letra: 'clasica', boton: ['pildora', 'solido'],
      titulo: 'Un café calientito para la neblina de Tulancingo', texto: 'Grano de la Sierra de Hidalgo tostado cada semana, pan dulce de la casa y un rincón tranquilo para platicar.', cta: 'Pide para llevar',
      servicios: [['Americano', 'Taza de 12 oz, grano de Tenango', '38'], ['Capuchino', 'Con leche entera o de almendra', '52'], ['Chocolate de metate', 'Con agua o leche y canela', '48'], ['Concha rellena', 'De nata o de frijol dulce', '32']],
      beneficios: [['Tostado local', 'Compramos directo a productores de la sierra.'], ['Wifi y enchufes', 'Para trabajar o estudiar a gusto.'], ['Para llevar', 'Pide por WhatsApp y pasa por él.']],
      horario: [['Lunes a sábado', '7:30 – 21:00'], ['Domingo', '8:30 – 14:00']],
      direccion: 'Calle Hidalgo 108', colonia: 'Centro', whatsapp: '7751093316', referencia: 'Junto a la Catedral'
    }),
    consultorio: plantilla({
      giro: 'Consultorio', nombre: 'Sonrisa Clara', eslogan: 'Odontología familiar', icono: 'diente', forma: 'cuadro',
      c: ['#0e7490', '#5eead4', '#f4fbfc', '#0f2a33'], letra: 'moderna', boton: ['suave', 'solido'],
      titulo: 'Tu dentista de confianza, cerca de casa', texto: 'Limpiezas, resinas y ortodoncia con citas puntuales. Atendemos a niños y adultos.', cta: 'Agenda tu cita',
      servicios: [['Consulta y revisión', 'Incluye plan de tratamiento', '300'], ['Limpieza dental', 'Con ultrasonido y pulido', '550'], ['Resina', 'Por pieza, color del diente', '650'], ['Blanqueamiento', 'Dos sesiones en consultorio', '3200']],
      beneficios: [['Citas puntuales', 'Te avisamos un día antes por WhatsApp.'], ['Material esterilizado', 'Bolsas selladas abiertas frente a ti.'], ['Pagos a meses', 'En tratamientos de ortodoncia.']],
      direccion: 'Blvd. Felipe Ángeles 1120, local 4', colonia: 'La Floresta', whatsapp: '7752034471', referencia: 'Plaza Floresta, planta alta'
    }),
    floreria: plantilla({
      giro: 'Florería', nombre: 'Florería Azahar', eslogan: 'Arreglos que dicen lo que sientes', icono: 'flor', forma: 'gota',
      c: ['#b0306a', '#f2b5c8', '#fff7f9', '#3a1f2b'], letra: 'elegante', boton: ['pildora', 'contorno'],
      titulo: 'Flores frescas para cada momento', texto: 'Ramos, arreglos para eventos y entregas a domicilio en Tulancingo el mismo día.', cta: 'Pide tu arreglo',
      servicios: [['Ramo de 12 rosas', 'Con follaje y papel coreano', '450'], ['Arreglo en caja', 'Rosas y flores de temporada', '680'], ['Centro de mesa', 'Para eventos, desde 10 piezas', '250'], ['Envío a domicilio', 'Dentro de Tulancingo', '60']],
      beneficios: [['Flor del día', 'Llega cada mañana del mercado de flores.'], ['Entrega el mismo día', 'Si pides antes de las 2 de la tarde.'], ['Tarjeta incluida', 'Escribimos tu mensaje a mano.']],
      direccion: 'Calle Juárez 305', colonia: 'Centro', whatsapp: '7751187720', referencia: 'Frente al mercado municipal'
    }),
    taller: plantilla({
      giro: 'Taller', nombre: 'El Pistón', eslogan: 'Mecánica y afinación', icono: 'llave', forma: 'hexagono',
      c: ['#c2410c', '#facc15', '#f5f5f4', '#1c1917'], letra: 'fuerte', boton: ['recto', 'solido'],
      titulo: 'Tu auto en buenas manos', texto: 'Diagnóstico por computadora, afinación y frenos. Te mandamos fotos y presupuesto antes de reparar.', cta: 'Pide tu diagnóstico',
      servicios: [['Afinación mayor', 'Bujías, filtros y limpieza de inyectores', '1450'], ['Cambio de aceite', 'Aceite sintético y filtro', '780'], ['Frenos delanteros', 'Balatas y rectificado', '1200'], ['Escaneo', 'Diagnóstico por computadora', '350']],
      beneficios: [['Garantía por escrito', '3 meses o 5,000 km en mano de obra.'], ['Fotos del avance', 'Ves cómo va tu auto por WhatsApp.'], ['Refacciones de marca', 'Te enseñamos la pieza que cambiamos.']],
      horario: [['Lunes a viernes', '8:30 – 18:30'], ['Sábado', '8:30 – 14:00'], ['Domingo', 'Cerrado']],
      direccion: 'Carretera México–Tuxpan km 2.5', colonia: 'Jaltepec', whatsapp: '7752219084'
    }),
    estetica: plantilla({
      giro: 'Estética', nombre: 'Lirio Estética', eslogan: 'Uñas, pestañas y cabello', icono: 'chispa', forma: 'circulo',
      c: ['#6d28d9', '#f0abfc', '#faf7ff', '#2e1a47'], letra: 'firma', boton: ['pildora', 'solido'],
      titulo: 'Consiéntete un rato', texto: 'Uñas, pestañas, tinte y peinados para tus eventos. Agenda y llega directo a tu lugar.', cta: 'Agenda tu cita',
      servicios: [['Uñas acrílicas', 'Con diseño sencillo', '380'], ['Lifting de pestañas', 'Con tinte incluido', '450'], ['Tinte completo', 'Cabello hasta el hombro', '650'], ['Peinado para evento', 'Incluye prueba previa', '500']],
      beneficios: [['Productos profesionales', 'Marcas que cuidan tu cabello.'], ['Ambiente tranquilo', 'Café o té mientras esperas.'], ['Paquetes para novias', 'Tú y tus damas el mismo día.']],
      direccion: 'Calle Morelos 77', colonia: 'Rojo Gómez', whatsapp: '7751650092'
    }),
    abarrotes: plantilla({
      giro: 'Abarrotes', nombre: 'Abarrotes Don Chuy', eslogan: 'Lo de diario, cerca de ti', icono: 'carrito', forma: 'cuadro',
      c: ['#15803d', '#f59e0b', '#fffbeb', '#1f2a1a'], letra: 'redondeada', boton: ['suave', 'solido'],
      titulo: 'Tu tienda de la esquina, ahora también por WhatsApp', texto: 'Mándanos tu lista y te la llevamos. Recargas, pago de servicios, refrescos fríos y frutas y verduras.', cta: 'Manda tu lista',
      servicios: [['Pedido a domicilio', 'En la colonia, compra mínima $150', '0'], ['Recargas', 'Todas las compañías', ''], ['Pago de luz y agua', 'Comisión por recibo', '12'], ['Garrafón de agua', 'Rellenado o nuevo', '35']],
      beneficios: [['Abierto temprano', 'Desde las 7 para tu desayuno.'], ['Fiado para vecinos', 'Pregunta por tu cuenta.'], ['Precios justos', 'Ofertas cada semana.']],
      horario: [['Todos los días', '7:00 – 22:00']],
      direccion: 'Calle Allende 52', colonia: 'Napateco', whatsapp: '7751302245', secciones: ['hero', 'servicios', 'beneficios', 'horario', 'ubicacion', 'contacto', 'galeria'], off: ['galeria']
    }),
    gimnasio: plantilla({
      giro: 'Gimnasio', nombre: 'Fuerza Hidalgo', eslogan: 'Gimnasio y funcional', icono: 'pesa', forma: 'hexagono',
      c: ['#f43f5e', '#facc15', '#0f1115', '#f3f4f6'], letra: 'fuerte', boton: ['recto', 'solido'],
      titulo: 'Entrena con gente que te empuja', texto: 'Pesas, clases de funcional y spinning. Primera semana sin costo para que lo pruebes.', cta: 'Quiero mi semana gratis',
      servicios: [['Mensualidad', 'Acceso libre a pesas y cardio', '450'], ['Clases de funcional', 'Lunes a viernes 7 y 19 h', '550'], ['Visita', 'Un día completo', '60'], ['Plan con nutrióloga', 'Valoración y menú mensual', '700']],
      beneficios: [['Entrenadores en piso', 'Te corrigen la técnica.'], ['Abierto desde las 6', 'Para entrenar antes del trabajo.'], ['Sin inscripción', 'Solo pagas tu mes.']],
      horario: [['Lunes a viernes', '6:00 – 22:00'], ['Sábado', '7:00 – 15:00'], ['Domingo', '8:00 – 13:00']],
      direccion: 'Av. Juárez 1406', colonia: 'Las Torres', whatsapp: '7752041188'
    }),
    panaderia: plantilla({
      giro: 'Panadería', nombre: 'Panadería La Espiga', eslogan: 'Pan de horno de leña', icono: 'pan', forma: 'circulo',
      c: ['#9a3412', '#84a98c', '#fdf8f3', '#2b2118'], letra: 'clasica', boton: ['suave', 'solido'],
      titulo: 'Pan recién salido, dos veces al día', texto: 'Conchas, cocoles y pan de pulque como los de antes. Hacemos pasteles y pan para eventos sobre pedido.', cta: 'Haz tu pedido',
      servicios: [['Pieza de pan dulce', 'Concha, cuerno, oreja y más', '12'], ['Pan de pulque', 'La pieza grande', '35'], ['Pastel tres leches', 'Para 20 personas', '520'], ['Bolillo', 'Por pieza', '3']],
      beneficios: [['Horno de leña', 'El sabor de siempre.'], ['Dos horneadas', 'A las 7 de la mañana y a las 6 de la tarde.'], ['Pedidos para eventos', 'Bocadillos y pan para fiestas.']],
      horario: [['Todos los días', '6:30 – 21:30']],
      direccion: 'Calle Ocampo 230', colonia: 'Vicente Guerrero', whatsapp: '7751776503'
    }),
    veterinaria: plantilla({
      giro: 'Veterinaria', nombre: 'Huellitas', eslogan: 'Clínica veterinaria', icono: 'huella', forma: 'gota',
      c: ['#1d4ed8', '#38bdf8', '#f5f9ff', '#0f1b33'], letra: 'redondeada', boton: ['pildora', 'solido'],
      titulo: 'Cuidamos a tu familia de cuatro patas', texto: 'Consultas, vacunas, estética canina y urgencias. Te recordamos sus vacunas por WhatsApp.', cta: 'Agenda su consulta',
      servicios: [['Consulta general', 'Revisión completa', '250'], ['Vacuna múltiple', 'Incluye cartilla', '320'], ['Baño y corte', 'Perro mediano', '280'], ['Desparasitación', 'Según su peso', '120']],
      beneficios: [['Recordatorios', 'Te avisamos de sus vacunas.'], ['Urgencias', 'Atendemos fines de semana.'], ['Trato amoroso', 'Sin prisas y con paciencia.']],
      direccion: 'Calle Guerrero 418', colonia: 'Medias Tierras', whatsapp: '7752087719'
    }),
    blanco: plantilla({
      giro: 'Otro', nombre: 'Mi negocio', eslogan: 'Escribe aquí tu frase', icono: 'iniciales', forma: 'circulo',
      c: ['#18181b', '#a3e635', '#fafafa', '#18181b'], letra: 'moderna', boton: ['suave', 'solido'],
      titulo: 'Lo que haces, dicho en una frase', texto: 'Explica en dos líneas qué vendes y por qué te deberían elegir a ti.',
      servicios: [['Servicio 1', 'Descripción corta', '100'], ['Servicio 2', 'Descripción corta', '200'], ['Servicio 3', 'Descripción corta', '300']],
      beneficios: [['Razón 1', 'Algo que te hace diferente.'], ['Razón 2', 'Algo que tus clientes valoran.'], ['Razón 3', 'Algo que da confianza.']],
      direccion: 'Calle y número', colonia: 'Centro', whatsapp: ''
    })
  };
  var PLANTILLA_ORDEN = ['barberia', 'cafeteria', 'consultorio', 'floreria', 'taller', 'estetica', 'abarrotes', 'gimnasio', 'panaderia', 'veterinaria'];

  /* Solicitudes de ejemplo (llegan al panel del estudio) */
  var NECESIDADES = { logo: 'Logo y colores', web: 'Página web', tarjetas: 'Tarjetas de presentación', redes: 'Imagen para redes', menu: 'Menú o catálogo', lona: 'Lona o letrero' };
  var SOLICITUDES = [
    { base: 'panaderia', contacto: 'Rosa Elena Téllez', tel: '7751776503', necesita: ['logo', 'tarjetas', 'lona'], comentario: 'Queremos cambiar la lona del local para diciembre. El logo de ahora lo hizo mi hijo en Word.', estado: 'nueva', dias: 0.08, notas: [] },
    { base: 'veterinaria', contacto: 'Mvz. Andrés Olvera', tel: '7752087719', necesita: ['logo', 'web', 'redes'], comentario: '¿Se puede agregar un botón para agendar consultas?', estado: 'diseno', dias: 2, notas: ['Le mandé 3 propuestas de huella, eligió la de gota.'] },
    { base: 'estetica', contacto: 'Karla Mendoza', tel: '7751650092', necesita: ['logo', 'redes'], comentario: 'Me gustan los tonos lila. Quiero algo para mis historias de Instagram.', estado: 'revision', dias: 4, notas: ['Enviado el kit de marca, espera respuesta.'] },
    { base: 'taller', contacto: 'Ing. Saúl Ramírez', tel: '7752219084', necesita: ['logo', 'web', 'tarjetas'], comentario: '', estado: 'entregada', dias: 9, notas: ['Entregados archivos en PNG, SVG y PDF.', 'Tarjetas impresas: 500 piezas.'] }
  ];

  window.CV_DATOS = {
    ICONOS: ICONOS, FORMAS: FORMAS, LETRAS: LETRAS, PALETAS: PALETAS, GIROS: GIROS, SECCIONES: SECCIONES, ORDEN: ORDEN,
    PLANTILLAS: PLANTILLAS, PLANTILLA_ORDEN: PLANTILLA_ORDEN, NECESIDADES: NECESIDADES, SOLICITUDES: SOLICITUDES
  };
})();
