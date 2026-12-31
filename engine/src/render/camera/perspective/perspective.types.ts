import type { iCameraViewOptions } from '../view/view.types';

export interface iPerspectiveCameraOptions extends iCameraViewOptions {
  /** Vertical field of view in radians. */
  readonly fov?: number;
}

export interface iPerspectiveCamera extends Required<iPerspectiveCameraOptions> {
  readonly type: 'perspective';
}
