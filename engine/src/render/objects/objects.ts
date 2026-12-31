import { resolveDescription } from '../helpers/description';
import { Mesh } from './mesh/mesh';
import type { tRenderObject } from './objects.types';

export const objects = { Mesh };

export const resolveObject = (value: tRenderObject): tRenderObject => {
  switch (value?.type) {
    case 'mesh':
      return resolveDescription(value, Mesh.create);
    default:
      throw new RangeError('Unsupported render object');
  }
};

export type { iMesh, iMeshOptions } from './mesh/mesh.types';
export type { tRenderObject } from './objects.types';
