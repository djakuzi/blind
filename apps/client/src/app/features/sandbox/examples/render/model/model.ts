import { render } from '@blind/engine/render';
import type { iScene, tRenderCamera } from '@blind/engine/render';
import { createSurfaces } from './surfaces';
import type { tLight } from './surfaces';

interface iModelOptions {
  light: tLight;
  texture: boolean;
}

const WHITE = '#f7f7f8';
const RED = '#d92d32';
const BLACK = '#0b0b0c';
const STEEL = '#5f5f66';

export function addModel(scene: iScene, options: iModelOptions) {
  const { block, front, top } = createSurfaces(scene, options.light);

  // Голова, визор, антенна и шея.
  block(WHITE, [0, 2.65, 0], [2.14, 1.1, 1.35]);
  block(BLACK, [0, 2.65, 0.705], [1.92, 0.82, 0.1]);
  block(STEEL, [-0.74, 3.32, -0.3], [0.07, 0.24, 0.07]);
  block(RED, [-0.74, 3.48, -0.3], [0.2, 0.2, 0.2]);
  block(STEEL, [0, 1.99, 0], [0.68, 0.22, 0.6]);

  block(RED, [0, 1.33, 0], [1.5, 1.1, 0.94]);

  for (const side of [-1, 1]) {
    front(WHITE, [side * 0.39, 2.68, 0.76], 0.17, 0.38);
    front(RED, [side * 0.64, 2.44, 0.76], 0.2, 0.06);
    block(RED, [side * 1.16, 2.65, 0], [0.22, 0.68, 0.78]);

    // Плечо, рука, перчатка.
    block(WHITE, [side * 0.97, 1.61, 0], [0.44, 0.5, 0.72]);
    block(STEEL, [side * 0.97, 1.25, 0], [0.28, 0.22, 0.36]);
    block(RED, [side * 0.97, 0.92, 0.07], [0.46, 0.44, 0.56]);

    block(STEEL, [side * 0.43, 0.57, 0], [0.41, 0.42, 0.48]);
    block(WHITE, [side * 0.43, 0.18, 0.09], [0.66, 0.36, 0.98]);
  }

  if (!options.texture) return;

  // Шахматная маска на груди и шлеме. Каждый цветной пиксель — одна плоскость.
  const pixel = 0.15;

  for (let row = 0; row < 4; row++) {
    for (let column = 0; column < 8; column++) {
      if ((column + row) % 2 !== 0) continue;

      const x = (column - 3.5) * pixel;
      const offset = (row - 1.5) * pixel;
      front(WHITE, [x, 1.33 - offset, 0.475], pixel, pixel);
      top(RED, [x, 3.205, offset], pixel, pixel);
    }
  }
}

export function createModelCamera(top: boolean, aspect: number): tRenderCamera {
  const target = { x: 0, y: 1.2, z: 0 };

  if (top) {
    return render.camera.Orthographic.create({ position: { x: 0, y: 10, z: 0 }, target, viewHeight: Math.max(3.8, 4.8 / aspect) });
  }

  const distance = Math.max(1, 1 / aspect);

  return render.camera.Perspective.create({
    position: { x: 3 * distance, y: target.y + 2.5 * distance, z: 6 * distance },
    target,
    fov: Math.PI / 4,
  });
}
