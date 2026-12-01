/* asistente.js — Asistente contable con IA para politon.pe/joseguzman/contabilidad.
   Conversa, lee fotos y PDF de ejercicios y crea o corrige los libros de «Mi Formato 5.1» con herramientas.
   Usa la API de Anthropic directo desde el navegador con la llave del propio José: la llave se guarda solo en
   este navegador (localStorage), nunca en el repositorio ni en la nube. */
(function () {
  'use strict';
  if (!window.CX || !window.F51) return;
  var CFG = 'jg-asistente', CHAT = 'jg-asistente-chat', API = 'https://api.anthropic.com/v1/messages';
  var MODELOS = [['claude-sonnet-5-5', 'Sonnet 5.5 · equilibrado (recomendado)'], ['claude-opus-5-5', 'Opus 5.5 · el más capaz'], ['claude-haiku-5-5', 'Haiku 5.5 · el más rápido y barato']];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return (+n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var r2 = function (n) { return Math.round((+n || 0) * 100) / 100; };
  var leer = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var escribir = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  var cfg = leer(CFG, {}); cfg.modelo = cfg.modelo || MODELOS[0][0];
  var chat = leer(CHAT, { api: [], ui: [] });         // api: mensajes para el modelo · ui: lo que se ve
  var adjuntos = [], ocupado = false, deshacer = null, ronda = 0;

  // ---------------------------------------------------------------- interfaz
  var fab = document.createElement('button');
  fab.className = 'as-fab noprint'; fab.type = 'button'; fab.id = 'asFab'; fab.title = 'Asistente contable'; fab.setAttribute('aria-label', 'Asistente contable'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<span aria-hidden="true">💬</span>';
  var P = document.createElement('section');
  P.className = 'as-panel noprint'; P.id = 'asPanel'; P.hidden = true; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Asistente contable');
  P.innerHTML =
    '<header class="as-h"><div><b>Asistente contable</b><small id="asSub"></small></div>' +
    '<button type="button" class="as-ib" id="asNueva" title="Nueva conversación" aria-label="Nueva conversación">🗑</button>' +
    '<button type="button" class="as-ib" id="asAjustes" title="Ajustes" aria-label="Ajustes">⚙</button>' +
    '<button type="button" class="as-ib" id="asX" title="Cerrar" aria-label="Cerrar">×</button></header>' +
    '<div class="as-cfg" id="asCfg" hidden>' +
    '<h3>Ajustes</h3>' +
    '<p>El asistente usa la IA de Anthropic con <b>tu propia llave de API</b>. Se guarda solo en este navegador: no se sube a la web, al repositorio ni a la nube. El uso se cobra en tu cuenta de la API.</p>' +
    '<label>Llave de API<input class="in" id="asLlave" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-…"></label>' +
    '<p class="as-t">Se crea en <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener">console.anthropic.com → API keys</a>. Te conviene ponerle un límite de gasto mensual en la consola.</p>' +
    '<label>Modelo<select class="in" id="asModelo">' + MODELOS.map(function (m) { return '<option value="' + m[0] + '">' + m[1] + '</option>'; }).join('') + '</select></label>' +
    '<div class="as-acts"><button type="button" class="btn line sm" id="asBorrarLlave">Quitar la llave</button><button type="button" class="btn navy sm" id="asGuardar">Guardar</button></div></div>' +
    '<div class="as-log" id="asLog" aria-live="polite"></div>' +
    '<div class="as-adj" id="asAdj" hidden></div>' +
    '<form class="as-in" id="asForm">' +
    '<button type="button" class="as-ib as-clip" id="asClip" title="Adjuntar fotos o PDF" aria-label="Adjuntar fotos o PDF">📎</button>' +
    '<input type="file" id="asFile" accept="image/*,application/pdf" multiple hidden>' +
    '<textarea id="asTxt" rows="1" placeholder="Pregunta o pide un cambio… (puedes pegar una foto)" aria-label="Mensaje"></textarea>' +
    '<button type="submit" class="as-send" id="asSend" aria-label="Enviar">➤</button></form>';
  document.body.appendChild(fab); document.body.appendChild(P);
  var log = $('#asLog'), txt = $('#asTxt');

  function abrir(si) {
    P.hidden = !si; fab.setAttribute('aria-expanded', String(si));
    if (si) { pintar(); if (!cfg.llave) mostrarCfg(true); else txt.focus(); }
  }
  fab.onclick = function () { abrir(P.hidden); };
  $('#asX').onclick = function () { abrir(false); fab.focus(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !P.hidden && P.contains(document.activeElement)) { abrir(false); fab.focus(); } });
  function mostrarCfg(si) { $('#asCfg').hidden = !si; if (si) { $('#asLlave').value = cfg.llave || ''; $('#asModelo').value = cfg.modelo; $('#asLlave').focus(); } }
  $('#asAjustes').onclick = function () { mostrarCfg($('#asCfg').hidden); };
  $('#asGuardar').onclick = function () { cfg.llave = $('#asLlave').value.trim(); cfg.modelo = $('#asModelo').value; escribir(CFG, cfg); mostrarCfg(false); sub(); CX.toast(cfg.llave ? 'Listo: asistente configurado' : 'Falta la llave'); txt.focus(); };
  $('#asBorrarLlave').onclick = function () { delete cfg.llave; escribir(CFG, cfg); $('#asLlave').value = ''; sub(); CX.toast('Llave quitada de este navegador'); };
  $('#asNueva').onclick = function () { if (ocupado) return; if (chat.ui.length && !confirm('¿Empezar una conversación nueva? Se borra la actual.')) return; chat = { api: [], ui: [] }; deshacer = null; guardarChat(); pintar(); txt.focus(); };
  function sub() { var m = MODELOS.find(function (x) { return x[0] === cfg.modelo; }); $('#asSub').textContent = cfg.llave ? (m ? m[1].split(' · ')[0] : cfg.modelo) : 'Sin configurar'; }
  sub();

  // ---------------------------------------------------------------- mensajes en pantalla
  function md(s) { // markdown sencillo: negrita, cursiva, código, listas, tablas y títulos
    var lineas = esc(s).split('\n'), out = [], lista = null, tabla = null;
    var inl = function (t) { return t.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>'); };
    var cerrar = function () { if (lista) { out.push('</' + lista + '>'); lista = null; } if (tabla) { out.push('</tbody></table></div>'); tabla = null; } };
    lineas.forEach(function (l) {
      var m;
      if (/^\s*\|.*\|\s*$/.test(l)) {
        if (/^\s*\|[\s:|-]+\|\s*$/.test(l)) return;
        var c = l.trim().slice(1, -1).split('|').map(function (x) { return inl(x.trim()); });
        if (!tabla) { cerrar(); out.push('<div class="as-tw"><table><thead><tr>' + c.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>'); tabla = 1; }
        else out.push('<tr>' + c.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>');
        return;
      }
      if ((m = /^\s*[-*•]\s+(.*)$/.exec(l))) { if (lista !== 'ul') { cerrar(); out.push('<ul>'); lista = 'ul'; } out.push('<li>' + inl(m[1]) + '</li>'); return; }
      if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(l))) { if (lista !== 'ol') { cerrar(); out.push('<ol>'); lista = 'ol'; } out.push('<li>' + inl(m[1]) + '</li>'); return; }
      cerrar();
      if ((m = /^#{1,4}\s+(.*)$/.exec(l))) { out.push('<h4>' + inl(m[1]) + '</h4>'); return; }
      if (l.trim()) out.push('<p>' + inl(l) + '</p>');
    });
    cerrar(); return out.join('');
  }
  function pintar() {
    if (!chat.ui.length) {
      log.innerHTML = '<div class="as-bien"><p><b>Hola, José.</b> Puedo explicarte cuentas y asientos, pasar a un libro la foto de un ejercicio, corregir tus asientos de «Mi Formato 5.1» y comparar libros.</p>' +
        ['Pasa a un libro nuevo el ejercicio de esta foto', 'Revisa mi libro actual: ¿cuadra y están bien las cuentas?', 'Compara mi libro actual con la solución del ejercicio', '¿Qué cuenta uso para el pago de la luz?'].map(function (t) { return '<button type="button" class="as-sug">' + esc(t) + '</button>'; }).join('') + '</div>';
      return;
    }
    log.innerHTML = chat.ui.map(function (m, i) {
      if (m.rol === 'yo') return '<div class="as-m yo">' + (m.imgs && m.imgs.length ? '<div class="as-th">' + m.imgs.map(function (s) { return s.indexOf('data:') === 0 ? '<img src="' + s + '" alt="Imagen adjunta">' : '<span class="as-doc">' + esc(s) + '</span>'; }).join('') + '</div>' : '') + (m.texto ? '<div class="as-b">' + esc(m.texto).replace(/\n/g, '<br>') + '</div>' : '') + '</div>';
      if (m.rol === 'accion') return '<div class="as-acc">✔ ' + esc(m.texto) + (deshacer && deshacer.ui === i ? ' <button type="button" class="as-undo">Deshacer</button>' : '') + '</div>';
      if (m.rol === 'error') return '<div class="as-err">' + esc(m.texto) + '</div>';
      return '<div class="as-m bot"><div class="as-b">' + md(m.texto) + '</div></div>';
    }).join('') + (ocupado ? '<div class="as-m bot"><div class="as-b as-pens"><span></span><span></span><span></span></div></div>' : '');
    log.scrollTop = log.scrollHeight;
  }
  log.addEventListener('click', function (e) {
    var s = e.target.closest('.as-sug'); if (s) { txt.value = s.textContent; txt.focus(); autoalto(); return; }
    if (e.target.closest('.as-undo') && deshacer) hacerDeshacer();
  });
  function guardarChat() {
    // a localStorage va sin las imágenes completas (pesan): quedan las miniaturas en ui y un aviso en api
    var api = chat.api.map(function (m) { return typeof m.content === 'string' ? m : { role: m.role, content: m.content.map(function (b) { return b.type === 'image' || b.type === 'document' ? { type: 'text', text: '[Archivo adjunto en un mensaje anterior]' } : b; }) }; });
    var ui = chat.ui.slice(-80);
    if (!escribir(CHAT, { api: api, ui: ui })) escribir(CHAT, { api: api, ui: ui.map(function (m) { return m.imgs ? Object.assign({}, m, { imgs: m.imgs.map(function () { return 'imagen'; }) }) : m; }) });
  }

  // ---------------------------------------------------------------- adjuntos (fotos y PDF)
  function autoalto() { txt.style.height = 'auto'; txt.style.height = Math.min(160, txt.scrollHeight) + 'px'; }
  txt.addEventListener('input', autoalto);
  txt.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('#asForm').requestSubmit(); } });
  $('#asClip').onclick = function () { $('#asFile').click(); };
  $('#asFile').onchange = function () { agregarArchivos(this.files); this.value = ''; };
  txt.addEventListener('paste', function (e) { var f = [].slice.call((e.clipboardData || {}).files || []); if (f.length) { e.preventDefault(); agregarArchivos(f); } });
  P.addEventListener('dragover', function (e) { e.preventDefault(); P.classList.add('as-drop'); });
  P.addEventListener('dragleave', function (e) { if (!P.contains(e.relatedTarget)) P.classList.remove('as-drop'); });
  P.addEventListener('drop', function (e) { e.preventDefault(); P.classList.remove('as-drop'); agregarArchivos(e.dataTransfer.files); });
  function agregarArchivos(files) {
    [].slice.call(files || []).forEach(function (f) {
      if (adjuntos.length >= 6) { CX.toast('Hasta 6 archivos por mensaje'); return; }
      if (/^image\//.test(f.type)) reducir(f).then(function (a) { adjuntos.push(a); pintarAdj(); }).catch(function () { CX.toast('No pude leer esa imagen'); });
      else if (f.type === 'application/pdf') {
        if (f.size > 20 * 1024 * 1024) { CX.toast('El PDF pasa de 20 MB'); return; }
        var r = new FileReader(); r.onload = function () { adjuntos.push({ tipo: 'pdf', nombre: f.name, media: 'application/pdf', datos: String(r.result).split(',')[1] }); pintarAdj(); }; r.readAsDataURL(f);
      } else CX.toast('Solo fotos o PDF');
    });
  }
  function reducir(f) { // a JPEG de 1600 px como máximo: se lee bien y cuesta menos
    return new Promise(function (ok, mal) {
      var img = new Image(), u = URL.createObjectURL(f);
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        var full = c.toDataURL('image/jpeg', 0.86), t = document.createElement('canvas'), kt = Math.min(1, 160 / Math.max(c.width, c.height));
        t.width = Math.round(c.width * kt); t.height = Math.round(c.height * kt); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
        URL.revokeObjectURL(u); ok({ tipo: 'img', nombre: f.name || 'foto', media: 'image/jpeg', datos: full.split(',')[1], mini: t.toDataURL('image/jpeg', 0.7) });
      };
      img.onerror = function () { URL.revokeObjectURL(u); mal(); }; img.src = u;
    });
  }
  function pintarAdj() {
    var b = $('#asAdj'); b.hidden = !adjuntos.length;
    b.innerHTML = adjuntos.map(function (a, i) { return '<span class="as-chip">' + (a.mini ? '<img src="' + a.mini + '" alt="">' : '📄 ') + '<small>' + esc(a.nombre.slice(0, 22)) + '</small><button type="button" data-q="' + i + '" aria-label="Quitar ' + esc(a.nombre) + '">×</button></span>'; }).join('');
  }
  $('#asAdj').addEventListener('click', function (e) { var b = e.target.closest('[data-q]'); if (b) { adjuntos.splice(+b.getAttribute('data-q'), 1); pintarAdj(); } });

  // ---------------------------------------------------------------- herramientas sobre «Mi Formato 5.1»
  var hoy = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  function iso(f) {
    f = String(f || '').trim(); var m;
    if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(f))) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    if ((m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/.exec(f))) return (m[3].length === 2 ? '20' + m[3] : m[3]) + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return f;
  }
  function libro(id) { var L = F51.libros(); return id ? L.find(function (l) { return l.id === id || (l.nombre || '').toLowerCase() === String(id).toLowerCase(); }) : F51.actual(); }
  function lineas(L) {
    return (L || []).map(function (x) {
      var c = String(x.cuenta || '').trim(), d = r2(x.debe), h = r2(x.haber);
      return { cuenta: c, detalle: x.detalle || CX.nombre(c) || '', auto: !x.detalle, debe: d && !h ? d : (d > h ? r2(d - h) : 0), haber: h && !d ? h : (h > d ? r2(h - d) : 0), nota: x.nota || '' };
    }).filter(function (x) { return x.cuenta || x.debe || x.haber; });
  }
  function revisar(a, n) {
    var D = 0, H = 0, mal = [];
    a.lineas.forEach(function (x) { D += x.debe; H += x.haber; if (x.cuenta && !CX.existe(x.cuenta)) mal.push(x.cuenta); });
    return { numero: n, debe: r2(D), haber: r2(H), cuadra: Math.abs(D - H) < 0.005, cuentas_que_no_existen: mal };
  }
  function vistaLibro(l) {
    return { id: l.id, nombre: l.nombre, empresa: l.empresa, ruc: l.ruc, periodo: l.periodo, descripcion: l.enunciado || '',
      asientos: l.asientos.map(function (a, k) { return Object.assign({ numero: k + 1, fecha: a.fecha, glosa: a.glosa, doc: a.doc, lineas: a.lineas.filter(function (x) { return x.cuenta || x.debe || x.haber; }).map(function (x) { return { cuenta: x.cuenta, detalle: x.detalle, debe: x.debe, haber: x.haber, nota: x.nota || undefined }; }) }, { revision: revisar(a, k + 1) }); }) };
  }
  function asiento(o, base) {
    var a = base || F51.asientoVacio(); a.fecha = o.fecha ? iso(o.fecha) : (a.fecha || hoy());
    if (o.glosa != null) a.glosa = o.glosa; if (o.doc != null) a.doc = o.doc; if (o.explicacion != null) a.expl = o.explicacion;
    if (o.lineas) a.lineas = lineas(o.lineas).length ? lineas(o.lineas) : [F51.lineaVacia()];
    return a;
  }
  function tocar(l) { l.t = Date.now(); }
  function mostrar(l) { F51.abrir(l.id); CX.vista('formato'); }
  var ESCRIBE = { crear_libro: 1, editar_libro: 1, agregar_asiento: 1, modificar_asiento: 1, borrar_asiento: 1 };
  var H = {
    listar_libros: function () { var a = F51.actual(); return F51.libros().map(function (l) { var D = 0, Hh = 0; l.asientos.forEach(function (s) { s.lineas.forEach(function (x) { D += x.debe; Hh += x.haber; }); }); return { id: l.id, nombre: l.nombre, asientos: l.asientos.length, debe: r2(D), haber: r2(Hh), abierto: !!(a && a.id === l.id) }; }); },
    ver_libro: function (i) { var l = libro(i.libro_id); return l ? vistaLibro(l) : { error: 'No existe ese libro. Usa listar_libros.' }; },
    abrir_libro: function (i) { var l = libro(i.libro_id); if (!l) return { error: 'No existe ese libro.' }; mostrar(l); return { ok: true, abierto: l.nombre }; },
    crear_libro: function (i) {
      var l = F51.nuevo({ nombre: i.nombre || 'Libro diario', empresa: i.empresa || '', ruc: i.ruc || '', periodo: i.periodo || '', enunciado: i.descripcion || '', asientos: (i.asientos || []).map(function (a) { return asiento(a); }) });
      if (!l.asientos.length) l.asientos.push(F51.asientoVacio());
      mostrar(l); accion('Libro «' + l.nombre + '» creado con ' + l.asientos.length + ' asiento(s)');
      return { ok: true, libro_id: l.id, revision: l.asientos.map(function (a, k) { return revisar(a, k + 1); }) };
    },
    editar_libro: function (i) {
      var l = libro(i.libro_id); if (!l) return { error: 'No existe ese libro.' };
      ['nombre', 'empresa', 'ruc', 'periodo'].forEach(function (k) { if (i[k] != null) l[k] = i[k]; }); if (i.descripcion != null) l.enunciado = i.descripcion;
      tocar(l); mostrar(l); accion('Datos del libro «' + l.nombre + '» actualizados'); return { ok: true };
    },
    agregar_asiento: function (i) {
      var l = libro(i.libro_id); if (!l) return { error: 'No existe ese libro.' };
      var a = asiento(i), p = i.posicion ? Math.max(1, Math.min(l.asientos.length + 1, +i.posicion)) - 1 : l.asientos.length;
      if (l.asientos.length === 1 && !l.asientos[0].glosa && !l.asientos[0].lineas.some(function (x) { return x.cuenta || x.debe || x.haber; })) l.asientos = [];
      l.asientos.splice(Math.min(p, l.asientos.length), 0, a); tocar(l); mostrar(l);
      var n = l.asientos.indexOf(a) + 1; accion('Asiento ' + n + ' agregado en «' + l.nombre + '»'); return { ok: true, revision: revisar(a, n) };
    },
    modificar_asiento: function (i) {
      var l = libro(i.libro_id); if (!l) return { error: 'No existe ese libro.' };
      var a = l.asientos[(+i.numero || 0) - 1]; if (!a) return { error: 'El libro tiene ' + l.asientos.length + ' asientos; no existe el ' + i.numero + '.' };
      asiento(i, a); tocar(l); mostrar(l); accion('Asiento ' + i.numero + ' modificado en «' + l.nombre + '»'); return { ok: true, revision: revisar(a, +i.numero) };
    },
    borrar_asiento: function (i) {
      var l = libro(i.libro_id); if (!l) return { error: 'No existe ese libro.' };
      var k = (+i.numero || 0) - 1; if (!l.asientos[k]) return { error: 'No existe el asiento ' + i.numero + '.' };
      l.asientos.splice(k, 1); if (!l.asientos.length) l.asientos.push(F51.asientoVacio()); tocar(l); mostrar(l);
      accion('Asiento ' + i.numero + ' quitado de «' + l.nombre + '»'); return { ok: true, asientos_que_quedan: l.asientos.length };
    },
    buscar_cuenta: function (i) {
      var q = String(i.texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), pal = q.split(/\s+/).filter(Boolean);
      var r = CX.cuentas().filter(function (x) { var t = (x.c + ' ' + x.n).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return /^\d+$/.test(q) ? x.c.indexOf(q) === 0 : pal.every(function (p) { return t.indexOf(p) >= 0; }); });
      return r.slice(0, 25).map(function (x) { return { cuenta: x.c, nombre: x.n }; }).concat(r.length > 25 ? [{ nota: 'Hay ' + r.length + ' resultados; afina la búsqueda.' }] : []);
    },
    listar_ejercicios: function () { return CX.ejercicios().map(function (e) { return { id: e.id, numero: e.n, titulo: e.titulo, asientos: e.nAs }; }); },
    ver_ejercicio: function (i) { var d = CX.libroDe(i.id); return d || { error: 'No existe ese ejercicio.' }; },
    comparar_libros: function (i) {
      var ref = function (x) { x = String(x || ''); if (/^[fe]:/.test(x)) return x; var l = libro(x); if (l) return 'f:' + l.id; return CX.ejercicios().some(function (e) { return e.id === x; }) ? 'e:' + x : ''; };
      var a = ref(i.a), b = ref(i.b); if (!a || !b) return { error: 'No encontré uno de los dos. Usa ids de listar_libros o listar_ejercicios.' };
      if (i.mostrar !== false) F51.abrirComparar(a, b);
      return F51.textoComparacion(F51.comparar(a, b));
    }
  };
  var LIN = { type: 'array', description: 'Líneas del asiento. Cada línea va al debe o al haber (no a ambos).', items: { type: 'object', properties: {
    cuenta: { type: 'string', description: 'Código del PCGE, de preferencia divisionaria (p. ej. 6011, 40111, 4212)' },
    detalle: { type: 'string', description: 'Denominación; si se omite se usa el nombre del PCGE' },
    debe: { type: 'number' }, haber: { type: 'number' },
    nota: { type: 'string', description: '¿Por qué va aquí? Explicación breve para estudiar' } }, required: ['cuenta'] } };
  var LID = { type: 'string', description: 'id del libro (de listar_libros). Si se omite, el libro abierto.' };
  var ASI = { fecha: { type: 'string', description: 'aaaa-mm-dd' }, glosa: { type: 'string', description: 'Glosa: «Por la …»' }, doc: { type: 'string', description: 'Documento sustentatorio' }, explicacion: { type: 'string' }, lineas: LIN };
  var TOOLS = [
    { name: 'listar_libros', description: 'Lista los libros de «Mi Formato 5.1» de José con totales y cuál está abierto.', input_schema: { type: 'object', properties: {} } },
    { name: 'ver_libro', description: 'Devuelve un libro completo con sus asientos numerados y una revisión (cuadre y cuentas inexistentes) de cada asiento.', input_schema: { type: 'object', properties: { libro_id: LID } } },
    { name: 'abrir_libro', description: 'Muestra un libro en pantalla.', input_schema: { type: 'object', properties: { libro_id: LID }, required: ['libro_id'] } },
    { name: 'crear_libro', description: 'Crea un libro nuevo en «Mi Formato 5.1», con sus asientos si se conocen (p. ej. al transcribir la foto de un ejercicio).', input_schema: { type: 'object', properties: { nombre: { type: 'string' }, empresa: { type: 'string' }, ruc: { type: 'string' }, periodo: { type: 'string' }, descripcion: { type: 'string', description: 'Enunciado del caso' }, asientos: { type: 'array', items: { type: 'object', properties: ASI } } }, required: ['nombre'] } },
    { name: 'editar_libro', description: 'Cambia nombre, empresa, RUC, período o descripción de un libro.', input_schema: { type: 'object', properties: { libro_id: LID, nombre: { type: 'string' }, empresa: { type: 'string' }, ruc: { type: 'string' }, periodo: { type: 'string' }, descripcion: { type: 'string' } } } },
    { name: 'agregar_asiento', description: 'Agrega un asiento a un libro (al final o en una posición).', input_schema: { type: 'object', properties: Object.assign({ libro_id: LID, posicion: { type: 'integer', description: 'Número que tendrá el asiento (1 = primero)' } }, ASI), required: ['glosa', 'lineas'] } },
    { name: 'modificar_asiento', description: 'Modifica un asiento existente. Si se envían «lineas», reemplazan TODAS las líneas del asiento (envía el asiento completo corregido).', input_schema: { type: 'object', properties: Object.assign({ libro_id: LID, numero: { type: 'integer', description: 'Número del asiento (desde 1)' } }, ASI), required: ['numero'] } },
    { name: 'borrar_asiento', description: 'Quita un asiento de un libro.', input_schema: { type: 'object', properties: { libro_id: LID, numero: { type: 'integer' } }, required: ['numero'] } },
    { name: 'buscar_cuenta', description: 'Busca en el PCGE que usa la web por código (prefijo) o por palabras del nombre. Úsala para confirmar códigos y denominaciones.', input_schema: { type: 'object', properties: { texto: { type: 'string' } }, required: ['texto'] } },
    { name: 'listar_ejercicios', description: 'Lista los ejercicios de la pestaña Practicar (los de clase y los propios).', input_schema: { type: 'object', properties: {} } },
    { name: 'ver_ejercicio', description: 'Devuelve un ejercicio de la práctica: enunciado y asientos (lo resuelto por José o, si falta, la solución).', input_schema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] } },
    { name: 'comparar_libros', description: 'Compara dos libros, o un libro con un ejercicio, asiento por asiento y por saldos. a y b: id de libro o de ejercicio. También lo muestra en pantalla.', input_schema: { type: 'object', properties: { a: { type: 'string' }, b: { type: 'string' }, mostrar: { type: 'boolean' } }, required: ['a', 'b'], }, cache_control: { type: 'ephemeral' } }
  ];
  function sistema() {
    var a = F51.actual();
    return 'Eres el asistente contable personal de José Manuel Guzmán Valverde, estudiante de Contabilidad en el IES CERTUS (curso Dinámica del Plan Contable) en Lima, Perú. ' +
      'Responde siempre en español, claro y breve, como un buen tutor: explica el porqué de cada cuenta (naturaleza, elemento, debe o haber). ' +
      'Usa el PCGE 2019 (Perú), IGV 18 %, el Formato 5.1 del libro diario (SUNAT) y montos en soles con dos decimales. Confirma códigos con buscar_cuenta cuando dudes; prefiere cuentas divisionarias. ' +
      'Puedes leer fotos y PDF (ejercicios, libros, facturas). Para pasarlos a la web, crea o edita libros de «Mi Formato 5.1» con las herramientas. ' +
      'Antes de modificar un libro, míralo con ver_libro. Cada asiento debe cuadrar (debe = haber); si la revisión muestra que no cuadra o que una cuenta no existe, corrígelo. ' +
      'Cuando cambies algo, di en una o dos frases qué hiciste. Si algo de la foto no se lee o falta un dato, pregunta en vez de inventarlo. Si una pregunta no es de contabilidad, ayuda igual, sin herramientas. ' +
      'Fecha de hoy: ' + hoy() + '. Pestaña abierta: ' + (['practica', 'plan', 'diario', 'formato'].find(function (v) { var s = document.getElementById('v-' + v); return s && !s.hidden; }) || '?') + '. ' +
      'Libro abierto en «Mi Formato 5.1»: ' + (a ? '«' + a.nombre + '» (id ' + a.id + ', ' + a.asientos.length + ' asientos)' : 'ninguno') + '.';
  }

  // ---------------------------------------------------------------- deshacer
  function foto() { return JSON.stringify(F51.libros()); }
  function accion(t) { chat.ui.push({ rol: 'accion', texto: t }); if (deshacer) deshacer.ui = chat.ui.length - 1; pintar(); }
  function hacerDeshacer() {
    var antes = JSON.parse(deshacer.antes), S = CX.estado(), ids = antes.map(function (l) { return l.id; }), t = Date.now();
    F51.libros().forEach(function (l) { if (ids.indexOf(l.id) < 0) S.f51borrados[l.id] = t; }); // libros que creó el asistente
    antes.forEach(function (l) { l.t = t; }); S.formatos = antes;
    deshacer = null; F51.guardar(); F51.pintar(); chat.ui.push({ rol: 'accion', texto: 'Cambios deshechos' }); guardarChat(); pintar(); CX.toast('Cambios deshechos');
  }

  // ---------------------------------------------------------------- conversación con la API
  $('#asForm').addEventListener('submit', function (e) {
    e.preventDefault(); if (ocupado) return;
    var t = txt.value.trim(); if (!t && !adjuntos.length) return;
    if (!cfg.llave) { mostrarCfg(true); CX.toast('Primero pon tu llave de API'); return; }
    var content = adjuntos.map(function (a) { return a.tipo === 'pdf' ? { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: a.datos }, title: a.nombre } : { type: 'image', source: { type: 'base64', media_type: a.media, data: a.datos } }; });
    content.push({ type: 'text', text: t || (adjuntos.length > 1 ? 'Revisa estos archivos.' : 'Revisa este archivo.') });
    chat.ui.push({ rol: 'yo', texto: t, imgs: adjuntos.map(function (a) { return a.mini || '📄 ' + a.nombre; }) });
    chat.api.push({ role: 'user', content: content });
    adjuntos = []; pintarAdj(); txt.value = ''; autoalto(); ronda++;
    conversar();
  });
  function paraEnviar() { // las imágenes viejas se reemplazan por un aviso (ahorra costo); quedan las de los 2 últimos mensajes con archivos
    var conArch = 0;
    return chat.api.slice().reverse().map(function (m) {
      if (typeof m.content === 'string' || m.role !== 'user') return m;
      var tiene = m.content.some(function (b) { return b.type === 'image' || b.type === 'document'; });
      if (!tiene) return m; conArch++;
      return conArch <= 2 ? m : { role: 'user', content: m.content.map(function (b) { return b.type === 'image' || b.type === 'document' ? { type: 'text', text: '[Archivo adjunto antes]' } : b; }) };
    }).reverse();
  }
  function conversar(vuelta) {
    vuelta = vuelta || 0; ocupado = true; pintar(); $('#asSend').disabled = true;
    fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': cfg.llave, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: cfg.modelo, max_tokens: 8000, system: [{ type: 'text', text: sistema() }], tools: TOOLS, messages: paraEnviar() })
    }).then(function (r) { return r.json().then(function (j) { return { r: r, j: j }; }); }).then(function (x) {
      if (!x.r.ok) throw new Error(errorDe(x.r.status, x.j));
      var j = x.j, texto = j.content.filter(function (b) { return b.type === 'text'; }).map(function (b) { return b.text; }).join('\n').trim();
      chat.api.push({ role: 'assistant', content: j.content });
      if (texto) chat.ui.push({ rol: 'bot', texto: texto });
      var usos = j.content.filter(function (b) { return b.type === 'tool_use'; });
      if (j.stop_reason === 'tool_use' && usos.length && vuelta < 15) {
        var res = usos.map(function (u) {
          var out;
          if (ESCRIBE[u.name] && !(deshacer && deshacer.ronda === ronda)) deshacer = { antes: foto(), ui: null, ronda: ronda };
          try { out = H[u.name] ? H[u.name](u.input || {}) : { error: 'Herramienta desconocida' }; if (ESCRIBE[u.name]) F51.guardar(); }
          catch (e) { out = { error: String(e.message || e) }; }
          return { type: 'tool_result', tool_use_id: u.id, content: typeof out === 'string' ? out : JSON.stringify(out), is_error: !!(out && out.error) };
        });
        chat.api.push({ role: 'user', content: res });
        guardarChat(); return conversar(vuelta + 1);
      }
      if (j.stop_reason === 'max_tokens') chat.ui.push({ rol: 'error', texto: 'La respuesta se cortó por larga. Pide que continúe.' });
      fin();
    }).catch(function (e) {
      // si falló a mitad de una ronda de herramientas, se quita lo que quedó sin respuesta para no romper la conversación
      while (chat.api.length && chat.api[chat.api.length - 1].role === 'assistant' && chat.api[chat.api.length - 1].content.some && chat.api[chat.api.length - 1].content.some(function (b) { return b.type === 'tool_use'; })) chat.api.pop();
      chat.ui.push({ rol: 'error', texto: e.message || 'No pude conectar con el asistente. Revisa tu conexión.' }); fin();
    });
  }
  function fin() { ocupado = false; $('#asSend').disabled = false; guardarChat(); pintar(); }
  function errorDe(st, j) {
    var m = j && j.error && j.error.message || '';
    if (st === 401) return 'La llave de API no es válida. Revísala en ⚙ Ajustes.';
    if (st === 403) return 'Tu llave no tiene permiso para usar este modelo. Prueba otro en ⚙ Ajustes.';
    if (st === 404) return 'El modelo no está disponible para tu cuenta. Elige otro en ⚙ Ajustes.';
    if (st === 413) return 'Los archivos pesan demasiado. Manda menos o más livianos.';
    if (st === 429) return 'Llegaste al límite de uso por ahora. Espera un momento y vuelve a intentar.';
    if (st === 529 || st >= 500) return 'El servicio de IA está ocupado. Intenta de nuevo en un momento.';
    if (/credit|billing/i.test(m)) return 'Tu cuenta de la API no tiene saldo. Recárgala en console.anthropic.com.';
    return 'Error ' + st + (m ? ': ' + m : '');
  }
})();
