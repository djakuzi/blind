import type { Camera } from 'three';
import { isUsableMagnitude } from '../helpers/precision';

export const assertProjection = (camera: Camera): void => {
  const { elements } = camera.projectionMatrix;
  // Both projections are centered. These coefficients carry the X/Y scales and depth mapping.
  const validAxes = isUsableMagnitude(elements[0]) && isUsableMagnitude(elements[5]);
  const validDepth = isUsableMagnitude(elements[10]) && isUsableMagnitude(elements[14]);

  if (!validAxes || !validDepth || !elements.every(Number.isFinite) || !camera.projectionMatrixInverse.elements.every(Number.isFinite)) {
    throw new RangeError('Camera projection cannot be represented at this viewport size');
  }
};
