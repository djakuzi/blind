import type { iVector3 } from '../vector3.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const arithmetic = {
  add: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 =>
    writeVector(toThree(a, scratchA).add(toThree(b, scratchB)), out),

  subtract: (a: Readonly<iVector3>, b: Readonly<iVector3>, out?: iVector3): iVector3 =>
    writeVector(toThree(a, scratchA).sub(toThree(b, scratchB)), out),

  scale: (value: Readonly<iVector3>, factor: number, out?: iVector3): iVector3 =>
    writeVector(toThree(value, scratchA).multiplyScalar(factor), out),

  addScaled: (a: Readonly<iVector3>, b: Readonly<iVector3>, factor: number, out?: iVector3): iVector3 =>
    writeVector(toThree(a, scratchA).addScaledVector(toThree(b, scratchB), factor), out),
};
