// WebGL may flush subnormal Float32 values to zero. A required scale or extent must survive the conversion.
const MIN_NORMAL_FLOAT32 = 2 ** -126;

export const isUsableMagnitude = (value: number): boolean => {
  const magnitude = Math.abs(Math.fround(value));

  return Number.isFinite(magnitude) && magnitude >= MIN_NORMAL_FLOAT32;
};
