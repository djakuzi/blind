import type { iBoxGeometry } from './primitives/box/box.types';
import type { iSphereGeometry } from './primitives/sphere/sphere.types';
import type { iPlaneGeometry } from './primitives/plane/plane.types';

export type tRenderGeometry = iBoxGeometry | iSphereGeometry | iPlaneGeometry;
