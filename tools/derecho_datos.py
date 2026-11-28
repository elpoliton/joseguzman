"""Genera assets/derecho-datos.js: el espacio de Derecho (politon.pe/joseguzman/derecho/).

Uso:  python3 tools/derecho_datos.py
Cada curso vive en derecho/<ruta>/ (su index.html lleva data-curso="<id>") y sus archivos en derecho/<ruta>/materiales/.
Reglas: las diapositivas se publican SOLO en PDF (los PowerPoint pesan mucho); un Word va con su PDF al lado
(mismo nombre) para el visor. Para sumar algo: copia el archivo a materiales/ y agrégalo abajo, en el curso que toque.
Las páginas de cada PDF se cuentan solas (pdfinfo) y el «logro» de la sesión se lee de la diapositiva si la trae.
"""
import os, re, json, subprocess

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def S(n, titulo, evidencia='', fecha='', unidad=1, diap=None, ori=None, lec=(), extra=(), detalle='', etiqueta=None):
    """Una sesión. diap: PDF de diapositivas · ori: base del archivo de orientación (sin extensión)
    · lec: ids de lecturas · extra: [[etiqueta, archivo], …] (guías, manuales…) · detalle: temas."""
    return dict(n=n, titulo=titulo, evidencia=evidencia, fecha=fecha, unidad=unidad, diap=diap, ori=ori, lec=list(lec), extra=[list(x) for x in extra], detalle=detalle, etiqueta=etiqueta)


# ======================================================================== CURSOS
CURSOS = []

