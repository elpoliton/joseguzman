/* cv.js — /cv/: elegir qué va en el CV, vista previa estilo Harvard y descarga en PDF (jsPDF) o Word (docx).
   Datos en assets/cv-datos.js. La selección, el teléfono y el correo se guardan solo en este navegador
   (localStorage 'jg-cv'); nunca se escriben en la web ni en el repo.
   Enlaces directos: #c · #d · #s · #p (CV de partida), con #vista o #constancias para abrir esa pestaña. */
(function () {
  'use strict';
  var D = window.CV;
  var ROOT = document.body.getAttribute('data-root') || '../';
  var WEB = 'https://politon.pe/joseguzman/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ico = function (n) { return '<i data-icon="' + n + '"></i>'; };

  var SEC = {}; D.SECCIONES.forEach(function (s) { SEC[s[0]] = { id: s[0], titulo: s[1], estilo: s[2] }; });
  var IT = {}; D.ITEMS.forEach(function (i) { IT[i.id] = i; });
  var PER = {}; D.PERFILES.forEach(function (p) { PER[p.id] = p; });

  // ---------------------------------------------------------------- estado (solo este navegador)
  var S = { perfil: 'c', sel: {}, res: {}, ver: {}, foto: true, enlaces: true, tel: '', mail: '' };
  try { var g = JSON.parse(localStorage.getItem('jg-cv') || 'null'); if (g) Object.assign(S, g); } catch (e) { }
  function guardar() { try { localStorage.setItem('jg-cv', JSON.stringify(S)); } catch (e) { } }
  var h0 = (location.hash || '').replace('#', '').split('&');
  if (PER[h0[0]]) S.perfil = h0[0];
  if (!PER[S.perfil]) S.perfil = 'c';

  function sugeridos(p) { return D.ITEMS.filter(function (i) { return i.en.indexOf(p) >= 0; }).map(function (i) { return i.id; }); }
  function elegidos() { var l = S.sel[S.perfil] || sugeridos(S.perfil); return l.filter(function (id) { return IT[id]; }); }
  function marcar(ids) { S.sel[S.perfil] = ids; guardar(); }
  function resumen() { return S.res[S.perfil] != null ? S.res[S.perfil] : PER[S.perfil].resumen; }
  function porOrden(a, b) { return String(b.orden || '').localeCompare(String(a.orden || '')); }

  // El modelo que usan la vista previa, el PDF y el Word
  function modelo() {
    var p = PER[S.perfil], sel = {}; elegidos().forEach(function (id) { sel[id] = 1; });
    var orden = p.orden.slice();
    D.SECCIONES.forEach(function (s) { if (orden.indexOf(s[0]) < 0) orden.push(s[0]); });
    var secs = [];
    orden.forEach(function (sid) {
      var items = D.ITEMS.filter(function (i) { return i.sec === sid && sel[i.id]; }).sort(porOrden);
      if (sid === 'educacion' && p.primero) items.sort(function (a, b) { return (b.id === p.primero) - (a.id === p.primero); });
      if (items.length) secs.push({ id: sid, titulo: SEC[sid].titulo, estilo: SEC[sid].estilo, items: items });
    });
    var contacto = [D.ciudad];
    if (S.tel.trim()) contacto.push(S.tel.trim());
    if (S.mail.trim()) contacto.push(S.mail.trim());
    contacto.push(D.linkedin);
    return { perfil: p, nombre: D.nombre, contacto: contacto, resumen: resumen().trim(), secs: secs, foto: S.foto, enlaces: S.enlaces };
  }
  function urlDoc(i) { return i.doc ? WEB + i.doc : (i.enlace && /^https?:/.test(i.enlace) ? i.enlace : (i.enlace ? WEB + i.enlace.replace(/^\.\//, '') : '')); }
  function lineaLista(i) { // texto plano de un ítem de lista (para medir y para el Word)
    if (i.sec === 'habilidades') return [[i.titulo + ' ', 'b'], [i.cargo, '']];
    var r = [[i.titulo, 'b']];
    if (i.cargo) r.push([', ' + i.cargo, '']);
    if (i.fecha) r.push([' · ' + i.fecha.replace(/ /g, '\u00a0'), '']); // la fecha no se parte
    r[r.length - 1][0] += '.';
    return r;
  }

  // ---------------------------------------------------------------- perfiles y panel
  function pintarPerfiles() {
    $('#perfiles').innerHTML = D.PERFILES.map(function (p) {
      var n = (S.sel[p.id] || sugeridos(p.id)).length;
      return '<button role="radio" data-p="' + p.id + '" aria-checked="' + (p.id === S.perfil) + '">' + ico(p.icono) +
        '<span>CV de ' + esc(p.nombre) + '<small>' + n + ' elementos' + (S.sel[p.id] ? ' · tu selección' : '') + '</small></span></button>';
    }).join('');
    if (window.pintarIconos) pintarIconos($('#perfiles'));
    $$('#perfiles button').forEach(function (b) { b.onclick = function () { S.perfil = b.dataset.p; guardar(); history.replaceState(null, '', '#' + S.perfil); todo(); }; });
  }
  function pintarPanel() {
    var n = elegidos().length, docs = elegidos().filter(function (id) { return IT[id].doc; }).length;
    $('#cuenta').innerHTML = '<b>' + n + '</b> de ' + D.ITEMS.length + ' elementos en el CV de ' + esc(PER[S.perfil].nombre) + ' · <b>' + docs + '</b> con constancia';
    $('#oFoto').checked = !!S.foto; $('#oEnl').checked = !!S.enlaces;
    $('#cTel').value = S.tel; $('#cMail').value = S.mail;
    $('#cRes').value = resumen();
  }
  $('#oFoto').onchange = function () { S.foto = this.checked; guardar(); vista(); };
  $('#oEnl').onchange = function () { S.enlaces = this.checked; guardar(); vista(); };
  $('#cTel').oninput = function () { S.tel = this.value; guardar(); vista(); };
  $('#cMail').oninput = function () { S.mail = this.value; guardar(); vista(); };
  $('#cRes').oninput = function () { S.res[S.perfil] = this.value; guardar(); vista(); };
  $('#bRes').onclick = function () { delete S.res[S.perfil]; guardar(); pintarPanel(); vista(); };
  $('#bSug').onclick = function () { delete S.sel[S.perfil]; guardar(); todo(); };
  $('#bTodo').onclick = function () { marcar(D.ITEMS.map(function (i) { return i.id; })); todo(); };
  $('#bNada').onclick = function () { marcar([]); todo(); };
  if (window.matchMedia && window.matchMedia('(min-width: 901px)').matches) $('#dDatos').open = true;

  // ---------------------------------------------------------------- elegir
  function pintarElegir() {
    var sel = {}; elegidos().forEach(function (id) { sel[id] = 1; });
    var h = '';
    D.SECCIONES.forEach(function (s) {
      var items = D.ITEMS.filter(function (i) { return i.sec === s[0]; }).sort(porOrden);
      var k = items.filter(function (i) { return sel[i.id]; }).length;
      h += '<div class="cv-sec"><h2>' + esc(s[1]) + ' <small>' + k + ' de ' + items.length + '</small>' +
        '<button class="lnk" data-sec="' + s[0] + '">' + (k === items.length ? 'Quitar la sección' : 'Marcar la sección') + '</button></h2>';
      items.forEach(function (i) {
        var bl = s[2] === 'bloque';
        var meta = bl ? '<i>' + esc(i.cargo) + '</i>' + (i.fecha ? ' · ' + esc(i.fecha) : '') + (i.lugar ? ' · ' + esc(i.lugar) : '')
          : esc(i.cargo || '') + (i.fecha ? ' · ' + esc(i.fecha) : '');
        var links = '';
        if (i.doc) links += '<a href="' + ROOT + i.doc + '" target="_blank" rel="noopener">' + ico('FaFilePdf') + ' Ver constancia</a>';
        if (i.enlace) links += '<a href="' + (/^https?:/.test(i.enlace) ? i.enlace : ROOT + i.enlace.replace(/^\.\//, '')) + '"' + (/^https?:/.test(i.enlace) ? ' target="_blank" rel="noopener"' : '') + '>' + ico('FaLink') + ' Ver en mi web</a>';
        var mini = i.doc ? '<a class="cv-mini" href="' + ROOT + i.doc + '" target="_blank" rel="noopener" aria-label="Abrir la constancia"><img src="' + ROOT + i.doc.replace(/\.pdf$/, '-p.jpg') + '" alt="" loading="lazy"></a>' : '<span></span>';
        h += '<div class="cv-it' + (sel[i.id] ? '' : ' off') + '"><input type="checkbox" id="i-' + i.id + '" data-id="' + i.id + '"' + (sel[i.id] ? ' checked' : '') + '>' +
          '<div><label class="cv-t" for="i-' + i.id + '">' + esc(i.titulo) + '</label><div class="cv-m">' + meta + '</div>' +
          (bl && i.puntos && i.puntos.length ? '<ul class="cv-p">' + i.puntos.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') +
          (links ? '<div class="cv-links">' + links + '</div>' : '') + '</div>' + mini + '</div>';
      });
      h += '</div>';
    });
    var v = $('#v-elegir'); v.innerHTML = h;
    $$('input[data-id]', v).forEach(function (c) {
      c.onchange = function () {
        var l = elegidos().filter(function (id) { return id !== c.dataset.id; });
        if (c.checked) l.push(c.dataset.id);
        marcar(l); c.closest('.cv-it').classList.toggle('off', !c.checked); pintarPerfiles(); pintarPanel(); vista(); cuentaSec();
      };
    });
    $$('button[data-sec]', v).forEach(function (b) {
      b.onclick = function () {
        var ids = D.ITEMS.filter(function (i) { return i.sec === b.dataset.sec; }).map(function (i) { return i.id; });
        var l = elegidos(), todas = ids.every(function (id) { return l.indexOf(id) >= 0; });
        l = l.filter(function (id) { return ids.indexOf(id) < 0; });
        if (!todas) l = l.concat(ids);
        marcar(l); todo();
      };
    });
    if (window.pintarIconos) pintarIconos(v);
  }
  function cuentaSec() { // actualiza los contadores de sección sin repintar la lista
    var sel = {}; elegidos().forEach(function (id) { sel[id] = 1; });
    $$('#v-elegir .cv-sec').forEach(function (d) {
      var b = $('button[data-sec]', d), sid = b.dataset.sec;
      var items = D.ITEMS.filter(function (i) { return i.sec === sid; }), k = items.filter(function (i) { return sel[i.id]; }).length;
      $('h2 small', d).textContent = k + ' de ' + items.length;
      b.textContent = k === items.length ? 'Quitar la sección' : 'Marcar la sección';
    });
  }

  // ---------------------------------------------------------------- vista previa (HTML)
  function vista() {
    var m = modelo(), v = $('#v-vista');
    if (!m.secs.length) { v.innerHTML = '<div class="papel"><p class="hv-vacio">Marca al menos un elemento en «Elegir».</p></div>'; return; }
    var enl = function (i, t) { var u = m.enlaces && urlDoc(i); return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + t + '</a>' : t; };
    var h = '<div class="papel">' + (m.foto ? '<img class="hv-foto" src="' + ROOT + D.foto + '" alt="Foto de ' + esc(m.nombre) + '">' : '') +
      '<h3 class="hv-n">' + esc(m.nombre) + '</h3><p class="hv-c">' + m.contacto.map(esc).join(' &nbsp;|&nbsp; ') + '</p>';
    if (m.resumen) h += '<div class="hv-s">Perfil</div><p style="margin:0">' + esc(m.resumen) + '</p>';
    m.secs.forEach(function (s) {
      h += '<div class="hv-s">' + esc(s.titulo) + '</div>';
      if (s.estilo === 'bloque') {
        s.items.forEach(function (i) {
          h += '<div class="hv-b"><div class="hv-r"><span><b>' + enl(i, esc(i.titulo)) + '</b></span><span>' + esc(i.lugar || '') + '</span></div>' +
            '<div class="hv-r"><span><i>' + esc(i.cargo) + '</i></span><span><i>' + esc(i.fecha || '') + '</i></span></div>' +
            (i.puntos && i.puntos.length ? '<ul>' + i.puntos.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
        });
      } else if (s.id === 'habilidades') {
        s.items.forEach(function (i) { h += '<p style="margin:2px 0"><b>' + esc(i.titulo) + '</b> ' + esc(i.cargo) + '</p>'; });
      } else {
        h += '<ul>' + s.items.map(function (i) {
          return '<li>' + lineaLista(i).map(function (r, k) { return r[1] === 'b' ? '<b>' + enl(i, esc(r[0])) + '</b>' : esc(r[0]); }).join('') + '</li>';
        }).join('') + '</ul>';
      }
    });
    if (m.enlaces) h += '<p class="hv-pie">Constancias verificables en ' + esc(D.web) + '</p>';
    v.innerHTML = h + '</div>';
  }

  // ---------------------------------------------------------------- constancias
  function pintarConstancias() {
    var docs = D.ITEMS.filter(function (i) { return i.doc; }).sort(porOrden);
    $('#v-constancias').innerHTML = '<p class="cv-docs-nota">' + docs.length + ' constancias en PDF. Son copias con el DNI, el RUC, los montos de los contratos y los correos tachados; los originales se muestran a solicitud.</p>' +
      '<div class="cv-docs">' + docs.map(function (i) {
        return '<a class="cv-doc" href="' + ROOT + i.doc + '" target="_blank" rel="noopener"><div class="im"><img src="' + ROOT + i.doc.replace(/\.pdf$/, '-p.jpg') + '" alt="" loading="lazy"></div>' +
          '<div class="tx"><b>' + esc(SEC[i.sec].estilo === 'bloque' ? i.cargo : i.titulo) + '</b><span>' + esc(SEC[i.sec].estilo === 'bloque' ? i.titulo : i.cargo) + (i.fecha ? ' · ' + esc(i.fecha) : '') + '</span></div></a>';
      }).join('') + '</div>';
  }

  // ---------------------------------------------------------------- pestañas
  function verTab(t) {
    $$('#tabs button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.v === t); });
    $$('.cv-main .view').forEach(function (v) { v.hidden = v.id !== 'v-' + t; });
  }
  $$('#tabs button').forEach(function (b) { b.onclick = function () { verTab(b.dataset.v); }; });

  function todo() { pintarPerfiles(); pintarPanel(); pintarElegir(); vista(); }

  // ---------------------------------------------------------------- utilidades de descarga
  var cargados = {};
  function cargar(src) {
    if (!cargados[src]) cargados[src] = new Promise(function (ok, mal) {
      var s = document.createElement('script'); s.src = ROOT + src; s.onload = ok; s.onerror = function () { mal(new Error('No se pudo cargar ' + src)); }; document.head.appendChild(s);
    });
    return cargados[src];
  }
  function fotoBytes() {
    return fetch(ROOT + D.foto).then(function (r) { if (!r.ok) throw new Error('foto'); return r.arrayBuffer(); });
  }
  function aDataURL(buf) {
    var b = '', u = new Uint8Array(buf); for (var k = 0; k < u.length; k += 8192) b += String.fromCharCode.apply(null, u.subarray(k, k + 8192));
    return 'data:image/jpeg;base64,' + btoa(b);
  }
  function huella(s) { var h = 0; for (var k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) | 0; return String(h); }
  function nombreArchivo(m, ext) { // v1, v2… cambia solo si el contenido cambió desde la última descarga de este CV
    var h = huella(JSON.stringify(m)), r = S.ver[S.perfil] || { h: '', v: 0 };
    if (r.h !== h) { r = { h: h, v: r.v + 1 }; S.ver[S.perfil] = r; guardar(); }
    return 'CV-Jose-Guzman-' + m.perfil.nombre.replace(/\s+/g, '-').normalize('NFD').replace(/[̀-ͯ]/g, '') + '-v' + r.v + '.' + ext;
  }
  function bajar(blob, nombre) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  function ocupado(btn, si, txt) { btn.disabled = si; if (txt) $('#estado').textContent = txt; }

  // ---------------------------------------------------------------- PDF (jsPDF, Times)
  // Liberation Serif (mismas medidas que Times New Roman) va incrustada: el PDF se ve igual en cualquier visor
  var FUENTES = { normal: 'Regular', bold: 'Bold', italic: 'Italic' };
  function fuentes() {
    return Promise.all(Object.keys(FUENTES).map(function (k) {
      return fetch(ROOT + 'assets/vendor/cv/fuentes/LiberationSerif-' + FUENTES[k] + '.ttf').then(function (r) { if (!r.ok) throw new Error('fuente'); return r.arrayBuffer(); })
        .then(function (b) { return [k, aDataURL(b).split(',')[1]]; });
    }));
  }
  function hacerPDF(m, foto, fts) {
    var J = window.jspdf.jsPDF, pdf = new J({ unit: 'pt', format: 'a4' }), FAM = 'times';
    if (fts) { fts.forEach(function (x) { var n = 'LiberationSerif-' + FUENTES[x[0]] + '.ttf'; pdf.addFileToVFS(n, x[1]); pdf.addFont(n, 'LSerif', x[0]); }); FAM = 'LSerif'; }
    var W = pdf.internal.pageSize.getWidth(), H = pdf.internal.pageSize.getHeight(), M = 54, TOP = 50, BOT = 52, AN = W - 2 * M;
    var y = TOP, T = 10.5, LH = 13.2;
    pdf.setProperties({ title: 'CV de ' + m.nombre + ' · ' + m.perfil.nombre, author: m.nombre, subject: 'Hoja de vida', creator: 'politon.pe/joseguzman/cv' });
    function f(est, tam) { pdf.setFont(FAM, est || 'normal'); pdf.setFontSize(tam || T); }
    function salto(alto) { if (y + alto > H - BOT) { pdf.addPage(); y = TOP; } }
    function ancho(t, est, tam) { f(est, tam); return pdf.getTextWidth(t); }
    // texto con tramos de distinto estilo, con ajuste de línea; devuelve el alto usado
    function rico(tramos, x, w, tam, lh, link) {
      var pal = []; tramos.forEach(function (r) { String(r[0]).split(/( +)/).forEach(function (p) { if (p) pal.push([p, r[1] === 'b' ? 'bold' : r[1] === 'i' ? 'italic' : 'normal']); }); });
      var lineas = [[]], usado = 0;
      pal.forEach(function (p) {
        var esp = /^ +$/.test(p[0]), a = ancho(esp ? ' ' : p[0], p[1], tam);
        if (esp) { if (lineas[lineas.length - 1].length) { lineas[lineas.length - 1].push([' ', p[1], a]); usado += a; } return; }
        if (usado + a > w && lineas[lineas.length - 1].length) {
          var ult = lineas[lineas.length - 1]; while (ult.length && ult[ult.length - 1][0] === ' ') ult.pop();
          lineas.push([]); usado = 0;
        }
        lineas[lineas.length - 1].push([p[0], p[1], a]); usado += a;
      });
      lineas.forEach(function (l, k) {
        salto(lh); var cx = x, tr = [];
        l.forEach(function (r) { var u = tr[tr.length - 1]; if (u && u[1] === r[1]) u[0] += r[0]; else tr.push([r[0], r[1]]); }); // tramos del mismo estilo juntos
        tr.forEach(function (r) {
          f(r[1], tam); var a = pdf.getTextWidth(r[0]); pdf.text(r[0], cx, y);
          if (link && r[1] === 'bold') pdf.link(cx, y - tam * 0.8, a, tam, { url: link });
          cx += a;
        });
        y += lh;
      });
    }
    // cabecera
    if (foto) { var fw = 62, fh = 78; pdf.addImage(foto, 'JPEG', (W - fw) / 2, y - 6, fw, fh); y += fh + 10; }
    f('bold', 18); pdf.text(m.nombre.toUpperCase(), W / 2, y + 6, { align: 'center' }); y += 22;
    f('normal', 10);
    var cont = m.contacto.join('   |   '), lineasC = pdf.splitTextToSize(cont, AN);
    lineasC.forEach(function (l) { pdf.text(l, W / 2, y, { align: 'center' }); y += 12.5; });
    var li = D.linkedin; var wli = ancho(li, 'normal', 10);
    pdf.link(W / 2 + ancho(lineasC[lineasC.length - 1], 'normal', 10) / 2 - wli, y - 12.5 - 8, wli, 10, { url: 'https://www.' + li });
    y += 2;
    function titulo(t) {
      salto(48); y += 9; f('bold', 11); pdf.text(t.toUpperCase(), M, y); y += 4;
      pdf.setLineWidth(0.6); pdf.line(M, y, W - M, y); y += 13;
    }
    if (m.resumen) { titulo('Perfil'); rico([[m.resumen, '']], M, AN, T, LH); y += 2; }
    m.secs.forEach(function (s) {
      titulo(s.titulo);
      s.items.forEach(function (i) {
        var link = m.enlaces ? urlDoc(i) : '';
        if (s.estilo === 'bloque') {
          salto(LH * 3);
          var der = i.lugar || '', wd = der ? ancho(der, 'normal', T) + 12 : 0;
          f('normal', T); if (der) pdf.text(der, W - M, y, { align: 'right' });
          rico([[i.titulo, 'b']], M, AN - wd, T, LH, link);
          var fe = i.fecha || '', wf = fe ? ancho(fe, 'italic', T) + 12 : 0;
          f('italic', T); if (fe) pdf.text(fe, W - M, y, { align: 'right' });
          rico([[i.cargo || '', 'i']], M, AN - wf, T, LH);
          (i.puntos || []).forEach(function (p) { salto(LH); f('normal', T); pdf.text('•', M + 7, y); rico([[p, '']], M + 18, AN - 18, T, LH); });
          y += 5;
        } else if (s.id === 'habilidades') {
          rico(lineaLista(i), M, AN, T, LH); y += 1;
        } else {
          salto(LH); f('normal', T); pdf.text('•', M + 7, y); rico(lineaLista(i), M + 18, AN - 18, T, LH, link); y += 1.5;
        }
      });
    });
    if (m.enlaces) { salto(30); y += 10; f('italic', 9); pdf.setTextColor(110); pdf.text('Constancias verificables en ' + D.web, W / 2, y, { align: 'center' }); pdf.link(W / 2 - 90, y - 8, 180, 10, { url: WEB + 'cv/' }); pdf.setTextColor(0); }
    return pdf.output('blob');
  }

  // ---------------------------------------------------------------- Word (docx)
  function hacerWord(m, foto) {
    var X = window.docx, A4W = 11906, MAR = 1080, CW = A4W - 2 * MAR;
    var run = function (t, o) { return new X.TextRun(Object.assign({ text: t }, o || {})); };
    var hip = function (url, hijos) { return url ? new X.ExternalHyperlink({ link: url, children: hijos }) : hijos; };
    var plano = function (a) { return [].concat.apply([], a); };
    var tab = [{ type: X.TabStopType.RIGHT, position: CW }];
    var P = [];
    if (foto) P.push(new X.Paragraph({ alignment: X.AlignmentType.CENTER, spacing: { after: 80, line: 240, lineRule: X.LineRuleType.AUTO }, children: [new X.ImageRun({ data: foto, type: 'jpg', transformation: { width: 86, height: 108 } })] }));
    P.push(new X.Paragraph({ alignment: X.AlignmentType.CENTER, children: [run(m.nombre.toUpperCase(), { bold: true, size: 34 })] }));
    P.push(new X.Paragraph({ alignment: X.AlignmentType.CENTER, spacing: { after: 60 }, children: [run(m.contacto.join('   |   '), { size: 20 })] }));
    function titulo(t) {
      P.push(new X.Paragraph({ spacing: { before: 200, after: 80 }, keepNext: true, border: { bottom: { style: X.BorderStyle.SINGLE, size: 6, color: '000000', space: 1 } },
        children: [run(t.toUpperCase(), { bold: true, size: 22 })] }));
    }
    if (m.resumen) { titulo('Perfil'); P.push(new X.Paragraph({ children: [run(m.resumen)] })); }
    m.secs.forEach(function (s) {
      titulo(s.titulo);
      s.items.forEach(function (i) {
        var link = m.enlaces ? urlDoc(i) : '';
        if (s.estilo === 'bloque') {
          P.push(new X.Paragraph({ tabStops: tab, keepNext: true, spacing: { before: 60 }, children: plano([hip(link, [run(i.titulo, { bold: true })]), [run('\t' + (i.lugar || ''))]]) }));
          P.push(new X.Paragraph({ tabStops: tab, keepNext: !!(i.puntos && i.puntos.length), children: [run(i.cargo || '', { italics: true }), run('\t' + (i.fecha || ''), { italics: true })] }));
          (i.puntos || []).forEach(function (p) { P.push(new X.Paragraph({ bullet: { level: 0 }, children: [run(p)] })); });
        } else if (s.id === 'habilidades') {
          P.push(new X.Paragraph({ children: lineaLista(i).map(function (r) { return run(r[0], { bold: r[1] === 'b' }); }) }));
        } else {
          var tr = lineaLista(i);
          P.push(new X.Paragraph({ bullet: { level: 0 }, children: plano(tr.map(function (r) { return r[1] === 'b' ? hip(link, [run(r[0], { bold: true })]) : [run(r[0])]; })) }));
        }
      });
    });
    if (m.enlaces) P.push(new X.Paragraph({ alignment: X.AlignmentType.CENTER, spacing: { before: 240 },
      children: [new X.ExternalHyperlink({ link: WEB + 'cv/', children: [run('Constancias verificables en ' + D.web, { italics: true, size: 18, color: '666666' })] })] }));
    var doc = new X.Document({
      creator: m.nombre, title: 'CV de ' + m.nombre + ' · ' + m.perfil.nombre,
      styles: { default: { document: { run: { font: 'Times New Roman', size: 21 }, paragraph: { spacing: { line: 252, lineRule: X.LineRuleType.AUTO } } } } },
      sections: [{ properties: { page: { size: { width: A4W, height: 16838 }, margin: { top: 1000, bottom: 1000, left: MAR, right: MAR } } }, children: P }]
    });
    return X.Packer.toBlob(doc);
  }

  function descargar(tipo, btn) {
    var m = modelo();
    if (!m.secs.length) { $('#estado').textContent = 'Marca al menos un elemento antes de descargar.'; return; }
    ocupado(btn, true, 'Preparando el ' + (tipo === 'pdf' ? 'PDF' : 'Word') + '…');
    var lib = tipo === 'pdf' ? 'assets/vendor/cv/jspdf.umd.min.js' : 'assets/vendor/cv/docx.iife.js';
    Promise.all([cargar(lib), m.foto ? fotoBytes().catch(function () { return null; }) : null, tipo === 'pdf' ? fuentes().catch(function () { return null; }) : null]).then(function (r) {
      var foto = r[1];
      return tipo === 'pdf' ? hacerPDF(m, foto ? aDataURL(foto) : null, r[2]) : hacerWord(m, foto);
    }).then(function (blob) {
      var n = nombreArchivo(m, tipo === 'pdf' ? 'pdf' : 'docx');
      bajar(blob, n); ocupado(btn, false, 'Listo: ' + n);
    }).catch(function (e) { ocupado(btn, false, 'No se pudo crear el archivo (' + e.message + '). Vuelve a intentarlo.'); });
  }
  $('#bPdf').onclick = function () { descargar('pdf', this); };
  $('#bWord').onclick = function () { descargar('word', this); };

  // ---------------------------------------------------------------- inicio
  todo(); pintarConstancias();
  verTab(h0.indexOf('vista') >= 0 ? 'vista' : h0.indexOf('constancias') >= 0 ? 'constancias' : 'elegir');
  if (window.pintarIconos) pintarIconos();
  window.CVWEB = { modelo: modelo, hacerPDF: hacerPDF, hacerWord: hacerWord };
})();
