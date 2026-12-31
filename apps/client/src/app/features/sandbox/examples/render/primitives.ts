import { render } from '@blind/engine/render';
import type { iScene } from '@blind/engine/render';

export const EXAMPLES = ['scene', 'box', 'sphere', 'plane'] as const;
export const CAMERAS = ['perspective', 'top'] as const;

export type tExample = (typeof EXAMPLES)[number];
export type tCamera = (typeof CAMERAS)[number];

interface iPrimitiveColors {
  box: string;
  sphere: string;
  plane: string;
}

export function addPrimitives(scene: iScene, example: tExample, colors: iPrimitiveColors) {
  const together = example === 'scene';

  if (together || example === 'box') {
    const box = render.objects.Mesh.create({
      id: 1,
      geometry: render.geometry.Box.create({ width: 2, height: 2, depth: 2 }),
      material: render.materials.Basic.create({ color: colors.box }),
      position: { x: together ? -1.5 : 0, y: 0, z: 0 },
    });

    scene.add(box);
  }

  if (together || example === 'sphere') {
    const sphere = render.objects.Mesh.create({
      id: 2,
      geometry: render.geometry.Sphere.create({ radius: 1 }),
      material: render.materials.Basic.create({ color: colors.sphere }),
      position: { x: together ? 1.5 : 0, y: 0, z: 0 },
    });

    scene.add(sphere);
  }

  if (together || example === 'plane') {
    const plane = render.objects.Mesh.create({
      id: 3,
      geometry: render.geometry.Plane.create({ width: 7, height: 4 }),
      material: render.materials.Basic.create({ color: colors.plane, opacity: 0.6 }),
      position: { x: 0, y: together ? -1 : 0, z: 0 },
      rotation: { x: -Math.PI / 2, y: 0, z: 0 },
    });

    scene.add(plane);
  }
}

export function createExampleCamera(camera: tCamera, example: tExample, aspect: number) {
  const target = { x: 0, y: 0, z: 0 };
  const wide = example === 'scene' || example === 'plane';
  const viewHeight = wide ? Math.max(7, 9 / aspect) : Math.max(4, 4 / aspect);

  if (camera === 'top') {
    return render.camera.Orthographic.create({ position: { x: 0, y: 10, z: 0 }, target, viewHeight });
  }

  return render.camera.Perspective.create({
    position: { x: 0.5 * viewHeight, y: 0.75 * viewHeight, z: viewHeight },
    target,
    fov: Math.PI / 4,
  });
}
