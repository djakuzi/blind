import { geometry } from './geometry/geometry';
import { materials } from './materials/materials';
import { objects } from './objects/objects';
import { scene } from './scene/scene';
import { camera } from './camera/camera';
import { createRenderer } from './renderer/renderer';

export const render = { geometry, materials, objects, scene, camera, create: createRenderer };

export type {
  iBoxGeometry,
  iBoxGeometryOptions,
  iSphereGeometry,
  iSphereGeometryOptions,
  iPlaneGeometry,
  iPlaneGeometryOptions,
  tRenderGeometry,
} from './geometry/geometry';
export type { iBasicMaterial, iBasicMaterialOptions, tRenderMaterial } from './materials/materials';
export type { iMesh, iMeshOptions, tRenderObject } from './objects/objects';
export type { iScene } from './scene/scene';
export type {
  iPerspectiveCamera,
  iPerspectiveCameraOptions,
  iOrthographicCamera,
  iOrthographicCameraOptions,
  tRenderCamera,
} from './camera/camera';
export type { iRenderer, iRendererOptions, iRenderFrame } from './renderer/renderer.types';
