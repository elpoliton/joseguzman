# Fuentes HTML de ponencias

Algunas ponencias se diseñan en HTML (escenario de 1600×900 px, una `<section class="s">` por diapositiva) y se publican como PDF. Aquí se guarda la fuente de cada versión, para poder cambiarlas sin rehacerlas.

## Cambiar una ponencia
1. Copia la última versión con el número siguiente (por ejemplo, `…-v2.html` → `…-v3.html`). No se borran las versiones anteriores.
2. Edita el texto en el HTML. Cada diapositiva empieza con un comentario `<!-- n -->`; el número de abajo a la derecha está en `<div class="pie">`.
3. Imprime a PDF con Playwright (`page.pdf(width='1600px', height='900px', print_background=True)`) y revisa que nada choque con el pie.
4. Copia el PDF a `entrada/<id>.pdf`, crea `entrada/<id>.json` con `"version": <n>` y corre `python3 tools/convertir_pdf.py entrada/<id>.json`.
5. **El conversor borra la carpeta de la ponencia**: antes de correrlo, respalda los PDF anteriores de `media/` y vuelve a copiarlos después.

## Ponencias con fuente aquí
- `gi-estudios-parlamentarios-electorales/`: «Formemos el Grupo de Investigación en Estudios Parlamentarios y Electorales» (v1: 10 diapositivas; v2: 12, suma categorías y redes internacionales; v3: nombre POLITON, por qué se llama así y contacto; v4: 14, suma proyectos y servicios y el reconocimiento de 2018).
