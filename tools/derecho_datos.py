"""Genera assets/derecho-datos.js: el espacio de Derecho (politon.pe/joseguzman/derecho/).

Uso:  python3 tools/derecho_datos.py
Los archivos de cada curso están en derecho/<curso>/materiales/. Para sumar un documento:
cópialo ahí (si es Word o PowerPoint, guarda también su PDF con el mismo nombre para el visor)
y agrégalo abajo, en SESIONES, LECTURAS, DOCUMENTOS o ENTREGAS. Luego ejecuta este script.
El «logro de la sesión» se lee solo de la diapositiva en PDF (pdftotext), si existe.
"""
import os, re, json, subprocess

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))

# ---------------------------------------------------------------- Mecanismos Alternativos de Resolución de Conflictos (UCV)
MARC_DIR = 'derecho/mecanismos-alternativos'

# n, título, evidencia, fecha (cronograma del curso), unidad
SESIONES = [
    (1, 'El conflicto', 'Control de lectura', '31/10/2026', 1),
    (2, 'La autonomía privada y los mecanismos de solución de conflictos', 'Control de lectura: autonomía privada y solución de conflictos', '31/10/2026', 1),
    (3, 'Mecanismos alternativos de solución de conflictos', 'Informe académico', '01/11/2026', 1),
    (4, 'La negociación', 'Práctica calificada', '01/11/2026', 1),
    (5, 'Formas de justicia alternativa', 'Control de lectura', '07/11/2026', 1),
    (6, 'Función histórica de la conciliación extrajudicial', 'Foro', '07/11/2026', 1),
    (7, 'Naturaleza jurídica de la conciliación extrajudicial y las materias conciliables', 'Práctica calificada', '08/11/2026', 1),
    (8, 'Examen parcial', 'Examen parcial', '08/11/2026', 1),
    (9, 'Fases de la audiencia en el proceso de conciliación extrajudicial', 'Informe académico', '14/11/2026', 2),
    (10, 'Rol del conciliador y de las partes conciliantes', 'Exposición del informe académico', '14/11/2026', 2),
    (11, 'Aspectos generales del arbitraje', 'Foro', '15/11/2026', 2),
    (12, 'Tratamiento normativo del arbitraje', 'Control de lectura', '15/11/2026', 2),
    (13, 'Convenio arbitral y las partes', 'Informe académico', '21/11/2026', 2),
    (14, 'Convenio arbitral y las partes', 'Organizador visual', '21/11/2026', 2),
    (15, 'El arbitraje en las entidades públicas', 'Exposición del informe final', '22/11/2026', 2),
    (16, 'Examen final', 'Examen final, rezagados y recuperación del examen parcial', '22/11/2026', 2),
]
# diapositivas y orientación de cada sesión: [etiqueta, archivo]
def archivos_sesion(n):
    nn = '%02d' % n
    diap = 'sesion-%s.ppt' % nn if n == 8 else 'sesion-%s.pptx' % nn
    ori = 'diseno-de-sesion-14.docx' if n == 14 else 'orientacion-%s.docx' % nn
    return diap, ori

