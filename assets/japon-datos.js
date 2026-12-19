/* japon-datos.js — catálogo de /japon/ (oportunidades en Japón: escuelas, becas, trabajo, eventos).
   Para sumar una oportunidad, agrega un objeto a OPORTUNIDADES:
   { id: 'texto-sin-espacios' (no cambiarlo: las casillas marcadas se guardan por id),
     tipo: 'Escuela de idioma' | 'Beca' | 'Trabajo' | 'Evento',
     nombre, lugar, estado (texto corto), abierto: true|false, resumen, ofrece: [..],
     fechas: [['AAAA-MM-DD' o 'AAAA-MM', 'qué pasa']],
     pasos: [['título', 'detalle', 'https://… (opcional)']],
     documentos: [{ grupo, items: [['documento', 'detalle', 'Original|Copia|…']] }], notasDocumentos: [..],
     secciones: [{ titulo, abierta?: true, bloques: [{ h }, { p }, { ul: [..] }, { nota }, { tabla: { cols: [..], filas: [[..] o { c: [..], dest: true }] } }] }],
     enlaces: [['texto', 'https://…']], fuente }
   No van correos, teléfonos, WhatsApp ni enlaces de agenda de terceros (el repo y la web son públicos). */
window.JAPON = {
  revisado: '19/12/2026',
  oportunidades: [
    {
      id: 'kyoto-minsai',
      tipo: 'Escuela de idioma',
      nombre: 'Kyoto Minsai Japanese Language School',
      lugar: 'Kioto, Japón',
      estado: 'Admisión abierta · ingreso julio 2027',
      abierto: true,
      resumen: 'Escuela de japonés en Kioto, acreditada por la Asociación para la Promoción de la Educación del Idioma Japonés. Fundada en octubre de 2001, tiene 813 estudiantes de más de 50 países y clases de hasta 20 alumnos. Para ingresar en julio de 2027 hay dos cursos posibles: el Curso Académico de 1 año y 9 meses y el Curso de Lengua y Cultura Japonesa de 2 años.',
      ofrece: [
        'Curso Académico (de 1 a 2 años): para pasar luego a una universidad, posgrado o escuela técnica en Japón.',
        'Curso de Preparación Empresarial y Comunicación (2 años): japonés más etiqueta y comunicación laboral, para trabajar o emprender en Japón. Ingresa solo en abril y octubre.',
        'Curso de Lengua y Cultura Japonesa (2 años): japonés con experiencias de cultura japonesa (ceremonia del té, kimono, arreglo floral).',
        'Programa de corto plazo, de 2 a 10 semanas, por trimestres.',
        'Becas, alojamiento con apoyo de la escuela y orientación para trabajar a tiempo parcial.'
      ],
      fechas: [
        ['2026-11-01', 'Abre la solicitud para ingresar en julio de 2027'],
        ['2026-12-10', 'Conferencia gratuita «¿Te gustaría estudiar japonés y trabajar en Kioto?» (hay grabación)'],
        ['2027-01', 'Asesorías individuales gratuitas, en español y en línea'],
        ['2027-02-20', 'Cierra la solicitud para julio de 2027 (aprox.; cierra antes si se llena el cupo)'],
        ['2027-03-01', 'Alternativa: abre la solicitud para ingresar en octubre de 2027 (cierra el 10 de mayo, aprox.)'],
        ['2027-06-01', 'Alternativa: abre la solicitud para ingresar en enero de 2028 (cierra el 10 de septiembre, aprox.)'],
        ['2027-07', 'Inicio de los cursos de julio']
      ],
      pasos: [
        ['Ver la grabación de la conferencia', 'Resume los programas, el costo de vida y las opciones de trabajo en Kioto. Conviene verla antes de la asesoría.', 'https://www.youtube.com/watch?v=Sy4kdEjiDHw'],
        ['Reservar la asesoría individual de enero', 'Es gratuita, en español y en línea; el enlace para reservar está en el correo de la escuela. No hace falta haber decidido.'],
        ['Elegir curso e ingreso', 'Para julio de 2027 solo entran el Curso Académico de 1 año y 9 meses (nivel A1~A2, 187 cupos) y el Curso de Lengua y Cultura Japonesa de 2 años (nivel A1, 40 cupos). El de Preparación Empresarial entra en abril y octubre.'],
        ['Confirmar mi nivel de japonés y el certificado de estudio', 'Piden saber leer y escribir hiragana y katakana y hacer una presentación personal sencilla, y un certificado de estudio de japonés de una institución, con el período y las horas totales (el folleto pide mínimo 150 horas). Si todavía no lo tengo, definir cómo conseguirlo antes de solicitar.'],
        ['Definir quién será mi patrocinador financiero', 'Los padres pueden serlo; otro caso se consulta antes con la escuela. Necesita un certificado de saldo bancario de al menos 2,000,000 de yenes (o su equivalente en moneda local) y la documentación de ingresos.'],
        ['Reunir los documentos', 'Los del solicitante y los del patrocinador, con las casillas de la sección «Documentos». Los formularios (solicitud, carta de motivos, carta compromiso) los entrega la escuela.'],
        ['Traducir al japonés y sacar fotocopias', 'Todo va con traducción al japonés (con nombre, afiliación y contacto del traductor). La escuela también traduce, desde 20,000 yenes del inglés o chino; para español hay que consultar. Los originales pasan a Inmigración: fotocopiar antes de enviar.'],
        ['Enviar la solicitud y pagar la tarifa de 33,000 yenes', 'La tarifa no es reembolsable. Desde la solicitud hasta la visa pasan de 5 a 6 meses; como la solicitud para julio cierra hacia el 20 de febrero, conviene presentarla en enero.'],
        ['Entrevista y examen', 'La escuela revisa la documentación y hace una entrevista y un examen antes de decidir la admisión.'],
        ['Esperar el Certificado de Elegibilidad (COE)', 'La escuela lo tramita ante la Oficina de Inmigración; la revisión toma de 2 a 3 meses.'],
        ['Pagar la matrícula y recibir el COE', 'Con la factura de la escuela. Al confirmar el pago, envían el COE y el certificado de admisión.'],
        ['Decidir el alojamiento', 'Hay tres opciones (por mi cuenta, opción A de la escuela u opción B con inmobiliaria). Si cancelo con 45 días o más de anticipación a la fecha de ingreso, el reembolso es total.'],
        ['Tramitar la visa de estudiante', 'Con el COE y los documentos que indique la escuela, en la Embajada o Consulado de Japón.'],
        ['Viajar e iniciar clases', 'Del aeropuerto de Kansai a Kioto hay un bus limusina de unos 90 minutos (2,800 yenes). Si uso el alojamiento de la escuela, su personal recoge en la estación de Kioto.']
      ],
      documentos: [
        {
          grupo: 'Del solicitante',
          items: [
            ['Formulario de solicitud', 'Formato de la escuela, con firma manuscrita. Si hay períodos en blanco en el historial académico o laboral, se agrega un documento explicativo firmado.', 'Original'],
            ['Carta de motivos de estudio en Japón', 'Formato de la escuela: situación actual, motivos para estudiar en Japón y planes después de graduarse.', 'Original'],
            ['Diploma o certificado de graduación del último nivel alcanzado', 'Los requisitos piden original y el folleto dice copia: confirmar con la escuela.', 'Original o copia'],
            ['Historial académico (certificado de calificaciones)', 'Del último nivel académico alcanzado.', 'Original o copia'],
            ['Certificado de estudio de japonés', 'Emitido por la institución donde estudié, con el período y el total de horas. El folleto pide mínimo 150 horas.', 'Original'],
            ['Certificado de dominio de japonés (JLPT, NAT-Test, J-Test)', 'Solo si corresponde.', 'Copia'],
            ['Constancia laboral', 'Solo si trabajo al momento de la solicitud. Debe incluir cargo, dirección y teléfono de la empresa.', 'Original'],
            ['Cuatro fotografías de 4 cm de alto × 3 cm de ancho', 'Con mi nombre al reverso, tomadas en los últimos 3 meses.', 'Físicas'],
            ['Pasaporte', 'Copia del pasaporte (el folleto acepta también un documento de identidad oficial).', 'Copia']
          ]
        },
        {
          grupo: 'Del patrocinador financiero (aval)',
          items: [
            ['Carta compromiso de pago', 'Formato de la escuela, firmada a mano por el patrocinador.', 'Original'],
            ['Identificación oficial del patrocinador', 'Documento de identidad.', 'Copia'],
            ['Constancia laboral', 'Con fecha de inicio de la relación laboral, antigüedad y puesto. Si tiene negocio propio, su licencia de funcionamiento.', 'Original'],
            ['Comprobante de ingresos', 'Del último año o cualquier documento que muestre sus ingresos actuales, emitido por la autoridad local o por la empresa.', 'Original'],
            ['Comprobante de pago de impuestos', 'Del último año, emitido por la autoridad local o por la empresa.', 'Original o copia'],
            ['Certificado de saldo bancario', 'Con un saldo mínimo de 2,000,000 de yenes (equivalente en moneda local).', 'Original'],
            ['Documento que acredite la relación familiar', 'Entre el patrocinador y yo.', 'Original o copia'],
            ['Carta compromiso', 'Formato de la escuela, firmada por el solicitante y el patrocinador (el folleto agrega: sellada).', 'Original']
          ]
        }
      ],
      notasDocumentos: [
        'Todos los documentos van con traducción al japonés; la traducción lleva el nombre del traductor, su institución y su contacto. Los marcados con * en el folleto pueden pedirlo expresamente.',
        'Después de la selección interna, los originales se envían a la Oficina de Inmigración: hacer fotocopias antes de enviar.',
        'La escuela revisa con rigor para prevenir la estancia irregular y el trabajo no autorizado, y presentar todo no garantiza la aprobación. Inmigración o la escuela pueden pedir documentos adicionales.',
        'Quien haya vivido mucho tiempo en Japón o haya pedido antes un COE debe avisarlo a la escuela.',
        'La escuela puede llamar o escribir para verificar los datos de los documentos.'
      ],
      secciones: [
        {
          titulo: 'Cursos, ingresos y cupos',
          abierta: true,
          bloques: [
            { p: 'Los cursos de julio están resaltados. La solicitud de cada curso se cierra al llenarse el cupo. Clases de lunes a viernes, de 9:20 a 12:30 o de 14:00 a 17:10 según el nivel; los cursos académicos terminan en marzo.' },
            { tabla: {
              cols: ['Curso', 'Ingreso', 'Solicitud (aprox.)', 'Nivel al entrar', 'Nivel al graduarse', 'Cupo'],
              filas: [
                ['Académico de 2 años', 'Abril', '1 ago – 20 oct', 'A1', 'B2', '212'],
                { c: ['Académico de 1 año y 9 meses', 'Julio', '1 nov – 20 feb', 'A1~A2', 'B2', '187'], dest: true },
                ['Académico de 1 año y 6 meses', 'Octubre', '1 mar – 10 may', 'A2~', 'B2', '60'],
                ['Académico de 1 año y 3 meses', 'Enero', '1 jun – 10 sep', 'B1', 'B2', '30'],
                ['Académico de 1 año', 'Abril', '1 ago – 20 oct', 'B2', 'C1', '30'],
                ['Preparación Empresarial y Comunicación, 2 años', 'Abril', '1 ago – 20 oct', 'A2~B1', 'C1', '40'],
                ['Preparación Empresarial y Comunicación, 2 años', 'Octubre', '1 mar – 10 may', 'A2~B1', 'C1', '40'],
                ['Lengua y Cultura Japonesa, 2 años', 'Abril', '1 ago – 20 oct', 'A1', 'B2', '60'],
                { c: ['Lengua y Cultura Japonesa, 2 años', 'Julio', '1 nov – 20 feb', 'A1', 'B2', '40'], dest: true },
                ['Lengua y Cultura Japonesa, 2 años', 'Octubre', '1 mar – 10 may', 'A1', 'B2', '60'],
                ['Lengua y Cultura Japonesa, 2 años', 'Enero', '1 jun – 10 sep', 'A1', 'B2', '54']
              ]
            } },
            { nota: 'Los niveles son del Marco Común Europeo (MCER). El folleto del programa de largo plazo cierra la solicitud de enero en agosto; los requisitos de admisión dicen 10 de septiembre. Esa diferencia afecta al ingreso de enero, no al de julio.' }
          ]
        },
        {
          titulo: 'Requisitos y cómo se selecciona',
          bloques: [
            { ul: [
              'Haber terminado la educación secundaria (preparatoria) o tener una calificación equivalente.',
              'Tener 17 años o más.',
              'Nivel de japonés equivalente al A1 del MCER como mínimo (varía según el programa).',
              'Poder cubrir los gastos del período de estudio en el extranjero.'
            ] },
            { p: 'La selección revisa el formulario y los documentos, y termina con una entrevista y un examen. La solicitud se envía por correo electrónico (algunos documentos se piden en físico) y la tarifa de selección se paga por transferencia bancaria o por Flywire.' }
          ]
        },
        {
          titulo: 'Costos de estudio',
          bloques: [
            { p: 'Todos los montos en yenes, con 10 % de impuesto al consumo incluido, y se pagan en un solo pago. Las comisiones de la transferencia internacional corren por cuenta del solicitante.' },
            { h: 'Primer año (todos los cursos)' },
            { tabla: {
              cols: ['Concepto', 'Yenes'],
              filas: [
                ['Tarifa por solicitud (no reembolsable)', '33,000'],
                ['Cuota de inscripción', '55,000'],
                ['Colegiatura', '750,000'],
                ['Cuota de instalaciones', '30,000'],
                ['Seguro Nacional de Salud', '22,000'],
                ['Cuota de actividades extracurriculares', '33,000'],
                ['Materiales didácticos (incluye una tableta)', '55,000'],
                ['Seguro para estudiantes internacionales', '11,000'],
                ['Examen JLPT (2 veces)', '15,000'],
                { c: ['Total del primer año', '1,004,000'], dest: true }
              ]
            } },
            { nota: 'El folleto del programa de largo plazo anota 982,000: es el mismo total sin los 22,000 del Seguro Nacional de Salud, que figura aparte en «otros costos». Si no necesito la tableta, hay que avisar con anticipación. Las tarifas de exámenes no presentados se reembolsan al terminar.' },
            { h: 'Lo que falta después del primer año' },
            { tabla: {
              cols: ['Concepto', '2 años (abril)', '1 año 9 meses (julio)', '1 año 6 meses (octubre)', '1 año 3 meses (enero)'],
              filas: [
                ['Colegiatura', '750,000', '562,500', '375,000', '187,500'],
                ['Cuota de instalaciones', '30,000', '22,500', '15,000', '7,500'],
                ['Seguro Nacional de Salud', '22,000', '16,500', '11,000', '5,500'],
                ['Materiales didácticos', '19,000', '14,250', '9,500', '4,750'],
                ['Seguro para estudiantes internacionales', '11,000', '9,600', '8,500', '5,600'],
                { c: ['Total', '832,000', '625,350', '419,000', '210,850'], dest: true }
              ]
            } },
            { p: 'Los cursos de Preparación Empresarial y de Lengua y Cultura Japonesa, de 2 años, pagan 832,000 yenes en esta segunda tabla. El Curso Académico de 1 año (abril) paga 996,500 en total.' },
            { nota: 'Mi lectura de las dos tablas: para el Curso Académico de 1 año y 9 meses serían 1,004,000 + 625,350 = 1,629,350 yenes en total, sin alojamiento ni gastos de vida. Confirmarlo en la asesoría.' },
            { h: 'Otros costos' },
            { tabla: {
              cols: ['Concepto', 'Yenes'],
              filas: [
                ['Bus limusina Aeropuerto de Kansai → Kioto', '2,800'],
                ['Seguro Nacional de Salud (1 año)', '22,000 (aprox.)'],
                ['Bicicleta (usada o nueva)', '8,000 – 20,000'],
                ['Sello (hanko)', '700'],
                ['Tarjeta SIM pospago (mensual)', '3,000 ~']
              ]
            } },
            { h: 'Gastos de vida al mes (aproximados)' },
            { tabla: {
              cols: ['Concepto', 'Folleto del programa', 'Requisitos de admisión'],
              filas: [
                ['Alquiler', '45,000 ~', 'aparte (ver alojamiento)'],
                ['Servicios (gas, agua, luz)', '8,000 ~', '6,000 ~'],
                ['Tarjeta SIM', '3,000 ~', '3,000 ~'],
                ['Alimentación', '30,000 ~', '20,000 ~'],
                ['Otros', '10,000 ~', '10,000 ~'],
                { c: ['Total', '96,000 ~', '39,000 ~ (sin alquiler)'], dest: true }
              ]
            } },
            { nota: 'Las dos guías difieren en alimentación y servicios; para presupuestar conviene usar la más alta. Los montos pueden cambiar.' }
          ]
        },
        {
          titulo: 'Alojamiento',
          bloques: [
            { p: 'La escuela ofrece tres caminos. Los precios pueden ajustarse en el futuro cercano.' },
            { ul: [
              'Opción 1, por mi cuenta: busco alojamiento sin ayuda de la escuela.',
              'Opción 2, propiedad A de la escuela: me dan 2 propiedades (A o B) reservadas por la escuela, generalmente un mes antes del curso, y no se puede pedir otra. Alquiler de unos 40,000 a 55,000 yenes al mes, ocupación individual con cocina y baño privados y Wi-Fi incluido; los servicios públicos suelen ir aparte. Por 50,000 yenes únicos se alquila el mobiliario (cama, escritorio, silla, lavadora, aire acondicionado, estufa, cortinas y refrigerador) y el futón nuevo cuesta 10,000. Hay que pagar el alquiler de al menos 6 meses por adelantado y no se puede salir en esos 6 meses; después se puede quedar hasta terminar el programa (hasta 2 años).',
              'Opción 3, búsqueda con la inmobiliaria afiliada: presupuesto, tamaño y ubicación a mi elección, con una persona a cargo que busca propiedades. Casi seguro sin amueblar y sin alquiler de muebles.'
            ] },
            { tabla: {
              cols: ['Alojamiento de la escuela', 'Yenes'],
              filas: [
                ['Cuota inicial (única vez)', '50,000'],
                ['Juego de cama / futón (única vez)', '10,000'],
                ['Alquiler, habitación individual (mensual)', '45,000 – 50,000'],
                ['Alquiler, habitación compartida (mensual)', '30,000 – 35,000']
              ]
            } },
            { h: 'Si cancelo el alojamiento' },
            { ul: [
              'Con 45 días o más antes de la fecha de ingreso: reembolso total.',
              'Entre 44 y 11 días antes: se descuenta un mes de renta.',
              'Desde 10 días antes, o después de la fecha de ingreso pero antes de llegar: se descuenta la renta desde el mes de ingreso hasta el mes del aviso, más el mes siguiente.',
              'Después de usar la habitación: se descuenta la cuota inicial y la renta hasta el segundo mes posterior al aviso.',
              'Aunque la visa se demore, la renta corre desde el mes de ingreso fijado por la escuela.',
              'Cambiar a otra residencia de la escuela solo se permite desde el sexto mes.'
            ] }
          ]
        },
        {
          titulo: 'Becas',
          bloques: [
            { p: 'Se otorgan, previa selección, a quienes tienen muy buena asistencia y rendimiento, una vez cumplidos seis meses desde el ingreso. Los montos pueden cambiar.' },
            { tabla: {
              cols: ['Beca', 'Monto', 'Duración'],
              filas: [
                ['Beca de incentivo al estudio de la JASSO (Organización de Servicios Estudiantiles de Japón)', '30,000 yenes al mes', '1 año'],
                ['Beca de la Asociación de Apoyo de la escuela', '20,000 yenes al mes', '1 año'],
                ['Beca de la escuela Kyoto Minsai', '10,000 a 15,000 yenes al mes', '6 meses'],
                ['Beca Sei kanda', 'Exención de 3 meses de colegiatura', '—']
              ]
            } }
          ]
        },
        {
          titulo: 'Trabajo a tiempo parcial',
          bloques: [
            { p: 'Según el folleto, los estudiantes pueden trabajar a tiempo parcial hasta 28 horas por semana. El salario mínimo en Kioto que indica es de 1,122 yenes por hora.' },
            { p: 'Ejemplos de trabajos: tienda de conveniencia, restaurante, centros de atención y cuidado, profesor o profesora de inglés, limpieza de hotel o recepción, empaque de alimentos y otros.' },
            { p: 'Para después de estudiar, el Curso de Preparación Empresarial y Comunicación está pensado para quien quiere trabajar en Japón, emprender allí o colaborar con empresas japonesas.' }
          ]
        },
        {
          titulo: 'Reembolso de la matrícula',
          bloques: [
            { ul: [
              'Si no se emite el Certificado de Elegibilidad: se reembolsa todo, menos la tarifa por solicitud.',
              'Si ya se emitió el COE y no se tramita la visa, no se concede o decido no viajar: se reembolsa todo, menos la tarifa por solicitud y la cuota de inscripción.',
              'Después de ingresar: no se reembolsan seis meses de colegiatura, instalaciones y seguro para estudiantes internacionales. Si me retiro antes de terminar, se reembolsa lo que corresponda por trimestres (colegiatura 187,500 y instalaciones 7,500 por cada 3 meses) y se cobra una cuota administrativa de baja de 33,000 yenes.',
              'Si no aprueban la extensión de la residencia y vuelvo a mi país: no hay reembolso, salvo que el saldo sea de tres meses o más.',
              'Si me expulsan por incumplir las leyes de Japón o el reglamento: no hay reembolso.',
              'El reembolso se hace por transferencia, dentro de un mes desde que la escuela confirma que regresé a mi país; los gastos de transferencia son del beneficiario.'
            ] }
          ]
        },
        {
          titulo: 'Sobre la escuela',
          bloques: [
            { ul: [
              'Fundada en octubre de 2001, casi 25 años recibiendo estudiantes; capacidad de 813 alumnos de más de 50 países.',
              'Máximo de 20 estudiantes por clase y equilibrio entre nacionalidades en cada grupo.',
              'Niveles: Principiante I y II, Pre-intermedio, Intermedio I y II, y Avanzado; hay un examen de nivel antes de empezar para ubicar a cada estudiante.',
              'Cuatro campus en Kioto: Tenjingawa, Nishikyogoku, Nishioji y Saiin.',
              'Actividades escolares todo el año: ceremonias de ingreso, concurso de oratoria, excursión escolar, concurso de reseñas de libros, ceremonia de la mayoría de edad y graduación en marzo; además los festivales de Kioto.',
              'Programa de corto plazo: cursos de 2 a 10 semanas por trimestres (abril, julio, octubre y enero), de lunes a jueves; los viernes son actividades extracurriculares.'
            ] }
          ]
        }
      ],
      enlaces: [
        ['Web de la escuela', 'https://www.kyotominsai.co.jp'],
        ['Grabación de la conferencia (YouTube)', 'https://www.youtube.com/watch?v=Sy4kdEjiDHw']
      ],
      fuente: 'Correo del Departamento Internacional de la escuela (diciembre de 2026) y sus cuatro documentos adjuntos: Requisitos de Admisión 2027 (Grupo A), Folleto 2027, Programa de largo plazo y Explicaciones adicionales sobre el alojamiento.'
    }
  ]
};
