import type { tRenderCamera } from '../camera/camera.types';
import type { tRenderObject } from '../objects/objects.types';

export interface iRendererOptions {
  readonly canvas: HTMLCanvasElement;
  /** Drawing buffer size in pixels. Defaults to the canvas dimensions. */
  readonly width?: number;
  readonly height?: number;
}

export interface iRenderFrame {
  readonly camera: tRenderCamera;
  /** Complete list of visible objects. IDs must be unique within the frame. */
  readonly objects: readonly tRenderObject[];
}

export interface iRenderer {
  render(frame: iRenderFrame): void;
  resize(width: number, height: number): void;
  dispose(): void;
}
