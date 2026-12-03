"""Motor común de los espacios de cursos: Derecho (/derecho/), Maestría (/maestria/) y Sistemas (/sistemas/).

Cada espacio tiene su catálogo (tools/derecho_datos.py, tools/maestria_datos.py, tools/sistemas_datos.py) con una lista
CURSOS y llama a generar(...). Esto escribe assets/<espacio>-datos.js, que lee assets/derecho.js (el motor de las páginas).
Los archivos de cada curso viven en <carpeta>/<ruta>/materiales/. Solo se publican PDF (más imágenes de entregas):
los PowerPoint, Word y Excel se convierten a PDF antes de subirlos (pedido de Jose: que no pesen).
"""
import os, re, json, subprocess

RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))


def S(n, titulo, evidencia='', fecha='', unidad=1, diap=None, ori=None, lec=(), extra=(), detalle='', etiqueta=None, logro=''):
    """Una sesión. diap: PDF de diapositivas (o lista de PDF) · ori: base del archivo de orientación (sin extensión)
    · lec: ids de lecturas · extra: [[etiqueta, archivo], …] (guías, manuales…) · detalle: temas."""
    return dict(n=n, titulo=titulo, evidencia=evidencia, fecha=fecha, unidad=unidad, diap=diap, ori=ori, lec=list(lec), extra=[list(x) for x in extra], detalle=detalle, etiqueta=etiqueta, logro=logro)


def generar(carpeta, var, salida_js, cursos, base=None, extra_global=None):
    """carpeta: 'derecho' · var: nombre de la variable global (window.<var>) · salida_js: assets/<x>-datos.js
    base: valores por defecto de cada curso (institucion, programa, semestre…) · extra_global: claves del espacio."""
    base = base or {}

    def ruta_mat(c, f):
        return os.path.join(RAIZ, carpeta, c['ruta'], 'materiales', f)

    def existe(c, f):
        return bool(f) and os.path.exists(ruta_mat(c, f))

    def paginas(c, f):
        try:
            out = subprocess.run(['pdfinfo', ruta_mat(c, f)], capture_output=True, text=True).stdout
            return int(re.search(r'Pages:\s+(\d+)', out).group(1))
        except Exception:
            return None

    def logro(c, pdf):
        if not existe(c, pdf) or not pdf.endswith('.pdf'):
            return ''
        t = subprocess.run(['pdftotext', '-f', '1', '-l', '4', ruta_mat(c, pdf), '-'], capture_output=True, text=True).stdout
        t = re.sub(r'\s+', ' ', t)
        m = re.search(r'LOGRO DE LA SESI[OÓ]N\s*(.+?)\s*(IMPORTANCIA DE LA|AGENDA|$)', t)
        return m.group(1).strip()[:600] if m else ''

    faltan, salida = [], []
    for c0 in cursos:
        c = dict(base); c.update(c0)

        def ver(f):
            if f and f.startswith(('http://', 'https://')):
                return f  # enlace externo (lectura en la web de la revista, etc.)
            if f and not existe(c, f):
                faltan.append(c['id'] + '/' + f)
            return f if existe(c, f) else None
        ses = []
        for s in c['sesiones']:
            ori = None
            if s['ori']:
                pdf, doc = ver(s['ori'] + '.pdf'), next((s['ori'] + e for e in ('.docx', '.doc') if existe(c, s['ori'] + e)), None)
                ori = {'pdf': pdf, 'doc': doc} if (pdf or doc) else None
            diaps = s['diap'] if isinstance(s['diap'], (list, tuple)) else ([s['diap']] if s['diap'] else [])
            diaps = [ver(x) for x in diaps]
            diaps = [x for x in diaps if x]
            d = diaps[0] if diaps else None
            ses.append({'n': s['n'], 'etiqueta': s['etiqueta'] or ((c.get('etiqueta') or 'S') + str(s['n'])), 'titulo': s['titulo'], 'evidencia': s['evidencia'], 'fecha': s['fecha'], 'unidad': s['unidad'],
                        'logro': s.get('logro') or logro(c, d), 'detalle': s['detalle'], 'diapositivas': d, 'paginasDiap': paginas(c, d) if d else None,
                        'masDiap': [[x, paginas(c, x)] for x in diaps[1:]], 'orientacion': ori,
                        'lecturas': s['lec'], 'extra': [[e, f] for e, f in s['extra'] if ver(f)]})
        lec = [{'id': i, 'titulo': t, 'autor': a, 'archivo': f, 'paginas': paginas(c, f), 'sesiones': [s['n'] for s in c['sesiones'] if i in s['lec']]} for i, t, a, f in c['lecturas'] if ver(f)]

        def grupo(lista):
            return [{'titulo': t, 'desc': d, 'archivos': [[e, f] for e, f in a if ver(f)]} for t, d, a in lista]
        sal = {k: c.get(k) for k in ('id', 'ruta', 'grupo', 'curso', 'ciclo', 'creditos', 'horas', 'modalidad', 'sumilla', 'unidades', 'resumen',
                                     'institucion', 'programa', 'semestre', 'docente', 'crumb', 'nota')}
        sal.update({'ponencias': c.get('ponencias', []), 'enlaces': c.get('enlaces', []), 'sesiones': ses, 'lecturas': lec,
                    'documentos': grupo(c.get('documentos', [])), 'entregas': grupo(c.get('entregas', []))})
        salida.append(sal)

    if faltan:
        print('! faltan en materiales/:', ', '.join(faltan))
    datos = dict(extra_global or {}); datos['carpeta'] = carpeta; datos['cursos'] = salida
    with open(os.path.join(RAIZ, 'assets', salida_js), 'w', encoding='utf-8') as f:
        f.write('/* %s — generado por tools/ (no editar a mano) */\nwindow.%s = ' % (salida_js, var))
        f.write(json.dumps(datos, ensure_ascii=False, separators=(',', ':')))
        f.write(';\n')
    print('OK %s:' % carpeta, ' · '.join('%s: %d sesiones, %d lecturas' % (c['id'], len(c['sesiones']), len(c['lecturas'])) for c in salida))
    return salida