# ------------------------------------------------------------------ Mecanismos Alternativos de Resolución de Conflictos
CURSOS.append(dict(
    id='mecanismos-alternativos', ruta='mecanismos-alternativos/', grupo='Derecho',
    curso='Mecanismos Alternativos de Resolución de Conflictos', ciclo='IV', creditos=4, horas=80, modalidad='Semipresencial',
    sumilla='Desarrolla habilidades para resolver conflictos desde la perspectiva autocompositiva y heterocompositiva: teoría del conflicto, su estructura, su resolución y una visión general de la legislación nacional y comparada.',
    unidades=['El conflicto y la negociación', 'La conciliación extrajudicial y el arbitraje'],
    resumen='Negociación, conciliación extrajudicial y arbitraje: 16 sesiones con sus diapositivas, orientaciones y lecturas.',
    sesiones=[
        S(1, 'El conflicto', 'Control de lectura', '31/10/2026', 1, 'sesion-01.pdf', 'orientacion-01', ['teoria-conflicto']),
        S(2, 'La autonomía privada y los mecanismos de solución de conflictos', 'Control de lectura: autonomía privada y solución de conflictos', '31/10/2026', 1, 'sesion-02.pdf', 'orientacion-02', ['leyva', 'palacios']),
        S(3, 'Mecanismos alternativos de solución de conflictos', 'Informe académico', '01/11/2026', 1, 'sesion-03.pdf', 'orientacion-03'),
        S(4, 'La negociación', 'Práctica calificada', '01/11/2026', 1, 'sesion-04.pdf', 'orientacion-04'),
        S(5, 'Formas de justicia alternativa', 'Control de lectura', '07/11/2026', 1, 'sesion-05.pdf', 'orientacion-05', ['iberico', 'hernandez']),
        S(6, 'Función histórica de la conciliación extrajudicial', 'Foro', '07/11/2026', 1, 'sesion-06.pdf', 'orientacion-06', ['vigil', 'guzman-barron']),
        S(7, 'Naturaleza jurídica de la conciliación extrajudicial y las materias conciliables', 'Práctica calificada', '08/11/2026', 1, 'sesion-07.pdf', 'orientacion-07', ['huarcaya', 'leturia']),
        S(8, 'Examen parcial', 'Examen parcial', '08/11/2026', 1, 'sesion-08.pdf', 'orientacion-08'),
        S(9, 'Fases de la audiencia en el proceso de conciliación extrajudicial', 'Informe académico', '14/11/2026', 2, 'sesion-09.pdf', 'orientacion-09', ['vigil', 'yupanqui']),
        S(10, 'Rol del conciliador y de las partes conciliantes', 'Exposición del informe académico', '14/11/2026', 2, 'sesion-10.pdf', 'orientacion-10', ['sierra', 'sierralta']),
        S(11, 'Aspectos generales del arbitraje', 'Foro', '15/11/2026', 2, 'sesion-11.pdf', 'orientacion-11', ['vera', 'barchi']),
        S(12, 'Tratamiento normativo del arbitraje', 'Control de lectura', '15/11/2026', 2, 'sesion-12.pdf', 'orientacion-12', ['barchi']),
        S(13, 'Convenio arbitral y las partes', 'Informe académico', '21/11/2026', 2, 'sesion-13.pdf', 'orientacion-13', ['servan', 'morales']),
        S(14, 'Convenio arbitral y las partes', 'Organizador visual', '21/11/2026', 2, 'sesion-14.pdf', 'diseno-de-sesion-14', ['tafur']),
        S(15, 'El arbitraje en las entidades públicas', 'Exposición del informe final', '22/11/2026', 2, 'sesion-15.pdf', 'orientacion-15', ['tafur', 'institucional']),
        S(16, 'Examen final', 'Examen final, rezagados y recuperación del examen parcial', '22/11/2026', 2, 'sesion-16.pdf', 'orientacion-16'),
    ],
    lecturas=[
        ('teoria-conflicto', 'Teoría del conflicto y mecanismos de solución', 'Libro de consulta (para la actividad académica: páginas 17 a 40)', 'lectura-teoria-del-conflicto.pdf'),
        ('leyva', 'Autonomía privada y contrato', 'José Leyva Saavedra', 'lectura-leyva-autonomia-privada-y-contrato.pdf'),
        ('palacios', 'Autonomía privada, principio de legalidad y derecho civil', 'Eric Palacios Martínez', 'lectura-palacios-autonomia-privada-legalidad.pdf'),
        ('iberico', 'Rondas campesinas: realidad sociopolítica y una aproximación a su ordenamiento jurídico', 'Fernando Iberico Castañeda', 'lectura-iberico-rondas-campesinas.pdf'),
        ('hernandez', 'Etnicidad, justicia y violencia: las rondas campesinas de una provincia de los Andes peruanos', 'J. Gustavo Hernández', 'lectura-hernandez-etnicidad-justicia-violencia.pdf'),
        ('vigil', 'Las conciliaciones', 'Clotilde Cristina Vigil Curo · Revista de Derecho y Ciencia Política (UNMSM), 1999', 'lectura-vigil-las-conciliaciones.pdf'),
        ('guzman-barron', 'La conciliación: principales antecedentes y características', 'César Guzmán Barrón', 'lectura-guzman-barron-la-conciliacion.pdf'),
        ('huarcaya', 'Avizorando el avance de la conciliación: perspectiva comparada de la regulación de la conciliación en legislaciones de otras latitudes', 'Edith Griselda Huarcaya Portilla · Revista Yachaq n.º 18, 2025', 'lectura-huarcaya-conciliacion-comparada.pdf'),
        ('leturia', 'Análisis de la Ley de Conciliación Extrajudicial y su reglamento', 'Eduardo Leturia López y Luis Alfonso Morey Estremadoyro', 'lectura-leturia-ley-de-conciliacion.pdf'),
        ('yupanqui', 'La efectividad de la conciliación y una nueva mirada para el desarrollo de la audiencia de conciliación acorde con los principios del proceso laboral', 'Mileny Yupanqui Esquivel y Josesaúl Casas Chusho · Revista de Derecho Procesal del Trabajo, 2021', 'lectura-yupanqui-efectividad-conciliacion.pdf'),
        ('sierra', 'Conciliación extrajudicial en la realidad peruana', 'Vanessa Magally Sierra Chávez · Derecho y Cambio Social', 'lectura-sierra-conciliacion-realidad-peruana.pdf'),
        ('sierralta', 'La negociación en el proceso conciliatorio', 'Aníbal Sierralta Ríos', 'lectura-sierralta-negociacion-conciliatorio.pdf'),
        ('vera', 'Consideraciones generales acerca del arbitraje', 'Giusseppi Vera Cacho · Ius et Praxis n.º 44, 2013', 'lectura-vera-consideraciones-arbitraje.pdf'),
        ('barchi', 'El convenio arbitral en el Decreto Legislativo 1071', 'Luciano Barchi Velaochaga · Ius et Praxis n.º 44, 2013', 'lectura-barchi-convenio-arbitral.pdf'),
        ('servan', 'La excepción de convenio arbitral en la Ley Peruana de Arbitraje y la Convención de Nueva York', 'Nicolás Serván Eyzaguirre y Daichi Yano Tsuha', 'lectura-servan-excepcion-convenio-arbitral.pdf'),
        ('morales', 'La «extensión» del convenio arbitral: el enfoque desde el derecho contractual', 'Alonso Morales Acosta y Christian Guzmán Arias · Ius et Praxis n.º 54, 2022', 'lectura-morales-extension-convenio-arbitral.pdf'),
        ('tafur', 'El arbitraje administrativo en la contratación pública peruana: ¿evolución o contradicción?', 'Sergio Alberto Tafur Scaglia · Advocatus n.º 39, 2021', 'lectura-tafur-arbitraje-administrativo.pdf'),
        ('institucional', 'Arbitraje institucional en la contratación pública', 'Artículo de revista, 2015', 'lectura-arbitraje-institucional-contratacion-publica.pdf'),
    ],
    documentos=[
        ('Sílabo', 'Datos del curso, competencias, sumilla, las dos unidades sesión por sesión, evaluación y bibliografía.', [['PDF', 'silabo.pdf']]),
        ('Cronograma de actividades de evaluación', 'Qué se evalúa en cada sesión y en qué fecha.', [['PDF', 'cronograma.pdf'], ['Word', 'cronograma.docx']]),
        ('Reglamento de la Defensa del Estado', 'Documento académico compartido en el aula virtual.', [['PDF', 'reglamento-defensa-del-estado.pdf'], ['Word', 'reglamento-defensa-del-estado.doc']]),
        ('Plantilla para la presentación del docente', 'Plantilla de diapositivas del curso.', [['PDF', 'plantilla-presentacion-docente.pdf']]),
    ],
    entregas=[
        ('Análisis e interpretación del conflicto (págs. 17 a 40)', 'Actividad académica de la semana 1: lectura y análisis del capítulo «El conflicto», con reflexión personal, a mano alzada. Entregado el 22/11/2026.', [['Imagen', 'entrega-analisis-del-conflicto.png']]),
    ],
))

