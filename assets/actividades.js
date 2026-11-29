/* actividades.js — /actividades/: calendario, lista de actividades, certificados y detalle de cada actividad.
   Datos en assets/actividades-datos.js (ACTIVIDADES, CERTIFICADOS) + las ponencias de assets/ponencias.js.
   Enlaces directos: #calendario · #actividades · #certificados · #a=<id actividad> · #c=<id certificado> */
(function () {
  'use strict';
  var ROOT = document.body.getAttribute('data-root') || '../';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ico = function (n) { return '<i data-icon="' + n + '"></i>'; };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var HOY = new Date(); var HOYS = HOY.getFullYear() + '-' + ('0' + (HOY.getMonth() + 1)).slice(-2) + '-' + ('0' + HOY.getDate()).slice(-2);

  // ---------------------------------------------------------------- datos
  var CERT = {}; (window.CERTIFICADOS || []).forEach(function (c) { CERT[c.id] = c; });
  var PON = {}; (window.PONENCIAS || []).forEach(function (p) { PON[p.id] = p; });
  var A = (window.ACTIVIDADES || []).map(function (a) { return Object.assign({}, a); });
  var yaPon = {}; A.forEach(function (a) { if (a.ponencia) yaPon[a.ponencia] = 1; });
  (window.PONENCIAS || []).forEach(function (p) {
    if (p.oculto || !p.fecha) return;
    A.push({ id: 'ponencia-' + p.id, inicio: p.fecha, tipo: 'Exposición', rol: 'Expositor', titulo: p.titulo, lugar: p.lugar, resumen: p.subtitulo || p.resumen, ponencia: p.id, auto: 1 });
  });
  A.forEach(function (a) { a.fin = a.fin || a.inicio; a.clase = 't-' + a.tipo.split(' ')[0]; });
  A.sort(function (x, y) { return y.inicio.localeCompare(x.inicio); });
  var POR = {}; A.forEach(function (a) { POR[a.id] = a; });

  function exacta(f) { return /^\d{4}-\d{2}-\d{2}$/.test(f); }
  function estado(a) {
    var fin = exacta(a.fin) ? a.fin : a.fin + (a.fin.length === 4 ? '-12-31' : '-31');
    if (exacta(a.inicio) && a.inicio > HOYS) return 'proximo';
    if (a.inicio <= HOYS && fin >= HOYS && a.inicio !== a.fin) return 'curso';
    return '';
  }
  function fechaTxt(f, corta) {
    var p = f.split('-');
    if (p.length === 1) return p[0];
    if (p.length === 2) return MESES[+p[1] - 1] + ' ' + p[0];
    return +p[2] + ' ' + (corta ? MES3[+p[1] - 1] : 'de ' + MESES[+p[1] - 1]) + (corta ? '' : ' de ' + p[0]);
  }
  function rango(a) {
    if (a.fin === a.inicio) return fechaTxt(a.inicio);
    if (a.inicio.length === 4 || a.fin.length === 4) return a.inicio.slice(0, 4) + ' – ' + a.fin.slice(0, 4);
    if (a.inicio.slice(0, 7) === a.fin.slice(0, 7) && exacta(a.inicio) && exacta(a.fin)) return +a.inicio.slice(8) + ' al ' + fechaTxt(a.fin);
    return fechaTxt(a.inicio) + ' al ' + fechaTxt(a.fin);
  }
  function tagTipo(a) { return '<span class="tag tipo ' + a.clase + '">' + esc(a.tipo) + '</span>'; }
  function tagEstado(a) { var e = estado(a); return e === 'proximo' ? '<span class="tag gold">Próximo</span>' : e === 'curso' ? '<span class="tag gold">En curso</span>' : ''; }
  function media(a, f) { return ROOT + 'actividades/media/' + a.id + '/' + f; }
  function mini(f) { return f.replace(/\.jpg$/, '-p.jpg'); }
  function tieneDetalle(a) { return a.media || (a.certificados || []).length || (a.instagram || []).length || (a.puntos || []).length || a.ponencia; }

  // ---------------------------------------------------------------- resumen
  var certs = window.CERTIFICADOS || [];
  var prox = A.filter(function (a) { return estado(a) === 'proximo'; });
  $('#stats').innerHTML = '<div class="ac-stat"><b>' + A.length + '</b><span>actividades</span></div>' +
    '<div class="ac-stat"><b>' + A.filter(function (a) { return a.tipo === 'Taller' || a.tipo === 'Ponencia' || a.tipo === 'Exposición'; }).length + '</b><span>talleres y exposiciones</span></div>' +
    '<div class="ac-stat"><b>' + certs.length + '</b><span>certificados</span></div>' +
    (prox.length ? '<div class="ac-stat prox"><b>' + prox.length + '</b><span>' + (prox.length === 1 ? 'próxima: ' : 'próximas, la primera: ') + esc(prox[prox.length - 1].titulo) + '</span></div>' : '');

  // ---------------------------------------------------------------- pestañas
  var VISTAS = ['calendario', 'actividades', 'certificados'], hechas = {};
  var PINTA = { calendario: pintarCal, actividades: pintarLista, certificados: pintarCerts };
  function vista(v, sinHash) {
    if (VISTAS.indexOf(v) < 0) v = 'calendario';
    $$('#tabs [data-v]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-v') === v)); });
    VISTAS.forEach(function (x) { $('#v-' + x).hidden = x !== v; });
    if (!hechas[v]) { PINTA[v](); hechas[v] = 1; }
    if (!sinHash) try { history.replaceState(null, '', '#' + v); } catch (e) { }
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) vista(b.getAttribute('data-v')); });

  // ---------------------------------------------------------------- calendario
  var mesVista = (function () {
    // abre en el mes de la próxima actividad si es este mes o el siguiente; si no, en el mes actual
    return { y: HOY.getFullYear(), m: HOY.getMonth() };
  })();
  function enDia(ds) {
    return A.filter(function (a) { return exacta(a.inicio) && a.inicio <= ds && (exacta(a.fin) ? a.fin : a.inicio) >= ds; });
  }
  function pintarCal() {
    var y = mesVista.y, m = mesVista.m, primero = new Date(y, m, 1), off = (primero.getDay() + 6) % 7, dias = new Date(y, m + 1, 0).getDate();
    var celdas = '', i;
    ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].forEach(function (d) { celdas += '<div class="cal-d">' + d + '</div>'; });
    var inicio = new Date(y, m, 1 - off);
    for (i = 0; i < 42; i++) {
      var d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
      if (i >= 35 && d.getMonth() !== m) break;
      var ds = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      var ev = enDia(ds);
      celdas += '<div class="cal-c' + (d.getMonth() !== m ? ' fuera' : '') + (ds === HOYS ? ' hoy' : '') + '"><span class="n">' + d.getDate() + '</span>' +
        ev.map(function (a) { return '<button class="cal-e ' + a.clase + '" data-a="' + esc(a.id) + '" title="' + esc(a.titulo) + '">' + esc(a.titulo) + '</button>'; }).join('') + '</div>';
    }
    var pref = y + '-' + ('0' + (m + 1)).slice(-2);
    var delMes = A.filter(function (a) { return exacta(a.inicio) && (a.inicio.slice(0, 7) === pref || (exacta(a.fin) && a.inicio.slice(0, 7) < pref && a.fin.slice(0, 7) >= pref)); });
    $('#v-calendario').innerHTML = '<div class="cal"><div class="cal-h"><button class="cal-b" data-mes="-1" aria-label="Mes anterior">' + ico('FaChevronLeft') + '</button>' +
      '<h2>' + MESES[m] + ' ' + y + '</h2><button class="cal-b" data-mes="hoy">Hoy</button><button class="cal-b" data-mes="1" aria-label="Mes siguiente">' + ico('FaChevronRight') + '</button></div>' +
      '<div class="cal-g">' + celdas + '</div></div>' +
      '<div class="cal-mes"><h3>' + (delMes.length ? 'En ' + MESES[m] + ' de ' + y : 'No hay actividades en ' + MESES[m] + ' de ' + y) + '</h3>' + delMes.slice().reverse().map(tarjeta).join('') +
      (prox.length && !delMes.some(function (a) { return estado(a) === 'proximo'; }) ? '<h3>Próximamente</h3>' + prox.slice().reverse().map(tarjeta).join('') : '') + '</div>';
    if (window.pintarIconos) pintarIconos($('#v-calendario'));
  }
  $('#v-calendario').addEventListener('click', function (e) {
    var b = e.target.closest('[data-mes]'); if (!b) return;
    var v = b.getAttribute('data-mes');
    if (v === 'hoy') { mesVista = { y: HOY.getFullYear(), m: HOY.getMonth() }; }
    else { var d = new Date(mesVista.y, mesVista.m + (+v), 1); mesVista = { y: d.getFullYear(), m: d.getMonth() }; }
    pintarCal();
  });

  // ---------------------------------------------------------------- lista
  function tarjeta(a) {
    var e = estado(a), b = [];
    if (tieneDetalle(a)) b.push('<button class="chip" data-a="' + esc(a.id) + '">' + ico('FaEye') + ' Ver detalle' + (a.media ? ', fotos y video' : '') + '</button>');
    if (a.ponencia && PON[a.ponencia]) b.push('<a class="chip" href="' + esc(ROOT + 'ponencias/' + PON[a.ponencia].ruta) + '">' + ico('FaPlay') + ' ' + (a.auto ? 'Ver la presentación' : 'Presentación relacionada') + '</a>');
    (a.certificados || []).forEach(function (c) { if (CERT[c]) b.push('<button class="chip" data-c="' + esc(c) + '">' + ico('FaCertificate') + ' Certificado</button>'); });
    (a.enlaces || []).forEach(function (l) { b.push('<a class="chip" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + ico('FaExternalLinkAlt') + ' ' + esc(l[0]) + '</a>'); });
    var fotos = a.media && a.media.fotos ? '<div class="act-mini">' + a.media.fotos.slice(0, 4).map(function (f) { return '<img src="' + esc(media(a, mini(f))) + '" alt="" loading="lazy">'; }).join('') + '</div>' : '';
    var f = exacta(a.inicio) ? fechaTxt(a.inicio, true) + (a.fin !== a.inicio && exacta(a.fin) ? '<small>al ' + fechaTxt(a.fin, true) + '</small>' : '') + '<small>' + a.inicio.slice(0, 4) + '</small>' : esc(rango(a));
    return '<article class="act' + (e === 'proximo' ? ' prox' : '') + '" id="act-' + esc(a.id) + '"><div class="act-f">' + f + '</div><div>' +
      '<div class="meta">' + tagTipo(a) + tagEstado(a) + '</div><h3>' + esc(a.titulo) + '</h3>' +
      '<div class="sub2">' + [a.rol, a.lugar].filter(Boolean).map(esc).join(' · ') + '</div>' +
      (a.resumen ? '<p>' + esc(a.resumen) + '</p>' : '') + fotos + (b.length ? '<div class="act-b">' + b.join('') + '</div>' : '') + '</div></article>';
  }
  var filtro = '';
  function pintarLista() {
    var tipos = []; A.forEach(function (a) { if (tipos.indexOf(a.tipo) < 0) tipos.push(a.tipo); });
    var lista = A.filter(function (a) { return !filtro || a.tipo === filtro; }), html = '', anio = '';
    lista.forEach(function (a) { var y = a.inicio.slice(0, 4); if (y !== anio) { anio = y; html += '<h2 class="anio">' + y + '</h2>'; } html += tarjeta(a); });
    $('#v-actividades').innerHTML = '<div class="filtros"><button data-f="" aria-pressed="' + (!filtro) + '">Todas</button>' +
      tipos.map(function (t) { return '<button data-f="' + esc(t) + '" aria-pressed="' + (filtro === t) + '">' + esc(t) + '</button>'; }).join('') + '</div>' + html;
    if (window.pintarIconos) pintarIconos($('#v-actividades'));
  }
  $('#v-actividades').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { filtro = b.getAttribute('data-f'); pintarLista(); } });

  // ---------------------------------------------------------------- certificados
  function certImg(c, p) { return ROOT + 'actividades/certificados/' + c.archivo.replace(/\.pdf$/, p ? '-p.jpg' : '.jpg'); }
  function pintarCerts() {
    var l = certs.slice().sort(function (x, y) { return y.fecha.localeCompare(x.fecha); });
    $('#v-certificados').innerHTML = '<p class="intro">Toca un certificado para verlo en grande o descargarlo en PDF.</p><div class="certs">' + l.map(function (c) {
      return '<button class="cert" data-c="' + esc(c.id) + '"><img src="' + esc(certImg(c, 1)) + '" alt="' + esc(c.titulo) + '" loading="lazy"><div><b>' + esc(c.titulo) + '</b><span>' + esc(c.otorga) + '</span><span>' + esc(fechaTxt(c.fecha)) + '</span></div></button>';
    }).join('') + '</div>';
  }

  // ---------------------------------------------------------------- detalle
  var dlg = document.createElement('dialog'); dlg.id = 'det';
  dlg.innerHTML = '<div class="det-h"><b id="detT"></b><button class="det-x" aria-label="Cerrar">✕</button></div><div class="det-c" id="detC"></div>';
  document.body.appendChild(dlg);
  $('.det-x', dlg).onclick = function () { dlg.close(); };
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { $('#detC').innerHTML = ''; var v = VISTAS.filter(function (x) { return !$('#v-' + x).hidden; })[0] || 'calendario'; try { history.replaceState(null, '', '#' + v); } catch (e) { } });
  function abrir(titulo, html, hash) {
    $('#detT').textContent = titulo; $('#detC').innerHTML = html; if (window.pintarIconos) pintarIconos(dlg);
    if (!dlg.open) dlg.showModal(); $('#detC').scrollTop = 0; dlg.scrollTop = 0;
    try { history.replaceState(null, '', '#' + hash); } catch (e) { }
  }
  function detalle(id) {
    var a = POR[id]; if (!a) return;
    var dl = [['Fecha', rango(a)], ['Horario', a.horario], ['Rol', a.rol], ['Lugar', a.lugar], ['Organiza', a.organiza]].filter(function (x) { return x[1]; });
    var h = '<div class="meta">' + tagTipo(a) + tagEstado(a) + '</div><h2>' + esc(a.titulo) + '</h2>' +
      '<dl>' + dl.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' +
      (a.resumen ? '<p>' + esc(a.resumen) + '</p>' : '') + ((a.puntos || []).length ? '<ul>' + a.puntos.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '');
    if (a.media && a.media.video) h += '<h3>Video</h3><video class="det-video" controls preload="metadata" playsinline poster="' + esc(media(a, a.media.video.replace(/\.mp4$/, '-p.jpg'))) + '" src="' + esc(media(a, a.media.video)) + '"></video>';
    if (a.media && a.media.fotos) h += '<h3>Fotos</h3><div class="galeria">' + a.media.fotos.map(function (f) { return '<button data-img="' + esc(media(a, f)) + '"><img src="' + esc(media(a, mini(f))) + '" alt="Foto del taller" loading="lazy"></button>'; }).join('') + '</div>';
    if (a.media && a.media.afiches) h += '<h3>Afiches</h3><div class="galeria">' + a.media.afiches.map(function (f) { return '<button data-img="' + esc(media(a, f)) + '"><img src="' + esc(media(a, mini(f))) + '" alt="Afiche" loading="lazy"></button>'; }).join('') + '</div>';
    if ((a.certificados || []).length) h += '<h3>Certificado</h3><div class="certs">' + a.certificados.filter(function (c) { return CERT[c]; }).map(function (c) { c = CERT[c]; return '<button class="cert" data-c="' + esc(c.id) + '"><img src="' + esc(certImg(c, 1)) + '" alt="' + esc(c.titulo) + '"><div><b>' + esc(c.titulo) + '</b><span>' + esc(c.otorga) + '</span></div></button>'; }).join('') + '</div>';
    var b = [];
    if (a.ponencia && PON[a.ponencia]) b.push('<a class="chip" href="' + esc(ROOT + 'ponencias/' + PON[a.ponencia].ruta) + '">' + ico('FaPlay') + ' ' + esc(PON[a.ponencia].titulo) + '</a>');
    (a.enlaces || []).forEach(function (l) { b.push('<a class="chip" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + ico('FaExternalLinkAlt') + ' ' + esc(l[0]) + '</a>'); });
    (a.instagram || []).forEach(function (c) { b.push('<a class="chip" href="https://www.instagram.com/p/' + esc(c) + '/" target="_blank" rel="noopener">' + ico('FaInstagram') + ' Ver en Instagram</a>'); });
    if (b.length) h += '<h3>Enlaces</h3><div class="act-b">' + b.join('') + '</div>';
    if ((a.instagram || []).length) h += '<h3>Publicación</h3>' + a.instagram.map(function (c) { return '<iframe class="det-ig" src="https://www.instagram.com/p/' + esc(c) + '/embed/" loading="lazy" title="Publicación de Instagram"></iframe>'; }).join('');
    abrir(a.tipo + ' · ' + rango(a), h, 'a=' + id);
  }
  function certificado(id) {
    var c = CERT[id]; if (!c) return; var a = POR[c.actividad];
    abrir(c.titulo, '<img class="det-img" src="' + esc(certImg(c)) + '" alt="' + esc(c.titulo) + '">' +
      '<dl style="margin-top:14px"><dt>Otorga</dt><dd>' + esc(c.otorga) + '</dd><dt>Fecha</dt><dd>' + esc(fechaTxt(c.fecha)) + '</dd>' + (c.detalle ? '<dt>Detalle</dt><dd>' + esc(c.detalle) + '</dd>' : '') + '</dl>' +
      '<div class="act-b"><a class="chip" href="' + esc(ROOT + 'actividades/certificados/' + c.archivo) + '" download>' + ico('FaDownload') + ' Descargar PDF</a>' +
      (a ? '<button class="chip" data-a="' + esc(a.id) + '">' + ico('FaEye') + ' Ver la actividad</button>' : '') + '</div>', 'c=' + id);
  }
  function imagen(src) { abrir('Imagen', '<img class="det-img" src="' + esc(src) + '" alt="">', (location.hash || '#').slice(1)); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-a],[data-c],[data-img]'); if (!t) return;
    if (t.hasAttribute('data-img')) { var volver = (location.hash || '').slice(1); imagen(t.getAttribute('data-img')); var bt = document.createElement('div'); bt.className = 'act-b'; bt.style.marginTop = '10px'; bt.innerHTML = '<button class="chip" data-volver="' + esc(volver) + '">← Volver</button>'; $('#detC').appendChild(bt); return; }
    if (t.hasAttribute('data-a')) detalle(t.getAttribute('data-a')); else certificado(t.getAttribute('data-c'));
  });
  document.addEventListener('click', function (e) { var t = e.target.closest('[data-volver]'); if (!t) return; var h = t.getAttribute('data-volver'); if (/^a=/.test(h)) detalle(h.slice(2)); else if (/^c=/.test(h)) certificado(h.slice(2)); else dlg.close(); });

  // ---------------------------------------------------------------- inicio
  function desdeHash() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (/^a=/.test(h)) { vista('actividades', 1); detalle(h.slice(2)); return; }
    if (/^c=/.test(h)) { vista('certificados', 1); certificado(h.slice(2)); return; }
    vista(h);
  }
  window.addEventListener('hashchange', function () { if (/^#[ac]=/.test(location.hash) && !dlg.open) desdeHash(); });
  desdeHash();
  if (window.pintarIconos) pintarIconos();
  // celular: que se vea la opción del menú en la que estamos
  var cur = $('.top nav [aria-current]'); if (cur && cur.parentNode.scrollWidth > cur.parentNode.clientWidth) cur.parentNode.scrollLeft = cur.offsetLeft;
})();
