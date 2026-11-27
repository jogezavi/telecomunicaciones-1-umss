// Señales moduladoras para los circuitos animados (en «cámara lenta»).
// forma: 1 senoidal · 2 cuadrada · 3 triangular · 4 dos tonos (voz simplificada)
import type { Param } from '../labs/herramientas';

const DOS_PI = 2 * Math.PI;
export const FORMAS = ['Senoidal', 'Cuadrada', 'Triangular', 'Dos tonos (voz)'];

/** Componentes senoidales de la moduladora: amplitud, múltiplo de fa (sen). Sirven para SSB. */
export function componentes(forma: number): { a: number; k: number }[] {
  switch (forma) {
    case 2: return [1, 3, 5, 7, 9].map((k) => ({ a: 4 / (Math.PI * k), k }));                       // cuadrada
    case 3: return [1, 3, 5, 7].map((k) => ({ a: (8 / (Math.PI ** 2 * k * k)) * ((k - 1) / 2 % 2 ? -1 : 1), k })); // triangular
    case 4: return [{ a: 0.6, k: 1 }, { a: 0.4, k: 2.7 }];
    default: return [{ a: 1, k: 1 }];
  }
}

/** Valor de la moduladora normalizada (−1 a 1). */
export function moduladora(t: number, forma: number, fa: number) {
  const x = DOS_PI * fa * t;
  switch (forma) {
    case 2: return Math.sin(x) >= 0 ? 1 : -1;
    case 3: return (2 / Math.PI) * Math.asin(Math.sin(x));
    case 4: return 0.6 * Math.sin(x) + 0.4 * Math.sin(2.7 * x);
    default: return Math.sin(x);
  }
}

/** Parámetros comunes de la señal de entrada y la portadora. */
export const pForma: Param = { nombre: 'forma', etiqueta: 'Señal de entrada (audio)', min: 1, max: 4, paso: 1, valor: 1, opciones: FORMAS };
export const pFa = (valor = 0.25): Param => ({ nombre: 'fa', etiqueta: 'Frecuencia del audio', min: 0.1, max: 0.6, paso: 0.05, valor, unidad: 'Hz (cámara lenta)' });
export const pFp = (valor = 3, min = 1.5, max = 8): Param => ({ nombre: 'fp', etiqueta: 'Frecuencia de la portadora', min, max, paso: 0.5, valor, unidad: 'Hz (cámara lenta)' });
