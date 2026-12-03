/* derecho.js — motor de los espacios de cursos: /derecho/, /maestria/ y /sistemas/ (portada del espacio y página de cada curso:
   sesiones, lecturas, documentos y entregas). Datos en assets/<espacio>-datos.js (window.DERECHO o window.ESPACIO), generados por
   tools/<espacio>_datos.py con el motor común tools/espacios.py. Visor de PDF con PDF.js local, como el curso de contabilidad. */
(function () {
  'use strict';
  var D = window.ESPACIO || window.DERECHO; if (!D) return;
  var ROOT = document.body.getAttribute('data-root') || '../';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ico = function (n) { return '<i data-icon="' + n + '"></i>'; };
  
  var PON = {}; (window.PONENCIAS || []).forEach(function (p) { PON[p.id] = p; });
  function tarjetaPonencia(p) {
    return '<a class="ccard" href="' + esc(ROOT + 'ponencias/' + p.ruta) + '"><div class="crumb">' + esc(p.subcategoria) + ' · ' + esc(p.fechaTexto) + '</div><h3>' + esc(p.titulo) + '</h3><p>' + esc(p.subtitulo || p.resumen) + '</p>' +
      '<div class="meta"><span class="tag">' + p.diapositivas + ' diapositivas</span></div><span class="ir">Presentar ' + ico('FaPlay') + '</span></a>';
  }

  // ---------------------------------------------------------------- ESPACIO /derecho/
  var hub = $('#hub');
  if (hub) {
    var grupos = [];
    D.cursos.forEach(function (c) { if (grupos.indexOf(c.grupo) < 0) grupos.push(c.grupo); });
    var pon = D.ponenciasCategoria ? (window.PONENCIAS || []).filter(function (p) { return p.categoria === D.ponenciasCategoria && !p.oculto; }) : [];
    hub.innerHTML = grupos.map(function (g) {
      return '<h2 class="h-sec">' + esc((D.grupos && D.grupos[g]) || g) + '</h2><div class="cursos">' + D.cursos.filter(function (c) { return c.grupo === g; }).map(function (c) {
        return '<a class="ccard" href="' + esc(c.ruta) + '"><div class="crumb">' + esc(c.crumb || c.institucion) + '</div><h3>' + esc(c.curso) + '</h3><p>' + esc(c.resumen) + '</p>' +
          '<div class="meta"><span class="tag">' + c.sesiones.length + (' ' + ({ M: 'módulos', T: 'temas' }[c.sesiones[0] && c.sesiones[0].etiqueta[0]] || 'sesiones')) + '</span>' + (c.lecturas.length ? '<span class="tag">' + c.lecturas.length + ' lecturas</span>' : '') +
          (c.entregas.length ? '<span class="tag gold">' + c.entregas.length + (c.entregas.length === 1 ? ' entrega mía' : ' entregas mías') + '</span>' : '') + '</div>' +
          '<span class="ir">Entrar al curso ' + ico('FaChevronRight') + '</span></a>';
      }).join('') + '</div>';
    }).join('') + (pon.length ? '<h2 class="h-sec">Mis ponencias de ' + esc(D.espacio) + '</h2><p class="intro">Siguen en <a href="' + esc(ROOT) + 'ponencias/">Ponencias</a>, listas para exponer; aquí tienes el acceso directo.</p><div class="cursos">' + pon.map(tarjetaPonencia).join('') + '</div>' : '');
    if (window.pintarIconos) pintarIconos();
    return;
  }

  // ---------------------------------------------------------------- CURSO
  var id = document.body.getAttribute('data-curso'), C = null;
  D.cursos.forEach(function (c) { if (c.id === id) C = c; });
  if (!C) return;
  var LEC = {}; C.lecturas.forEach(function (l) { LEC[l.id] = l; });
  var titulos = {}; // archivo → título para el visor
  var L0 = C.sesiones[0] && C.sesiones[0].etiqueta[0], MOD = L0 === 'M', NOMBRE = { M: 'Módulo', T: 'Tema' }[L0] || 'Sesión', NOMBRES = { M: 'Módulos', T: 'Temas' }[L0] || 'Sesiones';

  // botón que abre un archivo en el visor (PDF o imagen) o lo descarga (Word)
  function chipVer(pdf, tit, etiqueta, icono) { titulos[pdf] = tit; return '<button class="chip" data-abrir="' + esc(pdf) + '" data-tit="' + esc(tit) + '">' + ico(icono || 'FaFilePdf') + ' ' + esc(etiqueta) + '</button>'; }
  function chipBajar(arch, etiqueta) { return '<a class="chip" href="materiales/' + esc(arch) + '" download>' + ico('FaDownload') + ' ' + esc(etiqueta) + '</a>'; }
  function chip(arch, tit, etiqueta, icono) { if (/^https?:/.test(arch)) return '<a class="chip" href="' + esc(arch) + '" target="_blank" rel="noopener">' + ico('FaExternalLinkAlt') + ' ' + esc(etiqueta) + '</a>'; return /\.(pdf|png|jpe?g)$/i.test(arch) ? chipVer(arch, tit, etiqueta, /\.(png|jpe?g)$/i.test(arch) ? 'FaImages' : icono) : chipBajar(arch, etiqueta); }

  var VISTAS = ['sesiones', 'lecturas', 'documentos', 'entregas'], hechas = {};
  // pestañas vacías fuera
  if (!C.lecturas.length) { $('#tabs [data-v=lecturas]').remove(); VISTAS.splice(VISTAS.indexOf('lecturas'), 1); }
  if (!C.entregas.length && !(C.ponencias || []).length) { $('#tabs [data-v=entregas]').remove(); VISTAS.splice(VISTAS.indexOf('entregas'), 1); }
  $('#tabs [data-v=sesiones]').lastChild.textContent = ' ' + NOMBRES;
  var PINTA = { sesiones: pintarSesiones, lecturas: pintarLecturas, documentos: pintarDocs, entregas: pintarEntregas };
  function vista(v) {
    if (VISTAS.indexOf(v) < 0) v = 'sesiones';
    $$('#tabs [data-v]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-v') === v)); });
    ['sesiones', 'lecturas', 'documentos', 'entregas'].forEach(function (x) { $('#v-' + x).hidden = x !== v; });
    if (!hechas[v]) { PINTA[v](); hechas[v] = 1; if (window.pintarIconos) pintarIconos($('#v-' + v)); }
    if (window.__filtrarCurso) window.__filtrarCurso();
    try { history.replaceState(null, '', '#' + v); } catch (e) { }
  }
  // buscador: filtra sesiones, lecturas y documentos de la pestaña abierta
  (function () {
    var caja = document.createElement('label'); caja.className = 'search mini noprint'; caja.innerHTML = ico('FaSearch') + '<input type="search" id="buscaCurso" placeholder="Buscar en el curso: tema, lectura, autor…" aria-label="Buscar en el curso">';
    $('#tabs').insertAdjacentElement('afterend', caja);
    var sinRes = document.createElement('p'); sinRes.className = 'empty'; sinRes.hidden = true; sinRes.textContent = 'Nada coincide con lo que buscas en esta pestaña.'; caja.insertAdjacentElement('afterend', sinRes);
    function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    window.__filtrarCurso = function () {
      var q = norm($('#buscaCurso').value.trim()), vis = $$('.view').filter(function (v) { return !v.hidden; })[0], n = 0, tot = 0;
      if (!vis) return;
      $$('.ses, .lec, .mat, .ccard', vis).forEach(function (el) { tot++; var ok = !q || norm(el.textContent).indexOf(q) >= 0; el.hidden = !ok; if (ok) n++; });
      $$('.uni', vis).forEach(function (h) { var x = h.nextElementSibling, alguno = false; while (x && !x.classList.contains('uni')) { if (!x.hidden) alguno = true; x = x.nextElementSibling; } h.hidden = !alguno; });
      sinRes.hidden = !(tot && !n);
    };
    $('#buscaCurso').addEventListener('input', window.__filtrarCurso);
  })();
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) { vista(b.getAttribute('data-v')); window.scrollTo({ top: 0 }); } });

  function pintarSesiones() {
    var html = '', u = 0, varias = C.unidades.length > 1, diapAnt = null;
    C.sesiones.forEach(function (s) {
      if (varias && s.unidad !== u) { u = s.unidad; html += '<h2 class="uni">Unidad ' + u + '<small>' + esc(C.unidades[u - 1]) + '</small></h2>'; }
      var f = [];
      if (s.diapositivas) f.push(chipVer(s.diapositivas, NOMBRE + ' ' + s.n + ' · ' + s.titulo, s.diapositivas === diapAnt ? 'Diapositivas (las mismas de la anterior)' : 'Diapositivas', 'FaDesktop'));
      (s.masDiap || []).forEach(function (x, i) { f.push(chipVer(x[0], NOMBRE + ' ' + s.n + ' · ' + s.titulo + ' (' + (i + 2) + ')', 'Diapositivas ' + (i + 2), 'FaDesktop')); });
      diapAnt = s.diapositivas;
      if (s.orientacion) {
        var et = /diseno/.test(s.orientacion.pdf || s.orientacion.doc || '') ? 'Diseño de la sesión' : 'Orientación';
        if (s.orientacion.pdf) f.push(chipVer(s.orientacion.pdf, 'Orientación al estudiante · sesión ' + s.n, et, 'FaFileAlt'));
        if (s.orientacion.doc) f.push(chipBajar(s.orientacion.doc, 'Word'));
      }
      s.extra.forEach(function (x) { f.push(chip(x[1], x[0], x[0], 'FaFileAlt')); });
      var lec = s.lecturas.filter(function (k) { return LEC[k]; }).map(function (k) { var l = LEC[k]; titulos[l.archivo] = l.titulo; var au = l.autor ? ' <span>· ' + esc(l.autor.split(' · ')[0]) + '</span>' : ''; return /^https?:/.test(l.archivo) ? '<li><a href="' + esc(l.archivo) + '" target="_blank" rel="noopener">' + esc(l.titulo) + ' ↗</a>' + au + '</li>' : '<li><button data-abrir="' + esc(l.archivo) + '" data-tit="' + esc(l.titulo) + '">' + esc(l.titulo) + '</button>' + au + '</li>'; }).join('');
      var meta = (s.fecha ? '<span class="tag">' + esc(s.fecha) + '</span>' : '') + (s.evidencia ? '<span class="tag gold">' + esc(s.evidencia) + '</span>' : '');
      html += '<article class="ses" id="s' + s.n + '"><div class="ses-n">' + esc(s.etiqueta) + '</div><div>' +
        '<h3>' + esc(s.titulo) + '</h3>' + (meta ? '<div class="meta">' + meta + '</div>' : '') +
        (s.logro ? '<p class="logro"><b>Logro:</b> ' + esc(s.logro) + '</p>' : s.detalle ? '<p class="logro"><b>Temas:</b> ' + esc(s.detalle) + '</p>' : '') +
        '<div class="ses-f">' + f.join('') + '</div>' +
        (lec ? '<ul class="ses-l">' + lec + '</ul>' : '') + '</div></article>';
    });
    var dat = '<dt>Institución</dt><dd>' + esc(C.institucion) + '</dd><dt>Programa</dt><dd>' + esc(C.programa) + '</dd>' +
      (C.semestre ? '<dt>Semestre</dt><dd>' + esc(C.semestre) + (C.ciclo ? ' · ciclo ' + esc(C.ciclo) : '') + '</dd>' : '') + (C.docente ? '<dt>Docente</dt><dd>' + esc(C.docente) + '</dd>' : '') +
      (C.modalidad ? '<dt>Modalidad</dt><dd>' + esc(C.modalidad) + (C.creditos ? ' · ' + String(C.creditos).replace('.', ',') + ' créditos' : '') + (C.horas ? ' · ' + C.horas + ' h' : '') + '</dd>' : '') +
      (varias ? '<dt>Unidades</dt><dd>' + C.unidades.map(function (x, i) { return (i + 1) + '. ' + esc(x); }).join('<br>') + '</dd>' : '');
    $('#v-sesiones').innerHTML = '<div class="ruta-grid"><div>' + html + '</div><aside class="side">' +
      '<div class="box"><h3>' + ico('FaUniversity') + ' Datos del curso</h3><dl class="dl">' + dat + '</dl></div>' +
      (C.sumilla ? '<div class="box"><h3>' + ico('FaBookOpen') + ' De qué trata</h3><p class="tiny" style="font-size:14.5px;line-height:1.5;margin:0">' + esc(C.sumilla) + '</p></div>' : '') +
      (C.enlaces && C.enlaces.length ? '<div class="box"><h3>' + ico('FaLink') + ' Enlaces del curso</h3><ul class="enl">' + C.enlaces.map(function (e) { return '<li><a href="' + esc(e[1]) + '" target="_blank" rel="noopener">' + esc(e[0]) + '</a>' + (e[2] ? '<span>' + esc(e[2]) + '</span>' : '') + '</li>'; }).join('') + '</ul></div>' : '') +
      (C.nota ? '<p class="nota-c">' + esc(C.nota) + '</p>' : '') +
      '</aside></div>';
  }

  function pintarLecturas() {
    $('#v-lecturas').innerHTML = '<p class="intro">Las ' + C.lecturas.length + ' lecturas del curso, en el orden de ' + (MOD ? 'los módulos' : L0 === 'T' ? 'los temas' : 'las sesiones') + '. Toca una para leerla aquí mismo; dentro del visor puedes descargarla.</p>' +
      C.lecturas.map(function (l) {
        titulos[l.archivo] = l.titulo;
        return '<div class="lec"><div><b>' + esc(l.titulo) + '</b><span class="au">' + esc(l.autor) + '</span><div class="meta">' +
          l.sesiones.map(function (n) { return '<a class="tag" href="#s' + n + '" data-ses="' + n + '">' + NOMBRE + ' ' + n + '</a>'; }).join('') + (l.paginas ? '<span class="tag">' + l.paginas + ' págs.</span>' : '') + '</div></div>' +
          '<div class="lec-a">' + (/^https?:/.test(l.archivo) ? chip(l.archivo, l.titulo, 'Leer en la web', '') : chipVer(l.archivo, l.titulo, 'Leer', 'FaBookOpen') + chipBajar(l.archivo, 'PDF')) + '</div></div>';
      }).join('');
  }

  function tarjetas(lista) {
    return '<div class="mats">' + lista.map(function (d) {
      return '<div class="mat"><b>' + esc(d.titulo) + '</b><p>' + esc(d.desc) + '</p><div class="mat-f">' + d.archivos.map(function (a) { return chip(a[1], d.titulo, a[0], 'FaFilePdf'); }).join('') + '</div></div>';
    }).join('') + '</div>';
  }
  function pintarDocs() { $('#v-documentos').innerHTML = tarjetas(C.documentos); }
  function pintarEntregas() {
    var pon = (C.ponencias || []).map(function (k) { return PON[k]; }).filter(Boolean);
    $('#v-entregas').innerHTML = (C.entregas.length ? tarjetas(C.entregas) : '') +
      (pon.length ? '<h2 class="h-sec" style="margin-top:22px">Mis exposiciones de este curso</h2><p class="intro">Están en Ponencias, listas para presentar en pantalla completa.</p><div class="cursos">' + pon.map(tarjetaPonencia).join('') + '</div>' : '');
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ses]'); if (!t) return;
    e.preventDefault(); vista('sesiones'); var a = $('#s' + t.getAttribute('data-ses')); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ---------------------------------------------------------------- VISOR (PDF con PDF.js; imágenes)
  var V = { dlg: null, doc: null, zoom: 1, obs: null };
  function crearVisor() {
    if (V.dlg) return;
    var d = document.createElement('dialog'); d.id = 'visor';
    d.innerHTML = '<div class="vs-bar"><b id="vsT"></b><span class="grow"></span><span class="vs-pdf"><button class="vs-b" id="vsMenos" aria-label="Alejar">−</button><span id="vsZ">100 %</span><button class="vs-b" id="vsMas" aria-label="Acercar">+</button><span class="vs-pg" id="vsPg"></span></span>' +
      '<button class="vs-b vs-max" id="vsMax" aria-label="Agrandar" title="Agrandar (F)">⛶ <span>Agrandar</span></button><a class="vs-b vs-dl" id="vsDl" download>' + ico('FaDownload') + ' <span>Descargar</span></a><button class="vs-b" id="vsX" aria-label="Cerrar">✕</button></div><div class="vs-body" id="vsB"></div>';
    document.body.appendChild(d); V.dlg = d;
    $('#vsX').onclick = function () { d.close(); };
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    d.addEventListener('close', function () { agrandar(false); if (V.doc) { try { V.doc.destroy(); } catch (e) { } V.doc = null; } if (V.obs) V.obs.disconnect(); $('#vsB').innerHTML = ''; try { history.replaceState(null, '', '#' + (VISTAS.filter(function (x) { return !$('#v-' + x).hidden; })[0] || 'sesiones')); } catch (e) { } });
    $('#vsMenos').onclick = function () { zoom(-0.25); }; $('#vsMas').onclick = function () { zoom(0.25); };
    $('#vsMax').onclick = function () { agrandar(!d.classList.contains('max')); };
    d.addEventListener('keydown', function (e) { if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); agrandar(!d.classList.contains('max')); } else if (e.key === '+' || e.key === '=') zoom(0.25); else if (e.key === '-') zoom(-0.25); });
    $('#vsB').addEventListener('scroll', function () { if (V.raf) return; V.raf = requestAnimationFrame(function () { V.raf = 0; marcarPagina(); }); });
    if (window.pintarIconos) pintarIconos(d);
  }
  function abrirDoc(archivo, titulo) {
    crearVisor(); var url = 'materiales/' + archivo, esImg = /\.(png|jpe?g|webp)$/i.test(archivo);
    $('#vsT').textContent = titulo || archivo; $('#vsDl').href = url; $('#vsDl').setAttribute('download', archivo);
    $('.vs-pdf', V.dlg).hidden = esImg; $('#vsB').className = 'vs-body ' + (esImg ? 'es-img' : 'es-pdf');
    $('#vsB').innerHTML = '<p class="vs-cargando">Abriendo el documento…</p>';
    if (!V.dlg.open) V.dlg.showModal();
    try { history.replaceState(null, '', '#ver=' + encodeURIComponent(archivo)); } catch (e) { }
    if (esImg) { $('#vsB').innerHTML = '<img src="' + esc(url) + '" alt="' + esc(titulo || '') + '">'; return; }
    verPdf(url).catch(function () { $('#vsB').innerHTML = '<p class="vs-cargando">No se pudo abrir aquí. Usa el botón <b>Descargar</b>.</p>'; });
  }
  function cargarPdfjs() {
    if (window.pdfjsLib) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = ROOT + 'assets/vendor/pdfjs/pdf.min.js';
      s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = ROOT + 'assets/vendor/pdfjs/pdf.worker.min.js'; ok(); }; s.onerror = no; document.head.appendChild(s);
    });
  }
  function verPdf(url) {
    return cargarPdfjs().then(function () { return window.pdfjsLib.getDocument(url).promise; }).then(function (doc) {
      V.doc = doc; V.zoom = 1; return doc.getPage(1).then(function (p) { V.p1 = p.getViewport({ scale: 1 }); pintarPaginas(); });
    });
  }
  function anchoBase() { var w = Math.min($('#vsB').clientWidth - 24, V.dlg.classList.contains('max') ? 1800 : 980); return Math.max(w, 260); }
  function pintarPaginas() {
    var b = $('#vsB'), n = V.doc.numPages, e1 = anchoBase() / V.p1.width * V.zoom;
    V.escala = e1; b.innerHTML = '';
    if (V.obs) V.obs.disconnect();
    V.obs = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { V.obs.unobserve(e.target); renderPag(e.target); } }); }, { root: b, rootMargin: '700px 0px' });
    for (var i = 1; i <= n; i++) {
      var d = document.createElement('div'); d.className = 'pg'; d.setAttribute('data-n', i); d.style.width = V.p1.width * e1 + 'px'; d.style.height = V.p1.height * e1 + 'px';
      b.appendChild(d); V.obs.observe(d);
    }
    $('#vsZ').textContent = Math.round(V.zoom * 100) + ' %'; marcarPagina();
  }
  function renderPag(div) {
    var doc = V.doc, e1 = V.escala, n = +div.getAttribute('data-n'); if (!doc) return;
    doc.getPage(n).then(function (page) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), vp = page.getViewport({ scale: e1 * dpr }), c = document.createElement('canvas');
      c.width = vp.width; c.height = vp.height; c.style.width = vp.width / dpr + 'px'; c.style.height = vp.height / dpr + 'px';
      return page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise.then(function () { if (div.isConnected) { div.style.height = 'auto'; div.appendChild(c); } });
    });
  }
  function zoom(dz) { if (!V.doc) return; var z = Math.max(0.5, Math.min(4, V.zoom + dz)); if (z === V.zoom) return; V.zoom = z; var b = $('#vsB'), r = b.scrollTop / Math.max(1, b.scrollHeight); pintarPaginas(); b.scrollTop = r * b.scrollHeight; }
  function agrandar(on) {
    var d = V.dlg; if (!d) return; d.classList.toggle('max', on);
    var bt = $('#vsMax'); bt.innerHTML = on ? '🗗 <span>Reducir</span>' : '⛶ <span>Agrandar</span>';
    if (on && d.requestFullscreen && document.fullscreenEnabled && !document.fullscreenElement) d.requestFullscreen().catch(function () { });
    if (!on && document.fullscreenElement === d) document.exitFullscreen().catch(function () { });
    if (V.doc) { var b = $('#vsB'), r = b.scrollTop / Math.max(1, b.scrollHeight); pintarPaginas(); b.scrollTop = r * b.scrollHeight; }
  }
  function marcarPagina() {
    if (!V.doc) return; var b = $('#vsB'), pgs = $$('.pg', b), cur = 1, y = b.scrollTop + b.clientHeight / 3;
    for (var i = 0; i < pgs.length; i++) { if (pgs[i].offsetTop - b.offsetTop <= y) cur = i + 1; else break; }
    $('#vsPg').textContent = 'pág. ' + cur + ' / ' + pgs.length;
  }
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-abrir]'); if (a) abrirDoc(a.getAttribute('data-abrir'), a.getAttribute('data-tit')); });

  // ---------------------------------------------------------------- inicio: #sesiones, #lecturas… o #ver=<archivo>
  function desdeHash() {
    var h = decodeURIComponent((location.hash || '').slice(1)), ver = /^ver=(.+)$/.exec(h);
    if (ver) { if (!hechas.sesiones) vista('sesiones'); abrirDoc(ver[1], titulos[ver[1]] || ver[1]); return; }
    vista(h);
  }
  window.addEventListener('hashchange', function () { if (/^#ver=/.test(location.hash)) desdeHash(); });
  // pinta todo una vez para conocer los títulos de los archivos
  desdeHash();
  if (window.pintarIconos) pintarIconos();
  
})();
(function () { var c = document.querySelector('.top nav [aria-current]'); if (c && c.parentNode.scrollWidth > c.parentNode.clientWidth) c.parentNode.scrollLeft = c.offsetLeft; })(); // celular: que se vea la opción del menú en la que estamos
