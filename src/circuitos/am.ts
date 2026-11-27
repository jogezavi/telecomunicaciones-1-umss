// Circuitos animados de AM: transmisor de alto nivel, detector de envolvente,
// modulador balanceado (DSB-SC / SSB) y receptor superheterodino.
// Las señales están en «cámara lenta»: las frecuencias reales (kHz, MHz) se muestran a pocos hertz.
import type { Circuito } from './tipos';
import { moduladora, componentes, pForma, pFa, pFp, FORMAS } from './senales';

const DOS_PI = 2 * Math.PI;
const tri = (x: number) => (2 / Math.PI) * Math.asin(Math.sin(x));   // onda triangular de amplitud 1

export const transmisorAM: Circuito = {
  id: 'am-tx',
  titulo: 'Transmisor AM de alto nivel (modulación por colector)',
  descripcion: 'El audio se suma a la tensión de alimentación del amplificador clase C: la amplitud de la portadora sigue a la voz.',
  alto: 400,
  elementos: [
    { t: 'fuente', x: 90, y: 250, et: 'Oscilador', sub: '1 MHz (cristal)', lado: 'izq', etapa: 1 },
    { t: 'tierra', x: 90, y: 290, etapa: 1 },
    { t: 'capacitor', x: 150, y: 200, et: 'C1', sub: '10 nF', etapa: 1 },
    { t: 'transistor', x: 260, y: 200, etapa: 2 },
    { t: 'texto', x: 290, y: 206, et: 'Q1 · 2N2222 (clase C)', etapa: 2 },
    { t: 'tierra', x: 268, y: 262, etapa: 2 },
    { t: 'inductor', x: 268, y: 95, rot: 90, et: 'L1', sub: '100 µH', lado: 'izq', etapa: 4 },
    { t: 'capacitor', x: 330, y: 95, rot: 90, et: 'C2', sub: '≈ 250 pF', lado: 'der', etapa: 4 },
    { t: 'transformador', x: 200, y: 60, etapa: 3 },
    { t: 'texto', x: 150, y: 16, et: 'T1 · transformador de audio 1:1', etapa: 3 },
    { t: 'bateria', x: 214, y: 135, et: 'Vcc', sub: '9 V', lado: 'der', etapa: 3 },
    { t: 'tierra', x: 214, y: 168, etapa: 3 },
    { t: 'fuente', x: 130, y: 60, et: 'Audio', sub: 'micrófono + preamp.', lado: 'izq', etapa: 3 },
    { t: 'capacitor', x: 560, y: 120, et: 'C3', sub: '1 nF', etapa: 5 },
    { t: 'antena', x: 720, y: 120, et: 'Antena', sub: 'hilo de 1–3 m', lado: 'der', etapa: 5, senal: 'am' },
    { t: 'punto', x: 268, y: 120 }, { t: 'punto', x: 268, y: 70 },
  ],
  cables: [
    { p: [[90, 275], [90, 290]] },
    { p: [[90, 225], [90, 200], [125, 200]], s: 'portadora', etapa: 1 },
    { p: [[175, 200], [230, 200]], s: 'portadora', etapa: 1 },
    { p: [[268, 230], [268, 262]], s: 'colector', etapa: 2 },
    { p: [[268, 170], [268, 120]], s: 'colector', etapa: 2 },
    { p: [[268, 120], [330, 120]], s: 'am', k: 0.6, etapa: 4 },
    { p: [[268, 70], [330, 70]], s: 'am', k: -0.6, etapa: 4 },
    { p: [[268, 70], [268, 30], [214, 30]], s: 'alimentacion', etapa: 3 },
    { p: [[214, 90], [214, 110]], s: 'alimentacion', etapa: 3 },
    { p: [[214, 160], [214, 168]] },
    { p: [[186, 30], [130, 30], [130, 35]], s: 'audio', etapa: 3 },
    { p: [[130, 85], [130, 90], [186, 90]], s: 'audio', k: -1, etapa: 3 },
    { p: [[330, 120], [535, 120]], s: 'am', etapa: 5 },
    { p: [[585, 120], [720, 120]], s: 'am', etapa: 5 },
  ],
  sondas: [
    { x: 20, y: 318, s: 'portadora', et: '1 · Portadora (oscilador)', etapa: 1 },
    { x: 300, y: 240, s: 'colector', et: '2 · Corriente de colector (pulsos)', etapa: 2, rango: 2.2 },
    { x: 20, y: 108, s: 'audio', et: '3 · Audio', etapa: 3, ancho: 140 },
    { x: 600, y: 180, s: 'am', et: '5 · Señal AM en la antena', etapa: 5, ancho: 180, rango: 2.3 },
  ],
  params: [pForma, pFa(0.25), pFp(3), { nombre: 'm', etiqueta: 'Índice de modulación m', min: 0, max: 1.4, paso: 0.05, valor: 0.7 }],
  etapas: [
    'El oscilador de cristal genera la portadora: una senoide de frecuencia muy estable (1 MHz).',
    'Q1 trabaja en clase C: sólo conduce en los picos de la portadora y entrega pulsos de corriente (alta eficiencia).',
    'El audio, a través de T1, se suma a Vcc: la tensión de colector sube y baja con la voz, y con ella el tamaño de los pulsos. Es la modulación de alto nivel.',
    'El tanque L1–C2 resuena en la portadora: convierte los pulsos en una senoide cuya amplitud sigue al audio. Ya es una señal AM.',
    'C3 lleva la señal a la antena, que la irradia: la intensidad de las ondas sigue la envolvente.',
  ],
  materiales: [
    { item: 'Q1', valor: '2N2222 o 2N3904', nota: 'Transistor NPN de RF' },
    { item: 'Oscilador', valor: 'Módulo de cristal de 1 MHz', nota: 'O un oscilador con 74HC04 y cristal' },
    { item: 'L1 / C2', valor: '100 µH / 250 pF (variable 30–365 pF)', nota: 'Resuenan en 1 MHz: C = 1/((2π·1 MHz)²·100 µH) = 253 pF' },
    { item: 'C1, C3', valor: '10 nF y 1 nF cerámicos' },
    { item: 'T1', valor: 'Transformador de audio 1:1 (600 Ω)', nota: 'O de salida de radio 8 Ω : 1 kΩ' },
    { item: 'Audio', valor: 'Micrófono electret + LM386 o salida de un celular' },
    { item: 'Vcc', valor: 'Batería de 9 V' },
    { item: 'Antena', valor: 'Hilo de 1 a 3 m' },
  ],
  notaArmado: 'Esquema didáctico simplificado. Transmitir sin licencia está regulado por la ATT: use potencia mínima, antena corta o una carga ficticia de 50 Ω, y escuche con una radio AM a pocos metros.',
  calcular: (t, _dt, p) => {
    const a = moduladora(t, p.forma, p.fa);
    const env = 1 + p.m * a, envc = Math.max(0, env);
    const port = Math.sin(DOS_PI * p.fp * t);
    return {
      portadora: port,
      audio: p.m * a,
      alimentacion: 0.4 + 0.4 * envc,
      colector: envc * 2 * Math.max(0, port) ** 4,
      am: envc * port,
    };
  },
  estadoTexto: (p) => `Señal ${FORMAS[p.forma - 1].toLowerCase()} · ` + (p.m > 1 ? `m = ${p.m.toFixed(2)}: ¡SOBREMODULACIÓN! La envolvente se corta en cero.` : `m = ${p.m.toFixed(2)}: la envolvente varía entre ${(1 - p.m).toFixed(2)} y ${(1 + p.m).toFixed(2)} veces la portadora. Portadora ${(p.fp / p.fa).toFixed(0)} veces más rápida que el audio.`),
};

