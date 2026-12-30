import { math } from '#math';
import type { iVector3 } from '#math';
import type { iContact } from './contact.types';

const writeContact = (x: number, y: number, z: number, depth: number, out?: iContact): iContact => {
  if (!Number.isFinite(depth)) throw new RangeError('Contact depth exceeds the supported range');

  const result = out ?? { normal: math.Vector3.create(), depth: 0 };
  math.Vector3.create(x, y, z, result.normal);
  result.depth = Math.max(0, depth);

  return result;
};

export const radialContact = (from: Readonly<iVector3>, to: Readonly<iVector3>, radius: number, out?: iContact): iContact | null => {
  const x = to.x - from.x;
  const y = to.y - from.y;
  const z = to.z - from.z;
  const distance = Math.hypot(x, y, z);

  if (distance > radius) return null;

  if (distance === 0) return writeContact(1, 0, 0, radius, out);

  const depth = radius - distance;

  // Subnormal distances lose precision before division. Rescale only the direction.
  if (distance < 2 ** -1022) {
    const scale = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    const length = Math.hypot(x / scale, y / scale, z / scale);

    return writeContact(x / scale / length, y / scale / length, z / scale / length, depth, out);
  }

  return writeContact(x / distance, y / distance, z / distance, depth, out);
};

// Signed-axis candidates are translation distances, including when one shape contains the other.
export const axisContact = (
  positiveX: number,
  negativeX: number,
  positiveY: number,
  negativeY: number,
  positiveZ: number,
  negativeZ: number,
  out?: iContact,
): iContact | null => {
  const depth = Math.min(positiveX, negativeX, positiveY, negativeY, positiveZ, negativeZ);

  if (depth < 0) return null;

  if (depth === positiveX) return writeContact(1, 0, 0, depth, out);

  if (depth === negativeX) return writeContact(-1, 0, 0, depth, out);

  if (depth === positiveY) return writeContact(0, 1, 0, depth, out);

  if (depth === negativeY) return writeContact(0, -1, 0, depth, out);

  if (depth === positiveZ) return writeContact(0, 0, 1, depth, out);

  return writeContact(0, 0, -1, depth, out);
};
