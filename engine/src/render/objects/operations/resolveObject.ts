import { Mesh } from '../mesh/mesh';
import { resolveDescription } from '../../helpers/description';
import type { tRenderObject } from '../objects.types';

export const resolveObject = (value: tRenderObject): tRenderObject => {
  switch (value?.type) {
    case 'mesh':
      return resolveDescription(value, Mesh.create);
    default:
      throw new RangeError('Unsupported render object');
  }
};
