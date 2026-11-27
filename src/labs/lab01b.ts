// Laboratorio 1B (lab01b_tiempo_frecuencia.m) ejecutable en el navegador.
import { type Parte, linspace, rango, sincn, dft, fprintf, diseno, stem, max, min, randn } from './herramientas';

const rad = Math.PI / 180;
const us = (v: number) => `${v}e-6`;
const kHz = (v: number) => `${v}e3`;
const flecha = (x0: number, y0: number, x1: number, y1: number, color: string) => ({
  x: x1, y: y1, ax: x0, ay: y0, xref: 'x', yref: 'y', axref: 'x', ayref: 'y',
  showarrow: true, arrowhead: 2, arrowsize: 1.3, arrowwidth: 2.5, arrowcolor: color, text: '',
});

export const partesLab01b: Parte[] = [
  {
    id: '1b-fasor',
    titulo: 'Parte 1: Suma de fasores',
    descripcion: 'Cambie amplitud y fase de cada señal. Mueva el instante t/T para hacer girar los fasores: la sombra sobre el eje real es el valor de v(t).',
    archivo: 'lab01b_tiempo_frecuencia.m',
    params: [
      { nombre: 'A1', etiqueta: 'Amplitud de v₁', min: 0, max: 15, paso: 0.5, valor: 10, unidad: 'V' },
      { nombre: 'fase1', etiqueta: 'Fase de v₁', min: -180, max: 180, paso: 5, valor: 30, unidad: '°' },
      { nombre: 'A2', etiqueta: 'Amplitud de v₂', min: 0, max: 15, paso: 0.5, valor: 5, unidad: 'V' },
      { nombre: 'fase2', etiqueta: 'Fase de v₂', min: -180, max: 180, paso: 5, valor: -60, unidad: '°' },
      { nombre: 'tT', etiqueta: 'Instante t/T', min: 0, max: 1, paso: 0.01, valor: 0, aMatlab: (v) => `${v}   % (sólo en la web: instante dibujado)` },
    ],
    ejecutar: ({ A1, fase1, A2, fase2, tT }) => {
      const V1 = { re: A1 * Math.cos(fase1 * rad), im: A1 * Math.sin(fase1 * rad) };
      const V2 = { re: A2 * Math.cos(fase2 * rad), im: A2 * Math.sin(fase2 * rad) };
      const VT = { re: V1.re + V2.re, im: V1.im + V2.im };
      const magT = Math.hypot(VT.re, VT.im), angT = Math.atan2(VT.im, VT.re) / rad;
      const gira = (z: { re: number; im: number }) => {
        const a = 2 * Math.PI * tT; return { x: z.re * Math.cos(a) - z.im * Math.sin(a), y: z.re * Math.sin(a) + z.im * Math.cos(a) };
      };
      const z1 = gira(V1), zT = gira(VT);
      const L = Math.max(A1 + A2, 1) * 1.15;
      const circ = linspace(0, 2 * Math.PI, 100);
      const t = linspace(0, 2, 400);
      const v = (A: number, f: number) => t.map((tt) => A * Math.cos(2 * Math.PI * tt + f * rad));
      return {
        graficas: [
          { datos: [{ x: circ.map((a) => magT * Math.cos(a)), y: circ.map((a) => magT * Math.sin(a)), line: { color: '#ccc', dash: 'dot' } },
                    { x: [zT.x, zT.x], y: [zT.y, 0], line: { color: '#999', dash: 'dash', width: 1 } },
                    { x: [zT.x], y: [0], mode: 'markers', marker: { color: 'red', size: 10 } }],
            diseno: diseno('Plano complejo: V₁ (azul) + V₂ (verde) = V_T (rojo)', 'Re', 'Im', {
              xaxis: { range: [-L, L], zeroline: true }, yaxis: { range: [-L, L], scaleanchor: 'x', zeroline: true },
              annotations: [flecha(0, 0, z1.x, z1.y, '#0000ff'), flecha(z1.x, z1.y, zT.x, zT.y, '#00a000'), flecha(0, 0, zT.x, zT.y, 'red')] }) },
          { datos: [{ x: t, y: v(A1, fase1), name: 'v₁(t)', line: { color: '#0000ff' } },
                    { x: t, y: v(A2, fase2), name: 'v₂(t)', line: { color: '#00a000' } },
                    { x: t, y: v(magT, angT), name: 'v_T(t) = v₁ + v₂', line: { color: 'red', width: 3 } },
                    { x: [tT], y: [zT.x], mode: 'markers', marker: { color: 'red', size: 10 }, showlegend: false }],
            diseno: diseno('v(t) = Re{V·e^{jωt}}', 't / T', 'v(t) [V]', { showlegend: true }) },
        ],
        consola: [
          fprintf('V1 = %.3f %s j%.3f V,   V2 = %.3f %s j%.3f V', V1.re, V1.im < 0 ? '-' : '+', Math.abs(V1.im), V2.re, V2.im < 0 ? '-' : '+', Math.abs(V2.im)),
          fprintf('VT = %.3f %s j%.3f V', VT.re, VT.im < 0 ? '-' : '+', Math.abs(VT.im)),
          fprintf('Parte 1: |VT| = %.3f V, fase = %.2f grados', magT, angT),
          fprintf('         vT(t) = %.3f cos(wt %s %.2f°) V', magT, angT < 0 ? '-' : '+', Math.abs(angT)),
        ],
      };
    },
  },
  {
    id: '1b-delta',
    titulo: 'Parte 2: Del pulso a la delta de Dirac',
    descripcion: 'Un pulso de área constante que se angosta tiende a A·δ(t); su espectro se aplana hasta el valor A en todas las frecuencias.',
    archivo: 'lab01b_tiempo_frecuencia.m',
    params: [
      { nombre: 'tau', etiqueta: 'Ancho del pulso τ', min: 0.01, max: 1, paso: 0.01, valor: 0.1, unidad: 'ms', aMatlab: (v) => `[1 0.3 0.1 ${v}]   % taus en ms` },
      { nombre: 'area', etiqueta: 'Área del pulso A', min: 0.5, max: 2, paso: 0.1, valor: 1, aMatlab: (v) => `${v}   % (en el .m el área es 1)` },
    ],
    ejecutar: ({ tau, area }) => {
      const h = area / tau;
      const ff = linspace(-30, 30, 1201);
      return {
        graficas: [
          { datos: [{ x: [-1.5, -tau / 2, -tau / 2, tau / 2, tau / 2, 1.5], y: [0, 0, h, h, 0, 0], fill: 'tozeroy', line: { color: '#0072bd', width: 2 } }],
            diseno: diseno(fprintf('Pulso: altura A/τ = %.1f, área = %.1f', h, area), 't [ms]', 'x(t)', { yaxis: { range: [0, Math.max(2, h * 1.1)] } }) },
          { datos: [{ x: ff, y: ff.map((f) => area * Math.abs(sincn(f * tau))), name: '|X(f)|', line: { color: '#d95319', width: 2 } },
                    { x: [-30, 30], y: [area, area], name: 'A·δ(t) ideal → |X(f)| = A', line: { color: '#888', dash: 'dot' } }],
            diseno: diseno('|X(f)| = A·|sinc(fτ)|', 'f [kHz]', '|X(f)|', { showlegend: true, yaxis: { range: [0, area * 1.15] } }) },
        ],
        consola: [fprintf('Parte 2: altura = %.2f, primer nulo en 1/τ = %.1f kHz', h, 1 / tau),
                  fprintf('         |X(f)| a 10 kHz = %.3f (%.1f %% del valor ideal A)', area * Math.abs(sincn(10 * tau)), 100 * Math.abs(sincn(10 * tau)))],
      };
    },
  },
  {
    id: '1b-convolucion',
    titulo: 'Parte 3: Convolución de un bit con un canal RC',
    descripcion: 'y(t) = x(t) * h(t) con h(t) = (1/RC)·e^(−t/RC). Mueva t para ver el producto x(λ)h(t−λ) cuya área es y(t).',
    archivo: 'lab01b_tiempo_frecuencia.m',
    params: [
      { nombre: 'RC', etiqueta: 'Constante de tiempo RC', min: 0.05, max: 2, paso: 0.05, valor: 0.5, unidad: 'µs' },
      { nombre: 'T', etiqueta: 'Duración del bit T', min: 0.2, max: 3, paso: 0.1, valor: 1, unidad: 'µs' },
      { nombre: 'Vb', etiqueta: 'Amplitud del bit', min: 0.5, max: 5, paso: 0.5, valor: 1, unidad: 'V', aMatlab: (v) => `${v}   % (en el .m vale 1)` },
      { nombre: 't', etiqueta: 'Instante t', min: -0.5, max: 6, paso: 0.05, valor: 1.5, unidad: 'µs', aMatlab: (v) => `${v}   % (sólo en la web)` },
    ],
    ejecutar: ({ RC, T, Vb, t }) => {
      const y = (tt: number) => (tt < 0 ? 0 : tt <= T ? Vb * (1 - Math.exp(-tt / RC)) : Vb * (1 - Math.exp(-T / RC)) * Math.exp(-(tt - T) / RC));
      const tmax = Math.max(4, 3 * T + 3 * RC);
      const L = linspace(-1, tmax, 900);
      const x = L.map((l) => (l >= 0 && l <= T ? Vb : 0));
      const hinv = L.map((l) => (t - l >= 0 ? Math.exp(-(t - l) / RC) / RC : 0));
      const ymax = Math.max(1.3 * Vb, 1.1 / RC);
      const hechos = L.filter((l) => l <= t);
      return {
        graficas: [
          { datos: [{ x: L, y: L.map((_, i) => x[i] * hinv[i]), fill: 'tozeroy', name: 'producto (área = y(t))', line: { color: 'rgba(0,150,0,0.4)' }, fillcolor: 'rgba(120,200,120,0.5)' },
                    { x: L, y: x, name: 'x(λ)', line: { color: '#0000ff', width: 2 } },
                    { x: L, y: hinv, name: 'h(t−λ)', line: { color: 'red', width: 2 } }],
            diseno: diseno(fprintf('x(λ), h(t−λ) y su producto; t = %.2f µs', t), 'λ [µs]', '', { showlegend: true, yaxis: { range: [0, ymax] } }) },
          { datos: [{ x: L, y: x, name: 'Entrada x(t)', line: { color: '#0000ff', dash: 'dot' } },
                    { x: L, y: L.map(y), name: 'Salida y(t)', line: { color: '#cccccc', width: 1 } },
                    { x: hechos, y: hechos.map(y), name: 'y(t) hasta t', line: { color: '#008000', width: 3 } },
                    { x: [t], y: [y(t)], mode: 'markers', marker: { color: '#008000', size: 10 }, showlegend: false }],
            diseno: diseno('Salida y(t) = x(t) * h(t)', 't [µs]', 'y(t) [V]', { showlegend: true, yaxis: { range: [0, 1.2 * Vb] } }) },
        ],
        consola: [fprintf('Parte 3: y(T) = %.4f V, y(2T) = %.4f V, y(t=%.2f) = %.4f V', y(T), y(2 * T), t, y(t)),
                  fprintf('         fc = 1/(2*pi*RC) = %.0f kHz; residuo al iniciar el bit siguiente = %.1f %%', 1000 / (2 * Math.PI * RC), (100 * y(2 * T)) / Vb)],
      };
    },
  },
  {
    id: '1b-isi',
    titulo: 'Parte 3b: Secuencia de bits por un canal RC (ISI)',
    descripcion: 'Escriba sus propios bits (0 y 1 separados por espacios). Si RC es grande frente a T_b, los bits se mezclan: interferencia entre símbolos.',
    archivo: 'lab01b_tiempo_frecuencia.m',
    params: [
      { nombre: 'bits', etiqueta: 'Bits a transmitir', tipo: 'texto', valor: '1 0 1 1 0 1 0 0 1 1', aMatlab: (v) => `[${v}]` },
      { nombre: 'RCs', etiqueta: 'Constante de tiempo RC', min: 0.05, max: 3, paso: 0.05, valor: 0.8, unidad: 'µs', aMatlab: (v) => `[0.15 ${v}]   % µs` },
      { nombre: 'Tb', etiqueta: 'Duración de bit T_b', min: 0.2, max: 5, paso: 0.1, valor: 1, unidad: 'µs', aMatlab: (v) => `${v}   % (en el .m, 1 µs)` },
    ],
    ejecutar: ({ bits, RCs, Tb }) => {
      const b = String(bits).trim().split(/[\s,]+/);
      if (!b.length || b.some((s) => s !== '0' && s !== '1')) return { graficas: [], consola: [], error: 'Error: escriba sólo 0 y 1 separados por espacios.' };
      if (b.length > 64) return { graficas: [], consola: [], error: 'Error: máximo 64 bits.' };
      const m = 100, dt = Tb / m, alfa = Math.exp(-dt / RCs);
      const tb: number[] = [], xb: number[] = [], yb: number[] = [];
      let yv = 0; const finBit: { bit: string; y: number }[] = [];
      b.forEach((bit, k) => {
        for (let i = 0; i < m; i++) {
          const xv = Number(bit);
          yv = alfa * yv + (1 - alfa) * xv;                  // solución exacta del RC para entrada constante por tramos
          tb.push((k * m + i + 1) * dt); xb.push(xv); yb.push(yv);
        }
        finBit.push({ bit, y: yv });
      });
      const unos = finBit.filter((f) => f.bit === '1').map((f) => f.y), ceros = finBit.filter((f) => f.bit === '0').map((f) => f.y);
      const apertura = unos.length && ceros.length ? min(unos) - max(ceros) : NaN;
      return {
        graficas: [{
          datos: [{ x: tb, y: xb, name: 'Bits transmitidos', line: { color: '#0000ff', dash: 'dot', shape: 'hv' } },
                  { x: tb, y: yb, name: 'Señal recibida', line: { color: 'red', width: 2 } }],
          diseno: diseno(fprintf('Canal RC = %.2f µs (fc = %.0f kHz), %.2f Mb/s', RCs, 1000 / (2 * Math.PI * RCs), 1 / Tb), 't [µs]', 'V', { showlegend: true, yaxis: { range: [-0.2, 1.3] } }),
        }],
        consola: [
          fprintf('Velocidad = %.2f Mb/s, fc del canal = %.0f kHz, fc/Rb = %.2f', 1 / Tb, 1000 / (2 * Math.PI * RCs), (1000 / (2 * Math.PI * RCs)) / (1000 / Tb)),
          isNaN(apertura) ? 'Escriba al menos un 1 y un 0 para medir la apertura.' :
            fprintf('Apertura al final del bit: min(«1») - max(«0») = %.3f V  %s', apertura,
              apertura > 0.5 ? '-> bits claros' : apertura > 0.2 ? '-> bits distinguibles, pero con ISI'
                : apertura > 0 ? '-> casi cerrado: un poco de ruido causaría errores' : '-> ¡ISI severa: el receptor se equivoca!'),
        ],
      };
    },
  },
  {
    id: '1b-eco',
    titulo: 'Parte 4: Canal con eco (multitrayecto)',
    descripcion: 'h(t) = δ(t) + a·δ(t − t₀)  ⇒  H(f) = 1 + a·e^(−j2πf t₀). Cambie la amplitud y el retardo del eco.',
    archivo: 'lab01b_tiempo_frecuencia.m',
    params: [
      { nombre: 'a', etiqueta: 'Amplitud del eco a', min: 0, max: 1, paso: 0.05, valor: 0.5 },
      { nombre: 't0', etiqueta: 'Retardo del eco t₀', min: 0.1, max: 10, paso: 0.1, valor: 2, unidad: 'µs', aMatlab: us },
      { nombre: 'fmax', etiqueta: 'Frecuencia máxima a graficar', min: 0.5, max: 10, paso: 0.5, valor: 2, unidad: 'MHz', aMatlab: (v) => `${v}e6   % f = linspace(0, fmax, 2001)` },
    ],
    ejecutar: ({ a, t0, fmax }) => {
      const f = linspace(0, fmax * 1e6, 2001);
      const H = f.map((ff) => Math.hypot(1 + a * Math.cos(2 * Math.PI * ff * t0 * 1e-6), -a * Math.sin(2 * Math.PI * ff * t0 * 1e-6)));
      const dB = H.map((v) => 20 * Math.log10(Math.max(v, 1e-6)));
      return {
        graficas: [{ datos: [{ x: f.map((v) => v / 1e3), y: dB, line: { color: '#0072bd', width: 1.8 } }],
          diseno: diseno(fprintf('Canal h(t) = δ(t) + %.2fδ(t − %.1f µs)', a, t0), 'f [kHz]', '|H(f)| [dB]', { yaxis: { range: [Math.max(-40, min(dB) - 3), 8] } }) }],
        consola: [
          fprintf('Parte 4: |H| máx = %.2f dB, mín = %s, periodo en f = %.0f kHz', 20 * Math.log10(1 + a), a >= 1 ? '-Inf dB (nulo total)' : fprintf('%.2f dB', 20 * Math.log10(1 - a)), 1000 / t0),
          fprintf('         primer mínimo en f = 1/(2 t0) = %.0f kHz', 500 / t0),
        ],
      };
    },
  },
  {
    id: '1b-instrumentos',
    titulo: 'Parte 5: Osciloscopio contra analizador de espectros',
    descripcion: 'Señal AM + 2.ª armónica de la portadora + ruido, en 50 Ω. Compare la potencia total en el tiempo y en la frecuencia, y busque la armónica en cada pantalla.',
    archivo: 'lab01b_tiempo_frecuencia.m',
    params: [
      { nombre: 'Vc', etiqueta: 'Amplitud de portadora Vc', min: 0.1, max: 2, paso: 0.1, valor: 1, unidad: 'V' },
      { nombre: 'mAM', etiqueta: 'Índice de modulación m', min: 0, max: 1, paso: 0.05, valor: 0.5 },
      { nombre: 'fc', etiqueta: 'Portadora fc', min: 20, max: 400, paso: 1, valor: 100, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'fm', etiqueta: 'Moduladora fm', min: 1, max: 20, paso: 1, valor: 5, unidad: 'kHz', aMatlab: kHz },
      { nombre: 'arm_dBc', etiqueta: '2.ª armónica', min: -80, max: -10, paso: 1, valor: -40, unidad: 'dBc' },
      { nombre: 'sigma', etiqueta: 'Ruido σ', min: 0, max: 0.1, paso: 0.001, valor: 0.003, unidad: 'V' },
    ],
    ejecutar: ({ Vc, mAM, fc, fm, arm_dBc, sigma }) => {
      if (fm >= fc) return { graficas: [], consola: [], error: 'Error: fm debe ser menor que fc.' };
      const R = 50, fs = 2e6, N = 2000;                                // 1 ms: frecuencias múltiplos de 1 kHz caen exactas
      const tn = Array.from({ length: N }, (_, n) => n / fs);
      const Varm = Vc * 10 ** (arm_dBc / 20);
      const x = tn.map((t) => Vc * (1 + mAM * Math.cos(2 * Math.PI * fm * 1e3 * t)) * Math.cos(2 * Math.PI * fc * 1e3 * t)
                            + Varm * Math.cos(2 * Math.PI * 2 * fc * 1e3 * t) + sigma * randn());
      const Vpp = max(x) - min(x), Vrms = Math.sqrt(x.reduce((s, v) => s + v * v, 0) / N), Pt = (Vrms * Vrms) / R;
      const X = dft(x, N / 2);
      const Pf = Array.from(X, (v, k) => (k === 0 ? (v * v) / R : (2 * v * v) / R));
      const Ptf = Pf.reduce((s, v) => s + v, 0);
      let acc = 0, finf = 0, fsup = 0;
      Pf.forEach((p, k) => { const antes = acc; acc += p; if (antes < 0.005 * Ptf && acc >= 0.005 * Ptf) finf = k; if (antes < 0.995 * Ptf && acc >= 0.995 * Ptf) fsup = k; });
      const fa = Pf.map((_, k) => k);                                    // kHz (resolución 1 kHz)
      const dBm = (p: number) => 10 * Math.log10(p / 1e-3 + 1e-15);
      const fver = Math.min(1000, Math.max(2.5 * fc, 2 * fc + 20));
      const consola = [
        'Parte 5: osciloscopio vs analizador de espectros',
        fprintf('  Osciloscopio: Vpp = %.3f V, Vrms = %.4f V -> P total = %.3f mW', Vpp, Vrms, Pt * 1e3),
        fprintf('  Analizador:   P total = suma de bins = %.3f mW  (Parseval: igual)', Ptf * 1e3),
      ];
      for (const fk of [fc - fm, fc, fc + fm, 2 * fc]) consola.push(fprintf('    %6.0f kHz -> %7.2f dBm', fk, dBm(Pf[fk])));
      consola.push(fprintf('  Ancho de banda (99 %% de la potencia): %.0f a %.0f kHz = %.0f kHz', finf, fsup, fsup - finf));
      return {
        graficas: [
          { datos: [{ x: tn.map((t) => t * 1e3), y: x, line: { color: '#f2e94e', width: 1 } }],
            diseno: { ...diseno('OSCILOSCOPIO', 't [ms]', 'V'), paper_bgcolor: '#11161c', plot_bgcolor: '#0b0f13', font: { color: '#cfd8cf', size: 12 },
                      xaxis: { title: { text: 't [ms]' }, gridcolor: '#2a3a2a' }, yaxis: { title: { text: 'V' }, gridcolor: '#2a3a2a' } } },
          { datos: [{ x: fa.filter((f) => f <= fver), y: Pf.slice(0, fver + 1).map(dBm), line: { color: '#5ef28a', width: 1.2 } }],
            diseno: { ...diseno('ANALIZADOR DE ESPECTROS (RBW = 1 kHz)', 'f [kHz]', 'dBm'), paper_bgcolor: '#11161c', plot_bgcolor: '#0b0f13', font: { color: '#cfd8cf', size: 12 },
                      xaxis: { title: { text: 'f [kHz]' }, gridcolor: '#2a3a2a' }, yaxis: { title: { text: 'dBm' }, range: [-110, 20], gridcolor: '#2a3a2a' } } },
        ],
        consola,
      };
    },
  },
];
