import { copyVector } from '../../helpers/vector';
import { resolveUp } from './orientation';
import type { iCameraViewOptions } from './view.types';

const DEFAULT_FAR = 1000;
const PERSPECTIVE_NEAR = 0.1;

export const createView = (options: iCameraViewOptions, projection: 'perspective' | 'orthographic'): Required<iCameraViewOptions> => {
  const { near = projection === 'perspective' ? PERSPECTIVE_NEAR : 0, far = DEFAULT_FAR } = options;

  if (!Number.isFinite(near) || near < 0 || (projection === 'perspective' && near === 0)) throw new RangeError('Invalid camera near plane');

  if (!Number.isFinite(far) || far <= near) throw new RangeError('Camera far plane must be finite and beyond the near plane');

  const position = copyVector('camera position', options.position);
  const target = copyVector('camera target', options.target);
  const up = resolveUp(position, target, options.up);

  return { position, target, up, near, far };
};
