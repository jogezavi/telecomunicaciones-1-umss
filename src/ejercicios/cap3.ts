// Ejercicios resueltos del Capítulo 3 (Ruido) con datos editables.
import { type Calculo, n, sci } from './cap1';

const k = 1.380649e-23, q = 1.602176634e-19, T0 = 290;
const dBm = (W: number) => 10 * Math.log10(W / 1e-3);
const lin = (d: number) => 10 ** (d / 10);
const dB = (x: number) => 10 * Math.log10(x);
/** Voltaje con prefijo adecuado (V, mV, µV, nV) en LaTeX */
const volt = (v: number) => {
  const [f, u] = v >= 1 ? [1, 'V'] : v >= 1e-3 ? [1e3, 'mV'] : v >= 1e-6 ? [1e6, '\\mu V'] : [1e9, 'nV'];
  return `${n(v * f, 3)}\\ \\text{${u}}`.replace('\\text{\\mu V}', '\\mu\\text{V}');
};

export const ejerciciosCap3: Record<string, Calculo> = {
  '3.1': {
    datos: [
      { nombre: 'T', etiqueta: 'Temperatura', min: 1, max: 5000, paso: 1, valor: 290, unidad: 'K' },
      { nombre: 'B', etiqueta: 'Ancho de banda', min: 0.001, max: 1e7, paso: 0.001, valor: 10, unidad: 'kHz' },
      { nombre: 'R', etiqueta: 'Resistencia', min: 1, max: 1e9, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    resolver: ({ T, B, R }) => {
      const P = k * T * B * 1e3, V = Math.sqrt(4 * k * T * B * 1e3 * R);
      return [
        `**1.** $P_n = kTB = (1{,}381\\times10^{-23})(${n(T, 0)})(${sci(B * 1e3, 3)}) = ${sci(P, 4)}\\ \\text{W}$`,
        `**2.** En dBm: $10\\log_{10}\\dfrac{${sci(P, 4)}}{10^{-3}} = ${n(dBm(P))}\\ \\text{dBm}$`,
        `**3.** $V_n = \\sqrt{4kTBR} = \\sqrt{4(1{,}381\\times10^{-23})(${n(T, 0)})(${sci(B * 1e3, 3)})(${n(R, 0)})} = ${volt(V)}$`,
      ];
    },
  },
  '3.2': {
    datos: [
      { nombre: 'R', etiqueta: 'Resistencia', min: 1, max: 1e10, paso: 1, valor: 1e6, unidad: 'Ω' },
      { nombre: 'T', etiqueta: 'Temperatura', min: 1, max: 5000, paso: 1, valor: 300, unidad: 'K' },
      { nombre: 'B', etiqueta: 'Ancho de banda', min: 0.001, max: 1e7, paso: 0.001, valor: 20, unidad: 'kHz' },
    ],
    resolver: ({ R, T, B }) => [
      `$V_n = \\sqrt{4kTBR} = \\sqrt{4(1{,}381\\times10^{-23})(${n(T, 0)})(${sci(B * 1e3, 3)})(${sci(R, 3)})} = ${volt(Math.sqrt(4 * k * T * B * 1e3 * R))}$`,
      'El ruido crece con $\\sqrt{R}$: las resistencias de valor alto en la entrada de un amplificador de audio son ruidosas.',
    ],
  },
  '3.3': {
    datos: [
      { nombre: 'I', etiqueta: 'Corriente continua', min: 1e-6, max: 10, paso: 1e-6, valor: 1, unidad: 'mA' },
      { nombre: 'B', etiqueta: 'Ancho de banda', min: 0.001, max: 1e7, paso: 0.001, valor: 1000, unidad: 'kHz' },
    ],
    resolver: ({ I, B }) => {
      const In = Math.sqrt(2 * q * I * 1e-3 * B * 1e3);
      return [
        `$I_n = \\sqrt{2qI_{DC}B} = \\sqrt{2(1{,}602\\times10^{-19})(${sci(I * 1e-3, 3)})(${sci(B * 1e3, 3)})} = ${sci(In, 4)}\\ \\text{A}$`,
        `Relación con la corriente continua: $I_n/I_{DC} = ${sci(In / (I * 1e-3), 3)}$`,
      ];
    },
  },
  '3.4': {
    datos: [
      { nombre: 'S', etiqueta: 'Señal recibida', min: -200, max: 50, paso: 0.01, valor: -100, unidad: 'dBm' },
      { nombre: 'B', etiqueta: 'Ancho de banda', min: 0.001, max: 1e7, paso: 0.001, valor: 200, unidad: 'kHz' },
      { nombre: 'T', etiqueta: 'Temperatura de ruido', min: 1, max: 5000, paso: 1, valor: 290, unidad: 'K' },
    ],
    resolver: ({ S, B, T }) => {
      const N = dBm(k * T * B * 1e3);
      return [
        `**1.** $N = 10\\log_{10}(kT/1\\,\\text{mW}) + 10\\log_{10}B = ${n(dBm(k * T))} + ${n(dB(B * 1e3))} = ${n(N)}\\ \\text{dBm}$`,
        `**2.** $S/N = ${n(S)} - (${n(N)}) = ${n(S - N)}\\ \\text{dB}$ $\\ (= ${sci(lin(S - N), 4)}$ veces$)$`,
      ];
    },
  },
  '3.5': {
    datos: [
      { nombre: 'B1', etiqueta: 'Ancho de banda inicial', min: 0.001, max: 1e7, paso: 0.001, valor: 200, unidad: 'kHz' },
      { nombre: 'B2', etiqueta: 'Ancho de banda nuevo', min: 0.001, max: 1e7, paso: 0.001, valor: 10, unidad: 'kHz' },
    ],
    resolver: ({ B1, B2 }) => [
      `$\\Delta N = 10\\log_{10}\\dfrac{B_2}{B_1} = 10\\log_{10}\\dfrac{${n(B2, 3)}}{${n(B1, 3)}} = ${n(dB(B2 / B1))}\\ \\text{dB}$`,
      `La S/N ${B2 < B1 ? 'mejora' : 'empeora'} $${n(Math.abs(dB(B2 / B1)))}$ dB (si la señal cabe completa en el nuevo ancho de banda).`,
    ],
  },
  '3.6': {
    datos: [
      { nombre: 'SNRin', etiqueta: 'S/N a la entrada', min: -50, max: 150, paso: 0.01, valor: 40, unidad: 'dB' },
      { nombre: 'SNRout', etiqueta: 'S/N a la salida', min: -50, max: 150, paso: 0.01, valor: 36.5, unidad: 'dB' },
    ],
    resolver: ({ SNRin, SNRout }) => {
      if (SNRout > SNRin) throw new Error('La S/N de salida no puede ser mayor que la de entrada (NF ≥ 0 dB).');
      const NF = SNRin - SNRout, F = lin(NF);
      return [
        `**1.** $NF = ${n(SNRin)} - ${n(SNRout)} = ${n(NF)}\\ \\text{dB}$`,
        `**2.** $F = 10^{${n(NF)}/10} = ${n(F, 4)}$`,
        `**3.** $T_e = T_0(F - 1) = 290(${n(F - 1, 4)}) = ${n(T0 * (F - 1), 1)}\\ \\text{K}$`,
      ];
    },
  },
  '3.7': {
    datos: [{ nombre: 'Te', etiqueta: 'Temperatura equivalente del LNA', min: 0, max: 100000, paso: 0.1, valor: 50, unidad: 'K' }],
    resolver: ({ Te }) => {
      const F = 1 + Te / T0;
      return [
        `$F = 1 + \\dfrac{T_e}{T_0} = 1 + \\dfrac{${n(Te, 1)}}{290} = ${n(F, 4)}$ $\\ \\Rightarrow\\ $ $NF = 10\\log_{10}${n(F, 4)} = ${n(dB(F), 3)}\\ \\text{dB}$`,
        'Por debajo de 1 dB de NF es más cómodo hablar en kelvin: por eso los LNA de satélite se especifican por su $T_e$.',
      ];
    },
  },
  '3.8': {
    datos: [
      { nombre: 'G1', etiqueta: 'Etapa 1 (LNA): ganancia', min: -40, max: 60, paso: 0.1, valor: 20, unidad: 'dB' },
      { nombre: 'NF1', etiqueta: 'Etapa 1: NF', min: 0, max: 40, paso: 0.1, valor: 1, unidad: 'dB' },
      { nombre: 'G2', etiqueta: 'Etapa 2 (mezclador): ganancia', min: -40, max: 60, paso: 0.1, valor: -6, unidad: 'dB' },
      { nombre: 'NF2', etiqueta: 'Etapa 2: NF', min: 0, max: 40, paso: 0.1, valor: 7, unidad: 'dB' },
      { nombre: 'G3', etiqueta: 'Etapa 3 (FI): ganancia', min: -40, max: 60, paso: 0.1, valor: 30, unidad: 'dB' },
      { nombre: 'NF3', etiqueta: 'Etapa 3: NF', min: 0, max: 40, paso: 0.1, valor: 10, unidad: 'dB' },
    ],
    resolver: ({ G1, NF1, G2, NF2, G3, NF3 }) => {
      const [g1, g2] = [lin(G1), lin(G2)], [f1, f2, f3] = [lin(NF1), lin(NF2), lin(NF3)];
      const F = f1 + (f2 - 1) / g1 + (f3 - 1) / (g1 * g2);
      const Fm = f2 + (f1 - 1) / g2 + (f3 - 1) / (g2 * g1);
      return [
        `**1. Lineal:** $G_1 = ${sci(g1, 4)}$, $G_2 = ${sci(g2, 4)}$; $\\ F_1 = ${n(f1, 4)}$, $F_2 = ${n(f2, 4)}$, $F_3 = ${n(f3, 4)}$`,
        `**2. Friis:** $F = ${n(f1, 4)} + \\dfrac{${n(f2 - 1, 4)}}{${sci(g1, 4)}} + \\dfrac{${n(f3 - 1, 4)}}{${sci(g1 * g2, 4)}} = ${n(f1, 4)} + ${n((f2 - 1) / g1, 5)} + ${n((f3 - 1) / (g1 * g2), 5)} = ${n(F, 4)}$`,
        `**3.** $NF = 10\\log_{10}${n(F, 4)} = ${n(dB(F), 3)}\\ \\text{dB}$; $\\ T_e = ${n(T0 * (F - 1), 1)}\\ \\text{K}$`,
        `**4. Con el mezclador primero:** $F = ${n(Fm, 4)}$ → $NF = ${n(dB(Fm), 3)}\\ \\text{dB}$. La primera etapa decide el ruido del receptor.`,
      ];
    },
  },
  '3.9': {
    datos: [
      { nombre: 'T1', etiqueta: 'LNA: Te', min: 0, max: 100000, paso: 0.1, valor: 35, unidad: 'K' },
      { nombre: 'G1', etiqueta: 'LNA: ganancia', min: -40, max: 80, paso: 0.1, valor: 30, unidad: 'dB' },
      { nombre: 'T2', etiqueta: 'Convertidor: Te', min: 0, max: 100000, paso: 0.1, valor: 600, unidad: 'K' },
      { nombre: 'G2', etiqueta: 'Convertidor: ganancia', min: -40, max: 80, paso: 0.1, valor: 20, unidad: 'dB' },
      { nombre: 'T3', etiqueta: 'Receptor: Te', min: 0, max: 100000, paso: 0.1, valor: 1500, unidad: 'K' },
      { nombre: 'Ta', etiqueta: 'Temperatura de la antena', min: 0, max: 10000, paso: 0.1, valor: 50, unidad: 'K' },
    ],
    resolver: ({ T1, G1, T2, G2, T3, Ta }) => {
      const g1 = lin(G1), g2 = lin(G2), Te = T1 + T2 / g1 + T3 / (g1 * g2);
      return [
        `**1.** $T_e = T_1 + \\dfrac{T_2}{G_1} + \\dfrac{T_3}{G_1G_2} = ${n(T1, 1)} + \\dfrac{${n(T2, 1)}}{${sci(g1, 3)}} + \\dfrac{${n(T3, 1)}}{${sci(g1 * g2, 3)}} = ${n(Te, 3)}\\ \\text{K}$`,
        `**2.** Sistema completo: $T_{sys} = T_a + T_e = ${n(Ta, 1)} + ${n(Te, 3)} = ${n(Ta + Te, 3)}\\ \\text{K}$`,
        `**3.** $NF$ del receptor: $10\\log_{10}(1 + ${n(Te, 3)}/290) = ${n(dB(1 + Te / T0), 3)}\\ \\text{dB}$`,
      ];
    },
  },
  '3.10': {
    datos: [
      { nombre: 'B', etiqueta: 'Ancho de banda', min: 0.001, max: 1e7, paso: 0.001, valor: 200, unidad: 'kHz' },
      { nombre: 'NF', etiqueta: 'Figura de ruido', min: 0, max: 40, paso: 0.1, valor: 8, unidad: 'dB' },
      { nombre: 'SNR', etiqueta: 'S/N mínima', min: -20, max: 60, paso: 0.1, valor: 12, unidad: 'dB' },
      { nombre: 'R', etiqueta: 'Impedancia de entrada', min: 1, max: 600, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    resolver: ({ B, NF, SNR, R }) => {
      const S = dBm(k * T0) + dB(B * 1e3) + NF + SNR, V = Math.sqrt(lin(S) * 1e-3 * R);
      return [
        `**1.** $S_{min} = ${n(dBm(k * T0))} + 10\\log_{10}(${sci(B * 1e3, 3)}) + ${n(NF, 1)} + ${n(SNR, 1)} = ${n(dBm(k * T0))} + ${n(dB(B * 1e3))} + ${n(NF, 1)} + ${n(SNR, 1)} = ${n(S)}\\ \\text{dBm}$`,
        `**2.** En voltaje sobre $${n(R, 0)}\\ \\Omega$: $V = \\sqrt{P R} = \\sqrt{${sci(lin(S) * 1e-3, 3)} \\times ${n(R, 0)}} = ${volt(V)}$`,
      ];
    },
  },
};
