# CLAUDE.md — Instrucciones del proyecto

Sitio web de apoyo a la docencia: **UMSS – Facultad de Ciencias y Tecnología – Carrera de Ingeniería Electrónica – Asignatura: Telecomunicaciones I** · Docente: MSc. Ing. Jorge Zambrana Vilar (va en el encabezado de la portada y en el pie de cada capítulo).

## Leer primero
1. `ESTADO-ACTUAL.md` (sección «Retomar aquí»).
2. `PLAN-DE-ACCION.md`.
3. `INDICE-TEMAS.md` y `AVANCE-CONTENIDO.md`.

## Usuario
Docente universitario, no programa. Español simple, preguntas con opciones y recomendación ★, pasos «Haz / Debe pasar / Si no pasa», avance por PUERTAS. Nunca pedir contraseñas ni tokens por chat.

## Decisiones fijas
- Sitio estático: Astro + Markdown/MDX, KaTeX (fórmulas), Plotly.js (simuladores). Sin backend ni cuentas en la versión 1.
- Publicación: Netlify, código en GitHub.
- Uso principal: proyector en el aula y clases virtuales; también estudio autónomo con enlace público.
- Diseño institucional sobrio (azul y rojo UMSS, fondo claro, letra grande, modo presentación). Celular también.
- Laboratorios .m comentados en español, compatibles con MATLAB (el docente tiene R2024a) y GNU Octave. Guía PDF por capítulo con portada institucional.
- Referencias: Tomasi, *Sistemas de Comunicaciones Electrónicas*, 4.ª ed.; Blake, *Sistemas Electrónicos de Comunicaciones*, 2.ª ed.

## Plantilla de capítulo (aprobada)
1 Objetivos · 2 Teoría resumida · 3 Ejercicios resueltos ([Ver solución], unidades, «Basado en…») · 4 Simulador · 5 Laboratorio MATLAB/Octave + PDF · 6 Ejercicios propuestos · 7 Autoevaluación.

## Reglas de derechos de autor y rigor
- No copiar textos, figuras ni enunciados literales de Tomasi o Blake. Redacción propia, datos adaptados, cita «Basado en: Autor, cap. X».
- No inventar números de capítulo, página o problema: si no está confirmado, marcar «por confirmar».
- Cada resultado numérico se verifica con código (MATLAB/Octave). Unidades en cada paso.

## Dónde está cada cosa
- Capítulos: `src/content/capitulos/N-nombre.mdx`. Componentes: `src/components/` (Ejercicio, SimFourier, AnimFasor, AnimDelta, AnimConvolucion, Instrumentos, Autoevaluacion, LabInteractivo, CalcEjercicio, CircuitoAnimado, AplicacionesModernas).
- Circuitos animados: especificación en `src/circuitos/{am,fm}.ts` (símbolos, cables con señal, sondas, etapas, materiales, `calcular` en cámara lenta), símbolos en `simbolos.ts`, registro en `registro.ts`; en el MDX `<CircuitoAnimado id="..." />`.
- Cada tema matemático lleva un cuadro `<div class="aplicacion">` «¿Para qué sirve en telecomunicaciones?» (pedido del docente).
- Laboratorios: `src/laboratorios/labNN.mdx` (guía) y `labNN_*.m` (código, una sola copia; se publica en /laboratorios/).
- Figuras del laboratorio: correr el .m con `guardar_figuras=true` y mover los PNG a `public/laboratorios/img/`.
- Laboratorios en el navegador: cada parte del .m se reprograma en `src/labs/labNN.ts` (mismos nombres de variables, mismo texto de fprintf) y se registra en `src/labs/registro.ts`; se muestra con `<LabInteractivo ids={[...]} />`. Regla: con los valores por defecto la web debe dar lo mismo que MATLAB (comprobarlo).
- Ejercicios con datos editables: `src/ejercicios/capN.ts` (datos + resolver → pasos con $LaTeX$), registrados en `src/ejercicios/registro.ts`; en el MDX `<Ejercicio calc="N.M" ...>`. Regla: con los datos originales debe dar lo mismo que la solución escrita, y con datos nuevos se compara con MATLAB.
- Guías PDF: `scripts/generar-pdf.ps1` (Chrome sin ventana) → `public/guias/`.
- Verificación numérica por capítulo: `verificacion/verif_capN.m` (MATLAB: `matlab -batch verif_capN`).

## Reglas de trabajo
- Bocetos antes de cualquier cambio de diseño; esperar el sí del docente.
- Revisar en el navegador y mostrar la prueba antes de decir que algo funciona.
- Al terminar cada pedido: pruebas, actualizar ESTADO-ACTUAL.md y AVANCE-CONTENIDO.md, commit y push.
