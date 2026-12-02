/* aml-buzon.js — buzón ciudadano de /aml/ (Firestore del proyecto organizador-politon, vía assets/nube.js).
   aml-aportes/{id}:   tipo, tema, distrito, nombre, mensaje, permitePublicar, publicado (false al crear), creado (hora del servidor)
                       + lo que agrega José al moderar: publicado, respuesta, respondido.
   aml-contactos/{id}: contacto, creado (mismo id del aporte; solo lo lee José).
   Lo público solo muestra aportes con publicado == true. Se modera en /aml/moderar/. */
(function () {
  'use strict';
  var f = document.getElementById('fBuzon'); if (!f || !window.Nube) return;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var msg = document.getElementById('msgBuzon'), lista = document.getElementById('listaAportes');
  var D = ((window.AML || {}).distritos || []).map(function (d) { return d[0]; });
  document.getElementById('selDistrito').innerHTML = ['Prefiero no decirlo'].concat(D, ['Callao', 'Fuera de Lima']).map(function (d) { return '<option>' + esc(d) + '</option>'; }).join('');
  f.mensaje.addEventListener('input', function () { document.getElementById('cuenta').textContent = f.mensaje.value.length + ' / 2000'; });
  function aviso(t, ok) { msg.textContent = t; msg.className = 'am-msg ' + (ok ? 'ok' : 'err'); }

  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (f.web.value) return; // trampa para robots
    var texto = f.mensaje.value.trim();
    if (texto.length < 10) { aviso('Escribe tu aporte (al menos 10 caracteres).'); f.mensaje.focus(); return; }
    var b = f.querySelector('button[type=submit]'); b.disabled = true; aviso('Enviando…', true);
    Nube.cargar().then(function (F) {
      var ref = F.db.collection('aml-aportes').doc();
      var aporte = { tipo: f.tipo.value, tema: f.tema.value, distrito: f.distrito.value, nombre: f.nombre.value.trim().slice(0, 80), mensaje: texto.slice(0, 2000),
        permitePublicar: f.publicar.checked, publicado: false, creado: F.fb.firestore.FieldValue.serverTimestamp() };
      return ref.set(aporte).then(function () {
        var c = f.contacto.value.trim();
        if (c) return F.db.collection('aml-contactos').doc(ref.id).set({ contacto: c.slice(0, 200), creado: F.fb.firestore.FieldValue.serverTimestamp() }).catch(function () { });
      });
    }).then(function () {
      f.reset(); document.getElementById('cuenta').textContent = '0 / 2000';
      aviso('¡Gracias! Recibí tu aporte. Lo reviso y, si aceptaste, lo publico aquí con mi respuesta.', true);
    }).catch(function () {
      aviso('No se pudo enviar ahora. Inténtalo en unos minutos o escríbeme por mis redes (Facebook o Instagram: @elpoliton).');
    }).then(function () { b.disabled = false; });
  });

  function fecha(t) { try { return t.toDate().toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function cargarLista() {
    Nube.cargar().then(function (F) { return F.db.collection('aml-aportes').where('publicado', '==', true).limit(200).get(); }).then(function (q) {
      var A = q.docs.map(function (d) { return d.data(); }).sort(function (a, b) { return ((b.creado && b.creado.seconds) || 0) - ((a.creado && a.creado.seconds) || 0); });
      lista.innerHTML = A.length ? A.map(function (a) {
        return '<article class="am-ap"><div class="am-ap-h"><span class="tag">' + esc(a.tipo) + '</span><span class="tag gold">' + esc(a.tema) + '</span><span>' + esc(a.distrito) + ' · ' + fecha(a.creado) + '</span></div>' +
          '<p><span class="am-quien">' + esc(a.nombre || 'Ciudadana o ciudadano') + ':</span> ' + esc(a.mensaje) + '</p>' +
          (a.respuesta ? '<div class="am-resp"><b>Mi respuesta' + (a.respondido ? ' (' + fecha(a.respondido) + ')' : '') + ':</b> ' + esc(a.respuesta) + '</div>' : '') + '</article>';
      }).join('') : '<p class="am-mut">Todavía no hay aportes publicados. ¡El tuyo puede ser el primero!</p>';
    }).catch(function () { lista.innerHTML = '<p class="am-mut">Los aportes publicados aparecerán aquí.</p>'; });
  }
  // carga diferida: Firebase solo se pide cuando el buzón está cerca de la pantalla
  var sec = document.getElementById('participa');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); cargarLista(); } }, { rootMargin: '400px' }); io.observe(sec);
  } else cargarLista();
})();