# id, título, autor(es), páginas, sesiones donde se pide, archivo
LECTURAS = [
    ('teoria-conflicto', 'Teoría del conflicto y mecanismos de solución', 'Libro de consulta (para la actividad académica: páginas 17 a 40)', 166, [1], 'lectura-teoria-del-conflicto.pdf'),
    ('leyva', 'Autonomía privada y contrato', 'José Leyva Saavedra', 24, [2], 'lectura-leyva-autonomia-privada-y-contrato.pdf'),
    ('palacios', 'Autonomía privada, principio de legalidad y derecho civil', 'Eric Palacios Martínez', 14, [2], 'lectura-palacios-autonomia-privada-legalidad.pdf'),
    ('iberico', 'Rondas campesinas: realidad sociopolítica y una aproximación a su ordenamiento jurídico', 'Fernando Iberico Castañeda', 8, [5], 'lectura-iberico-rondas-campesinas.pdf'),
    ('hernandez', 'Etnicidad, justicia y violencia: las rondas campesinas de una provincia de los Andes peruanos', 'J. Gustavo Hernández', 20, [5], 'lectura-hernandez-etnicidad-justicia-violencia.pdf'),
    ('vigil', 'Las conciliaciones', 'Clotilde Cristina Vigil Curo · Revista de Derecho y Ciencia Política (UNMSM), 1999', 27, [6, 9], 'lectura-vigil-las-conciliaciones.pdf'),
    ('guzman-barron', 'La conciliación: principales antecedentes y características', 'César Guzmán Barrón', 8, [6], 'lectura-guzman-barron-la-conciliacion.pdf'),
    ('huarcaya', 'Avizorando el avance de la conciliación: perspectiva comparada de la regulación de la conciliación en legislaciones de otras latitudes', 'Edith Griselda Huarcaya Portilla · Revista Yachaq n.º 18, 2025', 18, [7], 'lectura-huarcaya-conciliacion-comparada.pdf'),
    ('leturia', 'Análisis de la Ley de Conciliación Extrajudicial y su reglamento', 'Eduardo Leturia López y Luis Alfonso Morey Estremadoyro', 17, [7], 'lectura-leturia-ley-de-conciliacion.pdf'),
    ('yupanqui', 'La efectividad de la conciliación y una nueva mirada para el desarrollo de la audiencia de conciliación acorde con los principios del proceso laboral', 'Mileny Yupanqui Esquivel y Josesaúl Casas Chusho · Revista de Derecho Procesal del Trabajo, 2021', 19, [9], 'lectura-yupanqui-efectividad-conciliacion.pdf'),
    ('sierra', 'Conciliación extrajudicial en la realidad peruana', 'Vanessa Magally Sierra Chávez · Derecho y Cambio Social', 2, [10], 'lectura-sierra-conciliacion-realidad-peruana.pdf'),
    ('sierralta', 'La negociación en el proceso conciliatorio', 'Aníbal Sierralta Ríos', 28, [10], 'lectura-sierralta-negociacion-conciliatorio.pdf'),
    ('vera', 'Consideraciones generales acerca del arbitraje', 'Giusseppi Vera Cacho · Ius et Praxis n.º 44, 2013', 24, [11], 'lectura-vera-consideraciones-arbitraje.pdf'),
    ('barchi', 'El convenio arbitral en el Decreto Legislativo 1071', 'Luciano Barchi Velaochaga · Ius et Praxis n.º 44, 2013', 44, [11, 12], 'lectura-barchi-convenio-arbitral.pdf'),
    ('servan', 'La excepción de convenio arbitral en la Ley Peruana de Arbitraje y la Convención de Nueva York', 'Nicolás Serván Eyzaguirre y Daichi Yano Tsuha', 18, [13], 'lectura-servan-excepcion-convenio-arbitral.pdf'),
    ('morales', 'La «extensión» del convenio arbitral: el enfoque desde el derecho contractual', 'Alonso Morales Acosta y Christian Guzmán Arias · Ius et Praxis n.º 54, 2022', 20, [13], 'lectura-morales-extension-convenio-arbitral.pdf'),
    ('tafur', 'El arbitraje administrativo en la contratación pública peruana: ¿evolución o contradicción?', 'Sergio Alberto Tafur Scaglia · Advocatus n.º 39, 2021', 14, [14, 15], 'lectura-tafur-arbitraje-administrativo.pdf'),
    ('institucional', 'Arbitraje institucional en la contratación pública', 'Artículo de revista, 2015', 8, [15], 'lectura-arbitraje-institucional-contratacion-publica.pdf'),
]

# título, descripción, [[etiqueta, archivo], …]
DOCUMENTOS = [
    ('Sílabo', 'Datos del curso, competencias, sumilla, las dos unidades sesión por sesión, evaluación y bibliografía.', [['PDF', 'silabo.pdf']]),
    ('Cronograma de actividades de evaluación', 'Qué se evalúa en cada sesión y en qué fecha.', [['Ver', 'cronograma.docx'], ['Word', 'cronograma.docx']]),
    ('Reglamento de la Defensa del Estado', 'Documento académico compartido en el aula virtual.', [['Ver', 'reglamento-defensa-del-estado.doc'], ['Word', 'reglamento-defensa-del-estado.doc']]),
    ('Plantilla para la presentación del docente', 'Plantilla de diapositivas del curso.', [['Ver', 'plantilla-presentacion-docente.pptx'], ['PowerPoint', 'plantilla-presentacion-docente.pptx']]),
]

ENTREGAS = [
    ('Análisis e interpretación del conflicto (págs. 17 a 40)', 'Actividad académica de la semana 1: lectura y análisis del capítulo «El conflicto», con reflexión personal, hecho a mano alzada. Entregado el 22/11/2026.', [['Imagen', 'entrega-analisis-del-conflicto.png']]),
]


