import { WebGLRenderer } from 'three';
import { resolveCamera } from '../camera/camera';
import { createProjection } from './projection/projection';
import { createSynchronization } from './synchronization/synchronization';
import { assertSize, createViewport } from './viewport/viewport';
import type { iRenderer, iRendererOptions } from './renderer.types';

export const createRenderer = (options: iRendererOptions): iRenderer => {
  const { canvas } = options;

  if (typeof canvas?.getContext !== 'function') throw new TypeError('Renderer requires a canvas');

  const { width = canvas.width, height = canvas.height } = options;
  assertSize(width, height);

  const renderer = new WebGLRenderer({ canvas, antialias: true });

  try {
    const viewport = createViewport(renderer, width, height);
    const project = createProjection();
    const synchronization = createSynchronization();
    let disposed = false;

    const assertActive = (): void => {
      if (disposed) throw new Error('Renderer is disposed');
    };

    return {
      render: (frame) => {
        assertActive();

        if (!Array.isArray(frame.objects)) throw new TypeError('Render frame requires an array of objects');

        const camera = resolveCamera(frame.camera);
        const scene = synchronization.sync(frame.objects);

        renderer.render(scene, project(camera, viewport.getAspect()));
      },
      resize: (nextWidth, nextHeight) => {
        assertActive();
        viewport.resize(nextWidth, nextHeight);
      },
      dispose: () => {
        if (disposed) return;

        disposed = true;

        try {
          synchronization.dispose();
        } finally {
          renderer.dispose();
        }
      },
    };
  } catch (error) {
    renderer.dispose();
    throw error;
  }
};
