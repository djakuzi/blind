import type { iVector2 } from '../vector2.types';
import { writeVector, scratchA } from '../helpers';

export const creation = {
  create: (x = 0, y = 0, out?: iVector2): iVector2 => writeVector(scratchA.set(x, y), out),

  copy: (value: Readonly<iVector2>, out?: iVector2): iVector2 => writeVector(value, out),
};
