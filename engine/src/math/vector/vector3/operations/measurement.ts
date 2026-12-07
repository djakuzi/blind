import type { iVector3 } from '../vector3.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const measurement = {
  length: (value: Readonly<iVector3>): number => toThree(value, scratchA).length(),

  lengthSquared: (value: Readonly<iVector3>): number => toThree(value, scratchA).lengthSq(),

  distance: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => toThree(a, scratchA).distanceTo(toThree(b, scratchB)),

  distanceSquared: (a: Readonly<iVector3>, b: Readonly<iVector3>): number => toThree(a, scratchA).distanceToSquared(toThree(b, scratchB)),

  /** Requires 0 <= min <= max. A zero vector remains zero. */
  clampLength: (value: Readonly<iVector3>, min: number, max: number, out?: iVector3): iVector3 =>
    writeVector(toThree(value, scratchA).clampLength(min, max), out),
};
