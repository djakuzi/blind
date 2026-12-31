import type { iVector3 } from '#math';

export interface iCameraViewOptions {
  readonly position: Readonly<iVector3>;
  readonly target: Readonly<iVector3>;
  /** Reference direction for the top of the image. */
  readonly up?: Readonly<iVector3>;
  readonly near?: number;
  readonly far?: number;
}
