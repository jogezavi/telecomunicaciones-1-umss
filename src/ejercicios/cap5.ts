// Ejercicios resueltos del Capítulo 5 (Medios de transmisión y aplicaciones) con datos editables.
import { type Calculo, n, sci } from './cap1';
import { cat6, rg6, fspl } from '../labs/lab05';

const C = 299792458;
const deg = 180 / Math.PI;
const BANDAS: [string, number][] = [['ELF', 30], ['SLF', 300], ['ULF', 3e3], ['VLF', 3e4], ['LF', 3e5], ['MF', 3e6], ['HF', 3e7], ['VHF', 3e8], ['UHF', 3e9], ['SHF', 3e10], ['EHF', 3e11], ['THz / infrarrojo', 4.3e14], ['luz visible', 7.5e14], ['ultravioleta', Infinity]];
const largo = (m: number) => (m >= 1000 ? `${n(m / 1000, 3)}\\ \\text{km}` : m >= 1 ? `${n(m, 3)}\\ \\text{m}` : m >= 0.01 ? `${n(m * 100, 3)}\\ \\text{cm}` : m >= 1e-6 ? `${n(m * 1e6, 3)}\\ \\mu\\text{m}` : `${n(m * 1e9, 3)}\\ \\text{nm}`);

export const ejerciciosCap5: Record<string, Calculo> = {
  '5.1': {
    datos: [{ nombre: 'f', etiqueta: 'Frecuencia', min: 1, max: 1e16, paso: 1, valor: 2.4e9, unidad: 'Hz' }],
    resolver: ({ f }) => [
      `$\\lambda = \\dfrac{c}{f} = \\dfrac{2{,}998\\times10^8}{${sci(f, 4)}} = ${largo(C / f)}$`,
      `Banda: **${BANDAS.find(([, lim]) => f < lim)![0]}**. Una antena de media onda mediría $${largo(C / f / 2)}$.`,
    ],
  },
  '5.2': {
    datos: [
      { nombre: 'L', etiqueta: 'Longitud del enlace', min: 0.001, max: 1e4, paso: 0.001, valor: 80, unidad: 'km' },
      { nombre: 'a', etiqueta: 'Atenuación de la fibra', min: 0.01, max: 10, paso: 0.001, valor: 0.22, unidad: 'dB/km' },
      { nombre: 'nc', etiqueta: 'Conectores (0,5 dB c/u)', min: 0, max: 100, paso: 1, valor: 2 },
      { nombre: 'ne', etiqueta: 'Empalmes (0,1 dB c/u)', min: 0, max: 1000, paso: 1, valor: 8 },
      { nombre: 'Pt', etiqueta: 'Potencia del láser', min: -30, max: 30, paso: 0.1, valor: 0, unidad: 'dBm' },
      { nombre: 'S', etiqueta: 'Sensibilidad del receptor', min: -60, max: 0, paso: 0.1, valor: -28, unidad: 'dBm' },
    ],
    resolver: ({ L, a, nc, ne, Pt, S }) => {
      const At = L * a + nc * 0.5 + ne * 0.1, Pr = Pt - At;
      return [
        `**1.** $A = ${n(L, 1)}(${n(a, 3)}) + ${nc}(0{,}5) + ${ne}(0{,}1) = ${n(L * a)} + ${n(nc * 0.5, 1)} + ${n(ne * 0.1, 1)} = ${n(At)}\\ \\text{dB}$`,
        `**2.** $P_r = ${n(Pt, 1)} - ${n(At)} = ${n(Pr)}\\ \\text{dBm}$`,
        `**3.** Margen $= ${n(Pr)} - (${n(S, 1)}) = ${n(Pr - S)}\\ \\text{dB}$ ${Pr - S >= 3 ? '→ el enlace funciona con reserva' : Pr - S >= 0 ? '→ funciona, pero sin reserva' : '→ **no funciona**: falta potencia'}`,
      ];
    },
  },
  '5.3': {
    datos: [
      { nombre: 'f', etiqueta: 'Frecuencia', min: 1, max: 3000, paso: 1, valor: 600, unidad: 'MHz' },
      { nombre: 'L', etiqueta: 'Longitud del cable RG-6', min: 0.1, max: 2000, paso: 0.1, valor: 50, unidad: 'm' },
    ],
    resolver: ({ f, L }) => [
      `$\\alpha \\approx 0{,}66\\sqrt{f_{MHz}} = 0{,}66\\sqrt{${n(f, 0)}} = ${n(rg6(f), 3)}\\ \\text{dB/100 m}$`,
      `En $${n(L, 1)}$ m: $${n(rg6(f), 3)} \\times ${n(L / 100, 3)} = ${n((rg6(f) * L) / 100, 3)}\\ \\text{dB}$ $\\ $ (la señal sale con el $${n(100 * 10 ** (-(rg6(f) * L) / 1000), 1)}\\ \\%$ de la potencia)`,
    ],
  },
  '5.4': {
    datos: [
      { nombre: 'f', etiqueta: 'Frecuencia', min: 1, max: 250, paso: 1, valor: 100, unidad: 'MHz' },
      { nombre: 'L', etiqueta: 'Longitud del cable Cat 6', min: 1, max: 100, paso: 1, valor: 90, unidad: 'm' },
    ],
    resolver: ({ f, L }) => [
      `$IL = 1{,}808\\sqrt{f} + 0{,}017f + \\dfrac{0{,}2}{\\sqrt f} = ${n(1.808 * Math.sqrt(f), 3)} + ${n(0.017 * f, 3)} + ${n(0.2 / Math.sqrt(f), 3)} = ${n(cat6(f), 3)}\\ \\text{dB/100 m}$`,
      `En $${n(L, 0)}$ m: $${n((cat6(f) * L) / 100, 3)}\\ \\text{dB}$`,
    ],
  },
  '5.5': {
    datos: [
      { nombre: 'n1', etiqueta: 'Índice del núcleo', min: 1.01, max: 3, paso: 0.001, valor: 1.48 },
      { nombre: 'n2', etiqueta: 'Índice del revestimiento', min: 1, max: 3, paso: 0.001, valor: 1.46 },
      { nombre: 'L', etiqueta: 'Longitud', min: 0.001, max: 1000, paso: 0.001, valor: 1, unidad: 'km' },
    ],
    resolver: ({ n1, n2, L }) => {
      if (n2 >= n1) throw new Error('El núcleo debe tener mayor índice que el revestimiento.');
      const AN = Math.sqrt(n1 * n1 - n2 * n2), dt = ((L * 1e3 * n1) / C) * (n1 / n2 - 1);
      return [
        `**1. Ángulo crítico:** $\\theta_c = \\arcsin\\dfrac{n_2}{n_1} = \\arcsin\\dfrac{${n(n2, 3)}}{${n(n1, 3)}} = ${n(Math.asin(n2 / n1) * deg)}^\\circ$`,
        `**2. Apertura numérica:** $AN = \\sqrt{n_1^2 - n_2^2} = ${n(AN, 4)}$; $\\ $ ángulo de aceptación $= \\arcsin(AN) = ${n(Math.asin(Math.min(AN, 1)) * deg)}^\\circ$`,
        `**3. Dispersión modal:** $\\Delta t = \\dfrac{L n_1}{c}\\left(\\dfrac{n_1}{n_2} - 1\\right) = ${n(dt * 1e9)}\\ \\text{ns}$ $\\Rightarrow$ $R_{b,\\max} \\approx \\dfrac{1}{2\\Delta t} = ${n(1 / (2 * dt) / 1e6)}\\ \\text{Mb/s}$`,
      ];
    },
  },
  '5.6': {
    datos: [
      { nombre: 'd', etiqueta: 'Distancia', min: 0.001, max: 1e6, paso: 0.001, valor: 1, unidad: 'km' },
      { nombre: 'f', etiqueta: 'Frecuencia', min: 0.001, max: 1e6, paso: 0.001, valor: 2400, unidad: 'MHz' },
    ],
    resolver: ({ d, f }) => [
      `$FSPL = 32{,}44 + 20\\log_{10}(${n(d, 3)}) + 20\\log_{10}(${n(f, 1)}) = 32{,}44 + ${n(20 * Math.log10(d))} + ${n(20 * Math.log10(f))} = ${n(fspl(d, f))}\\ \\text{dB}$`,
      'Duplicar la distancia o la frecuencia suma 6,02 dB de pérdida.',
    ],
  },
  '5.7': {
    datos: [
      { nombre: 'Pt', etiqueta: 'Potencia del transmisor', min: -30, max: 70, paso: 0.1, valor: 30, unidad: 'dBm' },
      { nombre: 'Gt', etiqueta: 'Ganancia de la antena Tx', min: 0, max: 70, paso: 0.1, valor: 30, unidad: 'dBi' },
      { nombre: 'Gr', etiqueta: 'Ganancia de la antena Rx', min: 0, max: 70, paso: 0.1, valor: 30, unidad: 'dBi' },
      { nombre: 'f', etiqueta: 'Frecuencia', min: 1, max: 1e5, paso: 1, valor: 7000, unidad: 'MHz' },
      { nombre: 'd', etiqueta: 'Distancia', min: 0.01, max: 1e5, paso: 0.01, valor: 40, unidad: 'km' },
      { nombre: 'Lx', etiqueta: 'Otras pérdidas (cables, lluvia)', min: 0, max: 60, paso: 0.1, valor: 7, unidad: 'dB' },
      { nombre: 'S', etiqueta: 'Sensibilidad', min: -150, max: 0, paso: 0.1, valor: -80, unidad: 'dBm' },
    ],
    resolver: ({ Pt, Gt, Gr, f, d, Lx, S }) => {
      const L = fspl(d, f), Pr = Pt + Gt + Gr - L - Lx;
      return [
        `**1.** $FSPL = ${n(L)}\\ \\text{dB}$`,
        `**2.** $P_r = ${n(Pt, 1)} + ${n(Gt, 1)} + ${n(Gr, 1)} - ${n(L)} - ${n(Lx, 1)} = ${n(Pr)}\\ \\text{dBm}$`,
        `**3.** Margen de desvanecimiento $= ${n(Pr - S)}\\ \\text{dB}$`,
      ];
    },
  },
  '5.8': {
    datos: [{ nombre: 'h', etiqueta: 'Altura del satélite', min: 100, max: 100000, paso: 1, valor: 35786, unidad: 'km' }],
    resolver: ({ h }) => {
      const ida = ((2 * h * 1e3) / C) * 1e3;
      return [
        `**Un sentido** (usuario → satélite → estación): $\\dfrac{2h}{c} = \\dfrac{2(${n(h, 0)}\\ \\text{km})}{299\\,792\\ \\text{km/s}} = ${n(ida)}\\ \\text{ms}$`,
        `**Ida y vuelta** (pregunta y respuesta): $${n(2 * ida)}\\ \\text{ms}$, sin contar el procesamiento ni la red terrestre.`,
      ];
    },
  },
  '5.9': {
    datos: [
      { nombre: 'lat', etiqueta: 'Latitud de la estación', min: -89, max: 89, paso: 0.01, valor: -17.39, unidad: '°' },
      { nombre: 'lon', etiqueta: 'Longitud de la estación', min: -180, max: 180, paso: 0.01, valor: -66.16, unidad: '°' },
      { nombre: 'ls', etiqueta: 'Posición orbital del satélite', min: -180, max: 180, paso: 0.1, valor: -87.2, unidad: '°' },
      { nombre: 'f', etiqueta: 'Frecuencia', min: 1, max: 50, paso: 0.1, valor: 12, unidad: 'GHz' },
    ],
    resolver: ({ lat, lon, ls, f }) => {
      const R = 6378.137, r = 42164.17, cg = Math.cos(lat / deg) * Math.cos((lon - ls) / deg);
      const d = Math.sqrt(R * R + r * r - 2 * R * r * cg), el = Math.atan((cg - R / r) / Math.sqrt(1 - cg * cg)) * deg;
      if (el < 0) throw new Error('Desde ese lugar el satélite está bajo el horizonte.');
      return [
        `**1.** $\\cos\\gamma = \\cos(${n(lat)}^\\circ)\\cos(${n(lon - ls)}^\\circ) = ${n(cg, 4)}$`,
        `**2.** $d = \\sqrt{R^2 + r^2 - 2Rr\\cos\\gamma} = ${n(d, 1)}\\ \\text{km}$ $\\ (R = 6378\\ \\text{km},\\ r = 42\\,164\\ \\text{km})$`,
        `**3.** Elevación: $\\arctan\\dfrac{\\cos\\gamma - R/r}{\\sin\\gamma} = ${n(el)}^\\circ$; $\\ $ retardo $= ${n(((d * 1e3) / C) * 1e3)}\\ \\text{ms}$; $\\ FSPL(${n(f, 1)}\\ \\text{GHz}) = ${n(fspl(d, f * 1e3))}\\ \\text{dB}$`,
      ];
    },
  },
  '5.10': {
    datos: [
      { nombre: 'D', etiqueta: 'Diámetro del plato', min: 0.05, max: 100, paso: 0.01, valor: 1.2, unidad: 'm' },
      { nombre: 'f', etiqueta: 'Frecuencia', min: 0.1, max: 100, paso: 0.1, valor: 12, unidad: 'GHz' },
      { nombre: 'eta', etiqueta: 'Eficiencia', min: 0.1, max: 1, paso: 0.01, valor: 0.6 },
    ],
    resolver: ({ D, f, eta }) => {
      const l = C / (f * 1e9), G = eta * ((Math.PI * D) / l) ** 2;
      return [
        `**1.** $\\lambda = c/f = ${n(l * 100, 3)}\\ \\text{cm}$`,
        `**2.** $G = \\eta\\left(\\dfrac{\\pi D}{\\lambda}\\right)^2 = ${n(eta)}\\left(\\dfrac{\\pi(${n(D)})}{${n(l, 4)}}\\right)^2 = ${n(G, 0)} = ${n(10 * Math.log10(G))}\\ \\text{dBi}$`,
        `**3.** Ancho de haz $\\approx 70\\dfrac{\\lambda}{D} = ${n((70 * l) / D)}^\\circ$: hay que apuntarla con precisión.`,
      ];
    },
  },
  '5.11': {
    datos: [
      { nombre: 'f', etiqueta: 'Frecuencia', min: 0.001, max: 1e5, paso: 0.001, valor: 100, unidad: 'MHz' },
      { nombre: 'k', etiqueta: 'Factor de velocidad (acortamiento)', min: 0.5, max: 1, paso: 0.01, valor: 0.95 },
    ],
    resolver: ({ f, k }) => {
      const l = C / (f * 1e6);
      return [
        `**1.** $\\lambda = ${largo(l)}$; $\\ $ dipolo $\\lambda/2 = ${largo(l / 2)}$; $\\ $ largo físico $= ${n(k)}\\times\\lambda/2 = ${largo((k * l) / 2)}$`,
        `**2.** Monopolo $\\lambda/4 = ${largo(l / 4)}$ (físico: $${largo((k * l) / 4)}$)`,
      ];
    },
  },
};
