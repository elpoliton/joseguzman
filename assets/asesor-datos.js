/* asesor-datos.js — datos de /asesorfinanciero/ (préstamos, tarjetas, seguros y ahorro por banco).
   Todo sale de cuadros públicos de la SBS. Para actualizar: abrir cada enlace de `fuentes`, copiar los valores y cambiar `corte`.
   La SBS no abre desde el contenedor: se lee con el navegador de José.
   bancos: min/max = TEA del tarifario para S/ 1 000 a 12 meses (cuadro 00076_3; BanBif, GNB y Pichincha, del cuadro 00071_3);
           seg = desgravamen % mensual incluido en el cuadro; segOpc = % mensual si es opcional (no se suma);
           desde = monto más bajo que el banco reporta a la SBS; corto/largo = TEA promedio cobrada (hasta 360 días / más de 360 días). */
window.ASESOR = {
  corte: '2026-12-29',
  fuentes: {
    promedio: ['SBS · Tasas de interés promedio del sistema bancario', 'https://www.sbs.gob.pe/app/pp/EstadisticasSAEEPortal/Paginas/TIActivaTipoCreditoEmpresa.aspx?tip=B'],
    p500: ['SBS · Préstamo personal por S/ 500 a 12 meses', 'https://www.sbs.gob.pe/download/TipoTasa/files/00075_3_15.htm'],
    p1000: ['SBS · Préstamo personal por S/ 1 000 a 12 meses', 'https://www.sbs.gob.pe/download/TipoTasa/files/00076_3_15.htm'],
    p5000: ['SBS · Préstamo personal por S/ 5 000 a 12 meses', 'https://www.sbs.gob.pe/download/TipoTasa/files/00071_3_15.htm'],
    tsin: ['SBS · Tarjeta de crédito sin membresía, en cuotas', 'https://www.sbs.gob.pe/download/TipoTasa/files/00175_2_15.htm'],
    tcla: ['SBS · Tarjeta de crédito clásica, en cuotas', 'https://www.sbs.gob.pe/download/TipoTasa/files/00130_3_15.htm'],
    toro: ['SBS · Tarjeta de crédito oro, en cuotas', 'https://www.sbs.gob.pe/download/TipoTasa/files/00177_2_15.htm'],
    prot: ['SBS · Seguros de protección de tarjetas', 'https://www.sbs.gob.pe/download/TipoTasa/files/00161_1_15.htm'],
    soatA: ['SBS · SOAT para automóviles', 'https://www.sbs.gob.pe/download/TipoTasa/files/00099_3_15.htm'],
    soatM: ['SBS · SOAT para motocicletas', 'https://www.sbs.gob.pe/download/TipoTasa/files/00123_1_15.htm'],
    soatT: ['SBS · SOAT para taxi (station wagon)', 'https://www.sbs.gob.pe/download/TipoTasa/files/00127_1_15.htm'],
    plazo1: ['SBS · Depósito a plazo por S/ 1 000 a 360 días', 'https://www.sbs.gob.pe/download/TipoTasa/files/00195_1_15.htm'],
    plazo2: ['SBS · Depósito a plazo por S/ 20 000 a 360 días', 'https://www.sbs.gob.pe/download/TipoTasa/files/00156_2_15.htm']
  },
  bancos: [
    { id: 'bcp', n: 'BCP', min: 8.90, max: 99.90, seg: .115, desde: 500, corto: 90.72, largo: 22.33, auto: 11.26, casa: 8.21, web: 'https://www.viabcp.com/creditos/credito-efectivo/prestamo-personal-bcp', nota: 'Su web publica una TEA de 8.9% a 87.5% en soles; a la SBS reporta hasta 99.9%.' },
    { id: 'bbva', n: 'BBVA', min: 10.50, max: 90, seg: .099, desde: 500, corto: 19.37, largo: 17.27, auto: 11.91, casa: 7.70, web: 'https://www.bbva.pe/personas/productos/prestamos/personales/nuevos-clientes.html', nota: 'También ofrece un préstamo básico sin seguro de desgravamen.' },
    { id: 'ibk', n: 'Interbank', min: 8.99, max: 99.90, seg: .075, desde: 500, corto: 27.83, largo: 17.72, casa: 7.62, web: 'https://interbank.pe' },
    { id: 'scotia', n: 'Scotiabank', min: 8, max: 80, seg: .1995, desde: 500, corto: 25.06, largo: 18.51, auto: 10.26, casa: 7.45, web: 'https://www.scotiabank.com.pe' },
    { id: 'falabella', n: 'Banco Falabella', min: 10.03, max: 99, seg: .21, desde: 500, corto: 37.92, largo: 28.44, web: 'https://www.bancofalabella.pe' },
    { id: 'ripley', n: 'Banco Ripley', min: 15.94, max: 87.90, seg: .30, desde: 500, corto: 58.01, largo: 33.74, web: 'https://www.bancoripley.com.pe' },
    { id: 'mibanco', n: 'Mibanco', min: 28.93, max: 99, prima: true, desde: 500, corto: 69.02, largo: 36.60, casa: 13.97, web: 'https://www.mibanco.com.pe', nota: 'Tasas de su crédito personal para independientes. El desgravamen se cobra una sola vez, al inicio; para plazos distintos de 12 y 24 meses se estima.' },
    { id: 'pichincha', n: 'Banco Pichincha', min: 11, max: 22, seg: 0, desde: 5000, corto: 14, largo: 13.58, casa: 7.92, web: 'https://www.pichincha.pe', nota: 'Lo reportado corresponde a un préstamo con garantía líquida: dejas dinero en garantía.' },
    { id: 'banbif', n: 'BanBif', min: 12.90, max: 89.90, seg: 0, segOpc: .07, desde: 5000, corto: 3.72, largo: 16.87, auto: 13.36, casa: 7.96, web: 'https://www.banbif.com.pe' },
    { id: 'gnb', n: 'Banco GNB', min: 13, max: 43, seg: 0, segOpc: .0738, desde: 5000, corto: 9.50, largo: 13.03, casa: 7.42 },
    { id: 'bancom', n: 'Bancom', min: 25, max: 79, seg: .075, desde: 1000, corto: 25.07, largo: 14.88, casa: 9.66 },
    { id: 'alfin', n: 'Alfin Banco', min: 29, max: 110, seg: .65, desde: 500, corto: 57.10, largo: 52.21 },
    { id: 'compartamos', n: 'Compartamos Banco', min: 32.48, max: 114.13, seg: .15, desde: 500, corto: 49.97, largo: 35.13 },
    { id: 'santander', n: 'Santander Consumer', min: 45, max: 113.16, seg: 0, desde: 500, corto: 38, largo: 46.31, casa: 10.59, web: 'https://www.santanderconsumer.com.pe', nota: 'Su desgravamen es opcional: prima única de 5.01% del préstamo a 12 meses.' },
    { id: 'efectiva', n: 'Banco Efectiva', min: 15.99, max: 114.68, seg: .40, desde: 500, corto: 88.08, largo: 68.97, auto: 68.84, nota: 'También tiene un préstamo sin seguro, con otra tasa.' }
  ],
  /* tarjetas: [banco, tarjeta, TEA promedio, TEA máxima, membresía S/, seguro % mensual, tope del seguro S/ (null = sin tope), nota] */
  tarjetas: {
    sin: [
      ['BCP', 'Visa Light', 93.60, 112.90, 0, 0, null], ['BBVA', 'Cero', 98.16, 109.99, 0, .39, 20], ['Interbank', 'Visa Access', 82.80, 87.76, 0, 0, null],
      ['Scotiabank', 'Visa sin membresía', 83.04, 112.99, 0, 0, null], ['Banco Falabella', 'CMR Visa Básica', 96.71, 109.83, 0, 0, null],
      ['Banco Ripley', 'Mastercard Basic', 62.19, 109.83, 0, 0, null], ['Banco Pichincha', 'Diners Club Free', 88.36, 109, 0, 0, null],
      ['BanBif', 'BanBif Cero', 60.75, 101, 0, 0, null], ['Banco GNB', 'Visa Platinum', 49.40, 54.99, 0, 0, null, 'Promedio de enero a marzo de 2025.'],
      ['Bancom', 'Clásica sin membresía', 60, 60, 0, .075, null, 'No tuvo operaciones en el período: se usa su tasa máxima.'],
      ['Santander Consumer', 'Visa sin membresía', 109.83, 109.83, 0, 0, null]
    ],
    clasica: [
      ['BCP', 'Visa Clásica', 80.30, 95.90, 80, .285, 20], ['BBVA', 'BFree (reportada como «Bree»)', 88.08, 99.99, 75, .39, 20], ['Interbank', 'Visa Clásica', 81.90, 87.76, 60, .40, 25],
      ['Scotiabank', 'Visa Clásica', 78.31, 112.99, 120, .40, 23.96, 'Membresía de US$ 30.'], ['Banco Falabella', 'CMR Visa', 92.51, 109.83, 69, 3.29, 13.90],
      ['Banco Ripley', 'Ripley Clásica', 65.75, 109.83, 68, 3.25, 18.90], ['Banco Pichincha', 'Diners Club Miles', 57.53, 80, 250, 3.50, 22.74],
      ['BanBif', 'Visa Clásica', 71.09, 101, 105, .37, 59.99, 'Membresía de US$ 30; se exonera con un consumo cada mes y S/ 600 en el año.'],
      ['Banco GNB', 'Visa Clásica', 69.99, 79.99, 0, 0, null, 'Promedio de enero a marzo de 2025.'], ['Bancom', 'Visa Clásica', 56.87, 71.99, 138.76, .075, null, 'Membresía de US$ 40.'],
      ['Santander Consumer', 'Visa Santander', 104.48, 109.83, 49, 3, 14.90]
    ],
    oro: [
      ['BCP', 'Visa Oro', 75.60, 95.90, 170, .285, 20], ['Interbank', 'Visa Oro', 81.80, 87.76, 170, .40, 25], ['Scotiabank', 'Visa Oro', 69.71, 112.99, 240, .40, 23.96, 'Membresía de US$ 60.'],
      ['Banco Falabella', 'CMR Visa Platinum', 91.42, 109.83, 190, 3.29, 13.90], ['Banco Ripley', 'Mastercard Premium', 20.49, 79.90, 120, 3.25, 18.90],
      ['BanBif', 'Visa Oro', 62.69, 101, 210, .37, 59.99, 'Membresía de US$ 60; se exonera con un consumo cada mes y S/ 600 en el año.'],
      ['Banco GNB', 'Visa Oro', 55.09, 62.99, 0, 0, null, 'Promedio de enero a marzo de 2025.'], ['Bancom', 'Visa Oro', 44.48, 59.99, 208.14, .075, null, 'Membresía de US$ 60.']
    ]
  },
  /* protección de tarjetas: [banco, aseguradora, prima mensual, retiros forzados en cajero, compras con tarjeta robada, fraude con la tarjeta de crédito, robo del efectivo retirado] — cobertura máxima en S/ */
  proteccion: [
    ['BanBif', 'La Positiva', 3.40, '5,200', '5,200', '5,200', '5,200'],
    ['Interbank', 'Interseguro', 9.50, '9,000 por tarjeta', '9,000 por tarjeta', 'Hasta tu línea de crédito', '9,000 por tarjeta'],
    ['Banco Falabella', 'BNP Paribas Cardif', 9.99, '30,000', '30,000', '30,000', '30,000'],
    ['Banco Pichincha', 'Crecer Seguros', 12.90, '17,000', '17,000', 'No cubre', '17,000'],
    ['BCP', 'Pacífico Seguros', 12.99, '10,000', '5,000', '15,000', '5,000'],
    ['Banco Ripley', 'Mapfre', 14.90, '30,000', '30,000', 'No cubre', '30,000'],
    ['Sin banco (por web)', 'Rímac', 4.15, '20,000', '900', '20,000', '20,000']
  ],
  soat: {
    auto: [['BNP Paribas Cardif', 79, 99], ['Interseguro', 79, 105], ['La Positiva', 110, 120], ['Mapfre', 65, 228], ['Pacífico', 47, 202], ['Protecta', 47, 250], ['Quálitas', 50, 291], ['Rímac', 130, 130]],
    moto: [['BNP Paribas Cardif', 550, 570], ['Interseguro', 550, 550], ['La Positiva', 500, 550], ['Mapfre', 450, 700], ['Pacífico', 800, 800], ['Protecta', 545, 1000], ['Rímac', 800, 800]],
    taxi: [['BNP Paribas Cardif', 294, 299], ['Interseguro', 315, 315], ['La Positiva', 270, 320], ['Mapfre', 194, 213], ['Pacífico', 200, 200], ['Protecta', 200, 350], ['Rímac', 330, 330]]
  },
  /* plazo fijo a 360 días: [banco, TREA desde S/ 1 000, TREA desde S/ 20 000, fin de campaña o null] */
  plazo: [
    ['Alfin Banco', 5.85, 5.85, '2026-12-31'], ['Bancom', 5.50, 5.50, '2026-12-31'], ['Banco Efectiva', 5.25, 5.25, null], ['Banco Falabella', 5, 5, null],
    ['Compartamos Banco', 4.60, 4.60, null], ['Mibanco', 4.55, 4.65, '2026-11-30'], ['BanBif', 4.10, 4.10, '2027-01-05'], ['Banco GNB', 4, 4, null], ['Banco Ripley', 4, 4, null],
    ['Santander Consumer', 4, 4, '2026-12-31'], ['BBVA', 3.50, 3.50, null], ['Interbank', 2.50, 4, '2026-12-04'], ['Banco Pichincha', 1.25, 3.50, null], ['Scotiabank', 1, 1, null], ['BCP', .20, .20, null]
  ]
};
