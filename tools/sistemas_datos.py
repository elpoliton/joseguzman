"""Genera assets/sistemas-datos.js: mi carrera de Desarrollo de Sistemas de Información (politon.pe/joseguzman/sistemas/).

Uso:  python3 tools/sistemas_datos.py
Instituto Continental, a distancia, semestre 2026-2. Cada curso vive en sistemas/<ruta>/ y sus archivos en sistemas/<ruta>/materiales/.
Los temas y propósitos de cada semana salen de las páginas «Recursos: Semana N - Tema N» del aula virtual. Los recursos de esas
páginas (enlaces a Drive y audios) no se publican: son material del instituto para sus alumnos. Sí se publican mis entregas (IDL)
en PDF, sin mi código de estudiante; los trabajos en equipo van sin los nombres de los compañeros.
Motor común: tools/espacios.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from espacios import S, generar

SES = {}
SES['7407'] = [
    S(1, 'Presentación del sílabo de la unidad didáctica e inducción a los servicios virtuales y metodologías activas: ABP y Flipped Classroom', unidad=1, logro='Reconocer la estructura y organización del silabo para el uso de los servicios virtuales que brinda la plataforma, así como las metodologías para la gestión del aprendizaje de manera eficaz.', fecha='Semana 1', evidencia='', etiqueta='T1'),
    S(2, 'Autoeficacia en la vida y gestión del tiempo', unidad=1, logro='Comprender la autoeficacia en la vida y la gestión del tiempo para el éxito en la educación superior.', fecha='Semana 2', evidencia='', etiqueta='T2'),
    S(3, 'Diagnóstico personal, definición de metas estratégicas y proyecto personal de aprendizaje', unidad=1, logro='Elaborar el diagnóstico personal para la definición de metas estratégicas y proyecto personal de aprendizaje.', fecha='Semana 2', evidencia='', etiqueta='T3'),
    S(4, 'Estilos de aprendizaje', unidad=1, logro='Identificar los estilos de aprendizaje para desarrollar autonomía en la educación superior.', fecha='Semana 3', evidencia='', etiqueta='T4'),
    S(5, 'Herramientas virtuales para la presentación del proyecto personal de aprendizaje', unidad=1, logro='Argumentar el proyecto personal de aprendizaje que le permita ubicarse en el contexto de la educación superior.', fecha='Semana 3', evidencia='Caso práctico IDL 01', etiqueta='T5'),
    S(6, 'Entorno personal de aprendizaje y red personal de aprendizaje', unidad=2, logro='Reconocer el entorno personal de aprendizaje y red personal de aprendizaje para la adaptación a las necesidades actuales en el mundo digital.', fecha='Semana 4', evidencia='', etiqueta='T6'),
    S(7, 'PLE entorno personal de aprendizaje y su aplicación a través de herramientas web e IA', unidad=2, logro='Utilizar el PLE (entorno personal de aprendizaje) a través de herramientas web e IA. para generar condiciones de mejor aprendizaje.', fecha='Semana 4', evidencia='', etiqueta='T7'),
    S(8, 'Entorno de aprendizaje social (SLE) y (PLN) con herramientas web e IA', unidad=2, logro='Aplicar herramientas web con IA para la construcción del entorno de Aprendizaje Social (SLE) y el procesamiento del lenguaje natural (PLN) .', fecha='Semana 5', evidencia='', etiqueta='T8'),
    S(9, 'Estrategias de Trabajo colaborativo en Redes y creación de productos académicos', unidad=2, logro='Utilizar las herramientas web para desarrollar el trabajo colaborativo en el manejo del SLE.', fecha='Semana 5', evidencia='', etiqueta='T9'),
    S(10, 'Herramientas web e IA para la presentación del trabajo colaborativo', unidad=2, logro='Presentar el proyecto colaborativo con la utilización de herramientas web y de IA.', fecha='Semana 5', evidencia='Caso práctico IDL 02', etiqueta='T10'),
    S(11, 'Ciencia e investigación', unidad=3, logro='Comprender la ciencia y la investigación para utilizarlos en la creación de contenidos académicos.', fecha='Semana 6', evidencia='', etiqueta='T11'),
    S(12, 'Investigación a nivel inicial, identificación de problemáticas y objetivos de desarrollo sostenible (ODS)', unidad=3, logro='Reconocer los conceptos básicos de la investigación aplicada a nivel inicial de acuerdo a la estructura sugerida considerando las ODS.', fecha='Semana 6', evidencia='', etiqueta='T12'),
    S(13, 'Búsqueda y recuperación de la información como soporte de la investigación', unidad=3, logro='Utilizar estrategias de búsqueda, selección, almacenamiento y recuperación de información como soporte de la investigación aplicada.', fecha='Semana 7', evidencia='', etiqueta='T13'),
    S(14, 'Normas APA: Citas textuales y bibliográficas', unidad=3, logro='Aplicar la estructura de la norma APA para las citas textuales y bibliográficas para la utilización de información de otros autores.', fecha='Semana 7', evidencia='', etiqueta='T14'),
    S(15, 'Creación de Contenido Académico y publicación en multiformato digital en entornos virtuales', unidad=3, logro='Aplicar los elementos necesarios para crear y publicar recursos en multi formato en una investigación de manera adecuada.', fecha='Semana 8', evidencia='', etiqueta='T15'),
    S(16, 'Evaluación de la gestión eficiente de la información al crear contenido académico en multiformato', unidad=3, logro='Presentar y argumentar su investigación con la presentación de los contenidos digitales.', fecha='Semana 8', evidencia='Caso práctico IDL 03', etiqueta='T16'),
]
SES['7411'] = [
    S(1, 'Seguridad de la información, protección de datos y prevención de riesgos en línea', unidad=1, logro='Utilizar las herramientas de protección de datos personales y la prevención de riesgos en línea para garantizar un uso seguro y responsable de las herramientas digitales.', fecha='Semana 1', evidencia='', etiqueta='T1'),
    S(2, 'Correo electrónico, calendario en línea y búsqueda de información', unidad=1, logro='Utilizar el correo electrónico y el calendario en línea para la comunicación y organización eficaz y oportuna del tiempo en las actividades académicas, así como desarrollar procesos de búsqueda y selección de información en línea a partir de fuentes confiables para facilitar la toma de decisiones.', fecha='Semana 2', evidencia='', etiqueta='T2'),
    S(3, 'Comunicación y colaboración en línea', unidad=1, logro='Desarrollar la comunicación y colaboración en línea, utilizando herramientas que permitan la interacción efectiva entre equipos de trabajo.', fecha='Semana 3', evidencia='Caso práctico IDL 01', etiqueta='T3'),
    S(4, 'Procesamiento de texto: Crear, editar y formatear documentos', unidad=2, logro='Reconocer las técnicas de procesamiento de texto de manera eficiente.', fecha='Semana 4', evidencia='', etiqueta='T4'),
    S(5, 'Presentaciones: Crear, editar y crear presentaciones', unidad=2, logro='Utilizar un programa o aplicación de presentaciones para exponer información relevante de manera eficiente.', fecha='Semana 5', evidencia='Caso práctico IDL 02', etiqueta='T5'),
    S(6, 'Introducción a las hojas de cálculo de excel, operaciones básicas y tipos de referencias', unidad=3, logro='Aplicar operaciones básicas con hojas de cálculo.', fecha='Semana 6', evidencia='', etiqueta='T6'),
    S(7, 'Formatos condicionales, tablas y filtros', unidad=3, logro='Aplicar y gestionar herramientas de formato condicional, tablas y filtros.', fecha='Semana 7', evidencia='', etiqueta='T7'),
    S(8, 'Funciones básicas, tablas y gráficos dinámicos', unidad=3, logro='Aplicar funciones básicas, tablas y gráficos dinámicos para procesar datos.', fecha='Semana 8', evidencia='Caso práctico IDL 03', etiqueta='T8'),
]
SES['7426'] = [
    S(1, 'Conceptos generales del análisis de negocio', unidad=1, logro='Describir conceptos generales del análisis de negocio.', fecha='Semana 1', evidencia='', etiqueta='T1'),
    S(2, 'Técnicas de elicitación', unidad=1, logro='Diseñar modelos de datos según el manual de usuario BABOK.', fecha='Semana 2', evidencia='', etiqueta='T2'),
    S(3, 'Diagrama de Procesos de Negocio y Ciclo de vida del Proyecto', unidad=1, logro='Analizar el proyecto desde su fase inicial hasta la fase de producción.', fecha='Semana 3', evidencia='Caso práctico IDL 01', etiqueta='T3'),
    S(4, 'Herramientas CASE en el diseño de sistemas', unidad=2, logro='Elaborar documentos de especificación de requisitos del software.', fecha='Semana 4', evidencia='', etiqueta='T4'),
    S(5, 'Modelado de procesos y datos', unidad=2, logro='Generar modelos UML según el diseño del sistema.', fecha='Semana 5', evidencia='Caso práctico IDL 02', etiqueta='T5'),
    S(6, 'Casos de usos, diagrama de clases y diagrama de componentes', unidad=3, logro='Implementar diagramas de modelado de procesos con herramientas adecuadas.', fecha='Semana 6', evidencia='', etiqueta='T6'),
    S(7, 'Metodologías ágiles', unidad=3, logro='Describir las nuevas metodologías de trabajo en los proyectos de desarrollo de tecnologías de la información.', fecha='Semana 7', evidencia='', etiqueta='T7'),
    S(8, 'Estructura integral del proyecto', unidad=3, logro='Resumir el modelo y estructuración del proyecto.', fecha='Semana 8', evidencia='Caso práctico IDL 03', etiqueta='T8'),
]
SES['7428'] = [
    S(1, 'Definición y evolución de la ciencia de datos. Aplicaciones en diversas industrias. Ciclo de vida de los datos y metodologías', unidad=1, logro='Identificar las etapas del ciclo de vida de los datos.', fecha='Semana 1', evidencia='', etiqueta='T1'),
    S(2, 'Aplicaciones en diversas industrias', unidad=1, logro='Diferenciar las aplicaciones de ciencia de datos en distintos sectores.', fecha='Semana 2', evidencia='', etiqueta='T2'),
    S(3, 'Ciclo de vida de los datos y metodologías', unidad=1, logro='Analizar las principales metodologías en ciencia de datos.', fecha='Semana 3', evidencia='Caso práctico IDL 01', etiqueta='T3'),
    S(4, 'Algoritmos y estructuras condicionales básicas y operadores lógicos', unidad=2, logro='Diseñar algoritmos para la solución de problemas computacionales aplicando estructuras de datos condicionales.', fecha='Semana 4', evidencia='', etiqueta='T4'),
    S(5, 'Seleccionar estructuras de control adecuadas para optimizar el flujo del algoritmo con estructuras condicionales compuestas y anidadas', unidad=2, logro='Seleccionar estructuras de control adecuadas para optimizar el flujo del algoritmo con estructuras condicionales compuestas y anidadas.', fecha='Semana 5', evidencia='Caso práctico IDL 02', etiqueta='T5'),
    S(6, 'Estructura repetitiva: "PARA" de un algoritmo', unidad=3, logro='Diseñar algoritmos para la solución de problemas computacionales aplicando estructuras de datos repetitivas básicas.', fecha='Semana 6', evidencia='', etiqueta='T6'),
    S(7, 'Estructuras repetitivas: "MIENTRAS", "REPETIR" de un algoritmo', unidad=3, logro='Diseñar algoritmos para la solución de problemas computacionales aplicando estructuras de datos repetitivas avanzadas.', fecha='Semana 7', evidencia='', etiqueta='T7'),
    S(8, 'Gestionar datos complejos mediante estructura de datos unidimensional', unidad=3, logro='Gestionar datos complejos mediante estructura de datos unidimensional.', fecha='Semana 8', evidencia='Caso práctico IDL 03', etiqueta='T8'),
]
SES['7430'] = [
]
SES['7432'] = [
    S(1, 'Hardware de Equipos Personales', unidad=1, logro='Identificar los componentes de un equipo de cómputo según su funcionalidad y compatibilidad.', fecha='Semana 1', evidencia='', etiqueta='T1'),
    S(2, 'Componentes', unidad=1, logro='Analizar las características técnicas de los equipos para su correcta configuración.', fecha='Semana 2', evidencia='', etiqueta='T2'),
    S(3, 'Ensamblaje de un computador simulador', unidad=1, logro='Aplicar procedimientos de mantenimiento correctivo en equipos de cómputo con simuladores.', fecha='Semana 3', evidencia='Caso práctico IDL 01', etiqueta='T3'),
    S(4, 'Sistemas operativos Windows y Sistemas de Seguridad', unidad=2, logro='Configurar dispositivos de software basado en windows según requerimiento del usuario.', fecha='Semana 4', evidencia='', etiqueta='T4'),
    S(5, 'Configurar dispositivos de software basado en linux según el requerimiento del usuario', unidad=2, logro='Instalar sistemas operativos Linux.', fecha='Semana 5', evidencia='Caso práctico IDL 02', etiqueta='T5'),
    S(6, 'Configuración de red LAN en un computador', unidad=3, logro='Configurar las redes LAN en el sistema computacional.', fecha='Semana 6', evidencia='', etiqueta='T6'),
    S(7, 'Configuración de una red WAN en un computador', unidad=3, logro='Configurar las redes WAN en el sistema computacional.', fecha='Semana 7', evidencia='', etiqueta='T7'),
    S(8, 'Reportes técnicos sobre los diagnósticos de errores de un computador', unidad=3, logro='Verificar la operatividad de los equipos luego del mantenimiento.', fecha='Semana 8', evidencia='Caso práctico IDL 03', etiqueta='T8'),
]

IDL = 'Indicador de logro '
CURSOS = []
CURSOS.append(dict(
    id='analisis-y-diseno-de-sistemas', ruta='analisis-y-diseno-de-sistemas/', grupo='Cursos de la carrera', curso='Análisis y Diseño de Sistemas', codigo='S1000',
    sumilla='Del análisis de negocio al diseño del sistema: técnicas de elicitación, procesos de negocio, herramientas CASE, modelado UML, casos de uso y metodologías ágiles.',
    unidades=[IDL + '1', IDL + '2', IDL + '3'], resumen='Análisis de negocio (BABOK), requisitos, modelado UML y metodologías ágiles, tema por tema, con mis casos prácticos.',
    sesiones=SES['7426'], lecturas=[],
    documentos=[('Plantilla para desarrollar el caso propuesto', 'Formato del instituto para los casos prácticos (IDL).', [['PDF', 'plantilla-caso-propuesto.pdf']])],
    entregas=[('Caso práctico IDL 01', 'Análisis de negocio y requisitos de un sistema de historias clínicas electrónicas.', [['PDF', 'entrega-idl-01-v1.pdf']])],
))
CURSOS.append(dict(
    id='fundamentos-de-programacion', ruta='fundamentos-de-programacion/', grupo='Cursos de la carrera', curso='Fundamentos de Programación', codigo='S1001',
    sumilla='Ciencia de datos y su ciclo de vida, y algoritmos: estructuras condicionales, repetitivas y arreglos unidimensionales para resolver problemas computacionales.',
    unidades=[IDL + '1', IDL + '2', IDL + '3'], resumen='De la ciencia de datos a los algoritmos: condicionales, bucles y arreglos, con mis tres casos prácticos.',
    sesiones=SES['7428'], lecturas=[],
    documentos=[('Plantilla para desarrollar el caso propuesto', 'Formato del instituto para los casos prácticos (IDL).', [['PDF', 'plantilla-caso-propuesto.pdf']])],
    entregas=[('Caso práctico IDL 01', 'Ciencia de datos: ciclo de vida, aplicaciones y metodologías.', [['PDF', 'entrega-idl-01-v1.pdf']]),
              ('Caso práctico IDL 02', 'Algoritmos con estructuras condicionales simples, compuestas y anidadas.', [['PDF', 'entrega-idl-02-v1.pdf']]),
              ('Caso práctico IDL 03', 'Estructuras repetitivas y arreglos unidimensionales.', [['PDF', 'entrega-idl-03-v1.pdf']])],
))
CURSOS.append(dict(
    id='arquitectura-y-mantenimiento-de-equipos', ruta='arquitectura-y-mantenimiento-de-equipos/', grupo='Cursos de la carrera', curso='Arquitectura y Mantenimiento de Equipos de Computación', codigo='S1005',
    sumilla='Hardware y componentes de un equipo de cómputo, ensamblaje en simulador, sistemas operativos Windows y Linux, redes LAN y WAN, y reportes técnicos de diagnóstico.',
    unidades=[IDL + '1', IDL + '2', IDL + '3'], resumen='Del hardware a las redes: componentes, ensamblaje, Windows, Linux, LAN y WAN, con mis casos prácticos.',
    sesiones=SES['7432'], lecturas=[],
    documentos=[('Plantilla para desarrollar el caso propuesto', 'Formato del instituto para los casos prácticos (IDL).', [['PDF', 'plantilla-caso-propuesto.pdf']])],
    entregas=[('Caso práctico IDL 01', 'Componentes de un equipo de cómputo y su compatibilidad.', [['PDF', 'entrega-idl-01-v1.pdf']]),
              ('Caso práctico IDL 02', 'Configuración de sistemas operativos.', [['PDF', 'entrega-idl-02-v1.pdf']])],
))
CURSOS.append(dict(
    id='proyecto-productivo-1', ruta='proyecto-productivo-1/', grupo='Cursos de la carrera', curso='Proyecto Productivo I A', codigo='S1004',
    sumilla='Proyecto aplicado de la carrera: identificar un problema real, plantear una solución tecnológica y documentarla como proyecto de investigación.',
    unidades=[IDL + '1', IDL + '2', IDL + '3'], resumen='Mi proyecto educativo con inteligencia artificial: guía del proyecto, estructura del informe y mis entregas.',
    sesiones=[S(1, 'Caso práctico IDL 01: planteamiento del proyecto', unidad=1, evidencia='Caso práctico IDL 01', etiqueta='IDL1', extra=[['Guía de elaboración del proyecto', 'guia-de-elaboracion-de-proyecto.pdf']]),
              S(2, 'Caso práctico IDL 02: desarrollo del proyecto', unidad=2, evidencia='Caso práctico IDL 02', etiqueta='IDL2', extra=[['Estructura del informe de investigación', 'estructura-de-informe-de-investigacion.pdf']]),
              S(3, 'Caso práctico IDL 03', unidad=3, evidencia='Caso práctico IDL 03', etiqueta='IDL3')],
    lecturas=[],
    documentos=[('Guía de elaboración del proyecto de investigación', 'Pasos y criterios del proyecto productivo.', [['PDF', 'guia-de-elaboracion-de-proyecto.pdf']]),
                ('Estructura del informe de investigación', 'Partes que debe tener el informe.', [['PDF', 'estructura-de-informe-de-investigacion.pdf']]),
                ('Plantilla para desarrollar el caso propuesto', 'Formato del instituto para los casos prácticos (IDL).', [['PDF', 'plantilla-caso-propuesto.pdf']])],
    entregas=[('Caso práctico IDL 01: proyecto educativo con IA', 'Trabajo en equipo de 2 integrantes.', [['PDF', 'entrega-idl-01-proyecto-educativo-ia-v1.pdf']]),
              ('Caso práctico IDL 02: proyecto educativo con IA', 'Trabajo en equipo de 2 integrantes.', [['PDF', 'entrega-idl-02-proyecto-educativo-ia-v1.pdf']])],
))
CURSOS.append(dict(
    id='gestion-del-aprendizaje', ruta='gestion-del-aprendizaje/', grupo='Formación general', curso='Gestión del Aprendizaje', codigo='RD100',
    sumilla='Aprender a aprender: gestión del tiempo, metas, estilos de aprendizaje, entornos personales y sociales de aprendizaje con herramientas web e IA, investigación inicial y normas APA.',
    unidades=[IDL + '1', IDL + '2', IDL + '3'], resumen='16 temas para aprender a aprender, con mi proyecto personal de aprendizaje.',
    sesiones=SES['7407'], lecturas=[],
    documentos=[('Plantilla para desarrollar el caso propuesto', 'Formato del instituto para los casos prácticos (IDL).', [['PDF', 'plantilla-caso-propuesto.pdf']])],
    entregas=[('Caso práctico IDL 01: proyecto personal de aprendizaje', 'FODA, visión 2026-2031, metas, plan de mejora y estilos de aprendizaje según Kolb.', [['PDF', 'entrega-idl-01-proyecto-personal-de-aprendizaje-v1.pdf']])],
))
CURSOS.append(dict(
    id='ofimatica-y-herramientas-tic', ruta='ofimatica-y-herramientas-tic/', grupo='Formación general', curso='Ofimática y Herramientas TIC', codigo='RD101',
    sumilla='Herramientas ofimáticas para la gestión de información y la comunicación en la empresa: seguridad digital, correo y calendario, colaboración en línea, procesador de texto, presentaciones y hojas de cálculo.',
    unidades=['Gestión de información y comunicación', 'Procesamiento de texto y presentaciones', 'Hojas de cálculo'],
    resumen='Seguridad digital, colaboración en línea, Word, presentaciones y Excel, con mis tres casos prácticos.',
    sesiones=SES['7411'], lecturas=[],
    documentos=[('Plantilla para desarrollar el caso propuesto', 'Formato del instituto para los casos prácticos (IDL).', [['PDF', 'plantilla-caso-propuesto.pdf']])],
    entregas=[('Caso práctico IDL 01', 'Seguridad de la información, correo, calendario y colaboración en línea.', [['PDF', 'entrega-idl-01-v1.pdf']]),
              ('Caso práctico IDL 02: documento de Gestión Global', 'Procesador de texto: informe con índice, estilos y combinación de correspondencia.', [['PDF', 'entrega-idl-02-documento-gestion-global-v1.pdf']]),
              ('Caso práctico IDL 02: presentación de Gestión Global', 'La presentación del mismo caso.', [['PDF', 'entrega-idl-02-presentacion-gestion-global-v1.pdf']]),
              ('Caso práctico IDL 03: hojas de cálculo', 'Referencias, formato condicional, tablas, funciones y tablas dinámicas.', [['PDF', 'entrega-idl-03-hojas-de-calculo-v1.pdf']])],
))

# ======================================================================== generación (motor común: tools/espacios.py)
for c in CURSOS:
    c.setdefault('crumb', 'Instituto Continental · ' + c.pop('codigo', ''))
generar('sistemas', 'ESPACIO', 'sistemas-datos.js', CURSOS,
        base={'institucion': 'Instituto Continental', 'programa': 'Desarrollo de Sistemas de Información (carrera técnica)', 'semestre': '2026-2', 'ciclo': 'I', 'modalidad': 'A distancia'},
        extra_global={'espacio': 'Sistemas', 'grupos': {'Cursos de la carrera': 'Cursos de la carrera', 'Formación general': 'Formación general'}})