# ------------------------------------------------------------------ Derecho de Personas
CURSOS.append(dict(
    id='derecho-de-personas', ruta='derecho-de-personas/', grupo='Derecho',
    curso='Derecho de Personas', ciclo='IV', creditos=4.5, horas=80, modalidad='Semipresencial',
    sumilla='Desarrolla capacidades para comprender y analizar los fundamentos del derecho civil en materia de personas naturales y jurídicas: el título preliminar del Código Civil, los sujetos de derecho y la persona jurídica.',
    unidades=['Derecho civil, título preliminar y la persona natural', 'Atributos, capacidad, fin de la persona y personas jurídicas'],
    resumen='Título preliminar del Código Civil, el concebido, la persona natural y la persona jurídica: diapositivas, orientaciones, jurisprudencia y mis entregas.',
    ponencias=['casacion-3470-2015'],
    sesiones=[
        S(1, 'Introducción al derecho civil', unidad=1, diap='sesion-01-02.pdf', ori='orientacion-01', lec=['tc-02695-2021', 'cas-9407-2019', 'cas-3537-2007', 'varsi']),
        S(2, 'Título preliminar: aplicación de la ley', unidad=1, diap='sesion-01-02.pdf', ori='orientacion-02'),
        S(3, 'Buena fe, abuso del derecho y orden público', unidad=1, diap='sesion-03-04.pdf', ori='orientacion-03', lec=['cas-1486-2007', 'exp-04921-2021', 'consulta-8778-2017', 'cas-24314-2017']),
        S(4, 'El concebido y la persona natural', unidad=1, diap='sesion-03-04.pdf', ori='orientacion-04'),
        S(5, 'Derechos de la persona', unidad=1, diap='sesion-05-06.pdf', ori='orientacion-05', lec=['fernandez-1', 'tc-00814-2013']),
        S(6, 'Actos de disposición del propio cuerpo', unidad=1, diap='sesion-05-06.pdf', ori='orientacion-06'),
        S(7, 'Derechos de la personalidad', unidad=1, diap='sesion-07-08.pdf', ori='orientacion-07', lec=['tc-00882-2023']),
        S(8, 'Examen parcial', 'Examen parcial', unidad=1, diap='sesion-07-08.pdf', ori='orientacion-08'),
        S(9, 'Derechos de autor y personalísimos', unidad=2, diap='sesion-09-10.pdf', ori='orientacion-09', lec=['fernandez-2']),
        S(10, 'Atributos de la personalidad', unidad=2, diap='sesion-09-10.pdf', ori='orientacion-10'),
        S(11, 'La capacidad de la persona humana', unidad=2, diap='sesion-11-12.pdf', ori='orientacion-11', lec=['fernandez-3']),
        S(12, 'Fin de la persona humana', 'Prueba de salida', unidad=2, diap='sesion-11-12.pdf', ori='orientacion-12'),
        S(13, 'Personas jurídicas', unidad=2, diap='sesion-13-14.pdf', ori='orientacion-13'),
        S(14, 'Agrupaciones de personas no inscritas', 'Informe académico', unidad=2, diap='sesion-13-14.pdf', ori='orientacion-14'),
        S(15, 'Comunidades campesinas y nativas', unidad=2, diap='sesion-15-16.pdf', ori='orientacion-15'),
        S(16, 'Examen final', 'Examen final', unidad=2, diap='sesion-15-16.pdf'),
    ],
    lecturas=[
        ('tc-02695-2021', 'Sentencia del Tribunal Constitucional, Exp. 02695-2021-PA/TC', 'Tribunal Constitucional · Pleno, sentencia 50/2023', 'lectura-tc-02695-2021-pa.pdf'),
        ('cas-9407-2019', 'Casación N.° 9407-2019 Apurímac', 'Corte Suprema · Sala de Derecho Constitucional y Social Permanente', 'lectura-casacion-9407-2019-apurimac.pdf'),
        ('cas-3537-2007', 'Casación N.° 3537-2007 Lima', 'Corte Suprema · Sala Civil Permanente', 'lectura-casacion-3537-2007-lima.pdf'),
        ('varsi', 'Codificación del Código Civil', 'Enrique Varsi Rospigliosi', 'lectura-varsi-codificacion-del-codigo-civil.pdf'),
        ('cas-1486-2007', 'Casación N.° 1486-2007 Cajamarca (indemnización por daños y perjuicios)', 'Corte Suprema · Sala Civil Transitoria', 'lectura-casacion-1486-2007-cajamarca.pdf'),
        ('exp-04921-2021', 'Exp. 04921-2021: sentencia de amparo (IPALEMA contra SERFOR y la Municipalidad de Lima)', 'Tercer Juzgado Constitucional de Lima, 2024', 'lectura-expediente-04921-2021.pdf'),
        ('consulta-8778-2017', 'Consulta Exp. N.° 8778-2017 Ventanilla', 'Corte Suprema · Sala de Derecho Constitucional y Social Permanente', 'lectura-consulta-8778-2017-ventanilla.pdf'),
        ('cas-24314-2017', 'Casación N.° 24314-2017 Lima (pensión de viudez)', 'Corte Suprema · Primera Sala de Derecho Constitucional y Social Transitoria', 'lectura-casacion-24314-2017-lima.pdf'),
        ('fernandez-1', 'Derecho de las personas (extracto para las sesiones 5 y 6)', 'Carlos Fernández Sessarego', 'lectura-fernandez-sessarego-sesiones-5-6.pdf'),
        ('tc-00814-2013', 'Resolución del Tribunal Constitucional, Exp. 00814-2013-PA/TC', 'Tribunal Constitucional', 'lectura-tc-00814-2013-pa.pdf'),
        ('tc-00882-2023', 'Sentencia del Tribunal Constitucional, Exp. 00882-2023-PA/TC', 'Tribunal Constitucional · Pleno, sentencia 423/2023 (caso del examen parcial)', 'lectura-tc-00882-2023-pa.pdf'),
        ('fernandez-2', 'Derecho de las personas (lectura de las sesiones 9 y 10)', 'Carlos Fernández Sessarego', 'lectura-fernandez-sessarego-sesiones-9-10.pdf'),
        ('fernandez-3', 'Derecho de las personas (lectura de las sesiones 11 y 12)', 'Carlos Fernández Sessarego', 'lectura-fernandez-sessarego-sesiones-11-12.pdf'),
    ],
    documentos=[
        ('Sílabo', 'Datos del curso, resultados de aprendizaje, las dos unidades sesión por sesión, evaluación y bibliografía.', [['PDF', 'silabo.pdf']]),
        ('Cronograma de actividades', 'Actividades y evaluaciones del semestre.', [['PDF', 'cronograma.pdf'], ['Word', 'cronograma.docx']]),
        ('Prueba de nivel de logro (entrada)', 'Enunciado de la evaluación de entrada.', [['PDF', 'pnl-entrada.pdf'], ['Word', 'pnl-entrada.docx']]),
        ('Examen parcial', 'Enunciado del examen parcial (caso del Exp. 00882-2023-PA/TC).', [['PDF', 'examen-parcial.pdf'], ['Word', 'examen-parcial.docx']]),
        ('Prueba de nivel de logro (salida)', 'Enunciado de la prueba de salida.', [['PDF', 'pnl-salida.pdf'], ['Word', 'pnl-salida.docx']]),
    ],
    entregas=[
        ('Control de lectura 1 (sesiones 1 y 2)', 'Mi control de lectura de la primera semana.', [['PDF', 'entrega-control-lectura-1.pdf'], ['Word', 'entrega-control-lectura-1.docx']]),
        ('Evaluación de entrada', 'Mi prueba de nivel de logro de entrada, resuelta. 01/11/2026.', [['PDF', 'entrega-pnl-entrada.pdf']]),
        ('Práctica calificada 1: Casación 14146-2015-Lima y Exp. 00008-2008-PI/TC', 'Análisis, calidad jurisdiccional y efectos de las dos resoluciones (sesiones 3 y 4).', [['PDF', 'entrega-practica-calificada-1.pdf'], ['Word', 'entrega-practica-calificada-1.docx']]),
        ('Práctica calificada: Casación 3470-2015 Lima Norte', 'Mi presentación del caso y la sentencia. También está en Ponencias, lista para exponer.', [['Presentación', 'entrega-casacion-3470-2015-v1.pdf'], ['Sentencia', 'lectura-casacion-3470-2015-lima-norte.pdf']]),
        ('Examen parcial', 'Mis respuestas del examen parcial. 08/11/2026.', [['PDF', 'entrega-examen-parcial.pdf'], ['Word', 'entrega-examen-parcial.docx']]),
        ('Prueba de salida', 'Mi prueba de nivel de logro de salida, resuelta. 17/11/2026.', [['PDF', 'entrega-pnl-salida-v2.pdf']]),
    ],
))

