/* estudios.js — /estudios/: cuenta los cursos y documentos de cada espacio y busca cursos, sesiones y lecturas en todos.
   Lee los catálogos de Derecho, Maestría y Sistemas (window.__ESP, cargados en la página). */
(function () {
  'use strict';
  var E = window.__ESP || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var norm = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  var ESPACIO = { maestria: 'Maestría', derecho: 'Derecho', sistemas: 'Sistemas de Información' };

  function docs(c) {
    var n = 0;
    c.sesiones.forEach(function (s) { if (s.diapositivas) n++; n += (s.masDiap || []).length + (s.extra || []).length + (s.orientacion && s.orientacion.pdf ? 1 : 0); });
    n += c.lecturas.length;
    (c.documentos || []).concat(c.entregas || []).forEach(function (d) { n += d.archivos.length; });
    return n;
  }
  Object.keys(ESPACIO).forEach(function (k) {
    var el = $('[data-cuenta="' + k + '"]'), D = E[k];
    if (!el) return;
    if (!D || !D.cursos || !D.cursos.length) { el.innerHTML = '<span>Materiales en preparación</span>'; return; }
    var lec = 0, d = 0; D.cursos.forEach(function (c) { lec += c.lecturas.length; d += docs(c); });
    el.innerHTML = '<span>' + D.cursos.length + (D.cursos.length === 1 ? ' curso' : ' cursos') + '</span>' + (lec ? '<span>' + lec + ' lecturas</span>' : '') + '<span>' + d + ' documentos</span>';
  });

  // índice de búsqueda: cursos, sesiones y lecturas
  var IDX = [];
  Object.keys(ESPACIO).forEach(function (k) {
    var D = E[k]; if (!D || !D.cursos) return;
    D.cursos.forEach(function (c) {
      var base = '../' + k + '/' + c.ruta;
      IDX.push({ t: c.curso, s: ESPACIO[k] + ' · curso', u: base, x: norm(c.curso + ' ' + (c.sumilla || '') + ' ' + (c.resumen || '')) });
      c.sesiones.forEach(function (s) { IDX.push({ t: s.titulo, s: c.curso + ' · ' + s.etiqueta, u: base + '#sesiones', x: norm(s.titulo + ' ' + (s.detalle || '') + ' ' + (s.logro || '')) }); });
      c.lecturas.forEach(function (l) { IDX.push({ t: l.titulo, s: c.curso + ' · lectura · ' + (l.autor || '').split(' · ')[0], u: base + '#ver=' + encodeURIComponent(l.archivo), x: norm(l.titulo + ' ' + l.autor) }); });
    });
  });
  IDX.push({ t: 'Dinámica del Plan Contable', s: 'Contabilidad · curso', u: '../contabilidad/curso/', x: norm('dinamica del plan contable contabilidad pcge asientos libro diario certus') });
  IDX.push({ t: 'Practicar asientos contables', s: 'Contabilidad · práctica', u: '../contabilidad/', x: norm('practica asientos contables libro diario formato 5.1 pcge') });

  var q = $('#q'), res = $('#resultados');
  q.addEventListener('input', function () {
    var v = norm(q.value.trim());
    if (v.length < 2) { res.hidden = true; res.innerHTML = ''; return; }
    var pal = v.split(/\s+/), hits = IDX.filter(function (it) { return pal.every(function (p) { return it.x.indexOf(p) >= 0; }); }).slice(0, 12);
    res.hidden = false;
    res.innerHTML = hits.length ? hits.map(function (h) { return '<a href="' + esc(h.u) + '"><b>' + esc(h.t) + '</b><span>' + esc(h.s) + '</span></a>'; }).join('') : '<p>No encontré nada con «' + esc(q.value) + '».</p>';
  });
  if (window.pintarIconos) pintarIconos();
})();
