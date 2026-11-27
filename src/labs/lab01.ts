// Laboratorio 1A (lab01_fourier.m) ejecutable en el navegador.
import { type Parte, rango, sincn, dft, fprintf, diseno, stem, max, linspace } from './herramientas';

const kHz = (v: number) => `${v}e3`;
const ms = (v: number) => `${v}e-3`;

export const partesLab01: Parte[] = [
  {
    id: '1a-sintesis',
    titulo: 'Parte 1: Síntesis de una onda cuadrada (serie de Fourier)',
    descripcion: 'Sume armónicos impares 4V/(nπ)·sin(2πnf₀t) y observe cómo se forma la onda cuadrada y el fenómeno de Gibbs.',
    archivo: 'lab01_fourier.m',
    params: [
      { nombre: 'V', etiqueta: 'Amplitud V', min: 0.5, max: 10, paso: 0.5, valor: 5, unidad: 'V' },
      { nombre: 'f0', etiqueta: 'Frecuencia f₀', min: 0.1, max: 10, paso: 0.1, valor: 1, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'Narm', etiqueta: 'Armónicos impares N', min: 1, max: 100, paso: 1, valor: 9, aMatlab: (v) => `[1 3 9 ${v}]   % la última gráfica usa N` },
    ],
    ejecutar: ({ V, f0, Narm }) => {
      const T0 = 1 / (f0 * 1e3), fs = 200 * f0 * 1e3;           // 200 muestras por periodo (como el .m con f0 = 1 kHz)
      const t = rango(0, 1 / fs, 2 * T0 - 1 / fs);
      const x = t.map((_, n) => V * (2 * (((n * f0 * 1e3) / fs) % 1 < 0.5 ? 1 : 0) - 1));
      const xs = t.map((tt) => {
        let s = 0;
        for (let k = 0; k < Narm; k++) { const n = 2 * k + 1; s += ((4 * V) / (n * Math.PI)) * Math.sin(2 * Math.PI * n * f0 * 1e3 * tt); }
        return s;
      });
      const xm = max(xs);
      const tms = t.map((v) => v * 1e3);
      return {
        graficas: [{
          datos: [
            { x: tms, y: x, name: 'Onda ideal', line: { color: '#000', dash: 'dot', width: 1.2 } },
            { x: tms, y: xs, name: `Suma de ${Narm} armónico(s)`, line: { color: '#0000ff', width: 1.8 } },
          ],
          diseno: diseno(`${Narm} armónico(s) impar(es)`, 't [ms]', 'x(t) [V]', { showlegend: true, yaxis: { range: [-1.4 * V, 1.4 * V] } }),
        }],
        consola: [fprintf('Parte 1: valor máximo con %d armónicos = %.3f V (sobrepico de %.1f %% del salto 2V)', Narm, xm, (100 * (xm - V)) / (2 * V))],
      };
    },
  },
  {
    id: '1a-espectro',
    titulo: 'Partes 2 y 3: Espectro con la FFT (en V y en dBV)',
    descripcion: 'Se muestrea la onda cuadrada y se calcula su espectro con la FFT, igual que fft(x)/N en MATLAB. Pruebe una fs que no sea múltiplo de f₀ y observe la «fuga espectral».',
    archivo: 'lab01_fourier.m',
    params: [
      { nombre: 'V', etiqueta: 'Amplitud V', min: 0.5, max: 10, paso: 0.5, valor: 5, unidad: 'V' },
      { nombre: 'f0', etiqueta: 'Frecuencia f₀', min: 0.5, max: 5, paso: 0.5, valor: 1, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fs', etiqueta: 'Frecuencia de muestreo fs', min: 20, max: 400, paso: 1, valor: 200, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'Nciclos', etiqueta: 'Periodos simulados', min: 1, max: 10, paso: 1, valor: 4 },
    ],
    ejecutar: ({ V, f0, fs, Nciclos }) => {
      const F0 = f0 * 1e3, FS = fs * 1e3, T0 = 1 / F0;
      const t = rango(0, 1 / FS, Nciclos * T0 - 1 / FS);
      const N = t.length;
      if (N > 8000) return { graficas: [], consola: [], error: 'Demasiadas muestras (más de 8000). Reduzca fs o los periodos.' };
      // Igual que el .m: +V en la primera mitad del periodo, −V en la segunda (por número de muestra)
      const x = t.map((_, n) => V * (2 * (((n * F0) / FS) % 1 < 0.5 ? 1 : 0) - 1));
      const fmax = Math.min(30 * F0, FS / 2);
      const K = Math.min(Math.floor(N / 2), Math.ceil((fmax * N) / FS) + 1);
      const X = dft(x, K);
      const A = Array.from(X, (v, k) => (k === 0 ? v : 2 * v));
      const f = A.map((_, k) => (k * FS) / N);
      const nTeo = rango(1, 2, 15).filter((n) => n * F0 <= fmax);
      const consola = ['Parte 2: comparación FFT vs teoría', '  n   f [kHz]   FFT [V]   Teoría [V]'];
      for (let n = 1; n <= 9; n += 2) {
        if (n * F0 > FS / 2) break;
        let idx = 0; f.forEach((ff, i) => { if (Math.abs(ff - n * F0) < Math.abs(f[idx] - n * F0)) idx = i; });
        consola.push(fprintf('  %d   %6.1f    %6.3f    %6.3f', n, f[idx] / 1e3, A[idx], (4 * V) / (n * Math.PI)));
      }
      consola.push(fprintf('Parte 3: la 3.a armónica está %.2f dB por debajo de la fundamental (teoría: 20log10(3) = %.2f dB)', 20 * Math.log10(3), 20 * Math.log10(3)));
      if (Math.abs(FS / F0 - Math.round(FS / F0)) > 1e-9) consola.push('Aviso: fs no es múltiplo de f0 -> aparece fuga espectral (líneas "ensanchadas").');
      const fk = f.map((v) => v / 1e3);
      return {
        graficas: [
          { datos: [...stem(fk.filter((v) => v <= 16 * f0), A.slice(0, fk.filter((v) => v <= 16 * f0).length), 'FFT'),
                    { x: nTeo.filter((n) => n <= 15).map((n) => n * f0), y: nTeo.filter((n) => n <= 15).map((n) => (4 * V) / (n * Math.PI)), mode: 'markers', name: 'Teoría 4V/(nπ)', marker: { color: 'red', size: 11, symbol: 'circle-open', line: { width: 2 } } }],
            diseno: diseno('Espectro de amplitud de la onda cuadrada', 'f [kHz]', 'Amplitud [V]', { showlegend: true }) },
          { datos: [{ x: fk, y: A.map((v) => 20 * Math.log10(v + 2.2e-16)), mode: 'lines', line: { color: '#0072bd' }, name: 'dBV' }],
            diseno: diseno('Espectro de la onda cuadrada en dBV', 'f [kHz]', 'Amplitud [dBV]', { yaxis: { range: [-60, 25] } }) },
        ],
        consola,
      };
    },
  },
  {
    id: '1a-pulsos',
    titulo: 'Parte 4: Tren de pulsos rectangulares (envolvente sinc)',
    descripcion: 'Cambie el ancho τ y el periodo T: los nulos del espectro caen en múltiplos de 1/τ y la separación entre líneas es 1/T.',
    archivo: 'lab01_fourier.m',
    params: [
      { nombre: 'Ap', etiqueta: 'Amplitud del pulso', min: 0.5, max: 5, paso: 0.5, valor: 1, unidad: 'V' },
      { nombre: 'tau', etiqueta: 'Ancho del pulso τ', min: 0.01, max: 1.5, paso: 0.01, valor: 0.1, unidad: 'ms', aMatlab: ms },
      { nombre: 'Tp', etiqueta: 'Periodo T', min: 0.1, max: 2, paso: 0.05, valor: 0.5, unidad: 'ms', aMatlab: ms },
      { nombre: 'nmax', etiqueta: 'Armónicos a graficar', min: 5, max: 80, paso: 1, valor: 30 },
    ],
    ejecutar: ({ Ap, tau, Tp, nmax }) => {
      if (tau >= Tp) return { graficas: [], consola: [], error: 'Error: el ancho τ debe ser menor que el periodo T.' };
      const d = tau / Tp, fp = 1 / Tp;                               // fp en kHz (Tp en ms)
      const tp = linspace(0, 3 * Tp, 1200);
      const xp = tp.map((t) => ((t % Tp) < tau ? Ap : 0));
      const nn = rango(0, 1, nmax);
      const An = nn.map((n) => (n === 0 ? Ap * d : 2 * Ap * d * Math.abs(sincn(n * d))));
      const fenv = linspace(0, nmax * fp, 1000);
      return {
        graficas: [
          { datos: [{ x: tp, y: xp, line: { color: '#0000ff', width: 1.8 } }],
            diseno: diseno(fprintf('Tren de pulsos: τ = %.2f ms, T = %.2f ms (d = %.2f)', tau, Tp, d), 't [ms]', 'x(t) [V]', { yaxis: { range: [-0.2 * Ap, 1.2 * Ap] } }) },
          { datos: [...stem(nn.map((n) => n * fp), An, 'Armónicos'),
                    { x: fenv, y: fenv.map((f) => 2 * Ap * d * Math.abs(sincn(f * tau))), name: 'Envolvente 2Ad|sinc(fτ)|', line: { color: 'red', dash: 'dash' } }],
            diseno: diseno(fprintf('Espectro: nulos cada 1/τ = %.1f kHz', 1 / tau), 'f [kHz]', 'Amplitud [V]', { showlegend: true }) },
        ],
        consola: [fprintf('Parte 4: DC = %.2f V, primer nulo en %.1f kHz, armónico 1 = %.4f V', Ap * d, 1 / tau, An[1]),
                  fprintf('         separación entre líneas = 1/T = %.2f kHz; armónicos antes del primer nulo: %d', fp, Math.ceil(Tp / tau) - 1)],
      };
    },
  },
];
