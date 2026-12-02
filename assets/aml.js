/* aml.js — /aml/ (Asamblea Metropolitana de Lima). Datos en assets/aml-datos.js (a mano). */
(function () {
  'use strict';
  var A = window.AML; if (!A) return;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ico = function (n) { return '<i data-icon="' + n + '"></i>'; };
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
  function fecha(f) {
    if (!f) return '';
    var p = String(f).split('-');
    if (p.length === 1) return p[0];
    if (p.length === 2) return MES[+p[1] - 1].replace(/^./, function (c) { return c.toUpperCase(); }) + ' de ' + p[0];
    return (+p[2]) + ' de ' + MES[+p[1] - 1] + ' de ' + p[0];
  }
  function href(x) { return x.archivo ? x.archivo : x.url; }
  function enlace(texto, url, icono) {
    var ext = /^https?:/.test(url);
    return '<a class="chip" href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener"' : ' target="_blank"') + '>' + ico(icono || (ext ? 'FaExternalLinkAlt' : 'FaFilePdf')) + ' ' + esc(texto) + '</a>';
  }
  var hoy = new Date().toISOString().slice(0, 10);

  // ---------------------------------------------------------------- mandato
  var vig = A.representacion.filter(function (r) { return r.estado === 'vigente'; })[0] || A.representacion[0];
  var h = '<div class="am-hero"><div class="am-hero-t"><span class="am-pill">' + (vig.desde > hoy ? 'Próximo periodo' : 'Periodo vigente') + '</span>' +
    '<h2>Representante de la sociedad civil · ' + esc(vig.periodo) + '</h2>' +
    '<p><b>' + esc(vig.organizacion) + '</b>' + (vig.segmento ? ' · ' + esc(vig.segmento) : '') + '</p>' +
    '<p class="am-mut">Del ' + fecha(vig.desde) + ' al ' + fecha(vig.hasta) + '. ' + esc(vig.nota) + '</p></div>' +
    '<ol class="am-per">' + A.representacion.map(function (r) {
      return '<li class="' + esc(r.estado) + '"><b>' + esc(r.periodo) + '</b><span>' + (r.estado === 'vigente' ? 'En curso' : 'Concluido') + '</span></li>';
    }).join('') + '</ol></div>';
  $('#mandato').innerHTML = h;

  // ---------------------------------------------------------------- rendición de cuentas
  var R = A.rendicion || [];
  h = '<h2 class="am-h">Rendición de cuentas</h2><p class="intro">Como representante debo informar por escrito, tras cada periodo de sesiones, lo que hice con el mandato (art. 27 del reglamento). Lo publico aquí para cualquier persona, no solo para las organizaciones que votaron.</p>';
  if (!R.length) {
    h += '<div class="am-vacio">' + ico('FaFileContract') + '<div><b>El primer informe del periodo 2026 – 2028 se publicará aquí</b><p>Cada informe resume las sesiones a las que asistí, mis intervenciones y propuestas, los acuerdos y su seguimiento.</p></div></div>';
  } else {
    h += R.map(function (r) {
      return '<article class="am-inf" id="' + esc(r.id) + '"><div class="am-inf-f">' + fecha(r.fecha) + (r.periodo ? '<span class="tag">' + esc(r.periodo) + '</span>' : '') + '</div><div>' +
        '<h3>' + esc(r.titulo) + '</h3>' + (r.resumen ? '<p>' + esc(r.resumen) + '</p>' : '') +
        ((r.puntos || []).length ? '<ul>' + r.puntos.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
        ((r.archivos || []).length ? '<div class="am-a">' + r.archivos.map(function (a) { return enlace(a[0], a[1]); }).join('') + '</div>' : '') + '</div></article>';
    }).join('');
  }
  $('#rendicion').innerHTML = h;

  // ---------------------------------------------------------------- sesiones
  var S = A.sesiones || [];
  h = '<h2 class="am-h">Sesiones</h2><p class="intro">La Asamblea tiene dos sesiones ordinarias al año. Por cada una anoto los temas, mi participación y los documentos.</p>';
  h += S.length ? S.map(function (s) {
    return '<article class="am-ses" id="' + esc(s.id) + '"><div class="am-ses-f"><b>' + esc(s.fechaTexto || fecha(s.fecha)) + '</b><span class="tag' + (s.tipo === 'Ordinaria' ? '' : ' gold') + '">' + esc(s.tipo) + '</span></div><div>' +
      '<h3>' + esc(s.titulo) + '</h3>' + (s.lugar ? '<p class="am-mut">' + esc(s.lugar) + '</p>' : '') +
      ((s.temas || []).length ? '<div class="am-temas">' + s.temas.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
      (s.participacion ? '<p class="am-part"><b>Mi participación:</b> ' + esc(s.participacion) + '</p>' : '') +
      (((s.archivos || []).length || (s.enlaces || []).length) ? '<div class="am-a">' + (s.archivos || []).map(function (a) { return enlace(a[0], a[1]); }).join('') + (s.enlaces || []).map(function (a) { return enlace(a[0], a[1]); }).join('') + '</div>' : '') +
      '</div></article>';
  }).join('') : '<div class="am-vacio">' + ico('FaCalendarAlt') + '<div><b>Aún no hay sesiones registradas</b></div></div>';
  $('#sesiones').innerHTML = h;

  // ---------------------------------------------------------------- cifras
  $('#cifras').innerHTML = [['72', 'miembros plenos'], ['42', 'alcaldes distritales'], ['29', 'representantes de la sociedad civil'], ['16', 'segmentos de organizaciones'], ['2', 'sesiones ordinarias al año'], ['2 años', 'de mandato']]
    .map(function (c) { return '<div class="am-c"><b>' + c[0] + '</b><span>' + c[1] + '</span></div>'; }).join('');

  // ---------------------------------------------------------------- elección
  var E = A.eleccion, n = 0;
  E.segmentos.forEach(function (s) { n += s[1].length; });
  h = '<h2 class="am-h">Elección de representantes ' + esc(E.periodo) + '</h2>' +
    '<p class="intro">Las organizaciones de la sociedad civil inscritas eligieron a sus representantes el ' + fecha(E.fecha) + ', de ' + esc(E.horario) + ', en el ' + esc(E.lugar) + '. Resultaron elegidas ' + n + ' organizaciones en 16 segmentos.</p>' +
    '<div class="am-tab"><table><thead><tr><th>N.°</th><th>Segmento</th><th>Organizaciones elegidas</th></tr></thead><tbody>' +
    E.segmentos.map(function (s, i) {
      var mio = s[1].some(function (o) { return /POLITON/.test(o); });
      return '<tr' + (mio ? ' class="mio"' : '') + '><td>' + (i + 1) + '</td><td>' + esc(s[0]) + '</td><td>' + s[1].map(function (o) { return /POLITON/.test(o) ? '<b>' + esc(o) + '</b>' : esc(o); }).join('<br>') + '</td></tr>';
    }).join('') + '</tbody></table></div>' +
    '<div class="am-a">' + enlace('Comunicado N.° 002-2026-CE (PDF)', E.fuente) + '</div>';
  $('#eleccion').innerHTML = h;

  // ---------------------------------------------------------------- documentos
  $('#documentos').innerHTML = '<h2 class="am-h">Documentos</h2><p class="intro">Normas, comunicados y enlaces oficiales. Los PDF que publico aquí son copias de documentos públicos.</p>' +
    A.documentos.map(function (g) {
      return '<h3 class="am-g">' + esc(g.grupo) + '</h3><div class="am-docs">' + g.items.map(function (d) {
        var u = href(d), pdf = !!d.archivo;
        return '<a class="am-doc" href="' + esc(u) + '" target="_blank"' + (pdf ? '' : ' rel="noopener"') + '><span class="am-doc-i">' + ico(pdf ? 'FaFilePdf' : 'FaExternalLinkAlt') + '</span><span><b>' + esc(d.titulo) + '</b><small>' + esc([d.detalle, d.fecha ? fecha(d.fecha) : ''].filter(Boolean).join(' · ')) + '</small></span></a>';
      }).join('') + '</div>';
    }).join('');

  // ---------------------------------------------------------------- cronología
  $('#cronologia').innerHTML = '<h2 class="am-h">Cronología</h2><ol class="am-cro">' + A.cronologia.map(function (c) {
    return '<li' + (c[0] > hoy ? ' class="prox"' : '') + '><span>' + fecha(c[0]) + '</span><p>' + esc(c[1]) + '</p></li>';
  }).join('') + '</ol>';

  $('#revisado').textContent = 'Información revisada el ' + fecha(A.revisado) + '.';
  if (window.pintarIconos) pintarIconos();
})();
