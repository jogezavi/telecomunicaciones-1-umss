// Laboratorios 5A (lab05a_medios.m) y 5B (lab05b_inalambrico.m) ejecutables en el navegador.
import { type Parte, linspace, fprintf, diseno, randn, fft } from './herramientas';
import { erfc } from '../ejercicios/cap1';

const C = 299792458;
export const cat6 = (f: number) => 1.808 * Math.sqrt(f) + 0.017 * f + 0.2 / Math.sqrt(f);   // dB/100 m, f en MHz
export const rg6 = (f: number) => 0.66 * Math.sqrt(f);
export const fspl = (dkm: number, fMHz: number) => 32.44 + 20 * Math.log10(dkm) + 20 * Math.log10(fMHz);
const asind = (x: number) => (Math.asin(x) * 180) / Math.PI;
const MEDIOS = ['Par trenzado Cat 6', 'Coaxial RG-6', 'Fibra monomodo', 'Fibra multimodo'];

/** Bits pseudoaleatorios idénticos a los del .m (generador lineal congruente). */
function bitsLCG(n: number, semilla: number) {
  let s = semilla;
  return Array.from({ length: n }, () => { s = (1103515245 * s + 12345) % 2 ** 31; return Math.floor(s / 65536) % 2; });
}

export const partesLab05a: Parte[] = [
  {
    id: '5a-atenuacion',
    titulo: 'Parte 1: Atenuación del par trenzado, el coaxial y la fibra',
    descripcion: 'En el cobre la atenuación crece con √f (efecto pelicular): por eso los cables cortos llevan más ancho de banda. La fibra casi no atenúa y no depende de la frecuencia de la señal.',
    archivo: 'lab05a_medios.m',
    params: [
      { nombre: 'L', etiqueta: 'Longitud L', min: 1, max: 2000, paso: 1, valor: 100, unidad: 'm' },
      { nombre: 'f0', etiqueta: 'Frecuencia de interés f₀', min: 1, max: 1000, paso: 1, valor: 100, unidad: 'MHz' },
    ],
    ejecutar: ({ L, f0 }) => {
      const f = Array.from({ length: 400 }, (_, i) => 10 ** ((3 * i) / 399));
      const dentro = f.filter((x) => x <= 250), fuera = f.filter((x) => x > 250);
      return {
        graficas: [{
          datos: [
            { x: dentro, y: dentro.map((x) => (cat6(x) * L) / 100), name: 'Par trenzado Cat 6', line: { color: '#0000ff', width: 2 } },
            { x: fuera, y: fuera.map((x) => (cat6(x) * L) / 100), name: 'Cat 6 fuera de norma', line: { color: '#0000ff', dash: 'dot' } },
            { x: f, y: f.map((x) => (rg6(x) * L) / 100), name: 'Coaxial RG-6', line: { color: 'red', width: 2 } },
            { x: f, y: f.map(() => (0.22 * L) / 1000), name: 'Fibra monomodo (1550 nm)', line: { color: '#00a000', width: 2 } },
            { x: [f0], y: [(cat6(f0) * L) / 100], mode: 'markers', marker: { color: '#000', size: 9 }, showlegend: false },
          ],
          diseno: diseno(fprintf('Atenuación en %.0f m', L), 'f [MHz]', 'Atenuación [dB]', { showlegend: true, xaxis: { type: 'log' }, yaxis: { type: 'log' } }),
        }],
        consola: [
          fprintf('Parte 1: atenuación en %.0f m a %.0f MHz', L, f0),
          fprintf('         Cat 6: %.2f dB | RG-6: %.2f dB | fibra monomodo: %.4f dB', (cat6(f0) * L) / 100, (rg6(f0) * L) / 100, (0.22 * L) / 1000),
          fprintf('         distancia para perder 30 dB: Cat 6 %.0f m | RG-6 %.0f m | fibra %.0f km', (30 / cat6(f0)) * 100, (30 / rg6(f0)) * 100, 30 / 0.22),
        ],
      };
    },
  },
  {
    id: '5a-enlace',
    titulo: 'Parte 2: Bits por un medio guiado — atenuación, distorsión, ruido e interferencia',
    descripcion: 'Los bits pasan por el medio (que atenúa más las frecuencias altas y deforma los pulsos), se les suma ruido y una interferencia, y el receptor decide en el centro de cada bit. Busque la longitud a la que aparecen errores.',
    archivo: 'lab05a_medios.m',
    params: [
      { nombre: 'medio', etiqueta: 'Medio', min: 1, max: 4, paso: 1, valor: 1, opciones: MEDIOS },
      { nombre: 'Lm', etiqueta: 'Longitud', min: 1, max: 5000, paso: 1, valor: 100, unidad: 'm' },
      { nombre: 'Rb', etiqueta: 'Velocidad', min: 1, max: 1000, paso: 1, valor: 100, unidad: 'Mb/s' },
      { nombre: 'sigma', etiqueta: 'Ruido en el receptor σ', min: 0, max: 500, paso: 1, valor: 20, unidad: 'mV' },
      { nombre: 'Ai', etiqueta: 'Interferencia (amplitud)', min: 0, max: 1000, paso: 5, valor: 0, unidad: 'mV' },
      { nombre: 'fi', etiqueta: 'Frecuencia de la interferencia', min: 0.1, max: 500, paso: 0.1, valor: 30, unidad: 'MHz' },
    ],
    ejecutar: ({ medio, Lm, Rb, sigma, Ai, fi }) => {
      const Nb = 64, spb = 16, N = Nb * spb, fs = Rb * spb;
      const bits = bitsLCG(Nb, 1);
      const tx = bits.flatMap((b) => Array(spb).fill(2 * b - 1));
      const fk = Array.from({ length: N }, (_, k) => ((k <= N / 2 ? k : k - N) * fs) / N);
      const H = fk.map((f) => {
        const fa = Math.max(Math.abs(f), 0.01);
        if (medio === 1) return 10 ** ((-cat6(fa) * Lm) / 100 / 20);
        if (medio === 2) return 10 ** ((-rg6(fa) * Lm) / 100 / 20);
        if (medio === 3) return 10 ** ((-0.22 * Lm) / 1000 / 20);
        const dt = (67.63e-9 * Lm) / 1000;
        return 10 ** ((-3 * Lm) / 1000 / 20) * Math.exp(-(((2 * Math.PI * f * 1e6 * dt) / 2) ** 2) / 2);
      });
      const re = Float64Array.from(tx), im = new Float64Array(N);
      fft(re, im);
      for (let k = 0; k < N; k++) { re[k] *= H[k]; im[k] *= H[k]; }
      fft(re, im, true);
      const rx0 = Array.from(re), t = Array.from({ length: N }, (_, n) => n / fs);
      const rx = rx0.map((v, n) => v + (Ai / 1e3) * Math.sin(2 * Math.PI * fi * t[n]) + (sigma / 1e3) * randn());
      const mu = Array.from({ length: Nb }, (_, k) => k * spb + spb / 2);
      const errores = mu.reduce((e, n, k) => e + ((rx[n] > 0 ? 1 : 0) !== bits[k] ? 1 : 0), 0);
      const Arx = mu.reduce((s, n) => s + Math.abs(rx0[n]), 0) / Nb, an = Math.max(Arx, 1e-6);
      const nv = 16 * spb;
      const fp = fk.slice(0, N / 2);
      return {
        graficas: [
          { datos: [{ x: t.slice(0, nv), y: tx.slice(0, nv), name: 'Transmitida', line: { color: '#0000ff', dash: 'dot' } },
                    { x: t.slice(0, nv), y: rx.slice(0, nv).map((v) => v / an), name: 'Recibida / amplitud', line: { color: 'red' } },
                    { x: mu.slice(0, 16).map((n) => t[n]), y: mu.slice(0, 16).map((n) => rx[n] / an), mode: 'markers', name: 'Muestras', marker: { color: '#000', size: 7, symbol: 'circle-open' } }],
            diseno: diseno(fprintf('%s, %.0f m, %.0f Mb/s', MEDIOS[medio - 1], Lm, Rb), 't [µs]', 'V (rx normalizada)', { showlegend: true }) },
          { datos: [{ x: fp, y: H.slice(0, N / 2).map((h) => 20 * Math.log10(h + 1e-30)), line: { color: '#0072bd', width: 2 } }],
            diseno: diseno('Respuesta del medio', 'f [MHz]', '|H(f)| [dB]') },
        ],
        consola: [
          fprintf('Parte 2: %s, %.0f m, %.0f Mb/s', MEDIOS[medio - 1], Lm, Rb),
          fprintf('         atenuación a Rb/2 = %.2f dB; amplitud recibida = %.4f V', -20 * Math.log10(H[Math.round(N / (2 * spb))]), Arx),
          sigma > 0 ? fprintf('         S/N = %.2f dB; BER teórica (sin interferencia) = %.3g', 20 * Math.log10(Arx / (sigma / 1e3)), 0.5 * erfc(Arx / ((sigma / 1e3) * Math.SQRT2))) : '         Sin ruido.',
          fprintf('         errores medidos: %d de %d bits (varía con el ruido)', errores, Nb),
        ],
      };
    },
  },
  {
    id: '5a-fibra',
    titulo: 'Parte 3: Fibra óptica — apertura numérica y dispersión modal',
    descripcion: 'En una fibra multimodo de salto de índice, los rayos que rebotan más recorren más camino y llegan tarde: el pulso se ensancha. Eso limita la velocidad aunque la fibra casi no atenúe.',
    archivo: 'lab05a_medios.m',
    params: [
      { nombre: 'n1', etiqueta: 'Índice del núcleo n₁', min: 1.3, max: 1.7, paso: 0.001, valor: 1.48 },
      { nombre: 'n2', etiqueta: 'Índice del revestimiento n₂', min: 1.3, max: 1.7, paso: 0.001, valor: 1.46 },
      { nombre: 'Lk', etiqueta: 'Longitud', min: 0.01, max: 100, paso: 0.01, valor: 1, unidad: 'km' },
      { nombre: 'tp', etiqueta: 'Ancho del pulso de entrada', min: 0.1, max: 1000, paso: 0.1, valor: 20, unidad: 'ns' },
    ],
    ejecutar: ({ n1, n2, Lk, tp }) => {
      if (n2 >= n1) return { graficas: [], consola: [], error: 'Error: el núcleo debe tener un índice mayor que el revestimiento (n₁ > n₂).' };
      const tc = asind(n2 / n1), AN = Math.sqrt(n1 * n1 - n2 * n2), ta = asind(Math.min(AN, 1));
      const dtm = ((Lk * 1e3 * n1) / C) * (n1 / n2 - 1) * 1e9, ts = Math.sqrt(tp * tp + dtm * dtm);
      const tn = linspace(-3 * ts, 3 * ts, 600);
      return {
        graficas: [{
          datos: [{ x: tn, y: tn.map((x) => Math.exp(-(x * x) / (2 * (tp / 2) ** 2))), name: 'Monomodo (sin dispersión modal)', line: { color: '#00a000', width: 2 } },
                  { x: tn, y: tn.map((x) => (tp / ts) * Math.exp(-(x * x) / (2 * (ts / 2) ** 2))), name: 'Multimodo de salto de índice', line: { color: 'red', width: 2 } }],
          diseno: diseno(fprintf('Pulso tras %.1f km', Lk), 't [ns]', 'Potencia óptica (normalizada)', { showlegend: true }),
        }],
        consola: [
          fprintf('Parte 3: ángulo crítico = %.2f°, AN = %.4f, ángulo de aceptación = %.2f°', tc, AN, ta),
          fprintf('         dispersión modal = %.2f ns; pulso de %.0f ns sale de %.2f ns; Rb máx ≈ %.2f Mb/s', dtm, tp, ts, 1 / (2 * dtm * 1e-9) / 1e6),
        ],
      };
    },
  },
];

