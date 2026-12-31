import { Box } from '../primitives/box/box';
import { Sphere } from '../primitives/sphere/sphere';
import { Plane } from '../primitives/plane/plane';
import { resolveDescription } from '../../helpers/description';
import type { tRenderGeometry } from '../geometry.types';

export const resolveGeometry = (value: tRenderGeometry): tRenderGeometry => {
  switch (value?.type) {
    case 'box':
      return resolveDescription(value, Box.create);
    case 'sphere':
      return resolveDescription(value, Sphere.create);
    case 'plane':
      return resolveDescription(value, Plane.create);
    default:
      throw new RangeError('Unsupported render geometry');
  }
};
