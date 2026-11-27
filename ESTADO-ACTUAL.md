# ESTADO ACTUAL

## Retomar aquí
- Fase actual: **3 Capítulos 2 a 5**. Caps. 1, 2 y 3 aprobados (2026-11-26). Cap. 4 completo en borrador, espera revisión del docente.
- Falta del docente: revisar el cap. 4; confirmar los números de capítulo de Tomasi y Blake; crear la cuenta de Netlify.
- Código en GitHub: https://github.com/jogezavi/telecomunicaciones-1-umss (rama main). Para subir cambios: `git push`. Si GitHub pide sesión y no aparece ventana, usar el código en la terminal: `$env:GCM_GITHUB_AUTHMODES = 'device'; $env:GCM_GUI_PROMPT = 'false'; git push` y escribir el código en https://github.com/login/device.
- Siguiente paso: correcciones del cap. 4 y luego cap. 5 (Aplicaciones) con el mismo modelo (teoría + «¿para qué sirve?» + simulación por sección, ejercicios con datos editables, lab .m + web + PDF).
- Regenerar las guías PDF después de cambiar un laboratorio: `powershell -ExecutionPolicy Bypass -File scripts\generar-pdf.ps1`
- Ver el sitio en la PC: `npm run dev` y abrir http://localhost:4321

## Hecho
- 2026-11-22: entrevista completa y ficha del proyecto aprobada.
- 2026-11-22: propuesta (herramientas, plantilla de capítulo, fases) aprobada.
- 2026-11-22: verificado en la PC del docente: Node.js v24.21.0, Git 2.55, VS Code y MATLAB R2024a instalados. GNU Octave no instalado.
- 2026-11-22: creados CLAUDE.md, ESTADO-ACTUAL.md, PLAN-DE-ACCION.md, AVANCE-CONTENIDO.md, INDICE-TEMAS.md; repositorio git local iniciado.

