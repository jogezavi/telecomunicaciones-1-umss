// Circuitos animados de FM y PM: modulador con varactor, demodulador PLL
// y modulador indirecto de Armstrong (PM → FM). Señales en «cámara lenta».
import type { Circuito } from './tipos';
import { moduladora, pForma, pFa, pFp, FORMAS } from './senales';

const DOS_PI = 2 * Math.PI;

export const moduladorVaractor: Circuito = {
  id: 'fm-varactor',
  titulo: 'Transmisor FM directo con diodo varactor',
  descripcion: 'El audio cambia la capacidad del varactor, que forma parte del tanque del oscilador: la frecuencia sigue a la voz.',
  alto: 385,
  elementos: [
    { t: 'bloque', x: 250, y: 200, ancho: 120, alto: 80, et: 'Oscilador Colpitts', sub: 'Q1 · 2N3904', etapa: 1 },
    { t: 'inductor', x: 370, y: 220, rot: 90, et: 'L1', sub: '0,1 µH', lado: 'izq', etapa: 1 },
    { t: 'tierra', x: 370, y: 270, etapa: 1 },
    { t: 'capacitor', x: 470, y: 220, rot: 90, et: 'C1', sub: '5–30 pF', lado: 'der', etapa: 1 },
    { t: 'tierra', x: 470, y: 270, etapa: 1 },
    { t: 'capacitor', x: 520, y: 170, et: 'Cc', sub: '100 pF', etapa: 3 },
    { t: 'varactor', x: 570, y: 220, rot: 270, et: 'Dv', sub: 'BB910', lado: 'der', etapa: 2 },
    { t: 'tierra', x: 570, y: 270, etapa: 2 },
    { t: 'inductor', x: 630, y: 170, et: 'RFC', sub: '10 µH', etapa: 3 },
    { t: 'fuente', x: 700, y: 220, et: 'Audio', sub: '+ polarización inversa', lado: 'der', etapa: 2 },
    { t: 'tierra', x: 700, y: 270, etapa: 2 },
    { t: 'amplificador', x: 730, y: 110, etapa: 4 },
    { t: 'texto', x: 700, y: 82, et: 'Separador', etapa: 4 },
    { t: 'antena', x: 830, y: 110, et: 'Antena', sub: '75 cm (λ/4)', lado: 'izq', etapa: 4, senal: 'fm' },
    { t: 'punto', x: 370, y: 170 }, { t: 'punto', x: 420, y: 170 }, { t: 'punto', x: 570, y: 170 },
  ],
  cables: [
    { p: [[310, 170], [370, 170]], s: 'fm', etapa: 1 },
    { p: [[370, 170], [370, 195]], s: 'fm', k: 0.6, etapa: 1 },
    { p: [[370, 245], [370, 270]], s: 'fm', k: 0.6, etapa: 1 },
    { p: [[370, 170], [495, 170]], s: 'fm', k: 0.6, etapa: 1 },
    { p: [[470, 170], [470, 195]], s: 'fm', k: -0.6, etapa: 1 },
    { p: [[470, 245], [470, 270]], s: 'fm', k: -0.6, etapa: 1 },
    { p: [[545, 170], [570, 170], [570, 195]], s: 'fm', k: 0.3, etapa: 2 },
    { p: [[570, 245], [570, 270]], s: 'fm', k: 0.3, etapa: 2 },
    { p: [[570, 170], [605, 170]], s: 'audio', k: -1, etapa: 3 },
    { p: [[655, 170], [700, 170], [700, 195]], s: 'audio', k: -1, etapa: 3 },
    { p: [[700, 245], [700, 270]], s: 'audio', etapa: 2 },
    { p: [[420, 170], [420, 110], [705, 110]], s: 'fm', etapa: 4 },
    { p: [[755, 110], [830, 110]], s: 'fm', etapa: 4 },
  ],
  sondas: [
    { x: 20, y: 315, s: 'audio', et: '2 · Audio', etapa: 2 },
    { x: 190, y: 315, s: 'cvar', et: '2 · Capacidad del varactor', etapa: 2, rango: 1.6 },
    { x: 360, y: 315, s: 'finst', et: '3 · Frecuencia instantánea', etapa: 3, rango: 5.5 },
    { x: 560, y: 20, s: 'fm', et: '4 · Señal FM en la antena', etapa: 4, ancho: 180 },
  ],
  params: [pForma, pFa(0.25), pFp(3, 2, 6), { nombre: 'df', etiqueta: 'Desviación Δf (cuánto mueve el audio la frecuencia)', min: 0, max: 2, paso: 0.05, valor: 1.2 }],
  etapas: [
    'Q1 y el tanque L1–C1 forman un oscilador: f = 1/(2π√(L(C1 + Cv))) ≈ 100 MHz.',
    'El audio cambia la polarización inversa del varactor Dv: más tensión inversa → la zona sin portadores se ensancha → menos capacidad.',
    'Menos capacidad → mayor frecuencia. La frecuencia del oscilador sube y baja al ritmo del audio: eso es FM. La RFC deja pasar el audio pero bloquea la RF; Cc bloquea la continua.',
    'El separador aísla al oscilador de la antena. Mire las ondas: se juntan cuando la frecuencia sube y se separan cuando baja; la amplitud no cambia.',
  ],
  materiales: [
    { item: 'Q1', valor: '2N3904 o BF494' },
    { item: 'Dv', valor: 'Varactor BB910 / MV2109', nota: 'En emergencia, un LED o un 1N4007 en inversa funcionan como varactor' },
    { item: 'L1', valor: '4–5 espiras de alambre de 1 mm sobre 5 mm (≈ 0,1 µH)', nota: 'Con 25 pF resuena en ≈ 100 MHz' },
    { item: 'C1', valor: 'Trimmer de 5–30 pF', nota: 'Para mover la emisora dentro de 88–108 MHz' },
    { item: 'Cc, RFC', valor: '100 pF; choque de 10 µH' },
    { item: 'Audio', valor: 'Micrófono electret con resistor de 10 kΩ' },
    { item: 'Alimentación', valor: 'Batería de 9 V' },
    { item: 'Antena', valor: 'Alambre de 75 cm (λ/4 a 100 MHz)' },
  ],
  notaArmado: 'Esquema didáctico simplificado (el detalle del Colpitts está dentro del bloque). La banda de FM está asignada: use la potencia mínima, en una frecuencia libre, y escuche con una radio FM cercana. Ejercicio 4.20: con L = 1 µH y 50 pF, ±1 pF desvía unos ±225 kHz.',
  calcular: (t, dt, p, e) => {
    const audio = moduladora(t, p.forma, p.fa), finst = p.fp + p.df * audio;
    e.fase = (e.fase ?? 0) + DOS_PI * finst * dt;
    return { audio, fm: Math.sin(e.fase), finst, cvar: 1 - 0.25 * p.df * audio };
  },
  estadoTexto: (p) => `Señal ${FORMAS[p.forma - 1].toLowerCase()} · frecuencia instantánea entre ${(p.fp - p.df).toFixed(2)} y ${(p.fp + p.df).toFixed(2)} (cámara lenta, centro en ${p.fp}): β = Δf/f_m = ${(p.df / p.fa).toFixed(1)}.` + (p.forma === 2 ? ' Con audio cuadrado la frecuencia salta entre dos valores: ¡eso es FSK, la FM digital!' : ''),
};

