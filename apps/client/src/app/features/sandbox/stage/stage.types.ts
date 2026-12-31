import type { tRenderCamera, tRenderObject } from '@blind/engine/render';
import type { LocaleViewSandbox } from '@/app/shared/types/locale/views/sandbox';

export type tCameraFactory = (aspect: number) => tRenderCamera;
export type tPresentFrame = (objects: readonly tRenderObject[], camera: tCameraFactory) => void;

export interface PropsSandboxExample {
  ui: LocaleViewSandbox['index']['ui'];
  present: tPresentFrame;
}
