/* aml-datos.js — catálogo de /aml/ (Asamblea Metropolitana de Lima). Se edita a mano.
   OJO: después del «=» va JSON estricto (comillas dobles, sin comas al final, sin comentarios),
   porque tools/indice_documentos.py lo lee para sumar los PDF a documentos.json (Marginalia).

   representacion  periodos de José ante la AML: {periodo, desde, hasta, organizacion, segmento, estado, nota}
   rendicion       informes de rendición de cuentas (lo más reciente primero):
                   {id, fecha 'AAAA-MM-DD', titulo, periodo, resumen, puntos [..], archivos [[texto, ruta dentro de aml/]]}
   sesiones        sesiones de la AML (lo más reciente primero):
                   {id, fecha 'AAAA-MM-DD' o 'AAAA-MM' o 'AAAA', fechaTexto (opcional), tipo 'Ordinaria'|'Extraordinaria'|'Instalación',
                    titulo, lugar, temas [..], participacion (lo que hice o dije), archivos [[texto, ruta]], enlaces [[texto, url]]}
   documentos      grupos de documentos: {grupo, items: [{titulo, detalle, fecha, archivo (ruta dentro de aml/) o url}]}
   eleccion        resultados de la elección de OSC 2026-2028 (Comunicado N.° 002-2026-CE)
   cronologia      hitos: [fecha, texto]
   Los PDF van en aml/documentos/ con nombre limpio y no se renombran después (Marginalia guarda notas por ruta). */
