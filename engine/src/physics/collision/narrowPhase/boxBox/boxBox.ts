import type { iBox } from '#physics/geometry';
import { axisContact } from '../../contact/contact';
import type { iContact } from '../../contact/contact.types';

export const boxBox = (a: iBox, b: iBox, out?: iContact): iContact | null =>
  axisContact(a.max.x - b.min.x, b.max.x - a.min.x, a.max.y - b.min.y, b.max.y - a.min.y, a.max.z - b.min.z, b.max.z - a.min.z, out);
