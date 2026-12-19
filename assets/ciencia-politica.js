/* ciencia-politica.js — /ciencia-politica/: plan de estudios con buscador y lista de requisitos para marcar.
   Lo marcado se guarda solo en este navegador (localStorage 'jg-cp-requisitos'). */
(function () {
  'use strict';
  var PLAN = window.PLAN_CP || [];
  var TIPO = { O: 'Obligatorio', E: 'Electivo', AL: 'Alternativo' };
  var porCod = {};
  PLAN.forEach(function (c) { porCod[c.cod] = c; });

  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function norm(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function cr(n) { return (Math.round(n * 10) / 10).toString(); }

  /* ---------- Plan de estudios ---------- */
  var cont = document.getElementById('cpPlan');
  if (cont) {
    var q = document.getElementById('cpBuscar');
    var res = document.getElementById('cpPlanRes');
    var botones = document.querySelectorAll('[data-tipo]');
    var tipo = '';

    function pintar() {
      var t = norm(q.value.trim());
      var html = '', total = 0, creditos = 0;
      for (var ci = 1; ci <= 10; ci++) {
        var lista = PLAN.filter(function (c) {
          if (c.c !== ci) return false;
          if (tipo && c.t !== tipo) return false;
          if (!t) return true;
          return norm(c.n + ' ' + c.cod).indexOf(t) >= 0;
        });
        if (!lista.length) continue;
        var oblig = PLAN.filter(function (c) { return c.c === ci && c.t === 'O'; }).reduce(function (a, c) { return a + c.cr; }, 0);
        html += '<div class="cp-ciclo"><h3>Ciclo ' + ci + ' <small>' + (ci <= 2 ? 'Estudios generales · ' : '') + cr(oblig) + ' créditos obligatorios</small></h3><div class="cp-cursos">';
        lista.forEach(function (c) {
          total++; creditos += c.cr;
          var pre = c.pre ? (porCod[c.pre] ? porCod[c.pre].n : c.pre) : '';
          html += '<div class="cp-curso ' + c.t + '"><b>' + esc(c.n) + '</b><small>' + esc(c.cod) + ' · ' + cr(c.cr) + ' créd. · ' + TIPO[c.t] +
            (pre ? ' · Requiere: ' + esc(pre) : '') + '</small></div>';
        });
        html += '</div></div>';
      }
      cont.innerHTML = html || '<p class="cp-plan-res">No hay asignaturas que coincidan con la búsqueda.</p>';
      res.textContent = total + (total === 1 ? ' asignatura' : ' asignaturas') + (t || tipo ? ' encontradas' : ' en el plan') + '.';
    }
    q.addEventListener('input', pintar);
    Array.prototype.forEach.call(botones, function (b) {
      b.addEventListener('click', function () {
        tipo = b.getAttribute('data-tipo');
        Array.prototype.forEach.call(botones, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        pintar();
      });
    });
    pintar();
  }

  /* ---------- Requisitos para marcar ---------- */
  var CLAVE = 'jg-cp-requisitos';
  var marcados = {};
  try { marcados = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { marcados = {}; }
  var cajas = document.querySelectorAll('.cp-check input[data-id]');
  function progreso() {
    document.querySelectorAll('[data-prog]').forEach(function (p) {
      var grupo = p.getAttribute('data-prog');
      var todos = document.querySelectorAll('.cp-check[data-grupo="' + grupo + '"] input');
      var ok = 0;
      todos.forEach(function (i) { if (i.checked) ok++; });
      p.querySelector('span').textContent = ok + ' de ' + todos.length + ' listos';
      p.querySelector('i').style.width = (todos.length ? ok / todos.length * 100 : 0) + '%';
    });
  }
  Array.prototype.forEach.call(cajas, function (i) {
    var id = i.getAttribute('data-id');
    i.checked = !!marcados[id];
    i.addEventListener('change', function () {
      if (i.checked) marcados[id] = 1; else delete marcados[id];
      try { localStorage.setItem(CLAVE, JSON.stringify(marcados)); } catch (e) {}
      progreso();
    });
  });
  progreso();
})();
