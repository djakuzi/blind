import type { iVector2 } from '../vector2.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const arithmetic = {
  add: (a: Readonly<iVector2>, b: Readonly<iVector2>, out?: iVector2): iVector2 =>
    writeVector(toThree(a, scratchA).add(toThree(b, scratchB)), out),

  subtract: (a: Readonly<iVector2>, b: Readonly<iVector2>, out?: iVector2): iVector2 =>
    writeVector(toThree(a, scratchA).sub(toThree(b, scratchB)), out),

  scale: (value: Readonly<iVector2>, factor: number, out?: iVector2): iVector2 =>
    writeVector(toThree(value, scratchA).multiplyScalar(factor), out),

  addScaled: (a: Readonly<iVector2>, b: Readonly<iVector2>, factor: number, out?: iVector2): iVector2 =>
    writeVector(toThree(a, scratchA).addScaledVector(toThree(b, scratchB), factor), out),
};
