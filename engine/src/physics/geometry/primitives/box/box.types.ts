import type { iVector3 } from '#math';

/** Axis-aligned box, including its boundary. */
export interface iBox {
  readonly min: Readonly<iVector3>;
  readonly max: Readonly<iVector3>;
}
