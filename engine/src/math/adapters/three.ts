import { clamp } from 'three/src/math/MathUtils.js';
import { Vector2 } from 'three/src/math/Vector2.js';
import { Vector3 } from 'three/src/math/Vector3.js';

// Internal compatibility probe. Third-party values never leave this boundary.
const hasNoBrowserGlobals: Extract<'window' | 'document', keyof typeof globalThis> extends never ? true : false = true;
export const checkThreeMath = (): boolean =>
  hasNoBrowserGlobals && clamp(2, 0, 1) === 1 && new Vector2(3, 4).length() === 5 && new Vector3(0, 3, 4).length() === 5;
