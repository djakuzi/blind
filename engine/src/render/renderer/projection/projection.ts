import { OrthographicCamera, PerspectiveCamera } from 'three';
import { createOrientation } from './orientation';
import { assertProjection } from './validation';
import type { tRenderCamera } from '../../camera/camera.types';

const DEGREES_PER_RADIAN = 180 / Math.PI;

export const createProjection = () => {
  const orient = createOrientation();
  const perspective = new PerspectiveCamera();
  const orthographic = new OrthographicCamera();

  return (view: tRenderCamera, aspect: number) => {
    const { near, far } = view;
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
    assertProjection(camera);
    orient(camera, view);

    return camera;
  };
};
