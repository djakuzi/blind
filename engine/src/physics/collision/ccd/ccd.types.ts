import type { iVector3 } from '#math';
import type { tColliderShape } from '#physics/components';
import type { iContact } from '../contact/contact.types';

export interface iSweep {
  readonly shape: tColliderShape;
  readonly velocity?: Readonly<iVector3>;
  readonly acceleration?: Readonly<iVector3>;
}

export interface iSweepOptions {
  readonly skipInitial?: boolean;
  readonly margin?: number;
  readonly previousNormal?: Readonly<iVector3>;
}

export interface iSweepContact extends iContact {
  /** Fraction of the requested duration, in [0, 1]. */
  time: number;
}
