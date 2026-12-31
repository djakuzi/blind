import { assertDimension } from '../../helpers/dimension';
import { freezeDescription } from '../../../helpers/description';
import type { iPlaneGeometry, iPlaneGeometryOptions } from './plane.types';

const create = ({ width, height }: iPlaneGeometryOptions): iPlaneGeometry => {
  assertDimension('width', width);
  assertDimension('height', height);

  return freezeDescription({ type: 'plane', width, height });
};

export const Plane = { create };
