import type { iSystemContext } from '#ecs';
import { math } from '#math';
import { components } from '#physics/components';
import { integrate } from '#physics/motion';
import type { iStepBody } from './state.types';

const { Body, Position, Velocity, Acceleration, Collider } = components;
const { Vector3 } = math;

export const readBodies = (context: iSystemContext): iStepBody[] => {
  const bodies: iStepBody[] = [];

  for (const id of context.query({ all: [Body, Position] })) {
    const body = context.getComponent(id, Body);
    const position = context.getComponent(id, Position);

    if (!body || !position) continue;

    const velocity = body.type === 'kinematic' ? context.getComponent(id, Velocity) : undefined;
    const acceleration = velocity ? context.getComponent(id, Acceleration) : undefined;
    const collider = context.getComponent(id, Collider);

    if (!collider && !velocity) continue;

    if (!Vector3.isFinite(position) || (velocity && !Vector3.isFinite(velocity)) || (acceleration && !Vector3.isFinite(acceleration)))
      throw new RangeError(`Invalid physics state for entity ${id}`);

    bodies.push({
      id,
      collider,
      movable: !!velocity,
      response: body.response ?? 'slide',
      position: Vector3.copy(position),
      velocity: velocity ? Vector3.copy(velocity) : Vector3.create(),
      acceleration: acceleration ? Vector3.copy(acceleration) : Vector3.create(),
      targetPosition: position,
      targetVelocity: velocity,
    });
  }

  return bodies;
};

export const advance = (bodies: iStepBody[], seconds: number): void => {
  if (seconds === 0) return;

  const next = Vector3.create();

  for (const body of bodies) {
    if (!body.movable) continue;

    integrate(body.position, body.velocity, body.acceleration, seconds, body.position, next);
    Vector3.copy(next, body.velocity);
  }
};

export const commit = (bodies: iStepBody[]): void => {
  for (const body of bodies) {
    if (!Vector3.isFinite(body.position) || !Vector3.isFinite(body.velocity))
      throw new RangeError(`Invalid physics result for entity ${body.id}`);
  }

  for (const body of bodies) {
    if (!body.targetVelocity) continue;

    Vector3.copy(body.position, body.targetPosition);
    Vector3.copy(body.velocity, body.targetVelocity);
  }
};
