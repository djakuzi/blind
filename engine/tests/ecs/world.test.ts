import { ecs } from '@blind/engine';
import { assert, test } from 'vitest';
const Value = ecs.defineComponent<{ amount: number }>('value');

// Проверяет: повторная регистрация ключа и другое определение с тем же именем → различаются повтор и конфликт.
test('component identity and registration', () => {
  const world = ecs.createWorld();
  const id = world.createEntity();
  assert.throws(() => world.setComponent(id, Value, { amount: 1 }));
  assert.isTrue(world.registerComponent(Value));
  assert.isFalse(world.registerComponent(Value));
  assert.throws(() => world.registerComponent(ecs.defineComponent('value')));
  const value = { amount: 1 };
  world.setComponent(id, Value, value);
  assert.equal(world.getComponent(id, Value), value);
});

// Проверяет: совпадающие идентификаторы в разных мирах → удаление и очистка изолированы.
test('world isolation and monotonic ids', () => {
  const a = ecs.createWorld(),
    b = ecs.createWorld();
  for (const world of [a, b]) world.registerComponent(Value);
  const first = a.createEntity(),
    other = b.createEntity();
  a.setComponent(first, Value, { amount: 1 });
  b.setComponent(other, Value, { amount: 2 });
  assert.isTrue(a.destroyEntity(first));
  assert.isUndefined(a.getComponent(first, Value));
  assert.throws(() => a.setComponent(first, Value, { amount: 3 }));
  const second = a.createEntity();
  a.clearEntities();
  const third = a.createEntity();
  assert.isAbove(third, second);
  a.setComponent(third, Value, { amount: 3 });
  assert.equal(b.getComponent(other, Value)?.amount, 2);
});

// Проверяет: совместные условия запроса → сохраняются порядок создания и снимок выборки.
test('query filters and snapshot order', () => {
  const world = ecs.createWorld();
  const A = ecs.defineComponent('a'),
    B = ecs.defineComponent('b'),
    C = ecs.defineComponent('c');
  for (const key of [A, B, C]) world.registerComponent(key);
  const first = world.createEntity(),
    second = world.createEntity(),
    third = world.createEntity();
  for (const id of [third, second, first]) world.setComponent(id, A, {});
  for (const id of [third, first]) world.setComponent(id, B, {});
  world.setComponent(second, C, {});
  const query = { all: [A], any: [B, C], none: [C] };
  const snapshot = world.query(query);
  world.removeComponent(first, B);
  assert.deepEqual(snapshot, [first, third]);
  assert.deepEqual(world.query(query), [third]);
});
