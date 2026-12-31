import { assertDimension } from '../../helpers/dimension';
import { freezeDescription } from '../../../helpers/description';
import type { iSphereGeometry, iSphereGeometryOptions } from './sphere.types';

const create = ({ radius }: iSphereGeometryOptions): iSphereGeometry => {
  assertDimension('radius', radius);

  return freezeDescription({ type: 'sphere', radius });
};

export const Sphere = { create };
