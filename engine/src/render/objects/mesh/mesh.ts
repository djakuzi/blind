import { resolveGeometry } from '../../geometry/geometry';
import { resolveMaterial } from '../../materials/materials';
import { freezeDescription } from '../../helpers/description';
import { copyTransformVector } from '../helpers/transform';
import type { iMesh, iMeshOptions } from './mesh.types';

const create = ({ id, geometry, material, position, rotation, scale }: iMeshOptions): iMesh => {
  if (!Number.isSafeInteger(id) || id < 1) throw new RangeError('Object ID must be a positive safe integer');

  return freezeDescription({
    type: 'mesh',
    id,
    geometry: resolveGeometry(geometry),
    material: resolveMaterial(material),
    position: copyTransformVector('position', position),
    rotation: copyTransformVector('rotation', rotation),
    scale: copyTransformVector('scale', scale),
  });
};

export const Mesh = { create };
