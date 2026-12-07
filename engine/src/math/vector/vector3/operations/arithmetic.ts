import type { iVector3 } from '../vector3.types';
import { first, second, read, write } from './shared';

export const arithmetic = {
  add: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(a, first).add(read(b, second)), out),

  subtract: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 => write(read(a, first).sub(read(b, second)), out),

  scale: (value: Readonly<iVector3>, factor: number, out?: iVector3): iVector3 => write(read(value, first).multiplyScalar(factor), out),

  addScaled: (a: Readonly<iVector3>, b: Readonly<iVector3>, factor: number, out?: iVector3): iVector3 =>
    write(read(a, first).addScaledVector(read(b, second), factor), out),
};
