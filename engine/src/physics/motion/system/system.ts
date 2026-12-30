import type { tSystem } from '#ecs';
import { math } from '#math';
import { components } from '#physics/components';
import { integrate } from '../integration/integrate';

const { Body, Position, Velocity, Acceleration } = components;
const { Vector3 } = math;

export const system: tSystem = (context, deltaTime) => {
  if (!Number.isFinite(deltaTime) || deltaTime < 0) throw new RangeError('Invalid motion delta time');

  if (deltaTime === 0) return;

  const nextPosition = Vector3.create();
  const nextVelocity = Vector3.create();

  for (const id of context.query({ all: [Body, Position, Velocity] })) {
    if (context.getComponent(id, Body)?.type !== 'kinematic') continue;

    const position = context.getComponent(id, Position);
    const velocity = context.getComponent(id, Velocity);

    if (!position || !velocity) continue;

    const acceleration = context.getComponent(id, Acceleration);
    integrate(position, velocity, acceleration, deltaTime, nextPosition, nextVelocity);

    if (!Vector3.isFinite(nextPosition) || (acceleration && !Vector3.isFinite(nextVelocity))) {
      throw new RangeError(`Motion exceeds the supported range for entity ${id}`);
    }

    Vector3.copy(nextPosition, position);

    if (acceleration) Vector3.copy(nextVelocity, velocity);
  }
};
