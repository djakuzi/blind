import { math } from '#math';
import type { iVector3 } from '#math';

export const CONTACT_TOLERANCE = 1e-10;

export const closing = (a: iVector3, b: iVector3, n: iVector3) => math.Vector3.dot(a, n) - math.Vector3.dot(b, n);
