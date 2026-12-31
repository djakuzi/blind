import { ecs, math, physics } from '@blind/engine';
import type { iWorld, tColliderShape } from '@blind/engine';

export interface iSandboxBody {
  id: number;
  kind: 'player' | 'crate' | 'wall';
  x: number;
  z: number;
  width: number;
  depth: number;
}

const { Body, Collider, Position, Velocity } = physics.components;
const { Vector3 } = math;
const SPEED = 5;

// Стыки неподвижных стен не должны попадать в счётчик контактов.
const WALL_FILTER = { category: 2, mask: 1 };

function createShape(kind: iSandboxBody['kind'], width: number, depth: number): tColliderShape {
  if (kind === 'player') {
    return { type: 'sphere', geometry: physics.geometry.Sphere.create(Vector3.create(), width / 2) };
  }

  const min = Vector3.create(-width / 2, -1, -depth / 2);
  const max = Vector3.create(width / 2, 1, depth / 2);

  return { type: 'box', geometry: physics.geometry.Box.create(min, max) };
}

function addBody(world: iWorld, kind: iSandboxBody['kind'], x: number, z: number, width: number, depth = width) {
  const id = world.createEntity();
  const position = world.setComponent(id, Position, Vector3.create(x, 0, z));
  const isWall = kind === 'wall';

  world.setComponent(id, Body, { type: isWall ? 'static' : 'kinematic' });
  world.setComponent(id, Collider, {
    mode: 'solid',
    shape: createShape(kind, width, depth),
    filter: isWall ? WALL_FILTER : undefined,
  });

  return { id, kind, position, width, depth };
}

export function createPhysicsExample(mode: 'physics' | 'arena') {
  const world = ecs.createWorld();
  const simulation = physics.simulation.create();

  for (const component of [Body, Position, Velocity, Collider]) {
    world.registerComponent(component);
  }

  world.addSystem(simulation.system);

  const player = addBody(world, 'player', -6, 0, 1.2);
  const crates = [addBody(world, 'crate', -1, 0, 1.5)];
  const walls = [
    addBody(world, 'wall', -8.2, 0, 0.4, 10),
    addBody(world, 'wall', 8.2, 0, 0.4, 10),
    addBody(world, 'wall', 0, -5.2, 16.8, 0.4),
    addBody(world, 'wall', 0, 5.2, 16.8, 0.4),
  ];

  if (mode === 'arena') {
    crates.push(addBody(world, 'crate', 2, 2.5, 1.5));
    walls.push(addBody(world, 'wall', 3, -2.5, 3, 1));
  }

  const bodies = [player, ...crates, ...walls];
  const playerVelocity = world.setComponent(player.id, Velocity, Vector3.create());
  const crateVelocities = crates.map(({ id }) => world.setComponent(id, Velocity, Vector3.create()));

  if (mode === 'physics') playerVelocity.x = SPEED;

  function tick(deltaTime: number, direction: { x: number; z: number }) {
    if (mode === 'arena') {
      const speed = SPEED / Math.max(1, Math.hypot(direction.x, direction.z));
      playerVelocity.x = direction.x * speed;
      playerVelocity.z = direction.z * speed;

      // На арене ящики движутся только пока их толкают.
      for (const velocity of crateVelocities) {
        velocity.x = 0;
        velocity.z = 0;
      }
    }

    world.runSystems(deltaTime);
  }

  function getBodies(): readonly iSandboxBody[] {
    return bodies.map(({ id, kind, position, width, depth }) => ({ id, kind, x: position.x, z: position.z, width, depth }));
  }

  return { tick, getBodies, getContactCount: () => simulation.getContacts().length };
}
