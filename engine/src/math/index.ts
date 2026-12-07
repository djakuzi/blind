import * as scalar from './scalar/scalar';
import * as vector2 from './vector2/vector2';
import * as vector3 from './vector3/vector3';
import * as angle from './angle/angle';

export const math = {
  ...scalar,
  ...vector2,
  ...vector3,
  ...angle,
};

export type * from './vector2/vector2.types';
export type * from './vector3/vector3.types';
