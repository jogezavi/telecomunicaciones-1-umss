// Registro de todos los circuitos animados.
import type { Circuito } from './tipos';
import { circuitosAM } from './am';
import { circuitosFM } from './fm';

export const circuitos: Record<string, Circuito> = Object.fromEntries([...circuitosAM, ...circuitosFM].map((c) => [c.id, c]));
