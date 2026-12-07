import type { iVector3 } from '#math';

export interface iSegment {
  readonly start: Readonly<iVector3>;
  readonly end: Readonly<iVector3>;
}
