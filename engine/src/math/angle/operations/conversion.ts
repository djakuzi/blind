import * as MathUtils from 'three/src/math/MathUtils.js';

export const conversion = {
  toRadians: (degrees: number): number => MathUtils.degToRad(degrees),

  toDegrees: (radians: number): number => MathUtils.radToDeg(radians),
};
