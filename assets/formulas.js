/* formulas.js — botón flotante (izquierda) con las fórmulas contables del curso.
   Cada fórmula trae su propia mini calculadora: escribes los datos y sale el resultado,
   que puedes copiar o pasar a la calculadora (🧮). */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return (Math.round(n * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var num = function (s) { var v = parseFloat(String(s || '').replace(/,/g, '')); return isNaN(v) ? NaN : v; };

  // [grupo, nombre, fórmula, datos, cálculo, nota]
  var F = [
    ['IGV', 'Valor de venta (base)', 'Valor = Precio ÷ 1.18', ['Precio (con IGV)'], function (v) { return v[0] / 1.18; }, 'El precio de venta incluye el IGV; el valor de venta es la base imponible.'],
    ['IGV', 'IGV de la base', 'IGV = Valor × 0.18', ['Valor de venta'], function (v) { return v[0] * 0.18; }, 'Tasa: 16 % de IGV + 2 % de IPM = 18 %.'],
    ['IGV', 'Precio de venta', 'Precio = Valor × 1.18', ['Valor de venta'], function (v) { return v[0] * 1.18; }, 'Lo que paga el cliente: base + IGV.'],
    ['IGV', 'IGV contenido en el precio', 'IGV = Precio × 18 ÷ 118', ['Precio (con IGV)'], function (v) { return v[0] * 18 / 118; }, 'Equivale a Precio − Precio ÷ 1.18.'],
    ['IGV', 'IGV a pagar del mes', 'IGV a pagar = Débito fiscal − Crédito fiscal', ['IGV de ventas (débito)', 'IGV de compras (crédito)'], function (v) { return v[0] - v[1]; }, 'Si sale negativo es saldo a favor y pasa al mes siguiente.'],

    ['Mercaderías', 'Costo de ventas', 'Costo de ventas = Inv. inicial + Compras − Inv. final', ['Inventario inicial', 'Compras', 'Inventario final'], function (v) { return v[0] + v[1] - v[2]; }, 'Es el saldo de la 69.'],
    ['Mercaderías', 'Variación de existencias (61)', 'Variación = Inv. inicial − Inv. final', ['Inventario inicial', 'Inventario final'], function (v) { return v[0] - v[1]; }, 'Positivo: saldo deudor (bajaron las existencias, resta al margen). Negativo: saldo acreedor (subieron, suma).'],
    ['Mercaderías', 'Utilidad bruta', 'Utilidad bruta = Ventas netas − Costo de ventas', ['Ventas netas', 'Costo de ventas'], function (v) { return v[0] - v[1]; }, 'Ventas sin IGV.'],

    ['Elemento 8', 'Margen comercial (80)', 'Margen = Ventas − Compras ± Variación (61)', ['Ventas (70)', 'Compras (60)', 'Variación 61 (deudora +, acreedora −)'], function (v) { return v[0] - v[1] - v[2]; }, 'Saldo acreedor de la 61 suma al margen; saldo deudor resta.'],
    ['Elemento 8', 'Valor agregado (empresa comercial)', 'Valor agregado = Margen comercial − Gastos por servicios (63)', ['Margen comercial (80)', 'Servicios prestados por terceros (63)'], function (v) { return v[0] - v[1]; }, 'En una empresa comercial no hay producción (81): el valor agregado es lo que queda del margen después de pagar los servicios de terceros.'],
    ['Elemento 8', 'Valor agregado con producción (82)', 'Valor agregado = Margen + Producción − Servicios de terceros (63)', ['Margen comercial (80)', 'Producción del ejercicio (81)', 'Servicios de terceros (63)'], function (v) { return v[0] + v[1] - v[2]; }, 'En una empresa comercial la producción (81) es 0.'],
    ['Elemento 8', 'Excedente bruto de explotación (83)', 'EBE = Valor agregado − Personal (62) − Tributos (64)', ['Valor agregado (82)', 'Gastos de personal (62)', 'Tributos (64)'], function (v) { return v[0] - v[1] - v[2]; }, ''],
    ['Elemento 8', 'Resultado de explotación (84)', 'R. explotación = EBE − Otros gastos (65) − Provisiones (68) + Otros ingresos (75)', ['Excedente bruto (83)', 'Otros gastos de gestión (65)', 'Provisiones (68)', 'Otros ingresos de gestión (75)'], function (v) { return v[0] - v[1] - v[2] + v[3]; }, ''],
    ['Elemento 8', 'Resultado antes de impuestos (85)', 'RAI = R. explotación − Gastos financieros (67) + Ingresos financieros (77)', ['Resultado de explotación (84)', 'Gastos financieros (67)', 'Ingresos financieros (77)'], function (v) { return v[0] - v[1] + v[2]; }, ''],
    ['Elemento 8', 'Utilidad neta (89)', 'Utilidad neta = RAI − Impuesto a la renta (88)', ['Resultado antes de impuestos (85)', 'Impuesto a la renta (88)'], function (v) { return v[0] - v[1]; }, 'Pasa a la 59 Resultados acumulados.'],

    ['Impuestos', 'Impuesto a la renta (régimen general)', 'IR = Renta neta × 29.5 %', ['Renta neta imponible'], function (v) { return v[0] * 0.295; }, 'Tercera categoría, régimen general. Asiento: 881 / 40171.'],
    ['Impuestos', 'Pago a cuenta RER', 'Cuota = Ingresos netos del mes × 1.5 %', ['Ingresos netos del mes'], function (v) { return v[0] * 0.015; }, 'Régimen Especial de Renta.'],
    ['Impuestos', 'Retención de cuarta categoría', 'Retención = Recibo por honorarios × 8 %', ['Monto del recibo'], function (v) { return v[0] * 0.08; }, 'Se retiene si el recibo pasa de S/ 1,500. Cuenta 40172.'],

    ['Planilla', 'ESSALUD (aporte del empleador)', 'ESSALUD = Remuneración × 9 %', ['Remuneración'], function (v) { return v[0] * 0.09; }, 'Gasto de la empresa (6271) y deuda (4031).'],
    ['Planilla', 'ONP (descuento al trabajador)', 'ONP = Remuneración × 13 %', ['Remuneración'], function (v) { return v[0] * 0.13; }, 'No es gasto de la empresa: se retiene al trabajador (4032).'],
    ['Planilla', 'Sueldo neto con ONP', 'Neto = Remuneración − 13 %', ['Remuneración'], function (v) { return v[0] * 0.87; }, 'Lo que recibe el trabajador (4111).'],

    ['Patrimonio', 'Reserva legal', 'Reserva = Utilidad neta × 10 % (hasta llegar al 20 % del capital)', ['Utilidad neta', 'Capital social', 'Reserva ya acumulada'], function (v) { return Math.max(0, Math.min(v[0] * 0.1, v[1] * 0.2 - v[2])); }, 'Ley General de Sociedades, art. 229. Asiento: 591 / 5821.'],
    ['Patrimonio', 'Ecuación contable', 'Patrimonio = Activo − Pasivo', ['Activo', 'Pasivo'], function (v) { return v[0] - v[1]; }, 'Activo = Pasivo + Patrimonio.'],

    ['Activo fijo', 'Depreciación anual (línea recta)', 'Depreciación = (Costo − Valor residual) ÷ Vida útil', ['Costo del activo', 'Valor residual', 'Vida útil (años)'], function (v) { return (v[0] - v[1]) / v[2]; }, 'Gasto 68 / depreciación acumulada 39. Mensual: divide entre 12.'],
    ['Activo fijo', 'Depreciación por porcentaje', 'Depreciación = Costo × Tasa', ['Costo del activo', 'Tasa anual (%)'], function (v) { return v[0] * v[1] / 100; }, 'Tasas tributarias máximas: edificios 5 %, equipos de cómputo 25 %, vehículos 20 %, maquinaria 10 %.'],

    ['Financiero', 'Interés simple', 'Interés = Capital × Tasa × Tiempo', ['Capital', 'Tasa por periodo (%)', 'Número de periodos'], function (v) { return v[0] * v[1] / 100 * v[2]; }, 'Gasto financiero (67) o ingreso financiero (77).'],
    ['Financiero', 'Conversión de moneda extranjera', 'Soles = Dólares × Tipo de cambio', ['Monto en US$', 'Tipo de cambio'], function (v) { return v[0] * v[1]; }, 'Compras: TC venta SUNAT. Ventas: TC compra. Diferencia: 676 (pérdida) o 776 (ganancia).'],

    ['IGV', 'Retención del IGV', 'Retención = Importe total × 3 %', ['Importe total de la factura'], function (v) { return v[0] * 0.03; }, 'La aplica el agente de retención designado por la SUNAT cuando la operación supera S/ 700.'],
    ['IGV', 'Percepción del IGV', 'Percepción = Importe total × 2 %', ['Importe total de la venta'], function (v) { return v[0] * 0.02; }, 'Tasa general; hay tasas de 1 % y 0.5 % para casos específicos.'],
    ['IGV', 'Detracción', 'Detracción = Importe total × Tasa', ['Importe total (con IGV)', 'Tasa del bien o servicio (%)'], function (v) { return v[0] * v[1] / 100; }, 'Se deposita en la cuenta del Banco de la Nación del proveedor. La tasa depende del bien o servicio (por ejemplo, 12 % en muchos servicios).'],
    ['IGV', 'Base de una compra con descuento', 'Valor neto = Valor × (1 − Descuento %)', ['Valor de venta', 'Descuento (%)'], function (v) { return v[0] * (1 - v[1] / 100); }, 'El descuento que figura en la factura reduce el costo y la base del IGV.'],

    ['Mercaderías', 'Costo promedio ponderado', 'Costo unitario = (Valor inicial + Valor comprado) ÷ (Unidades iniciales + Unidades compradas)', ['Valor del inventario inicial', 'Unidades iniciales', 'Valor de las compras', 'Unidades compradas'], function (v) { return (v[0] + v[2]) / (v[1] + v[3]); }, 'Método de valuación de existencias permitido por la NIC 2.'],
    ['Mercaderías', 'Costo de adquisición', 'Costo = Precio de compra + Fletes + Seguros + Otros − Descuentos', ['Precio de compra (sin IGV)', 'Fletes y seguros', 'Otros costos vinculados', 'Descuentos'], function (v) { return v[0] + v[1] + v[2] - v[3]; }, 'Los costos vinculados van a la 609 y luego se destinan a la 20.'],
    ['Mercaderías', 'Margen de ganancia sobre el costo', 'Precio = Costo × (1 + Margen %)', ['Costo unitario', 'Margen deseado (%)'], function (v) { return v[0] * (1 + v[1] / 100); }, 'Precio sin IGV; multiplica por 1.18 para el precio al público.'],
    ['Mercaderías', 'Rotación de inventarios (veces)', 'Rotación = Costo de ventas ÷ Inventario promedio', ['Costo de ventas', 'Inventario inicial', 'Inventario final'], function (v) { return v[0] / ((v[1] + v[2]) / 2); }, 'Días de inventario = 360 ÷ rotación.'],

    ['Planilla', 'Gratificación (julio o diciembre)', 'Gratificación = Remuneración + Bonificación 9 %', ['Remuneración computable', 'Meses completos del semestre (1-6)'], function (v) { var m = v[1] || 6; return v[0] * m / 6 * 1.09; }, 'Bonificación extraordinaria del 9 % (lo que sería ESSALUD). Cuenta 6214 / 4114.'],
    ['Planilla', 'CTS semestral', 'CTS = (Remuneración + 1/6 de la gratificación) × Meses ÷ 12', ['Remuneración computable', 'Última gratificación', 'Meses del semestre (1-6)'], function (v) { var m = v[2] || 6; return (v[0] + v[1] / 6) * m / 12; }, 'Se deposita en mayo y noviembre. Cuenta 6291 / 415.'],
    ['Planilla', 'Vacaciones', 'Vacaciones = Remuneración mensual (30 días por año)', ['Remuneración mensual', 'Meses trabajados en el año (1-12)'], function (v) { var m = v[1] || 12; return v[0] * m / 12; }, 'Si no completó el año, se paga en proporción (vacaciones truncas). Cuenta 6215.'],

    ['Impuestos', 'IR régimen MYPE tributario', 'IR = 10 % hasta 15 UIT + 29.5 % sobre el exceso', ['Renta neta', 'Valor de la UIT del año'], function (v) { var t = 15 * v[1]; return Math.min(v[0], t) * 0.10 + Math.max(0, v[0] - t) * 0.295; }, 'Escribe el valor de la UIT del ejercicio.'],
    ['Impuestos', 'Pago a cuenta mensual (general y MYPE)', 'Pago a cuenta = Ingresos netos del mes × 1.5 %', ['Ingresos netos del mes'], function (v) { return v[0] * 0.015; }, 'En el MYPE tributario es 1 % si los ingresos anuales no pasan de 300 UIT.'],

    ['Ratios', 'Liquidez corriente', 'Liquidez = Activo corriente ÷ Pasivo corriente', ['Activo corriente', 'Pasivo corriente'], function (v) { return v[0] / v[1]; }, 'Mayor que 1: puede pagar sus deudas de corto plazo.'],
    ['Ratios', 'Prueba ácida', 'Prueba ácida = (Activo corriente − Inventarios) ÷ Pasivo corriente', ['Activo corriente', 'Inventarios', 'Pasivo corriente'], function (v) { return (v[0] - v[1]) / v[2]; }, 'Liquidez sin contar la mercadería, que tarda en convertirse en dinero.'],
    ['Ratios', 'Capital de trabajo', 'Capital de trabajo = Activo corriente − Pasivo corriente', ['Activo corriente', 'Pasivo corriente'], function (v) { return v[0] - v[1]; }, ''],
    ['Ratios', 'Endeudamiento', 'Endeudamiento = Pasivo total ÷ Activo total × 100', ['Pasivo total', 'Activo total'], function (v) { return v[0] / v[1] * 100; }, 'En %: qué parte del activo se financia con deuda.'],
    ['Ratios', 'Margen neto', 'Margen neto = Utilidad neta ÷ Ventas netas × 100', ['Utilidad neta', 'Ventas netas'], function (v) { return v[0] / v[1] * 100; }, 'En %.'],
    ['Ratios', 'Rentabilidad del patrimonio (ROE)', 'ROE = Utilidad neta ÷ Patrimonio × 100', ['Utilidad neta', 'Patrimonio'], function (v) { return v[0] / v[1] * 100; }, 'En %.'],
    ['Ratios', 'Rentabilidad del activo (ROA)', 'ROA = Utilidad neta ÷ Activo total × 100', ['Utilidad neta', 'Activo total'], function (v) { return v[0] / v[1] * 100; }, 'En %.'],
    ['Ratios', 'Punto de equilibrio (unidades)', 'Unidades = Costos fijos ÷ (Precio − Costo variable unitario)', ['Costos fijos', 'Precio unitario', 'Costo variable unitario'], function (v) { return v[0] / (v[1] - v[2]); }, 'Unidades que hay que vender para no ganar ni perder.'],

    ['Activo fijo', 'Valor neto en libros', 'Valor neto = Costo − Depreciación acumulada', ['Costo del activo', 'Depreciación acumulada (39)'], function (v) { return v[0] - v[1]; }, ''],
    ['Activo fijo', 'Resultado en la venta de un activo', 'Resultado = Precio de venta (sin IGV) − Valor neto en libros', ['Precio de venta (sin IGV)', 'Valor neto en libros'], function (v) { return v[0] - v[1]; }, 'El precio va a la 756 y el costo neto a la 655.'],

    ['Financiero', 'Interés compuesto (monto final)', 'Monto = Capital × (1 + Tasa)^n', ['Capital', 'Tasa por periodo (%)', 'Número de periodos'], function (v) { return v[0] * Math.pow(1 + v[1] / 100, v[2]); }, 'Interés ganado = Monto − Capital.'],
    ['Financiero', 'Tasa efectiva anual desde la mensual', 'TEA = (1 + TEM)^12 − 1', ['Tasa efectiva mensual (%)'], function (v) { return (Math.pow(1 + v[0] / 100, 12) - 1) * 100; }, 'Resultado en %.'],
    ['Financiero', 'Diferencia de cambio', 'Diferencia = Monto US$ × (TC de cierre − TC de registro)', ['Monto en US$', 'TC de registro', 'TC de cierre'], function (v) { return v[0] * (v[2] - v[1]); }, 'En un activo: positivo es ganancia (776) y negativo pérdida (676). En un pasivo, al revés.']
  ];

  (function () { var o = []; F.forEach(function (f) { if (o.indexOf(f[0]) < 0) o.push(f[0]); }); F.sort(function (a, b) { return o.indexOf(a[0]) - o.indexOf(b[0]); }); })();
  var fab = document.createElement('button');
  fab.className = 'fx-fab noprint'; fab.type = 'button'; fab.id = 'fxFab'; fab.title = 'Fórmulas contables'; fab.setAttribute('aria-label', 'Fórmulas contables'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<span aria-hidden="true">ƒx</span>';
  var P = document.createElement('section');
  P.className = 'fx-panel noprint'; P.id = 'fxPanel'; P.hidden = true; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Fórmulas contables');
  var grupos = []; F.forEach(function (f) { if (grupos.indexOf(f[0]) < 0) grupos.push(f[0]); });
  P.innerHTML = '<div class="fx-h"><b>Fórmulas</b><button type="button" class="fx-x" aria-label="Cerrar">×</button></div>' +
    '<input class="fx-q" type="search" placeholder="Buscar: IGV, margen, depreciación…" aria-label="Buscar fórmula">' +
    '<div class="fx-chips">' + ['Todas'].concat(grupos).map(function (g, i) { return '<button type="button" class="fx-chip' + (i ? '' : ' on') + '" data-g="' + esc(g) + '">' + esc(g) + '</button>'; }).join('') + '</div>' +
    '<div class="fx-list">' + F.map(function (f, k) {
      return '<details class="fx-it" data-g="' + esc(f[0]) + '" data-k="' + k + '"><summary><span class="fx-n">' + esc(f[1]) + '</span><code>' + esc(f[2]) + '</code></summary>' +
        '<div class="fx-c">' + f[3].map(function (d, j) { return '<label>' + esc(d) + '<input inputmode="decimal" data-j="' + j + '" autocomplete="off"></label>'; }).join('') +
        '<div class="fx-r"><span>Resultado</span><b>—</b></div>' +
        (f[5] ? '<p class="fx-nota">' + esc(f[5]) + '</p>' : '') +
        '<div class="fx-acc"><button type="button" data-a="copiar">Copiar</button><button type="button" data-a="calc">→ Calculadora</button></div></div></details>';
    }).join('') + '<p class="fx-vacio" hidden>No hay fórmulas con ese texto.</p></div>';
  document.body.appendChild(fab); document.body.appendChild(P);

  var q = P.querySelector('.fx-q'), grupo = 'Todas';
  var chico = function () { return innerWidth < 760; };
  function abrir(si) { if (si && chico()) { var cp = document.getElementById('calcPanel'); if (cp && !cp.hidden) document.getElementById('calcFab').click(); } P.hidden = !si; fab.setAttribute('aria-expanded', String(si)); if (si) q.focus({ preventScroll: true }); }
  fab.onclick = function () { abrir(P.hidden); };
  P.querySelector('.fx-x').onclick = function () { abrir(false); fab.focus(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !P.hidden && P.contains(document.activeElement)) { abrir(false); fab.focus(); } });

  var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); };
  function filtrar() {
    var t = norm(q.value.trim()), n = 0;
    [].forEach.call(P.querySelectorAll('.fx-it'), function (d) {
      var f = F[+d.getAttribute('data-k')], ok = (grupo === 'Todas' || f[0] === grupo) && (!t || norm(f.slice(0, 4).join(' ') + ' ' + f[5]).indexOf(t) >= 0);
      d.hidden = !ok; if (ok) n++;
    });
    P.querySelector('.fx-vacio').hidden = n > 0;
  }
  q.addEventListener('input', filtrar);
  P.querySelector('.fx-chips').addEventListener('click', function (e) {
    var b = e.target.closest('.fx-chip'); if (!b) return; grupo = b.getAttribute('data-g');
    [].forEach.call(P.querySelectorAll('.fx-chip'), function (x) { x.classList.toggle('on', x === b); }); filtrar();
  });

  // unidad del resultado: % si la fórmula multiplica por 100, unidades o veces en algunos ratios, soles en lo demás
  function conUnidad(f, r) {
    if (/× 100|TEA/.test(f[2])) return fmt(r) + ' %';
    if (/Punto de equilibrio/.test(f[1])) return fmt(r) + ' unidades';
    if (/Rotación/.test(f[1])) return fmt(r) + ' veces';
    if (/Liquidez|Prueba ácida/.test(f[1])) return fmt(r);
    return 'S/ ' + fmt(r);
  }
  function resultado(d) {
    var f = F[+d.getAttribute('data-k')], v = [].map.call(d.querySelectorAll('input'), function (i) { return num(i.value); });
    var vacios = v.filter(isNaN).length;
    if (vacios === v.length) return NaN;
    var r = f[4](v.map(function (x) { return isNaN(x) ? 0 : x; }));
    return isFinite(r) ? r : NaN;
  }
  P.addEventListener('input', function (e) {
    var d = e.target.closest('.fx-it'); if (!d) return;
    var r = resultado(d); d.querySelector('.fx-r b').textContent = isNaN(r) ? '—' : conUnidad(F[+d.getAttribute('data-k')], r);
  });
  P.addEventListener('click', function (e) {
    var b = e.target.closest('.fx-acc button'); if (!b) return;
    var d = b.closest('.fx-it'), r = resultado(d); if (isNaN(r)) { d.querySelector('input').focus(); return; }
    var t = String(Math.round(r * 100) / 100);
    if (b.getAttribute('data-a') === 'copiar') {
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Copiado ✓'; setTimeout(function () { b.textContent = 'Copiar'; }, 1200); }, function () { });
      return;
    }
    var cin = document.getElementById('calcIn'), cp = document.getElementById('calcPanel');
    if (cin && cp) { if (chico()) abrir(false); if (cp.hidden) document.getElementById('calcFab').click(); cin.value = t; cin.dispatchEvent(new Event('input', { bubbles: true })); cin.focus(); }
  });
})();
