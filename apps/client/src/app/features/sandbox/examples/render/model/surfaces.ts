import { math } from '@blind/engine';
import { render } from '@blind/engine/render';
import type { iScene } from '@blind/engine/render';

export type tLight = 'left' | 'right' | 'off';
type tPosition = [x: number, y: number, z: number];
type tSize = [width: number, height: number, depth: number];

const FLOOR_WIDTH = 4.2;
const FLOOR_DEPTH = 3.2;

function shade(color: string, intensity: number) {
  const brightness = intensity ** (1 / 2.2);
  const channel = (offset: number) => {
    const value = Number.parseInt(color.slice(offset, offset + 2), 16);
    return Math.round(value * brightness)
      .toString(16)
      .padStart(2, '0');
  };

  return `#${channel(1)}${channel(3)}${channel(5)}`;
}

export function createSurfaces(scene: iScene, light: tLight) {
  const direction = math.Vector3.normalize({ x: light === 'left' ? -1 : 1, y: 1.4, z: 0 });
  const geometry = render.geometry.Plane.create({ width: 1, height: 1 });
  let id = 0;

  // Basic однотонный, поэтому вычисляем освещение отдельно для каждой грани.
  function face(color: string, [x, y, z]: tPosition, width: number, height: number, [nx, ny, nz]: tPosition) {
    const diffuse = Math.max(0, math.Vector3.dot({ x: nx, y: ny, z: nz }, direction));
    const intensity = light === 'off' ? 1 : 0.18 + 0.82 * diffuse + 0.55 * Math.max(0, nz);
    const material = render.materials.Basic.create({ color: shade(color, intensity) });

    scene.add(
      render.objects.Mesh.create({
        id: ++id,
        geometry,
        material,
        position: { x, y, z },
        rotation: { x: (-ny * Math.PI) / 2, y: Math.atan2(nx, nz), z: 0 },
        scale: { x: width, y: height, z: 1 },
      }),
    );
  }

  function top(color: string, position: tPosition, width: number, depth: number) {
    face(color, position, width, depth, [0, 1, 0]);
  }

  function front(color: string, position: tPosition, width: number, height: number) {
    face(color, position, width, height, [0, 0, 1]);
  }

  function block(color: string, [x, y, z]: tPosition, [width, height, depth]: tSize) {
    for (const sign of [-1, 1]) {
      face(color, [x + (sign * width) / 2, y, z], depth, height, [sign, 0, 0]);
      face(color, [x, y + (sign * height) / 2, z], width, depth, [0, sign, 0]);
      face(color, [x, y, z + (sign * depth) / 2], width, height, [0, 0, sign]);
    }

    if (light === 'off') return;

    // Лучи идут в плоскости XY, проекция блока на пол остаётся прямоугольной.
    const slope = direction.x / direction.y;
    const center = x - y * slope;
    const radius = (width + height * Math.abs(slope)) / 2;
    const left = Math.max(-FLOOR_WIDTH / 2, center - radius);
    const right = Math.min(FLOOR_WIDTH / 2, center + radius);

    if (right > left) top('#0b0b0c', [(left + right) / 2, 0.003, z], right - left, depth);
  }

  top('#424249', [0, 0, 0], FLOOR_WIDTH, FLOOR_DEPTH);

  return { block, front, top };
}
