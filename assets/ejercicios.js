/* ejercicios.js — ejercicios de asientos contables para /contabilidad (PCGE 2019, vigente hasta 2027).
   Un ejercicio tiene «solucion» (un asiento) o «asientos» (varios, cada uno con su solución). Cada solución lista las líneas esperadas: «cuentas» acepta varias opciones (la primera es la recomendada). */
window.EJERCICIOS = [
  {
    id: 'cobro-beta', fecha: '5/10/26', tema: 'Cobranzas', subido: '30/10/26',
    enunciado: 'Se cobra en efectivo la factura N.° E001-00201, pendiente de cobranza, de nuestro cliente empresa BETA SAC por un valor de S/ 5,000.',
    glosa: 'Por el cobro de la fact. E001-00201',
    solucion: [
      { lado: 'debe', cuentas: ['101'], monto: 5000, nota: 'Entra efectivo a la empresa: aumenta Caja (activo), por eso va al debe.' },
      { lado: 'haber', cuentas: ['1212', '121'], monto: 5000, nota: 'La factura ya no se nos debe: disminuye la cuenta por cobrar (activo), por eso va al haber.' }
    ],
    explicacion: 'Cobrar una factura no es un ingreso nuevo (la venta ya se registró antes): solo cambia un activo por otro. Sale la cuenta por cobrar (12) y entra dinero (10).'
  },
  {
    id: 'cobro-maryluna', fecha: '6/10/26', tema: 'Cobranzas', subido: '30/10/26',
    enunciado: 'Se cobra la factura E001-5020 al cliente empresa Maryluna SAC por S/ 1,000 mediante transferencia bancaria.',
    glosa: 'Por el cobro de la fact. E001-5020',
    solucion: [
      { lado: 'debe', cuentas: ['1041', '104'], monto: 1000, nota: 'Transferencia = entra a la cuenta del banco: 1041 Cuentas corrientes operativas.' },
      { lado: 'haber', cuentas: ['1212', '121'], monto: 1000, nota: 'Se cancela la factura por cobrar.' }
    ],
    explicacion: 'Igual que el cobro en efectivo, pero el dinero entra al banco (104) en lugar de a Caja (101). Revisa el monto: el enunciado dice S/ 1,000.'
  },
  {
    id: 'cobro-sanchez', fecha: '7/10/26', tema: 'Cobranzas', subido: '30/10/26',
    enunciado: 'Se cobra la factura E001-01022 a la empresa Sánchez Hnos. por un monto total de S/ 25,000. El 10 % fue pagado en efectivo y el resto mediante transferencia.',
    glosa: 'Por el cobro de la fact. E001-01022',
    solucion: [
      { lado: 'debe', cuentas: ['101'], monto: 2500, nota: '10 % de 25,000 = 2,500 en efectivo.' },
      { lado: 'debe', cuentas: ['1041', '104'], monto: 22500, nota: 'El resto, 22,500, por transferencia al banco.' },
      { lado: 'haber', cuentas: ['1212', '121'], monto: 25000, nota: 'Se cancela la factura completa.' }
    ],
    explicacion: 'Un asiento puede tener varias cuentas en el debe. Lo importante es que la suma del debe (2,500 + 22,500) sea igual a la del haber (25,000).'
  },
  {
    id: 'cobro-letra', fecha: '9/10/26', tema: 'Letras', subido: '30/10/26',
    enunciado: 'Se hace la cobranza de la letra de pago N.° 001-250 por un monto de S/ 7,800 mediante transferencia.',
    glosa: 'Por la cobranza de la letra 001-250',
    solucion: [
      { lado: 'debe', cuentas: ['1041', '104'], monto: 7800, nota: 'Entra el dinero al banco.' },
      { lado: 'haber', cuentas: ['1232', '1233', '123'], monto: 7800, nota: 'La letra ya fue cobrada: sale de Letras por cobrar (1232 si estaba en cartera, 1233 si estaba en cobranza en el banco).' }
    ],
    explicacion: 'Ojo con el lado: al cobrar la letra, la cuenta 123 Letras por cobrar DISMINUYE, así que va al HABER, no al debe. Al debe va lo que aumenta: el banco.'
  },
  {
    id: 'cobro-prestamo', fecha: '10/10/26', tema: 'Personal', subido: '30/10/26',
    enunciado: 'Se hace el cobro en efectivo de un préstamo a nuestro trabajador José Sánchez por S/ 1,500.',
    glosa: 'Por el cobro del préstamo al trabajador José Sánchez',
    solucion: [
      { lado: 'debe', cuentas: ['101'], monto: 1500, nota: 'Entra efectivo a Caja.' },
      { lado: 'haber', cuentas: ['1411', '141'], monto: 1500, nota: 'Se cancela lo que nos debía el trabajador: 1411 Préstamos (al personal).' }
    ],
    explicacion: 'Lo que nos deben los trabajadores no va en la 12 (clientes), sino en la 14: Cuentas por cobrar al personal. 1411 es Préstamos.'
  },
  {
    id: 'venta-delta', fecha: '12/10/26', tema: 'Ventas con IGV', subido: '30/10/26',
    enunciado: 'Se vende mercadería al crédito a la empresa Delta SAC por S/ 1,180 (IGV incluido), factura E001-00310.',
    glosa: 'Por la venta según fact. E001-00310',
    solucion: [
      { lado: 'debe', cuentas: ['1212', '121'], monto: 1180, nota: 'El cliente nos debe el total, IGV incluido.' },
      { lado: 'haber', cuentas: ['40111', '4011', '401'], monto: 180, nota: 'IGV = 1,180 − 1,000 = 180: deuda con la Sunat (pasivo).' },
      { lado: 'haber', cuentas: ['7012', '701'], monto: 1000, nota: 'Valor de venta sin IGV: 1,180 ÷ 1.18 = 1,000 (7012 Mercaderías – venta local).' }
    ],
    explicacion: 'Es el caso del video de la clase 4: de los S/ 1,180, solo S/ 1,000 son venta; los S/ 180 son IGV que se le debe a la Sunat.'
  },
  {
    id: 'compra-proveedores', fecha: '13/10/26', tema: 'Compras con IGV', subido: '30/10/26',
    enunciado: 'Se compra mercadería al crédito a Proveedores Unidos SAC por S/ 2,360 (IGV incluido), factura F001-00045.',
    glosa: 'Por la compra según fact. F001-00045',
    solucion: [
      { lado: 'debe', cuentas: ['6011', '601'], monto: 2000, nota: 'Valor de compra sin IGV: 2,360 ÷ 1.18 = 2,000.' },
      { lado: 'debe', cuentas: ['40111', '4011', '401'], monto: 360, nota: 'IGV de la compra = crédito fiscal (se resta del IGV de las ventas).' },
      { lado: 'haber', cuentas: ['4212', '421'], monto: 2360, nota: 'Le debemos el total al proveedor (pasivo corriente).' }
    ],
    explicacion: 'Espejo de la venta: aquí el IGV va al DEBE de la 40 porque es crédito fiscal. Luego se hace el asiento de destino (20 Mercaderías contra 61 Variación de inventarios).'
  },
  {
    id: 'pago-proveedores', fecha: '15/10/26', tema: 'Pagos', subido: '30/10/26',
    enunciado: 'Se paga por transferencia la factura F001-00045 a Proveedores Unidos SAC por S/ 2,360.',
    glosa: 'Por el pago de la fact. F001-00045',
    solucion: [
      { lado: 'debe', cuentas: ['4212', '421'], monto: 2360, nota: 'Se cancela la deuda con el proveedor: el pasivo disminuye, va al debe.' },
      { lado: 'haber', cuentas: ['1041', '104'], monto: 2360, nota: 'Sale dinero del banco: el activo disminuye, va al haber.' }
    ],
    explicacion: 'Regla práctica: el activo aumenta por el debe y disminuye por el haber; el pasivo, al revés.'
  },

  /* ---- Ejercicios de varios asientos: cada uno es un libro diario propio (Formato 5.1) ---- */
  {
    id: 'constitucion-gretsa', fecha: '20/05/26', tema: 'Patrimonio: constitución', subido: '17/11/26',
    empresa: 'Comercial Gretsa SAC', ruc: '20406489095', periodo: 'Mayo 2026',
    enunciado: 'El 20/05/26 Comercial Gretsa SAC (RUC 20406489095) se constituye con los siguientes aportes, según partida registral N.° 74342443: Socio A, S/ 80,000 depositados en banco (80,000 acciones de S/ 1.00); Socio B, S/ 20,000 depositados en banco (20,000 acciones de S/ 1.00). Capital: S/ 100,000. Elabora en el Libro Diario (Formato 5.1) los asientos de la suscripción de capital, la cancelación de aportes y la formalización en Registros Públicos.',
    explicacion: 'Constitución en tres pasos: suscripción (14 / 52), cancelación del aporte (10 / 14) y formalización (52 / 50). Al final, la 1421 y la 5221 quedan en cero: solo quedan S/ 100,000 en el banco y S/ 100,000 de capital social.',
    asientos: [
      {
        titulo: 'Suscripción', doc: 'Minuta de constitución', glosa: 'Por la suscripción de 100,000 acciones de S/ 1.00 c/u',
        solucion: [
          { lado: 'debe', cuentas: ['1421', '142'], monto: 80000, detalle: 'Suscripciones por cobrar – Socio A', nota: 'Los socios se comprometen a aportar: nace una cuenta por cobrar a cargo de ellos (activo, al debe). Puedes poner una línea por socio o una sola por S/ 100,000.' },
          { lado: 'debe', cuentas: ['1421', '142'], monto: 20000, detalle: 'Suscripciones por cobrar – Socio B', nota: '' },
          { lado: 'haber', cuentas: ['5221', '522'], monto: 100000, nota: 'El capital aún no está inscrito: va a 5221 Aportes (capitalizaciones en trámite), que es transitoria.' }
        ],
        explicacion: 'Suscribir es comprometerse a aportar. Todavía no entra dinero: la empresa registra lo que los socios le deben (1421) y el capital en trámite (5221).'
      },
      {
        titulo: 'Cancelación de aportes', doc: 'Voucher de depósito', glosa: 'Por el depósito en banco de los aportes suscritos',
        solucion: [
          { lado: 'debe', cuentas: ['1041', '104'], monto: 100000, nota: 'Los socios depositan el dinero en la cuenta corriente de la empresa.' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 80000, detalle: 'Suscripciones por cobrar – Socio A', nota: 'Se cancela lo que debían los socios: la cuenta por cobrar disminuye (haber).' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 20000, detalle: 'Suscripciones por cobrar – Socio B', nota: '' }
        ],
        explicacion: 'Un activo se cambia por otro: sale la cuenta por cobrar a los socios (14) y entra el dinero al banco (10).'
      },
      {
        titulo: 'Formalización en Registros Públicos', doc: 'Partida registral N.° 74342443', glosa: 'Por la inscripción del capital social, partida registral N.° 74342443',
        solucion: [
          { lado: 'debe', cuentas: ['5221', '522'], monto: 100000, nota: 'Se cierra la cuenta transitoria de capital en trámite.' },
          { lado: 'haber', cuentas: ['5011', '501'], monto: 100000, nota: 'Con la inscripción, el aporte ya es capital social definitivo: 5011 Acciones, porque es una SAC.' }
        ],
        explicacion: 'Inscrita la sociedad, el aporte pasa de «en trámite» (52) a capital social (50).'
      }
    ]
  },
  {
    id: 'constitucion-ferremax', fecha: '25/05/26', tema: 'Patrimonio: constitución', subido: '17/11/26',
    empresa: 'Comercial Ferremax SAC', ruc: '20607894531', periodo: 'Mayo 2026',
    enunciado: 'Rubro: venta al por menor de materiales de construcción y artículos de ferretería. El 25/05/2026 se constituye Comercial Ferremax SAC (RUC 20607894531). Según la minuta de constitución, los socios aportan, depositados en la cuenta bancaria de la empresa: Socio A, S/ 60,000 (60,000 acciones de S/ 1.00); Socio B, S/ 30,000 (30,000 acciones); Socio C, S/ 10,000 (10,000 acciones). Capital social: S/ 100,000. La constitución queda formalizada e inscrita en los Registros Públicos, según partida registral N.° 75483921. Registra los asientos en el Libro Diario.',
    explicacion: 'Mismo esquema de tres asientos (14 / 52 → 10 / 14 → 52 / 50), ahora con tres socios. Si detallas por socio, la suma de las líneas de la 1421 debe dar S/ 100,000.',
    asientos: [
      {
        titulo: 'Suscripción', doc: 'Minuta de constitución', glosa: 'Por la suscripción de 100,000 acciones de S/ 1.00 c/u, según minuta de constitución',
        solucion: [
          { lado: 'debe', cuentas: ['1421', '142'], monto: 60000, detalle: 'Suscripciones por cobrar – Socio A', nota: 'Lo que cada socio se compromete a aportar es una cuenta por cobrar (activo, al debe). Una línea por socio o una sola por S/ 100,000.' },
          { lado: 'debe', cuentas: ['1421', '142'], monto: 30000, detalle: 'Suscripciones por cobrar – Socio B', nota: '' },
          { lado: 'debe', cuentas: ['1421', '142'], monto: 10000, detalle: 'Suscripciones por cobrar – Socio C', nota: '' },
          { lado: 'haber', cuentas: ['5221', '522'], monto: 100000, nota: 'Capital aún no inscrito: 5221 Aportes (capitalizaciones en trámite).' }
        ],
        explicacion: 'La minuta formaliza el compromiso de los tres socios. Todavía no hay capital inscrito, por eso se usa la 52.'
      },
      {
        titulo: 'Cancelación de aportes', doc: 'Voucher de depósito', glosa: 'Por el depósito en la cuenta bancaria de los aportes de los socios',
        solucion: [
          { lado: 'debe', cuentas: ['1041', '104'], monto: 100000, nota: 'El dinero entra a la cuenta corriente de la empresa.' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 60000, detalle: 'Suscripciones por cobrar – Socio A', nota: 'Los socios cumplen su aporte: se cancela la cuenta por cobrar (haber).' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 30000, detalle: 'Suscripciones por cobrar – Socio B', nota: '' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 10000, detalle: 'Suscripciones por cobrar – Socio C', nota: '' }
        ],
        explicacion: 'Sale la cuenta por cobrar a los socios (14) y entra el dinero al banco (10). El activo total no cambia.'
      },
      {
        titulo: 'Formalización en Registros Públicos', doc: 'Partida registral N.° 75483921', glosa: 'Por la inscripción del capital social, partida registral N.° 75483921',
        solucion: [
          { lado: 'debe', cuentas: ['5221', '522'], monto: 100000, nota: 'Se cierra la cuenta transitoria.' },
          { lado: 'haber', cuentas: ['5011', '501'], monto: 100000, nota: 'Inscrita la SAC, el aporte es capital social: 5011 Acciones.' }
        ],
        explicacion: 'Con la partida registral, la 52 se traslada a la 50 Capital.'
      }
    ]
  },
  {
    id: 'constitucion-el-constructor', fecha: '02/06/26', tema: 'Patrimonio: constitución', subido: '17/11/26',
    empresa: 'Distribuidora El Constructor SAC', ruc: '20608975321', periodo: 'Junio 2026',
    enunciado: 'El 02/06/2026 se constituye Distribuidora El Constructor SAC (RUC 20608975321). Capital social: S/ 180,000, en acciones de S/ 1.00. Socio A suscribe 80,000 acciones y aportará S/ 80,000 en efectivo por depósito bancario; Socio B suscribe 60,000 acciones y entregará equipos de cómputo y mobiliario por S/ 60,000; Socio C suscribe 40,000 acciones y aportará S/ 40,000 en efectivo por depósito bancario. Operaciones: (1) 02/06 se registra la suscripción del capital, según la minuta; (2) 03/06 el socio A deposita S/ 80,000 en la cuenta corriente; (3) 04/06 el socio B entrega equipos de cómputo por S/ 35,000 y muebles y enseres por S/ 25,000; (4) 05/06 el socio C deposita solo S/ 25,000 y queda pendiente el saldo de su aporte; (5) 10/06 se formaliza la constitución en Registros Públicos, partida registral N.° 76543219.',
    explicacion: 'Lo nuevo aquí: un aporte en bienes (los bienes entran a la 33, no a la 10) y un aporte incompleto. El socio C todavía debe S/ 15,000: ese saldo queda en la 1421 como cuenta por cobrar. Se inscribe el capital suscrito completo, S/ 180,000.',
    asientos: [
      {
        titulo: 'Suscripción', doc: 'Minuta de constitución', fecha: '02/06/26', glosa: 'Por la suscripción de 180,000 acciones de S/ 1.00 c/u, según minuta de constitución',
        solucion: [
          { lado: 'debe', cuentas: ['1421', '142'], monto: 80000, detalle: 'Suscripciones por cobrar – Socio A', nota: 'Lo que cada socio se compromete a aportar es una cuenta por cobrar, sea en dinero o en bienes. Una línea por socio o una sola por S/ 180,000.' },
          { lado: 'debe', cuentas: ['1421', '142'], monto: 60000, detalle: 'Suscripciones por cobrar – Socio B', nota: '' },
          { lado: 'debe', cuentas: ['1421', '142'], monto: 40000, detalle: 'Suscripciones por cobrar – Socio C', nota: '' },
          { lado: 'haber', cuentas: ['5221', '522'], monto: 180000, nota: 'Capital aún no inscrito: 5221 Aportes (capitalizaciones en trámite).' }
        ],
        explicacion: 'Se suscribe todo el capital (S/ 180,000), aunque luego no todo se pague el mismo día.'
      },
      {
        titulo: 'Aporte del socio A', doc: 'Voucher de depósito', fecha: '03/06/26', glosa: 'Por el depósito del aporte del socio A',
        solucion: [
          { lado: 'debe', cuentas: ['1041', '104'], monto: 80000, nota: 'El dinero entra a la cuenta corriente de la empresa.' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 80000, detalle: 'Suscripciones por cobrar – Socio A', nota: 'El socio A cancela todo lo que suscribió.' }
        ],
        explicacion: 'Igual que en los ejercicios anteriores: sale la 14 y entra la 10.'
      },
      {
        titulo: 'Aporte en bienes del socio B', doc: 'Acta de entrega de bienes', fecha: '04/06/26', glosa: 'Por la entrega de equipos de cómputo y muebles como aporte del socio B',
        solucion: [
          { lado: 'debe', cuentas: ['33611', '3361', '336'], monto: 35000, nota: 'Los equipos de cómputo son activo fijo: 3361 Equipo para procesamiento de información (33611 Costo).' },
          { lado: 'debe', cuentas: ['33511', '3351', '335'], monto: 25000, nota: 'Los muebles y enseres: 3351 Muebles (33511 Costo).' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 60000, detalle: 'Suscripciones por cobrar – Socio B', nota: 'El socio B cancela su aporte con bienes en lugar de dinero.' }
        ],
        explicacion: 'Un aporte no dinerario: en vez de la 10, entran a la 33 los bienes que entrega el socio, por el valor acordado (35,000 + 25,000 = 60,000).'
      },
      {
        titulo: 'Aporte parcial del socio C', doc: 'Voucher de depósito', fecha: '05/06/26', glosa: 'Por el depósito parcial del aporte del socio C',
        solucion: [
          { lado: 'debe', cuentas: ['1041', '104'], monto: 25000, nota: 'Solo entran S/ 25,000 al banco.' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 25000, detalle: 'Suscripciones por cobrar – Socio C', nota: 'Se cancela solo lo que pagó. Los S/ 15,000 que faltan siguen en la 1421.' }
        ],
        explicacion: 'Ojo: el asiento es por lo que realmente se deposita (25,000), no por los 40,000 suscritos. El saldo pendiente (15,000) queda como cuenta por cobrar al socio C.'
      },
      {
        titulo: 'Formalización en Registros Públicos', doc: 'Partida registral N.° 76543219', fecha: '10/06/26', glosa: 'Por la inscripción del capital social, partida registral N.° 76543219',
        solucion: [
          { lado: 'debe', cuentas: ['5221', '522'], monto: 180000, nota: 'Se cierra toda la cuenta transitoria.' },
          { lado: 'haber', cuentas: ['5011', '501'], monto: 180000, nota: 'Se inscribe el capital suscrito completo: 5011 Acciones.' }
        ],
        explicacion: 'Se inscribe el capital suscrito (180,000), aunque el socio C aún deba 15,000: esa deuda sigue en la 1421 hasta que pague.'
      }
    ]
  },
  {
    id: 'elemento5-pacifico', fecha: '02/01/26', tema: 'Patrimonio: Elemento 5', subido: '20/11/26',
    empresa: 'Inversiones del Pacífico SAC', periodo: 'Ejercicio 2026',
    enunciado: 'Inversiones del Pacífico SAC (comercialización de equipos de cómputo) registra las operaciones del patrimonio neto del ejercicio 2026 con el Elemento 5 del PCGE. (1) 02/01/26: se constituye con capital de S/ 150,000 en acciones; accionista A aporta S/ 70,000 y B S/ 50,000 depositados en cuenta corriente, y C S/ 30,000 en equipos de cómputo; el capital queda íntegramente suscrito y pagado. (2) 15/02/26: la junta acuerda aumentar el capital en S/ 60,000 con aportes dinerarios, que se depositan en el banco; el aumento queda inscrito. (3) 10/03/26: nueva emisión de acciones de valor nominal S/ 40,000; los nuevos accionistas pagan S/ 50,000; la diferencia es prima de emisión. (4) 20/04/26: se capitalizan S/ 20,000 de resultados acumulados de ejercicios anteriores; la capitalización queda formalizada. (5) Al cierre, la utilidad neta es S/ 80,000 y la junta destina el 10 % a la reserva legal (aún no se alcanza el límite de la LGS). (6) La junta acuerda distribuir dividendos por S/ 25,000 con cargo a resultados acumulados. (7) Revaluación voluntaria de un inmueble: mayor valor de S/ 35,000 sustentado en una tasación. (8) Los resultados acumulados al inicio son S/ 45,000: determina su saldo final.',
    explicacion: 'Operación 8, saldo final de resultados acumulados (5911): inicial 45,000 − capitalización 20,000 + utilidad 80,000 − reserva legal 8,000 − dividendos 25,000 = S/ 72,000. Capital social final: 150,000 + 60,000 + 40,000 + 20,000 = S/ 270,000.',
    asientos: [
      {
        titulo: 'Op. 1 · Suscripción', doc: 'Minuta de constitución', fecha: '02/01/26', glosa: 'Por la suscripción del capital social de S/ 150,000',
        solucion: [
          { lado: 'debe', cuentas: ['1421', '142'], monto: 70000, detalle: 'Suscripciones por cobrar – Accionista A', nota: 'Cada accionista se compromete a aportar: cuenta por cobrar (activo, al debe). Una línea por accionista o una sola por S/ 150,000.' },
          { lado: 'debe', cuentas: ['1421', '142'], monto: 50000, detalle: 'Suscripciones por cobrar – Accionista B', nota: '' },
          { lado: 'debe', cuentas: ['1421', '142'], monto: 30000, detalle: 'Suscripciones por cobrar – Accionista C', nota: '' },
          { lado: 'haber', cuentas: ['5221', '522'], monto: 150000, nota: 'Capital aún no inscrito: 5221 Aportes (capitalizaciones en trámite).' }
        ],
        explicacion: 'Suscribir es comprometerse a aportar: nace la 1421 y el capital queda en trámite (5221).'
      },
      {
        titulo: 'Op. 1 · Pago de los aportes', doc: 'Voucher de depósito / acta de entrega', fecha: '02/01/26', glosa: 'Por el pago de los aportes: depósitos en cuenta corriente y entrega de equipos de cómputo',
        solucion: [
          { lado: 'debe', cuentas: ['1041', '104'], monto: 120000, nota: 'Los accionistas A y B depositan S/ 70,000 + S/ 50,000.' },
          { lado: 'debe', cuentas: ['33611', '3361', '336'], monto: 30000, detalle: 'Equipo para procesamiento de información – Costo', nota: 'El accionista C aporta equipos de cómputo: activo fijo (33).' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 70000, detalle: 'Suscripciones por cobrar – Accionista A', nota: 'Se cancela todo lo suscrito: el capital queda íntegramente pagado.' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 50000, detalle: 'Suscripciones por cobrar – Accionista B', nota: '' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 30000, detalle: 'Suscripciones por cobrar – Accionista C', nota: '' }
        ],
        explicacion: 'El dinero entra a la 10 y los equipos a la 33; la 1421 queda en cero.'
      },
      {
        titulo: 'Op. 1 · Formalización', doc: 'Partida registral', fecha: '02/01/26', glosa: 'Por la inscripción del capital social en Registros Públicos',
        solucion: [
          { lado: 'debe', cuentas: ['5221', '522'], monto: 150000, nota: 'Se cierra la cuenta transitoria.' },
          { lado: 'haber', cuentas: ['5011', '501'], monto: 150000, nota: 'Inscrita la sociedad, el aporte es capital social: 5011 Acciones.' }
        ],
        explicacion: 'De capital en trámite (52) a capital social (50).'
      },
      {
        titulo: 'Op. 2 · Acuerdo de aumento', doc: 'Acta de junta general', fecha: '15/02/26', glosa: 'Por el acuerdo de aumento de capital con nuevos aportes dinerarios',
        solucion: [
          { lado: 'debe', cuentas: ['1421', '142'], monto: 60000, nota: 'Los accionistas se comprometen a aportar S/ 60,000.' },
          { lado: 'haber', cuentas: ['5221', '522'], monto: 60000, nota: 'El aumento está en trámite hasta inscribirse.' }
        ],
        explicacion: 'Un aumento de capital sigue el mismo camino que la constitución: 14 / 52 → 10 / 14 → 52 / 50.'
      },
      {
        titulo: 'Op. 2 · Depósito de los aportes', doc: 'Voucher de depósito', fecha: '15/02/26', glosa: 'Por el depósito de los aportes del aumento de capital',
        solucion: [
          { lado: 'debe', cuentas: ['1041', '104'], monto: 60000, nota: 'Entra el dinero al banco.' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 60000, nota: 'Se cancela lo comprometido.' }
        ],
        explicacion: 'Un activo se cambia por otro: sale la 14 y entra la 10.'
      },
      {
        titulo: 'Op. 2 · Inscripción del aumento', doc: 'Partida registral', fecha: '15/02/26', glosa: 'Por la inscripción del aumento de capital',
        solucion: [
          { lado: 'debe', cuentas: ['5221', '522'], monto: 60000, nota: 'Se cierra la cuenta transitoria.' },
          { lado: 'haber', cuentas: ['5011', '501'], monto: 60000, nota: 'El capital social sube de S/ 150,000 a S/ 210,000.' }
        ],
        explicacion: 'Inscrito el aumento, pasa de la 52 a la 50.'
      },
      {
        titulo: 'Op. 3 · Suscripción con prima', doc: 'Acta de junta general', fecha: '10/03/26', glosa: 'Por la emisión de acciones de valor nominal S/ 40,000 colocadas a S/ 50,000',
        solucion: [
          { lado: 'debe', cuentas: ['1421', '142'], monto: 50000, nota: 'Los nuevos accionistas se comprometen a pagar el precio total: S/ 50,000.' },
          { lado: 'haber', cuentas: ['5221', '522'], monto: 40000, nota: 'Al capital solo va el valor nominal de las acciones: S/ 40,000.' },
          { lado: 'haber', cuentas: ['521'], monto: 10000, detalle: 'Primas (descuento) de acciones – Prima de emisión', nota: 'Lo pagado por encima del nominal (50,000 − 40,000) es prima de emisión: va a la 521, no al capital.' }
        ],
        explicacion: 'La prima de emisión es patrimonio, pero no capital: se separa en la 521.'
      },
      {
        titulo: 'Op. 3 · Pago de las acciones', doc: 'Voucher de depósito', fecha: '10/03/26', glosa: 'Por el pago de las nuevas acciones',
        solucion: [
          { lado: 'debe', cuentas: ['1041', '104'], monto: 50000, nota: 'Entra al banco todo lo pagado.' },
          { lado: 'haber', cuentas: ['1421', '142'], monto: 50000, nota: 'Se cancela lo suscrito.' }
        ],
        explicacion: 'Sale la 14 y entra la 10 por el precio pagado.'
      },
      {
        titulo: 'Op. 3 · Inscripción de la emisión', doc: 'Partida registral', fecha: '10/03/26', glosa: 'Por la inscripción de la nueva emisión de acciones',
        solucion: [
          { lado: 'debe', cuentas: ['5221', '522'], monto: 40000, nota: 'Se cierra la cuenta transitoria.' },
          { lado: 'haber', cuentas: ['5011', '501'], monto: 40000, nota: 'El capital sube a S/ 250,000; la prima queda en la 521.' }
        ],
        explicacion: 'Solo el valor nominal pasa a la 50.'
      },
      {
        titulo: 'Op. 4 · Acuerdo de capitalización', doc: 'Acta de junta general', fecha: '20/04/26', glosa: 'Por el acuerdo de capitalizar resultados acumulados',
        solucion: [
          { lado: 'debe', cuentas: ['5911', '591'], monto: 20000, nota: 'Disminuyen las utilidades acumuladas que se capitalizan.' },
          { lado: 'haber', cuentas: ['5224', '522'], monto: 20000, nota: 'Mientras se formaliza, va a 5224 Utilidades (capitalizaciones en trámite).' }
        ],
        explicacion: 'Capitalizar utilidades no trae dinero nuevo: solo cambia el nombre dentro del patrimonio.'
      },
      {
        titulo: 'Op. 4 · Formalización de la capitalización', doc: 'Partida registral', fecha: '20/04/26', glosa: 'Por la formalización de la capitalización de resultados',
        solucion: [
          { lado: 'debe', cuentas: ['5224', '522'], monto: 20000, nota: 'Se cierra la cuenta transitoria.' },
          { lado: 'haber', cuentas: ['5011', '501'], monto: 20000, nota: 'El capital sube a S/ 270,000.' }
        ],
        explicacion: 'De la 52 a la 50, como cualquier aumento de capital.'
      },
      {
        titulo: 'Op. 5 · Utilidad del ejercicio', doc: 'Estado de resultados', fecha: '31/12/26', glosa: 'Por el traslado de la utilidad neta del ejercicio 2026',
        solucion: [
          { lado: 'debe', cuentas: ['891', '89'], monto: 80000, nota: 'Se cierra la cuenta de resultado del ejercicio.' },
          { lado: 'haber', cuentas: ['5911', '591'], monto: 80000, nota: 'La utilidad pasa a resultados acumulados.' }
        ],
        explicacion: 'Antes de repartir o reservar, la utilidad del ejercicio se traslada de la 89 a la 59.'
      },
      {
        titulo: 'Op. 5 · Reserva legal', doc: 'Acta de junta general', fecha: '31/12/26', glosa: 'Por la reserva legal: 10 % de la utilidad de S/ 80,000',
        solucion: [
          { lado: 'debe', cuentas: ['5911', '591'], monto: 8000, nota: '10 % × 80,000 = 8,000 sale de las utilidades acumuladas.' },
          { lado: 'haber', cuentas: ['582', '58'], monto: 8000, nota: 'Va a 582 Reserva legal (art. 229 de la LGS: 10 % hasta llegar a la quinta parte del capital).' }
        ],
        explicacion: 'La reserva legal no es un gasto: es una parte de la utilidad que la ley obliga a guardar en el patrimonio.'
      },
      {
        titulo: 'Op. 6 · Dividendos', doc: 'Acta de junta general', fecha: '31/12/26', glosa: 'Por el acuerdo de distribución de dividendos',
        solucion: [
          { lado: 'debe', cuentas: ['5911', '591'], monto: 25000, nota: 'Disminuyen las utilidades acumuladas.' },
          { lado: 'haber', cuentas: ['4412', '441'], monto: 25000, nota: 'Nace la deuda con los accionistas: 4412 Dividendos por pagar (pasivo).' }
        ],
        explicacion: 'Acordar dividendos no es pagarlos: primero nace una cuenta por pagar (44); cuando se paga, 4412 / 10.'
      },
      {
        titulo: 'Op. 7 · Excedente de revaluación', doc: 'Informe de tasación', fecha: '31/12/26', glosa: 'Por la revaluación voluntaria del inmueble según tasación',
        solucion: [
          { lado: 'debe', cuentas: ['33212', '3321', '332'], monto: 35000, detalle: 'Edificaciones – Revaluación', nota: 'Sube el valor del inmueble: 33212 Revaluación.' },
          { lado: 'haber', cuentas: ['5712', '571'], monto: 35000, detalle: 'Excedente de revaluación – Propiedad, planta y equipo', nota: 'El mayor valor no es ingreso: va al patrimonio como excedente de revaluación.' }
        ],
        explicacion: 'La revaluación aumenta el activo y el patrimonio, sin pasar por resultados.'
      }
    ]
  },
  {
    id: 'compras-agosto', fecha: '08/08/26', tema: 'Compras con IGV', subido: '24/11/26',
    empresa: 'Caso práctico de compras', periodo: 'Agosto 2026',
    enunciado: '(1) 08/08: se compran mercaderías a Edelmisa SAC (RUC 20577776877), F. 001-0180, por un precio de S/ 18,000; se cancela el 55 % en efectivo y el resto por transferencia. (2) 18/08: se compran mercaderías a Montalván y Hermanos SAC (RUC 20664176864), F. 001-0280, por S/ 85,000 más IGV; se cancela el 30 % al contado y el resto por transferencia. (3) 21/08: se compran mercaderías por S/ 24,500 más IGV a Romero SAC (RUC 20300152555), F. 001-01220; se cancela por transferencia. (4) 23/08: se compra a La Ayacuchana SRL (RUC 20513123890), F. 001-00161: producto A, 1,500 unidades a un precio de S/ 15 c/u; producto B, 1,800 unidades a un valor de S/ 20 c/u; producto C, 1,300 unidades a un precio de S/ 18 c/u; se cancela el 15 % al contado y el resto por transferencia. (5) 25/08: se provisiona el recibo de agua N.° 01-2335473 de Sedapal SA (RUC 20111224422) por el precio de S/ 950; se cancela por transferencia.',
    explicacion: 'Cada compra lleva tres asientos: compra (60 + 40111 / 4212), ingreso al almacén (20 / 61) y pago (4212 / 10). Clave: «precio» incluye IGV (se divide entre 1.18) y «valor» o «más IGV» no lo incluye (se multiplica por 0.18).',
    asientos: [
      {
        titulo: 'Op. 1 · Compra', doc: 'Factura 001-0180', fecha: '08/08/26', glosa: 'Por la compra de mercaderías a Edelmisa SAC, F. 001-0180',
        solucion: [
          { lado: 'debe', cuentas: ['6011', '601'], monto: 15254.24, nota: '«Precio» incluye IGV: valor = 18,000 ÷ 1.18 = 15,254.24.' },
          { lado: 'debe', cuentas: ['40111', '4011'], monto: 2745.76, nota: 'IGV de la compra: crédito fiscal (18 %).' },
          { lado: 'haber', cuentas: ['4212', '421'], monto: 18000, nota: 'Nace la deuda con el proveedor por el total de la factura.' }
        ],
        explicacion: 'Toda compra con factura: 60 (valor) + 40111 (IGV) contra 4212 (total).'
      },
      {
        titulo: 'Op. 1 · Ingreso al almacén', doc: 'Factura 001-0180', fecha: '08/08/26', glosa: 'Por el ingreso de las mercaderías al almacén',
        solucion: [
          { lado: 'debe', cuentas: ['20111', '2011'], monto: 15254.24, nota: 'La mercadería entra al almacén por su costo (sin IGV).' },
          { lado: 'haber', cuentas: ['6111', '611'], monto: 15254.24, nota: 'Asiento de destino de la compra: 20 contra 61.' }
        ],
        explicacion: 'La 60 es una cuenta de gestión: su destino es la 20, y la 61 la equilibra.'
      },
      {
        titulo: 'Op. 1 · Pago', doc: 'Factura 001-0180', fecha: '08/08/26', glosa: 'Por el pago de la F. 001-0180: 55 % en efectivo y el resto por transferencia',
        solucion: [
          { lado: 'debe', cuentas: ['4212', '421'], monto: 18000, nota: 'Se cancela la deuda con el proveedor.' },
          { lado: 'haber', cuentas: ['101', '10'], monto: 9900, nota: '55 % × 18,000 = 9,900 en efectivo.' },
          { lado: 'haber', cuentas: ['1041', '104'], monto: 8100, nota: 'El resto sale por transferencia de la cuenta corriente.' }
        ],
        explicacion: 'El pago no toca el IGV ni la mercadería: solo cancela la 4212.'
      },
      {
        titulo: 'Op. 2 · Compra', doc: 'Factura 001-0280', fecha: '18/08/26', glosa: 'Por la compra de mercaderías a Montalván y Hermanos SAC, F. 001-0280',
        solucion: [
          { lado: 'debe', cuentas: ['6011', '601'], monto: 85000, nota: '85,000 «más IGV»: ese es el valor; IGV = 15,300.' },
          { lado: 'debe', cuentas: ['40111', '4011'], monto: 15300, nota: 'IGV de la compra: crédito fiscal (18 %).' },
          { lado: 'haber', cuentas: ['4212', '421'], monto: 100300, nota: 'Nace la deuda con el proveedor por el total de la factura.' }
        ],
        explicacion: 'Toda compra con factura: 60 (valor) + 40111 (IGV) contra 4212 (total).'
      },
      {
        titulo: 'Op. 2 · Ingreso al almacén', doc: 'Factura 001-0280', fecha: '18/08/26', glosa: 'Por el ingreso de las mercaderías al almacén',
        solucion: [
          { lado: 'debe', cuentas: ['20111', '2011'], monto: 85000, nota: 'La mercadería entra al almacén por su costo (sin IGV).' },
          { lado: 'haber', cuentas: ['6111', '611'], monto: 85000, nota: 'Asiento de destino de la compra: 20 contra 61.' }
        ],
        explicacion: 'La 60 es una cuenta de gestión: su destino es la 20, y la 61 la equilibra.'
      },
      {
        titulo: 'Op. 2 · Pago', doc: 'Factura 001-0280', fecha: '18/08/26', glosa: 'Por el pago de la F. 001-0280: 30 % al contado y el resto por transferencia',
        solucion: [
          { lado: 'debe', cuentas: ['4212', '421'], monto: 100300, nota: 'Se cancela la deuda con el proveedor.' },
          { lado: 'haber', cuentas: ['101', '10'], monto: 30090, nota: '30 % × 100,300 = 30,090 al contado.' },
          { lado: 'haber', cuentas: ['1041', '104'], monto: 70210, nota: 'El resto sale por transferencia de la cuenta corriente.' }
        ],
        explicacion: 'El pago no toca el IGV ni la mercadería: solo cancela la 4212.'
      },
      {
        titulo: 'Op. 3 · Compra', doc: 'Factura 001-01220', fecha: '21/08/26', glosa: 'Por la compra de mercaderías a Romero SAC, F. 001-01220',
        solucion: [
          { lado: 'debe', cuentas: ['6011', '601'], monto: 24500, nota: '24,500 «más IGV»: ese es el valor; IGV = 4,410.' },
          { lado: 'debe', cuentas: ['40111', '4011'], monto: 4410, nota: 'IGV de la compra: crédito fiscal (18 %).' },
          { lado: 'haber', cuentas: ['4212', '421'], monto: 28910, nota: 'Nace la deuda con el proveedor por el total de la factura.' }
        ],
        explicacion: 'Toda compra con factura: 60 (valor) + 40111 (IGV) contra 4212 (total).'
      },
      {
        titulo: 'Op. 3 · Ingreso al almacén', doc: 'Factura 001-01220', fecha: '21/08/26', glosa: 'Por el ingreso de las mercaderías al almacén',
        solucion: [
          { lado: 'debe', cuentas: ['20111', '2011'], monto: 24500, nota: 'La mercadería entra al almacén por su costo (sin IGV).' },
          { lado: 'haber', cuentas: ['6111', '611'], monto: 24500, nota: 'Asiento de destino de la compra: 20 contra 61.' }
        ],
        explicacion: 'La 60 es una cuenta de gestión: su destino es la 20, y la 61 la equilibra.'
      },
      {
        titulo: 'Op. 3 · Pago', doc: 'Factura 001-01220', fecha: '21/08/26', glosa: 'Por el pago de la F. 001-01220 por transferencia',
        solucion: [
          { lado: 'debe', cuentas: ['4212', '421'], monto: 28910, nota: 'Se cancela la deuda con el proveedor.' },
          { lado: 'haber', cuentas: ['1041', '104'], monto: 28910, nota: 'Se paga todo por transferencia.' }
        ],
        explicacion: 'El pago no toca el IGV ni la mercadería: solo cancela la 4212.'
      },
      {
        titulo: 'Op. 4 · Compra', doc: 'Factura 001-00161', fecha: '23/08/26', glosa: 'Por la compra de mercaderías a La Ayacuchana SRL, F. 001-00161',
        solucion: [
          { lado: 'debe', cuentas: ['6011', '601'], monto: 74898.31, nota: 'A y C se dan a «precio» (con IGV) y B a «valor» (sin IGV): valor = 19,067.80 + 36,000 + 19,830.51 = 74,898.31.' },
          { lado: 'debe', cuentas: ['40111', '4011'], monto: 13481.69, nota: 'IGV de la compra: crédito fiscal (18 %).' },
          { lado: 'haber', cuentas: ['4212', '421'], monto: 88380, nota: 'Nace la deuda con el proveedor por el total de la factura.' }
        ],
        explicacion: 'Toda compra con factura: 60 (valor) + 40111 (IGV) contra 4212 (total).'
      },
      {
        titulo: 'Op. 4 · Ingreso al almacén', doc: 'Factura 001-00161', fecha: '23/08/26', glosa: 'Por el ingreso de las mercaderías al almacén',
        solucion: [
          { lado: 'debe', cuentas: ['20111', '2011'], monto: 74898.31, nota: 'La mercadería entra al almacén por su costo (sin IGV).' },
          { lado: 'haber', cuentas: ['6111', '611'], monto: 74898.31, nota: 'Asiento de destino de la compra: 20 contra 61.' }
        ],
        explicacion: 'La 60 es una cuenta de gestión: su destino es la 20, y la 61 la equilibra.'
      },
      {
        titulo: 'Op. 4 · Pago', doc: 'Factura 001-00161', fecha: '23/08/26', glosa: 'Por el pago de la F. 001-00161: 15 % al contado y el resto por transferencia',
        solucion: [
          { lado: 'debe', cuentas: ['4212', '421'], monto: 88380, nota: 'Se cancela la deuda con el proveedor.' },
          { lado: 'haber', cuentas: ['101', '10'], monto: 13257, nota: '15 % × 88,380 = 13,257 al contado.' },
          { lado: 'haber', cuentas: ['1041', '104'], monto: 75123, nota: 'El resto sale por transferencia de la cuenta corriente.' }
        ],
        explicacion: 'El pago no toca el IGV ni la mercadería: solo cancela la 4212.'
      },
      {
        titulo: 'Op. 5 · Provisión del recibo de agua', doc: 'Recibo 01-2335473', fecha: '25/08/26', glosa: 'Por la provisión del recibo de agua de Sedapal SA',
        solucion: [
          { lado: 'debe', cuentas: ['6363', '636'], monto: 805.08, nota: 'Gasto por servicio básico de agua. «Precio» con IGV: 950 ÷ 1.18 = 805.08.' },
          { lado: 'debe', cuentas: ['40111', '4011'], monto: 144.92, nota: 'IGV del recibo.' },
          { lado: 'haber', cuentas: ['4212', '421'], monto: 950, nota: 'Deuda con Sedapal por el total del recibo.' }
        ],
        explicacion: 'Un servicio no va al almacén: es gasto (63), por eso no hay asiento 20 / 61.'
      },
      {
        titulo: 'Op. 5 · Pago del recibo', doc: 'Recibo 01-2335473', fecha: '25/08/26', glosa: 'Por el pago del recibo de agua por transferencia',
        solucion: [
          { lado: 'debe', cuentas: ['4212', '421'], monto: 950, nota: 'Se cancela la deuda con Sedapal.' },
          { lado: 'haber', cuentas: ['1041', '104'], monto: 950, nota: 'El dinero sale de la cuenta corriente: el activo 1041 disminuye, por eso va al haber.' }
        ],
        explicacion: 'Pago: 4212 contra 1041.'
      }
    ]
  },
  {
    id: 'cierre-80-san-martin', fecha: '31/12/25', libroF51: true, tema: 'Cierre: margen comercial (elemento 8)', subido: '01/12/26',
    empresa: 'Comercial San Martín S.A.C.', periodo: 'Ejercicio 2025',
    enunciado: 'La empresa Comercial San Martín S.A.C., al 31 de diciembre de 2025, presenta los siguientes saldos: 70 Ventas S/ 125,000.00; 60 Compras S/ 72,000.00; 61 Variación de existencias S/ 8,500.00. La cuenta 61 presenta un saldo acreedor, correspondiente a una variación favorable de existencias. Se solicita: (1) elaborar los asientos de cierre de las cuentas 70, 60 y 61 en el libro diario (Formato 5.1); (2) determinar el saldo de la cuenta 80 Margen comercial; (3) elaborar el asiento de transferencia del saldo de la 80 Margen comercial a la 82 Valor agregado; (4) determinar el margen comercial del ejercicio 2025.',
    explicacion: 'Margen comercial = ventas − compras + variación de existencias = 125,000 − 72,000 + 8,500 = S/ 61,500.00 (saldo acreedor de la 80). Las cuentas 70, 60 y 61 se cierran contra la 80 y su saldo pasa a la 82 Valor agregado.',
    asientos: [
      {
        titulo: 'Cierre de la 70', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de la cuenta 70 Ventas al margen comercial',
        solucion: [
          { lado: 'debe', cuentas: ['7012', '701', '70'], monto: 125000, nota: 'La 70 tiene saldo acreedor: para dejarla en cero se carga (debe).' },
          { lado: 'haber', cuentas: ['801', '80'], monto: 125000, nota: 'Las ventas son el ingreso del margen comercial: van al haber de la 80.' }
        ],
        explicacion: 'Las cuentas de resultados se cierran al final del ejercicio: su saldo pasa a la 80 Margen comercial.'
      },
      {
        titulo: 'Cierre de la 60', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de la cuenta 60 Compras al margen comercial',
        solucion: [
          { lado: 'debe', cuentas: ['801', '80'], monto: 72000, nota: 'Las compras son el costo del margen comercial: van al debe de la 80.' },
          { lado: 'haber', cuentas: ['6011', '601', '60'], monto: 72000, nota: 'La 60 tiene saldo deudor: se cierra abonándola (haber).' }
        ],
        explicacion: 'La 60 se cierra contra la 80: lo comprado se compara con lo vendido.'
      },
      {
        titulo: 'Cierre de la 61', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de la cuenta 61 Variación de existencias (saldo acreedor)',
        solucion: [
          { lado: 'debe', cuentas: ['6111', '611', '61'], monto: 8500, nota: 'La 61 tiene saldo acreedor (las existencias aumentaron): se cierra cargándola.' },
          { lado: 'haber', cuentas: ['801', '80'], monto: 8500, nota: 'Una variación favorable suma al margen comercial: va al haber de la 80.' }
        ],
        explicacion: 'Saldo acreedor de la 61 = el inventario final es mayor que el inicial: parte de lo comprado no se consumió y no es costo. Por eso aumenta el margen.'
      },
      {
        titulo: 'Transferencia a la 82', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del margen comercial al valor agregado',
        solucion: [
          { lado: 'debe', cuentas: ['801', '80'], monto: 61500, nota: 'Saldo de la 80: 125,000 − 72,000 + 8,500 = 61,500 (acreedor). Se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['821', '82'], monto: 61500, nota: 'El margen comercial pasa a la 82 Valor agregado.' }
        ],
        explicacion: 'Margen comercial del ejercicio 2025: S/ 61,500.00. Con este asiento la 80 queda en cero y su saldo sigue la cascada del elemento 8 en la 82.'
      }
    ]
  },
  {
    id: 'cierre-80-los-andes', fecha: '31/12/25', libroF51: true, tema: 'Cierre: margen comercial (elemento 8)', subido: '01/12/26',
    empresa: 'Comercial Los Andes S.A.C.', periodo: 'Ejercicio 2025',
    enunciado: 'La empresa Comercial Los Andes S.A.C., al 31 de diciembre de 2025, presenta los siguientes saldos: 70 Ventas S/ 148,000.00; 60 Compras S/ 96,500.00; 61 Variación de existencias S/ 12,300.00. La cuenta 61 presenta un saldo deudor, debido a una disminución de existencias durante el ejercicio. Se solicita: (1) elaborar los asientos de cierre de las cuentas 70, 60 y 61 en el libro diario (Formato 5.1); (2) determinar el saldo de la cuenta 80 Margen comercial; (3) elaborar el asiento de transferencia del saldo de la 80 Margen comercial a la 82 Valor agregado.',
    explicacion: 'Margen comercial = ventas − compras − variación de existencias = 148,000 − 96,500 − 12,300 = S/ 39,200.00 (saldo acreedor de la 80). Las cuentas 70, 60 y 61 se cierran contra la 80 y su saldo pasa a la 82 Valor agregado.',
    asientos: [
      {
        titulo: 'Cierre de la 70', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de la cuenta 70 Ventas al margen comercial',
        solucion: [
          { lado: 'debe', cuentas: ['7012', '701', '70'], monto: 148000, nota: 'La 70 tiene saldo acreedor: para dejarla en cero se carga (debe).' },
          { lado: 'haber', cuentas: ['801', '80'], monto: 148000, nota: 'Las ventas son el ingreso del margen comercial: van al haber de la 80.' }
        ],
        explicacion: 'Las cuentas de resultados se cierran al final del ejercicio: su saldo pasa a la 80 Margen comercial.'
      },
      {
        titulo: 'Cierre de la 60', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de la cuenta 60 Compras al margen comercial',
        solucion: [
          { lado: 'debe', cuentas: ['801', '80'], monto: 96500, nota: 'Las compras son el costo del margen comercial: van al debe de la 80.' },
          { lado: 'haber', cuentas: ['6011', '601', '60'], monto: 96500, nota: 'La 60 tiene saldo deudor: se cierra abonándola (haber).' }
        ],
        explicacion: 'La 60 se cierra contra la 80: lo comprado se compara con lo vendido.'
      },
      {
        titulo: 'Cierre de la 61', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de la cuenta 61 Variación de existencias (saldo deudor)',
        solucion: [
          { lado: 'debe', cuentas: ['801', '80'], monto: 12300, nota: 'Una variación desfavorable es más costo de lo vendido: va al debe de la 80.' },
          { lado: 'haber', cuentas: ['6111', '611', '61'], monto: 12300, nota: 'La 61 tiene saldo deudor (las existencias disminuyeron): se cierra abonándola.' }
        ],
        explicacion: 'Saldo deudor de la 61 = el inventario final es menor que el inicial: se vendió también mercadería que ya estaba en el almacén. Ese consumo es costo y reduce el margen.'
      },
      {
        titulo: 'Transferencia a la 82', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del margen comercial al valor agregado',
        solucion: [
          { lado: 'debe', cuentas: ['801', '80'], monto: 39200, nota: 'Saldo de la 80: 148,000 − 96,500 − 12,300 = 39,200 (acreedor). Se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['821', '82'], monto: 39200, nota: 'El margen comercial pasa a la 82 Valor agregado.' }
        ],
        explicacion: 'Margen comercial del ejercicio 2025: S/ 39,200.00. Con este asiento la 80 queda en cero y su saldo sigue la cascada del elemento 8 en la 82.'
      }
    ]
  },
  {
    id: 'impuesto-renta-88-89', fecha: '31/12/25', libroF51: 2, tema: 'Cierre: impuesto a la renta (88 y 89)', subido: '01/12/26',
    empresa: 'Caso: impuesto a la renta', periodo: 'Ejercicio 2025',
    enunciado: 'Datos del caso: utilidad antes de impuestos S/ 450,000; tasa del impuesto a la renta 29.5 %. Se solicita: (1) determinar el monto exacto del impuesto a la renta a pagar; (2) elaborar el asiento contable con el PCGE en el libro diario (Formato 5.1), empleando las cuentas 88 (Impuesto a la renta) y 89 (Determinación del resultado del ejercicio); (3) redactar una breve nota (3 líneas) explicando por qué la cuenta 88 se debita al momento de calcular el impuesto.',
    explicacion: 'Impuesto a la renta de tercera categoría = 450,000 × 29.5 % = S/ 132,750. Utilidad neta del ejercicio = 450,000 − 132,750 = S/ 317,250 (saldo acreedor de la 891), que se traslada a la 5911 Utilidades acumuladas. Nota: la 88 se debita porque el impuesto a la renta es un gasto del ejercicio que reduce la utilidad; los gastos aumentan por el debe. Al mismo tiempo nace una deuda con la SUNAT (40171), que es pasivo y aumenta por el haber.',
    asientos: [
      {
        titulo: 'Determinación del impuesto', doc: 'Declaración jurada anual', fecha: '31/12/25', glosa: 'Por la determinación del impuesto a la renta de tercera categoría del ejercicio',
        solucion: [
          { lado: 'debe', cuentas: ['881', '88'], monto: 132750, nota: '450,000 × 29.5 % = 132,750. El impuesto es un gasto del ejercicio: reduce la utilidad, por eso se debita la 88.' },
          { lado: 'haber', cuentas: ['40171', '4017', '401', '40'], monto: 132750, nota: 'Nace la deuda con la SUNAT por el impuesto a la renta de tercera categoría: el pasivo aumenta por el haber.' }
        ],
        explicacion: 'La 88 se debita porque el impuesto a la renta es un gasto que disminuye la utilidad del ejercicio; su contrapartida es la deuda con la SUNAT en la 40171.'
      },
      {
        titulo: 'Resultado antes de impuestos a la 89', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del resultado antes del impuesto a la determinación del resultado',
        solucion: [
          { lado: 'debe', cuentas: ['851', '85'], monto: 450000, nota: 'La 85 tiene saldo acreedor (utilidad antes de impuestos): se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['891', '89'], monto: 450000, nota: 'La utilidad antes de impuestos pasa a la 891 Utilidad.' }
        ],
        explicacion: 'La 89 reúne el resultado antes de impuestos y el impuesto a la renta para dar el resultado del ejercicio.'
      },
      {
        titulo: 'Cierre de la 88 a la 89', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre del impuesto a la renta contra la determinación del resultado',
        solucion: [
          { lado: 'debe', cuentas: ['891', '89'], monto: 132750, nota: 'El impuesto se resta de la utilidad: va al debe de la 891.' },
          { lado: 'haber', cuentas: ['881', '88'], monto: 132750, nota: 'La 88 tiene saldo deudor: se cierra abonándola.' }
        ],
        explicacion: 'Saldo de la 891: 450,000 − 132,750 = S/ 317,250, la utilidad neta del ejercicio.'
      },
      {
        titulo: 'Utilidad a resultados acumulados', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la determinación de la utilidad del ejercicio 2025',
        solucion: [
          { lado: 'debe', cuentas: ['891', '89'], monto: 317250, nota: 'Se cierra la 891 por su saldo acreedor: la utilidad neta de 317,250.' },
          { lado: 'haber', cuentas: ['5911', '591', '59'], monto: 317250, nota: 'La utilidad neta pasa al patrimonio como utilidades acumuladas (aumenta por el haber).' }
        ],
        explicacion: 'Con este asiento la 89 queda en cero y la utilidad del ejercicio se incorpora al patrimonio en la 59.'
      }
    ]
  },
  {
    id: 'fondo-mutuo-usd-noviembre', fecha: '30/11/26', libroF51: true, tema: 'Inversiones financieras: fondo mutuo en dólares', subido: '03/12/26',
    empresa: 'Caso: fondo mutuo en dólares', periodo: 'Noviembre 2026',
    enunciado: 'Caso real (estado de cuenta de noviembre de 2026): se tiene una inversión en el fondo mutuo Blum USA 500 Acciones FdF, Serie B, en dólares, con 0.79537344 cuotas. El número de cuotas no cambió en el mes (no hubo aportes ni rescates). Al 31/10/2026 el valor cuota era US$ 12.58291594 (saldo US$ 10.01) y al 30/11/2026 es US$ 12.13591664 (saldo US$ 9.65). Tipo de cambio SUNAT compra: 3.458 al 31/10/2026 y 3.455 al 30/11/2026. Se solicita: (1) calcular la pérdida del mes en dólares y separar en soles la parte que viene del precio de la cuota y la que viene del tipo de cambio; (2) registrar en el libro diario (Formato 5.1) la medición al valor razonable y la diferencia de cambio al 30/11/2026. Para practicar, se trata la inversión como si fuera de una empresa.',
    explicacion: 'Saldo en libros al 31/10: 10.01 × 3.458 = S/ 34.61. Saldo al 30/11: 9.65 × 3.455 = S/ 33.34. Baja total: S/ 1.27, que se separa en dos: (a) el precio de la cuota cayó 3.55 %: la inversión perdió US$ 0.36 (10.01 − 9.65), que al tipo de cambio de cierre son 0.36 × 3.455 = S/ 1.24 (pérdida por medición al valor razonable, 6771); (b) el dólar bajó de 3.458 a 3.455: los US$ 10.01 que había valen 10.01 × 0.003 = S/ 0.03 menos (diferencia de cambio, 676). 1.24 + 0.03 = 1.27. Es una pérdida no realizada: no se vendió nada; si la cuota sube, la ganancia se registra al revés, en la 7771 (y la de tipo de cambio en la 776).',
    asientos: [
      {
        titulo: 'Medición al valor razonable', doc: 'Estado de cuenta', fecha: '30/11/26', glosa: 'Por la pérdida en la medición del fondo mutuo al valor razonable (noviembre)',
        solucion: [
          { lado: 'debe', cuentas: ['6771', '677', '67'], monto: 1.24, nota: 'La cuota bajó: US$ 0.36 × 3.455 = S/ 1.24. Es un gasto financiero (pérdida por medición al valor razonable), por eso va al debe.' },
          { lado: 'haber', cuentas: ['11152', '1115', '111', '11'], monto: 1.24, nota: 'La inversión vale menos: disminuye el activo (inversiones mantenidas para negociación, a valor razonable), por eso va al haber.' }
        ],
        explicacion: 'Las inversiones para negociación se llevan a su valor razonable (el valor cuota del cierre del mes). Si baja, la diferencia es pérdida en la 6771 aunque no se haya vendido.'
      },
      {
        titulo: 'Diferencia de cambio', doc: 'Estado de cuenta', fecha: '30/11/26', glosa: 'Por la diferencia de cambio del fondo mutuo en dólares (TC 3.458 a 3.455)',
        solucion: [
          { lado: 'debe', cuentas: ['676', '67'], monto: 0.03, nota: 'El dólar bajó S/ 0.003: US$ 10.01 × 0.003 = S/ 0.03 de pérdida por diferencia de cambio (gasto, va al debe).' },
          { lado: 'haber', cuentas: ['11152', '1115', '111', '11'], monto: 0.03, nota: 'La inversión en dólares, expresada en soles, disminuye: va al haber.' }
        ],
        explicacion: 'Un activo en moneda extranjera se actualiza al tipo de cambio del cierre. Si el dólar baja, se pierde en soles aunque los dólares no cambien. Con los dos asientos la 11152 queda en S/ 33.34 (= 9.65 × 3.455).'
      }
    ]
  },
  {
    id: 'logistica-integral-9-0', fecha: '11/12/26', libroF51: 1, tema: 'Elementos 9 y 0: destino y consignación', subido: '11/12/26',
    empresa: 'Logística Integral S.A.C.', periodo: 'Diciembre 2026',
    enunciado: 'La empresa Logística Integral S.A.C. opera bajo un modelo de alta eficiencia. Como analista contable, te enfrentas a dos situaciones simultáneas. Situación A (elemento 9): se recibieron servicios públicos que deben clasificarse entre gastos administrativos y de ventas para calcular la rentabilidad de cada área: recibo de luz S/ 200 + IGV y recibo de teléfono S/ 100 + IGV; distribución del gasto: 60 % administración y 40 % ventas. Situación B (elemento 0): la empresa recibió mercadería en consignación de un proveedor por S/ 15,000, con responsabilidad de custodia sin que exista todavía transferencia de propiedad. Se pide: (1) los asientos del gasto y el asiento de destino (elemento 9) según el porcentaje de distribución; (2) el asiento de cuentas de orden (elemento 0) por la mercadería recibida en consignación; (3) explicar en una frase por qué la mercadería en consignación no se registra en el elemento 6 o 2, sino en el elemento 0.',
    explicacion: 'Luz 200 + IGV 36 = 236 y teléfono 100 + IGV 18 = 118: gasto por naturaleza (63) de 300 y crédito fiscal de 54. Destino: 300 × 60 % = 180 a la 94 (administración) y 300 × 40 % = 120 a la 95 (ventas), contra la 791 por 300. Consignación: 09 al debe y 06 al haber por 15,000. Respuesta (3): la mercadería sigue siendo del proveedor, porque no hubo compra ni transferencia de propiedad; por eso no es gasto (elemento 6) ni existencia de la empresa (elemento 2), y solo se controla en cuentas de orden (elemento 0) por la responsabilidad de custodiarla.',
    asientos: [
      {
        titulo: 'Recibo de luz', doc: 'Recibo de luz', fecha: '11/12/26', glosa: 'Por el recibo de luz del mes',
        solucion: [
          { lado: 'debe', cuentas: ['6361', '636', '63'], monto: 200, nota: 'La energía eléctrica es un servicio básico prestado por terceros: gasto por naturaleza (63), al debe.' },
          { lado: 'debe', cuentas: ['40111', '4011', '401', '40'], monto: 36, nota: 'IGV 18 % de 200 = 36: crédito fiscal, al debe.' },
          { lado: 'haber', cuentas: ['4212', '421', '42'], monto: 236, nota: 'Se debe el recibo a la empresa de luz: cuenta por pagar, al haber.' }
        ],
        explicacion: 'Primero se registra el gasto por naturaleza (qué se gastó): energía eléctrica.'
      },
      {
        titulo: 'Recibo de teléfono', doc: 'Recibo de teléfono', fecha: '11/12/26', glosa: 'Por el recibo de teléfono del mes',
        solucion: [
          { lado: 'debe', cuentas: ['6364', '636', '63'], monto: 100, nota: 'El teléfono es un servicio básico: gasto por naturaleza (63), al debe.' },
          { lado: 'debe', cuentas: ['40111', '4011', '401', '40'], monto: 18, nota: 'IGV 18 % de 100 = 18: crédito fiscal, al debe.' },
          { lado: 'haber', cuentas: ['4212', '421', '42'], monto: 118, nota: 'Se debe el recibo a la empresa de telefonía: cuenta por pagar, al haber.' }
        ],
        explicacion: 'Total de servicios básicos: 200 + 100 = S/ 300 (sin IGV, porque el IGV no es gasto).'
      },
      {
        titulo: 'Destino al elemento 9', doc: 'Tabla de distribución', fecha: '11/12/26', glosa: 'Por el destino de los servicios básicos: 60 % administración y 40 % ventas',
        solucion: [
          { lado: 'debe', cuentas: ['94', '941'], detalle: 'Gastos administrativos', monto: 180, nota: '300 × 60 % = 180: la parte del gasto que usó el área de administración.' },
          { lado: 'debe', cuentas: ['95', '951'], detalle: 'Gastos de ventas', monto: 120, nota: '300 × 40 % = 120: la parte del gasto que usó el área de ventas.' },
          { lado: 'haber', cuentas: ['791', '79'], monto: 300, nota: 'La 791 es la contrapartida del destino: permite ver el mismo gasto por función sin contarlo dos veces.' }
        ],
        explicacion: 'El elemento 6 dice qué se gastó; el elemento 9, para qué. Así se calcula la rentabilidad de cada área. El IGV no se distribuye.'
      },
      {
        titulo: 'Mercadería en consignación', doc: 'Guía de remisión del proveedor', fecha: '11/12/26', glosa: 'Por la mercadería recibida en consignación del proveedor, bajo custodia',
        solucion: [
          { lado: 'debe', cuentas: ['09', '091'], detalle: 'Acreedoras por contra', monto: 15000, nota: 'Contracuenta de la 06: toda cuenta de orden se registra en pareja.' },
          { lado: 'haber', cuentas: ['06', '061'], detalle: 'Bienes y valores recibidos (en consignación)', monto: 15000, nota: 'Registra los bienes de terceros que la empresa custodia: no son suyos.' }
        ],
        explicacion: 'La mercadería sigue siendo del proveedor: no hubo compra ni transferencia de propiedad, así que no es gasto (elemento 6) ni existencia (elemento 2); solo se controla en cuentas de orden (elemento 0) por la responsabilidad de custodiarla. No cambia el activo, el pasivo ni el resultado.'
      }
    ]
  },
  {
    id: 'elemento8-primavera', fecha: '31/12/25', libroF51: 1, reemplazaPropio: 'Primavera', tema: 'Cierre: elemento 8 completo', subido: '04/12/26',
    empresa: 'Comercial Primavera S.A.C.', periodo: 'Ejercicio 2025',
    enunciado: 'La empresa Comercial Primavera S.A.C., dedicada a la compra y venta de artículos de oficina, presenta al 31 de diciembre de 2025 los siguientes saldos: 601 Compras de mercaderías S/ 60,000; 611 Variación de mercaderías S/ 5,000 (acreedor); 701 Ventas de mercaderías S/ 100,000; 62 Gastos de personal S/ 12,000; 63 Servicios prestados por terceros S/ 8,000; 64 Gastos por tributos S/ 2,000; 65 Otros gastos de gestión S/ 3,000; 67 Gastos financieros S/ 1,000; 75 Otros ingresos de gestión S/ 2,000. Se solicita: (1) determinar el margen comercial; (2) elaborar los asientos contables correspondientes al elemento 8; (3) determinar el resultado antes de impuestos; (4) calcular el impuesto a la renta de manera referencial.',
    explicacion: 'Margen comercial (80) = 100,000 − 60,000 + 5,000 = 45,000. Valor agregado (82) = 45,000 − 8,000 = 37,000. Excedente bruto de explotación (83) = 37,000 − 12,000 − 2,000 = 23,000. Resultado de explotación (84) = 23,000 − 3,000 + 2,000 = 22,000. Resultado antes de impuestos (85) = 22,000 − 1,000 = 21,000. Impuesto a la renta referencial = 21,000 × 29.5 % = 6,195. Utilidad neta = 14,805.',
    asientos: [
      {
        titulo: 'Cierre de ventas', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de las ventas al margen comercial',
        solucion: [
          { lado: 'debe', cuentas: ['701', '7012', '70'], monto: 100000, nota: 'La 701 tiene saldo acreedor: se carga para dejarla en cero.' },
          { lado: 'haber', cuentas: ['801', '80'], monto: 100000, nota: 'Las ventas son el ingreso del margen comercial: van al haber de la 80.' }
        ],
        explicacion: 'Primer paso del elemento 8: las ventas pasan a la 80 Margen comercial.'
      },
      {
        titulo: 'Cierre de compras', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de las compras al margen comercial',
        solucion: [
          { lado: 'debe', cuentas: ['801', '80'], monto: 60000, nota: 'Las compras son el costo del margen comercial: van al debe de la 80.' },
          { lado: 'haber', cuentas: ['601', '6011', '60'], monto: 60000, nota: 'La 601 tiene saldo deudor: se cierra abonándola.' }
        ],
        explicacion: 'Lo comprado se compara con lo vendido en la 80.'
      },
      {
        titulo: 'Cierre de la variación', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de la variación de mercaderías (saldo acreedor)',
        solucion: [
          { lado: 'debe', cuentas: ['611', '6111', '61'], monto: 5000, nota: 'La 611 tiene saldo acreedor (aumentaron las existencias): se cierra cargándola.' },
          { lado: 'haber', cuentas: ['801', '80'], monto: 5000, nota: 'Una variación favorable suma al margen comercial: va al haber de la 80.' }
        ],
        explicacion: 'Margen comercial = 100,000 − 60,000 + 5,000 = S/ 45,000.'
      },
      {
        titulo: 'Margen al valor agregado', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del margen comercial al valor agregado',
        solucion: [
          { lado: 'debe', cuentas: ['801', '80'], monto: 45000, nota: 'Saldo acreedor de la 80: 45,000. Se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['821', '82'], monto: 45000, nota: 'El margen comercial pasa a la 82 Valor agregado.' }
        ],
        explicacion: 'Es una empresa comercial: no hay producción del ejercicio (81), así que solo el margen pasa a la 82.'
      },
      {
        titulo: 'Consumo de servicios de terceros', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de los servicios prestados por terceros al valor agregado',
        solucion: [
          { lado: 'debe', cuentas: ['821', '82'], monto: 8000, nota: 'Los servicios de terceros son consumos de la empresa: restan al valor agregado.' },
          { lado: 'haber', cuentas: ['63'], monto: 8000, nota: 'La 63 tiene saldo deudor: se cierra abonándola.' }
        ],
        explicacion: 'Valor agregado = 45,000 − 8,000 = S/ 37,000.'
      },
      {
        titulo: 'Valor agregado al excedente', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del valor agregado al excedente bruto de explotación',
        solucion: [
          { lado: 'debe', cuentas: ['821', '82'], monto: 37000, nota: 'Saldo acreedor de la 82: 37,000. Se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['831', '83'], monto: 37000, nota: 'El valor agregado pasa a la 83 Excedente bruto de explotación.' }
        ],
        explicacion: 'Del valor agregado se pagan el personal y los tributos.'
      },
      {
        titulo: 'Personal y tributos', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de los gastos de personal y de tributos',
        solucion: [
          { lado: 'debe', cuentas: ['831', '83'], monto: 14000, nota: 'Personal 12,000 + tributos 2,000 = 14,000: restan al excedente bruto.' },
          { lado: 'haber', cuentas: ['62'], monto: 12000, nota: 'La 62 tiene saldo deudor: se cierra abonándola.' },
          { lado: 'haber', cuentas: ['64'], monto: 2000, nota: 'La 64 tiene saldo deudor: se cierra abonándola.' }
        ],
        explicacion: 'Excedente bruto de explotación = 37,000 − 12,000 − 2,000 = S/ 23,000.'
      },
      {
        titulo: 'Excedente al resultado de explotación', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del excedente bruto al resultado de explotación',
        solucion: [
          { lado: 'debe', cuentas: ['831', '83'], monto: 23000, nota: 'Saldo acreedor de la 83: 23,000. Se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['841', '84'], monto: 23000, nota: 'Pasa a la 84 Resultado de explotación.' }
        ],
        explicacion: 'En la 84 se suman los otros ingresos y se restan los otros gastos de gestión.'
      },
      {
        titulo: 'Otros gastos e ingresos de gestión', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de otros gastos e ingresos de gestión',
        solucion: [
          { lado: 'debe', cuentas: ['841', '84'], monto: 3000, nota: 'Los otros gastos de gestión restan al resultado de explotación.' },
          { lado: 'debe', cuentas: ['75', '759'], monto: 2000, nota: 'La 75 tiene saldo acreedor: se cierra cargándola.' },
          { lado: 'haber', cuentas: ['65', '659'], monto: 3000, nota: 'La 65 tiene saldo deudor: se cierra abonándola.' },
          { lado: 'haber', cuentas: ['841', '84'], monto: 2000, nota: 'Los otros ingresos de gestión suman al resultado de explotación.' }
        ],
        explicacion: 'Resultado de explotación = 23,000 − 3,000 + 2,000 = S/ 22,000.'
      },
      {
        titulo: 'Resultado de explotación al resultado antes de impuesto', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del resultado de explotación al resultado antes de impuesto',
        solucion: [
          { lado: 'debe', cuentas: ['841', '84'], monto: 22000, nota: 'Saldo acreedor de la 84: 22,000. Se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['851', '85'], monto: 22000, nota: 'Pasa a la 85 Resultado antes del impuesto a las ganancias.' }
        ],
        explicacion: 'En la 85 se restan los gastos financieros y se suman los ingresos financieros.'
      },
      {
        titulo: 'Gastos financieros', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el cierre de los gastos financieros',
        solucion: [
          { lado: 'debe', cuentas: ['851', '85'], monto: 1000, nota: 'Los gastos financieros restan al resultado antes de impuestos.' },
          { lado: 'haber', cuentas: ['67'], monto: 1000, nota: 'La 67 tiene saldo deudor: se cierra abonándola.' }
        ],
        explicacion: 'Resultado antes de impuestos = 22,000 − 1,000 = S/ 21,000.'
      },
      {
        titulo: 'Impuesto a la renta (referencial)', doc: 'Declaración jurada anual', fecha: '31/12/25', glosa: 'Por la determinación del impuesto a la renta de tercera categoría (referencial)',
        solucion: [
          { lado: 'debe', cuentas: ['881', '88'], monto: 6195, nota: '21,000 × 29.5 % = 6,195. El impuesto es un gasto del ejercicio: reduce la utilidad.' },
          { lado: 'haber', cuentas: ['40171', '4017', '401', '40'], monto: 6195, nota: 'Nace la deuda con la SUNAT: el pasivo aumenta por el haber.' }
        ],
        explicacion: 'Cálculo referencial: no hay adiciones ni deducciones tributarias en el caso.'
      },
      {
        titulo: 'Resultado antes de impuesto a la 89', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la transferencia del resultado antes de impuesto a la determinación del resultado',
        solucion: [
          { lado: 'debe', cuentas: ['851', '85'], monto: 21000, nota: 'Saldo acreedor de la 85: 21,000. Se carga para cerrarla.' },
          { lado: 'haber', cuentas: ['891', '89'], monto: 21000, nota: 'La utilidad antes de impuestos pasa a la 891 Utilidad.' }
        ],
        explicacion: 'La 89 reúne el resultado antes de impuestos y el impuesto.'
      },
      {
        titulo: 'Cierre del impuesto', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por el traslado del impuesto a la renta a la cuenta 89',
        solucion: [
          { lado: 'debe', cuentas: ['891', '89'], monto: 6195, nota: 'El impuesto se resta de la utilidad.' },
          { lado: 'haber', cuentas: ['881', '88'], monto: 6195, nota: 'La 88 tiene saldo deudor: se cierra abonándola.' }
        ],
        explicacion: 'Utilidad neta = 21,000 − 6,195 = S/ 14,805.'
      },
      {
        titulo: 'Utilidad del ejercicio', doc: 'Hoja de trabajo', fecha: '31/12/25', glosa: 'Por la determinación de la utilidad del ejercicio 2025',
        solucion: [
          { lado: 'debe', cuentas: ['891', '89'], monto: 14805, nota: 'Se cierra la 891 por su saldo acreedor: la utilidad neta.' },
          { lado: 'haber', cuentas: ['5911', '591', '59'], monto: 14805, nota: 'La utilidad pasa al patrimonio como utilidades acumuladas.' }
        ],
        explicacion: 'La 89 queda en cero y la utilidad se incorpora al patrimonio.'
      }
    ]
  }
];
