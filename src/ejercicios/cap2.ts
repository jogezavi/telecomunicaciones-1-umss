// Ejercicios resueltos del Capítulo 2 con datos editables.
import { sincn } from '../labs/herramientas';
import { type Calculo, n, sci } from './cap1';

const deg = 180 / Math.PI;
const dBm = (W: number) => 10 * Math.log10(W / 1e-3);

/** Ancho de banda de un pulso que contiene la fracción «frac» de la energía (mismo método que el .m). */
export function anchoEnergia(tau: number, frac: number) {
  const Nf = 200001, df = 50 / tau / (Nf - 1);
  let acc = 0, prev = tau * tau;
  for (let i = 1; i < Nf; i++) {
    const f = i * df, s = (tau * sincn(f * tau)) ** 2;
    acc += ((prev + s) / 2) * df; prev = s;
    if ((2 * acc) / tau >= frac) return f;
  }
  return NaN;
}

export const ejerciciosCap2: Record<string, Calculo> = {
  '2.1': {
    datos: [
      { nombre: 'A', etiqueta: '(a) Amplitud del pulso', min: 0.01, max: 1000, paso: 0.01, valor: 5, unidad: 'V' },
      { nombre: 'T', etiqueta: '(a) Duración del pulso', min: 0.001, max: 10000, paso: 0.001, valor: 2, unidad: 'ms' },
      { nombre: 'Vp', etiqueta: '(b) Amplitud de la senoide', min: 0.01, max: 1000, paso: 0.01, valor: 5, unidad: 'V' },
    ],
    resolver: ({ A, T, Vp }) => [
      `**(a)** $E = \\displaystyle\\int |x(t)|^2 dt = A^2 T = (${n(A)})^2(${n(T, 3)}\\times10^{-3}) = ${sci(A * A * T * 1e-3, 4)}\\ \\text{J}$; $\\ P = \\lim E/T_0 = 0$ → **señal de energía**`,
      `**(b)** $P = \\dfrac{V_p^2}{2R} = \\dfrac{${n(Vp)}^2}{2(1)} = ${n((Vp * Vp) / 2, 3)}\\ \\text{W}$; $\\ E = \\infty$ → **señal de potencia**`,
    ],
  },
  '2.2': {
    datos: [
      { nombre: 'V0', etiqueta: 'Componente continua', min: -100, max: 100, paso: 0.1, valor: 2, unidad: 'V' },
      { nombre: 'A1', etiqueta: 'Amplitud del tono de 1 kHz', min: 0, max: 100, paso: 0.1, valor: 3, unidad: 'V' },
      { nombre: 'A2', etiqueta: 'Amplitud del tono de 3 kHz', min: 0, max: 100, paso: 0.1, valor: 4, unidad: 'V' },
      { nombre: 'R', etiqueta: 'Carga', min: 1, max: 1000, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    resolver: ({ V0, A1, A2, R }) => {
      const Vr2 = V0 * V0 + (A1 * A1) / 2 + (A2 * A2) / 2, Vr = Math.sqrt(Vr2), P = Vr2 / R;
      // pico: en t = 0 los cosenos valen 1 (o −1 en t = T/2 para el de 1 kHz y 3 kHz juntos)
      const Vp = Math.max(Math.abs(V0 + A1 + A2), Math.abs(V0 - A1 - A2));
      return [
        `**1. Valor eficaz (se suman las potencias):** $V_{rms} = \\sqrt{${n(V0, 1)}^2 + \\dfrac{${n(A1, 1)}^2}{2} + \\dfrac{${n(A2, 1)}^2}{2}} = \\sqrt{${n(Vr2, 3)}} = ${n(Vr, 4)}\\ \\text{V}$`,
        `**2. Potencia:** $P = \\dfrac{${n(Vr2, 3)}}{${n(R, 0)}} = ${n(P, 4)}\\ \\text{W} = ${n(dBm(P))}\\ \\text{dBm}$`,
        `**3. Valor pico:** $V_{pico} = |${n(V0, 1)}| + ${n(A1, 1)} + ${n(A2, 1)}$ en el peor caso $= ${n(Vp, 2)}\\ \\text{V}$`,
        `**4. PAPR:** $\\dfrac{V_{pico}^2}{V_{rms}^2} = \\dfrac{${n(Vp * Vp, 2)}}{${n(Vr2, 3)}} = ${n((Vp * Vp) / Vr2, 3)} = ${n(10 * Math.log10((Vp * Vp) / Vr2))}\\ \\text{dB}$`,
      ];
    },
  },
  '2.3': {
    datos: [
      { nombre: 'fmax', etiqueta: 'Frecuencia máxima del audio', min: 0.1, max: 20, paso: 0.1, valor: 5, unidad: 'kHz' },
      { nombre: 'finf', etiqueta: 'Inicio de la banda', min: 1, max: 100000, paso: 1, valor: 535, unidad: 'kHz' },
      { nombre: 'fsup', etiqueta: 'Fin de la banda', min: 2, max: 100000, paso: 1, valor: 1705, unidad: 'kHz' },
    ],
    resolver: ({ fmax, finf, fsup }) => {
      if (fsup <= finf) throw new Error('El fin de la banda debe ser mayor que el inicio.');
      const B = 2 * fmax, N = Math.floor((fsup - finf) / B + 1e-9);
      return [
        `**1.** Una emisora AM ocupa $B = 2 f_{max} = 2(${n(fmax, 1)}) = ${n(B, 1)}\\ \\text{kHz}$`,
        `**2.** Canales: $\\left\\lfloor\\dfrac{${n(fsup, 0)} - ${n(finf, 0)}}{${n(B, 1)}}\\right\\rfloor = \\lfloor ${n((fsup - finf) / B, 2)} \\rfloor = ${N}$ emisoras`,
      ];
    },
  },
  '2.4': {
    datos: [{ nombre: 'tau', etiqueta: 'Ancho del pulso τ', min: 0.001, max: 1000, paso: 0.001, valor: 1, unidad: 'µs' }],
    resolver: ({ tau }) => {
      const T = tau * 1e-6, B90 = anchoEnergia(T, 0.9), B99 = anchoEnergia(T, 0.99);
      return [
        `**Nulo a nulo (unilateral):** $B_{nulo} = 1/\\tau = ${n(1 / tau, 4)}\\ \\text{MHz}$ (contiene el 90,28 % de la energía)`,
        `**90 % de la energía:** $B_{90} = ${n(B90 / 1e6, 4)}\\ \\text{MHz} = ${n(B90 * T, 3)}/\\tau$`,
        `**99 % de la energía:** $B_{99} = ${n(B99 / 1e6, 4)}\\ \\text{MHz} = ${n(B99 * T, 3)}/\\tau$`,
        `El 99 % exige unas **${n(B99 * T, 1)} veces** el ancho hasta el primer nulo: los lóbulos laterales del sinc decaen muy lento.`,
      ];
    },
  },
  '2.5': {
    datos: [
      { nombre: 'V', etiqueta: 'Amplitud de la cuadrada ±V', min: 0.01, max: 100, paso: 0.01, valor: 1, unidad: 'V' },
      { nombre: 'f0', etiqueta: 'Frecuencia de la cuadrada', min: 0.001, max: 1e5, paso: 0.001, valor: 1, unidad: 'kHz' },
      { nombre: 'fc', etiqueta: 'Frecuencia de corte del RC', min: 0.001, max: 1e5, paso: 0.001, valor: 1, unidad: 'kHz' },
    ],
    resolver: ({ V, f0, fc }) => [1, 3, 5].map((k) => {
      const b = (4 * V) / (k * Math.PI), r = (k * f0) / fc, H = 1 / Math.hypot(1, r), ph = -Math.atan(r) * deg;
      return `**n = ${k}** ($${n(k * f0, 3)}$ kHz): $b_${k} = ${n(b, 4)}$ V, $|H| = \\dfrac{1}{\\sqrt{1 + ${n(r, 3)}^2}} = ${n(H, 4)}$, salida $= ${n(b * H, 4)}$ V, fase $= ${n(ph)}^\\circ$`;
    }).concat(['Como cada armónico se atenúa y se retrasa distinto, la forma de onda cambia: **distorsión lineal** (de amplitud y de fase).']),
  },
  '2.6': {
    datos: [
      { nombre: 'V1', etiqueta: 'Fundamental', min: 0.001, max: 1000, paso: 0.001, valor: 10, unidad: 'V' },
      { nombre: 'V2', etiqueta: '2.ª armónica', min: 0, max: 1000, paso: 0.001, valor: 0.5, unidad: 'V' },
      { nombre: 'V3', etiqueta: '3.ª armónica', min: 0, max: 1000, paso: 0.001, valor: 0.2, unidad: 'V' },
      { nombre: 'V4', etiqueta: '4.ª armónica', min: 0, max: 1000, paso: 0.001, valor: 0, unidad: 'V' },
    ],
    resolver: ({ V1, V2, V3, V4 }) => {
      const r = Math.sqrt(V2 * V2 + V3 * V3 + V4 * V4) / V1;
      return [
        `$\\text{THD} = \\dfrac{\\sqrt{${n(V2, 3)}^2 + ${n(V3, 3)}^2 + ${n(V4, 3)}^2}}{${n(V1, 3)}} = ${n(100 * r, 3)}\\ \\%$`,
        r > 0 ? `En dB: $20\\log_{10}(${n(r, 5)}) = ${n(20 * Math.log10(r))}\\ \\text{dB}$` : 'Sin armónicos: amplificador perfectamente lineal.',
      ];
    },
  },
  '2.7': {
    datos: [
      { nombre: 'f1', etiqueta: 'Tono f₁', min: 0.001, max: 1e5, paso: 0.001, valor: 100, unidad: 'MHz' },
      { nombre: 'f2', etiqueta: 'Tono f₂', min: 0.001, max: 1e5, paso: 0.001, valor: 100.2, unidad: 'MHz' },
      { nombre: 'a1', etiqueta: 'Ganancia lineal a₁', min: 0.001, max: 1000, paso: 0.001, valor: 10 },
      { nombre: 'a2', etiqueta: 'Coeficiente a₂', min: -1000, max: 1000, paso: 0.001, valor: 1 },
      { nombre: 'a3', etiqueta: 'Coeficiente a₃', min: -1000, max: 1000, paso: 0.001, valor: -5 },
      { nombre: 'A', etiqueta: 'Amplitud de cada tono', min: 0.0001, max: 10, paso: 0.0001, valor: 0.1, unidad: 'V' },
    ],
    resolver: ({ f1, f2, a1, a2, a3, A }) => {
      const fund = a1 * A + (9 / 4) * a3 * A ** 3, im3 = (3 / 4) * Math.abs(a3) * A ** 3, im2 = Math.abs(a2) * A * A, h2 = (Math.abs(a2) * A * A) / 2;
      const db = (v: number) => (v > 0 ? n(20 * Math.log10(v / Math.abs(fund))) : '-\\infty');
      return [
        `**Frecuencias:** 3.er orden $2f_1 - f_2 = ${n(2 * f1 - f2, 3)}$ y $2f_2 - f_1 = ${n(2 * f2 - f1, 3)}$ MHz (dentro de la banda); 2.º orden $f_2 - f_1 = ${n(Math.abs(f2 - f1), 3)}$ y $f_1 + f_2 = ${n(f1 + f2, 3)}$ MHz; armónicos $2f_1 = ${n(2 * f1, 3)}$ MHz`,
        `**Fundamental:** $a_1A + \\tfrac94 a_3A^3 = ${n(a1 * A, 5)} ${a3 < 0 ? '-' : '+'} ${n(Math.abs((9 / 4) * a3 * A ** 3), 5)} = ${n(fund, 5)}\\ \\text{V}$`,
        `**IM3:** $\\tfrac34|a_3|A^3 = ${n(im3, 5)}\\ \\text{V}$ → $${db(im3)}\\ \\text{dBc}$`,
        `**IM2** ($f_2 - f_1$): $|a_2|A^2 = ${n(im2, 5)}\\ \\text{V}$ → $${db(im2)}\\ \\text{dBc}$; $\\ $ **2.ª armónica:** $\\tfrac12|a_2|A^2 = ${n(h2, 5)}\\ \\text{V}$ → $${db(h2)}\\ \\text{dBc}$`,
      ];
    },
  },
  '2.8': {
    datos: [
      { nombre: 'fRF', etiqueta: 'Emisora deseada f_RF', min: 0.001, max: 1e6, paso: 0.001, valor: 1000, unidad: 'kHz' },
      { nombre: 'FI', etiqueta: 'Frecuencia intermedia FI', min: 0.001, max: 1e6, paso: 0.001, valor: 455, unidad: 'kHz' },
    ],
    resolver: ({ fRF, FI }) => [
      `**1. Oscilador local (por encima):** $f_{OL} = f_{RF} + FI = ${n(fRF, 1)} + ${n(FI, 1)} = ${n(fRF + FI, 1)}\\ \\text{kHz}$`,
      `**2. Mezcla:** $f_{OL} - f_{RF} = ${n(FI, 1)}$ kHz (FI) y $f_{OL} + f_{RF} = ${n(2 * fRF + FI, 1)}$ kHz (se filtra)`,
      `**3. Frecuencia imagen:** $f_{im} = f_{RF} + 2\\,FI = ${n(fRF + 2 * FI, 1)}\\ \\text{kHz}$, porque también $${n(fRF + 2 * FI, 1)} - ${n(fRF + FI, 1)} = ${n(FI, 1)}$ kHz`,
    ],
  },
  '2.9': {
    datos: [
      { nombre: 'B', etiqueta: 'Ancho de banda', min: 0.001, max: 1e6, paso: 0.001, valor: 4, unidad: 'kHz' },
      { nombre: 'M', etiqueta: 'Niveles M', min: 2, max: 65536, paso: 1, valor: 16 },
    ],
    resolver: ({ B, M }) => [
      `**Nyquist:** $R_s = 2B = 2(${n(B, 3)}) = ${n(2 * B, 3)}\\ \\text{kbaud}$`,
      `**Hartley:** $C = 2B\\log_2 M = ${n(2 * B, 3)}\\times\\log_2 ${M} = ${n(2 * B, 3)}\\times${n(Math.log2(M), 3)} = ${n(2 * B * Math.log2(M), 3)}\\ \\text{kb/s}$`,
    ],
  },
  '2.10': {
    datos: [
      { nombre: 'B', etiqueta: 'Ancho de banda', min: 0.001, max: 1e6, paso: 0.001, valor: 3.1, unidad: 'kHz' },
      { nombre: 'SNR', etiqueta: 'Relación S/N', min: -20, max: 100, paso: 0.1, valor: 30, unidad: 'dB' },
      { nombre: 'Rb', etiqueta: 'Velocidad deseada', min: 0.001, max: 1e7, paso: 0.001, valor: 56, unidad: 'kb/s' },
    ],
    resolver: ({ B, SNR, Rb }) => {
      const s = 10 ** (SNR / 10), C = B * Math.log2(1 + s), req = 2 ** (Rb / B) - 1;
      return [
        `**1.** $S/N = 10^{${n(SNR, 1)}/10} = ${sci(s, 4)}$`,
        `**2.** $C = B\\log_2(1 + S/N) = ${n(B, 3)}\\ \\text{kHz}\\times\\log_2(${sci(1 + s, 4)}) = ${n(C, 3)}\\ \\text{kb/s}$`,
        `**3.** Para $${n(Rb, 3)}$ kb/s: $S/N = 2^{${n(Rb, 3)}/${n(B, 3)}} - 1 = ${sci(req, 4)} = ${n(10 * Math.log10(req))}\\ \\text{dB}$`,
      ];
    },
  },
};
