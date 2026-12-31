export const assertDimension = (name: string, value: number): void => {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`Geometry ${name} must be finite and positive`);
};
