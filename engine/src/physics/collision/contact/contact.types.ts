import type { iVector3 } from '#math';

export interface iContact {
  /** Unit direction in which to move the second shape. */
  normal: iVector3;
  /** Distance to tangency, zero for touching shapes. */
  depth: number;
}