export const demoduladorPLL: Circuito = {
  id: 'pll',
  titulo: 'Demodulador FM con PLL (lazo de enganche de fase)',
  descripcion: 'El VCO persigue a la señal FM. Para seguirla, su tensión de control tiene que copiar las variaciones de frecuencia: esa tensión es el audio.',
  alto: 345,
  elementos: [
    { t: 'fuente', x: 80, y: 170, et: 'Señal FM', sub: 'FI 455 kHz', lado: 'izq', etapa: 1 },
    { t: 'tierra', x: 80, y: 200, etapa: 1 },
    { t: 'multiplicador', x: 210, y: 110, etapa: 2 },
    { t: 'texto', x: 165, y: 78, et: 'Detector de fase', etapa: 2 },
    { t: 'bloque', x: 340, y: 110, ancho: 100, alto: 50, et: 'Filtro pasabajos', sub: 'quita 2f', etapa: 3 },
    { t: 'punto', x: 450, y: 110 },
    { t: 'amplificador', x: 500, y: 110, etapa: 5 },
    { t: 'parlante', x: 620, y: 110, et: 'Parlante', lado: 'der', etapa: 5 },
    { t: 'bloque', x: 340, y: 230, ancho: 100, alto: 50, et: 'VCO', sub: 'CD4046', etapa: 4 },
  ],
  cables: [
    { p: [[80, 195], [80, 200]] },
    { p: [[80, 145], [80, 110], [192, 110]], s: 'fm', etapa: 1 },
    { p: [[228, 110], [290, 110]], s: 'pd', etapa: 2 },
    { p: [[390, 110], [450, 110]], s: 'vc', etapa: 3 },
    { p: [[450, 110], [475, 110]], s: 'vc', etapa: 5 },
    { p: [[525, 110], [598, 110]], s: 'vc', k: 2, etapa: 5 },
    { p: [[450, 110], [450, 230], [390, 230]], s: 'vc', etapa: 4 },
    { p: [[290, 230], [210, 230], [210, 128]], s: 'vco', etapa: 4 },
  ],
  sondas: [
    { x: 20, y: 280, s: 'fm', et: '1 · Entrada FM', etapa: 1 },
    { x: 200, y: 280, s: 'pd', et: '2 · Detector de fase', etapa: 2, rango: 0.8 },
    { x: 380, y: 280, s: 'vc', et: '3 · Tensión de control = AUDIO', etapa: 3, rango: 0.8 },
    { x: 560, y: 280, s: 'vco', et: '4 · VCO (sigue a la entrada)', etapa: 4 },
  ],
  params: [pForma, pFa(0.25), pFp(3, 2, 6), { nombre: 'df', etiqueta: 'Desviación Δf de la señal FM', min: 0, max: 2, paso: 0.05, valor: 1.2 }],
  etapas: [
    'Entra la señal FM de la frecuencia intermedia.',
    'El detector de fase multiplica la entrada por la salida del VCO: entrega un nivel proporcional a la diferencia de fase, más un rizado al doble de frecuencia.',
    'El filtro pasabajos quita el rizado y deja la tensión de control.',
    'La tensión de control mueve la frecuencia del VCO hasta igualar la de la entrada: el lazo queda «enganchado».',
    'Como el VCO copia la frecuencia de la entrada, su tensión de control copia el audio. Se amplifica y va al parlante.',
  ],
  materiales: [
    { item: 'PLL', valor: 'CD4046 (hasta ~1 MHz) o NE565', nota: 'El VCO se centra en la FI con un R y un C externos' },
    { item: 'Filtro del lazo', valor: 'R = 10 kΩ, C = 10 nF (punto de partida)' },
    { item: 'Audio', valor: 'LM386 + parlante' },
  ],
  notaArmado: 'Ejercicio 4.19: con un VCO de 20 kHz/V y Δf = 75 kHz, la tensión de control (audio) tiene 3,75 V de pico.',
  calcular: (t, dt, p, e) => {
    const audio = moduladora(t, p.forma, p.fa), finst = p.fp + p.df * audio;
    e.fase = (e.fase ?? 0) + DOS_PI * finst * dt;
    const err = 0.35 * p.df * audio;                          // pequeño error de fase que necesita el lazo
    const vco = Math.cos(e.fase - err);
    return { fm: Math.sin(e.fase), vco, pd: Math.sin(e.fase) * vco, vc: 0.35 * p.df * audio };
  },
};

