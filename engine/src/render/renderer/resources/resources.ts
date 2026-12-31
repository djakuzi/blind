import { BoxGeometry, MeshBasicMaterial, PlaneGeometry, SphereGeometry } from 'three';
import type { BufferGeometry } from 'three';
import type { tRenderGeometry } from '../../geometry/geometry.types';
import type { tRenderMaterial } from '../../materials/materials.types';
import { createResourceCache } from './helpers/cache';

const getGeometryKey = (value: tRenderGeometry): string => {
  switch (value.type) {
    case 'box':
      return `box:${value.width}:${value.height}:${value.depth}`;
    case 'sphere':
      return `sphere:${value.radius}`;
    case 'plane':
      return `plane:${value.width}:${value.height}`;
  }
};

const createGeometry = (value: tRenderGeometry): BufferGeometry => {
  switch (value.type) {
    case 'box':
      return new BoxGeometry(value.width, value.height, value.depth);
    case 'sphere':
      return new SphereGeometry(value.radius);
    case 'plane':
      return new PlaneGeometry(value.width, value.height);
  }
};

const getMaterialKey = (value: tRenderMaterial): string => `${value.type}:${value.color}:${value.opacity}`;

const createMaterial = ({ color, opacity }: tRenderMaterial): MeshBasicMaterial =>
  new MeshBasicMaterial({ color, opacity, transparent: opacity < 1, depthWrite: opacity === 1 });

export const createResources = () => {
  const geometries = createResourceCache(getGeometryKey, createGeometry);
  const materials = createResourceCache(getMaterialKey, createMaterial);

  return {
    geometry: geometries.get,
    material: materials.get,
    // Sweep after visiting the full frame, including meshes whose transforms did not change.
    sweep: () => {
      geometries.sweep();
      materials.sweep();
    },
    dispose: () => {
      geometries.dispose();
      materials.dispose();
    },
  };
};