- 2026-11-26: índice de temas aprobado por el docente.
- 2026-11-26: diseño elegido: opción A (portada con tarjetas + barra superior de capítulos).
- 2026-11-26: proyecto Astro 7.4 creado: portada, página de capítulo con la plantilla de 7 secciones, componente Ejercicio («Ver solución»), fórmulas KaTeX y modo presentación (letra 24 px, se recuerda). Cap. 4 tiene una fórmula y un ejercicio de muestra (AM: 132 W / 16 W, verificado con código).
- Comprobado en el navegador: portada, capítulo 4, fórmulas sin errores (6 fórmulas, 0 errores), «Ver solución», modo presentación y vista de celular (375 px).
- 2026-11-26: docente agregado al encabezado y al pie: MSc. Ing. Jorge Zambrana Vilar.
- 2026-11-26: Capítulo 1 completo en borrador: 6 objetivos, teoría 1.1–1.9, 6 ejercicios resueltos, simulador de Fourier (cuadrada/triangular, Plotly), laboratorio `lab01_fourier.m` (4 partes) con guía en línea y PDF, 5 propuestos y autoevaluación de 5 preguntas.
- Verificación: `verificacion/verif_cap1.m` ejecutado en MATLAB R2024a; todos los resultados coinciden. `lab01_fourier.m` ejecutado en MATLAB R2024a sin errores; figuras en `public/laboratorios/img/`.
- Comprobado en el navegador: 105 fórmulas, 0 errores; 6 ejercicios; 2 gráficas del simulador (81,06 % con 1 armónico y 93,31 % con 3, que coinciden con la teoría); autoevaluación con nota; 4 imágenes del laboratorio; descarga del .m y del PDF (200 OK); portada de la guía.
- No comprobado aún: el laboratorio en GNU Octave (no está instalado); el PDF abierto en un visor (sólo su tamaño, 373 KB, y su portada en el navegador); proyector real.
- Herramientas: el PDF se genera con Chrome sin ventana (Edge no funcionó por el espacio en la ruta del usuario).
- 2026-11-26: Cap. 1 ampliado a pedido del docente: cuadro «¿Para qué sirve en telecomunicaciones?» en cada tema matemático (8); nuevas secciones 1.8 Delta de Dirac y 1.11 Osciloscopio contra analizador de espectros; complejos (I/Q, Γ/VSWR, filtros) y convolución (método gráfico, discreta, ISI) ampliados; Fourier con aplicaciones.
- Animaciones nuevas: `AnimFasor` (canvas), `AnimDelta`, `AnimConvolucion`, `Instrumentos` (osciloscopio y analizador en vivo, 4 casos, con medidas y Parseval).
- Ejercicios: ahora 15 resueltos (nuevos: I/Q, Γ/VSWR, fasor por filtro RC, AM en el analizador, ancho de banda de un pulso, muestreo con delta, canal con eco, convolución discreta ISI, bit por canal RC), 9 propuestos y 9 preguntas de autoevaluación. Verificados con `verificacion/verif_cap1b.m` (MATLAB R2024a).
- Laboratorio 1B `lab01b_tiempo_frecuencia.m` (5 partes, animado; en modo automático `animar=false`) con guía y PDF. Corregidos en el camino: potencia del espectro (faltaba factor 2) y convolución numérica (regla del trapecio).
- Las guías ahora tienen dirección por laboratorio: /guia/lab01/ y /guia/lab01b/.
- Comprobado en el navegador: 264 fórmulas, 0 errores; 15 ejercicios; 8 gráficas Plotly + 1 canvas animados; los 4 casos de instrumentos (la potencia total coincide en tiempo y frecuencia; la 2.ª armónica a −40 dBc no se ve en el osciloscopio).
- 2026-11-26: Laboratorios ejecutables en el navegador (pedido del docente: «sin abrir MATLAB»). Motor en `src/labs/` (herramientas.ts, lab01.ts, lab01b.ts, registro.ts) + componente `LabInteractivo`. 9 partes (1A: síntesis, espectro FFT/dBV, pulsos; 1B: fasores, delta, convolución, ISI con bits propios, eco, osciloscopio vs analizador). Cada parte: deslizador + casilla numérica por parámetro, gráficas, «ventana de comandos» con el mismo texto del .m, bloque de parámetros para copiar al .m, botones Ejecutar / Valores originales, validación de errores.
- Para que web y MATLAB coincidan: `lab01_fourier.m` ahora define la onda cuadrada por número de muestra (antes `sign(sin())` daba valores dudosos en los cruces por cero); `lab01b` expone A1, fase1, A2, fase2, arm_dBc y sigma como variables. Re-ejecutados en MATLAB R2024a; figuras y PDF regenerados.
- Comprobado: con los valores por defecto la web da lo mismo que MATLAB (Fourier 6,366/2,123/1,275/0,911/0,710 V; Gibbs 5,893 V; pulsos 0,3742 V; fasor 11,18∠3,43°; eco +3,52/−6,02 dB; AM 10,00/−2,04 dBm y Parseval). Diferencias esperadas: la parte 5 usa ruido aleatorio; la convolución de la web es analítica (0,8647 exacto) y la del .m numérica (0,8622). Errores probados (τ ≥ T, bits inválidos). Sin desborde en celular 375 px.
- 2026-11-26: Los 15 ejercicios resueltos tienen «Resolver con otros datos»: el estudiante cambia los datos del enunciado y la solución paso a paso se recalcula con fórmulas (KaTeX). Código: `src/ejercicios/cap1.ts` (+ registro.ts) y componente `CalcEjercicio` (se activa con `calc="1.x"` en `<Ejercicio>`). Valida rangos y casos imposibles (τ ≥ T, listas no numéricas).
- Comprobado: con los datos originales, los 15 dan lo mismo que la solución escrita; con datos nuevos, 9 ejercicios coinciden con MATLAB (`verificacion/verif_calc_cap1.m`).
- 2026-11-26: Capítulo 2 (Conceptos) completo en borrador: teoría 2.1–2.7 con cuadros «¿Para qué sirve?» y una simulación por sección (potencia/PAPR, anchos de banda de un pulso, canal RC, no linealidad/IMD, capacidad Nyquist-Hartley-Shannon); 10 ejercicios resueltos con datos editables; laboratorio `lab02_conceptos.m` (5 partes) + versión web + guía PDF; 6 propuestos; 8 preguntas de autoevaluación. Simulador: se reutiliza el de instrumentos.
- Verificación cap. 2: `verificacion/verif_cap2.m` (todos los ejercicios y propuestos); lab02 ejecutado en MATLAB R2024a; la web da exactamente lo mismo que MATLAB en las 5 partes; los 10 ejercicios dan la solución escrita y 5 de ellos con datos nuevos coinciden con MATLAB. 110 fórmulas, 0 errores.
- `fprintf` web: `%g` ahora imita a MATLAB (1e+06, 8.488e+05).
- 2026-11-26: Cap. 2 aprobado. Capítulo 3 (Ruido) completo en borrador: teoría 3.1–3.7 (fuentes, térmico y disparo, S/N, F/NF, Te, Friis, sensibilidad) con «¿Para qué sirve?» y simulación por sección; 10 ejercicios editables; laboratorio `lab03_ruido.m` (5 partes) + web + guía PDF; 6 propuestos; 8 preguntas. Se añadió FFT radix-2 a `src/labs/herramientas.ts`.
- Verificación cap. 3: `verificacion/verif_cap3.m`; lab03 en MATLAB R2024a; web = MATLAB en todos los valores teóricos (las partes 1 y 2 tienen además valores «medidos» con ruido aleatorio, ±1 dB); 10 ejercicios = solución escrita; 4 con datos nuevos = MATLAB. `lab03_ruido.m` usa ahora G1..NF3 como variables (bloque copiable).
- 2026-11-26: Cap. 3 aprobado. Capítulo 4 (Modulaciones analógicas) completo en borrador: teoría 4.1–4.9 (por qué modular, AM, detector, DSB-SC/SSB/VSB, superheterodino, FM/PM, Bessel/Carson, preénfasis, AM vs FM) con «¿Para qué sirve?» y simulación por sección; 14 ejercicios editables; dos laboratorios `lab04a_am.m` (4 partes) y `lab04b_fm.m` (4 partes) + web + 2 guías PDF; 6 propuestos; 10 preguntas. Bessel en la web: integral de Bessel con Simpson (`besselj` en src/labs/lab04.ts).
- Verificación cap. 4: `verificacion/verif_cap4.m`; los dos labs en MATLAB R2024a; web = MATLAB en las 8 partes (incluido el error del detector 3,15 % y las amplitudes de Bessel); 14 ejercicios = solución escrita; 5 con datos nuevos = MATLAB. 120 fórmulas, 0 errores.
- Ajustes en MATLAB: `besselj` con vector columna de órdenes no funciona → bucle; el detector usa portadora de 500 kHz (con 100 kHz el rizado daba 13,7 % de error).
- 2026-11-26: Cap. 4 ampliado a pedido del docente: 7 circuitos animados (motor nuevo `src/circuitos/` + componente `CircuitoAnimado`): transmisor AM de alto nivel, detector de envolvente, modulador balanceado/SSB (MC1496), superheterodino (dos emisoras), modulador FM con varactor, demodulador PLL y modulador de Armstrong (PM/FM). Cada uno: corriente animada en los cables, sondas tipo osciloscopio, antena que irradia, recorrido por etapas, parámetro propio y lista de materiales para armarlo (con nota legal de la ATT). Sección nueva 4.10 «Las modulaciones analógicas en los sistemas modernos» con 10 tarjetas animadas (`AplicacionesModernas`). 6 ejercicios nuevos 4.15–4.20 (SSB, supresión de portadora, sintonía del superheterodino, Armstrong, PLL, varactor) verificados con `verificacion/verif_cap4b.m`.
- Pendiente acordado: el docente pidió un bloque grande sobre medios de transmisión, espectro, antenas, Tupak Katari vs Starlink, fibra/coaxial/cobre con simulaciones (ruido, interferencia, atenuación, distorsión). Se propuso hacerlo como nuevo capítulo 5 ampliado; los datos del TKSat-1 y Starlink deben investigarse en fuentes oficiales antes de escribir.
- Corregido: en el bloque «Parámetros para el .m», los valores convertidos (kHz → Hz) ya no llevan un comentario de unidad equivocado.
- Nota técnica dejada en la teoría: en el tiempo SÍ se puede obtener la potencia total (Vrms); lo que no se obtiene es su reparto en frecuencia, el ancho de banda ni las componentes débiles.
- 2026-11-27: Cap. 5, autoevaluación ampliada de 10 a 60 preguntas (50 nuevas, repartidas por 5.1–5.6: espectro, par trenzado, coaxial, fibra, propagación, presupuesto de enlace, antenas, satélites Tupak Katari/Starlink y aplicaciones), cada una con su explicación. Respuestas numéricas verificadas con `verificacion/verif_autoeval_cap5.m` (MATLAB R2024a). Comprobado en el navegador: 60 preguntas; todas bien da «60 de 60», todas mal da «0 de 60»; 0 errores de fórmulas.
- 2026-11-27: Proyecto conectado a GitHub (jogezavi/telecomunicaciones-1-umss) y primer push de la rama main (3 commits, 159 objetos). Comprobado: el commit de GitHub es igual al de la PC. La ventana de inicio de sesión de Git no funcionó; se entró con el código de dispositivo.

## Decisiones tomadas
- Sitio público, sin cuentas en la versión 1 (entregas por la plataforma actual del docente).
- Código compatible con MATLAB y Octave.
- Simuladores interactivos en cada capítulo.
- Contenido creado desde cero con base en Tomasi 4.ª ed. y Blake 2.ª ed., revisado por el docente.
- Estilo institucional sobrio, guía PDF de laboratorio por capítulo.
- Encabezado solo con texto hasta tener los logos oficiales con permiso de la facultad.

## Pendiente de confirmar
- Números de capítulo exactos de cada tema en los libros del docente (marcados «por confirmar» en el índice).
