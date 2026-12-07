import * as scalar from './scalar';
import * as vector from './vector';
import * as angle from './angle';

export const math = {
  ...scalar,
  ...vector,
  ...angle,
};

export type * from './vector';
