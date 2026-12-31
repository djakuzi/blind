import { Perspective } from './perspective/perspective';
import { Orthographic } from './orthographic/orthographic';
import { resolveDescription } from '../helpers/description';
import type { tRenderCamera } from './camera.types';

export const camera = { Perspective, Orthographic };

export const resolveCamera = (value: tRenderCamera): tRenderCamera => {
  switch (value?.type) {
    case 'perspective':
      return resolveDescription(value, Perspective.create);
    case 'orthographic':
      return resolveDescription(value, Orthographic.create);
    default:
      throw new RangeError('Unsupported render camera');
  }
};

export type { iPerspectiveCamera, iPerspectiveCameraOptions } from './perspective/perspective.types';
export type { iOrthographicCamera, iOrthographicCameraOptions } from './orthographic/orthographic.types';
export type { tRenderCamera } from './camera.types';
