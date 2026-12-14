/* actividades-datos.js — catálogo de /actividades/ (se edita a mano).
   ACTIVIDADES: cada evento, taller, congreso, representación o logro.
     id        único, sin espacios (se usa en el enlace …/actividades/#a=<id>)
     inicio    'AAAA-MM-DD' (o 'AAAA-MM' / 'AAAA' si no hay día exacto) · fin: igual, opcional
     tipo      Taller · Ponencia · Congreso · Evento académico · Representación · Formación · Logro
     rol, lugar, organiza, horario, resumen, puntos (lista), enlaces [[texto, url]]
     media     { video: 'archivo.mp4', fotos: ['x.jpg'], afiches: ['y.jpg'] } en actividades/media/<id>/ (cada imagen con su miniatura -p.jpg)
     certificados  ids de CERTIFICADOS · instagram: códigos de publicaciones (la parte de instagram.com/p/<código>/)
     ponencia  id de una ponencia de assets/ponencias.js (para enlazarla)
   Las ponencias de assets/ponencias.js entran solas al calendario como «Exposición».
   CERTIFICADOS: archivo PDF en actividades/certificados/ con su vista <nombre>.jpg y <nombre>-p.jpg (pdftoppm). */
window.ACTIVIDADES = [
  {
    id: 'congreso-modelo-up-2026', inicio: '2026-12-14', fin: '2026-12-16', tipo: 'Congreso', rol: 'Diputado por Puno · Bancada Progresista',
    titulo: 'Congreso Modelo UP 2026',
    lugar: 'Universidad del Pacífico, Lima', organiza: 'Facultad de Derecho de la Universidad del Pacífico y Círculo de Derecho Constitucional UP',
    resumen: 'Primera edición de esta simulación legislativa para estudiantes de Derecho, Ciencia Política, Economía y carreras afines, con el nuevo Congreso bicameral: Cámara de Diputados, Senado y Conferencia Bicameral.',
    puntos: ['Etapa preliminar: proyectos de ley y conclusiones de investigación (2 al 27 de noviembre) y consolidación de proyectos (30 de noviembre al 11 de diciembre).',
      'Etapa presencial: instalación de la Legislatura, comisiones y plenos (14 y 15 de diciembre), y plenos finales, clausura y premiación (16 de diciembre).',
      'Mi rol: diputado por Puno de la Bancada Progresista (código público Individual 14), en la Comisión de Constitución y Reglamento, comisión principal del caso de la Ley Marco de Descentralización y Gobierno Territorial.'],
    enlaces: [['Mi preparación y documentos', 'https://politon.pe/joseguzman/congresoup26/'], ['Sitio del Congreso Modelo UP', 'https://congresomodelo.up.edu.pe/']]
  },
  {
    id: 'politologo-unmsm', inicio: '2026-11-23', tipo: 'Logro', rol: 'Titulado',
    titulo: 'Politólogo por la Universidad Nacional Mayor de San Marcos',
    lugar: 'Universidad Nacional Mayor de San Marcos', organiza: 'Escuela de Ciencia Política, UNMSM',
    resumen: 'Obtuve el título de politólogo en San Marcos, tras sustentar mi tesis de licenciatura.',
    ponencia: 'sustentacion-tesis-fdcp', instagram: ['DgHBZT0EbhI']
  },
  {
    id: 'conferencia-ucv-rol-del-abogado', inicio: '2026-11-14', tipo: 'Evento académico', rol: 'Asistente',
    titulo: 'Conferencia Magistral para Estudiantes de Modalidad Semipresencial',
    lugar: 'Universidad César Vallejo, Campus Lima Este', organiza: 'Escuela Profesional de Derecho, Universidad César Vallejo',
    resumen: 'Conferencia sobre el rol del abogado en la sociedad, para estudiantes de Derecho de la modalidad semipresencial.',
    certificados: ['ucv-conferencia-magistral-2026']
  },
  {
    id: 'ruta-del-poder-local', inicio: '2026-10-21', tipo: 'Taller', rol: 'Tallerista · taller dirigido por POLITON',
    titulo: 'La ruta del poder local: herramientas ciudadanas para incidir en las decisiones del barrio',
    lugar: 'Museo de Arte de Lima (MALI), Cercado de Lima', horario: '15:00 a 18:00 h',
    organiza: '11.° Festival Internacional de Intervenciones Urbanas (FIIU 11) «El poder de lo local», organizado por Ocupa Tu Calle',
    resumen: '¿Cómo transformar la queja vecinal en una propuesta urbana real ante las municipalidades? Un taller interactivo, con una dinámica de «estaciones», para que colectivos, jóvenes y vecinos manejen herramientas técnico-legales y gestionen su territorio.',
    puntos: ['Acceso a la información pública: cómo formular la solicitud.', 'Presupuesto participativo: priorizar proyectos de inversión pública.',
      'Audiencias vecinales y CCLD: mapear y usar estos espacios.', 'Consejos de Participación Juvenil.', 'Iniciativa ciudadana y Ley N.° 26300: impulsar proyectos de ordenanza.',
      'Los equipos convirtieron problemas del barrio (residuos, áreas verdes, cuidado infantil) en propuestas para presentar a la municipalidad.'],
    media: { video: 'video-taller.mp4', fotos: ['taller-1.jpg', 'taller-2.jpg', 'taller-3.jpg', 'taller-4.jpg'], afiches: ['afiche-taller.jpg', 'afiche-festival.jpg', 'afiche-talleres.jpg'] },
    certificados: ['fiiu11-tallerista'], instagram: ['Devuj1PkdNB'], ponencia: 'la-ruta-del-poder-local'
  },
  {
    id: 'premio-lider-politico-juvenil-2025', inicio: '2025-05-29', tipo: 'Logro', rol: 'Reconocido',
    titulo: 'Diploma de Honor «Líder Político Juvenil» · Premios Líder Perú 2025',
    lugar: 'Lima', organiza: 'Premios Líder Perú',
    resumen: 'Recibí el Diploma de Honor, el trofeo y la medalla como Líder Político Juvenil, en mi calidad de Secretario Nacional de Juventudes del Partido Político PROGRESEMOS.',
    media: { fotos: ['premio.jpg'] }
  },
  {
    id: 'asamblea-metropolitana-lima', inicio: '2024-11-30', fin: '2026-11-29', tipo: 'Representación', rol: 'Representante acreditado de la sociedad civil',
    titulo: 'Asamblea Metropolitana de Lima (2024 – 2026)', lugar: 'Municipalidad Metropolitana de Lima',
    resumen: 'Segundo periodo como representante de la sociedad civil ante el órgano consultivo y de concertación de Lima Metropolitana.',
    enlaces: [['Mi espacio de la Asamblea Metropolitana', 'https://politon.pe/joseguzman/aml/']]
  },
  {
    id: 'eleccion-aml-2026', inicio: '2026-11-18', tipo: 'Representación', rol: 'Organización elegida · segmento de organizaciones de jóvenes',
    titulo: 'POLITON, elegida ante la Asamblea Metropolitana de Lima 2026 – 2028', lugar: 'Auditorio Taulichusco, Museo Metropolitano de Lima', organiza: 'Comité Electoral · Gobierno Regional Metropolitano de Lima',
    resumen: 'En la elección de representantes de las organizaciones de la sociedad civil, POLITON – Fortaleciendo la Democracia fue elegida en el segmento 16 (organizaciones de jóvenes) para el periodo del 30 de noviembre de 2026 al 29 de noviembre de 2028.',
    enlaces: [['Rendición de cuentas y documentos', 'https://politon.pe/joseguzman/aml/'], ['Comunicado N.° 002-2026-CE (PDF)', 'https://politon.pe/joseguzman/aml/documentos/comunicado-002-2026-ce-resultados-osc-2026-2028.pdf']]
  },
  {
    id: 'asamblea-metropolitana-lima-2022', inicio: '2022-11-30', fin: '2024-11-29', tipo: 'Representación', rol: 'Representante de la sociedad civil',
    titulo: 'Asamblea Metropolitana de Lima (2022 – 2024)', lugar: 'Municipalidad Metropolitana de Lima',
    resumen: 'Mi primer periodo como representante de la sociedad civil ante la Asamblea Metropolitana de Lima.',
    enlaces: [['Mi espacio de la Asamblea Metropolitana', 'https://politon.pe/joseguzman/aml/']]
  },
  {
    id: 'presupuesto-participativo-lima', inicio: '2022-11-28', fin: '2024', tipo: 'Representación', rol: 'Representante de la sociedad civil',
    titulo: 'Presupuesto Participativo de Lima Metropolitana', lugar: 'Municipalidad Metropolitana de Lima',
    resumen: 'Elegido el 28 de noviembre de 2022 como representante de las organizaciones de la sociedad civil ante el equipo técnico del Presupuesto Participativo.'
  },
  {
    id: 'transparencia-unmsm', inicio: '2023', fin: '2024', tipo: 'Representación', rol: 'Impulsor',
    titulo: 'Transparencia universitaria en San Marcos', lugar: 'Universidad Nacional Mayor de San Marcos',
    resumen: 'Plataforma de rendición de cuentas de la UNMSM y seguimiento al Comité Electoral Universitario.'
  },
  {
    id: 'foro-juventudes-cumbre-americas', inicio: '2022', tipo: 'Evento académico', rol: 'Participante',
    titulo: 'Foro de Juventudes hacia la IX Cumbre de las Américas', resumen: 'Participación en el espacio de juventudes previo a la Cumbre.'
  },
  {
    id: 'parlamento-joven', inicio: '2020', tipo: 'Formación', rol: 'Participante',
    titulo: 'Parlamento Joven', organiza: 'Congreso de la República', resumen: 'Programa de formación y participación juvenil del Congreso.'
  },
  {
    id: 'libre-razon', inicio: '2020', tipo: 'Formación', rol: 'Participante',
    titulo: 'Libre Razón', resumen: 'Bootcamp de formación de jóvenes líderes.'
  },
  {
    id: 'cumbre-comunicacion-politica-2018', inicio: '2018', tipo: 'Congreso', rol: 'Participante con la delegación peruana',
    titulo: 'XIII Cumbre Mundial de Comunicación Política', lugar: 'Lima'
  },
  {
    id: 'congreso-murcia-2018', inicio: '2018', tipo: 'Ponencia', rol: 'Ponente',
    titulo: 'Congreso en Murcia sobre la subrepresentación de las juventudes', lugar: 'Murcia, España'
  }
];

window.CERTIFICADOS = [
  { id: 'fiiu11-tallerista', titulo: 'Certificado de participación como tallerista', otorga: 'Festival Internacional de Intervenciones Urbanas, FIIU 11 · Sistema Urbano',
    fecha: '2026-11-25', detalle: '11.ª edición del FIIU Fest, del 20 al 25 de octubre de 2026, Lima.', archivo: 'certificado-fiiu11-tallerista.pdf', actividad: 'ruta-del-poder-local' },
  { id: 'ucv-conferencia-magistral-2026', titulo: 'Certificado de asistencia: Conferencia Magistral', otorga: 'Universidad César Vallejo · Escuela Profesional de Derecho, Campus Lima Este',
    fecha: '2026-11-14', detalle: 'Sobre el rol del abogado en la sociedad. Registro 18351-DG-2026.', archivo: 'certificado-ucv-conferencia-magistral-2026.pdf', actividad: 'conferencia-ucv-rol-del-abogado' }
];
