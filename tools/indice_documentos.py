"""Genera documentos.json (politon.pe/joseguzman/documentos.json): todos los PDF de la web en una sola lista.

Lo usa Marginalia (politon.pe/marginalia) para mostrar y anotar los documentos sin copiarlos: cada vez que se publica
la web, este archivo se regenera (paso «Índice de documentos» de .github/workflows/publicar.yml), así que Marginalia
siempre lee la versión al día. No necesita poppler ni LibreOffice: lee los catálogos que ya existen.
  · assets/derecho-datos.js  (cursos de Derecho: diapositivas, orientaciones, lecturas, documentos y entregas)
  · assets/curso-datos.js    (curso de contabilidad: materiales)
  · assets/ponencias.js      (PDF de respaldo de cada ponencia)
  · assets/aml-datos.js      (Asamblea Metropolitana de Lima: documentos, informes y archivos de sesiones)
Formato de cada documento: id (estable, sale de la ruta), espacio, curso, tipo, sesion, titulo, autor, paginas, url (relativa a la web),
huella (cambia si cambia el contenido) y bytes.
"""
import os, json, hashlib, datetime

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
BASE = 'https://politon.pe/joseguzman/'


def cargar(js, var):
    s = open(os.path.join(R, 'assets', js), encoding='utf-8').read()
    return json.loads(s[s.index('=', s.index(var)) + 1:].strip().rstrip(';'))


def huella(rel):
    """Huella del contenido: si cambia, el documento cambió (Marginalia puede volver a cargarlo)."""
    h = hashlib.sha1()
    with open(os.path.join(R, rel), 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()[:12]


docs = []
def add(espacio, curso, tipo, titulo, rel, sesion=None, autor=None, paginas=None):
    if not os.path.exists(os.path.join(R, rel)):
        return
    docs.append({'id': hashlib.sha1(rel.encode()).hexdigest()[:12], 'espacio': espacio, 'curso': curso, 'tipo': tipo, 'sesion': sesion,
                 'titulo': titulo, 'autor': autor, 'paginas': paginas, 'url': rel, 'huella': huella(rel), 'bytes': os.path.getsize(os.path.join(R, rel))})

# Derecho
for c in cargar('derecho-datos.js', 'window.DERECHO')['cursos']:
    base = 'derecho/' + c['ruta'] + 'materiales/'
    for s in c['sesiones']:
        if s['diapositivas']:
            add('Derecho', c['curso'], 'diapositivas', s['titulo'], base + s['diapositivas'], s['etiqueta'], paginas=s.get('paginasDiap'))
        if s['orientacion'] and s['orientacion']['pdf']:
            add('Derecho', c['curso'], 'orientacion', 'Orientación · ' + s['titulo'], base + s['orientacion']['pdf'], s['etiqueta'])
        for e, f in s['extra']:
            if f.endswith('.pdf'):
                add('Derecho', c['curso'], 'material', e + ' · ' + s['titulo'], base + f, s['etiqueta'])
    for l in c['lecturas']:
        add('Derecho', c['curso'], 'lectura', l['titulo'], base + l['archivo'], ','.join(str(n) for n in l['sesiones']) or None, l['autor'], l['paginas'])
    for grupo, tipo in ((c['documentos'], 'documento'), (c['entregas'], 'entrega')):
        for d in grupo:
            for e, f in d['archivos']:
                if f.endswith('.pdf'):
                    add('Derecho', c['curso'], tipo, d['titulo'] + ('' if e == 'PDF' else ' · ' + e), base + f)

# Contabilidad (curso CERTUS)
try:
    C = cargar('curso-datos.js', 'window.CURSO')
    for g in C['materiales']:
        for it in g['items']:
            for e, f in it[2]:
                if f.endswith('.pdf'):
                    add('Contabilidad', C['curso'], 'entrega' if g['grupo'] == 'Mis entregas' else 'material', it[0] + ('' if e == 'PDF' else ' · ' + e), 'contabilidad/curso/materiales/' + f)
except Exception as e:
    print('! contabilidad:', e)

# Ponencias (PDF de respaldo)
for p in cargar('ponencias.js', 'window.PONENCIAS'):
    if p.get('oculto') or not p.get('pdf'):
        continue
    add('Ponencias', p.get('categoria'), 'ponencia', p['titulo'], 'ponencias/' + p['pdf'], paginas=p.get('diapositivas'))

# Asamblea Metropolitana de Lima
try:
    A = cargar('aml-datos.js', 'window.AML')
    for g in A['documentos']:
        for d in g['items']:
            if d.get('archivo', '').endswith('.pdf'):
                add('Asamblea Metropolitana', g['grupo'], 'documento', d['titulo'], 'aml/' + d['archivo'])
    for r in A['rendicion']:
        for e, f in r.get('archivos', []):
            if f.endswith('.pdf'):
                add('Asamblea Metropolitana', 'Rendición de cuentas', 'informe', r['titulo'] + ' · ' + e, 'aml/' + f, r.get('periodo'))
    for se in A['sesiones']:
        for e, f in se.get('archivos', []):
            if f.endswith('.pdf'):
                add('Asamblea Metropolitana', 'Sesiones', 'documento', se['titulo'] + ' · ' + e, 'aml/' + f, se.get('fecha'))
except Exception as e:
    print('! aml:', e)

out = {'web': BASE, 'generado': datetime.date.today().isoformat(), 'total': len(docs), 'documentos': docs}
with open(os.path.join(R, 'documentos.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
print('documentos.json:', len(docs), 'PDF')
