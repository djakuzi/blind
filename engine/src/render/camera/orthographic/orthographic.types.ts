import type { iCameraViewOptions } from '../view/view.types';

export interface iOrthographicCameraOptions extends iCameraViewOptions {
  /** Vertical span in world units, independent of viewport resolution. */
  readonly viewHeight?: number;
}

export interface iOrthographicCamera extends Required<iOrthographicCameraOptions> {
  readonly type: 'orthographic';
}
