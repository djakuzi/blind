import type { iBoxGeometry } from './primitives/box/box.types';
import type { iSphereGeometry } from './primitives/sphere/sphere.types';
import type { iPlaneGeometry } from './primitives/plane/plane.types';

export type * from './primitives/box/box.types';
export type * from './primitives/sphere/sphere.types';
export type * from './primitives/plane/plane.types';

export type tRenderGeometry = iBoxGeometry | iSphereGeometry | iPlaneGeometry;
