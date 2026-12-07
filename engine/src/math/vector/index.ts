import * as vector2 from './vector2/vector2';
import * as vector3 from './vector3/vector3';

export const vector = {
  ...vector2,
  ...vector3,
};

export type * from './vector2/vector2.types';
export type * from './vector3/vector3.types';
