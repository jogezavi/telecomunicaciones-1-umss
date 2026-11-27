// Laboratorios 4A (lab04a_am.m) y 4B (lab04b_fm.m) ejecutables en el navegador.
import { type Parte, linspace, fprintf, diseno, stem, dft } from './herramientas';

const kHz = (v: number) => `${v}e3`;
const us = (v: number) => `${v}e-6`;

/** Función de Bessel de primera especie Jn(x) por la integral de Bessel (Simpson, 2000 intervalos). */
export function besselj(nOrden: number, x: number) {
  const n = Math.abs(nOrden), M = 2000, h = Math.PI / M;
  let s = 0;
  for (let i = 0; i <= M; i++) {
    const tau = i * h, f = Math.cos(n * tau - x * Math.sin(tau));
    s += (i === 0 || i === M ? 1 : i % 2 ? 4 : 2) * f;
  }
  const J = (s * h) / 3 / Math.PI;
  return nOrden < 0 && n % 2 ? -J : J;
}

/** Espectro unilateral de amplitud 2|X|/N en bins de 1 kHz (N = 2000, fs = 2 MHz), hasta kmax. */
const espectro1k = (x: number[], kmax: number) => Array.from(dft(x, kmax + 1), (v) => 2 * v);

export const partesLab04a: Parte[] = [
  {
    id: '4a-am',
    titulo: 'Parte 1: Señal AM — envolvente, espectro y potencias',
    descripcion: 's(t) = A_c[1 + m·cos(2πf_m t)]·cos(2πf_c t). Suba m por encima de 1 para ver la sobremodulación.',
    archivo: 'lab04a_am.m',
    params: [
      { nombre: 'Ac', etiqueta: 'Amplitud de la portadora A_c', min: 0.1, max: 50, paso: 0.1, valor: 10, unidad: 'V' },
      { nombre: 'm', etiqueta: 'Índice de modulación m', min: 0, max: 1.5, paso: 0.05, valor: 0.5 },
      { nombre: 'fc', etiqueta: 'Portadora f_c', min: 20, max: 400, paso: 1, valor: 100, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fm', etiqueta: 'Moduladora f_m', min: 1, max: 15, paso: 1, valor: 5, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'R', etiqueta: 'Carga R', min: 1, max: 600, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    ejecutar: ({ Ac, m, fc, fm, R }) => {
      if (fm >= fc) return { graficas: [], consola: [], error: 'Error: f_m debe ser menor que f_c.' };
      const N = 2000, fs = 2e6, t = Array.from({ length: N }, (_, i) => i / fs);
      const env = t.map((tt) => Ac * (1 + m * Math.cos(2 * Math.PI * fm * 1e3 * tt)));
      const s = t.map((tt, i) => env[i] * Math.cos(2 * Math.PI * fc * 1e3 * tt));
      const S = espectro1k(s, fc + 4 * fm);
      const Pc = (Ac * Ac) / (2 * R), Pbl = (m * Ac / 2) ** 2 / (2 * R), Pt = Pc + 2 * Pbl;
      const Pmed = s.reduce((a, v) => a + v * v, 0) / N / R;
      const vis = t.map((tt, i) => i).filter((i) => t[i] <= 2 / (fm * 1e3));
      const tms = vis.map((i) => t[i] * 1e3);
      const ks = Array.from({ length: 8 * fm + 1 }, (_, i) => fc - 4 * fm + i);
      const consola = [
        fprintf('Parte 1: componentes: %.0f kHz -> %.3f V, %.0f kHz -> %.3f V, %.0f kHz -> %.3f V', fc - fm, S[fc - fm], fc, S[fc], fc + fm, S[fc + fm]),
        fprintf('         Vmax = %.2f V, Vmin = %.2f V, ancho de banda = %.0f kHz', Ac * (1 + m), Ac * (1 - m), 2 * fm),
        fprintf('         Pc = %.4f W, Pbl = %.4f W c/u, Pt = %.4f W (medida: %.4f W), eficiencia = %.2f %%', Pc, Pbl, Pt, Pmed, (100 * 2 * Pbl) / Pt),
      ];
      if (m > 1) consola.push('         ¡SOBREMODULACIÓN! La envolvente se corta y aparece distorsión.');
      return {
        graficas: [
          { datos: [{ x: tms, y: vis.map((i) => s[i]), name: 'AM', line: { color: '#0000ff', width: 1 } },
                    { x: tms, y: vis.map((i) => env[i]), name: 'Envolvente', line: { color: 'red', dash: 'dash' } },
                    { x: tms, y: vis.map((i) => -env[i]), name: '−Envolvente', line: { color: 'red', dash: 'dash' } }],
            diseno: diseno(fprintf('Señal AM, m = %.2f (envolvente en rojo)', m), 't [ms]', 'V') },
          { datos: stem(ks, ks.map((k) => S[k]), 'Espectro'), diseno: diseno('Espectro de la señal AM', 'f [kHz]', 'Amplitud [V]') },
        ],
        consola,
      };
    },
  },
  {
    id: '4a-detector',
    titulo: 'Parte 2: Detector de envolvente (diodo + RC)',
    descripcion: 'El diodo carga el capacitor en cada pico y el RC lo descarga entre picos. RC pequeño: mucho rizado. RC grande: la salida no alcanza a bajar con la envolvente (recorte diagonal).',
    archivo: 'lab04a_am.m',
    params: [
      { nombre: 'Ad', etiqueta: 'Amplitud de la portadora', min: 0.1, max: 10, paso: 0.1, valor: 1, unidad: 'V' },
      { nombre: 'md', etiqueta: 'Índice de modulación', min: 0.05, max: 1, paso: 0.05, valor: 0.8 },
      { nombre: 'fcd', etiqueta: 'Portadora', min: 50, max: 1000, paso: 10, valor: 500, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fmd', etiqueta: 'Moduladora', min: 0.5, max: 10, paso: 0.1, valor: 2, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'RC', etiqueta: 'Constante de tiempo RC', min: 1, max: 500, paso: 1, valor: 40, unidad: 'µs', aMatlab: us },
    ],
    ejecutar: ({ Ad, md, fcd, fmd, RC }) => {
      const Fc = fcd * 1e3, Fm = fmd * 1e3, fs = 100 * Fc, Nn = Math.floor((2 / Fm) * fs + 1e-9) + 1;
      if (Nn > 400000) return { graficas: [], consola: [], error: 'Demasiadas muestras: suba f_m o baje f_c.' };
      const a = Math.exp(-1 / (fs * RC * 1e-6));
      const x = new Float64Array(Nn), y = new Float64Array(Nn), env = new Float64Array(Nn);
      for (let n = 0; n < Nn; n++) {
        const t = n / fs;
        env[n] = Ad * (1 + md * Math.cos(2 * Math.PI * Fm * t));
        x[n] = env[n] * Math.cos(2 * Math.PI * Fc * t);
        y[n] = n === 0 ? 0 : Math.max(x[n], y[n - 1] * a);
      }
      let se = 0, cnt = 0;
      for (let n = 0; n < Nn; n++) if (n / fs >= 1 / Fm) { se += (y[n] - env[n]) ** 2; cnt++; }
      const err = (Math.sqrt(se / cnt) / Ad) * 100;
      const RCmax = Math.sqrt(1 - Math.min(md, 0.999) ** 2) / (2 * Math.PI * Fm * md);
      const paso = Math.max(1, Math.floor(Nn / 4000));         // reducir puntos para dibujar
      const idx = Array.from({ length: Math.ceil(Nn / paso) }, (_, i) => i * paso);
      const tms = idx.map((n) => (n / fs) * 1e3);
      const veredicto = RC * 1e-6 > RCmax ? '-> RC demasiado grande: recorte diagonal'
        : RC * 1e-6 < 10 / Fc ? '-> RC pequeño frente a 1/fc: rizado grande' : '-> RC adecuado';
      return {
        graficas: [{
          datos: [{ x: tms, y: idx.map((n) => x[n]), name: 'Señal AM', line: { color: '#c0c0c0', width: 1 } },
                  { x: tms, y: idx.map((n) => env[n]), name: 'Envolvente ideal', line: { color: '#000', dash: 'dash' } },
                  { x: tms, y: idx.map((n) => y[n]), name: 'Salida del detector', line: { color: 'red', width: 2 } }],
          diseno: diseno(fprintf('Detector de envolvente con RC = %.1f µs', RC), 't [ms]', 'V', { showlegend: true }),
        }],
        consola: [
          fprintf('Parte 2: 1/fc = %.2f us; RC = %.2f us; RC máximo (sin recorte diagonal) = %.2f us', 1e6 / Fc, RC, RCmax * 1e6),
          fprintf('         error eficaz respecto a la envolvente = %.2f %%  %s', err, veredicto),
        ],
      };
    },
  },
  {
    id: '4a-bandalateral',
    titulo: 'Parte 3: AM, DSB-SC y SSB — potencia y ancho de banda',
    descripcion: 'La misma información con tres modulaciones de amplitud. DSB-SC elimina la portadora; SSB (método de fase) además elimina una banda lateral.',
    archivo: 'lab04a_am.m',
    params: [
      { nombre: 'Ac3', etiqueta: 'Amplitud de la portadora', min: 0.1, max: 50, paso: 0.1, valor: 10, unidad: 'V' },
      { nombre: 'm3', etiqueta: 'Índice de modulación', min: 0.05, max: 1, paso: 0.05, valor: 0.8 },
      { nombre: 'fc3', etiqueta: 'Portadora', min: 20, max: 400, paso: 1, valor: 100, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fm3', etiqueta: 'Moduladora', min: 1, max: 15, paso: 1, valor: 5, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'R3', etiqueta: 'Carga', min: 1, max: 600, paso: 1, valor: 50, unidad: 'Ω' },
    ],
    ejecutar: ({ Ac3, m3, fc3, fm3, R3 }) => {
      if (fm3 >= fc3) return { graficas: [], consola: [], error: 'Error: f_m debe ser menor que f_c.' };
      const N = 2000, fs = 2e6, t = Array.from({ length: N }, (_, i) => i / fs);
      const wc = 2 * Math.PI * fc3 * 1e3, wm = 2 * Math.PI * fm3 * 1e3;
      const am = t.map((tt) => Ac3 * (1 + m3 * Math.cos(wm * tt)) * Math.cos(wc * tt));
      const dsb = t.map((tt) => Ac3 * m3 * Math.cos(wm * tt) * Math.cos(wc * tt));
      const ssb = t.map((tt) => ((Ac3 * m3) / 2) * (Math.cos(wm * tt) * Math.cos(wc * tt) - Math.sin(wm * tt) * Math.sin(wc * tt)));
      const P = [am, dsb, ssb].map((s) => s.reduce((a, v) => a + v * v, 0) / N / R3);
      const kmax = fc3 + 2 * fm3, ks = Array.from({ length: 4 * fm3 + 1 }, (_, i) => fc3 - 2 * fm3 + i);
      const E = [am, dsb, ssb].map((s) => espectro1k(s, kmax));
      const vis = t.map((_, i) => i).filter((i) => t[i] <= 2 / (fm3 * 1e3));
      return {
        graficas: [
          { datos: [{ x: vis.map((i) => t[i] * 1e3), y: vis.map((i) => dsb[i]), name: 'DSB-SC', line: { color: '#0000ff', width: 1 } },
                    { x: vis.map((i) => t[i] * 1e3), y: vis.map((i) => ssb[i]), name: 'SSB (BLS)', line: { color: 'red', width: 1.5 } }],
            diseno: diseno('Señales en el tiempo', 't [ms]', 'V', { showlegend: true }) },
          { datos: ['AM', 'DSB-SC', 'SSB'].map((nom, j) => ({ type: 'bar', name: nom, x: ks, y: ks.map((k) => E[j][k]) })),
            diseno: diseno('Espectros', 'f [kHz]', 'Amplitud [V]', { showlegend: true, barmode: 'group' }) },
        ],
        consola: [
          fprintf('Parte 3: potencia total: AM = %.4f W, DSB-SC = %.4f W (%.1f %% de AM), SSB = %.4f W (%.1f %% de AM)', P[0], P[1], (100 * P[1]) / P[0], P[2], (100 * P[2]) / P[0]),
          fprintf('         ancho de banda: AM = %.0f kHz, DSB-SC = %.0f kHz, SSB = %.0f kHz', 2 * fm3, 2 * fm3, fm3),
        ],
      };
    },
  },
  {
    id: '4a-superhet',
    titulo: 'Parte 4: Superheterodino — frecuencia imagen y su rechazo',
    descripcion: 'El filtro de RF (factor de calidad Q) debe atenuar la frecuencia imagen f_RF + 2·FI antes del mezclador. Suba la FI o la Q y vea cuánto mejora el rechazo.',
    archivo: 'lab04a_am.m',
    params: [
      { nombre: 'fRF', etiqueta: 'Emisora deseada f_RF', min: 100, max: 30000, paso: 1, valor: 600, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'FI', etiqueta: 'Frecuencia intermedia FI', min: 1, max: 20000, paso: 1, valor: 455, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'Q', etiqueta: 'Q del filtro de RF', min: 1, max: 500, paso: 1, valor: 40 },
    ],
    ejecutar: ({ fRF, FI, Q }) => {
      const fOL = fRF + FI, fim = fRF + 2 * FI, rho = fim / fRF - fRF / fim, A = Math.sqrt(1 + (Q * rho) ** 2);
      const fmaxG = Math.max(2.5 * fRF, 1.2 * fim);
      const ff = linspace(fRF / 6, fmaxG, 2000);
      const H = ff.map((f) => 20 * Math.log10(1 / Math.sqrt(1 + (Q * (f / fRF - fRF / f)) ** 2)));
      const vline = (x: number, nom: string, color: string, dash: string) => ({ x: [x, x], y: [-60, 0], name: nom, line: { color, dash } });
      return {
        graficas: [{
          datos: [{ x: ff, y: H, name: 'Filtro de RF', line: { color: '#0000ff', width: 2 } },
                  vline(fRF, 'f_RF', '#00a000', 'dash'), vline(fim, 'f_imagen', 'red', 'dash'), vline(fOL, 'f_OL', '#000', 'dot')],
          diseno: diseno(fprintf('Rechazo de imagen = %.1f dB', 20 * Math.log10(A)), 'f [kHz]', '|H_RF| [dB]', { showlegend: true, yaxis: { range: [-60, 3] } }),
        }],
        consola: [
          fprintf('Parte 4: fOL = %.0f kHz, f imagen = %.0f kHz', fOL, fim),
          fprintf('         rho = %.4f, rechazo de imagen = %.2f (%.2f dB)', rho, A, 20 * Math.log10(A)),
        ],
      };
    },
  },
];

export const partesLab04b: Parte[] = [
  {
    id: '4b-fm',
    titulo: 'Parte 1: Señal FM y su espectro de Bessel',
    descripcion: 's(t) = A_c·cos(2πf_c t + β·sin 2πf_m t), con β = Δf/f_m. Las rayas del espectro (FFT) caen exactamente en A_c|J_n(β)|. Pruebe Δf = 12 kHz con f_m = 5 kHz (β ≈ 2,4): la portadora casi desaparece.',
    archivo: 'lab04b_fm.m',
    params: [
      { nombre: 'Ac', etiqueta: 'Amplitud A_c', min: 0.1, max: 10, paso: 0.1, valor: 1, unidad: 'V' },
      { nombre: 'fc', etiqueta: 'Portadora f_c', min: 50, max: 400, paso: 1, valor: 100, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fm', etiqueta: 'Moduladora f_m', min: 1, max: 20, paso: 1, valor: 5, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'df', etiqueta: 'Desviación Δf', min: 0, max: 60, paso: 0.025, valor: 25, unidad: 'kHz', aMatlab: kHz },
    ],
    ejecutar: ({ Ac, fc, fm, df }) => {
      const beta = df / fm;
      if (fc - (beta + 4) * fm < 0 || fc + (beta + 4) * fm > 990) return { graficas: [], consola: [], error: 'Error: el espectro no cabe; suba f_c o baje Δf.' };
      const N = 2000, fs = 2e6, t = Array.from({ length: N }, (_, i) => i / fs);
      const s = t.map((tt) => Ac * Math.cos(2 * Math.PI * fc * 1e3 * tt + beta * Math.sin(2 * Math.PI * fm * 1e3 * tt)));
      const kmax = Math.ceil(fc + (beta + 4) * fm);
      const S = espectro1k(s, kmax);
      const k0 = Math.floor(fc - (beta + 4) * fm), ks = Array.from({ length: kmax - k0 + 1 }, (_, i) => k0 + i);
      const nb = Array.from({ length: 2 * Math.ceil(beta + 3) + 1 }, (_, i) => i - Math.ceil(beta + 3));
      const vis = t.map((_, i) => i).filter((i) => t[i] <= 2 / (fm * 1e3));
      const consola = [fprintf('Parte 1: beta = %.2f; ancho de banda de Carson = %.1f kHz', beta, 2 * (df + fm)), '         n   f [kHz]   FFT [V]   Ac|Jn| [V]'];
      for (let n = 0; n <= Math.min(6, Math.ceil(beta + 2)); n++)
        consola.push(fprintf('         %d   %6.1f    %.4f    %.4f', n, fc + n * fm, S[Math.round(fc + n * fm)], Ac * Math.abs(besselj(n, beta))));
      consola.push(fprintf('         potencia (1 ohm): medida = %.4f W, teoría Ac^2/2 = %.4f W (no depende de beta)', s.reduce((a, v) => a + v * v, 0) / N, (Ac * Ac) / 2));
      return {
        graficas: [
          { datos: [{ x: vis.map((i) => t[i] * 1e3), y: vis.map((i) => s[i]), name: 'Señal FM', line: { color: '#0000ff', width: 1 } },
                    { x: vis.map((i) => t[i] * 1e3), y: vis.map((i) => 0.5 * Ac * Math.cos(2 * Math.PI * fm * 1e3 * t[i]) - 1.6 * Ac), name: 'Moduladora (desplazada)', line: { color: 'red' } }],
            diseno: diseno(fprintf('FM con β = %.2f', beta), 't [ms]', 'V', { showlegend: true }) },
          { datos: [...stem(ks, ks.map((k) => S[k]), 'FFT'),
                    { x: nb.map((n) => fc + n * fm), y: nb.map((n) => Ac * Math.abs(besselj(n, beta))), mode: 'markers', name: 'Bessel A_c|J_n(β)|', marker: { color: 'red', size: 11, symbol: 'circle-open', line: { width: 2 } } }],
            diseno: diseno('Espectro de la señal FM', 'f [kHz]', 'Amplitud [V]', { showlegend: true }) },
        ],
        consola,
      };
    },
  },
  {
    id: '4b-bessel',
    titulo: 'Parte 2: Funciones de Bessel — bandas laterales y ancho de banda',
    descripcion: 'Elija β y vea cuántas bandas laterales superan el 1 % de la portadora sin modular. La suma de sus potencias siempre da 1: la FM sólo reparte la potencia.',
    archivo: 'lab04b_fm.m',
    params: [
      { nombre: 'beta2', etiqueta: 'Índice de modulación β', min: 0, max: 15, paso: 0.005, valor: 2.4 },
      { nombre: 'fm2', etiqueta: 'Moduladora f_m', min: 0.1, max: 100, paso: 0.1, valor: 15, unidad: 'kHz', aMatlab: kHz },
    ],
    ejecutar: ({ beta2, fm2 }) => {
      const nmax = Math.max(15, Math.ceil(beta2 + 6));
      const Jn = Array.from({ length: nmax + 1 }, (_, n) => besselj(n, beta2));
      let nsig = 0; Jn.forEach((v, n) => { if (Math.abs(v) >= 0.01) nsig = n; });
      const suma = Jn[0] ** 2 + 2 * Jn.slice(1).reduce((a, v) => a + v * v, 0);
      const bb = linspace(0, 12, 400);
      return {
        graficas: [
          { datos: [{ type: 'bar', x: Jn.map((_, n) => n), y: Jn.map(Math.abs), marker: { color: '#0072bd' } },
                    { x: [-0.5, nmax + 0.5], y: [0.01, 0.01], line: { color: 'red', dash: 'dash' } }],
            diseno: diseno(fprintf('β = %.3f', beta2), 'n', '|Jₙ(β)|') },
          { datos: [...[0, 1, 2, 3].map((n) => ({ x: bb, y: bb.map((b) => besselj(n, b)), name: `J${n}` })),
                    { x: [beta2, beta2], y: [-0.5, 1], name: 'β elegido', line: { color: '#000', dash: 'dash' } }],
            diseno: diseno('J₀ a J₃ en función de β', 'β', 'Jₙ(β)', { showlegend: true }) },
        ],
        consola: [
          fprintf('Parte 2: J0..J4 = %.4f %.4f %.4f %.4f %.4f', ...Jn.slice(0, 5)),
          fprintf('         suma de potencias J0^2 + 2*sum(Jn^2) = %.6f', suma),
          fprintf('         bandas laterales significativas (|Jn| >= 0,01): %d pares -> B = %.1f kHz; Carson = %.1f kHz', nsig, 2 * nsig * fm2, 2 * (beta2 + 1) * fm2),
        ],
      };
    },
  },
  {
    id: '4b-fmpm',
    titulo: 'Parte 3: FM contra PM',
    descripcion: 'En FM la desviación Δf depende sólo de la amplitud del audio; en PM es la desviación de fase β la que depende sólo de la amplitud, y Δf crece con f_m.',
    archivo: 'lab04b_fm.m',
    params: [
      { nombre: 'kf', etiqueta: 'Sensibilidad FM k_f', min: 0.1, max: 50, paso: 0.1, valor: 5, unidad: 'kHz/V', aMatlab: kHz },
      { nombre: 'kp', etiqueta: 'Sensibilidad PM k_p', min: 0.1, max: 10, paso: 0.1, valor: 2, unidad: 'rad/V' },
      { nombre: 'Vm', etiqueta: 'Amplitud de la moduladora V_m', min: 0.1, max: 10, paso: 0.1, valor: 1.5, unidad: 'V' },
      { nombre: 'fm3', etiqueta: 'Frecuencia de la moduladora f_m', min: 0.5, max: 15, paso: 0.1, valor: 3, unidad: 'kHz', aMatlab: kHz },
    ],
    ejecutar: ({ kf, kp, Vm, fm3 }) => {
      const fv = linspace(0.5, 15, 300);
      return {
        graficas: [
          { datos: [{ x: fv, y: fv.map(() => kf * Vm), name: 'FM', line: { color: '#0000ff', width: 2 } },
                    { x: fv, y: fv.map((f) => kp * Vm * f), name: 'PM', line: { color: 'red', width: 2 } },
                    { x: [fm3, fm3], y: [kf * Vm, kp * Vm * fm3], mode: 'markers', marker: { color: ['#0000ff', 'red'], size: 10 }, showlegend: false }],
            diseno: diseno('Desviación de frecuencia', 'f_m [kHz]', 'Δf [kHz]', { showlegend: true }) },
          { datos: [{ x: fv, y: fv.map((f) => (kf * Vm) / f), name: 'FM', line: { color: '#0000ff', width: 2 } },
                    { x: fv, y: fv.map(() => kp * Vm), name: 'PM', line: { color: 'red', width: 2 } }],
            diseno: diseno('Índice de modulación', 'f_m [kHz]', 'β [rad]', { showlegend: true }) },
        ],
        consola: [
          fprintf('Parte 3: FM: df = kf*Vm = %.0f Hz, beta = df/fm = %.3f', kf * Vm * 1e3, (kf * Vm) / fm3),
          fprintf('         PM: beta = kp*Vm = %.3f rad, df = beta*fm = %.0f Hz', kp * Vm, kp * Vm * fm3 * 1e3),
        ],
      };
    },
  },
  {
    id: '4b-preenfasis',
    titulo: 'Parte 4: Preénfasis y deénfasis',
    descripcion: 'El transmisor refuerza los agudos (preénfasis) y el receptor los atenúa por igual (deénfasis): el audio queda plano, pero el ruido de alta frecuencia, que en FM es el mayor, queda atenuado.',
    archivo: 'lab04b_fm.m',
    params: [
      { nombre: 'tau', etiqueta: 'Constante de tiempo τ', min: 10, max: 200, paso: 1, valor: 75, unidad: 'µs', aMatlab: us },
      { nombre: 'fmax', etiqueta: 'Frecuencia máxima del audio', min: 1, max: 20, paso: 0.5, valor: 15, unidad: 'kHz', aMatlab: kHz },
    ],
    ejecutar: ({ tau, fmax }) => {
      const f1 = 1 / (2 * Math.PI * tau * 1e-6), F = fmax * 1e3;
      const fa = Array.from({ length: 300 }, (_, i) => 10 ** (1 + (Math.log10(2 * F) - 1) * (i / 299)));
      const H = fa.map((f) => 10 * Math.log10(1 + (f / f1) ** 2));
      return {
        graficas: [{
          datos: [{ x: fa, y: H, name: 'Preénfasis (transmisor)', line: { color: 'red', width: 2 } },
                  { x: fa, y: H.map((v) => -v), name: 'Deénfasis (receptor)', line: { color: '#0000ff', width: 2 } },
                  { x: fa, y: fa.map(() => 0), name: 'Total', line: { color: '#000', dash: 'dash' } }],
          diseno: diseno(fprintf('τ = %.0f µs, f₁ = %.0f Hz', tau, f1), 'f [Hz]', 'dB', { showlegend: true, xaxis: { type: 'log' } }),
        }],
        consola: [fprintf('Parte 4: f1 = 1/(2*pi*tau) = %.1f Hz; refuerzo en %.0f kHz = %.2f dB', f1, fmax, 10 * Math.log10(1 + (F / f1) ** 2))],
      };
    },
  },
];

