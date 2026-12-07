import type { iVector3 } from '#math';

export interface iSphere {
  readonly center: Readonly<iVector3>;
  readonly radius: number;
}
