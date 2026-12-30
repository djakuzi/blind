import { math } from '#math';
import type { iVector3 } from '#math';

const { Vector3 } = math;

export const integrate = (
  position: Readonly<iVector3>,
  velocity: Readonly<iVector3>,
  acceleration: Readonly<iVector3> | undefined,
  deltaTime: number,
  nextPosition: iVector3,
  nextVelocity: iVector3,
): void => {
  if (acceleration) {
    // Midpoint velocity gives the exact displacement for constant acceleration.
    Vector3.addScaled(velocity, acceleration, deltaTime / 2, nextVelocity);
    Vector3.addScaled(position, nextVelocity, deltaTime, nextPosition);
    Vector3.addScaled(velocity, acceleration, deltaTime, nextVelocity);
  } else {
    Vector3.addScaled(position, velocity, deltaTime, nextPosition);
  }
};
