import { Matrix4, Vector3 } from 'three';
import type { Camera } from 'three';
import { scaledDirection } from '../../camera/view/orientation';
import type { tRenderCamera } from '../../camera/camera.types';

export const createOrientation = () => {
  const rotation = new Matrix4();
  const origin = new Vector3();
  const direction = new Vector3();

  return (camera: Camera, { position, target, up }: tRenderCamera): void => {
    const forward = scaledDirection(target.x - position.x, target.y - position.y, target.z - position.z);
    const vertical = scaledDirection(up.x, up.y, up.z);

    // Build the rotation at the origin. Adding a short direction back to a large position can erase it.
    direction.set(forward.x, forward.y, forward.z);
    camera.up.set(vertical.x, vertical.y, vertical.z);
    rotation.lookAt(origin, direction, camera.up);
    camera.quaternion.setFromRotationMatrix(rotation);
    camera.position.set(position.x, position.y, position.z);
  };
};
