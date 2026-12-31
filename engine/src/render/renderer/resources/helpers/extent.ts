import type { tRenderGeometry } from '../../../geometry/geometry.types';
import { isUsableMagnitude } from '../../helpers/precision';

const assertExtent = (value: number): void => {
  if (!isUsableMagnitude(value)) throw new RangeError('Geometry extent cannot be represented in a WebGL vertex buffer');
};

// Box and Plane vertices are offset from the center by half the corresponding dimension.
export const assertVertexExtents = (shape: tRenderGeometry): void => {
  if (shape.type === 'sphere') {
    assertExtent(shape.radius);

    return;
  }

  assertExtent(shape.width / 2);
  assertExtent(shape.height / 2);

  if (shape.type === 'box') assertExtent(shape.depth / 2);
};
