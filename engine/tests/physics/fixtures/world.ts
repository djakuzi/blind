import { ecs, physics } from '@blind/engine';
import type { iBody, iCollider, iVector3 } from '@blind/engine';
import { v } from './geometry';

interface iBodyOptions extends Partial<iBody>, Partial<iCollider> {
  position?: iVector3;
  velocity?: iVector3;
  acceleration?: iVector3;
}

export const setup = () => {
  const world = ecs.createWorld();
  const simulation = physics.simulation.create();
  const { Body, Position, Velocity, Acceleration, Collider } = physics.components;
  for (const key of Object.values(physics.components)) world.registerComponent(key);
  world.addSystem(simulation.system);
  const add = ({
    position = v(),
    velocity,
    acceleration,
    shape,
    mode = 'solid',
    type = velocity ? 'kinematic' : 'static',
    response,
    filter,
  }: iBodyOptions = {}) => {
    const id = world.createEntity();
    world.setComponent(id, Body, { type, response });
    world.setComponent(id, Position, position);
    if (velocity) world.setComponent(id, Velocity, velocity);
    if (acceleration) world.setComponent(id, Acceleration, acceleration);
    if (shape) world.setComponent(id, Collider, { mode, shape, filter });
    return { id, position, velocity, acceleration };
  };
  return {
    world,
    simulation,
    add,
    tick: (dt = 1) => {
      world.runSystems(dt);
      return simulation.getEvents();
    },
  };
};
