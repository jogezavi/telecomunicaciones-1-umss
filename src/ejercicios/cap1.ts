// Ejercicios resueltos del Capítulo 1 con datos editables.
// Cada ejercicio recalcula su solución paso a paso. Con los datos por defecto
// debe dar lo mismo que la solución escrita (verificada en MATLAB).
import type { Param } from '../labs/herramientas';
import { sincn } from '../labs/herramientas';

export type Calculo = { datos: Param[]; resolver: (p: Record<string, any>) => string[] };

/** Número en formato español y seguro para LaTeX (coma decimal como {,}). */
export const n = (v: number, d = 2) => {
  if (!Number.isFinite(v)) return v > 0 ? '\\infty' : v < 0 ? '-\\infty' : '\\text{indef.}';
  return v.toLocaleString('es', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: false }).replace(',', '{,}');
};
/** Notación científica en LaTeX: 8\times10^{-8} */
export const sci = (v: number, d = 3) => {
  if (v === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e;
  return e === 0 ? n(v, d) : `${n(m, d)}\\times10^{${e}}`;
};
/** erfc (aproximación de Numerical Recipes, error < 1,2·10⁻⁷) */
export const erfc = (x: number) => {
  const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
    t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
};
const deg = 180 / Math.PI;
const sgn = (v: number) => (v < 0 ? '-' : '+');
const lista = (s: string) => String(s).trim().split(/[\s,;]+/).filter(Boolean).map(Number);

export const ejerciciosCap1: Record<string, Calculo> = {
  '1.1': {
    datos: [
      { nombre: 'Pin', etiqueta: 'Potencia de entrada', min: 0.001, max: 1000, paso: 0.001, valor: 2, unidad: 'mW' },
      { nombre: 'G1', etiqueta: 'Ganancia del preamplificador', min: -30, max: 60, paso: 0.5, valor: 20, unidad: 'dB' },
      { nombre: 'L', etiqueta: 'Pérdida del cable', min: 0, max: 60, paso: 0.5, valor: 6, unidad: 'dB' },
      { nombre: 'G2', etiqueta: 'Ganancia del amplificador', min: -30, max: 60, paso: 0.5, valor: 10, unidad: 'dB' },
    ],
    resolver: ({ Pin, G1, L, G2 }) => {
      const PdBm = 10 * Math.log10(Pin), GT = G1 - L + G2, Ps = PdBm + GT, PmW = 10 ** (Ps / 10);
      return [
        `**1. Entrada en dBm:** $P_{ent} = 10\\log_{10}\\dfrac{${n(Pin, 3)}\\ \\text{mW}}{1\\ \\text{mW}} = ${n(PdBm)}\\ \\text{dBm}$`,
        `**2. Ganancia total:** $G_T = ${n(G1, 1)} - ${n(L, 1)} + ${n(G2, 1)} = ${n(GT, 1)}\\ \\text{dB}$`,
        `**3. Salida:** $P_{sal} = ${n(PdBm)} + ${n(GT, 1)} = ${n(Ps)}\\ \\text{dBm}$`,
        `**4. En mW:** $P_{sal} = 10^{${n(Ps)}/10} = ${n(PmW, PmW < 1 ? 4 : 1)}\\ \\text{mW}$`,
      ];
    },
  },
  '1.2': {
    datos: [
      { nombre: 'A1', etiqueta: 'Amplitud de v₁', min: 0, max: 100, paso: 0.1, valor: 10, unidad: 'V' },
      { nombre: 'f1', etiqueta: 'Fase de v₁', min: -180, max: 180, paso: 1, valor: 30, unidad: '°' },
      { nombre: 'A2', etiqueta: 'Amplitud de v₂', min: 0, max: 100, paso: 0.1, valor: 5, unidad: 'V' },
      { nombre: 'f2', etiqueta: 'Fase de v₂', min: -180, max: 180, paso: 1, valor: -60, unidad: '°' },
    ],
    resolver: ({ A1, f1, A2, f2 }) => {
      const a1 = A1 * Math.cos(f1 / deg), b1 = A1 * Math.sin(f1 / deg), a2 = A2 * Math.cos(f2 / deg), b2 = A2 * Math.sin(f2 / deg);
      const a = a1 + a2, b = b1 + b2, M = Math.hypot(a, b), th = Math.atan2(b, a) * deg;
      return [
        `**1. Rectangular:** $\\mathbf{V}_1 = ${n(A1, 1)}\\angle ${n(f1, 0)}^\\circ = ${n(a1, 3)} ${sgn(b1)} j${n(Math.abs(b1), 3)}$, $\\ \\mathbf{V}_2 = ${n(A2, 1)}\\angle ${n(f2, 0)}^\\circ = ${n(a2, 3)} ${sgn(b2)} j${n(Math.abs(b2), 3)}$`,
        `**2. Suma:** $\\mathbf{V}_T = ${n(a, 3)} ${sgn(b)} j${n(Math.abs(b), 3)}\\ \\text{V}$`,
        `**3. Polar:** $|\\mathbf{V}_T| = \\sqrt{${n(a, 3)}^2 + ${n(b, 3)}^2} = ${n(M, 3)}\\ \\text{V}$, $\\ \\theta = ${n(th)}^\\circ$`,
        `**Resultado:** $v_T(t) = ${n(M)}\\cos(\\omega t ${th < 0 ? '-' : '+'} ${n(Math.abs(th))}^\\circ)\\ \\text{V}$`,
      ];
    },
  },
  '1.3': {
    datos: [
      { nombre: 'Ac', etiqueta: 'Amplitud de la portadora', min: 0.1, max: 100, paso: 0.1, valor: 4, unidad: 'V' },
      { nombre: 'fc', etiqueta: 'Frecuencia de la portadora', min: 1, max: 100000, paso: 1, valor: 1000, unidad: 'kHz' },
      { nombre: 'Am', etiqueta: 'Amplitud del tono', min: 0.1, max: 100, paso: 0.1, valor: 2, unidad: 'V' },
      { nombre: 'fm', etiqueta: 'Frecuencia del tono', min: 0.01, max: 100000, paso: 0.01, valor: 10, unidad: 'kHz' },
    ],
    resolver: ({ Ac, fc, Am, fm }) => [
      `**1. Producto:** $v(t) = ${n(Ac * Am, 1)}\\cos(2\\pi\\,${n(fc, 2)}\\,\\text{kHz}\\,t)\\cos(2\\pi\\,${n(fm, 2)}\\,\\text{kHz}\\,t)$`,
      `**2. Identidad** $\\cos A\\cos B = \\tfrac12[\\cos(A-B) + \\cos(A+B)]$: amplitud de cada término $= \\dfrac{${n(Ac, 1)}\\times${n(Am, 1)}}{2} = ${n((Ac * Am) / 2)}\\ \\text{V}$`,
      `**Resultado:** componentes en $|f_c - f_m| = ${n(Math.abs(fc - fm), 2)}\\ \\text{kHz}$ y $f_c + f_m = ${n(fc + fm, 2)}\\ \\text{kHz}$, de $${n((Ac * Am) / 2)}\\ \\text{V}$ cada una.`,
    ],
  },
  '1.4': {
    datos: [
      { nombre: 'I', etiqueta: 'Componente en fase I', min: -10, max: 10, paso: 0.1, valor: 3, unidad: 'V' },
      { nombre: 'Q', etiqueta: 'Componente en cuadratura Q', min: -10, max: 10, paso: 0.1, valor: 4, unidad: 'V' },
    ],
    resolver: ({ I, Q }) => {
      const A = Math.hypot(I, Q), th = Math.atan2(Q, I) * deg;
      return [
        `**1. Complejo:** $z = ${n(I, 1)} ${sgn(Q)} j${n(Math.abs(Q), 1)}\\ \\text{V}$`,
        `**2. Polar:** $|z| = \\sqrt{${n(I, 1)}^2 + ${n(Q, 1)}^2} = ${n(A, 3)}\\ \\text{V}$, $\\ \\theta = \\operatorname{atan2}(${n(Q, 1)}, ${n(I, 1)}) = ${n(th)}^\\circ$`,
        `**Resultado:** $s(t) = ${n(A, 3)}\\cos(\\omega t ${th < 0 ? '-' : '+'} ${n(Math.abs(th))}^\\circ)\\ \\text{V}$`,
      ];
    },
  },
  '1.5': {
    datos: [
      { nombre: 'RL', etiqueta: 'Resistencia de la antena R', min: 0.1, max: 500, paso: 0.1, valor: 50, unidad: 'Ω' },
      { nombre: 'XL', etiqueta: 'Reactancia de la antena X', min: -500, max: 500, paso: 0.1, valor: 25, unidad: 'Ω' },
      { nombre: 'Z0', etiqueta: 'Impedancia de la línea Z₀', min: 1, max: 600, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    resolver: ({ RL, XL, Z0 }) => {
      const nr = RL - Z0, ni = XL, dr = RL + Z0, di = XL;
      const den = dr * dr + di * di, gr = (nr * dr + ni * di) / den, gi = (ni * dr - nr * di) / den;
      const G = Math.hypot(gr, gi), ang = Math.atan2(gi, gr) * deg, vswr = (1 + G) / (1 - G);
      return [
        `**1.** $\\Gamma = \\dfrac{(${n(RL, 1)} ${sgn(XL)} j${n(Math.abs(XL), 1)}) - ${n(Z0, 0)}}{(${n(RL, 1)} ${sgn(XL)} j${n(Math.abs(XL), 1)}) + ${n(Z0, 0)}} = ${n(G, 4)}\\angle ${n(ang)}^\\circ$`,
        `**2. ROE:** $\\text{VSWR} = \\dfrac{1 + ${n(G, 4)}}{1 - ${n(G, 4)}} = ${G < 1 ? n(vswr, 3) : '\\infty'}$`,
        `**3. Pérdida de retorno:** $RL = -20\\log_{10}${n(G, 4)} = ${G > 0 ? n(-20 * Math.log10(G)) : '\\infty'}\\ \\text{dB}$`,
        `**4. Potencia reflejada:** $|\\Gamma|^2 = ${n(100 * G * G)}\\ \\%$ ${G < 1e-9 ? '(acoplamiento perfecto)' : ''}`,
      ];
    },
  },
  '1.6': {
    datos: [
      { nombre: 'Vi', etiqueta: 'Amplitud de entrada', min: 0.1, max: 100, paso: 0.1, valor: 2, unidad: 'V' },
      { nombre: 'r', etiqueta: 'Relación f / fc', min: 0.01, max: 100, paso: 0.01, valor: 1 },
    ],
    resolver: ({ Vi, r }) => {
      const H = 1 / Math.hypot(1, r), ph = -Math.atan(r) * deg;
      return [
        `**1.** $H = \\dfrac{1}{1 + j${n(r)}} = ${n(H, 4)}\\angle ${n(ph)}^\\circ$, $\\ $ en dB: $20\\log_{10}${n(H, 4)} = ${n(20 * Math.log10(H))}\\ \\text{dB}$`,
        `**2. Salida:** $\\mathbf{V}_o = ${n(H, 4)}\\angle ${n(ph)}^\\circ \\times ${n(Vi, 1)}\\angle 0^\\circ = ${n(H * Vi, 3)}\\angle ${n(ph)}^\\circ\\ \\text{V}$`,
      ];
    },
  },
  '1.7': {
    datos: [
      { nombre: 'V', etiqueta: 'Amplitud ±V', min: 0.1, max: 100, paso: 0.1, valor: 5, unidad: 'V' },
      { nombre: 'f0', etiqueta: 'Frecuencia', min: 0.01, max: 10000, paso: 0.01, valor: 1, unidad: 'kHz' },
      { nombre: 'R', etiqueta: 'Carga', min: 1, max: 1000, paso: 1, valor: 1, unidad: 'Ω' },
    ],
    resolver: ({ V, f0, R }) => {
      const b = [1, 3, 5].map((k) => (4 * V) / (k * Math.PI)), PT = (V * V) / R, P1 = (b[0] * b[0]) / 2 / R;
      return [
        `**(a)** $b_1 = \\dfrac{4(${n(V, 1)})}{\\pi} = ${n(b[0], 3)}\\ \\text{V}$ en $${n(f0, 2)}$ kHz; $\\ b_3 = ${n(b[1], 3)}\\ \\text{V}$ en $${n(3 * f0, 2)}$ kHz; $\\ b_5 = ${n(b[2], 3)}\\ \\text{V}$ en $${n(5 * f0, 2)}$ kHz`,
        `**(b)** $P_T = \\dfrac{${n(V, 1)}^2}{${n(R, 0)}} = ${n(PT, 3)}\\ \\text{W}$, $\\ P_1 = \\dfrac{${n(b[0], 3)}^2}{2(${n(R, 0)})} = ${n(P1, 3)}\\ \\text{W}$`,
        `$\\dfrac{P_1}{P_T} = ${n((100 * P1) / PT)}\\ \\%$ (siempre $8/\\pi^2$: no depende de V, f ni R)`,
      ];
    },
  },
  '1.8': {
    datos: [
      { nombre: 'A', etiqueta: 'Amplitud', min: 0.1, max: 100, paso: 0.1, valor: 1, unidad: 'V' },
      { nombre: 'tau', etiqueta: 'Ancho τ', min: 0.001, max: 100, paso: 0.001, valor: 0.1, unidad: 'ms' },
      { nombre: 'T', etiqueta: 'Periodo T', min: 0.002, max: 1000, paso: 0.001, valor: 0.5, unidad: 'ms' },
    ],
    resolver: ({ A, tau, T }) => {
      if (tau >= T) throw new Error('El ancho τ debe ser menor que el periodo T.');
      const d = tau / T, f0 = 1 / T, nulo = 1 / tau, k = Math.ceil(T / tau - 1e-9) - 1;
      const filas = Array.from({ length: Math.min(6, Math.max(k + 1, 3)) }, (_, i) => i + 1)
        .map((m) => `$n=${m}$: $${n(m * f0, 3)}$ kHz → $${n(2 * A * d * Math.abs(sincn(m * d)), 4)}$ V`).join('; ');
      return [
        `**1.** $d = \\dfrac{${n(tau, 3)}}{${n(T, 3)}} = ${n(d, 4)}$; $\\ f_0 = \\dfrac{1}{T} = ${n(f0, 3)}\\ \\text{kHz}$`,
        `**2. DC:** $C_0 = A\\,d = ${n(A * d, 4)}\\ \\text{V}$`,
        `**3. Primer nulo:** $1/\\tau = ${n(nulo, 3)}\\ \\text{kHz}$; armónicos antes del nulo: **${k}**`,
        `**4. Fundamental:** $A_1 = 2(${n(A, 1)})(${n(d, 4)})\\,|\\mathrm{sinc}(${n(d, 4)})| = ${n(2 * A * d * Math.abs(sincn(d)), 4)}\\ \\text{V}$`,
        `**Tabla:** ${filas}`,
      ];
    },
  },
  '1.9': {
    datos: [
      { nombre: 'Pc', etiqueta: 'Línea de portadora', min: -100, max: 60, paso: 0.01, valor: 10, unidad: 'dBm' },
      { nombre: 'Pbl', etiqueta: 'Cada banda lateral', min: -100, max: 60, paso: 0.01, valor: -2.04, unidad: 'dBm' },
      { nombre: 'fc', etiqueta: 'Frecuencia de portadora', min: 1, max: 100000, paso: 1, valor: 1000, unidad: 'kHz' },
      { nombre: 'fm', etiqueta: 'Separación de las bandas laterales', min: 0.01, max: 1000, paso: 0.01, valor: 5, unidad: 'kHz' },
      { nombre: 'R', etiqueta: 'Impedancia del sistema', min: 1, max: 600, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    resolver: ({ Pc, Pbl, fc, fm, R }) => {
      const pc = 10 ** (Pc / 10), pb = 10 ** (Pbl / 10), PT = pc + 2 * pb;
      const Vc = Math.sqrt(2 * R * pc * 1e-3), Vb = Math.sqrt(2 * R * pb * 1e-3), m = (2 * Vb) / Vc;
      return [
        `**1. A mW:** $${n(Pc)}\\ \\text{dBm} = ${n(pc, 3)}\\ \\text{mW}$; $\\ ${n(Pbl)}\\ \\text{dBm} = ${n(pb, 4)}\\ \\text{mW}$`,
        `**2. Total:** $P_T = ${n(pc, 3)} + 2(${n(pb, 4)}) = ${n(PT, 3)}\\ \\text{mW} = ${n(10 * Math.log10(PT))}\\ \\text{dBm}$`,
        `**3. Ancho de banda:** $B = (${n(fc + fm, 2)}) - (${n(fc - fm, 2)}) = ${n(2 * fm, 2)}\\ \\text{kHz}$`,
        `**4. Índice:** $V_c = ${n(Vc, 3)}\\ \\text{V}$, $V_{BL} = ${n(Vb, 4)}\\ \\text{V}$, $m = \\dfrac{2V_{BL}}{V_c} = ${n(m, 3)}$ ${m > 1 ? '(¡sobremodulación!)' : ''}`,
        `**5. Osciloscopio:** $V_{\\max} = ${n(Vc * (1 + m), 3)}\\ \\text{V}$, $V_{\\min} = ${n(Vc * (1 - m), 3)}\\ \\text{V}$`,
      ];
    },
  },
  '1.10': {
    datos: [{ nombre: 'tau', etiqueta: 'Duración del pulso τ', min: 0.0001, max: 1000, paso: 0.0001, valor: 1, unidad: 'µs' }],
    resolver: ({ tau }) => [
      `**(a)** Primer nulo: $f = \\dfrac{1}{\\tau} = \\dfrac{1}{${n(tau, 4)}\\ \\mu\\text{s}} = ${n(1 / tau, 3)}\\ \\text{MHz}$`,
      `**(b)** Energía en el lóbulo principal: **90,28 %** (no depende de τ: sólo cambia la escala de frecuencia).`,
      `**(c)** Velocidad aproximada con pulsos NRZ de ese ancho: $R_b = 1/\\tau = ${n(1 / tau, 3)}\\ \\text{Mb/s}$, que necesita $\\approx ${n(1 / tau, 3)}\\ \\text{MHz}$ hasta el primer nulo.`,
    ],
  },
  '1.11': {
    datos: [
      { nombre: 'f', etiqueta: '(a) Frecuencia del coseno', min: 1, max: 1e6, paso: 1, valor: 1000, unidad: 'Hz' },
      { nombre: 't0', etiqueta: '(a) Instante de la delta t₀', min: 0, max: 1000, paso: 0.001, valor: 0.5, unidad: 'ms' },
      { nombre: 'Vp', etiqueta: '(b) Amplitud de x(t)', min: 0.001, max: 1000, paso: 0.001, valor: 10, unidad: 'V' },
      { nombre: 'f0', etiqueta: '(b) Frecuencia de x(t)', min: 0.001, max: 100000, paso: 0.001, valor: 1, unidad: 'MHz' },
      { nombre: 'R', etiqueta: '(b) Impedancia del analizador', min: 1, max: 600, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    resolver: ({ f, t0, Vp, f0, R }) => {
      const arg = 2 * Math.PI * f * t0 * 1e-3, P = (Vp * Vp) / (2 * R);
      return [
        `**(a)** $\\cos(2\\pi \\cdot ${n(f, 0)} \\cdot ${n(t0, 3)}\\times10^{-3}) = \\cos(${n(arg / Math.PI, 3)}\\pi) = ${n(Math.cos(arg), 4)}$`,
        `**(b)** $X(f) = ${n(Vp / 2, 3)}\\,\\delta(f - ${n(f0, 3)}\\ \\text{MHz}) + ${n(Vp / 2, 3)}\\,\\delta(f + ${n(f0, 3)}\\ \\text{MHz})$`,
        `$P = \\dfrac{${n(Vp, 3)}^2}{2(${n(R, 0)})} = ${sci(P, 4)}\\ \\text{W} = ${n(10 * Math.log10(P / 1e-3))}\\ \\text{dBm}$ → una línea en $${n(f0, 3)}$ MHz`,
      ];
    },
  },
  '1.12': {
    datos: [
      { nombre: 'a', etiqueta: 'Amplitud relativa del eco a', min: 0, max: 1, paso: 0.01, valor: 0.5 },
      { nombre: 't0', etiqueta: 'Retardo del eco t₀', min: 0.001, max: 1000, paso: 0.001, valor: 2, unidad: 'µs' },
    ],
    resolver: ({ a, t0 }) => [
      `**(a)** $y(t) = x(t) + ${n(a)}\\,x(t - ${n(t0, 3)}\\ \\mu\\text{s})$`,
      `**(b)** $H(f) = 1 + ${n(a)}\\,e^{-j2\\pi f (${n(t0, 3)}\\ \\mu\\text{s})}$`,
      `Máximo $|H| = ${n(1 + a)}$ ($${n(20 * Math.log10(1 + a))}$ dB) en $f = 0, ${n(1000 / t0, 1)}, ${n(2000 / t0, 1)}, \\dots$ kHz`,
      `Mínimo $|H| = ${n(1 - a)}$ ($${a < 1 ? n(20 * Math.log10(1 - a)) : '-\\infty'}$ dB) en $f = ${n(500 / t0, 1)}, ${n(1500 / t0, 1)}, \\dots$ kHz; periodo $1/t_0 = ${n(1000 / t0, 1)}$ kHz`,
    ],
  },
  '1.13': {
    datos: [
      { nombre: 'x', etiqueta: 'Bits x[n]', tipo: 'texto', valor: '1 -1 1' },
      { nombre: 'h', etiqueta: 'Canal h[n]', tipo: 'texto', valor: '1 0.5' },
    ],
    resolver: ({ x, h }) => {
      const X = lista(x), H = lista(h);
      if (!X.length || !H.length || [...X, ...H].some((v) => !Number.isFinite(v))) throw new Error('Escriba números separados por espacios (use punto decimal).');
      if (X.length + H.length > 40) throw new Error('Máximo 40 valores en total.');
      const Y = Array.from({ length: X.length + H.length - 1 }, (_, k) =>
        X.reduce((s, xv, i) => (k - i >= 0 && k - i < H.length ? s + xv * H[k - i] : s), 0));
      const pasos = Y.slice(0, 6).map((yv, k) => {
        const t = X.map((xv, i) => (k - i >= 0 && k - i < H.length ? `(${n(xv, 2)})(${n(H[k - i], 2)})` : '')).filter(Boolean);
        return `$y[${k}] = ${t.join(' + ')} = ${n(yv, 3)}$`;
      });
      return [
        `**Longitud:** $${X.length} + ${H.length} - 1 = ${Y.length}$ muestras`,
        ...pasos, ...(Y.length > 6 ? ['…'] : []),
        `**Resultado:** $y[n] = [${Y.map((v) => n(v, 3)).join(',\\ ')}]$ $\\quad$ (MATLAB: \`conv([${X.join(' ')}],[${H.join(' ')}])\`)`,
      ];
    },
  },
  '1.14': {
    datos: [
      { nombre: 'Vb', etiqueta: 'Amplitud del pulso', min: 0.1, max: 100, paso: 0.1, valor: 1, unidad: 'V' },
      { nombre: 'T', etiqueta: 'Duración T', min: 0.001, max: 1000, paso: 0.001, valor: 1, unidad: 'µs' },
      { nombre: 'RC', etiqueta: 'Constante de tiempo RC', min: 0.001, max: 1000, paso: 0.001, valor: 0.5, unidad: 'µs' },
    ],
    resolver: ({ Vb, T, RC }) => {
      const yT = Vb * (1 - Math.exp(-T / RC)), y2 = yT * Math.exp(-T / RC);
      return [
        `**1.** $y(T) = ${n(Vb, 1)}\\left(1 - e^{-${n(T, 3)}/${n(RC, 3)}}\\right) = ${n(yT, 4)}\\ \\text{V}$`,
        `**2.** $y(2T) = ${n(yT, 4)}\\,e^{-${n(T, 3)}/${n(RC, 3)}} = ${n(y2, 4)}\\ \\text{V}$ (residuo de $${n((100 * y2) / Vb, 1)}\\ \\%$)`,
        `$f_c = \\dfrac{1}{2\\pi RC} = ${n(1000 / (2 * Math.PI * RC), 1)}\\ \\text{kHz}$; velocidad $1/T = ${n(1 / T, 3)}$ Mb/s`,
      ];
    },
  },
  '1.15': {
    datos: [
      { nombre: 'sigma', etiqueta: 'Desviación estándar σ', min: 0.001, max: 10000, paso: 0.001, valor: 2, unidad: 'mV' },
      { nombre: 'R', etiqueta: 'Carga', min: 1, max: 1000, paso: 1, valor: 50, unidad: 'Ω' },
      { nombre: 'umbral', etiqueta: 'Umbral |v| >', min: 0, max: 100000, paso: 0.001, valor: 6, unidad: 'mV' },
    ],
    resolver: ({ sigma, R, umbral }) => {
      const P = (sigma * 1e-3) ** 2 / R, k = umbral / sigma, p = erfc(k / Math.SQRT2);
      return [
        `**(a)** $P = \\dfrac{(${n(sigma, 3)}\\times10^{-3})^2}{${n(R, 0)}} = ${sci(P, 3)}\\ \\text{W} = ${n(10 * Math.log10(P / 1e-3))}\\ \\text{dBm}$`,
        `**(b)** $${n(umbral, 3)}\\ \\text{mV} = ${n(k, 3)}\\sigma$ $\\Rightarrow$ $P(|v| > ${n(k, 3)}\\sigma) = \\mathrm{erfc}(${n(k, 3)}/\\sqrt2) = ${p < 1e-4 ? sci(p, 3) : n(p, 4)} = ${p < 1e-4 ? sci(100 * p, 3) : n(100 * p, 2)}\\ \\%$`,
      ];
    },
  },
};