def pdf_de(archivo):
    """PDF que se muestra en el visor: el mismo archivo si ya es PDF, o su conversión con el mismo nombre."""
    base = os.path.join(RAIZ, MARC_DIR, 'materiales')
    if archivo.lower().endswith('.pdf'):
        return archivo
    p = re.sub(r'\.(pptx?|docx?)$', '.pdf', archivo, flags=re.I)
    return p if os.path.exists(os.path.join(base, p)) else None


def logro(pdf):
    if not pdf:
        return ''
    try:
        t = subprocess.run(['pdftotext', '-f', '1', '-l', '4', os.path.join(RAIZ, MARC_DIR, 'materiales', pdf), '-'], capture_output=True, text=True).stdout
    except Exception:
        return ''
    t = re.sub(r'\s+', ' ', t)
    m = re.search(r'LOGRO DE LA SESI[OÓ]N\s*(.+?)\s*(IMPORTANCIA DE LA|AGENDA|$)', t)
    s = m.group(1).strip() if m else ''
    return s[:600]


def tam(archivo):
    p = os.path.join(RAIZ, MARC_DIR, 'materiales', archivo)
    return os.path.getsize(p) if os.path.exists(p) else 0


sesiones = []
for n, tit, evid, fecha, unidad in SESIONES:
    diap, ori = archivos_sesion(n)
    pd, po = pdf_de(diap), pdf_de(ori)
    sesiones.append({'n': n, 'titulo': tit, 'evidencia': evid, 'fecha': fecha, 'unidad': unidad, 'logro': logro(pd),
                     'diapositivas': {'archivo': diap, 'pdf': pd, 'bytes': tam(diap)} if tam(diap) else None,
                     'orientacion': {'archivo': ori, 'pdf': po} if tam(ori) else None,
                     'lecturas': [l[0] for l in LECTURAS if n in l[4]]})

lecturas = [{'id': i, 'titulo': t, 'autor': a, 'paginas': p, 'sesiones': s, 'archivo': f} for i, t, a, p, s, f in LECTURAS]
faltan = [f for f in [l['archivo'] for l in lecturas] + [x[1] for d in DOCUMENTOS for x in d[2]] + [x[1] for e in ENTREGAS for x in e[2]] if not tam(f)]
if faltan:
    print('! faltan en materiales/:', ', '.join(sorted(set(faltan))))

DERECHO = {
    'cursos': [{
        'id': 'mecanismos-alternativos',
        'ruta': 'mecanismos-alternativos/',
        'curso': 'Mecanismos Alternativos de Resolución de Conflictos',
        'corto': 'MARC',
        'institucion': 'Universidad César Vallejo',
        'programa': 'Programa de Derecho · Facultad de Derecho y Ciencias Políticas',
        'semestre': '202602', 'ciclo': 'IV', 'modalidad': 'Semipresencial', 'creditos': 4, 'horas': 80, 'sesiones': 16,
        'sumilla': 'Desarrolla habilidades para resolver conflictos desde la perspectiva autocompositiva y heterocompositiva: teoría del conflicto, su estructura, su resolución y una visión general de la legislación nacional y comparada.',
        'unidades': ['El conflicto y la negociación', 'La conciliación extrajudicial y el arbitraje'],
        'ods': 'ODS 16: Paz, justicia e instituciones sólidas',
        'resumen': 'Negociación, conciliación extrajudicial y arbitraje: 16 sesiones con sus diapositivas, orientaciones y lecturas.',
        'sesionesDetalle': sesiones,
        'lecturas': lecturas,
        'documentos': [{'titulo': t, 'desc': d, 'archivos': a} for t, d, a in DOCUMENTOS],
        'entregas': [{'titulo': t, 'desc': d, 'archivos': a} for t, d, a in ENTREGAS],
    }]
}
for c in DERECHO['cursos']:
    for grupo in (c['documentos'], c['entregas']):
        for d in grupo:
            d['archivos'] = [[e, f, pdf_de(f) if e != 'Word' and e != 'PowerPoint' else None] for e, f in d['archivos']]

with open(os.path.join(RAIZ, 'assets', 'derecho-datos.js'), 'w', encoding='utf-8') as f:
    f.write('/* derecho-datos.js — generado por tools/derecho_datos.py (no editar a mano) */\nwindow.DERECHO = ')
    f.write(json.dumps(DERECHO, ensure_ascii=False, separators=(',', ':')))
    f.write(';\n')
print('OK: %d sesiones, %d lecturas, logros leídos: %d' % (len(sesiones), len(lecturas), sum(1 for s in sesiones if s['logro'])))
