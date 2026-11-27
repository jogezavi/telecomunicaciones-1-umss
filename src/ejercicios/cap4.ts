// Ejercicios resueltos del Capítulo 4 (Modulaciones analógicas) con datos editables.
import { type Calculo, n } from './cap1';
import { besselj } from '../labs/lab04';

const c = 3e8;
const longitud = (m: number) => (m >= 1000 ? `${n(m / 1000, 2)}\\ \\text{km}` : m >= 1 ? `${n(m, 2)}\\ \\text{m}` : `${n(m * 100, 2)}\\ \\text{cm}`);

export const ejerciciosCap4: Record<string, Calculo> = {
  '4.1': {
    datos: [
      { nombre: 'fa', etiqueta: 'Frecuencia del audio', min: 0.001, max: 1e6, paso: 0.001, valor: 1, unidad: 'kHz' },
      { nombre: 'fp', etiqueta: 'Frecuencia de la portadora', min: 0.001, max: 1e7, paso: 0.001, valor: 1000, unidad: 'kHz' },
    ],
    resolver: ({ fa, fp }) => [
      `**Sin modular:** $\\lambda/4 = \\dfrac{c}{4f} = \\dfrac{3\\times10^8}{4(${n(fa * 1e3, 0)})} = ${longitud(c / (4 * fa * 1e3))}$ → imposible de construir.`,
      `**Con portadora:** $\\lambda/4 = \\dfrac{3\\times10^8}{4(${n(fp * 1e3, 0)})} = ${longitud(c / (4 * fp * 1e3))}$`,
    ],
  },
  '4.2': {
    datos: [
      { nombre: 'Vc', etiqueta: 'Amplitud de la portadora', min: 0.001, max: 1e4, paso: 0.001, valor: 10, unidad: 'V' },
      { nombre: 'Vm', etiqueta: 'Amplitud de la moduladora', min: 0, max: 1e4, paso: 0.001, valor: 5, unidad: 'V' },
      { nombre: 'fc', etiqueta: 'Portadora', min: 0.001, max: 1e7, paso: 0.001, valor: 500, unidad: 'kHz' },
      { nombre: 'fm', etiqueta: 'Moduladora', min: 0.001, max: 1e5, paso: 0.001, valor: 5, unidad: 'kHz' },
    ],
    resolver: ({ Vc, Vm, fc, fm }) => {
      const m = Vm / Vc;
      return [
        `**1.** $m = \\dfrac{V_m}{V_c} = \\dfrac{${n(Vm)}}{${n(Vc)}} = ${n(m, 3)}$ ${m > 1 ? '→ **¡sobremodulación!**' : ''}`,
        `**2. Espectro:** portadora $${n(fc, 2)}$ kHz de $${n(Vc)}$ V; bandas laterales en $${n(fc - fm, 2)}$ y $${n(fc + fm, 2)}$ kHz de $\\dfrac{mV_c}{2} = ${n((m * Vc) / 2, 3)}$ V`,
        `**3.** $B = 2f_m = ${n(2 * fm, 2)}\\ \\text{kHz}$; $\\ V_{\\max} = ${n(Vc * (1 + m))}\\ \\text{V}$, $V_{\\min} = ${n(Vc * (1 - m))}\\ \\text{V}$`,
      ];
    },
  },
  '4.3': {
    datos: [
      { nombre: 'Pc', etiqueta: 'Potencia de la portadora', min: 0.001, max: 1e7, paso: 0.001, valor: 1000, unidad: 'W' },
      { nombre: 'm', etiqueta: 'Índice de modulación', min: 0, max: 1, paso: 0.001, valor: 0.8 },
    ],
    resolver: ({ Pc, m }) => [
      `**1.** $P_t = P_c\\left(1 + \\dfrac{m^2}{2}\\right) = ${n(Pc, 1)}\\left(1 + \\dfrac{${n(m, 3)}^2}{2}\\right) = ${n(Pc * (1 + (m * m) / 2), 2)}\\ \\text{W}$`,
      `**2.** Cada banda lateral: $P_{BL} = \\dfrac{m^2 P_c}{4} = ${n((m * m * Pc) / 4, 2)}\\ \\text{W}$`,
      `**3.** Eficiencia: $\\eta = \\dfrac{m^2}{2 + m^2} = ${n((100 * m * m) / (2 + m * m))}\\ \\%$ de la potencia lleva información`,
    ],
  },
  '4.4': {
    datos: [
      { nombre: 'Vmax', etiqueta: 'Máximo de la envolvente', min: 0, max: 1e4, paso: 0.001, valor: 18, unidad: 'V' },
      { nombre: 'Vmin', etiqueta: 'Mínimo de la envolvente', min: 0, max: 1e4, paso: 0.001, valor: 2, unidad: 'V' },
    ],
    resolver: ({ Vmax, Vmin }) => {
      if (Vmin > Vmax) throw new Error('V máx debe ser mayor o igual que V mín.');
      if (Vmax + Vmin === 0) throw new Error('V máx y V mín no pueden ser ambos cero.');
      return [
        `$m = \\dfrac{V_{\\max} - V_{\\min}}{V_{\\max} + V_{\\min}} = \\dfrac{${n(Vmax)} - ${n(Vmin)}}{${n(Vmax)} + ${n(Vmin)}} = ${n((Vmax - Vmin) / (Vmax + Vmin), 3)}$`,
        `$V_c = \\dfrac{V_{\\max} + V_{\\min}}{2} = ${n((Vmax + Vmin) / 2)}\\ \\text{V}$; $\\ V_m = \\dfrac{V_{\\max} - V_{\\min}}{2} = ${n((Vmax - Vmin) / 2)}\\ \\text{V}$`,
      ];
    },
  },
  '4.5': {
    datos: [
      { nombre: 'Ic', etiqueta: 'Corriente sin modular', min: 0.001, max: 1e4, paso: 0.001, valor: 10, unidad: 'A' },
      { nombre: 'It', etiqueta: 'Corriente modulada', min: 0.001, max: 1e4, paso: 0.001, valor: 11.2, unidad: 'A' },
    ],
    resolver: ({ Ic, It }) => {
      const r = (It / Ic) ** 2;
      if (r < 1) throw new Error('La corriente modulada no puede ser menor que la sin modular.');
      const m = Math.sqrt(2 * (r - 1));
      return [
        `De $I_t = I_c\\sqrt{1 + m^2/2}$: $\\ m = \\sqrt{2\\left[\\left(\\dfrac{I_t}{I_c}\\right)^2 - 1\\right]} = \\sqrt{2(${n(r, 4)} - 1)} = ${n(m, 4)}$ ${m > 1 ? '→ **¡sobremodulación!**' : ''}`,
      ];
    },
  },
  '4.6': {
    datos: [
      { nombre: 'm1', etiqueta: 'Índice del tono 1', min: 0, max: 1, paso: 0.001, valor: 0.3 },
      { nombre: 'm2', etiqueta: 'Índice del tono 2', min: 0, max: 1, paso: 0.001, valor: 0.4 },
    ],
    resolver: ({ m1, m2 }) => {
      const mt = Math.hypot(m1, m2);
      return [
        `$m_t = \\sqrt{m_1^2 + m_2^2} = \\sqrt{${n(m1, 3)}^2 + ${n(m2, 3)}^2} = ${n(mt, 3)}$ ${mt > 1 ? '→ **¡sobremodulación!**' : ''}`,
        `$P_t = P_c\\left(1 + \\dfrac{m_t^2}{2}\\right) = ${n(1 + (mt * mt) / 2, 4)}\\,P_c$`,
      ];
    },
  },
  '4.7': {
    datos: [
      { nombre: 'fc', etiqueta: 'Frecuencia de la portadora (FI)', min: 0.001, max: 1e6, paso: 0.001, valor: 455, unidad: 'kHz' },
      { nombre: 'fm', etiqueta: 'Frecuencia máxima del audio', min: 0.001, max: 1e4, paso: 0.001, valor: 5, unidad: 'kHz' },
      { nombre: 'm', etiqueta: 'Índice de modulación máximo', min: 0.001, max: 0.999, paso: 0.001, valor: 0.8 },
      { nombre: 'R', etiqueta: 'Resistencia de carga', min: 1, max: 1e7, paso: 1, valor: 10000, unidad: 'Ω' },
    ],
    resolver: ({ fc, fm, m, R }) => {
      const RCmax = Math.sqrt(1 - m * m) / (2 * Math.PI * fm * 1e3 * m);
      return [
        `**1.** Para filtrar la portadora: $RC \\gg \\dfrac{1}{f_c} = ${n(1e3 / fc, 3)}\\ \\mu\\text{s}$`,
        `**2.** Para seguir la envolvente sin recorte diagonal: $RC \\leq \\dfrac{\\sqrt{1 - m^2}}{2\\pi f_m m} = \\dfrac{${n(Math.sqrt(1 - m * m), 4)}}{2\\pi(${n(fm * 1e3, 0)})(${n(m, 3)})} = ${n(RCmax * 1e6, 3)}\\ \\mu\\text{s}$`,
        `**3.** Con $R = ${n(R, 0)}\\ \\Omega$: $C \\leq \\dfrac{RC_{\\max}}{R} = ${n((RCmax / R) * 1e9, 3)}\\ \\text{nF}$`,
      ];
    },
  },
  '4.8': {
    datos: [
      { nombre: 'Pc', etiqueta: 'Potencia de la portadora (AM)', min: 0.001, max: 1e7, paso: 0.001, valor: 1000, unidad: 'W' },
      { nombre: 'm', etiqueta: 'Índice de modulación', min: 0.001, max: 1, paso: 0.001, valor: 0.8 },
      { nombre: 'fm', etiqueta: 'Frecuencia máxima del audio', min: 0.001, max: 1e4, paso: 0.001, valor: 5, unidad: 'kHz' },
    ],
    resolver: ({ Pc, m, fm }) => {
      const Pbl = (m * m * Pc) / 4, Pam = Pc + 2 * Pbl;
      return [
        `**AM:** $P = ${n(Pam, 2)}$ W, $B = ${n(2 * fm, 2)}$ kHz`,
        `**DSB-SC:** sólo las dos bandas: $P = ${n(2 * Pbl, 2)}$ W (ahorro $${n(100 * (1 - (2 * Pbl) / Pam), 1)}\\ \\%$), $B = ${n(2 * fm, 2)}$ kHz`,
        `**SSB:** una banda: $P = ${n(Pbl, 2)}$ W (ahorro $${n(100 * (1 - Pbl / Pam), 1)}\\ \\%$), $B = ${n(fm, 2)}$ kHz`,
      ];
    },
  },
  '4.9': {
    datos: [
      { nombre: 'fRF', etiqueta: 'Emisora', min: 0.001, max: 1e7, paso: 0.001, valor: 600, unidad: 'kHz' },
      { nombre: 'FI', etiqueta: 'Frecuencia intermedia', min: 0.001, max: 1e7, paso: 0.001, valor: 455, unidad: 'kHz' },
      { nombre: 'Q', etiqueta: 'Q del filtro de RF', min: 1, max: 1e4, paso: 1, valor: 40 },
    ],
    resolver: ({ fRF, FI, Q }) => {
      const fim = fRF + 2 * FI, rho = fim / fRF - fRF / fim, A = Math.sqrt(1 + (Q * rho) ** 2);
      return [
        `**1.** $f_{OL} = ${n(fRF, 1)} + ${n(FI, 1)} = ${n(fRF + FI, 1)}$ kHz; $\\ f_{im} = ${n(fRF, 1)} + 2(${n(FI, 1)}) = ${n(fim, 1)}$ kHz`,
        `**2.** $\\rho = \\dfrac{f_{im}}{f_{RF}} - \\dfrac{f_{RF}}{f_{im}} = ${n(fim / fRF, 4)} - ${n(fRF / fim, 4)} = ${n(rho, 4)}$`,
        `**3.** $\\text{IFRR} = \\sqrt{1 + (Q\\rho)^2} = \\sqrt{1 + (${n(Q * rho, 3)})^2} = ${n(A, 2)} = ${n(20 * Math.log10(A))}\\ \\text{dB}$`,
      ];
    },
  },
  '4.10': {
    datos: [
      { nombre: 'kf', etiqueta: 'Sensibilidad del modulador', min: 0.001, max: 1e4, paso: 0.001, valor: 5, unidad: 'kHz/V' },
      { nombre: 'Vm', etiqueta: 'Amplitud de la moduladora', min: 0, max: 1e3, paso: 0.001, valor: 2, unidad: 'V' },
      { nombre: 'fm', etiqueta: 'Frecuencia de la moduladora', min: 0.001, max: 1e4, paso: 0.001, valor: 2, unidad: 'kHz' },
    ],
    resolver: ({ kf, Vm, fm }) => {
      const df = kf * Vm;
      return [
        `**1.** $\\Delta f = k_f V_m = ${n(kf, 3)} \\times ${n(Vm, 3)} = ${n(df, 3)}\\ \\text{kHz}$`,
        `**2.** $\\beta = \\dfrac{\\Delta f}{f_m} = \\dfrac{${n(df, 3)}}{${n(fm, 3)}} = ${n(df / fm, 3)}$`,
        `**3.** Carson: $B = 2(\\Delta f + f_m) = 2(${n(df, 3)} + ${n(fm, 3)}) = ${n(2 * (df + fm), 3)}\\ \\text{kHz}$`,
      ];
    },
  },
  '4.11': {
    datos: [
      { nombre: 'beta', etiqueta: 'Índice de modulación β', min: 0, max: 30, paso: 0.001, valor: 1 },
      { nombre: 'Ac', etiqueta: 'Amplitud de la portadora', min: 0.001, max: 1e4, paso: 0.001, valor: 10, unidad: 'V' },
      { nombre: 'fm', etiqueta: 'Frecuencia de la moduladora', min: 0.001, max: 1e4, paso: 0.001, valor: 10, unidad: 'kHz' },
    ],
    resolver: ({ beta, Ac, fm }) => {
      const N = Math.ceil(beta + 8), J = Array.from({ length: N + 1 }, (_, k) => besselj(k, beta));
      let ns = 0; J.forEach((v, k) => { if (Math.abs(v) >= 0.01) ns = k; });
      const filas = J.slice(0, Math.min(ns + 2, 9)).map((v, k) => `$J_{${k}} = ${n(v, 4)}$ → $${n(Math.abs(v) * Ac, 3)}$ V`).join('; ');
      const suma = J[0] ** 2 + 2 * J.slice(1).reduce((a, v) => a + v * v, 0);
      return [
        `**1. Tabla de Bessel** ($\\beta = ${n(beta, 3)}$): ${filas}`,
        `**2.** Bandas significativas ($|J_n| \\geq 0{,}01$): **${ns} pares** → $B = 2(${ns})(${n(fm, 2)}) = ${n(2 * ns * fm, 2)}\\ \\text{kHz}$; Carson: $2(\\beta + 1)f_m = ${n(2 * (beta + 1) * fm, 2)}\\ \\text{kHz}$`,
        `**3.** Potencia: $J_0^2 + 2\\sum J_n^2 = ${n(suma, 6)}$ → la potencia total es siempre $A_c^2/2R$`,
      ];
    },
  },
  '4.12': {
    datos: [
      { nombre: 'df', etiqueta: 'Desviación máxima', min: 0.001, max: 1e4, paso: 0.001, valor: 75, unidad: 'kHz' },
      { nombre: 'fm', etiqueta: 'Frecuencia máxima del audio', min: 0.001, max: 1e4, paso: 0.001, valor: 15, unidad: 'kHz' },
      { nombre: 'canal', etiqueta: 'Ancho del canal asignado', min: 0.001, max: 1e5, paso: 0.001, valor: 200, unidad: 'kHz' },
    ],
    resolver: ({ df, fm, canal }) => {
      const B = 2 * (df + fm);
      return [
        `**1.** $\\beta = \\dfrac{${n(df, 1)}}{${n(fm, 1)}} = ${n(df / fm, 3)}$ (índice de desviación)`,
        `**2.** Carson: $B = 2(${n(df, 1)} + ${n(fm, 1)}) = ${n(B, 1)}\\ \\text{kHz}$`,
        `**3.** ${B <= canal ? `Cabe en el canal de $${n(canal, 1)}$ kHz, con $${n(canal - B, 1)}$ kHz de banda de guarda.` : `**No cabe** en el canal de $${n(canal, 1)}$ kHz: invade a los vecinos.`}`,
      ];
    },
  },
  '4.13': {
    datos: [
      { nombre: 'kp', etiqueta: 'Sensibilidad del modulador PM', min: 0.001, max: 100, paso: 0.001, valor: 2, unidad: 'rad/V' },
      { nombre: 'Vm', etiqueta: 'Amplitud de la moduladora', min: 0, max: 100, paso: 0.001, valor: 1.5, unidad: 'V' },
      { nombre: 'fm', etiqueta: 'Frecuencia de la moduladora', min: 0.001, max: 1e4, paso: 0.001, valor: 3, unidad: 'kHz' },
    ],
    resolver: ({ kp, Vm, fm }) => {
      const b = kp * Vm;
      return [
        `**1.** $\\beta = \\Delta\\theta = k_pV_m = ${n(kp, 3)}\\times${n(Vm, 3)} = ${n(b, 3)}\\ \\text{rad}$`,
        `**2.** $\\Delta f = \\beta f_m = ${n(b, 3)}\\times${n(fm, 3)} = ${n(b * fm, 3)}\\ \\text{kHz}$`,
        `**3.** Si $f_m$ se duplica a $${n(2 * fm, 3)}$ kHz: en PM $\\Delta f = ${n(2 * b * fm, 3)}$ kHz (se duplica); en FM no cambiaría.`,
      ];
    },
  },
  '4.15': {
    datos: [
      { nombre: 'fc', etiqueta: 'Portadora suprimida', min: 0.001, max: 1e5, paso: 0.0001, valor: 14.2, unidad: 'MHz' },
      { nombre: 'fa1', etiqueta: 'Audio mínimo', min: 1, max: 1e5, paso: 1, valor: 300, unidad: 'Hz' },
      { nombre: 'fa2', etiqueta: 'Audio máximo', min: 2, max: 1e5, paso: 1, valor: 3000, unidad: 'Hz' },
    ],
    resolver: ({ fc, fa1, fa2 }) => {
      if (fa2 <= fa1) throw new Error('El audio máximo debe ser mayor que el mínimo.');
      return [
        `**1. Banda superior (BLS):** de $${n(fc + fa1 / 1e6, 4)}$ a $${n(fc + fa2 / 1e6, 4)}$ MHz; $\\ $ **inferior (BLI):** de $${n(fc - fa2 / 1e6, 4)}$ a $${n(fc - fa1 / 1e6, 4)}$ MHz`,
        `**2.** Ancho de banda SSB: $${n(fa2, 0)} - ${n(fa1, 0)} = ${n(fa2 - fa1, 0)}$ Hz; $\\ $ en AM: $2(${n(fa2, 0)}) = ${n(2 * fa2, 0)}$ Hz`,
        `**3.** En el espacio de una emisora AM caben $${n((2 * fa2) / (fa2 - fa1), 2)}$ canales SSB.`,
      ];
    },
  },
  '4.16': {
    datos: [
      { nombre: 'Vbl', etiqueta: 'Amplitud de cada banda lateral', min: 0.001, max: 1e4, paso: 0.001, valor: 1, unidad: 'V' },
      { nombre: 'S', etiqueta: 'Supresión de portadora', min: 0, max: 120, paso: 0.1, valor: 40, unidad: 'dB' },
    ],
    resolver: ({ Vbl, S }) => [
      `$V_{c,residual} = V_{BL}\\cdot10^{-S/20} = ${n(Vbl, 3)}\\times10^{-${n(S, 1)}/20} = ${n(Vbl * 10 ** (-S / 20), 5)}\\ \\text{V}$`,
      `En potencia, la portadora queda $${n(S, 1)}$ dB por debajo de cada banda lateral ($${n(10 ** (-S / 10) * 100, 4)}\\ \\%$ de su potencia).`,
    ],
  },
  '4.17': {
    datos: [
      { nombre: 'fmin', etiqueta: 'Frecuencia mínima de la banda', min: 0.001, max: 1e6, paso: 0.001, valor: 540, unidad: 'kHz' },
      { nombre: 'fmax', etiqueta: 'Frecuencia máxima de la banda', min: 0.001, max: 1e6, paso: 0.001, valor: 1600, unidad: 'kHz' },
      { nombre: 'FI', etiqueta: 'Frecuencia intermedia', min: 0.001, max: 1e6, paso: 0.001, valor: 455, unidad: 'kHz' },
    ],
    resolver: ({ fmin, fmax, FI }) => {
      if (fmax <= fmin) throw new Error('La frecuencia máxima debe ser mayor que la mínima.');
      return [
        `**1.** Oscilador local: de $${n(fmin + FI, 1)}$ a $${n(fmax + FI, 1)}$ kHz`,
        `**2.** Como $f \\propto 1/\\sqrt{C}$: $\\dfrac{C_{\\max}}{C_{\\min}} = \\left(\\dfrac{f_{\\max}}{f_{\\min}}\\right)^2$. Filtro de RF: $\\left(\\dfrac{${n(fmax, 0)}}{${n(fmin, 0)}}\\right)^2 = ${n((fmax / fmin) ** 2, 3)}$; $\\ $ oscilador: $\\left(\\dfrac{${n(fmax + FI, 0)}}{${n(fmin + FI, 0)}}\\right)^2 = ${n(((fmax + FI) / (fmin + FI)) ** 2, 4)}$`,
        'Por eso el capacitor del oscilador tiene menos placas (o un capacitor «padder» en serie) aunque ambos giran con el mismo eje.',
      ];
    },
  },
  '4.18': {
    datos: [
      { nombre: 'df1', etiqueta: 'Desviación del modulador de banda angosta', min: 0.001, max: 1e6, paso: 0.001, valor: 25, unidad: 'Hz' },
      { nombre: 'fc1', etiqueta: 'Portadora del cristal', min: 0.001, max: 1e6, paso: 0.001, valor: 200, unidad: 'kHz' },
      { nombre: 'dfo', etiqueta: 'Desviación deseada', min: 0.001, max: 1e6, paso: 0.001, valor: 75, unidad: 'kHz' },
      { nombre: 'fsal', etiqueta: 'Frecuencia de salida deseada', min: 0.001, max: 1e5, paso: 0.001, valor: 100, unidad: 'MHz' },
    ],
    resolver: ({ df1, fc1, dfo, fsal }) => {
      const N = (dfo * 1e3) / df1, fN = (N * fc1) / 1e3;
      return [
        `**1.** $N = \\dfrac{\\Delta f_{sal}}{\\Delta f_1} = \\dfrac{${n(dfo * 1e3, 0)}}{${n(df1, 2)}} = ${n(N, 1)}$`,
        `**2.** La portadora también se multiplica: $N f_{c1} = ${n(N, 1)}\\times${n(fc1, 1)}\\ \\text{kHz} = ${n(fN, 2)}\\ \\text{MHz}$`,
        `**3.** Un mezclador la baja a $${n(fsal, 2)}$ MHz con un oscilador de $${n(Math.abs(fN - fsal), 2)}$ MHz. La mezcla cambia la portadora pero **no** la desviación.`,
      ];
    },
  },
  '4.19': {
    datos: [
      { nombre: 'Kv', etiqueta: 'Ganancia del VCO', min: 0.001, max: 1e6, paso: 0.001, valor: 20, unidad: 'kHz/V' },
      { nombre: 'df', etiqueta: 'Desviación de la señal FM', min: 0, max: 1e6, paso: 0.001, valor: 75, unidad: 'kHz' },
    ],
    resolver: ({ Kv, df }) => [
      `Enganchado, el VCO copia la frecuencia de la entrada: $\\Delta f = K_v\\,V_c$ $\\Rightarrow$ $V_{c,pico} = \\dfrac{\\Delta f}{K_v} = \\dfrac{${n(df, 2)}}{${n(Kv, 2)}} = ${n(df / Kv, 3)}\\ \\text{V}$`,
      'Esa tensión de control, que sigue al audio, es la salida del demodulador.',
    ],
  },
  '4.20': {
    datos: [
      { nombre: 'L', etiqueta: 'Inductancia del tanque', min: 0.0001, max: 1e4, paso: 0.0001, valor: 1, unidad: 'µH' },
      { nombre: 'C1', etiqueta: 'Capacidad fija', min: 0, max: 1e5, paso: 0.01, valor: 25, unidad: 'pF' },
      { nombre: 'Cv', etiqueta: 'Varactor en reposo', min: 0.01, max: 1e5, paso: 0.01, valor: 25, unidad: 'pF' },
      { nombre: 'dC', etiqueta: 'Variación del varactor con el audio (±)', min: 0, max: 1e4, paso: 0.01, valor: 1, unidad: 'pF' },
    ],
    resolver: ({ L, C1, Cv, dC }) => {
      const f = (C: number) => 1 / (2 * Math.PI * Math.sqrt(L * 1e-6 * C * 1e-12));
      const C = C1 + Cv;
      if (dC >= C) throw new Error('La variación no puede ser mayor que la capacidad total.');
      const f0 = f(C), fa = f(C - dC), fb = f(C + dC);
      return [
        `**1. Reposo:** $f_0 = \\dfrac{1}{2\\pi\\sqrt{(${n(L, 4)}\\ \\mu\\text{H})(${n(C, 2)}\\ \\text{pF})}} = ${n(f0 / 1e6, 4)}\\ \\text{MHz}$`,
        `**2.** Con $C - \\Delta C = ${n(C - dC, 2)}$ pF: $${n(fa / 1e6, 4)}$ MHz $(+${n((fa - f0) / 1e3, 1)}$ kHz$)$; $\\ $ con $C + \\Delta C = ${n(C + dC, 2)}$ pF: $${n(fb / 1e6, 4)}$ MHz $(-${n((f0 - fb) / 1e3, 1)}$ kHz$)$`,
        `**3.** Aproximación lineal: $\\Delta f \\approx f_0\\dfrac{\\Delta C}{2C} = ${n((f0 * dC) / (2 * C) / 1e3, 1)}\\ \\text{kHz}$ (las desviaciones no son simétricas: el varactor introduce algo de distorsión).`,
      ];
    },
  },
  '4.14': {
    datos: [
      { nombre: 'tau', etiqueta: 'Constante de tiempo τ', min: 0.001, max: 1e4, paso: 0.001, valor: 75, unidad: 'µs' },
      { nombre: 'f', etiqueta: 'Frecuencia de audio a evaluar', min: 0.001, max: 1e5, paso: 0.001, valor: 15, unidad: 'kHz' },
    ],
    resolver: ({ tau, f }) => {
      const f1 = 1 / (2 * Math.PI * tau * 1e-6);
      return [
        `**1.** $f_1 = \\dfrac{1}{2\\pi\\tau} = \\dfrac{1}{2\\pi(${n(tau, 1)}\\times10^{-6})} = ${n(f1, 1)}\\ \\text{Hz}$`,
        `**2.** Refuerzo en $${n(f, 2)}$ kHz: $10\\log_{10}\\left[1 + \\left(\\dfrac{${n(f * 1e3, 0)}}{${n(f1, 1)}}\\right)^2\\right] = ${n(10 * Math.log10(1 + ((f * 1e3) / f1) ** 2))}\\ \\text{dB}$`,
      ];
    },
  },
};
