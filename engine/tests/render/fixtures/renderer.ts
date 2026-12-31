import { Mesh } from 'three';
import type { BufferGeometry, Camera, MeshBasicMaterial, Scene } from 'three';
import { vi } from 'vitest';

export const createRendererFixture = () => {
  const canvas = { width: 320, height: 240, getContext: () => ({}) } as unknown as HTMLCanvasElement;
  const backend = {
    domElement: canvas,
    setSize: vi.fn((width: number, height: number, _updateStyle?: boolean) => {
      canvas.width = width;
      canvas.height = height;
    }),
    render: vi.fn<(scene: Scene, camera: Camera) => void>(),
    dispose: vi.fn(),
  };

  const camera = () => backend.render.mock.lastCall![1];
  const meshes = () =>
    backend.render.mock.lastCall![0].children.filter((child): child is Mesh<BufferGeometry, MeshBasicMaterial> => child instanceof Mesh);

  return { canvas, backend, camera, meshes };
};
