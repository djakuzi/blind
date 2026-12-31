import { Box } from './primitives/box/box';
import { Sphere } from './primitives/sphere/sphere';
import { Plane } from './primitives/plane/plane';

export const geometry = {
  Box,
  Sphere,
  Plane,
};

export { resolveGeometry } from './operations/resolveGeometry';
