import { Vector2 as ThreeVector2 } from 'three/src/math/Vector2.js';
import type { iVector2 } from '../vector2.types';

export const first = new ThreeVector2();
export const second = new ThreeVector2();

export const read = (value: Readonly<iVector2>, target: ThreeVector2): ThreeVector2 => target.set(value.x, value.y);

export const write = (value: Readonly<iVector2>, out: iVector2 = { x: 0, y: 0 }): iVector2 => {
  out.x = value.x;
  out.y = value.y;

  return out;
};
