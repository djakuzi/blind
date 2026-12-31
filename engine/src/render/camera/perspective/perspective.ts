import { freezeDescription } from '../../helpers/description';
import { createView } from '../view/view';
import type { iPerspectiveCamera, iPerspectiveCameraOptions } from './perspective.types';

const DEFAULT_FOV = Math.PI / 3;

const create = (options: iPerspectiveCameraOptions): iPerspectiveCamera => {
  const { fov = DEFAULT_FOV } = options;

  if (!Number.isFinite(fov) || fov <= 0 || fov >= Math.PI) throw new RangeError('Camera fov must be between 0 and PI radians');

  return freezeDescription({ type: 'perspective', ...createView(options, 'perspective'), fov });
};

export const Perspective = { create };
