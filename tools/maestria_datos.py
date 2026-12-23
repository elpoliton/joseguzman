"""Genera assets/maestria-datos.js: la Maestría en Estudios Parlamentarios y Electorales (politon.pe/joseguzman/maestria/).

Uso:  python3 tools/maestria_datos.py
Cada curso vive en maestria/<ruta>/ (su index.html lleva data-curso="<id>") y sus archivos en maestria/<ruta>/materiales/.
Todo se publica en PDF (las diapositivas de Canva se comprimen; los PowerPoint y Word se convierten). En el sílabo y en las
diapositivas se tachan correos y teléfonos de los docentes; las lecturas publicadas se dejan como están.
No se publican: libros completos con derechos de autor (se citan sin archivo), la lista de estudiantes, rúbricas con notas,
ni enlaces de Meet o grabaciones. Los trabajos en equipo van sin los nombres de los compañeros.
Motor común: tools/espacios.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from espacios import S, generar

CURSOS = []
EXTRA_2189_10 = [['El Informe Church: operaciones clandestinas en Chile (1963-1973)', 'https://www.derechos.org/nizkor/chile/doc/encubierta.html'], ['Acción encubierta en Chile (National Security Archive)', 'https://nsarchive.gwu.edu/briefing-book/intelligence/2025-12-04/covert-action-chile-significant-documents']]

# ------------------------------------------------------------------ Administración y Justicia Electoral
CURSOS.append(dict(
    id='administracion-justicia-electoral', ruta='administracion-justicia-electoral/', grupo='Semestre 2026-II',
    curso='Administración y Justicia Electoral', docente='Dr. Fernando Tuesta Soldevilla', creditos=4, horas=48, modalidad='Semipresencial',
    sumilla='Forma gestores electorales mediante el estudio de los principios, desafíos y componentes de la administración electoral: marcos normativos, diseño institucional, funciones de los órganos electorales, resolución de controversias, mecanismos de impugnación, inclusión y protección de derechos políticos. Examina la desinformación, la ciberseguridad, el financiamiento político, la violencia política y la gestión de comicios.',
    unidades=['Democracia y administración pública', 'Administración electoral', 'Justicia electoral', 'Ciclos y procesos electorales'],
    resumen='Organismos electorales, justicia electoral, ciclo electoral y padrón, con el caso peruano como laboratorio: diapositivas de cada sesión y sus lecturas.',
    sesiones=[
        S(1, 'Democracia, Estado y administración electoral', fecha='15/09/2026', unidad=1, diap='sesion-01.pdf', lec=['hartlyn'], detalle='Función electoral, administración y justicia como funciones diferenciadas, Estado de derecho, legitimidad y gobernanza electoral.'),
        S(2, 'Gobernanza, integridad y calidad electoral', fecha='22/09/2026', unidad=1, diap='sesion-02.pdf', lec=['tarouco'], detalle='Gobernanza e integridad electoral, calidad de las elecciones, actores públicos y no estatales, criterios de evaluación y confianza.'),
        S(3, 'Modelos de organismos electorales y distribución de funciones', fecha='29/09/2026', unidad=1, diap='sesion-03.pdf', lec=['tuesta', 'tratado'], detalle='Modelos independientes, gubernamentales y mixtos; concentración o separación de funciones; autonomía y diseño garantista.'),
        S(4, 'Administración electoral: funciones, organización y capacidad institucional', fecha='29/09/2026', unidad=2, diap='sesion-04.pdf', lec=['tratado'], detalle='Funciones, profesionalización, recursos humanos, planificación operativa, capacitación y gestión en contextos críticos.'),
        S(5, 'Autonomía, independencia y relaciones interinstitucionales', fecha='06/10/2026', unidad=2, diap='sesion-05.pdf', lec=['galvan'], detalle='Autonomía e independencia, controles, relación JNE-ONPE-RENIEC, confianza y límites competenciales.'),
        S(6, 'Tecnología, información y riesgos en la administración electoral', fecha='20/10/2026', unidad=2, diap='sesion-06.pdf', detalle='Digitalización, inteligencia artificial, voto electrónico, ciberseguridad, desinformación, protección de datos y auditabilidad.'),
        S(7, 'Justicia electoral: concepto, funciones y fundamentos', fecha='27/10/2026', unidad=3, diap='sesion-07.pdf', lec=['orozco'], detalle='Justicia electoral, derecho procesal, jurisdicción, juez electoral, tutela judicial efectiva y garantías.'),
        S(8, 'Modelos de justicia y resolución de controversias electorales', fecha='27/10/2026', unidad=3, diap='sesion-08.pdf', lec=['tipos'], detalle='Sistemas de justicia electoral: órganos especializados, judiciales y administrativos; modelos comparados y competencias.'),
        S(9, 'Impugnación, litigio y decisión electoral', fecha='03/11/2026', unidad=3, diap='sesion-09.pdf', lec=['vickery', 'tratado'], detalle='Medios de impugnación, legitimación, plazos, motivación, prueba, nulidad y firmeza.'),
        S(10, 'Derechos político-electorales, inclusión y nuevos conflictos', fecha='10/11/2026', unidad=3, diap='sesion-10.pdf', lec=['rios', 'tratado'], detalle='Sufragio activo y pasivo, igualdad e inclusión, violencia política de género y digital, estándares interamericanos.'),
        S(11, 'El ciclo electoral: planificación, logística y gestión de riesgos', fecha='17/11/2026', unidad=4, diap='sesion-11.pdf', detalle='Calendario, planificación, logística, documentación, riesgos, prevención, coordinación y resiliencia.'),
        S(12, 'Registro, identificación y padrón electoral', fecha='24/11/2026', unidad=4, diap='sesion-12.pdf', lec=['velarde', 'tratado'], detalle='Registro civil y electoral, padrón, actualización y depuración, biometría, auditoría y verificación.'),
        S(13, 'Organizaciones políticas, campañas, financiamiento e información electoral', fecha='24/11/2026', unidad=4, diap='sesion-13.pdf', lec=['casas', 'tratado'], detalle='Candidaturas, partidos, campañas, propaganda, financiamiento, fiscalización y rendición de cuentas.'),
        S(14, 'Jornada electoral, escrutinio, resultados y proclamación', unidad=4, lec=['tratado'], detalle='Mesas, materiales, secreto del voto, escrutinio, transmisión, publicación de resultados y proclamación.'),
    ],
    lecturas=[
        ('hartlyn', 'La importancia de la gobernanza electoral y la calidad de las elecciones en la América Latina contemporánea', 'Jonathan Hartlyn, Jennifer McCoy y Thomas M. Mustillo · América Latina Hoy, 51 (2009)', 'lectura-hartlyn-gobernanza-electoral.pdf'),
        ('tarouco', 'Integridad electoral: desarrollos conceptuales y desafíos metodológicos', 'Gabriela da Silva Tarouco · Revista Elecciones, 22(25), 2023', 'lectura-tarouco-integridad-electoral.pdf'),
        ('tuesta', 'Un debate pendiente: el diseño garantista de los organismos electorales', 'Fernando Tuesta Soldevilla (2009)', 'lectura-tuesta-diseno-garantista.pdf'),
        ('galvan', 'Confianza ciudadana y diseño de organismos electorales en América Latina (2017-2020)', 'Facundo Galván · Revista Elecciones, 22(25), 2023', 'lectura-galvan-confianza-organismos-electorales.pdf'),
        ('orozco', 'Justicia electoral', 'J. Jesús Orozco Henríquez', 'lectura-orozco-justicia-electoral.pdf'),
        ('tipos', 'Clasificación de los tipos de justicia electoral', 'Lectura 8 del curso', 'lectura-tipos-de-justicia-electoral.pdf'),
        ('vickery', 'GUARDE: directrices para la comprensión y resolución de conflictos electorales', 'Chad Vickery (ed.) · IFES, 2011', 'lectura-vickery-conflictos-electorales.pdf'),
        ('rios', 'Violencia política de género en la esfera digital en América Latina', 'Marcela Ríos Tobar · International IDEA, 2024', 'lectura-rios-violencia-politica-de-genero.pdf'),
        ('velarde', 'La elaboración del padrón electoral en tiempos de pandemia: las Elecciones Generales 2021 en Perú', 'Velarde Koechlin, Sánchez Morán, Minaya Rodríguez y Santa María Pinedo · Revista Elecciones, 20(22), 2021', 'lectura-velarde-padron-electoral.pdf'),
        ('casas', 'El costo de la democracia: ensayos sobre el financiamiento político en América Latina', 'Kevin Casas y Daniel Zovatto · IDEA Internacional, UNAM y OEA, 2015', 'lectura-casas-zovatto-financiamiento.pdf'),
        ('tratado', 'Tratado de derecho electoral comparado de América Latina (2.ª ed.)', 'Dieter Nohlen, Daniel Zovatto, Jesús Orozco y José Thompson (comps.) · FCE e IDEA, 2007 · obra de consulta: capítulos indicados en el sílabo', 'tratado-derecho-electoral-comparado.pdf'),
    ],
    documentos=[
        ('Sílabo', 'Datos del curso, competencias, temario de las 14 sesiones, evaluación y bibliografía.', [['PDF', 'silabo.pdf']]),
        ('Diccionario electoral (3.ª ed.)', 'IIDH/CAPEL y Tribunal Electoral del Poder Judicial de la Federación, 2017. Obra de consulta de todo el curso.', [['Tomo I (A-K)', 'diccionario-electoral-tomo-1.pdf'], ['Tomo II (L-Z)', 'diccionario-electoral-tomo-2.pdf']]),
        ('Compendio Electoral Peruano 2026', 'ONPE. Normas electorales vigentes.', [['PDF', 'compendio-electoral-peruano-onpe-2026.pdf']]),
    ],
    entregas=[],
))

# ------------------------------------------------------------------ Comportamiento Político y Electoral
# Lecturas: las del aula virtual, tema por tema (el nombre de cada una es su cita). Las clases del docente se suben aparte (clase-NN.pdf).
LEC_2188 = [
    ('campbell-american-voter', 'The American voter', 'Campbell, A., Converse, P. E., Miller, W. E., & Stokes, D. E. (1960)', 'lectura-campbell-american-voter.pdf'),
    ('sulmont-lineas-frontera-comportamiento-electoral', 'Líneas de frontera y comportamiento electoral en el Perú. Diferencias sociales y tendencias del voto en las elecciones presidenciales peruanas', 'Sulmont, D. (2009)', 'lectura-sulmont-lineas-frontera-comportamiento-electoral.pdf'),
    ('sulmont-enfoques-teoricos-sobre-comportamiento', 'Los enfoques teóricos sobre el comportamiento electoral', 'Sulmont Haak, D. (s.f.)', 'lectura-sulmont-enfoques-teoricos-sobre-comportamiento.pdf'),
    ('tanaka-democracia-sin-partidos-peru', 'Democracia sin partidos. Perú, 2000-2005: Los problemas de representación y las propuestas de reforma política', 'Tanaka, M. (2005)', 'lectura-tanaka-democracia-sin-partidos-peru.pdf'),
    ('lewis-american-voter-revisited', 'The American Voter Revisited', 'Lewis-Beck, M. S., Norpoth, H., Jacoby, W. G. y Weisberg, H. (2008)', 'lectura-lewis-american-voter-revisited.pdf'),
    ('downs-an-economic-theory-democracy', 'An Economic Theory of Democracy', 'Downs, A. (1957)', 'lectura-downs-an-economic-theory-democracy.pdf'),
    ('rivera-modelos-columbia-michigan-analisis', 'Modelos de Columbia y de Michigan: un análisis comparativo de su alcance analítico del comportamiento electoral en América Latina, Estados Unidos y Europa', 'Rivera, C. (2025)', 'lectura-rivera-modelos-columbia-michigan-analisis.pdf'),
    ('cari-representaciones-sociales-jovenes-su', 'Representaciones sociales de los jóvenes en su participación en los procesos electorales. TecnoHumanismo', 'Cari Cari-Mañazo, H. (2023)', 'lectura-cari-representaciones-sociales-jovenes-su.pdf'),
    ('alvarado-subjetividad-politica-socializacion-politica', 'La subjetividad política y la socialización política, desde las márgenes de la psicología política', 'Alvarado, S. V., Ospina-Alvarado, M. C. y García, M. (2012)', 'lectura-alvarado-subjetividad-politica-socializacion-politica.pdf'),
    ('inglehart-cultura-politica-democracia-estable', 'Cultura política y democracia estable', 'Inglehart, R. (1988)', 'lectura-inglehart-cultura-politica-democracia-estable.pdf'),
    ('garcia-garcia-clarck-r-r', 'Bases para un diagnóstico de la cultura cívica en México', 'Rubén R. García Clarck · Sociológica, 16(45-46), 2001', 'lectura-garcia-garcia-clarck-r-r.pdf'),
    ('norris-norris-p-ed-critical', 'Reseña de «Critical Citizens. Global Support for Democratic Government» (Pippa Norris, ed.)', 'Revista de Ciencia Política, XXII(2), 2002', 'lectura-norris-norris-p-ed-critical.pdf'),
    ('teoria-teoria-capital-social-robert', 'La teoría del capital social de Robert Putnam: originalidad y carencias', '', 'lectura-teoria-teoria-capital-social-robert.pdf'),
    ('carter-party-system-erosion-evidence', 'Party System Erosion: Evidence from Peru. Party Politics', 'Carter, C. L. (2020)', 'lectura-carter-party-system-erosion-evidence.pdf'),
    ('lewis-economic-determinants-electoral-outcomes', 'Economic determinants of electoral outcomes', 'Lewis-Beck, M. S., & Stegmaier, M. (2000)', 'lectura-lewis-economic-determinants-electoral-outcomes.pdf'),
    ('osorio-peru-20122014-voto-economico', 'Perú, 2012–2014. Voto económico en una democracia sin partidos', 'Osorio, R. (2015)', 'lectura-osorio-peru-20122014-voto-economico.pdf'),
    ('cabezas-accountability-voto-economico-america', 'Accountability y voto económico en América Latina', 'Cabezas, J. M. (2013)', 'lectura-cabezas-accountability-voto-economico-america.pdf'),
    ('sulmont-existe-voto-programatico-elecciones', '¿Existe el voto programático en elecciones con un sistema de partidos políticos débil? Un análisis de las elecciones presidenciales peruanas de 2016', 'Sulmont, David (2018)', 'lectura-sulmont-existe-voto-programatico-elecciones.pdf'),
    ('garcia-garcia-marin-ignacio-gobernabilidad', 'Gobernabilidad en tiempos de minoría', 'Ignacio García Marín · Apuntes, 99', 'lectura-garcia-garcia-marin-ignacio-gobernabilidad.pdf'),
    ('barrenechea-clivajes-sin-partidos-populismo', 'Clivajes sin partidos: el populismo y sus votantes en Perú', 'Barrenechea, R., & Encinas, D. (2025)', 'lectura-barrenechea-clivajes-sin-partidos-populismo.pdf'),
    ('madrid-indigenous-voters-party-system', 'Indigenous voters and party system fragmentation in Latin America', 'Madrid, R. L. (2005)', 'lectura-madrid-indigenous-voters-party-system.pdf'),
    ('marti-razones-presencia-exito-partidos', 'Las razones de presencia y éxito de los partidos étnicos en América Latina: los casos de Bolivia, Ecuador, Guatemala, México, Nicaragua', 'Martí i Puig, S. (2008)', 'lectura-marti-razones-presencia-exito-partidos.pdf'),
    ('leiva-clivajes-politicos-desigualdades-sociales', 'Clivajes políticos y desigualdades sociales en América Latina', 'Leiva, A. (2022)', 'lectura-leiva-clivajes-politicos-desigualdades-sociales.pdf'),
    ('dosek-que-gente-vota-izquierda', '¿Por qué la gente vota a la izquierda? Clivajes, ideología y voto retrospectivo en Bolivia y Uruguay en perspectiva comparada', 'Dosek, T. (2014)', 'lectura-dosek-que-gente-vota-izquierda.pdf'),
    ('cantuarias-aproximacion-politica-subnacional-partir', 'Una aproximación a la política subnacional a partir de la Segunda Elección Regional 2022 en el Perú', 'Cantuarias Ayo, P., & Ponte Torrel, J. M. (2023)', 'lectura-cantuarias-aproximacion-politica-subnacional-partir.pdf'),
    ('jaramillo-peru-elecciones-regionales-municipales', 'Perú: elecciones regionales y municipales 2022. La continua prevalencia de los movimientos regionales', 'Jaramillo, C. (2022)', 'lectura-jaramillo-peru-elecciones-regionales-municipales.pdf'),
    ('retamozo-retamozo-martin-populismo-antipopulista', 'El populismo antipopulista de Javier Milei. Demandas, discurso y política de la derecha radical en Argentina', 'Martín Retamozo · Revista Mexicana de Ciencias Políticas y Sociales, 253 (2025)', 'lectura-retamozo-retamozo-martin-populismo-antipopulista.pdf'),
    ('ivaldi-populism-electoral-choice-an', 'Populism and electoral choice: An analysis of the effects of populism on vote choice. Revue française de science politique', 'Ivaldi, G. (2018)', 'lectura-ivaldi-populism-electoral-choice-an.pdf'),
    ('kollberg-does-mainstream-populism-work', 'Does mainstream populism work? Populist rhetoric and the electoral fortunes of mainstream parties', 'Kollberg, M. (2026)', 'lectura-kollberg-does-mainstream-populism-work.pdf'),
    ('esparza-triunfo-populista-alberto-fujimori', 'El triunfo populista de Alberto Fujimori en Perú en el año de 1990', 'Esparza, S. (2017)', 'lectura-esparza-triunfo-populista-alberto-fujimori.pdf'),
    ('rodriguez-fujimorismo-propaganda-politica-herencia', 'Fujimorismo: propaganda política y herencia populista', 'Rodríguez de Austria Giménez de Aragón, A. (s.f.)', 'lectura-rodriguez-fujimorismo-propaganda-politica-herencia.pdf'),
    ('rovira-populismo-latinoamericano-siglo-xxi', 'Populismo latinoamericano del siglo XXI', 'Rovira Kaltwasser, C. (2017)', 'lectura-rovira-populismo-latinoamericano-siglo-xxi.pdf'),
    ('cruz-volatilidad-competitividad-electoral-america', 'Volatilidad y competitividad electoral en América Latina: Un estudio exploratorio de seis sistemas partidarios', 'Cruz, F. (2016)', 'lectura-cruz-volatilidad-competitividad-electoral-america.pdf'),
    ('rubio-sistema-partidos-peru-19802015', 'El sistema de partidos de Perú (1980–2015)', 'Rubio, J. M. (2019)', 'lectura-rubio-sistema-partidos-peru-19802015.pdf'),
    ('tanaka-dinamica-neodualista-democracia-sin', 'La dinámica “neodualista” de una democracia sin sistema de partidos: El caso peruano', 'Tanaka, M., & Vera, S. (2010)', 'lectura-tanaka-dinamica-neodualista-democracia-sin.pdf'),
    ('melendez-peru-2009-legados-autoritarismo', 'Perú 2009: Los legados del autoritarismo', 'Meléndez, C., & León, C. (2010)', 'lectura-melendez-peru-2009-legados-autoritarismo.pdf'),
    ('seifert-volatilidad-partidaria-peru-repensando', 'Volatilidad partidaria en el Perú. Repensando la institucionalidad democrática', 'Seifert Bonifaz, M. (2016)', 'lectura-seifert-volatilidad-partidaria-peru-repensando.pdf'),
    ('chong-framing-theory', 'Framing theory', 'Chong, D., & Druckman, J. N. (2007)', 'lectura-chong-framing-theory.pdf'),
    ('cohen-press-foreign-policy', 'The press and foreign policy', 'Cohen, B. C. (1963)', 'lectura-cohen-press-foreign-policy.pdf'),
    ('entman-framing-toward-clarification-fractured', 'Framing: Toward clarification of a fractured paradigm', 'Entman, R. M. (1993)', 'lectura-entman-framing-toward-clarification-fractured.pdf'),
    ('iyengar-news-that-matters-television', 'News that matters: Television and American opinion', 'Iyengar, S., & Kinder, D. R. (1987)', 'lectura-iyengar-news-that-matters-television.pdf'),
    ('mccombs-agenda-setting-function-mass', 'The agenda-setting function of mass media', 'McCombs, M. E., & Shaw, D. L. (1972)', 'lectura-mccombs-agenda-setting-function-mass.pdf'),
    ('zaller-nature-origins-mass-opinion', 'The nature and origins of mass opinion', 'Zaller, J. R. (1992)', 'lectura-zaller-nature-origins-mass-opinion.pdf'),
    ('aruguete-network-activated-frames-content', 'Network Activated Frames: Content Sharing and Perceived Polarization in Social Media', 'Aruguete, N., Calvo, E. y Ventura, T. (2023)', 'lectura-aruguete-network-activated-frames-content.pdf'),
    ('brady-emotion-shapes-diffusion-moralized', 'Emotion shapes the diffusion of moralized content in social networks', 'Brady, W. J., Wills, J. A., Jost, J. T., Tucker, J. A., & Van Bavel, J. J. (2017)', 'lectura-brady-emotion-shapes-diffusion-moralized.pdf'),
    ('van-political-psychology-digital-mis', 'Political psychology in the digital (mis)information age: A model of news belief and sharing', 'Van Bavel, J. J., Harris, E. A., Pärnamets, P., Rathje, S., Doell, K. C., & Tucker, J. A. (2021)', 'lectura-van-political-psychology-digital-mis.pdf'),
    ('sulmont-affective-polarization-representation-accountability', 'Affective polarization, representation, and accountability', 'Sulmont, D., & Incio, J. (2025)', 'lectura-sulmont-affective-polarization-representation-accountability.pdf'),
    ('ponte-campana-peruana-twitter', 'La campaña peruana en Twitter', 'Ponte Torrel, J. (2022)', 'lectura-ponte-campana-peruana-twitter.pdf'),
    ('tuesta-abstencionismo-ausentismo-son-iguales', 'Abstencionismo y ausentismo, ¿son iguales?', 'Tuesta Soldevilla, F. (2003)', 'lectura-tuesta-abstencionismo-ausentismo-son-iguales.pdf'),
    ('power-determinants-invalid-voting-latin', 'Determinants of invalid voting in Latin America', 'Power, T. J., & Garand, J. C. (2007)', 'lectura-power-determinants-invalid-voting-latin.pdf'),
    ('huaman-anfora-esta-vacia-ajedrez', '¿El ánfora está vacía? El ajedrez político de las Elecciones Municipales Complementarias (EMC) en Perú', 'Huamán, A. (2026)', 'lectura-huaman-anfora-esta-vacia-ajedrez.pdf'),
    ('bellia-influencia-auto-reportada-encuestas', 'Influencia auto reportada de las encuestas en la intención de voto y factores explicativos', 'Bellia Calderón, L., & Echeverría, M. (2022)', 'lectura-bellia-influencia-auto-reportada-encuestas.pdf'),
    ('noelle-spiral-silence-theory-public', 'The spiral of silence: A theory of public opinion', 'Noelle-Neumann, E. (1974)', 'lectura-noelle-spiral-silence-theory-public.pdf'),
    ('simon-bandwagon-underdog-effects-possibility', 'Bandwagon and underdog effects and the possibility of election predictions', 'Simon, H. A. (1954)', 'lectura-simon-bandwagon-underdog-effects-possibility.pdf'),
    ('zacharias-elecciones-presidenciales-peru-2011', 'Elecciones presidenciales Perú 2011: Análisis comparativo de la asociación entre los resultados de la primera y segunda vuelta electoral a nivel mesa de sufragio', 'Zacharías, D., Sulmont, D., & Garibotti, G. (2015)', 'lectura-zacharias-elecciones-presidenciales-peru-2011.pdf'),
    ('abad-estrategia-politica-comportamiento-electoral', 'Estrategia política y comportamiento electoral: El voto a candidatos populistas en la región andina', 'Abad Cisneros, A. (2015)', 'lectura-abad-estrategia-politica-comportamiento-electoral.pdf'),
    ('caballero-igualdad-genero-empoderamiento-mujer', 'La igualdad de género y el empoderamiento de la mujer en la política del Perú', 'Caballero Marreros, E. J., & Choquehuanca Saldarriaga, C. A. (2024)', 'lectura-caballero-igualdad-genero-empoderamiento-mujer.pdf'),
    ('jones-cuotas-genero-leyes-electorales', 'Cuotas de género, leyes electorales y elección de legisladoras en América Latina', 'Jones, M. P., Alles, S., & Tchintian, C. (2012)', 'lectura-jones-cuotas-genero-leyes-electorales.pdf'),
    ('melendez-peru-partidos-outsiders-proceso', 'Perú: partidos y outsiders. El proceso electoral peruano de 2006', 'Meléndez, C. (2010)', 'lectura-melendez-peru-partidos-outsiders-proceso.pdf'),
    ('vergara-delegative-democracy-revisited-peru', 'Delegative democracy revisited: Peru since Fujimori', 'Vergara, A., & Watanabe, A. (2016)', 'lectura-vergara-delegative-democracy-revisited-peru.pdf'),
]
SES_2188 = {1: ['campbell-american-voter', 'sulmont-lineas-frontera-comportamiento-electoral', 'sulmont-enfoques-teoricos-sobre-comportamiento', 'tanaka-democracia-sin-partidos-peru'], 2: ['lewis-american-voter-revisited', 'downs-an-economic-theory-democracy', 'sulmont-enfoques-teoricos-sobre-comportamiento', 'rivera-modelos-columbia-michigan-analisis'], 3: ['cari-representaciones-sociales-jovenes-su', 'alvarado-subjetividad-politica-socializacion-politica'], 4: ['inglehart-cultura-politica-democracia-estable', 'garcia-garcia-clarck-r-r', 'norris-norris-p-ed-critical', 'teoria-teoria-capital-social-robert'], 5: ['carter-party-system-erosion-evidence'], 6: ['lewis-economic-determinants-electoral-outcomes', 'osorio-peru-20122014-voto-economico', 'cabezas-accountability-voto-economico-america'], 7: ['sulmont-existe-voto-programatico-elecciones', 'garcia-garcia-marin-ignacio-gobernabilidad', 'tanaka-democracia-sin-partidos-peru', 'sulmont-enfoques-teoricos-sobre-comportamiento', 'barrenechea-clivajes-sin-partidos-populismo', 'madrid-indigenous-voters-party-system'], 8: ['marti-razones-presencia-exito-partidos', 'leiva-clivajes-politicos-desigualdades-sociales', 'dosek-que-gente-vota-izquierda', 'cantuarias-aproximacion-politica-subnacional-partir', 'jaramillo-peru-elecciones-regionales-municipales'], 9: ['retamozo-retamozo-martin-populismo-antipopulista', 'ivaldi-populism-electoral-choice-an', 'kollberg-does-mainstream-populism-work', 'esparza-triunfo-populista-alberto-fujimori', 'rodriguez-fujimorismo-propaganda-politica-herencia', 'rovira-populismo-latinoamericano-siglo-xxi'], 10: ['cruz-volatilidad-competitividad-electoral-america', 'rubio-sistema-partidos-peru-19802015', 'tanaka-dinamica-neodualista-democracia-sin', 'melendez-peru-2009-legados-autoritarismo', 'seifert-volatilidad-partidaria-peru-repensando'], 11: ['chong-framing-theory', 'cohen-press-foreign-policy', 'entman-framing-toward-clarification-fractured', 'iyengar-news-that-matters-television', 'mccombs-agenda-setting-function-mass', 'zaller-nature-origins-mass-opinion'], 12: ['aruguete-network-activated-frames-content', 'brady-emotion-shapes-diffusion-moralized', 'van-political-psychology-digital-mis', 'sulmont-affective-polarization-representation-accountability', 'ponte-campana-peruana-twitter'], 13: ['tuesta-abstencionismo-ausentismo-son-iguales', 'power-determinants-invalid-voting-latin', 'huaman-anfora-esta-vacia-ajedrez'], 14: ['bellia-influencia-auto-reportada-encuestas', 'noelle-spiral-silence-theory-public', 'simon-bandwagon-underdog-effects-possibility', 'zacharias-elecciones-presidenciales-peru-2011'], 15: ['abad-estrategia-politica-comportamiento-electoral', 'caballero-igualdad-genero-empoderamiento-mujer', 'jones-cuotas-genero-leyes-electorales'], 16: ['melendez-peru-partidos-outsiders-proceso', 'tanaka-democracia-sin-partidos-peru', 'vergara-delegative-democracy-revisited-peru']}

LEC_URL_2188 = [  # lecturas que el aula enlaza a la web de la revista
    ('duch-retrospective-voting', 'A retrospective on retrospective voting', 'Duch, R. M. (2007) · Political Behavior', 'https://www.annualreviews.org/content/journals/10.1146/annurev-polisci-032211-212920'),
    ('barr-populists-outsiders', 'Populists, Outsiders and Anti-Establishment Politics', 'Barr, R. R. (2009) · Party Politics', 'https://journals.sagepub.com/doi/10.1177/1354068808097890'),
    ('unav-polarizacion-populismo', 'Polarización y populismo: repensar las reglas del juego electoral en América Latina', 'Universidad de Navarra · Global Affairs', 'https://www.unav.edu/web/global-affairs/polarizacion-y-populismo-repensar-las-reglas-del-juego-electoral-en-america-latina'),
    ('dietz-colapso-sistemas-partidos', 'El proceso del colapso de sistemas de partidos: una comparación entre Perú y Venezuela', 'Dietz, H., & Myers, D. (2002)', 'https://ve.scielo.org/scielo.php?script=sci_arttext&pid=S1012-25082002000200002'),
    ('lippmann-public-opinion', 'Public opinion', 'Lippmann, W. (1922)', 'https://monoskop.org/images/b/bf/Lippman_Walter_Public_Opinion.pdf'),
    ('serrano-digital-disinformation', 'Digital disinformation and emotions: exploring the social risks of affective polarization', 'Serrano-Puche, J. (2021)', 'https://portalcientifico.unav.edu/documentos/63950b4437f90f20be7b9644?lang=de'),
    ('valenzuela-elecciones-complementarias', 'Elecciones municipales complementarias en distritos post conflicto electoral en Perú', 'Valenzuela Marroquín, M., Jaramillo Huamán, C., & Bustos Ocampos, M. (2020)', 'https://shs.cairn.info/revista-araucaria-2020-1-page-419?lang=es'),
    ('montoya-obligatoriedad-sufragio', 'Análisis jurídico de la obligatoriedad del sufragio en la Constitución Política del Perú de 1993: ¿un paralogismo o acierto?', 'Montoya Arenas, D. A. (2024)', 'https://repositorioacademico.upc.edu.pe/bitstream/handle/10757/673177/Montoya_AD.pdf'),
    ('schmitt-beck-bandwagon', 'Bandwagon effect', 'Schmitt-Beck, R. (2015) · The International Encyclopedia of Political Communication', 'https://onlinelibrary.wiley.com/doi/full/10.1002/9781118541555.wbiepc015'),
    ('kittilson-gender-behavior', 'Gender and political behavior', 'Kittilson, M. C. (2016)', 'https://www.scirp.org/reference/referencespapers?referenceid=3296554'),
    ('sulmont-too-traditional', 'Too traditional? Voting and gender gap in Peru, 2000–2021', 'Sulmont, D., & Cruz, M. (2026)', 'https://cris.pucp.edu.pe/en/publications/too-traditional-voting-and-gender-gap-in-peru-20002021'),
]
SES_URL_2188 = {5: ['barrenechea-clivajes-sin-partidos-populismo'], 6: ['duch-retrospective-voting'], 9: ['barr-populists-outsiders', 'unav-polarizacion-populismo'], 10: ['dietz-colapso-sistemas-partidos'], 11: ['lippmann-public-opinion'],
                12: ['serrano-digital-disinformation'], 13: ['valenzuela-elecciones-complementarias', 'montoya-obligatoriedad-sufragio'], 14: ['schmitt-beck-bandwagon'], 15: ['kittilson-gender-behavior', 'sulmont-too-traditional'], 16: ['barrenechea-clivajes-sin-partidos-populismo']}
LEC_2188 += LEC_URL_2188
for _n, _ks in SES_URL_2188.items():
    SES_2188.setdefault(_n, []).extend(_ks)
T = [  # (n, título, clase en PDF, resultado de aprendizaje del sílabo)
    (1, 'Introducción al comportamiento político y electoral: objeto, definiciones y evolución del campo', 'clase-01.pdf', 'Reconoce el objeto de estudio del comportamiento político y electoral y su lugar dentro de la ciencia política.'),
    (2, 'Enfoques clásicos del voto: Columbia, Michigan y la elección racional', 'clase-02.pdf', 'Explica y compara los tres grandes paradigmas explicativos clásicos del voto.'),
    (3, 'Socialización política: familia, educación, medios e identidades políticas', 'clase-03-04.pdf', 'Analiza los agentes y mecanismos de socialización política en la formación del elector.'),
    (4, 'Cultura política, confianza institucional y capital social', 'clase-05.pdf', 'Evalúa el papel de la cultura política y la confianza institucional en el comportamiento electoral.'),
    (5, 'Identificación partidaria y su erosión', None, 'Explica la formación y erosión de la identificación partidaria como determinante del voto.'),
    (6, 'Voto económico', 'clase-06.pdf', 'Aplica el modelo del voto económico al análisis de procesos electorales recientes.'),
    (7, 'Voto étnico, regional y clivajes sociales', 'clase-07.pdf', 'Identifica los clivajes estructurales (territoriales, étnicos y de institucionalización partidaria) que explican el voto en el Perú y la región.'),
    (8, 'Clivajes, partidos étnicos e izquierda: integración de las unidades I y II', None, 'Evalúa e integra los conceptos y enfoques desarrollados en las unidades I y II.'),
    (9, 'Populismo, outsiders y antipolítica en el Perú', 'clase-09.pdf', 'Analiza los factores que explican la demanda electoral por candidatos outsiders y populistas.'),
    (10, 'Volatilidad electoral y sistema de partidos', None, 'Explica las causas y consecuencias de la volatilidad electoral en democracias de reciente institucionalización.'),
    (11, 'Framing y agenda setting en las campañas', None, 'Aplica las teorías de framing y agenda setting al análisis de campañas electorales.'),
    (12, 'Redes sociales, desinformación y polarización', None, 'Evalúa el impacto de las redes sociales, la desinformación y el microtargeting en la decisión de voto.'),
    (13, 'Abstención, voto nulo y voto viciado', None, 'Distingue las formas de desafección electoral (abstención, nulidad, voto viciado) y sus determinantes.'),
    (14, 'Encuestas electorales y efectos sobre el votante', None, 'Explica los efectos de las encuestas electorales sobre la formación de preferencias del votante.'),
    (15, 'Género, estrategia política y comportamiento electoral', None, 'Integra los enfoques del curso para explicar el comportamiento electoral peruano en las Elecciones Generales 2026.'),
    (16, 'El caso peruano: partidos, outsiders y democracia delegativa', None, 'Integra los conocimientos del curso en el análisis de un caso electoral aplicado.'),
]
CURSOS.append(dict(
    id='comportamiento-politico-electoral', ruta='comportamiento-politico-electoral/', grupo='Semestre 2026-II',
    curso='Comportamiento Político y Electoral', docente='Mg. Carlos Ramos Montes', creditos=4, horas=64, modalidad='Semipresencial',
    sumilla='Analiza los conceptos, teorías y herramientas que explican el comportamiento político y electoral, desde los enfoques clásicos (sociológico, psicosocial y de elección racional) hasta la comunicación política, las redes sociales, las encuestas y la desinformación, aplicados al Perú y a América Latina.',
    unidades=['Fundamentos teóricos del comportamiento político y electoral', 'Determinantes estructurales, partidarios e institucionales del voto', 'Competencia política, comunicación y entorno digital', 'Participación electoral, opinión pública y el caso peruano'],
    resumen='Del modelo de Columbia al populismo y las redes sociales: 16 temas con las clases del docente y más de 50 lecturas.',
    sesiones=[S(n, t, unidad=(1 if n <= 4 else 2 if n <= 8 else 3 if n <= 12 else 4), diap=d, lec=SES_2188.get(n, []), logro=r, etiqueta='T%d' % n) for n, t, d, r in T],
    lecturas=LEC_2188,
    documentos=[
        ('Sílabo', 'Datos del curso, competencias, las cuatro unidades semana por semana, evaluación y bibliografía.', [['PDF', 'silabo.pdf']]),
        ('Libros de consulta que no se publican aquí', 'Obras completas con derechos de autor, citadas en el curso: Lazarsfeld, Berelson y Gaudet, «The People\'s Choice» (1944/1948); Berelson, Lazarsfeld y McPhee, «Voting» (1954).', []),
    ],
    entregas=[],
))

# ------------------------------------------------------------------ Partidos Políticos y Sistemas de Partidos
# Las clases del docente venían en PowerPoint: se publican convertidas a PDF (clase-NN-*.pdf).
CURSOS.append(dict(
    id='partidos-politicos', ruta='partidos-politicos/', grupo='Semestre 2026-II',
    curso='Partidos Políticos y Sistemas de Partidos', docente='Mg. Jorge Antonio Jáuregui Mendieta', creditos=4, horas=48, modalidad='Semipresencial',
    sumilla='Analiza la estructura, las dinámicas y los desafíos de los partidos políticos y su rol en los sistemas democráticos: origen, ideologías, organización interna, estrategias electorales y tipos de sistemas de partidos, y su impacto en la gobernabilidad y la representación. Aborda la crisis de representatividad, la desafección ciudadana, la personalización de la política y las redes sociales.',
    unidades=['Instituciones de representación de intereses', 'La organización partidista', 'Modelos y sistemas de partidos'],
    resumen='Del republicanismo a los sistemas de partidos de Sartori y Mainwaring: las clases del docente en PDF y las lecturas de cada semana.',
    sesiones=[
        S(1, 'Republicanismo, liberalismo y socialismo: el marco en que nace la organización partidista', fecha='01/09/2026', unidad=1, lec=['rousseau', 'hume']),
        S(2, 'Sociedad de masas e industrias culturales', fecha='08/09/2026', unidad=1, detalle='Efectos de las industrias culturales en la representación política y la organización partidista. Lectura: Noam Chomsky, «Los guardianes de la libertad» (no se publica aquí: tiene derechos de autor).'),
        S(3, 'El partido político desde la teoría institucional', fecha='15/09/2026', unidad=1, diap='clase-03-teoria-institucional.pdf', lec=['peters']),
        S(4, 'El concepto de partido político', fecha='22/09/2026', unidad=2, diap='clase-04-concepto-de-partido.pdf', lec=['michels']),
        S(5, 'Organización interna partidista en el sistema jurídico peruano', fecha='29/09/2026', unidad=2, diap='clase-05-organizacion-interna.pdf'),
        S(6, 'Democracia interna y desarrollo constitucional de los partidos', fecha='06/10/2026', unidad=2, diap=['clase-06-democracia-interna.pdf', 'clase-06-desarrollo-constitucional.pdf']),
        S(7, 'Funciones de los partidos en el sistema de representación, teoría de grupos y modelos de partido', fecha='13/10/2026', unidad=2, diap=['clase-07-funciones-representacion.pdf', 'clase-07-teoria-de-grupos-mosca.pdf', 'clase-07-modelos-de-partidos.pdf'], lec=['durand']),
        S(8, 'Sistemas de partidos, presidencialismo e institucionalización', fecha='20/10/2026', unidad=3, diap=['clase-08-sistemas-y-presidencialismo.pdf', 'clase-08-institucionalizacion.pdf'], lec=['mainwaring']),
        S(9, 'Los enfoques en la teoría de los partidos políticos', fecha='27/10/2026', unidad=3, diap='clase-09-enfoques-teoria-partidos.pdf'),
        S(10, 'Guerra fría y partidos políticos', fecha='03/11/2026', unidad=3, diap='clase-10-guerra-fria.pdf', extra=EXTRA_2189_10),
        S(11, 'La organización partidista en el Perú', fecha='10/11/2026', unidad=3, diap='clase-11-organizacion-partidista-peru.pdf', evidencia='Control de lectura'),
        S(12, 'Neoconservadurismo, posfascismo y partidos en el siglo XXI', fecha='17/11/2026', unidad=3, diap='clase-12-neoconservadurismo-posfascismo.pdf'),
        S(13, 'Sistemas de partidos (Sartori) y funcionamiento de los partidos', fecha='24/11/2026', unidad=3, diap=['clase-13-sistemas-de-partidos-sartori.pdf', 'clase-13-funcionamiento-partidos.pdf']),
        S(14, 'Sistema de financiamiento partidista en el Perú y captura corporativa de la política', fecha='01/12/2026', unidad=3, diap='clase-14-financiamiento-partidista-peru.pdf', lec=['durand']),
        S(15, 'Sistemas electorales y sistemas de partidos (Nohlen)', fecha='08/12/2026', unidad=3, diap='clase-15-sistemas-electorales-y-partidos.pdf'),
        S(16, 'Segundo control de lectura: La captura corporativa del Estado', fecha='15/12/2026', unidad=3, lec=['durand'], evidencia='Control de lectura'),
    ],
    lecturas=[
        ('rousseau', 'El contrato social', 'Jean-Jacques Rousseau', 'lectura-rousseau-contrato-social.pdf'),
        ('hume', 'Ensayos políticos', 'David Hume', 'lectura-hume-ensayos-politicos.pdf'),
        ('peters', 'El nuevo institucionalismo. Teoría institucional en ciencia política', 'B. Guy Peters · capítulos 2 y 7', 'lectura-peters-nuevo-institucionalismo.pdf'),
        ('michels', 'Los partidos políticos: un estudio sociológico de las tendencias oligárquicas de la democracia moderna', 'Robert Michels', 'lectura-michels-partidos-politicos.pdf'),
        ('durand', 'La captura corporativa del Estado', 'Francisco Durand', 'lectura-durand-captura-corporativa.pdf'),
        ('mainwaring', 'Sistemas de partidos e institucionalización', 'Scott Mainwaring', 'lectura-mainwaring-institucionalizacion.pdf'),
    ],
    documentos=[
        ('Sílabo', 'Datos del curso, competencias, unidades semana por semana y material para revisar.', [['PDF', 'silabo.pdf']]),
        ('Compendio Electoral Peruano 2026 (2.ª ed.)', 'ONPE. Incluye la Ley de Organizaciones Políticas. Es el mismo archivo del curso de Administración y Justicia Electoral.', [['PDF', '../../administracion-justicia-electoral/materiales/compendio-electoral-peruano-onpe-2026.pdf']]),
    ],
    entregas=[],
))

# ------------------------------------------------------------------ Inteligencia Artificial, Redes Sociales y Política
# No se publican: los casos simulados de crisis (usan nombres de compañeros como candidatos) ni el trabajo grupal (trae el CV de un compañero).
CURSOS.append(dict(
    id='inteligencia-artificial-redes-sociales', ruta='inteligencia-artificial-redes-sociales/', grupo='Semestre 2026-II',
    curso='Inteligencia Artificial, Redes Sociales y Política', docente='Mg. Miguel Yacolca García', creditos=4, horas=64, modalidad='Semipresencial',
    sumilla='Explora el impacto de la inteligencia artificial y las redes sociales en los procesos políticos y electorales: algoritmos, big data y microsegmentación, personalización de mensajes y predicción, y los desafíos éticos y normativos de la manipulación de la opinión pública, la desinformación, la privacidad y la transparencia.',
    unidades=['Comunicación política y posmodernidad', 'Redes sociales y campañas políticas', 'Inteligencia artificial aplicada a las campañas políticas', 'Límites democráticos a la tecnología'],
    resumen='Del poder mediático al poder algorítmico: presentaciones, lecturas y la guía del proyecto de campaña electoral en redes sociales.',
    sesiones=[
        S(1, 'Comunicación política y posmodernidad', fecha='12/09/2026', unidad=1, diap='sesion-01.pdf', lec=['pensamiento-critico'], detalle='Mediatización del espacio público; de los medios masivos al ecosistema digital; personalización y cultura de la atención.'),
        S(2, 'Esfera pública digital, algoritmos y polarización', fecha='19/09/2026', unidad=1, diap='sesion-02.pdf', lec=['orwell'], detalle='Plataformas, algoritmos de recomendación, economía de la atención, cámaras de eco y públicos en red. Lectura: Giovanni Sartori, «Homo videns» (no se publica aquí: tiene derechos de autor).'),
        S(3, 'Opinión pública digital: agenda setting, framing y datos', fecha='26/09/2026', unidad=1, diap='sesion-03.pdf', lec=['posverdad'], detalle='Opinión pública en entornos digitales, storytelling, datos como recurso político y escucha social.'),
        S(4, 'Desinformación, manipulación y guerra cognitiva', fecha='03/10/2026', unidad=1, lec=['filosofia-ia'], detalle='Rumores, contenidos sintéticos, construcción de realidades políticas y casuística electoral reciente.'),
        S(5, 'Campañas políticas en redes sociales', fecha='10/10/2026', unidad=2, lec=['decrecimiento'], extra=[['Guía del proyecto de campaña', 'guia-proyecto-campana-redes.pdf']], evidencia='1.ª entrega del proyecto: diagnóstico', detalle='De la comunicación 2.0 a la campaña de plataformas: objetivos, públicos, narrativas, contenidos y canales.'),
        S(6, 'Algoritmos, alcance, engagement y bots', fecha='17/10/2026', unidad=2, evidencia='2.ª entrega: hacer que el candidato exista', detalle='Métricas políticas, viralidad, influencers, comunidades digitales y automatización. Lectura: Aquiles Chihu, «El framing de la comunicación» (no se publica aquí).'),
        S(7, 'Microsegmentación, big data y privacidad', fecha='24/10/2026', unidad=2, extra=[['La campaña: del reconocimiento a la preferencia', 'la-campana-electoral.pdf'], ['Matriz estratégica', 'matriz-estrategica.pdf']], evidencia='3.ª entrega: del reconocimiento a la preferencia'),
        S(8, 'Integración: diseño de una campaña digital con integridad', fecha='31/10/2026', unidad=2, evidencia='Presentación del trabajo grupal', extra=[['Cierre: los últimos 10 días', 'cierre-ultimos-10-dias.pdf']], detalle='Estrategia, contenido, datos y monitoreo; cierre de los últimos diez días de campaña y casos de crisis.'),
        S(9, 'Qué es la inteligencia artificial y cómo se usa en las campañas', fecha='07/11/2026', unidad=3, evidencia='Cuarto de guerra: resolución de un caso de crisis', detalle='Algoritmos, datos y aprendizaje automático; comportamiento electoral, microsegmentación y personalización.'),
        S(10, 'IA para analizar el comportamiento electoral', fecha='14/11/2026', unidad=3, extra=[['Modelo de prompt editable', 'modelo-de-prompt-editable.pdf']], detalle='Clustering, análisis de sentimiento, predicción y social listening; ventajas, errores, sesgos y falsas certezas.'),
        S(11, 'IA generativa para la investigación y la comunicación política', fecha='21/11/2026', unidad=3, evidencia='Trabajo individual', extra=[['Guía de evaluación final', 'guia-de-evaluacion.pdf']], detalle='Ideación, síntesis y generación de contenidos; ingeniería de prompts y verificación humana.'),
        S(12, 'Automatización de la persuasión: deepfakes, bots y chatbots', unidad=3, detalle='Riesgos para la confianza y la competencia electoral. Presentación del trabajo grupal y casos comparados.'),
        S(13, 'Principios democráticos para gobernar la IA', unidad=4, detalle='Dignidad, derechos, transparencia, supervisión humana, no discriminación y rendición de cuentas.'),
        S(14, 'Integridad electoral e información confiable', unidad=4, detalle='Verificación de datos, alfabetización mediática, gobernanza de plataformas y respuesta institucional a la desinformación.'),
        S(15, 'El marco peruano: Ley 31814 y protección de datos personales', unidad=4, detalle='Ley 31814 y D. S. 115-2025-PCM; Ley 29733 y D. S. 016-2024-JUS; compromisos éticos en campañas.'),
        S(16, 'Síntesis: el futuro de la democracia algorítmica', unidad=4, detalle='Presentación de proyectos finales y debate: ¿qué no debe hacer una campaña política con IA?'),
    ],
    lecturas=[
        ('pensamiento-critico', 'Inteligencia artificial y pensamiento crítico', 'Libro (2024)', 'lectura-ia-pensamiento-critico.pdf'),
        ('orwell', '1984', 'George Orwell', 'lectura-orwell-1984.pdf'),
        ('posverdad', '¿Qué es la posverdad?', 'Lectura de la sesión 3', 'lectura-que-es-la-posverdad.pdf'),
        ('filosofia-ia', 'La filosofía política de la inteligencia artificial. Una introducción', 'Lectura de la sesión 4', 'lectura-filosofia-politica-ia.pdf'),
        ('decrecimiento', 'Decrecimiento digital. Un ensayo para repensar de raíz nuestros futuros digitales', 'Lectura de la sesión 5', 'lectura-decrecimiento-digital.pdf'),
    ],
    documentos=[
        ('Sílabo', 'Datos del curso, competencias, las cuatro unidades semana por semana, metodología y evaluación.', [['PDF', 'silabo.pdf']]),
        ('Guía del proyecto «Campaña electoral en redes sociales»', 'Las entregas del trabajo grupal del curso.', [['PDF', 'guia-proyecto-campana-redes.pdf']]),
    ],
    entregas=[],
))

# ------------------------------------------------------------------ Seminario de Investigación I
# Mis entregas eran en pareja: se publican sin los nombres («Trabajo en equipo de 2 integrantes»). No se publican la lista de
# estudiantes, el cronograma de asesorías (trae nombres) ni las rúbricas ya calificadas.
CURSOS.append(dict(
    id='seminario-de-investigacion-1', ruta='seminario-de-investigacion-1/', grupo='Semestre 2026-II',
    curso='Seminario de Investigación I', docente='Mg. Martín Demetrio Navarro Gonzales', creditos=8, horas=128, modalidad='Presencial',
    sumilla='Guía el diseño y la formulación de proyectos de investigación aplicada en estudios parlamentarios y electorales: problema, preguntas e hipótesis, revisión de literatura y diseño metodológico, con talleres prácticos para estructurar el marco teórico, elegir métodos cuantitativos o cualitativos y elaborar instrumentos.',
    unidades=['Formulación del problema de investigación', 'Marco teórico y revisión de literatura', 'Diseño metodológico en investigación aplicada', 'Elaboración de propuestas de investigación'],
    resumen='De la idea al proyecto de tesis: las clases, las rúbricas y matrices de cada taller, y mi proyecto sobre el Sistema Electoral y los partidos en las primarias de 2026.',
    sesiones=[
        S(1, 'De la idea al título: formular el problema de investigación', fecha='12/09/2026', unidad=1, diap='sesion-01.pdf', evidencia='Taller 1: tema de tesis', extra=[['Temas para la tesis', 'temas-para-tesis.pdf'], ['Ficha de trabajo', 'ficha-de-trabajo.pdf'], ['Rúbrica del taller 1', 'rubrica-taller-1.pdf']]),
        S(2, 'El planteamiento del problema: realidad problemática y formulación', fecha='19/09/2026', unidad=1, diap='sesion-02.pdf', evidencia='Taller 2: realidad problemática y preguntas', extra=[['Escalera de abstracción', 'escalera-de-abstraccion.pdf'], ['Rúbrica del taller 2', 'rubrica-taller-2.pdf']]),
        S(3, 'Objetivos e hipótesis', fecha='26/09/2026', unidad=1, diap='sesion-03.pdf', evidencia='Taller 3: objetivos y supuestos', extra=[['Verbos para los objetivos', 'verbos-para-objetivos.pdf'], ['Rúbrica del taller 3', 'rubrica-taller-3.pdf']]),
        S(4, 'Justificación, viabilidad y limitaciones del estudio', fecha='03/10/2026', unidad=1, diap='sesion-04.pdf'),
        S(5, 'Variables, categorías y matrices de consistencia', fecha='10/10/2026', unidad=2, diap='sesion-05.pdf', evidencia='Taller 5: variables o categorías',
          extra=[['Matrices de consistencia', 'matrices-de-consistencia.pdf'], ['Matriz de categorización', 'matriz-de-categorizacion.pdf'], ['Matriz de operativización', 'matriz-de-operativizacion-de-variables.pdf'], ['Rúbrica de variables', 'rubrica-variables-taller-5.pdf'], ['Rúbrica de categorías', 'rubrica-categorias-taller-5.pdf']]),
        S(6, 'Marco teórico y revisión de literatura', fecha='17/10/2026', unidad=2, diap='sesion-06.pdf', evidencia='Taller 6',
          extra=[['Rúbrica cualitativa', 'rubrica-cualitativa-actividad-5.pdf'], ['Rúbrica cuantitativa', 'rubrica-cuantitativa-actividad-5.pdf'], ['Rúbrica mixta', 'rubrica-mixta-actividad-5.pdf']]),
        S(7, 'Antecedentes nacionales e internacionales', fecha='24/10/2026', unidad=2),
        S(8, 'Examen parcial: el proyecto de tesis', fecha='31/10/2026', unidad=2, evidencia='Examen parcial', extra=[['Pautas y formato del proyecto', 'pautas-y-formato-proyecto-de-tesis.pdf'], ['Rúbrica del examen parcial', 'rubrica-examen-parcial.pdf']]),
        S(9, 'Supuestos ontológicos y epistemológicos de los enfoques', fecha='07/11/2026', unidad=3),
        S(10, 'Diseños cuantitativos, cualitativos y mixtos', fecha='14/11/2026', unidad=3),
        S(11, 'Operacionalización de variables: dimensiones e indicadores', fecha='21/11/2026', unidad=3),
        S(12, 'Métodos, técnicas e instrumentos de recolección', fecha='28/11/2026', unidad=3),
        S(13, 'Estructura del proyecto de investigación', fecha='05/12/2026', unidad=4),
        S(14, 'Entrega y exposición del proyecto de tesis final', fecha='12/12/2026', unidad=4),
        S(15, 'Exposición del proyecto de tesis final', fecha='19/12/2026', unidad=4),
        S(16, 'Examen final: exposición', fecha='26/12/2026', unidad=4),
    ],
    lecturas=[],
    documentos=[
        ('Sílabo', 'Datos del curso, competencias, unidades semana por semana, evaluación y bibliografía.', [['PDF', 'silabo.pdf']]),
        ('Rúbricas del curso', 'Las rúbricas de todos los productos del seminario.', [['PDF', 'rubricas-del-curso.pdf']]),
        ('Temas para investigar en la tesis', 'Propuestas de temas de la maestría: estudios parlamentarios y electorales.', [['PDF', 'temas-para-tesis.pdf']]),
        ('Pautas y formato del proyecto de tesis', 'Estructura que debe seguir el proyecto.', [['PDF', 'pautas-y-formato-proyecto-de-tesis.pdf']]),
        ('Resolución Directoral N.° 027-D-FD-2020', 'Norma de la Facultad de Derecho y Ciencia Política compartida en el aula.', [['PDF', 'rd-027-2020-d-fd.pdf']]),
    ],
    entregas=[
        ('Examen parcial: proyecto de tesis (v1)', 'La articulación de competencias entre los organismos del Sistema Electoral y los partidos políticos: coordinación y fricciones en las elecciones primarias de las Elecciones Generales 2026. Trabajo en equipo de 2 integrantes.', [['PDF', 'entrega-examen-parcial-proyecto-de-tesis-v1.pdf']]),
        ('Taller 3: objetivos y supuestos (v1)', 'Documento acumulado con el planteamiento del problema y los objetivos. Trabajo en equipo de 2 integrantes.', [['PDF', 'entrega-taller-3-objetivos-y-supuestos-v1.pdf']]),
        ('Taller 2: realidad problemática y preguntas (corregido)', 'Versión corregida el 6 de octubre de 2026. Trabajo en equipo de 2 integrantes.', [['PDF', 'entrega-taller-2-planteamiento-del-problema-v2.pdf']]),
        ('Taller 1: tema de investigación', 'El tema elegido y su fuente. Trabajo en equipo de 2 integrantes.', [['PDF', 'entrega-taller-1-tema-de-investigacion-v1.pdf']]),
    ],
))

# ======================================================================== generación (motor común: tools/espacios.py)
for c in CURSOS:
    c.setdefault('crumb', 'FDCP · UNMSM · 2026-II')
generar('maestria', 'ESPACIO', 'maestria-datos.js', CURSOS,
        base={'institucion': 'Universidad Nacional Mayor de San Marcos', 'programa': 'Maestría de Especialización en Estudios Parlamentarios y Electorales · Facultad de Derecho y Ciencia Política', 'semestre': '2026-II'},
        extra_global={'espacio': 'Maestría', 'grupos': {'Semestre 2026-II': 'Cursos del semestre 2026-II'}})
