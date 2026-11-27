// Registro de ejercicios con datos editables, por número (ej.: '1.1').
import { ejerciciosCap1 } from './cap1';
import { ejerciciosCap2 } from './cap2';
import { ejerciciosCap3 } from './cap3';
import { ejerciciosCap4 } from './cap4';
import { ejerciciosCap5 } from './cap5';

export const ejercicios = { ...ejerciciosCap1, ...ejerciciosCap2, ...ejerciciosCap3, ...ejerciciosCap4, ...ejerciciosCap5 };