export const detectorAM: Circuito = {
  id: 'detector',
  titulo: 'Detector de envolvente (radio AM)',
  descripcion: 'Un diodo, un capacitor y un resistor recuperan el audio de una señal AM. Los valores son los del ejercicio 4.7.',
  alto: 330,
  elementos: [
    { t: 'fuente', x: 90, y: 190, et: 'Señal AM', sub: 'FI 455 kHz', lado: 'izq', etapa: 1 },
    { t: 'tierra', x: 90, y: 225, etapa: 1 },
    { t: 'diodo', x: 195, y: 120, et: 'D1', sub: '1N34A (germanio)', etapa: 2 },
    { t: 'capacitor', x: 300, y: 170, rot: 90, et: 'C', sub: '2,2 nF', lado: 'izq', etapa: 3 },
    { t: 'tierra', x: 300, y: 215, etapa: 3 },
    { t: 'resistor', x: 380, y: 170, rot: 90, et: 'R', sub: '10 kΩ', lado: 'der', etapa: 3 },
    { t: 'tierra', x: 380, y: 215, etapa: 3 },
    { t: 'punto', x: 300, y: 120 }, { t: 'punto', x: 380, y: 120 },
    { t: 'capacitor', x: 475, y: 120, et: 'Cc', sub: '1 µF', etapa: 4 },
    { t: 'amplificador', x: 600, y: 120, etapa: 4 },
    { t: 'texto', x: 572, y: 160, et: 'LM386', etapa: 4 },
    { t: 'parlante', x: 700, y: 120, et: 'Parlante', sub: '8 Ω', lado: 'der', etapa: 4 },
  ],
  cables: [
    { p: [[90, 215], [90, 225]] },
    { p: [[90, 165], [90, 120], [170, 120]], s: 'idiodo', etapa: 2 },
    { p: [[220, 120], [300, 120]], s: 'idiodo', etapa: 2 },
    { p: [[300, 120], [300, 145]], s: 'icap', etapa: 3 },
    { p: [[300, 195], [300, 215]], s: 'icap', etapa: 3 },
    { p: [[300, 120], [380, 120], [380, 145]], s: 'ires', etapa: 3 },
    { p: [[380, 195], [380, 215]], s: 'ires', etapa: 3 },
    { p: [[380, 120], [450, 120]], s: 'audio', etapa: 4 },
    { p: [[500, 120], [575, 120]], s: 'audio', etapa: 4 },
    { p: [[625, 120], [678, 120]], s: 'audio', k: 2, etapa: 4 },
  ],
  sondas: [
    { x: 130, y: 245, s: 'entrada', et: '1 · Entrada AM', etapa: 1, rango: 2 },
    { x: 430, y: 240, s: 'vc', et: '3 · Tensión en C (y envolvente ideal)', etapa: 3, ancho: 180, rango: 2 },
    { x: 650, y: 200, s: 'audio', et: '4 · Audio (sin continua)', etapa: 4, rango: 1 },
  ],
  params: [
    pForma, pFa(0.25), pFp(5, 3, 10),
    { nombre: 'm', etiqueta: 'Índice de modulación m', min: 0.1, max: 0.95, paso: 0.05, valor: 0.8 },
    { nombre: 'RCn', etiqueta: 'RC (en ciclos de portadora)', min: 0.2, max: 12, paso: 0.1, valor: 1.5 },
  ],
  etapas: [
    'Llega la señal AM de la frecuencia intermedia (455 kHz).',
    'D1 conduce sólo cuando la entrada supera la tensión del capacitor: deja pasar pulsos de corriente en los picos.',
    'Los pulsos cargan C; entre picos, C se descarga lentamente por R. La tensión en C «dibuja» la envolvente, es decir, el audio.',
    'Cc bloquea la componente continua; el LM386 amplifica el audio y el parlante lo reproduce.',
  ],
  materiales: [
    { item: 'D1', valor: '1N34A o 1N60 (germanio)', nota: 'Umbral bajo (0,2–0,3 V): detecta señales débiles' },
    { item: 'C', valor: '2,2 nF', nota: 'RC = 22 µs ≤ 23,9 µs (ejercicio 4.7)' },
    { item: 'R', valor: '10 kΩ' },
    { item: 'Cc', valor: '1 µF electrolítico' },
    { item: 'Amplificador', valor: 'LM386 + parlante de 8 Ω' },
    { item: 'Entrada', valor: 'Transformador de FI 455 kHz, o bobina de ferrita + capacitor variable (radio de galena)' },
  ],
  notaArmado: 'Con una antena de hilo de 5–10 m, una bobina de ferrita sintonizada y este detector se arma una «radio de galena» que funciona sin pilas en la banda de AM.',
  calcular: (t, dt, p, e) => {
    const fc = p.fp, RC = p.RCn / fc, pasos = 10, h = dt / pasos;
    let v = e.v ?? 0, x = 0;
    const v0 = v;
    for (let k = 1; k <= pasos; k++) {
      const tk = t - dt + k * h;
      x = (1 + p.m * moduladora(tk, p.forma, p.fa)) * Math.sin(DOS_PI * fc * tk);
      v = Math.max(x, v * Math.exp(-h / RC));
    }
    e.v = v;
    const ires = v, icap = dt > 0 ? ((v - v0) / dt) * RC : 0;
    e.prom = (e.prom ?? 1) + (v - (e.prom ?? 1)) * Math.min(1, dt / 2);
    return { entrada: x, vc: v, ires, icap, idiodo: Math.max(0, ires + icap), audio: v - e.prom };
  },
  estadoTexto: (p) => {
    // criterio para un tono senoidal de frecuencia fa (para otras formas, usar la armónica más alta)
    const RC = p.RCn / p.fp, RCmax = Math.sqrt(1 - p.m * p.m) / (DOS_PI * p.fa * p.m);
    if (p.forma === 2) return 'Audio cuadrado: los saltos bruscos de la envolvente siempre producen algo de recorte diagonal en la bajada; compare RC pequeño y grande.';
    return RC > RCmax ? `RC demasiado grande (máximo ${(RCmax * p.fp).toFixed(2)} ciclos): RECORTE DIAGONAL, la salida no alcanza a bajar.`
      : p.RCn < 1 ? 'RC pequeño: C se descarga entre picos, mucho RIZADO de portadora.'
      : 'RC adecuado: la tensión en C sigue a la envolvente.';
  },
};

