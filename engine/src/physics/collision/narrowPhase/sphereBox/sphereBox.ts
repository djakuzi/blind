import { math } from '#math';
import { geometry } from '#physics/geometry';
import type { iBox, iSphere } from '#physics/geometry';
import { axisContact, radialContact } from '../../contact/contact';
import type { iContact } from '../../contact/contact.types';

const closest = math.Vector3.create();

export const sphereBox = ({ center, radius }: iSphere, box: iBox, out?: iContact): iContact | null => {
  if (!geometry.Box.containsPoint(box, center)) {
    return radialContact(center, geometry.Box.closestPoint(box, center, closest), radius, out);
  }

  // Inside the box the closest point is the center itself. Move the nearest face past the sphere.
  const { min, max } = box;

  return axisContact(
    center.x - min.x + radius,
    max.x - center.x + radius,
    center.y - min.y + radius,
    max.y - center.y + radius,
    center.z - min.z + radius,
    max.z - center.z + radius,
    out,
  );
};
