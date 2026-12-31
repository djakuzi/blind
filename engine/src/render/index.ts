import { geometry } from './geometry/geometry';
import { materials } from './materials/materials';
import { objects } from './objects/objects';
import { scene } from './scene/scene';
import { camera } from './camera/camera';
import { createRenderer } from './renderer/renderer';

export const render = {
  geometry,
  materials,
  objects,
  scene,
  camera,
  create: createRenderer,
};

export type * from './geometry/geometry.types';
export type * from './materials/materials.types';
export type * from './objects/objects.types';
export type * from './scene/scene.types';
export type * from './camera/camera.types';
export type * from './renderer/renderer.types';
