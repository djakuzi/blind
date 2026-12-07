import type { iVector3 } from '../vector3.types';
import { first, write } from './shared';

export const creation = {
  create: (x = 0, y = 0, z = 0, out?: iVector3): iVector3 => write(first.set(x, y, z), out),

  copy: (value: Readonly<iVector3>, out?: iVector3): iVector3 => write(value, out),
};
