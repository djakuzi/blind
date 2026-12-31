import type { tRenderCamera, tRenderObject } from '@blind/engine/render';

export type tCameraFactory = (aspect: number) => tRenderCamera;
export type tPresentFrame = (objects: readonly tRenderObject[], camera: tCameraFactory) => void;

export interface PropsSandboxExample {
  present: tPresentFrame;
}
