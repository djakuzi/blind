import { math, physics } from '@blind/engine';

export const v = math.Vector3.create;
export const sphere = (center = v(), radius = 1) => ({ type: 'sphere', geometry: physics.geometry.Sphere.create(center, radius) }) as const;
export const box = (min = v(-1, -1, -1), max = v(1, 1, 1)) => ({ type: 'box', geometry: physics.geometry.Box.create(min, max) }) as const;
export const wall = () => box(v(5, -20, -20), v(6, 20, 20));
