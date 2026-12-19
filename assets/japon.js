/* japon.js — pinta /japon/ desde window.JAPON (assets/japon-datos.js).
   Las casillas marcadas (pasos y documentos) se guardan solo en este navegador (localStorage 'jg-japon-pasos'). */
(function () {
  var D = window.JAPON || { oportunidades: [] }, OPS = D.oportunidades || [];
  var CLAVE = 'jg-japon-pasos';
  var MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function $(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { return {}; } }
  function guardar(o) { try { localStorage.setItem(CLAVE, JSON.stringify(o)); } catch (e) {} }
  function fechaTxt(f) {
    var p = f.split('-'), m = MES[+p[1] - 1];
    return p[2] ? (+p[2]) + ' de ' + m + ' de ' + p[0] : m.charAt(0).toUpperCase() + m.slice(1) + ' de ' + p[0];
  }
  function pasada(f) { // un mes entero cuenta como pasado cuando terminó
    var p = f.split('-'), fin = p[2] ? new Date(+p[0], +p[1] - 1, +p[2], 23, 59) : new Date(+p[0], +p[1], 0, 23, 59);
    return fin < new Date();
  }
  var marcados = leer();
  var abiertas = OPS.filter(function (o) { return o.abierto; });

  function progreso(prefijo, texto, barra, total, hechos) {
    $(texto).textContent = hechos + ' de ' + total + (prefijo === 'p' ? ' pasos' : ' documentos');
    $(barra).style.width = (total ? Math.round(hechos * 100 / total) : 0) + '%';
  }

  // Paso a paso
  function pintarPasos() {
    var html = '', total = 0, hechos = 0;
    abiertas.filter(function (o) { return o.pasos && o.pasos.length; }).forEach(function (o, i, arr) {
      if (arr.length > 1) html += '<h3 class="jp-h2">' + esc(o.nombre) + '</h3>';
      html += '<ol class="jp-pasos">';
      o.pasos.forEach(function (p, k) {
        var id = o.id + ':' + k, h = !!marcados[id]; total++; if (h) hechos++;
        html += '<li class="jp-paso' + (h ? ' hecho' : '') + '"><span class="jp-num">' + (k + 1) + '</span><div><b>' + esc(p[0]) + '</b><p>' + esc(p[1]) + '</p>' +
          (p[2] ? '<a class="jp-ir" href="' + esc(p[2]) + '" target="_blank" rel="noopener">Abrir ↗</a>' : '') +
          '</div><label class="jp-chk"><input type="checkbox" data-id="' + esc(id) + '"' + (h ? ' checked' : '') + '> Hecho</label></li>';
      });
      html += '</ol>';
    });
    $('jpPasos').innerHTML = html;
    progreso('p', 'jpProgTxt', 'jpBar', total, hechos);
  }

  // Documentos
  function pintarDocs() {
    var html = '', total = 0, hechos = 0;
    abiertas.filter(function (o) { return o.documentos && o.documentos.length; }).forEach(function (o, i, arr) {
      if (arr.length > 1) html += '<h3 class="jp-h2">' + esc(o.nombre) + '</h3>';
      o.documentos.forEach(function (g, gi) {
        html += '<h3 class="jp-grupo">' + esc(g.grupo) + '</h3><ul class="jp-docs">';
        g.items.forEach(function (d, k) {
          var id = 'd:' + o.id + ':' + gi + ':' + k, h = !!marcados[id]; total++; if (h) hechos++;
          html += '<li class="jp-doc' + (h ? ' hecho' : '') + '"><label><input type="checkbox" data-id="' + esc(id) + '"' + (h ? ' checked' : '') + '>' +
            '<span><b>' + esc(d[0]) + '</b>' + (d[2] ? ' <i class="jp-tag">' + esc(d[2]) + '</i>' : '') + '<small>' + esc(d[1]) + '</small></span></label></li>';
        });
        html += '</ul>';
      });
      if (o.notasDocumentos && o.notasDocumentos.length) {
        html += '<div class="jp-notas"><b>Ojo con esto</b><ul>' + o.notasDocumentos.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul></div>';
      }
    });
    $('jpDocs').innerHTML = html || '<p class="jp-intro">Aún no hay documentos registrados.</p>';
    progreso('d', 'jpDocTxt', 'jpDocBar', total, hechos);
  }

  function alMarcar(e) {
    var c = e.target; if (!c.dataset || !c.dataset.id) return;
    if (c.checked) marcados[c.dataset.id] = new Date().toISOString().slice(0, 10); else delete marcados[c.dataset.id];
    guardar(marcados); pintarPasos(); pintarDocs();
  }
  $('jpPasos').addEventListener('change', alMarcar);
  $('jpDocs').addEventListener('change', alMarcar);

  // Calendario
  var ev = [];
  OPS.forEach(function (o) { (o.fechas || []).forEach(function (f) { ev.push({ f: f[0], t: f[1], o: o.nombre }); }); });
  ev.sort(function (a, b) { return a.f < b.f ? -1 : a.f > b.f ? 1 : 0; });
  $('jpCal').innerHTML = ev.map(function (e) {
    var alt = /^Alternativa/.test(e.t);
    return '<li class="' + (pasada(e.f) ? 'pasado' : '') + (alt ? ' alt' : '') + '"><span class="f">' + esc(fechaTxt(e.f)) + (pasada(e.f) ? ' · ya pasó' : '') + '</span><span class="t">' + esc(e.t) + '</span><br><span class="o">' + esc(e.o) + '</span></li>';
  }).join('');

  // Bloques de una sección de detalle
  function tabla(t) {
    return '<div class="jp-tab"><table><thead><tr>' + t.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      t.filas.map(function (f) {
        var dest = !Array.isArray(f) && f.dest, c = Array.isArray(f) ? f : f.c;
        return '<tr' + (dest ? ' class="dest"' : '') + '>' + c.map(function (x, i) { return (i ? '<td>' : '<td>') + esc(x) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  function bloque(b) {
    if (b.h) return '<h4>' + esc(b.h) + '</h4>';
    if (b.p) return '<p>' + esc(b.p) + '</p>';
    if (b.ul) return '<ul>' + b.ul.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    if (b.nota) return '<p class="jp-nota">' + esc(b.nota) + '</p>';
    if (b.tabla) return tabla(b.tabla);
    return '';
  }

  // Oportunidades con filtro por tipo
  var tipos = [], filtro = '';
  OPS.forEach(function (o) { if (tipos.indexOf(o.tipo) < 0) tipos.push(o.tipo); });
  function pintarOps() {
    $('jpOps').innerHTML = OPS.filter(function (o) { return !filtro || o.tipo === filtro; }).map(function (o) {
      return '<article class="jp-op" id="op-' + esc(o.id) + '"><div class="jp-op-top"><span class="jp-tipo">' + esc(o.tipo) + '</span><span class="jp-est' + (o.abierto ? '' : ' cerrado') + '">' + esc(o.estado) + '</span></div>' +
        '<h3>' + esc(o.nombre) + '</h3><div class="jp-lugar">' + esc(o.lugar) + '</div><p>' + esc(o.resumen) + '</p>' +
        (o.ofrece && o.ofrece.length ? '<ul>' + o.ofrece.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
        (o.enlaces && o.enlaces.length ? '<div class="jp-enl">' + o.enlaces.map(function (l) { return '<a class="chip-d" href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + ' ↗</a>'; }).join('') + '</div>' : '') +
        (o.secciones || []).map(function (s) {
          return '<details class="jp-det"' + (s.abierta ? ' open' : '') + '><summary>' + esc(s.titulo) + '</summary><div class="jp-det-b">' + (s.bloques || []).map(bloque).join('') + '</div></details>';
        }).join('') +
        (o.fuente ? '<p class="jp-fuente">Fuente: ' + esc(o.fuente) + '</p>' : '') + '</article>';
    }).join('');
  }
  if (tipos.length > 1) {
    $('jpFiltros').innerHTML = '<button type="button" data-t="" aria-pressed="true">Todas</button>' + tipos.map(function (t) { return '<button type="button" data-t="' + esc(t) + '" aria-pressed="false">' + esc(t) + '</button>'; }).join('');
    $('jpFiltros').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; filtro = b.dataset.t;
      [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      pintarOps();
    });
  }
  $('jpN').textContent = OPS.length === 1 ? '1 oportunidad registrada' : OPS.length + ' oportunidades registradas';
  $('jpRev').textContent = D.revisado || '';
  pintarPasos(); pintarDocs(); pintarOps();
})();
