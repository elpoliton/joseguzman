"""Pone el mismo menú superior en todas las páginas públicas de politon.pe/joseguzman.

Uso:  python3 tools/menu.py        (vuelve a escribir el <nav> de la barra superior; se puede correr las veces que quieras)
Menú: Sobre mí · Estudios · Ponencias · Actividades · AML.
También pone el nombre completo en la marca de la barra y, en el pie, los accesos discretos a la Hoja de vida (CV) y a Contabilidad. Las páginas de Contabilidad, Derecho, Maestría y Sistemas
cuelgan de «Estudios» (/estudios/). Si agregas una página pública nueva con la barra <header class="top">, vuelve a correrlo.
No toca admin/, control/, cuentas-claras/, paginas/, aml/moderar/ ni las presentaciones (tienen su propia barra).
"""
import os, re, glob

R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
FUERA = ('admin/', 'control/', 'cuentas-claras/', 'paginas/', 'aml/moderar/', 'entrada/', 'tools/', 'node_modules/')
ESTUDIOS = ('estudios/', 'contabilidad/', 'derecho/', 'maestria/', 'sistemas/')
ITEMS = [('Sobre mí', '#sobre-mi', None, True), ('Estudios', 'estudios/', ESTUDIOS, False), ('Ponencias', 'ponencias/', ('ponencias/',), False),
         ('Actividades', 'actividades/', ('actividades/',), False), ('AML', 'aml/', ('aml/',), False)]


def menu(rel):
    prof = rel.count('/')
    r = '../' * prof
    out = []
    for txt, href, secc, opt in ITEMS:
        if rel == 'index.html' and opt:
            out.append('<a class="opt" href="#sobre-mi">Sobre mí</a><a class="opt" href="#trayectoria">Trayectoria</a>')
            continue
        cur = bool(secc) and rel.startswith(secc)
        out.append('<a%s href="%s"%s>%s</a>' % (' class="opt"' if opt else '', r + href, ' aria-current="page"' if cur else '', txt))
    return '<nav>' + ''.join(out) + '</nav>'


n = 0
for p in sorted(glob.glob(os.path.join(R, '**', 'index.html'), recursive=True)):
    rel = os.path.relpath(p, R).replace(os.sep, '/')
    if rel.startswith(FUERA) or '/materiales/' in rel or (rel.startswith('ponencias/') and rel != 'ponencias/index.html'):
        continue
    s = open(p, encoding='utf-8').read()
    m = re.search(r'(<header class="top[^"]*">.*?)<nav>.*?</nav>', s, re.S)
    if not m:
        continue
    nuevo = s[:m.start()] + m.group(1) + menu(rel) + s[m.end():]
    nuevo = nuevo.replace('<i class="mono">JG</i><span>Jose Manuel Guzmán</span>', '<i class="mono">JG</i><span>Jose Manuel Guzmán Valverde</span>')
    r = '../' * rel.count('/')
    nuevo = re.sub(r'<span class="pie-links"><span>Más:</span>(?:<a [^>]*>[^<]*</a>)*</span>', '', nuevo)
    pie = '<span class="pie-links"><span>Más:</span><a href="%scv/">Hoja de vida (CV)</a><a href="%scontabilidad/">Contabilidad</a></span>' % (r, r)
    nuevo = re.sub(r'(<footer class="foot[^"]*"><div class="wrap"><span>© [^<]*</span>)', lambda x: x.group(1) + pie, nuevo, count=1)
    if nuevo != s:
        open(p, 'w', encoding='utf-8').write(nuevo); n += 1
print('menú actualizado en', n, 'páginas')
