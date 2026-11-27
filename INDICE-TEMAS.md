# ÍNDICE DE TEMAS (propuesta para aprobar)

Referencias: **T** = Tomasi, *Sistemas de Comunicaciones Electrónicas*, 4.ª ed. · **B** = Blake, *Sistemas Electrónicos de Comunicaciones*, 2.ª ed.
Los capítulos de los libros están marcados **«por confirmar»**: el docente los verifica con su ejemplar.

---

## Capítulo 1 — Introducción a las telecomunicaciones y aplicaciones de las matemáticas
Ref.: T cap. 1 (por confirmar) · B cap. 1 (por confirmar)
1.1 Historia breve y el sistema de comunicación (fuente, transmisor, canal, receptor, destino)
1.2 Espectro electromagnético y bandas de frecuencia (designación UIT: VLF … EHF)
1.3 Números complejos y fasores en telecomunicaciones
1.4 Logaritmos y decibelios: dB, dBm, dBW, ganancia y pérdida en cascada
1.5 Trigonometría: identidades de producto (base de la modulación y la mezcla)
1.6 Series de Fourier: onda cuadrada, pulsos rectangulares, espectro de líneas
1.7 Transformada de Fourier y propiedades principales (desplazamiento en frecuencia)
1.8 Convolución y respuesta de sistemas lineales (filtros)
1.9 Probabilidad y estadística básica: valor medio, valor eficaz (RMS), varianza, distribución gaussiana
- **Simulador:** síntesis de una onda cuadrada sumando armónicos (deslizador N.º de armónicos).
- **Laboratorio:** `lab01_fourier.m`: series de Fourier, espectro con FFT y conversión a dB.

## Capítulo 2 — Conceptos
Ref.: T cap. 1 (por confirmar) · B cap. 1 (por confirmar)
2.1 Señales: periódicas y aperiódicas, de energía y de potencia, analógicas y digitales
2.2 Dominio del tiempo y dominio de la frecuencia
2.3 Potencia, potencia normalizada y relación con el valor RMS
2.4 Ancho de banda de una señal y de un canal
2.5 Distorsión lineal y no lineal, armónicos, intermodulación
2.6 Mezcla de frecuencias (productos de suma y diferencia)
2.7 Capacidad de canal: Hartley, Nyquist y Shannon
- **Simulador:** señal en tiempo y su espectro; efecto de un filtro pasabajos sobre un pulso.
- **Laboratorio:** `lab02_espectro.m`: espectro, ancho de banda, no linealidad y productos de intermodulación.

## Capítulo 3 — Ruido
Ref.: T cap. 1 (por confirmar) · B cap. 1–2 (por confirmar)
3.1 Ruido externo (atmosférico, cósmico, industrial) e interno
3.2 Ruido térmico: Pn = kTB, voltaje de ruido
3.3 Ruido de disparo, de tránsito y de exceso (1/f)
3.4 Relación señal a ruido (S/N) en dB
3.5 Factor de ruido (F) y figura de ruido (NF)
3.6 Temperatura equivalente de ruido
3.7 Ruido en amplificadores en cascada: fórmula de Friis
- **Simulador:** seno + ruido gaussiano (deslizador de S/N en dB) con histograma.
- **Laboratorio:** `lab03_ruido.m`: ruido térmico, S/N medida contra teórica, Friis para 3 etapas.

## Capítulo 4 — Modulaciones analógicas
Ref.: T caps. 4–8 (por confirmar) · B caps. 3–6 (por confirmar)
4.1 ¿Por qué modular? Portadora, moduladora, multiplexación en frecuencia
4.2 AM de doble banda lateral con portadora completa (DSBFC): índice de modulación, espectro, potencia, eficiencia
4.3 Moduladores y detectores AM (detector de envolvente, sobremodulación)
4.4 DSB-SC, SSB y VSB: espectros, ventajas y generación (filtro, método de fase)
4.5 Receptor superheterodino: FI, frecuencia imagen, selectividad y sensibilidad
4.6 Modulación angular: FM y PM, desviación, índice de modulación
4.7 Funciones de Bessel, ancho de banda y regla de Carson
4.8 Moduladores y demoduladores FM; preénfasis y deénfasis
4.9 Comparación de ruido: AM contra FM
- **Simuladores:** AM (índice m y sobremodulación); FM (índice β y espectro de Bessel).
- **Laboratorio:** `lab04a_am.m`: AM, potencia, detector de envolvente. `lab04b_fm.m`: FM, Bessel, Carson, demodulación.

## Capítulo 5 — Aplicaciones
Ref.: T y B, capítulos de radiodifusión y receptores (por confirmar)
5.1 Radiodifusión AM y FM: canalización, potencias, cobertura (marco regulatorio boliviano: ATT, por confirmar)
5.2 Receptores AM/FM comerciales y FM estéreo
5.3 Televisión analógica (referencia histórica) y transición a TV digital (ISDB-Tb en Bolivia, por confirmar)
5.4 Radioenlaces y presupuesto de enlace básico (pérdida en espacio libre)
5.5 Telefonía y multiplexación por división de frecuencia (FDM)
5.6 Caso de estudio: dimensionar una radio FM local
- **Simulador:** presupuesto de enlace (potencia, ganancias, distancia, frecuencia → potencia recibida).
- **Laboratorio:** `lab05_enlace.m`: pérdida en espacio libre, potencia recibida, margen, FM estéreo (MPX).
