import { Mesh, Scene } from 'three';
import { resolveObject } from '../../objects/objects';
import type { tRenderObject } from '../../objects/objects.types';
import { createResources } from '../resources/resources';
import { assertVertexExtents } from '../resources/helpers/extent';

export const createSynchronization = () => {
  const scene = new Scene();
  const resources = createResources();
  const meshes = new Map<number, Mesh>();
  const pending = new Map<number, tRenderObject>();

  const apply = (object: tRenderObject): void => {
    const { id, position, rotation, scale } = object;
    const geometry = resources.geometry(object.geometry);
    const material = resources.material(object.material);
    let mesh = meshes.get(id);

    if (mesh) {
      mesh.geometry = geometry;
      mesh.material = material;
    } else {
      mesh = new Mesh(geometry, material);
      meshes.set(id, mesh);
      scene.add(mesh);
    }

    mesh.position.set(position.x, position.y, position.z);
    mesh.rotation.set(rotation.x, rotation.y, rotation.z, 'XYZ');
    mesh.scale.set(scale.x, scale.y, scale.z);
  };

  const removeMissing = (mesh: Mesh, id: number): void => {
    if (pending.has(id)) return;

    scene.remove(mesh);
    meshes.delete(id);
  };

  const sync = (objects: readonly tRenderObject[]): Scene => {
    // Validate the entire frame before changing the previous scene or releasing shared resources.
    try {
      for (const value of objects) {
        const object = resolveObject(value);

        if (pending.has(object.id)) throw new RangeError(`Duplicate render object ID: ${object.id}`);

        assertVertexExtents(object.geometry);
        pending.set(object.id, object);
      }

      meshes.forEach(removeMissing);
      pending.forEach(apply);
      resources.sweep();

      return scene;
    } finally {
      pending.clear();
    }
  };

  const dispose = (): void => {
    scene.clear();
    meshes.clear();
    resources.dispose();
  };

  return { sync, dispose };
};
