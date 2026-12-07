import { Vector3 as ThreeVector3 } from 'three/src/math/Vector3.js';
import type { iVector3 } from '../vector3.types';

export const first = new ThreeVector3();
export const second = new ThreeVector3();

export const read = (value: Readonly<iVector3>, target: ThreeVector3): ThreeVector3 => target.set(value.x, value.y, value.z);

export const write = (value: Readonly<iVector3>, out: iVector3 = { x: 0, y: 0, z: 0 }): iVector3 => {
  out.x = value.x;
  out.y = value.y;
  out.z = value.z;

  return out;
};
