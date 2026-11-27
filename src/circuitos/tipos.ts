// Tipos de los circuitos animados.
import type { Param } from '../labs/herramientas';

export type Simbolo =
  | 'resistor' | 'capacitor' | 'inductor' | 'diodo' | 'varactor' | 'transistor' | 'antena' | 'tierra'
  | 'fuente' | 'bateria' | 'bloque' | 'amplificador' | 'multiplicador' | 'sumador' | 'transformador'
  | 'parlante' | 'microfono' | 'punto' | 'texto';

export type Elemento = {
  t: Simbolo; x: number; y: number;
  rot?: 0 | 90 | 180 | 270;
  et?: string; sub?: string;          // etiqueta y subetiqueta (valor)
  ancho?: number; alto?: number;      // para bloques
  etapa?: number;                     // etapa del recorrido (1, 2, …)
  senal?: string;                     // antena que irradia esta señal
  lado?: 'izq' | 'der' | 'arriba' | 'abajo'; // dónde va la etiqueta
};

export type Cable = { p: [number, number][]; s?: string; k?: number; etapa?: number; guiones?: boolean };
export type Sonda = { x: number; y: number; s: string; et: string; etapa?: number; ancho?: number; rango?: number };

export type Circuito = {
  id: string;
  titulo: string;
  descripcion: string;
  alto: number;                       // alto del lienzo (ancho fijo 900)
  elementos: Elemento[];
  cables: Cable[];
  sondas: Sonda[];
  params: Param[];
  etapas: string[];                   // explicación de cada etapa (índice 0 = etapa 1)
  materiales: { item: string; valor: string; nota?: string }[];
  notaArmado?: string;
  /** Calcula todas las señales en el instante t (tiempo «en cámara lenta», en segundos). */
  calcular: (t: number, dt: number, p: Record<string, number>, estado: Record<string, number>) => Record<string, number>;
  /** Texto de estado que se muestra bajo el circuito (opcional) */
  estadoTexto?: (p: Record<string, number>) => string;
};