export const moduladorBalanceado: Circuito = {
  id: 'balanceado',
  titulo: 'Modulador balanceado y filtro: de DSB-SC a SSB',
  descripcion: 'El MC1496 multiplica el audio por la portadora y la cancela (DSB-SC); un filtro de cristal elimina una banda lateral (SSB).',
  alto: 350,
  elementos: [
    { t: 'fuente', x: 80, y: 120, et: 'Audio', sub: '300–3000 Hz', lado: 'izq', etapa: 1 },
    { t: 'tierra', x: 80, y: 150, etapa: 1 },
    { t: 'fuente', x: 80, y: 215, et: 'Portadora', sub: '455 kHz', lado: 'izq', etapa: 1 },
    { t: 'tierra', x: 80, y: 245, etapa: 1 },
    { t: 'bloque', x: 260, y: 155, ancho: 100, alto: 90, et: 'MC1496', sub: 'modulador balanceado', etapa: 2 },
    { t: 'bloque', x: 460, y: 155, ancho: 110, alto: 56, et: 'Filtro de cristal', sub: 'deja pasar la BLS', etapa: 4 },
    { t: 'amplificador', x: 600, y: 155, etapa: 5 },
    { t: 'texto', x: 560, y: 200, et: 'Amplificador lineal', etapa: 5 },
    { t: 'antena', x: 740, y: 155, et: 'Antena', lado: 'der', etapa: 5, senal: 'ssb' },
  ],
  cables: [
    { p: [[80, 145], [80, 150]] }, { p: [[80, 240], [80, 245]] },
    { p: [[80, 95], [80, 60], [240, 60], [240, 110]], s: 'audio', etapa: 1 },
    { p: [[80, 190], [80, 180], [210, 180]], s: 'port', etapa: 1 },
    { p: [[310, 155], [405, 155]], s: 'dsb', etapa: 3 },
    { p: [[515, 155], [575, 155]], s: 'ssb', etapa: 4 },
    { p: [[625, 155], [740, 155]], s: 'ssb', etapa: 5 },
  ],
  sondas: [
    { x: 20, y: 285, s: 'audio', et: '1 · Audio', etapa: 1 },
    { x: 190, y: 285, s: 'port', et: '1 · Portadora', etapa: 1 },
    { x: 360, y: 285, s: 'dsb', et: '3 · DSB-SC (sin portadora)', etapa: 3 },
    { x: 530, y: 285, s: 'ssb', et: '4 · SSB (banda superior)', etapa: 4, rango: 0.8 },
  ],
  params: [
    pForma, pFa(0.3), pFp(4, 2, 8),
    { nombre: 'Am', etiqueta: 'Amplitud del audio', min: 0.1, max: 1, paso: 0.05, valor: 1 },
    { nombre: 'S', etiqueta: 'Supresión de portadora del MC1496', min: 0, max: 60, paso: 1, valor: 40, unidad: 'dB' },
  ],
  etapas: [
    'Entran el audio y la portadora de 455 kHz.',
    'El MC1496 (celda de Gilbert) multiplica las dos señales. Como es balanceado, la portadora se cancela en la salida.',
    'Sale DSB-SC: dos bandas laterales sin portadora. Fíjese en la sonda: cada vez que el audio cambia de signo, la fase de la portadora se invierte.',
    'El filtro de cristal, muy selectivo, deja pasar sólo la banda lateral superior: SSB. Con un tono, la SSB es ¡una sola senoide!',
    'Un amplificador lineal (no clase C, porque la amplitud lleva información) entrega la SSB a la antena.',
  ],
  materiales: [
    { item: 'Modulador', valor: 'MC1496 (o NE602/SA612)', nota: 'Con potenciómetro de balance de 50 kΩ para anular la portadora' },
    { item: 'Portadora', valor: 'Oscilador de 455 kHz (resonador cerámico)' },
    { item: 'Filtro', valor: 'Filtro cerámico o de cristal de 455 kHz con ancho de 2,4–3 kHz' },
    { item: 'Amplificador', valor: 'Amplificador lineal clase A o AB' },
  ],
  notaArmado: 'Ajuste el potenciómetro de balance mirando la salida en el osciloscopio sin audio: debe quedar casi en cero (la portadora suprimida). Con un analizador de espectros se mide la supresión en dB.',
  calcular: (t, _dt, p) => {
    const fuga = 10 ** (-p.S / 20);
    const audio = p.Am * moduladora(t, p.forma, p.fa), port = Math.sin(DOS_PI * p.fp * t);
    // SSB (banda superior): cada componente a·sen(2πk·fa·t) del audio pasa a −(a/2)·cos(2π(fp + k·fa)t)
    const ssb = componentes(p.forma).reduce((s, c) => s - ((p.Am * c.a) / 2) * Math.cos(DOS_PI * (p.fp + c.k * p.fa) * t), 0);
    return { audio, port, dsb: audio * port + fuga * port, ssb: ssb + 0.5 * fuga * 0.05 * port };
  },
  estadoTexto: (p) => `Señal ${FORMAS[p.forma - 1].toLowerCase()} · portadora residual = ${(10 ** (-p.S / 20)).toFixed(4)} de la amplitud de las bandas laterales (${p.S} dB de supresión).` +
    (p.forma === 1 ? ' Con un tono, la SSB es una sola senoide.' : ' Con varias componentes, la SSB es una copia del espectro del audio trasladada arriba de la portadora.'),
};

