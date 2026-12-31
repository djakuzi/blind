import type { iVector3 } from '#math';
import { copyVector } from '../../helpers/vector';

const ZERO = Object.freeze({ x: 0, y: 0, z: 0 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

export const copyTransformVector = (name: 'position' | 'rotation' | 'scale', value?: Readonly<iVector3>): Readonly<iVector3> => {
  if (value === undefined) return name === 'scale' ? UNIT_SCALE : ZERO;

  const vector = copyVector(`object ${name}`, value);

  if (name === 'scale' && (vector.x <= 0 || vector.y <= 0 || vector.z <= 0)) throw new RangeError('Object scale must be positive');

  return vector;
};
