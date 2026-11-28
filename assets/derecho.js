/* derecho.js — /derecho/ (espacio) y /derecho/<curso>/ (sesiones, lecturas, documentos y entregas).
   Datos en assets/derecho-datos.js (generado por tools/derecho_datos.py). Visor de PDF con PDF.js local, como el curso de contabilidad. */
(function () {
  'use strict';
  var D = window.DERECHO; if (!D) return;
  var ROOT = document.body.getAttribute('data-root') || '../';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ico = function (n) { return '<i data-icon="' + n + '"></i>'; };
  var mb = function (b) { return b ? (b / 1048576).toFixed(b > 10485760 ? 0 : 1).replace('.', ',') + ' MB' : ''; };

  // ---------------------------------------------------------------- ESPACIO /derecho/
  var hub = $('#hub');
  if (hub) {
    var pon = (window.PONENCIAS || []).filter(function (p) { return p.categoria === 'Derecho' && !p.oculto; });
    hub.innerHTML = '<h2 class="h-sec">Cursos</h2><div class="cursos">' + D.cursos.map(function (c) {
      return '<a class="ccard" href="' + esc(c.ruta) + '"><div class="crumb">' + esc(c.institucion) + ' · ciclo ' + esc(c.ciclo) + '</div><h3>' + esc(c.curso) + '</h3><p>' + esc(c.resumen) + '</p>' +
        '<div class="meta"><span class="tag">' + c.sesionesDetalle.length + ' sesiones</span><span class="tag">' + c.lecturas.length + ' lecturas</span><span class="tag gold">' + esc(c.semestre) + '</span></div>' +
        '<span class="ir">Entrar al curso ' + ico('FaChevronRight') + '</span></a>';
    }).join('') + '</div>' +
      (pon.length ? '<h2 class="h-sec">Mis ponencias de Derecho</h2><div class="cursos">' + pon.map(function (p) {
        return '<a class="ccard" href="' + esc(ROOT + 'ponencias/' + p.ruta) + '"><div class="crumb">' + esc(p.subcategoria) + ' · ' + esc(p.fechaTexto) + '</div><h3>' + esc(p.titulo) + '</h3><p>' + esc(p.subtitulo || p.resumen) + '</p>' +
          '<div class="meta"><span class="tag">' + p.diapositivas + ' diapositivas</span></div><span class="ir">Presentar ' + ico('FaPlay') + '</span></a>';
      }).join('') + '</div>' : '');
    if (window.pintarIconos) pintarIconos();
    return;
  }

  // ---------------------------------------------------------------- CURSO
  var id = document.body.getAttribute('data-curso'), C = null;
  D.cursos.forEach(function (c) { if (c.id === id) C = c; });
  if (!C) return;
  var LEC = {}; C.lecturas.forEach(function (l) { LEC[l.id] = l; });
  var titulos = {}; // archivo → título para el visor

  // botón que abre un archivo en el visor (PDF o imagen) o lo descarga (Word, PowerPoint)
  function chipVer(pdf, tit, etiqueta, icono) { titulos[pdf] = tit; return '<button class="chip" data-abrir="' + esc(pdf) + '" data-tit="' + esc(tit) + '">' + ico(icono || 'FaFilePdf') + ' ' + esc(etiqueta) + '</button>'; }
  function chipBajar(arch, etiqueta, extra) { return '<a class="chip" href="materiales/' + esc(arch) + '" download>' + ico('FaDownload') + ' ' + esc(etiqueta) + (extra ? ' <small>' + esc(extra) + '</small>' : '') + '</a>'; }

  var VISTAS = ['sesiones', 'lecturas', 'documentos', 'entregas'], hechas = {};
  var PINTA = { sesiones: pintarSesiones, lecturas: pintarLecturas, documentos: pintarDocs, entregas: pintarEntregas };
  function vista(v) {
    if (VISTAS.indexOf(v) < 0) v = 'sesiones';
    $$('#tabs [data-v]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-v') === v)); });
    VISTAS.forEach(function (x) { $('#v-' + x).hidden = x !== v; });
    if (!hechas[v]) { PINTA[v](); hechas[v] = 1; if (window.pintarIconos) pintarIconos($('#v-' + v)); }
    try { history.replaceState(null, '', '#' + v); } catch (e) { }
  }
  $('#tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) { vista(b.getAttribute('data-v')); window.scrollTo({ top: 0 }); } });

  function pintarSesiones() {
    var html = '', u = 0;
    C.sesionesDetalle.forEach(function (s) {
      if (s.unidad !== u) { u = s.unidad; html += '<h2 class="uni">Unidad ' + u + '<small>' + esc(C.unidades[u - 1]) + '</small></h2>'; }
      var f = [];
      if (s.diapositivas) {
        if (s.diapositivas.pdf) f.push(chipVer(s.diapositivas.pdf, 'Sesión ' + s.n + ' · ' + s.titulo, 'Diapositivas', 'FaDesktop'));
        f.push(chipBajar(s.diapositivas.archivo, 'PowerPoint', mb(s.diapositivas.bytes)));
      }
      if (s.orientacion) {
        if (s.orientacion.pdf) f.push(chipVer(s.orientacion.pdf, 'Orientación al estudiante · sesión ' + s.n, s.n === 14 ? 'Diseño de la sesión' : 'Orientación', 'FaFileAlt'));
        f.push(chipBajar(s.orientacion.archivo, 'Word'));
      }
      var lec = s.lecturas.map(function (k) { var l = LEC[k]; titulos[l.archivo] = l.titulo; return '<li><button data-abrir="' + esc(l.archivo) + '" data-tit="' + esc(l.titulo) + '">' + esc(l.titulo) + '</button> <span>· ' + esc(l.autor.split(' · ')[0]) + '</span></li>'; }).join('');
      html += '<article class="ses" id="s' + s.n + '"><div class="ses-n">S' + s.n + '</div><div>' +
        '<h3>' + esc(s.titulo) + '</h3><div class="meta"><span class="tag">' + esc(s.fecha) + '</span><span class="tag gold">' + esc(s.evidencia) + '</span></div>' +
        (s.logro ? '<p class="logro"><b>Logro:</b> ' + esc(s.logro) + '</p>' : '') +
        '<div class="ses-f">' + f.join('') + '</div>' +
        (lec ? '<ul class="ses-l">' + lec + '</ul>' : '') + '</div></article>';
    });
    $('#v-sesiones').innerHTML = '<div class="ruta-grid"><div>' + html + '</div><aside class="side">' +
      '<div class="box"><h3>' + ico('FaUniversity') + ' Datos del curso</h3><dl class="dl">' +
      '<dt>Institución</dt><dd>' + esc(C.institucion) + '</dd><dt>Programa</dt><dd>' + esc(C.programa) + '</dd>' +
      '<dt>Semestre</dt><dd>' + esc(C.semestre) + ' · ciclo ' + esc(C.ciclo) + '</dd><dt>Modalidad</dt><dd>' + esc(C.modalidad) + ' · ' + C.creditos + ' créditos · ' + C.horas + ' h</dd>' +
      '<dt>Unidades</dt><dd>' + C.unidades.map(function (x, i) { return (i + 1) + '. ' + esc(x); }).join('<br>') + '</dd></dl></div>' +
      '<div class="box"><h3>' + ico('FaBalanceScale') + ' De qué trata</h3><p class="tiny" style="font-size:14.5px;line-height:1.5;margin:0 0 8px">' + esc(C.sumilla) + '</p><p class="tiny" style="margin:0">' + esc(C.ods) + '</p></div>' +
      '</aside></div>';
  }

  function pintarLecturas() {
    $('#v-lecturas').innerHTML = '<p class="intro">Las ' + C.lecturas.length + ' lecturas del curso, en el orden de las sesiones. Toca una para leerla aquí mismo; dentro del visor puedes descargarla.</p>' +
      C.lecturas.map(function (l) {
        titulos[l.archivo] = l.titulo;
        return '<div class="lec"><div><b>' + esc(l.titulo) + '</b><span class="au">' + esc(l.autor) + '</span><div class="meta">' +
          l.sesiones.map(function (n) { return '<a class="tag" href="#s' + n + '" data-ses="' + n + '">Sesión ' + n + '</a>'; }).join('') + '<span class="tag">' + l.paginas + ' págs.</span></div></div>' +
          '<div class="lec-a">' + chipVer(l.archivo, l.titulo, 'Leer', 'FaBookOpen') + chipBajar(l.archivo, 'PDF') + '</div></div>';
      }).join('');
  }

  function tarjetas(lista) {
    return '<div class="mats">' + lista.map(function (d) {
      return '<div class="mat"><b>' + esc(d.titulo) + '</b><p>' + esc(d.desc) + '</p><div class="mat-f">' + d.archivos.map(function (a) {
        if (a[2]) return chipVer(a[2], d.titulo, a[0], /\.png$/i.test(a[2]) ? 'FaImages' : 'FaFilePdf');
        return chipBajar(a[1], a[0]);
      }).join('') + '</div></div>';
    }).join('') + '</div>';
  }
  function pintarDocs() { $('#v-documentos').innerHTML = tarjetas(C.documentos); }
  function pintarEntregas() { $('#v-entregas').innerHTML = C.entregas.length ? tarjetas(C.entregas) : '<p class="intro">Aún no hay entregas.</p>'; }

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
