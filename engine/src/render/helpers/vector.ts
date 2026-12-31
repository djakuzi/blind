import type { iVector3 } from '#math';

export const copyVector = (name: string, value: Readonly<iVector3>): Readonly<iVector3> => {
  if (!value) throw new RangeError(`Missing ${name}`);

  const { x, y, z } = value;

  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) throw new RangeError(`Invalid ${name}`);

  return Object.freeze({ x, y, z });
};
