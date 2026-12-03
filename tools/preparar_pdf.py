"""Herramientas para publicar materiales de cursos (Maestría, Sistemas, Derecho): convierte a PDF, comprime, tacha correos,
teléfonos y códigos de alumno, y anonimiza trabajos en equipo.

  import sys; sys.path.insert(0, 'tools'); from preparar_pdf import preparar, anonimizar
  preparar(origen, destino_pdf)                           # sílabos, diapositivas, guías y entregas (tacha datos)
  preparar(origen, destino_pdf, tachar_datos=False)       # lecturas publicadas: no se tocan (solo se comprimen si pesan)
  anonimizar(pdf, destino, [('Nombre Apellido', 'Trabajo en equipo de 2 integrantes'), ('Compañero', '')])

Los códigos de alumno NO se escriben aquí (el repositorio es público): pásalos en la variable de entorno
TACHAR_CODIGOS="codigo1|codigo2" al correr el script. Correos y celulares (9 dígitos) se tachan siempre.
"""
import os, subprocess, shutil, tempfile, re
import pymupdf

EMAIL = re.compile(r'[\w.+-]+@[\w-]+\.[\w.-]+')
FONO = re.compile(r'^(\+?51)?9\d{8}$')
CODIGOS = [c for c in os.environ.get('TACHAR_CODIGOS', '').split('|') if c]


def a_pdf(src, tmp):
    if src.lower().endswith('.pdf'):
        return src
    subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', tmp, src], capture_output=True, timeout=300)
    out = os.path.join(tmp, os.path.basename(src).rsplit('.', 1)[0] + '.pdf')
    if not os.path.exists(out):
        raise RuntimeError('no se pudo convertir ' + src)
    return out


def tachar(doc, extra=()):
    hits = []
    for pg in doc:
        rects = []
        for w in pg.get_text('words'):
            t = w[4].strip('.,;:()[]<>«»"\'')
            if EMAIL.search(t) or FONO.match(t.replace(' ', '')) or any(c in t for c in CODIGOS):
                rects.append(pymupdf.Rect(w[:4])); hits.append(t)
        for s in list(extra):
            for r in pg.search_for(s):
                rects.append(r); hits.append(s)
        for r in rects:
            pg.add_redact_annot(r, fill=False)
        if rects:
            pg.apply_redactions(images=0, graphics=0)
    return hits


def preparar(src, dst, extra=(), umbral=2.5e6, tachar_datos=True):
    """Deja en dst un PDF listo para publicar. Comprime las imágenes si pesa más de `umbral` bytes."""
    os.makedirs(os.path.dirname(dst) or '.', exist_ok=True)
    tmp = tempfile.mkdtemp()
    pdf = a_pdf(src, tmp)
    hits = []
    if not tachar_datos and os.path.getsize(pdf) <= umbral:
        shutil.copyfile(pdf, dst)
    else:
        doc = pymupdf.open(pdf)
        if tachar_datos:
            hits = tachar(doc, extra)
        if os.path.getsize(pdf) > umbral:
            try:
                doc.rewrite_images(dpi_threshold=160, dpi_target=130, quality=72, lossy=True, lossless=True, bitonal=False, color=True, gray=True)
            except Exception as e:
                print('  (sin comprimir)', e)
        doc.save(dst, garbage=3, deflate=True, deflate_images=True, deflate_fonts=True)
        doc.close()
        if not hits and os.path.getsize(dst) >= os.path.getsize(pdf):
            shutil.copyfile(pdf, dst)
    shutil.rmtree(tmp, ignore_errors=True)
    print('%-55s %6.1f MB → %5.1f MB %s' % (os.path.basename(dst), os.path.getsize(src) / 1e6, os.path.getsize(dst) / 1e6, 'tachado: %d' % len(hits) if hits else ''))
    return hits


def anonimizar(pdf_in, dst, cambios):
    """cambios: [(texto a buscar, reemplazo o '')]; el reemplazo se escribe en el mismo lugar, sobre fondo blanco."""
    doc = pymupdf.open(pdf_in); n = 0
    for pg in doc:
        hay = False
        for txt, rep in cambios:
            for r in pg.search_for(txt):
                pg.add_redact_annot(r, text=rep or None, fontsize=max(6, r.height * 0.72), fill=(1, 1, 1))
                hay = True; n += 1
        if hay:
            pg.apply_redactions(images=0, graphics=0)
    doc.save(dst, garbage=3, deflate=True); doc.close()
    print('anonimizado', os.path.basename(dst), n, 'cambios')
