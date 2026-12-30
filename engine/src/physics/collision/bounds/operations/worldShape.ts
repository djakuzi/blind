import { unsupportedShape } from '../../helpers/shape';
import { math } from '#math';
import type { iVector3 } from '#math';
import type { tColliderShape } from '#physics/components';

const { Vector3 } = math;

export const worldShape = (shape: tColliderShape, position: Readonly<iVector3>): tColliderShape => {
  if (shape.type === 'sphere') {
    const { center, radius } = shape.geometry;

    return { type: 'sphere', geometry: { center: Vector3.add(center, position), radius } };
  }

  if (shape.type !== 'box') return unsupportedShape(shape);

  const { min, max } = shape.geometry;

  return { type: 'box', geometry: { min: Vector3.add(min, position), max: Vector3.add(max, position) } };
};
