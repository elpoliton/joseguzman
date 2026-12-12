"""Convierte una ponencia que llega en PDF (no en PowerPoint) en una presentación web de la biblioteca.

Uso:  python3 tools/convertir_pdf.py entrada/<id>.json
El .json lleva los mismos datos que para un PowerPoint (id, titulo, subtitulo, categoria, subcategoria, fecha, lugar,
resumen, etiquetas, oculto) y, en lugar de "pptx", la clave "pdf" con la ruta del PDF; "version" (1 por defecto) da el
nombre del PDF de respaldo: media/<id>-v<version>.pdf.
Usa el mismo motor que tools/convertir_pptx.py: cada página se vuelve una diapositiva en imagen, el texto de la página
queda oculto para buscadores y lectores de pantalla, y los enlaces del PDF quedan clicables. No hay notas ni videos.
"""
import sys, os, json, shutil, re
import pymupdf as fitz

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import convertir_pptx as C


class _TF:
    def __init__(self, t): self.text = t


class _Shape:
    has_text_frame = True
    def __init__(self, t): self.text_frame = _TF(t)


class _El:
    def get(self, k, d=None): return None


class _Slide:
    has_notes_slide = False
    _element = _El()
    def __init__(self, page):
        bloques = [b[4].strip() for b in page.get_text('blocks') if b[4].strip()]
        self.shapes = [_Shape(b) for b in bloques]
        W, H = page.rect.width, page.rect.height
        self.links = []
        for l in page.get_links():
            u = l.get('uri') or ''
            if u.startswith(('http://', 'https://', 'mailto:')):
                r = l['from']
                self.links.append({'url': u, 'txt': page.get_textbox(r).strip().replace('\n', ' '), 'x': r.x0 / W, 'y': r.y0 / H, 'w': r.width / W, 'h': r.height / H})


class _Prs:
    def __init__(self, pdf):
        d = fitz.open(pdf)
        self.slides = [_Slide(p) for p in d]
        self.slide_width, self.slide_height = d[0].rect.width, d[0].rect.height


def main(meta_path):
    meta = json.load(open(meta_path, encoding='utf-8'))
    pdf = os.path.join(C.R, meta['pdf'])
    sid = C.slug(meta.get('id') or meta['titulo'])
    v = meta.get('version', 1)
    sh0 = C.sh

    def sh(*cmd, **kw):
        if cmd[0] == 'soffice':  # ya es PDF: solo se copia donde LibreOffice lo habría dejado
            out = cmd[cmd.index('--outdir') + 1]
            shutil.copy(pdf, os.path.join(out, sid + '.pdf'))
            return
        return sh0(*cmd, **kw)
    C.sh = sh
    C.Presentation = lambda _: _Prs(pdf)
    C.videos_de = lambda s, W, H: []
    C.enlaces_de = lambda s, W, H: s.links
    meta = dict(meta, pptx=meta['pdf'])
    tmp_meta = meta_path + '.tmp.json'
    json.dump(meta, open(tmp_meta, 'w', encoding='utf-8'), ensure_ascii=False)
    C.main(tmp_meta)
    if os.path.exists(meta_path):
        os.remove(meta_path)
    # PDF de respaldo con versión y ficha marcada como venida de PDF
    sub = C.slug(meta['subcategoria'])
    carpeta = os.path.join(C.R, 'ponencias', sub, sid)
    nuevo = f'{sid}-v{v}.pdf'
    os.replace(os.path.join(carpeta, 'media', sid + '.pdf'), os.path.join(carpeta, 'media', nuevo))
    idx = os.path.join(carpeta, 'index.html')
    html = open(idx, encoding='utf-8').read().replace(f'media/{sid}.pdf', f'media/{nuevo}')
    open(idx, 'w', encoding='utf-8').write(html)
    cab, P = C.leer_catalogo()
    for p in P:
        if p['id'] == sid:
            p['pdf'] = p['pdf'].replace(f'media/{sid}.pdf', f'media/{nuevo}')
            p['origen'] = 'pdf'
    C.guardar_catalogo(cab, P)


if __name__ == '__main__':
    for a in sys.argv[1:]:
        main(a)
