import { freezeDescription } from '../../helpers/description';
import { createView } from '../view/view';
import type { iOrthographicCamera, iOrthographicCameraOptions } from './orthographic.types';

const DEFAULT_VIEW_HEIGHT = 10;

const create = (options: iOrthographicCameraOptions): iOrthographicCamera => {
  const { viewHeight = DEFAULT_VIEW_HEIGHT } = options;

  if (!Number.isFinite(viewHeight) || viewHeight <= 0) throw new RangeError('Camera view height must be finite and positive');

  return freezeDescription({ type: 'orthographic', ...createView(options, 'orthographic'), viewHeight });
};

export const Orthographic = { create };
