import type { tColliderShape } from '#physics/components';

// A point or an axis-aligned box, expanded by a radius. Shared by bounds and CCD.
export const getShapeCore = (shape: tColliderShape) => {
  switch (shape.type) {
    case 'sphere': {
      const { center, radius } = shape.geometry;

      return { min: center, max: center, radius };
    }
    case 'box':
      return { min: shape.geometry.min, max: shape.geometry.max, radius: 0 };
    default:
      return unsupportedShape(shape);
  }
};

export const unsupportedShape = (shape: never): never => {
  throw new TypeError('Unsupported collider shape: ' + String(shape));
};
