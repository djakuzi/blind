import type { iVector2 } from '../vector2.types';
import { first, write } from './shared';

export const creation = {
  create: (x = 0, y = 0, out?: iVector2): iVector2 => write(first.set(x, y), out),

  copy: (value: Readonly<iVector2>, out?: iVector2): iVector2 => write(value, out),
};
