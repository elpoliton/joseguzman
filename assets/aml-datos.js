/* aml-datos.js — catálogo de /aml/ (Asamblea Metropolitana de Lima). Se edita a mano.
   OJO: después del «=» va JSON estricto (comillas dobles, sin comas al final, sin comentarios),
   porque tools/indice_documentos.py lo lee para sumar los PDF a documentos.json (Marginalia).

   representacion  periodos de José ante la AML: {periodo, desde, hasta, organizacion, segmento, estado, nota}
   rendicion       informes de rendición de cuentas (lo más reciente primero):
                   {id, fecha 'AAAA-MM-DD', titulo, periodo, resumen, puntos [..], archivos [[texto, ruta dentro de aml/]]}
   sesiones        sesiones de la AML (lo más reciente primero):
                   {id, fecha 'AAAA-MM-DD' o 'AAAA-MM' o 'AAAA', fechaTexto (opcional), tipo 'Ordinaria'|'Extraordinaria'|'Instalación',
                    titulo, lugar, temas [..], participacion (lo que hice o dije), archivos [[texto, ruta]], enlaces [[texto, url]]}
   propuestas      mis propuestas normativas: {id, fecha, tipo, version, estado, titulo, resumen, puntos [..], calendario [[hito, fecha]], vias [{titulo, icono, estado, texto, pasos}], archivos [[texto, ruta]]}
   documentos      grupos de documentos: {grupo, items: [{titulo, detalle, fecha, archivo (ruta dentro de aml/) o url}]}
   eleccion        resultados de la elección de OSC 2026-2028 (Comunicado N.° 002-2026-CE)
   cronologia      hitos: [fecha, texto]
   agenda          mi plan de gestión: objetivos, ejes [{id, titulo, icono, objetivo, acciones [{titulo, detalle, herramienta, base, estado}]}],
                   herramientas [[titulo, detalle]]. estado: «Por iniciar» · «En curso» · «Logrado» (tablero de compromisos)
   distritos       los 43 distritos y su Consejo Distrital de Participación de la Juventud:
                   [distrito, estado, fuente]. estado: «ordenanza» (creado por ordenanza) · «activo» (verificado en funciones) · «" (sin información)
   El buzón ciudadano guarda en Firestore (aml-aportes y aml-contactos); se modera en /aml/moderar/. Reglas: ver CLAUDE.md.
   Los PDF van en aml/documentos/ con nombre limpio y no se renombran después (Marginalia guarda notas por ruta). */
