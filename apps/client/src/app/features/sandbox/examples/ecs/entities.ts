import { ecs } from '@blind/engine';
import { render } from '@blind/engine/render';
import type { tSandboxPalette } from '../../stage/palette';

const COLUMNS = 4;
const ROWS = 3;
export const ENTITY_LIMIT = COLUMNS * ROWS;
export const SHAPES = ['box', 'sphere'] as const;
export type tShape = (typeof SHAPES)[number];

const Shape = ecs.defineComponent<{ kind: tShape }>('Shape');

export function createEntityExample(palette: tSandboxPalette) {
  const world = ecs.createWorld();
  world.registerComponent(Shape);

  const getIds = () => world.query({ all: [Shape] });

  function add(kind: tShape) {
    if (getIds().length >= ENTITY_LIMIT) return;

    const id = world.createEntity();
    world.setComponent(id, Shape, { kind });
  }

  function removeLast() {
    const id = getIds().at(-1);

    if (id !== undefined) world.destroyEntity(id);
  }

  function getObjects() {
    return getIds().map((id, index) => {
      const isBox = world.getComponent(id, Shape)?.kind === 'box';

      return render.objects.Mesh.create({
        id,
        geometry: isBox
          ? render.geometry.Box.create({ width: 1.4, height: 1.4, depth: 1.4 })
          : render.geometry.Sphere.create({ radius: 0.75 }),
        material: render.materials.Basic.create({ color: isBox ? palette.red : palette.white }),
        position: { x: (index % COLUMNS) * 2.4 - 3.6, y: 0, z: Math.floor(index / COLUMNS) * 2.4 - 2.4 },
      });
    });
  }

  add('box');
  add('sphere');
  add('box');

  return { add, removeLast, clear: world.clearEntities, getObjects };
}

export function createEntityCamera(aspect: number) {
  return render.camera.Orthographic.create({
    position: { x: 0, y: 10, z: 3 },
    target: { x: 0, y: 0, z: 0 },
    viewHeight: Math.max(8, 10 / aspect),
  });
}