export const moduladorArmstrong: Circuito = {
  id: 'armstrong',
  titulo: 'Modulador de Armstrong: PM de banda angosta y FM indirecta',
  descripcion: 'Se suma a la portadora una pequeña DSB desfasada 90°: resulta PM. Si antes se integra el audio, resulta FM. Los multiplicadores agrandan la desviación.',
  alto: 330,
  elementos: [
    { t: 'fuente', x: 70, y: 120, et: 'Audio', lado: 'izq', etapa: 1 },
    { t: 'tierra', x: 70, y: 150, etapa: 1 },
    { t: 'bloque', x: 180, y: 70, ancho: 90, alto: 44, et: 'Integrador', sub: '(sólo para FM)', etapa: 1 },
    { t: 'multiplicador', x: 300, y: 70, etapa: 2 },
    { t: 'texto', x: 318, y: 46, et: 'Mod. balanceado', etapa: 2 },
    { t: 'fuente', x: 70, y: 250, et: 'Oscilador', sub: 'cristal 200 kHz', lado: 'izq', etapa: 2 },
    { t: 'tierra', x: 70, y: 280, etapa: 2 },
    { t: 'punto', x: 230, y: 200 },
    { t: 'bloque', x: 300, y: 170, ancho: 70, alto: 40, et: '−90°', etapa: 2 },
    { t: 'sumador', x: 420, y: 200, etapa: 3 },
    { t: 'bloque', x: 550, y: 200, ancho: 90, alto: 50, et: '× N', sub: 'multiplicadores', etapa: 4 },
    { t: 'amplificador', x: 665, y: 200, etapa: 5 },
    { t: 'antena', x: 780, y: 200, et: 'Antena', lado: 'der', etapa: 5, senal: 'out' },
  ],
  cables: [
    { p: [[70, 145], [70, 150]] }, { p: [[70, 275], [70, 280]] },
    { p: [[70, 95], [70, 70], [135, 70]], s: 'audio', etapa: 1 },
    { p: [[225, 70], [282, 70]], s: 'mod', etapa: 1 },
    { p: [[70, 225], [70, 200], [402, 200]], s: 'port', etapa: 2 },
    { p: [[230, 200], [230, 170], [265, 170]], s: 'port', k: 0.5, etapa: 2 },
    { p: [[300, 150], [300, 88]], s: 'q', etapa: 2 },
    { p: [[318, 70], [420, 70], [420, 182]], s: 'dsb', etapa: 3 },
    { p: [[438, 200], [505, 200]], s: 'nb', etapa: 3 },
    { p: [[595, 200], [640, 200]], s: 'out', etapa: 4 },
    { p: [[690, 200], [780, 200]], s: 'out', etapa: 5 },
  ],
  sondas: [
    { x: 110, y: 260, s: 'mod', et: '1 · Moduladora', etapa: 1, ancho: 170 },
    { x: 440, y: 60, s: 'dsb', et: '2 · DSB en cuadratura (pequeña)', etapa: 2, rango: 0.6 },
    { x: 300, y: 260, s: 'nb', et: '3 · PM de banda angosta', etapa: 3, rango: 1.3 },
    { x: 490, y: 260, s: 'out', et: '4 · Tras ×N: desviación grande', etapa: 4, ancho: 170 },
  ],
  params: [
    pForma, pFa(0.2),
    { nombre: 'fp', etiqueta: 'Portadora (antes de ×N)', min: 0.5, max: 2, paso: 0.25, valor: 1, unidad: 'Hz (cámara lenta)' },
    { nombre: 'modo', etiqueta: 'Modo', min: 0, max: 1, paso: 1, valor: 1, opciones: ['PM (sin integrador)', 'FM (con integrador)'] },
    { nombre: 'beta', etiqueta: 'Índice de modulación final β', min: 0.3, max: 4, paso: 0.1, valor: 2.4 },
  ],
  etapas: [
    'Entra el audio. Para FM se integra primero (la FM es la PM de la integral del mensaje); para PM, pasa directo.',
    'El oscilador de cristal da una portadora muy estable. Una copia desfasada −90° se multiplica por la moduladora: sale una DSB pequeña, en cuadratura.',
    'Portadora + DSB en cuadratura ≈ portadora con la fase corrida: PM (o FM) de banda angosta, con muy poca desviación.',
    'Los multiplicadores de frecuencia (×N) multiplican también la desviación: β final = N·β inicial. (Ejercicio 4.18: N = 3000).',
    'Un amplificador clase C (la amplitud es constante) entrega la señal a la antena.',
  ],
  materiales: [
    { item: 'Bloques', valor: 'Oscilador de cristal, red RC de −90°, MC1496, sumador con amplificador operacional, multiplicadores (amplificadores clase C sintonizados en 2f o 3f)' },
    { item: 'Integrador', valor: 'Red RC pasabajos (R = 10 kΩ, C = 100 nF) o integrador con amplificador operacional' },
  ],
  notaArmado: 'Es el método histórico de Edwin Armstrong (1933) para obtener FM muy estable a partir de un cristal. Hoy se hace con un PLL sintetizador, pero la idea (PM ↔ FM) sigue siendo la misma.',
  calcular: (t, dt, p, e) => {
    const N = 3, fc = p.fp, audio = moduladora(t, p.forma, p.fa);
    // integrador: d(int)/dt = 2π·fa·audio (con una pequeña fuga para que no se desvíe)
    e.int = (e.int ?? -1) + (DOS_PI * p.fa * audio - 0.05 * (e.int ?? -1)) * dt;
    const mod = p.modo === 1 ? e.int : audio;
    const b = p.beta / N, port = Math.cos(DOS_PI * fc * t), q = Math.sin(DOS_PI * fc * t);
    return {
      audio, mod, port, q,
      dsb: -b * mod * q, nb: port - b * mod * q, out: Math.cos(N * DOS_PI * fc * t + p.beta * mod),
    };
  },
  estadoTexto: (p) => `${p.modo === 1 ? 'FM (con integrador)' : 'PM (sin integrador)'}: β inicial = ${(p.beta / 3).toFixed(2)} → tras ×3, β = ${p.beta.toFixed(1)}.`,
};

export const circuitosFM = [moduladorVaractor, demoduladorPLL, moduladorArmstrong];