window.AML = {
 "revisado": "2026-12-08",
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
   "nota": "Segundo periodo como representante de la sociedad civil ante la Asamblea."
  },
  {
   "periodo": "2022 – 2024",
   "desde": "2022-11-30",
   "hasta": "2024-11-29",
   "organizacion": "Representante de la sociedad civil",
   "segmento": "",
   "estado": "concluido",
   "nota": "Mi primer periodo ante la Asamblea Metropolitana de Lima."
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
   "temas": [
    "Planificación urbana",
    "Prevención ante el Fenómeno El Niño",
    "Seguridad ciudadana"
   ],
   "participacion": "",
   "archivos": [],
   "enlaces": [
    [
     "Nota de prensa de la Municipalidad de Lima",
     "https://www.gob.pe/institucion/munilima/noticias/1447693-alcalde-reggiardo-articula-acciones-de-planificacion-urbana-prevencion-ante-el-nino-y-seguridad-ciudadana-en-asamblea-metropolitana"
    ]
   ]
  },
  {
   "id": "2026-ordinaria-1",
   "fecha": "2026-06",
   "fechaTexto": "Primer semestre de 2026",
   "tipo": "Ordinaria",
   "titulo": "Primera sesión ordinaria 2026",
   "lugar": "Municipalidad Metropolitana de Lima",
   "temas": [
    "Informe del alcalde metropolitano sobre las acciones legales de la Municipalidad",
    "Coordinación con los alcaldes distritales"
   ],
   "participacion": "",
   "archivos": [],
   "enlaces": [
    [
     "Nota de Canal B",
     "https://www.canalb.pe/noticias/politica/renzo-reggiardo-afirma-que-acciones-legales-por-elecciones-avanzan-favorablemente-en-el-poder-judicial-y-el-tc"
    ]
   ]
  }
 ],
 "documentos": [
  {
   "grupo": "Asamblea Ciudadana · San Juan de Lurigancho",
   "items": [
    {
     "titulo": "Proyecto «Asamblea Ciudadana de San Juan de Lurigancho · Tantanakuy» (v1)",
     "detalle": "Metodología, aliados, cronograma y recursos · 6 páginas",
     "fecha": "2026-12-08",
     "archivo": "documentos/proyecto-asamblea-ciudadana-sjl-v1.pdf"
    },
    {
     "titulo": "Carta N.° 012-2026 · Propuesta de coorganización a la Municipalidad de San Juan de Lurigancho",
     "detalle": "Por presentar en enero de 2027",
     "fecha": "2026-12-08",
     "archivo": "documentos/carta-012-2026-politon-aml-municipalidad-sjl-v1.pdf"
    },
    {
     "titulo": "Carta N.° 013-2026 · Pedido de apoyo al campus San Juan de Lurigancho de la Universidad César Vallejo",
     "detalle": "Por presentar en enero de 2027",
     "fecha": "2026-12-08",
     "archivo": "documentos/carta-013-2026-politon-aml-ucv-campus-sjl-v1.pdf"
    },
    {
     "titulo": "Carta N.° 014-2026 · Comunicación a la Secretaría Técnica de la Asamblea Metropolitana",
     "detalle": "Por presentar en enero de 2027",
     "fecha": "2026-12-08",
     "archivo": "documentos/carta-014-2026-politon-aml-secretaria-tecnica-v1.pdf"
    },
    {
     "titulo": "Carta N.° 015-2026 · Modelo de invitación a las organizaciones del distrito",
     "detalle": "Modelo",
     "fecha": "2026-12-08",
     "archivo": "documentos/carta-015-2026-politon-aml-invitacion-organizaciones-v1.pdf"
    }
   ]
  },
  {
   "grupo": "Mis propuestas normativas",
   "items": [
    {
     "titulo": "Proyecto de ordenanza · Calendario Metropolitano Único de Participación Ciudadana y Plataforma «Lima Participa» (v2: vía institucional y vía ciudadana)",
     "detalle": "Borrador para consulta ciudadana · 16 páginas",
     "fecha": "2026-12-02",
     "archivo": "documentos/proyecto-ordenanza-calendario-unico-participacion-v2.pdf"
    },
    {
     "titulo": "Iniciativa ciudadana (Ley N.° 26300) · Hoja de ruta para presentar la ordenanza con firmas (v1)",
     "detalle": "Firmas necesarias, pasos, cronograma 2027, memorial, hoja para quien firma y guion de voluntarios · 10 páginas",
     "fecha": "2026-12-02",
     "archivo": "documentos/iniciativa-ciudadana-calendario-unico-hoja-de-ruta-v1.pdf"
    },
    {
     "titulo": "Proyecto de ordenanza · Calendario Metropolitano Único de Participación Ciudadana y Plataforma «Lima Participa» (v1)",
     "detalle": "Borrador para consulta ciudadana · 16 páginas",
     "fecha": "2026-12-02",
     "archivo": "documentos/proyecto-ordenanza-calendario-unico-participacion-v1.pdf"
    }
   ]
  },
  {
   "grupo": "Guías ciudadanas",
   "items": [
    {
     "titulo": "Guía ciudadana · Pide información pública y defiende tu derecho: de la solicitud al Tribunal de Transparencia y al Poder Judicial (v1)",
     "detalle": "Plazos, pasos, modelos de solicitud y de apelación · 6 páginas",
     "fecha": "2026-12-02",
     "archivo": "documentos/guia-acceso-informacion-publica-v1.pdf"
    }
   ]
  },
  {
   "grupo": "Elección de representantes 2026 – 2028",
   "items": [
    {
     "titulo": "Comunicado N.° 002-2026-CE · Resultados del proceso electoral de las organizaciones de la sociedad civil 2026-2028",
     "detalle": "Comité Electoral · 2 páginas",
     "fecha": "2026-11-20",
     "archivo": "documentos/comunicado-002-2026-ce-resultados-osc-2026-2028.pdf"
    },
    {
     "titulo": "Decreto de Alcaldía N.° 009 · Designa el Comité Electoral de la elección de representantes de la sociedad civil",
     "detalle": "El Peruano",
     "fecha": "2026-09-23",
     "url": "https://busquedas.elperuano.pe/dispositivo/NL/2556835-1"
    }
   ]
  },
  {
   "grupo": "Normas",
   "items": [
    {
     "titulo": "Ordenanza N.° 2497-2022 · Reglamento de conformación, instalación y funcionamiento de la Asamblea Metropolitana de Lima",
     "detalle": "El Peruano · norma vigente",
     "fecha": "2022-09-03",
     "url": "https://busquedas.elperuano.pe/dispositivo/NL/2101410-5"
    },
    {
     "titulo": "Ley N.° 29973 · Ley General de la Persona con Discapacidad",
     "detalle": "Congreso de la República",
     "fecha": "2012-12-24",
     "url": "https://www3.congreso.gob.pe/Docs/DefensoriaMujer/files/normas-legales/ley_29973_-ley_gral_de_la_persona_con_discapacidad.pdf"
    },
    {
     "titulo": "Ley N.° 27972 · Ley Orgánica de Municipalidades (Título XIII, régimen especial de Lima: la Asamblea Metropolitana)",
     "detalle": "Congreso de la República",
     "fecha": "2003-05-27",
     "url": "https://www.leyes.congreso.gob.pe/Documentos/Leyes/27972.pdf"
    },
    {
     "titulo": "Ley N.° 27867 · Ley Orgánica de Gobiernos Regionales (rige en lo no previsto por el reglamento)",
     "detalle": "Congreso de la República",
     "fecha": "2002-11-18",
     "url": "https://www.leyes.congreso.gob.pe/Documentos/Leyes/27867.pdf"
    },
    {
     "titulo": "Ordenanza N.° 1622 · Reglamento anterior de la Asamblea (derogado en 2022)",
     "detalle": "Referencia histórica",
     "fecha": "2012-08-11",
     "url": "https://vlex.com.pe/vid/municipalidad-metropolitana-lima-ordenanza-592366634"
    }
   ]
  },
  {
   "grupo": "Juventudes",
   "items": [
    {
     "titulo": "Ordenanza N.° 561-MDCH · Crea el Consejo Distrital de Participación de la Juventud de Chorrillos (cita la Ordenanza N.° 462-MML)",
     "detalle": "El Peruano",
     "fecha": "2026-11-04",
     "url": "https://busquedas.elperuano.pe/dispositivo/NL/2571417-1"
    },
    {
     "titulo": "Ordenanza N.° 642-MSI · Crea el Consejo Distrital de Participación de la Juventud de San Isidro",
     "detalle": "El Peruano",
     "fecha": "",
     "url": "https://busquedas.elperuano.pe/dispositivo/NL/2565512-1"
    },
    {
     "titulo": "Sistema Metropolitano de Promoción y Gestión de Políticas de Juventud (experiencia de Lima)",
     "detalle": "OIDP",
     "fecha": "",
     "url": "https://www.oidp.net/docs/repo/doc921.pdf"
    }
   ]
  },
  {
   "grupo": "Sitios oficiales",
   "items": [
    {
     "titulo": "Asamblea Metropolitana de Lima · página de la Municipalidad de Lima",
     "detalle": "munlima.gob.pe",
     "fecha": "",
     "url": "https://www.munlima.gob.pe/asamblea-metropolitana-de-lima/"
    },
    {
     "titulo": "Gerencia Regional · Programa de Gobierno Regional de Lima Metropolitana (Secretaría Técnica de la Asamblea)",
     "detalle": "grml.gob.pe",
     "fecha": "",
     "url": "https://grml.gob.pe/"
    }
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
   [
    "Organizaciones empresariales",
    [
     "Cámara de Comercio de Lima",
     "Coalición Coordinadora de Redes para el Desarrollo Integral Sostenible"
    ]
   ],
   [
    "Pequeños empresarios y asociaciones de comerciantes",
    [
     "Asociación de Promotores Empresariales PYMES Perú",
     "Corporación de Pequeños y Microempresarios del Cono Norte de Lima"
    ]
   ],
   [
    "Organizaciones empresariales de transporte urbano",
    [
     "Empresa de Transporte y Turismo Cinco Estrellas S.A."
    ]
   ],
   [
    "Sociedad civil · Lima Norte",
    [
     "Asociación Red de Líderes de Lima Metropolitana",
     "Red de Líderes de Lima Norte"
    ]
   ],
   [
    "Sociedad civil · Lima Centro",
    [
     "Frente Unitario de los Pueblos del Perú",
     "Esperantra, Pacientes como Tú"
    ]
   ],
   [
    "Sociedad civil · Lima Este",
    [
     "Central de Organizaciones Sociales de Lima Este – COS",
     "Asociación de Pueblos Unidos del Cono Este Lima"
    ]
   ],
   [
    "Sociedad civil · Lima Sur",
    [
     "Colectivo Lima Sur",
     "Frente Nacional de Defensa y Desarrollo de los Pueblos del Perú"
    ]
   ],
   [
    "Instituciones de investigación social y apoyo al desarrollo",
    [
     "Alternativa Centro de Investigación Social y Educación Popular",
     "SUMBI – Servicios Educativos y Propuesta Social"
    ]
   ],
   [
    "Universidades y asociaciones educativas",
    [
     "Asociación Educativa Oxford",
     "Red Universitaria Ambiental – Perú, Nodo UNFV",
     "Institución Educativa José Carlos Mariátegui La Chira"
    ]
   ],
   [
    "Colegios profesionales",
    [
     "Colegio Regional de Obstetras III Lima Callao",
     "Colegio de Ingenieros del Perú – Consejo Departamental de Lima",
     "Colegio de Nutricionistas del Perú"
    ]
   ],
   [
    "Asociaciones culturales, artísticas y deportivas",
    [
     "Movimiento Negro Francisco Congo"
    ]
   ],
   [
    "Organizaciones sociales de base de comedores populares",
    [
     "Central Distrital de Mujeres Organizadas en Comedores Populares Autogestionarios y Afines del distrito de Santa Anita"
    ]
   ],
   [
    "Organizaciones sociales de base de Vaso de Leche",
    [
     "Organización de los Comités del Vaso de Leche de Lima y Callao"
    ]
   ],
   [
    "Organizaciones laborales",
    [
     "Asociación Nacional de Periodistas del Perú"
    ]
   ],
   [
    "Organizaciones de mujeres",
    [
     "Colectivo de Mujeres Trabajando frente al Cambio Climático de San Juan de Miraflores",
     "Red de Mujeres Autoridades de los Gobiernos Locales y Regionales de Lima Metropolitana y Callao"
    ]
   ],
   [
    "Organizaciones de jóvenes",
    [
     "POLITON – Fortaleciendo la Democracia",
     "VALCRUZ"
    ]
   ]
  ]
 },
 "cronologia": [
  [
   "2003-05-27",
   "La Ley Orgánica de Municipalidades (Ley N.° 27972) crea la Asamblea Metropolitana de Lima dentro del régimen especial de la capital."
  ],
  [
   "2012-08-11",
   "La Ordenanza N.° 1622 aprueba el primer reglamento de conformación, instalación y funcionamiento de la Asamblea."
  ],
  [
   "2022-09-03",
   "Se publica la Ordenanza N.° 2497-2022, el reglamento vigente: 72 miembros, 29 de la sociedad civil, mandato de dos años."
  ],
  [
   "2022-11-30",
   "Empieza mi primer periodo como representante de la sociedad civil ante la Asamblea (2022 – 2024)."
  ],
  [
   "2024-11-30",
   "Empieza mi segundo periodo como representante de la sociedad civil (2024 – 2026)."
  ],
  [
   "2026-09-23",
   "El Decreto de Alcaldía N.° 009 designa el Comité Electoral para elegir a los representantes 2026 – 2028."
  ],
  [
   "2026-11-18",
   "Elección de las organizaciones de la sociedad civil en el Museo Metropolitano de Lima. POLITON es elegida en el segmento de organizaciones de jóvenes."
  ],
  [
   "2026-11-20",
   "El Comité Electoral publica los resultados (Comunicado N.° 002-2026-CE)."
  ],
  [
   "2026-11-30",
   "Empieza el periodo 2026 – 2028."
  ],
  [
   "2026-12-02",
   "Publico para consulta ciudadana el proyecto de ordenanza del Calendario Metropolitano Único de Participación Ciudadana y la plataforma «Lima Participa»."
  ],
  [
   "2026-12-02",
   "Publico la versión 2 del proyecto y la hoja de ruta para presentarlo también por iniciativa ciudadana, con firmas de más del 1 % de los electores de Lima (Ley N.° 26300)."
  ],
  [
   "2026-12-02",
   "Publico la guía ciudadana para pedir información pública, apelar ante el Tribunal de Transparencia y acudir al Poder Judicial, y sumo a mi agenda las Casas de la Juventud, la formación de los representantes y un espacio de coordinación antes de cada sesión."
  ],
  [
   "2027-03-20",
   "Primera Asamblea Ciudadana, en San Juan de Lurigancho (fecha propuesta, por confirmar con los aliados)."
  ]
 ],
 "agenda": {
  "lema": "Una gestión abierta 360: con las juventudes, con las personas con discapacidad y con toda la ciudadanía.",
  "objetivos": [
   [
    "Juventudes",
    "Representar a las juventudes de Lima y recuperar los espacios que les corresponden: la Subgerencia de la Juventud, el Consejo Metropolitano de Participación de la Juventud y los consejos distritales de los 43 distritos."
   ],
   [
    "Inclusión",
    "Que se cumpla la Ley General de la Persona con Discapacidad (Ley N.° 29973): la cuota laboral en las municipalidades y espacios públicos accesibles."
   ]
  ],
  "ejes": [
   {
    "id": "juventudes",
    "titulo": "Juventudes",
    "icono": "FaUsers",
    "objetivo": "Representar a las juventudes y recuperar su institucionalidad en Lima Metropolitana.",
    "acciones": [
     {
      "titulo": "Restituir la Subgerencia de la Juventud",
      "detalle": "Proponer a la Asamblea un acuerdo que recomiende al Concejo Metropolitano modificar el Reglamento de Organización y Funciones para recuperar la Subgerencia de la Juventud, con funciones, equipo y presupuesto propios.",
      "herramienta": "Propuesta concertada y acuerdo de la Asamblea dirigido al Concejo",
      "base": "Ordenanza N.° 2497-2022, arts. 3, 27 y 37; ROF de la Municipalidad de Lima",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Casas de la Juventud con cultura y deporte",
      "detalle": "Una red de Casas de la Juventud en las cuatro Limas, con talleres culturales, escuelas deportivas y sede para los consejos y las organizaciones juveniles: piloto en 2027 en infraestructura municipal existente y presupuesto propio desde 2028.",
      "herramienta": "Solicitud a la Alcaldía por mesa de partes y propuesta en la opinión de la Asamblea sobre el presupuesto participativo",
      "base": "Ordenanza N.° 462-MML; Ley N.° 28056; Ordenanza N.° 2497-2022, art. 36",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Fortalecer el Consejo Metropolitano de Participación de la Juventud",
      "detalle": "Invitarlo a las sesiones de la Asamblea con voz, impulsar su plan de trabajo, su secretaría técnica y su presupuesto, y reactivar el Sistema Metropolitano de Promoción y Gestión de Políticas de Juventud.",
      "herramienta": "Invitación con voz y comisión de trabajo",
      "base": "Ordenanza N.° 462-MML y Decreto de Alcaldía N.° 06-2022-MML; Ordenanza N.° 2497-2022, arts. 8 y 38",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Activar los consejos distritales de participación de la juventud en los 43 distritos",
      "detalle": "Mapa público del estado de cada consejo, pedido de información a las 43 municipalidades, modelo de ordenanza para los distritos que no lo tienen y acompañamiento junto con la SENAJU.",
      "herramienta": "Tablero público, solicitudes de acceso a la información y mesa con alcaldes distritales",
      "base": "Ordenanza N.° 462-MML, art. 30; Ley N.° 27806",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Agenda joven en la planificación de Lima",
      "detalle": "Que el Presupuesto Participativo y el Plan Regional de Desarrollo Concertado incluyan proyectos para juventudes, cuando la Asamblea emita su opinión sobre ellos.",
      "herramienta": "Opinión consultiva de la Asamblea",
      "base": "Ordenanza N.° 2497-2022, art. 36",
      "estado": "Por iniciar"
     }
    ]
   },
   {
    "id": "discapacidad",
    "titulo": "Personas con discapacidad",
    "icono": "FaHandsHelping",
    "objetivo": "Que la Ley N.° 29973 se cumpla en las municipalidades de Lima.",
    "acciones": [
     {
      "titulo": "Cuota laboral del 5 % en las municipalidades",
      "detalle": "Pedir a la Municipalidad de Lima y a las 42 municipalidades distritales el número de trabajadores con discapacidad frente al total de su planilla, publicar el resultado y proponer un plan para cerrar la brecha, con CONADIS y SERVIR.",
      "herramienta": "Pedidos de información y reporte público",
      "base": "Ley N.° 29973, art. 49",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Espacios municipales accesibles",
      "detalle": "Revisión ciudadana de accesibilidad de los locales municipales, empezando por donde sesiona la Asamblea, y seguimiento de las mejoras.",
      "herramienta": "Comisión de trabajo y asesoría de especialistas",
      "base": "Ley N.° 29973, arts. 15 y 16",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Una OMAPED activa en cada distrito",
      "detalle": "Mapa de las Oficinas Municipales de Atención a la Persona con Discapacidad de los 43 distritos: si existen, qué atienden y con qué presupuesto.",
      "herramienta": "Pedidos de información y tablero público",
      "base": "Ley N.° 29973, arts. 69 y 70",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Sesiones accesibles",
      "detalle": "Pedir intérprete de lengua de señas, documentos en formatos accesibles y transmisión con subtítulos en las sesiones de la Asamblea.",
      "herramienta": "Pedido a la Secretaría Técnica",
      "base": "Ley N.° 29973; Ordenanza N.° 2497-2022, art. 34",
      "estado": "Por iniciar"
     }
    ]
   },
   {
    "id": "abierta",
    "titulo": "Gestión abierta 360",
    "icono": "FaCommentDots",
    "objetivo": "Que cualquier persona pueda ver, opinar y seguir lo que hago con el mandato.",
    "acciones": [
     {
      "titulo": "Asambleas Ciudadanas en los distritos",
      "detalle": "Jornadas abiertas en las que vecinos y organizaciones construyen y votan su agenda para llevarla a la Asamblea Metropolitana, con seguimiento público a los 90 días. La primera, en San Juan de Lurigancho (propuesta: sábado 20 de marzo de 2027); luego, una en cada una de las cuatro Limas.",
      "herramienta": "Asamblea Ciudadana · Tantanakuy",
      "base": "Ordenanza N.° 2497-2022, art. 27; Ley N.° 27783, art. 17",
      "estado": "En curso"
     },
     {
      "titulo": "Buzón ciudadano con respuesta pública",
      "detalle": "Comentarios, sugerencias, propuestas y alertas de la ciudadanía, publicados con mi respuesta.",
      "herramienta": "Buzón de esta página",
      "base": "Ordenanza N.° 2497-2022, art. 27",
      "estado": "En curso"
     },
     {
      "titulo": "Tablero de compromisos",
      "detalle": "El estado de cada compromiso de esta agenda, actualizado después de cada sesión.",
      "herramienta": "Esta página",
      "base": "",
      "estado": "En curso"
     },
     {
      "titulo": "Informe tras cada periodo de sesiones",
      "detalle": "Informe escrito de lo que hice, publicado aquí y presentado a la Asamblea de Delegados-Electores.",
      "herramienta": "Rendición de cuentas",
      "base": "Ordenanza N.° 2497-2022, art. 27",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Encuentros con las organizaciones",
      "detalle": "Reuniones con los delegados-electores y con organizaciones juveniles y de personas con discapacidad antes de cada sesión.",
      "herramienta": "Convocatoria a delegados-electores",
      "base": "Ordenanza N.° 2497-2022, art. 28",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Calendario único de participación ciudadana",
      "detalle": "Proponer una ordenanza metropolitana con fechas únicas para las audiencias de rendición de cuentas, el presupuesto participativo, los CCL, los consejos de la juventud y la elección de representantes, con una plataforma única «Lima Participa» y una sola campaña de difusión.",
      "herramienta": "Proyecto de ordenanza en consulta ciudadana, propuesta concertada ante la Asamblea e iniciativa ciudadana con firmas (Ley N.° 26300)",
      "base": "Constitución, art. 197; Ley N.° 27972, arts. 114 y 119-A; Ley N.° 26300, art. 2",
      "estado": "En curso"
     },
     {
      "titulo": "Formación para los representantes de la sociedad civil",
      "detalle": "Pedir a la Municipalidad un programa de formación en liderazgo, gestión pública, presupuesto, transparencia y vigilancia ciudadana para los representantes ante la Asamblea, abierto a los CCL y a los consejos de la juventud.",
      "herramienta": "Solicitud a la Alcaldía por mesa de partes, con adhesión de otros representantes",
      "base": "Ley N.° 27783, art. 17; Ordenanza N.° 2497-2022",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Espacio de coordinación antes de cada sesión",
      "detalle": "Un ambiente municipal accesible y una sala virtual para que los representantes de la sociedad civil revisen juntos la agenda y lleguen a cada sesión con propuestas concertadas.",
      "herramienta": "Solicitud a la Alcaldía por mesa de partes, con adhesión de otros representantes",
      "base": "Ordenanza N.° 2497-2022, arts. 27 y 34 a 37",
      "estado": "Por iniciar"
     },
     {
      "titulo": "Guías ciudadanas",
      "detalle": "Guías prácticas para ejercer los derechos de participación y control. La primera explica cómo pedir información pública, apelar ante el Tribunal de Transparencia y acudir al Poder Judicial.",
      "herramienta": "Publicación en esta página",
      "base": "Constitución, art. 2.5; TUO de la Ley N.° 27806",
      "estado": "En curso"
     }
    ]
   }
  ],
  "herramientas": [
   [
    "Comisión de Trabajo de Juventudes e Inclusión",
    "Proponer en la Asamblea una comisión de trabajo dedicada a juventudes y personas con discapacidad (art. 38)."
   ],
   [
    "Asesoría de especialistas",
    "Pedir el apoyo de la SENAJU, el CONADIS, la Defensoría del Pueblo, universidades, colectivos juveniles y organizaciones de personas con discapacidad (art. 38)."
   ],
   [
    "Invitados con voz",
    "Proponer que el Consejo Metropolitano de Participación de la Juventud y organizaciones de personas con discapacidad participen en las sesiones (art. 8)."
   ],
   [
    "Propuestas concertadas",
    "Construir cada propuesta con los demás representantes de la sociedad civil para que llegue con más respaldo (art. 27)."
   ],
   [
    "Acceso a la información pública",
    "Pedir datos a las municipalidades y publicarlos en esta página (Ley N.° 27806)."
   ],
   [
    "Opinión sobre presupuesto y plan",
    "Usar la opinión de la Asamblea sobre el Presupuesto Participativo y el Plan Regional de Desarrollo Concertado para incluir proyectos de juventudes e inclusión."
   ]
  ]
 },
 "distritos": [
  [
   "Ancón",
   "",
   ""
  ],
  [
   "Ate",
   "",
   ""
  ],
  [
   "Barranco",
   "",
   ""
  ],
  [
   "Breña",
   "",
   ""
  ],
  [
   "Carabayllo",
   "",
   ""
  ],
  [
   "Chaclacayo",
   "",
   ""
  ],
  [
   "Chorrillos",
   "ordenanza",
   "Ordenanza N.° 561-MDCH (2026)"
  ],
  [
   "Cieneguilla",
   "ordenanza",
   "Ordenanza N.° 428-2026-MDC (2026)"
  ],
  [
   "Comas",
   "",
   ""
  ],
  [
   "El Agustino",
   "",
   ""
  ],
  [
   "Independencia",
   "",
   ""
  ],
  [
   "Jesús María",
   "",
   ""
  ],
  [
   "La Molina",
   "ordenanza",
   "Ordenanza de creación (11/04/2026)"
  ],
  [
   "La Victoria",
   "",
   ""
  ],
  [
   "Lima (Cercado)",
   "ordenanza",
   "Consejo distrital de Lima Cercado"
  ],
  [
   "Lince",
   "",
   ""
  ],
  [
   "Los Olivos",
   "",
   ""
  ],
  [
   "Lurigancho-Chosica",
   "",
   ""
  ],
  [
   "Lurín",
   "",
   ""
  ],
  [
   "Magdalena del Mar",
   "ordenanza",
   "Ordenanza N.° 301-2026-MDMM"
  ],
  [
   "Miraflores",
   "ordenanza",
   "Ordenanza de creación (2015)"
  ],
  [
   "Pachacámac",
   "",
   ""
  ],
  [
   "Pucusana",
   "",
   ""
  ],
  [
   "Pueblo Libre",
   "",
   ""
  ],
  [
   "Puente Piedra",
   "",
   ""
  ],
  [
   "Punta Hermosa",
   "",
   ""
  ],
  [
   "Punta Negra",
   "",
   ""
  ],
  [
   "Rímac",
   "",
   ""
  ],
  [
   "San Bartolo",
   "",
   ""
  ],
  [
   "San Borja",
   "",
   ""
  ],
  [
   "San Isidro",
   "ordenanza",
   "Ordenanza N.° 642-MSI (2026)"
  ],
  [
   "San Juan de Lurigancho",
   "",
   ""
  ],
  [
   "San Juan de Miraflores",
   "",
   ""
  ],
  [
   "San Luis",
   "",
   ""
  ],
  [
   "San Martín de Porres",
   "ordenanza",
   "Ordenanza N.° 532-MDSMP (2022)"
  ],
  [
   "San Miguel",
   "",
   ""
  ],
  [
   "Santa Anita",
   "",
   ""
  ],
  [
   "Santa María del Mar",
   "",
   ""
  ],
  [
   "Santa Rosa",
   "",
   ""
  ],
  [
   "Santiago de Surco",
   "",
   ""
  ],
  [
   "Surquillo",
   "",
   ""
  ],
  [
   "Villa El Salvador",
   "",
   ""
  ],
  [
   "Villa María del Triunfo",
   "",
   ""
  ]
 ],
 "propuestas": [
  {
   "id": "restitucion-subgerencia-juventud",
   "fecha": "2026-12-04",
   "tipo": "Informe técnico y solicitudes",
   "version": "v1",
   "estado": "Listas para presentar en enero de 2027",
   "temaBuzon": "Juventudes",
   "titulo": "Restituir la Subgerencia de la Juventud de la Municipalidad de Lima",
   "resumen": "Desde abril de 2023, cuando el nuevo Reglamento de Organización y Funciones (Ordenanza N.° 2537) la eliminó, la Municipalidad de Lima no tiene una unidad dedicada a sus juventudes: sus funciones quedaron repartidas en una subgerencia que también atiende educación, deportes y recreación. El informe reconstruye esa historia, explica qué se perdió y propone el texto para restituirla, con una implementación que puede empezar con los recursos que ya existen.",
   "puntos": [
    "La Subgerencia sostenía el Sistema Metropolitano de Juventud (Ordenanza N.° 462) y la Estrategia Metropolitana de Juventudes, diseñada con cerca de 1 400 jóvenes.",
    "Hoy solo 8 de los 43 distritos tienen registrada una ordenanza de su Consejo Distrital de Participación de la Juventud.",
    "Se propone una subgerencia con diez funciones: secretaría técnica del Sistema Metropolitano, conducción de la Estrategia, acompañamiento a los consejos, registro de organizaciones juveniles, casas de la juventud e informe anual, entre otras.",
    "El informe responde a las objeciones previsibles: gasto, duplicidad de funciones, papel de la SENAJU y autonomía municipal."
   ],
   "vias": [
    {
     "titulo": "Vía municipal",
     "icono": "FaLandmark",
     "estado": "Por presentar",
     "texto": "El Concejo Metropolitano aprueba la estructura de la Municipalidad. Pido a la comisión competente en juventud que evalúe la restitución y dictamine una ordenanza que modifique el Reglamento de Organización y Funciones.",
     "pasos": [
      "Carta a la comisión del Concejo (N.° 009) y a la Alcaldía (N.° 001)",
      "Sustentación en la comisión y opinión de la SENAJU",
      "Dictamen y votación en el Concejo Metropolitano"
     ]
    },
    {
     "titulo": "Vía del Congreso",
     "icono": "FaBalanceScale",
     "estado": "Por presentar",
     "texto": "El Congreso bicameral no tiene una comisión de juventud. Pido a las comisiones de la Cámara de Diputados y del Senado cuya materia comprende la educación que fiscalicen, convoquen una mesa técnica y evalúen un estándar legal mínimo de institucionalidad municipal de juventud.",
     "pasos": [
      "Cartas a las comisiones (N.° 010 y 011)",
      "Pedidos de información a la Municipalidad y a la SENAJU",
      "Mesa técnica y evaluación de una iniciativa legislativa"
     ]
    }
   ],
   "archivos": [
    [
     "Informe técnico N.° 001-2026 (PDF, 7 páginas)",
     "documentos/informe-tecnico-001-2026-subgerencia-juventud-mml-v1.pdf"
    ],
    [
     "Carta N.° 009 · Comisión del Concejo Metropolitano (PDF)",
     "documentos/carta-009-2026-politon-aml-comision-juventud-concejo-lima-v1.pdf"
    ],
    [
     "Carta N.° 010 · Cámara de Diputados (PDF)",
     "documentos/carta-010-2026-politon-aml-comision-educacion-diputados-v1.pdf"
    ],
    [
     "Carta N.° 011 · Senado (PDF)",
     "documentos/carta-011-2026-politon-aml-comision-senado-v1.pdf"
    ]
   ]
  },
  {
   "id": "calendario-unico-participacion",
   "fecha": "2026-12-02",
   "tipo": "Proyecto de ordenanza metropolitana",
   "version": "v2",
   "estado": "Borrador para consulta ciudadana",
   "titulo": "Calendario Metropolitano Único de Participación Ciudadana y Plataforma Única «Lima Participa»",
   "resumen": "Hoy cada una de las 43 municipalidades de Lima convoca en sus propias fechas y por sus propios canales a las audiencias de rendición de cuentas, el presupuesto participativo, los Consejos de Coordinación Local, los consejos de la juventud y las demás instancias de participación. Nadie sabe cuándo participar. Propongo fechas únicas para toda Lima, una sola campaña de difusión y una sola plataforma con el calendario, las normas, los documentos y sus actualizaciones, con la ciudadanía en el seguimiento.",
   "puntos": [
    "Fechas fijas y fáciles de recordar, dentro de los plazos que ya exige la ley (por ejemplo, la rendición de cuentas en mayo y setiembre, art. 119-A de la Ley Orgánica de Municipalidades).",
    "Plataforma «Lima Participa»: calendario de las 43 municipalidades, convocatorias, repositorio de normas con historial de cambios, actas, informes, grabaciones, alertas y respuesta a cada aporte.",
    "Una campaña metropolitana única, con al menos 30 días de anticipación, que los distritos replican con sus datos.",
    "Mesa de Seguimiento con mayoría y presidencia de la sociedad civil, consulta pública anual del calendario e informe de cumplimiento por municipalidad.",
    "Obligatoria para la Municipalidad de Lima; los distritos se suman por acuerdo de su concejo, respetando su autonomía."
   ],
   "calendario": [
    [
     "Agenda Anual de Participación (todas las fechas del año siguiente)",
     "15 de diciembre"
    ],
    [
     "Convocatoria única al Presupuesto Participativo",
     "Primer lunes de febrero"
    ],
    [
     "Primera sesión de los Consejos de Coordinación Local",
     "Primer jueves de marzo"
    ],
    [
     "Consultas públicas de seguridad ciudadana",
     "Tercer jueves de marzo, junio, setiembre y diciembre"
    ],
    [
     "Día Metropolitano de Rendición de Cuentas I",
     "Tercer sábado de mayo (la MML, el jueves anterior)"
    ],
    [
     "Día Metropolitano del Presupuesto Participativo",
     "Primer sábado de junio"
    ],
    [
     "Primera sesión ordinaria de la Asamblea Metropolitana",
     "Segunda quincena de junio"
    ],
    [
     "Semana Metropolitana de la Juventud (CDPJ y Consejo Metropolitano)",
     "Semana del 12 de agosto"
    ],
    [
     "Día Metropolitano de Rendición de Cuentas II",
     "Tercer sábado de setiembre (la MML, el jueves anterior)"
    ],
    [
     "Segunda sesión de los Consejos de Coordinación Local",
     "Primer jueves de octubre"
    ],
    [
     "Consulta pública anual del calendario",
     "Del 1 al 31 de octubre"
    ],
    [
     "Segunda sesión ordinaria de la Asamblea Metropolitana",
     "Segunda quincena de octubre"
    ],
    [
     "Jornada Metropolitana de Elección de Representantes",
     "Segundo sábado de noviembre"
    ]
   ],
   "archivos": [
    [
     "Proyecto de ordenanza v2 (PDF, 16 páginas)",
     "documentos/proyecto-ordenanza-calendario-unico-participacion-v2.pdf"
    ],
    [
     "Hoja de ruta de la iniciativa ciudadana (PDF, 10 páginas)",
     "documentos/iniciativa-ciudadana-calendario-unico-hoja-de-ruta-v1.pdf"
    ]
   ],
   "vias": [
    {
     "titulo": "Vía institucional",
     "icono": "FaLandmark",
     "estado": "En preparación",
     "texto": "La sociedad civil en la Asamblea Metropolitana de Lima propone el proyecto como acuerdo concertado y lo recomienda al Concejo Metropolitano, que lo tramita por iniciativa de cualquiera de sus integrantes.",
     "pasos": [
      "Presentarlo y concertarlo en la Asamblea Metropolitana",
      "Recomendarlo al Concejo Metropolitano",
      "Dictamen de comisión y votación en el pleno"
     ]
    },
    {
     "titulo": "Vía ciudadana: con tus firmas",
     "icono": "FaVoteYea",
     "estado": "Recolección desde febrero de 2027",
     "texto": "La Ley N.° 26300 y la Ley Orgánica de Municipalidades (art. 114) permiten que la ciudadanía presente una ordenanza si la respalda más del 1 % de los electores de la provincia de Lima, con firmas verificadas por el RENIEC: unas 79 000 firmas válidas. Nuestra meta es reunir 105 000.",
     "pasos": [
      "Comité promotor y kit electoral de la ONPE (diciembre 2026 – enero 2027)",
      "Recolección de firmas en los 43 distritos (febrero – junio 2027)",
      "Verificación del RENIEC (julio – agosto 2027)",
      "Presentación al Concejo Metropolitano (setiembre 2027)"
     ]
    }
   ],
   "temaBuzon": "Calendario único de participación"
  }
 ],
 "musica": [
  {
   "id": "corazon-de-mi-ciudad",
   "titulo": "Corazón de mi ciudad",
   "genero": "Cumbia norteña",
   "fecha": "2026-12-08",
   "duracion": "2:32",
   "audio": "musica/corazon-de-mi-ciudad-v1.mp3",
   "portada": "musica/corazon-de-mi-ciudad-portada-p.jpg",
   "resumen": "La primera canción de la campaña «Lima participa»: una cumbia para invitar a los 43 distritos a llevar su voz a la Asamblea Metropolitana.",
   "creditos": "Letra: Jose Manuel Guzmán Valverde · Música, arreglos y voces generados con inteligencia artificial (Google Flow Music)",
   "letra": "[Intro]\n¡Y esto va pa' toda Lima, mi gente!\n¡Norte, Sur, Este y Centro!\n¡Lima participa!\n\n[Verso 1]\nMi barrio tiene sueños que iluminan la ciudad\ntiene manos que trabajan desde muy temprano\nLa vecina del mercado, el chico del colegio\ntodos tienen algo que decirle a Lima\n\n[Precoro]\nY yo no me quedo callado\nno me quedo mirando de lado\nsi mi voz también es Lima\n¡a la Asamblea voy yo!\n\n[Coro]\n¡Lima participa! Corazón de mi ciudad\ncuarenta y tres distritos que se quieren escuchar\n¡Lima participa! Levanta la mano ya\nque tu barrio tiene voz y la vamos a llevar\n\n[Saludos]\n¡Un saludo pa' San Juan de Lurigancho!\n¡Pa' Villa El Salvador, pa' Comas, pa' Ate!\n¡Pa' toda la juventud que propone!\n¡Bailando, bailando!\n\n[Verso 2]\nQue la calle tenga luz, que el parque tenga vida\nque la juventud no espere sentada en la esquina\nCuando el alcalde escucha y el pueblo se organiza\nla ciudad se pone linda, la ciudad sonríe\n\n[Precoro]\nY yo no me quedo callado\nno me quedo mirando de lado\nsi mi voz también es Lima\n¡a la Asamblea voy yo!\n\n[Coro x2]\n¡Lima participa! Corazón de mi ciudad\ncuarenta y tres distritos que se quieren escuchar\n¡Lima participa! Levanta la mano ya\nque tu barrio tiene voz y la vamos a llevar\n\n[Final]\n¡Asamblea Metropolitana de Lima!\n¡Lima participa!"
  }
 ]
}
