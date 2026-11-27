// Laboratorio 2 (lab02_conceptos.m) ejecutable en el navegador.
import { type Parte, linspace, sincn, dft, fprintf, diseno, stem, max } from './herramientas';

const kHz = (v: number) => `${v}e3`;
const us = (v: number) => `${v}e-6`;
const dBm = (W: number) => 10 * Math.log10(W / 1e-3);

export const partesLab02: Parte[] = [
  {
    id: '2-potencia',
    titulo: 'Parte 1: Valor eficaz, potencia y PAPR de una señal compuesta',
    descripcion: 'x(t) = V₀ + A₁cos(2πf₁t) + A₂cos(2πf₂t). Las potencias de las componentes se suman; las amplitudes no. Compare el valor eficaz medido con la teoría.',
    archivo: 'lab02_conceptos.m',
    params: [
      { nombre: 'V0', etiqueta: 'Componente continua V₀', min: -5, max: 5, paso: 0.1, valor: 2, unidad: 'V' },
      { nombre: 'A1', etiqueta: 'Amplitud del tono 1', min: 0, max: 10, paso: 0.1, valor: 3, unidad: 'V' },
      { nombre: 'f1', etiqueta: 'Frecuencia del tono 1', min: 1, max: 20, paso: 1, valor: 1, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'A2', etiqueta: 'Amplitud del tono 2', min: 0, max: 10, paso: 0.1, valor: 4, unidad: 'V' },
      { nombre: 'f2', etiqueta: 'Frecuencia del tono 2', min: 1, max: 20, paso: 1, valor: 3, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'R', etiqueta: 'Carga R', min: 1, max: 600, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    ejecutar: ({ V0, A1, f1, A2, f2, R }) => {
      const t = Array.from({ length: 1000 }, (_, i) => i / 1e6);           // 1 ms
      const x = t.map((tt) => V0 + A1 * Math.cos(2 * Math.PI * f1 * 1e3 * tt) + A2 * Math.cos(2 * Math.PI * f2 * 1e3 * tt));
      const Vrms = Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
      const Vteo = f1 === f2 ? Math.sqrt(V0 ** 2 + (A1 + A2) ** 2 / 2) : Math.sqrt(V0 ** 2 + A1 ** 2 / 2 + A2 ** 2 / 2);
      const P = (Vrms * Vrms) / R, Vp = max(x.map(Math.abs)), papr = 10 * Math.log10((Vp * Vp) / (Vrms * Vrms));
      const tms = t.map((v) => v * 1e3);
      return {
        graficas: [
          { datos: [{ x: tms, y: x, name: 'x(t)', line: { color: '#0000ff' } },
                    { x: [0, 1], y: [Vrms, Vrms], name: '+Vrms', line: { color: 'red', dash: 'dash' } },
                    { x: [0, 1], y: [-Vrms, -Vrms], name: '−Vrms', line: { color: 'red', dash: 'dash' } }],
            diseno: diseno('Señal y su valor eficaz (rojo)', 't [ms]', 'x(t) [V]') },
          { datos: [{ type: 'bar', x: ['DC', `Tono 1 (${f1} kHz)`, `Tono 2 (${f2} kHz)`],
                      y: [V0 ** 2, A1 ** 2 / 2, A2 ** 2 / 2].map((v) => (v / R) * 1e3), marker: { color: '#0072bd' } }],
            diseno: diseno('Potencia de cada componente (se suman)', '', 'Potencia [mW]') },
        ],
        consola: [
          fprintf('Parte 1: Vrms medido = %.4f V (teoría %.4f V)', Vrms, Vteo),
          fprintf('         P = %.4f W = %.2f dBm; Vpico = %.3f V; PAPR = %.2f dB', P, dBm(P), Vp, papr),
          ...(f1 === f2 ? ['         Aviso: f1 = f2, los dos tonos se suman en amplitud (están en fase).'] : []),
        ],
      };
    },
  },
  {
    id: '2-anchobanda',
    titulo: 'Parte 2: ¿Cuánto ancho de banda ocupa un pulso?',
    descripcion: 'Se integra la energía del espectro |X(f)|² = (Aτ·sinc(fτ))² y se buscan las frecuencias que contienen el 90 % y el 99 % de la energía. Compárelas con el primer nulo (1/τ).',
    archivo: 'lab02_conceptos.m',
    params: [
      { nombre: 'Ap', etiqueta: 'Amplitud', min: 0.1, max: 10, paso: 0.1, valor: 1, unidad: 'V' },
      { nombre: 'tau', etiqueta: 'Ancho del pulso τ', min: 0.01, max: 100, paso: 0.01, valor: 1, unidad: 'µs', aMatlab: us },
    ],
    ejecutar: ({ Ap, tau }) => {
      const T = tau * 1e-6, Nf = 200001;
      const df = 50 / T / (Nf - 1);
      let acc = 0, prev = (Ap * T) ** 2, B90 = NaN, B99 = NaN;
      const Etot = Ap * Ap * T;
      for (let i = 1; i < Nf; i++) {                        // cumtrapz, igual que en MATLAB
        const f = i * df, s = (Ap * T * sincn(f * T)) ** 2;
        acc += ((prev + s) / 2) * df; prev = s;
        const frac = (2 * acc) / Etot;
        if (Number.isNaN(B90) && frac >= 0.9) B90 = f;
        if (Number.isNaN(B99) && frac >= 0.99) { B99 = f; break; }
      }
      const fn = linspace(0, 15, 3001);                      // eje en f·τ
      return {
        graficas: [{
          datos: [{ x: fn, y: fn.map((u) => 10 * Math.log10(sincn(u) ** 2 + 1e-12)), name: 'Espectro de energía', line: { color: '#0000ff' } },
                  { x: [1, 1], y: [-60, 0], name: 'Nulo', line: { color: '#000', dash: 'dash' } },
                  { x: [B90 * T, B90 * T], y: [-60, 0], name: '90 %', line: { color: '#00a000', dash: 'dash' } },
                  { x: [B99 * T, B99 * T], y: [-60, 0], name: '99 %', line: { color: 'red', dash: 'dash' } }],
          diseno: diseno('Definiciones de ancho de banda', 'f · τ', '|X(f)|² [dB]', { showlegend: true, yaxis: { range: [-60, 2] } }),
        }],
        consola: [
          fprintf('Parte 2: B nulo = %.4g Hz, B 90 %% = %.4g Hz, B 99 %% = %.4g Hz', 1 / T, B90, B99),
          fprintf('         (en múltiplos de 1/tau: %.3f, %.3f y %.3f)', 1, B90 * T, B99 * T),
        ],
      };
    },
  },
  {
    id: '2-canalrc',
    titulo: 'Parte 3: Distorsión lineal — una onda cuadrada por un canal RC',
    descripcion: 'Cada armónico se atenúa por |H(f)| y se retrasa por la fase de H(f). Baje f_c y observe cómo se redondean los flancos.',
    archivo: 'lab02_conceptos.m',
    params: [
      { nombre: 'Vq', etiqueta: 'Amplitud de la cuadrada', min: 0.1, max: 10, paso: 0.1, valor: 1, unidad: 'V' },
      { nombre: 'fq', etiqueta: 'Frecuencia de la cuadrada', min: 0.1, max: 100, paso: 0.1, valor: 1, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fc', etiqueta: 'Frecuencia de corte del canal f_c', min: 0.05, max: 100, paso: 0.05, valor: 1, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'Narm', etiqueta: 'Armónicos impares sumados', min: 1, max: 200, paso: 1, valor: 49 },
    ],
    ejecutar: ({ Vq, fq, fc, Narm }) => {
      const F = fq * 1e3, tq = linspace(0, 2 / F, 2000);
      const nn = Array.from({ length: Narm }, (_, k) => 2 * k + 1);
      const Hm = nn.map((n) => 1 / Math.hypot(1, (n * fq) / fc)), Hf = nn.map((n) => -Math.atan((n * fq) / fc));
      const bn = nn.map((n) => (4 * Vq) / (n * Math.PI));
      const xin = tq.map((t) => nn.reduce((s, n, k) => s + bn[k] * Math.sin(2 * Math.PI * n * F * t), 0));
      const yout = tq.map((t) => nn.reduce((s, n, k) => s + bn[k] * Hm[k] * Math.sin(2 * Math.PI * n * F * t + Hf[k]), 0));
      const k8 = Math.min(8, Narm);
      const consola = ['Parte 3: armónico   entrada [V]   |H|      salida [V]   fase [grados]'];
      for (let k = 0; k < Math.min(3, Narm); k++)
        consola.push(fprintf('         n = %d       %.4f       %.4f   %.4f       %.2f', nn[k], bn[k], Hm[k], bn[k] * Hm[k], (Hf[k] * 180) / Math.PI));
      return {
        graficas: [
          { datos: [{ x: tq.map((v) => v * 1e3), y: xin, name: 'Entrada', line: { color: '#0000ff', dash: 'dot' } },
                    { x: tq.map((v) => v * 1e3), y: yout, name: 'Salida del canal', line: { color: 'red', width: 2 } }],
            diseno: diseno(fprintf('Canal RC con f_c = %.2f kHz', fc), 't [ms]', 'V', { showlegend: true }) },
          { datos: [...stem(nn.slice(0, k8).map((n) => n * fq), bn.slice(0, k8), 'Entrada', '#0000ff'),
                    ...stem(nn.slice(0, k8).map((n) => n * fq + fq * 0.15), bn.slice(0, k8).map((b, k) => b * Hm[k]), 'Salida', 'red')],
            diseno: diseno('Espectro: entrada (azul) y salida (rojo)', 'f [kHz]', 'Amplitud [V]') },
        ],
        consola,
      };
    },
  },
  {
    id: '2-nolineal',
    titulo: 'Parte 4: Distorsión no lineal — armónicos e intermodulación',
    descripcion: 'Un amplificador real: y = a₁x + a₂x² + a₃x³, con dos tonos de entrada. a₂ genera productos de 2.º orden (f₂−f₁, f₁+f₂, 2f₁); a₃ genera los de 3.er orden (2f₁−f₂, 2f₂−f₁), que caen junto a la señal.',
    archivo: 'lab02_conceptos.m',
    params: [
      { nombre: 'a1', etiqueta: 'Ganancia lineal a₁', min: 0.1, max: 100, paso: 0.1, valor: 10 },
      { nombre: 'a2', etiqueta: 'Coeficiente a₂ (2.º orden)', min: -50, max: 50, paso: 0.1, valor: 1 },
      { nombre: 'a3', etiqueta: 'Coeficiente a₃ (3.er orden)', min: -50, max: 50, paso: 0.1, valor: -5 },
      { nombre: 'Ae', etiqueta: 'Amplitud de cada tono', min: 0.001, max: 1, paso: 0.001, valor: 0.1, unidad: 'V' },
      { nombre: 'fa', etiqueta: 'Tono f₁', min: 1, max: 30, paso: 1, valor: 10, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fb', etiqueta: 'Tono f₂', min: 1, max: 30, paso: 1, valor: 11, unidad: 'kHz', aMatlab: kHz },
    ],
    ejecutar: ({ a1, a2, a3, Ae, fa, fb }) => {
      if (fa === fb) return { graficas: [], consola: [], error: 'Error: use dos frecuencias distintas.' };
      const N = 200, t = Array.from({ length: N }, (_, i) => i / 200e3);
      const x = t.map((tt) => Ae * Math.cos(2 * Math.PI * fa * 1e3 * tt) + Ae * Math.cos(2 * Math.PI * fb * 1e3 * tt));
      const y = x.map((v) => a1 * v + a2 * v * v + a3 * v ** 3);
      const Y = Array.from(dft(y, N / 2), (v, k) => (k === 0 ? v : 2 * v));
      const fund = Y[fa];
      const dBc = (v: number) => 20 * Math.log10(v / fund + 1e-12);
      const lista: [string, number][] = [['f1', fa], ['f2', fb], ['2f1-f2', 2 * fa - fb], ['2f2-f1', 2 * fb - fa], ['f2-f1', fb - fa], ['f1+f2', fa + fb], ['2f1', 2 * fa], ['3f1', 3 * fa]];
      const consola = ['Parte 4: componentes de salida (relativas a la fundamental)'];
      for (const [nom, fk] of lista)
        if (fk > 0 && fk < 100) consola.push(fprintf('         %-7s %5.0f kHz: %.5f V  (%7.2f dBc)', nom, fk, Y[Math.round(fk)], dBc(Y[Math.round(fk)])));
      consola.push(fprintf('         Teoría: fundamental = %.5f V, IM3 = %.5f V', a1 * Ae + (9 / 4) * a3 * Ae ** 3, (3 / 4) * Math.abs(a3) * Ae ** 3));
      const xs = linspace(-3 * Ae, 3 * Ae, 200);
      const fk = Y.map((_, k) => k);
      return {
        graficas: [
          { datos: [{ x: xs, y: xs.map((v) => a1 * v + a2 * v * v + a3 * v ** 3), name: 'Real', line: { color: '#0000ff' } },
                    { x: xs, y: xs.map((v) => a1 * v), name: 'Lineal ideal', line: { color: '#000', dash: 'dot' } }],
            diseno: diseno('Curva de transferencia', 'x [V]', 'y [V]', { showlegend: true }) },
          { datos: [{ x: fk.flatMap((f) => [f, f, null]), y: Y.flatMap((v) => [-100, Math.max(-100, dBc(v)), null]), mode: 'lines', line: { color: '#0072bd' }, hoverinfo: 'skip' },
                    { x: fk.filter((_, k) => dBc(Y[k]) > -100), y: Y.map(dBc).filter((v) => v > -100), mode: 'markers', marker: { color: '#0072bd', size: 7 } }],
            diseno: diseno('Espectro de salida', 'f [kHz]', 'dBc', { yaxis: { range: [-100, 5] } }) },
        ],
        consola,
      };
    },
  },
  {
    id: '2-capacidad',
    titulo: 'Parte 5: Capacidad de canal — Nyquist/Hartley y Shannon',
    descripcion: 'Shannon: C = B·log₂(1 + S/N) es el máximo teórico. Nyquist/Hartley: R = 2B·log₂M con M niveles (sin ruido). Busque qué limita al sistema.',
    archivo: 'lab02_conceptos.m',
    params: [
      { nombre: 'B', etiqueta: 'Ancho de banda B', min: 0.1, max: 100000, paso: 0.1, valor: 3.1, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'SNRdB', etiqueta: 'Relación S/N', min: -10, max: 80, paso: 0.5, valor: 30, unidad: 'dB' },
      { nombre: 'M', etiqueta: 'Niveles por símbolo M', min: 2, max: 4096, paso: 1, valor: 16 },
      { nombre: 'Rbobj', etiqueta: 'Velocidad deseada', min: 0.1, max: 1e6, paso: 0.1, valor: 56, unidad: 'kb/s', aMatlab: kHz },
    ],
    ejecutar: ({ B, SNRdB, M, Rbobj }) => {
      const Bh = B * 1e3, C = Bh * Math.log2(1 + 10 ** (SNRdB / 10)), Rn = 2 * Bh * Math.log2(M);
      const snrReq = 10 * Math.log10(2 ** ((Rbobj * 1e3) / Bh) - 1);
      const sn = Array.from({ length: 121 }, (_, i) => i * 0.5);
      return {
        graficas: [{
          datos: [{ x: sn, y: sn.map((s) => (Bh * Math.log2(1 + 10 ** (s / 10))) / 1e3), name: 'Shannon', line: { color: '#0000ff', width: 2 } },
                  { x: [SNRdB], y: [C / 1e3], mode: 'markers', name: 'Su canal', marker: { color: 'red', size: 11 } },
                  { x: [0, 60], y: [Rn / 1e3, Rn / 1e3], name: `Nyquist con M = ${M}`, line: { color: '#00a000', dash: 'dash' } }],
          diseno: diseno(fprintf('Capacidad de Shannon con B = %.0f Hz', Bh), 'S/N [dB]', 'C [kb/s]', { showlegend: true }),
        }],
        consola: [
          fprintf('Parte 5: Shannon C = %.1f b/s; Nyquist/Hartley con M = %d: %.1f b/s', C, M, Rn),
          fprintf('         S/N necesaria para %.0f b/s: %.2f dB', Rbobj * 1e3, snrReq),
          Rn > C ? '         Con ese M se supera el límite de Shannon: habría muchos errores (el ruido manda).'
                 : '         Con ese M no se alcanza el límite de Shannon: se podría usar un M mayor.',
        ],
      };
    },
  },
];
