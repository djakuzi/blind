import type { iVector2 } from '../vector2.types';
import { first, second, read, write } from './shared';

export const arithmetic = {
  add: (a: Readonly<iVector2>, b: Readonly<iVector2>, out?: iVector2): iVector2 => write(read(a, first).add(read(b, second)), out),

  subtract: (a: Readonly<iVector2>, b: Readonly<iVector2>, out?: iVector2): iVector2 => write(read(a, first).sub(read(b, second)), out),

  scale: (value: Readonly<iVector2>, factor: number, out?: iVector2): iVector2 => write(read(value, first).multiplyScalar(factor), out),

  addScaled: (a: Readonly<iVector2>, b: Readonly<iVector2>, factor: number, out?: iVector2): iVector2 =>
    write(read(a, first).addScaledVector(read(b, second), factor), out),
};
