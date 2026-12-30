import type { iSphere } from '#physics/geometry';
import { radialContact } from '../../contact/contact';
import type { iContact } from '../../contact/contact.types';

export const sphereSphere = (a: iSphere, b: iSphere, out?: iContact): iContact | null =>
  radialContact(a.center, b.center, a.radius + b.radius, out);