export const superheterodino: Circuito = {
  id: 'superhet',
  titulo: 'Receptor superheterodino',
  descripcion: 'Llegan dos emisoras. El oscilador local, sintonizado junto con el filtro de RF, lleva la elegida a la frecuencia intermedia fija, donde se filtra y se detecta.',
  alto: 380,
  elementos: [
    { t: 'antena', x: 60, y: 170, et: 'Antena', lado: 'der', etapa: 1 },
    { t: 'amplificador', x: 140, y: 210, etapa: 1 },
    { t: 'texto', x: 148, y: 252, et: 'Amp. RF', etapa: 1 },
    { t: 'multiplicador', x: 230, y: 210, etapa: 3 },
    { t: 'texto', x: 200, y: 180, et: 'Mezclador', etapa: 3 },
    { t: 'fuente', x: 230, y: 300, et: 'Oscilador local', sub: 'f_OL = f_RF + FI', lado: 'der', etapa: 2 },
    { t: 'tierra', x: 230, y: 330, etapa: 2 },
    { t: 'bloque', x: 340, y: 210, ancho: 100, alto: 50, et: 'Filtro FI', sub: '455 kHz', etapa: 4 },
    { t: 'amplificador', x: 440, y: 210, etapa: 4 },
    { t: 'texto', x: 418, y: 252, et: 'Amp. FI', etapa: 4 },
    { t: 'bloque', x: 545, y: 210, ancho: 80, alto: 50, et: 'Detector', sub: 'envolvente', etapa: 5 },
    { t: 'amplificador', x: 640, y: 210, etapa: 5 },
    { t: 'parlante', x: 720, y: 210, et: 'Parlante', lado: 'der', etapa: 5 },
    { t: 'texto', x: 90, y: 345, et: 'sintonía en tándem', etapa: 2 },
  ],
  cables: [
    { p: [[60, 170], [60, 210], [115, 210]], s: 'rf', etapa: 1 },
    { p: [[165, 210], [212, 210]], s: 'rf', etapa: 1 },
    { p: [[230, 275], [230, 228]], s: 'ol', etapa: 2 },
    { p: [[230, 325], [230, 330]] },
    { p: [[140, 232], [140, 300], [214, 300]], guiones: true, etapa: 2 },
    { p: [[248, 210], [290, 210]], s: 'mez', etapa: 3 },
    { p: [[390, 210], [415, 210]], s: 'fi', etapa: 4 },
    { p: [[465, 210], [505, 210]], s: 'fi', etapa: 4 },
    { p: [[585, 210], [615, 210]], s: 'audio', etapa: 5 },
    { p: [[665, 210], [698, 210]], s: 'audio', etapa: 5 },
  ],
  sondas: [
    { x: 20, y: 40, s: 'rf', et: '1 · RF: dos emisoras', etapa: 1, rango: 1.8 },
    { x: 195, y: 40, s: 'ol', et: '2 · Oscilador local', etapa: 2 },
    { x: 370, y: 40, s: 'mez', et: '3 · Salida del mezclador', etapa: 3, rango: 1.5 },
    { x: 545, y: 40, s: 'fi', et: '4 · FI: sólo la emisora elegida', etapa: 4, rango: 0.9 },
    { x: 720, y: 40, s: 'audio', et: '5 · Audio', etapa: 5, rango: 0.8, ancho: 160 },
  ],
  params: [
    { nombre: 'est', etiqueta: 'Emisora sintonizada', min: 1, max: 2, paso: 1, valor: 1, opciones: ['Emisora 1', 'Emisora 2'] },
    { ...pForma, etiqueta: 'Audio de la emisora 1' },
    { nombre: 'm', etiqueta: 'Índice de modulación de las emisoras', min: 0.1, max: 1, paso: 0.05, valor: 0.6 },
    { nombre: 'FI', etiqueta: 'Frecuencia intermedia', min: 1, max: 3, paso: 0.5, valor: 2, unidad: 'Hz (cámara lenta)' },
  ],
  etapas: [
    'La antena capta muchas emisoras a la vez (aquí, dos). El amplificador de RF, sintonizado, refuerza la zona de la deseada y atenúa la imagen.',
    'El oscilador local se sintoniza junto con la RF (capacitores en tándem) siempre una FI por encima de la emisora elegida.',
    'El mezclador multiplica: aparecen la diferencia (FI) y la suma de frecuencias de cada emisora.',
    'El filtro de FI, fijo y muy selectivo, deja pasar sólo la diferencia de la emisora elegida, y el amplificador de FI le da casi toda la ganancia.',
    'El detector de envolvente recupera el audio, que se amplifica y llega al parlante. Cambie la emisora y vea cómo cambia el audio.',
  ],
  materiales: [
    { item: 'Opción integrada', valor: 'Kit de radio AM superheterodina (transformadores de FI de 455 kHz, capacitor variable doble)' },
    { item: 'Mezclador + OL', valor: 'NE602/SA612 (contiene ambos)' },
    { item: 'Filtro FI', valor: 'Filtro cerámico de 455 kHz (ancho de 6–10 kHz)' },
    { item: 'Detector + audio', valor: 'Diodo 1N34A + LM386 + parlante' },
  ],
  calcular: (t, _dt, p) => {
    const a1 = moduladora(t, p.forma, 0.2), a2 = tri(DOS_PI * 0.35 * t);
    const e1 = 0.55 * (1 + p.m * a1), e2 = 0.55 * (1 + p.m * a2);
    const rf = e1 * Math.sin(DOS_PI * 5 * t) + e2 * Math.sin(DOS_PI * 6.5 * t);
    const fsel = p.est === 2 ? 6.5 : 5, ol = Math.sin(DOS_PI * (fsel + p.FI) * t);
    const esel = p.est === 2 ? e2 : e1;
    return { rf, ol, mez: rf * ol, fi: 0.5 * esel * Math.cos(DOS_PI * p.FI * t), audio: 0.5 * (esel - 0.55) * 2 };
  },
  estadoTexto: (p) => `Sintonizada la emisora ${p.est} (f_RF = ${p.est === 2 ? 6.5 : 5} en cámara lenta): el oscilador local se mueve a f_RF + FI = ${(p.est === 2 ? 6.5 : 5) + p.FI}, y sólo esa emisora cae en la FI (${p.FI}). La imagen estaría en f_RF + 2·FI = ${(p.est === 2 ? 6.5 : 5) + 2 * p.FI}.`,
};

export const circuitosAM = [transmisorAM, detectorAM, moduladorBalanceado, superheterodino];
