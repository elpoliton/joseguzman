/* candado.js — bloqueo con PIN de Mi contador Ripley (solo con cuenta).
   Se pide al abrir la app y tras 5 minutos sin uso. El PIN se guarda solo en este equipo, como huella (PBKDF2), nunca en claro ni en la nube.
   A los 5 intentos fallidos se cierra la sesión. Protege ante quien toma el equipo un momento; lo que protege los datos en la nube son la cuenta y las reglas de Firestore. */
(function () {
  'use strict';
  var K = 'ripley-candado', ESPERA = 5 * 60 * 1000, MAX = 5;
  var caja, ultimo = Date.now(), bloqueado = false, creando = false, alSalir = null, ocupado = false;
  function leer() { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } }
  function guardar(o) { try { localStorage.setItem(K, JSON.stringify(o)); return true; } catch (e) { return false; } }
  function hex(b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function bytes(h) { return new Uint8Array(h.match(/../g).map(function (x) { return parseInt(x, 16); })); }
  function huella(pin, sal) {
    return crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(sal), iterations: 310000 }, k, 256); }).then(hex);
  }
  function $(s) { return caja.querySelector(s); }
  function armar() {
    if (caja) return;
    caja = document.createElement('div'); caja.id = 'candado'; caja.hidden = true;
    caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-modal', 'true'); caja.setAttribute('aria-labelledby', 'cdT');
    caja.innerHTML = '<form class="box" novalidate><h1 id="cdT"></h1><p id="cdP"></p>' +
      '<label for="cd1" id="cdL1">PIN</label><input id="cd1" type="password" inputmode="numeric" autocomplete="off" maxlength="8">' +
      '<div id="cdR"><label for="cd2">Repite el PIN</label><input id="cd2" type="password" inputmode="numeric" autocomplete="off" maxlength="8"></div>' +
      '<button class="g" type="submit" id="cdOk"></button><p id="cdM" role="status"></p><button class="l" type="button" id="cdO">Olvidé mi PIN</button></form>';
    document.body.appendChild(caja);
    $('form').addEventListener('submit', function (e) { e.preventDefault(); enviar(); });
    $('#cdO').addEventListener('click', function () {
      if (creando) { if (alSalir) alSalir(); return; }
      if ($('#cdO').dataset.seguro) { if (alSalir) alSalir(); return; }
      $('#cdO').dataset.seguro = '1'; $('#cdO').textContent = 'Sí, cerrar sesión';
      msg('Se cerrará tu sesión. Vuelve a entrar con tu cuenta (necesitas internet) y crea un PIN nuevo. Tus datos no se borran.');
    });
  }
  function msg(t) { $('#cdM').textContent = t; }
  function mostrar(crear) {
    armar(); creando = crear; bloqueado = true;
    $('#cdT').textContent = crear ? 'Crea tu PIN' : 'Escribe tu PIN';
    $('#cdP').textContent = crear ? 'Protege los datos de tus clientes en este equipo. Se pedirá al abrir la app y tras 5 minutos sin uso.' : 'La app se bloqueó para proteger los datos de tus clientes.';
    $('#cdL1').textContent = crear ? 'PIN nuevo (6 a 8 números)' : 'PIN';
    $('#cdR').hidden = !crear; $('#cdOk').textContent = crear ? 'Guardar PIN' : 'Desbloquear';
    $('#cdO').textContent = crear ? 'Cerrar sesión' : 'Olvidé mi PIN'; delete $('#cdO').dataset.seguro;
    $('#cd1').value = ''; $('#cd2').value = ''; msg('');
    Array.prototype.forEach.call(document.body.children, function (el) { if (el !== caja && el.tagName !== 'SCRIPT') el.inert = true; });
    caja.hidden = false; setTimeout(function () { $('#cd1').focus(); }, 50);
  }
  function abrir() {
    bloqueado = false; ultimo = Date.now(); if (!caja) return; caja.hidden = true;
    Array.prototype.forEach.call(document.body.children, function (el) { el.inert = false; });
  }
  function facil(p) { return /^(\d)\1+$/.test(p) || '01234567890'.indexOf(p) >= 0 || '9876543210'.indexOf(p) >= 0; }
  var uidActual = null;
  function enviar() {
    if (ocupado) return;
    var p = $('#cd1').value.trim();
    if (creando) {
      if (!/^\d{6,8}$/.test(p)) return msg('Usa de 6 a 8 números.');
      if (facil(p)) return msg('Ese PIN es muy fácil de adivinar. Elige otro.');
      if (p !== $('#cd2').value.trim()) return msg('Los dos PIN no coinciden.');
      ocupado = true; var sal = hex(crypto.getRandomValues(new Uint8Array(16)));
      huella(p, sal).then(function (h) { ocupado = false; if (guardar({ uid: uidActual, sal: sal, h: h, fallos: 0 })) abrir(); else msg('Este equipo no permite guardar el PIN.'); }, function () { ocupado = false; msg('No se pudo guardar el PIN. Prueba de nuevo.'); });
      return;
    }
    var o = leer(); if (!o) return mostrar(true);
    if (!p) return msg('Escribe tu PIN.');
    ocupado = true; msg('Comprobando…'); o.fallos = (o.fallos || 0) + 1; guardar(o);
    huella(p, o.sal).then(function (h) {
      ocupado = false;
      if (h === o.h) { o.fallos = 0; guardar(o); abrir(); return; }
      $('#cd1').value = '';
      if (o.fallos >= MAX) { msg('Demasiados intentos. Cerrando la sesión…'); if (alSalir) alSalir(); return; }
      msg('PIN incorrecto. Te quedan ' + (MAX - o.fallos) + ' intentos.');
    }, function () { ocupado = false; msg('No se pudo comprobar. Prueba de nuevo.'); });
  }
  function revisar() { if (!bloqueado && uidActual && leer() && Date.now() - ultimo > ESPERA) mostrar(false); }
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) { addEventListener(ev, function () { revisar(); if (!bloqueado) ultimo = Date.now(); }, { capture: true, passive: true }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) revisar(); });
  setInterval(revisar, 15000);
  window.Candado = {
    /* Al cargar la página, antes de que aparezca ningún dato. */
    alAbrir: function (salir) { alSalir = salir; if (leer()) mostrar(false); },
    /* Al confirmarse la cuenta: pide crear el PIN si falta o si es de otra cuenta. */
    exigir: function (uid) { uidActual = uid; var o = leer(); if (!o || o.uid !== uid) mostrar(true); },
    cambiar: function () { mostrar(true); $('#cdO').textContent = 'Cerrar sesión'; },
    bloquear: function () { if (uidActual && leer()) mostrar(false); },
    /* Sin sesión: no hay nada que proteger. */
    quitar: function () { uidActual = null; try { localStorage.removeItem(K); } catch (e) { } abrir(); }
  };
})();
