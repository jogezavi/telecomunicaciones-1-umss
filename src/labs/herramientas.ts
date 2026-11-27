// Herramientas numéricas para los laboratorios interactivos (equivalentes a funciones de MATLAB).

export type Param = {
  nombre: string;              // nombre de la variable en el .m
  etiqueta: string;
  tipo?: 'num' | 'texto';
  min?: number; max?: number; paso?: number;
  valor: number | string;
  unidad?: string;
  aMatlab?: (v: any) => string; // cómo se escribe el valor en el .m (unidades del archivo)
  opciones?: string[];          // si existe, el valor 1, 2, … muestra estos nombres
};
export type Grafica = { datos: any[]; diseno: any };
export type Resultado = { graficas: Grafica[]; consola: string[]; error?: string };
export type Parte = {
  id: string;
  titulo: string;
  descripcion: string;
  archivo: string;            // archivo .m correspondiente
  params: Param[];
  ejecutar: (p: Record<string, any>) => Resultado;
};

export const linspace = (a: number, b: number, n: number) =>
  Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
export const rango = (a: number, paso: number, b: number) => {
  const n = Math.floor((b - a) / paso + 1e-9) + 1;
  return Array.from({ length: n }, (_, i) => a + i * paso);
};
export const sincn = (u: number) => (u === 0 ? 1 : Math.sin(Math.PI * u) / (Math.PI * u));
export const signo = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0);
export const randn = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-300)) * Math.cos(2 * Math.PI * Math.random());
export const max = (v: number[]) => v.reduce((a, b) => (b > a ? b : a), -Infinity);
export const min = (v: number[]) => v.reduce((a, b) => (b < a ? b : a), Infinity);
export const log10 = Math.log10;

/** DFT normalizada X[k]/N para k = 0..K-1 (como fft(x)/N de MATLAB, sólo los bins pedidos). */
export function dft(x: number[], K: number) {
  const N = x.length, c = new Float64Array(N), s = new Float64Array(N);
  for (let n = 0; n < N; n++) { c[n] = Math.cos((2 * Math.PI * n) / N); s[n] = Math.sin((2 * Math.PI * n) / N); }
  const mod = new Float64Array(K);
  for (let k = 0; k < K; k++) {
    let re = 0, im = 0, idx = 0;
    for (let n = 0; n < N; n++) { re += x[n] * c[idx]; im -= x[n] * s[idx]; idx += k; if (idx >= N) idx -= N; }
    mod[k] = Math.hypot(re, im) / N;
  }
  return mod;
}

/** FFT radix-2 en el lugar (N potencia de 2). inversa = true calcula la IFFT (con 1/N). */
export function fft(re: Float64Array, im: Float64Array, inversa = false) {
  const N = re.length;
  for (let i = 1, j = 0; i < N; i++) {                      // permutación por inversión de bits
    let bit = N >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= N; len <<= 1) {
    const ang = ((inversa ? 2 : -2) * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < N; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  if (inversa) for (let i = 0; i < N; i++) { re[i] /= N; im[i] /= N; }
}

/** %g como en MATLAB/C: notación científica si el exponente es < −4 o ≥ precisión; sin ceros sobrantes. */
function formatoG(v: number, p: number) {
  if (!Number.isFinite(v)) return v > 0 ? 'Inf' : v < 0 ? '-Inf' : 'NaN';
  if (v === 0) return '0';
  p = Math.max(1, p);
  const e = Math.floor(Math.log10(Math.abs(Number(v.toPrecision(p)))));
  const limpiar = (s: string) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
  if (e < -4 || e >= p) {
    const [m, ex] = v.toExponential(p - 1).split('e');
    const n = Number(ex);
    return `${limpiar(m)}e${n < 0 ? '-' : '+'}${String(Math.abs(n)).padStart(2, '0')}`;
  }
  return limpiar(v.toFixed(Math.max(0, p - 1 - e)));
}

/** Imitación de fprintf con %d, %f, %.Nf, %Ng, %s y anchos (sólo lo necesario aquí). */
export function fprintf(formato: string, ...args: any[]) {
  let i = 0;
  return formato.replace(/%%|%(-?\d*)(?:\.(\d+))?([dfgs])/g, (m, ancho, dec, t) => {
    if (m === '%%') return '%';
    const v = args[i++];
    let s: string;
    if (t === 'd') s = String(Math.round(v));
    else if (t === 'f') s = Number(v).toFixed(dec === undefined ? 6 : Number(dec));
    else if (t === 'g') s = formatoG(Number(v), dec === undefined ? 6 : Number(dec));
    else s = String(v);
    const w = Math.abs(Number(ancho || 0));
    return ancho?.startsWith('-') ? s.padEnd(w) : s.padStart(w);
  });
}

// Diseño base de las gráficas (parecido a una figura de MATLAB)
export const diseno = (titulo: string, ejeX: string, ejeY: string, extra: any = {}) => ({
  title: { text: titulo, font: { size: 14 } },
  margin: { l: 60, r: 15, t: 40, b: 50 }, font: { size: 12 },
  xaxis: { title: { text: ejeX }, gridcolor: '#e3e6ea', zeroline: false, ...(extra.xaxis || {}) },
  yaxis: { title: { text: ejeY }, gridcolor: '#e3e6ea', zeroline: false, ...(extra.yaxis || {}) },
  showlegend: extra.showlegend ?? false,
  legend: { orientation: 'h', y: -0.28 },
  ...Object.fromEntries(Object.entries(extra).filter(([k]) => !['xaxis', 'yaxis', 'showlegend'].includes(k))),
});
/** Gráfica tipo stem: líneas verticales + puntos. */
export const stem = (x: number[], y: number[], nombre: string, color = '#0072bd') => [
  { x: x.flatMap((v) => [v, v, null]), y: y.flatMap((v) => [0, v, null]), mode: 'lines', line: { color, width: 1.5 }, name: nombre, showlegend: false, hoverinfo: 'skip' },
  { x, y, mode: 'markers', marker: { color, size: 6 }, name: nombre },
];