# ------------------------------------------------------------------ Derecho del Proceso Administrativo y Contencioso
CURSOS.append(dict(
    id='proceso-contencioso-administrativo', ruta='proceso-contencioso-administrativo/', grupo='Derecho',
    curso='Derecho del Proceso Administrativo y Contencioso', ciclo='V', creditos=4, horas=80, modalidad='Semipresencial',
    sumilla='Desarrolla habilidades de interpretación y argumentación para resolver conflictos en el procedimiento administrativo y en el proceso contencioso administrativo: administración pública, acto y procedimiento administrativo.',
    unidades=['El proceso contencioso administrativo: origen, principios, objeto y sujetos', 'Prueba, medidas cautelares, sentencia y ejecución'],
    resumen='El proceso contencioso administrativo de principio a fin: diapositivas, orientaciones, casaciones y lecturas, y mis mapas.',
    sesiones=[
        S(1, 'Antecedentes históricos y fundamentos del proceso contencioso administrativo', 'Introducción al curso', '05/09/2026', 1, 'sesion-01.pdf', 'orientacion-01', ['cas-2074-2009', 'cas-925-2011', 'jimenez', 'pca-libro', 'manual-pca', 'cas-13482-2015', 'tuo-27584'], detalle='El modelo francés y el sistema judicialista; fundamentos jurídicos y finalidad del proceso.'),
        S(2, 'Principios del proceso contencioso administrativo', 'Práctica calificada: análisis de lectura', '05/09/2026', 1, 'sesion-02.pdf', 'orientacion-02'),
        S(3, 'El objeto del proceso en una demanda de revisión judicial', 'Control de lectura e introducción del TIF', '06/09/2026', 1, 'sesion-03.pdf', 'orientacion-03', ['tc-02772-2021', 'exp-6189-2011', 'cas-1662-2011']),
        S(4, 'El objeto del proceso: actuaciones impugnables y pretensiones', 'Informe académico: resolución de casos', '06/09/2026', 1, 'sesion-04.pdf', 'orientacion-04'),
        S(5, 'Sujetos del proceso', 'Informe académico', '12/09/2026', 1, 'sesion-05.pdf', 'orientacion-05', ['cas-17850-2013', 'esap'], detalle='Competencia, partes, capacidad, legitimidad para obrar, intervención del Ministerio Público (Ley 30914) y representación.'),
        S(6, 'El modelo peruano vigente: TUO de la Ley 27584', 'Práctica calificada', '12/09/2026', 1, 'sesion-06.pdf', 'orientacion-06'),
        S(7, 'La prueba en el proceso contencioso administrativo', 'Control de lectura', '19/09/2026', 1, 'sesion-07.pdf', 'orientacion-07', ['casacion-diapos', 'cas-1133-2017'], detalle='Actividad probatoria, oportunidad, prueba de oficio, carga de la prueba y deber de colaboración.'),
        S(8, 'Medios impugnatorios', 'Examen parcial', '19/09/2026', 1, 'sesion-08.pdf', 'orientacion-08'),
        S(9, 'Medidas cautelares', 'Práctica calificada', '20/09/2026', 2, 'sesion-09.pdf', 'orientacion-09', ['cautelares-unam', 'cautelares-pca'], detalle='Concepto y finalidad, verosimilitud del derecho, peligro en la demora, oportunidad y requisitos.'),
        S(10, 'Examen parcial II', 'Control de lectura', '20/09/2026', 2, 'sesion-10.pdf', 'orientacion-10'),
        S(11, 'La sentencia', 'Informe académico', '26/09/2026', 2, 'sesion-11.pdf', 'orientacion-11'),
        S(12, 'Sentencias estimatorias (artículo 40 del TUO de la LPCA)', 'Práctica calificada', '26/09/2026', 2, 'sesion-12.pdf', 'orientacion-12'),
        S(13, 'Fin del proceso: ejecución de sentencias', 'Informe académico', '27/09/2026', 2, 'sesion-13.pdf', 'orientacion-13', ['pca-libro', 'cas-925-2011']),
        S(14, 'Ejecución de sentencias: deber personal de cumplimiento', 'Práctica calificada', '27/09/2026', 2, 'sesion-14.pdf', 'orientacion-14'),
        S(15, 'Obligaciones de dar suma de dinero, intereses, costas y costos', 'Control de lectura', '03/10/2026', 2, 'sesion-15.pdf', 'orientacion-15', ['cas-2074-2009']),
        S(16, 'Examen final', 'Examen final', '03/10/2026', 2, 'sesion-16.pdf', 'orientacion-16'),
    ],
    lecturas=[
        ('cas-2074-2009', 'Casación N.° 2074-2009 La Libertad', 'Corte Suprema · Sala de Derecho Constitucional y Social Transitoria', 'lectura-casacion-2074-2009-la-libertad.pdf'),
        ('cas-925-2011', 'Casación N.° 925-2011', 'Corte Suprema (documento escaneado)', 'lectura-casacion-925-2011.pdf'),
        ('jimenez', 'El proceso contencioso administrativo peruano: breve historia, presente y perspectivas futuras', 'Javier Eduardo Jiménez Vivas · Revista Oficial del Poder Judicial, vol. 11, n.° 13, 2020', 'lectura-jimenez-proceso-contencioso-peruano.pdf'),
        ('pca-libro', 'El proceso contencioso administrativo', 'Libro de consulta (LP Derecho)', 'lectura-el-proceso-contencioso-administrativo.pdf'),
        ('manual-pca', 'Manual del proceso contencioso administrativo', 'Material del curso', 'lectura-manual-proceso-contencioso-administrativo.pdf'),
        ('cas-13482-2015', 'Casación N.° 13482-2015 Lima', 'Corte Suprema · Tercera Sala de Derecho Constitucional y Social Transitoria', 'lectura-casacion-13482-2015-lima.pdf'),
        ('tuo-27584', 'TUO de la Ley 27584, que regula el proceso contencioso administrativo (D. S. 011-2019-JUS)', 'El Peruano, 4 de mayo de 2019', 'lectura-tuo-ley-27584.pdf'),
        ('tc-02772-2021', 'Exp. 02772-2021-AA', 'Tribunal Constitucional', 'lectura-exp-02772-2021-aa.pdf'),
        ('exp-6189-2011', 'Exp. 006189-2011', 'Resolución judicial', 'lectura-exp-006189-2011.pdf'),
        ('cas-1662-2011', 'Casación N.° 1662-2011', 'Corte Suprema (documento escaneado)', 'lectura-casacion-1662-2011.pdf'),
        ('cas-17850-2013', 'Casación N.° 17850-2013', 'Corte Suprema', 'lectura-casacion-17850-2013.pdf'),
        ('esap', 'Lectura para el control del día (ESAP)', 'Material del curso', 'lectura-esap.pdf'),
        ('casacion-diapos', 'Recurso de casación en el proceso contencioso administrativo', 'Diapositivas de apoyo', 'lectura-recurso-de-casacion-pca.pdf'),
        ('cas-1133-2017', 'Casación N.° 1133-2017 Lima', 'Corte Suprema · Primera Sala de Derecho Constitucional y Social Transitoria', 'lectura-casacion-1133-2017-lima.pdf'),
        ('cautelares-unam', 'Medidas cautelares', 'Capítulo de libro · Biblioteca Jurídica Virtual de la UNAM', 'lectura-medidas-cautelares-unam.pdf'),
        ('cautelares-pca', 'Las medidas cautelares en el proceso contencioso administrativo', 'Material del curso', 'lectura-medidas-cautelares-pca.pdf'),
    ],
    documentos=[
        ('Sílabo', 'Datos del curso, resultados de aprendizaje, sesiones, evaluación y bibliografía.', [['PDF', 'silabo.pdf']]),
        ('Cronograma de actividades de evaluación', 'Qué se evalúa en cada sesión y en qué fecha.', [['PDF', 'cronograma.pdf']]),
        ('Plantilla para la presentación del docente', 'Plantilla de diapositivas del curso.', [['PDF', 'plantilla-presentacion-docente.pdf']]),
    ],
    entregas=[
        ('Mapa del proceso contencioso administrativo', 'Foro de la semana 1: origen y evolución, fundamentos jurídicos, finalidad y características.', [['PDF', 'entrega-mapa-pca.pdf']]),
        ('Mapa de ruta: acceso a la información pública frente a la Municipalidad de Lima', 'Segunda actividad académica: el caso práctico de mi solicitud de acceso a la información, llevado al proceso contencioso administrativo.', [['PDF', 'entrega-mapa-de-ruta-pca.pdf']]),
    ],
))

