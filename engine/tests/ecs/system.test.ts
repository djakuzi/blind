import { ecs } from '@blind/engine';
import { assert, test } from 'vitest';

// Проверяет: повторное добавление и вложенный запуск → системы вызываются один раз и по порядку.
test('system ordering and reentrancy', () => {
  const world = ecs.createWorld();
  const calls: number[] = [];
  const first = (): undefined => {
    calls.push(1);
  };
  world.addSystem(first);
  assert.isFalse(world.addSystem(first));
  world.addSystem((_, dt) => {
    assert.equal(dt, 0.5);
    assert.throws(() => world.removeSystem(first));
    assert.throws(() => world.runSystems(0));
    calls.push(2);
  });
  world.runSystems(0.5);
  assert.deepEqual(calls, [1, 2]);
});

// Проверяет: ошибка системы → выполнение прерывается, следующий запуск доступен.
test('runner recovers after failure', () => {
  const world = ecs.createWorld();
  const fail = () => {
    throw new Error('test failure');
  };
  let calls = 0;
  world.addSystem(fail);
  world.addSystem(() => {
    calls++;
  });
  assert.throws(() => world.runSystems(1), /test failure/);
  assert.equal(calls, 0);
  world.removeSystem(fail);
  assert.throws(() => world.runSystems(-1), RangeError);
  world.runSystems(0);
  assert.equal(calls, 1);
});

// Проверяет: система возвращает Promise → тик прерывается до следующей системы.
test('rejects asynchronous systems at the boundary', () => {
  const world = ecs.createWorld();
  let called = false;
  // @ts-expect-error Async callbacks violate the synchronous system contract.
  world.addSystem(async () => {});
  world.addSystem(() => {
    called = true;
  });
  assert.throws(() => world.runSystems(1 / 60), /synchronous/);
  assert.isFalse(called);
});
