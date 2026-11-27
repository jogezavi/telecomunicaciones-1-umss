// Registro de todas las partes de laboratorio que se pueden ejecutar en el navegador.
// Para agregar un laboratorio nuevo: crear src/labs/labNN.ts y sumarlo aquí.
import type { Parte } from './herramientas';
import { partesLab01 } from './lab01';
import { partesLab01b } from './lab01b';
import { partesLab02 } from './lab02';
import { partesLab03 } from './lab03';
import { partesLab04a, partesLab04b } from './lab04';
import { partesLab05a, partesLab05b } from './lab05';

export const partes: Record<string, Parte> = Object.fromEntries(
  [...partesLab01, ...partesLab01b, ...partesLab02, ...partesLab03, ...partesLab04a, ...partesLab04b, ...partesLab05a, ...partesLab05b].map((p) => [p.id, p]),
);