# ------------------------------------------------------------------ Búsqueda en Recursos de Información
CURSOS.append(dict(
    id='busqueda-de-informacion', ruta='busqueda-de-informacion/', grupo='Formación general',
    curso='Búsqueda en Recursos de Información para la Academia y la Investigación', ciclo='I', creditos=None, horas=None, modalidad='Virtual',
    sumilla='Alfabetización informacional: acceso, localización y selección de información académica en formatos digitales, con los recursos bibliográficos virtuales que suscribe la universidad.',
    unidades=['Tres módulos'],
    resumen='Bases de datos académicas (EBSCO, Gale, Scopus, Web of Science, ProQuest) y estrategias de búsqueda: guías, lecturas y manuales.',
    etiqueta='M',
    sesiones=[
        S(1, 'Información para la academia y la investigación', unidad=1, lec=['m1'], extra=[['Guía del módulo', 'guia-modulo-1.pdf'], ['Guía de actividades', 'guia-actividades-modulo-1.pdf'], ['Infografía: tu constancia con Yachay', 'infografia-constancia-yachay.pdf']]),
        S(2, 'Acceso a las bases de datos de la universidad', unidad=1, lec=['m2'], extra=[['Guía del módulo', 'guia-modulo-2.pdf'], ['Guía de actividades', 'guia-actividades-modulo-2.pdf'], ['Manual EBSCOhost', 'manual-ebscohost.pdf'], ['Manual Gale', 'manual-gale.pdf'], ['Manual MyLOFT', 'manual-myloft.pdf']]),
        S(3, 'Estrategias de búsqueda de información', unidad=1, lec=['m3'], extra=[['Guía del módulo', 'guia-modulo-3.pdf'], ['Guía de actividades', 'guia-actividades-modulo-3.pdf'], ['Manual Scopus', 'manual-scopus.pdf'], ['Manual Web of Science', 'manual-web-of-science.pdf'], ['Manual ProQuest', 'manual-proquest.pdf']]),
    ],
    lecturas=[
        ('m1', 'Las bases de datos bibliográficas como soporte de aprendizaje en la mejora de habilidades investigativas en estudiantes universitarios', 'Mabel Beatriz García Dávila y Ofelia Carmen Santos Jiménez', 'lectura-m1-bases-de-datos-bibliograficas.pdf'),
        ('m2', 'Desde la necesidad de información a la estrategia de búsqueda', 'Ars Pharmaceutica, vol. 66, n.° 1', 'lectura-m2-estrategia-de-busqueda.pdf'),
        ('m3', 'Diseño de prompts para la búsqueda de información', 'Lectura obligatoria del módulo 3', 'lectura-m3-diseno-de-prompts.pdf'),
    ],
    documentos=[
        ('Sílabo', 'Datos del curso, competencias, módulos y evaluación.', [['PDF', 'silabo.pdf']]),
    ],
    entregas=[],
))

