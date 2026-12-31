import { Perspective } from './perspective/perspective';
import { Orthographic } from './orthographic/orthographic';

export const camera = {
  Perspective,
  Orthographic,
};

export { resolveCamera } from './operations/resolveCamera';
