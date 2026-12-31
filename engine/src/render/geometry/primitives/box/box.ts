import { assertDimension } from '../../helpers/dimension';
import { freezeDescription } from '../../../helpers/description';
import type { iBoxGeometry, iBoxGeometryOptions } from './box.types';

const create = ({ width, height, depth }: iBoxGeometryOptions): iBoxGeometry => {
  assertDimension('width', width);
  assertDimension('height', height);
  assertDimension('depth', depth);

  return freezeDescription({ type: 'box', width, height, depth });
};

export const Box = { create };