window.AML = {
  "revisado": "2026-12-02",
  "representacion": [
    {
      "periodo": "2026 – 2028",
      "desde": "2026-11-30",
      "hasta": "2028-11-29",
      "organizacion": "POLITON – Fortaleciendo la Democracia",
      "segmento": "Segmento 16 · Organizaciones de jóvenes",
      "estado": "vigente",
      "nota": "Elegida en el proceso electoral del 18 de noviembre de 2026 (Comunicado N.° 002-2026-CE)."
    },
    {
      "periodo": "2024 – 2026",
      "desde": "2024-11-30",
      "hasta": "2026-11-29",
      "organizacion": "Representante acreditado de la sociedad civil",
      "segmento": "",
      "estado": "concluido",
      "nota": "Primer periodo como representante de la sociedad civil ante la Asamblea."
    }
  ],
  "rendicion": [],
  "sesiones": [
    {
      "id": "2026-ordinaria-2",
      "fecha": "2026-09",
      "fechaTexto": "Setiembre de 2026",
      "tipo": "Ordinaria",
      "titulo": "Segunda sesión ordinaria 2026",
      "lugar": "Municipalidad Metropolitana de Lima",
      "temas": ["Planificación urbana", "Prevención ante el Fenómeno El Niño", "Seguridad ciudadana"],
      "participacion": "",
      "archivos": [],
      "enlaces": [["Nota de prensa de la Municipalidad de Lima", "https://www.gob.pe/institucion/munilima/noticias/1447693-alcalde-reggiardo-articula-acciones-de-planificacion-urbana-prevencion-ante-el-nino-y-seguridad-ciudadana-en-asamblea-metropolitana"]]
    },
    {
      "id": "2026-ordinaria-1",
      "fecha": "2026-06",
      "fechaTexto": "Primer semestre de 2026",
      "tipo": "Ordinaria",
      "titulo": "Primera sesión ordinaria 2026",
      "lugar": "Municipalidad Metropolitana de Lima",
      "temas": ["Informe del alcalde metropolitano sobre las acciones legales de la Municipalidad", "Coordinación con los alcaldes distritales"],
      "participacion": "",
      "archivos": [],
      "enlaces": [["Nota de Canal B", "https://www.canalb.pe/noticias/politica/renzo-reggiardo-afirma-que-acciones-legales-por-elecciones-avanzan-favorablemente-en-el-poder-judicial-y-el-tc"]]
    }
  ],
  "documentos": [
    {
      "grupo": "Elección de representantes 2026 – 2028",
      "items": [
        {"titulo": "Comunicado N.° 002-2026-CE · Resultados del proceso electoral de las organizaciones de la sociedad civil 2026-2028", "detalle": "Comité Electoral · 2 páginas", "fecha": "2026-11-20", "archivo": "documentos/comunicado-002-2026-ce-resultados-osc-2026-2028.pdf"},
        {"titulo": "Decreto de Alcaldía N.° 009 · Designa el Comité Electoral de la elección de representantes de la sociedad civil", "detalle": "El Peruano", "fecha": "2026-09-23", "url": "https://busquedas.elperuano.pe/dispositivo/NL/2556835-1"}
      ]
    },
    {
      "grupo": "Normas",
      "items": [
        {"titulo": "Ordenanza N.° 2497-2022 · Reglamento de conformación, instalación y funcionamiento de la Asamblea Metropolitana de Lima", "detalle": "El Peruano · norma vigente", "fecha": "2022-09-03", "url": "https://busquedas.elperuano.pe/dispositivo/NL/2101410-5"},
        {"titulo": "Ley N.° 27972 · Ley Orgánica de Municipalidades (Título XIII, régimen especial de Lima: la Asamblea Metropolitana)", "detalle": "Congreso de la República", "fecha": "2003-05-27", "url": "https://www.leyes.congreso.gob.pe/Documentos/Leyes/27972.pdf"},
        {"titulo": "Ley N.° 27867 · Ley Orgánica de Gobiernos Regionales (rige en lo no previsto por el reglamento)", "detalle": "Congreso de la República", "fecha": "2002-11-18", "url": "https://www.leyes.congreso.gob.pe/Documentos/Leyes/27867.pdf"},
        {"titulo": "Ordenanza N.° 1622 · Reglamento anterior de la Asamblea (derogado en 2022)", "detalle": "Referencia histórica", "fecha": "2012-08-11", "url": "https://vlex.com.pe/vid/municipalidad-metropolitana-lima-ordenanza-592366634"}
      ]
    },
    {
      "grupo": "Sitios oficiales",
      "items": [
        {"titulo": "Asamblea Metropolitana de Lima · página de la Municipalidad de Lima", "detalle": "munlima.gob.pe", "fecha": "", "url": "https://www.munlima.gob.pe/asamblea-metropolitana-de-lima/"},
        {"titulo": "Gerencia Regional · Programa de Gobierno Regional de Lima Metropolitana (Secretaría Técnica de la Asamblea)", "detalle": "grml.gob.pe", "fecha": "", "url": "https://grml.gob.pe/"}
      ]
    }
  ],
  "eleccion": {
    "periodo": "2026 – 2028",
    "fecha": "2026-11-18",
    "lugar": "Auditorio Taulichusco del Museo Metropolitano de Lima, Cercado de Lima",
    "horario": "10:00 a 13:00 h",
    "fuente": "documentos/comunicado-002-2026-ce-resultados-osc-2026-2028.pdf",
    "segmentos": [
      ["Organizaciones empresariales", ["Cámara de Comercio de Lima", "Coalición Coordinadora de Redes para el Desarrollo Integral Sostenible"]],
      ["Pequeños empresarios y asociaciones de comerciantes", ["Asociación de Promotores Empresariales PYMES Perú", "Corporación de Pequeños y Microempresarios del Cono Norte de Lima"]],
      ["Organizaciones empresariales de transporte urbano", ["Empresa de Transporte y Turismo Cinco Estrellas S.A."]],
      ["Sociedad civil · Lima Norte", ["Asociación Red de Líderes de Lima Metropolitana", "Red de Líderes de Lima Norte"]],
      ["Sociedad civil · Lima Centro", ["Frente Unitario de los Pueblos del Perú", "Esperantra, Pacientes como Tú"]],
      ["Sociedad civil · Lima Este", ["Central de Organizaciones Sociales de Lima Este – COS", "Asociación de Pueblos Unidos del Cono Este Lima"]],
      ["Sociedad civil · Lima Sur", ["Colectivo Lima Sur", "Frente Nacional de Defensa y Desarrollo de los Pueblos del Perú"]],
      ["Instituciones de investigación social y apoyo al desarrollo", ["Alternativa Centro de Investigación Social y Educación Popular", "SUMBI – Servicios Educativos y Propuesta Social"]],
      ["Universidades y asociaciones educativas", ["Asociación Educativa Oxford", "Red Universitaria Ambiental – Perú, Nodo UNFV", "Institución Educativa José Carlos Mariátegui La Chira"]],
      ["Colegios profesionales", ["Colegio Regional de Obstetras III Lima Callao", "Colegio de Ingenieros del Perú – Consejo Departamental de Lima", "Colegio de Nutricionistas del Perú"]],
      ["Asociaciones culturales, artísticas y deportivas", ["Movimiento Negro Francisco Congo"]],
      ["Organizaciones sociales de base de comedores populares", ["Central Distrital de Mujeres Organizadas en Comedores Populares Autogestionarios y Afines del distrito de Santa Anita"]],
      ["Organizaciones sociales de base de Vaso de Leche", ["Organización de los Comités del Vaso de Leche de Lima y Callao"]],
      ["Organizaciones laborales", ["Asociación Nacional de Periodistas del Perú"]],
      ["Organizaciones de mujeres", ["Colectivo de Mujeres Trabajando frente al Cambio Climático de San Juan de Miraflores", "Red de Mujeres Autoridades de los Gobiernos Locales y Regionales de Lima Metropolitana y Callao"]],
      ["Organizaciones de jóvenes", ["POLITON – Fortaleciendo la Democracia", "VALCRUZ"]]
    ]
  },
  "cronologia": [
    ["2003-05-27", "La Ley Orgánica de Municipalidades (Ley N.° 27972) crea la Asamblea Metropolitana de Lima dentro del régimen especial de la capital."],
    ["2012-08-11", "La Ordenanza N.° 1622 aprueba el primer reglamento de conformación, instalación y funcionamiento de la Asamblea."],
    ["2022-09-03", "Se publica la Ordenanza N.° 2497-2022, el reglamento vigente: 72 miembros, 29 de la sociedad civil, mandato de dos años."],
    ["2024-11-30", "Empieza mi primer periodo como representante de la sociedad civil (2024 – 2026)."],
    ["2026-09-23", "El Decreto de Alcaldía N.° 009 designa el Comité Electoral para elegir a los representantes 2026 – 2028."],
    ["2026-11-18", "Elección de las organizaciones de la sociedad civil en el Museo Metropolitano de Lima. POLITON es elegida en el segmento de organizaciones de jóvenes."],
    ["2026-11-20", "El Comité Electoral publica los resultados (Comunicado N.° 002-2026-CE)."],
    ["2026-11-30", "Empieza el periodo 2026 – 2028."]
  ]
}