export const partesLab05b: Parte[] = [
  {
    id: '5b-presupuesto',
    titulo: 'Parte 1: Presupuesto de un enlace de radio',
    descripcion: 'P_r = P_t + G_t + G_r − FSPL − pérdidas. La pérdida en espacio libre crece 6 dB cada vez que se duplica la distancia o la frecuencia.',
    archivo: 'lab05b_inalambrico.m',
    params: [
      { nombre: 'Pt', etiqueta: 'Potencia del transmisor', min: -20, max: 60, paso: 0.5, valor: 30, unidad: 'dBm' },
      { nombre: 'Gt', etiqueta: 'Ganancia antena Tx', min: 0, max: 60, paso: 0.5, valor: 30, unidad: 'dBi' },
      { nombre: 'Gr', etiqueta: 'Ganancia antena Rx', min: 0, max: 60, paso: 0.5, valor: 30, unidad: 'dBi' },
      { nombre: 'fMHz', etiqueta: 'Frecuencia', min: 1, max: 100000, paso: 1, valor: 7000, unidad: 'MHz' },
      { nombre: 'd', etiqueta: 'Distancia', min: 0.01, max: 1000, paso: 0.01, valor: 40, unidad: 'km' },
      { nombre: 'Lc', etiqueta: 'Pérdidas en cables', min: 0, max: 20, paso: 0.5, valor: 4, unidad: 'dB' },
      { nombre: 'Ll', etiqueta: 'Pérdida por lluvia', min: 0, max: 30, paso: 0.5, valor: 3, unidad: 'dB' },
      { nombre: 'sens', etiqueta: 'Sensibilidad del receptor', min: -130, max: -30, paso: 1, valor: -80, unidad: 'dBm' },
    ],
    ejecutar: ({ Pt, Gt, Gr, fMHz, d, Lc, Ll, sens }) => {
      const L0 = fspl(d, fMHz), Pr = Pt + Gt + Gr - L0 - Lc - Ll;
      const dd = linspace(d / 20, 3 * d, 300);
      return {
        graficas: [{
          datos: [{ x: dd, y: dd.map((x) => Pt + Gt + Gr - fspl(x, fMHz) - Lc - Ll), name: 'Potencia recibida', line: { color: '#0000ff', width: 2 } },
                  { x: [dd[0], dd[dd.length - 1]], y: [sens, sens], name: 'Sensibilidad', line: { color: 'red', dash: 'dash' } },
                  { x: [d], y: [Pr], mode: 'markers', name: 'Su enlace', marker: { color: '#000', size: 10 } }],
          diseno: diseno(fprintf('Enlace de %.0f MHz', fMHz), 'd [km]', 'P_r [dBm]', { showlegend: true }),
        }],
        consola: [
          fprintf('Parte 1: FSPL = %.2f dB; Pr = %.2f dBm; margen = %.2f dB', L0, Pr, Pr - sens),
          fprintf('         distancia máxima (margen 0) = %.1f km', 10 ** ((Pt + Gt + Gr - Lc - Ll - sens - 32.44 - 20 * Math.log10(fMHz)) / 20)),
        ],
      };
    },
  },
  {
    id: '5b-canal',
    titulo: 'Parte 2: Enlace digital con ruido, interferencia y desvanecimiento',
    descripcion: 'Una constelación BPSK (+1 y −1). El ruido la «nubla», la interferencia la hace girar en círculos y el desvanecimiento por multitrayecto la encoge a veces casi a cero.',
    archivo: 'lab05b_inalambrico.m',
    params: [
      { nombre: 'SNRdB', etiqueta: 'Relación señal a ruido S/N', min: -5, max: 30, paso: 0.5, valor: 10, unidad: 'dB' },
      { nombre: 'SIRdB', etiqueta: 'Relación señal a interferencia S/I', min: 0, max: 40, paso: 0.5, valor: 30, unidad: 'dB' },
      { nombre: 'desv', etiqueta: 'Desvanecimiento', min: 0, max: 1, paso: 1, valor: 0, opciones: ['Sin desvanecimiento', 'Rayleigh (multitrayecto)'] },
    ],
    ejecutar: ({ SNRdB, SIRdB, desv }) => {
      const Ns = 400, sg = 10 ** (-SNRdB / 20), Ai = 10 ** (-SIRdB / 20);
      const s = bitsLCG(Ns, 7).map((b) => 2 * b - 1);
      const hRe = new Float64Array(Ns).fill(1), hIm = new Float64Array(Ns);
      if (desv === 1) for (let b = 0; b < Ns; b += 20) { const a = randn() / Math.SQRT2, c = randn() / Math.SQRT2; for (let k = b; k < Math.min(b + 20, Ns); k++) { hRe[k] = a; hIm[k] = c; } }
      const fase0 = 2 * Math.PI * Math.random();
      const rRe: number[] = [], rIm: number[] = [];
      let errores = 0;
      for (let k = 0; k < Ns; k++) {
        const ang = 2 * Math.PI * 0.07 * (k + 1) + fase0;
        const re = hRe[k] * s[k] + Ai * Math.cos(ang) + sg * randn(), im = hIm[k] * s[k] + Ai * Math.sin(ang) + sg * randn();
        rRe.push(re); rIm.push(im);
        const dec = hRe[k] * re + hIm[k] * im >= 0 ? 1 : -1;
        if (dec !== s[k]) errores++;
      }
      const lim = Math.max(2, ...rRe.map(Math.abs), ...rIm.map(Math.abs));
      return {
        graficas: [
          { datos: [{ x: rRe, y: rIm, mode: 'markers', marker: { color: '#0072bd', size: 4 }, name: 'Recibidos' },
                    { x: [-1, 1], y: [0, 0], mode: 'markers', marker: { color: 'red', size: 12, symbol: 'cross' }, name: 'Ideales' }],
            diseno: diseno('Constelación BPSK recibida', 'I', 'Q', { xaxis: { range: [-lim, lim] }, yaxis: { range: [-lim, lim], scaleanchor: 'x' } }) },
          { datos: [{ y: Array.from(hRe, (a, k) => 20 * Math.log10(Math.hypot(a, hIm[k]) + 1e-9)), line: { color: '#0072bd' } }],
            diseno: diseno('Ganancia del canal', 'Símbolo', '|h| [dB]', { yaxis: { range: [-30, 10] } }) },
        ],
        consola: [
          fprintf('Parte 2: S/N = %.1f dB, S/I = %.1f dB, desvanecimiento = %d', SNRdB, SIRdB, desv),
          fprintf('         BER teórica (sólo ruido) = %.3g; errores medidos = %d de %d', 0.5 * erfc(1 / (sg * Math.SQRT2)), errores, Ns),
        ],
      };
    },
  },
  {
    id: '5b-satelites',
    titulo: 'Parte 3: Satélites GEO (Tupak Katari) y LEO (Starlink)',
    descripcion: 'La latencia mínima depende sólo de la altura: la luz tarda lo mismo para cualquier operador. Además se calcula hacia dónde y a qué distancia apuntar al TKSat-1 desde cualquier lugar de Bolivia.',
    archivo: 'lab05b_inalambrico.m',
    params: [
      { nombre: 'h_km', etiqueta: 'Altura del satélite a comparar', min: 200, max: 40000, paso: 10, valor: 550, unidad: 'km' },
      { nombre: 'fGHz', etiqueta: 'Frecuencia del enlace', min: 1, max: 40, paso: 0.5, valor: 12, unidad: 'GHz' },
      { nombre: 'lat', etiqueta: 'Latitud de la estación', min: -23, max: -9, paso: 0.01, valor: -17.39, unidad: '°' },
      { nombre: 'lon', etiqueta: 'Longitud de la estación', min: -70, max: -57, paso: 0.01, valor: -66.16, unidad: '°' },
      { nombre: 'lonsat', etiqueta: 'Posición orbital del GEO', min: -180, max: 180, paso: 0.1, valor: -87.2, unidad: '°' },
    ],
    ejecutar: ({ h_km, fGHz, lat, lon, lonsat }) => {
      const R = 6378.137, r = 42164.17, rad = Math.PI / 180;
      const cg = Math.cos(lat * rad) * Math.cos((lon - lonsat) * rad);
      const dgeo = Math.sqrt(R * R + r * r - 2 * R * r * cg), el = Math.atan((cg - R / r) / Math.sqrt(1 - cg * cg)) / rad;
      const hs = Array.from({ length: 300 }, (_, i) => 10 ** (Math.log10(200) + ((Math.log10(40000) - Math.log10(200)) * i) / 299));
      const rtt = (h: number) => ((4 * h * 1e3) / C) * 1e3;
      const marcas = [480, 550, 8062, 35786];
      return {
        graficas: [
          { datos: [{ x: hs, y: hs.map(rtt), line: { color: '#0000ff', width: 2 }, name: 'RTT mínimo' },
                    { x: marcas, y: marcas.map(rtt), mode: 'markers+text', text: ['Starlink 480', 'Starlink 550', 'MEO', 'GEO (TKSat-1)'], textposition: 'top left', marker: { color: 'red', size: 9 }, name: 'Sistemas' },
                    { x: [h_km], y: [rtt(h_km)], mode: 'markers', marker: { color: '#000', size: 11 }, name: 'Su altura' }],
            diseno: diseno('Latencia por la altura', 'Altura [km]', 'Ida y vuelta mínima [ms]', { xaxis: { type: 'log' } }) },
          { datos: [{ x: hs, y: hs.map((h) => fspl(h, fGHz * 1e3)), line: { color: 'red', width: 2 } }],
            diseno: diseno(fprintf('Pérdida en espacio libre a %.0f GHz', fGHz), 'Altura [km]', 'FSPL [dB]', { xaxis: { type: 'log' } }) },
        ],
        consola: [
          fprintf('Parte 3: satélite a %.0f km: ida y vuelta mínima = %.2f ms; FSPL = %.2f dB', h_km, rtt(h_km), fspl(h_km, fGHz * 1e3)),
          fprintf('         GEO (35786 km): ida y vuelta mínima = %.2f ms; FSPL = %.2f dB', rtt(35786), fspl(35786, fGHz * 1e3)),
          el < 0 ? '         Desde ese lugar el satélite GEO está bajo el horizonte.'
            : fprintf('         TKSat-1 desde (%.2f, %.2f): distancia = %.1f km, elevación = %.2f°, FSPL = %.2f dB', lat, lon, dgeo, el, fspl(dgeo, fGHz * 1e3)),
        ],
      };
    },
  },
];
