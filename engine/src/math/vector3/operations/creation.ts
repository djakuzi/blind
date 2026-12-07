import type { iVector3 } from '../vector3.types';
import { writeVector } from '../helpers/conversion';
import { scratchA } from '../helpers/scratch';

export const creation = {
  create: (x = 0, y = 0, z = 0, out?: iVector3): iVector3 => writeVector(scratchA.set(x, y, z), out),

  copy: (value: Readonly<iVector3>, out?: iVector3): iVector3 => writeVector(value, out),
};
