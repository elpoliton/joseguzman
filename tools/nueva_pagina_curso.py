"""Crea la página de un curso nuevo copiando la de un curso de Derecho y cambiando lo necesario.
Uso: python3 tools/nueva_pagina_curso.py <espacio> <ruta> "<Título>" "<descripción>" "<kick>" "<subtítulo>" "<pie>" <archivo-datos.js>
Ej.:  python3 tools/nueva_pagina_curso.py maestria comportamiento-politico-electoral "Comportamiento Político y Electoral" "…" "Maestría · FDCP, UNMSM" "…" "Materiales: sus autores y la UNMSM" maestria-datos.js
Después corre tools/menu.py para el menú."""
import os, sys, re
R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
esp, ruta, tit, desc, kick, sub, pie, datos = sys.argv[1:9]
NOMBRE = {'maestria': 'Maestría', 'sistemas': 'Sistemas', 'derecho': 'Derecho'}[esp]
s = open(os.path.join(R, 'derecho/mecanismos-alternativos/index.html'), encoding='utf-8').read()
url = 'https://politon.pe/joseguzman/%s/%s/' % (esp, ruta)
s = s.replace('https://politon.pe/joseguzman/derecho/mecanismos-alternativos/', url)
s = re.sub(r'<title>.*?</title>', '<title>%s | Jose Manuel Guzmán Valverde</title>' % tit, s)
s = re.sub(r'(<meta property="og:title" content=")[^"]*', r'\g<1>%s | Jose Manuel Guzmán Valverde' % tit, s)
s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + desc, s)
s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + desc, s)
s = s.replace('data-curso="mecanismos-alternativos"', 'data-curso="%s"' % ruta)
s = re.sub(r'<div class="kick">.*?</div>', '<div class="kick"><a href="../../estudios/">Estudios</a> › <a href="../">%s</a> · %s</div>' % (NOMBRE, kick), s, count=1)
s = re.sub(r'<h1>.*?</h1>', '<h1>%s</h1>' % tit, s, count=1)
s = re.sub(r'<p class="sub">.*?</p>', '<p class="sub">%s</p>' % sub, s, count=1, flags=re.S)
s = re.sub(r'<span>Materiales del curso:[^<]*</span>', '<span>%s</span>' % pie, s)
s = s.replace('<script src="../../assets/derecho-datos.js"></script>', '<script src="../../assets/%s"></script>' % datos)
os.makedirs(os.path.join(R, esp, ruta), exist_ok=True)
open(os.path.join(R, esp, ruta, 'index.html'), 'w', encoding='utf-8').write(s)
print('creada', esp + '/' + ruta + '/index.html')
