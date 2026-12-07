import type { iVector2 } from '../vector2.types';
import { toThree, writeVector } from '../helpers/conversion';
import { scratchA, scratchB } from '../helpers/scratch';

export const measurement = {
  length: (value: Readonly<iVector2>): number => toThree(value, scratchA).length(),

  lengthSquared: (value: Readonly<iVector2>): number => toThree(value, scratchA).lengthSq(),

  distance: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => toThree(a, scratchA).distanceTo(toThree(b, scratchB)),

  distanceSquared: (a: Readonly<iVector2>, b: Readonly<iVector2>): number => toThree(a, scratchA).distanceToSquared(toThree(b, scratchB)),

  /** Requires 0 <= min <= max. A zero vector remains zero. */
  clampLength: (value: Readonly<iVector2>, min: number, max: number, out?: iVector2): iVector2 =>
    writeVector(toThree(value, scratchA).clampLength(min, max), out),
};
