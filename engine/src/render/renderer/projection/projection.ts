import { OrthographicCamera, PerspectiveCamera } from 'three';
import type { tRenderCamera } from '../../camera/camera.types';

const DEGREES_PER_RADIAN = 180 / Math.PI;

export const createProjection = () => {
  const perspective = new PerspectiveCamera();
  const orthographic = new OrthographicCamera();

  return (view: tRenderCamera, aspect: number) => {
    const { position, target, up, near, far } = view;
    const camera = view.type === 'perspective' ? perspective : orthographic;

    if (view.type === 'perspective') {
      perspective.fov = view.fov * DEGREES_PER_RADIAN;
      perspective.aspect = aspect;
    } else {
      const halfHeight = view.viewHeight / 2;
      const halfWidth = halfHeight * aspect;

      orthographic.left = -halfWidth;
      orthographic.right = halfWidth;
      orthographic.top = halfHeight;
      orthographic.bottom = -halfHeight;
    }

    camera.near = near;
    camera.far = far;
    camera.updateProjectionMatrix();
    camera.position.set(position.x, position.y, position.z);
    camera.up.set(up.x, up.y, up.z);
    camera.lookAt(target.x, target.y, target.z);

    return camera;
  };
};
