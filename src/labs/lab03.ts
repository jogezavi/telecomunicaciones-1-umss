// Laboratorio 3 (lab03_ruido.m) ejecutable en el navegador.
import { type Parte, linspace, fprintf, diseno, randn, fft } from './herramientas';

export const K_BOLTZMANN = 1.380649e-23;
export const T0 = 290;
const kHz = (v: number) => `${v}e3`;
const dBm = (W: number) => 10 * Math.log10(W / 1e-3);
const lin = (d: number) => 10 ** (d / 10);

export const partesLab03: Parte[] = [
  {
    id: '3-termico',
    titulo: 'Parte 1: Ruido térmico de una resistencia',
    descripcion: 'Pn = kTB es la potencia que la resistencia entrega a una carga acoplada; Vn = √(4kTBR) es su voltaje en circuito abierto. El ruido es gaussiano: compare el histograma con la campana.',
    archivo: 'lab03_ruido.m',
    params: [
      { nombre: 'T', etiqueta: 'Temperatura T', min: 1, max: 1000, paso: 1, valor: 290, unidad: 'K' },
      { nombre: 'B', etiqueta: 'Ancho de banda B', min: 0.01, max: 100000, paso: 0.01, valor: 10, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'R', etiqueta: 'Resistencia R', min: 1, max: 1e7, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    ejecutar: ({ T, B, R }) => {
      const Bh = B * 1e3, Pn = K_BOLTZMANN * T * Bh, Vn = Math.sqrt(4 * K_BOLTZMANN * T * Bh * R);
      const v = Array.from({ length: 5000 }, () => Vn * randn());
      const med = Math.sqrt(v.reduce((s, x) => s + x * x, 0) / v.length);
      const esc = Vn < 1e-6 ? 1e9 : Vn < 1e-3 ? 1e6 : 1e3, u = esc === 1e9 ? 'nV' : esc === 1e6 ? 'µV' : 'mV';
      const xs = linspace(-4 * Vn, 4 * Vn, 200);
      return {
        graficas: [
          { datos: [{ x: Array.from({ length: 200 }, (_, i) => (i / (2 * Bh)) * 1e3), y: v.slice(0, 200).map((x) => x * esc), line: { color: '#0000ff', width: 1 } }],
            diseno: diseno('Ruido térmico en el tiempo', 't [ms]', `vₙ [${u}]`) },
          { datos: [{ type: 'histogram', x: v.map((x) => x * esc), histnorm: 'probability density', nbinsx: 40, marker: { color: '#0072bd' }, name: 'Histograma' },
                    { x: xs.map((x) => x * esc), y: xs.map((x) => Math.exp(-(x * x) / (2 * Vn * Vn)) / (Vn * esc * Math.sqrt(2 * Math.PI))), name: 'Gauss', line: { color: 'red', width: 2 } }],
            diseno: diseno('Histograma y campana de Gauss', `vₙ [${u}]`, 'densidad') },
        ],
        consola: [
          fprintf('Parte 1: Pn = kTB = %.4g W = %.2f dBm', Pn, dBm(Pn)),
          fprintf('         Vn = sqrt(4kTBR) = %.4g V (medido en la simulación: %.4g V)', Vn, med),
        ],
      };
    },
  },
  {
    id: '3-filtro',
    titulo: 'Parte 2: La S/N depende del ancho de banda del filtro',
    descripcion: 'Un tono de 10 kHz con ruido blanco. Sólo el ruido que cae dentro del filtro afecta a la señal: N = N₀ + 10·log(B). Achique el filtro y vea aparecer la senoide.',
    archivo: 'lab03_ruido.m',
    params: [
      { nombre: 'S_dBm', etiqueta: 'Potencia de la señal', min: -130, max: -40, paso: 1, valor: -90, unidad: 'dBm' },
      { nombre: 'N0dBm', etiqueta: 'Densidad de ruido N₀', min: -180, max: -100, paso: 1, valor: -140, unidad: 'dBm/Hz' },
      { nombre: 'Bf', etiqueta: 'Ancho de banda del filtro', min: 0.25, max: 200, paso: 0.25, valor: 2, unidad: 'kHz', aMatlab: kHz },
    ],
    ejecutar: ({ S_dBm, N0dBm, Bf }) => {
      const fs = 1.024e6, N = 8192, f0 = 10e3, R = 50, B = Bf * 1e3;
      const As = Math.sqrt(2 * R * lin(S_dBm) * 1e-3), sig = Math.sqrt(lin(N0dBm) * 1e-3 * R * fs / 2);
      const re = new Float64Array(N), im = new Float64Array(N);
      for (let n = 0; n < N; n++) re[n] = As * Math.cos((2 * Math.PI * f0 * n) / fs) + sig * randn();
      const x = Array.from(re);
      fft(re, im);
      const P = Array.from({ length: N / 2 }, (_, k) => (2 * (re[k] ** 2 + im[k] ** 2)) / (N * N) / R);
      const enBanda = (k: number) => { const f = (k * fs) / N; return Math.abs(f - f0) <= B / 2 || Math.abs(f - (fs - f0)) <= B / 2; };
      for (let k = 0; k < N; k++) if (!enBanda(k)) { re[k] = 0; im[k] = 0; }
      fft(re, im, true);
      const y = Array.from(re);
      // S/N medida: ruido aparte, filtrado con el mismo filtro
      const nr = new Float64Array(N), ni = new Float64Array(N);
      for (let n = 0; n < N; n++) nr[n] = sig * randn();
      fft(nr, ni); for (let k = 0; k < N; k++) if (!enBanda(k)) { nr[k] = 0; ni[k] = 0; }
      fft(nr, ni, true);
      const Pr = nr.reduce((s, v) => s + v * v, 0) / N / R;
      const snrTeo = S_dBm - (N0dBm + 10 * Math.log10(B)), snrMed = 10 * Math.log10((lin(S_dBm) * 1e-3) / Pr);
      const fk = P.map((_, k) => (k * fs) / N / 1e3), lim = fk.findIndex((f) => f > 50);
      const t = Array.from({ length: 2000 }, (_, n) => (n / fs) * 1e3);
      return {
        graficas: [
          { datos: [{ x: fk.slice(0, lim), y: P.slice(0, lim).map((p) => dBm(p + 1e-30)), line: { color: '#0000ff', width: 1 }, name: 'Espectro' },
                    { x: [(f0 - B / 2) / 1e3, (f0 - B / 2) / 1e3, (f0 + B / 2) / 1e3, (f0 + B / 2) / 1e3], y: [-160, -60, -60, -160], line: { color: 'red', width: 2 }, name: 'Filtro' }],
            diseno: diseno('Espectro y filtro (rojo)', 'f [kHz]', 'dBm por bin', { yaxis: { range: [-160, -60] } }) },
          { datos: [{ x: t, y: x.slice(0, 2000).map((v) => v * 1e6), name: 'Antes del filtro', line: { color: '#bbbbbb', width: 1 } },
                    { x: t, y: y.slice(0, 2000).map((v) => v * 1e6), name: 'Después del filtro', line: { color: '#0000ff', width: 2 } }],
            diseno: diseno('Señal con ruido', 't [ms]', 'µV', { showlegend: true }) },
        ],
        consola: [
          fprintf('Parte 2: N = N0 + 10log(B) = %.2f dBm; S/N teórica = %.2f dB', N0dBm + 10 * Math.log10(B), snrTeo),
          fprintf('         S/N medida en la simulación = %.2f dB (varía con el ruido aleatorio)', snrMed),
        ],
      };
    },
  },
  {
    id: '3-amplificador',
    titulo: 'Parte 3: Un amplificador degrada la S/N',
    descripcion: 'El amplificador sube por igual la señal y el ruido que recibe, pero además agrega su propio ruido: la S/N baja exactamente la figura de ruido NF.',
    archivo: 'lab03_ruido.m',
    params: [
      { nombre: 'Sin', etiqueta: 'Señal a la entrada', min: -140, max: 0, paso: 1, valor: -90, unidad: 'dBm' },
      { nombre: 'B3', etiqueta: 'Ancho de banda', min: 0.1, max: 100000, paso: 0.1, valor: 200, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'G', etiqueta: 'Ganancia G', min: -20, max: 60, paso: 0.5, valor: 20, unidad: 'dB' },
      { nombre: 'NF', etiqueta: 'Figura de ruido NF', min: 0, max: 20, paso: 0.1, valor: 3, unidad: 'dB' },
    ],
    ejecutar: ({ Sin, B3, G, NF }) => {
      const Nin = dBm(K_BOLTZMANN * T0 * B3 * 1e3), Sout = Sin + G, Nout = Nin + G + NF;
      return {
        graficas: [{
          datos: [{ type: 'bar', name: 'Señal [dBm]', x: ['Entrada', 'Salida'], y: [Sin, Sout], marker: { color: '#0072bd' } },
                  { type: 'bar', name: 'Ruido [dBm]', x: ['Entrada', 'Salida'], y: [Nin, Nout], marker: { color: '#d95319' } }],
          diseno: diseno(fprintf('G = %d dB, NF = %.1f dB', G, NF), '', 'dBm', { showlegend: true, barmode: 'group' }),
        }],
        consola: [
          fprintf('Parte 3: entrada: S = %.2f dBm, N = %.2f dBm, S/N = %.2f dB', Sin, Nin, Sin - Nin),
          fprintf('         salida:  S = %.2f dBm, N = %.2f dBm, S/N = %.2f dB', Sout, Nout, Sout - Nout),
          fprintf('         F = %.4f, Te = %.1f K', lin(NF), T0 * (lin(NF) - 1)),
        ],
      };
    },
  },
  {
    id: '3-friis',
    titulo: 'Parte 4: Cadena de recepción — fórmula de Friis',
    descripcion: 'F = F₁ + (F₂−1)/G₁ + (F₃−1)/(G₁G₂). La primera etapa domina: ponga una pérdida (ganancia negativa) o una NF alta en la etapa 1 y vea cómo se dispara el total.',
    archivo: 'lab03_ruido.m',
    params: [
      { nombre: 'G1', etiqueta: 'Etapa 1: ganancia', min: -30, max: 60, paso: 0.5, valor: 20, unidad: 'dB' },
      { nombre: 'NF1', etiqueta: 'Etapa 1: NF', min: 0, max: 30, paso: 0.1, valor: 1, unidad: 'dB' },
      { nombre: 'G2', etiqueta: 'Etapa 2: ganancia', min: -30, max: 60, paso: 0.5, valor: -6, unidad: 'dB' },
      { nombre: 'NF2', etiqueta: 'Etapa 2: NF', min: 0, max: 30, paso: 0.1, valor: 7, unidad: 'dB' },
      { nombre: 'G3', etiqueta: 'Etapa 3: ganancia', min: -30, max: 60, paso: 0.5, valor: 30, unidad: 'dB' },
      { nombre: 'NF3', etiqueta: 'Etapa 3: NF', min: 0, max: 30, paso: 0.1, valor: 10, unidad: 'dB' },
    ],
    ejecutar: ({ G1, NF1, G2, NF2, G3, NF3 }) => {
      const G = [G1, G2, G3].map(lin), F = [NF1, NF2, NF3].map(lin);
      const aporte = [F[0], (F[1] - 1) / G[0], (F[2] - 1) / (G[0] * G[1])];
      const acum = aporte.map((_, i) => aporte.slice(0, i + 1).reduce((a, b) => a + b, 0));
      const Ft = acum[2];
      return {
        graficas: [
          { datos: [{ type: 'bar', x: ['Etapa 1', 'Etapa 2', 'Etapa 3'], y: aporte, marker: { color: '#0072bd' } }],
            diseno: diseno('Aporte de cada etapa al factor F', '', 'Aporte') },
          { datos: [{ x: [1, 2, 3], y: acum.map((v) => 10 * Math.log10(v)), mode: 'lines+markers', line: { color: '#0072bd', width: 2 }, marker: { size: 9 } }],
            diseno: diseno(fprintf('NF total = %.3f dB', 10 * Math.log10(Ft)), 'Etapas incluidas', 'NF acumulada [dB]', { xaxis: { dtick: 1 } }) },
        ],
        consola: [
          fprintf('Parte 4: aportes = %.4f + %.5f + %.5f', ...aporte),
          fprintf('         F total = %.4f -> NF = %.3f dB, Te = %.1f K', Ft, 10 * Math.log10(Ft), T0 * (Ft - 1)),
        ],
      };
    },
  },
  {
    id: '3-sensibilidad',
    titulo: 'Parte 5: Sensibilidad de un receptor',
    descripcion: 'La señal más débil que el receptor puede demodular: S_min = −174 dBm/Hz + 10·log(B) + NF + (S/N)_min. Cada vez que el ancho de banda se multiplica por 10, la sensibilidad empeora 10 dB.',
    archivo: 'lab03_ruido.m',
    params: [
      { nombre: 'B5', etiqueta: 'Ancho de banda', min: 0.01, max: 100000, paso: 0.01, valor: 200, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'NF5', etiqueta: 'Figura de ruido', min: 0, max: 30, paso: 0.1, valor: 8, unidad: 'dB' },
      { nombre: 'SNRmin', etiqueta: 'S/N mínima para demodular', min: -10, max: 50, paso: 0.5, valor: 12, unidad: 'dB' },
    ],
    ejecutar: ({ B5, NF5, SNRmin }) => {
      const base = dBm(K_BOLTZMANN * T0), Smin = base + 10 * Math.log10(B5 * 1e3) + NF5 + SNRmin;
      const Bs = Array.from({ length: 200 }, (_, i) => 10 ** (3 + (5 * i) / 199));
      return {
        graficas: [{
          datos: [{ x: Bs, y: Bs.map((b) => base + 10 * Math.log10(b) + NF5 + SNRmin), line: { color: '#0000ff', width: 2 }, name: 'S_min' },
                  { x: [B5 * 1e3], y: [Smin], mode: 'markers', marker: { color: 'red', size: 11 }, name: 'Su receptor' }],
          diseno: diseno(fprintf('Sensibilidad con NF = %.1f dB y S/N = %.1f dB', NF5, SNRmin), 'Ancho de banda [Hz]', 'S_min [dBm]', { xaxis: { type: 'log' } }),
        }],
        consola: [fprintf('Parte 5: Smin = -174 + 10log(B) + NF + S/N = %.2f dBm (%.4g V en 50 ohm)', Smin, Math.sqrt(lin(Smin) * 1e-3 * 50))],
      };
    },
  },
];
