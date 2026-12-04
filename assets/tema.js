/* tema.js — modo día / noche (se recuerda en localStorage 'jg-tema'). Va en el <head> para no parpadear. */
(function () {
  var K = 'jg-tema', h = document.documentElement;
  function leer() { try { return localStorage.getItem(K); } catch (e) { return null; } }
  function poner(t) { h.classList.toggle('noche', t === 'noche'); var b = document.getElementById('temaBtn'); if (b) { b.textContent = t === 'noche' ? '☀️' : '🌙'; b.title = t === 'noche' ? 'Modo día' : 'Modo noche'; b.setAttribute('aria-label', b.title); } }
  var t = leer() || 'dia'; poner(t);
  document.addEventListener('DOMContentLoaded', function () {
    var w = document.querySelector('header.top .wrap'); if (!w || document.getElementById('temaBtn')) return;
    var b = document.createElement('button'); b.id = 'temaBtn'; b.className = 'tema-btn noprint'; b.type = 'button'; w.appendChild(b); poner(t);
    b.onclick = function () { t = h.classList.contains('noche') ? 'dia' : 'noche'; try { localStorage.setItem(K, t); } catch (e) { } poner(t); };
  });
})();
