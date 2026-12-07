import { scalar } from './scalar';
import { vector } from './vector';
import { angle } from './angle';

export const math = {
  ...scalar,
  ...vector,
  ...angle,
};

export type * from './vector';