# ======================================================================== generación
def ruta_mat(c, f):
    return os.path.join(RAIZ, 'derecho', c['ruta'], 'materiales', f)


def existe(c, f):
    return bool(f) and os.path.exists(ruta_mat(c, f))


def paginas(c, f):
    try:
        out = subprocess.run(['pdfinfo', ruta_mat(c, f)], capture_output=True, text=True).stdout
        return int(re.search(r'Pages:\s+(\d+)', out).group(1))
    except Exception:
        return None


def logro(c, pdf):
    if not existe(c, pdf):
        return ''
    t = subprocess.run(['pdftotext', '-f', '1', '-l', '4', ruta_mat(c, pdf), '-'], capture_output=True, text=True).stdout
    t = re.sub(r'\s+', ' ', t)
    m = re.search(r'LOGRO DE LA SESI[OÓ]N\s*(.+?)\s*(IMPORTANCIA DE LA|AGENDA|$)', t)
    return m.group(1).strip()[:600] if m else ''


faltan = []
salida = []
for c in CURSOS:
    def ver(f):
        if f and not existe(c, f):
            faltan.append(c['id'] + '/' + f)
        return f if existe(c, f) else None
    ses = []
    for s in c['sesiones']:
        ori = None
        if s['ori']:
            pdf, doc = ver(s['ori'] + '.pdf'), next((s['ori'] + e for e in ('.docx', '.doc') if existe(c, s['ori'] + e)), None)
            ori = {'pdf': pdf, 'doc': doc} if (pdf or doc) else None
        d = ver(s['diap'])
        ses.append({'n': s['n'], 'etiqueta': (c.get('etiqueta') or 'S') + str(s['n']), 'titulo': s['titulo'], 'evidencia': s['evidencia'], 'fecha': s['fecha'], 'unidad': s['unidad'],
                    'logro': logro(c, d), 'detalle': s['detalle'], 'diapositivas': d, 'paginasDiap': paginas(c, d) if d else None, 'orientacion': ori,
                    'lecturas': s['lec'], 'extra': [[e, f] for e, f in s['extra'] if ver(f)]})
    lec = [{'id': i, 'titulo': t, 'autor': a, 'archivo': f, 'paginas': paginas(c, f), 'sesiones': [s['n'] for s in c['sesiones'] if i in s['lec']]} for i, t, a, f in c['lecturas'] if ver(f)]
    def grupo(lista):
        return [{'titulo': t, 'desc': d, 'archivos': [[e, f] for e, f in a if ver(f)]} for t, d, a in lista]
    sal = {k: c.get(k) for k in ('id', 'ruta', 'grupo', 'curso', 'ciclo', 'creditos', 'horas', 'modalidad', 'sumilla', 'unidades', 'resumen')}
    sal.update({'institucion': 'Universidad César Vallejo', 'programa': 'Programa de Derecho' if c['grupo'] == 'Derecho' else 'Centro de Información (curso general)', 'semestre': '202602',
                'ponencias': c.get('ponencias', []), 'sesiones': ses, 'lecturas': lec, 'documentos': grupo(c['documentos']), 'entregas': grupo(c['entregas'])})
    salida.append(sal)

