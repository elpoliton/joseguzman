/* japon-datos.js — catálogo de /japon/ (oportunidades en Japón: escuelas, becas, trabajo, eventos).
   Para sumar una oportunidad, agrega un objeto a OPORTUNIDADES:
   { id: 'texto-sin-espacios' (no cambiarlo: los pasos marcados se guardan por id),
     tipo: 'Escuela de idioma' | 'Beca' | 'Trabajo' | 'Evento',
     nombre, lugar, estado (texto corto), abierto: true|false,
     resumen, ofrece: [..], fechas: [['AAAA-MM-DD' o 'AAAA-MM', 'qué pasa']],
     pasos: [['título', 'detalle', 'https://… (opcional)']], enlaces: [['texto', 'https://…']], fuente }
   No van correos, teléfonos ni WhatsApp de terceros (el repo y la web son públicos). */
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
      resumen: 'Escuela de japonés en Kioto con cursos de larga duración. Tiene un Departamento Internacional que atiende en español y acompaña la admisión, la visa de estudiante y los planes de trabajo durante y después de los estudios.',
      ofrece: [
        'Cursos de japonés de larga duración, con ingreso en julio de 2027 (admisión abierta).',
        'Asesoría individual gratuita, en español y en línea, con agenda abierta para enero de 2027.',
        'Orientación sobre requisitos de admisión y visa de estudiante.',
        'Información de costos de estudio, alojamiento y vida en Japón.',
        'Orientación sobre oportunidades laborales durante y después de los estudios.'
      ],
      fechas: [
        ['2026-12-10', 'Conferencia gratuita «¿Te gustaría estudiar japonés y trabajar en Kioto?» (hay grabación)'],
        ['2027-01', 'Asesorías individuales gratuitas, en español y en línea'],
        ['2027-07', 'Inicio de los cursos de larga duración']
      ],
      pasos: [
        ['Ver la grabación de la conferencia', 'Resume los programas, el costo de vida y las opciones de trabajo en Kioto. Conviene verla antes de la asesoría.', 'https://www.youtube.com/watch?v=Sy4kdEjiDHw'],
        ['Revisar los folletos informativos', 'Llegaron adjuntos al correo de la escuela.'],
        ['Reservar la asesoría individual de enero', 'Es gratuita, en español y en línea; el enlace para reservar está en el correo de la escuela. No hace falta haber decidido.'],
        ['Llevar las preguntas a la asesoría', 'Objetivos académicos y profesionales; programa y período de ingreso; requisitos de admisión y visa; costos de estudio, alojamiento y vida; trabajo durante y después de los estudios.'],
        ['Decidir programa y período de ingreso', 'Julio de 2027 está abierto; si no llego a tiempo, preguntar por el siguiente período.'],
        ['Iniciar el proceso de admisión con anticipación', 'La escuela recomienda empezar pronto para tener tiempo de preparar la documentación y los trámites.'],
        ['Tramitar la visa de estudiante', 'Con la orientación de la escuela, una vez admitido.'],
        ['Viajar e iniciar clases', 'Ingreso de julio de 2027.']
      ],
      enlaces: [
        ['Web de la escuela', 'https://www.kyotominsai.co.jp'],
        ['Grabación de la conferencia (YouTube)', 'https://www.youtube.com/watch?v=Sy4kdEjiDHw']
      ],
      fuente: 'Correo del Departamento Internacional de la escuela, diciembre de 2026.'
    }
  ]
};
