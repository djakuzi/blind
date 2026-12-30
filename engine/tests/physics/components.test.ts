import { ecs, physics } from '@blind/engine';
import { assert, test } from 'vitest';
import { v, sphere } from './fixtures/geometry';
const { Body, Position, Velocity, Acceleration, Collider } = physics.components;

// Проверяет: общие ключи в двух мирах → состояние векторов независимо.
test('physics component registration across worlds', () => {
  const a = ecs.createWorld(),
    b = ecs.createWorld();
  for (const world of [a, b]) {
    for (const key of Object.values(physics.components)) assert.isTrue(world.registerComponent(key));
  }
  const first = a.createEntity(),
    second = b.createEntity();
  const position = a.setComponent(first, Position, v());
  b.setComponent(second, Position, v());
  position.z = 3;
  assert.equal(b.getComponent(second, Position)?.z, 0);
});

// Проверяет: сочетания типа движения и режима контакта → доступны все четыре комбинации без ускорения.
test('motion type and collider mode are independent', () => {
  const world = ecs.createWorld();
  for (const key of Object.values(physics.components)) world.registerComponent(key);
  for (const type of ['static', 'kinematic'] as const)
    for (const mode of ['solid', 'sensor'] as const) {
      const id = world.createEntity();
      world.setComponent(id, Body, { type });
      world.setComponent(id, Collider, { mode, shape: sphere() });
      if (type === 'kinematic') world.setComponent(id, Velocity, v());
      assert.equal(world.getComponent(id, Body)?.type, type);
      assert.equal(world.getComponent(id, Collider)?.mode, mode);
    }
  assert.lengthOf(world.query({ all: [Body, Collider, Velocity], none: [Acceleration] }), 2);
});