if faltan:
    print('! faltan en materiales/:', ', '.join(faltan))
with open(os.path.join(RAIZ, 'assets', 'derecho-datos.js'), 'w', encoding='utf-8') as f:
    f.write('/* derecho-datos.js — generado por tools/derecho_datos.py (no editar a mano) */\nwindow.DERECHO = ')
    f.write(json.dumps({'cursos': salida}, ensure_ascii=False, separators=(',', ':')))
    f.write(';\n')
# Índice simple para otras webs (p. ej. Marginalia): cada PDF con su curso, sesión y título. URL relativa a politon.pe/joseguzman/
idx = []
for c in salida:
    base = 'derecho/' + c['ruta'] + 'materiales/'
    for s in c['sesiones']:
        if s['diapositivas']: idx.append({'curso': c['curso'], 'tipo': 'diapositivas', 'sesion': s['etiqueta'], 'titulo': s['titulo'], 'url': base + s['diapositivas']})
        if s['orientacion'] and s['orientacion']['pdf']: idx.append({'curso': c['curso'], 'tipo': 'orientacion', 'sesion': s['etiqueta'], 'titulo': 'Orientación · ' + s['titulo'], 'url': base + s['orientacion']['pdf']})
        for e, f in s['extra']:
            if f.endswith('.pdf'): idx.append({'curso': c['curso'], 'tipo': 'material', 'sesion': s['etiqueta'], 'titulo': e + ' · ' + s['titulo'], 'url': base + f})
    for l in c['lecturas']: idx.append({'curso': c['curso'], 'tipo': 'lectura', 'sesion': ','.join(str(n) for n in l['sesiones']), 'titulo': l['titulo'], 'autor': l['autor'], 'url': base + l['archivo']})
    for g, tipo in ((c['documentos'], 'documento'), (c['entregas'], 'entrega')):
        for d in g:
            for e, f in d['archivos']:
                if f.endswith('.pdf'): idx.append({'curso': c['curso'], 'tipo': tipo, 'titulo': d['titulo'] + ('' if e in ('PDF',) else ' · ' + e), 'url': base + f})
with open(os.path.join(RAIZ, 'derecho', 'materiales.json'), 'w', encoding='utf-8') as f:
    json.dump({'generado': 'tools/derecho_datos.py', 'base': 'https://politon.pe/joseguzman/', 'documentos': idx}, f, ensure_ascii=False, indent=1)
print('OK:', ' · '.join('%s: %d sesiones, %d lecturas' % (c['id'], len(c['sesiones']), len(c['lecturas'])) for c in salida))
