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

  // ---------------------------------------------------------------- agenda y tablero de compromisos
  var G = A.agenda;
  if (G) {
    var todas = [], cuenta = { 'Por iniciar': 0, 'En curso': 0, 'Logrado': 0 };
    G.ejes.forEach(function (e) { e.acciones.forEach(function (a) { todas.push(a); cuenta[a.estado] = (cuenta[a.estado] || 0) + 1; }); });
    var claseE = function (e) { return e === 'Logrado' ? 'ok' : e === 'En curso' ? 'cur' : 'ini'; };
    h = '<h2 class="am-h">Mi agenda 2026 – 2028</h2><p class="intro">' + esc(G.lema) + '</p>' +
      '<div class="am-obj">' + G.objetivos.map(function (o, i) { return '<div><span>Objetivo ' + (i + 1) + ' · ' + esc(o[0]) + '</span><p>' + esc(o[1]) + '</p></div>'; }).join('') + '</div>' +
      '<div class="am-tablero"><b>Tablero de compromisos</b>' + ['Por iniciar', 'En curso', 'Logrado'].map(function (k) { return '<span class="am-est ' + claseE(k) + '">' + cuenta[k] + ' ' + k.toLowerCase() + '</span>'; }).join('') +
      '<div class="am-barra">' + ['Logrado', 'En curso'].map(function (k) { return '<i class="' + claseE(k) + '" style="width:' + (100 * cuenta[k] / todas.length) + '%"></i>'; }).join('') + '</div></div>' +
      G.ejes.map(function (e) {
        return '<div class="am-eje" id="eje-' + esc(e.id) + '"><h3>' + ico(e.icono) + ' ' + esc(e.titulo) + '</h3><p class="am-mut">' + esc(e.objetivo) + '</p><div class="am-acc">' +
          e.acciones.map(function (a, i) {
            return '<div class="am-ac"><div class="am-ac-h"><span class="am-n">' + (i + 1) + '</span><b>' + esc(a.titulo) + '</b><span class="am-est ' + claseE(a.estado) + '">' + esc(a.estado) + '</span></div>' +
              '<p>' + esc(a.detalle) + '</p><div class="am-ac-m">' + (a.herramienta ? '<span>' + ico('FaCogs') + ' ' + esc(a.herramienta) + '</span>' : '') + (a.base ? '<span>' + ico('FaBalanceScale') + ' ' + esc(a.base) + '</span>' : '') + '</div></div>';
          }).join('') + '</div>' + (e.id === 'juventudes' && A.distritos ? distritos() : '') + '</div>';
      }).join('') +
      '<h3 class="am-g">Cómo lo haré: las herramientas de la Asamblea</h3><div class="am-herr">' + G.herramientas.map(function (x) { return '<div><b>' + esc(x[0]) + '</b><p>' + esc(x[1]) + '</p></div>'; }).join('') + '</div>';
    $('#agenda').innerHTML = h;
  }
  function distritos() {
    var D = A.distritos, con = D.filter(function (d) { return d[1]; }).length;
    return '<div class="am-dis"><h4>Consejos distritales de participación de la juventud · ' + con + ' de ' + D.length + ' distritos con ordenanza registrada</h4>' +
      '<p class="am-mut">Iré completando este mapa con la respuesta de cada municipalidad. Si sabes cómo está el consejo de tu distrito, cuéntamelo en el buzón.</p>' +
      '<div class="am-dis-g">' + D.map(function (d) {
        return '<span class="' + (d[1] || 'sin') + '" title="' + esc(d[2] || 'Sin información todavía') + '">' + esc(d[0]) + '</span>';
      }).join('') + '</div><div class="am-ley"><span class="activo">Activo</span><span class="ordenanza">Creado por ordenanza</span><span class="sin">Sin información todavía</span></div></div>';
  }

  // ---------------------------------------------------------------- propuestas normativas
  var P = A.propuestas || [];
  if (P.length) {
    h = '<h2 class="am-h">Propuestas normativas</h2><p class="intro">Proyectos de ordenanza, informes y solicitudes que preparo para llevar a la Asamblea, al Concejo Metropolitano y al Congreso. Los publico para que cualquier persona los lea y opine antes de presentarlos.</p>' +
      P.map(function (p) {
        return '<article class="am-prop" id="' + esc(p.id) + '"><div class="am-prop-h"><span class="tag">' + esc(p.tipo) + '</span><span class="tag gold">' + esc(p.estado) + '</span><span class="am-mut">' + esc(p.version) + ' · ' + fecha(p.fecha) + '</span></div>' +
          '<h3>' + esc(p.titulo) + '</h3><p>' + esc(p.resumen) + '</p>' +
          ((p.calendario || []).length ? '<h4 class="am-g">' + ico('FaCalendarAlt') + ' Las fechas únicas que propongo</h4><div class="am-tab am-cal"><table><thead><tr><th>Espacio</th><th>Fecha única, todos los años</th></tr></thead><tbody>' +
            p.calendario.map(function (c) { return '<tr><td>' + esc(c[0]) + '</td><td>' + esc(c[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
          ((p.vias || []).length ? '<h4 class="am-g">' + ico('FaBalanceScale') + ' ' + (p.vias.length === 2 ? 'Dos vías' : 'Vías') + ' para que se apruebe</h4><div class="am-vias">' + p.vias.map(function (v) {
            return '<div class="am-via"><div class="am-via-h">' + ico(v.icono || 'FaLandmark') + '<b>' + esc(v.titulo) + '</b></div><span class="tag gold">' + esc(v.estado) + '</span><p>' + esc(v.texto) + '</p><ol>' + (v.pasos || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
          }).join('') + '</div>' : '') +
          ((p.puntos || []).length ? '<h4 class="am-g">Qué más propone</h4><ul>' + p.puntos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
          '<div class="am-a">' + (p.archivos || []).map(function (a) { return enlace(a[0], a[1]); }).join('') +
          '<a class="chip am-opina" href="#participa" data-tema="' + esc(p.temaBuzon || 'Calendario único de participación') + '">' + ico('FaCommentDots') + ' Opina sobre esta propuesta</a></div></article>';
      }).join('');
    $('#propuestas').innerHTML = h;
    Array.prototype.forEach.call(document.querySelectorAll('.am-opina'), function (b) {
      b.addEventListener('click', function () {
        var f = document.getElementById('fBuzon'); if (!f) return;
        f.tema.value = b.getAttribute('data-tema'); f.tipo.value = 'Propuesta';
        setTimeout(function () { f.mensaje.focus({ preventScroll: true }); }, 400);
      });
    });
  }

  // ---------------------------------------------------------------- música (campaña Lima participa)
  var M = A.musica || [];
  if (M.length && $('#musica')) {
    $('#musica').innerHTML = '<h2 class="am-h">Lima participa: la canción</h2><p class="intro">Canciones para invitar a toda Lima a participar. Escúchalas y compártelas.</p>' +
      M.map(function (m) {
        return '<article class="am-tema" id="' + esc(m.id) + '"><img src="' + esc(m.portada) + '" alt="" loading="lazy" width="120" height="120"><div class="am-tema-c">' +
          '<div class="am-ap-h"><span class="tag">' + esc(m.genero) + '</span><span class="am-mut">' + esc(m.duracion) + ' · ' + fecha(m.fecha) + '</span></div>' +
          '<h3>' + esc(m.titulo) + '</h3><p>' + esc(m.resumen) + '</p>' +
          '<audio controls preload="none" src="' + esc(m.audio) + '"></audio>' +
          '<details><summary>Ver la letra</summary><pre class="am-letra">' + esc(m.letra) + '</pre></details>' +
          '<p class="am-mut am-cred">' + esc(m.creditos) + '</p>' +
          '<div class="am-a"><a class="chip" href="' + esc(m.audio) + '" download>' + ico('FaDownload') + ' Descargar MP3</a></div></div></article>';
      }).join('');
  }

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
