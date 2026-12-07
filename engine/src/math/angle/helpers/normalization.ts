import * as MathUtils from 'three/src/math/MathUtils.js';

const FULL_TURN = 2 * Math.PI;

export const normalize = (angle: number): number => MathUtils.euclideanModulo(angle, FULL_TURN);

export const normalizeSigned = (angle: number): number => {
  const normalized = normalize(angle);

  return normalized >= Math.PI ? normalized - FULL_TURN : normalized;
};

export const difference = (from: number, to: number): number => normalizeSigned(normalize(to) - normalize(from));
