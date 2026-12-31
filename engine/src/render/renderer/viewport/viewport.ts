import type { WebGLRenderer } from 'three';

// Canvas dimensions become signed integers in the WebGL viewport.
const MAX_DIMENSION = 0x7fffffff;

export const assertSize = (width: number, height: number): void => {
  if (!Number.isInteger(width) || width < 1 || width > MAX_DIMENSION) throw new RangeError('Invalid renderer width');

  if (!Number.isInteger(height) || height < 1 || height > MAX_DIMENSION) throw new RangeError('Invalid renderer height');
};

export const createViewport = (renderer: WebGLRenderer, width: number, height: number) => {
  // The host controls CSS size and device pixel ratio.
  renderer.setSize(width, height, false);

  const resize = (nextWidth: number, nextHeight: number): void => {
    assertSize(nextWidth, nextHeight);

    if (width === nextWidth && height === nextHeight) return;

    renderer.setSize(nextWidth, nextHeight, false);
    width = nextWidth;
    height = nextHeight;
  };

  return { resize, getAspect: () => width / height };
};
