import { render } from '@blind/engine/render';
import type { tSandboxPalette } from '../../stage/palette';

const MARKS = 60;

export function createDialCamera(aspect: number) {
  return render.camera.Orthographic.create({
    position: { x: 0, y: 0, z: 10 },
    target: { x: 0, y: 0, z: 0 },
    viewHeight: Math.max(10, 10 / aspect),
  });
}

export function createDial(palette: tSandboxPalette) {
  const dot = render.geometry.Sphere.create({ radius: 0.08 });
  const red = render.materials.Basic.create({ color: palette.red });
  const white = render.materials.Basic.create({ color: palette.white });
  const blue = render.materials.Basic.create({ color: palette.blue });
  const pointer = render.geometry.Box.create({ width: 0.08, height: 4, depth: 0.04 });

  function position(tick: number, radius: number, z: number) {
    const angle = (tick * Math.PI * 2) / MARKS;

    return { x: Math.sin(angle) * radius, y: Math.cos(angle) * radius, z };
  }

  const marks = Array.from({ length: MARKS }, (_, index) => {
    const major = index % 5 === 0;
    const size = major ? 1.8 : 1;

    return render.objects.Mesh.create({
      id: index + 1,
      geometry: dot,
      material: major ? white : blue,
      position: position(index, 4, 0),
      scale: { x: size, y: size, z: size },
    });
  });

  return (tick: number) => {
    const index = tick % MARKS;

    return [
      ...marks,
      render.objects.Mesh.create({
        id: MARKS + 1,
        geometry: pointer,
        material: red,
        position: position(index, 2, 0.2),
        rotation: { x: 0, y: 0, z: (-index * Math.PI * 2) / MARKS },
      }),
      render.objects.Mesh.create({
        id: MARKS + 2,
        geometry: dot,
        material: red,
        position: position(index, 4, 0.4),
        scale: { x: 3, y: 3, z: 3 },
      }),
      render.objects.Mesh.create({
        id: MARKS + 3,
        geometry: dot,
        material: white,
        position: position(0, 0, 0.4),
        scale: { x: 2, y: 2, z: 2 },
      }),
    ];
  };
}
