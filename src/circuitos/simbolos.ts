// Símbolos de circuito en SVG. Cada símbolo se dibuja centrado en (0, 0) sin rotar;
// sus terminales están en los extremos indicados en el comentario.
import type { Elemento } from './tipos';

const T = 'stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function cuerpo(e: Elemento): string {
  switch (e.t) {
    case 'resistor': // terminales (−25,0) y (25,0)
      return `<path ${T} d="M-25 0 H-15 l3 -7 l6 14 l6 -14 l6 14 l6 -14 l3 7 H25"/>`;
    case 'capacitor': // (−25,0) y (25,0)
      return `<path ${T} d="M-25 0 H-4 M-4 -12 V12 M4 -12 V12 M4 0 H25"/>`;
    case 'inductor': // (−25,0) y (25,0)
      return `<path ${T} d="M-25 0 H-16 a4 5 0 0 1 8 0 a4 5 0 0 1 8 0 a4 5 0 0 1 8 0 a4 5 0 0 1 8 0 H25"/>`;
    case 'diodo': // ánodo (−25,0), cátodo (25,0)
      return `<path ${T} d="M-25 0 H-8 M8 0 H25 M8 -10 V10"/><path d="M-8 -10 L8 0 L-8 10 Z" fill="currentColor" stroke="currentColor"/>`;
    case 'varactor': // ánodo (−25,0), cátodo (25,0)
      return `<path ${T} d="M-25 0 H-8 M13 0 H25 M8 -10 V10 M13 -10 V10"/><path d="M-8 -10 L8 0 L-8 10 Z" fill="currentColor" stroke="currentColor"/>`;
    case 'transistor': // base (−30,0), colector (8,−30), emisor (8,30)
      return `<circle r="20" ${T} stroke-width="1.5"/><path ${T} d="M-30 0 H-8 M-8 -12 V12 M-8 -6 L8 -16 V-30 M-8 6 L8 16 V30"/>` +
        `<path d="M8 16 L1 16 L5 10 Z" fill="currentColor"/>`;
    case 'antena': // terminal (0,0) abajo
      return `<path ${T} d="M0 0 V-40 M-13 -54 L0 -40 L13 -54 M0 -40 V-54"/>`;
    case 'tierra': // terminal (0,0) arriba
      return `<path ${T} d="M0 0 V8 M-12 8 H12 M-8 13 H8 M-4 18 H4"/>`;
    case 'fuente': // terminales (0,−25) y (0,25)
      return `<path ${T} d="M0 -25 V-16 M0 16 V25"/><circle r="16" ${T}/><path ${T} d="M-9 0 q4.5 -9 9 0 t9 0"/>`;
    case 'bateria': // terminales (0,−25) (+) y (0,25)
      return `<path ${T} d="M0 -25 V-6 M-14 -6 H14 M-7 2 H7 M0 2 V25"/><text x="-24" y="-8" font-size="13" fill="currentColor">+</text>`;
    case 'amplificador': // entrada (−25,0), salida (25,0)
      return `<path ${T} d="M-25 -22 L25 0 L-25 22 Z"/>`;
    case 'multiplicador': // izquierda (−18,0), arriba (0,−18), derecha (18,0), abajo (0,18)
      return `<circle r="18" ${T}/><path ${T} d="M-9 -9 L9 9 M9 -9 L-9 9"/>`;
    case 'sumador':
      return `<circle r="18" ${T}/><path ${T} d="M-9 0 H9 M0 -9 V9"/>`;
    case 'transformador': // primario x=−14 (y ±30), secundario x=14 (y ±30)
      return `<path ${T} d="M-14 -30 V-16 a5 4 0 0 0 0 8 a5 4 0 0 0 0 8 a5 4 0 0 0 0 8 a5 4 0 0 0 0 8 V30 ` +
        `M14 -30 V-16 a5 4 0 0 1 0 8 a5 4 0 0 1 0 8 a5 4 0 0 1 0 8 a5 4 0 0 1 0 8 V30 M-3 -18 V18 M3 -18 V18"/>`;
    case 'parlante': // terminal (−22,0)
      return `<path ${T} d="M-22 0 H-12 M-12 -8 H-4 V8 H-12 Z M-4 -8 L8 -18 V18 L-4 8"/>`;
    case 'microfono': // terminal (22,0)
      return `<circle cx="-4" r="9" ${T}/><path ${T} d="M5 -9 V9 M5 0 H22"/>`;
    case 'punto':
      return `<circle r="3.5" fill="currentColor"/>`;
    case 'bloque': {
      const w = e.ancho ?? 90, h = e.alto ?? 50;
      return `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="6" ${T} fill="var(--fondo-bloque, #f4f7fb)"/>` +
        `<text text-anchor="middle" y="${e.sub ? -3 : 5}" font-size="13" font-weight="600" fill="currentColor">${esc(e.et)}</text>` +
        (e.sub ? `<text text-anchor="middle" y="14" font-size="11" fill="currentColor" opacity="0.75">${esc(e.sub)}</text>` : '');
    }
    default:
      return '';
  }
}

/** Etiqueta del componente (nombre y valor) fuera del símbolo. */
function etiqueta(e: Elemento): string {
  if (e.t === 'bloque' || e.t === 'punto' || (!e.et && !e.sub)) return '';
  if (e.t === 'texto') return `<text x="${e.x}" y="${e.y}" font-size="12" fill="currentColor" opacity="0.8">${esc(e.et)}</text>`;
  const vertical = e.rot === 90 || e.rot === 270;
  const lado = e.lado ?? (vertical ? 'der' : 'arriba');
  const [dx, dy, ancla] = lado === 'der' ? [16, -2, 'start'] : lado === 'izq' ? [-16, -2, 'end'] : lado === 'abajo' ? [0, 30, 'middle'] : [0, -30, 'middle'];
  const ex = e.t === 'transistor' ? (lado === 'izq' ? -26 : 26) : e.t === 'fuente' ? (lado === 'izq' ? -22 : 22) : 0;
  const ey = e.t === 'antena' ? -62 : 0;
  return `<text x="${e.x + dx + ex}" y="${e.y + dy + ey}" text-anchor="${ancla}" font-size="12" font-weight="600" fill="currentColor">${esc(e.et)}</text>` +
    (e.sub ? `<text x="${e.x + dx + ex}" y="${e.y + dy + ey + 13}" text-anchor="${ancla}" font-size="11" fill="currentColor" opacity="0.75">${esc(e.sub)}</text>` : '');
}

export function dibujarElemento(e: Elemento, i: number): string {
  if (e.t === 'texto') return `<g data-etapa="${e.etapa ?? 0}">${etiqueta(e)}</g>`;
  return `<g data-etapa="${e.etapa ?? 0}" data-elem="${i}">` +
    `<g transform="translate(${e.x} ${e.y}) rotate(${e.rot ?? 0})">${cuerpo(e)}</g>${etiqueta(e)}</g>`;
}
