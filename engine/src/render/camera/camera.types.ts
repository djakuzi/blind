import type { iPerspectiveCamera } from './perspective/perspective.types';
import type { iOrthographicCamera } from './orthographic/orthographic.types';

export type * from './perspective/perspective.types';
export type * from './orthographic/orthographic.types';

export type tRenderCamera = iPerspectiveCamera | iOrthographicCamera;
