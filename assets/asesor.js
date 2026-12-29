/* asesor.js — simulador de /asesorfinanciero/. Datos en asesor-datos.js. Los cálculos se hacen en el navegador; no se envía nada. */
(function (raiz) {
  'use strict';
  /* ---------- cálculo ---------- */
  function tem(tea) { return Math.pow(1 + tea / 100, 1 / 12) - 1; }
  function anualidad(p, r, n) { return r ? p * r / (1 - Math.pow(1 + r, -n)) : p / n; }
  // tasa anual que iguala lo recibido con los pagos (TCEA)
  function tcea(p, pagos) {
    var a = 0, b = 1, i, k, m, v;
    for (i = 0; i < 80; i++) {
      m = (a + b) / 2; v = 0;
      for (k = 0; k < pagos.length; k++) v += pagos[k] / Math.pow(1 + m, k + 1);
      if (v > p) a = m; else b = m;
    }
    return (Math.pow(1 + a, 12) - 1) * 100;
  }
  function primaUnica(n) { return Math.max(0, .8115 + (n - 12) * (1.4252 - .8115) / 12) / 100; }
  function prestamo(p, n, tea, seg, prima) {
    var cap = prima ? p / (1 - primaUnica(n)) : p, r = tem(tea) + (seg || 0) / 100, c = anualidad(cap, r, n), saldo = cap, ts = cap - p, i;
    for (i = 0; i < n; i++) { ts += saldo * (seg || 0) / 100; saldo -= c - saldo * r; }
    return { cuota: c, total: c * n, extra: c * n - p, seguro: ts, tcea: tcea(p, Array(n).fill(c)) };
  }
  function tarjeta(p, n, tea, memb, seg, tope) {
    var r = tem(tea), c = anualidad(p, r, n), saldo = p, pagos = [], ts = 0, tm = 0, i, s, m;
    for (i = 1; i <= n; i++) {
      s = saldo * seg / 100; if (tope !== null && s > tope) s = tope;
      m = (i % 12 === 0 || (i === n && n % 12)) ? memb : 0;
      pagos.push(c + s + m); ts += s; tm += m; saldo -= c - saldo * r;
    }
    var t = pagos.reduce(function (x, y) { return x + y; }, 0);
    return { cuota: pagos[0], total: t, extra: t - p, seguro: ts, membresia: tm, tcea: tcea(p, pagos) };
  }
  function teaPromedio(b, n) { var v = n <= 12 ? b.corto : b.largo; return v < b.min ? { v: b.min, ajuste: v } : { v: v }; }
  var API = { prestamo: prestamo, tarjeta: tarjeta, tcea: tcea, teaPromedio: teaPromedio };
  if (typeof document === 'undefined') { raiz.exports = API; return; }

  /* ---------- pantalla ---------- */
  var D = window.ASESOR, $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function sol(v, d) { return 'S/\u00a0' + Number(v).toLocaleString('en-US', { minimumFractionDigits: d === undefined ? 0 : d, maximumFractionDigits: d === undefined ? 0 : d }); }
  function pct(v, d) { return Number(v).toFixed(d === undefined ? 1 : d) + '%'; }
  function fecha(s) { var p = s.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function meses(n) { return n === 1 ? '1 mes' : n + ' meses'; }
  var E = { m: 1000, n: 12, caso: 'prom', tipoT: 'clasica', exo: false, tab: 'prestamos', cred: 'auto', soat: 'auto' };

  function filas(cont, L, base) {
    var mx = Math.max.apply(null, L.map(function (x) { return x.total; }));
    $(cont).innerHTML = L.map(function (x, i) {
      return '<details class="af-fila"><summary><span class="af-pos">' + (i + 1) + '</span>' +
        '<span class="af-ban"><b>' + esc(x.nombre) + '</b>' + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>' +
        '<span class="af-barra" aria-hidden="true"><i class="cap" style="width:' + (base / mx * 100) + '%"></i><i class="cos" style="width:' + (x.extra / mx * 100) + '%"></i></span>' +
        '<span class="af-num"><small>' + (x.etq || 'Cuota') + '</small>' + sol(x.cuota, 2) + '</span>' +
        '<span class="af-num"><small>De más</small>' + sol(x.extra) + '</span>' +
        '<span class="af-num fuerte"><small>Total</small>' + sol(x.total) + '</span></summary><div class="af-det">' + x.detalle + '</div></details>';
    }).join('');
  }
  function dato(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }

  function pintaPrestamos() {
    var fuera = [], L = [];
    D.bancos.forEach(function (b) {
      if (E.m < b.desde) { fuera.push(b); return; }
      var t = E.caso === 'min' ? { v: b.min } : E.caso === 'max' ? { v: b.max } : teaPromedio(b, E.n);
      var r = prestamo(E.m, E.n, t.v, b.seg, b.prima), a = prestamo(E.m, E.n, b.min, b.seg, b.prima), z = prestamo(E.m, E.n, b.max, b.seg, b.prima);
      r.nombre = b.n; r.sub = 'TCEA ' + pct(r.tcea);
      r.detalle = '<dl>' + dato('TEA usada', pct(t.v, 2)) + dato('Costo real (TCEA)', pct(r.tcea, 2)) + dato('Desgravamen incluido', r.seguro > .005 ? sol(r.seguro, 2) : 'No incluido') +
        dato('Según tu perfil, pagarías en total', 'de ' + sol(a.total) + ' a ' + sol(z.total)) + '</dl>' +
        (t.ajuste !== undefined ? '<p>El promedio que publica la SBS (' + pct(t.ajuste, 2) + ') es menor que la tasa mínima de su tarifario; se usa la mínima para no darte un resultado engañoso.</p>' : '') +
        (b.segOpc ? '<p>Su seguro de desgravamen es opcional (' + b.segOpc + '% mensual) y no está sumado.</p>' : '') +
        (b.nota ? '<p>' + esc(b.nota) + '</p>' : '') + (b.web ? '<p><a href="' + b.web + '" target="_blank" rel="noopener nofollow">Ver en la web de ' + esc(b.n) + '</a></p>' : '');
      L.push(r);
    });
    L.sort(function (x, y) { return x.total - y.total; });
    filas('afPrestamos', L, E.m);
    var a = L[0], z = L[L.length - 1], c = { min: 'con la tasa más baja de cada banco', prom: 'con la tasa promedio de cada banco', max: 'con la tasa más alta de cada banco' }[E.caso];
    $('afTitular').innerHTML = 'Por <b>' + sol(E.m) + '</b> a <b>' + meses(E.n) + '</b> devolverías entre <b>' + sol(a.total) + '</b> y <b>' + sol(z.total) + '</b>';
    $('afSub').textContent = 'Cálculo ' + c + '. La diferencia entre el más barato (' + a.nombre + ') y el más caro (' + z.nombre + ') es de ' + sol(z.total - a.total) + '.';
    $('afFuera').textContent = fuera.length ? 'No aparecen ' + fuera.map(function (b) { return b.n; }).join(', ').replace(/, ([^,]*)$/, ' ni $1') + ': no reportan a la SBS préstamos de este monto.' : '';
    $('afCasoTxt').textContent = { min: 'La tasa mínima del tarifario. Suele ser para clientes con buenos ingresos y buen historial.', prom: 'Lo que cada banco cobró en promedio en sus préstamos ' + (E.n <= 12 ? 'de hasta 360 días' : 'de más de 360 días') + ' de los últimos 30 días útiles. Mezcla todos los montos y clientes.', max: 'La tasa máxima del tarifario. Es lo que podrías pagar con poco historial o ingresos bajos.' }[E.caso];
    E.lista = L; pintaOferta();
  }
  function pintaOferta() {
    var c = parseFloat($('afCuota').value), o = $('afOferta');
    if (!(c > 0)) { o.innerHTML = ''; return; }
    var t = c * E.n;
    if (t < E.m) { o.innerHTML = '<p>Con esa cuota no llegas a devolver los ' + sol(E.m) + '. Revisa la cuota, el monto o los meses.</p>'; return; }
    var tc = tcea(E.m, Array(E.n).fill(c)), menos = E.lista.filter(function (x) { return x.total < t - .5; }).length;
    o.innerHTML = '<p class="af-grande">Pagarías ' + sol(t) + ' en total: ' + sol(t - E.m) + ' de más.</p><p>Su costo real es de <b>' + (tc > 9999 ? 'más de 9,999%' : pct(tc)) + '</b> al año (TCEA). ' +
      (menos ? 'En esta comparación, ' + (menos === 1 ? 'un banco sale' : menos + ' bancos salen') + ' más barato' + (menos === 1 ? '' : 's') + '.' : 'Es más barata que todos los bancos de esta comparación.') + '</p>';
  }
  function pintaTarjetas() {
    var L = D.tarjetas[E.tipoT].map(function (t) {
      var r = tarjeta(E.m, E.n, t[2], E.exo ? 0 : t[4], t[5], t[6]), z = tarjeta(E.m, E.n, t[3], E.exo ? 0 : t[4], t[5], t[6]);
      r.nombre = t[0]; r.sub = t[1]; r.etq = 'Primera cuota';
      r.detalle = '<dl>' + dato('TEA promedio', pct(t[2], 2)) + dato('Costo real (TCEA)', pct(r.tcea, 1)) + dato('Seguro', r.seguro > .005 ? sol(r.seguro, 2) : 'Sin costo') + dato('Membresía', r.membresia ? sol(r.membresia, 2) : 'Sin costo') + dato('Con su tasa máxima (' + pct(t[3], 2) + ')', sol(z.total)) + '</dl>' + (t[7] ? '<p>' + esc(t[7]) + '</p>' : '');
      return r;
    }).sort(function (x, y) { return x.total - y.total; });
    filas('afTarjetas', L, E.m);
    $('afTarTit').innerHTML = 'Una compra de <b>' + sol(E.m) + '</b> en <b>' + meses(E.n) + '</b> te costaría entre <b>' + sol(L[0].total) + '</b> y <b>' + sol(L[L.length - 1].total) + '</b>';
  }
  function tabla(cab, F) {
    return '<div class="af-tw"><table><thead><tr>' + cab.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + F.map(function (f) { return '<tr>' + f.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function pintaSeguros() {
    $('afDesgTit').textContent = 'Cuánto suma a un préstamo de ' + sol(E.m) + ' a ' + meses(E.n) + ', con la tasa promedio de cada banco.';
    $('afDesg').innerHTML = tabla(['Banco', 'Tarifa', 'Costo en tu préstamo', 'Cómo lo reporta'], D.bancos.filter(function (b) { return E.m >= b.desde && (b.seg || b.segOpc || b.prima); }).map(function (b) {
      var s = b.seg || b.segOpc, r = prestamo(E.m, E.n, teaPromedio(b, E.n).v, s, b.prima);
      return [r.seguro, [esc(b.n), b.prima ? 'Pago único' : s + '% al mes', sol(r.seguro, 2), b.segOpc ? 'Opcional' : 'Incluido']];
    }).sort(function (x, y) { return x[0] - y[0]; }).map(function (x) { return x[1]; }));
    $('afProt').innerHTML = tabla(['Dónde', 'Aseguradora', 'Al mes', 'Retiro forzado en cajero', 'Compras con tarjeta robada', 'Fraude con tu tarjeta de crédito', 'Robo del efectivo retirado'], D.proteccion.slice().sort(function (a, b) { return a[2] - b[2]; }).map(function (p) { return [esc(p[0]), esc(p[1]), sol(p[2], 2)].concat(p.slice(3).map(function (v) { return /^\d/.test(v) ? 'S/\u00a0' + v : v; })); }));
    $('afSoat').innerHTML = tabla(['Aseguradora', 'Desde', 'Hasta'], D.soat[E.soat].slice().sort(function (a, b) { return a[1] - b[1] || a[2] - b[2]; }).map(function (s) { return [esc(s[0]), sol(s[1]), sol(s[2])]; }));
  }
  function pintaAhorro() {
    var m = Math.min(1e7, Math.max(0, parseFloat($('afAhoM').value) || 0)), hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' }), i = m >= 20000 ? 2 : 1;
    $('afAhorro').innerHTML = m < 1000 ? '<p class="af-nota">La SBS compara estos depósitos desde S/ 1,000. Escribe un monto igual o mayor.</p>' : tabla(['Banco', 'Rendimiento anual (TREA)', 'Ganas', 'Retiras', 'Campaña'], D.plazo.slice().sort(function (a, b) { return b[i] - a[i]; }).map(function (p) {
      return [esc(p[0]), pct(p[i], 2), sol(m * p[i] / 100, 2), sol(m * (1 + p[i] / 100), 2), !p[3] ? 'No indica' : p[3] < hoy ? '<span class="af-venc">Venció el ' + fecha(p[3]) + '</span>' : 'Hasta el ' + fecha(p[3])];
    }));
  }
  function pintaCredito() {
    var auto = E.cred === 'auto', m = Math.min(1e7, Math.max(1000, parseFloat($('afCreM').value) || 0)), a = Math.min(30, Math.max(1, Math.round(parseFloat($('afCreA').value) || 1))), n = a * 12;
    filas('afCredito', D.bancos.filter(function (b) { return b[E.cred]; }).map(function (b) {
      var r = prestamo(m, n, b[E.cred], 0); r.nombre = b.n; r.sub = 'TEA ' + pct(b[E.cred], 2); r.detalle = '<p>TEA promedio cobrada en los últimos 30 días útiles. No incluye seguros ni gastos.</p>'; return r;
    }).sort(function (x, y) { return x.total - y.total; }), m);
    $('afCreTit').innerHTML = (auto ? 'Crédito vehicular' : 'Crédito hipotecario') + ' de <b>' + sol(m) + '</b> a <b>' + (a === 1 ? '1 año' : a + ' años') + '</b>, solo intereses';
  }
  function pulsar(sel, v) { document.querySelectorAll(sel).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
  function todo() {
    pulsar('[data-g=m]', E.m); pulsar('[data-g=n]', E.n); pulsar('[data-g=caso]', E.caso); pulsar('[data-g=tipoT]', E.tipoT); pulsar('[data-g=soat]', E.soat); pulsar('[data-g=cred]', E.cred);
    pintaPrestamos(); pintaTarjetas(); pintaSeguros();
  }
  function ver(t, foco) {
    E.tab = t;
    document.querySelectorAll('[role=tab]').forEach(function (b) { var s = b.getAttribute('data-t') === t; b.setAttribute('aria-selected', String(s)); b.tabIndex = s ? 0 : -1; if (s && foco) b.focus(); });
    document.querySelectorAll('[role=tabpanel]').forEach(function (p) { p.hidden = p.id !== 'p-' + t; });
    $('afControl').hidden = t === 'ahorro' || t === 'credito';
    guardar();
  }
  function guardar() { try { history.replaceState(null, '', '#' + E.tab + '&m=' + E.m + '&n=' + E.n + '&c=' + E.caso); } catch (e) { /* sin historial */ } }
  function limita(v, a, b) { return Math.min(b, Math.max(a, v)); }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var g = b.getAttribute('data-g');
    if (b.getAttribute('role') === 'tab') { ver(b.getAttribute('data-t')); return; }
    if (!g) return;
    var v = b.getAttribute('data-v'); E[g] = g === 'm' || g === 'n' ? Number(v) : v;
    if (g === 'm') $('afM').value = v;
    if (g === 'n') $('afN').value = v;
    if (g === 'cred') { $('afCreM').value = v === 'auto' ? 50000 : 300000; $('afCreA').value = v === 'auto' ? 5 : 20; pintaCredito(); }
    todo(); guardar();
  });
  document.querySelector('[role=tablist]').addEventListener('keydown', function (ev) {
    var T = [].slice.call(document.querySelectorAll('[role=tab]')), i = T.indexOf(document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key];
    if (d && i >= 0) { ev.preventDefault(); ver(T[(i + d + T.length) % T.length].getAttribute('data-t'), true); }
  });
  function deCampo(id, k, a, b) {
    $(id).addEventListener('input', function () { var v = parseFloat(this.value); if (v >= a && v <= b) { E[k] = k === 'n' ? Math.round(v) : v; todo(); guardar(); } });
    $(id).addEventListener('change', function () { var v = limita(parseFloat(this.value) || E[k], a, b); E[k] = k === 'n' ? Math.round(v) : v; this.value = E[k]; todo(); guardar(); });
  }
  deCampo('afM', 'm', 500, 100000); deCampo('afN', 'n', 2, 60);
  $('afCuota').addEventListener('input', pintaOferta);
  $('afExo').addEventListener('change', function () { E.exo = this.checked; pintaTarjetas(); });
  $('afAhoM').addEventListener('input', pintaAhorro);
  $('afCreM').addEventListener('input', pintaCredito); $('afCreA').addEventListener('input', pintaCredito);
  $('afComp').addEventListener('click', function () {
    var b = this, u = location.href;
    function ok() { b.textContent = 'Enlace copiado'; setTimeout(function () { b.textContent = 'Compartir esta simulación'; }, 2200); }
    if (navigator.share) navigator.share({ title: document.title, url: u }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, function () { window.prompt('Copia el enlace:', u); });
    else window.prompt('Copia el enlace:', u);
  });

  var h = location.hash.slice(1).split('&'), q = {}; h.forEach(function (x) { var p = x.split('='); if (p.length === 2) q[p[0]] = p[1]; });
  if (q.m >= 500 && q.m <= 100000) E.m = Number(q.m);
  if (q.n >= 2 && q.n <= 60) E.n = Math.round(Number(q.n));
  if (['min', 'prom', 'max'].indexOf(q.c) >= 0) E.caso = q.c;
  $('afM').value = E.m; $('afN').value = E.n;
  $('afCorte').textContent = fecha(D.corte);
  if ((Date.now() - new Date(D.corte + 'T12:00:00-05:00')) / 864e5 > 60) $('afViejo').hidden = false;
  document.querySelectorAll('[data-f]').forEach(function (e) { e.innerHTML = e.getAttribute('data-f').split(' ').map(function (k) { var f = D.fuentes[k]; return '<a href="' + f[1] + '" target="_blank" rel="noopener">' + esc(f[0]) + '</a>'; }).join(' · '); });
  todo(); pintaAhorro(); pintaCredito();
  ver(document.getElementById('p-' + h[0]) ? h[0] : 'prestamos');
})(typeof module !== 'undefined' ? module : window);
