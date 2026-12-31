import { render } from '@blind/engine/render';
import type { tRenderObject } from '@blind/engine/render';
import type { tSandboxPalette } from '../../stage/palette';
import type { iSandboxBody } from './physics';

export function createBoardCamera(aspect: number) {
  return render.camera.Orthographic.create({
    position: { x: 0, y: 20, z: 0 },
    target: { x: 0, y: 0, z: 0 },
    viewHeight: Math.max(12, 18 / aspect),
  });
}

export function createBoard(palette: tSandboxPalette) {
  const box = render.geometry.Box.create({ width: 1, height: 1, depth: 1 });
  const sphere = render.geometry.Sphere.create({ radius: 0.5 });
  const red = render.materials.Basic.create({ color: palette.red });
  const white = render.materials.Basic.create({ color: palette.white });
  const dark = render.materials.Basic.create({ color: palette.black });
  const amber = render.materials.Basic.create({ color: palette.amber });
  const grid = render.materials.Basic.create({ color: palette.blue, opacity: 0.25 });

  const lines: tRenderObject[] = [];

  function addLine(x: number, z: number, width: number, depth: number) {
    lines.push(
      render.objects.Mesh.create({
        id: lines.length + 1,
        geometry: box,
        material: grid,
        scale: { x: width, y: 0.01, z: depth },
        position: { x, y: -0.1, z },
      }),
    );
  }

  for (let x = -7; x <= 7; x++) addLine(x, 0, 0.018, 10);
  for (let z = -4; z <= 4; z++) addLine(0, z, 16, 0.018);

  return (bodies: readonly iSandboxBody[]) => {
    const objects = [...lines];

    for (const { id, kind, x, z, width, depth } of bodies) {
      // У одного тела может быть несколько визуальных деталей.
      const base = lines.length + id * 4;
      const player = kind === 'player';
      const material = player ? red : kind === 'wall' ? white : amber;
      objects.push(
        render.objects.Mesh.create({
          id: base,
          geometry: player ? sphere : box,
          material,
          position: { x, y: 0.6, z },
          scale: { x: width, y: 1.2, z: depth },
        }),
      );

      if (player) {
        objects.push(
          render.objects.Mesh.create({
            id: base + 1,
            geometry: box,
            material: dark,
            position: { x, y: 1.22, z },
            scale: { x: 0.9, y: 0.02, z: 0.4 },
          }),
        );

        for (const side of [-1, 1]) {
          objects.push(
            render.objects.Mesh.create({
              id: base + (side < 0 ? 2 : 3),
              geometry: box,
              material: white,
              position: { x: x + side * 0.19, y: 1.26, z },
              scale: { x: 0.1, y: 0.02, z: 0.22 },
            }),
          );
        }
      }

      if (kind === 'crate') {
        for (const side of [-1, 1]) {
          objects.push(
            render.objects.Mesh.create({
              id: base + (side < 0 ? 1 : 2),
              geometry: box,
              material: dark,
              position: { x, y: 1.23, z },
              scale: { x: width * 1.1, y: 0.02, z: 0.095 },
              rotation: { x: 0, y: (side * Math.PI) / 4, z: 0 },
            }),
          );
        }
      }
    }

    return objects;
  };
}
