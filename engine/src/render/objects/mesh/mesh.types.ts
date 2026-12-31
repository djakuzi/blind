import type { iVector3 } from '#math';
import type { tRenderGeometry } from '../../geometry/geometry.types';
import type { tRenderMaterial } from '../../materials/materials.types';

export interface iMeshOptions {
  readonly id: number;
  readonly geometry: tRenderGeometry;
  readonly material: tRenderMaterial;
  readonly position?: Readonly<iVector3>;
  /** Local Euler angles in radians, in XYZ order. */
  readonly rotation?: Readonly<iVector3>;
  /** Positive multipliers along the local axes. */
  readonly scale?: Readonly<iVector3>;
}

export interface iMesh extends Required<iMeshOptions> {
  readonly type: 'mesh';
}
